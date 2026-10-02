import type { ThreeEvent } from "@react-three/fiber";
import { animate } from "animejs";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import type * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Feature } from "#/lib/learn/types";
import { useWoodFocus } from "./focus";
import {
	applyLook,
	applyPlacement,
	createWoodMaterial,
	createWoodUniforms,
	type LogPlacement,
	type WoodLook,
} from "#/lib/wood/material";

export interface WoodPieceProps {
	look: WoodLook;
	placement: LogPlacement;
	/** [length X, thickness Y, width Z] in scene units (dm) */
	size: [number, number, number];
	position?: [number, number, number];
	rotation?: [number, number, number];
	seed?: number;
	radius?: number;
	tint?: string;
	tintAmount?: number;
	logRadiusMm?: number;
	onClick?: (e: ThreeEvent<MouseEvent>) => void;
	castShadow?: boolean;
	focus?: Feature | null;
	/** see applyPlacement */
	magnify?: number;
}

export const WoodPiece = forwardRef<THREE.Mesh, WoodPieceProps>(function WoodPiece(
	{
		look,
		placement,
		size,
		position,
		rotation,
		seed = 1,
		radius = 0.012,
		tint,
		tintAmount = 0,
		logRadiusMm = 260,
		onClick,
		castShadow = true,
		focus,
		magnify = 1,
	},
	ref,
) {
	const mesh = useRef<THREE.Mesh>(null!);
	useImperativeHandle(ref, () => mesh.current);

	const uniforms = useMemo(() => createWoodUniforms(look, logRadiusMm, seed), []); // eslint-disable-line
	const material = useMemo(() => createWoodMaterial(uniforms), [uniforms]);
	const geometry = useMemo(
		() => new RoundedBoxGeometry(size[0], size[1], size[2], 2, Math.min(radius, Math.min(...size) * 0.3)),
		[size[0], size[1], size[2], radius],
	);

	useEffect(() => {
		applyLook(uniforms, look, logRadiusMm);
		uniforms.uSeed.value = seed;
	}, [uniforms, look, logRadiusMm, seed]);

	useEffect(() => {
		applyPlacement(uniforms, placement, magnify);
	}, [uniforms, placement, magnify]);

	useEffect(() => {
		if (tint) (uniforms.uTint.value as THREE.Color).set(tint);
		const a = animate(material, { uTintAmt: tintAmount, duration: 350, ease: "outQuad" });
		return () => {
			a.pause();
		};
	}, [material, uniforms, tint, tintAmount]);

	useWoodFocus(material, focus);

	useEffect(() => () => geometry.dispose(), [geometry]);
	useEffect(() => () => material.dispose(), [material]);

	return (
		<mesh
			ref={mesh}
			geometry={geometry}
			material={material}
			position={position}
			rotation={rotation}
			castShadow={castShadow}
			receiveShadow
			onClick={onClick}
		/>
	);
});
