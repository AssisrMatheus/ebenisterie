/**
 * Guided "Learn" mode (Duolingo path × Brilliant lessons).
 * A lesson first introduces a concept with a 3D scene + highlights, then asks quick
 * interactive micro-questions (tap the part, match, predict), and ENDS with real game
 * questions (`quiz`) about what was just taught. Missed steps are re-asked at the end.
 */
import type { L10n } from "#/lib/i18n";

export type ModuleId = "grain" | "tools" | "cuts" | "species" | "plans" | "math" | "terms";
export type ViewName = "iso" | "face" | "chant" | "bout";

/** Parts of a log round (rondelle) that can be highlighted / tapped / labelled. */
export type LogPart =
	| "pith"
	| "heartwood"
	| "sapwood"
	| "cambium"
	| "bark"
	| "rings"
	| "rays";
/** Parts of a board. */
export type BoardPart = "face" | "chant" | "bout" | "arete";
/** Anatomical features the shader can isolate (everything else is greyed out). */
export type Feature =
	| "pores"
	| "rays"
	| "latewood"
	| "earlywood"
	| "sapwood"
	| "heartwood"
	| "gum";
/** see src/lib/wood/sawing.ts */
export type SawPattern =
	| "plot"
	| "quartier1"
	| "quartier2"
	| "quartier3"
	| "quartier4"
	| "equarrissage";
export type CutKind =
	| "flat"
	| "rift"
	| "quarter"
	| "mixed"
	| "pith"
	| "boxed_heart"
	| "slab";
export type AssemblyKind =
	| "cross_panel"
	| "block"
	| "breadboard"
	| "frame"
	| "leg_apron"
	| "plywood"
	| "end_grain_board";

export type PlanFurnitureKind =
	| "table"
	| "cabinet"
	| "bookshelf"
	| "bench"
	| "frame_door"
	| "nightstand"
	| "stool";
export type PlanViewId = "face" | "dessus" | "cote_droit";
export type PlanLineKind =
	| "visible"
	| "hidden"
	| "axis"
	| "dimension"
	| "extension"
	| "cutting";
export type PlanPartRole =
	| "montant"
	| "traverse"
	| "pied"
	| "ceinture"
	| "plateau"
	| "dessus"
	| "fond"
	| "cote"
	| "tablette"
	| "dos"
	| "porte"
	| "panneau"
	| "plinthe"
	| "entretoise"
	| "facade"
	| "tiroir_cote"
	| "tiroir_dos"
	| "tiroir_fond";

export type SceneSpec =
	/** A log round of a species. Tap targets = LogPart (except rays). */
	| {
			kind: "log_round";
			species?: string;
			highlight?: LogPart | null;
			labels?: LogPart[];
	  }
	/** A plain flat-sawn board. Tap targets = BoardPart. */
	| {
			kind: "board";
			species?: string;
			highlight?: BoardPart | null;
			view?: ViewName;
	  }
	/**
	 * A log with flat / rift / quarter boards outlined on its end.
	 * animate "extract": the highlighted board slides out of the log and turns to show its end.
	 * Tap targets = "flat" | "rift" | "quarter".
	 */
	| {
			kind: "log_to_board";
			species?: string;
			highlight?: "flat" | "rift" | "quarter" | null;
			animate?: "extract" | "none";
	  }
	/** A board of a given cut. showAngle draws the ring-tangent vs face angle on the end grain. */
	| {
			kind: "cut";
			cut: CutKind;
			species?: string;
			view?: ViewName;
			showAngle?: boolean;
	  }
	/** A species sample. focus isolates one feature (pulsing highlight, rest greyed). */
	| {
			kind: "sample";
			species: string;
			view?: ViewName;
			loupe?: boolean;
			focus?: Feature | null;
			sapwood?: boolean;
	  }
	/** Two species side by side, labelled A and B. Tap targets = "a" | "b". */
	| {
			kind: "compare";
			a: string;
			b: string;
			view?: ViewName;
			loupe?: boolean;
			focus?: Feature | null;
	  }
	/**
	 * A board with sloping grain. animate "with": a hand plane glides in the right direction and
	 * makes a clean shaving; "against": it tears out. reversing = grain flips mid-board.
	 */
	| {
			kind: "planing";
			reversing?: boolean;
			animate?: "with" | "against" | "none";
			surface?: "face" | "chant";
			showFibres?: boolean;
	  }
	/**
	 * A log sawn in front of you (kerfs one by one → pieces coloured by the cut they give → pieces
	 * spread apart). Tap targets = CutZone ids ("dosse" | "faux_quartier" | "quartier" | "coeur" |
	 * "croute") or "cant" (équarrissage).
	 */
	| {
			kind: "saw_log";
			pattern: SawPattern;
			species?: string;
			stage?: "log" | "kerfs" | "zones" | "apart";
			animate?: boolean;
			highlight?: string | null;
			/** exercise: zone colours hidden until revealed (caps stay tappable) */
			hideZones?: boolean;
	  }
	/**
	 * The three sections of wood drawn as coloured planes on a log. With `plane` + animate the cut is
	 * made and the piece is set aside, cut face up. Tap targets = "transversal" | "radial" | "tangential".
	 */
	| {
			kind: "wood_planes";
			plane?: "transversal" | "radial" | "tangential" | null;
			species?: string;
			animate?: boolean;
			highlight?: string | null;
	  }
	/** Milling a board: délignage, tronçonnage, refente (book-matched). op "choose": tap line A or B → "delignage" | "tronconnage". */
	| {
			kind: "mill";
			op: "delignage" | "tronconnage" | "refente" | "choose";
			species?: string;
			animate?: boolean;
			highlight?: string | null;
	  }
	/** Pieces from different places in a log shrink (tangential ≈ 2 × radial) and deform. */
	| { kind: "shrink"; species?: string; animate?: boolean }
	/**
	 * Wood cells (SVG): cellulose walls, lignin between cells, lumens; water "green" (free water),
	 * "fsp" (saturation point), "dry" (walls shrink). Tap targets = "cellulose" | "lignine" | "lumen".
	 */
	| { kind: "cells"; water?: "green" | "fsp" | "dry"; animate?: boolean; highlight?: string | null }
	/**
	 * Signes d'établissement. variant "reference": board with the V of the reference face and edge
	 * (tap "ref_face" | "ref_chant" | "face2" | "chant2"; stage "laid" = not marked yet).
	 * variant "frame": frame pieces with their marks (tap FramePiece ids), stage laid / shuffled / assembled.
	 */
	| {
			kind: "marks";
			variant: "reference" | "frame";
			stage?: "laid" | "shuffled" | "assembled";
			animate?: boolean;
			highlight?: string | null;
			labels?: boolean;
			species?: string;
	  }
	/** A hand tool: highlight / tap its parts (ids of the tool model), explode it, or watch it in use. */
	| { kind: "tool"; tool: string; highlight?: string | null; exploded?: boolean; motion?: "use" | "turn" | null; settings?: Record<string, number> }
	/** A worked shop-math example (diagram + solution) generated with a fixed seed. */
	| { kind: "math_example"; game: string; seed: number }
	/** Animated demonstration of a measuring method (e.g. dividing a width with a tilted rule). */
	| { kind: "tool_demo"; demo: "divide" }
	/** A board deforming (cup / bow / crook / twist), or "seasons": a panel breathing in its frame. */
	| { kind: "warp"; mode: "cup" | "bow" | "crook" | "twist" | "seasons"; species?: string; animate?: boolean; showName?: boolean }
	/** An assembly with its correct grain directions revealed. */
	| { kind: "assembly"; assembly: AssemblyKind; reveal?: boolean }
	// ---- Interprétation de plans --------------------------------------------------------
	/** A 3D piece of furniture (parts in wood). Tap targets = PartRole ids. explode = parts drift apart. */
	| {
			kind: "furniture";
			furniture: PlanFurnitureKind;
			seed?: number;
			highlight?: PlanPartRole | null;
			explode?: boolean;
	  }
	/**
	 * A 2D shop drawing (third-angle: dessus above face, côté droit to the right).
	 * Tap targets = PartRole ids (on the drawing) or view ids ("face" | "dessus" | "cote_droit").
	 * letters = circled part letters + legend; list = liste de débit table; cutPlane draws A–A on the
	 * face view; section shows « Coupe AA » instead of the side view.
	 */
	| {
			kind: "drawing";
			furniture: PlanFurnitureKind;
			seed?: number;
			views?: PlanViewId[];
			highlightView?: PlanViewId | null;
			highlight?: PlanPartRole | null;
			dims?: "overall" | "parts" | "none";
			letters?: boolean;
			cutPlane?: "x" | "z" | null;
			section?: "x" | "z" | null;
			list?: boolean;
	  }
	/** The line-types drawing (visible, hidden, axis, dimension, extension, cutting). Tap targets = LineKind. */
	| { kind: "lines"; highlight?: PlanLineKind | null }
	/** Brilliant-style: the 3D piece turns to face you and its 2D view fades in (what a projection is). */
	| {
			kind: "project";
			furniture: PlanFurnitureKind;
			seed?: number;
			view: PlanViewId;
	  }
	// ---- Lexique ------------------------------------------------------------------------
	/** The species identification key as a dendrogram; with `species`, that species' path is walked. */
	| { kind: "key_map"; species?: string }
	/** A term of the lexicon: its picture (with credit), its linked scene, or a big typographic card. */
	| { kind: "term"; id: string }
	/** Numbered definition cards of several terms (match steps). Tap targets = term ids. */
	| { kind: "term_cards"; ids: string[] };

export type Step =
	/** Brilliant-style explanation card with a scene (camera/highlight animate in). */
	| { type: "explain"; title: L10n; body: L10n; scene?: SceneSpec }
	/** Tap the right part of the 3D scene. `target` is a tap-target id of that scene. */
	| {
			type: "tap";
			prompt: L10n;
			scene: SceneSpec;
			target: string;
			explain: L10n;
	  }
	/** Quick multiple choice (optionally with a scene). */
	| {
			type: "choice";
			prompt: L10n;
			scene?: SceneSpec;
			options: L10n[];
			answer: number;
			explain: L10n;
	  }
	/** Predict first, then the `reveal` scene plays and the explanation shows. */
	| {
			type: "predict";
			prompt: L10n;
			scene: SceneSpec;
			options: L10n[];
			answer: number;
			reveal: SceneSpec;
			explain: L10n;
	  }
	/** Match numbered markers in the scene to terms (Duolingo "tap the pairs"). parts are tap-target ids. */
	| {
			type: "match";
			prompt: L10n;
			scene: SceneSpec;
			pairs: { part: string; label: L10n }[];
	  }
	/** Real game question(s) generated from the practice generators (item keys of the Review mode). */
	| { type: "quiz"; itemKey: string; count?: number };

export interface Lesson {
	id: string;
	module: ModuleId;
	/** 0-based unit index inside the module */
	unit: number;
	title: L10n;
	/** emoji shown on the path node */
	icon: string;
	steps: Step[];
}

export interface Unit {
	module: ModuleId;
	index: number;
	title: L10n;
	/** one-line goal shown on the unit header */
	goal: L10n;
}
