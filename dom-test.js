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
  .replace('<link rel="stylesheet" href="styles.css">', '')
  .replace('<script src="data.js"></script>',
    () => '<script>' + fs.readFileSync(dir + '/data.js', 'utf8') + '</script>')
  .replace('<script src="app.js"></script>',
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

ok(text().includes('Active Listening'), 'library first, Active Listening');
ok(text().includes('Liked songs · 2163'), 'system line liked count');
ok(text().includes('Playlists'), 'playlists first');
// v3.1.1: Library must not burst oEmbed (was 201 concurrent on load)
ok(window.__fetchCalls.length <= 2,
  'art queue cap: <=2 oEmbed started on Library load, got ' + window.__fetchCalls.length);
ok(new Set(window.__fetchCalls).size === window.__fetchCalls.length,
  'art queue dedupes in-flight keys');
ok(document.querySelectorAll('.mainNav button').length === 2, 'two bottom buttons');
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
// bottom half: not in liked songs, labeled honestly
ok(text().includes('Not in your liked songs'), 'recs labeled not-in-liked');
const recMetas = [...document.querySelectorAll('#recSection .cardMeta')].map(e => e.textContent);
ok(recMetas.length > 0 && recMetas.every(m =>
  m.includes('New for you') || m.includes('not liked')),
  'every rec card is new or playlist-only not-liked: ' + recMetas.join(' | '));
// clean cards: tap highlights, Like/Kick/Later around, Play below
ok(!document.querySelector('.card [data-act="playSelected"]'),
  'no play button inside unselected cards');
ok(!document.querySelector('.cardWrap.sel'), 'nothing highlighted before tap');
click('.grid .card');
ok(document.querySelector('.cardWrap.sel .card.highlighted'), 'tap highlights the card');
ok(!document.querySelector('.playerWrap') || document.querySelector('.playerWrap').hidden,
  'tap does not open modal player');
ok(document.querySelector('.cardWrap.sel [data-act="cardLike"]') &&
   document.querySelector('.cardWrap.sel [data-act="cardKick"]') &&
   document.querySelector('.cardWrap.sel [data-act="cardLater"]'),
  'Like/Kick/Later appear around highlighted card');
ok(document.querySelector('.cardWrap.sel [data-act="playSelected"]'),
  'Play button below highlighted card');
// like -> reference, from the card
click('[data-act="cardLike"]');
ok(text().includes('Liked — reference song'), 'card Like status');
ok(text().includes('Reference: 1'), 'reference count updates');
ok(!document.querySelector('.cardWrap.sel'),
  'action done: card back to normal, no buttons');
// play -> modal player with autoplay, 3 actions above
click('.grid .card');
click('[data-act="playSelected"]');
ok(!document.querySelector('.cardWrap.sel'), 'Play: card normal behind modal');
ok(document.querySelector('.playerSheet iframe'), 'Play opens Spotify player sheet');
ok(document.querySelector('.playerSheet iframe').src.includes('autoplay=1'),
  'player embed autoplays after Play tap');
ok(document.querySelectorAll('.playerActions .playerAct').length === 3,
  'exactly 3 actions above player: Like/Kick/Later');
ok(text().includes('Like ✓ · reference'), 'like means reference in journey context');
// next/prev autoplay
const titleBefore = document.querySelector('.playerTitles h3').textContent;
click('[data-act="playerNext"]');
ok(document.querySelector('.playerTitles h3').textContent !== titleBefore,
  'next moves within list');
ok(document.querySelector('.playerSheet iframe').src.includes('autoplay=1'),
  'Next autoplays preview (autoplay=1 embed)');
const realNow = window.Date.now;
window.Date.now = () => realNow() + 1000;
click('[data-act="playerPrev"]');
window.Date.now = realNow;
ok(document.querySelector('.playerTitles h3').textContent === titleBefore,
  'prev moves back');
ok(document.querySelector('.playerSheet iframe').src.includes('autoplay=1'),
  'Previous autoplays preview (autoplay=1 embed)');
const frameEl = document.querySelector('.playerSheet iframe');
const frameSrc = frameEl.src;
click('[data-act="playerKick"]');
ok(document.querySelector('.playerSheet iframe') === frameEl &&
   document.querySelector('.playerSheet iframe').src === frameSrc,
  'single persistent iframe: panel re-render does not reload embed');
click('[data-act="playerKick"]');
click('[data-act="closePlayer"]');
ok(document.querySelector('.playerWrap').hidden, 'player closes back to list');
// kick from card -> different vibe routing, highlight clears (card replaced)
[...document.querySelectorAll('.grid .card')]
  .find(e => !e.textContent.includes('reference'))
  .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
click('[data-act="cardKick"]');
ok(text().includes('Different vibe') && text().includes('Hate it'), 'kick choices: different vibe or hate it');
click('[data-act="kickDifferent"]');
ok(document.querySelector('[data-act="kickToward"]'), 'different-vibe word choices');
click('[data-act="kickToward"]');
ok(document.body.textContent.includes('floating toward'), 'kick routes toward chosen vibe');
// later from card -> listen later + specific playlist
click('.grid .card');
click('[data-act="cardLater"]');
ok(text().includes('Listen later') && text().includes('Specific playlist'), 'later choices');
click('[data-act="laterListen"]');
ok(text().includes('Saved — listen later'), 'later saves to listen later');
ok(!document.querySelector('.cardWrap.sel'), 'Later action: card back to normal');
click('.grid .card');
click('[data-act="cardLater"]');
click('[data-act="laterPlaylist"]');
ok(document.querySelector('[data-act="laterAddSpotify"]'), 'specific playlist choices listed');
click('[data-act="laterAddSpotify"]');
ok(text().includes('in app only'), 'spotify playlist add labeled local-only');
ok(!document.querySelector('.cardWrap.sel'), 'playlist add: card back to normal');
// tap highlighted card again dismisses; tap elsewhere dismisses
click('.grid .card');
click('.grid .cardWrap.sel .card');
ok(!document.querySelector('.cardWrap.sel'), 'tap highlighted card again dismisses');
click('.grid .card');
ok(document.querySelector('.cardWrap.sel'), 'highlight again');
document.querySelector('.recHead h3').dispatchEvent(
  new window.MouseEvent('click', { bubbles: true }));
ok(!document.querySelector('.cardWrap.sel'), 'tap elsewhere dismisses highlight');
// clean mode via shiny circle
click('[data-act="toggleClean"]');
ok(!document.querySelector('.tabs'), 'clean mode hides journey tabs');
ok(!document.getElementById('songSearch'), 'clean mode hides search bar');
ok(!document.querySelector('[data-act="closeJourney"]'), 'clean mode hides back button');
ok(!document.querySelector('[data-act="openEnd"]'), 'clean mode hides playlist button');
ok(document.querySelector('[data-act="toggleClean"]'), 'shiny circle remains to restore');
ok(text().includes('Filtered') && text().includes('Liked, all') &&
   text().includes('Playlists') && text().includes('Library'),
  'clean mode keeps library layers');
ok(document.querySelector('.grid .card'), 'clean mode keeps song cards');
ok(text().includes('Deal more from my library'), 'clean mode keeps deal more');
ok(text().includes('Deal more recommendations'), 'clean mode keeps rec deal button');
click('[data-act="toggleClean"]');
ok(document.querySelector('.tabs') && document.getElementById('songSearch'),
  'shiny circle restores hidden options');
// vibes tab: tap YES
click('[data-act="tab"][data-id="vibes"]');
ok(text().includes('Tap for YES'), 'vibes mechanic stated');
const dark = document.querySelector('[data-hold="vibe"][data-word="Dark"]');
dark.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(document.querySelector('[data-hold="vibe"][data-word="Dark"]').classList.contains('yes'),
  'tap fills YES chip');
// genre tab: close neighbors around tap
click('[data-act="tab"][data-id="genre"]');
const alt = document.querySelector('[data-hold="genre"][data-word="Alternative rock"]');
alt.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
ok(text().includes('close to Alternative rock'), 'close neighbors appear around tap');
ok(text().includes('Country') && text().includes('Era'), 'country + era filters');
// name tab
click('[data-act="tab"][data-id="name"]');
ok(document.getElementById('journeyName'), 'name field');
ok(text().includes('Your naming style'), 'naming style suggestions');
// image tab
click('[data-act="tab"][data-id="image"]');
ok(text().includes('Feed an image'), 'image feed');
ok(document.getElementById('feedImage'), 'file input present');
// layer toggle
click('[data-act="layer"][data-id="tab"]');
ok(document.querySelector('[data-act="layer"][data-id="tab"]').classList.contains('on'),
  'this-tab-only layer selectable');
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
ok(document.querySelector('.playerSheet iframe'), 'fixed Play opens modal player');
ok(text().includes('Like · in playlist') || text().includes('Like ✓ · in playlist'),
  'like means in-playlist at journey end');
click('[data-act="playerLike"]');
ok(text().includes('Liked — in final playlist'), 'end like keeps into final');
click('[data-act="closePlayer"]');
click('[data-act="backToJourney"]');
ok(document.querySelector('.tabs'), 'back to journey, still open');
// v3.1.1 Song tab Playlists: tap playlist opens tracklist in journey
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
ok(document.querySelector('.rowWrap.sel [data-act="cardLike"]'),
  'tracklist row tap highlights with Like/Kick/Later');
click('[data-act="cardLike"]');
const refCountAfter = Number((text().match(/Reference: (\d+)/) || [0, 0])[1]);
ok(refCountAfter === refCountBefore + 1,
  'Like in playlist tracklist adds reference (' + refCountBefore + '->' + refCountAfter + ')');
ok(!document.querySelector('.rowWrap.sel'), 'playlist Like: row back to normal');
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
// footer version
ok(document.body.textContent.includes('Active Listening v3.1.1 · 2026-12-29'), 'v3.1.1 footer');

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
