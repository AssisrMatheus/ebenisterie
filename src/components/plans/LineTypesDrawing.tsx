import clsx from "clsx";
import type { LineKind } from "#/lib/games/plans";

const INK = "#22272a";
const HL = "#e0a800";

/**
 * A small workshop drawing (a rail with a mortise and a dowel hole) that uses every line type:
 * visible outline, hidden lines, centre lines, dimension & extension lines, a cutting plane.
 * `highlight` makes one kind glow so the player can name it.
 */
/** Where numbered markers sit for each kind (match steps). */
const ANCHOR: Record<LineKind, [number, number]> = {
	visible: [440, 222],
	hidden: [175, 118],
	axis: [398, 150],
	dimension: [150, 40],
	extension: [44, 64],
	cutting: [300, 262],
};

/** Invisible fat hit targets per kind so fingers can tap thin lines. */
function Hits({ onLineClick }: { onLineClick: (k: LineKind) => void }) {
	const h = (k: LineKind) => ({
		stroke: "transparent",
		strokeWidth: 18,
		fill: "none",
		style: { cursor: "pointer" },
		onClick: () => onLineClick(k),
	});
	return (
		<g>
			<line x1="60" y1="210" x2="460" y2="210" {...h("visible")} />
			<line x1="460" y1="90" x2="460" y2="210" {...h("visible")} />
			<rect x="120" y="125" width="110" height="50" {...h("hidden")} />
			<line x1="310" y1="150" x2="390" y2="150" {...h("axis")} />
			<line x1="350" y1="110" x2="350" y2="190" {...h("axis")} />
			<line x1="62" y1="52" x2="228" y2="52" {...h("dimension")} />
			<line x1="292" y1="52" x2="458" y2="52" {...h("dimension")} />
			<line x1="60" y1="84" x2="60" y2="42" {...h("extension")} />
			<line x1="460" y1="84" x2="460" y2="42" {...h("extension")} />
			<line x1="280" y1="70" x2="280" y2="235" {...h("cutting")} />
		</g>
	);
}

export function LineTypesDrawing({
	highlight,
	className,
	onLineClick,
	markers,
}: {
	highlight?: LineKind | null;
	className?: string;
	onLineClick?: (k: LineKind) => void;
	/** numbered badges on these kinds (in order) */
	markers?: LineKind[];
}) {
	const on = (k: LineKind) => highlight === k;
	const stroke = (k: LineKind) => (on(k) ? HL : INK);
	const w = (k: LineKind, base: number) => (on(k) ? base + 2.2 : base);
	const glow = (k: LineKind) => (on(k) ? "url(#lt-glow)" : undefined);
	return (
		<svg viewBox="0 0 520 300" className={clsx("h-full w-full", className)} role="img" aria-labelledby="lt-title">
			<title id="lt-title">Traits</title>
			<defs>
				<filter id="lt-glow" x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation="2.4" result="b" />
					<feMerge>
						<feMergeNode in="b" />
						<feMergeNode in="SourceGraphic" />
					</feMerge>
				</filter>
				<marker id="lt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
					<path d="M0,1 L10,5 L0,9 z" fill={stroke("dimension")} />
				</marker>
				<marker id="lt-cut" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="9" markerHeight="9" orient="auto">
					<path d="M0,0 L10,5 L0,10 z" fill={stroke("cutting")} />
				</marker>
			</defs>
			<rect width="520" height="300" fill="#fafbf9" />
			{/* visible outline: the rail */}
			<rect x="60" y="90" width="400" height="120" fill="none" stroke={stroke("visible")} strokeWidth={w("visible", 2.4)} filter={glow("visible")} />
			{/* hidden lines: a mortise inside */}
			<rect
				x="120"
				y="125"
				width="110"
				height="50"
				fill="none"
				stroke={stroke("hidden")}
				strokeWidth={w("hidden", 1.4)}
				strokeDasharray="9 5"
				filter={glow("hidden")}
			/>
			{/* dowel hole (visible circle) + centre lines */}
			<circle cx="350" cy="150" r="22" fill="none" stroke={INK} strokeWidth="2.4" />
			<g stroke={stroke("axis")} strokeWidth={w("axis", 1.2)} strokeDasharray="22 5 3 5" filter={glow("axis")}>
				<line x1="310" y1="150" x2="390" y2="150" />
				<line x1="350" y1="110" x2="350" y2="190" />
				<line x1="40" y1="150" x2="100" y2="150" />
			</g>
			{/* extension lines */}
			<g stroke={stroke("extension")} strokeWidth={w("extension", 1)} filter={glow("extension")}>
				<line x1="60" y1="84" x2="60" y2="42" />
				<line x1="460" y1="84" x2="460" y2="42" />
			</g>
			{/* dimension line */}
			<g filter={glow("dimension")}>
				<line
					x1="62"
					y1="52"
					x2="458"
					y2="52"
					stroke={stroke("dimension")}
					strokeWidth={w("dimension", 1)}
					markerStart="url(#lt-arrow)"
					markerEnd="url(#lt-arrow)"
				/>
				<rect x="228" y="38" width="64" height="20" fill="#fafbf9" />
				<text x="260" y="53" textAnchor="middle" fontSize="16" fontFamily="Epilogue Variable, sans-serif" fontWeight="700" fill={stroke("dimension")}>
					600
				</text>
			</g>
			{/* cutting plane A–A */}
			<g stroke={stroke("cutting")} strokeWidth={w("cutting", 4)} strokeDasharray="26 6 4 6" filter={glow("cutting")} fill="none">
				<line x1="280" y1="70" x2="280" y2="235" />
				<line x1="280" y1="72" x2="252" y2="72" strokeDasharray="0" markerEnd="url(#lt-cut)" />
				<line x1="280" y1="233" x2="252" y2="233" strokeDasharray="0" markerEnd="url(#lt-cut)" />
			</g>
			<text x="232" y="78" fontSize="18" fontWeight="800" fill={stroke("cutting")} fontFamily="Epilogue Variable, sans-serif">
				A
			</text>
			<text x="232" y="250" fontSize="18" fontWeight="800" fill={stroke("cutting")} fontFamily="Epilogue Variable, sans-serif">
				A
			</text>
			{markers?.map((k, i) => (
				<g key={k} transform={`translate(${ANCHOR[k][0]} ${ANCHOR[k][1]})`}>
					<circle r="13" fill="#ffca3a" stroke={INK} strokeWidth="2" />
					<text y="5.5" textAnchor="middle" fontSize="15" fontWeight="800" fill={INK} fontFamily="Epilogue Variable, sans-serif">
						{i + 1}
					</text>
				</g>
			))}
			{onLineClick && <Hits onLineClick={onLineClick} />}
		</svg>
	);
}
