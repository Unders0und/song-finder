# Genre / vibe vocabulary — draft for discussion (2026-12-29)

Grounded in Andrew's liked songs, per VISION.md: finite at first glance,
good range underneath; genres are existing real genres ("we are not
making anything up"); vibes start from common/widely used adjectives.
**Nothing here is built or shipped. This is for Andrew to cut/rename.**

Labels: **[verified]** = from a cited source or counted in data.js.
**[inference]** = Nova's grouping/judgment, Andrew decides.

---

## 1. Method + coverage honesty

- Snapshot: `data.js`, library snapshot 2026-12-28. 2,163 liked tracks,
  202 playlists. **[verified]**
- Artist counting: **primary artist** = first credited name before ", "
  in the artist field (Spotify joins credited artists with ", ").
  That gives 973 primary artists; **187 with ≥3 liked tracks, covering
  1,235 tracks (57% of liked)**; 90 with ≥5, covering 919 tracks.
  (Counting whole artist-strings instead gives 1,117 / 80 / 788 — same
  library, worse method, featured artists inflate it.) **[verified]**
- Genre lookup per artist, in order:
  1. **MusicBrainz** — attempted repeatedly 2026-12-29, every request
     returned HTTP 503 "server busy" from this IP. Not used. Worth
     retrying later: its folksonomy tags would help the small artists
     below. **[verified]**
  2. **English Wikipedia infobox genre field** — exact title, plus a
     curated override list for disambiguated names (Pixies (band),
     Eden (Irish musician), Phoenix (French band), …). 162/187 artists.
  3. **Wikidata genre property (P136)** — exact English label, filtered
     to candidates whose description is musical (band/singer/rapper/…),
     which rejects films/albums/singles with the same name. Filled
     Moe Shop (kawaii future bass, house) and Djerv (hard rock).
- **Coverage: 164/187 artists matched, 1,133 of 1,235 targeted tracks
  (92%), 52% of all liked tracks.** For ≥5-liked artists: 83/90,
  867/919 tracks (94%). Cache: `artist-genres.json` (per-artist genres
  + which source said what). Raw pulls: `wikipedia-genres.json`,
  `wikidata-genres.json`. Scripts: `fetch_*.py`, `aggregate.py`,
  `core_tiers.py`.
- Weighting: an artist's liked count is **split fractionally** across
  their genres (Grimes' 39 tracks ÷ 5 genres), so multi-genre artists
  don't inflate totals. "Presence" = liked tracks by artists carrying
  that genre at all (multi-counted, for scale only).
- Artist-level genres are a proxy: every track by an artist inherits
  the artist's genres, which is wrong for outliers (a ballad on a metal
  album). Good enough for vocabulary, not for per-song labels — those
  are Andrew's labeling layer. **[inference]**

### Unmatched / ambiguous — flagged, not guessed **[verified]**

22 artists (95 targeted tracks) got no genre from either source, mostly
small/indie/Japanese acts with no English Wikipedia page:
Level 99 Games Sound Team (13 — game soundtrack team), Hangwire (7),
Pasteldrip (7), Midnight Sake Sessions (6), FKA Rayne (6), Lllyric? (4),
Desmond Doom (4), Benny Bellson (3), a子 (3), Owl Vision (3),
Labyrinth Ear (3), HIMALAYAS (3), TRiDENT (3), Halo Boy (3),
Blood Orchid (3), Plasticzooms (3), Bragolin (3 — Wikipedia title is a
painter, Giovanni Bragolin), French Police (3), Sidewalks and
Skeletons (3), Sleight of Hand (3), Forever Grey (3).

Ambiguous same-name cases, **excluded rather than guessed**:
- **Rei (7 liked)** — Wikidata's "Rei" is Rei of IVE (K-pop). Andrew's
  Rei is the Japanese guitarist/singer (GUITARHOLIC; his Rei playlists).
  No English Wikipedia page found. His genre is *not* in the numbers.
- **Marry Me (6 liked)** — Russian-language track titles; no musical
  candidate in either source. Unknown who this is.

This missing tail matters: it's disproportionately Japanese/indie/
darkwave small acts, so Japanese and darkwave-adjacent genres are
**undercounted** below. **[inference]**

---

## 2. His actual genre distribution

164 distinct real genre strings observed across the 164 matched
artists. **[verified]** Top 35 by fractional liked-weight
(of 1,133 matched tracks):

| Genre | Fractional weight | Presence (tracks) | Example artists (liked) |
|---|---|---|---|
| alternative rock | 86.5 | 366 | Pixies (23), The Cure (21), Cage The Elephant (20), Gorillaz (19) |
| indie rock | 66.3 | 259 | The Strokes (29), Pixies (23), Cage The Elephant (20), The Smiths (14) |
| hip-hop | 54.5 | 101 | Eminem (41), Gorillaz (19), Sophie Powers (6), Kanye West (6) |
| post-punk | 44.5 | 195 | The Strokes (29), The Cure (21), Cage The Elephant (20), The Smiths (14) |
| hard rock | 37.1 | 146 | Avenged Sevenfold (18), Royal Blood (11), Disturbed (11) |
| synth-pop | 34.6 | 164 | Grimes (39), The Strokes (29), Magdalena Bay (16), yeule (10) |
| pop | 34.3 | 126 | The Beatles (34), Melanie Martinez (16), Michael Jackson (11) |
| alternative metal | 33.1 | 114 | Slipknot (22), Avenged Sevenfold (18), Deftones (12), Disturbed (11) |
| garage rock | 28.9 | 140 | The Strokes (29), Cage The Elephant (20), Jack White (16) |
| electropop | 27.3 | 117 | Grimes (39), Melanie Martinez (16), Magdalena Bay (16), FFS (9) |
| new wave | 26.3 | 117 | The Strokes (29), The Cure (21), Metric (8), Tears For Fears (7) |
| rap | 26.0 | 52 | Die Antwoord (52) |
| rave | 26.0 | 52 | Die Antwoord (52) |
| art pop | 23.5 | 112 | Grimes (39), Gorillaz (19), Melanie Martinez (16), Radiohead (11) |
| blues rock | 21.7 | 95 | Jack White (16), The White Stripes (11), Royal Blood (11) |
| electronic | 20.6 | 93 | Gorillaz (19), Tame Impala (9), EDEN (8), Kanye West (6) |
| alt-pop | 20.3 | 70 | Melanie Martinez (16), Magdalena Bay (16), Lana Del Rey (8) |
| rock | 17.8 | 63 | The Beatles (34), The Rolling Stones (6), Poppy (5) |
| art rock | 17.5 | 75 | Franz Ferdinand (13), Deftones (12), Radiohead (11), Muse (9) |
| nu metal | 17.3 | 64 | Slipknot (22), Deftones (12), Disturbed (11), Linkin Park (7) |
| pop rock | 16.6 | 67 | Tears For Fears (7), Linkin Park (7), The Killers (6) |
| indie pop | 16.5 | 74 | Magdalena Bay (16), The Smiths (14), EDEN (8), The Marías (7) |
| punk rock | 16.5 | 57 | Pixies (23), Nirvana (7), Death From Above 1979 (7), Ramones (5) |
| psychedelic rock | 15.6 | 65 | Cage The Elephant (20), Arctic Monkeys (10), Tame Impala (9) |
| dream pop | 15.6 | 79 | Grimes (39), yeule (10), Lana Del Rey (8), EDEN (8) |
| goth rock | 14.1 | 61 | The Cure (21), Marilyn Manson (9), Evanescence (6), Mareux (5) |
| heavy metal | 13.8 | 62 | Avenged Sevenfold (18), Disturbed (11), AC/DC (9), Poppy (5) |
| dance-pop | 13.6 | 58 | Grimes (39), Tate McRae (6), Foster The People (6) |
| punk blues | 11.0 | 56 | Cage The Elephant (20), Jack White (16), The White Stripes (11) |
| R&B | 10.9 | 45 | Michael Jackson (11), EDEN (8), WILLOW (6), The Weeknd (4) |
| electronic rock | 8.7 | 46 | Muse (9), Linkin Park (7), Nine Inch Nails (6), Depeche Mode (6) |
| grunge | 8.0 | 28 | Nirvana (7), Tigercub (5), Demob Happy (5), cleopatrick (4) |
| noise pop | 7.8 | 36 | Pixies (23), yeule (10), Panchiko (3) |
| stoner rock | 7.7 | 34 | Royal Blood (11), Queens of the Stone Age (10), Tigercub (5) |
| darkwave | 5.0 | 21 | Lebanon Hanover (7), Depeche Mode (6), Mareux (5), Pixel Grip (3) |

Reading it plainly **[inference]**: his center of gravity is
alternative/indie/post-punk rock — but the single biggest artists are
Die Antwoord (52) and Eminem (41), so hip-hop/rave is a real second
pole, not a garnish. Synth-pop/electropop/art pop (Grimes,
Magdalena Bay, Melanie Martinez, yeule) is a third pole the old
41-genre list barely named. Metal is mostly alternative/nu metal, not
classic heavy metal. Dream pop is real but smaller than the old app
assumed; shoegaze specifically is tiny in liked (yeule, Jadu Heart).

---

## 3. Proposed finite genre list, in tiers

**16 core genres** readable at first glance **[inference — grouping]**,
each with the real subgenres observed in his liked underneath
**[verified — every subgenre below was actually returned for one of
his artists]**. Weight = fractional share of 1,133 matched tracks.
Presence = tracks by artists carrying any subgenre of the core.

| # | Core genre | Weight | Presence | Example artists from his liked |
|---|---|---|---|---|
| 1 | Hard & classic rock | 135.0 (11.9%) | 374 | The Beatles (34), The Strokes (29), Avenged Sevenfold (18), Jack White (16), Royal Blood (11) |
| 2 | Alternative rock | 122.4 (10.8%) | 371 | Pixies (23), The Cure (21), Gorillaz (19), Jack White (16) |
| 3 | Electronic & dance | 108.0 (9.5%) | 292 | Die Antwoord (52), Gorillaz (19), Radiohead (11), Moe Shop (8) |
| 4 | Hip-hop | 95.2 (8.4%) | 169 | Die Antwoord (52), Eminem (41), Gorillaz (19), JAŸ-Z (6) |
| 5 | Metal | 86.7 (7.7%) | 162 | Slipknot (22), Avenged Sevenfold (18), Deftones (12), Disturbed (11) |
| 6 | Pop | 84.8 (7.5%) | 273 | Grimes (39), The Beatles (34), Melanie Martinez (16), Michael Jackson (11) |
| 7 | Post-punk & darkwave | 84.6 (7.5%) | 260 | The Strokes (29), The Cure (21), Cage The Elephant (20), The Smiths (14) |
| 8 | Indie rock | 84.5 (7.5%) | 265 | The Strokes (29), Pixies (23), Cage The Elephant (20), The Smiths (14) |
| 9 | Art pop & experimental | 82.0 (7.2%) | 252 | Grimes (39), Gorillaz (19), Melanie Martinez (16), Magdalena Bay (16) |
| 10 | Synth-pop & electropop | 68.3 (6.0%) | 229 | Grimes (39), Magdalena Bay (16), Melanie Martinez (16), yeule (10) |
| 11 | Punk | 41.6 (3.7%) | 110 | Pixies (23), Franz Ferdinand (13), Nirvana (7), Ramones (5) |
| 12 | Psychedelic | 35.8 (3.2%) | 123 | The Beatles (34), Cage The Elephant (20), Arctic Monkeys (10), Tame Impala (9) |
| 13 | Dream pop & shoegaze | 35.7 (3.2%) | 117 | Grimes (39), yeule (10), Fog Lake (9), Lana Del Rey (8) |
| 14 | R&B, soul & funk | 23.8 (2.1%) | 68 | Michael Jackson (11), WILLOW (6), The Weeknd (4), Daft Punk (5) |
| 15 | Indie pop | 22.0 (1.9%) | 81 | Magdalena Bay (16), The Smiths (14), EDEN (8), The Marías (7) |
| 16 | Folk, jazz & roots | 21.1 (1.9%) | 62 | Lana Del Rey (8), Led Zeppelin (6), Frank Sinatra (4), Los Hermanos (3) |

Range underneath (observed subgenres per core) **[verified]**:
- **Hard & classic rock:** hard rock, garage rock, blues rock, punk
  blues, stoner rock, progressive rock, glam rock, rock & roll, beat
  music, desert rock, space rock, arena rock, roots rock, swamp rock,
  Southern rock, country rock, heartland rock, pub rock, shock rock,
  occult rock, Christian rock
- **Alternative rock:** alternative rock, grunge, post-grunge, emo,
  slacker rock, dolewave
- **Electronic & dance:** electronic, electronica, electronic rock,
  EDM, house, French house, melodic/progressive house, melodic
  techno, UK garage, drum and bass, trip hop, synthwave, industrial,
  industrial rock, EBM, witch house, electroclash, electro swing,
  nu-disco, Italo disco, rave, kawaii future bass, deconstructed club,
  hip house, algorave, dance-rock, dancehall
- **Hip-hop:** hip-hop, rap, trap, pop rap, East Coast hip-hop,
  mafioso rap, psychedelic rap, rap rock, funk metal
- **Metal:** heavy metal, alternative metal, nu metal, groove metal,
  thrash metal, speed metal, metalcore, progressive metal, gothic
  metal, symphonic metal, power metal, sludge metal, industrial metal,
  Neue Deutsche Härte, Christian metal
- **Pop:** pop, dance-pop, pop rock, power pop, traditional pop, easy
  listening, lounge pop, wonky pop
- **Post-punk & darkwave:** post-punk, goth rock, darkwave, coldwave,
  minimal wave, minimal synth, new wave
- **Indie rock:** indie rock, jangle pop, indie folk, bedroom pop,
  math rock, post-rock, crank wave, post-Britpop
- **Art pop & experimental:** art pop, alt-pop, experimental pop,
  baroque pop, art rock, experimental rock, experimental music,
  avant-garde
- **Synth-pop & electropop:** synth-pop, electropop, indietronica,
  hyperpop, electropunk, electroclash, alternative dance
- **Punk:** punk rock, pop-punk, post-hardcore, dance-punk, art punk,
  folk punk, glam punk, melodic hardcore, Midwest emo, noise rock
- **Psychedelic:** psychedelic rock, psychedelic pop, neo-psychedelic,
  psychedelic folk
- **Dream pop & shoegaze:** dream pop, shoegaze, ambient pop, noise
  pop, slowcore, ambient, lo-fi, folktronica, glitch pop
- **R&B, soul & funk:** R&B, alt-R&B, soul, neo soul, funk, funk rock,
  disco
- **Indie pop:** indie pop, folk-pop
- **Folk, jazz & roots:** folk rock, Americana, country, jazz, swing,
  big band, blues, reggae rock, classical, skacore, MPB

### Two context shelves the numbers undercount **[inference]**

These are real existing genres, weakly present in the ≥3-liked sample
but strongly present in his playlists/life — propose keeping them as
visible shelves, not pretending the sample proved them:
- **Japanese:** J-pop (observed: Seiko Oomori), plus city pop and
  Vocaloid (not observed in matched sample; evidence: "Teto &
  Vocaloid" playlist, Rei/Moe Shop/a子/TRiDENT/Cö shu Nie in liked,
  Japanese playlist names). Rei's own genre is unresolved (above).
- **Brazilian:** MPB (observed: Los Hermanos), plus bossa nova, samba,
  Brazilian rock (not observed in matched sample; evidence: "Brazilian"
  playlist, 47 tracks). Liked Songs alone would say he barely listens
  to Brazilian music, which his playlists contradict.

Versus the old invented 41: Shoegaze, City pop, Vocaloid, Surf rock,
Jangle pop, Brazilian rock, Bossa nova, Samba, Country, K-pop,
Classical, Reggae were core-level there but are minor/absent in his
liked. Hip-hop, metal's subgenres, synth-pop/electropop/art pop, and
garage/blues rock were underweighted there. **[verified counts above]**

---

## 4. His own words: playlist-name mining

202 playlists. Separating his personal ones from Spotify-generated
(daylist ×2, Your Top Songs ×3, On Repeat, Repeat Rewind, *Radio ×11,
*Mix, This Is…, Complete Collection, Coffee Shop Vibes, Rock Classics,
Deep House 2027, Minimal Bass, Spooky, Creepy Music Box, 80s songs…,
Whimsigothic Mix, Kawaii Killers, Bullet:…, weekend vibes…) is
**[inference]** — roughly 148 personal / 53 generated by name pattern.
Some "generated-looking" ones he may have saved deliberately; he can
correct the split.

Recurring meaningful words in his personal playlist names **[verified
counts]**: goth (4: Goth Playlist2, More goth, GOTH, GOTH DARKWAVE /
SYNTHWAVE), cyberpunk (3: Cyberpunk, Cyberpunk shit, Cyberpunk?!),
dreamy (2) + shower (2: Dreamy shower, Relaxing Shower dreamy; plus
真夜中のシャワー "midnight shower"), rock (4), jam (4), silly (2:
Silly Boy, Silly boy #2), funk (2: FUNK, Ultra old funk), speed (2) and
rhythm (2 — guitar practice), bangers (2), favorite (2), old (2),
dance (2, incl. "sad and trynna dance"), zef (2, Die Antwoord).

Single-use but telling names **[verified]**: ONEIRIC, Rainy Night,
Midnight Jazz Club, Chill lo-fi, Dark 80's 🌑, weirdo, nothing
matters, Violently Steadfast, FIGHT, Hot Days, Unplugged, Brazilian,
Teto & Vocaloid, Not human anymore, "5:55pm sunlight fading on the
dining table", 🌑🕶️ / 🌑 🦇 / 👾🖤 (emoji-only names), Japanese names
(真夜中のシャワー, 無限, ごめんね, 富江, サイバー萌え！,
２次元しか勝たん, 7転び8起き, REIやる気).

Patterns **[inference]**: he names by mood/aesthetic (goth, cyberpunk,
dreamy, oneiric, spooky-adjacent 🌑🦇), by situation (shower, rainy
night, midnight, hot days), by artist obsession (Rei ×6, Die Antwoord
×5, Grimes ×3), and by guitar practice (jam, speed, rhythm, sick
riffs). "Shower" is a real listening situation for him, not a joke
label. Emoji names suggest visuals already carry vibe meaning for him
— matches the art-layer vision.

---

## 5. Proposed starting vibe adjectives

24 common adjectives, finite at first glance, grouped by similarity
**[inference — proposal]**. ★ = word appears in his own playlist
names **[verified]**; the rest are generic common adjectives to
accept/cut. Situations (shower, night, rainy) are kept separate —
they're context, not adjectives.

- **Soft:** dreamy ★, relaxing ★, calm, cozy
- **Dark:** dark ★, spooky ★(generated-adjacent: Spooky playlists he
  kept), melancholy, mysterious, cold, lonely
- **Bright:** bright, sunny, playful, silly ★, euphoric
- **Warm:** warm, romantic, nostalgic
- **Motion:** energetic, groovy
- **Edge:** heavy, raw, angry, weird ★ (weirdo)

His aesthetic words that are **not adjectives** — genre, vibe, or
their own label type? **[open]**: cyberpunk ★, goth ★, oneiric ★,
zef ★. (Goth/cyberpunk behave like genres in his playlists; oneiric
is dreamy's sharper cousin — keep both, or oneiric replaces dreamy?)

Situations/contexts from his names **[verified]**: shower ★,
midnight/night ★, rainy ★, hot days ★, weekend (generated names, but
kept), morning/evening (daylist). Day/night as mood context is already
in VISION.md.

Deliberately dropped from the old 28 vibes: Floating, Chill (→
relaxing/calm), Rainy/Night/Morning/Driving (→ situations), Polished,
Groovy kept, Bright kept. All reversible — his words win.

---

## 6. Open questions for Andrew

1. **16 cores:** too many, too few? Specifically: Alternative rock vs
   Indie rock as separate cores — real distinction in your head, or
   merge? Same for Pop / Indie pop / Synth-pop / Art pop (four
   pop-ish cores, because the data splits that way).
2. **Hard & classic rock** is #1 mostly via garage/blues rock (Strokes,
   Jack White, White Stripes). Is "garage rock" its own core in your
   head, or does it live under indie/alternative?
3. **Japanese and Brazilian shelves:** visible cores despite thin
   liked-sample evidence, or range-underneath only?
4. **Cyberpunk / goth / oneiric / zef:** genre labels, vibe labels, or
   a third thing (aesthetic)? You have playlists named all four.
5. **Rei and Marry Me:** what genre words would *you* put on them?
   (Also the 22 unmatched small artists — labeling them is exactly
   the labeling layer, but a first word from you beats a blank.)
6. **Vibes list:** which of the 24 are words you'd never say? Which
   missing word do you actually use? Is "spooky" yours or Spotify's?
7. **Situations:** shower / night / rainy / hot days as a separate
   context layer next to vibes — yes? What else is a real situation?
8. MusicBrainz was down (503) for this pass; retrying later would add
   folksonomy tags for the unmatched tail. Worth it, or is
   Wikipedia+Wikidata+your labels enough?
