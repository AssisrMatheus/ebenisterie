// Fine anatomy / figure parameters for the solid-wood shader, per species.
// Sources: Hoadley "Identifying Wood"; The Wood Database; USDA FPL; the DEP 5352 guides
// (see research/visual-spec-web.md and research/visual-spec-books.md).
// Vessels and rays are given at TRUE size and density, so what shows to the naked eye and what
// only shows under the 10× lens follows naturally ("pores fermés" woods: beech, maple, cherry,
// poplar, basswood have no visible pores at arm's length).
import type { AnatomyExtra } from '#/lib/wood/material'

export const ANATOMY: Record<string, AnatomyExtra> = {
  // Latewood pores FEW, solitary, round, countable with a lens, in radial lines. Tyloses rare.
  red_oak: {
    bookPores: 'ouverts',
    poreVis: { eye: 'yes', lens: 'yes' }, poreLongVis: 0.7,
    tylFill: 0.1,
    lwMode: 1, lwTract: 0.8, lwTractW: 0.1, lwSp: 0.35, lwRad: 0.038, lwGrade: 0.75,
    rayWidthUm: 250, raySpacing: 1.0, rayVisFace: { end: 1, tan: 0.9, rad: 1 },
    rayTanCol: '#7E5536', rayEndCol: '#E0C09A',
    diffPar: 0.35, diffParCol: '#C9A57E',
    knots: 0.08, knotRmax: 4,
  },
  // Latewood pores numerous, tiny, in pale flame-like radial patches; pores plugged by tyloses; tall rays.
  white_oak: {
    bookPores: 'fermés',
    poreVis: { eye: 'yes', lens: 'yes' }, poreLongVis: 0.4,
    tylFill: 0.9,
    lwMode: 2, lwTract: 1.2, lwTractW: 0.35, lwSp: 0.075, lwRad: 0.014, lwGrade: 0.2,
    lwTractCol: '#E2CFA8', lwTractAmt: 0.3,
    rayHeightMm: 38, rayWidthUm: 320, raySpacing: 1.2, rayVisFace: { end: 1, tan: 1, rad: 1 },
    rayTanCol: '#6E5234', rayEndCol: '#DCC49C',
    diffPar: 0.35, diffParCol: '#C9A57E',
    knots: 0.08, knotRmax: 4,
  },
  // Pale parenchyma haloes around the latewood pores, joining sideways in the outer latewood.
  white_ash: {
    bookPores: 'ouverts',
    poreVis: { eye: 'yes', lens: 'yes' }, poreLongVis: 0.6,
    tylFill: 0.6, poreMult: 2,
    haloK: 2.2, haloKEarly: 1.4, haloConfl: 3, parCol: '#EDE2C6',
    margW: 0.03, margCol: '#EBDDBF', margAmt: 0.4,
    rayWidthUm: 30, raySpacing: 0.14, rayVisFace: { end: 0.25, tan: 0.05, rad: 0.15 },
    curlChance: 0.06, curlLen: 30,
  },
  butternut: {
    poreVis: { eye: 'yes', lens: 'yes' }, poreLongVis: 0.6,
    poreSpacingMm: 0.38, tylFill: 0.5, poreMult: 2,
    margW: 0.03, margCol: '#C9A87E', margAmt: 0.3,
    diffPar: 0.5, diffParCol: '#8A6A4A',
    rayWidthUm: 35, raySpacing: 0.25, rayVisFace: { end: 0.2, tan: 0, rad: 0.1 },
  },
  // Faint tangential parenchyma lines visible with a lens; purple-grey streaks.
  black_walnut: {
    poreVis: { eye: 'yes', lens: 'yes' }, poreLongVis: 0.6,
    poreSpacingMm: 0.35, tylFill: 0.6, poreMult: 2,
    margW: 0.03, margCol: '#6A4E3A', margAmt: 0.3,
    diffPar: 0.5, diffParCol: '#6E5039',
    rayWidthUm: 45, raySpacing: 0.12, rayVisFace: { end: 0.2, tan: 0, rad: 0.1 },
    streak: 0.25, streakCol: '#3A2A2E', streakCol2: '#4A3444',
    curlChance: 0.08, curlLen: 25,
  },
  // Pores not visible to the eye (a row of slightly larger ones opens each ring); gum; pith flecks.
  // Rays show on the end and the quartersawn face, not on flat-sawn faces.
  black_cherry: {
    bookPores: 'fermés',
    poreVis: { eye: 'no', lens: 'yes' }, poreLongVis: 0.1,
    poreSpacingMm: 0.13, initRow: 1, poreMult: 2,
    tylFill: 0.15, tylCol: '#8B3A1E',
    rayWidthUm: 45, raySpacing: 0.18, rayVisFace: { end: 0.45, tan: 0.05, rad: 0.6 },
    rayTint: { end: 1.1, tan: 1.0, rad: 1.12 },
    fleck: 0.02,
    knots: 0.12, knotRmax: 3,
    curlChance: 0.1, curlLen: 30,
  },
  // Pores barely visible (whitish dots, ≈0,1 mm), wider than the rays, often in radial multiples.
  // The guide contradicts itself: sheet « pores ouverts d'environ 0,1 mm », p. 91 « pores fermés ».
  // Rings blurred, with broad darker zones (vs maple's thin crisp dark line).
  yellow_birch: {
    bookPores: 'fermés',
    poreVis: { eye: 'barely', lens: 'yes' }, poreLongVis: 0.2,
    poreSpacingMm: 0.22, poreMult: 3, lateDrop: 0.8,
    margW: 0.03, margCol: '#E6D3B5', margAmt: 0.3,
    tylFill: 0.2, tylCol: '#F2EAD8',
    rayWidthUm: 35, raySpacing: 0.25, rayVisFace: { end: 0.2, tan: 0.05, rad: 0.2 },
    fleck: 0.005,
    heartIrreg: 0.2,
    curlChance: 0.2, curlLen: 30,
    knots: 0.08, knotRmax: 3,
  },
  // « Pores fermés »: invisible to the eye. Rays about as wide as the largest pores, darker and lustrous:
  // the dotted / flecked chant typical of maple; thin darker line at each ring; brown heart; fiddleback.
  sugar_maple: {
    bookPores: 'fermés',
    poreVis: { eye: 'no', lens: 'yes' }, poreLongVis: 0.1,
    poreSpacingMm: 0.2, poreMult: 2, lateDrop: 0.85,
    // measured ≈75 µm; drawn a bit wider/darker so the chant fleck reads as it does in the shop
    rayWidthUm: 110, rayHeightMm: 1.0, raySpacing: 0.4,
    rayVisFace: { end: 0.6, tan: 0.7, rad: 1 },
    rayTint: { end: 1.05, tan: 0.74, rad: 0.68 },
    margW: 0.06, margCol: '#A27A56', margAmt: 0.5,
    heartIrreg: 0.3, heartLobe: 0.2, heartEdge: 0.2,
    streak: 0.35, streakCol: '#5D5A3C', streakCol2: '#3E3A2C',
    fleck: 0.01,
    // érable moiré / ondé (curly, fiddleback): tight ripples across the grain
    curlChance: 0.35, curlLen: 8,
    knots: 0.08, knotRmax: 3,
  },
  // Bright cream line at every ring boundary; noded rays invisible on flat-sawn faces; green/purple streaks.
  poplar: {
    bookPores: 'tendre',
    poreVis: { eye: 'no', lens: 'yes' }, poreLongVis: 0.05,
    poreSpacingMm: 0.14, tylFill: 0.15, poreMult: 2,
    margW: 0.05, margCol: '#F3EEDA', margAmt: 0.8,
    rayWidthUm: 40, raySpacing: 0.18, rayVisFace: { end: 0.45, tan: 0, rad: 0.5 },
    rayNode: 1,
    streak: 0.5, streakCol: '#8C9468', streakCol2: '#6B5468',
  },
  // « Pores fermés »: a dense stipple only under the lens. The rays are THE feature: bright lines on the
  // end, small dark spindles on flat-sawn faces, darker reddish lustrous fleck on quartersawn faces.
  american_beech: {
    bookPores: 'fermés',
    poreVis: { eye: 'no', lens: 'yes' }, poreLongVis: 0,
    poreSpacingMm: 0.115, poreMult: 2, lateDrop: 0.35,
    tylFill: 0.1,
    raySpacing: 0.8, rayVisFace: { end: 0.8, tan: 0.8, rad: 0.9 },
    rayNode: 0.8,
    rayTanCol: '#8A5A3C', rayRadCol: '#A8704C', rayEndCol: '#EAD3B4',
    heartIrreg: 0.35, heartLobe: 0.2, heartEdge: 0.25,
  },
  // Pores invisible to the eye, in small clusters; faint spotty light line at the ring boundary.
  basswood: {
    bookPores: 'tendre',
    poreVis: { eye: 'no', lens: 'yes' }, poreLongVis: 0,
    poreSpacingMm: 0.13, poreMult: 3,
    margW: 0.04, margCol: '#F4EEDF', margAmt: 0.35, margMode: 1,
    rayWidthUm: 50, raySpacing: 0.35, rayVisFace: { end: 0.25, tan: 0.05, rad: 0.3 },
    rayNode: 0.6,
    fleck: 0.02,
  },
  // Softwood: no vessels. Resin canals: whitish flecks on the end, brown lines on faces. Whorls of knots.
  white_pine: {
    bookPores: 'résineux',
    poreVis: { eye: 'no', lens: 'no' },
    conifer: true,
    knots: 0.85, knotRmax: 12, knotDeath: 0.6, knotSpacing: 450, knotCol: '#8E5A30',
  },
  // Interlocked grain: ribbon stripe on quartersawn faces; storied rays (ripple marks); pores barely visible.
  sapele: {
    bookPores: 'fermés',
    poreVis: { eye: 'barely', lens: 'yes' }, poreLongVis: 0.35,
    poreSpacingMm: 0.28, poreMult: 1,
    tylFill: 0.15, tylCol: '#5A2A1A',
    haloK: 1.5, haloKEarly: 1.5, haloConfl: 1, parCol: '#B06A4C',
    margW: 0.08, margCol: '#B36A4A', margAmt: 0.5, margMode: 0,
    rayWidthUm: 45, raySpacing: 0.2, storyMm: 0.5, rayVisFace: { end: 0.35, tan: 0.15, rad: 0.4 },
    rayEndCol: '#B8765A', rayRadCol: '#5E2E1E',
    ribbon: 1, ribbonPer: 15,
  },
}
