import * as THREE from "three";
import type { Rng } from "#/lib/rng";
import { fiberAt, type LogPlacement, MM_PER_UNIT, placementMatrix } from "#/lib/wood/material";
import { AXES, type Axis, alongAxis, anyBoard, axisVector, type PieceSpec, READABLE_SPECIES, type Vec3 } from "./common";

export type SurfaceName = "face" | "chant" | "bout";

// ---------------------------------------------------------------------------
// Naming the surfaces
// ---------------------------------------------------------------------------

export interface NamingQuestion {
	kind: "naming";
	itemKey: string;
	piece: PieceSpec;
	groupRotation: Vec3;
	/** object-space outward normal of the highlighted surface */
	normal: Vec3;
	answer: SurfaceName;
}

// ---------------------------------------------------------------------------
// Signed grain direction
// ---------------------------------------------------------------------------

export type SignedAxis = "+x" | "-x" | "+y" | "-y" | "+z" | "-z";
export const SIGNED_AXES: SignedAxis[] = ["+x", "-x", "+y", "-y", "+z", "-z"];

export function signedVector(s: SignedAxis) {
	return axisVector(s[1] as Axis).multiplyScalar(s[0] === "+" ? 1 : -1);
}

export type DirAssembly =
	| "board"
	| "cross_panel"
	| "block"
	| "breadboard"
	| "frame"
	| "leg_apron"
	| "plywood"
	| "end_grain_board";

/** One zone of a board, or one piece of an assembly, whose grain direction must be found. */
export interface DirRegion {
	id: string;
	pieceId: string;
	/** assembly-space point in the middle of the region, on its parement */
	center: Vec3;
	/** outward normal of the parement (reference face) */
	normal: Vec3;
	/** direction along the fibres in which they rise out of the parement */
	answer: SignedAxis;
	/** exact (slightly tilted) fibre direction, signed like `answer` */
	fiber: Vec3;
	/** for zones: extent along the board's length axis */
	span?: [number, number];
}

export interface DirectionQuestion {
	kind: "direction";
	itemKey: string;
	assembly: DirAssembly;
	pieces: PieceSpec[];
	regions: DirRegion[];
	/** parement outlines to draw: piece + outward normal */
	parements: { pieceId: string; normal: Vec3 }[];
	/** zone separators on a single board */
	boundaries?: { pieceId: string; axis: Axis; at: number[] };
	/** grain changes direction inside a single board */
	reversing: boolean;
	groupRotation: Vec3;
	/** main piece axes, for the Face / Chant / Bout camera buttons */
	axes?: { bout: Axis; face: Axis; chant: Axis };
}

export type GrainQuestion = NamingQuestion | DirectionQuestion;

let pid = 0;
const nextId = () => `p${++pid}`;

function piece(rng: Rng, speciesId: string, size: Vec3, position: Vec3, fiber: Axis): PieceSpec {
	// the cross-section of the log is taken from the two non-fibre dimensions
	const dims = { x: size[0], y: size[1], z: size[2] };
	const others = AXES.filter((a) => a !== fiber).map((a) => dims[a] * MM_PER_UNIT);
	const placement = alongAxis(anyBoard(rng, Math.max(...others), Math.min(...others)), fiber);
	return { id: nextId(), size, position, placement, speciesId, seed: rng.int(1, 999) };
}

const vec = (v: Vec3) => new THREE.Vector3(...v);
const arr = (v: THREE.Vector3) => v.toArray() as Vec3;

/**
 * Tilt the fibres (object axis `a`) by `gamma` towards/away from normal `n`, so that the grain
 * runs out through that surface — without it a direction relative to the face is undefined.
 */
function tiltTowards(p: LogPlacement, a: Axis, n: THREE.Vector3, gamma: number): LogPlacement {
	const k = axisVector(a).cross(n);
	if (k.lengthSq() < 1e-6) return p;
	const r = new THREE.Matrix4().makeRotationAxis(k.normalize(), gamma);
	const m = new THREE.Matrix4().setFromMatrix3(p.basis).multiply(r);
	return { ...p, basis: new THREE.Matrix3().setFromMatrix4(m) };
}

/** Rule: follow the fibres in the direction where they come up and out of the parement. */
export function directionAt(p: PieceSpec, local: THREE.Vector3, n: THREE.Vector3) {
	const f = fiberAt(p.placement, local);
	const comps = [Math.abs(f.x), Math.abs(f.y), Math.abs(f.z)];
	const ai = comps.indexOf(Math.max(...comps));
	const a = AXES[ai];
	const along = f.getComponent(ai);
	let rise = f.dot(n);
	if (Math.abs(rise) < 1e-6) rise = 1;
	const s = Math.sign(along * rise) >= 0 ? "+" : "-";
	const signed = f.clone().multiplyScalar(Math.sign(rise));
	return { answer: `${s}${a}` as SignedAxis, fiber: arr(signed.normalize()) };
}

function regionFor(p: PieceSpec, n: THREE.Vector3, local = new THREE.Vector3()): DirRegion {
	const onFace = local.clone().add(n.clone().multiply(vec(p.size)).multiplyScalar(0.5));
	const { answer, fiber } = directionAt(p, onFace, n);
	return {
		id: nextId(),
		pieceId: p.id,
		center: arr(onFace.add(vec(p.position))),
		normal: arr(n),
		answer,
		fiber,
	};
}

/** Quarter turn about Y that keeps every parement facing the default camera (from +x +y +z). */
function facingRotation(rng: Rng, normals: THREE.Vector3[]): Vec3 {
	const cam = new THREE.Vector3(0.75, 0.62, 1).normalize();
	const ok: number[] = [];
	for (let i = 0; i < 4; i++) {
		const e = new THREE.Euler(0, (i * Math.PI) / 2, 0);
		if (normals.every((n) => n.clone().applyEuler(e).dot(cam) > 0.2)) ok.push(i);
	}
	const i = ok.length ? rng.pick(ok) : 0;
	return [0, (i * Math.PI) / 2, 0];
}

const tilt = (rng: Rng) => THREE.MathUtils.degToRad(rng.range(5, 10)) * rng.sign();

/** Piece of an assembly with fibres along `fiber`, whose grain runs out through `n`. */
function tiltedPiece(rng: Rng, sp: string, size: Vec3, position: Vec3, fiber: Axis, n: THREE.Vector3) {
	const p = piece(rng, sp, size, position, fiber);
	return { ...p, placement: tiltTowards(p.placement, fiber, n, tilt(rng)) };
}

// ---------------------------------------------------------------------------

function genNaming(rng: Rng, forced?: SurfaceName): NamingQuestion {
	const speciesId = rng.pick(READABLE_SPECIES);
	const L = rng.range(3.2, 5);
	const T = rng.range(0.25, 0.5);
	const W = rng.range(0.9, 1.8);
	const p = piece(rng, speciesId, [L, T, W], [0, 0, 0], "x");
	const answer = forced ?? rng.pick<SurfaceName>(["face", "chant", "bout"]);
	const s = rng.sign();
	const normal: Vec3 = answer === "face" ? [0, s, 0] : answer === "chant" ? [0, 0, s] : [s, 0, 0];
	return {
		kind: "naming",
		itemKey: `grain:naming:${answer}`,
		piece: p,
		groupRotation: [rng.range(-0.15, 0.15), rng.range(0, Math.PI * 2), rng.chance(0.3) ? Math.PI / 2 : 0],
		normal,
		answer,
	};
}

/**
 * A single board lying along a random axis, divided in zones. With `reversals` > 0 the fibres
 * undulate so the direction flips once (e.g. a third one way, two thirds the other) or twice.
 */
function genBoard(rng: Rng, reversals: 0 | 1 | 2): DirectionQuestion {
	const sp = rng.pick(READABLE_SPECIES);
	const r = rng();
	const long: Axis = r < 0.6 ? "x" : r < 0.85 ? "z" : "y";
	const [thick, width] = rng.shuffle(AXES.filter((a) => a !== long)) as [Axis, Axis];
	const L = long === "y" ? rng.range(3, 3.6) : rng.range(4.2, 5.2);
	const W = rng.range(1.1, 1.5);
	const T = rng.range(0.3, 0.45);
	const size = { x: 0, y: 0, z: 0 };
	size[long] = L;
	size[width] = W;
	size[thick] = T;
	const sizeV: Vec3 = [size.x, size.y, size.z];

	// parement: the face most of the time, sometimes the chant
	const parAxis = rng.chance(0.65) ? thick : width;
	const n = axisVector(parAxis);

	// board-local (X length, Y thickness, Z width) → our axes
	const base = anyBoard(rng, W * MM_PER_UNIT, T * MM_PER_UNIT, { dMin: 90 });
	const perm = new THREE.Matrix4().makeBasis(
		new THREE.Vector3().setComponent(AXES.indexOf(long), 1),
		new THREE.Vector3().setComponent(AXES.indexOf(thick), 1),
		new THREE.Vector3().setComponent(AXES.indexOf(width), 1),
	);
	// perm maps local→ours; we need ours→local = transpose
	const toLocal = new THREE.Matrix3().setFromMatrix4(perm).transpose();
	let placement: LogPlacement = { ...base, basis: base.basis.clone().multiply(toLocal) };

	const along = (c: number) => axisVector(long).multiplyScalar(c);
	const crossings: number[] = [];
	if (reversals === 0) {
		placement = tiltTowards(placement, long, n, tilt(rng));
	} else {
		const nLog = n.clone().applyMatrix3(placement.basis);
		const dir = new THREE.Vector2(nLog.x, nLog.y).normalize();
		const lambda =
			reversals === 1 ? L * MM_PER_UNIT * rng.range(2.2, 2.6) : L * MM_PER_UNIT * rng.range(0.76, 0.84);
		const k = (2 * Math.PI) / lambda;
		const amp = Math.tan(THREE.MathUtils.degToRad(rng.range(7, 11))) / k;
		const c1 =
			reversals === 1
				? (L / 6) * rng.sign() + rng.range(-0.05, 0.05) * L
				: -L / 2 + L * rng.range(0.22, 0.3);
		const zAt = (c: number) => along(c).applyMatrix4(placementMatrix(placement)).z;
		const phase = Math.PI / 2 - k * zAt(c1) + (rng.chance(0.5) ? Math.PI : 0);
		placement = { ...placement, wave: { dir: [dir.x, dir.y], amp, length: lambda, phase } };
		crossings.push(c1);
	}
	const p: PieceSpec = { id: nextId(), size: sizeV, position: [0, 0, 0], placement, speciesId: sp, seed: rng.int(1, 999) };

	// find zones by walking along the parement and watching the answer flip
	const face = n.clone().multiplyScalar(size[parAxis] / 2);
	const samples = 240;
	let prev: SignedAxis | null = null;
	const cuts: number[] = [];
	for (let i = 0; i <= samples; i++) {
		const c = -L / 2 + (L * i) / samples;
		const { answer } = directionAt(p, along(c).add(face), n);
		if (prev && answer !== prev) cuts.push(c);
		prev = answer;
	}
	// uniform boards still get zones, so the zone count gives nothing away
	if (cuts.length === 0 && rng.chance(0.6)) cuts.push(rng.range(-0.18, 0.18) * L);
	const bounds = [-L / 2, ...cuts.filter((c) => c > -L / 2 + 0.3 && c < L / 2 - 0.3), L / 2];

	const regions: DirRegion[] = [];
	for (let i = 0; i < bounds.length - 1; i++) {
		const mid = (bounds[i] + bounds[i + 1]) / 2;
		const reg = regionFor(p, n, along(mid));
		reg.span = [bounds[i], bounds[i + 1]];
		regions.push(reg);
	}
	return {
		kind: "direction",
		itemKey: reversals ? "grain:dir:board:reversing" : "grain:dir:board",
		assembly: "board",
		pieces: [p],
		regions,
		parements: [{ pieceId: p.id, normal: arr(n) }],
		boundaries: { pieceId: p.id, axis: long, at: bounds.slice(1, -1) },
		reversing: reversals > 0,
		groupRotation: facingRotation(rng, [n]),
		axes: { bout: long, face: thick, chant: width },
	};
}

function genAssembly(rng: Rng, kind: Exclude<DirAssembly, "board">): DirectionQuestion {
	const sp = rng.pick(READABLE_SPECIES);
	const sp2 = rng.pick(READABLE_SPECIES.filter((s) => s !== sp));
	const up = new THREE.Vector3(0, 1, 0);
	const front = new THREE.Vector3(0, 0, 1);
	const pieces: PieceSpec[] = [];
	const regions: DirRegion[] = [];
	const parements: DirectionQuestion["parements"] = [];
	const add = (p: PieceSpec, n: THREE.Vector3, withRegion = true) => {
		pieces.push(p);
		parements.push({ pieceId: p.id, normal: arr(n) });
		if (withRegion) regions.push(regionFor(p, n));
	};

	switch (kind) {
		case "cross_panel":
			add(tiltedPiece(rng, sp, [3.6, 0.25, 1.4], [0, 0, 0], "z", up), up);
			break;
		case "block": {
			const f = rng.pick(AXES);
			const n = axisVector(rng.pick(AXES.filter((a) => a !== f)));
			const s = rng.range(1.1, 1.4);
			add(tiltedPiece(rng, sp, [s, s * rng.range(0.85, 1), s * rng.range(0.85, 1.05)], [0, 0, 0], f, n), n);
			break;
		}
		case "breadboard": {
			const W = 2.2;
			add(tiltedPiece(rng, sp, [3.4, 0.25, W], [0, 0, 0], "x", up), up);
			add(tiltedPiece(rng, sp, [0.5, 0.25, W], [-1.95, 0, 0], "z", up), up);
			add(tiltedPiece(rng, sp, [0.5, 0.25, W], [1.95, 0, 0], "z", up), up);
			break;
		}
		case "frame":
			add(tiltedPiece(rng, sp, [0.5, 0.25, 3], [-1.5, 0, 0], "z", up), up);
			add(tiltedPiece(rng, sp, [0.5, 0.25, 3], [1.5, 0, 0], "z", up), up);
			add(tiltedPiece(rng, sp, [2.5, 0.25, 0.5], [0, 0, -1.25], "x", up), up);
			add(tiltedPiece(rng, sp, [2.5, 0.25, 0.5], [0, 0, 1.25], "x", up), up);
			break;
		case "leg_apron":
			add(tiltedPiece(rng, sp, [0.5, 3, 0.5], [-1.25, 0, 0], "y", front), front);
			add(tiltedPiece(rng, sp, [2.5, 0.8, 0.22], [0.25, 1.0, 0.1], "x", front), front);
			break;
		case "plywood": {
			const n = rng.pick([3, 5]);
			const t = 0.06;
			const f0: Axis = rng.pick(["x", "z"]);
			for (let i = 0; i < n; i++) {
				const f: Axis = i % 2 === 0 ? f0 : f0 === "x" ? "z" : "x";
				const top = i === n - 1;
				add(tiltedPiece(rng, i % 2 ? sp2 : sp, [3, t, 2], [0, (i - (n - 1) / 2) * t, 0], f, up), up, top);
			}
			parements.splice(0, parements.length - 1);
			break;
		}
		case "end_grain_board": {
			const c = 0.55;
			for (let i = 0; i < 4; i++)
				for (let j = 0; j < 2; j++) {
					const p = piece(rng, (i + j) % 2 ? sp2 : sp, [c, 0.4, c], [(i - 1.5) * c, 0, (j - 0.5) * c], "y");
					// only two blocks are asked, the rest is context
					add(p, up, (i === 0 && j === 0) || (i === 3 && j === 1));
				}
			break;
		}
	}
	return {
		kind: "direction",
		itemKey: `grain:dir:${kind}`,
		assembly: kind,
		pieces,
		regions,
		parements,
		reversing: false,
		groupRotation: facingRotation(rng, regions.map((r) => vec(r.normal))),
	};
}

export const DIR_ASSEMBLIES: Exclude<DirAssembly, "board">[] = [
	"cross_panel",
	"block",
	"breadboard",
	"frame",
	"leg_apron",
	"plywood",
	"end_grain_board",
];

export const GRAIN_ITEM_KEYS = [
	"grain:naming:face",
	"grain:naming:chant",
	"grain:naming:bout",
	"grain:dir:board",
	"grain:dir:board:reversing",
	...DIR_ASSEMBLIES.map((k) => `grain:dir:${k}`),
];

export function generateGrainQuestion(rng: Rng, itemKey?: string): GrainQuestion {
	if (itemKey?.startsWith("grain:naming")) return genNaming(rng, itemKey.split(":")[2] as SurfaceName | undefined);
	if (itemKey === "grain:dir:board") return genBoard(rng, 0);
	if (itemKey === "grain:dir:board:reversing") return genBoard(rng, rng.chance(0.7) ? 1 : 2);
	if (itemKey?.startsWith("grain:dir:")) return genAssembly(rng, itemKey.split(":")[2] as Exclude<DirAssembly, "board">);
	const r = rng();
	if (r < 0.2) return genNaming(rng);
	if (r < 0.65) return genBoard(rng, rng.chance(0.5) ? 0 : rng.chance(0.7) ? 1 : 2);
	return genAssembly(rng, rng.pick(DIR_ASSEMBLIES));
}

// scoring ---------------------------------------------------------------------

/** Exact direction = 1, right axis but backwards = 0.25. */
export function scoreDirection(q: DirectionQuestion, picks: Record<string, SignedAxis | undefined>) {
	let s = 0;
	for (const r of q.regions) {
		const p = picks[r.id];
		if (p === r.answer) s += 1;
		else if (p && p[1] === r.answer[1]) s += 0.25;
	}
	return s / q.regions.length;
}
