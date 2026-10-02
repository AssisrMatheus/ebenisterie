// « Lexique »: the learn path is generated from TERMS so it follows the data as it grows.
// One unit per category (teaching order: drawing → views → lines → … → other), lessons of ~7 terms
// (big categories are split; related terms are kept together, otherwise alphabetical).
// Lesson ids are stable: `x-<category>-<n>` (n from 1).
// Each lesson: an explain step per term (scene = the term's picture / scene / card), a match step
// (definition cards ↔ terms) or a choice step for tiny lessons, then one quiz per term
// (def / name / meaning in turn) and one spelling quiz.

import type { L10n } from "#/lib/i18n";
import type { Lesson, Step, Unit } from "#/lib/learn/types";
import { TERMS } from "#/lib/terms/data";
import { CATEGORY_INFO, CATEGORY_ORDER, canSpell, collator, type TermMode, termModes } from "#/lib/terms/questions";
import type { TermCategory, TermDef } from "#/lib/terms/types";
import { createRng, hashString } from "#/lib/rng";

const TARGET = 7;
const same = (s: string): L10n => ({ en: s, pt: s, fr: s });
const t = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });

/** Split a category into lessons of about TARGET terms, related terms side by side. */
function chunk(list: TermDef[]): TermDef[][] {
	const sorted = [...list].sort((a, b) => collator.compare(a.term, b.term));
	const k = Math.max(1, Math.round(sorted.length / TARGET));
	const size = Math.ceil(sorted.length / k);
	const left = new Set(sorted.map((d) => d.id));
	const byId = new Map(sorted.map((d) => [d.id, d]));
	const out: TermDef[][] = [];
	for (const d of sorted) {
		if (!left.has(d.id)) continue;
		const group: TermDef[] = [];
		const take = (x: TermDef | undefined) => {
			if (!x || !left.has(x.id) || group.length >= size) return;
			left.delete(x.id);
			group.push(x);
		};
		take(d);
		for (const r of d.related ?? []) take(byId.get(r));
		for (const x of sorted) {
			if (group.length >= size) break;
			take(x);
		}
		out.push(group);
	}
	return out;
}

function explain(d: TermDef): Step {
	const title = (lang: "en" | "pt") => (d.names ? `${d.term} — ${d.names[lang]}` : d.term);
	const body = (lang: "en" | "pt" | "fr") => (d.note ? `${d.def[lang]} *${d.note[lang]}*` : d.def[lang]);
	return {
		type: "explain",
		title: { fr: d.term, en: title("en"), pt: title("pt") },
		body: { fr: body("fr"), en: body("en"), pt: body("pt") },
		scene: { kind: "term", id: d.id },
	};
}

function practice(id: string, terms: TermDef[]): Step {
	const rng = createRng(hashString(id));
	if (terms.length >= 3) {
		const picked = rng.shuffle(terms).slice(0, 4);
		return {
			type: "match",
			prompt: t("Match each term with its definition", "Associe cada termo à sua definição", "Associe chaque terme à sa définition"),
			scene: { kind: "term_cards", ids: picked.map((d) => d.id) },
			pairs: picked.map((d) => ({ part: d.id, label: same(d.term) })),
		};
	}
	// tiny lesson: which definition is right (wrong ones from the same category, else anywhere)
	const d = terms[0];
	const pool = TERMS.filter((x) => x.id !== d.id && x.category === d.category);
	const others = rng.shuffle(pool.length >= 2 ? pool : TERMS.filter((x) => x.id !== d.id)).slice(0, 2);
	const options = rng.shuffle([d, ...others]);
	return {
		type: "choice",
		prompt: t(`What does “${d.term}” mean?`, `O que significa «\u00a0${d.term}\u00a0»?`, `Que veut dire «\u00a0${d.term}\u00a0»\u00a0?`),
		options: options.map((x) => x.def),
		answer: options.indexOf(d),
		explain: { fr: `**${d.term}** — ${d.def.fr}`, en: `**${d.term}** — ${d.def.en}`, pt: `**${d.term}** — ${d.def.pt}` },
	};
}

function quizzes(terms: TermDef[]): Step[] {
	const turn: TermMode[] = ["def", "name", "meaning"];
	const out: Step[] = terms.map((d, i) => {
		const want = turn[i % turn.length];
		const mode = termModes(d).includes(want) ? want : want === "name" ? "meaning" : "def";
		return { type: "quiz", itemKey: `terms:${d.id}:${mode}` };
	});
	const speller = terms.find(canSpell);
	if (speller) out.push({ type: "quiz", itemKey: `terms:${speller.id}:spell` });
	return out;
}

const categories: TermCategory[] = [
	...CATEGORY_ORDER,
	...[...new Set(TERMS.map((d) => d.category))].filter((c) => !CATEGORY_ORDER.includes(c)),
].filter((c) => TERMS.some((d) => d.category === c));

export const TERMS_UNITS: Unit[] = categories.map((c, index) => ({
	module: "terms",
	index,
	title: CATEGORY_INFO[c]?.label ?? same(c),
	goal: CATEGORY_INFO[c]?.goal ?? same(""),
}));

export const TERMS_COURSE: Lesson[] = categories.flatMap((c, unit) => {
	const groups = chunk(TERMS.filter((d) => d.category === c));
	const label = CATEGORY_INFO[c]?.label ?? same(c);
	return groups.map((terms, i): Lesson => {
		const id = `x-${c}-${i + 1}`;
		// split categories: « Pièces du meuble 2 · Abattant, Montant… »
		const n = groups.length > 1 ? ` ${i + 1} · ${terms.slice(0, 2).map((d) => d.term).join(", ")}${terms.length > 2 ? "…" : ""}` : "";
		return {
			id,
			module: "terms",
			unit,
			title: { en: label.en + n, pt: label.pt + n, fr: label.fr + n },
			icon: CATEGORY_INFO[c]?.icon ?? "📖",
			steps: [...terms.map(explain), practice(id, terms), ...quizzes(terms)],
		};
	});
});
