import { useId, useMemo } from "react";
import { type DataLang, useLocale } from "#/lib/i18n";
import { PLAN, type Units } from "#/lib/plans/conventions";
import type { Furniture, Part } from "#/lib/plans/model";
import { projectView, type ViewName } from "#/lib/plans/project";
import {
	type BuildOpts,
	buildView,
	type CutPlaneMark,
	type DimsMode,
	type Highlight,
	Paper,
	pad,
	scaleFor,
	useFitTextScale,
	viewBoxOf,
} from "./draw";

export interface PlanViewProps {
	furniture: Furniture;
	view: ViewName;
	/** part id, role, `repere:N`, `letter:X`, or a list of those */
	highlight?: Highlight;
	onPartClick?: (p: Part) => void;
	showHidden?: boolean;
	showCenterLines?: boolean;
	dims?: DimsMode;
	/** where dimensions go (default: widths below, heights on the left) */
	dimSides?: Partial<BuildOpts["dimSides"]>;
	/** part names next to the letters */
	labels?: boolean;
	/** circled letters (A, B, C…) identifying the parts */
	repereBubbles?: boolean;
	bubbleSide?: "left" | "right" | "both";
	/** horizontally mirrored drawing (for "which view is wrong?" exercises) */
	mirror?: boolean;
	/** draw a cutting-plane line (A-A) on this view */
	cutPlane?: CutPlaneMark;
	lang?: DataLang;
	units?: Units;
	/** true = conventional title, string = custom title */
	title?: boolean | string;
	grid?: boolean;
	textScale?: number;
	className?: string;
}

/** One orthographic view as a responsive SVG. */
export function PlanView({
	furniture,
	view,
	highlight,
	onPartClick,
	showHidden = true,
	showCenterLines = true,
	dims = "overall",
	dimSides,
	labels = false,
	repereBubbles = false,
	bubbleSide = "both",
	mirror = false,
	cutPlane,
	lang: langProp,
	units,
	title = false,
	grid = false,
	textScale: textScaleProp,
	className,
}: PlanViewProps) {
	const { lang: ctxLang } = useLocale();
	const lang = langProp ?? ctxLang;
	const idp = useId().replace(/:/g, "");
	const pr = useMemo(
		() => projectView(furniture, view, { mirror }),
		[furniture, view, mirror],
	);
	const b = pr.bounds;
	const u = scaleFor(Math.max(b.x1 - b.x0, b.y1 - b.y0), PLAN.viewExtent);
	const { ref, textScale } = useFitTextScale(
		(b.x1 - b.x0) / u + (repereBubbles || labels ? 60 : 30),
		textScaleProp,
	);
	const ttl = title === true ? PLAN.titles[view][lang] : title || null;
	const built = buildView(
		pr,
		{ u, lang, units: units ?? furniture.units ?? PLAN.units, idp, textScale },
		{
			highlight,
			onPartClick,
			showHidden,
			showCenterLines,
			dims,
			dimSides: { h: "bottom", v: "left", ...dimSides },
			bubbles: repereBubbles,
			labels,
			bubbleSide,
			cutPlane,
			title: ttl,
			section: false,
		},
	);
	const box = pad(built.bounds, 4 * u);
	return (
		<svg
			ref={ref}
			viewBox={viewBoxOf(box)}
			className={className ?? "h-auto w-full"}
			style={{ display: "block" }}
			shapeRendering="geometricPrecision"
			role="img"
			aria-label={ttl ?? PLAN.titles[view][lang]}
		>
			<Paper box={box} u={u} grid={grid} idp={idp} />
			{built.node}
		</svg>
	);
}
