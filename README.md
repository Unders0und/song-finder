# Active Listening

Andrew's personal music library + playlist-building app. **v3.2.1 · 2026-12-30.**
Live at https://unders0und.github.io/song-finder/ (public GitHub repo
Unders0und/song-finder + Pages, Andrew's choice). Not a Muse Space, not
on Cloudflare — a static, dependency-free web app. English UI only.
(Repo/URL keep the old Song Finder name; the app is Active Listening.)

## Shape — 50% library, 50% navigation

Two bottom buttons: **Library** (first) and **Navigation**. Dark neutral
chrome; album/fed art carries the feeling. No sliders, no fixed "tonight".

**Library** starts with playlists (cover + name), search across
playlists/artists/songs, a quiet system line (Liked songs · Listen later),
then dimensions: Artists, Albums, Genres, Vibes, Collections.
Playlists can be sorted (my order / name / most songs), reordered by hold-and-drag in
my-order mode (never arrows — same for saved playlists, collections
and their items, folders, and the final playlist), renamed in-app, and filed into folders. Collections hold
playlists, artists, genres and vibes together. Saved app playlists sit
at the top and reopen into the journey end. Honest gap: the snapshot has
no album names, so Albums is parked until a refresh brings them.

**Navigation** doors: Discover song, Build a playlist, Discover, Label,
Genre compass, Vibe compass, Floating toward you (listen later).
Label / Discover / Discover song interiors are **parked** by Andrew —
the doors show an honest parked state, nothing invented. The compasses
are read-only organized views of `vocab/GENRE-COMPASS-v1.md` and
`vocab/VIBE-COMPASS-v1.md` (both drafts).

## Build a playlist — the journey

Five swipeable/tappable tabs over one shared state; start anywhere,
recommendations react to everything: **Song, Vibes, Genre, Name, Image**.
A subtle portal motif (Chrono Trigger: jump in, destination unknown).
Three magnetic panels — **Setup** (tabs/search, pull-to-reveal above),
**Reference** (the resting screen), **Recommendations** (below). Pulls (touch or mouse/pen drag)
translate the journey by CSS transform only, glued to the finger
(Setup reveal 0.72x, other switches 0.92x), with zero scroll writes
or re-renders mid-pull; hold still and it stays, reverse and it
follows back, release settles by position + velocity and syncs
scroll once. Tall content (Liked list, chips) keeps native scroll.

- **Song** — search; layers Filtered / Liked, all / Playlists / Library.
  Filtered library deals groups of 9 (keep reference songs, kick, deal
  more, no repeats). Recommendations below in the same layout, with
  their own deal-more button — and they are **genuinely new only**:
  not in his liked songs, not in any of his playlists, fenced by track
  ID and normalized title+artist against the full library (a
  different-ID remaster/version of a library song is not new), labeled
  "New for you · why" per card. The two halves snap: one swipe from
  the top half settles on Recommendations, in clean view and normal
  Song tab alike (proximity + snap-stop, so tall top halves can still
  rest mid-way). Card tap cycle: tap = Like; tap already-liked = Like /
  Kick / Later around the same-size card (side depends on column) +
  Play below (opens modal player); tap with buttons visible = undo
  Like. Closing the player stops the song. Player uses Spotify's
  Embed IFrame API (loadEntity + play() on Play/Next/Prev) for
  Next/Previous autoplay, plain embed as fallback. Tapping the shiny portal circle toggles clean view: back,
  playlist button, tabs and search hide, leaving layers, cards and
  deal-more; scroll snaps down to recommendations. Tap it again to
  restore.
- **Vibes** — organized chips by dimension (Mood, Energy, Weight,
  Temperature, Aesthetic, Situations), parent first, flavors after.
  **Tap = YES (filled), hold = NO (struck), unsaid = outline.**
  Silence is not a no.
- **Genre** — organized chips by branch (name rule), tap YES / hold NO,
  affinity "close" genres gather around every tap, search, country
  filter, era statement (snapshot has no release years yet, so era
  doesn't filter until a refresh).
- **Name** — the name's words feed the journey; suggestions from the
  journey so far + Andrew's own playlist naming style.
- **Image** — feed art (downscaled, stored on device), label it with
  compass words, pick from fed art (suggested by journey-matching
  labels); labels feed recommendations and the cover.

**Recommendations everywhere have two layers**: Full journey (default)
and This-tab-only — so a too-specific journey never loses the popular
recommendations for a single context. Every bottom-half grid on every
tab, both layers, is genuinely-new only (hard fence above); library
songs appear as recommendations only at the journey end, under
More from your library.
Save-for-later works anywhere a song appears; kicking asks why
(not for this playlist → floats toward its mood / too much of a stated
vibe or genre / never / just deal another).

**Journey end**: Reference Songs (collapsed by default), New for you,
More from your library — bigger headers collapse/expand each list,
tracklists are self-contained scrolls, tapping a song adds it to the
final playlist and untapping removes it, fixed ▶ Play and ↻ Refresh
buttons sit on each suggestion item (refresh-list stays per list),
final playlist count always visible, Listen
(embedded Spotify player), Save in app, Copy Spotify links (real Spotify
playlist creation needs an auth route this static app doesn't have).
The journey stays open — step back in anytime. Journeys can also start
from the library (playlist, artist, genre, vibe).

## Data model (honest snapshot, no live auth)

`data.js`: library snapshot 2026-12-28, fully paginated — 202 playlists,
2,163 liked songs, 5,391 unique library tracks — plus 589 new-song
candidates, of which 577 pass the genuinely-new fence (12 are
different-ID versions of library songs and are fenced out).
Track genre/vibe tagging is the v2 tagging (41 genres); the 164-genre
compass vocabulary is shown read-only until tracks are retagged.
Album art is fetched via Spotify oEmbed only for visible/nearby cards
through a paced queue (max 2 concurrent, deduped, persistent cache +
negative cache, global cooldown on 429 — Library once fired 201
concurrent requests and Spotify rate-limited the player embed).
The player is one persistent iframe whose src changes only on
Play/Next/Prev/retry; on a known cooldown or embed failure it shows
an honest rate-limit fallback (Open in Spotify / Retry preview)
with Like/Kick/Later still working. Song tab → Playlists → tapping a
playlist opens its tracklist inside the journey to pick reference
songs. Selected cards stay the same size with small side buttons and
Play below; any action returns the card to normal.

Journeys, saved playlists, fed art, listen-later, folders, collections,
renames and order live in localStorage on his device — **don't clear
site data**. To refresh data: ask Nova to re-snapshot (always paginate
Liked, every playlist, and the playlist list until `next` is absent),
regenerate `data.js`, rebuild, push.

## Run it

- **Phone / anywhere:** https://unders0und.github.io/song-finder/ or
  open `song-finder.html` — one self-contained file, no server/login.
- **PC / PWA:** serve this folder and open `index.html`.

## Tests

`node test.js` — 1,448 checks: v2 logic (groups, counts, fence, angles,
rerolls, shelf, seeds, saved profiles) plus v3 journey logic (exclusive
selection tap/hold, compass/branch coverage, name-word parsing,
two-layer context isolation, genuinely-new fence by ID + title/artist
in every tab/layer incl. deal-more, DEFINITELY NOT penalty,
deal-without-repeats, final selection).
`NODE_PATH=<jsdom> node dom-test.js` — 166-check DOM walk (library →
doors/parked → journey, card highlight Like/Kick/Later/Play, autoplay
Next/Prev, clean portal mode, genuinely-new bottom half on every tab,
snap-half structure, end collapse/tap-toggle → floating). Phone
viewports verified headless Chromium 360/390/412, screenshots in
`audit/phone-v313/` (normal + clean top/bottom halves snapped,
programmatic snap offsets + touch-fling landings, zero overflow /
sub-48 targets in measurements).
`node build.js` rebuilds `song-finder.html`.

## Files

- `index.html`, `styles.css`, `app.js`, `data.js`, `manifest.webmanifest`
  — the app as separate files (GitHub Pages serves these)
- `assets/` — Portal rings logo (Andrew's pick, 2026-12-29): `logo.svg`
  (full, maskable-safe) + `logo-mark.svg` (tight crop, favicon/header/
  shiny-circle toggle), PNG derivatives `logo.png`, `icon-192/512.png`,
  `icon-maskable-512.png`, `apple-touch-icon.png` (180), `favicon-16/32.png`,
  `favicon.ico`. Note: the GitHub connector snapshot push is UTF-8-only, so
  PNG/ICO binaries live locally; the served app uses the SVG logo/icons.
- `song-finder.html` — single-file build
- `build.js`, `test.js`, `dom-test.js`
- `VISION.md`, `ROADMAP.md`, `vocab/` — design vision, parked items,
  genre/vibe compass drafts
- `audit/` — 2026-12-28 audit behind v2.0
