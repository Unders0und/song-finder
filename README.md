# Song Finder

Andrew's personal song recommendation app. Private project, just for him.
Not a Muse Space, not on Cloudflare — a static, dependency-free web app.

## The flow — "Let's build your profile tonight"

1. **Vibes** — pick from 28 vibes, grouped by similarity (Soft & dreamy,
   Dark & moody, Bright & sunny, Warm & tender, Groove & motion,
   Edge & intensity): dreamy, dark, bright, energetic, chill,
   melancholy, groovy, heavy, floating, nostalgic, angry, calm, romantic,
   lonely, euphoric, mysterious, warm, cold, rainy, sunny, night, morning,
   driving, raw, polished, weird, cozy, playful).
2. **Genre(s)** — pick from 41 genres, grouped by similarity (Japanese,
   Dreamy & indie rock, Punk & dark, Heavy & classic rock, Brazilian &
   roots, Soul/groove/pop, Electronic & calm): shoegaze, dream pop, Japanese indie,
   J-pop, city pop, Vocaloid, post-punk, goth, new wave, indie/alternative/
   garage/punk/hard/classic/surf/psychedelic/jangle rock, Brazilian rock,
   MPB, bossa nova, samba, jazz, blues, folk, country, soul, funk, disco,
   R&B, hip-hop, electronic, synthwave, ambient, trip-hop, lo-fi, pop,
   K-pop, classical, reggae).
3. **Songs** — "Can you pick 1 song that you would like to listen?" then
   "Can you pick another?" Pick as many as you can from **all 2,163 liked
   songs**, **all 202 playlists** (tap a playlist to pick from it), or the
   **For your profile** tab — your own songs already filtered and ranked by
   the vibes/genres you picked, best matches first. Search works in every
   tab; picked songs are removable.
4. **Build my profile** → **10 recommendations**, all distinct, never a
   song you picked:
   - **Your 5 picks** — genuinely new songs only (not in your liked songs
     or any playlist): one based on your vibes, one on vibes + picked
     songs, one on your genre(s), one on genre + picked songs, one on your
     picked songs.
   - **5 from your library** — the same five angles, restricted to songs
     already in your liked songs or any of your playlists.

Every card has Spotify + YouTube links, a saved/new label, a why-it-fits
note, an **Another** reroll (never repeats the card or duplicates another
card; new cards stay new, library cards stay in the library), and Keep / Skip feedback stored
in localStorage that shapes future picks. **Skip** can be undone with the
**Back** button (sticky bar naming the skipped song, plus a Back button on
the card) — Back steps through multiple skips in reverse order, restores
the exact song, and undoes its skip penalty. **Keep** adds the song to
**Your playlist**, a visible in-page playlist built one song at a time
(persisted in localStorage, removable songs, clear, Copy Spotify links to
turn it into a real Spotify playlist — the static file can't create one
itself). **Build playlist — add all 10** adds all 10 current
recommendations at once, deduped.

## Run it

- **Phone / anywhere:** open `song-finder.html` — one self-contained file
  with all data embedded. No server, no login, no API keys.
- **PC / PWA:** serve this folder and open `index.html`, e.g.
  `python3 -m http.server 8765` then http://127.0.0.1:8765/

## Data model (honest snapshot, no live auth)

There is no backend and no Spotify/YouTube login in the app. `data.js`
(embedded in `song-finder.html`) is a snapshot taken 2026-12-28 through
Nova's Spotify connection, fully paginated (every playlist followed to
the last page): all 202 of Andrew's playlists, 2,163 liked songs and
5,391 unique library tracks, plus a curated catalog of candidate songs
(81 verified; 17 turned out to already be in the full library, leaving
64 new), each
verified by exact title + artist search on Spotify and tagged with
genre / language / vibe / situation. Candidate coverage spans jazz, bossa,
samba, MPB, soul, funk, R&B, hip-hop, ambient, folk, blues, classical,
K-pop, lo-fi, metal, punk, surf, goth, new wave, psychedelic, trip-hop,
city pop/J-pop, pop, reggae and country. Wrong-artist search matches
(covers) were excluded rather than substituted.

To refresh: ask Nova to re-snapshot the playlists and candidate catalog,
regenerate `data.js`, rebuild `song-finder.html`, and push a new commit.
Playlists are identified by Spotify URI, not name (Andrew has two
playlists with the same name).

## Tests

`node test.js` — 1,181 checks: vibe/genre counts, similarity-group
coverage (all 28/41 exactly once) and genre coverage, library
counts, 10 distinct results across profiles, picked-song exclusion,
library-only restriction, five-angle ordering, reroll distinctness,
category scoring using its labeled inputs, skip→Back exact restore
(including multi-skip reverse order and penalty undo), and Keep /
Build-playlist dedupe. `node build.js` rebuilds `song-finder.html`.

## Files

- `song-finder.html` — single-file build (data + CSS + JS embedded)
- `index.html`, `styles.css`, `app.js`, `data.js`, `manifest.webmanifest`
  — the same app as separate files for local serving / PWA install
- `test.js` — logic tests
