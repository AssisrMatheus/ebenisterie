// « Outils manuels » (hand tools only). Source: CEMEQ 5352-04 « Fabrication avec des outils
// manuels », ch. 2 (outils, p. 33-95), ch. 3 (affûtage, p. 97-117), ch. 4 (serrage). Part names
// follow the guide's figures (fig. 2.67 rabot: base, semelle, nez, talon, pommeau, poignée,
// support, fer, contre-fer, presseur, excentrique, roulette, bras d'ajustement latéral).

import type { L10n } from "#/lib/i18n";
import type { Lesson, Step, Unit } from "#/lib/learn/types";

const t = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });
const quiz = (itemKey: string, count?: number): Step => (count ? { type: "quiz", itemKey, count } : { type: "quiz", itemKey });

export const TOOLS_UNITS: Unit[] = [
	{
		module: "tools",
		index: 0,
		title: t("Measuring and marking", "Medir e traçar", "Mesurer et tracer"),
		goal: t("Name the marking tools and set a gauge and a bevel.", "Nomear as ferramentas de traçar e regular graminho e suta.", "Nommer les outils de traçage, régler un trusquin et une fausse équerre."),
	},
	{
		module: "tools",
		index: 1,
		title: t("Sawing", "Serrar", "Scier"),
		goal: t("Pick the right saw and cut beside the line.", "Escolher a serra certa e cortar ao lado da linha.", "Choisir la bonne scie et scier à côté du trait."),
	},
	{
		module: "tools",
		index: 2,
		title: t("The plane", "A plaina", "Le rabot"),
		goal: t("Know its parts, take it apart, set it up and push it right.", "Conhecer as peças, desmontar, regular e empurrar certo.", "Connaître ses pièces, le démonter, le régler et bien le pousser."),
	},
	{
		module: "tools",
		index: 3,
		title: t("Chisels, scrapers and files", "Formões, raspadores e limas", "Ciseaux, racloirs et limes"),
		goal: t("Use edge tools safely and prepare a scraper.", "Usar ferramentas de corte com segurança e preparar o raspador.", "Utiliser les outils tranchants sans danger et préparer un racloir."),
	},
	{
		module: "tools",
		index: 4,
		title: t("Sharpening", "Afiar", "L’affûtage"),
		goal: t("Grinder, oil stone, burr: sharpen a chisel or a plane iron.", "Esmeril, pedra, rebarba: afiar um formão ou um ferro.", "Touret, pierre à l’huile, morfil : affûter un ciseau ou un fer de rabot."),
	},
	{
		module: "tools",
		index: 5,
		title: t("Striking, clamping, boring", "Bater, fixar, furar", "Frapper, serrer, percer"),
		goal: t("Hammer or mallet, clamps and the brace.", "Martelo ou maço, grampos e o arco de pua.", "Marteau ou maillet, serres et vilebrequin."),
	},
	{
		module: "tools",
		index: 6,
		title: t("Clamps and vises", "Grampos e morsas", "Les serres et l’étau"),
		goal: t(
			"Name each clamp, pick it for the job, hold a piece safely and clamp a glue-up.",
			"Nomear cada grampo, escolhê-lo, segurar uma peça e apertar uma colagem.",
			"Nommer chaque serre, la choisir pour la tâche, tenir une pièce en sécurité et serrer un collage.",
		),
	},
];

export const TOOLS_COURSE: Lesson[] = [
	// ───────────────────────────────────────────── measuring & marking
	{
		id: "t0-mark",
		module: "tools",
		unit: 0,
		title: t("Marking tools", "Ferramentas de traçar", "Les outils de traçage"),
		icon: "📏",
		steps: [
			{
				type: "explain",
				title: t("The marking gauge", "O graminho", "Le trusquin"),
				body: t(
					"The **marking gauge** scribes a line **parallel** to a reference face or edge. Loosen the locking screw, set the head with a rule, lock it. The pin sticks out about **2 mm**.",
					"O **graminho** risca uma linha **paralela** a uma face ou canto de referência. Solte o parafuso, ajuste a cabeça com uma régua e trave. A ponta sai cerca de **2 mm**.",
					"Le **trusquin** trace un trait **parallèle** à une face ou à un chant de référence. On desserre la vis de blocage, on règle la tête à la règle, on bloque. La pointe dépasse d’environ **2 mm** (C4).",
				),
				scene: { kind: "tool", tool: "marking_gauge", motion: "turn" },
			},
			{
				type: "explain",
				title: t("How to hold it", "Como segurar", "Comment le tenir"),
				body: t(
					"Stem between index and middle finger, head pressed against the reference, tipped slightly, and **push it away from you** — light lines, never deep.",
					"Haste entre o indicador e o médio, cabeça contra a referência, levemente inclinado, **empurrando para longe** — traços leves.",
					"La tige entre l’index et le majeur, la tête bien appuyée sur la référence, légèrement inclinée, et on **pousse devant soi** : des traits légers, jamais profonds.",
				),
				scene: { kind: "tool", tool: "marking_gauge", motion: "use" },
			},
			quiz("tools:game:gauge", 2),
			{
				type: "explain",
				title: t("Squares and the sliding bevel", "Esquadros e suta", "Équerres et fausse équerre"),
				body: t(
					"The **try square** checks and marks 90°; the **mitre square** 45° (the *combination square* does both). The **sliding bevel** locks at any angle, set from a cut piece or a protractor.",
					"O **esquadro** verifica e traça 90°; o de meia-esquadria 45°. A **suta** trava em qualquer ângulo, ajustada numa peça ou num transferidor.",
					"L’**équerre** vérifie et trace l’angle droit ; l’**équerre à onglet** le 45° (l’*équerre combinée* fait les deux). La **fausse équerre** se bloque à n’importe quel angle, réglée sur une pièce déjà coupée ou au rapporteur.",
				),
				scene: { kind: "tool", tool: "bevel", motion: "turn" },
			},
			quiz("tools:game:bevel", 2),
			{
				type: "explain",
				title: t("Knife, not pencil", "Faca, não lápis", "Le couteau à tracer"),
				body: t(
					"For joinery, the **marking knife** cuts the fibres: a sharper line, and a slot where the saw or chisel can start. Its **flat face goes against the square, on the side you keep**, along the grain.",
					"Na marcenaria, a **faca de traçar** corta as fibras: linha mais nítida e um sulco para a serra ou o formão começar. A **face plana vai contra o esquadro, do lado da peça**.",
					"Pour les assemblages, le **couteau à tracer** tranche les fibres : un trait plus net, où la scie ou le ciseau s’amorce. Sa **face plate s’appuie contre l’équerre, du côté conservé**, dans le sens du fil.",
				),
				scene: { kind: "tool", tool: "marking_knife", motion: "turn" },
			},
			quiz("tools:name:marking_gauge"),
			quiz("tools:job:bevel"),
			quiz("tools:name:square"),
		],
	},
	// ───────────────────────────────────────────── measuring & squaring
	{
		id: "t0-square",
		module: "tools",
		unit: 0,
		title: t("Measuring and squaring", "Medir e esquadrejar", "Mesurer et équerrer"),
		icon: "📐",
		steps: [
			{
				type: "explain",
				title: t("Reading the rule", "Ler a régua", "Lire la règle"),
				body: t(
					"The **tape** and the **steel rule** are the main instruments (C3). In inches, each inch is split in halves, quarters, eighths and **sixteenths**: the longer the tick, the bigger the fraction.",
					"A **trena** e a **régua de aço** são os instrumentos principais. Em polegadas, cada polegada se divide em meios, quartos, oitavos e **dezesseis avos**.",
					"Le **ruban à mesurer** et la **règle de métal** sont les principaux instruments (C3). En pouces, chaque pouce se divise en demis, quarts, huitièmes et **seizièmes** : plus le trait est long, plus la fraction est grande.",
				),
				scene: { kind: "tool", tool: "combination_square", motion: "turn" },
			},
			quiz("tools:game:read_rule:in", 2),
			quiz("tools:game:read_rule:mm"),
			{
				type: "explain",
				title: t("Is my square true?", "Meu esquadro está exato?", "Mon équerre est-elle juste ?"),
				body: t(
					"C4 p. 38: against a straight edge, mark along the longest blade, **flip the square** and mark again from the same point. The two lines must coincide; if they don’t, the gap between them is **twice** the error. Correct the square or replace it.",
					"Contra um canto reto, trace, **vire o esquadro** e trace de novo do mesmo ponto. As linhas devem coincidir; a diferença é o **dobro** do erro.",
					"C4 p. 38 : contre un chant bien droit, on trace le long de la lame la plus longue, on **retourne l’équerre** et on retrace du même point. Les deux traits doivent coïncider ; sinon, leur écart vaut **deux fois** l’erreur. On corrige l’équerre ou on la change.",
				),
				scene: { kind: "tool", tool: "combination_square" },
			},
			quiz("tools:game:square_flip", 2),
			{
				type: "explain",
				title: t("Checking an edge", "Verificar um canto", "Vérifier un chant"),
				body: t(
					"Press the square’s **stock on the reference face** and slide the blade down to the edge, against the light. Light under the blade shows the low side; you plane the side that touches.",
					"Apoie o **esquadro na face de referência** e desça a lâmina até o canto, contra a luz. A luz mostra o lado baixo.",
					"On appuie le **bras de l’équerre sur la face de référence** et on descend la lame sur le chant, face à la lumière. Le jour sous la lame montre le côté bas ; on rabote le côté qui touche.",
				),
				scene: { kind: "tool", tool: "square" },
			},
			quiz("tools:game:square_edge", 2),
			{
				type: "explain",
				title: t("Equal parts without a calculator", "Partes iguais sem calcular", "Des parties égales sans calcul"),
				body: t(
					"Splitting 8 in in 3 gives 2 2/3 in — hard to read on a rule. The trick (C4 p. 47): put the rule’s **zero on one edge** and **tilt** it until a number that divides by 3, here **9**, touches the other edge. Mark at **3** and **6** on the rule: a line through each mark, parallel to the edges, splits the board in 3 equal parts. Tilting the rule doesn’t change the proportions.",
					"Dividir 8 pol em 3 dá 2 2/3 pol, difícil de ler. O truque: **zero numa borda**, **incline** a régua até um número divisível por 3, aqui **9**, tocar a outra borda. Marque em **3** e **6**: as partes ficam iguais.",
					"Diviser 8 po en 3 donne 2 2/3 po, difficile à lire sur une règle. L’astuce (C4 p. 47) : on pose le **zéro sur une rive** et on **incline** la règle jusqu’à ce qu’un nombre divisible par 3, ici **9**, touche l’autre rive. On marque à **3** et à **6** sur la règle : une ligne parallèle aux rives passant par chaque repère partage la planche en 3 parties égales. Incliner la règle ne change pas les proportions.",
				),
				scene: { kind: "tool_demo", demo: "divide" },
			},
			quiz("tools:game:divide", 2),
			{
				type: "explain",
				title: t("Squaring a glue-up", "Esquadrejar uma colagem", "Équerrer un collage"),
				body: t(
					"A frame is square when its **two diagonals are equal** (C4 p. 139). If they differ by 8 mm, bring the long diagonal in by 4 mm, with a clamp across it or by tilting the clamps.",
					"Um quadro está em esquadro quando as **diagonais são iguais**. Com 8 mm de diferença, encurte a longa em 4 mm.",
					"Un cadre est d’équerre quand ses **deux diagonales sont égales** (C4 p. 139). Si elles diffèrent de 8 mm, on ramène la longue de 4 mm, avec une serre en travers ou en inclinant les serres.",
				),
				scene: { kind: "tool", tool: "clamp", motion: "use" },
			},
			quiz("tools:game:diagonals"),
		],
	},
	// ───────────────────────────────────────────── saws
	{
		id: "t1-saws",
		module: "tools",
		unit: 1,
		title: t("Saws", "Serras", "Les scies"),
		icon: "🪚",
		steps: [
			{
				type: "explain",
				title: t("Panel saw", "Serrote", "L’égoïne"),
				body: t(
					"The **panel saw** (about 2 ft, no back) cuts boards to size. The number of **teeth per inch** (FR *pas*) sets the cut: **5 to 8** to rip along the grain, **10 to 14** to crosscut.",
					"O **serrote** (≈ 2 pés, sem costas) corta tábuas. O número de **dentes por polegada** define o corte: **5 a 8** para refilar, **10 a 14** para destopar.",
					"L’**égoïne** (environ 2 pi, sans dos) débite les planches. Le **pas** (nombre de dents au pouce) règle la coupe : **5 à 8** pour refendre dans le sens du fil, **10 à 14** pour tronçonner.",
				),
				scene: { kind: "tool", tool: "saw_egoine", motion: "turn" },
			},
			{
				type: "explain",
				title: t("Set (avoyage)", "Travamento", "L’avoyage"),
				body: t(
					"The teeth are bent **alternately left and right**: the **set** (FR *avoyage*). The kerf becomes wider than the blade, so the saw doesn’t bind.",
					"Os dentes são dobrados **alternadamente para a esquerda e a direita**: o **travamento**. O corte fica mais largo que a lâmina e a serra não prende.",
					"Les dents sont déjetées **alternativement à gauche et à droite** : c’est l’**avoyage**. Le trait devient plus large que la lame, et la scie ne coince pas.",
				),
				scene: { kind: "tool", tool: "saw_dos", motion: "turn" },
			},
			{
				type: "explain",
				title: t("The backsaw", "O serrote de costas", "La scie à dos"),
				body: t(
					"The **backsaw** is the most used saw (C4): its stiff back keeps the thin blade straight for joinery. It **cuts on the push**. Start the cut **against your thumbnail, on the waste side**, with slow strokes, then saw with the back kept parallel to the work.",
					"O **serrote de costas** é o mais usado: a costa rígida mantém a lâmina reta. **Corta ao empurrar**. Comece **encostado na unha, do lado do refugo**, devagar.",
					"La **scie à dos** est la plus utilisée (C4) : son dos rigide garde la lame mince bien droite. Elle **coupe en poussant**. On amorce **contre l’ongle du pouce, côté rebut**, par de lents mouvements, puis on scie le dos parallèle à la pièce.",
				),
				scene: { kind: "tool", tool: "saw_dos", motion: "use" },
			},
			quiz("tools:game:saw_line", 2),
			{
				type: "explain",
				title: t("Backsaw or dovetail saw?", "Serrote de costas ou de rabo de andorinha?", "Scie à dos ou scie à queue d’aronde ?"),
				body: t(
					"Both have a back. The **backsaw** (tenon saw) is long with a **deep blade**, a **steel back** and a **closed pistol handle** with screws. The **dovetail saw** is its small model: **short, shallow blade**, **fine teeth** (15–20 per inch), often a **brass back** and a **round turned handle**.",
					"Os dois têm costas. O **serrote de costas** é longo, com **lâmina alta**, **costas de aço** e **punho fechado**. O **de rabo de andorinha** é o modelo pequeno: **lâmina curta e baixa**, **dentes finos**, costas de latão e **cabo redondo**.",
					"Les deux ont un dos. La **scie à dos** (scie à tenon) est longue, à **lame haute**, **dos en acier** et **poignée fermée** à vis. La **scie à queue d’aronde** en est le petit modèle : **lame courte et basse**, **denture fine** (15 à 20 au pouce), souvent un **dos en laiton** et un **manche rond** (C4 : « petits modèles à manche rond »).",
				),
				scene: { kind: "tool", tool: "saw_queue", motion: "turn" },
			},
			quiz("tools:name:saw_queue"),
			{
				type: "explain",
				title: t("Curves", "Curvas", "Les courbes"),
				body: t(
					"The **coping saw** holds a thin blade in a U frame: curves, and clearing the waste between dovetails. It also cuts on the push; hold it with both hands, square to the work. (A Japanese saw cuts on the pull.)",
					"A **serra tico-tico manual** prende uma lâmina fina num arco: curvas e retirar o miolo. Também corta ao empurrar. (A serra japonesa corta ao puxar.)",
					"La **scie à chantourner** tend une lame mince dans un cadre en U : courbes, évidage entre les queues. Elle coupe aussi en poussant ; on la tient à deux mains, à 90° de la pièce. (La scie japonaise, elle, coupe en tirant.)",
				),
				scene: { kind: "tool", tool: "saw_chantourner", motion: "use" },
			},
			{
				type: "choice",
				prompt: t("To rip a board along the grain, pick a saw with…", "Para refilar no sentido do veio, escolha uma serra com…", "Pour refendre dans le sens du fil, on prend une scie de…"),
				options: [t("5 to 8 teeth per inch", "5 a 8 dentes por pol", "5 à 8 dents au pouce"), t("10 to 14 teeth per inch", "10 a 14 dentes por pol", "10 à 14 dents au pouce"), t("24 teeth per inch", "24 dentes por pol", "24 dents au pouce")],
				answer: 0,
				explain: t(
					"Coarse teeth for ripping; 10–14 for crosscutting; about 24 is a hacksaw for metal.",
					"Dentes grossos para refilar; 10–14 para destopar; 24 é serra de metal.",
					"Denture grossière pour refendre ; 10 à 14 pour tronçonner ; environ 24, c’est la scie à métaux.",
				),
			},
			quiz("tools:name:saw_dos"),
			quiz("tools:job:saw_chantourner"),
			quiz("tools:job:saw_egoine"),
		],
	},
	// ───────────────────────────────────────────── the plane: parts
	{
		id: "t2-parts",
		module: "tools",
		unit: 2,
		title: t("Parts of the plane", "Peças da plaina", "Les pièces du rabot"),
		icon: "🧩",
		steps: [
			{
				type: "explain",
				title: t("The bench plane", "A plaina de bancada", "Le rabot d’établi"),
				body: t(
					"The **bench plane** (9–10 in, C4 fig. 2.67): a cast **base** whose underside is the **sole**, the **nose** in front and the **heel** behind, the **knob** (FR *pommeau*) and the **tote** (FR *poignée*).",
					"A **plaina de bancada** (9–10 pol): uma **base** fundida cuja parte de baixo é a **sola**, com o **manípulo** na frente e o **punho** atrás.",
					"Le **rabot d’établi** (9 à 10 po, C4 fig. 2.67) : une **base** en fonte dont le dessous est la **semelle**, le **nez** à l’avant, le **talon** à l’arrière, le **pommeau** et la **poignée**.",
				),
				scene: { kind: "tool", tool: "plane", highlight: "body" },
			},
			{
				type: "explain",
				title: t("Iron and chipbreaker", "Ferro e contraferro", "Le fer et le contre-fer"),
				body: t(
					"The **iron** (the blade) lies **bevel down** on the **frog** (FR *support*). The **chipbreaker** is screwed on top of it, just behind the edge: it breaks the shaving to limit tear-out.",
					"O **ferro** fica com o **bisel para baixo** sobre o **suporte**. O **contraferro** é parafusado por cima, logo atrás do gume: quebra a apara e limita o arrancamento.",
					"Le **fer** repose **biseau dessous** sur le **support**. Le **contre-fer** est vissé par-dessus, juste derrière le tranchant : il brise le copeau et limite les arrachements.",
				),
				scene: { kind: "tool", tool: "plane", highlight: "chipbreaker" },
			},
			{
				type: "explain",
				title: t("Lever cap and adjusters", "Tampa e reguladores", "Le presseur et les réglages"),
				body: t(
					"The **lever cap** (FR *presseur*) locks the iron with its cam (*excentrique*). Behind the frog, the **depth wheel** (FR *roulette*) moves the iron up and down; the **lateral lever** tilts it side to side.",
					"A **tampa de pressão** trava o ferro com seu excêntrico. Atrás do suporte, a **roda** sobe e desce o ferro; a **alavanca lateral** o inclina.",
					"Le **presseur** bloque le fer avec son **excentrique**. Derrière le support, la **roulette** (vis d’ajustement de la profondeur) fait monter ou descendre le fer ; le **bras d’ajustement latéral** l’incline d’un côté ou de l’autre.",
				),
				scene: { kind: "tool", tool: "plane", highlight: "lever_cap" },
			},
			{
				type: "tap",
				prompt: t("Tap the chipbreaker.", "Toque no contraferro.", "Touchez le contre-fer."),
				scene: { kind: "tool", tool: "plane" },
				target: "chipbreaker",
				explain: t("The chipbreaker sits on the iron, just behind its edge.", "O contraferro fica sobre o ferro, atrás do gume.", "Le contre-fer est sur le fer, juste derrière le tranchant."),
			},
			{
				type: "tap",
				prompt: t("Tap the depth-adjusting wheel.", "Toque na roda de regulagem.", "Touchez la roulette de réglage."),
				scene: { kind: "tool", tool: "plane" },
				target: "adjuster",
				explain: t("The brass wheel behind the frog sets the depth of cut.", "A roda de latão atrás do suporte regula a profundidade.", "La roulette en laiton derrière le support règle la profondeur de passe."),
			},
			{
				type: "explain",
				title: t("Taking it apart", "Desmontando", "Le démontage"),
				body: t(
					"Open the cam and lift the **lever cap**, lift the **iron with its chipbreaker**, then separate them by loosening the **screw** — never unscrew it completely (C4). Reassemble in reverse order.",
					"Abra o excêntrico e tire a **tampa**, depois o **ferro com o contraferro**; separe-os soltando o **parafuso** — sem tirá-lo todo. Monte na ordem inversa.",
					"On ouvre l’excentrique et on retire le **presseur**, puis le **fer avec son contre-fer** ; on les sépare en desserrant la **vis**, sans jamais la dévisser complètement (C4). On remonte dans l’ordre inverse.",
				),
				scene: { kind: "tool", tool: "plane", exploded: true },
			},
			quiz("tools:game:disassemble:plane"),
			quiz("tools:game:assemble:plane"),
			quiz("tools:part:plane:lateral"),
			quiz("tools:part:plane:frog"),
		],
	},
	// ───────────────────────────────────────────── the plane: set-up
	{
		id: "t2-setup",
		module: "tools",
		unit: 2,
		title: t("Setting up the plane", "Regulando a plaina", "Régler le rabot"),
		icon: "🔧",
		steps: [
			{
				type: "explain",
				title: t("The chipbreaker", "O contraferro", "Le contre-fer"),
				body: t(
					"Mount the chipbreaker across the iron, turn it in line, slide it forward and align it (C4 fig. 2.72): its edge sits **1/32 to 1/16 in** behind the cutting edge (1.58 mm or less), **never past it**.",
					"Monte o contraferro atravessado, gire-o alinhado, deslize para a frente e alinhe: fica **1/32 a 1/16 pol** atrás do gume (1,58 mm ou menos), **nunca além**.",
					"On pose le contre-fer en travers du fer, on le fait pivoter dans l’axe, on le glisse vers l’avant et on l’aligne (C4 fig. 2.72) : son bord est à **1/32 à 1/16 po** du tranchant (1,58 mm ou moins), **jamais au-delà**.",
				),
				scene: { kind: "tool", tool: "plane", highlight: "chipbreaker" },
			},
			quiz("tools:game:chipbreaker"),
			{
				type: "explain",
				title: t("Depth of cut", "Profundidade", "La profondeur de passe"),
				body: t(
					"Turn the plane upside down, nose away from you, and **sight down the sole**. The wheel turned **clockwise** gives **more depth**. Always finish the setting by **advancing** the iron (never by backing it off): the play of the mechanism is taken up.",
					"Vire a plaina, bico para longe, e **olhe rente à sola**. A roda no **sentido horário** dá **mais profundidade**. Termine sempre **avançando** o ferro.",
					"Rabot à l’envers, nez devant, on **vise le long de la semelle**. La roulette tournée dans le **sens horaire** donne **plus de profondeur**. On finit toujours le réglage en **faisant avancer** le fer, jamais en le reculant : le jeu du mécanisme est ainsi rattrapé (C4).",
				),
				scene: { kind: "tool", tool: "plane", highlight: "adjuster" },
			},
			quiz("tools:game:plane_depth", 2),
			{
				type: "explain",
				title: t("Lateral adjustment", "Ajuste lateral", "L’ajustement latéral"),
				body: t(
					"Still sighting down the sole, move the **lateral lever** until the edge is **parallel to the sole**: both corners must project the same, or the shaving comes out thicker on one side.",
					"Ainda olhando a sola, mova a **alavanca lateral** até o gume ficar **paralelo à sola**.",
					"Toujours en visant la semelle, on déplace le **bras d’ajustement latéral** jusqu’à ce que le tranchant soit **parallèle à la semelle** : sinon le copeau est plus épais d’un côté.",
				),
				scene: { kind: "tool", tool: "plane", highlight: "lateral" },
			},
			quiz("tools:game:plane_lateral"),
		],
	},
	// ───────────────────────────────────────────── the plane: use
	{
		id: "t2-use",
		module: "tools",
		unit: 2,
		title: t("Planing", "Aplainando", "Raboter"),
		icon: "🪵",
		steps: [
			{
				type: "explain",
				title: t("The stroke", "A passada", "La passe"),
				body: t(
					"Forearm in line with the plane, plane **with the grain** so the fibres are laid down (« couchées »). Press on the **knob at the start**, on **both** in the middle, on the **tote at the end** — otherwise the plane dips off the board and rounds the ends.",
					"Antebraço alinhado com a plaina, **a favor do veio**. Pressão no **manípulo no início**, nas **duas** no meio, no **punho no fim** — senão as pontas arredondam.",
					"L’avant-bras dans l’axe du rabot, on rabote **dans le sens du fil** pour que les fibres soient « couchées ». Pression sur le **pommeau au départ**, sur les **deux** au milieu, sur la **poignée à la fin** : sinon le rabot plonge et arrondit les bouts.",
				),
				scene: { kind: "tool", tool: "plane", motion: "use" },
			},
			quiz("tools:game:plane_pressure", 2),
			{
				type: "explain",
				title: t("A plane for each job", "Uma plaina para cada tarefa", "Un rabot pour chaque tâche"),
				body: t(
					"By length (C4): **block plane** (*rabot de coupe*, 6–7 in, bevel up, end grain and chamfers), **bench plane** (9–10 in), **fore plane** (*galère*, 13–14 in) and the long **jointer** (*varlope*) to true long edges. The **rebate plane** (*guillaume*) cuts rebates; its iron is as wide as the sole.",
					"Pelo comprimento: **plaina de topo** (6–7 pol, bisel para cima), **de bancada** (9–10 pol), **meia garlopa** (13–14 pol) e a longa **garlopa**. A **plaina de rebaixo** faz rebaixos.",
					"Selon la longueur (C4) : le **rabot de coupe** (6 à 7 po, fer biseau dessus : bois de bout, chanfreins), le **rabot d’établi** (9 à 10 po), la **galère** (demi-varlope, 13 à 14 po) et la longue **varlope** pour dresser les grands chants. Le **guillaume** fait les feuillures : son fer est aussi large que la semelle.",
				),
				scene: { kind: "tool", tool: "jointer_plane", motion: "turn" },
			},
			quiz("tools:job:jointer_plane"),
			quiz("tools:job:block_plane"),
			{
				type: "explain",
				title: t("A flat sole", "Uma sola plana", "Une semelle plane"),
				body: t(
					"The sole is the plane’s reference: it must be flat. Common shop practice (not described in C4): lap it on abrasive paper laid on glass, felt marker on the sole, until the marker is gone everywhere. Press in the middle, long even strokes.",
					"A sola é a referência da plaina: deve ser plana. Prática comum: lixar sobre vidro com marcador na sola até a tinta sumir.",
					"La semelle est la référence du rabot : elle doit être plane. Pratique courante d’atelier (non décrite dans C4) : on la rode sur un papier abrasif posé sur une vitre, un trait de feutre sur la semelle, jusqu’à ce que le feutre disparaisse partout. On appuie au centre, par longues passes.",
				),
				scene: { kind: "tool", tool: "plane", highlight: "body" },
			},
			quiz("tools:game:flatten:sole"),
		],
	},
	// ───────────────────────────────────────────── chisels, scrapers, files
	{
		id: "t3-edge",
		module: "tools",
		unit: 3,
		title: t("Chisels", "Formões", "Les ciseaux"),
		icon: "🔪",
		steps: [
			{
				type: "explain",
				title: t("Chisels and mortise chisels", "Formões", "Ciseaux et bédanes"),
				body: t(
					"The **bench chisel** (usual set 1/4, 1/2, 3/4 and 1 in) pares and cleans joints; the **mortise chisel** (FR *bédane*) is thicker, with a square blade, and is struck with a **mallet**. **Gouges** have a curved blade.",
					"O **formão** (jogo 1/4, 1/2, 3/4 e 1 pol) apara e limpa juntas; o **formão de encaixe** é mais grosso e batido com **maço**.",
					"Le **ciseau** (jeu courant 1/4, 1/2, 3/4 et 1 po) pare et nettoie les assemblages ; le **bédane**, plus épais, à lame carrée, se frappe au **maillet** pour les mortaises. Les **gouges** ont une lame courbe.",
				),
				scene: { kind: "tool", tool: "chisel", motion: "use" },
			},
			{
				type: "choice",
				prompt: t(
					"You want the chisel to come OUT of the wood at the end of a cut. The bevel goes…",
					"Você quer que o formão SAIA da madeira no fim do corte. O bisel vai…",
					"Vous voulez que le ciseau RESSORTE du bois en fin de coupe. Le biseau est…",
				),
				options: [t("Down, against the wood", "Para baixo, contra a madeira", "Dessous, contre le bois"), t("Up, flat face down", "Para cima, face plana embaixo", "Dessus, face plate contre le bois")],
				answer: 0,
				explain: t(
					"Bevel down, the chisel rides out; flat face down, it digs in (C4).",
					"Bisel para baixo, ele sai; face plana para baixo, ele entra.",
					"Biseau dessous, le ciseau ressort ; face plate dessous, il s’enfonce (C4).",
				),
			},
			{
				type: "choice",
				prompt: t("Chopping a mortise with a bédane, each pass goes about…", "Abrindo um encaixe, cada passada vai cerca de…", "En creusant une mortaise au bédane, chaque passe fait environ…"),
				options: [t("1/16 in deep", "1/16 pol", "1/16 po de profondeur"), t("1/2 in deep", "1/2 pol", "1/2 po de profondeur"), t("The full depth at once", "A profundidade toda", "Toute la profondeur d’un coup")],
				answer: 0,
				explain: t(
					"Small bites (about 1/16 in), blows about 1/16 in apart, chisel as vertical as possible. Always clamp the work, both hands behind the edge.",
					"Pequenas mordidas (≈ 1/16 pol), formão bem vertical. Sempre prenda a peça, as duas mãos atrás do gume.",
					"Par petites passes (environ 1/16 po), coups espacés d’environ 1/16 po, le bédane le plus vertical possible. Toujours serrer la pièce, les deux mains derrière le tranchant (C4).",
				),
			},
			quiz("tools:name:bedane"),
			quiz("tools:job:mallet"),
			{
				type: "explain",
				title: t("The cabinet scraper", "O raspador", "Le racloir"),
				body: t(
					"The **cabinet scraper** takes fine curls with a turned **hook** (FR *morfil*), even against the grain. To sharpen it (C4): file the edge at **90°**, pass it on the fine stone, flatten the faces with the **burnisher** (FR *affiloir*), then turn the hook at about **5°**.",
					"O **raspador** tira aparas finas com uma **rebarba** virada, mesmo contra o veio. Para afiar: lime a 90°, passe na pedra fina, aplane as faces com o brunidor e vire a rebarba a cerca de 5°.",
					"Le **racloir** lève de fins copeaux grâce à son **morfil** retourné, même à contrefil. Pour l’affûter (C4) : on lime le chant à **90°**, on le passe sur la pierre fine, on écrase les faces à l’**affiloir**, puis on retourne le morfil à environ **5°**.",
				),
				scene: { kind: "tool", tool: "scraper", motion: "use" },
			},
			quiz("tools:game:burnish"),
			{
				type: "choice",
				prompt: t("A file or a rasp cuts…", "Uma lima ou grosa corta…", "Une lime ou une râpe coupe…"),
				options: [t("On the push only", "Só ao empurrar", "En poussant seulement"), t("On the pull", "Ao puxar", "En tirant"), t("Both ways, pressing hard", "Nos dois sentidos, com força", "Dans les deux sens, en appuyant fort")],
				answer: 0,
				explain: t(
					"Push, slightly angled, along the grain; lift on the way back (C4). Clean the teeth with a file card.",
					"Empurre, um pouco inclinada, no sentido do veio; levante na volta.",
					"On pousse, légèrement de biais, dans le sens du fil, et on soulage au retour (C4). On nettoie la denture à la carde à lime.",
				),
			},
			quiz("tools:job:scraper"),
		],
	},
	// ───────────────────────────────────────────── sharpening
	{
		id: "t4-sharpen",
		module: "tools",
		unit: 4,
		title: t("Sharpening an edge", "Afiando um gume", "Affûter un tranchant"),
		icon: "💎",
		steps: [
			{
				type: "explain",
				title: t("At the grinder", "No esmeril", "Au touret"),
				body: t(
					"Nicks first: flat side down on the tool rest. Then grind the **bevel at 25 to 30°**, bevel toward the floor, about **twice the blade’s thickness** long. **Cool it often in water**: a blued edge has lost its temper and must be ground away.",
					"Primeiro os dentes: face plana no apoio. Depois o **bisel a 25–30°**, com cerca de **duas vezes a espessura** de comprimento. **Resfrie sempre na água**: um gume azulado perdeu a têmpera.",
					"D’abord les ébréchures, face plate sur le porte-outil. Puis on meule le **biseau à 25–30°**, biseau vers le sol, sur environ **deux fois l’épaisseur** de la lame. On **refroidit souvent dans l’eau** : un tranchant bleui a perdu sa trempe et doit être meulé (C4 ch. 3).",
				),
				scene: { kind: "tool", tool: "chisel", highlight: "biseau" },
			},
			{
				type: "explain",
				title: t("On the oil stone", "Na pedra a óleo", "Sur la pierre à l’huile"),
				body: t(
					"Thin oil on the stone (sewing-machine oil cut with thinner). **Coarse side** first, on the bevel only, in circles, until a **burr** (FR *morfil*) forms. Then the **fine side**, back **perfectly flat**, to remove it; alternate bevel and back.",
					"Óleo fino na pedra. **Face grossa** primeiro, só no bisel, em círculos, até formar a **rebarba**. Depois a **face fina**, com as costas **bem planas**, para tirá-la.",
					"Un peu d’huile fluide (huile à machine à coudre coupée de diluant). **Côté grossier** d’abord, sur le biseau seulement, en mouvements circulaires, jusqu’à ce que le **morfil** se forme. Puis le **côté fin**, le dos **parfaitement à plat**, pour l’enlever ; on alterne biseau et dos.",
				),
				scene: { kind: "tool", tool: "stone", motion: "turn" },
			},
			quiz("tools:game:sharpen:order"),
			quiz("tools:game:sharpen:angle", 2),
			quiz("tools:game:sharpen:burr"),
			{
				type: "choice",
				prompt: t("How do you check the edge is sharp?", "Como verificar se o gume está afiado?", "Comment vérifier que le tranchant est affûté ?"),
				options: [
					t("No light reflects on the edge, and a test cut leaves a smooth surface", "Nenhum reflexo no gume e o corte de teste fica liso", "Aucun reflet sur le tranchant, et un essai laisse une surface lisse"),
					t("The edge shines when you look at it", "O gume brilha", "Le tranchant brille quand on le regarde"),
					t("It has turned blue", "Ficou azul", "Il est devenu bleu"),
				],
				answer: 0,
				explain: t(
					"A shiny line on the edge is a flat spot, i.e. a dull edge; torn fibres or scratches at the test cut mean more work (C4).",
					"Uma linha brilhante no gume é um ponto cego; fibras rasgadas no teste pedem mais afiação.",
					"Une ligne brillante sur le tranchant est un méplat, donc un tranchant émoussé ; des fibres arrachées ou des rayures à l’essai demandent de reprendre l’affûtage (C4).",
				),
			},
			{
				type: "explain",
				title: t("A flat back", "Costas planas", "Un dos plan"),
				body: t(
					"The back of a chisel or plane iron is the other face of the edge: it must be flat near the edge, or the burr never comes off cleanly.",
					"As costas do formão são a outra face do gume: devem ser planas perto dele.",
					"Le dos d’un ciseau ou d’un fer est l’autre face du tranchant : il doit être plan près du tranchant, sinon le morfil ne s’enlève jamais proprement.",
				),
				scene: { kind: "tool", tool: "chisel", highlight: "lame" },
			},
			quiz("tools:game:flatten:back"),
		],
	},
	// ───────────────────────────────────────────── striking, clamping, boring
	{
		id: "t5-others",
		module: "tools",
		unit: 5,
		title: t("Strike, clamp, bore", "Bater, fixar, furar", "Frapper, serrer, percer"),
		icon: "🔨",
		steps: [
			{
				type: "explain",
				title: t("Hammer and mallet", "Martelo e maço", "Marteau et maillet"),
				body: t(
					"The **hammer** (16 oz is the usual weight) drives nails, the force coming from the wrist; a **nail set** sinks the heads. Chisels are struck with a **mallet** (wood or rubber), which doesn’t mushroom the handle.",
					"O **martelo** (16 oz é o comum) prega, com força do pulso; o **maço** (madeira ou borracha) bate nos formões.",
					"Le **marteau** (16 oz, le poids courant) enfonce les clous, la force venant du poignet ; le **chasse-clou** noie les têtes. On frappe les ciseaux au **maillet** (bois ou caoutchouc).",
				),
				scene: { kind: "tool", tool: "mallet", motion: "use" },
			},
			{
				type: "explain",
				title: t("Clamps", "Grampos", "Les serres"),
				body: t(
					"C-clamps, **F-clamps**, parallel-jaw and quick-action clamps, pipe and band clamps… After clamping a frame, check it’s square by **measuring the diagonals**: they must be equal.",
					"Grampos C, **F**, de mordentes paralelos, rápidos… Depois de apertar, confira o esquadro **medindo as diagonais**.",
					"Serres en C, **en F**, à mâchoires parallèles, à action rapide, à tuyau, à sangle… Après le serrage d’un cadre, on vérifie l’équerrage en **mesurant les diagonales** : elles doivent être égales.",
				),
				scene: { kind: "tool", tool: "clamp", motion: "use" },
			},
			{
				type: "explain",
				title: t("The brace", "O arco de pua", "Le vilebrequin"),
				body: t(
					"The **brace** turns a bit by hand for large holes: one hand presses on the head, the other turns the crank.",
					"O **arco de pua** gira a broca à mão para furos grandes: uma mão empurra a cabeça, a outra gira a manivela.",
					"Le **vilebrequin** fait tourner une mèche à la main pour les gros trous : une main appuie sur la tête, l’autre tourne la manivelle.",
				),
				scene: { kind: "tool", tool: "brace", motion: "use" },
			},
			quiz("tools:job:clamp"),
			quiz("tools:job:brace"),
			quiz("tools:name:hammer"),
			quiz("tools:job:hammer"),
		],
	},
	// ───────────────────────────────────────────── clamps: the family
	{
		id: "t6-types",
		module: "tools",
		unit: 6,
		title: t("The clamp family", "A família dos grampos", "La famille des serres"),
		icon: "🗜️",
		steps: [
			{
				type: "explain",
				title: t("The woodworking vise", "A morsa", "L’étau à bois"),
				body: t(
					"Under the bench top, the cabinetmaker’s most used holding tool (C4 p. 74): two **cast jaws** kept parallel by two **steel guide bars**, a central **screw** you can **disengage by hand** to open fast, and **wooden jaw faces** (FR *mors en bois*) that protect the work — replace them when worn.",
					"Sob o tampo, a ferramenta de fixação mais usada: dois **mordentes de ferro**, duas **barras-guia**, uma **rosca** que se desengata e **faces de madeira**.",
					"Sous l’établi, l’outil de maintien le plus utilisé par l’ébéniste (C4 p. 74) : deux **mâchoires en fonte** gardées parallèles par deux **barres d’acier**, une **vis** centrale qu’on **désengage à la main** pour ouvrir vite, et des **mors en bois** qui protègent la pièce (on les remplace quand ils sont usés).",
				),
				scene: { kind: "tool", tool: "vise", motion: "use" },
			},
			{
				type: "tap",
				prompt: t("Tap a wooden jaw face.", "Toque numa face de madeira.", "Touchez un mors en bois."),
				scene: { kind: "tool", tool: "vise" },
				target: "mors_fixe",
				explain: t("The wooden faces are screwed on the cast jaws so the metal never touches the work.", "As faces de madeira protegem a peça.", "Les mors en bois sont vissés sur les mâchoires en fonte : le métal ne touche jamais la pièce."),
			},
			{
				type: "explain",
				title: t("F-clamp and C-clamp", "Grampo F e grampo C", "Serre en F et serre en C"),
				body: t(
					"The **F-clamp** is the most common: a fixed arm and a **sliding arm** carrying the screw; long arms reach far from the edge. The **C-clamp** is a C-shaped frame with a threaded rod: small parts, limited opening, slow to adjust.",
					"O **grampo F** é o mais comum; o **grampo C** serve para peças pequenas.",
					"La **serre en F** est la plus courante : un bras fixe et un **bras mobile** qui coulisse et porte la tige filetée ; ses bras longs serrent loin du bord. La **serre en C** est un élément de métal arqué avec une tige filetée : petites pièces, ouverture limitée, lente à régler.",
				),
				scene: { kind: "tool", tool: "clamp", motion: "use" },
			},
			quiz("tools:name:clamp_c"),
			{
				type: "explain",
				title: t("Long clamps for panels", "Grampos longos", "Les serres longues"),
				body: t(
					"The **bar clamp** (FR *serre dormante*, *serre à panneau*): a steel bar of 2 ft to more than 8 ft, a fixed jaw with the screw, and a sliding **sabot** locked by a hook, pin or spring. The **pipe clamp** does the same with heads screwed on a plumbing pipe of any length.",
					"O **sargento de barra** e o **grampo de cano** servem para painéis e móveis.",
					"La **serre dormante** (serre à panneau) : une barre d’acier de 2 pi à plus de 8 pi, une mâchoire fixe à vis et un **sabot** coulissant bloqué par un crochet, une goupille ou un ressort. La **serre à tuyau** fait la même chose avec des mâchoires installées sur un tuyau de plomberie de la longueur voulue.",
				),
				scene: { kind: "tool", tool: "clamp_pipe", motion: "use" },
			},
			quiz("tools:part:clamp_bar:sabot"),
			{
				type: "explain",
				title: t("Specialists", "Especialistas", "Les spécialistes"),
				body: t(
					"**Parallel-jaw clamp**: long plastic jaws that stay parallel, even pressure, and it reverses into a spreader. **Quick-action clamp**: one hand, light pressure. **Spring clamp**: small parts. **Band clamp**: a nylon strap and corner blocks for mitred frames. **Toggle clamp** (FR *sauterelle*): screwed to a jig, holds each part at the same spot.",
					"**Mordentes paralelos**, **grampo rápido**, **pinça de mola**, **cinta** e **grampo articulado**: cada um tem seu uso.",
					"**Serre à mâchoires parallèles** : de longues mâchoires en plastique qui restent parallèles, pression uniforme, et elle s’inverse en écarteur. **Serre à action rapide** : une seule main, faible pression. **Pince de serrage** : les petits éléments. **Serre à sangle** : une sangle de nylon et des coins, pour les cadres à onglets. **Sauterelle** (serre à gabarit) : vissée sur un gabarit, elle tient chaque pièce au même endroit.",
				),
				scene: { kind: "tool", tool: "clamp_band", motion: "use" },
			},
			quiz("tools:name:clamp_toggle"),
			quiz("tools:name:clamp_parallel"),
			quiz("tools:name:clamp_spring"),
			quiz("tools:name:vise"),
			quiz("tools:game:disassemble:clamp_pipe"),
		],
	},
	// ───────────────────────────────────────────── holding a piece
	{
		id: "t6-hold",
		module: "tools",
		unit: 6,
		title: t("Holding the work", "Segurar a peça", "Tenir la pièce"),
		icon: "✊",
		steps: [
			{
				type: "explain",
				title: t("Never by hand", "Nunca na mão", "Jamais à la main"),
				body: t(
					"To chisel, saw or file, the work is **always held by clamps or the vise, never in the hand** (C4 p. 58): both hands stay on the tool, behind the edge.",
					"Para usar formão, serrar ou limar, a peça fica **sempre presa**, nunca na mão.",
					"Pour ciseler, scier ou limer, la pièce est **toujours tenue par des serres ou l’étau, jamais à la main** (C4 p. 58) : les deux mains restent sur l’outil, derrière le tranchant.",
				),
				scene: { kind: "tool", tool: "vise", motion: "use" },
			},
			quiz("tools:hold:saw"),
			quiz("tools:hold:chisel"),
			quiz("tools:hold:file"),
			{
				type: "explain",
				title: t("The right clamp for the job", "O grampo certo", "La bonne serre pour la tâche"),
				body: t(
					"A **jig** gets **toggle clamps**; a **mitred frame** gets a **band clamp**; a **small molding** gets **spring clamps**; to push two parts **apart**, reverse a **parallel-jaw** or **quick-action** clamp.",
					"Gabarito → grampo articulado; quadro → cinta; moldura → pinça; afastar → mordentes paralelos invertidos.",
					"Un **gabarit** reçoit des **sauterelles** ; un **cadre à onglets**, une **serre à sangle** ; une **petite moulure**, des **pinces de serrage** ; pour **écarter** deux pièces, on inverse une serre **à mâchoires parallèles** ou **à action rapide**.",
				),
				scene: { kind: "tool", tool: "clamp_toggle", motion: "use" },
			},
			quiz("tools:hold:jig"),
			quiz("tools:hold:mitre"),
			quiz("tools:hold:small"),
			quiz("tools:hold:spread"),
			quiz("tools:hold:onehand"),
			{
				type: "choice",
				prompt: t("Why do we put a scrap strip (caul) between the jaw and the work?", "Por que um calço entre o mordente e a peça?", "Pourquoi une cale entre la mâchoire et la pièce ?"),
				options: [
					t("So the metal doesn’t dent the wood, and to spread the pressure", "Para não marcar a madeira e distribuir a pressão", "Pour que le métal n’écrase pas le bois, et pour répartir la pression"),
					t("To make the clamp tighter", "Para apertar mais", "Pour serrer plus fort"),
					t("To keep the glue from drying", "Para a cola não secar", "Pour que la colle ne sèche pas"),
				],
				answer: 0,
				explain: t(
					"The two reasons in the guide (C4 p. 136); put paper or use melamine cauls where glue can touch them.",
					"As duas razões do guia; papel ou melamina onde a cola possa tocar.",
					"Les deux raisons du guide (C4 p. 136) ; on met du papier, ou des cales en mélamine, là où la colle pourrait les toucher.",
				),
			},
		],
	},
	// ───────────────────────────────────────────── gluing and clamping
	{
		id: "t6-glue",
		module: "tools",
		unit: 6,
		title: t("Gluing and clamping", "Colar e apertar", "Coller et serrer"),
		icon: "🧴",
		steps: [
			{
				type: "explain",
				title: t("First, a dry fit", "Primeiro, a seco", "D’abord, à blanc"),
				body: t(
					"The **dry fit** (FR *assemblage à blanc*) is done exactly like the glue-up, without glue, for three reasons (C4 p. 134): check the joints, **plan enough clamps and cauls** at the real pressure, and check every dimension and the square.",
					"A **montagem a seco** confere as juntas, prepara grampos e calços e verifica medidas e esquadro.",
					"L’**assemblage à blanc** se fait comme le collage, sans colle, pour trois raisons (C4 p. 134) : vérifier l’assemblage, **prévoir assez de serres et de cales** à la même pression, et vérifier toutes les dimensions et l’équerrage.",
				),
				scene: { kind: "tool", tool: "clamp_bar", motion: "turn" },
			},
			quiz("tools:game:glue_order"),
			{
				type: "choice",
				prompt: t("Gluing a panel edge to edge, you spread glue…", "Colando um painel, a cola vai…", "Pour coller un panneau chant contre chant, on encolle…"),
				options: [
					t("On one edge of each joint, in a thin, even coat", "Num só canto de cada junta, em camada fina", "Une seule rive par joint, en couche mince et régulière"),
					t("On both edges, generously", "Nos dois cantos, bastante", "Les deux rives, généreusement"),
					t("Only at the ends", "Só nas pontas", "Seulement aux bouts"),
				],
				answer: 0,
				explain: t(
					"Both surfaces only for joints that slide together (a tenon in its mortise); a flat edge joint gets glue on one edge (C4).",
					"As duas superfícies só para juntas deslizantes; junta plana: um canto.",
					"Les deux surfaces seulement pour les assemblages qui glissent (tenon et mortaise) ; un joint à plat se colle sur une seule rive (C4).",
				),
			},
			{
				type: "explain",
				title: t("How many clamps?", "Quantos grampos?", "Combien de serres ?"),
				body: t(
					"From each jaw, draw lines at about **45°**: each clamp presses a diamond. At the **first glue joint**, the zones must **slightly overlap**. Not enough clamps? Use **thicker cauls** to widen the zones (C4 fig. 4.27).",
					"De cada mordente, linhas a **45°**: as zonas devem se sobrepor na **primeira junta**. Poucos grampos? **Calços mais grossos**.",
					"Depuis chaque mâchoire, on trace des lignes à environ **45°** : chaque serre presse un losange. Au **premier joint de collage**, les zones doivent **se chevaucher légèrement**. Pas assez de serres ? Des **cales plus épaisses** élargissent les zones (C4 fig. 4.27).",
				),
				scene: { kind: "tool", tool: "clamp_pipe", motion: "use" },
			},
			quiz("tools:game:glue_panel", 2),
			quiz("tools:game:glue_pressure"),
			quiz("tools:game:glue_align"),
			quiz("tools:hold:level"),
			{
				type: "explain",
				title: t("Square and out of wind", "Esquadro e sem empeno", "D’équerre et sans gauche"),
				body: t(
					"Measure the diagonals: they must be equal. 8 mm apart → bring the long diagonal in by 4 mm, with a clamp across it or by tilting the clamps the same way as the error (not too far). Twist (FR *gauche*) is checked by sighting the front edge against the back one.",
					"Diagonais iguais; 8 mm de diferença → 4 mm na longa. Empeno: alinhe o canto da frente com o de trás.",
					"On mesure les diagonales : elles doivent être égales. 8 mm d’écart → on ramène la longue de 4 mm, avec une serre en travers ou en inclinant les serres dans le sens de l’erreur (sans exagérer). Le **gauche** se vérifie en alignant du regard l’arête avant sur l’arête arrière.",
				),
				scene: { kind: "tool", tool: "clamp", motion: "use" },
			},
			quiz("tools:game:diagonals"),
			{
				type: "choice",
				prompt: t("PVA glue at 21 °C: how long in the clamps, at least?", "Cola PVA a 21 °C: quanto tempo nos grampos, no mínimo?", "Colle PVA à 21 °C : combien de temps sous serres, au minimum ?"),
				options: [t("30 minutes", "30 minutos", "30 minutes"), t("5 minutes", "5 minutos", "5 minutes"), t("7 days", "7 dias", "7 jours")],
				answer: 0,
				explain: t(
					"About 5 min between spreading and assembly, at least 30 min in the clamps, 2 h before working the piece, and about 7 days for a full cure (C6 p. 78-79).",
					"5 min para montar, 30 min nos grampos, 2 h antes de usinar, cerca de 7 dias para a cura total.",
					"Environ 5 min entre l’encollage et l’assemblage, au moins 30 min sous serres, 2 h avant de travailler la pièce, et environ 7 jours pour le durcissement complet (C6 p. 78-79).",
				),
			},
			{
				type: "choice",
				prompt: t("After drying, before machining the panel…", "Depois de secar, antes de usinar…", "Après séchage, avant d’usiner le panneau…"),
				options: [
					t("Scrape off the dried glue with a scraper", "Raspar a cola seca com o raspador", "On gratte la colle sèche au racloir"),
					t("Plane straight over the glue", "Aplainar por cima da cola", "On rabote directement par-dessus la colle"),
					t("Sand the glue with coarse paper", "Lixar a cola", "On ponce la colle au papier grossier"),
				],
				answer: 0,
				explain: t(
					"Hard glue beads nick plane irons and machine knives: scrape them off first (C4).",
					"A cola dura estraga os ferros: raspe antes.",
					"Les gouttes de colle durcies ébrèchent les fers et les couteaux : on les gratte d’abord (C4).",
				),
			},
		],
	},
];
