/**
 * Glue-up minigames (C4 ch. 4 « Serrage », p. 134-144):
 *  - glue_panel: place the clamps on a glued panel and choose the cauls (cales martyres). After
 *    « Vérifier », each clamp's pressure zone is drawn as in fig. 4.27: 45° lines from both jaws
 *    make a diamond; the zones must touch at the first glue joint; thick cauls widen them;
 *  - glue_pressure: tighten until the joint closes with a small, even bead (low to medium pressure);
 *  - glue_align: the panel bows as the clamp tightens off its thickness — raise or lower the clamp
 *    until it is flat (fig. 4.36: convex on top → raise the clamp; concave → lower it).
 */
import clsx from "clsx";
import { useRef } from "react";
import { createRng } from "#/lib/rng";
import { play } from "#/lib/sfx";
import {
	type GameDef,
	type GameProps,
	ResultLine,
	scoreFromError,
	SliderPanel,
	Stage2D,
	svgPoint,
	tr,
	useT,
} from "./shared";

// ---------------------------------------------------------------------------
// Placing clamps on a panel
// ---------------------------------------------------------------------------

export const PX0 = 40;
export const PX1 = 400;
export const PY0 = 50;
export const PY1 = 190;
export const BOARDS = 4;
/** mm per SVG unit (panel 900 mm long) */
const MMPX = 900 / (PX1 - PX0);

export type Cauls = "none" | "thin" | "thick";
export interface PanelState {
	clamps: number[];
	cauls: Cauls;
}

export const panelState = (a: GameProps["answer"]): PanelState => {
	const s = a?.state as PanelState | undefined;
	return { clamps: s?.clamps ?? [], cauls: s?.cauls ?? "none" };
};
/** half-width a caul adds to the zone at the jaw (it spreads the pressure along the edge) */
export const CAUL_SPREAD: Record<Cauls, number> = { none: 0, thin: 6, thick: 26 };

export const glueLines = () =>
	Array.from(
		{ length: BOARDS - 1 },
		(_, i) => PY0 + ((i + 1) * (PY1 - PY0)) / BOARDS,
	);

/** is point x of the glue joint at y pressed? Each clamp presses a diamond between its jaws. */
export function pressed(clamps: number[], x: number, y: number, cauls: Cauls) {
	const d = Math.min(y - PY0, PY1 - y) + CAUL_SPREAD[cauls];
	return clamps.some((c) => Math.abs(x - c) <= d);
}

export function panelScore(clamps: number[], cauls: Cauls) {
	if (!clamps.length) return { score: 0, coverage: 0 };
	let hit = 0;
	let n = 0;
	for (const y of glueLines())
		for (let x = PX0; x <= PX1; x += 3) {
			n++;
			if (pressed(clamps, x, y, cauls)) hit++;
		}
	const coverage = hit / n;
	const first = (PY1 - PY0) / BOARDS + CAUL_SPREAD[cauls];
	const ideal = Math.ceil((PX1 - PX0) / (2 * first)) + 1;
	const economy =
		clamps.length <= ideal + 2
			? 1
			: Math.max(0, 1 - (clamps.length - ideal - 2) * 0.25);
	const score =
		(coverage >= 0.999 ? 0.7 : coverage * 0.5) +
		(cauls === "none" ? 0 : 0.2) +
		0.1 * economy;
	return { score, coverage };
}

/** a pipe clamp seen from above: pipe across the panel, jaws on both edges */
function PipeClamp({ x }: { x: number }) {
	return (
		<g>
			<rect
				x={x - 4}
				y={PY0 - 26}
				width={8}
				height={PY1 - PY0 + 52}
				rx={4}
				fill="#3b3f46"
			/>
			<rect
				x={x - 11}
				y={PY0 - 18}
				width={22}
				height={14}
				rx={2}
				fill="#ff595e"
			/>
			<rect
				x={x - 11}
				y={PY1 + 4}
				width={22}
				height={14}
				rx={2}
				fill="#ff595e"
			/>
			<rect x={x - 2} y={PY1 + 18} width={4} height={12} fill="#9aa3ad" />
			<rect
				x={x - 10}
				y={PY1 + 28}
				width={20}
				height={5}
				rx={2}
				fill="#b5673a"
			/>
		</g>
	);
}

function PanelBoard({ answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const st = panelState(answer);
	const svg = useRef<SVGSVGElement>(null);
	const lines = glueLines();
	const cs = CAUL_SPREAD[st.cauls];
	const set = (clamps: number[]) =>
		setAnswer({
			done: clamps.length > 0,
			score: panelScore(clamps, st.cauls).score,
			state: { clamps, cauls: st.cauls },
		});
	const tap = (e: React.PointerEvent) => {
		if (revealed || !svg.current) return;
		const p = svgPoint(svg.current, e);
		if (p.x < PX0 - 10 || p.x > PX1 + 10 || p.y < PY0 - 30 || p.y > PY1 + 40)
			return;
		const hit = st.clamps.findIndex((c) => Math.abs(c - p.x) < 10);
		if (hit >= 0) {
			play("deselect", { volume: 0.5 });
			set(st.clamps.filter((_, i) => i !== hit));
			return;
		}
		play("wood_place", { volume: 0.6 });
		set([
			...st.clamps,
			Math.round(Math.max(PX0 + 4, Math.min(PX1 - 4, p.x)) / 5) * 5,
		]);
	};
	const cauls = st.cauls === "none" ? 0 : st.cauls === "thick" ? 10 : 4;
	return (
		<Stage2D
			caption={
				revealed
					? t(
							tr(
								"Each clamp presses a diamond (45° from both jaws). Green: glue joint pressed. Red: not pressed — the joint may open there.",
								"Cada grampo pressiona um losango. Verde: junta pressionada. Vermelho: sem pressão.",
								"Chaque serre presse un losange (45° depuis les deux mâchoires). Vert : joint pressé. Rouge : non pressé, le joint risque de s’ouvrir.",
							),
						)
					: undefined
			}
		>
			<svg
				ref={svg}
				viewBox="0 0 440 250"
				className="h-full w-full touch-none select-none"
				onPointerDown={tap}
			>
				<title>panel</title>
				{Array.from({ length: BOARDS }, (_, i) => {
					const y = PY0 + (i * (PY1 - PY0)) / BOARDS;
					return (
						<rect
							key={i}
							x={PX0}
							y={y}
							width={PX1 - PX0}
							height={(PY1 - PY0) / BOARDS}
							fill={i % 2 ? "#ecd3a3" : "#f3dcb0"}
							stroke="#c9a46c"
							strokeWidth={0.8}
						/>
					);
				})}
				{lines.map((y) => (
					<line
						key={y}
						x1={PX0}
						y1={y}
						x2={PX1}
						y2={y}
						stroke="#c9a46c"
						strokeWidth={1.4}
					/>
				))}
				{revealed &&
					st.clamps.map((c) => {
						const m = (PY0 + PY1) / 2;
						const h = (PY1 - PY0) / 2;
						return (
							<polygon
								key={`z${c}`}
								points={`${c - cs},${PY0} ${c + cs},${PY0} ${c + cs + h},${m} ${c + cs},${PY1} ${c - cs},${PY1} ${c - cs - h},${m}`}
								fill="#8ac926"
								opacity={0.28}
								stroke="#5f9a0f"
							/>
						);
					})}
				{revealed &&
					lines.map((y) =>
						Array.from({ length: Math.ceil((PX1 - PX0) / 4) }, (_, i) => {
							const x = PX0 + i * 4;
							return (
								<line
									key={`${y}-${x}`}
									x1={x}
									y1={y}
									x2={Math.min(PX1, x + 4)}
									y2={y}
									stroke={
										pressed(st.clamps, x + 2, y, st.cauls)
											? "#5f9a0f"
											: "#ff595e"
									}
									strokeWidth={3}
								/>
							);
						}),
					)}
				{/* cauls: strips along both edges, between the jaws and the wood */}
				{cauls > 0 &&
					[PY0 - cauls, PY1].map((y) => (
						<rect
							key={y}
							x={PX0}
							y={y}
							width={PX1 - PX0}
							height={cauls}
							fill="#c79a5b"
							stroke="#9a7040"
							strokeWidth={0.6}
						/>
					))}
				{/* dents where bare jaws bit into the edges */}
				{revealed &&
					st.cauls === "none" &&
					st.clamps.map((c) =>
						[PY0, PY1 - 3].map((y) => (
							<rect
								key={`${c}-${y}`}
								x={c - 9}
								y={y}
								width={18}
								height={3}
								fill="#7a4a26"
							/>
						)),
					)}
				{st.clamps.map((c) => (
					<PipeClamp key={c} x={c} />
				))}
				<text
					x={PX0}
					y={PY0 - 32}
					className="fill-ink-soft text-[9px] font-bold"
				>
					{t(
						tr(
							"glued panel, 900 mm — tap to add a clamp, tap a clamp to remove it",
							"painel colado, 900 mm — toque para pôr ou tirar um grampo",
							"panneau collé, 900 mm — touchez pour ajouter une serre, touchez-la pour l’enlever",
						),
					)}
				</text>
			</svg>
		</Stage2D>
	);
}

const CAUL_OPTIONS: { id: Cauls; name: ReturnType<typeof tr> }[] = [
	{ id: "none", name: tr("No cauls", "Sem calços", "Sans cales") },
	{ id: "thin", name: tr("Thin cauls", "Calços finos", "Cales minces") },
	{ id: "thick", name: tr("Thick cauls", "Calços grossos", "Cales épaisses") },
];

function PanelPanel({ answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const st = panelState(answer);
	const sorted = [...st.clamps].sort((a, b) => a - b);
	const s = panelScore(st.clamps, st.cauls);
	const setCauls = (cauls: Cauls) => {
		play("select");
		setAnswer({
			done: st.clamps.length > 0,
			score: panelScore(st.clamps, cauls).score,
			state: { clamps: st.clamps, cauls },
		});
	};
	return (
		<div className="space-y-2">
			<p className="text-sm text-ink-soft">
				{t(
					tr(
						"The boards are glued. Tap the panel to place pipe clamps so every glue joint is pressed along its whole length, and choose the cauls between the jaws and the wood.",
						"As tábuas estão coladas. Toque no painel para pôr grampos e escolha os calços.",
						"Les planches sont encollées. Touchez le panneau pour placer des serres à tuyau, de sorte que chaque joint soit pressé sur toute sa longueur, et choisissez les cales entre les mâchoires et le bois.",
					),
				)}
			</p>
			<div className="grid grid-cols-3 gap-1.5">
				{CAUL_OPTIONS.map((c) => (
					<button
						key={c.id}
						type="button"
						disabled={revealed}
						onClick={() => setCauls(c.id)}
						className={clsx(
							"rounded-xl border-2 border-b-4 px-1 py-1.5 font-display text-sm font-semibold",
							st.cauls === c.id
								? "border-sky bg-sky text-white"
								: "border-sawdust bg-paper",
						)}
					>
						{t(c.name)}
					</button>
				))}
			</div>
			<p className="text-sm font-semibold">
				{sorted.length} {t(tr("clamp(s)", "grampo(s)", "serre(s)"))}
				{sorted.length > 0 &&
					` · ${sorted.map((c) => `${Math.round((c - PX0) * MMPX)} mm`).join(" · ")}`}
			</p>
			{revealed && (
				<div className="space-y-1 rounded-2xl bg-cream/80 p-3 text-sm">
					<p>
						{t(
							tr(
								"Glue joints pressed:",
								"Juntas pressionadas:",
								"Joints pressés :",
							),
						)}{" "}
						<b>{Math.round(s.coverage * 100)} %</b>
						{st.cauls === "none" &&
							` · ${t(tr("no cauls: the jaws dent the edges", "sem calços: os mordentes marcam", "sans cales : les mâchoires marquent les chants"))}`}
					</p>
					<ResultLine
						mine={`${sorted.length}`}
						target={t(
							tr(
								"zones touching at the first joint",
								"zonas encostando na 1ª junta",
								"zones qui se touchent au premier joint",
							),
						)}
						score={s.score}
					/>
				</div>
			)}
		</div>
	);
}

// ---------------------------------------------------------------------------
// Pressure: read the squeeze-out
// ---------------------------------------------------------------------------

const PRESS_LO = 0.38;
const PRESS_HI = 0.64;
const pressInit = (seed: number) =>
	Math.round(createRng(seed).range(0.02, 0.12) * 100) / 100;
const pressScore = (v: number) =>
	scoreFromError(
		v < PRESS_LO ? PRESS_LO - v : v > PRESS_HI ? v - PRESS_HI : 0,
		0.02,
		0.3,
	);

function PressureBoard({ q, answer, revealed }: GameProps) {
	const t = useT();
	const v = answer?.v ?? pressInit(q.seed);
	const gap = Math.max(0, (PRESS_LO - v) * 14);
	const bead = v < 0.2 ? 0 : Math.min(9, (v - 0.2) * 22);
	const starved = v > PRESS_HI + 0.08;
	const bow = starved ? (v - PRESS_HI) * 60 : 0;
	const cx = 220;
	return (
		<Stage2D
			caption={
				revealed
					? t(
							v < PRESS_LO
								? tr(
										"Too little: the joint stays open and no glue squeezes out.",
										"Pouca pressão: a junta fica aberta.",
										"Pas assez : le joint reste ouvert, la colle ne perle pas.",
									)
								: v > PRESS_HI
									? tr(
											"Too much: the glue is pushed out (starved joint) and the panel can bow.",
											"Pressão demais: a cola sai toda e o painel empena.",
											"Trop : la colle est chassée (joint affamé) et le panneau peut se cintrer.",
										)
									: tr(
											"Light to medium pressure: a small, even bead of glue along the joint.",
											"Pressão leve a média: um pequeno cordão regular de cola.",
											"Pression faible à moyenne : un petit cordon de colle régulier le long du joint.",
										),
						)
					: undefined
			}
		>
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>pressure</title>
				{/* two boards, end grain view, joined at the middle */}
				<g transform={`translate(0 ${bow / 2})`}>
					<path
						d={`M 60 ${90 - bow} Q 140 ${90} ${cx - gap / 2} 90 L ${cx - gap / 2} 150 Q 140 150 60 ${150 - bow} Z`}
						fill="#e9cf9f"
						stroke="#b98d55"
						strokeWidth={2}
					/>
					<path
						d={`M ${cx + gap / 2} 90 Q 300 90 380 ${90 - bow} L 380 ${150 - bow} Q 300 150 ${cx + gap / 2} 150 Z`}
						fill="#e3c792"
						stroke="#b98d55"
						strokeWidth={2}
					/>
					{/* glue */}
					<rect
						x={cx - gap / 2 - 1.5}
						y={90}
						width={gap + 3}
						height={60}
						fill="#fff4c2"
						opacity={starved ? 0.2 : 0.95}
					/>
					{bead > 0 &&
						[90, 150].map((y) => (
							<g key={y}>
								{Array.from({ length: 5 }, (_, i) => (
									<circle
										key={i}
										cx={cx + (i - 2) * 2.2}
										cy={y + (y === 90 ? -1 : 1) * (bead * 0.5)}
										r={bead * (0.5 + ((i * 37) % 5) / 10)}
										fill="#fff4c2"
										stroke="#e8d27a"
										strokeWidth={0.8}
									/>
								))}
							</g>
						))}
				</g>
				{/* clamp jaws pushing from both sides */}
				<rect x={30} y={100} width={30} height={40} rx={4} fill="#ff595e" />
				<rect x={380} y={100} width={30} height={40} rx={4} fill="#ff595e" />
				<text
					x={220}
					y={210}
					textAnchor="middle"
					className="fill-ink-soft text-[10px] font-bold"
				>
					{t(
						tr(
							"glue joint, end view (×4)",
							"junta colada, vista de topo (×4)",
							"joint collé, vu en bout (×4)",
						),
					)}
				</text>
			</svg>
		</Stage2D>
	);
}

function PressurePanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const v = answer?.v ?? pressInit(q.seed);
	return (
		<SliderPanel
			help={t(
				tr(
					"Tighten the clamps and watch the joint. Stop at the right pressure.",
					"Aperte os grampos e observe a junta. Pare na pressão certa.",
					"Serrez les serres en regardant le joint. Arrêtez-vous à la bonne pression.",
				),
			)}
			label={t(tr("Tightening", "Aperto", "Serrage"))}
			left={t(tr("loose", "solto", "desserré"))}
			right={t(tr("very tight", "muito apertado", "très serré"))}
			value={v}
			min={0}
			max={1}
			step={0.01}
			disabled={revealed}
			onChange={(x) => setAnswer({ done: true, v: x, score: pressScore(x) })}
			result={
				revealed && (
					<ResultLine
						mine={v < PRESS_LO ? "−" : v > PRESS_HI ? "+" : "✓"}
						target={t(
							tr("light to medium", "leve a média", "faible à moyenne"),
						)}
						score={pressScore(v)}
					/>
				)
			}
		/>
	);
}

// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Clamp height: flatten a bowing panel (fig. 4.36)
// ---------------------------------------------------------------------------

const alignInit = (seed: number) => {
	const r = createRng(seed);
	return Math.round(r.pick([-1, 1]) * r.range(12, 24));
};
const alignScore = (v: number) => scoreFromError(v, 2, 18);

function AlignBoard({ q, answer, revealed }: GameProps) {
	const t = useT();
	const v = answer?.v ?? alignInit(q.seed);
	const mid = 110;
	const th = 36;
	// the clamp tightened off the thickness bends the panel: the side the screw is on gets squeezed,
	// so it bows toward the other side (v < 0: screw above the middle → concave on top)
	const bow = v * 0.9;
	return (
		<Stage2D
			caption={
				revealed
					? t(
							Math.abs(v) <= 2
								? tr(
										"Screw in line with the thickness: the panel stays flat.",
										"Parafuso alinhado: o painel fica plano.",
										"Vis dans l’axe de l’épaisseur : le panneau reste plan.",
									)
								: tr(
										"Convex on top → raise the clamp; concave → lower it (C4 fig. 4.36).",
										"Convexo em cima → suba o grampo; côncavo → desça.",
										"Bombé dessus → on monte la serre ; creux → on la descend (C4 fig. 4.36).",
									),
						)
					: undefined
			}
		>
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>align</title>
				{/* the panel seen from its end */}
				<path
					d={`M 70 ${mid - th / 2} Q 220 ${mid - th / 2 - bow} 370 ${mid - th / 2} L 370 ${mid + th / 2} Q 220 ${mid + th / 2 - bow} 70 ${mid + th / 2} Z`}
					fill="#e9cf9f"
					stroke="#b98d55"
					strokeWidth={2}
				/>
				{/* a straight edge laid on top shows the bow */}
				<line
					x1={60}
					y1={mid - th / 2 - 2}
					x2={380}
					y2={mid - th / 2 - 2}
					stroke="#1982c4"
					strokeWidth={2}
					strokeDasharray="6 4"
				/>
				{/* clamp: bar under the panel, jaws on its edges, screw axis at mid + v */}
				<rect
					x={40}
					y={mid + v - 7}
					width={22}
					height={14}
					rx={3}
					fill="#ff595e"
				/>
				<rect
					x={378}
					y={mid + v - 7}
					width={22}
					height={14}
					rx={3}
					fill="#ff595e"
				/>
				<line
					x1={14}
					y1={mid + v}
					x2={64}
					y2={mid + v}
					stroke="#6b7480"
					strokeWidth={4}
				/>
				<rect
					x={30}
					y={mid + 70}
					width={380}
					height={10}
					rx={3}
					fill="#3b3f46"
				/>
				<line
					x1={40}
					y1={mid + v + 7}
					x2={40}
					y2={mid + 70}
					stroke="#3b3f46"
					strokeWidth={7}
				/>
				<line
					x1={400}
					y1={mid + v + 7}
					x2={400}
					y2={mid + 70}
					stroke="#3b3f46"
					strokeWidth={7}
				/>
				<text
					x={220}
					y={mid + 104}
					textAnchor="middle"
					className="fill-ink-soft text-[10px] font-bold"
				>
					{t(
						tr(
							"panel end view, clamp tightened — the dashed rule is straight",
							"painel visto de topo, régua reta tracejada",
							"panneau vu en bout, serre serrée — la règle pointillée est droite",
						),
					)}
				</text>
			</svg>
		</Stage2D>
	);
}

function AlignPanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const v = answer?.v ?? alignInit(q.seed);
	return (
		<SliderPanel
			help={t(
				tr(
					"The clamp is tightened and the panel bows. Raise or lower the clamp until the panel lies flat against the rule.",
					"O painel empena ao apertar. Suba ou desça o grampo até ficar plano.",
					"La serre est serrée et le panneau se cintre. Montez ou descendez la serre jusqu’à ce qu’il soit plan contre la règle.",
				),
			)}
			label={t(tr("Clamp height", "Altura do grampo", "Hauteur de la serre"))}
			left={t(tr("▼ lower", "▼ descer", "▼ descendre"))}
			right={t(tr("raise ▲", "subir ▲", "monter ▲"))}
			value={-v}
			min={-30}
			max={30}
			step={1}
			disabled={revealed}
			onChange={(x) => setAnswer({ done: true, v: -x, score: alignScore(-x) })}
			result={
				revealed && (
					<ResultLine
						mine={`${Math.abs(Math.round(v / 2))} mm`}
						target={t(
							tr(
								"in line with the thickness",
								"no eixo da espessura",
								"dans l’axe de l’épaisseur",
							),
						)}
						score={alignScore(v)}
					/>
				)
			}
		/>
	);
}

export const GLUE_PANEL_2D: GameDef = { Board: PanelBoard, Panel: PanelPanel };
export { PanelPanel };
export const GLUE_PRESSURE: GameDef = {
	Board: PressureBoard,
	Panel: PressurePanel,
};
export const GLUE_ALIGN: GameDef = { Board: AlignBoard, Panel: AlignPanel };
