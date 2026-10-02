/**
 * The identification key drawn as a dendrogram: couplets are numbered nodes, the 13 species are
 * the leaves on the right, the "yes" branch always leaves upward and the "no" branch downward.
 * The walked path is drawn in crayon; branches the answers ruled out fade and their names are
 * struck through, so the leaves still in black are the candidates left.
 */
import clsx from "clsx";
import { Fragment, useMemo } from "react";
import { speciesById } from "#/lib/games/common";
import { useLocale } from "#/lib/i18n";
import { m } from "#/paraglide/messages";
import {
	coupletById,
	isCouplet,
	KEY_ROOT,
	leavesUnder,
} from "#/data/species-key";

const COL = 24;
const ROW = 22;
const R = 8.5;
const PAD = 12;

interface Node {
	id: string;
	x: number;
	y: number;
	parent?: string;
	branch?: "yes" | "no";
}

function layout() {
	const nodes = new Map<string, Node>();
	let row = 0;
	let maxDepth = 0;
	const place = (
		id: string,
		depth: number,
		parent?: string,
		branch?: "yes" | "no",
	): number => {
		const c = coupletById(id);
		maxDepth = Math.max(maxDepth, depth);
		if (!c) {
			const y = PAD + row++ * ROW + ROW / 2;
			nodes.set(id, { id, x: 0, y, parent, branch });
			return y;
		}
		const y =
			(place(c.yes.to, depth + 1, id, "yes") +
				place(c.no.to, depth + 1, id, "no")) /
			2;
		nodes.set(id, { id, x: PAD + R + depth * COL, y, parent, branch });
		return y;
	};
	place(KEY_ROOT, 0);
	// the leaves line up in one column, like the names at the end of a printed key
	const leafX = PAD + R + maxDepth * COL;
	for (const n of nodes.values()) if (!isCouplet(n.id)) n.x = leafX;
	return { nodes: [...nodes.values()], leafX, height: PAD * 2 + row * ROW };
}

const LAYOUT = layout();

/** "Merisier (bouleau jaune)" → "Merisier": the map has room for the short name only. */
export function shortName(name: string) {
	return name.replace(/\s*\(.*\)\s*$/, "");
}

export function KeyMap({
	path = [],
	current = null,
	missed = [],
	wrong = null,
	className,
}: {
	/** couplet ids already answered, in order */
	path?: string[];
	/** the couplet being asked, or the species reached; null = the bare key */
	current?: string | null;
	/** couplets of the path answered wrong the first time */
	missed?: string[];
	/** a wrong pick on the current couplet, drawn until it is acknowledged */
	wrong?: "yes" | "no" | null;
	className?: string;
}) {
	const { t } = useLocale();
	const walked = useMemo(
		() => new Set([...path, ...(current ? [current] : [])]),
		[path, current],
	);
	const open = useMemo(
		() => new Set(current ? leavesUnder(current) : leavesUnder(KEY_ROOT)),
		[current],
	);
	const byId = useMemo(() => new Map(LAYOUT.nodes.map((n) => [n.id, n])), []);
	const reached = current && !isCouplet(current) ? current : null;
	// a node is still in play when one of the candidate species lies under it
	const live = (id: string) =>
		walked.has(id) || leavesUnder(id).some((s) => open.has(s));
	const width = LAYOUT.leafX + 150;
	const wrongTo =
		wrong && current ? coupletById(current)?.[wrong].to : undefined;

	return (
		<svg
			viewBox={`0 0 ${width} ${LAYOUT.height}`}
			className={clsx("w-full select-none", className)}
			role="img"
			aria-label={m.key_map()}
		>
			{/* branches */}
			{LAYOUT.nodes.map((n) => {
				if (!n.parent) return null;
				const p = byId.get(n.parent)!;
				const d = `M${p.x} ${p.y + (n.branch === "yes" ? -R : R)}V${n.y}H${n.x - (isCouplet(n.id) ? R : 4)}`;
				const on = walked.has(n.parent) && walked.has(n.id);
				const ahead = n.parent === current;
				return (
					<Fragment key={n.id}>
						<path
							d={d}
							fill="none"
							strokeWidth={ahead ? 1.75 : 1.25}
							strokeDasharray={ahead ? "3 3" : undefined}
							className={clsx(
								"transition-[stroke,opacity] duration-500",
								live(n.id) ? "stroke-graphite" : "stroke-alloy opacity-60",
							)}
						/>
						{on && (
							<path
								d={d}
								fill="none"
								strokeWidth={3}
								strokeLinecap="round"
								stroke="var(--color-crayon)"
								pathLength={1}
								strokeDasharray="1"
								strokeDashoffset="1"
								className="animate-draw"
							/>
						)}
						{wrongTo === n.id && (
							<path
								d={d}
								fill="none"
								strokeWidth={3}
								strokeLinecap="round"
								stroke="var(--color-ink)"
								pathLength={1}
								strokeDasharray="1"
								strokeDashoffset="1"
								className="animate-draw"
							/>
						)}
					</Fragment>
				);
			})}

			{/* couplets */}
			{LAYOUT.nodes.map((n) => {
				const c = coupletById(n.id);
				if (!c) return null;
				const isCurrent = n.id === current;
				const done = path.includes(n.id);
				const miss = missed.includes(n.id);
				const alive = live(n.id);
				return (
					<g key={n.id}>
						<title>{`${c.n}. ${t(c.q)}`}</title>
						{isCurrent && (
							<circle
								cx={n.x}
								cy={n.y}
								r={R + 3}
								fill="var(--color-crayon)"
								className="animate-ping opacity-40 [transform-box:fill-box] [transform-origin:center]"
							/>
						)}
						<circle
							cx={n.x}
							cy={n.y}
							r={R}
							strokeWidth={isCurrent ? 2.5 : 1.5}
							className={clsx(
								"transition-[fill,stroke] duration-300",
								isCurrent
									? "fill-sheet stroke-crayon"
									: done
										? miss
											? "fill-ink stroke-ink"
											: "fill-crayon stroke-crayon-deep"
										: alive
											? "fill-sheet stroke-graphite"
											: "fill-sheet stroke-alloy",
							)}
						/>
						<text
							x={n.x}
							y={n.y}
							dy="0.35em"
							textAnchor="middle"
							fontSize={c.n > 9 ? 8.5 : 9.5}
							fontWeight={800}
							className={clsx(
								done && miss
									? "fill-sheet"
									: done || isCurrent || alive
										? "fill-ink"
										: "fill-alloy",
							)}
						>
							{c.n}
						</text>
					</g>
				);
			})}

			{/* species */}
			{LAYOUT.nodes.map((n) => {
				if (isCouplet(n.id)) return null;
				const sp = speciesById(n.id);
				const name = shortName(t(sp.names));
				const alive = open.has(n.id);
				const hit = reached === n.id;
				return (
					<g
						key={n.id}
						className={clsx(
							"transition-opacity duration-500",
							!alive && "opacity-45",
						)}
					>
						<title>{`${t(sp.names)} (${sp.latin})`}</title>
						{hit && (
							<rect
								x={n.x - 3}
								y={n.y - 9.5}
								width={name.length * 6.6 + 26}
								height={19}
								rx={3}
								fill="var(--color-crayon)"
								className="animate-pop"
							/>
						)}
						<rect
							x={n.x}
							y={n.y - 4.5}
							width={9}
							height={9}
							rx={1.5}
							fill={sp.heartwood}
							stroke="var(--color-ink)"
							strokeOpacity={0.35}
						/>
						<text
							x={n.x + 15}
							y={n.y}
							dy="0.35em"
							fontSize={11.5}
							fontWeight={hit ? 800 : 650}
							className={alive ? "fill-ink" : "fill-graphite"}
						>
							{name}
						</text>
						{!alive && (
							<line
								x1={n.x + 13}
								x2={n.x + 17 + name.length * 6.1}
								y1={n.y + 0.5}
								y2={n.y + 0.5}
								strokeWidth={1.25}
								className="stroke-graphite"
							/>
						)}
					</g>
				);
			})}
		</svg>
	);
}
