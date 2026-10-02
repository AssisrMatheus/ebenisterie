/** Tool minigames: each is a scene (Board) + its controls in the side panel (Panel). */
import type { ToolGameId } from "#/lib/games/tools";
import { ASSEMBLE } from "./assemble";
import { FLATTEN, SAW_LINE } from "./gesture";
import { GLUE_ALIGN, GLUE_PRESSURE } from "./glueup";
import { GLUE_PANEL } from "./glueup3d";
import { GLUE_ORDER } from "./sequence";
import { PRESSURE } from "./pressure";
import {
	DIAGONALS,
	DIVIDE,
	READ_RULE,
	SQUARE_EDGE,
	SQUARE_FLIP,
} from "./marking";
import { MEASURE } from "./measure";
import { PLANE_SETUP } from "./plane";
import { BURNISH } from "./scraper";
import type { GameDef, GameProps } from "./shared";
import { SHARPEN_ANGLE, SHARPEN_BURR, SHARPEN_ORDER } from "./sharpen";

const DEFS: Partial<Record<ToolGameId, GameDef>> = {
	assemble: ASSEMBLE,
	disassemble: ASSEMBLE,
	plane_depth: PLANE_SETUP,
	plane_lateral: PLANE_SETUP,
	chipbreaker: PLANE_SETUP,
	gauge: MEASURE,
	bevel: MEASURE,
	glue_order: GLUE_ORDER,
	glue_panel: GLUE_PANEL,
	glue_pressure: GLUE_PRESSURE,
	glue_align: GLUE_ALIGN,
	read_rule: READ_RULE,
	square_flip: SQUARE_FLIP,
	square_edge: SQUARE_EDGE,
	diagonals: DIAGONALS,
	divide: DIVIDE,
	sharpen_order: SHARPEN_ORDER,
	sharpen_angle: SHARPEN_ANGLE,
	sharpen_burr: SHARPEN_BURR,
	burnish: BURNISH,
	flatten: FLATTEN,
	saw_line: SAW_LINE,
	plane_pressure: PRESSURE,
};

export function ToolGame(props: GameProps) {
	const d = DEFS[props.q.game];
	return d ? <d.Board key={props.q.seed} {...props} /> : null;
}

export function ToolGamePanel(props: GameProps) {
	const d = DEFS[props.q.game];
	return d ? <d.Panel key={props.q.seed} {...props} /> : null;
}
