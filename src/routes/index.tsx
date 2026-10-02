import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import clsx from "clsx";
import { ArrowRight, GraduationCap, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { LogRound } from "#/components/three/LogRound";
import { Stage } from "#/components/three/Stage";
import { Button, Card, Meter, Pill } from "#/components/ui";
import { COURSE } from "#/data/course";
import { SPECIES } from "#/data/species";
import { useTRPC } from "#/integrations/trpc/react";
import { useLocale } from "#/lib/i18n";
import { levelOf, rankOf } from "#/lib/level";
import { today } from "#/lib/rng";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/")({ component: Home });

const MODULES = [
	{ id: "grain", tone: "sky", emoji: "🧭", title: () => m.module_grain(), tagline: () => m.module_grain_tag() },
	{ id: "tools", tone: "tomato", emoji: "🔨", title: () => m.module_tools(), tagline: () => m.module_tools_tag() },
	{ id: "cuts", tone: "sun", emoji: "🪚", title: () => m.module_cuts(), tagline: () => m.module_cuts_tag() },
	{ id: "species", tone: "leaf", emoji: "🌳", title: () => m.module_species(), tagline: () => m.module_species_tag() },
	{ id: "math", tone: "teal", emoji: "🧮", title: () => m.module_math(), tagline: () => m.module_math_tag() },
	{ id: "plans", tone: "grape", emoji: "📐", title: () => m.module_plans(), tagline: () => m.module_plans_tag() },
	{ id: "terms", tone: "rose", emoji: "📖", title: () => m.module_terms(), tagline: () => m.module_terms_tag() },
] as const;

const toneBg = { sky: "bg-sky", sun: "bg-sun", leaf: "bg-leaf", tomato: "bg-tomato", grape: "bg-grape", teal: "bg-teal", rose: "bg-rose" } as const;

function Home() {
	const trpc = useTRPC();
	const { t } = useLocale();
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

	const mastery = (mod: string) => {
		const cards = stats.data?.cards.filter((c) => c.module === mod) ?? [];
		const avg = stats.data?.perModule.find((x) => x.module === mod)?.avg ?? 0;
		return { seen: cards.length, avg };
	};

	return (
		<div className="space-y-5">
			{/* hero */}
			<section className="grid items-center gap-4 md:grid-cols-[1.1fr_1fr]">
				<div className="space-y-3">
					<Pill tone="sun">{rankOf(lvl.level)} · Nv {lvl.level}</Pill>
					<h1 className="font-display text-4xl font-bold leading-tight md:text-5xl">
						{m.hello({ name: p?.name ?? "" })}
					</h1>
					<p className="text-lg text-ink-soft">{m.home_intro()}</p>
					<div className="max-w-sm space-y-1">
						<Meter value={lvl.progress} tone="sky" label="XP" />
						<div className="text-xs font-semibold text-ink-soft">
							{p?.xp ?? 0} / {lvl.next} XP
						</div>
					</div>
				</div>
				<div className="relative h-64 overflow-hidden rounded-3xl border-2 border-b-[6px] border-sawdust bg-stage md:h-72">
					<Stage className="absolute inset-0" view={{ position: [0, 4.2, 5.2] }} enableZoom={false} floorY={-0.35}>
						<LogRound speciesId={hero.id} position={[0, 0, 0]} scale={0.9} spin={0.25} magnify={2.6} />
					</Stage>
					<div className="pointer-events-none absolute bottom-2 left-2 rounded-2xl bg-paper/90 px-3 py-1 font-display font-semibold shadow-chunky-sm">
						{t(hero.names)} <i className="text-sm font-normal text-ink-soft">{hero.latin}</i>
					</div>
				</div>
			</section>

			{/* daily */}
			<Card tone="tomato" className="flex flex-wrap items-center gap-3">
				<div className="text-4xl">📅</div>
				<div className="min-w-0 flex-1">
					<div className="font-display text-xl font-bold">{m.module_daily()}</div>
					<div className="text-sm opacity-90">{daily.data ? m.daily_done_short({ grid: daily.data.grid }) : m.daily_tag()}</div>
				</div>
				<Link to="/play/$module" params={{ module: "daily" }} onClick={() => play("click")}>
					<Button tone="paper" sound={null}>
						{daily.data ? m.see_result() : m.play()} <ArrowRight className="size-4" />
					</Button>
				</Link>
			</Card>

			{due > 0 && (
				<div className="flex items-center gap-2 rounded-2xl bg-grape/10 px-4 py-2 font-semibold text-grape">
					<RotateCcw className="size-4" /> {m.due_reviews({ count: due })}
				</div>
			)}

			{/* modules */}
			<section className="grid gap-4 md:grid-cols-2">
				{MODULES.map((mod) => {
					const ms = mastery(mod.id);
					return (
						<Card key={mod.id} className="relative flex animate-pop flex-col gap-3 overflow-hidden">
							<div className="flex items-center gap-3">
								<div className={clsx("grid size-14 place-items-center rounded-2xl text-3xl shadow-chunky-sm", toneBg[mod.tone])}>
									{mod.emoji}
								</div>
								<div>
									<h2 className="font-display text-xl font-bold leading-tight">{mod.title()}</h2>
									<div className="text-xs font-semibold text-ink-soft">
										{m.lessons_done({
											done: COURSE.filter((l) => l.module === mod.id && doneLessons.has(l.id)).length,
											total: COURSE.filter((l) => l.module === mod.id).length,
										})}
										{ms.seen ? ` · ${m.mastery({ pct: Math.round(ms.avg * 100) })}` : ""}
									</div>
								</div>
							</div>
							<p className="flex-1 text-sm text-ink-soft">{mod.tagline()}</p>
							<Meter value={ms.avg} tone={mod.tone} label={mod.title()} />
							<div className="flex gap-2">
								<Link to="/learn/$module" params={{ module: mod.id }} className="flex-1" onClick={() => play("click")}>
									<Button tone={mod.tone} className="w-full" sound={null}>
										<GraduationCap className="size-4" /> {m.learn_mode()}
									</Button>
								</Link>
								<Link to="/play/$module" params={{ module: mod.id }} className="flex-1" onClick={() => play("click")}>
									<Button tone="paper" className="w-full" sound={null}>
										<Play className="size-4" /> {m.review_mode()}
									</Button>
								</Link>
							</div>
						</Card>
					);
				})}
			</section>
		</div>
	);
}
