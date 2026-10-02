/*
 * Service worker template. The build (src/pwa/vitePlugin.ts) fills in VERSION and PRECACHE
 * and emits it as /sw.js; it is not used in `pnpm dev`.
 *
 * - The app shell, the hashed bundle and the small public assets (textures, sounds, fonts,
 *   icons) are precached on install, so the installed app opens and plays offline.
 * - Navigations go to the network first (a fresh deploy is picked up at once) and fall back
 *   to the cached shell when offline or after 4 s on a bad connection.
 * - The Codex term photos (~10 MB) are too heavy to hold up the install; once the page is
 *   controlled it posts "warm" and they are fetched in the background, so the whole app ends
 *   up offline. Anything else from this origin is cached the first time it loads.
 * - /api/ (server progress mode) is never cached.
 */
const VERSION = "__VERSION__";
const PRECACHE_URLS = self.__PRECACHE__;
const PREFETCH_URLS = self.__PREFETCH__;
const PRECACHE = `precache-${VERSION}`;
const RUNTIME = "runtime-v1";
const SHELL = "/";
const NAV_TIMEOUT_MS = 4000;

self.addEventListener("install", (event) => {
	event.waitUntil(
		caches
			.open(PRECACHE)
			.then((cache) => cache.addAll([SHELL, ...PRECACHE_URLS].map((url) => new Request(url, { cache: "reload" }))))
			.then(() => self.skipWaiting()),
	);
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) => Promise.all(keys.filter((k) => k.startsWith("precache-") && k !== PRECACHE).map((k) => caches.delete(k))))
			.then(() => self.clients.claim()),
	);
});

self.addEventListener("message", (event) => {
	if (event.data === "warm") event.waitUntil(warm());
});

async function warm() {
	const cache = await caches.open(RUNTIME);
	const have = new Set((await cache.keys()).map((r) => new URL(r.url).pathname));
	for (const url of PREFETCH_URLS) {
		if (have.has(url)) continue;
		try {
			const res = await fetch(url);
			if (res.ok) await cache.put(url, res);
		} catch {
			return; // offline again: try on the next launch
		}
	}
}

self.addEventListener("fetch", (event) => {
	const req = event.request;
	if (req.method !== "GET") return;
	const url = new URL(req.url);
	if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

	if (req.mode === "navigate") {
		event.respondWith(navigate(req));
		return;
	}
	event.respondWith(cacheFirst(req));
});

async function navigate(req) {
	const network = fetch(req);
	const timeout = new Promise((resolve) => setTimeout(resolve, NAV_TIMEOUT_MS));
	try {
		const res = await Promise.race([network, timeout]);
		if (res) return res;
	} catch {
		// offline: use the shell
	}
	const shell = await caches.match(SHELL, { cacheName: PRECACHE });
	return shell ?? network;
}

async function cacheFirst(req) {
	const hit = await caches.match(req);
	if (hit) return hit;
	const res = await fetch(req);
	if (res.ok && res.status === 200 && res.type === "basic") {
		const copy = res.clone();
		caches.open(RUNTIME).then((cache) => cache.put(req, copy));
	}
	return res;
}
