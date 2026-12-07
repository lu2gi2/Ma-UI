# Life, physics and shipping heavy effects

## 1. Layers of life

Add these in order and stop when the page feels right. Daily-use tools usually stop at layer 3 plus a small signature interaction.

1. **Ambient loop** (always on, tiny amplitude): drift, glare shift, twinkle, shimmer, a slow sway.
2. **Random idle beats:** every 6–10 seconds, at random gaps, something small happens (a mark fidgets, a particle crosses, a light flickers). Fixed intervals feel mechanical. **Pause beats while the user is interacting**, and resume only after the interaction has settled; first beat no sooner than ~2.5s after load (`motion.md` §4).
   ```js
   let next = performance.now() + rand(4500, 7500);
   function loop(t) { if (!hovered && t > next) { beat(); next = t + rand(6500, 10500); } … }
   ```
3. **The pointer as a force or a light:** the cursor lights, pushes or reveals things. Only bright or physical parts react.
4. **The background answers clicks:** clicking empty space does something small and on-concept. Ignore `a, button, input, form`.
5. **The signature interaction:** the concept made touchable (drag, swipe, open, stamp, erase, shake).
6. **A self-demo once:** about 1–1.5 seconds after the section enters view, play the interaction automatically, once.
7. **Scene states:** a theme or time-of-day switch that changes the whole lighting, framed in the concept's language (closing a window shade = dark mode).
8. **Real-world context:** a human status line from real data (local time, "updated last night", live counts).

## 2. Physical objects (what makes them feel real)

### 2.1 A hanging object (badge, tag, sign, ornament) on a strap or string
- **3D (three.js plus a physics engine such as Rapier):**
  - **Strap:** a chain of small rigid links. Join each link to its neighbour **and** to the links 2 and 3 places away with **spring joints**; stiffness for the 1-, 2- and 3-apart pairs scales roughly ×0.6, ×1, ×0.45. Those longer-range springs give *bending stiffness*, so it moves like fabric instead of a loose chain.
  - **Hanging object:** a dynamic body with linear and angular damping (raise both while dragging).
  - **Brushing:** on pointer move over the object without a click, apply an **impulse at the hit point** proportional to the cursor velocity (clamp it to about ±12 horizontal and ±8 vertical, then scale it down). Brushing past it makes it swing.
  - **Drag:** raycast to find the grab point, intersect the pointer with a camera-facing plane, use `setPointerCapture`, and clamp to bounds.
  - **Scroll kick:** add angular velocity proportional to the scroll delta while it's in view.
  - **Material:** a rounded box geometry; a printed-card texture under a slightly glossy, scuffed sleeve (wear texture drawn in code); 2–3 soft rectangular studio lights; real shadows; ACES tone mapping.
- **Lightweight 2D (no engine):** a CSS rotation driven by an angular spring.
  ```js
  // θ: angle, ω: angular velocity
  ω += (-k * θ - 5 * ω) * dt; θ += ω * dt;     // k ≈ 30–80
  onScroll: ω = clamp(ω - dy * f, -40, 40);   onPointerDown: ω += kick;
  el.style.transform = `rotate(${θ}deg)`;      // stop the loop when |θ| and |ω| < .01
  ```

### 2.2 Paper, cards and tickets that bend
- While the object moves, **bend the plane** in the vertex shader: `z += halfW * (curve * (nx² - 1/3) + slant * nx)`.
- Drive `curve` from **vertical acceleration** and `slant` from **horizontal acceleration**, each through a spring (stiffness about 120, damping about 13). The paper flexes when yanked and settles back flat.
- Round the corners with an SDF in the fragment shader (anti-aliased with `fwidth`), so one plane gives smooth edges.
- CSS approximation: `perspective` plus a small `rotateX`/`skewY` driven by a spring following velocity.

### 2.3 Entry rituals (swipe, insert, open, stamp)
- **Model a state machine with visible feedback**, for example `idle → near → reading → success | error`:
  - each state has its own **display text**, **colour** (neutral → amber → green / red) and a **light** (LED, glow)
  - play a short **sound** on contact and on success
- **Tolerance:** snap the object into the slot once it's close; accept a swipe across a width threshold; on error, say why ("Try again, slower").
- **On success:** hold for about 1 second, then transition into the site.
- **Rules:** play on **first visit only** (localStorage flag), show a **Skip** link at all times, and offer a **replay** link inside the site (for example "Return to gate"). Always mark the site as `inert` / `aria-hidden` while it's covered.

### 2.4 Textures drawn in code (no image weight, and they never look stock)
- **Paper grain:** a base colour, 10–20 faint large radial blotches, then hundreds of tiny speckles at 3–10% alpha.
- **Scuffs and wear on plastic or glass:** about 30 thin quadratic-curve strokes at 10–30% alpha near the edges.
- **Brushed or scratched metal:** a noise field plus hundreds of short directional strokes at low alpha. Wrap and repeat it as a texture.
- **Displays (LCD, LED, signage):** draw text onto a canvas texture with a dark ground, faint horizontal scanlines every 4px, a glow (`shadowBlur`) in the state colour, and the concept's accent font. Pre-render one texture per state.

### 2.5 Other techniques by budget
- **CSS only:** `@property` angles and positions, conic-gradient orbits, shimmer, `animation-timeline: view()`.
- **A 2D canvas:** particles with fading trails travelling along Bézier paths, shrinking toward the horizon. Progress eases with `1 - (1 - t) ** 1.7`; fade over the last ~25% of life; at most ~40 trail points.
- **Image plus depth map (WebGL):** displace pixels by depth so near layers drift more, and use the cursor as a light that only brightens luminous areas:
  ```glsl
  float depth = texture(uDepth, uv).r;
  float rise  = sin(uTime*.7 + uv.x*3.)*.65 + sin(uTime*.47 - uv.x*6. + 1.7)*.35;
  vec2  shift = vec2(sin(uTime*.3 + uv.y*2.)*.011, rise*.028) * smoothstep(.15, 1., depth);
  vec3  c     = texture(uImage, clamp(uv + shift, .001, .999)).rgb;
  float lum   = dot(c, vec3(.299, .587, .114));
  vec2  d     = (vUv - uLight.xy) * vec2(uAspect, 1.);
  float light = exp(-dot(d, d) * 11.) * uLight.z * smoothstep(.1, .55, lum) * (.55 + depth*.45);
  c += uTint * light * .07;  c = mix(c, c * uGrade, light * .35);
  ```
- **Video tiles:** poster first; play while visible; load at most 2 at a time through a queue; crossfade skeleton → poster → video.
- **Sound:** generate it in code with WebAudio (oscillators, a noise buffer, gain envelopes, a compressor). Start only after a user gesture; provide a mute control.

## 3. Shipping it (non-negotiable)

**First paint is a picture, not a spinner.** For any 3D or heavy hero, ship a **still image of the same pose** (`fetchpriority="high"`, fixed width and height so nothing shifts).
```js
const start = () => (window.requestIdleCallback ?? (f => setTimeout(f, 1)))(async () => {
  const { createScene } = await import('./scene.js');           // the heavy chunk loads only now
  scene = await createScene(canvas);
  requestAnimationFrame(() => requestAnimationFrame(() => showCanvas())); // crossfade from the still image
}, { timeout: 1500 });
document.readyState === 'complete' ? start() : addEventListener('load', start, { once: true });
```

**Capability gate** for heavy effects and rituals. Fall back to the still image or the plain site.
```js
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lowEnd  = (navigator.hardwareConcurrency <= 2) && (navigator.deviceMemory <= 2);
const realGPU = (() => { const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
  if (!gl) return false; const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
  gl.getExtension('WEBGL_lose_context')?.loseContext(); return !/swiftshader|llvmpipe|software|basic render/i.test(r); })();
const rich = !reduced && !lowEnd && realGPU;
```

**Everything else:**
- Cap the device pixel ratio: about 1.5 for 3D and 1.25 for full-screen shaders on desktop, 1 on touch. Resize with a ResizeObserver; adjust the camera FOV and distance on narrow screens.
- **Pause off screen** with an IntersectionObserver: stop requestAnimationFrame, and use `[data-paused] * { animation-play-state: paused }`.
- Loops **stop themselves** once springs settle. Throttle to about 30fps when idle and about 60fps while interacting.
- **Reduced motion:** no loops, parallax or idle beats, and a beautiful static end state.
  ```css
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after {
    animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; } }
  ```
- **Dispose** of WebGL resources (geometries, textures, renderer) and observers on unmount.
- **Accessibility:**
  - interactive canvases get an `aria-label` describing the action ("Drag to move the badge")
  - every ritual has a keyboard path and a Skip
  - decorative layers get `aria-hidden` and `pointer-events: none`
  - focus rings are visible and in the concept's style
- **Verify:** watch the page idle for 10 seconds; check desktop and mobile widths, reduced motion, keyboard-only use and a low-end throttled profile; no long tasks in the performance panel.
