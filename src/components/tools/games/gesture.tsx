/**
 * Hands-on games (Cooking Mama style: a short gesture on the scene, graded at the end):
 *  - flatten: lap a plane sole (or a chisel back) on abrasive until the felt marker is gone;
 *  - saw_line: saw beside the line, on the waste side;
 * The side panel shows the instruction and the live progress; nothing else.
 */
import { useMemo, useRef, useState } from "react";
import { createRng } from "#/lib/rng";
import { play, playSaw } from "#/lib/sfx";
import {
	fmt,
	type GameDef,
	type GameProps,
	scoreFromError,
	Stage2D,
	svgPoint,
	tr,
	useT,
} from "./shared";

// ---------------------------------------------------------------------------
// Flatten (lapping)
// ---------------------------------------------------------------------------

const GX = 36;
const GY = 8;

interface FlattenState {
	left: number;
	strokes: number;
}

function FlattenBoard({ q, answer, setAnswer, revealed }: GameProps) {
	const back = q.variant === "back";
	const init = useMemo(() => {
		const r = createRng(q.seed);
		const hollow = r.range(0.6, 0.9);
		const tilt = r.range(-0.25, 0.25);
		return Array.from({ length: GX * GY }, (_, i) => {
			const u = (i % GX) / (GX - 1);
			const v = Math.floor(i / GX) / (GY - 1);
			return (
				hollow * (2 * u - 1) ** 2 +
				tilt * (u - 0.5) * (v - 0.5) * 2 +
				r.range(0, 0.08) +
				(back ? 0.3 * (2 * v - 1) ** 2 : 0)
			);
		});
	}, [q.seed, back]);
	const [h, setH] = useState(init);
	const [inked, setInked] = useState<boolean[]>(() => init.map(() => true));
	const [pos, setPos] = useState(0);
	const strokes = useRef(0);
	const svg = useRef<SVGSVGElement>(null);
	const last = useRef<{ x: number; from: number; dir: number } | null>(null);
	const locked = revealed || !!answer?.done;

	const doStroke = (bias: number) => {
		if (locked) return;
		playSaw(260, { volume: 0.35, pitch: 1.6 });
		strokes.current += 1;
		const max = Math.max(...h);
		const next = h.map((v, i) => {
			const u = (i % GX) / (GX - 1);
			const extra = 1 + bias * (u - 0.5) * 2.4;
			return v > max - 0.1 ? v - 0.07 * Math.max(0.2, extra) : v;
		});
		const ink = inked.map((k, i) => k && !(h[i] > max - 0.1));
		const left = ink.filter(Boolean).length / ink.length;
		setH(next);
		setInked(ink);
		if (left < 0.03) {
			const ideal =
				Math.ceil((Math.max(...init) - Math.min(...init)) / 0.07) + 12;
			const score = Math.max(
				0,
				Math.min(1, 1 - Math.max(0, strokes.current - ideal) / (ideal * 1.5)),
			);
			play("level_complete", { volume: 0.5 });
			setAnswer({
				done: true,
				score,
				state: { left, strokes: strokes.current } satisfies FlattenState,
				detail: `${strokes.current}`,
			});
		} else
			setAnswer({
				done: false,
				score: 0,
				state: { left, strokes: strokes.current } satisfies FlattenState,
			});
	};

	const W = back ? 200 : 320;
	const H = back ? 60 : 72;
	const x0 = 220 - W / 2 + pos;
	const y0 = 90;
	return (
		<Stage2D>
			<svg
				ref={svg}
				viewBox="0 0 440 240"
				className="h-full w-full touch-none select-none"
				onPointerDown={(e) => {
					if (locked || !svg.current) return;
					(e.target as Element).setPointerCapture?.(e.pointerId);
					const p = svgPoint(svg.current, e);
					last.current = { x: p.x, from: p.x, dir: 0 };
				}}
				onPointerMove={(e) => {
					if (!svg.current || !last.current || !e.buttons) return;
					const p = svgPoint(svg.current, e);
					const l = last.current;
					setPos((x) => Math.max(-70, Math.min(70, x + (p.x - l.x))));
					const bias = Math.max(-1, Math.min(1, (p.x - 220 - pos) / (W / 2)));
					const dir = Math.sign(p.x - l.x);
					if (dir && l.dir && dir !== l.dir) {
						if (Math.abs(l.x - l.from) > 60) doStroke(bias);
						l.from = l.x;
					}
					if (dir) l.dir = dir;
					l.x = p.x;
				}}
				onPointerUp={() => (last.current = null)}
			>
				<title>flatten</title>
				<rect x={10} y={40} width={420} height={170} rx={6} fill="#cfe3f0" />
				<rect x={20} y={50} width={400} height={150} fill="#b9a57e" />
				{Array.from({ length: 60 }, (_, i) => (
					<circle
						key={i}
						cx={25 + ((i * 97) % 390)}
						cy={55 + ((i * 53) % 140)}
						r={1}
						fill="#8a7a58"
					/>
				))}
				<rect
					x={x0}
					y={y0}
					width={W}
					height={H}
					rx={back ? 4 : 16}
					fill="#aeb6c0"
					stroke="#5d6570"
					strokeWidth={2}
				/>
				{h.map((_, i) =>
					inked[i] ? (
						<rect
							key={i}
							x={x0 + ((i % GX) * W) / GX}
							y={y0 + (Math.floor(i / GX) * H) / GY}
							width={W / GX + 0.5}
							height={H / GY + 0.5}
							fill="#1f4fbf"
							opacity={0.75}
						/>
					) : null,
				)}
				{!back && (
					<rect
						x={x0 + W * 0.6}
						y={y0 + H * 0.15}
						width={10}
						height={H * 0.7}
						rx={2}
						fill="#2b2118"
					/>
				)}
				<rect
					x={x0}
					y={y0}
					width={W}
					height={H}
					rx={back ? 4 : 16}
					fill="none"
					stroke="#5d6570"
					strokeWidth={2}
				/>
			</svg>
		</Stage2D>
	);
}

function FlattenPanel({ answer, revealed }: GameProps) {
	const t = useT();
	const st = (answer?.state as FlattenState | undefined) ?? {
		left: 1,
		strokes: 0,
	};
	const done = st.left < 0.03;
	return (
		<div className="space-y-2">
			<p className="text-sm text-ink-soft">
				{t(
					tr(
						"Felt marker on the surface. Rub it back and forth on the abrasive (drag on the scene) until the marker is gone everywhere.",
						"Marcador na superfície. Esfregue na lixa (arraste na cena) até a tinta sumir.",
						"Un trait de feutre sur la surface. Frottez-la d’avant en arrière sur l’abrasif (glissez sur la scène) jusqu’à ce que le feutre disparaisse partout.",
					),
				)}
			</p>
			<div className="h-3 overflow-hidden rounded-full bg-sawdust">
				<div
					className="h-full rounded-full bg-sky transition-all"
					style={{ width: `${Math.round((1 - st.left) * 100)}%` }}
				/>
			</div>
			<p className="text-center font-display font-semibold">
				{done
					? t(tr("Flat!", "Plana!", "Plane !"))
					: `${Math.round((1 - st.left) * 100)} % · ${st.strokes} ${t(tr("strokes", "passadas", "passes"))}`}
			</p>
			{revealed && (
				<p className="text-sm text-ink-soft">
					{t(
						tr(
							"The low spots keep the marker longest: they show where the surface is hollow.",
							"As partes baixas guardam a tinta por mais tempo.",
							"Les creux gardent le feutre le plus longtemps : ils montrent où la surface est creuse.",
						),
					)}
				</p>
			)}
		</div>
	);
}

// ---------------------------------------------------------------------------
// Saw to a line
// ---------------------------------------------------------------------------

const KERF = 10;

interface SawState {
	progress: number;
	onLine: boolean;
}

function SawBoard({ q, answer, setAnswer, revealed }: GameProps) {
	const r = useMemo(() => createRng(q.seed), [q.seed]);
	const wasteRight = useMemo(() => createRng(q.seed + 1).chance(0.5), [q.seed]);
	const drift = useMemo(() => r.range(-0.18, 0.18), [r]);
	const lineX = 220;
	const ideal = lineX + (wasteRight ? KERF / 2 : -KERF / 2);
	const [path, setPath] = useState<[number, number][]>([]);
	const svg = useRef<SVGSVGElement>(null);
	const cur = useRef<number | null>(null);
	const t = useT();
	const locked = revealed || !!answer?.done;
	const top = 40;
	const bottom = 210;

	const finish = (pts: [number, number][]) => {
		const mean =
			pts.reduce((a, [x]) => a + Math.abs(x - ideal), 0) /
			Math.max(1, pts.length);
		const onKeep =
			pts.filter(([x]) =>
				wasteRight ? x - KERF / 2 < lineX - 1 : x + KERF / 2 > lineX + 1,
			).length / Math.max(1, pts.length);
		const score = scoreFromError(mean, 2.5, 18) * (1 - Math.min(0.6, onKeep));
		setAnswer({
			done: true,
			score,
			detail: `± ${fmt(mean / 4)} mm`,
			state: { progress: 1, onLine: onKeep > 0.1 } satisfies SawState,
		});
	};
	return (
		<Stage2D>
			<svg
				ref={svg}
				viewBox="0 0 440 240"
				className="h-full w-full touch-none select-none"
				onPointerDown={(e) => {
					if (locked || !svg.current) return;
					(e.target as Element).setPointerCapture?.(e.pointerId);
					cur.current = path.length
						? path[path.length - 1][0]
						: svgPoint(svg.current, e).x;
				}}
				onPointerMove={(e) => {
					if (!svg.current || cur.current === null || !e.buttons || locked)
						return;
					const p = svgPoint(svg.current, e);
					const lastY = path.length ? path[path.length - 1][1] : top;
					if (p.y <= lastY + 2) return;
					cur.current += (p.x - cur.current) * 0.25 + drift * (p.y - lastY);
					const pt: [number, number] = [cur.current, Math.min(bottom, p.y)];
					const next = [...path, pt];
					setPath(next);
					if (next.length % 6 === 0) playSaw(160, { volume: 0.4, pitch: 1.1 });
					const onLine = wasteRight
						? pt[0] - KERF / 2 < lineX - 1
						: pt[0] + KERF / 2 > lineX + 1;
					if (pt[1] >= bottom) {
						cur.current = null;
						finish(next);
					} else
						setAnswer({
							done: false,
							score: 0,
							state: {
								progress: (pt[1] - top) / (bottom - top),
								onLine,
							} satisfies SawState,
						});
				}}
				onPointerUp={() => (cur.current = null)}
			>
				<title>saw</title>
				<rect
					x={60}
					y={top}
					width={320}
					height={bottom - top}
					fill="#e9cf9f"
					stroke="#b98d55"
					strokeWidth={2}
				/>
				{Array.from({ length: 12 }, (_, i) => (
					<path
						key={i}
						d={`M 60 ${top + 8 + i * 14} C 150 ${top + 4 + i * 14}, 290 ${top + 12 + i * 14}, 380 ${top + 8 + i * 14}`}
						stroke="#d8b27a"
						strokeWidth={1}
						fill="none"
					/>
				))}
				<g opacity={0.35}>
					{Array.from({ length: 16 }, (_, i) => {
						const x = wasteRight ? lineX + i * 10 : lineX - 160 + i * 10;
						return (
							<line
								key={i}
								x1={x}
								y1={top}
								x2={x + 10}
								y2={top + 20}
								stroke="#6b4f3a"
								strokeWidth={1.5}
							/>
						);
					})}
				</g>
				<text
					x={wasteRight ? 320 : 120}
					y={top - 8}
					textAnchor="middle"
					className="fill-ink-soft text-[11px] font-bold"
				>
					{t(tr("waste", "refugo", "rebut"))}
				</text>
				<text
					x={wasteRight ? 120 : 320}
					y={top - 8}
					textAnchor="middle"
					className="fill-ink text-[11px] font-bold"
				>
					{t(tr("keep", "peça", "pièce"))}
				</text>
				<line
					x1={lineX}
					y1={top}
					x2={lineX}
					y2={bottom}
					stroke="#2b2118"
					strokeWidth={1.5}
				/>
				{revealed && (
					<line
						x1={ideal}
						y1={top}
						x2={ideal}
						y2={bottom}
						stroke="#5f9a0f"
						strokeWidth={KERF}
						opacity={0.3}
					/>
				)}
				{path.length > 1 && (
					<polyline
						points={path.map(([x, y]) => `${x},${y}`).join(" ")}
						fill="none"
						stroke="#3a2a1a"
						strokeWidth={KERF}
						strokeLinecap="round"
						opacity={0.85}
					/>
				)}
				{path.length > 0 && (
					<rect
						x={path[path.length - 1][0] - 2}
						y={path[path.length - 1][1] - 70}
						width={4}
						height={70}
						fill="#c9ced6"
						stroke="#6b7480"
					/>
				)}
			</svg>
		</Stage2D>
	);
}

function SawPanel({ answer }: GameProps) {
	const t = useT();
	const st = (answer?.state as SawState | undefined) ?? {
		progress: 0,
		onLine: false,
	};
	return (
		<div className="space-y-2">
			<p className="text-sm text-ink-soft">
				{t(
					tr(
						"Drag down the board to saw. Keep the kerf beside the line, on the waste side.",
						"Arraste para baixo para serrar, ao lado da linha, no refugo.",
						"Glissez vers le bas pour scier. Gardez le trait de scie à côté du trait, côté rebut.",
					),
				)}
			</p>
			<div className="h-3 overflow-hidden rounded-full bg-sawdust">
				<div
					className="h-full rounded-full bg-sky transition-all"
					style={{ width: `${Math.round(st.progress * 100)}%` }}
				/>
			</div>
			{st.onLine && (
				<p className="text-center font-display font-semibold text-tomato">
					{t(
						tr(
							"You’re biting into the line!",
							"Você está comendo a linha!",
							"Vous mordez sur le trait !",
						),
					)}
				</p>
			)}
		</div>
	);
}

export const FLATTEN: GameDef = { Board: FlattenBoard, Panel: FlattenPanel };
export const SAW_LINE: GameDef = { Board: SawBoard, Panel: SawPanel };
