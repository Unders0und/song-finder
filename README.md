# Active Listening

Andrew's personal music library + playlist-building app. **v3.9.6 · 2026-12-31.**
Live at https://unders0und.github.io/song-finder/ (public GitHub repo
Unders0und/song-finder + Pages, Andrew's choice). Not a Muse Space, not
on Cloudflare — a static, dependency-free web app. English UI only.
(Repo/URL keep the old Song Finder name; the app is Active Listening.)

## Shape — 50% library, 50% navigation

Bottom bar: **Library** and **Navigation** as plain text (no shapes),
circular **portal** center. Outside a journey the portal enters one;
inside, it opens the final playlist in one tap (tap again to return).
No counter on it — a flow of energy mixing the colors already in
the mix (violet ALL / amber Reference, weighted by picks), swirling like a portal; picked art flies into its center
and fades out after the fly-in instead of staying. Portal back
from the final returns to the panel he left (Recommendations
returns to Recommendations, list mode, applied filter
highlighted). Dark neutral
chrome; album/fed art carries the feeling. No sliders, no fixed "tonight".

**Library** starts with playlists (cover + name), search across
playlists/artists/songs, a quiet system line (Liked songs · Listen later),
then dimensions: Artists, Albums, Genres, Vibes, Collections.
Playlists can be sorted (my order / name / most songs), reordered by hold-and-drag in
my-order mode (never arrows — same for saved playlists, collections
and their items, folders, and the final playlist), renamed in-app, and filed into folders. Collections hold
playlists, artists, genres and vibes together. Saved app playlists sit
at the top and reopen into the final playlist. Honest gap: the snapshot has
no album names, so Albums is parked until a refresh brings them.

**Navigation** doors: Genre compass, Vibe compass, Floating toward
you (listen later). (Discover song / Build a playlist / Discover /
Label buttons removed 2026-12-30.) The compasses
are read-only organized views of `vocab/GENRE-COMPASS-v1.md` and
`vocab/VIBE-COMPASS-v1.md` (both drafts).

## Build a playlist — the journey

All five reference tabs — Song / Vibes / Genre / Region / Year —
are visible at once; there is no + creation step. Name/Image are
hidden for now (v3.9.6; their state stays dormant in saved
journeys), and Region/Year are split tabs. A tab
holding content stays filled in its dimension color, an empty tab
stays plain, and the open tab gets a white ring. No counters, no
dots. Tabs are swipeable/tappable pills over one shared state, same height (56px) as the
merged layer stripe. The Song pill contains the library layers —
tap it on Song to unfold the full stripe (Filtered / Liked, all /
Playlists / Library), which turns violet so the region is obvious,
with a staggered open/close animation; picking a layer collapses
back to the Song pill with the layer as a quiet sub-label. Swipe
left/right between tabs feels like changing tabs, not pages: the
pill bar stays put, the target pill lights up mid-drag, content
slides a short distance in place. No Navigation back button and
no End journey on the journey page (bottom bar + portal own
leaving; End journey lives in the final PLAYLIST), and no Journey
back button at the final. Labels/counts/buttons only — no floating
descriptive text. Pull-to-refresh is blocked everywhere except the
Navigation view (refresh there to see the footer version).
A subtle portal motif (Chrono Trigger: jump in, destination unknown).
Three magnetic panels on every tab — **Setup** (search / statements
overview, pull-to-reveal above), **Reference** (the resting screen:
pill bar + this tab in a fixed-height panel whose tall content
scrolls inside; overscroll at the interior edge feeds the panel
pull), **Recommendations** (below). Pulls (touch or mouse/pen drag)
translate the journey by CSS transform only, glued to the finger
(Setup reveal 0.72x, other switches 0.92x), with zero scroll writes
or re-renders mid-pull; hold still and it stays, reverse and it
follows back, release settles by position + velocity and syncs
scroll once. Tall content (Liked list, Vibes/Genre chips) scrolls inside the
Reference panel with momentum; it never makes the panel taller.

- **Song** — search; layers Filtered / Liked, all / Playlists / Library.
  Filtered library deals groups of 9 (keep reference songs, kick, deal
  more, no repeats). Reference cards are solid/full-color; tapping
  one seeds it (white outline + check), tapping again shows
  Like/Kick/Play — **no Later on reference songs**. Recommendations
  below are desaturated/dashed with a NEW pill and **genuinely new
  only**: not in his liked songs, not in any of his playlists, fenced
  by track ID and normalized title+artist against the full library.
  Tapping a recommendation sends it to the final playlist (it blooms
  to full color, art flies to the portal); tapping it again shows
  Like/Kick/Later/Play — Later lives only on recommendations.
  Closing the player stops the song. Player uses Spotify's Embed
  IFrame API (loadEntity + play() on Play/Next/Prev) for
  Next/Previous autoplay, plain embed as fallback. Tap it again to
  restore.
- **Vibes** — organized chips by dimension (Mood, Energy, Weight,
  Temperature, Aesthetic, Situations), parent first, flavors after.
  **Tap = YES (filled), hold = NO (struck), unsaid = outline.**
  Silence is not a no.
- **Genre** — Spotify-genre bubbles: Popular from your library,
  Popular overall collapsed, genre groups one per row, same-size
  neutral circles (no branch tints), tap YES emphasizes / hold
  NO excludes. Proximity expands close genres beside the tap,
  only in the tapped region, and keeps expanding from
  recommended bubbles. Search hidden under the tabs by default
  (no magnifier), pull-down reveal only.
- **Region** — Country / Language sections, search on top, tap
  YES / hold NO, multiple at once. Not genres, not quick filters.
- **Year** — decades **and specific years** (1900–current, grouped
  by decade), search on top, tap YES / hold NO, multiple at once.
  Specific-year YES emphasizes exact strongest, adjacent and
  same-decade weaker (unknown-year tracks via decade genre
  affinity); NO excludes that exact known year only.

**Recommendations are viewed through lens tabs** — reference tabs are
where Andrew states things, lens tabs are how he looks at the results,
focusing only on what matters now. **ALL is the camera lens**
(glossy black concentric lens, deep center glass highlight,
always largest; its white outer ring is colored proportionally
by stated reference material — songs amber / vibes violet /
genre teal / region olive / year copper, plain white when nothing
stated). Lenses **only start appearing after something other
than songs** — seeds alone would only ever show ALL/Songs, so
songs-only material has **no lens row at all**, just
recommendations (ALL). Once genre/region/year/vibes material
exists, the row appears: ALL + every dimension with material,
Songs included when there are seeds. The first non-song filter
is born animated; clearing all non-song material removes the
row again (fallback ALL). **Songs / Vibes /
Genre / Region / Year are colored lens filters** (amber / violet /
teal / olive / copper tinted glass in a knurled ring). Every scroll
down to Recommendations lands with the tabs **side by side revealed
in order** (ALL active), so the possibilities are visible.
From this rest stage, swiping first cycles through the tabs
changing the **highlight only** (lenses stay put, candidate
continuous past tabs); release locks the highlighted option in
and only then centered mode applies it to the camera. Header
reads **RECOMMENDATIONS** (ALL on) or **RECOMMENDATIONS BASED
ON** (filter on), no NEW chip in the header. Switching enters
centered mode: the **ALL camera lens stays
fixed in the center**, and the colored filters live on an
**infinite LINEAR horizontal track** — "carousel" means infinite
only, never orbiting the camera; filters slide in a straight line
from one side of the screen to the other, passing the center lens.
The active filter **screws onto** the ALL lens exactly
concentric with its glass (measured center delta 0), the previous
filter **unscrews** back along the track, and ALL active means
no filter screwed on. The **ALL label floats/cycles with the
other lens labels** in track sequence (between Image and Songs)
as the placeholder for the empty/no-filter space: filter applied,
it sits in its side slot; ALL active, it sits center under the
camera. Cycling wraps forever through the existing lenses only.
**Each label stays fixed at the bottom of its respective lens**
(active label lit): it translates horizontally with that lens,
but only the glass rotates during screw/unscrew, so labels
never spin and always stay upright. Tapping the tabs area reveals the tab list
once again; tapping a revealed filter screws it on. Swiping
sideways in centered mode swipes through the **filters only**,
in **front** of the ALL lens — ALL and the page/grid never slide. The
candidate is **continuous**: finger position decides, dragging
past one filter makes the next the candidate, release snaps the
nearest screwed on (balanced outgoing/incoming timing from the
release position). On tab change the grid refocuses blur->sharp
(focus pull) under a huge discrete **circular** vignette centered
on the grid in the filter's tint (ALL clear/silver); cards
and especially the **NEW** indicator take the tint too. Buttons
read **refresh reference** / **refresh recommendations**. Swipe down from a reference tab lands
on **that tab's lens** when available (Vibes tab → Vibes lens,
centered; v3.9.2), otherwise the **ALL camera lens** revealed. A specific filter is strictly
that tab only. Each lens is frozen: switching lenses or reference
tabs, or changing statements, never redeals — only **refresh
recommendations** refreshes that lens, using current statements.
Every bottom grid is genuinely-new only (hard fence above).
Library songs are reached through Reference (Filtered deals the
library scored by the whole journey), so there is no separate
library card. Kicking asks why
(not for this playlist → floats toward its mood / too much of a stated
vibe or genre / never / just deal another).

**Journey end (final)**: clean — **PLAYLIST only** (v3.4.4,
Andrew: no more cards and strings stuff). No magic cards, no
threads, no dots, no stack swipe, and nothing auto-adds:
recommendations are harvested into the playlist during the
journey, so the final is exactly what he collected.
Hold-and-drag reorder, remove per row, Listen / Save / Export /
Copy links, End journey. Portal tap returns to the panel he
left. **Reference songs** live behind a small **Reference · N**
button to the **left of refresh reference**; it opens a seeds
sheet listing exactly the picked seeds, where each seed toggles
in/out of the final playlist (Add all / Remove all). On
Recommendations, an **Added · N** button to the **left of
refresh recommendations** shows the recommendations added so
far; its sheet lists every harvested recommendation, each
toggling in/out of the playlist (a toggled-out row stays,
unchecked and re-addable; Add all / Remove all).
**Export is real Spotify playlist creation** (v3.4.3):
Authorization Code + PKCE in the browser (no secret/backend),
scopes `playlist-modify-private playlist-modify-public`, Andrew's
Spotify app Client ID baked in (v3.5.2, no setup screen), token kept
only in sessionStorage for the export session. Name defaults to
the journey name, else `Active Listening YYYY-MM-DD`; private by
default (Public toggle in the sheet). Creates via
`POST /me/playlists`, adds tracks in order in batches of 100 via
`POST /playlists/{id}/items`, progress in the sheet, success shows
**Open in Spotify**; plain errors, Copy links remains the fallback.
The OAuth redirect reloads the app, so the pending playlist is
stashed in sessionStorage and restored on return before exporting.
No setup: Connect is one tap to Spotify login. The Spotify app is
in development mode, so each person's account must be allowlisted
by Andrew under Settings → User Management; a 403 in-app says
plainly to tell Andrew to add them. The journey stays open —
step back in anytime. Journeys can also start from the library
(playlist, artist, genre, vibe).

## Data model (honest snapshot; export-only live auth)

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
with the context's actions still working (Later only for recommendations). Song tab → Playlists → tapping a
playlist opens its tracklist inside the journey to pick reference
songs. Selected cards stay the same size with small side buttons and
Play below; any action returns the card to normal.

Journeys, saved playlists, fed art, listen-later, folders, collections,
renames and order live in localStorage on his device — **don't clear
site data**. To refresh data: ask Nova to re-snapshot (always paginate
Liked, every playlist, and the playlist list until `next` is absent),
regenerate `data.js`, rebuild, push.

## Test version (girlfriend, Spotify import)

https://unders0und.github.io/song-finder/test/ — same app, her library.
Spotify Authorization Code + PKCE login (no secret/backend): setup screen
takes a Spotify app Client ID (stored locally; can be baked into
`test/import.js` `BAKED_CLIENT_ID`), redirect URI registered in the
Spotify dashboard must be exactly
`https://unders0und.github.io/song-finder/test/`, scopes
`user-library-read playlist-read-private playlist-read-collaborative`.
If the Spotify app is in development mode, her account must be added
under Settings → User Management (or she creates the app herself).
Import is fully paginated (liked songs, playlists, playlist tracks,
artist genres batch-fetched and mapped to the app taxonomy), stored
only in her browser's localStorage; the token is discarded after
import. The genuinely-new candidate pool (`test/candidates.js`) is
retained and fenced against her library. App storage keys are
namespaced (`alTest:`) so the test version never touches the main
app's saved state. "Test library" button (top right) shows counts,
re-import, and clear/reset. Andrew's library is never loaded there.

## Run it

- **Phone / anywhere:** https://unders0und.github.io/song-finder/ or
  open `song-finder.html` — one self-contained file, no server/login.
- **PC / PWA:** serve this folder and open `index.html`.

## Tests

`node test.js` — 1,525 checks: v2 logic (groups, counts, fence, angles,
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

## v3.5.0 · 2026-12-31 — Proper Spotify sync
- First run: full-screen welcome, Connect Spotify or continue with the
  built-in sample library. Nothing from the sample shows behind welcome.
- Navigation → Connect Spotify / Spotify library, and Library system line.
  Authorization Code + PKCE, one login for sync + export scopes:
  user-library-read, playlist-read-private, playlist-read-collaborative,
  playlist-modify-private, playlist-modify-public. Client ID entered once,
  saved on device, reused. Plain setup steps in-app (own free Spotify app,
  exact redirect URI shown). Superseded by v3.5.2 baked Client ID.
- Fully paginated liked songs + playlists + playlist tracks, progress,
  stored in localStorage; boot uses synced library, snapshot is fallback /
  sample only. Last synced + counts, Resync, Disconnect & clear synced,
  Clear saved app data for this account.
- Synced library fully replaces snapshot library/playlists (no leak);
  generic candidate pool retained and fenced against synced library.
- Enrichment: known snapshot tracks keep genre/vibe/lang/situations;
  new tracks derive genres from artist genres + playlist names, vibe from
  genre vectors nudged by playlist-name words, language guess, situations,
  album + release year. Removed tracks disappear on resync.
- Saved app state is per Spotify account (`activeListening3:<userId>`);
  pre-sync state carries over on first sync. OAuth return restores
  journey + panel for sync and export.

## v3.5.2 · 2026-12-31 — Baked Spotify Client ID
- Andrew's Spotify app Client ID baked into main app; Client ID setup
  screen/instructions removed from sync and export sheets entirely.
- Connect Spotify = one tap to Spotify login for sync/export.
  A localStorage override is still honored (advanced, never shown).
- 403 plain message: account not on allowlist yet, tell Andrew to
  add them.

## v3.5.3 · 2026-12-31 — Live recommendations
- Adding/removing a reference seed immediately redeals recommendations
  (ALL + Songs lens when present + changed/current lens), no refresh
  needed. Vibes/genre/country/era/name/image statements live-update
  the same way. Other lenses invalidate and deal fresh on switch, so
  seen memory is only spent on visible sets; no repeats until the
  pool is exhausted. Harvested Added/final songs preserved and
  excluded from new deals. Seed taps keep the reference shelf still;
  rec grid settles with a gentle pulse (reduced-motion respected).

## v3.5.4 · 2026-12-31 — All tabs visible, filled content
- Song/Vibes/Genre/Name/Image always present; + add-tab menu gone
  (Andrew + gf: creating tabs was the friction).
- Tab with content filled in its dimension color (amber/violet/
  teal/rose/blue, matching the recommendation lenses); empty
  plain; open tab white-ringed. No counters, no dots.
- Song chip/strip untouched.

## v3.5.5 · 2026-12-31 — Tap/modals fix
- Reference/Added sheets: no Done button; tap outside closes.
- Recommendation card tap brings up Add/Kick/Later/Play
  immediately, no auto-harvest; retap while buttons visible
  unselects (removes from playlist if added). Explicit Add
  harvests. Reference beside End journey in final playlist.

## v3.6.0 · 2026-12-31 — Genre branch tree + Region/Era tab
- Six tabs Song/Vibes/Genre/Region/Era/Name/Image, all visible,
  content-filled; Name/Image pushed to the end.
- Genre: search top, branch tree, close affinity under the tap's
  branch. Country/language/year out of Genre entirely.
- Region/Era: Country/Language/Year sections, search top, tap
  YES / hold NO multiple; own lens when material exists;
  statements live-redeal recommendations.

## v3.6.1 · 2026-12-31 — Region/Era NO is a hard fence
- Root cause: NO country/language was only a -45 score penalty;
  seed/genre matches outscored it and the weighted deal window
  still held Brazilian/Korean candidates (tags were correct:
  Samba/Portuguese, K-pop/Korean).
- Any NO country/language/year match is now excluded from
  recommendations in every lens (Region NOs ride into all lens
  contexts); YES country/language scoring strengthened.

## v3.6.2 · 2026-12-31 — YES emphasizes, NO excludes
- Semantics, Andrew's words: YES emphasizes, NO excludes, white/
  unsaid chips are neutral. His Epifania screenshot had no YES at
  all — NO Brazil/Korea/France + Portuguese/Korean/French/Spanish,
  everything else neutral.
- Root cause: Epifania "o relógio me desperta" carried `lang: null`,
  so the NO Portuguese fence could not see her. Fix is language
  inference/retags, not a YES allowlist (a held allowlist build was
  reverted before shipping).
- Effective language inferred from genre (J-pop/City pop/Vocaloid/
  Japanese indie, K-pop, MPB/Bossa nova/Samba/Brazilian rock/
  Brazilian), script (kana/kanji, hangul, Cyrillic) and title
  words/diacritics (Portuguese ã/õ/ç + você/saudade/também/relógio/…;
  Spanish/French/German/English likewise). Audit: 575/589 candidates
  now resolve a language; 14 ambiguous/proper-noun titles stay
  unknown and stay in the pool (neutral), never excluded by YES.
- 19 candidates retagged in data.js + test/candidates.js (17
  Portuguese incl. all 3 Epifania, 1 Russian, 1 French).
- YES country/language/era is score emphasis only: match earns a
  bonus, mismatch/unknown earns and loses nothing. NO country/
  language/year remains the hard fence in every lens.

## v3.7.0 · 2026-12-31 — Spotify genres source + Genre bubbles
- Andrew: "We need genres to have come from Spotify itself as a
  starting point." Sync now fetches artist genres for ALL artists
  (no 300 cap, known snapshot tracks too, batches of 50 with
  single-artist fallback) and stores the raw Spotify strings on
  each track (`spotifyGenres`) plus coverage counts. The invented
  41-genre tags are fallback only, for artists Spotify returns no
  genres for (and the pre-sync snapshot / candidate pool).
- Genre screen: search top, Popular from your library, Popular
  overall collapsed, genre groups one per row, same-size circles,
  orphans in their closest genre (shoegaze/grunge → Rock, new
  wave/darkwave → Punk; no "no parent word"). Inclusion: >=3 liked
  tracks or >=3 candidate tracks; the rest is search-only.
- Tap YES emphasizes (exact 100 / mapped family 70 / related 45),
  hold NO excludes (hard fence in recommendations, exact + mapped
  family). Similar genres (co-occurrence on the same tracks)
  appear as small circles in the YES genre's group.
- Coverage is unknown until Andrew's first real Connect sync:
  Spotify micro-genres and empty-genre small/Japanese artists will
  only show then. Pre-sync, the screen runs on fallback tags.

## v3.7.1 · 2026-12-31 — Genre bubbles smaller, search under tabs, proximity visible
- Andrew, after resyncing with real Spotify genres: bubbles too
  big, stuff above the search bar clunky, proximity system did
  nothing on tap.
- Bubbles 88px -> 66px (five per phone row), small similar 52px.
- Search sits directly under the tabs, outside the scrolling
  panel. No panel title/header above the tabs on any reference
  tab (the GENRE / — header Andrew screenshotted is gone;
  Setup keeps only functional search / image feed).
- Proximity: similar genres now move beside the YES bubble with
  a dashed ring (even when already visible in the row), and
  similar genres not in the group appear small beside it.
  Before, similar only appeared when not visible anywhere, so
  on a synced library tapping showed nothing.

## v3.7.2 · 2026-12-31 — Genre panel scrolling fixed
- Andrew, right after v3.7.1: "It's not scrolling." Root causes
  found by real CDP touch-drag reproduction: (1) a drag starting
  on the new search bar (or tabs) scrolled nothing — inputs were
  excluded from the pull system and the tabs jumped straight to
  Recommendations instead of scrolling the list first; (2) the
  lens-reset render inside startPull replaced the DOM, so the
  gesture held a DETACHED .tabScroll (scrollHeight 0) and the
  first drag after a centered lens became a panel pull that
  sprang back instead of scrolling the Genre list.
- Fix: the Reference interior is native pan-y scroll again — the
  browser owns vertical drags inside .tabScroll with real
  momentum, so no JS gesture state can freeze the list.
  Horizontal drags still reach JS (tab swipe). The interior
  scroller is resolved live from the document, never from a
  possibly-detached touch target. Drags starting on the tabs or
  search bar scroll the list first; overscroll at the list edge
  (fresh drag) or from tabs/search feeds the magnetic panel
  pull to Setup/Recommendations. Search tap still focuses.
  Mouse/pen drag and wheel keep custom interior driving.
- Verified with real touch drags at 412x915 / 390x844 / 360x740
  (audit/phone-v372): bubble drag scrolls, search-bar drag
  scrolls, tabs drag scrolls interior first, bottom-edge drag
  reaches Recommendations, swipe back returns, horizontal tab
  swipe, tap YES, search focus, zero errors/overflow.

## v3.7.3 · 2026-12-31 — Genre scroll simplified, search hidden
- Andrew: still can't scroll; hide that freaking search bar under
  the tabs by default.
- Root simplification: a touch starting inside the Reference list
  is never a magnetic pull anymore — JS bows out in startPull and
  native pan-y (now !important on the whole interior) owns the
  drag outright. The v3.7.2 custom/native split could still
  preventDefault the first moves when interiorCanScroll disagreed
  with the browser on real toolbar-resized heights. Panel/search
  transitions at the list edges are detected by a passive edge
  watcher: pull down at the top reveals Genre search (again:
  Setup), drag up at the bottom goes to Recommendations.
- Genre search hidden under the tabs by default: slim ⌕ handle,
  tap it or pull the list down to reveal, scrolling the list
  collapses it again (query/focus keeps it open). Reveal/collapse
  toggles a class only — no re-render, scroll never resets.
- Verified audit/phone-v373 real CDP touch drags 412/390/360:
  bubble/gap/tabs drags scroll, pull-down reveals, scroll
  collapses, handle toggles, bottom edge to Recommendations,
  horizontal tab swipe, zero errors/overflow.

## v3.7.4 · 2026-12-31 — Genre neutral, local proximity
- Andrew confirmed the neutral preview after stopping a rushed
  ship ("Confirm first"): no magnifier handle occupying space —
  search hidden under the tabs by default when Reference opens,
  pull-down at the top of the list is the only reveal, scrolling
  collapses it again.
- Circles neutral: one dark fill (#17181c) for every genre, no
  branch tints, same 66px size everywhere including proximity
  bubbles (no small ones). YES teal, NO struck, recommended
  dashed teal ring.
- Proximity is local to the tapped region (Popular / Popular
  overall / one group / search): close genres insert beside the
  tap only there; distant groups get no insertion (YES fill
  still syncs everywhere). Tapping a recommended bubble expands
  again from there in that region — before, tapping post-punk
  recommended by indie rock expanded in Punk, where he wasn't
  looking, so nothing visibly happened where he tapped.

## v3.8.0 · 2026-12-31 — Based on your picks
- Andrew confirmed: Genre / Vibes / Region/Era / Name tabs open
  with **Based on your picks** — matching + recommended (dashed)
  from reference seeds + Added recommendations in the playlist.
  No picks, no section.
- Genre: Popular from your library + Popular overall merged into
  **Popular in your library** (liked + playlists ranking); they
  were doing the same thing. Groups are mainly library genres,
  then Spotify genres not in his library in a different shade
  (violet-gray; candidate-supported or close to a library genre).
- Darkwave finally surfaces beside goth: curated Spotify-genre
  neighbors lead proximity/Based recommendations, since goth and
  darkwave never co-occur in his library tags.
- Recommended-bubble untap fixed (tapping new wave untapped it):
  genre statement keys canonicalized to lowercase, a dashed
  recommended bubble that does not look YES becomes YES, and the
  touch-tap click-suppression token no longer expires before a
  late synthetic click can double-toggle.

## v3.9.0 · 2026-12-31 — Popular + not-in-library on other tabs
- Andrew: corresponding "Popular in your library" for the other
  tabs, and the layer of options not in the library colored a
  different shade there too.
- Vibes: Based on your picks, Popular in your library (strong
  vibe matches across liked + playlists), then Vibe groups.
  Words with almost no strong library matches (euphoric, Calm,
  relaxing, cozy, romantic on the snapshot) are shaded
  violet-gray, same as not-in-library genres; YES still wins.
- Region/Era: Based on your picks, Popular in your library
  (top countries / languages / years), then Country / Language /
  Year groups — mainly his library first, not-in-library options
  after shaded (Korea, France, Sweden, Italy, Netherlands,
  Iceland, Finland, Norway, Denmark and their languages).
- Name: Based on your picks, Popular in your library (name
  words he reuses in playlist names), journey/style names, then
  More name ideas — combinations not already in his library,
  shaded.


## v3.9.0 — Kicking + merged Added modal (2026-12-31)

Tap like (heart), hold kick — kicking undoes the like no matter
what. The kick screen puts **Never** first, then a genre/vibes
routing picker (suggested bubbles/chips, search, not-in-library
shade): picking a genre means "later, that direction" — the song
leaves the journey and floats to listen-later there. No
Later/Not now doors. Undo kick restores the exact pre-kick state.

Reference/Added merged into one **Added** button (left of both
refresh buttons and beside End journey). Its modal has
Reference / Added tabs and opens on the context tab; rows toggle
in/out of the playlist and ✕ removes a song from the
Reference/Added list entirely.

## v3.9.1 — Vibes screen (2026-12-31)

Vibes in the same language as Genre (confirmed previews
preview-vibes-screen / external / chill): Based on your picks,
Popular in your library, then Vibe groups — same-size 66px
neutral circles, YES violet, NO struck, recommended dashed
violet ring. Extra vibe words not necessarily in his library
(chill — Andrew's add — hazy, ethereal, liminal, wistful,
nocturnal, brooding, eerie, blissful, tender, dusty, neon,
hypnotic, shimmering) are shaded not-in-library in groups /
proximity / Based recommendations, never in Popular. Proximity
is local to the tapped region and keeps expanding from
recommended bubbles (dreamy → chill/hazy beside it; tap chill →
mellow/laid-back/cozy/hazy/ethereal/liminal).

## v3.9.2 — Reference tab rest cycle + swipe-down lens (2026-12-31)

Reference tabs (Song/Vibes/Genre/Region/Era/Name/Image) have the
same continuous highlight cycle mechanic as the lenses at rest:
swiping cycles the white-ring highlight through the tabs
(wrapping, panel content stays put), release locks the
highlighted tab in, tap locks directly. Swiping down from a tab
shows Recommendations with the corresponding lens applied/
centered when that lens is available; otherwise ALL revealed.
Landing lens applies at settle-finish, never on grab (a render
on pointerdown replaces the tapped element and mouse taps die).


## v3.9.3 — Rec tap + mini preview fixes (2026-12-31)

- "Removed from added" banner no longer persistent: notice timer
  is sequenced and clearing always hides, even mid-pull.
- Heart badge removed (never asked for).
- Added modal tabs are **Reference / Recommendations**.
- Recommendation tap highlights + shows Add/Kick/Later/Play,
  never likes/harvests; explicit Add harvests; retap with buttons
  untaps and the song leaves the Recommendations tab.
- Spotify preview is a tiny bar over the refresh + bottom-bar
  area (88px, 80px embed), no modal/backdrop; screen stays in
  focus, card buttons stay up, actions live on the songs.

## v3.9.5 — Mini preview covers bottom bar (2026-12-31)

Andrew: position the player further down, covering the bottom
bar instead of Added/refresh. The mini preview now sits at
bottom:0 (88px + safe-area tall, full nav width), covering
Library/portal/Navigation; its top edge lands exactly at the
deal row's bottom, so Added + refresh stay visible/tappable
while a preview plays. Close it to get the bottom bar back. While the player is
active the top bar (reference tabs / song layers /
recommendations header + lenses) is hidden, and the playing
song's Play button hides too.

## v3.9.5 — Player stacks, everything visible (2026-12-31)

Andrew: the purpose of hiding the top bar was to have everything
visible (Added/refresh, portal). The mini preview now stacks
between them — bottom bar at the very bottom, player (88px)
directly above it, Added/refresh directly above the player —
and content shifts to fit (top bar display:none reclaims its
height, journey panels lose the player's 88px). Also fixed
player buttons pressing the screen behind: closing the preview
hid it before the synthetic click, which retargeted to the
bottom bar; the one-shot click token now eats that click
unconditionally, wherever it lands.

## v3.9.6 — Name/Image hidden, Region/Year split, specific years (2026-12-31)

Andrew: hide Name and Image for now, split Region and Year (Year
instead of Era), and add specific-years choice not just decades.
Tabs are now Song · Vibes · Genre · Region · Year, with matching
Region and Year lenses (copper); Name/Image tabs and lenses are
gone, their journey/saved state dormant. Region = Country/
Language; Year = Based on your picks / Popular in your library /
Decades / Specific Years (1900–current grouped by decade,
searchable, not-in-library shade). Specific-year YES: exact
+56, adjacent +24, same-decade/unknown-via-affinity +12; NO
fences that exact known year only, unknown stays neutral.
Region/Year NOs still fence every lens; YESes scope to ALL +
their own lens. Swipe down from Region/Year lands on that lens.
