# Prototype picker (Round B)

The selected concepts live **behind one page with a switcher**, so the user flips between them full-size in the same place, instead of opening separate files.

## Rules

1. **Never touch production code.** The prototypes live in an isolated surface: `design-concepts/index.html` (standalone), or an isolated route such as `/prototypes/<slug>` when the project has a dev server. Nothing in production imports from it.
2. **Each variant diverges on a named axis.** Before building, state each variant's name and axis in a phrase. Names describe the direction ("Smart board", "Ledger", "Flight plan"), never "Option A". If two variants would differ only in colour or copy, they're one variant; replace one.
3. **Every variant fully works:**
   - real project content
   - the signature interaction
   - the idle life at all three time scales (with the rare event sped up)
   - at least 2 micro-interactions

   No lorem ipsum, no dead buttons.
4. **One variant at a time, full size, in real context**: a card has its siblings, a hero has the page under it. Never judge at thumbnail size.
5. **Swapping is instant.** Flipping happens often, so per the frequency rule the swap itself has no animation. Each swap **re-mounts** the variant so its entrance and self-demo play again.
6. **The picker is chrome, not a contestant.** It looks identical in every project (a neutral dark glass pill), never styled with the project's tokens, so it never reads as part of the design.
7. **Clean up after the choice.** When the user picks, delete the prototype surface (unless they want to keep it) and build the winner properly in Phase 6.

## Behaviour

- Keys **1–N** and **←/→** switch variants; **R** replays (re-mounts) the current one. Keys are ignored while typing in inputs or with a modifier held.
- Clicking a pill item switches. Exactly one item is active (`aria-current="true"`), with a highlight that slides to it (250ms strong ease-out, after first paint only, none under reduced motion).
- The choice survives reload through `?v=N`.
- If a variant uses the bottom-centre of the screen, put the picker at the top.
- Show the replay button only when a variant has entrance or self-demo motion worth replaying.

## Reference implementation (standalone HTML)

```html
<div id="stage"></div>
<nav class="mui-picker" aria-label="Concept variants">
  <span class="mui-picker-hl" aria-hidden="true"></span>
  <!-- one button per variant, named by direction -->
  <button class="mui-picker-item">Smart board</button>
  <button class="mui-picker-item">Ledger</button>
  <button class="mui-picker-item">Flight plan</button>
  <span class="mui-picker-div" aria-hidden="true"></span>
  <button class="mui-picker-item mui-picker-replay" aria-label="Replay (R)">↻</button>
</nav>
<style>
  .mui-picker { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 2147483647;
    display: flex; align-items: center; gap: 2px; padding: 4px; border-radius: 999px;
    background: rgba(10,10,10,.82); backdrop-filter: blur(12px) saturate(1.4); -webkit-backdrop-filter: blur(12px) saturate(1.4);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.08), 0 8px 24px rgba(0,0,0,.24), 0 2px 6px rgba(0,0,0,.12);
    font: 13px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; user-select: none; }
  .mui-picker[data-top] { bottom: auto; top: 24px; }
  .mui-picker-hl { position: absolute; top: 4px; left: 0; height: 28px; border-radius: 999px; background: rgba(255,255,255,.12); }
  .mui-picker[data-ready] .mui-picker-hl { transition: transform 250ms cubic-bezier(.23,1,.32,1), width 250ms cubic-bezier(.23,1,.32,1); }
  @media (prefers-reduced-motion: reduce) { .mui-picker[data-ready] .mui-picker-hl { transition: none; } }
  .mui-picker-item { position: relative; height: 28px; padding: 0 12px; border: 0; border-radius: 999px; background: none;
    color: rgba(255,255,255,.55); font: inherit; cursor: pointer; transition: color 150ms ease-out, transform 160ms cubic-bezier(.23,1,.32,1); }
  @media (hover: hover) and (pointer: fine) { .mui-picker-item:hover { color: rgba(255,255,255,.85); } }
  .mui-picker-item:active { transform: scale(.97); }
  .mui-picker-item:focus-visible { outline: 2px solid rgba(255,255,255,.4); outline-offset: 2px; }
  .mui-picker-item[aria-current="true"] { color: #fff; }
  .mui-picker-div { width: 1px; height: 16px; margin: 0 4px; background: rgba(255,255,255,.12); }
</style>
<script type="module">
  // variants[i] = {
  //   params: [{ key: 'beat', label: 'Idle beat (s)', min: 3, max: 20, step: 0.5, value: 8 }, …],   // optional: the tuning panel
  //   mount(el, { params, seed }) { …build into el, start the life layer…;
  //     return { stop() {/* stop loops, remove listeners */}, set(key, value) {/* optional: apply live */} } }  // or just return a stop function
  // }
  const variants = [ /* one per pill, in order */ ];
  window.muiVariants = variants;
  const stage = document.getElementById('stage'), nav = document.querySelector('.mui-picker');
  const hl = nav.querySelector('.mui-picker-hl'), replay = nav.querySelector('.mui-picker-replay');
  const items = [...nav.querySelectorAll('.mui-picker-item:not(.mui-picker-replay)')];
  let cur = 0, handle = null;
  const tune = (window.muiTune = window.muiTune || { values: {}, seeds: {} });   // per-variant params and seeds (filled by the tuning panel)
  const paramsOf = (i) => Object.fromEntries((variants[i].params || []).map((p) => [p.key, tune.values[i]?.[p.key] ?? p.value]));
  const place = () => { const b = items[cur]; hl.style.width = b.offsetWidth + 'px'; hl.style.transform = `translateX(${b.offsetLeft}px)`; };
  function mount(i) {                       // instant swap; re-mount so entrances and self-demos replay
    (typeof handle === 'function' ? handle : handle?.stop)?.(); stage.replaceChildren();
    requestAnimationFrame(() => { const el = document.createElement('div'); stage.append(el);
      handle = variants[i].mount(el, { params: paramsOf(i), seed: tune.seeds[i] ?? 1 }); window.dispatchEvent(new CustomEvent('mui:mount', { detail: i })); });
  }
  window.muiRemount = () => mount(cur); window.muiSet = (k, v) => handle?.set ? handle.set(k, v) : mount(cur); window.muiCurrent = () => cur;
  function set(i) {
    if (i < 0 || i >= variants.length) return;
    cur = i; items.forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    place(); const u = new URL(location); u.searchParams.set('v', i + 1); history.replaceState(null, '', u); mount(i);
  }
  items.forEach((b, i) => b.addEventListener('click', () => set(i)));
  replay?.addEventListener('click', () => mount(cur));
  addEventListener('resize', place);
  addEventListener('keydown', (e) => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= variants.length) set(n - 1);
    else if (e.key === 'ArrowRight') set((cur + 1) % variants.length);
    else if (e.key === 'ArrowLeft') set((cur - 1 + variants.length) % variants.length);
    else if (e.key === 'r' || e.key === 'R') mount(cur);
  });
  const v = parseInt(new URLSearchParams(location.search).get('v'), 10);
  set(v >= 1 && v <= variants.length ? v - 1 : 0);
  requestAnimationFrame(() => requestAnimationFrame(() => nav.setAttribute('data-ready', '')));
</script>
```
In a framework, keep the same behaviour idiomatically: state for the current variant, a keyed re-mount, and a layout effect to position the highlight. Each variant's `mount` must return a cleanup (or `{ stop }`) that stops its loops, so switching never leaves old animation loops running.

## Tuning panel (let the user tune the feel)

The life layer's *feel* is hard to settle in words: how often beats happen, how strong a glow is, how fast things drift. So the prototype gives the user **sliders and seeds**. Every variant declares its tunable `params`, and the agent bakes in whatever values the user settles on.

- **What to expose** (3–8 per variant, named in plain words): idle beat interval, ambient speed, particle count, glow or light strength, parallax depth, spring stiffness, the rare event's interval (sped up by default in prototypes), colour temperature. Don't expose layout or copy.
- **Seeds:** anything random (particle placement, beat timing, generated texture) uses a seed, so the user can step through variations (**previous / next / random / jump to a number**) and keep the one they like.
- **Live:** a slider calls the variant's `set(key, value)` when it can apply it live, otherwise it re-mounts. A seed change re-mounts.
- **Remembered:** values persist per variant in `localStorage` and survive switching between variants.
- **Hand-off:** a **Copy values** button copies `{ variant, seed, params }` as JSON. The user pastes it back into the chat, and those exact values become the build's tokens in Phase 6. The JSON is also shown in the panel, so it can be read off a screenshot.
- **Chrome, not design:** the panel uses the same neutral dark style as the picker. It's toggled with **T** or the ⚙ button, closed by default, top-right, and hidden in screenshots unless it's what you're showing.

```html
<button class="mui-tune-toggle" aria-label="Tune (T)" aria-expanded="false">⚙</button>
<aside class="mui-tune" hidden aria-label="Tune this variant">
  <div class="mui-tune-seed">
    <span>Seed</span><button data-s="-1" aria-label="Previous seed">‹</button><input type="number" min="1" aria-label="Seed"><button data-s="1" aria-label="Next seed">›</button><button data-s="r">Random</button>
  </div>
  <div class="mui-tune-params"></div>
  <pre class="mui-tune-json"></pre>
  <button class="mui-tune-copy">Copy values</button> <button class="mui-tune-reset">Reset</button>
</aside>
<style>
  .mui-tune-toggle { position: fixed; top: 20px; right: 20px; z-index: 2147483647; width: 36px; height: 36px; border: 0; border-radius: 999px;
    background: rgba(10,10,10,.82); color: rgba(255,255,255,.8); font: 16px/1 system-ui; cursor: pointer; backdrop-filter: blur(12px); }
  .mui-tune { position: fixed; top: 64px; right: 20px; z-index: 2147483647; width: 280px; max-height: calc(100vh - 140px); overflow: auto; padding: 14px;
    border-radius: 14px; background: rgba(10,10,10,.86); backdrop-filter: blur(12px) saturate(1.4); color: rgba(255,255,255,.85);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.08), 0 8px 24px rgba(0,0,0,.3); font: 12px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  .mui-tune label { display: grid; grid-template-columns: 1fr auto; gap: 4px 8px; margin: 10px 0; }
  .mui-tune input[type=range] { grid-column: 1 / -1; width: 100%; accent-color: #fff; }
  .mui-tune-seed { display: flex; gap: 4px; align-items: center; } .mui-tune-seed span { margin-right: auto; }
  .mui-tune-seed input { width: 64px; } .mui-tune input[type=number] { background: rgba(255,255,255,.08); color: #fff; border: 0; border-radius: 6px; padding: 4px 6px; }
  .mui-tune button { background: rgba(255,255,255,.1); color: #fff; border: 0; border-radius: 6px; padding: 5px 8px; cursor: pointer; font: inherit; }
  .mui-tune-json { white-space: pre-wrap; word-break: break-all; color: rgba(255,255,255,.55); font: 11px/1.35 ui-monospace, monospace; margin: 10px 0; }
</style>
<script type="module">
  // runs alongside the picker script above (uses window.muiTune / muiRemount / muiSet / muiCurrent and the same `variants`)
  const variants = window.muiVariants;   // expose the picker's array: window.muiVariants = variants;
  const T = window.muiTune, panel = document.querySelector('.mui-tune'), toggle = document.querySelector('.mui-tune-toggle');
  const box = panel.querySelector('.mui-tune-params'), seedIn = panel.querySelector('.mui-tune-seed input'), json = panel.querySelector('.mui-tune-json');
  const KEY = 'mui-tune:' + location.pathname;
  try { Object.assign(T, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(T)); } catch {} };
  const values = (i) => Object.fromEntries((variants[i].params || []).map((p) => [p.key, T.values[i]?.[p.key] ?? p.value]));
  const dump = (i) => { const o = { variant: document.querySelectorAll('.mui-picker-item')[i]?.textContent, seed: T.seeds[i] ?? 1, params: values(i) }; json.textContent = JSON.stringify(o, null, 1); return o; };
  function build() {
    const i = window.muiCurrent(); box.replaceChildren(); seedIn.value = T.seeds[i] ?? 1;
    for (const p of variants[i].params || []) {
      const v = values(i)[p.key], l = document.createElement('label'), out = document.createElement('output');
      l.textContent = p.label; out.textContent = v;
      const r = Object.assign(document.createElement('input'), { type: 'range', min: p.min, max: p.max, step: p.step ?? 'any', value: v });
      r.addEventListener('input', () => { const x = +r.value; (T.values[i] ||= {})[p.key] = x; out.textContent = x; save(); dump(i); window.muiSet(p.key, x); });
      l.append(out, r); box.append(l);
    }
    dump(i);
  }
  const setSeed = (s) => { const i = window.muiCurrent(); T.seeds[i] = Math.max(1, Math.floor(s)); seedIn.value = T.seeds[i]; save(); dump(i); window.muiRemount(); };
  panel.querySelectorAll('.mui-tune-seed button').forEach((b) => b.addEventListener('click', () =>
    setSeed(b.dataset.s === 'r' ? 1 + Math.floor(Math.random() * 9999) : (T.seeds[window.muiCurrent()] ?? 1) + +b.dataset.s)));
  seedIn.addEventListener('change', () => setSeed(+seedIn.value || 1));
  panel.querySelector('.mui-tune-copy').addEventListener('click', () => navigator.clipboard?.writeText(JSON.stringify(dump(window.muiCurrent()))));
  panel.querySelector('.mui-tune-reset').addEventListener('click', () => { const i = window.muiCurrent(); delete T.values[i]; delete T.seeds[i]; save(); build(); window.muiRemount(); });
  const show = (on) => { panel.hidden = !on; toggle.setAttribute('aria-expanded', String(on)); if (on) build(); };
  toggle.addEventListener('click', () => show(panel.hidden));
  addEventListener('keydown', (e) => { if ((e.key === 't' || e.key === 'T') && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !e.metaKey && !e.ctrlKey && !e.altKey) show(panel.hidden); });
  addEventListener('mui:mount', () => { if (!panel.hidden) build(); });
</script>
```
In the picker script, add `window.muiVariants = variants;` right after the `variants` array.

**Seeded randomness inside a variant**: use a small PRNG from the seed, never `Math.random()` for anything the user should be able to get back:
```js
const rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);   // const r = rng(seed); r() → 0..1
```

When presenting the prototypes, tell the user: *"Press **T** to tune each variant. When it feels right, click **Copy values** and paste them here."*

## Verify, then hand off

- Flip through every variant yourself first: each renders, every interaction responds, the console is clean, and old loops stop on switch. Take a screenshot of each.
- Then present a table and **stop; the choice belongs to the user**:

| # | Variant | Axis | When it's the right choice | Its cost |
|---|---|---|---|---|
| 1 | Smart board | Frame: classroom object | Daily tool for staff who live with boards | Needs a custom handwriting accent |

- Say where it's running (URL or file path) and which keys flip it. Don't pre-pick a favourite. If asked, answer with a reason rooted in the product's users and how often they'll use it.
- **Follow-ups:**
  - **riff `<variant>`**: keep the harness and build a new set that diverges around that direction.
  - **keep `<variant>`**: lock that concept in, then continue to check-in 3.
- If two variants converged while you built them, cut one and say so. Two truly distinct directions beat three padded ones.
