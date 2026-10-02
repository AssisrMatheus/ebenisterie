import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import * as THREE from "three";
import { PlayScene, type SceneFrame } from "#/components/play/PlayScene";
import {
	Furniture3D,
	fitScale,
	IsoView,
	Nomenclature,
	PlanView,
	SectionView,
	Sheet,
} from "#/components/plans";
import { Assembly } from "#/components/three/Pieces";
import type { DataLang } from "#/lib/i18n";
import type { Units } from "#/lib/plans/conventions";
import {
	FURNITURE_KINDS,
	type Furniture,
	type FurnitureKind,
	generateFurniture,
	KIND_NAMES,
	type Part,
	partLabel,
} from "#/lib/plans/model";
import { defaultSectionPlane } from "#/lib/plans/project";
import { createRng, randomSeed } from "#/lib/rng";

export const Route = createFileRoute("/plans-lab")({ component: PlansLab });

const SECTION_AXIS: Record<FurnitureKind, "x" | "y" | "z"> = {
	table: "x",
	stool: "x",
	bench: "x",
	cabinet: "y",
	bookshelf: "x",
	frame_door: "y",
	nightstand: "x",
};

function FurnitureLab({
	f,
	lang,
	units,
}: {
	f: Furniture;
	lang: DataLang;
	units: Units;
}) {
	const [sel, setSel] = useState<Part | null>(null);
	const [explode, setExplode] = useState(0);
	const [frame, setFrame] = useState<SceneFrame | null>(null);
	const [dims, setDims] = useState<"overall" | "parts">("parts");
	const axis = SECTION_AXIS[f.kind];
	const plane = useMemo(() => defaultSectionPlane(f, axis), [f, axis]);
	const look = axis === "y" ? -1 : -1;
	const hl = sel ? `repere:${sel.repere}` : null;
	const cutView = axis === "y" ? "face" : axis === "x" ? "face" : "dessus";
	return (
		<section className="space-y-4 rounded-3xl bg-ground p-3 shadow-chunky sm:p-5">
			<header className="flex flex-wrap items-center gap-2">
				<h2 className="font-display text-2xl font-bold">
					{KIND_NAMES[f.kind][lang]}
				</h2>
				<code className="rounded bg-alloy px-2 text-xs">{f.id}</code>
				<span className="text-sm text-graphite">
					{f.size.map((v) => Math.round(v)).join(" × ")} mm · {f.parts.length}{" "}
					pièces
				</span>
				{sel && (
					<span className="rounded-full bg-crayon px-3 py-0.5 text-sm font-bold">
						{sel.letter} — {partLabel(sel, lang)}
					</span>
				)}
				<button
					type="button"
					className="ml-auto rounded-xl bg-sheet px-3 py-1 text-sm font-semibold shadow-chunky-sm"
					onClick={() => setDims((d) => (d === "parts" ? "overall" : "parts"))}
				>
					dims: {dims}
				</button>
			</header>
			<div className="overflow-x-auto rounded-2xl border border-ink/10">
				<div>
					<Sheet
						furniture={f}
						lang={lang}
						units={units}
						dims={dims}
						highlight={hl}
						onPartClick={setSel}
						cutPlane={{ view: cutView, plane, look, label: "A" }}
					/>
				</div>
			</div>
			<div className="grid gap-4 md:grid-cols-2">
				<div className="rounded-2xl border border-ink/10">
					<SectionView
						furniture={f}
						plane={plane}
						look={look}
						lang={lang}
						units={units}
						highlight={hl}
						onPartClick={setSel}
						repereBubbles
					/>
				</div>
				<div className="rounded-2xl border border-ink/10">
					<PlanView
						furniture={f}
						view="face"
						title
						dims="parts"
						labels
						repereBubbles
						grid
						lang={lang}
						units={units}
						highlight={hl}
						onPartClick={setSel}
					/>
				</div>
			</div>
			<div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
				{(["face", "dessus", "cote_droit"] as const).map((v) => (
					<div key={v} className="rounded-xl border border-ink/10">
						<PlanView
							furniture={f}
							view={v}
							dims="none"
							className="h-36 w-full"
							lang={lang}
							highlight={hl}
							onPartClick={setSel}
						/>
					</div>
				))}
				<div className="rounded-xl border border-ink/10">
					<PlanView
						furniture={f}
						view="face"
						mirror
						dims="none"
						className="h-36 w-full"
						lang={lang}
						highlight={hl}
					/>
				</div>
				<div className="rounded-xl border border-ink/10 bg-sheet p-1">
					<IsoView
						furniture={f}
						highlight={hl}
						onPartClick={setSel}
						className="h-36 w-full"
					/>
				</div>
				<div className="rounded-xl border border-ink/10 bg-sheet p-1">
					<IsoView
						furniture={f}
						highlight={hl}
						explode={0.6}
						className="h-36 w-full"
					/>
				</div>
			</div>
			<Nomenclature
				furniture={f}
				lang={lang}
				units={units}
				highlightRepere={sel?.repere}
				onRowClick={(r) =>
					setSel(f.parts.find((p) => p.repere === r.repere) ?? null)
				}
			/>
			<div>
				<label className="flex items-center gap-2 text-sm font-semibold">
					Éclaté
					<input
						type="range"
						min={0}
						max={1}
						step={0.05}
						value={explode}
						onChange={(e) => setExplode(Number(e.target.value))}
					/>
				</label>
				<PlayScene
					frame={frame}
					hideNamedViews
					className="mt-2 h-80 rounded-2xl sm:h-[420px]"
					resetKey={f.id}
				>
					<Assembly
						dropKey={f.id}
						onSettled={(b) => {
							const c = b.getCenter(new THREE.Vector3());
							setFrame({
								center: c.toArray() as [number, number, number],
								radius: b.getSize(new THREE.Vector3()).length() / 2,
							});
						}}
					>
						<Furniture3D
							furniture={f}
							scale={fitScale(f, 4.5)}
							explode={explode}
							highlight={hl}
							onPartClick={setSel}
						/>
					</Assembly>
				</PlayScene>
			</div>
		</section>
	);
}

function PlansLab() {
	const [seed, setSeed] = useState(() => {
		const q =
			typeof location !== "undefined"
				? new URLSearchParams(location.search).get("seed")
				: null;
		return q ? Number(q) : randomSeed();
	});
	const [lang, setLang] = useState<DataLang>("fr");
	const [units, setUnits] = useState<Units>(() =>
		typeof location !== "undefined" &&
		new URLSearchParams(location.search).get("units") === "in"
			? "in"
			: "mm",
	);
	const [only, setOnly] = useState<FurnitureKind | "">(() => {
		const q =
			typeof location !== "undefined"
				? new URLSearchParams(location.search).get("kind")
				: null;
		return (q as FurnitureKind) ?? "";
	});
	const list = useMemo(() => {
		const rng = createRng(seed);
		const kinds = only ? [only] : rng.shuffle(FURNITURE_KINDS).slice(0, 3);
		return kinds.map((k) => generateFurniture(rng, k, { units }));
	}, [seed, only, units]);
	return (
		<div className="mx-auto max-w-5xl space-y-5 px-2 py-4 sm:px-4">
			<div className="flex flex-wrap items-center gap-2">
				<h1 className="font-display text-3xl font-bold">Plans lab</h1>
				<button
					type="button"
					className="rounded-xl bg-crayon px-3 py-1.5 font-semibold text-ink shadow-chunky-sm"
					onClick={() => setSeed(randomSeed())}
				>
					Nouveau
				</button>
				<select
					className="rounded-lg bg-sheet px-2 py-1"
					value={only}
					onChange={(e) => setOnly(e.target.value as FurnitureKind | "")}
				>
					<option value="">3 au hasard</option>
					{FURNITURE_KINDS.map((k) => (
						<option key={k} value={k}>
							{KIND_NAMES[k][lang]}
						</option>
					))}
				</select>
				<select
					className="rounded-lg bg-sheet px-2 py-1"
					value={lang}
					onChange={(e) => setLang(e.target.value as DataLang)}
				>
					<option value="fr">FR</option>
					<option value="en">EN</option>
					<option value="pt">PT</option>
				</select>
				<select
					className="rounded-lg bg-sheet px-2 py-1"
					value={units}
					onChange={(e) => setUnits(e.target.value as Units)}
				>
					<option value="mm">mm</option>
					<option value="in">po</option>
				</select>
				<code className="text-xs text-graphite">seed {seed}</code>
			</div>
			{list.map((f) => (
				<FurnitureLab key={f.id} f={f} lang={lang} units={units} />
			))}
		</div>
	);
}
