import "animejs/adapters/three";
import { ContactShadows, Environment, Lightformer, OrbitControls, useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { animate } from "animejs";
import { type ReactNode, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three/examples/jsm/controls/OrbitControls.js";
import { play } from "#/lib/sfx";

export type Vec3 = [number, number, number];

export interface CameraView {
	position: Vec3;
	target?: Vec3;
	/** camera.zoom — used for the loupe */
	zoom?: number;
}

function CameraRig({ view, viewKey }: { view?: CameraView; viewKey?: number | string }) {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const controls = useThree((s) => s.controls) as unknown as OrbitControlsImpl | null;
	const first = useRef(true);

	useEffect(() => {
		if (!view) return;
		const target = view.target ?? [0, 0, 0];
		if (first.current) {
			first.current = false;
			camera.position.set(...view.position);
			camera.zoom = view.zoom ?? 1;
			camera.updateProjectionMatrix();
			controls?.target.set(...target);
			controls?.update();
			return;
		}
		play("whoosh", { volume: 0.6 });
		const update = () => {
			camera.updateProjectionMatrix();
			controls?.update();
		};
		const a1 = animate(camera, {
			x: view.position[0],
			y: view.position[1],
			z: view.position[2],
			zoom: view.zoom ?? 1,
			duration: 700,
			ease: "inOutCubic",
			onUpdate: update,
		});
		const a2 = controls
			? animate(controls.target, {
					x: target[0],
					y: target[1],
					z: target[2],
					duration: 700,
					ease: "inOutCubic",
					onUpdate: update,
				})
			: null;
		return () => {
			a1.pause();
			a2?.pause();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [viewKey, controls]);
	return null;
}

/** Round butcher-block bench top (CC0 ambientCG Wood090A) fading into the backdrop. */
function Bench({ y }: { y: number }) {
	const [color, rough] = useTexture(["/textures/bench/bench_color.jpg", "/textures/bench/bench_roughness.jpg"]);
	const alpha = useMemo(() => {
		const c = document.createElement("canvas");
		c.width = c.height = 128;
		const g = c.getContext("2d")!;
		const grad = g.createRadialGradient(64, 64, 10, 64, 64, 64);
		grad.addColorStop(0, "#fff");
		grad.addColorStop(0.55, "#fff");
		grad.addColorStop(1, "#000");
		g.fillStyle = grad;
		g.fillRect(0, 0, 128, 128);
		return new THREE.CanvasTexture(c);
	}, []);
	useMemo(() => {
		for (const t of [color, rough]) {
			t.wrapS = t.wrapT = THREE.RepeatWrapping;
			t.repeat.set(3, 3);
		}
		color.colorSpace = THREE.SRGBColorSpace;
	}, [color, rough]);
	return (
		<mesh rotation-x={-Math.PI / 2} position={[0, y - 0.004, 0]} receiveShadow>
			<circleGeometry args={[7, 64]} />
			<meshStandardMaterial map={color} roughnessMap={rough} alphaMap={alpha} transparent opacity={0.5} color="#fff4e2" depthWrite={false} />
		</mesh>
	);
}

const KEY: Vec3 = [4, 7, 3];
const FILL: Vec3 = [-5, 3, -4];

/**
 * Studio lights. Once the camera dips below the bench (which then disappears), the whole rig is
 * mirrored through the bench plane so the underside is lit exactly like the top face.
 */
function Lights({ floorY }: { floorY: number }) {
	const hemi = useRef<THREE.HemisphereLight>(null!);
	const key = useRef<THREE.DirectionalLight>(null!);
	const fill = useRef<THREE.DirectionalLight>(null!);
	const below = useRef(false);
	useFrame(({ camera, scene }) => {
		const b = camera.position.y < floorY;
		if (b === below.current) return;
		below.current = b;
		const s = b ? -1 : 1;
		hemi.current.position.set(0, s, 0);
		key.current.position.set(KEY[0], KEY[1] * s, KEY[2]);
		fill.current.position.set(FILL[0], FILL[1] * s, FILL[2]);
		// flip the baked studio environment upside down too (top softbox → below)
		scene.environmentRotation.set(b ? Math.PI : 0, 0, 0);
	});
	return (
		<>
			<hemisphereLight ref={hemi} args={["#fff6e5", "#6b4f3a", 0.9]} />
			<directionalLight
				ref={key}
				position={KEY}
				intensity={2.2}
				castShadow
				shadow-mapSize={[1024, 1024]}
				shadow-bias={-0.0005}
			/>
			<directionalLight ref={fill} position={FILL} intensity={0.6} color="#cfe3ff" />
		</>
	);
}

export interface StageProps {
	children: ReactNode;
	view?: CameraView;
	viewKey?: number | string;
	minDistance?: number;
	maxDistance?: number;
	floorY?: number;
	className?: string;
	autoRotate?: boolean;
	onPointerMissed?: () => void;
	enableZoom?: boolean;
	bench?: boolean;
}

/** Shared 3D workbench: transparent canvas, soft studio light, touch orbit controls. */
export function Stage({
	children,
	view,
	viewKey,
	minDistance = 0.6,
	maxDistance = 40,
	floorY = -0.6,
	className,
	autoRotate,
	onPointerMissed,
	enableZoom = true,
	bench = true,
}: StageProps) {
	return (
		<div className={className} style={{ touchAction: "none" }}>
			<Canvas
				shadows
				dpr={[1, 2]}
				camera={{ position: view?.position ?? [4, 3, 5], fov: 35, near: 0.02, far: 80 }}
				gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.NeutralToneMapping }}
				onPointerMissed={onPointerMissed}
			>
				<Lights floorY={floorY} />
				<Environment resolution={64} frames={1}>
					<Lightformer form="rect" intensity={2} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[8, 8, 1]} />
					<Lightformer form="rect" intensity={1.2} color="#ffd23f" position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[4, 3, 1]} />
					<Lightformer form="rect" intensity={1} color="#4dabf7" position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[4, 3, 1]} />
				</Environment>
				<Suspense fallback={null}>{children}</Suspense>
				<Suspense fallback={null}>{bench && <Bench y={floorY} />}</Suspense>
				<ContactShadows position={[0, floorY, 0]} opacity={0.35} scale={14} blur={2.4} far={4} />
				<OrbitControls
					makeDefault
					enablePan={false}
					enableZoom={enableZoom}
					minDistance={minDistance}
					maxDistance={maxDistance}
					autoRotate={autoRotate}
					autoRotateSpeed={0.6}
					enableDamping
					dampingFactor={0.12}
				/>
				<CameraRig view={view} viewKey={viewKey} />
			</Canvas>
		</div>
	);
}
