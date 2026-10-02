/**
 * Signes d'établissement, as drawn in the CEMEQ guides.
 *  - "reference": the face and edge of reference (C5 p. 102): a V whose point sits on the arris
 *    shared by the dressed face and edge, one leg on each surface.
 *  - "frame": marks for a frame (C4 p. 145-147), drawn lightly on the parement across the pieces
 *    laid side by side: rails get a Λ with a middle stroke and curled feet (point on the top rail,
 *    loops on the bottom rail); the two stiles, inner edges together, get a mirrored pair of "2"
 *    whose bases meet at the joint; an intermediate stile gets an upward arrow and its number.
 *    Stage "shuffled" mixes the pieces: read the marks to put them back.
 */
import clsx from "clsx";
import { Line } from "@react-three/drei";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { PlayScene } from "#/components/play/PlayScene";
import { FLOOR_Y, PieceMesh } from "#/components/three/Pieces";
import { cutPiece } from "#/lib/games/cuts";
import { useLocale } from "#/lib/i18n";
import type { SceneSpec } from "#/lib/learn/types";
import { createRng } from "#/lib/rng";
import { play } from "#/lib/sfx";
import { lit, stateColor, type TapLayer, tapHandlers } from "./sceneKit";

export type FramePiece =
	| "stile_left"
	| "stile_right"
	| "rail_top"
	| "rail_mid"
	| "rail_bottom"
	| "stile_mid";

interface Box {
	x: number;
	y: number;
	w: number;
	h: number;
}

/** pieces laid on the bench (top view), where the marks are drawn */
const LAID: Record<FramePiece, Box> = {
	stile_left: { x: 20, y: 24, w: 36, h: 262 },
	stile_right: { x: 56, y: 24, w: 36, h: 262 },
	rail_top: { x: 128, y: 30, w: 240, h: 34 },
	rail_mid: { x: 128, y: 64, w: 240, h: 34 },
	rail_bottom: { x: 128, y: 98, w: 240, h: 34 },
	stile_mid: { x: 300, y: 160, w: 36, h: 126 },
};

/** the frame put together (front view, parement towards you) */
const FRAME: Record<FramePiece, Box> = {
	stile_left: { x: 70, y: 20, w: 36, h: 262 },
	stile_right: { x: 294, y: 20, w: 36, h: 262 },
	rail_top: { x: 106, y: 20, w: 188, h: 34 },
	rail_mid: { x: 106, y: 128, w: 188, h: 34 },
	rail_bottom: { x: 106, y: 248, w: 188, h: 34 },
	stile_mid: { x: 182, y: 162, w: 36, h: 86 },
};

/** rails and stiles shuffled on the bench (marks travel with the pieces) */
const SHUFFLED: Record<FramePiece, Box> = {
	stile_left: { x: 62, y: 24, w: 36, h: 262 },
	stile_right: { x: 14, y: 24, w: 36, h: 262 },
	rail_top: { x: 128, y: 104, w: 240, h: 34 },
	rail_mid: { x: 128, y: 20, w: 240, h: 34 },
	rail_bottom: { x: 128, y: 62, w: 240, h: 34 },
	stile_mid: { x: 300, y: 160, w: 36, h: 126 },
};

const ORDER: FramePiece[] = [
	"stile_left",
	"stile_right",
	"rail_top",
	"rail_mid",
	"rail_bottom",
	"stile_mid",
];

// marks, in LAID coordinates (drawn across the pieces laid side by side)
const RAIL_MARK = [
	// Λ with a middle stroke: point on the top rail, feet on the bottom rail
	"M 248 36 L 222 124",
	"M 248 36 L 274 124",
	"M 248 36 L 248 124",
	// feet curling outward into loops
	"M 222 124 C 214 130 202 128 204 120 C 206 113 216 115 214 122",
	"M 274 124 C 282 130 294 128 292 120 C 290 113 280 115 282 122",
];
const STILE_MARK = [
	// a "2" on the left stile, base running to the joint
	"M 30 128 C 28 116 40 110 46 118 C 50 124 46 132 40 136 L 30 168 L 56 168",
	"M 34 124 C 34 119 40 118 41 122",
	// the mirrored "2" on the right stile
	"M 82 128 C 84 116 72 110 66 118 C 62 124 66 132 72 136 L 82 168 L 56 168",
	"M 78 124 C 78 119 72 118 71 122",
];
const MID_MARK = [
	"M 318 272 C 314 250 322 226 318 196",
	"M 308 206 L 318 190 L 328 206",
];

const NAMES: Record<FramePiece, { en: string; pt: string; fr: string }> = {
	stile_left: {
		en: "Left stile",
		pt: "Montante esquerdo",
		fr: "Montant gauche",
	},
	stile_right: {
		en: "Right stile",
		pt: "Montante direito",
		fr: "Montant droit",
	},
	rail_top: { en: "Top rail", pt: "Travessa superior", fr: "Traverse du haut" },
	rail_mid: {
		en: "Middle rail",
		pt: "Travessa do meio",
		fr: "Traverse du milieu",
	},
	rail_bottom: {
		en: "Bottom rail",
		pt: "Travessa inferior",
		fr: "Traverse du bas",
	},
	stile_mid: {
		en: "Intermediate stile",
		pt: "Montante intermediário",
		fr: "Montant intermédiaire",
	},
};

export function FrameMarksScene({
	spec,
	t: tap,
}: {
	spec: Extract<SceneSpec, { kind: "marks" }>;
	t?: TapLayer;
}) {
	const { t } = useLocale();
	const stage = spec.stage ?? "laid";
	const [drawn, setDrawn] = useState(!spec.animate);
	const [pos, setPos] = useState<"laid" | "shuffled" | "assembled">(
		spec.animate ? "laid" : stage,
	);
	const [run, setRun] = useState(0);
	useEffect(() => {
		if (!spec.animate) {
			setDrawn(true);
			setPos(stage);
			return;
		}
		setDrawn(false);
		setPos("laid");
		const ids = [
			window.setTimeout(() => {
				setDrawn(true);
				play("page", { volume: 0.5 });
			}, 500),
		];
		if (stage !== "laid")
			ids.push(
				window.setTimeout(() => {
					setPos(stage);
					play("whoosh", { volume: 0.5 });
				}, 3000),
			);
		return () => {
			for (const id of ids) window.clearTimeout(id);
		};
	}, [spec.animate, stage, run]);

	const layout = pos === "laid" ? LAID : pos === "shuffled" ? SHUFFLED : FRAME;
	const litId = lit(spec, tap);
	const labels = tap?.labels ?? (spec.labels ? ORDER : []);
	return (
		<div className="relative flex h-full items-center justify-center bg-stage p-2">
			<svg
				viewBox="0 0 400 300"
				className="h-full max-h-full w-full max-w-[620px]"
				role="img"
			>
				<title>{t(NAMES.rail_top)}</title>
				<defs>
					<pattern
						id="grainH"
						width="60"
						height="9"
						patternUnits="userSpaceOnUse"
					>
						<path
							d="M0 4 C 20 2, 40 6, 60 4"
							stroke="#d8b27a"
							strokeWidth="1"
							fill="none"
						/>
					</pattern>
					<pattern
						id="grainV"
						width="9"
						height="60"
						patternUnits="userSpaceOnUse"
					>
						<path
							d="M4 0 C 2 20, 6 40, 4 60"
							stroke="#d8b27a"
							strokeWidth="1"
							fill="none"
						/>
					</pattern>
					{ORDER.map((id) => (
						<clipPath key={id} id={`clip-${id}`}>
							<rect x={0} y={0} width={LAID[id].w} height={LAID[id].h} rx={2} />
						</clipPath>
					))}
				</defs>
				{ORDER.map((id) => {
					const b = layout[id];
					const base = LAID[id];
					const sx = b.w / base.w;
					const sy = b.h / base.h;
					const vertical = base.h > base.w;
					const c = stateColor(id, litId, tap);
					const paths = id.startsWith("rail")
						? RAIL_MARK
						: id === "stile_mid"
							? MID_MARK
							: STILE_MARK;
					return (
						<g
							key={id}
							style={{
								transform: `translate(${b.x}px, ${b.y}px) scale(${sx}, ${sy})`,
								transition: "transform 1000ms cubic-bezier(.65,0,.35,1)",
							}}
							className={clsx(tap?.onTap && "cursor-pointer")}
							onClick={tap?.onTap ? () => tap.onTap?.(id) : undefined}
						>
							<rect
								width={base.w}
								height={base.h}
								rx={2}
								fill="#f3dcb0"
								stroke={c ?? "#b98d55"}
								strokeWidth={c ? 3 : 1.2}
							/>
							<rect
								width={base.w}
								height={base.h}
								rx={2}
								fill={`url(#${vertical ? "grainV" : "grainH"})`}
								pointerEvents="none"
							/>
							{c && (
								<rect
									width={base.w}
									height={base.h}
									rx={2}
									fill={c}
									opacity={0.25}
									className="animate-pulse"
									pointerEvents="none"
								/>
							)}
							<g clipPath={`url(#clip-${id})`} pointerEvents="none">
								<g transform={`translate(${-base.x} ${-base.y})`}>
									{paths.map((d, i) => (
										<path
											key={d}
											d={d}
											pathLength={1}
											fill="none"
											stroke="#3a3530"
											strokeWidth={2.6}
											strokeLinecap="round"
											strokeLinejoin="round"
											style={{
												strokeDasharray: 1,
												strokeDashoffset: drawn ? 0 : 1,
												transition: `stroke-dashoffset 700ms ease ${drawn ? i * 260 : 0}ms`,
											}}
										/>
									))}
									{id === "stile_mid" && drawn && (
										<text
											x={306}
											y={284}
											className="fill-[#3a3530] font-display text-[14px] font-bold"
										>
											1
										</text>
									)}
								</g>
							</g>
							{labels.includes(id) && (
								<text
									x={base.w / 2}
									y={base.h / 2}
									textAnchor="middle"
									dominantBaseline="middle"
									transform={
										vertical
											? `rotate(-90 ${base.w / 2} ${base.h / 2})`
											: undefined
									}
									className="fill-ink font-display text-[10px] font-bold"
									style={{
										paintOrder: "stroke",
										stroke: "#fff8ec",
										strokeWidth: 3,
									}}
									pointerEvents="none"
								>
									{t(NAMES[id])}
								</text>
							)}
						</g>
					);
				})}
			</svg>
			{spec.animate && (
				<button
					type="button"
					onClick={() => setRun((r) => r + 1)}
					className="absolute bottom-2 right-2 rounded-full bg-paper/90 px-2.5 py-1 font-display text-xs font-semibold shadow-chunky-sm"
				>
					↺
				</button>
			)}
		</div>
	);
}

// ---------------------------------------------------------------------------
// Face and edge of reference
// ---------------------------------------------------------------------------

export type RefSurface = "ref_face" | "ref_chant" | "face2" | "chant2";

export function RefMarksScene({
	spec,
	t,
}: {
	spec: Extract<SceneSpec, { kind: "marks" }>;
	t?: TapLayer;
}) {
	const piece = useMemo(() => {
		const p = cutPiece(createRng(11), "flat", spec.species ?? "yellow_birch");
		return {
			...p,
			size: [5.2, 0.42, 1.5] as [number, number, number],
			position: [0, 0, 0] as [number, number, number],
			rotation: [0, 0, 0] as [number, number, number],
		};
	}, [spec.species]);
	const [L, T, W] = piece.size;
	const y = FLOOR_Y + T / 2;
	const litId = lit(spec, t);
	const e = 0.004;
	const x0 = 0.9;
	const v: [number, number, number] = [x0, T / 2 + e, W / 2 + e];
	const onFace: [number, number, number] = [x0 - 0.42, T / 2 + e, W / 2 - 0.62];
	const onChant: [number, number, number] = [
		x0 - 0.42,
		-T / 2 + 0.05,
		W / 2 + e,
	];
	const surf: {
		id: RefSurface;
		pos: [number, number, number];
		rot: [number, number, number];
		size: [number, number];
	}[] = [
		{
			id: "ref_face",
			pos: [0, T / 2 + 0.003, 0],
			rot: [-Math.PI / 2, 0, 0],
			size: [L, W],
		},
		{
			id: "face2",
			pos: [0, -T / 2 - 0.003, 0],
			rot: [Math.PI / 2, 0, 0],
			size: [L, W],
		},
		{
			id: "ref_chant",
			pos: [0, 0, W / 2 + 0.003],
			rot: [0, 0, 0],
			size: [L, T],
		},
		{
			id: "chant2",
			pos: [0, 0, -W / 2 - 0.003],
			rot: [0, Math.PI, 0],
			size: [L, T],
		},
	];
	return (
		<PlayScene
			className="h-full"
			frame={{ center: [0, y, 0], radius: 2.8, focus: [0.25, 0.9, 1] }}
			hideNamedViews
			resetKey={JSON.stringify(spec)}
		>
			<group position={[0, y, 0]}>
				<PieceMesh piece={piece} />
				{spec.stage !== "laid" && (
					<Line points={[onFace, v, onChant]} color="#2b2118" lineWidth={3.5} />
				)}
				{surf.map((s) => {
					const c = stateColor(s.id, litId, t);
					return (
						<mesh
							key={s.id}
							position={s.pos}
							rotation={s.rot}
							{...tapHandlers(s.id, t)}
						>
							<planeGeometry args={s.size} />
							<meshBasicMaterial
								color={c ?? "#ffffff"}
								transparent
								opacity={c ? 0.4 : 0}
								depthWrite={false}
								side={THREE.DoubleSide}
							/>
						</mesh>
					);
				})}
			</group>
		</PlayScene>
	);
}
