// « Calculs d'atelier » (C3 5352-03 « Relevé de mesures et calculs »; C5 débitage). Explanations show a
// worked example (math_example scenes use a fixed seed); exercises are typed on the keypad.

import type { L10n } from "#/lib/i18n";
import type { Lesson, Step, Unit } from "#/lib/learn/types";

const t = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });
const quiz = (itemKey: string, count?: number): Step => (count ? { type: "quiz", itemKey, count } : { type: "quiz", itemKey });
const ex = (game: string, seed: number) => ({ kind: "math_example" as const, game, seed });

export const MATH_UNITS: Unit[] = [
	{
		module: "math",
		index: 0,
		title: t("Fractions and inches", "Frações e polegadas", "Fractions et pouces"),
		goal: t("Read, simplify, add and subtract fractions of an inch.", "Ler, simplificar, somar e subtrair frações de polegada.", "Lire, simplifier, additionner et soustraire des fractions de pouce."),
	},
	{
		module: "math",
		index: 1,
		title: t("Conversions", "Conversões", "Les conversions"),
		goal: t("Fractions ↔ decimals, inches ↔ millimetres.", "Frações ↔ decimais, polegadas ↔ milímetros.", "Fractions ↔ décimales, pouces ↔ millimètres."),
	},
	{
		module: "math",
		index: 2,
		title: t("Board feet (PMP)", "Pés de tábua", "Le PMP"),
		goal: t("Compute the board feet of a piece and of a batch.", "Calcular os pés de tábua de uma peça e de um lote.", "Calculer le PMP d’une pièce et d’un lot."),
	},
	{
		module: "math",
		index: 4,
		title: t("Perimeter, area, volume", "Perímetro, área, volume", "Périmètre, aire et volume"),
		goal: t("Edge banding, finish area, drawer and cabinet volume.", "Fita de borda, área de acabamento, volume.", "Bande de chant, surface à finir, volume d’un tiroir ou d’un meuble."),
	},
	{
		module: "math",
		index: 3,
		title: t("Laying out the cuts", "Plano de corte", "Débiter sur la planche"),
		goal: t("How many parts fit in a board or a sheet — with the kerf and the grain.", "Quantas peças cabem numa tábua ou chapa.", "Combien de pièces dans une planche ou un panneau, avec le trait de scie et le sens du fil."),
	},
	{
		module: "math",
		index: 5,
		title: t("Plans, angles and proportions", "Planos, ângulos e proporções", "Plans, angles et proportions"),
		goal: t("Scales, feet-inches, the diagonal, polygon angles and the rule of three.", "Escalas, pés-polegadas, diagonal, ângulos e regra de três.", "Échelles, pieds-pouces, diagonale, angles de polygones et règle de trois."),
	},
];

export const MATH_COURSE: Lesson[] = [
	{
		id: "m0-read",
		module: "math",
		unit: 0,
		title: t("Reading and simplifying", "Ler e simplificar", "Lire et simplifier"),
		icon: "📏",
		steps: [
			{
				type: "explain",
				title: t("Sixteenths", "Dezesseis avos", "Les seizièmes"),
				body: t(
					"An inch is split in halves, quarters, eighths and **sixteenths** (fine rules go to 1/32 or 1/64). The longer the tick, the simpler the fraction: 8/16 is the **1/2** tick, 4/16 the **1/4**, 2/16 the **1/8**.",
					"A polegada se divide em meios, quartos, oitavos e **dezesseis avos**. Quanto maior o traço, mais simples a fração.",
					"Un pouce se divise en demis, quarts, huitièmes et **seizièmes** (les règles fines vont au 1/32 ou au 1/64). Plus le trait est long, plus la fraction est simple : 8/16 est le trait du **1/2**, 4/16 celui du **1/4**, 2/16 celui du **1/8**.",
				),
			},
			quiz("tools:game:read_rule:in", 2),
			{
				type: "explain",
				title: t("Always simplify", "Sempre simplifique", "Toujours simplifier"),
				body: t(
					"A measurement is written in **lowest terms**: divide the top and the bottom by the same number until you can’t. 12/16 → 6/8 → **3/4**.",
					"Uma medida se escreve na **forma mais simples**: 12/16 → 6/8 → **3/4**.",
					"Une mesure s’écrit sous sa **forme la plus simple** : on divise le haut et le bas par le même nombre jusqu’à ce que ce soit impossible. 12/16 → 6/8 → **3/4**.",
				),
				scene: ex("frac_simplify", 42),
			},
			quiz("math:frac_simplify", 3),
		],
	},
	{
		id: "m0-ops",
		module: "math",
		unit: 0,
		title: t("Adding and subtracting", "Somar e subtrair", "Additionner et soustraire"),
		icon: "➕",
		steps: [
			{
				type: "explain",
				title: t("Adding", "Somar", "Additionner"),
				body: t(
					"Add the **whole inches**, then the **fractions** on the same denominator. 3 5/8 + 1 3/4 = 4 + (10/16 + 12/16) = 4 + 22/16 = 4 + 1 6/16 = **5 3/8**.",
					"Some as polegadas inteiras e depois as frações no mesmo denominador.",
					"On additionne les **pouces entiers**, puis les **fractions** mises au même dénominateur. 3 5/8 + 1 3/4 = 4 + (10/16 + 12/16) = 4 + 22/16 = 4 + 1 6/16 = **5 3/8**.",
				),
				scene: ex("frac_add", 7),
			},
			quiz("math:frac_add", 3),
			{
				type: "explain",
				title: t("Subtracting", "Subtrair", "Soustraire"),
				body: t(
					"Same denominator first. If the top fraction is smaller, **borrow one inch** (16/16): 10 1/8 − 3 3/4 = 9 18/16 − 3 12/16 = **6 3/8**.",
					"Mesmo denominador; se preciso, **empreste uma polegada** (16/16).",
					"Même dénominateur d’abord. Si la fraction du haut est plus petite, on **emprunte un pouce** (16/16) : 10 1/8 − 3 3/4 = 9 18/16 − 3 12/16 = **6 3/8**.",
				),
				scene: ex("frac_sub", 11),
			},
			quiz("math:frac_sub", 3),
			{
				type: "explain",
				title: t("Finding the centre", "Achar o centro", "Trouver le centre"),
				body: t(
					"Half of a measurement: halve the whole inches, and halve the fraction by **doubling its denominator**. 7 3/8 ÷ 2 = 3 1/2 + 3/16 = **3 11/16**.",
					"Metade: divida as polegadas e dobre o denominador da fração.",
					"La moitié d’une mesure : on divise les pouces entiers par 2, et la fraction en **doublant son dénominateur**. 7 3/8 ÷ 2 = 3 1/2 + 3/16 = **3 11/16**.",
				),
				scene: ex("frac_half", 5),
			},
			quiz("math:frac_half", 2),
		],
	},
	{
		id: "m1-convert",
		module: "math",
		unit: 1,
		title: t("Decimals and millimetres", "Decimais e milímetros", "Décimales et millimètres"),
		icon: "🔁",
		steps: [
			{
				type: "explain",
				title: t("Fraction ↔ decimal", "Fração ↔ decimal", "Fraction ↔ décimale"),
				body: t(
					"A fraction is a division: 3/8 = 3 ÷ 8 = **0,375**. Back: multiply the decimal part by 16 to count sixteenths (0,6875 × 16 = 11 → **11/16**), then simplify.",
					"Uma fração é uma divisão: 3/8 = 0,375. De volta: × 16 para contar dezesseis avos.",
					"Une fraction est une division : 3/8 = 3 ÷ 8 = **0,375**. Dans l’autre sens, on multiplie la partie décimale par 16 pour compter les seizièmes (0,6875 × 16 = 11 → **11/16**), puis on simplifie.",
				),
				scene: ex("dec_frac", 3),
			},
			quiz("math:frac_dec", 2),
			quiz("math:dec_frac", 2),
			{
				type: "explain",
				title: t("Inches ↔ millimetres", "Polegadas ↔ milímetros", "Pouces ↔ millimètres"),
				body: t(
					"**1 in = 25,4 mm** exactly. Inches → mm: × 25,4. Millimetres → inches: ÷ 25,4, then round to the nearest 1/16 in the shop.",
					"1 pol = 25,4 mm. Pol → mm: × 25,4. mm → pol: ÷ 25,4.",
					"**1 po = 25,4 mm** exactement. Pouces → mm : × 25,4. Millimètres → pouces : ÷ 25,4, puis on arrondit au 1/16 le plus proche à l’atelier.",
				),
				scene: ex("in_mm", 8),
			},
			quiz("math:in_mm", 2),
			quiz("math:mm_in", 2),
		],
	},
	{
		id: "m2-pmp",
		module: "math",
		unit: 2,
		title: t("Board feet", "Pés de tábua", "Calculer le PMP"),
		icon: "🪵",
		steps: [
			{
				type: "explain",
				title: t("What is a PMP?", "O que é o pé de tábua?", "Qu’est-ce que le PMP ?"),
				body: t(
					"Lumber is sold by the **board foot** (FR *pied mesure de planche*, PMP): a piece 12 × 12 × 1 in = **144 cubic inches** (C3 p. 88). It is computed on the **rough (nominal)** size, not the finished one.",
					"A madeira se vende por **pé de tábua**: 12 × 12 × 1 pol = 144 pol³, calculado na medida bruta.",
					"Le bois se vend au **pied mesure de planche** (PMP) : une pièce de 12 × 12 × 1 po = **144 po³** (C3 p. 88). On le calcule sur la dimension **brute (nominale)**, pas sur la dimension finie.",
				),
			},
			{
				type: "explain",
				title: t("The formula", "A fórmula", "La formule"),
				body: t(
					"**thickness × width × length (in) ÷ 144**. Example (C3): 1 × 4 × 24 in = 96 ÷ 144 = **0,667 PMP**. With the length in feet: thickness × width × length (ft) **÷ 12**.",
					"esp. × larg. × comp. (pol) ÷ 144; com o comprimento em pés, ÷ 12.",
					"**ép. × larg. × long. (po) ÷ 144**. Exemple du guide : 1 × 4 × 24 po = 96 ÷ 144 = **0,667 PMP**. Avec la longueur en pieds : ép. × larg. × long. (pi) **÷ 12**.",
				),
				scene: ex("pmp_one", 21),
			},
			quiz("math:pmp_one", 3),
			quiz("math:pmp_feet", 2),
			{
				type: "explain",
				title: t("A batch of pieces", "Um lote de peças", "Un lot de pièces"),
				body: t(
					"For identical pieces, compute one and multiply: 8 pieces of 1 1/4 × 3 5/8 × 25 3/16 in = **6,34 PMP** (C3).",
					"Peças iguais: calcule uma e multiplique.",
					"Pour des pièces identiques, on en calcule une et on multiplie : 8 pièces de 1 1/4 × 3 5/8 × 25 3/16 po = **6,34 PMP** (C3).",
				),
				scene: ex("pmp_many", 9),
			},
			quiz("math:pmp_many", 2),
		],
	},
	{
		id: "m4-geo",
		module: "math",
		unit: 4,
		title: t("Perimeter, area, volume", "Perímetro, área, volume", "Périmètre, aire, volume"),
		icon: "📐",
		steps: [
			{
				type: "explain",
				title: t("Perimeter: going around", "Perímetro: a volta", "Le périmètre : faire le tour"),
				body: t(
					"The **perimeter** is the length all around: edge banding for a top, molding for a frame. Rectangle: **2 × (length + width)**. Circle: **π × diameter** (π ≈ 3,1416).",
					"O **perímetro** é o comprimento em volta: retângulo 2 × (comp. + larg.), círculo π × diâmetro.",
					"Le **périmètre** est la longueur du tour : bande de chant d’un dessus, moulure d’un cadre. Rectangle : **2 × (longueur + largeur)**. Cercle : **π × diamètre** (π ≈ 3,1416).",
				),
				scene: ex("perimeter", 4),
			},
			quiz("math:perimeter", 3),
			{
				type: "explain",
				title: t("Area: the surface", "Área: a superfície", "L’aire : la surface"),
				body: t(
					"The **area** is the surface to finish, veneer or buy in sheets. Rectangle: **length × width**. In the shop: 1 ft² = 144 in², 1 m² = 1 000 000 mm². Circle: **π × radius²**.",
					"A **área** é a superfície: comp. × larg.; círculo π × raio².",
					"L’**aire** est la surface à finir, à plaquer ou à acheter en panneaux. Rectangle : **longueur × largeur**. À l’atelier : 1 pi² = 144 po², 1 m² = 1 000 000 mm². Cercle : **π × rayon²**.",
				),
				scene: ex("area", 6),
			},
			quiz("math:area", 3),
			{
				type: "explain",
				title: t("Odd-shaped pieces", "Peças irregulares", "Les pièces composées"),
				body: t(
					"Cut an odd shape into **rectangles, triangles and circle parts**, add their areas, and **take away** what is missing: here, the overall rectangle **−** the notch **−** the chamfer. A side marked **?** is the overall dimension minus the other parts of that side. The **perimeter** only follows the outline. In square feet: po² **÷ 144**.",
					"Divida a forma em **retângulos, triângulos e partes de círculo**, some as áreas e **subtraia** o que falta: o retângulo total **−** o entalhe **−** o chanfro. Um lado **?** é a cota total menos as outras partes. O **perímetro** segue só o contorno. Em pés quadrados: pol² ÷ 144.",
					"On découpe une forme irrégulière en **rectangles, triangles et parties de cercle**, on additionne leurs aires et on **soustrait** ce qui manque : ici, le rectangle hors tout **−** l’encoche **−** le chanfrein. Un côté marqué **?** vaut la cote hors tout moins les autres parties de ce côté. Le **périmètre** suit seulement le contour. En pieds carrés : po² **÷ 144**.",
				),
				scene: ex("composite", 7),
			},
			quiz("math:composite", 2),
			{
				type: "explain",
				title: t("Volume: the space inside", "Volume: o espaço", "Le volume : l’espace"),
				body: t(
					"The **volume** is length × width × height, all in the same unit: a drawer in litres (1 L = 1 dm³), a cabinet in m³ for shipping. A PMP is a volume too: 144 in³.",
					"O **volume** é comp. × larg. × alt.: gaveta em litros, móvel em m³.",
					"Le **volume** vaut longueur × largeur × hauteur, dans la même unité : un tiroir en litres (1 L = 1 dm³), un meuble en m³ pour la livraison. Le PMP est aussi un volume : 144 po³.",
				),
				scene: ex("volume", 13),
			},
			quiz("math:volume", 3),
		],
	},
	{
		id: "m2-debit",
		module: "math",
		unit: 2,
		title: t("The cutting list", "A lista de corte", "La liste de débit"),
		icon: "📋",
		steps: [
			{
				type: "explain",
				title: t("Finished and rough sizes", "Medidas finais e brutas", "Dimensions finies et brutes"),
				body: t(
					"The cutting list gives each part’s **finished** size (É × l × L) and its **rough** size, with allowances. Common values (C3 p. 90-91): length **+1/2 to 1 in**, width **+1/4 to 1/2 in**, and the thickness goes up to the next standard board **at least 1/4 in thicker** (3/4 finished → 4/4). Values vary by shop: ask.",
					"A lista dá a medida **final** e a **bruta** de cada peça: comp. +1/2 a 1 pol, larg. +1/4 a 1/2 pol, espessura no quarto seguinte.",
					"La liste de débit donne, pour chaque pièce, les dimensions **finies** (É × l × L) et **brutes**, avec les surplus. Valeurs courantes (C3 p. 90-91) : longueur **+1/2 à 1 po**, largeur **+1/4 à 1/2 po**, et l’épaisseur passe au standard de planche **d’au moins 1/4 po de plus** (3/4 fini → 4/4). Les valeurs varient selon l’entreprise : informez-vous.",
				),
				scene: ex("debit_rough", 17),
			},
			quiz("math:debit_thick", 2),
			quiz("math:debit_rough", 2),
			{
				type: "explain",
				title: t("Waste and ordering", "Perda e pedido", "La perte et la commande"),
				body: t(
					"Total the board feet **per thickness**, then add **20 to 30 % waste** (planning, grade, number of cuts). You order **whole board feet, rounded up**: 43 pmp + 28 % = 55,04 → **56 pmp** (C3 p. 98).",
					"Some os pés por espessura, acrescente 20 a 30 % e arredonde para cima.",
					"On totalise les PMP **par épaisseur**, puis on ajoute **20 à 30 % de perte** (planification, grade, nombre de traits de scie). On commande des **PMP entiers, arrondis vers le haut** : 43 pmp + 28 % = 55,04 → **56 pmp** (C3 p. 98).",
				),
				scene: ex("pmp_waste", 3),
			},
			quiz("math:pmp_waste", 2),
			quiz("math:debit_total", 2),
			{
				type: "explain",
				title: t("Cost and taxes", "Custo e impostos", "Le coût et les taxes"),
				body: t(
					"Cost = board feet × price per board foot. Then the Quebec taxes: **GST 5 % + QST 9,975 %**, both on the subtotal — shortcut **× 1,14975** (605,00 $ → 695,60 $). Round only at the end.",
					"Custo = pés × preço; impostos: × 1,14975.",
					"Coût = PMP × prix du PMP. Puis les taxes : **TPS 5 % + TVQ 9,975 %**, toutes deux sur le total partiel ; méthode rapide **× 1,14975** (605,00 $ → 695,60 $). On arrondit seulement à la fin.",
				),
				scene: ex("taxes", 2),
			},
			quiz("math:pmp_cost"),
			quiz("math:taxes", 2),
		],
	},
	{
		id: "m3-layout",
		module: "math",
		unit: 3,
		title: t("How many parts fit?", "Quantas peças cabem?", "Combien de pièces ?"),
		icon: "🧩",
		steps: [
			{
				type: "explain",
				title: t("The saw kerf counts", "O corte conta", "Le trait de scie compte"),
				body: t(
					"Every cut eats about **1/8 in**. A 7 1/2 in board does **not** give three 2 1/2 in parts: 3 × 2 1/2 + 2 × 1/8 = 7 3/4 in (C5 p. 192).",
					"Cada corte consome cerca de 1/8 pol: uma tábua de 7 1/2 não dá três peças de 2 1/2.",
					"Chaque trait de scie mange environ **1/8 po**. Une planche de 7 1/2 po ne donne **pas** trois pièces de 2 1/2 po : 3 × 2 1/2 + 2 × 1/8 = 7 3/4 po (C5 p. 192).",
				),
			},
			{
				type: "explain",
				title: t("Grain or no grain", "Com ou sem veio", "Avec ou sans le fil"),
				body: t(
					"In **solid wood**, a part’s **length always follows the grain**. **Veneered** or wood-look panels also respect the grain; **plain melamine and MDF** can be turned any way (C3 p. 93). Lay out the **longest parts first**, then the medium and short ones; parts under 12 in are paired (C5).",
					"Na madeira maciça, o comprimento segue o veio; melamina lisa e MDF podem girar. Primeiro as peças mais longas.",
					"En **bois massif**, la **longueur suit toujours le fil**. Les panneaux **plaqués** ou imitation bois respectent aussi le fil ; la **mélamine unie et le MDF** se placent dans n’importe quel sens (C3 p. 93). On trace d’abord les **pièces les plus longues**, puis les moyennes et les courtes ; les pièces de moins de 12 po sont jumelées (C5).",
				),
			},
			quiz("math:layout:board", 2),
			quiz("math:layout:sheet_grain"),
			quiz("math:layout:sheet_nograin", 2),
			quiz("math:sheets", 2),
			{
				type: "explain",
				title: t("Boards for a glued panel", "Tábuas para um painel", "Les planches d’un panneau collé"),
				body: t(
					"Glued panels use boards **3 1/2 to 4 1/2 in** wide: a 16 in panel = 16 ÷ 4 = **4 boards of 4 in** (C5 p. 224).",
					"Tábuas de 3 1/2 a 4 1/2 pol: 16 pol = 4 tábuas de 4.",
					"Un panneau collé se fait avec des planches de **3 1/2 à 4 1/2 po** : 16 po ÷ 4 = **4 planches de 4 po** (C5 p. 224).",
				),
				scene: ex("panel_boards", 1),
			},
			quiz("math:panel_boards", 2),
		],
	},
	{
		id: "m5-plans",
		module: "math",
		unit: 5,
		title: t("Scales, angles, proportions", "Escalas, ângulos, proporções", "Échelles, angles et proportions"),
		icon: "📐",
		steps: [
			{
				type: "explain",
				title: t("Feet and inches", "Pés e polegadas", "Pieds et pouces"),
				body: t(
					"On plans a **dash** separates feet from inches: **1'-2 3/4** = 1 ft 2 3/4 in = 14 3/4 in — it is not a subtraction (C3).",
					"O traço separa pés e polegadas: 1'-2 3/4 = 14 3/4 pol.",
					"Sur les plans, un **tiret** sépare les pieds des pouces : **1'-2 3/4** = 1 pi 2 3/4 po = 14 3/4 po ; ce n’est pas une soustraction (C3).",
				),
				scene: ex("ftin_in", 4),
			},
			quiz("math:ftin_in", 2),
			quiz("math:ftin_decft"),
			{
				type: "explain",
				title: t("Scales", "Escalas", "Les échelles"),
				body: t(
					"**1:5** means 1 unit on the drawing is 5 in reality. In the shop the cutting plan of a sheet is drawn at **1 in = 1 ft**, i.e. ×12 (C3 p. 93).",
					"1:5 = 1 no desenho, 5 na realidade; o plano de corte: 1 pol = 1 pé.",
					"**1:5** veut dire que 1 sur le dessin vaut 5 en réalité. À l’atelier, le plan de débitage d’un panneau se dessine à **1 po = 1 pi**, soit × 12 (C3 p. 93).",
				),
				scene: ex("scale", 6),
			},
			quiz("math:scale", 2),
			{
				type: "explain",
				title: t("The diagonal and 3-4-5", "A diagonal e o 3-4-5", "La diagonale et le 3-4-5"),
				body: t(
					"Pythagoras: **c² = a² + b²**. A 30-40-50 in (or 3-4-5 m) triangle is square: that’s how you square a large layout (C3). And a frame is square when its diagonals are equal.",
					"Pitágoras: c² = a² + b²; 3-4-5 dá um ângulo reto.",
					"Pythagore : **c² = a² + b²**. Un triangle 30-40-50 po (ou 3-4-5 m) est d’équerre : c’est ainsi qu’on équerre un grand tracé (C3). Et un cadre est d’équerre quand ses diagonales sont égales.",
				),
				scene: ex("pythag", 9),
			},
			quiz("math:pythag", 2),
			{
				type: "explain",
				title: t("Polygon angles", "Ângulos de polígonos", "Les angles des polygones"),
				body: t(
					"For a regular polygon of **n** sides: angle at the centre = **360° ÷ n** (pentagon 72°, hexagon 60°, octagon 45°); the interior angles add up to **(n − 2) × 180°** (C3).",
					"Ângulo central = 360° ÷ n; soma dos internos = (n − 2) × 180°.",
					"Pour un polygone régulier à **n** côtés : angle au centre = **360° ÷ n** (pentagone 72°, hexagone 60°, octogone 45°) ; les angles intérieurs totalisent **(n − 2) × 180°** (C3).",
				),
				scene: ex("polygon", 3),
			},
			quiz("math:polygon", 2),
			{
				type: "explain",
				title: t("Rule of three", "Regra de três", "La règle de trois"),
				body: t(
					"Find the value for **one**, then multiply: 900 board feet for 15 doors → 60 per door → **1 320** for 22 doors (C3).",
					"Ache para um e multiplique: 900 pés para 15 portas → 1 320 para 22.",
					"On cherche la valeur pour **un**, puis on multiplie : 900 pmp pour 15 portes → 60 par porte → **1 320 pmp** pour 22 portes (C3).",
				),
				scene: ex("rule3", 5),
			},
			quiz("math:rule3", 2),
		],
	},
];
