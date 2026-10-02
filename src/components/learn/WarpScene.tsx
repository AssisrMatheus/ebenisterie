/**
 * Deformations of a board (CEMEQ C4 p. 12 fig. 1.16; C5 p. 128): tuilage (cup), flèche de la face
 * (bow, « arquée »), flèche du chant (crook, « cambrée »), double gauchissement (twist, « voilée /
 * vrillée »). Mode "seasons": a panel floating in its frame swells and shrinks with the air
 * humidity, across the grain only (C6 p. 6 fig. 1.8) — why a panel needs play.
 * The wood pattern is read at the rest position, so it bends with the board.
 */
import { animate } from "animejs";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { PlayScene } from "#/components/play/PlayScene";
import { FLOOR_Y } from "#/components/three/Pieces";
import { WoodPiece } from "#/components/three/WoodPiece";
import { cutPiece } from "#/lib/games/cuts";
import { LOG_RADIUS_MM, lookOf, speciesById } from "#/lib/games/common";
import { useLocale } from "#/lib/i18n";
import type { SceneSpec } from "#/lib/learn/types";
import { createRng } from "#/lib/rng";
import { play } from "#/lib/sfx";
import {
	applyLook,
	applyPlacement,
	createWoodMaterial,
	createWoodUniforms,
} from "#/lib/wood/material";

export type WarpKind = "cup" | "bow" | "crook" | "twist";

export const WARP_NAMES: Record<
	WarpKind,
	{ en: string; pt: string; fr: string }
> = {
	cup: {
		en: "Cup (across the grain)",
		pt: "Encanoamento",
		fr: "Tuilage (planche cintrée)",
	},
	bow: {
		en: "Bow (face)",
		pt: "Arqueamento (face)",
		fr: "Flèche de la face (arquée)",
	},
	crook: {
		en: "Crook (edge)",
		pt: "Encurvamento (canto)",
		fr: "Flèche du chant (cambrée)",
	},
	twist: {
		en: "Twist",
		pt: "Torcimento",
		fr: "Gauchissement (voilée, vrillée)",
	},
};

const L = 5;
const T = 0.3;
const W = 1.4;

function deform(
	kind: WarpKind,
	a: number,
	x: number,
	y: number,
	z: number,
): [number, number, number] {
	const u = x / (L / 2);
	switch (kind) {
		case "cup":
			return [x, y + a * 0.32 * (z / (W / 2)) ** 2, z];
		case "bow":
			return [x, y + a * 0.55 * (1 - u * u), z];
		case "crook":
			return [x, y, z + a * 0.55 * (1 - u * u)];
		case "twist": {
			const th = a * 0.42 * u;
			return [
				x,
				y * Math.cos(th) - z * Math.sin(th),
				y * Math.sin(th) + z * Math.cos(th),
			];
		}
	}
}

function WarpBoard({
	kind,
	species,
	amount,
}: {
	kind: WarpKind;
	species: string;
	amount: number;
}) {
	const piece = useMemo(
		() => cutPiece(createRng(21), "flat", species),
		[species],
	);
	const look = useMemo(() => lookOf(speciesById(species)), [species]);
	const uniforms = useMemo(
		() => createWoodUniforms(look, LOG_RADIUS_MM, piece.seed),
		[],
	); // eslint-disable-line
	const material = useMemo(
		() => createWoodMaterial(uniforms, { rest: true }),
		[uniforms],
	);
	const geometry = useMemo(() => {
		const g = new THREE.BoxGeometry(L, T, W, 48, 2, 12);
		g.setAttribute(
			"woodRest",
			(g.getAttribute("position") as THREE.BufferAttribute).clone(),
		);
		return g;
	}, []);
	useLayoutEffect(() => {
		applyLook(uniforms, look, LOG_RADIUS_MM);
		applyPlacement(uniforms, piece.placement);
	}, [uniforms, look, piece]);
	useLayoutEffect(() => {
		const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
		const rest = geometry.getAttribute("woodRest") as THREE.BufferAttribute;
		for (let i = 0; i < pos.count; i++)
			pos.setXYZ(
				i,
				...deform(kind, amount, rest.getX(i), rest.getY(i), rest.getZ(i)),
			);
		pos.needsUpdate = true;
		geometry.computeVertexNormals();
		geometry.computeBoundingSphere();
	}, [geometry, kind, amount]);
	useEffect(
		() => () => {
			geometry.dispose();
			material.dispose();
		},
		[geometry, material],
	);
	// keep the lowest point on the bench
	const lift = kind === "cup" ? 0 : kind === "twist" ? amount * 0.28 : 0;
	return (
		<mesh
			geometry={geometry}
			material={material}
			castShadow
			receiveShadow
			position={[0, FLOOR_Y + T / 2 + lift, 0]}
		/>
	);
}

const SEASON = {
	summer: {
		en: "Summer · humid air (RH ~70 %): the panel swells",
		pt: "Verão · ar úmido (UR ~70 %): o painel incha",
		fr: "Été · air humide (HR ~70 %) : le panneau gonfle",
	},
	winter: {
		en: "Winter · heated, dry air (RH ~25 %): it shrinks",
		pt: "Inverno · ar seco e aquecido (UR ~25 %): ele contrai",
		fr: "Hiver · air chauffé et sec (HR ~25 %) : il se retire",
	},
};

function FramePanel({ species, winter }: { species: string; winter: boolean }) {
	const look = useMemo(() => lookOf(speciesById(species)), [species]);
	const rng = useMemo(() => createRng(33), []);
	const pieces = useMemo(
		() => ({
			panel: cutPiece(rng, "flat", species),
			a: cutPiece(rng, "quarter", species),
			b: cutPiece(rng, "quarter", species),
		}),
		[rng, species],
	);
	const panel = useRef<THREE.Group>(null!);
	useLayoutEffect(() => {
		const a = animate(panel.current.scale, {
			z: winter ? 0.9 : 1,
			duration: 1300,
			ease: "inOutSine",
		});
		return () => {
			a.pause();
		};
	}, [winter]);
	const y = FLOOR_Y + 0.1;
	const PW = 2.6;
	const railZ = PW / 2 + 0.06 + 0.2;
	return (
		<group>
			{/* rails (grain along X) */}
			{[railZ, -railZ].map((z, i) => (
				<WoodPiece
					key={z}
					look={look}
					placement={(i ? pieces.b : pieces.a).placement}
					size={[4.2, 0.26, 0.4]}
					position={[0, y + 0.03, z]}
					seed={i + 3}
				/>
			))}
			{/* stiles (grain along Z) */}
			{[1.9, -1.9].map((x, i) => (
				<WoodPiece
					key={x}
					look={look}
					placement={pieces.a.placement}
					size={[2 * railZ - 0.4, 0.26, 0.4]}
					position={[x, y + 0.03, 0]}
					rotation={[0, Math.PI / 2, 0]}
					seed={i + 7}
				/>
			))}
			<group ref={panel}>
				<WoodPiece
					look={look}
					placement={pieces.panel.placement}
					size={[3.4, 0.12, PW]}
					position={[0, y, 0]}
					seed={5}
				/>
			</group>
		</group>
	);
}

export function WarpScene({
	spec,
}: {
	spec: Extract<SceneSpec, { kind: "warp" }>;
}) {
	const { t } = useLocale();
	const species = spec.species ?? "red_oak";
	const [amount, setAmount] = useState(spec.animate ? 0 : 1);
	const [winter, setWinter] = useState(false);
	useEffect(() => {
		if (spec.mode === "seasons") {
			if (!spec.animate) {
				setWinter(true);
				return;
			}
			setWinter(false);
			const id = window.setInterval(() => {
				setWinter((w) => !w);
				play("whoosh", { volume: 0.3 });
			}, 2400);
			return () => window.clearInterval(id);
		}
		if (!spec.animate) {
			setAmount(1);
			return;
		}
		const o = { a: 0 };
		setAmount(0);
		const a = animate(o, {
			a: [0, 1],
			duration: 1800,
			delay: 500,
			ease: "inOutSine",
			loop: true,
			alternate: true,
			loopDelay: 700,
			onUpdate: () => setAmount(o.a),
		});
		return () => {
			a.pause();
		};
	}, [spec.mode, spec.animate]);
	const caption =
		spec.mode === "seasons"
			? t(winter ? SEASON.winter : SEASON.summer)
			: spec.showName
				? t(WARP_NAMES[spec.mode])
				: undefined;
	return (
		<div className="relative h-full">
			<PlayScene
				className="h-full"
				frame={{
					center: [0, FLOOR_Y + 0.3, 0],
					radius: spec.mode === "seasons" ? 2.8 : 2.9,
					focus: spec.mode === "crook" ? [0.1, 1.6, 0.3] : [0.35, 0.55, 1],
				}}
				hideNamedViews
				resetKey={JSON.stringify(spec)}
			>
				{spec.mode === "seasons" ? (
					<FramePanel species={species} winter={winter} />
				) : (
					<WarpBoard kind={spec.mode} species={species} amount={amount} />
				)}
			</PlayScene>
			{caption && (
				<div className="pointer-events-none absolute inset-x-2 top-2 flex justify-center">
					<span className="rounded-full bg-ink/80 px-3 py-1 text-center font-display text-xs font-semibold text-white">
						{caption}
					</span>
				</div>
			)}
		</div>
	);
}
