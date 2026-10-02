import * as THREE from "three";
import { CUTS, type CutDef } from "#/data/cuts";
import type { SawPattern } from "#/lib/learn/types";
import type { Rng } from "#/lib/rng";
import { longGrainPlacement, MM_PER_UNIT } from "#/lib/wood/material";
import { boardInLog, LOG_RADIUS_MM, type PieceSpec, ringAngleOf, slabPlacement } from "./common";

/** Cuts the player identifies from a single piece. */
export const PLAYABLE_CUTS = ["flat", "rift", "quarter", "mixed", "pith", "boxed_heart", "slab"] as const;
export type CutId = (typeof PLAYABLE_CUTS)[number];

export const cutById = (id: string): CutDef => CUTS.find((c) => c.id === id) ?? CUTS[0];

export interface CutIdQuestion {
	kind: "cut_id";
	itemKey: string;
	piece: PieceSpec;
	answer: CutId;
	options: CutId[];
	ringAngle: number;
}

export interface AngleQuestion {
	kind: "angle";
	itemKey: string;
	piece: PieceSpec;
	ringAngle: number;
}

/** A sawn log (pieces spread apart, coloured by cut): tap wood of the asked cut. */
export interface SawZoneQuestion {
	kind: "saw_zone";
	itemKey: string;
	pattern: SawPattern;
	target: SawZoneTarget;
	speciesId: string;
}

export const SAW_ZONE_TARGETS = ["dosse", "faux_quartier", "quartier", "croute"] as const;
export type SawZoneTarget = (typeof SAW_ZONE_TARGETS)[number];

/** patterns that contain each target */
const ZONE_PATTERNS: Record<SawZoneTarget, SawPattern[]> = {
	dosse: ["plot"],
	faux_quartier: ["plot", "quartier3", "quartier4"],
	quartier: ["plot", "quartier3", "quartier4"],
	croute: ["plot", "quartier3", "equarrissage"],
};

export function generateSawZone(rng: Rng, target?: SawZoneTarget): SawZoneQuestion {
	const tgt = target ?? rng.pick(SAW_ZONE_TARGETS);
	return {
		kind: "saw_zone",
		itemKey: `cuts:zone:${tgt}`,
		pattern: rng.pick(ZONE_PATTERNS[tgt]),
		target: tgt,
		speciesId: rng.pick(CUT_SPECIES),
	};
}

export type CutsQuestion = CutIdQuestion | AngleQuestion | SawZoneQuestion;

const CUT_SPECIES = ["red_oak", "white_oak", "white_ash", "american_beech", "black_walnut", "black_cherry", "sugar_maple"];

let n = 0;

export function cutPiece(rng: Rng, cut: CutId, speciesId: string): PieceSpec {
	const L = rng.range(4.2, 5.2);
	const R = LOG_RADIUS_MM;
	const id = `c${++n}`;
	const seed = rng.int(1, 999);
	const board = (angleMin: number, angleMax: number, W: number, T: number, dMin = 60, dMax = R * 0.85) => {
		for (let i = 0; i < 30; i++) {
			const p = boardInLog(rng, {
				ringAngleDeg: rng.range(angleMin, angleMax),
				widthMm: W * MM_PER_UNIT,
				thickMm: T * MM_PER_UNIT,
				dMin,
				dMax,
			});
			if (p) {
				const a = ringAngleOf(p);
				if (a >= angleMin - 1 && a <= angleMax + 1) return p;
			}
		}
		return longGrainPlacement({ cx: 0, cy: 150, widthAngle: 0 });
	};

	switch (cut) {
		case "flat": {
			const W = rng.range(1.4, 2);
			const T = rng.range(0.25, 0.4);
			return { id, seed, speciesId, size: [L, T, W], position: [0, 0, 0], placement: board(2, 24, W, T, 90) };
		}
		case "rift": {
			const W = rng.range(1.1, 1.6);
			const T = rng.range(0.25, 0.4);
			return { id, seed, speciesId, size: [L, T, W], position: [0, 0, 0], placement: board(36, 54, W, T, 110) };
		}
		case "quarter": {
			const W = rng.range(1.1, 1.6);
			const T = rng.range(0.25, 0.4);
			return { id, seed, speciesId, size: [L, T, W], position: [0, 0, 0], placement: board(70, 90, W, T, 110) };
		}
		case "mixed": {
			// wide board sawn just beside the pith: flat in the centre, steep toward the edges
			const W = rng.range(2.6, 3.2);
			const T = rng.range(0.28, 0.4);
			const off = rng.range(35, 60) * rng.sign();
			const beta = rng.range(0, Math.PI * 2);
			return {
				id,
				seed,
				speciesId,
				size: [L, T, W],
				position: [0, 0, 0],
				placement: longGrainPlacement({
					cx: off * Math.cos(beta),
					cy: off * Math.sin(beta),
					cz: rng.range(0, 3000),
					widthAngle: beta + Math.PI / 2,
				}),
			};
		}
		case "pith": {
			// centre board: the pith runs just under the face
			const W = rng.range(2.4, 3);
			const T = rng.range(0.3, 0.45);
			const beta = rng.range(0, Math.PI * 2);
			const off = (T * MM_PER_UNIT) / 2 - rng.range(1.5, 5);
			// thickness axis is perpendicular to the width axis (beta)
			const side = rng.sign();
			const cx = -Math.sin(beta) * off * side;
			const cy = Math.cos(beta) * off * side;
			return {
				id,
				seed,
				speciesId,
				size: [L, T, W],
				position: [0, 0, 0],
				placement: longGrainPlacement({ cx, cy, cz: rng.range(0, 3000), widthAngle: beta }),
			};
		}
		case "boxed_heart": {
			const s = rng.range(0.9, 1.2);
			const beta = rng.range(0, Math.PI * 2);
			return {
				id,
				seed,
				speciesId,
				size: [L * 0.8, s, s * rng.range(0.95, 1.05)],
				position: [0, 0, 0],
				placement: longGrainPlacement({
					cx: rng.range(-12, 12),
					cy: rng.range(-12, 12),
					cz: rng.range(0, 3000),
					widthAngle: beta,
				}),
			};
		}
		case "slab": {
			const chord = rng.range(R * 0.72, R * 0.82);
			return {
				id,
				seed,
				speciesId,
				shape: "slab",
				slabChordMm: chord,
				size: [L, 0, 0],
				position: [0, 0, 0],
				placement: slabPlacement(chord, rng.range(0, 3000)),
			};
		}
	}
}

/** Distractors that are plausible confusions of the true cut. */
const NEIGHBOURS: Record<CutId, CutId[]> = {
	flat: ["rift", "mixed", "slab", "quarter"],
	rift: ["quarter", "flat", "mixed"],
	quarter: ["rift", "pith", "flat"],
	mixed: ["flat", "pith", "rift"],
	pith: ["quarter", "mixed", "boxed_heart"],
	boxed_heart: ["pith", "mixed", "flat"],
	slab: ["flat", "mixed", "boxed_heart"],
};

export function generateCutsQuestion(rng: Rng, itemKey?: string): CutsQuestion {
	if (itemKey?.startsWith("cuts:zone:")) return generateSawZone(rng, itemKey.split(":")[2] as SawZoneTarget);
	if (!itemKey && rng.chance(0.2)) return generateSawZone(rng);
	const speciesId = rng.pick(CUT_SPECIES);
	if (itemKey === "cuts:angle" || (!itemKey && rng.chance(0.3))) {
		const piece = cutPiece(rng, rng.pick(["flat", "rift", "quarter"] as const), speciesId);
		return { kind: "angle", itemKey: "cuts:angle", piece, ringAngle: Math.round(ringAngleOf(piece.placement)) };
	}
	const answer = (itemKey?.split(":")[1] as CutId | undefined) ?? rng.pick(PLAYABLE_CUTS);
	const piece = cutPiece(rng, answer, speciesId);
	const options = rng.shuffle([answer, ...rng.shuffle(NEIGHBOURS[answer]).slice(0, 3)]);
	return {
		kind: "cut_id",
		itemKey: `cuts:${answer}`,
		piece,
		answer,
		options,
		ringAngle: Math.round(ringAngleOf(piece.placement)),
	};
}

export const CUTS_ITEM_KEYS = [...PLAYABLE_CUTS.map((c) => `cuts:${c}`), "cuts:angle", ...SAW_ZONE_TARGETS.map((z) => `cuts:zone:${z}`)];

export function scoreAngle(truth: number, guess: number) {
	const err = Math.abs(truth - guess);
	if (err <= 4) return 1;
	return THREE.MathUtils.clamp(1 - (err - 4) / 26, 0, 1);
}
