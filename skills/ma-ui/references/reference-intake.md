# Reference intake (when the user gives sites, videos or screenshots to learn from)

References are for learning **principles**: how something is built, why it feels alive, which techniques make it smooth. They're never a template to copy. Do the intake before pitching concepts (Phase 1 → Phase 3), and write down what you learned.

## 1. Websites
1. **Open the real page** (not a thumbnail or marketplace preview). If a login, a first-visit splash or a GPU gate hides the experience, find out how to see it (log in, clear storage, or check the code for the gate condition).
2. **Warm it:** scroll from top to bottom once, slowly, so lazy media and scroll reveals mount. Then return to the top.
3. **Capture a stitched full page:**
   - Step down in viewport-sized (slightly overlapping) steps, wait ~1–2s at each stop, and screenshot the settled viewport.
   - Stitch the slices vertically (e.g. `ffmpeg -i s%02d.png -filter_complex vstack=inputs=N full.png`).
   - **Don't trust a one-shot `fullPage` screenshot**: lazy and scroll-animated sites come out with blank bands. Reject any capture with blank bands or missing sections.
4. **Capture motion:**
   - Record the idle state for 10–20s (screenshots every ~1s, or a screen recording).
   - Record the main interactions: hover, click, drag, scroll.
5. **Read the build** (devtools or a headless browser):
   - fonts (`document.fonts`), colours and tokens (CSS variables), libraries (globals, script names, chunk names)
   - canvases and WebGL, video tiles, lazy chunks (`import()` names often reveal the features, e.g. `AccessPass`, `PlaneWindowScene`)
   - the gating conditions (reduced motion, device capability, first visit)

## 2. Videos (screen recordings, concept clips)
1. **Specs:** `ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of json clip.mp4`
2. **Frames at the story beats, not evenly spaced.** Combine:
   - scene changes: `ffmpeg -i clip.mp4 -vf "select='gt(scene,0.25)',showinfo" -vsync vfr beat-%03d.jpg`
   - plus start / middle / end, plus any visible transition
3. **A contact sheet** for an overview: `ffmpeg -i clip.mp4 -vf "fps=N/duration,scale=640:-2,tile=3x3" sheet.jpg`
4. For motion details (easing, stagger, spring overshoot), extract a short burst at the full frame rate around the moment and step through it.

## 3. Analyse in layers
Write one block per reference:

```
Reference: <name / url / file>
Story:        what it is, who it's for, the emotional arc, section order
Concept:      the idea (Frame / Token / Ritual / Living material), and how far it reaches into the UI
Layout:       framing, grid, sticky zones, density, how space is used
Type:         families (custom? which foundry?), roles, sizes, tracking
Colour/light: palette and temperature, light source, materials, grade
Motion:       the idle life at three time scales, entrances, hovers, the signature interaction,
              easing and durations (measured from frames where possible), choreography
Tech:         libraries and techniques (CSS / canvas / WebGL / physics / video), loading strategy,
              gating, fallbacks, performance tricks
A11y/perf:    reduced motion, keyboard, mobile behaviour, still-first loading
Learn:        3–5 principles worth carrying into this project
Don't copy:   the signature elements that make it *theirs* (its metaphor, illustrations,
              exact layout, copy, brand marks)
```

## 4. Hand-off
- Show the user the per-reference blocks, briefly: what you'll learn from each, and what you won't copy.
- Feed the **Learn** lines into the concept generation (`concepts.md` §1). The project's own world still decides the concept; references only raise the craft bar.
- Keep the captures in `design-references/` (stitched pages, beat frames, contact sheets) so later phases can compare against them.
