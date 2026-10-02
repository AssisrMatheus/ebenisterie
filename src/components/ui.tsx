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

export type Tone = "crayon" | "ink" | "sheet" | "alloy";

/** Old tone names still passed around by module tables; all fold into the four materials. */
export type LegacyTone = Tone | "sky" | "sun" | "leaf" | "tomato" | "grape" | "teal" | "rose" | "paper";
export function toTone(t: LegacyTone): Tone {
	if (t === "leaf" || t === "sun") return "crayon";
	if (t === "paper") return "sheet";
	if (t === "crayon" || t === "sheet" || t === "alloy") return t;
	return "ink";
}

const toneClasses: Record<Tone, string> = {
	crayon: "bg-crayon text-ink border-crayon-deep",
	ink: "bg-ink text-sheet border-ink-edge",
	sheet: "bg-sheet text-ink border-alloy",
	alloy: "bg-alloy text-ink border-graphite",
};

export function Button({
	tone = "ink",
	size = "md",
	className,
	sound = "click",
	onClick,
	...props
}: ComponentProps<typeof BaseButton> & {
	tone?: LegacyTone;
	size?: "sm" | "md" | "lg";
	sound?: Parameters<typeof play>[0] | null;
}) {
	const tn = toTone(tone);
	return (
		<BaseButton
			{...props}
			onClick={(e) => {
				if (sound) play(sound);
				onClick?.(e);
			}}
			className={clsx(
				"inline-flex select-none items-center justify-center gap-2 rounded-lg border-2 border-b-[5px] font-display font-bold tracking-[-0.01em] transition-[transform,border-width] duration-75 active:translate-y-[3px] active:border-b-2 disabled:border-alloy disabled:bg-alloy/70 disabled:text-graphite disabled:[text-shadow:none] disabled:active:translate-y-0 disabled:active:border-b-[5px] data-disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-crayon",
				toneClasses[tn],
				tn === "sheet" && "border-b-graphite/60 hover:border-graphite/60",
				tn === "ink" && "[text-shadow:0_-1px_0_rgb(0_0_0/0.5)]",
				size === "sm" && "h-9 px-3 text-sm",
				size === "md" && "h-12 px-5 text-base",
				size === "lg" && "h-14 px-7 text-lg",
				className as string,
			)}
		/>
	);
}

/** A sheet on a small pile; tone turns it into a plate of that material. */
export function Card({ className, children, tone }: { className?: string; children: ReactNode; tone?: LegacyTone }) {
	return (
		<div
			className={clsx(
				"rounded-xl p-4",
				tone ? clsx("border-2 border-b-[5px]", toneClasses[toTone(tone)]) : "sheet",
				className,
			)}
		>
			{children}
		</div>
	);
}

export function Pill({ children, tone = "sheet", className }: { children: ReactNode; tone?: LegacyTone; className?: string }) {
	return (
		<span
			className={clsx(
				"inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-display text-sm font-bold",
				toneClasses[toTone(tone)],
				className,
			)}
		>
			{children}
		</span>
	);
}

/** Progress as a steel rule: graduations on an alloy bar, crayon fills it in. */
export function Meter({ value, tone = "crayon", label }: { value: number; tone?: LegacyTone; label?: string }) {
	const tn = toTone(tone);
	return (
		<Progress.Root value={Math.round(value * 100)} className="w-full" aria-label={label}>
			<Progress.Track className="relative h-3.5 w-full overflow-hidden rounded-[3px] bg-alloy/70 shadow-[inset_0_1px_0_rgb(0_0_0/0.12)]">
				<Progress.Indicator
					className={clsx(
						"block h-full transition-all duration-500",
						tn === "crayon" ? "bg-crayon" : tn === "sheet" ? "bg-sheet" : "bg-ink",
					)}
				/>
				<span aria-hidden className="rule-ticks pointer-events-none absolute inset-0 opacity-60 mix-blend-multiply" />
			</Progress.Track>
		</Progress.Root>
	);
}

export type MarkKind = "right" | "near" | "wrong";

/** Grade tone to the grader's mark. */
export function markOf(tone: LegacyTone): MarkKind {
	const tn = toTone(tone);
	return tn === "crayon" ? "right" : tn === "alloy" ? "near" : "wrong";
}

const draw = { pathLength: 1, strokeDasharray: "1", strokeDashoffset: "1" } as const;

/**
 * The grader's mark, drawn on like a crayon stroke: a circle round a right
 * answer, a triangle on a near miss, a cross on a wrong one.
 */
export function CrayonMark({ kind, className }: { kind: MarkKind; className?: string }) {
	return (
		<svg viewBox="0 0 64 64" aria-hidden="true" className={clsx("overflow-visible", className)}>
			<g fill="none" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round">
				{kind === "right" && (
					<path
						d="M45 9C33 3 13 8 8 26c-4 15 6 30 22 31 17 1 28-12 26-27-1-9-7-17-17-20"
						stroke="var(--color-crayon)"
						{...draw}
						className="animate-draw"
					/>
				)}
				{kind === "near" && (
					<path d="M32 8 57 54H8L33 9" stroke="var(--color-crayon)" {...draw} className="animate-draw" />
				)}
				{kind === "wrong" && (
					<>
						<path d="M12 12 52 52" stroke="var(--color-ink)" {...draw} className="animate-draw" />
						<path d="M52 12 12 52" stroke="var(--color-ink)" {...draw} className="animate-draw [animation-delay:160ms]" />
					</>
				)}
			</g>
		</svg>
	);
}

/** The marked-up answer sheet shown after Check. */
export function Verdict({
	kind,
	title,
	aside,
	children,
	action,
	onAction,
}: {
	kind: MarkKind;
	title: ReactNode;
	aside?: ReactNode;
	children?: ReactNode;
	action: ReactNode;
	onAction: () => void;
}) {
	return (
		<output
			className={clsx(
				"relative block animate-pop space-y-3 rounded-xl border-2 p-4 pr-16",
				kind === "wrong" ? "border-ink bg-ink/[0.04]" : "border-crayon bg-crayon/[0.08]",
			)}
		>
			<CrayonMark kind={kind} className="pointer-events-none absolute -top-5 -right-3 size-20 drop-shadow-[0_1px_0_rgb(255_255_255/0.6)]" />
			<div className="flex items-baseline justify-between gap-3">
				<div className="font-display text-3xl font-extrabold leading-none tracking-tight">{title}</div>
				{aside && <div className="text-right font-display text-base font-bold tabular-nums">{aside}</div>}
			</div>
			{children && <div className="text-lg leading-snug text-ink">{children}</div>}
			<div className="-mr-12">
				<Button tone={kind === "wrong" ? "ink" : "crayon"} size="lg" className="w-full" onClick={onAction} sound={null} data-confirm>
					{action}
				</Button>
			</div>
		</output>
	);
}

/** The key that presses a choice (1…9), shown only where there is a fine pointer, so likely a keyboard. */
export function KeyHint({ n, className }: { n: number; className?: string }) {
	return (
		<kbd
			aria-hidden
			className={clsx(
				"pointer-events-none absolute top-1 right-1.5 hidden min-w-4 rounded-sm border-[1.5px] border-b-2 border-alloy bg-sheet px-0.5 text-center font-display text-[0.6875rem] font-bold leading-3.5 text-graphite tabular-nums pointer-fine:block",
				className,
			)}
		>
			{n}
		</kbd>
	);
}

/** A row of grader's marks, one per answer: the in-app version of the share grid. */
export function MarkRow({ kinds, className }: { kinds: MarkKind[]; className?: string }) {
	return (
		<div className={clsx("flex flex-wrap justify-center gap-1.5", className)}>
			{kinds.map((k, i) => (
				<span key={i} className="grid size-10 place-items-center rounded-md border-[1.5px] border-alloy bg-sheet p-1.5" style={{ animationDelay: `${i * 90}ms` }}>
					<CrayonMark kind={k} className="size-full [&_path]:[animation-delay:inherit]" />
				</span>
			))}
		</div>
	);
}

/** Up to three stars, as crayon-filled plates. */
export function Stars({ n, className }: { n: number; className?: string }) {
	return (
		<div role="img" aria-label={`${n}/3`} className={clsx("flex justify-center gap-2", className)}>
			{[0, 1, 2].map((i) => (
				<svg key={i} viewBox="0 0 24 24" aria-hidden="true" className={clsx("size-12", i < n && "animate-pop")} style={{ animationDelay: `${i * 160}ms`, animationFillMode: "backwards" }}>
					<path
						d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
						strokeLinejoin="round"
						strokeWidth="1.6"
						className={i < n ? "fill-crayon stroke-ink" : "fill-alloy/50 stroke-alloy"}
					/>
				</svg>
			))}
		</div>
	);
}

/**
 * Sheet edges peeking out behind the panel, one per item still to come
 * (capped): the deck gets thinner as you go.
 */
export function PileEdges({ left }: { left: number }) {
	const n = Math.max(0, Math.min(4, left));
	return (
		<>
			{Array.from({ length: n }, (_, i) => (
				<span
					key={i}
					aria-hidden
					className="pointer-events-none absolute rounded-xl border-[1.5px] border-alloy bg-sheet max-lg:inset-x-(--in) max-lg:-top-(--off) max-lg:h-8 lg:inset-y-(--in) lg:-left-(--off) lg:w-8"
					style={{ "--in": `${(i + 1) * 10}px`, "--off": `${(i + 1) * 5}px`, zIndex: -1 - i } as React.CSSProperties}
				/>
			))}
		</>
	);
}

export function Modal({
	open,
	onOpenChange,
	title,
	children,
	footer,
	tone = "sheet",
}: {
	open: boolean;
	onOpenChange: (o: boolean) => void;
	title: ReactNode;
	children: ReactNode;
	footer?: ReactNode;
	tone?: LegacyTone;
}) {
	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Backdrop className="fixed inset-0 z-40 bg-ink/45 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
				<Dialog.Popup
					data-hotkey-scope
					className={clsx(
						"fixed bottom-0 left-1/2 z-50 max-h-[85dvh] w-full max-w-lg -translate-x-1/2 overflow-y-auto rounded-t-xl p-5 pb-safe transition-all duration-300 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-xl",
						"data-ending-style:translate-y-8 data-ending-style:opacity-0 data-starting-style:translate-y-8 data-starting-style:opacity-0",
						toTone(tone) === "sheet" ? "sheet" : clsx("border-2", toneClasses[toTone(tone)]),
					)}
				>
					<Dialog.Title className="mb-3 font-display text-3xl font-extrabold tracking-tight">{title}</Dialog.Title>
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
				className="cursor-help rounded-sm px-0.5 font-semibold text-ink underline decoration-crayon decoration-2 underline-offset-[5px]"
			>
				{children}
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Positioner sideOffset={8} className="z-50">
					<Popover.Popup className="sheet max-w-72 rounded-lg p-3 text-sm text-ink transition data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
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
			className={clsx("flex gap-1 rounded-lg bg-alloy/60 p-1 shadow-[inset_0_1px_0_rgb(0_0_0/0.1)]", className)}
		>
			{options.map((o) => (
				<Toggle
					key={o.value}
					value={o.value}
					className={clsx(
						"flex-1 select-none rounded-md px-2.5 py-1.5 font-display text-sm font-bold text-graphite transition",
						"data-pressed:bg-ink data-pressed:text-sheet data-pressed:shadow-chunky",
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
	gradient = "from-alloy via-graphite/40 to-crayon",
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
						className="size-8 rounded-md border-[3px] border-ink bg-sheet shadow-chunky outline-none after:absolute after:inset-x-[11px] after:inset-y-1 after:bg-crayon focus-visible:outline-3 focus-visible:outline-crayon"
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
				className="relative flex h-8 w-14 rounded-md bg-alloy p-1 shadow-[inset_0_1px_0_rgb(0_0_0/0.12)] transition data-checked:bg-crayon"
			>
				<Switch.Thumb className="size-6 rounded-[4px] bg-ink shadow-chunky-sm transition data-checked:translate-x-6" />
			</Switch.Root>
		</label>
	);
}
