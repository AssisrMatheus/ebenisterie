# Ébéniste — Wood Lab

An interactive woodworking (ébénisterie) study game with three 3D modules, in **English, Português (BR) and Français (Québec)**.

| Module | What you practise |
|---|---|
| **Le sens du fil** (grain) | Name the surface (face / chant / bout) · give the **signed** grain direction (±x ±y ±z) of every zone or piece, relative to the highlighted parement: the way the fibres rise out of it (= the way to plane it). Boards lie along any axis and may **reverse** once or twice (e.g. a third one way, the rest the other); assemblies: cross-grain panel, block, breadboard ends, frame, leg & apron, plywood, end-grain board |
| **Lire le bout** (cuts) | Identify sur dosse, faux quartier, sur quartier, débit mixte, planche de cœur, cœur enfermé, croûte · estimate the ring angle (Angly-style precision scoring) |
| **Connaître ses essences** (species) | 13 species (chêne rouge/blanc, frêne, noyer cendré/noir, cerisier, merisier, érable, peuplier (tulipier), hêtre, tilleul, pin blanc, acajou sapelli). Rotate the sample, use the Face/Chant/Bout views and the 10× hand lens |

Two ways to play each module:

- **Learn** (Duolingo path × Brilliant lessons): units of lessons that unlock in order. Each lesson introduces one idea at a time with a 3D scene, highlights and animations (log rounds with tappable parts, boards sliding out of a log, the ring angle drawn on the end grain, a hand plane that shaves or tears out, feature isolation of pores / rays / latewood), asks quick micro-questions (tap the part, predict, match the markers) and ends with real questions. Mistakes come back at the end of the lesson. Content: `src/data/course.ts` (schema in `src/lib/learn/types.ts`).
- **Review**: the free practice mode, driven by FSRS, with Balatro-style scoring (points × combo multiplier, rolling counter, rising pitch, a target score and a best score per module).

Plus: a **Codex** (species sheets, cuts, 56-term glossary), a Wordle-like **daily challenge** with a shareable emoji grid, XP/levels, streaks, and **FSRS** spaced repetition (the Anki algorithm, via `ts-fsrs`). Tips cost 3 🪵 shavings and 20% of the question's score.

## How the wood works

Nothing is a photo: every piece is rendered with a **procedural solid-wood shader** (`src/lib/wood/woodShader.ts`). Each fragment is mapped back into the log it was sawn from (pith = +Z, millimetres), so the growth rings, earlywood/latewood, heartwood/sapwood, pores (ring-porous / semi / diffuse), rays (ray fleck on quartersawn faces), pith and bark are always consistent between the face, the chant and the bout. Board placement in the log (`src/lib/wood/material.ts`) is what makes a cut flat-, rift- or quarter-sawn, and the same fibre field is evaluated in JS to grade grain-direction questions: along fibre axis `a`, the answer is `sign(f_a · (f·n))`, with `n` the parement normal. Pores follow the porosity type: ring-porous woods get a crowded band of large pores in the earlywood (bois de printemps) and sparse small ones in the latewood; semi-ring-porous shrink gradually across the ring; diffuse-porous are small and uniform. Per-species fine anatomy lives in `src/data/anatomy.ts`: tyloses, oak latewood layouts, ash parenchyma haloes, ring-boundary lines, face-dependent ray colour (maple's flecked chant), gum/resin pockets, pith flecks, mineral streaks, knots, false heart, and light-dependent figure (érable moiré, sapele ribbon). The shader also outputs a height map (pores, raised latewood and rays, bark) used for bump normals, plus a one-step parallax into the pores.

## Stack

Vite · TanStack Start (SPA mode) + Router · tRPC over a Start server route → Drizzle + SQLite (`better-sqlite3`, file `data/ebeniste.db`, auto-created) · React Three Fiber + drei · anime.js (with its three.js adapter) · Paraglide JS · Base UI · Tailwind 4 · ts-fsrs.

## Run

```sh
pnpm install
pnpm dev          # http://localhost:3000 (also exposed on your LAN for phone testing)
pnpm build && pnpm start
```

UI strings live in `scripts/messages.py` → `pnpm messages` regenerates `messages/*.json`.
Content: `src/data/{species,cuts,glossary,lessons}.ts` (aligned with the DEP 5352 learning guides; see `research/books-notes.md`).
Assets: CC0 sounds/textures from Kenney, ambientCG and Poly Haven — see `public/ASSETS.md`.
