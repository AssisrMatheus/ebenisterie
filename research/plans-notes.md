# Notes d'étude : Interprétation de plans (module du jeu 3D)

Sources consultées dans la Visionneuse de Médiathèque+. Numéros de page = pages **imprimées**.
- **C2** = 5352-02 *Interprétation de plans* (source principale, lue au complet, p. 1-175).
- **C3** = 5352-03 *Relevé de mesures et calculs* (liste de débit seulement).
- **C6** = 5352-06 *Assemblage de meubles* (noms de composants, coulisses).

Notes personnelles paraphrasées. Les citations courtes sont entre guillemets.

---

## EN summary: conventions our renderer must follow

1. **Projection: North-American (third-angle) layout only.** C2 p. 43 and 53 describe the "unfolded glass box" (cube de référence) and say this is used "au Québec et partout en Amérique du Nord". The European layout is shown only so students can recognise it (exercise 2.4).
2. **View layout, relative to the front view (Face):** Dessus **above**, Dessous **below**, Droite **to the right**, Gauche **to the left**, Arrière **at the far left, left of Gauche** (fig. 2.9 C, p. 43). The top, front and bottom views line up vertically and share the width. The rear, left, front and right views line up horizontally and share the height. Thin *lignes de rappel* (projection lines) connect them.
3. **Default furniture set = Face + Dessus + Côté droit** (p. 46-48). Use the right side, not the left ("il est d'usage courant de projeter le côté droit", p. 41). Draw 4 views for asymmetric furniture, and 1 or 2 views for simple parts (a 1-view part gets a thickness note).
4. **Line weights (3 levels, p. 68-72):** visible edges = **medium solid**. Hidden edges = **thin dashed** (equal dashes, gaps shorter than the dashes). Cut contours in a section = **thick solid** (the heaviest line). Hatching, dimension lines and extension lines = **thin solid**. Centre/symmetry axis = **thin chain line** (long-short). Phantom line (open position of a door or drawer) = **long-short-short**. Break line = **medium, with a ~2 mm zigzag notch**, or irregular freehand.
5. **Cutting-plane line:** very thick, either chain or solid. The arrows at its ends show the viewing direction. Label it with a **double capital letter** (A-A, B-B), and title the view "Coupe AA". The book sometimes draws only the ends of the line (fig. 2.31, 2.42).
6. **Arrowheads:** the book labels **arrowheads "Ébénisterie"** and **oblique ticks "Architecture (recommandés)"**. Dots are a third option (fig. 3.2, p. 80). Every shop drawing in the guide (fig. E.3, 3.28-3.30) uses filled arrowheads. **Use arrowheads.**
7. **Extension lines:** start with a **2 mm gap** from the object, run **~3 mm past** the dimension line, and are never broken where they cross outlines (p. 80).
8. **Dimension text:** centred on the dimension line and written above it. Vertical dimensions are rotated so they read from the right. Notes and angle values are always horizontal (p. 81-87).
9. **Units: imperial inches are the norm on furniture drawings**, e.g. `15 1/4 po` or `3/4"`. Metric (mm, written with no unit) is for institutional and commercial work (p. 25-26, 82). Feet and inches: `5'–2"`, or everything in inches (`100"`). Dual units: mm above the line, imperial in parentheses below it (fig. 3.9). Metric uses a decimal comma and a space as thousands separator (`11 500`).
10. **Diameter:** `Ø 10` / `DIA 10` in metric (symbol before), `4" Ø` / `4" DIA` in imperial (symbol after). Circles are never dimensioned by radius. **Radius:** `R 90` in metric, `3" R` in imperial. A changed dimension no longer to scale gets `N.A.E.` or `~` (p. 83, 88-89).
11. **Hatch patterns** (thin lines, fig. 2.41, p. 62): **bois de bout** = concentric growth-ring arcs plus short random strokes. **Bois de fil** = long slightly wavy parallel lines along the grain. **Contreplaqué** = a few straight parallel lines (plies). **Aggloméré de particules** = scattered small ×. **Aggloméré de fibres (MDF/masonite)** = stippled dots of mixed sizes. **Métal** = uniform 45° lines. **Verre** = groups of 2-3 short diagonal strokes. **Plastique** = 45° lines crossed by horizontals. **Nid d'abeille** = hexagons (end) or vertical lines (side).
12. **Section drawing:** cut surfaces get thick outlines plus hatching. Visible edges behind the plane are medium lines. Hidden lines appear only if they add clarity (p. 61).
13. **Half-section:** allowed for symmetric pieces. The axis is marked **LC** or with the symmetry symbol (two short strokes crossing the axis end) (p. 63, 71, 107).
14. **Cutting-list order: Épaisseur × Largeur × Longueur**, with length always along the grain (C2 p. 90, C3 p. 18). Title block (cartouche) in the **bottom-right corner**. On shop drawings it holds project title, client, scale and date (p. 22-24).
15. **Scales:** metric 1:1, 1:2, 1:10, 1:20. Imperial "SIZE" scales (fraction of an inch = 1 inch) are the most used in cabinetmaking. Exercises use 1/2 and 1/4 (p. 26-29, 33-36).

---

## 1. Projection orthogonale et types de dessins

### Méthode
- La projection à vues multiples (projection orthogonale) montre chaque face séparément, « deux dimensions à la fois » (C2 p. 37). Les dessins en projection oblique, axonométrique (isométrique) ou en perspective « ne peuvent donc pas servir à la fabrication de l'objet », car aucune dimension n'y est en vraie grandeur (p. 37, fig. 2.1).
- Pour une vue, le plan de projection est **parallèle** à la face et les projetantes lui sont perpendiculaires. C'est la réponse à l'exercice 2.1 #1 : « Parallèle » (corrigé p. 166).
- **Cube de référence** (p. 42-43, fig. 2.9) : six plans de projection forment une boîte autour de l'objet. « Le plan de projection est toujours placé entre l'observateur et l'objet », donc le côté droit de l'objet se projette sur le côté droit du cube, etc. On « déplie » ensuite le cube sur un seul plan. Ce principe est celui du **troisième dièdre**, même si le livre n'emploie jamais les mots « dièdre », « méthode américaine » ou « européenne ».
- **Modes de disposition des vues** (p. 53-54) : le mode du cube déplié est « utilisé ici au Québec et partout en Amérique du Nord ». En Europe, on fait plutôt pivoter l'objet. Les vues sont alors inversées : « La vue du côté gauche se trouve à droite et la vue de dessus se trouve en dessous de la vue de face. » Les plans que l'élève lira « seront établis selon le système nord-américain ».
- **Symbole du système** (fig. 2.26, p. 54) : un tronc de cône vu de face (deux cercles concentriques) et de côté (trapèze). En *système nord-américain*, les cercles sont à gauche et le trapèze à droite, petite base vers la droite. En *système européen*, c'est l'inverse : trapèze à gauche, cercles à droite. Réponses de l'exercice 2.4 : a) européen, b) nord-américain, c) nord-américain, d) européen (corrigé p. 169).

### Noms des vues (p. 40-42, fig. 2.7-2.8)
| Vue | Autre nom | Dimensions montrées |
|---|---|---|
| Vue de face | **élévation** (« vue en élévation ») | hauteur et largeur |
| Vue de côté (droit) | **profil** (« vue de profil ») | profondeur et hauteur |
| Vue de dessus | **plan** (« vue en plan ») | largeur et profondeur |
| Vue du côté gauche, vue de dessous, vue arrière | aucun | (rarement dessinées) |

- Chaque dimension apparaît dans deux vues : hauteur = face + côté ; profondeur = côté + dessus ; largeur = face + dessus (p. 50).
- Une surface inclinée n'est en vraie grandeur que sur la vue parallèle à cette surface (fig. 2.8, surface J, p. 42).

### Disposition sur la feuille (fig. 2.9 C « Déployé », p. 43)
```
              [Dessus]
[Arrière] [Gauche] [Face] [Droite]
              [Dessous]
```
- Les vues de dessus, de face et de dessous « ont la même longueur et sont alignées verticalement ». Les vues arrière, de gauche, de face et de droite « ont la même hauteur, et sont alignées horizontalement ». Les **lignes de rappel** prolongent les contours d'une vue à l'autre (p. 43).
- La figure 2.13 (p. 46) reprend cette disposition avec les étiquettes « Dessus / Côté gauche, Face, Côté droit, Arrière / Dessous ».

### Choix des vues pour un meuble (p. 46-49)
- « Par convention, la vue arrière est éliminée de même que les vues du dessous et du côté gauche. Pour le dessin d'un meuble, les vues nécessaires sont donc les vues de **face, du dessus et du côté droit** » (p. 46).
- On dessine plus de trois vues pour un meuble **asymétrique**, par exemple un bureau avec des tiroirs d'un seul côté (fig. 2.14, 2.15 « Quatre vues d'un bureau », p. 47).
- Une ou deux vues suffisent pour les objets simples. Avec une seule vue, une note donne l'épaisseur (ex. « Plaque d'acier 250 × 300 × 25 d'épaisseur », fig. 2.16). Avec deux vues, on prend face + côté droit **ou** face + dessus (fig. 2.17, p. 48).
- Sur les grands projets, les trois vues peuvent être sur des **pages séparées** (p. 49).
- La vue de face « est celle qui décrit le plus la forme de l'objet » (p. 49).
- Dans une énumération de lettres, on saute parfois le **I** pour éviter la confusion avec le chiffre 1 (A, B, C … H, J, K, p. 50).

### Types de plans (ch. 1, p. 1-4, 15-21)
- **Plans d'architecture** : façades, étages, fondations. L'ébéniste s'en sert pour les dimensions d'une cuisine, de boiseries ou d'un escalier (p. 15-16).
- **Plans d'aménagement intérieur** : disposition des armoires, hauteur des boiseries. On y trouve parfois des vues 3D destinées au client, « pas utiles pour l'ébéniste » (p. 17).
- **Dessins d'atelier** : « les principaux outils de l'ébéniste ». Ils donnent les dimensions, les matériaux, les assemblages et la quincaillerie, et servent à l'analyse de faisabilité et à la transmission de l'information (p. 18). Le mot **épure** désigne un dessin en taille réelle sur lequel on peut mesurer (p. 18).
- Tous ces plans se classent en secteurs commercial, institutionnel ou résidentiel (p. 4, 21).
- **Termes absents du guide** : *dessin d'ensemble*, *dessin de détail*, *plan d'atelier* (le guide dit « dessin d'atelier »), *fiche de débit* (le guide dit « liste de débit »). On trouve en revanche « **Vue en éclatée** » (fig. 3.27, p. 96) et « vue en perspective » (fig. 2.14).

### Dessins figuratifs (ch. 5, croquis, p. 113-121)
- **Projection oblique** : la face est en vraie grandeur et les fuyantes sont à un angle quelconque. **Cavalière** = fuyantes à 45° sans réduction. **Cabinet** = réduction de moitié sur la profondeur, « utilisée pour dessiner des meubles ». Autres réductions possibles : 3/4, 5/8, 1/2, 3/8 (p. 114-116).
- **Isométrique** : trois angles de 120° et axes obliques à 30°. On peut appliquer une réduction de 80 % (échelle isométrique), mais on l'ignore en croquis (p. 116).
- **Dimétrique** : deux angles égaux, par ex. 130°. **Trimétrique** : trois angles différents (p. 117).
- **Perspective** (projection conique) à 1, 2 ou 3 points de fuite. La perspective à 1 point sert surtout en architecture d'intérieur (cuisine). À 2 points, on place les points de fuite à environ 1/3-2/3 pour privilégier la façade (p. 117-120).
- Les croquis les plus utilisés sont les projections orthogonales et isométriques (p. 120).
- Étapes d'un croquis isométrique (fig. 5.26, p. 135) : observer, choisir les vues, lignes de base à 30°, dimensions hors tout (**boîte capable** ou méthode par sections), lignes principales, détails, lignes définitives, mise au propre.

---

## 2. Les traits normalisés (« l'alphabet du dessin d'atelier », p. 68-72)

- Les traits sont définis par la CSA et l'ANSI. Il y a **trois épaisseurs : fort (gras), moyen, fin**, et « c'est le contraste des lignes qui donne de la clarté au dessin » (p. 68).
- Quatre formes de base (fig. 2.50) : **trait continu** ; **trait interrompu** (« tirets égaux », espace plus court que le tiret et constant) ; **trait mixte** (tirets longs et courts) ; **trait brisé** (« encoche d'environ 2 mm au centre du trait »).

| Ligne | Aspect | Usage | Réf. |
|---|---|---|---|
| Contours et arêtes visibles | **trait continu moyen** | toutes les arêtes vues | p. 68, fig. 2.51 |
| Contours et arêtes cachés | **trait fin interrompu** | détails non visibles | p. 69, fig. 2.52 |
| Contours coupés | **trait fort continu** (« le plus épais ») | pièces tranchées par le plan de coupe | p. 69, fig. 2.53 |
| Hachures | **traits fins** | surface coupée et nature du matériau | p. 70, fig. 2.54 |
| Ligne de plan de coupe | mixte ou continue, **très large**, flèches aux bouts | endroit de la coupe et sens d'observation | p. 70, fig. 2.55 |
| Ligne d'axe | **trait mixte fin** (long-court). Continu si l'objet est petit | axe de symétrie, centre de trou ou de cylindre | p. 71, fig. 2.56 |
| Axe de symétrie | ligne d'axe marquée **LC** ou surmontée du symbole de symétrie | dessiner une demi-vue ou une demi-coupe | p. 63, 71, fig. 2.57 |
| Ligne de brisure | **trait moyen** avec zigzag, ou trait irrégulier moyen | couper une partie non pertinente | p. 72, fig. 2.58 |
| Ligne fantôme (pièce mobile) | trait mixte « **un trait long suivi de deux traits courts** » | porte ou tiroir en position ouverte (souvent sur la vue de dessus) | p. 75, fig. 2.62 |
| Ligne de cote, ligne d'attache | trait fin continu | voir § 3 | p. 79-80 |
| Ligne de rappel | fine | relie les vues entre elles | p. 43 |
| Ligne de repère (de renvoi, d'annotation) | fine, portion horizontale puis oblique, flèche ou point | relie une note ou une cote à la pièce | p. 83-86 |
| Coupe locale | limitée par un « trait large tracé irrégulièrement à main levée » | petite zone ouverte dans une vue extérieure | p. 64 |

- Corrigé 2.7 (p. 171) : les largeurs de trait sont a) contours visibles = trait moyen, b) arêtes cachées = trait fin, c) lignes d'axe = trait fin, d) arêtes coupées = trait gras, e) hachures de bois de bout = trait fin.
- **Pièces mobiles en architecture** (p. 73-74) : en élévation, un triangle indique l'ouverture. La pointe marque l'axe de rotation et le côté opposé la poignée (c'est l'inverse en Europe). En plan, un arc de cercle montre le mouvement. La « main » de la porte (MG/MD) se lit du côté des charnières, vu de l'extérieur.

---

## 3. La cotation (ch. 3, p. 79-100 ; ch. 5, p. 147-155)

### Éléments (fig. 3.1, p. 79)
Ligne d'attache, ligne de cote, tête de ligne, cote (la valeur) et ligne de repère.
- **Ligne de cote** : trait fin, parallèle au contour coté, entre deux lignes d'attache (p. 79).
- **Têtes de ligne** (fig. 3.2, p. 80) : A) **têtes de flèche**, étiquetées « Ébénisterie » ; B) **traits obliques**, « recommandés », étiquetés « Architecture », inclinés vers la droite dans le sens de lecture ; C) petits **cercles noircis**. Les dessins d'atelier du guide (fig. E.3, 1.5-1.6, 3.28-3.30, 4.12) utilisent des flèches. Plusieurs figures didactiques du ch. 3 (3.3-3.10) utilisent des traits obliques.
- **Ligne d'attache** (p. 80) : trait fin continu qui commence **à 2 mm** du contour, même à l'intérieur d'une vue, n'est **pas interrompu** quand il croise un contour, et **dépasse la ligne de cote d'environ 3 mm**. Une **ligne d'axe** peut servir de ligne d'attache pour situer des centres de trous (fig. 3.4) ; elle devient continue hors du contour. Une **ligne de contour** peut aussi servir de ligne d'attache pour éviter les attaches trop longues (fig. 3.5, p. 81).
- **Cotes** : valeurs inscrites « en traits forts », claires et lisibles, **au centre** de la ligne de cote (fig. 3.6). Si la ligne est trop courte, la valeur va à l'extérieur des lignes d'attache (fig. 3.7, p. 81). Les cotes verticales se lisent depuis la droite.

### Unités et écriture des valeurs (p. 25-26, 82)
- Le guide pose le **millimètre** comme unité de base du dessin : on écrit « 100 », sans « mm ». Les autres unités s'écrivent (« 1 m »). Au Québec, on met une virgule décimale (« 0,4 mm ») et une espace entre les groupes de trois chiffres (« 11 500 ») (p. 26, 82).
- Pourtant, « le système impérial est encore très utilisé dans la réalisation de plans de meubles parce que les matériaux de fabrication sont vendus dans ce système ». Le SI sert plutôt aux plans institutionnels et commerciaux. « Il faut donc être en mesure d'utiliser aisément les deux systèmes » (p. 25). **Tous les dessins d'atelier de meubles du guide sont en pouces** (« 15 1/4 po », « 3/4" »).
- En impérial, pieds et pouces sont séparés par un tiret : **5'–2"**. On écrit 5'–0" s'il n'y a pas de pouces et 3" s'il n'y a pas de pieds. « En ébénisterie, les pieds sont parfois transférés seulement en pouces » : 8'-4" s'écrit 100" (p. 82).
- Deux systèmes à la fois : métrique **au-dessus** de la ligne de cote, impérial **entre parenthèses dessous**, ex. 990 / (3'–3") (fig. 3.9, p. 82).
- Un pouce se divise jusqu'en 64 parties. Conversions de la fig. 1.10 : 1 po = 25,4 mm, 1 pi = 12 po, 1 vg = 36 po (p. 25-26).

### Formes particulières (p. 83-89, 148-150)
- **Cote hors échelle** : « N.A.E. » (non à l'échelle) ou symbole « ~ » sous la cote (fig. 3.10, p. 83).
- **Notes générales** : dans le coin inférieur droit, près du cartouche (matériau, finition, cotes répétées). **Notes locales** : reliées à un détail par une ligne de repère (quincaillerie, type de vis). Les notes s'écrivent toujours à l'horizontale (p. 83).
- **Angles** : ligne de cote en arc centré sur le sommet, valeur à l'horizontale (fig. 3.16, p. 87). On peut aussi donner deux coordonnées (hauteur et distance), sans ajouter l'angle, « superflu » (fig. 3.17, p. 88). La longueur d'une surface inclinée se cote sur la vue où elle est en grandeur réelle.
- **Diamètres** : « On ne cote jamais un cercle par son rayon. » En métrique, Ø 10 ou DIA 10 ; en impérial, 4" DIA ou 4" Ø. Le diamètre est souvent donné en note avec une ligne de repère dont la flèche touche le cercle et pointe vers son centre (p. 86, 88).
- **Rayons** : R devant la valeur en métrique, après en impérial. Ligne de cote à flèche du centre vers l'arc (côté concave). Côté convexe si l'arc est petit. Si le centre n'est pas sur la feuille, la ligne de repère a une **brisure** (fig. 3.19, p. 89). **RS** = rayon sphérique, **S** = diamètre sphérique (p. 150).
- **Trous oblongs** : longueur, largeur et position, ou R = moitié de la largeur (p. 149). Position d'un trou : par rapport à une surface usinée ou au centre d'un autre trou (fig. 5.41, p. 148).
- **Cotation isométrique** : lignes d'attache dans le prolongement des surfaces, lignes de cote parallèles aux plans isométriques (p. 154).
- Le guide ne parle **pas** de *tolérances*, de *cotes en chaîne* ni de *cotes de position* par ces noms, et n'utilise pas l'abréviation « typ. ». « Hors tout » n'apparaît qu'au ch. 5 (dimensions hors tout de la boîte capable, p. 135-138). « Chaque entreprise a son style de cotation » (p. 148).

### Lecture des cotes (p. 90-94)
- Les cotes lues servent à établir la **liste de débit**, puis la quantité de matériel (p. 90).
- **Cote déduite par addition** : 300 + 150 + 150 = 600 (fig. 3.20). « Il faut généralement éviter de prendre une dimension en mesurant directement sur le plan », car le plan a pu être réduit en photocopie. Si on n'a pas le choix, on vérifie d'abord l'échelle sur une cote connue (p. 90).
- **Bois massif** : trois dimensions (longueur, largeur, épaisseur), qui servent au calcul en pmp. « La longueur est toujours mesurée dans le sens du fil du bois, même si elle est plus petite que la largeur » (p. 90). Exemple de la fig. 3.21 : « Ép. : 1" Larg. : 3" Long. : 12" » (p. 91).
- **Panneau dérivé** : l'épaisseur standard est donnée en note (« Contreplaqué 3/4" »). On le calcule en surface. Si le panneau a un sens décoratif, la longueur suit ce sens (p. 92).
- **Assemblages** : il faut ajouter les tenons. Fig. 3.23 : traverse = 17" + 1" + 1" = 19". Un montant intermédiaire assemblé par goujons n'a rien à ajouter, soit 15-1/4" (p. 93). Les usinages (ex. plate-bande) ne vont pas dans la liste de débit, mais on les relève (p. 94).
- Ordre des dimensions : « invariable, soit l'épaisseur, la largeur et la longueur », ex. 1 3/8 po × 10 5/8 po × 24 po (C3 p. 18).

### Échelles (p. 26-29)
- Les règles servent à mesurer, « non pas à tracer des lignes ». En meubles, on utilise la règle d'architecte (impériale) et la règle métrique (p. 26).
- Métrique : **1:1, 1:2, 1:10 ou 1:20** (grandes bibliothèques, escaliers, cuisines). 1:2 = demi-grandeur (p. 26). La règle triangulaire porte aussi 1:25, 1:50, 1:75, 1:100 et 1:125 (fig. 1.11).
- Impérial : l'échelle 1/4 signifie **1/4 po = 1 pi–0 po**, pas « quatre fois plus petit ». La **contre-échelle** au bout de la règle donne les pouces. L'échelle 16 = grandeur nature (1/16 po par graduation) (p. 27-29). « En ébénisterie […] ce sont les échelles **SIZE** qui seront le plus utilisées », où chaque unité vaut 1 po (p. 29).
- Exercices : trouver l'échelle d'une traverse, d'une mortaise ou d'une queue d'aronde (réponses 1/4, 3/4, 1/2, corrigé p. 166) ; coter un tenon-mortaise à l'échelle 1/2 et un banc à l'échelle 1/4 (p. 33-36).

---

## 4. Les coupes et sections (p. 55-67)

- **Principe** : on coupe mentalement le meuble et on retire une partie. Les détails intérieurs deviennent visibles en traits continus, et la surface coupée reçoit le symbole du matériau (p. 55, fig. 2.29).
- **Plan de coupe et flèches** : une coupe montre une seule partie. Une vue adjacente porte la ligne de plan de coupe. Les têtes de flèche indiquent la partie dessinée et le sens d'observation. Exemples : flèches vers l'arrière, on dessine la partie arrière (p. 56) ; flèches vers la gauche sur la vue de dessus, on dessine la partie gauche, placée à la vue du côté droit (fig. 2.30) ; flèches vers le bas sur la vue de face, la vue de dessus montre la partie inférieure (coupe horizontale, fig. 2.32, p. 57).
- On peut ne tracer que le début et la fin de la ligne (fig. 2.31, p. 57).
- **Identification** : « toujours » par une **double lettre majuscule** ou par un chiffre. Le titre reprend les lettres : ligne A…A, vue « Coupe AA » (p. 59). En architecture, le repère est un cercle divisé avec un triangle noirci pour le sens d'observation : n° de la coupe, page de la ligne de coupe, page de la vue (fig. 2.36, p. 59 ; fig. 4.9, p. 109).
- **Types de coupes** :
  - **Coupe complète** : horizontale (remplace la vue de dessus, fig. 2.32-2.33) ou verticale. Verticale **longitudinale** (A-A, dans la plus grande longueur) ou **transversale** (B-B, perpendiculaire) (fig. 2.34, p. 58).
  - **Coupe brisée à plans parallèles** : plusieurs plans parallèles, par ex. à travers le tiroir et la porte (fig. 2.42, p. 62-63).
  - **Demi-coupe** : pour un élément symétrique, une moitié en coupe et l'autre en élévation, séparées par une ligne d'axe LC (fig. 2.43, p. 63). Exemple de la table de chevet : fig. 1.6 / 3.29, « Demi-coupe vue de face ».
  - **Section sortie** : on dessine seulement la surface dans le plan de coupe (la « section »), directement sur la vue, par ex. le profil d'une moulure de cadre (fig. 2.44, p. 64). Le guide ne dit pas « section rabattue ».
  - **Coupe locale** : petite zone délimitée par un trait large irrégulier à main levée (fig. 2.45, p. 64).
  - Coupe du dessus mixte : « moitié coupée au niveau de la porte et moitié coupée au niveau du tiroir » (fig. 3.30, p. 98).
- **Tracé d'une vue en coupe** (fig. 2.40, p. 61) : A) surfaces dans le plan seulement (coupe incomplète) ; B) on ajoute les lignes visibles derrière le plan ; C) surfaces coupées en **traits gras**, surfaces non coupées derrière en **traits moyens** (« contraste évident ») ; D) hachures. Les détails cachés n'apparaissent que s'ils ajoutent de la clarté.
- **Symboles des matériaux** (fig. 2.41, p. 62, tracés en trait fin) :
  | Matériau | Motif |
  |---|---|
  | **Bois de bout** | arcs concentriques de cernes (centre hors du cadre) et petits traits obliques épars |
  | **Bois de fil** | longues lignes parallèles légèrement ondulées, dans le sens du fil |
  | **Contreplaqué** | quelques lignes droites parallèles espacées (plis) |
  | **Aggloméré de particules** | petits « × » épars |
  | **Aggloméré de fibres** (MDF, panneau dur) | pointillé de points de grosseurs variées |
  | **Métal** | hachures droites régulières à 45° |
  | **Verre** | groupes de 2-3 petits traits obliques aux coins |
  | **Plastique** | hachures à 45° croisées de lignes horizontales |
  | **Nid d'abeille (aéronautique)** | bout : hexagones ; côté : lignes verticales |
- **Le sens du fil dans une coupe** : une pièce de bois tranchée **perpendiculairement au fil** (bout d'une traverse, section d'un pied) reçoit le symbole **bois de bout**. Une pièce tranchée **dans le sens du fil** (dessus coupé en long) reçoit les lignes ondulées **bois de fil**, parallèles à la longueur. Le guide n'énonce pas cette règle en toutes lettres, mais les noms des symboles l'impliquent. Sur la fig. 2.40 D, les bouts de traverses coupés sont hachurés, et sur la fig. 3.28 les panneaux de mélamine coupés sont pointillés (aggloméré).
- Exercice 2.6 #1, réponse : « Bois de bout, Contreplaqué, Aggloméré de particules, Bois de fil » (corrigé p. 170).

---

## 5. Liste de débit, cartouche, repères

### Liste de débit (le guide ne dit ni « nomenclature » ni « fiche de débit »)
- Colonnes de C2, fig. 3.31 (p. 98), avec le corrigé p. 173 : **Description | Matériau | Quantité | Épaisseur (po) | Largeur (po) | Longueur (po)**. Lignes de la table de chevet en mélamine 5/8 : Traverses hautes (2, 5/8 × 3" × 14-3/4"), Fond, Coup de pied, Côtés (2, 5/8 × 13-3/8" × 23"), Porte, Façade de tiroir, Face et dos caisson de tiroir, Côtés caisson de tiroir, Fond de tiroir, Dos (panneau dur « masonite » 1/4, 15-1/2" × 20").
- Synthèse C2 (p. 162) : Description | Quantité | Épaisseur | Largeur | Longueur, pour Dessus, Pattes, Traverse, Clés.
- C3 p. 90-91 : on relève d'abord les **dimensions finies** sur le plan. Les pièces identiques sont jumelées (ex. quatre pattes). On calcule ensuite les **dimensions brutes** : longueur + 1/2 à 1 po, largeur + 1/4 à 1/2 po, épaisseur = standard de planche le plus proche + 1/4 po (3/4 fini donne du 4/4). Colonnes de l'exemple fig. 3.4 : Pièces | finies (Longueur, Largeur, Épaisseur) | brutes (Longueur, Largeur, Épaisseur) | Quantité | pmp. **Attention** : ce tableau met la longueur en premier, contrairement à la règle É × L × L de C3 p. 18.
- C3 fig. 3.9 (p. 96) : Qté | Nom de la pièce | Matériau | Épaisseur | Largeur | Longueur (finies, puis brutes). Pour les panneaux, pas de dimensions brutes : on inscrit le **nombre de panneaux** (p. 94). Un **plan de débitage** place les pièces sur une feuille de 4 × 8 pi, avec leurs noms ou codes (fig. 3.8, p. 94).
- C3 fig. S.2 (p. 106) : Nom de la pièce | Dim. finies | Dim. brutes | Matériau | Qté | Déb. | pmp | pms. Pièces : Dessus, Pied, Dos, Traverse avant haut, Traverse avant bas, Côté, Tablette, Côté de tiroir, Dos de tiroir, Façade de tiroir, Fond de tiroir.

### Cadre et cartouche (p. 22-24)
- **Cadre** : marge libre de tout dessin. La CSA recommande **10 mm, et 20 mm du côté relié** (A4, A3), ou 20 et 40 mm pour les grands formats (fig. 1.7). « Aucune information ne doit se trouver au-delà du cadre » (p. 25).
- **Cartouche** : rectangle dans le **coin inférieur droit** de la feuille. En A4, il occupe tout le bas de la feuille. Contenu (fig. 1.8) : nom du client, titre du projet, titre du dessin, firme (nom et adresse), personnes qui ont dessiné et vérifié avec les dates, n° de projet, **n° de feuille / total** (ex. « 4 DE 26 »), **échelle**. Au-dessus du cartouche se trouvent la légende, les sceaux, les révisions (n°, date, objet) et les notes. Exemple de la fig. 1.8 : « PLAN NO : 1218-8201-S4 », « ÉCHELLE : 1:200 », « ÉLÉVATION AVANT ».
- Sur un **dessin d'atelier**, le cartouche est plus simple : « titre du projet, nom du client, échelle et date » (p. 24 ; corrigé 1.3 #4). Les dessins d'atelier du guide portent aussi « Dessin : [nom] » et « MàJ : [saison année] » (fig. E.3, 4.12).
- Le programme demande de « confirmer l'exactitude de la version du plan » (p. V ; activité p. 33 : trouver version, dessinateur, échelle, client, projet).

### Repères et renvois
- **Lettres repères sur les pièces** : dans la fig. E.3 (p. 4), des lettres cerclées sur les vues renvoient à une légende : « A : Dessus / B, C, D, E : Traverses / F : Fond / G : Pieds / H : Supports / I : Blocs de retenue pour porte ». Des lettres servent aussi à identifier des composants ou sections (p. 50). Le guide ne présente pas de « bulles numérotées » de nomenclature au sens ISO.
- **Bulles** (p. 109-110) : cercle qui « extirpe » une zone pour la redessiner plus grande, « à la manière d'une loupe » (fig. 4.10-4.12). Sur la fig. E.3, le repère de détail est un cercle divisé (« 1 » et « 46/46 »).
- **Renvois de coupe** (fig. 4.9, p. 109) : n° de coupe ou de détail et n° de page. **Renvoi aéronautique** : triangle avec un chiffre qui renvoie à une note (fig. 4.13, p. 111).
- **Bordereau des portes** en architecture : renvoi du symbole de porte au bordereau (fig. 4.1, p. 102).

---

## 6. Vocabulaire des pièces de meuble

### Composants nommés dans le corrigé de l'exercice E.1 (vue éclatée d'une table de chevet, fig. E.5, p. 6 ; corrigé p. 164)
Dessus · Dos · Fond · Tablette · Porte · Panneau de porte · Montant droit de porte · Traverse basse de porte · Panneau de côté · Traverse arrière de côté · Traverse basse de côté · Plinthe de côté · Plinthe de façade · Plinthe (ou base) · Traverse haute de façade · Traverse intermédiaire de façade · Traverse basse de façade · Montant droit de façade · Tiroir · Façade de tiroir · Côté de tiroir · Dos de tiroir · Fond de tiroir.

### Lexique « Terminologie relative au mobilier » (C2 p. 5, définitions paraphrasées)
- **Abattant** : porte qui s'ouvre à l'horizontale et sert de support ; aussi un panneau de table basculant.
- **Affleurer** : mettre deux éléments au même niveau.
- **Alaise (alèse)** : pièce posée sur le pourtour d'un panneau pour l'élargir ou cacher son chant.
- **Allonge (rallonge)** : panneau qui agrandit une table.
- **Arasement** : surface de chaque côté du tenon.
- **Bâti** : « ossature, le squelette du meuble ».
- **Ceinture** : « ensemble de pièces horizontales situées sur un même niveau, sous le dessus d'une table ou d'un siège ».
- **Chanfrein** : biseau à 45° sur une arête, souvent décoratif.
- **Charnière** : deux pièces, le plus souvent en métal, jointes par un axe, pour ouvrir une porte.
- **Corniche** : « moulure en saillie […] dans sa partie haute ».
- **Coulisseau** : petite pièce de bois qui permet le coulissage d'un tiroir.
- **Couvre-joint** : pièce entre deux portes qui cache le jeu.
- **Crémaillère** : pièces qui permettent de régler la hauteur des tablettes.
- **Emboîture** : traverse assemblée ou rainurée en bout d'un panneau pour tenir les planches.
- **Entretoise** : « pièce de bois reliant les pieds d'une table ou d'un siège dans sa partie basse ».
- **Épaulement** : partie entaillée d'un tenon.
- **Feuillure** : entaille le long d'une pièce, souvent pour une vitre.
- **Gauche** : déformation d'une pièce.
- **Goujon** : petit tenon cylindrique, aussi appelé tourillon.
- **Joue** : bois qui reste de chaque côté d'une rainure ou d'une mortaise.
- **Languette** : partie mâle de la rainure. La **fausse-languette** est une pièce rapportée.
- **Onglet** : coupe à 45°.
- **Parement** : face de référence pour les usinages, souvent la belle face.
- **Plate-bande** : mouluration sur le pourtour d'un panneau, qui l'amincit pour entrer dans une rainure (aussi appelée « panneau soulevé »).
- **Sifflet** : coupe en biseau.
- **Tasseau** : pièce allongée vissée comme lien d'assemblage, ou posée sur une crémaillère pour porter une tablette.

### Autres termes vus sur les plans
- **Montant / traverse** : pièce verticale / horizontale d'un cadre. On distingue la traverse haute, basse ou intermédiaire, la traverse arrière de côté, le montant intermédiaire, le montant de façade et le montant de porte. Le **cadre** est fait de montants et de traverses, avec un **panneau** dans une rainure (C2 p. 10, 93 ; C6 p. 4, 45, 102-107).
- **Pied / patte** : les deux mots sont employés (« G : Pieds », fig. E.3 ; « Pattes », synthèse p. 162). Le **piètement** est l'ensemble des pieds (C6 p. 2, 270).
- **Coup de pied** : plinthe en retrait sous une armoire ou un caisson (C2 fig. 3.31 ; C6 p. 138). Le livre ne dit pas « socle ».
- **Caisson de tiroir** (face, dos, côtés, fond) et **façade de tiroir** rapportée (C2 fig. 3.31). La façade de tiroir est souvent plus épaisse, avec des queues d'aronde recouvertes (C6 p. 54-55).
- **Coulisses** de tiroirs (vissées sur le côté, sous le tiroir, centrales ; à sortie partielle ou totale), de portes et de table (C6 p. 126-131).
- **Clés** (synthèse C2 p. 162), **blocs de retenue pour porte**, **supports** (fig. E.3).
- La grille de C6 (fig. 1.84, p. 68-70) sert à choisir un assemblage par composant : **Dessus, Côtés, Façade, Fond, Dos, Portes, Tiroirs, Ceinture, Pattes, Traverses, Tablettes, Panneaux**.
- Termes absents du lexique C2 : *plateau*, *socle*, *tablette fixe/mobile*, *panneau arrière* (on dit « Dos »).

---

## 7. Symboles, abréviations et idées d'exercices

### Symboles et abréviations
| Symbole | Sens | Réf. |
|---|---|---|
| **Ø** ou **DIA** | diamètre (devant la valeur en métrique, après en impérial) | p. 88, 107, 149 |
| **R** | rayon (devant en métrique, après en impérial) | p. 89, 107 |
| **RS / S** | rayon sphérique / diamètre sphérique | p. 150 |
| **LC** (ou symbole ℄) | ligne de centre (*center line*) | p. 63, 107 |
| symbole de symétrie | deux petits traits croisés au bout de l'axe | p. 71, 107 |
| **N.A.E.** ou **~** | non à l'échelle | p. 83 |
| **po, "** / **pi, '** / **vg** | pouce / pied / verge | p. 25-26 |
| **Ép. / Larg. / Long.** | épaisseur / largeur / longueur | fig. 3.21, p. 91 |
| symbole des vis | vis dessinée en profil | fig. 4.6, p. 107 |
| **Vis FH**, **Crampe**, **Lamello 20** | notes de quincaillerie sur un dessin d'atelier | fig. 1.5, 3.28 |
| **MD / MG** | main droite / main gauche (porte) | p. 102 |
| **E.H. / E.B.** | escaliers : étage haut / étage bas | fig. 4.2, p. 104 |
| **guil.** | fenêtre à guillotine | p. 103 |
| **S1, S2, S3** | interrupteurs unipolaire, bipolaire, trois directions | fig. 4.4 |
| **CH.E, LV, L-S** | chauffe-eau, lave-vaisselle, laveuse-sécheuse | fig. 4.3 |
- L'abréviation « typ. » n'apparaît pas dans le guide.

### Exercices du guide qui feraient de bonnes questions de jeu
1. **Nommer les composants** d'un meuble en vue éclatée (E.1, p. 6, corrigé p. 164) : cliquer une pièce du modèle 3D et choisir son nom.
2. **Quel type de plan contient l'information ?** architecture / aménagement intérieur / dessin d'atelier, avec 10 items (1.2 #5, p. 21 ; corrigé : 1A 2C 3A 4B 5A 6C 7B 8B 9C 10B).
3. **Cartouche** : trouver la version, le dessinateur, l'échelle, le client, le projet, ou le n° de feuille (« 4 DE 26 ») (p. 24, 33).
4. **Lire une échelle** métrique ou impériale (1.4, p. 29-32) ; trouver l'échelle d'une pièce cotée (p. 33-35).
5. **Nommer la vue** (dessus / face / côté) d'une forme (2.2 #1, p. 44, corrigé p. 166).
6. **Dimensions visibles sur une vue** : dessus = profondeur et largeur ; face = largeur et hauteur ; côté = hauteur et profondeur (2.2 #2).
7. **Associer un objet 3D à ses trois vues** (2.2 #3, 2.3 #1 : 12 objets et 12 projections).
8. **Associer une surface lettrée** à son numéro dans chaque vue (fig. 2.22-2.23).
9. **Ajouter la ligne ou la vue manquante** (fig. 2.24-2.25).
10. **Système nord-américain ou européen ?** (2.4, p. 54, à partir du symbole et de la disposition).
11. **Sur quelle vue tracer la ligne de plan de coupe ?** et **quelle partie est montrée** selon le sens des flèches (2.5, p. 60 ; fig. 2.30).
12. **Identifier le matériau** d'après la hachure (2.6 #1, p. 65).
13. **Identifier le type de trait et sa largeur** (2.7, p. 72 : continu / mixte / interrompu / brisé ; moyen / fin / gras).
14. **Sens d'ouverture** des portes et fenêtres (2.8, p. 75).
15. **Nommer les éléments de cotation** : ligne d'attache, ligne de cote, tête de ligne, cote, ligne de repère (3.1 #2) ; **trouver les erreurs de cotation** (3.1 #1, 3.3 #1 : quatre erreurs sur un banc).
16. **Déduire une cote manquante** (300 + 150 + 150 = 600, fig. 3.20) ; **longueur d'une traverse avec ses tenons** (17 + 1 + 1 = 19", fig. 3.23).
17. **Remplir une liste de débit** à partir des vues (3.3 #2, table de chevet, corrigé p. 173) ; **quelle cote est la longueur ?** (sens du fil).
18. **Signification de symboles** (4.1, p. 108 : porte à un battant, escalier, interrupteur, fenêtre à soufflet, plafonnier, etc.).
19. **Type de dessin figuratif** : oblique / isométrique / dimétrique / perspective à 1 ou 2 points de fuite (5.1, p. 121, corrigé p. 174).
20. Questions courtes du corrigé : « Quelle distance entre le contour et la ligne d'attache ? » (2 mm) ; « Comment s'écrit un angle ? » (à l'horizontale) ; « Symbole du diamètre ? » (Ø et DIA) ; « Rayon dont le centre est hors feuille ? » (ligne de repère avec brisure) ; « Épaisseur du trait des cotes ? » (traits forts).
