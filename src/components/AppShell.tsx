import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import clsx from "clsx";
import { BarChart3, BookOpen, Home, Settings } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { unlockAll } from "#/lib/devFlags";
import { useTRPC } from "#/integrations/trpc/react";
import { localeLabels, useLocale } from "#/lib/i18n";
import { levelOf } from "#/lib/level";
import { play, setSoundEnabled, unlockAudio } from "#/lib/sfx";
import { m } from "#/paraglide/messages";
import type { Locale } from "#/paraglide/runtime";
import { getPlanUnits, setPlanUnits } from "#/lib/plans/prefs";
import { Button, Modal, Segmented, SwitchRow } from "./ui";

function useAudioUnlock() {
	useEffect(() => {
		const once = () => {
			unlockAudio();
			window.removeEventListener("pointerdown", once);
			window.removeEventListener("keydown", once);
		};
		window.addEventListener("pointerdown", once);
		window.addEventListener("keydown", once);
		return () => {
			window.removeEventListener("pointerdown", once);
			window.removeEventListener("keydown", once);
		};
	}, []);
}

export function AppShell({ children }: { children: ReactNode }) {
	useAudioUnlock();
	const trpc = useTRPC();
	const profile = useQuery(trpc.profile.get.queryOptions());
	const path = useRouterState({ select: (s) => s.location.pathname });
	const inGame = path.startsWith("/play") || path.startsWith("/lesson");
	const [settings, setSettings] = useState(false);

	// testing flags from the URL (?unlock=1 / ?unlock=0), remembered across pages
	useEffect(() => {
		unlockAll();
	}, []);
	useEffect(() => {
		if (profile.data) setSoundEnabled(profile.data.soundOn);
	}, [profile.data]);

	if (inGame) return <div className="min-h-dvh bg-cream">{children}</div>;

	const p = profile.data;
	const lvl = levelOf(p?.xp ?? 0);

	return (
		<div className="min-h-dvh bg-workshop pb-24 md:pb-6">
			<header className="pt-safe sticky top-0 z-30 border-b-2 border-sawdust/70 bg-cream/85 backdrop-blur">
				<div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-2">
					<Link to="/" className="mr-auto flex items-center gap-2" onClick={() => play("click")}>
						<img src="/favicon.svg" alt="" className="size-9" />
						<span className="font-display text-xl font-bold tracking-tight text-ink">Ébéniste</span>
					</Link>
					<nav className="hidden gap-1 md:flex">
						<NavLink to="/" icon={<Home className="size-4" />} label={m.nav_home()} active={path === "/"} />
						<NavLink to="/codex" icon={<BookOpen className="size-4" />} label={m.nav_codex()} active={path.startsWith("/codex")} />
						<NavLink to="/stats" icon={<BarChart3 className="size-4" />} label={m.nav_stats()} active={path.startsWith("/stats")} />
					</nav>
					<div className="flex items-center gap-1.5 font-display text-sm font-semibold">
						<span className="rounded-full bg-tomato/15 px-2 py-1 text-tomato-dark" title={m.streak()}>
							🔥 {p?.streak ?? 0}
						</span>
						<span className="rounded-full bg-sun/30 px-2 py-1" title={m.shavings()}>
							🪵 {p?.shavings ?? 0}
						</span>
						<span className="hidden rounded-full bg-sky/15 px-2 py-1 text-sky-dark sm:inline" title="XP">
							Nv {lvl.level}
						</span>
					</div>
					<button
						type="button"
						aria-label={m.settings()}
						onClick={() => {
							play("click");
							setSettings(true);
						}}
						className="grid size-10 place-items-center rounded-2xl bg-paper shadow-chunky-sm"
					>
						<Settings className="size-5" />
					</button>
				</div>
			</header>
			<main className="mx-auto max-w-5xl px-4 py-4">{children}</main>
			{/* mobile tab bar */}
			<nav className="pb-safe fixed inset-x-0 bottom-0 z-30 flex border-t-2 border-sawdust bg-paper/95 backdrop-blur md:hidden">
				<TabLink to="/" icon={<Home className="size-6" />} label={m.nav_home()} active={path === "/"} />
				<TabLink to="/codex" icon={<BookOpen className="size-6" />} label={m.nav_codex()} active={path.startsWith("/codex")} />
				<TabLink to="/stats" icon={<BarChart3 className="size-6" />} label={m.nav_stats()} active={path.startsWith("/stats")} />
			</nav>
			<SettingsModal open={settings} onOpenChange={setSettings} />
		</div>
	);
}

function NavLink({ to, icon, label, active }: { to: string; icon: ReactNode; label: string; active: boolean }) {
	return (
		<Link
			to={to}
			onClick={() => play("click")}
			className={clsx(
				"flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-display text-sm font-semibold",
				active ? "bg-ink text-cream" : "text-ink-soft hover:bg-sawdust",
			)}
		>
			{icon}
			{label}
		</Link>
	);
}

function TabLink({ to, icon, label, active }: { to: string; icon: ReactNode; label: string; active: boolean }) {
	return (
		<Link
			to={to}
			onClick={() => play("click")}
			className={clsx(
				"flex flex-1 flex-col items-center gap-0.5 py-2 font-display text-xs font-semibold",
				active ? "text-sky" : "text-ink-soft",
			)}
		>
			{icon}
			{label}
		</Link>
	);
}

function SettingsModal({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
	const trpc = useTRPC();
	const qc = useQueryClient();
	const { locale, change, locales } = useLocale();
	const profile = useQuery(trpc.profile.get.queryOptions());
	const update = useMutation(trpc.profile.update.mutationOptions());
	const reset = useMutation(trpc.profile.reset.mutationOptions());
	const [confirmReset, setConfirmReset] = useState(false);
	const [name, setName] = useState(profile.data?.name ?? "");
	const [units, setUnits] = useState(() => getPlanUnits());

	useEffect(() => {
		if (profile.data) setName(profile.data.name);
	}, [profile.data]);

	const save = async (patch: { name?: string; soundOn?: boolean }) => {
		const p = await update.mutateAsync(patch);
		qc.setQueryData(trpc.profile.get.queryKey(), p);
		if (patch.soundOn !== undefined) setSoundEnabled(patch.soundOn);
	};

	return (
		<Modal
			open={open}
			onOpenChange={onOpenChange}
			title={m.settings()}
			footer={
				<Button tone="sky" onClick={() => onOpenChange(false)}>
					{m.close()}
				</Button>
			}
		>
			<div>
				<div className="mb-1.5 font-semibold">{m.language()}</div>
				<div className="grid grid-cols-3 gap-2">
					{locales.map((l: Locale) => (
						<button
							key={l}
							type="button"
							onClick={() => {
								play("toggle");
								change(l);
							}}
							className={clsx(
								"rounded-2xl border-2 border-b-4 px-2 py-2 font-display text-sm font-semibold",
								l === locale ? "border-sky bg-sky/10 text-sky-dark" : "border-sawdust bg-paper",
							)}
						>
							<div className="text-xl">{localeLabels[l].flag}</div>
							{localeLabels[l].name}
						</button>
					))}
				</div>
			</div>
			<SwitchRow checked={profile.data?.soundOn ?? true} onChange={(v) => void save({ soundOn: v })} label={m.sound_effects()} />
			<div className="flex items-center justify-between gap-4">
				<span className="font-semibold">{m.plan_units()}</span>
				<Segmented
					value={units}
					onChange={(u) => {
						setPlanUnits(u);
						setUnits(u);
					}}
					options={[
						{ value: "mm", label: "mm" },
						{ value: "in", label: "po / in" },
					]}
				/>
			</div>
			<label className="block">
				<span className="mb-1 block font-semibold">{m.your_name()}</span>
				<input
					value={name}
					maxLength={40}
					onChange={(e) => setName(e.target.value)}
					onBlur={() => name.trim() && name !== profile.data?.name && void save({ name: name.trim() })}
					className="h-11 w-full rounded-2xl border-2 border-sawdust bg-cream px-3 font-semibold outline-none focus:border-sky"
				/>
			</label>
			<div className="border-t-2 border-sawdust pt-3">
				{confirmReset ? (
					<div className="flex items-center justify-between gap-2">
						<span className="text-sm font-semibold text-tomato-dark">{m.reset_confirm()}</span>
						<Button
							tone="tomato"
							size="sm"
							onClick={async () => {
								const p = await reset.mutateAsync();
								qc.setQueryData(trpc.profile.get.queryKey(), p);
								await qc.invalidateQueries();
								setConfirmReset(false);
							}}
						>
							{m.reset_yes()}
						</Button>
					</div>
				) : (
					<Button tone="paper" size="sm" onClick={() => setConfirmReset(true)}>
						{m.reset_progress()}
					</Button>
				)}
			</div>
		</Modal>
	);
}
