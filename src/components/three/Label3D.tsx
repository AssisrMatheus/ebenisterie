import { useMemo } from "react";
import * as THREE from "three";

const cache = new Map<string, { mat: THREE.SpriteMaterial; aspect: number }>();

function labelMaterial(text: string, bg: string, fg: string) {
	const key = `${text}|${bg}|${fg}`;
	let hit = cache.get(key);
	if (!hit) {
		const c = document.createElement("canvas");
		const g = c.getContext("2d")!;
		const font = "600 44px 'Fredoka Variable', 'Nunito Variable', sans-serif";
		g.font = font;
		const w = Math.ceil(g.measureText(text).width) + 44;
		c.width = w;
		c.height = 72;
		g.font = font;
		g.fillStyle = bg;
		g.beginPath();
		g.roundRect(2, 2, w - 4, 68, 30);
		g.fill();
		g.fillStyle = fg;
		g.textAlign = "center";
		g.textBaseline = "middle";
		g.fillText(text, w / 2, 38);
		const tex = new THREE.CanvasTexture(c);
		tex.colorSpace = THREE.SRGBColorSpace;
		tex.anisotropy = 4;
		hit = { mat: new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }), aspect: w / 72 };
		cache.set(key, hit);
	}
	return hit;
}

/** Always-on-top pill label in the 3D scene. */
export function Label3D({
	text,
	position,
	height = 0.28,
	bg = "#2b2118",
	fg = "#fff8ec",
}: {
	text: string;
	position: [number, number, number];
	height?: number;
	bg?: string;
	fg?: string;
}) {
	const { mat, aspect } = useMemo(() => labelMaterial(text, bg, fg), [text, bg, fg]);
	return <sprite material={mat} position={position} scale={[height * aspect, height, 1]} renderOrder={10} />;
}
