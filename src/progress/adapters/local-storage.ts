import superjson from "superjson";
import type {
	Attempt,
	AttemptStats,
	CardRow,
	DailyResult,
	LessonProgress,
	Profile,
	ProgressStore,
} from "../store";

interface State {
	profile: Profile | null;
	/** Oldest first. */
	attempts: Attempt[];
	cards: Record<string, CardRow>;
	daily: Record<string, DailyResult>;
	lessons: Record<string, LessonProgress>;
	nextId: { attempt: number; card: number };
}

/** Oldest answers are dropped past this, to stay well under the ~5 MB localStorage quota. */
const MAX_ATTEMPTS = 20_000;

const empty = (): State => ({
	profile: null,
	attempts: [],
	cards: {},
	daily: {},
	lessons: {},
	nextId: { attempt: 1, card: 1 },
});

/** Local calendar day, YYYY-MM-DD. */
const localDay = (d: Date) => d.toLocaleDateString("en-CA");

/**
 * Progress kept in this browser only: one superjson blob (Dates survive) in `localStorage`.
 * No server and no database needed.
 */
export function createLocalStorageStore(
	storage: Storage = localStorage,
	key = "ebeniste:progress",
): ProgressStore {
	let cache: State | undefined;
	// another tab wrote: reload on next access
	globalThis.addEventListener?.("storage", (e) => {
		if (e.key === key) cache = undefined;
	});

	function load(): State {
		if (!cache) {
			const raw = storage.getItem(key);
			cache = raw ? superjson.parse<State>(raw) : empty();
		}
		return cache;
	}

	async function write(change: (s: State) => void) {
		const s = load();
		change(s);
		if (s.attempts.length > MAX_ATTEMPTS)
			s.attempts.splice(0, s.attempts.length - MAX_ATTEMPTS);
		storage.setItem(key, superjson.stringify(s));
	}

	const copy = <T extends object>(row: T | null | undefined) =>
		row ? { ...row } : undefined;

	return {
		getProfile: async () => copy(load().profile),
		insertProfile: (row) =>
			write((s) => {
				s.profile ??= { ...row };
			}),
		updateProfile: (patch) =>
			write((s) => {
				if (s.profile) Object.assign(s.profile, patch);
			}),

		addAttempt: (row) =>
			write((s) => {
				s.attempts.push({ ...row, id: s.nextId.attempt++ });
			}),
		async listAttempts({ module, limit }) {
			const out: Attempt[] = [];
			const all = load().attempts;
			for (let i = all.length - 1; i >= 0 && out.length < limit; i--) {
				if (!module || all[i].module === module) out.push({ ...all[i] });
			}
			return out;
		},
		async attemptStats(since) {
			const modules = new Map<
				string,
				{ count: number; sum: number; correct: number }
			>();
			const items = new Map<
				string,
				{ module: string; count: number; sum: number }
			>();
			const days = new Map<string, number>();
			for (const a of load().attempts) {
				const m = modules.get(a.module) ?? { count: 0, sum: 0, correct: 0 };
				m.count++;
				m.sum += a.score;
				m.correct += a.correct ? 1 : 0;
				modules.set(a.module, m);
				const it = items.get(a.itemKey) ?? {
					module: a.module,
					count: 0,
					sum: 0,
				};
				it.count++;
				it.sum += a.score;
				items.set(a.itemKey, it);
				if (a.createdAt && a.createdAt >= since) {
					const day = localDay(a.createdAt);
					days.set(day, (days.get(day) ?? 0) + 1);
				}
			}
			return {
				perModule: [...modules].map(([module, m]) => ({
					module,
					count: m.count,
					avg: m.sum / m.count,
					correct: m.correct,
				})),
				perItem: [...items].map(([itemKey, it]) => ({
					itemKey,
					module: it.module,
					count: it.count,
					avg: it.sum / it.count,
				})),
				recent: [...days].map(([day, count]) => ({ day, count })),
			} satisfies AttemptStats;
		},

		getCard: async (cardKey) => copy(load().cards[cardKey]),
		getCards: async (keys) => keys.flatMap((k) => copy(load().cards[k]) ?? []),
		listCards: async () => Object.values(load().cards).map((c) => ({ ...c })),
		saveCard: (row) =>
			write((s) => {
				s.cards[row.key] = {
					...row,
					id: s.cards[row.key]?.id ?? s.nextId.card++,
				};
			}),

		getDaily: async (day) => copy(load().daily[day]),
		insertDaily: (row) =>
			write((s) => {
				s.daily[row.day] ??= { ...row };
			}),
		listDaily: async (limit) =>
			Object.values(load().daily)
				.sort((a, b) => b.day.localeCompare(a.day))
				.slice(0, limit)
				.map((d) => ({ ...d })),

		getLesson: async (lessonId) => copy(load().lessons[lessonId]),
		listLessons: async () =>
			Object.values(load().lessons).map((l) => ({ ...l })),
		saveLesson: (row) =>
			write((s) => {
				s.lessons[row.lessonId] = { ...row };
			}),

		reset: () =>
			write((s) => {
				Object.assign(s, empty());
			}),
	};
}
