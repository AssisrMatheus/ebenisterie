import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import type { Plugin } from "vite";

/** Public files left out of the install: notes, and the Codex term photos (~10 MB) which are fetched in the background afterwards. */
const SKIP_PUBLIC = /\.md$/;
const PREFETCH_PUBLIC = /^terms\//;

function walk(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
		d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)],
	);
}

/**
 * Emits /sw.js for the client build from src/pwa/sw.js, with the list of files to precache
 * and a version derived from their contents (a new deploy means a new worker).
 * vite-plugin-pwa does not run under TanStack Start's build, hence this.
 */
export function pwa(): Plugin {
	const template = readFileSync(new URL("./sw.js", import.meta.url), "utf8");
	return {
		name: "ebeniste:pwa",
		apply: "build",
		applyToEnvironment: (env) => env.name === "client",
		generateBundle(_, bundle) {
			const hash = createHash("sha256");
			const urls: string[] = [];
			const prefetch: string[] = [];
			for (const [fileName, chunk] of Object.entries(bundle)) {
				// dotfiles (.vite/manifest.json, Cloudflare's .assetsignore) are not served
				if (/(^|\/)\./.test(fileName) || fileName.endsWith(".map")) continue;
				urls.push(`/${fileName}`);
				hash.update(fileName);
				if (chunk.type === "asset" && !/-[\w-]{8}\.\w+$/.test(fileName)) hash.update(chunk.source);
			}
			const publicDir = this.environment.config.publicDir;
			if (publicDir) {
				for (const file of walk(publicDir)) {
					const rel = relative(publicDir, file).split(sep).join("/");
					if (SKIP_PUBLIC.test(rel)) continue;
					(PREFETCH_PUBLIC.test(rel) ? prefetch : urls).push(`/${rel}`);
					hash.update(rel).update(readFileSync(file));
				}
			}
			urls.sort();
			prefetch.sort();
			const source = template
				.replace('"__VERSION__"', JSON.stringify(hash.digest("hex").slice(0, 12)))
				.replace("self.__PRECACHE__", JSON.stringify(urls))
				.replace("self.__PREFETCH__", JSON.stringify(prefetch));
			this.emitFile({ type: "asset", fileName: "sw.js", source });
		},
	};
}
