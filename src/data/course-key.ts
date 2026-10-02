// Species unit 3 « La clé d’identification »: walking a dichotomous key (src/data/species-key.ts).
// Keys of this kind are the standard identification method in Hoadley, "Identifying Wood" (ch. 9)
// and the USDA FPL keys; the couplets reuse what units 0-2 taught (pores, rays, colour, ring lines).

import type { L10n } from "#/lib/i18n";
import type { Lesson, Step, Unit } from "#/lib/learn/types";

const t = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });
const quiz = (itemKey: string, count?: number): Step => (count ? { type: "quiz", itemKey, count } : { type: "quiz", itemKey });

export const KEY_UNITS: Unit[] = [
	{
		module: "species",
		index: 3,
		title: t("The identification key", "A chave de identificação", "La clé d’identification"),
		goal: t(
			"Name any of the 13 species by answering one yes-or-no question at a time.",
			"Nomear qualquer uma das 13 madeiras respondendo uma pergunta de sim ou não por vez.",
			"Nommer n’importe laquelle des 13 essences en répondant à une question oui ou non à la fois.",
		),
	},
];

export const KEY_COURSE: Lesson[] = [
	{
		id: "s3-key",
		module: "species",
		unit: 3,
		title: t("Walk the key", "Siga a chave", "Suivre la clé"),
		icon: "🗝️",
		steps: [
			{
				type: "explain",
				title: t("A map with forks", "Um mapa com bifurcações", "Une carte à embranchements"),
				body: t(
					"An **identification key** (a *dichotomous* key) splits the candidates in two at every fork. Each fork is a **couplet**: one question about something you can **see**, answered **yes** or **no**. Follow your answers and the key ends on a **name**.",
					"Uma **chave de identificação** (chave *dicotômica*) divide as candidatas em duas a cada bifurcação. Cada bifurcação é um **par**: uma pergunta sobre algo que você **vê**, respondida com **sim** ou **não**. Siga as respostas e a chave termina num **nome**.",
					"Une **clé d’identification** (clé *dichotomique*) partage les candidates en deux à chaque embranchement. Chaque embranchement est un **couplet** : une question sur ce que vous **voyez**, à laquelle on répond **oui** ou **non**. Suivez vos réponses : la clé aboutit à un **nom**.",
				),
				scene: { kind: "key_map" },
			},
			{
				type: "explain",
				title: t("Start at the end grain", "Comece pelo topo", "Commencez par le bout"),
				body: t(
					"The first couplets are read on a clean **end grain** under the **10× lens**: are there **pores**? Is there a **band** of big pores at each ring start? Do **broad rays** cross the rings? Colour, figure and ring lines on the faces come later, once the big groups are sorted.",
					"Os primeiros pares se leem num **topo** limpo com a **lupa 10×**: há **poros**? Há uma **faixa** de poros grandes no início de cada anel? **Raios largos** cruzam os anéis? Cor, desenho e linhas dos anéis nas faces vêm depois, quando os grandes grupos já estão separados.",
					"Les premiers couplets se lisent sur un **bout** net, à la **loupe 10×** : y a-t-il des **pores** ? Une **bande** de gros pores au début de chaque cerne ? De **larges rayons** qui traversent les cernes ? La couleur, le dessin et les lignes de cerne sur les faces viennent ensuite, une fois les grands groupes triés.",
				),
				scene: { kind: "sample", species: "red_oak", view: "bout", loupe: true, focus: "pores" },
			},
			{
				type: "explain",
				title: t("One path", "Um caminho", "Un chemin"),
				body: t(
					"Red oak: **pores** (yes), a **band** of big pores (yes), **broad rays** (yes), big pores **open** (yes). Four couplets, and only one name is left.",
					"Carvalho-vermelho: **poros** (sim), **faixa** de poros grandes (sim), **raios largos** (sim), poros grandes **abertos** (sim). Quatro pares, e só sobra um nome.",
					"Chêne rouge : des **pores** (oui), une **bande** de gros pores (oui), de **larges rayons** (oui), des gros pores **ouverts** (oui). Quatre couplets, et il ne reste qu’un nom.",
				),
				scene: { kind: "key_map", species: "red_oak" },
			},
			{
				type: "choice",
				prompt: t(
					"Under the lens, the end grain shows no pores at all. Where does the key send you?",
					"Na lupa, o topo não mostra nenhum poro. Para onde a chave manda você?",
					"À la loupe, le bout ne montre aucun pore. Où la clé vous envoie-t-elle ?",
				),
				scene: { kind: "key_map" },
				options: [
					t("Straight to white pine", "Direto ao pinho-branco", "Directement au pin blanc"),
					t("To couplet 2", "Ao par 2", "Au couplet 2"),
					t("To basswood", "À tília", "Au tilleul"),
				],
				answer: 0,
				explain: t(
					"No pores means a softwood, and white pine is the only one in the key. Basswood is a hardwood: its pores are tiny, but they are there.",
					"Sem poros é conífera, e o pinho-branco é a única da chave. A tília é folhosa: os poros são minúsculos, mas existem.",
					"Pas de pores, c’est un résineux, et le pin blanc est le seul de la clé. Le tilleul est un feuillu : ses pores sont minuscules, mais bien là.",
				),
			},
			{
				type: "choice",
				prompt: t(
					"Couplet 2 asks for a band of big pores at each ring start. Which woods take the “yes” branch?",
					"O par 2 pergunta por uma faixa de poros grandes no início de cada anel. Quais madeiras seguem pelo “sim”?",
					"Le couplet 2 demande une bande de gros pores au début de chaque cerne. Quels bois prennent la branche « oui » ?",
				),
				scene: { kind: "compare", a: "white_ash", b: "sugar_maple", view: "bout", loupe: true },
				options: [
					t("The oaks and ash", "Os carvalhos e o freixo", "Les chênes et le frêne"),
					t("Maple and birch", "Bordo e bétula", "L’érable et le merisier"),
					t("Walnut and butternut", "Nogueira e nogueira-cinzenta", "Le noyer noir et le noyer cendré"),
				],
				answer: 0,
				explain: t(
					"Ring-porous woods: red oak, white oak and ash (A). Walnuts shrink their pores gradually, with no sharp band; maple (B) and birch are diffuse-porous.",
					"Porosidade em anel: carvalho-vermelho, carvalho-branco e freixo (A). As nogueiras diminuem os poros aos poucos, sem faixa nítida; bordo (B) e bétula têm porosidade difusa.",
					"Zone poreuse : chêne rouge, chêne blanc et frêne (A). Les noyers rapetissent leurs pores peu à peu, sans bande nette ; l’érable (B) et le merisier ont des pores diffus.",
				),
			},
			quiz("species:key:red_oak"),
			quiz("species:key:white_pine"),
			quiz("species:key:black_walnut"),
		],
	},
	{
		id: "s3-key-long",
		module: "species",
		unit: 3,
		title: t("The long branch", "O galho comprido", "La longue branche"),
		icon: "🌿",
		steps: [
			{
				type: "explain",
				title: t("Diffuse woods take longer", "Madeiras difusas demoram mais", "Les bois à pores diffus sont plus longs"),
				body: t(
					"Small, even pores put six woods on the same long branch. The key peels them off one by one: **rays** you can see (beech), **ribbon** (sapele), **gum flecks** (cherry), **green** heartwood (poplar), **faint rings** (basswood), and last the **pinhole pores** that tell birch from maple.",
					"Poros pequenos e uniformes põem seis madeiras no mesmo galho comprido. A chave as separa uma a uma: **raios** visíveis (faia), **listras** (sapele), **goma** (cerejeira), cerne **verde** (tulipeiro), **anéis apagados** (tília) e, por fim, os **poros de alfinete** que separam a bétula do bordo.",
					"Des pores petits et réguliers mettent six bois sur la même longue branche. La clé les détache un à un : des **rayons** visibles (hêtre), le **rubanage** (sapelli), les **poches de gomme** (cerisier), le duramen **vert** (peuplier), les **cernes effacés** (tilleul), et enfin les **pores en trou d’épingle** qui séparent le merisier de l’érable.",
				),
				scene: { kind: "key_map", species: "sugar_maple" },
			},
			{
				type: "choice",
				prompt: t(
					"Pale wood, clear ring lines, and under the lens no pores you can see. The last couplet sends you to…",
					"Madeira clara, linhas de anel nítidas e, na lupa, nenhum poro visível. O último par leva a…",
					"Bois pâle, lignes de cerne nettes et, à la loupe, aucun pore visible. Le dernier couplet mène à…",
				),
				scene: { kind: "sample", species: "sugar_maple", view: "bout", loupe: true },
				options: [
					t("Hard maple", "Bordo-duro", "L’érable à sucre"),
					t("Yellow birch", "Bétula-amarela", "Le merisier"),
					t("Basswood", "Tília", "Le tilleul"),
				],
				answer: 0,
				explain: t(
					"Maple’s pores are too small to see; birch shows pinholes. Basswood left the key one couplet earlier, on its faint rings.",
					"Os poros do bordo são pequenos demais para ver; a bétula mostra furinhos. A tília saiu da chave um par antes, pelos anéis apagados.",
					"Les pores de l’érable sont trop petits pour être vus ; le merisier montre des trous d’épingle. Le tilleul a quitté la clé un couplet plus tôt, par ses cernes effacés.",
				),
			},
			quiz("species:key:american_beech"),
			quiz("species:key:black_cherry"),
			quiz("species:key:yellow_birch"),
			quiz("species:key:sugar_maple"),
		],
	},
];
