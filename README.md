# Song Finder

Andrew's personal song recommendation app. **v2.0 · 2026-12-29.**
Live at https://unders0und.github.io/song-finder/ (public GitHub repo
Unders0und/song-finder + Pages, Andrew's choice). Not a Muse Space, not
on Cloudflare — a static, dependency-free web app. English UI only.

## The flow — "Let's build your profile tonight"

1. **Profile (one screen)** — pick vibes (28, grouped by similarity) and
   genre(s) (41, grouped) together. Both skippable; you can build from
   songs alone.
2. **Songs** — "Can you pick 1 song that you would like to listen?" then
   "Can you pick another?" Pick as many as you can. The main road is the
   **Tonight shelf**: 9 of his own songs matching the profile, album-art
   cards, tap to pick/unpick, **Shuffle shelf** deals 9 more without
   losing picks. Backup tabs: **Search** (all library, debounced, focus
   never lost), **Liked**, **Playlists**, **Artists**. A whole playlist
   or artist can be **seeded** instead of/in addition to songs; seeds
   influence the picks-based angles through their tracks' genres, vibes
   and artists. The picked bar is always visible with removable chips.
3. **Listen mode** — one song at a time (n/10), embedded Spotify player
   so he can press play without leaving, why-it-fits + angle + New/Library
   label, Keep / Skip / Another / Back in fixed slots (Back disabled,
   never vanished; multi-skip undo restores the exact song).
4. **Summary** — all 10: **Your 5 picks** (genuinely new songs only, not
   in liked or any playlist) + **5 from your library**, same five angles
   each (vibes / vibes+picks / genre / genre+picks / picks), never a
   picked song, rerolls keep the new-vs-library fence and distinctness.
   Playlist tray (Keep one by one, remove, Copy Spotify links, Clear
   with exact-scope confirm), **Build playlist — add all 10** deduped,
   skipped list with Undo/Reset (never silently banned forever),
   **Save this profile** for another night (home shows saved profiles,
   one-tap reuse, delete with confirm), **Build another profile** with
   exact-scope confirm before wiping.

## Design system (guitar-app discipline)

One primary button per screen, always in the fixed bottom bar above the
safe area; Back 48px top-left to the previous step; chips 48px with
picked counts; fixed-size rows/cards; Keep · Skip · Another · Back in
fixed equal slots on every card; danger is pink-outlined and always
confirms with the exact scope (Cancel deletes nothing, backdrop =
Cancel); in-place updates + scroll preservation so nothing jumps under
the finger; `aria-pressed`/`aria-selected`; press feedback; Android
safe-area + margin above the bottom navigation. Version label in the
footer (v2.0 · 2026-12-29).

Album art is lazy-fetched per visible song/playlist from Spotify oEmbed
(`https://open.spotify.com/oembed?url=…`, CORS `*`), cached in
localStorage, over a fixed-aspect initials placeholder so loading never
shifts layout; offline it just stays initials.

## Data model (honest snapshot, no live auth)

No backend, no Spotify/YouTube login in the app. `data.js` (embedded in
`song-finder.html`):

- **Library snapshot 2026-12-28**, fully paginated through Nova's
  Spotify connection: all 202 playlists, 2,163 liked songs, 5,391
  unique library tracks.
- **New-song catalog: 589 candidates** (was 64). The original 64
  hand-verified candidates plus 525 collected 2026-12-29 via Spotify
  playlist search per genre (top relevant public playlists, playable
  non-saved tracks), excluding anything in his library by track id and
  by normalized title+artist, deduped, artist-capped. Coverage: all 41
  genres, ~13 each (Country 11, Hip-hop 12 in the added set). Tagging is
  honest source-query tagging: `genres` = the genre playlist(s) it came
  from, `vibe` = a genre-level default vector, `lang` only where the
  genre implies it (Japanese/Portuguese/Korean), else null.

To refresh: ask Nova to re-snapshot the library (always paginate Liked,
every playlist, and the playlist list until `next` is absent) and/or
grow the candidate catalog the same way, regenerate `data.js`, rebuild,
push. Playlists are identified by Spotify URI, not name.

Keep/Skip feedback, the in-page playlist, saved profiles and the art
cache live in localStorage on his device.

## Run it

- **Phone / anywhere:** https://unders0und.github.io/song-finder/ or
  open `song-finder.html` — one self-contained file, no server/login.
- **PC / PWA:** serve this folder and open `index.html`, e.g.
  `python3 -m http.server 8765` then http://127.0.0.1:8765/

## Tests

`node test.js` — 1,247 checks: 28/41 similarity groups exactly once,
library counts (2,163 / 202 / 5,391), new pool ≥ 400 with per-genre
coverage and zero library overlap (id and title+artist), 10 distinct
results across profiles incl. 60 random profiles, picked exclusion,
new/library fence through rerolls and skips, five-angle ordering,
category scoring using its labeled inputs, profile-filtered shelf pool,
Tonight shelf dealing (9, library-only, profile-matched, shuffle
excludes picks, ≤2/artist, liked fallback), playlist/artist seed
scoring and seed-only builds, saved-profile serialize/parse round-trip
and validation, skip→Back exact restore (multi-skip reverse order,
penalty undo), Keep/Build-playlist dedupe. `node build.js` rebuilds
`song-finder.html`.

UI verified with a jsdom DOM walk (65 checks: home → profile chips →
shelf pick/shuffle → artist/playlist seeds → search focus → build →
Listen keep/skip/back/another/next → summary → save profile → confirm
Cancel paths for clear/delete/build-another → load profile → back
chain). No headless browser exists on the VM, so no true phone-viewport
render/screenshot verification — CSS is fixed-size/no-overflow by
construction and needs Andrew's phone as the final check.

## Files

- `index.html`, `styles.css`, `app.js`, `data.js`, `manifest.webmanifest`
  — the app as separate files (GitHub Pages serves these)
- `song-finder.html` — single-file build (data + CSS + JS embedded)
- `build.js` — rebuilds the single file
- `test.js` — logic tests
- `audit/` — 2026-12-28 audit + fixed-design preview that v2.0 implements
