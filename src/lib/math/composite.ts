/**
 * « Figures composées » (C3: périmètre et aire d’une pièce de forme irrégulière). A piece is a
 * rectangle whose corners may be notched, chamfered or rounded, and whose sides may carry a
 * rectangular notch, a half-circle bump or a half-circle cut-out. The player covers it with
 * + / − rectangles, right triangles, half circles and quarter circles (any decomposition that adds
 * up to the piece is accepted), then gives the perimeter (po) and the area (pi²).
 * All lengths are in inches; the generator works on the 1/16 in grid. Coordinates: x right,
 * y down (SVG); the outline runs clockwise on screen.
 */
import { createRng, type Rng } from "#/lib/rng";
import { toFraction } from "./problems";

export interface Pt {
	x: number;
	y: number;
}

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------

export type PieceKind = "rect" | "tri" | "half" | "quarter";
export const PIECE_KINDS: PieceKind[] = ["rect", "tri", "half", "quarter"];

/**
 * A piece is drawn as a drag from (x0, y0) to (x1, y1):
 *  - rect: the box between the two points
 *  - tri: a right triangle, right angle at (x0, y0), legs along the box sides
 *  - half: a half circle; the long side of the box is the diameter, on the start side
 *  - quarter: a quarter circle centred on (x0, y0), reaching to the box corner
 */
export interface Piece {
	k: PieceKind;
	s: 1 | -1;
	x0: number;
	y0: number;
	x1: number;
	y1: number;
}

export const pieceValid = (p: Piece) =>
	Math.abs(p.x1 - p.x0) > 1e-9 && Math.abs(p.y1 - p.y0) > 1e-9;

function halfGeom(p: Piece) {
	const w = p.x1 - p.x0;
	const h = p.y1 - p.y0;
	if (Math.abs(w) >= Math.abs(h))
		return {
			cx: (p.x0 + p.x1) / 2,
			cy: p.y0,
			r: Math.abs(w) / 2,
			horiz: true,
			dir: Math.sign(h),
		};
	return {
		cx: p.x0,
		cy: (p.y0 + p.y1) / 2,
		r: Math.abs(h) / 2,
		horiz: false,
		dir: Math.sign(w),
	};
}

const quarterR = (p: Piece) =>
	Math.max(Math.abs(p.x1 - p.x0), Math.abs(p.y1 - p.y0));

/** the circle radius of a half or quarter piece */
export const pieceRadius = (p: Piece) =>
	p.k === "half" ? halfGeom(p).r : quarterR(p);

export function pieceArea(p: Piece) {
	const w = Math.abs(p.x1 - p.x0);
	const h = Math.abs(p.y1 - p.y0);
	if (p.k === "rect") return w * h;
	if (p.k === "tri") return (w * h) / 2;
	if (p.k === "half") return (Math.PI * halfGeom(p).r ** 2) / 2;
	return (Math.PI * quarterR(p) ** 2) / 4;
}

export function pieceInside(p: Piece, x: number, y: number) {
	if (p.k === "rect")
		return (
			x >= Math.min(p.x0, p.x1) &&
			x <= Math.max(p.x0, p.x1) &&
			y >= Math.min(p.y0, p.y1) &&
			y <= Math.max(p.y0, p.y1)
		);
	if (p.k === "tri") {
		const u = (x - p.x0) / (p.x1 - p.x0);
		const v = (y - p.y0) / (p.y1 - p.y0);
		return u >= 0 && v >= 0 && u + v <= 1;
	}
	if (p.k === "half") {
		const g = halfGeom(p);
		const side = g.horiz ? (y - g.cy) * g.dir : (x - g.cx) * g.dir;
		return side >= 0 && (x - g.cx) ** 2 + (y - g.cy) ** 2 <= g.r * g.r;
	}
	const r = quarterR(p);
	return (
		(x - p.x0) * Math.sign(p.x1 - p.x0) >= 0 &&
		(y - p.y0) * Math.sign(p.y1 - p.y0) >= 0 &&
		(x - p.x0) ** 2 + (y - p.y0) ** 2 <= r * r
	);
}

export function piecePath(p: Piece) {
	if (p.k === "rect")
		return `M ${p.x0} ${p.y0} H ${p.x1} V ${p.y1} H ${p.x0} Z`;
	if (p.k === "tri")
		return `M ${p.x0} ${p.y0} L ${p.x1} ${p.y0} L ${p.x0} ${p.y1} Z`;
	if (p.k === "half") {
		const g = halfGeom(p);
		if (g.horiz)
			return `M ${g.cx - g.r} ${g.cy} A ${g.r} ${g.r} 0 0 ${g.dir < 0 ? 1 : 0} ${g.cx + g.r} ${g.cy} Z`;
		return `M ${g.cx} ${g.cy - g.r} A ${g.r} ${g.r} 0 0 ${g.dir > 0 ? 1 : 0} ${g.cx} ${g.cy + g.r} Z`;
	}
	const r = quarterR(p);
	const sx = Math.sign(p.x1 - p.x0);
	const sy = Math.sign(p.y1 - p.y0);
	return `M ${p.x0} ${p.y0} L ${p.x0 + sx * r} ${p.y0} A ${r} ${r} 0 0 ${sx * sy > 0 ? 1 : 0} ${p.x0} ${p.y0 + sy * r} Z`;
}

/** where to write the piece's number */
export function pieceCentre(p: Piece): Pt {
	if (p.k === "rect") return { x: (p.x0 + p.x1) / 2, y: (p.y0 + p.y1) / 2 };
	if (p.k === "tri")
		return { x: p.x0 + (p.x1 - p.x0) / 3, y: p.y0 + (p.y1 - p.y0) / 3 };
	const k = 4 / (3 * Math.PI);
	if (p.k === "half") {
		const g = halfGeom(p);
		return g.horiz
			? { x: g.cx, y: g.cy + g.dir * g.r * k }
			: { x: g.cx + g.dir * g.r * k, y: g.cy };
	}
	const r = quarterR(p);
	return {
		x: p.x0 + Math.sign(p.x1 - p.x0) * r * k * 1.2,
		y: p.y0 + Math.sign(p.y1 - p.y0) * r * k * 1.2,
	};
}

const net = (ps: Piece[], x: number, y: number) => {
	let n = 0;
	for (const p of ps) if (pieceInside(p, x, y)) n += p.s;
	return n;
};

// ---------------------------------------------------------------------------
// The piece to measure
// ---------------------------------------------------------------------------

export interface Arc {
	cx: number;
	cy: number;
	r: number;
	sweep: 0 | 1;
	/** 0.5: half circle, 0.25: quarter */
	frac: number;
}

export interface Seg {
	a: Pt;
	b: Pt;
	arc?: Arc;
	/** side: straight run on a side of the rectangle · inner: notch edge · diag: chamfer */
	kind: "side" | "inner" | "diag" | "arc";
	/** side of the rectangle it lies on (0 top, 1 right, 2 bottom, 3 left) */
	side?: number;
	/** a « ? » the player must deduce */
	hidden?: boolean;
}

export interface DimLabel {
	at: Pt;
	/** outward direction: the label is pushed this way off the outline */
	n: Pt;
	text: string;
	/** an unknown: shows « ? » until revealed */
	hidden?: boolean;
}

/** overall dimension of the rectangle, drawn as a dimension line outside the piece */
export interface Overall {
	axis: "x" | "y";
	/** -1: top / left, 1: bottom / right */
	side: -1 | 1;
	length: number;
	/** how far a bump sticks out on that side (in) */
	beyond: number;
}

export interface Composite {
	W: number;
	H: number;
	segs: Seg[];
	/** the reference decomposition */
	pieces: Piece[];
	labels: DimLabel[];
	/** dashed construction lines (chamfer legs, ghost corners, diameters) */
	ghosts: [Pt, Pt][];
	overall: Overall[];
	/** snap coordinates */
	xs: number[];
	ys: number[];
	box: { x0: number; y0: number; x1: number; y1: number };
	perimeter: number;
	/** po² */
	area: number;
	/** how the « ? » are found */
	deduce: string[];
	perTerms: string[];
	areaTerms: string[];
	/** accepted error on the perimeter (rounded diagonals, π) */
	perTol: number;
	areaTol: number;
}

type Corner =
	| { k: "none" }
	| { k: "notch" | "chamfer"; h: number; v: number }
	| { k: "round"; r: number };
type Feature =
	| { k: "none" }
	| { k: "notch"; o: number; w: number; d: number }
	| { k: "bump" | "dent"; o: number; r: number };

/** travel direction along each side (clockwise on screen) */
const DIR: Pt[] = [
	{ x: 1, y: 0 },
	{ x: 0, y: 1 },
	{ x: -1, y: 0 },
	{ x: 0, y: -1 },
];
const inward = (t: Pt): Pt => ({ x: -t.y, y: t.x });
const outward = (t: Pt): Pt => ({ x: t.y, y: -t.x });
const add = (a: Pt, b: Pt, k = 1): Pt => ({
	x: a.x + b.x * k,
	y: a.y + b.y * k,
});
const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);
const unit = (a: Pt, b: Pt): Pt => {
	const d = dist(a, b) || 1;
	return { x: (b.x - a.x) / d, y: (b.y - a.y) / d };
};

/** a corner's extent along a horizontal or a vertical side */
const ext = (c: Corner, horizontal: boolean) =>
	c.k === "none" ? 0 : c.k === "round" ? c.r : horizontal ? c.h : c.v;

const featureSpan = (f: Feature) =>
	f.k === "none" ? 0 : f.k === "notch" ? f.w : 2 * f.r;

/** inches as written on the drawing */
export const inch = (v: number) => `${toFraction(v)}"`;
const fr = (v: number) => toFraction(v);
/** r², with brackets around a fraction: (5 1/2)² */
const sq = (v: number) => (Number.isInteger(v) ? `${v}²` : `(${fr(v)})²`);
export const dec = (v: number, d = 2) =>
	(Math.round(v * 10 ** d) / 10 ** d).toString().replace(".", ",");

/** round to a shop fraction: whole, 1/2, 1/4, 1/8 or 1/16 */
function nice(r: Rng, v: number, dens = [1, 1, 2, 2, 4, 8, 16]) {
	const d = r.pick(dens);
	return Math.round(v * d) / d;
}

export function compositePuzzle(seed: number): Composite {
	const r = createRng(seed);
	for (let i = 0; i < 400; i++) {
		const c = attempt(r);
		if (c) return c;
	}
	// never reached in practice: a plain L with a chamfer
	return build(
		60,
		32,
		[
			{ k: "chamfer", h: 8, v: 10 },
			{ k: "notch", h: 20, v: 12 },
			{ k: "none" },
			{ k: "none" },
		],
		[{ k: "none" }, { k: "none" }, { k: "none" }, { k: "none" }],
		[],
	) as Composite;
}

function attempt(r: Rng): Composite | null {
	const W = r.int(40, 110) + r.pick([0, 0, 0, 0.5]);
	const H = Math.max(20, Math.round((W / r.range(1.35, 2.2)) * 4) / 4);
	const sideLen = (i: number) => (i % 2 === 0 ? W : H);
	const perpLen = (i: number) => (i % 2 === 0 ? H : W);
	const corners: Corner[] = [0, 1, 2, 3].map(() => ({ k: "none" }));
	const feats: Feature[] = [0, 1, 2, 3].map(() => ({ k: "none" }));

	const n = r.pick([2, 2, 3, 3, 3, 4]);
	const slots = r.shuffle(["c0", "c1", "c2", "c3", "s0", "s1", "s2", "s3"]);
	const chosen: string[] = [];
	for (const s of slots) {
		if (chosen.length >= n) break;
		if (s[0] === "s" && chosen.filter((x) => x[0] === "s").length >= 2)
			continue;
		chosen.push(s);
	}
	chosen.sort(); // corners first: the sides need their extents

	for (const s of chosen) {
		const i = Number(s[1]);
		if (s[0] === "c") {
			const k = r.pick([
				"notch",
				"notch",
				"chamfer",
				"chamfer",
				"chamfer",
				"round",
			] as const);
			if (k === "round") {
				corners[i] = {
					k,
					r: Math.max(
						3,
						nice(r, Math.min(W, H) * r.range(0.14, 0.32), [1, 1, 2]),
					),
				};
			} else if (k === "notch") {
				corners[i] = {
					k,
					h: Math.max(4, nice(r, W * r.range(0.15, 0.38))),
					v: Math.max(4, nice(r, H * r.range(0.22, 0.45))),
				};
			} else {
				const h = Math.max(3, nice(r, W * r.range(0.09, 0.22)));
				corners[i] = {
					k,
					h,
					v:
						r.chance(0.3) && h <= H * 0.45
							? h
							: Math.max(3, nice(r, H * r.range(0.18, 0.42))),
				};
			}
		} else {
			const L = sideLen(i);
			const P = perpLen(i);
			const m = Math.max(2, 0.1 * L);
			const a = ext(corners[i], i % 2 === 0) + m;
			const b = L - ext(corners[(i + 1) % 4], i % 2 === 0) - m;
			const k = r.pick(["notch", "bump", "bump", "dent", "dent"] as const);
			let f: Feature;
			if (k === "notch")
				f = {
					k,
					o: 0,
					w: Math.max(4, nice(r, L * r.range(0.15, 0.32))),
					d: Math.max(3, nice(r, P * r.range(0.2, 0.4))),
				};
			else
				f = {
					k,
					o: 0,
					r: Math.max(
						2,
						nice(
							r,
							Math.min(L * r.range(0.08, 0.2), P * (k === "dent" ? 0.33 : 0.4)),
							[1, 1, 2],
						),
					),
				};
			const span = featureSpan(f);
			if (b - a < span) return null;
			f.o = Math.max(
				a,
				Math.min(b - span, nice(r, r.range(a, b - span), [1, 2, 4, 8])),
			);
			feats[i] = f;
		}
	}
	// curved features: one or two, and a single bump (the dimension lines go on the other side)
	const curved =
		corners.filter((c) => c.k === "round").length +
		feats.filter((f) => f.k === "bump" || f.k === "dent").length;
	if (curved > 2 || feats.filter((f) => f.k === "bump").length > 1) return null;
	// every side keeps a straight run
	for (let i = 0; i < 4; i++) {
		const L = sideLen(i);
		const used =
			ext(corners[i], i % 2 === 0) +
			ext(corners[(i + 1) % 4], i % 2 === 0) +
			featureSpan(feats[i]);
		if (L - used < Math.max(2, 0.1 * L)) return null;
	}
	const hiddenSides = r.shuffle([0, 1, 2, 3]).slice(0, r.pick([0, 1, 1, 1, 2]));
	return build(W, H, corners, feats, hiddenSides);
}

function build(
	W: number,
	H: number,
	corners: Corner[],
	feats: Feature[],
	hiddenSides: number[],
): Composite | null {
	const C: Pt[] = [
		{ x: 0, y: 0 },
		{ x: W, y: 0 },
		{ x: W, y: H },
		{ x: 0, y: H },
	];
	const sideLen = (i: number) => (i % 2 === 0 ? W : H);
	const nodes: { p: Pt; kind: Seg["kind"]; side?: number; arc?: Arc }[] = [];
	const ghosts: [Pt, Pt][] = [];
	const labels: DimLabel[] = [];
	const pieces: Piece[] = [{ k: "rect", s: 1, x0: 0, y0: 0, x1: W, y1: H }];
	const xs = new Set<number>([0, W]);
	const ys = new Set<number>([0, H]);
	const snap = (p: Pt) => {
		xs.add(p.x);
		ys.add(p.y);
	};
	/** what each side is made of, for deducing a « ? » run: [length, how it is written] */
	const items: { len: number; text: string; run?: number }[][] = [
		[],
		[],
		[],
		[],
	];
	const areaTerms: string[] = [`▭ ${fr(W)} × ${fr(H)}`];

	for (let c = 0; c < 4; c++) {
		const u = DIR[(c + 3) % 4];
		const v = DIR[c];
		const inH = (c + 3) % 2 === 0;
		const corner = corners[c];
		const p = ext(corner, inH);
		const q = ext(corner, !inH);
		const K = C[c];
		// inward signs at this corner
		const sx = c === 0 || c === 3 ? 1 : -1;
		const sy = c < 2 ? 1 : -1;
		if (p)
			items[(c + 3) % 4].push({
				len: p,
				text: corner.k === "round" ? `R ${fr(p)}` : fr(p),
			});
		if (q)
			items[c].push({
				len: q,
				text: corner.k === "round" ? `R ${fr(q)}` : fr(q),
			});
		if (corner.k === "none") nodes.push({ p: K, kind: "side", side: c });
		else if (corner.k === "notch") {
			nodes.push({ p: add(K, u, -p), kind: "inner" });
			nodes.push({ p: add(add(K, u, -p), v, q), kind: "inner" });
			nodes.push({ p: add(K, v, q), kind: "side", side: c });
			pieces.push({
				k: "rect",
				s: -1,
				x0: K.x,
				y0: K.y,
				x1: K.x + sx * corner.h,
				y1: K.y + sy * corner.v,
			});
			areaTerms.push(`− ▭ ${fr(corner.h)} × ${fr(corner.v)}`);
		} else if (corner.k === "chamfer") {
			const A = add(K, u, -p);
			const B = add(K, v, q);
			nodes.push({ p: A, kind: "diag" });
			nodes.push({ p: B, kind: "side", side: c });
			ghosts.push([A, K], [K, B]);
			labels.push({ at: mid(A, K), n: outward(u), text: inch(p) });
			labels.push({ at: mid(K, B), n: outward(v), text: inch(q) });
			pieces.push({
				k: "tri",
				s: -1,
				x0: K.x,
				y0: K.y,
				x1: K.x + sx * corner.h,
				y1: K.y + sy * corner.v,
			});
			areaTerms.push(`− ◺ ${fr(corner.h)} × ${fr(corner.v)} ÷ 2`);
		} else if (corner.k === "round") {
			const rr = corner.r;
			const A = add(K, u, -rr);
			const B = add(K, v, rr);
			const O = add(A, v, rr);
			nodes.push({
				p: A,
				kind: "arc",
				arc: { cx: O.x, cy: O.y, r: rr, sweep: 1, frac: 0.25 },
			});
			nodes.push({ p: B, kind: "side", side: c });
			ghosts.push([A, K], [K, B]);
			const d = unit(O, K);
			labels.push({ at: add(O, d, rr), n: d, text: `R ${inch(rr)}` });
			snap(O);
			pieces.push({ k: "rect", s: -1, x0: K.x, y0: K.y, x1: O.x, y1: O.y });
			pieces.push({ k: "quarter", s: 1, x0: O.x, y0: O.y, x1: K.x, y1: K.y });
			areaTerms.push(`− ▭ ${fr(rr)} × ${fr(rr)} + ◔ π × ${sq(rr)} ÷ 4`);
		}

		const f = feats[c];
		const S = K;
		const t = DIR[c];
		const nIn = inward(t);
		if (f.k === "notch") {
			const A = add(S, t, f.o);
			nodes.push({ p: A, kind: "inner" });
			nodes.push({ p: add(A, nIn, f.d), kind: "inner" });
			nodes.push({ p: add(add(A, t, f.w), nIn, f.d), kind: "inner" });
			nodes.push({ p: add(A, t, f.w), kind: "side", side: c });
			const B = add(add(A, t, f.w), nIn, f.d);
			pieces.push({ k: "rect", s: -1, x0: A.x, y0: A.y, x1: B.x, y1: B.y });
			items[c].push({ len: f.w, text: fr(f.w) });
			areaTerms.push(`− ▭ ${fr(f.w)} × ${fr(f.d)}`);
		} else if (f.k === "bump" || f.k === "dent") {
			const A = add(S, t, f.o);
			const B = add(A, t, 2 * f.r);
			const O = add(A, t, f.r);
			const bump = f.k === "bump";
			nodes.push({
				p: A,
				kind: "arc",
				arc: { cx: O.x, cy: O.y, r: f.r, sweep: bump ? 1 : 0, frac: 0.5 },
			});
			nodes.push({ p: B, kind: "side", side: c });
			ghosts.push([A, B]);
			const out = outward(t);
			const apex = add(O, out, bump ? f.r : -f.r);
			snap(O);
			snap(apex);
			labels.push({ at: bump ? apex : O, n: out, text: `R ${inch(f.r)}` });
			// as a drag: from one end of the diameter to the far corner of its box
			const far = add(B, out, bump ? f.r : -f.r);
			pieces.push({
				k: "half",
				s: bump ? 1 : -1,
				x0: A.x,
				y0: A.y,
				x1: far.x,
				y1: far.y,
			});
			items[c].push({ len: 2 * f.r, text: `2 × ${fr(f.r)}` });
			areaTerms.push(`${bump ? "+" : "−"} ◓ π × ${sq(f.r)} ÷ 2`);
		}
	}

	// segments, dropping repeated points
	const segs: Seg[] = [];
	for (let i = 0; i < nodes.length; i++) {
		const a = nodes[i];
		const b = nodes[(i + 1) % nodes.length];
		snap(a.p);
		if (dist(a.p, b.p) < 1e-9) continue;
		segs.push({ a: a.p, b: b.p, kind: a.kind, side: a.side, arc: a.arc });
	}

	// the side runs, in the side's items (in order along the side is not needed for a sum)
	segs.forEach((s, i) => {
		if (s.kind === "side" && s.side !== undefined)
			items[s.side].push({
				len: dist(s.a, s.b),
				text: fr(dist(s.a, s.b)),
				run: i,
			});
	});

	// « ? »: one straight run on each chosen side (never a full side, never the only item)
	const deduce: string[] = [];
	for (const side of hiddenSides) {
		const runs = items[side].filter((x) => x.run !== undefined);
		if (items[side].length < 2 || !runs.length) continue;
		const run = runs[0];
		const seg = segs[run.run as number];
		seg.hidden = true;
		const others = items[side].filter((x) => x !== run).map((x) => x.text);
		deduce.push(
			`? = ${fr(sideLen(side))} − ${others.join(" − ")} = ${inch(run.len)}`,
		);
	}

	// labels on the outline
	const inner = (i: number) =>
		segs[(i + segs.length) % segs.length].kind === "inner";
	segs.forEach((s, i) => {
		const len = dist(s.a, s.b);
		if (s.kind === "arc") return;
		if (s.kind === "side" && Math.abs(len - sideLen(s.side as number)) < 1e-9)
			return;
		// the second wall of an edge notch: same as the first
		if (inner(i) && inner(i - 1) && inner(i - 2) && !inner(i - 3)) return;
		labels.push({
			at: mid(s.a, s.b),
			n: outward(unit(s.a, s.b)),
			text: s.kind === "diag" ? `${dec(len)}"` : inch(len),
			hidden: s.hidden,
		});
	});

	// overall dimensions, on a side without a bump
	const bumpOn = (i: number) =>
		feats[i].k === "bump" ? (feats[i] as { r: number }).r : 0;
	const wSide: -1 | 1 = bumpOn(2) && !bumpOn(0) ? -1 : 1;
	const hSide: -1 | 1 = bumpOn(3) && !bumpOn(1) ? 1 : -1;
	const overall: Overall[] = [
		{ axis: "x", side: wSide, length: W, beyond: bumpOn(wSide === 1 ? 2 : 0) },
		{ axis: "y", side: hSide, length: H, beyond: bumpOn(hSide === 1 ? 1 : 3) },
	];

	const sortU = (s: Set<number>) =>
		[...s]
			.sort((a, b) => a - b)
			.filter((v, i, a) => i === 0 || v - a[i - 1] > 1e-9);
	const X = sortU(xs);
	const Y = sortU(ys);
	const box = { x0: X[0], y0: Y[0], x1: X[X.length - 1], y1: Y[Y.length - 1] };
	// snap targets far enough apart to hit with a finger
	const gapOk = (v: number[], min: number) =>
		v.every((x, i) => i === 0 || x - v[i - 1] >= min);
	if (!gapOk(X, Math.max(1.5, 0.045 * (box.x1 - box.x0)))) return null;
	if (!gapOk(Y, Math.max(1.5, 0.07 * (box.y1 - box.y0)))) return null;

	let perimeter = 0;
	const perTerms: string[] = [];
	let nDiag = 0;
	let arcR = 0;
	for (const s of segs) {
		if (s.arc) {
			perimeter += s.arc.frac * 2 * Math.PI * s.arc.r;
			arcR += s.arc.r * s.arc.frac * 2;
			perTerms.push(
				s.arc.frac === 0.5 ? `π × ${fr(s.arc.r)}` : `π × ${fr(s.arc.r)} ÷ 2`,
			);
		} else {
			const len = dist(s.a, s.b);
			perimeter += len;
			if (s.kind === "diag") {
				nDiag++;
				perTerms.push(dec(len));
			} else perTerms.push(fr(len));
		}
	}
	const area = pieces.reduce((acc, p) => acc + p.s * pieceArea(p), 0);
	const c: Composite = {
		W,
		H,
		segs,
		pieces,
		labels,
		ghosts,
		overall,
		xs: X,
		ys: Y,
		box,
		perimeter,
		area,
		deduce,
		perTerms,
		areaTerms,
		perTol: 0.03 + 0.006 * nDiag + 0.002 * arcR,
		areaTol: 0.015,
	};
	return validShape(c) ? c : null;
}

/** signed area of the outline (Green), for the checks */
export function outlineArea(c: Composite) {
	let a = 0;
	for (const s of c.segs) {
		if (!s.arc) {
			a += (s.a.x * s.b.y - s.b.x * s.a.y) / 2;
			continue;
		}
		const { cx, cy, r, sweep, frac } = s.arc;
		const t1 = Math.atan2(s.a.y - cy, s.a.x - cx);
		const dt = (sweep ? 1 : -1) * frac * 2 * Math.PI;
		const t2 = t1 + dt;
		a +=
			(cx * r * (Math.sin(t2) - Math.sin(t1)) -
				cy * r * (Math.cos(t2) - Math.cos(t1)) +
				r * r * dt) /
			2;
	}
	return a;
}

export function outlinePath(c: Composite) {
	let d = `M ${c.segs[0].a.x} ${c.segs[0].a.y}`;
	for (const s of c.segs)
		d += s.arc
			? ` A ${s.arc.r} ${s.arc.r} 0 0 ${s.arc.sweep} ${s.b.x} ${s.b.y}`
			: ` L ${s.b.x} ${s.b.y}`;
	return `${d} Z`;
}

/** sample position: off the 1/16 grid, so no sample lies on an edge */
const JIT = 0.5 + 0.0731;

/** The reference pieces never overlap, the outline agrees with them, and no part is a sliver. */
function validShape(c: Composite) {
	if (Math.abs(outlineArea(c) - c.area) > 1e-6 * c.area) return false;
	const { x0, y0, x1, y1 } = c.box;
	const step = Math.min(c.W, c.H) / 60;
	const nx = Math.ceil((x1 - x0) / step);
	const ny = Math.ceil((y1 - y0) / step);
	const inside: boolean[] = [];
	for (let j = 0; j < ny; j++)
		for (let i = 0; i < nx; i++) {
			const n = net(c.pieces, x0 + (i + JIT) * step, y0 + (j + JIT) * step);
			if (n !== 0 && n !== 1) return false;
			inside.push(n === 1);
		}
	// material at least minT thick across every row and column of the rectangle
	const minT = Math.max(2, 0.12 * Math.min(c.W, c.H));
	// rows and columns within the rectangle only
	const ix = (x: number) => Math.floor((x - x0) / step - JIT + 0.5);
	const iy = (y: number) => Math.floor((y - y0) / step - JIT + 0.5);
	const i0 = Math.max(0, ix(0) + 1);
	const i1 = Math.min(nx - 1, ix(c.W) - 1);
	const j0 = Math.max(0, iy(0) + 1);
	const j1 = Math.min(ny - 1, iy(c.H) - 1);
	for (let j = j0; j <= j1; j++) {
		const row: boolean[] = [];
		for (let i = i0; i <= i1; i++) row.push(inside[j * nx + i]);
		if (!thick(row, step, minT)) return false;
	}
	for (let i = i0; i <= i1; i++) {
		const col: boolean[] = [];
		for (let j = j0; j <= j1; j++) col.push(inside[j * nx + i]);
		if (!thick(col, step, minT)) return false;
	}
	return true;
}

/** every run of material along a line is at least minT long (runs touching the ends may be cut by a curve) */
function thick(cells: boolean[], step: number, minT: number) {
	let start = -1;
	for (let k = 0; k <= cells.length; k++) {
		const on = k < cells.length && cells[k];
		if (on && start < 0) start = k;
		if (!on && start >= 0) {
			if ((k - start) * step < minT - 1e-9) return false;
			start = -1;
		}
	}
	return true;
}

// ---------------------------------------------------------------------------
// The player's decomposition
// ---------------------------------------------------------------------------

/** 0: outside, fine · 1: covered once · 2: not covered yet · 3: counted twice, or outside the piece */
export type Cover = 0 | 1 | 2 | 3;

export function coverage(
	c: Composite,
	pieces: Piece[],
	nx: number,
	ny: number,
) {
	const { x0, y0, x1, y1 } = c.box;
	const dx = (x1 - x0) / nx;
	const dy = (y1 - y0) / ny;
	const cells = new Uint8Array(nx * ny) as Uint8Array & { [k: number]: Cover };
	let missing = 0;
	let wrong = 0;
	for (let j = 0; j < ny; j++) {
		const y = y0 + (j + JIT) * dy;
		for (let i = 0; i < nx; i++) {
			const x = x0 + (i + JIT) * dx;
			const want = net(c.pieces, x, y);
			const got = net(pieces, x, y);
			let s: Cover;
			if (got === want) s = want ? 1 : 0;
			else if (want === 1 && got === 0) {
				s = 2;
				missing++;
			} else {
				s = 3;
				wrong++;
			}
			cells[j * nx + i] = s;
		}
	}
	return { cells, nx, ny, dx, dy, missing, wrong };
}

/** the pieces add up to exactly the piece */
export function decompositionOk(c: Composite, pieces: Piece[]) {
	if (!pieces.length) return false;
	const a = pieces.reduce((acc, p) => acc + p.s * pieceArea(p), 0);
	if (Math.abs(a - c.area) > 1e-6 * c.area) return false;
	const nx = 240;
	const ny = Math.max(
		40,
		Math.round((nx * (c.box.y1 - c.box.y0)) / (c.box.x1 - c.box.x0)),
	);
	const cov = coverage(c, pieces, nx, ny);
	return cov.missing === 0 && cov.wrong === 0;
}

export const areaFt = (c: Composite) => c.area / 144;

export function compositeSolution(c: Composite) {
	return [
		...c.deduce,
		`P = ${c.perTerms.join(" + ")} = ${dec(c.perimeter)} po`,
		`A = ${c.areaTerms.join(" ")} = ${dec(c.area)} po²`,
		`${dec(c.area)} po² ÷ 144 = ${dec(areaFt(c))} pi²`,
	];
}

export function compositeScore(
	c: Composite,
	st: { pieces: Piece[]; per?: number | null; area?: number | null },
) {
	const cut = decompositionOk(c, st.pieces) ? 1 : 0;
	const per =
		st.per != null && Math.abs(st.per - c.perimeter) <= c.perTol ? 1 : 0;
	const area =
		st.area != null && Math.abs(st.area - areaFt(c)) <= c.areaTol ? 1 : 0;
	return { cut, per, area, score: (cut + per + area) / 3 };
}
