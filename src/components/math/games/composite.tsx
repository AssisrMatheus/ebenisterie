/**
 * « Figures composées »: perimeter and area of an odd-shaped piece, like the C3 exercise
 * « Calculez le périmètre en pouces et l’aire en pieds carrés de la pièce suivante ».
 *  - Board: the piece with its dimensions (a « ? » to deduce now and then). The player drags on it
 *    to lay + / − rectangles, right triangles, half and quarter circles; the pieces snap to the
 *    piece's corners and centres. Blue: covered once; red: counted twice or off the piece. Tap a
 *    piece to flip its sign or delete it. After « Vérifier »: the reference cut.
 *  - Panel: the cut's formula and status, then the perimeter (po) and the area (pi²) on the keypad.
 * Score: a third each for a cut that adds up to the piece, the perimeter and the area.
 */
import clsx from "clsx";
import { Trash2, Undo2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Stage2D, svgPoint, tr, useT } from "#/components/tools/games/shared";
import type { ToolGameAnswer } from "#/lib/games/tools";
import type { L10n } from "#/lib/i18n";
import {
	areaFt,
	type Composite,
	compositePuzzle,
	compositeScore,
	compositeSolution,
	coverage,
	dec,
	decompositionOk,
	inch,
	outlinePath,
	PIECE_KINDS,
	type Piece,
	type PieceKind,
	type Pt,
	pieceCentre,
	pieceInside,
	piecePath,
	pieceValid,
} from "#/lib/math/composite";
import type { MathQuestion } from "#/lib/math/problems";
import { parseNumber } from "#/lib/math/problems";
import { play } from "#/lib/sfx";
import { NumberPad } from "../NumberPad";

interface Props {
	q: MathQuestion;
	answer: ToolGameAnswer | null;
	setAnswer: (a: ToolGameAnswer) => void;
	revealed: boolean;
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

export interface CompositeState {
	pieces: Piece[];
	/** typed perimeter (po) and area (pi²) */
	per: string;
	area: string;
	/** which one the keypad types into */
	field: "per" | "area";
	/** the keypad was asked for (on a phone it waits for the cut, or a tap on an answer) */
	keys?: boolean;
}

const stateOf = (a: ToolGameAnswer | null): CompositeState => {
	const s = a?.state as Partial<CompositeState> | undefined;
	return {
		pieces: s?.pieces ?? [],
		per: s?.per ?? "",
		area: s?.area ?? "",
		field: s?.field ?? "per",
		keys: s?.keys ?? false,
	};
};

const usePuzzle = (q: MathQuestion) =>
	useMemo(() => compositePuzzle(q.seed), [q.seed]);

function useCommit({ q, setAnswer }: Props) {
	const c = usePuzzle(q);
	return (st: CompositeState) => {
		const per = parseNumber(st.per);
		const area = parseNumber(st.area);
		setAnswer({
			done: per !== null && area !== null,
			score: compositeScore(c, { pieces: st.pieces, per, area }).score,
			state: st,
		});
	};
}

// ---------------------------------------------------------------------------
// Words
// ---------------------------------------------------------------------------

const TOOL_NAMES: Record<PieceKind, L10n> = {
	rect: tr("Rectangle", "Retângulo", "Rectangle"),
	tri: tr("Right triangle", "Triângulo retângulo", "Triangle rectangle"),
	half: tr("Half circle", "Semicírculo", "Demi-cercle"),
	quarter: tr("Quarter circle", "Quarto de círculo", "Quart de cercle"),
};

const TOOL_HOW: Record<PieceKind, L10n> = {
	rect: tr(
		"Rectangle: drag corner to corner.",
		"Retângulo: arraste de canto a canto.",
		"Rectangle : glissez d’un coin à l’autre.",
	),
	tri: tr(
		"Triangle: from the right angle to the far corner.",
		"Triângulo: do ângulo reto ao canto oposto.",
		"Triangle : de l’angle droit au coin opposé.",
	),
	half: tr(
		"Half circle: along the diameter, then out to the curve.",
		"Semicírculo: ao longo do diâmetro, depois até a curva.",
		"Demi-cercle : le long du diamètre, puis jusqu’à la courbe.",
	),
	quarter: tr(
		"Quarter circle: from the centre to the far corner.",
		"Quarto de círculo: do centro ao canto oposto.",
		"Quart de cercle : du centre au coin opposé.",
	),
};

// ---------------------------------------------------------------------------
// Board
// ---------------------------------------------------------------------------

const BLUE = "#1982c4";
const RED = "#ff595e";
const INK = "#22272a";
const WOOD = "#f3dcb0";
const WOOD_EDGE = "#8a6a48";

const nearest = (vs: number[], v: number) =>
	vs.reduce((b, x) => (Math.abs(x - v) < Math.abs(b - v) ? x : b), vs[0]);

function ToolIcon({ k }: { k: PieceKind }) {
	const d =
		k === "rect"
			? "M3 6 H21 V18 H3 Z"
			: k === "tri"
				? "M4 20 V5 L20 20 Z"
				: k === "half"
					? "M3 17 A9 9 0 0 1 21 17 Z"
					: "M5 20 V5 A15 15 0 0 1 20 20 Z";
	return (
		<svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
			<title>{k}</title>
			<path
				d={d}
				fill="currentColor"
				fillOpacity={0.18}
				stroke="currentColor"
				strokeWidth={2}
				strokeLinejoin="round"
			/>
		</svg>
	);
}

interface Placed {
	x: number;
	y: number;
	w: number;
	h: number;
	text: string;
	hidden?: boolean;
	value?: string;
}

/** Put each label just off the outline, pushed further out when it would overlap another. */
function placeLabels(c: Composite, s: number): Placed[] {
	const out: Placed[] = [];
	/** px² of overlap with the labels already placed */
	const overlap = (a: Placed) =>
		out.reduce((acc, b) => {
			const ox = (a.w + b.w) / 2 + 2 - Math.abs(a.x - b.x) * s;
			const oy = (a.h + b.h) / 2 + 2 - Math.abs(a.y - b.y) * s;
			return acc + (ox > 0 && oy > 0 ? ox * oy : 0);
		}, 0);
	// hidden first: the « ? » must stay next to its edge
	const order = [...c.labels].sort(
		(a, b) => Number(!!b.hidden) - Number(!!a.hidden),
	);
	for (const l of order) {
		const text = l.hidden ? "?" : l.text;
		// room for the value too, shown in place of the « ? » once revealed
		const w = l.text.length * 5.8 + 9;
		const h = 16;
		const nl = Math.hypot(l.n.x, l.n.y) || 1;
		const n = { x: l.n.x / nl, y: l.n.y / nl };
		// just off the outline, then inside it on the wood, then slid along the edge, then a little
		// further out; never far from its edge (a small overlap beats a label nobody can place)
		const tx = { x: -n.y, y: n.x };
		const tries: [number, number, number][] = [
			[5, 1, 0],
			[16, 1, 0],
			[6, -1, 0],
			...[18, -18, 34, -34, 52, -52].map((t): [number, number, number] => [
				5,
				1,
				t,
			]),
			[18, -1, 0],
			...[28, 42].map((g): [number, number, number] => [g, 1, 0]),
		];
		let best: { p: Placed; o: number } | null = null;
		for (const [gap, side, slide] of tries) {
			const d =
				(side * (gap + (Math.abs(n.x) * w) / 2 + (Math.abs(n.y) * h) / 2)) / s;
			const p: Placed = {
				x: l.at.x + n.x * d + (tx.x * slide) / s,
				y: l.at.y + n.y * d + (tx.y * slide) / s,
				w,
				h,
				text,
				hidden: l.hidden,
				value: l.text,
			};
			const o = overlap(p);
			if (!best || o < best.o) best = { p, o };
			if (!o) break;
		}
		if (best) out.push(best.p);
	}
	return out;
}

function CompositeBoard(props: Props) {
	const { q, answer, revealed } = props;
	const t = useT();
	const c = usePuzzle(q);
	const commit = useCommit(props);
	const st = stateOf(answer);
	const [tool, setTool] = useState<PieceKind>("rect");
	const [sign, setSign] = useState<1 | -1>(1);
	const [sel, setSel] = useState<number | null>(null);
	const [drag, setDrag] = useState<{
		a: Pt;
		b: Pt;
		cx: number;
		cy: number;
		moved: boolean;
	} | null>(null);
	const box = useRef<HTMLDivElement>(null);
	const svg = useRef<SVGSVGElement>(null);
	const [size, setSize] = useState({ w: 360, h: 240 });
	useEffect(() => {
		const el = box.current;
		if (!el) return;
		const ro = new ResizeObserver(() =>
			setSize({ w: el.clientWidth, h: el.clientHeight }),
		);
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	const bw = c.box.x1 - c.box.x0;
	const bh = c.box.y1 - c.box.y0;
	const wDim = c.overall.find((o) => o.axis === "x");
	const hDim = c.overall.find((o) => o.axis === "y");
	// fit the piece, its labels and, beyond them, the overall dimensions: a first guess, then the
	// room the labels really take (their offsets are in px, so they barely move with the scale)
	const { s, labels, ml, mt, mr, mb, dimOff } = useMemo(() => {
		const fit = (l: number, r: number, t: number, b: number) =>
			Math.max(0.5, Math.min((size.w - l - r) / bw, (size.h - t - b) / bh));
		const room = (ls: Placed[], k: number) => {
			// how far the labels reach past each side of the box, px
			let [l, r, t, b] = [0, 0, 0, 0];
			for (const p of ls) {
				l = Math.max(l, (c.box.x0 - p.x) * k + p.w / 2);
				r = Math.max(r, (p.x - c.box.x1) * k + p.w / 2);
				t = Math.max(t, (c.box.y0 - p.y) * k + p.h / 2);
				b = Math.max(b, (p.y - c.box.y1) * k + p.h / 2);
			}
			const off = {
				x: (wDim?.side === 1 ? b : t) + 16,
				y: (hDim?.side === 1 ? r : l) + 16,
			};
			const side = (reach: number, dim: boolean, o: number) =>
				dim ? o + 12 : Math.max(8, reach + 3);
			return {
				ml: side(l, hDim?.side === -1, off.y),
				mr: side(r, hDim?.side === 1, off.y),
				mt: side(t, wDim?.side === -1, off.x),
				mb: side(b, wDim?.side === 1, off.x),
				dimOff: off,
			};
		};
		// the largest scale at which the piece and its labels fit (labels move as the scale
		// changes, so try from the biggest down)
		const at = (k: number) => {
			const ls = placeLabels(c, k);
			const g = room(ls, k);
			return { k, ls, g, spare: fit(g.ml, g.mr, g.mt, g.mb) / k };
		};
		// never smaller than with generous fixed margins
		const floor = fit(80, 80, 64, 64);
		let best = at(fit(16, 16, 16, 16));
		for (let k = best.k; best.spare < 1 && k > floor; ) {
			k = Math.max(floor, k * 0.93);
			const m = at(k);
			if (m.spare > best.spare) best = m;
		}
		return { s: best.k, labels: best.ls, ...best.g };
	}, [c, size.w, size.h, bw, bh, wDim, hDim]);
	const px = (n: number) => n / s;
	const vx = c.box.x0 - (ml + (size.w - ml - mr - bw * s) / 2) / s;
	const vy = c.box.y0 - (mt + (size.h - mt - mb - bh * s) / 2) / s;
	const outline = useMemo(() => outlinePath(c), [c]);
	const id = `cmp${q.seed}`;

	// coverage paint, ~3 px cells
	const cov = useMemo(() => {
		if (revealed || !st.pieces.length) return null;
		const nx = Math.max(30, Math.min(220, Math.round((bw * s) / 3)));
		const ny = Math.max(16, Math.min(160, Math.round((bh * s) / 3)));
		const cv = coverage(c, st.pieces, nx, ny);
		const runs: { x: number; y: number; w: number; st: number }[] = [];
		for (let j = 0; j < ny; j++) {
			let i = 0;
			while (i < nx) {
				const v = cv.cells[j * nx + i];
				let k = i + 1;
				while (k < nx && cv.cells[j * nx + k] === v) k++;
				if (v === 1 || v === 3) runs.push({ x: i, y: j, w: k - i, st: v });
				i = k;
			}
		}
		return { runs, dx: cv.dx, dy: cv.dy };
	}, [c, st.pieces, revealed, bw, bh, s]);

	const snapPt = (p: Pt) => ({ x: nearest(c.xs, p.x), y: nearest(c.ys, p.y) });
	const preview: Piece | null = drag?.moved
		? {
				k: tool,
				s: sign,
				x0: drag.a.x,
				y0: drag.a.y,
				x1: drag.b.x,
				y1: drag.b.y,
			}
		: null;

	const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
		if (revealed || !svg.current) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		const p = snapPt(svgPoint(svg.current, e));
		setDrag({ a: p, b: p, cx: e.clientX, cy: e.clientY, moved: false });
	};
	const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
		if (!drag || !svg.current) return;
		const b = snapPt(svgPoint(svg.current, e));
		const moved =
			drag.moved || Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) > 8;
		if (b.x !== drag.b.x || b.y !== drag.b.y || moved !== drag.moved)
			setDrag({ ...drag, b, moved });
	};
	const onUp = (e: React.PointerEvent<SVGSVGElement>) => {
		if (!drag || !svg.current) return;
		setDrag(null);
		if (preview) {
			if (pieceValid(preview)) {
				play("wood_place", { volume: 0.6 });
				setSel(null);
				commit({ ...st, pieces: [...st.pieces, preview] });
			}
			return;
		}
		// a tap: select the top piece under the finger
		const p = svgPoint(svg.current, e);
		let hitIdx = st.pieces.length - 1;
		while (hitIdx >= 0 && !pieceInside(st.pieces[hitIdx], p.x, p.y)) hitIdx--;
		play(hitIdx < 0 ? "deselect" : "select", { volume: 0.5 });
		setSel(hitIdx < 0 || hitIdx === sel ? null : hitIdx);
	};

	const flip = (i: number) => {
		play("select", { volume: 0.5 });
		commit({
			...st,
			pieces: st.pieces.map((p, j) =>
				j === i ? { ...p, s: -p.s as 1 | -1 } : p,
			),
		});
	};
	const remove = (i: number) => {
		play("deselect", { volume: 0.5 });
		setSel(null);
		commit({ ...st, pieces: st.pieces.filter((_, j) => j !== i) });
	};

	const shown = revealed ? c.pieces : st.pieces;
	const btn =
		"grid h-10 min-w-10 place-items-center rounded-xl border-2 border-b-4 px-1.5 font-display text-lg font-bold transition active:translate-y-0.5 disabled:opacity-40";

	return (
		<Stage2D
			caption={
				revealed
					? t(
							tr(
								"One way to cut it: blue, what you add; hatched, what you take away.",
								"Um jeito de dividir: azul, o que se soma; hachurado, o que se tira.",
								"Une façon de découper : en bleu, ce qu’on additionne ; hachuré, ce qu’on soustrait.",
							),
						)
					: undefined
			}
		>
			<div className="absolute inset-0 flex flex-col">
				<div ref={box} className="relative min-h-0 flex-1">
					<svg
						ref={svg}
						width={size.w}
						height={size.h}
						viewBox={`${vx} ${vy} ${size.w / s} ${size.h / s}`}
						className={clsx(
							"absolute inset-0 select-none",
							!revealed && "touch-none cursor-crosshair",
						)}
						onPointerDown={onDown}
						onPointerMove={onMove}
						onPointerUp={onUp}
						onPointerCancel={() => setDrag(null)}
					>
						<title>
							{t(
								tr(
									"The piece to measure",
									"A peça a medir",
									"La pièce à mesurer",
								),
							)}
						</title>
						<defs>
							<clipPath id={`${id}-shape`}>
								<path d={outline} />
							</clipPath>
							<pattern
								id={`${id}-hatch`}
								patternUnits="userSpaceOnUse"
								width={px(6)}
								height={px(6)}
								patternTransform="rotate(45)"
							>
								<line
									x1={0}
									y1={0}
									x2={0}
									y2={px(6)}
									stroke={INK}
									strokeWidth={px(1.3)}
									opacity={0.55}
								/>
							</pattern>
						</defs>

						{/* overall dimensions */}
						{c.overall.map((o) => {
							const off = px(o.axis === "x" ? dimOff.x : dimOff.y);
							if (o.axis === "x") {
								const y = o.side === 1 ? c.box.y1 + off : c.box.y0 - off;
								const edge = o.side === 1 ? c.H : 0;
								return (
									<g key="x">
										{[0, c.W].map((x) => (
											<line
												key={x}
												x1={x}
												x2={x}
												y1={edge + o.side * px(4)}
												y2={y + o.side * px(5)}
												stroke="#6b5a4a"
												strokeWidth={px(1)}
											/>
										))}
										<line
											x1={0}
											x2={c.W}
											y1={y}
											y2={y}
											stroke="#6b5a4a"
											strokeWidth={px(1.2)}
										/>
										<DimText x={c.W / 2} y={y} px={px} text={inch(o.length)} />
									</g>
								);
							}
							const x = o.side === 1 ? c.box.x1 + off : c.box.x0 - off;
							const edge = o.side === 1 ? c.W : 0;
							return (
								<g key="y">
									{[0, c.H].map((y) => (
										<line
											key={y}
											y1={y}
											y2={y}
											x1={edge + o.side * px(4)}
											x2={x + o.side * px(5)}
											stroke="#6b5a4a"
											strokeWidth={px(1)}
										/>
									))}
									<line
										y1={0}
										y2={c.H}
										x1={x}
										x2={x}
										stroke="#6b5a4a"
										strokeWidth={px(1.2)}
									/>
									<DimText
										x={x}
										y={c.H / 2}
										px={px}
										vertical
										text={inch(o.length)}
									/>
								</g>
							);
						})}

						{/* the piece */}
						<path d={outline} fill={WOOD} />

						{/* coverage */}
						{cov && (
							<g shapeRendering="crispEdges">
								<g clipPath={`url(#${id}-shape)`} opacity={0.3}>
									{cov.runs
										.filter((r) => r.st === 1)
										.map((r) => (
											<rect
												key={`${r.x},${r.y}`}
												x={c.box.x0 + r.x * cov.dx}
												y={c.box.y0 + r.y * cov.dy}
												width={r.w * cov.dx + px(0.5)}
												height={cov.dy + px(0.5)}
												fill={BLUE}
											/>
										))}
								</g>
								<g opacity={0.55}>
									{cov.runs
										.filter((r) => r.st === 3)
										.map((r) => (
											<rect
												key={`${r.x},${r.y}`}
												x={c.box.x0 + r.x * cov.dx}
												y={c.box.y0 + r.y * cov.dy}
												width={r.w * cov.dx + px(0.5)}
												height={cov.dy + px(0.5)}
												fill={RED}
											/>
										))}
								</g>
							</g>
						)}
						<path
							d={outline}
							fill="none"
							stroke={WOOD_EDGE}
							strokeWidth={px(2)}
							strokeLinejoin="round"
						/>

						{/* construction lines */}
						{c.ghosts.map(([a, b], i) => (
							<line
								key={i}
								x1={a.x}
								y1={a.y}
								x2={b.x}
								y2={b.y}
								stroke="#6b5a4a"
								strokeWidth={px(1)}
								strokeDasharray={`${px(4)} ${px(3)}`}
							/>
						))}

						{/* pieces */}
						{shown.map((p, i) => (
							<PieceShape
								key={i}
								p={p}
								px={px}
								hatch={`url(#${id}-hatch)`}
								filled={revealed}
								selected={sel === i}
							/>
						))}
						{shown.map((p, i) => {
							const m = pieceCentre(p);
							return (
								<text
									key={i}
									x={m.x}
									y={m.y}
									textAnchor="middle"
									dominantBaseline="central"
									fontSize={px(12)}
									paintOrder="stroke"
									stroke="#fffdf8"
									strokeWidth={px(3)}
									className="pointer-events-none font-display font-bold"
									fill={p.s > 0 ? BLUE : INK}
								>
									{p.s > 0 ? "+" : "−"}
									{i + 1}
								</text>
							);
						})}

						{/* snap points */}
						{!revealed &&
							c.ys.flatMap((y) =>
								c.xs.map((x) => (
									<circle
										key={`${x},${y}`}
										cx={x}
										cy={y}
										r={px(2.2)}
										fill="#6b5a4a"
										opacity={0.4}
										className="pointer-events-none"
									/>
								)),
							)}
						{drag && (
							<circle
								cx={drag.a.x}
								cy={drag.a.y}
								r={px(5)}
								fill="none"
								stroke={sign > 0 ? BLUE : INK}
								strokeWidth={px(2)}
							/>
						)}
						{preview && (
							<>
								<path
									d={piecePath(preview)}
									fill={sign > 0 ? BLUE : INK}
									fillOpacity={0.15}
									stroke={sign > 0 ? BLUE : INK}
									strokeWidth={px(2)}
									strokeDasharray={`${px(6)} ${px(3)}`}
								/>
								<circle
									cx={drag?.b.x}
									cy={drag?.b.y}
									r={px(5)}
									fill={sign > 0 ? BLUE : INK}
									opacity={0.6}
								/>
							</>
						)}

						{/* dimensions */}
						{labels.map((l, i) => {
							const hid = l.hidden && !revealed;
							const text = l.hidden && revealed ? (l.value ?? "") : l.text;
							const w = hid ? 26 : l.w;
							return (
								<g
									key={i}
									transform={`translate(${l.x} ${l.y})`}
									className="pointer-events-none"
								>
									<rect
										x={-px(w) / 2}
										y={-px(l.h) / 2}
										width={px(w)}
										height={px(l.h)}
										rx={px(l.h / 2)}
										fill={hid ? "#ff6b1a" : l.hidden ? "#ffe2cc" : "#fffdf8"}
										stroke={hid || l.hidden ? "#c24800" : "#c3c9cb"}
										strokeWidth={px(1)}
									/>
									<text
										y={px(0.5)}
										textAnchor="middle"
										dominantBaseline="central"
										fontSize={px(10.5)}
										className="font-display font-bold"
										fill={INK}
									>
										{text}
									</text>
								</g>
							);
						})}
					</svg>
				</div>

				{!revealed && (
					<p className="px-3 pt-1 text-center font-display text-xs font-semibold text-graphite">
						{t(
							sel !== null
								? tr(
										"Flip the piece between + and −, or delete it.",
										"Troque a peça entre + e −, ou apague-a.",
										"Passez la pièce de + à − ou supprimez-la.",
									)
								: TOOL_HOW[tool],
						)}
					</p>
				)}
				{!revealed && (
					<div className="flex flex-wrap items-center justify-center gap-1.5 px-2 pb-11 pt-1 lg:pb-3">
						{sel !== null && st.pieces[sel] ? (
							<>
								<span className="font-display text-sm font-bold">
									{st.pieces[sel].s > 0 ? "+" : "−"}
									{sel + 1} · {t(TOOL_NAMES[st.pieces[sel].k])}
								</span>
								<button
									type="button"
									onClick={() => flip(sel)}
									className={clsx(btn, "border-alloy bg-sheet px-3 text-base")}
								>
									+ / −
								</button>
								<button
									type="button"
									aria-label={t(tr("Delete", "Apagar", "Supprimer"))}
									onClick={() => remove(sel)}
									className={clsx(btn, "border-ink-edge bg-ink text-sheet")}
								>
									<Trash2 className="size-5" />
								</button>
								<button
									type="button"
									aria-label={t(tr("Done", "OK", "OK"))}
									onClick={() => setSel(null)}
									className={clsx(btn, "border-alloy bg-sheet")}
								>
									<X className="size-5" />
								</button>
							</>
						) : (
							<>
								<div className="flex gap-1">
									{PIECE_KINDS.map((k) => (
										<button
											key={k}
											type="button"
											aria-label={t(TOOL_NAMES[k])}
											title={t(TOOL_NAMES[k])}
											aria-pressed={tool === k}
											onClick={() => {
												play("select", { volume: 0.4 });
												setTool(k);
											}}
											className={clsx(
												btn,
												tool === k
													? "border-crayon-deep bg-crayon text-ink"
													: "border-alloy bg-sheet",
											)}
										>
											<ToolIcon k={k} />
										</button>
									))}
								</div>
								<div className="flex gap-1">
									{([1, -1] as const).map((v) => (
										<button
											key={v}
											type="button"
											aria-pressed={sign === v}
											aria-label={t(
												v > 0
													? tr("Add", "Somar", "Additionner")
													: tr("Take away", "Subtrair", "Soustraire"),
											)}
											onClick={() => {
												play("select", { volume: 0.4 });
												setSign(v);
											}}
											className={clsx(
												btn,
												sign === v
													? "border-ink-edge bg-ink text-sheet"
													: "border-alloy bg-sheet",
											)}
										>
											{v > 0 ? "+" : "−"}
										</button>
									))}
								</div>
								<button
									type="button"
									aria-label={t(tr("Undo", "Desfazer", "Annuler"))}
									disabled={!st.pieces.length}
									onClick={() => remove(st.pieces.length - 1)}
									className={clsx(btn, "border-alloy bg-sheet")}
								>
									<Undo2 className="size-5" />
								</button>
							</>
						)}
					</div>
				)}
			</div>
		</Stage2D>
	);
}

function DimText({
	x,
	y,
	px,
	text,
	vertical,
}: {
	x: number;
	y: number;
	px: (n: number) => number;
	text: string;
	vertical?: boolean;
}) {
	const w = text.length * 6.6 + 12;
	return (
		<g transform={`translate(${x} ${y})${vertical ? " rotate(-90)" : ""}`}>
			<rect
				x={-px(w) / 2}
				y={-px(9)}
				width={px(w)}
				height={px(18)}
				rx={px(4)}
				fill="#e2e5e3"
			/>
			<text
				textAnchor="middle"
				dominantBaseline="central"
				fontSize={px(12)}
				className="font-display font-bold"
				fill={INK}
			>
				{text}
			</text>
		</g>
	);
}

function PieceShape({
	p,
	px,
	hatch,
	filled,
	selected,
}: {
	p: Piece;
	px: (n: number) => number;
	hatch: string;
	filled: boolean;
	selected: boolean;
}) {
	const plus = p.s > 0;
	const d = piecePath(p);
	return (
		<g className="pointer-events-none">
			{selected && (
				<path
					d={d}
					fill="none"
					stroke="#ff6b1a"
					strokeWidth={px(7)}
					strokeOpacity={0.6}
					strokeLinejoin="round"
				/>
			)}
			{!plus && <path d={d} fill={hatch} />}
			{plus && filled && <path d={d} fill={BLUE} fillOpacity={0.18} />}
			<path
				d={d}
				fill="none"
				stroke={plus ? BLUE : INK}
				strokeWidth={px(2)}
				strokeLinejoin="round"
				strokeDasharray={plus ? undefined : `${px(5)} ${px(3)}`}
			/>
		</g>
	);
}

// ---------------------------------------------------------------------------
// Panel
// ---------------------------------------------------------------------------

function CompositePanel(props: Props) {
	const { q, answer, revealed } = props;
	const t = useT();
	const c = usePuzzle(q);
	const commit = useCommit(props);
	const st = stateOf(answer);
	const cutOk = useMemo(() => decompositionOk(c, st.pieces), [c, st.pieces]);
	const cov = useMemo(
		() =>
			st.pieces.length
				? coverage(
						c,
						st.pieces,
						120,
						Math.max(
							30,
							Math.round((120 * (c.box.y1 - c.box.y0)) / (c.box.x1 - c.box.x0)),
						),
					)
				: null,
		[c, st.pieces],
	);
	const per = parseNumber(st.per);
	const area = parseNumber(st.area);
	const res = compositeScore(c, { pieces: st.pieces, per, area });
	const setField = (field: CompositeState["field"]) => {
		if (field === st.field && st.keys) return;
		play("select", { volume: 0.4 });
		commit({ ...st, field, keys: true });
	};

	// Tab switches between the two answers
	const stRef = useRef(st);
	stRef.current = st;
	const commitRef = useRef(commit);
	commitRef.current = commit;
	useEffect(() => {
		if (revealed) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key !== "Tab" || e.ctrlKey || e.altKey || e.metaKey) return;
			e.preventDefault();
			const s = stRef.current;
			commitRef.current({ ...s, field: s.field === "per" ? "area" : "per" });
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [revealed]);

	const status = !st.pieces.length
		? tr(
				"Drag on the piece to cover it with + and − shapes.",
				"Arraste sobre a peça para cobri-la com formas + e −.",
				"Glissez sur la pièce pour la couvrir de formes + et −.",
			)
		: cutOk
			? tr(
					"Your pieces make exactly this shape.",
					"Suas peças formam exatamente esta forma.",
					"Vos pièces forment exactement cette forme.",
				)
			: cov?.wrong
				? tr(
						"Red: counted twice, or off the piece.",
						"Vermelho: contado duas vezes ou fora da peça.",
						"En rouge : compté deux fois ou hors de la pièce.",
					)
				: tr(
						"Part of the piece is not covered yet.",
						"Parte da peça ainda não está coberta.",
						"Une partie de la pièce n’est pas encore couverte.",
					);

	const fieldBox = (f: CompositeState["field"], label: L10n, unit: string) => {
		const v = st[f];
		const active = !revealed && st.field === f;
		const good = f === "per" ? res.per : res.area;
		return (
			<button
				type="button"
				disabled={revealed}
				onClick={() => setField(f)}
				className={clsx(
					"flex h-14 min-w-0 flex-col justify-center rounded-2xl border-2 border-b-4 px-3 text-left font-display",
					active ? "border-crayon bg-sheet" : "border-alloy bg-sheet",
					revealed &&
						(good ? "border-crayon! bg-crayon/15" : "border-ink! bg-ink/10"),
				)}
			>
				<span className="text-xs font-bold text-graphite">{t(label)}</span>
				<span className="flex items-baseline justify-between gap-1">
					<span
						className={clsx(
							"truncate text-2xl font-bold tabular-nums",
							!v && "text-graphite/40",
						)}
					>
						{v || "0,0"}
					</span>
					<span className="text-sm font-semibold text-graphite">{unit}</span>
				</span>
			</button>
		);
	};

	return (
		<div className="space-y-2">
			<p className="hidden font-display font-semibold lg:block">
				{t(
					tr(
						"Cut it into simple shapes, then: perimeter in inches, area in square feet.",
						"Divida em formas simples, depois: perímetro em polegadas, área em pés quadrados.",
						"Découpez-la en formes simples, puis : périmètre en pouces, aire en pieds carrés.",
					),
				)}
			</p>

			<div className="space-y-1 rounded-2xl border-2 border-alloy bg-sheet px-3 py-2">
				<div className="flex flex-wrap items-center gap-1 font-display text-sm font-bold">
					<span className="text-graphite">A =</span>
					{st.pieces.length ? (
						st.pieces.map((p, i) => (
							<span
								key={i}
								className={clsx(
									"inline-flex items-center gap-0.5 rounded-lg border px-1.5 py-0.5 tabular-nums",
									p.s > 0
										? "border-[#1982c4] text-[#0f5f94]"
										: "border-ink/40 text-ink",
								)}
							>
								{p.s > 0 ? (i ? "+" : "") : "−"}
								<span className="[&>svg]:size-4">
									<ToolIcon k={p.k} />
								</span>
								<sub>{i + 1}</sub>
							</span>
						))
					) : (
						<span className="text-graphite/60">…</span>
					)}
				</div>
				<p
					className={clsx(
						"text-xs font-semibold",
						cutOk ? "text-crayon-deep" : "text-graphite",
					)}
				>
					{cutOk ? "✓ " : ""}
					{t(status)}
				</p>
			</div>

			<div className="grid grid-cols-2 gap-2">
				{fieldBox("per", tr("Perimeter", "Perímetro", "Périmètre"), "po")}
				{fieldBox("area", tr("Area", "Área", "Aire"), "pi²")}
			</div>
			{!revealed && (
				<div className={clsx(!st.keys && !cutOk && "hidden lg:block")}>
					<NumberPad
						bare
						value={st[st.field]}
						mode="decimal"
						unit=""
						disabled={revealed}
						onChange={(v) => commit({ ...st, [st.field]: v })}
					/>
				</div>
			)}

			{revealed && (
				<div className="space-y-1 rounded-2xl bg-ground/80 p-3 text-sm">
					<p className="font-display">
						{t(tr("Cut", "Divisão", "Découpage"))} <b>{res.cut ? "✓" : "✗"}</b>{" "}
						· {t(tr("Perimeter", "Perímetro", "Périmètre"))}{" "}
						<b>{dec(c.perimeter)} po</b> {res.per ? "✓" : "✗"} ·{" "}
						{t(tr("Area", "Área", "Aire"))} <b>{dec(areaFt(c))} pi²</b>{" "}
						{res.area ? "✓" : "✗"} ·{" "}
						<span className="font-bold text-crayon-deep">
							{Math.round(res.score * 100)} %
						</span>
					</p>
					{compositeSolution(c).map((l) => (
						<p key={l} className="text-graphite">
							{l}
						</p>
					))}
				</div>
			)}
		</div>
	);
}

export const COMPOSITE = { Board: CompositeBoard, Panel: CompositePanel };
