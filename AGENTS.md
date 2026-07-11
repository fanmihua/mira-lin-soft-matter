# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

## Confirmed prototype direction

- Layout and visual-system source: `../references/visual-option-3-soft-matter-studio.png`.
- Keep the porcelain, plum, lavender, coral, and teal art direction from the selected mock.
- The hero material must be fully procedural. Do not load the reference mock or any generated texture into the Shader.
- The single dominant motion is a handwritten WebGL fluid field with procedural particles. It reacts to pointer movement, scroll progress, and the active project.
- The material should read as clean, translucent and luminous. Keep dark-violet shading to a minimum, favor clear lavender/coral/teal color zones, and use only sparse bright particles; avoid gray fog and dense speckle.
- The build is intentionally testing advanced visual and motion capability; preserve mobile, performance, and reduced-motion fallbacks.
