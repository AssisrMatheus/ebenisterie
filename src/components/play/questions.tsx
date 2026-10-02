import clsx from "clsx";
import { type ReactNode, useCallback } from "react";
import type * as THREE from "three";
import { Assembly, FaceHighlight, PieceMesh } from "#/components/three/Pieces";
import { AngleSlider, CrayonMark, KeyHint } from "#/components/ui";
import { useMinSvgText } from "#/lib/useMinSvgText";
import { pieceSize, speciesById, type Vec3 } from "#/lib/games/common";
import { type CutId, type CutIdQuestion, type AngleQuestion, cutById, type SawZoneQuestion, scoreAngle } from "#/lib/games/cuts";
import { SawLogScene, zoneName, ZONE_COLOR } from "#/components/learn/SawScenes";
import { MathBoard, MathPanel } from "#/components/math/MathGame";
import { isMathQuestion, type MathQuestion } from "#/lib/math/problems";
import { mathGame } from "#/lib/math/questions";
import { TermBoard, termCanCheck, termInitial, TermPanel, termScore } from "#/components/terms/TermGame";
import { termPrompt } from "#/components/terms/text";
import { isTermQuestion, type TermQuestion } from "#/lib/terms/questions";
import { layoutPrompt } from "#/components/math/games/layout";
import { ToolBoard } from "#/components/tools/ToolBoard";
import { ToolPanel } from "#/components/tools/ToolPanel";
import { toolPrompt } from "#/components/tools/text";
import { isToolQuestion, type ToolGameAnswer, type ToolQuestion } from "#/lib/games/tools";
import {
	type DirectionQuestion,
	type NamingQuestion,
	type SignedAxis,
	type SurfaceName,
	scoreDirection,
} from "#/lib/games/grain";
import type { SpeciesKeyQuestion, SpeciesQuestion } from "#/lib/games/species";
import { type KeyAnswer, keyCanCheck, keyInitial, KeyPanel, KeyScene, keyScore } from "#/components/species/KeyGame";
import type { PlanQuestion } from "#/lib/games/plans";
import {
	isPlanQuestion,
	type PlanAnswer,
	PlanBoard,
	PlanPanel,
	planCanCheck,
	planInitial,
	planPrompt,
	planScore,
} from "#/components/plans/planQuestions";
import { dataLang } from "#/lib/i18n";
import { useLocale } from "#/lib/i18n";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";
import { type DirAnswer, DirectionPanel, DirectionScene } from "./grainDirection";
import { framesForBox, type SceneFrame } from "./PlayScene";

export type AnyQuestion =
	| NamingQuestion
	| DirectionQuestion
	| CutIdQuestion
	| AngleQuestion
	| SawZoneQuestion
	| SpeciesQuestion
	| SpeciesKeyQuestion
	| PlanQuestion
	| ToolQuestion
	| MathQuestion
	| TermQuestion;

export interface ViewProps<Q, A> {
	q: Q;
	answer: A;
	setAnswer: (a: A) => void;
	revealed: boolean;
	onFrame: (f: SceneFrame) => void;
}


// ---------------------------------------------------------------------------
// Shared answer buttons
// ---------------------------------------------------------------------------

export function OptionGrid<T extends string>({
	options,
	value,
	onPick,
	revealed,
	correct,
	label,
	sub,
	cols = 2,
}: {
	options: T[];
	value: T | null;
	onPick: (v: T) => void;
	revealed: boolean;
	correct: T;
	label: (v: T) => ReactNode;
	sub?: (v: T) => ReactNode;
	cols?: number;
}) {
	return (
		<div data-choices className={clsx("grid gap-2", cols === 3 ? "grid-cols-3" : "grid-cols-2")}>
			{options.map((o, i) => {
				const picked = value === o;
				const state = revealed ? (o === correct ? "correct" : picked ? "wrong" : null) : null;
				return (
					<button
						key={o}
						type="button"
						disabled={revealed}
						onClick={() => {
							play(picked ? "deselect" : "select");
							onPick(o);
						}}
						className={clsx(
							"relative min-h-14 rounded-lg border-2 border-b-[5px] bg-sheet px-3 py-2 text-left font-display text-[1.0625rem] font-bold leading-tight transition active:translate-y-[2px] active:border-b-2 pointer-fine:pr-7",
							picked && !revealed && "!border-crayon bg-crayon/10 text-crayon-deep",
							!picked && !revealed && "border-alloy border-b-graphite/50 hover:border-ink",
							state === "correct" && "!border-crayon bg-crayon/10 text-ink",
							state === "wrong" && "!border-ink bg-ink/10 text-ink animate-shake",
							revealed && !state && "border-alloy opacity-60",
						)}
					>
						<span className="block">{label(o)}</span>
						{sub && <span className="block font-sans text-sm font-normal text-graphite">{sub(o)}</span>}
						{!revealed && <KeyHint n={i + 1} />}
						{state === "correct" && <CrayonMark kind="right" className="pointer-events-none absolute -top-2.5 -right-2 size-10" />}
					</button>
				);
			})}
		</div>
	);
}

function settled(onFrame: (f: SceneFrame) => void, size: Vec3, rotation: Vec3, focus?: Vec3) {
	return (box: THREE.Box3) => onFrame(framesForBox(size, rotation, box, focus));
}

// ---------------------------------------------------------------------------
// Grain: naming the surface
// ---------------------------------------------------------------------------

export function surfaceLabel(s: SurfaceName) {
	return s === "face" ? m.surface_face() : s === "chant" ? m.surface_chant() : m.surface_bout();
}

export function NamingScene({ q, onFrame }: ViewProps<NamingQuestion, SurfaceName | null>) {
	const cb = useCallback(settled(onFrame, q.piece.size, q.groupRotation, q.normal), [q]);
	return (
		<Assembly rotation={q.groupRotation} dropKey={q.piece.id} onSettled={cb} overlay={<FaceHighlight size={q.piece.size} normal={q.normal} />}>
			<PieceMesh piece={q.piece} />
		</Assembly>
	);
}

export function NamingPanel({ q, answer, setAnswer, revealed }: ViewProps<NamingQuestion, SurfaceName | null>) {
	return (
		<OptionGrid<SurfaceName>
			options={["face", "chant", "bout"]}
			cols={3}
			value={answer}
			onPick={setAnswer}
			revealed={revealed}
			correct={q.answer}
			label={surfaceLabel}
		/>
	);
}

export function assemblyExplain(k: DirectionQuestion["assembly"]) {
	const map: Record<DirectionQuestion["assembly"], () => string> = {
		board: m.asmx_plank,
		cross_panel: m.asmx_cross_panel,
		block: m.asmx_block,
		breadboard: m.asmx_breadboard,
		plywood: m.asmx_plywood,
		end_grain_board: m.asmx_end_grain_board,
		frame: m.asmx_frame,
		leg_apron: m.asmx_leg_apron,
	};
	return map[k]();
}

// ---------------------------------------------------------------------------
// Cuts
// ---------------------------------------------------------------------------

function PieceScene({ piece, onFrame, rotation = [0, 0, 0] }: { piece: import("#/lib/games/common").PieceSpec; onFrame: (f: SceneFrame) => void; rotation?: Vec3 }) {
	const cb = useCallback(settled(onFrame, pieceSize(piece), rotation), [piece]);
	return (
		<Assembly rotation={rotation} dropKey={piece.id} onSettled={cb}>
			<PieceMesh piece={piece} />
		</Assembly>
	);
}

export function CutScene({ q, onFrame }: ViewProps<CutIdQuestion | AngleQuestion, unknown>) {
	return <PieceScene piece={q.piece} onFrame={onFrame} />;
}

export function CutPanel({ q, answer, setAnswer, revealed }: ViewProps<CutIdQuestion, CutId | null>) {
	const { t } = useLocale();
	return (
		<OptionGrid<CutId>
			options={q.options}
			value={answer}
			onPick={setAnswer}
			revealed={revealed}
			correct={q.answer}
			label={(c) => t(cutById(c).names)}
		/>
	);
}

export function AnglePanel({ q, answer, setAnswer, revealed }: ViewProps<AngleQuestion, number>) {
	const s = scoreAngle(q.ringAngle, answer);
	return (
		<div className="space-y-2">
			<div className="flex items-end justify-between font-display">
				<span className="text-sm text-graphite">0° {m.angle_flat()}</span>
				<span className="text-4xl font-bold tabular-nums">{answer}°</span>
				<span className="text-sm text-graphite">{m.angle_quarter()} 90°</span>
			</div>
			<AngleSlider value={answer} onChange={setAnswer} disabled={revealed} label={m.angle_label()} />
			{revealed && (
				<p className="text-center font-display text-lg">
					{m.angle_truth({ angle: q.ringAngle })} · <span className={s > 0.7 ? "text-crayon-deep" : "text-ink"}>{Math.round(s * 100)}%</span>
				</p>
			)}
		</div>
	);
}

// ---------------------------------------------------------------------------
// Species
// ---------------------------------------------------------------------------

export function SpeciesScene({ q, onFrame }: ViewProps<SpeciesQuestion, string | null>) {
	return <PieceScene piece={q.piece} onFrame={onFrame} />;
}

export function SpeciesPanel({ q, answer, setAnswer, revealed }: ViewProps<SpeciesQuestion, string | null>) {
	const { t } = useLocale();
	return (
		<OptionGrid<string>
			options={q.options}
			value={answer}
			onPick={setAnswer}
			revealed={revealed}
			correct={q.answer}
			label={(id) => t(speciesById(id).names)}
			sub={revealed ? (id) => <i>{speciesById(id).latin}</i> : undefined}
		/>
	);
}

// ---------------------------------------------------------------------------
// Registry
// ---------------------------------------------------------------------------

export function initialAnswer(q: AnyQuestion): unknown {
	if (isTermQuestion(q)) return termInitial(q);
	if (isPlanQuestion(q)) return planInitial();
	if (isToolQuestion(q) || isMathQuestion(q)) return null;
	switch (q.kind) {
		case "direction":
			return { picks: {}, active: q.regions[0]?.id ?? null } satisfies DirAnswer;
		case "angle":
			return 45;
		case "species_key":
			return keyInitial();
		default:
			return null;
	}
}

export function canCheck(q: AnyQuestion, a: unknown) {
	if (isTermQuestion(q)) return termCanCheck(q, a);
	if (isPlanQuestion(q)) return planCanCheck(q, a as PlanAnswer);
	if (isToolQuestion(q)) return q.kind === "tool_game" ? !!(a as ToolGameAnswer | null)?.done : a != null;
	if (isMathQuestion(q)) return !!(a as ToolGameAnswer | null)?.done;
	if (q.kind === "direction") return q.regions.every((r) => (a as DirAnswer | null)?.picks?.[r.id]);
	if (q.kind === "angle") return true;
	if (q.kind === "species_key") return keyCanCheck(q, a as KeyAnswer | null);
	return a != null;
}

export function scoreOf(q: AnyQuestion, a: unknown): number {
	if (isTermQuestion(q)) return termScore(q, a);
	if (isPlanQuestion(q)) return planScore(q, a as PlanAnswer);
	if (isMathQuestion(q)) return (a as ToolGameAnswer | null)?.score ?? 0;
	if (isToolQuestion(q)) {
		if (q.kind === "tool_game") return (a as ToolGameAnswer | null)?.score ?? 0;
		return a === (q.kind === "tool_part" ? q.part : q.tool) ? 1 : 0;
	}
	switch (q.kind) {
		case "naming":
			return a === q.answer ? 1 : 0;
		case "direction":
			return scoreDirection(q, ((a as DirAnswer | null)?.picks ?? {}) as Record<string, SignedAxis>);
		case "cut_id":
			return a === q.answer ? 1 : 0;
		case "angle":
			return scoreAngle(q.ringAngle, a as number);
		case "saw_zone":
			return a === q.target ? 1 : 0;
		case "species":
			return a === q.answer ? 1 : 0;
		case "species_key":
			return keyScore(q, a as KeyAnswer | null);
	}
}

export function promptOf(q: AnyQuestion): string {
	if (isTermQuestion(q)) return termPrompt(q);
	if (isPlanQuestion(q)) return planPrompt(q, dataLang());
	if (isMathQuestion(q)) {
		const title = q.game === "layout" ? layoutPrompt(q as never) : mathGame(q)?.title;
		return title ? (title[dataLang()] ?? title.en) : q.game;
	}
	if (isToolQuestion(q)) return toolPrompt(q, (s) => (s ? (s[dataLang()] ?? s.en) : ""));
	switch (q.kind) {
		case "naming":
			return m.q_naming();
		case "direction":
			return m.q_direction();
		case "cut_id":
			return m.q_cut();
		case "angle":
			return m.q_angle();
		case "saw_zone":
			return q.target === "dosse"
				? m.q_zone_dosse()
				: q.target === "faux_quartier"
					? m.q_zone_faux_quartier()
					: q.target === "quartier"
						? m.q_zone_quartier()
						: m.q_zone_croute();
		case "species":
			return m.q_species();
		case "species_key":
			return m.q_key();
	}
}

/** A camera move the question asks the scene for (the key's "Look" button), or null. */
export function lookOf(q: AnyQuestion, a: unknown) {
	return !isToolQuestion(q) && !isPlanQuestion(q) && !isMathQuestion(q) && !isTermQuestion(q) && q.kind === "species_key"
		? ((a as KeyAnswer | null)?.look ?? null)
		: null;
}

export function QuestionScene(props: ViewProps<AnyQuestion, unknown>) {
	const { q } = props;
	if (isToolQuestion(q) || isPlanQuestion(q) || isMathQuestion(q) || isTermQuestion(q)) return null;
	// biome-ignore lint/suspicious/noExplicitAny: kind-based dispatch
	const p = props as any;
	switch (q.kind) {
		case "naming":
			return <NamingScene {...p} />;
		case "direction":
			return <DirectionScene {...p} />;
		case "cut_id":
		case "angle":
			return <CutScene {...p} />;
		case "species":
			return <SpeciesScene {...p} />;
		case "species_key":
			return <KeyScene {...p} />;
		case "saw_zone":
			return null;
	}
}

export function QuestionPanel(props: ViewProps<AnyQuestion, unknown>) {
	if (isTermQuestion(props.q))
		return <TermPanel q={props.q} answer={props.answer as string | null} setAnswer={props.setAnswer} revealed={props.revealed} />;
	if (isPlanQuestion(props.q))
		return <PlanPanel q={props.q} answer={props.answer as PlanAnswer} setAnswer={props.setAnswer} revealed={props.revealed} />;
	if (isMathQuestion(props.q)) return <MathPanel q={props.q} answer={props.answer as ToolGameAnswer | null} setAnswer={props.setAnswer as (a: ToolGameAnswer) => void} revealed={props.revealed} />;
	if (isToolQuestion(props.q)) return <ToolPanel q={props.q} answer={props.answer} setAnswer={props.setAnswer} revealed={props.revealed} />;
	// biome-ignore lint/suspicious/noExplicitAny: kind-based dispatch
	const p = props as any;
	switch (props.q.kind) {
		case "naming":
			return <NamingPanel {...p} />;
		case "direction":
			return <DirectionPanel {...p} />;
		case "cut_id":
			return <CutPanel {...p} />;
		case "angle":
			return <AnglePanel {...p} />;
		case "saw_zone":
			return <SawZonePanel {...p} />;
		case "species":
			return <SpeciesPanel {...p} />;
		case "species_key":
			return <KeyPanel {...p} />;
	}
}

/** The pick is made by tapping the sawn log; the panel shows it and the answer. */
function SawZonePanel({ q, answer, revealed }: ViewProps<SawZoneQuestion, string | null>) {
	const chip = (z: string, ok?: boolean) => (
		<span
			className={clsx(
				"inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 font-display font-semibold",
				ok === undefined ? "border-alloy" : ok ? "border-crayon bg-crayon/15" : "border-ink bg-ink/15",
			)}
		>
			<span className="size-3 rounded-full" style={{ background: ZONE_COLOR[z as keyof typeof ZONE_COLOR] }} />
			{zoneName(z)}
		</span>
	);
	return (
		<div className="flex flex-wrap items-center gap-2">
			<span className="text-sm text-graphite">{m.saw_zone_hint()}</span>
			{answer && chip(answer, revealed ? answer === q.target : undefined)}
			{revealed && answer !== q.target && chip(q.target, true)}
		</div>
	);
}

/**
 * Questions that draw their whole scene area themselves (drawings, sawn logs, tools);
 * null = use a PlayScene with QuestionScene.
 */
type BoardProps = {
	q: AnyQuestion;
	answer: unknown;
	setAnswer: (a: unknown) => void;
	revealed: boolean;
};

/** The 2D board for a question; its drawings keep their labels at a readable size. */
export function QuestionBoard(props: BoardProps) {
	const ref = useMinSvgText<HTMLDivElement>(12);
	return (
		<div ref={ref} className="h-full">
			<BoardFor {...props} />
		</div>
	);
}

function BoardFor({ q, answer, setAnswer, revealed }: BoardProps) {
	if (isTermQuestion(q)) return <TermBoard q={q} answer={answer as string | null} setAnswer={setAnswer} revealed={revealed} />;
	if (isPlanQuestion(q)) return <PlanBoard q={q} answer={answer as PlanAnswer} setAnswer={setAnswer} revealed={revealed} />;
	if (isToolQuestion(q)) return <ToolBoard q={q} answer={answer} setAnswer={setAnswer} revealed={revealed} />;
	if (isMathQuestion(q)) return <MathBoard q={q} answer={answer as ToolGameAnswer | null} setAnswer={setAnswer as (a: ToolGameAnswer) => void} revealed={revealed} />;
	if (q.kind === "saw_zone")
		return (
			<SawLogScene
				spec={{ kind: "saw_log", pattern: q.pattern, species: q.speciesId, stage: "apart", hideZones: !revealed }}
				t={{
					onTap: revealed ? undefined : (id) => setAnswer(id),
					result: answer ? { id: answer as string, ok: !revealed || answer === q.target } : null,
					reveal: revealed ? q.target : null,
				}}
			/>
		);
	return null;
}

export const hasBoard = (q: AnyQuestion) => isTermQuestion(q) || isPlanQuestion(q) || isToolQuestion(q) || isMathQuestion(q) || q.kind === "saw_zone";
