import { useEffect, useRef } from "react";

const vertexShader = `#version 300 es
  precision highp float;
  in vec2 aPosition;
  out vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const advectionShader = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 outColor;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 uTexelSize;
  uniform float uDt;
  uniform float uDissipation;
  void main() {
    vec2 previous = vUv - uDt * texture(uVelocity, vUv).xy * uTexelSize;
    vec4 value = texture(uSource, clamp(previous, vec2(0.001), vec2(0.999)))
      * pow(uDissipation, uDt * 60.0);
    if (any(isnan(value)) || any(isinf(value))) value = vec4(0.0);
    outColor = clamp(value, vec4(-2048.0), vec4(2048.0));
  }
`;

const splatShader = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 outColor;
  uniform sampler2D uTarget;
  uniform vec2 uPoint;
  uniform vec3 uValue;
  uniform float uRadius;
  uniform float uAspect;
  void main() {
    vec2 p = vUv - uPoint;
    p.x *= uAspect;
    float falloff = exp(-dot(p, p) / max(uRadius, 0.00001));
    vec4 base = texture(uTarget, vUv);
    if (any(isnan(base)) || any(isinf(base))) base = vec4(0.0);
    outColor = clamp(base + vec4(uValue * falloff, 0.0), vec4(-2048.0), vec4(2048.0));
  }
`;

const curlShader = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 outColor;
  uniform sampler2D uVelocity;
  uniform vec2 uTexelSize;
  void main() {
    float left = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
    float right = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
    float bottom = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
    float top = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
    outColor = vec4(0.5 * (right - left - top + bottom), 0.0, 0.0, 1.0);
  }
`;

const vorticityShader = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 outColor;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform vec2 uTexelSize;
  uniform float uDt;
  uniform float uStrength;
  void main() {
    float left = abs(texture(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x);
    float right = abs(texture(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x);
    float bottom = abs(texture(uCurl, vUv - vec2(0.0, uTexelSize.y)).x);
    float top = abs(texture(uCurl, vUv + vec2(0.0, uTexelSize.y)).x);
    float center = texture(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(top - bottom, right - left);
    force /= length(force) + 0.0001;
    force *= uStrength * center;
    force.y *= -1.0;
    vec2 velocity = texture(uVelocity, vUv).xy + force * uDt;
    if (any(isnan(velocity)) || any(isinf(velocity))) velocity = vec2(0.0);
    velocity = clamp(velocity, vec2(-1000.0), vec2(1000.0));
    outColor = vec4(velocity, 0.0, 1.0);
  }
`;

const divergenceShader = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 outColor;
  uniform sampler2D uVelocity;
  uniform vec2 uTexelSize;
  void main() {
    float left = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
    float right = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
    float bottom = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
    float top = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
    outColor = vec4(0.5 * (right - left + top - bottom), 0.0, 0.0, 1.0);
  }
`;

const pressureShader = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 outColor;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  uniform vec2 uTexelSize;
  void main() {
    float left = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
    float right = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
    float bottom = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
    float top = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
    float divergence = texture(uDivergence, vUv).x;
    float value = (left + right + bottom + top - divergence) * 0.25;
    if (isnan(value) || isinf(value)) value = 0.0;
    outColor = vec4(clamp(value, -2048.0, 2048.0), 0.0, 0.0, 1.0);
  }
`;

const gradientShader = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 outColor;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  uniform vec2 uTexelSize;
  void main() {
    float left = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
    float right = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
    float bottom = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
    float top = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
    vec2 velocity = texture(uVelocity, vUv).xy - 0.5 * vec2(right - left, top - bottom);
    if (any(isnan(velocity)) || any(isinf(velocity))) velocity = vec2(0.0);
    velocity = clamp(velocity, vec2(-1000.0), vec2(1000.0));
    outColor = vec4(velocity, 0.0, 1.0);
  }
`;

const displayShader = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 outColor;
  uniform sampler2D uDye;
  uniform vec2 uTexelSize;
  uniform float uScroll;
  void main() {
    vec3 center = texture(uDye, vUv).rgb;
    vec3 glow = vec3(0.0);
    glow += texture(uDye, vUv + vec2(uTexelSize.x * 4.0, 0.0)).rgb;
    glow += texture(uDye, vUv - vec2(uTexelSize.x * 4.0, 0.0)).rgb;
    glow += texture(uDye, vUv + vec2(0.0, uTexelSize.y * 4.0)).rgb;
    glow += texture(uDye, vUv - vec2(0.0, uTexelSize.y * 4.0)).rgb;
    glow *= 0.12;
    if (any(isnan(center)) || any(isinf(center))) center = vec3(0.0);
    if (any(isnan(glow)) || any(isinf(glow))) glow = vec3(0.0);
    vec3 tone = 1.0 - exp(-(center * 1.28 + glow * 0.46));
    tone = pow(max(tone, vec3(0.0)), vec3(0.82));
    float density = max(tone.r, max(tone.g, tone.b));
    vec3 hue = tone / max(density, 0.001);
    float heroPresence = 1.0 - smoothstep(0.06, 0.20, uScroll);
    vec3 liftedEdge = mix(vec3(1.0, 0.95, 0.92), vec3(1.0, 0.80, 0.65), heroPresence);
    float saturationStrength = mix(0.28, 0.78, heroPresence);
    float saturation = smoothstep(0.035, 0.24, density) * saturationStrength;
    vec3 color = mix(liftedEdge, hue, saturation);
    float alphaStrength = mix(0.30, 0.66, heroPresence);
    float alpha = smoothstep(0.012, 0.34, density) * alphaStrength;
    alpha *= smoothstep(0.0, 0.06, vUv.x) * smoothstep(0.0, 0.06, 1.0 - vUv.x);
    vec3 paper = vec3(0.965, 0.953, 0.933);
    outColor = vec4(mix(paper, color, alpha), 1.0);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile failed: ${message}`);
  }
  return shader;
}

function createProgram(gl, fragmentSource) {
  const program = gl.createProgram();
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexShader);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Shader link failed: ${message}`);
  }
  return program;
}

function createTarget(gl, width, height, internalFormat, format, filtering) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtering);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtering);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0, format, gl.HALF_FLOAT, null);

  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    throw new Error("Fluid framebuffer is incomplete");
  }
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { texture, framebuffer, width, height };
}

function createDoubleTarget(gl, width, height, internalFormat, format, filtering) {
  const target = {
    read: createTarget(gl, width, height, internalFormat, format, filtering),
    write: createTarget(gl, width, height, internalFormat, format, filtering),
    swap() {
      const next = this.read;
      this.read = this.write;
      this.write = next;
    },
  };
  return target;
}

function deleteTarget(gl, target) {
  if (!target) return;
  gl.deleteTexture(target.texture);
  gl.deleteFramebuffer(target.framebuffer);
}

function colorForProgress(scroll, phase, variation) {
  const coral = [1.0, 0.16, 0.055];
  const tangerine = [1.0, 0.43, 0.025];
  const magenta = [0.94, 0.055, 0.34];
  const violet = [0.52, 0.16, 1.0];
  const teal = [0.0, 0.74, 0.64];
  let start = coral;
  let end = tangerine;
  let mix = Math.min(1, scroll * 3.0);
  if (scroll > 0.32 && scroll <= 0.7) {
    start = magenta;
    end = violet;
    mix = (scroll - 0.32) / 0.38;
  } else if (scroll > 0.7) {
    start = violet;
    end = teal;
    mix = (scroll - 0.7) / 0.3;
  }
  mix = Math.max(0, Math.min(1, mix + phase * 0.06 + variation * 0.12));
  return start.map((value, index) => value + (end[index] - value) * mix);
}

export function FluidMatter({ scrollProgress, projectPhase, reducedMotion }) {
  const canvas = useRef(null);
  const state = useRef({ scrollProgress, projectPhase, reducedMotion });

  useEffect(() => {
    state.current = { scrollProgress, projectPhase, reducedMotion };
  }, [projectPhase, reducedMotion, scrollProgress]);

  useEffect(() => {
    const element = canvas.current;
    const gl = element.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
    });

    if (!gl || !gl.getExtension("EXT_color_buffer_float")) {
      element.dataset.fallback = "true";
      return undefined;
    }

    const linearFiltering = gl.getExtension("OES_texture_float_linear") ? gl.LINEAR : gl.NEAREST;
    const programs = {};
    const resources = [];
    let velocity;
    let dye;
    let pressure;
    let divergence;
    let curl;
    let simWidth = 1;
    let simHeight = 1;
    let raf = 0;
    let previousFrame = performance.now();
    let previousPointer = null;
    let lastSplatAt = 0;
    let injectionCount = 0;
    let lost = false;
    const splats = [];

    try {
      programs.advection = createProgram(gl, advectionShader);
      programs.splat = createProgram(gl, splatShader);
      programs.curl = createProgram(gl, curlShader);
      programs.vorticity = createProgram(gl, vorticityShader);
      programs.divergence = createProgram(gl, divergenceShader);
      programs.pressure = createProgram(gl, pressureShader);
      programs.gradient = createProgram(gl, gradientShader);
      programs.display = createProgram(gl, displayShader);
      resources.push(...Object.values(programs));
    } catch (error) {
      console.error(error);
      element.dataset.fallback = "true";
      return undefined;
    }

    const positionBuffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    resources.push(positionBuffer, vao);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    for (const program of Object.values(programs)) {
      const location = gl.getAttribLocation(program, "aPosition");
      gl.useProgram(program);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
    }

    const bindTexture = (program, name, texture, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(gl.getUniformLocation(program, name), unit);
    };

    const draw = (program, target, width = simWidth, height = simHeight) => {
      gl.useProgram(program);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
      gl.viewport(0, 0, target?.width ?? width, target?.height ?? height);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const clearFields = () => {
      [velocity?.read, velocity?.write, dye?.read, dye?.write, pressure?.read, pressure?.write, divergence, curl]
        .filter(Boolean)
        .forEach((target) => {
          gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
          gl.viewport(0, 0, target.width, target.height);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
        });
    };

    const removeFields = () => {
      [velocity?.read, velocity?.write, dye?.read, dye?.write, pressure?.read, pressure?.write, divergence, curl]
        .forEach((target) => deleteTarget(gl, target));
    };

    const initFields = () => {
      removeFields();
      const aspect = Math.max(0.6, element.clientWidth / Math.max(1, element.clientHeight));
      simHeight = window.innerWidth < 760 ? 128 : 192;
      simWidth = Math.max(96, Math.round(simHeight * aspect));
      velocity = createDoubleTarget(gl, simWidth, simHeight, gl.RG16F, gl.RG, linearFiltering);
      dye = createDoubleTarget(gl, simWidth, simHeight, gl.RGBA16F, gl.RGBA, linearFiltering);
      pressure = createDoubleTarget(gl, simWidth, simHeight, gl.R16F, gl.RED, gl.NEAREST);
      divergence = createTarget(gl, simWidth, simHeight, gl.R16F, gl.RED, gl.NEAREST);
      curl = createTarget(gl, simWidth, simHeight, gl.R16F, gl.RED, gl.NEAREST);
      clearFields();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1 : 1.35);
      const width = Math.max(1, Math.floor(element.clientWidth * dpr));
      const height = Math.max(1, Math.floor(element.clientHeight * dpr));
      const sizeChanged = element.width !== width || element.height !== height;
      if (sizeChanged) {
        element.width = width;
        element.height = height;
      }
      if (sizeChanged || !velocity || !dye || !pressure) initFields();
      if (sizeChanged) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, element.width, element.height);
        gl.clearColor(0.965, 0.953, 0.933, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
    };

    const inject = ({ x, y, dx, dy, color, radius, strength = 1 }) => {
      const aspect = simWidth / simHeight;
      const splatProgram = programs.splat;
      gl.useProgram(splatProgram);
      gl.uniform2f(gl.getUniformLocation(splatProgram, "uPoint"), x, y);
      gl.uniform1f(gl.getUniformLocation(splatProgram, "uRadius"), radius);
      gl.uniform1f(gl.getUniformLocation(splatProgram, "uAspect"), aspect);

      bindTexture(splatProgram, "uTarget", velocity.read.texture, 0);
      gl.uniform3f(gl.getUniformLocation(splatProgram, "uValue"), dx * simWidth * 2.4, dy * simHeight * 2.4, 0);
      draw(splatProgram, velocity.write);
      velocity.swap();

      bindTexture(splatProgram, "uTarget", dye.read.texture, 0);
      gl.uniform3f(
        gl.getUniformLocation(splatProgram, "uValue"),
        color[0] * 0.15 * strength,
        color[1] * 0.15 * strength,
        color[2] * 0.15 * strength,
      );
      draw(splatProgram, dye.write);
      dye.swap();
      injectionCount += 1;
    };

    const onPointerMove = (event) => {
      if (state.current.reducedMotion) return;
      const next = {
        x: event.clientX / Math.max(1, window.innerWidth),
        y: 1 - event.clientY / Math.max(1, window.innerHeight),
      };
      if (!previousPointer) {
        previousPointer = next;
        lastSplatAt = event.timeStamp;
        return;
      }
      if (event.timeStamp - lastSplatAt < 28) return;
      lastSplatAt = event.timeStamp;
      const dx = Math.max(-0.035, Math.min(0.035, next.x - previousPointer.x));
      const dy = Math.max(-0.035, Math.min(0.035, next.y - previousPointer.y));
      const distance = Math.hypot(dx, dy);
      if (distance < 0.001) return;
      const steps = Math.min(4, Math.max(1, Math.ceil(distance / 0.012)));
      for (let index = 1; index <= steps; index += 1) {
        const progress = index / steps;
        splats.push({
          x: previousPointer.x + dx * progress,
          y: previousPointer.y + dy * progress,
          dx: dx / steps,
          dy: dy / steps,
          color: colorForProgress(state.current.scrollProgress, state.current.projectPhase, progress),
          radius: event.pointerType === "touch" ? 0.0026 : 0.00145,
          strength: 1 / Math.sqrt(steps),
        });
      }
      if (splats.length > 18) splats.splice(0, splats.length - 18);
      previousPointer = next;
      element.dataset.pointerX = next.x.toFixed(3);
      element.dataset.pointerY = next.y.toFixed(3);
    };

    const onPointerLeave = () => {
      previousPointer = null;
    };

    const onContextLost = (event) => {
      event.preventDefault();
      lost = true;
      element.dataset.fallback = "true";
      cancelAnimationFrame(raf);
    };

    const simulate = (dt) => {
      const texelX = 1 / simWidth;
      const texelY = 1 / simHeight;

      gl.disable(gl.BLEND);
      gl.useProgram(programs.advection);
      bindTexture(programs.advection, "uVelocity", velocity.read.texture, 0);
      bindTexture(programs.advection, "uSource", velocity.read.texture, 1);
      gl.uniform2f(gl.getUniformLocation(programs.advection, "uTexelSize"), texelX, texelY);
      gl.uniform1f(gl.getUniformLocation(programs.advection, "uDt"), dt);
      gl.uniform1f(gl.getUniformLocation(programs.advection, "uDissipation"), 0.992);
      draw(programs.advection, velocity.write);
      velocity.swap();

      gl.useProgram(programs.advection);
      bindTexture(programs.advection, "uVelocity", velocity.read.texture, 0);
      bindTexture(programs.advection, "uSource", dye.read.texture, 1);
      gl.uniform2f(gl.getUniformLocation(programs.advection, "uTexelSize"), texelX, texelY);
      gl.uniform1f(gl.getUniformLocation(programs.advection, "uDt"), dt);
      gl.uniform1f(gl.getUniformLocation(programs.advection, "uDissipation"), 0.987);
      draw(programs.advection, dye.write);
      dye.swap();

      const pendingSplats = splats.splice(-10);
      splats.length = 0;
      pendingSplats.forEach(inject);

      gl.useProgram(programs.curl);
      bindTexture(programs.curl, "uVelocity", velocity.read.texture, 0);
      gl.uniform2f(gl.getUniformLocation(programs.curl, "uTexelSize"), texelX, texelY);
      draw(programs.curl, curl);

      gl.useProgram(programs.vorticity);
      bindTexture(programs.vorticity, "uVelocity", velocity.read.texture, 0);
      bindTexture(programs.vorticity, "uCurl", curl.texture, 1);
      gl.uniform2f(gl.getUniformLocation(programs.vorticity, "uTexelSize"), texelX, texelY);
      gl.uniform1f(gl.getUniformLocation(programs.vorticity, "uDt"), dt);
      gl.uniform1f(gl.getUniformLocation(programs.vorticity, "uStrength"), 18.0);
      draw(programs.vorticity, velocity.write);
      velocity.swap();

      gl.useProgram(programs.divergence);
      bindTexture(programs.divergence, "uVelocity", velocity.read.texture, 0);
      gl.uniform2f(gl.getUniformLocation(programs.divergence, "uTexelSize"), texelX, texelY);
      draw(programs.divergence, divergence);

      gl.bindFramebuffer(gl.FRAMEBUFFER, pressure.read.framebuffer);
      gl.viewport(0, 0, simWidth, simHeight);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (let index = 0; index < 14; index += 1) {
        gl.useProgram(programs.pressure);
        bindTexture(programs.pressure, "uPressure", pressure.read.texture, 0);
        bindTexture(programs.pressure, "uDivergence", divergence.texture, 1);
        gl.uniform2f(gl.getUniformLocation(programs.pressure, "uTexelSize"), texelX, texelY);
        draw(programs.pressure, pressure.write);
        pressure.swap();
      }

      gl.useProgram(programs.gradient);
      bindTexture(programs.gradient, "uPressure", pressure.read.texture, 0);
      bindTexture(programs.gradient, "uVelocity", velocity.read.texture, 1);
      gl.uniform2f(gl.getUniformLocation(programs.gradient, "uTexelSize"), texelX, texelY);
      draw(programs.gradient, velocity.write);
      velocity.swap();
    };

    const render = (now) => {
      if (lost) return;
      raf = requestAnimationFrame(render);
      if (now - previousFrame < 1000 / 30) return;
      const dt = Math.min(0.033, Math.max(0.001, (now - previousFrame) / 1000));
      previousFrame = now;
      resize();

      if (state.current.reducedMotion) clearFields();
      else simulate(dt);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, element.width, element.height);
      gl.clearColor(0.965, 0.953, 0.933, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(programs.display);
      bindTexture(programs.display, "uDye", dye.read.texture, 0);
      gl.uniform2f(gl.getUniformLocation(programs.display, "uTexelSize"), 1 / simWidth, 1 / simHeight);
      gl.uniform1f(gl.getUniformLocation(programs.display, "uScroll"), state.current.scrollProgress);
      draw(programs.display, null, element.width, element.height);

      element.dataset.injectCount = String(injectionCount);
      element.dataset.scroll = state.current.scrollProgress.toFixed(3);
      element.dataset.simulation = `${simWidth}x${simHeight}`;
      element.dataset.fallback = "";
    };

    try {
      resize();
    } catch (error) {
      console.error(error);
      element.dataset.fallback = "true";
      return undefined;
    }
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    element.addEventListener("webglcontextlost", onContextLost);
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      element.removeEventListener("webglcontextlost", onContextLost);
      removeFields();
      Object.values(programs).forEach((program) => gl.deleteProgram(program));
      gl.deleteBuffer(positionBuffer);
      gl.deleteVertexArray(vao);
    };
  }, []);

  return (
    <div className="matter-stage" aria-hidden="true">
      <canvas ref={canvas} className="matter-canvas" />
    </div>
  );
}

export default FluidMatter;
