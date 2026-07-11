import{r as z,j as $}from"./index-kibsy8kh.js";const Z=`#version 300 es
  precision highp float;
  in vec2 aPosition;
  out vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`,ee=`#version 300 es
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
`,te=`#version 300 es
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
`,re=`#version 300 es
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
`,oe=`#version 300 es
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
`,ie=`#version 300 es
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
`,ae=`#version 300 es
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
`,ne=`#version 300 es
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
`,ue=`#version 300 es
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
`;function q(t,v,c){const f=t.createShader(v);if(t.shaderSource(f,c),t.compileShader(f),!t.getShaderParameter(f,t.COMPILE_STATUS)){const m=t.getShaderInfoLog(f);throw t.deleteShader(f),new Error(`Shader compile failed: ${m}`)}return f}function g(t,v){const c=t.createProgram(),f=q(t,t.VERTEX_SHADER,Z),m=q(t,t.FRAGMENT_SHADER,v);if(t.attachShader(c,f),t.attachShader(c,m),t.linkProgram(c),t.deleteShader(f),t.deleteShader(m),!t.getProgramParameter(c,t.LINK_STATUS)){const i=t.getProgramInfoLog(c);throw t.deleteProgram(c),new Error(`Shader link failed: ${i}`)}return c}function M(t,v,c,f,m,i){const e=t.createTexture();t.bindTexture(t.TEXTURE_2D,e),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,i),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,i),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,f,v,c,0,m,t.HALF_FLOAT,null);const y=t.createFramebuffer();if(t.bindFramebuffer(t.FRAMEBUFFER,y),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,e,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw new Error("Fluid framebuffer is incomplete");return t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),{texture:e,framebuffer:y,width:v,height:c}}function X(t,v,c,f,m,i){return{read:M(t,v,c,f,m,i),write:M(t,v,c,f,m,i),swap(){const y=this.read;this.read=this.write,this.write=y}}}function ce(t,v){v&&(t.deleteTexture(v.texture),t.deleteFramebuffer(v.framebuffer))}function se(t,v,c){const f=[1,.16,.055],m=[1,.43,.025],i=[.94,.055,.34],e=[.52,.16,1],y=[0,.74,.64];let r=f,F=m,a=Math.min(1,t*3);return t>.32&&t<=.7?(r=i,F=e,a=(t-.32)/.38):t>.7&&(r=e,F=y,a=(t-.7)/.3),a=Math.max(0,Math.min(1,a+v*.06+c*.12)),r.map((u,s)=>u+(F[s]-u)*a)}function ve({scrollProgress:t,projectPhase:v,reducedMotion:c}){const f=z.useRef(null),m=z.useRef({scrollProgress:t,projectPhase:v,reducedMotion:c});return z.useEffect(()=>{m.current={scrollProgress:t,projectPhase:v,reducedMotion:c}},[v,c,t]),z.useEffect(()=>{const i=f.current,e=i.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance",premultipliedAlpha:!0,preserveDrawingBuffer:!0});if(!e||!e.getExtension("EXT_color_buffer_float")){i.dataset.fallback="true";return}const y=e.getExtension("OES_texture_float_linear")?e.LINEAR:e.NEAREST,r={},F=[];let a,u,s,P,A,p=1,h=1,L=0,V=performance.now(),U=null,B=0,I=0,N=!1;const b=[];try{r.advection=g(e,ee),r.splat=g(e,te),r.curl=g(e,re),r.vorticity=g(e,oe),r.divergence=g(e,ie),r.pressure=g(e,ae),r.gradient=g(e,ne),r.display=g(e,ue),F.push(...Object.values(r))}catch(o){console.error(o),i.dataset.fallback="true";return}const O=e.createBuffer(),_=e.createVertexArray();F.push(O,_),e.bindVertexArray(_),e.bindBuffer(e.ARRAY_BUFFER,O),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);for(const o of Object.values(r)){const n=e.getAttribLocation(o,"aPosition");e.useProgram(o),e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0)}const d=(o,n,l,x)=>{e.activeTexture(e.TEXTURE0+x),e.bindTexture(e.TEXTURE_2D,l),e.uniform1i(e.getUniformLocation(o,n),x)},T=(o,n,l=p,x=h)=>{e.useProgram(o),e.bindFramebuffer(e.FRAMEBUFFER,(n==null?void 0:n.framebuffer)??null),e.viewport(0,0,(n==null?void 0:n.width)??l,(n==null?void 0:n.height)??x),e.bindVertexArray(_),e.drawArrays(e.TRIANGLE_STRIP,0,4)},j=()=>{[a==null?void 0:a.read,a==null?void 0:a.write,u==null?void 0:u.read,u==null?void 0:u.write,s==null?void 0:s.read,s==null?void 0:s.write,P,A].filter(Boolean).forEach(o=>{e.bindFramebuffer(e.FRAMEBUFFER,o.framebuffer),e.viewport(0,0,o.width,o.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT)})},G=()=>{[a==null?void 0:a.read,a==null?void 0:a.write,u==null?void 0:u.read,u==null?void 0:u.write,s==null?void 0:s.read,s==null?void 0:s.write,P,A].forEach(o=>ce(e,o))},K=()=>{G();const o=Math.max(.6,i.clientWidth/Math.max(1,i.clientHeight));h=window.innerWidth<760?128:192,p=Math.max(96,Math.round(h*o)),a=X(e,p,h,e.RG16F,e.RG,y),u=X(e,p,h,e.RGBA16F,e.RGBA,y),s=X(e,p,h,e.R16F,e.RED,e.NEAREST),P=M(e,p,h,e.R16F,e.RED,e.NEAREST),A=M(e,p,h,e.R16F,e.RED,e.NEAREST),j()},C=()=>{const o=Math.min(window.devicePixelRatio||1,window.innerWidth<760?1:1.35),n=Math.max(1,Math.floor(i.clientWidth*o)),l=Math.max(1,Math.floor(i.clientHeight*o)),x=i.width!==n||i.height!==l;x&&(i.width=n,i.height=l),(x||!a||!u||!s)&&K(),x&&(e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,i.width,i.height),e.clearColor(.965,.953,.933,1),e.clear(e.COLOR_BUFFER_BIT))},J=({x:o,y:n,dx:l,dy:x,color:S,radius:w,strength:R=1})=>{const D=p/h,E=r.splat;e.useProgram(E),e.uniform2f(e.getUniformLocation(E,"uPoint"),o,n),e.uniform1f(e.getUniformLocation(E,"uRadius"),w),e.uniform1f(e.getUniformLocation(E,"uAspect"),D),d(E,"uTarget",a.read.texture,0),e.uniform3f(e.getUniformLocation(E,"uValue"),l*p*2.4,x*h*2.4,0),T(E,a.write),a.swap(),d(E,"uTarget",u.read.texture,0),e.uniform3f(e.getUniformLocation(E,"uValue"),S[0]*.15*R,S[1]*.15*R,S[2]*.15*R),T(E,u.write),u.swap(),I+=1},W=o=>{if(m.current.reducedMotion)return;const n={x:o.clientX/Math.max(1,window.innerWidth),y:1-o.clientY/Math.max(1,window.innerHeight)};if(!U){U=n,B=o.timeStamp;return}if(o.timeStamp-B<28)return;B=o.timeStamp;const l=Math.max(-.035,Math.min(.035,n.x-U.x)),x=Math.max(-.035,Math.min(.035,n.y-U.y)),S=Math.hypot(l,x);if(S<.001)return;const w=Math.min(4,Math.max(1,Math.ceil(S/.012)));for(let R=1;R<=w;R+=1){const D=R/w;b.push({x:U.x+l*D,y:U.y+x*D,dx:l/w,dy:x/w,color:se(m.current.scrollProgress,m.current.projectPhase,D),radius:o.pointerType==="touch"?.0026:.00145,strength:1/Math.sqrt(w)})}b.length>18&&b.splice(0,b.length-18),U=n,i.dataset.pointerX=n.x.toFixed(3),i.dataset.pointerY=n.y.toFixed(3)},k=()=>{U=null},H=o=>{o.preventDefault(),N=!0,i.dataset.fallback="true",cancelAnimationFrame(L)},Q=o=>{const n=1/p,l=1/h;e.disable(e.BLEND),e.useProgram(r.advection),d(r.advection,"uVelocity",a.read.texture,0),d(r.advection,"uSource",a.read.texture,1),e.uniform2f(e.getUniformLocation(r.advection,"uTexelSize"),n,l),e.uniform1f(e.getUniformLocation(r.advection,"uDt"),o),e.uniform1f(e.getUniformLocation(r.advection,"uDissipation"),.992),T(r.advection,a.write),a.swap(),e.useProgram(r.advection),d(r.advection,"uVelocity",a.read.texture,0),d(r.advection,"uSource",u.read.texture,1),e.uniform2f(e.getUniformLocation(r.advection,"uTexelSize"),n,l),e.uniform1f(e.getUniformLocation(r.advection,"uDt"),o),e.uniform1f(e.getUniformLocation(r.advection,"uDissipation"),.987),T(r.advection,u.write),u.swap();const x=b.splice(-10);b.length=0,x.forEach(J),e.useProgram(r.curl),d(r.curl,"uVelocity",a.read.texture,0),e.uniform2f(e.getUniformLocation(r.curl,"uTexelSize"),n,l),T(r.curl,A),e.useProgram(r.vorticity),d(r.vorticity,"uVelocity",a.read.texture,0),d(r.vorticity,"uCurl",A.texture,1),e.uniform2f(e.getUniformLocation(r.vorticity,"uTexelSize"),n,l),e.uniform1f(e.getUniformLocation(r.vorticity,"uDt"),o),e.uniform1f(e.getUniformLocation(r.vorticity,"uStrength"),18),T(r.vorticity,a.write),a.swap(),e.useProgram(r.divergence),d(r.divergence,"uVelocity",a.read.texture,0),e.uniform2f(e.getUniformLocation(r.divergence,"uTexelSize"),n,l),T(r.divergence,P),e.bindFramebuffer(e.FRAMEBUFFER,s.read.framebuffer),e.viewport(0,0,p,h),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT);for(let S=0;S<14;S+=1)e.useProgram(r.pressure),d(r.pressure,"uPressure",s.read.texture,0),d(r.pressure,"uDivergence",P.texture,1),e.uniform2f(e.getUniformLocation(r.pressure,"uTexelSize"),n,l),T(r.pressure,s.write),s.swap();e.useProgram(r.gradient),d(r.gradient,"uPressure",s.read.texture,0),d(r.gradient,"uVelocity",a.read.texture,1),e.uniform2f(e.getUniformLocation(r.gradient,"uTexelSize"),n,l),T(r.gradient,a.write),a.swap()},Y=o=>{if(N||(L=requestAnimationFrame(Y),o-V<1e3/30))return;const n=Math.min(.033,Math.max(.001,(o-V)/1e3));V=o,C(),m.current.reducedMotion?j():Q(n),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,i.width,i.height),e.clearColor(.965,.953,.933,1),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(r.display),d(r.display,"uDye",u.read.texture,0),e.uniform2f(e.getUniformLocation(r.display,"uTexelSize"),1/p,1/h),e.uniform1f(e.getUniformLocation(r.display,"uScroll"),m.current.scrollProgress),T(r.display,null,i.width,i.height),i.dataset.injectCount=String(I),i.dataset.scroll=m.current.scrollProgress.toFixed(3),i.dataset.simulation=`${p}x${h}`,i.dataset.fallback=""};try{C()}catch(o){console.error(o),i.dataset.fallback="true";return}return window.addEventListener("resize",C),window.addEventListener("pointermove",W,{passive:!0}),window.addEventListener("pointerleave",k),i.addEventListener("webglcontextlost",H),L=requestAnimationFrame(Y),()=>{cancelAnimationFrame(L),window.removeEventListener("resize",C),window.removeEventListener("pointermove",W),window.removeEventListener("pointerleave",k),i.removeEventListener("webglcontextlost",H),G(),Object.values(r).forEach(o=>e.deleteProgram(o)),e.deleteBuffer(O),e.deleteVertexArray(_)}},[]),$.jsx("div",{className:"matter-stage","aria-hidden":"true",children:$.jsx("canvas",{ref:f,className:"matter-canvas"})})}export{ve as FluidMatter,ve as default};
