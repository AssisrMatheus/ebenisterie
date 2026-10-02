/**
 * Marking knife (couteau à tracer, single bevel) and spokeshave (vastringue, as in the school guide:
 * metal body, two straight in-line handles with a hole at each end, small sole, blade in the centre).
 * Knife frame: lying flat (flat face down), tip at +X, tilted to rest on the tip and the handle.
 * Spokeshave frame: sole on the bench (y = 0), handles along X, cutting toward +Z; the blade sits bevel
 * down on a 40° bed and projects `depth` mm below the sole.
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
import {
	convexMesh,
	deg,
	flatGeo,
	MM,
	type PartInfo,
	part,
	partProps,
	POLISHED,
	restFrame,
	restOn,
	SATIN,
	type ToolProps,
	useTweaked,
} from "./helpers";

// ---------------------------------------------------------------------------
// Marking knife
// ---------------------------------------------------------------------------

export interface MarkingKnifeModelProps extends ToolProps {
	/** bevel angle (deg) */
	bevel?: number;
}

export const KNIFE_PARTS: PartInfo[] = [
	part("lame", "Lame", "Blade", "Lâmina"),
	part(
		"plat",
		"Face plate (contre la règle)",
		"Flat face (against the rule)",
		"Face plana",
	),
	part(
		"biseau",
		"Biseau (d'un seul côté)",
		"Bevel (single side)",
		"Bisel (de um só lado)",
	),
	part("manche", "Manche (plaquettes)", "Handle (scales)", "Cabo (plaquetas)"),
	part("rivets", "Rivets", "Rivets", "Rebites"),
];

export function MarkingKnifeModel(props: MarkingKnifeModelProps) {
	const { bevel = 25, species = "black_walnut" } = props;
	const common = partProps(props);
	const T = 0.03; // blade thickness
	const ST = 0.045; // scale thickness
	const W = 0.11; // half width
	const yB = ST; // blade bottom (flat face)
	const P: [number, number] = [0.4, -W]; // skew edge ends (x, z)
	const Q: [number, number] = [0.64, W];
	const bladeRef = useTweaked(SATIN);
	const bevelRef = useTweaked(POLISHED);
	const geo = (() => {
		const dx = Q[0] - P[0];
		const dz = Q[1] - P[1];
		const len = Math.hypot(dx, dz);
		const nx = -dz / len; // inward normal x component
		const bw = T / Math.tan(deg(bevel));
		const s = bw / Math.abs(nx);
		return { s };
	})();
	const bladeGeo = useGeom(
		() =>
			flatGeo(
				[
					[-1.1, -0.085],
					[0, -0.085],
					[0, -W],
					[P[0] - geo.s, -W],
					[Q[0] - geo.s, W],
					[0, W],
					[0, 0.085],
					[-1.1, 0.085],
				],
				T,
				yB,
			),
		[geo.s],
	);
	const bevelGeo = useGeom(() => {
		const y0 = yB;
		const y1 = yB + T;
		const v: Vec3[] = [
			[P[0], y0, P[1]],
			[Q[0], y0, Q[1]],
			[P[0] - geo.s, y0, P[1]],
			[Q[0] - geo.s, y0, Q[1]],
			[P[0] - geo.s, y1, P[1]],
			[Q[0] - geo.s, y1, Q[1]],
		];
		return convexMesh(v, [
			[0, 1, 3, 2],
			[2, 3, 5, 4],
			[0, 1, 5, 4],
			[0, 2, 4],
			[1, 3, 5],
		]);
	}, [geo.s]);
	const scaleGeo = useGeom(
		() => flatGeo(roundRect(1.2, 0.24, 0.1, -0.6, 0), ST, 0, { bevel: 0.015 }),
		[],
	);
	const [tilt, lift] = restOn([0, 0], [Q[0], yB]);
	const F = restFrame(tilt, lift);
	return (
		<group {...F.group} position={[0.25, lift, 0]}>
			<Part {...common("lame", true)}>
				<mesh ref={bladeRef} geometry={bladeGeo} castShadow receiveShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part {...common("biseau", true)}>
				<mesh ref={bevelRef} geometry={bevelGeo} castShadow>
					<Mat k="blade" />
				</mesh>
			</Part>
			{/* the flat face (seen from below), for taps / highlight */}
			<Part {...common("plat", true)}>
				<mesh
					position={[(P[0] - geo.s) / 2 + 0.01, yB - 0.0006, 0]}
					rotation={[Math.PI / 2, 0, 0]}
				>
					<planeGeometry args={[P[0] - geo.s - 0.02, 2 * W * 0.98]} />
					<Mat k="blade" />
				</mesh>
			</Part>
			<Part {...common("manche", true)}>
				{[0, ST + T].map((y) => (
					<mesh
						key={y}
						geometry={scaleGeo}
						position={[0, y, 0]}
						castShadow
						receiveShadow
					>
						<WoodMat species={species} axis="x" seed={y > 0 ? 3 : 5} />
					</mesh>
				))}
			</Part>
			<Part {...common("rivets", true)}>
				{[-0.3, -0.85].map((x) => (
					<mesh key={x} position={[x, ST + T / 2, 0]}>
						<cylinderGeometry args={[0.025, 0.025, 2 * ST + T + 0.004, 12]} />
						<Mat k="brass" />
					</mesh>
				))}
			</Part>
		</group>
	);
}

// ---------------------------------------------------------------------------
// Spokeshave
// ---------------------------------------------------------------------------

export interface SpokeshaveModelProps extends ToolProps {
	/** blade projection below the sole (mm) */
	depth?: number;
	/** visual exaggeration of the projection */
	depthScale?: number;
}

export const SPOKESHAVE_PARTS: PartInfo[] = [
	part("corps", "Corps", "Body", "Corpo"),
	part("poignees", "Poignées", "Handles", "Punhos"),
	part("semelle", "Semelle", "Sole", "Base (sola)"),
	part("lame", "Lame (fer)", "Blade (iron)", "Lâmina (ferro)"),
	part(
		"chapeau",
		"Presseur (chapeau)",
		"Cap iron (lever cap)",
		"Contra-ferro (tampa)",
	),
	part("vis", "Vis de serrage", "Cap thumbscrew", "Parafuso de aperto"),
	part("ecrous", "Écrous de réglage", "Adjusting nuts", "Porcas de ajuste"),
];
export const SPOKESHAVE_ASSEMBLY = ["corps", "lame", "chapeau", "vis"];

export function SpokeshaveModel(props: SpokeshaveModelProps) {
	const { depth = 0.2, depthScale = 1 } = props;
	const common = partProps(props);
	const TH = deg(40); // bed angle
	const BW = 0.54; // blade width
	const BL = 0.5; // blade length along the bed
	const t = 0.03;
	const u = new THREE.Vector3(0, Math.sin(TH), -Math.cos(TH)); // up the bed (y, −z)
	const n = new THREE.Vector3(0, Math.cos(TH), Math.sin(TH)); // bed normal
	const zm = 0.03;
	const E = new THREE.Vector3(0, -depth * MM * depthScale, zm); // edge
	const along = (a: number, b: number) =>
		E.clone().addScaledVector(u, a).addScaledVector(n, b);
	const bladeRef = useTweaked(POLISHED);
	const bladeGeo = useGeom(() => {
		const bev = t / Math.tan(deg(25));
		const outline: [number, number][] = [
			[0, 0],
			[bev, -t],
			[BL, -t],
			[BL, 0],
		];
		const g = extrude(outline, BW);
		g.rotateY(Math.PI / 2);
		return g;
	}, []);
	const capGeo = useGeom(() => {
		const g = extrude(
			[
				[0.1, 0],
				[0.44, 0],
				[0.44, 0.035],
				[0.14, 0.035],
			],
			BW - 0.06,
			{ bevel: 0.008 },
		);
		g.rotateY(Math.PI / 2);
		return g;
	}, []);
	// body: toe in front of the mouth + bed block behind it, extruded along X
	const bodyGeos = useGeom(() => {
		const toBody = (pts: [number, number][]) => {
			// (z, y) profile → extrude along X (width 0.8)
			const g = extrude(
				pts.map(([z, y]) => [-z, y]),
				0.8,
				{ bevel: 0.01 },
			);
			g.rotateY(Math.PI / 2);
			return g;
		};
		const b0 = along(0.08, -t);
		const b1 = along(BL + 0.02, -t);
		const toe = toBody([
			[zm + 0.025, 0.02],
			[0.16, 0.02],
			[0.16, 0.08],
			[zm + 0.03, 0.1],
		]);
		const bed = toBody([
			[b0.z, 0.02],
			[b0.z, b0.y],
			[b1.z, b1.y],
			[b1.z - 0.05, b1.y - 0.04],
			[-0.3, 0.12],
			[-0.3, 0.02],
		]);
		return mergeIndexed([toe, bed]);
	}, [depth, depthScale]);
	const soleGeo = useGeom(() => {
		const a = new THREE.BoxGeometry(0.8, 0.02, 0.16 - zm - 0.025);
		a.translate(0, 0.01, (0.16 + zm + 0.025) / 2);
		const b0 = along(0.08, -t);
		const b = new THREE.BoxGeometry(0.8, 0.02, b0.z + 0.3);
		b.translate(0, 0.01, (b0.z - 0.3) / 2);
		return mergeIndexed([a, b]);
	}, [depth, depthScale]);
	const handleGeo = useGeom(() => {
		const hole: [number, number][] = Array.from({ length: 16 }, (_, i) => [
			0.82 + 0.05 * Math.cos((i / 16) * Math.PI * 2),
			-0.03 + 0.05 * Math.sin((i / 16) * Math.PI * 2),
		]);
		const pts: [number, number][] = [
			[0.38, -0.2],
			[0.62, -0.13],
			[0.78, -0.12],
			[0.9, -0.1],
			[0.94, -0.03],
			[0.9, 0.05],
			[0.78, 0.07],
			[0.62, 0.06],
			[0.38, 0.1],
		];
		return flatGeo(pts, 0.14, 0.03, { holes: [hole], bevel: 0.035 });
	}, []);
	const nutGeo = useGeom(() => {
		const g = new THREE.CylinderGeometry(0.06, 0.06, 0.06, 16);
		return g;
	}, []);
	const bladeRot: Vec3 = [TH, 0, 0];
	const bladePos = E.toArray() as Vec3;
	const capPos = along(0, 0).toArray() as Vec3;
	const screwPos = along(0.3, 0.035).toArray() as Vec3;
	const nutRot: Vec3 = [TH - Math.PI / 2, 0, 0];
	return (
		<group position={[0, 0, 0.05]}>
			<Part {...common("corps", true)}>
				<mesh geometry={bodyGeos} castShadow receiveShadow>
					<Mat k="black" />
				</mesh>
				{/* adjusting-nut studs */}
				{[-0.2, 0.2].map((x) => (
					<mesh
						key={x}
						position={
							along(BL + 0.04, -0.02)
								.setX(x)
								.toArray() as Vec3
						}
						rotation={nutRot}
					>
						<cylinderGeometry args={[0.018, 0.018, 0.14, 8]} />
						<Mat k="steel" />
					</mesh>
				))}
			</Part>
			<Part {...common("semelle", true)}>
				<mesh geometry={soleGeo} receiveShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part {...common("poignees", true)}>
				{[1, -1].map((s) => (
					<mesh key={s} geometry={handleGeo} scale={[s, 1, 1]} castShadow>
						<Mat k="black" />
					</mesh>
				))}
			</Part>
			<Part
				{...common("lame")}
				position={bladePos}
				rotation={bladeRot}
				explodeOffset={[0.1 - bladePos[0], t - bladePos[1], 1.05 - bladePos[2]]}
				explodeRotation={[-TH, 0, 0]}
				delay={120}
			>
				<mesh ref={bladeRef} geometry={bladeGeo} castShadow>
					<Mat k="blade" />
				</mesh>
			</Part>
			<Part
				{...common("chapeau")}
				position={capPos}
				rotation={bladeRot}
				explodeOffset={[-0.9 - capPos[0], -capPos[1], 1.2 - capPos[2]]}
				explodeRotation={[-TH, 0, 0]}
				delay={60}
			>
				<mesh geometry={capGeo} castShadow>
					<Mat k="black" />
				</mesh>
			</Part>
			<Part
				{...common("vis")}
				position={screwPos}
				rotation={[TH, 0, 0]}
				explodeOffset={[
					1.0 - screwPos[0],
					0.02 - screwPos[1],
					0.9 - screwPos[2],
				]}
				explodeRotation={[-TH, 0, 0]}
			>
				<mesh position={[0, 0.03, 0]} castShadow>
					<cylinderGeometry args={[0.075, 0.075, 0.05, 20]} />
					<Mat k="steel" />
				</mesh>
				<mesh position={[0, -0.02, 0]}>
					<cylinderGeometry args={[0.022, 0.022, 0.08, 8]} />
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part {...common("ecrous", true)}>
				{[-0.2, 0.2].map((x) => (
					<mesh
						key={x}
						geometry={nutGeo}
						position={
							along(BL + 0.035, -t / 2)
								.setX(x)
								.toArray() as Vec3
						}
						rotation={nutRot}
						castShadow
					>
						<Mat k="brass" />
					</mesh>
				))}
			</Part>
		</group>
	);
}

function mergeIndexed(list: THREE.BufferGeometry[]) {
	const parts = list.map((g) => (g.index ? g.toNonIndexed() : g));
	let len = 0;
	for (const g of parts) len += g.getAttribute("position").array.length;
	const pos = new Float32Array(len);
	let o = 0;
	for (const g of parts) {
		pos.set(g.getAttribute("position").array as Float32Array, o);
		o += g.getAttribute("position").array.length;
	}
	for (const g of [...list, ...parts]) g.dispose();
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
	g.computeVertexNormals();
	return g;
}
