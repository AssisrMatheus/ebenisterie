import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BARK_MM, LOG_RADIUS_MM, lookOf, speciesById } from "#/lib/games/common";
import type { Feature } from "#/lib/learn/types";
import { useWoodFocus } from "./focus";
import { applyLook, applyPlacement, createWoodMaterial, createWoodUniforms, type LogPlacement } from "#/lib/wood/material";

/** Object X → log x, object Y → log z (pith axis), object Z → −log y. */
export const ROUND_PLACEMENT: LogPlacement = {
	center: [0, 0, 1200],
	basis: new THREE.Matrix3().setFromMatrix4(
		new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, -1, 0)),
	),
};

/** A tree-trunk cookie (rondelle): the best way to see pith, rings, rays, heartwood, sapwood and bark. */
/** Seed shared with boards cut from the same log, so their wood continues seamlessly. */
export const ROUND_SEED = 7;

export function LogRound({
	speciesId,
	thickness = 0.6,
	spin = 0.15,
	position,
	rotation,
	scale = 1,
	focus,
	children,
	magnify = 1,
}: {
	speciesId: string;
	thickness?: number;
	spin?: number;
	position?: [number, number, number];
	rotation?: [number, number, number];
	scale?: number;
	focus?: Feature | null;
	children?: import("react").ReactNode;
	/** teaching scale: >1 shows a smaller tree magnified, so rings/rays read clearly */
	magnify?: number;
}) {
	const group = useRef<THREE.Group>(null!);
	const look = useMemo(() => lookOf(speciesById(speciesId)), [speciesId]);
	const uniforms = useMemo(() => createWoodUniforms(look, LOG_RADIUS_MM / magnify, ROUND_SEED), []); // eslint-disable-line
	const material = useMemo(() => createWoodMaterial(uniforms), [uniforms]);
	const geometry = useMemo(
		() => new THREE.CylinderGeometry((LOG_RADIUS_MM + BARK_MM) / 100, (LOG_RADIUS_MM + BARK_MM) / 100, thickness, 96, 1),
		[thickness],
	);
	useLayoutEffect(() => {
		applyLook(uniforms, look, LOG_RADIUS_MM / magnify);
		applyPlacement(uniforms, ROUND_PLACEMENT, magnify);
	}, [uniforms, look, magnify]);
	useWoodFocus(material, focus);
	useFrame((_, dt) => {
		if (group.current) group.current.rotation.y += dt * spin;
	});
	return (
		<group position={position} rotation={rotation} scale={scale}>
			<group ref={group}>
				<mesh geometry={geometry} material={material} castShadow receiveShadow />
				{children}
			</group>
		</group>
	);
}
