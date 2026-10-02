import type { DataLang } from "#/lib/i18n";
import {
	type ArrowStyle,
	formatLength,
	PLAN,
	type Units,
} from "#/lib/plans/conventions";

/** SVG-space point (y down). */
export type SP = [number, number];

export interface Box {
	x0: number;
	y0: number;
	x1: number;
	y1: number;
}

export const emptyBox = (): Box => ({
	x0: Infinity,
	y0: Infinity,
	x1: -Infinity,
	y1: -Infinity,
});

export function grow(b: Box, x0: number, y0: number, x1 = x0, y1 = y0) {
	b.x0 = Math.min(b.x0, x0, x1);
	b.y0 = Math.min(b.y0, y0, y1);
	b.x1 = Math.max(b.x1, x0, x1);
	b.y1 = Math.max(b.y1, y0, y1);
	return b;
}

/** Rough text width, measured on Epilogue at 700 (digits ≈ 0.6 em). */
export function textWidth(s: string, h: number) {
	let w = 0;
	for (const ch of s)
		w +=
			ch === " "
				? 0.25
				: ch === "/"
					? 0.43
					: ch === '"'
						? 0.42
						: /[A-ZÉÈÔÇ]/.test(ch)
							? 0.66
							: 0.6;
	return w * h;
}

const INK = PLAN.colors.ink;

/** Arrowhead with its tip at `tip`, pointing along unit vector `dir` (SVG space). */
export function Arrowhead({
	tip,
	dir,
	u,
	style = PLAN.arrow.style,
}: {
	tip: SP;
	dir: SP;
	u: number;
	style?: ArrowStyle;
}) {
	const L = PLAN.arrow.length * u;
	const W = (PLAN.arrow.width * u) / 2;
	const [dx, dy] = dir;
	const bx = tip[0] - dx * L;
	const by = tip[1] - dy * L;
	const nx = -dy * W;
	const ny = dx * W;
	if (style === "dot")
		return <circle cx={tip[0]} cy={tip[1]} r={0.55 * u} fill={INK} />;
	if (style === "tick") {
		// oblique tick, inclined to the right in the reading direction
		const t = 1.4 * u;
		return (
			<line
				x1={tip[0] - t * 0.7}
				y1={tip[1] + t * 0.7}
				x2={tip[0] + t * 0.7}
				y2={tip[1] - t * 0.7}
				stroke={INK}
				strokeWidth={PLAN.lines.visible.width * u}
			/>
		);
	}
	if (style === "open")
		return (
			<path
				d={`M${bx + nx},${by + ny}L${tip[0]},${tip[1]}L${bx - nx},${by - ny}`}
				fill="none"
				stroke={INK}
				strokeWidth={PLAN.lines.dimension.width * u}
			/>
		);
	return (
		<path
			d={`M${tip[0]},${tip[1]}L${bx + nx},${by + ny}L${bx - nx},${by - ny}Z`}
			fill={INK}
		/>
	);
}

export interface DimensionProps {
	/** feature points on the object (SVG space) */
	a: SP;
	b: SP;
	/** 'h' measures along x, 'v' along y */
	dir: "h" | "v";
	/** coordinate of the dimension line (y for 'h', x for 'v') */
	at: number;
	/** model mm per paper mm */
	u: number;
	/** override the displayed value */
	text?: string;
	/** value in mm (defaults to the distance between a and b) */
	value?: number;
	units?: Units;
	lang?: DataLang;
	/** text height scale */
	textScale?: number;
	/** when the value does not fit, put it beyond this end (default 'hi') */
	outside?: "lo" | "hi";
	color?: string;
}

/**
 * Cote: two extension lines (lignes d'attache, 2 mm gap from the object, 3 mm past the dimension
 * line), a thin dimension line with arrowheads, value centred above the line (vertical values read
 * from the right). When the span is too short, arrows go outside and the value beside.
 */
export function Dimension({
	a,
	b,
	dir,
	at,
	u,
	text,
	value,
	units = "mm",
	lang = "fr",
	textScale = 1,
	color = INK,
	outside = "hi",
}: DimensionProps) {
	const E = PLAN.lines.extension;
	const th = PLAN.text.dim * textScale * u;
	const h = dir === "h";
	const pa = h ? a[0] : a[1];
	const pb = h ? b[0] : b[1];
	const lo = Math.min(pa, pb);
	const hi = Math.max(pa, pb);
	const span = hi - lo;
	const label = text ?? formatLength(value ?? span, units, lang);
	const tw = textWidth(label, th);
	const aL = PLAN.arrow.length * u;
	const arrowsInside = span >= 2 * aL + 1.2 * u;
	const textInside = arrowsInside && span >= tw + 2 * aL + 1.6 * u;

	const ext = (p: SP) => {
		const c = h ? p[1] : p[0];
		const d = at - c;
		if (Math.abs(d) <= E.gap * u) return null;
		const s = Math.sign(d);
		const from = c + s * E.gap * u;
		const to = at + s * E.overshoot * u;
		return h ? `M${p[0]},${from}V${to}` : `M${from},${p[1]}H${to}`;
	};
	const P = (t: number): SP => (h ? [t, at] : [at, t]);
	const segs: string[] = [];
	const ea = ext(
		h ? [lo, pa === lo ? a[1] : b[1]] : [pa === lo ? a[0] : b[0], lo],
	);
	const eb = ext(
		h ? [hi, pa === hi ? a[1] : b[1]] : [pa === hi ? a[0] : b[0], hi],
	);
	if (ea) segs.push(ea);
	if (eb) segs.push(eb);
	const [l0, l1] = arrowsInside ? [lo, hi] : [lo - aL * 1.8, hi + aL * 1.8];
	const p0 = P(l0);
	const p1 = P(l1);
	segs.push(`M${p0[0]},${p0[1]}L${p1[0]},${p1[1]}`);

	const unit: SP = h ? [1, 0] : [0, 1];
	const neg: SP = [-unit[0], -unit[1]];
	const g = PLAN.text.dimGap * u;
	const mid = (lo + hi) / 2;
	let textEl: React.ReactNode;
	const common = {
		fontFamily: PLAN.text.font,
		fontSize: th,
		fontWeight: 700,
		fill: color,
		style: { fontVariantNumeric: "tabular-nums" as const },
	};
	const uni = PLAN.dims.textMode === "unidirectional";
	const off = arrowsInside ? 1.2 * u : aL * 2 + 1 * u;
	const outPos = outside === "lo" ? lo - off : hi + off;
	if (h || uni) {
		const tx = h ? (textInside ? mid : outPos) : 0;
		const anchor = textInside ? "middle" : outside === "lo" ? "end" : "start";
		const ty = h
			? at - g
			: (textInside
					? mid
					: outside === "lo"
						? outPos - th * 0.2
						: outPos + th) +
				th * 0.35;
		const x = h ? tx : at - g;
		textEl = (
			<text x={x} y={ty} textAnchor={h ? anchor : "end"} {...common}>
				{label}
			</text>
		);
	} else {
		// rotated: reads from the right; "above" the line = to its left
		const x = at - g;
		const y = textInside ? mid : outPos;
		textEl = (
			<text
				x={x}
				y={y}
				textAnchor={textInside ? "middle" : outside === "lo" ? "start" : "end"}
				transform={`rotate(-90 ${x} ${y})`}
				{...common}
			>
				{label}
			</text>
		);
	}
	return (
		<g>
			<path
				d={segs.join("")}
				stroke={color}
				strokeWidth={PLAN.lines.dimension.width * u}
				fill="none"
				strokeLinecap="butt"
			/>
			{arrowsInside ? (
				<>
					<Arrowhead tip={P(lo)} dir={neg} u={u} />
					<Arrowhead tip={P(hi)} dir={unit} u={u} />
				</>
			) : (
				<>
					<Arrowhead tip={P(lo)} dir={unit} u={u} />
					<Arrowhead tip={P(hi)} dir={neg} u={u} />
				</>
			)}
			{textEl}
		</g>
	);
}

/** Space a dimension's text takes beyond its line, on the text side (for layout). */
export function dimTextDepth(u: number, textScale = 1) {
	return (PLAN.text.dimGap + PLAN.text.dim * textScale) * u;
}
