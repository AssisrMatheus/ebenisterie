/**
 * Clamps without a bar (C4 2.5 « Outils de serrage »):
 *  - SpringClampModel « pince de serrage » (pince à ressort, C4 fig. 2.111): two black plastic arms (branches) with
 *    rubber grips, rivet pivot, steel coil spring (~1 lb), small orange swivel tips (mors pivotants). Lies flat (plane XZ), jaws toward +X, pivot at the origin.
 *    `open` (0..1): 0 = jaws closed (spring at rest), 1 = handles squeezed, jaws open ~55 mm.
 *  - BandClampModel « serre à sangle »: nylon strap (1 po) around 4 corner blocks (coins d'angle) on a mitred frame,
 *    ratchet body (cliquet) with its lever on the front side (+Z). `tension` (0..1), `size` [w, d] (mm, outside of
 *    the frame), `frame` (show the glued frame, default true).
 *  - ToggleClampModel « sauterelle » (serre à gabarit): horizontal toggle clamp, base plate with 4 screw holes, handle,
 *    link plates, U arm with a threaded spindle, nuts and rubber pad. Side view in plane XY, arm toward +X.
 *    `closed` (0..1) drives the 4-bar linkage (1 = clamped, handle down, arm horizontal).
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
	type PartInfo,
	part,
	partProps,
	SATIN,
	type ToolProps,
	tubeGeo,
	useTweaked,
} from "./helpers";
import { arcPts, mergeAll } from "./ScrewClamps";

type P2 = [number, number];
const PI = Math.PI;
const clamp = THREE.MathUtils.clamp;
const MMU = 0.01;

/** Band outline (x, z) around a polyline centre with per-point half widths. */
function bandOutline(center: P2[], hw: number[]): P2[] {
	const left: P2[] = [];
	const right: P2[] = [];
	for (let i = 0; i < center.length; i++) {
		const a = center[Math.max(0, i - 1)];
		const b = center[Math.min(center.length - 1, i + 1)];
		const tx = b[0] - a[0];
		const tz = b[1] - a[1];
		const l = Math.hypot(tx, tz) || 1;
		const nx = -tz / l;
		const nz = tx / l;
		const [x, z] = center[i];
		left.push([x + nx * hw[i], z + nz * hw[i]]);
		right.push([x - nx * hw[i], z - nz * hw[i]]);
	}
	return [...left, ...right.reverse()];
}

/** Interpolated point on a polyline (by x, the polyline must be monotonic in x). */
function atX(center: P2[], x: number): P2 {
	for (let i = 0; i < center.length - 1; i++) {
		const [x0, z0] = center[i];
		const [x1, z1] = center[i + 1];
		if ((x - x0) * (x - x1) <= 0) {
			const t = (x - x0) / (x1 - x0 || 1);
			return [x, z0 + (z1 - z0) * t];
		}
	}
	return center[center.length - 1];
}

/** Rotate (x, z) like a THREE rotation about Y by `a`. */
const rotY = ([x, z]: P2, a: number): P2 => [
	x * Math.cos(a) + z * Math.sin(a),
	-x * Math.sin(a) + z * Math.cos(a),
];

// ---------------------------------------------------------------------------
// Pince de serrage (spring clamp)
// ---------------------------------------------------------------------------

export interface SpringClampModelProps extends ToolProps {
	/** 0 = jaws closed, 1 = handles squeezed (jaws fully open) */
	open?: number;
}

export const SPRING_CLAMP_PARTS: PartInfo[] = [
	part(
		"branche_1",
		"Branche (mâchoire et poignée)",
		"Arm (jaw and sleeved handle)",
		"Braço (mandíbula e cabo revestido)",
	),
	part(
		"branche_2",
		"Deuxième branche (mâchoire et poignée)",
		"Second arm (jaw and handle)",
		"Segundo braço (mandíbula e cabo)",
	),
	part(
		"pivot",
		"Axe de pivot (rivet)",
		"Pivot pin (rivet)",
		"Pino do pivô (rebite)",
	),
	part("ressort", "Ressort", "Spring", "Mola"),
	part(
		"embouts",
		"Mors pivotants (embouts souples)",
		"Swivel soft tips",
		"Pontas giratórias (sapatas macias)",
	),
];
export const SPRING_CLAMP_ASSEMBLY = [
	"branche_1",
	"ressort",
	"branche_2",
	"pivot",
	"embouts",
];

const ARM: P2[] = [
	[0.8, 0.055],
	[0.6, 0.07],
	[0.35, 0.1],
	[0.12, 0.135],
	[0, 0.145],
	[-0.15, 0.165],
	[-0.45, 0.26],
	[-0.75, 0.37],
	[-0.95, 0.44],
];
const ARM_HW = [0.025, 0.03, 0.035, 0.04, 0.04, 0.045, 0.05, 0.05, 0.05];
const SLEEVE_FROM = 3; // index (ARM x ≤ −0.15 … ) sleeve from x = −0.25
const ORANGE = { color: "#e8632b", metalness: 0, roughness: 0.7 };

function armGeo(mirror: boolean, Y0: number, AT: number, sleeveOnly: boolean) {
	const m = (pts: P2[]): P2[] => (mirror ? pts.map(([x, z]) => [x, -z]) : pts);
	if (!sleeveOnly) {
		const arm = flatGeo(m(bandOutline(ARM, ARM_HW)), AT, Y0, { bevel: 0.01 });
		// pivot boss (top layer for the first arm, bottom layer for the second)
		const yb = mirror ? Y0 : Y0 + AT - 0.04;
		const disc: P2[] = arcPts(0, 0, 0.06, 0, 2 * PI, 20).slice(0, 20);
		const boss = flatGeo(m(disc), 0.04, yb, { bevel: 0.006 });
		const bridge = flatGeo(
			m([
				[-0.05, 0],
				[0.05, 0],
				[0.05, 0.14],
				[-0.05, 0.14],
			]),
			0.04,
			yb,
		);
		return mergeAll([arm, boss, bridge]);
	}
	const centre = ARM.slice(SLEEVE_FROM + 2);
	const sleeve = flatGeo(
		m(
			bandOutline(
				[atX(ARM, -0.25), ...centre],
				[0.06, ...ARM_HW.slice(SLEEVE_FROM + 2).map((h) => h + 0.013)],
			),
		),
		AT + 0.024,
		Y0 - 0.012,
		{ bevel: 0.012 },
	);
	return sleeve;
}

export function SpringClampModel(props: SpringClampModelProps) {
	const open = clamp(props.open ?? 0, 0, 1);
	const common = partProps(props);
	const Y0 = 0.012;
	const AT = 0.14;
	const th = open * THREE.MathUtils.degToRad(20);
	const aBody = useGeom(() => armGeo(false, Y0, AT, false), []);
	const bBody = useGeom(() => armGeo(true, Y0, AT, false), []);
	const aSleeve = useGeom(() => armGeo(false, Y0, AT, true), []);
	const bSleeve = useGeom(() => armGeo(true, Y0, AT, true), []);
	const tipRef = useTweaked(ORANGE);
	const tipGeo = useGeom(() => {
		const g = extrude(roundRect(0.15, AT - 0.01, 0.03), 0.032, {
			bevel: 0.008,
		});
		g.translate(0, Y0 + AT / 2, 0);
		return g;
	}, []);
	// spring: coil around the pin + two legs pressing on the handles
	const legLocal: P2 = [-0.45, atX(ARM, -0.45)[1] - 0.063];
	const springGeo = useGeom(() => {
		const la = rotY(legLocal, -th);
		const lb = rotY([legLocal[0], -legLocal[1]], th);
		const yc = Y0 + 0.07;
		const rc = 0.036;
		const a0 = Math.atan2(la[1], la[0]);
		let a1 = Math.atan2(lb[1], lb[0]);
		while (a1 < a0 + 4 * PI) a1 += 2 * PI;
		const n = 90;
		const pts: Vec3[] = [];
		for (let i = 0; i <= n; i++) {
			const a = a0 + ((a1 - a0) * i) / n;
			pts.push([
				rc * Math.cos(a),
				yc - 0.022 + (0.044 * i) / n,
				rc * Math.sin(a),
			]);
		}
		const coil = tubeGeo(pts, 0.007, { segments: n, radial: 6, tension: 0 });
		const legA = tubeGeo([pts[0], [la[0], pts[0][1], la[1]]], 0.007, {
			segments: 2,
			radial: 6,
		});
		const legB = tubeGeo([pts[n], [lb[0], pts[n][1], lb[1]]], 0.007, {
			segments: 2,
			radial: 6,
		});
		return mergeAll([coil, legA, legB]);
	}, [th]);
	const tipA = rotY([0.8, 0.032], -th);
	const tipB = rotY([0.8, -0.032], th);
	const zRow = 0.62;
	return (
		<group position={[0.05, 0, 0]}>
			<Part {...common("branche_1", true)} rotation={[0, -th, 0]}>
				<mesh geometry={aBody} castShadow receiveShadow>
					<Mat k="black" />
				</mesh>
				<mesh geometry={aSleeve} castShadow>
					<Mat k="rubber" />
				</mesh>
			</Part>
			<Part
				{...common("branche_2")}
				rotation={[0, th, 0]}
				explodeOffset={[0, AT + 0.024, -zRow]}
				explodeRotation={[PI, -th, 0]}
				delay={40}
			>
				<mesh geometry={bBody} castShadow>
					<Mat k="black" />
				</mesh>
				<mesh geometry={bSleeve} castShadow>
					<Mat k="rubber" />
				</mesh>
			</Part>
			<Part
				{...common("ressort")}
				explodeOffset={[-0.3, -(Y0 + 0.041), zRow + 0.15]}
				delay={80}
			>
				<mesh geometry={springGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("pivot")}
				position={[0, Y0 + 0.075, 0]}
				explodeOffset={[0.1, 0.03 - Y0 - 0.075, zRow + 0.15]}
				explodeRotation={[0, 0, PI / 2]}
				delay={120}
			>
				<mesh castShadow>
					<cylinderGeometry args={[0.018, 0.018, 0.16, 12]} />
					<Mat k="steel" />
				</mesh>
				<mesh position={[0, 0.082, 0]}>
					<cylinderGeometry args={[0.032, 0.036, 0.012, 16]} />
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("embouts")}
				explodeOffset={[-0.35, -Y0 + 0.01, zRow + 0.15]}
				delay={160}
			>
				<mesh
					ref={tipRef}
					geometry={tipGeo}
					position={[tipA[0], 0, tipA[1] - 0.016]}
					castShadow
				>
					<Mat k="red" />
				</mesh>
				<mesh
					geometry={tipGeo}
					position={[tipB[0], 0, tipB[1] + 0.016]}
					castShadow
				>
					<Mat k="red" />
				</mesh>
			</Part>
		</group>
	);
}

// ---------------------------------------------------------------------------
// Serre à sangle (band clamp)
// ---------------------------------------------------------------------------

export interface BandClampModelProps extends ToolProps {
	/** 0 = slack strap, 1 = pulled tight (lever closed) */
	tension?: number;
	/** outside size of the frame being glued, [w (X), d (Z)] in mm */
	size?: [number, number];
	/** show the mitred frame (default true) */
	frame?: boolean;
}

export const BAND_CLAMP_PARTS: PartInfo[] = [
	part(
		"sangle",
		"Sangle de nylon (1 po)",
		"Nylon strap (1 in)",
		"Cinta de náilon (1 pol)",
	),
	part("cliquet", "Boîtier à cliquet", "Ratchet body", "Corpo da catraca"),
	part("levier", "Levier du cliquet", "Ratchet lever", "Alavanca da catraca"),
	part(
		"coin_1",
		"Coin d'angle (avant gauche)",
		"Corner block (front left)",
		"Canto (frente esquerda)",
	),
	part(
		"coin_2",
		"Coin d'angle (avant droit)",
		"Corner block (front right)",
		"Canto (frente direita)",
	),
	part(
		"coin_3",
		"Coin d'angle (arrière droit)",
		"Corner block (back right)",
		"Canto (trás direita)",
	),
	part(
		"coin_4",
		"Coin d'angle (arrière gauche)",
		"Corner block (back left)",
		"Canto (trás esquerda)",
	),
];
export const BAND_CLAMP_ASSEMBLY = [
	"sangle",
	"coin_1",
	"coin_2",
	"coin_3",
	"coin_4",
];

const STRAP_COLOR = { color: "#ec7a2c", metalness: 0, roughness: 0.8 }; // orange (C4 fig. 2.118)
const BUCKLE = { color: "#e9b92a", metalness: 0.6, roughness: 0.35 }; // yellow metal ratchet

/** Strap ribbon along a path (x, z) with outward normals, width along Y. */
function ribbonGeo(
	path: P2[],
	y0: number,
	y1: number,
	t: number,
	closed: boolean,
) {
	const n = path.length;
	const pos: number[] = [];
	const nrm: number[] = [];
	const idx: number[] = [];
	const cx = path.reduce((s, p) => s + p[0], 0) / n;
	const cz = path.reduce((s, p) => s + p[1], 0) / n;
	const N: P2[] = path.map((p, i) => {
		const a = path[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
		const b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
		let nx = b[1] - a[1];
		let nz = -(b[0] - a[0]);
		const l = Math.hypot(nx, nz) || 1;
		nx /= l;
		nz /= l;
		return closed && nx * (p[0] - cx) + nz * (p[1] - cz) < 0
			? [-nx, -nz]
			: [nx, nz];
	});
	// 4 faces (outer, inner, top, bottom), 2 vertices per section each
	const faces: [number, number, number, number, Vec3 | null][] = [
		[1, y0, 1, y1, null],
		[-1, y1, -1, y0, null],
		[1, y1, -1, y1, [0, 1, 0]],
		[-1, y0, 1, y0, [0, -1, 0]],
	];
	for (const [s0, ya, s1, yb, fn] of faces) {
		const base = pos.length / 3;
		for (let i = 0; i < n; i++) {
			const [x, z] = path[i];
			const [nx, nz] = N[i];
			pos.push(x + (nx * s0 * t) / 2, ya, z + (nz * s0 * t) / 2);
			pos.push(x + (nx * s1 * t) / 2, yb, z + (nz * s1 * t) / 2);
			const v: Vec3 = fn ?? [nx * s0, 0, nz * s0];
			nrm.push(...v, ...v);
		}
		const m = closed ? n : n - 1;
		for (let i = 0; i < m; i++) {
			const j = (i + 1) % n;
			const a = base + 2 * i;
			const b = base + 2 * j;
			idx.push(a, a + 1, b + 1, a, b + 1, b);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
	g.setIndex(idx);
	// make sure triangles face their normals
	const p = g.getAttribute("position");
	const va = new THREE.Vector3();
	const vb = new THREE.Vector3();
	const vc = new THREE.Vector3();
	const nn = g.getAttribute("normal");
	for (let k = 0; k < idx.length; k += 3) {
		va.fromBufferAttribute(p, idx[k]);
		vb.fromBufferAttribute(p, idx[k + 1]);
		vc.fromBufferAttribute(p, idx[k + 2]);
		const fnrm = vb.sub(va).cross(vc.sub(va));
		const vn = new THREE.Vector3().fromBufferAttribute(nn, idx[k]);
		if (fnrm.dot(vn) < 0) {
			const tmp = idx[k + 1];
			idx[k + 1] = idx[k + 2];
			idx[k + 2] = tmp;
		}
	}
	g.setIndex(idx);
	return g;
}

export function BandClampModel(props: BandClampModelProps) {
	const { species = "black_cherry", frame = true } = props;
	const tension = clamp(props.tension ?? 1, 0, 1);
	const size = props.size ?? [450, 320];
	const W = clamp(size[0], 200, 900) * MMU;
	const D = clamp(size[1], 200, 900) * MMU;
	const common = partProps(props);
	const slack = 1 - tension;
	const CT = 0.12; // corner block thickness
	const CA = 0.55; // corner block arm length
	const CH = 0.32; // corner block height
	const ST = 0.016; // strap thickness
	const SY0 = 0.035;
	const SY1 = 0.285;
	const RC = 0.1; // outer radius of the blocks
	const gap = slack * 0.03; // blocks sit loosely on the corners
	const cxC = W / 2 + CT - RC + gap;
	const czC = D / 2 + CT - RC + gap;
	const off = slack * 0.1; // loose loop is bigger
	const R = RC + ST / 2 + off;
	const zF = czC + R; // front strap line
	const bulge = slack * 0.12;
	const BX = 0.5; // half length of the ratchet body
	const loop = useGeom(() => {
		const path: P2[] = [];
		const side = (a: P2, b: P2, nrm: P2, split?: number) => {
			const segs: [P2, P2][] = split
				? [
						[a, [-split, a[1]]],
						[[split, b[1]], b],
					]
				: [[a, b]];
			for (const [p, q] of segs) {
				const N = 24;
				for (let i = 1; i < N; i++) {
					const u = i / N;
					const s =
						bulge *
						Math.sin(PI * u) *
						Math.min(1, Math.hypot(q[0] - p[0], q[1] - p[1]) / 2);
					path.push([
						p[0] + (q[0] - p[0]) * u + nrm[0] * s,
						p[1] + (q[1] - p[1]) * u + nrm[1] * s,
					]);
				}
				if (split && p === a) {
					path.push([-split, a[1]]);
					for (let i = 1; i < 6; i++)
						path.push([-split + (2 * split * i) / 6, a[1]]);
					path.push([split, b[1]]);
				}
			}
		};
		// counter-clockwise seen from above (+X → −Z …): front-right corner first
		path.push(...arcPts(cxC, czC, R, PI / 2, 0, 8)); // front-right corner (from front edge to right edge)
		side([cxC + R, czC], [cxC + R, -czC], [1, 0]);
		path.push(...arcPts(cxC, -czC, R, 0, -PI / 2, 8));
		side([cxC, -czC - R], [-cxC, -czC - R], [0, -1]);
		path.push(...arcPts(-cxC, -czC, R, -PI / 2, -PI, 8));
		side([-cxC - R, -czC], [-cxC - R, czC], [-1, 0]);
		path.push(...arcPts(-cxC, czC, R, PI, PI / 2, 8));
		side([-cxC, czC + R], [cxC, czC + R], [0, 1], BX + 0.05);
		// drop consecutive duplicates
		const clean = path.filter(
			(p, i) =>
				i === 0 ||
				Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) > 1e-4,
		);
		return ribbonGeo(clean, SY0, SY1, ST, true);
	}, [cxC, czC, R, bulge]);
	const tail = useGeom(
		() =>
			ribbonGeo(
				[
					[0.22, zF + 0.1],
					[0.4, zF + 0.075],
					[0.6, zF + 0.07],
					[1.0, zF + 0.07],
					[1.35, zF + 0.075],
				],
				SY0,
				SY1,
				ST,
				false,
			),
		[zF],
	);
	const strapRef = useTweaked(STRAP_COLOR);
	const tailRef = useTweaked(STRAP_COLOR);
	const buckleRef = useTweaked(BUCKLE);
	const leverRef = useTweaked(BUCKLE);
	// corner block (front-right corner, x > 0, z > 0); others are mirrored
	const coinGeo = useGeom(() => {
		const body: P2[] = [
			[-CA, 0],
			[0, 0],
			[0, -CA],
			[CT, -CA],
			...arcPts(CT - RC, CT - RC, RC, 0, PI / 2, 8),
			[-CA, CT],
		];
		const lip: P2[] = [
			[-CA, 0],
			[0, 0],
			[0, -CA],
			[CT + 0.03, -CA],
			...arcPts(CT - RC, CT - RC, RC + 0.03, 0, PI / 2, 8),
			[-CA, CT + 0.03],
		];
		return mergeAll([
			flatGeo(body, SY1 - SY0 + 0.01, SY0 - 0.005, { bevel: 0.01 }),
			flatGeo(lip, 0.03, 0, { bevel: 0.008 }),
			flatGeo(lip, 0.03, CH - 0.03, { bevel: 0.008 }),
		]);
	}, []);
	// wooden frame (the work being glued)
	const FWd = 0.45;
	const FHt = 0.22;
	// each stick is built centred (the wood shader works in local coordinates, which must stay inside the log)
	const sticksX = useGeom(
		() =>
			flatGeo(
				[
					[-W / 2, FWd / 2],
					[W / 2, FWd / 2],
					[W / 2 - FWd, -FWd / 2],
					[-W / 2 + FWd, -FWd / 2],
				],
				FHt,
				-FHt / 2,
			),
		[W],
	);
	const sticksZ = useGeom(
		() =>
			flatGeo(
				[
					[FWd / 2, -D / 2],
					[FWd / 2, D / 2],
					[-FWd / 2, D / 2 - FWd],
					[-FWd / 2, -D / 2 + FWd],
				],
				FHt,
				-FHt / 2,
			),
		[D],
	);
	const sticks: {
		geo: THREE.BufferGeometry;
		pos: Vec3;
		rotY: number;
		axis: "x" | "z";
	}[] = [
		{ geo: sticksX, pos: [0, FHt / 2, D / 2 - FWd / 2], rotY: 0, axis: "x" },
		{ geo: sticksX, pos: [0, FHt / 2, -D / 2 + FWd / 2], rotY: PI, axis: "x" },
		{ geo: sticksZ, pos: [W / 2 - FWd / 2, FHt / 2, 0], rotY: 0, axis: "z" },
		{ geo: sticksZ, pos: [-W / 2 + FWd / 2, FHt / 2, 0], rotY: PI, axis: "z" },
	];
	// ratchet body (steel) around the strap on the front side
	const bodyGeo = useGeom(() => {
		const cheek: P2[] = roundRect(2 * BX, 0.34, 0.06, 0, zF + 0.13);
		return mergeAll([
			flatGeo(cheek, 0.02, 0.025, { bevel: 0.005 }),
			flatGeo(cheek, 0.02, 0.29, { bevel: 0.005 }),
			flatGeo(roundRect(2 * BX, 0.035, 0.01, 0, zF + 0.03), 0.245, 0.045),
		]);
	}, [zF]);
	const gearGeo = useGeom(() => {
		const pts: P2[] = [];
		const nT = 14;
		for (let i = 0; i < nT; i++) {
			const a = (i / nT) * PI * 2;
			const b = ((i + 0.8) / nT) * PI * 2;
			pts.push([0.085 * Math.cos(a), 0.085 * Math.sin(a)]);
			pts.push([0.11 * Math.cos(b), 0.11 * Math.sin(b)]);
		}
		return mergeAll([flatGeo(pts, 0.02, 0.05), flatGeo(pts, 0.02, 0.25)]);
	}, []);
	const spoolX = 0.22;
	const spoolZ = zF + 0.16;
	const lever = useGeom(() => {
		const arm: P2[] = [
			[0.1, 0.07],
			[0.1, -0.07],
			[-0.3, -0.06],
			[-0.62, -0.05],
			[-0.62, 0.05],
			[-0.3, 0.06],
		];
		return mergeAll([flatGeo(arm, 0.02, 0.315), flatGeo(arm, 0.02, 0.002)]);
	}, []);
	const gripGeo = useGeom(
		() =>
			flatGeo(roundRect(0.4, 0.13, 0.05, -0.78, 0), 0.34, 0, { bevel: 0.03 }),
		[],
	);
	const leverAngle = slack * 0.9;
	const corners: { id: string; s: P2 }[] = [
		{ id: "coin_1", s: [-1, 1] },
		{ id: "coin_2", s: [1, 1] },
		{ id: "coin_3", s: [1, -1] },
		{ id: "coin_4", s: [-1, -1] },
	];
	const zRow = zF + 1.25;
	return (
		<group>
			{frame &&
				sticks.map((k, i) => (
					<mesh
						key={`${k.axis}${k.rotY}`}
						geometry={k.geo}
						position={k.pos}
						rotation={[0, k.rotY, 0]}
						castShadow
						receiveShadow
					>
						<WoodMat species={species} axis={k.axis} seed={2 + i * 3} />
					</mesh>
				))}
			<Part {...common("sangle", true)}>
				<mesh ref={strapRef} geometry={loop} castShadow>
					<Mat k="red" />
				</mesh>
				<mesh ref={tailRef} geometry={tail} castShadow>
					<Mat k="red" />
				</mesh>
			</Part>
			<Part {...common("cliquet", true)}>
				<mesh ref={buckleRef} geometry={bodyGeo} castShadow>
					<Mat k="steel" />
				</mesh>
				<mesh geometry={gearGeo} position={[spoolX, 0, spoolZ]} castShadow>
					<Mat k="steel" />
				</mesh>
				<mesh position={[spoolX, 0.16, spoolZ]}>
					<cylinderGeometry args={[0.075, 0.075, 0.26, 20]} />
					<Mat k="black" />
				</mesh>
			</Part>
			<Part
				{...common("levier", true)}
				position={[spoolX, 0, spoolZ]}
				rotation={[0, leverAngle, 0]}
			>
				<mesh ref={leverRef} geometry={lever} castShadow>
					<Mat k="steel" />
				</mesh>
				<mesh geometry={gripGeo} castShadow>
					<Mat k="black" />
				</mesh>
				<mesh position={[0, 0.16, 0]}>
					<cylinderGeometry args={[0.03, 0.03, 0.33, 12]} />
					<Mat k="steel" />
				</mesh>
			</Part>
			{corners.map(({ id, s }, i) => {
				const pos: Vec3 = [s[0] * (W / 2 + gap), 0, s[1] * (D / 2 + gap)];
				// corner position so the footprints (0.67 × 0.67) line up in a row
				const to: Vec3 = [-1.5 + i + s[0] * 0.215, 0, zRow + s[1] * 0.215];
				return (
					<Part
						key={id}
						{...common(id)}
						position={pos}
						explodeOffset={[to[0] - pos[0], 0, to[2] - pos[2]]}
						explodeRotation={[0, 0, 0]}
						delay={i * 50}
					>
						<mesh geometry={coinGeo} scale={[s[0], 1, s[1]]} castShadow>
							<Mat k="black" />
						</mesh>
					</Part>
				);
			})}
		</group>
	);
}

// ---------------------------------------------------------------------------
// Sauterelle (horizontal toggle clamp)
// ---------------------------------------------------------------------------

export interface ToggleClampModelProps extends ToolProps {
	/** 1 = clamped (handle down, arm horizontal), 0 = open (handle and arm up) */
	closed?: number;
}

export const TOGGLE_CLAMP_PARTS: PartInfo[] = [
	part(
		"embase",
		"Semelle (embase vissée sur le gabarit)",
		"Base (mounting plate)",
		"Base (placa de fixação)",
	),
	part("bras", "Bras de serrage", "Clamping arm", "Braço de fixação"),
	part(
		"poignee",
		"Levier (poignée gainée)",
		"Handle (lever)",
		"Punho (alavanca)",
	),
	part("biellette", "Biellettes", "Links", "Bielas"),
	part(
		"tige",
		"Tige filetée (vis de pression)",
		"Threaded spindle",
		"Fuso roscado",
	),
	part("ecrous", "Écrous de réglage", "Adjusting nuts", "Porcas de ajuste"),
	part("patin", "Embout de caoutchouc", "Rubber pad", "Sapata de borracha"),
];
export const TOGGLE_CLAMP_ASSEMBLY = [
	"embase",
	"bras",
	"poignee",
	"biellette",
	"tige",
	"ecrous",
	"patin",
];

// 4-bar linkage (plane XY): handle pivot H and arm pivot A on the base, link from the handle nose L to the arm point K.
const TG = {
	H: [-0.15, 0.32] as P2,
	A: [0.225, 0.38] as P2,
	rL: 0.09,
	n0: 0.2,
	K: [0.05, 0.075] as P2,
	open: 1.75,
};
const TG_L0: P2 = [
	TG.H[0] + TG.rL * Math.cos(TG.n0),
	TG.H[1] + TG.rL * Math.sin(TG.n0),
];
const TG_LINK = Math.hypot(
	TG.A[0] + TG.K[0] - TG_L0[0],
	TG.A[1] + TG.K[1] - TG_L0[1],
);

function toggleSolve(d: number) {
	const L: P2 = [
		TG.H[0] + TG.rL * Math.cos(TG.n0 - d),
		TG.H[1] + TG.rL * Math.sin(TG.n0 - d),
	];
	const rK = Math.hypot(TG.K[0], TG.K[1]);
	const dx = L[0] - TG.A[0];
	const dy = L[1] - TG.A[1];
	const Dd = Math.hypot(dx, dy);
	const a = (rK * rK - TG_LINK * TG_LINK + Dd * Dd) / (2 * Dd);
	const h = Math.sqrt(Math.max(0, rK * rK - a * a));
	const mx = TG.A[0] + (a * dx) / Dd;
	const my = TG.A[1] + (a * dy) / Dd;
	const k1: P2 = [mx + (h * dy) / Dd, my - (h * dx) / Dd];
	const k2: P2 = [mx - (h * dy) / Dd, my + (h * dx) / Dd];
	const K = k1[1] > k2[1] ? k1 : k2;
	const arm =
		Math.atan2(K[1] - TG.A[1], K[0] - TG.A[0]) - Math.atan2(TG.K[1], TG.K[0]);
	return { L, K, arm };
}

export function ToggleClampModel(props: ToggleClampModelProps) {
	const closed = clamp(props.closed ?? 1, 0, 1);
	const common = partProps(props);
	const d = (1 - closed) * TG.open;
	const { L, K, arm } = toggleSolve(d);
	const baseRef = useTweaked(SATIN);
	const baseGeo = useGeom(() => {
		const hole = (x: number, z: number): P2[] =>
			Array.from({ length: 14 }, (_, i) => [
				x + 0.032 * Math.cos((i / 14) * PI * 2),
				z + 0.032 * Math.sin((i / 14) * PI * 2),
			]);
		const plate = flatGeo(roundRect(0.78, 0.44, 0.05, 0.03, 0), 0.035, 0, {
			holes: [
				hole(-0.25, 0.15),
				hole(-0.25, -0.15),
				hole(0.31, 0.15),
				hole(0.31, -0.15),
			],
			bevel: 0.006,
		});
		const up: P2[] = [
			[-0.3, 0.03],
			[0.33, 0.03],
			[0.3, 0.3],
			[0.28, 0.43],
			[0.17, 0.44],
			[0.1, 0.37],
			[-0.08, 0.37],
			[-0.2, 0.39],
			[-0.25, 0.3],
		];
		const sides = [1, -1].map((s) => {
			const g = extrude(up, 0.03, { bevel: 0.006 });
			g.translate(0, 0, s * 0.1);
			return g;
		});
		const pins = [TG.H, TG.A].map(([x, y]) => {
			const g = new THREE.CylinderGeometry(0.022, 0.022, 0.27, 12);
			g.rotateX(PI / 2);
			g.translate(x, y, 0);
			return g;
		});
		return mergeAll([plate, ...sides, ...pins]);
	}, []);
	const armGeo = useGeom(() => {
		const side: P2[] = [
			[-0.06, -0.04],
			[0.1, -0.06],
			[0.35, -0.045],
			[1.0, -0.03],
			[1.03, 0.0],
			[1.0, 0.035],
			[0.35, 0.05],
			[0.12, 0.12],
			[0.02, 0.12],
			[-0.06, 0.04],
		];
		const plates = [1, -1].map((s) => {
			const g = extrude(side, 0.028, { bevel: 0.005 });
			g.translate(0, 0, s * 0.066);
			return g;
		});
		// top web with the spindle slot
		const web = flatGeo(
			[
				[0.35, -0.08],
				[1.0, -0.08],
				[1.02, 0],
				[1.0, 0.08],
				[0.35, 0.08],
			],
			0.02,
			0.02,
			{
				holes: [
					[
						...arcPts(0.9, 0, 0.034, -PI / 2, PI / 2, 6),
						...arcPts(0.62, 0, 0.034, PI / 2, (3 * PI) / 2, 6),
					],
				],
			},
		);
		const pin = new THREE.CylinderGeometry(0.018, 0.018, 0.17, 10);
		pin.rotateX(PI / 2);
		pin.translate(TG.K[0], TG.K[1], 0);
		return mergeAll([...plates, web, pin]);
	}, []);
	const handleGeo = useGeom(() => {
		const out: P2[] = [
			[-0.05, -0.055],
			[0.07, -0.05],
			[0.13, 0.0],
			[0.11, 0.06],
			[0.04, 0.08],
			[-0.1, 0.07],
			[-0.7, 0.1],
			[-0.72, 0.04],
			[-0.12, -0.04],
		];
		const g = extrude(out, 0.07, { bevel: 0.01 });
		const pin = new THREE.CylinderGeometry(0.016, 0.016, 0.1, 10);
		pin.rotateX(PI / 2);
		pin.translate(TG.rL * Math.cos(TG.n0), TG.rL * Math.sin(TG.n0), 0);
		return mergeAll([g, pin]);
	}, []);
	const gripGeo = useGeom(() => {
		const g = new THREE.CapsuleGeometry(0.06, 0.5, 6, 16);
		g.rotateZ(PI / 2);
		return g;
	}, []);
	const linkGeo = useGeom(() => {
		const r = 0.03;
		const pts: P2[] = [
			...arcPts(TG_LINK, 0, r, -PI / 2, PI / 2, 6),
			...arcPts(0, 0, r, PI / 2, (3 * PI) / 2, 6),
		];
		const plates = [1, -1].map((s) => {
			const g = extrude(pts, 0.012);
			g.translate(0, 0, s * 0.046);
			return g;
		});
		return mergeAll(plates);
	}, []);
	const SPL = 0.42;
	const { rod, thread } = useScrewGeo(SPL, 0.03, 0.02);
	const nutGeo = useGeom(
		() => new THREE.CylinderGeometry(0.052, 0.052, 0.035, 6),
		[],
	);
	const padGeo = useGeom(
		() =>
			new THREE.LatheGeometry(
				(
					[
						[0, 0],
						[0.07, 0],
						[0.08, 0.012],
						[0.08, 0.05],
						[0.05, 0.075],
						[0.03, 0.08],
						[0, 0.08],
					] as P2[]
				).map(([r, y]) => new THREE.Vector2(r, y)),
				24,
			),
		[],
	);
	const gripRef = useTweaked({
		color: "#d63a2f",
		metalness: 0,
		roughness: 0.8,
	});
	const armRef = useTweaked(SATIN);
	const handleRef = useTweaked(SATIN);
	const linkRef = useTweaked(SATIN);
	// the spindle sits in the arm slot at local (0.78, 0)
	const ca = Math.cos(arm);
	const sa = Math.sin(arm);
	const onArm = (x: number, y: number): Vec3 => [
		TG.A[0] + x * ca - y * sa,
		TG.A[1] + x * sa + y * ca,
		0,
	];
	const spPos = onArm(0.78, 0);
	const linkAng = Math.atan2(K[1] - L[1], K[0] - L[0]);
	const zRow = 0.6;
	return (
		<group position={[0.15, 0, 0]}>
			<Part {...common("embase", true)}>
				<mesh ref={baseRef} geometry={baseGeo} castShadow receiveShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("bras")}
				position={[TG.A[0], TG.A[1], 0]}
				rotation={[0, 0, arm]}
				explodeOffset={[0.2, 0.06 - TG.A[1], zRow]}
				explodeRotation={[0, 0, -arm]}
			>
				<mesh ref={armRef} geometry={armGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("poignee")}
				position={[TG.H[0], TG.H[1], 0]}
				rotation={[0, 0, -d]}
				explodeOffset={[-0.35, 0.06 - TG.H[1], zRow]}
				explodeRotation={[0, 0, d]}
				delay={40}
			>
				<mesh ref={handleRef} geometry={handleGeo} castShadow>
					<Mat k="steel" />
				</mesh>
				<mesh
					ref={gripRef}
					geometry={gripGeo}
					position={[-0.98, 0.085, 0]}
					rotation={[0, 0, -0.05]}
					castShadow
				>
					<Mat k="red" />
				</mesh>
			</Part>
			<Part
				{...common("biellette")}
				position={[L[0], L[1], 0]}
				rotation={[0, 0, linkAng]}
				explodeOffset={[-0.2 - L[0], 0.03 - L[1], zRow + 0.45]}
				explodeRotation={[PI / 2, 0, -linkAng]}
				delay={80}
			>
				<mesh ref={linkRef} geometry={linkGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("tige")}
				position={spPos}
				rotation={[0, 0, arm]}
				explodeOffset={[0.45 - spPos[0], 0.03 - spPos[1], zRow + 0.45]}
				explodeRotation={[0, 0, -arm - PI / 2]}
				delay={120}
			>
				<group position={[0, 0.16, 0]} rotation={[0, 0, PI / 2]}>
					<mesh geometry={rod} castShadow>
						<Mat k="steel" />
					</mesh>
					<mesh geometry={thread} castShadow>
						<Mat k="steel" />
					</mesh>
				</group>
			</Part>
			<Part
				{...common("ecrous")}
				position={spPos}
				rotation={[0, 0, arm]}
				explodeOffset={[0.9 - spPos[0], 0.015 - spPos[1], zRow + 0.45]}
				explodeRotation={[0, 0, -arm]}
				delay={160}
			>
				{[0.058, 0.0025].map((y) => (
					<mesh key={y} geometry={nutGeo} position={[0, y, 0]} castShadow>
						<Mat k="steel" />
					</mesh>
				))}
			</Part>
			<Part
				{...common("patin")}
				position={spPos}
				rotation={[0, 0, arm]}
				explodeOffset={[1.2 - spPos[0], 0.26 - spPos[1], zRow + 0.45]}
				explodeRotation={[0, 0, -arm]}
				delay={200}
			>
				<mesh geometry={padGeo} position={[0, -0.26, 0]} castShadow>
					<Mat k="rubber" />
				</mesh>
			</Part>
		</group>
	);
}
