/** Diagrams of the shop-math problems (SVG, drawn in the shop's own notation). */
import type { Figure } from "#/lib/math/problems";
import { toFraction } from "#/lib/math/problems";

const po = (v: number) => `${toFraction(v)} po`;
const num = (v: number) => String(Math.round(v * 100) / 100).replace(".", ",");

function Dim({
	x1,
	y1,
	x2,
	y2,
	text,
	vertical,
}: {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
	text: string;
	vertical?: boolean;
}) {
	const mx = (x1 + x2) / 2;
	const my = (y1 + y2) / 2;
	return (
		<g>
			<line
				x1={x1}
				y1={y1}
				x2={x2}
				y2={y2}
				stroke="#1982c4"
				strokeWidth={1.4}
				markerStart="url(#arr)"
				markerEnd="url(#arr)"
			/>
			<g
				transform={
					vertical
						? `translate(${mx} ${my}) rotate(-90)`
						: `translate(${mx} ${my})`
				}
			>
				<rect
					x={-text.length * 3.6 - 6}
					y={-10}
					width={text.length * 7.2 + 12}
					height={18}
					rx={9}
					fill="#fff8ec"
					stroke="#1982c4"
				/>
				<text
					y={3.5}
					textAnchor="middle"
					className="fill-ink font-display text-[11px] font-bold"
				>
					{text}
				</text>
			</g>
		</g>
	);
}

function Defs() {
	return (
		<defs>
			<marker
				id="arr"
				viewBox="0 0 10 10"
				refX="5"
				refY="5"
				markerWidth="6"
				markerHeight="6"
				orient="auto-start-reverse"
			>
				<path d="M 0 0 L 10 5 L 0 10 z" fill="#1982c4" />
			</marker>
			<pattern id="grainH" width="60" height="8" patternUnits="userSpaceOnUse">
				<path
					d="M0 4 C 20 2, 40 6, 60 4"
					stroke="#d8b27a"
					strokeWidth="1"
					fill="none"
				/>
			</pattern>
		</defs>
	);
}

export function MathFigure({
	figure,
	answer,
	revealed,
}: {
	figure: Figure;
	answer?: string;
	revealed?: boolean;
}) {
	const f = figure;
	if (f.type === "card")
		return (
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>card</title>
				<rect
					x={70}
					y={40}
					width={300}
					height={160}
					rx={20}
					fill="#fff8ec"
					stroke="#e8d4ae"
					strokeWidth={3}
				/>
				{f.lines.map((l, i) => (
					<text
						key={l}
						x={220}
						y={f.lines.length === 1 ? 138 : 110 + i * 46}
						textAnchor="middle"
						className="fill-ink font-display text-[40px] font-bold"
					>
						{l}
					</text>
				))}
				{revealed && answer && (
					<text
						x={220}
						y={226}
						textAnchor="middle"
						className="fill-leaf-dark font-display text-[18px] font-bold"
					>
						{answer}
					</text>
				)}
			</svg>
		);
	if (f.type === "rule") {
		const total = f.op === "+" ? f.a + f.b : f.a;
		const s = 360 / Math.max(total, 1);
		const x0 = 40;
		return (
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>rule</title>
				<Defs />
				<rect
					x={x0}
					y={100}
					width={f.a * s}
					height={34}
					fill="#f1dcb2"
					stroke="#b98d55"
					strokeWidth={1.5}
				/>
				<rect x={x0} y={100} width={f.a * s} height={34} fill="url(#grainH)" />
				{f.op === "+" && (
					<>
						<rect
							x={x0 + f.a * s}
							y={100}
							width={f.b * s}
							height={34}
							fill="#e3c792"
							stroke="#b98d55"
							strokeWidth={1.5}
						/>
						<Dim x1={x0} y1={84} x2={x0 + f.a * s} y2={84} text={po(f.a)} />
						<Dim
							x1={x0 + f.a * s}
							y1={84}
							x2={x0 + (f.a + f.b) * s}
							y2={84}
							text={po(f.b)}
						/>
						<Dim
							x1={x0}
							y1={160}
							x2={x0 + (f.a + f.b) * s}
							y2={160}
							text={revealed && answer ? answer : "?"}
						/>
					</>
				)}
				{f.op === "-" && (
					<>
						<rect
							x={x0 + (f.a - f.b) * s}
							y={100}
							width={f.b * s}
							height={34}
							fill="#ff595e"
							opacity={0.25}
						/>
						<line
							x1={x0 + (f.a - f.b) * s}
							y1={92}
							x2={x0 + (f.a - f.b) * s}
							y2={142}
							stroke="#2b2118"
							strokeWidth={2}
							strokeDasharray="5 3"
						/>
						<Dim x1={x0} y1={84} x2={x0 + f.a * s} y2={84} text={po(f.a)} />
						<Dim
							x1={x0 + (f.a - f.b) * s}
							y1={160}
							x2={x0 + f.a * s}
							y2={160}
							text={`− ${po(f.b)}`}
						/>
						<Dim
							x1={x0}
							y1={190}
							x2={x0 + (f.a - f.b) * s}
							y2={190}
							text={revealed && answer ? answer : "?"}
						/>
					</>
				)}
				{f.op === "half" && (
					<>
						<Dim x1={x0} y1={84} x2={x0 + f.a * s} y2={84} text={po(f.a)} />
						<line
							x1={x0 + (f.a / 2) * s}
							y1={92}
							x2={x0 + (f.a / 2) * s}
							y2={142}
							stroke="#ff595e"
							strokeWidth={2}
							strokeDasharray="5 3"
						/>
						<Dim
							x1={x0}
							y1={160}
							x2={x0 + (f.a / 2) * s}
							y2={160}
							text={revealed && answer ? answer : "?"}
						/>
					</>
				)}
			</svg>
		);
	}
	if (f.type === "board") {
		// isometric-ish board with its three dimensions
		const L = 250;
		const Wd = 70;
		const H = 22;
		const ox = 80;
		const oy = 150;
		const dx = Wd * 0.8;
		const dy = -Wd * 0.45;
		return (
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>board</title>
				<Defs />
				{f.count > 1 &&
					[2, 1].map((k) => (
						<g
							key={k}
							transform={`translate(${k * 10} ${-k * 12})`}
							opacity={0.35}
						>
							<polygon
								points={`${ox},${oy} ${ox + L},${oy} ${ox + L + dx},${oy + dy} ${ox + dx},${oy + dy}`}
								fill="#ecd3a3"
								stroke="#b98d55"
							/>
						</g>
					))}
				<polygon
					points={`${ox},${oy} ${ox + L},${oy} ${ox + L + dx},${oy + dy} ${ox + dx},${oy + dy}`}
					fill="#f3dcb0"
					stroke="#b98d55"
					strokeWidth={1.5}
				/>
				<polygon
					points={`${ox},${oy} ${ox + L},${oy} ${ox + L},${oy + H} ${ox},${oy + H}`}
					fill="#e3c792"
					stroke="#b98d55"
					strokeWidth={1.5}
				/>
				<polygon
					points={`${ox + L},${oy} ${ox + L + dx},${oy + dy} ${ox + L + dx},${oy + dy + H} ${ox + L},${oy + H}`}
					fill="#d7b67c"
					stroke="#b98d55"
					strokeWidth={1.5}
				/>
				<Dim
					x1={ox}
					y1={oy + H + 22}
					x2={ox + L}
					y2={oy + H + 22}
					text={f.lUnit === "pi" ? `${f.l} pi` : po(f.l)}
				/>
				<Dim
					x1={ox + L + 14}
					y1={oy + H + 2}
					x2={ox + L + dx + 14}
					y2={oy + dy + H + 2}
					text={po(f.w)}
				/>
				<Dim
					x1={ox - 16}
					y1={oy}
					x2={ox - 16}
					y2={oy + H}
					text={po(f.t)}
					vertical
				/>
				{f.count > 1 && (
					<text
						x={ox}
						y={46}
						className="fill-tomato font-display text-[26px] font-bold"
					>
						× {f.count}
					</text>
				)}
			</svg>
		);
	}
	if (f.type === "rect") {
		const ratio = f.h / f.w;
		const W = 300;
		const H = Math.min(150, W * ratio);
		const x = 220 - W / 2;
		const y = 115 - H / 2;
		const fmtD = (v: number) =>
			f.unit === "po" ? po(v) : `${num(v)} ${f.unit}`;
		return (
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>rect</title>
				<Defs />
				{f.what === "frame" ? (
					<>
						<rect
							x={x}
							y={y}
							width={W}
							height={H}
							fill="#c9955b"
							stroke="#8a5f2c"
							strokeWidth={2}
						/>
						<rect
							x={x + 16}
							y={y + 16}
							width={W - 32}
							height={H - 32}
							fill="#fdf3e3"
							stroke="#8a5f2c"
							strokeWidth={2}
						/>
						{[
							[x, y, x + 16, y + 16],
							[x + W, y, x + W - 16, y + 16],
							[x, y + H, x + 16, y + H - 16],
							[x + W, y + H, x + W - 16, y + H - 16],
						].map(([a, b, c, d]) => (
							<line
								key={`${a}${b}`}
								x1={a}
								y1={b}
								x2={c}
								y2={d}
								stroke="#8a5f2c"
								strokeWidth={1.5}
							/>
						))}
					</>
				) : (
					<>
						<rect
							x={x}
							y={y}
							width={W}
							height={H}
							fill="#f3dcb0"
							stroke={f.what === "edge" ? "#ff595e" : "#b98d55"}
							strokeWidth={f.what === "edge" ? 5 : 2}
						/>
						<rect x={x} y={y} width={W} height={H} fill="url(#grainH)" />
					</>
				)}
				<Dim
					x1={x}
					y1={y + H + 20}
					x2={x + W}
					y2={y + H + 20}
					text={fmtD(f.w)}
				/>
				<Dim
					x1={x - 20}
					y1={y}
					x2={x - 20}
					y2={y + H}
					text={fmtD(f.h)}
					vertical
				/>
			</svg>
		);
	}
	if (f.type === "lshape") {
		const s = 300 / Math.max(f.w, f.h * 1.6);
		const W = f.w * s;
		const H = f.h * s;
		const CW = f.cw * s;
		const CH = f.ch * s;
		const x = 220 - W / 2;
		const y = 120 - H / 2;
		const pts = [
			[x, y],
			[x + W - CW, y],
			[x + W - CW, y + CH],
			[x + W, y + CH],
			[x + W, y + H],
			[x, y + H],
		];
		return (
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>lshape</title>
				<Defs />
				<polygon
					points={pts.map((p) => p.join(",")).join(" ")}
					fill="#f3dcb0"
					stroke="#b98d55"
					strokeWidth={2}
				/>
				<Dim
					x1={x}
					y1={y + H + 18}
					x2={x + W}
					y2={y + H + 18}
					text={`${f.w} mm`}
				/>
				<Dim
					x1={x - 18}
					y1={y}
					x2={x - 18}
					y2={y + H}
					text={`${f.h} mm`}
					vertical
				/>
				<Dim
					x1={x + W - CW}
					y1={y - 12}
					x2={x + W}
					y2={y - 12}
					text={`${f.cw} mm`}
				/>
				<Dim
					x1={x + W + 16}
					y1={y}
					x2={x + W + 16}
					y2={y + CH}
					text={`${f.ch} mm`}
					vertical
				/>
			</svg>
		);
	}
	if (f.type === "circle") {
		return (
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>circle</title>
				<Defs />
				<circle
					cx={220}
					cy={118}
					r={88}
					fill="#f3dcb0"
					stroke="#b98d55"
					strokeWidth={2}
				/>
				<Dim x1={132} y1={118} x2={308} y2={118} text={`⌀ ${f.d} ${f.unit}`} />
			</svg>
		);
	}
	if (f.type === "table") {
		const cols = f.head.length;
		const cw = 360 / cols;
		const rh = 30;
		const y0 = 120 - ((f.rows.length + 1) * rh) / 2;
		return (
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>table</title>
				{[f.head, ...f.rows].map((row, ri) => (
					<g key={`r${ri}`}>
						{row.map((cell, ci) => (
							<g key={`c${ci}`}>
								<rect
									x={40 + ci * cw}
									y={y0 + ri * rh}
									width={cw}
									height={rh}
									fill={ri === 0 ? "#1982c4" : ri % 2 ? "#fff8ec" : "#f5ead3"}
									stroke="#d8c29a"
								/>
								<text
									x={40 + ci * cw + cw / 2}
									y={y0 + ri * rh + 20}
									textAnchor="middle"
									className={
										ri === 0
											? "fill-white font-display text-[12px] font-bold"
											: "fill-ink font-display text-[12px] font-semibold"
									}
								>
									{cell}
								</text>
							</g>
						))}
					</g>
				))}
				{f.note && (
					<text
						x={400}
						y={y0 + (f.rows.length + 1) * rh + 18}
						textAnchor="end"
						className="fill-ink-soft text-[10px] font-bold"
					>
						{f.note}
					</text>
				)}
			</svg>
		);
	}
	if (f.type === "triangle") {
		const s = 280 / Math.max(f.a, f.b * 1.6);
		const W = f.a * s;
		const H = f.b * s;
		const x = 220 - W / 2;
		const y = 120 - H / 2;
		return (
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>triangle</title>
				<Defs />
				<rect
					x={x}
					y={y}
					width={W}
					height={H}
					fill="none"
					stroke="#b98d55"
					strokeWidth={12}
				/>
				<line
					x1={x}
					y1={y + H}
					x2={x + W}
					y2={y}
					stroke="#ff595e"
					strokeWidth={2}
					strokeDasharray="7 5"
				/>
				<text
					x={x + W / 2 + 12}
					y={y + H / 2 - 8}
					className="fill-tomato font-display text-[16px] font-bold"
				>
					?
				</text>
				<Dim
					x1={x}
					y1={y + H + 24}
					x2={x + W}
					y2={y + H + 24}
					text={`${f.a} ${f.unit}`}
				/>
				<Dim
					x1={x - 24}
					y1={y}
					x2={x - 24}
					y2={y + H}
					text={`${f.b} ${f.unit}`}
					vertical
				/>
			</svg>
		);
	}
	if (f.type === "polygon") {
		const R = 88;
		const pts = Array.from({ length: f.n }, (_, i) => {
			const a = -Math.PI / 2 + (i * 2 * Math.PI) / f.n;
			return [220 + R * Math.cos(a), 122 + R * Math.sin(a)];
		});
		return (
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>polygon</title>
				<polygon
					points={pts.map((p) => p.join(",")).join(" ")}
					fill="#f3dcb0"
					stroke="#b98d55"
					strokeWidth={2.5}
				/>
				{f.show === "central" ? (
					<>
						<line
							x1={220}
							y1={122}
							x2={pts[0][0]}
							y2={pts[0][1]}
							stroke="#ff595e"
							strokeWidth={2}
						/>
						<line
							x1={220}
							y1={122}
							x2={pts[1][0]}
							y2={pts[1][1]}
							stroke="#ff595e"
							strokeWidth={2}
						/>
						<circle cx={220} cy={122} r={4} fill="#ff595e" />
						<text
							x={236}
							y={104}
							className="fill-tomato font-display text-[16px] font-bold"
						>
							?
						</text>
					</>
				) : (
					<>
						<circle
							cx={pts[1][0]}
							cy={pts[1][1]}
							r={16}
							fill="none"
							stroke="#ff595e"
							strokeWidth={2}
						/>
						<text
							x={pts[1][0] - 30}
							y={pts[1][1] + 6}
							className="fill-tomato font-display text-[16px] font-bold"
						>
							?
						</text>
					</>
				)}
				<text
					x={220}
					y={230}
					textAnchor="middle"
					className="fill-ink-soft text-[11px] font-bold"
				>
					n = {f.n}
				</text>
			</svg>
		);
	}
	if (f.type === "scale") {
		return (
			<svg viewBox="0 0 440 240" className="h-full w-full">
				<title>scale</title>
				<Defs />
				<rect
					x={50}
					y={40}
					width={340}
					height={160}
					fill="#ffffff"
					stroke="#9aa3ad"
				/>
				<rect
					x={100}
					y={90}
					width={240}
					height={50}
					fill="none"
					stroke="#2b2118"
					strokeWidth={2}
				/>
				<Dim x1={100} y1={165} x2={340} y2={165} text={f.measured} />
				<g transform="translate(300 60)">
					<rect
						x={0}
						y={-14}
						width={82}
						height={22}
						rx={4}
						fill="#fff8ec"
						stroke="#2b2118"
					/>
					<text
						x={41}
						y={2}
						textAnchor="middle"
						className="fill-ink font-display text-[11px] font-bold"
					>
						{f.scale}
					</text>
				</g>
			</svg>
		);
	}
	// box
	const s = 150 / Math.max(f.w, f.h, f.d);
	const w = f.w * s;
	const h = f.h * s;
	const d = f.d * s * 0.6;
	const ox = 150;
	const oy = 190;
	const fmtD = (v: number) => (f.unit === "po" ? po(v) : `${num(v)} ${f.unit}`);
	return (
		<svg viewBox="0 0 440 240" className="h-full w-full">
			<title>box</title>
			<Defs />
			<polygon
				points={`${ox},${oy} ${ox + w},${oy} ${ox + w},${oy - h} ${ox},${oy - h}`}
				fill="#f3dcb0"
				stroke="#b98d55"
				strokeWidth={2}
			/>
			<polygon
				points={`${ox},${oy - h} ${ox + w},${oy - h} ${ox + w + d},${oy - h - d * 0.6} ${ox + d},${oy - h - d * 0.6}`}
				fill="#ecd3a3"
				stroke="#b98d55"
				strokeWidth={2}
			/>
			<polygon
				points={`${ox + w},${oy} ${ox + w + d},${oy - d * 0.6} ${ox + w + d},${oy - h - d * 0.6} ${ox + w},${oy - h}`}
				fill="#dcbd86"
				stroke="#b98d55"
				strokeWidth={2}
			/>
			<Dim x1={ox} y1={oy + 18} x2={ox + w} y2={oy + 18} text={fmtD(f.w)} />
			<Dim
				x1={ox - 18}
				y1={oy}
				x2={ox - 18}
				y2={oy - h}
				text={fmtD(f.h)}
				vertical
			/>
			<Dim
				x1={ox + w + 14}
				y1={oy + 8}
				x2={ox + w + d + 14}
				y2={oy - d * 0.6 + 8}
				text={fmtD(f.d)}
			/>
		</svg>
	);
}
