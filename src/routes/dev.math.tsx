// avoid-ai-design-ignore-file: I2 — emoji here are game content (module and lesson art, currencies, share grid, ◀ ▶ slider ends), not decoration
import { createFileRoute } from "@tanstack/react-router";
import clsx from "clsx";
import { useState } from "react";
import { LAYOUT, layoutPrompt } from "#/components/math/games/layout";
import { MathBoard, MathPanel } from "#/components/math/MathGame";
import type {
	ToolGameAnswer,
	ToolGameId,
	ToolGameQuestion,
} from "#/lib/games/tools";
import { useLocale } from "#/lib/i18n";
import { LAYOUT_VARIANTS, type LayoutVariant } from "#/lib/math/layout";
import type { MathQuestion } from "#/lib/math/problems";
import { MATH_GAMES } from "#/lib/math/questions";

type Variant = LayoutVariant | "composite";
const VARIANTS: Variant[] = [...LAYOUT_VARIANTS, "composite"];

export const Route = createFileRoute("/dev/math")({ component: DevMath });

/** Development preview of the math minigames (not linked from the app), laid out like /play. */
function DevMath() {
	const { t } = useLocale();
	const [seed, setSeed] = useState(1);
	const [variant, setVariant] = useState<Variant>("board");
	const [answer, setAnswer] = useState<ToolGameAnswer | null>(null);
	const [revealed, setRevealed] = useState(false);
	const q: ToolGameQuestion = {
		kind: "tool_game",
		itemKey: `math:layout:${variant}`,
		game: "layout" as ToolGameId,
		tool: "",
		seed,
		variant,
	};
	const reset = (s: number, v: Variant) => {
		setSeed(s);
		setVariant(v);
		setAnswer(null);
		setRevealed(false);
	};
	const props = { q, answer, setAnswer, revealed };
	const composite = variant === "composite";
	const mq: MathQuestion = {
		kind: "math_game",
		itemKey: "math:composite",
		game: "composite",
		seed,
		tool: "math",
	};
	const title = MATH_GAMES.find((g) => g.key === "composite")?.title;
	const btn =
		"rounded-lg bg-sheet/90 px-1.5 py-0.5 text-xs font-bold shadow-chunky-sm";
	return (
		<div className="fixed inset-0 z-50 flex flex-col bg-ground lg:flex-row">
			<div className="relative min-h-0 flex-1">
				<div className="absolute inset-x-0 top-0 z-10 flex flex-wrap items-center gap-1 px-2 pt-2">
					{VARIANTS.map((v) => (
						<button
							key={v}
							type="button"
							onClick={() => reset(seed, v)}
							className={clsx(btn, v === variant && "bg-crayon! text-ink")}
						>
							{v.replace("sheet_", "")}
						</button>
					))}
					<button
						type="button"
						className={btn}
						onClick={() => reset(Math.max(1, seed - 1), variant)}
					>
						◀
					</button>
					<span className="text-xs font-bold tabular-nums">#{seed}</span>
					<button
						type="button"
						className={btn}
						onClick={() => reset(seed + 1, variant)}
					>
						▶
					</button>
					<button
						type="button"
						className={clsx(btn, revealed && "bg-crayon! text-ink")}
						onClick={() => setRevealed((r) => !r)}
					>
						revealed
					</button>
				</div>
				<div className="absolute inset-x-3 top-9 z-10">
					<div className="mx-auto w-fit max-w-full plaque py-1 text-center font-display text-sm font-bold lg:text-base">
						{composite && title ? t(title) : t(layoutPrompt(q))}
					</div>
				</div>
				{composite ? (
					<MathBoard
						key={seed}
						q={mq}
						answer={answer}
						setAnswer={setAnswer}
						revealed={revealed}
					/>
				) : (
					<LAYOUT.Board key={`${variant}${seed}`} {...props} />
				)}
			</div>
			<div className="relative z-20 -mt-4 flex max-h-[58dvh] shrink-0 flex-col gap-3 overflow-y-auto overscroll-contain rounded-t-3xl border-t-2 border-alloy bg-sheet p-4 shadow-[0_-8px_24px_rgb(0_0_0/0.08)] lg:mt-0 lg:max-h-none lg:w-[420px] lg:rounded-none lg:border-t-0 lg:border-l-2">
				{composite ? (
					<MathPanel
						key={seed}
						q={mq}
						answer={answer}
						setAnswer={setAnswer}
						revealed={revealed}
					/>
				) : (
					<LAYOUT.Panel key={`${variant}${seed}`} {...props} />
				)}
				<button
					type="button"
					disabled={!answer?.done && !revealed}
					onClick={() => setRevealed((r) => !r)}
					className="rounded-2xl border-b-4 border-crayon-deep bg-crayon py-3 font-display text-lg font-bold text-ink disabled:opacity-40"
				>
					{revealed ? "Continuer" : "Vérifier"}
					{answer?.done && ` · score ${answer.score}`}
				</button>
			</div>
		</div>
	);
}
