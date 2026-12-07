# Right-to-left screens (Arabic, Persian, Urdu, Hebrew)

Read this in Phase 1 whenever a screen is (or should be) in Arabic, Persian, Urdu or Hebrew, or has `dir="rtl"`. **Where a rule here conflicts with another Ma-UI rule, this one wins** (type sizes, tracking, line height, motion direction, fonts).

Most RTL slop isn't decoration. It's a left-to-right screen with the words swapped: the text runs one way and everything around it runs the other. **Fix the direction first**, then do everything else as usual.

## Direction
- The root carries `dir="rtl"` and the right `lang`: `<html lang="ar" dir="rtl">`. Without them the browser aligns text left, picks the wrong fallback fonts, and breaks punctuation at line ends.
- **Use logical properties everywhere** so the layout flips by itself:
  - in CSS: `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `text-align: start`, `border-start-start-radius`
  - in Tailwind: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `rounded-s-*`

  Hard-coded `left`/`right` and `ml-*`/`mr-*` are bugs on RTL screens.
- **The whole screen mirrors.** The sidebar moves right, the logo sits top-right, the primary action of a pair comes first from the right, and back arrows point right.
- Progress bars, sliders, steppers and timelines **fill from the right**.
- Never flip whole containers with `transform: scaleX(-1)`; it mirrors the text inside too.
- **Motion follows the reading direction:**
  - "forward" moves content to the right, so new content enters from the left
  - slide-ins come from the inline-start side
  - choreography runs right to left (`motion.md` §4)

## Icons
- **Mirror icons that show direction or order:** back and forward arrows, breadcrumb and next chevrons, undo/redo, list indent, reply, send, the sidebar toggle.
- **Don't mirror real objects or universal signs:** play/pause and media controls, clocks, checkmarks, search, phone, a down-pointing download arrow, logos, anything containing Latin letters.
- Mirror the icon only (`[dir="rtl"] .icon-directional { transform: scaleX(-1) }`), or use the opposite icon from the set.

## Mixed text
- **Latin words, numbers, code, emails and links inside Arabic text** go in `<bdi>` or get `unicode-bidi: isolate`, so `v2.1` or a brand name doesn't drag nearby punctuation to the wrong side.
- **Signed numbers and changes** (`+12%`, `-3`) go in `<bdi dir="ltr">`; otherwise the sign jumps to the far side and reads `12%+`.
- **User-typed content** (names, titles, search queries) goes in `<bdi>`, which picks its direction from its own first strong letter. Put `dir="auto"` on inline elements, never on table cells or blocks, or the whole cell flips alignment.
- **Inputs for email, URLs, phone numbers and codes** stay `dir="ltr"` with `text-align: end`: they read left to right but line up on the right edge with the other fields.

## Numbers
- **One digit system per screen, never mixed:**
  - Western (0–9): common in North Africa and technical products
  - Arabic-Indic (٠–٩): Gulf, Egypt, traditional or religious contexts
  - Persian forms (۰–۹): for Persian
- Format with `Intl.NumberFormat` (`"ar-EG"`, `"ar-SA"`, or `"ar"` with `numberingSystem: "latn"`), never by building strings by hand.
- Keep `tabular-nums`. Figures in a column align to the column's end, which is the left edge in RTL.

## Type
These override the approved list in `fonts.md` for RTL scripts. The Latin partner should come from the same design family, so mixed lines keep one texture.

| Character | Arabic interface family | Latin partner | Optional display |
|---|---|---|---|
| Precise, technical, calm | IBM Plex Sans Arabic | IBM Plex Sans | IBM Plex Mono for figures |
| Neutral, everyday | Noto Sans Arabic | Noto Sans | Noto Kufi Arabic for large headlines |
| Warm, friendly, modern | Readex Pro | Readex Pro | Reem Kufi for the hero headline only |
| Persian first | Vazirmatn | Vazirmatn | |
| Literary, traditional, religious | Noto Sans Arabic or IBM Plex Sans Arabic | the matching Latin | Noto Naskh Arabic or Amiri for headlines and reading text |

- **Other scripts:** Hebrew uses Noto Sans Hebrew, Heebo or Rubik under the same rules; Urdu reading text uses Noto Nastaliq Urdu.
- **Defaults nobody chose:** Cairo or Tajawal on every element is the Arabic version of "Inter that nobody chose". Keep them only when they're part of a real brand.
- **A custom font** (check-in 3) for an RTL project must be drawn for the script: joining forms, dots and marks. Otherwise keep the custom face to Latin numerals or accents and use a curated Arabic family for the text.
- **Letter-spacing on Arabic is always 0**, including big display text. Any tracking pulls the joined letters apart. Ma-UI's tight-tracking rule for headings is Latin-only.
- **No capitals in Arabic,** so no uppercase labels: hierarchy comes from size, weight and colour.
- **No italic in Arabic.** Browsers fake it by slanting, which reads as broken. Use weight or colour.
- **Arabic looks smaller at the same size:** body 15–17px, captions ≥13px.
- **More line height**, because dots and vowel marks sit above and below the line: body 1.6–1.8, headings 1.3–1.4. Ma-UI's 1.0–1.1 for big Latin headings clips Arabic marks.
- Don't justify short interface text, and don't stretch words with tatweel (ـ). Align to the start.

## Copy
- **Arabic punctuation:** `،` comma, `؛` semicolon, `؟` question mark. No space before punctuation, one after. Choose quotes once (`«»` or `""`).
- **Ma-UI's copy rules still hold:** no hype, no exclamation marks, no greeting headline with emoji like `أهلاً بعودتك يا أحمد! 👋`, no trailing period on labels and buttons.
- **Arabic hype words count as hype:** ثوري، سحري، مذهل، بلا حدود، الأفضل على الإطلاق، بضغطة زر، مدعوم بالذكاء الاصطناعي. Say what it does instead.
- **Copy that reads as translated** (English word order, `ال` stuck onto English words, a different register in each label) gets rewritten in one register: Modern Standard Arabic for most products, a dialect only when the brand really speaks it.
- **Short labels:** `بحث`, not `ابحث عن أي شيء...`.

## Scripture and quoted text
- **Quranic verses, hadith, poetry and other quotations** are copied exactly from a verified source, with their marks, and never rewritten, shortened mid-verse or invented. If the screen has placeholder scripture, replace it with real text from a source the user names, or leave the slot and say so.
- **Set it in a reading face** made for it (Amiri Quran, a mushaf font), separate from the interface family.
- **No gradient, glow, outline or animation on scripture**, and it's never part of the life layer. It carries the screen through type, space and the surface it sits on.
- **Verse endings** use ۝ (U+06DD) with the number in the screen's digit system, not a glowing pill.

## RTL slop tells (add these to the Phase 1 audit)
- Arabic or Hebrew text aligned left, or a page without `dir="rtl"` and `lang`
- The sidebar, logo or back arrow still on the left
- `ml-*`, `mr-*`, `left-*`, `text-left` on an RTL screen
- Directional arrows and chevrons pointing the left-to-right way
- Progress bars filling from the left
- Letter-spacing or `tracking-*` on Arabic (often inherited from uppercase label styles)
- Fake italic or bold on Arabic, or a Latin font falling back to a system Arabic font
- Cairo or Tajawal on everything with nobody choosing it
- Western and Arabic-Indic digits mixed (`٣` next to `3`)
- Latin words or numbers pushing punctuation to the wrong side; signs jumping (`12%+`)
- Tight line height clipping dots and vowel marks
- Latin `,` and `?` in Arabic text
- Arabic hype and emoji greetings
- Gradient text, glow or animation on quoted religious text
