/**
 * Answer keypad for shop math (Brain Age style: big keys, instant). In fraction mode there is a
 * space key and a "/" key, so "5 3/8" can be typed; decimals use the comma (Québec) or the point.
 */
import clsx from "clsx";
import { Delete } from "lucide-react";
import { useEffect, useRef } from "react";
import { isSpace, plainKey } from "#/lib/hotkeys";
import { play } from "#/lib/sfx";

export function NumberPad({
	value,
	onChange,
	mode,
	unit,
	disabled,
	bare,
}: {
	value: string;
	onChange: (v: string) => void;
	mode: "fraction" | "decimal";
	unit: string;
	disabled?: boolean;
	/** keys only: the caller shows the value */
	bare?: boolean;
}) {
	const press = (k: string) => {
		if (disabled) return;
		play("wood_tap", { volume: 0.35 });
		if (k === "⌫") return onChange(value.slice(0, -1));
		if (k === "C") return onChange("");
		if (value.length >= 14) return;
		if (k === "␣") {
			if (!value || value.endsWith(" ") || value.includes("/")) return;
			return onChange(`${value} `);
		}
		if (k === "/" && (value.includes("/") || !/\d$/.test(value))) return;
		if (k === "," && (value.includes(",") || !/\d$/.test(value))) return;
		onChange(value + k);
	};
	const pressRef = useRef(press);
	pressRef.current = press;

	// a physical keyboard types too: digits (row or numpad), "." or ",", "/" and Space for fractions,
	// Backspace, Delete / Escape to clear. Capture phase: ahead of the app's 1…9 / Space hotkeys.
	useEffect(() => {
		if (disabled) return;
		const onKey = (e: KeyboardEvent) => {
			if (!plainKey(e)) return;
			const digit = /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1] ?? (/^\d$/.test(e.key) ? e.key : null);
			const k =
				digit ??
				(e.key === "Backspace"
					? "⌫"
					: e.key === "Delete" || e.key === "Escape"
						? "C"
						: mode === "fraction"
							? e.key === "/" || e.code === "NumpadDivide"
								? "/"
								: isSpace(e)
									? "␣"
									: null
							: e.key === "," || e.key === "." || e.code === "NumpadDecimal"
								? ","
								: null);
			if (!k) return;
			e.preventDefault();
			pressRef.current(k);
		};
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	}, [disabled, mode]);
	const keys = [
		"7",
		"8",
		"9",
		"4",
		"5",
		"6",
		"1",
		"2",
		"3",
		mode === "fraction" ? "␣" : ",",
		"0",
		mode === "fraction" ? "/" : "⌫",
	];
	return (
		<div className="space-y-2">
			{!bare && (
			<div className="flex h-14 items-center justify-between rounded-2xl border-2 border-b-4 border-alloy bg-sheet px-4 font-display">
				<span
					className={clsx(
						"text-3xl font-bold tabular-nums",
						!value && "text-graphite/40",
					)}
				>
					{value || (mode === "fraction" ? "0 0/0" : "0,0")}
				</span>
				<span className="text-lg font-semibold text-graphite">{unit}</span>
			</div>
			)}
			<div className="grid grid-cols-3 gap-1.5">
				{keys.map((k) => (
					<button
						key={k}
						type="button"
						disabled={disabled}
						onClick={() => press(k)}
						className={clsx(
							"h-11 rounded-xl border-2 border-b-4 font-display text-xl font-bold transition active:translate-y-0.5 disabled:opacity-40",
							/\d/.test(k)
								? "border-alloy bg-sheet"
								: "border-ink-edge bg-ink text-sheet",
						)}
					>
						{k === "⌫" ? (
							<Delete className="mx-auto size-5" />
						) : k === "␣" ? (
							"␣"
						) : (
							k
						)}
					</button>
				))}
			</div>
			{mode === "fraction" && (
				<div className="flex gap-1.5">
					<button
						type="button"
						disabled={disabled}
						onClick={() => press("⌫")}
						className="flex h-10 flex-1 items-center justify-center rounded-xl border-2 border-b-4 border-alloy bg-sheet font-display font-bold disabled:opacity-40"
					>
						<Delete className="size-5" />
					</button>
					<button
						type="button"
						disabled={disabled}
						onClick={() => press("C")}
						className="h-10 flex-1 rounded-xl border-2 border-b-4 border-alloy bg-sheet font-display font-bold disabled:opacity-40"
					>
						C
					</button>
				</div>
			)}
		</div>
	);
}
