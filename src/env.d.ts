interface ImportMetaEnv {
	/** Where player progress lives: "local" (browser localStorage, default) or "server" (D1 via /api/trpc). */
	readonly VITE_PROGRESS_STORE?: "local" | "server";
}
