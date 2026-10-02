import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import clsx from "clsx";
import { ArrowLeft, Check, ChevronDown, Minus, Play } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "#/components/ui";
import { useLocale } from "#/lib/i18n";
import {
	DRILLS,
	type Drill,
	decodeSelection,
	encodeSelection,
	SANDBOX_MODULES,
	type Selection,
	variantId,
} from "#/lib/sandbox/catalog";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";
import { MODULES } from "./index";
import { moduleTitle } from "./play.$module";

export const Route = createFileRoute("/sandbox/")({ component: SandboxPicker });

const STORAGE_KEY = "ebeniste-sandbox";

function loadSelection(): Selection {
	try {
		return decodeSelection(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"));
	} catch {
		return new Set();
	}
}

function SandboxPicker() {
	const navigate = useNavigate();
	const [sel, setSel] = useState<Selection>(loadSelection);
	const [open, setOpen] = useState<string | null>(null);

	useEffect(() => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(encodeSelection(sel)));
	}, [sel]);

	const toggle = (ids: string[], on: boolean) =>
		setSel((s) => {
			const out = new Set(s);
			for (const id of ids) {
				if (on) out.add(id);
				else out.delete(id);
			}
			return out;
		});
	const start = (d: string[]) => {
		play("click");
		void navigate({ to: "/sandbox/play", search: { d } });
	};
	const count = DRILLS.filter((d) => d.variants.some((v) => sel.has(variantId(d, v)))).length;

	return (
		<div className="mx-auto max-w-4xl space-y-10">
			<header className="space-y-4">
				<Link to="/" className="inline-flex items-center gap-1 font-display text-sm font-bold text-graphite hover:text-ink">
					<ArrowLeft className="size-4" /> {m.home()}
				</Link>
				<h1 className="font-display text-5xl font-extrabold leading-[0.92] tracking-[-0.04em]">{m.nav_sandbox()}</h1>
				<p className="max-w-2xl text-xl leading-snug">{m.sandbox_intro()}</p>
			</header>

			{SANDBOX_MODULES.map((mod) => {
				const info = MODULES.find((x) => x.id === mod);
				return (
					<section key={mod} className="space-y-3">
						<h2 className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
							<span aria-hidden>{info?.emoji}</span>
							{moduleTitle(mod)}
						</h2>
						<div className="grid gap-2 md:grid-cols-2">
							{DRILLS.filter((d) => d.module === mod).map((d) => (
								<DrillCard
									key={d.id}
									drill={d}
									sel={sel}
									open={open === d.id}
									onOpen={() => {
										play("toggle");
										setOpen(open === d.id ? null : d.id);
									}}
									onToggle={toggle}
									onPlay={() => start([d.id])}
								/>
							))}
						</div>
					</section>
				);
			})}

			{/* the tray: what's picked, and go */}
			<div className="sticky bottom-20 z-20 md:bottom-4">
				<div className="flex items-center gap-3 rounded-xl border-2 border-b-[5px] border-ink-edge bg-ink p-3 text-sheet">
					<div className="min-w-0 flex-1 text-base leading-snug">
						{count > 0 ? <b className="font-display text-xl font-extrabold">{m.sandbox_picked({ n: count })}</b> : <span className="text-sheet/75">{m.sandbox_none()}</span>}
					</div>
					{count > 0 && (
						<Button tone="sheet" size="sm" onClick={() => setSel(new Set())} sound="deselect">
							{m.sandbox_clear()}
						</Button>
					)}
					<Button tone="crayon" disabled={count === 0} onClick={() => start(encodeSelection(sel))} sound={null}>
						<Play className="size-4" /> {m.play()}
					</Button>
				</div>
			</div>
		</div>
	);
}

function DrillCard({
	drill,
	sel,
	open,
	onOpen,
	onToggle,
	onPlay,
}: {
	drill: Drill;
	sel: Selection;
	open: boolean;
	onOpen: () => void;
	onToggle: (ids: string[], on: boolean) => void;
	onPlay: () => void;
}) {
	const { t } = useLocale();
	const ids = drill.variants.map((v) => variantId(drill, v));
	const picked = ids.filter((id) => sel.has(id)).length;
	const all = picked === ids.length;
	const many = drill.variants.length > 1;
	return (
		<div
			className={clsx(
				"rounded-xl border-2 border-b-[5px] bg-sheet transition-colors",
				picked > 0 ? "border-crayon border-b-crayon-deep" : "border-alloy border-b-graphite/50",
				open && "md:col-span-2",
			)}
		>
			<div className="flex items-center gap-2 p-2.5">
				<button
					type="button"
					aria-pressed={all ? true : picked > 0 ? "mixed" : false}
					onClick={() => {
						play(all ? "deselect" : "select");
						onToggle(ids, !all);
					}}
					className="flex min-w-0 flex-1 items-center gap-3 text-left"
				>
					<span
						className={clsx(
							"grid size-7 shrink-0 place-items-center rounded-md border-2",
							picked > 0 ? "border-crayon-deep bg-crayon text-ink" : "border-graphite/60 bg-sheet",
						)}
					>
						{all ? <Check className="size-4" strokeWidth={3} /> : picked > 0 ? <Minus className="size-4" strokeWidth={3} /> : null}
					</span>
					<span className="min-w-0">
						<span className="block font-display text-lg font-bold leading-tight">{t(drill.title)}</span>
						<span className="block text-sm text-graphite">
							{drill.from === "learn" ? m.learn_mode() : m.review_mode()}
							{many && ` · ${m.sandbox_variant_count({ picked, total: ids.length })}`}
						</span>
					</span>
				</button>
				{many && (
					<button
						type="button"
						onClick={onOpen}
						aria-expanded={open}
						aria-label={m.sandbox_variants()}
						className="grid size-10 shrink-0 place-items-center rounded-lg border-2 border-b-4 border-alloy border-b-graphite/60 bg-sheet transition active:translate-y-0.5 active:border-b-2"
					>
						<ChevronDown className={clsx("size-5 transition-transform", open && "rotate-180")} />
					</button>
				)}
				<button
					type="button"
					onClick={onPlay}
					aria-label={m.sandbox_only()}
					title={m.sandbox_only()}
					className="grid size-10 shrink-0 place-items-center rounded-lg border-2 border-b-4 border-ink-edge bg-ink text-sheet transition active:translate-y-0.5 active:border-b-2"
				>
					<Play className="size-4" />
				</button>
			</div>
			{open && (
				<div className="flex flex-wrap gap-1.5 border-t-[1.5px] border-alloy p-2.5">
					<Chip on={all} onClick={() => onToggle(ids, !all)}>
						{m.sandbox_all()}
					</Chip>
					{drill.variants.map((v) => {
						const id = variantId(drill, v);
						return (
							<Chip key={id} on={sel.has(id)} onClick={() => onToggle([id], !sel.has(id))}>
								{t(v.label)}
							</Chip>
						);
					})}
				</div>
			)}
		</div>
	);
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
	return (
		<button
			type="button"
			aria-pressed={on}
			onClick={() => {
				play(on ? "deselect" : "select");
				onClick();
			}}
			className={clsx(
				"rounded-full border-2 px-3 py-1 text-left font-display text-sm font-semibold leading-tight transition",
				on ? "border-crayon-deep bg-crayon text-ink" : "border-alloy bg-sheet text-graphite hover:border-ink hover:text-ink",
			)}
		>
			{children}
		</button>
	);
}
