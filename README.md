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

Vite · TanStack Start (SPA mode) + Router on **Cloudflare Workers** (`@cloudflare/vite-plugin`, `wrangler.jsonc`) · tRPC · React Three Fiber + drei · anime.js (with its three.js adapter) · Paraglide JS · Base UI · Tailwind 4 · ts-fsrs.

## Progress storage

All content is code (`src/data/`); only player progress is stored. The tRPC router takes a `ProgressStore` from its context and wraps it in `createProgressService` (`src/progress/service.ts`), which owns the rules (XP, shavings, streaks, FSRS). A store is any adapter implementing `src/progress/store.ts`:

| Adapter | Where | Used when |
|---|---|---|
| `adapters/local-storage.ts` | the browser's `localStorage` | `VITE_PROGRESS_STORE=local` (default): the router runs in the browser through tRPC's `localLink`, no server or database |
| `adapters/drizzle.ts` | any Drizzle SQLite DB: Cloudflare D1, or better-sqlite3 / libSQL on a Node server | `VITE_PROGRESS_STORE=server`: the browser calls `/api/trpc` on the Worker, which uses D1 (binding `DB`) |

To add another backend, implement `ProgressStore` and pass it as `{ store }` in a tRPC context (`root-provider.tsx` for the browser, `src/routes/api.trpc.$.tsx` for the server).

Server mode (D1): uncomment `d1_databases` in `wrangler.jsonc`, then

```sh
pnpm exec wrangler d1 create ebenisterie --binding DB --update-config
pnpm db:migrate:local      # local D1 for `pnpm dev` (state in .wrangler/)
pnpm db:migrate:remote
VITE_PROGRESS_STORE=server pnpm run deploy
```

After changing `src/db/schema.ts`: `pnpm db:generate` (writes SQL to `./drizzle`), then migrate.

## Install & offline (PWA)

The app installs to the home screen (`public/manifest.webmanifest`, icons in `public/pwa/`; Settings shows an **Install** button on Chromium and the Share → Add to Home Screen hint on iOS) and works offline. vite-plugin-pwa doesn't run under TanStack Start's build, so `src/pwa/vitePlugin.ts` emits `/sw.js` from `src/pwa/sw.js` at build time. On install it precaches the shell, the hashed bundle and the public assets (~6 MB). The Codex term photos (`public/terms/`, ~10 MB) download in the background afterwards. The worker version is a hash of those files, so each deploy that changes them ships a new worker. There's no worker in `pnpm dev`; use `pnpm build && pnpm preview` to try it.

## Run

```sh
pnpm install
pnpm dev          # http://localhost:3000, runs in workerd (also exposed on your LAN for phone testing)
pnpm build && pnpm preview
```

## Deploy (Cloudflare Workers, Free plan)

```sh
pnpm exec wrangler login
pnpm run deploy   # vite build && wrangler deploy
```

Run `pnpm cf-typegen` after editing `wrangler.jsonc` to refresh `worker-configuration.d.ts`.
With the default local store the Worker only serves the app shell and static assets, and needs no bindings. In server mode, mind the D1 Free limits: 100 bound parameters and 50 queries per request (the review queue looks its keys up in chunks of 100).

UI strings live in `scripts/messages.py` → `pnpm messages` regenerates `messages/*.json`.
Content: `src/data/{species,cuts,glossary,lessons}.ts` (aligned with the DEP 5352 learning guides; see `research/books-notes.md`).
Assets: CC0 sounds/textures from Kenney, ambientCG and Poly Haven — see `public/ASSETS.md`.
