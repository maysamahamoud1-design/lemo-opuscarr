# Fahaan — Somali Hologram Documentary — Style Prompt

The owner's own style, written from their brief ("use for every video"). **The default for every new Fahaan film** unless they name another.
Default size: 1080×1920, 24 fps, 30–35 s. Reference film: `films/waayo08-holo` (*Waayo #08 · El Niño*).

> A glowing 3D documentary in the dark: a rotating globe and tilted real-geography terrain drawn in luminous contour lines on deep navy, particle currents, clouds and rain, faceless Somali figures in traditional dress. The camera never cuts: it flies in, orbits, skims low, dives through clouds. Big bold Somali captions 1–2 words at a time, the key word in gold, handwritten notebook notes, small source labels. Sound is the world itself, never music.

## Owner's rules (permanent, carried from all Fahaan films)

- **Women: always "haweenka", never "naagood".** Check every script for "naag…" before voicing.
- **Hook ≤ 2.0 s**: the first spoken line ends by 2 s; move any extra words into the start of scene 2. Hook text and movement on frame 0.
- **Voice (from Waayo #08 on, the owner's choice): ElevenLabs "Salma – Calm"** (Somali female, shared-library voice `efx5s2BTOMZXeFdQCwLN`), model `eleven_v3`, `language_code: so`, via `tts_eleven.py` (key injected by the proxy for `api.elevenlabs.io`). v3 ignores the speed setting, so speed the finished takes up with `ffmpeg atempo=1.25` (pitch kept) to reach the pace; 0.22 s between lines. Muuse (Azure) is no longer the channel voice.
- **No music, no instruments.** Only sound effects; a spoon clink, a ding and a ship horn are allowed when they are used as effects.
- **No faces.** Figures are faceless.
- **No intro, no outro, no "follow me".** The last shot is the first shot: the film loops (check the first and last frames match).
- **Small source labels** whenever a fact appears. Fact-check numbers before voicing; flag anything unverified at delivery.
- Trim spoken numbers and years to on-screen counters when the script runs long.
- When a brief lists Google-style colours, use this style's palette instead.
- Peaks ≤ −1.5 dBTP, loudness −14 LUFS.

## 1. Look

- **Ground**: deep navy `#0B1626`, with a slow star field and a soft vignette. Never flat black.
- **Palette** (glowing, on navy): cyan `#3EE6E0` (lines, wind, sources), Somali blue `#4189DD` (water, rivers, floods, cool), gold `#FFD23F` (numbers, highlights, dry land), pink `#FF5C8A` (heat, danger, warm water), white for type. Nothing else.
- **3D worlds** (three.js, rendered headless):
  - a **globe**: a Fresnel-lit sphere, an atmosphere rim, cyan coastlines from Natural Earth, a faint graticule, Somalia outlined;
  - **tilted terrain**: real elevation (AWS Terrain Tiles), exaggerated about 30×, shaded dark and drawn with **glowing contour lines** (major lines brighter, the coast brightest); the data layers tint it (blue flood, gold drought, pink warm sea);
  - **sea planes** with a fading grid; **particle currents** (wind streaks, steam, rain streaks); **clouds** that form and drift (normal blending, low opacity, never additive white-out).
- **Post**: depth of field (a focus distance per shot), bloom (strength ≈ .85, threshold ≈ .3), vignette. Keep the terrain readable: if a frame washes to white, lower clouds and bloom first.
- **Figures** (2D line-art on the overlay, glowing, faceless): women in **dirac + garbasaar** or **jilbaab**; men in a shirt, **checked macawis**, **koofiyad**, sometimes a **shaal**; elders with an **ul** (stick). They walk, carry bundles, stand in groups. A plain head, never eyes or mouth.
- **Motifs**: the aqal Soomaali dome, the white five-point star, camel silhouettes, a **gold caws zigzag border** (top and bottom of the picture area).

## 2. Mascot

A small faceless glowing **"?"** wearing a tiny gold koofiyad, with one pointing arm. It appears in the hook and returns to point at key facts (1–3 times a film). It never talks or emotes.

## 3. Camera grammar (no cuts)

| Move | Use |
|---|---|
| Fly-in / push-in | from space to a region; to land on a key fact |
| Orbit | the globe while a timeline or number explains |
| Low flyover | over sea or rivers: what moves, where |
| Dive through clouds | from the globe or sky down to terrain (a white-blue cloud veil hides the world change) |
| Rise / pull-back | reveal the whole picture (e.g. south flooded, north dry) |
| Whip | to a far place: a motion-streak flash hides the change |
| Rewind | back in time: scanlines + "◀◀ YEAR" tag, then the camera travels back |

Slow constant drift on every shot; depth of field and parallax (near particles, far stars). Transitions are camera moves, never cuts or dissolves. **The ending pulls back to the exact opening state** (the opening is one function of time, reused with t − DUR).

## 4. Text

- **Captions**: Montserrat 900, about 112 px, auto-fitted, centred at about 73 % of the height; the voice split into **1–2-word chunks** timed to the words; a chunk with a number or a key word is **gold** and bounces in; others white.
- **Handwritten notes**: Caveat, cream-white with an underline drawn on, like a notebook: an equation ("dabaylo daciif ↓ = biyo kulul →"), a meaning ("El Niño = Wiilka yar"), a date range.
- **Numbers**: gold slams and counters (ticks under counting, a thud when they land).
- **Pills and sources**: DM Mono, small; sources in cyan, "Ilo: NOAA", under the caption area.
- **Episode tag** "WAAYO #NN" in gold, top-left; tiny **FAHAAN** watermark with the icon, top-right. Keep the bottom 15 % and the right edge free for the Shorts buttons.
- Deliver `subtitles_so.srt`, one cue per spoken line.

## 5. Motion

- Bouncy **overshoot** easing (back-out) for text, pills, the mascot; smooth ease-in-out for the camera.
- **A pattern interrupt every 3–5 s**: a gold flash, a snap zoom, a split screen, a whip.
- Particles always moving; clouds always drifting.

## 6. Sound palette (no music, no instruments)

- **0.0 s: the signature spoon clink in a glass**, with a deep whoosh under it.
- A whoosh (deep for dives and pull-backs) on **every camera move**.
- A low **rumble** for reveals; a **thud** when a number lands; **ticking** under counters; a ding allowed for a "fact" moment.
- Ambience: wind, rain, waves, matched to the shot. Effects duck under the voice.

## 7. Pitfalls

- Bloom + additive clouds + dense contours = a white frame. Use normal-blended clouds, wide contour spacing, bloom threshold ≥ .3.
- A globe too close shows only a giant rim: keep the camera distance ≥ 2.8 radii.
- Glow sprites too big swallow the map: keep pulses small (≈ .1 radius).
- Thick river/flood tubes dominate low shots: thin core + a faint wide flood band.
- Software WebGL is slow (≈ 2 s per frame): check with stills at the key times before the full render.
