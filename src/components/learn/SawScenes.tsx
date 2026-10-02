/**
 * Sawing lessons: a log is sawn in front of you and every piece keeps the wood of the log it came
 * from (same solid-wood field, same seed), so you see WHICH part of the log becomes WHICH cut.
 *  - SawLogScene   : sawing patterns (en plot / sur dosse, 4 méthodes sur quartier, équarrissage)
 *  - WoodPlanesScene: the three sections of wood (transversale, radiale, tangentielle)
 *  - MillScene     : délignage, tronçonnage, refente (book-matched)
 *  - ShrinkScene   : where wood shrinks (tangential ≈ 2 × radial) and how each piece deforms
 */
import { Line } from "@react-three/drei";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { animate } from "animejs";
import { RotateCcw } from "lucide-react";
import {
	type ReactNode,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import * as THREE from "three";
import { PlayScene, type SceneFrame } from "#/components/play/PlayScene";
import { Label3D } from "#/components/three/Label3D";
import {
	LogRound,
	ROUND_PLACEMENT,
	ROUND_SEED,
} from "#/components/three/LogRound";
import { FLOOR_Y } from "#/components/three/Pieces";
import { LOG_RADIUS_MM, lookOf, speciesById } from "#/lib/games/common";
import type { SceneSpec } from "#/lib/learn/types";
import { play, playSaw } from "#/lib/sfx";
import {
	applyLook,
	applyPlacement,
	createWoodMaterial,
	createWoodUniforms,
} from "#/lib/wood/material";
import {
	area,
	centroid,
	clipAll,
	type CutZone,
	densify,
	disk,
	type Half,
	KERF,
	type P2,
	R_BARK,
	R_WOOD,
	type SawPiece,
	sawLog,
	shrinkPoint,
	type ZoneRun,
} from "#/lib/wood/sawing";
import { m } from "#/paraglide/messages";
import { lit, type TapLayer, TEACH, tapHandlers } from "./sceneKit";

type Tap = TapLayer | undefined;

export const ZONE_COLOR: Record<CutZone | "cant", string> = {
	dosse: "#ffca3a",
	faux_quartier: "#1982c4",
	quartier: "#8ac926",
	coeur: "#ff595e",
	croute: "#6b4f3a",
	cant: "#a78bfa",
};

export function zoneName(z: string) {
	switch (z) {
		case "dosse":
			return m.zone_dosse();
		case "faux_quartier":
			return m.zone_faux_quartier();
		case "quartier":
			return m.zone_quartier();
		case "coeur":
			return m.zone_coeur();
		case "croute":
			return m.zone_croute();
		case "cant":
			return m.zone_cant();
		case "transversal":
			return m.plane_transversal();
		case "radial":
			return m.plane_radial();
		case "tangential":
			return m.plane_tangential();
		case "delignage":
			return m.op_delignage();
		case "tronconnage":
			return m.op_tronconnage();
		case "refente":
			return m.op_refente();
	}
	return z;
}

// ---------------------------------------------------------------------------
// Log-frame geometry (object X = log x, object Y = log z along the pith, object Z = −log y)
// ---------------------------------------------------------------------------

const toObj = (p: P2, z: number): [number, number, number] => [
	p[0] / 100,
	z / 100,
	-p[1] / 100,
];

/** Solid-wood material of the teaching log, shared by every piece sawn from it. */
function useLogWood(species: string, rest = false) {
	const look = useMemo(() => lookOf(speciesById(species)), [species]);
	const uniforms = useMemo(
		() => createWoodUniforms(look, LOG_RADIUS_MM / TEACH, ROUND_SEED),
		[],
	); // eslint-disable-line
	const material = useMemo(
		() => createWoodMaterial(uniforms, { rest }),
		[uniforms, rest],
	);
	useLayoutEffect(() => {
		applyLook(uniforms, look, LOG_RADIUS_MM / TEACH);
		applyPlacement(uniforms, ROUND_PLACEMENT, TEACH);
	}, [uniforms, look]);
	useEffect(() => () => material.dispose(), [material]);
	return material;
}

/** A log cross-section polygon (mm) extruded along the pith between z0 and z1 (mm). */
function extrudeLog(poly: P2[], z0: number, z1: number, rest = false) {
	const shape = new THREE.Shape(
		poly.map(([x, y]) => new THREE.Vector2(x / 100, y / 100)),
	);
	const g = new THREE.ExtrudeGeometry(shape, {
		depth: (z1 - z0) / 100,
		bevelEnabled: false,
		curveSegments: 1,
	});
	g.rotateX(-Math.PI / 2);
	g.translate(0, z0 / 100, 0);
	if (rest)
		g.setAttribute(
			"woodRest",
			(g.getAttribute("position") as THREE.BufferAttribute).clone(),
		);
	return g;
}

/** flat polygon on the end of a piece (object Y = z/100) */
function capGeometry(poly: P2[], z: number) {
	const g = new THREE.ShapeGeometry(
		new THREE.Shape(poly.map(([x, y]) => new THREE.Vector2(x / 100, y / 100))),
	);
	g.rotateX(-Math.PI / 2);
	g.translate(0, z / 100, 0);
	return g;
}

function PieceMeshLog({
	poly,
	z0,
	z1,
	material,
	tap,
}: {
	poly: P2[];
	z0: number;
	z1: number;
	material: THREE.Material;
	tap?: object;
}) {
	const geometry = useMemo(() => extrudeLog(poly, z0, z1), [poly, z0, z1]);
	useEffect(() => () => geometry.dispose(), [geometry]);
	return (
		<mesh
			geometry={geometry}
			material={material}
			castShadow
			receiveShadow
			{...tap}
		/>
	);
}

/** Taps on the sides of a piece count too: the zone under the hit point (log cross-section). */
function pieceTap(p: SawPiece, t: Tap) {
	if (!t?.onTap) return undefined;
	const zoneAt = (e: ThreeEvent<MouseEvent>) => {
		if (p.kind !== "board") return p.kind === "cant" ? "cant" : "croute";
		const local = e.object.worldToLocal(e.point.clone());
		const q: P2 = [local.x * 100, -local.z * 100];
		const d = (r: ZoneRun) => {
			const c = centroid(r.poly);
			return Math.hypot(c[0] - q[0], c[1] - q[1]);
		};
		const inside = p.runs.find((r) => pointInConvex(q, r.poly));
		return (inside ?? [...p.runs].sort((a, b) => d(a) - d(b))[0])?.zone ?? p.zone;
	};
	return {
		onClick: (e: ThreeEvent<MouseEvent>) => {
			e.stopPropagation();
			t.onTap?.(zoneAt(e));
		},
		onPointerOver: () => {
			document.body.style.cursor = "pointer";
		},
		onPointerOut: () => {
			document.body.style.cursor = "";
		},
	};
}

function pointInConvex(q: P2, poly: P2[]) {
	let sign = 0;
	for (let i = 0; i < poly.length; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % poly.length];
		const c = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
		if (Math.abs(c) < 1e-9) continue;
		const s = Math.sign(c);
		if (sign && s !== sign) return false;
		sign = s;
	}
	return true;
}

/** Translucent zone colour laid on the end grain; pulses when lit. */
function ZoneCap({
	poly,
	z,
	color,
	state,
	tap,
	hidden,
}: {
	poly: P2[];
	z: number;
	color: string;
	state: "on" | "dim" | "lit";
	tap?: object;
	/** exercise mode: colours hidden (still tappable); a picked zone pulses white */
	hidden?: boolean;
}) {
	const geometry = useMemo(() => capGeometry(poly, z), [poly, z]);
	const mat = useRef<THREE.MeshBasicMaterial>(null!);
	useLayoutEffect(() => {
		const target = hidden ? 0 : state === "dim" ? 0.18 : 0.62;
		const a =
			state === "lit"
				? animate(mat.current, {
						opacity: hidden ? [0.15, 0.55] : [0.35, 0.9],
						duration: 650,
						loop: true,
						alternate: true,
						ease: "inOutSine",
					})
				: animate(mat.current, {
						opacity: target,
						duration: 450,
						ease: "outQuad",
					});
		return () => {
			a.pause();
		};
	}, [state, hidden]);
	useEffect(() => () => geometry.dispose(), [geometry]);
	return (
		<mesh geometry={geometry} renderOrder={2} {...tap}>
			<meshBasicMaterial
				ref={mat}
				color={hidden ? "#ffffff" : color}
				transparent
				opacity={0}
				depthWrite={false}
				polygonOffset
				polygonOffsetFactor={-2}
			/>
		</mesh>
	);
}

/** Group that moves (and turns about a pivot) with anime.js when `to` changes. */
function Mover({
	to,
	rot = [0, 0, 0],
	pivot = [0, 0, 0],
	delay = 0,
	duration = 800,
	children,
}: {
	to: [number, number, number];
	rot?: [number, number, number];
	pivot?: [number, number, number];
	delay?: number;
	duration?: number;
	children: ReactNode;
}) {
	const outer = useRef<THREE.Group>(null!);
	const first = useRef(true);
	useLayoutEffect(() => {
		const g = outer.current;
		const target = {
			x: pivot[0] + to[0],
			y: pivot[1] + to[1],
			z: pivot[2] + to[2],
		};
		if (first.current) {
			first.current = false;
			g.position.set(target.x, target.y, target.z);
			g.rotation.set(...rot);
			return;
		}
		const a = animate(g.position, {
			...target,
			duration,
			delay,
			ease: "inOutCubic",
		});
		const b = animate(g.rotation, {
			x: rot[0],
			y: rot[1],
			z: rot[2],
			duration,
			delay,
			ease: "inOutCubic",
		});
		return () => {
			a.pause();
			b.pause();
		};
	}, [to[0], to[1], to[2], rot[0], rot[1], rot[2]]); // eslint-disable-line
	return (
		<group ref={outer}>
			<group position={[-pivot[0], -pivot[1], -pivot[2]]}>{children}</group>
		</group>
	);
}

/** setTimeout script restarted whenever `key` changes. */
function useScript(steps: [number, () => void][] | null, key: unknown) {
	useEffect(() => {
		if (!steps) return;
		const ids = steps.map(([ms, f]) => window.setTimeout(f, ms));
		return () => {
			for (const id of ids) window.clearTimeout(id);
		};
	}, [key]); // eslint-disable-line
}

function Shell({
	children,
	legend,
	onReplay,
	caption,
}: {
	children: ReactNode;
	legend?: string[];
	onReplay?: () => void;
	caption?: string;
}) {
	return (
		<div className="relative h-full">
			{children}
			{legend && legend.length > 0 && (
				<div className="pointer-events-none absolute inset-x-2 bottom-14 flex flex-wrap justify-center gap-1">
					{legend.map((z) => (
						<span
							key={z}
							className="flex items-center gap-1 rounded-full bg-sheet/90 px-2 py-0.5 font-display text-xs font-bold shadow-sm"
						>
							<span
								className="size-2.5 rounded-full"
								style={{ background: ZONE_COLOR[z as CutZone] ?? "#999" }}
							/>
							{zoneName(z)}
						</span>
					))}
				</div>
			)}
			{caption && (
				<div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center">
					<span className="rounded-full bg-ink/80 px-3 py-1 font-display text-xs font-semibold text-white">
						{caption}
					</span>
				</div>
			)}
			{onReplay && (
				<button
					type="button"
					onClick={() => {
						play("click");
						onReplay();
					}}
					className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-sheet/90 px-2.5 py-1 font-display text-xs font-semibold shadow-chunky-sm"
				>
					<RotateCcw className="size-3.5" />
					{m.replay()}
				</button>
			)}
		</div>
	);
}

function capState(id: string, litId: string | null): "on" | "dim" | "lit" {
	if (!litId) return "on";
	return id === litId ? "lit" : "dim";
}

// ---------------------------------------------------------------------------
// Sawing patterns
// ---------------------------------------------------------------------------

const PHASES = ["log", "kerfs", "zones", "apart"] as const;
const SAW_LEN = 2.4;
const SAW_Y = FLOOR_Y + SAW_LEN / 2;

export function SawLogScene({
	spec,
	t,
}: {
	spec: Extract<SceneSpec, { kind: "saw_log" }>;
	t: Tap;
}) {
	const species = spec.species ?? "red_oak";
	const saw = useMemo(() => sawLog(spec.pattern), [spec.pattern]);
	const material = useLogWood(species);
	const target = PHASES.indexOf(
		spec.stage ?? (spec.animate ? "apart" : "zones"),
	);
	const [run, setRun] = useState(0);
	const [phase, setPhase] = useState(spec.animate ? 0 : target);
	const [kerfN, setKerfN] = useState(spec.animate ? 0 : 999);
	const orders = Math.max(0, ...saw.kerfs.map((k) => k.order)) + 1;
	const zTop = (SAW_LEN / 2) * 100;

	const script = useMemo<[number, () => void][] | null>(() => {
		if (!spec.animate)
			return [
				[
					0,
					() => {
						setPhase(target);
						setKerfN(999);
					},
				],
			];
		const s: [number, () => void][] = [
			[
				0,
				() => {
					setPhase(0);
					setKerfN(0);
				},
			],
		];
		let ms = 600;
		if (target >= 1) {
			s.push([ms, () => setPhase(1)]);
			const step = Math.min(430, 2800 / orders);
			for (let i = 0; i < orders; i++)
				s.push([
					ms + i * step,
					() => {
						setKerfN(i + 1);
						playSaw(Math.max(170, step * 0.85), {
							volume: 0.7,
							pitch: 0.9 + (i % 3) * 0.06,
						});
					},
				]);
			ms += orders * step + 350;
		}
		if (target >= 2) {
			s.push([
				ms,
				() => {
					setPhase(2);
					play("pop", { volume: 0.5 });
				},
			]);
			ms += 1100;
		}
		if (target >= 3)
			s.push([
				ms,
				() => {
					setPhase(3);
					play("whoosh", { volume: 0.6 });
				},
			]);
		return s;
	}, [spec.animate, target, orders]);
	useScript(script, `${JSON.stringify(spec)}-${run}`);

	const litId = lit(spec, t);
	const apart = phase >= 3;
	const spread = spec.pattern === "plot" ? 0.9 : 0.75;
	const legend = useMemo(() => {
		const z = new Set<string>();
		for (const p of saw.pieces) {
			if (p.kind === "board") for (const r of p.runs) z.add(r.zone);
			else z.add(p.kind === "cant" ? "cant" : "croute");
		}
		return [
			"dosse",
			"faux_quartier",
			"quartier",
			"coeur",
			"croute",
			"cant",
		].filter((k) => z.has(k));
	}, [saw]);
	const frame: SceneFrame = {
		center: [0, SAW_Y + 0.6, 0],
		radius: apart ? 4.6 : 3.3,
		focus: [0.25, 1.7, 0.45],
	};

	return (
		<Shell
			legend={phase >= 2 && !spec.hideZones ? legend : undefined}
			onReplay={spec.animate ? () => setRun((r) => r + 1) : undefined}
		>
			<PlayScene
				className="h-full"
				frame={frame}
				hideNamedViews
				resetKey={`${JSON.stringify(spec)}-${apart}`}
			>
				<group position={[0, SAW_Y, 0]}>
					{phase < 2 && (
						<>
							<LogRound
								speciesId={species}
								thickness={SAW_LEN}
								spin={0}
								magnify={TEACH}
							/>
							{saw.kerfs
								.filter((k) => k.order < kerfN)
								.map((k) => (
									<Line
										key={`${k.a.join()}-${k.b.join()}`}
										points={[toObj(k.a, zTop + 1), toObj(k.b, zTop + 1)]}
										color="#2b2118"
										lineWidth={3}
									/>
								))}
						</>
					)}
					{phase >= 2 &&
						saw.pieces.map((p) => {
							const c = centroid(p.poly);
							const off: [number, number, number] = apart
								? [(c[0] * spread) / 100, 0, (-c[1] * spread) / 100]
								: [0, 0, 0];
							const capId = p.kind === "cant" ? "cant" : "croute";
							return (
								<Mover
									key={p.id}
									to={off}
									delay={apart ? p.order * 45 : 0}
									duration={900}
								>
									<PieceMeshLog
										poly={p.poly}
										z0={-zTop}
										z1={zTop}
										material={material}
										tap={pieceTap(p, t)}
									/>
									{p.kind === "board" ? (
										p.runs.map((r, i) => (
											<ZoneCap
												key={`${p.id}-${i}`}
												poly={r.poly}
												z={zTop + 1}
												color={ZONE_COLOR[r.zone]}
												state={capState(r.zone, litId)}
												tap={tapHandlers(r.zone, t)}
												hidden={spec.hideZones}
											/>
										))
									) : (
										<ZoneCap
											poly={p.poly}
											z={zTop + 1}
											color={ZONE_COLOR[capId]}
											state={capState(capId, litId)}
											tap={tapHandlers(capId, t)}
											hidden={spec.hideZones}
										/>
									)}
								</Mover>
							);
						})}
				</group>
			</PlayScene>
		</Shell>
	);
}

// ---------------------------------------------------------------------------
// The three sections of wood
// ---------------------------------------------------------------------------

type PlaneId = "transversal" | "radial" | "tangential";
const PLANE_COLOR: Record<PlaneId, string> = {
	transversal: "#ff595e",
	radial: "#8ac926",
	tangential: "#ffca3a",
};
const PL_LEN = 3.2;
const PL_Y = FLOOR_Y + PL_LEN / 2;
const TAN_Y = -170;

/** pieces of the log for one section: the part that stays and the part set aside (cut face up) */
function planeCut(plane: PlaneId) {
	const d = disk();
	const zTop = (PL_LEN / 2) * 100;
	const k = KERF / 2;
	if (plane === "transversal") {
		const zc = zTop - 55;
		return {
			stay: { poly: d, z0: -zTop, z1: zc - k },
			moved: { poly: d, z0: zc + k, z1: zTop },
			rot: [0, 0, 0] as [number, number, number],
		};
	}
	if (plane === "radial") {
		return {
			stay: { poly: clipAll(d, [{ n: [1, 0], c: -k }]), z0: -zTop, z1: zTop },
			moved: { poly: clipAll(d, [{ n: [-1, 0], c: -k }]), z0: -zTop, z1: zTop },
			// cut face (−X) turned up
			rot: [0, 0, -Math.PI / 2] as [number, number, number],
		};
	}
	// tangent to the ring of radius 170 mm, on the side facing the camera (log y < 0 → object +Z)
	return {
		stay: {
			poly: clipAll(d, [{ n: [0, -1], c: -TAN_Y - k }]),
			z0: -zTop,
			z1: zTop,
		},
		moved: {
			poly: clipAll(d, [{ n: [0, 1], c: TAN_Y - k }]),
			z0: -zTop,
			z1: zTop,
		},
		// cut face (−Z) turned up
		rot: [Math.PI / 2, 0, 0] as [number, number, number],
	};
}

/** Where a piece lies once set aside: turned by `rot` about its centroid, resting on the bench to the right. */
function asideOffset(
	poly: P2[],
	z0: number,
	z1: number,
	rot: [number, number, number],
	floorLocal: number,
) {
	const c = centroid(poly);
	const pivot = new THREE.Vector3(...toObj(c, (z0 + z1) / 2));
	const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot));
	const box = new THREE.Box3();
	for (const p of densify(poly, 40))
		for (const z of [z0, z1])
			box.expandByPoint(
				new THREE.Vector3(...toObj(p, z)).sub(pivot).applyQuaternion(q),
			);
	const x = R_BARK / 100 + 0.45 - box.min.x;
	const y = floorLocal - box.min.y;
	return {
		pivot: pivot.toArray() as [number, number, number],
		to: [x - pivot.x, y - pivot.y, -pivot.z] as [number, number, number],
	};
}

export function WoodPlanesScene({
	spec,
	t,
}: {
	spec: Extract<SceneSpec, { kind: "wood_planes" }>;
	t: Tap;
}) {
	const species = spec.species ?? "red_oak";
	const material = useLogWood(species);
	const [run, setRun] = useState(0);
	const [cut, setCut] = useState(!spec.animate && !!spec.plane);
	const [aside, setAside] = useState(!spec.animate && !!spec.plane);
	const plane = spec.plane ?? null;
	const parts = useMemo(() => (plane ? planeCut(plane) : null), [plane]);
	const lay = useMemo(
		() =>
			parts
				? asideOffset(
						parts.moved.poly,
						parts.moved.z0,
						parts.moved.z1,
						parts.rot,
						-PL_LEN / 2,
					)
				: null,
		[parts],
	);
	useScript(
		spec.animate && plane
			? [
					[
						0,
						() => {
							setCut(false);
							setAside(false);
						},
					],
					[700, () => playSaw(1100, { volume: 0.8 })],
					[1800, () => setCut(true)],
					[
						2100,
						() => {
							setAside(true);
							play("whoosh", { volume: 0.5 });
						},
					],
					[3000, () => play("wood_place", { volume: 0.7 })],
				]
			: null,
		`${JSON.stringify(spec)}-${run}`,
	);
	const litId = lit(spec, t);
	const zTop = (PL_LEN / 2) * 100;
	const R = R_BARK / 100 + 0.25;
	const showPlanes = !cut;
	const planeMesh = (id: PlaneId) => {
		const c = PLANE_COLOR[id];
		const state = capState(id, litId);
		const size: [number, number] =
			id === "transversal"
				? [2 * R, 2 * R]
				: id === "radial"
					? [2 * R, PL_LEN + 0.4]
					: [2 * R, PL_LEN + 0.4];
		const pos: [number, number, number] =
			id === "transversal"
				? [0, zTop / 100 - 0.55, 0]
				: id === "radial"
					? [0, 0, 0]
					: [0, 0, -TAN_Y / 100];
		const rot: [number, number, number] =
			id === "transversal"
				? [-Math.PI / 2, 0, 0]
				: id === "radial"
					? [0, Math.PI / 2, 0]
					: [0, 0, 0];
		if (plane && plane !== id) return null;
		return (
			<PlaneQuad
				key={id}
				color={c}
				size={size}
				position={pos}
				rotation={rot}
				state={state}
				tap={tapHandlers(id, t)}
			/>
		);
	};
	const center: [number, number, number] = aside
		? [2.2, PL_Y + 0.2, 0]
		: [0, PL_Y + 0.4, 0];
	return (
		<Shell
			caption={plane ? zoneName(plane) : undefined}
			onReplay={spec.animate && plane ? () => setRun((r) => r + 1) : undefined}
		>
			<PlayScene
				className="h-full"
				frame={{
					center,
					radius: aside ? 5 : 3.4,
					focus: plane === "transversal" ? [0.3, 1.2, 0.6] : [0.55, 0.8, 1],
				}}
				hideNamedViews
				resetKey={`${JSON.stringify(spec)}-${aside}`}
			>
				<group position={[0, PL_Y, 0]}>
					{!cut || !parts ? (
						<LogRound
							speciesId={species}
							thickness={PL_LEN}
							spin={0}
							magnify={TEACH}
						/>
					) : (
						<>
							<PieceMeshLog {...parts.stay} material={material} />
							{lay && (
								<Mover
									to={aside ? lay.to : [0, 0, 0]}
									rot={aside ? parts.rot : [0, 0, 0]}
									pivot={lay.pivot}
									duration={1100}
								>
									<PieceMeshLog {...parts.moved} material={material} />
								</Mover>
							)}
						</>
					)}
					{showPlanes &&
						(["transversal", "radial", "tangential"] as PlaneId[]).map(
							planeMesh,
						)}
				</group>
			</PlayScene>
		</Shell>
	);
}

function PlaneQuad({
	color,
	size,
	position,
	rotation,
	state,
	tap,
}: {
	color: string;
	size: [number, number];
	position: [number, number, number];
	rotation: [number, number, number];
	state: "on" | "dim" | "lit";
	tap?: object;
}) {
	const mat = useRef<THREE.MeshBasicMaterial>(null!);
	useLayoutEffect(() => {
		const a =
			state === "lit"
				? animate(mat.current, {
						opacity: [0.3, 0.75],
						duration: 650,
						loop: true,
						alternate: true,
						ease: "inOutSine",
					})
				: animate(mat.current, {
						opacity: state === "dim" ? 0.15 : 0.42,
						duration: 400,
					});
		return () => {
			a.pause();
		};
	}, [state]);
	return (
		<mesh position={position} rotation={rotation} renderOrder={3} {...tap}>
			<planeGeometry args={size} />
			<meshBasicMaterial
				ref={mat}
				color={color}
				transparent
				opacity={0.4}
				depthWrite={false}
				side={THREE.DoubleSide}
			/>
		</mesh>
	);
}

// ---------------------------------------------------------------------------
// Milling: délignage, tronçonnage, refente
// ---------------------------------------------------------------------------

/** log frame → lying on the bench: log z (pith) → world X, log y → world Y, log x → world −Z */
const LYING = new THREE.Quaternion().setFromRotationMatrix(
	new THREE.Matrix4().makeBasis(
		new THREE.Vector3(0, 0, -1),
		new THREE.Vector3(1, 0, 0),
		new THREE.Vector3(0, -1, 0),
	),
);
const MILL_Z = 400;

interface MillPiece {
	id: string;
	poly: P2[];
	z0: number;
	z1: number;
	to: [number, number, number];
	rot?: [number, number, number];
	pivot?: [number, number, number];
}

function millSetup(op: "delignage" | "tronconnage" | "refente" | "choose") {
	const k = KERF / 2;
	const d = disk();
	if (op === "delignage" || op === "choose") {
		// a flat-sawn board straight off the log: bark (flache) on both edges
		const y0 = 168;
		const y1 = 212;
		const rough = clipAll(d, [
			{ n: [0, -1], c: -y0 },
			{ n: [0, 1], c: y1 },
		]);
		const a = Math.sqrt(R_WOOD * R_WOOD - y1 * y1) - 4;
		if (op === "choose")
			return {
				bottom: y0,
				pieces: [
					{ id: "b", poly: rough, z0: -MILL_Z, z1: MILL_Z, to: [0, 0, 0] },
				] as MillPiece[],
				lines: a,
			};
		const pieces: MillPiece[] = [
			{
				id: "l",
				poly: clipAll(rough, [{ n: [1, 0], c: -a - k }]),
				z0: -MILL_Z,
				z1: MILL_Z,
				to: [-0.7, 0, 0.12],
				rot: [0, -0.35, 0],
			},
			{
				id: "c",
				poly: clipAll(rough, [
					{ n: [1, 0], c: a - k },
					{ n: [-1, 0], c: a - k },
				]),
				z0: -MILL_Z,
				z1: MILL_Z,
				to: [0, 0, 0],
			},
			{
				id: "r",
				poly: clipAll(rough, [{ n: [-1, 0], c: -a - k }]),
				z0: -MILL_Z,
				z1: MILL_Z,
				to: [0.7, 0, 0.12],
				rot: [0, 0.35, 0],
			},
		];
		return { bottom: y0, pieces, cuts: [-a, a], lines: a };
	}
	if (op === "tronconnage") {
		const rect: Half[] = [
			{ n: [0, -1], c: -168 },
			{ n: [0, 1], c: 212 },
			{ n: [1, 0], c: 145 },
			{ n: [-1, 0], c: 145 },
		];
		const poly = clipAll(d, rect);
		const cuts = [-330, 60];
		const pieces: MillPiece[] = [
			{
				id: "end",
				poly,
				z0: -MILL_Z,
				z1: cuts[0] - k,
				to: [0, -0.9, 0.15],
				rot: [0.25, 0, 0],
			},
			{ id: "a", poly, z0: cuts[0] + k, z1: cuts[1] - k, to: [0, -0.25, 0] },
			{ id: "b", poly, z0: cuts[1] + k, z1: MILL_Z, to: [0, 0.3, 0] },
		];
		return { bottom: 168, pieces, cuts };
	}
	// refente: a thick board resawn in two, then opened like a book
	const y0 = 120;
	const y1 = 210;
	const half = 140;
	const mid = (y0 + y1) / 2;
	const box = (lo: number, hi: number) =>
		clipAll(d, [
			{ n: [0, -1], c: -lo },
			{ n: [0, 1], c: hi },
			{ n: [1, 0], c: half },
			{ n: [-1, 0], c: half },
		]);
	const hinge: [number, number, number] = toObj([half + k, mid], 0);
	const pieces: MillPiece[] = [
		{
			id: "low",
			poly: box(y0, mid - k),
			z0: -MILL_Z,
			z1: MILL_Z,
			to: [0, 0, 0],
		},
		{
			id: "up",
			poly: box(mid + k, y1),
			z0: -MILL_Z,
			z1: MILL_Z,
			to: [0.06, 0, 0],
			rot: [0, -Math.PI, 0],
			pivot: hinge,
		},
	];
	return { bottom: y0, pieces, cuts: [mid] };
}

function Blade({
	from,
	to,
	run,
	ms,
	vertical,
}: {
	from: THREE.Vector3;
	to: THREE.Vector3;
	run: number;
	ms: number;
	vertical: "x" | "z" | "flat";
}) {
	const g = useRef<THREE.Group>(null!);
	useLayoutEffect(() => {
		g.current.position.copy(from);
		g.current.visible = run > 0;
		if (!run) return;
		const a = animate(g.current.position, {
			x: to.x,
			y: to.y,
			z: to.z,
			duration: ms,
			ease: "inOutSine",
		});
		return () => {
			a.pause();
		};
	}, [run]); // eslint-disable-line
	useFrame((_, dt) => {
		// spin the disc about its own axle (the cylinder's local Y), inside the oriented group
		const disc = g.current?.children[0]?.children[0];
		if (disc && vertical !== "flat") disc.rotation.y += dt * 30;
	});
	const rot: [number, number, number] =
		vertical === "x"
			? [Math.PI / 2, 0, 0]
			: vertical === "z"
				? [0, 0, Math.PI / 2]
				: [0, 0, 0];
	return (
		<group ref={g} visible={false}>
			<group rotation={rot}>
				{vertical === "flat" ? (
					<mesh>
						<boxGeometry args={[0.5, 0.02, 3.4]} />
						<meshStandardMaterial
							color="#c9ced6"
							metalness={0.8}
							roughness={0.3}
						/>
					</mesh>
				) : (
					<mesh>
						<cylinderGeometry args={[0.55, 0.55, 0.03, 40]} />
						<meshStandardMaterial
							color="#c9ced6"
							metalness={0.8}
							roughness={0.3}
						/>
					</mesh>
				)}
			</group>
		</group>
	);
}

export function MillScene({
	spec,
	t,
}: {
	spec: Extract<SceneSpec, { kind: "mill" }>;
	t: Tap;
}) {
	const species = spec.species ?? "red_oak";
	const material = useLogWood(species);
	const setup = useMemo(() => millSetup(spec.op), [spec.op]);
	const [run, setRun] = useState(0);
	const [done, setDone] = useState(!spec.animate && spec.op !== "choose");
	const [blade, setBlade] = useState<{ i: number; n: number }>({ i: -1, n: 0 });
	// board lying on the bench: log y = bottom → FLOOR_Y
	const groupPos: [number, number, number] = [
		0,
		FLOOR_Y - setup.bottom / 100 + 0.005,
		0,
	];
	const toWorld = (x: number, y: number, z: number) =>
		new THREE.Vector3(...toObj([x, y], z))
			.applyQuaternion(LYING)
			.add(new THREE.Vector3(...groupPos));
	const cuts = (setup as { cuts?: number[] }).cuts ?? [];
	const topY = spec.op === "refente" ? 165 : 212;

	const script = useMemo<[number, () => void][] | null>(() => {
		if (!spec.animate || spec.op === "choose") return null;
		const s: [number, () => void][] = [
			[
				0,
				() => {
					setDone(false);
					setBlade({ i: -1, n: 0 });
				},
			],
		];
		let ms = 700;
		const pass = spec.op === "tronconnage" ? 900 : 1500;
		cuts.forEach((_, i) => {
			s.push([
				ms,
				() => {
					setBlade((b) => ({ i, n: b.n + 1 }));
					playSaw(pass, {
						volume: 0.8,
						pitch: spec.op === "refente" ? 1.2 : 1,
					});
				},
			]);
			ms += pass + 250;
		});
		s.push([
			ms,
			() => {
				setBlade({ i: -1, n: 0 });
				setDone(true);
				play("wood_place", { volume: 0.7 });
			},
		]);
		return s;
	}, [spec.animate, spec.op, cuts.length]); // eslint-disable-line
	useScript(script, `${JSON.stringify(spec)}-${run}`);

	const bladePath = (
		i: number,
	): [THREE.Vector3, THREE.Vector3, "x" | "z" | "flat"] => {
		const c = cuts[i] ?? 0;
		if (spec.op === "delignage")
			return [
				toWorld(c, topY, -MILL_Z - 80),
				toWorld(c, topY, MILL_Z + 80),
				"x",
			];
		if (spec.op === "tronconnage")
			return [toWorld(200, topY, c), toWorld(-200, topY, c), "z"];
		return [toWorld(0, c, -MILL_Z - 60), toWorld(0, c, MILL_Z + 60), "flat"];
	};
	const bp = blade.i >= 0 ? bladePath(blade.i) : bladePath(0);
	const litId = lit(spec, t);
	const a = (setup as { lines?: number }).lines ?? 145;
	const dash = (pts: THREE.Vector3[], color: string) => (
		<Line
			points={pts}
			color={color}
			lineWidth={4}
			dashed
			dashSize={0.18}
			gapSize={0.1}
		/>
	);

	return (
		<Shell
			caption={spec.op !== "choose" ? zoneName(spec.op) : undefined}
			onReplay={
				spec.animate && spec.op !== "choose"
					? () => setRun((r) => r + 1)
					: undefined
			}
		>
			<PlayScene
				className="h-full"
				frame={{
					center: [0, FLOOR_Y + 0.5, 0],
					radius: 4.4,
					focus: [0.35, 1, 0.9],
				}}
				hideNamedViews
				resetKey={JSON.stringify(spec)}
			>
				<group position={groupPos} quaternion={LYING}>
					{setup.pieces.map((p) => (
						<Mover
							key={p.id}
							to={done ? p.to : [0, 0, 0]}
							rot={done ? (p.rot ?? [0, 0, 0]) : [0, 0, 0]}
							pivot={p.pivot}
							duration={900}
						>
							<PieceMeshLog
								poly={p.poly}
								z0={p.z0}
								z1={p.z1}
								material={material}
							/>
						</Mover>
					))}
				</group>
				{!done &&
					spec.op === "delignage" &&
					cuts.map((c) => (
						<group key={c}>
							{dash(
								[toWorld(c, topY + 1, -MILL_Z), toWorld(c, topY + 1, MILL_Z)],
								"#ff595e",
							)}
						</group>
					))}
				{!done &&
					spec.op === "tronconnage" &&
					cuts.map((c) => (
						<group key={c}>
							{dash(
								[toWorld(145, topY + 1, c), toWorld(-145, topY + 1, c)],
								"#1982c4",
							)}
						</group>
					))}
				{!done && spec.op === "refente" && (
					<>
						{dash(
							[
								toWorld(140, cuts[0], MILL_Z + 1),
								toWorld(-140, cuts[0], MILL_Z + 1),
							],
							"#8ac926",
						)}
						{dash(
							[
								toWorld(140, cuts[0], -MILL_Z - 1),
								toWorld(-140, cuts[0], -MILL_Z - 1),
							],
							"#8ac926",
						)}
					</>
				)}
				{spec.op === "choose" && (
					<>
						<ChoiceLine
							id="delignage"
							color="#ff595e"
							from={toWorld(-a, topY + 1, -MILL_Z + 20)}
							to={toWorld(-a, topY + 1, MILL_Z - 20)}
							t={t}
							litId={litId}
						/>
						<ChoiceLine
							id="tronconnage"
							color="#1982c4"
							from={toWorld(200, topY + 1, 250)}
							to={toWorld(-200, topY + 1, 250)}
							t={t}
							litId={litId}
						/>
					</>
				)}
				<Blade
					from={bp[0]}
					to={bp[1]}
					run={blade.i >= 0 ? blade.n : 0}
					ms={spec.op === "tronconnage" ? 900 : 1500}
					vertical={bp[2]}
				/>
			</PlayScene>
		</Shell>
	);
}

function ChoiceLine({
	id,
	color,
	from,
	to,
	t,
	litId,
}: {
	id: string;
	color: string;
	from: THREE.Vector3;
	to: THREE.Vector3;
	t: Tap;
	litId: string | null;
}) {
	const mid = from.clone().add(to).multiplyScalar(0.5);
	const len = from.distanceTo(to);
	const dir = to.clone().sub(from).normalize();
	const quat = new THREE.Quaternion().setFromUnitVectors(
		new THREE.Vector3(1, 0, 0),
		dir,
	);
	const state = capState(id, litId);
	return (
		<group>
			<Line
				points={[from, to]}
				color={color}
				lineWidth={state === "lit" ? 7 : 4}
				dashed
				dashSize={0.18}
				gapSize={0.1}
			/>
			<Label3D
				text={id === "delignage" ? "A" : "B"}
				bg={color}
				position={[mid.x, mid.y + 0.35, mid.z]}
				height={0.32}
			/>
			<mesh position={mid} quaternion={quat} {...tapHandlers(id, t)}>
				<boxGeometry args={[len, 0.25, 0.45]} />
				<meshBasicMaterial transparent opacity={0} depthWrite={false} />
			</mesh>
		</group>
	);
}

// ---------------------------------------------------------------------------
// Shrinkage: where wood contracts
// ---------------------------------------------------------------------------

const SH_T = 50;
const ER = 0.07;
const ET = 0.14;

interface ShrinkPiece {
	id: "cup" | "flat" | "diamond" | "oval";
	poly: P2[];
}

function shrinkPieces(): ShrinkPiece[] {
	const d = disk();
	const rect = (x0: number, x1: number, y0: number, y1: number): Half[] => [
		{ n: [-1, 0], c: -x0 },
		{ n: [1, 0], c: x1 },
		{ n: [0, -1], c: -y0 },
		{ n: [0, 1], c: y1 },
	];
	const circle = (cx: number, cy: number, r: number): P2[] =>
		Array.from(
			{ length: 64 },
			(_, i) =>
				[
					cx + r * Math.cos((i / 64) * Math.PI * 2),
					cy + r * Math.sin((i / 64) * Math.PI * 2),
				] as P2,
		);
	return [
		// flat-sawn board near the bark
		{
			id: "cup",
			poly: densify(clipAll(d, rect(-150, 150, 190, 190 + SH_T * 0.9)), 5),
		},
		// quartersawn board: its width runs along a radius
		{ id: "flat", poly: densify(clipAll(d, rect(-240, -40, -22, 22)), 5) },
		// square with its diagonals radial / tangential
		{ id: "diamond", poly: densify(clipAll(d, rect(82, 172, -172, -82)), 5) },
		// dowel
		{ id: "oval", poly: circle(-105, -150, 36) },
	].filter((p) => p.poly.length > 2 && area(p.poly) > 10) as ShrinkPiece[];
}

function ShrinkMesh({
	piece,
	k,
	material,
	z,
}: {
	piece: ShrinkPiece;
	k: number;
	material: THREE.Material;
	z: number;
}) {
	const geometry = useMemo(
		() => extrudeLog(piece.poly, -z, z, true),
		[piece, z],
	);
	const thetaC = useMemo(() => {
		const c = centroid(piece.poly);
		return Math.atan2(c[1], c[0]);
	}, [piece]);
	useLayoutEffect(() => {
		const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
		const rest = geometry.getAttribute("woodRest") as THREE.BufferAttribute;
		for (let i = 0; i < pos.count; i++) {
			const x = rest.getX(i) * 100;
			const y = -rest.getZ(i) * 100;
			const [nx, ny] = shrinkPoint([x, y], ER * k, ET * k, thetaC);
			pos.setXYZ(i, nx / 100, rest.getY(i), -ny / 100);
		}
		pos.needsUpdate = true;
		geometry.computeVertexNormals();
		geometry.computeBoundingSphere();
	}, [geometry, k, thetaC]);
	useEffect(() => () => geometry.dispose(), [geometry]);
	return (
		<mesh geometry={geometry} material={material} castShadow receiveShadow />
	);
}

function shrinkLabel(id: ShrinkPiece["id"]) {
	switch (id) {
		case "cup":
			return m.shrink_cup();
		case "flat":
			return m.shrink_flat();
		case "diamond":
			return m.shrink_diamond();
		case "oval":
			return m.shrink_oval();
	}
}

export function ShrinkScene({
	spec,
}: {
	spec: Extract<SceneSpec, { kind: "shrink" }>;
}) {
	const species = spec.species ?? "red_oak";
	const material = useLogWood(species, true);
	const pieces = useMemo(shrinkPieces, []);
	const [run, setRun] = useState(0);
	const [k, setK] = useState(spec.animate ? 0 : 1);
	useEffect(() => {
		if (!spec.animate) {
			setK(1);
			return;
		}
		const o = { k: 0 };
		setK(0);
		const a = animate(o, {
			k: 1,
			duration: 2600,
			delay: 700,
			ease: "inOutSine",
			onUpdate: () => setK(o.k),
		});
		const id = window.setTimeout(
			() => play("wood_knock", { volume: 0.5 }),
			3300,
		);
		return () => {
			a.pause();
			window.clearTimeout(id);
		};
	}, [spec.animate, run]);
	const zh = 14;
	const y = FLOOR_Y + zh / 100;
	const outline = useMemo(
		() => disk(R_BARK, 96).map((p) => toObj(p, zh + 1)),
		[],
	);
	return (
		<Shell
			caption={m.shrink_tangential()}
			onReplay={spec.animate ? () => setRun((r) => r + 1) : undefined}
		>
			<PlayScene
				className="h-full"
				frame={{ center: [0, y, 0], radius: 2.8, focus: [0, 3, 0.25] }}
				hideNamedViews
				resetKey={JSON.stringify(spec)}
			>
				<group position={[0, y, 0]}>
					<Line
						points={[...outline, outline[0]]}
						color="#6b4f3a"
						lineWidth={2}
						dashed
						dashSize={0.12}
						gapSize={0.08}
					/>
					<mesh
						position={[0, zh / 100 + 0.004, 0]}
						rotation={[-Math.PI / 2, 0, 0]}
					>
						<circleGeometry args={[0.05, 20]} />
						<meshBasicMaterial color="#ff595e" />
					</mesh>
					{pieces.map((p) => (
						<group key={p.id}>
							<ShrinkMesh piece={p} k={k} material={material} z={zh} />
							{/* the green (wet) outline, to compare */}
							<Line
								points={[...p.poly, p.poly[0]].map((q) => toObj(q, zh + 2))}
								color="#1982c4"
								lineWidth={2.5}
								dashed
								dashSize={0.06}
								gapSize={0.04}
							/>
							{k > 0.98 && (
								<Label3D
									text={shrinkLabel(p.id)}
									position={toObj(centroid(p.poly), zh + 45)}
									height={0.24}
									bg="#2b2118"
								/>
							)}
						</group>
					))}
				</group>
			</PlayScene>
		</Shell>
	);
}
