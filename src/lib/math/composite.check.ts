/**
 * Sanity checks for « Figures composées ». Run: npx tsx src/lib/math/composite.check.ts
 */
import {
	compositePuzzle,
	compositeScore,
	compositeSolution,
	decompositionOk,
	outlineArea,
	type Piece,
} from "./composite";

let failed = 0;
function ok(name: string, cond: boolean, info = "") {
	if (!cond) {
		failed++;
		console.log(`FAIL ${name} ${info}`);
	}
}

const kinds: Record<string, number> = {};
let hidden = 0;
for (let seed = 1; seed <= 400; seed++) {
	const c = compositePuzzle(seed);
	ok(
		`#${seed} outline area`,
		Math.abs(Math.abs(outlineArea(c)) - c.area) < 1e-6 * c.area,
	);
	ok(`#${seed} reference decomposition`, decompositionOk(c, c.pieces));
	ok(
		`#${seed} reference scores 1`,
		compositeScore(c, {
			pieces: c.pieces,
			per: c.perimeter,
			area: c.area / 144,
		}).score === 1,
	);
	// a wrong cut: drop the last piece, or flip its sign
	const last = c.pieces[c.pieces.length - 1];
	ok(
		`#${seed} missing piece fails`,
		!decompositionOk(c, c.pieces.slice(0, -1)),
	);
	ok(
		`#${seed} flipped piece fails`,
		!decompositionOk(c, [
			...c.pieces.slice(0, -1),
			{ ...last, s: -last.s as 1 | -1 },
		]),
	);
	for (const p of c.pieces) kinds[p.k] = (kinds[p.k] ?? 0) + 1;
	hidden += c.segs.filter((s) => s.hidden).length;
	ok(`#${seed} labels`, c.labels.length >= 3, String(c.labels.length));
}
console.log("pieces used:", kinds, "· hidden runs:", hidden);

// an additive decomposition of an L is accepted too
{
	const c = compositePuzzle(7);
	console.log(
		c.W,
		c.H,
		c.pieces.map((p) => `${p.s > 0 ? "+" : "-"}${p.k}`).join(" "),
	);
	console.log(compositeSolution(c).join("\n"));
}

// a rectangle with a notch at the top right, cut two ways
{
	const L: Piece[] = [
		{ k: "rect", s: 1, x0: 0, y0: 0, x1: 10, y1: 4 },
		{ k: "rect", s: -1, x0: 10, y0: 0, x1: 6, y1: 2 },
	];
	const add: Piece[] = [
		{ k: "rect", s: 1, x0: 0, y0: 0, x1: 6, y1: 4 },
		{ k: "rect", s: 1, x0: 6, y0: 2, x1: 10, y1: 4 },
	];
	const fake = {
		...compositePuzzle(1),
		pieces: L,
		area: 32,
		box: { x0: 0, y0: 0, x1: 10, y1: 4 },
	};
	ok("additive L", decompositionOk(fake, add));
	ok(
		"overlapping L fails",
		!decompositionOk(fake, [
			...add,
			{ k: "rect", s: 1, x0: 5, y0: 0, x1: 6, y1: 4 },
		]),
	);
}

console.log(failed ? `${failed} failed` : "all ok");
process.exit(failed ? 1 : 0);
