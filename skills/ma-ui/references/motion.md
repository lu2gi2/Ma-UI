# Motion rules: how things move

Ma-UI decides **what is alive** (the concept, idle life, signature interactions). This file decides **how each thing moves**, so the motion feels crafted rather than decorative.

## 0. Two layers: where life is allowed

| Layer | What's in it | Motion rules |
|---|---|---|
| **Life layer** | The scene, frame, backdrop, ambient particles, the token object, idle beats, the signature interaction, first-visit rituals, empty, success and onboarding moments | Ma-UI's liveliness rules (`life-and-physics.md`): continuous loops, random beats, rare events. Calm, low amplitude, pausable |
| **Control and data layer** | Buttons, inputs, menus, tabs, nav, tables, charts, numbers, lists, anything used many times a day | **The strict rules below.** Short, purposeful, often none at all |

Never put a loop, shimmer, pulse or idle wobble on a control or a piece of data. Never let the life layer block or delay an interaction.

## 1. Should it animate at all? (the frequency gate)

| How often the user sees it | Decision |
|---|---|
| **100+ times a day** (keyboard shortcuts, command palette, tab switches, route changes inside the app, list rows) | **No animation.** Instant. |
| **Tens of times a day** (hover, frequent toggles, list expansion) | Barely there: colour or opacity only, ≤150ms, or nothing |
| **Occasionally** (modals, drawers, toasts, popovers) | A standard animation |
| **Rarely or first time** (onboarding, empty states, success, the entry ritual) | The delight budget lives here |

- **Anything triggered from the keyboard is instant.** That isn't a judgement call.
- **Data the user reads or acts on doesn't move for style.** It animates only when the value *really changes* (a counter rolling from the old value to the new one after an action or refresh), never on every mount or re-render.
- **Name the purpose** before building: *feedback · spatial consistency · state change · preventing a jarring jump · explanation · delight* (delight only at the rare tier). If you can't name one, don't build it.

## 2. Ingredients

**Tool: the cheapest that works**

| Need | Tool |
|---|---|
| Hover, press, colour, toggled states | CSS transition |
| Entrance on mount with no JS | CSS `@starting-style` |
| Fixed motion that must stay smooth while the page is busy | CSS animation on transform/opacity (runs on the compositor) |
| Programmatic control | WAAPI `element.animate()` |
| Springs, layout and exit animations, gestures | A motion library (e.g. Motion), only if the project needs it |

**Properties**
- Animate only `transform` and `opacity`. `clip-path` is fine for reveals. Animate `height` only for accordions (or use `grid-template-rows`).
- **Never `transition: all`**: name the exact properties.
- **Never start from `scale(0)`.** Start from `scale(.9–.97)` plus `opacity: 0`; nothing real appears from nothing.
- Popovers, menus and tooltips grow **from their trigger** (`transform-origin` at the anchor). Modals stay centred.
- Move a dragged or animated element by setting its own `transform`, not a CSS variable on its parent; a parent variable recalculates styles for every child.

**Easing** (`ease-in` is never used on UI, because it delays the moment the user is watching):

| Situation | Curve |
|---|---|
| Entering or exiting | strong ease-out `cubic-bezier(.23, 1, .32, 1)` (Ma-UI's `--ease-out-soft` `(.22, 1, .36, 1)` is equivalent) |
| Moving or morphing on screen | strong ease-in-out `cubic-bezier(.77, 0, .175, 1)` |
| Hover / colour | `ease` |
| Constant motion (progress, marquee) | `linear` |
| Sheets and drawers attached to an edge | `cubic-bezier(.32, .72, 0, 1)` over ~500ms (iOS-like) |

Use the project's existing easing tokens. Don't invent curves by eye.

**Duration**

| Element | Duration |
|---|---|
| Button press feedback | 100–160ms (`scale(.97)` on `:active`) |
| Tooltips, small popovers | 125–200ms |
| Dropdowns, selects | 150–250ms |
| Modals, drawers, sheets, toasts | 200–500ms |
| First-load hero entrance, marketing, explanation | 500–800ms is fine (seen once per visit) |

**UI motion stays under 300ms** except for the exceptions above.

**Springs** for drag with momentum, elements meant to feel alive, interruptible gestures, and decorative cursor tracking. Use `{ duration: .5, bounce: .2 }` (Apple style) or stiffness/damping. Keep bounce at 0.1–0.3, only where force was applied (a drag release, playful moments), and zero when a button closes something. Cursor-tracked decoration goes through a spring or lerp, never raw pointer values.

## 3. Interruption and exits

- **Anything that can be triggered quickly** (toasts, toggles, hovers) uses **transitions, not keyframes.** Transitions retarget from the current value; keyframes restart from zero and jump.
- **Exit the way it entered.** A toast from the bottom leaves through the bottom. Exits are shorter, simpler and simultaneous; no reverse staggers.
- **Asymmetric timing when the user is deciding.** For press-and-hold to confirm, the hold runs `linear` (time passes linearly), and an early release snaps back fast with ease-out.
- **The perception of speed counts.** A 180ms dropdown feels faster than a 400ms one. After the first tooltip in a toolbar opens, the next ones open instantly.

## 4. Choreography (several things moving at once)

1. **Cast every moving element:**
   - **Lead**: the one thing to notice. It moves first and furthest.
   - **Support**: follows with smaller, shorter motion.
   - **Decoration**: fades only.
   - **Static**: everything else.

   If two elements want to lead, it's a hierarchy problem; motion won't fix it.
2. **One entrance per container.** If the panel slides in, its content is already inside it. Never animate a parent *and* stagger its children.
3. **Choose a relationship for each pair:**
   - **Together** (same object or same moment). This is the default.
   - **Overlap** (a stagger, when order means something).
   - **Sequence** (only when overlapping would look broken).
   - **Carry** (animate the parent; children ride along).
4. **Stagger budgets:**
   - **Product UI:** 30–80ms between items and under ~300ms in total. For long lists, stagger only the first few items.
   - **Hero or first visit:** 100–150ms steps on 0.5–0.6s entrances can read as a wave.
   - **Uniform stagger is forbidden.** Vary it by importance, and let the gaps shrink over the group.
5. **Never stagger frequent or keyboard-triggered UI** (menus, dropdown items, tab content, rows).
6. **Nothing waits on the choreography.** Everything visible is clickable immediately.
7. **Sync secondary effects to the moment they belong to** (the press, the landing), not to an arbitrary delay. Accents land with the lead.
8. **Removed elements leave the layout immediately**, so the siblings close the gap while it fades. View swaps crossfade.
9. **Direction follows the mental model.** Forward moves content left; back moves it right. Things the user triggered move outward from the point of interaction.
10. **Survive interruption.** Re-triggering mid-sequence stops the running animations before starting new ones. Test double clicks and quick switches.

**Attention loops** (an idle hint that invites interaction, e.g. a hand tapping or the self-demo):
- first run after ~2.5s, then rarely (~6s or more apart, or once per visit for big ones)
- **stop while the user interacts**, and resume only after the reset animation has finished

## 5. Gestures (drag, swipe, sheets, the signature physical interactions)

- **Track phase (pointer down): position follows the pointer 1:1.** No easing, no spring, no transition. Write `transform` directly; no framework state updates on each move.
- **Rubber band at the edges** (move a fraction of the overshoot, ~0.2) instead of a hard stop.
- **Release phase (pointer up):** finish with a spring **seeded with the release velocity**. Dismiss on **distance (~40–50%) or speed**, so a quick flick counts. A failed dismissal snaps back fast.
- **Interruptible:** the user can catch a moving sheet or object mid-flight and drag it back. Springs allow it; keyframes don't.
- **Linked values come from one source** (an overlay's opacity is derived from the drag progress, not animated separately).
- **Touch:** hit targets ≥44px (an invisible `::before` can enlarge them); `touch-action` set for the drag axis; hover effects gated behind `@media (hover: hover) and (pointer: fine)`; test on a real phone through the dev server's local IP.

## 6. Subtract: the removal pass (run it before review)

Put every animation on trial; keeping it has to be justified.

| Find | Do |
|---|---|
| Motion on keyboard actions, in-app route changes, tab switches, rows | Delete |
| Data re-animating on every mount or refresh | Delete (keep real value changes only) |
| Fade-in-on-scroll on every section | Delete. Keep at most a hero entrance, plus a reveal where it explains something |
| Hover scale or lift on cards that aren't the main action | Reduce to a colour/opacity change, ≤150ms |
| Infinite pulse, shimmer or glow on a **control** | Run once, or a static end state. (Loops belong to the life layer only) |
| Stagger over 80ms per item or 300ms in total | Cap it at ~30ms, or fade the group as one |
| UI motion over 300ms (not a modal, drawer, sheet or toast) | 200–250ms |

Check what depends on an animation before deleting it, so nothing is left invisible or its unmount timing breaks.

## 7. Performance (what makes motion stutter)

- **"Smooth on my machine" proves nothing.** The bar is a mid-range phone, and on a 120Hz screen each frame has half the time.
- **Diagnose in this order:**
  1. Which properties animate? Layout properties first, then `box-shadow` and `border-radius`.
  2. Is the page busy (loading, hydrating, a long task)? Move the motion to CSS or WAAPI.
  3. Are framework state updates firing every frame?
  4. Does it get worse as content grows? Look for an inherited CSS variable, or too many animating nodes.
  5. Is a blur above 20px being animated?
  6. Only then add `will-change: transform`.
- **CSS and WAAPI beat requestAnimationFrame under load** for fixed motion; use JS for dynamic or interruptible motion.

## 8. Reduced motion

**Fewer and gentler, not zero:**
- Keep the opacity changes that help understanding.
- Drop movement, parallax, bounce, loops and staggers; a group appears together.
- Direct manipulation (dragging) still works.
- A step-by-step explanation jumps between its frames instead of animating.
- The life layer settles into a beautiful static state.

## 9. Never ship (self-check)

`transition: all` · `scale(0)` entrances · `ease-in` on UI · motion on keyboard actions or 100+/day surfaces · UI motion over 300ms with no reason · popovers growing from the centre · keyframes on toasts or toggles · animating width/height/margin/top/left · ungated `:hover` motion · missing reduced-motion handling · uniform staggers · a parent entrance plus staggered children · loops on controls or data · choreography that blocks a click.

## 10. Feel check

Some things can't be judged from code:
- whether a stagger reads as a wave or a queue
- a spring's bounce
- whether a crossfade reads as one object

Record it, play it at 2–5× slower or step through it frame by frame, test gestures on a real device, and imagine the 50th use of the day. If you'd skip it, cut it.
