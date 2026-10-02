/**
 * Drawing conventions for the « Interprétation de plans » module.
 *
 * EVERYTHING that a school book / shop standard could change lives here: projection method and view
 * arrangement, line weights and dash patterns, arrowheads, text sizes, hatch patterns, titles, units.
 * Source: research/plans-notes.md (guide 5352-02 « Interprétation de plans », DEP ébénisterie, Québec).
 *
 * Sizes are in "paper millimetres": the renderer converts them with a per-drawing factor `u`
 * (model mm per paper mm), so a drawing keeps the same look whatever the size of the furniture.
 */
import type { DataLang, L10n } from "#/lib/i18n";

export type Projection = "third" | "first";
export type ArrowStyle = "filled" | "open" | "tick" | "dot";
export type DimTextMode = "aligned" | "unidirectional";
export type LongGrainHatch = "wavy" | "straight";
export type EndGrainHatch = "rings" | "cross" | "diagonal";
export type Units = "mm" | "in";
export type SheetView =
	| "face"
	| "dessus"
	| "dessous"
	| "cote_droit"
	| "cote_gauche"
	| "arriere";

export const PLAN = {
	/**
	 * North-American layout (unfolded glass box = third angle), « utilisé au Québec et partout en
	 * Amérique du Nord » (C2 p. 43, 53). The European (first-angle) layout is kept for recognition exercises.
	 */
	projection: "third" as Projection,
	/**
	 * Grid position of each view relative to the front view [column, row] (row −1 = above).
	 * Third angle (fig. 2.9 C): Dessus above, Dessous below, Droite right, Gauche left, Arrière far left.
	 */
	arrangement: {
		third: {
			face: [0, 0],
			dessus: [0, -1],
			dessous: [0, 1],
			cote_droit: [1, 0],
			cote_gauche: [-1, 0],
			arriere: [-2, 0],
		},
		first: {
			face: [0, 0],
			dessus: [0, 1],
			dessous: [0, -1],
			cote_droit: [-1, 0],
			cote_gauche: [1, 0],
			arriere: [2, 0],
		},
	} satisfies Record<Projection, Record<SheetView, [number, number]>>,
	/** default furniture set (C2 p. 46): face, dessus, côté droit */
	defaultViews: ["dessus", "face", "cote_droit"] as SheetView[],
	/** default display units; furniture drawings in the guide are in inches, metric is written without unit */
	units: "mm" as Units,
	/** imperial values are rounded to 1/denominator inch */
	inchDenominator: 16,
	/** decimal separator per language (Québec: decimal comma, space between thousands) */
	decimal: { fr: ",", pt: ",", en: "." } as Record<DataLang, string>,
	thousands: { fr: " ", pt: ".", en: " " } as Record<DataLang, string>,

	/** Largest single view spans this many paper mm (PlanView / SectionView). */
	viewExtent: 100,
	/** Largest dimension of a whole sheet arrangement spans this many paper mm. */
	sheetExtent: 150,
	/** gap between views on a sheet */
	viewGap: 12,

	/** Three weights (C2 p. 68-72): fort (cut outlines, cutting plane) / moyen (visible) / fin (everything else). */
	lines: {
		/** trait continu moyen: contours et arêtes visibles */
		visible: { width: 0.45 },
		/** trait fin interrompu (tirets égaux, espace plus court que le tiret): arêtes cachées */
		hidden: { width: 0.2, dash: [2, 1] },
		/** trait fort continu (« le plus épais »): contours coupés */
		cut: { width: 0.8 },
		/** trait mixte fin (long-court): axes de symétrie / lignes de centre */
		center: { width: 0.18, dash: [7, 1.2, 1.2, 1.2], overshoot: 3.5 },
		/** trait fin: lignes de cote */
		dimension: { width: 0.18 },
		/** trait fin: lignes d'attache, 2 mm from the object, ~3 mm past the dimension line (p. 80) */
		extension: { width: 0.18, gap: 2, overshoot: 3 },
		/** plan de coupe: trait mixte très large, flèches aux bouts, double lettre (A-A) */
		cutPlane: {
			width: 1,
			dash: [8, 1.6, 1.6, 1.6],
			endLen: 6,
			overshoot: 5,
			arrowLen: 4.2,
		},
		/** hachures: trait fin */
		hatch: { width: 0.14 },
		/** lignes de repère */
		leader: { width: 0.18 },
		/** lignes de rappel (between views) */
		projection: { width: 0.12 },
		/** cadre */
		border: { width: 0.6 },
	},

	/** "Ébénisterie" arrowheads (filled) are used on every shop drawing in the guide. */
	arrow: { style: "filled" as ArrowStyle, length: 2.6, width: 0.95 },

	text: {
		font: '"Epilogue Variable", "Epilogue", system-ui, sans-serif',
		dim: 2.9,
		label: 2.7,
		bubble: 3,
		title: 3.2,
		cartouche: 2.5,
		/** responsive drawings: dimension values never render below this many CSS px… */
		minPx: 12,
		/** …up to this text enlargement */
		maxAutoScale: 2.6,
		/** space between the dimension line and its value (values sit centred ABOVE the line) */
		dimGap: 0.9,
	},

	dims: {
		/** aligned: values above the line; vertical values rotated to read from the right */
		textMode: "aligned" as DimTextMode,
		/** distance from the object to the first dimension line */
		firstOffset: 8,
		/** distance between successive dimension lines */
		rowSpacing: 7,
		/** hide part-chain segments shorter than this many paper mm */
		minChainSegment: 8,
	},

	/** Parts are identified with circled capital letters and a legend (fig. E.3). */
	bubbles: { radius: 3, offset: 9, spacing: 1.4, dot: 0.55 },
	letters: {
		/** letters to skip (the guide sometimes skips "I" to avoid confusion with 1) */
		skip: [] as string[],
	},

	/** Material symbols (fig. 2.41, thin lines). */
	hatch: {
		/** bois de fil: long, slightly wavy parallel lines along the grain */
		longGrain: "wavy" as LongGrainHatch,
		/** bois de bout: concentric ring arcs (centre outside the part) + short random strokes */
		endGrain: "rings" as EndGrainHatch,
		spacing: 1.5,
		ringSpacing: 2,
		/** contreplaqué: a few straight parallel lines (plies) */
		plyLines: 3,
		/** aggloméré de particules: scattered small × (size, spacing) */
		particle: { size: 0.9, spacing: 2.6 },
		/** aggloméré de fibres (MDF, panneau dur): stippled dots of mixed sizes */
		fibre: { spacing: 1.5, rMin: 0.12, rMax: 0.3 },
	},

	grid: { minor: 5, majorEvery: 5 },

	colors: {
		ink: "#2b2118",
		inkSoft: "#6b5a4a",
		paper: "#fffdf8",
		cream: "#fff8ec",
		grid: "#1982c4",
		highlight: "#ffca3a",
		highlightStroke: "#e0a800",
		cut: "#fbf1dc",
		isoTop: "#fffdf8",
		isoFront: "#f6e7cb",
		isoSide: "#ebd3a8",
	},

	titles: {
		face: {
			fr: "VUE DE FACE (ÉLÉVATION)",
			en: "FRONT VIEW (ELEVATION)",
			pt: "VISTA FRONTAL (ELEVAÇÃO)",
		},
		dessus: {
			fr: "VUE DE DESSUS (PLAN)",
			en: "TOP VIEW (PLAN)",
			pt: "VISTA SUPERIOR (PLANTA)",
		},
		dessous: { fr: "VUE DE DESSOUS", en: "BOTTOM VIEW", pt: "VISTA INFERIOR" },
		cote_droit: {
			fr: "VUE DE CÔTÉ (PROFIL)",
			en: "RIGHT SIDE VIEW (PROFILE)",
			pt: "VISTA LATERAL (PERFIL)",
		},
		cote_gauche: {
			fr: "VUE DE CÔTÉ GAUCHE",
			en: "LEFT SIDE VIEW",
			pt: "VISTA LATERAL ESQUERDA",
		},
		arriere: { fr: "VUE ARRIÈRE", en: "REAR VIEW", pt: "VISTA POSTERIOR" },
		/** followed by the double letter without separator: « COUPE AA » (C2 p. 59) */
		section: { fr: "COUPE", en: "SECTION", pt: "CORTE" },
		iso: {
			fr: "VUE ISOMÉTRIQUE",
			en: "ISOMETRIC VIEW",
			pt: "VISTA ISOMÉTRICA",
		},
	} satisfies Record<string, L10n>,

	cartouche: {
		title: { fr: "Titre", en: "Title", pt: "Título" },
		scale: { fr: "Échelle", en: "Scale", pt: "Escala" },
		noScale: { fr: "N.A.É.", en: "N.T.S.", pt: "S/E" },
		date: { fr: "Date", en: "Date", pt: "Data" },
		material: { fr: "Matériau", en: "Material", pt: "Material" },
		units: { fr: "Unités", en: "Units", pt: "Unidades" },
		drawnBy: { fr: "Dessin", en: "Drawn by", pt: "Desenho" },
		projection: {
			third: {
				fr: "Système nord-américain",
				en: "Third-angle projection",
				pt: "Sistema norte-americano",
			},
			first: {
				fr: "Système européen",
				en: "First-angle projection",
				pt: "Sistema europeu",
			},
		} satisfies Record<Projection, L10n>,
		legend: { fr: "Légende", en: "Legend", pt: "Legenda" },
	},

	cutList: {
		title: { fr: "Liste de débit", en: "Cutting list", pt: "Lista de corte" },
		letter: { fr: "Rep.", en: "Ref.", pt: "Ref." },
		description: { fr: "Description", en: "Description", pt: "Descrição" },
		material: { fr: "Matériau", en: "Material", pt: "Material" },
		qty: { fr: "Quantité", en: "Quantity", pt: "Quantidade" },
		thickness: { fr: "Ép.", en: "Thk.", pt: "Esp." },
		width: { fr: "Larg.", en: "Width", pt: "Larg." },
		length: { fr: "Long.", en: "Length", pt: "Compr." },
	},
};

export type PlanConventions = typeof PLAN;

/** Circled-letter identifier for a repère number (1 → A). */
export function repereLetter(n: number): string {
	const letters: string[] = [];
	for (let c = 65; letters.length < 26; c++) {
		const ch = String.fromCharCode(c);
		if (!PLAN.letters.skip.includes(ch)) letters.push(ch);
		if (c > 90) break;
	}
	if (n <= letters.length) return letters[n - 1];
	const k = n - 1;
	return (
		letters[Math.floor(k / letters.length) - 1] + letters[k % letters.length]
	);
}

const MM_PER_IN = 25.4;

function gcd(a: number, b: number): number {
	return b ? gcd(b, a % b) : a;
}

/**
 * Format a length stored in mm.
 * - `mm`: no unit, decimal comma (fr/pt), space between thousands from 5 digits: « 11 500 », « 12,5 »
 * - `in`: fractional inches to the nearest 1/16: « 15 1/4" », « 3/4" », « 30" »
 */
export function formatLength(
	mm: number,
	units: Units = PLAN.units,
	lang: DataLang = "fr",
): string {
	if (units === "in") {
		const den = PLAN.inchDenominator;
		const total = Math.round((mm / MM_PER_IN) * den);
		const whole = Math.floor(total / den);
		let num = total % den;
		let d = den;
		if (num) {
			const g = gcd(num, d);
			num /= g;
			d /= g;
		}
		const frac = num ? `${num}/${d}` : "";
		return `${whole && frac ? `${whole} ${frac}` : whole ? whole : frac || "0"}"`;
	}
	const r = Math.round(mm * 10) / 10;
	const [int, dec] = (Number.isInteger(r) ? String(r) : r.toFixed(1)).split(
		".",
	);
	const withSep =
		int.length > 4
			? int.replace(/\B(?=(\d{3})+(?!\d))/g, PLAN.thousands[lang])
			: int;
	return dec ? `${withSep}${PLAN.decimal[lang]}${dec}` : withSep;
}

/** Snap a millimetre value to an imperial grid (default 1/8"). */
export function snapInch(mm: number, den = 8) {
	return (Math.round((mm / MM_PER_IN) * den) / den) * MM_PER_IN;
}
