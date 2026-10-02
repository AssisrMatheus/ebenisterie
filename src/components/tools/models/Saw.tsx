/**
 * Hand saws. Frame: the blade stands in the XY plane (teeth down, tooth tips at y = 0), toe at +X,
 * handle at −X, blade faces ±Z. Variants: panel saw (égoïne), backsaw / tenon saw (scie à dos),
 * dovetail saw (scie à queue d'aronde), coping saw (scie à chantourner).
 * Teeth are instanced; `set` (avoyage, mm per side) bends alternate teeth left/right. All teeth cut on the
 * push (point toward the toe / away from the handle), as in the school guide, coping saw included.
 */
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { extrude, lathe, Mat, Part, useGeom, type Vec3, WoodMat } from "../kit";
import {
	MM,
	type PartInfo,
	part,
	partProps,
	prism,
	SATIN,
	SATIN_BRASS,
	type ToolProps,
	tubeGeo,
	useInstances,
	useMatTweak,
	useTweaked,
} from "./helpers";

export type SawVariant = "egoine" | "dos" | "queue" | "chantourner";
export type SawTeeth = "rip" | "crosscut";

export interface SawModelProps extends ToolProps {
	variant?: SawVariant;
	/** rip (sens du fil, 0° rake, chisel teeth) or crosscut (travers, 15° rake, knife points) */
	teeth?: SawTeeth;
	/** teeth per inch (pitch = 25.4 / tpi mm) */
	tpi?: number;
	/** set (avoyage) in mm per side */
	set?: number;
	/** visual exaggeration of the set */
	setScale?: number;
	/** coping saw: handle turns applied to tension the blade (0..1) */
	tension?: number;
}

export const SAW_PARTS: PartInfo[] = [
	part("lame", "Lame", "Blade", "Lâmina"),
	part("dents", "Dents (denture)", "Teeth", "Dentes"),
	part("dos", "Dos (pièce de renfort)", "Back (spine)", "Costas (reforço)"),
	part("poignee", "Poignée", "Handle", "Punho"),
	part("vis", "Vis et écrous", "Saw screws (split nuts)", "Parafusos e porcas"),
];
export const COPING_SAW_PARTS: PartInfo[] = [
	part("cadre", "Monture (cadre en U)", "Frame", "Arco (armação)"),
	part("lame", "Lame", "Blade", "Lâmina"),
	part("dents", "Dents", "Teeth", "Dentes"),
	part(
		"goupilles",
		"Goupilles (petites tiges transversales)",
		"Blade pins",
		"Pinos da lâmina",
	),
	part(
		"pivots",
		"Pivots (porte-lame tournants)",
		"Swivelling blade holders",
		"Pivôs (porta-lâmina)",
	),
	part("poignee", "Poignée", "Handle", "Punho"),
];
/** Small backsaw (dovetail): round turned handle on a tang, brass ferrule, no screws (C4: « petits modèles à manche rond »). */
export const DOVETAIL_SAW_PARTS: PartInfo[] = [
	...SAW_PARTS.filter((p) => p.id !== "vis" && p.id !== "poignee"),
	part("virole", "Virole", "Ferrule", "Virola"),
	part("poignee", "Manche rond", "Round (turned) handle", "Cabo redondo"),
];
/** parts list for a variant */
export const sawParts = (v: SawVariant) =>
	v === "chantourner"
		? COPING_SAW_PARTS
		: v === "egoine"
			? SAW_PARTS.filter((p) => p.id !== "dos")
			: v === "queue"
				? DOVETAIL_SAW_PARTS
				: SAW_PARTS;
export const SAW_ASSEMBLY: Record<SawVariant, string[]> = {
	egoine: ["lame", "poignee", "vis"],
	dos: ["lame", "dos", "poignee", "vis"],
	queue: ["lame", "dos", "virole", "poignee"],
	chantourner: ["cadre", "pivots", "lame", "poignee"],
};
export const SAW_DEFAULTS: Record<
	SawVariant,
	{ teeth: SawTeeth; tpi: number }
> = {
	egoine: { teeth: "crosscut", tpi: 10 },
	dos: { teeth: "crosscut", tpi: 13 },
	queue: { teeth: "rip", tpi: 18 },
	chantourner: { teeth: "rip", tpi: 15 },
};

// closed pistol grip, unscaled (≈ 150 × 130 mm); front edge at x ≈ 0.18, bottom at y = 0
const HANDLE: [number, number][] = [
	[0.14, 0.26],
	[0.19, 0.55],
	[0.16, 0.85],
	[0.07, 1.06],
	[-0.12, 1.18],
	[-0.42, 1.2],
	[-0.7, 1.24],
	[-0.93, 1.32],
	[-1.1, 1.28],
	[-1.14, 1.15],
	[-1.02, 1.02],
	[-1.05, 0.8],
	[-1.15, 0.5],
	[-1.27, 0.24],
	[-1.33, 0.07],
	[-1.24, 0.0],
	[-1.02, 0.03],
	[-0.75, 0.1],
	[-0.45, 0.16],
	[-0.15, 0.19],
	[0.06, 0.19],
];
const HOLE: [number, number][] = [
	[-0.3, 0.98],
	[-0.5, 1.03],
	[-0.7, 0.99],
	[-0.8, 0.82],
	[-0.87, 0.55],
	[-0.93, 0.36],
	[-0.82, 0.3],
	[-0.62, 0.33],
	[-0.47, 0.46],
	[-0.35, 0.7],
];

interface SawSpec {
	L: number; // toothline length
	hHeel: number;
	hToe: number;
	T: number; // plate thickness
	back?: { h: number; t: number; mat: "brass" | "steel" };
	/** round turned handle in line with the blade (small dovetail saws) */
	round?: boolean;
	handle: { s: number; x: number; y: number; t: number };
	screws: [number, number][]; // in handle (unscaled) coords
}

const SPECS: Record<Exclude<SawVariant, "chantourner">, SawSpec> = {
	egoine: {
		L: 5.0,
		hHeel: 1.15,
		hToe: 0.62,
		T: 0.009,
		handle: { s: 0.92, x: 0.02, y: 0, t: 0.24 },
		screws: [
			[-0.12, 0.95],
			[-0.22, 0.6],
			[-0.02, 0.35],
		],
	},
	// tenon saw: long, DEEP blade, steel back, closed pistol handle
	dos: {
		L: 3.5,
		hHeel: 1.0,
		hToe: 1.0,
		T: 0.006,
		back: { h: 0.15, t: 0.05, mat: "steel" },
		handle: { s: 0.85, x: 0.02, y: 0.02, t: 0.22 },
		screws: [
			[-0.14, 0.9],
			[-0.1, 0.45],
		],
	},
	// dovetail saw: short, SHALLOW slender blade, brass back, round handle, fine teeth
	queue: {
		L: 2.2,
		hHeel: 0.4,
		hToe: 0.4,
		T: 0.005,
		back: { h: 0.1, t: 0.036, mat: "brass" },
		round: true,
		handle: { s: 0.62, x: 0.03, y: 0, t: 0.19 },
		screws: [
			[-0.14, 0.95],
			[-0.12, 0.6],
		],
	},
};

const S0 = (v: SawVariant | undefined) =>
	SPECS[(v ?? "egoine") as Exclude<SawVariant, "chantourner">];

/** Teeth instanced along the toothline, tips at y = 0; `dir` = +1 cuts on the push (points to +X). */
function Teeth({
	from,
	to,
	tpi,
	kind,
	T,
	set,
	dir = 1,
	yTip = 0,
}: {
	from: number;
	to: number;
	tpi: number;
	kind: SawTeeth;
	T: number;
	set: number;
	dir?: 1 | -1;
	yTip?: number;
}) {
	const p = (25.4 / tpi) * MM;
	const h = p * (kind === "rip" ? 0.62 : 0.55);
	const n = Math.max(2, Math.floor((to - from) / p));
	// one tooth in [0, p] × [0, h]; the cutting face at the leading side
	const geos = useMemo(() => {
		const rake =
			kind === "rip" ? 0 : Math.tan(THREE.MathUtils.degToRad(15)) * h;
		const lead = dir > 0 ? p : 0;
		const back = dir > 0 ? 0 : p;
		const tip = lead - dir * rake;
		const tri: [number, number][] = [
			[back, h * 1.05],
			[lead, h * 1.05],
			[tip, 0],
		];
		if (kind === "rip")
			return [prism(tri, -T / 2, T / 2), prism(tri, -T / 2, T / 2)];
		// crosscut: fleam, the point sits on the outer face (alternating)
		const mk = (side: number) => {
			const zo = (side * T) / 2;
			const zi = (-side * T) / 2;
			return prism(tri, [zi, zi, zo], [zo, zo, zo]);
		};
		return [mk(1), mk(-1)];
	}, [p, h, kind, T, dir]);
	useEffect(
		() => () => {
			for (const g of geos) g.dispose();
		},
		[geos],
	);
	const k = set / h;
	const mats = (side: 1 | -1) => {
		const out: THREE.Matrix4[] = [];
		for (let i = side > 0 ? 0 : 1; i < n; i += 2) {
			const x = from + i * p;
			const s = side * k;
			out.push(
				new THREE.Matrix4().set(
					1,
					0,
					0,
					x,
					0,
					1,
					0,
					yTip,
					0,
					-s,
					1,
					s * h,
					0,
					0,
					0,
					1,
				),
			);
		}
		return out;
	};
	const left = useMemo(() => mats(1), [n, p, from, k, h, yTip]);
	const right = useMemo(() => mats(-1), [n, p, from, k, h, yTip]);
	const rl = useInstances(left);
	const rr = useInstances(right);
	useMatTweak(rl, SATIN);
	return (
		<>
			<instancedMesh
				key={`l${left.length}${kind}`}
				ref={rl}
				args={[geos[0], undefined, left.length]}
				castShadow
			>
				<Mat k="blade" />
			</instancedMesh>
			<instancedMesh
				key={`r${right.length}${kind}`}
				ref={rr}
				args={[geos[1], undefined, right.length]}
				castShadow
			>
				<Mat k="blade" />
			</instancedMesh>
		</>
	);
}

export function SawModel(props: SawModelProps) {
	const { variant = "egoine" } = props;
	if (variant === "chantourner") return <CopingSaw {...props} />;
	return <PanelOrBackSaw {...props} variant={variant} />;
}

function PanelOrBackSaw(
	props: SawModelProps & { variant: Exclude<SawVariant, "chantourner"> },
) {
	const {
		variant,
		set = 0.2,
		setScale = 1,
		species = "american_beech",
	} = props;
	const bladeRef = useTweaked(SATIN);
	const backRef = useTweaked(
		S0(props.variant).back?.mat === "brass" ? SATIN_BRASS : SATIN,
	);
	const d = SAW_DEFAULTS[variant];
	const teeth = props.teeth ?? d.teeth;
	const tpi = props.tpi ?? d.tpi;
	const S = SPECS[variant];
	const common = partProps(props);
	const p = (25.4 / tpi) * MM;
	const ht = p * (teeth === "rip" ? 0.62 : 0.55);
	const xs = 0.12; // first tooth (heel of the toothline)
	const hs = S.handle.s;
	const top = (x: number) =>
		S.hHeel + ((S.hToe - S.hHeel) * (x + 0.35)) / (S.L + 0.35);

	const bladeGeo = useGeom(() => {
		const pts: [number, number][] = [
			[xs, ht],
			[S.L, ht],
			[S.L, S.hToe],
		];
		if (!S.back) {
			const xn = S.L - 0.3;
			pts.push(
				[xn + 0.02, top(xn + 0.02)],
				[xn, top(xn) + 0.035],
				[xn - 0.04, top(xn - 0.04)],
			);
		}
		pts.push([-0.35, S.hHeel], [-0.35, 0.3 * hs], [xs - 0.06, ht]);
		return extrude(pts, S.T);
	}, [variant, ht]);
	const handleGeo = useGeom(
		() =>
			S.round
				? (() => {
						// turned handle: revolve a profile, axis along −X from the heel
						const g = lathe(
							[
								[0, 0],
								[0.1, 0],
								[0.13, 0.12],
								[0.15, 0.45],
								[0.14, 0.8],
								[0.16, 1.02],
								[0.12, 1.12],
								[0, 1.14],
							],
							28,
						);
						g.rotateZ(Math.PI / 2);
						return g;
					})()
				: extrude(
						HANDLE.map(([x, y]) => [x * hs, y * hs]),
						S.handle.t,
						{
							holes: [
								HOLE.map(([x, y]) => [x * hs, y * hs] as [number, number]),
							],
							bevel: 0.035 * hs + 0.01,
							curve: 6,
						},
					),
		[variant],
	);
	// the round handle sits in line with the blade, at mid-depth, behind the heel
	const roundY = S.hHeel * 0.55;
	const backGeo = useGeom(() => {
		if (!S.back) return new THREE.BufferGeometry();
		const b = S.back;
		const g = new THREE.BoxGeometry(S.L + 0.3, b.h, b.t);
		g.translate((S.L + 0.3) / 2 - 0.3, S.hHeel + b.h * 0.3, 0);
		return g;
	}, [variant]);
	const hp: Vec3 = [
		S.handle.x,
		S.handle.y + (S.back ? S.hHeel + S.back.h * 0.8 - 1.2 * hs : 0),
		0,
	];
	const screwHead = S.handle.t / 2 + 0.008;
	const cx = S.round ? -(S.L - 1.55) / 2 : -(S.L - 1.3 * hs) / 2; // centre the whole saw on x
	const lift = Math.max(0, -hp[1]); // a deep handle hanging below the toothline rests on the bench
	const flat: Vec3 = [Math.PI / 2, 0, 0];

	return (
		<group position={[cx, lift, 0]}>
			<Part {...common("lame", true)}>
				<mesh ref={bladeRef} geometry={bladeGeo} castShadow receiveShadow>
					<Mat k="blade" />
				</mesh>
			</Part>
			<Part {...common("dents", true)}>
				<Teeth
					from={xs}
					to={S.L}
					tpi={tpi}
					kind={teeth}
					T={S.T}
					set={set * MM * setScale}
				/>
			</Part>
			{S.back && (
				<Part
					{...common("dos")}
					explodeOffset={[
						1.0,
						S.back.t / 2 - S.hHeel - S.back.h * 0.3 - lift,
						0.45,
					]}
					explodeRotation={flat}
				>
					<mesh ref={backRef} geometry={backGeo} castShadow>
						<Mat k={S.back.mat} />
					</mesh>
				</Part>
			)}
			{S.round ? (
				<>
					<Part
						{...common("virole")}
						position={[-0.35, roundY, 0]}
						explodeOffset={[-0.2, 0.1 - roundY - lift, 0.55]}
					>
						<mesh rotation={[0, 0, Math.PI / 2]} castShadow>
							<cylinderGeometry args={[0.1, 0.11, 0.12, 24]} />
							<Mat k="brass" />
						</mesh>
					</Part>
					<Part
						{...common("poignee")}
						position={[-0.41, roundY, 0]}
						explodeOffset={[-0.3, 0.16 - roundY - lift, 0.9]}
					>
						<mesh geometry={handleGeo} castShadow>
							<WoodMat species={species} axis="x" seed={5} />
						</mesh>
					</Part>
				</>
			) : (
				<Part
					{...common("poignee")}
					position={hp}
					explodeOffset={[-0.1, S.handle.t / 2 - hp[1] - lift, 0.3]}
					explodeRotation={flat}
				>
					<mesh geometry={handleGeo} castShadow>
						<WoodMat species={species} axis="y" seed={5} />
					</mesh>
				</Part>
			)}
			{!S.round && (
				<Part
					{...common("vis")}
					position={hp}
					explodeOffset={[
						-1.5 * hs - 0.35,
						screwHead + 0.012 - hp[1] - lift,
						0.25,
					]}
					explodeRotation={flat}
					delay={80}
				>
					{S.screws.map(([x, y]) => (
						<group
							key={`${x},${y}`}
							position={[x * hs, y * hs, 0]}
							rotation={[Math.PI / 2, 0, 0]}
						>
							<mesh castShadow>
								<cylinderGeometry
									args={[0.022, 0.022, S.handle.t + 0.01, 10]}
								/>
								<Mat k="brass" />
							</mesh>
							{[1, -1].map((sd) => (
								<group key={sd} position={[0, sd * screwHead, 0]}>
									<mesh castShadow>
										<cylinderGeometry args={[0.06, 0.063, 0.018, 20]} />
										<Mat k="brass" />
									</mesh>
									<mesh position={[0, sd * 0.009, 0]}>
										<boxGeometry args={[0.1, 0.004, 0.012]} />
										<Mat k="black" />
									</mesh>
								</group>
							))}
						</group>
					))}
				</Part>
			)}
		</group>
	);
}

// ---------------------------------------------------------------------------
// Coping saw (scie à chantourner)
// ---------------------------------------------------------------------------

function CopingSaw(props: SawModelProps) {
	const {
		set = 0.1,
		setScale = 1,
		species = "american_beech",
		tension = 0.5,
	} = props;
	const bladeRef = useTweaked(SATIN);
	const teeth = props.teeth ?? "rip";
	const tpi = props.tpi ?? 15;
	const common = partProps(props);
	const R = 0.15; // handle radius → blade axis height
	const yb = R; // blade centre line
	const BL = 1.65; // blade length (pin to pin)
	const BH = 0.03;
	const BT = 0.005;
	const throat = 1.25;
	const xf = BL / 2; // frame ends
	const frameGeo = useGeom(
		() =>
			tubeGeo(
				[
					[-xf - 0.02, yb + 0.06, 0],
					[-xf - 0.08, yb + 0.35, 0],
					[-xf - 0.1, yb + throat - 0.25, 0],
					[-xf + 0.05, yb + throat, 0],
					[0, yb + throat + 0.03, 0],
					[xf - 0.05, yb + throat, 0],
					[xf + 0.1, yb + throat - 0.25, 0],
					[xf + 0.08, yb + 0.35, 0],
					[xf + 0.02, yb + 0.06, 0],
				],
				0.032,
				{ segments: 96, radial: 10 },
			),
		[],
	);
	const bladeGeo = useGeom(() => {
		const g = new THREE.BoxGeometry(BL + 0.06, BH, BT);
		g.translate(0, BH / 2, 0);
		return g;
	}, []);
	const handleGeo = useGeom(
		() =>
			lathe([
				[0, 0],
				[0.085, 0],
				[0.1, 0.03],
				[0.13, 0.18],
				[0.15, 0.45],
				[0.14, 0.72],
				[0.12, 0.88],
				[0.09, 0.97],
				[0, 1.0],
			]),
		[],
	);
	const yBladeBottom = yb - BH / 2;
	const hx = -xf - 0.12; // handle front
	const flat: Vec3 = [Math.PI / 2, 0, 0];
	const turn = tension * Math.PI * 4;
	return (
		<group>
			<Part {...common("cadre", true)}>
				<mesh geometry={frameGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part
				{...common("pivots")}
				explodeOffset={[0, 0.03 - yb, 0.55]}
				delay={60}
			>
				{[-1, 1].map((sd) => (
					<group
						key={sd}
						position={[sd * (xf + 0.03), yb, 0]}
						rotation={[0, 0, Math.PI / 2]}
					>
						<mesh castShadow>
							<cylinderGeometry args={[0.025, 0.025, 0.16, 12]} />
							<Mat k="steel" />
						</mesh>
						{/* swivel lever */}
						<mesh position={[0, sd * 0.02, 0]} rotation={[0, 0, 0]} castShadow>
							<boxGeometry args={[0.012, 0.03, 0.1]} />
							<Mat k="steel" />
						</mesh>
					</group>
				))}
			</Part>
			<Part
				{...common("lame")}
				position={[0, yBladeBottom, 0]}
				explodeOffset={[0, BT / 2 - yBladeBottom, 0.35]}
				explodeRotation={flat}
				delay={120}
			>
				<mesh ref={bladeRef} geometry={bladeGeo} castShadow>
					<Mat k="blade" />
				</mesh>
			</Part>
			<Part
				{...common("dents", true)}
				position={[0, yBladeBottom, 0]}
				explodeOffset={[0, BT / 2 - yBladeBottom, 0.35]}
				explodeRotation={flat}
				exploded={common("lame").exploded}
				delay={120}
			>
				<Teeth
					from={-BL / 2 + 0.02}
					to={BL / 2 - 0.02}
					tpi={tpi}
					kind={teeth}
					T={BT}
					set={set * MM * setScale}
					dir={1}
					yTip={-(25.4 / tpi) * MM * 0.6}
				/>
			</Part>
			<Part
				{...common("goupilles", true)}
				position={[0, yb, 0]}
				explodeOffset={[0, BT / 2 - yBladeBottom, 0.35]}
				explodeRotation={flat}
				exploded={common("lame").exploded}
				delay={120}
			>
				{[-1, 1].map((sd) => (
					<mesh
						key={sd}
						position={[sd * (BL / 2 + 0.01), 0, 0]}
						rotation={[Math.PI / 2, 0, 0]}
						castShadow
					>
						<cylinderGeometry args={[0.008, 0.008, 0.05, 8]} />
						<Mat k="steel" />
					</mesh>
				))}
			</Part>
			<Part
				{...common("poignee")}
				position={[hx, yb, 0]}
				rotation={[turn, 0, Math.PI / 2]}
				explodeOffset={[-0.2, R - yb, 0.9]}
				explodeRotation={[-turn, 0, 0]}
				delay={180}
			>
				<mesh geometry={handleGeo} castShadow>
					<WoodMat species={species} axis="y" seed={6} />
				</mesh>
				{/* ferrule */}
				<mesh position={[0, 0.02, 0]}>
					<cylinderGeometry args={[0.1, 0.1, 0.05, 20]} />
					<Mat k="brass" />
				</mesh>
			</Part>
		</group>
	);
}
