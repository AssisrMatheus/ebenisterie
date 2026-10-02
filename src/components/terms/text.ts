/** Prompts and tips of the « Lexique » questions. */
import type { L10n } from "#/lib/i18n";
import { CATEGORY_INFO, type TermQuestion, termById } from "#/lib/terms/questions";
import { m } from "#/paraglide/messages";

type T = (s: L10n | undefined) => string;

export function termPrompt(q: TermQuestion): string {
	switch (q.mode) {
		case "def":
			return m.q_term_def();
		case "name":
			return m.q_term_name();
		case "meaning":
			return m.q_term_meaning({ term: termById(q.termId)?.term ?? "" });
		case "spell":
			return m.q_term_spell();
	}
}

export function termModeLabel(mode: string) {
	return mode === "name"
		? m.term_mode_name()
		: mode === "meaning"
			? m.term_mode_meaning()
			: mode === "spell"
				? m.term_mode_spell()
				: m.term_mode_def();
}

const letterCount = (s: string) => [...s].filter((c) => /\p{L}/u.test(c)).length;

/** Progressive tips: category → first letter → synonyms / English & Portuguese names. */
export function termTips(q: TermQuestion, t: T): string[] {
	const d = termById(q.termId);
	if (!d) return [];
	const cat: string = m.tip_term_cat({ cat: t(CATEGORY_INFO[d.category].label) });
	const names: string | null = d.names ? m.tip_term_names({ en: d.names.en, pt: d.names.pt }) : null;
	if (q.mode === "meaning") return [cat, names, d.note ? t(d.note) : null].filter((x): x is string => !!x);
	const first: string = m.tip_term_first({ letter: d.term.charAt(0).toUpperCase(), n: letterCount(d.term) });
	// a synonym is an accepted spelling: never give it as a tip there
	const third: string | null = q.mode !== "spell" && d.synonyms?.length ? m.tip_term_syn({ list: d.synonyms.join(", ") }) : names;
	return [cat, first, third].filter((x): x is string => !!x);
}
