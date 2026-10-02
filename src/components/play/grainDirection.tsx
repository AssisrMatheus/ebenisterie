import clsx from "clsx";
import { useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Arrow3D, Assembly, FaceHighlight, PieceMesh } from "#/components/three/Pieces";
import type { Vec3 } from "#/lib/games/common";
import { type DirectionQuestion, type DirRegion, type SignedAxis, signedVector } from "#/lib/games/grain";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";
import { framesForBox, type SceneFrame } from "./PlayScene";

export interface DirAnswer {
	picks: Record<string, SignedAxis | undefined>;
	active: string | null;
}

interface Props {
	q: DirectionQuestion;
	answer: DirAnswer;
	setAnswer: (a: DirAnswer) => void;
	revealed: boolean;
	onFrame: (f: SceneFrame) => void;
}


export function pickDirection(q: DirectionQuestion, a: DirAnswer, regionId: string, s: SignedAxis): DirAnswer {
	const picks = { ...a.picks, [regionId]: s };
	const next = q.regions.find((r) => !picks[r.id] && r.id !== regionId);
	return { picks, active: next?.id ?? regionId };
}

const numberCache = new Map<number, THREE.SpriteMaterial>();
/** Round ink badge with the zone number, drawn once on a canvas. */
function numberMaterial(n: number) {
	let mat = numberCache.get(n);
	if (!mat) {
		const c = document.createElement("canvas");
		c.width = c.height = 64;
		const g = c.getContext("2d")!;
		g.fillStyle = "#2b2118";
		g.beginPath();
		g.arc(32, 32, 30, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = "#fff8ec";
		g.font = "bold 38px 'Fredoka Variable', sans-serif";
		g.textAlign = "center";
		g.textBaseline = "middle";
		g.fillText(String(n), 32, 35);
		const tex = new THREE.CanvasTexture(c);
		tex.colorSpace = THREE.SRGBColorSpace;
		mat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
		numberCache.set(n, mat);
	}
	return mat;
}

const AXES3 = ["x", "y", "z"] as const;
const unit = (a: "x" | "y" | "z") => new THREE.Vector3().setComponent(AXES3.indexOf(a), 1);
const axisOfNormal = (n: THREE.Vector3) => AXES3[[Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)].indexOf(Math.max(Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)))];

/** In-plane frame of a region: u along the zone / the piece's long side, v across, n out of the parement. */
function regionFrame(q: DirectionQuestion, r: DirRegion) {
	const piece = q.pieces.find((p) => p.id === r.pieceId)!;
	const n = new THREE.Vector3(...r.normal);
	const nAxis = axisOfNormal(n);
	const inPlane = AXES3.filter((a) => a !== nAxis);
	const size = (a: "x" | "y" | "z") => piece.size[AXES3.indexOf(a)];
	const uAxis = q.boundaries?.pieceId === r.pieceId ? q.boundaries.axis : size(inPlane[0]) >= size(inPlane[1]) ? inPlane[0] : inPlane[1];
	const vAxis = inPlane.find((a) => a !== uAxis)!;
	const u = unit(uAxis);
	const v = n.clone().cross(u).normalize();
	const lenU = r.span ? r.span[1] - r.span[0] : size(uAxis);
	const lenV = size(vAxis);
	return { u, v, n, lenU, lenV };
}

/** Signed axis of a swipe (assembly space), or "out of the face" for a tap. */
function signedOf(d: THREE.Vector3): SignedAxis {
	const c = [Math.abs(d.x), Math.abs(d.y), Math.abs(d.z)];
	const i = c.indexOf(Math.max(...c));
	return `${d.getComponent(i) >= 0 ? "+" : "-"}${AXES3[i]}` as SignedAxis;
}

/** A flat arrow lying on the surface. */
function SurfaceArrow({ center, dir, n, len, color, out }: { center: THREE.Vector3; dir: THREE.Vector3; n: THREE.Vector3; len: number; color: string; out?: boolean }) {
	const c = center.clone().addScaledVector(n, 0.03);
	if (out) {
		return (
			<Arrow3D
				from={c.toArray() as Vec3}
				to={c.clone().addScaledVector(n, 0.45).toArray() as Vec3}
				color={color}
				selected={false}
				doubleHeaded={false}
				radius={0.04}
			/>
		);
	}
	return (
		<Arrow3D
			from={c.clone().addScaledVector(dir, -len / 2).toArray() as Vec3}
			to={c.clone().addScaledVector(dir, len / 2).toArray() as Vec3}
			color={color}
			selected={false}
			doubleHeaded={false}
			radius={0.04}
		/>
	);
}

/**
 * Swipe on a zone of the parement in the direction the fibres run (stroke the cat);
 * a tap without dragging means "the fibres come straight out of this face" (end grain).
 */
function SwipeZone({
	q,
	r,
	index,
	value,
	revealed,
	onPick,
}: {
	q: DirectionQuestion;
	r: DirRegion;
	index: number;
	value?: SignedAxis;
	revealed: boolean;
	onPick: (s: SignedAxis) => void;
}) {
	const controls = useThree((st) => st.controls) as unknown as { enabled: boolean } | null;
	const mesh = useRef<THREE.Mesh>(null!);
	const { u, v, n, lenU, lenV } = useMemo(() => regionFrame(q, r), [q, r]);
	const center = useMemo(() => new THREE.Vector3(...r.center), [r]);
	const quat = useMemo(() => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, v, n)), [u, v, n]);
	const drag = useRef<{ start: THREE.Vector3; id: number } | null>(null);
	const [trail, setTrail] = useState<{ a: THREE.Vector3; b: THREE.Vector3 } | null>(null);
	const [hover, setHover] = useState(false);

	/** Pointer ray → point in assembly space on this zone's (infinite) plane. */
	const hit = (ray: THREE.Ray) => {
		const m = mesh.current;
		const parentInv = new THREE.Matrix4().copy(m.parent!.matrixWorld).invert();
		const local = ray.clone().applyMatrix4(parentInv);
		const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(n, center);
		return local.intersectPlane(plane, new THREE.Vector3());
	};

	useEffect(() => {
		const up = () => {
			if (controls) controls.enabled = true;
		};
		window.addEventListener("pointerup", up);
		return () => window.removeEventListener("pointerup", up);
	}, [controls]);

	const picked = value ? signedVector(value) : null;
	const out = !!(value && value[1] === axisOfNormal(n));
	const correct = value === r.answer;
	const arrowLen = Math.min(lenU * 0.7, 1.4);
	const badgePos = center.clone().addScaledVector(u, -lenU / 2 + 0.22).addScaledVector(v, lenV / 2 - 0.2).addScaledVector(n, 0.05);

	return (
		<group>
			<mesh
				ref={mesh}
				position={center.clone().addScaledVector(n, 0.006).toArray()}
				quaternion={quat}
				onPointerDown={(e) => {
					if (revealed) return;
					e.stopPropagation();
					if (controls) controls.enabled = false;
					const p = hit(e.ray);
					if (!p) return;
					drag.current = { start: p, id: e.pointerId };
					(e.target as Element).setPointerCapture?.(e.pointerId);
					setTrail(null);
				}}
				onPointerMove={(e) => {
					if (!drag.current) return;
					const p = hit(e.ray);
					if (p) setTrail({ a: drag.current.start, b: p });
				}}
				onPointerUp={(e) => {
					if (!drag.current) return;
					e.stopPropagation();
					const p = hit(e.ray) ?? drag.current.start;
					const d = p.clone().sub(drag.current.start);
					d.addScaledVector(n, -d.dot(n)); // stay in the face
					drag.current = null;
					setTrail(null);
					if (controls) controls.enabled = true;
					const s = d.length() < 0.18 ? (`${n.getComponent(AXES3.indexOf(axisOfNormal(n))) > 0 ? "+" : "-"}${axisOfNormal(n)}` as SignedAxis) : signedOf(d);
					play(d.length() < 0.18 ? "pop" : "whoosh", { volume: 0.6 });
					onPick(s);
				}}
				onPointerOver={() => setHover(true)}
				onPointerOut={() => setHover(false)}
			>
				<planeGeometry args={[lenU * 0.98, lenV * 0.98]} />
				<meshBasicMaterial color="#1982c4" transparent opacity={!revealed && hover ? 0.12 : 0} depthWrite={false} />
			</mesh>
			<sprite material={numberMaterial(index + 1)} position={badgePos.toArray()} scale={[0.22, 0.22, 1]} />
			{trail && trail.a.distanceTo(trail.b) > 0.05 && (
				<Arrow3D
					from={trail.a.clone().addScaledVector(n, 0.03).toArray() as Vec3}
					to={trail.b.clone().addScaledVector(n, 0.03).toArray() as Vec3}
					color="#ffca3a"
					selected={false}
					doubleHeaded={false}
					radius={0.035}
				/>
			)}
			{picked && !trail && (
				<SurfaceArrow
					center={center}
					dir={picked}
					n={n}
					len={arrowLen}
					out={out}
					color={revealed ? (correct ? "#8ac926" : "#ff595e") : "#ffca3a"}
				/>
			)}
		</group>
	);
}

function ZoneLine({ at, axis, normal, size }: { at: number; axis: "x" | "y" | "z"; normal: Vec3; size: Vec3 }) {
	const { position, quaternion, cross } = useMemo(() => {
		const idx = { x: 0, y: 1, z: 2 };
		const n = new THREE.Vector3(...normal);
		const along = new THREE.Vector3().setComponent(idx[axis], 1);
		const across = n.clone().cross(along).normalize();
		const nIdx = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)].indexOf(1);
		const aIdx = [Math.abs(across.x), Math.abs(across.y), Math.abs(across.z)].findIndex((v) => v > 0.5);
		const pos = n.clone().multiplyScalar(size[nIdx] / 2 + 0.005).addScaledVector(along, at);
		const mtx = new THREE.Matrix4().makeBasis(along, across, n);
		return { position: pos.toArray() as Vec3, quaternion: new THREE.Quaternion().setFromRotationMatrix(mtx), cross: size[aIdx] };
	}, [at, axis, normal, size]);
	return (
		<mesh position={position} quaternion={quaternion}>
			<planeGeometry args={[0.035, cross]} />
			<meshBasicMaterial color="#2b2118" transparent opacity={0.6} depthWrite={false} />
		</mesh>
	);
}

function assemblySize(q: DirectionQuestion): Vec3 {
	const max = [0, 0, 0];
	for (const p of q.pieces) for (let i = 0; i < 3; i++) max[i] = Math.max(max[i], Math.abs(p.position[i]) + p.size[i] / 2);
	return [max[0] * 2, max[1] * 2, max[2] * 2];
}

function RevealArrow({ r }: { r: DirRegion }) {
	const f = new THREE.Vector3(...r.fiber);
	const n = new THREE.Vector3(...r.normal);
	const len = r.span ? Math.min(1.4, (r.span[1] - r.span[0]) * 0.75) : 0.9;
	const c = new THREE.Vector3(...r.center).addScaledVector(n, 0.07);
	const from = c.clone().addScaledVector(f, -len / 2).toArray() as Vec3;
	const to = c.clone().addScaledVector(f, len / 2).toArray() as Vec3;
	return <Arrow3D from={from} to={to} color="#8ac926" selected={false} state="correct" doubleHeaded={false} radius={0.028} />;
}

export function DirectionScene({ q, answer, setAnswer, revealed, onFrame }: Props) {
	const size = useMemo(() => (q.pieces.length === 1 ? q.pieces[0].size : assemblySize(q)), [q]);
	const cb = useCallback(
		(box: THREE.Box3) => {
			const f = framesForBox(size, q.groupRotation, box, undefined, q.axes);
			// leave room for the gizmos floating above the parements
			onFrame({ ...f, radius: f.radius + 0.55 });
		},
		[q, size, onFrame],
	);
	const byId = useMemo(() => new Map(q.pieces.map((p) => [p.id, p])), [q]);

	const overlay = (
		<>
			{q.parements.map((pm) => {
				const p = byId.get(pm.pieceId)!;
				return <FaceHighlight key={pm.pieceId} size={p.size} normal={pm.normal} position={p.position} color="#ffca3a" fill={false} />;
			})}
			{q.boundaries?.at.map((at) => {
				const p = byId.get(q.boundaries!.pieceId)!;
				return <ZoneLine key={at} at={at} axis={q.boundaries!.axis} normal={q.parements[0].normal} size={p.size} />;
			})}
			{q.regions.map((r, i) => (
				<group key={r.id}>
					<SwipeZone
						q={q}
						r={r}
						index={i}
						value={answer.picks[r.id]}
						revealed={revealed}
						onPick={(sa) => setAnswer(pickDirection(q, answer, r.id, sa))}
					/>
					{revealed && answer.picks[r.id] !== r.answer && <RevealArrow r={r} />}
				</group>
			))}
		</>
	);

	return (
		<Assembly rotation={q.groupRotation} dropKey={q.itemKey + q.pieces[0].id} onSettled={cb} overlay={overlay}>
			{q.pieces.map((p) => (
				<PieceMesh key={p.id} piece={p} />
			))}
		</Assembly>
	);
}

export function signedLabel(s: SignedAxis) {
	return `${s[0] === "+" ? "+" : "−"}${s[1].toUpperCase()}`;
}

export function DirectionPanel({ q, answer, setAnswer, revealed }: Props) {
	const unitLabel = q.assembly === "board" ? m.dir_zone : m.dir_piece;
	return (
		<div className="space-y-2">
			<p className="text-sm text-ink-soft">{m.dir_swipe_hint()}</p>
			<div className="flex flex-wrap gap-1.5">
				{q.regions.map((r, i) => {
					const pick = answer.picks[r.id];
					const ok = revealed && pick === r.answer;
					return (
						<span
							key={r.id}
							className={clsx(
								"flex items-center gap-1.5 rounded-xl border-2 border-b-4 px-2.5 py-1 font-display text-sm font-semibold",
								revealed ? (ok ? "border-leaf bg-leaf/15" : "border-tomato bg-tomato/10") : pick ? "border-sun-dark bg-sun/30" : "border-sawdust bg-paper",
							)}
						>
							{unitLabel({ n: i + 1 })}
							<span>{revealed ? (ok ? "✓" : "✗") : pick ? "✓" : "…"}</span>
							{pick && !revealed && (
								<button
									type="button"
									aria-label={m.clear()}
									onClick={() => {
										play("deselect");
										const picks = { ...answer.picks };
										delete picks[r.id];
										setAnswer({ ...answer, picks });
									}}
									className="rounded-md px-1 text-ink-soft hover:bg-sawdust"
								>
									×
								</button>
							)}
						</span>
					);
				})}
			</div>
		</div>
	);
}
