/**
 * "Walk the key": the sample sits in the 3D scene and the panel asks the couplets of the
 * identification key one at a time. A right answer moves you down the key; a wrong one is
 * corrected on the spot (with what to look at) and the walk goes on along the right branch,
 * so you always end on the name. Score = couplets answered right the first time.
 */
import clsx from "clsx";
import { Eye, ScanSearch } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type * as THREE from "three";
import { framesForBox, type SceneFrame } from "#/components/play/PlayScene";
import { Assembly, PieceMesh } from "#/components/three/Pieces";
import { Button, CrayonMark, KeyHint } from "#/components/ui";
import { plainKey } from "#/lib/hotkeys";
import { type KeyStep, keyPath, leavesUnder } from "#/data/species-key";
import { pieceSize, speciesById } from "#/lib/games/common";
import type { SpeciesKeyQuestion } from "#/lib/games/species";
import type { ViewName } from "#/lib/learn/types";
import { burst } from "#/lib/fx";
import { useLocale } from "#/lib/i18n";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";
import { KeyMap } from "./KeyMap";

export interface KeyAnswer {
	/** first answer given to each couplet of the path, in order */
	picks: boolean[];
	/** a wrong pick on the current couplet, shown with its correction until "Continue" */
	miss: boolean | null;
	/** isolate the current couplet's feature on the sample */
	focus: boolean;
	/** camera request for the scene (n changes on every request) */
	look: { view: ViewName; loupe: boolean; n: number } | null;
}

export const keyInitial = (): KeyAnswer => ({
	picks: [],
	miss: null,
	focus: false,
	look: null,
});

const pathCache = new Map<string, KeyStep[]>();
function pathOf(q: SpeciesKeyQuestion) {
	let p = pathCache.get(q.answer);
	if (!p) {
		p = keyPath(q.answer);
		pathCache.set(q.answer, p);
	}
	return p;
}

export const keyCanCheck = (q: SpeciesKeyQuestion, a: KeyAnswer | null) =>
	!!a && a.picks.length >= pathOf(q).length;

export function keyRight(q: SpeciesKeyQuestion, a: KeyAnswer | null) {
	const path = pathOf(q);
	return path.filter((s, i) => a?.picks[i] === s.answer).length;
}

export const keyScore = (q: SpeciesKeyQuestion, a: KeyAnswer | null) =>
	keyRight(q, a) / pathOf(q).length;

export const keyLength = (q: SpeciesKeyQuestion) => pathOf(q).length;

// ---------------------------------------------------------------------------

export function KeyScene({
	q,
	answer,
	onFrame,
}: {
	q: SpeciesKeyQuestion;
	answer: KeyAnswer | null;
	onFrame: (f: SceneFrame) => void;
}) {
	const step = pathOf(q)[answer?.picks.length ?? 0];
	const focus = answer?.focus && step ? step.couplet.focus : null;
	const cb = useCallback(
		(box: THREE.Box3) =>
			onFrame(framesForBox(pieceSize(q.piece), [0, 0, 0], box)),
		[q, onFrame],
	);
	return (
		<Assembly rotation={[0, 0, 0]} dropKey={q.piece.id} onSettled={cb}>
			<PieceMesh piece={q.piece} focus={focus} />
		</Assembly>
	);
}

function viewLabel(v: ViewName) {
	return v === "face"
		? m.surface_face()
		: v === "chant"
			? m.surface_chant()
			: v === "bout"
				? m.surface_bout()
				: "3D";
}

/** A small stack of index cards: how many species a branch still holds. */
function Stack({ n, className }: { n: number; className?: string }) {
	return (
		<span aria-hidden className={clsx("flex flex-wrap gap-[3px]", className)}>
			{Array.from({ length: n }, (_, i) => (
				<span
					key={i}
					className="h-2.5 w-1.5 rounded-[1.5px] bg-current opacity-70"
				/>
			))}
		</span>
	);
}

export function KeyPanel({
	q,
	answer,
	setAnswer,
	revealed,
}: {
	q: SpeciesKeyQuestion;
	answer: KeyAnswer | null;
	setAnswer: (a: KeyAnswer) => void;
	revealed: boolean;
}) {
	const { t } = useLocale();
	const a = answer ?? keyInitial();
	const path = pathOf(q);
	const i = a.picks.length;
	const step = path[i];
	const done = !step;
	const c = step?.couplet;
	// a right pick is circled for a moment before the next couplet comes in
	const [flash, setFlash] = useState<boolean | null>(null);
	const plaque = useRef<HTMLDivElement>(null);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	useEffect(() => () => clearTimeout(timer.current), []);

	const wasDone = useRef(done);
	useEffect(() => {
		if (done && !wasDone.current) {
			play("wood_knock");
			const r = plaque.current?.getBoundingClientRect();
			if (r)
				setTimeout(
					() => burst(r.left + r.width / 2, r.top + r.height / 2, 18),
					120,
				);
		}
		wasDone.current = done;
	}, [done]);

	// Y / N (and O / S for oui / sim) answer, as do 1 / 2; Space or Enter goes on after a correction
	const keys = useRef<(e: KeyboardEvent) => void>(() => {});
	keys.current = (e) => {
		if (!plainKey(e)) return;
		const k = e.key.toLowerCase();
		if (k !== "y" && k !== "o" && k !== "s" && k !== "n") return;
		e.preventDefault();
		pick(k !== "n");
	};
	useEffect(() => {
		const on = (e: KeyboardEvent) => keys.current(e);
		window.addEventListener("keydown", on, true);
		return () => window.removeEventListener("keydown", on, true);
	}, []);

	// once the name is reached (and again at the verdict), bring the buttons below into view
	const root = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (!done) return;
		const box = root.current?.closest(".overflow-y-auto");
		const id = setTimeout(
			() => box?.scrollTo({ top: box.scrollHeight, behavior: "smooth" }),
			250,
		);
		return () => clearTimeout(id);
	}, [done, revealed]);

	const pick = (yes: boolean) => {
		if (!step || flash !== null || a.miss !== null || revealed) return;
		if (yes === step.answer) {
			// rising pitch down the key
			play("correct", { volume: 0.45, rate: 1 + i * 0.05 });
			setFlash(yes);
			timer.current = setTimeout(() => {
				setFlash(null);
				setAnswer({ ...a, picks: [...a.picks, yes], focus: false });
				play("card_flip", { volume: 0.5 });
			}, 480);
		} else {
			play("wrong", { volume: 0.7 });
			setAnswer({ ...a, miss: yes });
		}
	};
	const goOn = () => {
		if (a.miss === null) return;
		play("page");
		setAnswer({ ...a, picks: [...a.picks, a.miss], miss: null, focus: false });
	};

	const missed = path
		.filter((s, k) => k < i && a.picks[k] !== s.answer)
		.map((s) => s.couplet.id);
	const sp = speciesById(q.answer);

	return (
		<div ref={root} className="space-y-3">
			{done ? (
				<div ref={plaque} className="relative pb-5">
					<div className="plaque flex animate-pop items-end justify-between gap-3 py-3">
						<div className="min-w-0">
							<div className="text-sm text-sheet/65">{m.key_identified()}</div>
							<div className="font-display text-2xl font-extrabold leading-tight tracking-tight">
								{t(sp.names)}
							</div>
							<i className="text-base text-sheet/80">{sp.latin}</i>
						</div>
						<div className="shrink-0 text-right font-display text-sm font-bold tabular-nums text-sheet/75">
							{m.key_first_time({ ok: keyRight(q, a), n: path.length })}
						</div>
					</div>
					<div
						aria-hidden
						className="stake absolute bottom-0 left-10 h-5 w-2.5"
					/>
				</div>
			) : (
				c && (
					<div
						key={c.id}
						className="sheet animate-pop space-y-3 rounded-xl p-4"
					>
						<div className="flex items-center justify-between gap-2">
							<span className="plaque shrink-0 whitespace-nowrap py-0.5 font-display text-sm font-bold">
								{m.key_couplet({ n: c.n })}
							</span>
							<span className="text-right font-display text-sm font-bold tabular-nums text-graphite">
								{m.key_left({ n: leavesUnder(c.id).length })}
							</span>
						</div>
						<p className="font-display text-xl font-bold leading-snug tracking-tight text-balance">
							{t(c.q)}
						</p>
						<div className="flex flex-wrap gap-2">
							<button
								type="button"
								onClick={() => {
									play("toggle", { volume: 0.6 });
									setAnswer({ ...a, look: { ...c.look, n: Date.now() } });
								}}
								className="flex items-center gap-1.5 rounded-lg border-2 border-b-4 border-alloy border-b-graphite/60 bg-sheet px-3 py-1.5 font-display text-sm font-bold transition hover:border-ink active:translate-y-[2px] active:border-b-2"
							>
								<Eye className="size-4" />
								{m.key_look({
									where: c.look.loupe
										? `${viewLabel(c.look.view)} · ${m.loupe()}`
										: viewLabel(c.look.view),
								})}
							</button>
							{c.focus && (
								<button
									type="button"
									aria-pressed={a.focus}
									onClick={() => {
										play(a.focus ? "deselect" : "select");
										setAnswer({ ...a, focus: !a.focus });
									}}
									className={clsx(
										"flex items-center gap-1.5 rounded-lg border-2 border-b-4 px-3 py-1.5 font-display text-sm font-bold transition active:translate-y-[2px] active:border-b-2",
										a.focus
											? "border-crayon-deep bg-crayon text-ink"
											: "border-alloy border-b-graphite/60 bg-sheet hover:border-ink",
									)}
								>
									<ScanSearch className="size-4" />
									{m.key_show()}
								</button>
							)}
						</div>

						<div data-choices className="grid grid-cols-2 gap-2">
							{([true, false] as const).map((yes, k) => {
								const branch = yes ? c.yes : c.no;
								const n = leavesUnder(branch.to).length;
								const right =
									flash === yes || (a.miss !== null && yes === step.answer);
								const wrong = a.miss === yes;
								const locked = flash !== null || a.miss !== null || revealed;
								return (
									<button
										key={String(yes)}
										type="button"
										disabled={locked}
										onClick={() => pick(yes)}
										className={clsx(
											"relative flex min-h-16 flex-col items-start justify-center gap-1 rounded-lg border-2 border-b-[5px] bg-sheet px-4 py-2 text-left transition active:translate-y-[2px] active:border-b-2",
											right && "!border-crayon bg-crayon/10",
											wrong && "animate-shake !border-ink bg-ink/10",
											!right &&
												!wrong &&
												(locked
													? "border-alloy opacity-60"
													: "border-alloy border-b-graphite/50 hover:border-ink"),
										)}
									>
										<span className="font-display text-2xl font-extrabold leading-none tracking-tight">
											{yes ? m.key_yes() : m.key_no()}
										</span>
										<Stack n={n} className="text-graphite" />
										{!locked && <KeyHint n={k + 1} />}
										{right && (
											<CrayonMark
												kind="right"
												className="pointer-events-none absolute -top-2.5 -right-2 size-10"
											/>
										)}
										{wrong && (
											<CrayonMark
												kind="wrong"
												className="pointer-events-none absolute -top-2 -right-1.5 size-8"
											/>
										)}
									</button>
								);
							})}
						</div>

						{a.miss !== null && (
							<div className="animate-pop space-y-3 rounded-lg border-2 border-ink bg-ink/[0.04] p-3">
								<p className="text-base leading-snug">
									<b className="font-display">{m.key_not_quite()}</b>{" "}
									{t((step.answer ? c.yes : c.no).why)}
								</p>
								<Button
									tone="ink"
									className="w-full"
									onClick={goOn}
									sound={null}
									data-confirm
								>
									{m.key_go_on({
										answer: step.answer ? m.key_yes() : m.key_no(),
									})}
								</Button>
							</div>
						)}
					</div>
				)
			)}

			{i > 0 && (
				<div className="space-y-1.5">
					<div className="font-display text-sm font-bold text-graphite">
						{m.key_notes()}
					</div>
					<ul className="flex flex-wrap gap-1.5">
						{path.slice(0, i).map((s, k) => {
							const ok = a.picks[k] === s.answer;
							return (
								<li
									key={s.couplet.id}
									title={t(s.couplet.q)}
									className={clsx(
										"flex animate-pop items-center gap-1 rounded-md border-[1.5px] bg-sheet px-2 py-0.5 font-display text-sm font-bold",
										ok ? "border-alloy" : "border-ink",
									)}
								>
									<span className="tabular-nums text-graphite">
										{s.couplet.n}
									</span>
									{t((s.answer ? s.couplet.yes : s.couplet.no).trait)}
									{!ok && <CrayonMark kind="wrong" className="size-3.5" />}
								</li>
							);
						})}
					</ul>
				</div>
			)}

			<div className="space-y-1">
				<div className="flex items-baseline justify-between font-display text-sm font-bold text-graphite">
					<span>{m.key_map()}</span>
					<span className="font-semibold">{m.key_legend()}</span>
				</div>
				<div className="rounded-lg border-[1.5px] border-alloy bg-sheet px-1 py-0.5">
					<KeyMap
						path={path.slice(0, i).map((s) => s.couplet.id)}
						current={done ? q.answer : (c?.id ?? null)}
						missed={missed}
						wrong={a.miss === null ? null : a.miss ? "yes" : "no"}
					/>
				</div>
			</div>
		</div>
	);
}

/** The verdict text: the name and its main features (the walk itself stays on the map above). */
export function KeyExplanation({
	q,
	t,
}: {
	q: SpeciesKeyQuestion;
	t: (s: import("#/lib/i18n").L10n | undefined) => string;
}) {
	const sp = speciesById(q.answer);
	return (
		<div className="space-y-1">
			<p>
				<b>{t(sp.names)}</b> <i className="opacity-70">({sp.latin})</i>
			</p>
			<ul className="list-disc space-y-0.5 pl-5 text-sm">
				{sp.features.slice(0, 2).map((f) => (
					<li key={f.key}>{t(f.text)}</li>
				))}
			</ul>
		</div>
	);
}
