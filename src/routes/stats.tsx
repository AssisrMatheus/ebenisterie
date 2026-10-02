// avoid-ai-design-ignore-file: I2 — emoji here are game content (module and lesson art, currencies, share grid, ◀ ▶ slider ends), not decoration
import { toolById } from "#/data/tools";
import { MATH_GAMES } from "#/lib/math/questions";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import clsx from "clsx";
import { useState } from "react";
import { Card, Meter } from "#/components/ui";
import { SPECIES } from "#/data/species";
import { useTRPC } from "#/integrations/trpc/react";
import { cutById } from "#/lib/games/cuts";
import { termById } from "#/lib/terms/questions";
import { termModeLabel } from "#/components/terms/text";
import { useLocale } from "#/lib/i18n";
import { levelOf, rankOf } from "#/lib/level";
import { m } from "#/paraglide/messages";
import { moduleTitle } from "./play.$module";

export const Route = createFileRoute("/stats")({ component: Stats });

function lastDays(n: number) {
	const out: string[] = [];
	const d = new Date();
	for (let i = n - 1; i >= 0; i--) {
		const x = new Date(d);
		x.setDate(d.getDate() - i);
		out.push(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`);
	}
	return out;
}

function Activity({ recent }: { recent: { day: string; count: number }[] }) {
	const days = lastDays(7);
	const byDay = new Map(recent.map((r) => [r.day, r.count]));
	const max = Math.max(5, ...recent.map((r) => r.count));
	const [hover, setHover] = useState<string | null>(null);
	const { locale } = useLocale();
	return (
		<figure>
			<figcaption className="mb-3 font-display text-2xl font-extrabold tracking-tight">{m.activity_7d()}</figcaption>
			<div className="flex h-36 items-end gap-[2px] border-b border-ink/15" role="img" aria-label={m.activity_7d()}>
				{days.map((d) => {
					const c = byDay.get(d) ?? 0;
					return (
						<div
							key={d}
							className="relative flex h-full flex-1 items-end"
							onPointerEnter={() => setHover(d)}
							onPointerLeave={() => setHover(null)}
						>
							{hover === d && (
								<div className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-xs font-semibold text-ground">
									{m.answers_count({ count: c })}
								</div>
							)}
							<div
								className={clsx("w-full rounded-t-[2px] transition-all", c ? "bg-ink" : "bg-transparent")}
								style={{ height: `${(c / max) * 100}%` }}
							/>
						</div>
					);
				})}
			</div>
			<div className="mt-1 flex gap-[2px] text-center text-xs text-graphite">
				{days.map((d) => (
					<div key={d} className="flex-1">
						{new Date(`${d}T12:00:00`).toLocaleDateString(locale, { weekday: "short" })}
					</div>
				))}
			</div>
		</figure>
	);
}

function itemLabel(key: string, t: ReturnType<typeof useLocale>["t"]) {
	const [mod, a, b] = key.split(":");
	if (mod === "species") {
		const s = SPECIES.find((x) => x.id === a);
		return s ? t(s.names) : a;
	}
	if (mod === "cuts") return a === "angle" ? m.q_angle() : t(cutById(a).names);
	if (mod === "terms") return `${termById(a)?.term ?? a} · ${termModeLabel(b ?? "def")}`;
	if (mod === "plans") return `${m.q_plan_short()} · ${key.split(":").slice(1).join(" ").replaceAll("_", " ")}`;
	if (mod === "tools") {
		if (a === "name" || a === "job" || a === "part") return t(toolById(b).names);
		return `${moduleTitle("tools")} · ${key.split(":").slice(2).join(" ").replaceAll("_", " ")}`;
	}
	if (mod === "math") {
		const g = MATH_GAMES.find((x) => `math:${x.key}` === key);
		return g ? t(g.title) : key;
	}
	if (a === "naming") return `${m.q_naming_short()} · ${b}`;
	return `${m.q_direction_short()} · ${key.split(":").slice(2).join(" ").replaceAll("_", " ")}`;
}

function Stats() {
	const trpc = useTRPC();
	const { t, locale } = useLocale();
	const stats = useQuery(trpc.progress.stats.queryOptions());
	const profile = useQuery(trpc.profile.get.queryOptions());
	const daily = useQuery(trpc.daily.recent.queryOptions());
	const p = profile.data;
	const lvl = levelOf(p?.xp ?? 0);
	const cards = [...(stats.data?.cards ?? [])].sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());
	const perItem = new Map((stats.data?.perItem ?? []).map((x) => [x.itemKey, x]));

	return (
		<div className="space-y-8">
			{/* the record card: level on the left, the counters ruled off beside it */}
			<section className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:items-end">
				<div className="space-y-3">
					<h1 className="font-display text-5xl font-extrabold leading-[0.92] tracking-[-0.04em]">{m.nav_stats()}</h1>
					<div className="plaque w-fit py-2.5">
						<div className="text-sm text-sheet/70">{rankOf(lvl.level)}</div>
						<div className="font-display text-4xl font-extrabold leading-none tracking-tight tabular-nums">Nv {lvl.level}</div>
						<div className="text-sm text-sheet/70 tabular-nums">{p?.xp ?? 0} XP</div>
					</div>
				</div>
				<dl className="grid grid-cols-3 divide-x-[1.5px] divide-alloy border-y-[1.5px] border-graphite/50">
					<div className="p-3">
						<dt className="text-base text-graphite">{m.streak()}</dt>
						<dd className="font-display text-5xl font-extrabold leading-none tracking-tight tabular-nums">🔥{p?.streak ?? 0}</dd>
						<dd className="mt-1 text-sm text-graphite">{m.best({ n: p?.bestStreak ?? 0 })}</dd>
					</div>
					<div className="p-3">
						<dt className="text-base text-graphite">{m.shavings()}</dt>
						<dd className="font-display text-5xl font-extrabold leading-none tracking-tight tabular-nums">🪵{p?.shavings ?? 0}</dd>
						<dd className="mt-1 text-sm text-graphite">{m.shavings_hint()}</dd>
					</div>
					<div className="p-3">
						<dt className="text-base text-graphite">{m.due_title()}</dt>
						<dd className="font-display text-5xl font-extrabold leading-none tracking-tight tabular-nums text-crayon-deep">
							{cards.filter((c) => c.isDue).length}
						</dd>
						<dd className="mt-1 text-sm text-graphite">{m.cards_total({ n: cards.length })}</dd>
					</div>
				</dl>
			</section>

			<div className="grid gap-3 md:grid-cols-2">
				<Card>
					<Activity recent={stats.data?.recent ?? []} />
				</Card>
				<Card className="space-y-3">
					<h2 className="font-display text-2xl font-extrabold tracking-tight">{m.accuracy_by_module()}</h2>
					{(["grain", "tools", "cuts", "species", "plans", "math", "terms"] as const).map((mod) => {
						const row = stats.data?.perModule.find((x) => x.module === mod);
						return (
							<div key={mod} className="space-y-1">
								<div className="flex justify-between text-sm font-semibold">
									<span>{moduleTitle(mod)}</span>
									<span>
										{row ? `${Math.round(row.avg * 100)}%` : "—"}{" "}
										<span className="font-normal text-graphite">({row?.count ?? 0})</span>
									</span>
								</div>
								<Meter value={row?.avg ?? 0} tone={row ? "crayon" : "ink"} />
							</div>
						);
					})}
					{!!daily.data?.length && (
						<div>
							<h3 className="mb-1 font-display font-bold">{m.module_daily()}</h3>
							<div className="space-y-0.5 text-sm">
								{daily.data.slice(0, 7).map((d) => (
									<div key={d.day} className="flex justify-between">
										<span className="text-graphite">{d.day}</span>
										<span className="tracking-widest">{d.grid}</span>
									</div>
								))}
							</div>
						</div>
					)}
				</Card>
			</div>

			<Card>
				<h2 className="mb-1 font-display text-2xl font-extrabold tracking-tight">{m.memory_title()}</h2>
				<p className="mb-3 text-sm text-graphite">{m.memory_body()}</p>
				{cards.length === 0 ? (
					<p className="text-sm">{m.no_cards()}</p>
				) : (
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-sm text-graphite">
									<th className="py-1 pr-2">{m.item()}</th>
									<th className="py-1 pr-2">{m.next_review()}</th>
									<th className="py-1 pr-2">{m.stability()}</th>
									<th className="py-1">{m.accuracy()}</th>
								</tr>
							</thead>
							<tbody>
								{cards.map((c) => {
									const it = perItem.get(c.key);
									return (
										<tr key={c.key} className="border-t border-alloy">
											<td className="py-1.5 pr-2 font-semibold">{itemLabel(c.key, t)}</td>
											<td className={clsx("py-1.5 pr-2", c.isDue && "font-bold text-ink")}>
												{c.isDue ? m.now() : new Date(c.due).toLocaleString(locale, { dateStyle: "short", timeStyle: "short" })}
											</td>
											<td className="py-1.5 pr-2 tabular-nums">{m.days_n({ n: c.stability.toFixed(1) })}</td>
											<td className="py-1.5 tabular-nums">{it ? `${Math.round(it.avg * 100)}%` : "—"}</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				)}
			</Card>
		</div>
	);
}
