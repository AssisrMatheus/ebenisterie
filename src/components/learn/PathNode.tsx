import {
	arrow,
	autoUpdate,
	FloatingArrow,
	FloatingPortal,
	flip,
	offset,
	shift,
	useClick,
	useDismiss,
	useFloating,
	useInteractions,
	useRole,
} from "@floating-ui/react";
import clsx from "clsx";
import { Check, Lock, RotateCcw, Star } from "lucide-react";
import { useRef } from "react";
import { Button } from "#/components/ui";
import { useLocale } from "#/lib/i18n";
import type { Lesson } from "#/lib/learn/types";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";

export const TONE_BG = {
	sky: "bg-sky border-sky-dark",
	sun: "bg-sun border-sun-dark",
	leaf: "bg-leaf border-leaf-dark",
	tomato: "bg-tomato border-tomato-dark",
	grape: "bg-grape border-[#4b3469] text-white",
	teal: "bg-teal border-teal-dark text-white",
	rose: "bg-rose border-rose-dark text-white",
} as const;

/** One lesson node on the path; its card floats in a portal (never covered by other nodes). */
export function PathNode({
	lesson,
	tone,
	offset: dx,
	prog,
	locked,
	current,
	open,
	onOpenChange,
	onStart,
}: {
	lesson: Lesson;
	tone: keyof typeof TONE_BG;
	offset: number;
	prog?: { stars: number };
	locked: boolean;
	current: boolean;
	open: boolean;
	onOpenChange: (o: boolean) => void;
	onStart: () => void;
}) {
	const { t } = useLocale();
	const arrowRef = useRef<SVGSVGElement>(null);
	const { refs, floatingStyles, context } = useFloating({
		open,
		onOpenChange: (o) => {
			if (o) play(locked ? "error_buzz" : "select");
			onOpenChange(o);
		},
		placement: "bottom",
		whileElementsMounted: autoUpdate,
		middleware: [
			offset(14),
			flip({ padding: 12 }),
			shift({ padding: 12 }),
			arrow({ element: arrowRef }),
		],
	});
	const { getReferenceProps, getFloatingProps } = useInteractions([
		useClick(context),
		useDismiss(context),
		useRole(context, { role: "dialog" }),
	]);
	// the "start" bubble over the current node, also floating so nothing covers it
	const bubble = useFloating({
		open: current && !open,
		placement: "top",
		whileElementsMounted: autoUpdate,
		middleware: [offset(10), shift({ padding: 8 })],
	});

	return (
		<div className="relative" style={{ transform: `translateX(${dx}px)` }}>
			<button
				type="button"
				ref={(el) => {
					refs.setReference(el);
					bubble.refs.setReference(el);
				}}
				aria-disabled={locked}
				{...getReferenceProps()}
				className={clsx(
					"relative grid size-20 place-items-center rounded-full border-b-[6px] text-4xl shadow-chunky transition active:translate-y-1 active:border-b-2",
					locked
						? "border-[#cbb898] bg-sawdust grayscale"
						: prog
							? TONE_BG[tone]
							: "border-sun-dark bg-sun",
					current &&
						"animate-float ring-4 ring-sun/60 ring-offset-4 ring-offset-cream",
				)}
				aria-label={t(lesson.title)}
			>
				{locked ? <Lock className="size-8 text-ink-soft" /> : lesson.icon}
				{prog && (
					<span className="absolute -bottom-2 -right-1 grid size-7 place-items-center rounded-full border-2 border-paper bg-leaf text-white">
						<Check className="size-4" />
					</span>
				)}
			</button>
			{prog && (
				<div className="mt-1 flex justify-center">
					{[0, 1, 2].map((i) => (
						<Star
							key={i}
							className={clsx(
								"size-4",
								i < prog.stars ? "fill-sun text-sun-dark" : "text-sawdust",
							)}
						/>
					))}
				</div>
			)}
			<FloatingPortal>
				{open && (
					<div
						ref={refs.setFloating}
						style={floatingStyles}
						{...getFloatingProps()}
						className="z-50 w-64"
					>
						<div className="animate-pop rounded-2xl border-2 border-b-[5px] border-sawdust bg-paper p-3 text-center shadow-xl">
							<FloatingArrow
								ref={arrowRef}
								context={context}
								fill="#fffdf8"
								stroke="#f3e3c7"
								strokeWidth={2}
								width={18}
								height={9}
							/>
							<div className="font-display text-lg font-bold">
								{t(lesson.title)}
							</div>
							{locked ? (
								<div className="mt-1 flex items-center justify-center gap-1.5 text-sm text-ink-soft">
									<Lock className="size-4 shrink-0" /> {m.locked()}
								</div>
							) : (
								<>
									<div className="mb-2 text-xs text-ink-soft">
										{m.steps_n({ n: lesson.steps.length })}
									</div>
									<Button
										tone={prog ? "paper" : tone}
										className="w-full"
										onClick={onStart}
									>
										{prog ? (
											<>
												<RotateCcw className="size-4" /> {m.redo_lesson()}
											</>
										) : (
											m.start_lesson()
										)}
									</Button>
								</>
							)}
						</div>
					</div>
				)}
				{current && !open && (
					<div
						ref={bubble.refs.setFloating}
						style={bubble.floatingStyles}
						className="pointer-events-none z-40 whitespace-nowrap rounded-xl bg-ink px-2 py-1 font-display text-xs font-bold uppercase text-cream"
					>
						{m.start_lesson()}
					</div>
				)}
			</FloatingPortal>
		</div>
	);
}
