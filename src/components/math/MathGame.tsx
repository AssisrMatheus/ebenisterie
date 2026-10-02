/**
 * Scene + side-panel halves of the « Calculs d'atelier » questions. Numeric problems show a diagram
 * and are answered on the keypad; the layout game (how many parts fit) has its own board.
 */
import { useMemo } from "react";
import {
	type GameProps,
	Stage2D,
	tr,
	useT,
} from "#/components/tools/games/shared";
import type { ToolGameAnswer } from "#/lib/games/tools";
import {
	type MathQuestion,
	numericProblem,
	parseNumber,
	scoreNumeric,
	toFraction,
} from "#/lib/math/problems";
import { COMPOSITE } from "./games/composite";
import { LAYOUT } from "./games/layout";
import { MathFigure } from "./MathFigure";
import { NumberPad } from "./NumberPad";

export interface MathProps {
	q: MathQuestion;
	answer: ToolGameAnswer | null;
	setAnswer: (a: ToolGameAnswer) => void;
	revealed: boolean;
}

const fmtAnswer = (v: number, mode: "fraction" | "decimal", unit: string) =>
	`${mode === "fraction" ? toFraction(v) : String(Math.round(v * 1000) / 1000).replace(".", ",")} ${unit}`;

export function MathBoard(props: MathProps) {
	if (props.q.game === "layout")
		return (
			<LAYOUT.Board key={props.q.seed} {...(props as unknown as GameProps)} />
		);
	if (props.q.game === "composite")
		return <COMPOSITE.Board key={props.q.seed} {...props} />;
	return <NumericBoard {...props} />;
}

function NumericBoard({ q, answer, revealed }: MathProps) {
	const p = useMemo(() => numericProblem(q), [q]);
	if (!p) return null;
	const typed = (answer?.state as string | undefined) ?? "";
	return (
		<Stage2D caption={revealed ? p.solution : undefined}>
			<MathFigure
				figure={p.figure}
				answer={
					revealed
						? fmtAnswer(p.answer, p.mode, p.unit)
						: typed
							? `${typed} ${p.unit}`
							: undefined
				}
				revealed={revealed}
			/>
		</Stage2D>
	);
}

export function MathPanel(props: MathProps) {
	if (props.q.game === "layout")
		return (
			<LAYOUT.Panel key={props.q.seed} {...(props as unknown as GameProps)} />
		);
	if (props.q.game === "composite")
		return <COMPOSITE.Panel key={props.q.seed} {...props} />;
	return <NumericPanel {...props} />;
}

function NumericPanel({ q, answer, setAnswer, revealed }: MathProps) {
	const t = useT();
	const p = useMemo(() => numericProblem(q), [q]);
	if (!p) return null;
	const raw = (answer?.state as string | undefined) ?? "";
	const score = scoreNumeric(p, raw);
	const v = parseNumber(raw);
	return (
		<div className="space-y-2">
			<p className="font-display font-semibold">{t(p.ask)}</p>
			<NumberPad
				value={raw}
				mode={p.mode}
				unit={p.unit}
				disabled={revealed}
				onChange={(s) =>
					setAnswer({
						done: parseNumber(s) !== null,
						score: scoreNumeric(p, s),
						state: s,
					})
				}
			/>
			{revealed && (
				<div className="space-y-1 rounded-2xl bg-ground/80 p-3 text-center font-display">
					<p>
						{t(tr("You:", "Você:", "Vous :"))}{" "}
						<b>{v === null ? "—" : `${raw} ${p.unit}`}</b> ·{" "}
						{t(tr("Answer:", "Resposta:", "Réponse :"))}{" "}
						<b>{fmtAnswer(p.answer, p.mode, p.unit)}</b> ·{" "}
						<span
							className={
								score > 0.8
									? "text-crayon-deep"
									: score > 0.4
										? "text-crayon-deep"
										: "text-ink"
							}
						>
							{Math.round(score * 100)} %
						</span>
					</p>
					{score === 0.5 && p.reduced && (
						<p className="text-sm text-crayon-deep">
							{t(
								tr(
									"Right value, but simplify the fraction.",
									"Valor certo, mas simplifique a fração.",
									"Bonne valeur, mais simplifiez la fraction.",
								),
							)}
						</p>
					)}
					<p className="text-sm text-graphite">{p.solution}</p>
				</div>
			)}
		</div>
	);
}
