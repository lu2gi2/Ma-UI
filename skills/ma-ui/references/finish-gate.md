# Finish gate (automated checks before showing the user)

The self-check list in `SKILL.md` is judgement; this gate is **measurement**. `scripts/gate.mjs` opens the page in headless Chrome, scrolls through it so lazy content and reveals mount, and checks what eyes miss. It counts rounds, so fixing loops for real but still ends.

## Run it
```bash
# once, if the project doesn't have it: npm i -D puppeteer-core  (or install it in a scratch folder and run from there)
node <skill>/scripts/gate.mjs <page.html | http://localhost:PORT/path>          # desktop 1440x900 + phone 390x844 (+ a 320 walk)
node <skill>/scripts/gate.mjs http://localhost:5173/ --login .ma-ui/login.json  # pages behind a login
node <skill>/scripts/gate.mjs … --reset      # start counting rounds again (a new build)
node <skill>/scripts/gate.mjs … --json       # machine-readable
```
- **Local only:** a file, or `localhost` / `127.0.0.1` / `*.localhost` / `*.test`. It never opens a public site.
- **Login file:** a JSON list of steps: `[{"goto":"http://localhost:5288/#/login"},{"type":["input[type=text]","admin"]},{"type":["input[type=password]","demo12345"]},{"key":"Enter"},{"wait":2000}]`. Never commit real credentials.
- **Outputs:**
  - screenshots per width in `.ma-ui/gate/`. **Look at them**: the gate measures, but it doesn't judge beauty.
  - the round state in `.ma-ui/gate.json`
- **Exit codes:**
  - `0`: no FAIL
  - `2`: FAILs left with rounds remaining; fix them and run again
  - `3`: rounds used up (default 3); report what's left to the user instead of looping
  - `1`: error

## What it checks

| Id | Level | What |
|---|---|---|
| `overflow`, `overflow-320` | FAIL | Page wider than the screen at 390 or 320px (names the culprits) |
| `tap-size` | FAIL | Phone targets under 44×44px (inline links in running text are exempt) |
| `collide` | FAIL | Interactive targets overlapping on the phone |
| `lang`, `viewport-meta`, `h1` | FAIL | Document basics |
| `img-alt`, `img-broken`, `label` | FAIL | Images without alt, broken images, form fields without labels |
| `contrast` | FAIL | Text below WCAG AA on solid backgrounds (text over images or gradients is skipped; check it by eye) |
| `transition-all` | FAIL | `transition: all` anywhere (`motion.md` §2) |
| `copy-slop`, `copy-emoji` | FAIL | Hype words or emoji in headings and buttons |
| `console-error` | FAIL | JS errors, failed resources |
| `reduced-motion-loops` | FAIL | Infinite CSS animations still running under `prefers-reduced-motion` |
| `tab-invisible` | FAIL | Keyboard stops landing on invisible elements |
| `rtl-dir`, `rtl-tracking` | FAIL | RTL page without `dir`, or letter-spacing on Arabic/Hebrew (`rtl.md`) |
| `title`, `heading-skip` | WARN | Empty title, heading levels skipped |
| `scale-0` | WARN | `@keyframes` entrance from `scale(0)` |
| `loop-on-control` | WARN | An infinite animation on a button, link, input or table cell (loops belong to the life layer) |
| `ai-default-font` | WARN | Display font is an AI default (fine only if the user chose it at check-in 3) |
| `copy-slop-body` | WARN | Hype words in body copy |
| `empty-area` | WARN | A section that is more than 80% nothing (airy is fine; empty is not) |
| `hidden-at-rest` | WARN | Text still invisible after scrolling through (a reveal that never fired, or a closed menu) |
| `focus-style` | WARN | Keyboard stops with no visible outline or ring |
| `reduced-motion-raf` | WARN | A requestAnimationFrame loop still running under reduced motion (fine only if it renders a still scene on demand) |
| `no-js` | WARN | Under 30% of the text renders without JavaScript (normal for apps, a problem for landing pages) |

## How to use the result
1. Fix every FAIL that's a real problem, then run again. Don't "fix" a FAIL by hiding things from the checker.
2. Read every WARN. Fix the true ones; for intentional ones (the user chose that font; a scene canvas renders on demand), say so in the report.
3. Open the screenshots and compare them with the self-check in `SKILL.md`: identity assets, concept reach, life, legibility.
4. **Out of rounds?** Stop and list the remaining FAILs for the user with a one-line reason each.

The gate doesn't replace looking. It can't see whether the concept works, whether a stagger reads as a wave, or whether a 3D scene hits its frame budget (use the `scenes-3d.md` testing loop for that).
