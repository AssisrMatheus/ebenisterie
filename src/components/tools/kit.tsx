/**
 * Building blocks for the procedural hand-tool models.
 * Scene unit = 1 dm (100 mm), like the rest of the app.
 *  - <Part>: a named, tappable, highlightable piece that can fly out to an exploded position.
 *  - <Mat k="steel" />: a metal/paint material bound to the enclosing Part (so a Part can glow).
 *  - <WoodMat />: solid-wood shader material for handles (fibres along a chosen axis).
 */
import "animejs/adapters/three";
import type { ThreeEvent } from "@react-three/fiber";
import { animate } from "animejs";
import {
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
} from "react";
import * as THREE from "three";
import { LOG_RADIUS_MM, lookOf, speciesById } from "#/lib/games/common";
import {
	applyLook,
	applyPlacement,
	createWoodMaterial,
	createWoodUniforms,
	longGrainPlacement,
	withAxisSwap,
} from "#/lib/wood/material";

export type Vec3 = [number, number, number];
export type MatKind =
	| "steel"
	| "blade"
	| "iron"
	| "brass"
	| "black"
	| "red"
	| "abrasive"
	| "stone"
	| "rubber";

const BASE: Record<MatKind, THREE.MeshStandardMaterialParameters> = {
	steel: { color: "#c3c9d1", metalness: 0.85, roughness: 0.32 },
	blade: { color: "#d9dee5", metalness: 0.9, roughness: 0.18 },
	iron: { color: "#27324a", metalness: 0.35, roughness: 0.45 },
	brass: { color: "#d2a24c", metalness: 0.9, roughness: 0.3 },
	black: { color: "#23242a", metalness: 0.2, roughness: 0.6 },
	red: { color: "#d8453f", metalness: 0.2, roughness: 0.45 },
	abrasive: { color: "#b9a57e", metalness: 0, roughness: 0.95 },
	stone: { color: "#8c8f96", metalness: 0, roughness: 0.85 },
	rubber: { color: "#2e2e33", metalness: 0, roughness: 0.9 },
};

const GLOW = new THREE.Color("#ffca3a");

interface PartState {
	mat: (k: MatKind) => THREE.MeshStandardMaterial;
	glow: number;
}
const PartCtx = createContext<PartState | null>(null);

/** Shared materials for meshes outside any Part. */
const SHARED = new Map<MatKind, THREE.MeshStandardMaterial>();
function shared(k: MatKind) {
	let m = SHARED.get(k);
	if (!m) {
		m = new THREE.MeshStandardMaterial(BASE[k]);
		SHARED.set(k, m);
	}
	return m;
}

export function Mat({ k }: { k: MatKind }) {
	const ctx = useContext(PartCtx);
	return <primitive object={ctx ? ctx.mat(k) : shared(k)} attach="material" />;
}

export interface PartProps {
	id: string;
	children: ReactNode;
	/** assembled position / rotation (in the tool's frame) */
	position?: Vec3;
	rotation?: Vec3;
	/** extra offset when exploded */
	explodeOffset?: Vec3;
	explodeRotation?: Vec3;
	exploded?: boolean;
	/** extra local offset applied on top (e.g. a setting such as blade depth) */
	shift?: Vec3;
	highlight?: boolean;
	hidden?: boolean;
	onTap?: (id: string) => void;
	/** animation duration (ms) */
	duration?: number;
	delay?: number;
}

export function Part({
	id,
	children,
	position = [0, 0, 0],
	rotation = [0, 0, 0],
	explodeOffset = [0, 0.8, 0],
	explodeRotation = [0, 0, 0],
	exploded = false,
	shift = [0, 0, 0],
	highlight = false,
	hidden = false,
	onTap,
	duration = 700,
	delay = 0,
}: PartProps) {
	const g = useRef<THREE.Group>(null!);
	const first = useRef(true);
	const mats = useRef(new Map<MatKind, THREE.MeshStandardMaterial>());
	const state = useMemo<PartState>(
		() => ({
			mat: (k) => {
				let m = mats.current.get(k);
				if (!m) {
					m = new THREE.MeshStandardMaterial(BASE[k]);
					mats.current.set(k, m);
				}
				return m;
			},
			glow: 0,
		}),
		[],
	);
	useEffect(
		() => () => {
			for (const m of mats.current.values()) m.dispose();
		},
		[],
	);
	// glow
	useLayoutEffect(() => {
		const list = [...mats.current.values()];
		for (const m of list) m.emissive.copy(GLOW);
		const o = { v: highlight ? 0 : 0 };
		const a = highlight
			? animate(o, {
					v: [0.05, 0.45],
					duration: 650,
					loop: true,
					alternate: true,
					ease: "inOutSine",
					onUpdate: () => {
						for (const m of list) m.emissiveIntensity = o.v;
					},
				})
			: null;
		if (!highlight) for (const m of list) m.emissiveIntensity = 0;
		return () => {
			a?.pause();
		};
	}, [highlight]);
	// move
	useLayoutEffect(() => {
		const k = exploded ? 1 : 0;
		const p = {
			x: position[0] + shift[0] + explodeOffset[0] * k,
			y: position[1] + shift[1] + explodeOffset[1] * k,
			z: position[2] + shift[2] + explodeOffset[2] * k,
		};
		const r = {
			x: rotation[0] + explodeRotation[0] * k,
			y: rotation[1] + explodeRotation[1] * k,
			z: rotation[2] + explodeRotation[2] * k,
		};
		if (first.current) {
			first.current = false;
			g.current.position.set(p.x, p.y, p.z);
			g.current.rotation.set(r.x, r.y, r.z);
			return;
		}
		const a = animate(g.current.position, {
			...p,
			duration,
			delay,
			ease: "inOutCubic",
		});
		const b = animate(g.current.rotation, {
			...r,
			duration,
			delay,
			ease: "inOutCubic",
		});
		return () => {
			a.pause();
			b.pause();
		};
	}, [
		exploded,
		...position,
		...rotation,
		...shift,
		...explodeOffset,
		...explodeRotation,
	]); // eslint-disable-line
	return (
		<PartCtx.Provider value={state}>
			<group
				ref={g}
				visible={!hidden}
				name={id}
				onClick={
					onTap
						? (e: ThreeEvent<MouseEvent>) => {
								e.stopPropagation();
								onTap(id);
							}
						: undefined
				}
				onPointerOver={
					onTap
						? (e: ThreeEvent<PointerEvent>) => {
								e.stopPropagation();
								document.body.style.cursor = "pointer";
							}
						: undefined
				}
				onPointerOut={
					onTap ? () => (document.body.style.cursor = "") : undefined
				}
			>
				<WoodGlow highlight={highlight}>{children}</WoodGlow>
			</group>
		</PartCtx.Provider>
	);
}

// ---------------------------------------------------------------------------
// Wood for handles
// ---------------------------------------------------------------------------

const WoodGlowCtx = createContext(false);
function WoodGlow({
	highlight,
	children,
}: {
	highlight: boolean;
	children: ReactNode;
}) {
	return (
		<WoodGlowCtx.Provider value={highlight}>{children}</WoodGlowCtx.Provider>
	);
}

/** Solid-wood material (fibres along `axis` of the mesh). Put it inside a <mesh>. */
export function WoodMat({
	species = "black_cherry",
	axis = "x",
	seed = 3,
}: {
	species?: string;
	axis?: "x" | "y" | "z";
	seed?: number;
}) {
	const highlight = useContext(WoodGlowCtx);
	const look = useMemo(() => lookOf(speciesById(species)), [species]);
	const uniforms = useMemo(
		() => createWoodUniforms(look, LOG_RADIUS_MM, seed),
		[],
	); // eslint-disable-line
	const material = useMemo(() => createWoodMaterial(uniforms), [uniforms]);
	useLayoutEffect(() => {
		applyLook(uniforms, look, LOG_RADIUS_MM);
		const p = longGrainPlacement({
			cx: 150,
			cy: 60 + seed * 7,
			cz: 900,
			widthAngle: 0.4 + seed * 0.3,
		});
		applyPlacement(uniforms, withAxisSwap(p, axis));
	}, [uniforms, look, axis, seed]);
	useLayoutEffect(() => {
		(uniforms.uTint.value as THREE.Color).set("#ffca3a");
		const a = animate(material, {
			uTintAmt: highlight ? 0.45 : 0,
			duration: 350,
		});
		return () => {
			a.pause();
		};
	}, [highlight, material, uniforms]);
	useEffect(() => () => material.dispose(), [material]);
	return <primitive object={material} attach="material" />;
}

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------

/** Extrude a 2D outline (x, y) along +z by `depth`, centred on z. */
export function extrude(
	points: [number, number][],
	depth: number,
	opts: { holes?: [number, number][][]; bevel?: number; curve?: number } = {},
) {
	const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
	for (const h of opts.holes ?? [])
		s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
	const b = opts.bevel ?? 0;
	const g = new THREE.ExtrudeGeometry(s, {
		depth: depth - 2 * b,
		bevelEnabled: b > 0,
		bevelSize: b,
		bevelThickness: b,
		bevelSegments: 2,
		curveSegments: opts.curve ?? 12,
	});
	g.translate(0, 0, -depth / 2 + b);
	g.computeVertexNormals();
	return g;
}

/** Rounded rectangle outline. */
export function roundRect(
	w: number,
	h: number,
	r: number,
	cx = 0,
	cy = 0,
	n = 5,
): [number, number][] {
	const pts: [number, number][] = [];
	const corners: [number, number, number][] = [
		[cx + w / 2 - r, cy + h / 2 - r, 0],
		[cx - w / 2 + r, cy + h / 2 - r, Math.PI / 2],
		[cx - w / 2 + r, cy - h / 2 + r, Math.PI],
		[cx + w / 2 - r, cy - h / 2 + r, (3 * Math.PI) / 2],
	];
	for (const [x, y, a0] of corners)
		for (let i = 0; i <= n; i++) {
			const a = a0 + (i / n) * (Math.PI / 2);
			pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
		}
	return pts;
}

/** Lathe (revolve) a profile of (radius, y) points around Y. */
export function lathe(profile: [number, number][], segments = 32) {
	return new THREE.LatheGeometry(
		profile.map(([r, y]) => new THREE.Vector2(r, y)),
		segments,
	);
}

export function useGeom<T extends THREE.BufferGeometry>(
	make: () => T,
	deps: unknown[],
) {
	const g = useMemo(make, deps); // eslint-disable-line
	useEffect(() => () => g.dispose(), [g]);
	return g;
}
