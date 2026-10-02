/**
 * Étau à bois (C4 fig. 2.103-2.104): woodworking vise bolted under the front edge of a bench top — two cast-iron
 * jaws with wooden faces (mors en bois), two steel guide bars, a central quick-release screw and a sliding T-bar.
 * Frame: jaws along X, the screw along +Z (toward the viewer), the bench edge at z = 0 with a short piece of bench
 * top above the vise (not a part). The vise's lowest point (bottom of the jaws) is at y = 0; exploded parts are laid
 * on that plane in front of it. `opening` (mm, 0..250) = distance between the wooden faces.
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
	type ToolProps,
	useTweaked,
} from "./helpers";
import { mergeAll, rodZ } from "./ScrewClamps";

export interface WoodViseModelProps extends ToolProps {
	/** distance between the wooden faces (mm, 0..250) */
	opening?: number;
	/** hide the piece of bench top */
	noBench?: boolean;
}

export const VISE_PARTS: PartInfo[] = [
	part(
		"machoire_fixe",
		"Mâchoire arrière (fixe), en fonte",
		"Rear (fixed) jaw, cast iron",
		"Mandíbula traseira (fixa), ferro fundido",
	),
	part(
		"mors_fixe",
		"Mors en bois (arrière)",
		"Wooden jaw face (rear)",
		"Mordente de madeira (traseiro)",
	),
	part(
		"machoire_mobile",
		"Mâchoire avant (mobile), en fonte",
		"Front (moving) jaw, cast iron",
		"Mandíbula dianteira (móvel), ferro fundido",
	),
	part(
		"barres",
		"Barres guides d'acier",
		"Steel guide bars",
		"Barras-guia de aço",
	),
	part(
		"vis",
		"Vis centrale (tige filetée débrayable)",
		"Main screw (quick release)",
		"Fuso central (liberação rápida)",
	),
	part(
		"levier",
		"Levier de débrayage rapide",
		"Quick-release lever",
		"Alavanca de liberação rápida",
	),
	part(
		"mors_mobile",
		"Mors en bois (avant)",
		"Wooden jaw face (front)",
		"Mordente de madeira (dianteiro)",
	),
	part(
		"poignee",
		"Poignée (manche en T)",
		"T-bar handle",
		"Manípulo (barra em T)",
	),
];
export const VISE_ASSEMBLY = [
	"machoire_fixe",
	"mors_fixe",
	"machoire_mobile",
	"barres",
	"vis",
	"levier",
	"mors_mobile",
	"poignee",
];

const PI = Math.PI;
const CAST = { color: "#b8322a", metalness: 0.3, roughness: 0.5 }; // red, as in C4 fig. 2.103

/** Lathe profile (r, z) revolved around Z. */
function latheZ(profile: [number, number][], seg = 28) {
	const g = latheX(profile, seg);
	g.rotateY(-PI / 2);
	return g;
}

export function WoodViseModel(props: WoodViseModelProps) {
	const { species = "sugar_maple", noBench = false } = props;
	const op = THREE.MathUtils.clamp(props.opening ?? 100, 0, 250) * MM;
	const common = partProps(props);
	const JW = 2.3; // jaw width (x)
	const JH = 1.0; // cast jaw height
	const JT = 0.18; // cast plate thickness (z)
	const MW = 2.6; // wooden face width
	const MY0 = 0.05;
	const MY1 = 1.48;
	const MT = 0.2; // wooden face thickness
	const SY0 = 1.05; // bench top underside
	const SY1 = 1.5; // bench top
	const yBar = 0.45;
	const xBar = 0.8;
	const RB = 0.1;
	const yScrew = 0.35;
	const RS = 0.13;
	const BL = 3.6; // guide bar length
	const SL = 3.8; // screw length
	const zF0 = MT + op; // front face of the front wooden face… (back side of it)
	const zJ = zF0 + MT; // front cast plate (back face)
	const zHub = zJ + JT;
	const rearRef = useTweaked(CAST);
	const frontRef = useTweaked(CAST);
	const plateGeo = useGeom(() => {
		return extrude(roundRect(JW, JH, 0.08, 0, JH / 2), JT, { bevel: 0.02 });
	}, []);
	const rearGeo = useGeom(() => {
		const flange = flatGeo(
			roundRect(JW + 0.1, 0.84, 0.06, 0, -0.6),
			0.1,
			SY0 - 0.1,
			{
				bevel: 0.015,
			},
		);
		const bosses = [-xBar, xBar].map((x) => {
			const g = latheZ([
				[0, -0.92],
				[0.16, -0.92],
				[0.18, -0.9],
				[0.18, -0.18],
				[0, -0.18],
			]);
			g.translate(x, yBar, 0);
			return g;
		});
		const nut = latheZ([
			[0, -1.02],
			[0.2, -1.02],
			[0.23, -0.99],
			[0.23, -0.18],
			[0, -0.18],
		]);
		nut.translate(0, yScrew, 0);
		const ribs = [-xBar, 0, xBar].map((x) => {
			const y0 = x === 0 ? yScrew : yBar;
			const g = new THREE.BoxGeometry(0.07, SY0 - 0.1 - y0, 0.7);
			g.translate(x, (SY0 - 0.1 + y0) / 2, -0.55);
			return g;
		});
		const web = new THREE.BoxGeometry(2 * xBar, 0.07, 0.7);
		web.translate(0, yBar + 0.05, -0.55);
		return mergeAll([flange, ...bosses, nut, ...ribs, web]);
	}, []);
	const boltGeo = useGeom(() => {
		const gs = [-1.05, 1.05].flatMap((x) =>
			[-0.35, -0.85].map((z) => {
				const g = new THREE.CylinderGeometry(0.065, 0.065, 0.04, 6);
				g.translate(x, SY0 - 0.12, z);
				return g;
			}),
		);
		return mergeAll(gs);
	}, []);
	const hubGeo = useGeom(
		() =>
			latheZ([
				[0, 0],
				[0.26, 0],
				[0.22, 0.08],
				[0.19, 0.12],
				[0.19, 0.24],
				[0.17, 0.27],
				[0, 0.27],
			]),
		[],
	);
	const faceGeo = useGeom(() => {
		// centred (the wood shader works in local coordinates, which must stay inside the log)
		return new THREE.BoxGeometry(MW, MY1 - MY0, MT);
	}, []);
	const barsGeo = useGeom(
		() =>
			mergeAll(
				[-xBar, xBar].map((x) => {
					const g = rodZ(RB, -BL, 0, 20);
					g.translate(x, 0, 0);
					return g;
				}),
			),
		[],
	);
	const { rod, thread } = useScrewGeo(SL, RS, 0.08);
	const leverGeo = useGeom(
		() =>
			flatGeo(
				[
					[-0.05, -0.05],
					[0.08, -0.05],
					[0.48, 0.0],
					[0.52, 0.05],
					[0.46, 0.08],
					[0.05, 0.05],
					[-0.05, 0.05],
				],
				0.05,
				0,
				{ bevel: 0.012 },
			),
		[],
	);
	const turn = ((op / 0.08) * PI * 2) % (PI * 2);
	const jawPos: Vec3 = [0, 0, zJ + JT / 2];
	const screwPos: Vec3 = [0, yScrew, zHub + 0.27];
	const barsPos: Vec3 = [0, yBar, zJ + JT];
	const handlePos: Vec3 = [0.45, yScrew, zHub + 0.16];
	const leverPos: Vec3 = [0.75, JH, zJ + 0.05];
	const frontFace: Vec3 = [0, 0, zF0 + MT / 2];
	return (
		<group position={[0, 0, -0.6]}>
			{!noBench &&
				// glued-up bench top: 4 strips of 80 mm
				[0, 1, 2, 3].map((i) => (
					<mesh
						key={i}
						position={[0, (SY0 + SY1) / 2, -0.4 - i * 0.8]}
						castShadow
						receiveShadow
					>
						<boxGeometry args={[6, SY1 - SY0, 0.8]} />
						<WoodMat species={species} axis="x" seed={7 + i * 3} />
					</mesh>
				))}
			<Part {...common("machoire_fixe", true)}>
				<mesh
					ref={rearRef}
					geometry={plateGeo}
					position={[0, 0, -JT / 2]}
					castShadow
				>
					<Mat k="iron" />
				</mesh>
				<mesh geometry={rearGeo} castShadow>
					<Mat k="iron" />
				</mesh>
				<mesh geometry={boltGeo}>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("mors_fixe")}
				position={[0, 0, MT / 2]}
				explodeOffset={[-3.6, -MY0, 0.6]}
			>
				<mesh
					geometry={faceGeo}
					position={[0, (MY0 + MY1) / 2, 0]}
					castShadow
					receiveShadow
				>
					<WoodMat species={species} axis="x" seed={2} />
				</mesh>
			</Part>
			<Part
				{...common("machoire_mobile")}
				position={jawPos}
				explodeOffset={[-1.2, 0, 1.3 - jawPos[2]]}
				delay={40}
			>
				<mesh ref={frontRef} geometry={plateGeo} castShadow>
					<Mat k="iron" />
				</mesh>
				<mesh geometry={hubGeo} position={[0, yScrew, JT / 2]} castShadow>
					<Mat k="iron" />
				</mesh>
			</Part>
			<Part
				{...common("barres")}
				position={barsPos}
				explodeOffset={[1.8, RB - yBar, 2.7 - barsPos[2]]}
				explodeRotation={[0, PI / 2, 0]}
				delay={80}
			>
				<mesh geometry={barsGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("vis")}
				position={screwPos}
				rotation={[0, 0, turn]}
				explodeOffset={[1.9, RS - yScrew, 2.3 - screwPos[2]]}
				explodeRotation={[0, PI / 2, -turn]}
				delay={120}
			>
				<group rotation={[0, -PI / 2, 0]}>
					<mesh geometry={rod} castShadow>
						<Mat k="steel" />
					</mesh>
					<mesh geometry={thread} castShadow>
						<Mat k="steel" />
					</mesh>
				</group>
			</Part>
			<Part
				{...common("levier")}
				position={leverPos}
				explodeOffset={[1.2 - leverPos[0], -leverPos[1], 1.3 - leverPos[2]]}
				delay={160}
			>
				<mesh geometry={leverGeo} castShadow>
					<Mat k="black" />
				</mesh>
			</Part>
			<Part
				{...common("mors_mobile")}
				position={frontFace}
				explodeOffset={[0, -MY0, 0.75 - frontFace[2]]}
				delay={200}
			>
				<mesh
					geometry={faceGeo}
					position={[0, (MY0 + MY1) / 2, 0]}
					castShadow
					receiveShadow
				>
					<WoodMat species={species} axis="x" seed={9} />
				</mesh>
			</Part>
			<Part
				{...common("poignee")}
				position={handlePos}
				explodeOffset={[0.3 - handlePos[0], 0.12 - yScrew, 3.1 - handlePos[2]]}
				delay={240}
			>
				<mesh rotation={[0, 0, PI / 2]} castShadow>
					<cylinderGeometry args={[0.075, 0.075, 3.0, 14]} />
					<Mat k="steel" />
				</mesh>
				{[1, -1].map((s) => (
					<mesh key={s} position={[s * 1.52, 0, 0]} castShadow>
						<sphereGeometry args={[0.12, 14, 10]} />
						<Mat k="steel" />
					</mesh>
				))}
			</Part>
		</group>
	);
}
