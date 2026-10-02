---
name: design-roll
description: Build a new UI, page, prototype or redesign with a visual direction that differs from your previous projects. Draws constraints (visual lens, macrostructure, type pair, palette strategy) at random from curated pools, rejects anything used in recent projects via a cross-repo ledger, and gates the stop on an AI-design-tell scan. Use when asked to design or build a frontend from scratch, make a landing page or prototype, "make it look distinctive", "don't make it look like AI", or redesign a screen with no established design system. Skip it for edits inside an existing design system.
---

# Design Roll

Models pick the same "distinctive" look every time unless something outside the model breaks the tie. This skill supplies that randomness, remembers what you shipped before, and refuses to let you finish while the code still carries known AI-design tells.

Scripts live in `.claude/skills/design-roll/scripts/`. Run them from the project root.

## When to skip

If the work sits inside an existing design system (tokens in `:root` or a theme file, a component library, sibling pages with a settled look), match that system and do not roll. This skill is for new projects, standalone pages, prototypes and deliberate redesigns. Vary across projects, never within one.

## Workflow

### 1. Ground in the subject

Before rolling, write three lines:
- what the product is and who uses it
- what its world is made of (materials, places, era, tools)
- the most characteristic artifact in that world (a receipt, a chart, a label, a live readout)

### 2. Roll

```bash
node .claude/skills/design-roll/scripts/roll.mjs roll
```

You get three candidates from each pool (lens, structure, type, palette) with recent ledger picks already removed, plus the dominant colors of recent projects. Rolling opens a session, which arms the Stop gate.

Pick one candidate per pool, the one that best fits the subject from step 1, and give the reason in one clause. Do not swap in a choice of your own. If no candidate in a pool fits, roll again once. Do not ask the user to choose: state your picks in one line and continue.

### 3. Write tokens before markup

Translate the picks into CSS custom properties first, in the project's global stylesheet or theme:
- 4 to 6 colors with named roles. Take hues from the lens and the subject, distribute them by the palette strategy, and keep the dominant color away from the recent ones the roll printed.
- The two faces from the type pair, with a scale that jumps hard (around 3x between display and body, weights like 200 against 800).
- Spacing scale, radius and border treatment.
- One signature detail taken from the lens, such as perforated edges, registration marks, depth soundings or split-flap digits.

Check the plan against the second-order defaults (SD1 to SD8) in `references/ai-tells-catalog.md`. If you would have produced a move for any similar page, change it.

Load fonts the way the project already does. With Fontsource: `pnpm add @fontsource-variable/<id>`, or `@fontsource/<id>` for faces without a variable build.

### 4. Build

Lay out the macrostructure first, then style it. Every color and size comes from the tokens. Spend the boldness in one place: the lens and the signature detail.

### 5. Render and look

If a browser tool is available (the `agent-browser` skill, Playwright), screenshot the page at desktop and mobile widths. Check:
- **Silhouette:** blur the screenshot into blocks. Could it be any other product's page? If yes, push the structure further.
- **Dominance:** does one color own the page, or is the palette spread evenly?
- **Hierarchy:** can you read the page's priority at 25% zoom?

Fix what fails, up to three rounds. Without a render, say which judgments you inferred from code.

### 6. Scan

```bash
node .claude/skills/design-roll/scripts/detect.mjs <changed files>
```

Fix every P0 and P1. Keep a choice the brief asked for with `avoid-ai-design-ignore: <ID>` on or above the line. A clean scan proves the code has no known tells. It says nothing about quality, so step 5 still matters.

### 7. Record

```bash
node .claude/skills/design-roll/scripts/roll.mjs record \
  --project="<repo or page name>" \
  --lens="<exact lens line>" --structure="<exact structure line>" \
  --type="<exact type pair line>" --palette="<exact palette line>" \
  --colors="#dominant,#accent,#ink"
```

Pass the candidate lines verbatim. `record` refuses (exit 2) when any pick, font or dominant hue repeats one of the last five projects. Change the conflicting choice and record again. Use `--force` only when the brief demands the repeat. Recording closes the session.

Use `roll.mjs abort` to close a session for throwaway work, and `roll.mjs history` to see recent entries.

## The Stop gate

`.claude/settings.json` runs `scripts/stop-gate.mjs` on Stop. Without an open session it does nothing. With one, it scans every frontend file modified since the roll and blocks the stop until the scan is clean and the picks are recorded. After three blocks it lets you stop and closes the session.

## Files

- `pools/*.txt`: one entry per line, `#` for comments. Add entries freely. Remove any entry you catch the model gravitating toward.
- Ledger: `~/.claude/design-ledger.jsonl`, or `$DESIGN_LEDGER`. It lives outside the repo so the history spans projects.
- `scripts/detect.mjs` and `references/ai-tells-catalog.md`: vendored from [avoid-ai-design](https://github.com/funboy322/avoid-ai-design) v0.4.0 (commit 2b7c718), MIT. See `scripts/LICENSE-avoid-ai-design`.
