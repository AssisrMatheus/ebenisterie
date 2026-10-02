/**
 * Turning the hook (morfil) of a cabinet scraper (C4): once the edge is filed at 90°, stoned and
 * the faces flattened, the burnisher (affiloir) is passed along the edge tilted about 5°.
 * One decision: the tilt. After « Vérifier », strokes turn the hook — or crush it.
 */
import { createRng } from "#/lib/rng";
import {
	type GameDef,
	type GameProps,
	ResultLine,
	scoreFromError,
	SliderPanel,
	Stage2D,
	tr,
	useT,
} from "./shared";

const TARGET = 5;
const init = (seed: number) => Math.round(createRng(seed).range(20, 35));
const currentValue = (q: GameProps["q"], a: GameProps["answer"]) =>
	a?.v ?? init(q.seed);
const scoreOf = (v: number) => scoreFromError(v - TARGET, 3, 15);

function BurnishBoard({ q, answer, revealed }: GameProps) {
	const t = useT();
	const v = currentValue(q, answer);
	const cx = 220;
	const top = 118;
	const ok = Math.abs(v - TARGET) <= 3;
	const hook = revealed ? (ok ? 9 : v > TARGET ? 2 : 4) : 0;
	return (
		<Stage2D
			caption={
				revealed
					? t(
							ok
								? tr(
										"A small, even hook: the scraper will take fine curls.",
										"Uma rebarba pequena e regular: vai tirar aparas finas.",
										"Un petit morfil régulier : le racloir lèvera de fins copeaux.",
									)
								: v > TARGET
									? tr(
											"Too steep: the hook is crushed, it won’t cut.",
											"Inclinado demais: a rebarba amassa.",
											"Trop incliné : le morfil s’écrase, il ne coupera pas.",
										)
									: tr(
											"Almost flat: barely any hook.",
											"Quase plano: quase nenhuma rebarba.",
											"Presque à plat : à peine un morfil.",
										),
						)
					: undefined
			}
		>
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>scraper</title>
				<rect x={cx - 70} y={top + 60} width={58} height={70} fill="#8a5f2c" />
				<rect x={cx + 12} y={top + 60} width={58} height={70} fill="#8a5f2c" />
				<path
					d={`M ${cx - 12} ${top + 130} L ${cx - 12} ${top} L ${cx + 12} ${top} L ${cx + 12} ${top + 130} Z`}
					fill="#c3c9d1"
					stroke="#5d6570"
					strokeWidth={1.5}
				/>
				{hook > 0 && (
					<>
						<path
							d={`M ${cx - 12} ${top} q -5 0 -7 ${hook}`}
							stroke="#5d6570"
							strokeWidth={3}
							fill="none"
						/>
						<path
							d={`M ${cx + 12} ${top} q 5 0 7 ${hook}`}
							stroke="#5d6570"
							strokeWidth={3}
							fill="none"
						/>
					</>
				)}
				{revealed && (
					<g transform={`rotate(${-TARGET} ${cx} ${top - 5})`} opacity={0.35}>
						<rect
							x={cx - 120}
							y={top - 13}
							width={210}
							height={10}
							rx={5}
							fill="#8ac926"
						/>
					</g>
				)}
				<g
					transform={`rotate(${-v} ${cx} ${top - 5})`}
					className={revealed ? "animate-[rub_0.5s_ease-in-out_3]" : undefined}
				>
					<rect
						x={cx - 120}
						y={top - 13}
						width={210}
						height={10}
						rx={5}
						fill="#e3e7ee"
						stroke="#8a929c"
					/>
					<rect
						x={cx + 90}
						y={top - 16}
						width={80}
						height={16}
						rx={7}
						fill="#b5673a"
					/>
				</g>
				<text
					x={cx}
					y={top + 150}
					textAnchor="middle"
					className="fill-graphite text-[10px] font-bold"
				>
					{t(
						tr(
							"the scraper’s edge, end on (×20)",
							"o canto do raspador (×20)",
							"le chant du racloir, vu en bout (×20)",
						),
					)}
				</text>
			</svg>
		</Stage2D>
	);
}

function BurnishPanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const v = currentValue(q, answer);
	return (
		<SliderPanel
			help={t(
				tr(
					"The edge is filed square and stoned. Tilt the burnisher to turn the hook.",
					"O canto está limado e afiado. Incline o brunidor para virar a rebarba.",
					"Le chant est limé d’équerre et passé à la pierre. Inclinez l’affiloir pour retourner le morfil.",
				),
			)}
			label={t(tr("Burnisher tilt", "Inclinação", "Inclinaison de l’affiloir"))}
			left="0°"
			right="45°"
			value={v}
			display={`${v}°`}
			min={0}
			max={45}
			step={1}
			disabled={revealed}
			onChange={(x) => setAnswer({ done: true, v: x, score: scoreOf(x) })}
			result={
				revealed && (
					<ResultLine
						mine={`${v}°`}
						target={t(tr("about 5°", "cerca de 5°", "environ 5°"))}
						score={scoreOf(v)}
					/>
				)
			}
		/>
	);
}

export const BURNISH: GameDef = { Board: BurnishBoard, Panel: BurnishPanel };
