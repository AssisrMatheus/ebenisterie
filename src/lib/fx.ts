import { animate, stagger } from "animejs";

const COLORS = ["#ff6b1a", "#22272a", "#fafbf9", "#c3c9cb", "#ff6b1a"];

/** Confetti + wood-shaving burst from a point on screen (DOM, animated with anime.js). */
export function burst(x = window.innerWidth / 2, y = window.innerHeight / 2, count = 28) {
	const layer = document.createElement("div");
	layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:80;overflow:hidden";
	document.body.appendChild(layer);
	const bits: HTMLElement[] = [];
	for (let i = 0; i < count; i++) {
		const b = document.createElement("div");
		const shaving = i % 4 === 0;
		const size = shaving ? 14 : 8 + Math.random() * 6;
		b.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${shaving ? 6 : size}px;background:${
			shaving ? "#e8c89a" : COLORS[i % COLORS.length]
		};border-radius:${shaving ? "6px 6px 2px 2px" : i % 3 === 0 ? "50%" : "3px"}`;
		layer.appendChild(b);
		bits.push(b);
	}
	animate(bits, {
		x: () => (Math.random() - 0.5) * 520,
		y: () => -80 - Math.random() * 300,
		rotate: () => (Math.random() - 0.5) * 720,
		scale: [{ to: 1.2, duration: 200 }, { to: 0.6 }],
		opacity: [{ to: 1, duration: 100 }, { to: 0, delay: 500 }],
		duration: 1100,
		delay: stagger(8),
		ease: "outExpo",
		onComplete: () => layer.remove(),
	});
}

/** Pop a floating "+10 XP" style label. */
export function floatText(text: string, x: number, y: number, color = "#c24800") {
	const el = document.createElement("div");
	el.textContent = text;
	el.style.cssText = `position:fixed;left:${x}px;top:${y}px;transform:translate(-50%,-50%);font:700 22px 'Epilogue Variable',sans-serif;color:${color};pointer-events:none;z-index:81;text-shadow:0 2px 0 #fff`;
	document.body.appendChild(el);
	animate(el, { y: -60, opacity: [1, 0], duration: 1100, ease: "outCubic", onComplete: () => el.remove() });
}
