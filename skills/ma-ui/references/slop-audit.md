# Slop audit

Use this in Phase 1. List what you find on each screen.

**Before flagging anything, check it against the identity assets.** A deliberate ornament, frame, handwriting font or unusual colour that carries the project's idea is **not slop**, even if it looks like something on this list.

- In **Keep/Evolve**, flag only items that are not identity assets.
- In **Reimagine**, flag everything, and still tell the user which assets might be worth carrying over.

## Colour and surface
- Purple-to-blue (or rainbow) gradients on backgrounds, buttons and text, with no reason from the concept.
- Pure `#000` / `#fff`, or neutral grey with no hue.
- Grey or black drop shadows on everything; glassmorphism cards stacked on glassmorphism.
- Neon glows, pulsing rings, glossy blobs, or "aurora" backgrounds that mean nothing.
- Every colour is a raw hex value; no system, no mixing.

## Type
- An AI-default family as the identity font (Inter, Geist, Roboto, Poppins, Montserrat… see `fonts.md`).
- Bold (700) for every heading, with default letter-spacing.
- Too many sizes and weights; random line-heights.
- An UPPERCASE TRACKED EYEBROW above every section.
- Gradient text on many words.

## Layout and components
- Hero → 3-column feature grid of identical cards with icons in rounded squares → testimonials → pricing → link-farm footer.
- Everything centred, every radius large and identical, uneven or random spacing.
- Emoji used as icons, "✨ New" badges, tilted dashboard screenshots floating in space.
- Several CTAs with equal weight.
- Dashboards: KPI tiles with no hierarchy, generic chart colours, tables with no rhythm.
- Table rows where header, hover, selected and focused states look the same (or nearly the same).
- Buttons with a different corner radius from the inputs and cards around them (square buttons on a rounded UI, or the reverse).

## Right to left
- On Arabic, Persian, Urdu or Hebrew screens, also check every tell in `rtl.md` → "RTL slop tells". A left-to-right layout with the words swapped is the most common RTL slop.

## Motion
- The same fade-up on every element during scroll, with identical timing.
- `transition: all 300ms ease` everywhere, `hover:scale-105` on cards, bouncing arrows, infinite pulses.
- Nothing moves at rest, or everything moves at once.
- No reduced-motion handling.

## Copy
- "Supercharge", "Unlock", "Seamless", "Revolutionize", "Next-gen", "Elevate", "All-in-one".
- Headlines that could belong to any product.
- Robotic labels and empty states ("No data available").

## Engineering tells
- Huge hero assets with no poster or still image; layout shifts while fonts and images load.
- Animation loops running off screen; canvases at full device pixel ratio; WebGL on low-end phones.

## Output format
```
Screen: <name>
  Identity assets (protect): …
  Slop: …  → proposed fix (only after the mode is chosen)
```
