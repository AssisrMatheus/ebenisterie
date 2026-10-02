// Grain unit 3 « Signes d'établissement » (C5 p. 102 V mark; C4 p. 145-147 frame signs; C5 p. 195
// cross on paired pieces) and cuts unit 5 « Le bois et l'eau ». The CEMEQ guides say nothing about
// cellulose / lignin or radial vs tangential shrinkage values: those lessons use standard wood science
// (USDA FPL Wood Handbook ch. 3-4) and say so; guide facts are cited with their page.

import type { L10n } from "#/lib/i18n";
import type { Lesson, Step, Unit } from "#/lib/learn/types";

const t = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });
const quiz = (itemKey: string, count?: number): Step => (count ? { type: "quiz", itemKey, count } : { type: "quiz", itemKey });

export const WOOD_UNITS: Unit[] = [
	{
		module: "grain",
		index: 3,
		title: t("Reference marks", "Marcas de referência", "Les signes d’établissement"),
		goal: t(
			"Mark the reference face and edge, and read the marks that put a frame back together.",
			"Marcar a face e o canto de referência, e ler as marcas que remontam um quadro.",
			"Marquer la face et le chant de référence, et lire les signes qui remettent un cadre en ordre.",
		),
	},
	{
		module: "cuts",
		index: 5,
		title: t("Wood and water", "A madeira e a água", "Le bois et l’eau"),
		goal: t(
			"What wood is made of, why it splits along the grain and where it shrinks.",
			"Do que a madeira é feita, por que racha no sentido do veio e onde contrai.",
			"De quoi est fait le bois, pourquoi il fend dans le sens du fil et où il se retire.",
		),
	},
];

export const WOOD_COURSE: Lesson[] = [
	// ───────────────────────────────────────────── reference face & edge
	{
		id: "g3-ref",
		module: "grain",
		unit: 3,
		title: t("Reference face and edge", "Face e canto de referência", "Face et chant de référence"),
		icon: "✏️",
		steps: [
			{
				type: "explain",
				title: t("Two references", "Duas referências", "Deux références"),
				body: t(
					"At the jointer you first dress a **face**, then an **edge** square to it. From then on, every measurement and every cut starts from these two surfaces: they are your **references**.",
					"Na desempenadeira você aplaina primeiro uma **face**, depois um **canto** em esquadro com ela. Daí em diante, toda medida e todo corte partem dessas duas superfícies: são as **referências**.",
					"À la dégauchisseuse, on dresse d’abord une **face**, puis un **chant** d’équerre avec elle. Ensuite, toutes les mesures et toutes les coupes partent de ces deux surfaces : ce sont vos **références**.",
				),
				scene: { kind: "marks", variant: "reference", stage: "laid" },
			},
			{
				type: "explain",
				title: t("Mark them right away", "Marque logo", "Marquez-les tout de suite"),
				body: t(
					"Mark them as soon as they are dressed (C5 p. 102): « a cross, a V or another symbol ». The guide’s photos show a **V** whose point sits on the **arris** shared by the face and the edge, **one leg on each**.",
					"Marque-as logo depois de aplainar (C5 p. 102): « uma cruz, um V ou outro símbolo ». As fotos do guia mostram um **V** com a ponta na **aresta** comum à face e ao canto, **uma perna em cada**.",
					"Marquez-les dès qu’elles sont dressées (C5 p. 102) : « une croix, un V ou un autre symbole ». Les photos du guide montrent un **V** dont la pointe est sur l’**arête** commune à la face et au chant, **une branche sur chacun**.",
				),
				scene: { kind: "marks", variant: "reference" },
			},
			{
				type: "tap",
				prompt: t("Tap the reference face.", "Toque na face de referência.", "Touchez la face de référence."),
				scene: { kind: "marks", variant: "reference", species: "sugar_maple" },
				target: "ref_face",
				explain: t(
					"The reference face is the wide surface carrying one leg of the V.",
					"A face de referência é a superfície larga com uma perna do V.",
					"La face de référence est la grande surface qui porte une branche du V.",
				),
			},
			{
				type: "tap",
				prompt: t("Tap the reference edge.", "Toque no canto de referência.", "Touchez le chant de référence."),
				scene: { kind: "marks", variant: "reference", species: "sugar_maple" },
				target: "ref_chant",
				explain: t(
					"The reference edge is the narrow surface carrying the other leg of the V.",
					"O canto de referência é a superfície estreita com a outra perna do V.",
					"Le chant de référence est la surface étroite qui porte l’autre branche du V.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"At the thickness planer, which face goes against the table?",
					"Na desengrossadeira, qual face vai contra a mesa?",
					"À la raboteuse, quelle face va contre la table ?",
				),
				options: [
					t("The reference face (already dressed)", "A face de referência (já aplainada)", "La face de référence (déjà dégauchie)"),
					t("The rough face", "A face bruta", "La face brute"),
					t("Either one", "Tanto faz", "N’importe laquelle"),
				],
				answer: 0,
				explain: t(
					"The planer copies the table: the flat, dressed face goes down so the top comes out parallel to it (C5 p. 105).",
					"A desengrossadeira copia a mesa: a face plana vai para baixo e a de cima sai paralela a ela.",
					"La raboteuse copie la table : la face dégauchie va dessous pour que l’autre sorte parallèle (C5 p. 105).",
				),
			},
			{
				type: "choice",
				prompt: t(
					"Two short parts drawn on one board are marked with a cross. It means…",
					"Duas peças curtas numa tábua estão marcadas com uma cruz. Quer dizer…",
					"Deux pièces courtes tracées sur une planche sont marquées d’une croix. Cela veut dire…",
				),
				options: [
					t("Keep them together when cutting (paired)", "Mantê-las juntas no corte (em par)", "Ne pas les séparer au débitage (pièces jumelées)"),
					t("They are rejects", "São refugo", "Ce sont des rebuts"),
					t("It is the reference face", "É a face de referência", "C’est la face de référence"),
				],
				answer: 0,
				explain: t(
					"Parts under 12 in are paired and marked with a cross so they are not separated at the saw (C5 p. 195). Don’t confuse it with the reference mark.",
					"Peças com menos de 12 pol ficam em par e levam uma cruz para não serem separadas na serra. Não confunda com a marca de referência.",
					"Les pièces de moins de 12 po sont jumelées et marquées d’une croix pour ne pas être séparées au débitage (C5 p. 195). À ne pas confondre avec le repère de référence.",
				),
			},
			quiz("grain:naming:face"),
		],
	},
	// ───────────────────────────────────────────── frame marks
	{
		id: "g3-frame",
		module: "grain",
		unit: 3,
		title: t("Marking a frame", "Marcando um quadro", "Les signes d’un cadre"),
		icon: "🖼️",
		steps: [
			{
				type: "explain",
				title: t("Lay out, then mark", "Disponha e marque", "Disposer, puis tracer"),
				body: t(
					"Once the parts are dressed and **before machining** the joints (C4 p. 145), lay them side by side, **parement** up, and draw the signs **lightly across them**, without digging into the wood.",
					"Com as peças aplainadas e **antes de usinar** as juntas, coloque-as lado a lado, **face aparente** para cima, e desenhe os sinais **de leve, atravessando todas**, sem marcar a madeira.",
					"Une fois les pièces corroyées et **avant l’usinage** des assemblages (C4 p. 145), disposez-les côte à côte, **parement** dessus, et tracez les signes **légèrement, à cheval sur les pièces**, sans marquer le bois.",
				),
				scene: { kind: "marks", variant: "frame", stage: "laid", animate: true },
			},
			{
				type: "explain",
				title: t("Rails", "Travessas", "Les traverses"),
				body: t(
					"Across the rails: a **Λ with a middle stroke**, its feet curling outward. The **point** lands on the **top rail**, the **loops** on the **bottom rail**; a middle rail shows only the legs.",
					"Nas travessas: um **Λ com um traço no meio**, com os pés enrolados para fora. A **ponta** fica na **travessa de cima**, os **laços** na **de baixo**; a do meio mostra só as pernas.",
					"Sur les traverses : un **Λ avec un trait au milieu**, dont les pieds s’enroulent vers l’extérieur. La **pointe** tombe sur la **traverse du haut**, les **boucles** sur la **traverse du bas** ; une traverse du milieu ne montre que les jambes.",
				),
				scene: { kind: "marks", variant: "frame", stage: "laid", highlight: "rail_top", labels: true },
			},
			{
				type: "explain",
				title: t("Stiles", "Montantes", "Les montants"),
				body: t(
					"The two stiles lie with their **inner edges together**. Across the joint: a pair of **mirrored 2s** whose bases meet at the joint. The left stile carries the 2 that reads normally.",
					"Os dois montantes ficam com os **cantos internos juntos**. Sobre a junta: um par de **2 espelhados** cujas bases se encontram na junta. O da esquerda leva o 2 normal.",
					"Les deux montants sont placés **chants intérieurs l’un contre l’autre**. À cheval sur le joint : une paire de **2 en miroir** dont les bases se rejoignent au joint. Le montant gauche porte le 2 qui se lit normalement.",
				),
				scene: { kind: "marks", variant: "frame", stage: "laid", highlight: "stile_left", labels: true },
			},
			{
				type: "explain",
				title: t("Intermediate stile", "Montante intermediário", "Le montant intermédiaire"),
				body: t(
					"An intermediate stile gets an **arrow pointing up** (towards the top of the frame) and its **number**, counted from the top. For a piece in 3D, like a table, numbers or letters are added (C4 p. 146).",
					"Um montante intermediário recebe uma **seta para cima** (para o alto do quadro) e seu **número**, contado de cima. Numa peça em 3D, como uma mesa, somam-se números ou letras.",
					"Un montant intermédiaire reçoit une **flèche vers le haut** (vers le haut du cadre) et son **numéro**, compté à partir du haut. Pour un meuble en volume, comme une table, on ajoute des chiffres ou des lettres (C4 p. 146).",
				),
				scene: { kind: "marks", variant: "frame", stage: "laid", highlight: "stile_mid", labels: true },
			},
			{
				type: "explain",
				title: t("Back in place", "De volta ao lugar", "Chaque pièce à sa place"),
				body: t(
					"Now assemble: each mark tells where the piece goes, which face is the parement, and which way is up.",
					"Agora monte: cada marca diz onde vai a peça, qual é a face aparente e qual lado fica para cima.",
					"Assemblez : chaque signe dit où va la pièce, quelle face est le parement et de quel côté est le haut.",
				),
				scene: { kind: "marks", variant: "frame", stage: "assembled", animate: true },
			},
			{
				type: "tap",
				prompt: t("The parts got mixed up. Tap the top rail.", "As peças se misturaram. Toque na travessa de cima.", "Les pièces ont été mélangées. Touchez la traverse du haut."),
				scene: { kind: "marks", variant: "frame", stage: "shuffled" },
				target: "rail_top",
				explain: t("The top rail carries the point of the Λ.", "A travessa de cima leva a ponta do Λ.", "La traverse du haut porte la pointe du Λ."),
			},
			{
				type: "tap",
				prompt: t("Tap the bottom rail.", "Toque na travessa de baixo.", "Touchez la traverse du bas."),
				scene: { kind: "marks", variant: "frame", stage: "shuffled" },
				target: "rail_bottom",
				explain: t("The bottom rail carries the loops.", "A travessa de baixo leva os laços.", "La traverse du bas porte les boucles."),
			},
			{
				type: "tap",
				prompt: t("Tap the left stile.", "Toque no montante esquerdo.", "Touchez le montant gauche."),
				scene: { kind: "marks", variant: "frame", stage: "shuffled" },
				target: "stile_left",
				explain: t(
					"The left stile carries the 2 that reads normally; the right one carries its mirror image.",
					"O montante esquerdo leva o 2 normal; o direito, o espelhado.",
					"Le montant gauche porte le 2 qui se lit normalement ; le droit porte son image en miroir.",
				),
			},
			{
				type: "choice",
				prompt: t("Where are the marks drawn?", "Onde se desenham as marcas?", "Où trace-t-on les signes d’établissement ?"),
				options: [
					t("On the parement (show face)", "Na face aparente", "Sur le parement"),
					t("On the back face", "Na face de trás", "Sur le contre-parement"),
					t("On the ends", "Nos topos", "Sur les bouts"),
				],
				answer: 0,
				explain: t(
					"On the parement, lightly, so they are easy to read and easy to remove.",
					"Na face aparente, de leve, para ler e apagar com facilidade.",
					"Sur le parement, légèrement, pour qu’ils soient faciles à lire et à effacer.",
				),
			},
			{
				type: "choice",
				prompt: t("When are they drawn?", "Quando são desenhadas?", "Quand les trace-t-on ?"),
				options: [
					t("After dressing, before machining the joints", "Depois de aplainar, antes de usinar as juntas", "Après le corroyage, avant l’usinage"),
					t("Before dressing", "Antes de aplainar", "Avant le corroyage"),
					t("After gluing", "Depois de colar", "Après le collage"),
				],
				answer: 0,
				explain: t(
					"Dressing would erase them; the joints must be cut with every piece in its place.",
					"Aplainar apagaria as marcas; as juntas devem ser feitas com cada peça no seu lugar.",
					"Le corroyage les effacerait ; les assemblages doivent être usinés chaque pièce à sa place.",
				),
			},
		],
	},
	// ───────────────────────────────────────────── what wood is made of
	{
		id: "c5-cells",
		module: "cuts",
		unit: 5,
		title: t("What wood is made of", "Do que a madeira é feita", "De quoi est fait le bois"),
		icon: "🔬",
		steps: [
			{
				type: "explain",
				title: t("Hollow fibres", "Fibras ocas", "Des fibres creuses"),
				body: t(
					"Wood is mostly long **hollow cells** (fibres) running along the trunk. Their walls are made of **cellulose** (about 40–50 %): long chains bundled into **microfibrils**, very strong in tension — like the steel bars in reinforced concrete. (Not in the CEMEQ guides: standard wood science.)",
					"A madeira é feita sobretudo de **células ocas** e longas (fibras) no sentido do tronco. Suas paredes são de **celulose** (cerca de 40–50 %): cadeias longas reunidas em **microfibrilas**, muito resistentes à tração — como as barras de aço do concreto armado.",
					"Le bois est surtout fait de longues **cellules creuses** (les fibres) orientées dans le sens du tronc. Leurs parois sont en **cellulose** (environ 40–50 %) : de longues chaînes groupées en **microfibrilles**, très résistantes en traction, comme l’acier du béton armé. (Absent des guides CEMEQ : notions standard de science du bois.)",
				),
				scene: { kind: "cells", highlight: "cellulose" },
			},
			{
				type: "explain",
				title: t("Lignin, the cement", "Lignina, o cimento", "La lignine, le ciment"),
				body: t(
					"**Lignin** (about 20–30 %) cements the cells together and stiffens their walls — the concrete around the steel. **Hemicelluloses** (about 20–30 %) link the cellulose to the lignin. Heat and steam soften lignin: that is why steamed wood can be bent.",
					"A **lignina** (cerca de 20–30 %) cola as células e enrijece as paredes — o concreto em volta do aço. As **hemiceluloses** (cerca de 20–30 %) ligam a celulose à lignina. Calor e vapor amolecem a lignina: por isso a madeira vaporizada pode ser curvada.",
					"La **lignine** (environ 20–30 %) cimente les cellules entre elles et rigidifie leurs parois : le béton autour de l’acier. Les **hémicelluloses** (environ 20–30 %) relient la cellulose à la lignine. La chaleur et la vapeur ramollissent la lignine : c’est pour cela que le bois étuvé se cintre.",
				),
				scene: { kind: "cells", highlight: "lignine" },
			},
			{
				type: "tap",
				prompt: t("Tap the cellulose walls.", "Toque nas paredes de celulose.", "Touchez les parois de cellulose."),
				scene: { kind: "cells" },
				target: "cellulose",
				explain: t("Each cell has a thick cellulose wall around its hollow.", "Cada célula tem uma parede grossa de celulose em volta do vazio.", "Chaque cellule a une paroi épaisse de cellulose autour de sa cavité."),
			},
			{
				type: "tap",
				prompt: t("Tap the lignin that glues the cells.", "Toque na lignina que cola as células.", "Touchez la lignine qui cimente les cellules."),
				scene: { kind: "cells" },
				target: "lignine",
				explain: t("Lignin fills the thin layer between the cells.", "A lignina preenche a camada fina entre as células.", "La lignine remplit la fine couche entre les cellules."),
			},
			{
				type: "explain",
				title: t("Where it is easy", "Onde é fácil", "Là où c’est facile"),
				body: t(
					"The fibres run along the trunk, so wood **splits and planes easily along the grain** (a split separates fibres instead of breaking them, often along the rays). Across, you must sever every fibre: wood is **4 to 6 times stronger in compression along the grain** than across (C4 p. 7), and a **crosscut saw has finer teeth** (10–14 per inch, vs 5–8 for ripping, C4 p. 49).",
					"As fibras seguem o tronco, então a madeira **racha e aplaina fácil no sentido do veio** (a rachadura separa fibras, muitas vezes ao longo dos raios). Através do veio é preciso cortar cada fibra: a madeira é **4 a 6 vezes mais resistente à compressão no sentido do veio**, e a **serra de destopo tem dentes mais finos** (10–14 por polegada, contra 5–8 para refilar).",
					"Les fibres suivent le tronc : le bois **se fend et se rabote facilement dans le sens du fil** (une fente sépare les fibres au lieu de les casser, souvent le long des rayons). En travers, il faut trancher chaque fibre : le bois est « de quatre à six fois plus résistant en compression dans le sens axial » que dans le sens transversal (C4 p. 7), et une **scie à tronçonner a des dents plus fines** (pas de 10 à 14, contre 5 à 8 pour refendre, C4 p. 49).",
				),
				scene: { kind: "cells", water: "fsp" },
			},
			{
				type: "choice",
				prompt: t("Split a log with an axe: it opens…", "Rache uma tora com o machado: ela abre…", "On fend une bûche à la hache : elle s’ouvre…"),
				options: [
					t("Along the grain, often along the rays", "No sentido do veio, muitas vezes nos raios", "Dans le sens du fil, souvent le long des rayons"),
					t("Across the grain", "Através do veio", "En travers du fil"),
					t("Along the growth rings only", "Só ao longo dos anéis", "Seulement le long des cernes"),
				],
				answer: 0,
				explain: t(
					"The split separates the fibres; the rays are planes of weakness running from the pith to the bark.",
					"A rachadura separa as fibras; os raios são planos fracos que vão da medula à casca.",
					"La fente sépare les fibres ; les rayons sont des plans de faiblesse qui vont de la moelle à l’écorce.",
				),
			},
			{
				type: "choice",
				prompt: t("A saw for crosscutting has…", "Uma serra para destopar tem…", "Une scie pour couper en travers du fil a…"),
				options: [
					t("Finer teeth (10–14 per inch)", "Dentes mais finos (10–14 por pol)", "Des dents plus fines (pas de 10 à 14)"),
					t("Coarser teeth (5–8 per inch)", "Dentes mais grossos (5–8 por pol)", "Des dents plus grosses (pas de 5 à 8)"),
					t("No difference", "Nenhuma diferença", "Aucune différence"),
				],
				answer: 0,
				explain: t(
					"Across the grain, each tooth severs fibres: many small teeth cut cleaner.",
					"Através do veio cada dente corta fibras: muitos dentes pequenos cortam mais limpo.",
					"En travers du fil, chaque dent tranche des fibres : beaucoup de petites dents coupent plus net (C4 p. 49).",
				),
			},
		],
	},
	// ───────────────────────────────────────────── where wood shrinks
	{
		id: "c5-shrink",
		module: "cuts",
		unit: 5,
		title: t("Where wood shrinks", "Onde a madeira contrai", "Là où le bois se retire"),
		icon: "💧",
		steps: [
			{
				type: "explain",
				title: t("Two kinds of water", "Dois tipos de água", "Deux sortes d’eau"),
				body: t(
					"Green wood holds **free water** in the cell hollows and **bound water** in the walls. The free water leaves first, down to about **30 %**: the **saturation point** (C4 p. 11). Nothing shrinks yet. Below it, the walls give up their water and get thinner: **the wood shrinks**.",
					"A madeira verde tem **água livre** nos vazios das células e **água de impregnação** nas paredes. A água livre sai primeiro, até cerca de **30 %**: o **ponto de saturação**. Nada contrai ainda. Abaixo dele, as paredes perdem água e afinam: **a madeira contrai**.",
					"Le bois vert contient de l’**eau libre** dans les cavités des cellules et de l’**eau liée** dans les parois. L’eau libre part d’abord, jusqu’à environ **30 %** : c’est le **point de saturation** (C4 p. 11). Rien ne rétrécit encore. En dessous, les parois perdent leur eau et s’amincissent : **le bois se retire**.",
				),
				scene: { kind: "cells", animate: true },
			},
			{
				type: "predict",
				prompt: t(
					"Green wood dries from 60 % to 35 % moisture. Its size…",
					"A madeira verde seca de 60 % para 35 % de umidade. Suas medidas…",
					"Du bois vert sèche de 60 % à 35 % d’humidité. Ses dimensions…",
				),
				scene: { kind: "cells", water: "green" },
				options: [
					t("Hardly change", "Quase não mudam", "Ne changent presque pas"),
					t("Shrink a lot", "Diminuem muito", "Diminuent beaucoup"),
					t("Grow", "Aumentam", "Augmentent"),
				],
				answer: 0,
				reveal: { kind: "cells", water: "fsp" },
				explain: t(
					"Above the saturation point only free water leaves; the walls stay full, so the size holds.",
					"Acima do ponto de saturação só sai a água livre; as paredes continuam cheias e as medidas ficam.",
					"Au-dessus du point de saturation, seule l’eau libre s’en va ; les parois restent gorgées et les dimensions tiennent.",
				),
			},
			{
				type: "explain",
				title: t("Across, not along", "Na largura, não no comprimento", "En travers, pas en long"),
				body: t(
					"The microfibrils run almost along the fibre, so a drying wall gets **thinner, not shorter**: wood hardly shrinks **along the grain** (about 0.1–0.2 %) but shrinks a few % across it. As the C6 guide puts it (p. 6): width varies a lot, thickness a little, length hardly at all.",
					"As microfibrilas seguem quase o eixo da fibra, então a parede que seca fica **mais fina, não mais curta**: a madeira quase não contrai **no comprimento** (cerca de 0,1–0,2 %), mas contrai alguns % na largura.",
					"Les microfibrilles suivent presque l’axe de la fibre : une paroi qui sèche devient **plus mince, pas plus courte**. Le bois ne se retire presque pas **dans le sens du fil** (environ 0,1–0,2 %), mais de quelques % en travers. Comme le dit le guide C6 (p. 6) : la largeur varie beaucoup, l’épaisseur un peu, la longueur presque pas.",
				),
				scene: { kind: "cells", water: "dry" },
			},
			{
				type: "explain",
				title: t("Tangential ≈ 2 × radial", "Tangencial ≈ 2 × radial", "Tangentiel ≈ 2 × radial"),
				body: t(
					"Across the grain it is not even: along the rings (**tangential**, ~8 % green to oven-dry) wood shrinks about **twice** as much as along the rays (**radial**, ~4 %) — the rays hold it back. So a piece deforms according to where it was in the log (C4 fig. 1.15): the dashed outline is the green size.",
					"Na largura não é igual: ao longo dos anéis (**tangencial**, ~8 % de verde a seco em estufa) a madeira contrai cerca do **dobro** que ao longo dos raios (**radial**, ~4 %). Por isso a peça deforma conforme o lugar na tora; o contorno tracejado é a medida verde.",
					"En travers, ce n’est pas égal : le long des cernes (**tangentiel**, environ 8 % du vert à anhydre), le bois se retire à peu près **deux fois** plus que le long des rayons (**radial**, environ 4 %), qui le retiennent. Chaque pièce se déforme donc selon sa place dans la bille (C4 fig. 1.15) ; le contour pointillé est la taille à l’état vert.",
				),
				scene: { kind: "shrink", species: "red_oak", animate: true },
			},
			{
				type: "choice",
				prompt: t(
					"The flat-sawn board near the bark, as it dries…",
					"A tábua tangencial perto da casca, ao secar…",
					"La planche sur dosse près de l’écorce, en séchant…",
				),
				scene: { kind: "shrink", species: "red_oak" },
				options: [
					t("Cups: its edges rise away from the pith", "Encanoa: as bordas sobem, longe da medula", "Tuile : ses chants se relèvent du côté de l’écorce"),
					t("Stays perfectly flat", "Fica perfeitamente plana", "Reste parfaitement plane"),
					t("Becomes oval", "Fica oval", "Devient ovale"),
				],
				answer: 0,
				explain: t(
					"The face near the bark is more tangential and shrinks more: the rings try to straighten out, so the board cups.",
					"A face perto da casca é mais tangencial e contrai mais: os anéis tentam se endireitar e a tábua encanoa.",
					"La face côté écorce est plus tangentielle et se retire davantage : les cernes cherchent à se redresser et la planche tuile.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"A square whose rings run diagonally becomes…",
					"Um quadrado com anéis na diagonal vira…",
					"Un carré dont les cernes sont en diagonale devient…",
				),
				scene: { kind: "shrink", species: "red_oak" },
				options: [t("A diamond", "Um losango", "Un losange"), t("A smaller square", "Um quadrado menor", "Un carré plus petit"), t("A circle", "Um círculo", "Un cercle")],
				answer: 0,
				explain: t(
					"The diagonal along the rings shrinks more than the one along the rays.",
					"A diagonal ao longo dos anéis contrai mais do que a dos raios.",
					"La diagonale le long des cernes se retire plus que celle le long des rayons.",
				),
			},
			{
				type: "choice",
				prompt: t("Which board stays flattest as it dries?", "Qual tábua fica mais plana ao secar?", "Quelle planche reste la plus plane au séchage ?"),
				scene: { kind: "shrink", species: "white_oak" },
				options: [
					t("Quartersawn", "Radial", "Sur quartier"),
					t("Flat-sawn", "Tangencial", "Sur dosse"),
					t("The pith board", "A tábua com medula", "La planche de cœur"),
				],
				answer: 0,
				explain: t(
					"Its faces are square to the rings, so both shrink alike: it stays flat. Careful: the C5 guide (p. 224) says quartersawn panels change a lot in width; measured values say its width follows the smaller radial shrinkage. For the exam, know the guide’s wording.",
					"As faces ficam perpendiculares aos anéis e contraem por igual: fica plana. Atenção: o guia C5 (p. 224) diz que painéis radiais variam muito na largura; as medições mostram que a largura segue a contração radial, menor.",
					"Ses faces sont perpendiculaires aux cernes : elles se retirent pareil et la planche reste plane. Attention : le guide C5 (p. 224) dit qu’un panneau sur quartier « subira d’importants changements dans sa largeur » ; les mesures montrent plutôt que sa largeur suit le retrait radial, plus faible. Pour l’examen, retenez la formulation du guide.",
				),
			},
			{
				type: "choice",
				prompt: t("Cabinetmaking wood is dried to…", "A madeira de marcenaria é seca até…", "Le bois d’ébénisterie est séché à…"),
				options: [t("6–8 %", "6–8 %", "6 à 8 %"), t("18–22 %", "18–22 %", "18 à 22 %"), t("About 30 %", "Cerca de 30 %", "Environ 30 %")],
				answer: 0,
				explain: t(
					"18–22 % is « commercially dry »; cabinetmaking needs 6–8 %, reached in a kiln (C4 p. 11).",
					"18–22 % é « comercialmente seca »; a marcenaria pede 6–8 %, em estufa.",
					"De 22 à 18 %, le bois est « commercialement sec » ; l’ébénisterie demande 6 à 8 %, obtenus au séchoir (C4 p. 11).",
				),
			},
			quiz("cuts:flat"),
			quiz("cuts:quarter"),
		],
	},
	// ───────────────────────────────────────────── deformations
	{
		id: "c5-deform",
		module: "cuts",
		unit: 5,
		title: t("Wood movement and warping", "Movimento e empeno da madeira", "Le bois travaille : les déformations"),
		icon: "🌀",
		steps: [
			{
				type: "explain",
				title: t("Wood breathes", "A madeira respira", "Le bois respire"),
				body: t(
					"Even dry, wood keeps trading moisture with the air until it reaches **equilibrium** (FR *équilibre hygroscopique*, C4 p. 12): it **swells when the air is humid** and **shrinks when it is dry** — think Québec summer vs a heated house in January. Example from the guide: a beech board 300 mm wide at 15 % is about 294 mm at 10 %.",
					"Mesmo seca, a madeira troca umidade com o ar até o **equilíbrio higroscópico**: **incha com ar úmido** e **contrai com ar seco** — verão úmido contra casa aquecida no inverno. Exemplo do guia: uma tábua de faia de 300 mm a 15 % fica com cerca de 294 mm a 10 %.",
					"Même sec, le bois échange de l’humidité avec l’air jusqu’à l’**équilibre hygroscopique** (C4 p. 12) : il **se dilate quand l’air est humide** et **se contracte quand il est sec** — l’été québécois contre une maison chauffée en janvier. Exemple du guide : une planche de hêtre de 300 mm (12 po) à 15 % ne fait plus qu’environ 294 mm à 10 %.",
				),
				scene: { kind: "warp", mode: "seasons", species: "american_beech", animate: true },
			},
			{
				type: "explain",
				title: t("Which direction moves", "Qual direção se move", "Dans quel sens ça bouge"),
				body: t(
					"Movement follows the fibres (C6 p. 6, fig. 1.8): **width** changes a lot, **thickness** a little, **length** almost nothing. That is why a panel **floats** in the grooves of its frame, with play across its width: glued or locked tight, it would **split** in winter or push the joints apart in summer.",
					"O movimento segue as fibras: a **largura** muda muito, a **espessura** pouco, o **comprimento** quase nada. Por isso o painel **flutua** nos canais do quadro, com folga na largura: colado ou preso, ele **racharia** no inverno ou forçaria as juntas no verão.",
					"Le mouvement suit les fibres (C6 p. 6, fig. 1.8) : la **largeur** varie beaucoup, l’**épaisseur** un peu, la **longueur** presque pas. C’est pourquoi un panneau **flotte** dans les rainures de son cadre, avec du jeu dans sa largeur : collé ou bloqué, il **fendrait** l’hiver ou ferait ouvrir les assemblages l’été.",
				),
				scene: { kind: "warp", mode: "seasons", species: "red_oak", animate: true },
			},
			{
				type: "predict",
				prompt: t(
					"A solid panel is glued tight all around in its frame in August. In January…",
					"Um painel maciço é colado apertado no quadro em agosto. Em janeiro…",
					"Un panneau massif est collé serré tout autour dans son cadre en août. En janvier…",
				),
				scene: { kind: "warp", mode: "seasons", species: "red_oak" },
				options: [
					t("It shrinks, can’t move, and splits", "Contrai, não pode se mover e racha", "Il se retire, ne peut pas bouger et fend"),
					t("Nothing happens", "Nada acontece", "Il ne se passe rien"),
					t("It gets longer", "Fica mais comprido", "Il s’allonge"),
				],
				answer: 0,
				reveal: { kind: "warp", mode: "seasons", species: "red_oak", animate: true },
				explain: t(
					"Dry winter air makes it shrink across its width; held at the edges, it tears itself apart.",
					"O ar seco do inverno o faz contrair na largura; preso pelas bordas, ele se rasga.",
					"L’air sec de l’hiver le fait se retirer dans sa largeur ; tenu par les bords, il se déchire.",
				),
			},
			{
				type: "explain",
				title: t("Cup (tuilage)", "Encanoamento", "Le tuilage"),
				body: t(
					"**Tuilage** (a *planche cintrée*): a « concave or convex curve **across the grain** » (C4 fig. 1.16). Typical of **flat-sawn** boards: the side toward the bark shrinks more, so it becomes concave.",
					"**Encanoamento**: uma curva côncava ou convexa **através do veio**. Típico das tábuas **tangenciais**: o lado da casca contrai mais e fica côncavo.",
					"**Tuilage** (planche cintrée) : « courbure concave ou convexe perpendiculaire au sens du fil » (C4 fig. 1.16). Typique du bois **sur dosse** : le côté écorce se retire davantage et devient concave.",
				),
				scene: { kind: "warp", mode: "cup", species: "red_oak", animate: true, showName: true },
			},
			{
				type: "explain",
				title: t("Bow and crook", "Arqueamento e encurvamento", "Flèche de la face, flèche du chant"),
				body: t(
					"Along the grain, a board can curve **on its face** (*flèche de la face*; at the radial arm saw the guide says « **arquée** ») or **on its edge** (*flèche du chant*, « **cambrée** », C5 p. 128). At the jointer, put the **concave** side on the infeed table (C5).",
					"No sentido do veio, a tábua pode curvar **na face** (arqueada) ou **no canto** (encurvada). Na desempenadeira, apoie o lado **côncavo** na mesa de entrada.",
					"Dans le sens du fil, une planche peut se courber **sur sa face** (*flèche de la face* ; à la scie radiale, le guide dit « **arquée** ») ou **sur son chant** (*flèche du chant*, « **cambrée** », C5 p. 128). À la dégauchisseuse, on appuie la **partie concave** sur la table d’entrée (C5).",
				),
				scene: { kind: "warp", mode: "bow", species: "white_ash", animate: true, showName: true },
			},
			{
				type: "explain",
				title: t("Twist", "Torcimento", "Le gauchissement"),
				body: t(
					"**Double gauchissement** (*planche voilée*, « vrillée »): the corners no longer lie in one plane. It comes from drying **too fast** (« the wood seems dry but its centre is still wet ») or appears at machining when internal stresses are released (C4 p. 17).",
					"**Torcimento**: os cantos não ficam mais no mesmo plano. Vem de secagem **rápida demais** ou aparece na usinagem, quando se liberam tensões internas.",
					"**Double gauchissement** (planche voilée, « vrillée ») : les coins ne sont plus dans un même plan. Il vient d’un séchage **trop rapide** (« le bois semble sec, mais son centre est encore humide ») ou apparaît à l’usinage, quand on libère les tensions internes (C4 p. 17).",
				),
				scene: { kind: "warp", mode: "twist", species: "yellow_birch", animate: true, showName: true },
			},
			{
				type: "choice",
				prompt: t("Name this deformation.", "Qual é esta deformação?", "Nommez cette déformation."),
				scene: { kind: "warp", mode: "crook", species: "sugar_maple", animate: true },
				options: [
					t("Crook (edge)", "Encurvamento (canto)", "Flèche du chant (cambrée)"),
					t("Bow (face)", "Arqueamento (face)", "Flèche de la face (arquée)"),
					t("Cup", "Encanoamento", "Tuilage"),
					t("Twist", "Torcimento", "Gauchissement"),
				],
				answer: 0,
				explain: t(
					"The board stays flat on the bench but curves on its edge: crook.",
					"A tábua fica plana na bancada, mas curva no canto: encurvamento.",
					"La planche reste à plat sur l’établi mais se courbe sur son chant : flèche du chant.",
				),
			},
			{
				type: "choice",
				prompt: t("And this one?", "E esta?", "Et celle-ci ?"),
				scene: { kind: "warp", mode: "twist", species: "black_cherry", animate: true },
				options: [
					t("Cup", "Encanoamento", "Tuilage"),
					t("Twist", "Torcimento", "Gauchissement (voilée)"),
					t("Bow (face)", "Arqueamento (face)", "Flèche de la face"),
					t("Crook (edge)", "Encurvamento (canto)", "Flèche du chant"),
				],
				answer: 1,
				explain: t(
					"One end turns against the other: the corners leave the plane — twist.",
					"Uma ponta gira contra a outra: os cantos saem do plano — torcimento.",
					"Un bout tourne par rapport à l’autre : les coins sortent du plan, c’est le gauchissement.",
				),
			},
			{
				type: "choice",
				prompt: t("And this one?", "E esta?", "Et celle-ci ?"),
				scene: { kind: "warp", mode: "cup", species: "white_oak", animate: true },
				options: [
					t("Bow (face)", "Arqueamento (face)", "Flèche de la face"),
					t("Crook (edge)", "Encurvamento (canto)", "Flèche du chant"),
					t("Cup", "Encanoamento", "Tuilage"),
					t("Twist", "Torcimento", "Gauchissement"),
				],
				answer: 2,
				explain: t(
					"It curves across its width: cup, typical of flat-sawn boards.",
					"Curva na largura: encanoamento, típico das tábuas tangenciais.",
					"Elle se courbe dans sa largeur : tuilage, typique du bois sur dosse.",
				),
			},
			{
				type: "explain",
				title: t("Not every wood moves the same", "Nem toda madeira se move igual", "Toutes les essences ne travaillent pas pareil"),
				body: t(
					"Green to oven-dry, tangential / radial shrinkage (USDA Wood Handbook): **beech 11.9 / 5.5 %** and **white oak 10.5 / 5.6 %** move a lot; **sugar maple 9.9 / 4.8**, **yellow birch 9.5 / 7.3**, **red oak 8.6 / 4.0**; calmer: **black walnut 7.8 / 5.5**, **black cherry 7.1 / 3.7**, **butternut 6.4 / 3.4**, and **white pine 6.1 / 2.1**. Denser wood usually moves more.",
					"Da madeira verde à seca em estufa, contração tangencial / radial (Wood Handbook): **faia 11,9 / 5,5 %** e **carvalho-branco 10,5 / 5,6 %** se movem muito; **bordo 9,9 / 4,8**, **bétula-amarela 9,5 / 7,3**, **carvalho-vermelho 8,6 / 4,0**; mais calmas: **nogueira-preta 7,8 / 5,5**, **cerejeira 7,1 / 3,7**, **nogueira-cinza 6,4 / 3,4** e **pinho-branco 6,1 / 2,1**.",
					"Du vert à l’anhydre, retrait tangentiel / radial (Wood Handbook du USDA) : le **hêtre 11,9 / 5,5 %** et le **chêne blanc 10,5 / 5,6 %** travaillent beaucoup ; **érable à sucre 9,9 / 4,8**, **merisier 9,5 / 7,3**, **chêne rouge 8,6 / 4,0** ; plus calmes : **noyer noir 7,8 / 5,5**, **cerisier 7,1 / 3,7**, **noyer cendré 6,4 / 3,4** et **pin blanc 6,1 / 2,1**. Plus un bois est dense, plus il travaille, en général.",
				),
				scene: { kind: "shrink", species: "american_beech", animate: true },
			},
			{
				type: "choice",
				prompt: t(
					"For a wide tabletop that must stay calm, which wood moves least?",
					"Para um tampo largo que deve ficar estável, qual madeira se move menos?",
					"Pour un grand plateau qui doit rester calme, quelle essence travaille le moins ?",
				),
				options: [t("White pine", "Pinho-branco", "Pin blanc"), t("Beech", "Faia", "Hêtre"), t("White oak", "Carvalho-branco", "Chêne blanc")],
				answer: 0,
				explain: t(
					"White pine shrinks the least of these (6.1 % tangential); beech is the worst (11.9 %).",
					"O pinho-branco contrai menos (6,1 % tangencial); a faia é a pior (11,9 %).",
					"Le pin blanc se retire le moins (6,1 % tangentiel) ; le hêtre est le pire (11,9 %).",
				),
			},
			{
				type: "choice",
				prompt: t(
					"Gluing up a solid panel (C5 p. 227), the guide’s ideal is…",
					"Ao colar um painel maciço, o ideal do guia é…",
					"Pour coller un panneau massif (C5 p. 227), l’idéal selon le guide est…",
				),
				options: [
					t(
						"Flat-sawn in the middle with the rings alternated, quartersawn at the edges",
						"Tangencial no meio com os anéis alternados, radial nas bordas",
						"Du sur dosse au centre en alternant le sens des cernes, du sur quartier aux extrémités",
					),
					t("All boards with the rings the same way", "Todas as tábuas com anéis no mesmo sentido", "Toutes les planches avec les cernes dans le même sens"),
					t("One single wide board", "Uma única tábua larga", "Une seule planche large"),
				],
				answer: 0,
				explain: t(
					"Alternating the rings keeps the cups from adding up; the edges, which tend to warp more, get the stable quartersawn wood. Narrow boards (3½–4½ in) help too.",
					"Alternar os anéis evita que os encanoamentos se somem; as bordas, que empenam mais, recebem madeira radial. Tábuas estreitas (3½–4½ pol) ajudam.",
					"Alterner les cernes empêche les tuilages de s’additionner ; les extrémités, qui « ont tendance à se déformer plus souvent », reçoivent le quartier, plus stable. Des pièces étroites (3 1/2 à 4 1/2 po) aident aussi.",
				),
			},
			quiz("cuts:flat"),
		],
	},
];
