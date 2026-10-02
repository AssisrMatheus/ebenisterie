import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import { z } from "zod";
import { SandboxPlayer } from "#/components/sandbox/SandboxPlayer";
import { decodeSelection, picksOf } from "#/lib/sandbox/catalog";

export const Route = createFileRoute("/sandbox/play")({
	validateSearch: z.object({ d: z.array(z.string()).catch([]) }),
	component: SandboxPlay,
});

function SandboxPlay() {
	const { d } = Route.useSearch();
	const navigate = useNavigate();
	const picks = useMemo(() => picksOf(decodeSelection(d)), [d]);
	const back = () => void navigate({ to: "/sandbox" });
	useEffect(() => {
		if (!picks.length) back();
	});
	if (!picks.length) return null;
	return <SandboxPlayer key={d.join(",")} picks={picks} onExit={back} />;
}
