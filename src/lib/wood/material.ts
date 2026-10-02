import * as THREE from "three";
import { woodFunctionsGlsl, woodUniformsGlsl, woodVertexGlsl } from "./woodShader";

/** Scene units are decimetres; the shader works in millimetres of the log. */
export const MM_PER_UNIT = 100;

export type Porosity = "ring" | "semi-ring" | "diffuse";

/** Visual anatomy parameters of a wood species (subset of SpeciesDef). */
export interface WoodLook {
	heartwood: string;
	sapwood: string;
	latewood: string;
	rayColor: string;
	bark?: string;
	heartRatio: number;
	sapHeartContrast: number;
	ringWidthMm: number;
	latewoodFraction: number;
	transition: "abrupt" | "gradual";
	porosity: Porosity;
	earlyPoreSize: number;
	latePoreSize: number;
	poreDensity: number;
	poreContrast: number;
	tyloses: boolean;
	rayVisibility: number;
	rayHeightMm: number;
	rayWidth: number;
	figure?: number;
	/** 0..1 abundance of gum (cherry) or resin (pine) pockets */
	gum?: number;
	gumColor?: string;
	/** fine anatomy & figure (see src/data/anatomy.ts) */
	extra?: AnatomyExtra;
}

/** Optional per-species anatomy used for identification detail. */
export interface AnatomyExtra {
	/** fraction of heartwood pores plugged by tyloses (0..1) and optional deposit colour */
	tylFill?: number;
	tylCol?: string;
	/** ring-porous latewood layout: 0 random, 1 red-oak radial lines, 2 white-oak flames */
	lwMode?: 0 | 1 | 2;
	lwTract?: number;
	lwTractW?: number;
	lwSp?: number;
	lwRad?: number;
	lwGrade?: number;
	/** max extra pores in a radial multiple */
	poreMult?: number;
	/** diffuse-porous latewood pore frequency multiplier (beech) */
	lateDrop?: number;
	/** semi-ring-porous: row of larger pores opening each ring (cherry) */
	initRow?: number;
	/** paratracheal parenchyma halo radius factor (latewood / earlywood), sideways confluence */
	haloK?: number;
	haloKEarly?: number;
	haloConfl?: number;
	parCol?: string;
	/** marginal parenchyma line at the ring boundary; mode 0 continuous, 1 spotty, 2 intermittent */
	margW?: number;
	margCol?: string;
	margAmt?: number;
	margMode?: 0 | 1 | 2;
	/** tangential parenchyma lines seen only with a lens */
	diffPar?: number;
	diffParCol?: string;
	conifer?: boolean;
	rayWidth?: number;
	rayHeightMm?: number;
	rayVis?: number;
	raySpacing?: number;
	/** true mean ray width (µm); overrides rayWidth */
	rayWidthUm?: number;
	/** ray visibility per face (0..1) */
	rayVisFace?: { end: number; tan: number; rad: number };
	/** ray colour as a multiplier of the local wood colour, per face */
	rayTint?: { end: number; tan: number; rad: number };
	/** storied rays (ripple marks): tier height in mm */
	storyMm?: number;
	/** true vessel lattice spacing in mm */
	poreSpacingMm?: number;
	/** how much vessel lines show on long-grain faces (0..1) */
	poreLongVis?: number;
	/** DEP 5352 guide classification (C4 p. 91 sanding table / species sheets) */
	bookPores?: "ouverts" | "fermés" | "tendre" | "résineux";
	/** what the eye / a 10× lens can see (for UI) */
	poreVis?: { eye: "yes" | "barely" | "no"; lens: "yes" | "barely" | "no" };
	/** pale tissue of the latewood flames (white oak) */
	lwTractCol?: string;
	lwTractAmt?: number;
	rayTanCol?: string;
	rayRadCol?: string;
	rayEndCol?: string;
	rayNode?: number;
	heartIrreg?: number;
	heartLobe?: number;
	heartEdge?: number;
	streak?: number;
	streakCol?: string;
	streakCol2?: string;
	fleck?: number;
	ribbon?: number;
	ribbonPer?: number;
	curlChance?: number;
	curlLen?: number;
	knots?: number;
	knotRmax?: number;
	knotDeath?: number;
	knotSpacing?: number;
	knotCol?: string;
}

export interface GrainWave {
	/** unit direction in the log XY plane in which fibres are displaced */
	dir: [number, number];
	/** amplitude in mm */
	amp: number;
	/** wavelength along the pith axis in mm */
	length: number;
	phase: number;
}

export interface WoodUniforms {
	[name: string]: THREE.IUniform;
}

const lin = (hex: string) => new THREE.Color(hex);

export function createWoodUniforms(look: WoodLook, logRadiusMm = 260, seed = 1): WoodUniforms {
	const u: WoodUniforms = {
		uBoardToLog: { value: new THREE.Matrix4() },
		uHeart: { value: lin(look.heartwood) },
		uSap: { value: lin(look.sapwood) },
		uLate: { value: lin(look.latewood) },
		uRayCol: { value: lin(look.rayColor) },
		uBark: { value: lin(look.bark ?? "#4a3a2c") },
		uHeartR: { value: 0 },
		uLogR: { value: logRadiusMm },
		uHeartBand: { value: 0 },
		uRingW: { value: 3 },
		uLateFrac: { value: 0.3 },
		uTransW: { value: 0.1 },
		uPorosity: { value: 2 },
		uEarlyPore: { value: 0 },
		uLatePore: { value: 0 },
		uPoreSpacing: { value: 1 },
		uPoreDensity: { value: 0.5 },
		uPoreContrast: { value: 0.5 },
		uRayVis: { value: 0 },
		uRayH: { value: 5 },
		uRayW: { value: 0.1 },
		uRaySpacing: { value: 2 },
		uSeed: { value: seed },
		uWave: { value: new THREE.Vector4(1, 0, 0, 200) },
		uWavePhase: { value: 0 },
		uFiberObj: { value: new THREE.Vector3(1, 0, 0) },
		uTint: { value: new THREE.Color("#ffd23f") },
		uTintAmt: { value: 0 },
		uFigure: { value: 0 },
		uGum: { value: 0 },
		uGumCol: { value: new THREE.Color("#2a0e08") },
		uLogToObj: { value: new THREE.Matrix3() },
		uRayTanCol: { value: new THREE.Color() },
		uRayEndCol: { value: new THREE.Color() },
		uHeartIrreg: { value: 0 },
		uHeartLobe: { value: 0 },
		uHeartEdge: { value: 0 },
		uPoreMult: { value: 0 },
		uLateDrop: { value: 1 },
		uInitRow: { value: 0 },
		uLwMode: { value: 0 },
		uLwTract: { value: 1 },
		uLwTractW: { value: 0.2 },
		uLwSp: { value: 0.3 },
		uLwRad: { value: 0.05 },
		uLwGrade: { value: 1 },
		uTylFill: { value: 0 },
		uTylCol: { value: new THREE.Color() },
		uTylColAmt: { value: 0 },
		uHaloK: { value: 0 },
		uHaloKEarly: { value: 0 },
		uHaloConfl: { value: 1 },
		uParCol: { value: new THREE.Color() },
		uMargW: { value: 0.03 },
		uMargCol: { value: new THREE.Color() },
		uMargAmt: { value: 0 },
		uMargMode: { value: 0 },
		uDiffPar: { value: 0 },
		uDiffParCol: { value: new THREE.Color() },
		uConifer: { value: 0 },
		uRayNode: { value: 0 },
		uRibbon: { value: 0 },
		uRibbonPer: { value: 15 },
		uCurlChance: { value: 0 },
		uCurlLen: { value: 20 },
		uFleck: { value: 0 },
		uStreak: { value: 0 },
		uStreakCol: { value: new THREE.Color() },
		uStreakCol2: { value: new THREE.Color() },
		uKnots: { value: 0 },
		uKnotRmax: { value: 3 },
		uKnotDeath: { value: 2 },
		uKnotSpacing: { value: 300 },
		uKnotCol: { value: new THREE.Color() },
		/** relief exaggeration for the procedural bump map */
		uBump: { value: 1.6 },
		uRayVisFace: { value: new THREE.Vector3(1, 1, 1) },
		uFocus: { value: 0 },
		uFocusAmt: { value: 0 },
		uFocusCol: { value: new THREE.Color("#ffca3a") },
		uPoreLongVis: { value: 1 },
		uStory: { value: 0 },
		uLwTractCol: { value: new THREE.Color() },
		uLwTractAmt: { value: 0 },
	};
	applyLook(u, look, logRadiusMm);
	return u;
}

export function applyLook(u: WoodUniforms, look: WoodLook, logRadiusMm = u.uLogR.value as number) {
	(u.uHeart.value as THREE.Color).set(look.heartwood);
	(u.uSap.value as THREE.Color).set(look.sapwood);
	(u.uLate.value as THREE.Color).set(look.latewood);
	(u.uBark.value as THREE.Color).set(look.bark ?? "#4a3a2c");
	u.uLogR.value = logRadiusMm;
	u.uHeartR.value = look.heartRatio * logRadiusMm;
	u.uHeartBand.value = THREE.MathUtils.lerp(14, 1.2, look.sapHeartContrast);
	u.uRingW.value = look.ringWidthMm;
	u.uLateFrac.value = look.latewoodFraction;
	u.uTransW.value = look.transition === "abrupt" ? 0.03 : 0.32;
	u.uPorosity.value = look.porosity === "ring" ? 0 : look.porosity === "semi-ring" ? 1 : 2;
	// sizes are slightly exaggerated so they read on a phone screen
	u.uEarlyPore.value = look.earlyPoreSize * 0.2;
	u.uLatePore.value = look.latePoreSize * 0.2;
	const x = look.extra ?? {};
	// true vessel spacing (mm) when known; true sizes, no artificial floors
	u.uPoreSpacing.value = x.poreSpacingMm ?? THREE.MathUtils.lerp(1.1, 0.34, look.poreDensity);
	u.uPoreDensity.value = 0.45 + 0.5 * look.poreDensity;
	u.uPoreContrast.value = look.poreContrast;
	const rayWidth = x.rayWidth ?? look.rayWidth;
	// per-face visibility (when known) replaces the single legacy value
	u.uRayVis.value = x.rayVisFace ? 1 : (x.rayVis ?? look.rayVisibility);
	u.uRayH.value = Math.max(0.3, x.rayHeightMm ?? look.rayHeightMm);
	u.uRayW.value = x.rayWidthUm ? x.rayWidthUm / 2000 : 0.03 + rayWidth * 0.32;
	u.uRaySpacing.value = x.raySpacing ?? 0.9 + rayWidth * 4.5;
	const set = (k: string, hex: string) => (u[k].value as THREE.Color).set(hex);
	// rays are tinted relative to the local wood (one absolute colour can't be right in both
	// sapwood and heartwood): multipliers for the end, flat-sawn and quartersawn faces
	const base = new THREE.Color(look.heartwood);
	const tintOf = (hex: string) => {
		const c = new THREE.Color(hex);
		return new THREE.Color(
			THREE.MathUtils.clamp(c.r / Math.max(base.r, 0.02), 0.3, 2.2),
			THREE.MathUtils.clamp(c.g / Math.max(base.g, 0.02), 0.3, 2.2),
			THREE.MathUtils.clamp(c.b / Math.max(base.b, 0.02), 0.3, 2.2),
		);
	};
	const t = x.rayTint;
	const rad = t ? new THREE.Color(t.rad, t.rad, t.rad) : tintOf(x.rayRadCol ?? look.rayColor);
	const tan = t ? new THREE.Color(t.tan, t.tan, t.tan) : x.rayTanCol ? tintOf(x.rayTanCol) : rad.clone().multiplyScalar(0.72);
	const end = t ? new THREE.Color(t.end, t.end, t.end) : x.rayEndCol ? tintOf(x.rayEndCol) : rad.clone().multiplyScalar(1.08);
	(u.uRayCol.value as THREE.Color).copy(rad);
	(u.uRayTanCol.value as THREE.Color).copy(tan);
	(u.uRayEndCol.value as THREE.Color).copy(end);
	const rv = x.rayVisFace;
	(u.uRayVisFace.value as THREE.Vector3).set(rv?.end ?? 1, rv?.tan ?? 1, rv?.rad ?? 1);
	u.uPoreLongVis.value = x.poreLongVis ?? 1;
	u.uStory.value = x.storyMm ?? 0;
	set("uLwTractCol", x.lwTractCol ?? "#e2cfa8");
	u.uLwTractAmt.value = x.lwTractAmt ?? 0;
	u.uRayNode.value = x.rayNode ?? 0;
	u.uTylFill.value = x.tylFill ?? (look.tyloses ? 0.7 : 0);
	u.uTylColAmt.value = x.tylCol ? 1 : 0;
	set("uTylCol", x.tylCol ?? "#ffffff");
	u.uLwMode.value = x.lwMode ?? 0;
	u.uLwTract.value = x.lwTract ?? 1;
	u.uLwTractW.value = x.lwTractW ?? 0.2;
	u.uLwSp.value = x.lwSp ?? 0.3;
	u.uLwRad.value = x.lwRad ?? 0.05;
	u.uLwGrade.value = x.lwGrade ?? 1;
	u.uPoreMult.value = x.poreMult ?? 0;
	u.uLateDrop.value = x.lateDrop ?? 1;
	u.uInitRow.value = x.initRow ?? 0;
	u.uHaloK.value = x.haloK ?? 0;
	u.uHaloKEarly.value = x.haloKEarly ?? x.haloK ?? 0;
	u.uHaloConfl.value = x.haloConfl ?? 1;
	set("uParCol", x.parCol ?? "#eee2c6");
	u.uMargW.value = x.margW ?? 0.03;
	set("uMargCol", x.margCol ?? "#f0e6cc");
	u.uMargAmt.value = x.margAmt ?? 0;
	u.uMargMode.value = x.margMode ?? 0;
	u.uDiffPar.value = x.diffPar ?? 0;
	set("uDiffParCol", x.diffParCol ?? "#6e5039");
	u.uConifer.value = x.conifer ? 1 : 0;
	u.uHeartIrreg.value = x.heartIrreg ?? 0.03;
	u.uHeartLobe.value = x.heartLobe ?? 0;
	u.uHeartEdge.value = x.heartEdge ?? 0;
	u.uStreak.value = x.streak ?? 0;
	set("uStreakCol", x.streakCol ?? "#5d5a3c");
	set("uStreakCol2", x.streakCol2 ?? x.streakCol ?? "#5d5a3c");
	u.uFleck.value = x.fleck ?? 0;
	u.uRibbon.value = x.ribbon ?? 0;
	u.uRibbonPer.value = x.ribbonPer ?? 15;
	u.uCurlChance.value = x.curlChance ?? 0;
	u.uCurlLen.value = x.curlLen ?? 20;
	u.uKnots.value = x.knots ?? 0;
	u.uKnotRmax.value = x.knotRmax ?? 3;
	u.uKnotDeath.value = x.knotDeath ?? 2;
	u.uKnotSpacing.value = x.knotSpacing ?? 300;
	if (x.knotCol) set("uKnotCol", x.knotCol);
	else (u.uKnotCol.value as THREE.Color).set(look.heartwood).multiplyScalar(0.55);
	u.uFigure.value = look.figure ?? 0;
	u.uGum.value = look.gum ?? 0;
	(u.uGumCol.value as THREE.Color).set(look.gumColor ?? "#2a0e08");
}

/**
 * MeshStandardMaterial whose albedo/roughness come from the solid wood field.
 * `material.uniforms` is exposed so anime.js' three adapter can tween e.g. `uTintAmt`.
 */
/** Feature ids for the lesson focus mode (see woodShader). */
export const FOCUS_IDS = { pores: 1, rays: 2, latewood: 3, earlywood: 4, sapwood: 5, heartwood: 6, gum: 7 } as const;

/**
 * `rest`: the geometry carries a `woodRest` attribute (the undeformed position). The wood pattern is
 * read there, so a piece can be deformed (shrinkage animation) while its rings move with it.
 */
export function createWoodMaterial(uniforms: WoodUniforms, opts: { rest?: boolean } = {}) {
	const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6, metalness: 0 });
	(mat as unknown as { uniforms: WoodUniforms }).uniforms = uniforms;
	mat.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, uniforms);
		shader.vertexShader = shader.vertexShader
			.replace(
				"#include <common>",
				`#include <common>\n${opts.rest ? "attribute vec3 woodRest;\n" : ""}varying vec3 vObjPos;\nvarying vec3 vObjNormal;\nvarying vec3 vAxX;\nvarying vec3 vAxY;\nvarying vec3 vAxZ;`,
			)
			.replace(
				"#include <begin_vertex>",
				`#include <begin_vertex>\n${woodVertexGlsl}${opts.rest ? "\nvObjPos = woodRest;" : ""}`,
			);
		shader.fragmentShader = shader.fragmentShader
			.replace("#include <common>", `#include <common>\n${woodUniformsGlsl}\n${woodFunctionsGlsl}`)
			.replace(
				"#include <map_fragment>",
				`vec4 woodS = woodSample(vObjPos, vObjNormal);\ndiffuseColor.rgb *= woodS.rgb;`,
			)
			.replace("#include <roughnessmap_fragment>", `float roughnessFactor = roughness * woodS.a / 0.6;`)
			.replace(
				"#include <normal_fragment_maps>",
				`#include <normal_fragment_maps>\nnormal = woodBump(-vViewPosition, normal, woodHeight * 0.01 * uBump);`,
			);
	};
	mat.customProgramCacheKey = () => (opts.rest ? "solid-wood-v6-rest" : "solid-wood-v6");
	return mat;
}

// ---------------------------------------------------------------------------
// Placement of a board inside the log
// ---------------------------------------------------------------------------

export interface LogPlacement {
	/** board centre in log space, mm (z along the pith) */
	center: [number, number, number];
	/** board local axes expressed in log space (X = length, Y = thickness, Z = width) */
	basis: THREE.Matrix3;
	wave?: GrainWave;
}

/**
 * A long-grain board: length along the pith, width axis at `widthAngle` in the
 * log cross-section, then optionally tilted (slope of grain).
 * - `slope` rotates around the board's width axis (grain runs out through the thickness, visible on the edge)
 * - `runout` rotates around the thickness axis (grain runs out across the width, visible on the face)
 */
export function longGrainPlacement(opts: {
	cx: number;
	cy: number;
	cz?: number;
	widthAngle: number;
	slope?: number;
	runout?: number;
	wave?: GrainWave;
}): LogPlacement {
	const a = opts.widthAngle;
	const X = new THREE.Vector3(0, 0, 1);
	const Z = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
	const Y = new THREE.Vector3(Math.sin(a), -Math.cos(a), 0);
	const m4 = new THREE.Matrix4().makeBasis(X, Y, Z);
	const tilt = new THREE.Matrix4()
		.makeRotationZ(opts.slope ?? 0)
		.multiply(new THREE.Matrix4().makeRotationY(opts.runout ?? 0));
	m4.multiply(tilt);
	return {
		center: [opts.cx, opts.cy, opts.cz ?? 0],
		basis: new THREE.Matrix3().setFromMatrix4(m4),
		wave: opts.wave,
	};
}

/** Reorient an existing placement so the fibres run along another board axis. */
export function withAxisSwap(p: LogPlacement, swap: "x" | "y" | "z"): LogPlacement {
	if (swap === "x") return p;
	const m = new THREE.Matrix4().setFromMatrix3(p.basis);
	// rotate object axes so that object-Y (or Z) maps where object-X used to
	const r = swap === "y" ? new THREE.Matrix4().makeRotationZ(-Math.PI / 2) : new THREE.Matrix4().makeRotationY(Math.PI / 2);
	m.multiply(r);
	return { ...p, basis: new THREE.Matrix3().setFromMatrix4(m) };
}

export function placementMatrix(p: LogPlacement) {
	const m = new THREE.Matrix4().setFromMatrix3(p.basis);
	m.scale(new THREE.Vector3(MM_PER_UNIT, MM_PER_UNIT, MM_PER_UNIT));
	m.setPosition(p.center[0], p.center[1], p.center[2]);
	return m;
}

/** Local fibre direction (unit, board object space) at an object-space point. */
export function fiberAt(p: LogPlacement, objPoint: THREE.Vector3) {
	const m = placementMatrix(p);
	const logPt = objPoint.clone().applyMatrix4(m);
	const dLog = new THREE.Vector3(0, 0, 1);
	if (p.wave && p.wave.amp > 0) {
		const k = (2 * Math.PI) / p.wave.length;
		const du = p.wave.amp * k * Math.cos(k * logPt.z + p.wave.phase);
		dLog.set(p.wave.dir[0] * du, p.wave.dir[1] * du, 1);
	}
	dLog.normalize();
	const inv = new THREE.Matrix3().copy(p.basis).invert();
	return dLog.applyMatrix3(inv).normalize();
}

/**
 * `magnify` > 1 shrinks the log space uniformly (a smaller tree seen under magnification):
 * rings, rays and pores become proportionally larger on screen. Pieces cut from the same
 * log must use the same factor (and logRadiusMm / magnify) to stay continuous.
 */
export function applyPlacement(u: WoodUniforms, p: LogPlacement, magnify = 1) {
	const s = 1 / magnify;
	(u.uBoardToLog.value as THREE.Matrix4).copy(placementMatrix(p)).premultiply(new THREE.Matrix4().makeScale(s, s, s));
	const w = p.wave;
	(u.uWave.value as THREE.Vector4).set(w?.dir[0] ?? 1, w?.dir[1] ?? 0, w?.amp ?? 0, w?.length ?? 200);
	u.uWavePhase.value = w?.phase ?? 0;
	(u.uFiberObj.value as THREE.Vector3).copy(fiberAt({ ...p, wave: undefined }, new THREE.Vector3()));
	(u.uLogToObj.value as THREE.Matrix3).copy(p.basis).invert();
}
