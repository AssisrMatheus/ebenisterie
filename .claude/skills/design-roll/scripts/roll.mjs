#!/usr/bin/env node
/*
 * design-roll · roll.mjs  (zero dependencies, Node 18+)
 *
 * Draws design constraints from the pools with real randomness and keeps a ledger of past
 * picks, so consecutive projects stop converging on the model's favorite look.
 *
 *   node roll.mjs roll [--k=3] [--lookback=5]      draw k candidates per pool, open a session
 *   node roll.mjs record --project=NAME --lens=.. --structure=.. --type=.. --palette=..
 *                        --colors="#dominant,#accent,..." [--force]
 *                                                  check against the ledger, append, close session
 *   node roll.mjs history [--n=5]                  print the last n ledger entries
 *   node roll.mjs abort                            close the session without recording
 *
 * Ledger: $DESIGN_LEDGER, else ~/.claude/design-ledger.jsonl (shared across every repo).
 * Session: <project>/.claude/design-roll.session.json, read by stop-gate.mjs.
 * Exit codes: 0 = ok · 2 = record refused (conflicts with recent work) · 1 = error.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const POOLS = { lens: "lenses.txt", structure: "structures.txt", type: "type-pairs.txt", palette: "palettes.txt" };
const LEDGER = process.env.DESIGN_LEDGER || path.join(os.homedir(), ".claude", "design-ledger.jsonl");
const PROJECT = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const SESSION = path.join(PROJECT, ".claude", "design-roll.session.json");
const HUE_GAP = 40;

function args() {
  const [cmd, ...rest] = process.argv.slice(2);
  const opts = {};
  for (const a of rest) {
    const m = a.match(/^--([\w-]+)(?:=(.*))?$/);
    if (!m) throw new Error(`unexpected argument ${a}`);
    opts[m[1]] = m[2] ?? true;
  }
  return { cmd, opts };
}

const readPool = (file) => fs.readFileSync(path.join(HERE, "..", "pools", file), "utf8")
  .split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));

function readLedger() {
  if (!fs.existsSync(LEDGER)) return [];
  return fs.readFileSync(LEDGER, "utf8").split("\n").filter(Boolean).flatMap((l) => {
    try { return [JSON.parse(l)]; } catch { return []; }
  });
}

const fontsOf = (pair) => pair.split("/").map((f) => f.trim().toLowerCase()).filter(Boolean);

function draw(items, k) {
  const pool = [...items];
  const out = [];
  while (out.length < k && pool.length) out.push(pool.splice(crypto.randomInt(pool.length), 1)[0]);
  return out;
}

function hexToHsl(hex) {
  const m = hex.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  let hue = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hue = (hue * 60 + 360) % 360;
  }
  return { h: hue, s: s * 100, l: l * 100 };
}

// Two dominant colors clash when both are chromatic and close in hue, or both neutral and close in lightness.
function sameDominant(a, b) {
  const x = hexToHsl(a), y = hexToHsl(b);
  if (!x || !y) return false;
  const chromatic = (c) => c.s >= 20 && c.l > 8 && c.l < 95;
  if (chromatic(x) && chromatic(y)) {
    const gap = Math.min(Math.abs(x.h - y.h), 360 - Math.abs(x.h - y.h));
    return gap < HUE_GAP && Math.abs(x.l - y.l) < 30;
  }
  if (!chromatic(x) && !chromatic(y)) return Math.abs(x.l - y.l) < 15;
  return false;
}

function roll(opts) {
  const k = Number(opts.k ?? 3);
  const lookback = Number(opts.lookback ?? 5);
  const recent = readLedger().slice(-lookback);
  const usedFonts = new Set(recent.flatMap((e) => fontsOf(e.type || "")));
  const candidates = {};
  for (const [key, file] of Object.entries(POOLS)) {
    const used = new Set(recent.map((e) => e[key]));
    let items = readPool(file).filter((i) => !used.has(i));
    if (key === "type") items = items.filter((p) => !fontsOf(p).some((f) => usedFonts.has(f)));
    candidates[key] = draw(items, k);
  }
  fs.mkdirSync(path.dirname(SESSION), { recursive: true });
  fs.writeFileSync(SESSION, JSON.stringify({ startedAt: Date.now(), blocks: 0, candidates }, null, 2) + "\n");

  console.log(`design-roll · ${k} candidates per pool · ${recent.length} recent ledger entr${recent.length === 1 ? "y" : "ies"} excluded\n`);
  for (const [key, list] of Object.entries(candidates)) {
    console.log(`${key}:`);
    list.forEach((c, i) => console.log(`  ${i + 1}. ${c}`));
  }
  if (recent.length) {
    console.log("\nrecent dominant colors to stay away from:");
    for (const e of recent) console.log(`  ${(e.colors || [])[0] || "?"}  (${e.project})`);
  }
  console.log(`\nsession opened: ${path.relative(PROJECT, SESSION)}`);
  return 0;
}

function record(opts) {
  for (const f of ["project", "lens", "structure", "type", "palette", "colors"]) {
    if (!opts[f] || opts[f] === true) throw new Error(`record needs --${f}`);
  }
  const colors = String(opts.colors).split(",").map((c) => c.trim()).filter(Boolean);
  if (!hexToHsl(colors[0])) throw new Error(`--colors must start with a hex dominant color, got ${colors[0]}`);
  const lookback = Number(opts.lookback ?? 5);
  const recent = readLedger().slice(-lookback);
  const conflicts = [];
  for (const e of recent) {
    for (const key of ["lens", "structure", "type", "palette"]) {
      if (e[key] === opts[key]) conflicts.push(`${key} repeats ${e.project}: ${e[key]}`);
    }
    const shared = fontsOf(opts.type).filter((f) => fontsOf(e.type || "").includes(f));
    if (shared.length && e.type !== opts.type) conflicts.push(`font ${shared.join(", ")} repeats ${e.project}`);
    if (e.colors?.[0] && sameDominant(colors[0], e.colors[0])) {
      conflicts.push(`dominant ${colors[0]} sits next to ${e.colors[0]} from ${e.project}`);
    }
  }
  if (conflicts.length && !opts.force) {
    console.error("design-roll: refused, this pick repeats recent work:");
    for (const c of conflicts) console.error(`  ${c}`);
    console.error("Change the conflicting choice, or pass --force if the brief demands it.");
    return 2;
  }
  const entry = { date: new Date().toISOString().slice(0, 10), project: opts.project, lens: opts.lens,
    structure: opts.structure, type: opts.type, palette: opts.palette, colors, forced: Boolean(opts.force && conflicts.length) };
  fs.mkdirSync(path.dirname(LEDGER), { recursive: true });
  fs.appendFileSync(LEDGER, JSON.stringify(entry) + "\n");
  fs.rmSync(SESSION, { force: true });
  console.log(`design-roll: recorded ${opts.project} in ${LEDGER}, session closed`);
  return 0;
}

function history(opts) {
  const entries = readLedger().slice(-Number(opts.n ?? 5));
  if (!entries.length) console.log(`design-roll: ledger empty (${LEDGER})`);
  for (const e of entries) {
    console.log(`${e.date}  ${e.project}${e.forced ? "  [forced]" : ""}`);
    console.log(`  lens: ${e.lens}\n  structure: ${e.structure}\n  type: ${e.type}\n  palette: ${e.palette}\n  colors: ${(e.colors || []).join(" ")}`);
  }
  return 0;
}

function main() {
  const { cmd, opts } = args();
  if (cmd === "roll") return roll(opts);
  if (cmd === "record") return record(opts);
  if (cmd === "history") return history(opts);
  if (cmd === "abort") { fs.rmSync(SESSION, { force: true }); console.log("design-roll: session closed without recording"); return 0; }
  console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split("*/")[0].replace(/^#!.*\n\/\*\n?/, "").replace(/^ \* ?/gm, ""));
  return cmd ? 1 : 0;
}

try { process.exit(main()); } catch (e) { console.error(`design-roll: ${e.message}`); process.exit(1); }
