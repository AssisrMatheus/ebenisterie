/**
 * « Outils manuels » questions: name a tool, pick the tool for a job, tap a part, and minigames
 * (assemble / disassemble, set up, sharpen / flatten, use).
 * A minigame is one decision (Brilliant / Duolingo style): the scene shows the tool, the side
 * panel (drawer on mobile) holds the control; nothing reveals the target until « Vérifier ».
 * The answer carries the player's value `v` (or game state) with a precomputed `score`.
 */
import { TOOLS, type ToolDef, toolById } from "#/data/tools";
import type { L10n } from "#/lib/i18n";
import type { Rng } from "#/lib/rng";

export type ToolGameId =
	| "assemble"
	| "disassemble"
	| "plane_depth"
	| "plane_lateral"
	| "chipbreaker"
	| "gauge"
	| "bevel"
	| "glue_order"
	| "glue_panel"
	| "glue_pressure"
	| "glue_align"
	| "read_rule"
	| "square_flip"
	| "square_edge"
	| "diagonals"
	| "divide"
	| "sharpen_order"
	| "sharpen_angle"
	| "sharpen_burr"
	| "flatten"
	| "burnish"
	| "saw_line"
	| "plane_pressure"
	| "sequence";

export interface ToolNameQuestion {
	kind: "tool_name";
	itemKey: string;
	tool: string;
	options: string[];
}

/** "Which tool do you use to …?" */
export interface ToolJobQuestion {
	kind: "tool_job";
	itemKey: string;
	tool: string;
	options: string[];
	/** a specific task (holding / clamping) instead of the tool's own `job` */
	task?: L10n;
}

const T = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });

/** Holding and clamping tasks (C4 2.5 and ch. 4): which clamp does it? Distractors are other clamps. */
export const HOLD_TASKS: { id: string; tool: string; task: L10n }[] = [
	{
		id: "saw",
		tool: "vise",
		task: T(
			"hold a piece to saw it with the backsaw",
			"segurar uma peça para serrar",
			"tenir une pièce pour la scier à la scie à dos",
		),
	},
	{
		id: "file",
		tool: "vise",
		task: T(
			"hold a piece while you file it",
			"segurar uma peça para limar",
			"tenir une pièce pendant qu’on la lime",
		),
	},
	{
		id: "chisel",
		tool: "clamp",
		task: T(
			"fix a board to the bench top to chisel it",
			"fixar uma tábua na bancada para o formão",
			"fixer une planche sur le dessus de l’établi pour la ciseler",
		),
	},
	{
		id: "level",
		tool: "clamp_c",
		task: T(
			"level two boards at a joint while a panel is glued",
			"nivelar duas tábuas numa junta",
			"égaliser deux planches à un joint pendant le collage d’un panneau",
		),
	},
	{
		id: "mitre",
		tool: "clamp_band",
		task: T(
			"glue a mitred picture frame",
			"colar um quadro de meia-esquadria",
			"coller un cadre à onglets",
		),
	},
	{
		id: "panel",
		tool: "clamp_bar",
		task: T(
			"glue up a wide panel of four boards",
			"colar um painel largo de quatro tábuas",
			"coller un large panneau de quatre planches",
		),
	},
	{
		id: "jig",
		tool: "clamp_toggle",
		task: T(
			"hold each part on a drilling jig, always at the same spot",
			"segurar cada peça num gabarito",
			"tenir chaque pièce sur un gabarit de perçage, toujours au même endroit",
		),
	},
	{
		id: "small",
		tool: "clamp_spring",
		task: T(
			"hold a small strip of molding while the glue sets",
			"segurar um pequeno filete enquanto a cola pega",
			"tenir une petite baguette pendant que la colle prend",
		),
	},
	{
		id: "spread",
		tool: "clamp_parallel",
		task: T(
			"push two parts of a carcass apart",
			"afastar duas partes de uma caixa",
			"écarter deux pièces d’un caisson",
		),
	},
	{
		id: "onehand",
		tool: "clamp_quick",
		task: T(
			"clamp quickly with one hand while holding the part with the other",
			"apertar rápido com uma mão",
			"serrer vite d’une seule main pendant que l’autre tient la pièce",
		),
	},
];

export interface ToolPartQuestion {
	kind: "tool_part";
	itemKey: string;
	tool: string;
	part: string;
}

export interface ToolGameQuestion {
	kind: "tool_game";
	itemKey: string;
	game: ToolGameId;
	tool: string;
	seed: number;
	/** game-specific target (mm, degrees, sequence id…) */
	target?: number;
	variant?: string;
}

export type ToolQuestion =
	| ToolNameQuestion
	| ToolJobQuestion
	| ToolPartQuestion
	| ToolGameQuestion;

export interface ToolGameAnswer {
	/** ready to be checked */
	done: boolean;
	score: number;
	/** short result line shown after checking (localized by the game) */
	detail?: string;
	/** the player's setting (mm, degrees, 0..1…) */
	v?: number;
	/** multi-action games (assembly, strokes…) */
	state?: unknown;
}

export const isToolQuestion = (q: { kind: string }): q is ToolQuestion =>
	q.kind === "tool_name" ||
	q.kind === "tool_job" ||
	q.kind === "tool_part" ||
	q.kind === "tool_game";

/** The minigames available per tool, with their targets. */
export const GAMES: {
	key: string;
	game: ToolGameId;
	tool: string;
	variant?: string;
	targets?: number[];
}[] = [
	{ key: "assemble:plane", game: "assemble", tool: "plane" },
	{ key: "disassemble:plane", game: "disassemble", tool: "plane" },
	...[
		"block_plane",
		"spokeshave",
		"marking_gauge",
		"bevel",
		"clamp",
		"saw_dos",
		"brace",
		"combination_square",
		"vise",
		"clamp_c",
		"clamp_pipe",
		"clamp_toggle",
		"clamp_bar",
	].flatMap((tool) => [
		{ key: `assemble:${tool}`, game: "assemble" as const, tool },
		{ key: `disassemble:${tool}`, game: "disassemble" as const, tool },
	]),
	{
		key: "plane_depth",
		game: "plane_depth",
		tool: "plane",
		targets: [0.05, 0.1, 0.2, 0.3],
	},
	{ key: "plane_lateral", game: "plane_lateral", tool: "plane" },
	{
		key: "chipbreaker",
		game: "chipbreaker",
		tool: "plane",
		targets: [0.8, 1.2, 1.5],
	},
	{
		key: "gauge",
		game: "gauge",
		tool: "marking_gauge",
		targets: [6, 9.5, 12, 16, 19, 22],
	},
	{ key: "glue_order", game: "glue_order", tool: "clamp_pipe" },
	{ key: "glue_panel", game: "glue_panel", tool: "clamp_pipe" },
	{ key: "glue_pressure", game: "glue_pressure", tool: "clamp" },
	{ key: "glue_align", game: "glue_align", tool: "clamp" },
	{
		key: "read_rule:in",
		game: "read_rule",
		tool: "combination_square",
		variant: "in",
	},
	{
		key: "read_rule:mm",
		game: "read_rule",
		tool: "combination_square",
		variant: "mm",
	},
	{ key: "square_flip", game: "square_flip", tool: "combination_square" },
	{ key: "square_edge", game: "square_edge", tool: "square" },
	{ key: "diagonals", game: "diagonals", tool: "clamp" },
	{ key: "divide", game: "divide", tool: "combination_square" },
	{
		key: "bevel",
		game: "bevel",
		tool: "bevel",
		targets: [15, 30, 45, 60, 75, 100, 120, 135],
	},
	{ key: "sharpen:order", game: "sharpen_order", tool: "chisel" },
	{ key: "sharpen:angle", game: "sharpen_angle", tool: "chisel" },
	{ key: "sharpen:burr", game: "sharpen_burr", tool: "chisel" },
	{ key: "flatten:sole", game: "flatten", tool: "plane", variant: "sole" },
	{ key: "flatten:back", game: "flatten", tool: "chisel", variant: "back" },
	{ key: "burnish", game: "burnish", tool: "scraper" },
	{ key: "saw_line", game: "saw_line", tool: "saw_dos" },
	{ key: "plane_pressure", game: "plane_pressure", tool: "plane" },
];

const nameable = () => TOOLS.filter((t) => !t.hidden);

export const TOOLS_ITEM_KEYS = [
	...nameable().map((t) => `tools:name:${t.id}`),
	...nameable()
		.filter((t) => t.job)
		.map((t) => `tools:job:${t.id}`),
	...TOOLS.flatMap((t) =>
		(t.quizParts ?? []).map((p) => `tools:part:${t.id}:${p}`),
	),
	...GAMES.map((g) => `tools:game:${g.key}`),
	...HOLD_TASKS.map((h) => `tools:hold:${h.id}`),
];

/** distractors: same category first */
function distractors(rng: Rng, tool: ToolDef, n = 3) {
	const same = rng.shuffle(
		nameable().filter((t) => t.id !== tool.id && t.category === tool.category),
	);
	const other = rng.shuffle(
		nameable().filter((t) => t.id !== tool.id && t.category !== tool.category),
	);
	return [...same, ...other].slice(0, n).map((t) => t.id);
}

export function generateToolQuestion(rng: Rng, itemKey?: string): ToolQuestion {
	const key = itemKey ?? rng.pick(TOOLS_ITEM_KEYS);
	const [, kind, a, b] = key.split(":");
	if (kind === "hold") {
		const h = HOLD_TASKS.find((x) => x.id === a) ?? HOLD_TASKS[0];
		const clamps = rng.shuffle(
			TOOLS.filter(
				(x) =>
					x.category === "clamp" &&
					x.id !== h.tool &&
					!HOLD_TASKS.some((o) => o.tool === x.id && o.task === h.task),
			),
		);
		const options = rng.shuffle([
			h.tool,
			...clamps.slice(0, 3).map((x) => x.id),
		]);
		return {
			kind: "tool_job",
			itemKey: key,
			tool: h.tool,
			options,
			task: h.task,
		};
	}
	if (kind === "name" || kind === "job") {
		const tool = toolById(a);
		const options = rng.shuffle([tool.id, ...distractors(rng, tool)]);
		return {
			kind: kind === "name" ? "tool_name" : "tool_job",
			itemKey: key,
			tool: tool.id,
			options,
		};
	}
	if (kind === "part")
		return { kind: "tool_part", itemKey: key, tool: a, part: b };
	let gk = key.slice("tools:game:".length);
	if (gk === "sharpen:chisel") gk = "sharpen:angle";
	const g = GAMES.find((x) => x.key === gk) ?? GAMES[0];
	return {
		kind: "tool_game",
		itemKey: `tools:game:${g.key}`,
		game: g.game,
		tool: g.tool,
		variant: g.variant,
		seed: rng.int(1, 1e6),
		target: g.targets ? rng.pick(g.targets) : undefined,
	};
}
