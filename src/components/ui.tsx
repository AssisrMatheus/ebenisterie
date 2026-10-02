import { Button as BaseButton } from "@base-ui/react/button";
import { Dialog } from "@base-ui/react/dialog";
import { Popover } from "@base-ui/react/popover";
import { Progress } from "@base-ui/react/progress";
import { Slider } from "@base-ui/react/slider";
import { Switch } from "@base-ui/react/switch";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import clsx from "clsx";
import type { ComponentProps, ReactNode } from "react";
import { play } from "#/lib/sfx";

export type Tone = "tomato" | "sun" | "leaf" | "sky" | "grape" | "teal" | "rose" | "paper" | "ink";

const toneClasses: Record<Tone, string> = {
	tomato: "bg-tomato text-white border-tomato-dark",
	sun: "bg-sun text-ink border-sun-dark",
	leaf: "bg-leaf text-white border-leaf-dark",
	sky: "bg-sky text-white border-sky-dark",
	grape: "bg-grape text-white border-[#4b3469]",
	teal: "bg-teal text-white border-teal-dark",
	rose: "bg-rose text-white border-rose-dark",
	paper: "bg-paper text-ink border-sawdust",
	ink: "bg-ink text-cream border-black",
};

export function Button({
	tone = "sky",
	size = "md",
	className,
	sound = "click",
	onClick,
	...props
}: ComponentProps<typeof BaseButton> & {
	tone?: Tone;
	size?: "sm" | "md" | "lg";
	sound?: Parameters<typeof play>[0] | null;
}) {
	return (
		<BaseButton
			{...props}
			onClick={(e) => {
				if (sound) play(sound);
				onClick?.(e);
			}}
			className={clsx(
				"inline-flex select-none items-center justify-center gap-2 rounded-2xl border-b-4 font-display font-semibold tracking-wide transition active:translate-y-[2px] active:border-b-2 disabled:opacity-45 disabled:active:translate-y-0 data-disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky",
				toneClasses[tone],
				size === "sm" && "h-9 px-3 text-sm",
				size === "md" && "h-12 px-5 text-base",
				size === "lg" && "h-14 px-7 text-lg",
				className as string,
			)}
		/>
	);
}

export function Card({ className, children, tone }: { className?: string; children: ReactNode; tone?: Tone }) {
	return (
		<div
			className={clsx(
				"rounded-3xl border-2 border-b-[6px] p-4",
				tone ? toneClasses[tone] : "border-sawdust bg-paper",
				className,
			)}
		>
			{children}
		</div>
	);
}

export function Pill({ children, tone = "paper", className }: { children: ReactNode; tone?: Tone; className?: string }) {
	return (
		<span
			className={clsx(
				"inline-flex items-center gap-1 rounded-full border-b-2 px-2.5 py-0.5 font-display text-sm font-semibold",
				toneClasses[tone],
				className,
			)}
		>
			{children}
		</span>
	);
}

export function Meter({ value, tone = "leaf", label }: { value: number; tone?: Tone; label?: string }) {
	return (
		<Progress.Root value={Math.round(value * 100)} className="w-full" aria-label={label}>
			<Progress.Track className="h-3.5 w-full overflow-hidden rounded-full bg-sawdust">
				<Progress.Indicator
					className={clsx("block h-full rounded-full transition-all duration-500", toneClasses[tone].split(" ")[0])}
				/>
			</Progress.Track>
		</Progress.Root>
	);
}

export function Modal({
	open,
	onOpenChange,
	title,
	children,
	footer,
	tone = "paper",
}: {
	open: boolean;
	onOpenChange: (o: boolean) => void;
	title: ReactNode;
	children: ReactNode;
	footer?: ReactNode;
	tone?: Tone;
}) {
	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Backdrop className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
				<Dialog.Popup
					className={clsx(
						"fixed bottom-0 left-1/2 z-50 max-h-[85dvh] w-full max-w-lg -translate-x-1/2 overflow-y-auto rounded-t-3xl border-2 border-b-0 p-5 pb-safe shadow-2xl transition-all duration-300 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:border-b-[6px]",
						"data-ending-style:translate-y-8 data-ending-style:opacity-0 data-starting-style:translate-y-8 data-starting-style:opacity-0",
						toneClasses[tone],
					)}
				>
					<Dialog.Title className="mb-2 font-display text-2xl font-bold">{title}</Dialog.Title>
					<div className="space-y-3">{children}</div>
					{footer && <div className="mt-5 flex flex-wrap justify-end gap-2">{footer}</div>}
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}

/** Tap-friendly glossary term: underlined word, definition in a popover. */
export function Term({ children, definition }: { children: ReactNode; definition: ReactNode }) {
	return (
		<Popover.Root>
			<Popover.Trigger
				openOnHover
				className="cursor-help rounded px-0.5 font-semibold text-sky-dark underline decoration-sun decoration-wavy decoration-2 underline-offset-4"
			>
				{children}
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Positioner sideOffset={8} className="z-50">
					<Popover.Popup className="max-w-72 rounded-2xl border-2 border-b-4 border-sawdust bg-paper p-3 text-sm text-ink shadow-xl transition data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
						{definition}
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}

export function Segmented<T extends string>({
	value,
	onChange,
	options,
	className,
}: {
	value: T;
	onChange: (v: T) => void;
	options: { value: T; label: ReactNode; tone?: Tone }[];
	className?: string;
}) {
	return (
		<ToggleGroup
			value={[value]}
			onValueChange={(v) => {
				const next = v[0] as T | undefined;
				if (next) {
					play("toggle", { volume: 0.7 });
					onChange(next);
				}
			}}
			className={clsx("flex gap-1 rounded-2xl bg-sawdust/70 p-1", className)}
		>
			{options.map((o) => (
				<Toggle
					key={o.value}
					value={o.value}
					className={clsx(
						"flex-1 select-none rounded-xl px-2.5 py-1.5 font-display text-sm font-semibold text-ink-soft transition",
						"data-pressed:bg-paper data-pressed:text-ink data-pressed:shadow-chunky-sm",
					)}
				>
					{o.label}
				</Toggle>
			))}
		</ToggleGroup>
	);
}

export function AngleSlider({
	value,
	onChange,
	disabled,
	label,
	min = 0,
	max = 90,
	step = 1,
	gradient = "from-tomato via-sun to-leaf",
}: {
	value: number;
	onChange: (v: number) => void;
	disabled?: boolean;
	label: string;
	min?: number;
	max?: number;
	step?: number;
	/** Tailwind gradient stops of the track */
	gradient?: string;
}) {
	return (
		<Slider.Root
			value={value}
			onValueChange={(v) => onChange(v as number)}
			min={min}
			max={max}
			step={step}
			disabled={disabled}
			className="w-full"
		>
			<Slider.Control className="flex h-10 w-full touch-none items-center py-3">
				<Slider.Track className={`relative h-3 w-full rounded-full bg-gradient-to-r ${gradient}`}>
					<Slider.Indicator className="rounded-full bg-transparent" />
					<Slider.Thumb
						aria-label={label}
						className="size-8 rounded-full border-4 border-ink bg-paper shadow-chunky outline-none focus-visible:outline-3 focus-visible:outline-sky"
					/>
				</Slider.Track>
			</Slider.Control>
		</Slider.Root>
	);
}

export function SwitchRow({
	checked,
	onChange,
	label,
}: {
	checked: boolean;
	onChange: (v: boolean) => void;
	label: ReactNode;
}) {
	return (
		<label className="flex items-center justify-between gap-4 py-2">
			<span className="font-semibold">{label}</span>
			<Switch.Root
				checked={checked}
				onCheckedChange={(v) => {
					play("toggle");
					onChange(v);
				}}
				className="relative flex h-8 w-14 rounded-full bg-sawdust p-1 transition data-checked:bg-leaf"
			>
				<Switch.Thumb className="size-6 rounded-full bg-paper shadow-chunky-sm transition data-checked:translate-x-6" />
			</Switch.Root>
		</label>
	);
}
