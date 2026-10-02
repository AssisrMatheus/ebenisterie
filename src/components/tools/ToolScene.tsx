/**
 * Lesson scene for a tool: turn it around, highlight or tap a part, explode it, or watch it
 * being used (a short looping motion over a piece of wood).
 */
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { PlayScene } from "#/components/play/PlayScene";
import { FLOOR_Y, PieceMesh } from "#/components/three/Pieces";
import { toolById } from "#/data/tools";
import { cutPiece } from "#/lib/games/cuts";
import { createRng } from "#/lib/rng";
import { frameOf, ToolModel } from "./ToolModel";

export interface ToolSceneSpec {
	kind: "tool";
	tool: string;
	highlight?: string | null;
	exploded?: boolean;
	/** looping "in use" animation */
	motion?: "use" | "turn" | null;
	settings?: Record<string, number>;
}

export function ToolScene({
	spec,
	onPartTap,
	lit,
}: {
	spec: ToolSceneSpec;
	onPartTap?: (id: string) => void;
	lit?: string | null;
}) {
	const tool = toolById(spec.tool);
	const using = spec.motion === "use";
	return (
		<PlayScene
			className="h-full"
			frame={
				using
					? { center: [0, FLOOR_Y + 0.5, 0], radius: 2.8, focus: [0.4, 0.9, 1] }
					: frameOf(
							tool.model,
							FLOOR_Y,
							!!spec.exploded,
							tool.model === "plane" &&
								(spec.highlight === "adjuster" || spec.highlight === "lateral")
								? [-0.85, 0.75, 0.7]
								: [0.4, 0.9, 1],
							tool.modelProps?.length as number | undefined,
						)
			}
			hideNamedViews
			resetKey={JSON.stringify(spec)}
		>
			{using ? (
				<UseMotion tool={spec.tool} settings={spec.settings} />
			) : (
				<group position={[0, FLOOR_Y + 0.004, 0]}>
					<Turn on={spec.motion === "turn"}>
						<ToolModel
							model={tool.model}
							props={{
								...tool.modelProps,
								...spec.settings,
								exploded: spec.exploded,
								highlight: lit ?? spec.highlight ?? null,
								onPartTap,
							}}
						/>
					</Turn>
				</group>
			)}
		</PlayScene>
	);
}

function Turn({ on, children }: { on: boolean; children: React.ReactNode }) {
	const g = useRef<THREE.Group>(null!);
	useFrame((_, dt) => {
		if (on) g.current.rotation.y += dt * 0.4;
	});
	return <group ref={g}>{children}</group>;
}

// ---------------------------------------------------------------------------
// "In use" motions
// ---------------------------------------------------------------------------

const BOARD: [number, number, number] = [5, 0.35, 1.3];

function Board({ species = "white_ash" }: { species?: string }) {
	const piece = useMemo(() => {
		const p = cutPiece(createRng(4), "flat", species);
		return {
			...p,
			size: BOARD,
			position: [0, 0, 0] as [number, number, number],
			rotation: [0, 0, 0] as [number, number, number],
		};
	}, [species]);
	return (
		<group position={[0, FLOOR_Y + BOARD[1] / 2, 0]}>
			<PieceMesh piece={piece} />
		</group>
	);
}

/** A curling shaving that grows out of the plane's mouth. */
function Shaving({ progress }: { progress: number }) {
	const geo = useMemo(() => {
		const pts: THREE.Vector3[] = [];
		const turns = 1.4 * progress;
		for (let i = 0; i <= 40; i++) {
			const a = (i / 40) * turns * Math.PI * 2;
			const r = 0.12 - (i / 40) * 0.05;
			pts.push(
				new THREE.Vector3(-Math.sin(a) * r, 0.12 + (1 - Math.cos(a)) * r, 0),
			);
		}
		return new THREE.TubeGeometry(
			new THREE.CatmullRomCurve3(pts),
			40,
			0.004,
			4,
			false,
		);
	}, [progress]);
	return (
		<mesh geometry={geo} scale={[1, 1, 60]}>
			<meshStandardMaterial
				color="#f1d7a8"
				roughness={0.8}
				side={THREE.DoubleSide}
			/>
		</mesh>
	);
}

/** Each tool's looping gesture over the board (top of the board at y = TOP). */
const TOP = FLOOR_Y + BOARD[1];

function UseMotion({
	tool,
	settings,
}: {
	tool: string;
	settings?: Record<string, number>;
}) {
	const def = toolById(tool);
	const m = def.model;
	const kind = m.split("-")[0];
	const g = useRef<THREE.Group>(null!);
	const [k, setK] = useState(0);
	const [live, setLive] = useState<Record<string, unknown>>({});
	const phase = useRef(0);
	const lastK = useRef(0);
	const tick = useRef(0);
	useFrame((_, dt) => {
		phase.current = (phase.current + dt / 2.6) % 1;
		const p = phase.current;
		const o = g.current;
		o.rotation.set(0, 0, 0);
		switch (kind) {
			case "plane":
			case "block": {
				// push along the board, lift and return
				const push = p < 0.7 ? p / 0.7 : 1 - (p - 0.7) / 0.3;
				o.position.set(-2.4 + push * 3.8, TOP + (p < 0.7 ? 0 : 0.25), 0);
				const nk = Math.round((p < 0.7 ? p / 0.7 : 0) * 16) / 16;
				if (nk !== lastK.current) {
					lastK.current = nk;
					setK(nk);
				}
				break;
			}
			case "saw": {
				// crosscut at the right end: blade across the board, strokes along its length, sinking
				const s = Math.sin(p * Math.PI * 8);
				o.rotation.set(0, Math.PI / 2, -0.35);
				o.position.set(1.9, TOP - p * 0.25 + 0.02, s * 0.5);
				break;
			}
			case "chisel": {
				// paring: bevel down, pushed forward at a low angle
				const f = Math.sin(p * Math.PI * 2);
				o.rotation.set(0, Math.PI, -0.18);
				o.position.set(0.6 + f * 0.35, TOP + 0.12, 0);
				break;
			}
			case "gauge": {
				// head against the front edge, pushed along the board
				o.rotation.set(-Math.PI / 2, 0, 0);
				o.position.set(
					-1.8 + (p < 0.8 ? p / 0.8 : 1 - (p - 0.8) / 0.2) * 3.2,
					TOP - 0.1,
					BOARD[2] / 2 + 0.05,
				);
				break;
			}
			case "knife":
			case "file":
			case "scraper":
			case "spokeshave": {
				const push = p < 0.7 ? p / 0.7 : 1 - (p - 0.7) / 0.3;
				o.rotation.set(
					0,
					0,
					kind === "scraper" ? -0.9 : kind === "file" ? 0 : 0,
				);
				o.position.set(
					-1.8 + push * 3,
					TOP + (kind === "scraper" ? 0.25 : 0.01) + (p < 0.7 ? 0 : 0.2),
					kind === "spokeshave" ? BOARD[2] / 2 - 0.1 : 0,
				);
				break;
			}
			case "brace": {
				o.position.set(0, TOP - p * 0.12, 0);
				break;
			}
			case "mallet":
			case "hammer": {
				// swing from the wrist, pivoting at the end of the handle
				const sw = Math.max(0, Math.sin(p * Math.PI * 4));
				o.position.set(0.9, TOP + 0.6, 0);
				o.rotation.set(0, 0, -0.9 + sw * 0.9);
				break;
			}
			default:
				o.position.set(0, TOP + 0.02, 0);
				o.rotation.y = Math.sin(p * Math.PI * 2) * 0.3;
		}
		// animated model props (~30 fps)
		tick.current += dt;
		if ((kind === "brace" || kind === "clamp" || kind === "vise") && tick.current > 1 / 30) {
			tick.current = 0;
			const w = (1 - Math.cos(p * Math.PI * 2)) / 2; // 0 → 1 → 0
			setLive(
				kind === "brace"
					? { turn: p * Math.PI * 8, standing: true }
					: m === "clamp-spring"
						? { open: w }
						: m === "clamp-band"
							? { tension: 1 - w }
							: m === "clamp-toggle"
								? { closed: 1 - w }
								: m === "vise-wood"
									? { opening: 30 + w * 140 }
									: m === "clamp-c"
										? { opening: 20 + w * 60 }
										: { opening: 150 + w * 200, screw: w },
			);
		}
	});
	return (
		<>
			<Board />
			<group ref={g}>
				<ToolModel
					model={m}
					props={{ ...def.modelProps, ...settings, ...live }}
				/>
				{(kind === "plane" || kind === "block") && k > 0.05 && (
					<group position={[0.28, 0.02, 0]}>
						<Shaving progress={k} />
					</group>
				)}
			</group>
		</>
	);
}
