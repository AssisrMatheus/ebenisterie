import type { TRPCRouterRecord } from "@trpc/server";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { type Card, createEmptyCard, fsrs, generatorParameters, type Grade, Rating } from "ts-fsrs";
import { z } from "zod";
import { db } from "#/db";
import { attempts, cards, dailyResults, lessonProgress, profile } from "#/db/schema";
import { createTRPCRouter, publicProcedure } from "./init";

const scheduler = fsrs(generatorParameters({ enable_fuzz: true, request_retention: 0.9 }));

const moduleId = z.enum(["grain", "tools", "cuts", "species", "plans", "math", "terms"]);
const dayString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

async function getProfile() {
	const row = await db.query.profile.findFirst({ where: eq(profile.id, 1) });
	if (!row) {
		await db.insert(profile).values({ id: 1 }).onConflictDoNothing();
		return (await db.query.profile.findFirst({ where: eq(profile.id, 1) }))!;
	}
	return row;
}

function previousDay(day: string) {
	const d = new Date(`${day}T12:00:00Z`);
	d.setUTCDate(d.getUTCDate() - 1);
	return d.toISOString().slice(0, 10);
}

/** Map a 0..1 score (+ tips) to an FSRS grade. */
function gradeFor(score: number, tipsUsed: number, durationMs: number): Grade {
	if (score < 0.5) return Rating.Again;
	if (score < 0.8 || tipsUsed > 0) return Rating.Hard;
	if (score >= 0.999 && durationMs < 12_000) return Rating.Easy;
	return Rating.Good;
}

function rowToCard(row: typeof cards.$inferSelect): Card {
	return {
		due: row.due,
		stability: row.stability,
		difficulty: row.difficulty,
		elapsed_days: row.elapsedDays,
		scheduled_days: row.scheduledDays,
		learning_steps: row.learningSteps,
		reps: row.reps,
		lapses: row.lapses,
		state: row.state,
		last_review: row.lastReview ?? undefined,
	};
}

function cardToRow(card: Card) {
	return {
		due: card.due,
		stability: card.stability,
		difficulty: card.difficulty,
		elapsedDays: card.elapsed_days,
		scheduledDays: card.scheduled_days,
		learningSteps: card.learning_steps,
		reps: card.reps,
		lapses: card.lapses,
		state: card.state,
		lastReview: card.last_review ?? null,
	};
}

const profileRouter = {
	get: publicProcedure.query(() => getProfile()),
	update: publicProcedure
		.input(z.object({ name: z.string().min(1).max(40).optional(), soundOn: z.boolean().optional() }))
		.mutation(async ({ input }) => {
			await getProfile();
			await db.update(profile).set(input).where(eq(profile.id, 1));
			return getProfile();
		}),
	/** Buy a tip. Fails when the player can't afford it. */
	spend: publicProcedure.input(z.object({ amount: z.number().int().min(1).max(50) })).mutation(async ({ input }) => {
		const p = await getProfile();
		if (p.shavings < input.amount) {
			throw new TRPCError({ code: "PRECONDITION_FAILED", message: "not_enough_shavings" });
		}
		await db
			.update(profile)
			.set({ shavings: p.shavings - input.amount })
			.where(eq(profile.id, 1));
		return getProfile();
	}),
	reset: publicProcedure.mutation(async () => {
		await db.delete(attempts);
		await db.delete(cards);
		await db.delete(dailyResults);
		await db.delete(lessonProgress);
		await db.delete(profile);
		return getProfile();
	}),
} satisfies TRPCRouterRecord;

const progressRouter = {
	/** Record an answer: updates XP, shavings, streak and the FSRS card. */
	record: publicProcedure
		.input(
			z.object({
				module: moduleId,
				itemKey: z.string().min(1).max(80),
				score: z.number().min(0).max(1),
				tipsUsed: z.number().int().min(0).max(10),
				durationMs: z.number().int().min(0).max(3_600_000),
				day: dayString,
				daily: dayString.optional(),
			}),
		)
		.mutation(async ({ input }) => {
			const p = await getProfile();
			const correct = input.score >= 0.8;
			const xpGain = Math.round(input.score * 10) + (correct && input.tipsUsed === 0 ? 5 : 0);
			const shavingsGain = correct ? (input.tipsUsed === 0 ? 2 : 1) : 0;

			let streak = p.streak;
			if (p.lastPlayedDay !== input.day) {
				streak = p.lastPlayedDay === previousDay(input.day) ? p.streak + 1 : 1;
			}

			await db.insert(attempts).values({
				module: input.module,
				itemKey: input.itemKey,
				score: input.score,
				correct,
				tipsUsed: input.tipsUsed,
				durationMs: input.durationMs,
				daily: input.daily ?? null,
			});

			await db
				.update(profile)
				.set({
					xp: p.xp + xpGain,
					shavings: Math.min(999, p.shavings + shavingsGain),
					streak,
					bestStreak: Math.max(p.bestStreak, streak),
					lastPlayedDay: input.day,
				})
				.where(eq(profile.id, 1));

			const now = new Date();
			const existing = await db.query.cards.findFirst({ where: eq(cards.key, input.itemKey) });
			const card = existing ? rowToCard(existing) : createEmptyCard(now);
			const next = scheduler.next(card, now, gradeFor(input.score, input.tipsUsed, input.durationMs));
			if (existing) {
				await db.update(cards).set(cardToRow(next.card)).where(eq(cards.id, existing.id));
			} else {
				await db.insert(cards).values({ key: input.itemKey, module: input.module, ...cardToRow(next.card) });
			}

			return {
				xpGain,
				shavingsGain,
				streak,
				streakUp: streak > p.streak,
				nextDue: next.card.due,
				profile: await getProfile(),
			};
		}),

	/** Items from a module sorted for review: overdue first, then unseen, then the rest. */
	queue: publicProcedure
		.input(z.object({ module: moduleId, keys: z.array(z.string()).max(2000) }))
		.query(async ({ input }) => {
			const rows = input.keys.length
				? await db.select().from(cards).where(inArray(cards.key, input.keys))
				: [];
			const byKey = new Map(rows.map((r) => [r.key, r]));
			const now = Date.now();
			return input.keys
				.map((key) => {
					const r = byKey.get(key);
					// lower = sooner: overdue (negative) < unseen (0) < scheduled later (positive)
					const weight = r ? r.due.getTime() - now : 0;
					return {
						key,
						seen: !!r,
						due: r?.due ?? null,
						stability: r?.stability ?? 0,
						lapses: r?.lapses ?? 0,
						weight,
					};
				})
				.sort((a, b) => a.weight - b.weight);
		}),

	stats: publicProcedure.query(async () => {
		const perModule = await db
			.select({
				module: attempts.module,
				count: sql<number>`count(*)`,
				avg: sql<number>`avg(${attempts.score})`,
				correct: sql<number>`sum(${attempts.correct})`,
			})
			.from(attempts)
			.groupBy(attempts.module);
		const weekAgo = new Date(Date.now() - 7 * 86_400_000);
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
			.select({ day: sql<string>`date(${attempts.createdAt}, 'unixepoch', 'localtime')`, count: sql<number>`count(*)` })
			.from(attempts)
			.where(gte(attempts.createdAt, weekAgo))
			.groupBy(sql`1`);
		const allCards = await db.select().from(cards);
		const now = Date.now();
		return {
			perModule,
			perItem,
			recent,
			cards: allCards.map((c) => ({
				key: c.key,
				module: c.module,
				due: c.due,
				stability: c.stability,
				reps: c.reps,
				lapses: c.lapses,
				isDue: c.due.getTime() <= now,
			})),
		};
	}),

	history: publicProcedure
		.input(z.object({ module: moduleId.optional(), limit: z.number().int().min(1).max(100).default(20) }))
		.query(({ input }) =>
			db
				.select()
				.from(attempts)
				.where(input.module ? eq(attempts.module, input.module) : undefined)
				.orderBy(desc(attempts.id))
				.limit(input.limit),
		),
} satisfies TRPCRouterRecord;

const dailyRouter = {
	get: publicProcedure.input(z.object({ day: dayString })).query(async ({ input }) => {
		return (await db.query.dailyResults.findFirst({ where: eq(dailyResults.day, input.day) })) ?? null;
	}),
	submit: publicProcedure
		.input(z.object({ day: dayString, grid: z.string().max(200), score: z.number().int().min(0).max(1000) }))
		.mutation(async ({ input }) => {
			const existing = await db.query.dailyResults.findFirst({ where: eq(dailyResults.day, input.day) });
			if (existing) return existing;
			await db.insert(dailyResults).values(input);
			return (await db.query.dailyResults.findFirst({ where: and(eq(dailyResults.day, input.day)) }))!;
		}),
	recent: publicProcedure.query(() => db.select().from(dailyResults).orderBy(desc(dailyResults.day)).limit(30)),
} satisfies TRPCRouterRecord;

const learnRouter = {
	progress: publicProcedure.query(() => db.select().from(lessonProgress)),
	/** Finish a guided lesson: XP (more the first time), stars, streak. */
	complete: publicProcedure
		.input(z.object({ lessonId: z.string().min(1).max(80), score: z.number().min(0).max(1), day: dayString }))
		.mutation(async ({ input }) => {
			const p = await getProfile();
			const prev = await db.query.lessonProgress.findFirst({ where: eq(lessonProgress.lessonId, input.lessonId) });
			const stars = input.score >= 0.95 ? 3 : input.score >= 0.75 ? 2 : 1;
			const xpGain = prev ? 5 + stars * 2 : 20 + stars * 5;
			let streak = p.streak;
			if (p.lastPlayedDay !== input.day) {
				streak = p.lastPlayedDay === previousDay(input.day) ? p.streak + 1 : 1;
			}
			if (prev) {
				await db
					.update(lessonProgress)
					.set({
						stars: Math.max(prev.stars, stars),
						bestScore: Math.max(prev.bestScore, input.score),
						completions: prev.completions + 1,
						completedAt: new Date(),
					})
					.where(eq(lessonProgress.lessonId, input.lessonId));
			} else {
				await db.insert(lessonProgress).values({ lessonId: input.lessonId, stars, bestScore: input.score, completions: 1 });
			}
			await db
				.update(profile)
				.set({
					xp: p.xp + xpGain,
					shavings: Math.min(999, p.shavings + (prev ? 1 : 5)),
					streak,
					bestStreak: Math.max(p.bestStreak, streak),
					lastPlayedDay: input.day,
				})
				.where(eq(profile.id, 1));
			return { xpGain, stars, first: !prev, streak, streakUp: streak > p.streak, profile: await getProfile() };
		}),
} satisfies TRPCRouterRecord;

export const trpcRouter = createTRPCRouter({
	learn: learnRouter,
	profile: profileRouter,
	progress: progressRouter,
	daily: dailyRouter,
});
export type TRPCRouter = typeof trpcRouter;
