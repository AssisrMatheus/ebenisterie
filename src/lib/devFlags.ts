/**
 * Testing flags set from the URL and remembered in localStorage:
 *   ?unlock=1  unlock every lesson of the Learn paths
 *   ?unlock=0  back to normal
 */
const KEY = "ebeniste:unlockAll";

function syncFromUrl() {
	if (typeof window === "undefined") return;
	const v = new URLSearchParams(window.location.search).get("unlock");
	if (v === null) return;
	if (v === "0" || v === "false") localStorage.removeItem(KEY);
	else localStorage.setItem(KEY, "1");
}

export function unlockAll() {
	if (typeof window === "undefined") return false;
	syncFromUrl();
	return localStorage.getItem(KEY) === "1";
}
