import { useId, useMemo } from "react";
import { type DataLang, useLocale } from "#/lib/i18n";
import { PLAN, type Units } from "#/lib/plans/conventions";
import type { Furniture, Part } from "#/lib/plans/model";
import { type SectionPlane, sectionView } from "#/lib/plans/project";
import {
	buildView,
	type DimsMode,
	type Highlight,
	Paper,
	pad,
	scaleFor,
	useFitTextScale,
	viewBoxOf,
} from "./draw";

export interface SectionViewProps {
	furniture: Furniture;
	plane: SectionPlane;
	/** direction of sight along the plane axis (−1: looking toward −axis, e.g. from the front for z) */
	look: 1 | -1;
	highlight?: Highlight;
	onPartClick?: (p: Part) => void;
	/** letter of the cutting plane; title becomes « COUPE AA » */
	label?: string;
	dims?: DimsMode;
	/** hidden lines are only drawn in sections when they add clarity (default off) */
	showHidden?: boolean;
	repereBubbles?: boolean;
	labels?: boolean;
	lang?: DataLang;
	units?: Units;
	title?: boolean | string;
	grid?: boolean;
	textScale?: number;
	className?: string;
}

/** Section (coupe): cut faces with thick outlines + material symbols, visible edges beyond. */
export function SectionView({
	furniture,
	plane,
	look,
	highlight,
	onPartClick,
	label = "A",
	dims = "overall",
	showHidden = false,
	repereBubbles = false,
	labels = false,
	lang: langProp,
	units,
	title = true,
	grid = false,
	textScale: textScaleProp,
	className,
}: SectionViewProps) {
	const { lang: ctxLang } = useLocale();
	const lang = langProp ?? ctxLang;
	const idp = useId().replace(/:/g, "");
	const pr = useMemo(
		() => sectionView(furniture, plane, look),
		[furniture, plane, look],
	);
	const b = pr.bounds;
	const u = scaleFor(Math.max(b.x1 - b.x0, b.y1 - b.y0), PLAN.viewExtent);
	const { ref, textScale } = useFitTextScale(
		(b.x1 - b.x0) / u + (repereBubbles || labels ? 60 : 30),
		textScaleProp,
	);
	const ttl =
		title === true
			? `${PLAN.titles.section[lang]} ${label}${label}`
			: title || null;
	const built = buildView(
		pr,
		{ u, lang, units: units ?? furniture.units ?? PLAN.units, idp, textScale },
		{
			highlight,
			onPartClick,
			showHidden,
			showCenterLines: false,
			dims,
			dimSides: { h: "bottom", v: "left" },
			bubbles: repereBubbles,
			labels,
			bubbleSide: "both",
			title: ttl,
			section: true,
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
			aria-label={ttl ?? "section"}
		>
			<Paper box={box} u={u} grid={grid} idp={idp} />
			{built.node}
		</svg>
	);
}
