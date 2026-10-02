// avoid-ai-design-ignore-file: I2 — emoji here are game content (module and lesson art, currencies, share grid, ◀ ▶ slider ends), not decoration
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import clsx from "clsx";
import { Dices, GraduationCap, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { LogRound } from "#/components/three/LogRound";
import { Stage } from "#/components/three/Stage";
import { Button, Meter } from "#/components/ui";
import { COURSE } from "#/data/course";
import { SPECIES } from "#/data/species";
import { useTRPC } from "#/integrations/trpc/react";
import { useLocale } from "#/lib/i18n";
import { levelOf, rankOf } from "#/lib/level";
import { today } from "#/lib/rng";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/")({ component: Home });

export const MODULES = [
	{ id: "grain", emoji: "🧭", title: () => m.module_grain(), tagline: () => m.module_grain_tag() },
	{ id: "tools", emoji: "🔨", title: () => m.module_tools(), tagline: () => m.module_tools_tag() },
	{ id: "cuts", emoji: "🪚", title: () => m.module_cuts(), tagline: () => m.module_cuts_tag() },
	{ id: "species", emoji: "🌳", title: () => m.module_species(), tagline: () => m.module_species_tag() },
	{ id: "math", emoji: "🧮", title: () => m.module_math(), tagline: () => m.module_math_tag() },
	{ id: "plans", emoji: "📐", title: () => m.module_plans(), tagline: () => m.module_plans_tag() },
	{ id: "terms", emoji: "📖", title: () => m.module_terms(), tagline: () => m.module_terms_tag() },
] as const;

/** The module sheets lie on a loose pile: each one sits a little off the one below. */
const PILE = ["md:translate-x-0", "md:translate-x-3 md:rotate-[0.35deg]", "md:-translate-x-1 md:-rotate-[0.3deg]", "md:translate-x-2", "md:-translate-x-2 md:rotate-[0.25deg]", "md:translate-x-1 md:-rotate-[0.35deg]", "md:translate-x-3"];

function Home() {
	const trpc = useTRPC();
	const { t, locale } = useLocale();
	const profile = useQuery(trpc.profile.get.queryOptions());
	const stats = useQuery(trpc.progress.stats.queryOptions());
	const daily = useQuery(trpc.daily.get.queryOptions({ day: today() }));
	const learn = useQuery(trpc.learn.progress.queryOptions());
	const doneLessons = new Set((learn.data ?? []).map((l) => l.lessonId));
	const [heroIdx, setHeroIdx] = useState(0);

	useEffect(() => {
		const id = setInterval(() => setHeroIdx((i) => (i + 1) % SPECIES.length), 6000);
		return () => clearInterval(id);
	}, []);

	const p = profile.data;
	const lvl = levelOf(p?.xp ?? 0);
	const hero = SPECIES[heroIdx];
	const due = stats.data?.cards.filter((c) => c.isDue).length ?? 0;
	// the module you're in the middle of: the first one with lessons left
	const currentModule = MODULES.find((mod) => COURSE.some((l) => l.module === mod.id && !doneLessons.has(l.id)))?.id;
	const dayName = new Date().toLocaleDateString(locale, { weekday: "short" }).replace(".", "");

	const mastery = (mod: string) => {
		const cards = stats.data?.cards.filter((c) => c.module === mod) ?? [];
		const avg = stats.data?.perModule.find((x) => x.module === mod)?.avg ?? 0;
		return { seen: cards.length, avg };
	};

	return (
		<div className="space-y-10">
			{/* hero: the greeting on the left, today's specimen on its stake on the right */}
			<section className="grid gap-8 md:grid-cols-[1.15fr_1fr] md:items-end">
				<div className="space-y-6">
					<div className="space-y-3">
						<p className="font-sans text-lg font-semibold text-graphite">
							{rankOf(lvl.level)}, Nv {lvl.level}
						</p>
						<h1 className="font-display text-5xl font-extrabold leading-[0.92] tracking-[-0.04em] text-balance md:text-display">
							{m.hello({ name: p?.name ?? "" })}
						</h1>
						<p className="max-w-md text-xl leading-snug text-ink">{m.home_intro()}</p>
					</div>
					<div className="max-w-md space-y-1.5">
						<Meter value={lvl.progress} tone="ink" label="XP" />
						<div className="flex justify-between font-display text-sm font-bold tabular-nums text-graphite">
							<span>{p?.xp ?? 0} XP</span>
							<span>{lvl.next}</span>
						</div>
					</div>

					{/* today's drill */}
					<div className="flex flex-wrap items-center gap-4 rounded-xl border-2 border-b-[5px] border-ink-edge bg-ink p-4 text-sheet">
						<div className="grid size-16 shrink-0 place-items-center rounded-md border-2 border-sheet/25 bg-sheet text-ink">
							<span className="font-display text-xs font-bold leading-none text-crayon-deep">{dayName}</span>
							<span className="-mt-2 font-display text-3xl font-extrabold leading-none tabular-nums">{new Date().getDate()}</span>
						</div>
						<div className="min-w-0 flex-1">
							<div className="font-display text-2xl font-extrabold tracking-tight">{m.module_daily()}</div>
							<div className="text-base text-sheet/75">{daily.data ? m.daily_done_short({ grid: daily.data.grid }) : m.daily_tag()}</div>
						</div>
						<Link to="/play/$module" params={{ module: "daily" }} onClick={() => play("click")}>
							<Button tone={daily.data ? "sheet" : "crayon"} sound={null}>
								{daily.data ? m.see_result() : m.play()}
							</Button>
						</Link>
					</div>
				</div>

				<figure className="relative">
					<div className="relative h-72 overflow-hidden rounded-xl border-[1.5px] border-alloy bg-stage md:h-96">
						<Stage className="absolute inset-0" view={{ position: [0, 4.2, 5.2] }} enableZoom={false} floorY={-0.35}>
							<LogRound speciesId={hero.id} position={[0, 0, 0]} scale={0.9} spin={0.25} magnify={2.6} />
						</Stage>
					</div>
					{/* the specimen label on its stake */}
					<figcaption className="relative -mt-8 ml-6 w-fit max-w-[85%]">
						<div aria-hidden className="stake absolute top-full left-10 h-6 w-2.5" />
						<div className="plaque py-2.5">
							<div className="flex items-baseline gap-3">
								<span className="font-display text-xl font-extrabold leading-tight tracking-tight">{t(hero.names)}</span>
								<span className="font-display text-xs font-bold tabular-nums text-sheet/55">
									{heroIdx + 1}/{SPECIES.length}
								</span>
							</div>
							<div className="flex items-center gap-2">
								<span aria-hidden className="size-2.5 rounded-[2px] ring-1 ring-sheet/40" style={{ background: hero.heartwood }} />
								<i className="text-base text-sheet/80">{hero.latin}</i>
							</div>
						</div>
					</figcaption>
				</figure>
			</section>

			{due > 0 && (
				<Link
					to="/stats"
					onClick={() => play("click")}
					className="flex items-center gap-3 border-y-[1.5px] border-graphite/40 py-3 text-lg font-semibold"
				>
					<RotateCcw className="size-5 shrink-0 text-crayon-deep" /> {m.due_reviews({ count: due })}
				</Link>
			)}

			<Link
				to="/sandbox"
				onClick={() => play("click")}
				className="flex items-center gap-3 border-y-[1.5px] border-graphite/40 py-3 text-lg font-semibold"
			>
				<Dices className="size-5 shrink-0 text-crayon-deep" /> {m.sandbox_home()}
			</Link>

			{/* the modules: a pile of index sheets */}
			<section className="mx-auto max-w-4xl space-y-4">
				{MODULES.map((mod, i) => {
					const ms = mastery(mod.id);
					const done = COURSE.filter((l) => l.module === mod.id && doneLessons.has(l.id)).length;
					const total = COURSE.filter((l) => l.module === mod.id).length;
					return (
						<article
							key={mod.id}
							className={clsx(
								"sheet grid animate-pop items-center gap-x-5 gap-y-3 rounded-xl p-4 md:grid-cols-[3.5rem_1fr_11rem_auto] md:p-5",
								PILE[i % PILE.length],
							)}
							style={{ animationDelay: `${i * 40}ms`, animationFillMode: "backwards" }}
						>
							<div aria-hidden className="text-5xl leading-none max-md:hidden">
								{mod.emoji}
							</div>
							<div className="min-w-0">
								<div className="flex items-center gap-2">
									<span aria-hidden className="text-3xl md:hidden">
										{mod.emoji}
									</span>
									<h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight">{mod.title()}</h2>
								</div>
								<p className="text-base leading-snug text-graphite">{mod.tagline()}</p>
							</div>
							<div className="space-y-1.5">
								<div className="flex items-baseline justify-between font-display font-bold tabular-nums">
									<span className="text-lg">
										{done}
										<span className="text-graphite">/{total}</span>
									</span>
									{ms.seen > 0 && <span className="text-sm text-graphite">{m.mastery({ pct: Math.round(ms.avg * 100) })}</span>}
								</div>
								<Meter value={total ? done / total : 0} tone={done > 0 ? "crayon" : "ink"} label={mod.title()} />
							</div>
							<div className="flex gap-2">
								<Link to="/learn/$module" params={{ module: mod.id }} className="flex-1" onClick={() => play("click")}>
									<Button tone={mod.id === currentModule ? "crayon" : "ink"} className="w-full" sound={null}>
										<GraduationCap className="size-4" /> {m.learn_mode()}
									</Button>
								</Link>
								<Link to="/play/$module" params={{ module: mod.id }} className="flex-1" onClick={() => play("click")}>
									<Button tone="sheet" className="w-full" sound={null}>
										<Play className="size-4" /> {m.review_mode()}
									</Button>
								</Link>
							</div>
						</article>
					);
				})}
			</section>
		</div>
	);
}
