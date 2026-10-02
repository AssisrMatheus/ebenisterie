import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RotateCcw, X } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { type Item, LeftContext, makeQuestion, StepView } from "#/components/learn/LessonPlayer";
import { useTRPC } from "#/integrations/trpc/react";
import { useLocale } from "#/lib/i18n";
import { createRng, randomSeed } from "#/lib/rng";
import { type Drill, type Pick, reshuffle, variantId } from "#/lib/sandbox/catalog";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";

interface SandboxItem extends Item {
	pick: Pick;
	/** the item key (Review) or step index (Learn) it was made from: repeats are avoided on it */
	source: string;
}

/** Missed items come back with new values after this many others. */
const RETRY_AFTER = 3;

/**
 * An endless deck of the picked games: each card is drawn from another game than the last one
 * and generated fresh (new seed for Review questions, new order for Learn exercises).
 */
export function SandboxPlayer({ picks, onExit }: { picks: Pick[]; onExit: () => void }) {
	const { t } = useLocale();
	const trpc = useTRPC();
	const qc = useQueryClient();
	const record = useMutation(trpc.progress.record.mutationOptions());
	const [rng] = useState(() => createRng(randomSeed()));
	const counter = useRef(0);
	const last = useRef<string | null>(null);

	// each picked game comes up as often as the others, whatever its number of variants
	const drills = useMemo(() => [...new Set(picks.map((p) => p.drill))], [picks]);
	const draw = useCallback(
		(not?: Drill) => {
			const others = drills.filter((d) => d !== not);
			const d = rng.pick(others.length ? others : drills);
			return rng.pick(picks.filter((p) => p.drill === d));
		},
		[drills, picks, rng],
	);

	const make = useCallback(
		(pick: Pick, source?: string, retry?: boolean): SandboxItem => {
			const v = pick.variant;
			const key = String(counter.current++);
			const fresh = (pool: string[]) => {
				const others = pool.filter((s) => `${variantId(pick.drill, v)}:${s}` !== last.current);
				return rng.pick(others.length ? others : pool);
			};
			if (v.keys?.length) {
				const itemKey = source ?? fresh(v.keys);
				last.current = `${variantId(pick.drill, v)}:${itemKey}`;
				return { key, pick, source: itemKey, retry, step: { type: "quiz", itemKey }, question: makeQuestion(itemKey, randomSeed()) };
			}
			const steps = v.steps ?? [];
			const idx = source ?? fresh(steps.map((_, i) => String(i)));
			last.current = `${variantId(pick.drill, v)}:${idx}`;
			return { key, pick, source: idx, retry, step: reshuffle(steps[Number(idx)], rng) };
		},
		[rng],
	);

	const [item, setItem] = useState(() => make(draw()));
	const [retries, setRetries] = useState<{ pick: Pick; source: string; due: number }[]>([]);
	const [served, setServed] = useState(1);
	const [tally, setTally] = useState({ n: 0, ok: 0, run: 0 });
	const counted = useRef(new Set<string>());

	const answered = useCallback(
		(ok: boolean) => {
			if (counted.current.has(item.key)) return;
			counted.current.add(item.key);
			setTally((s) => ({ n: s.n + 1, ok: s.ok + (ok ? 1 : 0), run: ok ? s.run + 1 : 0 }));
			if (!ok && !item.retry) setRetries((r) => [...r, { pick: item.pick, source: item.source, due: served + RETRY_AFTER }]);
		},
		[item, served],
	);

	const next = useCallback(() => {
		play("page");
		const due = retries.find((r) => r.due <= served);
		if (due) {
			setRetries((r) => r.filter((x) => x !== due));
			setItem(make(due.pick, due.source, true));
		} else setItem(make(draw(item.pick.drill)));
		setServed((n) => n + 1);
	}, [retries, served, make, draw, item]);

	const recordAnswer = useCallback(
		async (input: Parameters<typeof record.mutateAsync>[0]) => {
			const res = await record.mutateAsync(input);
			qc.setQueryData(trpc.profile.get.queryKey(), res.profile);
		},
		[record, qc, trpc],
	);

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
				{/* the drill only: a variant can name the answer (« Dosse », « Face »…) */}
				<div className="min-w-0 flex-1 truncate font-display text-sm font-bold">{t(item.pick.drill.title)}</div>
				{item.retry && (
					<span className="flex shrink-0 items-center gap-1 font-display text-sm font-bold text-crayon-deep max-sm:hidden">
						<RotateCcw className="size-3" /> {m.sandbox_retry()}
					</span>
				)}
				{tally.run >= 3 && (
					<span className="shrink-0 rounded-md border-2 border-crayon bg-crayon px-2 py-0.5 font-display text-sm font-extrabold text-ink">
						{m.sandbox_in_a_row({ n: tally.run })}
					</span>
				)}
				<span className="shrink-0 rounded-md border-2 border-ink-edge bg-ink px-2.5 py-0.5 font-display text-sm font-extrabold tabular-nums text-sheet">
					{m.sandbox_score({ ok: tally.ok, n: tally.n })}
				</span>
			</div>
			<LeftContext.Provider value={3}>
				<StepView key={item.key} item={item} onAnswered={answered} onNext={next} record={recordAnswer} />
			</LeftContext.Provider>
		</div>
	);
}
