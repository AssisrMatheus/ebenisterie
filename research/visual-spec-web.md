# Visual spec for the 13 species at two scales (web research)

Scope: what each species really shows (1) to the **naked eye**, meaning a board at arm's length, about 0.2–0.5 mm per screen pixel, and (2) under the **10× hand lens** (the in-game loupe), about 0.02–0.05 mm per pixel. The spec then maps those facts onto `src/data/species.ts`, `src/data/anatomy.ts` and `applyLook()` in `src/lib/wood/material.ts`.

Tags: **[H]** Hoadley, *Identifying Wood* (full text, see Sources); **[BPF]** Brown, Panshin & Forsaith 1949 (the predecessor of Panshin & de Zeeuw); **[REC]** Record; **[IW]** InsideWood, IAWA codes; **[DK]** Richter & Dallwitz delta-intkey; **[WDB]** Wood Database; **[WH]** USDA FPL Wood Handbook; **[DRW]** Drewno 2024 oak vessel study; **[PU]** Purdue FNR series; **[C4]** the CEMEQ DEP 5352 species sheets (see `books-notes.md`). **[GK]** marks an estimate or general knowledge: all hex colours and most ring widths are GK.

---

## 0. The scale model: why "pores fermés" is about size and density

- In the ID books, "visible to the naked eye" means a clean end cut held at about 25–30 cm. The eye resolves about 1 arc-minute, which is about 0.09 mm at 30 cm. Hoadley uses a human hair (about 84 µm) as the yardstick: maple pores are "smaller than a hair", birch pores are larger [H]. In practice:
  - **yes** means a pore diameter of about 150 µm or more (oaks, ash, butternut, walnut earlywood);
  - **barely** means about 80–140 µm (yellow birch "whitish dots" [BPF], sapele);
  - **no / lens only** means under about 80–90 µm (maple, beech, cherry, poplar, basswood).
- At the game's naked-eye scale (0.2–0.5 mm/px) you are further away than in the books. Only features of about 0.2 mm or more resolve individually: oak and ash earlywood pores, oak and beech broad rays, ring bands. Everything else should only change the average tone.
- At the loupe scale (0.02–0.05 mm/px), a 60 µm beech or maple pore spans 1–3 px, so it shows as a fine dense stipple. A 300 µm oak pore spans 6–15 px, a real hole with a wall.
- **This means the visibility classes follow on their own if vessels are rendered at true size AND true density.** Beech looked "open-pored" because the renderer did neither:
  - The diffuse floor forced beech to 100 µm pores instead of about 60 µm.
  - The pores sat on a 0.49 mm lattice, about 3.5 vessels/mm², instead of about 120/mm².
  - Their contrast was forced to 0.55.
  - The result was isolated dark dots 0.5 mm apart. At 0.3 mm/px, `far = smoothstep(0.6, 1.6, px/spacing)` is still about 0, so the dots are drawn individually and read as open pores. With a real spacing of about 0.11 mm, the same pixel falls back to a smooth average, so the pores are invisible to the eye and a fine stipple under the loupe. That is correct.
- A cross-check that the density numbers are consistent: vessel area fraction = N·π·r². Beech: 120 × π × 0.03² = 0.34. Poplar: 80 × π × 0.04² = 0.40. Both match "pores occupy the majority of the exposed surface" [H, poplar] and the published beech vessel volume of about 30%.

---

## 1. What the current parameters actually render (after the `applyLook` floors)

Computed from `species.ts` + `anatomy.ts` + `applyLook()`. Effective vessels/mm² = p·E[mult]/spacing², where p = 0.45 + 0.5·poreDensity, spacing = lerp(1.1, 0.34, poreDensity), and E[mult] = 1.37 / 1.76 / 2.15 for poreMult 1 / 2 / 3.

| species | EW pore Ø rendered | EW pore Ø real | vessels/mm² rendered | real | contrast rendered | ray width rendered (mean) | real | ray spacing rendered | real (broad class) | ray height rendered | real |
|---|---|---|---|---|---|---|---|---|---|---|---|
| red oak | 400 µm | 330 ±65 (130–420) | ring | — | 0.90 | **604 µm** | 200–400 | **4.7 mm** | ≈1 mm (1–2/mm) | 12 | mostly 10–16, <25 mm |
| white oak | 340 | **201 ±44** | ring | — | 0.55 | **700** | 200–450 | **5.4** | ≈1–1.2 (1–2/mm) | 38 | >32, up to 100+ |
| white ash | 320 | 150–300 (genus mean 120, max 345) | ring | — | 0.75 | 137 | 15–45 (1–3 cells) | 1.44 | ≈0.1–0.15 (5–9/mm) | 0.6 | ≤0.5 |
| butternut | 300 | 150–300 | **1.4** | ≈5–10 | 0.70 | 124 | 15–45 | 1.35 | ≈0.1 (4–12/mm) | 0.5 | ≤0.5 |
| black walnut | 320 | mean 135 (75–210) | **1.4** | 3–14 | 0.75 | 124 | 30–60 | 1.35 | ≈0.1 (6–8/mm) | 0.5 | ≤0.5 |
| black cherry | **180** (data 48, floor ×3.7) | row 60–90, body ≈50, LW 40–55 | **4.4** | 40–100 (PZ 75–180) | 0.55 (data 0.2) | **252** | 30–60 | 2.25 | ≈0.15–0.2 (4–12/mm) | 1.0 | 0.2–1 |
| yellow birch | 100 (data 80) | 80–110 (max 160) | **2.9** | 20–40 (–100) | 0.55 | 79 | 15–50 | 1.04 | ≈0.15–0.2 | 0.5 | 0.2–0.7 |
| sugar maple | **100** (data 20) | 55–70 (max 70–90) | **4.4** | 20–40 (PZ 40–80) | 0.55 (data 0.10) | 162 | ≈70–90 (5–8 cells, = largest pore) | 0.75 | ≈0.35 | **1.6** | ≤0.8 (H: hairlines ≤1/32 in) |
| yellow poplar | **100** (data 20) | 70–90 (max 80–130) | **7.5** | 40–100 (PZ 60–180) | 0.55 (data 0.08) | 137 | 25–60 | 1.44 | ≈0.15–0.2 (4–7/mm) | 0.5 | 0.3–0.8 |
| **American beech** | **100** (data 24) | **≈60 (45–90)** | **3.5** | **80–200** | **0.55** (data 0.10) | **380** | ≈150–300 (15–25 cells) | **3.15** | ≈0.6–1.0 (2–5/mm) | 3.0 | 1–5 ("several mm") |
| basswood | **100** (data 24) | 70–90 (max 160) | **7.5** | 70–160 | 0.55 (data 0.08) | 137 | 30–80 | 1.44 | ≈0.35 (7–10/mm incl. narrow) | 0.6 | ≥1 (up to 1.2+) |
| sapele | 120 | **140** (90–200) | **0.8** | 9–17 | 0.55 | 156 | 30–60 (2–5 cells) | 1.57 | ≈0.12–0.17 (5–7/mm) | 0.8 | ≤0.5, **storied** |

Also:
- Red oak latewood `lwRad` 0.07 gives 140 µm pores; the real value is 74 ±20 µm [DRW].
- White oak `lwRad` 0.025 gives 50 µm pores; the real value is 27 µm [DRW], "grading to invisibly small with lens" [H].

Biggest errors, in order:
1. **The diffuse-porous floor** (radius ≥ 0.05 mm) plus the **contrast floor 0.55** plus the **sparse lattice** (0.34–1.1 mm) turn every closed-pore wood (beech, maple, poplar, basswood) into a speckle of 0.1 mm dots at 3–8/mm². The real woods have 60–80 µm pores at 30–150/mm², which read as a uniform tone to the eye and a dense stipple under the lens.
2. **The semi-ring floor** (radius ≥ 0.09 mm) makes **cherry pores 180 µm**, nearly walnut-sized. Real cherry pores are about 50–90 µm and invisible to the eye.
3. **Vessel density is 5–15× too low** in every diffuse and semi-ring species (walnut 1.4 vs about 7; sapele 0.8 vs about 12; birch 2.9 vs about 30). `poreDensity` cannot express more than about 8 groups/mm² because spacing bottoms out at 0.34 mm.
4. **Rays are drawn 2–3× too wide and 3–10× too sparse** everywhere:
   - The width formula's minimum full width is 60 µm (×0.45–1.35), and the spacing floor is 0.9 mm.
   - Oak broad rays are 0.6–0.7 mm wide at 5 mm spacing; real is 0.2–0.4 mm at about 1 mm.
   - Beech broad rays are 0.38 mm at 3.2 mm; real is about 0.2 mm at about 0.8 mm.
   - Maple rays are 1.6 mm tall; real is ≤0.8 mm.
5. **Ray colour per face is wrong** in several species:
   - Beech end-grain rays render darker than the wood, but they are "conspicuous bright lines" [H].
   - Cherry and poplar rays get the default darker tangential spindles, but their rays are "not visible" on tangential faces [H].
6. **Latewood colour errors:**
   - Maple latewood `#D9C6A4` is lighter than its heartwood `#B68C64`, and via `lateRatio` it brightens sapwood latewood by about 19%. Maple latewood is a *darker* line [H].
   - Beech latewood `#C49A76` is almost equal to its heartwood, but [H] says "latewood band distinctly darker".

---

## 2. Sourced anatomy per species

### 2a. Vessels

| species | porosity | EW Ø µm | LW Ø µm | vessels/mm² | eye | 10× lens | arrangement | contents | pore lines on long grain (eye) |
|---|---|---|---|---|---|---|---|---|---|
| red oak | ring [IW 3] | 332 ±65 [DRW]; 130–290–420 [DK]; C4 "≈0.5 mm" | 74 ±20 [DRW] | — | **yes** | yes | EW up to 4 rows, solitary [H]; LW few, round, thick-walled, "countable", in radial lines [H, REC] | tyloses absent/sparse [H, WDB] | **yes**, open grooves; "very open" [WDB] |
| white oak | ring | 201 ±44 [DRW]; IW 43 (≥200) | 27 [DRW] | — | **yes** | EW yes; LW "uncountable, grading to invisibly small" [H] | EW up to 4 rows (REC 1–3, not crowded); LW thin-walled, angular, in pale flame / fan patches [H, REC] | tyloses abundant, glistening [H, PU] (often absent in sapwood) | yes but plugged, so lines are closed and glint |
| white ash | ring | IW 42/43 (100–≥200); genus 54–120–345 [DK]; GK ≈150–300 | GK 40–100 | [GK] 5–20 | **yes** | yes | EW 2–4 pores wide [H] (REC 3–10), pores "surrounded by lighter tissue" [H]; LW solitary / radial 2–3 in vasicentric parenchyma, confluent in outer LW [H] | tyloses fairly abundant, some open [H] | **yes**, crowded multi-layer EW vessel lines [H] |
| butternut | semi-ring [IW 4] | IW 42, 43v; GK 150–300 | GK 60–100 | GK 5–10 | **yes** [PU] | yes | solitary + radial 2–several [H] | tyloses moderately abundant [H] | **yes**: "vessel lines show quite prominently … at a considerable distance" [H] |
| black walnut | semi-ring (≈diffuse) | 75–135–210 [DK]; IW 42, 43v | GK 70–100 | 3–14 [DK]; IW 46–47 | **yes** (EW) [REC] | yes | solitary + radial 2–several [H] | tyloses moderately abundant [H] | **yes** (same quote) [H] |
| black cherry | diffuse→semi-ring [IW 4v 5v] | row of larger pores at ring start [H]; largest 70–90 [BPF]; IW mean 40/41 (≈50) | GK 40–55 | 40–100 [IW 49]; 75–180 [BPF] | **no** ("indistinct" [BPF]; EW row only a faint line) | yes | solitary, variable multiples, small clusters (not mainly radial like maple) [H] | orange to ruby-red gum [H, IW 58] | no; the EW row makes a subtle ring figure [H] |
| yellow birch | diffuse | 50–100 mean [IW 41]; largest 60–160 [BPF]; C4 "pores ouverts ≈0.1 mm" | smaller [BPF], GK 50–70 | 20–40 (–100) [IW 48, 49v]; 50–100 [BPF] | **barely** ("whitish dots" [BPF]) | yes, distinct, **pores clearly wider than rays** [H] | solitary + radial multiples 2–several [H] | some whitish-filled [H] | faint fine lines |
| sugar maple | diffuse | IW 41; largest 70–90 [BPF]; < 84 µm hair [H] | GK 40–55 | 20–40 (–100) [IW]; 40–80 [BPF] | **no** (C4 "pores fermés") | yes, small, very even; largest ≈ widest ray [H] | solitary + radial multiples [H] | occasional yellow-orange gum | no |
| yellow poplar | diffuse | IW 41; largest 80–130 [BPF]; uniform across ring [REC] | ≈ same | 40–100 [IW]; 60–180 [BPF] | **no** [BPF] | yes, crowded, "occupy the majority of the surface" [H] | mostly irregular multiples and clusters [H] | occasional tyloses [WDB] | no |
| **American beech** | diffuse (latewood: pores decrease **abruptly** in size and number [H]) | largest 60–90 [BPF]; F. sylvatica 45–**60**–80 [DK] | smaller, fewer [H] | 50–200 [BPF]; 80–125–160 [DK] | **no** ("indistinct without a hand lens" [BPF]; C4 "pores fermés") | yes, tiny, crowded | solitary, radial + tangential multiples, small clusters [H] | tyloses only in red heart [DK] | **no** |
| basswood | diffuse | 70–90 [DK]; largest 60–160 [BPF] | smaller toward ring end [H] | 100–160 [BPF]; 70–130 [DK] | **no** | yes, "distinctly visible" [BPF] | mostly irregular multiples and clusters [H] | none | no |
| white pine | (conifer) tracheids 25–35 (≤45) [BPF]; resin canals 90–120 (≤150) [BPF] | — | canals "numerous, evenly distributed" [H] | canals: **yes**, "whitish flecks" [BPF] | canals distinct | mostly solitary canals, mid and outer ring [BPF] | resin | canals = fine brownish streaks [BPF] |
| sapele | diffuse | 90–**140**–200 [DK, CITES] | ≈ same | 9–17 [DK] | **yes/barely** ("visible without lens" [H]) | yes | solitary + short radial multiples [H] | reddish-brown gum, no tyloses | yes, fine open lines (needs filling) [GK] |

### 2b. Rays

| species | width | height | spacing | end grain, eye | flat-sawn face | quartersawn face |
|---|---|---|---|---|---|---|
| red oak | broad (5–)10–20–30 cells [DK], REC up to 25–75, GK 0.2–0.4 mm; plus uniseriates 9–14/mm | tallest <25 mm, mostly 10–16 mm [H Table 10.2] | broad 1–2/mm [DK] | **yes**, lighter lines | **yes**, short dark-brown streaks 3–13 mm [WDB] | broad flakes, smaller than white oak's; lustrous (light/dark with angle) |
| white oak | broad 10–30 cells [DK], GK 0.2–0.45 mm | tallest >32 mm, up to several in. [H]; REC up to 5 in. | broad 1–2/mm [DK] | **yes**, "conspicuous" [WDB] | **yes**, long dark lines | large shimmering flakes (golden) |
| white ash | 1–3 cells [H, IW 97], ≈15–45 µm | ≤0.5 mm [DK] | 5–9/mm [DK] | no ("not distinct to eye, clearly visible with lens" [H]) | no | at most a fine faint fleck (C4 "fine maillure") |
| butternut | 1–4 cells [H] | ≤0.5 mm | 4–12/mm [IW] | no ("fine, visible but not conspicuous with lens" [H]) | no | no |
| black walnut | 1–5 cells [H]; (1–)3–5 [DK] | ≤0.5 mm [DK] | 6–8/mm [DK] | no (same [H]) | no | no |
| black cherry | up to 6, mostly 3–4 cells [H]; GK 30–60 µm, "not much wider than pores" [REC] | GK 0.2–1 mm (IW not 102) | 4–12/mm [IW] | **yes**, "quite distinct", **lighter** against heartwood [H] | **not visible** [H] | **striking**, **lighter** fleck on darker heartwood (darker in sapwood) [H]; GK 0.5–1 mm |
| yellow birch | 1–5 cells [H]; GK 15–50 µm, "much narrower than the largest pores" [H] | GK 0.2–0.7 mm | 4–12/mm [IW] | barely/no [BPF, H, REC] | no | faint, low contrast [GK] |
| sugar maple | two sizes: broad 5–8 (mostly 5–7) cells ≈ width of the largest pore (≈70–90 µm); narrow 1–3 [BPF, H] | broad ≤800 µm; tangential hairlines ≤1/32 in (0.8 mm) [H, BPF] | 4–12/mm [IW], broad rays separated by several narrow ones | **yes** | **yes**, "very fine, even-sized, evenly distributed" dark lines [H] | "usually conspicuous" [H], "pronounced close ray fleck" [BPF], **darker** than background; small, dense, satiny |
| yellow poplar | 1–5, mostly 2–3 cells [H]; GK 25–60 µm | mostly 20–40 cells [REC], GK 0.3–0.8 mm | 4–7/mm [BPF] | **yes**, cream/light, wavy, **noded** at the ring line [H] | **not visible** [H] | light fleck on darker heartwood [H] |
| **American beech** | two sizes: narrow 1–5 cells; **broad 15–25+ cells** [H, BPF] (GK ≈0.15–0.3 mm); ray volume 20.4% [BPF] | broad "1 to several mm" [BPF]; >1 mm [DK] | broad 2–5/mm [DK, F. sylvatica]; "widely and irregularly distributed, uneven sizes" [H] | **yes**, "conspicuous **bright** lines", noded (lens) [H] | **yes**, "short, rather widely spaced, staggered lines" [BPF]; **dark reddish-brown spindles** several mm tall [DK-de] | **striking, darker** fleck against a lighter background [H]; "several mm" mirrors [DK], lustrous |
| basswood | broad 1–6 (mostly 3) cells [BPF, DK]; narrow uniseriate; ray volume 6% | broad ≥1 mm (up to 1.2+) [BPF, DK] | 7–10/mm [DK] | faintly visible [H]; noded (lens) | essentially no | high, scattered, inconspicuous flecks, slightly browner [BPF] |
| white pine | uniseriate + fusiform (with canal) | GK 0.05–0.3 mm | — | no, except canal-bearing rays [BPF] | no | "fine, close, inconspicuous fleck" [BPF] |
| sapele | 2–5 (mostly 3–5) cells [H, DK]; GK 30–60 µm | 15–20 cells, ≤0.5 mm [H, DK] | (3–)5–7/mm [DK] | "fine **white** lines" [H] | ripple marks: **storied**, "distinct and regular" [H], ≈2 tiers/mm [DK] | fleck **dark** against lighter background [H]; ribbon stripe from interlocked grain [WH] |

### 2c. Growth rings, sapwood/heartwood, colours

| species | ring delimitation (eye) | ring mm [GK] | sapwood | heart / sap hex (fresh → clear finish) [GK] |
|---|---|---|---|---|
| red oak | EW pore band + abrupt dense LW [PU] | 1.5–5 | narrow, 2–5 cm, whitish [WH]; not sharply demarcated [WDB] | heart #B98B67 → #A8704A; sap #E3CFB0 |
| white oak | same; LW flames are paler | 1–4 | 2–5 cm [WH] | heart #C4A77D → #A98356; sap #E6D6B8 |
| white ash | EW pore band (pores in lighter tissue) + marginal parenchyma | 2–6 | wide, 7.5–15 cm [FPL]; heart not sharp | sap #EDE3CF → #DCC39A; heart #C8AE8A → #B08C60 |
| butternut | gradual pore gradient; rings **fluted / polygonal** [PU, WDB] | 3–8 | narrow, white-grey | heart #B88A5E → #A06E43; sap #EADCC0 |
| black walnut | gradual pore gradient, band of flattened fibres at the ring end [REC] | 3–6 | up to 8 cm, pale [WH] | heart #5C4033 → #4A2F22; sap #DCCDB0 |
| black cherry | row of slightly larger EW pores; **no** parenchyma line [H] | 2–5 | narrow, 10–12 rings [BPF] | heart fresh #C8977A, aged #9C5B3B; sap #E6D3B3 |
| yellow birch | often indistinct; fine darker fibre line + faint marginal parenchyma [BPF, WDB] | 1.5–4 | wide, whitish | sap #EFE2C8; heart #C99D74 → #B07C52 |
| sugar maple | distinct, **thin darker brown latewood line** [H] | 1.5–4 | wide, 30–40 rings [BPF] (the lumber is mostly sapwood) | sap #F2E7D3 → #E8D0A4; heart #B98F68 |
| yellow poplar | **whitish / cream marginal parenchyma line**, usually visible to the eye [H] | 3–8 | fairly wide, creamy white [H] | heart olive #B5AF86 / #A3A477 → brownish #9E8E5C; purple streak #7B5B6C; sap #EDE5CC |
| **American beech** | distinct; **darker narrow–wide latewood band** (fewer, smaller pores) [H] | 1.5–4 | sapwood 7–13 cm, heart (red heart) often indistinct [WH] | sap #E8D5B7; heart #D9B48F; steamed #D2A67C; clear #D4A474 |
| basswood | marginal parenchyma, faint, sometimes blurry whitish spots [H] | 2–5 | wide, merges gradually [WH] | #EFE3C8; heart #DCC6A0 → #E2CB9E |
| white pine | darker latewood, **gradual** transition, low contrast [H, BPF] | 1.5–6 | 2.5–7 cm, pale | sap #F1E6C8; heart #DDBF90 → #D6AE78 (aged #C99C62) |
| sapele | lines of terminal parenchyma [H] ("not always distinct" [CITES]) | irregular | distinct, up to 10 cm [WH] | heart fresh #B7764E → finished #8E4B2E, darkening #7A3E25; sap #E2D1BC |

---

## 3. Recommended engine changes (material.ts / woodShader.ts)

1. **Remove all three floors in `applyLook`**: diffuse `uEarlyPore >= 0.05`, semi-ring `>= 0.09 / 0.035`, and `poreContrast >= 0.55`. With true size and density, the lens view shows the pores without any floor. Sizes can then use the documented rule literally: `earlyPoreSize = Ø_mm × 2.5`.
2. **Add an explicit vessel density**, either `vesselsPerMm2` in `SpeciesDef` or `poreSpacingMm` in `AnatomyExtra` (mirroring `raySpacing`). Use `spacing = sqrt(p · E[mult] / N)`, with E = 1, 1.37, 1.76, 2.15 for poreMult 0–3 and p = `uPoreDensity`. Allow spacing down to about 0.1 mm. Keep `poreDensity` only as the keep-probability.
   - Check: with spacing ≈ 0.11 mm and radial multiples (capsule length ≈ 2.05·r·(mult−1)), a 3×3 cell search can clip chains that start near a cell edge. Either cap chain length at about 0.8·spacing or use a 5×5 search when spacing < 3·r·mult.
3. **Make the far-field pore average mean-preserving for diffuse and semi-ring woods.** The species hex is already the colour seen at arm's length, so the averaged pore darkening `avg` must not darken it further. Brighten the matrix colour between pores by `1/(1 − φ·k)`, where φ = N·π·r² and k ≈ 0.92·poreContrast (clamp around 1.35). Keep the non-mean-preserving average for the *ring-porous earlywood band*, because that darker band is the real eye-level ring figure of oak and ash.
4. **Add per-species visibility metadata, not rendering hacks.** For example `poreVis: { eye: 'yes'|'barely'|'no', lens: 'yes'|'barely'|'no' }` (values in the table in §4). Use it for (a) the UI text and (b) an automated test: at px = 0.3 mm, the pore layer should fall into `far` (averaged) for `eye:'no'` species; at px = 0.035 mm, pores should cover at least 1 px for `lens:'yes'` species. Once sizes and densities are true, a `lensOnly` switch isn't needed.
5. **Long-grain vessel lines:** multiply the pore darkening on faces (`endMask` ≈ 0) by a per-species `poreLongVis` (0..1). A vessel cut lengthwise is a shallow groove whose bottom is lit, so it is much lower contrast than an end-grain hole. Values are in §4.
6. **Rays: explicit µm geometry and relative, per-face tints.**
   - Replace `0.03 + rayWidth·0.32` with `rayWidthUm / 2000` (half-width in mm). The current formula cannot go below a mean of 60 µm, while ash, walnut, butternut, cherry, birch, poplar and sapele rays are 15–60 µm. Use `raySpacing` everywhere, since the `0.9 + rayWidth·4.5` default is 3–10× too sparse.
   - Replace the absolute ray colours with multipliers of the local wood colour: `rayTint: { end, tan, rad }`. One absolute colour cannot be lighter than the background in both sapwood and heartwood. Maple, a sapwood wood with a dark heart, is the main case, and the quartersawn fleck of beech, maple and sapele is darker, while that of cherry, poplar and white/red oak is lighter.
   - Add per-face visibility `rayVis: { end, tan, rad }`. Cherry and poplar rays are visible on the end and quarter faces but **invisible on flat-sawn faces** [H]; maple and beech rays show on all three.
7. **Storied rays** (sapele ripple marks, "distinct and regular" [H]): add `storyMm` (≈0.5). Quantise the ray z cell to tiers (`zi = floor(q.z / storyMm)`, and use a common z-phase per tier instead of `h1.z`). Flat-sawn faces then show fine horizontal ripple lines at about 2 per mm. Basswood is storied too, but its ripple marks aren't normally visible, so leave it off.
8. **White oak latewood flames:** add a pale tint to the latewood tracts, e.g. `lwTractCol` of about `#E2CFA8` at amount 0.3. Its LW pores (27 µm) are sub-pixel even under the loupe, and what the eye and lens really see is the pale fan-shaped tissue [REC, H].
9. **White pine resin canals on end grain** should read as **whitish flecks** [BPF] (resin-filled, with a dark centre under the lens), not the current mid-brown. Keep the brown streaks on the faces.
10. **Latewood colour sanity check:** `lateRatio = uLate/uHeart` is applied to the sapwood too, so a "lighter" latewood hex brightens the sapwood latewood. Maple needs a slightly *darker* latewood; only poplar (and sycamore) have genuinely lighter ring boundaries, and poplar already gets that from `margCol`.

---

## 4. Per-species recommended values

Each species gives two sets of values:
- **Legacy** values work with today's formulas once the floors are removed (`raySpacing` already exists in `AnatomyExtra`).
- **New** values need the engine changes from §3: `poreSpacingMm`, `rayWidthUm`, `rayVis{}`, `rayTint{}`, `poreLongVis`, `storyMm`.

Only the fields that should change are listed.

Summary of visibility classes:

| species | pores: eye / lens | poreLongVis | rays end / tan / rad (0..1 vis) | quarter fleck vs background |
|---|---|---|---|---|
| red oak | yes / yes | 0.7 | 1 / 0.9 / 1 | lustrous, slightly lighter |
| white oak | yes / yes (LW: no) | 0.4 (plugged) | 1 / 1 / 1 | lustrous, lighter/golden |
| white ash | yes / yes | 0.6 | 0.25 / 0.05 / 0.15 | faint |
| butternut | yes / yes | 0.6 | 0.2 / 0 / 0.1 | none |
| black walnut | yes / yes | 0.6 | 0.2 / 0 / 0.1 | none |
| black cherry | no / yes | 0.1 | 0.45 / 0.05 / 0.6 | lighter (heart), darker (sap) |
| yellow birch | barely / yes | 0.2 | 0.2 / 0.05 / 0.2 | faint |
| sugar maple | no / yes | 0.1 | 0.6 / 0.5 / 0.8 | darker |
| yellow poplar | no / yes | 0.05 | 0.45 / 0 / 0.5 | lighter |
| American beech | **no / yes** | **0** | 0.8 / 0.8 / 0.9 | **darker reddish** |
| basswood | no / yes | 0 | 0.25 / 0.05 / 0.3 | slightly darker |
| white pine | canals barely-yes / yes | — | 0.05 / 0 / 0.1 | inconspicuous |
| sapele | barely / yes | 0.35 | 0.35 / 0.15 (ripple) / 0.4 | darker |

### red_oak
```ts
// species.ts
earlyPoreSize: 0.83,      // 330 µm (was 1.0 = 400 µm)
poreContrast: 0.85,
heartRatio: 0.88,         // sapwood 2–5 cm on a 260 mm log
rayWidth: 0.3,            // mean ≈ 250 µm (was 0.85 → 604 µm)
// anatomy.ts
lwRad: 0.038, lwGrade: 0.75,   // LW pores ≈ 75 µm (was 0.07 → 140 µm)
raySpacing: 1.0,               // broad rays 1–2 per mm [DK] (default gave 4.7 mm)
// new: rayWidthUm: 250, rayVis {end:1, tan:0.9, rad:1}, poreLongVis: 0.7
```
Keep `rayHeightMm` 12, the colours, `lwMode` 1 and `tylFill` 0.1.

### white_oak
```ts
earlyPoreSize: 0.55,      // ≈220 µm (DRW 201 ±44; was 0.85 → 340 µm)
poreContrast: 0.6,        // open sapwood pores; heartwood plugged via tylFill 0.9
rayWidth: 0.41,           // mean ≈ 320 µm (was 1.0 → 700 µm)
// anatomy.ts
lwRad: 0.014,             // 27 µm, sub-pixel even under the loupe (correct: "uncountable")
raySpacing: 1.2,
// keep rayHeightMm 38 (tallest > 32 mm [H])
// new: lwTractCol '#E2CFA8' amt 0.3 (pale flames), poreLongVis 0.4, rayWidthUm 320
```

### white_ash
```ts
earlyPoreSize: 0.5,       // ≈200 µm (was 0.8 → 320 µm)
latePoreSize: 0.18,       // ≈70 µm
rayWidth: 0,              // legacy minimum (60 µm); real 15–45 µm
rayHeightMm: 0.35,
rayVisibility: 0.25,
// anatomy.ts
raySpacing: 0.25,         // legacy; with rayWidthUm 30 use 0.14
// new: rayWidthUm 30, rayVis {end:0.25, tan:0.05, rad:0.15}, poreLongVis 0.6
```
Keep the halo parameters (`haloK`, `haloConfl`) and `margW`. They match Hoadley's "pores surrounded by lighter tissue … confluent in outer latewood".

### butternut
```ts
earlyPoreSize: 0.5,       // ≈200 µm (was 0.75 → 300 µm)
latePoreSize: 0.2,        // ≈80 µm
heartRatio: 0.88,         // narrow sapwood
rayWidth: 0, rayHeightMm: 0.3, rayVisibility: 0.15,
// anatomy.ts
raySpacing: 0.25,
// new: poreSpacingMm 0.38 (≈6/mm², poreMult 2), rayWidthUm 35, rayVis {0.2, 0, 0.1}, poreLongVis 0.6
```
Rings are fluted: add wobble if possible.

### black_walnut
```ts
earlyPoreSize: 0.42,      // ≈170 µm largest-EW (DK mean 135; was 0.8 → 320 µm)
latePoreSize: 0.2,        // ≈80 µm
rayWidth: 0, rayHeightMm: 0.35, rayVisibility: 0.15,
// anatomy.ts
raySpacing: 0.25,         // 6–8/mm real; 0.12 with rayWidthUm 45
// new: poreSpacingMm 0.35 (≈7/mm²), rayWidthUm 45, rayVis {0.2, 0, 0.1}, poreLongVis 0.6
```

### black_cherry (big fix)
```ts
earlyPoreSize: 0.15,      // body ≈60 µm; initRow ×1.4 gives the ≈85 µm ring-start row
latePoreSize: 0.11,       // ≈45 µm
poreDensity: 0.9,         // keep-probability
poreContrast: 0.45,       // (was floored to 0.55 AND radius floored to 0.09 = 180 µm pores)
rayWidth: 0,              // legacy 60 µm; real 30–60
rayHeightMm: 0.5,
rayVisibility: 0.5,
rayColor: '#D2A07A',      // between heart and sap: lighter than heartwood, darker than sapwood [H]
heartRatio: 0.85,
// anatomy.ts
raySpacing: 0.25,         // legacy; 0.18 with rayWidthUm 45
rayTanCol: <≈ heartwood>, // rays NOT visible on flat-sawn faces [H]; better rayVis.tan 0.05
tylFill: 0.15, tylCol: '#8B3A1E',   // orange / ruby-red gum in heart vessels [H]
// new: poreSpacingMm 0.13 (≈90/mm², poreMult 2), rayVis {0.45, 0.05, 0.6}, poreLongVis 0.1
```
Colour: the current heartwood `#B5704C` is already partly aged. A fresh-planed, clear-finished board is about `#BF8260`. Optional change.

### yellow_birch
```ts
earlyPoreSize: 0.22,      // ≈90 µm, "barely visible, whitish dots" (C4: 0.1 mm)
poreContrast: 0.5,
rayHeightMm: 0.4,
// anatomy.ts
raySpacing: 0.25,         // (default gave 1.04 mm)
lateDrop: 0.8,            // smaller, fewer LW pores [BPF]
// new: poreSpacingMm 0.22 (≈30/mm², poreMult 3), rayWidthUm 35, rayVis {0.2, 0.05, 0.2}, poreLongVis 0.2
```
Keep `rayWidth` 0.03 (≈80 µm, a bit wide), `tylFill` 0.2 with the whitish `tylCol`, and the latewood hex.

### sugar_maple
```ts
earlyPoreSize: 0.16,      // ≈65 µm (was 0.05 = 20 µm, then floored to 100 µm)
poreContrast: 0.4,
latewood: '#A98262',      // must be DARKER than heartwood (thin dark LW line [H]); was lighter
// anatomy.ts
rayWidth: 0.02,           // mean ≈ 75 µm ≈ largest pore (was 0.16 → 162 µm)
rayHeightMm: 0.5,         // tangential hairlines ≤ 0.8 mm [H] (was 1.6)
raySpacing: 0.35,
rayEndCol: lighter than sapwood (e.g. '#F4ECDC'), keep rayRadCol/rayTanCol darker
lateDrop: 0.85,
// new: poreSpacingMm 0.2 (≈35/mm², poreMult 2), rayTint {end:1.04, tan:0.8, rad:0.78}, rayVis {0.6, 0.5, 0.8}
```
Keep `margW` / `margCol` for the dark ring line, and keep the streaks, curl and `heartIrreg`.

### poplar (yellow poplar)
```ts
earlyPoreSize: 0.2,       // ≈80 µm (was 0.05, floored to 100 µm at 7.5/mm²)
poreDensity: 0.9,
poreContrast: 0.35,
rayWidth: 0, rayHeightMm: 0.5, rayVisibility: 0.4,
// anatomy.ts
raySpacing: 0.25,         // 4–7/mm; 0.18 with rayWidthUm 40
rayTanCol: <≈ background> // rays invisible on flat-sawn faces [H]
// new: poreSpacingMm 0.14 (≈80/mm², poreMult 2), rayVis {0.45, 0, 0.5}, poreLongVis 0.05
```
Keep `margCol` / `margAmt` (the cream line "usually conspicuous to the eye" [H]), `rayNode` 1 and the light `rayColor`.

### american_beech (the reported bug)
```ts
earlyPoreSize: 0.15,      // ≈60 µm (was 0.06, floored to 100 µm)
poreDensity: 0.9,
poreContrast: 0.4,        // (was floored to 0.55)
latewood: '#B88A66',      // "latewood band distinctly darker" [H] (was ≈ heartwood)
latewoodFraction: 0.2,
heartwood: '#D2A67C',     // optional: [GK] fresh-planed / steamed beech
heartRatio: 0.5,
rayWidth: 0.22,           // broad rays ≈ 200 µm (was 0.5 → 380 µm)
rayHeightMm: 2.0,         // 1–5 mm, "several mm" spindles
rayVisibility: 0.85,
// anatomy.ts
poreMult: 2,              // radial + tangential multiples, small clusters [H]
raySpacing: 0.8,          // broad 2–5/mm [DK] / "widely spaced" [BPF] (default gave 3.15 mm)
rayEndCol: '#EAD3B4',     // END-GRAIN RAYS ARE BRIGHT LINES [H] (currently darker)
// keep rayTanCol '#8A5A3C' (dark spindles), rayRadCol '#A8704C' (darker fleck), rayNode 0.8, lateDrop 0.35
tylFill: 0.1,             // tyloses only in red heart
// new: poreSpacingMm 0.115 (≈120/mm²), poreLongVis 0, rayVis {0.8, 0.8, 0.9}, poreVis {eye:'no', lens:'yes'}
```
Expected result:
- **Naked eye:** no pores, only a slightly darker latewood line per ring. Faces carry the look: small dark spindles about 0.2 × 2 mm, about 1 mm apart, on flat-sawn faces, and darker reddish lustrous flecks on quartersawn faces.
- **Loupe:** a dense, even stipple of 1–3 px pores that thins abruptly in the latewood, crossed by bright noded broad rays and many hairline narrow rays.

### basswood
```ts
earlyPoreSize: 0.19,      // ≈75 µm
poreDensity: 0.9,
poreContrast: 0.35,
rayWidth: 0, rayHeightMm: 1.0, rayVisibility: 0.25,
// anatomy.ts
raySpacing: 0.35,
// new: poreSpacingMm 0.13 (≈110/mm², poreMult 3), rayWidthUm 50, rayVis {0.25, 0.05, 0.3}, poreLongVis 0
```
Keep `margMode` 1 (spotty whitish line), `rayNode` 0.6 and `poreMult` 3.

### white_pine
```ts
earlyPoreSize: 0, latePoreSize: 0, poreDensity: 0,  // cosmetic: conifer path ignores them
heartRatio: 0.8,          // sapwood 2.5–7 cm
// shader: end-grain resin-canal colour pale/whitish (dark lumen under the loupe); faces keep brown lines
```
The canal radius (0.06 mm, so 0.12 mm diameter) matches 90–150 µm [BPF], and the gradual transition, rays and colours are fine.

### sapele
```ts
earlyPoreSize: 0.35, latePoreSize: 0.33,   // ≈140 µm
poreContrast: 0.5,
rayWidth: 0, rayHeightMm: 0.35, rayVisibility: 0.35,
// anatomy.ts
poreMult: 1,
raySpacing: 0.2,
rayEndCol: lighter than heartwood ("fine white lines" [H]); rayRadCol darker (dark fleck [H])
margMode: 0 or 2 with higher frequency (rings "distinct due to lines of terminal parenchyma" [H])
// new: poreSpacingMm 0.28 (≈12/mm²), rayWidthUm 45, storyMm 0.5 (ripple marks), poreLongVis 0.35
```
Colours: `#8E4B33` is aged or finished sapele. Fresh-planed + clear is about `#9E5A3A`. Optional.

---

## 5. Sources

- Hoadley, *Identifying Wood*, full text: https://archive.org/stream/IdentifyingWood/Identifying%20Wood_djvu.txt. Species boxes for red/white oak (Table 10.2 ray heights), white ash, walnut/butternut ("vessel lines show quite prominently … at a considerable distance"), beech ("conspicuous bright lines"; "latewood band distinctly darker"; "darker ray fleck against lighter background"; 15–25 seriate), sugar maple, cherry and poplar ("rays not visible" on tangential faces), basswood, yellow birch, white pine and sapele ("ripple marks distinct and regular", "fine white lines", "ray fleck dark").
- Brown, Panshin & Forsaith 1949, *Textbook of Wood Technology* vol. I: https://archive.org/details/textbookofwoodte030324mbp (pore visibility, diameters, vessels/mm², Table XV ray volumes).
- Record, *Identification of the Timbers of Temperate North America* / *Economic Woods of the US*: https://archive.org/details/identificationof00recouoft
- InsideWood (IAWA codes): https://insidewood.lib.ncsu.edu/search ; feature list https://insidewood.lib.ncsu.edu/extras/insidewood/IAWA.Hardwood.List.pdf
- Richter & Dallwitz, Commercial timbers:
  - red oak https://www.delta-intkey.com/wood/en/www/fagqu-re.htm (broad rays 1–2/mm, 10–20–30 cells, Ø 130–290–420 µm)
  - white oak https://www.delta-intkey.com/wood/en/www/fagqu-wh.htm
  - beech https://www.delta-intkey.com/wood/en/www/fagfasyl.htm (Ø 45–60–80 µm, 80–125–160/mm², large rays 2–5/mm, dark spindles / bands several mm)
  - basswood https://www.delta-intkey.com/wood/en/www/tilti-li.htm
  - ash https://www.delta-intkey.com/wood/en/www/olefr-as.htm
  - walnut https://www.delta-intkey.com/wood/en/www/jugjureg.htm
  - sapele https://www.delta-intkey.com/wood/en/www/melencyl.htm and CITES https://www.delta-intkey.com/citeswood/en/www/melency.htm
- Drewno 2024, oak vessel dimensions: https://www.drewno-wood.pl/Variability-in-Vessel-Dimensions-Across-Select-Quercus-Species-A-Comparative-Study,192519,0,2.html
- The Wood Database species pages (end-grain text): red-oak, white-oak, white-ash, butternut, black-walnut, black-cherry, yellow-birch, hard-maple, yellow-poplar, american-beech, basswood, eastern-white-pine, sapele at https://www.wood-database.com/<name>/ ; anatomy classes https://www.wood-database.com/wood-articles/hardwood-anatomy/ ; red vs white oak https://www.wood-database.com/wood-articles/distinguishing-red-oak-from-white-oak/
- USDA FPL Wood Handbook FPL-GTR-190: https://www.fpl.fs.usda.gov/documnts/fplgtr/fpl_gtr190.pdf ; FPL tech sheets (Fraxinus, Juglans): https://www.fpl.fs.usda.gov/documnts/TechSheets/HardwoodNA/htmlDocs/fraxinus.html
- Purdue FNR hardwood lumber series (FNR-288/292/272/280/278): https://www.extension.purdue.edu/extmedia/FNR/
- CEMEQ DEP 5352 C4 fiches (in `research/books-notes.md`): red oak "pores ouverts ≈0,5 mm"; merisier "pores ouverts ≈0,1 mm"; érable, hêtre "pores fermés"; hêtre "maillure apparente sur quartier".

Not accessed:
- InsideWood species-level coding for *Q. rubra* / *Q. alba* (only group descriptions exist).
- Hoadley lending copy `identifyingwooda00hoad`; the open djvu text above was used instead.
- No Canadian source with numeric data was found.
