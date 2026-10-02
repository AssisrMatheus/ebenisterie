import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/** Single local player profile (id = 1). */
export const profile = sqliteTable("profile", {
	id: integer().primaryKey(),
	name: text().notNull().default("Apprenti"),
	xp: integer().notNull().default(0),
	/** Currency spent on tips ("copeaux" = wood shavings). */
	shavings: integer().notNull().default(30),
	streak: integer().notNull().default(0),
	bestStreak: integer("best_streak").notNull().default(0),
	lastPlayedDay: text("last_played_day"),
	soundOn: integer("sound_on", { mode: "boolean" }).notNull().default(true),
	createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

/** Every answered question. */
export const attempts = sqliteTable("attempts", {
	id: integer().primaryKey({ autoIncrement: true }),
	module: text().notNull(),
	itemKey: text("item_key").notNull(),
	/** 0..1 */
	score: real().notNull(),
	correct: integer({ mode: "boolean" }).notNull(),
	tipsUsed: integer("tips_used").notNull().default(0),
	durationMs: integer("duration_ms").notNull().default(0),
	daily: text(),
	createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

/** FSRS spaced-repetition state per learnable item (e.g. "species:red_oak"). */
export const cards = sqliteTable(
	"cards",
	{
		id: integer().primaryKey({ autoIncrement: true }),
		key: text().notNull(),
		module: text().notNull(),
		due: integer({ mode: "timestamp_ms" }).notNull(),
		stability: real().notNull(),
		difficulty: real().notNull(),
		elapsedDays: real("elapsed_days").notNull().default(0),
		scheduledDays: real("scheduled_days").notNull().default(0),
		learningSteps: integer("learning_steps").notNull().default(0),
		reps: integer().notNull().default(0),
		lapses: integer().notNull().default(0),
		state: integer().notNull().default(0),
		lastReview: integer("last_review", { mode: "timestamp_ms" }),
	},
	(t) => [uniqueIndex("cards_key_idx").on(t.key)],
);

/** Result of the Wordle-like daily challenge. */
export const dailyResults = sqliteTable("daily_results", {
	day: text().primaryKey(),
	grid: text().notNull(),
	score: integer().notNull(),
	createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

/** Guided Learn mode: best result per lesson. */
export const lessonProgress = sqliteTable("lesson_progress", {
	lessonId: text("lesson_id").primaryKey(),
	stars: integer().notNull().default(0),
	bestScore: real("best_score").notNull().default(0),
	completions: integer().notNull().default(0),
	completedAt: integer("completed_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});
