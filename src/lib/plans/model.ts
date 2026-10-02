/**
 * Furniture model for technical drawings: a piece of furniture is a list of axis-aligned boxes (mm).
 * Axes: x = width (left → right), y = height (up), z = depth (back → front, front face = +z).
 */
import { speciesById } from "#/lib/games/common";
import { repereLetter, snapInch, type Units } from "./conventions";
import type { DataLang, L10n } from "#/lib/i18n";
import type { Rng } from "#/lib/rng";

export type PartRole =
	| "montant"
	| "traverse"
	| "pied"
	| "ceinture"
	| "plateau"
	| "dessus"
	| "fond"
	| "cote"
	| "tablette"
	| "dos"
	| "porte"
	| "panneau"
	| "plinthe"
	| "entretoise"
	| "facade"
	| "tiroir_cote"
	| "tiroir_dos"
	| "tiroir_fond";

export type FurnitureKind =
	| "table"
	| "cabinet"
	| "bookshelf"
	| "bench"
	| "frame_door"
	| "nightstand"
	| "stool";

export type Qualifier =
	| "haut"
	| "bas"
	| "gauche"
	| "droit"
	| "avant"
	| "arriere"
	| "intermediaire";

export type Axis3 = "x" | "y" | "z";
export type V3 = [number, number, number];

export interface Part {
	id: string;
	repere: number;
	/** circled letter shown on drawings and in the legend ('A' + repere − 1); identical parts share it */
	letter: string;
	role: PartRole;
	/** mm; x = width left→right, y = height up, z = depth, front face = +z */
	min: V3;
	max: V3;
	grain: Axis3;
	/** species id from src/data/species.ts, or a panel: 'plywood' | 'particleboard' | 'mdf' */
	material: string;
	qualifier?: Qualifier;
}

export interface Furniture {
	id: string;
	kind: FurnitureKind;
	parts: Part[];
	/** overall [width x, height y, depth z] in mm */
	size: V3;
	species: string;
	/** preferred display units (imperial furniture is generated on a 1/8" grid) */
	units?: Units;
}

export const AXIS_INDEX: Record<Axis3, 0 | 1 | 2> = { x: 0, y: 1, z: 2 };

// ---------------------------------------------------------------------------
// Names
// ---------------------------------------------------------------------------

type Gender = "m" | "f";

export const ROLE_NAMES: Record<PartRole, L10n> = {
	montant: { fr: "Montant", en: "Stile", pt: "Montante" },
	traverse: { fr: "Traverse", en: "Rail", pt: "Travessa" },
	pied: { fr: "Pied", en: "Leg", pt: "Pé" },
	ceinture: { fr: "Ceinture", en: "Apron", pt: "Saia" },
	plateau: { fr: "Plateau", en: "Tabletop", pt: "Tampo" },
	dessus: { fr: "Dessus", en: "Top", pt: "Tampo superior" },
	fond: { fr: "Fond", en: "Bottom", pt: "Base" },
	cote: { fr: "Côté", en: "Side", pt: "Lateral" },
	tablette: { fr: "Tablette", en: "Shelf", pt: "Prateleira" },
	dos: { fr: "Dos", en: "Back", pt: "Fundo" },
	porte: { fr: "Porte", en: "Door", pt: "Porta" },
	panneau: { fr: "Panneau", en: "Panel", pt: "Almofada" },
	plinthe: { fr: "Plinthe", en: "Toe kick", pt: "Rodapé" },
	entretoise: { fr: "Entretoise", en: "Stretcher", pt: "Travessa inferior" },
	facade: {
		fr: "Façade de tiroir",
		en: "Drawer front",
		pt: "Frente de gaveta",
	},
	tiroir_cote: {
		fr: "Côté de tiroir",
		en: "Drawer side",
		pt: "Lateral de gaveta",
	},
	tiroir_dos: {
		fr: "Dos de tiroir",
		en: "Drawer back",
		pt: "Traseira de gaveta",
	},
	tiroir_fond: {
		fr: "Fond de tiroir",
		en: "Drawer bottom",
		pt: "Fundo de gaveta",
	},
};

const GENDER: Record<PartRole, { fr: Gender; pt: Gender }> = {
	montant: { fr: "m", pt: "m" },
	traverse: { fr: "f", pt: "f" },
	pied: { fr: "m", pt: "m" },
	ceinture: { fr: "f", pt: "f" },
	plateau: { fr: "m", pt: "m" },
	dessus: { fr: "m", pt: "m" },
	fond: { fr: "m", pt: "f" },
	cote: { fr: "m", pt: "f" },
	tablette: { fr: "f", pt: "f" },
	dos: { fr: "m", pt: "m" },
	porte: { fr: "f", pt: "f" },
	panneau: { fr: "m", pt: "f" },
	plinthe: { fr: "f", pt: "m" },
	entretoise: { fr: "f", pt: "f" },
	facade: { fr: "f", pt: "f" },
	tiroir_cote: { fr: "m", pt: "f" },
	tiroir_dos: { fr: "m", pt: "f" },
	tiroir_fond: { fr: "m", pt: "m" },
};

export const KIND_NAMES: Record<FurnitureKind, L10n> = {
	table: { fr: "Table", en: "Table", pt: "Mesa" },
	cabinet: { fr: "Armoire basse", en: "Base cabinet", pt: "Armário baixo" },
	bookshelf: { fr: "Bibliothèque", en: "Bookcase", pt: "Estante" },
	bench: { fr: "Banc", en: "Bench", pt: "Banco" },
	frame_door: {
		fr: "Porte à cadre et panneau",
		en: "Frame-and-panel door",
		pt: "Porta de quadro e almofada",
	},
	nightstand: { fr: "Table de chevet", en: "Nightstand", pt: "Criado-mudo" },
	stool: { fr: "Tabouret", en: "Stool", pt: "Banqueta" },
};

export const QUALIFIER_NAMES: Record<
	Qualifier,
	{ fr: [string, string]; pt: [string, string]; en: string }
> = {
	haut: { fr: ["du haut", "du haut"], pt: ["superior", "superior"], en: "Top" },
	bas: { fr: ["du bas", "du bas"], pt: ["inferior", "inferior"], en: "Bottom" },
	gauche: {
		fr: ["gauche", "gauche"],
		pt: ["esquerdo", "esquerda"],
		en: "Left",
	},
	droit: { fr: ["droit", "droite"], pt: ["direito", "direita"], en: "Right" },
	avant: {
		fr: ["avant", "avant"],
		pt: ["dianteiro", "dianteira"],
		en: "Front",
	},
	arriere: {
		fr: ["arrière", "arrière"],
		pt: ["traseiro", "traseira"],
		en: "Back",
	},
	intermediaire: {
		fr: ["intermédiaire", "intermédiaire"],
		pt: ["intermediário", "intermediária"],
		en: "Middle",
	},
};

export const PANEL_MATERIALS = ["plywood", "particleboard", "mdf"] as const;
export type PanelMaterial = (typeof PANEL_MATERIALS)[number];

export function isPanel(material: string): material is PanelMaterial {
	return (PANEL_MATERIALS as readonly string[]).includes(material);
}

export const MATERIAL_NAMES: Record<PanelMaterial, L10n> = {
	plywood: { fr: "Contreplaqué", en: "Plywood", pt: "Compensado" },
	particleboard: {
		fr: "Aggloméré de particules (mélamine)",
		en: "Particleboard (melamine)",
		pt: "Aglomerado (melamínico)",
	},
	mdf: { fr: "Aggloméré de fibres (MDF)", en: "Fibreboard (MDF)", pt: "MDF" },
};

/** Plural designations used in the cutting list when qty > 1. */
export const ROLE_PLURALS: Record<PartRole, L10n> = {
	montant: { fr: "Montants", en: "Stiles", pt: "Montantes" },
	traverse: { fr: "Traverses", en: "Rails", pt: "Travessas" },
	pied: { fr: "Pieds", en: "Legs", pt: "Pés" },
	ceinture: { fr: "Ceintures", en: "Aprons", pt: "Saias" },
	plateau: { fr: "Plateaux", en: "Tabletops", pt: "Tampos" },
	dessus: { fr: "Dessus", en: "Tops", pt: "Tampos superiores" },
	fond: { fr: "Fonds", en: "Bottoms", pt: "Bases" },
	cote: { fr: "Côtés", en: "Sides", pt: "Laterais" },
	tablette: { fr: "Tablettes", en: "Shelves", pt: "Prateleiras" },
	dos: { fr: "Dos", en: "Backs", pt: "Fundos" },
	porte: { fr: "Portes", en: "Doors", pt: "Portas" },
	panneau: { fr: "Panneaux", en: "Panels", pt: "Almofadas" },
	plinthe: { fr: "Plinthes", en: "Toe kicks", pt: "Rodapés" },
	entretoise: {
		fr: "Entretoises",
		en: "Stretchers",
		pt: "Travessas inferiores",
	},
	facade: {
		fr: "Façades de tiroir",
		en: "Drawer fronts",
		pt: "Frentes de gaveta",
	},
	tiroir_cote: {
		fr: "Côtés de tiroir",
		en: "Drawer sides",
		pt: "Laterais de gaveta",
	},
	tiroir_dos: {
		fr: "Dos de tiroir",
		en: "Drawer backs",
		pt: "Traseiras de gaveta",
	},
	tiroir_fond: {
		fr: "Fonds de tiroir",
		en: "Drawer bottoms",
		pt: "Fundos de gaveta",
	},
};

export function materialName(id: string, lang: DataLang) {
	return isPanel(id) ? MATERIAL_NAMES[id][lang] : speciesById(id).names[lang];
}

export function roleName(role: PartRole, lang: DataLang) {
	return ROLE_NAMES[role][lang];
}

/** « Traverse du haut », « Montant gauche », "Top rail", "Travessa superior"… */
export function partLabel(
	p: Pick<Part, "role" | "qualifier">,
	lang: DataLang,
): string {
	const base = ROLE_NAMES[p.role][lang];
	if (!p.qualifier) return base;
	const q = QUALIFIER_NAMES[p.qualifier];
	if (lang === "en") {
		// "Drawer side" + Left → "Left drawer side"
		return `${q.en} ${base.charAt(0).toLowerCase()}${base.slice(1)}`;
	}
	const g = GENDER[p.role][lang] === "f" ? 1 : 0;
	return `${base} ${q[lang][g]}`;
}

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------

export function partSize(p: Part): V3 {
	return [p.max[0] - p.min[0], p.max[1] - p.min[1], p.max[2] - p.min[2]];
}

export function partCenter(p: Part): V3 {
	return [
		(p.min[0] + p.max[0]) / 2,
		(p.min[1] + p.max[1]) / 2,
		(p.min[2] + p.max[2]) / 2,
	];
}

/** Épaisseur × Largeur × Longueur, length always along the grain. */
export function partDims(p: Part): {
	thickness: number;
	width: number;
	length: number;
} {
	const s = partSize(p);
	const gi = AXIS_INDEX[p.grain];
	const length = s[gi];
	const others = s.filter((_, i) => i !== gi).sort((a, b) => a - b);
	return { thickness: others[0], width: others[1], length };
}

function bounds(parts: Part[]) {
	const min: V3 = [Infinity, Infinity, Infinity];
	const max: V3 = [-Infinity, -Infinity, -Infinity];
	for (const p of parts)
		for (let i = 0; i < 3; i++) {
			min[i] = Math.min(min[i], p.min[i]);
			max[i] = Math.max(max[i], p.max[i]);
		}
	return { min, max };
}

// ---------------------------------------------------------------------------
// Generator
// ---------------------------------------------------------------------------

export const FURNITURE_KINDS: FurnitureKind[] = [
	"table",
	"cabinet",
	"bookshelf",
	"bench",
	"frame_door",
	"nightstand",
	"stool",
];

/** Hardwoods commonly used in Québec shops (ids from src/data/species.ts). */
export const FURNITURE_SPECIES = [
	"red_oak",
	"white_oak",
	"sugar_maple",
	"yellow_birch",
	"black_cherry",
	"black_walnut",
	"white_ash",
	"white_pine",
];

type Draft = Omit<Part, "id" | "repere" | "letter">;

/** set while generating imperial furniture: base parameters snap to an inch grid */
let IMPERIAL = false;
const r5 = (v: number) => (IMPERIAL ? snapInch(v, 4) : Math.round(v / 5) * 5);
const r10 = (v: number) =>
	IMPERIAL ? snapInch(v, 2) : Math.round(v / 10) * 10;
/** snap a stock size (thickness, leg section…) to 1/8" in imperial mode */
const q = (v: number) => (IMPERIAL ? snapInch(v, 8) : v);
const pk = (rng: Rng, arr: readonly number[]) => q(rng.pick(arr));

function mk(
	role: PartRole,
	min: V3,
	max: V3,
	grain: Axis3,
	material: string,
	qualifier?: Qualifier,
): Draft {
	return { role, min, max, grain, material, qualifier };
}

function table(rng: Rng, sp: string): Draft[] {
	const W = r10(rng.range(800, 1200));
	const D = r10(rng.range(500, Math.min(750, W - 150)));
	const H = r5(rng.range(700, 760));
	const T = pk(rng, [19, 22, 25, 28]);
	const L = pk(rng, [38, 41, 44, 48, 50]);
	const o = r5(rng.range(20, 40));
	const ah = r5(rng.range(80, 110));
	const at = pk(rng, [19, 20, 22]);
	const s = pk(rng, [3, 5, 6]);
	const yTop = H - T;
	const out: Draft[] = [mk("plateau", [0, yTop, 0], [W, H, D], "x", sp)];
	const legX = [
		[o, o + L],
		[W - o - L, W - o],
	];
	const legZ = [
		[D - o - L, D - o],
		[o, o + L],
	];
	for (const [z0, z1] of legZ)
		for (const [x0, x1] of legX)
			out.push(mk("pied", [x0, 0, z0], [x1, yTop, z1], "y", sp));
	out.push(
		mk(
			"ceinture",
			[o + L, yTop - ah, D - o - s - at],
			[W - o - L, yTop, D - o - s],
			"x",
			sp,
			"avant",
		),
	);
	out.push(
		mk(
			"ceinture",
			[o + L, yTop - ah, o + s],
			[W - o - L, yTop, o + s + at],
			"x",
			sp,
			"arriere",
		),
	);
	out.push(
		mk(
			"ceinture",
			[o + s, yTop - ah, o + L],
			[o + s + at, yTop, D - o - L],
			"z",
			sp,
			"gauche",
		),
	);
	out.push(
		mk(
			"ceinture",
			[W - o - s - at, yTop - ah, o + L],
			[W - o - s, yTop, D - o - L],
			"z",
			sp,
			"droit",
		),
	);
	return out;
}

function stool(rng: Rng, sp: string): Draft[] {
	const S = r10(rng.range(300, 380));
	const H = r10(rng.range(450, 650));
	const T = pk(rng, [25, 28, 32]);
	const L = pk(rng, [35, 38, 41, 44]);
	const o = r5(rng.range(10, 25));
	const ah = r5(rng.range(55, 75));
	const at = 19;
	const s = pk(rng, [3, 5]);
	const yTop = H - T;
	const out: Draft[] = [mk("plateau", [0, yTop, 0], [S, H, S], "x", sp)];
	for (const [z0, z1] of [
		[S - o - L, S - o],
		[o, o + L],
	])
		for (const [x0, x1] of [
			[o, o + L],
			[S - o - L, S - o],
		])
			out.push(mk("pied", [x0, 0, z0], [x1, yTop, z1], "y", sp));
	out.push(
		mk(
			"ceinture",
			[o + L, yTop - ah, S - o - s - at],
			[S - o - L, yTop, S - o - s],
			"x",
			sp,
			"avant",
		),
	);
	out.push(
		mk(
			"ceinture",
			[o + L, yTop - ah, o + s],
			[S - o - L, yTop, o + s + at],
			"x",
			sp,
			"arriere",
		),
	);
	out.push(
		mk(
			"ceinture",
			[o + s, yTop - ah, o + L],
			[o + s + at, yTop, S - o - L],
			"z",
			sp,
			"gauche",
		),
	);
	out.push(
		mk(
			"ceinture",
			[S - o - s - at, yTop - ah, o + L],
			[S - o - s, yTop, S - o - L],
			"z",
			sp,
			"droit",
		),
	);
	// stretchers: front/back lower than the sides so the tenons don't meet in the leg
	const st = 22;
	const sh = pk(rng, [28, 32, 35]);
	const y1 = r5(rng.range(140, 200));
	const y2 = y1 + sh + r5(rng.range(30, 50));
	const cz = (a: number) => [a + (L - st) / 2, a + (L + st) / 2];
	const [fz0, fz1] = cz(S - o - L);
	const [bz0, bz1] = cz(o);
	out.push(
		mk(
			"entretoise",
			[o + L, y1, fz0],
			[S - o - L, y1 + sh, fz1],
			"x",
			sp,
			"avant",
		),
	);
	out.push(
		mk(
			"entretoise",
			[o + L, y1, bz0],
			[S - o - L, y1 + sh, bz1],
			"x",
			sp,
			"arriere",
		),
	);
	const [lx0, lx1] = cz(o);
	const [rx0, rx1] = cz(S - o - L);
	out.push(
		mk(
			"entretoise",
			[lx0, y2, o + L],
			[lx1, y2 + sh, S - o - L],
			"z",
			sp,
			"gauche",
		),
	);
	out.push(
		mk(
			"entretoise",
			[rx0, y2, o + L],
			[rx1, y2 + sh, S - o - L],
			"z",
			sp,
			"droit",
		),
	);
	return out;
}

function bench(rng: Rng, sp: string): Draft[] {
	const W = r10(rng.range(900, 1500));
	const D = r10(rng.range(280, 380));
	const H = r5(rng.range(430, 460));
	const T = pk(rng, [28, 32, 38]);
	const L = pk(rng, [45, 50, 57]);
	const ox = r5(rng.range(40, 80));
	const oz = r5(rng.range(10, 25));
	const ah = r5(rng.range(70, 90));
	const at = 22;
	const s = 5;
	const yTop = H - T;
	const out: Draft[] = [mk("plateau", [0, yTop, 0], [W, H, D], "x", sp)];
	for (const [z0, z1] of [
		[D - oz - L, D - oz],
		[oz, oz + L],
	])
		for (const [x0, x1] of [
			[ox, ox + L],
			[W - ox - L, W - ox],
		])
			out.push(mk("pied", [x0, 0, z0], [x1, yTop, z1], "y", sp));
	out.push(
		mk(
			"ceinture",
			[ox + L, yTop - ah, D - oz - s - at],
			[W - ox - L, yTop, D - oz - s],
			"x",
			sp,
			"avant",
		),
	);
	out.push(
		mk(
			"ceinture",
			[ox + L, yTop - ah, oz + s],
			[W - ox - L, yTop, oz + s + at],
			"x",
			sp,
			"arriere",
		),
	);
	out.push(
		mk(
			"ceinture",
			[ox + s, yTop - ah, oz + L],
			[ox + s + at, yTop, D - oz - L],
			"z",
			sp,
			"gauche",
		),
	);
	out.push(
		mk(
			"ceinture",
			[W - ox - s - at, yTop - ah, oz + L],
			[W - ox - s, yTop, D - oz - L],
			"z",
			sp,
			"droit",
		),
	);
	// low side rails + long stretcher between them
	const th = pk(rng, [50, 60, 70]);
	const tt = 28;
	const y0 = r5(rng.range(90, 140));
	const cx = (a: number) => [a + (L - tt) / 2, a + (L + tt) / 2];
	const [lx0, lx1] = cx(ox);
	const [rx0, rx1] = cx(W - ox - L);
	out.push(
		mk(
			"traverse",
			[lx0, y0, oz + L],
			[lx1, y0 + th, D - oz - L],
			"z",
			sp,
			"gauche",
		),
	);
	out.push(
		mk(
			"traverse",
			[rx0, y0, oz + L],
			[rx1, y0 + th, D - oz - L],
			"z",
			sp,
			"droit",
		),
	);
	const et = 28;
	const eh = th - 10;
	out.push(
		mk(
			"entretoise",
			[lx1, y0 + 5, D / 2 - et / 2],
			[rx0, y0 + 5 + eh, D / 2 + et / 2],
			"x",
			sp,
		),
	);
	return out;
}

function caseBase(
	rng: Rng,
	sp: string,
	W: number,
	H: number,
	D: number,
	T: number,
	caseMat: string,
) {
	const backMat = rng.chance(0.3) ? "mdf" : "plywood";
	const ph = r5(rng.range(75, 100));
	const recess = pk(rng, [0, 0, 20, 40]);
	const dosT = 6;
	const out: Draft[] = [
		mk("cote", [0, 0, 0], [T, H, D], "y", caseMat, "gauche"),
		mk("cote", [W - T, 0, 0], [W, H, D], "y", caseMat, "droit"),
		mk("dessus", [T, H - T, dosT], [W - T, H, D], "x", caseMat),
		mk("fond", [T, ph, dosT], [W - T, ph + T, D], "x", caseMat),
		mk("plinthe", [T, 0, D - recess - T], [W - T, ph, D - recess], "x", sp),
		mk("dos", [T, ph, 0], [W - T, H, dosT], "y", backMat),
	];
	return { out, ph, dosT };
}

function cabinet(rng: Rng, sp: string): Draft[] {
	const W = r10(rng.range(450, 900));
	const H = r10(rng.range(720, 900));
	const D = r10(rng.range(300, 450));
	const panel = rng.pick(["plywood", "particleboard", sp, sp] as const);
	const T = panel === "plywood" ? 18 : panel === "particleboard" ? 16 : 19;
	const caseMat = panel;
	const { out, ph, dosT } = caseBase(rng, sp, W, H, D, T, caseMat);
	const ty = r5((ph + T + H - T) / 2 - T / 2);
	out.push(
		mk(
			"tablette",
			[T, ty, dosT],
			[W - T, ty + T, D - 20],
			"x",
			caseMat,
			"intermediaire",
		),
	);
	const g = 2;
	const dt = 19;
	if (W < 600)
		out.push(mk("porte", [g, ph + g, D], [W - g, H - g, D + dt], "y", sp));
	else {
		out.push(
			mk(
				"porte",
				[g, ph + g, D],
				[W / 2 - g / 2, H - g, D + dt],
				"y",
				sp,
				"gauche",
			),
		);
		out.push(
			mk(
				"porte",
				[W / 2 + g / 2, ph + g, D],
				[W - g, H - g, D + dt],
				"y",
				sp,
				"droit",
			),
		);
	}
	return out;
}

function bookshelf(rng: Rng, sp: string): Draft[] {
	const W = r10(rng.range(600, 1000));
	const H = r10(rng.range(900, 1900));
	const D = r10(rng.range(250, 350));
	const T = pk(rng, [19, 22]);
	const { out, ph, dosT } = caseBase(rng, sp, W, H, D, T, sp);
	const inner0 = ph + T;
	const inner1 = H - T;
	const n = Math.max(1, Math.round((inner1 - inner0) / 330) - 1);
	// even spacing between shelves (snapped so every opening measures the same)
	const pitch = IMPERIAL
		? q((inner1 - inner0 - n * T) / (n + 1))
		: Math.round((inner1 - inner0 - n * T) / (n + 1));
	for (let i = 0; i < n; i++) {
		const y = inner0 + pitch * (i + 1) + T * i;
		out.push(mk("tablette", [T, y, dosT], [W - T, y + T, D - 10], "x", sp));
	}
	return out;
}

function frameDoor(rng: Rng, sp: string): Draft[] {
	const H = r10(rng.range(500, 900));
	const W = r10(rng.range(300, 500));
	const T = pk(rng, [19, 22]);
	const sw = r5(rng.range(50, 70));
	const rw = r5(rng.range(50, 70));
	const bw = Math.max(rw, r5(rng.range(55, 90)));
	const groove = 10;
	const ply = rng.chance(0.4);
	const pt = ply ? 6 : pk(rng, [12, 14]);
	const pz0 = (T - pt) / 2;
	const mat = ply ? "plywood" : sp;
	const out: Draft[] = [
		mk("montant", [0, 0, 0], [sw, H, T], "y", sp, "gauche"),
		mk("montant", [W - sw, 0, 0], [W, H, T], "y", sp, "droit"),
		mk("traverse", [sw, H - rw, 0], [W - sw, H, T], "x", sp, "haut"),
		mk("traverse", [sw, 0, 0], [W - sw, bw, T], "x", sp, "bas"),
	];
	if (H > 700 && rng.chance(0.6)) {
		const mw = rw;
		const my = r5(H / 2 - mw / 2);
		out.push(
			mk(
				"traverse",
				[sw, my, 0],
				[W - sw, my + mw, T],
				"x",
				sp,
				"intermediaire",
			),
		);
		out.push(
			mk(
				"panneau",
				[sw - groove, bw - groove, pz0],
				[W - sw + groove, my + groove, pz0 + pt],
				"y",
				mat,
				"bas",
			),
		);
		out.push(
			mk(
				"panneau",
				[sw - groove, my + mw - groove, pz0],
				[W - sw + groove, H - rw + groove, pz0 + pt],
				"y",
				mat,
				"haut",
			),
		);
	} else
		out.push(
			mk(
				"panneau",
				[sw - groove, bw - groove, pz0],
				[W - sw + groove, H - rw + groove, pz0 + pt],
				"y",
				mat,
			),
		);
	return out;
}

function nightstand(rng: Rng, sp: string): Draft[] {
	const W = r10(rng.range(400, 520));
	const D = r10(rng.range(350, 420));
	const H = r10(rng.range(550, 650));
	const T = pk(rng, [19, 22]);
	const L = pk(rng, [32, 35, 38, 41]);
	const o = r5(rng.range(10, 20));
	const pt = pk(rng, [15, 16, 19]);
	const s = 4;
	const yTop = H - T;
	const panelH = r10((yTop - 150) * rng.range(0.55, 0.7));
	const yb = yTop - panelH;
	const out: Draft[] = [mk("dessus", [0, yTop, 0], [W, H, D], "x", sp)];
	for (const [z0, z1] of [
		[D - o - L, D - o],
		[o, o + L],
	])
		for (const [x0, x1] of [
			[o, o + L],
			[W - o - L, W - o],
		])
			out.push(mk("pied", [x0, 0, z0], [x1, yTop, z1], "y", sp));
	out.push(
		mk(
			"cote",
			[o + s, yb, o + L],
			[o + s + pt, yTop, D - o - L],
			"y",
			sp,
			"gauche",
		),
	);
	out.push(
		mk(
			"cote",
			[W - o - s - pt, yb, o + L],
			[W - o - s, yTop, D - o - L],
			"y",
			sp,
			"droit",
		),
	);
	out.push(
		mk("dos", [o + L, yb, o + s], [W - o - L, yTop, o + s + pt], "x", sp),
	);
	// drawer opening under the top, rail below it
	const dh = r5(rng.range(110, 150));
	const yo = yTop - dh;
	const rh = pk(rng, [22, 25, 30]);
	const rt = 19;
	out.push(
		mk(
			"traverse",
			[o + L, yo - rh, D - o - rt],
			[W - o - L, yo, D - o],
			"x",
			sp,
		),
	);
	// low shelf
	const ts = r5(rng.range(90, 140));
	out.push(
		mk("tablette", [o + L, ts, o], [W - o - L, ts + T, D - o], "x", sp, "bas"),
	);
	// drawer
	const zf0 = D - o - 19;
	out.push(
		mk(
			"facade",
			[o + L + 2, yo + 2, zf0],
			[W - o - L - 2, yTop - 2, D - o],
			"x",
			sp,
		),
	);
	const dts = 12;
	const xl = o + L + 3;
	const xr = W - o - L - 3;
	const y0d = yo + 6;
	const sh = dh - 30;
	const dl = Math.floor((zf0 - (o + s + pt) - 10) / 10) * 10;
	const zb = zf0 - dl;
	const drawerMat = rng.chance(0.5) ? sp : "yellow_birch";
	out.push(
		mk(
			"tiroir_cote",
			[xl, y0d, zb],
			[xl + dts, y0d + sh, zf0],
			"z",
			drawerMat,
			"gauche",
		),
	);
	out.push(
		mk(
			"tiroir_cote",
			[xr - dts, y0d, zb],
			[xr, y0d + sh, zf0],
			"z",
			drawerMat,
			"droit",
		),
	);
	out.push(
		mk(
			"tiroir_dos",
			[xl + dts, y0d + 12, zb],
			[xr - dts, y0d + sh - 8, zb + dts],
			"x",
			drawerMat,
		),
	);
	out.push(
		mk(
			"tiroir_fond",
			[xl + dts, y0d + 6, zb + dts],
			[xr - dts, y0d + 12, zf0],
			"x",
			rng.chance(0.5) ? "plywood" : "mdf",
		),
	);
	return out;
}

const BUILDERS: Record<FurnitureKind, (rng: Rng, sp: string) => Draft[]> = {
	table,
	cabinet,
	bookshelf,
	bench,
	frame_door: frameDoor,
	nightstand,
	stool,
};

function signature(d: Draft) {
	const p = d as Part;
	const { thickness, width, length } = partDims(p);
	const f = (v: number) => Math.round(v * 1000).toString();
	return [d.role, d.material, f(thickness), f(width), f(length)].join("|");
}

/** Assign ids and repères (identical parts share a repère), then shift so the bounding box starts at 0. */
export function finalizeFurniture(
	kind: FurnitureKind,
	input: Draft[],
	species: string,
	id: string,
	units: Units = "mm",
): Furniture {
	const snap = (v: V3): V3 =>
		units === "in" ? (v.map((c) => snapInch(c)) as V3) : v;
	const drafts = input.map((d) => ({
		...d,
		min: snap(d.min),
		max: snap(d.max),
	}));
	const sigs = new Map<string, number>();
	const counters = new Map<string, number>();
	const b0 = bounds(drafts as Part[]);
	const parts: Part[] = drafts.map((d) => {
		const sig = signature(d);
		if (!sigs.has(sig)) sigs.set(sig, sigs.size + 1);
		const n = (counters.get(d.role) ?? 0) + 1;
		counters.set(d.role, n);
		const sh = (v: V3): V3 => [
			v[0] - b0.min[0],
			v[1] - b0.min[1],
			v[2] - b0.min[2],
		];
		const repere = sigs.get(sig)!;
		return {
			...d,
			min: sh(d.min),
			max: sh(d.max),
			id: `${d.role}_${n}`,
			repere,
			letter: repereLetter(repere),
		};
	});
	const b = bounds(parts);
	return {
		id,
		kind,
		parts,
		species,
		units,
		size: [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]],
	};
}

/**
 * Random but realistic furniture of the given (or a random) kind.
 * With `units: 'in'` every coordinate is snapped to a 1/8" grid so imperial dimensions read cleanly.
 */
export function generateFurniture(
	rng: Rng,
	kind?: FurnitureKind,
	opts: { units?: Units } = {},
): Furniture {
	const k = kind ?? rng.pick(FURNITURE_KINDS);
	const sp = rng.pick(FURNITURE_SPECIES);
	IMPERIAL = opts.units === "in";
	let drafts: Draft[];
	try {
		drafts = BUILDERS[k](rng, sp);
	} finally {
		IMPERIAL = false;
	}
	const id = `${k}-${Math.floor(rng() * 1e9).toString(36)}`;
	return finalizeFurniture(k, drafts, sp, id, opts.units ?? "mm");
}

export interface BomRow {
	repere: number;
	letter: string;
	role: PartRole;
	qualifier?: Qualifier;
	qty: number;
	thickness: number;
	width: number;
	length: number;
	material: string;
	partIds: string[];
	/** qualifiers of the grouped parts (e.g. ['gauche', 'droit']) */
	qualifiers: Qualifier[];
}

/** Nomenclature (bill of materials): one row per repère; Épaisseur × Largeur × Longueur (length along the grain). */
export function bom(f: Furniture): BomRow[] {
	const rows = new Map<number, BomRow>();
	for (const p of f.parts) {
		const r = rows.get(p.repere);
		if (r) {
			r.qty++;
			r.partIds.push(p.id);
			if (p.qualifier && !r.qualifiers.includes(p.qualifier))
				r.qualifiers.push(p.qualifier);
			if (r.qualifier !== p.qualifier) r.qualifier = undefined;
			continue;
		}
		rows.set(p.repere, {
			repere: p.repere,
			letter: p.letter,
			role: p.role,
			qualifier: p.qualifier,
			qty: 1,
			...partDims(p),
			material: p.material,
			partIds: [p.id],
			qualifiers: p.qualifier ? [p.qualifier] : [],
		});
	}
	return [...rows.values()].sort((a, b) => a.repere - b.repere);
}

/** Liste de débit (C2 fig. 3.31): same rows as bom(). */
export const cutList = bom;

const PAIRS: [Qualifier, Qualifier][] = [
	["gauche", "droit"],
	["avant", "arriere"],
	["haut", "bas"],
];
const AND: Record<DataLang, string> = { fr: "et", en: "and", pt: "e" };

/**
 * Description for a cutting-list row: plural role name when qty > 1 (« Ceintures avant et arrière »
 * when the group is a left/right or front/back pair), else the part label.
 */
export function rowLabel(
	r: Pick<BomRow, "role" | "qualifier" | "qty"> & { qualifiers?: Qualifier[] },
	lang: DataLang,
) {
	if (r.qty <= 1) return partLabel(r, lang);
	const plural = ROLE_PLURALS[r.role][lang];
	const qs = r.qualifiers ?? [];
	const pair = PAIRS.find(
		([a, b]) => qs.length === 2 && qs.includes(a) && qs.includes(b),
	);
	if (!pair) return plural;
	if (lang === "en") {
		const [a, b] = pair.map((q) => QUALIFIER_NAMES[q].en);
		return `${a} and ${b.toLowerCase()} ${plural.charAt(0).toLowerCase()}${plural.slice(1)}`;
	}
	const g = GENDER[r.role][lang] === "f" ? 1 : 0;
	const name = (q: Qualifier) => QUALIFIER_NAMES[q][lang][g];
	const [a, b] = pair.map(name);
	return `${plural} ${a} ${AND[lang]} ${b}`;
}

/** Does `highlight` (part id, role, or list of those) select this part? */
export function isHighlighted(
	p: Part,
	highlight?: string | readonly string[] | null,
) {
	if (highlight == null) return false;
	const hs = typeof highlight === "string" ? [highlight] : highlight;
	return (
		hs.includes(p.id) ||
		hs.includes(p.role) ||
		hs.includes(`repere:${p.repere}`) ||
		hs.includes(`letter:${p.letter}`)
	);
}
