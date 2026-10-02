# Grain direction: *direction du fil* / *sentido da grã (do veio)*

## 1. Vocabulary: the parts of a board

| FR (Québec) | EN | PT (BR) | Definition |
|---|---|---|---|
| **face** (plat); *parement* = the face that will show | face (wide face) | face | One of the two wide longitudinal surfaces. |
| **chant** | edge | canto / borda (*de cutelo* = on edge) | One of the two narrow longitudinal surfaces (the thickness). *Poser sur chant* = stand on edge. |
| **rive** | edge (the long side as a boundary line or zone) | borda | The long side of a board seen as its boundary, e.g. *délignage des rives*, *flache en rive* (wane on the edge). Many shops use it as a synonym of *chant*. Strictly, the *chant* is the narrow surface and the *rive* is the long border of the piece. |
| **bout** (*bois de bout*) | end, end grain | topo (madeira de topo) | The transverse surface (cross-section). *Bois de bout* = end grain. |
| **arête** | arris (edge line, corner) | aresta | The line where two surfaces meet. *Abattre / casser les arêtes* = ease or chamfer the arrises. |

Other terms:
- **fil (du bois)**: the direction of the fibres, EN *grain*, PT *grã / veio / fibra*. Québec shop speech very often uses the anglicism **grain** (*dans le sens du grain*, *à contre-grain*). *Fil* is the normative term, and *grain* in standard French really means texture (*grain fin / grossier*).
- **sens du fil / rabotage dans le sens du fil**: planing with the grain. PT *aplainar a favor do veio (da grã)*.
- **à contre-fil**: against the grain. PT *contra o veio*. Not to be confused with **contrefil** (noun), which in wood technology means interlocked grain (PT *grã entrecruzada / revessa*).
- **arrachement(s)**, also *éclats*: tear-out. PT *arrancamento de fibras / lascamento*.
- **fil droit**: straight grain (*grã direita*). **fil tranché** (or *fil incliné*): cross-grain or grain runout, where the fibres are not parallel to the arrises (*grã inclinada / fibra oblíqua*). **fil tors**: spiral grain (*grã espiral*). **fil ondé / ondulé**: wavy or curly grain (*grã ondulada*). **ronce**: crotch figure (*figura de forquilha*). **loupe**: burl (*radica*).

## 2. What "direction du fil" means on a board

The fibres (fibres, vessels, the long axis of the cells) run roughly along the stem axis. They also lie inside the growth sheath (the cambium lays them tangent to the growth layer). A board is almost never perfectly parallel to them: taper, sawing angle, sweep, knots and spiral growth all tilt the fibres slightly relative to the board. On every surface, the fibres therefore **run out** (exit the surface) at a small angle. That angle and its sign decide how the surface planes.

How to read each surface:
- **Face (flat-sawn)**: growth rings form **cathedrals** (flames, *cathédrales*, PT *catedrais*). The cathedral apex shows which way the growth layers dip. See §4.
- **Chant (edge)** of a flat-sawn board: the edge is nearly radial, so the rings appear as nearly straight lines. **Their slope relative to the arris is the fibre slope** relative to the adjacent face. This is the most reliable cue.
- **Bout (end grain)**: shows the ring **curvature**, which tells you which face is the **pith side** (*côté cœur*, PT *lado da medula*) and which is the **bark side** (*côté écorce*, PT *lado da casca*). It also shows the ring angle, which gives the cut type (see `cuts.ts`). The end grain alone does not show the slope along the length. Comparing both ends does (see §4.3).
- Other cues: vessel lines (pore streaks) and ray spindles on tangential surfaces are elongated along the fibres. Brushing the fingers along the surface (smooth one way, rough the other) works on some species. A test pass with a sharp plane settles it.

## 3. The planing rule, rigorous

**Physics.** When the edge advances, the chip splits ahead of the edge along the fibres (fore-splitting). If the fibres ahead **rise toward the surface**, the split runs up into the chip and leaves the finished surface clean. If they **dive into the wood**, the split runs below the cut plane and the chip levers out wood beneath it: that is tear-out (*arrachement*). This is the "stroke the cat" rule: a hair leaves the skin pointing toward the tail, and you stroke in the direction the hairs leave the skin. Equivalently, plane in the direction the cut fibre ends point, like shingles (*plane downhill*).

**Vectors.** Let
- `n` = unit outward normal of the surface being planed (pointing from wood into air),
- `f` = unit fibre direction at the cut point (a line direction, so `f` and `-f` mean the same thing),
- `d` = planing direction: the motion of the cutting edge **relative to the wood**, with `d · n = 0`.

Planing is **with the grain** iff

```
(f · d) (f · n)  >  0
```

Planing is **against the grain** iff that product is < 0.

The optimal direction is the tangential projection of the fibre half-line that exits the surface:

```
f⁺ = sign(f · n) · f                  // orient the fibre so it points out of the surface
d* = normalize( f⁺ − (f⁺ · n) n )     // project onto the surface
```

Any `d` with `d · d* > 0` is with the grain, and `d · d* < 0` is against it.
- Grain runout (slope) angle relative to the surface: `θ = asin |f · n|`. The tear-out risk grows with `θ`, with depth of cut, and with a low cutting angle.
- If `|f · n| < sin(~1°)` the surface is **neutral**: both directions are acceptable.
- If `|f · n| ≈ 1` you are on **end grain**. The rule does not apply. The problem there is breakout at the far arris (*éclatement*, PT *lascamento da aresta*): plane from both edges toward the middle, or chamfer the far corner.

**Game arrow restricted to the board length** (`u` = unit length axis of the board): the correct arrow is

```
correct = sign( (f · u) (f · n) ) · u
```

**Reading it from the adjacent surface (exact).** Take the face with normal `n` and the edge plane E whose normal is `v = n × u`. The edge plane contains both `n` and `u`. Project the fibre onto the edge: `f_E = f − (f·v) v`. Then `f_E · n = f · n` and `f_E · u = f · u`. So **the slope of the fibre lines seen on the edge gives exactly the sign above**. In words: on the edge, follow a grain line in the direction in which it climbs toward the face you want to plane. That is the direction to plane the face. To plane the edge, read the lines on the face in the same way.

On a flat-sawn board, the ring lines seen on the edge coincide with the fibre projection, because the edge is about radial and its intersection with the growth layer is the fibre direction projected. On a quartersawn board the edges are tangential and show cathedrals, so there you read vessel lines or ray spindles instead.

**Machines** (*dégauchisseuse* = jointer, *raboteuse* = thickness planer). The knives move **against the feed**, so relative to the wood the knife motion is `d = −feed`. Therefore the correct feed is `feed = −d*` of the face being cut. Workshop literature phrases this ("downhill", "uphill") in inconsistent frames. The game should always state the rule as *tool motion relative to the wood*.

Derived consequence (my own derivation, not a sourced claim): for a board with simple straight runout, `d*` on the two opposite faces points in opposite directions. So a board jointed face-down, then planed with the same face down, would need the other end leading on the planer. Check this in the shop before teaching it.

## 4. The end grain plus cathedrals give the planing direction

### 4.1 Which face is the pith side?
Rings are arcs around the pith. On the end grain, the **pith side is the concave side of the arcs**. Hold the board face up: if the arcs look like a **smile (∪)**, the top face is the pith side. If they look like a **frown (∩)**, the top face is the bark side. (As a flat-sawn board dries, the bark-side face cups concave.)

### 4.2 Cathedral rule, derived
Let `ρ(p)` be a scalar field that increases outward (ring age counted from the pith, or radius), so growth layers are level sets of `ρ`. Let `g = ∇ρ`. Because fibres lie in the layers, `f · g = 0`. On a face with normal `n`, write `g = (g·n) n + g_s`. Then

```
(f · n)(g · n) = − f · g_s
```

The cathedral arcs are level curves of `ρ` on the face. Their **apex points along +g_s**, measured along the ridge line, which is the line of the face closest to the pith, where `ρ` is minimal across the width. Take `d` toward the apex, with `f` oriented forward so that `f · g_s > 0`. Then `sign(f · n) = −sign(g · n)`:

- **Bark-side face** (`n` points away from the pith, so `g·n > 0`): toward the apex the fibres **dive**, so **plane away from the cathedral tips** (toward the open end of the arches).
- **Pith-side face** (`g·n < 0`): toward the apex the fibres **rise**, so **plane toward the tips**.

Mnemonic (Popular Woodworking): **"Pith side, Plane with the Points; Bark side, Backwards."**

This holds whatever made the cathedrals: log taper, or a board sawn at a pitch to the pith. Popular Woodworking says reading grain this way works "about 75% of the time" in real boards. Spiral, interlocked and curly grain break it.

### 4.3 Using both ends
If the board is pitched relative to the pith, the ring touching the face at mid-width differs between the two ends. The cathedrals point toward the end where the face cuts **outer (younger) rings**. Combined with 4.1, that gives the answer without looking at the face at all. This makes a good "expert" puzzle.

## 5. When one board has several grain directions

1. **Knots** (*nœuds*, PT *nós*): the fibres flow around the knot. The dip reverses from the approach side to the departure side, so tear-out can happen in both directions near the knot. The knot itself is end grain.
2. **Curly / fiddleback / wavy** (*fil ondé*, *érable ondé*; PT *grã ondulada*): the fibres oscillate with a wavelength of a few mm to a few cm, so `f·n` alternates sign along the board. No direction is correct. Remedies: high cutting angle (50 to 60°), very sharp iron, fine shaving, tight mouth, chipbreaker set close, card scraper (*racloir*), sanding. Bird's-eye maple (*érable piqué*) behaves the same way locally.
3. **Interlocked grain** (*contrefil*, PT *grã entrecruzada / revessa*): the spiral direction alternates every few rings, giving ribbon stripes on the quartersawn face. Alternate stripes tear in opposite directions. It is typical of sapele, mahogany and iroko, not of the 11 local species.
4. **Crotch** (*ronce*, *fourche*, PT *forquilha*): the fibres of two stems diverge from a V, so the grain direction changes across and along the board (feather figure).
5. **Glued-up panel** (*panneau collé / lamellé-collé*, PT *painel colado*): each strip has its own `d*`. Good practice is to orient all strips so their `d*` agree before gluing. A mixed panel must be scraped or sanded.
6. **Grain running out at an angle** (*fil tranché*): a board sawn at a yaw to the fibres, or taper-sawn parallel to the bark of a tapered log, or a board from a log with sweep or a bend, or a curved part band-sawn from a straight board (a chair arm, a cabriole leg). The fibres run off the edge at an angle. On a curved part `d*` reverses along the curve. The rule is to work "downhill" from both ends toward the low point of a concave curve.
7. **Reaction wood, burl** (*loupe*, PT *radica*): chaotic fibre direction. Scrape or sand only.

## 6. Generating random but realistic puzzles

### 6.1 Log model (units: metres)
- Pith axis `a = (0,0,1)`, with the butt at `z = 0`. Optional sweep: pith curve `c(z) = (A·sin(πz/Lₗ), 0, z)` with `A` from 0 to 0.03.
- For a point `p`: `r = |p⊥|` (distance to the pith axis), `e_r = p⊥/r`, `e_t = a × e_r`.
- Layer field with taper: `ρ(p) = r + τ·z`, with `τ` from 0.003 to 0.010 (3 to 10 mm of radius lost per metre, a typical hardwood sawlog). Ring index `k = floor(ρ / w + noise)`, where `w = ringWidthMm/1000` from `species.ts`. `g = ∇ρ ≈ e_r + τ a`, so `ĝ = normalize(g)`.
- Fibre field: `f0 = cosψ·a + sinψ·e_t` (spiral angle `ψ` from 0 to 3°; for interlocked grain use `ψ(ρ) = ψ0·sin(2πρ/λ)`). Then `f = normalize(f0 − (f0·ĝ) ĝ)`, which keeps `f` in the growth layer.
- Optional perturbations. Knot at `k0` with axis `b`: deflect `f` around a cylinder of radius `r_k`, roughly as a potential flow past a cylinder, then re-project onto the layer. Curl: `f ← normalize(f + A_c·sin(2π(p·a)/λ_c)·e_r)` with `A_c` from 0.1 to 0.3 and `λ_c` from 5 to 20 mm.

### 6.2 Board placement
1. Choose a cut type from `cuts.ts`. Choose the board centre in the cross-section, at distance `D` from the pith and polar angle `φ`. Choose the face normal so that the angle between `e_r(centre)` and the face normal equals `ringAngle`. (The ring tangent is `e_t`, and the face makes the angle `ringAngle` with it.) For flat-sawn, the normal is about `±e_r`. For quartersawn, the normal is about `±e_t`.
2. Board frame `(u, v, n)`: start with `u = a`. Apply **pitch** `α` (rotate `u` toward `n`), from −6° to 6°. This produces cathedrals on the face and sloped lines on the edges. Apply **yaw** `β` (rotate `u` toward `v`), from −6° to 6°. This makes the grain run out across the face and off the edges. Taper adds an effective pitch of about `τ` on flat-sawn faces.
3. Size: length from 0.4 to 1.2 m, width from 90 to 200 mm, thickness from 19 to 50 mm.

### 6.3 Solving and validating
- For the asked face (normal `n_F`), sample a grid `p_i` and compute `s_i = (f·u)(f·n_F)`. Ignore samples with `|f·n_F| < sin 0.5°`.
- If all remaining `s_i` share a sign, the answer is `sign(s)·u`. The difficulty is `≈ 1/median(θ_i)`: easy when `θ > 5°`, hard when `θ` is about 1 to 2°.
- If the signs are mixed (knot, curl, crotch, sweep), it is a reversing-grain puzzle. Ask for per-zone arrows, or accept "high angle / scraper" as the answer.
- Reject puzzles where every sample is neutral, unless the intended answer is "either".
- The shader must use the same `ρ` and `f` fields, so that the visible cues (cathedrals, edge-line slope, end-grain curvature, pore streaks) are consistent with the answer.

### 6.4 Puzzle variants (progressive)
1. Edge visible: read the line slope on the edge (exact rule, §3).
2. Face plus end only: pith or bark side from the end curvature, then the cathedral rule (§4.2).
3. Two ends only: the ring shift between the ends gives the apex direction (§4.3).
4. The other face or the edge: the same board flipped; the answer reverses on the opposite face.
5. Machine feed: answer `−d*` (§3).
6. Glue-up: rotate or flip strips so every `d*` on the top face agrees.
7. Reversing grain: knot or curl zones; choose per-zone arrows or a remedy.

## Sources
- Popular Woodworking, "Understanding Grain Direction" (cathedral and pith/bark rule, "75% of the time", the mnemonic): https://www.popularwoodworking.com/article/understanding-grain-direction/
- wplane, "Reading Grain Direction to Prevent Tearout": https://wplane.com/techniques/reading-grain
- Fine Woodworking, "Learning How to Read the Grain": https://www.finewoodworking.com/1983/12/01/learning-how-to-read-the-grain
- Fine Woodworking forum, "grain direction / jointer/planer" (shows contradictory cathedral rules for machines): https://www.finewoodworking.com/forum/grain-direction-jointer-planer
- Workshop Companion, "Jointing Know-How" (knives cut against the feed; "downhill" phrasing): https://workshopcompanion.com/know-how/techniques/jointing-planing/jointing-know-how.html
- R. B. Hoadley, *Understanding Wood* (Taunton), chapters on grain, machining and tear-out.
- USDA FPL, *Wood Handbook* (GTR-190), glossary: https://www.fpl.fs.usda.gov/documnts/fplgtr/fplgtr190/glossary.pdf
- Lexique de la menuiserie (fr.wikipedia): https://fr.wikipedia.org/wiki/Lexique_de_la_menuiserie ; woodesign lexique bois: https://www.woodesign.fr/edit/lexique_bois.pdf
- Langevin Forest (Québec usage: *sens du grain*, *contre-grain*, *faux quartier*): https://blog.langevinforest.com/fr/les-coupes-de-bois
