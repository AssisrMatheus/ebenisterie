/** « Calculs d'atelier » review items and question generator. */
import type { L10n } from "#/lib/i18n";
import type { Rng } from "#/lib/rng";
import { compositePuzzle, compositeSolution } from "./composite";
import { type MathGameId, type MathQuestion, numericProblem } from "./problems";

const T = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });

export const MATH_GAMES: {
	key: string;
	game: MathGameId;
	variant?: string;
	title: L10n;
	tips: L10n[];
}[] = [
	{
		key: "frac_simplify",
		game: "frac_simplify",
		title: T(
			"Simplify the fraction",
			"Simplifique a fração",
			"Simplifiez la fraction",
		),
		tips: [
			T(
				"Divide the top and the bottom by the same number.",
				"Divida em cima e embaixo pelo mesmo número.",
				"Divisez le haut et le bas par le même nombre.",
			),
			T(
				"Keep halving while both are even.",
				"Divida por 2 enquanto ambos forem pares.",
				"Divisez par 2 tant que les deux sont pairs.",
			),
		],
	},
	{
		key: "frac_add",
		game: "frac_add",
		title: T(
			"Add fractions of an inch",
			"Some frações de polegada",
			"Additionnez des fractions de pouce",
		),
		tips: [
			T(
				"Add the whole inches, then the fractions.",
				"Some as polegadas inteiras e depois as frações.",
				"Additionnez les pouces entiers, puis les fractions.",
			),
			T(
				"Put the fractions on the same denominator (sixteenths).",
				"Mesmo denominador (dezesseis avos).",
				"Mettez les fractions au même dénominateur (en seizièmes).",
			),
		],
	},
	{
		key: "frac_sub",
		game: "frac_sub",
		title: T(
			"Subtract fractions of an inch",
			"Subtraia frações",
			"Soustrayez des fractions de pouce",
		),
		tips: [
			T(
				"Same denominator first; borrow 1 inch (16/16) if needed.",
				"Mesmo denominador; empreste 1 polegada se preciso.",
				"Même dénominateur d’abord ; empruntez 1 pouce (16/16) au besoin.",
			),
		],
	},
	{
		key: "frac_half",
		game: "frac_half",
		title: T("Find the centre", "Ache o centro", "Trouvez le centre"),
		tips: [
			T(
				"Half of an odd number of inches: e.g. 7 → 3 1/2.",
				"Metade de um número ímpar: 7 → 3 1/2.",
				"La moitié d’un nombre impair de pouces : 7 → 3 1/2.",
			),
			T(
				"Halve the fraction by doubling its denominator: 3/8 → 3/16.",
				"Dobre o denominador: 3/8 → 3/16.",
				"Divisez la fraction par 2 en doublant le dénominateur : 3/8 → 3/16.",
			),
		],
	},
	{
		key: "frac_dec",
		game: "frac_dec",
		title: T("Fraction → decimal", "Fração → decimal", "Fraction → décimale"),
		tips: [
			T(
				"Divide the numerator by the denominator.",
				"Divida o numerador pelo denominador.",
				"Divisez le numérateur par le dénominateur.",
			),
			T(
				"1/8 = 0,125 and 1/16 = 0,0625.",
				"1/8 = 0,125 e 1/16 = 0,0625.",
				"1/8 = 0,125 et 1/16 = 0,0625.",
			),
		],
	},
	{
		key: "dec_frac",
		game: "dec_frac",
		title: T("Decimal → fraction", "Decimal → fração", "Décimale → fraction"),
		tips: [
			T(
				"Multiply the decimal part by 16 to get sixteenths.",
				"Multiplique a parte decimal por 16.",
				"Multipliez la partie décimale par 16 : vous obtenez des seizièmes.",
			),
			T("Then simplify.", "Depois simplifique.", "Puis simplifiez."),
		],
	},
	{
		key: "in_mm",
		game: "in_mm",
		title: T(
			"Inches → millimetres",
			"Polegadas → milímetros",
			"Pouces → millimètres",
		),
		tips: [
			T(
				"1 in = 25,4 mm exactly.",
				"1 pol = 25,4 mm.",
				"1 po = 25,4 mm exactement.",
			),
		],
	},
	{
		key: "mm_in",
		game: "mm_in",
		title: T(
			"Millimetres → inches",
			"Milímetros → polegadas",
			"Millimètres → pouces",
		),
		tips: [
			T(
				"Divide by 25,4, then round to the nearest 1/16.",
				"Divida por 25,4 e arredonde ao 1/16.",
				"Divisez par 25,4, puis arrondissez au 1/16 le plus proche.",
			),
		],
	},
	{
		key: "pmp_one",
		game: "pmp_one",
		title: T(
			"Board feet of a piece",
			"Pés de tábua de uma peça",
			"PMP d’une pièce",
		),
		tips: [
			T(
				"1 pmp = 12 × 12 × 1 in = 144 cubic inches.",
				"1 pé de tábua = 144 pol³.",
				"1 pmp = 12 × 12 × 1 po = 144 po³.",
			),
			T(
				"thickness × width × length (in) ÷ 144.",
				"esp. × larg. × comp. (pol) ÷ 144.",
				"ép. × larg. × long. (po) ÷ 144.",
			),
		],
	},
	{
		key: "pmp_many",
		game: "pmp_many",
		title: T(
			"Board feet of several pieces",
			"Pés de tábua de várias peças",
			"PMP de plusieurs pièces",
		),
		tips: [
			T(
				"Compute one piece, then multiply by the number of pieces.",
				"Calcule uma peça e multiplique.",
				"Calculez une pièce, puis multipliez par le nombre de pièces.",
			),
		],
	},
	{
		key: "pmp_feet",
		game: "pmp_feet",
		title: T(
			"Board feet, length in feet",
			"Pés de tábua, comprimento em pés",
			"PMP, longueur en pieds",
		),
		tips: [
			T(
				"With the length in feet: thickness × width (in) × length (ft) ÷ 12.",
				"Com o comprimento em pés: ÷ 12.",
				"Avec la longueur en pieds : ép. × larg. (po) × long. (pi) ÷ 12.",
			),
		],
	},
	{
		key: "perimeter",
		game: "perimeter",
		title: T("Perimeter", "Perímetro", "Périmètre"),
		tips: [
			T(
				"Add all the sides: for a rectangle 2 × (length + width).",
				"Some todos os lados: 2 × (comp. + larg.).",
				"Additionnez tous les côtés : pour un rectangle, 2 × (longueur + largeur).",
			),
			T(
				"A circle: π × diameter.",
				"Um círculo: π × diâmetro.",
				"Un cercle : π × diamètre.",
			),
		],
	},
	{
		key: "area",
		game: "area",
		title: T("Area", "Área", "Aire"),
		tips: [
			T(
				"Rectangle: length × width. 1 sq ft = 144 sq in; 1 m² = 1 000 000 mm².",
				"Retângulo: comp. × larg.",
				"Rectangle : longueur × largeur. 1 pi² = 144 po² ; 1 m² = 1 000 000 mm².",
			),
			T("Circle: π × radius².", "Círculo: π × raio².", "Cercle : π × rayon²."),
		],
	},
	{
		key: "composite",
		game: "composite",
		title: T(
			"Odd shape: perimeter, area",
			"Peça irregular: perímetro, área",
			"Pièce composée : périmètre, aire",
		),
		tips: [
			T(
				"Cut it into rectangles, triangles and circle parts. You may take pieces away: a big rectangle − the notch.",
				"Divida em retângulos, triângulos e partes de círculo. Pode-se subtrair: um retângulo grande − o entalhe.",
				"Découpez en rectangles, triangles et parties de cercle. On peut soustraire : un grand rectangle − l’encoche.",
			),
			T(
				"A « ? » side: the overall dimension minus the other parts of that side.",
				"Um lado « ? »: a cota total menos as outras partes desse lado.",
				"Un côté « ? » : la cote hors tout moins les autres parties de ce côté.",
			),
			T(
				"Triangle: base × height ÷ 2. Half circle: π × r² ÷ 2, its curve π × r. Quarter: ÷ 4 and π × r ÷ 2.",
				"Triângulo: base × altura ÷ 2. Semicírculo: π × r² ÷ 2, a curva π × r. Quarto: ÷ 4 e π × r ÷ 2.",
				"Triangle : base × hauteur ÷ 2. Demi-cercle : π × r² ÷ 2, sa courbe π × r. Quart de cercle : ÷ 4 et π × r ÷ 2.",
			),
			T(
				"po² ÷ 144 = pi². The perimeter only follows the outline: not the cut lines.",
				"pol² ÷ 144 = pés². O perímetro segue só o contorno, não as linhas de divisão.",
				"po² ÷ 144 = pi². Le périmètre suit seulement le contour, pas les lignes de découpage.",
			),
		],
	},
	{
		key: "volume",
		game: "volume",
		title: T("Volume", "Volume", "Volume"),
		tips: [
			T(
				"length × width × height, all in the same unit.",
				"comp. × larg. × alt., na mesma unidade.",
				"longueur × largeur × hauteur, tout dans la même unité.",
			),
			T(
				"1 L = 1 dm³; 1 m³ = 1000 L.",
				"1 L = 1 dm³.",
				"1 L = 1 dm³ ; 1 m³ = 1000 L.",
			),
		],
	},
	{
		key: "layout:board",
		game: "layout",
		variant: "board",
		title: T(
			"How many parts in this board?",
			"Quantas peças nesta tábua?",
			"Combien de pièces dans cette planche ?",
		),
		tips: [
			T(
				"Solid wood: the part’s length follows the board’s length (the grain).",
				"Madeira maciça: o comprimento segue o veio.",
				"Bois massif : la longueur de la pièce suit la longueur de la planche (le fil).",
			),
			T(
				"Count a 1/8 in saw kerf between parts.",
				"Conte 1/8 pol de corte entre peças.",
				"Comptez un trait de scie de 1/8 po entre les pièces.",
			),
		],
	},
	{
		key: "layout:sheet_nograin",
		game: "layout",
		variant: "sheet_nograin",
		title: T(
			"How many parts in this sheet?",
			"Quantas peças nesta chapa?",
			"Combien de pièces dans ce panneau ?",
		),
		tips: [
			T(
				"Plain melamine or MDF: parts can turn any way (C3 p. 93).",
				"Melamina lisa ou MDF: as peças podem girar.",
				"Mélamine unie ou MDF : les pièces peuvent se placer dans n’importe quel sens (C3 p. 93).",
			),
			T(
				"Try mixing the two directions.",
				"Tente misturar as duas direções.",
				"Essayez de mélanger les deux sens.",
			),
		],
	},
	{
		key: "layout:sheet_grain",
		game: "layout",
		variant: "sheet_grain",
		title: T(
			"How many parts in this plywood?",
			"Quantas peças neste compensado?",
			"Combien de pièces dans ce contreplaqué ?",
		),
		tips: [
			T(
				"Veneer or wood-look: respect the face grain (C3 p. 93).",
				"Folheado: respeite o veio.",
				"Placage ou imitation bois : on respecte le sens du fil (C3 p. 93).",
			),
		],
	},
	{
		key: "ftin_in",
		game: "ftin_in",
		title: T(
			"Feet-inches → inches",
			"Pés-polegadas → polegadas",
			"Pieds-pouces → pouces",
		),
		tips: [
			T(
				"The dash separates feet from inches: 1'-2 3/4 = 1 ft 2 3/4 in (C3).",
				"O traço separa pés e polegadas.",
				"Le tiret sépare les pieds des pouces : 1'-2 3/4 = 1 pi 2 3/4 po (C3).",
			),
			T("1 ft = 12 in.", "1 pé = 12 pol.", "1 pi = 12 po."),
		],
	},
	{
		key: "ftin_decft",
		game: "ftin_decft",
		title: T("Decimal feet", "Pés decimais", "Pieds décimaux"),
		tips: [
			T(
				"Divide the inches by 12.",
				"Divida as polegadas por 12.",
				"Divisez les pouces par 12.",
			),
		],
	},
	{
		key: "taxes",
		game: "taxes",
		title: T("Quebec taxes", "Impostos do Quebec", "Les taxes"),
		tips: [
			T(
				"GST 5 % + QST 9,975 %, both on the subtotal.",
				"5 % + 9,975 % sobre o subtotal.",
				"TPS 5 % + TVQ 9,975 %, toutes deux sur le total partiel.",
			),
			T(
				"Shortcut: × 1,14975; round only at the end (C3 p. 59).",
				"Atalho: × 1,14975.",
				"Méthode rapide : × 1,14975 ; on arrondit seulement à la fin (C3 p. 59).",
			),
		],
	},
	{
		key: "rule3",
		game: "rule3",
		title: T("Rule of three", "Regra de três", "Règle de trois"),
		tips: [
			T(
				"Find how much for ONE, then multiply.",
				"Ache para UM, depois multiplique.",
				"Trouvez combien pour UN, puis multipliez.",
			),
		],
	},
	{
		key: "pythag",
		game: "pythag",
		title: T(
			"Diagonal (Pythagoras)",
			"Diagonal (Pitágoras)",
			"Diagonale (Pythagore)",
		),
		tips: [
			T(
				"c² = a² + b², then the square root.",
				"c² = a² + b².",
				"c² = a² + b², puis la racine carrée.",
			),
			T(
				"3-4-5: 30, 40 and 50 in make a right angle (C3).",
				"3-4-5 forma um ângulo reto.",
				"3-4-5 : 30, 40 et 50 po forment un angle droit (C3).",
			),
		],
	},
	{
		key: "polygon",
		game: "polygon",
		title: T("Polygon angles", "Ângulos de polígono", "Angles d’un polygone"),
		tips: [
			T(
				"Central angle = 360° ÷ number of sides.",
				"Ângulo central = 360° ÷ lados.",
				"Angle au centre = 360° ÷ nombre de côtés.",
			),
			T(
				"Sum of interior angles = (n − 2) × 180°.",
				"Soma dos ângulos internos = (n − 2) × 180°.",
				"Somme des angles intérieurs = (n − 2) × 180°.",
			),
		],
	},
	{
		key: "scale",
		game: "scale",
		title: T("Reading a scale", "Ler uma escala", "Lire une échelle"),
		tips: [
			T(
				"1:5 means 1 on the drawing = 5 in reality.",
				"1:5 = 1 no desenho, 5 na realidade.",
				"1:5 veut dire 1 sur le dessin = 5 en réalité.",
			),
			T(
				"1 in = 1 ft is ×12.",
				"1 pol = 1 pé é ×12.",
				"1 po = 1 pi, c’est × 12.",
			),
		],
	},
	{
		key: "pmp_waste",
		game: "pmp_waste",
		title: T(
			"Ordering with waste",
			"Pedido com perda",
			"Commander avec la perte",
		),
		tips: [
			T(
				"Waste is 20 to 30 % (C3).",
				"A perda é de 20 a 30 %.",
				"La perte est de 20 à 30 % (C3).",
			),
			T(
				"You order whole board feet, rounded UP.",
				"Pede-se pés inteiros, arredondando para cima.",
				"On commande des pmp entiers, arrondis vers le haut.",
			),
		],
	},
	{
		key: "pmp_cost",
		game: "pmp_cost",
		title: T("Cost of the wood", "Custo da madeira", "Coût du bois"),
		tips: [
			T(
				"board feet × price per board foot.",
				"pés × preço.",
				"pmp × prix du pmp.",
			),
		],
	},
	{
		key: "panel_boards",
		game: "panel_boards",
		title: T(
			"Boards for a glued panel",
			"Tábuas para um painel",
			"Planches pour un panneau collé",
		),
		tips: [
			T(
				"Boards 3 1/2 to 4 1/2 in wide (C5): 16 in ÷ 4 = 4 boards of 4 in.",
				"Tábuas de 3 1/2 a 4 1/2 pol.",
				"Des planches de 3 1/2 à 4 1/2 po (C5) : 16 po ÷ 4 = 4 planches de 4 po.",
			),
		],
	},
	{
		key: "sheets",
		game: "sheets",
		title: T("How many sheets?", "Quantas chapas?", "Combien de panneaux ?"),
		tips: [
			T(
				"Count the parts per sheet, then divide and round up.",
				"Conte peças por chapa, divida e arredonde para cima.",
				"Comptez les pièces par panneau, puis divisez et arrondissez vers le haut.",
			),
			T(
				"Plain melamine can turn any way (C3 p. 93).",
				"Melamina lisa pode girar.",
				"La mélamine unie peut se placer dans n’importe quel sens (C3 p. 93).",
			),
		],
	},
	{
		key: "debit_thick",
		game: "debit_thick",
		title: T("Rough thickness", "Espessura bruta", "L’épaisseur brute"),
		tips: [
			T(
				"Rough thickness in quarters: 4/4 = 1 in, 5/4, 6/4, 8/4 = 2 in.",
				"Em quartos: 4/4 = 1 pol…",
				"En quarts de pouce : 4/4 = 1 po, 5/4, 6/4, 8/4 = 2 po.",
			),
			T(
				"At least 1/4 in more than finished.",
				"Pelo menos 1/4 pol a mais.",
				"Au moins 1/4 po de plus que la dimension finie.",
			),
		],
	},
	{
		key: "debit_rough",
		game: "debit_rough",
		title: T(
			"Board feet of a rough piece",
			"Pés de tábua da peça bruta",
			"PMP d’une pièce brute",
		),
		tips: [
			T(
				"The PMP is computed on the ROUGH size.",
				"Calcula-se na medida BRUTA.",
				"Le PMP se calcule sur la dimension BRUTE.",
			),
			T(
				"Add the allowances first, then × ÷ 144.",
				"Some os acréscimos, depois ÷ 144.",
				"Ajoutez d’abord les surplus, puis × ÷ 144.",
			),
		],
	},
	{
		key: "debit_total",
		game: "debit_total",
		title: T(
			"Cutting list: what to order",
			"Lista de corte: o que pedir",
			"Liste de débit : quoi commander",
		),
		tips: [
			T(
				"Rough size of each line × quantity, add them up.",
				"Medida bruta × quantidade, some.",
				"Dimensions brutes de chaque ligne × quantité, puis additionnez.",
			),
			T(
				"+ 25 % waste, rounded up to a whole board foot.",
				"+ 25 % e arredonde para cima.",
				"+ 25 % de perte, arrondi au pmp entier supérieur.",
			),
		],
	},
];

export const MATH_ITEM_KEYS = MATH_GAMES.map((g) => `math:${g.key}`);

export function generateMathQuestion(rng: Rng, itemKey?: string): MathQuestion {
	const key = itemKey ?? rng.pick(MATH_ITEM_KEYS);
	const g = MATH_GAMES.find((x) => `math:${x.key}` === key) ?? MATH_GAMES[0];
	return {
		kind: "math_game",
		itemKey: `math:${g.key}`,
		game: g.game,
		variant: g.variant,
		seed: rng.int(1, 1e6),
		tool: "math",
	};
}

export const mathGame = (q: MathQuestion) =>
	MATH_GAMES.find((g) => `math:${g.key}` === q.itemKey);
export const mathSolution = (q: MathQuestion) =>
	q.game === "composite"
		? compositeSolution(compositePuzzle(q.seed)).join(" · ")
		: (numericProblem(q)?.solution ?? "");
