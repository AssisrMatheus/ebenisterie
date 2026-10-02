import clsx from "clsx";
import { Line } from "@react-three/drei";
import { animate, createTimeline } from "animejs";
import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import * as THREE from "three";
import { DirectionScene } from "#/components/play/grainDirection";
import {
	framesForBox,
	PlayScene,
	type SceneFrame,
} from "#/components/play/PlayScene";
import { Label3D } from "#/components/three/Label3D";
import { LogRound, ROUND_SEED } from "#/components/three/LogRound";
import {
	Arrow3D,
	Assembly,
	FaceHighlight,
	FLOOR_Y,
	PieceMesh,
} from "#/components/three/Pieces";
import { WoodPiece } from "#/components/three/WoodPiece";
import {
	BARK_MM,
	LOG_RADIUS_MM,
	lookOf,
	type PieceSpec,
	pieceSize,
	ringAngleOf,
	speciesById,
	type Vec3,
} from "#/lib/games/common";
import { cutPiece } from "#/lib/games/cuts";
import {
	type DirectionQuestion,
	directionAt,
	generateGrainQuestion,
} from "#/lib/games/grain";
import { speciesSample } from "#/lib/games/species";
import type { BoardPart, LogPart, SceneSpec } from "#/lib/learn/types";
import { createRng, hashString } from "#/lib/rng";
import { play } from "#/lib/sfx";
import { FurnitureStage, viewName } from "#/components/plans/planQuestions";
import { HoldZoom } from "#/components/HoldZoom";
import { KeyMap } from "#/components/species/KeyMap";
import { keyPath } from "#/data/species-key";
import { LineTypesDrawing } from "#/components/plans/LineTypesDrawing";
import { Nomenclature } from "#/components/plans/Nomenclature";
import { PlanView } from "#/components/plans/PlanView";
import { SectionView } from "#/components/plans/SectionView";
import { Sheet } from "#/components/plans/Sheet";
import type { LineKind } from "#/lib/games/plans";
import { useLocale } from "#/lib/i18n";
import { generateFurniture } from "#/lib/plans/model";
import { getPlanUnits } from "#/lib/plans/prefs";
import { longGrainPlacement, type LogPlacement } from "#/lib/wood/material";
import { CellsScene } from "./CellsScene";
import { WarpScene } from "./WarpScene";
import { ToolScene } from "#/components/tools/ToolScene";
import { DivideDemo } from "#/components/tools/games/marking";
import { MathBoard } from "#/components/math/MathGame";
import type { MathGameId } from "#/lib/math/problems";
import { FrameMarksScene, RefMarksScene } from "./MarksScene";
import { TermCardsScene, TermVisual } from "#/components/terms/TermVisual";
import { termById } from "#/lib/terms/questions";
import {
	MillScene,
	SawLogScene,
	ShrinkScene,
	WoodPlanesScene,
} from "./SawScenes";
import {
	LEAF,
	lit,
	stateColor,
	SUN,
	type TapLayer,
	TEACH,
	TOMATO,
	tapHandlers,
} from "./sceneKit";

export type { TapLayer };

/** Pulsing translucent overlay used for highlights and tap feedback. */
function Pulse({
	color,
	children,
}: {
	color: string;
	children: (mat: React.Ref<THREE.MeshBasicMaterial>) => React.ReactNode;
}) {
	const mat = useRef<THREE.MeshBasicMaterial>(null);
	useLayoutEffect(() => {
		if (!mat.current) return;
		const a = animate(mat.current, {
			opacity: [0.2, 0.6],
			duration: 700,
			loop: true,
			alternate: true,
			ease: "inOutSine",
		});
		return () => {
			a.pause();
		};
	}, [color]);
	return <>{children(mat)}</>;
}

// ---------------------------------------------------------------------------
// Log round
// ---------------------------------------------------------------------------

const R_OUT = (LOG_RADIUS_MM + BARK_MM) / 100;

function logBands(
	species: string,
): Record<Exclude<LogPart, "rings" | "rays">, [number, number]> {
	const hR = (speciesById(species).heartRatio * LOG_RADIUS_MM) / 100;
	const R = LOG_RADIUS_MM / 100;
	return {
		pith: [0, 0.13],
		heartwood: [0.14, hR - 0.03],
		sapwood: [hR + 0.03, R - 0.06],
		cambium: [R - 0.05, R + 0.02],
		bark: [R + 0.02, R_OUT + 0.02],
	};
}

const PART_ANGLE: Record<LogPart, number> = {
	pith: 0,
	heartwood: 0.5,
	sapwood: 1.6,
	cambium: 2.6,
	bark: 3.5,
	rings: 4.4,
	rays: 5.4,
};

function partAnchor(part: LogPart, species: string, y: number): Vec3 {
	const b = logBands(species);
	const hR = (speciesById(species).heartRatio * LOG_RADIUS_MM) / 100;
	const r =
		part === "rings"
			? hR * 0.6
			: part === "rays"
				? hR * 0.8
				: part === "pith"
					? 0
					: (b[part][0] + b[part][1]) / 2;
	const a = PART_ANGLE[part];
	return [Math.cos(a) * r, y, Math.sin(a) * r];
}

function LogRoundScene({
	spec,
	t,
}: {
	spec: Extract<SceneSpec, { kind: "log_round" }>;
	t?: TapLayer;
}) {
	const species = spec.species ?? "red_oak";
	const bands = logBands(species);
	const top = 0.301;
	// rings / rays run across the whole wood: highlight them with the shader focus instead of a band
	const lit = t?.result?.id ?? t?.reveal ?? spec.highlight;
	const focus = lit === "rings" ? "latewood" : lit === "rays" ? "rays" : null;
	const parts = Object.keys(bands) as (keyof typeof bands)[];
	return (
		<PlayScene
			className="h-full"
			frame={{ center: [0, -0.3, 0], radius: 2.9, focus: [0, 1.4, 0] }}
			hideNamedViews
			resetKey={JSON.stringify(spec)}
		>
			<LogRound
				speciesId={species}
				position={[0, -0.3, 0]}
				spin={0}
				focus={focus}
				magnify={TEACH}
			>
				{parts.map((p) => {
					const [r0, r1] = bands[p];
					const c = stateColor(p, spec.highlight, t);
					return (
						<group key={p}>
							{/* tap target */}
							<mesh
								rotation-x={-Math.PI / 2}
								position={[0, top + 0.002, 0]}
								{...tapHandlers(p, t)}
							>
								{r0 <= 0.001 ? (
									<circleGeometry args={[r1, 32]} />
								) : (
									<ringGeometry args={[r0, r1, 96]} />
								)}
								<meshBasicMaterial transparent opacity={0} depthWrite={false} />
							</mesh>
							{c && (
								<Pulse color={c}>
									{(mat) => (
										<mesh
											rotation-x={-Math.PI / 2}
											position={[0, top + 0.004, 0]}
										>
											{r0 <= 0.001 ? (
												<circleGeometry args={[r1, 32]} />
											) : (
												<ringGeometry args={[r0, r1, 96]} />
											)}
											<meshBasicMaterial
												ref={mat}
												color={c}
												transparent
												opacity={0.4}
												depthWrite={false}
											/>
										</mesh>
									)}
								</Pulse>
							)}
						</group>
					);
				})}
				{(t?.labels ?? spec.labels ?? []).map((p) => (
					<Label3D
						key={p}
						text={t?.names?.[p] ?? p}
						position={partAnchor(p as LogPart, species, 0.62)}
						height={0.26}
					/>
				))}
				{t?.markers?.map((p, i) => (
					<Label3D
						key={p}
						text={String(i + 1)}
						bg={SUN}
						fg="#2b2118"
						position={partAnchor(p as LogPart, species, 0.55)}
						height={0.46}
					/>
				))}
			</LogRound>
		</PlayScene>
	);
}

// ---------------------------------------------------------------------------
// Board surfaces
// ---------------------------------------------------------------------------

const BOARD_NORMALS: Record<Exclude<BoardPart, "arete">, Vec3> = {
	face: [0, 1, 0],
	chant: [0, 0, 1],
	bout: [1, 0, 0],
};

function boardAnchor(part: BoardPart, size: Vec3): Vec3 {
	const [L, T, W] = size;
	if (part === "face") return [-L * 0.15, T / 2 + 0.35, 0];
	if (part === "chant") return [-L * 0.15, 0, W / 2 + 0.35];
	if (part === "bout") return [L / 2 + 0.4, 0, 0];
	return [L * 0.2, T / 2 + 0.25, W / 2 + 0.25];
}

function BoardScene({
	spec,
	t,
}: {
	spec: Extract<SceneSpec, { kind: "board" }>;
	t?: TapLayer;
}) {
	const piece = useMemo(
		() =>
			cutPiece(
				createRng(hashString(`board-${spec.species}`)),
				"flat",
				spec.species ?? "red_oak",
			),
		[spec.species],
	);
	const [frame, setFrame] = useState<SceneFrame | null>(null);
	const [L, T, W] = piece.size;
	const parts: BoardPart[] = ["face", "chant", "bout", "arete"];
	const overlay = (
		<>
			{parts.map((p) => {
				const c = stateColor(p, spec.highlight, t);
				if (p === "arete") {
					return (
						<group key={p}>
							<mesh
								position={[0, T / 2, W / 2]}
								rotation-z={Math.PI / 2}
								{...tapHandlers(p, t)}
							>
								<cylinderGeometry args={[0.09, 0.09, L, 8]} />
								<meshBasicMaterial transparent opacity={0} depthWrite={false} />
							</mesh>
							{c && (
								<mesh position={[0, T / 2, W / 2]} rotation-z={Math.PI / 2}>
									<cylinderGeometry args={[0.025, 0.025, L * 1.01, 10]} />
									<meshBasicMaterial color={c} />
								</mesh>
							)}
						</group>
					);
				}
				const n = BOARD_NORMALS[p];
				return (
					<group key={p}>
						{/* tap target: slightly inflated invisible box face */}
						<mesh
							position={[
								n[0] * (L / 2 + 0.01),
								n[1] * (T / 2 + 0.01),
								n[2] * (W / 2 + 0.01),
							]}
							rotation={
								p === "face"
									? [-Math.PI / 2, 0, 0]
									: p === "bout"
										? [0, Math.PI / 2, 0]
										: [0, 0, 0]
							}
							{...tapHandlers(p, t)}
						>
							<planeGeometry
								args={
									p === "face"
										? [L, W]
										: p === "bout"
											? [W, T + 0.05]
											: [L, T + 0.05]
								}
							/>
							<meshBasicMaterial
								transparent
								opacity={0}
								depthWrite={false}
								side={THREE.DoubleSide}
							/>
						</mesh>
						{c && <FaceHighlight size={piece.size} normal={n} color={c} />}
					</group>
				);
			})}
			{(t?.labels ?? []).map((p) => (
				<Label3D
					key={p}
					text={t?.names?.[p] ?? p}
					position={boardAnchor(p as BoardPart, piece.size)}
				/>
			))}
			{t?.markers?.map((p, i) => (
				<Label3D
					key={p}
					text={String(i + 1)}
					bg={SUN}
					fg="#2b2118"
					position={boardAnchor(p as BoardPart, piece.size)}
					height={0.32}
				/>
			))}
		</>
	);
	return (
		<PlayScene
			className="h-full"
			frame={frame}
			hideNamedViews={!!t?.onTap || !!t?.markers}
			initialView={spec.view ?? "iso"}
			resetKey={JSON.stringify(spec)}
		>
			<Assembly
				dropKey={piece.id}
				overlay={overlay}
				onSettled={(b) => setFrame(framesForBox(piece.size, [0, 0, 0], b))}
			>
				<PieceMesh piece={piece} />
			</Assembly>
		</PlayScene>
	);
}

// ---------------------------------------------------------------------------
// From the log to the board
// ---------------------------------------------------------------------------

const LOG_LEN = 4;
const LOG_Y = FLOOR_Y + LOG_LEN / 2;
const BOARDS: Record<
	"flat" | "rift" | "quarter",
	{ beta: number; alpha: number; d: number }
> = {
	flat: { beta: 90, alpha: 180, d: 150 },
	rift: { beta: 225, alpha: 270, d: 150 },
	quarter: { beta: 0, alpha: 0, d: 150 },
};
const BW = 1.4;
const BT = 0.3;

function boardInLog(kind: keyof typeof BOARDS) {
	const b = BOARDS[kind];
	const beta = THREE.MathUtils.degToRad(b.beta);
	const a = THREE.MathUtils.degToRad(b.alpha);
	const cx = b.d * Math.cos(beta);
	const cy = b.d * Math.sin(beta);
	const placement: LogPlacement = longGrainPlacement({
		cx,
		cy,
		cz: 1200,
		widthAngle: a,
	});
	// board axes in world: X (length) = up, Y (thickness), Z (width); log (x, y) -> world (x, -y)
	const X = new THREE.Vector3(0, 1, 0);
	const Y = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
	const Z = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
	const quat = new THREE.Quaternion().setFromRotationMatrix(
		new THREE.Matrix4().makeBasis(X, Y, Z),
	);
	const pos = new THREE.Vector3(cx / 100, LOG_Y, -cy / 100);
	return { placement, quat, pos, Y, Z };
}

function ExtractBoard({
	kind,
	species,
	extract,
}: {
	kind: keyof typeof BOARDS;
	species: string;
	extract: boolean;
}) {
	const g = useRef<THREE.Group>(null!);
	const info = useMemo(() => boardInLog(kind), [kind]);
	const look = useMemo(() => lookOf(speciesById(species)), [species]);
	useLayoutEffect(() => {
		const grp = g.current;
		grp.position.copy(info.pos);
		grp.quaternion.copy(info.quat);
		if (!extract) return;
		const tl = createTimeline({ defaults: { ease: "inOutCubic" } })
			.add(grp, { y: LOG_Y + LOG_LEN + 0.3, duration: 1400 }, 400)
			.call(() => play("wood_place", { volume: 0.7 }), 1700)
			.add(
				grp,
				{ x: info.pos.x * 1.6 + 1.5, z: info.pos.z * 1.6 + 1.5, duration: 900 },
				1800,
			);
		return () => {
			tl.pause();
		};
	}, [extract, info]);
	return (
		<group ref={g}>
			<WoodPiece
				look={look}
				placement={info.placement}
				size={[LOG_LEN - 0.02, BT, BW]}
				seed={ROUND_SEED}
				logRadiusMm={LOG_RADIUS_MM / TEACH}
				magnify={TEACH}
			/>
		</group>
	);
}

function LogToBoardScene({
	spec,
	t,
}: {
	spec: Extract<SceneSpec, { kind: "log_to_board" }>;
	t?: TapLayer;
}) {
	const species = spec.species ?? "red_oak";
	const topY = LOG_Y + LOG_LEN / 2 + 0.006;
	const kinds = Object.keys(BOARDS) as (keyof typeof BOARDS)[];
	return (
		<PlayScene
			className="h-full"
			frame={{
				center: [0, LOG_Y + 0.8, 0],
				radius: 4.2,
				focus: [0.3, 1.3, 0.4],
			}}
			hideNamedViews
			resetKey={JSON.stringify(spec)}
		>
			<LogRound
				speciesId={species}
				thickness={LOG_LEN}
				position={[0, LOG_Y, 0]}
				spin={0}
				magnify={TEACH}
			/>
			{kinds.map((k) => {
				const { pos, Y, Z } = boardInLog(k);
				const c = stateColor(k, spec.highlight, t) ?? "#2b2118";
				const corner = (sy: number, sz: number) =>
					new THREE.Vector3(pos.x, topY, pos.z)
						.addScaledVector(Y, (sy * BT) / 2)
						.addScaledVector(Z, (sz * BW) / 2);
				const pts = [
					corner(-1, -1),
					corner(-1, 1),
					corner(1, 1),
					corner(1, -1),
					corner(-1, -1),
				];
				const quat = new THREE.Quaternion().setFromRotationMatrix(
					new THREE.Matrix4().makeBasis(
						Z,
						Y.clone().negate(),
						new THREE.Vector3(0, 1, 0),
					),
				);
				return (
					<group key={k}>
						<Line points={pts} color={c} lineWidth={c === "#2b2118" ? 2 : 4} />
						<mesh
							position={[pos.x, topY + 0.002, pos.z]}
							quaternion={quat}
							{...tapHandlers(k, t)}
						>
							<planeGeometry args={[BW + 0.2, BT + 0.35]} />
							<meshBasicMaterial
								transparent
								opacity={0}
								depthWrite={false}
								side={THREE.DoubleSide}
							/>
						</mesh>
						{(t?.labels ?? []).includes(k) && (
							<Label3D
								text={t?.names?.[k] ?? k}
								position={[pos.x, topY + 0.5, pos.z]}
							/>
						)}
						{t?.markers?.includes(k) && (
							<Label3D
								text={String(t.markers.indexOf(k) + 1)}
								bg={SUN}
								fg="#2b2118"
								position={[pos.x, topY + 0.45, pos.z]}
								height={0.32}
							/>
						)}
					</group>
				);
			})}
			{spec.highlight && spec.animate === "extract" && (
				<ExtractBoard kind={spec.highlight} species={species} extract />
			)}
		</PlayScene>
	);
}

// ---------------------------------------------------------------------------
// A cut, with its ring angle drawn on the end grain
// ---------------------------------------------------------------------------

function AngleOverlay({ piece }: { piece: PieceSpec }) {
	const [L, , W] = piece.size;
	const p = piece.placement;
	const d = Math.hypot(p.center[0], p.center[1]);
	const tangentLog = new THREE.Vector3(-p.center[1] / d, p.center[0] / d, 0);
	const tObj = tangentLog.applyMatrix3(
		new THREE.Matrix3().copy(p.basis).invert(),
	);
	tObj.x = 0;
	tObj.normalize();
	const x = L / 2 + 0.006;
	const half = W * 0.42;
	const angle = Math.round(ringAngleOf(p));
	return (
		<group>
			<Line
				points={[
					[x, 0, -half],
					[x, 0, half],
				]}
				color="#1982c4"
				lineWidth={4}
			/>
			<Line
				points={[
					[x, -tObj.y * half, -tObj.z * half],
					[x, tObj.y * half, tObj.z * half],
				]}
				color={SUN}
				lineWidth={4}
			/>
			<Label3D
				text={`${angle}°`}
				position={[x + 0.3, 0.45, 0]}
				bg={SUN}
				fg="#2b2118"
			/>
		</group>
	);
}

function CutScene({ spec }: { spec: Extract<SceneSpec, { kind: "cut" }> }) {
	const piece = useMemo(
		() =>
			cutPiece(
				createRng(hashString(`cut-${spec.cut}-${spec.species}`)),
				spec.cut,
				spec.species ?? "red_oak",
			),
		[spec.cut, spec.species],
	);
	const [frame, setFrame] = useState<SceneFrame | null>(null);
	return (
		<PlayScene
			className="h-full"
			frame={frame}
			initialView={spec.view ?? (spec.showAngle ? "bout" : "iso")}
			resetKey={JSON.stringify(spec)}
		>
			<Assembly
				dropKey={piece.id}
				overlay={
					spec.showAngle && piece.shape !== "slab" ? (
						<AngleOverlay piece={piece} />
					) : null
				}
				onSettled={(b) =>
					setFrame(framesForBox(pieceSize(piece), [0, 0, 0], b))
				}
			>
				<PieceMesh piece={piece} />
			</Assembly>
		</PlayScene>
	);
}

// ---------------------------------------------------------------------------
// Species samples
// ---------------------------------------------------------------------------

function SampleScene({
	spec,
}: {
	spec: Extract<SceneSpec, { kind: "sample" }>;
}) {
	const piece = useMemo(
		() =>
			speciesSample(
				createRng(hashString(`sample-${spec.species}`)),
				spec.species,
				{ includeSapwood: spec.sapwood ?? true },
			),
		[spec.species, spec.sapwood],
	);
	const [frame, setFrame] = useState<SceneFrame | null>(null);
	return (
		<PlayScene
			className="h-full"
			frame={frame}
			initialView={spec.view ?? "iso"}
			initialLoupe={spec.loupe}
			resetKey={JSON.stringify(spec)}
		>
			<Assembly
				dropKey={piece.id}
				onSettled={(b) => setFrame(framesForBox(piece.size, [0, 0, 0], b))}
			>
				<PieceMesh piece={piece} focus={spec.focus} />
			</Assembly>
		</PlayScene>
	);
}

function CompareScene({
	spec,
	t,
}: {
	spec: Extract<SceneSpec, { kind: "compare" }>;
	t?: TapLayer;
}) {
	const pieces = useMemo(() => {
		const mk = (sp: string, z: number, salt: string) => {
			const p = speciesSample(createRng(hashString(`cmp-${sp}-${salt}`)), sp, {
				includeSapwood: false,
			});
			return {
				...p,
				size: [2.4, 0.5, 1.0] as Vec3,
				position: [0, z, 0] as Vec3,
			};
		};
		// stacked, so both ends fill a portrait phone screen in the End view
		return [mk(spec.a, 0.7, "a"), mk(spec.b, 0, "b")];
	}, [spec.a, spec.b]);
	const [frame, setFrame] = useState<SceneFrame | null>(null);
	const ids = ["a", "b"];
	return (
		<PlayScene
			className="h-full"
			frame={frame}
			initialView={spec.view ?? "bout"}
			initialLoupe={spec.loupe}
			loupeZoom={1.2}
			vignette={false}
			resetKey={JSON.stringify(spec)}
		>
			<Assembly
				dropKey={`${spec.a}-${spec.b}`}
				onSettled={(b) => setFrame(framesForBox([2.4, 1.2, 1.0], [0, 0, 0], b))}
				overlay={pieces.map((p, i) => {
					const c = stateColor(ids[i], null, t);
					return (
						<group key={p.id}>
							<Label3D
								text={i === 0 ? "A" : "B"}
								position={[1.3, p.position[1] + 0.12, -0.36]}
								bg={c ?? SUN}
								fg="#2b2118"
								height={0.18}
							/>
						</group>
					);
				})}
			>
				{pieces.map((p, i) => (
					<group key={p.id} {...tapHandlers(ids[i], t)}>
						<PieceMesh
							piece={p}
							focus={spec.focus}
							tint={stateColor(ids[i], null, t) ?? undefined}
							tintAmount={stateColor(ids[i], null, t) ? 0.25 : 0}
						/>
					</group>
				))}
			</Assembly>
		</PlayScene>
	);
}

// ---------------------------------------------------------------------------
// Planing: with the grain = clean shaving, against = tear-out
// ---------------------------------------------------------------------------

function planingPiece(reversing: boolean): PieceSpec {
	const L = 4.4;
	const base = longGrainPlacement({
		cx: 0,
		cy: 150,
		cz: 900,
		widthAngle: 0,
		slope: reversing ? 0 : 0.16,
	});
	let placement = base;
	if (reversing) {
		const lambda = L * 100 * 2.4;
		const k = (2 * Math.PI) / lambda;
		const nLog = new THREE.Vector3(0, 1, 0).applyMatrix3(base.basis);
		const dir = new THREE.Vector2(nLog.x, nLog.y).normalize();
		const phase = Math.PI / 2 - k * (900 + (-L / 6) * 100);
		placement = {
			...base,
			wave: {
				dir: [dir.x, dir.y],
				amp: Math.tan(0.17) / k,
				length: lambda,
				phase,
			},
		};
	}
	return {
		id: `plane-${reversing}`,
		size: [L, 0.4, 1.3],
		position: [0, 0, 0],
		placement,
		speciesId: "red_oak",
		seed: 11,
	};
}

function FibreLines({ piece }: { piece: PieceSpec }) {
	const [L, T, W] = piece.size;
	const lines = useMemo(() => {
		const out: THREE.Vector3[][] = [];
		for (let k = 0; k < 7; k++) {
			const pts: THREE.Vector3[] = [];
			let y = -T / 2 + (T * (k + 0.5)) / 7;
			let x = -L / 2;
			const step = L / 80;
			for (let i = 0; i <= 80 && Math.abs(y) <= T / 2; i++) {
				pts.push(new THREE.Vector3(x, y, W / 2 + 0.006));
				const f = directionAt(
					piece,
					new THREE.Vector3(x, y, W / 2),
					new THREE.Vector3(0, 0, 1),
				).fiber;
				const fx = Math.abs(f[0]) < 1e-3 ? 1e-3 : f[0];
				y += (f[1] / fx) * step;
				x += step;
			}
			if (pts.length > 2) out.push(pts);
		}
		return out;
	}, [piece, L, T, W]);
	return (
		<>
			{lines.map((pts, i) => (
				<Line
					key={i}
					points={pts}
					color={SUN}
					lineWidth={2.5}
					transparent
					opacity={0.9}
				/>
			))}
		</>
	);
}

function HandPlane({
	piece,
	mode,
}: {
	piece: PieceSpec;
	mode: "with" | "against";
}) {
	const [L, T] = piece.size;
	const g = useRef<THREE.Group>(null!);
	const [chips, setChips] = useState<{ x: number; ok: boolean; id: number }[]>(
		[],
	);
	// correct direction at the middle of the board
	const dir = useMemo(() => {
		const d = directionAt(
			piece,
			new THREE.Vector3(-L / 4, T / 2, 0),
			new THREE.Vector3(0, 1, 0),
		).answer;
		return d === "+x" ? 1 : -1;
	}, [piece, L, T]);
	const travel = mode === "with" ? dir : -dir;
	useLayoutEffect(() => {
		const grp = g.current;
		let id = 0;
		const start = (-travel * L) / 2 - travel * 0.6;
		const end = (travel * L) / 2 + travel * 0.6;
		grp.position.set(start, T / 2 + 0.2, 0);
		const a = animate(grp, {
			x: [start, end],
			duration: 2600,
			ease: "inOutSine",
			loop: true,
			loopDelay: 700,
			onUpdate: () => {
				const x = grp.position.x;
				if (Math.abs(x) > L / 2 - 0.1 || Math.random() > 0.25) return;
				const local = directionAt(
					piece,
					new THREE.Vector3(x, T / 2, 0),
					new THREE.Vector3(0, 1, 0),
				).answer;
				const ok = (local === "+x" ? 1 : -1) === travel;
				setChips((c) => [...c.slice(-18), { x, ok, id: ++id }]);
			},
			onLoop: () => setChips([]),
		});
		return () => {
			a.pause();
		};
	}, [piece, travel, L, T]);
	return (
		<>
			<group ref={g}>
				{/* a simple wooden hand plane: body, tote, knob */}
				<mesh castShadow position={[0, 0.02, 0]}>
					<boxGeometry args={[1.0, 0.26, 0.42]} />
					<meshStandardMaterial color="#b33a2c" roughness={0.5} />
				</mesh>
				<mesh castShadow position={[-0.25 * travel, 0.28, 0]}>
					<boxGeometry args={[0.18, 0.3, 0.12]} />
					<meshStandardMaterial color="#6b3f1d" roughness={0.6} />
				</mesh>
				<mesh castShadow position={[0.35 * travel, 0.22, 0]}>
					<sphereGeometry args={[0.1, 16, 12]} />
					<meshStandardMaterial color="#6b3f1d" roughness={0.6} />
				</mesh>
				<mesh position={[0.05, 0.2, 0]} rotation-z={0.6 * travel}>
					<boxGeometry args={[0.04, 0.3, 0.36]} />
					<meshStandardMaterial
						color="#9aa3ad"
						metalness={0.7}
						roughness={0.3}
					/>
				</mesh>
			</group>
			{chips.map((c) =>
				c.ok ? (
					<mesh
						key={c.id}
						position={[
							c.x - travel * 0.3,
							T / 2 + 0.25,
							(c.id % 3) * 0.08 - 0.08,
						]}
						rotation={[c.id, 0.3, 0]}
					>
						<torusGeometry args={[0.07, 0.02, 6, 12, Math.PI * 1.4]} />
						<meshStandardMaterial color="#e9c89a" roughness={0.8} />
					</mesh>
				) : (
					<mesh
						key={c.id}
						position={[c.x, T / 2 + 0.004, (c.id % 5) * 0.14 - 0.28]}
						rotation-x={-Math.PI / 2}
					>
						<circleGeometry args={[0.05 + (c.id % 3) * 0.02, 5]} />
						<meshBasicMaterial color="#3a1d0c" />
					</mesh>
				),
			)}
		</>
	);
}

function PlaningScene({
	spec,
}: {
	spec: Extract<SceneSpec, { kind: "planing" }>;
}) {
	const piece = useMemo(() => planingPiece(!!spec.reversing), [spec.reversing]);
	const [frame, setFrame] = useState<SceneFrame | null>(null);
	const [L, T] = piece.size;
	const mode = spec.animate && spec.animate !== "none" ? spec.animate : null;
	const arrows = useMemo(() => {
		if (mode !== "with") return [];
		const zones = spec.reversing ? [-L / 3, L / 4] : [0];
		return zones.map((x) => {
			const d =
				directionAt(
					piece,
					new THREE.Vector3(x, T / 2, 0),
					new THREE.Vector3(0, 1, 0),
				).answer === "+x"
					? 1
					: -1;
			return { x, d };
		});
	}, [mode, piece, spec.reversing, L, T]);
	return (
		<PlayScene
			className="h-full"
			frame={frame}
			initialView={spec.showFibres ? "chant" : "iso"}
			resetKey={JSON.stringify(spec)}
		>
			<Assembly
				dropKey={piece.id}
				onSettled={(b) =>
					setFrame(framesForBox(piece.size, [0, 0, 0], b, [0, 0.6, 1]))
				}
				overlay={
					<>
						{spec.showFibres && <FibreLines piece={piece} />}
						{mode && <HandPlane piece={piece} mode={mode} />}
						{arrows.map((a) => (
							<Arrow3D
								key={a.x}
								from={[a.x - a.d * 0.6, T / 2 + 0.05, 0.45]}
								to={[a.x + a.d * 0.6, T / 2 + 0.05, 0.45]}
								color={LEAF}
								selected={false}
								state="correct"
								doubleHeaded={false}
								radius={0.03}
							/>
						))}
					</>
				}
			>
				<PieceMesh piece={piece} />
			</Assembly>
		</PlayScene>
	);
}

// ---------------------------------------------------------------------------
// A solved assembly
// ---------------------------------------------------------------------------

function AssemblySceneView({
	spec,
}: {
	spec: Extract<SceneSpec, { kind: "assembly" }>;
}) {
	const q = useMemo(
		() =>
			generateGrainQuestion(
				createRng(hashString(`asm-${spec.assembly}`)),
				`grain:dir:${spec.assembly}`,
			) as DirectionQuestion,
		[spec.assembly],
	);
	const [frame, setFrame] = useState<SceneFrame | null>(null);
	const answer = useMemo(
		() => ({
			picks: Object.fromEntries(q.regions.map((r) => [r.id, r.answer])),
			active: null,
		}),
		[q],
	);
	const noop = useCallback(() => {}, []);
	return (
		<PlayScene className="h-full" frame={frame} resetKey={q.itemKey}>
			<DirectionScene
				q={q}
				answer={answer}
				setAnswer={noop}
				revealed={spec.reveal ?? true}
				onFrame={setFrame}
			/>
		</PlayScene>
	);
}

// ---------------------------------------------------------------------------
// Interprétation de plans
// ---------------------------------------------------------------------------

function useFurniture(
	kind: Extract<SceneSpec, { kind: "drawing" }>["furniture"],
	seed = 1,
) {
	const units = getPlanUnits();
	return useMemo(
		() => generateFurniture(createRng(seed * 7919 + 13), kind, { units }),
		[kind, seed, units],
	);
}

function FurnitureScene({
	spec,
	t,
}: {
	spec: Extract<SceneSpec, { kind: "furniture" }>;
	t?: TapLayer;
}) {
	const f = useFurniture(spec.furniture, spec.seed);
	const h = lit(spec, t);
	return (
		<FurnitureStage
			furniture={f}
			highlight={h}
			explode={spec.explode ? 0.6 : 0}
			markers={t?.markers}
			onPartClick={
				t?.onTap
					? (id) => {
							const part = f.parts.find((x) => x.id === id);
							if (part) t.onTap?.(part.role);
						}
					: undefined
			}
		/>
	);
}

const VIEW_IDS = ["face", "dessus", "cote_droit"];

function DrawingScene({
	spec,
	t,
}: {
	spec: Extract<SceneSpec, { kind: "drawing" }>;
	t?: TapLayer;
}) {
	const { lang } = useLocale();
	const units = getPlanUnits();
	const f = useFurniture(spec.furniture, spec.seed);
	const h = lit(spec, t);
	const viewHit =
		h && VIEW_IDS.includes(h) ? (h as "face" | "dessus" | "cote_droit") : null;
	const partHit = h && !VIEW_IDS.includes(h) ? h : null;
	const views =
		spec.views ??
		(spec.section ? ["face", "dessus"] : ["face", "dessus", "cote_droit"]);
	const axis = spec.cutPlane ?? spec.section ?? null;
	const plane = axis ? { axis, at: f.size[axis === "x" ? 0 : 2] * 0.5 } : null;
	const badges = t?.markers?.every((m) => VIEW_IDS.includes(m))
		? Object.fromEntries(t.markers.map((v, i) => [v, String(i + 1)]))
		: undefined;
	return (
		<div className="flex h-full flex-col items-center justify-center gap-2 overflow-hidden bg-ground p-3 pt-14">
			<div
				className={clsx(
					"flex min-h-0 w-full max-w-5xl flex-1 gap-2",
					spec.section && "flex-col sm:flex-row",
				)}
			>
				<HoldZoom className="flex min-h-0 flex-1 items-center justify-center rounded-xl bg-sheet p-1 shadow-chunky [&>svg]:h-full [&>svg]:w-full">
					<Sheet
						furniture={f}
						lang={lang}
						units={units}
						views={views as ("face" | "dessus" | "cote_droit")[]}
						dims={spec.dims ?? "overall"}
						titles={!t?.onTap && !t?.markers}
						repereBubbles={!!spec.letters}
						legend={!!spec.letters}
						iso={!t?.onTap && !t?.markers}
						cartouche={false}
						highlight={partHit}
						frameView={spec.highlightView ?? viewHit}
						frameColor={t?.result ? (t.result.ok ? LEAF : TOMATO) : undefined}
						viewBadges={badges}
						cutPlane={
							plane && spec.cutPlane
								? {
										plane,
										look: -1,
										label: "A",
										view: spec.cutPlane === "x" ? "face" : "dessus",
									}
								: undefined
						}
						onViewClick={
							t?.onTap && t.tapViews ? (v) => t.onTap?.(v) : undefined
						}
						onPartClick={
							t?.onTap && !t.tapViews ? (p) => t.onTap?.(p.role) : undefined
						}
					/>
				</HoldZoom>
				{spec.section && plane && (
					<HoldZoom className="flex min-h-0 flex-1 items-center justify-center rounded-xl bg-sheet p-1 shadow-chunky [&>svg]:h-full [&>svg]:w-full">
						<SectionView
							furniture={f}
							plane={plane}
							look={-1}
							label="A"
							lang={lang}
							units={units}
							dims="none"
						/>
					</HoldZoom>
				)}
			</div>
			{spec.list && (
				<div className="max-h-[40%] w-full max-w-5xl shrink-0 overflow-auto rounded-xl bg-sheet p-2 shadow-chunky">
					<Nomenclature
						furniture={f}
						lang={lang}
						units={units}
						showLetter
						caption
					/>
				</div>
			)}
		</div>
	);
}

function LinesScene({
	spec,
	t,
}: {
	spec: Extract<SceneSpec, { kind: "lines" }>;
	t?: TapLayer;
}) {
	const h = lit(spec, t) as LineKind | null;
	return (
		<div className="flex h-full items-center justify-center overflow-hidden bg-ground p-3 pt-14">
			<HoldZoom
				className="flex max-h-full w-full max-w-3xl items-center justify-center rounded-xl bg-sheet p-1 shadow-chunky [&>svg]:max-h-full"
				zoom={
					<LineTypesDrawing
						highlight={h}
						markers={t?.markers as LineKind[] | undefined}
					/>
				}
			>
				<LineTypesDrawing
					highlight={h}
					markers={t?.markers as LineKind[] | undefined}
					onLineClick={t?.onTap ? (k) => t.onTap?.(k) : undefined}
				/>
			</HoldZoom>
		</div>
	);
}

/** The piece turns to face the chosen direction, then its 2D view appears (what a projection is). */
function ProjectScene({
	spec,
}: {
	spec: Extract<SceneSpec, { kind: "project" }>;
}) {
	const { lang } = useLocale();
	const f = useFurniture(spec.furniture, spec.seed);
	const [phase, setPhase] = useState(0);
	useEffect(() => {
		setPhase(0);
		const a = setTimeout(() => setPhase(1), 900);
		const b = setTimeout(() => {
			setPhase(2);
			play("page");
		}, 2300);
		return () => {
			clearTimeout(a);
			clearTimeout(b);
		};
	}, [spec.view, f.id]);
	const cam =
		spec.view === "face" ? "chant" : spec.view === "dessus" ? "face" : "bout";
	return (
		<div className="relative h-full">
			<FurnitureStage
				furniture={f}
				view={phase >= 1 ? cam : "iso"}
				viewKey={phase >= 1 ? "p" : "i"}
			/>
			{phase >= 2 && (
				<div className="pointer-events-none absolute bottom-16 right-3 left-3 animate-pop rounded-2xl border-2 border-b-4 border-alloy bg-sheet/95 p-1 shadow-xl sm:left-auto sm:w-[min(46%,480px)]">
					<div className="px-2 pt-1 font-display text-sm font-bold text-ink">
						{viewName(spec.view)}
					</div>
					{/* fixed height: the drawing is fitted inside, never overflows */}
					<div className="flex h-[26dvh] items-center justify-center p-1">
						<PlanView
							furniture={f}
							view={spec.view}
							lang={lang}
							dims="none"
							title={false}
							className="h-full w-full"
						/>
					</div>
				</div>
			)}
		</div>
	);
}

// ---------------------------------------------------------------------------

export function LessonScene({
	spec,
	tap,
}: {
	spec: SceneSpec;
	tap?: TapLayer;
}) {
	useEffect(
		() => () => {
			document.body.style.cursor = "";
		},
		[],
	);
	switch (spec.kind) {
		case "log_round":
			return <LogRoundScene spec={spec} t={tap} />;
		case "board":
			return <BoardScene spec={spec} t={tap} />;
		case "log_to_board":
			return <LogToBoardScene spec={spec} t={tap} />;
		case "cut":
			return <CutScene spec={spec} />;
		case "sample":
			return <SampleScene spec={spec} />;
		case "compare":
			return <CompareScene spec={spec} t={tap} />;
		case "planing":
			return <PlaningScene spec={spec} />;
		case "assembly":
			return <AssemblySceneView spec={spec} />;
		case "furniture":
			return <FurnitureScene spec={spec} t={tap} />;
		case "drawing":
			return <DrawingScene spec={spec} t={tap} />;
		case "lines":
			return <LinesScene spec={spec} t={tap} />;
		case "project":
			return <ProjectScene spec={spec} />;
		case "saw_log":
			return <SawLogScene spec={spec} t={tap} />;
		case "wood_planes":
			return <WoodPlanesScene spec={spec} t={tap} />;
		case "mill":
			return <MillScene spec={spec} t={tap} />;
		case "shrink":
			return <ShrinkScene spec={spec} />;
		case "math_example":
			return (
				<MathBoard
					q={{ kind: "math_game", itemKey: `math:${spec.game}`, game: spec.game as MathGameId, seed: spec.seed, tool: "math" }}
					answer={null}
					setAnswer={() => {}}
					revealed
				/>
			);
		case "tool_demo":
			return <DivideDemo />;
		case "tool":
			return <ToolScene spec={spec} onPartTap={tap?.onTap} lit={lit(spec, tap)} />;
		case "warp":
			return <WarpScene spec={spec} />;
		case "cells":
			return <CellsScene spec={spec} t={tap} />;
		case "key_map":
			return (
				<div className="flex h-full items-center justify-center bg-stage p-4">
					<div className="sheet w-full max-w-[560px] rounded-xl p-3">
						<KeyMap
							path={spec.species ? keyPath(spec.species).map((s) => s.couplet.id) : []}
							current={spec.species ?? null}
						/>
					</div>
				</div>
			);
		case "term": {
			const d = termById(spec.id);
			return d ? (
				<TermVisual d={d} renderScene={(s, hide) => <LessonScene spec={s} tap={hide ? { markers: [] } : undefined} />} />
			) : null;
		}
		case "term_cards":
			return <TermCardsScene ids={spec.ids} t={tap} />;
		case "marks":
			return spec.variant === "frame" ? (
				<FrameMarksScene spec={spec} t={tap} />
			) : (
				<RefMarksScene spec={spec} t={tap} />
			);
	}
}
