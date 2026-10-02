/**
 * Orthographic projection of axis-aligned parts (mm), hidden-line classification, sections and
 * isometric polygons. Output 2D coordinates are in model mm with y UP; renderers flip for SVG.
 */
import {
	AXIS_INDEX,
	type Axis3,
	type Furniture,
	isPanel,
	type Part,
	partCenter,
	type V3,
} from "./model";

export type ViewName =
	| "face"
	| "dessus"
	| "dessous"
	| "cote_droit"
	| "cote_gauche"
	| "arriere";
export type P2 = [number, number];

export interface Rect2 {
	x0: number;
	y0: number;
	x1: number;
	y1: number;
}

/** A horizontal or vertical segment. */
export interface Seg {
	a: P2;
	b: P2;
}

/** Signed axis mapping: 2D coordinate = sign * 3D coordinate on `axis`. */
export interface AxisMap {
	u: { axis: Axis3; sign: 1 | -1 };
	v: { axis: Axis3; sign: 1 | -1 };
	/** nearness to the viewer = sign * coordinate on axis */
	n: { axis: Axis3; sign: 1 | -1 };
}

export const VIEW_AXES: Record<ViewName, AxisMap> = {
	face: {
		u: { axis: "x", sign: 1 },
		v: { axis: "y", sign: 1 },
		n: { axis: "z", sign: 1 },
	},
	dessus: {
		u: { axis: "x", sign: 1 },
		v: { axis: "z", sign: -1 },
		n: { axis: "y", sign: 1 },
	},
	cote_droit: {
		u: { axis: "z", sign: -1 },
		v: { axis: "y", sign: 1 },
		n: { axis: "x", sign: 1 },
	},
	cote_gauche: {
		u: { axis: "z", sign: 1 },
		v: { axis: "y", sign: 1 },
		n: { axis: "x", sign: -1 },
	},
	dessous: {
		u: { axis: "x", sign: 1 },
		v: { axis: "z", sign: 1 },
		n: { axis: "y", sign: -1 },
	},
	arriere: {
		u: { axis: "x", sign: -1 },
		v: { axis: "y", sign: 1 },
		n: { axis: "z", sign: -1 },
	},
};

export interface ProjectedPart {
	part: Part;
	/** projected rectangle (mm, y up) */
	rect: Rect2;
	/** nearness of the part's front face (bigger = closer to the viewer) */
	near: number;
	far: number;
	visibleEdges: Seg[];
	hiddenEdges: Seg[];
	/** 0..1 share of the rectangle not covered by nearer parts */
	visibleFraction: number;
	/** a point on the visible area (null if fully hidden) */
	anchor: P2 | null;
	/** for sections: the part is cut by the plane */
	cut?: boolean;
	/** for sections: cut face shows end grain (grain ⟂ plane) */
	endGrain?: boolean;
	/** for sections: 2D direction of the grain on the cut face */
	grain2d?: "u" | "v" | null;
}

export interface Projection {
	view: ViewName | "section";
	axes: AxisMap;
	/** sorted far → near (painter's order) */
	parts: ProjectedPart[];
	bounds: Rect2;
	/** merged visible / hidden line work */
	visible: Seg[];
	hidden: Seg[];
	mirrored: boolean;
}

const EPS = 0.01;

function coord(p: V3, m: { axis: Axis3; sign: 1 | -1 }) {
	return m.sign * p[AXIS_INDEX[m.axis]];
}

function rangeOf(
	min: V3,
	max: V3,
	m: { axis: Axis3; sign: 1 | -1 },
): [number, number] {
	const a = coord(min, m);
	const b = coord(max, m);
	return a < b ? [a, b] : [b, a];
}

/** Map a 3D point into a view's 2D coordinates. */
export function toView(p: V3, axes: AxisMap, mirror = false): P2 {
	const u = coord(p, axes.u);
	return [mirror ? -u : u, coord(p, axes.v)];
}

/** 2D direction (unit vector, y up) of a signed 3D axis in a view, or null if it is the view normal. */
export function axisIn2D(
	axis: Axis3,
	sign: 1 | -1,
	axes: AxisMap,
	mirror = false,
): P2 | null {
	if (axes.u.axis === axis) return [sign * axes.u.sign * (mirror ? -1 : 1), 0];
	if (axes.v.axis === axis) return [0, sign * axes.v.sign];
	return null;
}

function rectUnion(rs: Rect2[]): Rect2 {
	return rs.reduce(
		(b, r) => ({
			x0: Math.min(b.x0, r.x0),
			y0: Math.min(b.y0, r.y0),
			x1: Math.max(b.x1, r.x1),
			y1: Math.max(b.y1, r.y1),
		}),
		{ x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity },
	);
}

type Interval = [number, number];

function subtract(base: Interval[], cut: Interval[]): Interval[] {
	let out = base;
	for (const [c0, c1] of cut) {
		const next: Interval[] = [];
		for (const [a, b] of out) {
			if (c1 <= a + EPS || c0 >= b - EPS) {
				next.push([a, b]);
				continue;
			}
			if (c0 > a + EPS) next.push([a, c0]);
			if (c1 < b - EPS) next.push([c1, b]);
		}
		out = next;
	}
	return out.filter(([a, b]) => b - a > EPS * 10);
}

function unionIntervals(iv: Interval[]): Interval[] {
	const s = [...iv].sort((a, b) => a[0] - b[0]);
	const out: Interval[] = [];
	for (const [a, b] of s) {
		const last = out[out.length - 1];
		if (last && a <= last[1] + EPS) last[1] = Math.max(last[1], b);
		else out.push([a, b]);
	}
	return out;
}

interface Box {
	part: Part;
	min: V3;
	max: V3;
	cut?: boolean;
}

/** Split each rectangle edge into visible / hidden portions given nearer rectangles. */
function classify(items: { rect: Rect2; near: number }[]) {
	return items.map((it, i) => {
		const vis: Seg[] = [];
		const hid: Seg[] = [];
		const { x0, y0, x1, y1 } = it.rect;
		const edges: { h: boolean; c: number; a: number; b: number }[] = [
			{ h: true, c: y0, a: x0, b: x1 },
			{ h: true, c: y1, a: x0, b: x1 },
			{ h: false, c: x0, a: y0, b: y1 },
			{ h: false, c: x1, a: y0, b: y1 },
		];
		for (const e of edges) {
			const hidden: Interval[] = [];
			const coincident: Interval[] = [];
			items.forEach((q, j) => {
				if (j === i || q.near <= it.near + EPS) return;
				const r = q.rect;
				const [lo, hi] = e.h ? [r.y0, r.y1] : [r.x0, r.x1];
				const [s0, s1] = e.h ? [r.x0, r.x1] : [r.y0, r.y1];
				const a = Math.max(e.a, s0);
				const b = Math.min(e.b, s1);
				if (b - a <= EPS) return;
				if (e.c > lo + EPS && e.c < hi - EPS) hidden.push([a, b]);
				else if (Math.abs(e.c - lo) <= EPS || Math.abs(e.c - hi) <= EPS)
					coincident.push([a, b]);
			});
			const hu = unionIntervals(hidden);
			const cu = unionIntervals(coincident);
			const visible = subtract([[e.a, e.b]], [...hu, ...cu]);
			const hiddenOnly = subtract(hu, cu);
			const seg = ([a, b]: Interval): Seg =>
				e.h ? { a: [a, e.c], b: [b, e.c] } : { a: [e.c, a], b: [e.c, b] };
			vis.push(...visible.map(seg));
			hid.push(...hiddenOnly.map(seg));
		}
		// visible area sampling
		const N = 10;
		let count = 0;
		let sx = 0;
		let sy = 0;
		const pts: P2[] = [];
		for (let a = 0; a < N; a++)
			for (let b = 0; b < N; b++) {
				const px = x0 + ((a + 0.5) / N) * (x1 - x0);
				const py = y0 + ((b + 0.5) / N) * (y1 - y0);
				const covered = items.some(
					(q, j) =>
						j !== i &&
						q.near > it.near + EPS &&
						px > q.rect.x0 &&
						px < q.rect.x1 &&
						py > q.rect.y0 &&
						py < q.rect.y1,
				);
				if (!covered) {
					count++;
					sx += px;
					sy += py;
					pts.push([px, py]);
				}
			}
		let anchor: P2 | null = null;
		if (count) {
			const cx = sx / count;
			const cy = sy / count;
			let best = Infinity;
			for (const p of pts) {
				const d = (p[0] - cx) ** 2 + (p[1] - cy) ** 2;
				if (d < best) {
					best = d;
					anchor = p;
				}
			}
		}
		return { vis, hid, visibleFraction: count / (N * N), anchor };
	});
}

/** Merge collinear overlapping segments; hidden portions under visible lines are dropped. */
function mergeSegments(visible: Seg[], hidden: Seg[]) {
	const key = (s: Seg) => {
		const h = Math.abs(s.a[1] - s.b[1]) < EPS;
		return {
			h,
			c: h ? s.a[1] : s.a[0],
			iv: (h ? [s.a[0], s.b[0]] : [s.a[1], s.b[1]]).sort(
				(a, b) => a - b,
			) as Interval,
		};
	};
	const group = (segs: Seg[]) => {
		const m = new Map<string, { h: boolean; c: number; ivs: Interval[] }>();
		for (const s of segs) {
			const k = key(s);
			const id = `${k.h ? "h" : "v"}${Math.round(k.c * 100)}`;
			const g = m.get(id) ?? { h: k.h, c: k.c, ivs: [] };
			g.ivs.push(k.iv);
			m.set(id, g);
		}
		for (const g of m.values()) g.ivs = unionIntervals(g.ivs);
		return m;
	};
	const vg = group(visible);
	const hg = group(hidden);
	for (const [id, g] of hg) {
		const v = vg.get(id);
		if (v) g.ivs = subtract(g.ivs, v.ivs);
	}
	const out = (m: Map<string, { h: boolean; c: number; ivs: Interval[] }>) =>
		[...m.values()].flatMap((g) =>
			g.ivs.map(
				([a, b]): Seg =>
					g.h ? { a: [a, g.c], b: [b, g.c] } : { a: [g.c, a], b: [g.c, b] },
			),
		);
	return { visible: out(vg), hidden: out(hg) };
}

function projectBoxes(
	boxes: Box[],
	axes: AxisMap,
	view: Projection["view"],
	mirror: boolean,
	plane?: { axis: Axis3 },
): Projection {
	const items = boxes.map((bx) => {
		let [x0, x1] = rangeOf(bx.min, bx.max, axes.u);
		if (mirror) [x0, x1] = [-x1, -x0];
		const [y0, y1] = rangeOf(bx.min, bx.max, axes.v);
		const [far, near] = rangeOf(bx.min, bx.max, axes.n);
		return { bx, rect: { x0, y0, x1, y1 }, near, far };
	});
	const cls = classify(items);
	const parts: ProjectedPart[] = items.map((it, i) => {
		const pp: ProjectedPart = {
			part: it.bx.part,
			rect: it.rect,
			near: it.near,
			far: it.far,
			visibleEdges: cls[i].vis,
			hiddenEdges: cls[i].hid,
			visibleFraction: cls[i].visibleFraction,
			anchor: cls[i].anchor,
		};
		if (plane && it.bx.cut) {
			const g = it.bx.part.grain;
			pp.cut = true;
			pp.endGrain = !isPanel(it.bx.part.material) && g === plane.axis;
			pp.grain2d = g === axes.u.axis ? "u" : g === axes.v.axis ? "v" : null;
		}
		return pp;
	});
	parts.sort((a, b) => a.near - b.near || a.far - b.far);
	const merged = mergeSegments(
		parts.flatMap((p) => p.visibleEdges),
		parts.flatMap((p) => p.hiddenEdges),
	);
	return {
		view,
		axes,
		parts,
		bounds: rectUnion(parts.map((p) => p.rect)),
		...merged,
		mirrored: mirror,
	};
}

/** Orthographic view of the furniture. */
export function projectView(
	f: Furniture,
	view: ViewName,
	opts: { mirror?: boolean } = {},
): Projection {
	return projectBoxes(
		f.parts.map((p) => ({ part: p, min: p.min, max: p.max })),
		VIEW_AXES[view],
		view,
		!!opts.mirror,
	);
}

export interface SectionPlane {
	axis: Axis3;
	/** plane position in mm (furniture coordinates) */
	at: number;
}

/** Axis mapping used for a section looking along `look * axis`. */
export function sectionAxes(axis: Axis3, look: 1 | -1): AxisMap {
	const n = { axis, sign: -look as 1 | -1 };
	if (axis === "z")
		return {
			u: { axis: "x", sign: look === -1 ? 1 : -1 },
			v: { axis: "y", sign: 1 },
			n,
		};
	if (axis === "x")
		return {
			u: { axis: "z", sign: look === -1 ? -1 : 1 },
			v: { axis: "y", sign: 1 },
			n,
		};
	return {
		u: { axis: "x", sign: 1 },
		v: { axis: "z", sign: look === -1 ? -1 : 1 },
		n,
	};
}

/**
 * Section: parts crossing the plane are cut (their cut face is the nearest thing), parts entirely
 * beyond the plane (in the look direction) are seen, parts on the viewer's side are removed.
 * `look` = direction of sight along the axis (−1: looking toward −axis).
 */
export function sectionView(
	f: Furniture,
	plane: SectionPlane,
	look: 1 | -1,
	opts: { mirror?: boolean } = {},
): Projection {
	const i = AXIS_INDEX[plane.axis];
	const boxes: Box[] = [];
	for (const p of f.parts) {
		const lo = p.min[i];
		const hi = p.max[i];
		const beyond = look === -1 ? hi <= plane.at + EPS : lo >= plane.at - EPS;
		const crosses = lo < plane.at - EPS && hi > plane.at + EPS;
		if (!beyond && !crosses) continue;
		if (crosses) {
			const min = [...p.min] as V3;
			const max = [...p.max] as V3;
			if (look === -1) max[i] = plane.at;
			else min[i] = plane.at;
			boxes.push({ part: p, min, max, cut: true });
		} else boxes.push({ part: p, min: p.min, max: p.max });
	}
	return projectBoxes(
		boxes,
		sectionAxes(plane.axis, look),
		"section",
		!!opts.mirror,
		plane,
	);
}

/** Useful default section planes (through the middle, avoiding exact part faces). */
export function defaultSectionPlane(f: Furniture, axis: Axis3): SectionPlane {
	const i = AXIS_INDEX[axis];
	let at = f.size[i] / 2;
	const faces = f.parts.flatMap((p) => [p.min[i], p.max[i]]);
	while (faces.some((c) => Math.abs(c - at) < 1)) at += 3;
	return { axis, at };
}

// ---------------------------------------------------------------------------
// Dimensions helpers
// ---------------------------------------------------------------------------

export function overallDims(f: Furniture) {
	return { width: f.size[0], height: f.size[1], depth: f.size[2] };
}

/** Distinct coordinates (mm) of visible edges across the view along u (vertical lines) or v (horizontal lines). */
export function visibleBreakpoints(pr: Projection, dir: "u" | "v") {
	const cs = pr.visible
		.filter((s) =>
			dir === "u"
				? Math.abs(s.a[0] - s.b[0]) < EPS
				: Math.abs(s.a[1] - s.b[1]) < EPS,
		)
		.map((s) => (dir === "u" ? s.a[0] : s.a[1]));
	const b = pr.bounds;
	cs.push(dir === "u" ? b.x0 : b.y0, dir === "u" ? b.x1 : b.y1);
	const sorted = [...new Set(cs.map((c) => Math.round(c * 10) / 10))].sort(
		(a, b) => a - b,
	);
	return sorted.filter((c, k) => k === 0 || c - sorted[k - 1] > 0.5);
}

/** Symmetry of the projected outline about the vertical / horizontal centre line. */
export function symmetry(pr: Projection) {
	const b = pr.bounds;
	const cx = (b.x0 + b.x1) / 2;
	const cy = (b.y0 + b.y1) / 2;
	const key = (r: Rect2) =>
		`${Math.round(r.x0)},${Math.round(r.y0)},${Math.round(r.x1)},${Math.round(r.y1)}`;
	const set = new Set(pr.parts.map((p) => key(p.rect)));
	const mx = pr.parts.every((p) =>
		set.has(
			key({
				x0: 2 * cx - p.rect.x1,
				x1: 2 * cx - p.rect.x0,
				y0: p.rect.y0,
				y1: p.rect.y1,
			}),
		),
	);
	const my = pr.parts.every((p) =>
		set.has(
			key({
				x0: p.rect.x0,
				x1: p.rect.x1,
				y0: 2 * cy - p.rect.y1,
				y1: 2 * cy - p.rect.y0,
			}),
		),
	);
	return { vertical: mx, horizontal: my, cx, cy };
}

/** Position of a part in furniture coordinates (min corner and centre), e.g. for "height of the shelf" questions. */
export function partPosition(p: Part) {
	return { min: p.min, max: p.max, center: partCenter(p) };
}

// ---------------------------------------------------------------------------
// Isometric
// ---------------------------------------------------------------------------

const C30 = Math.cos(Math.PI / 6);
const S30 = 0.5;

/** Isometric projection seen from front-right-above (y up). */
export function iso(p: V3): P2 {
	return [(p[0] - p[2]) * C30, p[1] - (p[0] + p[2]) * S30];
}

export interface IsoPart {
	part: Part;
	top: P2[];
	front: P2[];
	right: P2[];
}

/** Painter-sorted isometric faces (top, front +z, right +x) of every part. */
export function isoProject(
	f: Furniture,
	opts: { explode?: number } = {},
): { parts: IsoPart[]; bounds: Rect2 } {
	const ex = opts.explode ?? 0;
	const c: V3 = [f.size[0] / 2, f.size[1] / 2, f.size[2] / 2];
	const boxes = f.parts.map((p) => {
		const pc = partCenter(p);
		const off = [0, 1, 2].map((k) => (pc[k] - c[k]) * ex) as V3;
		return {
			part: p,
			min: p.min.map((v, k) => v + off[k]) as V3,
			max: p.max.map((v, k) => v + off[k]) as V3,
		};
	});
	// topological painter's order: A before B if A is on the far side of B along some axis
	const n = boxes.length;
	const before = boxes.map(() => new Set<number>());
	const indeg = new Array(n).fill(0);
	for (let a = 0; a < n; a++)
		for (let b = 0; b < n; b++) {
			if (a === b) continue;
			const A = boxes[a];
			const B = boxes[b];
			let aFirst = false;
			let bFirst = false;
			for (let k = 0; k < 3; k++) {
				if (A.max[k] <= B.min[k] + EPS) aFirst = true;
				if (B.max[k] <= A.min[k] + EPS) bFirst = true;
			}
			if (aFirst && !bFirst && !before[a].has(b)) {
				before[a].add(b);
				indeg[b]++;
			}
		}
	const depth = (i: number) =>
		boxes[i].max[0] + boxes[i].max[1] + boxes[i].max[2];
	const order: number[] = [];
	const done = new Array(n).fill(false);
	while (order.length < n) {
		let pick = -1;
		for (let i = 0; i < n; i++)
			if (!done[i] && indeg[i] === 0 && (pick < 0 || depth(i) < depth(pick)))
				pick = i;
		if (pick < 0)
			for (let i = 0; i < n; i++)
				if (!done[i] && (pick < 0 || depth(i) < depth(pick))) pick = i;
		done[pick] = true;
		order.push(pick);
		for (const b of before[pick]) indeg[b]--;
	}
	const parts: IsoPart[] = order.map((i) => {
		const { min: m, max: M, part } = boxes[i];
		return {
			part,
			top: [
				iso([m[0], M[1], m[2]]),
				iso([M[0], M[1], m[2]]),
				iso([M[0], M[1], M[2]]),
				iso([m[0], M[1], M[2]]),
			],
			front: [
				iso([m[0], m[1], M[2]]),
				iso([M[0], m[1], M[2]]),
				iso([M[0], M[1], M[2]]),
				iso([m[0], M[1], M[2]]),
			],
			right: [
				iso([M[0], m[1], m[2]]),
				iso([M[0], m[1], M[2]]),
				iso([M[0], M[1], M[2]]),
				iso([M[0], M[1], m[2]]),
			],
		};
	});
	const pts = parts.flatMap((p) => [...p.top, ...p.front, ...p.right]);
	const bounds = {
		x0: Math.min(...pts.map((p) => p[0])),
		y0: Math.min(...pts.map((p) => p[1])),
		x1: Math.max(...pts.map((p) => p[0])),
		y1: Math.max(...pts.map((p) => p[1])),
	};
	return { parts, bounds };
}
