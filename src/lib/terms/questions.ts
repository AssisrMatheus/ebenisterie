/**
 * « Lexique » review items and question generator. Item keys: `terms:<id>:<mode>`.
 * - def: the definition is shown → pick the term among 4
 * - name: the picture / linked scene is shown → pick the term among 4 (terms with image or scene)
 * - meaning: the term is shown → pick its definition among 4
 * - spell: picture / definition shown → type the term (short, plain headwords only)
 * Distractors: related terms first (both directions), then the same category, then anything.
 */
import type { L10n } from "#/lib/i18n";
import type { Rng } from "#/lib/rng";
import { TERMS } from "./data";
import type { TermCategory, TermDef } from "./types";

export type TermMode = "def" | "name" | "meaning" | "spell";
export const TERM_MODES: TermMode[] = ["def", "name", "meaning", "spell"];

export interface TermQuestion {
	kind: "term";
	itemKey: string;
	mode: TermMode;
	termId: string;
	/** term ids (the right one included), in display order; empty for "spell" */
	options: string[];
}

export const isTermQuestion = (q: { kind: string }): q is TermQuestion => q.kind === "term";

const BY_ID = new Map(TERMS.map((d) => [d.id, d]));
export const termById = (id: string): TermDef | undefined => BY_ID.get(id);

export const collator = new Intl.Collator("fr", { sensitivity: "base" });
/** All terms, alphabetical (French collation). */
export const TERMS_SORTED: TermDef[] = [...TERMS].sort((a, b) => collator.compare(a.term, b.term));

const T = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });

/** Teaching order of the categories (units of the learn path). */
export const CATEGORY_ORDER: TermCategory[] = [
	"drawing",
	"views",
	"lines",
	"dimension",
	"furniture",
	"part",
	"joinery",
	"operation",
	"tool",
	"material",
	"hardware",
	"finish",
	"style",
	"other",
];

export const CATEGORY_INFO: Record<TermCategory, { label: L10n; goal: L10n; icon: string }> = {
	drawing: {
		label: T("Drawings and documents", "Desenhos e documentos", "Dessins et documents"),
		goal: T("Plans, sketches, specifications: the documents of a project.", "Planos, esboços, cadernos de encargos: os documentos de um projeto.", "Plans, croquis, devis : les documents d’un projet."),
		icon: "📝",
	},
	views: {
		label: T("Views and projections", "Vistas e projeções", "Vues et projections"),
		goal: T("Name the views, sections and perspectives of a drawing.", "Nomear as vistas, cortes e perspectivas de um desenho.", "Nommer les vues, coupes et perspectives d’un dessin."),
		icon: "🧊",
	},
	lines: {
		label: T("Lines and symbols", "Linhas e símbolos", "Traits et symboles"),
		goal: T("Every line type and hatching has a meaning.", "Cada tipo de linha e hachura tem um sentido.", "Chaque type de trait et de hachure a un sens."),
		icon: "〰️",
	},
	dimension: {
		label: T("Dimensions and scales", "Cotas e escalas", "Cotation et échelles"),
		goal: T("Read dimensions, scales and tolerances.", "Ler cotas, escalas e tolerâncias.", "Lire les cotes, les échelles et les tolérances."),
		icon: "📏",
	},
	furniture: {
		label: T("Types of furniture", "Tipos de móveis", "Types de meubles"),
		goal: T("Chest of drawers, sideboard, secretary… name the piece.", "Cômoda, aparador, escrivaninha… nomeie o móvel.", "Commode, bahut, secrétaire… nommer le meuble."),
		icon: "🪑",
	},
	part: {
		label: T("Parts of furniture", "Partes do móvel", "Pièces du meuble"),
		goal: T("Stiles, rails, plinth, flap: every part has its name.", "Montantes, travessas, rodapé: cada peça tem seu nome.", "Montants, traverses, plinthe, abattant : chaque pièce a son nom."),
		icon: "🧩",
	},
	joinery: {
		label: T("Joinery", "Encaixes", "Assemblages"),
		goal: T("Joints and the names of their parts.", "As juntas e os nomes das suas partes.", "Les assemblages et le nom de leurs parties."),
		icon: "🔗",
	},
	operation: {
		label: T("Shop operations", "Operações de oficina", "Opérations d’atelier"),
		goal: T("The verbs of the shop: what you do to the wood.", "Os verbos da oficina: o que se faz com a madeira.", "Les verbes de l’atelier : ce qu’on fait au bois."),
		icon: "🪚",
	},
	tool: {
		label: T("Tools and machines", "Ferramentas e máquinas", "Outils et machines"),
		goal: T("Hand tools, machines and their accessories.", "Ferramentas manuais, máquinas e acessórios.", "Outils à main, machines-outils et leurs accessoires."),
		icon: "🧰",
	},
	material: {
		label: T("Wood and panels", "Madeira e painéis", "Bois et panneaux"),
		goal: T("Solid wood, panels, veneer and their parts.", "Madeira maciça, painéis, lâminas e suas partes.", "Bois massif, panneaux, placage et leurs parties."),
		icon: "🪵",
	},
	hardware: {
		label: T("Hardware", "Ferragens", "Quincaillerie"),
		goal: T("Hinges, slides, locks and fasteners.", "Dobradiças, corrediças, fechaduras e fixações.", "Charnières, coulisses, serrures et fixations."),
		icon: "🔩",
	},
	finish: {
		label: T("Mouldings and finishing", "Molduras e acabamento", "Moulures et finition"),
		goal: T("Profiles, mouldings, ornaments and finishes.", "Perfis, molduras, ornamentos e acabamentos.", "Profils, moulures, ornements et finitions."),
		icon: "🎨",
	},
	style: {
		label: T("Styles and history", "Estilos e história", "Styles et histoire"),
		goal: T("Historical styles and techniques.", "Estilos e técnicas históricas.", "Styles et techniques d’autrefois."),
		icon: "🏛️",
	},
	other: {
		label: T("More vocabulary", "Mais vocabulário", "Autres termes"),
		goal: T("The rest of the shop vocabulary.", "O resto do vocabulário da oficina.", "Le reste du vocabulaire de l’atelier."),
		icon: "📖",
	},
};

export const hasVisual = (d: TermDef) => !!(d.image || d.scene);
/**
 * Figures scanned from the class handouts are labelled diagrams (« Cavet », « ARASEMENT »…): they
 * teach well but would give the answer away, so questions never show them before « Vérifier ».
 */
export const imageMayShowName = (d: TermDef) => !!d.image && /document de cours|course document/i.test(`${d.image.credit} ${d.image.license}`);
/** What a question may show before the answer: an unlabelled picture, else the scene, else nothing. */
export const quizVisual = (d: TermDef): "image" | "scene" | null =>
	d.image && !imageMayShowName(d) ? "image" : d.scene ? "scene" : null;
export const hasQuizVisual = (d: TermDef) => quizVisual(d) !== null;
/** Identity of that picture / scene (terms sharing one can't be told apart by it). */
export const visualKey = (d: TermDef) => {
	const v = quizVisual(d);
	return v === "image" ? `img:${d.image?.src}` : v === "scene" ? JSON.stringify(d.scene) : null;
};
/**
 * Terms sharing the same picture / scene (traverse, traverse haute, traverse basse…): only the one
 * with the shortest headword gets the "picture → term" question, otherwise it would be ambiguous.
 */
const VISUAL_OWNER = new Map<string, string>();
for (const d of [...TERMS].sort((a, b) => a.term.length - b.term.length)) {
	const k = visualKey(d);
	if (k && !VISUAL_OWNER.has(k)) VISUAL_OWNER.set(k, d.id);
}
export const canName = (d: TermDef) => {
	const k = visualKey(d);
	return !!k && VISUAL_OWNER.get(k) === d.id;
};
/** Short, plain headwords can be typed on the keypad. */
export const canSpell = (d: TermDef) => d.term.length <= 18 && /^[\p{L}’' -]+$/u.test(d.term);

export function termModes(d: TermDef): TermMode[] {
	const out: TermMode[] = ["def"];
	if (canName(d)) out.push("name");
	out.push("meaning");
	if (canSpell(d)) out.push("spell");
	return out;
}

/** The review queue accepts at most 2000 keys: drop spell, then meaning, if the data outgrows it. */
const MAX_KEYS = 2000;
export const TERMS_ITEM_KEYS: string[] = (() => {
	const all = TERMS.flatMap((d) => termModes(d).map((mode) => ({ id: d.id, mode })));
	let keep = all;
	for (const drop of ["spell", "meaning"] as TermMode[]) {
		if (keep.length <= MAX_KEYS) break;
		keep = keep.filter((k) => k.mode !== drop);
	}
	return keep.slice(0, MAX_KEYS).map((k) => `terms:${k.id}:${k.mode}`);
})();

export function parseTermKey(key: string): { id: string; mode: TermMode } | null {
	const [mod, id, mode] = key.split(":");
	if (mod !== "terms" || !id || !TERM_MODES.includes(mode as TermMode)) return null;
	return { id, mode: mode as TermMode };
}

// ---------------------------------------------------------------------------
// Text helpers
// ---------------------------------------------------------------------------

const APOS = /['ʼ‘`´]/g;
/** Lowercase, typographic apostrophe, single spaces. */
export const normalizeSpelling = (s: string) => s.normalize("NFC").toLowerCase().replace(APOS, "’").replace(/\s+/g, " ").trim();
/** normalizeSpelling + no accents, hyphens as spaces, œ/æ expanded. */
export const fold = (s: string) =>
	normalizeSpelling(s)
		.replace(/œ/g, "oe")
		.replace(/æ/g, "ae")
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.replace(/-/g, " ")
		.replace(/\s+/g, " ")
		.trim();

/** 1 = exact (case-insensitive), 0.5 = right letters but accents / hyphens wrong, 0 = wrong. */
export function scoreSpelling(d: TermDef, typed: string) {
	const s = normalizeSpelling(typed);
	if (!s) return 0;
	const targets = [d.term, ...(d.synonyms ?? [])];
	if (targets.some((x) => normalizeSpelling(x) === s)) return 1;
	if (targets.some((x) => fold(x) === fold(s))) return 0.5;
	return 0;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** accent-insensitive regex source for a word */
const looseRe = (w: string) =>
	[...w.normalize("NFD").replace(/\p{Diacritic}/gu, "")]
		.map((c) => {
			const map: Record<string, string> = {
				a: "[aàâä]",
				e: "[eéèêë]",
				i: "[iîï]",
				o: "[oôö]",
				u: "[uùûü]",
				c: "[cç]",
				"’": "['’]",
				"'": "['’]",
			};
			return map[c.toLowerCase()] ?? escapeRe(c);
		})
		.join("");

/**
 * Hide the headword (and its synonyms, and words of the same family: araser → arasement) in a
 * text shown before the answer, so a definition never gives its own term away.
 */
export function maskTerm(text: string, d: TermDef) {
	const words = [d.term, ...(d.synonyms ?? [])].filter(Boolean);
	let out = text;
	for (const w of words) {
		out = out.replace(new RegExp(`(?<![\\p{L}])${looseRe(w)}(?![\\p{L}])`, "giu"), "▁▁▁");
		// same family: single words share a long enough stem
		if (!/\s/.test(w) && w.length >= 5) {
			const stem = w.slice(0, Math.max(5, w.length - 3));
			out = out.replace(new RegExp(`(?<![\\p{L}])${looseRe(stem)}\\p{L}*`, "giu"), "▁▁▁");
		}
	}
	return out;
}

/** First sentence of a definition (options and match cards stay short; the full text shows after). */
export const firstSentence = (text: string) => text.split(/(?<=[.!?])\s+(?=[\p{Lu}«])/u)[0] ?? text;

// ---------------------------------------------------------------------------
// Generator
// ---------------------------------------------------------------------------

const norm = (w: string) => w.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
/** true synonyms per the handouts (bâti / ossature…): never offer both in one question */
function synonymous(a: TermDef, b: TermDef) {
	const na = new Set([a.term, ...(a.synonyms ?? [])].map(norm));
	return [b.term, ...(b.synonyms ?? [])].some((w) => na.has(norm(w)));
}

/** Other terms that would make good wrong answers for `d` (related first, then same category). */
function distractors(rng: Rng, d: TermDef, n: number, key: (x: TermDef) => string, skip?: (x: TermDef) => boolean) {
	const out: TermDef[] = [];
	const seen = new Set([key(d)]);
	const add = (x: TermDef | undefined) => {
		if (!x || out.length >= n || x.id === d.id || skip?.(x) || synonymous(d, x)) return;
		const k = key(x);
		if (seen.has(k)) return;
		seen.add(k);
		out.push(x);
	};
	const related = [...(d.related ?? []).map(termById), ...TERMS.filter((x) => x.related?.includes(d.id))];
	for (const x of rng.shuffle(related)) add(x);
	for (const x of rng.shuffle(TERMS.filter((x) => x.category === d.category))) add(x);
	for (const x of rng.shuffle(TERMS)) add(x);
	return out;
}

export function generateTermQuestion(rng: Rng, itemKey?: string): TermQuestion {
	let parsed = itemKey ? parseTermKey(itemKey) : null;
	if (!parsed || !termById(parsed.id)) {
		const k = TERMS_ITEM_KEYS.length ? rng.pick(TERMS_ITEM_KEYS) : "terms::def";
		parsed = parseTermKey(k) ?? { id: TERMS[0]?.id ?? "", mode: "def" };
	}
	const d = termById(parsed.id) ?? TERMS[0];
	const mode = termModes(d).includes(parsed.mode) ? parsed.mode : "def";
	const vk = visualKey(d);
	const options =
		mode === "spell"
			? []
			: rng
					.shuffle([
						d,
						...distractors(
							rng,
							d,
							3,
							mode === "meaning" ? (x) => fold(x.def.fr) : (x) => fold(x.term),
							// "picture → term": never offer another term drawn by the same picture / scene
							mode === "name" ? (x) => visualKey(x) === vk : undefined,
						),
					])
					.map((x) => x.id);
	return { kind: "term", itemKey: `terms:${d.id}:${mode}`, mode, termId: d.id, options };
}
