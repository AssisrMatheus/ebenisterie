import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema.ts";

const url = process.env.DATABASE_URL ?? "data/ebeniste.db";
mkdirSync(dirname(url), { recursive: true });

const sqlite = new Database(url);
sqlite.pragma("journal_mode = WAL");

// Lightweight bootstrap so the app works without running drizzle-kit first.
sqlite.exec(`
CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL DEFAULT 'Apprenti',
  xp INTEGER NOT NULL DEFAULT 0,
  shavings INTEGER NOT NULL DEFAULT 30,
  streak INTEGER NOT NULL DEFAULT 0,
  best_streak INTEGER NOT NULL DEFAULT 0,
  last_played_day TEXT,
  sound_on INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER DEFAULT (unixepoch())
);
CREATE TABLE IF NOT EXISTS attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  module TEXT NOT NULL,
  item_key TEXT NOT NULL,
  score REAL NOT NULL,
  correct INTEGER NOT NULL,
  tips_used INTEGER NOT NULL DEFAULT 0,
  duration_ms INTEGER NOT NULL DEFAULT 0,
  daily TEXT,
  created_at INTEGER DEFAULT (unixepoch())
);
CREATE TABLE IF NOT EXISTS cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL,
  module TEXT NOT NULL,
  due INTEGER NOT NULL,
  stability REAL NOT NULL,
  difficulty REAL NOT NULL,
  elapsed_days REAL NOT NULL DEFAULT 0,
  scheduled_days REAL NOT NULL DEFAULT 0,
  learning_steps INTEGER NOT NULL DEFAULT 0,
  reps INTEGER NOT NULL DEFAULT 0,
  lapses INTEGER NOT NULL DEFAULT 0,
  state INTEGER NOT NULL DEFAULT 0,
  last_review INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS cards_key_idx ON cards(key);
CREATE TABLE IF NOT EXISTS daily_results (
  day TEXT PRIMARY KEY,
  grid TEXT NOT NULL,
  score INTEGER NOT NULL,
  created_at INTEGER DEFAULT (unixepoch())
);
CREATE TABLE IF NOT EXISTS lesson_progress (
  lesson_id TEXT PRIMARY KEY,
  stars INTEGER NOT NULL DEFAULT 0,
  best_score REAL NOT NULL DEFAULT 0,
  completions INTEGER NOT NULL DEFAULT 0,
  completed_at INTEGER DEFAULT (unixepoch())
);
INSERT OR IGNORE INTO profile (id) VALUES (1);
`);

export const db = drizzle(sqlite, { schema });
