import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Network, RotateCcw } from "lucide-react";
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
import { moduleTitle } from "./play.$module";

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
	const doneCount = lessons.filter((l) => done.has(l.id)).length;

	return (
		<div className="mx-auto max-w-xl space-y-8">
			<header className="space-y-4">
				<Link to="/" className="inline-flex items-center gap-1 font-display text-sm font-bold text-graphite hover:text-ink">
					<ArrowLeft className="size-4" /> {m.home()}
				</Link>
				<h1 className="font-display text-5xl font-extrabold leading-[0.92] tracking-[-0.04em] text-balance">{moduleTitle(module)}</h1>
				<div className="space-y-1.5">
					<Meter value={lessons.length ? doneCount / lessons.length : 0} label={m.progress()} />
					<div className="flex justify-between font-display text-sm font-bold tabular-nums text-graphite">
						<span>{m.lessons_done({ done: doneCount, total: lessons.length })}</span>
						{unlocked && <span>🔓 {m.unlock_all_on()}</span>}
					</div>
				</div>
			</header>

			{units.map((u) => {
				const ul = lessons.filter((l) => l.unit === u.index);
				return (
					<section key={u.index} className="space-y-6">
						<div className="plaque py-3.5">
							<div className="text-sm text-sheet/65">{m.unit_n({ n: u.index + 1 })}</div>
							<div className="font-display text-2xl font-extrabold leading-tight tracking-tight">{t(u.title)}</div>
							<div className="text-base leading-snug text-sheet/80">{t(u.goal)}</div>
						</div>
						<div className="relative flex flex-col items-center gap-7 pt-10 pb-2">
							{ul.map((l) => {
								const idx = lessons.indexOf(l);
								return (
									<PathNode
										key={l.id}
										lesson={l}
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

			{module === "species" && (
				<Link to="/play/$module" params={{ module: "key" }} className="block" onClick={() => play("click")}>
					<Card className="flex items-center gap-4">
						<Network className="size-8 shrink-0 text-crayon-deep" />
						<div>
							<div className="font-display text-xl font-extrabold tracking-tight">{m.module_key()}</div>
							<div className="text-base text-graphite">{m.module_key_tag()}</div>
						</div>
					</Card>
				</Link>
			)}

			<Link to="/play/$module" params={{ module }} className="block" onClick={() => play("click")}>
				<Card className="flex items-center gap-4">
					<RotateCcw className="size-8 shrink-0 text-crayon-deep" />
					<div>
						<div className="font-display text-xl font-extrabold tracking-tight">{m.review_node()}</div>
						<div className="text-base text-graphite">{m.review_mode()}, {moduleTitle(module)}</div>
					</div>
				</Card>
			</Link>
		</div>
	);
}
