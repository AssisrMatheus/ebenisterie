import { FLOOR_Y } from "#/components/three/Pieces";
import { type AnyToolProps, renderToolModel } from "./models";

/** Renders any tool model (see models/index.ts for ids, e.g. "plane", "saw-dos") resting on the bench. */
export function ToolPreview({
	tool,
	exploded = false,
	...rest
}: { tool: string; exploded?: boolean } & AnyToolProps) {
	return (
		<group position={[0, FLOOR_Y + 0.005, 0]}>
			{renderToolModel(tool, { exploded, ...rest })}
		</group>
	);
}
