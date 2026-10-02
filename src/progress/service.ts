import {
	type Card,
	createEmptyCard,
	fsrs,
	type Grade,
	generatorParameters,
	Rating,
} from "ts-fsrs";
import {
	type CardRow,
	PROFILE_ID,
	type Profile,
	type ProgressStore,
} from "./store";

const scheduler = fsrs(
	generatorParameters({ enable_fuzz: true, request_retention: 0.9 }),
);

/** A rule of the game was broken (e.g. buying a tip without enough shavings). */
export class ProgressError extends Error {
	constructor(readonly code: "not_enough_shavings") {
		super(code);
	}
}

export interface RecordInput {
	module: string;
	itemKey: string;
	/** 0..1 */
	score: number;
	tipsUsed: number;
	durationMs: number;
	/** Player's local day, YYYY-MM-DD. */
	day: string;
	daily?: string;
}

function newProfile(): Profile {
	return {
		id: PROFILE_ID,
		name: "Apprenti",
		xp: 0,
		shavings: 30,
		streak: 0,
		bestStreak: 0,
		lastPlayedDay: null,
		soundOn: true,
		createdAt: new Date(),
	};
}

function previousDay(day: string) {
	const d = new Date(`${day}T12:00:00Z`);
	d.setUTCDate(d.getUTCDate() - 1);
	return d.toISOString().slice(0, 10);
}

function nextStreak(p: Profile, day: string) {
	if (p.lastPlayedDay === day) return p.streak;
	return p.lastPlayedDay === previousDay(day) ? p.streak + 1 : 1;
}

/** Map a 0..1 score (+ tips) to an FSRS grade. */
function gradeFor(score: number, tipsUsed: number, durationMs: number): Grade {
	if (score < 0.5) return Rating.Again;
	if (score < 0.8 || tipsUsed > 0) return Rating.Hard;
	if (score >= 0.999 && durationMs < 12_000) return Rating.Easy;
	return Rating.Good;
}

function rowToCard(row: CardRow): Card {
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

/** Player progress rules (XP, shavings, streaks, FSRS review), on top of any `ProgressStore`. */
export function createProgressService(store: ProgressStore) {
	async function getProfile() {
		const row = await store.getProfile();
		if (row) return row;
		await store.insertProfile(newProfile());
		return (await store.getProfile())!;
	}

	return {
		getProfile,

		async updateProfile(patch: { name?: string; soundOn?: boolean }) {
			await getProfile();
			await store.updateProfile(patch);
			return getProfile();
		},

		/** Buy a tip. Fails when the player can't afford it. */
		async spend(amount: number) {
			const p = await getProfile();
			if (p.shavings < amount) throw new ProgressError("not_enough_shavings");
			await store.updateProfile({ shavings: p.shavings - amount });
			return getProfile();
		},

		async reset() {
			await store.reset();
			return getProfile();
		},

		/** Record an answer: updates XP, shavings, streak and the FSRS card. */
		async record(input: RecordInput) {
			const p = await getProfile();
			const correct = input.score >= 0.8;
			const xpGain =
				Math.round(input.score * 10) +
				(correct && input.tipsUsed === 0 ? 5 : 0);
			const shavingsGain = correct ? (input.tipsUsed === 0 ? 2 : 1) : 0;
			const streak = nextStreak(p, input.day);
			const now = new Date();

			await store.addAttempt({
				module: input.module,
				itemKey: input.itemKey,
				score: input.score,
				correct,
				tipsUsed: input.tipsUsed,
				durationMs: input.durationMs,
				daily: input.daily ?? null,
				createdAt: now,
			});

			await store.updateProfile({
				xp: p.xp + xpGain,
				shavings: Math.min(999, p.shavings + shavingsGain),
				streak,
				bestStreak: Math.max(p.bestStreak, streak),
				lastPlayedDay: input.day,
			});

			const existing = await store.getCard(input.itemKey);
			const card = existing ? rowToCard(existing) : createEmptyCard(now);
			const next = scheduler.next(
				card,
				now,
				gradeFor(input.score, input.tipsUsed, input.durationMs),
			);
			await store.saveCard({
				key: input.itemKey,
				module: existing?.module ?? input.module,
				...cardToRow(next.card),
			});

			return {
				xpGain,
				shavingsGain,
				streak,
				streakUp: streak > p.streak,
				nextDue: next.card.due,
				profile: await getProfile(),
			};
		},

		/** Items sorted for review: overdue first, then unseen, then the rest. */
		async queue(keys: string[]) {
			const rows = keys.length ? await store.getCards(keys) : [];
			const byKey = new Map(rows.map((r) => [r.key, r]));
			const now = Date.now();
			return keys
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
		},

		async stats() {
			const weekAgo = new Date(Date.now() - 7 * 86_400_000);
			const { perModule, perItem, recent } = await store.attemptStats(weekAgo);
			const allCards = await store.listCards();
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
		},

		history: (opts: { module?: string; limit: number }) =>
			store.listAttempts(opts),

		getDaily: async (day: string) => (await store.getDaily(day)) ?? null,

		async submitDaily(input: { day: string; grid: string; score: number }) {
			const existing = await store.getDaily(input.day);
			if (existing) return existing;
			await store.insertDaily({ ...input, createdAt: new Date() });
			return (await store.getDaily(input.day))!;
		},

		recentDaily: () => store.listDaily(30),

		lessonProgress: () => store.listLessons(),

		/** Finish a guided lesson: XP (more the first time), stars, streak. */
		async completeLesson(input: {
			lessonId: string;
			score: number;
			day: string;
		}) {
			const p = await getProfile();
			const prev = await store.getLesson(input.lessonId);
			const stars = input.score >= 0.95 ? 3 : input.score >= 0.75 ? 2 : 1;
			const xpGain = prev ? 5 + stars * 2 : 20 + stars * 5;
			const streak = nextStreak(p, input.day);
			await store.saveLesson({
				lessonId: input.lessonId,
				stars: Math.max(prev?.stars ?? 0, stars),
				bestScore: Math.max(prev?.bestScore ?? 0, input.score),
				completions: (prev?.completions ?? 0) + 1,
				completedAt: new Date(),
			});
			await store.updateProfile({
				xp: p.xp + xpGain,
				shavings: Math.min(999, p.shavings + (prev ? 1 : 5)),
				streak,
				bestStreak: Math.max(p.bestStreak, streak),
				lastPlayedDay: input.day,
			});
			return {
				xpGain,
				stars,
				first: !prev,
				streak,
				streakUp: streak > p.streak,
				profile: await getProfile(),
			};
		},
	};
}

export type ProgressService = ReturnType<typeof createProgressService>;
