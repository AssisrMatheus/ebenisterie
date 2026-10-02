import { m } from "#/paraglide/messages";

export function levelOf(xp: number) {
	const level = Math.floor(Math.sqrt(xp / 40)) + 1;
	const floor = 40 * (level - 1) ** 2;
	const next = 40 * level ** 2;
	return { level, progress: (xp - floor) / (next - floor), next };
}

export function rankOf(level: number) {
	if (level >= 10) return m.rank_master();
	if (level >= 6) return m.rank_artisan();
	if (level >= 3) return m.rank_journeyman();
	return m.rank_apprentice();
}

export function gradeOf(score: number) {
	if (score >= 0.999) return { label: m.grade_perfect(), tone: "leaf" as const, emoji: "🟩" };
	if (score >= 0.8) return { label: m.grade_good(), tone: "leaf" as const, emoji: "🟩" };
	if (score >= 0.5) return { label: m.grade_almost(), tone: "sun" as const, emoji: "🟨" };
	return { label: m.grade_oops(), tone: "tomato" as const, emoji: "🟥" };
}
