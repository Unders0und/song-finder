# Song Finder roadmap

Parked items Andrew named. "Roadmap" means park it, not build it.
Definitions marked *inferred* are Nova's guess until Andrew confirms.

## Discuss first

- **Improve shuffle shelf** (Andrew, 2026-12-29) — Tonight shelf shuffle
  needs improvement; specifics not yet said. Ask what felt wrong
  (repeats? weak matches? button placement? deal size?) before previewing.
- **Skip / Another labels** (Andrew, 2026-12-29: "I'll tweak this later")
  — Skip is remembered/excluded until undo/reset; Another is a neutral
  reroll with no memory. Labels don't say that; rename later
  (e.g. "Not for me" / "Show another") — his wording, his timing.
- **Keep chosen songs as a playlist as well** (Andrew, 2026-12-29) —
  *inferred:* the songs he picks as seeds while building his profile
  should also be kept as their own playlist, alongside the
  recommendations playlist. Confirm chosen = picked seed songs, and
  whether it should merge with kept recommendations or stay separate.

- **Exclusive selection** (Andrew, 2026-12-29, defined same day) — the
  ability to say what he wants and what he doesn't want: DEFINITELY
  THIS / unspecified-neutral (silence is not a no) / DEFINITELY NOT
  THIS. See VISION.md. Design still to discuss/preview.
- **Poker mode** (Andrew, 2026-12-29, defined same day) — a funny little
  mode from Nova's "deal 9 more" wording: songs are cards, trying to
  make a strong hand, and Andrew judges the app's outcome — final hand
  rated like "that's a Royal Straight Flush" or "that's a pair".
  Just a fun idea, not core flow.

## Tests / verdicts (separate from build list)

- v3.4.5 (2026-12-30): Reference · N moved LEFT of refresh
  reference; Added · N LEFT of refresh recommendations shows
  recommendations added so far (sheet toggle/remove/re-add).
  Andrew phone verdict pending.
- v3.4.4 (2026-12-30): clean journey end shipped — PLAYLIST
  only, no magic cards/threads; Reference · N button beside
  both refresh buttons opens seeds sheet. Andrew phone
  verdict pending.

- v3.4.3 (2026-12-30): real Spotify playlist export (PKCE) shipped;
  Andrew's first live export verdict pending (needs his Spotify
  app Client ID + redirect URI setup).

- v3.3.14 (2026-12-30) on Andrew's phone: ALL label floating in
  track sequence, final stack->PLAYLIST continuous sheet (no
  duplicate header/gap). Verdict pending.

- v3.3.13 (2026-12-30) on Andrew's phone: rest-stage highlight
  cycle + release lock-in, ALL label, proportional ring, dim
  empty lenses, header RECOMMENDATIONS / BASED ON. Verdict pending.

- v3.3.11 (2026-12-30) on Andrew's phone: labels fixed at the
  bottom of their respective lenses, travelling horizontally
  with them but never spinning; filter concentric, linear
  infinite track, circular discrete vignette. Verdict pending.
- v3.3.10 (2026-12-30) on Andrew's phone: filter concentric on
  Journey lens, labels fixed at bottom, linear infinite track
  (no orbiting), circular discrete vignette. Verdict pending.

- v3.3.9 (2026-12-30) on Andrew's phone: Journey camera lens
  fixed center, filters screw/unscrew one by one in infinite
  side carousel, discrete vignette. Verdict pending.
- v3.3.8 (2026-12-30) on Andrew's phone: landing tabs revealed
  side by side, switch centers carousel, tap tabs area reveals
  again, tinted vignette per filter + focus pull. Verdict pending.

- v3.3.7 (2026-12-30) on Andrew's phone: Journey camera-lens tab +
  colored filter tabs, swipe-through-tabs-only (grid still), focus
  pull blur->sharp on tab change (flip rejected). Verdict pending.
- v3.3.5 (2026-12-30) on Andrew's phone: centered lens carousel,
  tap-active reveal-all / collapse, swipe recentering feel.
  Verdict pending.
- v3.3.4 (2026-12-30) on Andrew's phone: magic camera lens design
  (Journey hierarchy, current-lens focus, refocus feel). Verdict
  pending.
- v3.3.12 (2026-12-30) on Andrew's phone: glossy Journey lens,
  continuous front filter swipe past candidates, circular
  vignette + card/NEW tint, refresh buttons. Verdict pending.
- v3.3.3 (2026-12-30) on Andrew's phone: recommendation lenses
  (Journey landing from any reference tab, specific-lens purity,
  frozen per lens, lens swipe feel). Verdict pending.

- v3.3.1 (2026-12-30) on Andrew's phone: Song-pill unfold/collapse,
  finger-follow tab swipe, magic-row tap-highlight, interior
  scroll containment, Navigation-only pull-to-refresh. Verdict
  pending.
- v3.3.0 (2026-12-30) redesign on Andrew's phone: magic-card cycle /
  interior / PLAYLIST snap feel, portal evolution, frozen This-tab
  recommendations, tap-to-final bloom. Verdict pending.

- v2.0 (2026-12-29) on Andrew's phone: visual check + whether picking
  and judging recommendations actually feel better. Verdict pending.

- **Vibes research + tweaking** (Andrew, 2026-12-29) — vibe compass
  v1 is a draft; later research/tweaking session needed before it
  hardens. Genre/vibe vocabulary files in vocab/.

- **Dynamic recommendation** (Andrew, 2026-12-30) — picking a
  recommendation song adds it to the final playlist AND hides it in
  the reference algorithm (a hidden seed, not shown in Reference), so
  results get more specific as he picks. Parked, do not build yet.

## Parked 2026-12-29 (design later, do not build)
- Label door interior design.
- Discover door interior design.
- Discover song door interior design.
- **Remove vs replace buttons** (Andrew, 2026-12-30) — revisit whether
  magic-card rows need both remove and replace buttons. Parked.

- **v3.3.17 verdict pending** (Andrew, 2026-12-30): Reference
  card only picked seeds, no filler. Plus v3.3.16 (Andrew, 2026-12-30): centered lens
  travel restored (next approaches camera, current leaves,
  pass-through, endless wrap, no flicker); v3.3.15 portal return,
  ring graying, ALL == New, playlist body swipe, portal energy,
  Navigation cleanup still to judge.
- **Alpha roadmap (Andrew, 2026-12-30)**: app starting to see alpha phase.
  - Improve kicking considerably: tap to like, hold to kick, kicking undoes
    like no matter what; kick screen massive revamp.
  - Genre area massive revamp; language filter screen sucks.
  - Vibes screen massive revamp.
  - Country/language + era perhaps quick filters.
  - Journey end still feels off: recommendations cool stuff not talking
    enough to final yet.
- **Final model (Andrew, 2026-12-30)**: recommendations area is end game;
  harvest to final during process. Final playlist moment: add seeds too.
  More from your library has no clear purpose (legacy, duplicates Filtered
  reference shelf) — likely kill. Algorithm review needed.
  Lenses maybe only when reference material exists; reference starts
  Songs-only, satisfying way to add extra tabs.

- **v3.4.1 verdict pending** (Andrew, 2026-12-30): lenses only
  after non-song material; final PLAYLIST on top, ALL/Reference
  cards below, swipe down to cards / up back.

- **v3.4.2 verdict pending** (Andrew, 2026-12-30): no visible lens
  repetition with few lenses (slot widens, ghosts suppressed,
  endless long drag); country/era quick filters atop Genre
  Reference, tap YES / hold NO, multiple countries/eras.

## Done 2026-12-31
- Live recommendations (v3.5.3): seed add/remove + vibes/genre/
  name/image statements redeal ALL/Songs/changed/current lens
  immediately; other lenses deal fresh on switch.
- Baked Spotify Client ID (v3.5.2): no setup screen, one-tap
  Connect for sync/export; 403 = tell Andrew to allowlist.
- Proper Spotify sync (v3.5.0): PKCE connect, paginated import, local
  synced library replaces snapshot, enrichment merge/derivation,
  resync/disconnect, per-account saved state, first-run welcome.
  Real-login verdict pending (Andrew / next person).
- All tabs visible (v3.5.4): Song/Vibes/Genre/Name/Image always
  present, content-filled dimension color, no +/counters/dots.
- Taps/modals (v3.5.5): Reference/Added sheets no Done, backdrop
  close; rec tap = buttons immediately, retap unselects, explicit
  Add harvests; Reference beside End journey in final.
- Genre branch tree + Region/Era tab (v3.6.0): six tabs, Genre
  search-top branch tree with close affinity under tap; Country/
  Language/Year in Region/Era, own lens, live recs. Kicking can
  now borrow the genre screen.
- Region/Era NO hard fence (v3.6.1): NO country/language/year
  excluded from recommendations every lens, YES strengthened.
- Region/Era semantics (v3.6.2): YES emphasizes, NO excludes,
  white/unsaid neutral. Title/genre/script language inference +
  retags so NO fences Epifania etc; unknown stays in pool.
- Spotify genres source + Genre bubbles (v3.7.0): sync fetches all
  artists' raw Spotify genres, no cap, fallback tags only when
  empty; Popular library / Popular overall collapsed / groups one
  per row same-size circles; YES emphasizes, NO excludes.
  Coverage verdict pending Andrew's first real sync.
- Genre bubbles fix (v3.7.1): 66px bubbles five per row, search
  directly under tabs, proximity moves similar beside YES with
  dashed ring (was invisible when similar already on screen).
- Genre scrolling fix (v3.7.2): native pan-y Reference interior,
  live scroller resolution, tabs/search drags scroll list first,
  edge overscroll to Recommendations. Andrew verdict pending.
- Genre scroll simplified + search hidden (v3.7.3): interior touch
  never intercepted by JS, native pan-y !important, edge watcher
  for search reveal / Setup / Recommendations; search tucked
  under tabs behind ⌕ handle, pull-down reveals, scroll collapses.
  Andrew verdict pending.
- Genre neutral + local proximity (v3.7.4): no magnifier, search
  hidden by default pull-reveal only; neutral same-size circles,
  no branch tints; proximity inserts only in the tapped region
  and keeps expanding from recommended bubbles. Andrew verdict
  pending.
- Based on your picks (v3.8.0): Genre/Vibes/Region/Name top
  section matching + recommended from reference seeds + Added
  recs; Popular in your library merged (no Popular overall);
  groups library mainly + not-in-library Spotify genres shaded;
  darkwave beside goth; recommended tap untap fixed.
  Andrew verdict pending.
- Popular + not-in-library other tabs (v3.8.1): Vibes/Region/
  Name mirror Genre — Based on your picks, Popular in your
  library, groups/options mainly library with not-in-library
  options shaded violet-gray. Andrew verdict pending.
- Vibes screen (v3.9.1): Based/Popular/groups same-size neutral
  circles, proximity local, external extra words incl. chill
  shaded. Andrew verdict pending.
- Reference tab rest cycle + swipe-down lens (v3.9.2): tabs cycle
  highlight like lenses at rest, panel stays, release/tap locks;
  swipe down applies that tab's lens when available, else ALL.
  Andrew verdict pending.

- Rec tap highlight/buttons + mini preview + Added tabs Reference/Recommendations (v3.9.3): banner/heart fixes shipped.
- Mini preview lowered over bottom bar (v3.9.4): Added/refresh visible while playing; top bar + playing song's Play hidden.
- Player stacks between Added/refresh and portal (v3.9.5): everything visible while playing; synthetic click behind player eaten.
- Name/Image hidden, Region/Year split + specific years (v3.9.6): five tabs, Region Country/Language, Year decades + specific years grouped/searchable, matching lenses. Andrew verdict pending.
