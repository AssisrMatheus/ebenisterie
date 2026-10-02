// Guided "Learn" course: units and lessons of the path (Duolingo path × Brilliant lessons).
// fr = Québec shop French following the CEMEQ guides of the DEP Ébénisterie 5352
// (face, chant, bout, arête, parement, fil, contrefil, sur dosse / faux quartier / sur quartier,
// duramen (bois parfait), aubier, cernes annuels, bois de printemps / bois d’été, feuillus
// hétérogènes / homogènes). PT (Brazil) false friend: cerne = heartwood, alburno = sapwood.

import type { L10n } from "#/lib/i18n";
import type { Lesson, Step, Unit } from "#/lib/learn/types";
import { PLANS_COURSE, PLANS_UNITS } from "./course-plans";
import { SAWING_COURSE, SAWING_UNITS } from "./course-sawing";
import { WOOD_COURSE, WOOD_UNITS } from "./course-wood";
import { KEY_COURSE, KEY_UNITS } from "./course-key";
import { TOOLS_COURSE, TOOLS_UNITS } from "./course-tools";
import { MATH_COURSE, MATH_UNITS } from "./course-math";
import { TERMS_COURSE, TERMS_UNITS } from "./course-terms";

const t = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });
const quiz = (itemKey: string, count?: number): Step => (count ? { type: "quiz", itemKey, count } : { type: "quiz", itemKey });

// ─────────────────────────────────────────────────────────────── shared option labels
const O = {
	face: t("A face", "Uma face", "Une face"),
	chant: t("An edge (chant)", "Um canto", "Un chant"),
	bout: t("The end grain (bout)", "O topo", "Le bout (bois de bout)"),
	flat: t("Flat-sawn", "Tangencial", "Sur dosse"),
	rift: t("Rift-sawn", "Semirradial", "Faux quartier"),
	quarter: t("Quartersawn", "Radial", "Sur quartier"),
	ringPorous: t("Ring-porous (heterogeneous)", "Porosidade em anel", "Feuillu hétérogène (zone poreuse)"),
	diffuse: t("Diffuse-porous (homogeneous)", "Porosidade difusa", "Feuillu homogène (pores diffus)"),
	softwood: t("Softwood", "Conífera (resinosa)", "Résineux"),
	a: t("A", "A", "A"),
	b: t("B", "B", "B"),
};

// ═══════════════════════════════════════════════════════════════════════ UNITS
const BASE_UNITS: Unit[] = [
	{
		module: "grain",
		index: 0,
		title: t("Surfaces of a piece", "As superfícies de uma peça", "Les surfaces d’une pièce"),
		goal: t(
			"Name face, edge, end and arris, and give dimensions in the right order.",
			"Nomear face, canto, topo e aresta, e dar as medidas na ordem certa.",
			"Nommer face, chant, bout et arête, et donner les dimensions dans le bon ordre.",
		),
	},
	{
		module: "grain",
		index: 1,
		title: t("The grain and its direction", "O veio e sua direção", "Le fil et sa direction"),
		goal: t(
			"See which way the fibres run, in a board and in an assembly.",
			"Ver para onde correm as fibras, numa peça e num conjunto.",
			"Voir dans quel sens vont les fibres, dans une planche et dans un assemblage.",
		),
	},
	{
		module: "grain",
		index: 2,
		title: t("Planing with the grain", "Aplainar a favor do veio", "Raboter dans le sens du fil"),
		goal: t(
			"Plane without tear-out, by hand and at the machines.",
			"Aplainar sem arrancar fibras, à mão e nas máquinas.",
			"Raboter sans arrachements, à la main et aux machines.",
		),
	},
	{
		module: "cuts",
		index: 0,
		title: t("From tree to board", "Da árvore à tábua", "De l’arbre à la planche"),
		goal: t(
			"Name every part of a log round and see how a log is sawn.",
			"Nomear cada parte de uma rodela e ver como se desdobra uma tora.",
			"Nommer chaque partie d’une rondelle et voir comment on débite une bille.",
		),
	},
	{
		module: "cuts",
		index: 1,
		title: t("Flat, rift, quarter", "Tangencial, semirradial, radial", "Dosse, faux quartier, quartier"),
		goal: t(
			"Read the ring angle on the end grain and name the cut.",
			"Ler o ângulo dos anéis no topo e nomear o corte.",
			"Lire l’angle des cernes sur le bout et nommer le débit.",
		),
	},
	{
		module: "cuts",
		index: 2,
		title: t("Special pieces", "Peças especiais", "Pièces particulières"),
		goal: t(
			"Spot mixed boards, pith boards, boxed hearts and slabs.",
			"Reconhecer tábuas mistas, com medula, medula encerrada e costaneiras.",
			"Repérer le débit mixte, la planche de cœur, le cœur enfermé et la croûte.",
		),
	},
	{
		module: "species",
		index: 0,
		title: t("Reading the pores", "Ler os poros", "Lire les pores"),
		goal: t(
			"Read a clean end grain with a lens: softwood, ring-porous or diffuse-porous.",
			"Ler um topo limpo com a lupa: conífera, porosidade em anel ou difusa.",
			"Lire un bout recoupé à la loupe : résineux, zone poreuse ou pores diffus.",
		),
	},
	{
		module: "species",
		index: 1,
		title: t("Rays, rings and colour", "Raios, anéis e cor", "Rayons, cernes et couleur"),
		goal: t(
			"Use ray fleck, ring lines and colour to name the species.",
			"Usar o espelhado, as linhas dos anéis e a cor para nomear a madeira.",
			"Utiliser la maillure, les lignes des cernes et la couleur pour nommer l’essence.",
		),
	},
	{
		module: "species",
		index: 2,
		title: t("Québec species", "As madeiras do Québec", "Les essences du Québec"),
		goal: t(
			"Tell apart the pairs everyone confuses.",
			"Distinguir os pares que todo mundo confunde.",
			"Distinguer les paires que tout le monde confond.",
		),
	},
];

// ═══════════════════════════════════════════════════════════════════════ GRAIN
const GRAIN: Lesson[] = [
	// ─────────────────────────────────────────── Unit 0 · Lesson 1
	{
		id: "g0-surfaces",
		module: "grain",
		unit: 0,
		title: t("Face, edge, end", "Face, canto, topo", "Face, chant, bout"),
		icon: "🪵",
		steps: [
			{
				type: "explain",
				title: t("The face", "A face", "La face"),
				body: t(
					"A board has two wide surfaces: the **faces**. The one you choose as reference, usually the nicest, is the **show face** (FR *parement*).",
					"Uma peça tem duas superfícies largas: as **faces**. A que você escolhe como referência, geralmente a mais bonita, é a **face principal** (FR *parement*).",
					"Une planche a deux grandes surfaces : les **faces**. Celle que vous choisissez comme référence, souvent la plus belle, c’est le **parement**.",
				),
				scene: { kind: "board", highlight: "face", view: "iso" },
			},
			{
				type: "tap",
				prompt: t("Tap a face.", "Toque numa face.", "Touchez une face."),
				scene: { kind: "board", view: "iso" },
				target: "face",
				explain: t(
					"The faces are the two widest surfaces of the board.",
					"As faces são as duas superfícies mais largas da peça.",
					"Les faces sont les deux plus grandes surfaces de la planche.",
				),
			},
			{
				type: "explain",
				title: t("The edge", "O canto", "Le chant"),
				body: t(
					"The two narrow, long surfaces are the **edges** (FR *chants*). They show the board’s thickness. At the jointer you dress an edge square to the show face.",
					"As duas superfícies estreitas e compridas são os **cantos** (FR *chants*). Mostram a espessura da peça. Na desempenadeira você desempena o canto no esquadro com a face.",
					"Les deux surfaces étroites et longues sont les **chants**. Ils montrent l’épaisseur de la planche. À la dégauchisseuse, on dresse un chant d’équerre avec le parement.",
				),
				scene: { kind: "board", highlight: "chant", view: "iso" },
			},
			{
				type: "tap",
				prompt: t("Tap an edge (chant).", "Toque num canto.", "Touchez un chant."),
				scene: { kind: "board", view: "iso" },
				target: "chant",
				explain: t(
					"The edges are long like the faces, but narrow: their width is the board’s thickness.",
					"Os cantos são compridos como as faces, mas estreitos: sua largura é a espessura da peça.",
					"Les chants sont longs comme les faces, mais étroits : leur largeur, c’est l’épaisseur de la planche.",
				),
			},
			{
				type: "explain",
				title: t("The end", "O topo", "Le bout"),
				body: t(
					"At each end the fibres are cut across: that is the **end grain** (FR *bout*, *bois de bout*). It’s the only surface where growth rings show as **arcs**.",
					"Em cada ponta as fibras são cortadas de través: é o **topo** (FR *bout*). É a única superfície onde os anéis de crescimento aparecem em **arcos**.",
					"À chaque extrémité, les fibres sont coupées en travers : c’est le **bout** (bois de bout). C’est la seule surface où les cernes annuels forment des **arcs**.",
				),
				scene: { kind: "board", highlight: "bout", view: "bout" },
			},
			{
				type: "tap",
				prompt: t("Tap the end grain (bout).", "Toque no topo.", "Touchez le bout."),
				scene: { kind: "board", view: "iso" },
				target: "bout",
				explain: t(
					"The end is where the board was crosscut: you see the rings, not long fibres.",
					"O topo é onde a peça foi destopada: você vê os anéis, não as fibras compridas.",
					"Le bout, c’est là où la planche a été tronçonnée : on y voit les cernes, pas les longues fibres.",
				),
			},
			{
				type: "explain",
				title: t("The arris", "A aresta", "L’arête"),
				body: t(
					"Where two surfaces meet you get a sharp line: the **arris** (FR *arête*). You often “break” it with a light chamfer so it won’t splinter.",
					"Onde duas superfícies se encontram há uma linha viva: a **aresta**. Muitas vezes você a “quebra” com um chanfro leve para não lascar.",
					"Là où deux surfaces se rencontrent, il y a une ligne vive : l’**arête**. On « casse les arêtes » d’un léger chanfrein pour éviter les éclats.",
				),
				scene: { kind: "board", highlight: "arete", view: "iso" },
			},
			{
				type: "tap",
				prompt: t("Tap an arris (arête).", "Toque numa aresta.", "Touchez une arête."),
				scene: { kind: "board", view: "iso" },
				target: "arete",
				explain: t(
					"An arris is a line, not a surface: the meeting of two surfaces.",
					"A aresta é uma linha, não uma superfície: o encontro de duas superfícies.",
					"L’arête est une ligne, pas une surface : la rencontre de deux surfaces.",
				),
			},
			{
				type: "match",
				prompt: t("Match each marker to its name.", "Ligue cada marcador ao seu nome.", "Associez chaque repère à son nom."),
				scene: { kind: "board", view: "iso" },
				pairs: [
					{ part: "face", label: t("Face", "Face", "Face") },
					{ part: "chant", label: t("Edge (chant)", "Canto", "Chant") },
					{ part: "bout", label: t("End grain (bout)", "Topo", "Bout") },
					{ part: "arete", label: t("Arris (arête)", "Aresta", "Arête") },
				],
			},
			{
				type: "choice",
				prompt: t(
					"You see nested arcs of rings and tiny holes. Which surface is it?",
					"Você vê arcos de anéis encaixados e furinhos. Que superfície é?",
					"Vous voyez des arcs de cernes emboîtés et de petits trous. Quelle surface est-ce ?",
				),
				scene: { kind: "board", view: "bout" },
				options: [O.face, O.bout, O.chant],
				answer: 1,
				explain: t(
					"Rings show as arcs and pores as holes only where the fibres are cut across: the end grain.",
					"Os anéis aparecem em arcos e os poros como furos só onde as fibras são cortadas de través: no topo.",
					"Les cernes en arcs et les pores en trous ne se voient que là où les fibres sont coupées en travers : sur le bout.",
				),
			},
			quiz("grain:naming:face"),
			quiz("grain:naming:chant"),
			quiz("grain:naming:bout"),
		],
	},

	// ─────────────────────────────────────────── Unit 0 · Lesson 2
	{
		id: "g0-dimensions",
		module: "grain",
		unit: 0,
		title: t("Measure and read a piece", "Medir e ler uma peça", "Mesurer et lire une pièce"),
		icon: "📏",
		steps: [
			{
				type: "explain",
				title: t("Thickness × width × length", "Espessura × largura × comprimento", "Épaisseur × largeur × longueur"),
				body: t(
					"Dimensions always go in this order: **thickness × width × length**. For example: 1 in × 4 in × 24 in.",
					"As medidas vão sempre nesta ordem: **espessura × largura × comprimento**. Por exemplo: 1 pol × 4 pol × 24 pol.",
					"Les dimensions se donnent toujours dans cet ordre : **épaisseur × largeur × longueur**. Par exemple : 1 po × 4 po × 24 po.",
				),
				scene: { kind: "board", view: "iso" },
			},
			{
				type: "choice",
				prompt: t(
					"A part is listed as 19 × 90 × 600 mm. What is the 90 mm?",
					"Uma peça está listada como 19 × 90 × 600 mm. O que são os 90 mm?",
					"Une pièce est notée 19 × 90 × 600 mm. Que représentent les 90 mm ?",
				),
				options: [
					t("The thickness", "A espessura", "L’épaisseur"),
					t("The width", "A largura", "La largeur"),
					t("The length", "O comprimento", "La longueur"),
				],
				answer: 1,
				explain: t(
					"Thickness first (19), then width (90), then length (600).",
					"Primeiro a espessura (19), depois a largura (90), depois o comprimento (600).",
					"D’abord l’épaisseur (19), puis la largeur (90), puis la longueur (600).",
				),
			},
			{
				type: "explain",
				title: t("Length follows the grain", "O comprimento segue o veio", "La longueur suit le fil"),
				body: t(
					"In solid wood, the **length** is always measured **along the grain** (FR *fil*), even when it is shorter than the width.",
					"Na madeira maciça, o **comprimento** é sempre medido **no sentido do veio**, mesmo quando é menor que a largura.",
					"En bois massif, la **longueur** se mesure toujours **dans le sens du fil**, même si elle est plus petite que la largeur.",
				),
				scene: { kind: "board", highlight: "chant", view: "face" },
			},
			{
				type: "predict",
				prompt: t(
					"This panel is 300 mm across the grain and 200 mm along it. What is its length?",
					"Este painel tem 300 mm de través ao veio e 200 mm no sentido do veio. Qual é o comprimento?",
					"Ce panneau mesure 300 mm en travers du fil et 200 mm dans le sens du fil. Quelle est sa longueur ?",
				),
				scene: { kind: "assembly", assembly: "cross_panel", reveal: false },
				options: [
					t("300 mm", "300 mm", "300 mm"),
					t("200 mm", "200 mm", "200 mm"),
					t("It depends on the show face", "Depende da face principal", "Ça dépend du parement"),
				],
				answer: 1,
				reveal: { kind: "assembly", assembly: "cross_panel", reveal: true },
				explain: t(
					"Length always follows the grain: 200 mm long, 300 mm wide.",
					"O comprimento sempre segue o veio: 200 mm de comprimento, 300 mm de largura.",
					"La longueur suit toujours le fil : 200 mm de long, 300 mm de large.",
				),
			},
			{
				type: "explain",
				title: t("Find the end by its rings", "Ache o topo pelos anéis", "Trouvez le bout par ses cernes"),
				body: t(
					"Not sure where the grain runs? Find the **end grain**: arcs of **growth rings**. The grain runs straight away from it, perpendicular to that surface.",
					"Na dúvida sobre o veio? Ache o **topo**: arcos de **anéis de crescimento**. O veio sai dele em linha reta, perpendicular a essa superfície.",
					"Pas sûr du sens du fil ? Trouvez le **bout** : des arcs de **cernes annuels**. Le fil part de là, perpendiculaire à cette surface.",
				),
				scene: { kind: "board", highlight: "bout", view: "bout" },
			},
			{
				type: "choice",
				prompt: t(
					"A block is almost a cube. How do you find its length?",
					"Um bloco é quase um cubo. Como achar o comprimento?",
					"Un bloc est presque cubique. Comment trouver sa longueur ?",
				),
				scene: { kind: "assembly", assembly: "block", reveal: false },
				options: [
					t("It’s the longest side", "É o lado mais comprido", "C’est le plus grand côté"),
					t("Find the surface with ring arcs: length runs perpendicular to it", "Ache a superfície com arcos de anéis: o comprimento é perpendicular a ela", "Trouvez la surface aux arcs de cernes : la longueur lui est perpendiculaire"),
					t("It’s measured on the show face", "É medido na face principal", "On la mesure sur le parement"),
				],
				answer: 1,
				explain: t(
					"The rings mark the end grain. Length is measured along the grain, so perpendicular to the end.",
					"Os anéis marcam o topo. O comprimento se mede no sentido do veio, ou seja, perpendicular ao topo.",
					"Les cernes marquent le bout. La longueur se mesure dans le sens du fil, donc perpendiculaire au bout.",
				),
			},
			{
				type: "explain",
				title: t("The show face", "A face principal", "Le parement"),
				body: t(
					"The **show face** (*parement*) is the reference face for machining, usually the nicer one that stays visible. You draw the **layout marks** on it, lightly.",
					"A **face principal** (*parement*) é a face de referência para a usinagem, geralmente a mais bonita, que fica aparente. Você traça nela os **sinais de marcação**, de leve.",
					"Le **parement** est la face de référence pour les usinages, souvent la belle face qui reste apparente. On y trace légèrement les **signes d’établissement**.",
				),
				scene: { kind: "board", highlight: "face", view: "face" },
			},
			{
				type: "choice",
				prompt: t("Which face do you choose as show face?", "Qual face você escolhe como face principal?", "Quelle face choisissez-vous comme parement ?"),
				options: [
					t("The best one: the reference that stays visible", "A melhor: a referência que fica aparente", "La plus belle : la référence qui restera apparente"),
					t("Always the bottom one", "Sempre a de baixo", "Toujours celle du dessous"),
					t("The one with the most knots", "A que tem mais nós", "Celle qui a le plus de nœuds"),
				],
				answer: 0,
				explain: t(
					"The show face is your machining reference and usually the face people will see.",
					"A face principal é sua referência de usinagem e geralmente a face que vai aparecer.",
					"Le parement sert de référence pour les usinages et c’est souvent la face qu’on verra.",
				),
			},
			{
				type: "explain",
				title: t("End grain behaves differently", "O topo se comporta diferente", "Le bois de bout se comporte autrement"),
				body: t(
					"End grain is harder to plane, drinks glue and finish like a bundle of straws, and **splinters at the far arris**. Plane it from both sides toward the middle.",
					"O topo é mais difícil de aplainar, bebe cola e acabamento como um feixe de canudos e **lasca na aresta de saída**. Aplaine dos dois lados para o meio.",
					"Le bois de bout se rabote plus difficilement, boit colle et finition comme un paquet de pailles et **éclate à l’arête de sortie**. Rabotez des deux côtés vers le centre.",
				),
				scene: { kind: "board", highlight: "bout", view: "iso" },
			},
			{
				type: "choice",
				prompt: t(
					"You plane an end straight across and the far corner splits off. How do you avoid it?",
					"Você aplaina um topo de um lado a outro e o canto de saída lasca. Como evitar?",
					"Vous rabotez un bout d’un seul trait et le coin de sortie éclate. Comment l’éviter ?",
				),
				options: [
					t("Plane from both edges toward the middle, or chamfer the far corner", "Aplainar das duas bordas para o meio, ou chanfrar o canto de saída", "Raboter des deux côtés vers le centre, ou chanfreiner le coin de sortie"),
					t("Plane faster", "Aplainar mais rápido", "Raboter plus vite"),
					t("Take a deeper pass", "Fazer uma passada mais funda", "Prendre une passe plus profonde"),
				],
				answer: 0,
				explain: t(
					"The fibres at the far arris have nothing behind them, so never finish a stroke there.",
					"As fibras na aresta de saída não têm apoio atrás, então nunca termine a passada ali.",
					"Les fibres de l’arête de sortie n’ont rien derrière elles : ne terminez jamais une passe à cet endroit.",
				),
			},
			quiz("grain:naming:bout", 2),
			quiz("grain:naming:face"),
		],
	},

	// ─────────────────────────────────────────── Unit 1 · Lesson 1
	{
		id: "g1-fibres",
		module: "grain",
		unit: 1,
		title: t("Fibres have a direction", "As fibras têm direção", "Les fibres ont un sens"),
		icon: "🧵",
		steps: [
			{
				type: "explain",
				title: t("The grain", "O veio", "Le fil"),
				body: t(
					"Wood is a bundle of long **fibres** running along the trunk. Their direction is the **grain** (FR *fil*). In a board it runs along the length.",
					"A madeira é um feixe de **fibras** compridas que seguem o tronco. A direção delas é o **veio** (FR *fil*). Numa peça, ele segue o comprimento.",
					"Le bois est un paquet de longues **fibres** qui suivent le tronc. Leur direction, c’est le **fil**. Dans une planche, il suit la longueur.",
				),
				scene: { kind: "planing", surface: "face", showFibres: true, animate: "none" },
			},
			{
				type: "choice",
				prompt: t(
					"Which cut runs along the grain?",
					"Qual corte segue o sentido do veio?",
					"Quelle coupe se fait dans le sens du fil ?",
				),
				options: [
					t("Ripping (FR délignage)", "Refilar (FR délignage)", "Le délignage"),
					t("Crosscutting (FR tronçonnage)", "Destopar (FR tronçonnage)", "Le tronçonnage"),
				],
				answer: 0,
				explain: t(
					"Ripping follows the grain; crosscutting goes across it.",
					"Refilar segue o veio; destopar corta de través.",
					"Le délignage est une coupe dans le sens du fil; le tronçonnage, une coupe en travers du fil.",
				),
			},
			{
				type: "explain",
				title: t("Strong along the grain", "Forte no sentido do veio", "Solide dans le sens du fil"),
				body: t(
					"Along the grain, wood is **4 to 6 times stronger** in compression than across it. That’s why legs and rails always have the grain along their length.",
					"No sentido do veio, a madeira é **4 a 6 vezes mais resistente** à compressão do que de través. Por isso pés e travessas têm sempre o veio no comprimento.",
					"Dans le sens axial, le bois est **de quatre à six fois plus résistant** en compression qu’en travers. Voilà pourquoi pieds et traverses ont le fil sur leur longueur.",
				),
				scene: { kind: "assembly", assembly: "leg_apron", reveal: true },
			},
			{
				type: "explain",
				title: t("Never perfectly straight", "Nunca perfeitamente reto", "Jamais parfaitement droit"),
				body: t(
					"A board is never sawn exactly parallel to its fibres. On the **edge**, the fibre lines slowly **climb toward one face** and dive away from the other.",
					"Uma peça nunca é serrada exatamente paralela às fibras. No **canto**, as linhas das fibras **sobem devagar para uma face** e mergulham da outra.",
					"Une planche n’est jamais sciée exactement parallèle à ses fibres. Sur le **chant**, les lignes du fil **montent lentement vers une face** et plongent de l’autre.",
				),
				scene: { kind: "planing", surface: "chant", showFibres: true, animate: "none" },
			},
			{
				type: "explain",
				title: t("The grain arrow", "A seta do veio", "La flèche du fil"),
				body: t(
					"In this game, the grain arrow points where the fibres **rise out of the show face**. Read it on the edge: follow a line the way it climbs toward that face.",
					"Neste jogo, a seta do veio aponta para onde as fibras **saem da face principal**. Leia no canto: siga uma linha no sentido em que ela sobe para essa face.",
					"Dans le jeu, la flèche du fil pointe là où les fibres **sortent du parement**. Lisez-la sur le chant : suivez une ligne dans le sens où elle monte vers le parement.",
				),
				scene: { kind: "planing", surface: "chant", showFibres: true, animate: "none" },
			},
			{
				type: "choice",
				prompt: t(
					"On the edge, a fibre line climbs toward the show face as it goes right. Where does the arrow point?",
					"No canto, uma linha sobe para a face principal indo para a direita. Para onde aponta a seta?",
					"Sur le chant, une ligne du fil monte vers le parement en allant vers la droite. Où pointe la flèche ?",
				),
				scene: { kind: "planing", surface: "chant", showFibres: true, animate: "none" },
				options: [
					t("To the right", "Para a direita", "Vers la droite"),
					t("To the left", "Para a esquerda", "Vers la gauche"),
					t("Straight out of the face", "Reto para fora da face", "Tout droit hors de la face"),
				],
				answer: 0,
				explain: t(
					"Going right, the fibres come out through the show face, so the arrow points right.",
					"Indo para a direita, as fibras saem pela face principal: a seta aponta para a direita.",
					"Vers la droite, les fibres sortent par le parement : la flèche pointe vers la droite.",
				),
			},
			{
				type: "explain",
				title: t("What the face tells you", "O que a face mostra", "Ce que la face vous dit"),
				body: t(
					"On a flat-sawn face you see **cathedrals**, and pore dashes stretched along the fibres. They give the **axis** of the grain at a glance; the edge gives its **sense**.",
					"Numa face tangencial você vê **catedrais** e riscos de poros esticados ao longo das fibras. Eles dão o **eixo** do veio num relance; o canto dá o **sentido**.",
					"Sur une face sur dosse, on voit des **cathédrales** et des traits de pores allongés selon les fibres. Ils donnent l’**axe** du fil d’un coup d’œil; le chant en donne le **sens**.",
				),
				scene: { kind: "cut", cut: "flat", species: "red_oak", view: "face" },
			},
			{
				type: "choice",
				prompt: t(
					"Which surface tells you most reliably where the fibres rise out of a face?",
					"Qual superfície mostra com mais certeza para onde as fibras saem de uma face?",
					"Quelle surface montre le plus sûrement où les fibres sortent d’une face ?",
				),
				options: [
					t("The adjacent edge", "O canto vizinho", "Le chant voisin"),
					t("The end grain", "O topo", "Le bout"),
					t("The face itself", "A própria face", "La face elle-même"),
				],
				answer: 0,
				explain: t(
					"The slope of the lines on the edge is the fibre slope relative to the face. The end shows the rings, not the slope along the length.",
					"A inclinação das linhas no canto é a inclinação das fibras em relação à face. O topo mostra os anéis, não a inclinação ao longo do comprimento.",
					"La pente des lignes du chant, c’est la pente des fibres par rapport à la face. Le bout montre les cernes, pas la pente sur la longueur.",
				),
			},
			quiz("grain:dir:board", 2),
			quiz("grain:dir:cross_panel"),
			quiz("grain:dir:block"),
		],
	},

	// ─────────────────────────────────────────── Unit 1 · Lesson 2
	{
		id: "g1-assemblies",
		module: "grain",
		unit: 1,
		title: t("Grain in an assembly", "O veio num conjunto", "Le fil dans un assemblage"),
		icon: "🪑",
		steps: [
			{
				type: "explain",
				title: t("Each piece, its own grain", "Cada peça, seu veio", "Chaque pièce, son fil"),
				body: t(
					"In an assembly, each piece keeps its own grain. Wood moves **a lot in width**, a little in thickness, and almost **nothing in length**. The design must let it move.",
					"Num conjunto, cada peça tem seu próprio veio. A madeira se movimenta **muito na largura**, pouco na espessura e quase **nada no comprimento**. O projeto deve deixá-la trabalhar.",
					"Dans un assemblage, chaque pièce garde son propre fil. Le bois bouge **beaucoup en largeur**, un peu en épaisseur et presque **rien en longueur**. La conception doit le laisser travailler.",
				),
				scene: { kind: "assembly", assembly: "frame", reveal: true },
			},
			{
				type: "choice",
				prompt: t(
					"Which dimension of a board changes the most with humidity?",
					"Qual dimensão de uma peça mais varia com a umidade?",
					"Quelle dimension d’une planche varie le plus avec l’humidité ?",
				),
				options: [
					t("Width", "Largura", "La largeur"),
					t("Thickness", "Espessura", "L’épaisseur"),
					t("Length", "Comprimento", "La longueur"),
				],
				answer: 0,
				explain: t(
					"Across the grain, in width, the movement is large; along the grain it is tiny.",
					"De través ao veio, na largura, o movimento é grande; no sentido do veio é mínimo.",
					"En travers du fil, dans la largeur, les variations sont importantes; dans le sens du fil, elles sont infimes.",
				),
			},
			{
				type: "predict",
				prompt: t(
					"A frame has stiles and rails. Which way does the grain run in each piece?",
					"Um quadro tem montantes e travessas. Para onde corre o veio em cada peça?",
					"Un cadre a des montants et des traverses. Dans quel sens va le fil de chaque pièce ?",
				),
				scene: { kind: "assembly", assembly: "frame", reveal: false },
				options: [
					t("Along the length of each piece", "No comprimento de cada peça", "Sur la longueur de chaque pièce"),
					t("The same way in all pieces", "Na mesma direção em todas", "Dans le même sens partout"),
					t("Across each piece", "De través em cada peça", "En travers de chaque pièce"),
				],
				answer: 0,
				reveal: { kind: "assembly", assembly: "frame", reveal: true },
				explain: t(
					"Stiles run vertically, rails horizontally: each follows its own length for strength.",
					"Os montantes correm na vertical e as travessas na horizontal: cada um segue seu comprimento, pela resistência.",
					"Les montants vont à la verticale, les traverses à l’horizontale : chacun suit sa longueur, pour la solidité.",
				),
			},
			{
				type: "explain",
				title: t("Breadboard ends", "Travessas de topo", "Les emboîtures"),
				body: t(
					"In a panel with **breadboard ends** (FR *emboîtures*), the panel’s grain runs one way and the ends run **across** it. They keep it flat but must let it move in width.",
					"Num tampo com **travessas de topo** (FR *emboîtures*), o veio do painel corre num sentido e as travessas **de través**. Elas o mantêm plano, mas devem deixá-lo trabalhar na largura.",
					"Dans un panneau à **emboîtures**, le fil du panneau va dans un sens et les emboîtures **en travers**. Elles le gardent plat, mais doivent le laisser travailler en largeur.",
				),
				scene: { kind: "assembly", assembly: "breadboard", reveal: true },
			},
			{
				type: "predict",
				prompt: t(
					"How does the grain of a breadboard end run compared with the panel?",
					"Como corre o veio da travessa de topo em relação ao painel?",
					"Comment va le fil de l’emboîture par rapport au panneau ?",
				),
				scene: { kind: "assembly", assembly: "breadboard", reveal: false },
				options: [t("Parallel", "Paralelo", "Parallèle"), t("Perpendicular", "Perpendicular", "Perpendiculaire")],
				answer: 1,
				reveal: { kind: "assembly", assembly: "breadboard", reveal: true },
				explain: t(
					"The end runs across the panel’s grain; that’s why it is only glued in the middle.",
					"A travessa corre de través ao veio do painel; por isso só é colada no meio.",
					"L’emboîture est en travers du fil du panneau : c’est pourquoi on ne la colle qu’au centre.",
				),
			},
			{
				type: "explain",
				title: t("Plywood", "Compensado", "Le contreplaqué"),
				body: t(
					"**Plywood** is thin plies glued with their grain **crossed at 90°**. On the show face you only read the **top ply**: its grain is the one that counts.",
					"O **compensado** é feito de lâminas finas coladas com o veio **cruzado a 90°**. Na face principal você só lê a **lâmina de cima**: é o veio dela que conta.",
					"Le **contreplaqué** est fait de plis minces collés avec le fil **croisé à 90°**. Sur le parement, on ne lit que le **pli de surface** : c’est son fil qui compte.",
				),
				scene: { kind: "assembly", assembly: "plywood", reveal: true },
			},
			{
				type: "predict",
				prompt: t(
					"On plywood, whose grain do you read on the show face?",
					"No compensado, o veio de qual lâmina você lê na face principal?",
					"Sur un contreplaqué, quel fil lisez-vous sur le parement ?",
				),
				scene: { kind: "assembly", assembly: "plywood", reveal: false },
				options: [
					t("The top ply’s", "O da lâmina de cima", "Celui du pli de surface"),
					t("The core ply’s", "O da lâmina do meio", "Celui du pli central"),
					t("Plywood has no grain", "Compensado não tem veio", "Le contreplaqué n’a pas de fil"),
				],
				answer: 0,
				reveal: { kind: "assembly", assembly: "plywood", reveal: true },
				explain: t(
					"The plies alternate, but the surface ply is the one you see and plane.",
					"As lâminas se alternam, mas é a de cima que você vê e aplaina.",
					"Les plis alternent, mais c’est le pli de surface que vous voyez et que vous travaillez.",
				),
			},
			{
				type: "explain",
				title: t("End-grain board", "Tábua de topo", "Planche en bois de bout"),
				body: t(
					"In an **end-grain cutting board**, small blocks stand on end: the show face is **end grain**. The fibres come **straight out of the surface**, toward you.",
					"Numa **tábua de corte de topo**, pequenos blocos ficam em pé: a face principal é **topo**. As fibras saem **reto da superfície**, na sua direção.",
					"Dans une **planche à découper en bois de bout**, de petits blocs sont debout : le parement est du **bois de bout**. Les fibres sortent **tout droit de la surface**, vers vous.",
				),
				scene: { kind: "assembly", assembly: "end_grain_board", reveal: true },
			},
			{
				type: "choice",
				prompt: t(
					"On an end-grain board, where does the grain arrow point?",
					"Numa tábua de topo, para onde aponta a seta do veio?",
					"Sur une planche en bois de bout, où pointe la flèche du fil ?",
				),
				options: [
					t("Along the board’s length", "No comprimento da tábua", "Sur la longueur de la planche"),
					t("Across its width", "Na largura", "Sur sa largeur"),
					t("Straight out of the surface", "Reto para fora da superfície", "Tout droit hors de la surface"),
				],
				answer: 2,
				explain: t(
					"Each block stands on end, so its fibres are perpendicular to the top surface.",
					"Cada bloco está em pé, então suas fibras são perpendiculares à superfície.",
					"Chaque bloc est debout : ses fibres sont perpendiculaires à la surface.",
				),
			},
			quiz("grain:dir:frame"),
			quiz("grain:dir:breadboard"),
			quiz("grain:dir:plywood"),
			quiz("grain:dir:end_grain_board"),
		],
	},

	// ─────────────────────────────────────────── Unit 2 · Lesson 1
	{
		id: "g2-planing",
		module: "grain",
		unit: 2,
		title: t("Clean cut or tear-out", "Corte limpo ou arrancamento", "Coupe nette ou arrachement"),
		icon: "🪚",
		steps: [
			{
				type: "predict",
				prompt: t(
					"You plane a face. Ahead of the blade, the fibres dive into the wood. What happens?",
					"Você aplaina uma face. À frente da lâmina, as fibras mergulham na madeira. O que acontece?",
					"Vous rabotez une face. Devant le fer, les fibres plongent dans le bois. Que se passe-t-il ?",
				),
				scene: { kind: "planing", surface: "face", showFibres: true, animate: "none" },
				options: [
					t("A clean shaving", "Um cavaco limpo", "Un copeau net"),
					t("Tear-out", "Arrancamento", "Des arrachements"),
					t("No difference", "Nenhuma diferença", "Aucune différence"),
				],
				answer: 1,
				reveal: { kind: "planing", surface: "face", showFibres: true, animate: "against" },
				explain: t(
					"Wood splits a little ahead of the iron, along the fibres. If they dive, the split runs under the surface and rips out chunks: **tear-out**.",
					"A madeira racha um pouco à frente da lâmina, ao longo das fibras. Se elas mergulham, a fenda passa por baixo da superfície e arranca pedaços: **arrancamento**.",
					"Le bois se fend un peu devant le fer, le long des fibres. Si elles plongent, la fente passe sous la surface et arrache des morceaux : des **arrachements**.",
				),
			},
			{
				type: "explain",
				title: t("With the grain", "A favor do veio", "Dans le sens du fil"),
				body: t(
					"Plane the other way: the fibres **rise out** ahead of the iron, the split runs up into the shaving and the surface stays **clean**. Like stroking a cat the right way.",
					"Aplaine no outro sentido: as fibras **saem** à frente da lâmina, a fenda sobe para o cavaco e a superfície fica **limpa**. Como fazer carinho num gato a favor do pelo.",
					"Rabotez dans l’autre sens : les fibres **sortent** devant le fer, la fente file dans le copeau et la surface reste **nette**. Comme flatter un chat dans le sens du poil.",
				),
				scene: { kind: "planing", surface: "face", showFibres: true, animate: "with" },
			},
			{
				type: "choice",
				prompt: t(
					"Planing against the grain (FR à contrefil) means…",
					"Aplainar contra o veio significa…",
					"Raboter à contrefil, c’est…",
				),
				options: [
					t("Planing where the fibres dive into the surface", "Aplainar onde as fibras mergulham na superfície", "Raboter là où les fibres plongent dans la surface"),
					t("Planing along the length", "Aplainar no comprimento", "Raboter sur la longueur"),
					t("Planing the end grain", "Aplainar o topo", "Raboter le bout"),
				],
				answer: 0,
				explain: t(
					"Against the grain, the fibres dive ahead of the blade and get lifted out.",
					"Contra o veio, as fibras mergulham à frente da lâmina e são arrancadas.",
					"À contrefil, les fibres plongent devant le fer et sont soulevées.",
				),
			},
			{
				type: "explain",
				title: t("Read the edge, plane the face", "Leia o canto, aplaine a face", "Lisez le chant, rabotez la face"),
				body: t(
					"To plane a **face**, look at the **edge**: follow a fibre line the way it **climbs toward that face**. That’s your planing direction.",
					"Para aplainar uma **face**, olhe o **canto**: siga uma linha no sentido em que ela **sobe para essa face**. Esse é o sentido de aplainar.",
					"Pour raboter une **face**, regardez le **chant** : suivez une ligne du fil dans le sens où elle **monte vers cette face**. C’est votre sens de rabotage.",
				),
				scene: { kind: "planing", surface: "chant", showFibres: true, animate: "none" },
			},
			{
				type: "predict",
				prompt: t(
					"The edge lines climb toward the top face as they go right. You plane the top face toward the right. Result?",
					"As linhas do canto sobem para a face de cima indo para a direita. Você aplaina a face de cima para a direita. Resultado?",
					"Les lignes du chant montent vers la face du dessus en allant vers la droite. Vous rabotez cette face vers la droite. Résultat ?",
				),
				scene: { kind: "planing", surface: "chant", showFibres: true, animate: "none" },
				options: [t("Clean", "Limpo", "Net"), t("Tear-out", "Arrancamento", "Arrachements")],
				answer: 0,
				reveal: { kind: "planing", surface: "face", showFibres: true, animate: "with" },
				explain: t(
					"Going right, the fibres exit the top face ahead of the blade: the shaving lifts cleanly.",
					"Indo para a direita, as fibras saem da face de cima à frente da lâmina: o cavaco sai limpo.",
					"Vers la droite, les fibres sortent de la face devant le fer : le copeau se lève proprement.",
				),
			},
			{
				type: "explain",
				title: t("Flip the board, flip the rule", "Virou a peça, virou a regra", "Retournez la planche, inversez le sens"),
				body: t(
					"Turn the board over: the same lines now **dive** toward the new top face. The good direction reverses, so read it again for each face you plane.",
					"Vire a peça: as mesmas linhas agora **mergulham** em relação à nova face de cima. O bom sentido se inverte, então leia de novo para cada face.",
					"Retournez la planche : les mêmes lignes **plongent** maintenant par rapport à la nouvelle face du dessus. Le bon sens s’inverse : relisez-le pour chaque face.",
				),
				scene: { kind: "planing", surface: "chant", showFibres: true, animate: "none" },
			},
			{
				type: "choice",
				prompt: t(
					"Face A planed cleanly left to right. Now you plane face B, the opposite face. Which way?",
					"A face A saiu limpa da esquerda para a direita. Agora você aplaina a face B, a oposta. Em que sentido?",
					"La face A s’est rabotée proprement de gauche à droite. Vous rabotez maintenant la face B, l’opposée. Dans quel sens ?",
				),
				options: [
					t("Right to left", "Da direita para a esquerda", "De droite à gauche"),
					t("Left to right again", "De novo da esquerda para a direita", "Encore de gauche à droite"),
					t("Either way", "Qualquer sentido", "Peu importe"),
				],
				answer: 0,
				explain: t(
					"With straight runout, fibres that rise out of one face dive into the opposite one.",
					"Com inclinação simples, as fibras que saem de uma face mergulham na face oposta.",
					"Avec un fil simplement incliné, les fibres qui sortent d’une face plongent dans la face opposée.",
				),
			},
			{
				type: "explain",
				title: t("To plane an edge", "Para aplainar um canto", "Pour raboter un chant"),
				body: t(
					"Same trick, the other way around: to plane an **edge**, read the lines on the **face** and follow them where they climb toward that edge.",
					"O mesmo truque, ao contrário: para aplainar um **canto**, leia as linhas na **face** e siga-as para onde sobem em direção a esse canto.",
					"Même truc, à l’inverse : pour raboter un **chant**, lisez les lignes sur la **face** et suivez-les là où elles montent vers ce chant.",
				),
				scene: { kind: "planing", surface: "face", showFibres: true, animate: "none" },
			},
			{
				type: "choice",
				prompt: t(
					"How do you find the planing direction for an edge?",
					"Como achar o sentido de aplainar um canto?",
					"Comment trouver le sens de rabotage d’un chant ?",
				),
				options: [
					t("Read the lines on the adjacent face", "Ler as linhas na face vizinha", "Lire les lignes sur la face voisine"),
					t("Read the rings on the end", "Ler os anéis no topo", "Lire les cernes sur le bout"),
					t("Always plane toward the pith", "Sempre aplainar em direção à medula", "Toujours raboter vers la moelle"),
				],
				answer: 0,
				explain: t(
					"The neighbouring surface shows the fibre slope relative to the one you plane.",
					"A superfície vizinha mostra a inclinação das fibras em relação à que você aplaina.",
					"La surface voisine montre la pente des fibres par rapport à celle que vous rabotez.",
				),
			},
			quiz("grain:dir:board", 2),
			quiz("grain:dir:leg_apron"),
			quiz("grain:dir:cross_panel"),
		],
	},

	// ─────────────────────────────────────────── Unit 2 · Lesson 2
	{
		id: "g2-reversing",
		module: "grain",
		unit: 2,
		title: t("Reversing grain and machines", "Veio revesso e máquinas", "Fil qui change et machines"),
		icon: "⚙️",
		steps: [
			{
				type: "explain",
				title: t("When the grain reverses", "Quando o veio se inverte", "Quand le fil change de sens"),
				body: t(
					"Around **knots**, in **wavy grain** or **interlocked grain** (FR *contrefil*), the fibres change sense along the board. One stroke tears here, the other tears there.",
					"Em volta de **nós**, na **grã ondulada** ou **entrecruzada**, as fibras mudam de sentido ao longo da peça. Um sentido arranca aqui, o outro ali.",
					"Autour des **nœuds**, dans un **fil ondulé** ou à **contrefil**, les fibres changent de sens le long de la planche. Un sens arrache ici, l’autre là.",
				),
				scene: { kind: "planing", reversing: true, surface: "chant", showFibres: true, animate: "none" },
			},
			{
				type: "predict",
				prompt: t(
					"The grain reverses in the middle of this board. You plane it all in one direction. Result?",
					"O veio se inverte no meio desta peça. Você aplaina tudo num só sentido. Resultado?",
					"Le fil change de sens au milieu de cette planche. Vous la rabotez d’un seul sens. Résultat ?",
				),
				scene: { kind: "planing", reversing: true, surface: "chant", showFibres: true, animate: "none" },
				options: [
					t("Clean everywhere", "Limpo em tudo", "Net partout"),
					t("Tear-out on one zone", "Arrancamento numa zona", "Des arrachements sur une zone"),
					t("Tear-out everywhere", "Arrancamento em tudo", "Des arrachements partout"),
				],
				answer: 1,
				reveal: { kind: "planing", reversing: true, surface: "face", showFibres: true, animate: "against" },
				explain: t(
					"One zone is with the grain and cuts clean; the other is against it and tears.",
					"Uma zona está a favor do veio e sai limpa; a outra está contra e arranca.",
					"Une zone est dans le sens du fil et reste nette; l’autre est à contrefil et arrache.",
				),
			},
			{
				type: "explain",
				title: t("What to do", "O que fazer", "Que faire"),
				body: t(
					"Plane each zone **in its own direction**, skew the plane, take a **very fine pass** with a sharp iron, and finish with a **card scraper** (FR *racloir*).",
					"Aplaine cada zona **no seu sentido**, incline a plaina, faça uma **passada bem fina** com a lâmina afiada e termine com o **raspador** (FR *racloir*).",
					"Rabotez chaque zone **dans son sens**, biaisez le rabot, prenez une **passe très fine** avec un fer bien affûté, et finissez au **racloir**.",
				),
				scene: { kind: "planing", reversing: true, surface: "face", showFibres: true, animate: "with" },
			},
			{
				type: "choice",
				prompt: t(
					"Curly maple tears out in both directions. What is your best move?",
					"O bordo ondulado arranca nos dois sentidos. Qual a melhor solução?",
					"L’érable ondé arrache dans les deux sens. Quelle est la meilleure solution ?",
				),
				options: [
					t("Heavy passes to get it over with", "Passadas fundas para acabar logo", "Des passes profondes pour en finir"),
					t("Fine, sharp passes, then the scraper", "Passadas finas e afiadas, depois o raspador", "Des passes fines et affûtées, puis le racloir"),
					t("Sand across the grain", "Lixar de través ao veio", "Poncer en travers du fil"),
				],
				answer: 1,
				explain: t(
					"No direction is safe on curl, so limit the damage with a fine cut and let the scraper finish.",
					"Na grã ondulada nenhum sentido é seguro: limite o dano com passada fina e deixe o raspador terminar.",
					"Sur le fil ondulé, aucun sens n’est sûr : limitez les dégâts avec une passe fine et laissez le racloir finir.",
				),
			},
			{
				type: "explain",
				title: t("At the jointer", "Na desempenadeira", "À la dégauchisseuse"),
				body: t(
					"Your book’s rule for the **jointer**: the grain must **run down toward the back of the machine**. The knives then lay the fibres down instead of lifting them.",
					"A regra do livro para a **desempenadeira**: o veio deve **descer em direção ao fundo da máquina**. Assim as facas deitam a fibra em vez de levantá-la.",
					"La règle du guide à la **dégauchisseuse** : « le fil du bois doit **descendre vers l’arrière de la machine** ». Les couteaux couchent alors la fibre au lieu de la soulever.",
				),
				scene: { kind: "planing", surface: "face", showFibres: true, animate: "with" },
			},
			{
				type: "explain",
				title: t("At the thickness planer", "Na desengrossadeira", "À la raboteuse"),
				body: t(
					"For the **thickness planer**, the book says: the grain must **rise toward the back of the piece**. Same physics: the knives must cut with the grain, never against it.",
					"Para a **desengrossadeira**, o livro diz: o veio deve **subir em direção à traseira da peça**. A mesma física: as facas cortam a favor do veio, nunca contra.",
					"Pour la **raboteuse**, le guide dit : « le fil du bois doit **monter vers l’arrière de la pièce** ». Même physique : les couteaux coupent dans le sens du fil, jamais à contrefil.",
				),
				scene: { kind: "planing", surface: "face", showFibres: true, animate: "with" },
			},
			{
				type: "choice",
				prompt: t(
					"Besides feeding against the grain, what causes tear-out at the jointer?",
					"Além de passar contra o veio, o que causa arrancamento na desempenadeira?",
					"À part passer à contrefil, qu’est-ce qui cause des éclats à la dégauchisseuse ?",
				),
				options: [
					t("A deep pass, dull knives or fast feed", "Passada funda, facas cegas ou avanço rápido", "Une passe profonde, des couteaux usés ou une avance trop rapide"),
					t("A very light pass", "Uma passada muito leve", "Une passe très légère"),
					t("A slow feed", "Um avanço lento", "Une avance lente"),
				],
				answer: 0,
				explain: t(
					"All three make the fibres split ahead of the cut.",
					"Os três fazem as fibras rachar à frente do corte.",
					"Ces trois causes font éclater la fibre devant la coupe.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"The grain looks irregular and you’re not sure. What does the book suggest?",
					"O veio parece irregular e você não tem certeza. O que o livro sugere?",
					"Le fil semble irrégulier et vous hésitez. Que suggère le guide ?",
				),
				options: [
					t("A very fine test pass; if it chips, flip the board and try again", "Uma passada de teste bem fina; se lascar, vire a peça e tente de novo", "Un essai très fin; si ça éclate, retournez la planche et réessayez"),
					t("Feed faster", "Avançar mais rápido", "Avancer plus vite"),
					t("Take a deeper pass", "Fazer uma passada mais funda", "Prendre une passe plus profonde"),
				],
				answer: 0,
				explain: t(
					"A fine test pass costs almost nothing and tells you the right way.",
					"Uma passada de teste fina quase não custa nada e mostra o sentido certo.",
					"Un essai très fin ne coûte presque rien et vous donne le bon sens.",
				),
			},
			{
				type: "explain",
				title: t("Glued panels", "Painéis colados", "Les panneaux collés"),
				body: t(
					"In a **glued panel**, orient every board with its grain **the same way**. Otherwise one strip planes clean and its neighbour tears out.",
					"Num **painel colado**, oriente todas as peças com o veio **no mesmo sentido**. Senão uma tira sai limpa e a vizinha arranca.",
					"Dans un **panneau collé**, orientez toutes les pièces avec le fil **dans le même sens**. Sinon, une planche se rabote bien et sa voisine éclate.",
				),
				scene: { kind: "assembly", assembly: "cross_panel", reveal: true },
			},
			quiz("grain:dir:board:reversing", 2),
			quiz("grain:dir:board"),
			quiz("grain:dir:frame"),
		],
	},
];

// ═══════════════════════════════════════════════════════════════════════ CUTS
const CUTS: Lesson[] = [
	// ─────────────────────────────────────────── Unit 0 · Lesson 1
	{
		id: "c0-round",
		module: "cuts",
		unit: 0,
		title: t("The log round", "A rodela", "La rondelle"),
		icon: "🌳",
		steps: [
			{
				type: "explain",
				title: t("Bark", "Casca", "L’écorce"),
				body: t(
					"From outside in, first the **bark** (FR *écorce*). The outer bark protects the tree; the inner bark (FR *liber*) carries the sap down from the leaves.",
					"De fora para dentro, primeiro a **casca**. A casca externa protege a árvore; a interna (**líber**) leva a seiva das folhas para baixo.",
					"De l’extérieur vers le centre, d’abord l’**écorce**. L’écorce externe protège l’arbre; l’écorce interne (**liber**) fait descendre la sève des feuilles.",
				),
				scene: { kind: "log_round", species: "black_walnut", highlight: "bark" },
			},
			{
				type: "tap",
				prompt: t("Tap the bark.", "Toque na casca.", "Touchez l’écorce."),
				scene: { kind: "log_round", species: "black_walnut" },
				target: "bark",
				explain: t("The bark is the outermost ring of the round.", "A casca é o anel mais externo da rodela.", "L’écorce est la couronne la plus extérieure de la rondelle."),
			},
			{
				type: "explain",
				title: t("Cambium", "Câmbio", "Le cambium"),
				body: t(
					"Just under the bark lies a very thin living layer: the **cambium**. Every year it builds a new layer of wood.",
					"Logo sob a casca fica uma camada viva bem fina: o **câmbio**. Todo ano ele forma uma nova camada de madeira.",
					"Juste sous l’écorce se trouve une couche vivante très mince : le **cambium**. Chaque année, il forme une nouvelle couche de bois.",
				),
				scene: { kind: "log_round", species: "black_walnut", highlight: "cambium" },
			},
			{
				type: "predict",
				prompt: t(
					"The cambium adds a layer each year. Where is the youngest wood?",
					"O câmbio acrescenta uma camada por ano. Onde está a madeira mais nova?",
					"Le cambium ajoute une couche chaque année. Où est le bois le plus jeune ?",
				),
				scene: { kind: "log_round", species: "black_walnut", highlight: null },
				options: [
					t("Right under the bark", "Logo sob a casca", "Juste sous l’écorce"),
					t("At the centre", "No centro", "Au centre"),
					t("Evenly everywhere", "Igual em todo lugar", "Partout également"),
				],
				answer: 0,
				reveal: { kind: "log_round", species: "black_walnut", highlight: "sapwood" },
				explain: t(
					"The tree grows outward, so the newest rings are the outer ones: the **sapwood**.",
					"A árvore cresce para fora: os anéis mais novos são os de fora, o **alburno**.",
					"L’arbre croît vers l’extérieur : les cernes les plus jeunes sont à l’extérieur, dans l’**aubier**.",
				),
			},
			{
				type: "explain",
				title: t("Sapwood", "Alburno", "L’aubier"),
				body: t(
					"The last rings under the bark form the **sapwood** (FR *aubier*), usually paler. Raw sap rises through it. It turns into heartwood in about 4 to 20 years.",
					"Os últimos anéis sob a casca formam o **alburno**, geralmente mais claro. A seiva bruta sobe por ele. Vira cerne em cerca de 4 a 20 anos.",
					"Les derniers cernes sous l’écorce forment l’**aubier**, généralement plus pâle. La sève brute y monte. Il devient bois parfait en 4 à 20 ans environ.",
				),
				scene: { kind: "log_round", species: "black_walnut", highlight: "sapwood" },
			},
			{
				type: "explain",
				title: t("Heartwood", "Cerne", "Le duramen"),
				body: t(
					"Inside is the **heartwood** (FR *duramen*, *bois parfait*): inactive, often darker from tannins and resins. It’s the main mass of the trunk and gives it its strength.",
					"Por dentro fica o **cerne** (FR *duramen*): inativo, muitas vezes mais escuro por taninos e resinas. É a massa principal do tronco e lhe dá resistência.",
					"À l’intérieur, le **duramen** (bois parfait) : inactif, souvent plus foncé à cause des tanins et des résines. C’est la masse principale du tronc; il lui donne sa force.",
				),
				scene: { kind: "log_round", species: "black_walnut", highlight: "heartwood" },
			},
			{
				type: "tap",
				prompt: t("Tap the heartwood.", "Toque no cerne.", "Touchez le duramen."),
				scene: { kind: "log_round", species: "black_walnut" },
				target: "heartwood",
				explain: t(
					"In walnut the heartwood is the dark core; the pale band around it is sapwood.",
					"Na nogueira o cerne é o miolo escuro; a faixa clara em volta é o alburno.",
					"Dans le noyer, le duramen est le cœur foncé; la bande pâle autour, c’est l’aubier.",
				),
			},
			{
				type: "explain",
				title: t("Pith", "Medula", "La moelle"),
				body: t(
					"At the very centre, the **pith** (FR *moelle*): soft in a young tree, later just a small channel. Wood right around it is unstable and tends to check.",
					"Bem no centro, a **medula**: mole na árvore jovem, depois só um pequeno canal. A madeira em volta é instável e tende a rachar.",
					"Au centre, la **moelle** : molle chez le jeune arbre, puis un simple petit canal. Le bois qui l’entoure est instable et a tendance à gercer.",
				),
				scene: { kind: "log_round", species: "black_walnut", highlight: "pith" },
			},
			{
				type: "match",
				prompt: t("Match each marker to its part.", "Ligue cada marcador à sua parte.", "Associez chaque repère à sa partie."),
				scene: { kind: "log_round", species: "black_walnut" },
				pairs: [
					{ part: "bark", label: t("Bark", "Casca", "Écorce") },
					{ part: "cambium", label: t("Cambium", "Câmbio", "Cambium") },
					{ part: "sapwood", label: t("Sapwood", "Alburno", "Aubier") },
					{ part: "heartwood", label: t("Heartwood", "Cerne", "Duramen") },
					{ part: "pith", label: t("Pith", "Medula", "Moelle") },
				],
			},
			{
				type: "explain",
				title: t("The slab", "A costaneira", "La croûte"),
				body: t(
					"The first cut on a log removes the **slab** (FR *croûte*): one sawn face, **bark on its curved back**. It’s mostly sapwood and usually ends up as chips or firewood.",
					"O primeiro corte na tora tira a **costaneira**: uma face serrada e a **casca no dorso curvo**. É quase só alburno e costuma virar cavaco ou lenha.",
					"Le premier trait de scie enlève la **croûte** : une face sciée, l’**écorce sur le dos arrondi**. Surtout de l’aubier, elle finit en copeaux ou en bois de chauffage.",
				),
				scene: { kind: "cut", cut: "slab", species: "black_walnut", view: "bout" },
			},
			{
				type: "explain",
				title: t("The pith board", "A tábua com medula", "La planche de cœur"),
				body: t(
					"A board sawn right **through the pith** is a **pith board** (FR *planche de cœur*). On the end, two sets of arcs meet in the middle. Expect checks.",
					"Uma tábua serrada **pela medula** é uma **tábua com medula**. No topo, duas séries de arcos se encontram no meio. Espere rachaduras.",
					"Une planche sciée **en passant par la moelle** est une **planche de cœur**. Sur le bout, deux séries d’arcs se rejoignent au milieu. Attendez-vous à des gerces.",
				),
				scene: { kind: "cut", cut: "pith", species: "red_oak", view: "bout" },
			},
			quiz("cuts:slab"),
			quiz("cuts:pith"),
		],
	},

	// ─────────────────────────────────────────── Unit 0 · Lesson 2
	{
		id: "c0-sawing",
		module: "cuts",
		unit: 0,
		title: t("Rings, rays and sawing", "Anéis, raios e desdobro", "Cernes, rayons et débit"),
		icon: "🪓",
		steps: [
			{
				type: "explain",
				title: t("Growth rings", "Anéis de crescimento", "Les cernes annuels"),
				body: t(
					"Each year adds a **growth ring**: a wide, pale band of **earlywood** (spring), then a thin, dark band of **latewood** (summer). Count them to know the tree’s age.",
					"Cada ano acrescenta um **anel de crescimento**: uma faixa larga e clara de **lenho inicial** (primavera) e uma faixa fina e escura de **lenho tardio** (verão). Conte-os para saber a idade.",
					"Chaque année ajoute un **cerne annuel** : une large bande pâle de **bois de printemps**, puis un cercle mince et foncé de **bois d’été**. Comptez-les pour connaître l’âge de l’arbre.",
				),
				scene: { kind: "log_round", species: "red_oak", highlight: "rings" },
			},
			{
				type: "tap",
				prompt: t("Tap the growth rings.", "Toque nos anéis de crescimento.", "Touchez les cernes annuels."),
				scene: { kind: "log_round", species: "red_oak" },
				target: "rings",
				explain: t(
					"The rings are the concentric circles across the whole wood.",
					"Os anéis são os círculos concêntricos em toda a madeira.",
					"Les cernes sont les cercles concentriques sur tout le bois.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"In one ring, which part is thin and dark?",
					"Num anel, qual parte é fina e escura?",
					"Dans un cerne, quelle partie est mince et foncée ?",
				),
				options: [
					t("Earlywood (spring)", "Lenho inicial (primavera)", "Le bois de printemps"),
					t("Latewood (summer)", "Lenho tardio (verão)", "Le bois d’été"),
				],
				answer: 1,
				explain: t(
					"Earlywood is wide, pale and open; latewood is the thin, dense, darker band.",
					"O lenho inicial é largo, claro e poroso; o tardio é a faixa fina, densa e escura.",
					"Le bois de printemps est large, pâle et lâche; le bois d’été est le cercle mince, dense et foncé.",
				),
			},
			{
				type: "explain",
				title: t("Rays", "Raios", "Les rayons médullaires"),
				body: t(
					"Fine pale lines run like wheel spokes from the pith to the bark: the **rays**. They move food sideways. Very visible in **oak** and **beech**.",
					"Linhas finas e claras vão como raios de roda da medula até a casca: os **raios**. Levam alimento na horizontal. Muito visíveis no **carvalho** e na **faia**.",
					"De fins traits pâles vont comme des rayons de roue de la moelle à l’écorce : les **rayons médullaires**. Ils font circuler la sève à l’horizontale. Très visibles dans le **chêne** et le **hêtre**.",
				),
				scene: { kind: "log_round", species: "red_oak", highlight: "rays" },
			},
			{
				type: "choice",
				prompt: t("Rays run…", "Os raios correm…", "Les rayons médullaires vont…"),
				options: [
					t("From the pith toward the bark", "Da medula para a casca", "De la moelle vers l’écorce"),
					t("Around the tree, like the rings", "Em volta, como os anéis", "Autour de l’arbre, comme les cernes"),
					t("Only along the trunk", "Só ao longo do tronco", "Seulement le long du tronc"),
				],
				answer: 0,
				explain: t(
					"Rays are radial: they cross the rings at right angles.",
					"Os raios são radiais: cruzam os anéis em ângulo reto.",
					"Les rayons sont radiaux : ils traversent les cernes à angle droit.",
				),
			},
			{
				type: "explain",
				title: t("Flat sawing", "Desdobro tangencial", "Le sciage sur dosse"),
				body: t(
					"The mill saws the log **board after board** with parallel cuts: **flat sawing** (FR *sciage sur dosse*, *en plot*). Fast, with little waste.",
					"A serraria corta a tora **tábua após tábua** com cortes paralelos: o **desdobro tangencial** (FR *sciage sur dosse*). Rápido e com pouca perda.",
					"La scierie débite la bille **planche après planche** par traits parallèles : le **sciage sur dosse** (en plot). Rapide, peu de perte.",
				),
				scene: { kind: "log_to_board", species: "red_oak", highlight: null, animate: "none" },
			},
			{
				type: "predict",
				prompt: t(
					"In flat sawing, where do you get boards whose rings stand upright (quartersawn)?",
					"No desdobro tangencial, onde saem tábuas com anéis em pé (radiais)?",
					"Dans un sciage en plot, d’où viennent les planches aux cernes debout (sur quartier) ?",
				),
				scene: { kind: "log_to_board", species: "red_oak", highlight: null, animate: "none" },
				options: [
					t("Near the bark", "Perto da casca", "Près de l’écorce"),
					t("Near the centre", "Perto do centro", "Près du centre"),
					t("Nowhere", "Em lugar nenhum", "Nulle part"),
				],
				answer: 1,
				reveal: { kind: "log_to_board", species: "red_oak", highlight: "quarter", animate: "extract" },
				explain: t(
					"Near the pith the saw crosses the rings at close to 90°, so those boards are quartersawn.",
					"Perto da medula a serra cruza os anéis a quase 90°: essas tábuas são radiais.",
					"Près de la moelle, la scie coupe les cernes à près de 90° : ces planches sont sur quartier.",
				),
			},
			{
				type: "explain",
				title: t("Several grains in one log", "Vários desenhos numa tora", "Plusieurs grains dans une bille"),
				body: t(
					"Near the bark the saw runs almost parallel to the rings: **flat-sawn**. Near the centre, at about 90°: **quartersawn**. In between, around 45°: **rift-sawn**.",
					"Perto da casca a serra corre quase paralela aos anéis: **tangencial**. Perto do centro, a cerca de 90°: **radial**. No meio, a uns 45°: **semirradial**.",
					"Près de l’écorce, la scie passe presque parallèle aux cernes : **sur dosse**. Près du centre, vers 90° : **sur quartier**. Entre les deux, vers 45° : **faux quartier**.",
				),
				scene: { kind: "log_to_board", species: "red_oak", highlight: "flat", animate: "extract" },
			},
			{
				type: "tap",
				prompt: t("Tap the flat-sawn board.", "Toque na tábua tangencial.", "Touchez la planche sur dosse."),
				scene: { kind: "log_to_board", species: "red_oak", highlight: null, animate: "none" },
				target: "flat",
				explain: t(
					"Its face runs almost along the rings.",
					"Sua face corre quase ao longo dos anéis.",
					"Sa face suit presque les cernes.",
				),
			},
			{
				type: "tap",
				prompt: t("Tap the quartersawn board.", "Toque na tábua radial.", "Touchez la planche sur quartier."),
				scene: { kind: "log_to_board", species: "red_oak", highlight: null, animate: "none" },
				target: "quarter",
				explain: t(
					"Its face follows the rays, so the rings cross it at about 90°.",
					"Sua face segue os raios: os anéis a cruzam a cerca de 90°.",
					"Sa face suit les rayons : les cernes la coupent à environ 90°.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"Which method splits the log into quarters first, then saws along the rays?",
					"Qual método divide a tora em quartos e depois serra ao longo dos raios?",
					"Quelle méthode coupe d’abord la bille en quartiers, puis scie dans le sens des rayons ?",
				),
				options: [
					t("Quarter sawing", "Desdobro radial", "Le sciage sur quartier"),
					t("Flat sawing", "Desdobro tangencial", "Le sciage sur dosse"),
				],
				answer: 0,
				explain: t(
					"Quarter sawing wastes more wood but gives more stable boards.",
					"O desdobro radial perde mais madeira, mas dá tábuas mais estáveis.",
					"Le sciage sur quartier donne plus de pertes, mais des planches plus stables.",
				),
			},
			quiz("cuts:flat"),
			quiz("cuts:quarter"),
			quiz("cuts:slab"),
		],
	},

	// ─────────────────────────────────────────── Unit 1 · Lesson 1
	{
		id: "c1-angle",
		module: "cuts",
		unit: 1,
		title: t("The ring angle", "O ângulo dos anéis", "L’angle des cernes"),
		icon: "📐",
		steps: [
			{
				type: "explain",
				title: t("Read the end", "Leia o topo", "Lisez le bout"),
				body: t(
					"To name a cut, look at the **end grain** at mid-width and compare the rings with the **face**. The angle between them names the cut.",
					"Para nomear um corte, olhe o **topo** no meio da largura e compare os anéis com a **face**. O ângulo entre eles dá o nome do corte.",
					"Pour nommer un débit, regardez le **bout** au milieu de la largeur et comparez les cernes avec la **face**. L’angle entre eux donne le nom du débit.",
				),
				scene: { kind: "cut", cut: "flat", species: "red_oak", view: "bout", showAngle: true },
			},
			{
				type: "explain",
				title: t("Flat-sawn: 0–30°", "Tangencial: 0–30°", "Sur dosse : 0–30°"),
				body: t(
					"Rings lie almost **parallel to the face**, like a smile or a frown: **flat-sawn** (FR *sur dosse*).",
					"Anéis quase **paralelos à face**, como um sorriso ou uma careta: **tangencial**.",
					"Des cernes presque **parallèles à la face**, comme un sourire ou une moue : **sur dosse**.",
				),
				scene: { kind: "cut", cut: "flat", species: "red_oak", view: "bout", showAngle: true },
			},
			{
				type: "choice",
				prompt: t(
					"Here the rings stand almost upright. What angle range is it?",
					"Aqui os anéis estão quase em pé. Qual faixa de ângulo?",
					"Ici, les cernes sont presque debout. Quelle plage d’angle ?",
				),
				scene: { kind: "cut", cut: "quarter", species: "red_oak", view: "bout", showAngle: true },
				options: [t("0–30°", "0–30°", "0–30°"), t("30–60°", "30–60°", "30–60°"), t("60–90°", "60–90°", "60–90°")],
				answer: 2,
				explain: t(
					"Nearly perpendicular to the face: between 60 and 90°.",
					"Quase perpendiculares à face: entre 60 e 90°.",
					"Presque perpendiculaires à la face : entre 60 et 90°.",
				),
			},
			{
				type: "explain",
				title: t("Quartersawn: 60–90°", "Radial: 60–90°", "Sur quartier : 60–90°"),
				body: t(
					"Rings almost **perpendicular to the face**, like tight vertical lines on the end: **quartersawn** (FR *sur quartier*).",
					"Anéis quase **perpendiculares à face**, como linhas verticais apertadas no topo: **radial**.",
					"Des cernes presque **perpendiculaires à la face**, en traits verticaux serrés sur le bout : **sur quartier**.",
				),
				scene: { kind: "cut", cut: "quarter", species: "red_oak", view: "bout", showAngle: true },
			},
			{
				type: "predict",
				prompt: t(
					"Rings cross this end on a diagonal. Which cut is it?",
					"Os anéis cruzam este topo na diagonal. Que corte é?",
					"Les cernes traversent ce bout en diagonale. Quel débit est-ce ?",
				),
				scene: { kind: "cut", cut: "rift", species: "red_oak", view: "bout" },
				options: [O.flat, O.rift, O.quarter],
				answer: 1,
				reveal: { kind: "cut", cut: "rift", species: "red_oak", view: "bout", showAngle: true },
				explain: t(
					"About 45°: **rift-sawn**. Your book puts the faux quartier at 45°; the game accepts 30–60°.",
					"Cerca de 45°: **semirradial**. O livro coloca o faux quartier a 45°; o jogo aceita 30–60°.",
					"Environ 45° : **faux quartier**. Le guide le situe à 45°; le jeu accepte 30–60°.",
				),
			},
			{
				type: "tap",
				prompt: t("Tap the rift-sawn board.", "Toque na tábua semirradial.", "Touchez la planche de faux quartier."),
				scene: { kind: "log_to_board", species: "red_oak", highlight: null, animate: "none" },
				target: "rift",
				explain: t(
					"It sits between the centre and the bark, so its rings cross the face on a diagonal.",
					"Fica entre o centro e a casca: seus anéis cruzam a face na diagonal.",
					"Elle est entre le centre et l’écorce : ses cernes coupent la face en diagonale.",
				),
			},
			{
				type: "match",
				prompt: t("Match each board to its cut.", "Ligue cada tábua ao seu corte.", "Associez chaque planche à son débit."),
				scene: { kind: "log_to_board", species: "red_oak", highlight: null, animate: "none" },
				pairs: [
					{ part: "flat", label: O.flat },
					{ part: "rift", label: O.rift },
					{ part: "quarter", label: O.quarter },
				],
			},
			{
				type: "choice",
				prompt: t(
					"On the end, the rings make about 80° with the face. Which cut?",
					"No topo, os anéis fazem cerca de 80° com a face. Que corte?",
					"Sur le bout, les cernes font environ 80° avec la face. Quel débit ?",
				),
				options: [O.flat, O.rift, O.quarter],
				answer: 2,
				explain: t("Between 60 and 90°: quartersawn.", "Entre 60 e 90°: radial.", "Entre 60 et 90° : sur quartier."),
			},
			quiz("cuts:angle", 2),
			quiz("cuts:rift"),
			quiz("cuts:flat"),
		],
	},

	// ─────────────────────────────────────────── Unit 1 · Lesson 2
	{
		id: "c1-figure",
		module: "cuts",
		unit: 1,
		title: t("Cathedrals, stripes and fleck", "Catedrais, listras e espelhado", "Cathédrales, lignes et maillure"),
		icon: "⛪",
		steps: [
			{
				type: "predict",
				prompt: t(
					"Here is the end of a flat-sawn board. What pattern will its face show?",
					"Este é o topo de uma tábua tangencial. Que desenho a face vai mostrar?",
					"Voici le bout d’une planche sur dosse. Quel dessin montrera sa face ?",
				),
				scene: { kind: "cut", cut: "flat", species: "red_oak", view: "bout" },
				options: [
					t("Arches (cathedrals)", "Arcos (catedrais)", "Des arcs (cathédrales)"),
					t("Straight parallel lines", "Linhas retas paralelas", "Des lignes droites parallèles"),
					t("No pattern", "Nenhum desenho", "Aucun dessin"),
				],
				answer: 0,
				reveal: { kind: "cut", cut: "flat", species: "red_oak", view: "face" },
				explain: t(
					"The face slices each ring at a shallow angle, twice: nested **cathedrals** (flames).",
					"A face corta cada anel num ângulo raso, duas vezes: **catedrais** encaixadas.",
					"La face recoupe chaque cerne deux fois, sous un angle faible : des **cathédrales** (flammes) emboîtées.",
				),
			},
			{
				type: "explain",
				title: t("Cathedrals", "Catedrais", "Les cathédrales"),
				body: t(
					"**Cathedrals** mean flat-sawn. The **edges** of the same board, though, are nearly radial: they show straight lines.",
					"**Catedrais** indicam corte tangencial. Já os **cantos** da mesma tábua são quase radiais: mostram linhas retas.",
					"Des **cathédrales**, c’est du sur dosse. Par contre, les **chants** de la même planche sont presque radiaux : ils montrent des lignes droites.",
				),
				scene: { kind: "cut", cut: "flat", species: "red_oak", view: "face" },
			},
			{
				type: "explain",
				title: t("Quartersawn: stripes and fleck", "Radial: listras e espelhado", "Sur quartier : lignes et maillure"),
				body: t(
					"On a quartersawn face, rings show as **straight parallel stripes**. The face runs along the rays, so in oak they appear as shiny flakes: **ray fleck** (FR *maillure*).",
					"Na face radial, os anéis aparecem como **listras retas paralelas**. A face segue os raios, e no carvalho eles surgem como manchas brilhantes: o **espelhado** (FR *maillure*).",
					"Sur une face sur quartier, les cernes forment des **lignes droites parallèles**. La face suit les rayons : dans le chêne, ils forment des flammèches brillantes, la **maillure**.",
				),
				scene: { kind: "cut", cut: "quarter", species: "red_oak", view: "face" },
			},
			{
				type: "predict",
				prompt: t(
					"Which white oak board will show the biggest shiny ray fleck?",
					"Qual tábua de carvalho-branco vai mostrar o maior espelhado?",
					"Quelle planche de chêne blanc montrera la plus forte maillure ?",
				),
				scene: { kind: "log_to_board", species: "white_oak", highlight: null, animate: "none" },
				options: [O.flat, O.rift, O.quarter],
				answer: 2,
				reveal: { kind: "cut", cut: "quarter", species: "white_oak", view: "face" },
				explain: t(
					"Only the quartersawn face runs along the rays, so it cuts them lengthwise into big flakes.",
					"Só a face radial segue os raios e os corta no comprido, em grandes manchas.",
					"Seule la face sur quartier suit les rayons : elle les tranche en long, en grandes mailles.",
				),
			},
			{
				type: "explain",
				title: t("Rift: straight, little fleck", "Semirradial: reto, pouco espelhado", "Faux quartier : droit, peu de maillure"),
				body: t(
					"Rift faces show tight **straight lines** with little or no fleck. Face and edges look alike, which makes it ideal for **table legs**.",
					"Faces semirradiais mostram **linhas retas** apertadas, com pouco ou nenhum espelhado. Face e cantos ficam parecidos: ideal para **pés de mesa**.",
					"Le faux quartier montre des **lignes droites** et serrées, avec peu ou pas de maillure. Face et chants se ressemblent : idéal pour les **pattes de table**.",
				),
				scene: { kind: "cut", cut: "rift", species: "red_oak", view: "face" },
			},
			{
				type: "choice",
				prompt: t(
					"Oak face with straight lines, no fleck, rings at about 45° on the end. Which cut?",
					"Face de carvalho com linhas retas, sem espelhado, anéis a uns 45° no topo. Que corte?",
					"Face de chêne aux lignes droites, sans maillure, cernes vers 45° sur le bout. Quel débit ?",
				),
				scene: { kind: "cut", cut: "rift", species: "red_oak", view: "face" },
				options: [O.flat, O.rift, O.quarter],
				answer: 1,
				explain: t(
					"Straight lines rule out flat-sawn; no fleck and 45° point to rift.",
					"Linhas retas descartam o tangencial; sem espelhado e 45° indicam semirradial.",
					"Les lignes droites excluent le sur dosse; pas de maillure et 45° : faux quartier.",
				),
			},
			{
				type: "explain",
				title: t("Stability", "Estabilidade", "La stabilité"),
				body: t(
					"Wood shrinks about **twice as much along the rings** as across them. So a flat-sawn board moves more in width and **cups**; a quartersawn one stays flatter.",
					"A madeira contrai cerca de **duas vezes mais ao longo dos anéis** do que através deles. A tábua tangencial varia mais na largura e **encanoa**; a radial fica mais plana.",
					"Le bois se contracte environ **deux fois plus le long des cernes** qu’en travers. La planche sur dosse varie plus en largeur et **tuile**; celle sur quartier reste plus plane.",
				),
				scene: { kind: "cut", cut: "flat", species: "red_oak", view: "bout" },
			},
			{
				type: "predict",
				prompt: t(
					"This flat-sawn board dries. Which face turns concave?",
					"Esta tábua tangencial seca. Qual face fica côncava?",
					"Cette planche sur dosse sèche. Quelle face devient concave ?",
				),
				scene: { kind: "cut", cut: "flat", species: "red_oak", view: "bout" },
				options: [
					t("The bark-side face", "A face do lado da casca", "La face côté écorce"),
					t("The pith-side face", "A face do lado da medula", "La face côté cœur"),
				],
				answer: 0,
				reveal: { kind: "cut", cut: "flat", species: "red_oak", view: "iso" },
				explain: t(
					"The outer, longer rings shrink more, so the bark side pulls in and goes concave.",
					"Os anéis externos, mais longos, contraem mais: o lado da casca se fecha e fica côncavo.",
					"Les cernes extérieurs, plus longs, se contractent davantage : le côté écorce se referme et devient concave.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"Why does quartersawn wood cost more?",
					"Por que a madeira radial custa mais?",
					"Pourquoi le bois sur quartier coûte-t-il plus cher ?",
				),
				options: [
					t("More waste at the mill, but more stable boards", "Mais perda na serraria, mas tábuas mais estáveis", "Plus de pertes au sciage, mais des planches plus stables"),
					t("It only comes from old trees", "Só vem de árvores velhas", "Il vient seulement de vieux arbres"),
					t("It has no rays", "Não tem raios", "Il n’a pas de rayons"),
				],
				answer: 0,
				explain: t(
					"Following the rays wastes wood, but the boards cup less and move less in width.",
					"Seguir os raios gasta madeira, mas as tábuas encanoam menos e variam menos na largura.",
					"Suivre les rayons fait des pertes, mais les planches tuilent moins et varient moins en largeur.",
				),
			},
			quiz("cuts:quarter"),
			quiz("cuts:rift"),
			quiz("cuts:flat"),
			quiz("cuts:angle"),
		],
	},

	// ─────────────────────────────────────────── Unit 2 · Lesson 1
	{
		id: "c2-special",
		module: "cuts",
		unit: 2,
		title: t("Special pieces", "Peças especiais", "Pièces particulières"),
		icon: "🔍",
		steps: [
			{
				type: "explain",
				title: t("Mixed grain", "Corte misto", "Le débit mixte"),
				body: t(
					"A wide board sawn near the pith changes across its width: rings flat in the middle, **steeper toward the edges**. That’s **mixed grain** (FR *débit mixte*).",
					"Uma tábua larga serrada perto da medula muda ao longo da largura: anéis planos no meio, **mais inclinados nas bordas**. É o **corte misto**.",
					"Une planche large sciée près de la moelle change sur sa largeur : cernes à plat au centre, **redressés vers les chants**. C’est un **débit mixte**.",
				),
				scene: { kind: "cut", cut: "mixed", species: "red_oak", view: "bout", showAngle: true },
			},
			{
				type: "predict",
				prompt: t(
					"What will the face of this mixed board look like?",
					"Como será a face desta tábua mista?",
					"À quoi ressemblera la face de cette planche mixte ?",
				),
				scene: { kind: "cut", cut: "mixed", species: "red_oak", view: "bout" },
				options: [
					t("Cathedrals in the middle, straight lines near the edges", "Catedrais no meio, linhas retas perto das bordas", "Cathédrales au centre, lignes droites près des chants"),
					t("Straight lines all over", "Linhas retas em tudo", "Des lignes droites partout"),
					t("Cathedrals all over", "Catedrais em tudo", "Des cathédrales partout"),
				],
				answer: 0,
				reveal: { kind: "cut", cut: "mixed", species: "red_oak", view: "face" },
				explain: t(
					"Flat-sawn in the middle, rift to quarter at the sides: the look and the stability change across the board.",
					"Tangencial no meio, semirradial a radial nos lados: aspecto e estabilidade mudam na mesma tábua.",
					"Sur dosse au centre, faux quartier ou quartier sur les côtés : l’aspect et la stabilité varient dans la planche.",
				),
			},
			{
				type: "explain",
				title: t("Pith board, again", "Tábua com medula, de novo", "La planche de cœur, encore"),
				body: t(
					"Remember the **pith board**: the saw ran through the pith. On the face, a soft, darker line runs down the middle, often with small **checks** along it.",
					"Lembre da **tábua com medula**: a serra passou pela medula. Na face, uma linha mole e escura corre no meio, muitas vezes com pequenas **rachaduras**.",
					"Rappelez-vous la **planche de cœur** : la scie est passée par la moelle. Sur la face, une ligne tendre et plus foncée court au milieu, souvent avec de petites **gerces**.",
				),
				scene: { kind: "cut", cut: "pith", species: "red_oak", view: "face" },
			},
			{
				type: "choice",
				prompt: t(
					"On the end, two sets of arcs meet at a soft line in the middle. What piece?",
					"No topo, duas séries de arcos se encontram numa linha mole no meio. Que peça é?",
					"Sur le bout, deux séries d’arcs se rejoignent sur une ligne tendre au milieu. Quelle pièce ?",
				),
				scene: { kind: "cut", cut: "pith", species: "red_oak", view: "bout" },
				options: [
					t("Pith board", "Tábua com medula", "Planche de cœur"),
					t("Slab", "Costaneira", "Croûte"),
					O.rift,
				],
				answer: 0,
				explain: t(
					"The soft line is the pith; the arcs on each side belong to the same rings.",
					"A linha mole é a medula; os arcos de cada lado são dos mesmos anéis.",
					"La ligne tendre, c’est la moelle; les arcs de chaque côté sont les mêmes cernes.",
				),
			},
			{
				type: "explain",
				title: t("Boxed heart", "Medula encerrada", "Le cœur enfermé"),
				body: t(
					"A thick piece whose end shows **complete rings around the pith** has a **boxed heart** (FR *cœur enfermé*). It tends to check in a star pattern as it dries.",
					"Uma peça grossa cujo topo mostra **anéis completos em volta da medula** tem **medula encerrada**. Tende a rachar em estrela ao secar.",
					"Une pièce épaisse dont le bout montre des **cernes complets autour de la moelle** a un **cœur enfermé**. Elle a tendance à gercer en étoile au séchage.",
				),
				scene: { kind: "cut", cut: "boxed_heart", species: "red_oak", view: "bout" },
			},
			{
				type: "predict",
				prompt: t(
					"This post has full rings circling the pith. What will happen as it dries?",
					"Este pilar tem anéis completos em volta da medula. O que acontece ao secar?",
					"Ce poteau a des cernes complets autour de la moelle. Que se passera-t-il au séchage ?",
				),
				scene: { kind: "cut", cut: "boxed_heart", species: "red_oak", view: "bout" },
				options: [
					t("Radial checks from the pith", "Rachaduras radiais a partir da medula", "Des gerces radiales depuis la moelle"),
					t("Nothing: it’s the most stable piece", "Nada: é a peça mais estável", "Rien : c’est la pièce la plus stable"),
					t("It gets heavier", "Fica mais pesada", "Elle devient plus lourde"),
				],
				answer: 0,
				reveal: { kind: "cut", cut: "boxed_heart", species: "red_oak", view: "iso" },
				explain: t(
					"The rings shrink more around than across, and a closed ring can only relieve that by splitting.",
					"Os anéis contraem mais em volta do que através, e um anel fechado só alivia isso rachando.",
					"Les cernes se contractent plus sur leur tour qu’en travers; un cerne fermé ne peut que fendre.",
				),
			},
			{
				type: "explain",
				title: t("The slab, again", "A costaneira, de novo", "La croûte, encore"),
				body: t(
					"And the **slab**: one flat sawn face, **bark** on its curved back. On the end you see just one arc of rings, following the bark.",
					"E a **costaneira**: uma face plana serrada e a **casca** no dorso curvo. No topo você vê só arcos que seguem a casca.",
					"Et la **croûte** : une face sciée plane, l’**écorce** sur le dos arrondi. Sur le bout, les cernes suivent la courbe de l’écorce.",
				),
				scene: { kind: "cut", cut: "slab", species: "red_oak", view: "bout" },
			},
			{
				type: "choice",
				prompt: t(
					"Pith board or boxed heart: what’s the difference?",
					"Tábua com medula ou medula encerrada: qual a diferença?",
					"Planche de cœur ou cœur enfermé : quelle est la différence ?",
				),
				options: [
					t("Pith board: the pith is on a face. Boxed heart: it is enclosed, with full rings around it", "Tábua com medula: a medula está numa face. Medula encerrada: está dentro, com anéis completos em volta", "Planche de cœur : la moelle est sur une face. Cœur enfermé : elle est à l’intérieur, entourée de cernes complets"),
					t("There is no difference", "Não há diferença", "Aucune différence"),
					t("A boxed heart still has bark", "A medula encerrada ainda tem casca", "Le cœur enfermé a encore son écorce"),
				],
				answer: 0,
				explain: t(
					"Both contain the pith; what matters is whether the rings close around it.",
					"As duas contêm a medula; o que importa é se os anéis se fecham em volta dela.",
					"Les deux contiennent la moelle; ce qui compte, c’est si les cernes se referment autour.",
				),
			},
			quiz("cuts:mixed"),
			quiz("cuts:boxed_heart"),
			quiz("cuts:pith"),
			quiz("cuts:slab"),
		],
	},
];

// ═══════════════════════════════════════════════════════════════════════ SPECIES
const SPECIES: Lesson[] = [
	// ─────────────────────────────────────────── Unit 0 · Lesson 1
	{
		id: "s0-pores",
		module: "species",
		unit: 0,
		title: t("Hardwoods and softwoods", "Folhosas e coníferas", "Feuillus et résineux"),
		icon: "🔎",
		steps: [
			{
				type: "explain",
				title: t("Clean the end", "Limpe o topo", "Recoupez le bout"),
				body: t(
					"Saw marks hide everything. Pare a small patch of **end grain** with a sharp chisel, **wet it** a little, and look through a **10× hand lens**.",
					"As marcas de serra escondem tudo. Recorte um pedacinho do **topo** com um formão afiado, **molhe** um pouco e olhe com uma **lupa 10×**.",
					"Les traits de scie cachent tout. Recoupez une petite zone du **bout** au ciseau bien affûté, **mouillez-la** un peu et regardez à la **loupe 10×**.",
				),
				scene: { kind: "sample", species: "red_oak", view: "bout", loupe: true },
			},
			{
				type: "explain",
				title: t("Hardwoods have pores", "Folhosas têm poros", "Les feuillus ont des pores"),
				body: t(
					"**Hardwoods** (FR *feuillus*) have **pores**: vessels that carry sap. Cut across, they look like small holes on the end grain.",
					"As **folhosas** (FR *feuillus*) têm **poros**: vasos que levam a seiva. Cortados de través, parecem furinhos no topo.",
					"Les **feuillus** ont des **pores** : des vaisseaux qui transportent la sève. Coupés en travers, ils forment de petits trous sur le bout.",
				),
				scene: { kind: "sample", species: "red_oak", view: "bout", loupe: true, focus: "pores" },
			},
			{
				type: "explain",
				title: t("Softwoods have none", "Coníferas não têm", "Les résineux n’en ont pas"),
				body: t(
					"**Softwoods** (FR *résineux*) such as **white pine** have **no pores**. Under the lens the end looks like even felt, with a few tiny resin canals.",
					"As **coníferas** como o **pinho-branco** **não têm poros**. Na lupa o topo parece um feltro uniforme, com alguns canais de resina.",
					"Les **résineux** comme le **pin blanc** n’ont **pas de pores**. À la loupe, le bout ressemble à un feutre uniforme, avec quelques petits canaux résinifères.",
				),
				scene: { kind: "sample", species: "white_pine", view: "bout", loupe: true },
			},
			{
				type: "tap",
				prompt: t("Tap the softwood.", "Toque na conífera.", "Touchez le résineux."),
				scene: { kind: "compare", a: "red_oak", b: "white_pine", view: "bout", loupe: true, focus: "pores" },
				target: "b",
				explain: t(
					"B has no pores at all: white pine, a softwood. A is red oak, full of pores.",
					"B não tem poro nenhum: pinho-branco, uma conífera. A é carvalho-vermelho, cheio de poros.",
					"B n’a aucun pore : du pin blanc, un résineux. A est du chêne rouge, plein de pores.",
				),
			},
			{
				type: "explain",
				title: t("Soft doesn’t mean softwood", "Mole não quer dizer conífera", "Mou ne veut pas dire résineux"),
				body: t(
					"Careful: your book splits hardwoods into **hard** and **soft**. **Basswood** and **poplar** are soft hardwoods, but they still have (tiny) pores.",
					"Cuidado: o livro divide as folhosas em **duras** e **moles**. **Tília** e **tulipeiro** são folhosas moles, mas têm poros (minúsculos).",
					"Attention : le guide divise les feuillus en **bois durs** et **bois mous**. Le **tilleul** et le **peuplier** sont des feuillus mous, mais ils ont des pores (minuscules).",
				),
				scene: { kind: "sample", species: "basswood", view: "bout", loupe: true, focus: "pores" },
			},
			{
				type: "predict",
				prompt: t(
					"Pale, light and soft. Under the lens: no pores, only resin canals. Pine or basswood?",
					"Clara, leve e mole. Na lupa: sem poros, só canais de resina. Pinho ou tília?",
					"Pâle, léger et tendre. À la loupe : pas de pores, seulement des canaux résinifères. Pin blanc ou tilleul ?",
				),
				scene: { kind: "sample", species: "white_pine", view: "bout", loupe: true },
				options: [
					t("White pine", "Pinho-branco", "Pin blanc"),
					t("Basswood", "Tília", "Tilleul"),
				],
				answer: 0,
				reveal: { kind: "compare", a: "white_pine", b: "basswood", view: "bout", loupe: true, focus: "pores" },
				explain: t(
					"Basswood (B) is a hardwood with tiny diffuse pores. No pores plus resin canals means a softwood: white pine.",
					"A tília (B) é folhosa, com poros difusos minúsculos. Sem poros e com canais de resina: conífera, o pinho-branco.",
					"Le tilleul (B) est un feuillu à pores diffus minuscules. Pas de pores et des canaux résinifères : un résineux, le pin blanc.",
				),
			},
			{
				type: "explain",
				title: t("Ring-porous", "Porosidade em anel", "Zone poreuse"),
				body: t(
					"In **red oak**, a band of **big pores** marks the start of each ring, in the earlywood; then the latewood turns dense. That’s a **ring-porous** hardwood (FR *hétérogène*).",
					"No **carvalho-vermelho**, uma faixa de **poros grandes** marca o início de cada anel, no lenho inicial; depois o lenho tardio fica denso. É uma folhosa de **porosidade em anel**.",
					"Dans le **chêne rouge**, une bande de **gros pores** marque le début de chaque cerne, dans le bois de printemps; puis le bois d’été devient dense. C’est un feuillu **hétérogène** (zone poreuse).",
				),
				scene: { kind: "sample", species: "red_oak", view: "bout", loupe: true, focus: "pores" },
			},
			{
				type: "explain",
				title: t("Diffuse-porous", "Porosidade difusa", "Pores diffus"),
				body: t(
					"In **sugar maple**, pores are tiny and **evenly spread** across the ring: a **diffuse-porous** hardwood (FR *homogène*). Birch, beech and basswood work the same way.",
					"No **bordo-duro**, os poros são minúsculos e **espalhados por igual** no anel: folhosa de **porosidade difusa**. Bétula, faia e tília são assim também.",
					"Dans l’**érable à sucre**, les pores sont minuscules et **répartis également** dans le cerne : un feuillu **homogène** (pores diffus). Merisier, hêtre et tilleul aussi.",
				),
				scene: { kind: "sample", species: "sugar_maple", view: "bout", loupe: true, focus: "pores" },
			},
			{
				type: "tap",
				prompt: t("Tap the ring-porous wood.", "Toque na madeira de porosidade em anel.", "Touchez le feuillu à zone poreuse."),
				scene: { kind: "compare", a: "sugar_maple", b: "red_oak", view: "bout", loupe: true, focus: "pores" },
				target: "b",
				explain: t(
					"B (red oak) packs big pores at each ring start. A (sugar maple) spreads tiny ones evenly.",
					"B (carvalho-vermelho) junta poros grandes no início do anel. A (bordo) espalha poros minúsculos por igual.",
					"B (chêne rouge) groupe de gros pores au début du cerne. A (érable) répartit de minuscules pores partout.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"A clean end shows a distinct band of large pores at the start of each ring. Which group?",
					"Um topo limpo mostra uma faixa nítida de poros grandes no início de cada anel. Qual grupo?",
					"Un bout recoupé montre une bande nette de gros pores au début de chaque cerne. Quel groupe ?",
				),
				options: [O.ringPorous, O.diffuse, O.softwood],
				answer: 0,
				explain: t(
					"Large pores packed in the earlywood mean ring-porous: think oak or ash.",
					"Poros grandes juntos no lenho inicial: porosidade em anel, como carvalho ou freixo.",
					"De gros pores groupés dans le bois de printemps : zone poreuse, comme le chêne ou le frêne.",
				),
			},
			quiz("species:white_pine"),
			quiz("species:red_oak"),
			quiz("species:sugar_maple"),
		],
	},

	// ─────────────────────────────────────────── Unit 0 · Lesson 2
	{
		id: "s0-tyloses",
		module: "species",
		unit: 0,
		title: t("Open pores, plugged pores", "Poros abertos, poros obstruídos", "Pores ouverts, pores bouchés"),
		icon: "🛢️",
		steps: [
			{
				type: "predict",
				prompt: t(
					"Red and white oak are both ring-porous. Which one was used for watertight barrels?",
					"Carvalho-vermelho e branco têm porosidade em anel. Qual foi usado para barris estanques?",
					"Chêne rouge et chêne blanc sont tous deux à zone poreuse. Lequel servait aux tonneaux étanches ?",
				),
				scene: { kind: "compare", a: "red_oak", b: "white_oak", view: "bout", loupe: true },
				options: [t("A, red oak", "A, carvalho-vermelho", "A, chêne rouge"), t("B, white oak", "B, carvalho-branco", "B, chêne blanc")],
				answer: 1,
				reveal: { kind: "compare", a: "red_oak", b: "white_oak", view: "bout", loupe: true, focus: "pores" },
				explain: t(
					"White oak’s big pores are plugged, so liquid can’t run along them.",
					"Os poros grandes do carvalho-branco são obstruídos: o líquido não passa por eles.",
					"Les gros pores du chêne blanc sont bouchés : le liquide ne peut pas y circuler.",
				),
			},
			{
				type: "explain",
				title: t("Tyloses", "Tilos", "Les thylles"),
				body: t(
					"In **white oak**, the big pores of the heartwood are filled with shiny **tyloses**: plugged pores. In **red oak** they stay **open**, about 0.5 mm wide.",
					"No **carvalho-branco**, os poros grandes do cerne são cheios de **tilos** brilhantes: poros obstruídos. No **carvalho-vermelho** eles ficam **abertos**, com cerca de 0,5 mm.",
					"Dans le **chêne blanc**, les gros pores du duramen sont remplis de **thylles** brillantes : des pores bouchés. Dans le **chêne rouge**, ils restent **ouverts**, d’environ 0,5 mm.",
				),
				scene: { kind: "compare", a: "red_oak", b: "white_oak", view: "bout", loupe: true, focus: "pores" },
			},
			{
				type: "tap",
				prompt: t("Tap the oak with open pores.", "Toque no carvalho de poros abertos.", "Touchez le chêne aux pores ouverts."),
				scene: { kind: "compare", a: "white_oak", b: "red_oak", view: "bout", loupe: true, focus: "pores" },
				target: "b",
				explain: t(
					"Red oak (B): empty, open pores. White oak (A): pores plugged by tyloses.",
					"Carvalho-vermelho (B): poros vazios e abertos. Carvalho-branco (A): poros obstruídos por tilos.",
					"Chêne rouge (B) : pores vides et ouverts. Chêne blanc (A) : pores bouchés par les thylles.",
				),
			},
			{
				type: "explain",
				title: t("What your book says", "O que o livro diz", "Ce que dit le guide"),
				body: t(
					"Your book: “Only white oak is quartersawn, and its pores are **closed**.” Red oak: “**open** pores of about 0.5 mm”.",
					"O livro: “Só o carvalho-branco é serrado radial, e seus poros são **fechados**.” Carvalho-vermelho: “poros **abertos** de cerca de 0,5 mm”.",
					"Le guide : « Seul le chêne blanc est débité sur quartier, et ses pores sont **fermés**. » Chêne rouge : « pores **ouverts** d’environ 0,5 mm ».",
				),
				scene: { kind: "sample", species: "white_oak", view: "bout", loupe: true, focus: "pores" },
			},
			{
				type: "choice",
				prompt: t("Why is white oak watertight?", "Por que o carvalho-branco é estanque?", "Pourquoi le chêne blanc est-il étanche ?"),
				options: [
					t("Its pores are plugged by tyloses", "Seus poros são obstruídos por tilos", "Ses pores sont bouchés par des thylles"),
					t("It has no pores", "Não tem poros", "Il n’a pas de pores"),
					t("It is a softwood", "É uma conífera", "C’est un résineux"),
				],
				answer: 0,
				explain: t(
					"It has big pores like red oak, but they are filled with tyloses.",
					"Ele tem poros grandes como o vermelho, mas cheios de tilos.",
					"Il a de gros pores comme le chêne rouge, mais ils sont remplis de thylles.",
				),
			},
			{
				type: "explain",
				title: t("Ash, another ring-porous wood", "Freixo, outra porosidade em anel", "Le frêne, autre zone poreuse"),
				body: t(
					"**White ash** is ring-porous too: rows of big **open** pores at each ring start, then a pale band. Very marked rings.",
					"O **freixo-branco** também tem porosidade em anel: fileiras de poros grandes **abertos** no início do anel e depois uma faixa clara. Anéis bem marcados.",
					"Le **frêne blanc** est aussi hétérogène : des rangées de gros pores **ouverts** au début de chaque cerne, puis une bande pâle. Accroissements marqués.",
				),
				scene: { kind: "sample", species: "white_ash", view: "bout", loupe: true, focus: "pores" },
			},
			{
				type: "explain",
				title: t("Semi-ring-porous walnut", "Nogueira: semi-em-anel", "Le noyer, entre les deux"),
				body: t(
					"**Black walnut** sits in between: big pores at the start of the ring that **shrink gradually**, with no sharp band. Your book files noyer with the homogeneous woods.",
					"A **nogueira-negra** fica no meio: poros grandes no início do anel que **diminuem aos poucos**, sem faixa nítida. O livro põe a nogueira entre as homogêneas.",
					"Le **noyer noir** est entre les deux : de gros pores en début de cerne qui **rapetissent graduellement**, sans bande nette. Le guide classe le noyer parmi les homogènes.",
				),
				scene: { kind: "sample", species: "black_walnut", view: "bout", loupe: true, focus: "pores" },
			},
			{
				type: "tap",
				prompt: t("Tap the diffuse-porous wood.", "Toque na madeira de porosidade difusa.", "Touchez le feuillu homogène (pores diffus)."),
				scene: { kind: "compare", a: "white_ash", b: "yellow_birch", view: "bout", loupe: true, focus: "pores" },
				target: "b",
				explain: t(
					"Yellow birch (B) has small pinhole pores spread evenly; ash (A) groups big ones in bands.",
					"A bétula-amarela (B) tem poros pequenos espalhados por igual; o freixo (A) junta poros grandes em faixas.",
					"Le merisier (B) a de petits pores en trous d’épingle répartis partout; le frêne (A) groupe de gros pores en bandes.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"Yellow birch pores are about 0.1 mm. Red oak pores are about…",
					"Os poros da bétula-amarela têm cerca de 0,1 mm. Os do carvalho-vermelho têm cerca de…",
					"Les pores du merisier font environ 0,1 mm. Ceux du chêne rouge font environ…",
				),
				options: [t("0.5 mm", "0,5 mm", "0,5 mm"), t("5 mm", "5 mm", "5 mm"), t("0.01 mm", "0,01 mm", "0,01 mm")],
				answer: 0,
				explain: t(
					"About 0.5 mm: big enough to see without a lens.",
					"Cerca de 0,5 mm: dá para ver sem lupa.",
					"Environ 0,5 mm : assez gros pour les voir sans loupe.",
				),
			},
			quiz("species:white_oak", 2),
			quiz("species:red_oak"),
		],
	},

	// ─────────────────────────────────────────── Unit 1 · Lesson 1
	{
		id: "s1-rays",
		module: "species",
		unit: 1,
		title: t("Ray fleck", "O espelhado", "La maillure"),
		icon: "✨",
		steps: [
			{
				type: "explain",
				title: t("Rays on the end", "Raios no topo", "Les rayons sur le bout"),
				body: t(
					"Remember the **rays**: fine pale lines from the pith outward. Cut lengthwise on a quartersawn face, they become **ray fleck** (FR *maillure*): shiny flakes.",
					"Lembre dos **raios**: linhas finas e claras que saem da medula. Cortados no comprido numa face radial, viram o **espelhado**: manchas brilhantes.",
					"Rappelez-vous les **rayons médullaires** : de fins traits pâles partant de la moelle. Tranchés en long sur une face sur quartier, ils forment la **maillure** : des mailles brillantes.",
				),
				scene: { kind: "sample", species: "red_oak", view: "bout", loupe: true, focus: "rays" },
			},
			{
				type: "predict",
				prompt: t(
					"On which surface will this oak show its big ray fleck?",
					"Em que superfície este carvalho vai mostrar o espelhado?",
					"Sur quelle surface ce chêne montrera-t-il sa forte maillure ?",
				),
				scene: { kind: "sample", species: "white_oak", view: "bout", focus: "rays" },
				options: [
					t("The quartersawn face, along the rays", "A face radial, ao longo dos raios", "La face sur quartier, dans le sens des rayons"),
					t("The flat-sawn face", "A face tangencial", "La face sur dosse"),
					t("The end grain", "O topo", "Le bout"),
				],
				answer: 0,
				reveal: { kind: "cut", cut: "quarter", species: "white_oak", view: "face" },
				explain: t(
					"The quartersawn face runs along the rays and slices them lengthwise into flakes.",
					"A face radial segue os raios e os corta no comprido, em manchas.",
					"La face sur quartier suit les rayons et les tranche en long, en mailles.",
				),
			},
			{
				type: "explain",
				title: t("Oak: strong fleck", "Carvalho: espelhado forte", "Le chêne : fortement maillé"),
				body: t(
					"Oak has the tallest rays: “strongly flecked on the quarter”, says your book. Big, irregular, shiny flakes cross the lines, even on a board’s edge.",
					"O carvalho tem os raios mais altos: “forte espelhado no radial”, diz o livro. Manchas grandes, irregulares e brilhantes cruzam as linhas, até no canto da tábua.",
					"Le chêne a les plus grands rayons : « fortement maillé sur quartier », dit le guide. De grandes mailles irrégulières et brillantes croisent les lignes, même sur le chant.",
				),
				scene: { kind: "sample", species: "red_oak", view: "chant", focus: "rays" },
			},
			{
				type: "explain",
				title: t("Ash: almost none", "Freixo: quase nada", "Le frêne : presque rien"),
				body: t(
					"**Ash** has oak-like pores but fine, discreet rays: just “fine fleck”. That’s the quickest way to tell ash from oak.",
					"O **freixo** tem poros como o carvalho, mas raios finos e discretos: só um “espelhado fino”. É o jeito mais rápido de separar freixo de carvalho.",
					"Le **frêne** a des pores comme le chêne, mais des rayons fins et discrets : une « fine maillure ». C’est la façon la plus rapide de les distinguer.",
				),
				scene: { kind: "compare", a: "red_oak", b: "white_ash", view: "chant", focus: "rays" },
			},
			{
				type: "tap",
				prompt: t("Tap the oak.", "Toque no carvalho.", "Touchez le chêne."),
				scene: { kind: "compare", a: "white_ash", b: "red_oak", view: "chant", focus: "rays" },
				target: "b",
				explain: t(
					"B shows big ray flakes: oak. A, with almost no fleck, is ash.",
					"B mostra grandes manchas de raios: carvalho. A, quase sem espelhado, é freixo.",
					"B montre de grandes mailles : du chêne. A, presque sans maillure, c’est du frêne.",
				),
			},
			{
				type: "explain",
				title: t("Beech: rays everywhere", "Faia: raios por toda parte", "Le hêtre : des rayons partout"),
				body: t(
					"**Beech** has no visible pores, but its rays show as **small dark dashes on every face**. Pale pinkish wood, with visible fleck on the quarter.",
					"A **faia** não tem poros visíveis, mas seus raios aparecem como **risquinhos escuros em todas as faces**. Madeira clara rosada, com espelhado visível no radial.",
					"Le **hêtre** n’a pas de pores visibles, mais ses rayons forment de **petits traits foncés sur toutes les faces**. Bois pâle rosé, maillure apparente sur quartier.",
				),
				scene: { kind: "sample", species: "american_beech", view: "face", focus: "rays" },
			},
			{
				type: "choice",
				prompt: t(
					"No visible pores, but small dark dashes all over the face. Which species?",
					"Sem poros visíveis, mas risquinhos escuros em toda a face. Qual madeira?",
					"Pas de pores visibles, mais de petits traits foncés sur toute la face. Quelle essence ?",
				),
				scene: { kind: "sample", species: "american_beech", view: "face" },
				options: [
					t("American beech", "Faia-americana", "Hêtre"),
					t("Sugar maple", "Bordo-duro", "Érable à sucre"),
					t("Red oak", "Carvalho-vermelho", "Chêne rouge"),
				],
				answer: 0,
				explain: t(
					"Ray dashes on every face with no visible pores: beech. Oak has big pores; maple’s fleck is much finer.",
					"Riscos de raios em todas as faces e sem poros visíveis: faia. O carvalho tem poros grandes; o espelhado do bordo é bem mais fino.",
					"Des traits de rayons partout, sans pores visibles : le hêtre. Le chêne a de gros pores; la maillure de l’érable est bien plus fine.",
				),
			},
			{
				type: "explain",
				title: t("Maple: fine fleck", "Bordo: espelhado fino", "L’érable : fine maillure"),
				body: t(
					"**Maple** also shows “fine fleck” on the quarter: many small, short flecks across the grain, much finer and paler than beech’s dashes.",
					"O **bordo** também mostra “espelhado fino” no radial: muitas manchinhas curtas de través, bem mais finas e claras que as da faia.",
					"L’**érable** montre aussi une « fine maillure » sur quartier : beaucoup de petites mailles courtes en travers du fil, plus fines et plus pâles que chez le hêtre.",
				),
				scene: { kind: "sample", species: "sugar_maple", view: "chant", focus: "rays" },
			},
			{
				type: "choice",
				prompt: t(
					"A ring-porous board looks like oak, but its quartersawn face has almost no fleck. Most likely?",
					"Uma tábua de porosidade em anel parece carvalho, mas a face radial quase não tem espelhado. O que é, provavelmente?",
					"Une planche à zone poreuse ressemble à du chêne, mais sa face sur quartier n’a presque pas de maillure. Qu’est-ce que c’est ?",
				),
				options: [
					t("White ash", "Freixo-branco", "Frêne blanc"),
					t("White oak", "Carvalho-branco", "Chêne blanc"),
					t("American beech", "Faia-americana", "Hêtre"),
				],
				answer: 0,
				explain: t(
					"Same pores as oak, but fine rays: ash.",
					"Mesmos poros do carvalho, mas raios finos: freixo.",
					"Les mêmes pores que le chêne, mais des rayons fins : le frêne.",
				),
			},
			quiz("species:white_ash"),
			quiz("species:american_beech"),
			quiz("species:red_oak"),
		],
	},

	// ─────────────────────────────────────────── Unit 1 · Lesson 2
	{
		id: "s1-colour",
		module: "species",
		unit: 1,
		title: t("Ring lines and colour", "Linhas dos anéis e cor", "Lignes des cernes et couleur"),
		icon: "🎨",
		steps: [
			{
				type: "explain",
				title: t("Maple: the dark ring line", "Bordo: a linha escura", "L’érable : la ligne foncée"),
				body: t(
					"On a flat-sawn face, **maple** shows a **thin, crisp, darker line** at each ring, on an even, creamy white colour.",
					"Numa face tangencial, o **bordo** mostra uma **linha fina, nítida e mais escura** em cada anel, sobre uma cor branco-creme uniforme.",
					"Sur une face sur dosse, l’**érable** montre une **ligne mince, nette et plus sombre** qui délimite chaque cerne, sur une couleur blanc crème plus unie.",
				),
				scene: { kind: "sample", species: "sugar_maple", view: "face", focus: "latewood" },
			},
			{
				type: "explain",
				title: t("Yellow birch: broad zones", "Bétula: zonas largas", "Le merisier : des zones larges"),
				body: t(
					"**Yellow birch** (FR *merisier*) has ring lines that are “**paler and less sharp**” than maple’s, and often **broad darker zones**. Its pinhole pores are visible.",
					"A **bétula-amarela** (FR *merisier*) tem linhas de anel “**mais claras e menos nítidas**” que as do bordo, e muitas vezes **zonas largas mais escuras**. Seus poros finos são visíveis.",
					"Le **merisier** (bouleau jaune) a des lignes « **plus pâles et moins nettes** » que celles de l’érable, et souvent des **zones plus foncées**. Ses pores en trous d’épingle se voient.",
				),
				scene: { kind: "sample", species: "yellow_birch", view: "face" },
			},
			{
				type: "tap",
				prompt: t("Tap the maple.", "Toque no bordo.", "Touchez l’érable."),
				scene: { kind: "compare", a: "sugar_maple", b: "yellow_birch", view: "face", focus: "latewood" },
				target: "a",
				explain: t(
					"A has crisp, thin ring lines on even cream: maple. B’s lines are soft and zoned: yellow birch.",
					"A tem linhas finas e nítidas sobre creme uniforme: bordo. As linhas de B são suaves e em zonas: bétula.",
					"A a des lignes minces et nettes sur un crème uni : l’érable. Les lignes de B sont floues, en zones : le merisier.",
				),
			},
			{
				type: "explain",
				title: t("Sapwood and heartwood", "Alburno e cerne", "Aubier et duramen"),
				body: t(
					"Remember: **sapwood** pale, **heartwood** darker. In **black walnut** the contrast is striking: grey-brown to chocolate heartwood, whitish sapwood.",
					"Lembre: **alburno** claro, **cerne** mais escuro. Na **nogueira-negra** o contraste chama atenção: cerne marrom-acinzentado a chocolate, alburno esbranquiçado.",
					"Rappel : **aubier** pâle, **duramen** plus foncé. Dans le **noyer noir**, le contraste saute aux yeux : duramen grisâtre à chocolat, aubier blanchâtre.",
				),
				scene: { kind: "sample", species: "black_walnut", view: "face", sapwood: true, focus: "sapwood" },
			},
			{
				type: "predict",
				prompt: t(
					"Butternut is walnut’s cousin. How do you think it looks?",
					"A nogueira-cinzenta é prima da nogueira-negra. Como você acha que ela é?",
					"Le noyer cendré est le cousin du noyer noir. À quoi ressemble-t-il, selon vous ?",
				),
				scene: { kind: "sample", species: "black_walnut", view: "face", sapwood: true },
				options: [
					t("Like a pale, light, soft walnut", "Como uma nogueira clara, leve e mole", "Comme un noyer pâle, léger et tendre"),
					t("Black and very heavy", "Preta e muito pesada", "Noir et très lourd"),
					t("White with no figure", "Branca sem desenho", "Blanc et sans dessin"),
				],
				answer: 0,
				reveal: { kind: "compare", a: "black_walnut", b: "butternut", view: "face" },
				explain: t(
					"Butternut (B) has walnut’s grain and pores, but in a light tan, and it is much softer.",
					"A nogueira-cinzenta (B) tem o desenho e os poros da nogueira, mas num castanho claro, e é bem mais mole.",
					"Le noyer cendré (B) a le dessin et les pores du noyer, mais en brun pâle, et il est beaucoup plus tendre.",
				),
			},
			{
				type: "tap",
				prompt: t("Tap the black walnut.", "Toque na nogueira-negra.", "Touchez le noyer noir."),
				scene: { kind: "compare", a: "butternut", b: "black_walnut", view: "face" },
				target: "b",
				explain: t(
					"B is dark chocolate-brown: black walnut. A, light tan, is butternut.",
					"B é marrom-chocolate: nogueira-negra. A, castanho claro, é nogueira-cinzenta.",
					"B est brun chocolat : le noyer noir. A, brun pâle, c’est le noyer cendré.",
				),
			},
			{
				type: "explain",
				title: t("Cherry: gum and patina", "Cerejeira: goma e pátina", "Le cerisier : gomme et patine"),
				body: t(
					"**Black cherry** is pinkish-brown and **darkens a lot in light**. Look for small dark streaks and flecks: **gum pockets**.",
					"A **cerejeira** é marrom-rosada e **escurece muito com a luz**. Procure pequenos riscos e manchas escuras: **bolsas de goma**.",
					"Le **cerisier** est brun rosé et **fonce beaucoup à la lumière**. Cherchez de petites traînées et taches foncées : les **poches de gomme**.",
				),
				scene: { kind: "sample", species: "black_cherry", view: "face", focus: "gum" },
			},
			{
				type: "choice",
				prompt: t(
					"Pale pinkish-brown when sawn, deep reddish-brown after months in the sun. Which species?",
					"Marrom-rosado claro ao serrar, marrom-avermelhado escuro depois de meses no sol. Qual madeira?",
					"Brun rosé pâle au sciage, brun rougeâtre foncé après des mois au soleil. Quelle essence ?",
				),
				options: [
					t("Black cherry", "Cerejeira-negra", "Cerisier"),
					t("Yellow birch", "Bétula-amarela", "Merisier"),
					t("Sugar maple", "Bordo-duro", "Érable à sucre"),
				],
				answer: 0,
				explain: t(
					"Cherry is famous for darkening quickly in light (patina).",
					"A cerejeira é famosa por escurecer rápido com a luz (pátina).",
					"Le cerisier est reconnu pour foncer rapidement à la lumière (patine).",
				),
			},
			{
				type: "explain",
				title: t("Poplar: a greenish heart", "Tulipeiro: cerne esverdeado", "Le tulipier : un cœur verdâtre"),
				body: t(
					"**Yellow poplar** (tulipwood) hides a **greenish** heartwood inside a **yellowish** sapwood. Soft, and often **fuzzy** after sanding.",
					"O **tulipeiro** esconde um cerne **esverdeado** dentro de um alburno **amarelado**. Mole e muitas vezes **felpudo** depois de lixar.",
					"Le **peuplier (tulipier)** cache un duramen **verdâtre** dans un aubier **différencié jaune**. Tendre, et souvent **pelucheux** au ponçage.",
				),
				scene: { kind: "sample", species: "poplar", view: "face", sapwood: true },
			},
			quiz("species:sugar_maple"),
			quiz("species:yellow_birch"),
			quiz("species:black_walnut"),
			quiz("species:black_cherry"),
		],
	},

	// ─────────────────────────────────────────── Unit 2 · Lesson 1
	{
		id: "s2-pale",
		module: "species",
		unit: 2,
		title: t("Pale look-alikes", "Parecidas claras", "Les sosies pâles"),
		icon: "🍁",
		steps: [
			{
				type: "explain",
				title: t("The classic pairs", "Os pares clássicos", "Les paires classiques"),
				body: t(
					"Your book warns about pairs often confused: **maple / yellow birch**, **white pine / basswood**, **mahogany / walnut**. Check colour, grain, weight, hardness, sometimes smell.",
					"O livro alerta para pares que se confundem: **bordo / bétula**, **pinho-branco / tília**, **mogno / nogueira**. Veja cor, desenho, peso, dureza e às vezes o cheiro.",
					"Le guide met en garde contre les paires souvent confondues : **érable / merisier**, **pin blanc / tilleul**, **acajou / noyer**. Vérifiez couleur, grain, poids, dureté, parfois l’odeur.",
				),
				scene: { kind: "compare", a: "sugar_maple", b: "yellow_birch", view: "face" },
			},
			{
				type: "predict",
				prompt: t(
					"Under the lens, which one shows tiny visible pinhole pores?",
					"Na lupa, qual mostra poros finos visíveis?",
					"À la loupe, lequel montre de petits pores visibles en trous d’épingle ?",
				),
				scene: { kind: "compare", a: "sugar_maple", b: "yellow_birch", view: "bout", loupe: true },
				options: [t("A, maple", "A, bordo", "A, érable"), t("B, yellow birch", "B, bétula", "B, merisier")],
				answer: 1,
				reveal: { kind: "compare", a: "sugar_maple", b: "yellow_birch", view: "bout", loupe: true, focus: "pores" },
				explain: t(
					"Yellow birch pores are about 0.1 mm and visible; maple’s are too small to see.",
					"Os poros da bétula têm cerca de 0,1 mm e se veem; os do bordo são pequenos demais.",
					"Les pores du merisier font environ 0,1 mm et se voient; ceux de l’érable sont trop fins.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"Even creamy colour, crisp dark ring lines, very hard. Maple or yellow birch?",
					"Cor creme uniforme, linhas escuras nítidas, muito dura. Bordo ou bétula?",
					"Couleur crème unie, lignes de cernes nettes et foncées, très dur. Érable ou merisier ?",
				),
				options: [t("Maple", "Bordo", "Érable"), t("Yellow birch", "Bétula-amarela", "Merisier")],
				answer: 0,
				explain: t(
					"Crisp ring lines on even cream point to maple; birch is zoned with softer lines.",
					"Linhas nítidas sobre creme uniforme indicam bordo; a bétula tem zonas e linhas suaves.",
					"Des lignes nettes sur un crème uni : l’érable. Le merisier a des zones et des lignes floues.",
				),
			},
			{
				type: "explain",
				title: t("White pine vs basswood", "Pinho-branco × tília", "Pin blanc ou tilleul"),
				body: t(
					"Both are pale, light and soft. **Basswood** is a hardwood: tiny diffuse pores, no figure. **White pine** has no pores, but resin, hard knots and a distinct sapwood.",
					"As duas são claras, leves e moles. A **tília** é folhosa: poros difusos minúsculos, sem desenho. O **pinho-branco** não tem poros, mas tem resina, nós duros e alburno distinto.",
					"Les deux sont pâles, légers et tendres. Le **tilleul** est un feuillu : pores diffus minuscules, sans dessin. Le **pin blanc** n’a pas de pores, mais de la résine, des nœuds durs et un aubier distinct.",
				),
				scene: { kind: "compare", a: "white_pine", b: "basswood", view: "bout", loupe: true, focus: "pores" },
			},
			{
				type: "tap",
				prompt: t("Tap the basswood.", "Toque na tília.", "Touchez le tilleul."),
				scene: { kind: "compare", a: "basswood", b: "white_pine", view: "bout", loupe: true, focus: "pores" },
				target: "a",
				explain: t(
					"A has tiny pores: basswood, a hardwood. B has none: white pine.",
					"A tem poros minúsculos: tília, uma folhosa. B não tem: pinho-branco.",
					"A a de minuscules pores : le tilleul, un feuillu. B n’en a pas : le pin blanc.",
				),
			},
			{
				type: "explain",
				title: t("Yellow poplar", "Tulipeiro", "Le tulipier"),
				body: t(
					"**Yellow poplar** is soft like basswood, but shows **green to brown** heartwood streaks and a fuzzy surface. Your book even notes a “rotten smell”!",
					"O **tulipeiro** é mole como a tília, mas mostra listras de cerne **verdes a marrons** e superfície felpuda. O livro até cita um “cheiro de podre”!",
					"Le **tulipier** est tendre comme le tilleul, mais montre des veines de duramen **vertes à brunes** et une surface pelucheuse. Le guide note même une « odeur de pourriture » !",
				),
				scene: { kind: "sample", species: "poplar", view: "face" },
			},
			{
				type: "choice",
				prompt: t(
					"Soft, light and pale, with greenish streaks. Which one?",
					"Mole, leve e clara, com listras esverdeadas. Qual é?",
					"Tendre, léger et pâle, avec des veines verdâtres. Lequel ?",
				),
				options: [
					t("Yellow poplar", "Tulipeiro", "Tulipier"),
					t("Basswood", "Tília", "Tilleul"),
					t("White pine", "Pinho-branco", "Pin blanc"),
				],
				answer: 0,
				explain: t(
					"Green in the heartwood is poplar’s signature.",
					"O verde no cerne é a marca do tulipeiro.",
					"Le vert dans le duramen, c’est la signature du tulipier.",
				),
			},
			{
				type: "explain",
				title: t("Weight and fingernail", "Peso e unha", "Le poids et l’ongle"),
				body: t(
					"Heft it and press a fingernail. **Maple, beech, yellow birch, oak**: hard and heavy. **Basswood, poplar, white pine**: light, and they dent easily.",
					"Sopese e aperte com a unha. **Bordo, faia, bétula, carvalho**: duros e pesados. **Tília, tulipeiro, pinho-branco**: leves e marcam fácil.",
					"Soupesez et enfoncez l’ongle. **Érable, hêtre, merisier, chêne** : durs et lourds. **Tilleul, peuplier, pin blanc** : légers et se marquent facilement.",
				),
				scene: { kind: "sample", species: "basswood", view: "face" },
			},
			{
				type: "choice",
				prompt: t(
					"Which of these is a “soft hardwood” in your book?",
					"Qual destas é uma “folhosa mole” no livro?",
					"Lequel est un « feuillu bois mou » selon le guide ?",
				),
				options: [
					t("Basswood", "Tília", "Tilleul"),
					t("Sugar maple", "Bordo-duro", "Érable à sucre"),
					t("White pine", "Pinho-branco", "Pin blanc"),
				],
				answer: 0,
				explain: t(
					"Basswood, poplar and aspen are soft hardwoods; white pine is a softwood (resinous).",
					"Tília, tulipeiro e álamo são folhosas moles; o pinho-branco é conífera.",
					"Tilleul, peuplier, tremble et tulipier sont des feuillus mous; le pin blanc est un résineux.",
				),
			},
			quiz("species:basswood"),
			quiz("species:white_pine"),
			quiz("species:poplar"),
			quiz("species:yellow_birch"),
		],
	},

	// ─────────────────────────────────────────── Unit 2 · Lesson 2
	{
		id: "s2-dark",
		module: "species",
		unit: 2,
		title: t("Dark woods and oaks", "Madeiras escuras e carvalhos", "Bois foncés et chênes"),
		icon: "🌰",
		steps: [
			{
				type: "explain",
				title: t("Walnut vs sapele", "Nogueira × sapele", "Noyer ou acajou sapelli"),
				body: t(
					"**Sapele** is reddish-brown with a satin sheen and **ribbon stripes** from its **interlocked grain**. **Black walnut** is grey-brown to chocolate, with no ribbons.",
					"O **sapele** é marrom-avermelhado, acetinado, com **listras em fita** por causa da **grã entrecruzada**. A **nogueira-negra** é marrom-acinzentada a chocolate, sem fitas.",
					"L’**acajou sapelli** est brun-rouge, au reflet satiné, avec un **rubanage** dû à son **contrefil**. Le **noyer noir** est grisâtre à chocolat, sans rubans.",
				),
				scene: { kind: "compare", a: "black_walnut", b: "sapele", view: "face" },
			},
			{
				type: "predict",
				prompt: t(
					"Planing sapele, you get tear-out in alternating stripes. Why?",
					"Aplainando sapele, sai arrancamento em listras alternadas. Por quê?",
					"En rabotant de l’acajou sapelli, vous avez des arrachements en bandes alternées. Pourquoi ?",
				),
				scene: { kind: "sample", species: "sapele", view: "face" },
				options: [
					t("Interlocked grain: the fibres switch sense every few rings", "Grã entrecruzada: as fibras mudam de sentido a cada poucos anéis", "Le contrefil : les fibres changent de sens tous les quelques cernes"),
					t("The wood is too dry", "A madeira está seca demais", "Le bois est trop sec"),
					t("The iron is too sharp", "A lâmina está afiada demais", "Le fer est trop affûté"),
				],
				answer: 0,
				reveal: { kind: "planing", reversing: true, surface: "face", showFibres: true, animate: "against" },
				explain: t(
					"Each stripe tears in the opposite direction. Use a fine pass, then the card scraper.",
					"Cada listra arranca no sentido oposto. Faça passada fina e depois use o raspador.",
					"Chaque bande arrache dans le sens opposé. Passe fine, puis racloir.",
				),
			},
			{
				type: "tap",
				prompt: t("Tap the sapele.", "Toque no sapele.", "Touchez l’acajou sapelli."),
				scene: { kind: "compare", a: "sapele", b: "black_walnut", view: "face" },
				target: "a",
				explain: t(
					"A is reddish with ribbon stripes: sapele. B is grey-brown walnut.",
					"A é avermelhado com listras em fita: sapele. B é a nogueira marrom-acinzentada.",
					"A est rougeâtre et rubané : l’acajou sapelli. B est le noyer, brun grisâtre.",
				),
			},
			{
				type: "explain",
				title: t("Oak vs ash", "Carvalho × freixo", "Chêne ou frêne"),
				body: t(
					"Both ring-porous with big pores. **Oak**: tall rays, strong fleck. **Ash**: discreet rays, pale colour, and “sapwood not distinct”.",
					"Os dois têm porosidade em anel e poros grandes. **Carvalho**: raios altos, espelhado forte. **Freixo**: raios discretos, cor clara e “alburno não distinto”.",
					"Les deux sont hétérogènes, à gros pores. **Chêne** : grands rayons, forte maillure. **Frêne** : rayons discrets, couleur pâle et « aubier non distinct ».",
				),
				scene: { kind: "compare", a: "red_oak", b: "white_ash", view: "chant", focus: "rays" },
			},
			{
				type: "choice",
				prompt: t(
					"Big pores in rows, pale cream, almost no rays on the quarter. Which species?",
					"Poros grandes em fileiras, creme claro, quase sem raios no radial. Qual madeira?",
					"Gros pores en rangées, crème pâle, presque pas de rayons sur quartier. Quelle essence ?",
				),
				options: [
					t("White ash", "Freixo-branco", "Frêne blanc"),
					t("Red oak", "Carvalho-vermelho", "Chêne rouge"),
					t("Yellow birch", "Bétula-amarela", "Merisier"),
				],
				answer: 0,
				explain: t(
					"Ring-porous without fleck: ash. Birch is diffuse-porous.",
					"Porosidade em anel sem espelhado: freixo. A bétula tem porosidade difusa.",
					"Zone poreuse sans maillure : le frêne. Le merisier est à pores diffus.",
				),
			},
			{
				type: "explain",
				title: t("Red oak vs white oak", "Carvalho-vermelho × branco", "Chêne rouge ou chêne blanc"),
				body: t(
					"**Red oak**: open pores, pinkish-tan, whitish sapwood. **White oak**: pores plugged by tyloses, olive-brown, even bigger fleck.",
					"**Carvalho-vermelho**: poros abertos, castanho-rosado, alburno esbranquiçado. **Carvalho-branco**: poros obstruídos por tilos, marrom-oliva, espelhado ainda maior.",
					"**Chêne rouge** : pores ouverts, fauve rosé, aubier différencié blanchâtre. **Chêne blanc** : pores bouchés par les thylles, brun olive, maillure encore plus forte.",
				),
				scene: { kind: "compare", a: "red_oak", b: "white_oak", view: "bout", loupe: true, focus: "pores" },
			},
			{
				type: "choice",
				prompt: t(
					"An oak whose pores are filled with shiny tyloses is…",
					"Um carvalho com os poros cheios de tilos brilhantes é…",
					"Un chêne dont les pores sont remplis de thylles brillantes, c’est…",
				),
				options: [t("White oak", "Carvalho-branco", "Du chêne blanc"), t("Red oak", "Carvalho-vermelho", "Du chêne rouge")],
				answer: 0,
				explain: t(
					"Tyloses plug white oak’s pores; red oak’s stay open.",
					"Os tilos obstruem os poros do carvalho-branco; os do vermelho ficam abertos.",
					"Les thylles bouchent les pores du chêne blanc; ceux du chêne rouge restent ouverts.",
				),
			},
			{
				type: "explain",
				title: t("Cherry vs yellow birch", "Cerejeira × bétula", "Cerisier ou merisier"),
				body: t(
					"The French names sound alike, but they differ! **Cerisier** (black cherry): pinkish-brown, gum pockets, darkens in light. **Merisier** is **yellow birch**: paler, with broad zones.",
					"Os nomes franceses parecem, mas são diferentes! **Cerisier** (cerejeira): marrom-rosada, bolsas de goma, escurece à luz. **Merisier** é a **bétula-amarela**: mais clara, com zonas largas.",
					"Les noms se ressemblent, mais attention ! Le **cerisier** : brun rosé, poches de gomme, fonce à la lumière. Le **merisier**, c’est le **bouleau jaune** : plus pâle, avec des zones larges.",
				),
				scene: { kind: "compare", a: "black_cherry", b: "yellow_birch", view: "face" },
			},
			{
				type: "choice",
				prompt: t(
					"In Québec shops, “merisier” means…",
					"Nas oficinas do Québec, “merisier” quer dizer…",
					"Dans les ateliers du Québec, le « merisier », c’est…",
				),
				options: [
					t("Yellow birch", "Bétula-amarela", "Le bouleau jaune"),
					t("Black cherry", "Cerejeira-negra", "Le cerisier"),
					t("Sugar maple", "Bordo-duro", "L’érable à sucre"),
				],
				answer: 0,
				explain: t(
					"Merisier = yellow birch, Québec’s emblem tree. Cherry is “cerisier”.",
					"Merisier = bétula-amarela, a árvore-símbolo do Québec. A cerejeira é “cerisier”.",
					"Merisier = bouleau jaune, l’arbre emblème du Québec. Le cerisier est une autre essence.",
				),
			},
			quiz("species:sapele"),
			quiz("species:white_ash"),
			quiz("species:butternut"),
			quiz("species:white_oak"),
		],
	},
];

/** Every lesson, ordered along the path (module by module, unit by unit). */
export const COURSE: Lesson[] = [...GRAIN, ...TOOLS_COURSE, ...CUTS, ...SAWING_COURSE, ...WOOD_COURSE, ...SPECIES, ...KEY_COURSE, ...PLANS_COURSE, ...MATH_COURSE, ...TERMS_COURSE];
export const UNITS: Unit[] = [...BASE_UNITS, ...TOOLS_UNITS, ...SAWING_UNITS, ...WOOD_UNITS, ...KEY_UNITS, ...PLANS_UNITS, ...MATH_UNITS, ...TERMS_UNITS];
