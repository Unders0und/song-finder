# Vision — Andrew, 2026-12-29

Brainstorming in layers. Not necessarily anything that will be
translated to design yet — this is Andrew's vision, in his words,
organized only. Do not build from this without his go-ahead.

## Feel

- The app should feel **personal, organized, interactive**.
- Current homescreen (v2.0 screenshot, 2026-12-29): "sucks. I don't
  like the colors, the shapes, none of that."

## Taste has layers — the app learns

1. My overall music taste
2. My music taste for THAT playlist
3. What I overall hate
4. What I hate for that playlist

Clarified 2026-12-29: "that playlist" = **the playlist Andrew is
trying to build at that moment** — the one being built in the app,
not necessarily an existing Spotify playlist.

## Ways of listening (some ideas)

Playlists are one of the things. We are trying to listen to music — how?

1. Music that has a particular vibe or genre
2. Music that goes well with a particular collection of songs
3. Music from a specific artist that has these characteristics
4. Artists that sound like specific artists, from a particular angle

## Language / context

- "Tonight" nomenclature is too specific — no reason to talk about
  night if it's day. But night vs day might affect mood, so time of
  day is a real context factor, not a fixed label.

## Vibes and genres

- Sit down and come up with a good list: not infinite at first glance,
  but good range.
- Borrow from Andrew's overall liked songs as a starting point,
  especially for genre.
- Vibes need discussing in more depth.
- Current state (verified 2026-12-29): the 28 vibes / 41 genres in
  v2.0 are a generic invented list. Library genre tagging is thin —
  only 215 of 2,163 liked tracks carry genres in the snapshot, mostly
  default Indie rock / Guitar rock. Deriving his real genre vocabulary
  from liked songs needs real per-artist/track genre data first.

## Labeling — how the app learns his brain

- Andrew should be able to **tag songs he already liked**, especially
  within his personal playlists.
- He should also be able to **tag the playlists themselves**.
- This is one of the ways the app learns how his brain works: his
  labels, in his words, on his own music — the vibe vocabulary emerges
  from labeling instead of being imposed as a predefined list.
- Clarified 2026-12-29: **a label is a word that describes the song.**
  Genres: use existing genres, not making anything up. Vibes: start
  from common / widely used adjectives, and add new ones.
- Labels can't be too free, otherwise the app might get out of
  control and Andrew might lose track of the meaning of words.
  Additions are curated, meanings stay stable.
- Genres form a **tree**: many genres have a derivative, more specific
  direction — e.g. "alternative rock" lives inside Rock. (Andrew,
  2026-12-29; Nova: tree as primary home, cross-links for multi-parent
  genres like dream pop, since real genres aren't a clean tree.)
- Tree placement rule (Andrew, 2026-12-29): we start from the parent
  word when going down the tree — **if a genre doesn't have the word
  in its name, it doesn't go inside that branch as a starting point.**
  E.g. alternative rock / indie rock inside Rock; dream pop and
  synth-pop inside Pop, not Rock; post-punk inside Punk.
- If a genre has no parent word in its name, it is **top level**
  (shoegaze, darkwave, grunge…). ~~Organized by a conventional music
  spectrum~~ — dropped by Andrew same day ("nevermind that lmao").
- This whole genre-tree system is **"genre compass v1"** (Andrew's
  name, 2026-12-29): it may change a lot, alternatives may be added.
- **Affinity system** (Andrew, 2026-12-29): track what sits next to
  each other sonically, so neighbors aren't lost just because of the
  name rule. Tree = where it lives; affinity = what it's close to.
- Compass decisions (Andrew, 2026-12-29):
  - **Pop is heavily tied to the year it was produced** — 80s J-pop
    and 2010s J-pop are nothing alike. Era/year is its own dimension,
    especially for pop.
  - **Repetition is allowed**: punk rock can sit under both Punk and
    Rock. Dual-parent by name words is fine.
  - **Rap vs hip-hop**: rap needs a rapper lol — they stay separate;
    hip-hop is broader than rap.
  - **Electropop/hyperpop fused suffix: Andrew conflicted** — yes
    because easy to find in the tree, no because he thinks more of
    EDM when he reads it. Resolved 2026-12-29: **fused-suffix rule
    accepted** — electropop sits under Pop and Electronic
    (repetition, both name parts count).
  - **Country is clearly a filter** — Japanese/Brazilian etc. are a
    filter layer separate from the genre tree, not branches.
  - Aesthetic words (cyberpunk, goth, oneiric, zef): tricky —
    **keep them as vibes at least for now**.
  - Vibe grouping critique (Andrew): doesn't like Warm as its own
    group while Cold sits under Dark — inconsistent dimensions
    (temperature vs darkness). Grouping needs consistent logic.
  - **Groups are good, but hierarchy is important too** (Andrew,
    2026-12-29) — vibes likely also tree-like: parent vibes with
    more specific derivatives underneath.

## Picking vibes/genres — beyond chips

- The way to pick vibes and genres has to be better than the cliché
  chips seen everywhere on the internet.
- Andrew doesn't exactly hate chips, but they give him the sensation
  of disorganization, randomness and inconsistency.
- Maybe an extra layer connecting vibes to visuals — art, images,
  even paintings — to ground the vibes even more.
- Maybe a way for Andrew to feed some art into the app once in a while.
- Clarified 2026-12-29: a strong one is the **playlist cover**; art
  should also be attachable to **vibes**.

## Selection has layers — three states, not on/off ("Exclusive selection")

Andrew confirmed 2026-12-29: this IS the roadmap item "Exclusive
selection" — the ability to say what he wants and what he doesn't want.

- Looking for a vibe, Andrew might be saying **"DEFINITELY THIS"**.
- Not saying it does **not** mean he definitely doesn't want it.
- **"DEFINITELY NOT THIS"** is its own explicit statement.
- So selection needs these layers: definitely this / unspecified
  (neutral, still allowed) / definitely not this. Silence is not a no.

## Shelf, saving, and why-not tagging

- Unknown if the shelf stays, but **"deal 9 more" must not repeat**
  what was there before.
- At any point while looking for a song, Andrew should be able to
  **save something for later**.
- Or quickly tag it as **primarily / too much of a specific vibe or
  genre**, so the app knows *why* it shouldn't be there — rejection
  with a reason, not just a no.

## Library areas are not locked behind picking

- Search / Liked / Playlists / Artists (whatever form they take)
  should not be locked behind the song-picking flow.
- They should be available at any time, so Andrew can go to them,
  study their vibes and genres, and label them himself.
- Maybe even add dedicated genre and vibes areas.

## Choosing vs auditioning — the transition is weird

- Hitting "build my profile" after choosing songs feels like being
  back at choosing stuff, when actually you're going to **audit the
  recommendations**. The two phases blur together.
- While choosing songs that match the playlist being built, Andrew
  might actually be choosing stuff he wants to hear right now — find
  a way to **integrate chosen songs into the final playlist**.
- Auditioning one by one (preview) is quite nice, but feels very
  disconnected from "see all songs": can't preview all of them there,
  and the listen view only says e.g. "based on your vibes — new for
  you", ignoring picked songs, genres, etc.
- The buttons there look ugly, convoluted and confusing.
- The infinite list of skipped songs is not helpful and looks awful;
  better workarounds exist: going back during auditioning is already
  an "undo skip", and keeping a song for later should be **save it
  somewhere**, not a skipped list.

## Where playlists live

- Playlists being built **stay in the app** — Andrew feels his app
  will be better at organizing stuff.
- But they can **export**, especially because playback integration
  quality is still uncertain.
- In an ideal version, **the app will be the music player**.

## Recommendation shape

- The **5 genuinely new + 5 from his library** split: Andrew still
  likes that (2026-12-29). It survives into this vision.
- The five angles (vibes / vibes+picks / genre / genre+picks / picks)
  were Andrew's methodical way of saying all of these things are
  equally important. Open question whether equal weight survives once
  the app learns his layers — Nova's take: angles as guaranteed
  variety/explainability early, weights learnable later, DEFINITELY
  THIS should outweigh unspecified. Andrew agreed 2026-12-29: keep
  equal angles as a **fallback**.

## Name

- "Song Finder" is not a very good name; need something better.
- Candidate floating in Andrew's head: **"Active Listening"**.

## Labels/playlists model (2026-12-29)
- A playlist can also be one built before in the app and saved —
  saved app playlists are full playlists, reopenable/buildable.
- Existing Spotify playlists are **as important as app-built ones**
  (Andrew corrected himself 2026-12-29; not mere reference): he will
  label them and train the app based on them as well.
- Tagging a song inside a playlist has **two dimensions**: its
  function in that playlist is one of the "arms" of that song, but
  not necessarily all of it. A song has multiple arms; each playlist
  context reveals/uses one.
- Playlist tags **flow down** to songs: it's something the songs
  have in common, at the very least when they are together.
  (Inherited/contextual tag, distinct from a song's own arm tag.)
- **Tag strength/levels matter**: in conversation many people would
  choose the same word for a song (the primary layer); paying
  attention reveals other layers. Layers are equally important to
  describe the song, but there are levels to it.
- **No sliders** — "awful, fake science and fake art" (Andrew).
  Levels are qualitative, never percentage sliders.
- DEFINITELY NOT THIS scope is not fixed: there should be a time
  and place to say "definitely not this [right now]" or "[never]".
  Scope is part of the statement, chosen in context.
- "[Right now]" means especially **for the playlist at hand**. When
  a song is not right for that playlist, that's the best moment to
  say why not AND point it toward what it actually sounds like, so
  it floats in that direction when Andrew is in THAT mood.
  Rejection = routing, not disposal.
- Save-for-later = floating in a direction (toward a mood/label),
  PLUS a plain **"listen later" backlog** just for fun.

## Home / design language (2026-12-29)
- The app is **50% library, 50% navigation** (discovery, building,
  labeling). Home must serve both halves.
- **Library first.** Maybe **2 bottom buttons: Library, Navigation**.
- Library **starts with playlists**.
- Playlists present as a **list with cover + names**. Where labels
  go on that list: not sure yet.
- Background images like the guitar app's image backgrounds —
  definitely implement one way or another.
- Design must NOT assume a certain taste/vibe (which might change):
  **neutral**, giving space to feel where he is and adapt to current
  mood; fits the playlist and song in-context. The art carries the
  vibe, the chrome stays neutral.
- Neutral base: **dark, and follows the art**.
- Home preview 2026-12-29: **close in terms of design**; organization
  not ranked yet.
- Library needs dimensions/groups: **playlists, artists, genres,
  vibes, search, liked songs, listen later** — like system stuff.
- System stuff (Liked/Listen later) tucked, occupying less space.
- **Albums** is also a Library dimension.
- Library preview v3 liked (2026-12-29). Needs the good options:
  **reordering, renaming, sorting, folders**.
- Folders can hold **anything per context**.
- Extra dimension: **Collections** — where artists, albums, genres
  and vibes can coexist in one collection.
- Navigation preview liked (2026-12-29). Add a **"discover song"**
  button for hunting just 1 song.
- 5 new + 5 yours clarification (2026-12-29): it's part of the
  process and the options when building a playlist — doesn't
  necessarily mean keeping them. (Earlier "still like that" stands
  as liking the option/process.)
- **Playlist building is a journey**, not sections/funnel. Many
  starting points: sometimes name, sometimes image, more often a
  song, then develop vibes. Recommendations get better as journey
  progresses. Start anywhere; by the end, songs/vibes/genres are
  defined. Songs picked during process are options to add to final
  playlist.
- **Feeding art is a separate interaction**, not specifically during
  playlist creation: Andrew feeds images and labels them; they
  decorate the app, give visuals to vibes/genres/playlists, and app
  can recommend images for a playlist from what he fed so far when
  he has no specific one to upload right away.
- The journey can also **start from the library** (a song, playlist,
  artist, album, collection already there).
- Journey entry buttons: must look/feel different, but NOT by
  presupposing content (no screaming "DREAMY"/"ROCK TREE" before he
  decided) and NOT random colors (purple+green awful together).
  Neutral principle applies to entry doors too.
- Journey entry: all 5 buttons **equally important, hierarchically
  different, different but harmonious**.
- Journey feel reference: **Chrono Trigger portal** — jump in, see
  the portal, don't know where you're going. Some of that unknown/
  wonder in the journey entry.
- Build journey page = **5 tabs you swipe through** (song, vibes,
  genre, name, image). Start on song, do the thing, go to vibes,
  come back, genre, etc. **Recommendations on each page change
  based on what is happening on all tabs** — shared journey state.
- **Song tab**: search bar + recommendations from songs. Layers:
  liked songs filtered by current vibes/genre/name/image; full
  library (all liked, playlists organized). Choosing songs he wants
  to hear from his library: filtered library deals groups of songs,
  keep some, kick some out, refresh, repeat (like deal-9, no repeats).
  Bottom half: recommendations appearing, reacting to everything on
  each refresh; same refresh gesture as filtered library.
- Filtered library and recommendations share the **same layout**;
  **separate deal-more buttons** (one for library, one for recs).
- Vibes tab v1 rejected: looks like chips again; "how do I say no?"
  must be obvious. Exclusive selection interaction needs explicit
  THIS / NOT THIS mechanics, not chip toggling.
- Exclusive selection mechanic: **tap for YES, hold for NO**
  (Andrew, 2026-12-29). Unsaid = neutral.
- Vibes layout settled for now: **chips, organized** — dimensions as
  groups, parent first, flavors after; tap YES fills, hold NO
  strikes, unsaid outline. (Chips were the problem when random/
  unorganized, not chips themselves.)
- Genre tab smarter: affinity "close" neighbors appear **around
  every tap** (each stated genre surfaces its close genres).
- Recommendations always **two layers**: (1) based on this tab only
  (songs/vibes/genre/name/image), (2) **default: full journey**.
  So starting point regret doesn't lose the single-context popular
  recommendations when journey gets too specific.
- Build journey tabs settled in preview (2026-12-29): Song (search,
  filtered library layers, deal groups keep/kick, recs bottom same
  layout, separate deal buttons), Vibes (organized chips, tap YES
  hold NO), Genre (organized chips, close neighbors around every
  tap, country/era), Name (words feed journey), Image (fed art,
  suggestions). Recommendations two layers everywhere: full journey
  default + this-tab-only.
- Playlist/journey-end must distinguish: **NEW for you**, **FROM
  your library**, **Reference Songs** (picked on Song tab during
  journey).
- Reference Songs: all songs picked from library during journey;
  choose which go in final playlist.
- From your library: suggestions; refresh individually or whole
  list; keep specific ones into final playlist.
- New for you: same mechanic as From your library.
- Label / Discover / Discover song interiors parked 2026-12-29.

## Built — v3.0 (2026-12-29)
Andrew asked to build the new version with what was settled. Shipped
scope: Library/Navigation, 5-tab journey (Song/Vibes/Genre/Name/Image),
two-layer recommendations, tap YES / hold NO, close genres around every
tap, Reference/Library/New journey end, fed art, listen-later/floating,
folders/collections/sort/rename/reorder subset. Still parked: Label,
Discover, Discover song interiors; vibes research/tweaking; Albums
dimension (snapshot has no album names); era filtering (no release
years in snapshot); real Spotify playlist creation (no auth route).

- v3.0.1 (2026-12-29): reorder arrows removed everywhere — proper
  **hold-and-drag only** (Andrew: "this lazy reordering arrows has
  to go"), same standing rule as the guitar app. Applies to library
  playlists, saved app playlists, collections + items, folders,
  final playlist.
- v3.0.2 (2026-12-29): phone-first sizing rebuilt from guitar-app
  density (520px column, 15px base, 52px nav buttons, 48px targets,
  shrinkable card grid, 2x2 card actions, track-row actions wrap
  below title). Verified headless Chromium 360x740/390x844/412x915,
  zero horizontal overflow all screens; screenshots audit/phone-v302/.

- v3.0.3 (2026-12-29): cleaner song cards — art/title/artist/origin
  only, no button rows; tapping card/row opens Spotify player sheet
  with exactly 3 actions above player: Like (reference, or in-playlist
  at journey end), Kick (different vibe -> float toward chosen word /
  hate it right-now or never), Later (listen later / specific playlist;
  Spotify playlist adds are local "in app only", shown as Added in app).
  Prev/next within list, close restores scroll.

- v3.1.0 (2026-12-29, Andrew): Next/Previous autoplay the preview
  (autoplay=1 embed after tap; Spotify/browser may still gate it).
  Bottom-half recommendations are songs **not in his liked songs**
  (new + playlist-only, labeled). Tapping a card highlights it —
  Like/Kick/Later around it (left/right by column), Play below opens
  the modal player. Shiny portal circle toggles clean view (back,
  playlist button, tabs, search hidden; layers/cards/deal-more stay;
  snappy scroll-snap to recommendations; tap circle restores).
  Final area: bigger collapse headers, self-contained scroll
  tracklists, order Reference [collapsed default] / New for you /
  More from your library, tap adds to final / untap removes, fixed
  Play + Refresh on each suggestion, refresh-list stays, clear
  separation between lists.

- v3.1.1 (2026-12-29, Andrew bugs): Spotify embed showed "429 Too
  Many" — root cause was art: Library fired 201 concurrent oEmbed
  requests on load, Song Playlists layer refired 207 duplicates
  (failures unremembered), and every player re-render recreated the
  embed iframe. Fix: visible-only art queue (IntersectionObserver,
  max 2 concurrent, paced starts, session dedupe, persistent cache +
  negative cache, global 429 cooldown with placeholders staying);
  one persistent player iframe outside the re-rendered page, src
  changes only on Play/Next/Prev/retry track change, Next/Prev
  debounced, honest rate-limit fallback (Open in Spotify + Retry,
  Like/Kick/Later still work). Song tab Playlists: tapping a playlist
  opens its tracklist inside the journey (header, search within,
  deal 9, tap Like/Kick/Later/Play, Like = reference, back restores
  list scroll) — before, the tap targeted a Library view the journey
  renderer shadowed. Selected card stays the SAME size: small
  Like/Kick/Later overlay the side (left/right by column), Play
  below, no layout shift; tap again dismisses; any action (incl.
  Kick/Later choices and Play) returns the card to normal.

- v3.1.2 (2026-12-29, Andrew): exact card tap cycle — tap card =
  Like (reference/in-final by context, no buttons); tap already-liked
  card = small Like/Kick/Later/Play buttons around same-size card;
  tap card while buttons visible = undo Like. Action buttons perform
  + return normal; tap elsewhere dismisses buttons, stays liked.
  Closing modal player stops the song (pause + destroy controller,
  blank fallback iframe). Next/Previous autoplay: plain embed
  autoplay=1 did not work on his phone, so player now uses Spotify
  Embed IFrame API (lazy-loaded on first Play, one controller,
  loadEntity + play() on Play/Next/Prev taps, one retry inside the
  tap's activation window, plain-embed fallback if API fails).
  Spotify docs: play() without user interaction may be blocked
  (e.g. Safari) — our calls ride explicit taps; phone confirms.

- v3.1.3 (2026-12-29, Andrew screenshot): bottom-half recommendations
  were all playlist-only library songs ("most/all already in library,
  why here?") and the snappy top→bottom scroll was not implemented.
  Root causes: the bottom half dealt from a not-liked pool (3,228
  playlist-only tracks vs 589 new candidates, plus a playlist-count
  score bonus new songs can't earn — the deal window was 100%
  playlist-only when nothing was stated), and scroll-snap never
  engaged because overflow-x:hidden on the page wrapper made it a
  phantom scroll container (snap was also clean-mode-only proximity
  with the journey head/tabs outside the top half). Fix: every
  bottom-half grid on every tab, both layers, is genuinely NEW only —
  not liked, not in any playlist — hard-fenced by track ID and
  normalized title+artist against the full 5,391-track library, so
  different-ID versions (Misirlou vs "Misirlou - Single Version")
  don't count as new either; 577 of 589 candidates pass. Cards read
  "New for you · why"; journey-end More from your library and
  Reference Songs unchanged. Snap: page is the scroll container,
  head+tabs inside the top half, both halves fill the viewport,
  proximity + snap-stop:always in clean AND normal journey (tall
  Vibes/Genre/Song tops can still rest mid-way — no trap), deal
  buttons clear the bottom nav. Verified headless 360/390/412:
  programmatic snap offsets exact, touch flings land on the half,
  screenshots audit/phone-v313/.

- v3.1.4 (2026-12-29): logo chosen by Andrew — **Portal rings** (glowing
  white ring, concentric sound rings, near-black) over ear-spiral and
  bars+portal. Installed as vector `assets/logo.svg` (maskable-safe) +
  `assets/logo-mark.svg` (tight crop): favicon, manifest icons, library
  header, and the shiny-circle clean-mode toggle is now the logo button
  (52px target, glow when pressed). PNG derivatives (192/512/maskable/
  apple-touch 180/favicon 16/32/ico) generated in `assets/` locally;
  connector snapshot push is UTF-8-only so binaries are not in the repo —
  served PWA icons are the SVGs.
- v3.1.5 (2026-12-29): three snap layers — layer 0 reveals everything
  (back, portal, tabs, search), layer 1 is the screenshot screen
  (layers pill + 9 cards + deal comfortably in sight), layer 2
  recommendations (9 dealt, same layout). Nothing hidden; portal
  returns to top. Recommendation tap never auto-likes: tap always
  opens Like/Kick/Later/Play, tap again dismisses; Like button likes.
  Journey-end New list keeps tap-add/untap-remove. Bottom bar:
  Library | portal logo (Build a playlist) | Navigation; Build is
  the default view, landing on layer 1.
- v3.1.6 (2026-12-29): every reopen is a NEW journey — journey state
  is session-only, never restored/persisted; what's saved stays
  saved (saved playlists, listen-later, folders/collections, fed
  art, never/later, library order). Within a session Library/
  Navigation and back keeps the journey until End journey/reload.
  End journey button in layer 0 + final area, exact-scope confirm
  when unsaved progress exists, Cancel keeps it. Magnetic panels:
  JS-assisted damped pull + snappy settle; reference screen -> top
  deliberately harder (strong damping, long deliberate pull, casual
  flick cannot reach it), other switches satisfying; native scroll
  untouched for tall/internal content, tab swipe, hold, drag.
- v3.1.7 (2026-12-29): mood picking bug fixed. Compass flavor defs
  (spooky, silly, relaxing, …) were malformed — normalization made
  `genres` a number, `vibeMatch` threw mid-redeal before render, so
  the tap looked dead and the poisoned state crashed every later
  tap ("I can only pick one mood"). Defs fixed to
  [[target], genres, situations], vibeMatch hardened, regression
  tests: every compass word scores, multiple YES/NO across moods/
  flavors/dimensions/genres persist, recommendations react to all.

- v3.1.8 (2026-12-29): inconsistent vibe taps fixed. Reproduced
  headless with real touch: (1) global 400ms click-suppression after
  any magnetic pull ate the NEXT genuine tap (taps 0-250ms after a
  pull all dead); (2) tap drift >=~20px or tap during scroll
  momentum/springback lost the synthetic click to native scroll;
  (3) YES chip bolding widened it, reflowing neighbors so the
  synthetic click could land on a different chip (sleepy tap also
  toggled groovy in stress); (4) notice banner shifted layout.
  Fix: taps recognised on touchend from the touchstart target
  (<=26px drift, <450ms), synthetic click eaten by a one-shot token
  cleared by any new pointerdown (suppression only eats its own
  gesture's click), hold NO cancelled by >12px movement, magnetic
  settle not cancelled by touchstart, chip weight constant, notice
  is a fixed overlay. Stress: 100/100 vibe taps at 390+412 (drift,
  pull-then-tap, scroll-momentum taps), genre 30/30 incl. close
  neighbors, cards 9/9, hold NO intact, scroll-from-chip no NO.

- v3.1.9 (2026-12-30): panel names adopted — **Setup** (top: tabs,
  search, End journey), **Reference** (middle screenshot screen),
  **Recommendations** (bottom). Setup reveal fixed: Andrew reported
  Reference->top clunky, short pulls bouncing back and forth while
  it decided; he wanted Telegram-archived-chats / Instagram
  pull-to-refresh behavior. Root cause: CSS mandatory scroll-snap
  re-engaged after the JS magnetic settle and fought it (Android
  dvh toolbar resize moved snap targets mid-settle). Fix: Setup is
  pull-to-reveal overscroll above Reference (resting top), reveals
  progressively with resistance, hard commit threshold unchanged,
  short pull springs back to Reference once. JS magnetic panels are
  the ONLY owner of panel motion — no CSS snap on the journey, one
  settle at a time (pulls during settle ignored, taps unaffected),
  offsets recomputed fresh at release, scroll-end guard settles
  native momentum to nearest panel once (mid tall-content exempt).
  Tab switches keep the panel you are on (Setup stays open while
  setting up, else Reference).

- v3.2.0 (2026-12-30): panel gesture feel reworked. Andrew: "it
  fights my finger in a weird way... if I try to hold and pull, the
  page keeps rerendering under my finger, repositioning what I'm
  trying to move down" — all four directions, only short swipes
  worked. Root causes: touchmove wrote scrollY at 0.42-0.5x finger
  speed, native scroll could take over before the 12px activation
  threshold then get yanked back, dvh panel heights resized with
  Android's toolbar mid-pull, art/notice/render could land under
  the finger, button :active shrink moved the grabbed card. Fix:
  pull = CSS transform on #journeyBody only, glued to the finger
  (Reference->Setup 0.72x hard reveal, others 0.92x), activation
  at 6px before native takeover, adjacent panels touch-action:none,
  panel height in svh (stable), zero scrollY writes and zero
  re-renders/art/notice mid-pull (deferred, flushed after settle),
  hold-still stays indefinitely, reversal follows back and
  un-commits, release decides by position + velocity, one settle
  animation then a single scroll sync in the frame the transform
  clears. Grabbing mid-settle freezes the transform into the
  finger. Tall content keeps native scroll and can rest mid-way;
  tab swipe works across journey chips. Headless evidence
  (390x844 + 412x915, audit/phone-v320): slow hold-pulls with
  700ms pauses + reversals all four directions — transform exactly
  resistance x finger travel, hold variance 0, scroll writes 0 and
  DOM mutations 0 during every pull, release settles exact with
  exactly 1 scroll write; vibe taps 100/100 both widths, hold NO,
  swipe Song<->Vibes, tall Liked native scroll rests mid-list,
  hold-drag reorder, zero overflow/errors.

- v3.2.1 (2026-12-30): Andrew on the web: "page is not moving at
  all lol". Root cause: panel pull was touch + wheel only — mouse
  drag had no handler at all, reproduced headless (transform 0,
  scrollY unchanged) while touch/wheel worked. Fix: mouse/pen
  Pointer Events share the same transform pull (startPull/movePull;
  pointer capture on activation, text selection cleared, album-art
  ghost-drag prevented, click after drag suppressed, plain click
  tap cycle intact). Second freeze path closed: panels claim
  touch-action:none and gesture start required scroll within 7px
  of a panel, so resting off-panel (layout shift/toolbar resize)
  cancelled the pull AND blocked native scroll — gesturePanel()
  now falls back to the nearest panel within tolerance, mid
  tall-content still native. Shell assets cache-busted (?v=3.2.1)
  so a stale app.js can never pair with new CSS. Evidence
  (audit/phone-v321): desktop 1280x800 mouse drag all four
  directions moves mid-pull (transform +230/-322) and settles
  exact, short drag springs back without Liking, click Like ->
  buttons cycle intact, wheel exact; mobile 412x915 touch four
  directions exact, off-panel (+90px) touch pull moves and
  settles, vibe taps 5/5, zero pageerrors. Tests 1,495 + 198 DOM.

## 2026-12-30 brainstorm — SHIPPED as v3.3.0 · 2026-12-30
- Panels named Setup / Reference / Recommendations. Setup pull-to-reveal hidden above Reference (Telegram archived style); transform finger-glued pull, mouse+touch.
- Bottom recommendations always This-tab-only; frozen until Deal more (tab switch never refreshes). Full journey = New for you at final.
- Reference tap = seed, no Later. Recommendation tap sends to final playlist; Later only recommendations.
- Final/journey end redesign preview audit/preview-final/: stacked magic cards New for you (front, all selected default) / More from your library (unselected) / Reference (unselected), 8 songs each, scrollable interior, swipe cycle left-to-right stack, swipe down snaps PLAYLIST (full height, 8 rows visible). 1 magic thread per card/color, front highlighted, behind dimmed by level, connected at card angle; PLAYLIST 3 threads glowing into top. Magic dots change with current card.
- Portal center-bottom circular, Library/Navigation no shapes. NO counter: portal evolves per pick (violet/teal/amber arcs, core brightens, last art inside). Inside journey portal = final playlist one tap; top playlist button dies.
- Clean up all floating descriptive text in app when building this.
- Dynamic recommendation parked in ROADMAP.md.

Shipped evidence: logic 1,503 + DOM 200 checks green; phone audit
audit/phone-v330/ (412x915 + 390x844 journey/stack each card/playlist,
gestures cycle/interior-overscroll/swipe down/up, 8 playlist rows
visible, End journey 2px above nav, zero overflow/errors).
Andrew's on-phone verdict on feel still pending.

## v3.3.1 · 2026-12-30 (Andrew screenshots)
- Song pill contains layers: pill bar Song/Vibes/Genre/Name/Image
  replaces top tabs in Reference; tap Song on Song unfolds full
  stripe Filtered/Liked,all/Playlists/Library, picking collapses
  back (layer = quiet sub-label). Finger-follow swipe between tabs.
- Pull-to-refresh blocked in journey/final/library; allowed only in
  Navigation view so Andrew can refresh and see footer version.
- Magic-card rows uncrowded: small select indicator, titles get
  room, Play/Replace/Remove reveal only on tap-highlight (action
  bar under row), tap again hides. Remove vs replace stays parked.
- Interior-scroll bug root cause: reorder `.dragging`
  (position:fixed) also matched #finalPanels/front card during
  stack gestures, shrinking/changing card width and freeing page
  scroll. Scoped to [data-reorder-item], renamed panel/card
  dragging classes, final mode locks page, containment CSS.
  Measured: card width stable 340/318, scrollY 0 during interior
  scroll at 412x915 + 390x844 (audit/phone-v331).

## 2026-12-30 v3.3.2 (shipped)
- No Navigation back button, no End journey on journey/Reference
  (final PLAYLIST only), no Journey back button at final (portal returns).
- Pills and merged layer stripe same height (56px); stripe turns
  violet when open, staggered open/close animation.
- Swipe bug root cause: only Song/Filtered claimed touch-action:none;
  chips on other tabs let the browser steal horizontal drags.
  Reference claims gestures on every tab now. Swipe feels like tabs:
  pill bar stationary, target pill lights mid-drag, content slides
  in place.
- Every tab Setup/Reference/Recommendations: Reference fixed-height,
  tall content scrolls inside (.tabScroll, momentum, render-preserved),
  interior overscroll feeds magnetic Setup/Recommendations pull.
  Setup per tab: Song search; Vibes stated summary; Genre search +
  country/era; Name words; Image feed + labels.


## 2026-12-30 v3.3.3 recommendation lenses (shipped)
- Andrew: reference tabs state things; recommendation tabs are
  "lenses" — distinct language + smaller ring-motif pills so the two
  rows never read as the same thing.
- Recommendations pill row Journey / Songs / Vibes / Genre / Name /
  Image, Journey small + first. Swipe down from ANY reference tab
  lands on Journey lens (songs+vibes+genre+name+image combined;
  same pool/context as final New for you). Specific lens strictly
  that tab only.
- Frozen per lens: switching lenses/reference tabs/statements never
  redeals; Deal more refreshes only that lens with current
  statements. Tap/swipe between lenses, lens bar stationary, body
  slides in place. Recommendation tap still harvests to final,
  Later only on recommendations, desaturated NEW unchanged.
- Evidence audit/phone-v333 (412x915 + 390x844): Journey/Vibes lens
  screenshots, lens swipe Vibes->Genre->Vibes frozen identical,
  Genre reference swipe-down lands Journey lens recTop=8, zero
  overflow/errors. Tests 1,513 logic + 226 DOM.

## 2026-12-30 v3.3.4 magic camera lenses (shipped)
- Andrew: saying "lens" is not enough — actual lens design, like
  changing the lens of a magic camera and focusing only on what
  matters now. Current lens visually more important than the others,
  but Journey always more important than the smaller lenses.
- Lens selector = circular glass/aperture elements (concentric
  rings, iris blades, glass highlight), labels under glass.
  Journey glass 60px always largest/anchored first with primary rim;
  current specific lens 50px bright/glowing with iris rotated;
  others 40px dimmed. Swipe target starts focusing under finger.
- Lens change: iris rotates, recommendation grid refocuses
  blur->sharp with vignette breath (reduced-motion respected).
  Tap/swipe lenses, frozen sets, swipe-down lands Journey unchanged.

## 2026-12-30 v3.3.5 lens carousel (shipped)
- Andrew rejected the camera/filter previews ("back to the last thing
  we shipped, it looks pretty good") with two changes: active lens
  stays CENTERED after switching tabs; tap the active lens to reveal
  all the filters in order.
- Lens row is now a carousel: track recenters smoothly on the active
  lens (tap, swipe with finger-follow, landing reset), distance
  dimming, edge fade, center focus glow. Journey glass remains
  largest/most prominent even when a specific lens is centered.
- Tap active lens reveals Journey/Songs/Vibes/Genre/Name/Image in
  order (scaled to fit); tap one switches + recenters; tap active
  again or anywhere else collapses. Swipe cycles lenses.
- Frozen per lens, swipe-down lands Journey centered, focus pull
  unchanged.

## 2026-12-30 v3.3.6 lens tabs: camera lens + colored filters (shipped)
- Andrew: "change the design of the tabs (journey camera lens,
  filters as colored lenses). And the swipe swipes through the
  tabs, there is no swiping for the page itself, it flips when
  the tab changes."
- Journey tab = camera lens (knurled focus-ring barrel, engraved
  ticks, red index dot, clear glass over aperture blades, always
  60px/largest). Songs/Vibes/Genre/Name/Image = colored lens
  filters (flat tinted glass amber/violet/teal/rose/blue in a
  knurled metal ring, reflection streak; current filter 50px
  glowing in its tint, label in its color).
- Centered carousel + tap-active reveal-all preserved (v3.3.5).
- Lens swipe moves the TAB TRACK only; page/grid gets no
  transform during the drag. On tab change (swipe commit or tap)
  the grid flips page-style (rotateY, direction by tab order)
  to the new set. Frozen per lens, swipe-down lands Journey.

## 2026-12-30 v3.3.7 focus pull restored (shipped)
- Andrew rejected the v3.3.6 page-flip on lens tab change
  ("don't change the page flip animation. Keep the cool focus
  stuff it was doing before").
- Lens tab change (tap or swipe commit) refocuses the grid
  blur->sharp with a vignette breath again (v3.3.4/v3.3.5 focus
  pull), active lens iris rotates. Everything else from v3.3.6
  kept: Journey camera lens, colored filter tabs, active centered
  carousel, tap-active reveal-all, swipe through tabs only with
  the page/grid still during the drag.

## 2026-12-30 v3.3.8 lens tabs landing revealed + tinted vignette (shipped)
- Andrew: every scroll down to Recommendations shows the tabs side
  by side by default (user knows the possibilities); switching tabs
  does the cool thing with the main filter centered — Journey
  centered, cycling lenses like a carousel with adjusting
  animation; tapping the tabs area reveals the tab list once again;
  filter change applies a vignette in the filter's tint.
- Landing reset now Journey + revealed ordered row (was Journey
  centered). First switch (tap revealed tab or swipe) centers the
  carousel; swipe cycles centered. Tap tabs area (active lens or
  bar gaps) toggles reveal/centered; tapping elsewhere no longer
  collapses. Frozen per lens, Journey camera lens biggest,
  colored filters, focus pull kept; tinted vignette persists per
  filter (amber/violet/teal/rose/blue, Journey neutral) and
  breathes stronger during the focus pull.

## 2026-12-30 v3.3.9 fixed Journey center + screw-on filters (shipped)
- Andrew correction: "journey centered, cycling through the lenses"
  meant the Journey camera lens stays CENTER fixed, filter lenses
  screw and unscrew to it one by one, infinite carousel on the
  sides of the main lens. Vignette way more discrete.
- Landing still revealed side by side in order. Centered mode:
  Journey 60px fixed center (measured delta 0, incl. mid-drag);
  active filter 54px screwed over its glass with rotate/scale
  screw-in animation; previous filter unscrews back to its side
  slot; side slots +-86/+-144px, opposite filter tucked behind
  Journey peeking; Journey active = no filter. Cycle wraps both
  ways (audit: Genre->Name->Image->Journey->Songs, back
  Journey->Image). Tap tabs area reveals list again; tap revealed
  filter screws it on. Swipe moves filters only, grid transform
  none mid-drag, focus pull kept, frozen per lens.
- Vignette discrete: tint alpha .52-.55 -> .18-.19, glow .20-.22
  -> .05, clear center widened (transparent to 68%).
- Evidence audit/phone-v339 (412x915 + 390x844): landing, Vibes
  screwing/screwed on center, Genre side carousel, revealed
  again, mid-drag tabs-only; zero overflow/errors. Tests logic
  1,515 + DOM 235.

## 2026-12-30 v3.3.10 concentric filter + fixed labels + circular vignette (shipped)
- Andrew: lens not neatly applied — center it nicely; labels
  ("songs" etc) must not swirl with icons, stay fixed at bottom;
  vignette more circular, not square. Clarification: "carousel"
  = infinite only, NOT going around the camera — filters move
  linearly side to side on a horizontal infinite track passing
  the center Journey lens, no orbiting/swirling.
- Root cause of off-center: bottom-aligned pills put the 54px
  filter glass 3px below the 60px Journey center, and screw
  rotation orbited the label-inclusive button box. Fix: icon-only
  buttons in a fixed 68px zone, glass grid-centered; Journey and
  screwed filter share the identical 84x68 box — measured glass
  centers identical (deltaX 0, deltaY 0 at 412x915 and 390x844,
  Vibes and Genre).
- Labels: fixed row pinned to bar bottom, same order/widths,
  active lit, tappable; measured positions identical landing vs
  Vibes-centered (labelsFixed true both sizes). Icons slide above.
- Linear track: uniform 86px slots +-86/+-172, opposite +-258
  offscreen (no behind-lens tuck); screw/unscrew slide straight
  with a gentle 90deg in-place turn (was 300deg swirl).
- Vignette: true circle (165% square pseudo, 50% radius,
  radial-gradient circle), discrete tint alpha .18-.19.
- Evidence audit/phone-v3310: landing revealed, Vibes screwing/
  screwed concentric, Genre linear track, revealed again,
  mid-drag tabs-only; cycle wraps both ways, Vibes frozen,
  zero overflow/errors. Tests logic 1,515 + DOM 236.

## 2026-12-30 v3.3.11 per-lens upright labels (shipped)
- Andrew clarification: labels stay fixed at the bottom of their
  respective lenses — they move horizontally with their lens —
  but they do not spin with the lenses.
- Fix: removed the v3.3.10 fixed bottom label row. Each label
  now lives inside its own lens button (68px icon zone over a
  20px label zone), translating with it on the linear infinite
  track and revealed row. Screw/unscrew/drag rotation and scale
  moved from the whole button to .lensGlass only, so labels are
  always upright. Active label lit; Journey label hides under a
  screwed filter so only the active filter label shows center.
- Preserved: screwed filter concentric delta 0, landing
  revealed, tap tabs area reveals again, focus pull, circular
  discrete vignette, frozen per lens.
- Evidence audit/phone-v3311 (412x915 + 390x844): landing,
  Vibes mid-screw labels upright (label transform none while
  glass matrix rotated), Vibes screwed center, Genre track,
  revealed again, mid-drag; labels travel with lens, no fixed
  row, zero overflow/errors. Tests logic 1,515 + DOM 236.

## 2026-12-30 v3.3.12 glossy lens + continuous filter swipe (shipped)
- Andrew: Journey camera more like his glossy lens icon (white/
  silver outer ring, black concentric rings, gray gradient ring,
  deep center glass highlight); next lens comes from the FRONT,
  not behind; current lens left too slowly / next came too fast;
  continuing the swipe past a candidate (e.g. Vibes) makes the
  next (Genre) the candidate — any lens positionable on the
  camera by continuing the motion, release snaps nearest.
  Vignette shape/position like his red circle around the grid;
  tint cards a little per lens, especially NEW; buttons renamed
  "refresh reference" / "refresh recommendations".
- Shipped: glossy silver-ring Journey lens (60px, fixed center);
  filters z-front of Journey, finger-follow 1:1 on the linear
  track, candidate = round(-drag/86px) continuous multi-step
  (flick projects), revealed row morphs to centered geometry
  during drag; release animation starts from actual release
  positions, screw/unscrew/carousel all .42s balanced. Huge
  circular vignette (118% width, centered on grid, discrete
  tint); cards + NEW pill/border/background tinted per filter
  (Journey silver/clear). Labels under own lens upright, landing
  revealed, tap reveal, focus pull, frozen per lens preserved.
- Evidence audit/phone-v3312 (412x915 + 390x844): landing,
  Journey lens close, hold Vibes candidate (center exact 206/195,
  z20 front), continue hold Genre candidate, release Genre
  screwed delta 0, Vibes tinted cards/NEW violet, long drag back
  Journey, short drag springs back, revealed again, Vibes frozen;
  zero overflow/errors. Tests logic 1,516 + DOM 236.

## 2026-12-30 v3.3.13 rest-stage highlight + ALL + proportional ring (shipped)
- Andrew: from rest stage (all recommendation tabs shown) swiping
  first cycles tabs changing highlight; release locks in, then
  centered view with picked lens applied to camera. Remove NEW
  chip in recommendations header. Header RECOMMENDATIONS (journey
  camera on) / RECOMMENDATIONS BASED ON (filter on). White circle
  around journey camera colored proportionally by recommendations.
  Dim lenses with no reference material yet. Camera label ALL.
- Shipped: rest swipe highlight-only (lenses measured 0px moved,
  candidate continuous at 61px revealed spacing, pass-through),
  release lock-in (incl. current option on a committed drag) ->
  centered screw-on; header exact, head NEW chip gone (card NEW
  pills stay); ALL label; proportional conic ring by stated
  material counts (reference songs / vibes yes+no / genres
  yes+no+country+era / name words / image labels), plain white
  when empty; empty lenses dimmed (still selectable, brighten on
  highlight/active). Centered screw, upright labels, circular
  vignette, tinted cards/NEW, refresh buttons, frozen, focus
  pull preserved.
- Evidence audit/phone-v3313 (412x915 + 390x844): 1 reference
  song + Dark vibe -> ring amber 0-180 / violet 180-360, dimmed
  genre/name/image; rest hold Songs then Vibes highlight, centers
  moved 0, still revealed; release Vibes screwed delta 0/0,
  header BASED ON; short rest drag stays rest; rest drag wrap to
  Image locks; centered swipe back ALL header RECOMMENDATIONS;
  zero overflow/errors. Tests logic 1,520 + DOM 237.

## 2026-12-30 v3.3.14 ALL placeholder label + continuous final sheet (shipped)
- Andrew: leave the ALL label floating/cycling around with the
  other lens labels as a placeholder for cycling back to the
  empty space without lenses. Final playlist page had a weird
  break in continuous flow swiping down to playlist (screenshot:
  duplicated PLAYLIST header/panel, huge black gap, threads
  disconnected).
- Root cause: stack peek header and playlist panel header were
  separate elements separated by the 82px nav reserve plus
  swipe-cue/thread rows, so mid-swipe both headers showed with
  a black interval between them.
- Shipped: ALL label is a floating track element in sequence
  between Image and Songs (Vibes applied: slot -172px left of
  Songs; drag candidate ALL brings it center; ALL active: center
  under camera, shown once). Final is one continuous sheet:
  playlist header itself peeks under the stack, stack panel ends
  exactly where playlist box begins (measured gap 0 at rest /
  mid-swipe / back), one PLAYLIST header, threads connect cards
  to that header throughout, travel = panel height - peek
  header. Rest highlight lock-in, proportional ring, dim empty,
  headers, vignette, tint preserved.
- Evidence audit/phone-v3314 (412x915 + 390x844): Vibes ALL label
  side, hold ALL candidate center, ALL centered, stack peek,
  stack->playlist mid-swipe hold, playlist 8 rows visible, back
  to stack; gap 0, single header, zero overflow/errors. Tests
  logic 1,520 + DOM 238.


## v3.3.15 fixes bundle (Andrew, 2026-12-30, shipped)

- Portal to final and back returns to where he was: Reference
  stays Reference; Recommendations returns to Recommendations in
  list/rest mode with the applied filter highlighted.
- Filter on: the colored circle around the camera only displays
  the filtered color; other proportional segments gray out.
- **New for you IS ALL**: same pool/context/seen/set (New = first
  8 of the ALL grid) and same selection both ways — harvesting in
  ALL selects in New, selecting in New picks in ALL; refreshing
  or regenerating either refreshes both; replace/remove mirror.
- Lens snap flicker fixed (release positions normalized to the
  nearest cycle copy; animations hold first frame, no opacity
  dip); holding a swipe cycles endlessly — duplicate ghost copies
  one 516px cycle to each side reappear through the other side.
- Playlist: swipe back up to the cards from anywhere in the
  playlist body (interior scroll first, overscroll feeds return),
  not only the very top of the tracklist.
- Portal button: segmented lines replaced by a flow of energy
  mixing the colors already in the mix, swirling like a portal;
  center card copy fades after the fly-in.
- Navigation: Discover song, Build a playlist, Discover and
  Label buttons removed.

## v3.3.16 urgent lens-switching fix (Andrew, 2026-12-30, shipped)

- Andrew: recommendations lens switching broke in v3.3.15 — it
  only changed highlights like rest mode; next lens did not come
  toward the camera and current did not leave to the other side.
- Root cause: v3.3.15 snap animations used
  `animation-fill-mode: both`. The forwards fill kept the final
  snap keyframe transform applied after the animation ended, and
  CSS animations override inline styles, so centered-mode
  finger-follow transforms in setLensDragX were silently ignored.
  Rest mode looked correct because highlight-only is its design.
- Fix: fill-mode backwards only (first frame held, no forwards
  lock), and snap animations cancel while dragging. Rest/revealed
  swipe still highlights only and release locks in centered;
  centered swipe travels continuously — next filter approaches
  the camera from the front, current leaves the other side,
  candidate passes through, release snaps nearest, endless ghost
  cycle wraps, no flicker.
- Evidence audit/phone-v3316 (412x915 + 390x844): rest hold
  centers unmoved highlight Vibes; lock-in centered; centered
  half-drag Vibes center -43 / Genre +43 front z15, Journey
  fixed 0; continue pass-through Name candidate; snap Name;
  -560px long hold all six lenses visible. Tests logic 1,523 +
  DOM 237, 0 failures.

## v3.3.17 Reference = only picked seeds (Andrew, 2026-12-30, shipped)

- Andrew noticed the Reference magic card prefilled with songs he
  did not pick: it was padded to 8 with closest library
  candidates. His call: "only my picked references."
- Reference card now shows exactly referenceIds (0..many),
  unselected by default; counts/charge/threads handle <8 (0/0
  select-all disabled). No regenerate or Replace on Reference
  (meaningless for his own picks); Remove unseeds and drops the
  row from playlist selection. Seeding/unseeding/kicking re-syncs
  the card exactly, dropping any older filler.
- Evidence audit/phone-v3317: 2 picked references -> 2 rows.

## v3.4.0 alpha model (Andrew, 2026-12-30, shipped)

- Andrew: app is "starting to see the alpha phase." Recommendations
  are the end game; songs harvested during the process go to the
  final playlist, and at the end he adds his reference seeds too.
- **More from your library killed**: Reference Filtered already
  deals the library scored by everything stated, so a second
  library output had no purpose. Final = **ALL** card (renamed
  from New for you, same set as the ALL lens) + **Reference**
  seeds card + PLAYLIST. Two threads/dots.
- **Reference starts Songs-only.** Extra tabs (Vibes/Genre/Name/
  Image) are added via a dashed + menu and materialize animated;
  existing statements auto-add their tab.
- **Lenses only exist with reference material**: ALL always;
  Songs/Vibes/Genre/Name/Image appear (animated birth) when that
  material is first stated, disappear when cleared (fallback
  ALL). Rest row and centered cycle contain existing lenses only.
- Evidence audit/phone-v340 (412x915 + 390x844): Songs-only +
  add menu, ALL+Songs lenses, final ALL 8/8 + Reference 0/1,
  2 dots/threads, zero overflow/errors. Tests logic 1,525 +
  DOM 243, 0 failures.
- Still parked alpha revamps: kicking (tap-like/hold-kick, kick
  screen), genre + language filter, vibes screen, country/era
  quick filters, recommendation algorithm review.

## v3.4.1 lenses after non-song + final inverted (Andrew, 2026-12-30, shipped)

- Andrew: lenses only make sense after at least something other
  than songs (like genre) — otherwise it is just going to be
  songs. Songs-only material now has NO lens row/filter
  switching, just recommendations (ALL). Once genre/vibes/name/
  image material exists, lenses appear (ALL + existing incl.
  Songs if seeds); clearing non-song material removes the row.
- Final flow inverted: clicking the portal lands on the final
  PLAYLIST on top; the ALL recommendations card and Reference
  seeds card powering it stay below — swipe down to them, swipe
  back up to the playlist. One continuous sheet (Final header
  peeking under the playlist is the stack header), threads run
  from cards up into the playlist box.
- Evidence audit/phone-v341 (412x915 + 390x844): seeded
  songs-only -> no lensBar, 9 rec cards; genre stated -> lenses
  ALL/Songs/Genre; portal -> playlist top (8 rows visible),
  Final peek below; touch swipe -> cards below (stack top 6),
  swipe back -> playlist top. Zero errors/overflow. Tests logic
  1,525 + DOM 241 + import 34, 0 failures. Test version inherits
  app.js/styles.css (cache v3.4.1).

## v3.4.4 clean journey end (Andrew, 2026-12-30, shipped)

- Andrew: "We gonna clean the journey end. No more cards and
  the strings stuff. Reference songs will stay as a small
  button always visible next to the refresh button (reference
  refresh and recommendations refresh)."
- Final = PLAYLIST only: no magic cards, threads, dots, stack
  swipe, and no auto-selected ALL — recommendations harvest
  into the playlist during the journey, final shows exactly
  what was collected. Reorder, per-row remove, Listen / Save /
  Export / Copy links, End journey. Portal back returns to
  the panel he left (Recommendations list mode + filter
  highlighted preserved).
- Small **Reference · N** button beside refresh reference AND
  refresh recommendations, always visible there; opens seeds
  sheet (exactly picked seeds, toggle in/out of playlist,
  Add all / Remove all, play).
- Evidence audit/phone-v344 (412x915 + 390x844): Reference · 2
  beside refresh reference and refresh recommendations, seeds
  sheet 2 rows toggle 0->1 in playlist, final Playlist · 2
  (1 seed + 1 harvested, nothing auto-added), no
  mcard/threads/dots/stack, portal back to Recommendations.
  Zero errors/overflow. Tests logic 1,541 + DOM 229, 0 failures.

## v3.4.5 Reference left + Added recommendations (Andrew, 2026-12-30, shipped)

- Andrew: "Reference to the left of the refresh. And on
  recommendations it shows which recommendations I added so
  far."
- **Reference · N** sits LEFT of refresh reference (seeds sheet
  unchanged: exactly picked seeds, toggle/Add all/Remove all).
- Recommendations instead carries **Added · N** LEFT of refresh
  recommendations: count currently in playlist; sheet lists
  every recommendation harvested this journey (remembered in
  `journey.addedRecIds`, saved with saved playlists), each
  toggling in/out — toggled-out rows stay unchecked/re-addable,
  Add all / Remove all, play. Kicking forgets a song from the
  Added list. Clean PLAYLIST-only final unchanged.
- Evidence audit/phone-v345 (412x915 + 390x844): Reference · 2
  x16 w116 left of refresh reference x140; Added · 2 x16 w92
  left of refresh recommendations x116; Added sheet 2 rows
  toggle 2->1->2 (rows stay 2); seeds sheet 2 rows; final
  Playlist · 2, no cards/threads. Zero errors/overflow.
  Tests logic 1,541 + DOM 234, 0 failures.

## 2026-12-31 — proper Spotify sync shipped v3.5.0
Andrew: app needs to be in sync with Spotify; next person shown the app
(sister/gf/best friend) gets same experience, connect Spotify personalized.
First-run welcome; synced library fully replaces Andrew snapshot (no leak);
enrichment preserved for known tracks, derived for new/unknown libraries;
candidate pool generic + fenced; saved state per account/device.
Client ID friction remains (no server): plain one-time setup, ID reused.

## 2026-12-31 — baked Client ID shipped v3.5.2
Andrew rejected Client ID setup for other people. His Spotify app
Client ID baked in; setup screen removed; Connect one tap to login
sync/export; 403 plainly says tell Andrew to add them to allowlist.

## 2026-12-31 — live recommendations shipped v3.5.3
Andrew: recommendations definitely update every time a new reference
song is added. Seed add/remove and vibes/genre/name/image statements
redeal ALL + Songs + changed/current lens immediately, no refresh;
unseen lenses invalidate and deal fresh on switch (seen memory only
spent on visible sets). Harvested Added preserved.

## 2026-12-31 — all tabs visible shipped v3.5.4
Andrew + gf rejected the + tab-creation flow. All five reference
tabs visible at once; content tabs stay highlighted filled in
dimension color, empty plain, open tab white ring; no counters
(overwhelming), no dots (stupid). Song chip/strip solved, untouched.
Reference area feels like filters shaping recommendations.

## 2026-12-31 — taps/modals shipped v3.5.5
Andrew: no Done button for Reference/Added sheets, tap outside
closes. Recommendation tap brings buttons immediately (like
reference), retap while buttons visible unselects. Reference
button also beside End journey in final playlist.

## 2026-12-31 — Genre branch tree + Region/Era shipped v3.6.0
Reference feels like filters. Country/era are not genres and not
quick filters, never above search. Separate Region/Era tab
(Name/Image pushed to the end): Country/Language/Year sections,
search top. Genre search top, branch tree, close affinity under
the tapped genre's branch. Region/Era lens when material exists;
all statements live-redeal recommendations. Kick screen waits on
this genre screen: Never first, then genre/vibes routing = later.

## 2026-12-31 — Region/Era NO hard fence shipped v3.6.1
Andrew NO Brazil/Portuguese/Korea/Korean still got Brazilian and
Korean recommendations: NO was a penalty, not a fence. Now any NO
country/language/year match is excluded every lens.

## 2026-12-31 — YES emphasizes, NO excludes shipped v3.6.2
Andrew correction: "yes emphasizes, No excludes, it's very simple.
There was no yes in my screenshot" — white chips are neutral,
struck chips are NO. Epifania "o relógio me desperta" dealt under
NO Brazil/Portuguese because lang:null hid her from the fence.
Language now inferred from genre/script/title words and diacritics,
19 candidates retagged; NO fences inferred languages every lens.
YES is score emphasis only — unknown/mismatch never excluded.

## 2026-12-31 — Genres from Spotify itself, shipped v3.7.0
Andrew: invented genre tags are the weak part; genres should come
from Spotify itself as a starting point. Genre screen settled as
bubbles: Popular from your library, Popular overall collapsed,
genre groups below, same-size circles, no two groups on one line,
orphans in the closest genre ("no parent word" was laughed out).
Calmer than the YouTube Music bubble map: fixed places, picked
genre just fills, similar appear small and quiet. YES emphasizes,
NO excludes. Kicking screen can now borrow this genre picker.

## 2026-12-31 — Genre bubbles fix shipped v3.7.1
Andrew resynced (real Spotify genres landed: jangle pop, japanese
indie, vocaloid, mpb) and pushed back: bubbles too big, stuff
above the search bar clunky, proximity nothing on tap. Bubbles
66px five per row; search directly under tabs, no Setup head on
Genre; similar genres move beside the YES bubble with a dashed
ring, unseen similar appear small beside it.

## 2026-12-31 — Genre scrolling fix shipped v3.7.2
Andrew: "It's not scrolling." Search bar was a dead zone and the
first drag after a centered lens held a detached scroll element.
Reference interior is native pan-y now; tabs/search drags scroll
the list first; edge overscroll still reaches Recommendations.

## 2026-12-31 — Genre scroll simplified, search hidden v3.7.3
Andrew still could not scroll and wanted the search bar hidden
under the tabs. Interior touch is now purely native; search lives
behind a slim handle, pull-down reveals, scrolling collapses.

## 2026-12-31 — Genre neutral, local proximity v3.7.4
Andrew: "stop running off to GitHub before you even understand
what I'm asking. Confirm first!" Confirmed list shipped: no
magnifier (search hidden by default on opening Reference,
pull reveal only), same-size neutral circles (branch tints
disliked, small proximity bubbles unexplained), proximity
expands where he tapped — "I'm not looking there yet, so I care
about the region where I tapped first" — and keeps expanding
from recommended bubbles. Scroll confirmed fine at v3.7.3.

## 2026-12-31 — Based on your picks shipped v3.8.0
Andrew: suggestions at the top of genre/vibes/region/name based on
reference songs + Added recommendation songs; "Based on your
picks" first, then Popular in your library (popular library and
popular overall merged — same thing), then genre groups mainly
from his library with not-in-library Spotify genres in a
different shade. Consequence he predicted: darkwave finally
appears close to goth when tapped. Also fixed tapping recommended
new wave untapping it.

## 2026-12-31 — Popular + not-in-library other tabs shipped v3.8.1
Andrew: corresponding "Popular in your library" for the other
tabs, and the not-in-library layer shaded there too. Vibes,
Region/Era and Name now mirror Genre: Based on your picks,
Popular in your library, then groups/options mainly from his
library with not-in-library options in the violet-gray shade.

## 2026-12-31 — Vibes screen shipped v3.9.1
Andrew picked Vibes from the roadmap, confirmed the Genre
language for it, then: extra recommendations not necessarily in
the library, and "also add chill". Shipped: Based on your picks /
Popular in your library / Vibe groups as same-size neutral
circles, proximity local to the tapped region and expanding from
recommended bubbles, external words (chill, hazy, ethereal,
liminal…) shaded not-in-library.

## 2026-12-31 — Reference tab rest cycle shipped v3.9.2
Andrew: reference tabs get the same continuous highlight cycle
mechanic as the lenses in rest mode; swiping down from any tab
shows Recommendations with the corresponding lens applied when
available. Preview confirmed (panel stays put until lock-in).
Shipped: highlight cycles/wraps, release locks; Vibes tab swipe
down lands on the Vibes lens centered, no-material tab lands
ALL revealed.

## 2026-12-31 — Rec tap + mini preview shipped v3.9.3

Recommendation tap highlights with buttons (explicit Add harvests, retap untaps and leaves Recommendations tab); Added modal tabs Reference/Recommendations; heart badge gone; removed banner clears; Spotify preview tiny bottom bar, no modal, screen in focus.

## 2026-12-31 — Mini preview lowered shipped v3.9.4
Andrew: player further down covering the bottom bar instead of
Added/refresh. Shipped: bottom:0, covers Library/portal/
Navigation, Added/refresh row stays visible above it. Top
bar hidden while player active; playing song's Play hides.

## 2026-12-31 — Player stacks shipped v3.9.5
Andrew: hiding the top bar was to have everything visible
(Added/refresh, portal). Player stacks between Added/refresh
and the bottom bar, content shifts (top bar height reclaimed,
panels lose 88px). Bug fixed: player buttons pressed the
screen behind (synthetic click retargeted after close hid the
preview) — click token eats it unconditionally.

## 2026-12-31 — Name/Image hidden, Region/Year split shipped v3.9.6
Andrew: hide Name and Image for now, split Region and Year (Year
instead of Era), specific years choice not just decades. Shipped:
Song · Vibes · Genre · Region · Year tabs + matching lenses;
Region Country/Language; Year decades + specific years
1900–current grouped by decade with Based/Popular/search/shade;
specific-year YES exact>adjacent>same-decade, NO exact known
year only. Name/Image state dormant, no tabs/lenses.
