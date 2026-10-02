import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PlayScene } from "#/components/play/PlayScene";
import { DivideDemo } from "#/components/tools/games/marking";
import { FLOOR_Y } from "#/components/three/Pieces";
import {
	TOOL_MODEL_IDS,
	TOOL_MODELS,
	type ToolModelId,
} from "#/components/tools/models";
import { ToolPreview } from "#/components/tools/ToolPreview";

export const Route = createFileRoute("/dev/tools")({ component: DevTools });

/** Example settings shown as the placeholder of the props box (tool-specific props). */
const PROP_HINTS: Record<string, string> = {
	"clamp-serre_joint": '{"opening":120,"screw":0.4}',
	"clamp-sergent": '{"opening":450,"screw":0.4}',
	"clamp-c": '{"opening":60}',
	"clamp-spring": '{"open":0.6}',
	"clamp-parallel": '{"opening":250}',
	"clamp-quick": '{"opening":200,"squeeze":0.5,"release":0}',
	"clamp-band": '{"tension":0.4,"size":[450,320],"frame":true}',
	"clamp-toggle": '{"closed":0.5}',
	"clamp-pipe": '{"opening":400,"length":700}',
	"vise-wood": '{"opening":100,"noBench":false}',
};

/** Development preview of the tool models (not linked from the app). */
function DevTools() {
	const [exploded, setExploded] = useState(false);
	const [tool, setTool] = useState("plane");
	const [json, setJson] = useState("");
	const [highlight, setHighlight] = useState<string | null>(null);
	const info = TOOL_MODELS[tool as ToolModelId];
	const extra = useMemo(() => {
		try {
			return json.trim() ? (JSON.parse(json) as Record<string, unknown>) : {};
		} catch {
			return {};
		}
	}, [json]);
	const frame = useMemo(() => {
		const fr = info
			? exploded
				? info.exploded
				: info.frame
			: { center: [0, 0.3, 0.4], radius: 1.3 };
		// "_c": [x, y, z] and "_r": radius in the JSON box override the framing (close-ups)
		const c = (extra._c as number[] | undefined) ?? fr.center;
		return {
			center: [c[0], FLOOR_Y + c[1], c[2]] as [number, number, number],
			radius: (extra._r as number | undefined) ?? fr.radius,
		};
	}, [info, exploded, extra]);
	const name = highlight
		? info?.parts.find((p) => p.id === highlight)?.names.fr
		: null;
	return (
		<div className="space-y-2">
			<div className="flex flex-wrap items-center gap-2">
				<button
					type="button"
					className="rounded bg-crayon px-2 text-ink"
					onClick={() => setExploded((e) => !e)}
				>
					explode
				</button>
				<input
					className="border px-1"
					value={tool}
					onChange={(e) => setTool(e.target.value)}
					list="tool-ids"
				/>
				<datalist id="tool-ids">
					{TOOL_MODEL_IDS.map((id) => (
						<option key={id} value={id} />
					))}
				</datalist>
				<input
					className="w-96 border px-1 font-mono text-sm"
					placeholder={`props JSON, e.g. ${PROP_HINTS[tool] ?? '{"set":0.3,"setScale":20}'}`}
					value={json}
					onChange={(e) => setJson(e.target.value)}
				/>
				<span className="text-sm">
					{highlight ?? ""} {name ? `« ${name} »` : ""}
				</span>
			</div>
			<div className="h-[70dvh]">
				{tool === "divide-demo" ? (
					<DivideDemo />
				) : (
					<PlayScene className="h-full" frame={frame} hideNamedViews>
						{/* "_rot": [x, y, z] turns the tool for close-up checks */}
						<group
							rotation={
								(extra._rot as [number, number, number] | undefined) ?? [
									0, 0, 0,
								]
							}
						>
							<ToolPreview
								tool={tool}
								exploded={exploded}
								highlight={highlight}
								onPartTap={(id) => setHighlight((h) => (h === id ? null : id))}
								{...extra}
							/>
						</group>
					</PlayScene>
				)}
			</div>
		</div>
	);
}
