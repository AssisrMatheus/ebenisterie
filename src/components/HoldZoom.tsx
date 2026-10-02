import clsx from "clsx";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { play } from "#/lib/sfx";

const HOLD_MS = 380;
const MOVE_TOLERANCE = 10;

/**
 * Press and hold to "peek": the content opens large in a lightbox while held and closes on
 * release — without triggering the tap/click underneath (answer tiles stay selectable by a
 * normal tap). Works with touch and mouse.
 */
export function HoldZoom({
	children,
	zoom,
	className,
	label,
}: {
	children: ReactNode;
	/** what to show enlarged (defaults to the same children) */
	zoom?: ReactNode;
	className?: string;
	/** optional caption in the lightbox */
	label?: ReactNode;
}) {
	const [open, setOpen] = useState(false);
	const timer = useRef<number | null>(null);
	const start = useRef<{ x: number; y: number } | null>(null);
	const suppressClick = useRef(false);

	const cancel = useCallback(() => {
		if (timer.current) window.clearTimeout(timer.current);
		timer.current = null;
		start.current = null;
	}, []);

	// the pointer is released over the lightbox (a portal), so listen on the window
	useEffect(() => {
		if (!open) return;
		const close = () => {
			setOpen(false);
			suppressClick.current = true;
			// swallow the click that follows the release
			window.setTimeout(() => {
				suppressClick.current = false;
			}, 350);
		};
		window.addEventListener("pointerup", close);
		window.addEventListener("pointercancel", close);
		return () => {
			window.removeEventListener("pointerup", close);
			window.removeEventListener("pointercancel", close);
		};
	}, [open]);

	useEffect(() => cancel, [cancel]);

	return (
		<>
			<div
				className={clsx("select-none [-webkit-touch-callout:none]", className)}
				onPointerDown={(e) => {
					start.current = { x: e.clientX, y: e.clientY };
					timer.current = window.setTimeout(() => {
						timer.current = null;
						play("pop", { volume: 0.5 });
						if ("vibrate" in navigator) navigator.vibrate?.(12);
						setOpen(true);
					}, HOLD_MS);
				}}
				onPointerMove={(e) => {
					if (!start.current) return;
					if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > MOVE_TOLERANCE) cancel();
				}}
				onPointerUp={cancel}
				onPointerLeave={cancel}
				onContextMenu={(e) => e.preventDefault()}
				onClickCapture={(e) => {
					if (suppressClick.current) {
						e.preventDefault();
						e.stopPropagation();
						suppressClick.current = false;
					}
				}}
			>
				{children}
			</div>
			{open &&
				createPortal(
					<div className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-2 bg-ink/70 p-3 backdrop-blur-sm">
						<div className="flex max-h-[86dvh] w-[min(96vw,1000px)] animate-pop items-center justify-center overflow-hidden rounded-3xl border-2 border-b-[6px] border-sawdust bg-paper p-3 shadow-2xl [&_svg]:max-h-[80dvh]">
							{zoom ?? children}
						</div>
						{label && <div className="rounded-full bg-paper px-3 py-1 font-display text-sm font-semibold">{label}</div>}
					</div>,
					document.body,
				)}
		</>
	);
}
