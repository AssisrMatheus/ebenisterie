/**
 * Keyboard play, one listener for the whole app, driven by the DOM:
 *  - 1…9 press the n-th button of the last visible `[data-choices]` group (the newest step on screen);
 *  - Space / Enter press the visible `[data-confirm]` button (Check, Continue…).
 * Keys are matched by physical position too (e.code), so the digit row works on AZERTY and
 * without NumLock. Components that own the keyboard (letter pad, number pad, the identification
 * key) listen in the capture phase and preventDefault what they use; this listener then leaves it.
 * An open `[data-hotkey-scope]` (a modal) confines both to itself.
 */
import { useEffect } from "react";

const TEXT_INPUT = /^(text|search|email|url|tel|password|number)$/;

function isTyping(el: EventTarget | null) {
	if (!(el instanceof HTMLElement)) return false;
	if (el.isContentEditable || el.tagName === "TEXTAREA" || el.tagName === "SELECT") return true;
	return el instanceof HTMLInputElement && TEXT_INPUT.test(el.type);
}

const visible = (el: Element) => el.getClientRects().length > 0;
const enabled = (el: Element) => !el.matches(":disabled, [aria-disabled='true'], [data-disabled]");

function scope(): Document | Element {
	const modals = [...document.querySelectorAll("[data-hotkey-scope]")].filter(visible);
	return modals.at(-1) ?? document;
}

/** 1…9 from the digit row or the numpad, whatever the layout and NumLock; else 0. */
export function digitOf(e: KeyboardEvent) {
	const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code) ?? /^([1-9])$/.exec(e.key);
	return m ? Number(m[1]) : 0;
}

export const isSpace = (e: KeyboardEvent) => e.code === "Space" || e.key === " ";
export const isEnter = (e: KeyboardEvent) => e.key === "Enter" || e.code === "NumpadEnter";

/** True when a key press belongs to the page, not to a shortcut of the browser or OS. */
export function plainKey(e: KeyboardEvent) {
	return !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e.target);
}

/** Focus was last moved with Tab, not by a click or tap. */
let tabbed = false;
const onPointerDown = () => {
	tabbed = false;
};

function onKeyDown(e: KeyboardEvent) {
	if (e.key === "Tab") tabbed = true;
	if (!plainKey(e)) return;
	const root = scope();

	const n = digitOf(e);
	if (n) {
		const group = [...root.querySelectorAll("[data-choices]")].filter(visible).at(-1);
		const btn = group?.querySelectorAll<HTMLElement>("button")[n - 1];
		if (!btn) return;
		e.preventDefault();
		if (!e.repeat && enabled(btn)) btn.click();
		return;
	}

	if (isSpace(e) || isEnter(e)) {
		if (e.shiftKey) return;
		// a control reached with Tab keeps its own Space / Enter (one the mouse left focused does not)
		if (tabbed && document.activeElement !== document.body) return;
		const targets = [...root.querySelectorAll<HTMLElement>("[data-confirm]")].filter(visible);
		if (!targets.length) return;
		// also stops Space from scrolling, or re-pressing the choice the mouse left focused
		e.preventDefault();
		spaceHandled = isSpace(e);
		if (e.repeat) return;
		targets.find(enabled)?.click();
	}
}

/** A button fires on Space *up*; swallow the one whose down we handled. */
let spaceHandled = false;
function onKeyUp(e: KeyboardEvent) {
	if (spaceHandled && isSpace(e)) {
		spaceHandled = false;
		e.preventDefault();
	}
}

export function useHotkeys() {
	useEffect(() => {
		window.addEventListener("keydown", onKeyDown);
		window.addEventListener("keyup", onKeyUp);
		window.addEventListener("pointerdown", onPointerDown);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("keyup", onKeyUp);
			window.removeEventListener("pointerdown", onPointerDown);
		};
	}, []);
}
