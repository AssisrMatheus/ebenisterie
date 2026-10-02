# Assets manifest

All assets here are **CC0 1.0** (public domain, https://creativecommons.org/publicdomain/zero/1.0/). No attribution is required; the credits below are optional courtesy.

- Local Kenney source root: `/home/assisr/Downloads/Assets/` (abbreviated `K1` = `Kenney Game Assets 1 version 42`, `K2` = `Kenney Game Assets 2 version 22`, `K3` = `Kenney Game Assets 3 version 30`). Author: Kenney (https://kenney.nl).
- Total size of `public/` is about 2.2 MB.

## Sound effects (`sfx/`)

Kenney .ogg originals were copied as-is. Files marked *gain* were peak-normalised to -1 dBFS and re-encoded (libvorbis q5), because the originals were very quiet. `sfx/mp3/<name>.mp3` holds an MP3 (LAME V5) fallback of every sound for browsers without Ogg Vorbis support (older iOS Safari). Logical name -> file + suggested volume: `sfx/manifest.json`.

Nothing was listened to. I picked sounds by name, duration, loudness, and an automated pitch-contour analysis (e.g. rising vs. falling jingles).

| File | Source (Kenney pack / file) | Notes |
|---|---|---|
| click.ogg | K3/Audio/Interface Sounds/Audio/click_001.ogg | 0.10 s |
| hover.ogg | K1/Audio/UI sounds (50 sounds)/rollover2.ogg | 0.06 s, *gain +16 dB* (original almost silent); play at low volume |
| toggle.ogg | K3/Audio/Interface Sounds/Audio/toggle_002.ogg | |
| select.ogg | K3/Audio/Interface Sounds/Audio/select_001.ogg | |
| deselect.ogg | K3/Audio/Interface Sounds/Audio/back_001.ogg | |
| correct.ogg | K3/Audio/Interface Sounds/Audio/confirmation_001.ogg | rising C-G-C-G arpeggio, warm |
| wrong.ogg | K3/Audio/Interface Sounds/Audio/error_006.ogg | low, soft, 0.5 s |
| partial.ogg | K3/Audio/Interface Sounds/Audio/question_002.ogg | neutral up/down tones |
| tip.ogg | K3/Audio/Interface Sounds/Audio/glass_004.ogg | glassy shimmer, 0.7 s |
| level_complete.ogg | K1/Audio/Jingle sounds (85 sounds)/jingles_STEEL/jingles_STEEL10.ogg | steel drum, 4 rising notes, 0.9 s |
| perfect.ogg | K1/Audio/Jingle sounds (85 sounds)/jingles_STEEL/jingles_STEEL02.ogg | steel drum, full rising run, 1.4 s |
| streak.ogg | K1/Audio/Digital sounds (60 sounds)/powerUp8.ogg | rising blip, *gain +15.6 dB* |
| wood_knock.ogg | K3/Audio/Impact Sounds/Audio/impactWood_medium_000.ogg | |
| wood_tap_1.ogg | K3/Audio/Impact Sounds/Audio/impactWood_light_000.ogg | pick one of the 3 at random |
| wood_tap_2.ogg | K3/Audio/Impact Sounds/Audio/impactWood_light_001.ogg | |
| wood_tap_3.ogg | K3/Audio/Impact Sounds/Audio/impactWood_light_002.ogg | |
| wood_place.ogg | K3/Audio/Impact Sounds/Audio/impactPlank_medium_001.ogg | extra: heavier plank set-down, 0.8 s |
| whoosh.ogg | K1/Audio/Foley sounds (85 sounds)/Woosh (8 sounds)/woosh4.ogg | 0.35 s |
| page.ogg | K1/Audio/RPG sounds (50 sounds)/bookFlip3.ogg | *gain +3.6 dB* |
| card_flip.ogg | K1/Audio/Casino sounds (50 sounds)/cardSlide2.ogg | extra, *gain +4.8 dB* |
| coin.ogg | K2/Audio/Retro Sounds (65 assets)/Sounds/coin1.ogg | classic 2-note coin |
| error_buzz.ogg | K3/Audio/Interface Sounds/Audio/error_008.ogg | short soft buzz |
| pop.ogg | K3/Audio/Interface Sounds/Audio/drop_002.ogg | extra: toast/badge pop |

Other good alternates if something sounds off: `Interface Sounds/confirmation_002..004` (correct), `error_005` (wrong), `maximize_009` (unlock), Kenney jingles in the `PIZZA`/`NES`/`SAX` sets. Those sets share the same melodies by index as STEEL: 02 and 10 are win jingles, 01, 07, 11 and 14 are fail jingles.

## Textures (`textures/`)

All are seamless 1024x1024 JPG unless noted. I re-encoded them with ImageMagick (quality 85-90, progressive, metadata stripped). Normal maps use the **OpenGL** convention, which is what three.js expects.

| File | Source | Author | License |
|---|---|---|---|
| bench/bench_color.jpg, bench/bench_normal.jpg, bench/bench_roughness.jpg | ambientCG **Wood090A** (birch butcher-block countertop), https://ambientcg.com/view?id=Wood090A (Color, NormalGL, Roughness) | ambientCG (Lennart Demes) | CC0 |
| plywood.jpg | Poly Haven **Plywood** diffuse, https://polyhaven.com/a/plywood | Rob Tuytel | CC0 |
| paper.jpg | ambientCG **Paper001** Color, https://ambientcg.com/view?id=Paper001; cropped to 512x512 and greyscaled, for a subtle UI noise overlay | ambientCG (Lennart Demes) | CC0 |
| wood/pine_color.jpg, wood/pine_normal.jpg, wood/pine_roughness.jpg | ambientCG **Wood048** (light, plain-sawn grain), https://ambientcg.com/view?id=Wood048; full PBR set, good for 3D planks | ambientCG (Lennart Demes) | CC0 |
| wood/oak_color.jpg | ambientCG **Wood049** (oak), https://ambientcg.com/view?id=Wood049 | ambientCG (Lennart Demes) | CC0 |
| wood/end_grain_color.jpg | ambientCG **TreeEnd003** (log cross-section / end grain, black background), https://ambientcg.com/view?id=TreeEnd003 | ambientCG (Lennart Demes) | CC0 |
| wood/end_grain_cutout.webp | Same TreeEnd003 color with its Opacity map applied as alpha; 512x512 transparent WebP for thumbnails/decoration | ambientCG (Lennart Demes) | CC0 |

Notes:
- Wood090A's normal map is essentially flat (the countertop is planed smooth). `bench_normal.jpg` is included, but you can drop it and use roughness only.
- The Poly Haven plywood also has normal and roughness maps (https://api.polyhaven.com/files/plywood). I didn't include them because it's only used as a flat background.
- Rejected: Poly Haven `wood_table_001` (too dark: wenge). `wood_table` and `kitchen_wood` would also work if you want a different look.
- No CC0 pegboard or MDF material turned up on ambientCG or Poly Haven.

## Fonts (`fonts/`)

| File | Source | Notes |
|---|---|---|
| KenneyBold.ttf / KenneyBold.woff2 | K1/Fonts/Kenney Bold.ttf; woff2 from K1/Fonts/Webfonts.zip (`kenney_bold-webfont.woff2`) | Chunky, rounded, upper and lower case. Good for titles, buttons, and big numbers. **Limited glyphs:** A-Z a-z 0-9 and `space ! " ' , . ? _` only. There is no `: - + % / ( )`, so use it for headings only. |
| KenneyFuture.ttf / KenneyFuture.woff2 | K1/Fonts/Kenney Future.ttf; woff2 from Webfonts.zip (`kenney_future-webfont.woff2`) | Wide geometric, full Latin-1 and punctuation. Fine for labels, HUD, and XP counters. |

License: CC0 (Kenney). Other Kenney fonts in the pack: Blocks, High, Mini, Pixel, Rocket, Space, and Thick. They are pixel or display styles and less legible on mobile.

Suggested Google Fonts for body text and long question text (not downloaded; add via `@fontsource/*` or Google Fonts, OFL licensed): **Nunito** (rounded, very legible body), **Fredoka** (rounded, playful headings), **Baloo 2**, **Quicksand**, **Lilita One** (bold display).

## Icons (`icons/`)

Solid white glyphs, all CC0 (Kenney). Tint the PNGs with CSS `mask-image` + `background-color`. The SVGs use `fill="currentColor"`, so CSS `color` sets their color.

| Files | Source |
|---|---|
| star.png, check.png, cross.png, lock.png, trophy.png, medal.png, question.png (100x100 PNG, white) | K1/2D assets/Game Icons/PNG/White/2x/ (`star`, `checkmark`, `cross`, `locked`, `trophy`, `medal1`, `question`) |
| flame, heart, heart_broken, unlock, laurel, crown, hourglass, rotate_cw, rotate_ccw (.svg + 128x128 .png) | K3/2D assets/Board Game Icons/ (`fire`, `suit_hearts`, `suit_hearts_broken`, `lock_open`, `award`, `crown_a`, `hourglass`, `arrow_clockwise`, `arrow_counterclockwise`). The original SVGs had no viewBox, so I added `viewBox="-32 -32 64 64"` and changed white fills to `currentColor`. |

**Gap:** there is no lightbulb/hint icon in the Kenney 2D packs, so use lucide `Lightbulb`. Game Icons ships only combined SVG sheets, so the star, check, cross, lock and trophy icons are PNG only. lucide has equivalents if you want vectors.

## Particles (`particles/`)

128x128 transparent PNGs, white. Use them additively as three.js `Sprite`/`Points` textures for sparkle and confetti effects.

| File | Source |
|---|---|
| sparkle.png | K3/2D assets/Particle Pack/PNG (Transparent)/star_07.png |
| sparkle_soft.png | .../star_06.png |
| twinkle.png | .../star_04.png |
| glow.png | .../circle_05.png |

License: CC0 (Kenney Particle Pack 1.1).
