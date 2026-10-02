// avoid-ai-design-ignore-file: I2 — 🔥 streak and 🪵 shavings are the game's own currencies
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import clsx from "clsx";
import { BookOpen, Dices, Download, Home, Ruler, Settings } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { unlockAll } from "#/lib/devFlags";
import { useHotkeys } from "#/lib/hotkeys";
import { useTRPC } from "#/integrations/trpc/react";
import { localeLabels, useLocale } from "#/lib/i18n";
import { levelOf } from "#/lib/level";
import { promptInstall, useInstallMode } from "#/lib/pwa";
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
	useHotkeys();
	const trpc = useTRPC();
	const profile = useQuery(trpc.profile.get.queryOptions());
	const path = useRouterState({ select: (s) => s.location.pathname });
	const inGame = path.startsWith("/play") || path.startsWith("/lesson") || path.startsWith("/sandbox/play");
	const [settings, setSettings] = useState(false);

	// testing flags from the URL (?unlock=1 / ?unlock=0), remembered across pages
	useEffect(() => {
		unlockAll();
	}, []);
	useEffect(() => {
		if (profile.data) setSoundEnabled(profile.data.soundOn);
	}, [profile.data]);

	if (inGame) return <div className="min-h-dvh bg-ground">{children}</div>;

	const p = profile.data;
	const lvl = levelOf(p?.xp ?? 0);

	return (
		<div className="min-h-dvh bg-workshop pb-24 md:pb-10">
			<header className="pt-safe sticky top-0 z-30 bg-ground">
				<div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
					<Link to="/" className="plaque mr-auto flex h-10 items-center" onClick={() => play("click")}>
						<span className="font-display text-lg font-extrabold tracking-[-0.03em]">Ébéniste</span>
					</Link>
					<nav className="hidden gap-1 md:flex">
						<NavLink to="/" icon={<Home className="size-4" />} label={m.nav_home()} active={path === "/"} />
						<NavLink to="/sandbox" icon={<Dices className="size-4" />} label={m.nav_sandbox()} active={path.startsWith("/sandbox")} />
						<NavLink to="/codex" icon={<BookOpen className="size-4" />} label={m.nav_codex()} active={path.startsWith("/codex")} />
						<NavLink to="/stats" icon={<Ruler className="size-4" />} label={m.nav_stats()} active={path.startsWith("/stats")} />
					</nav>
					<dl className="flex items-baseline gap-3 font-display text-lg font-extrabold tabular-nums">
						<div className="flex items-baseline gap-1" title={m.streak()}>
							<dt className="text-base">🔥</dt>
							<dd className={clsx((p?.streak ?? 0) > 0 && "text-crayon-deep")}>{p?.streak ?? 0}</dd>
						</div>
						<div className="flex items-baseline gap-1" title={m.shavings()}>
							<dt className="text-base">🪵</dt>
							<dd>{p?.shavings ?? 0}</dd>
						</div>
						<div className="hidden items-baseline gap-1 sm:flex" title="XP">
							<dt className="font-sans text-sm font-semibold text-graphite">Nv</dt>
							<dd>{lvl.level}</dd>
						</div>
					</dl>
					<button
						type="button"
						aria-label={m.settings()}
						onClick={() => {
							play("click");
							setSettings(true);
						}}
						className="grid size-10 place-items-center rounded-lg border-2 border-b-4 border-alloy border-b-graphite/60 bg-sheet transition active:translate-y-0.5 active:border-b-2"
					>
						<Settings className="size-5" />
					</button>
				</div>
				<div aria-hidden className="rule-ticks h-[9px] border-t-[1.5px] border-graphite/70" />
			</header>
			<main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
			{/* mobile tab bar */}
			<nav className="pb-safe fixed inset-x-0 bottom-0 z-30 flex border-t-[1.5px] border-graphite/70 bg-sheet md:hidden">
				<TabLink to="/" icon={<Home className="size-6" />} label={m.nav_home()} active={path === "/"} />
				<TabLink to="/sandbox" icon={<Dices className="size-6" />} label={m.nav_sandbox()} active={path.startsWith("/sandbox")} />
				<TabLink to="/codex" icon={<BookOpen className="size-6" />} label={m.nav_codex()} active={path.startsWith("/codex")} />
				<TabLink to="/stats" icon={<Ruler className="size-6" />} label={m.nav_stats()} active={path.startsWith("/stats")} />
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
				"flex items-center gap-1.5 rounded-md px-3 py-1.5 font-display text-sm font-bold",
				active ? "bg-ink text-sheet shadow-chunky" : "text-graphite hover:bg-alloy/60 hover:text-ink",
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
				"relative flex flex-1 flex-col items-center gap-0.5 py-2 font-display text-xs font-bold",
				active ? "text-ink after:absolute after:inset-x-6 after:top-0 after:h-1 after:rounded-b-sm after:bg-crayon" : "text-graphite",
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
	const install = useInstallMode();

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
				<Button tone="ink" onClick={() => onOpenChange(false)}>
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
								"rounded-lg border-2 border-b-4 px-2 py-2 font-display text-sm font-bold",
								l === locale ? "border-crayon bg-crayon/10 text-ink" : "border-alloy bg-sheet",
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
					className="h-11 w-full rounded-2xl border-2 border-alloy bg-ground px-3 font-semibold outline-none focus:border-crayon"
				/>
			</label>
			{install && (
				<div className="flex items-center justify-between gap-4">
					<div>
						<div className="font-semibold">{m.install_app()}</div>
						<div className="text-sm text-graphite">{install === "ios" ? m.install_ios() : m.install_app_hint()}</div>
					</div>
					{install === "prompt" && (
						<Button tone="sheet" size="sm" onClick={() => void promptInstall()}>
							<Download className="size-4" />
							{m.install_button()}
						</Button>
					)}
				</div>
			)}
			<div className="border-t-2 border-alloy pt-3">
				{confirmReset ? (
					<div className="flex items-center justify-between gap-2">
						<span className="text-sm font-semibold text-ink">{m.reset_confirm()}</span>
						<Button
							tone="ink"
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
					<Button tone="sheet" size="sm" onClick={() => setConfirmReset(true)}>
						{m.reset_progress()}
					</Button>
				)}
			</div>
		</Modal>
	);
}
