import { useLayoutEffect, useRef } from "react";

/**
 * Drawings scale with their container, and so do the labels in them: on a
 * phone a 16-unit label can end up at 9px. This keeps every SVG <text> under
 * the returned ref from rendering below `minPx` CSS pixels, growing only the
 * labels that need it and only by as much as they need.
 */
export function useMinSvgText<T extends HTMLElement>(minPx = 12) {
	const ref = useRef<T>(null);
	useLayoutEffect(() => {
		const root = ref.current;
		if (!root) return;
		let frame = 0;
		const apply = () => {
			frame = 0;
			for (const el of root.querySelectorAll<SVGTextElement>("svg text")) {
				// the authored size, remembered before we first touch it
				if (!el.dataset.baseFs) {
					el.style.fontSize = "";
					el.dataset.baseFs = getComputedStyle(el).fontSize;
				}
				const base = Number.parseFloat(el.dataset.baseFs);
				const ctm = el.getScreenCTM();
				const scale = ctm ? Math.hypot(ctm.a, ctm.b) : 1;
				if (!base || !scale) continue;
				el.style.fontSize = base * scale < minPx ? `${minPx / scale}px` : "";
			}
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(apply);
		};
		apply();
		const resize = new ResizeObserver(schedule);
		resize.observe(root);
		// new figures and labels appear as the question changes
		const mutations = new MutationObserver(schedule);
		mutations.observe(root, { childList: true, subtree: true, characterData: true });
		return () => {
			cancelAnimationFrame(frame);
			resize.disconnect();
			mutations.disconnect();
		};
	}, [minPx]);
	return ref;
}
