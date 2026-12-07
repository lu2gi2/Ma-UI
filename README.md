# Ma-UI

A personal skill-storage repo for **ma-ui**, a Claude Code skill that turns generic or AI-looking website/app UI into a crafted interface with its own idea, type and life.

It works with you: it first understands the project and protects any concept the UI already has, then runs four check-ins (keep / evolve / reimagine → concept pitches → HTML prototypes → fonts → animation-ready images) before building.

## Layout

```
skills/
  ma-ui/
    SKILL.md        skill entry point
    references/     craft, motion, fonts, concepts, assets, RTL, finish gate, ...
    scripts/
      gate.mjs      finish-gate check
```

Each skill lives in its own folder under `skills/`, so more can be added alongside `ma-ui`.

## Install

Copy or symlink the skill folder into Claude Code's skills directory:

```bash
ln -s "$(pwd)/skills/ma-ui" ~/.claude/skills/ma-ui
```

Then ask Claude to make a site, landing page, dashboard or app look premium, polished or less AI-generated.
