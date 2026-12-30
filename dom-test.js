'use strict';
/* DOM smoke walk (jsdom). Run: NODE_PATH=/tmp/domtest/node_modules node dom-test.js
   Skips cleanly when jsdom isn't installed. */
let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch (e) { console.log('jsdom not installed — DOM walk skipped'); process.exit(0); }
const fs = require('fs');
const dir = __dirname;
const html = fs.readFileSync(dir + '/index.html', 'utf8')
  .replace('<link rel="manifest" href="manifest.webmanifest">', '')
  .replace(/<link rel="stylesheet" href="styles\.css[^"]*">/, '')
  .replace(/<script src="data\.js[^"]*"><\/script>/,
    () => '<script>' + fs.readFileSync(dir + '/data.js', 'utf8') + '</script>')
  .replace(/<script src="app\.js[^"]*"><\/script>/,
    () => '<script>window.__fetchCalls=[];window.fetch=u=>{' +
      'window.__fetchCalls.push(String(u));return new Promise(()=>{});};</script>' +
      '<script>' + fs.readFileSync(dir + '/app.js', 'utf8') + '</script>');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.test/',
  pretendToBeVisual: true });
const { window } = dom;
const { document } = window;
window.scrollTo = () => {};
let checks = 0, failures = 0;
const ok = (c, m) => { checks++; if (!c) { failures++; console.log('FAIL:', m); } };
const text = () => document.body.textContent;
const click = sel => {
  const el = document.querySelector(sel);
  if (!el) { ok(false, 'missing ' + sel); return null; }
  el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  return el;
};


// Phone sizing scale (v3.0.2, guitar-app density): no sub-48 targets in CSS,
// shrinkable grid tracks so 360px cannot overflow.
const css = fs.readFileSync(dir + '/styles.css', 'utf8');
ok(!/min-height:(3\d|4[0-7])px/.test(css), 'no min-height below 48px in styles.css');
ok(css.includes('repeat(3,minmax(0,1fr))'), 'card grid tracks can shrink (minmax 0)');
ok(css.includes('max-width:520px'), 'phone column max-width 520 like guitar app');
ok(css.includes('env(safe-area-inset-bottom)'), 'safe-area bottom padding present');
// Journey panels Setup/Reference/Recommendations: page is the
// scroll container (.wrap must not create its own via
// overflow-x:hidden); JS magnetic settle owns panel motion.
ok(!/\.wrap\{[^}]*overflow-x:hidden/.test(css),
  'snap: .wrap does not become a phantom scroll container');
ok(!css.includes('scroll-snap-type:y mandatory') &&
   css.includes('html.snapJourney{overscroll-behavior-y:none}'),
  'panels: no CSS snap on journey (JS magnetic settle is sole owner)');
ok(!css.includes('scroll-snap-stop:always'),
  'panels: no snap-stop fighting the settle (bounce root cause)');
ok(css.includes('min-height:calc(100svh - 77px - env(safe-area-inset-bottom))') &&
   !/scroll-padding-bottom\s*:/.test(css),
  'snap: layers fit viewport above bottom nav, stable svh height');
ok(css.includes('body.panelPulling #journeyBody{will-change:transform}') &&
   css.includes('body.panelPulling button:active{transform:none}'),
  'pull: transform-only, nothing shrinks under the finger');
ok(css.includes('.gridFit{flex:1;min-height:0;grid-template-rows:repeat(3,minmax(0,1fr))'),
  'snap: 3x3 grid fills its layer exactly');

ok(document.querySelectorAll('.tabs button').length === 5 &&
   text().includes('Deal more from my library'),
  'default view: Build a playlist journey (Song tab)');
ok(document.querySelectorAll('.mainNav button').length === 3 &&
   document.querySelector('.mainNav button:nth-child(2)').dataset.main === 'build' &&
   document.querySelector('.mainNav .navPortal img') &&
   document.querySelector('.mainNav .navPortal').classList.contains('on'),
  'bottom bar: Library | portal (Build a playlist, active) | Navigation');
click('.mainNav [data-main="library"]');
ok(text().includes('Active Listening'), 'library via bottom bar');
ok(text().includes('Liked songs · 2163'), 'system line liked count');
ok(text().includes('Playlists'), 'playlists first in Library');
// v3.1.2: Library must not burst oEmbed (was 201 concurrent on load)
ok(window.__fetchCalls.length <= 2,
  'art queue cap: <=2 oEmbed started on load, got ' + window.__fetchCalls.length);
ok(new Set(window.__fetchCalls).size === window.__fetchCalls.length,
  'art queue dedupes in-flight keys');
// playlist detail
click('[data-act="openPlaylist"]');
ok(text().includes('Rename in app'), 'playlist detail rename');
click('[data-act="back"]');
// navigation doors + parked
click('.mainNav [data-main="navigation"]');
ok(text().includes('Build a playlist') && text().includes('Discover song'), 'doors present');
ok(text().includes('parked'), 'parked doors labeled');
click('[data-act="door"][data-id="label"]');
ok(text().includes('Parked'), 'label interior parked, not invented');
click('[data-act="back"]');
click('[data-act="door"][data-id="genreCompass"]');
ok(text().includes('Genre compass'), 'genre compass view');
click('[data-act="back"]');
// journey
click('[data-act="door"][data-id="build"]');
ok(document.querySelectorAll('.tabs button').length === 5, 'five journey tabs');
ok(text().includes('Deal more from my library'), 'song tab deal button');
ok(text().includes('Recommendations') && text().includes('Full journey') &&
   text().includes('This tab only'), 'two-layer recommendations');
ok(text().includes('Deal more recommendations'), 'separate rec deal button');
const shelfBefore = [...document.querySelectorAll('.grid .cardTitle')].map(e => e.textContent);
click('[data-act="dealShelf"]');
const shelfAfter = [...document.querySelectorAll('.grid .cardTitle')].map(e => e.textContent);
ok(shelfBefore.join() !== shelfAfter.join(), 'deal more changes shelf');
// bottom half (v3.1.3): genuinely NEW only — not liked, not in any
// playlist — by ID against the full library, labeled New for you.
eval(fs.readFileSync(dir + '/data.js', 'utf8').replace('const DATA=', 'global.DATA='));
const libraryIds = new Set(DATA.playlists.flatMap(p => p.trackIds));
const assertRecsNew = label => {
  const cards = [...document.querySelectorAll('#recSection .card')];
  const metas = cards.map(e => e.querySelector('.cardMeta').textContent);
  ok(cards.length > 0 && cards.every(e => !libraryIds.has(e.dataset.id)),
    label + ': rec ids not in library: ' +
    cards.map(e => e.dataset.id).join(','));
  ok(metas.every(m => m.startsWith('New for you · ')),
    label + ': every rec card New for you + why: ' + metas.join(' | '));
  ok(!document.querySelector('#recSection').textContent
      .includes('In your playlists'),
    label + ': no playlist-only label in rec grid');
};
ok(text().includes('New for you — not in your liked songs or any of your playlists'),
  'rec subhead states genuinely-new fence');
assertRecsNew('song tab');
for (let i = 0; i < 3; i++) {
  click('[data-act="dealRecs"]');
  assertRecsNew('deal more recommendations #' + (i + 1));
}
ok(document.documentElement.classList.contains('snapJourney'),
  'snap: html carries snapJourney in normal Song tab');
ok(document.querySelector('.snapLayer0 .tabs') &&
   document.querySelector('.snapLayer0 .journeyHead') &&
   document.querySelector('.snapLayer0 #songSearch') &&
   document.querySelector('.snapLayer1 .seg.wide') &&
   document.querySelector('.snapLayer1 .gridFit .card') &&
   document.querySelector('#journeyBody > .snapRecs'),
  'panels: Setup=head+tabs+search, Reference=layers+9 cards, Recommendations below');
ok(document.querySelectorAll('.snapLayer1 .gridFit .card').length === 9,
  'Reference: 9 cards dealt');
ok(!document.querySelector('[data-act="toggleClean"]') &&
   document.querySelector('[data-act="portalTop"]'),
  'portal opens Setup');
// exact tap cycle: tap = Like, tap liked = buttons, tap w/ buttons = undo
ok(!document.querySelector('.card [data-act="playSelected"]'),
  'no play button inside unselected cards');
ok(!document.querySelector('.cardWrap.sel'), 'nothing highlighted before tap');
const firstCardTitle = document.querySelector('.grid .cardTitle').textContent;
click('.grid .card');
ok(text().includes('Liked — reference song'), 'tap unliked card Likes immediately');
ok(text().includes('Reference: 1'), 'reference count updates on tap-like');
ok(!document.querySelector('.cardWrap.sel'),
  'tap-like: no buttons yet, card normal but liked');
ok(!document.querySelector('.playerWrap') || document.querySelector('.playerWrap').hidden,
  'tap-like does not open modal player');
click('.grid .card');
ok(document.querySelector('.cardWrap.sel .card.highlighted'),
  'tap already-liked card shows buttons (highlighted, same size)');
ok(document.querySelector('.cardWrap.sel [data-act="cardLike"]') &&
   document.querySelector('.cardWrap.sel [data-act="cardKick"]') &&
   document.querySelector('.cardWrap.sel [data-act="cardLater"]'),
  'Like/Kick/Later appear around liked card');
ok(document.querySelector('.cardWrap.sel [data-act="playSelected"]'),
  'Play button below liked card');
ok(document.querySelector('.cardWrap.sel .cardTitle').textContent === firstCardTitle,
  'buttons on the same card that was liked');
// tap card while buttons visible = undo Like
click('.grid .cardWrap.sel .card');
ok(text().includes('Reference removed'), 'tap with buttons visible undoes Like');
ok(text().includes('Reference: 0'), 'reference count back to 0 after undo');
ok(!document.querySelector('.cardWrap.sel'), 'undo: buttons hide, card normal');
// re-like, buttons, Like button also unlikes
click('.grid .card');
click('.grid .card');
click('[data-act="cardLike"]');
ok(text().includes('Reference: 0') && !document.querySelector('.cardWrap.sel'),
  'Like button in buttons unlikes, card normal');
// like again -> buttons -> Play opens modal (IFrame API controller)
click('.grid .card');
click('.grid .card');
click('[data-act="playSelected"]');
ok(!document.querySelector('.cardWrap.sel'), 'Play: card normal behind modal');
ok(document.querySelector('script[src*="embed/iframe-api"]'),
  'Play lazily loads Spotify IFrame API script');
ok(text().includes('Loading Spotify player'), 'player loading state before API ready');
// mock the IFrame API: controller replaces placeholder with an iframe
window.__embedCalls = [];
const mockApi = { createController: (el, opts, cb) => {
  window.__embedCalls.push('create:' + opts.uri);
  const frame = document.createElement('iframe');
  frame.src = 'https://open.spotify.com/embed/track/' + opts.uri.split(':').pop();
  el.replaceWith(frame);
  const listeners = {};
  const controller = {
    addListener: (ev, fn) => { listeners[ev] = fn; },
    loadEntity: uri => window.__embedCalls.push('loadEntity:' + uri),
    loadUri: uri => window.__embedCalls.push('loadUri:' + uri),
    play: () => window.__embedCalls.push('play'),
    pause: () => window.__embedCalls.push('pause'),
    destroy: () => { window.__embedCalls.push('destroy'); frame.remove(); },
  };
  window.__mockListeners = listeners;
  cb(controller);
  if (listeners.ready) listeners.ready();
} };
window.onSpotifyIframeApiReady(mockApi);
ok(document.querySelector('.playerSheet iframe'), 'controller iframe in player sheet');
ok(window.__embedCalls.some(c => c.startsWith('create:spotify:track:')),
  'controller created with track URI');
ok(window.__embedCalls.includes('play'), 'Play tap calls controller.play()');
ok(document.querySelectorAll('.playerActions .playerAct').length === 3,
  'exactly 3 actions above player: Like/Kick/Later');
ok(text().includes('Like ✓ · reference'), 'like means reference in journey context');
// next/prev autoplay via loadEntity + play
const titleBefore = document.querySelector('.playerTitles h3').textContent;
const callsBeforeNext = window.__embedCalls.length;
click('[data-act="playerNext"]');
ok(document.querySelector('.playerTitles h3').textContent !== titleBefore,
  'next moves within list');
ok(window.__embedCalls.slice(callsBeforeNext).some(c => c.startsWith('loadEntity:spotify:track:')) &&
   window.__embedCalls.slice(callsBeforeNext).includes('play'),
  'Next: loadEntity + play() (autoplay)');
const realNow = window.Date.now;
window.Date.now = () => realNow() + 1000;
const callsBeforePrev = window.__embedCalls.length;
click('[data-act="playerPrev"]');
window.Date.now = realNow;
ok(document.querySelector('.playerTitles h3').textContent === titleBefore,
  'prev moves back');
ok(window.__embedCalls.slice(callsBeforePrev).some(c => c.startsWith('loadEntity:spotify:track:')) &&
   window.__embedCalls.slice(callsBeforePrev).includes('play'),
  'Previous: loadEntity + play() (autoplay)');
const frameEl = document.querySelector('.playerSheet iframe');
click('[data-act="playerKick"]');
ok(document.querySelector('.playerSheet iframe') === frameEl,
  'single controller iframe: panel re-render does not reload embed');
click('[data-act="playerKick"]');
click('[data-act="closePlayer"]');
ok(document.querySelector('.playerWrap').hidden, 'player closes back to list');
ok(window.__embedCalls.includes('pause') && window.__embedCalls.includes('destroy'),
  'closing modal stops song: pause + destroy controller');
ok(!document.querySelector('.playerSheet iframe'),
  'closing modal removes embed iframe (src gone, song cannot continue)');
// kick from card: like first, tap again for buttons, then Kick
[...document.querySelectorAll('.grid .card')]
  .find(e => !e.textContent.includes('reference'))
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
[...document.querySelectorAll('.grid .card')]
  .find(e => e.textContent.includes('reference') &&
    !document.querySelector('.cardWrap.sel'))
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
click('[data-act="cardKick"]');
ok(text().includes('Different vibe') && text().includes('Hate it'), 'kick choices: different vibe or hate it');
click('[data-act="kickDifferent"]');
ok(document.querySelector('[data-act="kickToward"]'), 'different-vibe word choices');
click('[data-act="kickToward"]');
ok(document.body.textContent.includes('floating toward'), 'kick routes toward chosen vibe');
// later from card: like, buttons, Later
click('.grid .card');
if (!document.querySelector('.cardWrap.sel')) click('.grid .card');
click('[data-act="cardLater"]');
ok(text().includes('Listen later') && text().includes('Specific playlist'), 'later choices');
click('[data-act="laterListen"]');
ok(text().includes('Saved — listen later'), 'later saves to listen later');
ok(!document.querySelector('.cardWrap.sel'), 'Later action: card back to normal');
click('.grid .card');
if (!document.querySelector('.cardWrap.sel')) click('.grid .card');
click('[data-act="cardLater"]');
click('[data-act="laterPlaylist"]');
ok(document.querySelector('[data-act="laterAddSpotify"]'), 'specific playlist choices listed');
click('[data-act="laterAddSpotify"]');
ok(text().includes('in app only'), 'spotify playlist add labeled local-only');
ok(!document.querySelector('.cardWrap.sel'), 'playlist add: card back to normal');
// tap elsewhere dismisses buttons, stays liked
click('.grid .card');
if (!document.querySelector('.cardWrap.sel')) click('.grid .card');
ok(document.querySelector('.cardWrap.sel'), 'buttons visible on liked card');
document.querySelector('.recHead h3').dispatchEvent(
  new window.MouseEvent('click', { bubbles: true }));
ok(!document.querySelector('.cardWrap.sel'), 'tap elsewhere dismisses buttons');
// recommendation tap (v3.1.5): never auto-likes, tap always opens
// buttons, tap again dismisses without liking; Like button likes.
const refBeforeRec = text().match(/Reference: (\d+)/)[1];
click('#recSection .card');
ok(document.querySelector('#recSection .cardWrap.sel [data-act="cardLike"]') &&
   document.querySelector('#recSection .cardWrap.sel [data-act="cardKick"]') &&
   document.querySelector('#recSection .cardWrap.sel [data-act="cardLater"]') &&
   document.querySelector('#recSection .cardWrap.sel [data-act="playSelected"]'),
  'rec tap opens Like/Kick/Later/Play buttons immediately');
ok(text().match(/Reference: (\d+)/)[1] === refBeforeRec &&
   !text().includes('Liked — reference song · tap again'),
  'rec tap does not auto-like');
click('#recSection .cardWrap.sel .card');
ok(!document.querySelector('#recSection .cardWrap.sel'),
  'rec tap again dismisses buttons');
ok(text().match(/Reference: (\d+)/)[1] === refBeforeRec,
  'rec dismiss does not like or unlike');
click('#recSection .card');
click('#recSection .cardWrap.sel [data-act="cardLike"]');
ok(Number(text().match(/Reference: (\d+)/)[1]) === Number(refBeforeRec) + 1,
  'rec Like button likes (reference +1)');
ok(!document.querySelector('#recSection .cardWrap.sel'),
  'rec Like action: card back to normal');
assertRecsNew('after rec like');
// three snap layers: nothing hidden, portal returns to top
ok(document.querySelector('.tabs') && document.getElementById('songSearch') &&
   document.querySelector('[data-act="closeJourney"]') &&
   document.querySelector('[data-act="openEnd"]'),
  'layer 0 reveals back, tabs, search, playlist');
ok(text().includes('Filtered') && text().includes('Liked, all') &&
   text().includes('Playlists') && text().includes('Library'),
  'layer 1 keeps library layers pill');
ok(document.querySelector('.snapLayer1 .grid .card'),
  'layer 1 keeps song cards');
ok(text().includes('Deal more from my library'),
  'layer 1 keeps deal more');
ok(text().includes('Deal more recommendations'), 'layer 2 keeps rec deal button');
assertRecsNew('snap layers');
ok(!document.documentElement.classList.contains('snapClean') &&
   !document.body.classList.contains('cleanMode'),
  'snap: no clean mode anymore');
click('[data-act="portalTop"]');
ok(document.querySelector('.tabs') && document.getElementById('songSearch'),
  'portal tap hides nothing');
// vibes tab: tap YES
click('[data-act="tab"][data-id="vibes"]');
ok(text().includes('Tap for YES'), 'vibes mechanic stated');
assertRecsNew('vibes tab');
const dark = document.querySelector('[data-hold="vibe"][data-word="Dark"]');
dark.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(document.querySelector('[data-hold="vibe"][data-word="Dark"]').classList.contains('yes'),
  'tap fills YES chip');
// v3.1.7: multiple moods — parents, flavors, other dimensions all stick
// (flavor defs used to throw mid-redeal and poison later taps).
const recsBeforeMoods = [...document.querySelectorAll('#recSection .card')]
  .map(e => e.dataset.id).join(',');
for (const w of ['Bright', 'spooky', 'melancholy', 'Calm', 'Warm']) {
  const el = document.querySelector('[data-hold="vibe"][data-word="' + w + '"]');
  el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
}
const yesWords = [...document.querySelectorAll('[data-hold="vibe"].yes')]
  .map(e => e.dataset.word);
ok(['Dark', 'Bright', 'spooky', 'melancholy', 'Calm', 'Warm']
    .every(w => yesWords.includes(w)),
  'multiple mood YES persist: ' + yesWords.join(','));
assertRecsNew('vibes multiple moods');
ok([...document.querySelectorAll('#recSection .card')]
    .map(e => e.dataset.id).join(',') !== recsBeforeMoods,
  'recommendations react to stated moods');
// genre tab: close neighbors around tap
click('[data-act="tab"][data-id="genre"]');
const alt = document.querySelector('[data-hold="genre"][data-word="Alternative rock"]');
alt.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(text().includes('close to Alternative rock'), 'close neighbors appear around tap');
for (const g of ['Dream pop', 'Jazz']) {
  const el = document.querySelector('[data-hold="genre"][data-word="' + g + '"]');
  if (el) el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
}
const yesGenres = [...document.querySelectorAll('[data-hold="genre"].yes')]
  .map(e => e.dataset.word);
ok(['Alternative rock', 'Dream pop', 'Jazz'].every(g => yesGenres.includes(g)),
  'multiple genre YES persist: ' + yesGenres.join(','));
ok(text().includes('Country') && text().includes('Era'), 'country + era filters');
assertRecsNew('genre tab');
// name tab
click('[data-act="tab"][data-id="name"]');
ok(document.getElementById('journeyName'), 'name field');
assertRecsNew('name tab');
ok(text().includes('Your naming style'), 'naming style suggestions');
// image tab
click('[data-act="tab"][data-id="image"]');
ok(text().includes('Feed an image'), 'image feed');
ok(document.getElementById('feedImage'), 'file input present');
assertRecsNew('image tab');
// layer toggle
click('[data-act="layer"][data-id="tab"]');
ok(document.querySelector('[data-act="layer"][data-id="tab"]').classList.contains('on'),
  'this-tab-only layer selectable');
assertRecsNew('this-tab-only layer');
// end: reference collapsed default, new before library, tap toggles final
click('[data-act="openEnd"]');
ok(text().includes('Reference Songs'), 'end reference list');
ok(text().includes('New for you') && text().includes('More from your library'),
  'end suggestion lists');
const endOrder = [...document.querySelectorAll('.endHeader')].map(e => e.textContent);
ok(endOrder[0].includes('Reference') && endOrder[1].includes('New for you') &&
   endOrder[2].includes('More from your library'),
  'end order: reference, new, library — ' + endOrder.join(' | '));
ok(!document.querySelector('[data-end-list="reference"]'),
  'reference collapsed by default');
ok(document.querySelector('[data-end-list="new"] .endItem') &&
   document.querySelector('[data-end-list="library"] .endItem'),
  'new + library lists open with items');
ok(document.querySelectorAll('[data-end-list="new"] .endItem').length >= 5,
  'new list has scrollable suggestions');
ok(text().includes('final playlist'), 'final count visible');
// fixed play + refresh ON suggestion items
ok(document.querySelector('[data-end-list="new"] .endItem [data-act="playSelected"]'),
  'fixed Play button on suggestion item');
ok(document.querySelector('[data-end-list="new"] .endItem [data-act="refreshEndOne"]'),
  'fixed Refresh button on suggestion item');
ok(document.querySelector('[data-act="refreshEnd"][data-id="new"]'),
  'refresh list button stays');
// tap item adds to final, untap removes
const finalBefore = document.body.textContent.match(/(\d+) songs in the final playlist/)[1];
click('[data-end-list="new"] .endMain');
ok(document.querySelector('[data-end-list="new"] .endItem.inFinal'),
  'tap suggestion adds to final (visual state)');
ok(text().includes('in final playlist ✓'), 'in-final label shown');
click('[data-end-list="new"] .endItem.inFinal .endMain');
ok(!document.querySelector('[data-end-list="new"] .endItem.inFinal'),
  'untap removes from final');
// refresh one replaces that item
const firstNew = document.querySelector('[data-end-list="new"] .trowTitle').textContent;
click('[data-end-list="new"] [data-act="refreshEndOne"]');
ok(document.querySelector('[data-end-list="new"] .trowTitle').textContent !== firstNew,
  'refresh replaces the suggestion');
// header collapses/expands; reference expands on tap
click('[data-act="endHeader"][data-id="new"]');
ok(!document.querySelector('[data-end-list="new"]'), 'header button hides list');
click('[data-act="endHeader"][data-id="new"]');
ok(document.querySelector('[data-end-list="new"]'), 'header button shows list again');
click('[data-act="endHeader"][data-id="reference"]');
ok(document.querySelector('[data-end-list="reference"] .endItem'),
  'reference expands from header');
// play fixed button opens modal, like in-playlist there
click('[data-end-list="new"] [data-act="playSelected"]');
ok(document.querySelector('.playerSheet iframe'), 'fixed Play opens modal player (controller recreated)');
ok(text().includes('Like · in playlist') || text().includes('Like ✓ · in playlist'),
  'like means in-playlist at journey end');
click('[data-act="playerLike"]');
ok(text().includes('Liked — in final playlist'), 'end like keeps into final');
click('[data-act="closePlayer"]');
click('[data-act="backToJourney"]');
ok(document.querySelector('.tabs'), 'back to journey, still open');
// v3.1.2 Song tab Playlists: tap playlist opens tracklist in journey
click('[data-act="tab"][data-id="song"]');
click('[data-act="songLayer"][data-id="playlists"]');
ok(document.querySelector('[data-act="openSongPlaylist"]'),
  'song playlists layer lists playlists');
const refCountBefore = Number((text().match(/Reference: (\d+)/) || [0, 0])[1]);
click('[data-act="openSongPlaylist"]');
ok(text().includes('pick reference songs') && text().includes('Tracklist'),
  'playlist opens tracklist inside journey');
ok(document.getElementById('songPlaylistSearch'), 'search within playlist');
ok(document.querySelector('[data-act="dealSongPlaylist"]'),
  'deal from this playlist (mirrors filtered)');
click('[data-act="dealSongPlaylist"]');
ok(document.querySelectorAll('.grid .card').length >= 1, 'dealt cards from playlist');
const freshRow = [...document.querySelectorAll('.trow')]
  .find(e => !e.textContent.includes('reference'));
freshRow.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
const refCountAfter = Number((text().match(/Reference: (\d+)/) || [0, 0])[1]);
ok(refCountAfter === refCountBefore + 1,
  'tap row in playlist tracklist Likes as reference (' + refCountBefore + '->' + refCountAfter + ')');
ok(!document.querySelector('.rowWrap.sel'), 'tap-like row: no buttons yet');
[...document.querySelectorAll('.trow')]
  .find(e => e.textContent.includes('reference'))
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(document.querySelector('.rowWrap.sel [data-act="cardLike"]'),
  'tap liked row shows Like/Kick/Later buttons');
click('.rowWrap.sel .trow');
ok(Number((text().match(/Reference: (\d+)/) || [0, 0])[1]) === refCountBefore,
  'tap row with buttons visible undoes Like');
[...document.querySelectorAll('.trow')]
  .find(e => !e.textContent.includes('reference'))
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
// player fallback on embed error: Like/Kick/Later still work
[...document.querySelectorAll('.trow')]
  .find(e => e.textContent.includes('reference'))
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
click('.rowWrap.sel [data-act="playSelected"]');
const frame2 = document.querySelector('.playerSheet iframe');
ok(!!frame2, 'play from playlist tracklist opens player');
frame2.dispatchEvent(new window.Event('error'));
ok(document.querySelector('.playerFallback') &&
   text().includes('rate-limiting previews'),
  'embed error shows honest 429 fallback');
ok(document.querySelector('[data-act="playerRetryEmbed"]') &&
   text().includes('Open in Spotify'), 'fallback: retry + open in Spotify');
ok(document.querySelectorAll('.playerActions .playerAct').length === 3,
  'fallback keeps Like/Kick/Later working');
click('[data-act="closePlayer"]');
click('[data-act="closeSongPlaylist"]');
ok(document.querySelector('[data-act="openSongPlaylist"]') &&
   !document.getElementById('songPlaylistSearch'),
  'back returns to playlist list');
// floating / listen later (saved via player above)
click('[data-act="closeJourney"]');
click('[data-act="door"][data-id="floating"]');
ok(text().includes('Floating toward you'), 'floating view');

// v3.1.6: End journey confirm/cancel/clear; saved things persist.
click('.mainNav [data-main="build"]');
click('[data-act="songLayer"][data-id="filtered"]');
ok(!!document.querySelector('[data-act="endJourney"]'),
  'end journey button in layer 0');
const refBefore = (text().match(/Reference: (\d+)/) || [])[1];
click('.snapLayer1 .gridFit .card');
ok(/Reference: [1-9]/.test(text()), 'tap likes: reference picked');
click('[data-act="endJourney"]');
ok(text().includes('End this journey?') &&
   text().includes('Saved playlists, listen-later and fed art stay saved'),
  'end journey confirm names exact scope');
click('.sheet button[data-act="confirmCancel"]');
ok(/Reference: [1-9]/.test(text()), 'cancel keeps the journey');
click('[data-act="endJourney"]');
click('.sheet button[data-act="confirmYes"]');
ok(text().includes('Reference: 0'), 'confirm ends: fresh journey, reference cleared');
ok(text().includes('Deal more from my library'), 'fresh journey lands on Song tab');
setTimeout(() => {
  const st = JSON.parse(window.localStorage.getItem('activeListening3') || '{}');
  ok(!('journey' in st), 'journey never persisted to localStorage');
  ok((st.listenLater || []).length >= 1, 'listen-later still saved after end journey');
}, 250);
// v3.1.6: reopen = fresh journey even with a stale stored journey;
// saved playlists/listen-later survive the reopen.
{
  const seed = { journey: { name: 'Old Journey', vibes: { Dark: 'yes' },
      genres: {}, referenceIds: ['x1', 'x2'], finalIds: ['x1'], country: '',
      era: '', imageId: '', imageLabels: [], kicked: {}, seenShelf: [],
      seenRec: [], startedAt: 1 },
    savedPlaylists: [{ id: 's1', name: 'Kept Playlist', finalIds: [],
      referenceIds: [], vibes: {}, genres: {}, savedAt: 1 }],
    listenLater: ['later1'], fedArt: [], folders: [], collections: [] };
  const dom2 = new JSDOM(html, { runScripts: 'dangerously',
    url: 'https://example.test/', pretendToBeVisual: true,
    beforeParse(w) {
      w.localStorage.setItem('activeListening3', JSON.stringify(seed));
      w.scrollTo = () => {};
    } });
  const t2 = dom2.window.document.body.textContent;
  ok(t2.includes('Reference: 0') && !t2.includes('Old Journey'),
    'reopen: stale journey ignored, fresh journey');
  dom2.window.document.querySelector('.mainNav [data-main="library"]')
    .dispatchEvent(new dom2.window.MouseEvent('click', { bubbles: true }));
  ok(dom2.window.document.body.textContent.includes('Kept Playlist'),
    'reopen: saved playlist persists');
  ok(dom2.window.__magnetic &&
     dom2.window.__magnetic.panelSwitchThreshold(1, 0, 844) >
     dom2.window.__magnetic.panelSwitchThreshold(1, 2, 844),
    'magnetic surface: Setup pull harder than Recommendations pull');
  ok(dom2.window.__magnetic.transform() === 0 &&
     dom2.window.__magnetic.pulling() === false &&
     dom2.window.__magnetic.panelReleaseTarget(1, 280 * 0.72, 0, 844, false) === 0,
    'magnetic surface: transform pull state + release decision');
}
// v3.1.8: touch tap with drift registers once (touchend dispatch,
// synthetic click eaten by one-shot token, no double toggle).
{
  click('.mainNav [data-main="build"]');
  click('[data-act="tab"][data-id="vibes"]');
  const chip = document.querySelector('[data-hold="vibe"][data-word="Dark"]');
  const tev = (type, x, y) => {
    const e = new window.Event(type, { bubbles: true });
    e.touches = type === 'touchend' ? [] : [{ clientX: x, clientY: y }];
    e.changedTouches = [{ clientX: x, clientY: y }];
    return e;
  };
  chip.dispatchEvent(tev('touchstart', 100, 100));
  chip.dispatchEvent(tev('touchmove', 104, 118));
  chip.dispatchEvent(tev('touchend', 104, 120));
  const dark1 = document.querySelector('[data-hold="vibe"][data-word="Dark"]');
  ok(dark1.classList.contains('yes'), 'touch drift tap: Dark YES on touchend');
  dark1.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  const dark2 = document.querySelector('[data-hold="vibe"][data-word="Dark"]');
  ok(dark2.classList.contains('yes'),
    'touch drift tap: synthetic click does not double-toggle');
  // A genuine next tap (new pointerdown) is never eaten by suppression.
  dark2.dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true }));
  dark2.dispatchEvent(tev('touchstart', 100, 100));
  dark2.dispatchEvent(tev('touchend', 100, 100));
  const dark3 = document.querySelector('[data-hold="vibe"][data-word="Dark"]');
  ok(!dark3.classList.contains('yes'),
    'next genuine tap after suppression window still registers');
  // Scroll-distance touch is not a tap.
  const bright = document.querySelector('[data-hold="vibe"][data-word="Bright"]');
  bright.dispatchEvent(tev('touchstart', 100, 300));
  bright.dispatchEvent(tev('touchmove', 100, 220));
  bright.dispatchEvent(tev('touchend', 100, 200));
  ok(!document.querySelector('[data-hold="vibe"][data-word="Bright"]')
      .classList.contains('yes'),
    'scroll-distance touch does not tap');
}
/* A real tap starts with pointerdown, which clears any stale
   click suppression from the pull/touch gestures above. */
document.body.dispatchEvent(new window.MouseEvent('pointerdown',
  { bubbles: true }));
click('.mainNav [data-main="library"]');
// footer version
ok(document.body.textContent.includes('Active Listening v3.2.1 · 2026-12-30'), 'v3.2.1 footer');
ok(!document.documentElement.classList.contains('snapJourney'),
  'snap: off outside the journey');

// Hold-and-drag reorder: no arrows anywhere, drag persists.
click('.mainNav [data-main="library"]');
ok(!document.body.textContent.includes('\u2191') &&
   !document.body.textContent.includes('\u2193'), 'no reorder arrows in rendered UI');
ok(!document.querySelector('[data-act="movePl"]'), 'no movePl buttons rendered');
const firstItem = document.querySelector('[data-reorder-list="playlists"] [data-reorder-item]');
ok(!!firstItem, 'playlist rows are hold-and-drag reorderable');
ok(text().includes('Hold and drag to reorder'), 'reorder hint shown');
const firstKey = firstItem.dataset.reorderItem;
const pev = (type, y) => new window.MouseEvent(type,
  { bubbles: true, clientX: 10, clientY: y });
firstItem.dispatchEvent(pev('pointerdown', 10));
setTimeout(() => {
  const store1 = JSON.parse(window.localStorage.getItem('activeListening3') || '{}');
  ok(Object.values(store1.playlistAdds || {}).some(a => a.length),
    'playlist add persisted locally');
  ok((store1.listenLater || []).length >= 1, 'listen later persisted');
  ok(firstItem.classList.contains('dragging'), 'long-press lifts the item');
  ok(document.body.classList.contains('dragLock'), 'scroll locked while dragging');
  document.dispatchEvent(pev('pointermove', 60));
  document.dispatchEvent(pev('pointerup', 60));
  setTimeout(() => {
    const store = JSON.parse(window.localStorage.getItem('activeListening3') || '{}');
    ok(Array.isArray(store.playlistOrder) &&
       store.playlistOrder[store.playlistOrder.length - 1] === firstKey,
      'drag drop persists new order to localStorage');
    const newFirst = document.querySelector(
      '[data-reorder-list="playlists"] [data-reorder-item]');
    ok(newFirst && newFirst.dataset.reorderItem !== firstKey,
      'rendered order changed after drop');
    console.log(checks + ' DOM checks, ' + failures + ' failures');
    process.exit(failures ? 1 : 0);
  }, 300);
}, 450);
