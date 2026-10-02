/**
 * Sanity checks for the « plan de débit » solver. Run: npx tsx src/lib/math/layout.check.ts
 */
import {
	fitCount,
	formatInches,
	LAYOUT_VARIANTS,
	layoutConflicts,
	layoutPuzzle,
	solveLayout,
	solvePuzzle,
} from "./layout";

let failed = 0;
function eq(name: string, got: unknown, want: unknown) {
	const ok = JSON.stringify(got) === JSON.stringify(want);
	if (!ok) failed++;
	console.log(
		`${ok ? "ok  " : "FAIL"} ${name}: ${JSON.stringify(got)}${ok ? "" : ` (want ${JSON.stringify(want)})`}`,
	);
}

// the book's example (C5 p. 192): a 7 1/2 po board gives two 2 1/2 po strips, not three
eq("7 1/2 po / 2 1/2 po strips", fitCount(7.5, 2.5), 2);
eq("7 1/2 po / 2 1/2 po, no kerf", fitCount(7.5, 2.5, 0), 3);
eq("7 3/4 po / 2 1/2 po strips", fitCount(7.75, 2.5), 3);
eq("96 po / 24 po lengths", fitCount(96, 24), 3);
eq("97 po / 24 po lengths", fitCount(97, 24), 4);
const book = solveLayout(7.5, 96, 2.5, 24);
eq("7 1/2 × 96 board, 2 1/2 × 24 parts", book.count, 6);
eq("… without kerf", book.noKerf, 12);
eq("… grid", [book.straight.across, book.straight.along], [2, 3]);
const rest = 7.5 - (2 * 2.5 + 1 / 8);
eq("… remainder across (po)", formatInches(rest), "2 3/8");

// grain matters: turning is not allowed even if it would give more
const g = solveLayout(48, 96, 30, 12, 1 / 8, false);
eq("plywood 48 × 96, 30 × 12 grain along 12", g.count, 7);
eq(
	"… same parts, MDF (turn allowed)",
	solveLayout(48, 96, 30, 12, 1 / 8, true).count,
	10,
);

// 4 × 8 pi sheet: 12 × 24 gives 3 × 3 with kerf; the 49 × 97 oversize sheet gives 4 × 4
eq("48 × 96, 12 × 24", solveLayout(48, 96, 12, 24).count, 9);
eq("49 × 97, 12 × 24", solveLayout(49, 97, 12, 24).count, 16);

// mixed orientations beat both straight grids
const m = solveLayout(49, 97, 14, 20, 1 / 8, true);
console.log(
	`     49 × 97, 14 × 20 MDF: ${m.count} (straight ${m.straight.count}, turned ${m.turned?.count}, mixed ${m.mixed})`,
);
eq(
	"mixed ≥ straight grids",
	m.count >= Math.max(m.straight.count, m.turned?.count ?? 0),
	true,
);

// the shown layout is valid and matches the count
for (const variant of LAYOUT_VARIANTS)
	for (let seed = 1; seed <= 200; seed++) {
		const p = layoutPuzzle(seed, variant);
		const s = solvePuzzle(p);
		const bad = layoutConflicts(s.parts, p.stock.width, p.stock.length, p.kerf);
		if (bad.some(Boolean) || s.parts.length !== s.count) {
			failed++;
			console.log(`FAIL layout ${variant} #${seed}`, p, s.count);
		}
		const sizes = s.parts.every(
			(q) =>
				(Math.abs(q.w - p.part.length) < 1e-9 &&
					Math.abs(q.h - p.part.width) < 1e-9 &&
					!q.rotated) ||
				(p.canRotate &&
					q.rotated &&
					Math.abs(q.h - p.part.length) < 1e-9 &&
					Math.abs(q.w - p.part.width) < 1e-9),
		);
		if (!sizes) {
			failed++;
			console.log(`FAIL sizes ${variant} #${seed}`);
		}
	}

// variety of the generated puzzles
for (const variant of LAYOUT_VARIANTS) {
	let trap = 0;
	let mixed = 0;
	const counts: number[] = [];
	const t0 = performance.now();
	for (let seed = 1; seed <= 200; seed++) {
		const s = solvePuzzle(layoutPuzzle(seed, variant));
		if (s.noKerf > s.count) trap++;
		if (s.mixed) mixed++;
		counts.push(s.count);
	}
	const ms = (performance.now() - t0) / 200;
	console.log(
		`     ${variant}: kerf trap ${trap}/200, mixed ${mixed}/200, count ${Math.min(...counts)}..${Math.max(...counts)}, ${ms.toFixed(1)} ms/puzzle`,
	);
}
for (let seed = 1; seed <= 4; seed++)
	for (const variant of LAYOUT_VARIANTS) {
		const p = layoutPuzzle(seed, variant);
		const s = solvePuzzle(p);
		console.log(
			`     #${seed} ${variant}: ${formatInches(p.stock.width)} × ${formatInches(p.stock.length)} ← ${formatInches(p.part.width)} × ${formatInches(p.part.length)} = ${s.count} (no kerf ${s.noKerf}${s.mixed ? ", mixed" : ""})`,
		);
	}

eq("formatInches", [7.25, 0.125, 96, 3.625, 0].map(formatInches), [
	"7 1/4",
	"1/8",
	"96",
	"3 5/8",
	"0",
]);
if (failed) {
	console.log(`${failed} failure(s)`);
	process.exit(1);
}
console.log("all good");
