# Song Finder audit — 2026-12-28 (no app changes made)

Andrew: "The buttons are all random and buggy." He's right about the feel.
The logic is solid (560 checks, 0 failures; skip/back, dedupe, reroll,
10-distinct all verified by `test.js` + `audit-checks.js`). The UI layer
is where it breaks the guitar-app standard.

No headless browser is installed on this VM (no Chromium/Firefox/
Playwright), so no screenshots were taken. Findings below are
code-verified (styles.css/app.js) unless marked *inferred*.

## Control inventory (28 button templates, 4 anchor types, 36 CSS classes)

| Control | Size | Placement | Look |
|---|---|---|---|
| `.next` primary (Start/Continue, Next—genre, Next—songs, Build my profile, Build playlist, Build another profile) | min 56px, full width, r18 | bottom of content; sticky only on Songs; top on Results (Build playlist) | purple→pink gradient |
| `.ghost` secondary (Build my profile now, Show more, Tweak my picks) | min 52px, full width, r16 | under primary / mid-list | surface + border |
| `.back` text button (Back ×3 screens, ← All playlists) | ~32px tall, text-width only | bottom-left after primary; top of playlist | transparent, muted, no border |
| `.chip` vibe/genre toggle | min 50px, variable width, pill | wrapping cloud | surface; solid purple when on |
| `.tab` Liked/Playlists | min 52px, half width, r14 | under search | surface; solid purple when on |
| `.item` song row = playlist row (same class) | min 58px, full width, r16 | list | surface; picked = 50% opacity + floated "Picked ✓" |
| `.seed` picked-song chip (tap = remove) | ~33px tall, r999 | bar under list, above sticky build | surface2 pill, "title ✕" |
| `.linkBtn` Spotify / YouTube anchors + Another button (same class) | min 50px, thirds, r13 | card, row 1 | surface2 + border |
| `.feedback button` Keep / Skip | min 48px, halves → thirds when Back appears, r10 | card, row 2 | transparent, no border; Kept = pink text |
| `.feedback .backBtn` ↩ Back (conditional) | min 48px, third | card, row 2, appears after skip | surface2 + border (different from siblings) |
| `.undoBar button` ↩ Back | min 50px | sticky top bar after skip | solid purple |
| `.plLink` tray Spotify/YouTube | ~36px tall, text-width | tray row right | pink text, no border |
| `.plRemove` ✕ | ~40×36px | tray row far right | transparent |
| `.linkBtn` Copy Spotify links / Clear (same look) | min 50px, halves | tray bottom | surface2 + border — Clear is destructive, looks identical to Copy |
| `.row` home summary (Vibes/Genre/Song) | padding 18, height grows with value text, r18 | home list | surface + border, no chevron |
| search input | ~54px, r16 | songs top | surface + border |

Radius scale in use: 10/12/13/14/16/18/20/999. Font sizes on controls:
13/14/15/16/17/19. Pink means: why-label, Picked mark, Kept state,
tray links, half the primary gradient. Purple means: chip/tab on,
undo button, picked border, focus border.

## Ranked findings (worst first)

1. **Back button appears and shoves Keep/Skip sideways** (Results).
   Keep/Skip are flex halves; after a skip a third bordered Back button
   joins the row, both shrink to thirds and move. Rule broken: mirror
   siblings, nothing moves under the finger.
2. **Every tap re-renders the whole screen** (23 `render()` calls).
   Keep/Skip/Another/Back/pick/unpick/search-keystroke replace all
   innerHTML. Heights change (tray appears above cards, undo bar pushes
   page down, picked bar + sticky build appear after first pick, title
   text changes), scrollY stays, so the thing you tapped jumps away.
   *Inferred magnitude; mechanism is code-verified.*
3. **"Build another profile" wipes vibes/genres/picks with no confirm**
   (Results bottom, primary gradient). The only confirm in the app is
   tray Clear, a native `confirm()` that doesn't state scope ("Clear
   your playlist (n songs)?" — no mention it also un-keeps them).
   Rule broken: destructive = exact scope + Cancel deletes nothing.
4. **Back is a ~32px text link, and it lies** (Vibes/Genre/Songs).
   Genres Back goes Home, not to Vibes; Songs Back goes Home, not to
   Genre. Same class also renders "← All playlists" at the top.
   Tiny target, wrong destination, two placements, two labels.
5. **Primary button has no fixed home.** Static at content bottom on
   Home/Vibes/Genre (below the fold under 41 genre chips), sticky on
   Songs, at the *top* on Results (Build playlist), then again at the
   bottom (Build another profile). Rule broken: stable placement.
6. **Keep/Skip look like plain text; Another looks like a link.**
   Keep/Skip transparent/borderless; Another shares `.linkBtn` with the
   Spotify/YouTube anchors. Same look ≠ same kind of action; different
   look for sibling actions. "Kept ✓" tap-to-unkeep is undiscoverable.
7. **Tiny targets**: `.back` ~32px, `.seed` ~33px, `.plLink` ~36px,
   `.plRemove` ~40×36px. Rule broken: comfortable tap targets.
8. **Skipped songs are banned forever, silently.** Feedback persists in
   localStorage; a skipped song is excluded from every future profile
   with no UI to see or undo that after rebuild (verified in
   audit-checks.js). Keep/playlist persist too, but vibes/genres/picks
   don't — reload loses the profile, keeps the playlist.
9. **Search re-renders on every keystroke** and refocuses the input;
   query persists across tabs/screens, so Playlists can look mysteriously
   filtered. Playlist search matches any track inside, so "interpol"
   shows 14 of 202 playlists with no reason given. Liked Songs also
   appears inside the Playlists tab (duplicate), and the empty "DJ"
   playlist (0 songs) is a tappable dead end.
10. **No state semantics**: 0 `aria-pressed`/`aria-selected`, 1
    `aria-label` in the whole UI. Chips/tabs/rows toggle visually only.
    No `:active` press feedback anywhere; only search has a focus style.
11. **Tray nested scroll** (`max-height:340px; overflow-y:auto`) inside
    page scroll; tray appears on Home/Results but not mid-flow; first
    Keep inserts it above all cards, pushing them down.
12. **Leftovers**: "Song Finder" h1 + screen h2 + footer note on every
    screen; empty vibes/genres allowed silently with no count shown;
    Home "Continue" loops back to Vibes if vibes intentionally empty;
    YouTube button opens search results, not the song.

## What is actually solid (keep)

- Recommendation logic, exclusion, distinctness, library-only set,
  skip→back exact restore (multi-skip reverse order), build-playlist
  dedupe/idempotence: all test-verified.
- Safe-area: wrap bottom padding, sticky build offset, undo bar top
  offset all use `env(safe-area-inset-*)`. English UI. Counts real
  (2,163 / 202 / 5,391).

## Preview

`preview.html` (this folder): Home / Vibes (28) / Genre (41) / Songs /
Results+tray, phone-sized, self-contained, one button system —
primary 56px always in a sticky bottom bar above safe-area; Back 48px
top-left to previous step; chips 48px with count; rows 64px with fixed
circle; cards Spotify/YouTube then Keep·Skip·Another·Back in fixed
equal slots (Back disabled, never vanished); danger pink-outlined with
exact-scope confirm sheet. Not shipped; app untouched.

## Resolution — v2.0 (2026-12-29)

Andrew said "Do everything". The preview design shipped and went further:
one-screen vibes+genres profile, Tonight shelf (9 album-art cards,
shuffle, picked bar), Search/Liked/Playlists/Artists tabs, playlist +
artist seeds, Listen mode with embedded Spotify player, summary with
skipped undo/reset, saved tonight profiles, exact-scope confirm sheets
for Clear / Delete profile / Build another / Reset skipped, one button
system with fixed bottom primary bar and fixed Keep·Skip·Another·Back
slots, in-place updates, aria states. New-song catalog grew 64 -> 589
(all 41 genres covered). Album art via Spotify oEmbed, lazy + cached,
fixed-aspect initials placeholder. Verified: node test.js (1,247
checks) + jsdom DOM walk (65 checks incl. destructive Cancel paths).
No headless browser on the VM — phone-viewport render still Andrew's
final check.
