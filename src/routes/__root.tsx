import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import type { TRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { AppShell } from "#/components/AppShell";
import type { TRPCRouter } from "#/integrations/trpc/router";
import { LocaleProvider } from "#/lib/i18n";
import { registerServiceWorker } from "#/lib/pwa";
import { getLocale } from "#/paraglide/runtime";
import { useEffect } from "react";
import appCss from "../styles.css?url";

interface MyRouterContext {
	queryClient: QueryClient;
	trpc: TRPCOptionsProxy<TRPCRouter>;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
			{ name: "theme-color", content: "#e2e5e3" },
			{ name: "description", content: "Train your cabinetmaker's eye: read the grain, the cut and the species of any board." },
			// installed to the home screen (iOS reads these rather than the manifest)
			{ name: "mobile-web-app-capable", content: "yes" },
			{ name: "apple-mobile-web-app-capable", content: "yes" },
			{ name: "apple-mobile-web-app-title", content: "Ébéniste" },
			{ name: "apple-mobile-web-app-status-bar-style", content: "default" },
			{ title: "Ébéniste — Wood Lab" },
		],
		links: [
			{ rel: "stylesheet", href: appCss },
			{ rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
			{ rel: "manifest", href: "/manifest.webmanifest" },
			{ rel: "apple-touch-icon", href: "/pwa/apple-touch-icon.png" },
		],
	}),
	shellComponent: RootDocument,
	component: RootComponent,
});

function RootComponent() {
	useEffect(registerServiceWorker, []);
	return (
		<LocaleProvider>
			<AppShell>
				<Outlet />
			</AppShell>
		</LocaleProvider>
	);
}

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html lang={getLocale()}>
			<head>
				<HeadContent />
			</head>
			<body>
				<div id="app">{children}</div>
				<Scripts />
			</body>
		</html>
	);
}
