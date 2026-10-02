/**
 * Answer keypad for shop math (Brain Age style: big keys, instant). In fraction mode there is a
 * space key and a "/" key, so "5 3/8" can be typed; decimals use the comma (Québec) or the point.
 */
import clsx from "clsx";
import { Delete } from "lucide-react";
import { play } from "#/lib/sfx";

export function NumberPad({
	value,
	onChange,
	mode,
	unit,
	disabled,
}: {
	value: string;
	onChange: (v: string) => void;
	mode: "fraction" | "decimal";
	unit: string;
	disabled?: boolean;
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
			<div className="flex h-14 items-center justify-between rounded-2xl border-2 border-b-4 border-sawdust bg-paper px-4 font-display">
				<span
					className={clsx(
						"text-3xl font-bold tabular-nums",
						!value && "text-ink-soft/40",
					)}
				>
					{value || (mode === "fraction" ? "0 0/0" : "0,0")}
				</span>
				<span className="text-lg font-semibold text-ink-soft">{unit}</span>
			</div>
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
								? "border-sawdust bg-paper"
								: "border-sky-dark bg-sky text-white",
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
						className="flex h-10 flex-1 items-center justify-center rounded-xl border-2 border-b-4 border-sawdust bg-paper font-display font-bold disabled:opacity-40"
					>
						<Delete className="size-5" />
					</button>
					<button
						type="button"
						disabled={disabled}
						onClick={() => press("C")}
						className="h-10 flex-1 rounded-xl border-2 border-b-4 border-sawdust bg-paper font-display font-bold disabled:opacity-40"
					>
						C
					</button>
				</div>
			)}
		</div>
	);
}
