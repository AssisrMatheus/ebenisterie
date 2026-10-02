import type {
	attempts,
	cards,
	dailyResults,
	lessonProgress,
	profile,
} from "#/db/schema";

export type Profile = typeof profile.$inferSelect;
export type Attempt = typeof attempts.$inferSelect;
export type NewAttempt = Omit<Attempt, "id">;
export type CardRow = typeof cards.$inferSelect;
export type NewCard = Omit<CardRow, "id">;
export type DailyResult = typeof dailyResults.$inferSelect;
export type LessonProgress = typeof lessonProgress.$inferSelect;

/** There is a single local player. */
export const PROFILE_ID = 1;

export interface AttemptStats {
	perModule: { module: string; count: number; avg: number; correct: number }[];
	perItem: { itemKey: string; module: string; count: number; avg: number }[];
	/** Answers per day (YYYY-MM-DD) since the given date. */
	recent: { day: string; count: number }[];
}

/**
 * Where player progress is persisted. Adapters only read and write: the game rules (XP, streaks,
 * FSRS) live in `createProgressService`, so every adapter behaves the same.
 *
 * Adapters: `adapters/drizzle.ts` (D1, SQLite) and `adapters/local-storage.ts` (browser).
 */
export interface ProgressStore {
	getProfile(): Promise<Profile | undefined>;
	/** No-op if the profile already exists. */
	insertProfile(row: Profile): Promise<void>;
	updateProfile(patch: Partial<Omit<Profile, "id">>): Promise<void>;

	addAttempt(row: NewAttempt): Promise<void>;
	/** Newest first. */
	listAttempts(opts: { module?: string; limit: number }): Promise<Attempt[]>;
	attemptStats(since: Date): Promise<AttemptStats>;

	getCard(key: string): Promise<CardRow | undefined>;
	getCards(keys: string[]): Promise<CardRow[]>;
	listCards(): Promise<CardRow[]>;
	/** Insert, or overwrite the card with the same key. */
	saveCard(row: NewCard): Promise<void>;

	getDaily(day: string): Promise<DailyResult | undefined>;
	/** No-op if that day already has a result. */
	insertDaily(row: DailyResult): Promise<void>;
	/** Newest day first. */
	listDaily(limit: number): Promise<DailyResult[]>;

	getLesson(lessonId: string): Promise<LessonProgress | undefined>;
	listLessons(): Promise<LessonProgress[]>;
	/** Insert, or overwrite the row with the same lesson id. */
	saveLesson(row: LessonProgress): Promise<void>;

	/** Delete all progress, profile included. */
	reset(): Promise<void>;
}
