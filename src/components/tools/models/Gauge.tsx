/**
 * Layout tools: marking gauge (trusquin), squares (équerre, équerre combinée, équerre à onglet) and
 * sliding bevel (fausse équerre).
 * Gauge frame: beam along X (pin at +X, pointing down), fence standing on the bench.
 * Squares / bevel: lying flat on the bench, blade / rule along X.
 */
import { useMemo } from "react";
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
import {
	deg,
	flatGeo,
	loftX,
	MM,
	mat4,
	type PartInfo,
	part,
	partProps,
	SATIN,
	SATIN_BRASS,
	type ToolProps,
	useInstances,
	useTweaked,
} from "./helpers";

const chamferSq = (
	hy: number,
	hz: number,
	c: number,
	cy = 0,
): [number, number][] => [
	[cy - hy + c, -hz],
	[cy + hy - c, -hz],
	[cy + hy, -hz + c],
	[cy + hy, hz - c],
	[cy + hy - c, hz],
	[cy - hy + c, hz],
	[cy - hy, hz - c],
	[cy - hy, -hz + c],
];

// ---------------------------------------------------------------------------
// Marking gauge
// ---------------------------------------------------------------------------

export interface MarkingGaugeModelProps extends ToolProps {
	/** distance from the fence face to the pin (mm) */
	distance?: number;
}

export const GAUGE_PARTS: PartInfo[] = [
	part("tige", "Tige", "Beam (stem)", "Haste"),
	part("tete", "Tête (plateau)", "Fence (head)", "Cabeça (guia)"),
	part("pointe", "Pointe de traçage", "Pin (spur)", "Ponta de traçagem"),
	part(
		"vis",
		"Vis de blocage (de pression)",
		"Thumbscrew",
		"Parafuso de bloqueio",
	),
];
export const GAUGE_ASSEMBLY = ["tete", "tige", "vis"];

export function MarkingGaugeModel(props: MarkingGaugeModelProps) {
	const { distance = 12, species = "american_beech" } = props;
	const common = partProps(props);
	const stripRef = useTweaked(SATIN_BRASS);
	const B = 0.18; // beam section
	const yA = 0.33; // beam axis
	const xPin = 0.88;
	const FT = 0.25; // fence thickness (along X)
	const FH = 0.66;
	const FW = 0.72;
	const xF = THREE.MathUtils.clamp(xPin - distance * MM, -0.55, xPin - 0.01); // fence face
	const beamGeo = useGeom(
		() =>
			loftX([
				{ x: -1.0, pts: chamferSq(B / 2, B / 2, 0.02) },
				{ x: 1.0, pts: chamferSq(B / 2, B / 2, 0.02) },
			]),
		[],
	);
	const fenceGeo = useGeom(() => {
		const g = extrude(roundRect(FW, FH, 0.16, 0, FH / 2), FT, {
			holes: [roundRect(B + 0.006, B + 0.006, 0.02, 0, yA)],
			bevel: 0.02,
		});
		g.rotateY(-Math.PI / 2);
		g.translate(-FT / 2, 0, 0);
		return g;
	}, []);
	const screwGeo = useGeom(
		() =>
			lathe([
				[0, 0],
				[0.1, 0],
				[0.12, 0.02],
				[0.125, 0.07],
				[0.11, 0.1],
				[0.05, 0.12],
				[0, 0.125],
			]),
		[],
	);
	const pinGeo = useGeom(
		() =>
			lathe([
				[0, 0],
				[0.012, 0.02],
				[0.012, B + 0.02],
				[0, B + 0.03],
			]),
		[],
	);
	const fencePos: Vec3 = [xF, 0, 0];
	const beamOff: Vec3 = [0.15, B / 2 - yA, 1.0];
	return (
		<group position={[0.1, 0, 0]}>
			<Part {...common("tete")} position={fencePos} explodeOffset={[0, 0, 0]}>
				<mesh geometry={fenceGeo} castShadow receiveShadow>
					<WoodMat species={species} axis="y" seed={3} />
				</mesh>
				{/* brass wear strip on the fence face */}
				<mesh ref={stripRef} position={[0.003, yA - 0.2, 0]} castShadow>
					<boxGeometry args={[0.008, 0.07, 0.4]} />
					<Mat k="brass" />
				</mesh>
			</Part>
			<Part {...common("tige")} position={[0, yA, 0]} explodeOffset={beamOff}>
				<mesh geometry={beamGeo} castShadow>
					<WoodMat species={species} axis="x" seed={5} />
				</mesh>
			</Part>
			<Part
				{...common("pointe", true)}
				position={[xPin, yA - B / 2 - 0.02, 0]}
				exploded={common("tige").exploded}
				explodeOffset={beamOff}
			>
				<mesh geometry={pinGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("vis")}
				position={[xF - FT / 2, FH, 0]}
				explodeOffset={[0.9 - xF, 0.125 - FH, 0.75]}
				explodeRotation={[Math.PI / 2, 0, 0]}
				delay={80}
			>
				<mesh geometry={screwGeo} castShadow>
					<WoodMat species={species} axis="y" seed={7} />
				</mesh>
				<mesh position={[0, -0.12, 0]}>
					<cylinderGeometry args={[0.03, 0.03, 0.24, 12]} />
					<Mat k="brass" />
				</mesh>
			</Part>
		</group>
	);
}

// ---------------------------------------------------------------------------
// Squares
// ---------------------------------------------------------------------------

export type SquareVariant = "equerre" | "combinee" | "onglet";

export interface SquareModelProps extends ToolProps {
	variant?: SquareVariant;
	/** combination square: rule protruding beyond the 90° face (mm) */
	extension?: number;
}

export const SQUARE_PARTS: PartInfo[] = [
	part("lame", "Lame", "Blade", "Lâmina"),
	part("talon", "Talon (crosse)", "Stock", "Coronha (base)"),
	part("garniture", "Garniture de laiton", "Brass face", "Guarnição de latão"),
	part("rivets", "Rivets", "Rivets", "Rebites"),
];
export const COMBINATION_PARTS: PartInfo[] = [
	part(
		"regle",
		"Lame (règle rainurée coulissante)",
		"Rule (grooved sliding blade)",
		"Lâmina (régua graduada)",
	),
	part(
		"tete",
		"Poignée (base, faces à 90° et 45°)",
		"Head (90° and 45° faces)",
		"Cabeça (faces a 90° e 45°)",
	),
	part("niveau", "Niveau (nivelle)", "Spirit level", "Nível de bolha"),
	part("ecrou", "Écrou de blocage", "Lock nut", "Porca de bloqueio"),
	part("pointe", "Pointe à tracer", "Scriber", "Riscador"),
];
export const COMBINATION_ASSEMBLY = ["tete", "regle", "ecrou", "pointe"];

export function SquareModel(props: SquareModelProps) {
	if (props.variant === "combinee") return <CombinationSquare {...props} />;
	return <TrySquare {...props} />;
}

function TrySquare(props: SquareModelProps) {
	const { variant = "equerre", species = "black_walnut" } = props;
	const common = partProps(props);
	const mitre = variant === "onglet";
	const ST = 0.16; // stock thickness
	const SW = 0.3; // stock width
	const SL = mitre ? 1.0 : 1.15;
	const BL = mitre ? 1.6 : 1.5;
	const BW = 0.3;
	const BT = 0.02;
	const bladeRef = useTweaked(SATIN);
	const brassRef = useTweaked(SATIN_BRASS);
	const stockGeo = useGeom(() => {
		const pts: [number, number][] = mitre
			? [
					[-SW, 0.42],
					[0, 0.42],
					[0, -SL + 0.42],
					[-SW, -SL + 0.42],
				]
			: [
					[-SW, BW / 2],
					[0, BW / 2],
					[0, -SL],
					[-SW, -SL],
				];
		return flatGeo(pts, ST, 0, { bevel: 0.012 });
	}, [mitre]);
	const bladeGeo = useGeom(() => {
		const g = new THREE.BoxGeometry(BL + 0.2, BT, BW);
		g.translate((BL + 0.2) / 2 - 0.2, ST / 2, 0);
		return g;
	}, [BL]);
	const rot: Vec3 = mitre ? [0, deg(45), 0] : [0, 0, 0];
	const bladePos: Vec3 = mitre ? [0, 0, 0.14] : [0, 0, 0];
	const faceZ: [number, number] = mitre ? [-SL + 0.42, 0.42] : [-SL, BW / 2];
	return (
		<group position={[mitre ? -0.4 : -0.55, 0, 0.45]}>
			<Part {...common("talon", true)}>
				<mesh geometry={stockGeo} castShadow receiveShadow>
					<WoodMat species={species} axis="z" seed={2} />
				</mesh>
			</Part>
			<Part {...common("garniture", true)}>
				<mesh
					ref={brassRef}
					position={[0.004, ST / 2, (faceZ[0] + faceZ[1]) / 2]}
					castShadow
				>
					<boxGeometry args={[0.01, ST * 0.98, faceZ[1] - faceZ[0] - 0.02]} />
					<Mat k="brass" />
				</mesh>
			</Part>
			<Part {...common("lame", true)} position={bladePos} rotation={rot}>
				<mesh ref={bladeRef} geometry={bladeGeo} castShadow>
					<Mat k="blade" />
				</mesh>
			</Part>
			<Part {...common("rivets", true)}>
				{(mitre
					? [
							[-0.05, 0.19],
							[-0.14, 0.28],
						]
					: [
							[-0.15, -0.1],
							[-0.1, 0],
							[-0.15, 0.1],
						]
				).map(([x, z]) => (
					<mesh key={z} position={[x, ST / 2, z]}>
						<cylinderGeometry args={[0.022, 0.022, ST + 0.004, 12]} />
						<Mat k="brass" />
					</mesh>
				))}
			</Part>
		</group>
	);
}

function CombinationSquare(props: SquareModelProps) {
	const { extension = 150 } = props;
	const common = partProps(props);
	const HT = 0.22; // head thickness
	const RL = 3.0;
	const RW = 0.25;
	const RT = 0.02;
	const yR = HT / 2;
	const ruleRef = useTweaked(SATIN);
	const headGeo = useGeom(() => {
		// outline in (x, z); 90° face at x = 0, rule along the top (z ≈ 0)
		const pts: [number, number][] = [
			[0, RW / 2 + 0.04],
			[0, -0.75],
			[-0.28, -0.75],
			[-0.98, -0.05],
			[-0.98, RW / 2 + 0.04],
		];
		const g = flatGeo(pts, HT, 0, { bevel: 0.015 });
		return g;
	}, []);
	const tickGeo = useGeom(() => new THREE.BoxGeometry(0.0025, 0.002, 1), []);
	const ticks = useMemo(() => {
		const out: THREE.Matrix4[] = [];
		for (let mm = 1; mm < 300; mm++) {
			const len = mm % 10 === 0 ? 0.06 : mm % 5 === 0 ? 0.04 : 0.025;
			out.push(
				mat4(
					[-RL / 2 + mm * MM, RT / 2 + 0.0005, RW / 2 - len / 2],
					[0, 0, 0],
					[1, 1, len],
				),
			);
		}
		return out;
	}, []);
	const tickRef = useInstances(ticks);
	const xRule = extension * MM - RL / 2; // rule centre so that `extension` protrudes beyond x = 0
	const vialGeo = useGeom(() => {
		const g = new THREE.CapsuleGeometry(0.035, 0.16, 6, 12);
		g.rotateZ(Math.PI / 2);
		return g;
	}, []);
	const nutPos: Vec3 = [-0.63 - 0.035, yR, -0.4 - 0.035]; // on the 45° face
	return (
		<group position={[-0.2, 0, 0.3]}>
			<Part {...common("tete", true)}>
				<mesh geometry={headGeo} castShadow receiveShadow>
					<Mat k="iron" />
				</mesh>
			</Part>
			<Part {...common("niveau", true)} position={[-0.5, HT + 0.001, -0.1]}>
				<mesh position={[0, -0.02, 0]}>
					<boxGeometry args={[0.3, 0.04, 0.1]} />
					<Mat k="black" />
				</mesh>
				<mesh>
					<primitive object={vialGeo} attach="geometry" />
					<meshStandardMaterial
						color="#b9e36a"
						roughness={0.15}
						metalness={0}
						transparent
						opacity={0.85}
					/>
				</mesh>
			</Part>
			<Part
				{...common("regle")}
				position={[xRule, yR, 0]}
				explodeOffset={[0.3 - xRule, RT / 2 - yR, 0.55]}
			>
				<mesh ref={ruleRef} castShadow>
					<boxGeometry args={[RL, RT, RW]} />
					<Mat k="blade" />
				</mesh>
				<instancedMesh ref={tickRef} args={[tickGeo, undefined, ticks.length]}>
					<Mat k="black" />
				</instancedMesh>
			</Part>
			<Part
				{...common("ecrou")}
				position={nutPos}
				rotation={[0, deg(135), 0]}
				explodeOffset={[1.9 - nutPos[0], 0.06 - nutPos[1], 1.1 - nutPos[2]]}
				explodeRotation={[0, -deg(135), 0]}
				delay={60}
			>
				<mesh rotation={[0, 0, Math.PI / 2]} castShadow>
					<cylinderGeometry args={[0.06, 0.06, 0.1, 18]} />
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("pointe")}
				position={[-0.14, yR, -0.75]}
				explodeOffset={[1.4, 0.03 - yR, 1.75]}
				explodeRotation={[0, Math.PI / 2, 0]}
				delay={120}
			>
				<mesh
					position={[0, 0, -0.04]}
					rotation={[Math.PI / 2, 0, 0]}
					castShadow
				>
					<cylinderGeometry args={[0.03, 0.03, 0.08, 14]} />
					<Mat k="brass" />
				</mesh>
				<mesh position={[0, 0, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
					<coneGeometry args={[0.012, 0.5, 10]} />
					<Mat k="steel" />
				</mesh>
			</Part>
		</group>
	);
}

// ---------------------------------------------------------------------------
// Sliding bevel
// ---------------------------------------------------------------------------

export interface BevelModelProps extends ToolProps {
	/** angle between the blade and the stock (deg): 0 = folded, 90 = square, 180 = in line */
	angle?: number;
}

export const BEVEL_PARTS: PartInfo[] = [
	part("lame", "Lame à fente", "Slotted blade", "Lâmina com rasgo"),
	part("talon", "Bras (tige)", "Stock", "Braço (coronha)"),
	part("vis", "Vis (pivot)", "Pivot screw", "Parafuso (pivô)"),
	part(
		"ecrou",
		"Vis de blocage (écrou papillon)",
		"Wing nut (lock)",
		"Porca borboleta (bloqueio)",
	),
];
export const BEVEL_ASSEMBLY = ["talon", "lame", "vis", "ecrou"];

export function BevelModel(props: BevelModelProps) {
	const { angle = 45, species = "black_walnut" } = props;
	const common = partProps(props);
	const SL = 1.9;
	const SW = 0.25;
	const ST = 0.18;
	const BL = 2.2;
	const BW = 0.2;
	const BT = 0.02;
	const xP = -0.12; // pivot
	const bladeRef = useTweaked(SATIN);
	const stockGeo = useGeom(
		() => flatGeo(roundRect(SL, SW, 0.06, -SL / 2, 0), ST, 0, { bevel: 0.02 }),
		[],
	);
	const bladeGeo = useGeom(() => {
		// along −X from the pivot, with a long slot
		const outline = roundRect(BL, BW, 0.04, -BL / 2 + 0.28, 0);
		const slot = roundRect(1.3, 0.05, 0.024, -0.45, 0);
		return flatGeo(outline, BT, -BT / 2, { holes: [slot] });
	}, []);
	const wingGeo = useGeom(() => {
		const pts: [number, number][] = [
			[-0.16, 0.0],
			[-0.2, 0.08],
			[-0.12, 0.1],
			[-0.05, 0.05],
			[0.05, 0.05],
			[0.12, 0.1],
			[0.2, 0.08],
			[0.16, 0.0],
		];
		return extrude(pts, 0.03, { bevel: 0.008 });
	}, []);
	const a = THREE.MathUtils.clamp(angle, 0, 180);
	const yB = ST / 2;
	return (
		<group position={[0.8, 0, 0.1]}>
			<Part {...common("talon", true)}>
				<mesh geometry={stockGeo} castShadow receiveShadow>
					<WoodMat species={species} axis="x" seed={4} />
				</mesh>
				{/* brass end plates at the pivot */}
				{[0.0025, ST - 0.0025].map((y) => (
					<mesh key={y} position={[-0.14, y, 0]}>
						<boxGeometry args={[0.22, 0.006, SW * 0.86]} />
						<Mat k="brass" />
					</mesh>
				))}
				{/* the kerf the blade folds into (open on the end and on the −z edge) */}
				<mesh position={[(-SL + 0.1 + 0.001) / 2, yB, -0.015]}>
					<boxGeometry args={[SL - 0.1 + 0.001, BT * 1.4, SW - 0.028]} />
					<Mat k="black" />
				</mesh>
			</Part>
			<Part
				{...common("lame")}
				position={[xP, yB, 0]}
				rotation={[0, -deg(a), 0]}
				explodeOffset={[0.2, BT / 2 - yB, 0.75]}
				explodeRotation={[0, deg(a), 0]}
			>
				<mesh ref={bladeRef} geometry={bladeGeo} castShadow>
					<Mat k="blade" />
				</mesh>
			</Part>
			<Part
				{...common("vis")}
				position={[xP, yB, 0]}
				explodeOffset={[0.5, 0.05 - yB, 0.4]}
				explodeRotation={[0, 0, Math.PI / 2]}
				delay={60}
			>
				<mesh castShadow>
					<cylinderGeometry args={[0.025, 0.025, ST + 0.06, 12]} />
					<Mat k="brass" />
				</mesh>
				<mesh position={[0, -ST / 2 - 0.004, 0]}>
					<cylinderGeometry args={[0.05, 0.05, 0.01, 16]} />
					<Mat k="brass" />
				</mesh>
			</Part>
			<Part
				{...common("ecrou")}
				position={[xP, ST + 0.004, 0]}
				rotation={[0, Math.PI / 2, 0]}
				explodeOffset={[0.9, 0.015 - ST - 0.004, 0.4]}
				explodeRotation={[Math.PI / 2, -Math.PI / 2, 0]}
				delay={30}
			>
				<mesh geometry={wingGeo} position={[0, 0, 0]} castShadow>
					<Mat k="brass" />
				</mesh>
			</Part>
		</group>
	);
}
