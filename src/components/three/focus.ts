import { animate } from "animejs";
import { useEffect } from "react";
import type * as THREE from "three";
import type { Feature } from "#/lib/learn/types";
import { FOCUS_IDS } from "#/lib/wood/material";

/** Pulse-highlight one anatomical feature on a wood material (lessons). */
export function useWoodFocus(material: THREE.Material | null, focus: Feature | null | undefined) {
	useEffect(() => {
		const u = (material as unknown as { uniforms?: Record<string, THREE.IUniform> })?.uniforms;
		if (!u) return;
		if (!focus) {
			const a = animate(u.uFocusAmt, { value: 0, duration: 300, ease: "outQuad" });
			return () => {
				a.pause();
			};
		}
		u.uFocus.value = FOCUS_IDS[focus];
		u.uFocusAmt.value = 0;
		const a = animate(u.uFocusAmt, {
			value: [{ to: 1, duration: 500, ease: "outQuad" }, { to: 0.75, duration: 700, ease: "inOutSine" }],
			loop: true,
			alternate: true,
		});
		return () => {
			a.pause();
		};
	}, [material, focus]);
}
