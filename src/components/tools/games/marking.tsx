// avoid-ai-design-ignore-file: I2 — emoji here are game content (module and lesson art, currencies, share grid, ◀ ▶ slider ends), not decoration
/**
 * Measuring and squaring (C3 p. 3-10, C4 p. 38-47, 139-140). One decision per question, the
 * control in the side panel, the reading in the scene:
 *  - read_rule: read a mark on a rule — inches to the 1/16 (variant "in") or mm (variant "mm");
 *  - square_flip: check a combination square by marking, flipping and marking again;
 *  - square_edge: square on the reference face, blade on the edge: read the light gap;
 *  - diagonals: push the frame until its two diagonals are equal;
 *  - divide: tilt the rule until a number divisible by N falls on the far edge (C4 p. 47).
 */
import clsx from "clsx";
import { useEffect, useMemo, useState } from "react";
import { createRng } from "#/lib/rng";
import { play } from "#/lib/sfx";
import {
	fmt,
	type GameDef,
	type GameProps,
	ResultLine,
	scoreFromError,
	SliderPanel,
	Stage2D,
	tr,
	useT,
} from "./shared";

// avoid-ai-design-ignore: CP3 (a code comment, not a CTA)
/** 5 9/16 → "5 9/16", 0.5 → "1/2" */
export function inchFraction(v: number) {
	const whole = Math.floor(v + 1e-6);
	let n = Math.round((v - whole) * 16);
	let d = 16;
	if (n === 16) return `${whole + 1}`;
	while (n > 0 && n % 2 === 0) {
		n /= 2;
		d /= 2;
	}
	return n ? `${whole ? `${whole} ` : ""}${n}/${d}` : `${whole}`;
}

// ---------------------------------------------------------------------------
// Read a rule
// ---------------------------------------------------------------------------

function ruleSetup(q: GameProps["q"]) {
	const r = createRng(q.seed);
	if (q.variant === "mm") {
		const start = r.int(3, 30) * 10;
		return {
			start,
			span: 30,
			target: start + r.int(2, 56) / 2,
			px: 12,
			step: 0.5,
		};
	}
	const start = r.int(1, 9);
	return {
		start,
		span: 3.5,
		target: start + r.int(4, 52) / 16,
		px: 110,
		step: 1 / 16,
	};
}

const ruleScore = (q: GameProps["q"], v: number, target: number) =>
	q.variant === "mm"
		? Math.abs(v - target) < 0.01
			? 1
			: Math.abs(v - target) <= 0.51
				? 0.5
				: 0
		: Math.abs(v - target) < 0.001
			? 1
			: Math.abs(v - target) <= 1 / 16 + 0.001
				? 0.5
				: 0;

function RuleBoard({ q, answer, revealed }: GameProps) {
	const s = useMemo(() => ruleSetup(q), [q]);
	const mm = q.variant === "mm";
	const x0 = 30;
	const X = (v: number) => x0 + (v - s.start) * s.px;
	const ticks: { v: number; h: number; label?: string }[] = [];
	if (mm) {
		for (let i = 0; i <= s.span * 2; i++) {
			const v = s.start + i / 2;
			const whole = Number.isInteger(v);
			ticks.push({
				v,
				h: v % 10 === 0 ? 40 : v % 5 === 0 ? 30 : whole ? 22 : 12,
				label: v % 10 === 0 ? String(v / 10) : undefined,
			});
		}
	} else {
		for (let i = 0; i <= s.span * 16; i++) {
			const v = s.start + i / 16;
			const h =
				i % 16 === 0
					? 44
					: i % 8 === 0
						? 34
						: i % 4 === 0
							? 26
							: i % 2 === 0
								? 18
								: 11;
			ticks.push({ v, h, label: i % 16 === 0 ? String(v) : undefined });
		}
	}
	const mine = answer?.v;
	return (
		<Stage2D>
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>rule</title>
				<rect
					x={10}
					y={80}
					width={420}
					height={90}
					rx={4}
					fill="#e2e6ec"
					stroke="#9aa3ad"
					strokeWidth={2}
				/>
				{ticks.map((tk) => (
					<g key={tk.v}>
						<line
							x1={X(tk.v)}
							y1={80}
							x2={X(tk.v)}
							y2={80 + tk.h}
							stroke="#1c1d22"
							strokeWidth={tk.h > 30 ? 1.6 : 1}
						/>
						{tk.label && (
							<text
								x={X(tk.v)}
								y={80 + tk.h + 16}
								textAnchor="middle"
								className="fill-ink font-display text-[15px] font-bold"
							>
								{tk.label}
							</text>
						)}
					</g>
				))}
				<text
					x={420}
					y={162}
					textAnchor="end"
					className="fill-graphite text-[10px] font-bold"
				>
					{mm ? "cm" : "po"}
				</text>
				{/* the knife mark to read */}
				<polygon
					points={`${X(s.target) - 6},50 ${X(s.target) + 6},50 ${X(s.target)},78`}
					fill="#ff595e"
				/>
				<line
					x1={X(s.target)}
					y1={78}
					x2={X(s.target)}
					y2={130}
					stroke="#ff595e"
					strokeWidth={1.5}
				/>
				{revealed &&
					mine !== undefined &&
					Math.abs(mine - s.target) > 0.001 && (
						<line
							x1={X(mine)}
							y1={60}
							x2={X(mine)}
							y2={150}
							stroke="#1982c4"
							strokeWidth={2}
							strokeDasharray="5 4"
						/>
					)}
			</svg>
		</Stage2D>
	);
}

function RulePanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const s = useMemo(() => ruleSetup(q), [q]);
	const mm = q.variant === "mm";
	const v = answer?.v ?? s.start + s.span / 2;
	const show = (x: number) => (mm ? `${fmt(x)} mm` : `${inchFraction(x)} po`);
	return (
		<SliderPanel
			help={t(
				tr(
					"Read the red mark on the rule and set the same value.",
					"Leia a marca vermelha na régua e ajuste o mesmo valor.",
					"Lisez le trait rouge sur la règle et indiquez la même mesure.",
				),
			)}
			label={t(tr("Measurement", "Medida", "Mesure"))}
			left={show(s.start)}
			right={show(s.start + s.span)}
			value={v}
			display={show(v)}
			min={s.start}
			max={s.start + s.span}
			step={s.step}
			disabled={revealed}
			onChange={(x) =>
				setAnswer({ done: true, v: x, score: ruleScore(q, x, s.target) })
			}
			result={
				revealed && (
					<ResultLine
						mine={show(v)}
						target={show(s.target)}
						score={ruleScore(q, v, s.target)}
					/>
				)
			}
		/>
	);
}

// ---------------------------------------------------------------------------
// Flip test of a combination square
// ---------------------------------------------------------------------------

const GAPS = [0, 0.5, 1, 1.5, 2];
const flipGap = (seed: number) => createRng(seed).pick(GAPS);

function flipScore(v: number, gap: number) {
	const err = gap / 2;
	if (Math.abs(v - err) <= 0.12) return 1;
	if (gap > 0 && Math.abs(v - gap) <= 0.12) return 0.3;
	return scoreFromError(v - err, 0.12, 1);
}

function FlipBoard({ q, revealed }: GameProps) {
	const t = useT();
	const gap = flipGap(q.seed);
	const bx = 220;
	const base = 205;
	const topY = 45;
	// divergence exaggerated ×10 so it reads
	const dx = (gap / 2) * 10;
	return (
		<Stage2D
			caption={
				revealed
					? t(
							tr(
								"The gap between the two lines is twice the square’s error.",
								"A distância entre as linhas é o dobro do erro.",
								"L’écart entre les deux traits vaut deux fois l’erreur de l’équerre.",
							),
						)
					: undefined
			}
		>
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>flip</title>
				<rect x={20} y={30} width={400} height={175} fill="#f1dcb2" />
				{Array.from({ length: 9 }, (_, i) => (
					<path
						key={i}
						d={`M 20 ${45 + i * 18} C 140 ${40 + i * 18}, 300 ${50 + i * 18}, 420 ${45 + i * 18}`}
						stroke="#dfc08a"
						strokeWidth={1}
						fill="none"
					/>
				))}
				<line
					x1={20}
					y1={base}
					x2={420}
					y2={base}
					stroke="#8a5f2c"
					strokeWidth={4}
				/>
				<text
					x={24}
					y={base + 20}
					className="fill-graphite text-[10px] font-bold"
				>
					{t(
						tr(
							"straight reference edge",
							"canto reto de referência",
							"chant de référence bien droit",
						),
					)}
				</text>
				{/* square in its second (flipped) position, ghosted */}
				<g opacity={0.25}>
					<rect x={bx} y={base - 4} width={120} height={26} fill="#27324a" />
					<line
						x1={bx}
						y1={base}
						x2={bx - dx}
						y2={topY}
						stroke="#9aa3ad"
						strokeWidth={14}
					/>
				</g>
				{/* line 1 and line 2 (after flipping) */}
				<line
					x1={bx}
					y1={base}
					x2={bx + dx}
					y2={topY}
					stroke="#1982c4"
					strokeWidth={2}
				/>
				<line
					x1={bx}
					y1={base}
					x2={bx - dx}
					y2={topY}
					stroke="#ff595e"
					strokeWidth={2}
				/>
				<text
					x={bx + dx + 6}
					y={topY + 18}
					className="fill-crayon-deep text-[10px] font-bold"
				>
					1
				</text>
				<text
					x={bx - dx - 14}
					y={topY + 18}
					className="fill-ink text-[10px] font-bold"
				>
					2
				</text>
				{/* magnified gap at the top, with a mm scale */}
				<g transform={`translate(${bx} ${topY + 2})`}>
					<rect
						x={-60}
						y={-24}
						width={120}
						height={20}
						rx={4}
						fill="#fafbf9"
						stroke="#2b2118"
					/>
					{Array.from({ length: 9 }, (_, i) => (
						<line
							key={i}
							x1={-40 + i * 10}
							y1={-24}
							x2={-40 + i * 10}
							y2={i % 2 === 0 ? -14 : -18}
							stroke="#2b2118"
							strokeWidth={1}
						/>
					))}
					<line
						x1={dx}
						y1={-24}
						x2={dx}
						y2={-4}
						stroke="#1982c4"
						strokeWidth={2}
					/>
					<line
						x1={-dx}
						y1={-24}
						x2={-dx}
						y2={-4}
						stroke="#ff595e"
						strokeWidth={2}
					/>
					<text x={64} y={-10} className="fill-graphite text-[9px] font-bold">
						{t(tr("×10, 1 mm/tick", "×10, 1 mm/traço", "×10, 1 mm/trait"))}
					</text>
				</g>
			</svg>
		</Stage2D>
	);
}

function FlipPanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const gap = flipGap(q.seed);
	const v = answer?.v ?? 0;
	return (
		<SliderPanel
			help={t(
				tr(
					"Line 1 was marked along the blade, then the square was flipped and line 2 marked from the same point. What is the square’s error at the end of its blade?",
					"A linha 1 foi traçada, o esquadro virado e a linha 2 traçada do mesmo ponto. Qual é o erro do esquadro na ponta da lâmina?",
					"Le trait 1 a été tracé le long de la lame, puis l’équerre retournée et le trait 2 tracé du même point. Quelle est l’erreur de l’équerre au bout de la lame ?",
				),
			)}
			label={t(tr("Square error", "Erro do esquadro", "Erreur de l’équerre"))}
			left={t(tr("0 = true", "0 = exato", "0 = juste"))}
			right="2 mm"
			value={v}
			display={`${fmt(v, 2)} mm`}
			min={0}
			max={2}
			step={0.25}
			disabled={revealed}
			onChange={(x) =>
				setAnswer({ done: true, v: x, score: flipScore(x, gap) })
			}
			result={
				revealed && (
					<ResultLine
						mine={`${fmt(v, 2)} mm`}
						target={`${fmt(gap / 2, 2)} mm`}
						score={flipScore(v, gap)}
					/>
				)
			}
		/>
	);
}

// ---------------------------------------------------------------------------
// Is the edge square to the reference face?
// ---------------------------------------------------------------------------

const EDGE_OPTIONS = [
	tr(
		"The edge is square",
		"O canto está em esquadro",
		"Le chant est d’équerre",
	),
	tr(
		"Plane the top of the edge (face side)",
		"Aplaine o alto do canto",
		"Rabotez le haut du chant (côté parement)",
	),
	tr(
		"Plane the bottom of the edge",
		"Aplaine a parte de baixo do canto",
		"Rabotez le bas du chant",
	),
];
/** −1: top sticks out, 0: square, +1: bottom sticks out */
const edgeCase = (seed: number) => createRng(seed).pick([-1, 0, 1] as const);
const edgeAnswer = (c: -1 | 0 | 1) => (c === 0 ? 0 : c < 0 ? 1 : 2);

function EdgeBoard({ q, answer, revealed }: GameProps) {
	const t = useT();
	const c = edgeCase(q.seed);
	const ok = answer?.v === edgeAnswer(c);
	const x1 = 290;
	const top = 70;
	const bot = 180;
	const edgeTopX = x1 + (c < 0 ? 14 : 0);
	const edgeBotX = x1 + (c > 0 ? 14 : 0);
	const bladeX = Math.max(edgeTopX, edgeBotX);
	return (
		<Stage2D
			caption={
				revealed
					? t(
							c === 0
								? tr(
										"No light under the blade: square.",
										"Nenhuma luz sob a lâmina: esquadro.",
										"Aucun jour sous la lame : d’équerre.",
									)
								: tr(
										"The light shows where the edge is low; plane the side that touches the blade.",
										"A luz mostra o lado baixo; aplaine o lado que toca a lâmina.",
										"Le jour montre le côté bas ; on rabote le côté qui touche la lame.",
									),
						)
					: undefined
			}
		>
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>edge</title>
				{/* board end (section), face on top, edge on the right */}
				<polygon
					points={`80,${top} ${edgeTopX},${top} ${edgeBotX},${bot} 80,${bot}`}
					fill="#e9cf9f"
					stroke="#b98d55"
					strokeWidth={2}
				/>
				{Array.from({ length: 5 }, (_, i) => (
					<path
						key={i}
						d={`M 90 ${bot - 10 - i * 18} q 100 -30 ${edgeBotX - 100} -10`}
						stroke="#d0ab70"
						strokeWidth={1}
						fill="none"
					/>
				))}
				{/* reference mark on the face */}
				<path
					d={`M 150 ${top} l 12 -14 l 12 14`}
					stroke="#2b2118"
					strokeWidth={2.5}
					fill="none"
				/>
				<text
					x={130}
					y={top - 20}
					className="fill-graphite text-[9px] font-bold"
				>
					{t(tr("reference face", "face de referência", "face de référence"))}
				</text>
				{/* light gap between blade and edge */}
				{c !== 0 && (!revealed || !ok) && (
					<polygon
						points={`${edgeTopX},${top} ${bladeX},${top} ${bladeX},${bot} ${edgeBotX},${bot}`}
						fill="#ffe066"
						opacity={0.95}
					/>
				)}
				{/* try square: stock on the face, blade down the edge */}
				<rect
					x={200}
					y={top - 22}
					width={bladeX - 200 + 8}
					height={22}
					rx={3}
					fill="#8a5f2c"
				/>
				<rect
					x={bladeX}
					y={top - 22}
					width={6}
					height={bot - top + 40}
					fill="#c3c9d1"
					stroke="#6b7480"
				/>
			</svg>
		</Stage2D>
	);
}

function EdgePanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const right = edgeAnswer(edgeCase(q.seed));
	return (
		<div className="space-y-2">
			<p className="text-sm text-graphite">
				{t(
					tr(
						"The square’s stock is pressed on the reference face, its blade against the edge. Look at the light under the blade.",
						"O esquadro está apoiado na face de referência, a lâmina contra o canto. Olhe a luz sob a lâmina.",
						"Le bras de l’équerre est appuyé sur la face de référence, la lame contre le chant. Regardez le jour sous la lame.",
					),
				)}
			</p>
			{EDGE_OPTIONS.map((o, i) => {
				const chosen = answer?.v === i;
				return (
					<button
						key={o.en}
						type="button"
						disabled={revealed}
						onClick={() => {
							play("select");
							setAnswer({ done: true, v: i, score: i === right ? 1 : 0 });
						}}
						className={clsx(
							"w-full rounded-2xl border-2 border-b-4 bg-sheet px-3 py-2.5 text-left font-display font-semibold transition",
							revealed
								? i === right
									? "border-crayon bg-crayon/15"
									: chosen
										? "border-ink bg-ink/10"
										: "border-alloy opacity-60"
								: chosen
									? "border-crayon bg-crayon/10"
									: "border-alloy",
						)}
					>
						{t(o)}
					</button>
				);
			})}
		</div>
	);
}

// ---------------------------------------------------------------------------
// Squaring a frame by its diagonals
// ---------------------------------------------------------------------------

const FW = 600;
const FH = 400;
const diag = (s: number) =>
	[Math.hypot(FW + s, FH), Math.hypot(FW - s, FH)] as const;
const diagStart = (seed: number) => {
	const r = createRng(seed);
	return Math.round(r.pick([-1, 1]) * r.range(8, 18) * 2) / 2;
};
const diagScore = (s: number) => {
	const [a, b] = diag(s);
	return scoreFromError(Math.round(a) - Math.round(b), 1, 12);
};

function DiagBoard({ q, answer, revealed }: GameProps) {
	const t = useT();
	const s = answer?.v ?? diagStart(q.seed);
	const [d1, d2] = diag(s);
	const k = 0.42;
	const ox = 220 - (FW * k) / 2;
	const oy = 200;
	const P = (x: number, y: number) => `${ox + x * k},${oy - y * k}`;
	const bl = [0, 0];
	const br = [FW, 0];
	const tr_ = [FW + s * 4, FH];
	const tl = [s * 4, FH];
	const equal = Math.round(d1) === Math.round(d2);
	const col = (a: number, b: number) =>
		revealed ? (equal ? "#5f9a0f" : "#ff595e") : a > b ? "#1982c4" : "#6a4c93";
	return (
		<Stage2D
			caption={
				revealed
					? t(
							equal
								? tr(
										"Equal diagonals: the frame is square.",
										"Diagonais iguais: o quadro está em esquadro.",
										"Diagonales égales : le cadre est d’équerre.",
									)
								: tr(
										"The diagonals still differ: the frame is out of square.",
										"As diagonais ainda diferem.",
										"Les diagonales diffèrent encore : le cadre n’est pas d’équerre.",
									),
						)
					: undefined
			}
		>
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>frame</title>
				<polygon
					points={[
						P(bl[0], bl[1]),
						P(br[0], br[1]),
						P(tr_[0], tr_[1]),
						P(tl[0], tl[1]),
					].join(" ")}
					fill="none"
					stroke="#b98d55"
					strokeWidth={16}
					strokeLinejoin="miter"
				/>
				<polygon
					points={[
						P(bl[0], bl[1]),
						P(br[0], br[1]),
						P(tr_[0], tr_[1]),
						P(tl[0], tl[1]),
					].join(" ")}
					fill="none"
					stroke="#e9cf9f"
					strokeWidth={12}
					strokeLinejoin="miter"
				/>
				{/* tape along both diagonals */}
				<line
					x1={ox}
					y1={oy}
					x2={ox + tr_[0] * k}
					y2={oy - tr_[1] * k}
					stroke={col(d1, d2)}
					strokeWidth={3}
					strokeDasharray="10 5"
				/>
				<line
					x1={ox + br[0] * k}
					y1={oy}
					x2={ox + tl[0] * k}
					y2={oy - tl[1] * k}
					stroke={col(d2, d1)}
					strokeWidth={3}
					strokeDasharray="10 5"
				/>
				<g
					transform={`translate(${ox + (tr_[0] * k) / 2 - 70} ${oy - (tr_[1] * k) / 2 - 18})`}
				>
					<rect
						width={62}
						height={20}
						rx={10}
						fill="#fafbf9"
						stroke={col(d1, d2)}
						strokeWidth={2}
					/>
					<text
						x={31}
						y={14}
						textAnchor="middle"
						className="fill-ink font-display text-[11px] font-bold"
					>
						{Math.round(d1)} mm
					</text>
				</g>
				<g
					transform={`translate(${ox + ((br[0] + tl[0]) * k) / 2 + 8} ${oy - (tl[1] * k) / 2 - 18})`}
				>
					<rect
						width={62}
						height={20}
						rx={10}
						fill="#fafbf9"
						stroke={col(d2, d1)}
						strokeWidth={2}
					/>
					<text
						x={31}
						y={14}
						textAnchor="middle"
						className="fill-ink font-display text-[11px] font-bold"
					>
						{Math.round(d2)} mm
					</text>
				</g>
			</svg>
		</Stage2D>
	);
}

function DiagPanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const s = answer?.v ?? diagStart(q.seed);
	const [d1, d2] = diag(s);
	return (
		<SliderPanel
			help={t(
				tr(
					"The glued frame is clamped. Push its corner until the frame is square — measure the diagonals with the tape.",
					"O quadro colado está nos grampos. Empurre o canto até ficar em esquadro — meça as diagonais.",
					"Le cadre collé est sous serres. Poussez le coin jusqu’à ce qu’il soit d’équerre, en mesurant les diagonales au ruban.",
				),
			)}
			label={t(tr("Push the corner", "Empurrar o canto", "Pousser le coin"))}
			left="◀"
			right="▶"
			value={s}
			min={-25}
			max={25}
			step={0.5}
			disabled={revealed}
			onChange={(x) => setAnswer({ done: true, v: x, score: diagScore(x) })}
			result={
				revealed && (
					<>
						<ResultLine
							mine={`Δ ${Math.abs(Math.round(d1) - Math.round(d2))} mm`}
							target="Δ 0 mm"
							score={diagScore(s)}
						/>
						<p className="text-sm text-graphite">
							{t(
								tr(
									"The guide’s rule: with 8 mm of difference, bring the long diagonal in by 4 mm (a clamp across it).",
									"Regra do guia: 8 mm de diferença → encurtar a diagonal longa em 4 mm.",
									"Règle du guide : 8 mm de différence → ramener la longue diagonale de 4 mm (une serre en travers).",
								),
							)}
						</p>
					</>
				)
			}
		/>
	);
}

// ---------------------------------------------------------------------------
// Dividing a width into equal parts with a tilted rule
// ---------------------------------------------------------------------------

const WIDTHS = [
	{ w: 7 + 3 / 8, n: 3 },
	{ w: 6 + 5 / 8, n: 4 },
	{ w: 5 + 3 / 4, n: 3 },
	{ w: 7 + 1 / 8, n: 4 },
	{ w: 4 + 1 / 2, n: 5 },
	{ w: 5 + 1 / 4, n: 3 },
];
const divSetup = (seed: number) => createRng(seed).pick(WIDTHS);
const reading = (w: number, deg: number) => w / Math.cos((deg * Math.PI) / 180);
function divScore(w: number, n: number, deg: number) {
	const r = reading(w, deg);
	const m = Math.round(r / n) * n;
	if (m < w) return 0;
	const e = Math.abs(r - m);
	return e <= 1 / 32 ? 1 : e <= 1 / 16 ? 0.5 : 0;
}

/** The board seen from above: two rives, the rule pivoting on its zero at the left rive. */
function DivideSvg({
	w,
	n,
	deg,
	marks,
}: {
	w: number;
	n: number;
	deg: number;
	marks: boolean;
}) {
	const t = useT();
	const S = 36;
	const lx = 80;
	const rx = lx + w * S;
	const py = 214;
	const a = (deg * Math.PI) / 180;
	const ux = Math.cos(a);
	const uy = -Math.sin(a);
	const R = reading(w, deg);
	const len = 12;
	const m = Math.round(R / n) * n;
	// where the rule crosses the right rive
	const cy = py - Math.tan(a) * w * S;
	return (
		<svg viewBox="0 0 440 240" className="h-full w-full">
			<title>divide</title>
			<rect
				x={lx}
				y={10}
				width={rx - lx}
				height={220}
				fill="#f1dcb2"
				stroke="#b98d55"
				strokeWidth={2}
			/>
			<line x1={lx} y1={10} x2={lx} y2={230} stroke="#8a5f2c" strokeWidth={3} />
			<line x1={rx} y1={10} x2={rx} y2={230} stroke="#8a5f2c" strokeWidth={3} />
			<text
				x={lx - 6}
				y={40}
				textAnchor="end"
				className="fill-graphite text-[9px] font-bold"
			>
				{t(tr("left edge", "borda esq.", "rive gauche"))}
			</text>
			<text x={rx + 6} y={40} className="fill-graphite text-[9px] font-bold">
				{t(tr("right edge", "borda dir.", "rive droite"))}
			</text>
			<text
				x={(lx + rx) / 2}
				y={26}
				textAnchor="middle"
				className="fill-ink text-[10px] font-bold"
			>
				{inchFraction(w)} po → {n}{" "}
				{t(tr("equal parts", "partes iguais", "parties égales"))}
			</text>
			{/* rule, zero on the left rive */}
			<g transform={`translate(${lx} ${py}) rotate(${-deg})`}>
				<rect
					x={-4}
					y={-14}
					width={len * S + 8}
					height={18}
					fill="#e2e6ec"
					stroke="#9aa3ad"
					opacity={0.95}
				/>
				{Array.from({ length: len * 8 + 1 }, (_, i) => {
					const x = (i / 8) * S;
					const h = i % 8 === 0 ? 12 : i % 4 === 0 ? 8 : 5;
					return (
						<line
							key={i}
							x1={x}
							y1={-14}
							x2={x}
							y2={-14 + h}
							stroke="#1c1d22"
							strokeWidth={i % 8 === 0 ? 1.3 : 0.7}
						/>
					);
				})}
				{Array.from({ length: len + 1 }, (_, i) => (
					<text
						key={i}
						x={i * S}
						y={1}
						textAnchor="middle"
						className="fill-ink text-[8px] font-bold"
					>
						{i}
					</text>
				))}
			</g>
			<circle
				cx={lx}
				cy={py - 5}
				r={5}
				fill="none"
				stroke="#1982c4"
				strokeWidth={2}
			/>
			<text
				x={lx + 8}
				y={py + 18}
				className="fill-crayon-deep text-[9px] font-bold"
			>
				{t(tr("0 stays here", "0 fica aqui", "le 0 reste ici"))}
			</text>
			{/* reading at the right rive */}
			{cy > 12 && (
				<g>
					<circle
						cx={rx}
						cy={cy - 5}
						r={7}
						fill="none"
						stroke="#ff595e"
						strokeWidth={2.5}
					/>
					<g transform={`translate(${rx + 10} ${Math.max(52, cy - 16)})`}>
						<rect
							width={58}
							height={22}
							rx={11}
							fill="#fafbf9"
							stroke="#ff595e"
							strokeWidth={2}
						/>
						<text
							x={29}
							y={15}
							textAnchor="middle"
							className="fill-ink font-display text-[11px] font-bold"
						>
							{inchFraction(Math.round(R * 16) / 16)}
						</text>
					</g>
				</g>
			)}
			{marks &&
				Array.from({ length: n - 1 }, (_, i) => {
					const d = ((i + 1) * m) / n;
					const px = lx + ux * d * S;
					const pyy = py + uy * d * S;
					return (
						<g key={d}>
							<circle cx={px} cy={pyy - 6} r={4} fill="#ff595e" />
							<text
								x={px}
								y={pyy - 14}
								textAnchor="middle"
								className="fill-ink text-[9px] font-bold"
							>
								{fmt(d, Number.isInteger(d) ? 0 : 1)}
							</text>
							<line
								x1={px}
								y1={10}
								x2={px}
								y2={230}
								stroke="#5f9a0f"
								strokeWidth={2}
								strokeDasharray="6 4"
							/>
						</g>
					);
				})}
		</svg>
	);
}

function DivideBoard({ q, answer, revealed }: GameProps) {
	const t = useT();
	const { w, n } = divSetup(q.seed);
	const deg = answer?.v ?? 0;
	const ok = divScore(w, n, deg) > 0;
	return (
		<Stage2D
			caption={
				revealed
					? t(
							ok
								? tr(
										"Marks at equal steps along the rule give equal parts across the board.",
										"Marcas a passos iguais dão partes iguais.",
										"Des repères à pas égaux sur la règle donnent des parties égales sur la planche.",
									)
								: tr(
										"The number on the right edge must divide exactly by the number of parts.",
										"O número na borda direita deve ser divisível.",
										"Le nombre sur la rive droite doit se diviser exactement par le nombre de parties.",
									),
						)
					: undefined
			}
		>
			<DivideSvg w={w} n={n} deg={deg} marks={revealed && ok} />
		</Stage2D>
	);
}

/** Lesson demo: the rule tilts from 0 until 9 lands on the far rive of an 8 in board, then the marks appear. */
export function DivideDemo() {
	const w = 8;
	const n = 3;
	const target = (Math.acos(w / 9) * 180) / Math.PI;
	const [deg, setDeg] = useState(0);
	const [marks, setMarks] = useState(false);
	useEffect(() => {
		let raf = 0;
		let t0 = performance.now();
		const tick = (now: number) => {
			const e = (now - t0) / 1000;
			if (e < 0.8) {
				setDeg(0);
				setMarks(false);
			} else if (e < 3.3)
				setDeg(target * Math.sin((((e - 0.8) / 2.5) * Math.PI) / 2));
			else if (e < 6.5) {
				setDeg(target);
				setMarks(true);
			} else t0 = now;
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [target]);
	return (
		<div className="h-full bg-stage p-2">
			<DivideSvg w={w} n={n} deg={deg} marks={marks} />
		</div>
	);
}

function DivideHow({ n }: { n: number }) {
	const t = useT();
	const steps = [
		tr(
			"Keep the rule’s 0 on the left edge.",
			"Mantenha o 0 da régua na borda esquerda.",
			"Gardez le 0 de la règle sur la rive gauche.",
		),
		tr(
			`Tilt the rule until a whole number that divides by ${n} lands exactly on the right edge (watch the red circle).`,
			`Incline a régua até um número inteiro divisível por ${n} cair na borda direita (círculo vermelho).`,
			`Inclinez la règle jusqu’à ce qu’un nombre entier divisible par ${n} tombe pile sur la rive droite (cercle rouge).`,
		),
		tr(
			"Mark at each equal step along the rule: those marks split the width equally.",
			"Marque a cada passo igual na régua.",
			"Marquez à chaque pas égal le long de la règle : ces repères partagent la largeur en parts égales.",
		),
	];
	return (
		<div className="rounded-2xl bg-ground/80 p-3 text-sm">
			<p className="mb-1 font-display font-bold">
				{t(tr("How it works", "Como fazer", "Comment faire"))}
			</p>
			<ol className="list-decimal space-y-0.5 pl-5">
				{steps.map((s) => (
					<li key={s.en}>{t(s)}</li>
				))}
			</ol>
			<p className="mt-1 text-xs text-graphite">
				{t(
					tr(
						"Example (C4 p. 47): 8 in board in 3 → put 9 on the edge → marks at 3 and 6.",
						"Exemplo: tábua de 8 pol em 3 → 9 na borda → marcas em 3 e 6.",
						"Exemple (C4 p. 47) : planche de 8 po en 3 → on met 9 sur la rive → repères à 3 et à 6.",
					),
				)}
			</p>
		</div>
	);
}

function DividePanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const { w, n } = divSetup(q.seed);
	const deg = answer?.v ?? 0;
	return (
		<div className="space-y-2">
			<DivideHow n={n} />
			<SliderPanel
				help={t(
					tr(
						"Tilt the rule with the slider.",
						"Incline a régua com o controle.",
						"Inclinez la règle avec le curseur.",
					),
				)}
				label={t(tr("Tilt the rule", "Inclinar a régua", "Incliner la règle"))}
				left="0°"
				right="45°"
				value={deg}
				min={0}
				max={45}
				step={0.1}
				disabled={revealed}
				onChange={(x) =>
					setAnswer({ done: true, v: x, score: divScore(w, n, x) })
				}
				result={
					revealed && (
						<ResultLine
							mine={`${inchFraction(Math.round(reading(w, deg) * 32) / 32)} po`}
							target={t(
								tr(
									`a multiple of ${n}`,
									`um múltiplo de ${n}`,
									`un multiple de ${n}`,
								),
							)}
							score={divScore(w, n, deg)}
						/>
					)
				}
			/>
		</div>
	);
}

export const READ_RULE: GameDef = { Board: RuleBoard, Panel: RulePanel };
export const SQUARE_FLIP: GameDef = { Board: FlipBoard, Panel: FlipPanel };
export const SQUARE_EDGE: GameDef = { Board: EdgeBoard, Panel: EdgePanel };
export const DIAGONALS: GameDef = { Board: DiagBoard, Panel: DiagPanel };
export const DIVIDE: GameDef = { Board: DivideBoard, Panel: DividePanel };
