/**
 * « Calculs d'atelier » numeric problems (C3 « Relevé de mesures et calculs »): fractions of an inch,
 * conversions, PMP, perimeter / area / volume. Each problem is generated from a seed and answered
 * on a keypad (fractions like "5 3/8" or decimals like "12,5").
 */
import type { L10n } from "#/lib/i18n";
import { createRng, type Rng } from "#/lib/rng";

export type MathGameId =
	| "frac_simplify"
	| "frac_add"
	| "frac_sub"
	| "frac_half"
	| "frac_dec"
	| "dec_frac"
	| "in_mm"
	| "mm_in"
	| "pmp_one"
	| "pmp_many"
	| "pmp_feet"
	| "perimeter"
	| "area"
	| "volume"
	| "ftin_in"
	| "ftin_decft"
	| "taxes"
	| "rule3"
	| "pythag"
	| "polygon"
	| "scale"
	| "pmp_waste"
	| "pmp_cost"
	| "panel_boards"
	| "sheets"
	| "debit_thick"
	| "debit_rough"
	| "debit_total"
	| "layout"
	| "composite"
	| "debit";

export interface MathQuestion {
	kind: "math_game";
	itemKey: string;
	game: MathGameId;
	seed: number;
	variant?: string;
	/** kept for the shared minigame props */
	tool: string;
	target?: number;
}

export const isMathQuestion = (q: { kind: string }): q is MathQuestion =>
	q.kind === "math_game";

const T = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });

export type Figure =
	| { type: "card"; lines: string[] }
	| { type: "rule"; a: number; b: number; op: "+" | "-" | "half" }
	| {
			type: "board";
			t: number;
			w: number;
			l: number;
			count: number;
			lUnit: "po" | "pi";
	  }
	| {
			type: "rect";
			w: number;
			h: number;
			unit: string;
			what: "edge" | "top" | "frame";
	  }
	| {
			type: "lshape";
			w: number;
			h: number;
			cw: number;
			ch: number;
			unit: string;
	  }
	| { type: "circle"; d: number; unit: string }
	| { type: "box"; w: number; h: number; d: number; unit: string }
	| { type: "table"; head: string[]; rows: string[][]; note?: string }
	| { type: "triangle"; a: number; b: number; unit: string }
	| { type: "polygon"; n: number; show: "central" | "interior" }
	| { type: "scale"; measured: string; scale: string };

export interface NumericProblem {
	/** question text shown in the side panel */
	ask: L10n;
	figure: Figure;
	answer: number;
	/** accepted absolute error */
	tol: number;
	/** keypad: fractions of an inch, or decimals */
	mode: "fraction" | "decimal";
	unit: string;
	/** a fraction answer must be written in lowest terms */
	reduced?: boolean;
	/** worked solution shown after checking */
	solution: string;
}

// ---------------------------------------------------------------------------
// Fractions
// ---------------------------------------------------------------------------

export function gcd(a: number, b: number): number {
	return b ? gcd(b, a % b) : Math.abs(a);
}

/** 5.375 → "5 3/8" (to the 1/64) */
export function toFraction(v: number, maxDen = 64) {
	const neg = v < 0;
	let x = Math.abs(v);
	let whole = Math.floor(x + 1e-9);
	let n = Math.round((x - whole) * maxDen);
	if (n === maxDen) {
		whole += 1;
		n = 0;
	}
	const g = gcd(n, maxDen) || 1;
	const d = maxDen / g;
	n /= g;
	x = whole;
	const s = n ? (whole ? `${whole} ${n}/${d}` : `${n}/${d}`) : `${whole}`;
	return neg ? `−${s}` : s;
}

/** Parse "5 3/8", "3/4", "12,5", "12.5", "−1 1/2". Returns null if not a number. */
export function parseNumber(raw: string): number | null {
	const s = raw.trim().replace(/−/g, "-").replace(",", ".");
	if (!s) return null;
	const m = s.match(/^(-)?\s*(\d+(?:\.\d+)?)?(?:\s+)?(?:(\d+)\s*\/\s*(\d+))?$/);
	if (!m) return null;
	const [, neg, whole, n, d] = m;
	if (whole === undefined && n === undefined) return null;
	if (n !== undefined && (!d || Number(d) === 0)) return null;
	let v = Number(whole ?? 0);
	if (n !== undefined) v += Number(n) / Number(d);
	return neg ? -v : v;
}

/** Is the typed fraction in lowest terms? ("6/8" → false, "3/4" → true, "5" → true) */
export function isReduced(raw: string) {
	const m = raw.match(/(\d+)\s*\/\s*(\d+)/);
	if (!m) return true;
	return gcd(Number(m[1]), Number(m[2])) === 1;
}

const fracIn = (r: Rng, lo: number, hi: number, den: number) =>
	r.int(lo, hi) + r.int(1, den - 1) / den;
const pickDen = (r: Rng) => r.pick([2, 4, 8, 8, 16, 16]);
const fmt = (n: number, d = 2) =>
	(Math.round(n * 10 ** d) / 10 ** d).toString().replace(".", ",");
const po = (v: number) => `${toFraction(v)} po`;

// ---------------------------------------------------------------------------
// Generators
// ---------------------------------------------------------------------------

type Gen = (r: Rng, variant?: string) => NumericProblem;

const GEN: Record<Exclude<MathGameId, "layout" | "composite" | "debit">, Gen> = {
	frac_simplify: (r) => {
		const d = r.pick([4, 8, 16, 32, 64]);
		let n = r.int(1, d - 1);
		while (gcd(n, d) === 1) n = r.int(2, d - 1);
		const g = gcd(n, d);
		return {
			ask: T(
				`Simplify ${n}/${d} po.`,
				`Simplifique ${n}/${d} pol.`,
				`Simplifiez ${n}/${d} po.`,
			),
			figure: { type: "card", lines: [`${n}/${d}`] },
			answer: n / d,
			tol: 1e-6,
			mode: "fraction",
			unit: "po",
			reduced: true,
			solution: `${n}/${d} = (${n} ÷ ${g}) / (${d} ÷ ${g}) = ${n / g}/${d / g}`,
		};
	},
	frac_add: (r) => {
		const a = fracIn(r, 1, 30, pickDen(r));
		const b = fracIn(r, 1, 20, pickDen(r));
		return {
			ask: T(
				"Total length of the two pieces end to end?",
				"Comprimento total das duas peças?",
				"Longueur totale des deux pièces bout à bout ?",
			),
			figure: { type: "rule", a, b, op: "+" },
			answer: a + b,
			tol: 1e-6,
			mode: "fraction",
			unit: "po",
			reduced: true,
			solution: `${po(a)} + ${po(b)} = ${po(a + b)}`,
		};
	},
	frac_sub: (r) => {
		const a = fracIn(r, 12, 40, pickDen(r));
		const b = fracIn(r, 2, 11, pickDen(r));
		return {
			ask: T(
				"You cut the second length off the first. What is left?",
				"Corta-se o segundo comprimento do primeiro. O que sobra?",
				"On retranche la deuxième longueur de la première. Que reste-t-il ?",
			),
			figure: { type: "rule", a, b, op: "-" },
			answer: a - b,
			tol: 1e-6,
			mode: "fraction",
			unit: "po",
			reduced: true,
			solution: `${po(a)} − ${po(b)} = ${po(a - b)}`,
		};
	},
	frac_half: (r) => {
		const a = fracIn(r, 3, 30, r.pick([4, 8, 16]));
		return {
			ask: T(
				"Where is the centre of this board (half its width)?",
				"Onde fica o centro (metade da largura)?",
				"Où est le centre de cette planche (la moitié de sa largeur) ?",
			),
			figure: { type: "rule", a, b: 0, op: "half" },
			answer: a / 2,
			tol: 1e-6,
			mode: "fraction",
			unit: "po",
			reduced: true,
			solution: `${po(a)} ÷ 2 = ${po(a / 2)}`,
		};
	},
	frac_dec: (r) => {
		const d = r.pick([8, 16, 16, 32]);
		const n = r.int(1, d - 1) | 1;
		const w = r.int(0, 12);
		const v = w + n / d;
		return {
			ask: T(
				`Write ${toFraction(v)} po as a decimal (3 decimals).`,
				`Escreva ${toFraction(v)} pol em decimal.`,
				`Écrivez ${toFraction(v)} po en décimales (3 décimales).`,
			),
			figure: { type: "card", lines: [`${toFraction(v)} po`, "= ? ,  _ _ _"] },
			answer: Math.round(v * 1000) / 1000,
			tol: 0.0015,
			mode: "decimal",
			unit: "po",
			solution: `${n} ÷ ${d} = ${fmt(n / d, 4)} → ${fmt(v, 3)} po`,
		};
	},
	dec_frac: (r) => {
		const n = r.int(1, 15) | 1;
		const w = r.int(0, 20);
		const v = w + n / 16;
		return {
			ask: T(
				`Write ${fmt(v, 4)} po as a fraction.`,
				`Escreva ${fmt(v, 4)} pol como fração.`,
				`Écrivez ${fmt(v, 4)} po en fraction.`,
			),
			figure: { type: "card", lines: [`${fmt(v, 4)} po`, "= ?"] },
			answer: v,
			tol: 1e-6,
			mode: "fraction",
			unit: "po",
			reduced: true,
			solution: `${fmt(v - w, 4)} × 16 = ${n} → ${toFraction(v)} po`,
		};
	},
	in_mm: (r) => {
		const v = fracIn(r, 0, 40, r.pick([2, 4, 8, 16]));
		return {
			ask: T(
				`Convert ${po(v)} to millimetres (1 decimal).`,
				`Converta ${po(v)} em milímetros.`,
				`Convertissez ${po(v)} en millimètres (1 décimale).`,
			),
			figure: { type: "card", lines: [po(v), "× 25,4 = ? mm"] },
			answer: Math.round(v * 25.4 * 10) / 10,
			tol: 0.25,
			mode: "decimal",
			unit: "mm",
			solution: `${fmt(v, 4)} × 25,4 = ${fmt(v * 25.4, 1)} mm`,
		};
	},
	mm_in: (r) => {
		const mm = r.int(10, 900);
		const v = Math.round((mm / 25.4) * 16) / 16;
		return {
			ask: T(
				`${mm} mm is about how many inches (nearest 1/16)?`,
				`${mm} mm são quantas polegadas (ao 1/16)?`,
				`${mm} mm font environ combien de pouces (au 1/16 près) ?`,
			),
			figure: { type: "card", lines: [`${mm} mm`, "÷ 25,4 = ? po"] },
			answer: v,
			tol: 1 / 32 + 1e-6,
			mode: "fraction",
			unit: "po",
			solution: `${mm} ÷ 25,4 = ${fmt(mm / 25.4, 3)} po ≈ ${po(v)}`,
		};
	},
	pmp_one: (r) => {
		const t = r.pick([1, 1, 1.25, 1.5, 2]);
		const w = r.int(3, 11) + r.pick([0, 0.25, 0.5, 0.75]);
		const l = r.int(18, 96);
		const v = (t * w * l) / 144;
		return {
			ask: T(
				"Board feet (PMP) of this piece? (2 decimals)",
				"Pés de tábua desta peça? (2 decimais)",
				"Combien de PMP dans cette pièce ? (2 décimales)",
			),
			figure: { type: "board", t, w, l, count: 1, lUnit: "po" },
			answer: Math.round(v * 100) / 100,
			tol: 0.015,
			mode: "decimal",
			unit: "pmp",
			solution: `${toFraction(t)} × ${toFraction(w)} × ${l} ÷ 144 = ${fmt(v, 3)} pmp`,
		};
	},
	pmp_many: (r) => {
		const n = r.int(2, 8);
		const t = r.pick([1, 1.25, 1.5]);
		const w = r.int(2, 6) + r.pick([0.5, 0.625, 0.75, 0.25]);
		const l = r.int(12, 40) + r.pick([0, 0.5, 0.25]);
		const v = (n * t * w * l) / 144;
		return {
			ask: T(
				`Board feet (PMP) for ${n} identical pieces? (2 decimals)`,
				`Pés de tábua para ${n} peças iguais?`,
				`Combien de PMP pour ${n} pièces identiques ? (2 décimales)`,
			),
			figure: { type: "board", t, w, l, count: n, lUnit: "po" },
			answer: Math.round(v * 100) / 100,
			tol: 0.02,
			mode: "decimal",
			unit: "pmp",
			solution: `${n} × ${toFraction(t)} × ${toFraction(w)} × ${toFraction(l)} ÷ 144 = ${fmt(v, 3)} pmp`,
		};
	},
	pmp_feet: (r) => {
		const t = r.pick([1, 1.25, 1.5, 2]);
		const w = r.int(4, 12);
		const l = r.int(6, 16);
		const v = (t * w * l) / 12;
		return {
			ask: T(
				"Board feet of this board (length in feet)? (2 decimals)",
				"Pés de tábua (comprimento em pés)?",
				"PMP de cette planche (longueur en pieds) ? (2 décimales)",
			),
			figure: { type: "board", t, w, l, count: 1, lUnit: "pi" },
			answer: Math.round(v * 100) / 100,
			tol: 0.015,
			mode: "decimal",
			unit: "pmp",
			solution: `${toFraction(t)} × ${w} × ${l} pi ÷ 12 = ${fmt(v, 3)} pmp`,
		};
	},
	perimeter: (r) => {
		const kind = r.pick(["rect", "frame", "circle", "lshape"] as const);
		if (kind === "circle") {
			const d = r.pick([600, 750, 900, 1050, 1200]);
			const v = Math.PI * d;
			return {
				ask: T(
					"Length of edge banding around this round top (mm)?",
					"Comprimento da fita de borda em volta deste tampo redondo (mm)?",
					"Quelle longueur de bande de chant pour le tour de ce dessus rond (mm) ?",
				),
				figure: { type: "circle", d, unit: "mm" },
				answer: Math.round(v),
				tol: Math.max(3, v * 0.004),
				mode: "decimal",
				unit: "mm",
				solution: `π × ${d} = ${fmt(v, 0)} mm`,
			};
		}
		if (kind === "lshape") {
			const w = r.int(40, 70) * 10;
			const h = r.int(40, 70) * 10;
			const cw = r.int(15, Math.floor(w / 20)) * 10;
			const ch = r.int(15, Math.floor(h / 20)) * 10;
			const v = 2 * (w + h);
			return {
				ask: T(
					"Perimeter of this L-shaped top (mm)?",
					"Perímetro deste tampo em L (mm)?",
					"Périmètre de ce dessus en L (mm) ?",
				),
				figure: { type: "lshape", w, h, cw, ch, unit: "mm" },
				answer: v,
				tol: 1,
				mode: "decimal",
				unit: "mm",
				solution: `${w} + ${h} + ${w - cw} + ${ch} + ${cw} + ${h - ch} = 2 × (${w} + ${h}) = ${v} mm`,
			};
		}
		const w = r.int(12, 40) + r.pick([0, 0.5, 0.25, 0.75]);
		const h = r.int(12, 30) + r.pick([0, 0.5, 0.25]);
		const v = 2 * (w + h);
		return {
			ask:
				kind === "frame"
					? T(
							"Length of molding to go around this frame (inches)?",
							"Comprimento de moldura em volta do quadro (pol)?",
							"Quelle longueur de moulure pour faire le tour de ce cadre (po) ?",
						)
					: T(
							"Edge banding needed around this top (inches)?",
							"Fita de borda em volta deste tampo (pol)?",
							"Combien de bande de chant pour le tour de ce dessus (po) ?",
						),
			figure: {
				type: "rect",
				w,
				h,
				unit: "po",
				what: kind === "frame" ? "frame" : "edge",
			},
			answer: v,
			tol: 1e-6,
			mode: "fraction",
			unit: "po",
			solution: `2 × (${po(w)} + ${po(h)}) = ${po(v)}`,
		};
	},
	area: (r) => {
		const kind = r.pick(["sqft", "m2", "circle"] as const);
		if (kind === "circle") {
			const d = r.pick([600, 800, 900, 1000, 1200]);
			const v = Math.PI * (d / 2000) ** 2;
			return {
				ask: T(
					"Area of this round top (m², 3 decimals) — for the finish?",
					"Área deste tampo redondo (m²)?",
					"Aire de ce dessus rond (m², 3 décimales), pour la finition ?",
				),
				figure: { type: "circle", d, unit: "mm" },
				answer: Math.round(v * 1000) / 1000,
				tol: 0.003,
				mode: "decimal",
				unit: "m²",
				solution: `π × (${fmt(d / 2000, 3)} m)² = ${fmt(v, 3)} m²`,
			};
		}
		if (kind === "m2") {
			const w = r.int(30, 90) * 10;
			const h = r.int(40, 200) * 10;
			const v = (w / 1000) * (h / 1000);
			return {
				ask: T(
					"Area of this panel (m², 3 decimals)?",
					"Área deste painel (m²)?",
					"Aire de ce panneau (m², 3 décimales) ?",
				),
				figure: { type: "rect", w: h, h: w, unit: "mm", what: "top" },
				answer: Math.round(v * 1000) / 1000,
				tol: 0.0015,
				mode: "decimal",
				unit: "m²",
				solution: `${fmt(w / 1000, 3)} m × ${fmt(h / 1000, 3)} m = ${fmt(v, 3)} m²`,
			};
		}
		const w = r.int(12, 30);
		const h = r.int(24, 96);
		const v = (w * h) / 144;
		return {
			ask: T(
				"Area of this top in square feet (2 decimals)?",
				"Área deste tampo em pés quadrados?",
				"Aire de ce dessus en pieds carrés (2 décimales) ?",
			),
			figure: { type: "rect", w: h, h: w, unit: "po", what: "top" },
			answer: Math.round(v * 100) / 100,
			tol: 0.015,
			mode: "decimal",
			unit: "pi²",
			solution: `${w} × ${h} = ${w * h} po² ÷ 144 = ${fmt(v, 2)} pi²`,
		};
	},
	volume: (r) => {
		const kind = r.pick(["litres", "m3", "cuin"] as const);
		if (kind === "cuin") {
			const w = r.int(4, 16);
			const h = r.int(2, 8);
			const d = r.int(6, 20);
			return {
				ask: T(
					"Inside volume of this box (cubic inches)?",
					"Volume interno desta caixa (pol³)?",
					"Volume intérieur de cette boîte (po³) ?",
				),
				figure: { type: "box", w, h, d, unit: "po" },
				answer: w * h * d,
				tol: 0.5,
				mode: "decimal",
				unit: "po³",
				solution: `${w} × ${h} × ${d} = ${w * h * d} po³`,
			};
		}
		if (kind === "m3") {
			const w = r.int(40, 120) * 10;
			const h = r.int(60, 200) * 10;
			const d = r.int(30, 60) * 10;
			const v = (w / 1000) * (h / 1000) * (d / 1000);
			return {
				ask: T(
					"Overall volume of this cabinet (m³, 3 decimals) — for shipping?",
					"Volume total deste móvel (m³)?",
					"Volume hors tout de ce meuble (m³, 3 décimales), pour la livraison ?",
				),
				figure: { type: "box", w, h, d, unit: "mm" },
				answer: Math.round(v * 1000) / 1000,
				tol: 0.0015,
				mode: "decimal",
				unit: "m³",
				solution: `${fmt(w / 1000, 2)} × ${fmt(h / 1000, 2)} × ${fmt(d / 1000, 2)} = ${fmt(v, 3)} m³`,
			};
		}
		const w = r.int(30, 60) * 10;
		const h = r.int(8, 25) * 10;
		const d = r.int(30, 55) * 10;
		const v = (w / 100) * (h / 100) * (d / 100);
		return {
			ask: T(
				"Inside volume of this drawer in litres (1 L = 1 dm³, 1 decimal)?",
				"Volume interno da gaveta em litros?",
				"Volume intérieur de ce tiroir en litres (1 L = 1 dm³, 1 décimale) ?",
			),
			figure: { type: "box", w, h, d, unit: "mm" },
			answer: Math.round(v * 10) / 10,
			tol: 0.15,
			mode: "decimal",
			unit: "L",
			solution: `${fmt(w / 100, 1)} × ${fmt(h / 100, 1)} × ${fmt(d / 100, 1)} dm = ${fmt(v, 1)} L`,
		};
	},
	ftin_in: (r) => {
		const ft = r.int(1, 9);
		const inch = r.int(0, 11) + r.pick([0, 0.25, 0.5, 0.75, 0.375, 0.625]);
		const v = ft * 12 + inch;
		return {
			ask: T(
				`Write ${ft}'-${toFraction(inch)} in inches.`,
				`Escreva ${ft}'-${toFraction(inch)} em polegadas.`,
				`Écrivez ${ft}'-${toFraction(inch)} po en pouces.`,
			),
			figure: {
				type: "card",
				lines: [`${ft}'-${toFraction(inch)}"`, "= ? po"],
			},
			answer: v,
			tol: 1e-6,
			mode: "fraction",
			unit: "po",
			reduced: true,
			solution: `${ft} × 12 + ${toFraction(inch)} = ${po(v)}`,
		};
	},
	ftin_decft: (r) => {
		const ft = r.int(2, 130);
		const inch = r.int(0, 11) + r.pick([0, 0.375, 0.5, 0.75, 0.25]);
		const v = ft + inch / 12;
		return {
			ask: T(
				`Write ${ft} ft ${toFraction(inch)} in in decimal feet (3 decimals).`,
				`Escreva ${ft} pés ${toFraction(inch)} pol em pés decimais.`,
				`Écrivez ${ft} pi ${toFraction(inch)} po en pieds décimaux (3 décimales).`,
			),
			figure: {
				type: "card",
				lines: [`${ft} pi ${toFraction(inch)} po`, "= ? pi"],
			},
			answer: Math.round(v * 1000) / 1000,
			tol: 0.0015,
			mode: "decimal",
			unit: "pi",
			solution: `${toFraction(inch)} ÷ 12 = ${fmt(inch / 12, 3)} → ${fmt(v, 3)} pi`,
		};
	},
	taxes: (r) => {
		const base = r.int(40, 2500) + r.pick([0, 0.5, 0.25, 0.99, 0.75]);
		const v = Math.round(base * 1.14975 * 100) / 100;
		return {
			ask: T(
				"Price with taxes (GST 5 % + QST 9.975 %)?",
				"Preço com impostos (5 % + 9,975 %)?",
				"Prix avec les taxes (TPS 5 % + TVQ 9,975 %) ?",
			),
			figure: {
				type: "card",
				lines: [`${fmt(base, 2)} $`, "+ TPS + TVQ = ? $"],
			},
			answer: v,
			tol: 0.011,
			mode: "decimal",
			unit: "$",
			solution: `${fmt(base, 2)} × 1,14975 = ${fmt(v, 2)} $`,
		};
	},
	rule3: (r) => {
		const b = r.pick([4, 5, 6, 8, 10, 12, 15]);
		const per = r.int(3, 60);
		const a = b * per;
		const c = r.int(2, 30);
		return {
			ask: T(
				`${a} board feet make ${b} doors. How many board feet for ${c} doors?`,
				`${a} pés de tábua para ${b} portas. Quantos para ${c}?`,
				`Il faut ${a} pmp pour ${b} portes. Combien de pmp pour ${c} portes ?`,
			),
			figure: { type: "card", lines: [`${b} → ${a} pmp`, `${c} → ?`] },
			answer: (a * c) / b,
			tol: 0.5,
			mode: "decimal",
			unit: "pmp",
			solution: `${a} ÷ ${b} × ${c} = ${fmt((a * c) / b, 1)} pmp`,
		};
	},
	pythag: (r) => {
		const k = r.pick([1, 1, 2, 3]);
		const [a0, b0] = r.pick([
			[3, 4],
			[5, 12],
			[8, 15],
			[6, 8],
			[7, 24],
		]);
		const useRound = r.chance(0.5);
		const a = useRound ? r.int(300, 1200) : a0 * k * 100;
		const b = useRound ? r.int(300, 1200) : b0 * k * 100;
		const v = Math.hypot(a, b);
		return {
			ask: T(
				"Length of the diagonal of this frame, to check it is square (mm)?",
				"Diagonal deste quadro (mm)?",
				"Longueur de la diagonale de ce cadre pour vérifier l’équerrage (mm) ?",
			),
			figure: { type: "triangle", a, b, unit: "mm" },
			answer: Math.round(v),
			tol: 1,
			mode: "decimal",
			unit: "mm",
			solution: `√(${a}² + ${b}²) = √${a * a + b * b} = ${fmt(v, 1)} mm`,
		};
	},
	polygon: (r) => {
		const n = r.pick([5, 6, 8, 10, 12]);
		const central = r.chance(0.5);
		const v = central ? 360 / n : ((n - 2) * 180) / n;
		return {
			ask: central
				? T(
						`Central angle of a regular ${n}-sided polygon (degrees)?`,
						`Ângulo central de um polígono de ${n} lados?`,
						`Angle au centre d’un polygone régulier à ${n} côtés (degrés) ?`,
					)
				: T(
						`Each interior angle of a regular ${n}-sided polygon (degrees)?`,
						`Ângulo interno de um polígono de ${n} lados?`,
						`Chaque angle intérieur d’un polygone régulier à ${n} côtés (degrés) ?`,
					),
			figure: { type: "polygon", n, show: central ? "central" : "interior" },
			answer: Math.round(v * 10) / 10,
			tol: 0.06,
			mode: "decimal",
			unit: "°",
			solution: central
				? `360° ÷ ${n} = ${fmt(v, 1)}°`
				: `(${n} − 2) × 180° ÷ ${n} = ${fmt(v, 1)}°`,
		};
	},
	scale: (r) => {
		if (r.chance(0.4)) {
			const m = r.int(1, 7) + r.pick([0, 0.25, 0.5, 0.75]);
			const v = m * 12;
			return {
				ask: T(
					`On a plan at 1 in = 1 ft, a part measures ${po(m)}. Real size (inches)?`,
					`Num plano a 1 pol = 1 pé, a peça mede ${po(m)}. Tamanho real?`,
					`Sur un plan à l’échelle 1 po = 1 pi, une pièce mesure ${po(m)}. Dimension réelle (po) ?`,
				),
				figure: { type: "scale", measured: po(m), scale: "1 po = 1 pi" },
				answer: v,
				tol: 1e-6,
				mode: "fraction",
				unit: "po",
				solution: `${po(m)} × 12 = ${po(v)}`,
			};
		}
		const k = r.pick([2, 5, 10, 20]);
		const mm = r.int(12, 180);
		return {
			ask: T(
				`On a 1:${k} drawing, a dimension measures ${mm} mm. Real size (mm)?`,
				`Num desenho a 1:${k}, uma cota mede ${mm} mm. Real?`,
				`Sur un dessin à l’échelle 1:${k}, une cote mesure ${mm} mm. Dimension réelle (mm) ?`,
			),
			figure: { type: "scale", measured: `${mm} mm`, scale: `1:${k}` },
			answer: mm * k,
			tol: 0.5,
			mode: "decimal",
			unit: "mm",
			solution: `${mm} × ${k} = ${mm * k} mm`,
		};
	},
	pmp_waste: (r) => {
		const net = r.int(10, 80) + r.pick([0, 0.25, 0.5, 0.75]);
		const w = r.pick([20, 25, 28, 30]);
		const v = Math.ceil(net * (1 + w / 100) - 1e-9);
		return {
			ask: T(
				`The cut list totals ${fmt(net, 2)} board feet. With ${w} % waste, how many whole board feet do you order?`,
				`A lista soma ${fmt(net, 2)} pés de tábua. Com ${w} % de perda, quantos pés inteiros pedir?`,
				`La liste de débit totalise ${fmt(net, 2)} pmp. Avec ${w} % de perte, combien de pmp entiers commandez-vous ?`,
			),
			figure: {
				type: "card",
				lines: [`${fmt(net, 2)} pmp`, `+ ${w} % → ? pmp`],
			},
			answer: v,
			tol: 0.01,
			mode: "decimal",
			unit: "pmp",
			solution: `${fmt(net, 2)} × ${fmt(1 + w / 100, 2)} = ${fmt(net * (1 + w / 100), 2)} → ${v} pmp (on arrondit vers le haut)`,
		};
	},
	pmp_cost: (r) => {
		const n = r.int(8, 120);
		const price = r.pick([3.48, 4.02, 4.12, 5.2, 5.28, 6.04, 7.02]);
		const v = Math.round(n * price * 100) / 100;
		return {
			ask: T(
				`Cost of ${n} board feet at ${fmt(price, 2)} $ per board foot (before taxes)?`,
				`Custo de ${n} pés de tábua a ${fmt(price, 2)} $?`,
				`Coût de ${n} pmp à ${fmt(price, 2)} $ le pmp (avant taxes) ?`,
			),
			figure: {
				type: "card",
				lines: [`${n} pmp × ${fmt(price, 2)} $`, "= ? $"],
			},
			answer: v,
			tol: 0.011,
			mode: "decimal",
			unit: "$",
			solution: `${n} × ${fmt(price, 2)} = ${fmt(v, 2)} $`,
		};
	},
	panel_boards: (r) => {
		let W = 16;
		for (let i = 0; i < 30; i++) {
			W = r.int(12, 30);
			const n = Math.ceil(W / 4.5);
			if (W / n >= 3.5) break;
		}
		const n = Math.ceil(W / 4.5);
		return {
			ask: T(
				`A glued panel ${W} in wide, boards 3 1/2 to 4 1/2 in wide: how many boards?`,
				`Painel colado de ${W} pol, tábuas de 3 1/2 a 4 1/2 pol: quantas?`,
				`Un panneau collé de ${W} po de large, avec des planches de 3 1/2 à 4 1/2 po : combien de planches ?`,
			),
			figure: { type: "card", lines: [`${W} po`, "÷ ? planches"] },
			answer: n,
			tol: 0.01,
			mode: "decimal",
			unit: "",
			solution: `${W} ÷ ${n} = ${fmt(W / n, 2)} po par planche (entre 3 1/2 et 4 1/2) → ${n} planches`,
		};
	},
	sheets: (r) => {
		const big = r.chance(0.4);
		const SW = big ? 60 : 48;
		const SL = big ? 120 : 96;
		const a = r.pick([12, 16, 18, 20, 22, 24, 30, 36]);
		const b = r.pick([14, 18, 24, 30, 32, 36, 40]);
		const fit = Math.max(
			Math.floor(SW / a) * Math.floor(SL / b),
			Math.floor(SW / b) * Math.floor(SL / a),
		);
		const N = r.int(fit + 1, fit * 4);
		const v = Math.ceil(N / fit);
		return {
			ask: T(
				`${N} plain melamine parts of ${a} × ${b} in from ${SW / 12} × ${SL / 12} ft sheets (ignore the kerf): how many sheets?`,
				`${N} peças de ${a} × ${b} pol em chapas de ${SW / 12} × ${SL / 12} pés: quantas chapas?`,
				`${N} pièces de mélamine unie de ${a} × ${b} po dans des panneaux de ${SW / 12} × ${SL / 12} pi (sans compter le trait de scie) : combien de panneaux ?`,
			),
			figure: {
				type: "card",
				lines: [`${N} × (${a} × ${b} po)`, `${SW / 12} × ${SL / 12} pi → ?`],
			},
			answer: v,
			tol: 0.01,
			mode: "decimal",
			unit: "",
			solution: `${fit} pièces par panneau → ${N} ÷ ${fit} = ${fmt(N / fit, 2)} → ${v} panneaux`,
		};
	},
	debit_thick: (r) => {
		const fin = r.pick([0.75, 0.875, 1, 1.125, 1.375, 1.5, 1.75, 2.25]);
		const q =
			[4, 5, 6, 8, 10, 12].find((x) => x / 4 >= fin + 0.25 - 1e-9) ?? 12;
		return {
			ask: T(
				`Finished thickness ${po(fin)}: which rough thickness (in quarters, e.g. 5/4) do you buy? (at least 1/4 in more)`,
				`Espessura final ${po(fin)}: qual espessura bruta (em quartos)?`,
				`Épaisseur finie ${po(fin)} : quelle épaisseur brute achetez-vous, en quarts (ex. 5/4) ? (au moins 1/4 po de plus)`,
			),
			figure: { type: "card", lines: [`${po(fin)}`, "→ ?/4"] },
			answer: q / 4,
			tol: 1e-6,
			mode: "fraction",
			unit: "",
			solution: `${po(fin)} + 1/4 = ${po(fin + 0.25)} → ${q}/4 (${po(q / 4)})`,
		};
	},
	debit_rough: (r) => {
		const L = r.int(12, 60) + r.pick([0, 0.5, 0.25, 0.75]);
		const W = r.int(2, 9) + r.pick([0, 0.5, 0.25, 0.75]);
		const T0 = r.pick([0.75, 0.875, 1.375, 1.5]);
		const q = [4, 5, 6, 8, 10].find((x) => x / 4 >= T0 + 0.25 - 1e-9) ?? 8;
		const v = ((q / 4) * (W + 0.5) * (L + 1)) / 144;
		return {
			ask: T(
				"Board feet of the ROUGH piece? (allowances: length +1 in, width +1/2 in, thickness: next quarter at least 1/4 in thicker; 2 decimals)",
				"Pés de tábua da peça BRUTA? (comp. +1 pol, larg. +1/2 pol, espessura: quarto seguinte)",
				"PMP de la pièce BRUTE ? (surplus : longueur +1 po, largeur +1/2 po, épaisseur au quart supérieur d’au moins 1/4 po ; 2 décimales)",
			),
			figure: {
				type: "table",
				head: ["", "Ép.", "Larg.", "Long."],
				rows: [
					["Finie", po(T0), po(W), po(L)],
					["Brute", "?", "?", "?"],
				],
			},
			answer: Math.round(v * 100) / 100,
			tol: 0.015,
			mode: "decimal",
			unit: "pmp",
			solution: `${q}/4 × ${toFraction(W + 0.5)} × ${toFraction(L + 1)} ÷ 144 = ${fmt(v, 3)} pmp`,
		};
	},
	debit_total: (r) => {
		const names = r
			.shuffle([
				["Montant", "Stile", "Montante"],
				["Traverse", "Rail", "Travessa"],
				["Tablette", "Shelf", "Prateleira"],
				["Côté", "Side", "Lateral"],
			])
			.slice(0, 3);
		const rows = names.map((nm) => ({
			nm: nm[0],
			q: r.int(1, 4),
			L: r.int(12, 48) + r.pick([0, 0.5]),
			W: r.int(2, 8) + r.pick([0, 0.5, 0.25]),
		}));
		const net = rows.reduce(
			(acc, x) => acc + (x.q * 1 * (x.W + 0.5) * (x.L + 1)) / 144,
			0,
		);
		const v = Math.ceil(net * 1.25 - 1e-9);
		return {
			ask: T(
				"All parts are 3/4 in finished, bought in 4/4. Allowances: length +1 in, width +1/2 in. Add 25 % waste: how many whole board feet do you order?",
				"Todas as peças 3/4 pol, compradas em 4/4. Comp. +1, larg. +1/2, perda 25 %: quantos pés inteiros?",
				"Toutes les pièces font 3/4 po finies et s’achètent en 4/4. Surplus : longueur +1 po, largeur +1/2 po. Avec 25 % de perte, combien de pmp entiers commandez-vous ?",
			),
			figure: {
				type: "table",
				head: ["Pièce", "Qté", "Larg. finie", "Long. finie"],
				rows: rows.map((x) => [x.nm, String(x.q), po(x.W), po(x.L)]),
				note: "É × l × L — 4/4",
			},
			answer: v,
			tol: 0.01,
			mode: "decimal",
			unit: "pmp",
			solution: `${rows.map((x) => `${x.q} × 1 × ${toFraction(x.W + 0.5)} × ${toFraction(x.L + 1)} ÷ 144`).join(" + ")} = ${fmt(net, 2)} pmp × 1,25 = ${fmt(net * 1.25, 2)} → ${v} pmp`,
		};
	},
};

export function numericProblem(
	q: Pick<MathQuestion, "game" | "seed" | "variant">,
): NumericProblem | null {
	const g = GEN[q.game as keyof typeof GEN];
	return g ? g(createRng(q.seed), q.variant) : null;
}

export function scoreNumeric(p: NumericProblem, raw: string) {
	const v = parseNumber(raw);
	if (v === null) return 0;
	const ok = Math.abs(v - p.answer) <= p.tol;
	if (!ok) return 0;
	if (p.reduced && !isReduced(raw)) return 0.5;
	return 1;
}
