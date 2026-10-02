import clsx from "clsx";
import { Box, Search, SearchX } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { type CameraView, Stage } from "#/components/three/Stage";
import type { Vec3 } from "#/lib/games/common";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";

export type ViewName = "iso" | "face" | "chant" | "bout";

export interface SceneFrame {
	/** world-space centre of the assembly after it settled on the bench */
	center: Vec3;
	/** rough radius of the assembly */
	radius: number;
	/** world-space normals + half extent for each named surface of the main piece */
	faces?: Partial<Record<Exclude<ViewName, "iso">, { normal: Vec3; half: number; span: number; w: number; h: number }>>;
	/** world-space direction the default 3D view should favour (e.g. a highlighted surface) */
	focus?: Vec3;
}

/** Compute face normals of a box piece rotated by `rotation` (assembly-space XYZ = length/thickness/width). */
export function framesForBox(
	size: Vec3,
	rotation: Vec3,
	box: THREE.Box3,
	focusLocal?: Vec3,
	axes: { bout: "x" | "y" | "z"; face: "x" | "y" | "z"; chant: "x" | "y" | "z" } = { bout: "x", face: "y", chant: "z" },
): SceneFrame {
	const e = new THREE.Euler(...rotation);
	const n = (v: THREE.Vector3) => v.applyEuler(e).toArray() as Vec3;
	const focus = focusLocal ? n(new THREE.Vector3(...focusLocal)) : undefined;
	const c = box.getCenter(new THREE.Vector3()).toArray() as Vec3;
	const idx = { x: 0, y: 1, z: 2 } as const;
	const unit = (a: "x" | "y" | "z") => new THREE.Vector3().setComponent(idx[a], 1);
	const surf = (nAxis: "x" | "y" | "z", wAxis: "x" | "y" | "z", hAxis: "x" | "y" | "z") => ({
		normal: n(unit(nAxis)),
		half: size[idx[nAxis]] / 2,
		span: Math.max(size[idx[wAxis]], size[idx[hAxis]]),
		w: size[idx[wAxis]],
		h: size[idx[hAxis]],
	});
	const r = box.getSize(new THREE.Vector3()).length() / 2;
	return {
		center: c,
		radius: r,
		focus,
		faces: {
			face: surf(axes.face, axes.bout, axes.chant),
			chant: surf(axes.chant, axes.bout, axes.face),
			bout: surf(axes.bout, axes.chant, axes.face),
		},
	};
}

const FOV_FACTOR = 1 / (2 * Math.tan(THREE.MathUtils.degToRad(35 / 2)));

function viewFor(name: ViewName, frame: SceneFrame | null, aspect: number): CameraView {
	const center = frame?.center ?? [0, 0, 0];
	const radius = frame?.radius ?? 2;
	// distance so that `span` fits the narrower screen dimension
	const fit = (span: number) => (span * FOV_FACTOR * 1.05) / Math.min(1, aspect) + 0.2;
	const f = name !== "iso" ? frame?.faces?.[name] : undefined;
	if (!f) {
		const d = fit(radius * 2.3);
		const dir = new THREE.Vector3(0.75, 0.62, 1).normalize();
		if (frame?.focus) {
			const fv = new THREE.Vector3(...frame.focus);
			if (fv.y < -0.3) fv.negate();
			dir.multiplyScalar(0.8).add(fv).normalize();
			dir.y = Math.max(dir.y, 0.35);
			dir.normalize();
		}
		return { position: [center[0] + dir.x * d, center[1] + dir.y * d, center[2] + dir.z * d], target: center };
	}
	let nrm = new THREE.Vector3(...f.normal);
	// never look from below the bench; flip to the visible twin surface
	if (nrm.y < -0.3) nrm = nrm.negate();
	const target = new THREE.Vector3(...center);
	if (name === "bout") target.addScaledVector(nrm, f.half);
	// the long side of the surface tends to be horizontal on screen
	const long = Math.max(f.w, f.h);
	const short = Math.min(f.w, f.h);
	const d = Math.max(long / aspect, short) * FOV_FACTOR * 1.25 + 0.15 + (name === "bout" ? 0 : f.half);
	const pos = target.clone().addScaledVector(nrm, d);
	// avoid a perfectly vertical camera (gimbal) and a camera under the floor
	if (Math.abs(nrm.y) > 0.95) pos.z += 0.01;
	pos.y = Math.max(pos.y, -0.4);
	return { position: pos.toArray() as Vec3, target: target.toArray() as Vec3 };
}

export function PlayScene({
	children,
	frame,
	hideNamedViews,
	className,
	resetKey,
	initialView = "iso",
	initialLoupe = false,
	loupeZoom = 5,
	vignette = true,
	viewSet = "wood",
	look,
}: {
	children: ReactNode;
	frame: SceneFrame | null;
	hideNamedViews?: boolean;
	className?: string;
	resetKey?: string | number;
	initialView?: ViewName;
	initialLoupe?: boolean;
	/** camera zoom while the hand lens is on */
	loupeZoom?: number;
	/** draw the circular hand-lens mask when the loupe is on */
	vignette?: boolean;
	/** button names: wood surfaces (face / chant / bout) or drawing views (élévation / plan / profil) */
	viewSet?: "wood" | "plans";
	/** move the camera on request: a new `n` = a new request */
	look?: { view: ViewName; loupe: boolean; n: number } | null;
}) {
	const [view, setView] = useState<ViewName>(initialView);
	const [loupe, setLoupe] = useState(initialLoupe);
	useEffect(() => {
		setView(initialView);
		setLoupe(initialLoupe);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [resetKey]);
	const [tick, setTick] = useState(0);
	useEffect(() => {
		if (!look) return;
		setView(look.view);
		setLoupe(look.loupe);
		setTick((t) => t + 1);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [look?.n]);
	const box = useRef<HTMLDivElement>(null);
	const [aspect, setAspect] = useState(1);
	useEffect(() => {
		const el = box.current;
		if (!el) return;
		const ro = new ResizeObserver(() => setAspect(el.clientWidth / Math.max(1, el.clientHeight)));
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	const cam = useMemo(() => {
		const v = viewFor(view, frame, aspect);
		return { ...v, zoom: loupe ? loupeZoom : 1 };
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [view, frame, loupe, tick, resetKey, Math.round(aspect * 10)]);

	const go = useCallback((v: ViewName) => {
		setView(v);
		setTick((t) => t + 1);
	}, []);

	const views: { id: ViewName; label: string }[] = [
		{ id: "iso", label: "3D" },
		...(hideNamedViews
			? []
			: viewSet === "plans"
				? // furniture: front (+z) = élévation, top (+y) = plan, right side (+x) = profil
					([
						{ id: "chant", label: m.view_btn_elevation() },
						{ id: "face", label: m.view_btn_plan() },
						{ id: "bout", label: m.view_btn_profile() },
					] as { id: ViewName; label: string }[])
				: ([
						{ id: "face", label: m.surface_face() },
						{ id: "chant", label: m.surface_chant() },
						{ id: "bout", label: m.surface_bout() },
					] as { id: ViewName; label: string }[])),
	];

	return (
		<div ref={box} className={clsx("relative overflow-hidden bg-stage", className)}>
			<Stage
				className="absolute inset-0"
				view={cam}
				viewKey={`${view}-${tick}-${loupe}-${resetKey}-${frame?.center.join(",")}-${Math.round(aspect * 10)}`}
			>
				{children}
			</Stage>
			{loupe && vignette && (
				<div className="pointer-events-none absolute inset-0 overflow-hidden">
					<div className="absolute left-1/2 top-1/2 aspect-square w-[min(80%,70vh)] -translate-x-1/2 -translate-y-1/2 rounded-full border-[6px] border-ink/80 shadow-[0_0_0_200vmax_rgb(43_33_24/0.82),inset_0_0_30px_rgb(0_0_0/0.35)]" />
				</div>
			)}
			<div className="absolute inset-x-0 bottom-2 max-lg:bottom-11 flex justify-center gap-1.5 px-2">
				<div className="flex gap-1 rounded-lg border-[1.5px] border-alloy bg-sheet p-1 shadow-chunky-sm">
					{views.map((v) => (
						<button
							key={v.id}
							type="button"
							onClick={() => {
								play("toggle", { volume: 0.6 });
								go(v.id);
							}}
							className={clsx(
								"flex items-center gap-1 rounded-xl px-3 py-1.5 font-display text-sm font-semibold transition",
								view === v.id ? "bg-crayon text-ink" : "text-graphite hover:bg-alloy",
							)}
						>
							{v.id === "iso" && <Box className="size-4" />}
							{v.label}
						</button>
					))}
				</div>
				{viewSet !== "plans" && (
				<button
					type="button"
					aria-pressed={loupe}
					onClick={() => {
						play(loupe ? "deselect" : "select");
						setLoupe((l) => !l);
					}}
					className={clsx(
						"flex items-center gap-1 rounded-2xl px-3 font-display text-sm font-semibold shadow-chunky transition",
						loupe ? "bg-crayon text-ink" : "bg-sheet/90 text-graphite",
					)}
					title={m.loupe()}
				>
					{loupe ? <SearchX className="size-4" /> : <Search className="size-4" />}
					<span className="hidden sm:inline">{m.loupe()}</span>
				</button>
				)}
			</div>
		</div>
	);
}
