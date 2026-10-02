import { desc, eq, gte, inArray, sql } from "drizzle-orm";
import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import * as schema from "#/db/schema";
import { PROFILE_ID, type ProgressStore } from "../store";

const { attempts, cards, dailyResults, lessonProgress, profile } = schema;

/** Any Drizzle SQLite database: D1 on Workers, or better-sqlite3 / libSQL / Bun SQLite on a server. */
// biome-ignore lint/suspicious/noExplicitAny: accepts both sync and async drivers
export type SQLiteDb = BaseSQLiteDatabase<"sync" | "async", any, typeof schema>;

/** D1 allows at most 100 bound parameters per query. */
const MAX_PARAMS = 100;

/** Progress stored in SQL tables (`src/db/schema.ts`, migrations in `./drizzle`). */
export function createDrizzleStore(db: SQLiteDb): ProgressStore {
	return {
		getProfile: () =>
			db.query.profile.findFirst({ where: eq(profile.id, PROFILE_ID) }),
		async insertProfile(row) {
			await db.insert(profile).values(row).onConflictDoNothing();
		},
		async updateProfile(patch) {
			await db.update(profile).set(patch).where(eq(profile.id, PROFILE_ID));
		},

		async addAttempt(row) {
			await db.insert(attempts).values(row);
		},
		listAttempts: ({ module, limit }) =>
			db
				.select()
				.from(attempts)
				.where(module ? eq(attempts.module, module) : undefined)
				.orderBy(desc(attempts.id))
				.limit(limit),
		async attemptStats(since) {
			const perModule = await db
				.select({
					module: attempts.module,
					count: sql<number>`count(*)`,
					avg: sql<number>`avg(${attempts.score})`,
					correct: sql<number>`sum(${attempts.correct})`,
				})
				.from(attempts)
				.groupBy(attempts.module);
			const perItem = await db
				.select({
					itemKey: attempts.itemKey,
					module: attempts.module,
					count: sql<number>`count(*)`,
					avg: sql<number>`avg(${attempts.score})`,
				})
				.from(attempts)
				.groupBy(attempts.itemKey);
			const recent = await db
				.select({
					day: sql<string>`date(${attempts.createdAt}, 'unixepoch', 'localtime')`,
					count: sql<number>`count(*)`,
				})
				.from(attempts)
				.where(gte(attempts.createdAt, since))
				.groupBy(sql`1`);
			return { perModule, perItem, recent };
		},

		getCard: (key) => db.query.cards.findFirst({ where: eq(cards.key, key) }),
		async getCards(keys) {
			const chunks: string[][] = [];
			for (let i = 0; i < keys.length; i += MAX_PARAMS)
				chunks.push(keys.slice(i, i + MAX_PARAMS));
			const rows = await Promise.all(
				chunks.map((chunk) =>
					db.select().from(cards).where(inArray(cards.key, chunk)),
				),
			);
			return rows.flat();
		},
		listCards: () => db.select().from(cards),
		async saveCard(row) {
			await db
				.insert(cards)
				.values(row)
				.onConflictDoUpdate({ target: cards.key, set: row });
		},

		getDaily: (day) =>
			db.query.dailyResults.findFirst({ where: eq(dailyResults.day, day) }),
		async insertDaily(row) {
			await db.insert(dailyResults).values(row).onConflictDoNothing();
		},
		listDaily: (limit) =>
			db
				.select()
				.from(dailyResults)
				.orderBy(desc(dailyResults.day))
				.limit(limit),

		getLesson: (lessonId) =>
			db.query.lessonProgress.findFirst({
				where: eq(lessonProgress.lessonId, lessonId),
			}),
		listLessons: () => db.select().from(lessonProgress),
		async saveLesson(row) {
			await db
				.insert(lessonProgress)
				.values(row)
				.onConflictDoUpdate({ target: lessonProgress.lessonId, set: row });
		},

		async reset() {
			await db.delete(attempts);
			await db.delete(cards);
			await db.delete(dailyResults);
			await db.delete(lessonProgress);
			await db.delete(profile);
		},
	};
}
