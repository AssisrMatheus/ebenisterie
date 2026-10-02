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
			<figcaption className="mb-2 font-display text-lg font-bold">{m.activity_7d()}</figcaption>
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
								<div className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-xs font-semibold text-cream">
									{m.answers_count({ count: c })}
								</div>
							)}
							<div
								className={clsx("w-full rounded-t-[4px] transition-all", c ? "bg-sky" : "bg-transparent")}
								style={{ height: `${(c / max) * 100}%` }}
							/>
						</div>
					);
				})}
			</div>
			<div className="mt-1 flex gap-[2px] text-center text-xs text-ink-soft">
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
		<div className="space-y-4">
			<h1 className="font-display text-3xl font-bold">{m.nav_stats()}</h1>
			<div className="grid grid-cols-2 gap-3 md:grid-cols-4">
				<Card tone="sky">
					<div className="text-xs font-semibold opacity-90">{rankOf(lvl.level)}</div>
					<div className="font-display text-3xl font-bold">Nv {lvl.level}</div>
					<div className="text-xs opacity-90">{p?.xp ?? 0} XP</div>
				</Card>
				<Card tone="tomato">
					<div className="text-xs font-semibold opacity-90">{m.streak()}</div>
					<div className="font-display text-3xl font-bold">🔥 {p?.streak ?? 0}</div>
					<div className="text-xs opacity-90">{m.best({ n: p?.bestStreak ?? 0 })}</div>
				</Card>
				<Card tone="sun">
					<div className="text-xs font-semibold">{m.shavings()}</div>
					<div className="font-display text-3xl font-bold">🪵 {p?.shavings ?? 0}</div>
					<div className="text-xs">{m.shavings_hint()}</div>
				</Card>
				<Card tone="leaf">
					<div className="text-xs font-semibold opacity-90">{m.due_title()}</div>
					<div className="font-display text-3xl font-bold">{cards.filter((c) => c.isDue).length}</div>
					<div className="text-xs opacity-90">{m.cards_total({ n: cards.length })}</div>
				</Card>
			</div>

			<div className="grid gap-3 md:grid-cols-2">
				<Card>
					<Activity recent={stats.data?.recent ?? []} />
				</Card>
				<Card className="space-y-3">
					<h2 className="font-display text-lg font-bold">{m.accuracy_by_module()}</h2>
					{(["grain", "tools", "cuts", "species", "plans", "math", "terms"] as const).map((mod) => {
						const row = stats.data?.perModule.find((x) => x.module === mod);
						return (
							<div key={mod} className="space-y-1">
								<div className="flex justify-between text-sm font-semibold">
									<span>{moduleTitle(mod)}</span>
									<span>
										{row ? `${Math.round(row.avg * 100)}%` : "—"}{" "}
										<span className="font-normal text-ink-soft">({row?.count ?? 0})</span>
									</span>
								</div>
								<Meter value={row?.avg ?? 0} tone={mod === "grain" ? "sky" : mod === "tools" ? "tomato" : mod === "cuts" ? "sun" : mod === "plans" ? "grape" : mod === "math" ? "teal" : mod === "terms" ? "rose" : "leaf"} />
							</div>
						);
					})}
					{!!daily.data?.length && (
						<div>
							<h3 className="mb-1 font-display font-bold">{m.module_daily()}</h3>
							<div className="space-y-0.5 text-sm">
								{daily.data.slice(0, 7).map((d) => (
									<div key={d.day} className="flex justify-between">
										<span className="text-ink-soft">{d.day}</span>
										<span className="tracking-widest">{d.grid}</span>
									</div>
								))}
							</div>
						</div>
					)}
				</Card>
			</div>

			<Card>
				<h2 className="mb-1 font-display text-lg font-bold">{m.memory_title()}</h2>
				<p className="mb-3 text-sm text-ink-soft">{m.memory_body()}</p>
				{cards.length === 0 ? (
					<p className="text-sm">{m.no_cards()}</p>
				) : (
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-xs uppercase tracking-wide text-ink-soft">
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
										<tr key={c.key} className="border-t border-sawdust">
											<td className="py-1.5 pr-2 font-semibold">{itemLabel(c.key, t)}</td>
											<td className={clsx("py-1.5 pr-2", c.isDue && "font-bold text-tomato-dark")}>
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
