/**
 * Clamps (serres). Frame: the clamp lies flat on the bench (clamp plane = XZ), bar along X, jaws toward −Z,
 * screw parallel to the bar. Variants:
 *  - « serre_joint »: F-clamp (serre en F / serre à manches): rail, fixed jaw, sliding jaw carrying the screw,
 *    swivel pad and wooden handle. Tilted slightly so it rests on the jaws' edge and the handle.
 *  - « sergent »: long bar clamp (serre dormante / serre-joint dormant): steel bar with holes, screw head at
 *    one end with a sliding T-bar handle, sliding « sabot » (tail stop) pinned in a hole.
 * `opening` (mm) = distance between the pads; `screw` (0..1) = how far the screw is run out (turns it).
 */
import * as THREE from "three";
import { Mat, Part, useGeom, type Vec3, WoodMat } from "../kit";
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
	tubeGeo,
	useTweaked,
} from "./helpers";

export type ClampVariant = "serre_joint" | "sergent";

export interface ClampModelProps extends ToolProps {
	variant?: ClampVariant;
	/** distance between the pads (mm) */
	opening?: number;
	/** screw run-out 0..1 (the sliding jaw / sabot takes up the rest of the opening) */
	screw?: number;
}

export const CLAMP_PARTS: PartInfo[] = [
	part("rail", "Rail (barre)", "Bar (rail)", "Barra (trilho)"),
	part("machoire_fixe", "Mâchoire fixe", "Fixed jaw", "Mandíbula fixa"),
	part(
		"machoire_mobile",
		"Mâchoire mobile (coulissante)",
		"Sliding jaw",
		"Mandíbula móvel",
	),
	part("vis", "Vis de serrage", "Screw (spindle)", "Fuso (parafuso)"),
	part("patin", "Patin pivotant (sabot)", "Swivel pad", "Sapata giratória"),
	part("poignee", "Poignée (manche)", "Handle", "Punho (cabo)"),
];
export const BAR_CLAMP_PARTS: PartInfo[] = [
	part("barre", "Barre d'acier", "Steel bar", "Barra de aço"),
	part(
		"machoire_vis",
		"Mâchoire à vis (tête)",
		"Screw head (jaw)",
		"Mandíbula do fuso (cabeça)",
	),
	part("sabot", "Sabot coulissant", "Sliding tail stop", "Sapata deslizante"),
	part("goupille", "Goupille d'arrêt", "Stop pin", "Pino de travamento"),
	part("vis", "Vis de serrage", "Screw (spindle)", "Fuso (parafuso)"),
	part("patin", "Patin", "Pad", "Sapata"),
	part(
		"poignee",
		"Poignée (tige coulissante)",
		"Sliding T-bar handle",
		"Manípulo (barra deslizante)",
	),
];
export const CLAMP_ASSEMBLY: Record<ClampVariant, string[]> = {
	serre_joint: ["rail", "machoire_mobile", "vis", "patin", "poignee"],
	sergent: [
		"barre",
		"machoire_vis",
		"vis",
		"patin",
		"poignee",
		"sabot",
		"goupille",
	],
};

export const PITCH = 0.035; // screw pitch (dm per turn)

export function useScrewGeo(len: number, r: number, pitch = PITCH) {
	const rod = useGeom(() => {
		const g = new THREE.CylinderGeometry(r * 0.86, r * 0.86, len, 14);
		g.rotateZ(Math.PI / 2);
		g.translate(-len / 2, 0, 0);
		return g;
	}, [len, r]);
	const thread = useGeom(() => {
		const pts: Vec3[] = [];
		const turns = len / pitch;
		const n = Math.round(turns * 10);
		for (let i = 0; i <= n; i++) {
			const t = (i / n) * turns * Math.PI * 2;
			pts.push([
				-len + (i / n) * len,
				Math.cos(t) * r * 0.86,
				Math.sin(t) * r * 0.86,
			]);
		}
		return tubeGeo(pts, r * 0.2, { segments: n, radial: 5, tension: 0 });
	}, [len, r, pitch]);
	return { rod, thread };
}

export function ClampModel(props: ClampModelProps) {
	if (props.variant === "sergent") return <BarClamp {...props} />;
	return <FClamp {...props} />;
}

function FClamp(props: ClampModelProps) {
	const { species = "american_beech" } = props;
	const opening = THREE.MathUtils.clamp(props.opening ?? 120, 0, 300);
	const screw = THREE.MathUtils.clamp(props.screw ?? 0.4, 0, 1);
	const common = partProps(props);
	const R = 0.15; // handle radius
	const yc = R;
	const zs = -1.0; // screw line (throat depth 100 mm)
	const x0 = -2.0; // free end of the rail
	const x1 = 1.72; // fixed-jaw end
	const JT = 0.14; // jaw thickness (y)
	const railRef = useTweaked(SATIN);
	const railGeo = useGeom(() => {
		const g = new THREE.BoxGeometry(x1 - x0, 0.06, 0.2);
		g.translate((x0 + x1) / 2, 0, 0);
		return g;
	}, []);
	const fixedGeo = useGeom(
		() =>
			flatGeo(
				[
					[1.46, 0.15],
					[x1 + 0.02, 0.15],
					[x1 + 0.02, -0.3],
					[1.64, zs - 0.13],
					[1.46, zs - 0.13],
					[1.46, zs + 0.13],
					[1.52, -0.35],
				],
				JT,
				-JT / 2,
				{ bevel: 0.015 },
			),
		[],
	);
	const mobileGeo = useGeom(
		() =>
			flatGeo(
				[
					[-0.13, 0.15],
					[0.13, 0.15],
					[0.1, -0.3],
					[0.12, zs - 0.13],
					[-0.12, zs - 0.13],
					[-0.1, -0.3],
				],
				JT,
				-JT / 2,
				{ bevel: 0.015 },
			),
		[],
	);
	const SL = 1.1;
	const { rod, thread } = useScrewGeo(SL, 0.045);
	const handleGeo = useGeom(
		() =>
			latheX(
				[
					[0, -1.0],
					[0.11, -1.0],
					[0.14, -0.96],
					[0.15, -0.8],
					[0.14, -0.45],
					[0.13, -0.2],
					[0.1, -0.1],
					[0.08, 0],
					[0, 0],
				],
				24,
			),
		[],
	);
	const ferGeo = useGeom(() => ringX(0.085, 0.05, 0.08), []);
	// kinematics
	const xPadFixed = 1.46 - 0.035; // fixed pad face
	const xm = xPadFixed - opening * MM; // moving pad face
	const e = 0.1 + screw * 0.7; // screw out beyond the sliding jaw
	const xScrewFront = xm - 0.06;
	const xj = xScrewFront - e - 0.13; // sliding jaw centre
	const turn = (e / PITCH) * Math.PI * 2;
	// rest on the jaws' outer edge (z = 0.15, y = −JT/2) and the handle (z = zs, y = −R)
	const zA = 0.15;
	const yA = yc - JT / 2;
	const yB = yc - R;
	const phi = Math.atan2(yA - yB, zA - zs);
	const liftY = -(yA * Math.cos(phi) - zA * Math.sin(phi));
	const F = restFrame(0, liftY, phi);
	const flatOn = (
		pos: Vec3,
		to: Vec3,
		toRot: Vec3 = [0, 0, 0],
		rot: Vec3 = [0, 0, 0],
	) => F.to(pos, rot, to, toRot);
	const mobPos: Vec3 = [xj, yc, 0];
	const screwPos: Vec3 = [xScrewFront, yc, zs];
	const handlePos: Vec3 = [xScrewFront - SL, yc, zs];
	return (
		<group {...F.group} position={[0.15, liftY, 0.45]}>
			<Part {...common("rail", true)} position={[0, yc, 0]}>
				<mesh ref={railRef} geometry={railGeo} castShadow receiveShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part {...common("machoire_fixe", true)} position={[0, yc, 0]}>
				<mesh geometry={fixedGeo} castShadow>
					<Mat k="red" />
				</mesh>
				<mesh position={[1.46 - 0.018, 0, zs]} castShadow>
					<boxGeometry args={[0.036, 0.12, 0.22]} />
					<Mat k="black" />
				</mesh>
			</Part>
			<Part
				{...common("machoire_mobile")}
				position={mobPos}
				{...flatOn(mobPos, [-0.6, JT / 2, 0.35], [0, Math.PI, 0])}
			>
				<mesh geometry={mobileGeo} castShadow>
					<Mat k="red" />
				</mesh>
			</Part>
			<Part
				{...common("vis")}
				position={screwPos}
				rotation={[turn, 0, 0]}
				{...flatOn(screwPos, [1.0, 0.045, 0.85], [0, 0, 0], [turn, 0, 0])}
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
				position={screwPos}
				{...flatOn(screwPos, [1.9, 0, 0.85], [0, 0, Math.PI / 2])}
				delay={120}
			>
				<mesh position={[0.03, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
					<cylinderGeometry args={[0.1, 0.1, 0.05, 20]} />
					<Mat k="black" />
				</mesh>
			</Part>
			<Part
				{...common("poignee")}
				position={handlePos}
				rotation={[turn, 0, 0]}
				{...flatOn(handlePos, [-0.6, R, 1.8], [0, 0, 0], [turn, 0, 0])}
				delay={180}
			>
				<mesh geometry={handleGeo} castShadow>
					<WoodMat species={species} axis="x" seed={4} />
				</mesh>
				<mesh geometry={ferGeo} position={[-0.08, 0, 0]}>
					<Mat k="steel" />
				</mesh>
			</Part>
		</group>
	);
}

function BarClamp(props: ClampModelProps) {
	const opening = THREE.MathUtils.clamp(props.opening ?? 450, 0, 620);
	const screw = THREE.MathUtils.clamp(props.screw ?? 0.4, 0, 1);
	const common = partProps(props);
	const JT = 0.2; // jaw thickness (y)
	const yc = JT / 2;
	const zs = -0.6; // screw line
	const x0 = -3.6;
	const x1 = 3.6;
	const BW = 0.3;
	const BT = 0.08;
	const barRef = useTweaked({
		color: "#3b3f46",
		metalness: 0.5,
		roughness: 0.55,
	});
	const holeXs: number[] = [];
	for (let x = x0 + 0.3; x < x1 - 1.3; x += 0.4) holeXs.push(x);
	const barGeo = useGeom(() => {
		const outline: [number, number][] = [
			[x0, -BW / 2],
			[x1, -BW / 2],
			[x1, BW / 2],
			[x0, BW / 2],
		];
		const hole = (cx: number): [number, number][] =>
			Array.from({ length: 12 }, (_, i) => [
				cx + 0.045 * Math.cos((i / 12) * Math.PI * 2),
				0.045 * Math.sin((i / 12) * Math.PI * 2),
			]);
		return flatGeo(outline, BT, -BT / 2, { holes: holeXs.map(hole) });
	}, []);
	const headGeo = useGeom(
		() =>
			flatGeo(
				[
					[-0.2, BW / 2 + 0.05],
					[0.2, BW / 2 + 0.05],
					[0.2, zs - 0.14],
					[-0.14, zs - 0.14],
					[-0.2, zs + 0.05],
				],
				JT,
				-JT / 2,
				{ bevel: 0.02 },
			),
		[],
	);
	const sabotGeo = useGeom(
		() =>
			flatGeo(
				[
					[-0.14, BW / 2 + 0.05],
					[0.14, BW / 2 + 0.05],
					[0.2, zs + 0.05],
					[0.14, zs - 0.14],
					[-0.14, zs - 0.14],
				],
				JT,
				-JT / 2,
				{ bevel: 0.02 },
			),
		[],
	);
	const SL = 1.3;
	const { rod, thread } = useScrewGeo(SL, 0.06);
	const xHead = x1 - 0.2;
	// the screw runs through the head toward −X: pad at its inner end
	const e = 0.1 + screw * 0.8;
	const xPad = xHead - 0.2 - e; // pad face (moving side)
	const xSabot = xPad - 0.04 - opening * MM; // sabot face
	const turn = (e / PITCH) * Math.PI * 2;
	// stop pin in the first hole behind the sabot
	const holeUnder =
		[...holeXs].reverse().find((x) => x < xSabot - 0.28 - 0.05) ?? holeXs[0];
	const sabotPos: Vec3 = [xSabot - 0.14, yc, 0];
	const screwPos: Vec3 = [xPad + 0.04, yc, zs];
	const handlePos: Vec3 = [xPad + 0.04 + SL - 0.05, yc, zs];
	return (
		<group position={[0, 0, 0.3]}>
			<Part {...common("barre", true)} position={[0, yc, 0]}>
				<mesh ref={barRef} geometry={barGeo} castShadow receiveShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("machoire_vis")}
				position={[xHead, yc, 0]}
				explodeOffset={[0.3, 0, 1.1]}
			>
				<mesh geometry={headGeo} castShadow>
					<Mat k="red" />
				</mesh>
			</Part>
			<Part
				{...common("vis")}
				position={screwPos}
				rotation={[turn, 0, 0]}
				explodeOffset={[1.0, 0.06 - yc, 1.8]}
				explodeRotation={[-turn, 0, 0]}
				delay={60}
			>
				<group rotation={[0, Math.PI, 0]}>
					<mesh geometry={rod} castShadow>
						<Mat k="steel" />
					</mesh>
					<mesh geometry={thread} castShadow>
						<Mat k="steel" />
					</mesh>
				</group>
			</Part>
			<Part
				{...common("patin")}
				position={screwPos}
				explodeOffset={[-0.2, 0.12 - yc, 1.7]}
				explodeRotation={[0, 0, Math.PI / 2]}
				delay={100}
			>
				<mesh
					position={[-0.02, 0, 0]}
					rotation={[0, 0, Math.PI / 2]}
					castShadow
				>
					<cylinderGeometry args={[0.12, 0.12, 0.05, 20]} />
					<Mat k="black" />
				</mesh>
			</Part>
			<Part
				{...common("poignee")}
				position={handlePos}
				rotation={[Math.PI / 2, 0, 0]}
				explodeOffset={[0.6, 0.05 - yc, 2.3]}
				delay={140}
			>
				<mesh castShadow>
					<cylinderGeometry args={[0.035, 0.035, 0.9, 12]} />
					<Mat k="steel" />
				</mesh>
				{[1, -1].map((s) => (
					<mesh key={s} position={[0, s * 0.46, 0]}>
						<sphereGeometry args={[0.05, 12, 8]} />
						<Mat k="steel" />
					</mesh>
				))}
			</Part>
			<Part
				{...common("sabot")}
				position={sabotPos}
				explodeOffset={[-1.2, 0, 1.2]}
				delay={40}
			>
				<mesh geometry={sabotGeo} castShadow>
					<Mat k="red" />
				</mesh>
			</Part>
			<Part
				{...common("goupille")}
				position={[holeUnder, yc + JT / 2 + 0.05, 0]}
				explodeOffset={[-0.3 - holeUnder, 0.06 - yc - JT / 2 - 0.05, 1.9]}
				explodeRotation={[0, 0, Math.PI / 2]}
				delay={20}
			>
				<mesh castShadow>
					<cylinderGeometry args={[0.038, 0.038, 0.4, 12]} />
					<Mat k="steel" />
				</mesh>
				<mesh position={[0, 0.2, 0]}>
					<sphereGeometry args={[0.06, 12, 8]} />
					<Mat k="steel" />
				</mesh>
			</Part>
		</group>
	);
}
