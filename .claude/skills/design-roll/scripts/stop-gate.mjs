#!/usr/bin/env node
/*
 * design-roll · stop-gate.mjs  (Claude Code Stop hook, zero dependencies)
 *
 * Does nothing unless roll.mjs opened a session. While a session is open, it scans every
 * frontend file modified since the roll with detect.mjs (P0 and P1 only) and blocks the stop
 * until the findings are fixed and the picks are recorded in the ledger. After MAX_BLOCKS
 * blocks it lets the agent stop and closes the session, so a stuck fix cannot loop forever.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const MAX_BLOCKS = 3;
const HERE = path.dirname(new URL(import.meta.url).pathname);
const EXT = new Set([".html", ".htm", ".css", ".scss", ".sass", ".less", ".js", ".jsx", ".ts", ".tsx",
  ".mjs", ".cjs", ".vue", ".svelte", ".astro", ".mdx"]);
const SKIP = new Set(["node_modules", ".git", ".claude", "dist", "build", "out", ".next", ".nuxt", ".svelte-kit",
  ".output", "coverage", "vendor", ".turbo", ".vercel", ".cache", ".wrangler", ".tanstack"]);

let input = {};
try { input = JSON.parse(fs.readFileSync(0, "utf8") || "{}"); } catch {}
const project = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const sessionFile = path.join(project, ".claude", "design-roll.session.json");
if (!fs.existsSync(sessionFile)) process.exit(0);

const session = JSON.parse(fs.readFileSync(sessionFile, "utf8"));

function changedSince(dir, since, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) changedSince(p, since, out);
    else if (EXT.has(path.extname(ent.name).toLowerCase()) && fs.statSync(p).mtimeMs > since) out.push(p);
  }
  return out;
}

const files = changedSince(project, session.startedAt);
let findings = [];
if (files.length) {
  const res = spawnSync(process.execPath, [path.join(HERE, "detect.mjs"), "--json", "--min=P1", ...files], { cwd: project, encoding: "utf8" });
  try { findings = JSON.parse(res.stdout).findings; } catch { findings = []; }
}

const block = (reason) => {
  session.blocks += 1;
  if (session.blocks > MAX_BLOCKS) {
    fs.rmSync(sessionFile, { force: true });
    console.log(JSON.stringify({ systemMessage: `design-roll: gave up after ${MAX_BLOCKS} blocks and closed the session. Unresolved: ${reason}` }));
    process.exit(0);
  }
  fs.writeFileSync(sessionFile, JSON.stringify(session, null, 2) + "\n");
  console.log(JSON.stringify({ decision: "block", reason: `design-roll gate (${session.blocks}/${MAX_BLOCKS}): ${reason}` }));
  process.exit(0);
};

if (findings.length) {
  const lines = findings.slice(0, 12).map((f) => `${f.severity} ${f.id} ${f.name} in ${f.file} L${f.lines.join(",L")}`);
  block(`the scanner found ${findings.length} AI-design tell${findings.length === 1 ? "" : "s"} in files you changed:\n${lines.join("\n")}\n` +
    "Fix them, or mark a choice the brief asked for with `avoid-ai-design-ignore: <ID>`.");
}
block("the scan is clean. Record the picks with `node .claude/skills/design-roll/scripts/roll.mjs record ...` to close the session, " +
  "or run `roll.mjs abort` if this work should not enter the ledger.");
