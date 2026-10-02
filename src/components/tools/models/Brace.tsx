/**
 * Brace (vilebrequin) and auger bit (mèche à bois hélicoïdale, Jennings pattern).
 * Frame: drilling axis along X (head / pommeau at −X, chuck and bit at +X), lying on the bench with the axis
 * at the head's radius; the U crank sweeps toward −Z when `turn` = 0. `turn` (rad) spins the crank, chuck
 * and bit about the axis (the head stays still, as in the hand). `standing` stands it up in the drilling
 * pose instead (axis vertical, bit tip at y = 0; explode is meant for the lying pose).
 */
import type { ReactNode } from "react";
import * as THREE from "three";
import { Mat, Part, useGeom, type Vec3, WoodMat } from "../kit";
import {
	latheX,
	loftX,
	type PartInfo,
	part,
	partProps,
	restFrame,
	SATIN,
	type ToolProps,
	tubeGeo,
	useTweaked,
} from "./helpers";

export const BIT_PARTS: PartInfo[] = [
	part("soie", "Soie (queue carrée)", "Tapered square tang", "Espiga quadrada"),
	part("tige", "Tige", "Shank", "Haste"),
	part("helice", "Hélice (torsade)", "Twist (flutes)", "Hélice (espiral)"),
	part("traceurs", "Traceurs (éperons)", "Spurs", "Esporas (traçadores)"),
	part("couteaux", "Couteaux (lèvres)", "Cutters (lips)", "Lâminas de corte"),
	part("vis", "Vis d'amorce", "Lead screw", "Parafuso de entrada"),
];

export interface BitModelProps extends ToolProps {
	/** bit diameter (mm) */
	diameter?: number;
	/** spin about the axis (rad) */
	turn?: number;
	/** render as a single part with this id (used inside the brace) */
	single?: string;
}

const BIT_L = { tang: 0.28, shank: 0.8, twist: 1.0, head: 0.05, screw: 0.18 };
/** total bit length (dm) */
export const BIT_LENGTH =
	BIT_L.tang + BIT_L.shank + BIT_L.twist + BIT_L.head + BIT_L.screw;

/** Bit meshes along +X from the tang end (x = 0), on the axis y = z = 0. */
function useBitMeshes(diameter: number) {
	const r = diameter / 200;
	const x1 = BIT_L.tang;
	const x2 = x1 + BIT_L.shank;
	const x3 = x2 + BIT_L.twist;
	const tangGeo = useGeom(() => {
		const sq = (h: number): [number, number][] => [
			[-h, -h],
			[-h, h],
			[h, h],
			[h, -h],
		];
		return loftX([
			{ x: 0, pts: sq(0.02) },
			{ x: x1, pts: sq(0.04) },
		]);
	}, []);
	const shankGeo = useGeom(
		() =>
			latheX([
				[0, x1 - 0.02],
				[0.045, x1 - 0.02],
				[0.05, x1 + 0.05],
				[0.05, x2 - 0.05],
				[r * 0.5, x2 + 0.02],
				[0, x2 + 0.03],
			]),
		[r],
	);
	const twistGeo = useGeom(() => {
		// flat bar with rounded lands, twisted: the double flute of a Jennings bit
		const t = Math.max(0.018, r * 0.2);
		const base: [number, number][] = [];
		const n = 8;
		for (let i = 0; i <= n; i++) {
			const a = -Math.PI / 2 + (i / n) * Math.PI;
			base.push([r - t + t * Math.cos(a), t * Math.sin(a) * 1.4]);
		}
		for (let i = 0; i <= n; i++) {
			const a = Math.PI / 2 + (i / n) * Math.PI;
			base.push([-r + t + t * Math.cos(a), t * Math.sin(a) * 1.4]);
		}
		const pitch = Math.max(0.28, r * 3.4);
		const secs = [];
		const steps = 90;
		for (let i = 0; i <= steps; i++) {
			const x = x2 + (i / steps) * (x3 - x2);
			const th = ((x - x2) / pitch) * Math.PI * 2;
			const c = Math.cos(th);
			const s = Math.sin(th);
			const k = i === 0 ? 0.35 : 1; // blend into the shank
			secs.push({
				x,
				pts: base.map(
					([y, z]) =>
						[(y * c - z * s) * k, (y * s + z * c) * (i === 0 ? 1 : 1)] as [
							number,
							number,
						],
				),
			});
		}
		return loftX(secs, { smooth: true });
	}, [r]);
	const endAngle = ((x3 - x2) / Math.max(0.28, r * 3.4)) * Math.PI * 2;
	const screwGeo = useGeom(() => {
		const cone = latheX([
			[0, x3 - 0.01],
			[0.035, x3],
			[0.028, x3 + BIT_L.head],
			[0.004, x3 + BIT_L.head + BIT_L.screw],
			[0, x3 + BIT_L.head + BIT_L.screw + 0.002],
		]);
		const pts: Vec3[] = [];
		const turns = 6;
		for (let i = 0; i <= 90; i++) {
			const u = i / 90;
			const x = x3 + BIT_L.head + u * BIT_L.screw * 0.95;
			const rr = 0.028 - u * 0.024;
			const a = u * turns * Math.PI * 2;
			pts.push([x, Math.cos(a) * rr, Math.sin(a) * rr]);
		}
		const thread = tubeGeo(pts, 0.006, { segments: 90, radial: 5, tension: 0 });
		const g = mergeGeos([cone, thread]);
		cone.dispose();
		thread.dispose();
		return g;
	}, [r]);
	const spurGeo = useGeom(() => {
		// two thin spurs at the rim, pointing forward (+X)
		const one = (s: number) => {
			const g = new THREE.ConeGeometry(0.02, 0.07, 4);
			g.rotateZ(-Math.PI / 2);
			g.scale(1, 0.4, 1);
			g.translate(x3 + 0.045, 0, s * (r - 0.012));
			return g;
		};
		const a = one(1);
		const b = one(-1);
		const g = mergeGeos([a, b]);
		a.dispose();
		b.dispose();
		g.rotateX(endAngle + Math.PI / 2);
		return g;
	}, [r]);
	const cutterGeo = useGeom(() => {
		const one = (s: number) => {
			const g = new THREE.BoxGeometry(0.04, 0.02, r * 0.8);
			g.rotateZ(0.5);
			g.translate(x3 + 0.02, s * 0.012, s * r * 0.5);
			return g;
		};
		const a = one(1);
		const b = one(-1);
		const g = mergeGeos([a, b]);
		a.dispose();
		b.dispose();
		g.rotateX(endAngle + Math.PI / 2);
		return g;
	}, [r]);
	return { tangGeo, shankGeo, twistGeo, screwGeo, spurGeo, cutterGeo, r };
}

function mergeGeos(list: THREE.BufferGeometry[]) {
	const parts = list.map((g) => (g.index ? g.toNonIndexed() : g));
	const len = parts.reduce(
		(n, g) => n + g.getAttribute("position").count * 3,
		0,
	);
	const pos = new Float32Array(len);
	let o = 0;
	for (const g of parts) {
		const a = g.getAttribute("position").array as Float32Array;
		pos.set(a, o);
		o += a.length;
	}
	for (let i = 0; i < parts.length; i++)
		if (parts[i] !== list[i]) parts[i].dispose();
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
	g.computeVertexNormals();
	return g;
}

function BitMeshes({
	geos,
	wrap,
}: {
	geos: ReturnType<typeof useBitMeshes>;
	wrap: (id: string, node: ReactNode) => ReactNode;
}) {
	const twistRef = useTweaked(SATIN);
	return (
		<>
			{wrap(
				"soie",
				<mesh geometry={geos.tangGeo} castShadow>
					<Mat k="black" />
				</mesh>,
			)}
			{wrap(
				"tige",
				<mesh geometry={geos.shankGeo} castShadow>
					<Mat k="steel" />
				</mesh>,
			)}
			{wrap(
				"helice",
				<mesh ref={twistRef} geometry={geos.twistGeo} castShadow>
					<Mat k="steel" />
				</mesh>,
			)}
			{wrap(
				"traceurs",
				<mesh geometry={geos.spurGeo} castShadow>
					<Mat k="blade" />
				</mesh>,
			)}
			{wrap(
				"couteaux",
				<mesh geometry={geos.cutterGeo} castShadow>
					<Mat k="blade" />
				</mesh>,
			)}
			{wrap(
				"vis",
				<mesh geometry={geos.screwGeo} castShadow>
					<Mat k="steel" />
				</mesh>,
			)}
		</>
	);
}

export function BitModel(props: BitModelProps) {
	const { diameter = 19, turn = 0, single } = props;
	const common = partProps(props);
	const geos = useBitMeshes(diameter);
	if (single) {
		return <BitMeshes geos={geos} wrap={(_, node) => node} />;
	}
	return (
		<group position={[-BIT_LENGTH / 2, geos.r, 0]} rotation={[turn, 0, 0]}>
			<BitMeshes
				geos={geos}
				wrap={(id, node) => (
					<Part key={id} {...common(id, true)}>
						{node}
					</Part>
				)}
			/>
		</group>
	);
}

// ---------------------------------------------------------------------------
// Brace
// ---------------------------------------------------------------------------

export const BRACE_PARTS: PartInfo[] = [
	part("tete", "Tête (pommeau)", "Head (pad)", "Cabeça (pomo)"),
	part("manivelle", "Manivelle en U", "U crank (bow)", "Manivela em U"),
	part("poignee", "Poignée tournante", "Revolving handle", "Punho giratório"),
	part("cliquet", "Cliquet (rochet)", "Ratchet", "Catraca"),
	part("mandrin", "Mandrin", "Chuck", "Mandril"),
	part("machoires", "Mâchoires", "Jaws", "Mandíbulas"),
	part("meche", "Mèche", "Bit", "Broca (verruma)"),
];
export const BRACE_ASSEMBLY = ["manivelle", "machoires", "mandrin", "meche"];

export interface BraceModelProps extends ToolProps {
	/** crank rotation about the drilling axis (rad) */
	turn?: number;
	/** show the auger bit in the chuck (default true) */
	withBit?: boolean;
	/** bit diameter (mm) */
	bitDiameter?: number;
	/** drilling pose: axis vertical, bit tip on the bench */
	standing?: boolean;
}

export function BraceModel(props: BraceModelProps) {
	const {
		turn = 0,
		withBit = true,
		bitDiameter = 19,
		standing = false,
		species = "black_cherry",
	} = props;
	const common = partProps(props);
	const RP = 0.33; // head radius → axis height
	const OFF = 1.25; // crank throw (sweep 250 mm)
	const crankRef = useTweaked(SATIN);
	const headGeo = useGeom(
		() =>
			latheX([
				[0, -2.1],
				[0.16, -2.085],
				[0.28, -2.03],
				[0.33, -1.94],
				[0.31, -1.84],
				[0.22, -1.76],
				[0.1, -1.7],
				[0.07, -1.62],
				[0, -1.61],
			]),
		[],
	);
	const collarGeo = useGeom(
		() =>
			latheX([
				[0, -1.63],
				[0.09, -1.63],
				[0.09, -1.55],
				[0.06, -1.5],
				[0, -1.5],
			]),
		[],
	);
	const crankGeo = useGeom(() => {
		const p: Vec3[] = [
			[-1.55, 0, 0],
			[-1.4, 0, 0],
			[-1.25, 0, -0.12],
			[-1.1, 0, -0.6],
			[-0.95, 0, -1.05],
			[-0.8, 0, -OFF],
			[-0.6, 0, -OFF],
			[-0.3, 0, -OFF],
			[0.0, 0, -OFF],
			[0.15, 0, -OFF],
			[0.3, 0, -1.05],
			[0.45, 0, -0.6],
			[0.6, 0, -0.12],
			[0.72, 0, 0],
			[0.8, 0, 0],
		];
		return tubeGeo(p, 0.055, { segments: 140, radial: 12, tension: 0.4 });
	}, []);
	const handleGeo = useGeom(
		() =>
			latheX(
				[
					[0.07, -0.66],
					[0.11, -0.65],
					[0.14, -0.55],
					[0.15, -0.3],
					[0.14, -0.05],
					[0.11, 0.05],
					[0.07, 0.06],
				],
				24,
			),
		[],
	);
	const ratchetGeo = useGeom(
		() =>
			latheX([
				[0, 0.72],
				[0.11, 0.72],
				[0.14, 0.75],
				[0.14, 0.84],
				[0.12, 0.86],
				[0.12, 0.92],
				[0, 0.92],
			]),
		[],
	);
	const chuckGeo = useGeom(
		() =>
			latheX([
				[0.1, 0.92],
				[0.17, 0.94],
				[0.18, 1.02],
				[0.17, 1.2],
				[0.14, 1.32],
				[0.09, 1.38],
				[0.06, 1.38],
			]),
		[],
	);
	const jawGeo = useGeom(
		() =>
			loftX([
				{
					x: 0.95,
					pts: [
						[0.01, -0.03],
						[0.1, -0.03],
						[0.1, 0.03],
						[0.01, 0.03],
					],
				},
				{
					x: 1.36,
					pts: [
						[0.005, -0.02],
						[0.05, -0.02],
						[0.05, 0.02],
						[0.005, 0.02],
					],
				},
			]),
		[],
	);
	const bit = useBitMeshes(bitDiameter);
	const xBit = 1.12; // tang end inside the chuck
	const tipX = xBit + BIT_LENGTH;
	const F = restFrame(0, RP, turn);
	const e = (pos: Vec3, to: Vec3, toRot: Vec3 = [0, 0, 0]) =>
		F.to(pos, [0, 0, 0], to, toRot);
	const flatJaw = (s: number) => (
		<mesh
			key={s}
			geometry={jawGeo}
			rotation={[s > 0 ? 0 : Math.PI, 0, 0]}
			castShadow
		>
			<Mat k="steel" />
		</mesh>
	);
	const model = (
		<>
			<group position={[0, RP, 0]}>
				<Part {...common("tete", true)}>
					<mesh geometry={headGeo} castShadow>
						<WoodMat species={species} axis="x" seed={4} />
					</mesh>
					<mesh geometry={collarGeo}>
						<Mat k="brass" />
					</mesh>
				</Part>
			</group>
			<group {...F.group}>
				<Part {...common("manivelle", true)}>
					<mesh ref={crankRef} geometry={crankGeo} castShadow>
						<Mat k="steel" />
					</mesh>
				</Part>
				<Part {...common("poignee", true)} position={[0, 0, -OFF]}>
					<mesh geometry={handleGeo} castShadow>
						<WoodMat species={species} axis="x" seed={7} />
					</mesh>
				</Part>
				<Part {...common("cliquet", true)}>
					<mesh geometry={ratchetGeo} castShadow>
						<Mat k="steel" />
					</mesh>
					<mesh position={[0.8, 0.15, 0]} castShadow>
						<boxGeometry args={[0.08, 0.05, 0.05]} />
						<Mat k="black" />
					</mesh>
				</Part>
				<Part
					{...common("mandrin")}
					{...e([0, 0, 0], [0.9, 0.18, 1.2])}
					delay={60}
				>
					<mesh geometry={chuckGeo} castShadow>
						<Mat k="steel" />
					</mesh>
				</Part>
				<Part
					{...common("machoires")}
					{...e([0, 0, 0], [0.2, 0.03, 1.3], [Math.PI / 2, 0, 0])}
					delay={140}
				>
					{flatJaw(1)}
					{flatJaw(-1)}
				</Part>
				{withBit && (
					<Part
						{...common("meche")}
						position={[xBit, 0, 0]}
						{...e([xBit, 0, 0], [-1.2, bit.r, 1.6])}
						delay={220}
					>
						<BitMeshes geos={bit} wrap={(_, n) => n} />
					</Part>
				)}
			</group>
		</>
	);
	if (standing) {
		// axis vertical, bit tip on the bench (x → −y)
		return (
			<group
				position={[0, withBit ? tipX : 1.38, 0]}
				rotation={[0, 0, -Math.PI / 2]}
			>
				<group position={[0, -RP, 0]}>{model}</group>
			</group>
		);
	}
	return <group position={[0.1, 0, 0.45]}>{model}</group>;
}

/** Standing pose: height of the head's top above the bench (bit tip at y = 0). */
export const BRACE_STANDING_HEIGHT = 1.12 + BIT_LENGTH + 2.1;
