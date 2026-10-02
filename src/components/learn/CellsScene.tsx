/**
 * What wood is made of, and where the water sits (not in the CEMEQ guides — standard wood
 * science: USDA Wood Handbook ch. 3–4). Left: cross-section of fibres (cellulose walls glued by the
 * lignin-rich middle lamella, empty lumens). Right: one fibre seen along its length, with its
 * cellulose microfibrils running almost parallel to the axis — which is why wood shrinks across
 * the grain and hardly along it. Water: free water in the lumens, bound water in the walls.
 */
import clsx from "clsx";
import { useEffect, useState } from "react";
import type { SceneSpec } from "#/lib/learn/types";
import { useLocale } from "#/lib/i18n";
import { play } from "#/lib/sfx";
import { lit, type TapLayer } from "./sceneKit";

type Water = "green" | "fsp" | "dry";

const L = {
	cellulose: {
		en: "Cellulose (walls)",
		pt: "Celulose (paredes)",
		fr: "Cellulose (parois)",
	},
	lignine: {
		en: "Lignin (glue between cells)",
		pt: "Lignina (cola entre as células)",
		fr: "Lignine (ciment entre les cellules)",
	},
	lumen: { en: "Lumen (hollow)", pt: "Lúmen (vazio)", fr: "Lumen (cavité)" },
	fibre: {
		en: "One fibre, along the grain",
		pt: "Uma fibra, no sentido do veio",
		fr: "Une fibre, dans le sens du fil",
	},
	micro: {
		en: "microfibrils ≈ along the axis",
		pt: "microfibrilas ≈ no eixo",
		fr: "microfibrilles ≈ dans l’axe",
	},
	green: {
		en: "Green wood: free water in the lumens",
		pt: "Madeira verde: água livre nos lúmens",
		fr: "Bois vert : eau libre dans les cavités",
	},
	fsp: {
		en: "Fibre saturation point (~30 %): lumens empty, walls still wet — no shrinkage yet",
		pt: "Ponto de saturação (~30 %): lúmens vazios, paredes ainda molhadas — sem retração",
		fr: "Point de saturation (~30 %) : cavités vides, parois encore gorgées — pas encore de retrait",
	},
	dry: {
		en: "Below ~30 %: the walls give up their water and get thinner — the wood shrinks",
		pt: "Abaixo de ~30 %: as paredes perdem água e afinam — a madeira contrai",
		fr: "Sous ~30 % : les parois perdent leur eau et s’amincissent — le bois se retire",
	},
	across: {
		en: "shrinks across",
		pt: "contrai na largura",
		fr: "se retire en travers",
	},
	along: { en: "≈ 0 along", pt: "≈ 0 no comprimento", fr: "≈ 0 en long" },
};

const COLS = 4;
const ROWS = 3;
const CELL = 58;
const X0 = 18;
const Y0 = 52;

export function CellsScene({
	spec,
	t: tap,
}: {
	spec: Extract<SceneSpec, { kind: "cells" }>;
	t?: TapLayer;
}) {
	const { t } = useLocale();
	const [water, setWater] = useState<Water>(
		spec.animate ? "green" : (spec.water ?? "fsp"),
	);
	const [run, setRun] = useState(0);
	useEffect(() => {
		if (!spec.animate) {
			setWater(spec.water ?? "fsp");
			return;
		}
		setWater("green");
		const a = window.setTimeout(() => {
			setWater("fsp");
			play("whoosh", { volume: 0.4 });
		}, 1800);
		const b = window.setTimeout(() => {
			setWater("dry");
			play("wood_knock", { volume: 0.5 });
		}, 4200);
		return () => {
			window.clearTimeout(a);
			window.clearTimeout(b);
		};
	}, [spec.animate, spec.water, run]);

	const litId = lit(spec, tap);
	const on = (id: string) => (litId ? litId === id : false);
	const dim = (id: string) => (litId ? litId !== id : false);
	const click = (id: string) =>
		tap?.onTap ? () => tap.onTap?.(id) : undefined;
	const dry = water === "dry";
	// walls thin and cells shrink below the saturation point
	const wall = dry ? 7 : 11;
	const k = dry ? 0.9 : 1;
	const wetWall = water !== "dry";
	const cellT = "transition-all duration-[1400ms] ease-in-out";

	return (
		<div className="relative flex h-full items-center justify-center bg-stage p-2">
			<svg
				viewBox="0 0 420 300"
				className="h-full max-h-full w-full max-w-[640px]"
				role="img"
			>
				<title>{t(L.cellulose)}</title>
				{/* ── cross-section */}
				<g
					className={clsx(cellT, "origin-center")}
					style={{
						transform: `scale(${k})`,
						transformOrigin: `${X0 + (COLS * CELL) / 2}px ${Y0 + (ROWS * CELL) / 2}px`,
					}}
				>
					{/* middle lamella: the lignin matrix */}
					<rect
						x={X0 - 4}
						y={Y0 - 4}
						width={COLS * CELL + 8}
						height={ROWS * CELL + 8}
						rx={10}
						className={clsx(
							cellT,
							on("lignine") && "animate-pulse",
							tap?.onTap && "cursor-pointer",
						)}
						fill="#7a4a26"
						opacity={dim("lignine") ? 0.45 : 1}
						onClick={click("lignine")}
					/>
					{Array.from({ length: COLS * ROWS }, (_, i) => {
						const cx = X0 + (i % COLS) * CELL + CELL / 2;
						const cy = Y0 + Math.floor(i / COLS) * CELL + CELL / 2;
						const s = CELL - 6;
						return (
							<g key={i}>
								{/* cell wall (cellulose) */}
								<rect
									x={cx - s / 2}
									y={cy - s / 2}
									width={s}
									height={s}
									rx={12}
									fill={wetWall ? "#c9b48f" : "#e9cf9f"}
									className={clsx(
										cellT,
										on("cellulose") && "animate-pulse",
										tap?.onTap && "cursor-pointer",
									)}
									opacity={dim("cellulose") ? 0.45 : 1}
									onClick={click("cellulose")}
								/>
								{/* bound water tint in the wall */}
								<rect
									x={cx - s / 2}
									y={cy - s / 2}
									width={s}
									height={s}
									rx={12}
									fill="#1982c4"
									opacity={wetWall ? 0.28 : 0}
									className={cellT}
									pointerEvents="none"
								/>
								{/* lumen: free water or air */}
								<rect
									x={cx - s / 2 + wall}
									y={cy - s / 2 + wall}
									width={s - 2 * wall}
									height={s - 2 * wall}
									rx={8}
									fill={water === "green" ? "#5fb3f0" : "#fff8ec"}
									className={clsx(
										cellT,
										on("lumen") && "animate-pulse",
										tap?.onTap && "cursor-pointer",
									)}
									opacity={dim("lumen") ? 0.5 : 1}
									onClick={click("lumen")}
								/>
							</g>
						);
					})}
				</g>
				{/* labels */}
				<Tag x={X0} y={30} color="#7a4a26" text={t(L.lignine)} />
				<Tag
					x={X0}
					y={Y0 + ROWS * CELL + 28}
					color="#b08850"
					text={t(L.cellulose)}
				/>
				<Tag
					x={X0 + 150}
					y={Y0 + ROWS * CELL + 28}
					color="#5fb3f0"
					text={t(L.lumen)}
				/>

				{/* ── one fibre, along the grain */}
				<g transform="translate(300 40)">
					<text
						x={48}
						y={-8}
						textAnchor="middle"
						className="fill-ink font-display text-[11px] font-semibold"
					>
						{t(L.fibre)}
					</text>
					<g
						className={cellT}
						style={{
							transform: `scaleX(${dry ? 0.82 : 1})`,
							transformOrigin: "48px 110px",
						}}
					>
						<rect
							x={28}
							y={0}
							width={40}
							height={220}
							rx={18}
							fill={wetWall ? "#c9b48f" : "#e9cf9f"}
							className={cellT}
						/>
						{Array.from({ length: 11 }, (_, i) => (
							<line
								key={i}
								x1={30 + (i % 4) * 11}
								y1={i * 20}
								x2={36 + (i % 4) * 11}
								y2={i * 20 + 22}
								stroke="#8a6a3e"
								strokeWidth={1.4}
								opacity={0.8}
							/>
						))}
						<rect
							x={40}
							y={8}
							width={16}
							height={204}
							rx={8}
							fill={water === "green" ? "#5fb3f0" : "#fff8ec"}
							className={cellT}
						/>
					</g>
					<text
						x={48}
						y={236}
						textAnchor="middle"
						className="fill-ink-soft text-[9px]"
					>
						{t(L.micro)}
					</text>
					{dry && (
						<>
							<text
								x={100}
								y={112}
								className="fill-tomato font-display text-[10px] font-bold"
							>
								↔ {t(L.across)}
							</text>
							<text
								x={100}
								y={128}
								className="fill-leaf-dark font-display text-[10px] font-bold"
							>
								↕ {t(L.along)}
							</text>
						</>
					)}
				</g>
			</svg>
			<div className="pointer-events-none absolute inset-x-2 top-2 flex justify-center">
				<span className="rounded-full bg-ink/80 px-3 py-1 text-center font-display text-xs font-semibold text-white">
					{t(L[water])}
				</span>
			</div>
			{spec.animate && (
				<button
					type="button"
					onClick={() => setRun((r) => r + 1)}
					className="absolute bottom-2 right-2 rounded-full bg-paper/90 px-2.5 py-1 font-display text-xs font-semibold shadow-chunky-sm"
				>
					↺
				</button>
			)}
		</div>
	);
}

function Tag({
	x,
	y,
	color,
	text,
}: {
	x: number;
	y: number;
	color: string;
	text: string;
}) {
	return (
		<g transform={`translate(${x} ${y})`}>
			<rect x={0} y={-10} width={12} height={12} rx={3} fill={color} />
			<text
				x={17}
				y={0}
				className="fill-ink font-display text-[11px] font-semibold"
			>
				{text}
			</text>
		</g>
	);
}
