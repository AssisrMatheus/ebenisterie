import { useMemo } from "react";
import { useLocale } from "#/lib/i18n";
import { PLAN } from "#/lib/plans/conventions";
import {
	type Furniture,
	isHighlighted,
	type Part,
	partLabel,
} from "#/lib/plans/model";
import { isoProject, type P2 } from "#/lib/plans/project";
import type { Box } from "./Dimension";
import type { Highlight } from "./draw";

const C = PLAN.colors;
const HL = { top: "#ffe39a", front: "#ffd35a", right: "#f0bd2c" };

const pts = (ps: P2[]) => ps.map((p) => `${p[0]},${-p[1]}`).join(" ");

/** Isometric drawing (painter's algorithm) in its own coordinates (SVG y down). */
export function buildIso(
	f: Furniture,
	o: {
		highlight?: Highlight;
		onPartClick?: (p: Part) => void;
		explode?: number;
		strokeU?: number;
		lang?: "en" | "pt" | "fr";
	},
) {
	const iso = isoProject(f, { explode: o.explode });
	const b = iso.bounds;
	const box: Box = { x0: b.x0, y0: -b.y1, x1: b.x1, y1: -b.y0 };
	const u =
		o.strokeU ?? Math.max(box.x1 - box.x0, box.y1 - box.y0) / PLAN.viewExtent;
	const sw = PLAN.lines.visible.width * u * 0.8;
	const node = (
		<g strokeLinejoin="round" stroke={C.ink} strokeWidth={sw}>
			{iso.parts.map((ip) => {
				const on = isHighlighted(ip.part, o.highlight);
				const click = o.onPartClick;
				return (
					<g
						key={ip.part.id}
						onClick={
							click
								? (e) => {
										e.stopPropagation();
										click(ip.part);
									}
								: undefined
						}
						style={click ? { cursor: "pointer" } : undefined}
					>
						{o.lang && (
							<title>{`${ip.part.letter} — ${partLabel(ip.part, o.lang)}`}</title>
						)}
						<polygon points={pts(ip.top)} fill={on ? HL.top : C.isoTop} />
						<polygon points={pts(ip.front)} fill={on ? HL.front : C.isoFront} />
						<polygon points={pts(ip.right)} fill={on ? HL.right : C.isoSide} />
					</g>
				);
			})}
		</g>
	);
	return { node, box, u };
}

export interface IsoViewProps {
	furniture: Furniture;
	highlight?: Highlight;
	onPartClick?: (p: Part) => void;
	/** 0..1 exploded view */
	explode?: number;
	className?: string;
	/** paper background */
	background?: boolean;
}

/** Isometric thumbnail of the furniture (3 visible faces lightly shaded). */
export function IsoView({
	furniture,
	highlight,
	onPartClick,
	explode = 0,
	className,
	background = false,
}: IsoViewProps) {
	const { lang } = useLocale();
	const built = useMemo(
		() => buildIso(furniture, { highlight, onPartClick, explode, lang }),
		[furniture, highlight, onPartClick, explode, lang],
	);
	const p = 3 * built.u;
	const bx = built.box;
	return (
		<svg
			viewBox={`${bx.x0 - p} ${bx.y0 - p} ${bx.x1 - bx.x0 + 2 * p} ${bx.y1 - bx.y0 + 2 * p}`}
			className={className ?? "h-auto w-full"}
			style={{ display: "block" }}
			role="img"
			aria-label={PLAN.titles.iso[lang]}
		>
			{background && (
				<rect
					x={bx.x0 - p}
					y={bx.y0 - p}
					width={bx.x1 - bx.x0 + 2 * p}
					height={bx.y1 - bx.y0 + 2 * p}
					fill={C.paper}
				/>
			)}
			{built.node}
		</svg>
	);
}
