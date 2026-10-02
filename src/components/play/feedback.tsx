import type { ReactNode } from "react";
import { speciesById } from "#/lib/games/common";
import { cutById } from "#/lib/games/cuts";
import type { SurfaceName } from "#/lib/games/grain";
import type { L10n } from "#/lib/i18n";
import { m } from "#/paraglide/messages";
import { KeyExplanation } from "#/components/species/KeyGame";
import { isPlanQuestion, planExplain, planTips } from "#/components/plans/planQuestions";
import { zoneName } from "#/components/learn/SawScenes";
import { toolExplain, toolTips } from "#/components/tools/text";
import { isToolQuestion } from "#/lib/games/tools";
import { isMathQuestion } from "#/lib/math/problems";
import { mathGame, mathSolution } from "#/lib/math/questions";
import { TermExplanation } from "#/components/terms/TermGame";
import { termTips } from "#/components/terms/text";
import { isTermQuestion } from "#/lib/terms/questions";
import { type AnyQuestion, assemblyExplain, surfaceLabel } from "./questions";

const ZONE_EXPLAIN = {
	dosse: m.explain_zone_dosse,
	faux_quartier: m.explain_zone_faux_quartier,
	quartier: m.explain_zone_quartier,
	croute: m.explain_zone_croute,
};

type T = (s: L10n | undefined) => string;

/** Up to three progressive tips; each one costs shavings and max score. */
export function tipsFor(q: AnyQuestion, t: T): string[] {
	if (isTermQuestion(q)) return termTips(q, t);
	if (isPlanQuestion(q)) return planTips(q);
	if (isToolQuestion(q)) return toolTips(q, t);
	if (isMathQuestion(q)) return (mathGame(q)?.tips ?? []).map((x) => t(x));
	switch (q.kind) {
		case "naming":
			return [m.tip_naming_1(), m.tip_naming_2(), m.tip_naming_3()];
		case "direction": {
			const first = q.regions[0];
			const axisName = { x: m.axis_red(), y: m.axis_green(), z: m.axis_blue() }[first.answer[1] as "x" | "y" | "z"];
			return [
				m.tip_dir_1(),
				m.tip_dir_2(),
				q.assembly === "board"
					? q.reversing
						? m.tip_dir_3_rev()
						: m.tip_dir_3_same()
					: m.tip_dir_3_axis({ n: 1, axis: axisName }),
			];
		}
		case "cut_id":
			return cutById(q.answer).tips.map((x) => t(x));
		case "angle": {
			const bucket = q.ringAngle < 30 ? "0–30°" : q.ringAngle < 60 ? "30–60°" : "60–90°";
			return [m.tip_angle_1(), m.tip_angle_2(), m.tip_angle_3({ range: bucket })];
		}
		case "species":
			return speciesById(q.answer).tips.map((x) => t(x));
		case "species_key":
			return [m.tip_key_1(), ...speciesById(q.answer).tips.slice(0, 2).map((x) => t(x))];
		case "saw_zone":
			return [m.tip_zone_1(), m.tip_zone_2(), q.target === "croute" ? m.tip_zone_3_croute() : m.tip_zone_3()];
	}
}

const surfaceDef: Record<SurfaceName, () => string> = {
	face: m.def_face,
	chant: m.def_chant,
	bout: m.def_bout,
};

export function Explanation({ q, t }: { q: AnyQuestion; t: T }): ReactNode {
	if (isTermQuestion(q)) return <TermExplanation q={q} t={t} />;
	if (isPlanQuestion(q)) return <p>{planExplain(q)}</p>;
	if (isToolQuestion(q)) return <p>{toolExplain(q, t)}</p>;
	if (isMathQuestion(q)) return <p>{mathSolution(q)}</p>;
	switch (q.kind) {
		case "saw_zone":
			return (
				<p>
					<b>{zoneName(q.target)}</b> — {ZONE_EXPLAIN[q.target]()}
				</p>
			);
		case "naming":
			return (
				<p>
					<b>{surfaceLabel(q.answer)}</b> — {surfaceDef[q.answer]()}
				</p>
			);
		case "direction":
			return (
				<div className="space-y-1">
					<p>{m.explain_dir_rule()}</p>
					{q.assembly !== "board" && <p className="text-sm">{assemblyExplain(q.assembly)}</p>}
					{q.reversing && <p className="font-semibold">{m.explain_planing_reversing()}</p>}
				</div>
			);
		case "cut_id":
		case "angle": {
			const id = q.kind === "cut_id" ? q.answer : q.ringAngle < 30 ? "flat" : q.ringAngle < 60 ? "rift" : "quarter";
			const c = cutById(id);
			return (
				<div className="space-y-1">
					<p>
						<b>{t(c.names)}</b> — {t(c.description)}
					</p>
					<p className="text-sm opacity-80">{t(c.faceLook)}</p>
				</div>
			);
		}
		case "species_key":
			return <KeyExplanation q={q} t={t} />;
		case "species": {
			const s = speciesById(q.answer);
			return (
				<div className="space-y-1">
					<p>
						<b>{t(s.names)}</b> <i className="opacity-70">({s.latin})</i>
					</p>
					<ul className="list-disc space-y-0.5 pl-5 text-sm">
						{s.features.slice(0, 3).map((f) => (
							<li key={f.key}>{t(f.text)}</li>
						))}
					</ul>
				</div>
			);
		}
	}
}
