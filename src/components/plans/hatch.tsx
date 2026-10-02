/**
 * Material symbols for cut surfaces (C2 fig. 2.41), drawn in thin lines and clipped to the cut face.
 * Patterns are generated per part (seeded) so plies fit the real thickness and rings look natural.
 */
import { PLAN } from "#/lib/plans/conventions";
import { createRng, hashString } from "#/lib/rng";
import type { Box } from "./Dimension";

export type HatchKind = "long" | "end" | "plywood" | "particleboard" | "mdf";

export function hatchKindFor(material: string, endGrain: boolean): HatchKind {
	if (material === "plywood") return "plywood";
	if (material === "particleboard") return "particleboard";
	if (material === "mdf") return "mdf";
	return endGrain ? "end" : "long";
}

function f(n: number) {
	return Math.round(n * 100) / 100;
}

/**
 * @param dir direction of the grain / plies on the cut face: 'h' (along x) or 'v' (along y)
 */
export function Hatch({
	box,
	kind,
	dir,
	u,
	id,
	seed,
}: {
	box: Box;
	kind: HatchKind;
	dir: "h" | "v";
	u: number;
	id: string;
	seed: string;
}) {
	const rng = createRng(hashString(seed));
	const H = PLAN.hatch;
	const sw = PLAN.lines.hatch.width * u;
	const w = box.x1 - box.x0;
	const h = box.y1 - box.y0;
	const ink = PLAN.colors.ink;
	let content: React.ReactNode = null;

	if (kind === "long" || kind === "plywood") {
		const along = dir === "h";
		const L = along ? w : h; // length of the lines
		const T = along ? h : w; // extent across
		const lines: string[] = [];
		if (kind === "plywood") {
			// a few straight parallel lines (plies)
			const n = PLAN.hatch.plyLines;
			const minGap = 0.45 * u;
			const k = Math.max(1, Math.min(n, Math.floor(T / minGap) - 1));
			for (let i = 1; i <= k; i++) {
				const c = (T * i) / (k + 1);
				lines.push(
					along
						? `M${f(box.x0)},${f(box.y0 + c)}H${f(box.x1)}`
						: `M${f(box.x0 + c)},${f(box.y0)}V${f(box.y1)}`,
				);
			}
		} else {
			const s = H.spacing * u;
			const n = Math.max(1, Math.round(T / s));
			const gap = T / n;
			const wl = 14 * u;
			for (let i = 0; i < n; i++) {
				const c = gap * (i + 0.5);
				const amp = H.longGrain === "wavy" ? gap * rng.range(0.12, 0.28) : 0;
				const ph = rng.range(0, Math.PI * 2);
				const steps = Math.max(4, Math.ceil(L / (wl / 6)));
				let d = "";
				for (let k = 0; k <= steps; k++) {
					const t = (k / steps) * L;
					const off =
						amp * Math.sin((t / wl) * Math.PI * 2 + ph) +
						amp * 0.4 * Math.sin((t / wl) * 5.1 + ph * 2);
					const x = along ? box.x0 + t : box.x0 + c + off;
					const y = along ? box.y0 + c + off : box.y0 + t;
					d += `${k ? "L" : "M"}${f(x)},${f(y)}`;
				}
				lines.push(d);
			}
		}
		content = (
			<path d={lines.join("")} stroke={ink} strokeWidth={sw} fill="none" />
		);
	} else if (kind === "end") {
		const m = Math.max(w, h);
		// ring centre (pith) outside the part, below or beside it
		const side = rng.int(0, 3);
		const cx =
			side === 0 || side === 2
				? box.x0 + w * rng.range(0.2, 0.8)
				: side === 1
					? box.x1 + m * rng.range(0.4, 1.2)
					: box.x0 - m * rng.range(0.4, 1.2);
		const cy =
			side === 1 || side === 3
				? box.y0 + h * rng.range(0.2, 0.8)
				: side === 0
					? box.y1 + m * rng.range(0.4, 1.2)
					: box.y0 - m * rng.range(0.4, 1.2);
		const corners = [
			[box.x0, box.y0],
			[box.x1, box.y0],
			[box.x0, box.y1],
			[box.x1, box.y1],
		].map(([x, y]) => Math.hypot(x - cx, y - cy));
		const rMin = Math.max(0.1, Math.min(...corners) - 1);
		const rMax = Math.max(...corners);
		const s = H.ringSpacing * u;
		const rings: React.ReactNode[] = [];
		if (H.endGrain === "rings") {
			for (
				let r = Math.ceil(rMin / s) * s;
				r <= rMax;
				r += s * rng.range(0.8, 1.25)
			)
				rings.push(
					<circle
						key={r}
						cx={f(cx)}
						cy={f(cy)}
						r={f(r)}
						fill="none"
						stroke={ink}
						strokeWidth={sw}
					/>,
				);
			// short random oblique strokes
			const n = Math.max(2, Math.round((w * h) / (5.5 * u) ** 2));
			let d = "";
			for (let i = 0; i < n; i++) {
				const x = rng.range(box.x0, box.x1);
				const y = rng.range(box.y0, box.y1);
				const l = rng.range(0.5, 1.1) * u;
				d += `M${f(x)},${f(y)}l${f(l * 0.7)},${f(-l * 0.7)}`;
			}
			rings.push(
				<path key="s" d={d} stroke={ink} strokeWidth={sw} fill="none" />,
			);
		} else {
			const s2 = H.spacing * u * 1.4;
			let d = "";
			for (let t = -h; t < w + h; t += s2) {
				d += `M${f(box.x0 + t)},${f(box.y1)}l${f(h)},${f(-h)}`;
				if (H.endGrain === "cross")
					d += `M${f(box.x0 + t)},${f(box.y0)}l${f(h)},${f(h)}`;
			}
			rings.push(
				<path key="x" d={d} stroke={ink} strokeWidth={sw} fill="none" />,
			);
		}
		content = rings;
	} else if (kind === "particleboard") {
		const s = H.particle.spacing * u;
		const z = (H.particle.size * u) / 2;
		let d = "";
		for (let y = box.y0 + s / 2; y < box.y1; y += s)
			for (let x = box.x0 + s / 2; x < box.x1; x += s) {
				const px = x + rng.range(-0.35, 0.35) * s;
				const py = y + rng.range(-0.35, 0.35) * s;
				d += `M${f(px - z)},${f(py - z)}l${f(2 * z)},${f(2 * z)}M${f(px - z)},${f(py + z)}l${f(2 * z)},${f(-2 * z)}`;
			}
		// thin boards: at least one row of crosses along the middle
		if (!d) {
			const y = (box.y0 + box.y1) / 2;
			const x = (box.x0 + box.x1) / 2;
			d = `M${f(x - z)},${f(y - z)}l${f(2 * z)},${f(2 * z)}M${f(x - z)},${f(y + z)}l${f(2 * z)},${f(-2 * z)}`;
		}
		content = <path d={d} stroke={ink} strokeWidth={sw} fill="none" />;
	} else {
		const s = H.fibre.spacing * u;
		const dots: React.ReactNode[] = [];
		const rows = Math.max(1, Math.round(h / s));
		const cols = Math.max(1, Math.round(w / s));
		let i = 0;
		for (let a = 0; a < rows; a++)
			for (let c = 0; c < cols; c++) {
				if (rng.chance(0.25)) continue;
				const x = box.x0 + ((c + 0.5 + rng.range(-0.4, 0.4)) * w) / cols;
				const y =
					box.y0 +
					((a + 0.5 + (rows > 1 ? rng.range(-0.4, 0.4) : 0)) * h) / rows;
				dots.push(
					<circle
						key={i++}
						cx={f(x)}
						cy={f(y)}
						r={f(rng.range(H.fibre.rMin, H.fibre.rMax) * u)}
						fill={ink}
					/>,
				);
			}
		content = dots;
	}
	return (
		<g clipPath={`url(#${id})`}>
			<clipPath id={id}>
				<rect x={box.x0} y={box.y0} width={w} height={h} />
			</clipPath>
			{content}
		</g>
	);
}
