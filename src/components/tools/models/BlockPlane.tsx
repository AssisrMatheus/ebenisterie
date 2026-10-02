/**
 * Block plane (rabot de coupe / rabot à recaler, C4 fig. 2.73-2.74): short one-hand plane, blade bevel UP on
 * a low bed (≈ 12°), no chipbreaker. Parts named as in the school guide: base + semelle, fer, bloc d'arrête
 * (lever cap) with its came (cam), écrou de réglage (rear depth knob), appui-doigt (front knob), plateau
 * excentrique (adjustable mouth plate).
 * Frame (same as Plane.tsx): X = length (toe at +X), Y up, Z = width; the sole's underside is at y = 0.
 * Settings: depth (blade projection, mm), lateral (blade skew, deg), mouth (opening in front of the edge, mm),
 * bevel (deg).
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
} from "../kit";
import {
	deg,
	flatGeo,
	MM,
	type PartInfo,
	part,
	POLISHED,
	SATIN_BRASS,
	useTweaked,
} from "./helpers";

export type BlockPlanePart =
	| "body"
	| "mouth_plate"
	| "knob"
	| "adjuster"
	| "iron"
	| "lever_cap"
	| "cam";

export interface BlockPlaneSettings {
	depth: number;
	lateral: number;
	mouth: number;
	bevel: number;
}

export const DEFAULT_BLOCK_PLANE: BlockPlaneSettings = {
	depth: 0.05,
	lateral: 0,
	mouth: 0.5,
	bevel: 20,
};

export const BLOCK_PLANE_PARTS: PartInfo[] = [
	part("body", "Base (semelle)", "Body (sole)", "Corpo (base)"),
	part(
		"mouth_plate",
		"Plateau excentrique (lumière réglable)",
		"Adjustable mouth plate",
		"Placa da boca ajustável",
	),
	part("knob", "Appui-doigt", "Front knob (finger rest)", "Apoio do dedo"),
	part(
		"adjuster",
		"Écrou de réglage (profondeur)",
		"Depth adjuster",
		"Porca de regulagem",
	),
	part(
		"iron",
		"Fer (biseau en dessus)",
		"Iron (bevel up)",
		"Ferro (bisel para cima)",
	),
	part(
		"lever_cap",
		"Bloc d'arrête (presseur)",
		"Lever cap",
		"Tampa de pressão",
	),
	part("cam", "Came", "Cam lever", "Came (alavanca)"),
];
export const BLOCK_PLANE_ASSEMBLY: BlockPlanePart[] = [
	"body",
	"mouth_plate",
	"knob",
	"adjuster",
	"iron",
	"lever_cap",
];

export interface BlockPlaneModelProps {
	settings?: Partial<BlockPlaneSettings>;
	exploded?: boolean;
	assembled?: string[];
	highlight?: string | null;
	onPartTap?: (id: string) => void;
	/** visual exaggeration of the blade projection (setup close-ups) */
	depthScale?: number;
	/** plane length (dm), 1.6 ≈ 6 ½ in */
	length?: number;
}

const W = 0.5;
const SOLE_T = 0.04;
const BED = deg(12);
const U = new THREE.Vector3(-Math.cos(BED), Math.sin(BED), 0); // up the bed, toward the heel
const N = new THREE.Vector3(Math.sin(BED), Math.cos(BED), 0); // bed normal
const IRON_T = 0.03;
const IRON_L = 0.95;
const IRON_W = 0.35;

export function BlockPlaneModel({
	settings,
	exploded = false,
	assembled = [],
	highlight,
	onPartTap,
	depthScale = 1,
	length = 1.6,
}: BlockPlaneModelProps) {
	const s = { ...DEFAULT_BLOCK_PLANE, ...settings };
	const L = length;
	const xm = L / 2 - 0.5; // back of the mouth (the blade's edge sits here at depth 0)
	const depth = s.depth * MM * depthScale;
	// edge on the iron's underside (bevel up), `depth` below the sole
	const E = new THREE.Vector3(xm, 0, 0).addScaledVector(U, -depth / U.y);
	const along = (a: number, b: number) =>
		E.clone().addScaledVector(U, a).addScaledVector(N, b).toArray() as Vec3;
	const lateral = deg(s.lateral);
	const xPlate = xm + 0.012 + s.mouth * MM; // rear edge of the mouth plate
	const exp = (id: BlockPlanePart) => exploded && !assembled.includes(id);
	const common = (id: BlockPlanePart) => ({
		id,
		exploded: exp(id),
		highlight: highlight === id,
		onTap: onPartTap,
	});
	const ironRef = useTweaked(POLISHED);
	const knobRef = useTweaked(SATIN_BRASS);
	const adjRef = useTweaked(SATIN_BRASS);

	// ---------- geometry
	const soleGeo = useGeom(() => {
		const outline = roundRect(L, W, 0.1);
		const hole: [number, number][] = [
			[xm - 0.03, -0.2],
			[xm + 0.42, -0.2],
			[xm + 0.42, 0.2],
			[xm - 0.03, 0.2],
		];
		return flatGeo(outline, SOLE_T, 0, { holes: [hole] });
	}, [L, xm]);
	const sideGeo = useGeom(() => {
		const pts: [number, number][] = [
			[-L / 2 + 0.05, 0],
			[L / 2 - 0.05, 0],
			[L / 2 - 0.02, 0.09],
			[L / 2 - 0.18, 0.13],
			[xm + 0.3, 0.15],
			[xm + 0.2, 0.2],
			[xm + 0.05, 0.22],
			[xm - 0.5, 0.22],
			[-L / 2 + 0.2, 0.17],
			[-L / 2 + 0.03, 0.1],
		];
		return extrude(pts, 0.035, { bevel: 0.008 });
	}, [L, xm]);
	const bedGeo = useGeom(() => {
		// wedge under the iron, rising at 12° from the mouth to the heel
		const b0 = [xm - 0.04, SOLE_T] as [number, number];
		const b1 = [xm - 0.04 + U.x * 0.9, SOLE_T + (0.9 * U.y + 0.0)] as [
			number,
			number,
		];
		return extrude([b0, [b1[0], b1[1] + 0.005], [b1[0], SOLE_T]], W - 0.1);
	}, [xm]);
	const ironGeo = useGeom(() => {
		// lying on the bed; local −y = away from the bed; bevel on the upper face at the edge (bevel up)
		const bev = IRON_T / Math.tan(deg(s.bevel));
		return extrude(
			[
				[0, 0],
				[IRON_L, 0],
				[IRON_L, -IRON_T],
				[bev, -IRON_T],
			],
			IRON_W,
		);
	}, [s.bevel]);
	const capGeo = useGeom(() => {
		const g = extrude(roundRect(0.62, W - 0.12, 0.14), 0.035, { bevel: 0.01 });
		g.rotateX(Math.PI / 2);
		return g;
	}, []);
	const knobGeo = useGeom(
		() =>
			lathe([
				[0, 0],
				[0.075, 0],
				[0.085, 0.02],
				[0.085, 0.07],
				[0.07, 0.1],
				[0.035, 0.12],
				[0, 0.122],
			]),
		[],
	);
	const ironRot: Vec3 = [0, 0, Math.PI - BED];
	const flat = (r: Vec3): Vec3 => [-r[0], -r[1], -r[2]];
	const off = (from: Vec3, to: Vec3): Vec3 => [
		to[0] - from[0],
		to[1] - from[1],
		to[2] - from[2],
	];
	const ironPos = along(0, 0);
	const capPos = along(0.28, IRON_T);
	const camPos = along(0.62, IRON_T + 0.035);
	const adjPos = along(IRON_L + 0.1, 0.03);
	const knobPos: Vec3 = [xm + 0.28, SOLE_T, 0];
	const adjTurn = (s.depth / 0.5) * Math.PI * 2; // 0.5 mm per turn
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
						position={[0, SOLE_T - 0.005, side * (W / 2 - 0.018)]}
						castShadow
					>
						<Mat k="iron" />
					</mesh>
				))}
				<mesh geometry={bedGeo}>
					<Mat k="iron" />
				</mesh>
				{/* lever-cap cross pin */}
				<mesh
					position={along(0.45, IRON_T + 0.057)}
					rotation={[Math.PI / 2, 0, 0]}
				>
					<cylinderGeometry args={[0.02, 0.02, W - 0.02, 10]} />
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("mouth_plate")}
				position={[xPlate, 0, 0]}
				explodeOffset={off([xPlate, 0, 0], [-0.9, 0, 1.0])}
			>
				<mesh position={[0.2, SOLE_T / 2, 0]} castShadow receiveShadow>
					<boxGeometry args={[0.4, SOLE_T, 0.4]} />
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("knob")}
				position={knobPos}
				explodeOffset={off(knobPos, [-0.3, 0, 1.05])}
				delay={60}
			>
				<mesh ref={knobRef} geometry={knobGeo} castShadow>
					<Mat k="brass" />
				</mesh>
			</Part>
			<Part
				{...common("adjuster")}
				position={adjPos}
				rotation={[0, 0, Math.PI / 2 - BED]}
				explodeOffset={off(adjPos, [0.2, 0.09, 1.6])}
				explodeRotation={[Math.PI / 2, 0, -(Math.PI / 2 - BED)]}
				delay={90}
			>
				<group rotation={[0, adjTurn, 0]}>
					<mesh ref={adjRef} castShadow>
						<cylinderGeometry args={[0.09, 0.09, 0.08, 20]} />
						<Mat k="brass" />
					</mesh>
					<mesh position={[0, -0.12, 0]}>
						<cylinderGeometry args={[0.018, 0.018, 0.2, 8]} />
						<Mat k="steel" />
					</mesh>
				</group>
			</Part>
			{/* iron + lever cap + cam skew together (lateral) about the bed normal at the edge */}
			<group position={ironPos}>
				<group quaternion={new THREE.Quaternion().setFromAxisAngle(N, lateral)}>
					<group position={[-ironPos[0], -ironPos[1], -ironPos[2]]}>
						<Part
							{...common("iron")}
							position={ironPos}
							rotation={ironRot}
							explodeOffset={off(ironPos, [0.3, IRON_T, 1.05])}
							explodeRotation={flat(ironRot)}
							delay={120}
						>
							<mesh ref={ironRef} geometry={ironGeo} castShadow>
								<Mat k="blade" />
							</mesh>
						</Part>
						<Part
							{...common("lever_cap")}
							position={capPos}
							rotation={ironRot}
							explodeOffset={off(capPos, [1.4, 0.035, 1.1])}
							explodeRotation={flat(ironRot)}
							delay={30}
						>
							<mesh geometry={capGeo} position={[0.31, -0.0175, 0]} castShadow>
								<Mat k="steel" />
							</mesh>
						</Part>
						<Part
							id="cam"
							exploded={exp("lever_cap")}
							highlight={highlight === "cam"}
							onTap={onPartTap}
							position={camPos}
							rotation={ironRot}
							explodeOffset={off(camPos, [1.4 + 0.34 * 1, 0.035 + 0.05, 1.1])}
							explodeRotation={flat(ironRot)}
							delay={30}
						>
							<mesh position={[0, -0.02, 0]} rotation={[0, 0, 0.5]} castShadow>
								<boxGeometry args={[0.2, 0.035, 0.14]} />
								<Mat k="black" />
							</mesh>
						</Part>
					</group>
				</group>
			</group>
		</group>
	);
}
