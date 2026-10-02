// Trilingual glossary (tooltips and the glossary screen).
// fr = Québec French: the normative term first, shop synonyms in parentheses.
// PT (Brazil) false friend: "cerne" = heartwood, "alburno" = sapwood. In FR, "cerne" = growth ring.

import type { L10n } from './species'

export type GlossaryCategory = 'anatomy' | 'surfaces' | 'cuts' | 'grain' | 'defects' | 'tools'

export interface GlossaryTerm {
  id: string
  category: GlossaryCategory
  term: L10n
  definition: L10n
}

export const GLOSSARY: GlossaryTerm[] = [
  // ───────────────────────────────────────────────────────────── ANATOMY
  {
    id: 'heartwood',
    category: 'anatomy',
    term: { en: 'Heartwood', pt: 'Cerne', fr: 'Duramen (bois parfait, bois de cœur)' },
    definition: {
      en: 'The inner, no longer living wood of the trunk, often darker and more durable than the sapwood.',
      pt: 'A madeira interna do tronco, que já não conduz seiva, geralmente mais escura e mais durável que o alburno.',
      fr: 'Le bois intérieur du tronc, formé par le vieillissement de l’aubier. Inactif, souvent plus foncé, il forme la masse principale du tronc et lui donne sa force.',
    },
  },
  {
    id: 'sapwood',
    category: 'anatomy',
    term: { en: 'Sapwood', pt: 'Alburno', fr: 'Aubier' },
    definition: {
      en: 'The outer, living band of wood under the bark that carries sap. It is usually paler than the heartwood.',
      pt: 'A faixa externa e viva da madeira, logo abaixo da casca, que conduz a seiva. Costuma ser mais clara que o cerne.',
      fr: 'Les derniers cernes, vivants, sous l’écorce : la sève brute y monte. Il est généralement plus pâle que le duramen et s’y transforme avec les années.',
    },
  },
  {
    id: 'pith',
    category: 'anatomy',
    term: { en: 'Pith', pt: 'Medula', fr: 'Moelle' },
    definition: {
      en: 'The small, soft core at the very centre of the trunk. Wood right around it is unstable and tends to check.',
      pt: 'O pequeno núcleo mole bem no centro do tronco. A madeira em volta dela é instável e tende a rachar.',
      fr: 'La partie molle au centre du tronc, qui laisse un petit canal. Le bois qui l’entoure est instable et a tendance à gercer.',
    },
  },
  {
    id: 'bark',
    category: 'anatomy',
    term: { en: 'Bark', pt: 'Casca', fr: 'Écorce' },
    definition: {
      en: 'The outer bark protects the tree; the inner bark (phloem) carries food sap down. It is removed at the mill, except along waney edges.',
      pt: 'A casca externa protege a árvore; a casca interna (líber, floema) leva a seiva elaborada para baixo. É retirada na serraria, menos nas bordas esmoadas.',
      fr: 'L’écorce externe protège l’arbre; l’écorce interne (liber) fait descendre la sève élaborée. On l’enlève au sciage, sauf là où il reste de la flache.',
    },
  },
  {
    id: 'cambium',
    category: 'anatomy',
    term: { en: 'Cambium', pt: 'Câmbio', fr: 'Cambium' },
    definition: {
      en: 'The thin living layer between the inner bark and the sapwood. It makes a new layer of wood every year.',
      pt: 'A fina camada viva entre a casca interna e o alburno. É ela que forma uma nova camada de madeira a cada ano.',
      fr: 'La mince couche vivante entre l’écorce interne (liber) et l’aubier. C’est là que se forme chaque année une nouvelle couche de bois.',
    },
  },
  {
    id: 'hardwood_softwood',
    category: 'anatomy',
    term: {
      en: 'Hardwood / softwood',
      pt: 'Folhosa / conífera',
      fr: 'Feuillu (bois dur) / résineux (conifère, bois mou)',
    },
    definition: {
      en: 'Hardwoods come from broadleaf trees and have pores; softwoods come from conifers and have none. The names are about botany, not hardness: basswood is a very soft hardwood.',
      pt: 'Folhosas vêm de árvores de folhas largas e têm poros; coníferas não têm poros. O nome é botânico, não de dureza: a tília é uma folhosa bem mole.',
      fr: 'Les feuillus ont des pores; les résineux (pin, épinette, sapin) n’en ont pas. Attention : certains feuillus sont classés « bois mous » (peuplier, tilleul, tremble), et le pin blanc est le résineux le plus utilisé en meuble.',
    },
  },
  {
    id: 'growth_ring',
    category: 'anatomy',
    term: {
      en: 'Growth ring (annual ring)',
      pt: 'Anel de crescimento (camada de crescimento)',
      fr: 'Cerne annuel (cerne de croissance)',
    },
    definition: {
      en: 'The layer of wood added in one growing season, seen as a ring on the end grain.',
      pt: 'A camada de madeira formada em uma estação de crescimento, vista como um anel no topo.',
      fr: 'La couche de bois formée pendant une saison de croissance, visible comme un anneau sur le bout.',
    },
  },
  {
    id: 'earlywood',
    category: 'anatomy',
    term: { en: 'Earlywood', pt: 'Lenho inicial', fr: 'Bois de printemps (bois initial)' },
    definition: {
      en: 'The first part of each ring, formed in spring. It is lighter, softer and more porous.',
      pt: 'A primeira parte de cada anel, formada na primavera. É mais clara, mais mole e mais porosa.',
      fr: 'La première partie de chaque cerne, formée au printemps. Elle est plus pâle, plus tendre et plus poreuse.',
    },
  },
  {
    id: 'latewood',
    category: 'anatomy',
    term: { en: 'Latewood', pt: 'Lenho tardio', fr: 'Bois d’été (bois final)' },
    definition: {
      en: 'The last part of each ring, formed in summer. It is denser and usually darker.',
      pt: 'A última parte de cada anel, formada no verão. É mais densa e geralmente mais escura.',
      fr: 'La dernière partie de chaque cerne, formée en été ou en automne : un cercle mince, plus dense et souvent plus foncé.',
    },
  },
  {
    id: 'ring_porous',
    category: 'anatomy',
    term: { en: 'Ring-porous', pt: 'Porosidade em anel', fr: 'À zone poreuse (feuillu hétérogène)' },
    definition: {
      en: 'Large pores packed in a band at the start of each ring, then an abrupt change to small ones (oak, ash).',
      pt: 'Poros grandes concentrados numa faixa no início de cada anel, com passagem brusca para poros pequenos (carvalho, freixo).',
      fr: 'De gros pores groupés en bande au début de chaque cerne, puis un passage brusque à de petits pores (chêne, frêne).',
    },
  },
  {
    id: 'semi_ring_porous',
    category: 'anatomy',
    term: { en: 'Semi-ring-porous', pt: 'Porosidade semi-em-anel', fr: 'À zone semi-poreuse' },
    definition: {
      en: 'Pores start large and get gradually smaller across the ring (walnut, butternut).',
      pt: 'Os poros começam grandes e diminuem aos poucos ao longo do anel (nogueira-negra, nogueira-cinzenta).',
      fr: 'Les pores sont gros au début du cerne et rapetissent graduellement (noyer noir, noyer cendré).',
    },
  },
  {
    id: 'diffuse_porous',
    category: 'anatomy',
    term: { en: 'Diffuse-porous', pt: 'Porosidade difusa', fr: 'À pores diffus (feuillu homogène)' },
    definition: {
      en: 'Pores of about the same size spread evenly across the whole ring (maple, birch, basswood).',
      pt: 'Poros de tamanho parecido, espalhados por todo o anel (bordo, bétula, tília).',
      fr: 'Des pores de taille semblable répartis uniformément dans tout le cerne (érable, merisier, tilleul).',
    },
  },
  {
    id: 'pore',
    category: 'anatomy',
    term: { en: 'Pore (vessel)', pt: 'Poro (vaso)', fr: 'Pore (vaisseau)' },
    definition: {
      en: 'A sap-conducting tube found in hardwoods. Cut across, it shows as a small hole on the end grain.',
      pt: 'Um tubo que conduz a seiva nas folhosas. Cortado na transversal, aparece como um furinho no topo.',
      fr: 'Un tube qui conduit la sève chez les feuillus. Coupé en travers, il paraît comme un petit trou sur le bout.',
    },
  },
  {
    id: 'tyloses',
    category: 'anatomy',
    term: { en: 'Tyloses', pt: 'Tilos (tiloses)', fr: 'Thylles' },
    definition: {
      en: 'Bubble-like growths that plug the pores of the heartwood. They make white oak watertight, unlike red oak.',
      pt: 'Formações em forma de bolha que entopem os poros do cerne. Tornam o carvalho-branco estanque, ao contrário do vermelho.',
      fr: 'Des excroissances en forme de bulles qui bouchent les pores du duramen. Elles rendent le chêne blanc étanche, contrairement au chêne rouge.',
    },
  },
  {
    id: 'ray',
    category: 'anatomy',
    term: { en: 'Ray', pt: 'Raio', fr: 'Rayon médullaire (rayon ligneux)' },
    definition: {
      en: 'A ribbon of cells running from the pith toward the bark. On the end grain it shows as a fine radial line.',
      pt: 'Uma faixa de células que vai da medula em direção à casca. No topo aparece como uma linha fina radial.',
      fr: 'Un ruban de cellules qui va de la moelle vers l’écorce et fait circuler la sève à l’horizontale. Sur le bout, il paraît comme un petit trait pâle radial.',
    },
  },
  {
    id: 'ray_fleck',
    category: 'anatomy',
    term: { en: 'Ray fleck', pt: 'Espelhado', fr: 'Maillure (mailles)' },
    definition: {
      en: 'Shiny patches or ribbons where the rays are cut lengthwise on a quartersawn face. Strongest in oak.',
      pt: 'Manchas ou faixas brilhantes onde os raios são cortados ao comprido numa face radial. Mais forte no carvalho.',
      fr: 'Des taches ou rubans brillants là où les rayons sont coupés en long sur une face sur quartier. Très marquée dans le chêne.',
    },
  },
  {
    id: 'parenchyma',
    category: 'anatomy',
    term: { en: 'Parenchyma', pt: 'Parênquima', fr: 'Parenchyme' },
    definition: {
      en: 'Storage tissue. With a hand lens it can show as pale halos around pores or fine lines (ash, birch).',
      pt: 'Tecido de reserva. Com lupa, pode aparecer como halos claros em volta dos poros ou linhas finas (freixo, bétula).',
      fr: 'Tissu de réserve. À la loupe, il peut former des halos pâles autour des pores ou de fines lignes (frêne, merisier).',
    },
  },

  // ──────────────────────────────────────────────────────────── SURFACES
  {
    id: 'end_grain',
    category: 'surfaces',
    term: { en: 'End grain', pt: 'Topo (madeira de topo)', fr: 'Bois de bout (bout)' },
    definition: {
      en: 'The cross-section surface at each end of a board, where the fibres are cut across. The rings show here.',
      pt: 'A seção transversal em cada ponta da peça, onde as fibras são cortadas de través. É aqui que se veem os anéis.',
      fr: 'La section transversale à chaque extrémité de la planche, où les fibres sont coupées en travers. C’est là qu’on voit les cernes.',
    },
  },
  {
    id: 'face',
    category: 'surfaces',
    term: { en: 'Face', pt: 'Face', fr: 'Face (le parement est la face de référence)' },
    definition: {
      en: 'One of the two wide, long surfaces of a board. The reference face for machining, usually the best one that will show, is the parement (show face).',
      pt: 'Uma das duas superfícies largas e compridas da peça. A face de referência para a usinagem, em geral a mais bonita e aparente, é a face principal.',
      fr: 'L’une des deux grandes surfaces longitudinales de la planche. Le parement est la face de référence pour les usinages, souvent la belle face qui restera apparente.',
    },
  },
  {
    id: 'edge',
    category: 'surfaces',
    term: { en: 'Edge', pt: 'Canto (borda)', fr: 'Chant' },
    definition: {
      en: 'One of the two narrow, long surfaces of a board: its thickness. Standing a board on edge is "sur chant".',
      pt: 'Uma das duas superfícies estreitas e compridas da peça, a sua espessura. Peça em pé sobre ela fica "de cutelo".',
      fr: 'L’une des deux surfaces étroites et longues de la planche, soit son épaisseur. Poser une planche sur chant, c’est la mettre debout sur cette surface.',
    },
  },
  {
    id: 'rive',
    category: 'surfaces',
    term: { en: 'Edge (as a border)', pt: 'Borda', fr: 'Rive' },
    definition: {
      en: 'The long side of a board seen as its border, as in edging (délignage des rives). Many shops use it as a synonym of chant; strictly, the chant is the narrow surface.',
      pt: 'O lado comprido da peça visto como seu limite, como ao refilar as bordas. Muitas oficinas usam como sinônimo de canto; em rigor, o canto é a superfície estreita.',
      fr: 'Le côté long de la pièce vu comme sa bordure, comme dans « flache en rive ». Plusieurs l’emploient comme synonyme de chant, mais les guides du DEP disent toujours « chant » pour la surface étroite.',
    },
  },
  {
    id: 'arris',
    category: 'surfaces',
    term: { en: 'Arris', pt: 'Aresta', fr: 'Arête' },
    definition: {
      en: 'The sharp line where two surfaces meet. Easing it with a light chamfer is called breaking the arris.',
      pt: 'A linha viva onde duas superfícies se encontram. Suavizá-la com um chanfro leve é quebrar a aresta.',
      fr: 'La ligne vive où deux surfaces se rencontrent. L’adoucir d’un léger chanfrein, c’est casser (abattre) l’arête.',
    },
  },

  {
    id: 'dimensions',
    category: 'surfaces',
    term: {
      en: 'Thickness × width × length',
      pt: 'Espessura × largura × comprimento',
      fr: 'Épaisseur × largeur × longueur',
    },
    definition: {
      en: 'The order in which a solid-wood part is always dimensioned. Length is always measured along the grain, even when it is shorter than the width.',
      pt: 'A ordem em que se dá a medida de uma peça de madeira maciça. O comprimento é sempre medido no sentido do veio, mesmo quando é menor que a largura.',
      fr: 'L’ordre dans lequel on donne toujours les dimensions d’une pièce en bois massif. La longueur se mesure toujours dans le sens du fil, même si elle est plus petite que la largeur.',
    },
  },

  // ──────────────────────────────────────────────────────────────── CUTS
  {
    id: 'flat_sawn',
    category: 'cuts',
    term: {
      en: 'Flat-sawn (plain-sawn)',
      pt: 'Corte tangencial',
      fr: 'Débit sur dosse (sciage sur dosse)',
    },
    definition: {
      en: 'Rings at 0 to 30° to the face. Wide, cheap boards with cathedrals, but they move the most and tend to cup.',
      pt: 'Anéis de 0 a 30° em relação à face. Tábuas largas e baratas, com catedrais, mas que mais se movimentam e tendem a encanoar.',
      fr: 'Cernes de 0 à 30° par rapport à la face. Planches larges et économiques, avec cathédrales, mais qui travaillent le plus et tendent à tuiler.',
    },
  },
  {
    id: 'rift_sawn',
    category: 'cuts',
    term: { en: 'Rift-sawn', pt: 'Corte semirradial', fr: 'Débit sur faux quartier' },
    definition: {
      en: 'Rings at about 45° to the face (30 to 60° in the trade). Straight, even lines on face and edges, very stable, little ray fleck.',
      pt: 'Anéis a cerca de 45° da face (30 a 60° no comércio). Linhas retas e regulares na face e nas bordas, muito estável, pouco espelhado.',
      fr: 'Cernes à environ 45° de la face (de 30 à 60° dans le commerce). Lignes droites et régulières sur la face et les chants, très stable, peu de maillure.',
    },
  },
  {
    id: 'quartersawn',
    category: 'cuts',
    term: { en: 'Quartersawn', pt: 'Corte radial', fr: 'Débit sur quartier (sciage sur quartier)' },
    definition: {
      en: 'Rings at 60 to 90° to the face. The most stable cut, with straight stripes and ray fleck.',
      pt: 'Anéis de 60 a 90° em relação à face. O corte mais estável, com listras retas e espelhado.',
      fr: 'Cernes de 60 à 90° par rapport à la face. Le débit le plus stable, avec des lignes droites et de la maillure.',
    },
  },
  {
    id: 'through_and_through',
    category: 'cuts',
    term: {
      en: 'Through-and-through (live sawing)',
      pt: 'Desdobro em cortes paralelos',
      fr: 'Débit en plot (sciage en plot)',
    },
    definition: {
      en: 'All cuts parallel, without turning the log. You get flat-sawn boards outside, mixed ones near the centre and a pith board in the middle.',
      pt: 'Todos os cortes paralelos, sem girar a tora. Dá tábuas tangenciais por fora, mistas perto do centro e uma tábua com medula no meio.',
      fr: 'Tous les traits de scie parallèles, planche après planche, sans tourner la bille : c’est le sciage sur dosse classique. On obtient du sur dosse à l’extérieur et quelques planches sur quartier au centre.',
    },
  },
  {
    id: 'slab',
    category: 'cuts',
    term: { en: 'Slab', pt: 'Costaneira', fr: 'Croûte (dosse de sciage)' },
    definition: {
      en: 'The first cut off a log: one sawn face and one rounded, bark-covered back. Mostly sapwood.',
      pt: 'O primeiro corte da tora: uma face serrada e um dorso arredondado com casca. Quase só alburno.',
      fr: 'Le premier trait de scie sur la bille : une face sciée et un dos arrondi couvert d’écorce. Surtout de l’aubier.',
    },
  },
  {
    id: 'cathedral',
    category: 'cuts',
    term: { en: 'Cathedral (flame figure)', pt: 'Catedral', fr: 'Cathédrale (flamme)' },
    definition: {
      en: 'The nested arch pattern where one growth ring meets a flat-sawn face twice.',
      pt: 'O desenho de arcos encaixados onde um mesmo anel corta duas vezes a face tangencial.',
      fr: 'Le motif d’arcs emboîtés là où un même cerne recoupe deux fois une face sur dosse.',
    },
  },
  {
    id: 'pith_board',
    category: 'cuts',
    term: {
      en: 'Pith board (centre board)',
      pt: 'Tábua com medula',
      fr: 'Planche de cœur (avec moelle)',
    },
    definition: {
      en: 'The board sawn through the pith. Each half is quartersawn, but the pith line checks and splits, so it is usually rejected.',
      pt: 'A tábua serrada pela medula. Cada metade é radial, mas a linha da medula racha, e ela costuma ser descartada.',
      fr: 'La planche sciée en passant par la moelle. Chaque moitié est sur quartier, mais la moelle gerce et fend : on la déclasse souvent.',
    },
  },
  {
    id: 'boxed_heart',
    category: 'cuts',
    term: { en: 'Boxed heart', pt: 'Medula encerrada', fr: 'Cœur enfermé' },
    definition: {
      en: 'A thick piece (post, beam, turning blank) with the pith inside. Full rings show on the end and radial checks open as it dries.',
      pt: 'Peça grossa (pilar, viga, bloco de torno) com a medula dentro. Os anéis completos aparecem no topo e surgem rachaduras radiais na secagem.',
      fr: 'Pièce épaisse (poteau, poutre, ébauche de tournage) qui contient la moelle. Les cernes complets paraissent au bout et des gerces radiales s’ouvrent au séchage.',
    },
  },

  // ─────────────────────────────────────────────────────────────── GRAIN
  {
    id: 'grain',
    category: 'grain',
    term: {
      en: 'Grain (fibre direction)',
      pt: 'Grã (veio, fibra)',
      fr: 'Fil du bois (sens du fil; en atelier : grain)',
    },
    definition: {
      en: 'The direction in which the wood fibres run, roughly along the trunk. It decides how a surface planes.',
      pt: 'A direção em que correm as fibras da madeira, mais ou menos ao longo do tronco. É ela que decide como a superfície aplaina.',
      fr: 'La direction dans laquelle courent les fibres, à peu près dans l’axe du tronc. C’est lui qui décide comment la surface se rabote.',
    },
  },
  {
    id: 'straight_grain',
    category: 'grain',
    term: { en: 'Straight grain', pt: 'Grã direita', fr: 'Fil droit' },
    definition: {
      en: 'Fibres running parallel to the length of the board. It planes, splits and bends predictably.',
      pt: 'Fibras paralelas ao comprimento da peça. Aplaina, racha e curva de forma previsível.',
      fr: 'Des fibres parallèles à la longueur de la pièce. Il se rabote, se fend et se cintre de façon prévisible.',
    },
  },
  {
    id: 'with_grain',
    category: 'grain',
    term: { en: 'With the grain', pt: 'A favor do veio', fr: 'Dans le sens du fil (du grain)' },
    definition: {
      en: 'Planing so the fibres ahead of the blade rise toward the surface. The split runs into the shaving and the surface stays clean.',
      pt: 'Aplainar de modo que as fibras à frente da lâmina subam em direção à superfície. A fenda vai para o cavaco e a superfície fica limpa.',
      fr: 'Raboter de sorte que les fibres devant le fer remontent vers la surface. La fente file dans le copeau et la surface reste nette.',
    },
  },
  {
    id: 'against_grain',
    category: 'grain',
    term: { en: 'Against the grain', pt: 'Contra o veio', fr: 'À contrefil (à contre-fil, à contre-grain)' },
    definition: {
      en: 'Planing into fibres that dive into the wood. The split runs below the cut and tears the surface.',
      pt: 'Aplainar contra fibras que mergulham na madeira. A fenda corre abaixo do corte e arranca a superfície.',
      fr: 'Raboter vers des fibres qui plongent dans le bois. La fente passe sous la coupe : éclats, barbures et fibres soulevées.',
    },
  },
  {
    id: 'grain_runout',
    category: 'grain',
    term: {
      en: 'Grain runout (cross grain, slope of grain)',
      pt: 'Grã inclinada (fibra oblíqua)',
      fr: 'Fil tranché (déviation du fil, fil en diagonale)',
    },
    definition: {
      en: 'Fibres that are not parallel to the arrises and run out of a surface at an angle. The steeper the angle, the more tear-out and the weaker the part.',
      pt: 'Fibras que não são paralelas às arestas e saem da superfície em ângulo. Quanto maior o ângulo, mais arrancamento e menos resistência.',
      fr: 'Des fibres qui ne sont pas parallèles aux arêtes et sortent de la surface en biais. Plus l’angle est fort, plus il y a d’arrachements et moins la pièce est solide.',
    },
  },
  {
    id: 'spiral_grain',
    category: 'grain',
    term: { en: 'Spiral grain', pt: 'Grã espiral', fr: 'Fil tors (fil tordu)' },
    definition: {
      en: 'Fibres that wind around the trunk like a barber pole. Boards from it tend to twist.',
      pt: 'Fibras que se enrolam em volta do tronco como uma espiral. As peças tendem a torcer.',
      fr: 'Des fibres qui s’enroulent autour du tronc en hélice. Les planches qu’on en tire ont tendance à gauchir.',
    },
  },
  {
    id: 'interlocked_grain',
    category: 'grain',
    term: {
      en: 'Interlocked grain',
      pt: 'Grã entrecruzada (revessa)',
      fr: 'Contrefil (fil entrecroisé, avec rubanage)',
    },
    definition: {
      en: 'The spiral direction reverses every few rings, giving ribbon stripes that tear out in alternate directions. Common in tropical woods such as sapele.',
      pt: 'O sentido da espiral se inverte a cada poucos anéis, formando listras que arrancam em sentidos alternados. Comum em madeiras tropicais como o sapele.',
      fr: 'Le sens de l’hélice s’inverse à quelques cernes d’intervalle, d’où un rubanage qui s’arrache en sens alternés. Typique de l’acajou sapelli. (En atelier, « à contrefil » veut aussi dire à contre-fil.)',
    },
  },
  {
    id: 'curly',
    category: 'grain',
    term: { en: 'Curly figure (fiddleback)', pt: 'Grã ondulada', fr: 'Fil ondulé (fil ondé, érable moiré ou ondé)' },
    definition: {
      en: 'Wavy fibres that shimmer under light. The grain reverses every few millimetres, so no planing direction is safe.',
      pt: 'Fibras onduladas que brilham com a luz. A grã se inverte a cada poucos milímetros, então nenhum sentido de aplainar é seguro.',
      fr: 'Des fibres ondulées qui chatoient à la lumière. Le fil s’inverse à quelques millimètres d’intervalle : aucun sens de rabotage n’est sûr.',
    },
  },
  {
    id: 'birds_eye',
    category: 'grain',
    term: { en: 'Bird’s-eye figure', pt: 'Olho-de-pássaro', fr: 'Érable piqué' },
    definition: {
      en: 'Small eye-like spots, mostly in maple, where the fibres dip around tiny points. It tears out like curly grain.',
      pt: 'Pequenas manchas em forma de olho, sobretudo no bordo, onde as fibras contornam pontinhos. Arranca como a grã ondulada.',
      fr: 'De petits yeux, surtout dans l’érable, où les fibres contournent de minuscules points. Il s’arrache comme le fil ondé.',
    },
  },
  {
    id: 'crotch',
    category: 'grain',
    term: { en: 'Crotch figure', pt: 'Forquilha', fr: 'Ronce (fourche)' },
    definition: {
      en: 'A feather-like figure cut from the fork where two stems split. The fibres change direction across the piece.',
      pt: 'Um desenho em forma de pena, tirado da bifurcação do tronco. As fibras mudam de direção ao longo da peça.',
      fr: 'Un motif en plume tiré de la fourche où le tronc se divise. Les fibres changent de direction dans la pièce.',
    },
  },
  {
    id: 'burl',
    category: 'grain',
    term: { en: 'Burl', pt: 'Radica', fr: 'Loupe (broussin)' },
    definition: {
      en: 'A swirled figure from a rounded outgrowth on the trunk. The fibres go every which way, so scrape or sand it.',
      pt: 'Um desenho em redemoinho, vindo de um calombo no tronco. As fibras vão para todo lado, então use raspador ou lixa.',
      fr: 'Un motif tourbillonnant tiré d’une excroissance du tronc. Les fibres partent dans tous les sens : on le racle ou on le ponce.',
    },
  },

  // ───────────────────────────────────────────────────────────── DEFECTS
  {
    id: 'tear_out',
    category: 'defects',
    term: { en: 'Tear-out', pt: 'Arrancamento de fibras (lascamento)', fr: 'Arrachement (éclats, fibres soulevées)' },
    definition: {
      en: 'Chips of wood torn out below the cut surface, usually from planing against the grain.',
      pt: 'Pedaços de madeira arrancados abaixo da superfície cortada, em geral por aplainar contra o veio.',
      fr: 'Des éclats de bois arrachés sous la surface coupée, le plus souvent en rabotant à contre-fil.',
    },
  },
  {
    id: 'wane',
    category: 'defects',
    term: { en: 'Wane', pt: 'Esmoado', fr: 'Flache' },
    definition: {
      en: 'Bark or missing wood along an edge or corner, where the board reached the round of the log.',
      pt: 'Casca ou falta de madeira numa borda ou quina, onde a peça chegou à parte redonda da tora.',
      fr: 'De l’écorce ou un manque de bois sur une rive ou une arête, là où la planche touchait le rond de la bille.',
    },
  },
  {
    id: 'knot',
    category: 'defects',
    term: { en: 'Knot', pt: 'Nó', fr: 'Nœud' },
    definition: {
      en: 'The base of a branch buried in the trunk. It is hard end grain, and the fibres flow around it, so tear-out can happen on both sides.',
      pt: 'A base de um galho incluída no tronco. É madeira de topo dura, e as fibras a contornam, então pode arrancar dos dois lados.',
      fr: 'La base d’une branche prise dans le tronc. C’est du bois de bout dur, et les fibres le contournent : ça peut arracher des deux côtés.',
    },
  },
  {
    id: 'check',
    category: 'defects',
    term: { en: 'Check', pt: 'Fenda (rachadura superficial)', fr: 'Gerce (gerce de séchage)' },
    definition: {
      en: 'A small crack along the grain that does not go through the piece, usually on the ends or faces as the wood dries.',
      pt: 'Pequena rachadura ao longo das fibras que não atravessa a peça, geralmente nos topos ou faces durante a secagem.',
      fr: 'Petite fissure dans le sens du fil qui ne traverse pas la pièce, souvent aux bouts ou sur les faces pendant le séchage.',
    },
  },
  {
    id: 'split',
    category: 'defects',
    term: { en: 'Split (end split)', pt: 'Rachadura (fenda passante)', fr: 'Fente' },
    definition: {
      en: 'A crack along the grain that goes right through the thickness, often from an end. It is cut off, not hidden.',
      pt: 'Rachadura ao longo das fibras que atravessa toda a espessura, muitas vezes a partir do topo. Deve ser cortada, não escondida.',
      fr: 'Fissure dans le sens du fil qui traverse toute l’épaisseur, souvent à partir d’un bout. On l’enlève à la coupe plutôt que de la cacher.',
    },
  },
  {
    id: 'cup',
    category: 'defects',
    term: { en: 'Cup', pt: 'Encanoamento', fr: 'Tuilage (planche cintrée)' },
    definition: {
      en: 'Warp across the width. A flat-sawn board cups with the bark-side face turning concave, because the rings try to straighten as they shrink.',
      pt: 'Empeno na largura. A tábua tangencial encanoa com a face do lado da casca côncava, porque os anéis tendem a se endireitar ao contrair.',
      fr: 'Déformation en largeur. Une planche sur dosse tuile avec la face côté écorce qui devient concave, car les cernes tendent à se redresser en se contractant.',
    },
  },
  {
    id: 'bow',
    category: 'defects',
    term: { en: 'Bow', pt: 'Arqueamento', fr: 'Flèche de face (planche arquée)' },
    definition: {
      en: 'Warp along the length, with the face curving like a ski. The board rocks end to end on a flat surface.',
      pt: 'Empeno no comprimento, com a face curvada como um esqui. A peça balança de ponta a ponta numa superfície plana.',
      fr: 'Déformation en longueur, la face courbée comme un ski. Posée sur une surface plane, la planche bascule d’un bout à l’autre.',
    },
  },
  {
    id: 'crook',
    category: 'defects',
    term: { en: 'Crook', pt: 'Encurvamento', fr: 'Flèche de chant (planche cambrée)' },
    definition: {
      en: 'Warp along the length in the plane of the face, so the edge is curved like a banana. It often comes from stress in the tree.',
      pt: 'Empeno no comprimento no plano da face: a borda fica curva como uma banana. Vem muitas vezes de tensões na árvore.',
      fr: 'Déformation en longueur dans le plan de la face : le chant est courbé comme une banane. Elle vient souvent des tensions dans l’arbre.',
    },
  },
  {
    id: 'twist',
    category: 'defects',
    term: { en: 'Twist (wind)', pt: 'Torcimento', fr: 'Gauchissement (planche voilée, vrillée; gauche)' },
    definition: {
      en: 'The four corners no longer lie in one plane, like a propeller. Sight across two winding sticks to see it.',
      pt: 'Os quatro cantos já não ficam no mesmo plano, como uma hélice. Aparece ao olhar por cima de duas réguas paralelas.',
      fr: 'Les quatre coins ne sont plus dans un même plan, comme une hélice. On le voit en visant par-dessus deux règles à dégauchir.',
    },
  },
  {
    id: 'shrinkage',
    category: 'defects',
    term: {
      en: 'Tangential vs radial shrinkage',
      pt: 'Retração tangencial e radial',
      fr: 'Retrait tangentiel et retrait radial',
    },
    definition: {
      en: 'Wood shrinks about twice as much along the rings (tangential) as across them (radial), and almost not at all in length. So a quartersawn board moves less in width and cups less than a flat-sawn one.',
      pt: 'A madeira contrai cerca de duas vezes mais ao longo dos anéis (tangencial) do que através deles (radial), e quase nada no comprimento. Por isso a peça radial varia menos na largura e encanoa menos que a tangencial.',
      fr: 'Le bois se contracte environ deux fois plus le long des cernes (tangentiel) qu’en travers (radial), et presque pas en longueur. Une planche sur quartier varie donc moins en largeur et tuile moins qu’une planche sur dosse.',
    },
  },

  // ─────────────────────────────────────────────────────────────── TOOLS
  {
    id: 'hand_plane',
    category: 'tools',
    term: { en: 'Hand plane', pt: 'Plaina manual', fr: 'Rabot' },
    definition: {
      en: 'A hand tool with an iron set in a sole that shaves the wood flat. A sharp iron, a fine set and a tight mouth reduce tear-out.',
      pt: 'Ferramenta manual com uma lâmina presa numa base que corta a madeira em lascas finas. Lâmina afiada, corte fino e boca fechada reduzem o arrancamento.',
      fr: 'Outil à main dont le fer, fixé dans une semelle, enlève un copeau pour aplanir le bois. Un fer affûté, une passe fine et une lumière serrée limitent les arrachements.',
    },
  },
  {
    id: 'jointer_planer',
    category: 'tools',
    term: {
      en: 'Jointer / thickness planer',
      pt: 'Desempenadeira / desengrossadeira',
      fr: 'Dégauchisseuse / raboteuse',
    },
    definition: {
      en: 'The jointer flattens a face and squares an edge; the planer then makes the other face parallel at a set thickness. On the jointer the grain should run down toward the back of the machine; on the planer it should rise toward the back of the piece.',
      pt: 'A desempenadeira aplaina uma face e esquadreja um canto; a desengrossadeira deixa a outra face paralela na espessura desejada. Na desempenadeira o veio deve descer para o fundo da máquina; na desengrossadeira deve subir para a traseira da peça.',
      fr: 'La dégauchisseuse dresse une face et un chant d’équerre; la raboteuse met ensuite l’autre face parallèle à l’épaisseur voulue. À la dégauchisseuse, « le fil doit descendre vers l’arrière de la machine »; à la raboteuse, « le fil doit monter vers l’arrière de la pièce ».',
    },
  },
  {
    id: 'card_scraper',
    category: 'tools',
    term: { en: 'Card scraper', pt: 'Raspador (ciclo)', fr: 'Racloir (grattoir)' },
    definition: {
      en: 'A thin steel plate with a burr that takes fine shavings in any direction. It is the tool of choice on reversing or curly grain.',
      pt: 'Uma chapa fina de aço com rebarba que tira lascas finas em qualquer sentido. É a ferramenta certa para grã reversa ou ondulada.',
      fr: 'Une mince lame d’acier dont le morfil lève de fins copeaux dans n’importe quel sens. C’est l’outil tout désigné pour le fil contrarié ou ondé.',
    },
  },
  {
    id: 'hand_lens',
    category: 'tools',
    term: { en: 'Hand lens (10×)', pt: 'Lupa de bolso (10×)', fr: 'Loupe de poche (10×)' },
    definition: {
      en: 'A small magnifier for reading pores, rays and parenchyma on an end grain freshly cut with a chisel, knife or plane; wetting it helps. (In French, loupe also means burl.)',
      pt: 'Uma pequena lente de aumento para ver poros, raios e parênquima num topo recém-cortado com formão, faca ou plaina; molhar ajuda.',
      fr: 'Petite loupe grossissante pour lire pores, rayons et parenchyme sur un bout fraîchement recoupé au ciseau, au couteau ou au rabot; le mouiller aide. Attention : « loupe » désigne aussi une excroissance du tronc.',
    },
  },
]
