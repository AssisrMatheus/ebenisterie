/**
 * « Plan de débit »: how many parts of one size can be cut from a board or a sheet.
 * Book facts (C3 p. 88-92, C5 p. 191-198): dimensions are épaisseur × largeur × longueur; in solid
 * wood the LENGTH of a part always follows the grain; each saw kerf takes 1/8 po (a 7 1/2 po board
 * does NOT give three 2 1/2 po strips: 3 × 2 1/2 + 2 × 1/8 = 7 3/4 po).
 *
 * Coordinates: x runs along the stock's length (the grain, for solid wood and plywood), y across
 * its width. A part's `length` lies along x unless it is turned (only allowed when grain does not
 * matter: MDF, particleboard, plain melamine — C3 p. 93).
 *
 * Solver: exact guillotine packing (the saw cuts right through) by dynamic programming over the
 * "normal" lengths (sums of part sizes + kerfs), with the kerf folded in: each part is grown by one
 * kerf and so is the stock, so n parts need n·p + (n−1)·k ≤ L. With one fixed orientation the
 * straight grid is optimal; with rotation the DP also finds mixed strips / blocks.
 * All maths is done in 1/16 po integers to avoid float trouble.
 */
import { createRng } from "#/lib/rng";

/** internal unit: 1/16 po */
const U = 16;
export const KERF = 1 / 8;

export type LayoutVariant = "board" | "sheet_nograin" | "sheet_grain";
export const LAYOUT_VARIANTS: LayoutVariant[] = [
	"board",
	"sheet_nograin",
	"sheet_grain",
];

/** melamine = plain melamine-faced particleboard (C3 p. 93: plain, no grain; 49 × 97 po in ex. 2.11) */
export type StockKind =
	| "board"
	| "mdf"
	| "particleboard"
	| "melamine"
	| "plywood";
export type Species = "pine" | "maple" | "oak" | "cherry" | "birch";

export interface LayoutStock {
	kind: StockKind;
	species?: Species;
	/** po */
	thickness: number;
	/** across, po */
	width: number;
	/** along x (grain for board / plywood), po */
	length: number;
	/** the parts' length must follow the stock's length */
	grain: boolean;
}

export interface LayoutPart {
	/** po */
	width: number;
	/** po, along the grain when the grain matters */
	length: number;
}

export interface LayoutPuzzle {
	variant: LayoutVariant;
	stock: LayoutStock;
	part: LayoutPart;
	/** po */
	kerf: number;
	/** may parts be turned 90° (no grain)? */
	canRotate: boolean;
}

/** po; x along the stock's length, y across */
export interface LayoutRect {
	x: number;
	y: number;
	w: number;
	h: number;
}

export interface LayoutPlaced extends LayoutRect {
	/** turned 90°: the part's length runs across the stock */
	rotated: boolean;
}

/** One straight grid (all parts the same way). */
export interface LayoutGrid {
	/** parts along the stock's length */
	along: number;
	/** parts (rows / strips) across the stock's width */
	across: number;
	count: number;
}

export interface LayoutSolution {
	/** the true maximum (guillotine, kerf included) */
	count: number;
	/** one optimal layout, numbered in reading order */
	parts: LayoutPlaced[];
	/** saw kerfs of that layout */
	cuts: LayoutRect[];
	/** all parts with their length along the stock */
	straight: LayoutGrid;
	/** all parts turned (only when rotation is allowed) */
	turned: LayoutGrid | null;
	/** the optimum mixes both orientations */
	mixed: boolean;
	/** the same count with no kerf (to explain the kerf trap) */
	noKerf: number;
}

const toU = (x: number) => Math.round(x * U);
const fromU = (x: number) => x / U;

/** How many parts of size `part` fit in `len` with a kerf between each: n·p + (n−1)·k ≤ len. */
export function fitCount(len: number, part: number, kerf = KERF) {
	const L = toU(len);
	const p = toU(part);
	const k = toU(kerf);
	if (p <= 0 || p > L) return 0;
	return Math.floor((L + k) / (p + k));
}

/** Length taken by n parts and the n − 1 kerfs between them. */
export const runLength = (n: number, part: number, kerf = KERF) =>
	n * part + Math.max(0, n - 1) * kerf;

type Node =
	| { v: number; kind: "grid"; o: number; nx: number; ny: number }
	| { v: number; kind: "x" | "y"; at: number };

/** normal lengths ≤ max: all i·a + j·b (0 excluded) */
function normals(max: number, sizes: number[]) {
	const out = new Set<number>();
	const [a, b] = sizes;
	for (let i = 0; i * a <= max; i++) {
		if (b === undefined) {
			if (i) out.add(i * a);
			continue;
		}
		for (let j = 0; i * a + j * b <= max; j++)
			if (i || j) out.add(i * a + j * b);
	}
	return [...out].sort((x, y) => x - y);
}

/** largest value of the sorted list ≤ x (0 if none) */
function floorIn(list: number[], x: number) {
	let lo = 0;
	let hi = list.length - 1;
	let best = 0;
	while (lo <= hi) {
		const m = (lo + hi) >> 1;
		if (list[m] <= x) {
			best = list[m];
			lo = m + 1;
		} else hi = m - 1;
	}
	return best;
}

/**
 * Best guillotine layout of identical parts with kerf. Sizes in po.
 * `stockW` across (y), `stockL` along (x); the part's `partL` goes along x unless turned.
 */
export function solveLayout(
	stockW: number,
	stockL: number,
	partW: number,
	partL: number,
	kerf = KERF,
	canRotate = false,
): LayoutSolution {
	const res = solveUnits(
		toU(stockW),
		toU(stockL),
		toU(partW),
		toU(partL),
		toU(kerf),
		canRotate,
	);
	const noKerf =
		kerf > 0
			? solveUnits(
					toU(stockW),
					toU(stockL),
					toU(partW),
					toU(partL),
					0,
					canRotate,
				).count
			: res.count;
	return { ...res, noKerf };
}

function solveUnits(
	W: number,
	L: number,
	w: number,
	l: number,
	k: number,
	rot: boolean,
): Omit<LayoutSolution, "noKerf"> {
	// everything grown by one kerf: the last part needs no kerf after it
	const Wp = W + k;
	const Lp = L + k;
	/** [size along x, size along y] per orientation (0: straight, 1: turned) */
	const orients: [number, number][] = [[l + k, w + k]];
	if (rot && w !== l) orients.push([w + k, l + k]);
	const NX = normals(
		Lp,
		orients.map((o) => o[0]),
	);
	const NY = normals(
		Wp,
		orients.map((o) => o[1]),
	);
	const grid = (o: number, X: number, Y: number) => {
		const [px, py] = orients[o];
		const nx = Math.floor(X / px);
		const ny = Math.floor(Y / py);
		return { nx, ny, v: nx * ny };
	};
	const unit = orients[0][0] * orients[0][1];
	const memo = new Map<number, Node>();
	const f = (X: number, Y: number): Node => {
		const key = X * 1e6 + Y;
		const hit = memo.get(key);
		if (hit) return hit;
		let best: Node = { v: 0, kind: "grid", o: 0, nx: 0, ny: 0 };
		orients.forEach((_, o) => {
			const g = grid(o, X, Y);
			if (g.v > best.v) best = { kind: "grid", o, nx: g.nx, ny: g.ny, v: g.v };
		});
		const bound = Math.floor((X * Y) / unit);
		if (orients.length > 1 && best.v < bound) {
			for (const x of NX) {
				if (x > X / 2) break;
				const v = f(x, Y).v + f(floorIn(NX, X - x), Y).v;
				if (v > best.v) best = { kind: "x", at: x, v };
			}
			for (const y of NY) {
				if (y > Y / 2) break;
				const v = f(X, y).v + f(X, floorIn(NY, Y - y)).v;
				if (v > best.v) best = { kind: "y", at: y, v };
			}
		}
		memo.set(key, best);
		return best;
	};

	const parts: LayoutPlaced[] = [];
	const cuts: LayoutRect[] = [];
	const cut = (x: number, y: number, cw: number, ch: number) => {
		if (cw > 0 && ch > 0 && k > 0)
			cuts.push({ x: fromU(x), y: fromU(y), w: fromU(cw), h: fromU(ch) });
	};
	/** lay out the region at (ox, oy) whose grown size is (X, Y) */
	const build = (ox: number, oy: number, X: number, Y: number) => {
		const n = f(floorIn(NX, X), floorIn(NY, Y));
		if (n.v === 0) return;
		if (n.kind === "grid") {
			const [px, py] = orients[n.o];
			for (let j = 0; j < n.ny; j++)
				for (let i = 0; i < n.nx; i++)
					parts.push({
						x: fromU(ox + i * px),
						y: fromU(oy + j * py),
						w: fromU(px - k),
						h: fromU(py - k),
						rotated: n.o === 1,
					});
			// rip the strips first (full length), then crosscut each strip
			for (let j = 1; j <= n.ny; j++) {
				const rest = Y - j * py;
				if (rest > 0) cut(ox, oy + j * py - k, X - k, Math.min(k, rest));
			}
			for (let j = 0; j < n.ny; j++)
				for (let i = 1; i <= n.nx; i++) {
					const rest = X - i * px;
					if (rest > 0)
						cut(ox + i * px - k, oy + j * py, Math.min(k, rest), py - k);
				}
			return;
		}
		if (n.kind === "x") {
			cut(ox + n.at - k, oy, k, Y - k);
			build(ox, oy, n.at, Y);
			build(ox + n.at, oy, X - n.at, Y);
		} else {
			cut(ox, oy + n.at - k, X - k, k);
			build(ox, oy, X, n.at);
			build(ox, oy + n.at, X, Y - n.at);
		}
	};
	build(0, 0, Lp, Wp);
	parts.sort((a, b) => a.y - b.y || a.x - b.x);

	const g0 = grid(0, Lp, Wp);
	const straight = { along: g0.nx, across: g0.ny, count: g0.v };
	let turned: LayoutGrid | null = null;
	if (orients.length > 1) {
		const g1 = grid(1, Lp, Wp);
		turned = { along: g1.nx, across: g1.ny, count: g1.v };
	}
	const count = parts.length;
	return {
		count,
		parts,
		cuts,
		straight,
		turned,
		mixed: count > Math.max(straight.count, turned?.count ?? 0),
	};
}

export const solvePuzzle = (p: LayoutPuzzle) =>
	solveLayout(
		p.stock.width,
		p.stock.length,
		p.part.width,
		p.part.length,
		p.kerf,
		p.canRotate,
	);

// ---------------------------------------------------------------------------
// Puzzles
// ---------------------------------------------------------------------------

/** solid boards: 1×6, 1×8, the book's 7 1/2 po, 1×10, 1×12 (real sizes, 3/4 po thick) */
const BOARD_WIDTHS = [5.5, 7.25, 7.5, 9.25, 11.25];
const BOARD_LENGTHS = [48, 72, 96];
const BOARD_PART_W = [1.5, 1.75, 2, 2.25, 2.5, 3, 3.5, 3.625, 4.5, 5.25];
const BOARD_PART_L = [
	10, 11.5, 12, 14, 15.75, 16, 18, 19.5, 23.75, 24, 30, 32, 36, 47.75,
];
const SPECIES: Species[] = ["pine", "maple", "oak", "cherry"];

/** sheet parts (cabinet sides, shelves, backs, drawer parts) */
const SHEET_SIZES = [
	8, 9.5, 10.5, 11.25, 11.75, 12, 13.5, 14.5, 15.75, 16, 17.25, 18, 19.5, 20,
	22.5, 23.75, 24, 26, 29.25, 30, 31.75, 32, 36,
];

/** MDF / particleboard / melamine sheets are sold oversize, 49 × 97 po (C3 ex. 2.11), which leaves room for the kerfs */
export const SHEET_OVERSIZE = { width: 49, length: 97 };
/** plywood: 4 × 8 pi, face grain along the 8 pi */
export const SHEET_4X8 = { width: 48, length: 96 };

/**
 * A puzzle for a seed. About 60 % of them hide a « kerf trap » (the count without kerf is higher);
 * about half of the no-grain sheets need a mixed layout to reach the maximum.
 */
export function layoutPuzzle(
	seed: number,
	variant: LayoutVariant = "board",
): LayoutPuzzle {
	const rng = createRng(seed);
	const wantTrap = rng.chance(0.6);
	const wantMixed = variant === "sheet_nograin" && rng.chance(0.5);
	let fallback: LayoutPuzzle | null = null;
	for (let tries = 0; tries < 400; tries++) {
		const p = candidate(rng, variant);
		if (p.part.width > p.stock.width || p.part.length > p.stock.length) {
			if (!p.canRotate) continue;
		}
		const s = solvePuzzle(p);
		const [lo, hi] = variant === "board" ? [3, 18] : [3, 24];
		if (s.count < lo || s.count > hi) continue;
		fallback ??= p;
		if (wantMixed && !s.mixed && tries < 300) continue;
		if (wantTrap && s.noKerf === s.count && tries < 200) continue;
		if (!wantTrap && !wantMixed && s.noKerf !== s.count && tries < 200)
			continue;
		return p;
	}
	return (
		fallback ?? {
			variant: "board",
			stock: {
				kind: "board",
				species: "pine",
				thickness: 0.75,
				width: 7.5,
				length: 96,
				grain: true,
			},
			part: { width: 2.5, length: 24 },
			kerf: KERF,
			canRotate: false,
		}
	);
}

function candidate(
	rng: ReturnType<typeof createRng>,
	variant: LayoutVariant,
): LayoutPuzzle {
	if (variant === "board") {
		const width = rng.pick(BOARD_WIDTHS);
		return {
			variant,
			stock: {
				kind: "board",
				species: rng.pick(SPECIES),
				thickness: 0.75,
				width,
				length: rng.pick(BOARD_LENGTHS),
				grain: true,
			},
			part: {
				width: rng.pick(BOARD_PART_W.filter((w) => w <= width)),
				length: rng.pick(BOARD_PART_L),
			},
			kerf: KERF,
			canRotate: false,
		};
	}
	// MDF parts: any size to the 1/4 po (8 to 36 po); plywood: the usual cabinet sizes
	const quarter = () => rng.int(8 * 4, 36 * 4) / 4;
	const nograin = variant === "sheet_nograin";
	const a = nograin ? quarter() : rng.pick(SHEET_SIZES);
	const b = nograin ? quarter() : rng.pick(SHEET_SIZES);
	if (variant === "sheet_grain") {
		// plywood: mostly long parts, sometimes the grain runs across the part's longer side
		const [width, length] = rng.chance(0.8)
			? [Math.min(a, b), Math.max(a, b)]
			: [Math.max(a, b), Math.min(a, b)];
		return {
			variant,
			stock: {
				kind: "plywood",
				species: rng.pick(["birch", "maple", "oak"] as const),
				thickness: 0.75,
				...SHEET_4X8,
				grain: true,
			},
			part: { width, length },
			kerf: KERF,
			canRotate: false,
		};
	}
	return {
		variant,
		stock: {
			kind: rng.pick(["melamine", "mdf", "particleboard"] as const),
			thickness: 0.75,
			...SHEET_OVERSIZE,
			grain: false,
		},
		part: { width: Math.min(a, b), length: Math.max(a, b) },
		kerf: KERF,
		canRotate: true,
	};
}

// ---------------------------------------------------------------------------
// Player layouts
// ---------------------------------------------------------------------------

/**
 * Which placed parts are wrong: overlapping, closer than one kerf to another part (the saw would
 * eat into it), or running off the stock.
 */
export function layoutConflicts(
	parts: LayoutRect[],
	stockW: number,
	stockL: number,
	kerf = KERF,
) {
	const e = 1e-6;
	return parts.map((a, i) => {
		if (
			a.x < -e ||
			a.y < -e ||
			a.x + a.w > stockL + e ||
			a.y + a.h > stockW + e
		)
			return true;
		return parts.some((b, j) => {
			if (i === j) return false;
			const gx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w));
			const gy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h));
			return gx < kerf - e && gy < kerf - e;
		});
	});
}

/**
 * Snap a part (size w × h) dropped at (tx, ty): candidate positions follow rows / columns from the
 * stock's edge and from every placed part (one kerf away). Returns the free candidate whose cell
 * holds the tap, else a (conflicting) one holding the tap, else the nearest free one.
 */
export function snapPart(
	tx: number,
	ty: number,
	w: number,
	h: number,
	placed: LayoutRect[],
	stockW: number,
	stockL: number,
	kerf = KERF,
): { x: number; y: number } {
	const axis = (
		t: number,
		size: number,
		max: number,
		starts: number[],
		ends: number[],
	) => {
		const out = new Set<number>();
		const pitch = size + kerf;
		// rows from each left edge going forward, from each right edge going back
		for (const a of starts)
			for (let p = a; p <= max; p += pitch) out.add(Math.round(p * U) / U);
		for (const b of ends)
			for (let p = b - size; p >= -size; p -= pitch)
				out.add(Math.round(p * U) / U);
		return [...out].filter((p) => Math.abs(p + size / 2 - t) < size * 1.5);
	};
	const xs = axis(
		tx,
		w,
		stockL,
		[0, ...placed.map((p) => p.x + p.w + kerf)],
		placed.map((p) => p.x - kerf),
	);
	const ys = axis(
		ty,
		h,
		stockW,
		[0, ...placed.map((p) => p.y + p.h + kerf)],
		placed.map((p) => p.y - kerf),
	);
	const cands: { x: number; y: number; d: number; inside: boolean }[] = [];
	for (const x of xs)
		for (const y of ys)
			cands.push({
				x,
				y,
				d: Math.hypot(x + w / 2 - tx, y + h / 2 - ty),
				inside: tx >= x && tx <= x + w && ty >= y && ty <= y + h,
			});
	if (!cands.length)
		return {
			x: Math.round((tx - w / 2) * 8) / 8,
			y: Math.round((ty - h / 2) * 8) / 8,
		};
	const fits = (c: { x: number; y: number }) =>
		c.x >= 0 &&
		c.y >= 0 &&
		c.x + w <= stockL + 1e-6 &&
		c.y + h <= stockW + 1e-6 &&
		!layoutConflicts([...placed, { ...c, w, h }], stockW, stockL, kerf)[
			placed.length
		];
	cands.sort((a, b) => Number(b.inside) - Number(a.inside) || a.d - b.d);
	// a tap where no part fits still drops one (in red): that's how the player sees it won't fit
	return (
		cands.find((c) => c.inside && fits(c)) ??
		cands.find((c) => c.inside) ??
		cands.find(fits) ??
		cands[0]
	);
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

/** 7.25 → « 7 1/4 », 0.125 → « 1/8 », 96 → « 96 » (nearest 1/16). */
export function formatInches(x: number) {
	const n = Math.round(x * 16);
	const whole = Math.floor(n / 16);
	let num = n % 16;
	let den = 16;
	while (num && num % 2 === 0) {
		num /= 2;
		den /= 2;
	}
	const frac = num ? `${num}/${den}` : "";
	return whole && frac ? `${whole} ${frac}` : whole ? `${whole}` : frac || "0";
}
