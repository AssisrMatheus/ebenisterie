import { cloudflare } from "@cloudflare/vite-plugin";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { pwa } from "./src/pwa/vitePlugin";

export default defineConfig({
	resolve: { tsconfigPaths: true },
	server: { host: true },
	plugins: [
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		paraglideVitePlugin({
			project: "./project.inlang",
			outdir: "./src/paraglide",
			strategy: ["localStorage", "preferredLanguage", "baseLocale"],
		}),
		tailwindcss(),
		tanstackStart({ spa: { enabled: true } }),
		viteReact(),
		pwa(),
	],
});
