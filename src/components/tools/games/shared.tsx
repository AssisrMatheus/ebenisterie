/**
 * Shared pieces of the tool minigames. Each game is a pair:
 *  - Board: the scene (visuals + direct manipulation), no buttons;
 *  - Panel: the controls, shown in the side panel (drawer on mobile) above « Vérifier ».
 * The player's setting lives in the answer (`v`, or `state`) so both halves stay in sync.
 * Nothing shows the target before the answer is checked; after, the Board reveals it.
 */
import clsx from "clsx";
import type { ReactNode } from "react";
import { AngleSlider } from "#/components/ui";
import type { L10n } from "#/lib/i18n";
import { useLocale } from "#/lib/i18n";
import type { ToolGameAnswer, ToolGameQuestion } from "#/lib/games/tools";

export interface GameProps {
	q: ToolGameQuestion;
	answer: ToolGameAnswer | null;
	setAnswer: (a: ToolGameAnswer) => void;
	revealed: boolean;
}

export interface GameDef {
	Board: (p: GameProps) => ReactNode;
	Panel: (p: GameProps) => ReactNode;
}

export const tr = (en: string, pt: string, fr: string): L10n => ({
	en,
	pt,
	fr,
});

export function useT() {
	return useLocale().t;
}

/** Score from an error: 1 within `tol`, 0 at `zero`. */
export function scoreFromError(err: number, tol: number, zero: number) {
	const e = Math.abs(err);
	if (e <= tol) return 1;
	return Math.max(0, 1 - (e - tol) / (zero - tol));
}

/** Distance from a value to a [lo, hi] band. */
export const bandError = (v: number, lo: number, hi: number) =>
	v < lo ? lo - v : v > hi ? v - hi : 0;

/** Pointer position in SVG user units. */
export function svgPoint(
	svg: SVGSVGElement,
	e: { clientX: number; clientY: number },
) {
	const pt = svg.createSVGPoint();
	pt.x = e.clientX;
	pt.y = e.clientY;
	const m = svg.getScreenCTM();
	return m ? pt.matrixTransform(m.inverse()) : pt;
}

/** Scene area of a 2D game (leaves room for the prompt bubble). */
export function Stage2D({
	children,
	caption,
}: {
	children: ReactNode;
	caption?: ReactNode;
}) {
	return (
		<div className="relative flex h-full flex-col bg-stage pt-20">
			<div className="relative min-h-0 flex-1">{children}</div>
			{caption && (
				<div className="px-3 pb-3 text-center font-display text-sm font-semibold text-graphite">
					{caption}
				</div>
			)}
		</div>
	);
}

/**
 * The control used by the setting games: like the ring-angle slider of « Lire le bout ».
 * `display` is shown big above the slider (omit it when reading the scene IS the exercise).
 */
export function SliderPanel({
	help,
	label,
	left,
	right,
	value,
	display,
	min,
	max,
	step,
	onChange,
	disabled,
	result,
	gradient = "from-crayon via-crayon to-ink",
}: {
	help: ReactNode;
	label: string;
	left: ReactNode;
	right: ReactNode;
	value: number;
	display?: ReactNode;
	min: number;
	max: number;
	step: number;
	onChange: (v: number) => void;
	disabled?: boolean;
	result?: ReactNode;
	gradient?: string;
}) {
	return (
		<div className="space-y-2">
			<p className="text-sm text-graphite">{help}</p>
			<div className="flex items-end justify-between gap-2 font-display">
				<span className="text-sm text-graphite">{left}</span>
				{display !== undefined && (
					<span className="text-4xl font-bold tabular-nums">{display}</span>
				)}
				<span className="text-right text-sm text-graphite">{right}</span>
			</div>
			<AngleSlider
				value={value}
				onChange={onChange}
				disabled={disabled}
				label={label}
				min={min}
				max={max}
				step={step}
				gradient={gradient}
			/>
			{result && (
				<div className="rounded-2xl bg-ground/80 p-3 text-center font-display text-base">
					{result}
				</div>
			)}
		</div>
	);
}

/** Result line: player's value vs the reference, coloured by score. */
export function ResultLine({
	mine,
	target: reference,
	score,
}: {
	mine: ReactNode;
	target: ReactNode;
	score: number;
}) {
	const t = useT();
	return (
		<p>
			{t(tr("You:", "Você:", "Vous :"))} <b>{mine}</b> ·{" "}
			{t(tr("Reference:", "Referência:", "Référence :"))} <b>{reference}</b> ·{" "}
			<span
				className={clsx(
					"font-bold",
					score > 0.8
						? "text-crayon-deep"
						: score > 0.4
							? "text-crayon-deep"
							: "text-ink",
				)}
			>
				{Math.round(score * 100)} %
			</span>
		</p>
	);
}

export const fmt = (n: number, d = 1) => n.toFixed(d).replace(".", ",");
