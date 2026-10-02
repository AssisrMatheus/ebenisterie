/**
 * Letter keypad (hidden once disabled: only the typed answer stays) of the spelling question: QWERTY rows (Québec keyboards), a row of French accents,
 * apostrophe, hyphen, space and erase. A physical keyboard types too (Enter stays « Vérifier »).
 */
import clsx from "clsx";
import { Delete } from "lucide-react";
import { useEffect, useRef } from "react";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const ACCENTS = ["é", "è", "ê", "à", "â", "ç", "ô", "î", "û", "œ"];
const MAX = 28;

export function LetterPad({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
	const ref = useRef({ value, onChange, disabled });
	ref.current = { value, onChange, disabled };

	const type = (k: string) => {
		const { value: v, onChange: set, disabled: off } = ref.current;
		if (off) return;
		if (k === "⌫") return set(v.slice(0, -1));
		if (v.length >= MAX) return;
		if (k === " " && (!v || v.endsWith(" "))) return;
		set(v + k);
	};
	const press = (k: string) => {
		if (disabled) return;
		play("wood_tap", { volume: 0.3 });
		type(k);
	};

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (ref.current.disabled || e.metaKey || (e.ctrlKey && !e.altKey)) return;
			const el = e.target as HTMLElement | null;
			if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
			if (e.key === "Backspace") {
				e.preventDefault();
				type("⌫");
				return;
			}
			if (e.key.length !== 1) return;
			const k = e.key === "'" ? "’" : e.key.toLowerCase();
			if (!/^[\p{L}’ -]$/u.test(k)) return;
			e.preventDefault();
			type(k);
		};
		// capture phase: runs before the app's hotkeys, so Space types a space (Enter still checks)
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	}, []);

	const key = (k: string, cls?: string) => (
		<button
			key={k}
			type="button"
			disabled={disabled}
			onClick={() => press(k)}
			className={clsx(
				"h-9 min-w-0 flex-1 rounded-lg border-2 border-b-4 font-display text-lg font-bold transition active:translate-y-0.5 disabled:opacity-40",
				cls ?? "border-alloy bg-sheet",
			)}
		>
			{k}
		</button>
	);

	return (
		<div className="space-y-1.5">
			<div
				className="flex h-12 items-center overflow-hidden rounded-2xl border-2 border-b-4 border-alloy bg-sheet px-4 font-display"
				aria-live="polite"
			>
				<span className={clsx("truncate text-2xl font-bold", !value && "text-graphite/40")}>{value || "…"}</span>
				{!disabled && <span className="ml-0.5 h-7 w-0.5 shrink-0 animate-pulse bg-ink" />}
			</div>
			{!disabled && ROWS.map((row, i) => (
				<div key={row} className={clsx("flex gap-1", i === 1 && "px-[4%]")}>
					{i === 2 && (
						<button
							type="button"
							disabled={disabled}
							onClick={() => press(" ")}
							aria-label={m.term_space()}
							className="h-9 flex-[1.4] rounded-lg border-2 border-b-4 border-alloy bg-sheet font-display text-xs font-semibold text-graphite transition active:translate-y-0.5 disabled:opacity-40"
						>
							␣
						</button>
					)}
					{[...row].map((k) => key(k))}
					{i === 2 && key("’")}
					{i === 2 && key("-")}
					{i === 2 && (
						<button
							type="button"
							disabled={disabled}
							onClick={() => press("⌫")}
							aria-label={m.term_erase()}
							className="flex h-9 flex-[1.4] items-center justify-center rounded-lg border-2 border-b-4 border-ink-edge bg-ink text-sheet transition active:translate-y-0.5 disabled:opacity-40"
						>
							<Delete className="size-5" />
						</button>
					)}
				</div>
			))}
			{!disabled && <div className="flex gap-1">{ACCENTS.map((k) => key(k, "border-ink-edge bg-ink text-white"))}</div>}
		</div>
	);
}
