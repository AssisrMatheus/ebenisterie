/**
 * Chisels. Frame: axis along X, cutting edge at +X, flat back (dos) down, bevel up. The model is tilted
 * slightly so it rests on its edge and on its handle (lowest point y = 0).
 * Variants: bench chisel « ciseau » (25 mm, side bevels) and mortise chisel « bédane » (10 × 14 mm, thick).
 * `bevel` (primary, deg) and `microBevel` (secondary facet, deg, 0 = none) drive the edge geometry.
 */
import { useMemo } from "react";
import { Mat, Part, useGeom, type Vec3, WoodMat } from "../kit";
import {
	deg,
	handleProfile,
	latheX,
	loftX,
	type PartInfo,
	part,
	partProps,
	restFrame,
	restOnProfile,
	ringX,
	POLISHED,
	SATIN,
	type ToolProps,
	useTweaked,
} from "./helpers";

export type ChiselVariant = "ciseau" | "bedane";

export interface ChiselModelProps extends ToolProps {
	variant?: ChiselVariant;
	/** primary bevel angle (deg), default 25 (bédane 30) */
	bevel?: number;
	/** micro-bevel angle (deg); 0 = none. Drawn with an exaggerated facet (≈ 20 % of the edge thickness) */
	microBevel?: number;
}

export const CHISEL_PARTS: PartInfo[] = [
	part("lame", "Lame", "Blade", "Lâmina"),
	part("biseau", "Biseau (tranchant)", "Bevel (cutting edge)", "Bisel (gume)"),
	part("plat", "Plat (face plane)", "Flat back", "Face plana (costas)"),
	part("collet", "Collet (embase)", "Bolster", "Colar (encosto)"),
	part("soie", "Soie", "Tang", "Espiga"),
	part("virole", "Virole", "Ferrule", "Virola"),
	part("manche", "Manche", "Handle", "Cabo"),
	part("frette", "Frette", "Hoop", "Anel (aro de proteção)"),
];
export const CHISEL_ASSEMBLY = ["lame", "virole", "manche", "frette"];

interface Spec {
	L: number; // blade length from the neck to the edge
	w: number;
	t0: number; // thickness at the neck
	t1: number; // thickness near the edge
	side: number; // side bevel (fraction of the thickness)
	bevel: number;
	R: number; // handle max radius
	oval: number; // handle z / y
}
const SPECS: Record<ChiselVariant, Spec> = {
	ciseau: {
		L: 1.25,
		w: 0.25,
		t0: 0.055,
		t1: 0.042,
		side: 0.7,
		bevel: 25,
		R: 0.15,
		oval: 1,
	},
	bedane: {
		L: 1.5,
		w: 0.1,
		t0: 0.15,
		t1: 0.14,
		side: 0,
		bevel: 30,
		R: 0.17,
		oval: 0.82,
	},
};

export function ChiselModel(props: ChiselModelProps) {
	const { variant = "ciseau", species = "white_ash", microBevel = 0 } = props;
	const S = SPECS[variant];
	const bevel = props.bevel ?? S.bevel;
	const common = partProps(props);
	const bladeRef = useTweaked(SATIN);
	const bevelRef = useTweaked(POLISHED);
	const yb = -S.t0 / 2; // flat back
	const xe = S.L; // edge
	const land = S.side > 0 ? 0.25 * S.t1 : 0;

	// cross-section of the blade at thickness t (h ≤ t: cut by the bevel)
	const sec = (w: number, t: number, h = t): [number, number][] => {
		const sb = S.side * t * 0.8;
		const l = Math.min(land, h);
		const zTop =
			h > land ? w / 2 - (sb * (h - land)) / Math.max(1e-6, t - land) : w / 2;
		return [
			[yb, -w / 2],
			[yb, w / 2],
			[yb + l, w / 2],
			[yb + h, zTop],
			[yb + h, -zTop],
			[yb + l, -w / 2],
		];
	};
	const tAt = (x: number) => S.t0 + ((S.t1 - S.t0) * x) / S.L;
	const geo = useMemo(() => {
		const tE = S.t1;
		const m = microBevel > 0 ? 0.2 * tE : 0;
		const xm = microBevel > 0 ? xe - m / Math.tan(deg(microBevel)) : xe;
		const xs = xm - (tE - m) / Math.tan(deg(bevel));
		return { xs, xm, m, tE };
	}, [bevel, microBevel, S]);
	const bladeGeo = useGeom(() => {
		const neckW = variant === "ciseau" ? 0.1 : S.w;
		return loftX([
			{ x: 0.0, pts: sec(Math.min(neckW, 0.07), tAt(0) * 0.8) },
			{ x: 0.1, pts: sec(neckW + (S.w - neckW) * 0.6, tAt(0.1)) },
			{ x: 0.2, pts: sec(S.w, tAt(0.2)) },
			{ x: geo.xs, pts: sec(S.w, tAt(geo.xs)) },
		]);
	}, [variant, geo.xs]);
	const bevelGeo = useGeom(() => {
		const t = tAt(geo.xs);
		const secs = [{ x: geo.xs, pts: sec(S.w, t) }];
		if (geo.m > 0) secs.push({ x: geo.xm, pts: sec(S.w, t, geo.m) });
		secs.push({ x: xe, pts: sec(S.w, t, 0) });
		return loftX(secs);
	}, [variant, geo.xs, geo.xm, geo.m]);
	const neckGeo = useGeom(
		() =>
			latheX([
				[0.0, -0.33],
				[0.07, -0.33],
				[0.085, -0.32],
				[0.085, -0.27],
				[0.06, -0.25],
				[0.045, -0.21],
				[0.04, -0.05],
				[0.035, 0.06],
				[0.0, 0.07],
			]),
		[],
	);
	const tangGeo = useGeom(
		() =>
			loftX([
				{ x: -0.95, pts: sq(0.012) },
				{ x: -0.3, pts: sq(0.035) },
			]),
		[],
	);
	const hp = useMemo(() => handleProfile(S.R, 1.14), [S.R]);
	const handleGeo = useGeom(() => {
		const g = latheX(
			hp.map(([r, x]) => [r, x] as [number, number]),
			28,
		);
		g.scale(1, 1, S.oval);
		return g;
	}, [hp, S.oval]);
	const ringGeo = (r: number, len: number) => ringX(r, r * 0.86, len);
	const viroleGeo = useGeom(() => ringGeo(S.R * 0.76, 0.12), [S.R]);
	const fretteGeo = useGeom(() => ringGeo(S.R * 0.95, 0.07), [S.R]);

	// positions (local, axis at y = 0)
	const xh = -0.32; // handle front (the ferrule sits at the front of the handle)
	const handleProf: [number, number][] = hp.map(([r, x]) => [x + xh, r]);
	const [tilt, lift] = restOnProfile([xe, yb], handleProf);
	const F = restFrame(tilt, lift);
	const Rh = S.R;
	const man = F.to([xh, 0, 0], [0, 0, 0], [-0.4, Rh, 0.75]);
	const vir = F.to(
		[xh, 0, 0],
		[0, 0, 0],
		[0.5, 0.12, 0.6],
		[0, 0, Math.PI / 2],
	);
	const fre = F.to(
		[xh - 1.09, 0, 0],
		[0, 0, 0],
		[0.85, 0.02, 0.6],
		[0, 0, Math.PI / 2],
	);
	const oval: Vec3 = [1, 1, S.oval];

	return (
		<group {...F.group}>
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
			{/* the flat back (seen from below), for taps / highlight */}
			<Part {...common("plat", true)}>
				<mesh
					position={[(0.2 + xe) / 2, yb - 0.0006, 0]}
					rotation={[Math.PI / 2, 0, 0]}
				>
					<planeGeometry args={[xe - 0.2 - 0.004, S.w * 0.98]} />
					<Mat k="blade" />
				</mesh>
			</Part>
			<Part {...common("collet", true)}>
				<mesh geometry={neckGeo} castShadow>
					<Mat k="steel" />
				</mesh>
			</Part>
			<Part {...common("soie", true)}>
				<mesh geometry={tangGeo} castShadow>
					<Mat k="black" />
				</mesh>
			</Part>
			<Part {...common("virole")} position={[xh, 0, 0]} {...vir} delay={60}>
				<mesh
					geometry={viroleGeo}
					position={[-0.12, 0, 0]}
					scale={oval}
					castShadow
				>
					<Mat k="brass" />
				</mesh>
			</Part>
			<Part {...common("manche")} position={[xh, 0, 0]} {...man}>
				<mesh geometry={handleGeo} castShadow>
					<WoodMat species={species} axis="x" seed={3} />
				</mesh>
			</Part>
			<Part
				{...common("frette")}
				position={[xh - 1.09, 0, 0]}
				{...fre}
				delay={120}
			>
				<mesh
					geometry={fretteGeo}
					position={[-0.02, 0, 0]}
					scale={oval}
					castShadow
				>
					<Mat k="steel" />
				</mesh>
			</Part>
		</group>
	);
}

const sq = (h: number): [number, number][] => [
	[-h, -h],
	[-h, h],
	[h, h],
	[h, -h],
];
