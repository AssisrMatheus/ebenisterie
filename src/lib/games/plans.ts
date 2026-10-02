import { bom, type Furniture, type FurnitureKind, generateFurniture as genF, type Part, type PartRole } from "#/lib/plans/model";
import { getPlanUnits } from "#/lib/plans/prefs";
import type { Rng } from "#/lib/rng";

const generateFurniture = (rng: Rng, kind?: FurnitureKind) => genF(rng, kind, { units: getPlanUnits() });

export type PlanViewId = "face" | "dessus" | "cote_droit";
export type LineKind = "visible" | "hidden" | "axis" | "dimension" | "extension" | "cutting";

export interface DrawingOption {
	furniture: Furniture;
	view: PlanViewId;
}

/** "Which drawing is the top view?" — 3D model shown, pick among drawings. */
export interface PlanViewQuestion {
	kind: "plan_view";
	itemKey: string;
	furniture: Furniture;
	target: PlanViewId;
	options: DrawingOption[];
	answer: number;
}

/** A sheet with one view framed: what is it called? */
export interface PlanNameQuestion {
	kind: "plan_name";
	itemKey: string;
	furniture: Furniture;
	target: PlanViewId;
	options: PlanViewId[];
}

/** Tap the named part on a drawing. */
export interface PlanPartQuestion {
	kind: "plan_part";
	itemKey: string;
	furniture: Furniture;
	view: PlanViewId;
	role: PartRole;
	qualifier?: Part["qualifier"];
	/** accepted part ids (identical parts count) */
	accept: string[];
}

/** Read an overall dimension on the drawing. */
export interface PlanDimQuestion {
	kind: "plan_dim";
	itemKey: string;
	furniture: Furniture;
	axis: "width" | "height" | "depth";
	options: number[];
	answer: number;
}

/** Which section view matches cutting plane A–A? */
export interface PlanSectionQuestion {
	kind: "plan_section";
	itemKey: string;
	furniture: Furniture;
	plane: { axis: "x" | "z"; at: number };
	options: { furniture: Furniture; plane: { axis: "x" | "z"; at: number } }[];
	answer: number;
}

/** Nomenclature: find a part's repère, or its dimensions in the right order. */
export interface PlanBomQuestion {
	kind: "plan_bom";
	itemKey: string;
	furniture: Furniture;
	mode: "repere" | "dims";
	repere: number;
	letter: string;
	options: string[];
	answer: number;
}

/** Given the three views, pick the right object (Picross-3D-like). */
export interface PlanIsoQuestion {
	kind: "plan_iso";
	itemKey: string;
	furniture: Furniture;
	options: Furniture[];
	answer: number;
}

/** Name the highlighted line type. */
export interface PlanLineQuestion {
	kind: "plan_line";
	itemKey: string;
	line: LineKind;
	options: LineKind[];
	seed: number;
}

export type PlanQuestion =
	| PlanViewQuestion
	| PlanNameQuestion
	| PlanPartQuestion
	| PlanDimQuestion
	| PlanSectionQuestion
	| PlanBomQuestion
	| PlanIsoQuestion
	| PlanLineQuestion;

export const PLAN_KINDS: FurnitureKind[] = ["table", "cabinet", "bookshelf", "bench", "frame_door", "nightstand", "stool"];
const VIEWS: PlanViewId[] = ["face", "dessus", "cote_droit"];
const LINES: LineKind[] = ["visible", "hidden", "axis", "dimension", "extension", "cutting"];

export const PLANS_ITEM_KEYS = [
	"plans:view:face",
	"plans:view:dessus",
	"plans:view:cote_droit",
	"plans:name",
	"plans:part:montant",
	"plans:part:traverse",
	"plans:part:pied",
	"plans:part:tablette",
	"plans:dim",
	"plans:section",
	"plans:bom:repere",
	"plans:bom:dims",
	"plans:iso",
	...LINES.map((l) => `plans:line:${l}`),
];

function otherKindOf(rng: Rng, kind: FurnitureKind) {
	return rng.pick(PLAN_KINDS.filter((k) => k !== kind));
}

function genView(rng: Rng, target?: PlanViewId): PlanViewQuestion {
	const f = generateFurniture(rng);
	const t = target ?? rng.pick(VIEWS);
	const other = generateFurniture(rng, otherKindOf(rng, f.kind));
	const opts: DrawingOption[] = rng.shuffle([
		{ furniture: f, view: t },
		...VIEWS.filter((v) => v !== t).map((v) => ({ furniture: f, view: v })),
		{ furniture: other, view: t },
	]);
	return {
		kind: "plan_view",
		itemKey: `plans:view:${t}`,
		furniture: f,
		target: t,
		options: opts,
		answer: opts.findIndex((o) => o.furniture === f && o.view === t),
	};
}

function genName(rng: Rng): PlanNameQuestion {
	const f = generateFurniture(rng);
	return { kind: "plan_name", itemKey: "plans:name", furniture: f, target: rng.pick(VIEWS), options: VIEWS };
}

/** The view where a role shows best. */
const ROLE_VIEW: Partial<Record<PartRole, PlanViewId>> = {
	montant: "face",
	traverse: "face",
	pied: "face",
	tablette: "face",
	ceinture: "face",
	plateau: "dessus",
	dessus: "face",
	fond: "face",
	cote: "cote_droit",
};

function genPart(rng: Rng, role?: PartRole): PlanPartQuestion | null {
	for (let i = 0; i < 30; i++) {
		const f = generateFurniture(rng);
		const candidates = f.parts.filter((p) => (role ? p.role === role : !!ROLE_VIEW[p.role]));
		if (!candidates.length) continue;
		const target = rng.pick(candidates);
		const accept = f.parts.filter((p) => p.role === target.role && p.qualifier === target.qualifier).map((p) => p.id);
		return {
			kind: "plan_part",
			itemKey: `plans:part:${target.role}`,
			furniture: f,
			view: ROLE_VIEW[target.role] ?? "face",
			role: target.role,
			qualifier: target.qualifier,
			accept,
		};
	}
	return null;
}

function numericOptions(rng: Rng, answer: number, others: number[]) {
	const set = new Set<number>([answer, ...others.filter((o) => o !== answer)]);
	while (set.size < 4) set.add(Math.round((answer * rng.range(0.6, 1.4)) / 5) * 5);
	return rng.shuffle([...set].slice(0, 4));
}

function genDim(rng: Rng): PlanDimQuestion {
	const f = generateFurniture(rng);
	const axis = rng.pick(["width", "height", "depth"] as const);
	const [w, h, d] = f.size.map((v) => Math.round(v));
	const answer = axis === "width" ? w : axis === "height" ? h : d;
	return { kind: "plan_dim", itemKey: "plans:dim", furniture: f, axis, answer, options: numericOptions(rng, answer, [w, h, d]) };
}

function genSection(rng: Rng): PlanSectionQuestion {
	const f = generateFurniture(rng, rng.pick(["cabinet", "bookshelf", "nightstand", "table"] as FurnitureKind[]));
	const axis = rng.pick(["x", "z"] as const);
	const idx = axis === "x" ? 0 : 2;
	const at = f.size[idx] * rng.range(0.35, 0.65) - (axis === "x" ? 0 : 0);
	const plane = { axis, at };
	const otherAxis = axis === "x" ? "z" : "x";
	const other = generateFurniture(rng, otherKindOf(rng, f.kind));
	const opts = rng.shuffle([
		{ furniture: f, plane },
		{ furniture: f, plane: { axis: otherAxis as "x" | "z", at: f.size[otherAxis === "x" ? 0 : 2] * 0.5 } },
		{ furniture: other, plane: { axis, at: other.size[idx] * 0.5 } },
	]);
	return { kind: "plan_section", itemKey: "plans:section", furniture: f, plane, options: opts, answer: opts.findIndex((o) => o.furniture === f && o.plane === plane) };
}

function genBom(rng: Rng, mode?: "repere" | "dims"): PlanBomQuestion {
	const f = generateFurniture(rng);
	const rows = bom(f);
	const row = rng.pick(rows);
	const md = mode ?? rng.pick(["repere", "dims"] as const);
	if (md === "repere") {
		const others = rng.shuffle(rows.map((r) => r.letter)).filter((n) => n !== row.letter).slice(0, 3);
		const options = rng.shuffle([row.letter, ...others]);
		return {
			kind: "plan_bom",
			itemKey: "plans:bom:repere",
			furniture: f,
			mode: "repere",
			repere: row.repere,
			letter: row.letter,
			options,
			answer: options.indexOf(row.letter),
		};
	}
	// options are dimension triplets in mm, formatted by the view in the player's units
	const e = row.thickness;
	const l = row.width;
	const L = row.length;
	const right = [e, l, L].join("|");
	const options = rng.shuffle([right, [l, e, L].join("|"), [L, l, e].join("|"), [e, L, l].join("|")]);
	return {
		kind: "plan_bom",
		itemKey: "plans:bom:dims",
		furniture: f,
		mode: "dims",
		repere: row.repere,
		letter: row.letter,
		options,
		answer: options.indexOf(right),
	};
}

function genIso(rng: Rng): PlanIsoQuestion {
	const f = generateFurniture(rng);
	const opts = rng.shuffle([f, generateFurniture(rng, f.kind), generateFurniture(rng, otherKindOf(rng, f.kind))]);
	return { kind: "plan_iso", itemKey: "plans:iso", furniture: f, options: opts, answer: opts.indexOf(f) };
}

function genLine(rng: Rng, line?: LineKind): PlanLineQuestion {
	const l = line ?? rng.pick(LINES);
	const options = rng.shuffle([l, ...rng.shuffle(LINES.filter((x) => x !== l)).slice(0, 3)]);
	return { kind: "plan_line", itemKey: `plans:line:${l}`, line: l, options, seed: rng.int(1, 9999) };
}

export function generatePlanQuestion(rng: Rng, itemKey?: string): PlanQuestion {
	const [, a, b] = itemKey?.split(":") ?? [];
	switch (a) {
		case "view":
			return genView(rng, b as PlanViewId);
		case "name":
			return genName(rng);
		case "part":
			return genPart(rng, b as PartRole) ?? genPart(rng) ?? genName(rng);
		case "dim":
			return genDim(rng);
		case "section":
			return genSection(rng);
		case "bom":
			return genBom(rng, b as "repere" | "dims");
		case "iso":
			return genIso(rng);
		case "line":
			return genLine(rng, b as LineKind);
	}
	const r = rng();
	if (r < 0.15) return genView(rng);
	if (r < 0.25) return genName(rng);
	if (r < 0.42) return genPart(rng) ?? genView(rng);
	if (r < 0.52) return genDim(rng);
	if (r < 0.62) return genSection(rng);
	if (r < 0.77) return genBom(rng);
	if (r < 0.87) return genIso(rng);
	return genLine(rng);
}
