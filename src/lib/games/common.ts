import * as THREE from "three";
import { ANATOMY } from "#/data/anatomy";
import { SPECIES, type SpeciesDef } from "#/data/species";
import type { Rng } from "#/lib/rng";
import { type GrainWave, type LogPlacement, longGrainPlacement, withAxisSwap, type WoodLook } from "#/lib/wood/material";

export type Vec3 = [number, number, number];
export type Axis = "x" | "y" | "z";
export type ModuleId = "grain" | "tools" | "cuts" | "species" | "plans" | "math" | "terms";

export const LOG_RADIUS_MM = 260;

export interface PieceSpec {
	id: string;
	/** box size [x, y, z] in dm, or slab dims */
	size: Vec3;
	position: Vec3;
	rotation?: Vec3;
	placement: LogPlacement;
	speciesId: string;
	seed: number;
	shape?: "box" | "slab";
	/** for slabs: chord distance from pith (mm) */
	slabChordMm?: number;
}

const BARK: Record<string, string> = {
	yellow_birch: "#7a6048",
	sugar_maple: "#4f463d",
	american_beech: "#8d8b85",
	poplar: "#8a8a74",
	basswood: "#5d5347",
	white_ash: "#5f5a50",
	white_oak: "#6e665a",
	black_cherry: "#3b2d26",
};

export function speciesById(id: string): SpeciesDef {
	return SPECIES.find((s) => s.id === id) ?? SPECIES[0];
}

export function lookOf(s: SpeciesDef): WoodLook {
	return {
		heartwood: s.heartwood,
		sapwood: s.sapwood,
		latewood: s.latewood,
		rayColor: s.rayColor,
		bark: BARK[s.id] ?? "#4a3a2c",
		heartRatio: s.heartRatio,
		sapHeartContrast: s.sapHeartContrast,
		ringWidthMm: s.ringWidthMm,
		latewoodFraction: s.latewoodFraction,
		transition: s.transition,
		porosity: s.porosity,
		earlyPoreSize: s.earlyPoreSize,
		latePoreSize: s.latePoreSize,
		poreDensity: s.poreDensity,
		poreContrast: s.poreContrast,
		tyloses: s.tyloses,
		rayVisibility: s.rayVisibility,
		rayHeightMm: s.rayHeightMm,
		rayWidth: s.rayWidth,
		gum: s.gum,
		gumColor: s.gumColor,
		extra: ANATOMY[s.id],
	};
}

/** Species whose grain reads well from a distance (for grain / cut puzzles). */
export const READABLE_SPECIES = ["red_oak", "white_oak", "white_ash", "black_walnut", "butternut", "black_cherry", "american_beech"];

/**
 * Position a board cross-section (width W, thickness T, in mm) in the log with a given ring angle
 * at its centre (0° = rings parallel to the face, 90° = perpendicular). Returns null if it can't fit.
 */
export function boardInLog(
	rng: Rng,
	opts: {
		ringAngleDeg: number;
		widthMm: number;
		thickMm: number;
		dMin?: number;
		dMax?: number;
		slope?: number;
		runout?: number;
		wave?: GrainWave;
		logR?: number;
		allowBark?: boolean;
	},
): LogPlacement | null {
	const R = opts.logR ?? LOG_RADIUS_MM;
	const phi = THREE.MathUtils.degToRad(opts.ringAngleDeg);
	for (let tries = 0; tries < 40; tries++) {
		const beta = rng.range(0, Math.PI * 2);
		const d = rng.range(opts.dMin ?? 40, opts.dMax ?? R * 0.8);
		const cx = d * Math.cos(beta);
		const cy = d * Math.sin(beta);
		// width axis makes (90° - phi) with the radial direction
		const alpha = beta + (Math.PI / 2 - phi) * rng.sign();
		const w = new THREE.Vector2(Math.cos(alpha), Math.sin(alpha));
		const t = new THREE.Vector2(Math.sin(alpha), -Math.cos(alpha));
		const c = new THREE.Vector2(cx, cy);
		let fits = true;
		for (const sw of [-1, 1])
			for (const st of [-1, 1]) {
				const p = c
					.clone()
					.addScaledVector(w, (sw * opts.widthMm) / 2)
					.addScaledVector(t, (st * opts.thickMm) / 2);
				if (p.length() > R - 4) fits = false;
			}
		// avoid the pith for regular boards
		if (c.length() < opts.thickMm) fits = false;
		if (!fits && !opts.allowBark) continue;
		return longGrainPlacement({
			cx,
			cy,
			cz: rng.range(0, 3000),
			widthAngle: alpha,
			slope: opts.slope,
			runout: opts.runout,
			wave: opts.wave,
		});
	}
	return null;
}

/** Board placement guaranteed to succeed (falls back to a generic flat-sawn board). */
export function anyBoard(rng: Rng, widthMm: number, thickMm: number, extra: Partial<Parameters<typeof boardInLog>[1]> = {}) {
	return (
		boardInLog(rng, { ringAngleDeg: rng.range(0, 90), widthMm, thickMm, ...extra }) ??
		longGrainPlacement({ cx: 0, cy: 150, widthAngle: 0, ...extra })
	);
}

/** Make fibres run along another object axis. */
export function alongAxis(p: LogPlacement, axis: Axis) {
	return withAxisSwap(p, axis);
}

/** Measured ring angle (deg) at the centre of a board placement (object Z = width axis). */
export function ringAngleOf(p: LogPlacement) {
	const c = new THREE.Vector2(p.center[0], p.center[1]);
	const e = p.basis.elements; // column-major; column 2 = object Z (width) in log space
	const w = new THREE.Vector2(e[6], e[7]).normalize();
	const radial = c.normalize();
	const cosToRadial = Math.abs(w.dot(radial));
	return 90 - THREE.MathUtils.radToDeg(Math.acos(Math.min(1, cosToRadial)));
}

export const AXES: Axis[] = ["x", "y", "z"];

export function axisVector(a: Axis) {
	return a === "x" ? new THREE.Vector3(1, 0, 0) : a === "y" ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
}

/** Random orientation made of quarter turns plus a small wobble, so the viewer must really look. */
export function randomGroupRotation(rng: Rng, wobble = 0.25): Vec3 {
	const q = () => (rng.int(0, 3) * Math.PI) / 2;
	return [rng.chance(0.4) ? q() : rng.range(-wobble, wobble), q() + rng.range(-wobble, wobble), rng.chance(0.3) ? q() : 0];
}

// ---------------------------------------------------------------------------
// Slab ("croûte"): one sawn face, the other the round bark surface
// ---------------------------------------------------------------------------

export const BARK_MM = 9;

/** Vertical offset (dm) used to centre the slab geometry; shared by geometry and placement. */
export function slabMidY(chordMm: number) {
	return (chordMm + LOG_RADIUS_MM + BARK_MM) / 2 / 100;
}

/** Object X → log Z, object Y → log y, object Z → −log x (right-handed). */
export function slabPlacement(chordMm: number, cz: number): LogPlacement {
	const m = new THREE.Matrix4().makeBasis(
		new THREE.Vector3(0, 0, 1),
		new THREE.Vector3(0, 1, 0),
		new THREE.Vector3(-1, 0, 0),
	);
	return { center: [0, slabMidY(chordMm) * 100, cz], basis: new THREE.Matrix3().setFromMatrix4(m) };
}

export function slabGeometry(chordMm: number, length: number) {
	const Rb = (LOG_RADIUS_MM + BARK_MM) / 100;
	const c = chordMm / 100;
	const a = Math.sqrt(Rb * Rb - c * c);
	const shape = new THREE.Shape();
	shape.moveTo(-a, c);
	shape.lineTo(a, c);
	shape.absarc(0, 0, Rb, Math.atan2(c, a), Math.PI - Math.atan2(c, a), false);
	shape.closePath();
	const g = new THREE.ExtrudeGeometry(shape, {
		depth: length,
		bevelEnabled: true,
		bevelSize: 0.01,
		bevelThickness: 0.01,
		bevelSegments: 1,
		curveSegments: 48,
	});
	g.translate(0, 0, -length / 2);
	g.rotateY(Math.PI / 2);
	g.translate(0, -slabMidY(chordMm), 0);
	g.computeVertexNormals();
	return g;
}

/** Bounding size of a piece in object space (handles slabs). */
export function pieceSize(p: PieceSpec): Vec3 {
	if (p.shape === "slab" && p.slabChordMm) {
		const Rb = (LOG_RADIUS_MM + BARK_MM) / 100;
		const c = p.slabChordMm / 100;
		return [p.size[0], Rb - c, 2 * Math.sqrt(Rb * Rb - c * c)];
	}
	return p.size;
}
