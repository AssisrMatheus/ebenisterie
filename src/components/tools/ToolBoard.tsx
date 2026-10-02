/**
 * Scene area of the « Outils manuels » questions (Review sessions and lesson quizzes):
 * a turning tool to name, four tools on the bench to pick from, a tool to tap a part of, or a minigame.
 */
import { useFrame } from "@react-three/fiber";
import { type ReactNode, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Label3D } from "#/components/three/Label3D";
import { PlayScene } from "#/components/play/PlayScene";
import { FLOOR_Y } from "#/components/three/Pieces";
import { toolById } from "#/data/tools";
import type { ToolGameAnswer, ToolQuestion } from "#/lib/games/tools";
import { useLocale } from "#/lib/i18n";
import { ToolGame } from "./games";
import { frameOf, ToolModel } from "./ToolModel";

function Turntable({
	children,
	speed = 0.35,
}: {
	children: ReactNode;
	speed?: number;
}) {
	const g = useRef<THREE.Group>(null!);
	useFrame((_, dt) => {
		g.current.rotation.y += dt * speed;
	});
	return <group ref={g}>{children}</group>;
}

const LETTERS = ["A", "B", "C", "D"];
const CELL_W = 2.5;
const CELL_D = 1.7;

/** Scale and centre a model so its footprint fits a w × d cell (measured after mount). */
function FitBox({
	w,
	d,
	children,
}: {
	w: number;
	d: number;
	children: ReactNode;
}) {
	const outer = useRef<THREE.Group>(null!);
	const inner = useRef<THREE.Group>(null!);
	useLayoutEffect(() => {
		const o = outer.current;
		const i = inner.current;
		o.scale.setScalar(1);
		i.position.set(0, 0, 0);
		// ancestors may not have been rendered yet: bring their matrices up to date first
		o.updateWorldMatrix(true, true);
		const box = new THREE.Box3().setFromObject(i);
		if (box.isEmpty()) return;
		const size = box.getSize(new THREE.Vector3());
		const k = Math.min(
			1.2,
			w / Math.max(size.x, 1e-3),
			d / Math.max(size.z, 1e-3),
		);
		const c = box
			.getCenter(new THREE.Vector3())
			.sub(o.getWorldPosition(new THREE.Vector3()));
		i.position.set(-c.x, 0, -c.z);
		o.scale.setScalar(k);
	});
	return (
		<group ref={outer}>
			<group ref={inner}>{children}</group>
		</group>
	);
}

/** 30 cm steel rule lying on the bench: gives the scale of a tool (sizes tell saws and planes apart). */
function ScaleRule({ z }: { z: number }) {
	const tex = useMemo(() => {
		const c = document.createElement("canvas");
		c.width = 1024;
		c.height = 96;
		const g = c.getContext("2d")!;
		g.fillStyle = "#dfe3ea";
		g.fillRect(0, 0, 1024, 96);
		g.fillStyle = "#1c1d22";
		for (let mm = 0; mm <= 300; mm++) {
			const x = 12 + (mm / 300) * 1000;
			const h = mm % 10 === 0 ? 36 : mm % 5 === 0 ? 24 : 12;
			g.fillRect(x - 0.8, 0, 1.6, h);
			if (mm % 50 === 0) {
				g.font = "bold 26px sans-serif";
				g.textAlign = "center";
				g.fillText(String(mm / 10), Math.min(1000, Math.max(24, x)), 70);
			}
		}
		g.font = "bold 18px sans-serif";
		g.textAlign = "right";
		g.fillText("cm", 1012, 90);
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		return t;
	}, []);
	return (
		<group position={[0, 0.006, z]}>
			<mesh receiveShadow>
				<boxGeometry args={[3.08, 0.012, 0.28]} />
				<meshStandardMaterial
					color="#c3c9d1"
					metalness={0.8}
					roughness={0.35}
				/>
			</mesh>
			<mesh position={[0, 0.0065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
				<planeGeometry args={[3.08, 0.28]} />
				<meshStandardMaterial map={tex} metalness={0.3} roughness={0.45} />
			</mesh>
		</group>
	);
}

export function ToolBoard({
	q,
	answer,
	setAnswer,
	revealed,
}: {
	q: ToolQuestion;
	answer: unknown;
	setAnswer: (a: unknown) => void;
	revealed: boolean;
}) {
	const { t } = useLocale();
	if (q.kind === "tool_game")
		return (
			<ToolGame
				q={q}
				answer={answer as ToolGameAnswer | null}
				setAnswer={setAnswer}
				revealed={revealed}
			/>
		);
	const tool = toolById(q.tool);
	if (q.kind === "tool_name") {
		return (
			<PlayScene
				className="h-full"
				frame={frameOf(
					tool.model,
					FLOOR_Y,
					false,
					undefined,
					tool.modelProps?.length as number | undefined,
				)}
				hideNamedViews
				resetKey={q.itemKey + q.options.join()}
			>
				<group position={[0, FLOOR_Y + 0.004, 0]}>
					<Turntable>
						<ToolModel model={tool.model} props={{ ...tool.modelProps }} />
					</Turntable>
					<ScaleRule z={Math.max(0.9, frameOf(tool.model, 0).radius * 0.75)} />
				</group>
			</PlayScene>
		);
	}
	if (q.kind === "tool_job") {
		// the four candidates on the bench, in a 2 × 2 grid
		const tools = q.options.map(toolById);
		const slots: [number, number][] = [
			[-CELL_W / 2 - 0.1, -CELL_D / 2 - 0.1],
			[CELL_W / 2 + 0.1, -CELL_D / 2 - 0.1],
			[-CELL_W / 2 - 0.1, CELL_D / 2 + 0.1],
			[CELL_W / 2 + 0.1, CELL_D / 2 + 0.1],
		];
		return (
			<PlayScene
				className="h-full"
				frame={{
					center: [0, FLOOR_Y + 0.2, 0.25],
					radius: 2.9,
					focus: [0, 2.6, 1],
				}}
				hideNamedViews
				resetKey={q.itemKey + q.options.join()}
			>
				{tools.map((tl, i) => {
					const [cx, cz] = slots[i];
					const picked = answer === tl.id;
					const good = revealed && tl.id === q.tool;
					return (
						<group key={tl.id} position={[cx, FLOOR_Y + 0.004, cz]}>
							<group
								onClick={(e) => {
									e.stopPropagation();
									if (!revealed) setAnswer(tl.id);
								}}
							>
								<FitBox w={CELL_W - 0.35} d={CELL_D - 0.35}>
									<ToolModel model={tl.model} props={{ ...tl.modelProps }} />
								</FitBox>
							</group>
							{(picked || good) && (
								<mesh
									rotation={[-Math.PI / 2, 0, 0]}
									position={[0, 0.006, 0]}
									scale={[CELL_W / 2, CELL_D / 2, 1]}
								>
									<ringGeometry args={[0.93, 1, 64]} />
									<meshBasicMaterial
										color={good ? "#8ac926" : revealed ? "#ff595e" : "#ffca3a"}
										transparent
										opacity={0.85}
									/>
								</mesh>
							)}
							<Label3D
								text={revealed ? t(tl.names) : LETTERS[i]}
								position={[0, 0.35, CELL_D / 2 - 0.12]}
								bg={
									good
										? "#8ac926"
										: picked
											? revealed
												? "#ff595e"
												: "#ffca3a"
											: "#2b2118"
								}
								fg={picked && !revealed ? "#2b2118" : "#fff8ec"}
								height={0.22}
							/>
						</group>
					);
				})}
			</PlayScene>
		);
	}
	// tool_part
	const lit = revealed ? q.part : typeof answer === "string" ? answer : null;
	return (
		<PlayScene
			className="h-full"
			frame={frameOf(
				tool.model,
				FLOOR_Y,
				false,
				// planes: from behind the tote, where the roulette and the lateral lever show
				tool.model === "plane" ? [-0.85, 0.75, 0.7] : [0.4, 0.8, 1],
				tool.modelProps?.length as number | undefined,
			)}
			hideNamedViews
			resetKey={q.itemKey}
		>
			<group position={[0, FLOOR_Y + 0.004, 0]}>
				<ToolModel
					model={tool.model}
					props={{
						...tool.modelProps,
						highlight: lit,
						onPartTap: revealed ? undefined : (id: string) => setAnswer(id),
					}}
				/>
			</group>
		</PlayScene>
	);
}
