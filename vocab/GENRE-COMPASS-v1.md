# Genre compass v1 — draft for discussion (2026-12-29)

Andrew's system, applied mechanically to his 164 observed genres. **Discussion draft only — nothing built, no app code/data changed.** Compass v1 may change a lot; alternatives may be added.

**Rules (Andrew, exact):** genres form a tree; placement by NAME — a genre lives inside a branch only if the parent word is in its name (alternative rock inside Rock; dream pop / synth-pop inside Pop, not Rock; post-punk inside Punk). No parent word in the name = top level (shoegaze, darkwave, grunge, new wave). No curated exceptions, no spectrum ordering. Existing real genres only. **Affinity** tracks what sits next to each other sonically so neighbors aren't lost because of the name rule: tree = where it lives, affinity = what it's close to.

Weights = fractional liked-weight from `genre-distribution.json` (164 artists matched, 1,133 of 2,163 liked tracks; an artist's liked count split across their genres). **[verified]** = counted in that data. **[inference]** = Nova's sub-rule/proposal, Andrew decides.

## Sub-rules used to apply the name rule mechanically [inference — confirm or change]

1. **Head word wins.** English genre names end with the parent: the LAST word is the branch. `punk rock` → Rock, `pop-punk` → Punk, `punk blues` → Blues, `pop rap` → Rap, `folk punk` → Punk. The modifier word does not create a second home (affinity carries that instead).
2. **Parent-word set** (real genre roots, finite): rock, pop, metal, punk, hip-hop, rap, blues, folk, house, disco, soul, emo, grunge, psychedelic, hardcore, R&B, jazz, funk, electronic, dance. A branch label can exist with zero own weight if no artist was tagged with the bare word (Metal, Punk, Folk, Hardcore, Dance) — the branch is still real, children prove it.
3. **Fused suffix counts** [proposed]: `electropop`, `hyperpop` → Pop; `electropunk` → Punk; `post-britpop` → Pop. The parent word is in the name, just not separated. Flagged for Andrew's call — rejecting this moves 4 genres (weight 30.4) to top level.
4. **Generic words are not parents:** `music` (house music, experimental music, dance music…), `wave` (new wave, darkwave, coldwave, synthwave…), `core` (metalcore, skacore, slowcore), `tronica` (electronica, indietronica, folktronica), `bass` (kawaii future bass, drum and bass). These stay top level, per Andrew's darkwave/new wave examples. `house music` is treated as the House branch root itself (canonical name for house).
5. **No nesting deeper than one level in v1:** children are flat inside their branch, ordered by weight. Chains like Rock > alternative rock > ? don't exist in the observed names (no genre name contains another full genre name except `east coast hip-hop` > hip-hop, `neo-psychedelic` > psychedelic, `post-grunge` > grunge — all already one step). Deeper nesting can come from labeling later.
6. **Presentation ≠ placement:** everything with no parent word IS top level, but 65 top-level entries is not readable at first glance. Below, branches + heavy orphans come first; light orphans (weight < 2) are listed after, still top level, just collapsed by weight. Nothing was moved to make it prettier.

## 1. The tree

**Top level: 65 entries** — 17 branches (parent-word families) + 48 orphan genres with no parent word. Branches ordered by total branch weight; children by weight. Branch line shows own bare-word weight + children weight.

- **rock** — branch total 409.3 (bare "rock" 17.8 + 37 children 391.5)
  - alternative rock — 86.5
  - indie rock — 66.3
  - hard rock — 37.1
  - garage rock — 28.9
  - blues rock — 21.7
  - art rock — 17.5
  - pop rock — 16.6
  - punk rock — 16.5
  - psychedelic rock — 15.6
  - goth rock — 14.1
  - electronic rock — 8.7
  - experimental rock — 8.1
  - stoner rock — 7.7
  - dance-rock — 6.1
  - industrial rock — 4.3
  - noise rock — 4.2
  - progressive rock — 4.0
  - folk rock — 3.8
  - glam rock — 3.8
  - shock rock — 2.5
  - rap rock — 2.5
  - desert rock — 2.0
  - space rock — 1.5
  - roots rock — 1.4
  - heartland rock — 1.2
  - christian rock — 1.0
  - slacker rock — 1.0
  - reggae rock — 1.0
  - pub rock — 0.8
  - funk rock — 0.8
  - post-rock — 0.8
  - math rock — 0.8
  - arena rock — 0.8
  - swamp rock — 0.6
  - country rock — 0.6
  - southern rock — 0.6
  - occult rock — 0.5
- **pop** — branch total 221.8 (bare "pop" 34.3 + 23 children 187.5)
  - synth-pop — 34.6
  - electropop — 27.3 †
  - art pop — 23.5
  - alt-pop — 21.8
  - indie pop — 16.5
  - dream pop — 15.6
  - dance-pop — 13.6
  - noise pop — 7.8
  - jangle pop — 3.3
  - experimental pop — 3.2
  - baroque pop — 3.0
  - hyperpop — 2.2 †
  - power pop — 2.2
  - psychedelic pop — 2.1
  - ambient pop — 1.7
  - glitch pop — 1.7
  - lounge pop — 1.7
  - J-pop — 1.5
  - folk-pop — 1.4
  - wonky pop — 0.8
  - traditional pop — 0.8
  - bedroom pop — 0.8
  - post-britpop — 0.4 †
- **metal** — branch total 91.1 (bare "metal" 0.0 + 14 children 91.1)
  - alternative metal — 33.1
  - nu metal — 17.3
  - heavy metal — 13.8
  - groove metal — 7.3
  - industrial metal — 4.5
  - progressive metal — 4.3
  - thrash metal — 4.0
  - gothic metal — 1.6
  - symphonic metal — 1.6
  - speed metal — 1.0
  - funk metal — 0.8
  - power metal — 0.8
  - sludge metal — 0.6
  - christian metal — 0.4
- **punk** — branch total 63.1 (bare "punk" 0.0 + 7 children 63.1)
  - post-punk — 44.5
  - dance-punk — 5.8
  - art punk — 5.3
  - pop-punk — 5.2
  - folk punk — 0.8
  - electropunk — 0.8 †
  - glam punk — 0.8
- **hip-hop** — branch total 57.5 (bare "hip-hop" 54.5 + 1 children 3.0)
  - east coast hip-hop — 3.0
- **rap** — branch total 32.2 (bare "rap" 26.0 + 4 children 6.2)
  - mafioso rap — 3.0
  - pop rap — 1.2
  - psychedelic rap — 1.2
  - pop-rap — 0.7
- **blues** — branch total 14.2 (bare "blues" 3.2 + 1 children 11.0)
  - punk blues — 11.0
- **psychedelic** — branch total 13.2 (bare "psychedelic" 8.5 + 1 children 4.7)
  - neo-psychedelic — 4.7
- **grunge** — branch total 12.0 (bare "grunge" 8.0 + 1 children 4.0)
  - post-grunge — 4.0
- **R&B** — branch total 11.7 (bare "R&B" 10.9 + 1 children 0.8)
  - alt-R&B — 0.8
- **house** — branch total 10.0 (bare "house music" 5.3 + 5 children 4.8)
  - french house — 1.2
  - melodic house — 1.0
  - progressive house — 1.0
  - hip house — 0.8
  - witch house — 0.8
- **disco** — branch total 7.3 (bare "disco" 5.5 + 2 children 1.8)
  - italo disco — 1.0
  - nu-disco — 0.8
- **soul** — branch total 6.0 (bare "soul" 5.0 + 1 children 1.0)
  - neo soul — 1.0
- **hardcore** — branch total 5.1 (bare "hardcore" 0.0 + 2 children 5.1)
  - post-hardcore — 4.5
  - melodic hardcore — 0.6
- **folk** — branch total 2.8 (bare "folk" 0.0 + 2 children 2.8)
  - indie folk — 1.8
  - psychedelic folk — 1.0
- **emo** — branch total 2.0 (bare "emo" 1.2 + 1 children 0.8)
  - midwest emo — 0.8
- **dance** — branch total 0.8 (bare "dance" 0.0 + 1 children 0.8)
  - alternative dance — 0.8

† fused-suffix placement (sub-rule 3), pending Andrew's call.

### Top-level orphans, weight ≥ 2 (22)

- new wave — 26.3
- rave — 26.0
- electronic — 20.6
- beat music — 8.5
- electronica — 6.9
- trip hop — 6.2
- darkwave — 5.0
- industrial — 4.6
- experimental music — 4.3
- kawaii future bass — 4.0
- jazz — 3.8
- metalcore — 3.6
- EDM — 3.6
- lo-fi — 3.5
- funk — 3.4
- coldwave — 2.9
- shoegaze — 2.9
- indietronica — 2.6
- minimal wave — 2.3
- rock & roll — 2.2
- avant-garde music — 2.2
- americana — 2.0

### Top-level orphans, weight < 2 (26) — still top level, collapsed by weight only

slowcore (1.8), ambient (1.8), drum and bass (1.7), neue deutsche härte (1.5), dance music (1.2), folktronica (1.2), crank wave (1.2), trap (1.2), dolewave (1.0), classical music (1.0), melodic techno (1.0), algorave (1.0), easy listening (0.8), swing (0.8), big band (0.8), deconstructed club (0.8), country (0.8), synthwave (0.8), electroclash (0.8), electro swing (0.8), dancehall (0.7), MPB (0.6), skacore (0.6), uk garage (0.6), minimal synth (0.6), EBM (0.6)

## 2. Affinity v1 — from Andrew's own artists [verified co-occurrence]

Method: two genres are affinity neighbors when the same matched artist carries both. Strength = cosine similarity over artists weighted by liked count (1.0 = always together in his sample); "shared" = summed liked counts of artists carrying both. This is **his personal affinity**, not musicology: it says what sits next to each other *in his liked songs*. Caveat: Wikipedia genre lists per artist are coarse, and one huge artist (Die Antwoord 52, Eminem 41, Grimes 39) can create a strong-looking pair alone — evidence artists are shown so Andrew can judge.

### alternative rock (86.5, rock)

- indie rock (rock) — affinity 0.45, shared 124 liked via Pixies (23), Cage The Elephant (20), The Smiths (14)
- punk blues (blues) ⇄ — affinity 0.43, shared 47 liked via Cage The Elephant (20), Jack White (16), The White Stripes (11)
- post-punk (punk) ⇄ — affinity 0.42, shared 103 liked via The Cure (21), Cage The Elephant (20), The Smiths (14)
- garage rock (rock) — affinity 0.40, shared 90 liked via Cage The Elephant (20), Jack White (16), Royal Blood (11)
- punk rock (rock) — affinity 0.36, shared 30 liked via Pixies (23), Nirvana (7)

### indie rock (66.3, rock)

- post-punk (punk) ⇄ — affinity 0.68, shared 124 liked via The Strokes (29), Cage The Elephant (20), The Smiths (14)
- garage rock (rock) — affinity 0.62, shared 96 liked via The Strokes (29), Cage The Elephant (20), The White Stripes (11)
- alternative rock (rock) — affinity 0.45, shared 124 liked via Pixies (23), Cage The Elephant (20), The Smiths (14)
- new wave (top-level orphan) ⇄ — affinity 0.40, shared 40 liked via The Strokes (29), Metric (8), Current Joys (3)
- psychedelic rock (rock) — affinity 0.38, shared 39 liked via Cage The Elephant (20), Arctic Monkeys (10), Tame Impala (9)

### hip-hop (54.5, hip-hop)

- trip hop (top-level orphan) ⇄ — affinity 0.38, shared 19 liked via Gorillaz (19)
- electronic (top-level) ⇄ — affinity 0.32, shared 32 liked via Gorillaz (19), Kanye West (6), Honey Claws (4)
- art pop (pop) ⇄ — affinity 0.16, shared 22 liked via Gorillaz (19), Julian Plenti (3)
- alternative rock (rock) ⇄ — affinity 0.13, shared 23 liked via Gorillaz (19), NEFFEX (4)
- hyperpop (pop) ⇄ — affinity 0.11, shared 6 liked via Sophie Powers (6)

### post-punk (44.5, punk)

- new wave (top-level orphan) ⇄ — affinity 0.69, shared 77 liked via The Strokes (29), The Cure (21), Metric (8)
- indie rock (rock) ⇄ — affinity 0.68, shared 124 liked via The Strokes (29), Cage The Elephant (20), The Smiths (14)
- garage rock (rock) ⇄ — affinity 0.60, shared 72 liked via The Strokes (29), Cage The Elephant (20), Arctic Monkeys (10)
- alternative rock (rock) ⇄ — affinity 0.42, shared 103 liked via The Cure (21), Cage The Elephant (20), The Smiths (14)
- goth rock (rock) ⇄ — affinity 0.41, shared 46 liked via The Cure (21), Mareux (5), Nick Cave & The Bad Seeds (4)

### hard rock (37.1, rock)

- heavy metal (metal) ⇄ — affinity 0.69, shared 54 liked via Avenged Sevenfold (18), Disturbed (11), AC/DC (9)
- metalcore (top-level orphan) ⇄ — affinity 0.53, shared 18 liked via Avenged Sevenfold (18)
- progressive metal (metal) ⇄ — affinity 0.52, shared 18 liked via Avenged Sevenfold (18)
- alternative metal (metal) ⇄ — affinity 0.47, shared 51 liked via Avenged Sevenfold (18), Disturbed (11), Queens of the Stone Age (10)
- stoner rock (rock) — affinity 0.40, shared 24 liked via Royal Blood (11), Queens of the Stone Age (10), Wolfmother (3)

### synth-pop (34.6, pop)

- dance-pop (pop) — affinity 0.70, shared 48 liked via Grimes (39), Foster The People (6), Charli xcx (3)
- electropop (pop) — affinity 0.69, shared 68 liked via Grimes (39), Magdalena Bay (16), AURORA (7)
- dream pop (pop) — affinity 0.68, shared 49 liked via Grimes (39), yeule (10)
- art pop (pop) — affinity 0.57, shared 46 liked via Grimes (39), AURORA (7)
- new wave (top-level orphan) ⇄ — affinity 0.46, shared 62 liked via The Strokes (29), Metric (8), Tears For Fears (7)

### pop (34.3, pop)

- rock (rock) ⇄ — affinity 0.81, shared 52 liked via The Beatles (34), The Rolling Stones (6), Poppy (5)
- beat music (top-level orphan) ⇄ — affinity 0.80, shared 34 liked via The Beatles (34)
- psychedelic (psychedelic) ⇄ — affinity 0.80, shared 34 liked via The Beatles (34)
- soul (soul) ⇄ — affinity 0.27, shared 17 liked via Michael Jackson (11), Kanye West (6)
- alt-pop (pop) — affinity 0.25, shared 25 liked via Melanie Martinez (16), Tate McRae (6), Lilyisthatyou (3)

### alternative metal (33.1, metal)

- nu metal (metal) — affinity 0.77, shared 61 liked via Slipknot (22), Deftones (12), Disturbed (11)
- groove metal (metal) — affinity 0.58, shared 22 liked via Slipknot (22)
- heavy metal (metal) — affinity 0.49, shared 32 liked via Avenged Sevenfold (18), Disturbed (11), Alice In Chains (3)
- metalcore (top-level orphan) ⇄ — affinity 0.48, shared 18 liked via Avenged Sevenfold (18)
- progressive metal (metal) — affinity 0.47, shared 18 liked via Avenged Sevenfold (18)

### garage rock (28.9, rock)

- punk blues (blues) ⇄ — affinity 0.64, shared 56 liked via Cage The Elephant (20), Jack White (16), The White Stripes (11)
- indie rock (rock) — affinity 0.62, shared 96 liked via The Strokes (29), Cage The Elephant (20), The White Stripes (11)
- post-punk (punk) ⇄ — affinity 0.60, shared 72 liked via The Strokes (29), Cage The Elephant (20), Arctic Monkeys (10)
- blues rock (rock) — affinity 0.48, shared 58 liked via Jack White (16), Royal Blood (11), The White Stripes (11)
- new wave (top-level orphan) ⇄ — affinity 0.45, shared 29 liked via The Strokes (29)

### electropop (27.3, pop)

- dance-pop (pop) — affinity 0.80, shared 42 liked via Grimes (39), Charli xcx (3)
- art pop (pop) — affinity 0.78, shared 62 liked via Grimes (39), Melanie Martinez (16), AURORA (7)
- dream pop (pop) — affinity 0.75, shared 39 liked via Grimes (39)
- synth-pop (pop) — affinity 0.69, shared 68 liked via Grimes (39), Magdalena Bay (16), AURORA (7)
- alt-pop (pop) — affinity 0.44, shared 44 liked via Magdalena Bay (16), Melanie Martinez (16), AURORA (7)

### new wave (26.3, top-level orphan)

- post-punk (punk) ⇄ — affinity 0.69, shared 77 liked via The Strokes (29), The Cure (21), Metric (8)
- synth-pop (pop) ⇄ — affinity 0.46, shared 62 liked via The Strokes (29), Metric (8), Tears For Fears (7)
- garage rock (rock) ⇄ — affinity 0.45, shared 29 liked via The Strokes (29)
- goth rock (rock) ⇄ — affinity 0.45, shared 27 liked via The Cure (21), Joy Division (3), Gary Numan (3)
- indie rock (rock) ⇄ — affinity 0.40, shared 40 liked via The Strokes (29), Metric (8), Current Joys (3)

### rap (26.0, rap)

- rave (top-level orphan) ⇄ — affinity 1.00, shared 52 liked via Die Antwoord (52)

### rave (26.0, top-level orphan)

- rap (rap) ⇄ — affinity 1.00, shared 52 liked via Die Antwoord (52)

### art pop (23.5, pop)

- electropop (pop) — affinity 0.78, shared 62 liked via Grimes (39), Melanie Martinez (16), AURORA (7)
- dance-pop (pop) — affinity 0.77, shared 39 liked via Grimes (39)
- dream pop (pop) — affinity 0.73, shared 39 liked via Grimes (39)
- synth-pop (pop) — affinity 0.57, shared 46 liked via Grimes (39), AURORA (7)
- trip hop (top-level orphan) ⇄ — affinity 0.37, shared 19 liked via Gorillaz (19)

### alt-pop (21.8, pop)

- experimental pop (pop) — affinity 0.58, shared 16 liked via Magdalena Bay (16)
- electropop (pop) — affinity 0.44, shared 44 liked via Magdalena Bay (16), Melanie Martinez (16), AURORA (7)
- indie pop (pop) — affinity 0.41, shared 23 liked via Magdalena Bay (16), The Marías (7)
- americana (top-level orphan) ⇄ — affinity 0.29, shared 8 liked via Lana Del Rey (8)
- baroque pop (pop) — affinity 0.26, shared 8 liked via Lana Del Rey (8)

### blues rock (21.7, rock)

- punk blues (blues) ⇄ — affinity 0.54, shared 36 liked via Jack White (16), The White Stripes (11), The Black Keys (9)
- garage rock (rock) — affinity 0.48, shared 58 liked via Jack White (16), Royal Blood (11), The White Stripes (11)
- experimental rock (rock) — affinity 0.43, shared 16 liked via Jack White (16)
- alternative rock (rock) — affinity 0.33, shared 56 liked via Jack White (16), Royal Blood (11), The White Stripes (11)
- rock & roll (top-level orphan) ⇄ — affinity 0.31, shared 9 liked via AC/DC (9)

### electronic (20.6, top-level)

- trip hop (top-level orphan) ⇄ — affinity 0.65, shared 19 liked via Gorillaz (19)
- hip-hop (hip-hop) ⇄ — affinity 0.32, shared 32 liked via Gorillaz (19), Kanye West (6), Honey Claws (4)
- psychedelic pop (pop) ⇄ — affinity 0.31, shared 9 liked via Tame Impala (9)
- alternative rock (rock) ⇄ — affinity 0.27, shared 36 liked via Gorillaz (19), EDEN (8), Depeche Mode (6)
- art pop (pop) ⇄ — affinity 0.26, shared 19 liked via Gorillaz (19)

### rock (17.8, rock)

- beat music (top-level orphan) ⇄ — affinity 0.95, shared 34 liked via The Beatles (34)
- psychedelic (psychedelic) ⇄ — affinity 0.95, shared 34 liked via The Beatles (34)
- pop (pop) ⇄ — affinity 0.81, shared 52 liked via The Beatles (34), The Rolling Stones (6), Poppy (5)
- blues (blues) ⇄ — affinity 0.13, shared 6 liked via The Rolling Stones (6)
- classical music (top-level orphan) ⇄ — affinity 0.11, shared 4 liked via Paul McCartney (4)

### art rock (17.5, rock)

- dance-punk (punk) ⇄ — affinity 0.39, shared 13 liked via Franz Ferdinand (13)
- art punk (punk) ⇄ — affinity 0.38, shared 13 liked via Franz Ferdinand (13)
- progressive rock (rock) — affinity 0.35, shared 14 liked via Muse (9), Pink Floyd (5)
- space rock (rock) — affinity 0.34, shared 9 liked via Muse (9)
- dance-rock (rock) — affinity 0.32, shared 13 liked via FFS (9), Arcade Fire (4)

### nu metal (17.3, metal)

- alternative metal (metal) — affinity 0.77, shared 61 liked via Slipknot (22), Deftones (12), Disturbed (11)
- groove metal (metal) — affinity 0.75, shared 22 liked via Slipknot (22)
- rap rock (rock) ⇄ — affinity 0.20, shared 7 liked via Linkin Park (7)
- art rock (rock) ⇄ — affinity 0.19, shared 12 liked via Deftones (12)
- gothic metal (metal) — affinity 0.18, shared 6 liked via Evanescence (6)

⇄ = neighbor lives in a different branch / top level — exactly what affinity exists to recover.

### Strongest cross-branch affinities (by shared liked weight)

- **indie rock** (rock) ⇄ **post-punk** (punk) — affinity 0.68, shared 124 via The Strokes (29), Cage The Elephant (20), The Smiths (14)
- **alternative rock** (rock) ⇄ **post-punk** (punk) — affinity 0.42, shared 103 via The Cure (21), Cage The Elephant (20), The Smiths (14)
- **new wave** (top-level orphan) ⇄ **post-punk** (punk) — affinity 0.69, shared 77 via The Strokes (29), The Cure (21), Metric (8)
- **garage rock** (rock) ⇄ **post-punk** (punk) — affinity 0.60, shared 72 via The Strokes (29), Cage The Elephant (20), Arctic Monkeys (10)
- **new wave** (top-level orphan) ⇄ **synth-pop** (pop) — affinity 0.46, shared 62 via The Strokes (29), Metric (8), Tears For Fears (7)
- **garage rock** (rock) ⇄ **punk blues** (blues) — affinity 0.64, shared 56 via Cage The Elephant (20), Jack White (16), The White Stripes (11)
- **hard rock** (rock) ⇄ **heavy metal** (metal) — affinity 0.69, shared 54 via Avenged Sevenfold (18), Disturbed (11), AC/DC (9)
- **rap** (rap) ⇄ **rave** (top-level orphan) — affinity 1.00, shared 52 via Die Antwoord (52)
- **pop** (pop) ⇄ **rock** (rock) — affinity 0.81, shared 52 via The Beatles (34), The Rolling Stones (6), Poppy (5)
- **indie rock** (rock) ⇄ **synth-pop** (pop) — affinity 0.32, shared 52 via The Strokes (29), Tame Impala (9), Metric (8)
- **alternative metal** (metal) ⇄ **hard rock** (rock) — affinity 0.47, shared 51 via Avenged Sevenfold (18), Disturbed (11), Queens of the Stone Age (10)
- **alternative rock** (rock) ⇄ **punk blues** (blues) — affinity 0.43, shared 47 via Cage The Elephant (20), Jack White (16), The White Stripes (11)
- **goth rock** (rock) ⇄ **post-punk** (punk) — affinity 0.41, shared 46 via The Cure (21), Mareux (5), Nick Cave & The Bad Seeds (4)
- **alternative rock** (rock) ⇄ **new wave** (top-level orphan) — affinity 0.24, shared 45 via The Cure (21), Metric (8), The Killers (6)
- **alternative rock** (rock) ⇄ **art pop** (pop) — affinity 0.19, shared 44 via Gorillaz (19), Radiohead (11), Björk (8)

### Name-rule separations checked against his data

- dream pop ⇄ shoegaze: affinity 0.26, shared 15 via yeule (10), Jadu Heart (5).
- post-punk ⇄ new wave: affinity 0.69, shared 77 via The Strokes (29), The Cure (21), Metric (8), The Killers (6).
- post-punk ⇄ goth rock: affinity 0.41, shared 46 via The Cure (21), Mareux (5), Nick Cave & The Bad Seeds (4), She Wants Revenge (4).
- darkwave ⇄ goth rock: affinity 0.09, shared 5 via Mareux (5).
- darkwave ⇄ synth-pop: affinity 0.06, shared 6 via Depeche Mode (6).
- synth-pop ⇄ new wave: affinity 0.46, shared 62 via The Strokes (29), Metric (8), Tears For Fears (7), Depeche Mode (6).
- hip-hop ⇄ rap: **no shared artist in his matched sample** — affinity not supported by his data (general-knowledge inference only, if kept).
- rap ⇄ rave: affinity 1.00, shared 52 via Die Antwoord (52).
- punk rock ⇄ post-punk: affinity 0.01, shared 3 via Gary Numan (3).
- grunge ⇄ alternative rock: affinity 0.16, shared 23 via Nirvana (7), Tigercub (5), cleopatrick (4), Pearl Jam (4).
- electronic ⇄ electronica: **no shared artist in his matched sample** — affinity not supported by his data (general-knowledge inference only, if kept).
- indie pop ⇄ indietronica: affinity 0.34, shared 13 via EDEN (8), Metronomy (5).
- metalcore ⇄ alternative metal: affinity 0.48, shared 18 via Avenged Sevenfold (18).
- trip hop ⇄ hip-hop: affinity 0.38, shared 19 via Gorillaz (19).
- J-pop ⇄ punk rock: affinity 0.11, shared 3 via Seiko Oomori (3).

## 3. Problems / edge cases — Andrew decides

1. **punk rock (16.5) lives in Rock** (head word), while post-punk (44.5) lives in Punk. Same family, two homes — affinity links them weakly in his data (see check above). Accept head-word rule, or is punk rock the one dual-parent exception? Nova proposes: accept, affinity carries it. [inference]
2. **Fused suffixes:** electropop (27.3), hyperpop (2.3), electropunk (0.8), post-britpop (0.4) placed by suffix. If suffix doesn't count, all four go top level and Pop loses its #2 child. Nova proposes: suffix counts — the word IS in the name.
3. **rap (26.0) vs hip-hop (54.5):** both top-level roots with own children (mafioso rap, pop rap… / east coast hip-hop). In his data they never co-occur on the same artist (Eminem = hip-hop only, Die Antwoord = rap+rave). Keep both as separate branches, or is one the parent word of the other in Andrew's head? Name rule alone can't merge them.
4. **trap (1.3) is a top-level orphan** — no parent word. Sonically hip-hop's child, name rule says top. Affinity: trap ⇄ hip-hop via Travis Scott. Accept + affinity, presumably.
5. **Japanese shelf under name rule:** J-pop (1.5) → Pop branch (head word). City pop (not in matched sample) → Pop. Vocaloid (not observed) → top-level orphan, no parent word. So "Japanese" is not a branch the name rule can produce — it's a context/language shelf across branches, like Brazilian. Keep context shelves as a separate layer from the tree? Nova proposes yes: tree = genre name, shelf = origin/language, affinity = sound. Three different questions, three layers.
6. **Brazilian shelf:** MPB (0.6) → top-level orphan (acronym, no parent word). Bossa nova / samba (not observed) → top-level orphans. Brazilian rock → Rock. Same conclusion as Japanese: context shelf, not branch.
7. **zef / cyberpunk / goth / oneiric:** none observed as artist genres; all four are Andrew's playlist words. Under name rule each would be a top-level orphan if admitted as genre. But goth already has goth rock (14.1, Rock branch) and gothic metal (1.6, Metal) — is bare "goth" a branch parent (goth rock would move), a vibe, or an aesthetic label type? Same question for cyberpunk/oneiric/zef. Carried over from VOCABULARY.md open question 4.
8. **metalcore (3.6) / skacore / slowcore:** "core" not a parent (sub-rule 4), so top level — metalcore sits outside Metal despite the name starting with metal. Prefix doesn't count, only head/suffix. Andrew's call if that feels wrong.
9. **electronica (6.9) vs electronic (20.6):** separate top-level entries, and surprisingly NO shared artist in his sample, so affinity does not link them. Merge as same word family by name similarity, or keep both real genre names as-is? Nova proposes keep both; labeling will link them if he hears them as neighbors.
10. **65 top-level entries is a lot.** Branches (17) + heavy orphans (22) = 39 at first glance if light orphans collapse by weight. Is weight-collapse acceptable presentation, or does Andrew want a different first-glance cut (e.g. only branches + orphans he labels)?
11. **Dance branch has one child** (alternative dance 0.8) and no bare weight; dance-pop/dance-rock/dance-punk went to Pop/Rock/Punk by head word. Keep a one-child branch, or does Dance dissolve into top level? Same mini-question for Emo (midwest emo), Soul (neo soul), R&B (alt-R&B), Grunge (post-grunge), Psychedelic (neo-psychedelic), Blues (punk blues).
12. **beat music (8.5, The Beatles)** and other one-artist genres (rave 26.0 = Die Antwoord alone; punk blues 11.0 ≈ Jack White family) — weight reflects one obsession, not breadth. Affinity evidence lines expose this; tree placement unaffected.
