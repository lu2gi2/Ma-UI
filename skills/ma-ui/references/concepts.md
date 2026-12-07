# Concepts: finding, pitching and prototyping the idea

The idea is what makes a UI different from every other UI. Spend real thinking here.

**The bar is high:** every concept you pitch must be **interactive and alive**. Something happens when nobody touches it, things respond when you do, and there is at least one moment people remember. A colour palette plus a font plus hover states is a *theme*, not a concept. Never pitch one.

## 1. Mine the project's world

From the Phase 1 project read, list:

- **Objects** people in this domain touch (tools, documents, devices, furniture, wearables, tickets, cards, instruments).
- **Places** where the work happens (rooms, vehicles, outdoors, counters, stages, labs).
- **Rituals**: moments with a clear start and finish (checking in, signing, stamping, unlocking, boarding, handing over, opening, closing).
- **Materials and light** (paper, chalk, glass, metal, fabric, screens, daylight, neon, LED).
- **Sounds** (clicks, stamps, beeps, pages, markers).
- **Time** (the times of day, weeks, seasons and deadlines this domain lives by).
- **The core verb**: what the product does, and its before/after state.
- **The data**: what changes in the product (counts, progress, rankings, statuses, new items) and how often.

Aim for 20–40 raw items before choosing anything.

## 2. Four archetypes

Shape candidates into these. Strong concepts often combine two.

| Archetype | What it is | Works best for |
|---|---|---|
| **Frame** | The whole UI lives *inside* a domain object or place: a board, a device, a window, a desk, a notebook, a console, a room | Dashboards and tools used daily: the frame is constant and calm, and the content stays legible |
| **Token** | One physical object stands for the identity or the user: a badge, card, pass, ticket, stamp, record | Portfolios, profiles, brands, landing heroes |
| **Ritual** | A short interaction acts out the core verb or the way in: swipe to enter, open a door, stamp to confirm, unlock, tear off | Entry moments, confirmations, completions. Play it on first visit, make it skippable and replayable |
| **Living material** | A surface or substance reacts and has a life: water, paper, grass, ink, light, weather | Backgrounds, footers, empty and loading states, ambient life |

## 3. Make every concept alive: the inventories

Before pitching, fill these four inventories for **each** candidate. If you can't fill them, the concept is too thin; drop it or deepen it.

### 3.1 Idle life: at least 3 behaviours, at three time scales
| Time scale | What it is | Examples of the *kind* of thing |
|---|---|---|
| **Continuous** (always, subtle) | Never fully still | light drifting, leaves or fabric breathing, dust in a beam, steam, a clock hand, a slow shimmer, a pendulum |
| **Beat** (random, every 6–15 s) | Small events that make it feel inhabited | a cloud dims the sun, a gust moves curtain and plants together, a marker squeaks, a notification lands, a bird crosses, a page lifts |
| **Rare** (every 30–90 s, or once per visit) | A small surprise for people who linger | a paper plane drifts past, the cat walks through, the lights flicker, a shooting star, a self-demo of the signature interaction |

### 3.2 Interactions: 1 signature + at least 3 micro + 1 hidden reward
Use **physical verbs from the domain**, not generic UI verbs:

> drag · swipe · flip · tear · peel · stamp · stack · pin · fold · roll · pour · stir · blow · shake · wind up · tune · dial · press-and-hold · scrub · draw · erase · light · open · close · unlock · knock · brush past

- **Signature**: the one interaction that acts out the concept (it gets the self-demo).
- **Micro**: small responses on everyday elements (buttons, rows, cards, nav, inputs) *in the concept's language*. A board's buttons press like magnets; a ledger's rows get a pencil tick.
- **Hidden reward**: reversible, discovered by curiosity (put it back, undo, a second click, a keyboard shortcut).
- The **cursor** is a force or a light: brushing past things moves or lights them.

### 3.3 Data as life (for apps and dashboards)
Tie real data to the living layer, so motion *means* something:
- new items arrive physically (a card pinned, a ticket printed, a note slid in)
- changes animate (ranks swap places, counters roll, progress fills like ink or water)
- states change the scene (all clear = calm light; problems = a tag or flag the user can deal with)
- time of day or season shown by the scene's light (the real local time)

### 3.4 Reach: the concept on every screen
List how the concept shows up in: navigation, buttons, inputs, loading, empty states, errors, success moments, toggles (theme and settings), the footer and the ending.

## 3.5 Don't repeat yourself across projects (history)

Ma-UI keeps a small history in **`~/.ma-ui/history.json`** (across all projects), so each new UI gets its own idea instead of a recycled one. Read it before generating concepts:

```json
{ "projects": [ {
  "date": "2026-11-23", "project": "rmk-coding-board", "mode": "Evolve",
  "concept": "Smart board", "archetype": "Frame", "metaphor": "classroom smart board",
  "signature": "pick a marker to re-ink the theme", "idle": ["glare drift", "marker tick beat", "paper-ball rare"],
  "fonts": { "display": "Plus Jakarta Sans", "accent": "Caveat" }, "palette": { "hue": 155, "temperature": "cool-green" },
  "level3d": 0, "rejected": ["Ledger", "Scoreboard"]
} ] }
```

Rules:
- **Don't pitch a metaphor, or a signature interaction, used in the last 5 projects**, unless the user asks for it or the project's world clearly demands it. If so, say so ("this reuses the boarding-pass ritual from <project>, because…").
- **Vary the archetype mix:** if the last three projects were all Frames, at least one of the top 3 pitches must be a Token, Ritual or Living material.
- **Fonts and palettes:** don't repeat the same display font, or the same hue ±20° with the same temperature, as the previous 2 projects, unless they're the user's identity assets or brand.
- **Rejected ideas aren't banned,** but don't re-pitch them unchanged to the same user; evolve them or leave them.
- **Write the entry** when the concept is locked (after Round B), and update it at the end of Phase 7 with the final fonts, palette and 3D level. Create the file and its folder if they don't exist.
- The history is about *Ma-UI's own output*. Never use it to override what a project needs.

## 4. Generate wide, then score honestly

1. Generate **at least 10 raw concepts**, spread across all four archetypes.
2. Score each one 1–5:

| Criterion | Question |
|---|---|
| **Fit** | Would someone from this domain instantly get it? Is it from *their* world? |
| **Interactive** | Is there a signature interaction you'd *want* to do twice? Are the micro-interactions in the concept's language? |
| **Alive** | Does it hold attention for 30 seconds idle, at all three time scales? |
| **Reach** | Does it work on every screen, not just the hero? |
| **Legibility** | Does real content stay clear, especially data in tools used daily? |
| **Feasible** | Can it be built well within the project's stack and time? Be honest about 3D levels and assets |

3. **Drop anything scoring below 4 on Interactive or Alive**, however pretty it is.
4. **Pitch the top 3**, from different archetypes where possible, with their scores. If fewer than 3 pass, generate more. **Never pad the list with weak filler.**

## 5. Pitch template (Round A, text)

```
### <Concept name>, <archetype(s)>   [Fit 5 · Interactive 5 · Alive 4 · Reach 4 · Legibility 5 · Feasible 4]
One line: <the idea in plain words>
Why it fits: <link to the project's world and users>

The first 30 seconds:
  0s    <what loads: still image or poster, then what wakes up>
  2s    <the entry moment or ritual (first visit), or how it settles>
  10s   <idle: what the visitor notices while reading>
  hover <what reacts under the cursor>
  click <the signature interaction>
  later <the rare event / hidden reward>

Idle life:     continuous: … | beat: … | rare: …
Interactions:  signature: … | micro: …, …, … | hidden: …
Data as life:  <how real data moves the scene> (apps and dashboards)
Through the UI: <nav, buttons, loading, empty, errors, success, toggles, footer>
Type direction: <character; decided at check-in 3>
Colour, material, light: <temperature, surfaces, light source, time of day>
Sound (optional): <what, and only after a user gesture, with a mute control>
3D level: <0 still/video · 1 2.5D · 2 hero object · 3 baked scene>, see scenes-3d.md
Cost: <CSS | canvas | three.js / r3f | physics | Blender bake | image assets>, and an honest effort estimate
```

For **Evolve**, pitch upgrades, but each one still names its idle, interactive or data role:
```
- <Upgrade> [idle | interaction | data | reach]: <what changes> | Why it deepens the existing idea | Cost
```

Present the pitches, then ask the user to choose, combine, change or reject. Iterate in text until they select 1–3 ideas.

## 6. HTML prototypes (Round B)

- **All selected ideas live behind one picker page** (`design-concepts/index.html`, inline CSS/JS; a CDN script only if a concept needs it, such as three.js). Build the harness, rules and hand-off table as described in `prototype-picker.md`. Each idea is one variant on a named axis.
- Each variant contains:
  - the **first screen** with **real project content** (real names, real numbers, real labels)
  - the **signature interaction**, working
  - **all three idle time scales** running (speed up the rare event in the prototype so the user sees it)
  - at least **2 micro-interactions** on real UI elements
  - the **intended type**: placeholder fonts from the approved list if check-in 3 hasn't happened yet, labelled as placeholders
  - **placeholder visuals only**: gradients, shapes, simple drawings made in code. No generated images yet; those come at check-in 4 for the chosen concept only
- Keep it rough but honest: no fake features, and nothing the final build couldn't do.
- Screenshot each (desktop, and mobile if relevant), plus a short frame sequence of the idle life. Give the file paths, and ask for the final decision: one concept, or a named mix ("A's frame with B's ritual").

## 7. Examples to think with (not templates)

These show the *kind* of thinking: depth, liveliness and reach. Never copy one unless the user asks.

- **College coding-progress dashboard → Frame (smart board) + data as life.**
  - **Frame:** the app sits inside a classroom smart board (dark bezel, glass glare, a marker tray, tool rails as navigation). Stat cards are separate panels stuck to the board.
  - **Continuous life:** glare drifts slowly with the cursor.
  - **Beats:** a marker squeaks a tick next to a student who just solved something; the duster wipes a stale number before the new one is written.
  - **Rare:** a paper ball is tossed into the corner bin.
  - **Signature:** pick a marker from the tray to switch the theme (the whole board re-inks); hand-draw a circle around a student to pin them.
  - **Micro:** buttons press like magnets; rows get a chalk underline on hover.
  - **Data:** the leaderboard reorders like names being rewritten; weekly streaks fill like marker shading.
  - **Hidden:** double-click the clock to see the board "after hours" (lights low, a night shift note).
- **Student portfolio → Token (lanyard ID badge).** A 3D badge on a fabric lanyard that you can drag and brush with the cursor; scrolling makes it swing. *Idle:* a slow sway, the lanyard twisting a little. *Beat:* the badge catches the light. *Rare:* it flips to show its back, a photo or a QR code. The name repeats huge behind it.
- **Designer CV → Frame + Ritual (flight).** First visit: swipe a boarding pass through a reader (READY → READING → SUCCESS) to enter. Inside: a plane window with clouds drifting by (*continuous*), turbulence that gently shakes the window frame (*beat*), the seatbelt sign chiming on (*rare*). Closing the shade is dark mode; the career is a flight plan; the footer reads "Thank you for flying".
- **Personal finance app → Frame (ledger notebook).** Ruled paper with pencil totals that write themselves; a rubber stamp when the budget balances; pages turn between months; the cursor leaves a faint pencil hover; a coffee ring appears on late nights (real local time).
- **Music practice tracker → Living material + Ritual.** A metronome pendulum that matches your last practice tempo; the session timer is a vinyl spinning up; finishing a session prints a ticket stub that pins itself onto a practice wall.
- **Plant care app → Living material.** Plants droop or perk up with real watering data; watering is a press-and-hold pour; the window light follows real local time; a bee visits when everything is healthy.
- **Interior and real-estate site → Frame (a baked 3D room, level 3).** A real room at the real time of day: sun moving across the floor, dust in the beam, the curtain breathing. Clicking a lamp switches it on, with its light baked in. Hidden: open the window to hear outside.

## 8. Anti-patterns

- Choosing an idea before understanding the project.
- **Pitching a theme** (palette + font + rounded cards) as a concept.
- **Hover-only "interactivity"**: a hover glow is a micro-interaction at most, never the signature.
- **A dead page at rest:** if nothing happens in 10 seconds of idling, the concept failed.
- **Padding the pitch list** with weak ideas to reach three.
- A concept that lives only in the hero and disappears everywhere else.
- Concepts that hide or blur the data in tools people use daily.
- An entry ritual on every visit with no skip.
- "Premium SaaS minimal" presented as a concept. That's the absence of one.
