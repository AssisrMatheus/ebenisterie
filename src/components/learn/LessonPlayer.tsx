// avoid-ai-design-ignore-file: I2 — emoji here are game content (module and lesson art, currencies, share grid, ◀ ▶ slider ends), not decoration
import { useMutation, useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import { RotateCcw, X } from "lucide-react";
import {
	createContext,
	Fragment,
	type ReactNode,
	useContext,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from "react";
import { Explanation } from "#/components/play/feedback";
import { PlayScene, type SceneFrame } from "#/components/play/PlayScene";
import {
	type AnyQuestion,
	canCheck,
	initialAnswer,
	promptOf,
	QuestionPanel,
	QuestionBoard,
	QuestionScene,
	hasBoard,
	lookOf,
	scoreOf,
} from "#/components/play/questions";
import { Button, KeyHint, Meter, markOf, PileEdges, Stars, Verdict } from "#/components/ui";
import { useTRPC } from "#/integrations/trpc/react";
import type { ModuleId } from "#/lib/games/common";
import { generateCutsQuestion } from "#/lib/games/cuts";
import { generateGrainQuestion } from "#/lib/games/grain";
import { generateSpeciesItem } from "#/lib/games/species";
import { generateToolQuestion } from "#/lib/games/tools";
import { generateMathQuestion } from "#/lib/math/questions";
import { generateTermQuestion } from "#/lib/terms/questions";
import { generatePlanQuestion } from "#/lib/games/plans";
import { burst, floatText } from "#/lib/fx";
import { type L10n, useLocale } from "#/lib/i18n";
import type { Lesson, Step } from "#/lib/learn/types";
import { gradeOf } from "#/lib/level";
import { createRng, hashString, randomSeed, today } from "#/lib/rng";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";
import { LessonScene, type TapLayer } from "./LessonScene";

/** Render **bold** and *italic* markers. */
export function rich(text: string): ReactNode {
	return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, i) =>
		part.startsWith("**") ? (
			<b key={i} className="font-bold text-ink underline decoration-crayon decoration-[3px] underline-offset-[3px]">
				{part.slice(2, -2)}
			</b>
		) : part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
			<i key={i}>{part.slice(1, -1)}</i>
		) : (
			<Fragment key={i}>{part}</Fragment>
		),
	);
}

/** One entry of the lesson queue (quiz steps expand into several). */
export interface Item {
	key: string;
	step: Step;
	question?: AnyQuestion;
	retry?: boolean;
}

function moduleOfKey(key: string): ModuleId {
	return key.startsWith("species")
		? "species"
		: key.startsWith("cuts")
			? "cuts"
			: key.startsWith("plans")
				? "plans"
				: key.startsWith("tools")
					? "tools"
					: key.startsWith("math")
						? "math"
						: key.startsWith("terms")
							? "terms"
							: "grain";
}

export function makeQuestion(key: string, seed: number): AnyQuestion {
	const rng = createRng(seed);
	const mod = moduleOfKey(key);
	if (mod === "grain") return generateGrainQuestion(rng, key);
	if (mod === "cuts") return generateCutsQuestion(rng, key);
	if (mod === "plans") return generatePlanQuestion(rng, key);
	if (mod === "tools") return generateToolQuestion(rng, key);
	if (mod === "math") return generateMathQuestion(rng, key);
	if (mod === "terms") return generateTermQuestion(rng, key);
	return generateSpeciesItem(rng, key, 4);
}

function buildQueue(lesson: Lesson, salt: number): Item[] {
	const out: Item[] = [];
	lesson.steps.forEach((s, i) => {
		if (s.type === "quiz") {
			for (let k = 0; k < (s.count ?? 1); k++) {
				out.push({
					key: `${i}.${k}`,
					step: s,
					question: makeQuestion(
						s.itemKey,
						hashString(`${lesson.id}-${i}-${k}`) + salt,
					),
				});
			}
		} else out.push({ key: String(i), step: s });
	});
	return out;
}

const isInteractive = (s: Step) => s.type !== "explain";

export function LessonPlayer({
	lesson,
	onExit,
}: {
	lesson: Lesson;
	onExit: () => void;
}) {
	const { t } = useLocale();
	const trpc = useTRPC();
	const qc = useQueryClient();
	const complete = useMutation(trpc.learn.complete.mutationOptions());
	const record = useMutation(trpc.progress.record.mutationOptions());
	const [salt] = useState(() => randomSeed() % 1000);
	const [queue, setQueue] = useState<Item[]>(() => buildQueue(lesson, salt));
	const [pos, setPos] = useState(0);
	const [firstTry, setFirstTry] = useState<Record<string, boolean>>({});
	const [done, setDone] = useState<null | {
		stars: number;
		xp: number;
		score: number;
	}>(null);
	const item = queue[pos];
	const totalInteractive = useMemo(
		() => buildQueue(lesson, 0).filter((i) => isInteractive(i.step)).length,
		[lesson],
	);

	/** Called by a step when the learner answered; ok=false re-queues it once at the end. */
	const answered = useCallback(
		(ok: boolean) => {
			if (!item) return;
			setFirstTry((f) => (item.key in f ? f : { ...f, [item.key]: ok }));
			if (!ok && !item.retry) {
				setQueue((q) => [
					...q,
					{
						...item,
						retry: true,
						question: item.question
							? makeQuestion(
									(item.step as { itemKey: string }).itemKey,
									randomSeed(),
								)
							: undefined,
					},
				]);
			}
		},
		[item],
	);

	const next = useCallback(async () => {
		play("page");
		if (pos + 1 < queue.length) {
			setPos(pos + 1);
			return;
		}
		const vals = Object.values(firstTry);
		const score = vals.length
			? vals.filter(Boolean).length / Math.max(totalInteractive, vals.length)
			: 1;
		const res = await complete.mutateAsync({
			lessonId: lesson.id,
			score,
			day: today(),
		});
		qc.setQueryData(trpc.profile.get.queryKey(), res.profile);
		void qc.invalidateQueries({ queryKey: trpc.learn.progress.queryKey() });
		setDone({ stars: res.stars, xp: res.xpGain, score });
		play(res.stars === 3 ? "perfect" : "level_complete");
		setTimeout(
			() => burst(window.innerWidth / 2, window.innerHeight / 3, 60),
			120,
		);
		if (res.streakUp) setTimeout(() => play("streak"), 900);
	}, [
		pos,
		queue.length,
		firstTry,
		totalInteractive,
		complete,
		lesson.id,
		qc,
		trpc,
	]);

	if (done) {
		return (
			<div className="flex min-h-dvh items-center justify-center bg-ground p-4">
				<div className="sheet w-full max-w-md animate-pop space-y-6 rounded-xl p-6 text-center">
					<div className="text-6xl">{lesson.icon}</div>
					<div className="space-y-2">
						<h1 className="font-display text-5xl font-extrabold leading-none tracking-[-0.035em]">{m.lesson_done()}</h1>
						<p className="text-lg text-graphite">{t(lesson.title)}</p>
					</div>
					<Stars n={done.stars} />
					<dl className="grid grid-cols-2 divide-x-[1.5px] divide-alloy border-y-[1.5px] border-alloy py-3">
						<div>
							<dt className="text-sm text-graphite">{m.accuracy()}</dt>
							<dd className="font-display text-4xl font-extrabold tabular-nums">{Math.round(done.score * 100)}%</dd>
						</div>
						<div>
							<dt className="text-sm text-graphite">XP</dt>
							<dd className="font-display text-4xl font-extrabold tabular-nums text-crayon-deep">+{done.xp}</dd>
						</div>
					</dl>
					<Button tone="crayon" size="lg" className="w-full" onClick={onExit} data-confirm>
						{m.continue_btn()}
					</Button>
				</div>
			</div>
		);
	}
	if (!item) return null;

	return (
		<div className="flex h-dvh flex-col">
			<div className="pt-safe z-10 flex items-center gap-3 px-3 pt-2 pb-2">
				<button
					type="button"
					onClick={() => {
						play("deselect");
						onExit();
					}}
					className="grid size-10 shrink-0 place-items-center rounded-lg border-2 border-b-4 border-alloy border-b-graphite/60 bg-sheet"
					aria-label={m.quit()}
				>
					<X className="size-5" />
				</button>
				<Meter value={pos / queue.length} tone="crayon" label={m.progress()} />
				{item.retry && (
					<span className="flex shrink-0 items-center gap-1 font-display text-sm font-bold text-crayon-deep">
						<RotateCcw className="size-3" /> {m.retry_badge()}
					</span>
				)}
			</div>
			<LeftContext.Provider value={queue.length - pos - 1}>
			<StepView
				key={`${item.key}-${pos}`}
				item={item}
				lesson={lesson}
				onAnswered={answered}
				onNext={next}
				record={record.mutateAsync}
			/>
			</LeftContext.Provider>
		</div>
	);
}

// ---------------------------------------------------------------------------

/** How many queue items are still under the current one (drawn as sheet edges). */
export const LeftContext = createContext(0);

function Shell({
	scene,
	children,
}: {
	scene?: ReactNode;
	children: ReactNode;
}) {
	const left = useContext(LeftContext);
	return (
		<div
			className={clsx(
				"flex min-h-0 flex-1 flex-col lg:flex-row",
				!scene && "items-center justify-center p-4",
			)}
		>
			{scene && (
				<div className="relative min-h-0 flex-1 lg:order-2">{scene}</div>
			)}
			<div
				className={clsx(
					"relative z-20 flex shrink-0 flex-col",
					scene ? "-mt-4 max-h-[60dvh] lg:order-1 lg:mt-0 lg:max-h-none lg:w-[460px]" : "w-full max-w-lg",
				)}
			>
				{scene ? <PileEdgesRight left={left} /> : <PileEdges left={left} />}
				<div
					className={clsx(
						"pb-safe relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain bg-sheet p-5 lg:p-7 lg:[&>:last-child]:mt-auto",
						scene
							? "rounded-t-xl border-t-[1.5px] border-alloy lg:rounded-none lg:rounded-r-xl lg:border-t-0 lg:border-r-[1.5px]"
							: "rounded-xl border-[1.5px] border-alloy",
					)}
				>
					{children}
				</div>
			</div>
		</div>
	);
}

/** The lesson panel sits on the left on wide screens, so its pile shows on the right. */
function PileEdgesRight({ left }: { left: number }) {
	return (
		<div className="contents lg:[&>span]:right-[calc(var(--off)*-1)] lg:[&>span]:left-auto">
			<PileEdges left={left} />
		</div>
	);
}

function Feedback({
	ok,
	text,
	onNext,
}: {
	ok: boolean;
	text: string;
	onNext: () => void;
}) {
	return (
		<Verdict kind={ok ? "right" : "wrong"} title={ok ? m.grade_good() : m.not_quite()} action={m.continue_btn()} onAction={onNext}>
			<p>{rich(text)}</p>
		</Verdict>
	);
}

export function StepView({
	item,
	onAnswered,
	onNext,
	record,
}: {
	item: Item;
	lesson?: Lesson;
	onAnswered: (ok: boolean) => void;
	onNext: () => void;
	record: (input: {
		module: ModuleId;
		itemKey: string;
		score: number;
		tipsUsed: number;
		durationMs: number;
		day: string;
	}) => Promise<unknown>;
}) {
	const { t } = useLocale();
	const s = item.step;

	// ---- explain ---------------------------------------------------------------
	if (s.type === "explain") {
		return (
			<Shell scene={s.scene && <LessonScene spec={s.scene} />}>
				<h2 className="font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.03em] text-balance">{t(s.title)}</h2>
				<p className="text-xl leading-relaxed">{rich(t(s.body))}</p>
				<Button
					tone="ink"
					size="lg"
					className="w-full"
					onClick={onNext}
					sound={null}
					data-confirm
				>
					{m.continue_btn()}
				</Button>
			</Shell>
		);
	}

	if (s.type === "tap")
		return <TapStep step={s} onAnswered={onAnswered} onNext={onNext} />;
	if (s.type === "choice" || s.type === "predict")
		return <ChoiceStep step={s} onAnswered={onAnswered} onNext={onNext} />;
	if (s.type === "match")
		return <MatchStep step={s} onAnswered={onAnswered} onNext={onNext} />;
	if (s.type === "quiz" && item.question)
		return (
			<QuizStep
				q={item.question}
				onAnswered={onAnswered}
				onNext={onNext}
				record={record}
			/>
		);
	void t;
	return null;
}

/** Tap targets that cover other regions (rings and rays run across the whole wood). */
const TAP_ALIASES: Record<string, string[]> = {
	rings: ["heartwood", "sapwood"],
	rays: ["heartwood", "sapwood"],
};

function TapStep({
	step,
	onAnswered,
	onNext,
}: {
	step: Extract<Step, { type: "tap" }>;
	onAnswered: (ok: boolean) => void;
	onNext: () => void;
}) {
	const { t } = useLocale();
	const [result, setResult] = useState<{ id: string; ok: boolean } | null>(
		null,
	);
	const tap: TapLayer = {
		onTap: result
			? undefined
			: (id) => {
					const ok =
						id === step.target || (TAP_ALIASES[step.target] ?? []).includes(id);
					setResult({ id: ok ? step.target : id, ok });
					play(ok ? "correct" : "wrong");
					onAnswered(ok);
				},
		result,
		reveal: result && !result.ok ? step.target : null,
		tapViews: ["face", "dessus", "cote_droit"].includes(step.target),
	};
	return (
		<Shell scene={<LessonScene spec={step.scene} tap={tap} />}>
			<div className="flex items-center gap-2">
				<span className="font-display text-sm font-bold text-graphite">
					👆 {m.tap_badge()}
				</span>
			</div>
			<h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-balance">
				{rich(t(step.prompt))}
			</h2>
			{result ? (
				<Feedback ok={result.ok} text={t(step.explain)} onNext={onNext} />
			) : (
				<p className="text-base text-graphite">{m.tap_hint()}</p>
			)}
		</Shell>
	);
}

function ChoiceStep({
	step,
	onAnswered,
	onNext,
}: {
	step: Extract<Step, { type: "choice" | "predict" }>;
	onAnswered: (ok: boolean) => void;
	onNext: () => void;
}) {
	const { t } = useLocale();
	const [picked, setPicked] = useState<number | null>(null);
	const scene =
		step.type === "predict"
			? picked === null
				? step.scene
				: step.reveal
			: step.scene;
	return (
		<Shell scene={scene && <LessonScene spec={scene} />}>
			{step.type === "predict" && (
				<span className="w-fit font-display text-sm font-bold text-graphite">
					🔮 {m.predict_badge()}
				</span>
			)}
			<h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-balance">
				{rich(t(step.prompt))}
			</h2>
			<div data-choices className="grid gap-2">
				{step.options.map((o, k) => {
					const isAnswer = k === step.answer;
					const done = picked !== null;
					return (
						<button
							key={t(o)}
							type="button"
							disabled={done}
							onClick={() => {
								setPicked(k);
								play(isAnswer ? "correct" : "wrong");
								onAnswered(isAnswer);
							}}
							className={clsx(
								"relative min-h-13 rounded-lg border-2 border-b-[5px] bg-sheet px-4 py-2.5 text-left font-display text-lg font-bold leading-tight transition active:translate-y-[2px] active:border-b-2 pointer-fine:pr-8",
								!done && "border-alloy border-b-graphite/50 hover:border-ink",
								done && isAnswer && "border-crayon bg-crayon/10 text-ink",
								done &&
									picked === k &&
									!isAnswer &&
									"animate-shake border-ink bg-ink/10 text-ink",
								done &&
									picked !== k &&
									!isAnswer &&
									"border-alloy opacity-50",
							)}
						>
							{rich(t(o))}
							{!done && <KeyHint n={k + 1} />}
						</button>
					);
				})}
			</div>
			{picked !== null && (
				<Feedback
					ok={picked === step.answer}
					text={t(step.explain)}
					onNext={onNext}
				/>
			)}
		</Shell>
	);
}

/** Pair numbers are their own identity; they are all engraved plates. */
const PAIR_COLORS = ["border-2 border-b-4 border-ink-edge bg-ink text-sheet"];

function MatchStep({
	step,
	onAnswered,
	onNext,
}: {
	step: Extract<Step, { type: "match" }>;
	onAnswered: (ok: boolean) => void;
	onNext: () => void;
}) {
	const { t } = useLocale();
	const markers = useMemo(() => step.pairs.map((p) => p.part), [step]);
	const labels = useMemo(
		() =>
			createRng(hashString(JSON.stringify(step.prompt))).shuffle(
				step.pairs.map((p, i) => ({ ...p, i })),
			),
		[step],
	);
	const [sel, setSel] = useState<number | null>(null);
	const [matched, setMatched] = useState<Record<string, boolean>>({});
	const [mistakes, setMistakes] = useState(0);
	const [shake, setShake] = useState<number | null>(null);
	const allDone = Object.keys(matched).length === step.pairs.length;
	useEffect(() => {
		if (allDone) {
			onAnswered(mistakes === 0);
			play("correct");
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [allDone]);
	const tryPair = (labelIdx: number, part: string) => {
		const ok = step.pairs[labelIdx].part === part;
		if (ok) {
			setMatched((mm) => ({ ...mm, [part]: true }));
			play("select");
		} else {
			setMistakes((x) => x + 1);
			setShake(labelIdx);
			play("wrong", { volume: 0.6 });
			setTimeout(() => setShake(null), 450);
		}
		setSel(null);
	};
	const tap: TapLayer = {
		markers,
		onTap: sel === null ? undefined : (id) => tryPair(sel, id),
		result: null,
	};
	return (
		<Shell scene={<LessonScene spec={step.scene} tap={tap} />}>
			<span className="w-fit font-display text-sm font-bold text-graphite">
				🔗 {m.match_badge()}
			</span>
			<h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-balance">{rich(t(step.prompt))}</h2>
			<div data-choices className="grid gap-2">
				{labels.map((l, k) => {
					const done = matched[l.part];
					return (
						<div
							key={l.part}
							className={clsx(
								"flex items-center gap-2",
								shake === l.i && "animate-shake",
							)}
						>
							<button
								type="button"
								disabled={done}
								onClick={() => {
									play("toggle");
									setSel(sel === l.i ? null : l.i);
								}}
								className={clsx(
									"relative flex-1 rounded-lg border-2 border-b-4 px-3 py-2 text-left font-semibold transition pointer-fine:pr-7",
									done
										? "border-crayon bg-crayon/10 text-ink"
										: sel === l.i
											? "border-crayon bg-crayon/10"
											: "border-alloy bg-sheet",
								)}
							>
								{t(l.label as L10n)}
								{sel === null && !done && <KeyHint n={k + 1} />}
							</button>
							{done && (
								<span className="font-display font-bold text-crayon-deep">
									#{markers.indexOf(l.part) + 1}
								</span>
							)}
						</div>
					);
				})}
			</div>
			{sel !== null && (
				<div data-choices className="flex flex-wrap items-center gap-2">
					<span className="text-sm text-graphite">{m.match_pick_number()}</span>
					{markers.map((p, i) => (
						<button
							key={p}
							type="button"
							disabled={matched[p]}
							onClick={() => tryPair(sel, p)}
							className={clsx(
								"grid size-10 place-items-center rounded-lg font-display text-lg font-extrabold disabled:opacity-30",
								PAIR_COLORS[i % PAIR_COLORS.length],
							)}
						>
							{i + 1}
						</button>
					))}
				</div>
			)}
			{allDone && (
				<Feedback
					ok={mistakes === 0}
					text={
						mistakes === 0 ? m.match_perfect() : m.match_done({ n: mistakes })
					}
					onNext={onNext}
				/>
			)}
		</Shell>
	);
}

function QuizStep({
	q,
	onAnswered,
	onNext,
	record,
}: {
	q: AnyQuestion;
	onAnswered: (ok: boolean) => void;
	onNext: () => void;
	record: (input: {
		module: ModuleId;
		itemKey: string;
		score: number;
		tipsUsed: number;
		durationMs: number;
		day: string;
	}) => Promise<unknown>;
}) {
	const { t } = useLocale();
	const [answer, setAnswer] = useState<unknown>(() => initialAnswer(q));
	const [revealed, setRevealed] = useState(false);
	const [frame, setFrame] = useState<SceneFrame | null>(null);
	const [score, setScore] = useState(0);
	const [started] = useState(() => Date.now());
	const check = () => {
		const sc = scoreOf(q, answer);
		setScore(sc);
		setRevealed(true);
		play(sc >= 0.999 ? "correct" : sc >= 0.5 ? "partial" : "wrong");
		onAnswered(sc >= 0.8);
		if (sc >= 0.999) {
			floatText("◯", window.innerWidth / 2, window.innerHeight / 2, "#ff6b1a");
		}
		void record({
			module: moduleOfKey(q.itemKey),
			itemKey: q.itemKey,
			score: sc,
			tipsUsed: 0,
			durationMs: Date.now() - started,
			day: today(),
		});
	};
	const grade = gradeOf(score);
	return (
		<Shell
			scene={
				<div className="relative h-full">
					<div className="absolute inset-x-3 top-3 z-10">
						<div className="plaque mx-auto w-fit max-w-full py-2.5 text-center font-display text-lg font-bold leading-snug tracking-tight md:text-xl">
							{promptOf(q)}
						</div>
					</div>
					{hasBoard(q) ? (
						<QuestionBoard q={q} answer={answer} setAnswer={setAnswer} revealed={revealed} />
					) : (
						<PlayScene
							className="h-full"
							frame={frame}
							hideNamedViews={q.kind === "naming"}
							resetKey={q.itemKey}
							initialView={q.kind === "angle" ? "bout" : "iso"}
							look={lookOf(q, answer)}
						>
							<QuestionScene
								q={q}
								answer={answer}
								setAnswer={setAnswer}
								revealed={revealed}
								onFrame={setFrame}
							/>
						</PlayScene>
					)}
				</div>
			}
		>
			<span className="w-fit font-display text-sm font-bold text-graphite">
				🎯 {m.quiz_badge()}
			</span>
			<QuestionPanel
				q={q}
				answer={answer}
				setAnswer={setAnswer}
				revealed={revealed}
				onFrame={setFrame}
			/>
			{revealed ? (
				<Verdict kind={markOf(grade.tone)} title={grade.label} action={m.continue_btn()} onAction={onNext}>
					<Explanation q={q} t={t} />
				</Verdict>
			) : (
				<Button
					tone="crayon"
					size="lg"
					className="w-full"
					disabled={!canCheck(q, answer)}
					onClick={check}
					sound={null}
					data-confirm
				>
					{m.check_btn()}
				</Button>
			)}
		</Shell>
	);
}
