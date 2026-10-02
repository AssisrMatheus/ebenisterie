// Wood species for the "identify the species" module.
// Physical values (density at ~12% MC, Janka) follow The Wood Database (wood-database.com).
// Anatomy follows the Wood Database end-grain descriptions, the USDA FPL Wood Handbook and Hoadley,
// "Identifying Wood". Colours are approximate "freshly planed, clear finish" hex values; shader
// parameters (0..1 values) are relative estimates meant for rendering, not measurements.
//
// Vocabulary notes:
//  FR (Québec, aligned with the CEMEQ DEP 5352 guides): duramen (bois parfait, bois de cœur) / aubier,
//    cernes annuels, bois de printemps / bois d'été (= bois initial / final), feuillu hétérogène
//    (à zone poreuse) / feuillu homogène (à pores diffus), pores ouverts / pores bouchés (thylles),
//    rayons médullaires (ligneux), maillure. Book facts (C4 fiches d'essences) are used where given.
//  PT (Brazil): cerne = heartwood, alburno = sapwood, anel/camada de crescimento = growth ring,
//    lenho inicial / lenho tardio, porosidade em anel / difusa, poros (vasos), tilos, raios,
//    espelhado = ray fleck on radial surfaces.

export type Porosity = 'ring' | 'semi-ring' | 'diffuse'
export type Locale = 'en' | 'pt' | 'fr' // fr = Québec French
export type L10n = Record<Locale, string>
export type FeatureKey =
  | 'color'
  | 'heartwood'
  | 'sapwood'
  | 'rays'
  | 'rings'
  | 'pores'
  | 'latewood'
  | 'smell'
  | 'weight'
  | 'figure'

export interface SpeciesDef {
  id: string
  latin: string
  names: L10n
  heartwood: string
  sapwood: string
  latewood: string
  heartRatio: number
  sapHeartContrast: number
  ringWidthMm: number
  latewoodFraction: number
  transition: 'abrupt' | 'gradual'
  porosity: Porosity
  earlyPoreSize: number
  latePoreSize: number
  poreDensity: number
  poreContrast: number
  tyloses: boolean
  rayVisibility: number
  rayHeightMm: number
  rayWidth: number
  rayColor: string
  figureNotes?: L10n
  /** 0..1 abundance of gum pockets (cherry) or resin pockets (pine), rendered by the shader */
  gum?: number
  gumColor?: string
  density: number
  hardnessJanka: number
  features: { key: FeatureKey; text: L10n }[]
  tips: L10n[]
  uses: L10n
}

export const SPECIES: SpeciesDef[] = [
  // ─────────────────────────────────────────────────────────── RED OAK
  {
    id: 'red_oak',
    latin: 'Quercus rubra',
    names: { en: 'Red oak', pt: 'Carvalho-vermelho', fr: 'Chêne rouge' },
    heartwood: '#C4926A',
    sapwood: '#E2CBA6',
    latewood: '#A8754E',
    heartRatio: 0.88,
    sapHeartContrast: 0.45,
    ringWidthMm: 3.0,
    latewoodFraction: 0.65,
    transition: 'abrupt',
    porosity: 'ring',
    earlyPoreSize: 0.83,
    latePoreSize: 0.35,
    poreDensity: 0.35,
    poreContrast: 0.85,
    tyloses: false,
    rayVisibility: 0.9,
    rayHeightMm: 12,
    rayWidth: 0.3,
    rayColor: '#D8B387',
    figureNotes: {
      en: 'Bold cathedrals on flat-sawn faces; ray fleck on quartersawn faces, smaller than in white oak.',
      pt: 'Catedrais marcantes no corte tangencial; espelhado no corte radial, menor que no carvalho-branco.',
      fr: 'Cathédrales prononcées sur dosse; maillure sur quartier, plus petite que celle du chêne blanc.',
    },
    density: 700,
    hardnessJanka: 1220,
    features: [
      {
        key: 'pores',
        text: {
          en: 'Ring-porous: one to a few rows of large, open earlywood pores (about 0.5 mm). Without tyloses, you can often blow air through a short piece along the grain.',
          pt: 'Porosidade em anel: uma a poucas fileiras de poros grandes e abertos (cerca de 0,5 mm) no lenho inicial. Sem tilos, muitas vezes é possível soprar ar através de um pedaço curto no sentido das fibras.',
          fr: 'Feuillu hétérogène (bois à zone poreuse) : une à quelques rangées de gros pores ouverts, d’environ 0,5 mm, dans le bois de printemps (bois initial). Les pores ne sont pas bouchés : on peut souvent souffler de l’air à travers un court bout de bois dans le sens du fil.',
        },
      },
      {
        key: 'latewood',
        text: {
          en: 'Latewood pores are few, rather large, round and countable with a hand lens, in radial (flame-like) rows.',
          pt: 'No lenho tardio os poros são poucos, relativamente grandes, redondos e contáveis com lupa, em fileiras radiais (em chama).',
          fr: 'Dans le bois d’été, les pores sont peu nombreux, assez gros, ronds et se comptent à la loupe, en files radiales.',
        },
      },
      {
        key: 'rays',
        text: {
          en: 'Broad rays visible to the naked eye on the end grain. On the flat-sawn face they are short, rarely over about 25 mm (1 in) tall.',
          pt: 'Raios largos visíveis a olho nu no topo. Na face tangencial são curtos, raramente acima de cerca de 25 mm de altura.',
          fr: 'Larges rayons médullaires visibles à l’œil nu sur le bout. Sur la face débitée sur dosse, ils sont courts, dépassant rarement 25 mm de hauteur.',
        },
      },
      {
        key: 'color',
        text: {
          en: 'Heartwood light to medium brown (fawn) with a clear pinkish-red cast. It darkens in light.',
          pt: 'Cerne castanho-claro a médio, com nítido tom rosado-avermelhado. Escurece com a luz.',
          fr: 'Duramen (bois parfait) fauve clair à brun moyen, avec une teinte rosée à rougeâtre bien nette. Il fonce à la lumière.',
        },
      },
      {
        key: 'sapwood',
        text: {
          en: 'Sapwood narrow and whitish, usually clearly differentiated from the heartwood.',
          pt: 'Alburno estreito e esbranquiçado, geralmente bem diferenciado do cerne.',
          fr: 'Aubier étroit, blanchâtre, généralement bien différencié du duramen.',
        },
      },
      {
        key: 'smell',
        text: {
          en: 'Sour, tannic smell when sawn, strongest when the wood is green.',
          pt: 'Cheiro azedo e tânico ao serrar, mais forte com a madeira verde.',
          fr: 'Odeur aigre et tannique au sciage, plus forte quand le bois est vert.',
        },
      },
    ],
    tips: [
      {
        en: 'Look at the end grain: the pores are large enough to see without a lens.',
        pt: 'Olhe o topo: os poros são grandes o bastante para ver sem lupa.',
        fr: 'Regardez le bout : les pores sont assez gros pour être vus sans loupe.',
      },
      {
        en: 'Ring-porous with broad rays, and the big pores are open and empty, not plugged.',
        pt: 'Porosidade em anel com raios largos, e os poros grandes estão abertos e vazios, sem obstrução.',
        fr: 'Feuillu hétérogène aux larges rayons, et les gros pores sont ouverts, pas bouchés.',
      },
      {
        en: 'An oak-like wood with a pinkish tone and short rays on the face.',
        pt: 'Madeira de aspecto de carvalho, tom rosado e raios curtos na face.',
        fr: 'Un bois d’allure de chêne, au ton rosé, avec des rayons courts sur la face.',
      },
    ],
    uses: {
      en: 'Furniture, cabinets, flooring, stair treads, millwork. Not for outdoor use or tight cooperage because its pores are open.',
      pt: 'Móveis, armários, pisos, degraus, marcenaria arquitetônica. Não serve para uso externo nem para tanoaria (poros abertos).',
      fr: 'Meubles, armoires de cuisine, planchers, marches d’escalier, moulures. À éviter à l’extérieur et en tonnellerie (pores ouverts).',
    },
  },

  // ─────────────────────────────────────────────────────────── WHITE OAK
  {
    id: 'white_oak',
    latin: 'Quercus alba',
    names: { en: 'White oak', pt: 'Carvalho-branco', fr: 'Chêne blanc' },
    heartwood: '#B8966A',
    sapwood: '#E0CFAE',
    latewood: '#9A7A52',
    heartRatio: 0.85,
    sapHeartContrast: 0.5,
    ringWidthMm: 2.5,
    latewoodFraction: 0.65,
    transition: 'abrupt',
    porosity: 'ring',
    earlyPoreSize: 0.55,
    latePoreSize: 0.12,
    poreDensity: 0.5,
    poreContrast: 0.6,
    tyloses: true,
    rayVisibility: 1.0,
    rayHeightMm: 30,
    rayWidth: 0.41,
    rayColor: '#D9C39C',
    figureNotes: {
      en: 'The classic quartersawn oak: large, shimmering ray fleck (the Arts & Crafts look).',
      pt: 'O clássico carvalho radial: espelhado grande e brilhante (estilo Arts & Crafts).',
      fr: 'Le chêne sur quartier par excellence : grande maillure chatoyante (style Arts & Crafts / « mission »).',
    },
    density: 755,
    hardnessJanka: 1350,
    features: [
      {
        key: 'pores',
        text: {
          en: 'Ring-porous. The large earlywood pores in the heartwood are plugged with shiny tyloses, which is why the wood is watertight (barrels, boats).',
          pt: 'Porosidade em anel. Os poros grandes do lenho inicial no cerne são obstruídos por tilos brilhantes, o que torna a madeira estanque (barris, barcos).',
          fr: 'Feuillu hétérogène (zone poreuse). Dans le duramen, les gros pores du bois de printemps sont fermés : pores bouchés (thylles) et brillants, ce qui rend le bois étanche (tonneaux, bateaux).',
        },
      },
      {
        key: 'latewood',
        text: {
          en: 'Latewood pores are very small and numerous, too many to count, grouped in pale wedge-shaped (flame) patches.',
          pt: 'No lenho tardio os poros são muito pequenos e numerosos (incontáveis), agrupados em manchas claras em forma de cunha (chamas).',
          fr: 'Dans le bois d’été, les pores sont très petits et nombreux (impossibles à compter), groupés en plages pâles en forme de flammes.',
        },
      },
      {
        key: 'rays',
        text: {
          en: 'Very broad, tall rays. On the flat-sawn face they are often over 25 mm tall, and quartersawn boards show large ray fleck.',
          pt: 'Raios muito largos e altos: na face tangencial muitas vezes passam de 25 mm, e no corte radial formam um espelhado grande.',
          fr: 'Rayons médullaires très larges et hauts : sur dosse, souvent plus de 25 mm, et sur quartier, une grande maillure.',
        },
      },
      {
        key: 'color',
        text: {
          en: 'Heartwood light to medium brown with an olive or golden cast, never pink.',
          pt: 'Cerne castanho-claro a médio com tom oliva ou dourado, nunca rosado.',
          fr: 'Duramen brun pâle à moyen, à reflet olive ou doré, jamais rosé.',
        },
      },
      {
        key: 'smell',
        text: {
          en: 'Typical oak (tannic) smell when worked. Tannins darken the wood where it touches iron in moist conditions.',
          pt: 'Cheiro típico de carvalho (tânico) ao trabalhar. Os taninos escurecem a madeira em contato com ferro em presença de umidade.',
          fr: 'Odeur tannique typique du chêne au travail. Les tanins noircissent le bois au contact du fer en présence d’humidité.',
        },
      },
      {
        key: 'weight',
        text: {
          en: 'Heavy and hard, a bit denser than red oak.',
          pt: 'Pesada e dura, um pouco mais densa que o carvalho-vermelho.',
          fr: 'Lourd et dur, un peu plus dense que le chêne rouge.',
        },
      },
    ],
    tips: [
      {
        en: 'Ring-porous, with rays you can see clearly on every face.',
        pt: 'Porosidade em anel, com raios bem visíveis em todas as faces.',
        fr: 'Feuillu hétérogène, avec des rayons bien visibles sur toutes les faces.',
      },
      {
        en: 'The large pores look filled and glossy rather than open.',
        pt: 'Os poros grandes parecem preenchidos e brilhantes, não abertos.',
        fr: 'Les gros pores semblent bouchés et brillants plutôt qu’ouverts.',
      },
      {
        en: 'An oak with an olive-brown tone and very tall rays, the traditional wood for whisky barrels.',
        pt: 'Um carvalho de tom castanho-oliva, com raios muito altos, madeira tradicional dos barris de uísque.',
        fr: 'Un chêne brun olive aux rayons très hauts, bois traditionnel des fûts de whisky.',
      },
    ],
    uses: {
      en: 'Fine furniture (Mission / Arts & Crafts), flooring, cooperage, boatbuilding, exterior joinery, timber framing.',
      pt: 'Móveis finos (estilo Mission / Arts & Crafts), pisos, tanoaria, construção naval, esquadrias externas, estruturas.',
      fr: 'Mobilier fin (style mission / Arts & Crafts), planchers, tonnellerie, construction navale, menuiserie extérieure, charpente.',
    },
  },

  // ─────────────────────────────────────────────────────────── WHITE ASH
  {
    id: 'white_ash',
    latin: 'Fraxinus americana',
    names: { en: 'White ash', pt: 'Freixo-branco', fr: 'Frêne blanc (frêne d’Amérique)' },
    heartwood: '#C8AC82',
    sapwood: '#E8DCC0',
    latewood: '#B89A6E',
    heartRatio: 0.5,
    sapHeartContrast: 0.35,
    ringWidthMm: 3.0,
    latewoodFraction: 0.65,
    transition: 'abrupt',
    porosity: 'ring',
    earlyPoreSize: 0.5,
    latePoreSize: 0.18,
    poreDensity: 0.4,
    poreContrast: 0.75,
    tyloses: true,
    rayVisibility: 0.25,
    rayHeightMm: 0.35,
    rayWidth: 0,
    rayColor: '#D6C3A0',
    figureNotes: {
      en: 'Strong oak-like cathedrals on the flat-sawn face; the quartersawn face shows straight stripes with only a fine, faint ray fleck.',
      pt: 'Catedrais fortes (como no carvalho) no corte tangencial; no corte radial, listras retas com um espelhado apenas fino e discreto.',
      fr: 'Cathédrales marquées comme le chêne sur dosse ; sur quartier, lignes droites avec seulement une fine maillure.',
    },
    density: 675,
    hardnessJanka: 1320,
    features: [
      {
        key: 'pores',
        text: {
          en: 'Ring-porous: a distinct band, 2 to 4 pores wide, of large earlywood pores, then an abrupt change to the dense latewood.',
          pt: 'Porosidade em anel: faixa nítida de poros grandes do lenho inicial, com 2 a 4 poros de largura, e transição abrupta para o lenho tardio denso.',
          fr: 'Feuillu hétérogène (zone poreuse) : bande nette de gros pores ouverts dans le bois de printemps, de 2 à 4 pores de large, puis passage brusque au bois d’été dense.',
        },
      },
      {
        key: 'latewood',
        text: {
          en: 'Small latewood pores surrounded by light parenchyma halos that often join into short pale lines (lens view).',
          pt: 'Poros pequenos do lenho tardio envoltos por halos claros de parênquima, que muitas vezes se unem em linhas curtas (à lupa).',
          fr: 'Petits pores du bois d’été entourés d’auréoles pâles de parenchyme, souvent réunies en courts traits (à la loupe).',
        },
      },
      {
        key: 'rays',
        text: {
          en: 'Rays are fine: at most a fine fleck on quartersawn faces, nothing like the broad oak rays. This is the quickest way to tell ash from oak.',
          pt: 'Raios finos: no máximo um espelhado fino no corte radial, nada parecido com os raios largos do carvalho. É o jeito mais rápido de separar do carvalho.',
          fr: 'Rayons médullaires fins : au plus une fine maillure sur quartier, rien de comparable aux larges mailles du chêne. C’est le moyen le plus rapide de le distinguer du chêne.',
        },
      },
      {
        key: 'sapwood',
        text: {
          en: 'Wide, creamy sapwood. Much commercial "white ash" is mostly sapwood, and the heartwood is light brown and not sharply defined.',
          pt: 'Alburno largo e creme. Grande parte do freixo comercial é quase só alburno, e o cerne é castanho-claro, pouco demarcado.',
          fr: 'Aubier large, crème. Le frêne commercial est souvent surtout de l’aubier, et le duramen est brun pâle, peu démarqué.',
        },
      },
      {
        key: 'smell',
        text: {
          en: 'Can have a faint, somewhat unpleasant smell when worked.',
          pt: 'Pode ter um cheiro leve e um pouco desagradável ao ser trabalhada.',
          fr: 'Peut dégager une légère odeur plutôt désagréable au travail.',
        },
      },
      {
        key: 'weight',
        text: {
          en: 'Hard, stiff and shock-resistant. It bends well with steam.',
          pt: 'Dura, rígida e resistente a impactos. Curva-se bem no vapor.',
          fr: 'Dur, rigide et résistant aux chocs. Il se cintre bien à la vapeur.',
        },
      },
    ],
    tips: [
      {
        en: 'Light-coloured and ring-porous, with a very clear ring pattern.',
        pt: 'Madeira clara, com porosidade em anel e desenho de anéis bem nítido.',
        fr: 'Bois pâle, feuillu hétérogène, au dessin de cernes très net.',
      },
      {
        en: 'It looks like oak on the flat-sawn face, but the quartersawn face shows no big rays.',
        pt: 'Parece carvalho na face tangencial, mas a face radial não mostra raios grandes.',
        fr: 'On dirait du chêne sur dosse, mais la face sur quartier ne montre pas de grandes mailles.',
      },
      {
        en: 'The traditional wood for hockey sticks, baseball bats and tool handles, now threatened by the emerald ash borer.',
        pt: 'Madeira tradicional de tacos de hóquei, bastões de beisebol e cabos de ferramentas, hoje ameaçada pela broca-esmeralda.',
        fr: 'Le bois traditionnel des bâtons de hockey, des bâtons de baseball et des manches d’outils, aujourd’hui menacé par l’agrile du frêne.',
      },
    ],
    uses: {
      en: 'Tool handles, sports equipment, steam-bent parts, chairs, furniture, flooring, cabinetry.',
      pt: 'Cabos de ferramentas, artigos esportivos, peças curvadas a vapor, cadeiras, móveis, pisos.',
      fr: 'Manches d’outils, articles de sport, pièces cintrées à la vapeur, chaises, meubles, planchers, armoires.',
    },
  },

  // ─────────────────────────────────────────────────────────── BUTTERNUT
  {
    id: 'butternut',
    latin: 'Juglans cinerea',
    names: { en: 'Butternut', pt: 'Nogueira-cinzenta', fr: 'Noyer cendré' },
    heartwood: '#B38D62',
    sapwood: '#E6D8B6',
    latewood: '#98744F',
    heartRatio: 0.88,
    sapHeartContrast: 0.6,
    ringWidthMm: 3.5,
    latewoodFraction: 0.5,
    transition: 'gradual',
    porosity: 'semi-ring',
    earlyPoreSize: 0.5,
    latePoreSize: 0.2,
    poreDensity: 0.3,
    poreContrast: 0.7,
    tyloses: true,
    rayVisibility: 0.15,
    rayHeightMm: 0.3,
    rayWidth: 0,
    rayColor: '#C9AC84',
    figureNotes: {
      en: 'Soft cathedral figure outlined by dark pore lines; walnut-like pattern in a pale tan colour.',
      pt: 'Catedrais suaves, desenhadas por linhas escuras de poros: desenho de nogueira em cor bege.',
      fr: 'Cathédrales douces soulignées par les traits foncés des pores : le dessin du noyer, en beige pâle.',
    },
    density: 435,
    hardnessJanka: 490,
    features: [
      {
        key: 'color',
        text: {
          en: 'Heartwood light to medium tan, sometimes with a reddish tint. Sapwood pale yellowish-white.',
          pt: 'Cerne bege claro a médio, às vezes avermelhado. Alburno branco-amarelado.',
          fr: 'Duramen beige pâle à moyen, parfois teinté de rouge. Aubier blanc jaunâtre.',
        },
      },
      {
        key: 'pores',
        text: {
          en: 'Semi-ring-porous: fairly large earlywood pores that shrink gradually across the ring. They show on the face as dark streaks.',
          pt: 'Porosidade semi-em-anel: poros bem grandes no lenho inicial que diminuem gradualmente ao longo do anel. Na face aparecem como riscos escuros.',
          fr: 'Bois à zone semi-poreuse : pores de bois de printemps assez gros, qui diminuent graduellement dans le cerne. Sur la face, ils forment des traits foncés.',
        },
      },
      {
        key: 'weight',
        text: {
          en: 'Very light and soft for a hardwood, easily dented with a fingernail. Excellent for carving.',
          pt: 'Muito leve e macia para uma folhosa, marca facilmente com a unha. Ótima para entalhe.',
          fr: 'Très léger et tendre pour un bois feuillu, il se marque à l’ongle. Excellent pour la sculpture.',
        },
      },
      {
        key: 'rays',
        text: {
          en: 'Rays fine, barely visible without a lens, so no fleck on quartersawn faces.',
          pt: 'Raios finos, pouco visíveis sem lupa, sem espelhado no corte radial.',
          fr: 'Rayons fins, à peine visibles sans loupe, donc pas de maillure sur quartier.',
        },
      },
      {
        key: 'smell',
        text: {
          en: 'Practically odourless, unlike black walnut.',
          pt: 'Praticamente sem cheiro, ao contrário da nogueira-negra.',
          fr: 'Presque inodore, contrairement au noyer noir.',
        },
      },
      {
        key: 'rings',
        text: {
          en: 'Growth rings are clearly visible. End grain from fluted trunks can show slightly polygonal rings.',
          pt: 'Anéis de crescimento bem visíveis. No topo, troncos acanalados podem mostrar anéis levemente poligonais.',
          fr: 'Cernes annuels bien visibles. Sur le bout, les troncs cannelés peuvent donner des cernes un peu polygonaux.',
        },
      },
    ],
    tips: [
      {
        en: 'A light, soft wood with clearly visible pores.',
        pt: 'Madeira leve e macia, com poros bem visíveis.',
        fr: 'Un bois léger et tendre aux pores bien visibles.',
      },
      {
        en: 'It has the grain pattern of a dark, prized furniture wood, but in a pale tan colour.',
        pt: 'Tem o desenho de uma madeira nobre escura, mas em cor bege-clara.',
        fr: 'Il a le dessin d’un bois noble foncé, mais dans une couleur beige pâle.',
      },
      {
        en: 'A pale cousin of walnut, endangered in Canada because of a canker.',
        pt: 'Parente clara da nogueira, ameaçada no Canadá por um cancro.',
        fr: 'Le cousin pâle du noyer, espèce en voie de disparition au Canada à cause d’un chancre.',
      },
    ],
    uses: {
      en: 'Carving, church and decorative woodwork, light furniture, panels, interior trim.',
      pt: 'Entalhe, trabalhos decorativos e sacros, móveis leves, painéis, acabamentos internos.',
      fr: 'Sculpture, ornementation (ex. décors d’église), meubles légers, panneaux, boiseries intérieures.',
    },
  },

  // ─────────────────────────────────────────────────────────── BLACK WALNUT
  {
    id: 'black_walnut',
    latin: 'Juglans nigra',
    names: { en: 'Black walnut', pt: 'Nogueira-negra', fr: 'Noyer noir' },
    heartwood: '#5C3F2C',
    sapwood: '#D9C7A1',
    latewood: '#4A3222',
    heartRatio: 0.75,
    sapHeartContrast: 0.95,
    ringWidthMm: 4.0,
    latewoodFraction: 0.45,
    transition: 'gradual',
    porosity: 'semi-ring',
    earlyPoreSize: 0.42,
    latePoreSize: 0.2,
    poreDensity: 0.3,
    poreContrast: 0.75,
    tyloses: true,
    rayVisibility: 0.15,
    rayHeightMm: 0.35,
    rayWidth: 0,
    rayColor: '#6B4B35',
    figureNotes: {
      en: 'Crotch (feather), curly and burl figures are prized. Straight-grained boards show soft cathedrals.',
      pt: 'Figuras de forquilha (pluma), ondulada e radica são muito valorizadas. Tábuas de grã direita mostram catedrais suaves.',
      fr: 'Ronce (plume), fil ondé et loupe très recherchés. Les planches de fil droit montrent des cathédrales douces.',
    },
    density: 610,
    hardnessJanka: 1010,
    features: [
      {
        key: 'heartwood',
        text: {
          en: 'Heartwood from pale to deep chocolate brown, sometimes with purplish or darker streaks.',
          pt: 'Cerne de castanho-claro a chocolate escuro, às vezes com veios arroxeados ou mais escuros.',
          fr: 'Duramen brun pâle à brun chocolat foncé, parfois veiné de violacé ou de plus foncé.',
        },
      },
      {
        key: 'sapwood',
        text: {
          en: 'Sapwood pale yellow-grey to almost white, sharply different from the heartwood. Lumber is often steamed to even out the colours.',
          pt: 'Alburno cinza-amarelado a quase branco, em contraste forte com o cerne. A madeira é muitas vezes vaporizada para uniformizar a cor.',
          fr: 'Aubier gris jaunâtre à presque blanc, en contraste marqué avec le duramen. Le bois est souvent étuvé pour uniformiser la couleur.',
        },
      },
      {
        key: 'pores',
        text: {
          en: 'Semi-ring-porous (sometimes almost diffuse): pores visible to the eye, getting gradually smaller across the ring.',
          pt: 'Porosidade semi-em-anel (às vezes quase difusa): poros visíveis a olho nu, que diminuem gradualmente ao longo do anel.',
          fr: 'Zone semi-poreuse (parfois presque diffuse ; les guides rangent le noyer parmi les feuillus homogènes) : pores visibles à l’œil nu, qui diminuent graduellement dans le cerne.',
        },
      },
      {
        key: 'rays',
        text: {
          en: 'Rays fine and not visible without a lens.',
          pt: 'Raios finos, invisíveis sem lupa.',
          fr: 'Rayons fins, invisibles sans loupe.',
        },
      },
      {
        key: 'smell',
        text: {
          en: 'Faint, mild, characteristic smell when worked.',
          pt: 'Cheiro suave e característico ao ser trabalhada.',
          fr: 'Odeur douce et caractéristique au travail.',
        },
      },
      {
        key: 'figure',
        text: {
          en: 'Boards cut at a fork (crotch) show a feather figure, and the grain reverses there.',
          pt: 'Tábuas tiradas de uma forquilha mostram figura de pluma, e ali a grã se inverte.',
          fr: 'Les planches tirées d’une fourche montrent une ronce en plume, et le fil s’y inverse.',
        },
      },
    ],
    tips: [
      {
        en: 'A dark wood with a strong contrast between heartwood and sapwood.',
        pt: 'Madeira escura, com contraste forte entre cerne e alburno.',
        fr: 'Un bois foncé, au contraste fort entre duramen et aubier.',
      },
      {
        en: 'Medium pores that shrink gradually, no visible rays, chocolate colour.',
        pt: 'Poros médios que diminuem gradualmente, raios invisíveis, cor de chocolate.',
        fr: 'Pores moyens qui diminuent graduellement, rayons invisibles, couleur chocolat.',
      },
      {
        en: 'North America’s premier dark furniture wood, from the tree whose round nuts stain your hands.',
        pt: 'A madeira escura de móveis mais nobre da América do Norte, de uma árvore cujas nozes redondas mancham as mãos.',
        fr: 'Le grand bois foncé du mobilier nord-américain, d’un arbre dont les noix rondes tachent les mains.',
      },
    ],
    uses: {
      en: 'Fine furniture, cabinetry, gunstocks, turning, veneer, decorative accents.',
      pt: 'Móveis finos, armários, coronhas, torneamento, lâminas, detalhes decorativos.',
      fr: 'Mobilier fin, ébénisterie, crosses de fusil, tournage, placage, accents décoratifs.',
    },
  },

  // ─────────────────────────────────────────────────────────── BLACK CHERRY
  {
    id: 'black_cherry',
    latin: 'Prunus serotina',
    names: { en: 'Black cherry', pt: 'Cerejeira-negra', fr: 'Cerisier (cerisier tardif)' },
    heartwood: '#B5704C',
    sapwood: '#E3C9A0',
    latewood: '#9C5C3C',
    heartRatio: 0.85,
    sapHeartContrast: 0.8,
    ringWidthMm: 3.0,
    latewoodFraction: 0.35,
    transition: 'gradual',
    porosity: 'semi-ring',
    earlyPoreSize: 0.15,
    latePoreSize: 0.11,
    poreDensity: 0.9,
    poreContrast: 0.45,
    tyloses: false,
    rayVisibility: 0.5,
    rayHeightMm: 0.5,
    rayWidth: 0,
    rayColor: '#D2A07A',
    gum: 0.55,
    gumColor: '#2a0e08',
    figureNotes: {
      en: 'Satiny chatoyance, occasional curl, dark gum flecks and streaks. Finer, fainter cathedrals than oak.',
      pt: 'Brilho acetinado (chatoyance), às vezes ondulado, pintas e riscos escuros de goma. Catedrais mais finas e discretas que no carvalho.',
      fr: 'Reflet satiné, parfois fil ondé, taches et traînées de gomme foncées. Cathédrales plus fines et discrètes que le chêne.',
    },
    density: 560,
    hardnessJanka: 950,
    features: [
      {
        key: 'heartwood',
        text: {
          en: 'Heartwood light pinkish-brown when freshly cut, darkening quickly in light to a rich reddish-brown (patina).',
          pt: 'Cerne castanho-rosado claro quando recém-cortado, escurecendo rapidamente com a luz até um castanho-avermelhado intenso (pátina).',
          fr: 'Duramen brun rosé pâle au sciage, qui fonce vite à la lumière vers un brun rougeâtre riche (patine).',
        },
      },
      {
        key: 'sapwood',
        text: {
          en: 'Narrow, pale yellowish sapwood, clearly distinct from the heartwood.',
          pt: 'Alburno estreito, amarelado claro, bem distinto do cerne.',
          fr: 'Aubier étroit, jaunâtre pâle, bien distinct du duramen.',
        },
      },
      {
        key: 'pores',
        text: {
          en: 'Semi-ring to diffuse-porous: small, numerous pores. A thin line of slightly larger pores often marks the start of each ring.',
          pt: 'Porosidade semi-em-anel a difusa: poros pequenos e numerosos. Uma linha fina de poros um pouco maiores costuma marcar o início de cada anel.',
          fr: 'Zone semi-poreuse à pores diffus (proche d’un feuillu homogène) : petits pores nombreux. Une fine ligne de pores un peu plus gros marque souvent le début de chaque cerne.',
        },
      },
      {
        key: 'figure',
        text: {
          en: 'Small dark gum pockets and pith flecks are typical.',
          pt: 'Pequenas bolsas de goma escuras e manchas medulares são típicas.',
          fr: 'Petites poches de gomme foncées et taches médullaires typiques.',
        },
      },
      {
        key: 'rays',
        text: {
          en: 'Rays medium-fine, visible on the end grain and as a small, subtle fleck on quartersawn faces.',
          pt: 'Raios médios a finos, visíveis no topo e como um espelhado pequeno e discreto no corte radial.',
          fr: 'Rayons moyens à fins, visibles sur le bout, et en petite maillure discrète sur quartier.',
        },
      },
      {
        key: 'smell',
        text: {
          en: 'Mild, slightly sweet smell when worked.',
          pt: 'Cheiro suave, levemente adocicado, ao ser trabalhada.',
          fr: 'Odeur douce, légèrement sucrée, au travail.',
        },
      },
    ],
    tips: [
      {
        en: 'A reddish-brown wood with a fine, smooth texture.',
        pt: 'Madeira castanho-avermelhada, de textura fina e lisa.',
        fr: 'Un bois brun rougeâtre à texture fine et lisse.',
      },
      {
        en: 'Look for tiny black gum flecks, and remember the colour deepens a lot with sunlight.',
        pt: 'Procure pequenas pintas negras de goma, e lembre que a cor escurece muito ao sol.',
        fr: 'Cherchez de petites taches noires de gomme, et sachez que la couleur fonce beaucoup au soleil.',
      },
      {
        en: 'The native fruit-tree wood of classic Shaker furniture.',
        pt: 'A madeira de árvore frutífera nativa usada nos móveis clássicos Shaker.',
        fr: 'Le bois d’arbre fruitier indigène des meubles Shaker classiques.',
      },
    ],
    uses: {
      en: 'Fine furniture, cabinetry, turning, carving, musical instruments, veneer.',
      pt: 'Móveis finos, armários, torneamento, entalhe, instrumentos musicais, lâminas.',
      fr: 'Mobilier fin, ébénisterie, tournage, sculpture, lutherie, placage.',
    },
  },

  // ─────────────────────────────────────────────────────────── YELLOW BIRCH
  {
    id: 'yellow_birch',
    latin: 'Betula alleghaniensis',
    names: { en: 'Yellow birch', pt: 'Bétula-amarela', fr: 'Merisier (bouleau jaune)' },
    heartwood: '#C4966E',
    sapwood: '#EBDDC3',
    latewood: '#AE7F57',
    heartRatio: 0.6,
    sapHeartContrast: 0.6,
    ringWidthMm: 2.5,
    latewoodFraction: 0.45,
    transition: 'gradual',
    porosity: 'diffuse',
    earlyPoreSize: 0.22,
    latePoreSize: 0.15,
    poreDensity: 0.5,
    poreContrast: 0.5,
    tyloses: false,
    rayVisibility: 0.15,
    rayHeightMm: 0.4,
    rayWidth: 0.12,
    rayColor: '#D3B28C',
    figureNotes: {
      en: 'Usually plain and uniform. Sometimes a wide, shallow curl, and flame figure on rotary-cut veneer.',
      pt: 'Geralmente lisa e uniforme. Às vezes com ondulado largo e raso, e figura flamejada em lâmina torneada.',
      fr: 'Habituellement uni et homogène. Parfois un fil ondé large et peu profond, et une figure flammée en placage déroulé.',
    },
    density: 690,
    hardnessJanka: 1260,
    features: [
      {
        key: 'color',
        text: {
          en: 'Heartwood light reddish-brown. Sapwood nearly white. The overall look is fairly dull and uniform.',
          pt: 'Cerne castanho-avermelhado claro, alburno quase branco, e aspecto geral bem uniforme e discreto.',
          fr: 'Duramen brun rougeâtre pâle, aubier presque blanc, et aspect général plutôt uni et discret.',
        },
      },
      {
        key: 'pores',
        text: {
          en: 'Diffuse-porous: open pores of about 0.1 mm, evenly scattered and just visible to the eye as pinholes on a clean end cut.',
          pt: 'Porosidade difusa: poros abertos de cerca de 0,1 mm, distribuídos por igual, quase visíveis a olho nu como furinhos num topo limpo.',
          fr: 'Feuillu homogène (pores diffus) : pores ouverts d’environ 0,1 mm, répartis également, à peine visibles à l’œil nu comme de petits trous sur un bout bien coupé.',
        },
      },
      {
        key: 'rays',
        text: {
          en: 'Rays fine and not showy: no noticeable fleck, which helps tell it apart from maple and beech.',
          pt: 'Raios finos e discretos, sem espelhado marcante, o que ajuda a distinguir do bordo e da faia.',
          fr: 'Rayons médullaires fins et discrets, sans maillure marquée, ce qui aide à le distinguer de l’érable et du hêtre.',
        },
      },
      {
        key: 'rings',
        text: {
          en: 'Growth rings faint. On the flat-sawn (tangential) face the lines between rings are paler and less sharp than in maple, and birch often shows darker zones.',
          pt: 'Anéis de crescimento discretos. Na face tangencial as linhas entre anéis são mais claras e menos nítidas que no bordo, e a bétula costuma ter zonas mais escuras.',
          fr: 'Cernes annuels peu visibles. En coupe tangentielle (sur dosse), les lignes entre les cernes sont plus pâles et moins nettes que chez l’érable, et le merisier montre souvent des zones plus foncées.',
        },
      },
      {
        key: 'weight',
        text: {
          en: 'Heavy, hard and strong, close to hard maple.',
          pt: 'Pesada, dura e resistente, próxima do bordo-duro.',
          fr: 'Lourd, dur et résistant, proche de l’érable à sucre.',
        },
      },
      {
        key: 'figure',
        text: {
          en: 'Name trap: in Québec "merisier" means yellow birch (Québec’s emblem tree since 1993), while in France "merisier" is wild cherry (Prunus avium). Do not confuse it with paper birch (bouleau blanc).',
          pt: 'Armadilha de nome: no Québec "merisier" é a bétula-amarela (árvore-símbolo do Québec desde 1993), e na França "merisier" é a cerejeira-brava (Prunus avium). Não confundir com a bétula-branca (bouleau blanc).',
          fr: 'Piège de nom : au Québec, « merisier » désigne le bouleau jaune (arbre emblème du Québec depuis 1993), alors qu’en France, le merisier est le cerisier sauvage (Prunus avium). À ne pas confondre avec le « bouleau » (bouleau blanc).',
        },
      },
    ],
    tips: [
      {
        en: 'A pale, fine-textured, heavy diffuse-porous wood.',
        pt: 'Madeira clara, de textura fina, pesada e de porosidade difusa.',
        fr: 'Un feuillu homogène pâle, lourd et à grain fin.',
      },
      {
        en: 'Pores barely visible, rays almost invisible, and a reddish-brown core against white sapwood.',
        pt: 'Poros quase visíveis, raios quase invisíveis, e miolo castanho-avermelhado contra alburno branco.',
        fr: 'Pores à peine visibles, rayons presque invisibles, et cœur brun rougeâtre contre un aubier blanc.',
      },
      {
        en: 'Québec’s emblem tree, although French woodworkers would give its local name to a cherry.',
        pt: 'A árvore-símbolo do Québec, embora na França seu nome local designe uma cerejeira.',
        fr: 'L’arbre emblème du Québec, même si en France son nom désigne un cerisier.',
      },
    ],
    uses: {
      en: 'Furniture, kitchen cabinets, flooring, doors, turning, plywood and veneer.',
      pt: 'Móveis, armários de cozinha, pisos, portas, torneamento, compensados e lâminas.',
      fr: 'Meubles, armoires de cuisine, planchers, portes, tournage, contreplaqué et placage.',
    },
  },

  // ─────────────────────────────────────────────────────────── HARD MAPLE
  {
    id: 'sugar_maple',
    latin: 'Acer saccharum',
    names: { en: 'Hard maple (sugar maple)', pt: 'Bordo-duro (bordo-açucareiro)', fr: 'Érable à sucre (érable dur)' },
    heartwood: '#B68C64',
    sapwood: '#EEE2CA',
    latewood: '#A98262',
    heartRatio: 0.4,
    sapHeartContrast: 0.65,
    ringWidthMm: 2.0,
    latewoodFraction: 0.15,
    transition: 'gradual',
    porosity: 'diffuse',
    earlyPoreSize: 0.16,
    latePoreSize: 0.04,
    poreDensity: 0.7,
    poreContrast: 0.4,
    tyloses: false,
    rayVisibility: 0.4,
    rayHeightMm: 1.0,
    rayWidth: 0.25,
    rayColor: '#C9A27C',
    figureNotes: {
      en: 'Bird’s-eye, curly (fiddleback) and quilted figures. Mineral streaks are common.',
      pt: 'Figuras olho-de-pássaro (birdseye), ondulada (fiddleback) e acolchoada (quilted). Manchas minerais são comuns.',
      fr: 'Érable piqué (œil d’oiseau), érable ondé (moiré) et figure matelassée. Taches minérales fréquentes.',
    },
    density: 705,
    hardnessJanka: 1450,
    features: [
      {
        key: 'sapwood',
        text: {
          en: 'The wood sold as "white maple" is the sapwood: nearly white to cream, sometimes with a golden or reddish hue.',
          pt: 'O bordo vendido como "branco" é o alburno: quase branco a creme, às vezes dourado ou avermelhado.',
          fr: 'L’érable vendu « blanc » est l’aubier : presque blanc à crème, parfois doré ou rosé.',
        },
      },
      {
        key: 'heartwood',
        text: {
          en: 'Heartwood a darker reddish-brown core, often irregular in shape.',
          pt: 'Cerne castanho-avermelhado mais escuro, geralmente de contorno irregular.',
          fr: 'Duramen : cœur brun rougeâtre plus foncé, souvent de contour irrégulier.',
        },
      },
      {
        key: 'pores',
        text: {
          en: 'Diffuse-porous: closed pores, very small and invisible to the naked eye, giving a very fine, even, lustrous texture.',
          pt: 'Porosidade difusa: poros fechados, muito pequenos e invisíveis a olho nu, com textura muito fina, uniforme e lustrosa.',
          fr: 'Feuillu homogène (pores diffus) : pores fermés, très petits et invisibles à l’œil nu, d’où un grain très fin, uniforme et lustré.',
        },
      },
      {
        key: 'rays',
        text: {
          en: 'Rays visible on the end grain as fine light lines (wider than the pores) and as small reddish-brown flecks on quartersawn faces.',
          pt: 'Raios visíveis no topo como linhas finas e claras (mais largos que os poros) e como pequenas pintas castanho-avermelhadas no corte radial.',
          fr: 'Rayons médullaires visibles sur le bout en fines lignes pâles (plus larges que les pores) et en petites mailles brun rougeâtre sur quartier.',
        },
      },
      {
        key: 'rings',
        text: {
          en: 'Growth rings are marked by a thin, darker line, sharper than in yellow birch, so the flat-sawn figure is subtle and the colour stays even.',
          pt: 'Anéis de crescimento marcados por uma linha fina e mais escura, mais nítida que na bétula-amarela, com figura tangencial discreta e cor uniforme.',
          fr: 'Cernes annuels délimités par une fine ligne plus sombre, plus nette que chez le merisier, d’où une figure discrète sur dosse et une couleur plus unie.',
        },
      },
      {
        key: 'weight',
        text: {
          en: 'The hardest of this group (Janka about 1450 lbf): heavy and dense, burns easily under a dull cutter.',
          pt: 'A mais dura deste grupo (Janka de cerca de 1450 lbf): pesada, densa, queima fácil com lâmina cega.',
          fr: 'Le plus dur de ce groupe (Janka d’environ 1450 lbf) : lourd, dense, il brûle facilement sous un outil émoussé.',
        },
      },
      {
        key: 'color',
        text: {
          en: 'Do not confuse it with soft maple: silver maple (Acer saccharinum, Québec "plaine blanche") is much softer, lighter and a little greyer.',
          pt: 'Não confundir com o bordo-mole: o bordo-prateado (Acer saccharinum, "plaine blanche" no Québec) é bem mais macio, mais leve e um pouco mais acinzentado.',
          fr: 'Ne pas confondre avec la plaine blanche (érable argenté, Acer saccharinum), beaucoup moins dure, moins lourde et un peu plus grise.',
        },
      },
    ],
    tips: [
      {
        en: 'A very pale, very fine-textured, heavy wood.',
        pt: 'Madeira muito clara, de textura muito fina e pesada.',
        fr: 'Un bois très pâle, très fin et lourd.',
      },
      {
        en: 'No pores visible at all, but tiny ray flecks appear on the quartersawn face.',
        pt: 'Nenhum poro visível, mas pequenas pintas de raios aparecem na face radial.',
        fr: 'Aucun pore visible, mais de petites mailles apparaissent sur la face sur quartier.',
      },
      {
        en: 'The wood of butcher blocks and bowling lanes, from the tree tapped every spring in Québec.',
        pt: 'A madeira dos tampos de açougueiro e pistas de boliche, da árvore sangrada toda primavera no Québec.',
        fr: 'Le bois des blocs de boucher et des allées de quilles, de l’arbre qu’on entaille chaque printemps au Québec.',
      },
    ],
    uses: {
      en: 'Butcher blocks, cutting boards, workbenches, flooring (sports floors), furniture, cabinets, musical instruments.',
      pt: 'Tampos de açougueiro, tábuas de corte, bancadas, pisos (quadras esportivas), móveis, instrumentos musicais.',
      fr: 'Blocs de boucher, planches à découper, établis, planchers (gymnases), meubles, armoires, lutherie.',
    },
  },

  // ─────────────────────────────────────────────────────────── POPLAR (TULIPIER / YELLOW POPLAR)
  // DEP 5352 guides: « peuplier américain (tulipier) » = Liriodendron tulipifera. The id stays 'poplar'.
  {
    id: 'poplar',
    latin: 'Liriodendron tulipifera',
    names: {
      en: 'Yellow poplar (tulipwood)',
      pt: 'Tulipeiro (álamo-amarelo)',
      fr: 'Peuplier (tulipier)',
    },
    heartwood: '#B8B389',
    sapwood: '#E9E0C6',
    latewood: '#D2CCA6', // the ring boundary is a thin PALE line (terminal parenchyma)
    heartRatio: 0.6,
    sapHeartContrast: 0.55,
    ringWidthMm: 5.0,
    latewoodFraction: 0.08,
    transition: 'gradual',
    porosity: 'diffuse',
    earlyPoreSize: 0.2,
    latePoreSize: 0.04,
    poreDensity: 0.9,
    poreContrast: 0.35,
    tyloses: false,
    rayVisibility: 0.4,
    rayHeightMm: 0.5,
    rayWidth: 0,
    rayColor: '#DAD4B2',
    figureNotes: {
      en: 'Plain, even texture. The heartwood is olive-green, sometimes streaked purple or grey (mineral stain, "rainbow poplar"), and turns brown in light. Surfaces can come out fuzzy.',
      pt: 'Textura lisa e uniforme. O cerne é verde-oliva, às vezes com veios roxos ou cinza (mancha mineral, "rainbow poplar"), e escurece para castanho com a luz. A superfície pode ficar felpuda.',
      fr: 'Grain uni et régulier. Le duramen est vert olive, parfois veiné de violet ou de gris (taches minérales), et brunit à la lumière. La surface peut rester pelucheuse.',
    },
    density: 455,
    hardnessJanka: 540,
    features: [
      {
        key: 'heartwood',
        text: {
          en: 'Heartwood cream to olive-green, often with grey, purple or even reddish streaks. It darkens to a tan-brown with light exposure.',
          pt: 'Cerne creme a verde-oliva, muitas vezes com veios cinza, roxos ou até avermelhados. Escurece para castanho-claro com a luz.',
          fr: 'Duramen crème à vert olive, souvent veiné de gris, de violet, voire de rougeâtre. Il brunit à la lumière.',
        },
      },
      {
        key: 'sapwood',
        text: {
          en: 'Sapwood creamy white to pale yellow, usually distinct from the greenish heartwood.',
          pt: 'Alburno branco-creme a amarelo-claro, geralmente distinto do cerne esverdeado.',
          fr: 'Aubier blanc crème à jaune pâle, généralement bien différencié du duramen verdâtre.',
        },
      },
      {
        key: 'pores',
        text: {
          en: 'Diffuse-porous: fine, numerous pores invisible to the naked eye. Rays are fine but visible on a clean end cut.',
          pt: 'Porosidade difusa: poros finos e numerosos, invisíveis a olho nu. Raios finos, mas visíveis num topo limpo.',
          fr: 'Feuillu homogène (pores diffus) : pores fins et nombreux, invisibles à l’œil nu. Rayons médullaires fins, mais visibles sur un bout bien coupé.',
        },
      },
      {
        key: 'rings',
        text: {
          en: 'Wide growth rings, each delimited by a thin pale line (terminal parenchyma) rather than by a dark latewood band.',
          pt: 'Anéis de crescimento largos, cada um delimitado por uma linha fina e clara (parênquima marginal), e não por uma faixa escura de lenho tardio.',
          fr: 'Cernes annuels très larges, chacun délimité par une fine ligne pâle (parenchyme terminal) plutôt que par une bande foncée de bois d’été.',
        },
      },
      {
        key: 'weight',
        text: {
          en: 'Light and soft (about 455 kg/m³, Janka about 540 lbf), one of the "soft" hardwoods. The surface tends to be fuzzy, and sanding needs care.',
          pt: 'Leve e macia (cerca de 455 kg/m³, Janka de cerca de 540 lbf), uma folhosa "mole". A superfície tende a ficar felpuda, e o lixamento exige cuidado.',
          fr: 'Léger et tendre (environ 455 kg/m³, Janka d’environ 540 lbf) : un feuillu « bois mou ». Le grain est souvent pelucheux et le ponçage est délicat.',
        },
      },
      {
        key: 'smell',
        text: {
          en: 'Little odour when dry. Freshly cut or damp wood can smell unpleasant.',
          pt: 'Pouco cheiro quando seca. Recém-cortada ou úmida, pode ter cheiro desagradável.',
          fr: 'Peu d’odeur une fois sec. Fraîchement coupé ou humide, il peut dégager une odeur désagréable (les guides parlent d’une odeur de pourriture).',
        },
      },
      {
        key: 'figure',
        text: {
          en: 'Name trap: in Québec forests "peuplier" also means trembling aspen (peuplier faux-tremble, Populus tremuloides), a true poplar. In the shop and in the DEP guides, "peuplier" (peuplier américain) is the tulip tree.',
          pt: 'Armadilha de nome: nas florestas do Québec "peuplier" também designa o álamo-tremedor (Populus tremuloides), um álamo verdadeiro. Na marcenaria e nos guias do DEP, "peuplier" (peuplier américain) é o tulipeiro.',
          fr: 'Piège de nom : en forêt québécoise, « peuplier » désigne aussi le peuplier faux-tremble (Populus tremuloides), un vrai peuplier. En atelier et dans les guides du DEP, le « peuplier » (peuplier américain) est le tulipier.',
        },
      },
    ],
    tips: [
      {
        en: 'A pale, plain, soft wood with a hint of colour in the core.',
        pt: 'Madeira clara, lisa e macia, com um toque de cor no miolo.',
        fr: 'Un bois pâle, uni et tendre, avec une touche de couleur au cœur.',
      },
      {
        en: 'Olive-green heartwood, sometimes with purple streaks, and a thin pale line at each ring boundary.',
        pt: 'Cerne verde-oliva, às vezes com veios roxos, e uma linha fina e clara no limite de cada anel.',
        fr: 'Duramen vert olive, parfois veiné de violet, et une fine ligne pâle à la limite de chaque cerne.',
      },
      {
        en: 'The cheap, paint-grade workhorse of North-American shops, from a tree with tulip-shaped flowers.',
        pt: 'A madeira barata "para pintar" das marcenarias norte-americanas, de uma árvore com flores em forma de tulipa.',
        fr: 'Le bois économique « à peindre » des ateliers nord-américains, d’un arbre aux fleurs en forme de tulipe.',
      },
    ],
    uses: {
      en: 'Paint-grade furniture and cabinets, drawer sides, mouldings and trim, carcases, toys, carving, plywood cores.',
      pt: 'Móveis e armários para pintar, laterais de gavetas, molduras e guarnições, estruturas internas, brinquedos, entalhe, miolo de compensado.',
      fr: 'Meubles et armoires à peindre, côtés de tiroirs, moulures, caissons, jouets, sculpture, âmes de contreplaqué.',
    },
  },

  // ─────────────────────────────────────────────────────────── AMERICAN BEECH
  {
    id: 'american_beech',
    latin: 'Fagus grandifolia',
    names: { en: 'American beech', pt: 'Faia-americana', fr: 'Hêtre à grandes feuilles' },
    heartwood: '#C99C78',
    sapwood: '#E8D3B4',
    latewood: '#B88A66',
    heartRatio: 0.5,
    sapHeartContrast: 0.3,
    ringWidthMm: 2.5,
    latewoodFraction: 0.2,
    transition: 'gradual',
    porosity: 'diffuse',
    earlyPoreSize: 0.15,
    latePoreSize: 0.04,
    poreDensity: 0.9,
    poreContrast: 0.4,
    tyloses: false,
    rayVisibility: 0.85,
    rayHeightMm: 2.0,
    rayWidth: 0.22,
    rayColor: '#B5835C',
    figureNotes: {
      en: 'Many small dark ray flecks, a few millimetres tall, on every face. Silvery fleck on quartersawn faces.',
      pt: 'Muitas pintas escuras e pequenas de raios (alguns milímetros) em todas as faces. Espelhado prateado no corte radial.',
      fr: 'Nombreuses petites mailles foncées de quelques millimètres sur toutes les faces. Maillure argentée sur quartier.',
    },
    density: 720,
    hardnessJanka: 1300,
    features: [
      {
        key: 'rays',
        text: {
          en: 'Key feature: broad rays show as small dark flecks, roughly 1 to 3 mm tall, even on the flat-sawn face, and as wider flecks on the quartersawn face.',
          pt: 'Característica-chave: raios largos que aparecem como pintas escuras pequenas (cerca de 1 a 3 mm) até na face tangencial, e mais largas no corte radial.',
          fr: 'Trait clé : de larges rayons médullaires forment de petites mailles foncées (environ 1 à 3 mm) même sur dosse, et plus larges sur quartier.',
        },
      },
      {
        key: 'color',
        text: {
          en: 'Pale cream with a pink or light brown hue. Older trees may have a darker reddish-brown "red heart".',
          pt: 'Creme claro com tom rosado ou castanho-claro. Árvores velhas podem ter um cerne avermelhado mais escuro ("cerne vermelho").',
          fr: 'Crème pâle teinté de rose ou de brun pâle. Les vieux arbres peuvent avoir un cœur rouge (faux cœur) plus foncé.',
        },
      },
      {
        key: 'pores',
        text: {
          en: 'Diffuse-porous: pores small and invisible to the eye, but the latewood band is denser, so the rings are visible.',
          pt: 'Porosidade difusa: poros pequenos e invisíveis, mas a faixa de lenho tardio é mais densa, então os anéis aparecem.',
          fr: 'Feuillu homogène (pores diffus) : pores fermés, petits et invisibles, mais la bande de bois d’été est plus dense, donc les cernes restent visibles.',
        },
      },
      {
        key: 'weight',
        text: {
          en: 'Heavy and hard (about 720 kg/m³). Shrinks and moves a lot with humidity changes.',
          pt: 'Pesada e dura (cerca de 720 kg/m³). Contrai muito e é instável com variações de umidade.',
          fr: 'Lourd et dur (environ 720 kg/m³). Retrait élevé : il « travaille » beaucoup avec l’humidité.',
        },
      },
      {
        key: 'smell',
        text: {
          en: 'No characteristic odour, and it is also tasteless, which is why it is used for kitchen utensils.',
          pt: 'Sem cheiro característico, e também sem sabor, por isso é usada em utensílios de cozinha.',
          fr: 'Aucune odeur caractéristique, et aucun goût non plus, d’où son usage pour les ustensiles de cuisine.',
        },
      },
    ],
    tips: [
      {
        en: 'A pale, pinkish, heavy wood with a fine texture.',
        pt: 'Madeira clara, rosada, pesada e de textura fina.',
        fr: 'Un bois pâle, rosé, lourd et à grain fin.',
      },
      {
        en: 'No visible pores, but look closely: tiny dark dashes are scattered over every face.',
        pt: 'Sem poros visíveis, mas olhe de perto: pequenos traços escuros espalhados por todas as faces.',
        fr: 'Aucun pore visible, mais regardez bien : de petits tirets foncés parsèment toutes les faces.',
      },
      {
        en: 'The classic wood for wooden spoons, bentwood chairs and the planes and mallets in a woodworker’s kit.',
        pt: 'A madeira clássica das colheres de pau, das cadeiras de madeira curvada e dos rabotes e macetes do marceneiro.',
        fr: 'Le bois classique des cuillères de bois, des chaises en bois courbé, et des rabots et maillets de l’ébéniste.',
      },
    ],
    uses: {
      en: 'Kitchen utensils, steam-bent chairs, tool bodies (planes, mallets), flooring, turned parts, workbenches, firewood.',
      pt: 'Utensílios de cozinha, cadeiras curvadas a vapor, corpos de ferramentas (plainas, macetes), pisos, torneados, bancadas.',
      fr: 'Ustensiles de cuisine, chaises cintrées à la vapeur, fûts d’outils (rabots, maillets), planchers, pièces tournées, établis.',
    },
  },

  // ─────────────────────────────────────────────────────────── BASSWOOD
  {
    id: 'basswood',
    latin: 'Tilia americana',
    names: { en: 'Basswood', pt: 'Tília-americana', fr: 'Tilleul d’Amérique (bois blanc)' },
    heartwood: '#E1D1B0',
    sapwood: '#EFE6D1',
    latewood: '#DCCBA8',
    heartRatio: 0.5,
    sapHeartContrast: 0.1,
    ringWidthMm: 3.5,
    latewoodFraction: 0.15,
    transition: 'gradual',
    porosity: 'diffuse',
    earlyPoreSize: 0.19,
    latePoreSize: 0.05,
    poreDensity: 0.9,
    poreContrast: 0.35,
    tyloses: false,
    rayVisibility: 0.25,
    rayHeightMm: 1.0,
    rayWidth: 0,
    rayColor: '#E7DABD',
    figureNotes: {
      en: 'Plain and uniform. Faint rings, and a slight silky fleck on quartersawn faces.',
      pt: 'Lisa e uniforme. Anéis tênues e leve espelhado sedoso no corte radial.',
      fr: 'Uni et homogène. Cernes estompés et légère maillure soyeuse sur quartier.',
    },
    density: 415,
    hardnessJanka: 410,
    features: [
      {
        key: 'color',
        text: {
          en: 'Creamy white to pale brown. Sapwood is wide and heartwood is not clearly defined.',
          pt: 'Branco-creme a castanho-claro. Alburno largo e cerne pouco definido.',
          fr: 'Blanc crème à brun pâle. Aubier large et duramen peu défini.',
        },
      },
      {
        key: 'pores',
        text: {
          en: 'Diffuse-porous with numerous small pores, invisible to the eye. The texture is very fine and even.',
          pt: 'Porosidade difusa com poros pequenos e numerosos, invisíveis a olho nu. Textura muito fina e uniforme.',
          fr: 'Feuillu homogène (pores diffus) : petits pores nombreux et invisibles à l’œil nu. Grain très fin et uniforme.',
        },
      },
      {
        key: 'rays',
        text: {
          en: 'Rays fine but just visible on the end grain and as a faint silky fleck on quartersawn faces.',
          pt: 'Raios finos, mas quase visíveis no topo e como um leve espelhado sedoso no corte radial.',
          fr: 'Rayons médullaires fins, à peine visibles sur le bout et en légère maillure soyeuse sur quartier.',
        },
      },
      {
        key: 'weight',
        text: {
          en: 'Very light and soft (about 415 kg/m³, Janka about 410 lbf), a hardwood classed with the "soft" hardwoods, yet it cuts crisply: the carver’s favourite. Often confused with white pine, which has resin and a pine smell.',
          pt: 'Muito leve e macia (cerca de 415 kg/m³, Janka de cerca de 410 lbf), uma folhosa "mole", mas corta limpo: a preferida dos entalhadores. Confunde-se com o pinho-branco, que tem resina e cheiro de pinho.',
          fr: 'Très léger et tendre (environ 415 kg/m³, Janka d’environ 410 lbf) : un feuillu « bois mou », qui se coupe pourtant net. Le favori des sculpteurs. On le confond avec le pin blanc, qui a de la résine et une odeur de pin.',
        },
      },
      {
        key: 'smell',
        text: {
          en: 'No characteristic odour or taste.',
          pt: 'Sem cheiro nem sabor característicos.',
          fr: 'Aucune odeur ni aucun goût caractéristiques.',
        },
      },
      {
        key: 'rings',
        text: {
          en: 'Growth rings faint, so flat-sawn faces show only a ghost of a cathedral.',
          pt: 'Anéis de crescimento tênues, e a face tangencial mostra só um vestígio de catedral.',
          fr: 'Cernes annuels estompés : sur dosse, on devine à peine les cathédrales.',
        },
      },
    ],
    tips: [
      {
        en: 'Pale, featureless and very light.',
        pt: 'Clara, sem desenho e muito leve.',
        fr: 'Pâle, sans dessin et très léger.',
      },
      {
        en: 'Softer than most hardwoods, but a sharp knife leaves a crisp, clean cut with no fuzz.',
        pt: 'Mais macia que a maioria das folhosas, mas uma faca afiada deixa um corte limpo, sem felpas.',
        fr: 'Plus tendre que la plupart des feuillus, mais un couteau affûté laisse une coupe nette, sans peluches.',
      },
      {
        en: 'The carvers’ wood, called "bois blanc" in old Québec usage, from a tree with heart-shaped leaves.',
        pt: 'A madeira dos entalhadores, de uma árvore de folhas em forma de coração.',
        fr: 'Le bois des sculpteurs, appelé « bois blanc » au Québec, d’un arbre aux feuilles en forme de cœur.',
      },
    ],
    uses: {
      en: 'Carving, decoy and model making, patterns, drawer parts, blinds, lutherie (guitar bodies), beehive frames.',
      pt: 'Entalhe, modelismo e iscas (chamarizes), gabaritos, gavetas, persianas, luteria (corpos de guitarra), quadros de colmeia.',
      fr: 'Sculpture, appelants et modèles réduits, gabarits, tiroirs, stores, lutherie (corps de guitare), cadres de ruche.',
    },
  },

  // ─────────────────────────────────────────────────────────── WHITE PINE (softwood)
  // Softwood (résineux): no vessels. The Porosity union has no "nonporous" value, so 'diffuse' is used
  // as the closest shader mode. The "pores" drawn are the resin canals (tiny sparse dots).
  {
    id: 'white_pine',
    latin: 'Pinus strobus',
    names: { en: 'Eastern white pine', pt: 'Pinho-branco (pinheiro-branco)', fr: 'Pin blanc' },
    heartwood: '#D8B88A',
    sapwood: '#EDE1C2',
    latewood: '#CCA877',
    heartRatio: 0.8,
    sapHeartContrast: 0.4,
    ringWidthMm: 4.0,
    latewoodFraction: 0.25,
    transition: 'gradual',
    porosity: 'diffuse',
    earlyPoreSize: 0,
    latePoreSize: 0,
    poreDensity: 0,
    poreContrast: 0.35,
    tyloses: false,
    rayVisibility: 0.05,
    rayHeightMm: 0.3,
    rayWidth: 0.05,
    rayColor: '#E6D6B4',
    gum: 0.3,
    gumColor: '#b8742a',
    figureNotes: {
      en: 'Soft, low-contrast growth rings; fine brown resin-canal streaks along the grain; round knots (hard, often with resin pockets).',
      pt: 'Anéis suaves e de pouco contraste; riscos finos e castanhos de canais de resina ao longo da grã; nós redondos (duros, muitas vezes com bolsas de resina).',
      fr: 'Cernes doux, peu contrastés ; fins traits bruns de canaux résinifères dans le sens du fil ; nœuds ronds (durs, souvent avec poches de résine).',
    },
    density: 400,
    hardnessJanka: 380,
    features: [
      {
        key: 'pores',
        text: {
          en: 'A softwood: no pores at all. The only "holes" on the end grain are scattered resin canals, tiny dots that show as fine brown lines on the face.',
          pt: 'Uma conífera: nenhum poro. Os únicos "furos" no topo são canais de resina esparsos, pontinhos que aparecem como linhas finas e castanhas na face.',
          fr: 'Un résineux : aucun pore. Les seuls « trous » sur le bout sont des canaux résinifères épars, petits points qui forment de fines lignes brunes sur la face.',
        },
      },
      {
        key: 'rings',
        text: {
          en: 'Gradual change from pale earlywood to slightly darker latewood, with low contrast, much softer than in red pine, spruce or fir.',
          pt: 'Transição gradual do lenho inicial claro para o lenho tardio um pouco mais escuro, com pouco contraste, bem mais suave que em outros pinheiros ou abetos.',
          fr: 'Passage graduel du bois de printemps pâle au bois d’été un peu plus foncé, avec peu de contraste, bien plus doux que chez le pin rouge, l’épinette ou le sapin.',
        },
      },
      {
        key: 'sapwood',
        text: {
          en: 'Sapwood fairly wide, pale yellowish white, and distinct.',
          pt: 'Alburno bem largo, branco-amarelado claro e distinto.',
          fr: 'Aubier distinct, blanc jaunâtre clair, assez large.',
        },
      },
      {
        key: 'heartwood',
        text: {
          en: 'Heartwood light tan to light brown, taking on a warm reddish-orange tone with age.',
          pt: 'Cerne bege a castanho-claro, que ganha um tom alaranjado quente com o tempo.',
          fr: 'Duramen beige à brun pâle, qui prend avec le temps un ton chaud orangé.',
        },
      },
      {
        key: 'weight',
        text: {
          en: 'Light and soft (about 400 kg/m³, Janka about 380 lbf). Easy to work, but it splits when nailed.',
          pt: 'Leve e macio (cerca de 400 kg/m³, Janka de cerca de 380 lbf). Fácil de trabalhar, mas racha ao pregar.',
          fr: 'Léger et tendre (environ 400 kg/m³, Janka d’environ 380 lbf). Facile à travailler, mais il se fend au clouage.',
        },
      },
      {
        key: 'smell',
        text: {
          en: 'Faint resinous (pine) smell when worked. Only lightly resinous, but knots can bleed resin.',
          pt: 'Leve cheiro resinoso (de pinho) ao trabalhar. Pouco resinoso, mas os nós podem exsudar resina.',
          fr: 'Légère odeur résineuse (de pin) au travail. Peu résineux, mais les nœuds peuvent suinter.',
        },
      },
      {
        key: 'figure',
        text: {
          en: 'Often confused with basswood. Pine has resin canals, visible ring contrast, knots and a pine smell; basswood has none of these.',
          pt: 'Muitas vezes confundido com a tília. O pinho tem canais de resina, contraste nos anéis, nós e cheiro de pinho; a tília não tem nada disso.',
          fr: 'Souvent confondu avec le tilleul. Le pin a des canaux résinifères, des cernes contrastés, des nœuds et une odeur de pin ; le tilleul n’a rien de tout cela.',
        },
      },
    ],
    tips: [
      {
        en: 'Light, soft and pale, with no pores at all on the end grain.',
        pt: 'Leve, macio e claro, sem nenhum poro no topo.',
        fr: 'Léger, tendre et pâle, sans aucun pore sur le bout.',
      },
      {
        en: 'A softwood with gentle rings and tiny resin dots. Smell it.',
        pt: 'Uma conífera com anéis suaves e pontinhos de resina. Sinta o cheiro.',
        fr: 'Un résineux aux cernes doux et aux petits points de résine. Sentez-le.',
      },
      {
        en: 'The softwood most used in furniture, with five needles per bundle.',
        pt: 'A conífera mais usada em móveis, com cinco agulhas por feixe.',
        fr: 'Le résineux le plus utilisé en meuble, aux aiguilles groupées par cinq.',
      },
    ],
    uses: {
      en: 'Country and Shaker-style furniture, carcases and drawer parts, mouldings, doors and windows, carving, patternmaking.',
      pt: 'Móveis rústicos e estilo Shaker, estruturas e gavetas, molduras, portas e janelas, entalhe, modelagem de fundição.',
      fr: 'Meubles de style canadien ou Shaker, caissons et tiroirs, moulures, portes et fenêtres, sculpture, modelage.',
    },
  },

  // ─────────────────────────────────────────────────────────── SAPELE
  {
    id: 'sapele',
    latin: 'Entandrophragma cylindricum',
    names: { en: 'Sapele', pt: 'Sapele (sapeli)', fr: 'Acajou sapelli (acajou d’Afrique)' },
    heartwood: '#8E4B33',
    sapwood: '#E2CDA8',
    latewood: '#7E412B',
    heartRatio: 0.9,
    sapHeartContrast: 0.85,
    ringWidthMm: 5.0,
    latewoodFraction: 0.1,
    transition: 'gradual',
    porosity: 'diffuse',
    earlyPoreSize: 0.35,
    latePoreSize: 0.33,
    poreDensity: 0.3,
    poreContrast: 0.5,
    tyloses: false,
    rayVisibility: 0.35,
    rayHeightMm: 0.35,
    rayWidth: 0,
    rayColor: '#A55F44',
    figureNotes: {
      en: 'Interlocked grain gives a regular ribbon stripe on quartersawn faces: light and dark bands that swap as the board is tilted. Short ray fleck; crotch, quilted and pommele figures in veneer.',
      pt: 'A grã entrecruzada dá listras regulares (ribbon) no corte radial: faixas claras e escuras que se invertem ao inclinar a tábua. Espelhado curto; figuras de forquilha, acolchoada e pommele em lâminas.',
      fr: 'Le contrefil donne un rubanage régulier sur quartier : bandes claires et foncées qui s’inversent quand on incline la planche. Maillure courte ; belles ronces et figures pommelées en tranchage.',
    },
    density: 665,
    hardnessJanka: 1360,
    features: [
      {
        key: 'heartwood',
        text: {
          en: 'Heartwood pinkish-brown to deep reddish-brown with a satin lustre. It darkens with age.',
          pt: 'Cerne castanho-rosado a castanho-avermelhado escuro, com brilho acetinado. Escurece com o tempo.',
          fr: 'Duramen brun rosé à brun rouge foncé, à reflet satiné. Il fonce avec le temps.',
        },
      },
      {
        key: 'figure',
        text: {
          en: 'Interlocked grain: the fibres spiral in alternating directions in successive layers. On quartersawn faces this gives the ribbon stripe, and alternate stripes tear out in opposite planing directions.',
          pt: 'Grã entrecruzada: as fibras se inclinam em sentidos alternados em camadas sucessivas. No corte radial isso dá as listras (ribbon), e listras alternadas arrancam fibras em sentidos opostos ao aplainar.',
          fr: 'Contrefil : les fibres s’inclinent en sens alternés d’une couche à l’autre. Sur quartier, cela donne le rubanage, et les rubans voisins s’arrachent au rabotage dans des sens opposés.',
        },
      },
      {
        key: 'pores',
        text: {
          en: 'Diffuse-porous: medium, fairly few pores, visible to the naked eye on a clean end cut. Growth rings are often indistinct.',
          pt: 'Porosidade difusa: poros médios, relativamente poucos, visíveis a olho nu num topo limpo. Os anéis muitas vezes são indistintos.',
          fr: 'Feuillu homogène (pores diffus) : pores moyens, assez peu nombreux, visibles à l’œil nu sur un bout bien coupé. Cernes souvent peu distincts.',
        },
      },
      {
        key: 'rays',
        text: {
          en: 'Rays fine, giving a short ray fleck on quartersawn faces.',
          pt: 'Raios finos, com espelhado curto no corte radial.',
          fr: 'Rayons médullaires fins : maillure courte sur quartier.',
        },
      },
      {
        key: 'sapwood',
        text: {
          en: 'Sapwood pale yellowish white, clearly distinct (and usually removed).',
          pt: 'Alburno branco-amarelado claro, bem distinto (e geralmente descartado).',
          fr: 'Aubier plus blanc, jaunâtre pâle, bien distinct (et généralement éliminé).',
        },
      },
      {
        key: 'smell',
        text: {
          en: 'Distinct cedar-like scent when worked.',
          pt: 'Cheiro nítido, parecido com o de cedro, ao ser trabalhada.',
          fr: 'Odeur nette rappelant le cèdre au travail.',
        },
      },
      {
        key: 'weight',
        text: {
          en: 'Medium weight, with a density usually given between about 590 and 665 kg/m³. Fairly stable once dry (it moves little).',
          pt: 'Peso médio: densidade citada entre cerca de 590 e 665 kg/m³. Bem estável depois de seca.',
          fr: 'Mi-lourd : densité donnée entre environ 590 et 665 kg/m³. Peu nerveux une fois sec.',
        },
      },
    ],
    tips: [
      {
        en: 'A reddish-brown imported wood with a satin sheen.',
        pt: 'Madeira importada castanho-avermelhada, com brilho acetinado.',
        fr: 'Un bois exotique brun rougeâtre au reflet satiné.',
      },
      {
        en: 'On the quartersawn face, regular light and dark stripes that flip as you tilt the board.',
        pt: 'No corte radial, listras claras e escuras regulares que se invertem quando se inclina a tábua.',
        fr: 'Sur quartier, des rubans clairs et foncés réguliers qui s’inversent quand on incline la planche.',
      },
      {
        en: 'The African "mahogany" with a cedar smell and ribbon stripe, often confused with walnut in the shop.',
        pt: 'O "mogno" africano com cheiro de cedro e listras, às vezes confundido com a nogueira na oficina.',
        fr: 'L’« acajou » d’Afrique à odeur de cèdre et au rubanage, qu’on confond parfois avec le noyer en atelier.',
      },
    ],
    uses: {
      en: 'Fine furniture and cabinetry, veneer (ribbon-stripe and figured), doors and windows, guitar backs and sides, flooring, boat interiors.',
      pt: 'Móveis finos e armários, lâminas (listradas e figuradas), portas e janelas, fundos e laterais de violão, pisos, interiores de barcos.',
      fr: 'Mobilier fin et ébénisterie, placage (rubané et figuré), portes et fenêtres, fonds et éclisses de guitare, planchers, aménagement de bateaux.',
    },
  },
]

// Sources:
//  The Wood Database species pages (density, Janka, end-grain descriptions):
//    https://www.wood-database.com/red-oak/ , /white-oak/ , /white-ash/ , /butternut/ , /black-walnut/ ,
//    /black-cherry/ , /yellow-birch/ , /hard-maple/ , /quaking-aspen/ , /american-beech/ , /basswood/ , /poplar/
//  USDA FPL Wood Handbook (GTR-190). R. B. Hoadley, "Identifying Wood" (Taunton).
//  Québec names: Espace pour la vie / AFSQ (tilleul d'Amérique "bois blanc"); Langevin Forest, Boisverco
//    (érable piqué / ondé); yellow birch = Québec emblem tree (1993).
