/**
 * Shared helpers for the hand-tool models (see ../kit.tsx for <Part>, <Mat>, <WoodMat>).
 * Scene unit = 1 dm. Pure functions + hooks only (no JSX here).
 */
import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { extrude, type Vec3 } from "../kit";

/** Props shared by every tool model. */
export interface ToolProps {
	/** parts fly to their spot on the bench */
	exploded?: boolean;
	/** parts kept in place while exploded (assembly game progress) */
	assembled?: string[];
	/** part id to glow */
	highlight?: string | null;
	onPartTap?: (id: string) => void;
	/** wood species for handles (see WoodMat) */
	species?: string;
}

export interface PartInfo {
	id: string;
	names: { en: string; pt: string; fr: string };
}

export const part = (
	id: string,
	fr: string,
	en: string,
	pt: string,
): PartInfo => ({ id, names: { en, pt, fr } });

/**
 * `common(id)` → props for <Part>: exploded state (unless already assembled), highlight, tap.
 * Pass `fixed = true` for parts that never leave (base, sub-parts of another piece).
 */
export function partProps(p: ToolProps) {
	return (id: string, fixed = false) => ({
		id,
		exploded: !fixed && !!p.exploded && !(p.assembled ?? []).includes(id),
		highlight: p.highlight === id,
		onTap: p.onPartTap,
	});
}

export const MM = 0.01;
export const deg = THREE.MathUtils.degToRad;

// ---------------------------------------------------------------------------
// Resting frames: a model built with its axis horizontal can be tilted so it rests on two contacts
// (e.g. a chisel on its handle and its edge). Exploded targets are then given in bench coordinates.
// ---------------------------------------------------------------------------

export interface RestFrame {
	/** props for the wrapping <group> */
	group: { rotation: Vec3; position: Vec3 };
	/**
	 * Explode props for a part placed at local `pos`/`rot` so that, exploded, its origin lands at
	 * bench-space `to` with bench-space rotation `toRot`.
	 */
	to(
		pos: Vec3,
		rot: Vec3,
		to: Vec3,
		toRot?: Vec3,
	): { explodeOffset: Vec3; explodeRotation: Vec3 };
}

export function restFrame(tiltZ = 0, lift = 0, tiltX = 0): RestFrame {
	const e = new THREE.Euler(tiltX, 0, tiltZ);
	const q = new THREE.Quaternion().setFromEuler(e);
	const qi = q.clone().invert();
	return {
		group: { rotation: [tiltX, 0, tiltZ], position: [0, lift, 0] },
		to(pos, rot, to, toRot = [0, 0, 0]) {
			const lp = new THREE.Vector3(to[0], to[1] - lift, to[2]).applyQuaternion(
				qi,
			);
			const lq = qi
				.clone()
				.multiply(
					new THREE.Quaternion().setFromEuler(new THREE.Euler(...toRot)),
				);
			const le = new THREE.Euler().setFromQuaternion(lq);
			return {
				explodeOffset: [lp.x - pos[0], lp.y - pos[1], lp.z - pos[2]],
				explodeRotation: [
					wrap(le.x - rot[0]),
					wrap(le.y - rot[1]),
					wrap(le.z - rot[2]),
				],
			};
		},
	};
}

function wrap(a: number) {
	while (a > Math.PI) a -= 2 * Math.PI;
	while (a < -Math.PI) a += 2 * Math.PI;
	return a;
}

/**
 * Tilt about Z so both 2D contact points (x, y) (in the model's XY plane) touch y = 0.
 * Returns [tiltZ, lift].
 */
export function restOn(
	a: [number, number],
	b: [number, number],
): [number, number] {
	const t = -Math.atan2(b[1] - a[1], b[0] - a[0]);
	const y = a[0] * Math.sin(t) + a[1] * Math.cos(t);
	return [t, -y];
}

// ---------------------------------------------------------------------------
// Geometry
// ---------------------------------------------------------------------------

/**
 * Loft cross-sections along X (x increasing). Each section is a closed polygon of (y, z) points, same
 * count for all, either winding. Flat-shaded facets (non-indexed) unless `smooth`.
 */
export function loftX(
	sections: { x: number; pts: [number, number][] }[],
	opts: { caps?: boolean; smooth?: boolean } = {},
) {
	const pos: number[] = [];
	const n = sections[0].pts.length;
	let area = 0;
	for (const S of sections) {
		let a = 0;
		for (let i = 0; i < n; i++) {
			const p = S.pts[i];
			const q = S.pts[(i + 1) % n];
			a += p[0] * q[1] - q[0] * p[1];
		}
		if (Math.abs(a) > Math.abs(area)) area = a;
	}
	const ccw = area > 0;
	const push = (x: number, p: [number, number]) => pos.push(x, p[0], p[1]);
	const tri = (
		a: [number, [number, number]],
		b: [number, [number, number]],
		c: [number, [number, number]],
		flip: boolean,
	) => {
		push(...a);
		if (flip) {
			push(...c);
			push(...b);
		} else {
			push(...b);
			push(...c);
		}
	};
	for (let s = 0; s < sections.length - 1; s++) {
		const A = sections[s];
		const B = sections[s + 1];
		for (let i = 0; i < n; i++) {
			const j = (i + 1) % n;
			tri([A.x, A.pts[i]], [B.x, B.pts[i]], [B.x, B.pts[j]], ccw);
			tri([A.x, A.pts[i]], [B.x, B.pts[j]], [A.x, A.pts[j]], ccw);
		}
	}
	if (opts.caps !== false) {
		const F = sections[0];
		const L = sections[sections.length - 1];
		for (let i = 1; i < n - 1; i++) {
			tri([F.x, F.pts[0]], [F.x, F.pts[i]], [F.x, F.pts[i + 1]], ccw);
			tri([L.x, L.pts[0]], [L.x, L.pts[i]], [L.x, L.pts[i + 1]], !ccw);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
	if (opts.smooth) {
		const m = mergeByPosition(g);
		g.dispose();
		m.computeVertexNormals();
		return m;
	}
	g.computeVertexNormals();
	return g;
}

function mergeByPosition(g: THREE.BufferGeometry) {
	const p = g.getAttribute("position") as THREE.BufferAttribute;
	const map = new Map<string, number>();
	const verts: number[] = [];
	const idx: number[] = [];
	for (let i = 0; i < p.count; i++) {
		const key = `${p.getX(i).toFixed(5)},${p.getY(i).toFixed(5)},${p.getZ(i).toFixed(5)}`;
		let k = map.get(key);
		if (k === undefined) {
			k = verts.length / 3;
			map.set(key, k);
			verts.push(p.getX(i), p.getY(i), p.getZ(i));
		}
		idx.push(k);
	}
	const m = new THREE.BufferGeometry();
	m.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
	m.setIndex(idx);
	return m;
}

/** Tube along a smooth curve through `points`. */
export function tubeGeo(
	points: Vec3[],
	radius: number,
	opts: {
		segments?: number;
		radial?: number;
		closed?: boolean;
		tension?: number;
	} = {},
) {
	const curve = new THREE.CatmullRomCurve3(
		points.map((p) => new THREE.Vector3(...p)),
		opts.closed ?? false,
		"catmullrom",
		opts.tension ?? 0.5,
	);
	return new THREE.TubeGeometry(
		curve,
		opts.segments ?? 64,
		radius,
		opts.radial ?? 12,
		opts.closed ?? false,
	);
}

/** Rounded (superellipse-ish) cross-section of half sizes (hy, hz), n points. */
export function ovalSection(
	hy: number,
	hz: number,
	n = 16,
	cy = 0,
	cz = 0,
	power = 2,
): [number, number][] {
	const out: [number, number][] = [];
	for (let i = 0; i < n; i++) {
		const a = (i / n) * Math.PI * 2;
		const c = Math.cos(a);
		const s = Math.sin(a);
		out.push([
			cy + hy * Math.sign(c) * Math.abs(c) ** (2 / power),
			cz + hz * Math.sign(s) * Math.abs(s) ** (2 / power),
		]);
	}
	return out;
}

/** Lathe profile (r, x) revolved around X (instead of Y). */
export function latheX(profile: [number, number][], segments = 32) {
	const g = new THREE.LatheGeometry(
		profile.map(([r, y]) => new THREE.Vector2(r, y)),
		segments,
	);
	g.rotateZ(-Math.PI / 2);
	return g;
}

/** Displace every vertex by f(x, y, z) → [dx, dy, dz] (geometry must be subdivided enough). */
export function warp(
	g: THREE.BufferGeometry,
	f: (x: number, y: number, z: number) => [number, number, number],
) {
	const p = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {
		const [dx, dy, dz] = f(p.getX(i), p.getY(i), p.getZ(i));
		p.setXYZ(i, p.getX(i) + dx, p.getY(i) + dy, p.getZ(i) + dz);
	}
	p.needsUpdate = true;
	g.computeVertexNormals();
	return g;
}

/** Matrix helper for instances. */
export function mat4(
	pos: Vec3,
	rot: Vec3 = [0, 0, 0],
	scale: Vec3 = [1, 1, 1],
) {
	return new THREE.Matrix4().compose(
		new THREE.Vector3(...pos),
		new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
		new THREE.Vector3(...scale),
	);
}

/** Ref for an <instancedMesh args={[geo, undefined, matrices.length]}> whose matrices are set from `matrices`. */
export function useInstances(matrices: THREE.Matrix4[]) {
	const ref = useRef<THREE.InstancedMesh>(null);
	useLayoutEffect(() => {
		const m = ref.current;
		if (!m) return;
		const n = Math.min(m.count, matrices.length);
		for (let i = 0; i < n; i++) m.setMatrixAt(i, matrices[i]);
		m.instanceMatrix.needsUpdate = true;
		m.computeBoundingSphere();
		m.computeBoundingBox();
	}, [matrices]);
	return ref;
}

export interface MatTweak {
	color?: string;
	roughness?: number;
	metalness?: number;
}

/** Tweak the (per-Part) material of a mesh after <Mat> attached it (all meshes of that Part sharing the kind). */
export function useMatTweak(ref: { current: THREE.Mesh | null }, t: MatTweak) {
	useLayoutEffect(() => {
		const mat = ref.current?.material as THREE.MeshStandardMaterial | undefined;
		if (!mat) return;
		if (t.color) mat.color.set(t.color);
		if (t.roughness !== undefined) mat.roughness = t.roughness;
		if (t.metalness !== undefined) mat.metalness = t.metalness;
	}, [t.color, t.roughness, t.metalness]);
}

/** A mesh ref whose Part material gets tweaked. */
export function useTweaked<T extends THREE.Mesh = THREE.Mesh>(t: MatTweak) {
	const ref = useRef<T>(null);
	useMatTweak(ref, t);
	return ref;
}

/** Satin steel for large flat plates (saw blades, squares) that look black with a mirror finish. */
export const SATIN: MatTweak = {
	color: "#dfe3e8",
	metalness: 0.5,
	roughness: 0.4,
};
/** Freshly honed steel (bevels, edges). */
export const POLISHED: MatTweak = {
	color: "#f1f4f8",
	metalness: 0.7,
	roughness: 0.16,
};
/** Satin brass for flat brass parts. */
export const SATIN_BRASS: MatTweak = {
	color: "#e0b35e",
	metalness: 0.55,
	roughness: 0.35,
};

/**
 * Small convex solid from vertices + faces (each face = vertex indices, any winding; polygons are fanned).
 * Faces are oriented outward from the centroid; flat shaded.
 */
export function convexMesh(verts: Vec3[], faces: number[][]) {
	const c = new THREE.Vector3();
	for (const v of verts) c.add(new THREE.Vector3(...v));
	c.divideScalar(verts.length);
	const pos: number[] = [];
	const a = new THREE.Vector3();
	const b = new THREE.Vector3();
	const d = new THREE.Vector3();
	for (const f of faces) {
		for (let i = 1; i < f.length - 1; i++) {
			a.set(...verts[f[0]]);
			b.set(...verts[f[i]]);
			d.set(...verts[f[i + 1]]);
			const n = b.clone().sub(a).cross(d.clone().sub(a));
			const m = a.clone().add(b).add(d).divideScalar(3).sub(c);
			const tri =
				n.dot(m) >= 0 ? [f[0], f[i], f[i + 1]] : [f[0], f[i + 1], f[i]];
			for (const k of tri) pos.push(...verts[k]);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
	g.computeVertexNormals();
	return g;
}

/** Triangular prism: triangle (x, y) points extruded between z0 and z1 (per-vertex z overrides allowed). */
export function prism(
	tri: [number, number][],
	z0: number | number[],
	z1: number | number[],
) {
	const za = (i: number) => (Array.isArray(z0) ? z0[i] : z0);
	const zb = (i: number) => (Array.isArray(z1) ? z1[i] : z1);
	const v: Vec3[] = [
		...tri.map(([x, y], i) => [x, y, za(i)] as Vec3),
		...tri.map(([x, y], i) => [x, y, zb(i)] as Vec3),
	];
	return convexMesh(v, [
		[0, 1, 2],
		[3, 4, 5],
		[0, 1, 4, 3],
		[1, 2, 5, 4],
		[2, 0, 3, 5],
	]);
}

/**
 * Tilt about Z so a model rests on its `tip` (x, y) and on the lowest point of a solid of revolution
 * around the X axis given by its profile (x, r). Returns [tiltZ, lift] (see restOn).
 */
export function restOnProfile(
	tip: [number, number],
	profile: [number, number][],
	axisY = 0,
): [number, number] {
	let best = profile[0];
	let bestK = -Infinity;
	for (const p of profile) {
		const k = (p[1] - axisY + tip[1]) / Math.abs(tip[0] - p[0]);
		if (k > bestK) {
			bestK = k;
			best = p;
		}
	}
	const a: [number, number] = [best[0], axisY - best[1]];
	return tip[0] > a[0] ? restOn(a, tip) : restOn(tip, a);
}

/** Turned tool-handle profile (r, x) from its butt (x = −len) to its front face (x = 0), max radius R. */
export const handleProfile = (R: number, len: number): [number, number][] => {
	const k = len / 1.14;
	return [
		[0, -1.14 * k],
		[R * 0.55, -1.135 * k],
		[R * 0.85, -1.11 * k],
		[R * 0.93, -1.08 * k],
		[R * 0.97, -0.95 * k],
		[R, -0.7 * k],
		[R * 0.93, -0.45 * k],
		[R * 0.8, -0.2 * k],
		[R * 0.74, -0.02 * k],
		[R * 0.5, 0],
		[0.03, 0],
	];
};

/** Solid ring along X from x = 0 to len (ferrules, hoops). */
export const ringX = (r: number, ri: number, len: number, seg = 28) =>
	latheX(
		[
			[ri, 0],
			[r - 0.005, 0],
			[r, 0.005],
			[r, len - 0.005],
			[r - 0.005, len],
			[ri, len],
			[ri, 0],
		],
		seg,
	);

/** Extruded outline given in the XZ plane (lying flat), thickness along Y from y0 to y0 + t. */
export function flatGeo(
	pts: [number, number][],
	t: number,
	y0 = 0,
	opts: { holes?: [number, number][][]; bevel?: number; curve?: number } = {},
) {
	// extrude() works in XY along Z: map (x, z) → (x, −z), then rotate −90° about X (y → z, z → −y… ) so −z → z
	const g = extrude(
		pts.map(([x, z]) => [x, -z]),
		t,
		{
			...opts,
			holes: opts.holes?.map((h) =>
				h.map(([x, z]) => [x, -z] as [number, number]),
			),
		},
	);
	g.rotateX(-Math.PI / 2);
	g.translate(0, y0 + t / 2, 0);
	return g;
}
