import { Edges } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { animate, createTimeline } from "animejs";
import { type ReactNode, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
	type Axis,
	LOG_RADIUS_MM,
	lookOf,
	type PieceSpec,
	slabGeometry,
	speciesById,
	type Vec3,
} from "#/lib/games/common";
import { play } from "#/lib/sfx";
import {
	applyLook,
	applyPlacement,
	createWoodMaterial,
	createWoodUniforms,
} from "#/lib/wood/material";
import { WoodPiece } from "./WoodPiece";

export const FLOOR_Y = -0.6;

function SlabMesh({ piece }: { piece: PieceSpec }) {
	const look = useMemo(() => lookOf(speciesById(piece.speciesId)), [piece.speciesId]);
	const uniforms = useMemo(() => createWoodUniforms(look, LOG_RADIUS_MM, piece.seed), [look, piece.seed]);
	const material = useMemo(() => createWoodMaterial(uniforms), [uniforms]);
	const geometry = useMemo(() => slabGeometry(piece.slabChordMm ?? 200, piece.size[0]), [piece]);
	useLayoutEffect(() => {
		applyLook(uniforms, look, LOG_RADIUS_MM);
		applyPlacement(uniforms, piece.placement);
	}, [uniforms, look, piece.placement]);
	return <mesh geometry={geometry} material={material} castShadow receiveShadow position={piece.position} />;
}

export function PieceMesh({
	piece,
	tint,
	tintAmount,
	onClick,
	focus,
}: {
	piece: PieceSpec;
	tint?: string;
	tintAmount?: number;
	onClick?: (e: ThreeEvent<MouseEvent>) => void;
	focus?: import("#/lib/learn/types").Feature | null;
}) {
	const look = useMemo(() => lookOf(speciesById(piece.speciesId)), [piece.speciesId]);
	if (piece.shape === "slab") return <SlabMesh piece={piece} />;
	return (
		<WoodPiece
			look={look}
			placement={piece.placement}
			size={piece.size}
			position={piece.position}
			rotation={piece.rotation}
			seed={piece.seed}
			logRadiusMm={LOG_RADIUS_MM}
			tint={tint}
			tintAmount={tintAmount}
			onClick={onClick}
			focus={focus}
		/>
	);
}

/**
 * Group that is rotated, then lifted so it rests on the bench, and drops in with a bounce.
 * Children are in "assembly space" (the space the answer axes are defined in).
 */
export function Assembly({
	rotation = [0, 0, 0],
	children,
	overlay,
	dropKey,
	onSettled,
}: {
	rotation?: Vec3;
	children: ReactNode;
	/** rendered in the same space as children but ignored for bench fitting */
	overlay?: ReactNode;
	dropKey?: string | number;
	onSettled?: (worldBox: THREE.Box3) => void;
}) {
	const outer = useRef<THREE.Group>(null!);
	const inner = useRef<THREE.Group>(null!);
	const content = useRef<THREE.Group>(null!);
	useLayoutEffect(() => {
		const g = inner.current;
		outer.current.position.set(0, 0, 0);
		outer.current.rotation.set(0, 0, 0);
		g.rotation.set(...rotation);
		g.position.set(0, 0, 0);
		g.updateMatrixWorld(true);
		const box = new THREE.Box3().setFromObject(content.current);
		const c = box.getCenter(new THREE.Vector3());
		g.position.set(-c.x, FLOOR_Y - box.min.y, -c.z);
		g.updateMatrixWorld(true);
		onSettled?.(new THREE.Box3().setFromObject(content.current));
		const o = outer.current;
		o.position.y = 1.6;
		o.rotation.y = -0.4;
		const tl = createTimeline({ defaults: { ease: "outBounce" } })
			.add(o, { y: 0, duration: 750 }, 0)
			.add(o, { rotateY: 0, duration: 650, ease: "outCubic" }, 0)
			.call(() => play("wood_place", { volume: 0.8 }), 280);
		return () => {
			tl.pause();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dropKey]);
	return (
		<group ref={outer}>
			<group ref={inner}>
				<group ref={content}>{children}</group>
				{overlay}
			</group>
		</group>
	);
}

const AXIS_COLORS: Record<Axis, string> = { x: "#ff595e", y: "#8ac926", z: "#1982c4" };

/** Tappable double- or single-headed arrow. */
export function Arrow3D({
	from,
	to,
	color,
	selected,
	state,
	onToggle,
	doubleHeaded = true,
	radius = 0.045,
}: {
	from: Vec3;
	to: Vec3;
	color: string;
	selected: boolean;
	state?: "correct" | "wrong" | "missed" | null;
	onToggle?: () => void;
	doubleHeaded?: boolean;
	radius?: number;
}) {
	const group = useRef<THREE.Group>(null!);
	const [hover, setHover] = useState(false);
	const { mid, quat, len } = useMemo(() => {
		const a = new THREE.Vector3(...from);
		const b = new THREE.Vector3(...to);
		const d = b.clone().sub(a);
		const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
		return { mid: a.clone().add(b).multiplyScalar(0.5), quat: q, len: d.length() };
	}, [from, to]);

	useLayoutEffect(() => {
		const s = selected ? 1.25 : hover ? 1.1 : 1;
		const a = animate(group.current, { scaleX: s, scaleZ: s, duration: 260, ease: "outBack(3)" });
		return () => {
			a.pause();
		};
	}, [selected, hover]);

	const c =
		state === "correct"
			? "#ff6b1a"
			: state === "wrong"
				? "#22272a"
				: state === "missed"
					? "#fafbf9"
					: selected
						? "#ff6b1a"
						: color;
	const head = radius * 3.2;
	const shaft = len - head * (doubleHeaded ? 2 : 1);
	return (
		<group position={mid} quaternion={quat}>
			<group
				ref={group}
				onClick={(e) => {
					e.stopPropagation();
					onToggle?.();
				}}
				onPointerOver={(e) => {
					e.stopPropagation();
					setHover(true);
					document.body.style.cursor = onToggle ? "pointer" : "";
				}}
				onPointerOut={() => {
					setHover(false);
					document.body.style.cursor = "";
				}}
			>
				{/* fat invisible hit area for fingers */}
				<mesh visible={false}>
					<cylinderGeometry args={[radius * 5, radius * 5, len, 8]} />
				</mesh>
				<mesh position={[0, doubleHeaded ? 0 : -head / 2, 0]} castShadow>
					<cylinderGeometry args={[radius, radius, shaft, 16]} />
					<meshStandardMaterial color={c} roughness={0.35} emissive={c} emissiveIntensity={selected ? 0.35 : 0.1} />
				</mesh>
				<mesh position={[0, len / 2 - head / 2, 0]} castShadow>
					<coneGeometry args={[radius * 2.4, head, 20]} />
					<meshStandardMaterial color={c} roughness={0.35} emissive={c} emissiveIntensity={selected ? 0.35 : 0.1} />
				</mesh>
				{doubleHeaded && (
					<mesh position={[0, -len / 2 + head / 2, 0]} rotation={[Math.PI, 0, 0]} castShadow>
						<coneGeometry args={[radius * 2.4, head, 20]} />
						<meshStandardMaterial color={c} roughness={0.35} emissive={c} emissiveIntensity={selected ? 0.35 : 0.1} />
					</mesh>
				)}
			</group>
		</group>
	);
}

export { AXIS_COLORS };

/** Pulsing translucent overlay on one face of a box piece. */
export function FaceHighlight({
	size,
	normal,
	color = "#ffca3a",
	position = [0, 0, 0],
	fill = true,
}: {
	size: Vec3;
	normal: Vec3;
	color?: string;
	position?: Vec3;
	fill?: boolean;
}) {
	const mat = useRef<THREE.MeshBasicMaterial>(null!);
	const { pos, rot, dims } = useMemo(() => {
		const n = new THREE.Vector3(...normal);
		const [L, T, W] = size;
		const eps = 0.006;
		if (Math.abs(n.x) > 0.5)
			return { pos: [(n.x * L) / 2 + n.x * eps, 0, 0] as Vec3, rot: [0, (n.x * Math.PI) / 2, 0] as Vec3, dims: [W, T] };
		if (Math.abs(n.y) > 0.5)
			return { pos: [0, (n.y * T) / 2 + n.y * eps, 0] as Vec3, rot: [(-n.y * Math.PI) / 2, 0, 0] as Vec3, dims: [L, W] };
		return {
			pos: [0, 0, (n.z * W) / 2 + n.z * eps] as Vec3,
			rot: [0, n.z > 0 ? 0 : Math.PI, 0] as Vec3,
			dims: [L, T],
		};
	}, [size, normal]);
	useLayoutEffect(() => {
		const a = animate(mat.current, {
			opacity: fill ? [0.15, 0.45] : [0, 0],
			duration: 800,
			loop: true,
			alternate: true,
			ease: "inOutSine",
		});
		return () => {
			a.pause();
		};
	}, []);
	return (
		<group position={position}>
			<mesh position={pos} rotation={rot}>
				<planeGeometry args={[dims[0] * 0.98, dims[1] * 0.98]} />
				<meshBasicMaterial ref={mat} color={color} transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} />
				<Edges color={color} lineWidth={3} />
			</mesh>
		</group>
	);
}
