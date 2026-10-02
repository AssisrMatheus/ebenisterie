/**
 * Sharpening a chisel (C4 ch. 3), as three one-decision games:
 *  - sharpen_order: put the steps in order (touret → pierre côté grossier → côté fin);
 *  - sharpen_angle: lay the chisel on the stone at the bevel angle (guide: 25–30°);
 *  - sharpen_burr: how do you take the burr (morfil) off? (back flat on the fine side).
 * After « Vérifier », the scene rubs a few strokes and shows the edge you would get.
 */
import clsx from "clsx";
import { useMemo, useRef } from "react";
import { createRng } from "#/lib/rng";
import { play } from "#/lib/sfx";
import {
	bandError,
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

const LO = 25;
const HI = 30;

const STEPS = [
	{
		id: 1,
		name: tr("Grinder wheel", "Esmeril", "Meule du touret"),
		color: "#8f96a0",
	},
	{
		id: 2,
		name: tr(
			"Oil stone, coarse side",
			"Pedra a óleo, face grossa",
			"Pierre à l’huile, côté grossier",
		),
		color: "#7b5d40",
	},
	{
		id: 3,
		name: tr(
			"Oil stone, fine side",
			"Pedra a óleo, face fina",
			"Pierre à l’huile, côté fin",
		),
		color: "#c9b089",
	},
];

// ---------------------------------------------------------------------------
// Drawing helpers
// ---------------------------------------------------------------------------

const TX = 150;
const TY = 150;

function Stone({ fine }: { fine?: boolean }) {
	return (
		<g>
			<rect x={20} y={TY + 36} width={400} height={20} rx={4} fill="#8a5f2c" />
			<rect
				x={30}
				y={TY}
				width={380}
				height={38}
				rx={6}
				fill={fine ? STEPS[2].color : STEPS[1].color}
				stroke="#5d4630"
				strokeWidth={2}
			/>
			{Array.from({ length: 40 }, (_, i) => (
				<circle
					key={i}
					cx={40 + ((i * 89) % 360)}
					cy={TY + 6 + ((i * 37) % 28)}
					r={0.9}
					fill="#00000033"
				/>
			))}
		</g>
	);
}

/**
 * Chisel side view: tip at (TX, TY), back at `angle` to the stone, bevel down and
 * lying flat on it (edge and heel both touch); `flat` = back on the stone.
 */
function Chisel({
	angle,
	flat,
	ghost,
}: {
	angle: number;
	flat?: boolean;
	ghost?: boolean;
}) {
	const th = 12;
	const rad = (angle * Math.PI) / 180;
	// the bevel ground at this angle: its face ends up level with the stone
	const bevel = Math.min(140, th / Math.tan(Math.max(rad, 1e-3)));
	// blade drawn under the back line, so the ferrule and handle drop with it
	const dy = flat ? 0 : th;
	// very low angles: the bevel no longer fits the blade, the chisel rests on its heel/handle
	const lift = flat
		? 0
		: Math.max(
				0,
				...[
					[bevel, th],
					[150, th],
					[164, 4 + dy],
					[274, 8 + dy],
				].map(([x, y]) => -x * Math.sin(rad) + y * Math.cos(rad)),
			);
	return (
		<g
			transform={`translate(0 ${-lift}) rotate(${-angle} ${TX} ${TY})`}
			opacity={ghost ? 0.35 : 1}
		>
			{flat ? (
				<polygon
					points={`${TX},${TY} ${TX + 150},${TY} ${TX + 150},${TY - th} ${TX + 24},${TY - th}`}
					fill="#d9dee5"
					stroke="#6b7480"
					strokeWidth={1.5}
				/>
			) : (
				<polygon
					points={`${TX},${TY} ${TX + 150},${TY} ${TX + 150},${TY + th} ${TX + bevel},${TY + th}`}
					fill="#d9dee5"
					stroke="#6b7480"
					strokeWidth={1.5}
				/>
			)}
			<rect
				x={TX + 150}
				y={TY - 16 + dy}
				width={14}
				height={20}
				fill="#d2a24c"
			/>
			<rect
				x={TX + 164}
				y={TY - 20 + dy}
				width={110}
				height={28}
				rx={11}
				fill="#b5673a"
			/>
		</g>
	);
}

/** Magnified edge: the bevel you get at this angle. */
function EdgeLens({
	angle,
	burr,
	title,
}: {
	angle: number;
	burr?: boolean;
	title?: string;
}) {
	// bevel length ≈ thickness / tan(angle); drawn within a 64 px lens
	const th = 22;
	const len = Math.min(70, th / Math.tan((Math.max(4, angle) * Math.PI) / 180));
	return (
		<g transform="translate(22 14)">
			<circle
				cx={40}
				cy={40}
				r={38}
				fill="#fff8ec"
				stroke="#2b2118"
				strokeWidth={3}
			/>
			<clipPath id="lens-edge">
				<circle cx={40} cy={40} r={36} />
			</clipPath>
			<g clipPath="url(#lens-edge)">
				<polygon
					points={`${10},${58} ${10 + len},${58 - th} ${90},${58 - th} ${90},${58}`}
					fill="#d9dee5"
					stroke="#6b7480"
					strokeWidth={1.5}
				/>
				{burr && (
					<path
						d="M 10 58 q -5 3 -8 10"
						stroke="#ff595e"
						strokeWidth={2.5}
						fill="none"
					/>
				)}
			</g>
			{title && (
				<text
					x={40}
					y={92}
					textAnchor="middle"
					className="fill-graphite text-[9px] font-bold"
				>
					{title}
				</text>
			)}
		</g>
	);
}

// ---------------------------------------------------------------------------
// Order
// ---------------------------------------------------------------------------

const orderOf = (a: GameProps["answer"]) =>
	((a?.state as number[] | undefined) ?? []).slice();

function scoreOrder(order: number[]) {
	return order.filter((id, i) => id === i + 1).length / 3;
}

function OrderBoard({ q, answer, revealed }: GameProps) {
	// stations stand in the same shuffled order as the panel: the layout gives nothing away
	const slots = useMemo(() => createRng(q.seed).shuffle([1, 2, 3]), [q.seed]);
	const xOf = (id: number) => [10, 160, 310][slots.indexOf(id)];
	const t = useT();
	const order = orderOf(answer);
	const badge = (id: number) => {
		const i = order.indexOf(id);
		if (revealed) return { n: id, ok: order[id - 1] === id };
		return i >= 0 ? { n: i + 1, ok: null } : null;
	};
	const Card = ({
		id,
		x,
		children,
	}: {
		id: number;
		x: number;
		children: React.ReactNode;
	}) => {
		const b = badge(id);
		return (
			<g transform={`translate(${x} 0)`}>
				{children}
				<text
					x={60}
					y={206}
					textAnchor="middle"
					className="fill-ink text-[11px] font-bold"
				>
					{t(STEPS[id - 1].name)}
				</text>
				{b && (
					<g transform="translate(100 40)">
						<circle
							r={15}
							fill={b.ok === null ? "#ffca3a" : b.ok ? "#8ac926" : "#ff595e"}
							stroke="#fff"
							strokeWidth={3}
						/>
						<text
							y={5}
							textAnchor="middle"
							className="fill-ink font-display text-[14px] font-bold"
						>
							{b.n}
						</text>
					</g>
				)}
			</g>
		);
	};
	return (
		<Stage2D>
			<svg viewBox="0 0 440 220" className="h-full w-full">
				<title>order</title>
				<Card id={1} x={xOf(1)}>
					{/* bench grinder */}
					<rect x={20} y={150} width={80} height={36} rx={6} fill="#4a5568" />
					<circle
						cx={60}
						cy={112}
						r={44}
						fill="#9aa0a8"
						stroke="#5d6570"
						strokeWidth={3}
					/>
					<circle cx={60} cy={112} r={10} fill="#5d6570" />
					<rect x={96} y={120} width={20} height={6} fill="#5d6570" />
				</Card>
				<Card id={2} x={xOf(2)}>
					<rect x={6} y={150} width={108} height={30} rx={4} fill="#8a5f2c" />
					<rect
						x={12}
						y={128}
						width={96}
						height={24}
						rx={4}
						fill={STEPS[1].color}
					/>
					{Array.from({ length: 18 }, (_, i) => (
						<circle
							key={i}
							cx={18 + ((i * 29) % 86)}
							cy={132 + ((i * 11) % 16)}
							r={1.4}
							fill="#0000004d"
						/>
					))}
				</Card>
				<Card id={3} x={xOf(3)}>
					<rect x={6} y={150} width={108} height={30} rx={4} fill="#8a5f2c" />
					<rect
						x={12}
						y={128}
						width={96}
						height={24}
						rx={4}
						fill={STEPS[2].color}
					/>
				</Card>
			</svg>
		</Stage2D>
	);
}

function OrderPanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const cards = useMemo(() => createRng(q.seed).shuffle([...STEPS]), [q.seed]);
	const order = orderOf(answer);
	const pick = (id: number) => {
		if (revealed || order.includes(id) || order.length >= 3) return;
		play("select");
		const n = [...order, id];
		setAnswer({
			done: n.length === 3,
			score: scoreOrder(n),
			state: n,
			detail: `${n.filter((x, i) => x === i + 1).length}/3`,
		});
	};
	return (
		<div className="space-y-2">
			<p className="text-sm text-graphite">
				{t(
					tr(
						"Tap the steps in the order you do them.",
						"Toque nas etapas na ordem em que se fazem.",
						"Touchez les étapes dans l’ordre où on les fait.",
					),
				)}
			</p>
			<div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
				{cards.map((c) => {
					const i = order.indexOf(c.id);
					const ok = revealed ? order[c.id - 1] === c.id : null;
					return (
						<button
							key={c.id}
							type="button"
							disabled={revealed || i >= 0}
							onClick={() => pick(c.id)}
							className={clsx(
								"flex items-center gap-3 rounded-2xl border-2 border-b-4 bg-sheet px-3 py-2.5 text-left font-display font-semibold transition",
								revealed
									? ok
										? "border-crayon"
										: "border-ink"
									: i >= 0
										? "border-crayon"
										: "border-alloy active:translate-y-0.5",
							)}
						>
							<span
								className="size-6 shrink-0 rounded-md"
								style={{ background: c.color }}
							/>
							<span className="flex-1">{t(c.name)}</span>
							<span className="grid size-7 place-items-center rounded-full bg-ground font-bold">
								{i >= 0 ? i + 1 : ""}
							</span>
						</button>
					);
				})}
			</div>
			{order.length > 0 && !revealed && (
				<button
					type="button"
					onClick={() => setAnswer({ done: false, score: 0, state: [] })}
					className="text-sm font-semibold text-crayon-deep underline"
				>
					{t(tr("Start over", "Recomeçar", "Recommencer"))}
				</button>
			)}
			{revealed && (
				<p className="rounded-2xl bg-ground/80 p-3 text-center font-display">
					{t(
						tr(
							"The guide: grinder → coarse side → fine side.",
							"O guia: esmeril → face grossa → face fina.",
							"Le guide : touret → côté grossier → côté fin.",
						),
					)}
				</p>
			)}
		</div>
	);
}

// ---------------------------------------------------------------------------
// Bevel angle
// ---------------------------------------------------------------------------

const startAngle = (seed: number) => Math.round(createRng(seed).range(8, 16));
const angleOf = (q: GameProps["q"], a: GameProps["answer"]) =>
	a?.v ?? startAngle(q.seed);
const angleScore = (v: number) => scoreFromError(bandError(v, LO, HI), 0.5, 10);

function outcome(v: number) {
	if (v < LO - 1)
		return tr(
			"Too low: a long, thin bevel — the edge chips and dulls fast.",
			"Baixo demais: bisel longo e fino — o gume lasca.",
			"Trop bas : biseau long et mince, le tranchant s’ébrèche et s’émousse vite.",
		);
	if (v > HI + 1)
		return tr(
			"Too steep: a short, blunt bevel — it won’t cut cleanly.",
			"Alto demais: bisel curto e cego.",
			"Trop redressé : biseau court et obtus, il coupe mal.",
		);
	return tr(
		"A clean bevel, about twice the thickness long: the burr forms.",
		"Um bisel limpo: forma-se a rebarba.",
		"Un biseau net, long d’environ deux fois l’épaisseur : le morfil se forme.",
	);
}

function AngleBoard({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const v = angleOf(q, answer);
	const svg = useRef<SVGSVGElement>(null);
	const drag = useRef(false);
	const set = (a: number) =>
		setAnswer({ done: true, v: a, score: angleScore(a), detail: `${a}°` });
	return (
		<Stage2D caption={revealed ? t(outcome(v)) : undefined}>
			<svg
				ref={svg}
				viewBox="0 0 440 220"
				className="h-full w-full touch-none select-none"
				onPointerDown={(e) => {
					if (revealed) return;
					drag.current = true;
					(e.target as Element).setPointerCapture?.(e.pointerId);
				}}
				onPointerMove={(e) => {
					if (!drag.current || !svg.current || revealed) return;
					const p = svgPoint(svg.current, e);
					const a = Math.round(
						Math.max(
							0,
							Math.min(
								45,
								(Math.atan2(TY - p.y, Math.max(20, p.x - TX)) * 180) / Math.PI,
							),
						),
					);
					if (a !== v) set(a);
				}}
				onPointerUp={() => (drag.current = false)}
			>
				<title>bevel angle</title>
				<Stone />
				{revealed && (
					<>
						{/* the guide's zone and a ghost chisel in it */}
						<path
							d={`M ${TX} ${TY} L ${TX + 120 * Math.cos((LO * Math.PI) / 180)} ${TY - 120 * Math.sin((LO * Math.PI) / 180)} A 120 120 0 0 0 ${TX + 120 * Math.cos((HI * Math.PI) / 180)} ${TY - 120 * Math.sin((HI * Math.PI) / 180)} Z`}
							fill="#8ac926"
							opacity={0.45}
						/>
						<Chisel angle={27.5} ghost />
					</>
				)}
				<g
					className={revealed ? "animate-[rub_0.5s_ease-in-out_4]" : undefined}
				>
					<Chisel angle={v} />
				</g>
				<EdgeLens
					angle={v}
					burr={revealed && bandError(v, LO, HI) < 1}
					title={t(tr("edge ×20", "gume ×20", "tranchant ×20"))}
				/>
			</svg>
		</Stage2D>
	);
}

function AnglePanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const v = angleOf(q, answer);
	const score = angleScore(v);
	return (
		<SliderPanel
			help={t(
				tr(
					"Tilt the chisel on the stone: at what angle do you hold the bevel? (You can also drag the chisel.)",
					"Incline o formão na pedra: em que ângulo fica o bisel?",
					"Inclinez le ciseau sur la pierre : à quel angle tenez-vous le biseau ? (Vous pouvez aussi glisser le ciseau.)",
				),
			)}
			label={t(tr("Chisel angle", "Ângulo do formão", "Angle du ciseau"))}
			left={t(tr("0° flat", "0° plano", "0° à plat"))}
			right={t(tr("45° upright", "45° em pé", "45° redressé"))}
			value={v}
			display={`${v}°`}
			min={0}
			max={45}
			step={1}
			disabled={revealed}
			onChange={(a) =>
				setAnswer({ done: true, v: a, score: angleScore(a), detail: `${a}°` })
			}
			result={
				revealed && <ResultLine mine={`${v}°`} target="25–30°" score={score} />
			}
		/>
	);
}

// ---------------------------------------------------------------------------
// Burr
// ---------------------------------------------------------------------------

const BURR_OPTIONS = [
	tr(
		"Back flat on the fine side, a few strokes",
		"Costas planas na face fina, algumas passadas",
		"Le dos bien à plat sur le côté fin, quelques passes",
	),
	tr(
		"Bevel again, raised to 45°",
		"O bisel de novo, a 45°",
		"Le biseau encore, redressé à 45°",
	),
	tr(
		"Back tilted up a little on the coarse side",
		"Costas um pouco inclinadas na face grossa",
		"Le dos un peu relevé sur le côté grossier",
	),
	tr(
		"Touch the edge on the grinder",
		"Encostar o gume no esmeril",
		"Passer le tranchant à la meule",
	),
];

function BurrBoard({ q, answer, revealed }: GameProps) {
	const t = useT();
	const order = useMemo(
		() => createRng(q.seed).shuffle([0, 1, 2, 3]),
		[q.seed],
	);
	const pick = answer?.v;
	const right = revealed && pick !== undefined && order[pick] === 0;
	return (
		<Stage2D
			caption={
				revealed
					? t(
							right
								? tr(
										"The burr folds back and breaks off: no more reflection on the edge.",
										"A rebarba sai: nenhum reflexo no gume.",
										"Le morfil se rabat et se détache : plus aucun reflet sur le tranchant.",
									)
								: tr(
										"The guide: lay the back perfectly flat on the fine side.",
										"O guia: costas planas na face fina.",
										"Le guide : le dos parfaitement à plat sur le côté fin.",
									),
						)
					: undefined
			}
		>
			<svg viewBox="0 0 440 220" className="h-full w-full">
				<title>burr</title>
				<Stone fine />
				<g
					className={revealed ? "animate-[rub_0.5s_ease-in-out_3]" : undefined}
				>
					<Chisel angle={revealed ? 0 : 27} flat={revealed} />
				</g>
				<EdgeLens
					angle={27}
					burr={!revealed}
					title={t(tr("the burr (morfil)", "a rebarba", "le morfil"))}
				/>
			</svg>
		</Stage2D>
	);
}

function BurrPanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const order = useMemo(
		() => createRng(q.seed).shuffle([0, 1, 2, 3]),
		[q.seed],
	);
	const pick = answer?.v;
	return (
		<div className="space-y-2">
			<p className="text-sm text-graphite">
				{t(
					tr(
						"A burr (morfil) curls on the flat side of the edge. How do you take it off?",
						"Formou-se uma rebarba. Como tirá-la?",
						"Un morfil s’est retourné sur la face plate. Comment l’enlever ?",
					),
				)}
			</p>
			{order.map((o, i) => {
				const chosen = pick === i;
				const good = o === 0;
				return (
					<button
						key={o}
						type="button"
						disabled={revealed}
						onClick={() => {
							play("select");
							setAnswer({ done: true, v: i, score: good ? 1 : 0 });
						}}
						className={clsx(
							"w-full rounded-2xl border-2 border-b-4 bg-sheet px-3 py-2.5 text-left font-display font-semibold transition",
							revealed
								? good
									? "border-crayon bg-crayon/15"
									: chosen
										? "border-ink bg-ink/10"
										: "border-alloy opacity-60"
								: chosen
									? "border-crayon bg-crayon/10"
									: "border-alloy",
						)}
					>
						{t(BURR_OPTIONS[o])}
					</button>
				);
			})}
		</div>
	);
}

export const SHARPEN_ORDER: GameDef = { Board: OrderBoard, Panel: OrderPanel };
export const SHARPEN_ANGLE: GameDef = { Board: AngleBoard, Panel: AnglePanel };
export const SHARPEN_BURR: GameDef = { Board: BurrBoard, Panel: BurrPanel };
