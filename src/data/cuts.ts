// Sawn-cut types for the "types of sawn cuts" module.
//
// ANGLE SCHEME (used for every CutDef below)
//   ringAngle = angle, seen on the end grain (bout), between the tangent to a growth ring and the
//   board's wide face (face): 0 deg means rings parallel to the face, 90 deg means perpendicular.
//   Measure it at mid-width, mid-thickness, which is what a grader looks at.
//     flat / plain-sawn  (sur dosse, tangentiel)     0-30 deg
//     rift-sawn          (faux quartier)            30-60 deg
//     quartersawn        (sur quartier, radial)     60-90 deg
//   This is the North-American hardwood trade convention (AWI / NHLA usage, The Wood Database,
//   Fine Homebuilding).
//   The DEP 5352 guides (CEMEQ, C4 p. 9-10) give no angle ranges: they name « sciage sur dosse »
//   (figure « sciage en plot ») and « sciage sur quartier » (4 methods), and label the 45 deg board
//   « faux quartier ». FR names below follow the book; the numeric scheme above is kept for scoring.
//   Other schemes the game should know about (for explanations, not scoring):
//   - USDA Wood Handbook two-class scheme: flat-grained < 45 deg, edge-grained (quartersawn) >= 45 deg.
//     Same glossary: "bastard sawn" = rings at 30-60 deg, i.e. the same range as "rift".
//   - French trade definitions (topological rather than angular):
//       sur dosse       = the same ring meets the same face twice (you see a cathedral / "flamme")
//       faux quartier   = rings cross the face at < 45 deg over part of the width, but no ring meets
//                         the face twice
//       sur quartier    = all ring traces roughly perpendicular to the faces (> 45 deg)
//     So French "sur quartier" includes much of what US graders call "rift", and "faux quartier"
//     straddles US flat/rift. In Québec shops, "faux quartier" is used as the translation of "rift"
//     (e.g. Langevin Forest), which is what the fr names below use.
//
// PT (Brazil): desdobro = log breakdown. Corte tangencial / radial are the standard terms.
//   "Semirradial" is used here for rift (descriptive, not a formal standard term).
//   Costaneira = outer slab.

import type { L10n } from './species'

export interface CutDef {
  id: string
  names: L10n
  ringAngleMin: number
  ringAngleMax: number
  pithIncluded?: boolean
  description: L10n
  faceLook: L10n
  tips: L10n[]
}

export const CUT_ANGLE_THRESHOLDS = { flatMax: 30, riftMax: 60 } as const

export const CUTS: CutDef[] = [
  {
    id: 'flat',
    names: {
      en: 'Flat-sawn (plain-sawn)',
      pt: 'Corte tangencial (tábua tangencial)',
      fr: 'Sur dosse (débit tangentiel)',
    },
    ringAngleMin: 0,
    ringAngleMax: 30,
    description: {
      en: 'The face is roughly tangent to the growth rings. This is the cheapest cut and gives the widest boards. Tangential shrinkage is about twice radial shrinkage, so a flat-sawn board changes the most in width with humidity and tends to cup: the bark-side face turns concave as it dries.',
      pt: 'A face é aproximadamente tangente aos anéis de crescimento. É o corte mais barato e dá as tábuas mais largas. A contração tangencial é cerca do dobro da radial, então a tábua tangencial é a que mais varia na largura com a umidade e tende a encanoar: a face do lado da casca fica côncava ao secar.',
      fr: 'Obtenu par le sciage sur dosse : la face est à peu près tangente aux cernes annuels. C’est le débit le plus économique et il donne les planches les plus larges. Le retrait tangentiel étant environ le double du retrait radial, la planche sur dosse varie le plus en largeur avec l’humidité et tend à tuiler : la face côté écorce devient concave au séchage.',
    },
    faceLook: {
      en: 'Cathedral arches (flames): nested V or U shapes where one growth ring meets the face twice. The edges (chants) show straight, quartersawn-like lines.',
      pt: 'Catedrais (chamas): arcos em V ou U encaixados, onde o mesmo anel corta a face duas vezes. As bordas mostram linhas retas, como num corte radial.',
      fr: 'Cathédrales (flammes) : arcs en V ou en U emboîtés, là où un même cerne recoupe deux fois la face. Les chants montrent des lignes droites, comme sur quartier.',
    },
    tips: [
      {
        en: 'Look at the end: the rings run more or less along the width.',
        pt: 'Olhe o topo: os anéis correm mais ou menos ao longo da largura.',
        fr: 'Regardez le bout : les cernes suivent à peu près la largeur.',
      },
      {
        en: 'On the end grain the rings lie at less than about 30 deg to the face, like a smile or a frown.',
        pt: 'No topo os anéis ficam a menos de cerca de 30 graus da face, como um sorriso ou uma careta.',
        fr: 'Sur le bout, les cernes font moins d’environ 30 degrés avec la face, comme un sourire ou une moue.',
      },
      {
        en: 'The face shows cathedral arches.',
        pt: 'A face mostra catedrais.',
        fr: 'La face montre des cathédrales.',
      },
    ],
  },
  {
    id: 'rift',
    names: {
      en: 'Rift-sawn',
      pt: 'Corte semirradial (rift)',
      fr: 'Faux quartier',
    },
    ringAngleMin: 30,
    ringAngleMax: 60,
    description: {
      en: 'Rings cross the end at a diagonal, ideally about 45 deg. It is very stable, and the face and both edges look almost the same, which makes it ideal for table legs. It wastes more of the log.',
      pt: 'Os anéis cruzam o topo na diagonal, idealmente perto de 45 graus. É muito estável, e face e bordas ficam quase iguais, o que o torna ideal para pés de mesa. Tem maior perda de madeira.',
      fr: 'Planche de faux quartier : les cernes de croissance traversent le bout en diagonale, à environ 45 degrés. Très stable, avec une face et des chants presque identiques, idéal pour les pattes de table. Il y a plus de perte au sciage.',
    },
    faceLook: {
      en: 'Tight, straight, parallel lines ("comb grain") with no cathedrals. In oak there is little or no ray fleck; rays show only as short streaks at an angle.',
      pt: 'Linhas retas, paralelas e próximas ("comb grain"), sem catedrais. No carvalho, pouco ou nenhum espelhado: os raios aparecem só como riscos curtos e oblíquos.',
      fr: 'Lignes droites, serrées et parallèles (« fil peigné »), sans cathédrales. Dans le chêne, peu ou pas de maillure : les rayons ne forment que de courts traits obliques.',
    },
    tips: [
      {
        en: 'The face grain is straight, not arched.',
        pt: 'O desenho da face é reto, não em arcos.',
        fr: 'Le dessin de la face est droit, sans arcs.',
      },
      {
        en: 'The rings cross the end grain on a diagonal.',
        pt: 'Os anéis atravessam o topo na diagonal.',
        fr: 'Les cernes traversent le bout en diagonale.',
      },
      {
        en: 'About 45 deg on the end, with straight lines and almost no ray fleck.',
        pt: 'Cerca de 45 graus no topo, com linhas retas e quase nenhum espelhado.',
        fr: 'Environ 45 degrés sur le bout, avec des lignes droites et presque pas de maillure.',
      },
    ],
  },
  {
    id: 'quarter',
    names: {
      en: 'Quartersawn',
      pt: 'Corte radial',
      fr: 'Sur quartier (radial)',
    },
    ringAngleMin: 60,
    ringAngleMax: 90,
    description: {
      en: 'The face is roughly radial, so the rings stand almost upright on the end. Width follows radial shrinkage (about half of tangential), so it changes less in width, cups very little and wears evenly. It is used for fine furniture, flooring and instrument tops.',
      pt: 'A face é quase radial, e os anéis ficam quase em pé no topo. A largura segue a contração radial (cerca da metade da tangencial), então varia menos na largura, quase não encanoa e desgasta por igual. É usado em móveis finos, pisos e tampos de instrumentos.',
      fr: 'Obtenu par le sciage sur quartier : la face est presque radiale, et les cernes sont perpendiculaires à la face sur le bout. La largeur suit le retrait radial (environ la moitié du retrait tangentiel) : la planche varie moins en largeur, tuile très peu et s’use également. On l’utilise pour le mobilier fin, les planchers et les tables d’harmonie.',
    },
    faceLook: {
      en: 'Straight, parallel stripes. Where the rays are large (oak, beech, sycamore) the face shows ray fleck (maillure), which are shiny ribbons or flakes crossing the stripes.',
      pt: 'Listras retas e paralelas. Nas madeiras de raios grandes (carvalho, faia), a face mostra o espelhado: fitas ou manchas brilhantes que cruzam as listras.',
      fr: 'Lignes droites et parallèles. Dans les bois à gros rayons (chêne, hêtre, platane), la face montre la maillure : rubans ou flammèches brillants qui croisent les lignes.',
    },
    tips: [
      {
        en: 'The face stripes are straight and parallel.',
        pt: 'As listras da face são retas e paralelas.',
        fr: 'Les lignes de la face sont droites et parallèles.',
      },
      {
        en: 'On the end the rings are nearly perpendicular to the face.',
        pt: 'No topo os anéis ficam quase perpendiculares à face.',
        fr: 'Sur le bout, les cernes sont presque perpendiculaires à la face.',
      },
      {
        en: 'In oak you see shiny ray flecks (maillure, espelhado) across the face.',
        pt: 'No carvalho aparecem manchas brilhantes de raios (espelhado) na face.',
        fr: 'Dans le chêne, on voit de la maillure brillante sur la face.',
      },
    ],
  },
  {
    id: 'mixed',
    names: {
      en: 'Mixed / combination grain',
      pt: 'Corte misto',
      fr: 'Débit mixte (dosse au centre, faux quartier sur les côtés)',
    },
    ringAngleMin: 0,
    ringAngleMax: 75,
    description: {
      en: 'A wide board sawn close to the pith, typical of through-and-through sawing. The ring angle changes across the width: flat in the middle, steep toward the edges, so stability and look vary across the board.',
      pt: 'Tábua larga tirada perto da medula, típica do desdobro em cortes paralelos. O ângulo dos anéis muda ao longo da largura: plano no meio, inclinado nas bordas. Estabilidade e aspecto variam dentro da mesma tábua.',
      fr: 'Planche large sciée près de la moelle, typique du sciage sur dosse (en plot). L’angle des cernes varie sur la largeur : à plat au centre, redressé vers les chants. La stabilité et l’aspect varient dans la même planche.',
    },
    faceLook: {
      en: 'Cathedrals in the centre of the face and straight stripes near both edges. In oak, some ray fleck may appear along the edges.',
      pt: 'Catedrais no centro da face e listras retas perto das duas bordas. No carvalho, pode haver espelhado junto às bordas.',
      fr: 'Cathédrales au centre de la face et lignes droites près des deux chants. Dans le chêne, un peu de maillure peut apparaître le long des chants.',
    },
    tips: [
      {
        en: 'The face does not look the same across its width.',
        pt: 'A face não tem o mesmo aspecto em toda a largura.',
        fr: 'La face n’a pas le même aspect sur toute sa largeur.',
      },
      {
        en: 'On the end the rings are tightly curved, flat in the middle and steep at the sides.',
        pt: 'No topo os anéis são bem curvos: planos no meio e inclinados nas laterais.',
        fr: 'Sur le bout, les cernes sont très courbés : à plat au centre, redressés sur les côtés.',
      },
      {
        en: 'Cathedrals in the middle with straight grain at the edges: the board came from near the heart.',
        pt: 'Catedrais no meio e grã reta nas bordas: a tábua saiu perto do centro.',
        fr: 'Des cathédrales au milieu et du fil droit près des chants : la planche vient de près du cœur.',
      },
    ],
  },
  {
    id: 'pith',
    names: {
      en: 'Pith (centre) board',
      pt: 'Tábua com medula (tábua central)',
      fr: 'Planche de cœur (avec moelle)',
    },
    ringAngleMin: 70,
    ringAngleMax: 90,
    pithIncluded: true,
    description: {
      en: 'The centre board of a through-and-through log: the saw passed through the pith, so each half is quartersawn. The pith and juvenile wood around it make it prone to checks and splits, and graders usually reject it.',
      pt: 'A tábua central do desdobro em cortes paralelos: a serra passou pela medula, e cada metade é radial. A medula e o lenho juvenil em volta causam rachaduras, e a tábua costuma ser descartada na classificação.',
      fr: 'La planche centrale du sciage sur dosse (en plot) : la scie passe par la moelle, et chaque moitié est sur quartier. La moelle et le bois juvénile qui l’entoure provoquent gerces et fentes, et la planche est souvent déclassée.',
    },
    faceLook: {
      en: 'Quartersawn stripes on both sides of a soft, darker line or groove (the pith) running down the face, often with small checks along it.',
      pt: 'Listras radiais dos dois lados de uma linha ou sulco mais escuro e mole (a medula) ao longo da face, muitas vezes com pequenas rachaduras.',
      fr: 'Lignes sur quartier de part et d’autre d’une ligne ou rainure plus foncée et tendre (la moelle) le long de la face, souvent avec de petites gerces.',
    },
    tips: [
      {
        en: 'Look for something unusual running down the middle of the face.',
        pt: 'Procure algo diferente correndo pelo meio da face.',
        fr: 'Cherchez quelque chose d’inhabituel au milieu de la face.',
      },
      {
        en: 'On the end the rings form two opposing sets of arcs meeting in the middle.',
        pt: 'No topo os anéis formam dois conjuntos de arcos opostos que se encontram no meio.',
        fr: 'Sur le bout, les cernes forment deux séries d’arcs opposés qui se rejoignent au milieu.',
      },
      {
        en: 'The centre of the tree runs through the board.',
        pt: 'O centro da árvore atravessa a tábua.',
        fr: 'Le centre de l’arbre traverse la planche.',
      },
    ],
  },
  {
    id: 'boxed_heart',
    names: {
      en: 'Boxed heart (heart-centre)',
      pt: 'Medula encerrada (peça de coração)',
      fr: 'Cœur enfermé (bois de brin)',
    },
    ringAngleMin: 0,
    ringAngleMax: 90,
    pithIncluded: true,
    description: {
      en: 'A square or thick piece (post, beam, turning blank) with the pith enclosed near its centre. Full rings are visible on the end, and it is very prone to radial checks as it dries.',
      pt: 'Peça quadrada ou grossa (pilar, viga, bloco para torno) com a medula encerrada perto do centro. Os anéis completos aparecem no topo, e a peça tem muita tendência a rachaduras radiais na secagem.',
      fr: 'Pièce carrée ou épaisse (poteau, poutre, ébauche de tournage) avec la moelle enfermée près du centre. Les cernes complets sont visibles sur le bout, avec une forte tendance aux gerces radiales au séchage.',
    },
    faceLook: {
      en: 'Each of the four faces shows flat-sawn cathedrals. Checks open on the faces, pointing toward the pith.',
      pt: 'Cada uma das quatro faces mostra catedrais tangenciais. As rachaduras se abrem nas faces, apontando para a medula.',
      fr: 'Chacune des quatre faces montre des cathédrales sur dosse. Des gerces s’ouvrent sur les faces en direction de la moelle.',
    },
    tips: [
      {
        en: 'This is a thick piece rather than a board.',
        pt: 'É uma peça grossa, não uma tábua.',
        fr: 'C’est une pièce épaisse plutôt qu’une planche.',
      },
      {
        en: 'On the end the rings go all the way round.',
        pt: 'No topo os anéis dão a volta completa.',
        fr: 'Sur le bout, les cernes font le tour complet.',
      },
      {
        en: 'The pith is inside, near the middle of the end grain.',
        pt: 'A medula está dentro, perto do centro do topo.',
        fr: 'La moelle est à l’intérieur, près du centre du bout.',
      },
    ],
  },
  {
    id: 'slab',
    names: {
      en: 'Slab (outer slab)',
      pt: 'Costaneira',
      fr: 'Croûte (dosse de sciage)',
    },
    ringAngleMin: 0,
    ringAngleMax: 15,
    description: {
      en: 'The first cut off a log: one sawn face and one rounded face covered in bark. Mostly sapwood, flat-sawn, and usually chipped or used as firewood.',
      pt: 'O primeiro corte da tora: uma face serrada e outra arredondada, com casca. Quase só alburno, tangencial, e geralmente vira cavaco ou lenha.',
      fr: 'Le premier trait de scie sur la bille : une face sciée, l’autre arrondie avec l’écorce. Surtout de l’aubier, sur dosse, et habituellement mise en copeaux ou en bois de chauffage.',
    },
    faceLook: {
      en: 'The sawn face shows wide, stretched cathedrals of pale sapwood, and the back is the curved bark surface.',
      pt: 'A face serrada mostra catedrais largas e alongadas de alburno claro, e o dorso é a superfície curva da casca.',
      fr: 'La face sciée montre de grandes cathédrales étirées d’aubier pâle, et le dos est la surface courbe de l’écorce.',
    },
    tips: [
      {
        en: 'This piece has only one flat face.',
        pt: 'A peça só tem uma face plana.',
        fr: 'Cette pièce n’a qu’une seule face plane.',
      },
      {
        en: 'On the end the outermost ring follows the curved side.',
        pt: 'No topo o anel mais externo acompanha o lado curvo.',
        fr: 'Sur le bout, le cerne extérieur suit le côté courbe.',
      },
      {
        en: 'There is bark on the back: this is what comes off the log first.',
        pt: 'Há casca no dorso: é o que sai primeiro da tora.',
        fr: 'Il y a de l’écorce au dos : c’est ce qui sort en premier de la bille.',
      },
    ],
  },
]

// ──────────────────────────────────────────────────────────── SAWING METHODS

export interface SawingMethodDef {
  id: string
  names: L10n
  description: L10n
  yields: string[] // CutDef ids typically produced
}

export const SAWING_METHODS: SawingMethodDef[] = [
  {
    id: 'live',
    names: {
      en: 'Through-and-through (live sawing)',
      pt: 'Desdobro em cortes paralelos (tangencial simples)',
      fr: 'Sciage sur dosse (sciage en plot)',
    },
    description: {
      en: 'Every cut is parallel, straight through the log with no turning. It is fast and wastes little. It gives flat-sawn outer boards, mixed boards near the centre and a pith board in the middle. The boards (often with waney edges) can be stacked back into the log shape (a "boule").',
      pt: 'Todos os cortes paralelos, atravessando a tora sem girá-la. Rápido e com pouca perda. Dá tábuas tangenciais por fora, mistas perto do centro e uma tábua com medula no meio. As tábuas (muitas vezes com casca na borda) podem ser empilhadas na forma da tora.',
      fr: 'La bille est placée sur un chariot et sciée planche après planche, traits parallèles, jusqu’à ce qu’elle soit entièrement débitée. Près de l’écorce, les traits sont presque parallèles aux cernes ; au centre, on obtient toujours quelques planches sur quartier, d’où « deux grains de bois différents ». Rapide et avec peu de perte. Il donne des planches sur dosse à l’extérieur, mixtes près du centre et une planche de cœur au milieu. Les plateaux (souvent avec flache) peuvent être reconstitués en « plot » dans la forme de la bille.',
    },
    yields: ['slab', 'flat', 'mixed', 'pith'],
  },
  {
    id: 'around',
    names: {
      en: 'Sawing around (plain sawing a cant)',
      pt: 'Desdobro girando a tora (tangencial com giro)',
      fr: 'Sciage sur dosse en tournant la bille',
    },
    description: {
      en: 'The sawyer turns the log 90 deg or 180 deg between cuts to take the best-grade faces, leaving a central cant (heart) for timbers or pallets. It is the usual method in North-American hardwood mills and gives mostly flat-sawn boards.',
      pt: 'O serrador gira a tora 90 ou 180 graus entre cortes para aproveitar as melhores faces, deixando um bloco central (coração) para vigas ou paletes. É o método comum nas serrarias de folhosas da América do Norte, e dá sobretudo tábuas tangenciais.',
      fr: 'Le scieur tourne la bille de 90 ou 180 degrés entre les traits pour tirer les meilleures faces, et laisse un cœur équarri (cant) pour des pièces de charpente ou des palettes. C’est la méthode courante dans les scieries de feuillus d’Amérique du Nord, et elle donne surtout du sur dosse.',
    },
    yields: ['slab', 'flat', 'rift', 'boxed_heart'],
  },
  {
    id: 'quarter_sawing',
    names: {
      en: 'Quarter sawing',
      pt: 'Desdobro radial (em quartos)',
      fr: 'Sciage sur quartier',
    },
    description: {
      en: 'The log is first split into four quarters by two perpendicular cuts through the centre, then each quarter is sawn by alternating faces. The result is mostly quarter and rift boards. It is slower, wastes more and is reserved for valuable hardwoods.',
      pt: 'A tora é primeiro dividida em quatro por dois cortes perpendiculares pelo centro, e cada quarto é serrado alternando as faces. Dá sobretudo peças radiais e semirradiais. É mais lento, perde mais e é reservado a folhosas nobres.',
      fr: 'La bille est d’abord coupée en quatre quartiers par deux traits perpendiculaires passant par le centre, puis chaque quartier est débité en alternant les faces. On obtient surtout du quartier et du faux quartier. Plus lent, avec plus de perte, il est réservé aux feuillus de valeur.',
    },
    yields: ['quarter', 'rift'],
  },
  // The 4 « méthodes de sciage sur quartier » of the DEP 5352 guide (C4 fig. 1.10, strengths/weaknesses).
  {
    id: 'quarter_method_1',
    names: {
      en: 'Quarter sawing, method 1',
      pt: 'Desdobro radial, método 1',
      fr: 'Sciage sur quartier, méthode 1',
    },
    description: {
      en: 'Cuts run in the radial direction, from the bark to the centre. The wood does not check and warps less, but the method is costly because of the losses when squaring.',
      pt: 'Cortes no sentido radial, da casca ao centro. A madeira não racha e empena menos, mas o método é caro por causa das perdas no esquadrejamento.',
      fr: 'Coupes dans le sens radial, de l’écorce vers le centre. Le bois ne fendille pas et gauchit moins, mais la méthode est coûteuse à cause des pertes à l’équarrissage.',
    },
    yields: ['quarter'],
  },
  {
    id: 'quarter_method_2',
    names: {
      en: 'Quarter sawing, method 2',
      pt: 'Desdobro radial, método 2',
      fr: 'Sciage sur quartier, méthode 2',
    },
    description: {
      en: 'The boards tend to warp and twist, and the figure is less visible because the rays have been cut across rather than followed.',
      pt: 'As peças tendem a empenar e torcer, e o desenho é menos aparente porque os raios foram cortados, e não seguidos.',
      fr: 'Le bois a tendance à gauchir et à tordre. Le grain est moins apparent, car les rayons médullaires ont été coupés.',
    },
    yields: ['quarter', 'rift'],
  },
  {
    id: 'quarter_method_3',
    names: {
      en: 'Quarter sawing, method 3',
      pt: 'Desdobro radial, método 3',
      fr: 'Sciage sur quartier, méthode 3',
    },
    description: {
      en: 'Every board is cut along the rays, giving beautiful figure (ray fleck) with little waste.',
      pt: 'Todas as peças são cortadas no sentido dos raios, dando belo desenho (espelhado) com pouca perda.',
      fr: 'Toutes les planches sont coupées dans le sens des rayons médullaires : beaux effets de grain (maillure) avec peu de pertes.',
    },
    yields: ['quarter'],
  },
  {
    id: 'quarter_method_4',
    names: {
      en: 'Quarter sawing, method 4',
      pt: 'Desdobro radial, método 4',
      fr: 'Sciage sur quartier, méthode 4',
    },
    description: {
      en: 'The method in common use: good results with minimal waste, although several of the outer boards are not sawn along the rays.',
      pt: 'O método de uso corrente: bons resultados com perda mínima, embora várias peças do lado externo não sejam serradas no sentido dos raios.',
      fr: 'D’usage courant : bons résultats avec des pertes minimales, même si plusieurs planches du côté extérieur ne sont pas sciées dans le sens des rayons.',
    },
    yields: ['quarter', 'rift'],
  },
  {
    id: 'radial',
    names: {
      en: 'True radial (full quarter) sawing',
      pt: 'Desdobro radial verdadeiro',
      fr: 'Débit sur maille (sur plein quartier)',
    },
    description: {
      en: 'Every board is cut along a radius, through or parallel to the rays, like slices of a pie. It gives the maximum ray fleck and stability, with wedge-shaped boards and heavy waste. It is used for oak for fleck, and for tonewood.',
      pt: 'Cada peça é cortada segundo um raio, pela linha dos raios ou paralela a eles, como fatias de torta. Dá o máximo de espelhado e de estabilidade, com peças em cunha e muita perda. É usado no carvalho (espelhado) e em madeira para instrumentos.',
      fr: 'Chaque planche est sciée selon un rayon de la bille (par le centre ou parallèlement aux rayons ligneux), comme des pointes de tarte. Maillure et stabilité maximales, mais planches en coin et grosses pertes. On l’utilise pour le chêne (maillure) et le bois de lutherie.',
    },
    yields: ['quarter'],
  },
  {
    id: 'rift_sawing',
    names: {
      en: 'Rift sawing',
      pt: 'Desdobro semirradial',
      fr: 'Sciage sur faux quartier',
    },
    description: {
      en: 'Cuts are made tangent to a ring at about 45 deg, rotating the log for nearly every board, so all boards have diagonal rings. This gives the most waste and the most uniform straight grain on all four faces, as needed for table legs or architectural millwork.',
      pt: 'Cortes tangentes a um anel a cerca de 45 graus, girando a tora quase a cada peça, e todas as peças ficam com anéis diagonais. É o que mais perde, e dá grã reta uniforme nas quatro faces, útil para pés de mesa e marcenaria arquitetônica.',
      fr: 'Les traits sont orientés vers 45 degrés par rapport aux cernes, en tournant la bille presque à chaque planche, et tous les cernes sortent en diagonale. C’est le débit qui perd le plus, et il donne un fil droit uniforme sur les quatre faces, pour les pattes de table ou la menuiserie architecturale.',
    },
    yields: ['rift'],
  },
]

// Sources:
//  Fine Homebuilding, "Quartersawn Wood and Rift-Sawn Wood, Explained" (0-30 / 30-60 / 60-90).
//  USDA FPL Wood Handbook glossary (flat-grained < 45 deg; bastard sawn 30-60 deg).
//  OQLF GDT: "débit sur quartier", "débit sur maille" (vitrinelinguistique.oqlf.gouv.qc.ca).
//  fr.wikipedia "Débit (bois)"; nature-bois-concept.com (dosse / faux quartier / quartier definitions);
//  Langevin Forest blog (Québec usage: sur dosse, sur quartier, faux quartier, croûte).
//  CEMEQ, DEP Ébénisterie 5352-04, ch. 1, p. 9-10, fig. 1.9-1.10 (sciage sur dosse / en plot, 4 méthodes sur quartier).
