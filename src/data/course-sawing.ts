// Sawing lessons of the "cuts" module: the three sections of wood, sawing patterns (C4 fig. 1.9 /
// 1.10), and milling (délignage C5 p. 194, tronçonnage C5 p. 195, refente). Scenes: saw_log,
// wood_planes, mill (see src/components/learn/SawScenes.tsx).

import type { L10n } from "#/lib/i18n";
import type { Lesson, Step, Unit } from "#/lib/learn/types";

const t = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });
const quiz = (itemKey: string, count?: number): Step => (count ? { type: "quiz", itemKey, count } : { type: "quiz", itemKey });

const P = {
	transversal: t("Transverse section", "Corte transversal", "Coupe transversale"),
	radial: t("Radial section", "Corte radial", "Coupe radiale"),
	tangential: t("Tangential section", "Corte tangencial", "Coupe tangentielle"),
	flat: t("Flat-sawn", "Tangencial", "Sur dosse"),
	rift: t("Rift-sawn", "Semirradial", "Faux quartier"),
	quarter: t("Quartersawn", "Radial", "Sur quartier"),
};

export const SAWING_UNITS: Unit[] = [
	{
		module: "cuts",
		index: 3,
		title: t("Sawing the log", "Desdobrando a tora", "Débiter la bille"),
		goal: t(
			"See which part of the log becomes which cut, for each way of sawing.",
			"Ver qual parte da tora vira qual corte, para cada maneira de serrar.",
			"Voir quelle partie de la bille devient quel débit, selon la façon de scier.",
		),
	},
	{
		module: "cuts",
		index: 4,
		title: t("From board to part", "Da tábua à peça", "De la planche à la pièce"),
		goal: t(
			"Rip, crosscut, resaw and square: name each cut and say why it is made.",
			"Refilar, destopar, desdobrar e esquadrejar: nomear cada corte e dizer por que é feito.",
			"Déligner, tronçonner, refendre et équarrir : nommer chaque coupe et dire pourquoi on la fait.",
		),
	},
];

export const SAWING_COURSE: Lesson[] = [
	// ───────────────────────────────────────────── the three sections
	{
		id: "c3-planes",
		module: "cuts",
		unit: 3,
		title: t("Three ways to cut wood", "Três maneiras de cortar a madeira", "Les trois coupes du bois"),
		icon: "🔪",
		steps: [
			{
				type: "explain",
				title: t("Three planes", "Três planos", "Trois plans"),
				body: t(
					"Wood is studied on **three sections**: **transverse** (across the fibres), **radial** (through the pith, along a ray) and **tangential** (away from the pith, tangent to a ring). Each one shows the wood differently.",
					"A madeira é estudada em **três cortes**: **transversal** (através das fibras), **radial** (pela medula, ao longo de um raio) e **tangencial** (longe da medula, tangente a um anel). Cada um mostra a madeira de um jeito.",
					"On étudie le bois sur **trois coupes** : **transversale** (en travers des fibres), **radiale** (par la moelle, le long d’un rayon) et **tangentielle** (loin de la moelle, tangente à un cerne). Chacune montre le bois autrement.",
				),
				scene: { kind: "wood_planes", species: "red_oak" },
			},
			{
				type: "explain",
				title: P.transversal,
				body: t(
					"Cut **across the fibres** and you get the **end grain** (FR *bois de bout*): rings are circles around the pith, rays run like spokes.",
					"Cortando **através das fibras** você obtém o **topo**: os anéis são círculos em volta da medula e os raios saem como os de uma roda.",
					"Une coupe **en travers des fibres** donne le **bois de bout** : les cernes font des cercles autour de la moelle, les rayons partent comme les rayons d’une roue.",
				),
				scene: { kind: "wood_planes", plane: "transversal", species: "red_oak", animate: true },
			},
			{
				type: "explain",
				title: P.radial,
				body: t(
					"A cut **through the pith**, along a ray, opens a **quartersawn face**: rings become straight, tight lines, and the rays show as shiny flecks (FR *maillure*).",
					"Um corte **pela medula**, ao longo de um raio, abre uma **face radial**: os anéis viram linhas retas e juntas, e os raios aparecem como manchas brilhantes (espelhado).",
					"Une coupe **par la moelle**, le long d’un rayon, ouvre une **face sur quartier** : les cernes deviennent des lignes droites et serrées, et les rayons font des taches brillantes, la **maillure**.",
				),
				scene: { kind: "wood_planes", plane: "radial", species: "red_oak", animate: true },
			},
			{
				type: "explain",
				title: P.tangential,
				body: t(
					"A cut **tangent to a ring**, away from the pith, opens a **flat-sawn face**: the rings are cut at a slant and draw arches (cathedrals). Careful: in the C4 guide, the word *tangentiel* labels the 45° rift board; in wood anatomy, the tangential section is this one, parallel to the rings.",
					"Um corte **tangente a um anel**, longe da medula, abre uma **face tangencial**: os anéis são cortados de viés e desenham arcos (catedrais). No guia C4 a palavra *tangentiel* aparece junto do corte a 45°; em anatomia, o corte tangencial é este, paralelo aos anéis.",
					"Une coupe **tangente à un cerne**, loin de la moelle, ouvre une **face sur dosse** : les cernes sont coupés en biais et dessinent des arcs (cathédrales). Attention : dans le guide C4, le mot *tangentiel* accompagne le faux quartier à 45° ; en anatomie du bois, la coupe tangentielle est celle-ci, parallèle aux cernes.",
				),
				scene: { kind: "wood_planes", plane: "tangential", species: "red_oak", animate: true },
			},
			{
				type: "tap",
				prompt: t("Tap the radial plane.", "Toque no plano radial.", "Touchez le plan de la coupe radiale."),
				scene: { kind: "wood_planes", species: "red_oak" },
				target: "radial",
				explain: t("The radial plane goes through the pith.", "O plano radial passa pela medula.", "Le plan radial passe par la moelle."),
			},
			{
				type: "tap",
				prompt: t("Tap the tangential plane.", "Toque no plano tangencial.", "Touchez le plan de la coupe tangentielle."),
				scene: { kind: "wood_planes", species: "red_oak" },
				target: "tangential",
				explain: t(
					"The tangential plane stays away from the pith and just touches a ring.",
					"O plano tangencial fica longe da medula e só toca um anel.",
					"Le plan tangentiel reste loin de la moelle et touche un cerne.",
				),
			},
			{
				type: "choice",
				prompt: t("Which section shows the growth rings as full circles?", "Qual corte mostra os anéis como círculos inteiros?", "Quelle coupe montre les cernes en cercles complets ?"),
				options: [P.transversal, P.radial, P.tangential],
				answer: 0,
				explain: t(
					"Only a cut across the fibres (the end) shows whole rings.",
					"Só um corte através das fibras (o topo) mostra anéis inteiros.",
					"Seule une coupe en travers des fibres (le bout) montre des cernes entiers.",
				),
			},
			{
				type: "predict",
				prompt: t(
					"We saw along the radial plane. What will the new face look like?",
					"Vamos serrar no plano radial. Como será a nova face?",
					"On scie selon le plan radial. À quoi ressemblera la nouvelle face ?",
				),
				scene: { kind: "wood_planes", species: "white_oak", highlight: "radial" },
				options: [
					t("Straight tight lines with ray fleck", "Linhas retas e juntas com espelhado", "Des lignes droites serrées avec de la maillure"),
					t("Arches (cathedrals)", "Arcos (catedrais)", "Des arcs (cathédrales)"),
					t("Circles", "Círculos", "Des cercles"),
				],
				answer: 0,
				reveal: { kind: "wood_planes", plane: "radial", species: "white_oak", animate: true },
				explain: t(
					"Radial = quartersawn face: straight rings and ray fleck.",
					"Radial = face radial: anéis retos e espelhado.",
					"Radiale = face sur quartier : cernes droits et maillure.",
				),
			},
			quiz("cuts:quarter"),
			quiz("cuts:flat"),
		],
	},
	// ───────────────────────────────────────────── plot sawing
	{
		id: "c3-plot",
		module: "cuts",
		unit: 3,
		title: t("Through-and-through sawing", "Desdobro em pranchas paralelas", "Le sciage en plot"),
		icon: "🪚",
		steps: [
			{
				type: "explain",
				title: t("Board after board", "Tábua após tábua", "Planche après planche"),
				body: t(
					"The most common way (C4, fig. 1.9, *sciage en plot*, i.e. flat sawing): the log sits on the carriage and is sawn **board after board**, with parallel kerfs, until nothing is left.",
					"O jeito mais comum (C4, fig. 1.9): a tora fica no carro e é serrada **tábua após tábua**, com cortes paralelos, até o fim.",
					"La façon la plus courante (C4, fig. 1.9, *sciage en plot*, c’est-à-dire le sciage sur dosse) : la bille est placée sur le chariot et sciée **planche après planche**, traits parallèles, jusqu’à ce qu’elle soit entièrement débitée.",
				),
				scene: { kind: "saw_log", pattern: "plot", species: "red_oak", stage: "kerfs", animate: true },
			},
			{
				type: "explain",
				title: t("What each part becomes", "O que cada parte vira", "Ce que devient chaque partie"),
				body: t(
					"Colours show the cut the wood gives at each spot: **yellow** = flat-sawn (rings nearly parallel to the face), **blue** = rift (about 45°), **green** = quartersawn (rings square to the face), **red** = pith.",
					"As cores mostram o corte que a madeira dá em cada lugar: **amarelo** = tangencial (anéis quase paralelos à face), **azul** = semirradial (cerca de 45°), **verde** = radial (anéis perpendiculares à face), **vermelho** = medula.",
					"Les couleurs montrent le débit que donne le bois à chaque endroit : **jaune** = sur dosse (cernes presque parallèles à la face), **bleu** = faux quartier (environ 45°), **vert** = sur quartier (cernes perpendiculaires à la face), **rouge** = cœur (moelle).",
				),
				scene: { kind: "saw_log", pattern: "plot", species: "red_oak", stage: "zones" },
			},
			{
				type: "explain",
				title: t("Two kinds of grain", "Dois tipos de veio", "Deux grains de bois"),
				body: t(
					"Near the bark the kerfs run almost parallel to the rings: **flat-sawn** boards. In the middle you always get a few **quartersawn** boards, so this method gives « two different grains ». The outermost pieces have only one sawn face: the **slabs** (FR *croûtes*).",
					"Perto da casca os cortes seguem quase paralelos aos anéis: tábuas **tangenciais**. No meio sempre saem algumas tábuas **radiais**: dois tipos de veio. As peças de fora têm só uma face serrada: as **costaneiras**.",
					"Près de l’écorce, les traits de scie sont presque parallèles aux cernes : planches **sur dosse**. Au centre, on obtient toujours quelques planches **sur quartier** : cette méthode donne « deux grains de bois différents ». Les pièces extérieures n’ont qu’une face sciée : ce sont les **croûtes**.",
				),
				scene: { kind: "saw_log", pattern: "plot", species: "red_oak", stage: "apart", animate: true },
			},
			{
				type: "tap",
				prompt: t("Tap wood that will be quartersawn.", "Toque na madeira que será radial.", "Touchez du bois qui sera sur quartier."),
				scene: { kind: "saw_log", pattern: "plot", species: "red_oak", stage: "apart" },
				target: "quartier",
				explain: t(
					"Quartersawn wood comes from the centre boards, near their edges, where the rings stand upright.",
					"A madeira radial vem das tábuas do centro, perto das bordas, onde os anéis ficam em pé.",
					"Le bois sur quartier vient des planches du centre, vers leurs chants, là où les cernes sont debout.",
				),
			},
			{
				type: "tap",
				prompt: t("Tap a slab.", "Toque numa costaneira.", "Touchez une croûte."),
				scene: { kind: "saw_log", pattern: "plot", species: "red_oak", stage: "apart" },
				target: "croute",
				explain: t(
					"The slabs are the outside pieces with bark on their round face.",
					"As costaneiras são as peças de fora, com casca na face curva.",
					"Les croûtes sont les pièces extérieures, avec l’écorce sur leur face ronde.",
				),
			},
			{
				type: "predict",
				prompt: t(
					"A board sawn right under the bark: which cut is it?",
					"Uma tábua serrada logo abaixo da casca: qual é o corte?",
					"Une planche sciée juste sous l’écorce : quel débit ?",
				),
				scene: { kind: "saw_log", pattern: "plot", species: "white_ash", stage: "kerfs" },
				options: [P.flat, P.rift, P.quarter],
				answer: 0,
				reveal: { kind: "saw_log", pattern: "plot", species: "white_ash", stage: "zones", highlight: "dosse" },
				explain: t(
					"Near the bark the rings are almost parallel to the kerf: flat-sawn.",
					"Perto da casca os anéis ficam quase paralelos ao corte: tangencial.",
					"Près de l’écorce, les cernes sont presque parallèles au trait de scie : sur dosse.",
				),
			},
			{
				type: "choice",
				prompt: t("The centre board, sawn through the pith, is…", "A tábua do centro, serrada pela medula, é…", "La planche du centre, sciée par la moelle, est…"),
				scene: { kind: "saw_log", pattern: "plot", species: "red_oak", stage: "zones", highlight: "coeur" },
				options: [
					t("A pith board, prone to checks", "Uma tábua com medula, propensa a rachar", "Une planche de cœur, sujette aux gerces"),
					t("The best flat-sawn board", "A melhor tábua tangencial", "La plus belle planche sur dosse"),
					t("A slab", "Uma costaneira", "Une croûte"),
				],
				answer: 0,
				explain: t(
					"The pith and the juvenile wood around it check and split: the board is often downgraded. Each half of it is quartersawn.",
					"A medula e a madeira juvenil em volta racham: a tábua costuma ser desclassificada. Cada metade dela é radial.",
					"La moelle et le bois juvénile autour provoquent gerces et fentes : la planche est souvent déclassée. Chaque moitié est sur quartier.",
				),
			},
			quiz("cuts:mixed"),
			quiz("cuts:pith"),
		],
	},
	// ───────────────────────────────────────────── quarter sawing
	{
		id: "c3-quarter",
		module: "cuts",
		unit: 3,
		title: t("Quartersawing", "Desdobro radial", "Le sciage sur quartier"),
		icon: "🍰",
		steps: [
			{
				type: "explain",
				title: t("First, quarter the log", "Primeiro, os quartos", "D’abord, les quartiers"),
				body: t(
					"Here the log is first opened in **four quarters** through the pith, then each quarter is sawn so the faces follow the rays as much as possible. The C4 guide compares **four methods** (fig. 1.10, three of them drawn on one quarter). Here is method 4, the most common.",
					"Aqui a tora é primeiro aberta em **quatro quartos** pela medula, e cada quarto é serrado para as faces seguirem os raios ao máximo. O guia C4 compara **quatro métodos** (fig. 1.10). Este é o método 4, o mais comum.",
					"Ici, la bille est d’abord ouverte en **quatre quartiers** par la moelle, puis chaque quartier est scié pour que les faces suivent le plus possible les rayons. Le guide C4 compare **quatre méthodes** (fig. 1.10, trois sont dessinées sur un quartier). Voici la méthode 4, d’usage courant.",
				),
				scene: { kind: "saw_log", pattern: "quartier4", species: "white_oak", animate: true },
			},
			{
				type: "explain",
				title: t("Method 4: common", "Método 4: o comum", "Méthode 4 : d’usage courant"),
				body: t(
					"One set of parallel cuts at **45°** across the quarter: good results with minimal waste, but **several outer boards are not along the rays** (blue = rift).",
					"Uma série de cortes paralelos a **45°** no quarto: bons resultados com perda mínima, mas **várias tábuas de fora não seguem os raios** (azul = semirradial).",
					"Une série de traits parallèles à **45°** dans le quartier : bons résultats avec des pertes minimales, mais **plusieurs planches du côté extérieur ne sont pas sciées dans le sens des rayons** (bleu = faux quartier).",
				),
				scene: { kind: "saw_log", pattern: "quartier4", species: "white_oak", stage: "apart" },
			},
			{
				type: "explain",
				title: t("Method 1: truly radial", "Método 1: radial de verdade", "Méthode 1 : vraiment radiale"),
				body: t(
					"Cuts run **radially, from the bark to the centre**. The wood checks less and warps less, but the method is **costly**: the wedges between the boards are lost.",
					"Os cortes seguem **no sentido radial, da casca ao centro**. A madeira racha e empena menos, mas o método é **caro**: as cunhas entre as tábuas se perdem.",
					"Coupes **dans le sens radial, de l’écorce vers le centre**. Le bois ne fendille pas et gauchit moins, mais la méthode est **coûteuse** à cause des pertes.",
				),
				scene: { kind: "saw_log", pattern: "quartier1", species: "white_oak", animate: true },
			},
			{
				type: "explain",
				title: t("Method 3: every board along the rays", "Método 3: todas nos raios", "Méthode 3 : toutes dans les rayons"),
				body: t(
					"Cuts from **both faces** of the quarter meet on its 45° line, like nested L shapes: every board runs along the rays, with beautiful figure and little waste.",
					"Cortes das **duas faces** do quarto se encontram na linha de 45°, como letras L encaixadas: todas as tábuas seguem os raios, com belo desenho e pouca perda.",
					"Des traits partant des **deux faces** du quartier se rejoignent sur sa ligne à 45°, comme des L emboîtés : toutes les planches sont coupées dans le sens des rayons, avec de beaux effets de grain et peu de pertes.",
				),
				scene: { kind: "saw_log", pattern: "quartier3", species: "white_oak", animate: true },
			},
			{
				type: "explain",
				title: t("Method 2: rays cut across", "Método 2: raios cortados", "Méthode 2 : rayons coupés"),
				body: t(
					"Bands of cuts at different angles, each **across the rays**: the figure is less visible because the rays are cut, and the boards tend to **warp and twist**.",
					"Faixas de cortes em ângulos diferentes, cada uma **através dos raios**: o desenho aparece menos porque os raios são cortados, e as tábuas tendem a **empenar e torcer**.",
					"Des bandes de traits à des angles différents, chacune **en travers des rayons** : le grain est moins apparent parce que les rayons médullaires ont été coupés, et le bois a tendance à **gauchir et à tordre**.",
				),
				scene: { kind: "saw_log", pattern: "quartier2", species: "white_oak", animate: true },
			},
			{
				type: "tap",
				prompt: t(
					"Method 4: tap an outer board that is NOT quartersawn.",
					"Método 4: toque numa tábua de fora que NÃO é radial.",
					"Méthode 4 : touchez une planche extérieure qui n’est PAS sur quartier.",
				),
				scene: { kind: "saw_log", pattern: "quartier4", species: "white_oak", stage: "apart" },
				target: "faux_quartier",
				explain: t(
					"The outer boards of each quarter are rift: their faces no longer follow the rays.",
					"As tábuas de fora de cada quarto são semirradiais: as faces não seguem mais os raios.",
					"Les planches extérieures de chaque quartier sont en faux quartier : leurs faces ne suivent plus les rayons.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"Which method gives only boards along the rays, with little waste?",
					"Qual método dá só tábuas nos raios, com pouca perda?",
					"Quelle méthode donne seulement des planches dans le sens des rayons, avec peu de pertes ?",
				),
				options: [t("Method 1", "Método 1", "Méthode 1"), t("Method 2", "Método 2", "Méthode 2"), t("Method 3", "Método 3", "Méthode 3"), t("Method 4", "Método 4", "Méthode 4")],
				answer: 2,
				explain: t(
					"Method 3: all boards along the rays, little waste. Method 1 is radial too, but wasteful.",
					"Método 3: todas nos raios, pouca perda. O método 1 também é radial, mas desperdiça.",
					"Méthode 3 : toutes dans le sens des rayons, peu de pertes. La méthode 1 est radiale aussi, mais coûteuse.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"Why is quartersawn wood more expensive than flat-sawn?",
					"Por que a madeira radial é mais cara que a tangencial?",
					"Pourquoi le bois sur quartier coûte-t-il plus cher que le bois sur dosse ?",
				),
				options: [
					t("More handling and more waste per log", "Mais manuseio e mais perda por tora", "Plus de manipulations et plus de pertes par bille"),
					t("It comes from rarer trees", "Vem de árvores mais raras", "Il vient d’arbres plus rares"),
					t("It dries faster", "Seca mais rápido", "Il sèche plus vite"),
				],
				answer: 0,
				explain: t(
					"Same tree: the log is turned and re-sawn more often, and more wood is lost.",
					"Mesma árvore: a tora é virada e serrada mais vezes, e mais madeira se perde.",
					"C’est le même arbre : la bille est tournée et resciée plus souvent, et on perd plus de bois.",
				),
			},
			quiz("cuts:quarter"),
			quiz("cuts:rift"),
		],
	},
	// ───────────────────────────────────────────── milling
	{
		id: "c4-mill",
		module: "cuts",
		unit: 4,
		title: t("Rip, crosscut, resaw", "Refilar, destopar, desdobrar", "Déligner, tronçonner, refendre"),
		icon: "🪵",
		steps: [
			{
				type: "explain",
				title: t("Ripping (délignage)", "Refilar", "Le délignage"),
				body: t(
					"**Ripping** is a cut **along the grain** (C5 p. 194). On a rough board it removes the **wane** (FR *flache*, the bark left on the edges) and sets the width.",
					"**Refilar** é um corte **a favor do veio** (no sentido do comprimento). Numa tábua bruta ele tira o **esmoado** (casca que ficou nas bordas) e define a largura.",
					"Le **délignage** est une « coupe de débit dans le sens du fil du bois » (C5 p. 194). Sur une planche brute, il enlève la **flache** (l’écorce restée sur les chants) et met la pièce à largeur.",
				),
				scene: { kind: "mill", op: "delignage", species: "red_oak", animate: true },
			},
			{
				type: "explain",
				title: t("Crosscutting (tronçonnage)", "Destopar", "Le tronçonnage"),
				body: t(
					"**Crosscutting** is a cut **across the grain** (C5 p. 195). It sets the length and removes the checked ends of the board.",
					"**Destopar** é um corte **através do veio**. Define o comprimento e tira as pontas rachadas da tábua.",
					"Le **tronçonnage** est une « coupe en travers du fil du bois » (C5 p. 195). Il met la pièce à longueur et enlève les bouts fendus de la planche.",
				),
				scene: { kind: "mill", op: "tronconnage", species: "red_oak", animate: true },
			},
			{
				type: "tap",
				prompt: t("Tap the ripping line.", "Toque na linha de refilo.", "Touchez le trait de délignage."),
				scene: { kind: "mill", op: "choose", species: "yellow_birch" },
				target: "delignage",
				explain: t("Ripping runs along the grain, the length of the board.", "O refilo segue o veio, no comprimento da tábua.", "Le délignage suit le fil, sur la longueur de la planche."),
			},
			{
				type: "tap",
				prompt: t("Tap the crosscut line.", "Toque na linha de destopo.", "Touchez le trait de tronçonnage."),
				scene: { kind: "mill", op: "choose", species: "yellow_birch" },
				target: "tronconnage",
				explain: t("Crosscutting goes across the grain.", "O destopo vai através do veio.", "Le tronçonnage va en travers du fil."),
			},
			{
				type: "choice",
				prompt: t(
					"When cutting parts from rough boards (C5), which order?",
					"Ao tirar peças de tábuas brutas, qual ordem?",
					"Au débitage des pièces (C5), dans quel ordre ?",
				),
				options: [
					t("Rip (band saw), then crosscut", "Refilar (serra de fita), depois destopar", "Délignage (scie à ruban), puis tronçonnage (ébouteuse)"),
					t("Crosscut, then rip", "Destopar, depois refilar", "Tronçonnage, puis délignage"),
					t("Plane first, then saw", "Aplainar primeiro, depois serrar", "Raboter d’abord, puis scier"),
				],
				answer: 0,
				explain: t(
					"The C5 guide lines up parts of the same width for one continuous rip, then crosscuts them to length.",
					"O guia C5 alinha as peças da mesma largura para um refilo contínuo, depois as destopa no comprimento.",
					"Le guide C5 aligne les pièces de même largeur pour un délignage continu, puis les tronçonne à longueur.",
				),
			},
			{
				type: "explain",
				title: t("Resawing (refente)", "Desdobrar na espessura", "La refente"),
				body: t(
					"**Resawing** splits a thick board **in its thickness**, along the grain, usually at the band saw. Open the two halves like a book: their faces are **mirror images** (book-matched).",
					"**Desdobrar na espessura** divide uma tábua grossa **na espessura**, a favor do veio, geralmente na serra de fita. Abra as metades como um livro: as faces ficam **espelhadas**.",
					"**Refendre sur l’épaisseur**, c’est scier une planche épaisse **dans son épaisseur**, dans le sens du fil, souvent à la scie à ruban. Ouvrez les deux moitiés comme un livre : leurs faces sont **en miroir** (appareillage en livre).",
				),
				scene: { kind: "mill", op: "refente", species: "black_walnut", animate: true },
			},
			{
				type: "predict",
				prompt: t(
					"After resawing, we open the two halves like a book. Their faces will be…",
					"Depois de desdobrar, abrimos as metades como um livro. As faces serão…",
					"Après la refente, on ouvre les deux moitiés comme un livre. Leurs faces seront…",
				),
				scene: { kind: "mill", op: "refente", species: "black_cherry" },
				options: [
					t("Mirror images", "Espelhadas", "En miroir"),
					t("Exactly the same, not mirrored", "Idênticas, sem espelhar", "Identiques, sans miroir"),
					t("Unrelated", "Sem relação", "Sans rapport"),
				],
				answer: 0,
				reveal: { kind: "mill", op: "refente", species: "black_cherry", animate: true },
				explain: t(
					"The two faces were touching, so the figure is mirrored across the joint.",
					"As duas faces se tocavam, então o desenho fica espelhado na junta.",
					"Les deux faces se touchaient : le dessin est en miroir de part et d’autre du joint.",
				),
			},
		],
	},
	{
		id: "c4-square",
		module: "cuts",
		unit: 4,
		title: t("Squaring the log", "Esquadrejar a tora", "Équarrir la bille"),
		icon: "⬛",
		steps: [
			{
				type: "explain",
				title: t("Squaring (équarrissage)", "Esquadrejar", "L’équarrissage"),
				body: t(
					"**Squaring** removes the four slabs to leave a piece with a square section (a *cant*, FR *équarri*). Those slabs are the losses that make truly radial quartersawing costly.",
					"**Esquadrejar** tira as quatro costaneiras e deixa uma peça de seção quadrada. Essas costaneiras são as perdas que tornam o desdobro radial caro.",
					"**Équarrir**, c’est enlever les quatre croûtes pour laisser une pièce à section carrée (un **équarri**). Ce sont les « pertes à l’équarrissage » qui rendent la méthode 1 sur quartier coûteuse.",
				),
				scene: { kind: "saw_log", pattern: "equarrissage", species: "white_pine", animate: true },
			},
			{
				type: "tap",
				prompt: t("Tap the squared piece.", "Toque na peça esquadrejada.", "Touchez l’équarri."),
				scene: { kind: "saw_log", pattern: "equarrissage", species: "white_pine", stage: "apart" },
				target: "cant",
				explain: t("The cant is the square heart of the log.", "O bloco é o coração quadrado da tora.", "L’équarri est le cœur carré de la bille."),
			},
			{
				type: "choice",
				prompt: t(
					"A squared cant contains the pith. What should you expect as it dries?",
					"Um bloco esquadrejado contém a medula. O que esperar na secagem?",
					"Un équarri contient la moelle. À quoi s’attendre au séchage ?",
				),
				scene: { kind: "cut", cut: "boxed_heart", species: "white_pine", view: "bout" },
				options: [
					t("Radial checks from the pith", "Rachaduras radiais a partir da medula", "Des gerces radiales depuis la moelle"),
					t("No movement at all", "Nenhum movimento", "Aucun mouvement"),
					t("It cups like a flat board", "Encanoa como uma tábua tangencial", "Il tuile comme une planche sur dosse"),
				],
				answer: 0,
				explain: t(
					"A boxed heart shrinks more around the rings than across them, so it checks radially.",
					"A medula encerrada contrai mais ao longo dos anéis do que através deles, então racha radialmente.",
					"Un cœur enfermé se retire plus le long des cernes qu’en travers : il gerce en rayons.",
				),
			},
			{
				type: "predict",
				prompt: t(
					"Plot sawing (board after board): where do the flat-sawn boards come from?",
					"Desdobro em pranchas paralelas: de onde vêm as tábuas tangenciais?",
					"Sciage en plot : d’où viennent les planches sur dosse ?",
				),
				scene: { kind: "saw_log", pattern: "plot", species: "red_oak", stage: "log" },
				options: [
					t("Near the bark, top and bottom", "Perto da casca, em cima e embaixo", "Près de l’écorce, en haut et en bas"),
					t("Through the pith", "Pela medula", "Par la moelle"),
					t("From the sides, left and right", "Das laterais, esquerda e direita", "Des côtés, à gauche et à droite"),
				],
				answer: 0,
				reveal: { kind: "saw_log", pattern: "plot", species: "red_oak", stage: "zones", highlight: "dosse", animate: true },
				explain: t(
					"The outer boards cut the rings almost flat: flat-sawn.",
					"As tábuas de fora cortam os anéis quase na horizontal: tangenciais.",
					"Les planches extérieures coupent les cernes presque à plat : sur dosse.",
				),
			},
			quiz("cuts:slab"),
			quiz("cuts:boxed_heart"),
		],
	},
];
