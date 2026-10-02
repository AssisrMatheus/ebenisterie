// avoid-ai-design-ignore-file: I2 — emoji here are game content (module and lesson art, currencies, share grid, ◀ ▶ slider ends), not decoration
/**
 * Where to press during a plane stroke (C4: pommeau at the start, both hands in the middle,
 * poignée at the end). Three moments, one choice each, in the side panel:
 *   ① entrée: only the nose is on the board — ② milieu — ③ sortie: only the heel is on it.
 * After « Vérifier » the plane runs the stroke: a wrong hand at an end tips the plane over the
 * edge of the board and that end comes out rounded.
 */
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { play } from "#/lib/sfx";
import { type GameDef, type GameProps, Stage2D, tr, useT } from "./shared";

type Hand = 0 | 1 | 2; // 0 = pommeau (front), 1 = both, 2 = poignée (rear)
const RIGHT: Hand[] = [0, 1, 2];

interface PressState {
	picks: (Hand | null)[];
	active: number;
}

const stateOf = (a: GameProps["answer"]): PressState =>
	(a?.state as PressState | undefined) ?? {
		picks: [null, null, null],
		active: 0,
	};

const HANDS = [
	tr("Front knob", "Manípulo", "Pommeau"),
	tr("Both hands", "As duas", "Les deux"),
	tr("Rear tote", "Punho", "Poignée"),
];
const MOMENTS = [
	{
		name: tr("① Start", "① Entrada", "① Entrée"),
		sub: tr(
			"only the nose is on the board",
			"só o bico está na tábua",
			"seul le nez est sur la planche",
		),
	},
	{
		name: tr("② Middle", "② Meio", "② Milieu"),
		sub: tr(
			"the whole sole is on the board",
			"a sola inteira está na tábua",
			"toute la semelle est sur la planche",
		),
	},
	{
		name: tr("③ End", "③ Saída", "③ Sortie"),
		sub: tr(
			"only the heel is still on the board",
			"só o calcanhar está na tábua",
			"seul le talon est encore sur la planche",
		),
	},
];

// board and plane geometry (SVG units)
const BX0 = 80;
const BX1 = 360;
const BY = 170;
const PL = 140;
const POS = [BX0 - 70, (BX0 + BX1) / 2 - PL / 2, BX1 - 70];

function PlaneSide({
	hand,
	tilt = 0,
	pivot = 0,
}: {
	hand: Hand | null;
	tilt?: number;
	pivot?: number;
}) {
	const arrow = (x: number, strong: boolean) => (
		<g transform={`translate(${x} -92)`} opacity={strong ? 1 : 0.18}>
			<rect x={-5} y={0} width={10} height={24} fill="#ff595e" />
			<polygon points="-14,24 14,24 0,40" fill="#ff595e" />
		</g>
	);
	return (
		<g transform={`rotate(${tilt} ${pivot} 0)`}>
			{/* body with the sole on y = 0 */}
			<rect x={0} y={-20} width={PL} height={20} rx={4} fill="#27324a" />
			<rect x={2} y={-3} width={PL - 4} height={3} fill="#3c4a6b" />
			{/* iron and lever cap */}
			<line
				x1={86}
				y1={-4}
				x2={52}
				y2={-76}
				stroke="#aeb6c0"
				strokeWidth={6}
				strokeLinecap="round"
			/>
			<line
				x1={80}
				y1={-18}
				x2={60}
				y2={-58}
				stroke="#d9dee5"
				strokeWidth={9}
				strokeLinecap="round"
			/>
			{/* tote (rear) and knob (front) */}
			<path d="M 12 -20 L 20 -60 Q 32 -66 40 -58 L 34 -20 Z" fill="#b5673a" />
			<rect x={106} y={-44} width={22} height={24} rx={10} fill="#b5673a" />
			{hand !== null && (
				<>
					{arrow(117, hand === 0 || hand === 1)}
					{arrow(28, hand === 2 || hand === 1)}
				</>
			)}
		</g>
	);
}

function Board({
	roundStart,
	roundEnd,
}: {
	roundStart?: boolean;
	roundEnd?: boolean;
}) {
	const d = 12;
	return (
		<path
			d={`M ${BX0} 230 L ${BX0} ${BY + (roundStart ? d : 0)} ${roundStart ? `Q ${BX0 + 6} ${BY} ${BX0 + 40} ${BY}` : ""} L ${roundEnd ? BX1 - 40 : BX1} ${BY} ${roundEnd ? `Q ${BX1 - 6} ${BY} ${BX1} ${BY + d}` : ""} L ${BX1} 230 Z`}
			fill="#e9cf9f"
			stroke="#b98d55"
			strokeWidth={2}
		/>
	);
}

function PressureBoard({ answer, revealed }: GameProps) {
	const t = useT();
	const st = stateOf(answer);
	const [k, setK] = useState(0);
	const raf = useRef(0);
	useEffect(() => {
		if (!revealed) return;
		const t0 = performance.now();
		const tick = (now: number) => {
			const x = Math.min(1, (now - t0) / 3200);
			setK(x);
			if (x < 1) raf.current = requestAnimationFrame(tick);
		};
		raf.current = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf.current);
	}, [revealed]);
	const wrongStart = st.picks[0] !== 0;
	const wrongEnd = st.picks[2] !== 2;
	if (!revealed) {
		const i = st.active;
		return (
			<Stage2D caption={`${t(MOMENTS[i].name)} — ${t(MOMENTS[i].sub)}`}>
				<svg viewBox="0 0 440 240" className="h-full w-full">
					<title>stroke</title>
					<Board />
					{/* the stroke: ghost positions */}
					{POS.map((x, j) => (
						<g
							key={x}
							transform={`translate(${x} ${BY})`}
							opacity={j === i ? 1 : 0.15}
						>
							<PlaneSide hand={j === i ? st.picks[j] : null} />
						</g>
					))}
					<text
						x={BX0}
						y={BY + 50}
						className="fill-graphite text-[10px] font-bold"
					>
						◀ {t(tr("board start", "início da tábua", "début de la planche"))}
					</text>
					<text
						x={BX1}
						y={BY + 50}
						textAnchor="end"
						className="fill-graphite text-[10px] font-bold"
					>
						{t(tr("board end", "fim da tábua", "fin de la planche"))} ▶
					</text>
				</svg>
			</Stage2D>
		);
	}
	// replay of the whole stroke
	const x = POS[0] + (POS[2] - POS[0]) * k;
	const phase = k < 0.2 ? 0 : k > 0.8 ? 2 : 1;
	let tilt = 0;
	let pivot = 0;
	if (phase === 0 && wrongStart) {
		tilt = -7;
		pivot = BX0 - x;
	}
	if (phase === 2 && wrongEnd) {
		tilt = 7;
		pivot = BX1 - x;
	}
	return (
		<Stage2D
			caption={t(
				!wrongStart && !wrongEnd
					? tr(
							"The plane stays flat on the board: square, crisp ends.",
							"A plaina fica plana: pontas retas.",
							"Le rabot reste à plat sur la planche : des bouts nets, d’équerre.",
						)
					: tr(
							"Where the wrong hand pressed, the plane tipped over the edge: that end is rounded.",
							"Onde a mão errada apertou, a plaina tombou: a ponta arredondou.",
							"Là où la mauvaise main appuyait, le rabot a basculé : ce bout est arrondi.",
						),
			)}
		>
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>stroke</title>
				<Board
					roundStart={wrongStart && k > 0.2}
					roundEnd={wrongEnd && k > 0.95}
				/>
				<g transform={`translate(${x} ${BY})`}>
					<PlaneSide hand={st.picks[phase]} tilt={tilt} pivot={pivot} />
				</g>
				{[0, 2].map((j) => {
					const ok = st.picks[j] === RIGHT[j];
					return (
						<text
							key={j}
							x={j === 0 ? BX0 + 6 : BX1 - 6}
							y={BY + 30}
							textAnchor={j === 0 ? "start" : "end"}
							className={clsx(
								"font-display text-[18px] font-bold",
								ok ? "fill-crayon-deep" : "fill-ink",
							)}
						>
							{ok ? "✓" : "✗"}
						</text>
					);
				})}
			</svg>
		</Stage2D>
	);
}

function PressurePanel({ answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const st = stateOf(answer);
	const pick = (i: number, h: Hand) => {
		play("select");
		const picks = st.picks.slice();
		picks[i] = h;
		const done = picks.every((p) => p !== null);
		const score = picks.filter((p, j) => p === RIGHT[j]).length / 3;
		const next = picks.indexOf(null);
		setAnswer({
			done,
			score,
			state: { picks, active: next < 0 ? i : next } satisfies PressState,
		});
	};
	return (
		<div className="space-y-2">
			<p className="text-sm text-graphite">
				{t(
					tr(
						"For each moment of the stroke, where do you press?",
						"Em cada momento da passada, onde você pressiona?",
						"À chaque moment de la passe, où appuyez-vous ?",
					),
				)}
			</p>
			{MOMENTS.map((mo, i) => (
				<div
					key={mo.name.en}
					className={clsx(
						"rounded-2xl border-2 p-2",
						st.active === i && !revealed
							? "border-crayon bg-crayon/5"
							: "border-alloy",
					)}
					onPointerDown={() =>
						!revealed &&
						setAnswer({
							done: answer?.done ?? false,
							score: answer?.score ?? 0,
							state: { ...st, active: i },
						})
					}
				>
					<div className="mb-1.5 flex items-baseline justify-between gap-2">
						<span className="font-display font-bold">{t(mo.name)}</span>
						<span className="text-xs text-graphite">{t(mo.sub)}</span>
					</div>
					<div className="grid grid-cols-3 gap-1.5">
						{HANDS.map((h, hi) => {
							const chosen = st.picks[i] === hi;
							const right = RIGHT[i] === hi;
							return (
								<button
									key={h.en}
									type="button"
									disabled={revealed}
									onClick={() => pick(i, hi as Hand)}
									className={clsx(
										"rounded-xl border-2 border-b-4 px-1 py-1.5 font-display text-sm font-semibold transition",
										revealed
											? right
												? "border-crayon bg-crayon/15"
												: chosen
													? "border-ink bg-ink/10"
													: "border-alloy opacity-50"
											: chosen
												? "border-crayon bg-crayon text-ink"
												: "border-alloy bg-sheet active:translate-y-0.5",
									)}
								>
									{t(h)}
								</button>
							);
						})}
					</div>
				</div>
			))}
		</div>
	);
}

export const PRESSURE: GameDef = { Board: PressureBoard, Panel: PressurePanel };
