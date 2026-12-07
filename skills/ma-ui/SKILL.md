---
name: ma-ui
description: Turns a generic or AI-looking website/app UI into a crafted interface with its own idea, type and life — working WITH the user. First understands the project and protects any concept the UI already has, then runs four check-ins (keep / evolve / reimagine → concept pitches, then HTML prototypes of the chosen ideas → fonts: curated or a custom font the agent builds → animation-ready images, with detailed prompts the user can paste into ChatGPT or Gemini) before building. Use when the user asks to make a site, landing page, dashboard or app look premium, polished, senior, lively, animated, less AI-generated, or to redesign or upgrade an existing UI.
---

# Ma-UI

Turn a page that looks AI-generated into one that feels **designed by a person, around one idea, and alive**, together with the user. Do not invent a design on your own and impose it.

What makes a UI memorable:
1. **An idea from the project's own world**: an object, place or ritual that frames the UI, stands for its identity, or acts out what it does.
2. **The idea runs through everything**: layout, copy, labels, toggles, loading, empty states, endings.
3. **Type that fits the subject**, or a custom font, never the AI defaults.
4. **Physical behaviour**: springs, weight, bending, real light. Nothing moves on linear tweens.
5. **Ambient life**: something is gently alive at rest, and curiosity is rewarded.
6. **Smart engineering**: fast first paint, heavy effects only on capable devices, skippable, respects reduced motion.

The user owns the idea. You understand the project, propose options, build prototypes, and execute well.

---

## Hard rules

1. **Protect identity assets.** If the UI already has a concept (a frame, metaphor, special font, ornament, signature colour, custom illustration), never remove, flatten or "clean up" it unless the user picks *Reimagine*.
2. **Respect structure decisions.** Don't merge separated components, remove gaps, regroup cards, or change information architecture unless the user approved it. Separate blocks stay separate.
3. **Never change fonts without check-in 3.**
4. **Ask at the four check-ins and wait for answers.** Use the question tool if the harness has one; otherwise ask in chat and end your turn. Never answer them yourself.
5. **Keep everything that works:** content, routes, data, forms, auth, accessibility.
6. **No preset theme.** Every hue, metaphor and font traces back to this project. The examples in the references are for thinking, not copying.
7. **Use the project's stack.** Add a library (three.js, a physics engine, a font tool) only when the chosen concept needs it, and say so first.

---

## Workflow

### Phase 1: Understand the project (no questions yet)

- **Read the project:** README, routes and pages, components, data model, copy. Work out:
  - what the product **does** (as a verb), and **for whom**
  - **where** it is used (a lab, a classroom, a shop floor, a phone on a commute, a big display)
  - **how often** it is used: a daily-use dashboard needs calm, legible life; a one-time landing page can afford a big moment
  - the domain's **physical world**: objects, places, materials, rituals and sounds it brings to mind
- **Look at it:** screenshot every main screen at desktop and mobile width (headless browser or the project's dev server). Log in if needed, asking for credentials if you don't have them. **Scroll through the whole page before capturing** (step down to the bottom and back), so lazy-loaded sections, images and charts are actually rendered; otherwise the audit misses everything below the fold.
- **RTL check:** if the screen is (or should be) in Arabic, Persian, Urdu or Hebrew, read `references/rtl.md` now. Its rules override the rest of Ma-UI for type, tracking, line height, direction and fonts.
- **List the identity assets:** everything that already gives the UI character (frames, metaphors, fonts, ornaments, illustrations, colours, spacing habits, motion) with a one-line note on why each works.
- **Run the slop audit** → `references/slop-audit.md`. Mark which findings are real slop and which are identity assets that only *look* similar. Assets are never slop. Running `scripts/gate.mjs` on the current page gives measured findings (overflow, tap sizes, contrast, motion, copy) to add to the audit; see `references/finish-gate.md`.
- **References from the user** (sites, videos, screenshots to learn from)? Do the intake in `references/reference-intake.md`:
  - a stitched full-page capture after a warm scroll
  - frames at the story beats
  - an analysis in layers, ending with *Learn* (principles to carry over) and *Don't copy* (their signature elements)

Write a short **Project read** for the user: purpose, users, setting, usage frequency, identity assets, top slop findings, and what the references teach.

### Phase 2: Check-in 1, the mode

Skip this for a brand-new project with no UI yet; go straight to Phase 3 in Reimagine mode.

Ask, showing the Project read and naming the identity assets you found:

> **How should I treat the current design?**
> - **Keep**: keep the idea and theme exactly; I only improve craft (spacing, light, motion, life, performance) and fix real slop.
> - **Evolve**: keep the idea and theme; I suggest specific upgrades that deepen it, and you pick.
> - **Reimagine**: start a new concept from scratch (current identity assets become optional).

### Phase 3: Check-in 2, the concept (two rounds)

Read `references/concepts.md` and follow it. **First read `~/.ma-ui/history.json`** (concepts.md §3.5): don't re-pitch a metaphor or signature interaction from the last 5 projects, vary the archetype mix, and don't repeat the previous 2 projects' display font or palette, unless the project's identity demands it (and say why).

**Round A: text pitches.** Every pitch must be **interactive and alive**. That means it has:
- idle life at three time scales (continuous, random beats, rare events)
- one signature interaction, at least 3 micro-interactions in the concept's language, and a hidden reward
- data as life (for apps)
- reach into every screen

A palette plus a font plus hover states is a theme, not a concept; never pitch one.

- **Reimagine:** generate **at least 10 concepts**, score them (Fit / Interactive / Alive / Reach / Legibility / Feasible), drop anything under 4 on Interactive or Alive, and pitch the **top 3**, each from a different archetype where possible (Frame / Token / Ritual / Living material). Never pad the list with weak filler.
- **Evolve:** pitch **5–8 specific upgrades** that deepen the existing idea, each tagged idle / interaction / data / reach.
- **Keep:** list the craft fixes and **3–5 life additions** that stay inside the current idea, covering at least two idle time scales.

Use the pitch template in `concepts.md` (including "the first 30 seconds" storyboard and the 3D level). Ask the user to choose, combine, change or reject. Iterate until they select something.

**Round B: prototypes behind a picker** (Reimagine and Evolve; optional in Keep). Read `references/prototype-picker.md`.
- Build the selected ideas (at most 3, each on a **named axis**) as working variants behind **one picker page**: a neutral pill at the bottom; keys 1–N, ←/→ to switch, R to replay; instant swap that re-mounts the variant; `?v=N` keeps the choice.
- Each variant uses real project content, the first screen, the signature interaction, all three idle time scales, and 2+ micro-interactions. One variant at a time, full size.
- Flip through all of them yourself first (no console errors, loops stop on switch), screenshot each, then show a table of *when each wins / its cost*, and **stop**: the user picks one, says "riff" on one for a new round, or names a mix.
- Prototypes are disposable. Put them in `design-concepts/` (or an isolated route), never in the app's source; delete them after the choice unless the user wants to keep them.
- **Tuning panel:** each variant exposes 3–8 life-layer parameters (beat interval, drift speed, glow, particle count…) and a seed. Tell the user to press **T**, tune the feel, and paste back the **Copy values** JSON. Those exact values become the build's tokens.
- When the concept is locked, **write it to `~/.ma-ui/history.json`** (with the rejected ideas).
- Prototypes use **placeholder visuals** (gradients, shapes, simple drawings made in code). Never ask the user to generate images for prototypes; that happens at check-in 4, after the concept is locked.

### Phase 4: Check-in 3, type

Read `references/fonts.md`. Ask:

> **Fonts: which way?**
> - **Curated**: 2–3 font pairings from the approved list that fit the concept (shown as a specimen page).
> - **Custom**: I design and build a custom font for this project from the concept (display/numerals/accent), then show it in a specimen next to the curated options.
> - **Keep current** (offered only in Keep/Evolve when the current fonts are identity assets).

Then build the specimen HTML: candidates set in real UI fragments (heading, stat number, table row, button, the concept's accent text). Ask the user to pick. For **Custom**, build the font first (fonts.md → "Building a custom font"), then show it.

### Phase 5: Check-in 4, images and assets

Skip this if the locked concept is fully code-drawn. Otherwise, read `references/assets.md`.

1. Write the **asset list**: every image the build needs, what it's for, **how it will be animated**, and the shape that requires (layers, depth map, same-shot state variants, flat textures, safe zones). Split it into Required and Nice-to-have, with no limit on count.
2. Ask who makes them: **I generate** (only if an image tool is actually available) / **you generate in a chat app** (ChatGPT, Gemini…) / **you already have them** / **skip images**.
3. If the user generates them: give a **detailed prompt per asset**, written for chat apps (style anchor first, variants as edits in the same chat, solid chroma backgrounds for cutouts, palette and light direction fixed), plus the file name to save each one as in `design-assets/raw/`.
4. When the files arrive: **look at every image**, check consistency and alignment, and send batched retake prompts where needed. Then process them locally (cutouts, depth maps, layers, masks, colour match, AVIF/WebP at several sizes).

### Phase 6: Build

Implement the chosen concept in the real codebase, in this order:

1. **Tokens** (colour, type roles, easing, spacing): `references/craft.md`
2. **The concept's frame or token**: the object, surface or scene the UI lives in. If it's 3D (level 2–3), follow `references/scenes-3d.md`: build and bake ahead of time in Blender (MCP or headless CLI) or a build script, run cheap at runtime, and ship a still-image fallback.
3. **Type roles** wired to the chosen fonts.
4. **Light and material** on key surfaces: `references/craft.md`
5. **Motion system**: entrance, hover, press, disclosure, data changes, following `references/motion.md`:
   - **The two layers:** the life layer can loop; the control and data layer can't.
   - **The frequency gate:** keyboard actions and 100+/day surfaces get no motion.
   - **Easing and durations:** strong ease-out, UI motion under 300ms.
   - **Choreography:** one entrance per container, non-uniform staggers.
   - **Gestures:** 1:1 tracking, then a spring seeded with the release velocity.
6. **Life and physics**: ambient loop, idle beats, pointer reaction, signature interaction: `references/life-and-physics.md`. Use the user's tuned values from Round B. For specific effects (falling objects, scene states and seasons, light shafts, high-resolution materials, pixel ratio, small creatures, code-drawn illustration), follow `references/techniques.md`.
7. **Removal pass**: put every animation on trial (`motion.md` §6) and delete or reduce what can't justify itself.
8. **Copy** that speaks the concept (labels, empty states, loading, toggles, endings).
9. **Hardening**: performance, capability gating, reduced motion, accessibility (`life-and-physics.md` → "Shipping it").

At each step, re-check the hard rules. If a step would remove an identity asset or change structure the user didn't approve, stop and ask.

### Phase 7: Review with the user

- **Run the finish gate first:** `node <skill>/scripts/gate.mjs <page or localhost URL>` (`references/finish-gate.md`). Fix the FAILs and re-run, up to 3 rounds; then read the WARNs and look at its screenshots. If rounds run out, list the remaining FAILs for the user.
- Before/after screenshots of every main screen at desktop and mobile width. A short GIF or frame sequence of the signature interaction and the idle life, if possible.
- Self-check (below), then ask: *"What should I push further, tone down, or undo?"*
- At the end, update the project's entry in `~/.ma-ui/history.json` (final fonts, palette, 3D level).
- Iterate on their answer.

---

## Self-check before showing

- [ ] Every identity asset from Phase 1 is still present (unless Reimagine)
- [ ] No merged or regrouped components the user didn't approve
- [ ] The concept appears beyond the hero: copy, labels, toggles, empty or loading states
- [ ] Fonts are the ones chosen at check-in 3; no AI-default display fonts
- [ ] Data is still legible first (for dashboards and tools: numbers, tables and filters are not sacrificed to the concept)
- [ ] Something gently alive at rest; nothing busy; the signature interaction works with mouse, touch and keyboard
- [ ] Still image or skeleton first; heavy effects lazy-loaded and capability-gated; first-visit rituals are skippable and remembered
- [ ] `prefers-reduced-motion` gives a beautiful static state; animation loops pause off screen; DPR capped; AA contrast
- [ ] No slop tells left from the audit (excluding identity assets)
- [ ] Idle for 30 seconds: continuous life, at least one random beat, and the rare event all happen; nothing feels busy
- [ ] Motion passes `motion.md` §9 "Never ship": no `transition: all`, `scale(0)`, `ease-in`, motion on keyboard or 100+/day surfaces, loops on controls or data, uniform staggers, or choreography that blocks a click
- [ ] 3D scenes: within budget on an integrated GPU (measured, not guessed), poster first, fallback on weak devices and reduced motion
- [ ] Table row states read apart: header, normal row, hover, selected and keyboard focus are each recognisable at a glance
- [ ] Buttons share the control radius; no square-cornered buttons against rounded inputs and cards (or the reverse)
- [ ] RTL screens follow `rtl.md`: `dir` and `lang` set, logical properties, layout mirrored, directional icons flipped, mixed text isolated with `<bdi>`, one digit system, zero letter-spacing on Arabic, line height ≥1.6 for body
- [ ] Generated images match each other (light, palette, style), state variants line up, cutouts have clean edges, and every image ships as AVIF/WebP with `srcset` and a static fallback

## Reference files

| File | Read when |
|---|---|
| `references/slop-audit.md` | Phase 1 |
| `references/rtl.md` | Phase 1, when the screen is in Arabic, Persian, Urdu or Hebrew (its rules override the others) |
| `references/concepts.md` | Phase 3 (pitch method, template, examples, HTML prototype rules) |
| `references/prototype-picker.md` | Phase 3, Round B (picker harness, variant rules, hand-off table) |
| `references/motion.md` | Phase 6 (two layers, frequency gate, easing and duration, choreography, gestures, removal pass, motion performance) |
| `references/fonts.md` | Phase 4 (approved list, avoid list, custom font pipeline, specimen page) |
| `references/assets.md` | Phase 5 (what can be animated from images, asset list, chat-app prompts, checking and processing) |
| `references/craft.md` | Phase 6 (tokens, colour, type roles, light and material recipes, motion system) |
| `references/life-and-physics.md` | Phase 6 (ambient life, physics objects, entry rituals, procedural textures, shipping heavy effects) |
| `references/scenes-3d.md` | Phase 3 (3D level and cost in pitches) and Phase 6 (Blender/three.js/r3f pipeline, baking, realism and smoothness rules, testing) |
| `references/reference-intake.md` | Phase 1, when the user gives sites, videos or screenshots to learn from |
| `references/techniques.md` | Phase 6 (falling objects, scene states/seasons, light shafts, high-res materials, pixel ratio, creatures, code-drawn illustration) |
| `references/finish-gate.md` + `scripts/gate.mjs` | Phase 1 (measured audit) and Phase 7 (finish gate: overflow, tap size, contrast, motion, copy, keyboard, reduced motion, no-JS) |
