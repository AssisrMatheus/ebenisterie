/**
 * Scene + side-panel halves of the « Lexique » questions (see src/lib/terms/questions.ts).
 * Nothing shown before « Vérifier » names the answer; after it the board shows the term's
 * picture / scene / card and the panel marks the right option.
 */
import clsx from "clsx";
import { CrayonMark, KeyHint } from "#/components/ui";
import { LessonScene } from "#/components/learn/LessonScene";
import { dataLang, type L10n, useLocale } from "#/lib/i18n";
import { firstSentence, hasQuizVisual, maskTerm, normalizeSpelling, scoreSpelling, type TermQuestion, termById } from "#/lib/terms/questions";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";
import { LetterPad } from "./LetterPad";
import { CreditLine, DefinitionCard, genderLabel, NeutralCard, type RenderScene, TermCard, TermVisual } from "./TermVisual";

export interface TermProps {
	q: TermQuestion;
	answer: string | null;
	setAnswer: (a: string) => void;
	revealed: boolean;
}

export const termInitial = (q: TermQuestion) => (q.mode === "spell" ? "" : null);
export const termCanCheck = (q: TermQuestion, a: unknown) =>
	q.mode === "spell" ? typeof a === "string" && normalizeSpelling(a).length > 0 : a != null;
export function termScore(q: TermQuestion, a: unknown) {
	const d = termById(q.termId);
	if (!d) return 0;
	if (q.mode === "spell") return scoreSpelling(d, typeof a === "string" ? a : "");
	return a === q.termId ? 1 : 0;
}

/** Scenes of the app (3D furniture, drawings…) with their names hidden when asked. */
export const renderTermScene: RenderScene = (spec, hide) => <LessonScene spec={spec} tap={hide ? { markers: [] } : undefined} />;

export function TermBoard({ q, revealed }: TermProps) {
	const d = termById(q.termId);
	if (!d) return null;
	if (revealed) return <TermVisual d={d} renderScene={renderTermScene} top />;
	switch (q.mode) {
		case "def":
			return <NeutralCard top />;
		case "meaning":
			return <TermCard d={d} top bare />;
		case "name":
			return <TermVisual d={d} renderScene={renderTermScene} hideNames top />;
		case "spell":
			return hasQuizVisual(d) ? <TermVisual d={d} renderScene={renderTermScene} hideNames top /> : <DefinitionCard d={d} top />;
	}
}

function DefinitionBox({ text, small }: { text: string; small?: boolean }) {
	return (
		<div className={clsx("rounded-2xl border-2 border-ink/40 bg-ink/10", small ? "px-3 py-2" : "p-3")}>
			<div className="font-display text-sm font-bold text-graphite">{m.term_definition()}</div>
			<p className={clsx("font-display leading-snug", small ? "text-base" : "text-xl")}>{text}</p>
		</div>
	);
}

function Options({
	q,
	answer,
	setAnswer,
	revealed,
	label,
	sub,
	cols,
}: TermProps & { label: (id: string) => string; sub?: (id: string) => string | undefined; cols: 1 | 2 }) {
	return (
		<div data-choices className={clsx("grid gap-2", cols === 2 ? "grid-cols-2" : "grid-cols-1")}>
			{q.options.map((o, i) => {
				const picked = answer === o;
				const state = revealed ? (o === q.termId ? "correct" : picked ? "wrong" : null) : null;
				const s = sub?.(o);
				return (
					<button
						key={o}
						type="button"
						disabled={revealed}
						onClick={() => {
							play(picked ? "deselect" : "select");
							setAnswer(o);
						}}
						className={clsx(
							"relative min-h-14 rounded-lg border-2 border-b-[5px] bg-sheet px-3 py-2.5 text-left transition active:translate-y-[2px] active:border-b-2 pointer-fine:pr-7",
							cols === 2 ? "font-display font-bold leading-tight" : "text-base leading-snug",
							picked && !revealed && "!border-crayon bg-crayon/10 text-crayon-deep",
							!picked && !revealed && "border-alloy border-b-graphite/50 hover:border-ink",
							state === "correct" && "!border-crayon bg-crayon/10 text-ink",
							state === "wrong" && "!border-ink bg-ink/10 text-ink animate-shake",
							revealed && !state && "border-alloy opacity-60",
						)}
					>
						<span className="block">{label(o)}</span>
						{s && <span className="mt-0.5 block font-sans text-sm font-normal text-graphite">{s}</span>}
						{!revealed && <KeyHint n={i + 1} />}
						{state === "correct" && <CrayonMark kind="right" className="pointer-events-none absolute -top-2.5 -right-2 size-10" />}
					</button>
				);
			})}
		</div>
	);
}

export function TermPanel(props: TermProps) {
	const { t, lang } = useLocale();
	const { q, answer, setAnswer, revealed } = props;
	const d = termById(q.termId);
	if (!d) return null;
	const term = (id: string) => termById(id)?.term ?? id;
	const other = (id: string) => {
		const x = termById(id);
		return lang !== "fr" && x?.names ? x.names[lang === "pt" ? "pt" : "en"] : undefined;
	};

	if (q.mode === "spell") {
		const typed = answer ?? "";
		const score = scoreSpelling(d, typed);
		return (
			<div className="space-y-2">
				{hasQuizVisual(d) && <DefinitionBox small text={maskTerm(t(d.def), d)} />}
				{!revealed && <p className="text-sm text-graphite max-lg:hidden">{m.term_type_hint()}</p>}
				<LetterPad value={typed} onChange={setAnswer} disabled={revealed} />
				{revealed && (
					<div className="space-y-1 rounded-2xl bg-ground/80 p-3 text-center font-display">
						<p>
							{m.term_you()} <b>{typed || "—"}</b> · {m.term_answer()} <b>{d.term}</b> ·{" "}
							<span className={score > 0.8 ? "text-crayon-deep" : score > 0.4 ? "text-crayon-deep" : "text-ink"}>{Math.round(score * 100)} %</span>
						</p>
						{score === 0.5 && <p className="text-sm text-crayon-deep">{m.term_accents()}</p>}
					</div>
				)}
			</div>
		);
	}
	if (q.mode === "meaning")
		return (
			<Options
				{...props}
				cols={1}
				// the asked term is hidden in every option alike (a blank in one option only would give it away)
				label={(id) => {
					const x = termById(id);
					return x ? maskTerm(firstSentence(t(x.def)), d) : id;
				}}
				sub={revealed ? term : undefined}
			/>
		);
	return (
		<div className="space-y-2">
			{q.mode === "def" && <DefinitionBox text={maskTerm(t(d.def), d)} />}
			<Options {...props} cols={2} label={term} sub={revealed ? other : undefined} />
		</div>
	);
}

type T = (s: L10n | undefined) => string;

/** After « Vérifier »: term — definition (+ note), other-language name and the image credit. */
export function TermExplanation({ q, t }: { q: TermQuestion; t: T }) {
	const d = termById(q.termId);
	if (!d) return null;
	const lang = dataLang();
	return (
		<div className="space-y-1">
			<p>
				<b>{d.term}</b>
				{d.gender && <i className="opacity-70"> ({genderLabel(d.gender)})</i>}
				{lang !== "fr" && d.names && <span className="opacity-70"> · {d.names[lang]}</span>} — {t(d.def)}
			</p>
			{d.note && <p className="text-sm opacity-80">{t(d.note)}</p>}
			<CreditLine d={d} />
		</div>
	);
}
