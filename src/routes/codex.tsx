import { Tabs } from "@base-ui/react/tabs";
import { createFileRoute, Link } from "@tanstack/react-router";
import clsx from "clsx";
import { Network, Play, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { z } from "zod";
import { PlayScene, type SceneFrame } from "#/components/play/PlayScene";
import { Assembly, PieceMesh } from "#/components/three/Pieces";
import { Button, Card, Pill, Segmented } from "#/components/ui";
import { GLOSSARY, type GlossaryCategory } from "#/data/glossary";
import { SPECIES } from "#/data/species";
import { pieceSize, speciesById } from "#/lib/games/common";
import { ANATOMY } from "#/data/anatomy";
import { cutById, cutPiece, PLAYABLE_CUTS, type CutId } from "#/lib/games/cuts";
import { speciesSample } from "#/lib/games/species";
import { useLocale } from "#/lib/i18n";
import { createRng } from "#/lib/rng";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";
import { framesForBox } from "#/components/play/PlayScene";
import { LogRound } from "#/components/three/LogRound";
import { TermsTab } from "#/components/terms/TermsCodex";

export const Route = createFileRoute("/codex")({
	validateSearch: z.object({
		tab: z.enum(["species", "cuts", "glossary", "terms"]).optional(),
		id: z.string().optional(),
	}),
	component: Codex,
});

function Codex() {
	const { tab = "species", id } = Route.useSearch();
	const navigate = Route.useNavigate();
	return (
		<div className="space-y-4">
			<h1 className="font-display text-5xl font-extrabold leading-[0.92] tracking-[-0.04em]">{m.nav_codex()}</h1>
			<Tabs.Root
				value={tab}
				onValueChange={(v) => {
					play("toggle");
					void navigate({ search: { tab: v as "species" | "cuts" | "glossary" | "terms" } });
				}}
			>
				<Tabs.List className="flex gap-1 rounded-2xl bg-alloy/70 p-1">
					{(
						[
							["species", m.tab_species()],
							["cuts", m.tab_cuts()],
							["glossary", m.tab_glossary()],
							["terms", m.tab_terms()],
						] as const
					).map(([v, label]) => (
						<Tabs.Tab
							key={v}
							value={v}
							className="min-w-0 flex-1 truncate rounded-xl px-1.5 py-2 font-display text-sm font-semibold text-graphite transition sm:px-3 sm:text-base data-active:bg-sheet data-active:text-ink data-active:shadow-chunky-sm"
						>
							{label}
						</Tabs.Tab>
					))}
				</Tabs.List>
				<Tabs.Panel value="species" className="pt-4">
					<SpeciesTab id={id} onPick={(s) => void navigate({ search: { tab: "species", id: s } })} />
				</Tabs.Panel>
				<Tabs.Panel value="cuts" className="pt-4">
					<CutsTab id={id as CutId | undefined} onPick={(c) => void navigate({ search: { tab: "cuts", id: c } })} />
				</Tabs.Panel>
				<Tabs.Panel value="glossary" className="pt-4">
					<GlossaryTab />
				</Tabs.Panel>
				<Tabs.Panel value="terms" className="pt-4">
					<TermsTab id={id} onPick={(x) => void navigate({ search: { tab: "terms", id: x } })} />
				</Tabs.Panel>
			</Tabs.Root>
		</div>
	);
}

function Swatch({ a, b }: { a: string; b: string }) {
	return (
		<div className="flex h-10 w-10 shrink-0 overflow-hidden rounded-xl border-2 border-ink/10">
			<div className="w-2/3" style={{ background: a }} />
			<div className="w-1/3" style={{ background: b }} />
		</div>
	);
}

function SpeciesTab({ id, onPick }: { id?: string; onPick: (id: string) => void }) {
	const { t } = useLocale();
	const current = speciesById(id ?? SPECIES[0].id);
	const [mode, setMode] = useState<"board" | "round">("board");
	const [frame, setFrame] = useState<SceneFrame | null>(null);
	const [seed, setSeed] = useState(1);
	const piece = useMemo(() => speciesSample(createRng(seed * 31 + current.id.length), current.id, { includeSapwood: true }), [current.id, seed]);

	return (
		<div className="grid gap-4 lg:grid-cols-[max-content_minmax(0,1fr)]">
			<div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
				{SPECIES.map((s) => (
					<button
						key={s.id}
						type="button"
						onClick={() => {
							play("select");
							onPick(s.id);
						}}
						className={clsx(
							"flex shrink-0 items-center gap-2 rounded-2xl border-2 border-b-4 bg-sheet p-2 text-left",
							s.id === current.id ? "border-crayon" : "border-alloy",
						)}
					>
						<Swatch a={s.heartwood} b={s.sapwood} />
						<div className="pr-2">
							<div className="whitespace-nowrap font-display font-semibold leading-tight">{t(s.names)}</div>
							<div className="whitespace-nowrap text-xs italic text-graphite">{s.latin}</div>
						</div>
					</button>
				))}
			</div>
			<div className="space-y-3">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div>
						<h2 className="font-display text-4xl font-extrabold leading-none tracking-tight">{t(current.names)}</h2>
						<div className="italic text-graphite">{current.latin}</div>
					</div>
					<Segmented
						value={mode}
						onChange={setMode}
						options={[
							{ value: "board", label: m.sample() },
							{ value: "round", label: m.log_round() },
						]}
					/>
				</div>
				<div className="h-72 overflow-hidden rounded-3xl border-2 border-b-[6px] border-alloy md:h-96">
					{mode === "board" ? (
						<PlayScene className="h-full" frame={frame} resetKey={piece.id}>
							<Assembly dropKey={piece.id} onSettled={(b) => setFrame(framesForBox(pieceSize(piece), [0, 0, 0], b))}>
								<PieceMesh piece={piece} />
							</Assembly>
						</PlayScene>
					) : (
						<PlayScene className="h-full" frame={{ center: [0, 0, 0], radius: 2.2 }} hideNamedViews>
							<LogRound speciesId={current.id} position={[0, -0.3, 0]} spin={0.1} magnify={2.6} />
						</PlayScene>
					)}
				</div>
				<div className="flex flex-wrap gap-2">
					<Button tone="sheet" size="sm" onClick={() => setSeed((s) => s + 1)}>
						{m.new_sample()}
					</Button>
					<Link to="/play/$module" params={{ module: "species" }} search={{ focus: `species:${current.id}` }}>
						<Button tone="crayon" size="sm" sound="click">
							<Play className="size-4" /> {m.practice_this()}
						</Button>
					</Link>
					<Link to="/play/$module" params={{ module: "key" }} search={{ focus: `species:key:${current.id}` }}>
						<Button tone="sheet" size="sm" sound="click">
							<Network className="size-4" /> {m.key_walk()}
						</Button>
					</Link>
				</div>
				<div className="grid gap-3 md:grid-cols-2">
					<Card className="space-y-2">
						<h3 className="font-display text-lg font-bold">{m.features()}</h3>
						<ul className="space-y-2 text-sm">
							{current.features.map((f) => (
								<li key={f.key} className="flex gap-2">
									<Pill tone={featureTone(f.key)} className="h-fit shrink-0 !text-xs">
										{featureLabel(f.key)}
									</Pill>
									<span>{t(f.text)}</span>
								</li>
							))}
						</ul>
					</Card>
					<Card className="space-y-2">
						<h3 className="font-display text-lg font-bold">{m.facts()}</h3>
						<dl className="grid grid-cols-2 gap-2 text-sm">
							<dt className="text-graphite">{m.density()}</dt>
							<dd className="font-semibold">{current.density} kg/m³</dd>
							<dt className="text-graphite">Janka</dt>
							<dd className="font-semibold">{current.hardnessJanka} lbf</dd>
							<dt className="text-graphite">{m.porosity()}</dt>
							<dd className="font-semibold">{ANATOMY[current.id]?.conifer ? m.por_none() : porosityLabel(current.porosity)}</dd>
							<dt className="text-graphite">{m.pores_visible()}</dt>
							<dd className="font-semibold">{poreVisLabel(ANATOMY[current.id]?.poreVis)}</dd>
							{ANATOMY[current.id]?.bookPores && (
								<>
									<dt className="text-graphite">{m.book_class()}</dt>
									<dd className="font-semibold">{bookLabel(ANATOMY[current.id]!.bookPores!)}</dd>
								</>
							)}
						</dl>
						<div className="flex gap-2 pt-1">
							<div className="flex-1 rounded-xl p-2 text-center text-xs font-semibold" style={{ background: current.heartwood }}>
								{m.heartwood()}
							</div>
							<div className="flex-1 rounded-xl p-2 text-center text-xs font-semibold" style={{ background: current.sapwood }}>
								{m.sapwood()}
							</div>
						</div>
						<h3 className="pt-2 font-display text-lg font-bold">{m.uses()}</h3>
						<p className="text-sm">{t(current.uses)}</p>
						{current.figureNotes && <p className="text-sm text-graphite">{t(current.figureNotes)}</p>}
					</Card>
				</div>
			</div>
		</div>
	);
}

export function featureLabel(k: string) {
	const map: Record<string, () => string> = {
		color: m.f_color,
		heartwood: m.heartwood,
		sapwood: m.sapwood,
		rays: m.f_rays,
		rings: m.f_rings,
		pores: m.f_pores,
		latewood: m.f_latewood,
		smell: m.f_smell,
		weight: m.f_weight,
		figure: m.f_figure,
	};
	return (map[k] ?? (() => k))();
}

function featureTone(k: string) {
	const tones = { color: "tomato", heartwood: "tomato", sapwood: "sun", rays: "sky", rings: "leaf", pores: "grape", latewood: "leaf", smell: "sun", weight: "ink", figure: "sky" } as const;
	return (tones as Record<string, "tomato" | "sun" | "sky" | "leaf" | "grape" | "ink">)[k] ?? "paper";
}

function bookLabel(b: string) {
	return b === "ouverts" ? m.book_open() : b === "fermés" ? m.book_closed() : b === "tendre" ? m.book_soft() : m.book_resin();
}

function poreVisLabel(v?: { eye: string; lens: string }) {
	if (!v || v.lens === "no") return m.porevis_none();
	if (v.eye === "yes") return m.porevis_eye();
	if (v.eye === "barely") return m.porevis_barely();
	return m.porevis_lens();
}

export function porosityLabel(p: string) {
	return p === "ring" ? m.por_ring() : p === "semi-ring" ? m.por_semi() : m.por_diffuse();
}

function CutsTab({ id, onPick }: { id?: CutId; onPick: (id: CutId) => void }) {
	const { t } = useLocale();
	const current: CutId = id && (PLAYABLE_CUTS as readonly string[]).includes(id) ? id : "flat";
	const c = cutById(current);
	const [frame, setFrame] = useState<SceneFrame | null>(null);
	const [seed, setSeed] = useState(3);
	const piece = useMemo(() => cutPiece(createRng(seed * 17 + current.length), current, "red_oak"), [current, seed]);
	return (
		<div className="grid gap-4 lg:grid-cols-[280px_1fr]">
			<div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
				{PLAYABLE_CUTS.map((k) => (
					<button
						key={k}
						type="button"
						onClick={() => {
							play("select");
							onPick(k);
						}}
						className={clsx(
							"shrink-0 rounded-2xl border-2 border-b-4 bg-sheet px-3 py-2 text-left font-display font-semibold",
							k === current ? "border-crayon-deep" : "border-alloy",
						)}
					>
						{t(cutById(k).names)}
					</button>
				))}
			</div>
			<div className="space-y-3">
				<h2 className="font-display text-4xl font-extrabold leading-none tracking-tight">{t(c.names)}</h2>
				<div className="h-72 overflow-hidden rounded-3xl border-2 border-b-[6px] border-alloy md:h-96">
					<PlayScene className="h-full" frame={frame} resetKey={piece.id}>
						<Assembly dropKey={piece.id} onSettled={(b) => setFrame(framesForBox(pieceSize(piece), [0, 0, 0], b))}>
							<PieceMesh piece={piece} />
						</Assembly>
					</PlayScene>
				</div>
				<div className="flex flex-wrap gap-2">
					<Button tone="sheet" size="sm" onClick={() => setSeed((s) => s + 1)}>
						{m.new_sample()}
					</Button>
					<Link to="/play/$module" params={{ module: "cuts" }} search={{ focus: `cuts:${current}` }}>
						<Button tone="crayon" size="sm" sound="click">
							<Play className="size-4" /> {m.practice_this()}
						</Button>
					</Link>
					{c.ringAngleMax > 0 && !c.pithIncluded && (
						<Pill tone="ink">
							{c.ringAngleMin}°–{c.ringAngleMax}°
						</Pill>
					)}
				</div>
				<Card className="space-y-2">
					<p>{t(c.description)}</p>
					<p className="text-sm text-graphite">{t(c.faceLook)}</p>
				</Card>
			</div>
		</div>
	);
}

const CATEGORIES: GlossaryCategory[] = ["anatomy", "surfaces", "cuts", "grain", "defects", "tools"];

function GlossaryTab() {
	const { t } = useLocale();
	const [q, setQ] = useState("");
	const [cat, setCat] = useState<GlossaryCategory | "all">("all");
	const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
	const list = GLOSSARY.filter(
		(g) =>
			(cat === "all" || g.category === cat) &&
			(!q || norm(`${g.term.en} ${g.term.fr} ${g.term.pt} ${t(g.definition)}`).includes(norm(q))),
	);
	return (
		<div className="space-y-3">
			<label className="flex items-center gap-2 rounded-2xl border-2 border-alloy bg-sheet px-3">
				<Search className="size-4 text-graphite" />
				<input
					value={q}
					onChange={(e) => setQ(e.target.value)}
					placeholder={m.search()}
					className="h-11 flex-1 bg-transparent font-semibold outline-none"
				/>
			</label>
			<div className="flex flex-wrap gap-1.5">
				{(["all", ...CATEGORIES] as const).map((c) => (
					<button
						key={c}
						type="button"
						onClick={() => {
							play("toggle");
							setCat(c);
						}}
						className={clsx(
							"rounded-full px-3 py-1 font-display text-sm font-semibold",
							cat === c ? "bg-ink text-ground" : "bg-alloy/70 text-graphite",
						)}
					>
						{categoryLabel(c)}
					</button>
				))}
			</div>
			<div className="grid gap-2 md:grid-cols-2">
				{list.map((g) => (
					<Card key={g.id} className="!p-3">
						<div className="font-display text-lg font-bold">{t(g.term)}</div>
						<div className="mb-1 text-xs text-graphite">
							EN {g.term.en} · FR {g.term.fr} · PT {g.term.pt}
						</div>
						<p className="text-sm">{t(g.definition)}</p>
					</Card>
				))}
			</div>
		</div>
	);
}

function categoryLabel(c: GlossaryCategory | "all") {
	const map = {
		all: m.cat_all,
		anatomy: m.cat_anatomy,
		surfaces: m.cat_surfaces,
		cuts: m.cat_cuts,
		grain: m.cat_grain,
		defects: m.cat_defects,
		tools: m.cat_tools,
	};
	return map[c]();
}
