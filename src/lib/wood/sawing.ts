/**
 * Log breakdown in the cross-section of the log (mm, pith at the origin, x right, y up).
 * Pieces are convex polygons: the bark disk clipped by half-planes (saw kerfs). Each board is
 * split along its width into runs of the same "zone" (the cut the wood gives there), read from
 * the local angle between the rings and the board face — the colour map of the lessons.
 */
import { BARK_MM, LOG_RADIUS_MM } from "#/lib/games/common";

export type P2 = [number, number];
export type CutZone = "dosse" | "faux_quartier" | "quartier" | "coeur" | "croute";
export type { SawPattern } from "#/lib/learn/types";
import type { SawPattern } from "#/lib/learn/types";

export const R_WOOD = LOG_RADIUS_MM;
export const R_BARK = LOG_RADIUS_MM + BARK_MM;
/** teaching sizes: thick stock so every board reads clearly */
export const BOARD_T = 44;
export const KERF = 6;
/** within this radius the wood is pith / juvenile wood */
export const PITH_R = 22;

/** a half-plane n·p <= c */
export interface Half {
	n: P2;
	c: number;
}

export function disk(r = R_BARK, n = 180): P2[] {
	return Array.from({ length: n }, (_, i) => {
		const a = (i / n) * Math.PI * 2;
		return [r * Math.cos(a), r * Math.sin(a)] as P2;
	});
}

/** Sutherland–Hodgman against one half-plane. */
export function clip(poly: P2[], h: Half): P2[] {
	const out: P2[] = [];
	const f = (p: P2) => h.n[0] * p[0] + h.n[1] * p[1] - h.c;
	for (let i = 0; i < poly.length; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % poly.length];
		const fa = f(a);
		const fb = f(b);
		if (fa <= 0) out.push(a);
		if (fa <= 0 !== fb <= 0) {
			const t = fa / (fa - fb);
			out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
		}
	}
	return out;
}

export const clipAll = (poly: P2[], hs: Half[]) => hs.reduce((p, h) => (p.length ? clip(p, h) : p), poly);

export function area(poly: P2[]) {
	let s = 0;
	for (let i = 0; i < poly.length; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % poly.length];
		s += a[0] * b[1] - b[0] * a[1];
	}
	return Math.abs(s) / 2;
}

export function centroid(poly: P2[]): P2 {
	let x = 0;
	let y = 0;
	let s = 0;
	for (let i = 0; i < poly.length; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % poly.length];
		const k = a[0] * b[1] - b[0] * a[1];
		x += (a[0] + b[0]) * k;
		y += (a[1] + b[1]) * k;
		s += k;
	}
	if (Math.abs(s) < 1e-9) return poly[0] ?? [0, 0];
	return [x / (3 * s), y / (3 * s)];
}

/** Angle (deg, 0..90) between the rings and a face whose width runs along `u`, at point p. */
export function ringAngleAt(p: P2, u: P2) {
	const r = Math.hypot(p[0], p[1]);
	if (r < 1e-6) return 0;
	const c = Math.abs((u[0] * p[0] + u[1] * p[1]) / r);
	return 90 - (Math.acos(Math.min(1, c)) * 180) / Math.PI;
}

export function zoneOfAngle(a: number): CutZone {
	return a < 30 ? "dosse" : a < 60 ? "faux_quartier" : "quartier";
}

export interface ZoneRun {
	zone: CutZone;
	poly: P2[];
}

export interface SawPiece {
	id: string;
	poly: P2[];
	/** width direction of the faces (unit), the normal is (-u.y, u.x) */
	u: P2;
	/** croûte (only one sawn face), cant, or a real board */
	kind: "board" | "croute" | "cant";
	/** dominant zone (by area) */
	zone: CutZone;
	runs: ZoneRun[];
	/** order in which the saw frees this piece (kerf index) */
	order: number;
}

/** A saw kerf drawn on the end of the log: a segment clipped to the log. */
export interface Kerf {
	a: P2;
	b: P2;
	order: number;
}

const dot = (a: P2, b: P2) => a[0] * b[0] + a[1] * b[1];
const perp = (u: P2): P2 => [-u[1], u[0]];

/** Split a board along its width into same-zone runs (slices ~8 mm). */
export function zoneRuns(poly: P2[], u: P2): ZoneRun[] {
	const ts = poly.map((p) => dot(p, u));
	const t0 = Math.min(...ts);
	const t1 = Math.max(...ts);
	const n = Math.max(1, Math.ceil((t1 - t0) / 8));
	const step = (t1 - t0) / n;
	const zones: CutZone[] = [];
	for (let i = 0; i < n; i++) {
		const slice = clipAll(poly, [
			{ n: [-u[0], -u[1]], c: -(t0 + i * step) },
			{ n: u, c: t0 + (i + 1) * step },
		]);
		const c = slice.length ? centroid(slice) : ([0, 0] as P2);
		const nearPith = slice.length > 2 && Math.hypot(c[0], c[1]) < PITH_R + step;
		zones.push(nearPith ? "coeur" : zoneOfAngle(ringAngleAt(c, u)));
	}
	const runs: ZoneRun[] = [];
	let i = 0;
	while (i < n) {
		let j = i;
		while (j + 1 < n && zones[j + 1] === zones[i]) j++;
		const p = clipAll(poly, [
			{ n: [-u[0], -u[1]], c: -(t0 + i * step) },
			{ n: u, c: t0 + (j + 1) * step },
		]);
		if (p.length > 2) runs.push({ zone: zones[i], poly: p });
		i = j + 1;
	}
	return runs;
}

function dominant(runs: ZoneRun[]): CutZone {
	const acc = new Map<CutZone, number>();
	for (const r of runs) acc.set(r.zone, (acc.get(r.zone) ?? 0) + area(r.poly));
	return [...acc.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "dosse";
}

/**
 * Parallel boards of thickness T across a region (half-planes), faces normal to `nrm`.
 * `offset` = distance along nrm of the first kerf; boards are laid from there outwards.
 */
function strips(region: Half[], nrm: P2, from: number, prefix: string, orderBase: number, t = BOARD_T, k = KERF) {
	const pieces: SawPiece[] = [];
	const kerfs: Kerf[] = [];
	const u: P2 = [nrm[1], -nrm[0]];
	const base = clipAll(disk(), region);
	let s = from;
	let i = 0;
	while (s < R_BARK) {
		const poly = clipAll(base, [
			{ n: [-nrm[0], -nrm[1]], c: -s },
			{ n: nrm, c: s + t },
		]);
		if (poly.length > 2 && area(poly) > 250) {
			const outerExists = clipAll(base, [
				{ n: [-nrm[0], -nrm[1]], c: -(s + t - 0.5) },
				{ n: nrm, c: s + t + 0.5 },
			]);
			const croute = outerExists.length < 3 || s + t > R_WOOD;
			const runs = croute ? [] : zoneRuns(poly, u);
			pieces.push({
				id: `${prefix}${i}`,
				poly,
				u,
				kind: croute ? "croute" : "board",
				zone: croute ? "croute" : dominant(runs),
				runs,
				order: orderBase + i,
			});
			// the kerf that frees this piece (its inner face)
			const seg = kerfSegment(base, nrm, s - k / 2);
			if (seg) kerfs.push({ ...seg, order: orderBase + i });
		}
		s += t + k;
		i++;
	}
	return { pieces, kerfs };
}

/** chord of `poly` on the line nrm·p = c */
function kerfSegment(poly: P2[], nrm: P2, c: number): { a: P2; b: P2 } | null {
	const u: P2 = [nrm[1], -nrm[0]];
	const hits: P2[] = [];
	for (let i = 0; i < poly.length; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % poly.length];
		const fa = dot(nrm, a) - c;
		const fb = dot(nrm, b) - c;
		if (fa <= 0 !== fb <= 0) {
			const t = fa / (fa - fb);
			hits.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
		}
	}
	if (hits.length < 2) return null;
	hits.sort((p, q) => dot(p, u) - dot(q, u));
	return { a: hits[0], b: hits[hits.length - 1] };
}

const Q = [
	{ sx: 1, sy: 1 },
	{ sx: -1, sy: 1 },
	{ sx: -1, sy: -1 },
	{ sx: 1, sy: -1 },
];

/** the quarter of the log with signs (sx, sy), minus half a kerf along both splitting cuts */
const quarter = (sx: number, sy: number): Half[] => [
	{ n: [-sx, 0], c: -KERF / 2 },
	{ n: [0, -sy], c: -KERF / 2 },
];

/** the two cuts through the pith that quarter the log */
function quarterKerfs(): Kerf[] {
	return [
		{ a: [-R_BARK, 0], b: [R_BARK, 0], order: 0 },
		{ a: [0, -R_BARK], b: [0, R_BARK], order: 1 },
	];
}

export interface SawResult {
	pieces: SawPiece[];
	kerfs: Kerf[];
}

/**
 * The sawing patterns of the lessons (CEMEQ 5352-04 fig. 1.9 « sciage en plot » and the
 * « méthodes de sciage sur quartier » of fig. 1.10), plus squaring a log (équarrissage).
 */
export function sawLog(pattern: SawPattern): SawResult {
	if (pattern === "plot") {
		// board after board, parallel kerfs, the central board through the pith
		const up = strips([], [0, 1], -BOARD_T / 2, "u", 0);
		const down = strips([], [0, -1], BOARD_T / 2 + KERF, "d", 0);
		const pieces = [...up.pieces, ...down.pieces];
		const kerfs = [...up.kerfs, ...down.kerfs].filter((k) => Math.abs(k.a[1]) > 1);
		// order from the top of the log down, as on the carriage
		const ys = [...new Set(kerfs.map((k) => Math.round(k.a[1])))].sort((a, b) => b - a);
		for (const k of kerfs) k.order = ys.indexOf(Math.round(k.a[1]));
		for (const p of pieces) p.order = ys.findIndex((y) => y < centroid(p.poly)[1]);
		for (const p of pieces) if (p.order < 0) p.order = ys.length;
		return { pieces, kerfs };
	}
	if (pattern === "equarrissage") {
		const s = R_WOOD * 0.66;
		const sq: Half[] = [
			{ n: [1, 0], c: s },
			{ n: [-1, 0], c: s },
			{ n: [0, 1], c: s },
			{ n: [0, -1], c: s },
		];
		const d = disk();
		const cant = clipAll(d, sq);
		const pieces: SawPiece[] = [{ id: "cant", poly: cant, u: [1, 0], kind: "cant", zone: "coeur", runs: [], order: 4 }];
		const sides: { id: string; hs: Half[]; u: P2; order: number }[] = [
			{ id: "c-top", hs: [{ n: [0, -1], c: -s - KERF }], u: [1, 0], order: 0 },
			{ id: "c-bottom", hs: [{ n: [0, 1], c: -s - KERF }], u: [1, 0], order: 1 },
			{ id: "c-left", hs: [{ n: [1, 0], c: -s - KERF }, { n: [0, 1], c: s }, { n: [0, -1], c: s }], u: [0, 1], order: 2 },
			{ id: "c-right", hs: [{ n: [-1, 0], c: -s - KERF }, { n: [0, 1], c: s }, { n: [0, -1], c: s }], u: [0, 1], order: 3 },
		];
		for (const sd of sides) pieces.push({ id: sd.id, poly: clipAll(d, sd.hs), u: sd.u, kind: "croute", zone: "croute", runs: [], order: sd.order });
		const h = s + KERF / 2;
		const kerfs: Kerf[] = [];
		for (const [i, y] of [h, -h].entries()) {
			const seg = kerfSegment(d, [0, 1], y);
			if (seg) kerfs.push({ ...seg, order: i });
		}
		kerfs.push({ a: [-h, -s], b: [-h, s], order: 2 }, { a: [h, -s], b: [h, s], order: 3 });
		return { pieces, kerfs };
	}
	return quarterPattern(pattern);
}

function quarterPattern(pattern: Exclude<SawPattern, "plot" | "equarrissage">): SawResult {
	const pieces: SawPiece[] = [];
	const kerfs: Kerf[] = quarterKerfs();
	let order = 2;
	const push = (r: SawResult) => {
		for (const p of r.pieces) pieces.push({ ...p, order: order + p.order });
		for (const k of r.kerfs) kerfs.push({ ...k, order: order + k.order });
		order += Math.max(0, ...r.pieces.map((p) => p.order)) + 1;
	};
	Q.forEach(({ sx, sy }, qi) => {
		const q = quarter(sx, sy);
		if (pattern === "quartier1") {
			// radial boards, bark to centre; the wedges between them are lost
			const res: SawResult = { pieces: [], kerfs: [] };
			const n = 3;
			for (let i = 0; i < n; i++) {
				const a0 = (Math.PI / 2) * ((i + 0.5) / n);
				const dir: P2 = [Math.cos(a0) * sx, Math.sin(a0) * sy];
				const nrm = perp(dir);
				const hs: Half[] = [
					...q,
					{ n: nrm, c: BOARD_T / 2 },
					{ n: [-nrm[0], -nrm[1]], c: BOARD_T / 2 },
					{ n: [-dir[0], -dir[1]], c: -46 },
				];
				const poly = clipAll(disk(), hs);
				if (poly.length < 3) continue;
				const runs = zoneRuns(poly, dir);
				res.pieces.push({ id: `q${qi}r${i}`, poly, u: dir, kind: "board", zone: dominant(runs), runs, order: i });
				for (const side of [1, -1]) {
					const seg = kerfSegment(clipAll(disk(), [...q, { n: [-dir[0], -dir[1]], c: -46 }]), nrm, (side * BOARD_T) / 2);
					if (seg) res.kerfs.push({ ...seg, order: i });
				}
			}
			push(res);
			return;
		}
		if (pattern === "quartier4") {
			// C4 fig. 1.10, méthode 4: one set of parallel cuts at 45° across the quarter (parallel to its bisector)
			push(strips(q, [Math.SQRT1_2 * sx, -Math.SQRT1_2 * sy], -R_BARK, `q${qi}b`, 0));
			return;
		}
		if (pattern === "quartier2") {
			// méthode 2: three bands of parallel cuts at different angles, each crossing the rays of its band
			for (let k = 0; k < 3; k++) {
				const f0 = (k * Math.PI) / 6;
				const f1 = ((k + 1) * Math.PI) / 6;
				const band: Half[] = [
					...q,
					{ n: [Math.sin(f0) * sx, -Math.cos(f0) * sy], c: 0 },
					{ n: [-Math.sin(f1) * sx, Math.cos(f1) * sy], c: 0 },
				];
				const a = (f0 + f1) / 2 + (80 * Math.PI) / 180;
				push(strips(band, [-Math.sin(a) * sx, Math.cos(a) * sy], -R_BARK, `q${qi}m${k}`, 0));
			}
			return;
		}
		// méthode 3: nested L shapes — horizontal and vertical cuts meeting on the 45° line: every board along the rays
		const nearX: Half = { n: [-sx, sy], c: 0 };
		const nearY: Half = { n: [sx, -sy], c: 0 };
		// half near the x cut: horizontal faces (width along x = radial)
		push(strips([...q, nearX], [0, sy], KERF / 2, `q${qi}h`, 0));
		// half near the y cut: vertical faces
		push(strips([...q, nearY], [sx, 0], KERF / 2, `q${qi}v`, 0));
	});
	return { pieces, kerfs };
}

/** Shrinkage (exaggerated): radial ε_r, tangential ε_t about the pith. */
export function shrinkPoint(p: P2, er: number, et: number, thetaC: number): P2 {
	const r = Math.hypot(p[0], p[1]);
	if (r < 1e-6) return p;
	let th = Math.atan2(p[1], p[0]);
	let d = th - thetaC;
	while (d > Math.PI) d -= Math.PI * 2;
	while (d < -Math.PI) d += Math.PI * 2;
	const r2 = r * (1 - er);
	th = thetaC + (d * (1 - et)) / (1 - er);
	return [r2 * Math.cos(th), r2 * Math.sin(th)];
}

/** resample a polygon's edges (for smooth deformation) */
export function densify(poly: P2[], step = 6): P2[] {
	const out: P2[] = [];
	for (let i = 0; i < poly.length; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % poly.length];
		const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
		for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
	}
	return out;
}
