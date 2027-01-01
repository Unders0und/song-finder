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
   css.includes('html,body{overscroll-behavior:none}') &&
   css.includes('html.allowPullRefresh,body.allowPullRefresh{overscroll-behavior-y:auto}'),
  'panels: no CSS snap; pull-refresh blocked except Navigation');
ok(!css.includes('scroll-snap-stop:always'),
  'panels: no snap-stop fighting the settle (bounce root cause)');
ok(css.includes('min-height:calc(100svh - 88px - env(safe-area-inset-bottom))') &&
   !/scroll-padding-bottom\s*:/.test(css),
  'snap: layers fit viewport above bottom nav, stable svh height');
ok(css.includes('.pillBar{height:56px') &&
   css.includes('.seg.wide.unfolded{height:56px') &&
   css.includes('rgba(183,156,255,.30)') &&
   css.includes('@keyframes stripeOpen') &&
   css.includes('.tabScroll{flex:1;min-height:0;overflow-y:auto'),
  'v3.3.2: pills/stripe same height, stripe colored+animated, tab interior scrolls');
ok(css.includes('.lensBar{') && css.includes('.lensGlass.cameraLens{') &&
   css.includes('.lensGlass.filterGlass{') &&
   css.includes('repeating-conic-gradient') &&
   css.includes('.lensPill.journeyLens .lensGlass{width:60px') &&
   css.includes('.lensPill.screwedFilter .lensGlass{width:54px') &&
   css.includes('@keyframes filterScrewIn') &&
   css.includes('@keyframes filterUnscrewOut') &&
   css.includes('.lensPill.centerLens{') &&
   css.includes('@keyframes lensFocusIn') &&
   css.includes('@keyframes lensVignette') &&
   css.includes('.recLensBody.tint-vibes{--tintVignette:') &&
   css.includes('.recLensBody.tint-song{--tintVignette:') &&
   css.includes('.recLensBody.tint-genre{--tintVignette:') &&
   css.includes('.recLensBody.tint-name{--tintVignette:') &&
   css.includes('.recLensBody.tint-image{--tintVignette:') &&
   css.includes('blur(14px)') &&
   css.includes('.lensLabel{display:block;width:100%;height:20px') &&
   css.includes('grid-template-rows:68px 20px') &&
   css.includes('@keyframes filterGlassScrewIn') &&
   !css.includes('.lensLabels') && !css.includes('lensFixedLabel') &&
   css.includes('.lensPill{flex:none;width:58px;height:90px') &&
   css.includes('place-items:center;cursor:pointer') &&
   css.includes('radial-gradient(circle at 50% 50%,transparent 54%') &&
   css.includes('width:118%') && css.includes('var(--allRing') && !css.includes('.lensPill.noMaterial') && css.includes('.lensBar.restCycling') &&
   css.includes('.lensPill.sideFilter{width:58px;z-index:5') &&
   css.includes('.snapRecs.tint-vibes{--lensTint:#b79cff') &&
   css.includes('.snapRecs .newPill{border-color:var(--lensTint)') &&
   css.includes('animation:filterScrewIn .42s') &&
   css.includes('animation:filterUnscrewOut .42s') &&
   css.includes('aspect-ratio:1') && css.includes('border-radius:50%') &&
   !css.includes('radial-gradient(ellipse at 50% 42%') &&
   !css.includes('lensFlipIn') &&
   css.includes('prefers-reduced-motion'),
  'v3.3.12: Journey fixed center + concentric screw-on filters, per-lens upright labels, circular discrete vignette, focus pull (no flip)');
ok(['song','vibes','genre','name','image'].every(k =>
     css.includes('.lensPill[data-lens="' + k + '"]{--filter:')),
  'v3.3.6: filter tints amber/violet/teal/rose/blue');
ok(css.includes('.lensTrack{') && css.includes('left:50%') &&
   css.includes('.pillTab.hasContent.tab-song') && !css.includes('.addTabMenu') && css.includes('@keyframes lensBorn') &&
   css.includes('.lensPill{flex:none;width:58px') &&
   css.includes('.lensPill.journeyLens{width:72px') &&
   css.includes('.lensPill.sideFilter{') &&
   css.includes('var(--slotX,0px)') &&
   css.includes('.lensPill.sideFilter.dist3{') &&
   !css.includes('behindLens') &&
   css.includes('rgba(58,32,120,.19)') &&
   !css.includes('rgba(58,32,120,.55)'),
  'v3.3.9: revealed row + fixed-center infinite side carousel, discrete vignette');
ok(css.includes('body.journeyMode .snapLayer1 *:not(input)') &&
   css.includes('.pillTab.swipeTarget'),
  'v3.3.2: Reference claims gestures every tab; swipe target pill lights');
ok(css.includes('body.panelPulling #journeyBody{will-change:transform}') &&
   css.includes('body.panelPulling button:active{transform:none}'),
  'pull: transform-only, nothing shrinks under the finger');
ok(css.includes('.gridFit{flex:1;min-height:0;grid-template-rows:repeat(3,minmax(0,1fr))'),
  'snap: 3x3 grid fills its layer exactly');

ok(document.querySelector('.welcomeSheet') &&
   document.querySelector('[data-act="welcomeConnect"]') &&
   text().includes('Connect Spotify and the'),
  'v3.5.0 first-run welcome before snapshot library');
click('[data-act="welcomeConnect"]');
ok(document.querySelector('.syncSheet') &&
   !document.getElementById('syncClientId') &&
   !document.querySelector('.syncSheet').textContent.includes('Client ID') &&
   !document.querySelector('.syncSheet').textContent.includes('Spotify for Developers') &&
   document.querySelector('[data-act="startSync"]') &&
   document.querySelector('.syncSheet').textContent.includes('Connect Spotify & sync'),
  'v3.5.2 sync sheet: baked Client ID, no setup screen');
click('.syncSheet [data-act="syncCancel"]');
ok(!document.querySelector('.syncSheet') && !document.querySelector('.welcomeSheet'),
  'sync sheet closes');
ok(document.querySelectorAll('.pillBar .pillTab').length === 5 &&
   [...document.querySelectorAll('.pillBar .pillTab')].map(e => e.dataset.id).join() ===
     'song,vibes,genre,region,year' &&
   !document.querySelector('[data-act="addTabMenu"]') &&
   !document.querySelector('.pillBar .hasContent') &&
   document.querySelector('.pillBar .pillTab.on').dataset.id === 'song' &&
   text().includes('refresh reference'),
  'v3.9.6 default: Song/Vibes/Genre/Region/Year visible, Name/Image hidden, no +, none filled yet');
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
ok(document.documentElement.classList.contains('allowPullRefresh') &&
   document.body.classList.contains('allowPullRefresh'),
  'Navigation view allows pull-to-refresh (footer version check)');
ok(![...document.querySelectorAll('.doorLabel')].some(e =>
     ['Discover song', 'Build a playlist', 'Discover', 'Label']
       .includes(e.textContent.trim())) &&
   text().includes('Connect Spotify') && text().includes('Genre compass') && text().includes('Vibe compass') &&
   text().includes('Floating toward you'),
  'v3.3.15 Navigation cleaned: no Discover song/Build/Discover/Label');
click('[data-act="door"][data-id="genreCompass"]');
ok(text().includes('Genre compass'), 'genre compass view');
click('[data-act="back"]');
// journey via portal
click('.mainNav [data-main="build"]');
ok(!document.documentElement.classList.contains('allowPullRefresh'),
  'journey blocks pull-to-refresh');
ok(document.querySelectorAll('.pillBar .pillTab').length === 5, 'all five pills at journey start');
ok(text().includes('refresh reference'), 'song tab deal button');
ok(document.querySelector('.recHead h3').textContent.trim() === 'RECOMMENDATIONS' && !document.querySelector('.headPill') &&
   !document.querySelector('.lensBar') &&
   document.querySelector('#recSection.noLenses') &&
   document.querySelector('.recLensBody.tint-journey'),
  'v3.4.1 no material: no lens row, just recommendations (ALL)');
ok(text().includes('refresh recommendations'), 'separate rec deal button');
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
  const metas = cards.map(e => e.querySelector('.newPill') ? 'NEW' : '');
  ok(cards.length > 0 && cards.every(e => !libraryIds.has(e.dataset.id)),
    label + ': rec ids not in library: ' +
    cards.map(e => e.dataset.id).join(','));
  ok(metas.every(m => m === 'NEW') &&
     cards.every(e => e.classList.contains('recCard')),
    label + ': every rec card desaturated NEW');
  ok(!document.querySelector('#recSection').textContent
      .includes('In your playlists'),
    label + ': no playlist-only label in rec grid');
};
ok(!text().includes('not in your liked songs'),
  'descriptive rec text cleaned');
assertRecsNew('Journey lens');
for (let i = 0; i < 3; i++) {
  click('[data-act="dealRecs"]');
  assertRecsNew('deal more recommendations #' + (i + 1));
}
ok(document.documentElement.classList.contains('snapJourney'),
  'snap: html carries snapJourney in normal Song tab');
ok(!document.querySelector('.snapLayer0 .tabs') &&
   !document.querySelector('[data-act="closeJourney"]') &&
   !document.querySelector('.snapLayer0 [data-act="endJourney"]') &&
   document.querySelector('.snapLayer0 #songSearch') &&
   document.querySelector('.snapLayer1 .tabScroll .tabPanel') &&
   document.querySelector('.snapLayer1 .pillBar .songPill') &&
   !document.querySelector('.snapLayer1 .seg.wide') &&
   document.querySelector('.snapLayer1 .gridFit .card') &&
   document.querySelector('#journeyBody > .snapRecs'),
  'panels: Setup=search only (no back/end), Reference=pills+scrollable tab+9 cards, Recommendations below');
// Song pill unfolds layers stripe; picking a layer collapses.
click('.songPill');
ok(document.querySelector('.snapLayer1 .seg.wide.unfolded') &&
   document.querySelectorAll('.seg.wide.unfolded button').length === 4,
  'Song pill unfolds full layers stripe');
click('[data-act="songLayer"][data-id="liked"]');
ok(document.querySelector('.pillBar .songPill') &&
   !document.querySelector('.seg.wide.unfolded') &&
   document.querySelector('.songPill small').textContent === 'Liked, all',
  'picking layer collapses back to Song pill with layer sub-label');
click('.songPill');
click('[data-act="songLayer"][data-id="filtered"]');
ok(document.querySelector('.songPill small').textContent === 'Filtered',
  'back to Filtered, collapsed');
ok(document.querySelectorAll('.snapLayer1 .gridFit .card').length === 9,
  'Reference: 9 cards dealt');
ok(!document.querySelector('[data-act="toggleClean"]') &&
   !document.querySelector('.finalBtn') &&
   document.querySelector('.mainNav .navPortal')
     .getAttribute('aria-label') === 'Final playlist',
  'no top playlist button; portal = final inside journey');
// exact tap cycle: tap = Like, tap liked = buttons, tap w/ buttons = undo
ok(!document.querySelector('.card [data-act="playSelected"]'),
  'no play button inside unselected cards');
ok(!document.querySelector('.cardWrap.sel'), 'nothing highlighted before tap');
const firstCardTitle = document.querySelector('.grid .cardTitle').textContent;
const recIdsNow = () => [...document.querySelectorAll('#recSection .card')]
  .map(e => e.dataset.id);
const recsBeforeSeed = recIdsNow();
click('.grid .card');
const recsAfterSeed = recIdsNow();
ok(recsAfterSeed.join(',') !== recsBeforeSeed.join(',') &&
   recsAfterSeed.every(id => !recsBeforeSeed.includes(id)),
  'v3.5.3 adding a reference seed immediately redeals recommendations, no repeats');
ok(document.querySelector('.recLensBody.recLiveUpdate'),
  'v3.5.3 live redeal carries gentle pulse class');
ok(document.querySelector('.grid .card.picked'), 'tap unliked card seeds reference');
ok(document.querySelectorAll('.snapLayer1 .refCard.picked').length === 1, 'one reference seed');
ok(!document.querySelector('.lensBar') &&
   document.querySelector('#recSection.noLenses'),
  'v3.4.1 songs-only material: still no lens row');
ok(!document.querySelector('.cardWrap.sel'),
  'tap-like: no buttons yet, card normal but liked');
ok(!document.querySelector('.miniPlayer') || document.querySelector('.miniPlayer').hidden,
  'tap seed does not open mini preview');
click('.grid .card');
ok(document.querySelector('.cardWrap.sel .card.highlighted'),
  'tap already-liked card shows buttons (highlighted, same size)');
ok(document.querySelector('.cardWrap.sel [data-act="cardLike"]') &&
   document.querySelector('.cardWrap.sel [data-act="cardKick"]') &&
   !document.querySelector('.cardWrap.sel [data-act="cardLater"]'),
  'Like/Kick around reference card, NO Later');
ok(document.querySelector('.cardWrap.sel [data-act="playSelected"]'),
  'Play button below liked card');
ok(document.querySelector('.cardWrap.sel .cardTitle').textContent === firstCardTitle,
  'buttons on the same card that was liked');
// tap card while buttons visible = undo Like
const recsBeforeUnseed = recIdsNow();
click('.grid .cardWrap.sel .card');
ok(recIdsNow().join(',') !== recsBeforeUnseed.join(','),
  'v3.5.3 removing a reference seed immediately redeals recommendations');
ok(!document.querySelector('.grid .card.picked'), 'tap with buttons visible undoes seed');
ok(document.querySelectorAll('.snapLayer1 .refCard.picked').length === 0, 'seed cleared');
ok(!document.querySelector('.cardWrap.sel'), 'undo: buttons hide, card normal');
// re-like, buttons, Like button also unlikes
click('.grid .card');
click('.grid .card');
click('[data-act="cardLike"]');
ok(!document.querySelector('.grid .card.picked') &&
   !document.querySelector('.cardWrap.sel'),
  'Like button in buttons unseeds, card normal');
// seed again -> buttons -> Play opens tiny preview, screen in focus
click('.grid .card');
click('.grid .card');
click('[data-act="playSelected"]');
ok(document.querySelector('.cardWrap.sel .card.highlighted') &&
   document.querySelector('.miniPlayer') &&
   !document.querySelector('.miniPlayer').hidden &&
   !document.querySelector('.playerSheet') &&
   !document.querySelector('.sheetWrap.playerWrap'),
  'v3.9.3 Play: mini preview bar, card buttons stay, no modal');
ok(document.body.classList.contains('playerActive') &&
   !document.querySelector('.cardWrap.sel [data-act="playSelected"]') &&
   !!document.querySelector('.cardWrap.sel [data-act="cardLike"]'),
  'v3.9.4 player active: top bar hidden class, Play hidden, Like stays');
ok(document.querySelector('script[src*="embed/iframe-api"]'),
  'Play lazily loads Spotify IFrame API script');
ok(text().includes('…'), 'player loading state before API ready');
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
ok(document.querySelector('.miniPlayer iframe'), 'controller iframe in mini preview');
ok(window.__embedCalls.some(c => c.startsWith('create:spotify:track:')),
  'controller created with track URI');
ok(window.__embedCalls.includes('play'), 'Play tap calls controller.play()');
ok(!document.querySelector('.miniPlayer [data-act="playerLike"]') &&
   !document.querySelector('.miniPlayer [data-act="playerKick"]') &&
   !document.querySelector('.miniPlayer [data-act="playerLater"]'),
  'mini preview: no duplicate Like/Kick/Later, screen owns actions');
ok(document.querySelector('.cardWrap.sel [data-act="cardLike"]').textContent.includes('Like ✓'),
  'card Like means reference in journey context');
// next/prev autoplay via loadEntity + play
const titleBefore = document.querySelector('.miniPlayer').getAttribute('aria-label');
const callsBeforeNext = window.__embedCalls.length;
click('[data-act="playerNext"]');
ok(document.querySelector('.miniPlayer').getAttribute('aria-label') !== titleBefore,
  'next moves within list');
ok(window.__embedCalls.slice(callsBeforeNext).some(c => c.startsWith('loadEntity:spotify:track:')) &&
   window.__embedCalls.slice(callsBeforeNext).includes('play'),
  'Next: loadEntity + play() (autoplay)');
const realNow = window.Date.now;
window.Date.now = () => realNow() + 1000;
const callsBeforePrev = window.__embedCalls.length;
click('[data-act="playerPrev"]');
window.Date.now = realNow;
ok(document.querySelector('.miniPlayer').getAttribute('aria-label') === titleBefore,
  'prev moves back');
ok(window.__embedCalls.slice(callsBeforePrev).some(c => c.startsWith('loadEntity:spotify:track:')) &&
   window.__embedCalls.slice(callsBeforePrev).includes('play'),
  'Previous: loadEntity + play() (autoplay)');
const frameEl = document.querySelector('.miniPlayer iframe');
ok(!!frameEl, 'mini embed present before card Kick');
click('[data-act="cardKick"]');
ok(document.querySelector('.kickSheet') &&
   document.querySelector('[data-act="kickNever"]') &&
   text().indexOf('Never') < text().indexOf('Where does it belong?'),
  'card Kick opens smart kick screen while preview was playing');
click('[data-act="kickUndo"]');
ok(!document.querySelector('.kickSheet') && text().includes('Kick undone'),
  'v3.9.0 Undo kick restores and closes');
ok(document.querySelector('.miniPlayer').hidden,
  'kick stopped the mini preview');
ok(window.__embedCalls.includes('pause') && window.__embedCalls.includes('destroy'),
  'stopping preview: pause + destroy controller');
ok(!document.querySelector('.miniPlayer iframe'),
  'stopped preview removes embed iframe (song cannot continue)');
// v3.9.0 kicking: tap like, Kick button/hold opens smart screen,
// Never first, genre/vibes routing, kicking undoes like.
const kickTarget = [...document.querySelectorAll('.snapLayer1 .grid .card')]
  .find(e => !e.classList.contains('picked'));
const kickedSeedId = kickTarget.dataset.id;
kickTarget.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
document.querySelector('.snapLayer1 .grid .card[data-id="' + kickedSeedId + '"]')
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(!document.querySelector('.cardWrap.sel [data-act="cardLater"]'),
  'reference buttons have no Later');
click('[data-act="cardKick"]');
ok(document.querySelector('.kickSheet') &&
   text().includes('Kicked · like removed') &&
   document.querySelector('[data-act="kickNever"]') &&
   document.querySelector('[data-act="kickGenre"]') &&
   document.querySelector('[data-act="kickVibe"]') &&
   document.getElementById('kickSearch') &&
   !document.querySelector('[data-act="kickDifferent"]'),
  'v3.9.0 kick screen: Never first + genre/vibes routing, no old doors [' + [!!document.querySelector('.kickSheet'), text().includes('Kicked · like removed'), !!document.querySelector('[data-act="kickNever"]'), !!document.querySelector('[data-act="kickGenre"]'), !!document.querySelector('[data-act="kickVibe"]'), !!document.getElementById('kickSearch')].join(',') + '] ' + (document.querySelector('.kickLabel')||{}).textContent);
ok(!document.querySelector('.snapLayer1 .grid .card[data-id="' + kickedSeedId + '"].picked'),
  'kicking undoes like');
click('[data-act="kickRoute"]');
ok(document.body.textContent.includes('Floating ·'),
  'kick routes toward picked genre/vibes, listen later there');
// v3.9.3 recommendation tap = highlight + buttons, never like;
// explicit Add harvests; retap with buttons untaps + leaves modal.
click('#recSection .card');
ok(document.querySelector('#recSection .cardWrap.sel .card.highlighted') &&
   !document.querySelector('#recSection .cardWrap.sel .card.picked') &&
   !document.querySelector('.likeHeart'),
  'v3.9.3 rec tap highlights, does not like/harvest, no heart');
ok(document.querySelector('#recSection .cardWrap.sel [data-act="cardLike"]') &&
   document.querySelector('#recSection .cardWrap.sel [data-act="cardKick"]') &&
   document.querySelector('#recSection .cardWrap.sel [data-act="cardLater"]') &&
   document.querySelector('#recSection .cardWrap.sel [data-act="playSelected"]'),
  'rec tap opens Add/Kick/Later/Play immediately');
ok(document.querySelector('#recSection .cardWrap.sel [data-act="cardLike"]')
     .textContent.trim() === 'Add', 'unadded rec action shows Add');
click('#recSection .cardWrap.sel [data-act="cardLike"]');
ok(document.querySelector('#recSection .card.picked') &&
   !document.querySelector('.likeHeart'),
  'explicit Add harvests recommendation, still no heart');
click('#recSection .card.picked');
ok(document.querySelector('#recSection .cardWrap.sel [data-act="cardLike"]')
     .textContent.trim() === 'Added ✓', 'added rec action shows Added ✓');
click('#recSection .cardWrap.sel [data-act="cardLater"]');
ok(text().includes('Listen later') && text().includes('Specific playlist'),
  'later choices on recommendation');
click('[data-act="laterListen"]');
ok(text().includes('Later ✓'), 'later saves to listen later');
ok(!document.querySelector('.cardWrap.sel'), 'Later action: card normal');
// specific playlist via another rec: tap highlights, Later directly
click('#recSection .card:not(.picked)');
ok(document.querySelector('#recSection .cardWrap.sel'),
  'rec tap shows buttons for Later without liking');
click('#recSection .cardWrap.sel [data-act="cardLater"]');
click('[data-act="laterPlaylist"]');
ok(document.querySelector('[data-act="laterAddSpotify"]'), 'specific playlist choices');
click('[data-act="laterAddSpotify"]');
ok(text().includes('Added ·'), 'playlist add confirmed');
ok(!document.querySelector('.cardWrap.sel'), 'playlist add: card normal');
// retap with buttons visible untaps an added rec and it leaves
// the Added modal Recommendations tab; explicit Add re-adds it
click('#recSection .card.picked');
ok(document.querySelector('#recSection .cardWrap.sel'), 'buttons on added rec');
const unselectId = document.querySelector('#recSection .cardWrap.sel .card').dataset.id;
click('#recSection .cardWrap.sel .card');
ok(!document.querySelector('#recSection .cardWrap.sel') &&
   !document.querySelector('#recSection .card[data-id="' + unselectId + '"].picked'),
  'rec retap with buttons untaps from playlist');
click('#recSection [data-act="openAddedModal"]');
ok(document.querySelector('.addedTab.on').dataset.tab === 'recommendations' &&
   document.querySelector('.addedTab.on').textContent.includes('Recommendations') &&
   ![...document.querySelectorAll('.addedRow [data-act="addedRemove"]')]
     .some(b => b.dataset.id === unselectId),
  'v3.9.3 untapped rec leaves Recommendations tab');
click('.sheetWrap[data-act="closeAddedModal"]');
click('#recSection .card[data-id="' + unselectId + '"]');
ok(document.querySelector('#recSection .cardWrap.sel') &&
   !document.querySelector('#recSection .card[data-id="' + unselectId + '"].picked'),
  're-tap after untap highlights only, no harvest');
click('#recSection .cardWrap.sel [data-act="cardLike"]');
ok(document.querySelector('#recSection .card[data-id="' + unselectId + '"].picked'),
  'explicit Add re-harvests after untap');
assertRecsNew('after rec add/unselect');
// three snap layers: nothing hidden, portal returns to top
ok(document.querySelector('.pillBar') && document.getElementById('songSearch') &&
   !document.querySelector('[data-act="closeJourney"]') &&
   !document.querySelector('[data-act="openEnd"]'),
  'layer 0 reveals search only, pill bar in Reference; no back/top playlist button');
ok(text().includes('Song') && text().includes('Filtered') &&
   document.querySelectorAll('.pillBar .pillTab').length === 5,
  'layer 1 pill bar: all tabs');
ok(document.querySelector('.snapLayer1 .grid .card'),
  'layer 1 keeps song cards');
ok(text().includes('refresh reference'),
  'layer 1 keeps deal more');
ok(text().includes('refresh recommendations'), 'layer 2 keeps rec deal button');
assertRecsNew('snap layers');
ok(!document.documentElement.classList.contains('snapClean') &&
   !document.body.classList.contains('cleanMode'),
  'snap: no clean mode anymore');
ok(document.querySelector('.mainNav .navPortal .portalEnergy') &&
   !document.querySelector('.mainNav .navPortal .ringSeg'),
  'v3.3.15 portal energy flow, no segmented lines/counter');
// vibes tab always visible, tap to open, then tap YES
click('[data-act="tab"][data-id="vibes"]');
ok(document.body.dataset.journeyTab === 'vibes' &&
   !document.querySelector('.pillTab.tab-vibes.hasContent'),
  'Vibes tab opens; unfilled before content');
ok(!text().includes('Tap for YES'), 'descriptive vibes text cleaned');
ok(document.querySelector('.basedSec') &&
   document.querySelector('.basedSec').textContent.includes('Based on your picks') &&
   document.querySelector('.basedSec .vibeBubble'),
  'v3.8.0 Vibes Based on your picks on top');
assertRecsNew('vibes tab');
const dark = document.querySelector('[data-hold="vibe"][data-word="Dark"]');
dark.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(document.querySelector('[data-hold="vibe"][data-word="Dark"]').classList.contains('yes'),
  'tap fills YES chip');
ok(document.querySelector('.pillTab.tab-vibes.hasContent.on'),
  'v3.5.4 Vibes tab fills with content, white-ringed while open');
ok([...document.querySelectorAll('.lensBar.revealed .lensPill')]
    .map(e => e.dataset.id).join('/') === 'journey/song/vibes',
  'v3.4.1 lens row born with first non-song statement (ALL/Songs/Vibes)');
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
  'v3.5.3 Journey lens live: vibe statements redeal immediately');
click('[data-act="dealRecs"]');
assertRecsNew('Journey lens deal more');
const journeyLensRecs = [...document.querySelectorAll('#recSection .card')]
  .map(e => e.dataset.id).join(',');
ok(journeyLensRecs !== recsBeforeMoods,
  'Refresh redeals Journey lens with combined statements');
// Specific lens: strictly vibes, frozen across lens/reference switches.
click('[data-act="recLens"][data-id="vibes"]');
ok(document.querySelector('.recHead h3').textContent.trim() === 'RECOMMENDATIONS BASED ON',
  'Vibes lens label');
ok(document.querySelector('.lensPill.on').dataset.id === 'vibes' &&
   document.querySelector('.screwedFilter.screwIn')?.dataset.id === 'vibes' &&
   document.querySelector('.lensPill.centerLens.underFilter')?.dataset.id === 'journey' &&
   document.querySelectorAll('.sideFilter:not(.lensGhost)').length === 1 &&
   document.querySelectorAll('.lensGhost').length >= 4 &&
   [...document.querySelectorAll('.sideFilter:not(.lensGhost)')].map(e => e.dataset.id).join('/') ===
     'song',
  'Vibes filter screws onto fixed ALL center, existing Songs on side');
ok(document.querySelector('.recLensBody.tint-vibes'),
  'v3.3.9: Vibes filter applies discrete violet vignette class');
ok(document.querySelector('.screwedFilter .lensLabel').textContent.trim() === 'Vibes' &&
   [...document.querySelectorAll('.lensPill:not(.lensGhost)')].map(e => e.dataset.id).join('/') ===
     'song/journey/vibes' &&
   [...document.querySelectorAll('.lensPill:not(.lensGhost)')].every(e =>
     e.querySelector(':scope > .lensLabel')?.textContent.trim()),
  'v3.3.12: label under each lens travels with it, Vibes active label lit');
ok(document.querySelector('.allTrackLabel:not(.lensGhost)')?.textContent.trim() === 'ALL' &&
   document.querySelector('.allTrackLabel:not(.lensGhost)').style.getPropertyValue('--slotX') === '185px' &&
   [...document.querySelectorAll('.lensGhost')].every(e => e.classList.contains('dist3') || e.classList.contains('screwedFilter')),
  'v3.4.2 ALL label in widened slot, ghost copies hidden (no visible repetition)');
click('[data-act="recLens"][data-id="vibes"]');
ok(document.querySelector('.lensBar.revealed'),
  'v3.3.9: tap screwed Vibes reveals all');
click('[data-act="dealRecs"]');
ok(document.querySelector('.lensBar.revealed'),
  'v3.3.9: tap elsewhere keeps revealed tabs (no collapse)');
assertRecsNew('Vibes lens');
const vibesLensRecs = [...document.querySelectorAll('#recSection .card')]
  .map(e => e.dataset.id).join(',');
click('[data-act="recLens"][data-id="journey"]');
ok([...document.querySelectorAll('#recSection .card')]
    .map(e => e.dataset.id).join(',') === journeyLensRecs,
  'switching lenses does not redeal Journey lens');
click('[data-act="recLens"][data-id="vibes"]');
ok([...document.querySelectorAll('#recSection .card')]
    .map(e => e.dataset.id).join(',') === vibesLensRecs,
  'switching lenses does not redeal Vibes lens');
const groovy = document.querySelector('[data-hold="vibe"][data-word="groovy"]');
groovy.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok([...document.querySelectorAll('#recSection .card')]
    .map(e => e.dataset.id).join(',') !== vibesLensRecs,
  'v3.5.3 Vibes lens live: statement change redeals immediately');
click('[data-act="dealRecs"]');
assertRecsNew('Vibes lens deal more');
ok([...document.querySelectorAll('#recSection .card')]
    .map(e => e.dataset.id).join(',') !== vibesLensRecs,
  'Refresh redeals current lens again on demand');
click('[data-act="tab"][data-id="vibes"]');
ok([...document.querySelectorAll('.tabPanel .branchHead span')]
     .map(e => e.textContent).join('/') ===
     'Based on your picks/Popular in your library/Vibe groups' &&
   document.querySelector('.popularSec .vibeBubble[data-hold="vibe"]') &&
   document.querySelector('.vibeBubble.external[data-word="chill"]') &&
   document.querySelector('.vibeBubble.external[data-word="hazy"]') &&
   !document.querySelector('.popularSec [data-word="chill"]') &&
   ![...document.querySelectorAll('.vibeBubble')].some(e =>
     /\bsmall\b/.test(e.className)) &&
   css.includes('.vibeBubble.yes{background:#6d4bb0'),
  'v3.9.1 Vibes: Based + Popular + groups same-size circles, ' +
  'external chill/hazy shaded, Popular pure library: ' +
  [...document.querySelectorAll('.vibeBubble.external')]
    .map(e => e.dataset.word).join(','));
/* Proximity local: tap dreamy in Energy, chill/hazy appear beside
   it there only; tap recommended chill, expands again there. */
const energyRow = () => [...document.querySelectorAll('.genreGroup')]
  .find(g => g.querySelector('.genreGroupHead').textContent === 'ENERGY');
const moodRow = () => [...document.querySelectorAll('.genreGroup')]
  .find(g => g.querySelector('.genreGroupHead').textContent === 'MOOD');
const moodNearBefore = moodRow().querySelectorAll('.near').length;
energyRow().querySelector('[data-word="dreamy"]')
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(energyRow().querySelector('[data-word="dreamy"]').classList.contains('yes') &&
   energyRow().querySelector('[data-word="chill"].near') &&
   energyRow().querySelector('[data-word="hazy"].near') &&
   moodRow().querySelectorAll('.near').length === moodNearBefore,
  'v3.9.1 proximity: dreamy brings chill/hazy beside it in Energy only');
energyRow().querySelector('[data-word="chill"]')
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(energyRow().querySelector('[data-word="chill"]').classList.contains('yes') &&
   energyRow().querySelector('[data-word="mellow"].near') &&
   energyRow().querySelector('[data-word="liminal"].near'),
  'v3.9.1 proximity keeps expanding from recommended chill');
// genre tab: bubbles, popular sections, groups (v3.7.0)
click('[data-act="tab"][data-id="genre"]');
ok(text().includes('Based on your picks') &&
   text().includes('Popular in your library') &&
   !document.querySelector('.tabPanel').textContent.includes('Popular overall') &&
   !text().includes('Popular from your library') &&
   text().includes('Genre groups') &&
   !text().includes('No parent word') &&
   document.getElementById('genreSearch') &&
   document.querySelector('.genreSearchWrap') &&
   !document.querySelector('.genreSearchWrap').classList.contains('open') &&
   document.querySelector('.genreSearchWrap').previousElementSibling.classList.contains('pillWrap') &&
   document.querySelector('.genreSearchWrap').nextElementSibling.classList.contains('tabScroll') &&
   !document.querySelector('[data-act="toggleGenreSearch"]') &&
   !document.querySelector('.genreSearchHandle') &&
   !text().includes('⌕') &&
   ![...document.querySelectorAll('.genreBubble')].some(e =>
     /tint-|\bsmall\b/.test(e.className)) &&
   css.includes('background:#17181c') &&
   !css.includes('.genreBubble.tint-') &&
   !css.includes('.genreBubble.small') &&
   !document.querySelector('.snapLayer0').textContent.trim() &&
   !document.querySelector('.setupRow') &&
   !document.querySelector('.snapLayer0 h3') &&
   css.includes('.genreBubble{width:66px;height:66px') &&
   css.includes('.genreBubble.near{') &&
   !document.querySelector('[data-hold="country"]'),
  'v3.8.0 Genre: Based on your picks + Popular in your library merged, search hidden, neutral same-size bubbles, no country');
/* v3.7.2 scrolling: native pan-y interior, live scroller, search
   bar is a drag surface (Andrew: "It's not scrolling"). */
const appSrc372 = fs.readFileSync(dir + '/app.js', 'utf8');
ok(css.includes('touch-action:pan-y!important') &&
   appSrc372.includes("if (kind === 'touch' && targetInScroll) return;") &&
   appSrc372.includes('edgeGesture') &&
   appSrc372.includes('setGenreSearchOpen'),
  'v3.7.3 Genre scrolling: JS never intercepts interior touch, native pan-y !important, edge gestures');
ok(!document.querySelector('.genreSearchWrap').classList.contains('open') &&
   appSrc372.includes('setGenreSearchOpen(true, false)') &&
   !appSrc372.includes('toggleGenreSearch'),
  'v3.7.4 Genre search: pull-down reveal only, no magnifier handle');
const bubbleNames = [...document.querySelectorAll('.genreBubble')]
  .map(e => e.dataset.word);
ok(bubbleNames.includes('post-punk') && bubbleNames.includes('shoegaze') &&
   [...document.querySelectorAll('.genreGroupHead')]
     .map(e => e.textContent).join('/').startsWith('ROCK/PUNK/POP/HIP-HOP/METAL'),
  'v3.7.0 Genre groups one per row: ' +
  [...document.querySelectorAll('.genreGroupHead')].map(e => e.textContent).join('/'));
ok(!document.querySelector('[data-act="toggleGenreOverall"]') &&
   document.querySelector('.basedSec .genreBubble') &&
   document.querySelector('.genreBubble.external') &&
   [...document.querySelectorAll('.genreBubble.external')]
     .some(e => e.dataset.word === 'darkwave'),
  'v3.8.0 no Popular overall; Based bubbles + external darkwave shade: ' +
  [...document.querySelectorAll('.genreBubble.external')]
    .map(e => e.dataset.word).slice(0, 8).join(','));
for (const g of ['alternative rock', 'dream pop', 'jazz']) {
  const el = document.querySelector('[data-hold="genre"][data-word="' + g + '"]');
  if (el) el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
}
const yesGenres = [...document.querySelectorAll('[data-hold="genre"].yes')]
  .map(e => e.dataset.word);
ok(['alternative rock', 'dream pop', 'jazz'].every(g => yesGenres.includes(g)),
  'multiple genre YES persist: ' + yesGenres.join(','));
/* v3.7.4 proximity LOCAL to tapped region (Andrew): tapping in
   one section inserts near bubbles only there; distant groups
   untouched. Tapping a recommended bubble expands again there. */
const nearBubbles = [...document.querySelectorAll('.genreBubble.near')];
ok(nearBubbles.length >= 3 &&
   nearBubbles.every(e => e.dataset.region &&
     (e.dataset.recommended || e.classList.contains('yes') ||
      ['alternative rock', 'dream pop', 'jazz'].includes(e.dataset.nearTo))),
  'v3.7.4 proximity: near bubbles ringed beside YES in tapped region: ' +
  nearBubbles.map(e => e.dataset.word + '<-' + e.dataset.nearTo +
    '@' + e.dataset.region).join(','));
ok(nearBubbles.every(e => {
     const row = e.closest('.bubbleRow');
     return row && [...row.querySelectorAll('.genreBubble')]
       .every(b => b.dataset.region === e.dataset.region);
   }),
  'v3.7.4 proximity: every near bubble shares its row region (no distant insertion)');
/* Tap a recommended bubble: proximity keeps expanding in that region. */
const recBubble = nearBubbles.find(e =>
  e.dataset.nearTo && !e.classList.contains('yes') &&
  !e.classList.contains('no'));
const nearBefore = document.querySelectorAll('.genreBubble.near').length;
if (recBubble) recBubble.dispatchEvent(
  new window.MouseEvent('click', { bubbles: true }));
const nearAfter = [...document.querySelectorAll('.genreBubble.near')];
ok(!!recBubble && nearAfter.some(e =>
     e.dataset.nearTo === recBubble.dataset.word &&
     e.dataset.region === recBubble.dataset.region),
  'v3.7.4 proximity keeps expanding from recommended ' +
  (recBubble && recBubble.dataset.word) + ': near ' + nearBefore +
  ' -> ' + nearAfter.length + ' [' +
  nearAfter.map(e => e.dataset.word + '<-' + e.dataset.nearTo).join(',') + ']');
ok(![...document.querySelectorAll('.genreBubble')].some(e =>
     /tint-|\bsmall\b/.test(e.className)),
  'v3.7.4 proximity bubbles same size, neutral (no small/tint classes)');
const recsBeforeRegion = [...document.querySelectorAll('#recSection .card')]
  .map(e => e.dataset.id).join(',');
click('[data-act="tab"][data-id="region"]');
ok(document.getElementById('regionSearch') &&
   document.querySelector('.tabPanel').firstElementChild.id === 'regionSearch' &&
   [...document.querySelectorAll('.branchHead span')].map(e => e.textContent).join('/') ===
     'Based on your picks/Popular in your library/COUNTRY/LANGUAGE' &&
   document.querySelector('.popularSec .chip[data-hold="country"]') &&
   document.querySelector('.chip.external[data-hold="country"][data-word="Korea"]') &&
   document.querySelector('.chip.external[data-hold="language"][data-word="Korean"]') &&
   !document.querySelector('[data-hold="era"]') &&
   !document.querySelector('[data-hold="year"]') &&
   document.querySelector('.basedSec .chip'),
  'v3.9.6 Region Based + Popular, then Country/Language only, external shade');
click('[data-hold="country"][data-word="Japan"]');
click('[data-hold="country"][data-word="Brazil"]');
click('[data-hold="language"][data-word="Japanese"]');
ok(document.querySelector('[data-hold="country"][data-word="Japan"]').classList.contains('yes') &&
   document.querySelector('[data-hold="country"][data-word="Brazil"]').classList.contains('yes') &&
   document.querySelector('[data-hold="language"][data-word="Japanese"]').classList.contains('yes') &&
   document.querySelector('.pillTab.tab-region.hasContent.on') &&
   !document.querySelector('.pillTab.tab-year.hasContent'),
  'v3.9.6 Region selectable, Region tab filled, Year still plain');
click('[data-act="tab"][data-id="year"]');
ok(document.getElementById('yearSearch') &&
   document.querySelector('.tabPanel').firstElementChild.id === 'yearSearch' &&
   [...document.querySelectorAll('.branchHead span')].map(e => e.textContent)
     .join('/').startsWith('Based on your picks/Popular in your library/DECADES/SPECIFIC YEARS/2020s/2010s') &&
   document.querySelector('[data-hold="era"][data-word="80s"]') &&
   document.querySelector('[data-hold="year"][data-word="1984"]') &&
   document.querySelector('[data-hold="year"][data-word="1900"]') &&
   !document.querySelector('[data-hold="country"]'),
  'v3.9.6 Year Based + Popular, Decades + Specific Years grouped, no country');
click('[data-hold="era"][data-word="80s"]');
click('[data-hold="era"][data-word="90s"]');
click('[data-hold="year"][data-word="1984"]');
ok(document.querySelector('[data-hold="era"][data-word="80s"]').classList.contains('yes') &&
   document.querySelector('[data-hold="era"][data-word="90s"]').classList.contains('yes') &&
   document.querySelector('[data-hold="year"][data-word="1984"]').classList.contains('yes') &&
   document.querySelector('.pillTab.tab-year.hasContent.on') &&
   document.querySelector('.pillTab.tab-region.hasContent'),
  'v3.9.6 decades + specific year selectable, Year tab filled');
ok([...document.querySelectorAll('#recSection .card')]
    .map(e => e.dataset.id).join(',') !== recsBeforeRegion,
  'v3.9.6 Region/Year statements live-redeal recommendations');
ok([...document.querySelectorAll('.lensBar .lensPill:not(.lensGhost)')]
    .some(e => e.dataset.id === 'region') &&
   [...document.querySelectorAll('.lensBar .lensPill:not(.lensGhost)')]
    .some(e => e.dataset.id === 'year') &&
   ![...document.querySelectorAll('.lensBar .lensPill')]
    .some(e => ['name', 'image'].includes(e.dataset.id)),
  'v3.9.6 Region + Year lenses appear, Name/Image lenses hidden');
assertRecsNew('year reference, Journey lens landing');
ok(!document.querySelector('[data-act="tab"][data-id="name"]') &&
   !document.querySelector('[data-act="tab"][data-id="image"]') &&
   document.querySelectorAll('.pillBar .pillTab').length === 5 &&
   document.querySelector('.pillTab.tab-vibes.hasContent') &&
   document.querySelector('.pillTab.tab-genre.hasContent') &&
   document.querySelector('.pillTab.tab-region.hasContent') &&
   document.querySelector('.pillTab.tab-year.hasContent'),
  'v3.9.6 five pills, content tabs filled, Name/Image hidden');
// Landing rule + frozen per lens: reference-tab switches land on
// Journey lens; a specific lens set survives away-and-back.
click('[data-act="tab"][data-id="genre"]');
ok(document.querySelector('.recHead h3').textContent.trim() === 'RECOMMENDATIONS' && !document.querySelector('.headPill'),
  'reference tab switch lands on Journey lens');
click('[data-act="recLens"][data-id="genre"]');
const genreRecs = [...document.querySelectorAll('#recSection .card')]
  .map(e => e.dataset.id).join(',');
click('[data-act="tab"][data-id="song"]');
ok(document.querySelector('.recHead h3').textContent.trim() === 'RECOMMENDATIONS' && !document.querySelector('.headPill'),
  'leaving Recommendations resets landing lens to Journey');
click('[data-act="tab"][data-id="genre"]');
click('[data-act="recLens"][data-id="genre"]');
ok([...document.querySelectorAll('#recSection .card')]
    .map(e => e.dataset.id).join(',') === genreRecs,
  'lens switch/reference switch does not redeal Genre lens');
ok(document.querySelector('.recHead h3').textContent.trim() === 'RECOMMENDATIONS BASED ON',
  'rec header names current lens');
// v3.9.0 one Added button both rows; modal Reference/Added tabs
// opens on context tab; rows removable from list entirely.
click('[data-act="recLens"][data-id="journey"]');
{
  const row = document.querySelector('#recSection .dealRow');
  const acts = row ? [...row.querySelectorAll('button')]
    .map(b => b.dataset.act) : [];
  ok(acts.join(',') === 'openAddedModal,dealRecs' &&
     row.querySelector('[data-act="openAddedModal"]').dataset.tab === 'recommendations',
    'Added button LEFT of refresh recommendations, Added context: ' + acts.join(','));
}
const addedBtnText = document.querySelector(
  '#recSection [data-act="openAddedModal"]').textContent.trim();
ok(/^Added · [1-9]\d*$/.test(addedBtnText),
  'Added button shows picked count: ' + addedBtnText);
click('#recSection [data-act="openAddedModal"]');
ok(document.querySelector('.addedSheet') &&
   document.querySelector('.addedTab.on').dataset.tab === 'recommendations' &&
   document.querySelectorAll('.addedRow').length >= 1 &&
   document.querySelectorAll('.addedRow.on').length >= 1,
  'Added modal opens on Recommendations tab from recommendations');
const addedOnBefore = document.querySelectorAll('.addedRow.on').length;
click('.addedRow.on [data-act="addedToggle"]');
ok(document.querySelectorAll('.addedRow.on').length ===
     addedOnBefore - 1 &&
   document.querySelectorAll('.addedRow').length >= addedOnBefore,
  'Added toggle removes from playlist, row stays re-addable');
click('.addedRow:not(.on) [data-act="addedToggle"]');
ok(document.querySelectorAll('.addedRow.on').length === addedOnBefore,
  'Added toggle re-adds recommendation');
const addedRowsBefore = document.querySelectorAll('.addedRow').length;
click('.addedRow [data-act="addedRemove"]');
ok(document.querySelectorAll('.addedRow').length === addedRowsBefore - 1,
  'Added row ✕ removes recommendation from Recommendations list');
ok(document.getElementById('notice').textContent === 'Removed from added' &&
   document.getElementById('notice').style.display === 'block',
  'removed banner shows (timer clears it, not persistent)');
ok(![...document.querySelectorAll('.addedSheet button')]
     .some(b => b.textContent.trim() === 'Done'),
  'Added modal has no Done button');
click('.sheetWrap[data-act="closeAddedModal"]');
ok(!document.querySelector('.addedSheet'),
  'Added modal closes by tapping outside');
// Reference context: same Added button, opens Reference tab.
click('[data-act="tab"][data-id="song"]');
{
  const row = document.querySelector('.snapLayer1 .dealRow');
  const acts = row ? [...row.querySelectorAll('button')]
    .map(b => b.dataset.act) : [];
  ok(acts.join(',') === 'openAddedModal,dealShelf' &&
     row.querySelector('[data-act="openAddedModal"]').dataset.tab === 'reference',
    'Added button LEFT of refresh reference, Reference context: ' + acts.join(','));
}
click('.snapLayer1 [data-act="openAddedModal"]');
ok(document.querySelector('.addedSheet') &&
   document.querySelector('.addedTab.on').dataset.tab === 'reference' &&
   document.querySelectorAll('.seedRow').length >= 1,
  'Added modal opens on Reference tab from reference');
const seedRowsBefore = document.querySelectorAll('.seedRow.on').length;
if (document.querySelector('.seedRow:not(.on) [data-act="seedToggle"]')) {
  click('.seedRow:not(.on) [data-act="seedToggle"]');
  ok(document.querySelectorAll('.seedRow.on').length === seedRowsBefore + 1,
    'seed toggle adds seed to final playlist');
}
click('[data-act="addedModalTab"][data-tab="recommendations"]');
ok(document.querySelector('.addedTab.on').dataset.tab === 'recommendations',
  'Added modal tabs switch inside modal');
click('[data-act="addedModalTab"][data-tab="reference"]');
const seedCountBefore = document.querySelectorAll('.seedRow').length;
click('.seedRow [data-act="seedRemove"]');
ok(document.querySelectorAll('.seedRow').length === seedCountBefore - 1,
  'v3.9.0 Reference row ✕ removes seed from Reference list');
click('[data-act="addedModalTab"][data-tab="recommendations"]');
if (!document.querySelector('[data-act="addedAddAll"]').disabled)
  click('[data-act="addedAddAll"]');
click('.sheetWrap[data-act="closeAddedModal"]');
ok(!document.querySelector('.addedSheet'),
  'Added modal closes by tapping outside from Reference');
click('#recSection .card:not(.picked)');
click('#recSection .cardWrap.sel [data-act="cardLike"]');
click('#recSection .card:not(.picked)');
click('#recSection .cardWrap.sel [data-act="cardLike"]');
ok(document.querySelectorAll('#recSection .card.picked').length >= 2,
  'more recs explicit-Add before final');
// final via portal: PLAYLIST only, nothing auto-added
click('.mainNav [data-main="build"]');
ok(!document.querySelector('.mcard') && !document.querySelector('#threads') &&
   !document.querySelector('.magicDots') && !document.querySelector('#stack') &&
   !document.querySelector('#finalPanels') &&
   !text().includes('More from your library') &&
   !text().includes('New for you'),
  'v3.4.5 final: no magic cards, no threads/dots/stack');
ok(text().includes('Playlist ·') &&
   document.querySelectorAll('#finalRows .plRow').length >= 1 &&
   document.querySelectorAll('#finalRows .plRow').length < 8,
  'final playlist = harvested + added seeds only, no auto-selected ALL');
ok(document.querySelector('[data-act="listenFinal"]') &&
   document.querySelector('[data-act="saveInApp"]') &&
   document.querySelector('[data-act="copyLinks"]') &&
   document.querySelector('#finalWrap [data-act="endJourney"]'),
  'Listen/Save/Copy/End journey in clean final');
const finalRowsBefore = document.querySelectorAll('#finalRows .plRow').length;
click('#finalRows [data-act="finalRemove"]');
ok(document.querySelectorAll('#finalRows .plRow').length ===
   finalRowsBefore - 1, 'final row remove');
ok(document.querySelector('[data-act="openExport"]'),
  'v3.4.3 Export button in PLAYLIST');
click('[data-act="openExport"]');
ok(document.querySelector('.exportSheet') &&
   document.getElementById('exportName') &&
   /^Active Listening \d{4}-\d{2}-\d{2}$/.test(
     document.getElementById('exportName').value) &&
   document.querySelector('[data-act="exportVis"][data-id="private"]').classList.contains('yes') &&
   !document.getElementById('exportClientId') &&
   !document.querySelector('.exportSheet').textContent.includes('Client ID') &&
   !document.querySelector('.exportSheet').textContent.includes('developer.spotify.com/dashboard') &&
   document.querySelector('[data-act="startExport"]') &&
   document.querySelector('[data-act="copyLinks"]'),
  'export sheet: date name, private default, no Client ID setup, Copy links remains');
click('[data-act="exportVis"][data-id="public"]');
ok(document.querySelector('[data-act="exportVis"][data-id="public"]').classList.contains('yes'),
  'export visibility toggles to Public');
ok(document.querySelector('[data-act="startExport"]') &&
   document.querySelector('.exportSheet').textContent.includes('Connect Spotify & export'),
  'v3.5.2 export: one-tap Connect, no Client ID setup');
click('.exportSheet [data-act="exportCancel"]');
ok(!document.querySelector('.exportSheet'), 'export sheet cancels cleanly');
// play from playlist, Like there, close stops
click('#finalRows [data-act="playSelected"]');
ok(document.querySelector('.miniPlayer iframe') && !document.querySelector('.miniPlayer').hidden, 'playlist Play opens mini preview');
click('[data-act="closePlayer"]');
ok(!document.querySelector('[data-act="backToJourney"]'),
  'final: no Journey back button (portal returns)');
click('.mainNav [data-main="build"]');
ok(document.querySelector('.pillBar'), 'portal in final returns to journey');
// v3.1.2 Song tab Playlists: tap playlist opens tracklist in journey
click('[data-act="tab"][data-id="song"]');
if (!document.querySelector('.seg.wide.unfolded')) click('.songPill');
click('[data-act="songLayer"][data-id="playlists"]');
ok(document.querySelector('[data-act="openSongPlaylist"]'),
  'song playlists layer lists playlists');
click('[data-act="openSongPlaylist"]');
ok(text().includes('Tracklist'), 'playlist opens tracklist inside journey');
ok(document.getElementById('songPlaylistSearch'), 'search within playlist');
ok(document.querySelector('[data-act="dealSongPlaylist"]'),
  'deal from this playlist');
click('[data-act="dealSongPlaylist"]');
ok(document.querySelectorAll('.grid .card').length >= 1, 'dealt cards from playlist');
const pickedRows = () => document.querySelectorAll('.trow.picked').length;
const pickedBefore = pickedRows();
[...document.querySelectorAll('.trow')]
  .find(e => !e.classList.contains('picked'))
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(pickedRows() === pickedBefore + 1,
  'tap row in playlist tracklist seeds reference');
ok(!document.querySelector('.rowWrap.sel'), 'tap-seed row: no buttons yet');
document.querySelector('.trow.picked')
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(document.querySelector('.rowWrap.sel [data-act="cardLike"]') &&
   !document.querySelector('.rowWrap.sel [data-act="cardLater"]'),
  'tap seeded row shows Like/Kick, no Later');
click('.rowWrap.sel .trow');
ok(pickedRows() === pickedBefore, 'tap row with buttons undoes seed');
[...document.querySelectorAll('.trow')]
  .find(e => !e.classList.contains('picked'))
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
document.querySelector('.trow.picked')
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
click('.rowWrap.sel [data-act="playSelected"]');
const frame2 = document.querySelector('.miniPlayer iframe');
ok(!!frame2, 'play from playlist tracklist opens mini preview');
frame2.dispatchEvent(new window.Event('error'));
ok(document.querySelector('.playerFallback') && text().includes('Spotify · 429'),
  'embed error shows 429 fallback');
ok(document.querySelector('[data-act="playerRetryEmbed"]') &&
   text().includes('Open in Spotify'), 'fallback: retry + open in Spotify');
ok(document.querySelector('.miniFallback') &&
   document.querySelector('.rowWrap.sel [data-act="cardLike"]') &&
   !document.querySelector('.rowWrap.sel [data-act="cardLater"]'),
  'mini fallback compact; card Like/Kick stay on screen, no Later');
click('[data-act="closePlayer"]');
click('[data-act="closeSongPlaylist"]');
ok(document.querySelector('[data-act="openSongPlaylist"]') &&
   !document.getElementById('songPlaylistSearch'),
  'back returns to playlist list');
// floating / listen later (saved via player above)
click('.mainNav [data-main="navigation"]');
click('[data-act="door"][data-id="floating"]');
ok(text().includes('Floating toward you'), 'floating view');

// v3.1.6: End journey confirm/cancel/clear; saved things persist.
click('.mainNav [data-main="build"]');
click('.songPill');
click('[data-act="songLayer"][data-id="filtered"]');
ok(!document.querySelector('[data-act="endJourney"]'),
  'no end journey button on journey/reference page');
click('.snapLayer1 .gridFit .card:not(.picked)');
ok(document.querySelector('.snapLayer1 .refCard.picked'),
  'tap seeds reference');
click('.mainNav [data-main="build"]'); /* portal -> final PLAYLIST on top */
ok(!!document.querySelector('#finalWrap [data-act="endJourney"]'),
  'end journey button in final PLAYLIST');
{
  const row=document.querySelector('#finalWrap .finalEndRow');
  const acts=row?[...row.querySelectorAll('button')].map(b=>b.dataset.act):[];
  ok(acts.join(',')==='openAddedModal,endJourney',
    'Added button beside End journey in final: '+acts.join(','));
}
click('#finalWrap [data-act="openAddedModal"]');
ok(document.querySelector('.addedSheet .addedTab.on').dataset.tab === 'recommendations',
  'final Added button opens Recommendations tab');
click('.sheetWrap[data-act="closeAddedModal"]');
ok(!document.querySelector('.addedSheet') && document.querySelector('#finalWrap'),
  'final Added modal closes by tapping outside');
click('#finalWrap [data-act="endJourney"]');
ok(text().includes('End this journey?') &&
   text().includes('Saved playlists, listen-later and fed art stay saved'),
  'end journey confirm names exact scope');
click('.sheet button[data-act="confirmCancel"]');
ok(document.querySelector('#finalWrap'), 'cancel keeps journey (still final)');
click('#finalWrap [data-act="endJourney"]');
click('.sheet button[data-act="confirmYes"]');
ok(!document.querySelector('.snapLayer1 .refCard.picked'), 'confirm ends: fresh journey');
ok(text().includes('refresh reference'), 'fresh journey lands on Song tab');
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
  ok(!dom2.window.document.querySelector('.refCard.picked') && !t2.includes('Old Journey'),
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
  if (!document.querySelector('.pillBar')) {
    document.querySelector('.mainNav [data-main="build"]')
      .dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true }));
    click('.mainNav [data-main="build"]');
  }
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
  // v3.9.5 (Andrew): player buttons pressed the screen behind.
  // Closing the mini preview hides it before the synthetic click,
  // which retargets to the bottom bar (no data-act, own listener).
  // The one-shot token must eat that click wherever it lands.
  const dark4 = document.querySelector('[data-hold="vibe"][data-word="Dark"]');
  dark4.dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true }));
  dark4.dispatchEvent(tev('touchstart', 100, 100));
  dark4.dispatchEvent(tev('touchend', 100, 100));
  document.querySelector('.mainNav [data-main="library"]')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  ok(!!document.querySelector('.pillBar'),
    'v3.9.5 synthetic click on nav behind is eaten, journey stays');
}
/* A real tap starts with pointerdown, which clears any stale
   click suppression from the pull/touch gestures above. */
document.body.dispatchEvent(new window.MouseEvent('pointerdown',
  { bubbles: true }));
click('.mainNav [data-main="library"]');
// footer version
ok(document.body.textContent.includes('Active Listening v3.9.6 · 2026-12-31'), 'v3.9.6 footer');
ok(!document.documentElement.classList.contains('snapJourney'),
  'snap: off outside the journey');

// Hold-and-drag reorder: no arrows anywhere, drag persists.
click('.mainNav [data-main="library"]');
ok(!document.body.textContent.includes('\u2191') &&
   !document.body.textContent.includes('\u2193'), 'no reorder arrows in rendered UI');
ok(!document.querySelector('[data-act="movePl"]'), 'no movePl buttons rendered');
const firstItem = document.querySelector('[data-reorder-list="playlists"] [data-reorder-item]');
ok(!!firstItem, 'playlist rows are hold-and-drag reorderable');
ok(!text().includes('Hold and drag to reorder'), 'descriptive reorder hint cleaned');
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
/* v3.9.2 reference tab rest cycle: swipe cycles highlight only
   (panel stays on Vibes), release locks highlighted tab in. */
{
  if (!document.querySelector('.pillBar')) {
    document.querySelector('.mainNav [data-main="build"]')
      .dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true }));
    click('.mainNav [data-main="build"]');
  }
  click('[data-act="tab"][data-id="vibes"]');
  const panel = document.querySelector('.tabPanel');
  const realNow = window.performance.now.bind(window.performance);
  let fakeNow = realNow();
  window.performance.now = () => fakeNow;
  const pev2 = (type, x) => {
    const e = new window.MouseEvent(type,
      { bubbles: true, clientX: x, clientY: 300, button: 0 });
    Object.defineProperty(e, 'pointerId', { value: 7 });
    Object.defineProperty(e, 'pointerType', { value: 'touch' });
    return e;
  };
  panel.dispatchEvent(pev2('pointerdown', 300));
  fakeNow += 100;
  document.dispatchEvent(pev2('pointermove', 239));
  const hl = document.querySelector('.pillTab.swipeTarget');
  ok(document.querySelector('.pillBar.restCycling') &&
     hl && hl.dataset.id === 'genre' &&
     document.querySelector('.pillTab.on').dataset.id === 'vibes' &&
     document.querySelector('[data-hold="vibe"]'),
    'v3.9.2 rest cycle: highlight on Genre, panel stays Vibes');
  fakeNow += 200;
  document.dispatchEvent(pev2('pointermove', 178));
  const hl2 = document.querySelector('.pillTab.swipeTarget');
  ok(hl2 && hl2.dataset.id === 'region',
    'v3.9.2 rest cycle: highlight keeps cycling to Region');
  fakeNow += 200;
  document.dispatchEvent(pev2('pointerup', 178));
  window.performance.now = realNow;
  ok(document.querySelector('.pillTab.on').dataset.id === 'region' &&
     !document.querySelector('.pillBar.restCycling'),
    'v3.9.2 rest cycle: release locks Region in');
}
    console.log(checks + ' DOM checks, ' + failures + ' failures');
    process.exit(failures ? 1 : 0);
  }, 300);
}, 450);
