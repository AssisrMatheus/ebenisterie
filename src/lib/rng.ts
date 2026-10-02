/** Small seeded PRNG (mulberry32) so daily challenges are reproducible. */
export type Rng = {
	(): number;
	range(min: number, max: number): number;
	int(min: number, maxInclusive: number): number;
	pick<T>(arr: readonly T[]): T;
	shuffle<T>(arr: readonly T[]): T[];
	chance(p: number): boolean;
	sign(): 1 | -1;
};

export function createRng(seed: number): Rng {
	let a = seed >>> 0;
	const next = (() => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	}) as Rng;
	next.range = (min, max) => min + (max - min) * next();
	next.int = (min, max) => Math.floor(min + (max - min + 1) * next());
	next.pick = (arr) => arr[Math.floor(next() * arr.length)];
	next.shuffle = (arr) => {
		const out = [...arr];
		for (let i = out.length - 1; i > 0; i--) {
			const j = Math.floor(next() * (i + 1));
			[out[i], out[j]] = [out[j], out[i]];
		}
		return out;
	};
	next.chance = (p) => next() < p;
	next.sign = () => (next() < 0.5 ? -1 : 1);
	return next;
}

export function hashString(s: string) {
	let h = 2166136261;
	for (let i = 0; i < s.length; i++) {
		h ^= s.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}

export function randomSeed() {
	return Math.floor(Math.random() * 2 ** 31);
}

/** Local calendar day, YYYY-MM-DD. */
export function today() {
	const d = new Date();
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
