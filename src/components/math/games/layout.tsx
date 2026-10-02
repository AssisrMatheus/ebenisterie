/**
 * « Plan de débit » (C3 p. 88-92, C5 p. 191-198): how many parts of one size can be cut from a
 * board or a sheet, counting 1/8 po for each saw kerf.
 *  - Board: the stock seen from above, at scale, with its grain (solid wood, plywood) or a flat
 *    texture (MDF, particleboard, plain melamine). The player may tap to try a layout: parts snap to rows /
 *    columns one kerf apart and turn red when they overlap, crowd the kerf or run off the stock.
 *    Nothing here solves it. After « Vérifier » it shows one optimal layout: numbered parts,
 *    kerfs, waste hatched.
 *  - Panel: the stock and the part, the orientation toggle (locked when the grain matters), and
 *    the answer: a − / + stepper with the number of parts.
 * Question fields: `seed`, `variant` ("board" | "sheet_nograin" | "sheet_grain").
 */
import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import {
	type GameDef,
	type GameProps,
	ResultLine,
	Stage2D,
	svgPoint,
	tr,
	useT,
} from "#/components/tools/games/shared";
import type { ToolGameAnswer } from "#/lib/games/tools";
import type { L10n } from "#/lib/i18n";
import {
	formatInches as fi,
	fitCount,
	type LayoutPuzzle,
	type LayoutSolution,
	type LayoutVariant,
	LAYOUT_VARIANTS,
	layoutConflicts,
	layoutPuzzle,
	runLength,
	type Species,
	type StockKind,
	snapPart,
	solvePuzzle,
} from "#/lib/math/layout";
import { createRng } from "#/lib/rng";
import { play } from "#/lib/sfx";

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

/** a part the player dropped on the stock (po; `r`: turned 90°) */
export interface LayoutTry {
	x: number;
	y: number;
	r: boolean;
}

export interface LayoutState {
	/** the answer: how many parts fit */
	count?: number;
	/** the player's trial layout (helper only) */
	placed: LayoutTry[];
	/** place the next parts turned */
	rot: boolean;
}

export const layoutState = (a: ToolGameAnswer | null): LayoutState => {
	const s = a?.state as Partial<LayoutState> | undefined;
	return { count: s?.count, placed: s?.placed ?? [], rot: s?.rot ?? false };
};

/** 1 when exact, 0.5 when off by one, else 0 */
export const layoutScore = (count: number, max: number) =>
	count === max ? 1 : Math.abs(count - max) === 1 ? 0.5 : 0;

export const layoutVariant = (v?: string): LayoutVariant =>
	LAYOUT_VARIANTS.includes(v as LayoutVariant) ? (v as LayoutVariant) : "board";

function usePuzzle(q: GameProps["q"]) {
	return useMemo(() => {
		const p = layoutPuzzle(q.seed, layoutVariant(q.variant));
		return { p, sol: solvePuzzle(p) };
	}, [q.seed, q.variant]);
}

/** part size on the stock: [along x, across y] */
const partDims = (p: LayoutPuzzle, r: boolean) =>
	r ? [p.part.width, p.part.length] : [p.part.length, p.part.width];

const rectsOf = (p: LayoutPuzzle, placed: LayoutTry[]) =>
	placed.map((t) => {
		const [w, h] = partDims(p, t.r);
		return { x: t.x, y: t.y, w, h };
	});

function useCommit({ q, setAnswer }: GameProps) {
	const { sol } = usePuzzle(q);
	return (st: LayoutState) =>
		setAnswer({
			done: st.count !== undefined,
			score: st.count === undefined ? 0 : layoutScore(st.count, sol.count),
			v: st.count,
			state: st,
		});
}

// ---------------------------------------------------------------------------
// Words
// ---------------------------------------------------------------------------

const UNIT = tr("in", "pol", "po");

const SPECIES_NAMES: Record<Species, L10n> = {
	pine: tr("pine", "pinho", "pin"),
	maple: tr("maple", "bordo", "érable"),
	oak: tr("oak", "carvalho", "chêne"),
	cherry: tr("cherry", "cerejeira", "merisier"),
	birch: tr("birch", "bétula", "bouleau"),
};

export function stockName(p: LayoutPuzzle, t: (l: L10n) => string) {
	const sp = p.stock.species ? t(SPECIES_NAMES[p.stock.species]) : "";
	const k: StockKind = p.stock.kind;
	if (k === "board")
		return t(tr(`${cap(sp)} board`, `Tábua de ${sp}`, `Planche de ${sp}`));
	if (k === "plywood")
		return t(
			tr(
				`${cap(sp)} plywood`,
				`Compensado de ${sp}`,
				`Contreplaqué ${sp === "érable" ? "d’érable" : `de ${sp}`}`,
			),
		);
	if (k === "mdf") return t(tr("MDF sheet", "Chapa de MDF", "Panneau de MDF"));
	if (k === "melamine")
		return t(tr("Plain melamine", "Melamina lisa", "Mélamine unie"));
	return t(tr("Particleboard", "Aglomerado", "Panneau de particules"));
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const dims3 = (a: number, b: number, c: number, u: string) =>
	`${fi(a)} × ${fi(b)} × ${fi(c)} ${u}`;

/** The question's prompt (for the prompt bubble). */
export function layoutPrompt(q: { seed: number; variant?: string }): L10n {
	const p = layoutPuzzle(q.seed, layoutVariant(q.variant));
	const w = fi(p.part.width);
	const l = fi(p.part.length);
	const from =
		p.stock.kind === "board"
			? tr("this board", "desta tábua", "cette planche")
			: tr("this sheet", "desta chapa", "ce panneau");
	return tr(
		`How many ${w} × ${l} in parts can you cut from ${from.en}?`,
		`Quantas peças de ${w} × ${l} pol cabem ${from.pt}?`,
		`Combien de pièces de ${w} × ${l} po peut-on débiter dans ${from.fr} ?`,
	);
}

function grainRule(p: LayoutPuzzle): L10n {
	if (p.stock.kind === "board")
		return tr(
			"Solid wood: a part’s length always follows the grain, so parts can’t be turned.",
			"Madeira maciça: o comprimento da peça segue sempre o fio; não dá para girar.",
			"Bois massif : la longueur d’une pièce suit toujours le fil, on ne peut pas la tourner.",
		);
	if (p.stock.kind === "plywood")
		return tr(
			"Plywood (like veneer or wood-grain melamine): respect the grain. It runs along the 8 ft and must follow each part’s length, so parts can’t be turned.",
			"Compensado (como o folheado ou a melamina amadeirada): respeite o fio. Ele corre ao longo dos 8 pés e segue o comprimento da peça.",
			"Contreplaqué (comme le placage ou la mélamine imitation bois) : on respecte le sens du fil. Il suit les 8 pi et doit suivre la longueur de chaque pièce, on ne tourne pas les pièces.",
		);
	return tr(
		"Plain melamine, MDF, particleboard: no grain, so parts may be placed either way.",
		"Melamina lisa, MDF, aglomerado: sem fio, as peças podem ir em qualquer sentido.",
		"Mélamine unie, MDF, panneau de particules : sans grain, on place les pièces dans n’importe quel sens.",
	);
}

/** One or two lines explaining the maximum. */
function explain(p: LayoutPuzzle, sol: LayoutSolution, t: (l: L10n) => string) {
	const u = t(UNIT);
	const lines: string[] = [];
	const W = p.stock.width;
	const L = p.stock.length;
	const k = fi(p.kerf);
	const turnedBest =
		!sol.mixed && sol.turned && sol.turned.count > sol.straight.count;
	const g = turnedBest && sol.turned ? sol.turned : sol.straight;
	const [pl, pw] = partDims(p, !!turnedBest);
	if (sol.mixed)
		lines.push(
			t(
				tr(
					`Mixed layout: ${sol.count} parts. All the same way: ${sol.straight.count}; all turned: ${sol.turned?.count ?? 0}.`,
					`Plano misto: ${sol.count} peças. Todas no mesmo sentido: ${sol.straight.count}; todas giradas: ${sol.turned?.count ?? 0}.`,
					`Plan mixte : ${sol.count} pièces. Toutes dans le même sens : ${sol.straight.count} ; toutes tournées : ${sol.turned?.count ?? 0}.`,
				),
			),
		);
	else if (p.stock.kind === "board")
		// C5 p. 191-198: rip first (délignage), then crosscut (tronçonnage)
		lines.push(
			t(
				tr(
					`Rip ${g.across} strip${g.across > 1 ? "s" : ""}, then crosscut ${g.along} parts from each: ${g.across} × ${g.along} = ${sol.count}.`,
					`Refilar ${g.across} tira${g.across > 1 ? "s" : ""}, depois destopar ${g.along} peças em cada: ${g.across} × ${g.along} = ${sol.count}.`,
					`Délignage : ${g.across} bande${g.across > 1 ? "s" : ""}, puis tronçonnage : ${g.along} pièces par bande. ${g.across} × ${g.along} = ${sol.count}.`,
				),
			),
		);
	else if (p.stock.grain)
		lines.push(
			t(
				tr(
					`Length along the grain: ${g.along} per row × ${g.across} row${g.across > 1 ? "s" : ""} = ${sol.count}.`,
					`Comprimento no fio: ${g.along} por fileira × ${g.across} fileira${g.across > 1 ? "s" : ""} = ${sol.count}.`,
					`Longueur dans le fil : ${g.along} par rangée × ${g.across} rangée${g.across > 1 ? "s" : ""} = ${sol.count}.`,
				),
			),
		);
	else {
		const other = turnedBest ? sol.straight.count : (sol.turned?.count ?? 0);
		lines.push(
			t(
				tr(
					`${g.along} per row × ${g.across} row${g.across > 1 ? "s" : ""} = ${sol.count} (${turnedBest ? "parts turned; the other way" : "turned"}: ${other}).`,
					`${g.along} por fileira × ${g.across} fileira${g.across > 1 ? "s" : ""} = ${sol.count} (${turnedBest ? "peças giradas; no outro sentido" : "giradas"}: ${other}).`,
					`${g.along} par rangée × ${g.across} rangée${g.across > 1 ? "s" : ""} = ${sol.count} (${turnedBest ? "pièces tournées ; dans l’autre sens" : "tournées"} : ${other}).`,
				),
			),
		);
	}
	if (sol.noKerf > sol.count) {
		// which way(s) does the kerf take a row away?
		const traps = sol.mixed
			? []
			: [
					{ n: g.across, size: pw, total: W, across: true },
					{ n: g.along, size: pl, total: L, across: false },
				].filter((x) => fitCount(x.total, x.size, 0) > x.n);
		for (const trap of traps) {
			const need = fi(runLength(trap.n + 1, trap.size, p.kerf));
			const n1 = trap.n + 1;
			lines.push(
				t(
					trap.across
						? tr(
								`Across: ${n1} × ${fi(trap.size)} + ${trap.n} kerfs of ${k} = ${need} ${u} > ${fi(trap.total)} ${u}, the kerfs make row ${n1} impossible.`,
								`Na largura: ${n1} × ${fi(trap.size)} + ${trap.n} cortes de ${k} = ${need} ${u} > ${fi(trap.total)} ${u}; os cortes impedem a fileira ${n1}.`,
								`En largeur : ${n1} × ${fi(trap.size)} + ${trap.n} traits de scie de ${k} = ${need} ${u} > ${fi(trap.total)} ${u}, les traits de scie rendent la ${n1}e rangée impossible.`,
							)
						: tr(
								`Along: ${n1} × ${fi(trap.size)} + ${trap.n} kerfs of ${k} = ${need} ${u} > ${fi(trap.total)} ${u}, so only ${trap.n} per row.`,
								`No comprimento: ${n1} × ${fi(trap.size)} + ${trap.n} cortes de ${k} = ${need} ${u} > ${fi(trap.total)} ${u}; só ${trap.n} por fileira.`,
								`En longueur : ${n1} × ${fi(trap.size)} + ${trap.n} traits de scie de ${k} = ${need} ${u} > ${fi(trap.total)} ${u}, donc seulement ${trap.n} par rangée.`,
							),
				),
			);
		}
		if (!traps.length)
			lines.push(
				t(
					tr(
						`Without the ${k} ${u} kerfs you would count ${sol.noKerf}, but each cut eats wood.`,
						`Sem os cortes de ${k} ${u} daria ${sol.noKerf}, mas cada corte come madeira.`,
						`Sans les traits de scie de ${k} ${u}, on compterait ${sol.noKerf}, mais chaque coupe mange du bois.`,
					),
				),
			);
	} else if (!sol.mixed) {
		const wasteW = W - runLength(g.across, pw, p.kerf);
		const wasteL = L - runLength(g.along, pl, p.kerf);
		lines.push(
			t(
				tr(
					`Left over: ${fi(Math.max(0, wasteW))} ${u} across, ${fi(Math.max(0, wasteL))} ${u} along (kerfs of ${k} ${u} counted).`,
					`Sobra: ${fi(Math.max(0, wasteW))} ${u} na largura, ${fi(Math.max(0, wasteL))} ${u} no comprimento (cortes de ${k} ${u} contados).`,
					`Reste : ${fi(Math.max(0, wasteW))} ${u} en largeur, ${fi(Math.max(0, wasteL))} ${u} en longueur (traits de scie de ${k} ${u} comptés).`,
				),
			),
		);
	}
	if (p.stock.kind === "board" && p.part.length < 12)
		lines.push(
			t(
				tr(
					"Parts under 12 in are laid out in pairs and marked with a cross so they stay together until crosscutting.",
					"Peças com menos de 12 pol são traçadas em pares e marcadas com uma cruz.",
					"Les pièces de moins de 12 po sont jumelées et marquées d’une croix pour ne pas être séparées au débitage.",
				),
			),
		);
	return lines;
}

// ---------------------------------------------------------------------------
// Board
// ---------------------------------------------------------------------------

const WOOD: Record<string, { base: string; line: string }> = {
	pine: { base: "#f3dcae", line: "#d3a766" },
	maple: { base: "#f4e5c6", line: "#d8bd8a" },
	oak: { base: "#e6c48e", line: "#b98b4d" },
	cherry: { base: "#e3ab80", line: "#b3734c" },
	birch: { base: "#f5e7c9", line: "#d9c08e" },
	mdf: { base: "#c9a57a", line: "#b28d63" },
	particleboard: { base: "#dcbb84", line: "#b99361" },
	melamine: { base: "#f1eee7", line: "#dcd6ca" },
};
const woodOf = (p: LayoutPuzzle) =>
	WOOD[
		p.stock.kind === "board" || p.stock.kind === "plywood"
			? (p.stock.species ?? "pine")
			: p.stock.kind
	];

/** grain lines along the stock (deterministic per seed) */
function grainPaths(seed: number, p: LayoutPuzzle) {
	const rng = createRng(seed ^ 0x5eed);
	const W = p.stock.width;
	const L = p.stock.length;
	const gap = p.stock.kind === "board" ? 0.55 : 1.7;
	const out: { d: string; w: number }[] = [];
	for (let y = rng.range(0.1, gap); y < W; y += gap * rng.range(0.6, 1.4)) {
		const amp = rng.range(0.05, p.stock.kind === "board" ? 0.25 : 0.6);
		const segs = rng.int(3, 7);
		let d = `M -1 ${y.toFixed(2)}`;
		for (let i = 1; i <= segs; i++) {
			const x = ((L + 2) * i) / segs - 1;
			const cx = x - (L + 2) / segs / 2;
			d += ` Q ${cx.toFixed(1)} ${(y + rng.sign() * amp).toFixed(2)} ${x.toFixed(1)} ${(y + rng.range(-amp, amp) * 0.4).toFixed(2)}`;
		}
		out.push({ d, w: rng.range(0.5, 1.4) });
	}
	return out;
}

/** margins around the stock, px */
const M = { l: 30, t: 30, r: 10, b: 12 };

function LayoutBoard(props: GameProps) {
	const { q, answer, revealed } = props;
	const t = useT();
	const { p, sol } = usePuzzle(q);
	const commit = useCommit(props);
	const st = layoutState(answer);
	const board = p.stock.kind === "board";
	const box = useRef<HTMLDivElement>(null);
	const svg = useRef<SVGSVGElement>(null);
	const [size, setSize] = useState({ w: 360, h: 220 });
	useEffect(() => {
		const el = box.current;
		if (!el) return;
		const ro = new ResizeObserver(() =>
			setSize({ w: el.clientWidth, h: el.clientHeight }),
		);
		ro.observe(el);
		return () => ro.disconnect();
	}, []);
	const W = p.stock.width;
	const L = p.stock.length;
	const k = p.kerf;
	// px per po: fit the stock, but keep the parts big enough to tap (the stock may then scroll)
	const fit = Math.max(
		0.5,
		Math.min((size.w - M.l - M.r - 12) / L, (size.h - M.t - M.b - 12) / W),
	);
	const minDim = Math.min(p.part.width, p.part.length);
	const s = Math.max(fit, Math.min(20 / minDim, (size.w * 2.5) / L));
	const px = (n: number) => n / s;
	const svgW = L * s + M.l + M.r;
	const svgH = W * s + M.t + M.b;
	const wood = woodOf(p);
	const fleck = !p.stock.grain && p.stock.kind !== "melamine";
	const grain = useMemo(() => grainPaths(q.seed, p), [q.seed, p]);
	const rects = rectsOf(p, st.placed);
	const bad = layoutConflicts(rects, W, L, k);
	const id = `lay${q.seed}`;
	/** the saw kerf, drawn at least 1.5 px wide */
	const kd = Math.max(k, px(1.5));

	// a tap, not a scroll: pointer released near where it went down
	const down = useRef<{ x: number; y: number } | null>(null);
	const tap = (e: React.PointerEvent) => {
		const d = down.current;
		down.current = null;
		if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) return;
		if (revealed || !svg.current) return;
		const pt = svgPoint(svg.current, e);
		if (pt.x < -1 || pt.y < -1 || pt.x > L + 1 || pt.y > W + 1) return;
		const hit = rects.findIndex(
			(r) =>
				pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h,
		);
		if (hit >= 0) {
			play("deselect", { volume: 0.5 });
			commit({ ...st, placed: st.placed.filter((_, i) => i !== hit) });
			return;
		}
		const rot = p.canRotate && st.rot;
		const [w, h] = partDims(p, rot);
		const at = snapPart(pt.x, pt.y, w, h, rects, W, L, k);
		play("wood_place", { volume: 0.6 });
		commit({ ...st, placed: [...st.placed, { ...at, r: rot }] });
	};

	/** valid parts numbered in reading order */
	const numOf = new Map(
		rects
			.map((r, i) => ({ r, i }))
			.filter(({ i }) => !bad[i])
			.sort((a, b) => a.r.y - b.r.y || a.r.x - b.r.x)
			.map(({ i }, j) => [i, j + 1]),
	);
	const numFont = (w: number, h: number) =>
		Math.min(Math.min(w, h) * 0.55, px(15));
	const grainLines = (clip?: string) =>
		p.stock.grain && (
			<g clipPath={clip} stroke={wood.line} fill="none">
				{grain.map((g, i) => (
					<path key={i} d={g.d} strokeWidth={px(g.w)} opacity={0.8} />
				))}
			</g>
		);

	return (
		<Stage2D
			caption={t(
				revealed
					? tr(
							`Best layout: ${sol.count} parts. Dark lines: saw kerfs (${fi(k)} in). Hatched: waste.`,
							`Melhor plano: ${sol.count} peças. Linhas escuras: cortes de serra (${fi(k)} pol). Hachurado: sobra.`,
							`Meilleur plan : ${sol.count} pièces. Traits foncés : traits de scie (${fi(k)} po). Hachuré : perte.`,
						)
					: tr(
							`Tap: add / remove a part. Red: overlap, no room for the kerf, or off the ${board ? "board" : "sheet"}.`,
							`Toque: pôr / tirar uma peça. Vermelho: sobreposição, sem lugar para o corte ou fora ${board ? "da tábua" : "da chapa"}.`,
							`Touchez : ajouter ou enlever une pièce. En rouge : chevauchement, pas de place pour le trait de scie ou hors ${board ? "de la planche" : "du panneau"}.`,
						),
			)}
		>
			<div
				ref={box}
				className="absolute inset-0 flex overflow-auto overscroll-contain"
			>
				<svg
					ref={svg}
					width={svgW}
					height={svgH}
					viewBox={`${-M.l / s} ${-M.t / s} ${svgW / s} ${svgH / s}`}
					className="m-auto shrink-0 touch-pan-x touch-pan-y select-none"
					onPointerDown={(e) => {
						down.current = { x: e.clientX, y: e.clientY };
					}}
					onPointerUp={tap}
				>
					<title>{stockName(p, t)}</title>
					<defs>
						<clipPath id={`${id}-stock`}>
							<rect x={0} y={0} width={L} height={W} />
						</clipPath>
						<clipPath id={`${id}-parts`}>
							{sol.parts.map((r, i) => (
								<rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} />
							))}
						</clipPath>
						<pattern
							id={`${id}-hatch`}
							patternUnits="userSpaceOnUse"
							width={px(7)}
							height={px(7)}
							patternTransform="rotate(45)"
						>
							<line
								x1={0}
								y1={0}
								x2={0}
								y2={px(7)}
								stroke="#6b4a2c"
								strokeWidth={px(1.4)}
								opacity={0.7}
							/>
						</pattern>
						<pattern
							id={`${id}-fleck`}
							patternUnits="userSpaceOnUse"
							width={2}
							height={2}
						>
							{p.stock.kind === "particleboard" ? (
								<>
									<rect
										x={0.2}
										y={0.3}
										width={0.5}
										height={0.18}
										fill="#b58c58"
										transform="rotate(20 0.4 0.4)"
									/>
									<rect
										x={1.1}
										y={1.2}
										width={0.6}
										height={0.15}
										fill="#e9cc98"
										transform="rotate(-30 1.4 1.3)"
									/>
									<rect
										x={1.2}
										y={0.2}
										width={0.35}
										height={0.2}
										fill="#a67c4b"
									/>
									<rect
										x={0.3}
										y={1.4}
										width={0.4}
										height={0.14}
										fill="#c79d65"
										transform="rotate(60 0.5 1.5)"
									/>
								</>
							) : (
								<>
									<circle cx={0.4} cy={0.5} r={0.08} fill="#b08a60" />
									<circle cx={1.5} cy={1.3} r={0.07} fill="#d8b890" />
									<circle cx={1.1} cy={0.3} r={0.06} fill="#b89468" />
								</>
							)}
						</pattern>
					</defs>

					{/* dimensions */}
					<g className="fill-ink-soft font-display font-bold">
						<line
							x1={0}
							x2={L}
							y1={-px(10)}
							y2={-px(10)}
							stroke="#6b5a4a"
							strokeWidth={px(1)}
						/>
						{[0, L].map((x) => (
							<line
								key={x}
								x1={x}
								x2={x}
								y1={-px(15)}
								y2={-px(5)}
								stroke="#6b5a4a"
								strokeWidth={px(1)}
							/>
						))}
						<text
							x={L / 2}
							y={-px(14)}
							textAnchor="middle"
							fontSize={px(12)}
							paintOrder="stroke"
							stroke="#f6eddc"
							strokeWidth={px(4)}
						>
							{fi(L)} {t(UNIT)}
						</text>
						{p.stock.grain && (
							<text
								x={0}
								y={-px(19)}
								fontSize={px(11)}
								className="fill-sky-dark"
							>
								⟷ {t(tr("grain", "fio", "fil"))}
							</text>
						)}
						<line
							x1={-px(10)}
							x2={-px(10)}
							y1={0}
							y2={W}
							stroke="#6b5a4a"
							strokeWidth={px(1)}
						/>
						<text
							x={-px(14)}
							y={W / 2}
							textAnchor="middle"
							fontSize={px(12)}
							transform={`rotate(-90 ${-px(14)} ${W / 2})`}
						>
							{fi(W)} {t(UNIT)}
						</text>
					</g>

					{/* the stock */}
					<rect x={0} y={0} width={L} height={W} fill={wood.base} />
					{grainLines(`url(#${id}-stock)`)}
					{fleck && (
						<rect x={0} y={0} width={L} height={W} fill={`url(#${id}-fleck)`} />
					)}

					{revealed ? (
						<g>
							<rect
								x={0}
								y={0}
								width={L}
								height={W}
								fill={`url(#${id}-hatch)`}
							/>
							{sol.parts.map((r, i) => (
								<rect
									key={i}
									x={r.x}
									y={r.y}
									width={r.w}
									height={r.h}
									fill={wood.base}
								/>
							))}
							{grainLines(`url(#${id}-parts)`)}
							{fleck && (
								<rect
									x={0}
									y={0}
									width={L}
									height={W}
									fill={`url(#${id}-fleck)`}
									clipPath={`url(#${id}-parts)`}
								/>
							)}
							{sol.parts.map((r, i) => (
								<g key={i}>
									<rect
										x={r.x}
										y={r.y}
										width={r.w}
										height={r.h}
										fill="#fffdf8"
										fillOpacity={0.3}
										stroke="#5f9a0f"
										strokeWidth={px(2)}
									/>
									<text
										x={r.x + r.w / 2}
										y={r.y + r.h / 2}
										textAnchor="middle"
										dominantBaseline="central"
										fontSize={numFont(r.w, r.h)}
										paintOrder="stroke"
										stroke="#fffdf8"
										strokeWidth={px(3)}
										className="fill-leaf-dark font-display font-bold"
									>
										{i + 1}
									</text>
								</g>
							))}
							{sol.cuts.map((c, i) =>
								c.w <= c.h ? (
									<rect
										key={i}
										x={c.x + c.w / 2 - kd / 2}
										y={c.y}
										width={kd}
										height={c.h}
										fill="#3b3f46"
									/>
								) : (
									<rect
										key={i}
										x={c.x}
										y={c.y + c.h / 2 - kd / 2}
										width={c.w}
										height={kd}
										fill="#3b3f46"
									/>
								),
							)}
						</g>
					) : (
						rects.map((r, i) => {
							const wrong = bad[i];
							return (
								<g key={i}>
									{/* the saw line around the part */}
									<rect
										x={r.x - k / 2}
										y={r.y - k / 2}
										width={r.w + k}
										height={r.h + k}
										fill="none"
										stroke="#3b3f46"
										strokeWidth={kd}
									/>
									<rect
										x={r.x}
										y={r.y}
										width={r.w}
										height={r.h}
										fill={wrong ? "#ff595e" : "#1982c4"}
										fillOpacity={wrong ? 0.45 : 0.26}
										stroke={wrong ? "#d63c42" : "#0f5f94"}
										strokeWidth={px(1)}
									/>
									<text
										x={r.x + r.w / 2}
										y={r.y + r.h / 2}
										textAnchor="middle"
										dominantBaseline="central"
										fontSize={numFont(r.w, r.h)}
										className={clsx(
											"font-display font-bold",
											wrong ? "fill-tomato-dark" : "fill-sky-dark",
										)}
									>
										{wrong ? "!" : numOf.get(i)}
									</text>
								</g>
							);
						})
					)}
					<rect
						x={0}
						y={0}
						width={L}
						height={W}
						fill="none"
						stroke="#8a6a48"
						strokeWidth={px(1.5)}
					/>
				</svg>
			</div>
		</Stage2D>
	);
}

// ---------------------------------------------------------------------------
// Panel
// ---------------------------------------------------------------------------

/** the part, drawn small with its grain */
function PartIcon({ p }: { p: LayoutPuzzle }) {
	const r = p.part.width / p.part.length;
	const w = r > 1 ? 44 / r : 44;
	const h = Math.max(6, r > 1 ? 44 : 44 * r);
	const wood = woodOf(p);
	return (
		<svg width={48} height={48} viewBox="-2 -2 48 48" className="shrink-0">
			<title>part</title>
			<g transform={`translate(${(44 - w) / 2} ${(44 - h) / 2})`}>
				<rect width={w} height={h} fill={wood.base} stroke="#8a6a48" rx={1} />
				{p.stock.grain &&
					[0.3, 0.55, 0.8].map((f) => (
						<path
							key={f}
							d={`M 1 ${h * f} Q ${w / 2} ${h * f - 1.5} ${w - 1} ${h * f}`}
							stroke={wood.line}
							fill="none"
						/>
					))}
			</g>
		</svg>
	);
}

function LayoutPanel(props: GameProps) {
	const { q, answer, revealed } = props;
	const t = useT();
	const { p, sol } = usePuzzle(q);
	const commit = useCommit(props);
	const st = layoutState(answer);
	const board = p.stock.kind === "board";
	const u = t(UNIT);
	const rects = rectsOf(p, st.placed);
	const bad = layoutConflicts(rects, p.stock.width, p.stock.length, p.kerf);
	const good = bad.filter((b) => !b).length;
	const red = bad.length - good;
	const setCount = (c: number) => {
		play("select", { volume: 0.5 });
		commit({ ...st, count: Math.max(0, Math.min(99, c)) });
	};
	const score = st.count === undefined ? 0 : layoutScore(st.count, sol.count);
	const btn =
		"rounded-xl border-2 border-b-4 px-2 py-1.5 font-display text-sm font-semibold transition active:translate-y-0.5 disabled:opacity-40";

	return (
		<div className="space-y-2.5">
			<p className={clsx("text-sm text-ink-soft", revealed && "hidden")}>
				{t(
					tr(
						`Each saw cut takes ${fi(p.kerf)} in. Tap the ${board ? "board" : "sheet"} to try a layout, then give the count.`,
						`Cada corte de serra leva ${fi(p.kerf)} pol. Toque ${board ? "na tábua" : "na chapa"} para testar um plano e dê o número.`,
						`Chaque trait de scie prend ${fi(p.kerf)} po. Touchez ${board ? "la planche" : "le panneau"} pour essayer un plan, puis donnez le nombre.`,
					),
				)}
			</p>

			<div className="divide-y-2 divide-sawdust rounded-2xl border-2 border-sawdust bg-paper">
				<div className="flex items-baseline gap-2 px-3 py-1.5">
					<span className="w-[4.5rem] shrink-0 text-[11px] font-bold uppercase text-ink-soft">
						{t(tr("Stock", "Material", "Matériau"))}
					</span>
					<span className="font-display text-sm font-semibold">
						{stockName(p, t)} ·{" "}
						<span className="whitespace-nowrap tabular-nums">
							{dims3(p.stock.thickness, p.stock.width, p.stock.length, u)}
						</span>
					</span>
				</div>
				<div className="flex items-center gap-2 px-3 py-0.5">
					<span className="w-[4.5rem] shrink-0 text-[11px] font-bold uppercase text-ink-soft">
						{t(tr("Part", "Peça", "Pièce"))}
					</span>
					<span className="flex-1 font-display text-lg font-bold tabular-nums">
						{dims3(p.stock.thickness, p.part.width, p.part.length, u)}
					</span>
					<PartIcon p={p} />
				</div>
				<p
					className={clsx(
						"px-3 py-1.5 text-xs font-semibold",
						p.stock.grain ? "text-sky-dark" : "text-teal-dark",
					)}
				>
					{p.stock.grain ? "🔒 " : "↻ "}
					{t(grainRule(p))}
				</p>
			</div>

			{!revealed && (
				<div className="space-y-1.5 rounded-2xl bg-cream/80 px-3 py-2">
					<div className="flex items-center justify-between gap-2 text-sm">
						<span className="font-display font-semibold">
							{t(tr("Trial layout", "Plano de teste", "Plan d’essai"))}
						</span>
						<span className="tabular-nums">
							{good} {t(tr("part(s)", "peça(s)", "pièce(s)"))}
							{red > 0 && (
								<span className="font-semibold text-tomato">
									{" "}
									· {red} {t(tr("in red", "em vermelho", "en rouge"))}
								</span>
							)}
						</span>
					</div>
					<div className="flex gap-1.5">
						<div
							className="flex shrink-0 gap-1"
							title={
								p.canRotate
									? undefined
									: t(
											tr(
												"Turning is locked: the grain must follow the part’s length.",
												"Girar está bloqueado: o fio deve seguir o comprimento.",
												"Tourner est bloqué : le fil doit suivre la longueur de la pièce.",
											),
										)
							}
						>
							{[false, true].map((r) => (
								<button
									key={String(r)}
									type="button"
									disabled={!p.canRotate}
									aria-pressed={(p.canRotate && st.rot) === r}
									aria-label={t(
										r
											? tr("Place turned", "Pôr girada", "Placer tournée")
											: tr(
													"Place lengthwise",
													"Pôr no comprimento",
													"Placer en long",
												),
									)}
									onClick={() => {
										play("select", { volume: 0.5 });
										commit({ ...st, rot: r });
									}}
									className={clsx(
										btn,
										"w-11 text-lg leading-none",
										(p.canRotate && st.rot) === r
											? "border-sky-dark bg-sky text-white"
											: "border-sawdust bg-paper",
									)}
								>
									{r ? "▯" : "▭"}
								</button>
							))}
						</div>
						<button
							type="button"
							disabled={!st.placed.length}
							onClick={() => {
								play("deselect", { volume: 0.5 });
								commit({ ...st, placed: [] });
							}}
							className={clsx(btn, "flex-1 border-sawdust bg-paper")}
						>
							{t(tr("Clear", "Limpar", "Effacer"))}
						</button>
						<button
							type="button"
							disabled={!good}
							onClick={() => setCount(good)}
							className={clsx(
								btn,
								"flex-1 border-sky-dark bg-paper text-sky-dark",
							)}
						>
							{t(tr(`Answer ${good}`, `Responder ${good}`, `Répondre ${good}`))}
						</button>
					</div>
				</div>
			)}

			<div className="flex items-center justify-between gap-3">
				<span className="font-display text-base font-semibold leading-tight">
					{t(tr("Number of parts", "Número de peças", "Nombre de pièces"))}
				</span>
				<div className="flex items-center gap-2">
					<button
						type="button"
						aria-label="−"
						disabled={revealed || !st.count}
						onClick={() => setCount((st.count ?? 1) - 1)}
						className="grid size-12 place-items-center rounded-2xl border-2 border-b-4 border-sawdust bg-paper font-display text-3xl font-bold shadow-chunky-sm transition active:translate-y-0.5 disabled:opacity-40"
					>
						−
					</button>
					<span
						className={clsx(
							"min-w-18 rounded-2xl border-2 px-2 py-0.5 text-center font-display text-4xl font-bold tabular-nums",
							revealed
								? score === 1
									? "border-leaf bg-leaf/15"
									: score > 0
										? "border-sun bg-sun/20"
										: "border-tomato bg-tomato/10"
								: "border-sky bg-paper",
						)}
					>
						{st.count ?? "?"}
					</span>
					<button
						type="button"
						aria-label="+"
						disabled={revealed}
						onClick={() => setCount((st.count ?? 0) + 1)}
						className="grid size-12 place-items-center rounded-2xl border-2 border-b-4 border-sky-dark bg-sky font-display text-3xl font-bold text-white shadow-chunky-sm transition active:translate-y-0.5 disabled:opacity-40"
					>
						+
					</button>
				</div>
			</div>

			{revealed && (
				<div className="space-y-1 rounded-2xl bg-cream/80 p-3 text-sm">
					<ResultLine mine={st.count ?? "—"} target={sol.count} score={score} />
					{explain(p, sol, t).map((l) => (
						<p key={l}>{l}</p>
					))}
				</div>
			)}
		</div>
	);
}

export const LAYOUT: GameDef = { Board: LayoutBoard, Panel: LayoutPanel };
