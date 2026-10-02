/** Codex « Lexique » tab: searchable alphabetical list (thumbnails, category filter) and term pages. */
import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import { ArrowLeft, Play, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, Card, Pill } from "#/components/ui";
import { useLocale } from "#/lib/i18n";
import { TERMS } from "#/lib/terms/data";
import { CATEGORY_INFO, CATEGORY_ORDER, fold, termById, termModes, TERMS_SORTED } from "#/lib/terms/questions";
import type { TermCategory, TermDef } from "#/lib/terms/types";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";
import { renderTermScene } from "./TermGame";
import { termModeLabel } from "./text";
import { genderLabel, TermVisual } from "./TermVisual";

const PRESENT: TermCategory[] = CATEGORY_ORDER.filter((c) => TERMS.some((d) => d.category === c));

function Thumb({ d }: { d: TermDef }) {
	if (d.image)
		return <img src={d.image.src} alt="" loading="lazy" className="size-12 shrink-0 rounded-xl border-2 border-sawdust bg-paper object-cover" />;
	return (
		<div className="grid size-12 shrink-0 place-items-center rounded-xl border-2 border-rose/30 bg-rose/10 text-2xl">
			{d.scene ? "👁️" : (CATEGORY_INFO[d.category]?.icon ?? "📖")}
		</div>
	);
}

export function TermsTab({ id, onPick }: { id?: string; onPick: (id: string | undefined) => void }) {
	const current = id ? termById(id) : undefined;
	if (current) return <TermPage d={current} onPick={onPick} />;
	return <TermList onPick={onPick} />;
}

function TermList({ onPick }: { onPick: (id: string) => void }) {
	const { t } = useLocale();
	const [q, setQ] = useState("");
	const [cat, setCat] = useState<TermCategory | "all">("all");
	const list = useMemo(() => {
		const needle = fold(q);
		return TERMS_SORTED.filter(
			(d) =>
				(cat === "all" || d.category === cat) &&
				(!needle ||
					fold([d.term, ...(d.synonyms ?? []), d.names?.en ?? "", d.names?.pt ?? "", t(d.def)].join(" ")).includes(needle)),
		);
	}, [q, cat, t]);
	// alphabetical sections by first letter (accents folded: « Âme » goes under A)
	const sections = useMemo(() => {
		const out: { letter: string; items: TermDef[] }[] = [];
		for (const d of list) {
			const letter = fold(d.term).charAt(0).toUpperCase() || "#";
			const last = out[out.length - 1];
			if (last?.letter === letter) last.items.push(d);
			else out.push({ letter, items: [d] });
		}
		return out;
	}, [list]);

	return (
		<div className="space-y-3">
			<label className="flex items-center gap-2 rounded-2xl border-2 border-sawdust bg-paper px-3">
				<Search className="size-4 text-ink-soft" />
				<input value={q} onChange={(e) => setQ(e.target.value)} placeholder={m.search()} className="h-11 min-w-0 flex-1 bg-transparent font-semibold outline-none" />
			</label>
			<div className="flex flex-wrap gap-1.5">
				{(["all", ...PRESENT] as const).map((c) => (
					<button
						key={c}
						type="button"
						onClick={() => {
							play("toggle");
							setCat(c);
						}}
						className={clsx("rounded-full px-3 py-1 font-display text-sm font-semibold", cat === c ? "bg-ink text-cream" : "bg-sawdust/70 text-ink-soft")}
					>
						{c === "all" ? m.cat_all() : `${CATEGORY_INFO[c].icon} ${t(CATEGORY_INFO[c].label)}`}
					</button>
				))}
			</div>
			<div className="text-sm font-semibold text-ink-soft">{m.term_count({ n: list.length })}</div>
			{list.length === 0 && <p className="text-sm">{m.term_none()}</p>}
			{sections.map((s) => (
				<section key={s.letter} className="space-y-2">
					<h2 className="sticky top-14 z-10 w-fit rounded-xl bg-rose px-2.5 font-display text-lg font-bold text-white shadow-chunky-sm">{s.letter}</h2>
					<div className="grid gap-2 md:grid-cols-2">
						{s.items.map((d) => (
							<button
								key={d.id}
								type="button"
								onClick={() => {
									play("select");
									onPick(d.id);
									window.scrollTo({ top: 0 });
								}}
								className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-sawdust bg-paper p-2 text-left transition hover:border-rose active:translate-y-[2px]"
							>
								<Thumb d={d} />
								<div className="min-w-0 flex-1">
									<div className="font-display text-lg font-bold leading-tight">
										{d.term} {d.gender && <span className="text-xs font-normal italic text-ink-soft">{genderLabel(d.gender)}</span>}
									</div>
									<div className="line-clamp-2 text-xs text-ink-soft">{t(d.def)}</div>
								</div>
							</button>
						))}
					</div>
				</section>
			))}
		</div>
	);
}

function TermPage({ d, onPick }: { d: TermDef; onPick: (id: string | undefined) => void }) {
	const { t } = useLocale();
	const info = CATEGORY_INFO[d.category];
	const related = [...new Set([...(d.related ?? []), ...TERMS.filter((x) => x.related?.includes(d.id)).map((x) => x.id)])]
		.map(termById)
		.filter((x): x is TermDef => !!x && x.id !== d.id);
	const modes = termModes(d);
	return (
		<div className="space-y-3">
			<button type="button" onClick={() => onPick(undefined)} className="inline-flex items-center gap-1 font-semibold text-ink-soft">
				<ArrowLeft className="size-4" /> {m.term_back()}
			</button>
			<div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
				<div className="h-72 overflow-hidden rounded-3xl border-2 border-b-[6px] border-sawdust md:h-96">
					<TermVisual d={d} renderScene={renderTermScene} />
				</div>
				<div className="space-y-3">
					<div>
						<h2 className="font-display text-3xl font-bold leading-tight">{d.term}</h2>
						<div className="flex flex-wrap items-center gap-2 pt-1">
							{d.gender && <span className="italic text-ink-soft">{genderLabel(d.gender)}</span>}
							<Pill tone="rose" className="!text-xs">
								{info.icon} {t(info.label)}
							</Pill>
						</div>
					</div>
					<Card className="space-y-2">
						<p className="text-lg leading-relaxed">{t(d.def)}</p>
						{d.note && <p className="text-sm text-ink-soft">{t(d.note)}</p>}
					</Card>
					<dl className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1.5 text-sm">
						{!!d.synonyms?.length && (
							<>
								<dt className="text-ink-soft">{m.term_synonyms()}</dt>
								<dd className="font-semibold">{d.synonyms.join(", ")}</dd>
							</>
						)}
						{d.names && (
							<>
								<dt className="text-ink-soft">{m.term_names()}</dt>
								<dd className="font-semibold">
									🇬🇧 {d.names.en} · 🇧🇷 {d.names.pt}
								</dd>
							</>
						)}
						{!!d.source.length && (
							<>
								<dt className="text-ink-soft">{m.term_sources()}</dt>
								<dd>
									{d.source
										.map((s) => `${s.doc === "presentation" ? m.term_doc_presentation() : m.term_doc_lexique()}, ${m.term_page({ page: s.page })}`)
										.join(" · ")}
								</dd>
							</>
						)}
					</dl>
					{related.length > 0 && (
						<div className="space-y-1.5">
							<h3 className="font-display font-bold">{m.term_related()}</h3>
							<div className="flex flex-wrap gap-1.5">
								{related.map((x) => (
									<button
										key={x.id}
										type="button"
										onClick={() => {
											play("select");
											onPick(x.id);
										}}
										className="rounded-full border-2 border-b-4 border-rose/40 bg-paper px-3 py-1 font-display text-sm font-semibold text-rose-dark"
									>
										{x.term}
									</button>
								))}
							</div>
						</div>
					)}
					<div className="flex flex-wrap gap-2 pt-1">
						{modes.map((mode) => (
							<Link key={mode} to="/play/$module" params={{ module: "terms" }} search={{ focus: `terms:${d.id}:${mode}` }}>
								<Button tone={mode === "def" ? "rose" : "paper"} size="sm" sound="click">
									<Play className="size-4" /> {mode === "def" ? m.practice_this() : termModeLabel(mode)}
								</Button>
							</Link>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
