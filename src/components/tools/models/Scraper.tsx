/**
 * Cabinet scraper (racloir), burnisher (brunissoir), file (lime) and rasp (râpe).
 * Scraper frame: the card lies flat on the bench, long edges along X (at z = ±W/2), thickness along Y.
 * Burnisher / file: axis along X (tip at +X), tilted to rest on tip and handle.
 */
import { useMemo } from "react";
import * as THREE from "three";
import { Mat, Part, useGeom, WoodMat } from "../kit";
import {
	handleProfile,
	latheX,
	loftX,
	MM,
	mat4,
	type PartInfo,
	part,
	partProps,
	POLISHED,
	prism,
	restFrame,
	restOnProfile,
	ringX,
	SATIN,
	type ToolProps,
	useInstances,
	useMatTweak,
	useTweaked,
	warp,
} from "./helpers";

// ---------------------------------------------------------------------------
// Scraper
// ---------------------------------------------------------------------------

export interface ScraperModelProps extends ToolProps {
	/** burr (morfil) size 0..1 along both long edges */
	hook?: number;
	/** visual exaggeration of the burr (1 ≈ 1 mm at hook = 1) */
	hookScale?: number;
	/** bow when the thumbs push (0..1 ≈ 0..4 mm), the card's middle rises */
	flex?: number;
	/** card size in mm */
	size?: [number, number, number];
}

export const SCRAPER_PARTS: PartInfo[] = [
	part(
		"lame",
		"Lame de racloir (lame d'ébéniste)",
		"Scraper card",
		"Lâmina de raspar",
	),
	part(
		"chant",
		"Chant (long chant limé à 90°)",
		"Edge (filed square)",
		"Canto (aresta)",
	),
	part("morfil", "Morfil (crochet, ≈ 5°)", "Burr (hook)", "Rebarba (gancho)"),
];

export function ScraperModel(props: ScraperModelProps) {
	const { hook = 0.6, hookScale = 1, flex = 0, size = [150, 65, 0.8] } = props;
	const common = partProps(props);
	const L = size[0] * MM;
	const W = size[1] * MM;
	const T = size[2] * MM;
	const bow = (x: number) => flex * 0.04 * (1 - ((2 * x) / L) ** 2);
	const cardRef = useTweaked(SATIN);
	const cardGeo = useGeom(() => {
		const g = new THREE.BoxGeometry(L, T, W, 32, 1, 2);
		g.translate(0, T / 2, 0);
		return warp(g, (x) => [0, bow(x), 0]);
	}, [L, W, T, flex]);
	const edgeGeo = useGeom(() => {
		const g = new THREE.BoxGeometry(L * 0.995, T * 1.02, 0.0012, 32, 1, 1);
		g.translate(0, T / 2, 0);
		return warp(g, (x) => [0, bow(x), 0]);
	}, [L, T, flex]);
	const hookGeo = useGeom(() => {
		const h = hook * 0.01 * hookScale + 1e-4;
		const pts: [number, number][] = [
			[T - 0.0005, -h * 1.4],
			[T + h * 0.9, h * 0.15],
			[T + h * 0.2, h * 0.45],
			[T * 0.5, 0.0004],
		];
		const secs = [];
		for (let i = 0; i <= 32; i++) {
			const x = -L / 2 + 0.01 + (i / 32) * (L - 0.02);
			secs.push({
				x,
				pts: pts.map(([y, z]) => [y + bow(x), z] as [number, number]),
			});
		}
		return loftX(secs);
	}, [L, T, hook, hookScale, flex]);
	return (
		<group>
			<Part {...common("lame", true)}>
				<mesh ref={cardRef} geometry={cardGeo} castShadow receiveShadow>
					<Mat k="blade" />
				</mesh>
			</Part>
			<Part {...common("chant", true)}>
				{[1, -1].map((s) => (
					<mesh key={s} geometry={edgeGeo} position={[0, 0, s * W * 0.5]}>
						<Mat k="blade" />
					</mesh>
				))}
			</Part>
			<Part {...common("morfil", true)} hidden={hook <= 0}>
				{[1, -1].map((s) => (
					<mesh
						key={s}
						geometry={hookGeo}
						position={[0, 0, (s * W) / 2]}
						scale={[1, 1, s]}
					>
						<Mat k="blade" />
					</mesh>
				))}
			</Part>
		</group>
	);
}

// ---------------------------------------------------------------------------
// Burnisher
// ---------------------------------------------------------------------------

export const BURNISHER_PARTS: PartInfo[] = [
	part("tige", "Barre (acier trempé)", "Hardened rod", "Haste (aço temperado)"),
	part("virole", "Virole", "Ferrule", "Virola"),
	part("manche", "Manche", "Handle", "Cabo"),
];

export function BurnisherModel(props: ToolProps) {
	const { species = "black_walnut" } = props;
	const common = partProps(props);
	const r = 0.045;
	const RL = 1.3;
	const R = 0.13;
	const rodRef = useTweaked(POLISHED);
	const rodGeo = useGeom(
		() =>
			latheX([
				[0, -0.3],
				[r, -0.3],
				[r, RL - 0.06],
				[r * 0.8, RL - 0.02],
				[r * 0.4, RL],
				[0, RL + 0.004],
			]),
		[],
	);
	const hp = useMemo(() => handleProfile(R, 1.0), []);
	const handleGeo = useGeom(() => latheX(hp), [hp]);
	const viroleGeo = useGeom(() => ringX(R * 0.78, R * 0.6, 0.1), []);
	const xh = -0.08;
	const [tilt, lift] = restOnProfile(
		[RL - 0.03, -r],
		hp.map(([rr, x]) => [x + xh, rr]),
	);
	const F = restFrame(tilt, lift);
	return (
		<group {...F.group}>
			<Part {...common("tige", true)}>
				<mesh ref={rodRef} geometry={rodGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part {...common("virole", true)} position={[xh - 0.1, 0, 0]}>
				<mesh geometry={viroleGeo} castShadow>
					<Mat k="brass" />
				</mesh>
			</Part>
			<Part {...common("manche", true)} position={[xh, 0, 0]}>
				<mesh geometry={handleGeo} castShadow>
					<WoodMat species={species} axis="x" seed={4} />
				</mesh>
			</Part>
		</group>
	);
}

// ---------------------------------------------------------------------------
// File / rasp
// ---------------------------------------------------------------------------

export type FileVariant = "lime" | "rape";

export interface FileModelProps extends ToolProps {
	variant?: FileVariant;
}

export const FILE_PARTS: PartInfo[] = [
	part("lame", "Corps (lame)", "Body (blade)", "Corpo (lâmina)"),
	part("taille", "Taille (dents)", "Teeth (cut)", "Picado (dentes)"),
	part("soie", "Soie", "Tang", "Espiga"),
	part("virole", "Virole", "Ferrule", "Virola"),
	part("manche", "Manche", "Handle", "Cabo"),
];
export const FILE_ASSEMBLY = ["lame", "virole", "manche"];

export function FileModel(props: FileModelProps) {
	const { variant = "lime", species = "american_beech" } = props;
	const common = partProps(props);
	const rasp = variant === "rape";
	const BL = rasp ? 2.5 : 2.0; // body length
	const W0 = rasp ? 0.26 : 0.2;
	const T0 = rasp ? 0.06 : 0.05;
	const R = 0.14;
	const taper = (x: number) =>
		x < BL * 0.55
			? 1
			: 1 - ((x - BL * 0.55) / (BL * 0.45)) ** 1.5 * (rasp ? 0.6 : 0.45);
	const tthk = (x: number) =>
		x < BL * 0.55 ? 1 : 1 - ((x - BL * 0.55) / (BL * 0.45)) * 0.35;
	const yb = -T0 / 2;
	const sec = (x: number): [number, number][] => {
		const w = (W0 * taper(x)) / 2;
		const t = T0 * tthk(x);
		const c = 0.006;
		return [
			[yb, -w + c],
			[yb, w - c],
			[yb + c, w],
			[yb + t - c, w],
			[yb + t, w - c],
			[yb + t, -w + c],
			[yb + t - c, -w],
			[yb + c, -w],
		];
	};
	const bodyRef = useTweaked({
		color: "#9aa0a8",
		metalness: 0.7,
		roughness: 0.55,
	});
	const bodyGeo = useGeom(() => {
		const secs = [];
		for (let i = 0; i <= 12; i++) {
			const x = (i / 12) * BL;
			secs.push({ x, pts: sec(x) });
		}
		// shoulder (heel) where the tang starts
		secs.unshift({
			x: -0.04,
			pts: sec(0).map(([y, z]) => [y * 0.7, z * 0.6] as [number, number]),
		});
		return loftX(secs);
	}, [variant]);
	const tangGeo = useGeom(
		() =>
			loftX([
				{ x: -0.62, pts: sq(0.012) },
				{ x: -0.03, pts: sq(0.04) },
			]),
		[],
	);
	// teeth on the top face
	const tooth = useMemo(() => {
		if (rasp) {
			// raised point, leaning toward the tip
			return prism(
				[
					[-0.008, 0],
					[0.008, 0],
					[0.006, 0.009],
				],
				-0.007,
				0.007,
			);
		}
		const g = prism(
			[
				[-0.004, 0],
				[0.004, 0],
				[0.001, 0.0035],
			],
			-0.5,
			0.5,
		);
		return g;
	}, [rasp]);
	const matrices = useMemo(() => {
		const out: THREE.Matrix4[] = [];
		const top = (x: number) => yb + T0 * tthk(x) - 0.0005;
		if (rasp) {
			let row = 0;
			for (let x = 0.05; x < BL - 0.06; x += 0.028, row++) {
				const w = W0 * taper(x) - 0.03;
				const n = Math.max(2, Math.round(w / 0.034));
				for (let i = 0; i < n; i++) {
					const z = -w / 2 + ((i + (row % 2 ? 0.5 : 0)) / n) * w;
					if (Math.abs(z) > w / 2) continue;
					out.push(mat4([x, top(x), z]));
				}
			}
		} else {
			for (const [a, pitch] of [
				[0.75, 0.016],
				[-0.35, 0.02],
			] as const) {
				for (let x = 0.04; x < BL - 0.04; x += pitch) {
					const w = W0 * taper(x) - 0.004;
					out.push(mat4([x, top(x), 0], [0, a, 0], [1, 1, w / Math.cos(a)]));
				}
			}
		}
		return out;
	}, [variant]);
	const teethRef = useInstances(matrices);
	useMatTweak(teethRef, { color: "#8d939b", metalness: 0.7, roughness: 0.5 });
	const hp = useMemo(() => handleProfile(R, 1.1), []);
	const handleGeo = useGeom(() => latheX(hp), [hp]);
	const viroleGeo = useGeom(() => ringX(R * 0.78, R * 0.6, 0.11), []);
	const xh = -0.08;
	const [tilt, lift] = restOnProfile(
		[BL, yb],
		hp.map(([rr, x]) => [x + xh, rr]),
	);
	const F = restFrame(tilt, lift);
	const man = F.to([xh, 0, 0], [0, 0, 0], [-0.9, R, 0.8]);
	const vir = F.to(
		[xh - 0.11, 0, 0],
		[0, 0, 0],
		[0.4, 0, 0.7],
		[0, 0, Math.PI / 2],
	);
	return (
		<group
			{...F.group}
			position={[F.group.position[0] - (BL - 1.2) / 2, F.group.position[1], 0]}
		>
			<Part {...common("lame", true)}>
				<mesh ref={bodyRef} geometry={bodyGeo} castShadow receiveShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part {...common("taille", true)}>
				<instancedMesh
					key={matrices.length}
					ref={teethRef}
					args={[tooth, undefined, matrices.length]}
					castShadow
				>
					<Mat k="steel" />
				</instancedMesh>
			</Part>
			<Part {...common("soie", true)}>
				<mesh geometry={tangGeo} castShadow>
					<Mat k="black" />
				</mesh>
			</Part>
			<Part
				{...common("virole")}
				position={[xh - 0.11, 0, 0]}
				{...vir}
				delay={80}
			>
				<mesh geometry={viroleGeo} castShadow>
					<Mat k="brass" />
				</mesh>
			</Part>
			<Part {...common("manche")} position={[xh, 0, 0]} {...man}>
				<mesh geometry={handleGeo} castShadow>
					<WoodMat species={species} axis="x" seed={2} />
				</mesh>
			</Part>
		</group>
	);
}

const sq = (h: number): [number, number][] => [
	[-h, -h],
	[-h, h],
	[h, h],
	[h, -h],
];
