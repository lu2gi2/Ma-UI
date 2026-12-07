# Images and assets: getting animation-ready pictures

Real images made **for this concept** and **shaped for animation** are what move a UI from nice to lively and real. The code then makes them behave alive (depth, light, local motion, particles, physics).

**Timing:** only after the concept is locked (check-in 2) and the fonts are chosen (check-in 3). Prototypes use **placeholders** (gradients, shapes, simple drawings made in code), never real generated images, because prototypes get rejected and remixed.

---

## 1. What can be animated from a still image

Plan every asset around how it will move. That decides what to ask for.

| Effect (done in code: CSS / canvas / WebGL) | Asset needed |
|---|---|
| **Parallax depth** (layers move at different speeds with cursor or scroll) | Separate **layers** (background / middle / foreground), with extra margin at the edges so movement never shows a gap |
| **Living photo** (near parts drift more: clouds rise, grass sways) | The image **plus a depth map** of exactly the same framing (§5 makes one) |
| **Local motion** (water ripple, wind on leaves or grass, flag flutter, heat shimmer, steam, screen flicker) | The image; the agent paints a mask of the moving area |
| **Light** (cursor as a light or sun, glints on glass or metal, glare drift, a glowing window) | The image; ideally lit from a known direction, with the bright areas clearly bright |
| **Weather and particles** (snow, rain, dust, fireflies, sparks, leaves) | The image; particles are drawn in code on top |
| **Mood and time changes** (day → dusk → night, fog rolls in) | The **same shot in each state**: identical camera and composition, only the lighting changes |
| **An object you handle** (tilt, drag, flip, bend: a badge, pass, card, ticket, sign) | A flat, front-facing **texture** of each side: no perspective, no baked shadow, a plain background |
| **A still first, 3D after** | A **still** of the 3D object in its exact resting pose |
| **Text over imagery** | A composition with an empty **safe zone** where the text sits |

**Not possible from one still:** real new movement (a person walking, a door swinging with true perspective, a camera flying through a scene). Options for those:
- **2–3 images of the key states**, blended in code
- **a simple 3D plane or model** with the image as its texture (for example a door panel that rotates)
- **a short video loop**, if the user's plan includes a video model (optional; ask first)

---

## 2. Check-in 4: who makes the images

Show the **asset list** (§3) first, then ask:

> **Images for the build: how should we make them?**
> - **I generate them**: only if an image-generation tool is available in this session (check your tools; don't pretend).
> - **You generate them in a chat app** (ChatGPT, Gemini, …): I write a detailed prompt for each one; you paste it, save the result, and drop it in a folder.
> - **You have them already**: real photos or brand assets; tell me where they are.
> - **Skip images**: build the concept with code-drawn visuals only.

**Assume a chat app with no developer access:** the user types prompts into ChatGPT or Gemini and saves what comes out. So:
- They have no control over seed, exact pixel size or file format.
- Transparency isn't reliable.
- Consistency comes from **edits in the same chat**.

Every prompt is written for that reality.

**No limit on how many images:** ask for everything the concept needs, but as **one batched list** split into Required and Nice-to-have, never a drip of separate requests.

---

## 3. The asset list (show it before asking)

```
| # | File name to save as      | Purpose & animation             | Shape needed                     | Priority | App      |
|---|---------------------------|---------------------------------|----------------------------------|----------|----------|
| 1 | 01-style-anchor.png       | Sets the look for all the rest  | Hero scene, full composition     | Required | Gemini   |
| 2 | 02-hero-day.png           | Living photo + cursor light     | Same as 1, safe zone on the left | Required | Gemini   |
| 3 | 03-hero-night.png         | Night state (crossfade)         | EDIT of #2, lighting only        | Required | Gemini   |
| 4 | 04-badge-front.png        | Draggable 3D card texture       | Flat, front-on, solid #00FF00 bg | Required | ChatGPT  |
| … |                           |                                 |                                  | Nice     |          |
```
Tell the user to save the files into **`design-assets/raw/`** in the project, using exactly these names.

---

## 4. Writing prompts for chat apps

### Rules
1. **Make a style anchor first.** Image #1 sets the look: palette, lighting, rendering style, level of detail. Every later prompt says *"match the style, lighting and palette of the image above"* and, ideally, is sent **in the same chat**.
2. **Make variants by editing, not with new prompts.** Night versions, other states and missing layers are done as edits: *"Keep everything identical (same camera, framing, objects, positions). Only change: …"*
3. **One image per message.** Give the aspect ratio in words and numbers ("wide 16:9 landscape", "tall 9:16 portrait", "square 1:1").
4. **Ask for a solid flat background for cutouts.** Pure chroma green `#00FF00` (or magenta `#FF00FF` if the subject is green), with no shadow, gradient or floor. The agent removes it afterwards. Ask for transparency as well if you like, but don't rely on it.
5. **Spell out composition and the safe zone:** where the subject sits, which areas stay empty for text, and the margin around the edges.
6. **Use the palette from the tokens,** as colour names plus hex values: "dominant deep teal (#0F3B3A), warm cream highlights (#F3E9D2)".
7. **Fix the light direction** ("soft key light from the upper left") and keep it identical across all images.
8. **No text inside images** unless the concept needs it. Generated lettering is often garbled; real text goes in HTML.
9. **Say what to avoid:** "no watermark, no border, no extra objects, no text, no people unless stated, no lens flare, no vignette".
10. **Animation notes help the model:** "clouds should be separate and soft-edged (they will drift)", "keep the water surface large and calm (it will ripple)".

### Prompt template
```
[What] <subject and scene, one clear sentence>
[Style] <rendering style: photographic / soft 3D render / illustration…>; match the style anchor if one exists
[Camera] <angle, lens feel (wide / 50mm / macro), height, distance>
[Composition] <subject placement>; keep <area> empty for text; <margin> around edges
[Light] <key light direction, quality, time of day>; <bright areas that should glow>
[Palette] <colour names + hex from the tokens>
[Details] <materials, textures, small details that sell realism>
[For animation] <which parts will move and how they must look for that>
[Background] <full scene | solid flat #00FF00, no shadow, no floor>
[Format] <aspect ratio> <orientation>, high detail
[Avoid] no text, no watermark, no border, <other unwanted things>
```

### Edit prompt template (same chat, for variants and layers)
```
Using the image above, keep EVERYTHING identical: same camera, framing, objects, positions and style.
Only change: <the one change, e.g. "it is now night: moonlight from the upper left, warm light in the windows">.
Output the same aspect ratio.
```
- **Layers via edits:** *"…only change: remove the foreground <objects> and fill the space naturally"* (gives the background plate). Then *"…show ONLY the <foreground objects> on a solid flat #00FF00 background"* (gives the foreground plate).
- **Depth map via edit (fallback):** *"Create a grayscale depth map of this exact image: white = nearest, black = farthest, same framing, no other changes."* Always verify alignment (§5).

### App tips (chat versions)
- **Gemini:** best for **edits that keep things consistent** (same scene, new lighting or state; removing or isolating objects). Keep a set in one chat.
- **ChatGPT:** follows long, detailed compositions well, and sometimes manages transparent PNGs when asked (verify).
- **Short video loops:** only if the user's plan includes a video model. Ask before writing video prompts, and make them **short, seamless and calm** (camera locked, subtle motion).

---

## 5. Intake, checking and processing (the agent does this)

When the files arrive in `design-assets/raw/`:

### Check every image (look at it)
- Does it match the asset list: framing, safe zone, plain background where asked?
- Is it consistent with the style anchor: light direction, palette, level of detail?
- **Artefacts:** garbled text, extra limbs or objects, seams, blur, watermarks.
- **Size:** chat apps usually output ~1–2K pixels. That's fine for most uses. For a full-bleed hero, plan the crop and parallax margin around it (don't upscale blindly).
- **State variants:** overlay them on the base image. Same framing? If not, request a retake.

For any failure, write a **specific retake prompt** ("light must come from the upper left like image 1; the lamp moved, keep it at the right edge"). Retakes are batched too.

### Process locally (scratch venv; `pip install pillow numpy`, plus extras only when needed)
- **Cut out chroma backgrounds:** key out `#00FF00` / `#FF00FF` with a soft threshold, remove the green fringe on edges (despill), and feather the edge by 1px. Use `rembg` only if the background isn't solid.
- **Depth maps:** prefer a local monocular depth model (for example Depth Anything V2 Small through `transformers` in a scratch venv; it's a large download, so tell the user first). Otherwise use the edit-prompt depth map. **Check alignment:** overlay it on the image at 50%; edges must match.
- **Layers:** check that the plates line up. Extend edges for parallax margin (mirror or soft-fill the border strip).
- **Masks for local motion:** paint a grayscale mask of the moving area (water, sky, foliage) with code or simple thresholds plus manual polygons. Store it next to the image.
- **Colour match:** grade images toward the token palette if they drift (curves/levels in Pillow), so code-drawn elements and images belong together.
- **Export:** AVIF and WebP (with PNG for alpha if needed) at several widths (for example 640/1080/1600/2400), plus a small blurred placeholder. Put them in the app's public assets folder with `srcset`/`sizes`.
- **Keep the raw files** in `design-assets/raw/`, and keep the processing script, so assets can be regenerated after retakes.

### Wire up
Use the techniques in `life-and-physics.md`: depth shader, parallax, masked local motion, cursor light, particles, a textured 3D object, still-first loading. Every image-based effect still needs a static fallback for reduced motion and low-end devices.
