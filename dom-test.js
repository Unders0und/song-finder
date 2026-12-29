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
    () => '<script>' + fs.readFileSync(dir + '/app.js', 'utf8') + '</script>');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.test/',
  pretendToBeVisual: true });
const { window } = dom;
const { document } = window;
window.scrollTo = () => {};
let checks = 0, failures = 0;
const ok = (c, m) => { checks++; if (!c) { failures++; console.log('FAIL:', m); } };
const text = () => document.getElementById('app').textContent;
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
// clean cards: no play/keep/kick/later buttons on cards, tap opens player
ok(!document.querySelector('.card [data-act="play"], .card [data-act="kick"], .card [data-act="later"]'),
  'no action buttons on song cards');
ok(!document.querySelector('[data-act="play"]'), 'no play buttons anywhere');
click('.grid .card');
ok(document.querySelector('.playerSheet iframe'), 'card tap opens Spotify player sheet');
ok(document.querySelectorAll('.playerActions .playerAct').length === 3,
  'exactly 3 actions above player: Like/Kick/Later');
ok(text().includes('Like · reference'), 'like means reference in journey context');
// like -> reference
click('[data-act="playerLike"]');
ok(text().includes('Liked — reference song'), 'like status shown in player');
click('[data-act="closePlayer"]');
ok(!document.querySelector('.playerSheet'), 'player closes back to list');
ok(text().includes('Reference: 1'), 'reference count updates');
// kick -> different vibe routing
click('.grid .card');
click('[data-act="playerKick"]');
ok(text().includes('Different vibe') && text().includes('Hate it'), 'kick choices: different vibe or hate it');
click('[data-act="kickDifferent"]');
ok(document.querySelector('[data-act="kickToward"]'), 'different-vibe word choices');
click('[data-act="kickToward"]');
ok(text().includes('floating toward'), 'kick routes toward chosen vibe');
click('[data-act="closePlayer"]');
// later -> listen later
click('.grid .card');
click('[data-act="playerLater"]');
ok(text().includes('Listen later') && text().includes('Specific playlist'), 'later choices');
click('[data-act="laterListen"]');
ok(text().includes('Saved — listen later'), 'later saves to listen later');
// later -> specific playlist (honest local add)
click('[data-act="playerLater"]');
click('[data-act="laterPlaylist"]');
ok(document.querySelector('[data-act="laterAddSpotify"]'), 'specific playlist choices listed');
click('[data-act="laterAddSpotify"]');
ok(text().includes('in app only'), 'spotify playlist add labeled local-only');
// persistence asserted after debounce, below
// next/prev within list
const titleBefore = document.querySelector('.playerTitles h3').textContent;
click('[data-act="playerNext"]');
ok(document.querySelector('.playerTitles h3').textContent !== titleBefore ||
   document.querySelector('[data-act="playerNext"]').disabled, 'next moves within list');
click('[data-act="closePlayer"]');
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
// end
click('[data-act="openEnd"]');
ok(text().includes('Reference Songs'), 'end reference list');
ok(text().includes('From your library') && text().includes('New for you'), 'end suggestion lists');
ok(text().includes('final playlist'), 'final count visible');
click('[data-act="openEnd"] .trow, .trow');
ok(text().includes('Like · in playlist'), 'like means in-playlist at journey end');
click('[data-act="playerLike"]');
ok(text().includes('Liked — in final playlist'), 'end like keeps into final');
click('[data-act="closePlayer"]');
click('[data-act="backToJourney"]');
ok(document.querySelector('.tabs'), 'back to journey, still open');
// floating / listen later (saved via player above)
click('[data-act="closeJourney"]');
click('[data-act="door"][data-id="floating"]');
ok(text().includes('Floating toward you'), 'floating view');
// footer version
ok(document.body.textContent.includes('Active Listening v3.0.3 · 2026-12-29'), 'v3.0.3 footer');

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
