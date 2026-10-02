/**
 * More clamps (« serres », C4 2.5 « Outils de serrage »). Frame: bar / screw along X. The C clamp lies flat (clamp
 * plane = XZ, jaws toward −Z); the quick clamp lies flat too but is turned half a turn so its jaws and grip face the
 * viewer (+Z); the parallel and pipe clamps stand on their jaws (clamp plane = XY, jaws down).
 *  - CClampModel « serre en C »: cast C frame, screw with swivel pad, sliding T-bar. `opening` (mm, 0..100).
 *  - ParallelClampModel « serre à mâchoires parallèles »: steel bar, fixed jaw, sliding jaw, large plastic jaw
 *    faces, screw + big handle. Stands upright. `opening` (mm).
 *  - QuickClampModel « serre à action rapide »: one-hand clamp: pistol body with trigger and release lever, bar
 *    sliding through it, reversible end jaw. `opening` (mm), `squeeze` / `release` (0..1).
 *  - PipeClampModel « serre à tuyau »: black iron pipe (3/4 po), red head threaded on the pipe end (screw + crank),
 *    red sliding tail stop with clutch plates. `opening` (mm), `length` (pipe, mm). Designed flat, then stood up
 *    with restFrame (jaws down).
 */
import * as THREE from "three";
import {
	extrude,
	Mat,
	Part,
	roundRect,
	useGeom,
	type Vec3,
	WoodMat,
} from "../kit";
import { useScrewGeo } from "./Clamp";
import {
	flatGeo,
	latheX,
	MM,
	type PartInfo,
	part,
	partProps,
	restFrame,
	ringX,
	SATIN,
	type ToolProps,
	useTweaked,
} from "./helpers";

type P2 = [number, number];

/** Arc points (x, z) around (cx, cz) from angle a0 to a1. */
export const arcPts = (
	cx: number,
	cz: number,
	r: number,
	a0: number,
	a1: number,
	n = 8,
): P2[] =>
	Array.from({ length: n + 1 }, (_, i) => {
		const a = a0 + ((a1 - a0) * i) / n;
		return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
	});

/** Cylinder along X from x0 to x1. */
export function rodX(r: number, x0: number, x1: number, seg = 16) {
	const g = new THREE.CylinderGeometry(r, r, x1 - x0, seg);
	g.rotateZ(Math.PI / 2);
	g.translate((x0 + x1) / 2, 0, 0);
	return g;
}

/** Cylinder along Z from z0 to z1. */
export function rodZ(r: number, z0: number, z1: number, seg = 16) {
	const g = new THREE.CylinderGeometry(r, r, z1 - z0, seg);
	g.rotateX(Math.PI / 2);
	g.translate(0, 0, (z0 + z1) / 2);
	return g;
}

const PI = Math.PI;
const clamp = THREE.MathUtils.clamp;

// ---------------------------------------------------------------------------
// Serre en C
// ---------------------------------------------------------------------------

export interface CClampModelProps extends ToolProps {
	/** distance between the swivel pad and the anvil (mm, 0..100) */
	opening?: number;
}

export const C_CLAMP_PARTS: PartInfo[] = [
	part(
		"cadre",
		"Cadre en C (métal arqué)",
		"C frame (cast iron)",
		"Armação em C (ferro fundido)",
	),
	part(
		"vis",
		"Tige filetée (vis de serrage)",
		"Threaded screw (spindle)",
		"Fuso roscado",
	),
	part("patin", "Patin pivotant", "Swivel pad", "Sapata giratória"),
	part(
		"poignee",
		"Poignée en T (petite barre)",
		"Sliding T-bar handle",
		"Manípulo em T (barra deslizante)",
	),
];
export const C_CLAMP_ASSEMBLY = ["cadre", "vis", "patin", "poignee"];

export function CClampModel(props: CClampModelProps) {
	const opening = clamp(props.opening ?? 60, 0, 100);
	const common = partProps(props);
	const T = 0.26; // frame thickness (y)
	const yc = T / 2;
	const xA = 0.55; // anvil face
	const outerPath = (w: number): P2[] => [
		[0.76 - w, 0.02],
		...arcPts(0.42, -0.47, 0.34 - w, 0, -PI / 2),
		...arcPts(-0.46, -0.47, 0.34 - w, -PI / 2, -PI),
		[-0.8 + w, 0.02],
	];
	const innerPath = (w: number): P2[] => [
		[-0.58 - w, -0.2],
		...arcPts(-0.4, -0.43, 0.18 + w, PI, (3 * PI) / 2),
		...arcPts(0.34, -0.43, 0.18 + w, (3 * PI) / 2, 2 * PI),
		[0.52 + w, -0.2],
	];
	// I-section: thin web + full-thickness rims and ends
	const frameGeo = useGeom(() => {
		const RW = 0.075;
		const o = flatGeo(
			[...outerPath(0), ...outerPath(RW).reverse()],
			T,
			-T / 2,
			{
				bevel: 0.025,
			},
		);
		const i = flatGeo(
			[...innerPath(0), ...innerPath(RW).reverse()],
			T,
			-T / 2,
			{
				bevel: 0.025,
			},
		);
		const anvil = flatGeo(
			[
				[xA + 0.02, 0.14],
				[0.66, 0.16],
				[0.74, 0.1],
				[0.76, 0.02],
				[0.76, -0.28],
				[0.52, -0.28],
				[0.52, -0.22],
				[xA + 0.02, -0.14],
			],
			T,
			-T / 2,
			{ bevel: 0.025 },
		);
		const boss = flatGeo(
			[
				[-0.8, -0.28],
				[-0.8, 0.08],
				[-0.74, 0.16],
				[-0.58, 0.16],
				[-0.58, -0.28],
			],
			T,
			-T / 2,
			{ bevel: 0.025 },
		);
		return mergeAll([o, i, anvil, boss]);
	}, []);
	const webGeo = useGeom(
		() => flatGeo([...outerPath(0.03), ...innerPath(0.03)], 0.1, -0.05),
		[],
	);
	const bossGeo = useGeom(
		() =>
			latheX(
				[
					[0, -0.84],
					[0.11, -0.84],
					[0.13, -0.82],
					[0.13, -0.58],
					[0.1, -0.56],
					[0, -0.56],
				],
				24,
			),
		[],
	);
	const anvilGeo = useGeom(
		() =>
			latheX(
				[
					[0, xA],
					[0.11, xA],
					[0.125, xA + 0.015],
					[0.13, xA + 0.08],
					[0, xA + 0.08],
				],
				24,
			),
		[],
	);
	const SL = 1.5;
	const R = 0.065;
	const { rod, thread } = useScrewGeo(SL, R, 0.04);
	const hubGeo = useGeom(() => rodX(0.085, -SL, -SL + 0.14, 18), []);
	const padGeo = useGeom(
		() =>
			latheX(
				[
					[0, -0.1],
					[0.05, -0.1],
					[0.05, -0.065],
					[0.1, -0.06],
					[0.11, -0.045],
					[0.11, -0.01],
					[0.1, 0],
					[0, 0],
				],
				24,
			),
		[],
	);
	const xPad = xA - opening * MM; // pad face
	const xScrew = xPad - 0.09; // screw front end
	const turn = ((opening * MM) / 0.04) * PI * 2;
	const screwPos: Vec3 = [xScrew, yc, 0];
	const padPos: Vec3 = [xPad, yc, 0];
	const barPos: Vec3 = [xScrew - SL + 0.07, yc, 0.18];
	const frameRef = useTweaked({
		color: "#4b5059",
		metalness: 0.45,
		roughness: 0.5,
	});
	return (
		<group position={[0.1, 0, 0.2]}>
			<Part {...common("cadre", true)} position={[0, yc, 0]}>
				<mesh ref={frameRef} geometry={frameGeo} castShadow receiveShadow>
					<Mat k="iron" />
				</mesh>
				<mesh geometry={webGeo} castShadow>
					<Mat k="iron" />
				</mesh>
				<mesh geometry={bossGeo} castShadow>
					<Mat k="iron" />
				</mesh>
				<mesh geometry={anvilGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("vis")}
				position={screwPos}
				rotation={[turn, 0, 0]}
				explodeOffset={[0.9 - xScrew, R - yc, 0.75]}
				explodeRotation={[-turn, 0, 0]}
				delay={60}
			>
				<mesh geometry={rod} castShadow>
					<Mat k="steel" />
				</mesh>
				<mesh geometry={thread} castShadow>
					<Mat k="steel" />
				</mesh>
				<mesh geometry={hubGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("patin")}
				position={padPos}
				explodeOffset={[1.35 - xPad, -yc, 0.1]}
				explodeRotation={[0, 0, -PI / 2]}
				delay={120}
			>
				<mesh geometry={padGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("poignee")}
				position={barPos}
				rotation={[PI / 2, 0, 0]}
				explodeOffset={[0.3 - barPos[0], 0.045 - yc, 1.1 - barPos[2]]}
				explodeRotation={[0, 0, PI / 2]}
				delay={180}
			>
				<mesh castShadow>
					<cylinderGeometry args={[0.03, 0.03, 1.0, 12]} />
					<Mat k="steel" />
				</mesh>
				{[1, -1].map((s) => (
					<mesh key={s} position={[0, s * 0.5, 0]} castShadow>
						<sphereGeometry args={[0.045, 12, 8]} />
						<Mat k="steel" />
					</mesh>
				))}
			</Part>
		</group>
	);
}

// ---------------------------------------------------------------------------
// Serre à mâchoires parallèles (stands on its jaws, clamp plane = XY)
// ---------------------------------------------------------------------------

export interface ParallelClampModelProps extends ToolProps {
	/** distance between the jaw faces (mm, 0..560) */
	opening?: number;
}

export const PARALLEL_CLAMP_PARTS: PartInfo[] = [
	part("barre", "Barre d'acier", "Steel bar", "Barra de aço"),
	part("machoire_fixe", "Mâchoire fixe", "Fixed jaw", "Mandíbula fixa"),
	part(
		"mors_fixe",
		"Face de la mâchoire fixe (plastique)",
		"Fixed jaw face (plastic)",
		"Face da mandíbula fixa (plástico)",
	),
	part(
		"machoire_mobile",
		"Mâchoire mobile (coulissante)",
		"Sliding jaw",
		"Mandíbula móvel (deslizante)",
	),
	part("vis", "Vis de serrage", "Screw (spindle)", "Fuso (parafuso)"),
	part(
		"mors_mobile",
		"Plaque de pression (face mobile)",
		"Pressure plate (moving face)",
		"Placa de pressão (face móvel)",
	),
	part("poignee", "Poignée", "Handle", "Punho"),
	part("embout", "Butée de bout de barre", "Bar end stop", "Batente da barra"),
];
export const PARALLEL_CLAMP_ASSEMBLY = [
	"barre",
	"mors_fixe",
	"machoire_mobile",
	"vis",
	"mors_mobile",
	"poignee",
	"embout",
];

const ORANGE_RED = { color: "#e0522a", metalness: 0.05, roughness: 0.45 };

export function ParallelClampModel(props: ParallelClampModelProps) {
	const opening = clamp(props.opening ?? 250, 0, 560);
	const common = partProps(props);
	const x0 = -3.2; // free end of the bar
	const x1 = 3.05; // fixed-jaw end
	const yB0 = 1.05; // bar bottom
	const BH = 0.32;
	const BT = 0.12;
	const yS = 0.55; // screw line
	const FW = 0.46; // jaw face width (z)
	const FT = 0.08; // face plate thickness (x)
	const FH = 1.0; // face height
	const xF = 2.52; // fixed face
	const xM = xF - opening * MM; // moving face
	const e = 0.08; // screw showing between the jaw and the pressure plate
	const xJ = xM - FT - e; // sliding jaw front
	const barRef = useTweaked(SATIN);
	// red-orange plastic jaws (C4 fig. 2.108)
	const fixedRef = useTweaked(ORANGE_RED);
	const mobileRef = useTweaked(ORANGE_RED);
	const barGeo = useGeom(() => {
		const g = extrude(
			roundRect(x1 - x0, BH, 0.02, (x0 + x1) / 2, yB0 + BH / 2),
			BT,
		);
		return g;
	}, []);
	const fixedGeo = useGeom(
		() =>
			extrude(
				[
					[2.6, 0.03],
					[2.96, 0.03],
					[3.1, 0.2],
					[3.1, 1.44],
					[3.02, 1.54],
					[2.66, 1.54],
					[2.58, 1.44],
					[2.58, 1.02],
					[2.6, 0.98],
				],
				0.3,
				{ bevel: 0.03 },
			),
		[],
	);
	const mobileGeo = useGeom(
		() =>
			extrude(
				[
					[0, 0.03],
					[0, 1.0],
					[0.02, 1.02],
					[0.02, 1.44],
					[-0.06, 1.54],
					[-0.46, 1.54],
					[-0.56, 1.44],
					[-0.56, yS + 0.2],
					[-0.62, yS + 0.17],
					[-0.62, yS - 0.17],
					[-0.5, 0.2],
					[-0.38, 0.03],
				],
				0.3,
				{ bevel: 0.03 },
			),
		[],
	);
	const faceGeo = useGeom(() => {
		const g = extrude(roundRect(FW, FH, 0.05), FT, { bevel: 0.012 });
		g.rotateY(PI / 2);
		return g;
	}, []);
	const SL = 1.05;
	const { rod, thread } = useScrewGeo(SL, 0.07, 0.05);
	const handleGeo = useGeom(
		() =>
			latheX(
				[
					[0, 0],
					[0.11, 0],
					[0.13, -0.05],
					[0.12, -0.15],
					[0.16, -0.35],
					[0.2, -0.65],
					[0.2, -0.9],
					[0.17, -1.05],
					[0.1, -1.12],
					[0, -1.13],
				],
				28,
			),
		[],
	);
	const ringGeo = useGeom(() => ringX(0.135, 0.1, 0.1, 28), []);
	const turn = ((opening * MM) / 0.05) * PI * 2;
	const jawPos: Vec3 = [xJ, 0, 0];
	const plateC: Vec3 = [xM - FT / 2, FH / 2, 0];
	const screwPos: Vec3 = [xM - FT, yS, 0];
	const handlePos: Vec3 = [xJ - 0.62, yS, 0];
	const fixedFaceC: Vec3 = [xF + FT / 2, FH / 2, 0];
	const zRow = 1.4;
	return (
		<group>
			<Part {...common("barre", true)}>
				<mesh ref={barRef} geometry={barGeo} castShadow receiveShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part {...common("machoire_fixe", true)}>
				<mesh ref={fixedRef} geometry={fixedGeo} castShadow>
					<Mat k="red" />
				</mesh>
			</Part>
			<Part
				{...common("mors_fixe")}
				position={fixedFaceC}
				explodeOffset={[
					1.9 - fixedFaceC[0],
					FT / 2 - fixedFaceC[1],
					zRow + 0.4,
				]}
				explodeRotation={[0, 0, PI / 2]}
			>
				<mesh geometry={faceGeo} castShadow>
					<Mat k="black" />
				</mesh>
			</Part>
			<Part
				{...common("machoire_mobile")}
				position={jawPos}
				explodeOffset={[-0.9 - xJ, 0, zRow]}
				delay={40}
			>
				<mesh ref={mobileRef} geometry={mobileGeo} castShadow>
					<Mat k="red" />
				</mesh>
			</Part>
			<Part
				{...common("vis")}
				position={screwPos}
				rotation={[turn, 0, 0]}
				explodeOffset={[0.5 - screwPos[0], 0.07 - yS, zRow + 0.9]}
				explodeRotation={[-turn, 0, 0]}
				delay={80}
			>
				<mesh geometry={rod} castShadow>
					<Mat k="steel" />
				</mesh>
				<mesh geometry={thread} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("mors_mobile")}
				position={plateC}
				explodeOffset={[0.9 - plateC[0], FT / 2 - plateC[1], zRow - 0.1]}
				explodeRotation={[0, 0, PI / 2]}
				delay={120}
			>
				<mesh geometry={faceGeo} castShadow>
					<Mat k="black" />
				</mesh>
			</Part>
			<Part
				{...common("poignee")}
				position={handlePos}
				explodeOffset={[-1.9 - handlePos[0], 0.2 - yS, zRow + 0.9]}
				delay={160}
			>
				<mesh geometry={handleGeo} castShadow>
					<Mat k="black" />
				</mesh>
				<mesh geometry={ringGeo} position={[-0.3, 0, 0]}>
					<Mat k="red" />
				</mesh>
			</Part>
			<Part
				{...common("embout")}
				position={[x0, yB0 + BH / 2, 0]}
				explodeOffset={[-2.4 - x0, 0.05 - yB0 - BH / 2, zRow - 0.1]}
				explodeRotation={[0, 0, PI / 2]}
				delay={10}
			>
				<mesh position={[-0.02, 0, 0]} castShadow>
					<boxGeometry args={[0.1, BH + 0.06, BT + 0.06]} />
					<Mat k="black" />
				</mesh>
			</Part>
		</group>
	);
}

// ---------------------------------------------------------------------------
// Serre à action rapide (one-hand bar clamp)
// ---------------------------------------------------------------------------

export interface QuickClampModelProps extends ToolProps {
	/** distance between the pads (mm, 0..350) */
	opening?: number;
	/** trigger squeezed (0..1) */
	squeeze?: number;
	/** release lever pressed (0..1) */
	release?: number;
}

export const QUICK_CLAMP_PARTS: PartInfo[] = [
	part(
		"corps",
		"Corps (poignée pistolet)",
		"Body (pistol grip)",
		"Corpo (punho de pistola)",
	),
	part(
		"machoire_fixe",
		"Mâchoire fixe (du corps)",
		"Fixed jaw (on the body)",
		"Mandíbula fixa (do corpo)",
	),
	part("gachette", "Gâchette", "Trigger", "Gatilho"),
	part(
		"levier",
		"Levier de dégagement",
		"Release lever",
		"Alavanca de liberação",
	),
	part("barre", "Barre coulissante", "Sliding bar", "Barra deslizante"),
	part(
		"machoire_bout",
		"Mâchoire de bout (réversible)",
		"End jaw (reversible)",
		"Mandíbula da ponta (reversível)",
	),
	part(
		"patin_fixe",
		"Patin souple (mâchoire fixe)",
		"Soft pad (fixed jaw)",
		"Sapata macia (mandíbula fixa)",
	),
	part(
		"patin_bout",
		"Patin souple (mâchoire de bout)",
		"Soft pad (end jaw)",
		"Sapata macia (mandíbula da ponta)",
	),
];
export const QUICK_CLAMP_ASSEMBLY = [
	"corps",
	"gachette",
	"levier",
	"barre",
	"machoire_bout",
	"patin_fixe",
	"patin_bout",
];

const YELLOW = { color: "#f0b21c", metalness: 0.05, roughness: 0.5 };

export function QuickClampModel(props: QuickClampModelProps) {
	const opening = clamp(props.opening ?? 200, 0, 350);
	const squeeze = clamp(props.squeeze ?? 0, 0, 1);
	const release = clamp(props.release ?? 0, 0, 1);
	const common = partProps(props);
	const T = 0.34; // body thickness (y)
	const yc = T / 2;
	const BL = 4.6; // bar length
	const xPF = 0.5; // fixed pad face
	const xPE = xPF - opening * MM; // end pad face
	const xB = xPE - 0.05 - 0.25; // bar end (behind the end jaw)
	const PZ0 = -0.86;
	const PZ1 = -0.3;
	const bodyRef = useTweaked<THREE.Mesh>(YELLOW);
	const fixedRef = useTweaked<THREE.Mesh>(YELLOW);
	const endRef = useTweaked<THREE.Mesh>(YELLOW);
	const barRef = useTweaked(SATIN);
	const bodyGeo = useGeom(
		() =>
			flatGeo(
				[
					[0.8, 0.16],
					[1.38, 0.16],
					[1.46, 0.08],
					[1.46, -0.2],
					[1.1, -0.28],
					[0.8, -0.24],
				],
				T - 0.04,
				-(T - 0.04) / 2,
				{ bevel: 0.03 },
			),
		[],
	);
	const gripGeo = useGeom(
		() =>
			flatGeo(
				[
					[1.1, -0.24],
					[1.46, -0.18],
					[1.56, -0.5],
					[1.64, -1.36],
					[1.58, -1.46],
					[1.32, -1.46],
					[1.26, -1.38],
					[1.16, -0.5],
				],
				T,
				-T / 2,
				{ bevel: 0.04 },
			),
		[],
	);
	const fixedGeo = useGeom(
		() =>
			flatGeo(
				[
					[0.55, 0.16],
					[0.82, 0.16],
					[0.82, -0.25],
					[0.76, -0.76],
					[0.68, PZ0],
					[0.55, PZ0],
				],
				T - 0.06,
				-(T - 0.06) / 2,
				{ bevel: 0.025 },
			),
		[],
	);
	const endGeo = useGeom(
		() =>
			flatGeo(
				[
					[-0.25, 0.16],
					[0, 0.16],
					[0, PZ0],
					[-0.13, PZ0],
					[-0.21, -0.76],
					[-0.25, -0.25],
				],
				T - 0.06,
				-(T - 0.06) / 2,
				{ bevel: 0.025 },
			),
		[],
	);
	const padGeo = useGeom(() => {
		const g = extrude(roundRect(PZ1 - PZ0, T, 0.04), 0.05, { bevel: 0.01 });
		g.rotateY(PI / 2); // thin along x, wide along z, T tall in y
		return g;
	}, []);
	const barGeo = useGeom(() => {
		const g = new THREE.BoxGeometry(BL, 0.06, 0.19);
		g.translate(BL / 2, 0, 0);
		return g;
	}, []);
	const trigGeo = useGeom(
		() =>
			flatGeo(
				[
					[-0.06, 0.02],
					[0.06, 0.02],
					[0.1, -0.3],
					[0.13, -0.68],
					[0.09, -0.84],
					[0.01, -0.86],
					[-0.02, -0.72],
					[-0.05, -0.36],
				],
				0.16,
				-0.08,
				{ bevel: 0.02 },
			),
		[],
	);
	const leverGeo = useGeom(
		() =>
			flatGeo(
				[
					[-0.05, -0.02],
					[0.05, -0.02],
					[0.12, 0.28],
					[0.1, 0.36],
					[0.03, 0.36],
					[-0.04, 0.08],
				],
				0.14,
				-0.07,
				{ bevel: 0.015 },
			),
		[],
	);
	const trigPivot: Vec3 = [0.93, yc, -0.2];
	const leverPivot: Vec3 = [1.4, yc, 0.1];
	// turned half a turn so the jaws and the grip face the viewer: exploded spots use −z (= toward the viewer)
	const zRow = -1.0;
	return (
		<group position={[0.4, 0, -0.3]} rotation={[0, PI, 0]}>
			<Part {...common("corps", true)} position={[0, yc, 0]}>
				<mesh ref={bodyRef} geometry={bodyGeo} castShadow receiveShadow>
					<Mat k="red" />
				</mesh>
				<mesh geometry={gripGeo} castShadow>
					<Mat k="black" />
				</mesh>
			</Part>
			<Part {...common("machoire_fixe", true)} position={[0, yc, 0]}>
				<mesh ref={fixedRef} geometry={fixedGeo} castShadow>
					<Mat k="red" />
				</mesh>
			</Part>
			<Part
				{...common("gachette")}
				position={trigPivot}
				rotation={[0, -squeeze * 0.28, 0]}
				explodeOffset={[
					2.5 - trigPivot[0],
					0.08 - yc,
					zRow - 1.25 - trigPivot[2],
				]}
				explodeRotation={[0, squeeze * 0.28, 0]}
				delay={40}
			>
				<mesh geometry={trigGeo} castShadow>
					<Mat k="black" />
				</mesh>
			</Part>
			<Part
				{...common("levier")}
				position={leverPivot}
				rotation={[0, release * 0.35, 0]}
				explodeOffset={[
					2.0 - leverPivot[0],
					0.07 - yc,
					zRow - 0.55 - leverPivot[2],
				]}
				explodeRotation={[0, -release * 0.35, 0]}
				delay={80}
			>
				<mesh geometry={leverGeo} castShadow>
					<Mat k="black" />
				</mesh>
			</Part>
			<Part
				{...common("barre")}
				position={[xB, yc, 0]}
				explodeOffset={[-1.4 - xB, 0.03 - yc, zRow]}
				delay={120}
			>
				<mesh ref={barRef} geometry={barGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("machoire_bout")}
				position={[xPE - 0.05, yc, 0]}
				explodeOffset={[-1.8 - xPE, -0.03, zRow - 0.9]}
				delay={160}
			>
				<mesh ref={endRef} geometry={endGeo} castShadow>
					<Mat k="red" />
				</mesh>
				<mesh position={[-0.12, (T - 0.06) / 2, 0]}>
					<cylinderGeometry args={[0.04, 0.04, 0.03, 14]} />
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("patin_fixe")}
				position={[xPF + 0.025, yc, (PZ0 + PZ1) / 2]}
				explodeOffset={[1.2 - xPF, 0.025 - yc, zRow - 0.9 - (PZ0 + PZ1) / 2]}
				explodeRotation={[0, 0, PI / 2]}
				delay={200}
			>
				<mesh geometry={padGeo} castShadow>
					<Mat k="rubber" />
				</mesh>
			</Part>
			<Part
				{...common("patin_bout")}
				position={[xPE - 0.025, yc, (PZ0 + PZ1) / 2]}
				explodeOffset={[1.7 - xPE, 0.025 - yc, zRow - 0.9 - (PZ0 + PZ1) / 2]}
				explodeRotation={[0, 0, PI / 2]}
				delay={220}
			>
				<mesh geometry={padGeo} castShadow>
					<Mat k="rubber" />
				</mesh>
			</Part>
		</group>
	);
}

// ---------------------------------------------------------------------------
// Serre à tuyau
// ---------------------------------------------------------------------------

export interface PipeClampModelProps extends ToolProps {
	/** distance between the pad and the tail stop (mm) */
	opening?: number;
	/** pipe length (mm, 400..1500) */
	length?: number;
}

export const PIPE_CLAMP_PARTS: PartInfo[] = [
	part(
		"tuyau",
		"Tuyau de fer noir (3/4 po)",
		"Black iron pipe (3/4 in)",
		"Tubo de ferro preto (3/4 pol)",
	),
	part(
		"tete",
		"Tête fixe (mâchoire à vis)",
		"Fixed head (screw jaw)",
		"Cabeça fixa (mandíbula do fuso)",
	),
	part("vis", "Vis de serrage", "Screw (spindle)", "Fuso (parafuso)"),
	part("patin", "Patin", "Pad", "Sapata"),
	part("manivelle", "Manivelle (poignée)", "Crank handle", "Manivela"),
	part(
		"sabot",
		"Sabot coulissant (mâchoire mobile)",
		"Sliding tail stop",
		"Sapata deslizante (mandíbula móvel)",
	),
	part(
		"embrayage",
		"Plaques d'embrayage (frein)",
		"Clutch plates",
		"Placas de embreagem (trava)",
	),
];
export const PIPE_CLAMP_ASSEMBLY = [
	"tuyau",
	"vis",
	"patin",
	"manivelle",
	"sabot",
	"embrayage",
];

export function PipeClampModel(props: PipeClampModelProps) {
	const { species = "american_beech" } = props;
	const L = clamp(props.length ?? 700, 400, 1500) * MM;
	const common = partProps(props);
	const T = 0.36; // casting thickness (y)
	const yc = T / 2;
	const PR = 0.134; // 3/4 in pipe (26.7 mm OD)
	const zs = -0.55; // screw line
	const xp1 = L / 2; // pipe end (threaded, in the head)
	const xp0 = -L / 2;
	const xH = xp1 - 0.45; // head face (−X side of the casting)
	const e = 0.25; // screw run-out
	const xPad = xH - e; // pad face
	const maxOpen = xPad - (xp0 + 0.75);
	const opening = clamp((props.opening ?? 400) * MM, 0, maxOpen);
	const xT = xPad - opening; // tail-stop face
	const pipeRef = useTweaked({
		color: "#2b2c30",
		metalness: 0.55,
		roughness: 0.5,
	});
	const pipeGeo = useGeom(
		() =>
			latheX(
				[
					[0.1, xp0],
					[PR - 0.004, xp0],
					[PR, xp0 + 0.004],
					[PR, xp1 - 0.004],
					[PR - 0.004, xp1],
					[0.1, xp1],
					[0.1, xp0],
				],
				28,
			),
		[xp0, xp1],
	);
	const threadGeo = useGeom(() => {
		const parts: THREE.BufferGeometry[] = [];
		for (let i = 0; i < 7; i++) {
			const r = ringX(PR + 0.006, PR - 0.01, 0.01, 24);
			r.translate(xH - 0.13 + i * 0.018, 0, 0);
			parts.push(r);
		}
		return mergeAll(parts);
	}, [xH]);
	const headGeo = useGeom(
		() =>
			flatGeo(
				[
					[xH, 0.15],
					[xp1 + 0.02, 0.15],
					[xp1 + 0.02, -0.12],
					[xH + 0.36, zs + 0.08],
					[xH + 0.36, zs - 0.18],
					[xH, zs - 0.18],
					[xH, zs + 0.14],
					[xH + 0.06, -0.2],
				],
				T - 0.1,
				-(T - 0.1) / 2,
				{ bevel: 0.03 },
			),
		[xH, xp1],
	);
	const headHubGeo = useGeom(
		() =>
			latheX(
				[
					[0, xH],
					[0.17, xH],
					[0.19, xH + 0.02],
					[0.19, xp1],
					[0.17, xp1 + 0.02],
					[0, xp1 + 0.02],
				],
				28,
			),
		[xH, xp1],
	);
	const headBossGeo = useGeom(
		() =>
			latheX(
				[
					[0, xH],
					[0.13, xH],
					[0.15, xH + 0.02],
					[0.15, xH + 0.36],
					[0.13, xH + 0.38],
					[0, xH + 0.38],
				],
				24,
			),
		[xH],
	);
	const SL = 0.75;
	const { rod, thread } = useScrewGeo(SL, 0.075, 0.045);
	const padGeo = useGeom(
		() =>
			latheX(
				[
					[0, 0.1],
					[0.05, 0.1],
					[0.05, 0.07],
					[0.13, 0.06],
					[0.14, 0.045],
					[0.14, 0.01],
					[0.13, 0],
					[0, 0],
				],
				24,
			),
		[],
	);
	// tail stop: local x = 0 at its face (facing +X)
	const sabotGeo = useGeom(
		() =>
			flatGeo(
				[
					[-0.3, 0.15],
					[0, 0.15],
					[0, zs - 0.18],
					[-0.2, zs - 0.18],
					[-0.3, zs + 0.02],
					[-0.3, -0.16],
					[-0.62, -0.16],
					[-0.62, -0.2],
					[-0.3, -0.24],
				],
				T - 0.1,
				-(T - 0.1) / 2,
				{ bevel: 0.03 },
			),
		[],
	);
	const sabotHubGeo = useGeom(
		() =>
			latheX(
				[
					[0.14, -0.3],
					[0.17, -0.3],
					[0.19, -0.28],
					[0.19, -0.02],
					[0.17, 0],
					[0.14, 0],
					[0.14, -0.3],
				],
				28,
			),
		[],
	);
	const plateGeo = useGeom(() => {
		const hole: P2[] = Array.from({ length: 20 }, (_, i) => [
			0.145 * Math.cos((i / 20) * PI * 2),
			0.145 * Math.sin((i / 20) * PI * 2),
		]);
		const g = extrude(roundRect(0.4, 0.3, 0.04, 0.06, 0), 0.018, {
			holes: [hole],
		});
		g.rotateY(PI / 2);
		return g;
	}, []);
	const crankGeo = useGeom(
		() =>
			flatGeo(
				[
					[0, 0.07],
					[0.08, 0.06],
					[0.08, -0.62],
					[0.03, -0.7],
					[-0.03, -0.62],
					[-0.02, 0.07],
				],
				0.08,
				-0.04,
				{ bevel: 0.015 },
			),
		[],
	);
	const gripGeo = useGeom(
		() =>
			latheX(
				[
					[0, 0],
					[0.05, 0],
					[0.07, 0.04],
					[0.075, 0.2],
					[0.06, 0.32],
					[0, 0.33],
				],
				18,
			),
		[],
	);
	const turn = ((opening / 0.045) * PI * 2) % (PI * 2);
	const screwPos: Vec3 = [xPad + 0.08 + SL, yc, zs];
	const padPos: Vec3 = [xPad, yc, zs];
	const crankPos: Vec3 = [xH + 0.56, yc, zs];
	const crankRot: Vec3 = [-PI / 2, 0, 0]; // arm toward the viewer once the clamp stands
	const sabotPos: Vec3 = [xT, yc, 0];
	const platesPos: Vec3 = [xT - 0.44, yc, 0];
	const O: Vec3 = [0, 0, 0];
	// stands on its two jaws: the flat design (plane XZ, jaws toward −Z) is turned about X, jaws down
	const F = restFrame(0, -(zs - 0.18), -PI / 2);
	// exploded spots on the bench (parts lying flat as designed)
	const to = (pos: Vec3, rot: Vec3, at: Vec3, atRot: Vec3 = O) =>
		F.to(pos, rot, at, atRot);
	return (
		<group position={[0, 0, yc]}>
			<group {...F.group}>
				<Part {...common("tuyau", true)} position={[0, yc, 0]}>
					<mesh ref={pipeRef} geometry={pipeGeo} castShadow receiveShadow>
						<Mat k="black" />
					</mesh>
					<mesh geometry={threadGeo}>
						<Mat k="black" />
					</mesh>
				</Part>
				<Part {...common("tete", true)} position={[0, yc, 0]}>
					<mesh geometry={headGeo} castShadow>
						<Mat k="red" />
					</mesh>
					<mesh geometry={headHubGeo} castShadow>
						<Mat k="red" />
					</mesh>
					<mesh geometry={headBossGeo} position={[0, 0, zs]} castShadow>
						<Mat k="red" />
					</mesh>
				</Part>
				<Part
					{...common("vis")}
					position={screwPos}
					rotation={[turn, 0, 0]}
					{...to(screwPos, [turn, 0, 0], [0.4, 0.075, 1.9])}
					delay={60}
				>
					<mesh geometry={rod} castShadow>
						<Mat k="steel" />
					</mesh>
					<mesh geometry={thread} castShadow>
						<Mat k="steel" />
					</mesh>
				</Part>
				<Part
					{...common("patin")}
					position={padPos}
					{...to(padPos, O, [-0.9, 0, 1.9], [0, 0, PI / 2])}
					delay={100}
				>
					<mesh geometry={padGeo} castShadow>
						<Mat k="steel" />
					</mesh>
				</Part>
				<Part
					{...common("manivelle")}
					position={crankPos}
					rotation={crankRot}
					{...to(crankPos, crankRot, [1.2, 0.075, 2.0])}
					delay={140}
				>
					<mesh rotation={[0, 0, PI / 2]}>
						<cylinderGeometry args={[0.08, 0.08, 0.08, 16]} />
						<Mat k="red" />
					</mesh>
					<mesh geometry={crankGeo} castShadow>
						<Mat k="red" />
					</mesh>
					<mesh geometry={gripGeo} position={[0.04, 0, -0.66]} castShadow>
						<WoodMat species={species} axis="x" seed={5} />
					</mesh>
				</Part>
				<Part
					{...common("sabot")}
					position={sabotPos}
					{...to(sabotPos, O, [-1.8, 0.19, 1.3])}
					delay={40}
				>
					<mesh geometry={sabotGeo} castShadow>
						<Mat k="red" />
					</mesh>
					<mesh geometry={sabotHubGeo} castShadow>
						<Mat k="red" />
					</mesh>
				</Part>
				<Part
					{...common("embrayage")}
					position={platesPos}
					{...to(platesPos, O, [-2.9, 0.17, 1.2])}
					delay={20}
				>
					{[0, 1, 2, 3].map((i) => (
						<mesh
							key={i}
							geometry={plateGeo}
							position={[-i * 0.04, 0, 0]}
							rotation={[0, 0.14, 0]}
							castShadow
						>
							<Mat k="steel" />
						</mesh>
					))}
				</Part>
			</group>
		</group>
	);
}

/** Merge non-indexed or indexed geometries (position + normal only). */
export function mergeAll(gs: THREE.BufferGeometry[]) {
	const pos: number[] = [];
	const nrm: number[] = [];
	for (const g0 of gs) {
		const g = g0.index ? g0.toNonIndexed() : g0;
		const p = g.getAttribute("position");
		const n = g.getAttribute("normal");
		for (let i = 0; i < p.count; i++) {
			pos.push(p.getX(i), p.getY(i), p.getZ(i));
			nrm.push(n.getX(i), n.getY(i), n.getZ(i));
		}
		if (g !== g0) g.dispose();
		g0.dispose();
	}
	const out = new THREE.BufferGeometry();
	out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
	out.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
	return out;
}
