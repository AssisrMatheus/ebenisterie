/**
 * Striking tools: mallet (maillet: joiner's « menuisier » or turned round « rond », as pictured in the
 * school guide) and hammer (marteau: claw « panne fendue », the guide's hammer, or cross-peen « travers »).
 * Frame: handle along X (head at +X). The tool lies on its side (striking axis along Z) and is tilted so it
 * rests on the head's edge and the handle's butt.
 */
import * as THREE from "three";
import { Mat, Part, useGeom, type Vec3, WoodMat } from "../kit";
import {
	flatGeo,
	latheX,
	loftX,
	ovalSection,
	type PartInfo,
	part,
	partProps,
	restFrame,
	restOn,
	restOnProfile,
	SATIN,
	type ToolProps,
	useTweaked,
	warp,
} from "./helpers";

// ---------------------------------------------------------------------------
// Mallet
// ---------------------------------------------------------------------------

export type MalletVariant = "menuisier" | "rond";

export interface MalletModelProps extends ToolProps {
	variant?: MalletVariant;
}

export const MALLET_PARTS: PartInfo[] = [
	part("tete", "Tête", "Head", "Cabeça"),
	part("faces", "Faces de frappe", "Striking faces", "Faces de golpe"),
	part("manche", "Manche", "Handle", "Cabo"),
];
export const ROUND_MALLET_PARTS: PartInfo[] = [
	part("tete", "Tête (cylindrique, tournée)", "Turned head", "Cabeça torneada"),
	part("manche", "Manche (tourné)", "Turned handle", "Cabo torneado"),
];
export const MALLET_ASSEMBLY = ["tete", "manche"];

export function MalletModel(props: MalletModelProps) {
	if (props.variant === "rond") return <RoundMallet {...props} />;
	return <JoinersMallet {...props} />;
}

function JoinersMallet(props: MalletModelProps) {
	const { species = "american_beech" } = props;
	const common = partProps(props);
	const HX = 1.0; // head along the handle
	const HY = 0.65; // head thickness (lying)
	const zOut = 0.78; // half length at the outer (top) side
	const zIn = 0.7; // half length at the grip side: the faces converge toward the wrist
	const xh = 2.3; // head centre
	const yA = HY / 2;
	const headGeo = useGeom(
		() =>
			flatGeo(
				[
					[-HX / 2, -zIn],
					[HX / 2, -zOut],
					[HX / 2, zOut],
					[-HX / 2, zIn],
				],
				HY,
				-HY / 2,
				{ bevel: 0.05 },
			),
		[],
	);
	const faceGeo = useGeom(
		() => new THREE.PlaneGeometry(HX - 0.12, HY - 0.12),
		[],
	);
	const faceAng = Math.atan2(zOut - zIn, HX);
	const handleGeo = useGeom(() => {
		const secs = [
			{ x: -2.55, s: [0.14, 0.19] },
			{ x: -2.45, s: [0.145, 0.195] },
			{ x: -2.0, s: [0.13, 0.17] },
			{ x: -1.0, s: [0.12, 0.16] },
			{ x: -0.3, s: [0.125, 0.17] },
			{ x: 0.5, s: [0.135, 0.19] },
		];
		return loftX(
			secs.map(({ x, s }) => ({
				x,
				pts: ovalSection(s[0], s[1], 20, 0, 0, 3),
			})),
			{ smooth: true },
		);
	}, []);
	// handle axis at y = yA; rest on the head's inner bottom edge + the butt
	const [tilt, lift] = restOn([xh - 2.5, yA - 0.145], [xh - HX / 2, 0]);
	const F = restFrame(tilt, lift);
	const headPos: Vec3 = [xh, yA, 0];
	const man = F.to(headPos, [0, 0, 0], [-0.6, 0.145, 1.2]);
	return (
		<group {...F.group} position={[-1.1, lift, 0]}>
			<Part {...common("tete", true)} position={headPos}>
				<mesh geometry={headGeo} castShadow receiveShadow>
					<WoodMat species={species} axis="z" seed={3} />
				</mesh>
			</Part>
			<Part {...common("faces", true)} position={headPos}>
				{[1, -1].map((s) => (
					<mesh
						key={s}
						geometry={faceGeo}
						position={[0, 0, s * (zIn + zOut) * 0.5 + s * 0.001]}
						rotation={[0, s > 0 ? -faceAng : Math.PI + faceAng, 0]}
					>
						<WoodMat species={species} axis="z" seed={8} />
					</mesh>
				))}
			</Part>
			<Part {...common("manche")} position={headPos} {...man}>
				<mesh geometry={handleGeo} castShadow>
					<WoodMat species={species} axis="x" seed={6} />
				</mesh>
			</Part>
		</group>
	);
}

function RoundMallet(props: MalletModelProps) {
	const { species = "sugar_maple" } = props;
	const common = partProps(props);
	// head: turned cylinder, slightly barrel-shaped, coaxial with the handle
	const head: [number, number][] = [
		[0, 0],
		[0.36, 0],
		[0.42, 0.03],
		[0.45, 0.3],
		[0.46, 0.7],
		[0.45, 1.1],
		[0.4, 1.2],
		[0, 1.22],
	];
	const handle: [number, number][] = [
		[0, -1.25],
		[0.12, -1.25],
		[0.15, -1.2],
		[0.16, -1.05],
		[0.13, -0.6],
		[0.12, -0.25],
		[0.14, -0.04],
		[0.1, -0.02],
		[0.1, 0.6],
		[0, 0.61],
	];
	const headGeo = useGeom(() => latheX(head, 40), []);
	const handleGeo = useGeom(() => latheX(handle, 28), []);
	const [tilt, lift] = restOnProfile(
		[1.1, -0.45],
		handle.map(([r, x]) => [x, r]),
	);
	const F = restFrame(tilt, lift);
	const man = F.to([0, 0, 0], [0, 0, 0], [-0.3, 0.16, 1.0]);
	return (
		<group {...F.group}>
			<Part {...common("tete", true)}>
				<mesh geometry={headGeo} castShadow receiveShadow>
					<WoodMat species={species} axis="x" seed={3} />
				</mesh>
			</Part>
			<Part {...common("manche")} {...man}>
				<mesh geometry={handleGeo} castShadow>
					<WoodMat species={species} axis="x" seed={6} />
				</mesh>
			</Part>
		</group>
	);
}

// ---------------------------------------------------------------------------
// Hammer
// ---------------------------------------------------------------------------

export type HammerVariant = "fendue" | "travers";

export interface HammerModelProps extends ToolProps {
	/** « fendue » = claw hammer (panne fendue, pulls nails; the guide's hammer), « travers » = cross-peen */
	variant?: HammerVariant;
}

export const HAMMER_PARTS: PartInfo[] = [
	part("tete", "Tête", "Head", "Cabeça"),
	part("table", "Table (face de frappe)", "Face", "Face (mesa)"),
	part("panne", "Panne fendue (arrache-clou)", "Claw", "Unha (orelha)"),
	part("manche", "Manche", "Handle", "Cabo"),
	part("coin", "Coin", "Wedge", "Cunha"),
];
export const CROSS_PEEN_PARTS: PartInfo[] = HAMMER_PARTS.map((p) =>
	p.id === "panne"
		? part("panne", "Panne (en travers)", "Cross peen", "Pena")
		: p,
);
export const HAMMER_ASSEMBLY = ["tete", "manche", "coin"];

const chamfered = (hy: number, hz: number, c: number): [number, number][] => [
	[-hy + c, -hz],
	[hy - c, -hz],
	[hy, -hz + c],
	[hy, hz - c],
	[hy - c, hz],
	[-hy + c, hz],
	[-hy, hz - c],
	[-hy, -hz + c],
];

export function HammerModel(props: HammerModelProps) {
	const { species = "white_ash", variant = "fendue" } = props;
	const claw = variant === "fendue";
	const common = partProps(props);
	const H = 0.125; // head half section
	const xh = 2.1; // head (eye) centre along the handle
	const yA = H;
	const headRef = useTweaked(SATIN);
	const panneRef = useTweaked(SATIN);
	// head built along local X, then turned so its length runs along world Z (face at +Z, peen/claw at −Z)
	const headGeo = useGeom(() => {
		const g = loftX(
			claw
				? [
						{ x: -0.2, pts: chamfered(H * 0.9, H * 0.85, 0.03) },
						{ x: -0.12, pts: chamfered(H, H, 0.03) },
						{ x: 0.12, pts: chamfered(H, H, 0.03) },
						{ x: 0.24, pts: chamfered(H * 0.7, H * 0.7, 0.03) },
						{ x: 0.44, pts: chamfered(H * 0.78, H * 0.78, 0.035) },
						{ x: 0.5, pts: chamfered(H * 0.95, H * 0.95, 0.05) },
					]
				: [
						{ x: -0.22, pts: chamfered(H * 0.95, H * 0.8, 0.02) },
						{ x: -0.12, pts: chamfered(H, H, 0.025) },
						{ x: 0.12, pts: chamfered(H, H, 0.025) },
						{ x: 0.25, pts: chamfered(H * 0.85, H * 0.85, 0.03) },
						{ x: 0.42, pts: chamfered(H * 0.9, H * 0.9, 0.03) },
						{ x: 0.5, pts: chamfered(H, H, 0.035) },
					],
		);
		g.rotateY(-Math.PI / 2);
		return g;
	}, [claw]);
	const tableGeo = useGeom(() => {
		const k = claw ? 0.95 : 1;
		const g = loftX([
			{ x: 0.5, pts: chamfered(H * k, H * k, claw ? 0.05 : 0.035) },
			{
				x: 0.535,
				pts: chamfered(H * 0.93 * k, H * 0.93 * k, claw ? 0.055 : 0.04),
			},
			{
				x: 0.55,
				pts: chamfered(H * 0.8 * k, H * 0.8 * k, claw ? 0.045 : 0.035),
			},
		]);
		g.rotateY(-Math.PI / 2);
		return g;
	}, [claw]);
	const panneGeo = useGeom(() => {
		if (!claw) {
			const g = loftX([
				{ x: -0.62, pts: chamfered(H * 0.9, 0.012, 0.004) },
				{ x: -0.5, pts: chamfered(H * 0.9, H * 0.35, 0.01) },
				{ x: -0.22, pts: chamfered(H * 0.95, H * 0.8, 0.02) },
			]);
			g.rotateY(-Math.PI / 2);
			return g;
		}
		// split claw: two prongs lofted along s, then bent on an arc curling toward the handle (−X)
		const L = 0.62;
		const Rc = 0.5;
		const prong = (side: number) => {
			const secs = [];
			for (let i = 0; i <= 10; i++) {
				const s = (i / 10) * L;
				const u = s / L;
				const gap = 0.012 + 0.045 * u; // V slot widening toward the tips
				const hy = (H * 0.9 - gap) / 2;
				const hz = H * 0.85 * (1 - 0.8 * u) + 0.008;
				const cy = side * (gap + hy);
				secs.push({
					x: s,
					pts: chamfered(hy, hz, Math.min(0.012, hz * 0.4)).map(
						([y, z]) => [y + cy, z] as [number, number],
					),
				});
			}
			return loftX(secs);
		};
		const bend = (g: THREE.BufferGeometry) =>
			warp(g, (s, y, z) => {
				const t = s / Rc;
				const px = -(Rc - Rc * Math.cos(t));
				const pz = -0.2 - Rc * Math.sin(t);
				// section z offset along the in-plane normal N = (cos t, 0, −sin t)
				const nx = px + z * Math.cos(t);
				const nz = pz - z * Math.sin(t);
				return [nx - s, 0 * y, nz - z];
			});
		const a = bend(prong(1));
		const b = bend(prong(-1));
		const merged = mergeTwo(a, b);
		a.dispose();
		b.dispose();
		return merged;
	}, [claw]);
	const handleGeo = useGeom(() => {
		const secs = [
			{ x: -2.05, s: [0.105, 0.155] },
			{ x: -1.95, s: [0.11, 0.16] },
			{ x: -1.3, s: [0.1, 0.15] },
			{ x: -0.5, s: [0.08, 0.12] },
			{ x: -0.15, s: [0.085, 0.13] },
			{ x: 0.1, s: [0.09, 0.14] },
			{ x: H + 0.004, s: [0.09, 0.14] },
		];
		return loftX(
			secs.map(({ x, s }) => ({
				x,
				pts: ovalSection(s[0], s[1], 20, 0, 0, 3),
			})),
			{ smooth: true },
		);
	}, []);
	const [tilt, lift] = restOn([xh - 2.05, yA - 0.105], [xh - H, 0]);
	const F = restFrame(tilt, lift);
	const headPos: Vec3 = [xh, yA, 0];
	const man = F.to(headPos, [0, 0, 0], [-0.2 + 0.7, 0.105, 1.0]);
	const coinPos: Vec3 = [xh + H + 0.005, yA, 0];
	const coin = F.to(
		coinPos,
		[0, 0, 0],
		[1.6, 0.015, 0.8],
		[0, 0, -Math.PI / 2],
	);
	const wedgeGeo = useGeom(() => new THREE.BoxGeometry(0.03, 0.02, 0.26), []);
	return (
		<group {...F.group} position={[-1.1, lift, 0]}>
			<Part {...common("tete", true)} position={headPos}>
				<mesh ref={headRef} geometry={headGeo} castShadow receiveShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part {...common("table", true)} position={headPos}>
				<mesh geometry={tableGeo} castShadow>
					<Mat k="blade" />
				</mesh>
			</Part>
			<Part {...common("panne", true)} position={headPos}>
				<mesh ref={panneRef} geometry={panneGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part {...common("manche")} position={headPos} {...man}>
				<mesh geometry={handleGeo} castShadow>
					<WoodMat species={species} axis="x" seed={2} />
				</mesh>
			</Part>
			<Part {...common("coin")} position={coinPos} {...coin} delay={100}>
				<mesh geometry={wedgeGeo} castShadow>
					<Mat k="iron" />
				</mesh>
			</Part>
		</group>
	);
}

function mergeTwo(a: THREE.BufferGeometry, b: THREE.BufferGeometry) {
	const pa = a.getAttribute("position").array as Float32Array;
	const pb = b.getAttribute("position").array as Float32Array;
	const out = new Float32Array(pa.length + pb.length);
	out.set(pa, 0);
	out.set(pb, pa.length);
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.BufferAttribute(out, 3));
	g.computeVertexNormals();
	return g;
}
