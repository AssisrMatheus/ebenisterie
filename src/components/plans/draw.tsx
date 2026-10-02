/**
 * Shared SVG view builder: turns a Projection into line work, fills, hatches, dimensions, circled
 * letters, cutting-plane marks and a title. Coordinates: model mm, SVG y = −model y.
 */
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { DataLang } from "#/lib/i18n";
import { formatLength, PLAN, type Units } from "#/lib/plans/conventions";
import {
	AXIS_INDEX,
	type Furniture,
	isHighlighted,
	type Part,
	partLabel,
} from "#/lib/plans/model";
import {
	axisIn2D,
	type Projection,
	type ProjectedPart,
	type SectionPlane,
	type Seg,
	symmetry,
	visibleBreakpoints,
} from "#/lib/plans/project";
import {
	type Box,
	Dimension,
	dimTextDepth,
	emptyBox,
	grow,
	textWidth,
} from "./Dimension";
import { Hatch, hatchKindFor } from "./hatch";

export type Highlight = string | readonly string[] | null | undefined;
export type DimsMode = "overall" | "parts" | "none";

export interface CutPlaneMark {
	plane: SectionPlane;
	/** direction of sight along the plane axis (−1: looking toward −axis) */
	look: 1 | -1;
	/** letter; the line is labelled « A-A » style (default 'A') */
	label?: string;
}

export interface DrawCtx {
	/** model mm per paper mm */
	u: number;
	lang: DataLang;
	units: Units;
	/** unique id prefix for clip paths */
	idp: string;
	textScale: number;
}

export interface BuildOpts {
	highlight?: Highlight;
	onPartClick?: (p: Part) => void;
	showHidden: boolean;
	showCenterLines: boolean;
	dims: DimsMode;
	dimSides: { h: "bottom" | "top" | null; v: "left" | "right" | null };
	/** show circled letters */
	bubbles: boolean;
	/** limit letters to these repères (default: all visible) */
	bubbleReperes?: Set<number>;
	/** show part names next to the letters */
	labels: boolean;
	/** letter column(s); "both" splits parts left / right of the centre */
	bubbleSide: "right" | "left" | "both";
	cutPlane?: CutPlaneMark;
	title?: string | null;
	/** hatch the cut parts (sections) */
	section: boolean;
}

export interface Built {
	node: ReactNode;
	/** geometry box (SVG space) */
	geom: Box;
	/** geometry + annotations */
	bounds: Box;
}

const C = PLAN.colors;
const L = PLAN.lines;

function segPath(segs: Seg[]) {
	return segs.map((s) => `M${s.a[0]},${-s.a[1]}L${s.b[0]},${-s.b[1]}`).join("");
}

export function svgRect(p: ProjectedPart): Box {
	return { x0: p.rect.x0, y0: -p.rect.y1, x1: p.rect.x1, y1: -p.rect.y0 };
}

/** Best instance (largest visible area) of each repère in a projection. */
export function bestInstances(pr: Projection) {
	const best = new Map<number, { pp: ProjectedPart; area: number }>();
	for (const pp of pr.parts) {
		const area =
			(pp.rect.x1 - pp.rect.x0) *
			(pp.rect.y1 - pp.rect.y0) *
			pp.visibleFraction;
		const cur = best.get(pp.part.repere);
		// ties (identical parts, e.g. left/right): prefer the one nearest the letters (right side)
		const tie = cur && Math.abs(area - cur.area) <= cur.area * 0.05;
		if (!cur || (tie ? pp.rect.x1 > cur.pp.rect.x1 : area > cur.area))
			best.set(pp.part.repere, { pp, area });
	}
	return best;
}

function segmentsCross(a: SP2, b: SP2, c: SP2, d: SP2) {
	const o = (p: SP2, q: SP2, r: SP2) =>
		Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
	return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
}
type SP2 = [number, number];

/**
 * Chain breakpoints: keep segments at least `min` long; a short first / last segment (≥ `minEnd`,
 * e.g. a top thickness or an overhang) is kept and dimensioned with its value outside.
 */
function chain(xs: number[], min: number, minEnd: number) {
	if (xs.length < 3) return xs;
	const n = xs.length;
	const head = xs[1] - xs[0] < min && xs[1] - xs[0] >= minEnd && n > 3;
	const tail =
		xs[n - 1] - xs[n - 2] < min && xs[n - 1] - xs[n - 2] >= minEnd && n > 3;
	const lo = head ? xs[1] : xs[0];
	const hi = tail ? xs[n - 2] : xs[n - 1];
	const mid = xs.filter((x) => x > lo && x < hi);
	const out = head ? [xs[0], lo] : [lo];
	for (const x of mid)
		if (x - out[out.length - 1] >= min && hi - x >= min) out.push(x);
	out.push(hi);
	if (tail) out.push(xs[n - 1]);
	return out;
}

export function buildView(pr: Projection, ctx: DrawCtx, o: BuildOpts): Built {
	const { u, lang, units, idp, textScale } = ctx;
	const parts = pr.parts;
	const b = pr.bounds;
	const geom: Box = { x0: b.x0, y0: -b.y1, x1: b.x1, y1: -b.y0 };
	const bounds: Box = { ...geom };
	const out: ReactNode[] = [];

	// 1. paper fills in painter's order (far → near)
	out.push(
		<g key="fill">
			{parts.map((pp) => {
				const r = svgRect(pp);
				return (
					<rect
						key={pp.part.id}
						x={r.x0}
						y={r.y0}
						width={r.x1 - r.x0}
						height={r.y1 - r.y0}
						fill={pp.cut ? C.cut : C.paper}
					/>
				);
			})}
		</g>,
	);

	// 2. highlight (drawn over nearer parts so hidden highlighted parts still show)
	const hl = parts.filter((pp) => isHighlighted(pp.part, o.highlight));
	if (hl.length)
		out.push(
			<g key="hl">
				{hl.map((pp) => {
					const r = svgRect(pp);
					return (
						<rect
							key={pp.part.id}
							x={r.x0}
							y={r.y0}
							width={r.x1 - r.x0}
							height={r.y1 - r.y0}
							fill={C.highlight}
							fillOpacity={pp.visibleFraction > 0.98 ? 0.85 : 0.6}
						/>
					);
				})}
			</g>,
		);

	// 3. hatching of cut faces
	if (o.section)
		out.push(
			<g key="hatch">
				{parts
					.filter((pp) => pp.cut)
					.map((pp) => {
						const r = svgRect(pp);
						const kind = hatchKindFor(pp.part.material, !!pp.endGrain);
						const dir =
							pp.grain2d === "v"
								? "v"
								: pp.grain2d === "u"
									? "h"
									: r.x1 - r.x0 >= r.y1 - r.y0
										? "h"
										: "v";
						// plies / fibres run along the panel's long side
						const pdir =
							kind === "plywood"
								? r.x1 - r.x0 >= r.y1 - r.y0
									? "h"
									: "v"
								: dir;
						return (
							<Hatch
								key={pp.part.id}
								box={r}
								kind={kind}
								dir={pdir}
								u={u}
								id={`${idp}-h-${pp.part.id}`}
								seed={pp.part.id}
							/>
						);
					})}
			</g>,
		);

	// 4. hidden lines (thin dashed) — drawn after fills so they show inside nearer parts
	if (o.showHidden && pr.hidden.length)
		out.push(
			<path
				key="hidden"
				d={segPath(pr.hidden)}
				stroke={C.ink}
				strokeWidth={L.hidden.width * u}
				strokeDasharray={L.hidden.dash.map((d) => d * u).join(" ")}
				fill="none"
			/>,
		);

	// 5. visible lines (medium), cut outlines (thick)
	out.push(
		<path
			key="visible"
			d={segPath(pr.visible)}
			stroke={C.ink}
			strokeWidth={L.visible.width * u}
			strokeLinecap="square"
			fill="none"
		/>,
	);
	const cuts = parts.filter((pp) => pp.cut);
	if (cuts.length)
		out.push(
			<g
				key="cut"
				fill="none"
				stroke={C.ink}
				strokeWidth={L.cut.width * u}
				strokeLinejoin="miter"
			>
				{cuts.map((pp) => {
					const r = svgRect(pp);
					return (
						<rect
							key={pp.part.id}
							x={r.x0}
							y={r.y0}
							width={r.x1 - r.x0}
							height={r.y1 - r.y0}
						/>
					);
				})}
			</g>,
		);

	// 6. centre lines (thin chain) on symmetric outlines
	if (o.showCenterLines) {
		const sym = symmetry(pr);
		const ov = L.center.overshoot * u;
		const dash = L.center.dash.map((d) => d * u).join(" ");
		const d: string[] = [];
		if (sym.vertical) d.push(`M${sym.cx},${geom.y0 - ov}V${geom.y1 + ov}`);
		if (sym.horizontal && pr.view === "dessus")
			d.push(`M${geom.x0 - ov},${-sym.cy}H${geom.x1 + ov}`);
		if (d.length) {
			out.push(
				<path
					key="axis"
					d={d.join("")}
					stroke={C.ink}
					strokeWidth={L.center.width * u}
					strokeDasharray={dash}
					fill="none"
				/>,
			);
			grow(
				bounds,
				geom.x0 - (sym.horizontal ? ov : 0),
				geom.y0 - ov,
				geom.x1 + (sym.horizontal ? ov : 0),
				geom.y1 + ov,
			);
		}
	}

	// 7. cutting-plane marks
	let cutOrient: "h" | "v" | null = null;
	if (o.cutPlane) {
		const cp = o.cutPlane;
		const ax = pr.axes;
		const letter = cp.label ?? "A";
		const i2 = axisIn2D(cp.plane.axis, cp.look, ax, pr.mirrored);
		const isU = ax.u.axis === cp.plane.axis;
		const isV = ax.v.axis === cp.plane.axis;
		if (i2 && (isU || isV)) {
			cutOrient = isU ? "v" : "h";
			const ov = L.cutPlane.overshoot * u;
			const coord = (isU ? ax.u.sign : ax.v.sign) * cp.plane.at;
			const dir: [number, number] = [i2[0], -i2[1]];
			let e0: [number, number];
			let e1: [number, number];
			if (isU) {
				const x = pr.mirrored ? -coord : coord;
				e0 = [x, geom.y0 - ov];
				e1 = [x, geom.y1 + ov];
			} else {
				const y = -coord;
				e0 = [geom.x0 - ov, y];
				e1 = [geom.x1 + ov, y];
			}
			const al = L.cutPlane.arrowLen * u;
			const th = PLAN.text.title * textScale * u;
			const marks = [e0, e1].map((e, k) => {
				const tip: [number, number] = [e[0] + dir[0] * al, e[1] + dir[1] * al];
				const hl2 = PLAN.arrow.length * u * 1.3;
				const hw = PLAN.arrow.width * u * 0.75;
				const base: [number, number] = [
					tip[0] - dir[0] * hl2,
					tip[1] - dir[1] * hl2,
				];
				const n: [number, number] = [-dir[1] * hw, dir[0] * hw];
				const lp: [number, number] = [
					tip[0] + dir[0] * th * 0.9,
					tip[1] + dir[1] * th * 0.9 + th * 0.35,
				];
				// keep the letter beside the arrow, outside the line end
				const along: [number, number] = isU
					? [0, k === 0 ? -1 : 1]
					: [k === 0 ? -1 : 1, 0];
				const lx = lp[0] + along[0] * th * 0.2;
				const ly = lp[1] + along[1] * th * 0.2;
				grow(bounds, e[0], e[1], tip[0], tip[1]);
				grow(bounds, lx - th * 0.5, ly - th, lx + th * 0.5, ly + th * 0.3);
				return (
					<g key={k}>
						<path
							d={`M${e[0]},${e[1]}L${base[0]},${base[1]}`}
							stroke={C.ink}
							strokeWidth={L.cutPlane.width * u * 0.7}
						/>
						<path
							d={`M${tip[0]},${tip[1]}L${base[0] + n[0]},${base[1] + n[1]}L${base[0] - n[0]},${base[1] - n[1]}Z`}
							fill={C.ink}
						/>
						<text
							x={lx}
							y={ly}
							textAnchor="middle"
							fontFamily={PLAN.text.font}
							fontWeight={800}
							fontSize={th}
							fill={C.ink}
						>
							{letter}
						</text>
					</g>
				);
			});
			out.push(
				<g key="cutplane">
					<path
						d={`M${e0[0]},${e0[1]}L${e1[0]},${e1[1]}`}
						stroke={C.ink}
						strokeWidth={L.cutPlane.width * u}
						strokeDasharray={L.cutPlane.dash.map((d) => d * u).join(" ")}
						fill="none"
					/>
					{marks}
				</g>,
			);
		}
	}

	// 8. dimensions
	const dimEls: ReactNode[] = [];
	if (o.dims !== "none") {
		const first0 = PLAN.dims.firstOffset * u;
		// keep dimensions clear of the cutting-plane arrows and letters
		const cutRoom =
			(L.cutPlane.overshoot + PLAN.text.title * textScale + 2) * u;
		const firstFor = (d: "h" | "v") =>
			cutOrient === (d === "h" ? "v" : "h")
				? Math.max(first0, cutRoom)
				: first0;
		const step = PLAN.dims.rowSpacing * u;
		const minSeg = PLAN.dims.minChainSegment * u;
		const minEnd = 1.2 * u;
		const td = dimTextDepth(u, textScale);
		const ext = PLAN.lines.extension.overshoot * u;
		const common = { u, units, lang, textScale };
		// extreme outline point (SVG) toward a side, at a given coordinate
		const edgeAt = (side: "bottom" | "top" | "left" | "right", c: number) => {
			let best = side === "bottom" || side === "right" ? -Infinity : Infinity;
			for (const pp of parts) {
				if (pp.visibleFraction <= 0) continue;
				const r = svgRect(pp);
				if (side === "bottom" || side === "top") {
					if (c < r.x0 - 0.01 || c > r.x1 + 0.01) continue;
					best =
						side === "bottom" ? Math.max(best, r.y1) : Math.min(best, r.y0);
				} else {
					if (c < r.y0 - 0.01 || c > r.y1 + 0.01) continue;
					best = side === "right" ? Math.max(best, r.x1) : Math.min(best, r.x0);
				}
			}
			return Number.isFinite(best)
				? best
				: side === "bottom"
					? geom.y1
					: side === "top"
						? geom.y0
						: side === "left"
							? geom.x0
							: geom.x1;
		};
		// values that don't fit between their extension lines sit outside: include them in the bounds
		const aL = PLAN.arrow.length * u;
		const th = PLAN.text.dim * textScale * u;
		const growOutside = (
			lo: number,
			hi: number,
			atLo: boolean,
			d: "h" | "v",
		) => {
			const tw = textWidth(formatLength(hi - lo, units, lang), th);
			if (hi - lo >= tw + 2 * aL + 1.6 * u) return;
			const reach = tw + 2 * aL + 2.5 * u;
			const c = atLo ? lo - reach : hi + reach;
			if (d === "h") grow(bounds, c, geom.y0);
			else grow(bounds, geom.x0, c);
		};
		if (o.dimSides.h) {
			const side = o.dimSides.h;
			const sgn = side === "bottom" ? 1 : -1;
			const base = side === "bottom" ? geom.y1 : geom.y0;
			const rows: number[][] = [];
			if (o.dims === "parts") {
				const xs = chain(visibleBreakpoints(pr, "u"), minSeg, minEnd);
				if (xs.length >= 3) rows.push(xs);
			}
			rows.push([geom.x0, geom.x1]);
			const first = firstFor("h");
			rows.forEach((xs, k) => {
				const at = base + sgn * (first + k * step);
				for (let i = 0; i < xs.length - 1; i++) {
					growOutside(xs[i], xs[i + 1], i === 0 && xs.length > 2, "h");
					const ya = edgeAt(side, xs[i] + 0.01);
					const yb = edgeAt(side, xs[i + 1] - 0.01);
					dimEls.push(
						<Dimension
							key={`h${k}-${i}`}
							a={[xs[i], ya]}
							b={[xs[i + 1], yb]}
							dir="h"
							at={at}
							outside={i === 0 && xs.length > 2 ? "lo" : "hi"}
							{...common}
						/>,
					);
				}
				grow(bounds, geom.x0, side === "bottom" ? at + ext : at - td);
			});
		}
		if (o.dimSides.v) {
			const side = o.dimSides.v;
			const sgn = side === "right" ? 1 : -1;
			const base = side === "right" ? geom.x1 : geom.x0;
			const rows: number[][] = [];
			if (o.dims === "parts") {
				const ys = chain(
					visibleBreakpoints(pr, "v")
						.map((y) => -y)
						.sort((a, c) => a - c),
					minSeg,
					minEnd,
				);
				if (ys.length >= 3) rows.push(ys);
			}
			rows.push([geom.y0, geom.y1]);
			const first = firstFor("v");
			rows.forEach((ys, k) => {
				const at = base + sgn * (first + k * step);
				for (let i = 0; i < ys.length - 1; i++) {
					growOutside(ys[i], ys[i + 1], i === 0 && ys.length > 2, "v");
					const xa = edgeAt(side, ys[i] + 0.01);
					const xb = edgeAt(side, ys[i + 1] - 0.01);
					dimEls.push(
						<Dimension
							key={`v${k}-${i}`}
							a={[xa, ys[i]]}
							b={[xb, ys[i + 1]]}
							dir="v"
							at={at}
							outside={i === 0 && ys.length > 2 ? "lo" : "hi"}
							{...common}
						/>,
					);
				}
				grow(bounds, side === "right" ? at + ext : at - td, geom.y0);
			});
		}
	}
	if (dimEls.length) out.push(<g key="dims">{dimEls}</g>);

	// 9. circled letters (repères) + optional names
	if (o.bubbles || o.labels) {
		const R = PLAN.bubbles.radius * textScale * u;
		const best = bestInstances(pr);
		const items: { part: Part; anchor: [number, number] }[] = [];
		for (const [rep, { pp }] of best) {
			if (o.bubbleReperes && !o.bubbleReperes.has(rep)) continue;
			let a = pp.anchor;
			if (!a) {
				if (!o.showHidden) continue;
				a = [(pp.rect.x0 + pp.rect.x1) / 2, (pp.rect.y0 + pp.rect.y1) / 2];
			}
			items.push({ part: pp.part, anchor: [a[0], -a[1]] });
		}
		const gap = 2 * R + PLAN.bubbles.spacing * u;
		const lh = PLAN.text.label * textScale * u;
		const cxMid = (geom.x0 + geom.x1) / 2;
		const colXs = {
			right: bounds.x1 + PLAN.bubbles.offset * u + R,
			left: bounds.x0 - PLAN.bubbles.offset * u - R,
		};
		const sides: ("left" | "right")[] =
			o.bubbleSide === "both" ? ["left", "right"] : [o.bubbleSide];
		const els: ReactNode[] = [];
		for (const side of sides) {
			const col = items
				.filter(
					(it) =>
						o.bubbleSide !== "both" ||
						(side === "left") === it.anchor[0] < cxMid,
				)
				.sort((a, c) => a.anchor[1] - c.anchor[1]);
			const ys = col.map((it) => it.anchor[1]);
			for (let i = 1; i < ys.length; i++)
				ys[i] = Math.max(ys[i], ys[i - 1] + gap);
			if (ys.length) {
				const over = ys[ys.length - 1] - col[col.length - 1].anchor[1];
				for (let i = 0; i < ys.length; i++) ys[i] -= over / 2;
				for (let i = 1; i < ys.length; i++)
					ys[i] = Math.max(ys[i], ys[i - 1] + gap);
			}
			const colX = colXs[side];
			const right = side === "right";
			// untangle leaders: swap neighbouring slots whose leaders cross
			for (let pass = 0; pass < col.length; pass++) {
				let swapped = false;
				for (let i = 0; i + 1 < col.length; i++) {
					if (
						segmentsCross(col[i].anchor, [colX, ys[i]], col[i + 1].anchor, [
							colX,
							ys[i + 1],
						])
					) {
						[col[i], col[i + 1]] = [col[i + 1], col[i]];
						swapped = true;
					}
				}
				if (!swapped) break;
			}
			col.forEach((it, i) => {
				const cx = colX;
				const cy = ys[i];
				const [ax, ay] = it.anchor;
				const dx = ax - cx;
				const dy = ay - cy;
				const len = Math.hypot(dx, dy) || 1;
				const sx = cx + (dx / len) * R;
				const sy = cy + (dy / len) * R;
				const name = o.labels ? partLabel(it.part, lang) : "";
				const tx = right
					? cx + (o.bubbles ? R + 1.2 * u : 0)
					: cx - (o.bubbles ? R + 1.2 * u : 0);
				const tw = textWidth(name, lh);
				grow(bounds, cx - R, cy - R, cx + R, cy + R);
				if (name)
					grow(bounds, right ? tx + tw : tx - tw, cy - lh, tx, cy + lh * 0.4);
				const hlOn = isHighlighted(it.part, o.highlight);
				els.push(
					<g key={it.part.repere}>
						<path
							d={`M${ax},${ay}L${sx},${sy}`}
							stroke={C.ink}
							strokeWidth={L.leader.width * u}
						/>
						<circle cx={ax} cy={ay} r={PLAN.bubbles.dot * u} fill={C.ink} />
						{o.bubbles && (
							<>
								<circle
									cx={cx}
									cy={cy}
									r={R}
									fill={hlOn ? C.highlight : C.paper}
									stroke={C.ink}
									strokeWidth={L.visible.width * u * 0.8}
								/>
								<text
									x={cx}
									y={cy + PLAN.text.bubble * textScale * u * 0.36}
									textAnchor="middle"
									fontFamily={PLAN.text.font}
									fontWeight={800}
									fontSize={PLAN.text.bubble * textScale * u}
									fill={C.ink}
								>
									{it.part.letter}
								</text>
							</>
						)}
						{name && (
							<text
								x={tx}
								y={cy + lh * 0.35}
								textAnchor={right ? "start" : "end"}
								fontFamily={PLAN.text.font}
								fontWeight={600}
								fontSize={lh}
								fill={C.ink}
							>
								{name}
							</text>
						)}
					</g>,
				);
			});
		}
		out.push(<g key="bubbles">{els}</g>);
	}

	// 10. tappable hit areas (nearest part on top; thin parts get a fat stroke)
	if (o.onPartClick) {
		const click = o.onPartClick;
		const thinFirst = [...parts].sort((a, c) => {
			const ta =
				Math.min(a.rect.x1 - a.rect.x0, a.rect.y1 - a.rect.y0) < 6 * u ? 1 : 0;
			const tc =
				Math.min(c.rect.x1 - c.rect.x0, c.rect.y1 - c.rect.y0) < 6 * u ? 1 : 0;
			return ta - tc || a.near - c.near;
		});
		out.push(
			<g key="hit">
				{thinFirst.map((pp) => {
					const r = svgRect(pp);
					const thinPart = Math.min(r.x1 - r.x0, r.y1 - r.y0) < 6 * u;
					return (
						<rect
							key={pp.part.id}
							x={r.x0}
							y={r.y0}
							width={r.x1 - r.x0}
							height={r.y1 - r.y0}
							fill="transparent"
							stroke="transparent"
							strokeWidth={thinPart ? 4 * u : 0}
							pointerEvents="all"
							style={{ cursor: "pointer" }}
							onClick={(e) => {
								e.stopPropagation();
								click(pp.part);
							}}
						>
							<title>{`${pp.part.letter} — ${partLabel(pp.part, lang)}`}</title>
						</rect>
					);
				})}
			</g>,
		);
	}

	// 11. title under the view
	if (o.title) {
		const th = PLAN.text.title * textScale * u;
		const y = bounds.y1 + th * 1.9;
		const cx = (geom.x0 + geom.x1) / 2;
		const tw = textWidth(o.title, th) * 0.98;
		out.push(
			<g key="title">
				<text
					x={cx}
					y={y}
					textAnchor="middle"
					fontFamily={PLAN.text.font}
					fontWeight={800}
					fontSize={th}
					fill={C.ink}
					letterSpacing={th * 0.04}
				>
					{o.title}
				</text>
				<path
					d={`M${cx - tw / 2},${y + th * 0.35}H${cx + tw / 2}`}
					stroke={C.ink}
					strokeWidth={L.visible.width * u * 0.8}
				/>
			</g>,
		);
		grow(bounds, cx - tw / 2, y - th, cx + tw / 2, y + th * 0.5);
	}

	return { node: out, geom, bounds };
}

/** Pick the sheet view where each repère is best seen (for circled letters). */
export function assignLetters(views: { key: string; pr: Projection }[]) {
	const best = new Map<number, { key: string; area: number }>();
	for (const { key, pr } of views)
		for (const [rep, v] of bestInstances(pr)) {
			const cur = best.get(rep);
			if (v.area > 0 && (!cur || v.area > cur.area * 1.15))
				best.set(rep, { key, area: v.area });
		}
	// parts hidden in every view (e.g. a drawer box): label them where their outline is largest
	const hidden = new Map<number, { key: string; area: number }>();
	for (const { key, pr } of views)
		for (const pp of pr.parts) {
			const rep = pp.part.repere;
			if (best.has(rep)) continue;
			const area = (pp.rect.x1 - pp.rect.x0) * (pp.rect.y1 - pp.rect.y0);
			const cur = hidden.get(rep);
			if (!cur || area > cur.area) hidden.set(rep, { key, area });
		}
	for (const [rep, v] of hidden) best.set(rep, v);
	const out = new Map<string, Set<number>>();
	for (const [rep, { key }] of best) {
		const s = out.get(key) ?? new Set<number>();
		s.add(rep);
		out.set(key, s);
	}
	return out;
}

/** Sheet-scale factor: model mm per paper mm for a given model extent. */
export function scaleFor(extentMm: number, paperExtent: number) {
	return Math.max(extentMm, 1) / paperExtent;
}

export function furnitureExtent(f: Furniture, axes: ("x" | "y" | "z")[]) {
	return Math.max(...axes.map((a) => f.size[AXIS_INDEX[a]]));
}

/** Light CAD grid + paper background for an SVG viewBox. */
export function Paper({
	box,
	u,
	grid,
	idp,
}: {
	box: Box;
	u: number;
	grid?: boolean;
	idp: string;
}) {
	const w = box.x1 - box.x0;
	const h = box.y1 - box.y0;
	const nice = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500];
	const want = PLAN.grid.minor * u;
	const step = nice.find((n) => n >= want) ?? 1000;
	const major = step * PLAN.grid.majorEvery;
	return (
		<>
			<rect x={box.x0} y={box.y0} width={w} height={h} fill={C.paper} />
			{grid && (
				<>
					<defs>
						<pattern
							id={`${idp}-gm`}
							width={step}
							height={step}
							patternUnits="userSpaceOnUse"
							x={0}
							y={0}
						>
							<path
								d={`M${step},0H0V${step}`}
								fill="none"
								stroke={C.grid}
								strokeOpacity={0.1}
								strokeWidth={0.12 * u}
							/>
						</pattern>
						<pattern
							id={`${idp}-gM`}
							width={major}
							height={major}
							patternUnits="userSpaceOnUse"
							x={0}
							y={0}
						>
							<rect width={major} height={major} fill={`url(#${idp}-gm)`} />
							<path
								d={`M${major},0H0V${major}`}
								fill="none"
								stroke={C.grid}
								strokeOpacity={0.18}
								strokeWidth={0.18 * u}
							/>
						</pattern>
					</defs>
					<rect
						x={box.x0}
						y={box.y0}
						width={w}
						height={h}
						fill={`url(#${idp}-gM)`}
					/>
				</>
			)}
		</>
	);
}

export function pad(b: Box, p: number): Box {
	return { x0: b.x0 - p, y0: b.y0 - p, x1: b.x1 + p, y1: b.y1 + p };
}

export function viewBoxOf(b: Box) {
	return `${b.x0} ${b.y0} ${b.x1 - b.x0} ${b.y1 - b.y0}`;
}

export { emptyBox, grow };

/**
 * Responsive text size: when the drawing is shown small (phones), scale text, arrows' labels and
 * letters up so values stay ≥ `minPx` CSS pixels. `paperWidth` = estimated drawing width in paper mm.
 */
export function useFitTextScale(paperWidth: number, explicit?: number) {
	const ref = useRef<SVGSVGElement>(null);
	const [w, setW] = useState(0);
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		const ro = new ResizeObserver(() => setW(el.clientWidth));
		ro.observe(el);
		setW(el.clientWidth);
		return () => ro.disconnect();
	}, []);
	if (explicit != null) return { ref, textScale: explicit };
	if (!w) return { ref, textScale: 1 };
	const px = (PLAN.text.dim * w) / paperWidth;
	const k = Math.min(PLAN.text.maxAutoScale, Math.max(1, PLAN.text.minPx / px));
	return { ref, textScale: Math.round(k * 10) / 10 };
}
