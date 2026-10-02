import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import clsx from "clsx";
import { Lightbulb, Share2, Sparkles, X } from "lucide-react";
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
	scoreOf,
} from "#/components/play/questions";
import { Button, Card, Meter, Pill } from "#/components/ui";
import { useTRPC } from "#/integrations/trpc/react";
import type { ModuleId } from "#/lib/games/common";
import { CUTS_ITEM_KEYS, generateCutsQuestion } from "#/lib/games/cuts";
import { GRAIN_ITEM_KEYS, generateGrainQuestion } from "#/lib/games/grain";
import { generateSpeciesQuestion, SPECIES_ITEM_KEYS } from "#/lib/games/species";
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

const moduleSchema = z.enum(["grain", "tools", "cuts", "species", "plans", "math", "terms", "daily"]);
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
	if (q.kind === "species") return "species";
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
	return generateSpeciesQuestion(rng, key, 4);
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
			module: module === "daily" ? "grain" : module,
			keys: module === "daily" ? [] : KEYS[module],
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
		const keys = focus ? Array.from({ length: SESSION_LENGTH }, () => focus) : pickKeys(rng, ordered, SESSION_LENGTH);
		return keys.map((k) => generate(module, rng, k));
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

	const tone = MODULE_TONE[module];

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
				<div className="pt-safe absolute inset-x-0 top-0 z-10 flex items-center gap-3 px-3 pt-2">
					<Link
						to="/"
						onClick={() => play("deselect")}
						className="grid size-10 shrink-0 place-items-center rounded-2xl bg-paper/90 shadow-chunky-sm"
						aria-label={m.quit()}
					>
						<X className="size-5" />
					</Link>
					<Meter value={(idx + (revealed ? 1 : 0)) / questions.length} tone={tone} label={m.progress()} />
					<ScoreHud total={total} mult={comboMult(combo)} pop={pop} target={questions.length * 150} />
					<Pill tone="paper" className="shrink-0 max-sm:hidden">
						🪵 {profile.data?.shavings ?? "…"}
					</Pill>
				</div>
				<div className="absolute inset-x-3 top-16 z-10 lg:top-16">
					<div className="mx-auto w-fit max-w-full animate-pop rounded-2xl bg-ink/80 px-4 py-2 text-center font-display text-lg font-semibold text-cream shadow-chunky backdrop-blur">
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
					>
						<QuestionScene q={q} answer={answer} setAnswer={setAnswer} revealed={revealed} onFrame={setFrame} />
					</PlayScene>
				)}
			</div>

			{/* Panel */}
			<div
				ref={checkRef}
				className={clsx(
					"pb-safe relative z-20 -mt-4 flex max-h-[58dvh] shrink-0 flex-col gap-3 overflow-y-auto overscroll-contain rounded-t-3xl lg:max-h-none border-t-2 border-sawdust bg-paper p-4 shadow-[0_-8px_24px_rgb(0_0_0/0.08)] lg:mt-0 lg:w-[420px] lg:rounded-none lg:border-l-2 lg:border-t-0",
				)}
			>
				<div className="flex items-center justify-between gap-2">
					<Pill tone={tone}>
						{moduleTitle(module)} · {idx + 1}/{questions.length}
					</Pill>
					<button
						type="button"
						onClick={() => void buyTip()}
						disabled={revealed || tipsShown >= tips.length}
						className={clsx(
							"flex items-center gap-1.5 rounded-2xl border-b-4 border-sun-dark bg-sun px-3 py-1.5 font-display text-sm font-semibold transition active:translate-y-[2px] disabled:opacity-40",
							tipError && "animate-shake bg-tomato text-white",
						)}
					>
						<Lightbulb className="size-4" />
						{tipError ? m.tip_broke() : m.tip_button({ cost: TIP_COST })}
					</button>
				</div>

				{tipsShown > 0 && (
					<div className="space-y-1.5">
						{tips.slice(0, tipsShown).map((tip, i) => (
							<div key={tip} className="flex animate-pop gap-2 rounded-2xl bg-sun/25 p-2.5 text-sm">
								<Sparkles className="mt-0.5 size-4 shrink-0 text-sun-dark" />
								<span>
									<b>{m.tip_n({ n: i + 1 })}</b> {tip}
								</span>
							</div>
						))}
					</div>
				)}

				<QuestionPanel q={q} answer={answer} setAnswer={setAnswer} revealed={revealed} onFrame={setFrame} />

				{revealed && grade && last ? (
					<div
						className={clsx(
							"animate-pop space-y-2 rounded-2xl p-3",
							grade.tone === "leaf" && "bg-leaf/15 text-leaf-dark",
							grade.tone === "sun" && "bg-sun/25 text-ink",
							grade.tone === "tomato" && "bg-tomato/10 text-tomato-dark",
						)}
					>
						<div className="flex items-center justify-between font-display text-xl font-bold">
							<span>{grade.label}</span>
							<span className="text-right text-base">
								+{last.xp} XP
								{last.tips > 0 && (
									<span className="block text-xs font-semibold opacity-80">{m.tip_penalty({ pct: Math.round(TIP_PENALTY * last.tips * 100) })}</span>
								)}
							</span>
						</div>
						<div className="text-sm text-ink">
							<Explanation q={q} t={t} />
						</div>
						<Button tone={grade.tone} size="lg" className="w-full" onClick={() => void next()} sound={null}>
							{idx + 1 < questions.length ? m.continue_btn() : m.finish_btn()}
						</Button>
					</div>
				) : (
					<Button
						tone="leaf"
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
		<div className="flex min-h-dvh items-center justify-center p-4">
			<Card className="w-full max-w-md animate-pop space-y-5 text-center">
				<div className="text-sm font-semibold uppercase tracking-widest text-ink-soft">{moduleTitle(module)}</div>
				<div className="flex justify-center gap-2 text-5xl">
					{[0, 1, 2].map((i) => (
						<span
							key={i}
							className={clsx("transition", i < s ? "animate-pop" : "opacity-20 grayscale")}
							style={{ animationDelay: `${i * 180}ms` }}
						>
							⭐
						</span>
					))}
				</div>
				<h1 className="font-display text-4xl font-bold">
					{avg >= 0.95 ? m.end_perfect() : avg >= 0.75 ? m.end_great() : avg >= 0.4 ? m.end_ok() : m.end_retry()}
				</h1>
				<div className="text-3xl tracking-widest">{grid}</div>
				<FinalScore total={total} target={target} bestCombo={bestCombo} module={module} />
				<div className="grid grid-cols-3 gap-2">
					<Card tone="leaf" className="!p-2">
						<div className="text-xs font-semibold opacity-90">{m.accuracy()}</div>
						<div className="font-display text-2xl font-bold">{Math.round(avg * 100)}%</div>
					</Card>
					<Card tone="sun" className="!p-2">
						<div className="text-xs font-semibold opacity-90">XP</div>
						<div className="font-display text-2xl font-bold">+{xp}</div>
					</Card>
					<Card tone="tomato" className="!p-2">
						<div className="text-xs font-semibold opacity-90">{m.streak()}</div>
						<div className="font-display text-2xl font-bold">
							🔥 {streak}
							{streakUp && <span className="ml-1 text-sm">↑</span>}
						</div>
					</Card>
				</div>
				<div className="flex flex-col gap-2">
					{module !== "daily" && (
						<Button tone="sky" size="lg" onClick={onReplay}>
							{m.replay()}
						</Button>
					)}
					<Button tone="paper" size="lg" onClick={() => void share()}>
						<Share2 className="size-5" /> {copied ? m.copied() : m.share()}
					</Button>
					<Button tone="ink" size="md" onClick={onHome}>
						{m.home()}
					</Button>
				</div>
			</Card>
		</div>
	);
}

function DailyAlreadyDone({ grid, score }: { grid: string; score: number }) {
	return (
		<div className="flex min-h-dvh items-center justify-center p-4">
			<Card className="w-full max-w-md space-y-4 text-center">
				<div className="text-5xl">📅</div>
				<h1 className="font-display text-3xl font-bold">{m.daily_done_title()}</h1>
				<p className="text-ink-soft">{m.daily_done_body()}</p>
				<div className="text-3xl tracking-widest">{grid}</div>
				<div className="font-display text-2xl font-bold">{score}%</div>
				<Link to="/" className="block">
					<Button tone="sky" size="lg" className="w-full">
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
					"rounded-full px-2 py-0.5 font-display text-sm font-bold tabular-nums shadow-chunky-sm transition",
					hot ? "animate-pulse bg-gradient-to-r from-tomato to-sun text-white" : mult > 1 ? "bg-sky text-white" : "bg-paper text-ink-soft",
				)}
				title="Mult"
			>
				{hot ? "🔥" : "×"}
				{mult.toFixed(1)}
			</span>
			<span
				className={clsx(
					"min-w-14 rounded-full bg-ink px-2.5 py-0.5 text-right font-display text-sm font-bold tabular-nums text-cream",
					shown >= target && "bg-leaf-dark",
				)}
			>
				{shown}
			</span>
			{pop && (
				<span
					key={pop.key}
					className="pointer-events-none absolute -bottom-7 right-0 animate-pop whitespace-nowrap rounded-lg bg-sun px-1.5 font-display text-xs font-bold text-ink shadow-chunky-sm"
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
			<div className={clsx("font-display text-5xl font-bold tabular-nums", reached ? "text-leaf-dark" : "text-ink")}>{shown}</div>
			<div className="text-sm font-semibold text-ink-soft">
				{reached ? m.target_reached({ target }) : m.target_missed({ target })} · {m.best_combo({ n: bestCombo })}
			</div>
			{record && total > 0 && <div className="animate-pop font-display text-lg font-bold text-tomato">🏆 {m.new_record()}</div>}
		</div>
	);
}
