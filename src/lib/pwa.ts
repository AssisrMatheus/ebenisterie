import { useSyncExternalStore } from "react";

/** Chromium's install prompt event (not in lib.dom). */
interface BeforeInstallPromptEvent extends Event {
	prompt(): Promise<void>;
	userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const emit = () => {
	for (const l of listeners) l();
};

function isStandalone() {
	return (
		window.matchMedia("(display-mode: standalone)").matches ||
		(navigator as Navigator & { standalone?: boolean }).standalone === true
	);
}

function isIos() {
	return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

// Listen at import time: Chromium fires beforeinstallprompt early, possibly before React mounts.
if (typeof window !== "undefined") {
	window.addEventListener("beforeinstallprompt", (e) => {
		e.preventDefault();
		deferred = e as BeforeInstallPromptEvent;
		emit();
	});
	window.addEventListener("appinstalled", () => {
		deferred = null;
		installed = true;
		emit();
	});
}

/** Registers /sw.js (production builds only) and asks it to cache the rest of the app in the background. */
export function registerServiceWorker() {
	if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
	navigator.serviceWorker
		.register("/sw.js")
		.then(() => navigator.serviceWorker.ready)
		.then((reg) => reg.active?.postMessage("warm"))
		.catch(() => {});
}

/**
 * How this browser can add the app to the home screen:
 * "prompt" (Chromium, we hold its install prompt), "ios" (manual: Share → Add to Home Screen),
 * or null (already installed, or no way we can offer).
 */
export type InstallMode = "prompt" | "ios" | null;

function snapshot(): InstallMode {
	if (installed || isStandalone()) return null;
	if (deferred) return "prompt";
	return isIos() ? "ios" : null;
}

export function useInstallMode() {
	return useSyncExternalStore(
		(cb) => {
			listeners.add(cb);
			return () => listeners.delete(cb);
		},
		snapshot,
		() => null,
	);
}

export async function promptInstall() {
	const e = deferred;
	if (!e) return;
	await e.prompt();
	const { outcome } = await e.userChoice;
	deferred = null; // a prompt can only be used once
	if (outcome === "accepted") installed = true;
	emit();
}
