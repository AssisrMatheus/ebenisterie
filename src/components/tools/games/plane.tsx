// avoid-ai-design-ignore-file: I2 — emoji here are game content (module and lesson art, currencies, share grid, ◀ ▶ slider ends), not decoration
/**
 * Setting up a bench plane, seen through a magnifier (C4 p. 70-72):
 *  - plane_depth: turn the roulette until the iron projects the asked amount (read the scale);
 *  - plane_lateral: move the lateral lever until the edge is parallel to the sole;
 *  - chipbreaker: place the chipbreaker at the right distance behind the edge (1/32–1/16 po).
 * The control is a slider in the side panel; the scene has no target until « Vérifier ».
 */
import { createRng } from "#/lib/rng";
import {
	bandError,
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

const PX_MM = 250;

interface PlaneState {
	lastDir?: number;
}

function init(q: GameProps["q"]) {
	const r = createRng(q.seed);
	if (q.game === "plane_depth") return r.pick([-0.15, 0.45, 0.55]);
	if (q.game === "plane_lateral")
		return Math.round(r.pick([-1, 1]) * r.range(0.06, 0.1) * 1000) / 1000;
	return Math.round(r.range(3, 4.5) * 10) / 10;
}
const currentValue = (q: GameProps["q"], a: GameProps["answer"]) =>
	a?.v ?? init(q);

function scoreOf(q: GameProps["q"], v: number, lastDir = 1) {
	if (q.game === "plane_depth")
		return (
			scoreFromError(v - (q.target ?? 0.1), 0.025, 0.2) *
			(lastDir < 0 ? 0.8 : 1)
		);
	if (q.game === "plane_lateral") return scoreFromError(v, 0.012, 0.08);
	return v < 0 ? 0 : scoreFromError(bandError(v, 0.8, 1.6), 0.1, 1.8);
}

/** Plane upside down, looking along the sole: the edge rises above the sole line. */
function SoleSight({
	depth,
	skew,
	target,
	revealed,
}: {
	depth: number;
	skew: number;
	target?: number;
	revealed: boolean;
}) {
	const y0 = 190;
	const x0 = 110;
	const x1 = 250;
	const yl = y0 - (depth - skew / 2) * PX_MM;
	const yr = y0 - (depth + skew / 2) * PX_MM;
	return (
		<svg viewBox="0 0 440 290" className="h-full w-full">
			<title>sole</title>
			<circle
				cx={220}
				cy={150}
				r={132}
				fill="#fff8ec"
				stroke="#2b2118"
				strokeWidth={7}
			/>
			<clipPath id="lens-sole">
				<circle cx={220} cy={150} r={128} />
			</clipPath>
			<g clipPath="url(#lens-sole)">
				<polygon
					points={`${x0},${yl} ${x1},${yr} ${x1},${y0 + 40} ${x0},${y0 + 40}`}
					fill="#d9dee5"
					stroke="#8a929c"
				/>
				<line
					x1={x0}
					y1={yl}
					x2={x1}
					y2={yr}
					stroke="#ffffff"
					strokeWidth={2}
				/>
				<rect x={0} y={y0} width={440} height={120} fill="#27324a" />
				<line
					x1={0}
					y1={y0}
					x2={440}
					y2={y0}
					stroke="#5d6b8a"
					strokeWidth={2}
				/>
				{/* scale: 0.1 mm per tick */}
				{Array.from({ length: 7 }, (_, i) => (
					<g key={i}>
						<line
							x1={262}
							y1={y0 - i * 0.1 * PX_MM}
							x2={i % 5 === 0 ? 290 : 278}
							y2={y0 - i * 0.1 * PX_MM}
							stroke="#ff595e"
							strokeWidth={2}
						/>
						{i % 2 === 0 && (
							<text
								x={294}
								y={y0 - i * 0.1 * PX_MM + 4}
								className="fill-ink text-[11px] font-bold"
							>
								{fmt(i / 10)}
							</text>
						)}
					</g>
				))}
				{revealed && target !== undefined && (
					<line
						x1={80}
						y1={y0 - target * PX_MM}
						x2={330}
						y2={y0 - target * PX_MM}
						stroke="#5f9a0f"
						strokeWidth={2.5}
						strokeDasharray="8 5"
					/>
				)}
				{revealed && target === undefined && (
					<line
						x1={x0}
						y1={(yl + yr) / 2}
						x2={x1}
						y2={(yl + yr) / 2}
						stroke="#5f9a0f"
						strokeWidth={2.5}
						strokeDasharray="8 5"
					/>
				)}
			</g>
			<text
				x={220}
				y={288}
				textAnchor="middle"
				className="fill-graphite text-[10px] font-semibold"
			>
				mm
			</text>
		</svg>
	);
}

/** Side view near the edge: iron at 45°, chipbreaker `cb` mm behind the edge; ruler in mm. */
function SideView({ cb, revealed }: { cb: number; revealed: boolean }) {
	const S = 13;
	const ang = -Math.PI / 4;
	const ex = 120;
	const ey = 220;
	const ux = Math.cos(ang);
	const uy = Math.sin(ang);
	const nx = -uy;
	const ny = ux;
	const P = (s: number, h: number): [number, number] => [
		ex + (ux * s + nx * -h) * S,
		ey + (uy * s + ny * -h) * S,
	];
	const pts = (arr: [number, number][]) =>
		arr.map(([s, h]) => P(s, h).join(",")).join(" ");
	const T = 2.4;
	const bev = T / Math.tan((25 * Math.PI) / 180);
	return (
		<svg viewBox="0 0 440 280" className="h-full w-full">
			<title>chipbreaker</title>
			<rect x={0} y={ey} width={440} height={60} fill="#e9cf9f" />
			<line x1={0} y1={ey} x2={440} y2={ey} stroke="#b98d55" strokeWidth={2} />
			<polygon
				points={pts([
					[0, T],
					[bev, 0],
					[30, 0],
					[30, T],
				])}
				fill="#d9dee5"
				stroke="#6b7480"
				strokeWidth={1.5}
			/>
			<polygon
				points={pts([
					[cb, T],
					[cb + 1.2, T + 1.6],
					[30, T + 1.8],
					[30, T + 3.4],
					[cb + 1.8, T + 3.2],
					[cb - 0.4, T + 0.6],
				])}
				fill={cb < 0 ? "#ff595e" : "#aeb6c0"}
				stroke="#5d6570"
				strokeWidth={1.5}
			/>
			{revealed && (
				<polygon
					points={pts([
						[0.8, T + 4],
						[1.6, T + 4],
						[1.6, T + 6.6],
						[0.8, T + 6.6],
					])}
					fill="#8ac926"
					opacity={0.7}
				/>
			)}
			{Array.from({ length: 6 }, (_, i) => {
				const [x1, y1] = P(i, T + 4.2);
				const [x2, y2] = P(i, T + (i % 5 === 0 ? 6.2 : 5.4));
				const [lx, ly] = P(i, T + 7.8);
				return (
					<g key={i}>
						<line
							x1={x1}
							y1={y1}
							x2={x2}
							y2={y2}
							stroke="#1982c4"
							strokeWidth={1.5}
						/>
						<text
							x={lx}
							y={ly + 4}
							className="fill-crayon-deep text-[11px] font-bold"
							textAnchor="middle"
						>
							{i}
						</text>
					</g>
				);
			})}
			{(() => {
				const [x1, y1] = P(0, T + 4.2);
				const [x2, y2] = P(5, T + 4.2);
				return (
					<line
						x1={x1}
						y1={y1}
						x2={x2}
						y2={y2}
						stroke="#1982c4"
						strokeWidth={1.5}
					/>
				);
			})()}
			<text
				x={P(5.6, T + 5)[0]}
				y={P(5.6, T + 5)[1]}
				className="fill-crayon-deep text-[10px] font-bold"
			>
				mm
			</text>
		</svg>
	);
}

function PlaneBoard({ q, answer, revealed }: GameProps) {
	const t = useT();
	const v = currentValue(q, answer);
	const caption = revealed ? t(explain(q, v)) : undefined;
	return (
		<Stage2D caption={caption}>
			{q.game === "chipbreaker" ? (
				<SideView cb={v} revealed={revealed} />
			) : q.game === "plane_depth" ? (
				<SoleSight
					depth={v}
					skew={0}
					target={q.target ?? 0.1}
					revealed={revealed}
				/>
			) : (
				<SoleSight depth={0.12} skew={v} revealed={revealed} />
			)}
		</Stage2D>
	);
}

function explain(q: GameProps["q"], v: number) {
	if (q.game === "chipbreaker")
		return v < 0
			? tr(
					"Past the edge: the iron can’t cut.",
					"Passou do gume: não corta.",
					"Il dépasse le tranchant : le fer ne coupe plus.",
				)
			: v > 1.6
				? tr(
						"Too far back: the shaving doesn’t break — tear-out on difficult grain.",
						"Recuado demais: arranca em veio difícil.",
						"Trop reculé : le copeau ne se brise pas, arrachements à contrefil.",
					)
				: tr(
						"Right behind the edge: the shaving breaks and curls.",
						"Logo atrás do gume: a apara quebra.",
						"Juste derrière le tranchant : le copeau se brise et s’enroule.",
					);
	if (q.game === "plane_lateral")
		return Math.abs(v) > 0.012
			? tr(
					"Skewed: the shaving is thicker on one side and the surface gets steps.",
					"Torto: apara mais grossa de um lado.",
					"De travers : copeau plus épais d’un côté, la surface fait des marches.",
				)
			: tr(
					"Parallel: an even shaving across the width.",
					"Paralelo: apara uniforme.",
					"Parallèle : un copeau régulier sur toute la largeur.",
				);
	return v <= 0
		? tr(
				"No shaving: the iron doesn’t reach the wood.",
				"Sem apara: o ferro não alcança.",
				"Pas de copeau : le fer n’atteint pas le bois.",
			)
		: v > 0.35
			? tr(
					"Thick shaving: hard to push, risk of tear-out.",
					"Apara grossa: difícil de empurrar.",
					"Copeau épais : dur à pousser, risque d’arrachement.",
				)
			: tr("A thin shaving.", "Uma apara fina.", "Un copeau mince.");
}

function PlanePanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const v = currentValue(q, answer);
	const st = (answer?.state as PlaneState | undefined) ?? {};
	const set = (x: number) => {
		const dir = Math.sign(x - v) || st.lastDir || 1;
		const s = scoreOf(q, x, dir);
		setAnswer({ done: true, v: x, score: s, state: { lastDir: dir } });
	};
	const score = scoreOf(q, v, st.lastDir);
	if (q.game === "plane_depth")
		return (
			<SliderPanel
				help={t(
					tr(
						"Turn the roulette (depth wheel) and read the projection on the magnified scale.",
						"Gire a roda e leia a saída do ferro na escala.",
						"Tournez la roulette et lisez la sortie du fer sur l’échelle grossie.",
					),
				)}
				label={t(tr("Depth wheel", "Roda", "Roulette"))}
				left={t(tr("↺ back", "↺ recua", "↺ recule"))}
				right={t(tr("advance ↻", "avança ↻", "avance ↻"))}
				value={v}
				min={-0.3}
				max={0.7}
				step={0.01}
				disabled={revealed}
				onChange={set}
				result={
					revealed && (
						<>
							<ResultLine
								mine={`${fmt(v, 2)} mm`}
								target={`${fmt(q.target ?? 0.1, 2)} mm`}
								score={score}
							/>
							{(st.lastDir ?? 1) < 0 && (
								<p className="text-sm text-ink">
									{t(
										tr(
											"Your last move backed the iron off: always finish by advancing it (C4).",
											"Seu último ajuste recuou o ferro: termine avançando.",
											"Votre dernier réglage reculait le fer : finissez toujours en l’avançant (C4).",
										),
									)}
								</p>
							)}
						</>
					)
				}
			/>
		);
	if (q.game === "plane_lateral")
		return (
			<SliderPanel
				help={t(
					tr(
						"Move the lateral lever until the edge is parallel to the sole.",
						"Mova a alavanca até o gume ficar paralelo à sola.",
						"Déplacez le bras latéral jusqu’à ce que le tranchant soit parallèle à la semelle.",
					),
				)}
				label={t(tr("Lateral lever", "Alavanca lateral", "Bras latéral"))}
				left="◀"
				right="▶"
				value={v}
				min={-0.12}
				max={0.12}
				step={0.004}
				disabled={revealed}
				onChange={set}
				result={
					revealed && (
						<ResultLine
							mine={`Δ ${fmt(Math.abs(v), 2)} mm`}
							target="0"
							score={score}
						/>
					)
				}
			/>
		);
	return (
		<SliderPanel
			help={t(
				tr(
					"Slide the chipbreaker to where it belongs behind the cutting edge.",
					"Deslize o contraferro até o lugar certo atrás do gume.",
					"Glissez le contre-fer à sa place derrière le tranchant.",
				),
			)}
			label={t(tr("Chipbreaker", "Contraferro", "Contre-fer"))}
			left={t(tr("toward the edge", "rumo ao gume", "vers le tranchant"))}
			right={t(tr("back", "recua", "recule"))}
			value={v}
			min={-0.5}
			max={5}
			step={0.1}
			disabled={revealed}
			onChange={set}
			result={
				revealed && (
					<ResultLine
						mine={`${fmt(v)} mm`}
						target={t(
							tr(
								"1/32–1/16 in (0.8–1.6 mm)",
								"1/32–1/16 pol (0,8–1,6 mm)",
								"1/32 à 1/16 po (0,8 à 1,6 mm)",
							),
						)}
						score={score}
					/>
				)
			}
		/>
	);
}

export const PLANE_SETUP: GameDef = { Board: PlaneBoard, Panel: PlanePanel };
