// Guided "Learn" course for the « Interprétation de plans » module (module id `plans`).
// fr = Québec shop French following the CEMEQ guide 5352-02 *Interprétation de plans*:
// North-American (third-angle) layout — vue de dessus above the vue de face, vue de côté droit
// to its right; vue de face = élévation, vue de dessus = plan, vue de côté = profil; liste de
// débit in Épaisseur × Largeur × Longueur order, length along the grain (fil).
// PT (Brazil): montante / travessa / pé / saia / tampo / lateral / base / fundo (= dos) / prateleira.

import type { L10n } from "#/lib/i18n";
import type { Lesson, Step, Unit } from "#/lib/learn/types";

const t = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });
const quiz = (itemKey: string, count?: number): Step => (count ? { type: "quiz", itemKey, count } : { type: "quiz", itemKey });

// ─────────────────────────────────────────────────────────────── shared option labels
const O = {
	face: t("Front view (elevation)", "Vista frontal (elevação)", "Vue de face (élévation)"),
	dessus: t("Top view (plan)", "Vista superior (planta)", "Vue de dessus (plan)"),
	cote: t("Right side view (profile)", "Vista lateral direita (perfil)", "Vue de côté droit (profil)"),
	visible: t("Medium continuous line", "Linha contínua média", "Trait continu moyen"),
	hidden: t("Thin dashed line", "Linha tracejada fina", "Trait fin interrompu"),
	axis: t("Thin chain line (long-short)", "Linha traço-ponto fina", "Trait mixte fin (long-court)"),
	thick: t("Thick continuous line", "Linha contínua grossa", "Trait fort continu"),
	endGrain: t("End grain: ring arcs", "Madeira de topo: arcos de anéis", "Bois de bout : arcs de cernes"),
	sideGrain: t("Long grain: long wavy lines", "Madeira ao fio: linhas longas onduladas", "Bois de fil : longues lignes ondulées"),
	plywood: t("Plywood: a few straight lines", "Compensado: algumas linhas retas", "Contreplaqué : quelques lignes droites"),
};

// ═══════════════════════════════════════════════════════════════════════ UNITS
export const PLANS_UNITS: Unit[] = [
	{
		module: "plans",
		index: 0,
		title: t("The views", "As vistas", "Les vues"),
		goal: t(
			"Turn a piece of furniture into front, top and side views, and lay them out the Québec way.",
			"Transformar um móvel em vistas frontal, superior e lateral, e dispô-las como no Québec.",
			"Passer du meuble aux vues de face, de dessus et de côté, et les disposer comme au Québec.",
		),
	},
	{
		module: "plans",
		index: 1,
		title: t("Lines and dimensions", "Linhas e cotas", "Les traits et les cotes"),
		goal: t(
			"Read every line type and every dimension on a shop drawing.",
			"Ler cada tipo de linha e cada cota de um desenho de oficina.",
			"Lire chaque trait et chaque cote d’un dessin d’atelier.",
		),
	},
	{
		module: "plans",
		index: 2,
		title: t("Sections and parts", "Cortes e peças", "Coupes et pièces"),
		goal: t(
			"Read a section, name each part and fill in the cutting list.",
			"Ler um corte, nomear cada peça e preencher a lista de corte.",
			"Lire une coupe, nommer chaque pièce et remplir la liste de débit.",
		),
	},
];

// ═══════════════════════════════════════════════════════════════════════ LESSONS
export const PLANS_COURSE: Lesson[] = [
	// ─────────────────────────────────────────── Unit 0 · Lesson 1
	{
		id: "p0-views",
		module: "plans",
		unit: 0,
		title: t("Front, top and side", "De frente, de cima, de lado", "De face, de dessus, de côté"),
		icon: "👀",
		steps: [
			{
				type: "explain",
				title: t("One view, one look", "Uma vista, um olhar", "Une vue, un regard"),
				body: t(
					"A shop drawing shows each side of the piece **separately**, looked at straight on: that’s **orthographic projection**. Each view shows only **two dimensions**, in true size.",
					"Um desenho de oficina mostra cada lado da peça **separadamente**, visto de frente: é a **projeção ortogonal**. Cada vista mostra só **duas dimensões**, em verdadeira grandeza.",
					"Un dessin d’atelier montre chaque côté du meuble **séparément**, vu bien en face : c’est la **projection orthogonale**. Chaque vue ne montre que **deux dimensions**, en vraie grandeur.",
				),
				scene: { kind: "furniture", furniture: "table", seed: 3 },
			},
			{
				type: "explain",
				title: t("The front view", "A vista frontal", "La vue de face"),
				body: t(
					"Stand in front of the piece: the **front view** (FR *vue de face*, or **élévation**) shows its **width** and **height**. It’s the view that best describes the shape.",
					"Fique na frente da peça: a **vista frontal** (FR *vue de face*, ou **elevação**) mostra a **largura** e a **altura**. É a vista que melhor descreve a forma.",
					"Placez-vous devant le meuble : la **vue de face**, ou **élévation**, montre sa **largeur** et sa **hauteur**. C’est la vue qui décrit le mieux la forme.",
				),
				scene: { kind: "project", furniture: "table", seed: 3, view: "face" },
			},
			{
				type: "explain",
				title: t("The top view", "A vista superior", "La vue de dessus"),
				body: t(
					"Look straight down: the **top view** (FR *vue de dessus*, or **plan**) shows the **width** and the **depth**.",
					"Olhe bem de cima: a **vista superior** (FR *vue de dessus*, ou **planta**) mostra a **largura** e a **profundidade**.",
					"Regardez bien d’en haut : la **vue de dessus**, ou **plan**, montre la **largeur** et la **profondeur**.",
				),
				scene: { kind: "project", furniture: "table", seed: 3, view: "dessus" },
			},
			{
				type: "explain",
				title: t("The right side view", "A vista lateral direita", "La vue de côté droit"),
				body: t(
					"Walk to the right: the **right side view** (FR *vue de côté droit*, or **profil**) shows the **depth** and the **height**. By custom we draw the **right** side, not the left.",
					"Vá para a direita: a **vista lateral direita** (FR *vue de côté droit*, ou **perfil**) mostra a **profundidade** e a **altura**. Por costume, desenha-se o lado **direito**, não o esquerdo.",
					"Passez à droite : la **vue de côté droit**, ou **profil**, montre la **profondeur** et la **hauteur**. Par usage, on projette le côté **droit**, pas le gauche.",
				),
				scene: { kind: "project", furniture: "table", seed: 3, view: "cote_droit" },
			},
			{
				type: "predict",
				prompt: t(
					"You look straight down on this cabinet. What will you see?",
					"Você olha este armário bem de cima. O que vai ver?",
					"Vous regardez cette armoire bien d’en haut. Que verrez-vous ?",
				),
				scene: { kind: "furniture", furniture: "cabinet", seed: 5 },
				options: [
					t("A rectangle: the top, width × depth", "Um retângulo: o tampo, largura × profundidade", "Un rectangle : le dessus, largeur × profondeur"),
					t("The doors and the toe kick", "As portas e o rodapé", "Les portes et la plinthe"),
					t("The side panel with its height", "A lateral com sua altura", "Le côté avec sa hauteur"),
				],
				answer: 0,
				reveal: { kind: "project", furniture: "cabinet", seed: 5, view: "dessus" },
				explain: t(
					"From above you only see the top: a rectangle showing width and depth. The doors belong to the front view.",
					"De cima você só vê o tampo: um retângulo com largura e profundidade. As portas ficam na vista frontal.",
					"D’en haut, on ne voit que le dessus : un rectangle qui donne la largeur et la profondeur. Les portes, c’est la vue de face.",
				),
			},
			{
				type: "predict",
				prompt: t(
					"Which two dimensions will the right side view of this nightstand show?",
					"Quais duas dimensões a vista lateral direita deste criado-mudo vai mostrar?",
					"Quelles deux dimensions la vue de côté droit de cette table de chevet va-t-elle montrer ?",
				),
				scene: { kind: "furniture", furniture: "nightstand", seed: 2 },
				options: [
					t("Width and height", "Largura e altura", "Largeur et hauteur"),
					t("Depth and height", "Profundidade e altura", "Profondeur et hauteur"),
					t("Width and depth", "Largura e profundidade", "Largeur et profondeur"),
				],
				answer: 1,
				reveal: { kind: "project", furniture: "nightstand", seed: 2, view: "cote_droit" },
				explain: t(
					"The profile shows depth and height. Each dimension appears in two views: height in front and side, depth in side and top.",
					"O perfil mostra profundidade e altura. Cada dimensão aparece em duas vistas: altura na frontal e na lateral, profundidade na lateral e na superior.",
					"Le profil montre la profondeur et la hauteur. Chaque dimension paraît dans deux vues : hauteur en face et en côté, profondeur en côté et en dessus.",
				),
			},
			{
				type: "tap",
				prompt: t("Tap the top view (plan).", "Toque na vista superior (planta).", "Touchez la vue de dessus (plan)."),
				scene: { kind: "drawing", furniture: "table", seed: 3, dims: "none" },
				target: "dessus",
				explain: t(
					"The top view shows the tabletop seen from above: width and depth.",
					"A vista superior mostra o tampo visto de cima: largura e profundidade.",
					"La vue de dessus montre le plateau vu d’en haut : largeur et profondeur.",
				),
			},
			{
				type: "tap",
				prompt: t("Tap the elevation (front view).", "Toque na elevação (vista frontal).", "Touchez l’élévation (vue de face)."),
				scene: { kind: "drawing", furniture: "cabinet", seed: 5, dims: "none" },
				target: "face",
				explain: t(
					"The elevation is the front view: you see the doors, the toe kick, the width and the height.",
					"A elevação é a vista frontal: você vê as portas, o rodapé, a largura e a altura.",
					"L’élévation, c’est la vue de face : on y voit les portes, la plinthe, la largeur et la hauteur.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"Why don’t we build from an isometric (3D) drawing?",
					"Por que não se fabrica a partir de um desenho isométrico (3D)?",
					"Pourquoi ne fabrique-t-on pas à partir d’un dessin isométrique (3D) ?",
				),
				options: [
					t("No dimension is shown in true size", "Nenhuma dimensão aparece em verdadeira grandeza", "Aucune dimension n’y est en vraie grandeur"),
					t("It’s too slow to draw", "É lento demais de desenhar", "C’est trop long à dessiner"),
					t("It doesn’t show the top", "Não mostra o tampo", "Il ne montre pas le dessus"),
				],
				answer: 0,
				explain: t(
					"In 3D every edge is foreshortened. Only orthographic views give true sizes you can build from.",
					"Em 3D toda aresta fica encurtada. Só as vistas ortogonais dão medidas reais para fabricar.",
					"En 3D, toutes les arêtes sont raccourcies. Seules les vues orthogonales donnent des grandeurs réelles pour fabriquer.",
				),
			},
			{
				type: "choice",
				prompt: t("The “profil” is which view?", "O “perfil” é qual vista?", "Le « profil », c’est quelle vue ?"),
				options: [O.face, O.dessus, O.cote],
				answer: 2,
				explain: t(
					"Élévation = front, plan = top, profil = side.",
					"Elevação = frontal, planta = superior, perfil = lateral.",
					"Élévation = face, plan = dessus, profil = côté.",
				),
			},
			quiz("plans:view:face"),
			quiz("plans:view:dessus"),
			quiz("plans:view:cote_droit"),
		],
	},

	// ─────────────────────────────────────────── Unit 0 · Lesson 2
	{
		id: "p0-layout",
		module: "plans",
		unit: 0,
		title: t("Laying out the views", "Dispor as vistas", "Placer les vues"),
		icon: "🗂️",
		steps: [
			{
				type: "explain",
				title: t("The unfolded glass box", "A caixa de vidro desdobrada", "Le cube de référence déplié"),
				body: t(
					"Picture a glass box around the piece. Each view is drawn on the wall **between you and the object**, then the box is **unfolded** flat. That’s the North-American system, used in Québec.",
					"Imagine uma caixa de vidro em volta da peça. Cada vista é desenhada na parede **entre você e o objeto**, depois a caixa é **desdobrada**. É o sistema norte-americano, usado no Québec.",
					"Imaginez un **cube de référence** autour du meuble. Chaque vue est projetée sur la face placée **entre vous et l’objet**, puis on **déplie** le cube. C’est le système nord-américain, utilisé au Québec.",
				),
				scene: { kind: "drawing", furniture: "table", seed: 4, dims: "none" },
			},
			{
				type: "explain",
				title: t("Top above, side to the right", "Superior em cima, lateral à direita", "Dessus en haut, côté à droite"),
				body: t(
					"So the **top view** sits **above** the front view, and the **right side view** sits **to its right**. Front, top and right side are the three standard views for furniture.",
					"Por isso a **vista superior** fica **acima** da frontal, e a **vista lateral direita** fica **à sua direita**. Frontal, superior e lateral direita são as três vistas padrão de um móvel.",
					"La **vue de dessus** se place donc **au-dessus** de la vue de face, et la **vue de côté droit** **à sa droite**. Face, dessus, côté droit : les trois vues d’usage pour un meuble.",
				),
				scene: { kind: "drawing", furniture: "table", seed: 4, dims: "none", highlightView: "dessus" },
			},
			{
				type: "predict",
				prompt: t(
					"On a Québec drawing of this bookcase, where is the top view?",
					"Num desenho do Québec desta estante, onde fica a vista superior?",
					"Sur un plan québécois de cette bibliothèque, où est la vue de dessus ?",
				),
				scene: { kind: "furniture", furniture: "bookshelf", seed: 7 },
				options: [
					t("Above the front view", "Acima da vista frontal", "Au-dessus de la vue de face"),
					t("Below the front view", "Abaixo da vista frontal", "Sous la vue de face"),
					t("Left of the front view", "À esquerda da vista frontal", "À gauche de la vue de face"),
				],
				answer: 0,
				reveal: { kind: "drawing", furniture: "bookshelf", seed: 7, dims: "none", highlightView: "dessus" },
				explain: t(
					"The box unfolds upward: the top view goes above the front view.",
					"A caixa se desdobra para cima: a vista superior vai acima da frontal.",
					"Le cube se déplie vers le haut : la vue de dessus va au-dessus de la vue de face.",
				),
			},
			{
				type: "explain",
				title: t("Projection lines", "Linhas de chamada entre vistas", "Les lignes de rappel"),
				body: t(
					"Views line up. Top and front share the **width** and align **vertically**. Front and side share the **height** and align **horizontally**. Thin **projection lines** (*lignes de rappel*) carry edges across.",
					"As vistas se alinham. Superior e frontal têm a mesma **largura** e se alinham **na vertical**. Frontal e lateral têm a mesma **altura** e se alinham **na horizontal**. **Linhas de chamada** finas ligam as arestas.",
					"Les vues s’alignent. Dessus et face ont la même **largeur**, alignées **verticalement**. Face et côté ont la même **hauteur**, alignées **horizontalement**. De fines **lignes de rappel** prolongent les contours.",
				),
				scene: { kind: "drawing", furniture: "nightstand", seed: 2, dims: "overall" },
			},
			{
				type: "choice",
				prompt: t(
					"Which dimension do the front view and the side view share?",
					"Qual dimensão a vista frontal e a lateral têm em comum?",
					"Quelle dimension la vue de face et la vue de côté ont-elles en commun ?",
				),
				options: [
					t("The height", "A altura", "La hauteur"),
					t("The width", "A largura", "La largeur"),
					t("The depth", "A profundidade", "La profondeur"),
				],
				answer: 0,
				explain: t(
					"Side by side, they share the height. Front and top share the width; top and side share the depth.",
					"Lado a lado, elas têm a mesma altura. Frontal e superior dividem a largura; superior e lateral, a profundidade.",
					"Côte à côte, elles partagent la hauteur. Face et dessus partagent la largeur ; dessus et côté, la profondeur.",
				),
			},
			{
				type: "match",
				prompt: t("Match each view to its other name.", "Ligue cada vista ao seu outro nome.", "Associez chaque vue à son autre nom."),
				scene: { kind: "drawing", furniture: "nightstand", seed: 2, dims: "none" },
				pairs: [
					{ part: "face", label: t("Elevation", "Elevação", "Élévation") },
					{ part: "dessus", label: t("Plan", "Planta", "Plan") },
					{ part: "cote_droit", label: t("Profile", "Perfil", "Profil") },
				],
			},
			{
				type: "choice",
				prompt: t(
					"A drawing puts the top view below the front view. What is it?",
					"Um desenho põe a vista superior abaixo da frontal. O que é?",
					"Un plan place la vue de dessus sous la vue de face. Qu’est-ce que c’est ?",
				),
				options: [
					t("The European layout", "A disposição europeia", "La disposition européenne"),
					t("A mistake: it can’t exist", "Um erro: isso não existe", "Une erreur : ça n’existe pas"),
					t("The North-American layout", "A disposição norte-americana", "La disposition nord-américaine"),
				],
				answer: 0,
				explain: t(
					"In Europe the views are swapped: top below, left side on the right. Recognize it, but draw the Québec way.",
					"Na Europa as vistas são trocadas: superior embaixo, lado esquerdo à direita. Saiba reconhecer, mas desenhe como no Québec.",
					"En Europe, les vues sont inversées : dessus en dessous, côté gauche à droite. Sachez la reconnaître, mais dessinez à la québécoise.",
				),
			},
			{
				type: "explain",
				title: t("How many views?", "Quantas vistas?", "Combien de vues ?"),
				body: t(
					"Three views for most furniture; **four** if it’s asymmetric (drawers on one side). A simple part needs **one or two**: a flat door can be front + side, with the thickness noted.",
					"Três vistas para a maioria dos móveis; **quatro** se for assimétrico (gavetas de um lado só). Uma peça simples precisa de **uma ou duas**: uma porta plana pode ter frontal + lateral.",
					"Trois vues pour la plupart des meubles ; **quatre** s’il est asymétrique (tiroirs d’un seul côté). Une pièce simple en demande **une ou deux** : une porte peut avoir face + côté.",
				),
				scene: { kind: "drawing", furniture: "frame_door", seed: 1, views: ["face", "cote_droit"], dims: "overall" },
			},
			{
				type: "explain",
				title: t("The title block", "O carimbo", "Le cartouche"),
				body: t(
					"In the **bottom-right corner**, the **title block** (*cartouche*) of a shop drawing gives the project title, client, **scale** and date. Check it before reading anything else.",
					"No **canto inferior direito**, o **carimbo** (*cartouche*) de um desenho de oficina dá o título do projeto, o cliente, a **escala** e a data. Confira antes de ler o resto.",
					"Dans le **coin inférieur droit**, le **cartouche** d’un dessin d’atelier donne le titre du projet, le client, l’**échelle** et la date. Lisez-le avant tout le reste.",
				),
				scene: { kind: "drawing", furniture: "cabinet", seed: 5, dims: "overall" },
			},
			{
				type: "choice",
				prompt: t(
					"The scale reads 1:2. What does it mean?",
					"A escala diz 1:2. O que significa?",
					"L’échelle indique 1:2. Qu’est-ce que ça veut dire ?",
				),
				options: [
					t("Drawn at half size", "Desenhado na metade do tamanho", "Dessiné en demi-grandeur"),
					t("Drawn twice as big", "Desenhado no dobro do tamanho", "Dessiné deux fois plus grand"),
					t("Two sheets in the set", "Duas folhas no jogo", "Deux feuilles dans le jeu de plans"),
				],
				answer: 0,
				explain: t(
					"1:2 means 1 mm on paper = 2 mm in reality: half size. 1:1 is full size.",
					"1:2 quer dizer 1 mm no papel = 2 mm na realidade: metade do tamanho. 1:1 é tamanho real.",
					"1:2 veut dire 1 mm sur papier = 2 mm en réalité : demi-grandeur. 1:1, c’est la grandeur nature.",
				),
			},
			quiz("plans:name"),
			quiz("plans:iso", 2),
			quiz("plans:view:cote_droit"),
		],
	},

	// ─────────────────────────────────────────── Unit 1 · Lesson 1
	{
		id: "p1-lines",
		module: "plans",
		unit: 1,
		title: t("The alphabet of lines", "O alfabeto das linhas", "L’alphabet des traits"),
		icon: "✏️",
		steps: [
			{
				type: "explain",
				title: t("Three weights", "Três espessuras", "Trois épaisseurs"),
				body: t(
					"Lines come in three weights, **thick**, **medium** and **thin**, and four shapes: continuous, dashed, chain, break. The **contrast** between lines is what makes a drawing clear.",
					"As linhas têm três espessuras, **grossa**, **média** e **fina**, e quatro formas: contínua, tracejada, traço-ponto, de interrupção. O **contraste** entre elas é o que deixa o desenho claro.",
					"Les traits ont trois épaisseurs, **fort**, **moyen** et **fin**, et quatre formes : continu, interrompu, mixte, brisé. C’est le **contraste** des lignes qui donne de la clarté au dessin.",
				),
				scene: { kind: "lines" },
			},
			{
				type: "explain",
				title: t("Visible edges", "Arestas visíveis", "Les arêtes visibles"),
				body: t(
					"Every edge you can see is a **medium continuous line**. It’s the main outline of each view.",
					"Toda aresta que você vê é uma **linha contínua média**. É o contorno principal de cada vista.",
					"Toutes les arêtes vues sont en **trait continu moyen**. C’est le contour principal de chaque vue.",
				),
				scene: { kind: "lines", highlight: "visible" },
			},
			{
				type: "tap",
				prompt: t("Tap a visible edge.", "Toque numa aresta visível.", "Touchez une arête visible."),
				scene: { kind: "lines" },
				target: "visible",
				explain: t(
					"Visible edges are continuous and medium: solid, but not the heaviest.",
					"Arestas visíveis são contínuas e médias: cheias, mas não as mais grossas.",
					"Les arêtes visibles sont en trait continu moyen : plein, mais pas le plus épais.",
				),
			},
			{
				type: "explain",
				title: t("Hidden edges", "Arestas ocultas", "Les arêtes cachées"),
				body: t(
					"An edge behind a surface, like a shelf inside a closed cabinet, is a **thin dashed line**: equal dashes, with gaps shorter than the dashes.",
					"Uma aresta atrás de uma superfície, como uma prateleira dentro de um armário fechado, é uma **linha tracejada fina**: traços iguais, com espaços menores que os traços.",
					"Une arête derrière une surface, comme une tablette dans une armoire fermée, est en **trait fin interrompu** : tirets égaux, espaces plus courts que les tirets.",
				),
				scene: { kind: "lines", highlight: "hidden" },
			},
			{
				type: "tap",
				prompt: t("Tap the hidden edge.", "Toque na aresta oculta.", "Touchez l’arête cachée."),
				scene: { kind: "lines" },
				target: "hidden",
				explain: t(
					"Dashed and thin: this edge exists but can’t be seen from this side.",
					"Tracejada e fina: essa aresta existe, mas não se vê deste lado.",
					"Interrompu et fin : cette arête existe, mais on ne la voit pas de ce côté.",
				),
			},
			{
				type: "explain",
				title: t("Centre lines", "Linhas de centro", "Les lignes d’axe"),
				body: t(
					"A **thin chain line** (long dash, short dash) marks an **axis of symmetry** or the centre of a hole or cylinder.",
					"Uma **linha traço-ponto fina** (traço longo, traço curto) marca um **eixo de simetria** ou o centro de um furo ou cilindro.",
					"Le **trait mixte fin** (tiret long, tiret court) marque un **axe de symétrie** ou le centre d’un trou ou d’un cylindre.",
				),
				scene: { kind: "lines", highlight: "axis" },
			},
			{
				type: "tap",
				prompt: t("Tap the centre line.", "Toque na linha de centro.", "Touchez la ligne d’axe."),
				scene: { kind: "lines" },
				target: "axis",
				explain: t(
					"Long-short-long: that’s a centre line, never an edge of the piece.",
					"Longo-curto-longo: é uma linha de centro, nunca uma aresta da peça.",
					"Long-court-long : c’est une ligne d’axe, jamais une arête de la pièce.",
				),
			},
			{
				type: "explain",
				title: t("The cutting-plane line", "A linha de corte", "La ligne de plan de coupe"),
				body: t(
					"The **cutting-plane line** is **very thick**, with **arrows** at its ends showing which way you look, and **letters** like A-A. Dimension and extension lines are **thin continuous**: next lesson.",
					"A **linha de corte** é **muito grossa**, com **setas** nas pontas indicando o sentido do olhar, e **letras** como A-A. Linhas de cota e de chamada são **finas contínuas**: próxima lição.",
					"La **ligne de plan de coupe** est **très large**, avec des **flèches** aux bouts pour le sens d’observation et des **lettres** comme A-A. Lignes de cote et d’attache : **trait fin continu**, à la prochaine leçon.",
				),
				scene: { kind: "lines", highlight: "cutting" },
			},
			{
				type: "tap",
				prompt: t("Tap the cutting-plane line.", "Toque na linha de corte.", "Touchez la ligne de plan de coupe."),
				scene: { kind: "lines" },
				target: "cutting",
				explain: t(
					"Very thick, with arrows and letters: it shows where the piece is cut.",
					"Muito grossa, com setas e letras: mostra onde a peça é cortada.",
					"Très large, avec flèches et lettres : elle montre où le meuble est coupé.",
				),
			},
			{
				type: "match",
				prompt: t("Match each line to its name.", "Ligue cada linha ao seu nome.", "Associez chaque trait à son nom."),
				scene: { kind: "lines" },
				pairs: [
					{ part: "visible", label: t("Visible edge", "Aresta visível", "Arête visible") },
					{ part: "hidden", label: t("Hidden edge", "Aresta oculta", "Arête cachée") },
					{ part: "axis", label: t("Centre line", "Linha de centro", "Ligne d’axe") },
					{ part: "cutting", label: t("Cutting plane", "Linha de corte", "Plan de coupe") },
				],
			},
			{
				type: "choice",
				prompt: t(
					"On the side view of a closed cabinet, how is the inside shelf drawn?",
					"Na vista lateral de um armário fechado, como se desenha a prateleira interna?",
					"Sur la vue de côté d’une armoire fermée, comment trace-t-on la tablette intérieure ?",
				),
				options: [O.visible, O.hidden, O.axis],
				answer: 1,
				explain: t(
					"The side panel hides the shelf, so its edges are thin dashed lines.",
					"A lateral esconde a prateleira, então suas arestas são tracejadas finas.",
					"Le côté cache la tablette : ses arêtes sont en trait fin interrompu.",
				),
			},
			quiz("plans:line:visible"),
			quiz("plans:line:hidden"),
			quiz("plans:line:axis"),
			quiz("plans:line:cutting"),
		],
	},

	// ─────────────────────────────────────────── Unit 1 · Lesson 2
	{
		id: "p1-dims",
		module: "plans",
		unit: 1,
		title: t("Reading dimensions", "Ler as cotas", "Lire les cotes"),
		icon: "📐",
		steps: [
			{
				type: "explain",
				title: t("Extension lines", "Linhas de chamada", "Les lignes d’attache"),
				body: t(
					"An **extension line** (*ligne d’attache*) is thin and continuous. It starts **2 mm** from the outline, never breaks when it crosses one, and runs about **3 mm past** the dimension line.",
					"A **linha de chamada** (*ligne d’attache*) é fina e contínua. Começa a **2 mm** do contorno, nunca é interrompida ao cruzá-lo e passa cerca de **3 mm** além da linha de cota.",
					"La **ligne d’attache** est en trait fin continu. Elle commence à **2 mm** du contour, n’est jamais interrompue quand elle en croise un et dépasse la ligne de cote d’environ **3 mm**.",
				),
				scene: { kind: "lines", highlight: "extension" },
			},
			{
				type: "explain",
				title: t("Dimension lines", "Linhas de cota", "Les lignes de cote"),
				body: t(
					"The **dimension line** runs between two extension lines, parallel to the edge, and ends in **filled arrowheads** (the cabinetmaking style). The value sits **centred above** it.",
					"A **linha de cota** vai entre duas linhas de chamada, paralela à aresta, e termina em **setas cheias** (estilo marcenaria). O valor fica **centralizado acima** dela.",
					"La **ligne de cote** va d’une ligne d’attache à l’autre, parallèle au contour, et se termine par des **têtes de flèche** (style ébénisterie). La cote s’inscrit **au centre, au-dessus**.",
				),
				scene: { kind: "lines", highlight: "dimension" },
			},
			{
				type: "tap",
				prompt: t("Tap an extension line.", "Toque numa linha de chamada.", "Touchez une ligne d’attache."),
				scene: { kind: "lines" },
				target: "extension",
				explain: t(
					"Extension lines carry the edge out of the view; the dimension line runs between them.",
					"As linhas de chamada levam a aresta para fora da vista; a linha de cota passa entre elas.",
					"Les lignes d’attache sortent le contour de la vue ; la ligne de cote passe entre elles.",
				),
			},
			{
				type: "tap",
				prompt: t("Tap the dimension line.", "Toque na linha de cota.", "Touchez la ligne de cote."),
				scene: { kind: "lines" },
				target: "dimension",
				explain: t(
					"It has arrowheads at both ends and carries the value.",
					"Ela tem setas nas duas pontas e leva o valor.",
					"Elle porte des flèches aux deux bouts et la valeur de la cote.",
				),
			},
			{
				type: "explain",
				title: t("Millimetres or inches", "Milímetros ou polegadas", "Millimètres ou pouces"),
				body: t(
					"In metric, the base unit is the **millimetre**, written **without a unit**: « 450 ». Furniture drawings are still often in **inches** (15 1/4 po, 3/4\"). 1 in = 25.4 mm.",
					"No métrico, a unidade de base é o **milímetro**, escrito **sem unidade**: « 450 ». Desenhos de móveis ainda usam muito **polegadas** (15 1/4 po, 3/4\"). 1 pol = 25,4 mm.",
					"En métrique, l’unité de base est le **millimètre**, écrit **sans unité** : « 450 ». Les plans de meubles sont encore souvent en **pouces** (15 1/4 po, 3/4\"). 1 po = 25,4 mm.",
				),
				scene: { kind: "drawing", furniture: "table", seed: 3, dims: "overall" },
			},
			{
				type: "explain",
				title: t("Overall dimensions", "Cotas totais", "Les cotes hors tout"),
				body: t(
					"The **overall dimensions** give the full width, height and depth of the piece. Read the width on the front or top view, the height on front or side, the depth on top or side.",
					"As **cotas totais** dão a largura, altura e profundidade completas da peça. Leia a largura na frontal ou superior, a altura na frontal ou lateral, a profundidade na superior ou lateral.",
					"Les **cotes hors tout** donnent la largeur, la hauteur et la profondeur totales du meuble. La largeur se lit en face ou en dessus, la hauteur en face ou en côté, la profondeur en dessus ou en côté.",
				),
				scene: { kind: "drawing", furniture: "bookshelf", seed: 7, dims: "overall" },
			},
			{
				type: "choice",
				prompt: t(
					"Where do you read the overall depth of this bookcase?",
					"Onde se lê a profundidade total desta estante?",
					"Où lisez-vous la profondeur hors tout de cette bibliothèque ?",
				),
				scene: { kind: "drawing", furniture: "bookshelf", seed: 7, dims: "overall" },
				options: [
					t("On the front view only", "Só na vista frontal", "Seulement sur la vue de face"),
					t("On the top view or the side view", "Na vista superior ou na lateral", "Sur la vue de dessus ou la vue de côté"),
					t("Nowhere: you measure the paper", "Em lugar nenhum: mede-se no papel", "Nulle part : on mesure sur le papier"),
				],
				answer: 1,
				explain: t(
					"Depth never shows on the front view. Top and side views both show it.",
					"A profundidade nunca aparece na vista frontal. A superior e a lateral mostram.",
					"La profondeur ne paraît jamais sur la vue de face. Le dessus et le côté la montrent.",
				),
			},
			{
				type: "explain",
				title: t("Add, don’t measure", "Some, não meça", "Additionnez, ne mesurez pas"),
				body: t(
					"Avoid measuring on the paper: the drawing may have been reduced by photocopy. **Add the given dimensions** instead: 300 + 150 + 150 = 600.",
					"Evite medir no papel: o desenho pode ter sido reduzido na fotocópia. **Some as cotas dadas**: 300 + 150 + 150 = 600.",
					"Évitez de mesurer sur le plan : il a pu être réduit en photocopie. **Additionnez les cotes données** : 300 + 150 + 150 = 600.",
				),
				scene: { kind: "drawing", furniture: "cabinet", seed: 5, dims: "parts" },
			},
			{
				type: "choice",
				prompt: t(
					"A width is split into 300, 150 and 150, with no overall dimension. What is the total?",
					"Uma largura está dividida em 300, 150 e 150, sem cota total. Qual é o total?",
					"Une largeur est cotée 300, 150 et 150, sans cote hors tout. Quel est le total ?",
				),
				options: [t("450", "450", "450"), t("600", "600", "600"), t("Measure it with a ruler", "Medir com régua", "La mesurer à la règle")],
				answer: 1,
				explain: t(
					"300 + 150 + 150 = 600 mm. Add the dimensions rather than scaling the paper.",
					"300 + 150 + 150 = 600 mm. Some as cotas em vez de medir o papel.",
					"300 + 150 + 150 = 600 mm. On additionne les cotes au lieu de mesurer le papier.",
				),
			},
			{
				type: "explain",
				title: t("Thickness × width × length", "Espessura × largura × comprimento", "Épaisseur × largeur × longueur"),
				body: t(
					"A part’s size is always given as **thickness × width × length**. The **length** runs **along the grain**, even when it’s shorter than the width.",
					"A medida de uma peça é sempre dada como **espessura × largura × comprimento**. O **comprimento** segue o **veio**, mesmo quando é menor que a largura.",
					"Une pièce se note toujours **épaisseur × largeur × longueur**. La **longueur** se mesure **dans le sens du fil**, même si elle est plus petite que la largeur.",
				),
				scene: { kind: "drawing", furniture: "frame_door", seed: 1, views: ["face", "cote_droit"], dims: "parts", highlight: "traverse" },
			},
			{
				type: "choice",
				prompt: t(
					"A rail is 3/4\" thick, 3\" wide and 12\" long. How is it written?",
					"Uma travessa tem 3/4\" de espessura, 3\" de largura e 12\" de comprimento. Como se escreve?",
					"Une traverse a 3/4\" d’épaisseur, 3\" de largeur et 12\" de longueur. Comment la note-t-on ?",
				),
				options: [
					t("3/4 × 3 × 12", "3/4 × 3 × 12", "3/4 × 3 × 12"),
					t("12 × 3 × 3/4", "12 × 3 × 3/4", "12 × 3 × 3/4"),
					t("3 × 3/4 × 12", "3 × 3/4 × 12", "3 × 3/4 × 12"),
				],
				answer: 0,
				explain: t(
					"The order never changes: thickness, width, length.",
					"A ordem nunca muda: espessura, largura, comprimento.",
					"L’ordre est invariable : épaisseur, largeur, longueur.",
				),
			},
			quiz("plans:dim", 2),
			quiz("plans:line:dimension"),
			quiz("plans:line:extension"),
			quiz("plans:bom:dims"),
		],
	},

	// ─────────────────────────────────────────── Unit 2 · Lesson 1
	{
		id: "p2-sections",
		module: "plans",
		unit: 2,
		title: t("Sections", "Cortes", "Les coupes"),
		icon: "🔪",
		steps: [
			{
				type: "explain",
				title: t("Cutting the piece in your head", "Cortar a peça mentalmente", "Couper le meuble en pensée"),
				body: t(
					"A **section** cuts the piece mentally and removes one part. Inside details, hidden before, become **visible lines**, and the cut surfaces get a **hatch** for the material.",
					"Um **corte** divide a peça mentalmente e retira uma parte. Os detalhes internos, antes ocultos, viram **linhas visíveis**, e as superfícies cortadas recebem uma **hachura** do material.",
					"Une **coupe**, c’est trancher le meuble en pensée et en retirer une partie. Les détails intérieurs deviennent **visibles**, et les surfaces coupées reçoivent les **hachures** du matériau.",
				),
				scene: { kind: "furniture", furniture: "cabinet", seed: 5 },
			},
			{
				type: "explain",
				title: t("Plane A-A", "O plano A-A", "Le plan de coupe A-A"),
				body: t(
					"The **cutting-plane line** is drawn on a neighbouring view. Its **arrows** show which part is kept and which way you look. Two capital letters name it: **A-A**.",
					"A **linha de corte** é traçada numa vista vizinha. Suas **setas** mostram qual parte fica e para onde se olha. Duas letras maiúsculas a nomeiam: **A-A**.",
					"La **ligne de plan de coupe** se trace sur une vue voisine. Ses **flèches** montrent la partie dessinée et le sens d’observation. Une double lettre majuscule l’identifie : **A-A**.",
				),
				scene: { kind: "drawing", furniture: "cabinet", seed: 5, cutPlane: "x", dims: "none" },
			},
			{
				type: "tap",
				prompt: t(
					"Tap the view that carries the cutting plane A-A.",
					"Toque na vista que tem a linha de corte A-A.",
					"Touchez la vue qui porte le plan de coupe A-A.",
				),
				scene: { kind: "drawing", furniture: "cabinet", seed: 5, cutPlane: "x", dims: "none" },
				target: "face",
				explain: t(
					"The plane is drawn on the front view; the section itself takes the side view’s place.",
					"O plano está na vista frontal; o corte em si ocupa o lugar da vista lateral.",
					"Le plan est tracé sur la vue de face ; la coupe prend la place de la vue de côté.",
				),
			},
			{
				type: "predict",
				prompt: t(
					"Plane A-A slices the cabinet. What will “Section AA” show?",
					"O plano A-A corta o armário. O que o “Corte AA” vai mostrar?",
					"Le plan A-A tranche l’armoire. Que montrera la « Coupe AA » ?",
				),
				scene: { kind: "drawing", furniture: "cabinet", seed: 5, cutPlane: "x", dims: "none" },
				options: [
					t("The inside: cut parts outlined thick and hatched", "O interior: peças cortadas com contorno grosso e hachuradas", "L’intérieur : pièces coupées en trait fort, hachurées"),
					t("The same side view, unchanged", "A mesma vista lateral, sem mudança", "La même vue de côté, sans changement"),
					t("Only the doors, from the front", "Só as portas, de frente", "Seulement les portes, de face"),
				],
				answer: 0,
				reveal: { kind: "drawing", furniture: "cabinet", seed: 5, cutPlane: "x", section: "x", dims: "none" },
				explain: t(
					"The section shows the inside profile. Its title repeats the letters: “Section AA”.",
					"O corte mostra o perfil interno. O título repete as letras: “Corte AA”.",
					"La coupe montre le profil intérieur. Son titre reprend les lettres : « Coupe AA ».",
				),
			},
			{
				type: "explain",
				title: t("Thick cut, medium behind", "Corte grosso, fundo médio", "Coupé en fort, derrière en moyen"),
				body: t(
					"In a section, surfaces **in the plane** get a **thick line** (the heaviest on the sheet). Edges seen **behind** the plane stay **medium**. Hidden lines appear only if they help.",
					"Num corte, as superfícies **no plano** recebem **linha grossa** (a mais grossa da folha). Arestas vistas **atrás** do plano ficam **médias**. Linhas ocultas só se ajudarem.",
					"Dans une coupe, les surfaces **dans le plan** sont en **trait fort**, le plus épais. Les arêtes vues **derrière** le plan restent en **trait moyen**. Les cachées, seulement si elles aident.",
				),
				scene: { kind: "drawing", furniture: "cabinet", seed: 5, section: "x", dims: "none" },
			},
			{
				type: "choice",
				prompt: t(
					"Which line outlines the parts cut by the plane?",
					"Qual linha contorna as peças cortadas pelo plano?",
					"Quel trait entoure les pièces coupées par le plan ?",
				),
				options: [O.thick, O.visible, O.hidden],
				answer: 0,
				explain: t(
					"Cut contours are the heaviest line on the drawing, so they stand out from the edges behind.",
					"Contornos cortados são a linha mais grossa do desenho, para se destacarem das arestas atrás.",
					"Les contours coupés sont le trait le plus épais du dessin : ils ressortent des arêtes derrière.",
				),
			},
			{
				type: "explain",
				title: t("End grain or long grain", "Topo ou fio", "Bois de bout ou bois de fil"),
				body: t(
					"Hatching tells the material. Wood cut **across** the grain (a leg, a rail end) gets **end grain**: ring arcs. Wood cut **along** the grain gets **long grain**: long wavy lines.",
					"A hachura indica o material. Madeira cortada **de través** (um pé, a ponta de uma travessa) recebe **madeira de topo**: arcos de anéis. Cortada **ao longo** do veio: **linhas longas onduladas**.",
					"Les hachures disent le matériau. Le bois coupé **en travers du fil** (un pied, un bout de traverse) reçoit le **bois de bout** : arcs de cernes. Coupé **dans le fil** : **bois de fil**, lignes ondulées.",
				),
				scene: { kind: "drawing", furniture: "table", seed: 3, section: "x", dims: "none" },
			},
			{
				type: "choice",
				prompt: t(
					"The plane cuts straight across a table leg. Which hatch goes in it?",
					"O plano corta um pé de mesa de través. Qual hachura vai nele?",
					"Le plan tranche un pied de table en travers. Quelle hachure y va ?",
				),
				options: [O.endGrain, O.sideGrain, O.plywood],
				answer: 0,
				explain: t(
					"Cut across the fibres, the leg shows its end grain: ring arcs.",
					"Cortado de través às fibras, o pé mostra o topo: arcos de anéis.",
					"Coupé en travers des fibres, le pied montre son bois de bout : des arcs de cernes.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"A solid-wood top is cut lengthwise, along its grain. Which hatch?",
					"Um tampo maciço é cortado no comprimento, ao longo do veio. Qual hachura?",
					"Un dessus en bois massif est coupé en long, dans le sens du fil. Quelle hachure ?",
				),
				options: [O.endGrain, O.sideGrain, O.plywood],
				answer: 1,
				explain: t(
					"Cut along the fibres: long, slightly wavy lines running with the length.",
					"Cortado ao longo das fibras: linhas longas, levemente onduladas, no sentido do comprimento.",
					"Coupé dans le sens des fibres : longues lignes légèrement ondulées, parallèles à la longueur.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"On the top view, the arrows of A-A point left. Which part is drawn?",
					"Na vista superior, as setas de A-A apontam para a esquerda. Qual parte é desenhada?",
					"Sur la vue de dessus, les flèches de A-A pointent vers la gauche. Quelle partie dessine-t-on ?",
				),
				options: [
					t("The left part, looking left", "A parte esquerda, olhando para a esquerda", "La partie gauche, vue vers la gauche"),
					t("The right part", "A parte direita", "La partie droite"),
					t("Both halves", "As duas metades", "Les deux moitiés"),
				],
				answer: 0,
				explain: t(
					"Arrows show the viewing direction: you look left, so you draw the left part. It goes in the right side view’s place.",
					"As setas indicam o sentido do olhar: você olha para a esquerda e desenha a parte esquerda, no lugar da vista lateral direita.",
					"Les flèches donnent le sens d’observation : on regarde vers la gauche, on dessine la partie gauche, placée à la vue de côté droit.",
				),
			},
			quiz("plans:section", 2),
			quiz("plans:line:cutting"),
		],
	},

	// ─────────────────────────────────────────── Unit 2 · Lesson 2
	{
		id: "p2-parts",
		module: "plans",
		unit: 2,
		title: t("The parts of a piece", "As peças de um móvel", "Les pièces d’un meuble"),
		icon: "🪑",
		steps: [
			{
				type: "explain",
				title: t("Stile: the vertical member", "Montante: a peça vertical", "Le montant : la pièce verticale"),
				body: t(
					"A frame-and-panel door is a **frame** with a **panel** in a groove. The **vertical** members of the frame are the **stiles** (FR *montants*).",
					"Uma porta de quadro e almofada é um **quadro** com uma **almofada** num canal. As peças **verticais** do quadro são os **montantes**.",
					"Une porte à cadre est un **cadre** avec un **panneau** dans une rainure. Les pièces **verticales** du cadre sont les **montants**.",
				),
				scene: { kind: "furniture", furniture: "frame_door", seed: 1, highlight: "montant" },
			},
			{
				type: "explain",
				title: t("Rail: the horizontal member", "Travessa: a peça horizontal", "La traverse : la pièce horizontale"),
				body: t(
					"The **horizontal** members are the **rails** (FR *traverses*): top rail, bottom rail, sometimes a middle rail. They fit **between** the stiles.",
					"As peças **horizontais** são as **travessas**: superior, inferior e às vezes intermediária. Elas encaixam **entre** os montantes.",
					"Les pièces **horizontales** sont les **traverses** : traverse haute, basse, parfois intermédiaire. Elles s’assemblent **entre** les montants.",
				),
				scene: { kind: "furniture", furniture: "frame_door", seed: 1, highlight: "traverse" },
			},
			{
				type: "tap",
				prompt: t("Tap a stile (montant).", "Toque num montante.", "Touchez un montant."),
				scene: { kind: "furniture", furniture: "frame_door", seed: 1 },
				target: "montant",
				explain: t(
					"Stiles run the full height of the door, on each side.",
					"Os montantes vão por toda a altura da porta, de cada lado.",
					"Les montants font toute la hauteur de la porte, de chaque côté.",
				),
			},
			{
				type: "tap",
				prompt: t("Tap a rail (traverse).", "Toque numa travessa.", "Touchez une traverse."),
				scene: { kind: "furniture", furniture: "frame_door", seed: 1, explode: true },
				target: "traverse",
				explain: t(
					"Rails are horizontal and sit between the stiles. The panel floats in their groove.",
					"As travessas são horizontais e ficam entre os montantes. A almofada fica solta no canal.",
					"Les traverses sont horizontales, entre les montants. Le panneau est libre dans leur rainure.",
				),
			},
			{
				type: "explain",
				title: t("Legs and apron", "Pés e saia", "Pieds et ceinture"),
				body: t(
					"A table stands on **legs** (*pieds*). The **apron** (*ceinture*) is the set of horizontal pieces at one level under the **top** (*plateau*), joining the legs.",
					"Uma mesa se apoia nos **pés**. A **saia** (*ceinture*) é o conjunto de peças horizontais num mesmo nível sob o **tampo**, ligando os pés.",
					"Une table repose sur ses **pieds**. La **ceinture** est l’ensemble des pièces horizontales sur un même niveau, sous le **plateau**, qui relient les pieds.",
				),
				scene: { kind: "furniture", furniture: "table", seed: 3, highlight: "ceinture" },
			},
			{
				type: "tap",
				prompt: t("Tap a leg.", "Toque num pé.", "Touchez un pied."),
				scene: { kind: "furniture", furniture: "table", seed: 3 },
				target: "pied",
				explain: t(
					"The legs carry the whole piece, grain running vertically.",
					"Os pés sustentam a peça toda, com o veio na vertical.",
					"Les pieds portent tout le meuble, le fil à la verticale.",
				),
			},
			{
				type: "tap",
				prompt: t("Tap the apron (ceinture).", "Toque na saia.", "Touchez la ceinture."),
				scene: { kind: "furniture", furniture: "table", seed: 3 },
				target: "ceinture",
				explain: t(
					"The apron runs just under the top, from leg to leg.",
					"A saia fica logo abaixo do tampo, de pé a pé.",
					"La ceinture passe juste sous le plateau, d’un pied à l’autre.",
				),
			},
			{
				type: "explain",
				title: t("The stretcher", "A travessa inferior", "L’entretoise"),
				body: t(
					"Low down, a **stretcher** (*entretoise*) links the legs of a table or seat and stiffens them.",
					"Mais embaixo, a **travessa inferior** (*entretoise*) liga os pés de uma mesa ou assento e os enrijece.",
					"Dans le bas, l’**entretoise** relie les pieds d’une table ou d’un siège et les raidit.",
				),
				scene: { kind: "furniture", furniture: "stool", seed: 2, highlight: "entretoise" },
			},
			{
				type: "explain",
				title: t("A carcase", "Uma caixa", "Un caisson"),
				body: t(
					"A cabinet is a box: two **sides**, a **top**, a **bottom** (*fond*), a **back** (*dos*), **shelves** (*tablettes*) and a **toe kick** (*plinthe*) underneath.",
					"Um armário é uma caixa: duas **laterais**, um **tampo**, uma **base** (*fond*), um **fundo** (*dos*), **prateleiras** e um **rodapé** embaixo.",
					"Une armoire, c’est un caisson : deux **côtés**, un **dessus**, un **fond**, un **dos**, des **tablettes** et une **plinthe** dessous.",
				),
				scene: { kind: "furniture", furniture: "cabinet", seed: 5, explode: true },
			},
			{
				type: "match",
				prompt: t("Match each part to its name.", "Ligue cada peça ao seu nome.", "Associez chaque pièce à son nom."),
				scene: { kind: "furniture", furniture: "cabinet", seed: 5, explode: true },
				pairs: [
					{ part: "cote", label: t("Side", "Lateral", "Côté") },
					{ part: "fond", label: t("Bottom", "Base", "Fond") },
					{ part: "dos", label: t("Back", "Fundo", "Dos") },
					{ part: "tablette", label: t("Shelf", "Prateleira", "Tablette") },
					{ part: "plinthe", label: t("Toe kick", "Rodapé", "Plinthe") },
				],
			},
			{
				type: "tap",
				prompt: t("Tap a shelf on the drawing.", "Toque numa prateleira no desenho.", "Touchez une tablette sur le dessin."),
				scene: { kind: "drawing", furniture: "bookshelf", seed: 7, dims: "none" },
				target: "tablette",
				explain: t(
					"Shelves are the horizontal boards between the sides.",
					"As prateleiras são as tábuas horizontais entre as laterais.",
					"Les tablettes sont les planches horizontales entre les côtés.",
				),
			},
			quiz("plans:part:montant"),
			quiz("plans:part:traverse"),
			quiz("plans:part:pied"),
			quiz("plans:part:tablette"),
		],
	},

	// ─────────────────────────────────────────── Unit 2 · Lesson 3
	{
		id: "p2-bom",
		module: "plans",
		unit: 2,
		title: t("The cutting list", "A lista de corte", "La liste de débit"),
		icon: "📋",
		steps: [
			{
				type: "explain",
				title: t("From drawing to wood", "Do desenho à madeira", "Du plan au bois"),
				body: t(
					"The dimensions you read become the **cutting list** (*liste de débit*): every part, how many, and its size. From it you order and cut the material.",
					"As cotas que você lê viram a **lista de corte** (*liste de débit*): cada peça, quantas e sua medida. Com ela você compra e corta o material.",
					"Les cotes lues servent à établir la **liste de débit** : chaque pièce, sa quantité et ses dimensions. C’est d’elle qu’on tire la quantité de matériel.",
				),
				scene: { kind: "drawing", furniture: "nightstand", seed: 2, list: true },
			},
			{
				type: "explain",
				title: t("Letters and legend", "Letras e legenda", "Lettres et légende"),
				body: t(
					"Each part carries a **circled letter** on the views. A **legend** gives its name: « A : Dessus, G : Pieds ». The letter **I** is often skipped, too close to the number 1.",
					"Cada peça tem uma **letra num círculo** nas vistas. Uma **legenda** dá o nome: « A : Tampo, G : Pés ». A letra **I** costuma ser pulada, parecida demais com o número 1.",
					"Chaque pièce porte une **lettre cerclée** sur les vues. Une **légende** donne son nom : « A : Dessus, G : Pieds ». On saute souvent le **I**, trop proche du chiffre 1.",
				),
				scene: { kind: "drawing", furniture: "nightstand", seed: 2, letters: true },
			},
			{
				type: "explain",
				title: t("Identical parts, one line", "Peças iguais, uma linha", "Pièces identiques, une ligne"),
				body: t(
					"Identical parts share **one letter** and **one line** in the list, with the **quantity**: four identical legs = one line, quantity 4.",
					"Peças iguais têm **uma só letra** e **uma só linha** na lista, com a **quantidade**: quatro pés iguais = uma linha, quantidade 4.",
					"Les pièces identiques partagent **une lettre** et **une ligne** de la liste, avec la **quantité** : quatre pieds identiques = une ligne, quantité 4.",
				),
				scene: { kind: "drawing", furniture: "table", seed: 3, letters: true, highlight: "pied" },
			},
			{
				type: "tap",
				prompt: t(
					"Tap the legs on the drawing: they share one letter.",
					"Toque nos pés no desenho: eles têm a mesma letra.",
					"Touchez les pieds sur le dessin : ils partagent la même lettre.",
				),
				scene: { kind: "drawing", furniture: "table", seed: 3, letters: true },
				target: "pied",
				explain: t(
					"Same size, same material, same letter: one line in the list, quantity 4.",
					"Mesma medida, mesmo material, mesma letra: uma linha na lista, quantidade 4.",
					"Mêmes dimensions, même matériau, même lettre : une ligne dans la liste, quantité 4.",
				),
			},
			{
				type: "explain",
				title: t("The columns", "As colunas", "Les colonnes"),
				body: t(
					"A cutting list reads: **Description | Material | Quantity | Th. | W. | L.** Sizes always in the order **thickness × width × length**.",
					"Uma lista de corte tem: **Descrição | Material | Quantidade | Esp. | Larg. | Comp.** Medidas sempre na ordem **espessura × largura × comprimento**.",
					"Une liste de débit se lit : **Description | Matériau | Quantité | Ép. | Larg. | Long.** Les dimensions toujours dans l’ordre **épaisseur × largeur × longueur**.",
				),
				scene: { kind: "drawing", furniture: "cabinet", seed: 5, letters: true, list: true },
			},
			{
				type: "choice",
				prompt: t(
					"In the list, which column comes right after Quantity?",
					"Na lista, qual coluna vem logo depois de Quantidade?",
					"Dans la liste, quelle colonne suit la Quantité ?",
				),
				options: [
					t("Thickness", "Espessura", "Épaisseur"),
					t("Length", "Comprimento", "Longueur"),
					t("Width", "Largura", "Largeur"),
				],
				answer: 0,
				explain: t(
					"Thickness, then width, then length: the order never changes.",
					"Espessura, depois largura, depois comprimento: a ordem nunca muda.",
					"Épaisseur, puis largeur, puis longueur : l’ordre est invariable.",
				),
			},
			{
				type: "explain",
				title: t("Don’t forget the tenons", "Não esqueça as espigas", "N’oubliez pas les tenons"),
				body: t(
					"The drawing shows the rail **between** the legs. If it has **tenons**, add them to the length: 17\" + 1\" + 1\" = **19\"**. Panels get their thickness from a note, like « Contreplaqué 3/4\" ».",
					"O desenho mostra a travessa **entre** os pés. Se ela tem **espigas**, some-as ao comprimento: 17\" + 1\" + 1\" = **19\"**. Painéis têm a espessura numa nota, como « Compensado 3/4\" ».",
					"Le plan montre la traverse **entre** les pieds. Si elle a des **tenons**, ajoutez-les à la longueur : 17\" + 1\" + 1\" = **19\"**. Pour un panneau, l’épaisseur est en note : « Contreplaqué 3/4\" ».",
				),
				scene: { kind: "furniture", furniture: "table", seed: 3, highlight: "ceinture", explode: true },
			},
			{
				type: "choice",
				prompt: t(
					"An apron shows 17\" between legs and has a 1\" tenon at each end. What length goes in the list?",
					"Uma saia mede 17\" entre os pés e tem uma espiga de 1\" em cada ponta. Que comprimento vai na lista?",
					"Une ceinture mesure 17\" entre les pieds, avec un tenon de 1\" à chaque bout. Quelle longueur dans la liste ?",
				),
				options: [t("17\"", "17\"", "17\""), t("18\"", "18\"", "18\""), t("19\"", "19\"", "19\"")],
				answer: 2,
				explain: t(
					"17 + 1 + 1 = 19\". A dowelled part has nothing to add.",
					"17 + 1 + 1 = 19\". Uma peça com cavilhas não tem nada a somar.",
					"17 + 1 + 1 = 19\". Une pièce assemblée par goujons n’a rien à ajouter.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"A solid part is 200 mm along the grain and 300 mm across it. What is its length?",
					"Uma peça maciça mede 200 mm ao longo do veio e 300 mm de través. Qual é o comprimento?",
					"Une pièce en bois massif mesure 200 mm dans le sens du fil et 300 mm en travers. Quelle est sa longueur ?",
				),
				options: [t("200 mm", "200 mm", "200 mm"), t("300 mm", "300 mm", "300 mm")],
				answer: 0,
				explain: t(
					"Length always follows the grain, even when it’s the smaller number.",
					"O comprimento sempre segue o veio, mesmo quando é o número menor.",
					"La longueur suit toujours le fil, même si c’est la plus petite valeur.",
				),
			},
			quiz("plans:bom:repere", 2),
			quiz("plans:bom:dims"),
		],
	},
];
