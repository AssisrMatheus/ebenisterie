/**
 * « Serrez le panneau collé » in 3D: four glued boards on the bench and real pipe clamps
 * (serre à tuyau). Tap the panel to add a clamp, tap a clamp to remove it; the cauls are chosen in
 * the side panel. After « Vérifier »: each clamp's pressure diamond (45° from both jaws, C4 fig. 4.27)
 * is laid on the panel and every glue joint turns green where it is pressed, red where it isn't.
 * Same state and scoring as the top-view version (SVG units, 40 per dm).
 */
import { Line } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { PlayScene } from "#/components/play/PlayScene";
import { FLOOR_Y } from "#/components/three/Pieces";
import { WoodPiece } from "#/components/three/WoodPiece";
import { cutPiece } from "#/lib/games/cuts";
import { lookOf, speciesById } from "#/lib/games/common";
import { createRng } from "#/lib/rng";
import { play } from "#/lib/sfx";
import { ToolModel } from "../ToolModel";
import { BOARDS, CAUL_SPREAD, type Cauls, glueLines, PanelPanel, panelScore, panelState, pressed, PX0, PX1, PY0, PY1 } from "./glueup";
import { type GameDef, type GameProps, Stage2D, tr, useT } from "./shared";

const K = 40; // svg units per dm
const X = (px: number) => (px - (PX0 + PX1) / 2) / K;
const Z = (py: number) => (py - (PY0 + PY1) / 2) / K;
const W = (PY1 - PY0) / K; // panel width (dm)
const L = (PX1 - PX0) / K; // panel length (dm)
const TH = 0.3; // board thickness: centred on the clamp's screw line (castings 36 mm high)
const YC = 0.18;
const CAUL_W: Record<Cauls, number> = { none: 0, thin: 0.05, thick: 0.14 };
/** pipe clamp (length 700): head pad face at local x = L/2 − 0.45 − 0.25; screw line at local z = −0.55 */
const PAD_X = 3.5 - 0.45 - 0.25;

function Panel({ onTap }: { onTap?: (x: number) => void }) {
	const pieces = useMemo(() => {
		const r = createRng(12);
		return Array.from({ length: BOARDS }, () => cutPiece(r, "flat", "black_cherry"));
	}, []);
	const look = useMemo(() => lookOf(speciesById("black_cherry")), []);
	const bw = W / BOARDS;
	return (
		<group>
			{pieces.map((p, i) => (
				<WoodPiece
					key={p.id}
					look={look}
					placement={p.placement}
					size={[L, TH, bw - 0.004]}
					position={[0, YC, -W / 2 + bw * (i + 0.5)]}
					seed={i + 2}
					radius={0.01}
					onClick={
						onTap
							? (e: ThreeEvent<MouseEvent>) => {
									e.stopPropagation();
									onTap(e.point.x);
								}
							: undefined
					}
				/>
			))}
		</group>
	);
}

/** the diamond pressed by a clamp at x (dm), widened by the cauls */
function Diamond({ x, spread }: { x: number; spread: number }) {
	const geo = useMemo(() => {
		const h = W / 2;
		const c = spread;
		const sh = new THREE.Shape();
		sh.moveTo(x - c, -h);
		sh.lineTo(x + c, -h);
		sh.lineTo(x + c + h, 0);
		sh.lineTo(x + c, h);
		sh.lineTo(x - c, h);
		sh.lineTo(x - c - h, 0);
		sh.closePath();
		const g = new THREE.ShapeGeometry(sh);
		g.rotateX(Math.PI / 2);
		return g;
	}, [x, spread]);
	return (
		<mesh geometry={geo} position={[0, YC + TH / 2 + 0.01, 0]} renderOrder={3}>
			<meshBasicMaterial color="#8ac926" transparent opacity={0.35} depthWrite={false} side={THREE.DoubleSide} />
		</mesh>
	);
}

function PanelBoard3D({ answer, setAnswer, revealed }: GameProps) {
	const t = useT();
	const st = panelState(answer);
	const cw = CAUL_W[st.cauls];
	const spread = CAUL_SPREAD[st.cauls] / K;
	const set = (clamps: number[]) => setAnswer({ done: clamps.length > 0, score: panelScore(clamps, st.cauls).score, state: { clamps, cauls: st.cauls } });
	const add = (xw: number) => {
		if (revealed) return;
		const px = Math.round(Math.max(PX0 + 4, Math.min(PX1 - 4, xw * K + (PX0 + PX1) / 2)) / 5) * 5;
		if (st.clamps.some((c) => Math.abs(c - px) < 10)) return;
		play("wood_place", { volume: 0.6 });
		set([...st.clamps, px]);
	};
	const remove = (px: number) => {
		if (revealed) return;
		play("deselect", { volume: 0.5 });
		set(st.clamps.filter((c) => c !== px));
	};
	// glue joints as coloured segments after checking
	const joints = useMemo(() => {
		if (!revealed) return [];
		return glueLines().flatMap((py) => {
			const segs: { a: number; b: number; ok: boolean; z: number }[] = [];
			let cur: { a: number; ok: boolean } | null = null;
			for (let px = PX0; px <= PX1; px += 3) {
				const ok = pressed(st.clamps, px, py, st.cauls);
				if (!cur) cur = { a: px, ok };
				else if (cur.ok !== ok) {
					segs.push({ a: cur.a, b: px, ok: cur.ok, z: Z(py) });
					cur = { a: px, ok };
				}
			}
			if (cur) segs.push({ a: cur.a, b: PX1, ok: cur.ok, z: Z(py) });
			return segs;
		});
	}, [revealed, st.clamps, st.cauls]);
	return (
		<Stage2D
			caption={
				revealed
					? t(
							tr(
								"Each clamp presses a diamond (45° from both jaws). Green: joint pressed. Red: not pressed — it may open there.",
								"Cada grampo pressiona um losango. Verde: junta pressionada. Vermelho: não.",
								"Chaque serre presse un losange (45° depuis les deux mâchoires). Vert : joint pressé. Rouge : non pressé, il risque de s’ouvrir.",
							),
						)
					: t(tr("Tap the panel to add a pipe clamp; tap a clamp to remove it.", "Toque no painel para pôr um grampo; toque num grampo para tirá-lo.", "Touchez le panneau pour ajouter une serre à tuyau ; touchez une serre pour l’enlever."))
			}
		>
			<PlayScene className="h-full" frame={{ center: [0, FLOOR_Y + 0.2, 0.3], radius: 5.4, focus: [0.15, 2.2, 1] }} hideNamedViews>
				<group position={[0, FLOOR_Y + 0.004, 0]}>
					<Panel onTap={revealed ? undefined : add} />
					{/* cauls: strips along both edges, between the jaws and the wood */}
					{cw > 0 &&
						[-1, 1].map((sd) => (
							<mesh key={sd} position={[0, YC, sd * (W / 2 + cw / 2)]} castShadow>
								<boxGeometry args={[L, TH * 0.9, cw]} />
								<meshStandardMaterial color="#c79a5b" roughness={0.8} />
							</mesh>
						))}
					{st.clamps.map((px) => {
						const xw = X(px);
						const opening = (W + 2 * cw) * 100;
						// the pipe clamp lies flat; turned −90° its pipe runs across the panel (local x → world −z… z = x),
						// its screw line (local z = −0.55 → world x + 0.55) lands on x, the head pad on the +Z edge
						return (
							<group
								key={px}
								position={[xw - 0.55, 0, W / 2 + cw - PAD_X]}
								rotation={[0, -Math.PI / 2, 0]}
								onClick={(e) => {
									e.stopPropagation();
									remove(px);
								}}
							>
								<ToolModel model="clamp-pipe" props={{ opening, length: 700 }} />
							</group>
						);
					})}
					{revealed && st.clamps.map((px) => <Diamond key={`d${px}`} x={X(px)} spread={spread} />)}
					{revealed &&
						joints.map((sg) => (
							<Line
								key={`${sg.z}-${sg.a}`}
								points={[
									[X(sg.a), YC + TH / 2 + 0.02, sg.z],
									[X(sg.b), YC + TH / 2 + 0.02, sg.z],
								]}
								color={sg.ok ? "#5f9a0f" : "#ff595e"}
								lineWidth={4}
							/>
						))}
				</group>
			</PlayScene>
		</Stage2D>
	);
}

export const GLUE_PANEL: GameDef = { Board: PanelBoard3D, Panel: PanelPanel };
