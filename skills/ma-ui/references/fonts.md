# Fonts: choosing or building type that fits the project

Type is a big part of why a UI looks AI-made or person-made. AI tools reach for the same few families.

Choose **by character from the concept**, assign fonts to **roles**, and never swap the user's fonts without check-in 3.

## Type roles

| Role | Used for | Notes |
|---|---|---|
| **Display** | Headlines, hero, big names | Carries the concept's character. The best place for a custom font |
| **Text** | Body, UI labels, tables | Must be highly legible at 13–16px; usually a well-made existing font |
| **Data** | Numbers, codes, timestamps | Needs tabular figures (`font-variant-numeric: tabular-nums`) or a mono |
| **Accent** (optional) | Handwriting, stamps, LCD or signage text from the concept | Small doses only: greetings, quotes, notes, labels |

Two or three families in total is normal. An accent font is welcome when the concept calls for it (handwriting on a board, LCD text on a reader).

## Avoid as the identity font (AI defaults)

Inter, Geist, Roboto, Open Sans, Lato, Poppins, Montserrat, DM Sans, Manrope, Outfit, Sora, Urbanist, Space Grotesk, Satoshi.

These are acceptable as a quiet **Text** role only if the project already uses them, or the user chooses them. Never use them as the display or identity font of a reimagined design.

(Inter Tight is **not** the same as Inter. It is on the approved list below.)

## Approved list (the user approves fonts; add only with their OK)

Taken from reference sites the user picked. **Use only these** for the Curated option. For anything else, offer Custom or ask the user to approve a new font first.

| Font | Seen on | How it was used | Licence / availability |
|---|---|---|---|
| **Inter Tight** | living-ui.dev, heydamir.design | One family for everything. Display at 500 weight, 88px, line-height ~1.04, tracking ≈ -0.025em; small text tracked +0.01–0.04em | Free (OFL, Google Fonts) |
| **PP Kyoto** (Regular, Medium) | samfcheng.com | Editorial serif for everything. A giant 500-weight name (~286px, tracking -0.02em), 48px titles, 16px body | **Commercial** (Pangram Pangram). Needs a licence; offer it only if the user has one or will buy one |
| **Plus Jakarta Sans** | rmkcb (the user's own smart-board design) | UI and body text at weights 400–800 | Free (OFL, Google Fonts) |
| **Caveat** | rmkcb (the user's own smart-board design) | Handwriting **accent** at 500 weight: the board quote and notes, next to a hand-drawn marker underline | Free (OFL, Google Fonts) |

Combinations proven on those sites:
- Inter Tight alone (display + text), with weight and tracking doing the work.
- PP Kyoto alone (display + text), with size contrast doing the work.
- Plus Jakarta Sans (text) + Caveat (accent) for a Frame concept with a hand-written layer.

### Custom-font references (not usable; these show what a Custom font should aim for)

| Font | Seen on | Role |
|---|---|---|
| **MB Sans** (400, 500) | mikes.cv | The owner's own text face: the whole UI |
| **MB Mono** (500) | mikes.cv | Data and labels: 12px uppercase, tracked ~+0.15em (name, coordinates, timezone, years) |
| **MB LCD** (400) | mikes.cv | Accent: the card reader's LCD display (READY / READING / SUCCESS) at 62px |

Lesson: one family name across text, mono and an accent made for the concept (LCD for a card reader). That's the bar for **Custom**: a display, numeral or accent face that belongs to *this* project.

## Pairing method

1. Pick the **Display** font from the concept's character (warm/academic → serif; engineered → grotesk or mono; playful → rounded or handwritten; signage → stencil or condensed).
2. Pick a **Text** font that contrasts in structure but agrees in mood.
3. Add **Data** (tabular figures) and an optional **Accent** from the concept's world.
4. Offer **2–3 pairings** at check-in 3, each with a one-line reason.

## Specimen page (always show before deciding)

Build `design-concepts/type-specimen.html` showing every candidate (curated pairings and the custom font, if any) side by side, set in **real UI fragments**:
- the main headline and a greeting
- 3–4 stat numbers (with tabular figures)
- a table row with names, IDs and numbers
- buttons, nav labels and a form field
- the concept's accent text (a note, a stamp, an LCD readout)
- a full alphabet line and digits, plus a paragraph of real copy

Show it at desktop and mobile sizes. Screenshot it and ask the user to pick.

---

## Building a custom font (when the user chooses Custom)

**Do not ask the user for handwriting or drawings.** Design the font yourself from the concept: its objects, materials, era and tools.

Scope it to what gives the most identity:
- **Display** (A–Z, a–z, 0–9, basic punctuation)
- or **numerals only** (great for dashboards: custom digits for big stats)
- or an **accent** face (stamp, LCD, marker, signage)

Body text stays a well-made existing font.

### 1. Write a glyph brief
```
Name: <ProjectName Display>   Role: display | numerals | accent
Inspired by: <objects, tools, materials from the concept>
Construction: <monoline stroke | geometric shapes | segment/LCD | stencil | pixel grid | modified from an OFL base>
Stroke and contrast: <weight, terminals (round/flat/ink-trap), corner radius>
Proportions: UPM 1000, cap height ~700, x-height ~500, ascender 800, descender -200
Quirks (max 3): <the 2–3 details that make it ownable, e.g. a distinctive 'a', open 4, slab on 1>
Glyph set: <A–Z a–z 0–9 .,:;!?'"-–—()/&@#%+×·  + any characters the real content uses>
```

### 2. Pick a construction method
- **Constructed from code (from scratch):** generate glyph outlines with code on a grid.
  - **Stroke fonts** (marker, chalk, technical, monoline): define each glyph as a skeleton of polylines and arcs, then expand it to outlines (quad per segment plus round joins as overlapping contours). For handwriting character, add slight seeded jitter and make 2–3 variants of common letters.
  - **Segment/LCD, pixel, stencil:** compose glyphs from fixed primitives (segments, cells, bars with bridges).
  - **Geometric:** circles, arcs and rectangles with consistent stroke width.
- **Derived from an OFL base:** take an OFL font and change the identity glyphs (numerals, a few letters, terminals) with fontTools.
  - **Rename the family** and never use the base's Reserved Font Name.
  - Keep the OFL licence file next to the font.

### 3. Build with fontTools
Use a scratch venv, for example `python3 -m venv .fontenv && .fontenv/bin/pip install fonttools brotli skia-pathops`. Alternatively use `opentype.js` in Node.

```python
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen  # if drawing cubic curves into TrueType

UPM = 1000
glyphs_src = {  # name: (unicode, advance_width, draw_fn(pen))
    "A": (0x41, 640, draw_A), # … generated programmatically
}
order = [".notdef", "space"] + list(glyphs_src)
fb = FontBuilder(UPM, isTTF=True)
fb.setupGlyphOrder(order)
fb.setupCharacterMap({0x20: "space", **{u: n for n, (u, _, _) in glyphs_src.items()}})
glyf, adv = {}, {".notdef": 500, "space": 260}
for name in [".notdef", "space"]:
    glyf[name] = TTGlyphPen(None).glyph()
for name, (_, w, draw) in glyphs_src.items():
    pen = TTGlyphPen(None); draw(pen)        # outer contours clockwise, counters anticlockwise
    glyf[name] = pen.glyph(); adv[name] = w
fb.setupGlyf(glyf)
font = fb.font
metrics = {n: (adv[n], getattr(font["glyf"][n], "xMin", 0) or 0) for n in order}
fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=800, descent=-200)
fb.setupNameTable({"familyName": "ProjectDisplay", "styleName": "Regular"})
fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, sTypoLineGap=0,
            usWinAscent=950, usWinDescent=250, sxHeight=500, sCapHeight=700)
fb.setupPost()
fb.save("ProjectDisplay.ttf")
# optional: merge overlapping stroke contours
# from fontTools.ttLib.removeOverlaps import removeOverlaps  (needs skia-pathops)
# web build:
from fontTools.ttLib import TTFont
f = TTFont("ProjectDisplay.ttf"); f.flavor = "woff2"; f.save("ProjectDisplay.woff2")
```

### 4. Spacing, kerning and features
- Set sidebearings consistently: straight-sided letters get larger sidebearings, round letters smaller ones.
- Proof spacing with `HHOHOOH nnonoon 0011223344`.
- Add a small kerning table for the worst pairs: AV, AT, LT, Ty, r., f., quotes.
- Add `tnum` figures, or make all digits the same width, if the font shows data.
- Add handwriting variants with a `calt` cycling feature (fontTools `feaLib`) so repeated letters aren't identical.

### 5. Verify (required)
- Render the specimen page in a headless browser and **look at the screenshots**. Check:
  - every glyph is present (no fallback boxes)
  - no inverted or filled-in counters
  - even colour and spacing
  - numbers align in tables
  - it holds up at small sizes if used there
- Fix and rebuild until it passes, then add it to the specimen next to the curated options.

### 6. Ship
```css
@font-face { font-family: "ProjectDisplay"; src: url(/fonts/ProjectDisplay.woff2) format("woff2");
  font-display: swap; }
/* reduce layout shift: tune the fallback with size-adjust / ascent-override on a local() fallback face */
```
- Preload only the display font used above the fold.
- Commit the source script, so the font can be regenerated when the glyph brief changes.

Be honest about scope: code-built fonts excel at display, numerals and accent faces. Don't replace a professional text face for long reading.
