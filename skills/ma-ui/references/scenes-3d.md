# 3D scenes: photoreal by code, smooth in the browser

**Core rule: do the expensive work before the visitor arrives; only cheap work at runtime.**
Geometry, materials and lighting are produced ahead of time (Blender or a build script). The browser only displays them, combines a few baked layers, grades the picture, and animates cheap things in shaders.

**Hosting does not make a page smooth.** The server only sends files. Everything renders on **each visitor's own device**: their laptop, an old phone, a school PC. "Smooth on my machine" only means smooth on machines like yours. Design for three tiers, and test the low one.

---

## 1. Quality ladder: pick the cheapest level that delivers the concept

| Level | What | Runtime cost | Typical use |
|---|---|---|---|
| **0** | Pre-rendered still or seamless video loop | ~nothing | Backgrounds, posters, the fallback for every other level |
| **1** | 2.5D: image + depth map, parallax, light, local motion (see `assets.md`, `life-and-physics.md`) | very low | Living hero images |
| **2** | One hero 3D object (badge, pass, product), real-time or baked | low–medium | Tokens, rituals |
| **3** | A full baked scene (room, desk, world) | medium | Frame concepts, immersive heroes |

Every level ships with a **level-0 fallback** (a still image of the same camera view) for low-end devices, reduced motion, and while loading.

## 2. Stacks

- **Blender** (geometry, materials, light baking, offline renders), in either mode:
  - **MCP** (Blender open with the add-on): `execute_blender_code` and `look` for an interactive loop.
  - **Headless CLI** (no UI needed): `blender -b --python build_scene.py` and `blender -b scene.blend --python bake.py`. Use this when MCP isn't connected; it's also best for repeatable builds.
  - Check the version and GPU first (`blender --version`; Cycles devices OPTIX/CUDA/HIP/METAL). APIs drift between versions: look nodes up by type, wrap renamed inputs in try/except.
- **Runtime:** the project's own stack.
  - **Plain three.js** (vanilla, Vite, any framework).
  - **react-three-fiber** (React projects): the same materials as `shaderMaterial`; use `useFrame` for the loop, `<Suspense>` with the poster as the fallback, `frameloop="demand"` when nothing animates, drei's `<PerformanceMonitor>` for the governor, and `useGLTF` / `useTexture` for loading.
- **Pure-code alternative** (no Blender): procedural geometry and canvas textures in three.js (as in *room-at-dawn*). Bake the light at **build time** with a GPU path tracer (e.g. `three-gpu-pathtracer`) or a CPU tracer in workers, and ship the result. Never trace on the visitor's machine.

## 3. Realism rules (what makes it read as a photo)

1. **Real units and proportions** (metres; real furniture heights; a camera at human eye height of 1.2–1.6m; real lens angles of 30–50mm).
2. **Bevel every edge** (≥1.5–6mm). Razor edges are the first CG tell.
3. **Simulate how materials are made, then add wear.** Wood: ring bands distorted along the board, pores, roughness that varies with the grain. Plaster: fine bump, big soft unevenness ("never truly flat"). Fabric: weave plus sheen. Use object-space procedural textures so nothing needs UVs until the bake.
4. **Imperfection everywhere:** nothing perfectly aligned, nothing perfectly flat, slight rotations, seeded randomness (deterministic; never `Math.random()` in builders).
5. **Light is the story.** One clear motivated source (sun through a window, a lamp), a closed environment so light only enters where it should, bounce light (path traced), soft sky fill. **Close the room**: open walls leak light and break the illusion.
6. **Glass:** hide window glass from shadow rays (`visible_shadow = False`) so sunlight passes through. Real glass blocks direct sun without caustics.
7. **Lived-in story:** a mug, papers, a pen, books leaning, a chair pulled out. Story beats polygons.
8. **The exterior** (window views) is a pre-rendered **backdrop image** (out of focus, brighter than the room), not live geometry. Shade it alive at runtime.
9. **Grade the picture** in one place: AgX or a filmic tone curve, cool shadows / warm highlights, subtle bloom, vignette, 1–3% grain.

## 4. Baking pipeline (proven in the Ma-UI test scene)

**Split colour from light.** Bake an **albedo** map (sharp detail) and separate **light layers** (smooth, denoise cleanly, can be lower resolution):

```
final = albedo × (sky + sun × dapple(t) × clouds(t) + lamp × switch(t)) × lightScale
```

The separate layers make the scene *alive and interactive* for free: animate the sun (moving leaf shadows, passing clouds) and switch lamps at runtime, with no real-time lights.

**Steps:**
1. **Build** (`build_scene.py`): seeded geometry, procedural materials, lights tagged per layer, the camera, the exterior in its own collection. Save the `.blend` and render a **preview** (this becomes the poster).
2. **Group** the static meshes by texel needs (room shell / props / each animated part such as plant or curtain). Make the materials single-user per group. Join each group, give it **one fresh UV map**, and run `smart_project` (angle ~66°, margin ~0.004) and `pack_islands`.
3. **Bake** (Cycles, GPU):
   - `DIFFUSE` + `{COLOR}` at 1 sample → **albedo** (4096 for props, 2048 for the shell)
   - `DIFFUSE` + `{DIRECT, INDIRECT}` at 256–512 samples, **once per light layer** (toggle lights and the world strength between bakes) → sky, sun, lamp (1024–2048)
   - Margin in pixels ≥ resolution/256.
4. **Denoise** the light layers with **OIDN**, which ships with Blender. Call `lib/libOpenImageDenoise.so.2` through `ctypes` (filter `"RT"`, `hdr=true`, `FLOAT3` shared buffers). Don't denoise albedo.
5. **Encode** light as 8-bit with an sRGB curve and a fixed scale (`value / lightScale`, lightScale ≈ 4; check the 99.9th percentile per layer). Albedo goes to 8-bit sRGB. Convert both to WebP/AVIF (or KTX2) for shipping.
6. **Backdrop:** hide the interior, widen the FOV ×1.33 for a parallax margin, add depth of field, render with the *Standard* view transform → `backdrop.png`.
7. **Export** a `.glb` (selected groups, no materials, UVs and normals, Y-up) plus `layout.json` (texture names, lightScale, camera, sun direction, lamp position, window rectangle) converted to Y-up: `(x, y, z)_blender → (x, z, -y)`.

**Fast loop:** a `fast` flag (¼ resolution, 64 samples) gives a full pipeline in ~30s. Use it for every iteration and do the full bake only at the end.

## 5. Runtime (cheap by design)

- **One custom shader per group:** sample albedo plus the light layers and combine them with the uniforms (`uSun`, `uLamp`, `uGust`, `uTime`). Textures use `colorSpace = SRGB` (hardware decode), `flipY = false` for glTF UVs, and anisotropy ≤ 8.
- **Dapple:** project the world position along the sun direction onto a plane, then sample animated fbm noise → moving leaf shadows inside the baked sun patch.
- **Vertex-shader motion** for parts that move: curtains (amplitude grows toward the free hem), plants (grows with height above the pot), trees (crown lean → limb → leaf flutter, with a travelling gust field). Motion stays small, because the light was baked in the rest pose.
- **Backdrop plane** at ~9m along the camera's view, with a foliage-masked UV wobble for wind, brightened ×1.5–2.
- **Particles:** dust in the sunbeam (additive points that are bright only where a ray from the point back toward the sun passes through the window), steam, sparks. Use a few hundred, not thousands.
- **Post:** render to a half-float target → a small bloom → tone mapping (AgX) → one grade pass (split tone, vignette, grain).
- **Life layers** (as in `life-and-physics.md`), wired to the uniforms: random cloud dips, gusts that move the curtain, plant and trees *together*, a cursor parallax spring and slow camera breathing, a signature click (lamp on/off with a warm-up flicker), and a keyboard path.

## 6. Smoothness rules

| Budget (per frame) | High tier (discrete GPU) | Mid (integrated laptop GPU) | Low (phone / old laptop) |
|---|---|---|---|
| Frame time | ≤ 8ms | ≤ 16ms | Fall back to level 0/1 |
| Draw calls | < 150 | < 80 | — |
| Triangles | < 1.5M | < 500k | — |
| Texture memory | < 400MB | < 200MB | — |
| Pixel ratio | ≤ 1.5 | adaptive 0.6–1.25 | — |

- **Frame-time governor:** average over 1s; above 20ms, lower the pixel ratio by 0.15; below 13ms, raise it by 0.1 (clamped).
- **Pause** when the tab is hidden and when the canvas is off screen. Stop loops that have settled.
- **Load order:** the poster (same camera) appears instantly → the glb and textures load in the background → the first frame renders → crossfade. Mark the page ready only after textures decode.
- **Capability gate:** reduced motion, low-end hardware (≤2 cores and ≤2GB) or a software renderer (SwiftShader/llvmpipe) → stay on the poster with a CSS-only life layer.
- **Ship compressed assets:** meshopt or Draco geometry; WebP/AVIF or KTX2 textures; light layers at half the albedo resolution.
- **Measure, don't guess:** `renderer.info.autoReset = false`, reset once per frame, and read calls and triangles across *all* passes. Show it all in a `?debug` overlay.

## 7. Testing loop (required)

- **Screenshots** of the named camera after every stage (block-out → light → materials → detail → grade). Look at them, and compare with the Blender preview.
- **Headless GPU on Linux:** `--use-gl=angle --use-angle=gl-egl --ignore-gpu-blocklist --enable-gpu` usually gives the **integrated** GPU. That makes it a good "mid tier" test. Log the WebGL renderer string so you know what you measured.
- **Measure** fps, frame time, draw calls, triangles and pixel ratio over 120 frames, idle and while interacting. Also test reduced motion, a narrow viewport, and the poster-only fallback.
- Nothing ships over budget on the mid tier.

## 8. Pitfalls found in the test scene (check these first)

- **Light leaks at corners:** wall boxes that only *touch* at a corner let sun through the gap. Make walls overlap.
- **Open rooms:** missing walls let light in from the wrong side. The preview can still *look* plausible, so check the sun's direction vector.
- **Dapple on all sun = blotchy walls:** bake the sun as **DIRECT** and **INDIRECT** layers, and apply moving shadows only to the direct one.
- **EffectComposer with a custom render target** starts at 1×1, which gives a uniform single-colour screen. Call `composer.setSize()` and `setPixelRatio()` right away.
- **flipY:** glTF UVs need `flipY = false`; plain `PlaneGeometry` textures need `true`. A wrong flip shows the image upside down.
- **The no-post debug view** skips tone mapping and colour conversion, so it looks too dark and saturated. Judge the look only through the full pipeline.
- **The backdrop** needs a ground plane larger than the view, and foliage dense enough to read as a mass (thousands of leaf cards in 2–3 shades, not blobs).
- **Iterate the backdrop separately** (a backdrop-only render script, ~30 s) instead of re-baking the whole room (~5 min).
- **Effort control:** for a test or prototype, stop at "reads right and hits budget". Polish only for the final build.

## 9. Effort honesty

- A **level 2** hero object: about a session.
- A **level 3** small scene (a corner of a room): one to a few sessions.
- A **level 3** full room at *room-at-dawn* fidelity: many sessions; expect a dedicated generator per hero object (cloth, plants, trees).

Say this in the concept pitch's "Cost" line.
