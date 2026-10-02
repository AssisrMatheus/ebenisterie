/**
 * How a « Lexique » term is shown: its picture (with the credit line), its linked scene of the app
 * (3D furniture, drawing, line types, tool), or a big typographic card when it has neither.
 * Scenes are rendered by the caller (`renderScene`) so this file never imports LessonScene.
 */
import clsx from "clsx";
import type { ReactNode } from "react";
import type { TapLayer } from "#/components/learn/sceneKit";
import { useLocale } from "#/lib/i18n";
import type { SceneSpec } from "#/lib/learn/types";
import { CATEGORY_INFO, firstSentence, imageMayShowName, maskTerm, termById } from "#/lib/terms/questions";
import type { TermDef, TermScene } from "#/lib/terms/types";
import { m } from "#/paraglide/messages";

export type RenderScene = (spec: SceneSpec, hideNames: boolean) => ReactNode;

export function termSceneSpec(s: TermScene): SceneSpec {
	switch (s.kind) {
		case "furniture":
			return { kind: "furniture", furniture: s.furniture, highlight: s.highlight };
		case "drawing":
			return {
				kind: "drawing",
				furniture: s.furniture,
				highlight: s.highlight ?? null,
				highlightView: s.view ?? null,
			};
		case "lines":
			return { kind: "lines", highlight: s.highlight };
		case "tool":
			return { kind: "tool", tool: s.tool, highlight: s.highlight ?? null };
	}
}

export const genderLabel = (g?: "m" | "f") => (g === "m" ? "n. m." : g === "f" ? "n. f." : "");

export function CreditLine({ d, className }: { d: TermDef; className?: string }) {
	if (!d.image) return null;
	const text = m.term_image_credit({ credit: d.image.credit, license: d.image.license });
	return (
		<p className={clsx("text-xs text-ink-soft", className)}>
			{d.image.url ? (
				<a href={d.image.url} target="_blank" rel="noreferrer" className="underline decoration-dotted underline-offset-2">
					{text}
				</a>
			) : (
				text
			)}
		</p>
	);
}

/** Picture of the term, fitted in its box. */
export function TermImage({ d, hideNames, className }: { d: TermDef; hideNames?: boolean; className?: string }) {
	const { t } = useLocale();
	if (!d.image) return null;
	return (
		<img
			src={d.image.src}
			alt={hideNames ? "?" : d.image.alt ? t(d.image.alt) : d.term}
			draggable={false}
			className={clsx("select-none rounded-2xl bg-paper object-contain shadow-chunky", className)}
		/>
	);
}

/** The big typographic card: the word itself. bare = only the word (no category, no translation: those are tips). */
export function TermCard({ d, top, bare }: { d: TermDef; top?: boolean; bare?: boolean }) {
	const { t, lang } = useLocale();
	const info = CATEGORY_INFO[d.category];
	return (
		<div className={clsx("flex h-full items-center justify-center bg-stage p-4", top && "pt-24")}>
			<div className="w-full max-w-md animate-pop rounded-3xl border-2 border-b-[6px] border-sawdust bg-paper p-4 text-center shadow-chunky sm:p-6">
				{!bare && <div className="text-3xl sm:text-4xl">{info.icon}</div>}
				<div className="mt-1 break-words font-display text-3xl font-bold leading-tight sm:mt-2 sm:text-5xl">{d.term}</div>
				{d.gender && <div className="mt-1 font-semibold italic text-ink-soft">{genderLabel(d.gender)}</div>}
				{!bare && lang !== "fr" && d.names && <div className="mt-2 font-display text-lg text-rose-dark">{d.names[lang === "pt" ? "pt" : "en"]}</div>}
				{!bare && <div className="mt-3 inline-block rounded-full bg-rose/15 px-3 py-0.5 text-xs font-semibold text-rose-dark">{t(info.label)}</div>}
			</div>
		</div>
	);
}

/** A definition shown big (spell question of a term without a picture). */
export function DefinitionCard({ d, top }: { d: TermDef; top?: boolean }) {
	const { t } = useLocale();
	return (
		<div className={clsx("flex h-full items-center justify-center bg-stage p-4", top && "pt-24")}>
			<div className="w-full max-w-lg animate-pop rounded-3xl border-2 border-b-[6px] border-sawdust bg-paper p-6 shadow-chunky">
				<div className="mb-2 text-xs font-semibold uppercase tracking-widest text-rose-dark">{m.term_definition()}</div>
				<p className="font-display text-xl leading-snug sm:text-2xl">{maskTerm(t(d.def), d)}</p>
			</div>
		</div>
	);
}

/** Neutral card of the "definition → term" question (shows nothing that would give the answer). */
export function NeutralCard({ top }: { top?: boolean }) {
	return (
		<div className={clsx("flex h-full items-center justify-center bg-stage p-4", top && "pt-24")}>
			<div className="w-full max-w-xs -rotate-2 rounded-3xl border-2 border-b-[6px] border-sawdust bg-paper p-6 text-center shadow-chunky">
				<div className="text-5xl">📖</div>
				<div className="mt-3 font-display text-5xl font-bold text-rose">« ? »</div>
				<div className="mt-3 space-y-2">
					<div className="mx-auto h-2 w-5/6 rounded-full bg-sawdust" />
					<div className="mx-auto h-2 w-2/3 rounded-full bg-sawdust" />
					<div className="mx-auto h-2 w-3/4 rounded-full bg-sawdust" />
				</div>
				<div className="mt-4 font-display font-semibold text-ink-soft">{m.term_which()}</div>
			</div>
		</div>
	);
}

/**
 * The term's picture (+ credit), else its scene, else the typographic card.
 * hideNames: nothing on screen names the term (drawing titles, alt text, credit line).
 */
export function TermVisual({
	d,
	renderScene,
	hideNames = false,
	top = false,
}: {
	d: TermDef;
	renderScene: RenderScene;
	hideNames?: boolean;
	/** leave room for the prompt bubble of the review screen */
	top?: boolean;
}) {
	// before the answer, a labelled handout figure is replaced by the scene (or a definition card)
	const hide = hideNames && imageMayShowName(d);
	if (d.image && !hide)
		return (
			<div className={clsx("flex h-full flex-col items-center justify-center gap-2 bg-stage p-3", top ? "pt-24" : "pt-4")}>
				<TermImage d={d} hideNames={hideNames} className="min-h-0 max-w-full shrink" />
				{!hideNames && <CreditLine d={d} className="shrink-0 text-center" />}
			</div>
		);
	if (d.scene) {
		// 2D sheets: keep the drawing below the prompt bubble
		const flat = d.scene.kind === "drawing" || d.scene.kind === "lines";
		return <div className={clsx("h-full", top && flat && "bg-[#f5ecd9] pt-10")}>{renderScene(termSceneSpec(d.scene), hideNames)}</div>;
	}
	return hideNames ? <DefinitionCard d={d} top={top} /> : <TermCard d={d} top={top} />;
}

const PAIR_COLORS = ["bg-tomato", "bg-sun", "bg-leaf", "bg-sky", "bg-grape"];

/** Numbered definition cards (match steps: tap a card or its number). */
export function TermCardsScene({ ids, t: tap }: { ids: string[]; t?: TapLayer }) {
	const { t } = useLocale();
	const markers = tap?.markers ?? ids;
	return (
		<div className="flex h-full items-center justify-center overflow-y-auto bg-stage p-3 pt-4">
			<div className="grid w-full max-w-3xl gap-2 sm:grid-cols-2">
				{markers.map((id, i) => {
					const d = termById(id);
					if (!d) return null;
					return (
						<button
							key={id}
							type="button"
							disabled={!tap?.onTap}
							onClick={() => tap?.onTap?.(id)}
							className={clsx(
								"flex items-start gap-2 rounded-2xl border-2 border-b-4 border-sawdust bg-paper p-2.5 text-left text-sm leading-snug shadow-chunky-sm transition",
								tap?.onTap && "hover:border-sky active:translate-y-[2px]",
							)}
						>
							<span className={clsx("grid size-7 shrink-0 place-items-center rounded-lg font-display font-bold text-ink", PAIR_COLORS[i % PAIR_COLORS.length])}>
								{i + 1}
							</span>
							<span>{maskTerm(firstSentence(t(d.def)), d)}</span>
						</button>
					);
				})}
			</div>
		</div>
	);
}
