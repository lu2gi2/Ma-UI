# Craft toolbox

These are **tools, not mandates.** Apply them in service of the chosen concept. In Keep and Evolve modes, adapt them to the existing design language rather than replacing it.

## 1. Tokens

Define these once and use only these. All values are placeholders; derive them from the concept.

```css
:root {
  --hue: <concept hue 0-360>;                     /* tints every neutral */

  /* surfaces a few lightness steps apart, never pure black or white */
  --base:  oklch(0.17 0.006 var(--hue));
  --panel: oklch(0.21 0.007 var(--hue));
  --raise: oklch(0.25 0.008 var(--hue));
  --text:  oklch(0.94 0.014 var(--hue));
  /* light theme: base ≈ .97, panel ≈ .95, raise = 1, text ≈ .2 */

  /* every other tone is MIXED, not a new hex value */
  --muted: color-mix(in oklab, var(--text) 56%, transparent);
  --faint: color-mix(in oklab, var(--text) 34%, transparent);
  --line:  color-mix(in oklab, var(--text) 8%,  transparent);

  /* one accent family at one temperature: core / mid / deep */
  --accent-core: <lightest>;  --accent: <mid>;  --accent-deep: <deep>;
  --shadow-tint: oklch(0.25 0.04 var(--hue));    /* shadows take the scene's hue */

  /* type roles: see fonts.md */
  --font-display: <chosen>; --font-text: <chosen>; --font-data: <chosen>; --font-accent: <optional>;

  --ease-out-soft:    cubic-bezier(.22, 1, .36, 1);   /* default */
  --ease-in-out-soft: cubic-bezier(.65, 0, .35, 1);   /* loops, back-and-forth */
}
```
- Name tokens after their role or the concept (`--board-bezel`, `--marker-blue`), not `--purple-500`.
- Data colours (chart series, status) come from the concept's palette and must be distinguishable for colour-blind users.

## 2. Typography in use
- **Big headings:** line-height `1.0–1.1`, letter-spacing `-0.01em` to `-0.03em`, `text-wrap: balance`. Choose the display weight to suit the font; medium often reads more crafted than bold.
- **Small text:** letter-spacing `+0.01em` to `+0.04em`. Tracking runs tighter as text gets bigger and looser as it gets smaller.
- **Few sizes:** display, title, body, caption. Use `tabular-nums` for anything that changes or sits in columns.
- **Second-line contrast (optional):** a statement followed by a dimmed continuation.
- **One signature word (optional):** a single word with special treatment (recipe 4.6).
- **Corner labels:** tiny two-level labels in corners or edges (a faint caption over a brighter value). Write them in the concept's language.

## 3. Colour
- One dominant hue per scene. Images are graded to match.
- Mode or state switches (themes, time of day) change the *whole* lighting, not one surface.
- Keep text at AA contrast or better after mixing.

## 4. Light and material recipes

### 4.1 Physical primary button
```css
.btn-primary { position: relative; isolation: isolate; border-radius: 999px; }
.btn-primary::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit;
  background: linear-gradient(<lighter>, <slightly darker>);
  box-shadow: inset 0 1px rgb(255 255 255 / .7),
              inset 0 -1px color-mix(in oklab, var(--shadow-tint) 25%, transparent),
              0 0 0 1px rgb(0 0 0 / .35), 0 6px 18px -6px rgb(0 0 0 / .6); }
```
Secondary buttons stay quiet: a raised surface, a 1px line, no glow.

### 4.2 Glow that follows the cursor (lags slightly behind the pointer)
```js
function attachGlow(host, { rest = false } = {}) {
  const s = { x: 0, y: 0, tx: 0, ty: 0, k: .35 }; let raf = 0;
  const paint = () => { host.style.setProperty('--gx', s.x + 'px'); host.style.setProperty('--gy', s.y + 'px'); };
  const tick = () => { s.x += (s.tx - s.x) * s.k; s.y += (s.ty - s.y) * s.k; paint();
    raf = Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > .3 ? requestAnimationFrame(tick) : 0; };
  const go = () => { raf ||= requestAnimationFrame(tick); };
  const park = () => { s.tx = host.offsetWidth - 8; s.ty = host.offsetHeight / 2; s.k = .085; go(); };
  host.addEventListener('pointerenter', () => host.style.setProperty('--glow', 1));
  host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect();
    s.tx = e.clientX - r.left; s.ty = e.clientY - r.top; s.k = .35; go(); });
  host.addEventListener('pointerleave', () => rest ? park() : host.style.setProperty('--glow', 0));
  if (rest) { host.style.setProperty('--glow', 1); park(); }
}
```
```css
.glow-layer { position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  opacity: var(--glow, 0); transition: opacity .5s var(--ease-out-soft);
  background: radial-gradient(120px 80px at var(--gx) var(--gy), var(--accent-core),
    color-mix(in oklab, var(--accent-core) 50%, transparent) 45%, transparent 80%); }
```

### 4.3 Light travelling around a border
*Life layer only:* use it on a hero or first-visit element (a landing page's main input or CTA), never on controls in product UI people use all day (`motion.md` §0).
```css
@property --a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.flow { position: relative; border-radius: 28px; }
.flow::after { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; pointer-events: none;
  background: conic-gradient(from var(--a), transparent 0 70%, var(--accent-core) 85%, transparent);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor;
          mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  animation: orbit 6s linear infinite; mix-blend-mode: plus-lighter; }
@keyframes orbit { to { --a: 360deg; } }
```

### 4.4 Glass chips (only where they sit over imagery)
```css
.chip { backdrop-filter: blur(9px) saturate(140%);
  background: linear-gradient(180deg, rgb(255 255 255 / .46), rgb(255 255 255 / .2));
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / .55), inset 0 1px rgb(255 255 255 / .85),
              0 10px 28px -14px color-mix(in oklab, var(--shadow-tint) 70%, transparent); }
```

### 4.5 Edges and texture
- Fade imagery out with `mask-image` gradients instead of hard boxes.
- On scroll, give the header a soft radial halo (backdrop blur plus a radial mask), not a full-width bar.
- One faint texture layer: a dot grid, noise, paper grain or glare streaks, at 3–6% opacity.
- **Glass or screen glare** (good for frames such as boards, devices and windows): two or three diagonal soft white bands at 4–8% opacity, which can drift a few pixels with the pointer.

### 4.6 Signature word
```css
.sig { position: relative; display: inline-block; color: transparent;
  text-shadow: 0 0 7px color-mix(in oklab, var(--accent) 40%, transparent),
               0 0 24px color-mix(in oklab, var(--accent-deep) 32%, transparent); }
.sig::after { content: attr(data-text); position: absolute; inset: 0;
  background: linear-gradient(100deg, var(--accent-core), var(--accent) 22%, var(--accent-core) 40%,
              var(--accent-deep) 58%, var(--accent) 76%, var(--accent-core));
  background-size: 250% 100%; -webkit-background-clip: text; background-clip: text;
  animation: shimmer 4.7s linear infinite; }
@keyframes shimmer { to { background-position: 166.667% 0; } }
```
One word per page only, in one hue family. It's a life-layer loop, so it belongs in a hero, never in product UI headers seen all day.

### 4.7 Shapes that melt together (logo marks, toggles)
```html
<filter id="goo"><feGaussianBlur stdDeviation="1.05" result="b"/>
  <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -12" result="m"/>
  <feComposite in="SourceGraphic" in2="m" operator="atop"/></filter>
```

### 4.8 Hand-drawn marks (underlines, circles, arrows)
Draw an SVG path with slight irregularity and animate `stroke-dashoffset` from the path length to 0 over 600–900ms with ease-out-soft. Add round caps and a slightly varying stroke width (two overlaid paths) for marker or chalk character.

## 5. Motion system

**`motion.md` governs every motion decision**: the frequency gate, easing, durations, choreography, gestures and the removal pass. This section only lists Ma-UI's recipes.

| Use | Duration | Easing |
|---|---|---|
| Button press | 100–160ms, `scale(.97)` | ease-out-soft |
| Hover on controls (colour / opacity) | ≤150ms | ease |
| Hover lift on a *primary* card (2–4px) | 150–200ms | ease-out-soft |
| Disclosure open | ~250–300ms | ease-out-soft |
| Product UI entrance (occasional surfaces) | 200–300ms | ease-out-soft |
| First-load hero entrance (once per visit) | 500–700ms | ease-out-soft |
| Number change after a real data change | 400–800ms | ease-out-soft, rolling digits |
| Ambient loops (life layer only) | 4–8s | linear or ease-in-out-soft |

```css
/* first-load hero entrance only, not product UI (see motion.md §1) */
@keyframes rise { from { opacity: 0; filter: blur(4px); transform: translateY(14px) scale(.985); } }
.rise { animation: rise .6s var(--ease-out-soft) both; animation-delay: calc(var(--d, 0ms) + 80ms); } /* set --d per element, importance-weighted with shrinking gaps, never a uniform i×60ms */
```
- **Headline focus-pull:** the title starts blurred and comes into focus; the scene builds in after it.
- **Overshoot pop** for badges and stamps: `scale(.7) → 1.06 → 1`.
- **Disclosure:** animate `grid-template-rows: 0fr → 1fr`. The content fades in from `blur(6px)` and `translateY(-6px)` after a 75ms delay.
- **Rolling digit counters** for KPIs: each digit is a vertical strip of 0–9 that translates to the target digit, staggered from right to left. Roll only when the value *really changes*, not on every mount (`motion.md` §1).
- Animate only `transform`, `opacity`, `filter` and `@property`-registered variables.
- **Pointer-driven values use lerp or springs:**
  ```js
  const spring = v => ({ value: v, speed: 0, target: v });
  const step = (s, k = .05, d = .2) => { s.speed += (s.target - s.value) * k - s.speed * d; s.value += s.speed; };
  const still = s => Math.abs(s.target - s.value) < .01 && Math.abs(s.speed) < .004;
  // lerp: ~.35 fast followers, ~.1 ambient light, ~.04–.08 opacity/power fades
  ```
- No fade-in-on-scroll on every section. At most a hero entrance, plus a reveal where it explains something.

## 6. Layout and composition
- **Keep the user's grouping and gaps** unless they approved a change. Separate stat blocks with gaps read as separate objects, and that is often deliberate.
- **Frame the scene** when the concept is a Frame: the UI lives inside the object (bezel, tray, rails, glare), and content panels sit on it.
- **Asymmetry with intent:** a headline block on one side, the scene or metadata on the other.
- **Spacing:** a consistent 4/8px scale; repeated sections share rhythm.
- **Radii follow a hierarchy:** a nested radius is the outer radius minus the padding.
- **Navigation can speak the concept** (tool rails, tabs as dividers, markers as theme switches) as long as it stays obvious and keyboard-accessible.
- **Mobile is designed, not squeezed:** chips scroll horizontally with snap, the frame simplifies (thinner bezel, tray becomes a bottom bar), and `env(safe-area-inset-*)` is respected.
