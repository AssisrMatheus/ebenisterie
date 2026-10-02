import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { PathNode } from "#/components/learn/PathNode";
import { z } from "zod";
import { Card, Meter } from "#/components/ui";
import { COURSE, UNITS } from "#/data/course";
import { useTRPC } from "#/integrations/trpc/react";
import { unlockAll } from "#/lib/devFlags";
import { useLocale } from "#/lib/i18n";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";
import { MODULE_TONE, moduleTitle } from "./play.$module";

export const Route = createFileRoute("/learn/$module")({
	params: {
		parse: (p) => ({ module: z.enum(["grain", "tools", "cuts", "species", "plans", "math", "terms"]).parse(p.module) }),
		stringify: (p) => ({ module: p.module }),
	},
	component: LearnPath,
});


/** Duolingo-style winding path of lessons, grouped in units, unlocking in order. */
function LearnPath() {
	const { module } = Route.useParams();
	const { t } = useLocale();
	const trpc = useTRPC();
	const navigate = useNavigate();
	const progress = useQuery(trpc.learn.progress.queryOptions());
	const [open, setOpen] = useState<string | null>(null);
	const done = new Map((progress.data ?? []).map((p) => [p.lessonId, p]));
	const lessons = COURSE.filter((l) => l.module === module);
	const units = UNITS.filter((u) => u.module === module).sort((a, b) => a.index - b.index);
	const unlocked = unlockAll();
	const firstOpen = unlocked ? -1 : lessons.findIndex((l) => !done.has(l.id));
	const tone = MODULE_TONE[module];
	const doneCount = lessons.filter((l) => done.has(l.id)).length;

	return (
		<div className="mx-auto max-w-xl space-y-4">
			<div className="flex items-center gap-2">
				<Link to="/" className="inline-flex items-center gap-1 font-semibold text-ink-soft">
					<ArrowLeft className="size-4" /> {m.home()}
				</Link>
			</div>
			<Card tone={tone} className="space-y-2">
				<div className="text-xs font-semibold uppercase tracking-widest opacity-80">{m.learn_mode()}</div>
				<h1 className="font-display text-3xl font-bold">{moduleTitle(module)}</h1>
				<Meter value={lessons.length ? doneCount / lessons.length : 0} tone="paper" />
				<div className="text-sm font-semibold">{m.lessons_done({ done: doneCount, total: lessons.length })}</div>
				{unlocked && <div className="w-fit rounded-full bg-paper/25 px-2 py-0.5 text-xs font-semibold">🔓 {m.unlock_all_on()}</div>}
			</Card>

			{units.map((u) => {
				const ul = lessons.filter((l) => l.unit === u.index);
				return (
					<section key={u.index} className="space-y-4">
						<div className="rounded-2xl border-2 border-b-4 border-sawdust bg-paper px-4 py-3">
							<div className="text-xs font-semibold uppercase tracking-widest text-ink-soft">{m.unit_n({ n: u.index + 1 })}</div>
							<div className="font-display text-xl font-bold">{t(u.title)}</div>
							<div className="text-sm text-ink-soft">{t(u.goal)}</div>
						</div>
						<div className="relative flex flex-col items-center gap-5 py-2">
							{ul.map((l) => {
								const idx = lessons.indexOf(l);
								return (
									<PathNode
										key={l.id}
										lesson={l}
										tone={tone}
										offset={Math.sin(idx * 1.25) * 90}
										prog={done.get(l.id)}
										locked={firstOpen !== -1 && idx > firstOpen}
										current={idx === firstOpen}
										open={open === l.id}
										onOpenChange={(o) => setOpen(o ? l.id : null)}
										onStart={() => void navigate({ to: "/lesson/$lessonId", params: { lessonId: l.id } })}
									/>
								);
							})}
						</div>
					</section>
				);
			})}

			<Link to="/play/$module" params={{ module }} className="block" onClick={() => play("click")}>
				<Card className="flex items-center gap-3">
					<div className="grid size-12 place-items-center rounded-2xl bg-grape text-2xl text-white">🔁</div>
					<div>
						<div className="font-display text-lg font-bold">{m.review_node()}</div>
						<div className="text-sm text-ink-soft">{m.review_mode()} · {moduleTitle(module)}</div>
					</div>
				</Card>
			</Link>
		</div>
	);
}

