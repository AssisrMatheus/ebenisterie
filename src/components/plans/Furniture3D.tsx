import "animejs/adapters/three";
import type { ThreeEvent } from "@react-three/fiber";
import { animate } from "animejs";
import { useLayoutEffect, useMemo, useRef } from "react";
import type * as THREE from "three";
import { WoodPiece } from "#/components/three/WoodPiece";
import {
	alongAxis,
	anyBoard,
	LOG_RADIUS_MM,
	lookOf,
	type PieceSpec,
	speciesById,
	type Vec3,
} from "#/lib/games/common";
import { createRng, hashString } from "#/lib/rng";
import {
	type Furniture,
	isHighlighted,
	isPanel,
	type Part,
	partCenter,
	partSize,
} from "#/lib/plans/model";
import type { Highlight } from "./draw";

/** scene unit = 1 dm = 100 mm */
const MM = 100;

/** Wood look used for manufactured panels (face veneer / tint). */
const PANEL_LOOK: Record<
	string,
	{ species: string; tint?: string; tintAmount?: number }
> = {
	plywood: { species: "yellow_birch" },
	particleboard: { species: "basswood", tint: "#f5f1ea", tintAmount: 0.85 },
	mdf: { species: "basswood", tint: "#9a6e44", tintAmount: 0.7 },
};

export interface PartPiece {
	part: Part;
	spec: PieceSpec;
	logRadiusMm: number;
	/** position with explode = 0 (scene units, furniture centred on x/z, resting on y = 0) */
	base: Vec3;
	/** fully exploded offset direction (scene units) */
	away: Vec3;
	tint?: string;
	tintAmount?: number;
}

/**
 * PieceSpec per part: size in dm, centre position, fibres along the part's grain axis.
 * Wide panels get a larger virtual log so their faces never reach the bark.
 */
export function partPieces(f: Furniture): PartPiece[] {
	const c: Vec3 = [f.size[0] / 2, 0, f.size[2] / 2];
	const mid: Vec3 = [f.size[0] / 2, f.size[1] / 2, f.size[2] / 2];
	return f.parts.map((p) => {
		const rng = createRng(hashString(`${f.id}:${p.id}`));
		const s = partSize(p);
		const pc = partCenter(p);
		// board cross-section: X = length, Y = thickness, Z = width after alongAxis()
		const [T, W] =
			p.grain === "x"
				? [s[1], s[2]]
				: p.grain === "y"
					? [s[0], s[2]]
					: [s[1], s[0]];
		const logR = Math.max(LOG_RADIUS_MM, Math.hypot(W / 2, 170 + T) + 30);
		const placement = alongAxis(
			anyBoard(rng, W, T, { logR, dMax: logR * 0.8 }),
			p.grain,
		);
		const panel = isPanel(p.material) ? PANEL_LOOK[p.material] : null;
		const speciesId = panel ? panel.species : p.material;
		const base: Vec3 = [
			(pc[0] - c[0]) / MM,
			(pc[1] - c[1]) / MM,
			(pc[2] - c[2]) / MM,
		];
		const away: Vec3 = [
			(pc[0] - mid[0]) / MM,
			(pc[1] - mid[1]) / MM,
			(pc[2] - mid[2]) / MM,
		];
		return {
			part: p,
			spec: {
				id: p.id,
				size: [s[0] / MM, s[1] / MM, s[2] / MM],
				position: base,
				placement,
				speciesId,
				seed: rng.range(0, 1000),
			},
			logRadiusMm: logR,
			base,
			away,
			tint: panel?.tint,
			tintAmount: panel?.tintAmount,
		};
	});
}

/** Uniform scale that makes the largest dimension `target` scene units (the bench is ~7 units in radius). */
export function fitScale(f: Furniture, target = 5) {
	return target / (Math.max(...f.size) / MM);
}

const HIGHLIGHT = "#ffca3a";

function PartMesh({
	pp,
	explode,
	highlighted,
	onClick,
}: {
	pp: PartPiece;
	explode: number;
	highlighted: boolean;
	onClick?: (e: ThreeEvent<MouseEvent>) => void;
}) {
	const g = useRef<THREE.Group>(null!);
	const look = useMemo(
		() => lookOf(speciesById(pp.spec.speciesId)),
		[pp.spec.speciesId],
	);
	const first = useRef(true);
	useLayoutEffect(() => {
		const k = 0.9 * explode;
		const x = pp.base[0] + pp.away[0] * k;
		// upper parts rise, lower parts only spread a little and never sink below the bench
		const dy = pp.away[1] * k * (pp.away[1] > 0 ? 1.4 : 0.3);
		const y = Math.max(pp.spec.size[1] / 2, pp.base[1] + dy);
		const z = pp.base[2] + pp.away[2] * k;
		if (first.current) {
			first.current = false;
			g.current.position.set(x, y, z);
			return;
		}
		const a = animate(g.current, { x, y, z, duration: 750, ease: "outCubic" });
		return () => {
			a.pause();
		};
	}, [explode, pp]);
	return (
		<group ref={g}>
			<WoodPiece
				look={look}
				placement={pp.spec.placement}
				size={pp.spec.size}
				seed={pp.spec.seed}
				logRadiusMm={pp.logRadiusMm}
				tint={highlighted ? HIGHLIGHT : pp.tint}
				tintAmount={highlighted ? 0.6 : (pp.tintAmount ?? 0)}
				radius={0.006}
				onClick={onClick}
			/>
		</group>
	);
}

export interface Furniture3DProps {
	furniture: Furniture;
	highlight?: Highlight;
	/** 0..1: parts move out from the centre (animated) */
	explode?: number;
	onPartClick?: (p: Part) => void;
	/** uniform scale of the whole piece (see fitScale) */
	scale?: number;
}

/** The furniture as real wood boxes (fibres along each part's length). Wrap in PlayScene + Assembly. */
export function Furniture3D({
	furniture,
	highlight,
	explode = 0,
	onPartClick,
	scale = 1,
}: Furniture3DProps) {
	const pieces = useMemo(() => partPieces(furniture), [furniture]);
	return (
		<group scale={scale}>
			{pieces.map((pp) => (
				<PartMesh
					key={`${furniture.id}-${pp.part.id}`}
					pp={pp}
					explode={explode}
					highlighted={isHighlighted(pp.part, highlight)}
					onClick={
						onPartClick
							? (e) => {
									e.stopPropagation();
									onPartClick(pp.part);
								}
							: undefined
					}
				/>
			))}
		</group>
	);
}
