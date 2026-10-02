// avoid-ai-design-ignore-file: I2 — emoji are the game's currencies (🔥 🪵), its share grid and lesson art
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import clsx from "clsx";
import { Lightbulb, Share2, X } from "lucide-react";
import { animate } from "animejs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { Explanation, tipsFor } from "#/components/play/feedback";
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
import { Button, Card, MarkRow, Meter, markOf, PileEdges, Stars, Verdict } from "#/components/ui";
import { useTRPC } from "#/integrations/trpc/react";
import type { ModuleId } from "#/lib/games/common";
import { CUTS_ITEM_KEYS, generateCutsQuestion } from "#/lib/games/cuts";
import { GRAIN_ITEM_KEYS, generateGrainQuestion } from "#/lib/games/grain";
import { generateSpeciesItem, KEY_ITEM_KEYS, SPECIES_ITEM_KEYS } from "#/lib/games/species";
import { generatePlanQuestion, PLANS_ITEM_KEYS } from "#/lib/games/plans";
import { isPlanQuestion } from "#/components/plans/planQuestions";
import { generateToolQuestion, isToolQuestion, TOOLS_ITEM_KEYS } from "#/lib/games/tools";
import { isMathQuestion } from "#/lib/math/problems";
import { generateMathQuestion, MATH_ITEM_KEYS } from "#/lib/math/questions";
import { generateTermQuestion, isTermQuestion, TERMS_ITEM_KEYS } from "#/lib/terms/questions";
import { burst, floatText } from "#/lib/fx";
import { useLocale } from "#/lib/i18n";
import { gradeOf } from "#/lib/level";
import { createRng, hashString, randomSeed, type Rng, today } from "#/lib/rng";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";

const moduleSchema = z.enum(["grain", "tools", "cuts", "species", "plans", "math", "terms", "daily", "key"]);
type PlayModule = z.infer<typeof moduleSchema>;

export const Route = createFileRoute("/play/$module")({
	validateSearch: z.object({ focus: z.string().optional() }),
	params: {
		parse: (p) => ({ module: moduleSchema.parse(p.module) }),
		stringify: (p) => ({ module: p.module }),
	},
	component: PlayPage,
});

const TIP_COST = 3;
const TIP_PENALTY = 0.2;
const SESSION_LENGTH = 8;
const DAILY_LENGTH = 6;
/** walks through the identification key are long: fewer per session */
const KEY_LENGTH = 5;

const KEYS: Record<ModuleId, string[]> = {
	grain: GRAIN_ITEM_KEYS,
	tools: TOOLS_ITEM_KEYS,
	math: MATH_ITEM_KEYS,
	terms: TERMS_ITEM_KEYS,
	cuts: CUTS_ITEM_KEYS,
	species: SPECIES_ITEM_KEYS,
	plans: PLANS_ITEM_KEYS,
};

function moduleOfQuestion(q: AnyQuestion): ModuleId {
	if (isPlanQuestion(q)) return "plans";
	if (isToolQuestion(q)) return "tools";
	if (isMathQuestion(q)) return "math";
	if (isTermQuestion(q)) return "terms";
	if (q.kind === "species" || q.kind === "species_key") return "species";
	if (q.kind === "cut_id" || q.kind === "angle" || q.kind === "saw_zone") return "cuts";
	return "grain";
}

function generate(module: ModuleId, rng: Rng, key?: string): AnyQuestion {
	if (module === "grain") return generateGrainQuestion(rng, key);
	if (module === "cuts") return generateCutsQuestion(rng, key);
	if (module === "plans") return generatePlanQuestion(rng, key);
	if (module === "tools") return generateToolQuestion(rng, key);
	if (module === "math") return generateMathQuestion(rng, key);
	if (module === "terms") return generateTermQuestion(rng, key);
	return generateSpeciesItem(rng, key, 4);
}

/** Choose item keys: mostly due/unseen ones (FSRS order), sprinkled with random picks. */
function pickKeys(rng: Rng, ordered: string[], n: number) {
	const out: string[] = [];
	const head = ordered.slice(0, Math.max(n, 6));
	for (let i = 0; i < n; i++) {
		const src = rng.chance(0.7) ? head : ordered;
		let k = rng.pick(src);
		if (out.length && k === out[out.length - 1]) k = rng.pick(ordered);
		out.push(k);
	}
	return out;
}

export const MODULE_TONE: Record<PlayModule, "sky" | "sun" | "leaf" | "tomato" | "grape" | "teal" | "rose"> = {
	grain: "sky",
	tools: "tomato",
	math: "teal",
	terms: "rose",
	plans: "grape",
	cuts: "sun",
	species: "leaf",
	daily: "tomato",
	key: "leaf",
};

export function moduleTitle(mod: PlayModule) {
	return mod === "grain"
		? m.module_grain()
		: mod === "tools"
			? m.module_tools()
			: mod === "math"
				? m.module_math()
				: mod === "terms"
					? m.module_terms()
				: mod === "cuts"
			? m.module_cuts()
			: mod === "species"
				? m.module_species()
				: mod === "plans"
					? m.module_plans()
					: mod === "key"
						? m.module_key()
						: m.module_daily();
}

interface Result {
	itemKey: string;
	module: ModuleId;
	score: number;
	tips: number;
}

function PlayPage() {
	const { module } = Route.useParams();
	const { focus } = Route.useSearch();
	const trpc = useTRPC();
	const day = today();

	const queueQueries = useQuery({
		...trpc.progress.queue.queryOptions({
			module: module === "daily" ? "grain" : module === "key" ? "species" : module,
			keys: module === "daily" ? [] : module === "key" ? KEY_ITEM_KEYS : KEYS[module],
		}),
		enabled: module !== "daily",
		staleTime: Number.POSITIVE_INFINITY,
	});
	const dailyDone = useQuery({ ...trpc.daily.get.queryOptions({ day }), enabled: module === "daily" });
	const [sessionSeed, setSessionSeed] = useState(() => randomSeed());

	const questions = useMemo<AnyQuestion[] | null>(() => {
		if (module === "daily") {
			const rng = createRng(hashString(`daily-${day}`));
			const mods: ModuleId[] = ["grain", "cuts", "species", "plans", "grain", "species"];
			return rng.shuffle(mods).slice(0, DAILY_LENGTH).map((mod) => generate(mod, rng));
		}
		if (!queueQueries.data) return null;
		const rng = createRng(sessionSeed);
		const ordered = queueQueries.data.map((x) => x.key);
		const n = module === "key" ? KEY_LENGTH : SESSION_LENGTH;
		const keys = focus ? Array.from({ length: n }, () => focus) : pickKeys(rng, ordered, n);
		return keys.map((k) => generate(module === "key" ? "species" : module, rng, k));
	}, [module, queueQueries.data, sessionSeed, focus, day]);

	if (module === "daily" && dailyDone.data) {
		return <DailyAlreadyDone grid={dailyDone.data.grid} score={dailyDone.data.score} />;
	}
	if (!questions) return <Loading />;
	return (
		<Session
			key={sessionSeed}
			module={module}
			questions={questions}
			onReplay={() => {
				setSessionSeed(randomSeed());
				void queueQueries.refetch();
			}}
		/>
	);
}

function Loading() {
	return (
		<div className="grid h-dvh place-items-center">
			<div className="animate-float text-6xl">🪵</div>
		</div>
	);
}

function Session({
	module,
	questions,
	onReplay,
}: {
	module: PlayModule;
	questions: AnyQuestion[];
	onReplay: () => void;
}) {
	const trpc = useTRPC();
	const qc = useQueryClient();
	const { t } = useLocale();
	const navigate = useNavigate();
	const profile = useQuery(trpc.profile.get.queryOptions());
	const record = useMutation(trpc.progress.record.mutationOptions());
	const spend = useMutation(trpc.profile.spend.mutationOptions());
	const submitDaily = useMutation(trpc.daily.submit.mutationOptions());

	const [idx, setIdx] = useState(0);
	const q = questions[idx];
	// the answer is tied to its question: after a question change, a stale answer from the
	// previous one (other shape) can never be read, not even for one render
	const [answerState, setAnswerState] = useState<{ q: AnyQuestion; value: unknown }>(() => ({ q, value: initialAnswer(q) }));
	const answer = answerState.q === q ? answerState.value : initialAnswer(q);
	const setAnswer = useCallback((value: unknown) => setAnswerState({ q, value }), [q]);
	const [revealed, setRevealed] = useState(false);
	const [tipsShown, setTipsShown] = useState(0);
	const [frame, setFrame] = useState<SceneFrame | null>(null);
	const [results, setResults] = useState<Result[]>([]);
	const [last, setLast] = useState<{ score: number; raw: number; xp: number; tips: number } | null>(null);
	const [xpTotal, setXpTotal] = useState(0);
	// Balatro-style scoring: points × combo multiplier, rolling counter
	const [combo, setCombo] = useState(0);
	const [bestCombo, setBestCombo] = useState(0);
	const [total, setTotal] = useState(0);
	const [pop, setPop] = useState<{ pts: number; mult: number; key: number } | null>(null);
	const [streakUp, setStreakUp] = useState(false);
	const [done, setDone] = useState(false);
	const [tipError, setTipError] = useState(false);
	const started = useRef(Date.now());
	const checkRef = useRef<HTMLDivElement>(null);

	const tips = useMemo(() => tipsFor(q, t), [q, t]);

	useEffect(() => {
		setRevealed(false);
		setTipsShown(0);
		setFrame(null);
		started.current = Date.now();
	}, [q]);

	const buyTip = useCallback(async () => {
		if (tipsShown >= tips.length || revealed) return;
		try {
			const p = await spend.mutateAsync({ amount: TIP_COST });
			qc.setQueryData(trpc.profile.get.queryKey(), p);
			play("tip");
			setTipsShown((n) => n + 1);
		} catch {
			play("error_buzz");
			setTipError(true);
			setTimeout(() => setTipError(false), 1800);
		}
	}, [tipsShown, tips.length, revealed, spend, qc, trpc]);

	const check = useCallback(async () => {
		if (revealed || !canCheck(q, answer)) return;
		const raw = scoreOf(q, answer);
		const score = Math.max(0, raw * (1 - TIP_PENALTY * tipsShown));
		setRevealed(true);
		play(raw >= 0.999 ? "correct" : raw >= 0.5 ? "partial" : "wrong");
		const rect = checkRef.current?.getBoundingClientRect();
		if (raw >= 0.999 && rect) burst(rect.left + rect.width / 2, rect.top, 22);
		const mod = moduleOfQuestion(q);
		const res = await record.mutateAsync({
			module: mod,
			itemKey: q.itemKey,
			score,
			tipsUsed: tipsShown,
			durationMs: Date.now() - started.current,
			day: today(),
			daily: module === "daily" ? today() : undefined,
		});
		qc.setQueryData(trpc.profile.get.queryKey(), res.profile);
		setLast({ score, raw, xp: res.xpGain, tips: tipsShown });
		setXpTotal((x) => x + res.xpGain);
		if (res.streakUp) setStreakUp(true);
		if (res.xpGain > 0 && rect) {
			setTimeout(() => {
				play("coin", { volume: 0.7 });
				floatText(`+${res.xpGain} XP`, rect.left + rect.width / 2, rect.top - 10);
			}, 350);
		}
		setResults((r) => [...r, { itemKey: q.itemKey, module: mod, score, tips: tipsShown }]);
		const nextCombo = raw >= 0.8 ? combo + 1 : 0;
		const mult = comboMult(nextCombo);
		const pts = Math.round(100 * score);
		setCombo(nextCombo);
		setBestCombo((b) => Math.max(b, nextCombo));
		if (pts > 0) {
			setPop({ pts, mult, key: Date.now() });
			// rising pitch with the combo
			setTimeout(() => play("coin", { volume: 0.6, rate: 1 + Math.min(nextCombo, 8) * 0.07 }), 250);
		}
		setTotal((tt) => tt + Math.round(pts * mult));
	}, [revealed, q, answer, tipsShown, record, module, qc, trpc, combo]);

	const next = useCallback(async () => {
		play("page");
		if (idx + 1 < questions.length) {
			setIdx(idx + 1);
			setLast(null);
			return;
		}
		setDone(true);
		const avg = results.reduce((s, r) => s + r.score, 0) / Math.max(1, results.length);
		play(avg >= 0.9 ? "perfect" : "level_complete");
		setTimeout(() => burst(window.innerWidth / 2, window.innerHeight / 3, 60), 150);
		if (streakUp) setTimeout(() => play("streak"), 900);
		if (module === "daily") {
			const grid = results.map((r) => gradeOf(r.score).emoji).join("");
			await submitDaily.mutateAsync({ day: today(), grid, score: Math.round(avg * 100) });
		}
		void qc.invalidateQueries({ queryKey: trpc.progress.queue.queryKey() });
		void qc.invalidateQueries({ queryKey: trpc.progress.stats.queryKey() });
	}, [idx, questions.length, results, streakUp, module, submitDaily, qc, trpc]);

	// keyboard: Enter = check / continue
	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key !== "Enter") return;
			if (done) return;
			if (revealed) void next();
			else void check();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [revealed, check, next, done]);

	if (done) {
		return (
			<SessionEnd
				module={module}
				results={results}
				xp={xpTotal}
				streakUp={streakUp}
				total={total}
				bestCombo={bestCombo}
				target={questions.length * 150}
				streak={profile.data?.streak ?? 0}
				onReplay={onReplay}
				onHome={() => navigate({ to: "/" })}
			/>
		);
	}

	const grade = last ? gradeOf(last.raw) : null;

	return (
		<div className="flex h-dvh flex-col lg:flex-row">
			{/* 3D */}
			<div className="relative min-h-0 flex-1">
				<div className="pt-safe absolute inset-x-0 top-0 z-10 flex items-center gap-3 px-3 pt-2 lg:pr-9">
					<Link
						to="/"
						onClick={() => play("deselect")}
						className="grid size-10 shrink-0 place-items-center rounded-lg border-2 border-b-4 border-alloy border-b-graphite/60 bg-sheet"
						aria-label={m.quit()}
					>
						<X className="size-5" />
					</Link>
					<Meter value={(idx + (revealed ? 1 : 0)) / questions.length} label={m.progress()} />
					<ScoreHud total={total} mult={comboMult(combo)} pop={pop} target={questions.length * 150} />
					<span className="shrink-0 font-display text-base font-extrabold tabular-nums max-sm:hidden">
						🪵 {profile.data?.shavings ?? "…"}
					</span>
				</div>
				<div className="absolute inset-x-3 top-16 z-10 lg:top-16">
					<div className="plaque mx-auto w-fit max-w-full animate-pop py-2.5 text-center font-display text-lg font-bold leading-snug tracking-tight md:text-xl">
						{promptOf(q)}
					</div>
				</div>
				{hasBoard(q) ? (
					<QuestionBoard key={idx} q={q} answer={answer} setAnswer={setAnswer} revealed={revealed} />
				) : (
					<PlayScene
						className="h-full"
						frame={frame}
						hideNamedViews={q.kind === "naming"}
						resetKey={idx}
						initialView={q.kind === "angle" ? "bout" : "iso"}
						look={lookOf(q, answer)}
					>
						<QuestionScene q={q} answer={answer} setAnswer={setAnswer} revealed={revealed} onFrame={setFrame} />
					</PlayScene>
				)}
			</div>

			{/* Panel: the top sheet of the deck */}
			<div className="relative z-20 -mt-4 flex max-h-[58dvh] shrink-0 flex-col lg:mt-0 lg:max-h-none lg:w-[440px]">
				<PileEdges left={questions.length - idx - 1} />
			<div
				ref={checkRef}
				className="pb-safe relative flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain rounded-t-xl border-t-[1.5px] border-alloy bg-sheet p-4 lg:rounded-none lg:rounded-l-xl lg:border-t-0 lg:border-l-[1.5px] lg:p-5"
			>
				<div className="flex items-center justify-between gap-2">
					<div className="font-display text-base font-bold">
						{moduleTitle(module)}{" "}
						<span className="tabular-nums text-graphite">
							{idx + 1}/{questions.length}
						</span>
					</div>
					<button
						type="button"
						onClick={() => void buyTip()}
						disabled={revealed || tipsShown >= tips.length}
						className={clsx(
							"flex items-center gap-1.5 rounded-lg border-2 border-b-4 border-alloy border-b-graphite/60 bg-sheet px-3 py-1.5 font-display text-sm font-bold transition active:translate-y-[2px] active:border-b-2 disabled:opacity-40",
							tipError && "animate-shake border-ink-edge bg-ink text-sheet",
						)}
					>
						<Lightbulb className="size-4" />
						{tipError ? m.tip_broke() : m.tip_button({ cost: TIP_COST })}
					</button>
				</div>

				{tipsShown > 0 && (
					<div className="space-y-1.5">
						{tips.slice(0, tipsShown).map((tip, i) => (
							<div key={tip} className="flex animate-pop gap-2 rounded-lg border-l-4 border-crayon bg-ground p-2.5 text-base leading-snug">
								<Lightbulb className="mt-1 size-4 shrink-0 text-crayon-deep" />
								<span>
									<b>{m.tip_n({ n: i + 1 })}</b> {tip}
								</span>
							</div>
						))}
					</div>
				)}

				<QuestionPanel q={q} answer={answer} setAnswer={setAnswer} revealed={revealed} onFrame={setFrame} />

				{revealed && grade && last ? (
					<Verdict
						kind={markOf(grade.tone)}
						title={grade.label}
						aside={
							<>
								+{last.xp} XP
								{last.tips > 0 && (
									<span className="block font-sans text-xs font-semibold text-graphite">
										{m.tip_penalty({ pct: Math.round(TIP_PENALTY * last.tips * 100) })}
									</span>
								)}
							</>
						}
						action={idx + 1 < questions.length ? m.continue_btn() : m.finish_btn()}
						onAction={() => void next()}
					>
						<Explanation q={q} t={t} />
					</Verdict>
				) : (
					<Button
						tone="crayon"
						size="lg"
						className="w-full"
						disabled={!canCheck(q, answer) || record.isPending}
						onClick={() => void check()}
						sound={null}
					>
						{m.check_btn()}
					</Button>
				)}
			</div>
			</div>
		</div>
	);
}

function stars(avg: number) {
	return avg >= 0.95 ? 3 : avg >= 0.75 ? 2 : avg >= 0.4 ? 1 : 0;
}

function SessionEnd({
	module,
	results,
	xp,
	total,
	bestCombo,
	target,
	streak,
	streakUp,
	onReplay,
	onHome,
}: {
	module: PlayModule;
	results: Result[];
	xp: number;
	total: number;
	bestCombo: number;
	target: number;
	streak: number;
	streakUp: boolean;
	onReplay: () => void;
	onHome: () => void;
}) {
	const avg = results.reduce((s, r) => s + r.score, 0) / Math.max(1, results.length);
	const s = stars(avg);
	const grid = results.map((r) => gradeOf(r.score).emoji).join("");
	const [copied, setCopied] = useState(false);
	const share = async () => {
		const text = `${m.app_name()} — ${moduleTitle(module)} ${today()}\n${grid} ${Math.round(avg * 100)}%`;
		try {
			if (navigator.share) await navigator.share({ text });
			else {
				await navigator.clipboard.writeText(text);
				setCopied(true);
			}
		} catch {
			/* cancelled */
		}
	};
	return (
		<div className="flex min-h-dvh items-center justify-center bg-ground p-4">
			<div className="sheet w-full max-w-md animate-pop space-y-6 rounded-xl p-6 text-center">
				<div className="plaque mx-auto -mt-10 w-fit py-1.5 font-display text-base font-bold">{moduleTitle(module)}</div>
				<Stars n={s} />
				<h1 className="font-display text-4xl font-extrabold leading-none tracking-tight">
					{avg >= 0.95 ? m.end_perfect() : avg >= 0.75 ? m.end_great() : avg >= 0.4 ? m.end_ok() : m.end_retry()}
				</h1>
				<MarkRow kinds={results.map((r) => markOf(gradeOf(r.score).tone))} />
				<FinalScore total={total} target={target} bestCombo={bestCombo} module={module} />
				<dl className="grid grid-cols-3 divide-x-[1.5px] divide-alloy border-y-[1.5px] border-alloy py-3">
					<div>
						<dt className="text-sm text-graphite">{m.accuracy()}</dt>
						<dd className="font-display text-3xl font-extrabold tabular-nums">{Math.round(avg * 100)}%</dd>
					</div>
					<div>
						<dt className="text-sm text-graphite">XP</dt>
						<dd className="font-display text-3xl font-extrabold tabular-nums">+{xp}</dd>
					</div>
					<div>
						<dt className="text-sm text-graphite">{m.streak()}</dt>
						<dd className={clsx("font-display text-3xl font-extrabold tabular-nums", streakUp && "text-crayon-deep")}>
							🔥{streak}
						</dd>
					</div>
				</dl>
				<div className="flex flex-col gap-2">
					{module !== "daily" && (
						<Button tone="crayon" size="lg" onClick={onReplay}>
							{m.replay()}
						</Button>
					)}
					<div className="grid grid-cols-2 gap-2">
						<Button tone="sheet" onClick={() => void share()}>
							<Share2 className="size-5" /> {copied ? m.copied() : m.share()}
						</Button>
						<Button tone="ink" onClick={onHome}>
							{m.home()}
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}

function DailyAlreadyDone({ grid, score }: { grid: string; score: number }) {
	return (
		<div className="flex min-h-dvh items-center justify-center p-4">
			<Card className="w-full max-w-md space-y-4 p-6 text-center">
				<div className="text-5xl">📅</div>
				<h1 className="font-display text-4xl font-extrabold leading-none tracking-tight">{m.daily_done_title()}</h1>
				<p className="text-graphite">{m.daily_done_body()}</p>
				<div className="text-3xl tracking-widest">{grid}</div>
				<div className="font-display text-5xl font-extrabold tabular-nums">{score}%</div>
				<Link to="/" className="block">
					<Button tone="ink" size="lg" className="w-full">
						{m.home()}
					</Button>
				</Link>
			</Card>
		</div>
	);
}

// ---------------------------------------------------------------------------
// Balatro-style juice: points × mult, rolling counters, fire at high mult
// ---------------------------------------------------------------------------

export function comboMult(combo: number) {
	return Math.min(5, 1 + 0.5 * combo);
}

function useRolling(value: number, duration = 700) {
	const [shown, setShown] = useState(value);
	const obj = useRef({ v: value });
	useEffect(() => {
		const a = animate(obj.current, {
			v: value,
			duration,
			ease: "outExpo",
			onUpdate: () => setShown(Math.round(obj.current.v)),
		});
		return () => {
			a.pause();
		};
	}, [value, duration]);
	return shown;
}

function ScoreHud({
	total,
	mult,
	pop,
	target,
}: {
	total: number;
	mult: number;
	pop: { pts: number; mult: number; key: number } | null;
	target: number;
}) {
	const shown = useRolling(total);
	const hot = mult >= 3;
	return (
		<div className="relative flex shrink-0 items-center gap-1.5">
			<span
				className={clsx(
					"rounded-md border-2 px-2 py-0.5 font-display text-sm font-extrabold tabular-nums transition",
					hot ? "animate-pulse border-ink bg-crayon text-ink" : mult > 1 ? "border-crayon bg-crayon text-ink" : "border-alloy bg-sheet text-graphite",
				)}
				title="Mult"
			>
				{hot ? "🔥" : "×"}
				{mult.toFixed(1)}
			</span>
			<span
				className={clsx(
					"min-w-16 rounded-md border-2 border-ink-edge bg-ink px-2.5 py-0.5 text-right font-display text-sm font-extrabold tabular-nums text-sheet",
					shown >= target && "text-crayon",
				)}
			>
				{shown}
			</span>
			{pop && (
				<span
					key={pop.key}
					className="pointer-events-none absolute -bottom-7 right-0 animate-pop whitespace-nowrap rounded-md bg-crayon px-1.5 font-display text-xs font-extrabold text-ink"
				>
					{pop.pts} × {pop.mult.toFixed(1)} = {Math.round(pop.pts * pop.mult)}
				</span>
			)}
		</div>
	);
}

function FinalScore({ total, target, bestCombo, module }: { total: number; target: number; bestCombo: number; module: string }) {
	const shown = useRolling(total, 1600);
	const key = `ebeniste-best-${module}`;
	const [best] = useState(() => Number(localStorage.getItem(key) ?? 0));
	const record = total > best;
	useEffect(() => {
		if (record) localStorage.setItem(key, String(total));
	}, [record, key, total]);
	const reached = total >= target;
	return (
		<div className="space-y-1">
			<div className={clsx("font-display text-7xl font-extrabold leading-none tracking-[-0.04em] tabular-nums", reached ? "text-crayon-deep" : "text-ink")}>{shown}</div>
			<div className="text-sm font-semibold text-graphite">
				{reached ? m.target_reached({ target }) : m.target_missed({ target })}. {m.best_combo({ n: bestCombo })}
			</div>
			{record && total > 0 && <div className="animate-pop font-display text-lg font-bold text-ink">🏆 {m.new_record()}</div>}
		</div>
	);
}
