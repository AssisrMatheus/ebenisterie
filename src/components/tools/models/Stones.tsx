/**
 * Sharpening: bench stone in its wooden box (boîte à pierre: boîte, pierre, couvercle — C4 fig. 3.23) and
 * a side-clamp honing guide (guide d'affûtage, not described in the school guide) with an optional chisel.
 * Stone frame: long axis along X, sitting in its box on the bench. `grit` sets the colour.
 * Guide frame: the blade points to +X; roller axle along Z; the whole guide + blade tilts to the honing angle
 * so the roller and the edge both touch y = 0 (the stone's top when placed on a stone).
 */
import * as THREE from "three";
import { Mat, Part, roundRect, useGeom, type Vec3, WoodMat } from "../kit";
import {
	flatGeo,
	loftX,
	MM,
	type PartInfo,
	part,
	partProps,
	restFrame,
	SATIN,
	type ToolProps,
	useTweaked,
	warp,
} from "./helpers";

// ---------------------------------------------------------------------------
// Stone
// ---------------------------------------------------------------------------

export interface StoneModelProps extends ToolProps {
	/** grit: 220 grey-brown, 1000 tan/orange, 4000-6000 light, 8000 cream (interpolated) */
	grit?: number;
	/** hollow worn in the middle of the face (mm) — the stone then needs flattening */
	dish?: number;
	/** wet / oiled surface (glossier) */
	wet?: boolean;
	/** show the lid on the box */
	lid?: boolean;
}

export const STONE_PARTS: PartInfo[] = [
	part(
		"pierre",
		"Pierre (à l'huile / à l'eau)",
		"Sharpening stone",
		"Pedra de afiar",
	),
	part("boite", "Boîte à pierre", "Stone box", "Caixa da pedra"),
	part("couvercle", "Couvercle", "Lid", "Tampa"),
];
export const STONE_ASSEMBLY = ["boite", "pierre", "couvercle"];

const GRIT_STOPS: [number, string][] = [
	[120, "#6c6258"],
	[220, "#7d7064"],
	[1000, "#cf8a4c"],
	[4000, "#e6d6bb"],
	[6000, "#ece0c8"],
	[8000, "#f4ecd6"],
];

/** Stone colour for a grit (log-interpolated between the stops). */
export function stoneColor(grit: number) {
	const g = Math.max(
		GRIT_STOPS[0][0],
		Math.min(grit, GRIT_STOPS[GRIT_STOPS.length - 1][0]),
	);
	for (let i = 0; i < GRIT_STOPS.length - 1; i++) {
		const [a, ca] = GRIT_STOPS[i];
		const [b, cb] = GRIT_STOPS[i + 1];
		if (g >= a && g <= b) {
			const t = (Math.log(g) - Math.log(a)) / (Math.log(b) - Math.log(a));
			return `#${new THREE.Color(ca).lerp(new THREE.Color(cb), t).getHexString()}`;
		}
	}
	return GRIT_STOPS[GRIT_STOPS.length - 1][1];
}

export function StoneModel(props: StoneModelProps) {
	const {
		grit = 1000,
		dish = 0,
		wet = false,
		lid = false,
		species = "sugar_maple",
	} = props;
	const common = partProps(props);
	const SL = 2.05;
	const SW = 0.65;
	const ST = 0.25;
	const BL = SL + 0.24;
	const BW = SW + 0.2;
	const floor = 0.12; // box floor thickness → stone bottom
	const wall = 0.3; // box height
	const stoneGeo = useGeom(() => {
		const g = new THREE.BoxGeometry(SL, ST, SW, 24, 1, 6);
		g.translate(0, ST / 2, 0);
		const d = dish * MM;
		return warp(g, (x, y, z) =>
			y > ST - 1e-4
				? [
						0,
						-d * (1 - ((2 * x) / SL) ** 2) * (1 - 0.35 * ((2 * z) / SW) ** 2),
						0,
					]
				: [0, 0, 0],
		);
	}, [dish]);
	const stoneRef = useTweaked({
		color: stoneColor(grit),
		roughness: wet ? 0.28 : 0.9,
		metalness: 0,
	});
	const boxGeo = useGeom(() => {
		const outer = roundRect(BL, BW, 0.06);
		const inner = roundRect(SL + 0.01, SW + 0.01, 0.01);
		return flatGeo(outer, wall - floor, floor, {
			holes: [inner],
			bevel: 0.012,
		});
	}, []);
	const floorGeo = useGeom(
		() => flatGeo(roundRect(BL, BW, 0.06), floor, 0, { bevel: 0.012 }),
		[],
	);
	const lidGeo = useGeom(
		() => flatGeo(roundRect(BL, BW, 0.06), 0.16, 0, { bevel: 0.02 }),
		[],
	);
	const lidOn: Vec3 = [0, floor + ST + 0.005, 0];
	return (
		<group>
			<Part {...common("boite", true)}>
				<mesh geometry={boxGeo} castShadow receiveShadow>
					<WoodMat species={species} axis="x" seed={2} />
				</mesh>
				<mesh geometry={floorGeo} receiveShadow>
					<WoodMat species={species} axis="x" seed={5} />
				</mesh>
			</Part>
			<Part
				{...common("pierre")}
				position={[0, floor, 0]}
				explodeOffset={[0.2, -floor, BW / 2 + SW / 2 + 0.3]}
			>
				<mesh ref={stoneRef} geometry={stoneGeo} castShadow receiveShadow>
					<Mat k="stone" />
				</mesh>
			</Part>
			<Part
				{...common("couvercle")}
				position={lidOn}
				explodeOffset={[-0.1, -lidOn[1], -(BW + 0.3)]}
				hidden={
					!lid &&
					!(props.exploded && !(props.assembled ?? []).includes("couvercle"))
				}
				delay={80}
			>
				<mesh geometry={lidGeo} castShadow>
					<WoodMat species={species} axis="x" seed={7} />
				</mesh>
			</Part>
		</group>
	);
}

// ---------------------------------------------------------------------------
// Honing guide
// ---------------------------------------------------------------------------

export interface HoningGuideModelProps extends ToolProps {
	/** blade projection from the jaws (mm): 38 mm ≈ 25° */
	projection?: number;
	/** clamp a chisel blade (default true) */
	withBlade?: boolean;
	/** blade width (mm) */
	bladeWidth?: number;
}

export const HONING_GUIDE_PARTS: PartInfo[] = [
	part("corps", "Corps (mâchoires)", "Body (jaws)", "Corpo (mandíbulas)"),
	part("rouleau", "Rouleau (roulette)", "Roller", "Rolete"),
	part("vis", "Vis de serrage", "Clamping screw", "Parafuso de aperto"),
	part("lame", "Lame (ciseau)", "Blade (chisel)", "Lâmina (formão)"),
];
export const HONING_GUIDE_ASSEMBLY = ["corps", "rouleau", "lame", "vis"];

const G = { r: 0.11, yb: 0.13, t: 0.04, c: 0.245 };

/** Honing angle (deg) given by the guide for a projection (mm). */
export function honingAngle(projection: number) {
	const A = G.c + projection * MM;
	const B = G.yb + G.t;
	const R0 = Math.hypot(A, B);
	const phi = Math.asin(-G.r / R0) - Math.atan2(B, A);
	return THREE.MathUtils.radToDeg(-phi);
}

export function HoningGuideModel(props: HoningGuideModelProps) {
	const { projection = 38, withBlade = true, bladeWidth = 25 } = props;
	const common = partProps(props);
	const { r, yb, t, c } = G;
	const w = bladeWidth * MM;
	const angle = withBlade ? honingAngle(projection) : 0;
	const phi = THREE.MathUtils.degToRad(-angle);
	const F = restFrame(phi, r);
	const bodyRef = useTweaked(SATIN);
	const bladeRef = useTweaked(SATIN);
	const xe = c + projection * MM; // edge
	const bladeGeo = useGeom(() => {
		const bev = t / Math.tan(THREE.MathUtils.degToRad(Math.max(15, angle)));
		const sec = (h0: number, h1: number): [number, number][] => [
			[h0, -w / 2],
			[h0, w / 2],
			[h1, w / 2],
			[h1, -w / 2],
		];
		return loftX([
			{ x: -0.9, pts: sec(yb, yb + t) },
			{ x: xe - bev, pts: sec(yb, yb + t) },
			{ x: xe, pts: sec(yb + t - 0.0005, yb + t) },
		]);
	}, [xe, w, angle]);
	const jawZ = w / 2 + 0.06;
	const ex = (pos: Vec3, to: Vec3, toRot: Vec3 = [0, 0, 0]) =>
		F.to(pos, [0, 0, 0], to, toRot);
	return (
		<group {...F.group} position={[-0.1, r, 0]}>
			<Part {...common("corps")} {...ex([0, 0, 0], [0, r, 0])}>
				{/* bridge the blade rests on + side jaws + cheeks down to the axle */}
				<mesh ref={bodyRef} position={[0.05, yb - 0.025, 0]} castShadow>
					<boxGeometry args={[0.36, 0.05, 0.62]} />
					<Mat k="steel" />
				</mesh>
				{[1, -1].map((s) => (
					<group key={s}>
						<mesh position={[c - 0.1, yb + 0.05, s * (jawZ + 0.04)]} castShadow>
							<boxGeometry args={[0.2, 0.1, 0.08]} />
							<Mat k="steel" />
						</mesh>
						<mesh position={[0.0, yb / 2 - 0.03, s * 0.2]} castShadow>
							<boxGeometry args={[0.2, yb + 0.02, 0.05]} />
							<Mat k="steel" />
						</mesh>
					</group>
				))}
			</Part>
			<Part
				{...common("rouleau")}
				{...ex([0, 0, 0], [-0.8, r, 0.9])}
				delay={60}
			>
				<mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
					<cylinderGeometry args={[r, r, 0.3, 28]} />
					<Mat k="black" />
				</mesh>
				<mesh rotation={[Math.PI / 2, 0, 0]}>
					<cylinderGeometry args={[0.025, 0.025, 0.46, 10]} />
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("vis")}
				position={[c - 0.1, yb + 0.05, jawZ + 0.08]}
				{...ex(
					[c - 0.1, yb + 0.05, jawZ + 0.08],
					[0.9, 0.09, 0.9],
					[0, Math.PI / 2, 0],
				)}
				delay={120}
			>
				<mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} castShadow>
					<cylinderGeometry args={[0.09, 0.09, 0.07, 20]} />
					<Mat k="brass" />
				</mesh>
				<mesh position={[0, 0, -jawZ]} rotation={[Math.PI / 2, 0, 0]}>
					<cylinderGeometry args={[0.022, 0.022, 2 * jawZ + 0.1, 8]} />
					<Mat k="steel" />
				</mesh>
			</Part>
			{withBlade && (
				<Part
					{...common("lame")}
					{...ex([0, 0, 0], [0.1, -yb, 0.95])}
					delay={180}
				>
					<mesh ref={bladeRef} geometry={bladeGeo} castShadow>
						<Mat k="steel" />
					</mesh>
				</Part>
			)}
		</group>
	);
}
