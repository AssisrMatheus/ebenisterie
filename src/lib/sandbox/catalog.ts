/**
 * Sandbox mode: every minigame of the app, pickable one by one instead of waiting for it to come
 * up in Review. A drill is one kind of question (from the Review generators or from the Learn
 * lessons' exercises); its variants narrow it down (only the bench plane, only the « montant »…).
 * Each item is generated fresh, so the answer changes every time.
 */
import { COURSE, UNITS } from "#/data/course";
import { SPECIES } from "#/data/species";
import { TOOL_CATEGORIES, TOOLS, type ToolCategory, toolById } from "#/data/tools";
import type { ModuleId } from "#/lib/games/common";
import { CUTS_ITEM_KEYS, cutById, PLAYABLE_CUTS, SAW_ZONE_TARGETS } from "#/lib/games/cuts";
import { DIR_ASSEMBLIES } from "#/lib/games/grain";
import { PLANS_ITEM_KEYS } from "#/lib/games/plans";
import { GAMES, HOLD_TASKS, TOOLS_ITEM_KEYS } from "#/lib/games/tools";
import type { L10n } from "#/lib/i18n";
import type { Step } from "#/lib/learn/types";
import { MATH_GAMES } from "#/lib/math/questions";
import { ROLE_NAMES, type PartRole } from "#/lib/plans/model";
import type { Rng } from "#/lib/rng";
import { CATEGORY_INFO, TERM_MODES, TERMS_ITEM_KEYS, type TermMode, termById } from "#/lib/terms/questions";
import type { TermCategory } from "#/lib/terms/types";

const T = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });
const same = (s: string): L10n => ({ en: s, pt: s, fr: s });

/** Steps a Learn lesson can hand to the sandbox (explanations and quizzes are left out). */
export type ExerciseStep = Extract<Step, { type: "tap" | "choice" | "predict" | "match" }>;

export interface DrillVariant {
	key: string;
	label: L10n;
	/** Review item keys, regenerated with a new seed each time */
	keys?: string[];
	/** Learn exercises, reshuffled each time */
	steps?: ExerciseStep[];
}

export interface Drill {
	/** `module.name`, stable: saved selections refer to it */
	id: string;
	module: ModuleId;
	from: "review" | "learn";
	title: L10n;
	variants: DrillVariant[];
}

const keysWith = (all: string[], prefix: string) => all.filter((k) => k.startsWith(prefix));

function drill(module: ModuleId, name: string, title: L10n, variants: DrillVariant[], from: Drill["from"] = "review"): Drill {
	return { id: `${module}.${name}`, module, from, title, variants: variants.filter((v) => v.keys?.length || v.steps?.length) };
}

/** A drill with a single variant (nothing to narrow down). */
function single(module: ModuleId, name: string, title: L10n, keys: string[]): Drill {
	return drill(module, name, title, [{ key: "all", label: title, keys }]);
}

// ---------------------------------------------------------------------------
// Le sens du fil
// ---------------------------------------------------------------------------

const ASSEMBLY_NAMES: Record<(typeof DIR_ASSEMBLIES)[number], L10n> = {
	cross_panel: T("Cross-grain panel", "Painel de veio cruzado", "Panneau à fil croisé"),
	block: T("Glued block", "Bloco colado", "Bloc collé"),
	breadboard: T("Breadboard ends", "Travessas de topo", "Emboîture"),
	frame: T("Frame", "Quadro", "Cadre"),
	leg_apron: T("Leg and apron", "Pé e travessa", "Pied et ceinture"),
	plywood: T("Plywood", "Compensado", "Contreplaqué"),
	end_grain_board: T("End-grain board", "Tábua de topo", "Planche de bout"),
};

const GRAIN: Drill[] = [
	drill("grain", "naming", T("Name the surface", "Nomeie a superfície", "Nommer la surface"), [
		{ key: "face", label: T("Face", "Face", "Face"), keys: ["grain:naming:face"] },
		{ key: "chant", label: T("Edge", "Canto", "Chant"), keys: ["grain:naming:chant"] },
		{ key: "bout", label: T("End", "Topo", "Bout"), keys: ["grain:naming:bout"] },
	]),
	drill("grain", "board", T("Grain direction: boards", "Sentido do veio: tábuas", "Sens du fil : planches"), [
		{ key: "straight", label: T("Straight grain", "Veio regular", "Fil régulier"), keys: ["grain:dir:board"] },
		{ key: "reversing", label: T("Reversing grain", "Veio que inverte", "Fil qui s’inverse"), keys: ["grain:dir:board:reversing"] },
	]),
	drill(
		"grain",
		"assembly",
		T("Grain direction: assemblies", "Sentido do veio: montagens", "Sens du fil : assemblages"),
		DIR_ASSEMBLIES.map((a) => ({ key: a, label: ASSEMBLY_NAMES[a], keys: [`grain:dir:${a}`] })),
	),
];

// ---------------------------------------------------------------------------
// Lire le bout
// ---------------------------------------------------------------------------

const ZONE_NAMES: Record<(typeof SAW_ZONE_TARGETS)[number], L10n> = {
	dosse: T("Flat-sawn", "Tangencial", "Dosse"),
	faux_quartier: T("Rift-sawn", "Semirradial", "Faux quartier"),
	quartier: T("Quartersawn", "Radial", "Quartier"),
	croute: T("Slab", "Costaneira", "Croûte"),
};

const CUTS: Drill[] = [
	drill(
		"cuts",
		"cut_id",
		T("Identify the cut", "Identifique o corte", "Identifier le débit"),
		PLAYABLE_CUTS.map((c) => ({ key: c, label: cutById(c).names, keys: [`cuts:${c}`] })),
	),
	single("cuts", "angle", T("Estimate the ring angle", "Estime o ângulo dos anéis", "Estimer l’angle des cernes"), keysWith(CUTS_ITEM_KEYS, "cuts:angle")),
	drill(
		"cuts",
		"zone",
		T("Find it in the sawn log", "Ache na tora serrada", "Trouver dans la bille sciée"),
		SAW_ZONE_TARGETS.map((z) => ({ key: z, label: ZONE_NAMES[z], keys: [`cuts:zone:${z}`] })),
	),
];

// ---------------------------------------------------------------------------
// Connaître ses essences
// ---------------------------------------------------------------------------

const SPECIES_DRILLS: Drill[] = [
	drill(
		"species",
		"species",
		T("Identify the species", "Identifique a espécie", "Identifier l’essence"),
		SPECIES.map((s) => ({ key: s.id, label: s.names, keys: [`species:${s.id}`] })),
	),
	drill(
		"species",
		"key",
		T("Walk the identification key", "Siga a chave de identificação", "Suivre la clé d’identification"),
		SPECIES.map((s) => ({ key: s.id, label: s.names, keys: [`species:key:${s.id}`] })),
	),
];

// ---------------------------------------------------------------------------
// Outils manuels
// ---------------------------------------------------------------------------

const CATEGORY_ORDER = Object.keys(TOOL_CATEGORIES) as ToolCategory[];
const gameKey = (k: string) => `tools:game:${k}`;
const hasGame = (k: string) => GAMES.some((g) => g.key === k);

/** Tools sorted by category, as variants: one per category. */
function byToolCategory(kind: "name" | "job"): DrillVariant[] {
	return CATEGORY_ORDER.map((c) => ({
		key: c,
		label: TOOL_CATEGORIES[c],
		keys: TOOLS.filter((x) => x.category === c)
			.map((x) => `tools:${kind}:${x.id}`)
			.filter((k) => TOOLS_ITEM_KEYS.includes(k)),
	}));
}

/** One variant per tool that has that minigame (the bench plane first). */
function perTool(game: "assemble" | "disassemble"): DrillVariant[] {
	return GAMES.filter((g) => g.game === game).map((g) => ({ key: g.tool, label: toolById(g.tool).names, keys: [gameKey(g.key)] }));
}

function games(list: [string, L10n][]): DrillVariant[] {
	return list.filter(([k]) => hasGame(k)).map(([k, label]) => ({ key: k, label, keys: [gameKey(k)] }));
}

const TOOLS_DRILLS: Drill[] = [
	drill("tools", "name", T("Name the tool", "Nomeie a ferramenta", "Nommer l’outil"), byToolCategory("name")),
	drill("tools", "job", T("The right tool for the job", "A ferramenta certa", "Le bon outil pour la tâche"), byToolCategory("job")),
	drill(
		"tools",
		"hold",
		T("Which clamp for the task", "Qual grampo para a tarefa", "Quelle serre pour la tâche"),
		HOLD_TASKS.map((h) => ({ key: h.id, label: h.task, keys: [`tools:hold:${h.id}`] })),
	),
	drill(
		"tools",
		"part",
		T("Find the part", "Ache a peça", "Trouver la pièce"),
		TOOLS.filter((x) => x.quizParts?.length).map((x) => ({
			key: x.id,
			label: x.names,
			keys: keysWith(TOOLS_ITEM_KEYS, `tools:part:${x.id}:`),
		})),
	),
	drill("tools", "assemble", T("Put a tool back together", "Monte uma ferramenta", "Remonter un outil"), perTool("assemble")),
	drill("tools", "disassemble", T("Take a tool apart", "Desmonte uma ferramenta", "Démonter un outil"), perTool("disassemble")),
	drill(
		"tools",
		"setup",
		T("Set up the tool", "Regule a ferramenta", "Régler l’outil"),
		games([
			["plane_depth", T("Plane: depth of cut", "Plaina: profundidade", "Rabot : épaisseur de passe")],
			["plane_lateral", T("Plane: lateral adjustment", "Plaina: ajuste lateral", "Rabot : réglage latéral")],
			["chipbreaker", T("Plane: chipbreaker", "Plaina: contraferro", "Rabot : contre-fer")],
			["gauge", T("Marking gauge", "Graminho", "Trusquin")],
			["bevel", T("Sliding bevel", "Suta", "Fausse équerre")],
		]),
	),
	drill(
		"tools",
		"measure",
		T("Measure and check square", "Medir e esquadrejar", "Mesurer et vérifier l’équerre"),
		games([
			["read_rule:in", T("Read the rule (inches)", "Ler a régua (polegadas)", "Lire la règle (pouces)")],
			["read_rule:mm", T("Read the rule (mm)", "Ler a régua (mm)", "Lire la règle (mm)")],
			["square_flip", T("Is the square true?", "O esquadro está exato?", "L’équerre est-elle juste ?")],
			["square_edge", T("Is the edge square?", "O canto está em esquadro?", "Le chant est-il d’équerre ?")],
			["diagonals", T("Square a frame (diagonals)", "Esquadrejar um quadro", "Équerrer un cadre (diagonales)")],
			["divide", T("Divide a width", "Dividir uma largura", "Diviser une largeur")],
		]),
	),
	drill(
		"tools",
		"sharpen",
		T("Sharpen and flatten", "Afiar e aplainar", "Affûter et dresser"),
		games([
			["sharpen:order", T("Sharpening order", "Ordem da afiação", "Ordre de l’affûtage")],
			["sharpen:angle", T("Bevel angle on the stone", "Ângulo do bisel", "Angle du biseau sur la pierre")],
			["sharpen:burr", T("Take off the burr", "Tirar a rebarba", "Enlever le morfil")],
			["flatten:sole", T("Flatten a plane sole", "Aplainar a sola", "Dresser une semelle")],
			["flatten:back", T("Flatten a chisel back", "Aplainar as costas do formão", "Dresser le dos d’un ciseau")],
			["burnish", T("Turn a scraper hook", "Virar a rebarba do raspador", "Retourner le morfil du racloir")],
		]),
	),
	drill(
		"tools",
		"glue",
		T("Glue-ups", "Colagens", "Collages"),
		games([
			["glue_order", T("Order of a glue-up", "Ordem da colagem", "Ordre du collage")],
			["glue_panel", T("Clamp a panel", "Apertar um painel", "Serrer un panneau")],
			["glue_pressure", T("Right pressure", "Pressão certa", "Bonne pression")],
			["glue_align", T("Line up the clamp", "Alinhar o grampo", "Aligner la serre")],
		]),
	),
	drill(
		"tools",
		"use",
		T("Use the tool", "Use a ferramenta", "Utiliser l’outil"),
		games([
			["saw_line", T("Saw beside the line", "Serrar ao lado da linha", "Scier à côté du trait")],
			["plane_pressure", T("Plane without rounding", "Aplainar sem arredondar", "Raboter sans arrondir")],
		]),
	),
];

// ---------------------------------------------------------------------------
// Interprétation de plans
// ---------------------------------------------------------------------------

const PLAN_VIEW_NAMES: Record<string, L10n> = {
	face: T("Front view (elevation)", "Vista frontal (elevação)", "Vue de face (élévation)"),
	dessus: T("Top view (plan)", "Vista superior (planta)", "Vue de dessus (plan)"),
	cote_droit: T("Side view (profile)", "Vista lateral (perfil)", "Vue de côté (profil)"),
};

const LINE_NAMES: Record<string, L10n> = {
	visible: T("Visible edge", "Aresta visível", "Contour visible"),
	hidden: T("Hidden edge", "Aresta oculta", "Arête cachée"),
	axis: T("Centre line", "Linha de centro", "Ligne d’axe"),
	dimension: T("Dimension line", "Linha de cota", "Ligne de cote"),
	extension: T("Extension line", "Linha de chamada", "Ligne d’attache"),
	cutting: T("Cutting-plane line", "Linha do plano de corte", "Ligne de plan de coupe"),
};

/** One variant per key under `prefix`, named after the key's last segment. */
function planVariants(prefix: string, names: (last: string) => L10n): DrillVariant[] {
	return keysWith(PLANS_ITEM_KEYS, prefix).map((k) => {
		const last = k.slice(prefix.length);
		return { key: last, label: names(last), keys: [k] };
	});
}

const PLANS: Drill[] = [
	drill("plans", "part", T("Identify pieces on a plan", "Identifique peças no desenho", "Repérer les pièces sur un plan"), planVariants("plans:part:", (r) => ROLE_NAMES[r as PartRole] ?? same(r))),
	drill(
		"plans",
		"bom",
		T("Parts list (nomenclature)", "Lista de peças", "Nomenclature"),
		planVariants("plans:bom:", (b) =>
			b === "repere" ? T("Letter of a part", "Letra de uma peça", "Repère d’une pièce") : T("Dimensions of a part", "Medidas de uma peça", "Dimensions d’une pièce"),
		),
	),
	drill("plans", "view", T("Find the view", "Ache a vista", "Trouver la vue"), planVariants("plans:view:", (v) => PLAN_VIEW_NAMES[v] ?? same(v))),
	single("plans", "name", T("Name the framed view", "Nomeie a vista destacada", "Nommer la vue encadrée"), keysWith(PLANS_ITEM_KEYS, "plans:name")),
	single("plans", "dim", T("Read an overall dimension", "Leia uma cota total", "Lire une cote hors-tout"), keysWith(PLANS_ITEM_KEYS, "plans:dim")),
	single("plans", "section", T("Find section A–A", "Ache o corte A–A", "Trouver la coupe A–A"), keysWith(PLANS_ITEM_KEYS, "plans:section")),
	single("plans", "iso", T("Which object is it?", "Qual é o objeto?", "Quel est l’objet ?"), keysWith(PLANS_ITEM_KEYS, "plans:iso")),
	drill("plans", "line", T("Line types", "Tipos de linha", "Types de traits"), planVariants("plans:line:", (l) => LINE_NAMES[l] ?? same(l))),
];

// ---------------------------------------------------------------------------
// Calculs d'atelier
// ---------------------------------------------------------------------------

const MATH_GROUPS: { name: string; title: L10n; match: (key: string) => boolean }[] = [
	{ name: "fractions", title: T("Fractions and decimals", "Frações e decimais", "Fractions et décimales"), match: (k) => k.startsWith("frac_") || k === "dec_frac" },
	{ name: "convert", title: T("Unit conversions", "Conversões", "Conversions"), match: (k) => k === "in_mm" || k === "mm_in" || k.startsWith("ftin_") },
	{ name: "pmp", title: T("Board feet", "Pés de tábua", "Pieds mesure de planche (PMP)"), match: (k) => k.startsWith("pmp_") },
	{ name: "geometry", title: T("Perimeter, area, volume", "Perímetro, área, volume", "Périmètre, aire, volume"), match: (k) => ["perimeter", "area", "composite", "volume", "pythag", "polygon", "scale"].includes(k) },
	{ name: "layout", title: T("Fit parts in a board or sheet", "Encaixar peças na tábua", "Placer les pièces dans une planche"), match: (k) => k.startsWith("layout:") },
];

const MATH: Drill[] = [
	...MATH_GROUPS.map((g) =>
		drill(
			"math",
			g.name,
			g.title,
			MATH_GAMES.filter((x) => g.match(x.key)).map((x) => ({ key: x.key, label: x.title, keys: [`math:${x.key}`] })),
		),
	),
	drill(
		"math",
		"estimate",
		T("Cutting lists and estimates", "Listas de corte e orçamentos", "Débits et estimations"),
		MATH_GAMES.filter((x) => !MATH_GROUPS.some((g) => g.match(x.key))).map((x) => ({ key: x.key, label: x.title, keys: [`math:${x.key}`] })),
	),
];

// ---------------------------------------------------------------------------
// Lexique
// ---------------------------------------------------------------------------

const TERM_MODE_TITLES: Record<TermMode, L10n> = {
	def: T("Definition → term", "Definição → termo", "Définition → terme"),
	name: T("Picture → term", "Imagem → termo", "Image → terme"),
	meaning: T("Term → definition", "Termo → definição", "Terme → définition"),
	spell: T("Spell the term", "Soletre o termo", "Écrire le terme"),
};

const TERM_DRILLS: Drill[] = TERM_MODES.map((mode) => {
	const keys = TERMS_ITEM_KEYS.filter((k) => k.endsWith(`:${mode}`));
	const byCat = new Map<TermCategory, string[]>();
	for (const k of keys) {
		const cat = termById(k.split(":")[1])?.category ?? "other";
		byCat.set(cat, [...(byCat.get(cat) ?? []), k]);
	}
	return drill(
		"terms",
		mode,
		TERM_MODE_TITLES[mode],
		(Object.keys(CATEGORY_INFO) as TermCategory[]).map((c) => ({ key: c, label: CATEGORY_INFO[c].label, keys: byCat.get(c) ?? [] })),
	);
});

// ---------------------------------------------------------------------------
// Learn: the lessons' own exercises, one variant per unit
// ---------------------------------------------------------------------------

const isExercise = (s: Step): s is ExerciseStep => s.type === "tap" || s.type === "choice" || s.type === "predict" || s.type === "match";

function learnDrill(module: ModuleId): Drill {
	const units = UNITS.filter((u) => u.module === module).sort((a, b) => a.index - b.index);
	return drill(
		module,
		"learn",
		T("Lesson exercises", "Exercícios das lições", "Exercices des leçons"),
		units.map((u) => ({
			key: String(u.index),
			label: u.title,
			steps: COURSE.filter((l) => l.module === module && l.unit === u.index).flatMap((l) => l.steps.filter(isExercise)),
		})),
		"learn",
	);
}

// ---------------------------------------------------------------------------

export const SANDBOX_MODULES: ModuleId[] = ["grain", "tools", "cuts", "species", "math", "plans", "terms"];

const REVIEW: Record<ModuleId, Drill[]> = {
	grain: GRAIN,
	tools: TOOLS_DRILLS,
	cuts: CUTS,
	species: SPECIES_DRILLS,
	math: MATH,
	plans: PLANS,
	terms: TERM_DRILLS,
};

export const DRILLS: Drill[] = SANDBOX_MODULES.flatMap((mod) => [...REVIEW[mod], learnDrill(mod)]).filter((d) => d.variants.length > 0);

export const drillById = (id: string) => DRILLS.find((d) => d.id === id);

// ---------------------------------------------------------------------------
// Selection: a set of `drillId/variantKey`, written compactly in the URL
// (a drill with all its variants picked is written as just its id)
// ---------------------------------------------------------------------------

export type Selection = Set<string>;

export const variantId = (d: Drill, v: DrillVariant) => `${d.id}/${v.key}`;

export function encodeSelection(sel: Selection): string[] {
	const out: string[] = [];
	for (const d of DRILLS) {
		const ids = d.variants.map((v) => variantId(d, v)).filter((id) => sel.has(id));
		if (ids.length === d.variants.length) out.push(d.id);
		else out.push(...ids);
	}
	return out;
}

export function decodeSelection(tokens: string[]): Selection {
	const sel: Selection = new Set();
	for (const tok of tokens) {
		const d = drillById(tok);
		if (d) for (const v of d.variants) sel.add(variantId(d, v));
		else {
			const [id, key] = tok.split("/");
			const dd = drillById(id);
			if (dd?.variants.some((v) => v.key === key)) sel.add(tok);
		}
	}
	return sel;
}

export interface Pick {
	drill: Drill;
	variant: DrillVariant;
}

export function picksOf(sel: Selection): Pick[] {
	return DRILLS.flatMap((d) => d.variants.filter((v) => sel.has(variantId(d, v))).map((v) => ({ drill: d, variant: v })));
}

// ---------------------------------------------------------------------------
// Learn exercises, reshuffled: options in a new order, and matching pairs turned into a
// « tap this one » question about a random pair half of the time
// ---------------------------------------------------------------------------

const TAP_WORD = T("Tap:", "Toque:", "Touche :");

export function reshuffle(step: ExerciseStep, rng: Rng): ExerciseStep {
	if (step.type === "choice" || step.type === "predict") {
		const order = rng.shuffle(step.options.map((_, i) => i));
		return { ...step, options: order.map((i) => step.options[i]), answer: order.indexOf(step.answer) };
	}
	if (step.type === "match") {
		if (step.pairs.length > 1 && rng.chance(0.5)) {
			const p = rng.pick(step.pairs);
			return {
				type: "tap",
				scene: step.scene,
				target: p.part,
				prompt: { en: `${TAP_WORD.en} **${p.label.en}**`, pt: `${TAP_WORD.pt} **${p.label.pt}**`, fr: `${TAP_WORD.fr} **${p.label.fr}**` },
				explain: { en: `**${p.label.en}**`, pt: `**${p.label.pt}**`, fr: `**${p.label.fr}**` },
			};
		}
		return { ...step, pairs: rng.shuffle(step.pairs) };
	}
	return step;
}
