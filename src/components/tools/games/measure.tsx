/**
 * Setting measuring tools: the trusquin to a distance read on a steel rule, the fausse équerre
 * to an angle read on a protractor. Slider in the side panel (no number: reading the scale is
 * the exercise) or drag the head / blade directly in the scene.
 */
import { useRef } from "react";
import { createRng } from "#/lib/rng";
import {
	fmt,
	type GameDef,
	type GameProps,
	ResultLine,
	scoreFromError,
	SliderPanel,
	Stage2D,
	svgPoint,
	tr,
	useT,
} from "./shared";

const MM = 11;
const PIN_X = 40;

const gaugeInit = (seed: number) =>
	Math.round(createRng(seed).range(24, 30) * 2) / 2;
const bevelInit = (seed: number) => Math.round(createRng(seed).range(160, 175));
const currentValue = (q: GameProps["q"], a: GameProps["answer"]) =>
	a?.v ?? (q.game === "gauge" ? gaugeInit(q.seed) : bevelInit(q.seed));
const scoreOf = (q: GameProps["q"], v: number) =>
	q.game === "gauge"
		? scoreFromError(v - (q.target ?? 12), 0.5, 3)
		: scoreFromError(v - (q.target ?? 45), 1, 8);

function GaugeSvg({
	d,
	target,
	onDrag,
}: {
	d: number;
	target?: number;
	onDrag?: (d: number) => void;
}) {
	const svg = useRef<SVGSVGElement>(null);
	const drag = useRef(false);
	const fx = PIN_X + d * MM;
	return (
		<svg
			ref={svg}
			viewBox="0 0 440 240"
			className="h-full w-full touch-none select-none"
			onPointerMove={(e) => {
				if (!drag.current || !onDrag || !svg.current) return;
				const p = svgPoint(svg.current, e);
				onDrag(
					Math.round(Math.min(32, Math.max(2, (p.x - PIN_X) / MM)) * 2) / 2,
				);
			}}
			onPointerUp={() => (drag.current = false)}
		>
			<title>gauge</title>
			<rect
				x={PIN_X - 6}
				y={150}
				width={33 * MM + 12}
				height={44}
				rx={3}
				fill="#dfe3ea"
				stroke="#9aa3ad"
			/>
			{Array.from({ length: 67 }, (_, i) => {
				const mm = i / 2;
				const x = PIN_X + mm * MM;
				const h =
					mm % 10 === 0
						? 22
						: mm % 5 === 0
							? 16
							: Number.isInteger(mm)
								? 10
								: 5;
				return (
					<line
						key={i}
						x1={x}
						y1={150}
						x2={x}
						y2={150 + h}
						stroke="#2b2118"
						strokeWidth={Number.isInteger(mm) ? 1.2 : 0.7}
					/>
				);
			})}
			{Array.from({ length: 7 }, (_, i) => (
				<text
					key={i}
					x={PIN_X + i * 5 * MM}
					y={188}
					textAnchor="middle"
					className="fill-ink text-[10px] font-bold"
				>
					{i * 5}
				</text>
			))}
			<text
				x={PIN_X + 33 * MM}
				y={146}
				textAnchor="end"
				className="fill-graphite text-[9px] font-bold"
			>
				mm
			</text>
			{target !== undefined && (
				<line
					x1={PIN_X + target * MM}
					y1={40}
					x2={PIN_X + target * MM}
					y2={200}
					stroke="#5f9a0f"
					strokeWidth={2.5}
					strokeDasharray="7 5"
				/>
			)}
			<rect
				x={PIN_X - 12}
				y={88}
				width={400}
				height={30}
				rx={4}
				fill="#e8c28a"
				stroke="#a87b44"
			/>
			<polygon
				points={`${PIN_X - 3},118 ${PIN_X + 3},118 ${PIN_X},150`}
				fill="#9aa3ad"
				stroke="#5d6570"
			/>
			<g
				transform={`translate(${fx} 0)`}
				onPointerDown={(e) => {
					if (!onDrag) return;
					drag.current = true;
					(e.target as Element).setPointerCapture?.(e.pointerId);
				}}
				className={onDrag ? "cursor-grab" : ""}
			>
				<rect
					x={0}
					y={48}
					width={46}
					height={150}
					rx={6}
					fill="#c9955b"
					stroke="#8a5f2c"
					strokeWidth={2}
				/>
				<line x1={0} y1={48} x2={0} y2={198} stroke="#5d3a14" strokeWidth={3} />
				<rect
					x={16}
					y={26}
					width={14}
					height={24}
					rx={3}
					fill="#d2a24c"
					stroke="#8a6a2c"
				/>
			</g>
		</svg>
	);
}

function BevelSvg({
	a,
	target,
	onDrag,
}: {
	a: number;
	target?: number;
	onDrag?: (a: number) => void;
}) {
	const svg = useRef<SVGSVGElement>(null);
	const drag = useRef(false);
	const cx = 110;
	const cy = 200;
	const R = 150;
	const rad = (deg: number) => (deg * Math.PI) / 180;
	const tipX = cx + Math.cos(rad(a)) * (R + 30);
	const tipY = cy - Math.sin(rad(a)) * (R + 30);
	return (
		<svg
			ref={svg}
			viewBox="0 0 440 240"
			className="h-full w-full touch-none select-none"
			onPointerMove={(e) => {
				if (!drag.current || !onDrag || !svg.current) return;
				const p = svgPoint(svg.current, e);
				onDrag(
					Math.round(
						Math.min(
							178,
							Math.max(2, (Math.atan2(cy - p.y, p.x - cx) * 180) / Math.PI),
						),
					),
				);
			}}
			onPointerUp={() => (drag.current = false)}
		>
			<title>bevel</title>
			<path
				d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z`}
				fill="#eaf2fb"
				stroke="#1982c4"
				strokeWidth={1.5}
				opacity={0.9}
			/>
			{Array.from({ length: 37 }, (_, i) => {
				const d = i * 5;
				const l = d % 15 === 0 ? 14 : 7;
				return (
					<g key={d}>
						<line
							x1={cx + Math.cos(rad(d)) * R}
							y1={cy - Math.sin(rad(d)) * R}
							x2={cx + Math.cos(rad(d)) * (R - l)}
							y2={cy - Math.sin(rad(d)) * (R - l)}
							stroke="#1982c4"
							strokeWidth={1.2}
						/>
						{d % 15 === 0 && (
							<text
								x={cx + Math.cos(rad(d)) * (R - 26)}
								y={cy - Math.sin(rad(d)) * (R - 26) + 4}
								textAnchor="middle"
								className="fill-crayon-deep text-[9px] font-bold"
							>
								{d}
							</text>
						)}
					</g>
				);
			})}
			{target !== undefined && (
				<line
					x1={cx}
					y1={cy}
					x2={cx + Math.cos(rad(target)) * (R + 30)}
					y2={cy - Math.sin(rad(target)) * (R + 30)}
					stroke="#5f9a0f"
					strokeWidth={3}
					strokeDasharray="8 5"
				/>
			)}
			<rect
				x={cx - 8}
				y={cy}
				width={300}
				height={26}
				rx={4}
				fill="#c9955b"
				stroke="#8a5f2c"
				strokeWidth={2}
			/>
			<g
				onPointerDown={(e) => {
					if (!onDrag) return;
					drag.current = true;
					(e.target as Element).setPointerCapture?.(e.pointerId);
				}}
				className={onDrag ? "cursor-grab" : ""}
			>
				<line
					x1={cx}
					y1={cy}
					x2={tipX}
					y2={tipY}
					stroke="#c9ced6"
					strokeWidth={14}
					strokeLinecap="round"
				/>
				<line
					x1={cx}
					y1={cy}
					x2={tipX}
					y2={tipY}
					stroke="#8a929c"
					strokeWidth={1}
				/>
				{onDrag && <circle cx={tipX} cy={tipY} r={18} fill="transparent" />}
			</g>
			<circle
				cx={cx}
				cy={cy}
				r={9}
				fill="#d2a24c"
				stroke="#8a6a2c"
				strokeWidth={2}
			/>
		</svg>
	);
}

function MeasureBoard({ q, answer, setAnswer, revealed }: GameProps) {
	const v = currentValue(q, answer);
	const set = (x: number) =>
		setAnswer({ done: true, v: x, score: scoreOf(q, x) });
	return (
		<Stage2D>
			{q.game === "gauge" ? (
				<GaugeSvg
					d={v}
					target={revealed ? q.target : undefined}
					onDrag={revealed ? undefined : set}
				/>
			) : (
				<BevelSvg
					a={v}
					target={revealed ? q.target : undefined}
					onDrag={revealed ? undefined : set}
				/>
			)}
		</Stage2D>
	);
}

function MeasurePanel({ q, answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const v = currentValue(q, answer);
	const set = (x: number) =>
		setAnswer({ done: true, v: x, score: scoreOf(q, x) });
	const score = scoreOf(q, v);
	if (q.game === "gauge")
		return (
			<SliderPanel
				help={t(
					tr(
						"Slide the head along the stem; read the distance on the rule. Then lock the screw.",
						"Deslize a cabeça e leia a distância na régua.",
						"Glissez la tête le long de la tige et lisez la distance sur la règle, puis bloquez la vis.",
					),
				)}
				label={t(tr("Head", "Cabeça", "Tête"))}
				left="2 mm"
				right="32 mm"
				value={v}
				min={2}
				max={32}
				step={0.5}
				disabled={revealed}
				onChange={set}
				result={
					revealed && (
						<ResultLine
							mine={`${fmt(v)} mm`}
							target={`${fmt(q.target ?? 12)} mm`}
							score={score}
						/>
					)
				}
			/>
		);
	return (
		<SliderPanel
			help={t(
				tr(
					"Open the blade; read the angle on the protractor. Then tighten the wing nut.",
					"Abra a lâmina e leia o ângulo no transferidor.",
					"Ouvrez la lame et lisez l’angle au rapporteur, puis serrez l’écrou papillon.",
				),
			)}
			label={t(tr("Blade", "Lâmina", "Lame"))}
			left="0°"
			right="180°"
			value={v}
			min={2}
			max={178}
			step={1}
			disabled={revealed}
			onChange={set}
			result={
				revealed && (
					<ResultLine
						mine={`${v}°`}
						target={`${q.target ?? 45}°`}
						score={score}
					/>
				)
			}
		/>
	);
}

export const MEASURE: GameDef = { Board: MeasureBoard, Panel: MeasurePanel };
