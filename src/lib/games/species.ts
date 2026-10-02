import { SPECIES } from "#/data/species";
import type { Rng } from "#/lib/rng";
import { MM_PER_UNIT } from "#/lib/wood/material";
import { boardInLog, LOG_RADIUS_MM, type PieceSpec, speciesById } from "./common";

export interface SpeciesQuestion {
	kind: "species";
	itemKey: string;
	piece: PieceSpec;
	answer: string;
	options: string[];
}

/** Pairs/groups that are commonly confused in the shop. */
const LOOKALIKES: Record<string, string[]> = {
	red_oak: ["white_oak", "white_ash", "american_beech"],
	white_oak: ["red_oak", "white_ash", "american_beech"],
	white_ash: ["white_oak", "red_oak", "butternut"],
	butternut: ["black_walnut", "white_ash", "black_cherry"],
	black_walnut: ["butternut", "black_cherry", "red_oak"],
	black_cherry: ["yellow_birch", "sapele", "black_walnut"],
	yellow_birch: ["sugar_maple", "black_cherry", "american_beech"],
	sugar_maple: ["yellow_birch", "american_beech", "basswood"],
	poplar: ["basswood", "yellow_birch", "sugar_maple"],
	american_beech: ["sugar_maple", "yellow_birch", "red_oak"],
	basswood: ["poplar", "sugar_maple", "white_pine"],
	white_pine: ["basswood", "poplar", "sugar_maple"],
	sapele: ["black_cherry", "black_walnut", "red_oak"],
};

export const SPECIES_ITEM_KEYS = SPECIES.map((s) => `species:${s.id}`);

export function speciesSample(rng: Rng, speciesId: string, opts: { includeSapwood?: boolean } = {}): PieceSpec {
	const sp = speciesById(speciesId);
	const L = rng.range(2.2, 2.8);
	const T = rng.range(0.4, 0.55);
	const W = rng.range(0.9, 1.2);
	const heartR = sp.heartRatio * LOG_RADIUS_MM;
	// sometimes straddle the heartwood/sapwood boundary, which is a strong clue
	const straddle = opts.includeSapwood ?? rng.chance(0.55);
	const dMin = straddle ? Math.max(70, heartR - 40) : 70;
	const dMax = straddle ? Math.min(LOG_RADIUS_MM * 0.85, heartR + 10) : Math.max(90, heartR - 60);
	const placement =
		boardInLog(rng, {
			ringAngleDeg: rng.pick([rng.range(0, 25), rng.range(0, 25), rng.range(60, 90), rng.range(30, 60)]),
			widthMm: W * MM_PER_UNIT,
			thickMm: T * MM_PER_UNIT,
			dMin,
			dMax,
		}) ??
		boardInLog(rng, { ringAngleDeg: 10, widthMm: W * MM_PER_UNIT, thickMm: T * MM_PER_UNIT })!;
	return { id: `s${rng.int(1, 1e6)}`, size: [L, T, W], position: [0, 0, 0], placement, speciesId, seed: rng.int(1, 999) };
}

export function generateSpeciesQuestion(rng: Rng, itemKey?: string, optionCount = 4): SpeciesQuestion {
	const answer = itemKey?.split(":")[1] ?? rng.pick(SPECIES).id;
	const near = rng.shuffle(LOOKALIKES[answer] ?? []);
	const rest = rng.shuffle(SPECIES.map((s) => s.id).filter((id) => id !== answer && !near.includes(id)));
	const distractors = [...near.slice(0, Math.min(near.length, optionCount - 2)), ...rest].slice(0, optionCount - 1);
	return {
		kind: "species",
		itemKey: `species:${answer}`,
		piece: speciesSample(rng, answer),
		answer,
		options: rng.shuffle([answer, ...distractors]),
	};
}

// ---------------------------------------------------------------------------
// Identification key: walk the dichotomous key (src/data/species-key.ts) on one sample
// ---------------------------------------------------------------------------

export interface SpeciesKeyQuestion {
	kind: "species_key";
	itemKey: string;
	piece: PieceSpec;
	answer: string;
}

export const KEY_ITEM_KEYS = SPECIES.map((s) => `species:key:${s.id}`);

export function generateKeyQuestion(rng: Rng, itemKey?: string): SpeciesKeyQuestion {
	const answer = itemKey?.split(":")[2] ?? rng.pick(SPECIES).id;
	return { kind: "species_key", itemKey: `species:key:${answer}`, piece: speciesSample(rng, answer), answer };
}

/** Any species-module item: "species:<id>" (name it) or "species:key:<id>" (walk the key). */
export function generateSpeciesItem(rng: Rng, itemKey?: string, optionCount = 4): SpeciesQuestion | SpeciesKeyQuestion {
	return itemKey?.startsWith("species:key:") ? generateKeyQuestion(rng, itemKey) : generateSpeciesQuestion(rng, itemKey, optionCount);
}
