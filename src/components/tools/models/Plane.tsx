/**
 * Bench plane (metal, Bailey type) and its variants. Frame: X = length (toe at +X), Y up,
 * Z = width; the sole's underside is at y = 0.
 * Settings: depth (blade projection, mm), lateral (blade skew, deg), chipbreaker distance from the
 * edge (mm), frog shift (mm, mouth opening). Parts fly to a spot on the bench when exploded.
 */
import * as THREE from "three";
import {
	extrude,
	lathe,
	Mat,
	Part,
	roundRect,
	useGeom,
	type Vec3,
	WoodMat,
} from "../kit";

export type PlanePart =
	| "body"
	| "frog"
	| "adjuster"
	| "lateral"
	| "iron"
	| "chipbreaker"
	| "cap_screw"
	| "lever_cap"
	| "tote"
	| "knob";

export interface PlaneSettings {
	depth: number;
	lateral: number;
	chipbreaker: number;
	frog: number;
}

export const DEFAULT_PLANE: PlaneSettings = {
	depth: 0.1,
	lateral: 0,
	chipbreaker: 1,
	frog: 0,
};

export interface PlaneModelProps {
	/** plane length (dm): 1.8 block-ish, 2.45 smoothing (rabot), 3.6 jack (riflard), 5.6 jointer (varlope) */
	length?: number;
	settings?: Partial<PlaneSettings>;
	exploded?: boolean;
	/** parts shown in place even when exploded (assembly game progress) */
	assembled?: PlanePart[];
	highlight?: string | null;
	onPartTap?: (id: string) => void;
	/** visual exaggeration of the blade projection (setup close-ups) */
	depthScale?: number;
	species?: string;
}

const W = 0.6;
const SOLE_T = 0.05;
const BED = Math.PI / 4;
const U = new THREE.Vector3(-Math.cos(BED), Math.sin(BED), 0); // up the bed, toward the heel
const N = new THREE.Vector3(Math.sin(BED), Math.cos(BED), 0); // bed normal (up / forward)
const IRON_T = 0.024;
const IRON_L = 1.55;
const IRON_W = 0.5;

export function PlaneModel({
	length = 2.45,
	settings,
	exploded = false,
	assembled = [],
	highlight,
	onPartTap,
	depthScale = 1,
	species = "black_cherry",
}: PlaneModelProps) {
	const s = { ...DEFAULT_PLANE, ...settings };
	const L = length;
	const xm = L * 0.12; // mouth position
	const frogShift = s.frog / 100;
	// bottom of the bed, just behind the mouth
	const B0 = new THREE.Vector3(xm - 0.03 - frogShift, SOLE_T + 0.004, 0);
	const depth = (s.depth / 100) * depthScale;
	// cutting edge on the bed line, `depth` below the sole
	// the edge is on the iron's top (flat back) face, IRON_T above the bed line
	const sEdge = -(B0.y + depth + N.y * IRON_T) / U.y;
	const E = B0.clone().addScaledVector(U, sEdge);
	const along = (dist: number, lift: number) =>
		E.clone()
			.addScaledVector(U, dist)
			.addScaledVector(N, lift)
			.toArray() as Vec3;
	const lateral = THREE.MathUtils.degToRad(s.lateral);

	const exp = (id: PlanePart) => exploded && !assembled.includes(id);
	const common = (id: PlanePart) => ({
		id,
		exploded: exp(id),
		highlight: highlight === id,
		onTap: onPartTap,
	});

	// ---------- geometry
	const soleGeo = useGeom(() => {
		const outline = roundRect(L, W, 0.12);
		const mouth: [number, number][] = [
			[xm - 0.05, -0.25],
			[xm + 0.05, -0.25],
			[xm + 0.05, 0.25],
			[xm - 0.05, 0.25],
		];
		const g = extrude(outline, SOLE_T, { holes: [mouth.reverse()] });
		g.rotateX(Math.PI / 2);
		g.translate(0, SOLE_T / 2, 0);
		return g;
	}, [L, xm]);
	const sideGeo = useGeom(() => {
		const h = 0.3;
		const pts: [number, number][] = [
			[-L / 2 + 0.06, 0],
			[L / 2 - 0.06, 0],
			[L / 2 - 0.04, 0.08],
			[xm + 0.45, 0.14],
			[xm + 0.1, h],
			[xm - 0.35, h],
			[-L / 2 + 0.5, 0.14],
			[-L / 2 + 0.04, 0.08],
		];
		return extrude(pts, 0.04, { bevel: 0.008 });
	}, [L, xm]);
	const frogGeo = useGeom(() => {
		const a = [0, 0] as [number, number];
		const top: [number, number] = [U.x * 0.62, U.y * 0.62];
		return extrude(
			[
				a,
				[top[0], top[1]],
				[top[0] - 0.06, top[1] - 0.05],
				[top[0] - 0.06, -0.004],
				[-0.02, -0.004],
			],
			0.44,
			{ bevel: 0.006 },
		);
	}, []);
	const toteGeo = useGeom(() => {
		const outer: [number, number][] = [
			[0.18, 0],
			[0.26, 0.05],
			[0.2, 0.22],
			[0.16, 0.38],
			[0.12, 0.47],
			[0.02, 0.5],
			[-0.06, 0.45],
			[-0.04, 0.36],
			[-0.06, 0.22],
			[-0.16, 0.06],
			[-0.22, 0],
		];
		const hole: [number, number][] = [
			[0.12, 0.08],
			[0.08, 0.3],
			[0.02, 0.36],
			[-0.0, 0.3],
			[0.0, 0.12],
			[-0.06, 0.08],
		];
		return extrude(outer, 0.16, {
			holes: [hole.reverse()],
			bevel: 0.03,
			curve: 8,
		});
	}, []);
	const knobGeo = useGeom(
		() =>
			lathe([
				[0, 0],
				[0.13, 0],
				[0.14, 0.04],
				[0.11, 0.12],
				[0.12, 0.2],
				[0.13, 0.27],
				[0.1, 0.32],
				[0.04, 0.345],
				[0, 0.35],
			]),
		[],
	);
	const ironGeo = useGeom(() => {
		// plate lying on the bed (local −y = away from the bed), bevel down (25°) toward the bed
		const bev = IRON_T / Math.tan(THREE.MathUtils.degToRad(25));
		return extrude(
			[
				[0, -IRON_T],
				[bev, 0],
				[IRON_L, 0],
				[IRON_L, -IRON_T],
			],
			IRON_W,
		);
	}, []);
	const cbGeo = useGeom(() => {
		const t = 0.02;
		return extrude(
			[
				[0, -0.004],
				[0.06, -0.03],
				[1.15, -0.03],
				[1.15, -0.03 - t],
				[0.08, -0.03 - t],
				[0.02, -0.018],
			],
			IRON_W - 0.02,
		);
	}, []);
	const capGeo = useGeom(
		() => extrude(roundRect(0.95, 0.44, 0.1), 0.03, { bevel: 0.008 }),
		[],
	);

	// iron group: lies on the bed, the edge at E; lateral = rotation about the bed normal
	const ironPos = along(0, 0);
	const bench = (x: number, z: number, h = 0.02): Vec3 => [x, h, z];
	const off = (from: Vec3, to: Vec3): Vec3 => [
		to[0] - from[0],
		to[1] - from[1],
		to[2] - from[2],
	];
	const flat = (r: Vec3): Vec3 => [-r[0], -r[1], -r[2]];
	const ironRot: Vec3 = [0, 0, Math.PI - BED];
	const cbPos = along(s.chipbreaker / 100, IRON_T);
	const capPos = along(0.34, IRON_T + 0.05);
	const screwPos = along(0.62, IRON_T + 0.055);
	// brass depth wheel (roulette): behind the frog, under the iron, in front of the tote —
	// high enough to show above the side walls
	const adjPos: Vec3 = [B0.x - 0.7, SOLE_T + 0.3, 0];
	// lateral lever: pivots on the frog, runs up the back of the frog under the iron and ends in a
	// round thumb tab, just below the iron's overhang (local +Y = away from the iron)
	const latPos = B0.clone().addScaledVector(U, 0.5).toArray() as Vec3;
	const toteX = -L / 2 + 0.3;
	const knobX = L / 2 - 0.5;

	return (
		<group>
			<Part {...common("body")} exploded={false}>
				<mesh geometry={soleGeo} castShadow receiveShadow>
					<Mat k="iron" />
				</mesh>
				{[1, -1].map((side) => (
					<mesh
						key={side}
						geometry={sideGeo}
						position={[0, SOLE_T - 0.005, side * (W / 2 - 0.02)]}
						castShadow
					>
						<Mat k="iron" />
					</mesh>
				))}
			</Part>
			<Part
				{...common("frog")}
				position={B0.toArray() as Vec3}
				explodeOffset={off(B0.toArray() as Vec3, bench(-0.6, 1.1, 0.25))}
				explodeRotation={[0, 0.3, 0]}
			>
				<mesh geometry={frogGeo} castShadow>
					<Mat k="iron" />
				</mesh>
			</Part>
			<Part
				{...common("adjuster")}
				position={adjPos}
				rotation={[0, 0, Math.PI / 2 - BED]}
				explodeOffset={off(adjPos, bench(-1.2, 0.9, 0.05))}
				explodeRotation={[Math.PI / 2, 0, -(Math.PI / 2 - BED)]}
			>
				<mesh castShadow>
					<cylinderGeometry args={[0.13, 0.13, 0.09, 32]} />
					<Mat k="brass" />
				</mesh>
				{/* knurled rim */}
				{Array.from({ length: 16 }, (_, i) => {
					const a = (i / 16) * Math.PI * 2;
					return (
						<mesh
							key={i}
							position={[Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13]}
							rotation={[0, -a, 0]}
						>
							<boxGeometry args={[0.014, 0.092, 0.022]} />
							<Mat k="brass" />
						</mesh>
					);
				})}
				{/* threaded stem into the frog */}
				<mesh position={[0, -0.15, 0]}>
					<cylinderGeometry args={[0.02, 0.02, 0.22, 10]} />
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("lateral")}
				position={latPos}
				rotation={[0, 0, Math.PI - BED]}
				explodeOffset={off(latPos, bench(-1.2, 1.3, 0.02))}
				explodeRotation={[0, 0, -(Math.PI - BED)]}
			>
				<mesh position={[0.26, 0.05, 0]} rotation={[0, 0, 0.12]} castShadow>
					<boxGeometry args={[0.52, 0.022, 0.045]} />
					<Mat k="steel" />
				</mesh>
				{/* thumb tab, face to the side so it reads in profile */}
				<mesh
					position={[0.54, 0.12, 0]}
					rotation={[Math.PI / 2, 0, 0]}
					castShadow
				>
					<cylinderGeometry args={[0.075, 0.075, 0.03, 24]} />
					<Mat k="blade" />
				</mesh>
			</Part>
			{/* iron + chipbreaker + cap: skew together with the lateral lever */}
			<group position={ironPos}>
				<group quaternion={new THREE.Quaternion().setFromAxisAngle(N, lateral)}>
					<group position={[-ironPos[0], -ironPos[1], -ironPos[2]]}>
						<Part
							{...common("iron")}
							position={ironPos}
							rotation={ironRot}
							explodeOffset={off(ironPos, bench(0.2, 1.1))}
							explodeRotation={flat(ironRot)}
						>
							<mesh geometry={ironGeo} castShadow>
								<Mat k="blade" />
							</mesh>
						</Part>
						<Part
							{...common("chipbreaker")}
							position={cbPos}
							rotation={ironRot}
							explodeOffset={off(cbPos, bench(0.3, 1.75))}
							explodeRotation={flat(ironRot)}
						>
							<mesh geometry={cbGeo} castShadow>
								<Mat k="steel" />
							</mesh>
						</Part>
						<Part
							{...common("cap_screw")}
							position={screwPos}
							rotation={[0, 0, -BED]}
							explodeOffset={off(screwPos, bench(1.3, 1.0, 0.04))}
							explodeRotation={[0, 0, BED]}
						>
							<mesh castShadow>
								<cylinderGeometry args={[0.07, 0.07, 0.04, 20]} />
								<Mat k="steel" />
							</mesh>
						</Part>
						<Part
							{...common("lever_cap")}
							position={capPos}
							rotation={ironRot}
							explodeOffset={off(capPos, bench(1.4, 1.6))}
							explodeRotation={flat(ironRot)}
						>
							<mesh
								geometry={capGeo}
								position={[0.5, -0.015, 0]}
								rotation={[Math.PI / 2, 0, 0]}
								castShadow
							>
								<Mat k="steel" />
							</mesh>
							<mesh
								position={[0.9, -0.05, 0]}
								rotation={[0, 0, -0.35]}
								castShadow
							>
								<boxGeometry args={[0.18, 0.03, 0.22]} />
								<Mat k="steel" />
							</mesh>
						</Part>
					</group>
				</group>
			</group>
			<Part
				{...common("tote")}
				position={[toteX, SOLE_T, 0]}
				explodeOffset={[0, 0, 0]}
			>
				<mesh geometry={toteGeo} castShadow>
					<WoodMat species={species} axis="y" seed={2} />
				</mesh>
			</Part>
			<Part
				{...common("knob")}
				position={[knobX, SOLE_T, 0]}
				explodeOffset={[0, 0, 0]}
			>
				<mesh geometry={knobGeo} castShadow>
					<WoodMat species={species} axis="y" seed={4} />
				</mesh>
			</Part>
		</group>
	);
}

const T = (en: string, pt: string, fr: string) => ({ en, pt, fr });

/** Part names (Québec shop French). */
export const PLANE_PARTS: {
	id: PlanePart;
	names: { en: string; pt: string; fr: string };
}[] = [
	{ id: "body", names: T("Base and sole", "Corpo e sola", "Base (semelle)") },
	{
		id: "frog",
		names: T("Frog (iron support)", "Suporte do ferro", "Support"),
	},
	{
		id: "adjuster",
		names: T(
			"Depth-adjusting wheel",
			"Roda de regulagem",
			"Roulette (vis d’ajustement)",
		),
	},
	{
		id: "lateral",
		names: T(
			"Lateral adjusting lever",
			"Alavanca lateral",
			"Bras d’ajustement latéral",
		),
	},
	{ id: "iron", names: T("Iron (blade)", "Ferro (lâmina)", "Fer") },
	{ id: "chipbreaker", names: T("Chipbreaker", "Contraferro", "Contre-fer") },
	{
		id: "cap_screw",
		names: T(
			"Chipbreaker screw",
			"Parafuso do contraferro",
			"Vis du contre-fer",
		),
	},
	{
		id: "lever_cap",
		names: T(
			"Lever cap (with cam)",
			"Tampa de pressão",
			"Presseur (et excentrique)",
		),
	},
	{ id: "tote", names: T("Tote (rear handle)", "Punho", "Poignée") },
	{ id: "knob", names: T("Front knob", "Manípulo", "Pommeau") },
];

/** Take-apart order (base first). The chipbreaker is screwed onto the iron before they go on the frog. */
export const PLANE_ASSEMBLY: PlanePart[] = [
	"frog",
	"iron",
	"chipbreaker",
	"cap_screw",
	"lever_cap",
];
