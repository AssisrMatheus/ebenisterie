/**
 * « Lexique » module: shop / drawing vocabulary of the DEP Ébénisterie (class handouts
 * « PRÉSENTATION EN CLASSE – Interprétation de plan » and « Lexique des termes »).
 * Data: src/data/terms.ts (generated/curated). Images: public/terms/ (credits in each entry).
 */
import type { L10n } from "#/lib/i18n";
import type { PlanFurnitureKind, PlanPartRole, PlanViewId, PlanLineKind } from "#/lib/learn/types";

export type TermCategory =
	| "drawing" // types of drawings, plans, devis, épure, croquis…
	| "views" // projections, vues, coupes, perspectives
	| "lines" // types of lines, hatching, symbols
	| "dimension" // cotation, échelles, tolérances
	| "furniture" // furniture types (commode, secrétaire, bahut…)
	| "part" // parts of furniture (montant, traverse, abattant, plinthe…)
	| "joinery" // assemblages (tenon, mortaise, queue d'aronde…) and their parts (joue, arasement…)
	| "operation" // actions (affleurer, araser, corroyer, débiter…)
	| "material" // wood, panels, veneer, parts of a panel (âme, pli…)
	| "hardware" // quincaillerie
	| "tool" // outils à main, machines-outils et leurs accessoires (rabot, défonceuse, fraise…)
	| "finish" // finition, moulures, profils, ornements
	| "style" // styles and historical terms (applique, marqueterie…)
	| "other";

/** Optional link to an existing 3D / SVG scene of the app that illustrates the term. */
export type TermScene =
	| { kind: "furniture"; furniture: PlanFurnitureKind; highlight: PlanPartRole }
	| { kind: "drawing"; furniture: PlanFurnitureKind; view?: PlanViewId; highlight?: PlanPartRole }
	| { kind: "lines"; highlight: PlanLineKind }
	| { kind: "tool"; tool: string; highlight?: string };

export interface TermImage {
	/** path under public/, e.g. "/terms/abattant.jpg" */
	src: string;
	/** author / owner, e.g. "Wikimedia Commons — User:Foo" or "Dessin original" */
	credit: string;
	/** e.g. "CC BY-SA 4.0", "CC0", "Public domain", "Original" */
	license: string;
	/** source page URL */
	url?: string;
	alt?: L10n;
}

export interface TermDef {
	/** ascii snake_case, unique, e.g. "arasement", "queue_d_aronde" */
	id: string;
	/** exact Québec French headword as in the handout, e.g. « Arasement » */
	term: string;
	gender?: "m" | "f";
	/** other French names used in the sources */
	synonyms?: string[];
	category: TermCategory;
	/** short definition in our own words (fr = faithful paraphrase of the handout) */
	def: L10n;
	/** optional extra: example / how it is used in the shop */
	note?: L10n;
	/** where it comes from (page = printed / PDF page) */
	source: { doc: "presentation" | "lexique"; page: number }[];
	image?: TermImage;
	scene?: TermScene;
	/** ids of related or easily confused terms (good distractors) */
	related?: string[];
	/** English / Portuguese equivalent of the headword */
	names?: { en: string; pt: string };
}
