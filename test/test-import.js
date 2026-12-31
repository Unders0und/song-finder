'use strict';
/* Node tests for test/import.js: PKCE, pagination, conversion. */
const assert = require('assert');
const imp = require('./import.js');
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

(async () => {
  /* PKCE RFC 7636 test vector */
  const challenge = await imp.sha256Base64url(
    'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk');
  ok(challenge === 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    'PKCE S256 challenge matches RFC vector');
  const v = imp.randomString(64);
  ok(v.length === 64 && /^[A-Za-z0-9\-._~]+$/.test(v), 'verifier charset/length');
  const url = imp.buildAuthUrl('cid', imp.PROD_REDIRECT, challenge, 'st');
  ok(url.startsWith('https://accounts.spotify.com/authorize?'), 'auth host');
  ok(url.includes('code_challenge_method=S256'), 'S256');
  ok(decodeURIComponent(url).includes(
    'redirect_uri=https://unders0und.github.io/song-finder/test/'), 'redirect exact');
  ok(decodeURIComponent(url.replace(/\+/g, ' ')).includes(
    'scope=' + imp.SCOPES), 'scopes');

  /* genre mapping + vibe + lang */
  ok(imp.mapGenres(['shoegaze', 'dream pop']).join() === 'Shoegaze,Dream pop',
    'map shoegaze/dream pop');
  ok(imp.mapGenres(['mpb', 'bossa nova']).includes('MPB'), 'map mpb');
  ok(imp.mapGenres(['k-pop']).join() === 'K-pop', 'k-pop not Pop');
  ok(imp.mapGenres(['totally unknown']).length === 0, 'unknown genre dropped');
  ok(imp.vibeFor([]).join() === '50,50,50,55', 'neutral vibe');
  ok(imp.vibeFor(['Shoegaze'])[0] > 80, 'shoegaze dreamy');
  ok(imp.guessLang('夜の歌', 'Someone') === 'Japanese', 'lang japanese');
  ok(imp.guessLang('Hello', 'Someone') === 'English', 'lang english');

  /* conversion: dedupe, saved flag, local/episode skip, playlists */
  const t = (id, name, artistId, artist, extra) => Object.assign(
    { id, name, type: 'track', artists: [{ id: artistId, name: artist }] }, extra || {});
  const lib = imp.convertLibrary({
    liked: [t('a', 'Song A', 'ar1', 'Artist One'),
      t('b', 'Song B', 'ar2', 'Artist Two', { explicit: true }),
      t('local1', 'Local', 'ar1', 'Artist One', { is_local: true }),
      { id: 'ep1', name: 'Episode', type: 'episode', artists: [] }],
    playlists: [{ id: 'p1', name: 'Mix', tracks: [
      t('b', 'Song B', 'ar2', 'Artist Two'),
      t('c', 'Song C', 'ar1', 'Artist One'),
      t('c', 'Song C', 'ar1', 'Artist One')] }],
    artistGenres: { ar1: ['shoegaze'], ar2: ['k-pop', 'dance pop'] },
  });
  ok(lib.tracks.length === 3, 'dedupe + skip local/episode');
  ok(lib.tracks.find(x => x.id === 'b').saved === true, 'liked saved');
  ok(lib.tracks.find(x => x.id === 'c').saved === false, 'playlist-only not saved');
  ok(lib.tracks.every(x => x.library === true), 'all library');
  ok(lib.playlists[0].name === 'Liked Songs' &&
    lib.playlists[0].trackIds.join() === 'a,b', 'liked playlist first');
  ok(lib.playlists[1].id === 'spotify:playlist:p1' &&
    lib.playlists[1].trackIds.join() === 'b,c', 'playlist dedupe ids');
  ok(lib.tracks.find(x => x.id === 'a').genres.includes('Shoegaze'),
    'artist genres mapped');

  /* candidates merged, library ids win */
  const merged = imp.mergeCandidates(lib, [
    { id: 'a', title: 'dup' }, { id: 'new1', title: 'New' }]);
  ok(merged.tracks.length === 4 &&
    merged.tracks.filter(x => x.id === 'a').length === 1, 'candidate merge fence by id');

  /* pagination + 429 retry + full import mock */
  const pages = {
    'https://api.spotify.com/v1/me/tracks?limit=50': {
      items: [{ track: t('a', 'Song A', 'ar1', 'Artist One') }],
      next: 'https://api.spotify.com/v1/me/tracks?offset=50', total: 2 },
    'https://api.spotify.com/v1/me/tracks?offset=50': {
      items: [{ track: t('b', 'Song B', 'ar2', 'Artist Two') }],
      next: null, total: 2 },
    'https://api.spotify.com/v1/me/playlists?limit=50': {
      items: [{ id: 'p1', name: 'Mix' }], next: null, total: 1 },
  };
  let playlistCalls = 0;
  const fetchFn = (url, opts) => {
    ok(opts.headers.Authorization === 'Bearer tok', 'bearer header');
    if (url.includes('/playlists/p1/tracks')) {
      playlistCalls++;
      if (playlistCalls === 1) {
        return Promise.resolve({ ok: false, status: 429,
          headers: { get: () => '1' }, json: async () => ({}) });
      }
      return Promise.resolve({ ok: true, status: 200, headers: { get: () => null },
        json: async () => ({ items: [{ track: t('c', 'Song C', 'ar1', 'Artist One') }],
          next: null, total: 1 }) });
    }
    if (url.includes('/artists?ids=')) {
      return Promise.resolve({ ok: true, status: 200, headers: { get: () => null },
        json: async () => ({ artists: [
          { id: 'ar1', genres: ['shoegaze'] }, { id: 'ar2', genres: ['k-pop'] }] }) });
    }
    const data = pages[url];
    assert.ok(data, 'unexpected url ' + url);
    return Promise.resolve({ ok: true, status: 200,
      headers: { get: () => null }, json: async () => data });
  };
  const progress = [];
  const imported = await imp.importLibrary('tok', fetchFn,
    (label, frac) => progress.push([label, frac]), async () => {});
  ok(imported.tracks.length === 3, 'import deduped tracks');
  ok(imported.tracks.filter(x => x.saved).length === 2, 'import liked paginated');
  ok(playlistCalls === 2, '429 retried');
  ok(progress.length >= 4 && progress[progress.length - 1][1] > 0.9,
    'progress reported');

  /* token exchange shape */
  let tokenBody = '';
  const tok = await imp.exchangeCode((url, opts) => {
    tokenBody = opts.body;
    return Promise.resolve({ ok: true, status: 200,
      json: async () => ({ access_token: 'abc' }) });
  }, 'cid', imp.PROD_REDIRECT, 'code1', 'verifier1');
  ok(tok === 'abc', 'token returned');
  ok(tokenBody.includes('grant_type=authorization_code') &&
    tokenBody.includes('code_verifier=verifier1') &&
    tokenBody.includes('client_id=cid'), 'token body PKCE');

  console.log('test-import: ' + n + ' checks, 0 failures');
})().catch(e => { console.error(e); process.exit(1); });
