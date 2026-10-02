// avoid-ai-design-ignore-file: I2 — emoji here are game content (module and lesson art, currencies, share grid, ◀ ▶ slider ends), not decoration
/**
 * Put the steps of a glue-up in order (C4 p. 134-144, C6 p. 6-8, 78-79). The cards are in the side
 * panel; the scene shows the timeline being built. Score = longest run already in the right order.
 */
import clsx from "clsx";
import { useMemo } from "react";
import { createRng } from "#/lib/rng";
import { play } from "#/lib/sfx";
import { type GameDef, type GameProps, Stage2D, tr, useT } from "./shared";

const STEPS = [
	{
		icon: "🧩",
		name: tr(
			"Dry fit: check the joints, plan clamps and cauls",
			"Montagem a seco: conferir e preparar grampos e calços",
			"Montage à blanc : vérifier l’assemblage, prévoir serres et cales",
		),
	},
	{
		icon: "📏",
		name: tr(
			"Set the clamps to the width, cauls included",
			"Ajustar os grampos à largura, calços incluídos",
			"Régler les serres à la largeur, cales comprises",
		),
	},
	{
		icon: "🖌️",
		name: tr(
			"Spread a thin, even coat of glue",
			"Passar uma camada fina e regular de cola",
			"Encoller : une couche mince et régulière",
		),
	},
	{
		icon: "🗜️",
		name: tr(
			"Clamp: light pressure, then firm (low to medium)",
			"Apertar: leve, depois firme",
			"Serrer : pression faible, puis ferme (faible à moyenne)",
		),
	},
	{
		icon: "📐",
		name: tr(
			"Check flatness and the diagonals; correct",
			"Conferir planeza e diagonais; corrigir",
			"Vérifier la planéité et les diagonales ; corriger",
		),
	},
	{
		icon: "⏱️",
		name: tr(
			"Leave at least 30 min in the clamps",
			"Deixar pelo menos 30 min nos grampos",
			"Laisser au moins 30 min sous serres",
		),
	},
	{
		icon: "🧽",
		name: tr(
			"Scrape off the dried glue",
			"Raspar a cola seca",
			"Gratter la colle sèche",
		),
	},
];

const orderOf = (a: GameProps["answer"]) =>
	((a?.state as number[] | undefined) ?? []).slice();

/** length of the longest increasing subsequence */
function lis(xs: number[]) {
	const tails: number[] = [];
	for (const x of xs) {
		let lo = 0;
		let hi = tails.length;
		while (lo < hi) {
			const m = (lo + hi) >> 1;
			if (tails[m] < x) lo = m + 1;
			else hi = m;
		}
		tails[lo] = x;
	}
	return tails.length;
}
const scoreOrder = (o: number[]) =>
	o.length === STEPS.length ? (lis(o) - 1) / (STEPS.length - 1) : 0;

function SequenceBoard({ answer, revealed }: GameProps) {
	const t = useT();
	const order = orderOf(answer);
	const shown = revealed ? STEPS.map((_, i) => i) : order;
	return (
		<Stage2D
			caption={
				revealed
					? t(tr("The guide’s order.", "A ordem do guia.", "L’ordre du guide."))
					: undefined
			}
		>
			<div className="flex h-full flex-wrap content-center items-center justify-center gap-2 overflow-y-auto p-3">
				{STEPS.map((_, slot) => {
					const id = shown[slot];
					const wrong = revealed && order[slot] !== slot;
					return (
						<div
							key={slot}
							className={clsx(
								"flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-b-4 p-1.5 text-center",
								id === undefined
									? "border-dashed border-alloy bg-sheet/40"
									: revealed
										? wrong
											? "border-crayon bg-crayon/15"
											: "border-crayon bg-crayon/15"
										: "border-crayon bg-sheet",
							)}
						>
							<span className="font-display text-xs font-bold text-graphite">
								{slot + 1}
							</span>
							{id !== undefined && (
								<>
									<span className="text-2xl">{STEPS[id].icon}</span>
									<span className="line-clamp-2 font-display text-[0.8125rem] font-bold leading-tight">
										{t(STEPS[id].name)}
									</span>
								</>
							)}
						</div>
					);
				})}
			</div>
		</Stage2D>
	);
}

function SequencePanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const cards = useMemo(
		() => createRng(q.seed).shuffle(STEPS.map((_, i) => i)),
		[q.seed],
	);
	const order = orderOf(answer);
	const pick = (id: number) => {
		if (revealed || order.includes(id)) return;
		play("select");
		const n = [...order, id];
		setAnswer({
			done: n.length === STEPS.length,
			score: scoreOrder(n),
			state: n,
		});
	};
	return (
		<div className="space-y-2">
			<p className="text-sm text-graphite">
				{t(
					tr(
						"Tap the steps of a glue-up in the order you do them.",
						"Toque nas etapas da colagem em ordem.",
						"Touchez les étapes d’un collage dans l’ordre où on les fait.",
					),
				)}
			</p>
			{cards.map((id) => {
				const i = order.indexOf(id);
				return (
					<button
						key={id}
						type="button"
						disabled={revealed || i >= 0}
						onClick={() => pick(id)}
						className={clsx(
							"flex w-full items-center gap-2 rounded-2xl border-2 border-b-4 bg-sheet px-3 py-2 text-left font-display text-sm font-semibold transition",
							i >= 0
								? "border-crayon opacity-60"
								: "border-alloy active:translate-y-0.5",
						)}
					>
						<span className="text-lg">{STEPS[id].icon}</span>
						<span className="flex-1">{t(STEPS[id].name)}</span>
						<span className="grid size-6 place-items-center rounded-full bg-ground text-xs font-bold">
							{i >= 0 ? i + 1 : ""}
						</span>
					</button>
				);
			})}
			{order.length > 0 && !revealed && (
				<button
					type="button"
					onClick={() => setAnswer({ done: false, score: 0, state: [] })}
					className="text-sm font-semibold text-crayon-deep underline"
				>
					{t(tr("Start over", "Recomeçar", "Recommencer"))}
				</button>
			)}
		</div>
	);
}

export const GLUE_ORDER: GameDef = {
	Board: SequenceBoard,
	Panel: SequencePanel,
};
