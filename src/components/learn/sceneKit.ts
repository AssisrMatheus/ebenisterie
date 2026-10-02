import type { ThreeEvent } from "@react-three/fiber";

/** Interaction layer shared by all scenes. */
export interface TapLayer {
	/** called with a tap-target id */
	onTap?: (id: string) => void;
	/** last answer feedback */
	result?: { id: string; ok: boolean } | null;
	/** show the right target (after a mistake or on reveal) */
	reveal?: string | null;
	/** numbered markers (match steps): target ids in number order */
	markers?: string[];
	/** labels to show (explain steps) */
	labels?: string[];
	/** localized names for labels */
	names?: Record<string, string>;
	/** tap whole views of a drawing instead of its parts */
	tapViews?: boolean;
}

/** teaching magnification for log rounds (rings / rays legible at a glance) */
export const TEACH = 2.6;
/** highlight and "right" share the one state colour (lumber crayon); "wrong" is ink */
export const SUN = "#ff6b1a";
export const LEAF = "#ff6b1a";
export const TOMATO = "#22272a";

export function stateColor(id: string, highlight: string | null | undefined, t?: TapLayer) {
	if (t?.result?.id === id) return t.result.ok ? LEAF : TOMATO;
	if (t?.reveal === id) return LEAF;
	if (highlight === id) return SUN;
	return null;
}

export const tapHandlers = (id: string, t?: TapLayer) => ({
	onClick: (e: ThreeEvent<MouseEvent>) => {
		if (!t?.onTap) return;
		e.stopPropagation();
		t.onTap(id);
	},
	onPointerOver: (e: ThreeEvent<PointerEvent>) => {
		if (!t?.onTap) return;
		e.stopPropagation();
		document.body.style.cursor = "pointer";
	},
	onPointerOut: () => {
		document.body.style.cursor = "";
	},
});

/** Highlight = feedback first, then the spec's own highlight. */
export function lit(spec: { highlight?: string | null }, t?: TapLayer) {
	// after a mistake, point at the right answer rather than at the wrong tap
	if (t?.result && !t.result.ok) return t.reveal ?? null;
	return t?.result?.id ?? t?.reveal ?? spec.highlight ?? null;
}
