/**
 * Renders any tool of the catalogue by model id (registry in ./models), and exposes its parts and
 * take-apart order. The registry lists the base first in `assembly`; `order` here omits it (the
 * base never leaves the bench).
 */
import type { ReactNode } from "react";
import { renderToolModel, TOOL_MODELS, type ToolModelId } from "./models";

export interface ToolModelProps {
	exploded?: boolean;
	assembled?: string[];
	highlight?: string | null;
	onPartTap?: (id: string) => void;
	[key: string]: unknown;
}

export interface ModelInfo {
	parts: { id: string; names: { en: string; pt: string; fr: string } }[];
	/** removable parts, in assembly order (base excluded) */
	assembly?: string[];
	frame?: { center: [number, number, number]; radius: number };
	explodedFrame?: { center: [number, number, number]; radius: number };
}

export function modelInfo(model: string): ModelInfo {
	const m = TOOL_MODELS[model as ToolModelId];
	if (!m) return { parts: [] };
	const asm = m.assembly?.length ? m.assembly.slice(1) : undefined;
	return {
		parts: m.parts,
		assembly: asm?.length ? asm : undefined,
		frame: m.frame,
		explodedFrame: m.exploded ?? m.frame,
	};
}

export function ToolModel({
	model,
	props,
}: {
	model: string;
	props: ToolModelProps;
}): ReactNode {
	return renderToolModel(model, props as never);
}

/** Camera frame for a model in the scene (models rest at y = FLOOR_Y). */
export function frameOf(
	model: string,
	floorY: number,
	exploded = false,
	focus?: [number, number, number],
	length?: number,
) {
	const i = modelInfo(model);
	const f = (exploded ? i.explodedFrame : i.frame) ?? {
		center: [0, 0.3, 0] as [number, number, number],
		radius: 1.4,
	};
	// long variants of the plane (galère, varlope)
	const radius = length ? Math.max(f.radius, length * 0.55) : f.radius;
	return {
		center: [f.center[0], f.center[1] + floorY, f.center[2]] as [
			number,
			number,
			number,
		],
		radius,
		focus,
	};
}
