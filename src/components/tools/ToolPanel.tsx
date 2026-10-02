/** Answer panel of the tool questions (under the scene). */
import clsx from "clsx";
import { OptionGrid } from "#/components/play/questions";
import { toolById } from "#/data/tools";
import type { ToolGameAnswer, ToolQuestion } from "#/lib/games/tools";
import { useLocale } from "#/lib/i18n";
import { ToolGamePanel } from "./games";
import { partName } from "./text";

const tr = (en: string, pt: string, fr: string) => ({ en, pt, fr });

export function ToolPanel({
	q,
	answer,
	setAnswer,
	revealed,
}: {
	q: ToolQuestion;
	answer: unknown;
	setAnswer: (a: unknown) => void;
	revealed: boolean;
}) {
	const { t } = useLocale();
	if (q.kind === "tool_name")
		return (
			<OptionGrid<string>
				options={q.options}
				value={(answer as string | null) ?? null}
				onPick={setAnswer}
				revealed={revealed}
				correct={q.tool}
				label={(id) => t(toolById(id).names)}
			/>
		);
	const chip = (text: string, ok?: boolean) => (
		<span
			className={clsx(
				"inline-flex items-center rounded-full border-2 px-3 py-1 font-display font-semibold",
				ok === undefined
					? "border-sawdust"
					: ok
						? "border-leaf bg-leaf/15"
						: "border-tomato bg-tomato/15",
			)}
		>
			{text}
		</span>
	);
	if (q.kind === "tool_job" || q.kind === "tool_part") {
		const correct = q.kind === "tool_job" ? q.tool : q.part;
		const name = (id: string) =>
			q.kind === "tool_job" ? t(toolById(id).names) : partName(q.tool, id, t);
		return (
			<div className="flex flex-wrap items-center gap-2">
				<span className="text-sm text-ink-soft">
					{t(
						q.kind === "tool_job"
							? tr(
									"Tap a tool on the bench:",
									"Toque numa ferramenta:",
									"Touchez un outil sur l’établi :",
								)
							: tr(
									"Tap the part on the tool:",
									"Toque na peça:",
									"Touchez la pièce sur l’outil :",
								),
					)}
				</span>
				{typeof answer === "string" &&
					chip(name(answer), revealed ? answer === correct : undefined)}
				{revealed && answer !== correct && chip(name(correct), true)}
			</div>
		);
	}
	return (
		<ToolGamePanel
			q={q}
			answer={answer as ToolGameAnswer | null}
			setAnswer={setAnswer}
			revealed={revealed}
		/>
	);
}
