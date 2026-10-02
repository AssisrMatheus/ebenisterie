// The dichotomous identification key of the 13 species (FR « clé d’identification »).
// Each couplet is one yes / no question about something you can SEE on the sample: pores and rays on
// a clean end grain under the 10× lens (Hoadley, "Identifying Wood"; the course's species lessons),
// then colour, figure and ring lines on the faces. The couplets were checked against what the wood
// shader renders for every species (src/data/species.ts, src/data/anatomy.ts), so a sample always
// shows the feature its couplet asks about.

import type { L10n } from "#/lib/i18n";
import type { Feature, ViewName } from "#/lib/learn/types";

const t = (en: string, pt: string, fr: string): L10n => ({ en, pt, fr });

export interface KeyBranch {
	/** next couplet id, or a species id (a leaf of the key) */
	to: string;
	/** what you established by taking this branch, as a short note */
	trait: L10n;
	/** why this branch is the right one for a sample that goes this way */
	why: L10n;
}

export interface KeyCouplet {
	id: string;
	/** couplet number, as printed in a key */
	n: number;
	q: L10n;
	/** where to look: the camera view and the hand lens */
	look: { view: ViewName; loupe: boolean };
	/** the feature the shader isolates for "Show me" */
	focus: Feature | null;
	yes: KeyBranch;
	no: KeyBranch;
}

export const KEY_ROOT = "k1";

export const KEY: KeyCouplet[] = [
	{
		id: "k1",
		n: 1,
		q: t(
			"Under the lens, does the end grain show pores (tiny holes)?",
			"Na lupa, o topo mostra poros (furinhos)?",
			"À la loupe, le bout montre-t-il des pores (petits trous) ?",
		),
		look: { view: "bout", loupe: true },
		focus: "pores",
		yes: {
			to: "k2",
			trait: t("Pores", "Poros", "Des pores"),
			why: t(
				"The end grain is full of pores: a hardwood.",
				"O topo está cheio de poros: é uma folhosa.",
				"Le bout est criblé de pores : c’est un feuillu.",
			),
		},
		no: {
			to: "white_pine",
			trait: t("No pores", "Sem poros", "Pas de pores"),
			why: t(
				"No pores at all, only a few scattered resin canals: a softwood.",
				"Nenhum poro, só alguns canais de resina espalhados: é uma conífera.",
				"Aucun pore, seulement quelques canaux résinifères épars : c’est un résineux.",
			),
		},
	},
	{
		id: "k2",
		n: 2,
		q: t(
			"Is there a band of large pores at the start of each ring?",
			"Há uma faixa de poros grandes no início de cada anel?",
			"Y a-t-il une bande de gros pores au début de chaque cerne ?",
		),
		look: { view: "bout", loupe: true },
		focus: "earlywood",
		yes: {
			to: "k3",
			trait: t("Ring-porous", "Porosidade em anel", "Zone poreuse"),
			why: t(
				"Big pores crowd the earlywood of every ring, then stop: ring-porous.",
				"Poros grandes se juntam no lenho inicial de cada anel e depois param: porosidade em anel.",
				"De gros pores se serrent dans le bois de printemps de chaque cerne, puis s’arrêtent : zone poreuse (feuillu hétérogène).",
			),
		},
		no: {
			to: "k5",
			trait: t("No pore band", "Sem faixa de poros", "Pas de bande de pores"),
			why: t(
				"No band of big pores at the ring start: the pores are spread through the ring.",
				"Nenhuma faixa de poros grandes no início do anel: os poros se espalham pelo anel.",
				"Pas de bande de gros pores au début du cerne : les pores sont répartis dans tout le cerne.",
			),
		},
	},
	{
		id: "k3",
		n: 3,
		q: t(
			"Do broad rays stand out, as pale lines crossing the rings on the end?",
			"Raios largos se destacam, como linhas claras cruzando os anéis no topo?",
			"De larges rayons ressortent-ils, en lignes pâles qui traversent les cernes sur le bout ?",
		),
		look: { view: "bout", loupe: true },
		focus: "rays",
		yes: {
			to: "k4",
			trait: t("Broad rays", "Raios largos", "Larges rayons"),
			why: t(
				"Broad rays cross the rings and fleck the quartersawn face: an oak.",
				"Raios largos cruzam os anéis e espelham a face radial: é um carvalho.",
				"De larges rayons traversent les cernes et maillent la face sur quartier : c’est un chêne.",
			),
		},
		no: {
			to: "white_ash",
			trait: t("Fine rays", "Raios finos", "Rayons fins"),
			why: t(
				"Oak-like pores, but the rays are fine and discreet, with almost no fleck: white ash.",
				"Poros de carvalho, mas os raios são finos e discretos, quase sem espelhado: freixo-branco.",
				"Des pores de chêne, mais des rayons fins et discrets, presque sans maillure : frêne blanc.",
			),
		},
	},
	{
		id: "k4",
		n: 4,
		q: t(
			"Are the big earlywood pores open, empty holes?",
			"Os poros grandes do lenho inicial são furos abertos e vazios?",
			"Les gros pores du bois de printemps sont-ils ouverts, des trous vides ?",
		),
		look: { view: "bout", loupe: true },
		focus: "pores",
		yes: {
			to: "red_oak",
			trait: t("Open pores", "Poros abertos", "Pores ouverts"),
			why: t(
				"The big pores are open and empty: red oak.",
				"Os poros grandes estão abertos e vazios: carvalho-vermelho.",
				"Les gros pores sont ouverts et vides : chêne rouge.",
			),
		},
		no: {
			to: "white_oak",
			trait: t("Plugged pores", "Poros obstruídos", "Pores bouchés"),
			why: t(
				"The big pores are plugged with shiny tyloses: white oak.",
				"Os poros grandes estão obstruídos por tilos brilhantes: carvalho-branco.",
				"Les gros pores sont bouchés par des thylles brillantes : chêne blanc.",
			),
		},
	},
	{
		id: "k5",
		n: 5,
		q: t(
			"Are there large pores, visible without the lens, that get smaller across the ring?",
			"Há poros grandes, visíveis sem lupa, que diminuem ao longo do anel?",
			"Y a-t-il de gros pores, visibles sans loupe, qui rapetissent au fil du cerne ?",
		),
		look: { view: "bout", loupe: false },
		focus: "pores",
		yes: {
			to: "k6",
			trait: t("Semi-ring-porous", "Porosidade semidifusa", "Zone semi-poreuse"),
			why: t(
				"Large pores at the ring start shrink gradually, with no sharp band: semi-ring-porous, the walnut family.",
				"Poros grandes no início do anel diminuem aos poucos, sem faixa nítida: porosidade semidifusa, a família da nogueira.",
				"De gros pores au début du cerne rapetissent peu à peu, sans bande nette : zone semi-poreuse, la famille des noyers.",
			),
		},
		no: {
			to: "k7",
			trait: t("Small, even pores", "Poros pequenos e uniformes", "Petits pores réguliers"),
			why: t(
				"The pores are small and spread evenly through the ring: you need the lens to see them.",
				"Os poros são pequenos e espalhados por igual no anel: é preciso a lupa para vê-los.",
				"Les pores sont petits et répartis également dans le cerne : il faut la loupe pour les voir.",
			),
		},
	},
	{
		id: "k6",
		n: 6,
		q: t("Is the heartwood dark, chocolate brown?", "O cerne é escuro, castanho-chocolate?", "Le duramen est-il foncé, brun chocolat ?"),
		look: { view: "iso", loupe: false },
		focus: "heartwood",
		yes: {
			to: "black_walnut",
			trait: t("Dark heartwood", "Cerne escuro", "Duramen foncé"),
			why: t(
				"Grey-brown to chocolate heartwood, whitish sapwood: black walnut.",
				"Cerne castanho-acinzentado a chocolate, alburno esbranquiçado: nogueira-negra.",
				"Duramen brun grisâtre à chocolat, aubier blanchâtre : noyer noir.",
			),
		},
		no: {
			to: "butternut",
			trait: t("Light tan", "Castanho-claro", "Brun pâle"),
			why: t(
				"Walnut’s pores, but a light tan colour: butternut.",
				"Os poros da nogueira, mas castanho-claro: nogueira-cinzenta.",
				"Les pores du noyer, mais un brun pâle : noyer cendré.",
			),
		},
	},
	{
		id: "k7",
		n: 7,
		q: t(
			"Do the rays stand out, as pale lines across the end and small dark dashes on the face?",
			"Os raios se destacam, como linhas claras no topo e tracinhos escuros na face?",
			"Les rayons ressortent-ils, en lignes pâles sur le bout et en petits traits foncés sur la face ?",
		),
		look: { view: "bout", loupe: true },
		focus: "rays",
		yes: {
			to: "american_beech",
			trait: t("Visible rays", "Raios visíveis", "Rayons visibles"),
			why: t(
				"No big pores, but rays on every face: beech.",
				"Sem poros grandes, mas raios em todas as faces: faia.",
				"Pas de gros pores, mais des rayons sur toutes les faces : hêtre.",
			),
		},
		no: {
			to: "k8",
			trait: t("Rays hard to see", "Raios pouco visíveis", "Rayons discrets"),
			why: t(
				"The rays are too fine to stand out: not beech.",
				"Os raios são finos demais para se destacar: não é faia.",
				"Les rayons sont trop fins pour ressortir : pas du hêtre.",
			),
		},
	},
	{
		id: "k8",
		n: 8,
		q: t(
			"Is the wood a deep red-brown, with long light and dark stripes (ribbon) along the board?",
			"A madeira é castanho-avermelhada escura, com listras claras e escuras ao longo da tábua?",
			"Le bois est-il brun rouge foncé, avec de longs rubans clairs et foncés le long de la planche ?",
		),
		look: { view: "face", loupe: false },
		focus: null,
		yes: {
			to: "sapele",
			trait: t("Red-brown, ribbon", "Avermelhada, listrada", "Brun rouge, rubané"),
			why: t(
				"Deep red-brown with a ribbon stripe from its interlocked grain: sapele.",
				"Castanho-avermelhado escuro, listrado pelo grão entrecruzado: sapele.",
				"Brun rouge foncé, rubané par son fil contrarié : acajou sapelli.",
			),
		},
		no: {
			to: "k9",
			trait: t("No ribbon", "Sem listras", "Pas de rubans"),
			why: t(
				"Not that deep red-brown, and no ribbon stripe: not sapele.",
				"Nem tão avermelhada, nem listrada: não é sapele.",
				"Ni ce brun rouge foncé, ni de rubans : pas du sapelli.",
			),
		},
	},
	{
		id: "k9",
		n: 9,
		q: t(
			"Do you see small dark flecks or streaks (gum pockets) on a pinkish-brown wood?",
			"Você vê pequenas manchas ou riscos escuros (bolsas de goma) numa madeira castanho-rosada?",
			"Voyez-vous de petites taches ou stries foncées (poches de gomme) sur un bois brun rosé ?",
		),
		look: { view: "face", loupe: false },
		focus: "gum",
		yes: {
			to: "black_cherry",
			trait: t("Gum flecks", "Bolsas de goma", "Poches de gomme"),
			why: t(
				"Pinkish-brown with small dark gum flecks: black cherry.",
				"Castanho-rosada com pequenas manchas escuras de goma: cerejeira.",
				"Brun rosé avec de petites taches de gomme foncées : cerisier.",
			),
		},
		no: {
			to: "k10",
			trait: t("No gum", "Sem goma", "Pas de gomme"),
			why: t(
				"No gum flecks: not cherry.",
				"Nenhuma mancha de goma: não é cerejeira.",
				"Aucune poche de gomme : pas du cerisier.",
			),
		},
	},
	{
		id: "k10",
		n: 10,
		q: t(
			"Are there greenish or olive tones in the heartwood?",
			"Há tons esverdeados ou oliva no cerne?",
			"Y a-t-il des tons verdâtres ou olive dans le duramen ?",
		),
		look: { view: "iso", loupe: false },
		focus: "heartwood",
		yes: {
			to: "poplar",
			trait: t("Greenish heartwood", "Cerne esverdeado", "Duramen verdâtre"),
			why: t(
				"Olive-green heartwood inside a creamy sapwood: yellow poplar.",
				"Cerne verde-oliva dentro de um alburno creme: tulipeiro.",
				"Duramen vert olive dans un aubier crème : peuplier (tulipier).",
			),
		},
		no: {
			to: "k11",
			trait: t("No green", "Sem verde", "Pas de vert"),
			why: t("No green anywhere: not poplar.", "Nada de verde: não é tulipeiro.", "Aucune trace de vert : pas du peuplier."),
		},
	},
	{
		id: "k11",
		n: 11,
		q: t(
			"On the end grain, are the growth rings so faint you can hardly find them?",
			"No topo, os anéis de crescimento são tão apagados que mal dá para achá-los?",
			"Sur le bout, les cernes sont-ils si effacés qu’on peine à les trouver ?",
		),
		look: { view: "bout", loupe: true },
		focus: "latewood",
		yes: {
			to: "basswood",
			trait: t("Faint rings", "Anéis apagados", "Cernes effacés"),
			why: t(
				"Pale and plain, with rings you can hardly find, even on the end: basswood.",
				"Clara e lisa, com anéis que mal se veem, até no topo: tília.",
				"Pâle et uni, aux cernes qu’on peine à trouver, même sur le bout : tilleul.",
			),
		},
		no: {
			to: "k12",
			trait: t("Clear ring lines", "Linhas de anel nítidas", "Lignes de cerne nettes"),
			why: t(
				"Each ring ends on a clear line: maple or birch.",
				"Cada anel termina numa linha nítida: bordo ou bétula.",
				"Chaque cerne se termine par une ligne nette : érable ou merisier.",
			),
		},
	},
	{
		id: "k12",
		n: 12,
		q: t(
			"Under the lens, can you see the pores as tiny pinholes?",
			"Na lupa, dá para ver os poros como furinhos de alfinete?",
			"À la loupe, voit-on les pores comme de minuscules trous d’épingle ?",
		),
		look: { view: "bout", loupe: true },
		focus: "pores",
		yes: {
			to: "yellow_birch",
			trait: t("Pinhole pores", "Poros de alfinete", "Pores en trou d’épingle"),
			why: t(
				"Pinhole pores under the lens, softer zoned ring lines: yellow birch.",
				"Poros visíveis na lupa e linhas de anel mais suaves: bétula-amarela.",
				"Pores visibles à la loupe, lignes de cerne plus douces : merisier (bouleau jaune).",
			),
		},
		no: {
			to: "sugar_maple",
			trait: t("Pores too small", "Poros invisíveis", "Pores invisibles"),
			why: t(
				"Pores too small to see, crisp thin ring lines: hard maple.",
				"Poros pequenos demais para ver, linhas de anel finas e nítidas: bordo-duro.",
				"Pores trop petits pour être vus, lignes de cerne fines et nettes : érable à sucre.",
			),
		},
	},
];

const BY_ID = new Map(KEY.map((c) => [c.id, c]));

export const coupletById = (id: string) => BY_ID.get(id);
export const isCouplet = (id: string) => BY_ID.has(id);

/** Species ids reachable from a node (a couplet or a leaf), in key order (yes branch first). */
export function leavesUnder(id: string): string[] {
	const c = BY_ID.get(id);
	return c ? [...leavesUnder(c.yes.to), ...leavesUnder(c.no.to)] : [id];
}

export const KEY_SPECIES = leavesUnder(KEY_ROOT);

export interface KeyStep {
	couplet: KeyCouplet;
	/** the right answer for this species */
	answer: boolean;
}

/** The couplets a species goes through, from the root to its name. */
export function keyPath(speciesId: string): KeyStep[] {
	const out: KeyStep[] = [];
	let at = KEY_ROOT;
	for (let c = BY_ID.get(at); c; c = BY_ID.get(at)) {
		const answer = leavesUnder(c.yes.to).includes(speciesId);
		out.push({ couplet: c, answer });
		at = answer ? c.yes.to : c.no.to;
	}
	if (at !== speciesId) throw new Error(`species ${speciesId} is not in the key`);
	return out;
}
