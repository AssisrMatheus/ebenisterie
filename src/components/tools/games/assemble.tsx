/**
 * Assemble / disassemble a tool (Assemble with Care style): tap the parts in the right order,
 * on the 3D model or on the name list in the side panel. A right part clicks into place (or comes
 * off); a wrong one is a strike (Picross style): −25 %. No hint of the next part is shown.
 */
import clsx from "clsx";
import { useEffect, useMemo, useState } from "react";
import { PlayScene } from "#/components/play/PlayScene";
import { FLOOR_Y } from "#/components/three/Pieces";
import { toolById } from "#/data/tools";
import { createRng } from "#/lib/rng";
import { play } from "#/lib/sfx";
import { frameOf, modelInfo, ToolModel } from "../ToolModel";
import { type GameDef, type GameProps, tr, useT } from "./shared";

interface AsmState {
	count: number;
	mistakes: number;
	flash?: { id: string; at: number; kind: "wrong" | "stays" };
}

const stateOf = (a: GameProps["answer"]): AsmState =>
	(a?.state as AsmState | undefined) ?? { count: 0, mistakes: 0 };

function orderOf(q: GameProps["q"]) {
	return modelInfo(toolById(q.tool).model).assembly ?? [];
}

function tapPart({ q, answer, setAnswer, revealed }: GameProps, id: string) {
	const order = orderOf(q);
	const st = stateOf(answer);
	if (revealed || st.count >= order.length) return;
	const dis = q.game === "disassemble";
	if (!order.includes(id)) {
		play("deselect");
		setAnswer({
			done: false,
			score: 0,
			state: { ...st, flash: { id, at: Date.now(), kind: "stays" } },
		});
		return;
	}
	const expected = dis ? order[order.length - 1 - st.count] : order[st.count];
	if (id === expected) {
		play(dis ? "whoosh" : "wood_place", { volume: 0.7 });
		const count = st.count + 1;
		const done = count >= order.length;
		setAnswer({
			done,
			score: Math.max(0, 1 - st.mistakes * 0.25),
			detail: `${st.mistakes}`,
			state: { count, mistakes: st.mistakes },
		});
	} else {
		play("error_buzz");
		setAnswer({
			done: false,
			score: 0,
			state: {
				...st,
				mistakes: st.mistakes + 1,
				flash: { id, at: Date.now(), kind: "wrong" },
			},
		});
	}
}

function AssembleBoard(props: GameProps) {
	const { q, answer, revealed } = props;
	const tool = toolById(q.tool);
	const info = modelInfo(tool.model);
	const order = orderOf(q);
	const st = stateOf(answer);
	const dis = q.game === "disassemble";
	const [, tick] = useState(0);
	useEffect(() => {
		if (!st.flash) return;
		const id = window.setTimeout(() => tick((n) => n + 1), 750);
		return () => window.clearTimeout(id);
	}, [st.flash]);
	const flashing =
		st.flash && Date.now() - st.flash.at < 700 && st.flash.kind === "wrong"
			? st.flash.id
			: null;
	const fixed = info.parts.map((p) => p.id).filter((id) => !order.includes(id));
	const assembled = [
		...fixed,
		...(dis
			? order.slice(0, order.length - st.count)
			: order.slice(0, st.count)),
	];
	const next = dis ? order[order.length - 1 - st.count] : order[st.count];
	return (
		<div className="relative h-full">
			<PlayScene
				className="h-full"
				frame={frameOf(
					tool.model,
					FLOOR_Y,
					true,
					[0.3, 1.1, 1],
					tool.modelProps?.length as number | undefined,
				)}
				hideNamedViews
				resetKey={q.itemKey + q.seed}
			>
				<group position={[0, FLOOR_Y + 0.004, 0]}>
					<ToolModel
						model={tool.model}
						props={{
							...tool.modelProps,
							exploded: true,
							assembled,
							// after checking, point at the part that was next (if unfinished)
							highlight: revealed && st.count < order.length ? next : flashing,
							onPartTap: (id: string) => tapPart(props, id),
						}}
					/>
				</group>
			</PlayScene>
		</div>
	);
}

function AssemblePanel(props: GameProps) {
	const { q, answer, revealed } = props;
	const t = useT();
	const tool = toolById(q.tool);
	const info = modelInfo(tool.model);
	const order = orderOf(q);
	const st = stateOf(answer);
	const dis = q.game === "disassemble";
	const chips = useMemo(
		() => createRng(q.seed).shuffle([...order]),
		[q.seed, order],
	);
	const placed = new Set(
		dis ? order.slice(order.length - st.count) : order.slice(0, st.count),
	);
	const name = (id: string) =>
		t(info.parts.find((p) => p.id === id)?.names ?? { en: id, pt: id, fr: id });
	const recent = st.flash && Date.now() - st.flash.at < 1500 ? st.flash : null;
	return (
		<div className="space-y-2">
			<p className="text-sm text-ink-soft">
				{t(
					dis
						? tr(
								"Take it apart: tap the parts in the order they come off (on the tool or below).",
								"Desmonte: toque nas peças na ordem em que saem.",
								"Démontez : touchez les pièces dans l’ordre où elles sortent (sur l’outil ou ci-dessous).",
							)
						: tr(
								"Put it together: tap the parts in the order they go on (on the tool or below).",
								"Monte: toque nas peças na ordem em que entram.",
								"Remontez : touchez les pièces dans l’ordre où elles se posent (sur l’outil ou ci-dessous).",
							),
				)}
			</p>
			<div className="flex flex-wrap gap-1.5">
				{chips.map((id) => (
					<button
						key={id}
						type="button"
						disabled={revealed || placed.has(id)}
						onClick={() => tapPart(props, id)}
						className={clsx(
							"rounded-full border-2 border-b-4 px-3 py-1.5 font-display text-sm font-semibold transition",
							placed.has(id)
								? "border-leaf bg-leaf/15 text-leaf-dark"
								: recent?.id === id && recent.kind === "wrong"
									? "animate-shake border-tomato bg-tomato/15"
									: "border-sawdust bg-paper active:translate-y-0.5",
						)}
					>
						{placed.has(id) && "✓ "}
						{name(id)}
					</button>
				))}
			</div>
			<div className="flex items-center justify-between text-sm font-semibold">
				<span className="text-ink-soft">
					{st.count}/{order.length}
				</span>
				<span className={st.mistakes ? "text-tomato" : "text-ink-soft"}>
					{"✗".repeat(st.mistakes) || " "}
				</span>
			</div>
			{recent?.kind === "stays" && (
				<p className="text-sm text-ink-soft">
					{t(
						tr(
							"That part stays on the base.",
							"Essa peça fica na base.",
							"Cette pièce reste sur la base.",
						),
					)}
				</p>
			)}
			{revealed && (
				<p className="rounded-2xl bg-cream/80 p-3 text-sm">
					{(dis ? [...order].reverse() : order).map(name).join(" → ")}
				</p>
			)}
		</div>
	);
}

export const ASSEMBLE: GameDef = { Board: AssembleBoard, Panel: AssemblePanel };
