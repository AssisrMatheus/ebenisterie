import { type ReactNode, useId, useMemo } from "react";
import { type DataLang, useLocale } from "#/lib/i18n";
import { PLAN, type SheetView, type Units } from "#/lib/plans/conventions";
import {
	bom,
	type Furniture,
	KIND_NAMES,
	materialName,
	type Part,
	rowLabel,
} from "#/lib/plans/model";
import { type Projection, projectView } from "#/lib/plans/project";
import { type Box, emptyBox, grow, textWidth } from "./Dimension";
import {
	assignLetters,
	type BuildOpts,
	type Built,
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
import { buildIso } from "./IsoView";

const C = PLAN.colors;

export interface CartoucheInfo {
	title?: string;
	date?: string;
	scale?: string;
	drawnBy?: string;
}

export interface SheetProps {
	furniture: Furniture;
	/** views to draw, arranged per PLAN.projection / PLAN.arrangement (default face + dessus + côté droit) */
	views?: SheetView[];
	highlight?: Highlight;
	onPartClick?: (p: Part) => void;
	showHidden?: boolean;
	showCenterLines?: boolean;
	dims?: DimsMode;
	/** circled letters (each letter drawn once, in the view where the part is best seen) */
	repereBubbles?: boolean;
	/** part names next to the letters */
	labels?: boolean;
	/** view titles (« VUE DE FACE (ÉLÉVATION) »…) */
	titles?: boolean;
	/** isometric thumbnail in the free quadrant */
	iso?: boolean;
	/** title block, bottom-right */
	cartouche?: boolean | CartoucheInfo;
	/** letter legend (A : Plateau…) above / beside the cartouche */
	legend?: boolean;
	/** thin « lignes de rappel » between aligned views */
	projectionLines?: boolean;
	/** cutting-plane line drawn on one of the views */
	cutPlane?: CutPlaneMark & { view: SheetView };
	/** draw an attention frame around one view (lessons / "name this view") */
	frameView?: SheetView | null;
	/** colour of the frame (default sun yellow) */
	frameColor?: string;
	/** make whole views tappable */
	onViewClick?: (v: SheetView) => void;
	/** numbered badge on each listed view (match steps) */
	viewBadges?: Partial<Record<SheetView, string>>;
	lang?: DataLang;
	units?: Units;
	grid?: boolean;
	textScale?: number;
	className?: string;
}

interface Placed {
	key: SheetView;
	pr: Projection;
	built: Built;
	dx: number;
	dy: number;
	col: number;
	row: number;
}

const tr = (b: Box, dx: number, dy: number): Box => ({
	x0: b.x0 + dx,
	y0: b.y0 + dy,
	x1: b.x1 + dx,
	y1: b.y1 + dy,
});
const overlaps = (a: Box, b: Box) =>
	a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** Truncated-cone projection symbol (North-American: circles left, trapezoid right, small base right). */
function ProjectionSymbol({
	x,
	y,
	u,
	method,
}: {
	x: number;
	y: number;
	u: number;
	method: "third" | "first";
}) {
	const R = 2.2 * u;
	const r = 1.1 * u;
	const sw = PLAN.lines.visible.width * u * 0.6;
	const circles = (cx: number) => (
		<>
			<circle
				cx={cx}
				cy={y}
				r={R}
				fill="none"
				stroke={C.ink}
				strokeWidth={sw}
			/>
			<circle
				cx={cx}
				cy={y}
				r={r}
				fill="none"
				stroke={C.ink}
				strokeWidth={sw}
			/>
		</>
	);
	const trap = (x0: number, smallRight: boolean) => {
		const w = 4.4 * u;
		const [lh, rh] = smallRight ? [R, r] : [r, R];
		return (
			<path
				d={`M${x0},${y - lh}L${x0 + w},${y - rh}L${x0 + w},${y + rh}L${x0},${y + lh}Z`}
				fill="none"
				stroke={C.ink}
				strokeWidth={sw}
			/>
		);
	};
	return method === "third" ? (
		<g>
			{circles(x + R)}
			{trap(x + 2 * R + 1.6 * u, true)}
		</g>
	) : (
		<g>
			{trap(x, false)}
			{circles(x + 4.4 * u + 1.6 * u + R)}
		</g>
	);
}

/**
 * A drawing sheet: views arranged by projection convention, titles, optional isometric thumbnail,
 * letter legend and title block (cartouche) in the bottom-right corner.
 */
export function Sheet({
	furniture: f,
	views = PLAN.defaultViews,
	highlight,
	onPartClick,
	showHidden = true,
	showCenterLines = true,
	dims = "overall",
	repereBubbles = true,
	labels = false,
	titles = true,
	iso = true,
	cartouche = true,
	legend = true,
	projectionLines = false,
	cutPlane,
	frameView,
	frameColor,
	onViewClick,
	viewBadges,
	lang: langProp,
	units: unitsProp,
	grid = false,
	textScale: textScaleProp,
	className,
}: SheetProps) {
	const { lang: ctxLang } = useLocale();
	const lang = langProp ?? ctxLang;
	const units = unitsProp ?? f.units ?? PLAN.units;
	const idp = useId().replace(/:/g, "");
	const arr = PLAN.arrangement[PLAN.projection];
	const list = useMemo(
		() =>
			[...new Set<SheetView>(["face", ...views])].filter((v) =>
				views.includes(v),
			),
		[views],
	);
	const projections = useMemo(
		() => list.map((v) => ({ key: v, pr: projectView(f, v) })),
		[f, list],
	);

	// one scale for the whole sheet
	const [W, H, D] = f.size;
	const g = PLAN.viewGap;
	const widthOf = (v: SheetView) =>
		v === "cote_droit" || v === "cote_gauche" ? D : W;
	const heightOf = (v: SheetView) =>
		v === "dessus" || v === "dessous" ? D : H;
	const rowW = list
		.filter((v) => arr[v][1] === 0)
		.reduce((s, v) => s + widthOf(v), 0);
	const colH = list
		.filter((v) => arr[v][0] === 0)
		.reduce((s, v) => s + heightOf(v), 0);
	const u = scaleFor(Math.max(rowW, colH), PLAN.sheetExtent);
	const gap = g * u;
	const rowCount = list.filter((v) => arr[v][1] === 0).length;
	const { ref, textScale } = useFitTextScale(
		rowW / u + rowCount * 40 + (iso && rowCount < 2 ? 60 : 20),
		textScaleProp,
	);
	const letters = repereBubbles || labels ? assignLetters(projections) : null;

	const placed: Placed[] = projections.map(({ key, pr }) => {
		const [col, row] = arr[key];
		const leftOfFace = col < 0;
		// each dimension once: width & height on the front view, depth on the side view
		// (or on the top / bottom view when no side view is drawn)
		const hasSide = list.some((v) => arr[v][1] === 0 && arr[v][0] !== 0);
		const dimSides: BuildOpts["dimSides"] =
			row !== 0
				? { h: null, v: hasSide ? null : "left" }
				: col === 0
					? { h: "bottom", v: "left" }
					: { h: "bottom", v: null };
		const built = buildView(
			pr,
			{ u, lang, units, idp: `${idp}-${key}`, textScale },
			{
				highlight,
				onPartClick,
				showHidden,
				showCenterLines,
				dims,
				dimSides,
				bubbles: repereBubbles,
				labels,
				bubbleReperes: letters?.get(key) ?? new Set(),
				bubbleSide: leftOfFace ? "left" : "right",
				cutPlane: cutPlane && cutPlane.view === key ? cutPlane : undefined,
				title: titles ? PLAN.titles[key][lang] : null,
				section: false,
			},
		);
		return { key, pr, built, dx: 0, dy: 0, col, row };
	});

	// place: face at origin, same-row views side by side (shared heights), same-column stacked (shared widths)
	const face = placed.find((p) => p.key === "face")!;
	const row0 = placed.filter((p) => p.row === 0).sort((a, b) => a.col - b.col);
	const col0 = placed.filter((p) => p.col === 0).sort((a, b) => a.row - b.row);
	const fi = row0.indexOf(face);
	for (let i = fi + 1; i < row0.length; i++) {
		const prev = row0[i - 1];
		row0[i].dx = prev.built.bounds.x1 + prev.dx + gap - row0[i].built.bounds.x0;
	}
	for (let i = fi - 1; i >= 0; i--) {
		const next = row0[i + 1];
		row0[i].dx = next.built.bounds.x0 + next.dx - gap - row0[i].built.bounds.x1;
	}
	const fj = col0.indexOf(face);
	for (let i = fj - 1; i >= 0; i--) {
		const below = col0[i + 1];
		col0[i].dy =
			below.built.bounds.y0 + below.dy - gap - col0[i].built.bounds.y1;
	}
	for (let i = fj + 1; i < col0.length; i++) {
		const above = col0[i - 1];
		col0[i].dy =
			above.built.bounds.y1 + above.dy + gap - col0[i].built.bounds.y0;
	}
	// resolve overlaps between the column views and the row views
	for (const p of col0) {
		if (p === face) continue;
		for (const q of row0) {
			if (q === face) continue;
			const a = tr(p.built.bounds, p.dx, p.dy);
			const b = tr(q.built.bounds, q.dx, q.dy);
			if (overlaps(a, b))
				p.dy += p.row < 0 ? b.y0 - gap - a.y1 : b.y1 + gap - a.y0;
		}
	}

	const content = emptyBox();
	for (const p of placed) {
		const b = tr(p.built.bounds, p.dx, p.dy);
		grow(content, b.x0, b.y0, b.x1, b.y1);
	}

	const extra: ReactNode[] = [];

	// lignes de rappel
	if (projectionLines) {
		const d: string[] = [];
		const fg = tr(face.built.geom, face.dx, face.dy);
		for (const p of placed) {
			if (p === face) continue;
			const pg = tr(p.built.geom, p.dx, p.dy);
			const e = PLAN.lines.extension.gap * u;
			if (p.col === 0) {
				const [y0, y1] =
					p.row < 0 ? [pg.y1 + e, fg.y0 - e] : [fg.y1 + e, pg.y0 - e];
				for (const x of [fg.x0, fg.x1]) d.push(`M${x},${y0}V${y1}`);
			} else if (p.row === 0) {
				const [x0, x1] =
					p.col > 0 ? [fg.x1 + e, pg.x0 - e] : [pg.x1 + e, fg.x0 - e];
				for (const y of [fg.y0, fg.y1]) d.push(`M${x0},${y}H${x1}`);
			}
		}
		extra.push(
			<path
				key="rappel"
				d={d.join("")}
				stroke={C.inkSoft}
				strokeOpacity={0.55}
				strokeWidth={PLAN.lines.projection.width * u}
				fill="none"
			/>,
		);
	}

	// isometric thumbnail in the free quadrant (right of the upper views, above the right-hand views)
	if (iso) {
		const upper = placed
			.filter((p) => p.col === 0 && p.row < 0)
			.map((p) => tr(p.built.bounds, p.dx, p.dy));
		const rightRow = placed
			.filter((p) => p.row === 0 && p.col > 0)
			.map((p) => tr(p.built.bounds, p.dx, p.dy));
		const fb = tr(face.built.bounds, face.dx, face.dy);
		const x0 = Math.max(fb.x1, ...upper.map((b) => b.x1)) + gap;
		const x1 = Math.max(x0 + 50 * u, ...rightRow.map((b) => b.x1));
		const y1 = Math.min(fb.y0, ...rightRow.map((b) => b.y0)) - gap * 0.6;
		const y0 = Math.min(y1 - 40 * u, ...upper.map((b) => b.y0));
		const ib = buildIso(f, { highlight, onPartClick, lang });
		const bw = ib.box.x1 - ib.box.x0;
		const bh = ib.box.y1 - ib.box.y0;
		const th = PLAN.text.title * textScale * u;
		const availH = y1 - y0 - (titles ? th * 2.4 : 0);
		const s = Math.min((x1 - x0) / bw, availH / bh);
		const w = bw * s;
		const h = bh * s;
		const ox = x0 + (x1 - x0 - w) / 2;
		const oy = y0 + (availH - h) / 2;
		const inner = buildIso(f, { highlight, onPartClick, lang, strokeU: u / s });
		extra.push(
			<g key="iso">
				<g
					transform={`translate(${ox - ib.box.x0 * s} ${oy - ib.box.y0 * s}) scale(${s})`}
				>
					{inner.node}
				</g>
				{titles && (
					<text
						x={ox + w / 2}
						y={oy + h + th * 1.9}
						textAnchor="middle"
						fontFamily={PLAN.text.font}
						fontWeight={800}
						fontSize={th * 0.85}
						fill={C.inkSoft}
					>
						{PLAN.titles.iso[lang]}
					</text>
				)}
			</g>,
		);
		grow(content, ox, oy, ox + w, oy + h + (titles ? th * 2.4 : 0));
	}

	// bottom band: legend + cartouche, bottom-right
	const rows = bom(f);
	if (cartouche || legend) {
		const info: CartoucheInfo = typeof cartouche === "object" ? cartouche : {};
		const cw = 92 * u * textScale;
		const rh = 6.5 * u * textScale;
		const ch = rh * 4.7;
		const ts = PLAN.text.cartouche * textScale * u;
		const ls = ts * 0.72;
		const x1 = Math.max(content.x1, content.x0 + cw);
		const y0 = content.y1 + gap;
		const cx0 = x1 - cw;
		const sw = PLAN.lines.visible.width * u * 0.7;
		const thin = PLAN.lines.dimension.width * u;
		let cy0 = y0;
		if (legend && rows.length) {
			const lh = ts * 1.45;
			const items = rows.map(
				(r) =>
					`${r.letter} : ${rowLabel(r, lang)}${r.qty > 1 ? ` (${r.qty})` : ""}`,
			);
			const colW = Math.max(...items.map((s) => textWidth(s, ts))) + 4 * u;
			const leftRoom = cx0 - content.x0 - gap;
			const perColBeside = Math.max(1, Math.floor((ch - lh) / lh));
			const colsBeside = Math.ceil(items.length / perColBeside);
			const beside = colsBeside * colW <= leftRoom;
			const cols = beside ? colsBeside : Math.max(1, Math.floor(cw / colW));
			const perCol = beside ? perColBeside : Math.ceil(items.length / cols);
			const lx0 = beside ? cx0 - gap - cols * colW : cx0;
			const legH = lh * (perCol + 1);
			const ly0 = beside ? y0 + ch - legH : y0;
			extra.push(
				<g key="legend" fontFamily={PLAN.text.font} fill={C.ink}>
					<text x={lx0} y={ly0 + ts} fontSize={ts} fontWeight={800}>
						{PLAN.cartouche.legend[lang]}
					</text>
					{items.map((s, i) => (
						<text
							key={s}
							x={lx0 + Math.floor(i / perCol) * colW}
							y={ly0 + ts + lh * ((i % perCol) + 1)}
							fontSize={ts}
							fontWeight={600}
						>
							{s}
						</text>
					))}
				</g>,
			);
			grow(content, lx0, ly0, lx0 + cols * colW, ly0 + legH);
			if (!beside) cy0 = ly0 + legH + gap * 0.4;
		}
		if (cartouche) {
			const date = info.date ?? new Date().toISOString().slice(0, 10);
			const cell = (
				x: number,
				y: number,
				label: string,
				value: string,
				bold = false,
				big = false,
			) => (
				<g key={`${label}-${x}-${y}`}>
					<text
						x={x + 1.2 * u}
						y={y + ls + 0.9 * u}
						fontSize={ls}
						fill={C.inkSoft}
						fontWeight={700}
					>
						{label.toUpperCase()}
					</text>
					<text
						x={x + 1.2 * u}
						y={y + rh - 1.2 * u + (big ? rh * 0.5 : 0)}
						fontSize={big ? ts * 1.3 : ts}
						fontWeight={bold ? 800 : 600}
						fill={C.ink}
					>
						{value}
					</text>
				</g>
			);
			const half = cw / 2;
			const species = materialName(f.species, lang);
			extra.push(
				<g key="cartouche" fontFamily={PLAN.text.font}>
					<rect
						x={cx0}
						y={cy0}
						width={cw}
						height={ch}
						fill={C.paper}
						stroke={C.ink}
						strokeWidth={sw}
					/>
					<path
						d={`M${cx0},${cy0 + rh * 1.5}H${x1}M${cx0},${cy0 + rh * 2.5}H${x1}M${cx0},${cy0 + rh * 3.5}H${x1}M${cx0 + half},${cy0 + rh * 1.5}V${cy0 + ch}`}
						stroke={C.ink}
						strokeWidth={thin}
					/>
					{cell(
						cx0,
						cy0,
						PLAN.cartouche.title[lang],
						info.title ?? KIND_NAMES[f.kind][lang],
						true,
						true,
					)}
					{cell(cx0, cy0 + rh * 1.5, PLAN.cartouche.material[lang], species)}
					{cell(
						cx0 + half,
						cy0 + rh * 1.5,
						PLAN.cartouche.units[lang],
						units === "in" ? 'po (")' : "mm",
					)}
					{cell(
						cx0,
						cy0 + rh * 2.5,
						PLAN.cartouche.scale[lang],
						info.scale ?? PLAN.cartouche.noScale[lang],
					)}
					{cell(cx0 + half, cy0 + rh * 2.5, PLAN.cartouche.date[lang], date)}
					<text
						x={cx0 + 1.2 * u}
						y={cy0 + rh * 3.5 + ls + 0.9 * u}
						fontSize={ls}
						fill={C.inkSoft}
						fontWeight={700}
					>
						{PLAN.cartouche.projection[PLAN.projection][lang].toUpperCase()}
					</text>
					<ProjectionSymbol
						x={cx0 + 1.5 * u}
						y={cy0 + ch - 2.6 * u}
						u={u * 0.75}
						method={PLAN.projection}
					/>
					{cell(
						cx0 + half,
						cy0 + rh * 3.5,
						PLAN.cartouche.drawnBy[lang],
						info.drawnBy ?? "Ébéniste",
					)}
				</g>,
			);
			grow(content, cx0, cy0, x1, cy0 + ch);
		}
	}

	const frame = pad(content, 5 * u);
	const box = pad(frame, 2.5 * u);
	return (
		<svg
			ref={ref}
			viewBox={viewBoxOf(box)}
			className={className ?? "h-auto w-full"}
			style={{ display: "block" }}
			shapeRendering="geometricPrecision"
			role="img"
			aria-label={KIND_NAMES[f.kind][lang]}
		>
			<Paper box={box} u={u} grid={grid} idp={idp} />
			<rect
				x={frame.x0}
				y={frame.y0}
				width={frame.x1 - frame.x0}
				height={frame.y1 - frame.y0}
				fill="none"
				stroke={C.ink}
				strokeWidth={PLAN.lines.border.width * u}
			/>
			{placed.map((p) => (
				<g key={p.key} transform={`translate(${p.dx} ${p.dy})`}>
					{p.built.node}
					{(frameView === p.key || onViewClick) && (
						<rect
							x={p.built.bounds.x0 - 3 * u}
							y={p.built.bounds.y0 - 3 * u}
							width={p.built.bounds.x1 - p.built.bounds.x0 + 6 * u}
							height={p.built.bounds.y1 - p.built.bounds.y0 + 6 * u}
							rx={4 * u}
							fill={frameView === p.key ? (frameColor ?? "#ffca3a") : "transparent"}
							fillOpacity={frameView === p.key ? 0.16 : 0}
							stroke={frameView === p.key ? (frameColor ?? "#e0a800") : "none"}
							strokeWidth={1.4 * u}
							strokeDasharray={`${6 * u} ${3 * u}`}
							style={onViewClick ? { cursor: "pointer" } : undefined}
							onClick={onViewClick ? () => onViewClick(p.key) : undefined}
						/>
					)}
					{viewBadges?.[p.key] && (
						<g transform={`translate(${p.built.bounds.x0 + 4 * u} ${p.built.bounds.y0 + 4 * u})`}>
							<circle r={9 * u} fill="#ffca3a" stroke={C.ink} strokeWidth={1.2 * u} />
							<text y={3.6 * u} textAnchor="middle" fontSize={11 * u} fontWeight={800} fill={C.ink} fontFamily={PLAN.text.font}>
								{viewBadges[p.key]}
							</text>
						</g>
					)}
				</g>
			))}
			{extra}
		</svg>
	);
}
