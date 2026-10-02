import clsx from "clsx";
import { type ReactNode, useCallback, useMemo, useState } from "react";
import type * as THREE from "three";
import { framesForBox, PlayScene, type SceneFrame } from "#/components/play/PlayScene";
import { Assembly } from "#/components/three/Pieces";
import type { LineKind, PlanQuestion, PlanViewId } from "#/lib/games/plans";
import { useLocale } from "#/lib/i18n";
import { formatLength } from "#/lib/plans/conventions";
import { bom, type Furniture, partLabel } from "#/lib/plans/model";
import { getPlanUnits } from "#/lib/plans/prefs";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";
import { KeyHint } from "#/components/ui";
import { HoldZoom } from "#/components/HoldZoom";
import { Label3D } from "#/components/three/Label3D";
import { Furniture3D, fitScale, partPieces } from "./Furniture3D";
import { IsoView } from "./IsoView";
import { LineTypesDrawing } from "./LineTypesDrawing";
import { PlanView } from "./PlanView";
import { SectionView } from "./SectionView";
import { Sheet } from "./Sheet";

export type PlanAnswer = number | string | null;

export const isPlanQuestion = (q: { kind: string }): q is PlanQuestion => q.kind.startsWith("plan_");

export function viewName(v: PlanViewId) {
	return v === "face" ? m.view_face() : v === "dessus" ? m.view_dessus() : m.view_cote_droit();
}

export function lineName(l: LineKind) {
	const map: Record<LineKind, () => string> = {
		visible: m.line_visible,
		hidden: m.line_hidden,
		axis: m.line_axis,
		dimension: m.line_dimension,
		extension: m.line_extension,
		cutting: m.line_cutting,
	};
	return map[l]();
}

/** 3D furniture resting on the bench, framed for the PlayScene camera. */
export function FurnitureStage({
	furniture,
	highlight,
	explode,
	onPartClick,
	className,
	markers,
	view = "iso",
	viewKey,
}: {
	furniture: Furniture;
	highlight?: string | string[] | null;
	explode?: number;
	onPartClick?: (id: string) => void;
	className?: string;
	/** numbered 3D badges on the first part of each listed role (match steps) */
	markers?: string[];
	/** camera view (PlayScene names: chant = front, face = top, bout = side) */
	view?: "iso" | "face" | "chant" | "bout";
	viewKey?: string | number;
}) {
	const [frame, setFrame] = useState<SceneFrame | null>(null);
	const scale = useMemo(() => fitScale(furniture, 4.2), [furniture]);
	const pieces = useMemo(() => partPieces(furniture), [furniture]);
	const markerNodes = markers?.map((role, i) => {
		const pp = pieces.find((x) => x.part.role === role);
		if (!pp) return null;
		const k = 0.9 * (explode ?? 0);
		const pos = [0, 1, 2].map((a) => (pp.base[a] + pp.away[a] * k) * scale) as [number, number, number];
		return <Label3D key={role} text={String(i + 1)} bg="#ffca3a" fg="#2b2118" position={[pos[0], pos[1] + 0.15, pos[2] + 0.1]} height={0.4} />;
	});
	const size = furniture.size.map((v) => (v / 100) * scale) as [number, number, number];
	const settled = useCallback((b: THREE.Box3) => setFrame(framesForBox(size, [0, 0, 0], b)), [size[0], size[1], size[2]]);
	return (
		<PlayScene
			className={className ?? "h-full"}
			frame={frame}
			resetKey={`${furniture.id}-${viewKey ?? ""}`}
			initialView={view}
			viewSet="plans"
		>
			<Assembly dropKey={furniture.id} onSettled={settled}>
				<Furniture3D
					furniture={furniture}
					scale={scale}
					highlight={highlight}
					explode={explode}
					onPartClick={onPartClick ? (p) => onPartClick(p.id) : undefined}
				/>
				{markerNodes}
			</Assembly>
		</PlayScene>
	);
}

/** Paper board for 2D drawings. */
function Paper({ children }: { children: ReactNode }) {
	return (
		<div className="flex h-full items-center justify-center overflow-hidden bg-ground p-3 pt-16 pb-4">
			<HoldZoom className="flex h-full max-h-full w-full max-w-4xl items-center justify-center rounded-xl bg-sheet p-1 shadow-chunky [&>svg]:h-full [&>svg]:w-full">
				{children}
			</HoldZoom>
		</div>
	);
}

// ---------------------------------------------------------------------------

export function planInitial(): PlanAnswer {
	return null;
}

export function planCanCheck(_q: PlanQuestion, a: PlanAnswer) {
	return a !== null;
}

export function planScore(q: PlanQuestion, a: PlanAnswer): number {
	switch (q.kind) {
		case "plan_view":
		case "plan_section":
		case "plan_iso":
		case "plan_bom":
			return a === q.answer ? 1 : 0;
		case "plan_dim":
			return a === q.answer ? 1 : 0;
		case "plan_name":
			return a === q.target ? 1 : 0;
		case "plan_part":
			return typeof a === "string" && q.accept.includes(a) ? 1 : 0;
		case "plan_line":
			return a === q.line ? 1 : 0;
	}
}

export function planPrompt(q: PlanQuestion, lang: "en" | "pt" | "fr"): string {
	switch (q.kind) {
		case "plan_view":
			return q.target === "face" ? m.q_plan_view_face() : q.target === "dessus" ? m.q_plan_view_dessus() : m.q_plan_view_cote_droit();
		case "plan_name":
			return m.q_plan_name();
		case "plan_part":
			return m.q_plan_part({ part: partLabel({ role: q.role, qualifier: q.qualifier }, lang) });
		case "plan_dim":
			return m.q_plan_dim({ axis: q.axis === "width" ? m.axis_width() : q.axis === "height" ? m.axis_height() : m.axis_depth() });
		case "plan_section":
			return m.q_plan_section();
		case "plan_bom": {
			const row = bom(q.furniture).find((r) => r.repere === q.repere);
			return q.mode === "repere"
				? m.q_plan_bom_repere({ part: row ? partLabel(row, lang) : "" })
				: m.q_plan_bom_dims({ n: q.letter });
		}
		case "plan_iso":
			return m.q_plan_iso();
		case "plan_line":
			return m.q_plan_line();
	}
}

export function planTips(q: PlanQuestion): string[] {
	switch (q.kind) {
		case "plan_view":
		case "plan_name":
		case "plan_iso":
			return [m.tip_plan_views_1(), m.tip_plan_views_2(), m.tip_plan_views_3()];
		case "plan_part":
			return [m.tip_plan_part_1(), m.tip_plan_part_2(), m.tip_plan_part_3()];
		case "plan_dim":
			return [m.tip_plan_dim_1(), m.tip_plan_dim_2(), m.tip_plan_dim_3()];
		case "plan_section":
			return [m.tip_plan_section_1(), m.tip_plan_section_2(), m.tip_plan_section_3()];
		case "plan_bom":
			return q.mode === "dims" ? [m.tip_plan_dims_1(), m.tip_plan_dims_2(), m.tip_plan_dims_3()] : [m.tip_plan_part_1(), m.tip_plan_bom_2(), m.tip_plan_bom_3()];
		case "plan_line":
			return [m.tip_plan_line_1(), m.tip_plan_line_2(), m.tip_plan_line_3()];
	}
}

export function planExplain(q: PlanQuestion): string {
	switch (q.kind) {
		case "plan_view":
		case "plan_name":
			return m.explain_plan_views();
		case "plan_iso":
			return m.explain_plan_iso();
		case "plan_part":
			return m.explain_plan_part();
		case "plan_dim":
			return m.explain_plan_dim();
		case "plan_section":
			return m.explain_plan_section();
		case "plan_bom":
			return q.mode === "dims" ? m.explain_plan_dims() : m.explain_plan_bom();
		case "plan_line":
			return m.explain_plan_line();
	}
}

// ---------------------------------------------------------------------------
// Boards (the big area: 3D or drawing)
// ---------------------------------------------------------------------------

export function PlanBoard({
	q,
	answer,
	setAnswer,
	revealed,
}: {
	q: PlanQuestion;
	answer: PlanAnswer;
	setAnswer: (a: PlanAnswer) => void;
	revealed: boolean;
}) {
	const { lang } = useLocale();
	const units = getPlanUnits();
	switch (q.kind) {
		case "plan_view":
			return <FurnitureStage furniture={q.furniture} />;
		case "plan_name":
			return (
				<Paper>
					<Sheet iso={false} cartouche={false} legend={false} furniture={q.furniture} lang={lang} units={units} dims="none" titles={false} frameView={q.target} />
				</Paper>
			);
		case "plan_part":
			return (
				<Paper>
					<PlanView
						furniture={q.furniture}
						view={q.view}
						lang={lang}
						units={units}
						dims="none"
						title
						highlight={revealed ? q.accept : typeof answer === "string" ? answer : null}
						onPartClick={
							revealed
								? undefined
								: (p) => {
										play("select");
										setAnswer(p.id);
									}
						}
					/>
				</Paper>
			);
		case "plan_dim":
			return (
				<Paper>
					<Sheet iso={false} cartouche={false} legend={false} furniture={q.furniture} lang={lang} units={units} dims="overall" titles />
				</Paper>
			);
		case "plan_section": {
			const markView: PlanViewId = q.plane.axis === "x" ? "face" : "cote_droit";
			return (
				<Paper>
					<Sheet
						iso={false}
						cartouche={false}
						legend={false}
						furniture={q.furniture}
						lang={lang}
						units={units}
						dims="none"
						titles
						views={["face", "cote_droit"]}
						cutPlane={{ plane: q.plane, look: -1, label: "A", view: markView }}
					/>
				</Paper>
			);
		}
		case "plan_bom":
			return (
				<Paper>
					<Sheet
						iso={false}
						cartouche={false}
						legend={false}
						furniture={q.furniture}
						lang={lang}
						units={units}
						dims={q.mode === "dims" ? "parts" : "none"}
						repereBubbles
						titles={false}
						highlight={q.mode === "dims" || revealed ? `letter:${q.letter}` : null}
					/>
				</Paper>
			);
		case "plan_iso":
			return (
				<Paper>
					<Sheet iso={false} cartouche={false} legend={false} furniture={q.furniture} lang={lang} units={units} dims="none" titles />
				</Paper>
			);
		case "plan_line":
			return (
				<Paper>
					<LineTypesDrawing highlight={q.line} />
				</Paper>
			);
	}
}

// ---------------------------------------------------------------------------
// Panels (answers)
// ---------------------------------------------------------------------------

function Choice({
	i,
	picked,
	revealed,
	correct,
	onPick,
	render,
}: {
	i: number;
	picked: boolean;
	revealed: boolean;
	correct: boolean;
	onPick: () => void;
	/** draw the image with the given svg class (thumbnail or zoom) */
	render: (cls: string) => ReactNode;
}) {
	return (
		<HoldZoom className="h-full w-full" zoom={render("h-auto max-h-[80dvh] w-full")} label={i + 1}>
			<button
			type="button"
			disabled={revealed}
			onClick={() => {
				play(picked ? "deselect" : "select");
				onPick();
			}}
			className={clsx(
				"relative block h-full w-full overflow-hidden rounded-2xl border-2 border-b-[5px] bg-sheet p-1 transition active:translate-y-[2px]",
				picked && !revealed && "!border-crayon ring-2 ring-crayon/30",
				!picked && !revealed && "border-alloy",
				revealed && correct && "!border-crayon bg-crayon/10",
				revealed && picked && !correct && "animate-shake !border-ink bg-ink/10",
				revealed && !picked && !correct && "border-alloy opacity-50",
			)}
		>
			<span className="absolute left-1.5 top-1 z-10 rounded-md bg-ink px-1.5 font-display text-xs font-bold text-ground">{i + 1}</span>
			{/* fixed box: tall / thin drawings are fitted, never stretched */}
			<div className="flex h-28 w-full items-center justify-center p-1 sm:h-36">{render("h-full w-full")}</div>
			</button>
		</HoldZoom>
	);
}

function TextChoices<T extends string | number>({
	options,
	label,
	value,
	setValue,
	revealed,
	correct,
}: {
	options: T[];
	label: (v: T) => ReactNode;
	value: PlanAnswer;
	setValue: (v: T) => void;
	revealed: boolean;
	correct: T;
}) {
	return (
		<div data-choices className="grid grid-cols-2 gap-2">
			{options.map((o, i) => {
				const picked = value === o;
				const ok = o === correct;
				return (
					<button
						key={String(o)}
						type="button"
						disabled={revealed}
						onClick={() => {
							play(picked ? "deselect" : "select");
							setValue(o);
						}}
						className={clsx(
							"relative min-h-12 rounded-2xl border-2 border-b-[5px] bg-sheet px-3 py-2 text-left font-display font-semibold leading-tight transition active:translate-y-[2px] pointer-fine:pr-7",
							picked && !revealed && "!border-crayon bg-crayon/10 text-crayon-deep",
							!picked && !revealed && "border-alloy",
							revealed && ok && "!border-crayon bg-crayon/15 text-crayon-deep",
							revealed && picked && !ok && "animate-shake !border-ink bg-ink/10 text-ink",
							revealed && !picked && !ok && "border-alloy opacity-60",
						)}
					>
						{label(o)}
						{!revealed && <KeyHint n={i + 1} />}
					</button>
				);
			})}
		</div>
	);
}

export function PlanPanel({
	q,
	answer,
	setAnswer,
	revealed,
}: {
	q: PlanQuestion;
	answer: PlanAnswer;
	setAnswer: (a: PlanAnswer) => void;
	revealed: boolean;
}) {
	const { lang } = useLocale();
	const units = getPlanUnits();
	const idx = (i: number) => ({
		i,
		picked: answer === i,
		revealed,
		onPick: () => setAnswer(i),
	});
	switch (q.kind) {
		case "plan_view":
			return (
				<>
					<div data-choices className="grid grid-cols-2 gap-2">
						{q.options.map((o, i) => (
							<Choice
								key={i}
								{...idx(i)}
								correct={i === q.answer}
								render={(cls) => (
									<PlanView furniture={o.furniture} view={o.view} lang={lang} units={units} dims="none" title={false} textScale={1} className={cls} />
								)}
							/>
						))}
					</div>
					<p className="text-center text-xs text-graphite">{m.hold_to_zoom()}</p>
				</>
			);
		case "plan_section":
			return (
				<>
					<div data-choices className="grid grid-cols-3 gap-2">
						{q.options.map((o, i) => (
							<Choice
								key={i}
								{...idx(i)}
								correct={i === q.answer}
								render={(cls) => (
									<SectionView furniture={o.furniture} plane={o.plane} look={-1} label="A" lang={lang} units={units} dims="none" title={false} className={cls} />
								)}
							/>
						))}
					</div>
					<p className="text-center text-xs text-graphite">{m.hold_to_zoom()}</p>
				</>
			);
		case "plan_iso":
			return (
				<>
					<div data-choices className="grid grid-cols-3 gap-2">
						{q.options.map((o, i) => (
							<Choice key={o.id} {...idx(i)} correct={i === q.answer} render={(cls) => <IsoView furniture={o} background={false} className={cls} />} />
						))}
					</div>
					<p className="text-center text-xs text-graphite">{m.hold_to_zoom()}</p>
				</>
			);
		case "plan_name":
			return (
				<TextChoices options={q.options} label={viewName} value={answer} setValue={setAnswer} revealed={revealed} correct={q.target} />
			);
		case "plan_line":
			return <TextChoices options={q.options} label={lineName} value={answer} setValue={setAnswer} revealed={revealed} correct={q.line} />;
		case "plan_dim":
			return (
				<TextChoices
					options={q.options}
					label={(v) => formatLength(v, units, lang)}
					value={answer}
					setValue={setAnswer}
					revealed={revealed}
					correct={q.answer}
				/>
			);
		case "plan_bom":
			return (
				<TextChoices
					options={q.options.map((_, i) => i)}
					label={(i) =>
						q.mode === "repere" ? (
							<span className="inline-grid size-8 place-items-center rounded-full border-2 border-ink font-display text-lg">{q.options[i]}</span>
						) : (
							q.options[i]
								.split("|")
								.map((v) => formatLength(Number(v), units, lang))
								.join(" × ")
						)
					}
					value={answer}
					setValue={setAnswer}
					revealed={revealed}
					correct={q.answer}
				/>
			);
		case "plan_part":
			return (
				<p className="text-sm text-graphite">
					{typeof answer === "string"
						? m.plan_you_picked({
								part: partLabel(q.furniture.parts.find((p) => p.id === answer) ?? { role: q.role }, lang),
							})
						: m.plan_tap_hint()}
				</p>
			);
	}
}
