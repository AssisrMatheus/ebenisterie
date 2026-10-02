/**
 * Registry of the procedural hand-tool models (module « Outils manuels »).
 * `renderToolModel(id, props)` returns the model element; tool ids are "<tool>" or "<tool>-<variant>".
 * Every model rests on the bench at y = 0 (scene unit = 1 dm), main axis along X.
 */
import { createElement, type ReactNode } from "react";
import type { Vec3 } from "../kit";
import type { PartInfo, ToolProps } from "./helpers";
import {
	CHISEL_ASSEMBLY,
	CHISEL_PARTS,
	ChiselModel,
	type ChiselVariant,
} from "./Chisel";
import {
	BEVEL_ASSEMBLY,
	BEVEL_PARTS,
	BevelModel,
	COMBINATION_ASSEMBLY,
	COMBINATION_PARTS,
	GAUGE_ASSEMBLY,
	GAUGE_PARTS,
	MarkingGaugeModel,
	SQUARE_PARTS,
	SquareModel,
	type SquareVariant,
} from "./Gauge";
import {
	BLOCK_PLANE_ASSEMBLY,
	BLOCK_PLANE_PARTS,
	BlockPlaneModel,
} from "./BlockPlane";
import {
	BIT_PARTS,
	BitModel,
	BRACE_ASSEMBLY,
	BRACE_PARTS,
	BraceModel,
} from "./Brace";
import {
	BAR_CLAMP_PARTS,
	CLAMP_ASSEMBLY,
	CLAMP_PARTS,
	ClampModel,
	type ClampVariant,
} from "./Clamp";
import {
	BAND_CLAMP_ASSEMBLY,
	BAND_CLAMP_PARTS,
	BandClampModel,
	SPRING_CLAMP_ASSEMBLY,
	SPRING_CLAMP_PARTS,
	SpringClampModel,
	TOGGLE_CLAMP_ASSEMBLY,
	TOGGLE_CLAMP_PARTS,
	ToggleClampModel,
} from "./OtherClamps";
import {
	C_CLAMP_ASSEMBLY,
	C_CLAMP_PARTS,
	CClampModel,
	PARALLEL_CLAMP_ASSEMBLY,
	PARALLEL_CLAMP_PARTS,
	PIPE_CLAMP_ASSEMBLY,
	PIPE_CLAMP_PARTS,
	ParallelClampModel,
	PipeClampModel,
	QUICK_CLAMP_ASSEMBLY,
	QUICK_CLAMP_PARTS,
	QuickClampModel,
} from "./ScrewClamps";
import { VISE_ASSEMBLY, VISE_PARTS, WoodViseModel } from "./Vise";
import {
	KNIFE_PARTS,
	MarkingKnifeModel,
	SPOKESHAVE_ASSEMBLY,
	SPOKESHAVE_PARTS,
	SpokeshaveModel,
} from "./Knife";
import { PLANE_ASSEMBLY, PLANE_PARTS, PlaneModel } from "./Plane";
import {
	HONING_GUIDE_ASSEMBLY,
	HONING_GUIDE_PARTS,
	HoningGuideModel,
	STONE_ASSEMBLY,
	STONE_PARTS,
	StoneModel,
} from "./Stones";
import {
	CROSS_PEEN_PARTS,
	HAMMER_ASSEMBLY,
	HAMMER_PARTS,
	HammerModel,
	type HammerVariant,
	MALLET_ASSEMBLY,
	MALLET_PARTS,
	MalletModel,
	type MalletVariant,
	ROUND_MALLET_PARTS,
} from "./Striking";
import {
	BURNISHER_PARTS,
	BurnisherModel,
	FILE_ASSEMBLY,
	FILE_PARTS,
	FileModel,
	type FileVariant,
	SCRAPER_PARTS,
	ScraperModel,
} from "./Scraper";
import { SAW_ASSEMBLY, SawModel, type SawVariant, sawParts } from "./Saw";

export type { PartInfo, ToolProps } from "./helpers";

export const TOOL_MODEL_IDS = [
	"plane",
	"saw-egoine",
	"saw-dos",
	"saw-queue",
	"saw-chantourner",
	"chisel-ciseau",
	"chisel-bedane",
	"scraper",
	"burnisher",
	"file-lime",
	"file-rape",
	"gauge",
	"square-equerre",
	"square-combinee",
	"square-onglet",
	"bevel",
	"mallet",
	"mallet-rond",
	"hammer",
	"hammer-travers",
	"clamp-serre_joint",
	"clamp-sergent",
	"clamp-c",
	"clamp-spring",
	"clamp-parallel",
	"clamp-quick",
	"clamp-band",
	"clamp-toggle",
	"clamp-pipe",
	"vise-wood",
	"brace",
	"bit",
	"knife",
	"spokeshave",
	"stone",
	"honing-guide",
	"block-plane",
] as const;

export type ToolModelId = (typeof TOOL_MODEL_IDS)[number];

export interface ToolModelInfo {
	/** parts (tap targets) with their names */
	parts: PartInfo[];
	/** assembly order (base first); empty when the tool can't be taken apart */
	assembly: string[];
	/** suggested camera framing (bench coords: y = 0 is the bench top), assembled / exploded */
	frame: { center: Vec3; radius: number };
	exploded: { center: Vec3; radius: number };
}

const f = (cx: number, cy: number, cz: number, radius: number) => ({
	center: [cx, cy, cz] as Vec3,
	radius,
});

export const TOOL_MODELS: Record<ToolModelId, ToolModelInfo> = {
	plane: {
		parts: PLANE_PARTS,
		assembly: ["body", ...PLANE_ASSEMBLY],
		frame: f(0, 0.2, 0, 1.4),
		exploded: f(0, 0.2, 0.7, 1.8),
	},
	"saw-egoine": {
		parts: sawParts("egoine"),
		assembly: SAW_ASSEMBLY.egoine,
		frame: f(0, 0.55, 0, 3.2),
		exploded: f(0, 0.4, 0.6, 3.4),
	},
	"saw-dos": {
		parts: sawParts("dos"),
		assembly: SAW_ASSEMBLY.dos,
		frame: f(0, 0.55, 0, 2.2),
		exploded: f(0, 0.4, 0.6, 2.5),
	},
	"saw-queue": {
		parts: sawParts("queue"),
		assembly: SAW_ASSEMBLY.queue,
		frame: f(0, 0.4, 0, 1.5),
		exploded: f(0, 0.3, 0.5, 1.8),
	},
	"saw-chantourner": {
		parts: sawParts("chantourner"),
		assembly: SAW_ASSEMBLY.chantourner,
		frame: f(-0.4, 0.7, 0, 1.7),
		exploded: f(-0.4, 0.5, 0.6, 2),
	},
	"chisel-ciseau": {
		parts: CHISEL_PARTS,
		assembly: CHISEL_ASSEMBLY,
		frame: f(-0.1, 0.1, 0, 1.2),
		exploded: f(0, 0.1, 0.4, 1.4),
	},
	"chisel-bedane": {
		parts: CHISEL_PARTS,
		assembly: CHISEL_ASSEMBLY,
		frame: f(-0.1, 0.1, 0, 1.3),
		exploded: f(0, 0.1, 0.4, 1.5),
	},
	scraper: {
		parts: SCRAPER_PARTS,
		assembly: [],
		frame: f(0, 0, 0, 0.9),
		exploded: f(0, 0, 0, 0.9),
	},
	burnisher: {
		parts: BURNISHER_PARTS,
		assembly: [],
		frame: f(0.1, 0.05, 0, 1.3),
		exploded: f(0.1, 0.05, 0, 1.3),
	},
	"file-lime": {
		parts: FILE_PARTS,
		assembly: FILE_ASSEMBLY,
		frame: f(0, 0.05, 0, 1.7),
		exploded: f(0, 0.05, 0.4, 1.9),
	},
	"file-rape": {
		parts: FILE_PARTS,
		assembly: FILE_ASSEMBLY,
		frame: f(0, 0.05, 0, 1.9),
		exploded: f(0, 0.05, 0.4, 2.1),
	},
	gauge: {
		parts: GAUGE_PARTS,
		assembly: GAUGE_ASSEMBLY,
		frame: f(0.1, 0.3, 0, 1.2),
		exploded: f(0.1, 0.2, 0.5, 1.5),
	},
	"square-equerre": {
		parts: SQUARE_PARTS,
		assembly: [],
		frame: f(0, 0.05, 0, 1.2),
		exploded: f(0, 0.05, 0, 1.2),
	},
	"square-combinee": {
		parts: COMBINATION_PARTS,
		assembly: COMBINATION_ASSEMBLY,
		frame: f(0, 0.1, 0, 1.8),
		exploded: f(0.2, 0.1, 0.6, 2.2),
	},
	"square-onglet": {
		parts: SQUARE_PARTS,
		assembly: [],
		frame: f(0, 0.05, 0, 1.1),
		exploded: f(0, 0.05, 0, 1.1),
	},
	bevel: {
		parts: BEVEL_PARTS,
		assembly: BEVEL_ASSEMBLY,
		frame: f(0, 0.05, 0, 1.6),
		exploded: f(0, 0.05, 0.4, 1.8),
	},
	mallet: {
		parts: MALLET_PARTS,
		assembly: MALLET_ASSEMBLY,
		frame: f(0, 0.3, 0, 2.2),
		exploded: f(0, 0.2, 0.5, 2.4),
	},
	"mallet-rond": {
		parts: ROUND_MALLET_PARTS,
		assembly: MALLET_ASSEMBLY,
		frame: f(0, 0.3, 0, 1.7),
		exploded: f(0, 0.2, 0.5, 1.9),
	},
	hammer: {
		parts: HAMMER_PARTS,
		assembly: HAMMER_ASSEMBLY,
		frame: f(0, 0.12, 0, 1.9),
		exploded: f(0, 0.1, 0.5, 2.1),
	},
	"hammer-travers": {
		parts: CROSS_PEEN_PARTS,
		assembly: HAMMER_ASSEMBLY,
		frame: f(0, 0.12, 0, 1.9),
		exploded: f(0, 0.1, 0.5, 2.1),
	},
	"clamp-serre_joint": {
		parts: CLAMP_PARTS,
		assembly: CLAMP_ASSEMBLY.serre_joint,
		frame: f(0, 0.15, 0, 2.4),
		exploded: f(0, 0.15, 0.6, 2.8),
	},
	"clamp-sergent": {
		parts: BAR_CLAMP_PARTS,
		assembly: CLAMP_ASSEMBLY.sergent,
		frame: f(0, 0.1, 0, 4),
		exploded: f(0, 0.1, 0.8, 4.3),
	},
	"clamp-c": {
		parts: C_CLAMP_PARTS,
		assembly: C_CLAMP_ASSEMBLY,
		frame: f(0, 0.15, 0.1, 1.2),
		exploded: f(0.1, 0.1, 0.45, 1.5),
	},
	"clamp-spring": {
		parts: SPRING_CLAMP_PARTS,
		assembly: SPRING_CLAMP_ASSEMBLY,
		frame: f(0, 0.1, 0, 1.1),
		exploded: f(0, 0.1, 0.4, 1.5),
	},
	"clamp-parallel": {
		parts: PARALLEL_CLAMP_PARTS,
		assembly: PARALLEL_CLAMP_ASSEMBLY,
		frame: f(0, 0.8, 0, 3.1),
		exploded: f(0, 0.4, 0.9, 3.2),
	},
	"clamp-quick": {
		parts: QUICK_CLAMP_PARTS,
		assembly: QUICK_CLAMP_ASSEMBLY,
		frame: f(0, 0.15, 0.3, 2.5),
		exploded: f(0, 0.1, 1.1, 2.9),
	},
	"clamp-band": {
		parts: BAND_CLAMP_PARTS,
		assembly: BAND_CLAMP_ASSEMBLY,
		frame: f(0, 0.15, 0, 2.9),
		exploded: f(0, 0.15, 0.8, 3.3),
	},
	"clamp-toggle": {
		parts: TOGGLE_CLAMP_PARTS,
		assembly: TOGGLE_CLAMP_ASSEMBLY,
		frame: f(0, 0.4, 0, 1.4),
		exploded: f(0, 0.2, 0.5, 1.7),
	},
	"clamp-pipe": {
		parts: PIPE_CLAMP_PARTS,
		assembly: PIPE_CLAMP_ASSEMBLY,
		frame: f(0, 0.45, 0, 3.6),
		exploded: f(-0.2, 0.3, 0.9, 3.7),
	},
	"vise-wood": {
		parts: VISE_PARTS,
		assembly: VISE_ASSEMBLY,
		frame: f(0, 0.8, 0, 3),
		exploded: f(0, 0.6, 1.2, 3.8),
	},
	brace: {
		parts: BRACE_PARTS,
		assembly: BRACE_ASSEMBLY,
		frame: f(0.3, 0.3, -0.2, 3),
		exploded: f(0.3, 0.3, 0.5, 3.3),
	},
	bit: {
		parts: BIT_PARTS,
		assembly: [],
		frame: f(0, 0.1, 0, 1.4),
		exploded: f(0, 0.1, 0, 1.4),
	},
	knife: {
		parts: KNIFE_PARTS,
		assembly: [],
		frame: f(0, 0.05, 0, 1.1),
		exploded: f(0, 0.05, 0, 1.1),
	},
	spokeshave: {
		parts: SPOKESHAVE_PARTS,
		assembly: SPOKESHAVE_ASSEMBLY,
		frame: f(0, 0.15, 0, 1.6),
		exploded: f(0, 0.1, 0.5, 1.9),
	},
	stone: {
		parts: STONE_PARTS,
		assembly: STONE_ASSEMBLY,
		frame: f(0, 0.2, 0, 1.6),
		exploded: f(0, 0.15, 0.2, 2),
	},
	"honing-guide": {
		parts: HONING_GUIDE_PARTS,
		assembly: HONING_GUIDE_ASSEMBLY,
		frame: f(0, 0.2, 0, 1),
		exploded: f(0, 0.15, 0.5, 1.4),
	},
	"block-plane": {
		parts: BLOCK_PLANE_PARTS,
		assembly: BLOCK_PLANE_ASSEMBLY,
		frame: f(0, 0.2, 0, 1.1),
		exploded: f(0.2, 0.15, 0.6, 1.6),
	},
};

/** Any model props: shared ToolProps + tool-specific settings (passed through). */
export type AnyToolProps = ToolProps & Record<string, unknown>;

export function renderToolModel(
	id: string,
	props: AnyToolProps = {},
): ReactNode {
	const [tool, variant] = id.split(/-(.*)/s);
	switch (tool) {
		case "plane":
			return createElement(PlaneModel, props as never);
		case "saw":
			return createElement(SawModel, {
				...props,
				variant: variant as SawVariant,
			});
		case "chisel":
			return createElement(ChiselModel, {
				...props,
				variant: variant as ChiselVariant,
			});
		case "scraper":
			return createElement(ScraperModel, props);
		case "burnisher":
			return createElement(BurnisherModel, props);
		case "file":
			return createElement(FileModel, {
				...props,
				variant: variant as FileVariant,
			});
		case "gauge":
			return createElement(MarkingGaugeModel, props);
		case "square":
			return createElement(SquareModel, {
				...props,
				variant: variant as SquareVariant,
			});
		case "bevel":
			return createElement(BevelModel, props);
		case "mallet":
			return createElement(MalletModel, {
				...props,
				variant: variant as MalletVariant,
			});
		case "hammer":
			return createElement(HammerModel, {
				...props,
				variant: variant as HammerVariant,
			});
		case "clamp":
			switch (variant) {
				case "c":
					return createElement(CClampModel, props);
				case "spring":
					return createElement(SpringClampModel, props);
				case "parallel":
					return createElement(ParallelClampModel, props);
				case "quick":
					return createElement(QuickClampModel, props);
				case "band":
					return createElement(BandClampModel, props as never);
				case "toggle":
					return createElement(ToggleClampModel, props);
				case "pipe":
					return createElement(PipeClampModel, props);
			}
			return createElement(ClampModel, {
				...props,
				variant: variant as ClampVariant,
			});
		case "vise":
			return createElement(WoodViseModel, props);
		case "brace":
			return createElement(BraceModel, props);
		case "bit":
			return createElement(BitModel, props);
		case "knife":
			return createElement(MarkingKnifeModel, props);
		case "spokeshave":
			return createElement(SpokeshaveModel, props);
		case "stone":
			return createElement(StoneModel, props);
		case "honing":
			return createElement(HoningGuideModel, props);
		case "block":
			return createElement(BlockPlaneModel, props as never);
		default:
			return null;
	}
}
