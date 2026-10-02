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
import { Lock, RotateCcw } from "lucide-react";
import { useRef } from "react";
import { Button, CrayonMark, Stars } from "#/components/ui";
import { useLocale } from "#/lib/i18n";
import type { Lesson } from "#/lib/learn/types";
import { play } from "#/lib/sfx";
import { m } from "#/paraglide/messages";

/** One lesson node on the path; its card floats in a portal (never covered by other nodes). */
export function PathNode({
	lesson,
	offset: dx,
	prog,
	locked,
	current,
	open,
	onOpenChange,
	onStart,
}: {
	lesson: Lesson;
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
					"relative grid size-20 place-items-center rounded-full border-2 border-b-[7px] text-4xl transition active:translate-y-1 active:border-b-[3px]",
					locked
						? "border-alloy border-b-graphite/50 bg-ground [&>*]:opacity-70"
						: prog
							? "border-ink-edge bg-ink"
							: "border-crayon-deep bg-crayon",
					current && "animate-float outline-[3px] outline-offset-[6px] outline-ink outline-dashed",
				)}
				aria-label={t(lesson.title)}
			>
				{locked ? <Lock className="size-7 text-graphite" /> : lesson.icon}
				{prog && <CrayonMark kind="right" className="pointer-events-none absolute -inset-2 size-[calc(100%+1rem)]" />}
			</button>
			{prog && <Stars n={prog.stars} className="mt-1.5 gap-0.5 [&>svg]:size-5" />}
			<FloatingPortal>
				{open && (
					<div
						ref={refs.setFloating}
						style={floatingStyles}
						{...getFloatingProps()}
						className="z-50 w-64"
					>
						<div className="sheet animate-pop rounded-xl p-4 text-center">
							<FloatingArrow
								ref={arrowRef}
								context={context}
								fill="#fafbf9"
								stroke="#c3c9cb"
								strokeWidth={1.5}
								width={18}
								height={9}
							/>
							<div className="font-display text-xl font-extrabold leading-tight tracking-tight">
								{t(lesson.title)}
							</div>
							{locked ? (
								<div className="mt-1 flex items-center justify-center gap-1.5 text-sm text-graphite">
									<Lock className="size-4 shrink-0" /> {m.locked()}
								</div>
							) : (
								<>
									<div className="mb-3 text-base text-graphite">
										{m.steps_n({ n: lesson.steps.length })}
									</div>
									<Button
										tone={prog ? "sheet" : "crayon"}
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
						className="plaque pointer-events-none z-40 whitespace-nowrap py-1 font-display text-sm font-bold"
					>
						{m.start_lesson()}
					</div>
				)}
			</FloatingPortal>
		</div>
	);
}
