# Technique bank (how to build specific living effects well)

These are proven techniques for specific effects. Use one when the chosen concept calls for it; **they're techniques, not looks.** Each entry gives the core method, the pitfalls, and how to verify it.

---

## Falling leaves, petals, paper, snow (objects that tumble)
- **One convincing object first:** a two-sided quad or slightly bent mesh with a recognisable silhouette. The back is a little paler and less saturated (`gl_FrontFacing` in a custom shader). Point sprites can't turn edge-on, and **the edge-on moment is what sells it.**
- **Seeded per-object values, set once:** position, scale, phase, tumble rate, roll rate, fall speed, sideways slip, palette variation. Never new random values per frame.
- **Couple the drift to the tumble**, so it slips sideways fastest when edge-on:
  ```js
  const angle = phase + omega * t;                  // omega kept away from zero
  const side  = -(slip / omega) * Math.cos(angle);  // d(side)/dt = slip * sin(angle)
  ```
  Add a separate slow roll and tilt, plus a shared wind field with small per-object response. Not everything should share one rhythm.
- **Closed-form in time** (`f(seed, t)`), so any moment can be rendered, paused or seeked.
- **Instance and recycle:**
  - Use an `InstancedMesh`, or instanced attributes animated in the shader.
  - Keep the recycling volume **ahead of the camera**; wrap objects outside the visible core and fade near the edges with `1.0 - smoothstep(inner, outer, d)` (keep `inner < outer`).
  - Hide resets in fog, above the frame or behind objects.
  - Layer the field: a few near, a readable middle, small distant ones. Start sparse.
- **Atlas:** pad the cells and bleed edge colour into transparent texels through every mip level, or you get dark rims. Use alpha-test with depth writes for crisp edges.
- **Integration:** depth-test against the scene, and keep objects from falling *through* roofs or into rooms (use volumes or collision proxies). Drop shadows if their cost outweighs their contribution.
- **Verify:** watch one object through a full tumble (face, edge, back) and a full fall; check that the reset is hidden, and that it resumes after the tab is hidden.

## Scene states: seasons, time of day, weather, "after hours"
- **One shared blend state**, e.g. weights `[spring, summer, fall, winter]` that are ≥0 and sum to 1, eased toward a target:
  ```js
  const a = reduced ? 1 : 1 - Math.exp(-1.4 * Math.min(Math.max(dt, 0), 0.05));
  for (let i = 0; i < 4; i++) w[i] += (target[i] - w[i]) * a;
  ```
- **Feed the same state everywhere**: material uniforms, sky, sun and fill light, particle density, ambient sound.
  - A new selection **redirects** the current blend; never queue or restart.
  - Resolve each frame from the **authored base values × weights**. Re-tinting last frame's colour drifts.
- **Change several cues together** (foliage colour and density, light warmth and angle, haze, particles). Each state should be recognisable without its label.
- **Cheap settled snow or dust:** `snow = winter * smoothstep(0.3, 0.85, worldNormal.y) * exposureMask`. Tag the sheltered surfaces, or indoor floors turn white.
- **Thin foliage deterministically** (per-instance id threshold or dither), and make shadow passes match, so missing leaves don't cast shadows.
- **Keep the axes independent** (season ≠ time of day ≠ weather). Combine them once into a final lighting state, so controllers don't overwrite each other.
- **Change uniforms, not shaders or meshes.** Preallocate particle pools.
- **Reduced motion:** apply the chosen state immediately and keep a composed still.

## Light shafts / god rays (sun through windows, leaves, rooflines)
- **One normalised direction toward the sun** shared by the sky, the ray source and the lighting.
- **Screen-space pass:**
  1. Render linear HDR colour plus a **sky/opening mask** (white where light comes from, black for occluders; foliage cutouts and wind must match in the mask).
  2. Project the sun to UV, and reject it when it's behind the camera.
  3. March each ray-buffer pixel toward the sun UV for **24–48 samples at half resolution**. Accumulate `max(luminance - threshold, 0) × mask × weight`, and **divide by the weight sum** so the sample count doesn't change the exposure.
  4. Fade as the sun leaves the screen, never clamping samples to the edge.
  5. Add the result into linear colour **before** tone mapping.
- **Keep foreground surfaces contrasty** (attenuate the overlay on opaque near surfaces). Whiteout means the intensity or the mask is wrong, not that it needs more bloom.
- **In a baked scene** (`scenes-3d.md`), a cheaper alternative is a few additive, noise-modulated cone or plane meshes inside the sunbeam, aligned to the baked sun.
- **Verify:** silhouettes cut the shafts, there's no flash when turning away, interiors keep their contrast, and the pass costs only a measured amount.

## High-resolution materials (close-ups that hold up)
- **Size from the view, not by habit:** if a surface spans ~1200 physical px while showing half a tile, a ~2400px tile is the starting estimate. Use full resolution for albedo and normal, lower for smooth roughness. Match texel density across connected surfaces.
- **Colour spaces:** albedo and emissive are sRGB; normal, roughness, metalness, AO and height are linear data; HDR uses the loader's linear interpretation. Convert to the output once.
- **Coherent PBR:** grain follows the board, stone scale matches real units. Use three scales of detail (broad, mid, micro) and plausible normal strength. Wood, stone and cloth are dielectric, so never raise metalness to make them "shiny".
- **Sampling:** mipmaps, plus anisotropy (capped at `getMaxAnisotropy()`) on grazing floors and roofs. Pad and bleed foliage cutouts.
- **Delivery:**
  - Load the opening view's maps first, then promote hero surfaces as the camera nears them. `loading="lazy"` does nothing for WebGL textures; schedule by camera or chapter.
  - Cache by full identity.
  - **Budget GPU memory, not just download size:** a 4096² RGBA8 texture with mips is ≈85MB on the GPU even if the WebP is small. KTX2/Basis cuts GPU memory where supported.
  - Dispose replaced textures.

## Retina / pixel-ratio policy
- **Choose deliberately:**
  - fixed 2× only when asked
  - otherwise auto `min(devicePixelRatio, cap)` (cap 1.5–2 for hero 3D, governed by frame time)
- **Keep renderer, composer and custom render targets in sync:** set the pixel ratio on both renderer *and* composer and pass logical sizes. Never multiply twice, or you allocate 4× the pixels. Size app-owned targets from the drawing buffer.
- Normalise pointer and raycasts from CSS rects, not buffer pixels.
- Higher DPR doesn't fix blurry textures, coarse shadows or low-resolution reflections; check each on its own.
- Reduce post-effect resolution before the main view. Step down only on sustained slow frames, with hysteresis.

## Small animated creatures (birds, butterflies, fish): ambient "rare events"
- **Pick a species and scale**; the silhouette must read when small (tail length, wing bars).
- **A light rig:**
  - origin between the feet
  - grouped body parts (breast, neck, head, tail)
  - wings from two overlapping feather layers
  - feet planted on the perch until take-off
- **Separate phases** for settling, tail flicks and head turns. A hop is compress → launch → tuck → extend → land → short recovery. Keep time in seconds.
- For flocks, use a **small** boids count. They belong in the rare-event layer (every 30–90s), not a constant swarm.

## Code-drawn illustration (spot art for empty states, 404s, onboarding, prototypes)
When the concept needs drawings and generated images aren't wanted (or for Round B prototypes):
- **One style per page**, defined as data: palette (base / dark / light per colour family), line weights, fill rules, composition rules. Styles don't mix.
- **Hand-written SVG with a small generator kit:**
  - brush strokes as filled polygons with width variation (swell and taper), never plain `stroke` for an inked look
  - fills slightly off-register from the outline (2–4px)
  - hatching instead of large solid darks
  - a subtle displacement filter (`feTurbulence` + `feDisplacementMap`) for hand-made trembling
- **Metaphor in the subject:** the object *is* the idea (a spinner-shell snail for loading, branch-tails for git).
- **File contract:** a viewBox, prefixed ids (several SVGs can share a page), no external images, palette-only colours (lint against the style's palette).
- **Verify** at 1× and zoomed: hands, contact points (nothing floating), consistent light side.
