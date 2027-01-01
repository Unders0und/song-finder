'use strict';
const fs = require('fs');
eval(fs.readFileSync(__dirname + '/data.js', 'utf8').replace('const DATA=', 'global.DATA='));
const app = require(__dirname + '/app.js');
let checks = 0, failures = 0;
function ok(cond, msg) { checks++; if (!cond) { failures++; console.log('FAIL:', msg); } }

ok(app.VIBES.length >= 24, 'at least 24 vibes, got ' + app.VIBES.length);
ok(app.GENRES.length >= 30, 'at least 30 genres, got ' + app.GENRES.length);
ok(new Set(app.VIBES).size === app.VIBES.length, 'vibes deduplicated');
ok(new Set(app.GENRES).size === app.GENRES.length, 'genres deduplicated');

// Similarity groups cover every vibe/genre exactly once (approved 2026-12-28).
const groupedVibes = app.VIBE_GROUPS.flatMap(g => g[1]);
const groupedGenres = app.GENRE_GROUPS.flatMap(g => g[1]);
ok(app.VIBES.length === 28 && groupedVibes.length === 28, '28 vibes grouped, got ' + groupedVibes.length);
ok(app.GENRES.length === 41 && groupedGenres.length === 41, '41 genres grouped, got ' + groupedGenres.length);
ok(new Set(groupedVibes).size === 28 && app.VIBES.every(v => groupedVibes.includes(v)),
  'vibe groups = all vibes exactly once');
ok(new Set(groupedGenres).size === 41 && app.GENRES.every(g => groupedGenres.includes(g)),
  'genre groups = all genres exactly once');
ok(app.VIBE_GROUPS.every(g => g[0] && g[1].length) && app.GENRE_GROUPS.every(g => g[0] && g[1].length),
  'every group has a label and items');

const liked = DATA.tracks.filter(t => t.saved);
const likedPlaylist = DATA.playlists.find(p => p.name === 'Liked Songs');
ok(liked.length > 2000, 'liked/saved tracks over 2000, got ' + liked.length);
ok(likedPlaylist && liked.length === likedPlaylist.trackIds.length,
  'saved count matches Liked Songs playlist: ' + liked.length + ' vs ' + (likedPlaylist && likedPlaylist.trackIds.length));
ok(DATA.playlists.length === 202, '202 playlists, got ' + DATA.playlists.length);
const libraryIds = new Set();
DATA.playlists.forEach(p => p.trackIds.forEach(id => libraryIds.add(id)));
ok(libraryIds.size === 5391, '5391 unique library tracks, got ' + libraryIds.size);
ok(DATA.tracks.filter(t => t.library).length === libraryIds.size, 'library flag matches playlist union');
const newCandidates = DATA.tracks.filter(t => !t.saved && !t.library);
ok(DATA.tracks.length === libraryIds.size + newCandidates.length,
  'total = library + new candidates, got ' + DATA.tracks.length);
ok(newCandidates.length >= 400, 'new candidate pool >= 400, got ' + newCandidates.length);
ok(newCandidates.every(t => !libraryIds.has(t.id)), 'no candidate is in any playlist');
{
  const libKeys = new Set(DATA.tracks.filter(t => t.library)
    .map(t => (t.title + '|' + t.artist).toLowerCase()));
  const dupes = newCandidates.filter(t => libKeys.has((t.title + '|' + t.artist).toLowerCase()));
  ok(dupes.length === 0, 'no candidate duplicates a library title+artist, got ' + dupes.length);
  for (const g of app.GENRES) {
    const n = newCandidates.filter(t => app.expandGenres(t).includes(g)).length;
    ok(n >= 3, 'new-candidate genre coverage ' + g + ' = ' + n);
  }
}
const trackIds = new Set(DATA.tracks.map(t => t.id));
ok(trackIds.size === DATA.tracks.length, 'track ids deduplicated');
ok([...libraryIds].every(id => trackIds.has(id)), 'every playlist trackId exists in tracks');
ok(DATA.playlists.every(p => new Set(p.trackIds).size === p.trackIds.length), 'no duplicate ids inside a playlist');
const byTitle = {};
DATA.tracks.forEach(t => { (byTitle[t.title] = byTitle[t.title] || []).push(t); });
function find(title) { const c = (byTitle[title] || []).slice().sort((a,b) => (b.genres||[]).length - (a.genres||[]).length); if (!c[0]) throw new Error('missing ' + title); return c[0]; }

// Every genre chip has real coverage in the pool.
for (const g of app.GENRES) {
  const n = DATA.tracks.filter(t => app.expandGenres(t).includes(g)).length;
  ok(n >= 2, 'genre coverage ' + g + ' = ' + n);
}

const profiles = [
  { vibes: ['Dreamy','Dark','Night'], genres: ['Shoegaze','Japanese indie'],
    pickIds: [find('ミラレルミラー').id, find('Invisible Pink').id, find('Home Time').id] },
  { vibes: ['Sunny','Groovy','Playful'], genres: ['Samba','Funk'],
    pickIds: [find('Mas, Que Nada!').id] },
  { vibes: ['Calm','Rainy','Cozy'], genres: ['Jazz','Bossa nova'],
    pickIds: [find('Garota de Ipanema').id, find('Take Five').id] },
  { vibes: [], genres: [], pickIds: [find('Alison').id] },
  { vibes: ['Angry','Heavy','Raw'], genres: ['Metal','Punk'],
    pickIds: liked.slice(0, 25).map(t => t.id) },
  { vibes: app.VIBES.slice(0, 6), genres: app.GENRES.slice(0, 6),
    pickIds: liked.slice(100, 140).map(t => t.id) },
];

for (const [pi, profile] of profiles.entries()) {
  const built = app.buildResults(DATA, profile, { keptIds: new Set(), skippedIds: new Set() });
  ok(built.results.length === 10, `profile ${pi}: 10 results, got ${built.results.length}`);
  const ids = built.results.map(r => r.track.id);
  ok(new Set(ids).size === 10, `profile ${pi}: all 10 distinct`);
  ok(ids.every(id => !profile.pickIds.includes(id)), `profile ${pi}: never a picked song`);
  const any = built.results.filter(r => r.section === 'new');
  const lib = built.results.filter(r => r.section === 'library');
  ok(any.length === 5 && lib.length === 5, `profile ${pi}: 5 + 5 sections`);
  ok(any.every(r => !libraryIds.has(r.track.id) && !r.track.saved && !r.track.library),
    `profile ${pi}: your 5 picks are genuinely new, none from library`);
  ok(lib.every(r => libraryIds.has(r.track.id)), `profile ${pi}: library set stays in library`);
  for (const section of [any, lib]) {
    ok(section.map(r => r.category).join() === app.CATEGORIES.map(c => c.key).join(),
      `profile ${pi}: five angles in order`);
    ok(section.every(r => r.label && r.why && r.track.url), `profile ${pi}: labels/why/links present`);
  }
  // Reroll every card twice: distinctness + exclusion + library restriction hold.
  for (let round = 0; round < 2; round++) {
    for (let i = 0; i < built.results.length; i++) {
      const before = built.results[i].track.id;
      const card = app.rerollResult(built, profile, i);
      ok(card && card.track.id !== before, `profile ${pi} reroll ${i}: changed`);
      const now = built.results.map(r => r.track.id);
      ok(new Set(now).size === 10, `profile ${pi} reroll ${i}: still distinct`);
      ok(now.every(id => !profile.pickIds.includes(id)), `profile ${pi} reroll ${i}: still no picks`);
      if (card.section === 'library') ok(libraryIds.has(card.track.id), `profile ${pi} reroll ${i}: library stays library`);
      if (card.section === 'new') ok(!libraryIds.has(card.track.id), `profile ${pi} reroll ${i}: new stays new`);
    }
  }
}

// Category scoring really uses its labeled inputs.
const dreamy = find('Space Song'), metal = find('Master Of Puppets');
ok(app.categoryScore(dreamy, 'vibes', { vibes: ['Dreamy'], genres: [] }, []) >
   app.categoryScore(metal, 'vibes', { vibes: ['Dreamy'], genres: [] }, []), 'vibes category prefers dreamy');
ok(app.categoryScore(metal, 'genre', { vibes: [], genres: ['Metal'] }, []) >
   app.categoryScore(dreamy, 'genre', { vibes: [], genres: ['Metal'] }, []), 'genre category prefers metal');
const picks = [find('Alison')];
const kinoko = find('夜鷹');
ok(app.categoryScore(kinoko, 'picks', { vibes: [], genres: [] }, picks) >
   app.categoryScore(metal, 'picks', { vibes: [], genres: [] }, picks), 'picks category prefers similar');
ok(app.categoryScore(kinoko, 'vibesPicks', { vibes: ['Dreamy'], genres: [] }, picks) >
   app.categoryScore(metal, 'vibesPicks', { vibes: ['Dreamy'], genres: [] }, picks), 'vibes+picks combines');
ok(app.categoryScore(kinoko, 'genrePicks', { vibes: [], genres: ['Shoegaze'] }, picks) >
   app.categoryScore(metal, 'genrePicks', { vibes: [], genres: ['Shoegaze'] }, picks), 'genre+picks combines');
// Genre card must be an exact genre match when one exists outside picks.
const gBuilt = app.buildResults(DATA, { vibes: ['Dark'], genres: ['Classical'], pickIds: [find('Alison').id] }, null);
const genreCard = gBuilt.results.find(r => r.section === 'new' && r.category === 'genre');
ok(app.expandGenres(genreCard.track).includes('Classical'), 'genre card is Classical: ' + genreCard.track.title);

// --- Regression: "Your 5 picks" leaked library songs (2026-12-28) ---
// Across many random profiles the first 5 must never touch the library,
// even after rerolls and skips, and the library 5 must stay inside it.
{
  let seed = 20261228;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const sample = (arr, n) => {
    const copy = [...arr], out = [];
    while (out.length < Math.min(n, copy.length)) out.push(copy.splice(Math.floor(rnd() * copy.length), 1)[0]);
    return out;
  };
  for (let trial = 0; trial < 60; trial++) {
    const profile = {
      vibes: sample(app.VIBES, Math.floor(rnd() * 5)),
      genres: sample(app.GENRES, Math.floor(rnd() * 4)),
      pickIds: sample(liked, 1 + Math.floor(rnd() * 20)).map(t => t.id),
    };
    const feedback = { keptIds: new Set(), skippedIds: new Set() };
    const built = app.buildResults(DATA, profile, feedback);
    const assertSets = when => {
      const first = built.results.filter(r => r.section === 'new');
      const second = built.results.filter(r => r.section === 'library');
      ok(first.length === 5 && first.every(r => !libraryIds.has(r.track.id)),
        `random ${trial} ${when}: first 5 ∩ library = ∅`);
      ok(second.length === 5 && second.every(r => libraryIds.has(r.track.id)),
        `random ${trial} ${when}: second 5 ⊆ library`);
      const ids = built.results.map(r => r.track.id);
      ok(new Set(ids).size === 10 && ids.every(id => !profile.pickIds.includes(id)),
        `random ${trial} ${when}: distinct, no picks`);
    };
    assertSets('initial');
    for (let i = 0; i < 10; i++) app.rerollResult(built, profile, i);
    assertSets('after rerolling every card');
    app.skipResult(built, profile, 0, feedback, []);
    app.skipResult(built, profile, 7, feedback, []);
    assertSets('after skips');
  }
}

// --- "For your profile" filtered tab ---
{
  const tracks = app.enrichTracks(DATA);
  ok(app.profileFiltered(tracks, { vibes: [], genres: [] }).length === 0,
    'profile tab: nothing picked -> empty');
  const shoe = app.profileFiltered(tracks, { vibes: ['Dreamy'], genres: ['Shoegaze'] });
  ok(shoe.length > 0 && shoe.length < libraryIds.size,
    'profile tab: shoegaze narrows the library, got ' + shoe.length);
  ok(shoe.every(t => libraryIds.has(t.id)), 'profile tab: only his own songs');
  ok(shoe.every(t => app.genreScore(t, ['Shoegaze']) > 0),
    'profile tab: every song matches genre or a related genre');
  ok(app.expandGenres(shoe[0]).includes('Shoegaze'),
    'profile tab: exact genre match ranks first: ' + shoe[0].title);
  ok(new Set(shoe.map(t => t.id)).size === shoe.length, 'profile tab: no duplicates');
  const metal = app.profileFiltered(tracks, { vibes: [], genres: ['Metal'] });
  ok(metal.length > 0 && app.expandGenres(metal[0]).includes('Metal'),
    'profile tab: genre-only works, metal first: ' + (metal[0] && metal[0].title));
  const dreamyOnly = app.profileFiltered(tracks, { vibes: ['Dreamy'], genres: [] });
  ok(dreamyOnly.length > 0 && dreamyOnly.length < libraryIds.size / 4,
    'profile tab: vibes-only narrows hard, got ' + dreamyOnly.length);
  ok(dreamyOnly.every(t => app.vibeScore(t, ['Dreamy']) >= 80),
    'profile tab: vibes-only keeps only strong vibe matches');
  const both = app.profileFiltered(tracks, { vibes: ['Dark', 'Night'], genres: ['Post-punk', 'Goth'] });
  ok(both.length > 0 && both.every(t => app.genreScore(t, ['Post-punk', 'Goth']) > 0),
    'profile tab: multi vibe+genre filtered, got ' + both.length);
}

// --- Skip + Back, Keep playlist, Build playlist ---
{
  const profile = profiles[0];
  const feedback = { keptIds: new Set(), skippedIds: new Set() };
  const playlist = [];
  const built = app.buildResults(DATA, profile, feedback);
  const distinct = () => new Set(built.results.map(r => r.track.id)).size === 10;
  const noPicks = () => built.results.every(r => !profile.pickIds.includes(r.track.id));

  // Skip -> Back restores the exact song and undoes the skip penalty.
  const orig0 = built.results[0].track;
  const entry = app.skipResult(built, profile, 0, feedback, playlist);
  ok(entry && built.results[0].track.id !== orig0.id, 'skip replaces the card song');
  ok(feedback.skippedIds.has(orig0.id), 'skip records feedback penalty');
  ok(distinct() && noPicks(), 'distinct + no picks after skip');
  // Reroll after the skip, then Back still restores the skipped song.
  app.rerollResult(built, profile, 0);
  const restored = app.backSkip(built, profile, feedback, playlist);
  ok(restored && built.results[0].track.id === orig0.id, 'back restores exact skipped song after reroll');
  ok(!feedback.skippedIds.has(orig0.id), 'back undoes skip penalty');
  ok(distinct() && noPicks(), 'distinct + no picks after back');
  ok(app.backSkip(built, profile, feedback, playlist) === null, 'back with empty history is a no-op');

  // Multi-skip: Back steps back in reverse order.
  const a = built.results[1].track, b = built.results[1].track;
  app.skipResult(built, profile, 1, feedback, playlist);
  const a2 = built.results[1].track;
  app.skipResult(built, profile, 1, feedback, playlist);
  const c = built.results[3].track;
  app.skipResult(built, profile, 3, feedback, playlist);
  ok(built.results[1].track.id !== a2.id && built.results[3].track.id !== c.id, 'multi-skip replaced cards');
  app.backSkip(built, profile, feedback, playlist);
  ok(built.results[3].track.id === c.id, 'back #1 restores most recent skip (card 3)');
  app.backSkip(built, profile, feedback, playlist);
  ok(built.results[1].track.id === a2.id, 'back #2 restores second skip (card 1)');
  app.backSkip(built, profile, feedback, playlist);
  ok(built.results[1].track.id === a.id && b.id === a.id, 'back #3 restores first skip (card 1)');
  ok(distinct() && noPicks(), 'distinct + no picks after multi-back');
  ok(!feedback.skippedIds.has(a.id) && !feedback.skippedIds.has(a2.id) && !feedback.skippedIds.has(c.id),
    'all skip penalties undone');

  // A skipped song never resurfaces on another card via reroll.
  const skippedSong = built.results[2].track;
  app.skipResult(built, profile, 2, feedback, playlist);
  for (let i = 0; i < 10; i++) app.rerollResult(built, profile, i);
  ok(built.results.every(r => r.track.id !== skippedSong.id), 'skipped song stays out of all cards');
  app.backSkip(built, profile, feedback, playlist);
  ok(built.results[2].track.id === skippedSong.id, 'back restores after other rerolls');
  ok(distinct() && noPicks(), 'distinct + no picks after cross-card rerolls + back');

  // Keep builds the in-page playlist one by one, deduped.
  const keep1 = built.results[0].track.id, keep2 = built.results[5].track.id;
  app.addToPlaylist(playlist, keep1);
  app.addToPlaylist(playlist, keep2);
  app.addToPlaylist(playlist, keep1);
  ok(playlist.length === 2 && playlist[0] === keep1 && playlist[1] === keep2,
    'keep adds in order, no duplicates');
  app.removeFromPlaylist(playlist, keep1);
  ok(playlist.length === 1 && playlist[0] === keep2, 'remove individual kept song');

  // Skipping a kept song removes it from the playlist; Back puts it back.
  const keptCard = built.results.findIndex(r => r.track.id === keep2);
  feedback.keptIds.add(keep2);
  app.skipResult(built, profile, keptCard, feedback, playlist);
  ok(!playlist.includes(keep2) && !feedback.keptIds.has(keep2), 'skip removes kept song from playlist');
  app.backSkip(built, profile, feedback, playlist);
  ok(built.results[keptCard].track.id === keep2 && playlist.includes(keep2) && feedback.keptIds.has(keep2),
    'back restores kept song to card + playlist');
  ok(distinct() && noPicks(), 'distinct + no picks after kept skip/back');

  // Build playlist adds exactly the 10 current songs, deduped.
  const before = playlist.length;
  const current10 = built.results.map(r => r.track.id);
  app.addAllToPlaylist(playlist, current10);
  ok(current10.every(id => playlist.includes(id)), 'build playlist includes all 10 current');
  ok(new Set(playlist).size === playlist.length, 'build playlist deduped');
  ok(playlist.length === before + current10.filter(id => id !== keep2).length,
    'build playlist added only the missing songs');
  app.addAllToPlaylist(playlist, current10);
  ok(playlist.length === before + 9, 'build playlist again adds nothing');
  const libCards = built.results.filter(r => r.section === 'library');
  ok(libCards.every(r => libraryIds.has(r.track.id)), 'library set still in-library');
}

// --- Tonight shelf ---
{
  const tracks = app.enrichTracks(DATA);
  let seed = 42;
  const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const shelf = app.shelfDeal(tracks, { vibes: ['Dreamy'], genres: ['Shoegaze'] }, [], rng, 9);
  ok(shelf.length === 9, 'shelf deals 9, got ' + shelf.length);
  ok(shelf.every(t => libraryIds.has(t.id)), 'shelf only his library songs');
  ok(new Set(shelf.map(t => t.id)).size === 9, 'shelf distinct');
  ok(shelf.every(t => app.genreScore(t, ['Shoegaze']) > 0), 'shelf matches profile genre/related');
  const excluded = shelf.slice(0, 3).map(t => t.id);
  const shelf2 = app.shelfDeal(tracks, { vibes: ['Dreamy'], genres: ['Shoegaze'] }, excluded, rng, 9);
  ok(shelf2.length === 9 && shelf2.every(t => !excluded.includes(t.id)),
    'shelf shuffle excludes picked, still 9');
  const perArtist = {};
  shelf.forEach(t => { perArtist[t.artist.toLowerCase()] = (perArtist[t.artist.toLowerCase()] || 0) + 1; });
  ok(Math.max(...Object.values(perArtist)) <= 2, 'shelf max 2 per artist');
  const openShelf = app.shelfDeal(tracks, { vibes: [], genres: [] }, [], rng, 9);
  ok(openShelf.length === 9 && openShelf.every(t => t.saved),
    'shelf with no profile deals from liked songs');
}

// --- Playlist / artist seeds ---
{
  const pl = DATA.playlists.find(p => p.trackIds.length > 20 && p.name !== 'Liked Songs');
  const info = app.seedInfo(DATA, { seedPlaylistIds: [pl.id], seedArtists: [] });
  ok(info.hasSeeds && info.seedTracks.length === pl.trackIds.length,
    'playlist seed resolves its tracks: ' + info.seedTracks.length);
  ok(info.topGenres.length > 0, 'playlist seed has top genres: ' + info.topGenres.join(','));
  const member = DATA.tracks.find(t => t.id === pl.trackIds[0]);
  const outsider = DATA.tracks.find(t => !t.library && !info.topGenres.some(g => app.expandGenres(t).includes(g)));
  ok(app.seedScore(member, info) > 0, 'seed member scores > 0');
  if (outsider) ok(app.seedScore(member, info) > app.seedScore(outsider, info),
    'seed member outscores unrelated outsider');
  const artist = liked[0].artist;
  const aInfo = app.seedInfo(DATA, { seedPlaylistIds: [], seedArtists: [artist] });
  ok(aInfo.seedTracks.length > 0 && aInfo.seedTracks.every(t => t.artist === artist),
    'artist seed resolves only that artist');
  ok(app.seedScore(liked[0], aInfo) >= 42, 'artist seed boosts same artist');
  // Seeds alone (no picked songs) still build a valid 5+5, fence intact.
  const built = app.buildResults(DATA,
    { vibes: ['Dark'], genres: [], pickIds: [], seedPlaylistIds: [pl.id], seedArtists: [artist] },
    { keptIds: new Set(), skippedIds: new Set() });
  ok(built.results.length === 10, 'seed-only profile builds 10');
  ok(built.results.filter(r => r.section === 'new').every(r => !libraryIds.has(r.track.id)),
    'seed-only: new fence intact');
  ok(built.results.filter(r => r.section === 'library').every(r => libraryIds.has(r.track.id)),
    'seed-only: library fence intact');
  ok(new Set(built.results.map(r => r.track.id)).size === 10, 'seed-only: distinct');
  const picksCard = built.results.find(r => r.category === 'picks' && r.section === 'library');
  ok(app.seedScore(picksCard.track, built.seeds) > 0,
    'seed-only picks card is seed-related: ' + picksCard.track.title);
}

// --- Saved tonight profiles round-trip ---
{
  const state = { vibes: new Set(['Dreamy', 'Night']), genres: new Set(['Shoegaze']),
    pickIds: [liked[0].id], seedPlaylistIds: [DATA.playlists[1].id], seedArtists: ['Namitape'] };
  const saved = app.serializeProfile(state, 1234567890);
  ok(saved.name.includes('Dreamy') && saved.name.includes('3 seeds'),
    'profile auto-label: ' + saved.name);
  const round = app.parseSavedProfiles(JSON.stringify([saved]));
  ok(round.length === 1 && round[0].vibes.join() === 'Dreamy,Night' &&
     round[0].genres.join() === 'Shoegaze' && round[0].pickIds[0] === liked[0].id &&
     round[0].seedArtists[0] === 'Namitape', 'saved profile round-trips');
  ok(app.parseSavedProfiles('not json').length === 0, 'corrupt saved profiles -> empty');
  ok(app.parseSavedProfiles([{ vibes: ['Dreamy', 'Bogus'], genres: ['Nope'], pickIds: 'x' }])[0].vibes.length === 1,
    'saved profile validation drops bogus values');
}

console.log(`\n${checks} checks, ${failures} failures`);
console.log('vibes', app.VIBES.length, '| genres', app.GENRES.length,
  '| liked', liked.length, '| playlists', DATA.playlists.length,
  '| library songs', libraryIds.size, '| new candidates', DATA.tracks.filter(t => !t.library).length);
const demo = app.buildResults(DATA, profiles[0], null);
demo.results.forEach(r => console.log(r.sectionTitle, '|', r.label, '=>', r.track.title, '—', r.track.artist,
  (r.track.saved || r.track.library) ? '(library)' : '(new)', '|', r.why));

/* ---- v3.0 journey logic ---- */
{
  // Exclusive selection: tap YES, hold NO, unsaid neutral.
  let m = {};
  m = app.toggleExclusive(m, 'Dark', 'tap');
  ok(m.Dark === 'yes', 'tap says YES');
  m = app.toggleExclusive(m, 'Dark', 'tap');
  ok(!('Dark' in m), 'tap again unsays');
  m = app.toggleExclusive(m, 'Dark', 'hold');
  ok(m.Dark === 'no', 'hold says NO');
  m = app.toggleExclusive(m, 'Dark', 'hold');
  ok(!('Dark' in m), 'hold again unsays');
  m = app.toggleExclusive({ Dark: 'no' }, 'Dark', 'tap');
  ok(m.Dark === 'yes', 'tap over NO says YES');

  // Compass + branches cover vocabularies exactly.
  ok(app.VIBE_COMPASS.length === 6, 'six vibe dimensions incl situations');
  ok(app.COMPASS_WORDS.includes('Dark') && app.COMPASS_WORDS.includes('oneiric'),
    'compass words present');
  const branched = app.GENRE_BRANCHES.flatMap(b => b[1]);
  ok(branched.length === 41 && new Set(branched).size === 41 &&
     app.GENRES.every(g => branched.includes(g)), 'genre branches = 41 genres once');
  ok(app.closeGenres('Alternative rock').length >= 2, 'close genres exist');

  // Name words feed the journey.
  const words = app.parseNameWords('Rainy Night');
  ok(words.includes('Rainy') && words.includes('Night'), 'name words parsed: ' + words);
  ok(app.parseNameWords('真夜中のシャワー').includes('Midnight'), 'Japanese name words parsed');

  const tracks = app.enrichTracks(DATA);
  const byId = new Map(tracks.map(t => [t.id, t]));
  const j = app.newJourney();
  j.vibes = { Dark: 'yes', Bright: 'no' };
  j.genres = { 'Post-punk': 'yes', Metal: 'no' };
  j.name = 'Rainy Night';
  j.referenceIds = [find('A Forest') ? find('A Forest').id : liked[0].id];

  // Two layers: full journey vs this-tab-only differ in scope.
  const full = app.journeyContext(j, null, byId, []);
  const vibesOnly = app.journeyContext(j, 'vibes', byId, []);
  const genreOnly = app.journeyContext(j, 'genre', byId, []);
  const songOnly = app.journeyContext(j, 'song', byId, []);
  ok(full.yesGenres.includes('Post-punk') && full.yesVibes.includes('Dark') &&
     full.picks.length === 1, 'full journey sees all tabs');
  ok(vibesOnly.yesGenres.length === 0 && vibesOnly.picks.length === 0 &&
     vibesOnly.yesVibes.includes('Dark'), 'vibes-only layer isolated');
  ok(genreOnly.yesVibes.length === 0 && genreOnly.yesGenres.includes('Post-punk'),
    'genre-only layer isolated');
  ok(songOnly.yesVibes.length === 0 && songOnly.picks.length === 1,
    'song-only layer isolated');
  ok(full.yesVibes.includes('Rainy'), 'name words in full journey');

  // Hard fence in both layers.
  for (const ctx of [full, vibesOnly, genreOnly, songOnly]) {
    const newPool = app.recommendPool(tracks, ctx, 'new', j, []);
    const libPool = app.recommendPool(tracks, ctx, 'library', j, []);
    ok(newPool.every(t => !t.saved && !t.library), 'new pool fence holds');
    ok(libPool.every(t => t.saved || t.library), 'library pool fence holds');
    ok(!newPool.some(t => j.referenceIds.includes(t.id)), 'reference never suggested');
  }
  // DEFINITELY NOT genre is pushed down hard.
  const metal = tracks.find(t => t._genres.includes('Metal'));
  const noMetal = app.journeyContext(Object.assign(app.newJourney(),
    { genres: { Metal: 'no' } }), null, byId, []);
  const neutral = app.journeyContext(app.newJourney(), null, byId, []);
  ok(app.journeyScore(metal, noMetal) < app.journeyScore(metal, neutral),
    'DEFINITELY NOT genre penalized');

  // Deal without repeats.
  const pool = app.recommendPool(tracks, full, 'library', j, []);
  let seed = 42;
  const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const seen = [];
  for (let round = 0; round < 4; round++) {
    const dealt = app.dealRanked(pool, seen, 9, rng);
    ok(dealt.length === 9, 'deal 9 round ' + round);
    ok(dealt.every(t => !seen.includes(t.id)), 'deal no repeats round ' + round);
    ok(new Set(dealt.map(t => t.id)).size === 9, 'deal distinct round ' + round);
    seen.push(...dealt.map(t => t.id));
  }
  // Reference/final selection toggles.
  let finalIds = app.toggleInList([], 'x');
  ok(finalIds.includes('x'), 'final add');
  finalIds = app.toggleInList(finalIds, 'x');
  ok(!finalIds.includes('x'), 'final remove');
  const sug = app.nameSuggestions(j, DATA.playlists.map(p => p.name));
  ok(sug.fromJourney.length >= 1 && sug.style.length >= 1, 'name suggestions exist');
}
  // Hold-and-drag reorder logic (never arrows).
  ok(app.reorderIds(['a','b','c','d'], 0, 2).join() === 'b,c,a,d', 'reorder down');
  ok(app.reorderIds(['a','b','c','d'], 3, 0).join() === 'd,a,b,c', 'reorder up');
  ok(app.reorderIds(['a','b'], 0, 99).join() === 'b,a', 'reorder clamps');
  ok(app.reorderIds(['a','b'], 5, 0).join() === 'a,b', 'reorder invalid from');
  ok(app.mergeVisibleOrder(['a','x','b','y','c'], ['c','a','b']).join() === 'c,x,a,y,b',
    'visible subset reorder merges into global slots');
  const persisted = JSON.parse(JSON.stringify({ playlistOrder:
    app.reorderIds(['p1','p2','p3'], 0, 2) }));
  ok(persisted.playlistOrder.join() === 'p2,p3,p1', 'reorder persists via store JSON');
  const appSrc = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
  ok(!appSrc.includes('movePl') && !appSrc.includes('\u2191') && !appSrc.includes('\u2193'),
    'no reorder arrows in app source');
  ok(app.addIdOnce(['a'], 'b').join() === 'a,b', 'addIdOnce adds');
  ok(app.addIdOnce(['a'], 'a').join() === 'a', 'addIdOnce dedupes (playlist add)');
  ok(!appSrc.includes('data-act="play"'),
    'clean unselected cards: no play buttons in source');
  ok(appSrc.includes('selectCard') && appSrc.includes('playSelected') &&
     appSrc.includes('cardLike') && appSrc.includes('openAddedModal') &&
     appSrc.includes('seedToggle') && appSrc.includes('finalRemove') &&
     !appSrc.includes('magicCard') && !appSrc.includes('endSections'),
    'v3.9.0 card actions + merged Added modal; magic cards gone');
  ok(app.spotifyEmbedUrl('abc', true).includes('autoplay=1'),
    'next/prev embed carries autoplay=1');
  ok(!app.spotifyEmbedUrl('abc', false).includes('autoplay'),
    'plain embed has no autoplay param');
  // v3.1.3 hard fence: bottom-half recs are genuinely NEW only — not
  // liked, not in any playlist — by ID and by normalized title/artist
  // vs the full 5,391-track library, in every tab and both layers.
  {
    const all = app.enrichTracks(DATA);
    const byIdAll = new Map(all.map(t => [t.id, t]));
    const libIds = new Set(DATA.playlists.flatMap(p => p.trackIds));
    ok(libIds.size === 5391, 'fence base: 5,391 library ids');
    const fence = app.libraryFence(all);
    const genuinelyNew = all.filter(t => app.isGenuinelyNew(t, fence));
    ok(genuinelyNew.length > 500 && genuinelyNew.length <= 589,
      'genuinely-new pool from 589 candidates, got ' + genuinelyNew.length);
    ok(genuinelyNew.every(t => !libIds.has(t.id) && !t.saved && !t.library),
      'genuinely-new: no library id, not liked, not playlist-only');
    // Different-ID versions of library songs are library, not new.
    for (const title of ['Misirlou', 'Lullaby', 'London Calling',
        'Love Will Tear Us Apart', 'Dreams', 'Feather']) {
      const cand = all.find(t => t.title === title && !t.saved && !t.library);
      ok(!cand || !app.isGenuinelyNew(cand, fence),
        'version duplicate fenced out: ' + title);
    }
    ok(app.trackKey({ title: 'Misirlou', artist: 'Dick Dale & His Del-Tones' }) ===
       app.trackKey({ title: 'Misirlou - Single Version',
         artist: 'Dick Dale and His Del-Tones' }),
      'trackKey: version suffix + &/and normalized');
    ok(app.trackKey({ title: '夜鷹', artist: 'Kinokoteikoku' }) !==
       app.trackKey({ title: '東京', artist: 'Kinokoteikoku' }),
      'trackKey: Japanese titles stay distinct');
    const journeys = [app.newJourney(),
      Object.assign(app.newJourney(),
        { vibes: { Dark: 'yes' }, genres: { 'Post-punk': 'yes' } })];
    for (const jj of journeys) {
      for (const tab of [null, 'song', 'vibes', 'genre', 'name', 'image']) {
        const ctx = app.journeyContext(jj, tab, byIdAll, []);
        for (const section of ['new', 'notLiked', 'mixed', 'whatever']) {
          const pool = app.recommendPool(all, ctx, section, jj, []);
          ok(pool.length > 0 && pool.every(t =>
            app.isGenuinelyNew(t, fence) && !libIds.has(t.id)),
            'rec pool genuinely new only: tab=' + tab +
            ' section=' + section);
        }
        // Deal-more fence: repeated deals never leak or repeat.
        const pool = app.recommendPool(all, ctx, 'new', jj, []);
        const seen = [];
        for (let round = 0; round < 5; round++) {
          const dealt = app.dealRanked(pool, seen, 6);
          ok(dealt.length === 6 && dealt.every(t =>
            app.isGenuinelyNew(t, fence) && !seen.includes(t.id)),
            'deal-more fence tab=' + tab + ' round=' + round);
          seen.push(...dealt.map(t => t.id));
        }
      }
    }
    // Journey-end library list stays library; reference stays picked.
    const ctx = app.journeyContext(app.newJourney(), null, byIdAll, []);
    const libPool = app.recommendPool(all, ctx, 'library',
      app.newJourney(), []);
    ok(libPool.length === 5391 && libPool.every(t => libIds.has(t.id)),
      'More from your library pool = full library only');
    ok(!appSrc.includes('In your playlists') &&
       !appSrc.includes("'notLiked'"),
      'no playlist-only label or pool path in app source');
    ok(appSrc.includes("'RECOMMENDATIONS'") &&
       appSrc.includes("'RECOMMENDATIONS BASED ON'") &&
       !appSrc.includes('headPill') &&
       appSrc.includes('newPill') && appSrc.includes('lensBar'),
      'v3.3.13 header RECOMMENDATIONS / BASED ON, no NEW head chip, card NEW pills stay');
    ok(appSrc.includes("recommendPool(tracks, ctx, 'new', J(), state.shelfIds)"),
      'bottom-half dealing draws from new pool');
  }
  ok(appSrc.includes('miniPlayer') && appSrc.includes('kickRoute') &&
     appSrc.includes('laterAddSpotify'), 'mini preview + kick/later actions present');
  // v3.1.1 art queue discipline + single-embed src changes.
  ok(app.ART_MAX_CONCURRENT === 2, 'art concurrency capped at 2');
  const att = new Set(['track:a']);
  ok(app.artFetchDecision('track:a', {}, att, {}, 1000, 0) === 'attempted',
    'art: never refetch same key in session');
  ok(app.artFetchDecision('track:b', { 'track:b': 'u' }, att, {}, 1000, 0) === 'cached',
    'art: cached key not refetched');
  ok(app.artFetchDecision('track:c', {}, att, { 'track:c': 2000 }, 1000, 0) === 'backoff',
    'art: failure negative-cached with backoff');
  ok(app.artFetchDecision('track:d', {}, att, {}, 1000, 5000) === 'cooldown',
    'art: 429 cooldown blocks fetching');
  ok(app.artFetchDecision('track:e', {}, att, {}, 6000, 5000) === 'fetch',
    'art: fetching resumes after cooldown');
  ok(app.artCooldownMs(429, null) === app.ART_429_COOLDOWN_MS, '429 cooldown default');
  ok(app.artCooldownMs(429, '120') === 120000, '429 honors Retry-After');
  ok(app.artCooldownMs(404, null) === app.ART_FAIL_BACKOFF_MS, 'other failures back off');
  ok(!app.embedNeedsSrcChange('x', true, 'x', true, false),
    'embed: panel re-render does not change src');
  ok(app.embedNeedsSrcChange('x', true, 'y', true, false),
    'embed: track change changes src');
  ok(app.embedNeedsSrcChange('x', true, 'x', true, true),
    'embed: explicit Play/retry forces one reload');
  ok(appSrc.includes('IntersectionObserver') && appSrc.includes('artAttempted') &&
     appSrc.includes('songFinderArtCooldown'),
    'art: visible-only observer + session dedupe + persisted cooldown in source');
  ok(appSrc.includes('openSongPlaylist') && appSrc.includes('songPlaylistView') &&
     appSrc.includes('playerRetryEmbed') && appSrc.includes('Spotify · 429'),
    'v3.1.1 journey playlist + player fallback in source');
  // v3.1.2 exact tap cycle + IFrame API autoplay + close stops.
  ok(app.cardTapAction(false, false) === 'like', 'tap unliked = Like');
  ok(app.cardTapAction(true, false) === 'showButtons',
    'tap already-liked = show buttons');
  ok(app.cardTapAction(true, true) === 'unlike',
    'tap with buttons visible = undo Like');
  // v3.9.3 recommendation tap: highlight + buttons immediately,
  // never like/harvest; explicit Add harvests; retap untaps.
  ok(app.cardTapAction(false, false, true) === 'showButtons',
    'v3.9.3 rec tap unpicked = highlight + buttons, not like');
  ok(app.cardTapAction(true, false, true) === 'showButtons',
    'rec tap added = buttons');
  ok(app.cardTapAction(false, true, true) === 'unlike',
    'rec retap with buttons = unselect/dismiss');
  ok(app.cardTapAction(true, true, true) === 'unlike',
    'rec retap with buttons added = unselect from playlist');
  ok(appSrc.includes('noticeSeq') && appSrc.includes('2600') &&
     appSrc.includes("el.style.display = 'none'") &&
     appSrc.includes("className = 'miniPlayer'") &&
     !appSrc.includes('playerSheet') && !appSrc.includes('playerBackdrop') &&
     appSrc.includes('height: 80'),
    'v3.9.3 notice always clears; mini preview, no player modal');
  const css394 = require('fs').readFileSync(__dirname + '/styles.css', 'utf8');
  ok(css394.includes('.miniPlayer{position:fixed') &&
     css394.includes('bottom:calc(80px + env(safe-area-inset-bottom))') &&
     css394.includes('height:88px') &&
     css394.includes('body.journeyMode.playerActive .snapLayer1') &&
     css394.includes('100svh - 176px') &&
     !css394.includes('bottom:calc(68px'),
    'v3.9.5 player stacks between Added/refresh and portal bar');
  ok(appSrc.includes("classList.toggle('playerActive', !!state.player)") &&
     appSrc.includes('state.player && state.player.id === t.id') &&
     css394.includes('body.playerActive .pillWrap') &&
     css394.includes('body.playerActive .lensBar') &&
     css394.includes('display:none}') &&
     appSrc.includes('stopImmediatePropagation'),
    'v3.9.5 top bar reclaimed + Play hidden + synthetic click eaten');
  ok(appSrc.includes('openKick') && appSrc.includes('kickNever') &&
     appSrc.includes('kickUndo') && appSrc.includes('cardHoldFired') &&
     appSrc.indexOf('kickNever') < appSrc.indexOf('Where does it belong?') &&
     !appSrc.includes('kickDifferent') && !appSrc.includes('kickHate'),
    'v3.9.0 kicking: hold kick, Never first, genre/vibes routing, undo');
  ok(appSrc.includes('addedModalTab') && appSrc.includes('seedRemove') &&
     appSrc.includes('addedRemove') &&
     appSrc.includes("addedButtonHtml(act === 'dealRecs' ? 'recommendations' : 'reference')") &&
     appSrc.includes('Recommendations ·') &&
     !appSrc.includes('likeHeart') &&
     !appSrc.includes('openReferenceSheet') &&
     !appSrc.includes('openAddedSheet'),
    'v3.9.3 one Added button, Reference/Recommendations tabs, no heart');
  ok(!appSrc.includes('data-act="closeReferenceSheet">Done') &&
     !appSrc.includes('data-act="closeAddedSheet">Done'),
    'v3.5.5 Reference/Added sheets have no Done button');
  ok(app.spotifyTrackUri('abc') === 'spotify:track:abc', 'track URI for loadEntity');
  ok(appSrc.includes('embed/iframe-api/v1') && appSrc.includes('loadEntity') &&
     appSrc.includes('embedController.play()') &&
     appSrc.includes('onSpotifyIframeApiReady'),
    'IFrame API controller + play() in source');
  ok(appSrc.includes('embedController.pause()') &&
     appSrc.includes('embedController.destroy()') &&
     appSrc.includes("playerFrame.src = 'about:blank'"),
    'close stops: pause + destroy controller, blank fallback iframe');

  // v3.1.6 fresh journey + magnetic panels.
  ok(!app.journeyHasProgress(app.newJourney()), 'fresh journey: no progress');
  const prog = app.newJourney(); prog.referenceIds = ['x'];
  ok(app.journeyHasProgress(prog), 'reference pick = progress');
  const prog2 = app.newJourney(); prog2.vibes = { Dark: 'yes' };
  ok(app.journeyHasProgress(prog2), 'stated vibe = progress');
  ok(app.panelSwitchThreshold(1, 0, 844) > app.panelSwitchThreshold(1, 2, 844) * 2,
    'panels: Reference->Setup threshold much harder than Reference->Recommendations');
  ok(app.panelResistance(1, 0) === 0.72 &&
     app.panelResistance(1, 2) === 0.92 &&
     app.panelResistance(0, 1) === 0.92 &&
     app.panelResistance(2, 1) === 0.92,
    'panels: pull glued to finger (Setup 0.72x hard, others 0.92x)');
  ok(JSON.stringify(app.PANEL_NAMES) ===
     JSON.stringify(['Setup', 'Reference', 'Recommendations']),
    'panels: names Setup / Reference / Recommendations');
  ok(!app.panelSwitchDecision(1, 0, 90, 0.3, 844),
    'panels: short pull from Reference stays (Setup stays hidden)');
  ok(!app.panelSwitchDecision(1, 0, 60, 1.4, 844),
    'panels: casual flick cannot reveal Setup');
  ok(app.panelSwitchDecision(1, 0, 210, 0.3, 844),
    'panels: long deliberate pull reveals Setup');
  ok(app.panelSwitchDecision(1, 2, 90, 0.3, 844),
    'panels: normal pull settles Recommendations');
  ok(!app.panelSwitchDecision(1, 2, 30, 0.2, 844),
    'magnetic: tiny pull springs back');
  ok(app.panelSwitchDecision(2, 1, 90, 0.3, 844),
    'panels: Recommendations back to Reference normal');
  const appSrc316 = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
  ok(appSrc316.includes('delete store.journey') &&
     appSrc316.includes('delete persist.journey') &&
     appSrc316.includes('let journey = newJourney()'),
    'fresh journey: stored journey dropped, never persisted');
  ok(appSrc316.includes('data-act="endJourney"') &&
     appSrc316.includes('End this journey?'),
    'end journey button + exact-scope confirm in source');

  // v3.1.9 pull-to-reveal Setup: JS is the only owner of panel
  // motion (CSS mandatory snap fighting the JS settle = bounce).
  const css319 = require('fs').readFileSync(__dirname + '/styles.css', 'utf8');
  ok(!css319.includes('scroll-snap-type:y mandatory') &&
     !css319.includes('magneticHold'),
    'panels: no CSS snap fighting the JS settle');
  ok(appSrc316.includes('schedulePanelSettle') &&
     appSrc316.includes('panelSettle') &&
     appSrc316.includes('aria-label="Setup"') &&
     appSrc316.includes('aria-label="Reference"'),
    'panels: single settle owner + Setup/Reference names in UI');
  // v3.2.0 transform pull: hold-and-pull fought the finger (scrollY
  // written at 0.42-0.5x finger speed, native takeover, dvh resize).
  // Release decision is position+velocity only; reversing back
  // toward the origin un-commits; tall-next can never commit.
  ok(app.panelReleaseTarget(1, 90 * 0.72, 0.1, 844, false) === 1,
    'release: short Setup pull springs back to Reference');
  ok(app.panelReleaseTarget(1, 280 * 0.72, 0.1, 844, false) === 0,
    'release: long deliberate pull commits Setup');
  ok(app.panelReleaseTarget(1, 120 * 0.72, 1.1, 844, false) === 0,
    'release: fast long flick commits Setup');
  ok(app.panelReleaseTarget(1, 60 * 0.72, 1.4, 844, false) === 1,
    'release: casual flick cannot reveal Setup');
  ok(app.panelReleaseTarget(1, -90 * 0.92, -0.1, 844, false) === 2,
    'release: normal pull commits Recommendations');
  ok(app.panelReleaseTarget(1, -30 * 0.92, -0.1, 844, false) === 1,
    'release: tiny pull springs back');
  ok(app.panelReleaseTarget(1, -50 * 0.92, -0.8, 844, false) === 2,
    'release: fast flick commits Recommendations');
  ok(app.panelReleaseTarget(0, -90 * 0.92, -0.1, 844, false) === 1,
    'release: Setup closes to Reference');
  ok(app.panelReleaseTarget(2, 90 * 0.92, 0.1, 844, false) === 1,
    'release: Recommendations back to Reference');
  ok(app.panelReleaseTarget(1, -200 * 0.92, -1, 844, true) === 1,
    'release: reversed pull never commits through tall content');
  ok(app.panelReleaseTarget(1, 10 * 0.72, 0, 844, false) === 1 &&
     app.panelReleaseTarget(2, -200, -1, 844, false) === 2 &&
     app.panelReleaseTarget(0, 200, 1, 844, false) === 0,
    'release: reversed-to-origin / no-panel directions stay');
  ok(appSrc316.includes("translate3d(0,'") &&
     appSrc316.includes('panelPullActive') &&
     appSrc316.includes('pendingRender') &&
     appSrc316.includes('flushDeferredPanelWork') &&
     !appSrc316.includes('animateScrollToY'),
    'pull: transform-only motion, deferred render, no scroll animation');
  ok(css319.includes('100svh') &&
     css319.includes('body.panelPulling button:active{transform:none}') &&
     css319.includes('touch-action:none'),
    'pull: stable svh panels, no button shrink, gesture claimed');
  // v3.2.1: Andrew on the web dragged with the mouse, page did not
  // move at all — only touch + wheel existed. Mouse/pen drag must
  // share the pull; off-panel scroll must not freeze touch-action.
  ok(appSrc316.includes("ev.pointerType === 'touch'") &&
     appSrc316.includes('startPull(ev.clientX') &&
     appSrc316.includes('movePull(ev.clientX') &&
     appSrc316.includes('gesturePanel(offsets)') &&
     appSrc316.includes("'dragstart'"),
    'pull: mouse/pen drag + off-panel gesture fallback exist');

  // v3.1.7 mood picking bug: compass flavor defs were malformed
  // (genres became a number), vibeMatch threw mid-redeal, tap looked
  // dead and poisoned every later tap. Every compass word must score.
  {
    const probe = { title: 'Probe', artist: 'Probe', genres: ['Post-punk'],
      vibe: [60, 90, 15, 45], situations: ['Night drive'] };
    let allScore = true;
    for (const w of app.COMPASS_WORDS) {
      try {
        const v = app.vibeMatch(probe, app.vibeWordKey(w));
        if (!Number.isFinite(v)) allScore = false;
      } catch (e) { allScore = false; }
    }
    ok(allScore, 'every compass word vibeMatch scores without throwing');
    ok(app.vibeMatch(probe, 'Spooky') > 90,
      'spooky flavor def: target/genres/situations shape correct');
    // Multiple YES/NO everywhere: moods, flavors, dimensions, genres.
    let vm = {};
    for (const w of ['Dark', 'Bright', 'spooky', 'melancholy', 'Calm', 'Warm'])
      vm = app.toggleExclusive(vm, w, 'tap');
    ok(app.statedWords(vm, 'yes').length === 6,
      'multiple mood/flavor/dimension YES all persist');
    vm = app.toggleExclusive(vm, 'lonely', 'hold');
    vm = app.toggleExclusive(vm, 'Cold', 'hold');
    ok(app.statedWords(vm, 'yes').length === 6 &&
       app.statedWords(vm, 'no').length === 2,
      'YES and NO mix persists');
    let gm = {};
    for (const g of ['Alternative rock', 'Dream pop', 'Jazz'])
      gm = app.toggleExclusive(gm, g, 'tap');
    gm = app.toggleExclusive(gm, 'Metal', 'hold');
    ok(app.statedWords(gm, 'yes').length === 3 &&
       app.statedWords(gm, 'no').length === 1,
      'multiple genre YES + NO persist');
    // Recommendations react to ALL stated words, flavors included.
    const j = app.newJourney();
    j.vibes = { Dark: 'yes', spooky: 'yes', melancholy: 'yes', lonely: 'no' };
    const ctx = app.journeyContext(j, 'vibes', new Map(), []);
    ok(ctx.yesVibes.includes('Dark') && ctx.yesVibes.includes('Spooky') &&
       ctx.yesVibes.includes('Melancholy') && ctx.noVibes.includes('Lonely'),
      'journey context carries every stated mood word');
    const pool = app.recommendPool(DATA.tracks, ctx, 'new', j, []);
    ok(pool.length > 0 && pool.every(t => Number.isFinite(app.journeyScore(t, ctx))),
      'recommendations score with flavor moods stated');
  }
  // v3.1.8 inconsistent vibe taps: tap recognised on touchend with
  // generous slop; suppression scoped to the causing gesture only.
  ok(app.tapDecision(0, 60) && app.tapDecision(22, 200) &&
     app.tapDecision(26, 449), 'tap: drift up to 26px still a tap');
  ok(!app.tapDecision(27, 60) && !app.tapDecision(60, 120),
    'tap: scroll/pull distance is not a tap');
  ok(!app.tapDecision(0, 450) && !app.tapDecision(0, 700),
    'tap: hold duration is not a tap (hold = NO)');
  {
    const src = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
    ok(src.includes("document.addEventListener('touchend'") &&
       src.includes('tapDecision(dist, performance.now() - tt.t)'),
      'tap: recognised on touchend from touchstart target, not click');
    ok(src.includes('suppressClickUntil = 0; clickToken = null'),
      'tap: new pointerdown clears stale click suppression');
    ok(src.includes('Math.hypot(ev.clientX - holdStart.x'),
      'hold: movement cancels hold NO');
  }

  // v3.3.0 redesign: portal evolution, end defaults, frozen recs.
  ok(app.portalCharge([0, 0, 0]).power === 0, 'portal: empty = no charge');
  ok(app.portalCharge([8, 8, 8]).power === 1, 'portal: full arcs = full charge');
  ok(app.portalCharge([16, 4, 0]).fracs[0] === 1 &&
     app.portalCharge([16, 4, 0]).fracs[1] === 0.5,
    'portal: arcs cap at 8 per source');
  ok(!appSrc.includes('More from your library') &&
     !appSrc.includes('New for you') &&
     !appSrc.includes('END_SECTIONS') &&
     appSrc.includes("dealRowHtml('dealShelf', 'refresh reference')") &&
     appSrc.includes("dealRowHtml('dealRecs', 'refresh recommendations')") &&
     appSrc.includes('addedButtonHtml') &&
     appSrc.includes('addedModalHtml') &&
     appSrc.includes('addedButtonHtml') &&
     appSrc.includes('kickSheetHtml') &&
     appSrc.includes('addedRecommendationIds') &&
     appSrc.includes('rememberAddedRecommendation') &&
     appSrc.includes("addedButtonHtml(act === 'dealRecs' ? 'recommendations' : 'reference')") &&
     appSrc.includes('return `<div class="dealRow">${side}<button class="dealBtn"'),
    'v3.9.0 clean end: one Added LEFT of refresh buttons, context tab');
  ok(appSrc.includes('state.recByLens') &&
     appSrc.includes('function liveRedealRecs(changedLens)') &&
     appSrc.includes("add('journey'); add('song'); add(changedLens); add(state.recLens);") &&
     appSrc.includes("statementsChanged('song', true)") &&
     appSrc.includes('if (wasReference) liveRedealRecs') &&
     appSrc.includes('recLiveUpdate'),
    'v3.5.3 live recs: seed/statement change redeals ALL+Songs+changed+current, others invalidated');
  ok(JSON.stringify(app.REC_LENSES.map(x => x[1])) ===
     JSON.stringify(['ALL', 'Songs', 'Vibes', 'Genre', 'Region', 'Year']) &&
     app.lensContextTab('journey') === null &&
     app.lensContextTab('song') === 'song' &&
     app.lensContextTab('vibes') === 'vibes',
    'lenses: Journey first/full, specific lenses strictly that tab');
  ok(appSrc.includes('resetRecLensForLanding') &&
     appSrc.includes("mode: ev.target.closest('#recSection') ? 'lens' : 'tab'") &&
     appSrc.includes("data-act=\"recLens\""),
    'lenses: landing applies tab lens/ALL; swipe in recs switches lenses');
  {
    const three = app.REC_LENSES.slice(0, 3), four = app.REC_LENSES.slice(0, 4),
      five = app.REC_LENSES.slice(0, 5);
    ok(app.lensSlotPx(three, 380) === 149 &&
       app.lensSlotPx(three, 380) * 3 > 380 + 64 &&
       app.lensSlotPx(four, 380) === 112 &&
       app.lensSlotPx(five, 380) === 89 &&
       app.lensSlotPx(app.REC_LENSES, 380) === 86 &&
       app.lensSlotPx(three, 488) === 185 &&
       appSrc.includes('nearestCopy') && appSrc.includes('allNearest'),
      'v3.4.2 no visible lens repetition: slot widens for few lenses, cycle exceeds bar, duplicate copies suppressed');
  }
  {
    const jm = Object.assign(app.newJourney(), {
      countries: { Japan: 'yes', Brazil: 'yes', Korea: 'no' },
      languages: { Japanese: 'yes', Korean: 'no' },
      eras: { '80s': 'yes', '90s': 'yes', '60s': 'no' } });
    const ctx = app.journeyContext(jm, 'region', new Map(), []);
    const yearCtx = app.journeyContext(jm, 'year', new Map(), []);
    const genreCtx = app.journeyContext(jm, 'genre', new Map(), []);
    const jp = { title: 'x', artist: 'y', lang: 'Japanese',
      genres: ['City pop'], vibe: [50,50,50,50] };
    const kr = { title: 'x', artist: 'y', lang: 'Korean',
      genres: ['K-pop'], vibe: [50,50,50,50] };
    ok(ctx.yesCountries.join() === 'Japan,Brazil' &&
       ctx.noCountries.join() === 'Korea' &&
       ctx.yesEras.length === 0 &&
       yearCtx.yesEras.join() === '80s,90s' &&
       yearCtx.noEras.join() === '60s' &&
       yearCtx.yesCountries.length === 0 &&
       ctx.yesLanguages.join() === 'Japanese' &&
       ctx.noLanguages.join() === 'Korean' &&
       genreCtx.yesCountries.length === 0 &&
       genreCtx.yesLanguages.length === 0 && genreCtx.yesEras.length === 0 &&
       app.journeyScore(jp, ctx) > app.journeyScore(kr, ctx) &&
       app.journeyScore(jp, yearCtx) > app.journeyScore(kr, yearCtx) &&
       app.eraMatch(jp, '80s') === 1 &&
       app.statementMap({ country: 'Japan' }, 'countries', 'country').Japan === 'yes' &&
       !appSrc.includes('quickFilters') &&
       appSrc.includes('regionTabParts') &&
       appSrc.includes("kind === 'country'") &&
       appSrc.includes("kind === 'language'") &&
       appSrc.includes("kind === 'era'") &&
       appSrc.includes("statementsChanged(kind === 'vibe' ? 'vibes' :"),
      'v3.9.6 Region/Year split: country/language in Region, decades in Year, out of Genre, legacy migrated');
  }
  {
    /* v3.6.1 exact screenshot scenario: NO Brazil/Portuguese/Korea/
       Korean/France/Germany/Sweden/French/German/Spanish, YES Japan/
       UK/US/Japanese/English/Instrumental — no BR/KR recommendation
       in ANY lens, even with a Brazilian/Korean seed pulling hard. */
    const jx = Object.assign(app.newJourney(), {
      countries: { Japan: 'yes', UK: 'yes', US: 'yes', Brazil: 'no',
        Korea: 'no', France: 'no', Germany: 'no', Sweden: 'no' },
      languages: { Japanese: 'yes', English: 'yes', Instrumental: 'yes',
        Portuguese: 'no', Korean: 'no', French: 'no', German: 'no',
        Spanish: 'no' } });
    const banned = ['Clara Nunes', 'Sambabook', 'Nelson Cavaquinho',
      'LE SSERAFIM', 'aespa', 'BLACKPINK'];
    const seed = DATA.tracks.find(t => t.library && t.lang === 'Portuguese');
    jx.referenceIds = seed ? [seed.id] : [];
    const byId = new Map(DATA.tracks.map(t => [t.id, t]));
    let clean = true, dealtAny = false;
    for (const tab of [null, 'song', 'vibes', 'genre', 'region', 'year']) {
      const ctx = app.journeyContext(jx, tab, byId, []);
      const pool = app.recommendPool(DATA.tracks, ctx, 'new', jx);
      if (!pool.length) clean = false;
      if (pool.some(t => t.lang === 'Portuguese' || t.lang === 'Korean' ||
          banned.some(b => t.artist.includes(b)))) clean = false;
      const dealt = app.dealRanked(pool, [], 9, () => 0.5);
      if (dealt.length) dealtAny = true;
      if (dealt.some(t => t.lang === 'Portuguese' || t.lang === 'Korean'))
        clean = false;
    }
    const clara = DATA.tracks.find(t => t.artist === 'Clara Nunes' && !t.library);
    const aespa = DATA.tracks.find(t => t.artist === 'aespa' && !t.library);
    const ctxAll = app.journeyContext(jx, null, byId, []);
    ok(clean && dealtAny && clara && aespa &&
       app.regionFencedOut(clara, ctxAll) &&
       app.regionFencedOut(aespa, ctxAll) &&
       app.journeyContext(jx, 'song', byId, []).noCountries.includes('Brazil') &&
       app.journeyContext(jx, 'genre', byId, []).noLanguages.includes('Korean'),
      'v3.6.1 Region NO hard fence: screenshot scenario, zero BR/KR recs every lens');
    const jEra = Object.assign(app.newJourney(), { eras: { '80s': 'no' } });
    const ctxEra = app.journeyContext(jEra, null, new Map(), []);
    ok(app.regionFencedOut({ title: 'x', artist: 'y', lang: 'English',
         genres: ['City pop'], year: 1984, vibe: [50,50,50,50] }, ctxEra) &&
       !app.regionFencedOut({ title: 'x', artist: 'y', lang: 'English',
         genres: ['Pop'], year: 2015, vibe: [50,50,50,50] }, ctxEra),
      'v3.6.1 NO year hard fence by release year');
  }
  {
    /* v3.6.2 exact screenshot scenario, corrected semantics:
       Andrew had NO YES at all — white chips are neutral, struck
       chips are NO (Brazil/Korea/France, Portuguese/Korean/French/
       Spanish). Epifania "o relógio me desperta" (Lo-fi, was
       lang:null) dealt anyway because unknown tags passed the NO
       fence. Fix is language inference/retags so NO Portuguese
       fences her — NOT a YES allowlist. YES emphasizes, NO
       excludes, neutral stays. */
    const jz = Object.assign(app.newJourney(), {
      countries: { Brazil: 'no', Korea: 'no', France: 'no' },
      languages: { Portuguese: 'no', Korean: 'no', French: 'no',
        Spanish: 'no' } });
    const byId = new Map(DATA.tracks.map(t => [t.id, t]));
    const epi = DATA.tracks.find(t => t.artist === 'Epifania' &&
      !t.library);
    let clean = true, pools = {};
    for (const tab of [null, 'region', 'year', 'song', 'vibes', 'genre']) {
      const ctx = app.journeyContext(jz, tab, byId, []);
      const pool = app.recommendPool(DATA.tracks, ctx, 'new', jz);
      pools[tab || 'ALL'] = pool.length;
      if (!pool.length) clean = false;
      if (pool.some(t => app.effectiveLang(t) === 'Portuguese' ||
          app.effectiveLang(t) === 'Korean' ||
          /epifania/i.test(t.artist))) clean = false;
    }
    const ctxRegion = app.journeyContext(jz, 'region', byId, []);
    /* YES emphasizes only: unknown and mismatched tracks are NOT
       fenced by a YES, and score no less than neutral; a match
       scores more. */
    const jYes = Object.assign(app.newJourney(), {
      countries: { Japan: 'yes' }, languages: { Japanese: 'yes' },
      eras: { '80s': 'yes' } });
    const ctxYes = app.journeyContext(jYes, 'region', byId, []);
    const ctxNeutral = app.journeyContext(app.newJourney(), 'region',
      byId, []);
    const unknown = { title: 'Zerøx', artist: 'Adam & The Ants',
      genres: ['Pop'], lang: null, year: 2015, vibe: [50,50,50,50] };
    const mismatch = { title: 'Black Star', artist: 'Radiohead',
      genres: ['Shoegaze'], lang: 'English', vibe: [50,50,50,50] };
    const match = { title: 'プラスチック・ラブ', artist: 'Mariya Takeuchi',
      genres: ['City pop'], lang: 'Japanese', year: 1984,
      vibe: [50,50,50,50] };
    const bach = DATA.tracks.find(t => !t.library &&
      /Well-Tempered/.test(t.title));
    ok(clean && epi && epi.lang === 'Portuguese' &&
       app.effectiveLang(epi) === 'Portuguese' &&
       app.regionFencedOut(epi, ctxRegion) &&
       app.inferTitleLang('o relógio me desperta', 'Epifania') ===
         'Portuguese' &&
       app.inferTitleLang('Sente o Tambor (LoFi)', 'Caio, Epifania') ===
         'Portuguese' &&
       app.inferTitleLang('Saudades do Tempo', 'Maneva') ===
         'Portuguese' &&
       app.effectiveLang(unknown) === null &&
       !app.regionFencedOut(unknown, ctxYes) &&
       !app.regionFencedOut(mismatch, ctxYes) &&
       !app.regionFencedOut(bach, ctxYes) &&
       app.journeyScore(match, ctxYes) >
         app.journeyScore(match, ctxNeutral) &&
       app.journeyScore(mismatch, ctxYes) ===
         app.journeyScore(mismatch, ctxNeutral) &&
       app.journeyScore(unknown, ctxYes) ===
         app.journeyScore(unknown, ctxNeutral) &&
       pools.ALL > 100,
      'v3.6.2 YES emphasizes / NO excludes: no-YES screenshot, Epifania fenced by NO Portuguese, unknown/mismatch stay, pool ' +
        JSON.stringify(pools));
  }
  ok(appSrc.includes('lensSlotOffset') &&
     appSrc.includes('toggleLensReveal') &&
     appSrc.includes('lensRevealed = true') &&
     appSrc.includes('data-act="lensBar"') &&
     appSrc.includes('tint-') &&
     appSrc.includes('setLensDragX') &&
     appSrc.includes('screwedFilter') &&
     appSrc.includes('centerLens') &&
     appSrc.includes('lensCandidateLens') &&
     appSrc.includes('lensLabel') && !appSrc.includes('lensFixedLabel'),
    'v3.3.12: landing revealed, Journey fixed center, filters screw/unscrew infinite carousel, per-lens labels, tap tabs area reveals again');
  ok(app.lensCandidateLens('journey', -86, 0) === 'song' &&
     app.lensCandidateLens('journey', -172, 0) === 'vibes' &&
     app.lensCandidateLens('journey', -258, 0) === 'genre' &&
     app.lensCandidateLens('song', -200, 0) === 'genre' &&
     app.lensCandidateLens('journey', 86, 0) === 'year' &&
     app.lensCandidateLens('vibes', -20, 0) === 'vibes' &&
     app.lensCandidateLens('vibes', -20, -0.8) === 'genre' &&
     appSrc.includes('fromPositions') &&
     appSrc.includes('refresh reference') &&
     appSrc.includes('refresh recommendations') &&
     !appSrc.includes('Deal more'),
    'v3.3.12: continuous lens candidate passes filters, refresh buttons renamed');
  {
    const jm = Object.assign(app.newJourney(), {
      referenceIds: ['a','b'], vibes: { Dark: 'yes', Bright: 'no' },
      genres: { Jazz: 'yes' }, eras: { '80s': 'yes' },
      years: { '1984': 'yes' }, name: 'dark night', imageLabels: ['dreamy'] });
    const mat = app.lensMaterial(jm, []);
    ok(mat.song === 2 && mat.vibes === 2 && mat.genre === 1 &&
       mat.region === 0 && mat.year === 2 && mat.name >= 1 && mat.image === 1,
      'v3.3.13 lens material counts per dimension: ' + JSON.stringify(mat));
    const empty = app.lensMaterial(app.newJourney(), []);
    ok(Object.values(empty).every(n => n === 0) &&
       app.allRingGradient(empty).includes('#f2f5f7'),
      'v3.3.13 no material: all zero, ring plain white');
    const ring = app.allRingGradient({ song: 1, vibes: 1, genre: 2, name: 0, image: 0 });
    ok(ring.includes('#ffc37f 0deg 90deg') &&
       ring.includes('#b79cff 90deg 180deg') &&
       ring.includes('#7fd4c1 180deg 360deg') &&
       !ring.includes('#ff9ec4'),
      'v3.3.13 proportional ring segments: ' + ring);
    ok(app.lensCandidateLens('journey', -61, 0, 61) === 'song' &&
       app.lensCandidateLens('journey', -122, 0, 61) === 'vibes' &&
       app.lensCandidateLens('journey', -183, 0, 61) === 'genre' &&
       appSrc.includes('restCycling') && !appSrc.includes('noMaterial') &&
       appSrc.includes('--allRing'),
      'rest swipe highlight cycles at revealed spacing, ring wired');
  }
  ok(appSrc.includes('cameraLens') && appSrc.includes('filterGlass') &&
     appSrc.includes('lensFocusIn') &&
     !appSrc.includes('lensFlipIn') &&
     appSrc.includes("if (mode === 'lens' || mode === 'tab') return;") &&
     !appSrc.includes("'.recLensBody' : '.tabPanel"),
    'v3.3.9: camera lens + colored filters; lens swipe moves filters only, grid refocuses (no flip)');
  ok(!appSrc.includes("data-act=\"layer\"") &&
     !appSrc.includes('finalBtn') && !appSrc.includes('portalTop'),
    'no layer toggle, no top playlist button');
  ok(appSrc.includes('isRecContext') &&
     appSrc.includes('Later only on recommendations'),
    'Later only on recommendations');
  {
    const filtered = app.allRingGradient(
      { song: 1, vibes: 1, genre: 2, name: 0, image: 0 }, 'vibes');
    ok(filtered.includes('#b79cff 90deg 180deg') &&
       filtered.includes('#4a4a52 0deg 90deg') &&
       filtered.includes('#4a4a52 180deg 360deg') &&
       !filtered.includes('#ffc37f') && !filtered.includes('#7fd4c1'),
      'v3.3.15 filter on: ring only filtered color, others gray: ' + filtered);
    ok(appSrc.includes('portalMixGradient') && appSrc.includes('portalMixGradient') &&
       appSrc.includes('portalArtUntil') &&
       appSrc.includes('journeyReturnPanel') &&
       appSrc.includes('lensGhost') && appSrc.includes('[-cyclePx, 0, cyclePx]') &&
       appSrc.includes('finalRowsEl.scrollTop') &&
       !appSrc.includes("['discoverSong',") &&
       !appSrc.includes("['build', 'Build a playlist'") &&
       !appSrc.includes("['discover', 'Discover'") &&
       !appSrc.includes("['label', 'Label'"),
      'v3.3.15 portal energy/transient art, return panel, endless ghosts, playlist overscroll, Navigation cleaned');
  }
  {
    const cssSrc = fs.readFileSync(__dirname + '/styles.css', 'utf8');
    ok(!cssSrc.includes('animation-fill-mode:both') &&
       !cssSrc.includes('animation-fill-mode:forwards') &&
       cssSrc.includes('animation-fill-mode:backwards') &&
       cssSrc.includes('.lensBar.lensDragging .lensPill.screwIn') &&
       cssSrc.includes('.lensBar.lensDragging .lensPill.carouselMove'),
      'v3.3.16 centered lens drag: no forwards fill overriding finger-follow transforms');
  }
  {
    const onlySong = app.existingLenses(
      { song: 2, vibes: 0, genre: 0, name: 0, image: 0 });
    const withGenre = app.existingLenses(
      { song: 2, vibes: 0, genre: 1, name: 0, image: 0 });
    ok(onlySong.length === 0 &&
       app.existingLenses({}).length === 0 &&
       JSON.stringify(withGenre.map(x => x[0])) ===
         JSON.stringify(['journey', 'song', 'genre']) &&
       app.lensCandidateLens('journey', -86, 0, 86, withGenre) === 'song' &&
       app.lensCandidateLens('genre', -86, 0, 86, withGenre) === 'journey' &&
       app.lensRelativeSlot('song', 'journey', withGenre) === 1 &&
       app.lensRelativeSlot('journey', 'song', withGenre) === -1 &&
       JSON.stringify(app.lensRevealedOffsets(withGenre.slice(0, 2))) ===
         JSON.stringify([-30.5, 37.5]) &&
       app.newJourney().addedTabs.join() === 'song,vibes,genre,region,year' &&
       !appSrc.includes('addTabMenu') && !appSrc.includes('tabBorn') &&
       appSrc.includes('hasContent') &&
       appSrc.includes('lensBorn') &&
       appSrc.includes('syncLensAvailability'),
      'v3.9.6 lenses only after non-song material; five reference tabs visible, Name/Image hidden, filled content, no +');
  }
  {
    /* v3.9.2 reference tab rest cycle + swipe-down lens */
    ok(app.refTabCandidate('song', -61, 0) === 'vibes' &&
       app.refTabCandidate('song', -122, 0) === 'genre' &&
       app.refTabCandidate('vibes', -183, 0) === 'year' &&
       app.refTabCandidate('year', -61, 0) === 'song' &&
       app.refTabCandidate('song', 61, 0) === 'year' &&
       app.refTabCandidate('genre', -20, 0) === 'genre' &&
       app.refTabCandidate('genre', -20, -0.8) === 'region',
      'v3.9.2 tab rest cycle: continuous highlight wraps both ways');
    const lenses = app.existingLenses(
      { song: 1, vibes: 1, genre: 0, region: 0, name: 0, image: 0 });
    ok(app.lensForRefTab('vibes', lenses) === 'vibes' &&
       app.lensForRefTab('song', lenses) === 'song' &&
       app.lensForRefTab('genre', lenses) === 'journey' &&
       app.lensForRefTab('vibes', []) === 'journey' &&
       appSrc.includes('applyRecLensForLanding') &&
       appSrc.includes('pillBar.classList.toggle') &&
       appSrc.includes('restCycling'),
      'v3.9.2 swipe down: tab lens when available, else ALL');
  }
  ok(!appSrc.includes('layoutThreads') && !appSrc.includes('magicDots') &&
     !appSrc.includes('peekHead') && !appSrc.includes('id="threads"') &&
     !appSrc.includes('id="stack"') &&
     appSrc.includes('allTrackLabel') &&
     appSrc.includes('fromAllLabelPos'),
    'v3.4.5 no threads/dots/stack; ALL label floats in track');
  // v3.3.1: Song pill contains layers, pull-refresh Navigation-only,
  // interior containment.
  ok(appSrc.includes('journeyPillBar') && appSrc.includes('songLayersOpen') &&
     !appSrc.includes('class="tabs"'),
    'pill bar replaces top tabs; Song pill unfolds layers');
  // v3.3.2: no back/end buttons outside final playlist; every tab
  // Setup/Reference/Recommendations with scrollable interior;
  // tab-like swipe on all tabs.
  ok(!appSrc.includes('‹ Navigation') && !appSrc.includes('‹ Journey') &&
     appSrc.includes('endJourneyFinal'),
    'no Navigation/Journey back buttons; End journey only in PLAYLIST');
  ok(appSrc.includes('vibesTabParts') && appSrc.includes('genreTabParts') &&
     appSrc.includes('regionTabParts') && appSrc.includes('yearTabParts') &&
     appSrc.includes('tabScroll') && appSrc.includes('interiorCanScroll'),
    'all tabs Setup/Reference parts + interior scroll with overscroll panels');
  ok(appSrc.includes('previewSwipePill') && appSrc.includes('setTabContentX') &&
     !appSrc.includes('animateJourneyX'),
    'swipe feels like tabs: pill preview, content slides in place');
  ok(appSrc.includes('allowPullRefresh') &&
     appSrc.includes("state.view.kind === 'navigation'"),
    'pull-to-refresh allowed in Navigation only');
  ok(appSrc.includes('seedAddAll') && appSrc.includes('seedClear') &&
     appSrc.includes('addedToggle') && appSrc.includes('addedAddAll') &&
     appSrc.includes('addedClear') && appSrc.includes('finalRemove'),
    'seeds/added sheets toggle + add/remove all; final row remove');
  {
    const css = require('fs').readFileSync(__dirname + '/styles.css', 'utf8');
    ok(css.includes('html,body{overscroll-behavior:none}') &&
       css.includes('body.finalMode{overflow:hidden') &&
       css.includes('.dealRow{display:flex') &&
       css.includes('.refBtn{flex:none') && css.includes('.addedBtn{') &&
       css.includes('.seedRow{display:flex'),
      'overscroll lock + final containment in CSS');
    ok(css.includes('[data-reorder-item].dragging{position:fixed') &&
       css.includes('#finalWrap .playlistBox') &&
       !/^\.dragging\{/m.test(css),
      'reorder dragging class scoped; final panel never goes fixed');
  }
/* v3.4.3 Spotify playlist export: PKCE + mock create/add batches. */
(async () => {
  ok(app.SPOTIFY_EXPORT_SCOPES ===
     'playlist-modify-private playlist-modify-public' &&
     app.SPOTIFY_EXPORT_REDIRECT ===
       'https://unders0und.github.io/song-finder/',
    'export scopes + exact redirect URI');
  ok(app.spotifyExportName('  Rainy night  ') === 'Rainy night' &&
     app.spotifyExportName('', new Date(2026, 11, 30, 12)) ===
       'Active Listening 2026-12-30' &&
     app.spotifyExportName('   ', new Date(2026, 11, 30, 12)) ===
       'Active Listening 2026-12-30',
    'export name: journey name, else Active Listening date');
  ok(JSON.stringify(app.chunkIds([1,2,3,4,5], 2)) ===
     JSON.stringify([[1,2],[3,4],[5]]) &&
     app.chunkIds(Array.from({length:250},(_,i)=>i)).map(x=>x.length)
       .join() === '100,100,50',
    'export batches of 100');
  /* RFC 7636 appendix B vector. */
  const challenge = await app.pkceChallenge(
    'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk');
  ok(challenge === 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    'PKCE S256 challenge matches RFC 7636 vector');
  const authUrl = new URL(app.buildSpotifyAuthUrl('cid123',
    app.SPOTIFY_EXPORT_REDIRECT, challenge, 'stateXYZ'));
  ok(authUrl.origin + authUrl.pathname ===
       'https://accounts.spotify.com/authorize' &&
     authUrl.searchParams.get('client_id') === 'cid123' &&
     authUrl.searchParams.get('response_type') === 'code' &&
     authUrl.searchParams.get('redirect_uri') ===
       'https://unders0und.github.io/song-finder/' &&
     authUrl.searchParams.get('code_challenge_method') === 'S256' &&
     authUrl.searchParams.get('code_challenge') === challenge &&
     authUrl.searchParams.get('state') === 'stateXYZ' &&
     authUrl.searchParams.get('scope') === app.SPOTIFY_ALL_SCOPES,
    'auth URL: PKCE + combined sync/export scopes + exact redirect');
  /* Mock Spotify: token exchange, create private, add 205 in 3 batches,
     one 429 on the first add retried after Retry-After. */
  const calls = [];
  let addAttempts = 0;
  const mockFetch = (url, opts) => {
    calls.push({ url: String(url), opts: opts || {} });
    const json = (status, body, headers) => Promise.resolve({
      ok: status >= 200 && status < 300, status: status,
      headers: { get: k => (headers || {})[k] || null },
      json: () => Promise.resolve(body) });
    if (String(url).includes('accounts.spotify.com/api/token'))
      return json(200, { access_token: 'tok', expires_in: 3600 });
    if (String(url).endsWith('/v1/me/playlists'))
      return json(201, { id: 'pl123',
        external_urls: { spotify: 'https://open.spotify.com/playlist/pl123' } });
    if (String(url).includes('/v1/playlists/pl123/items')) {
      addAttempts++;
      if (addAttempts === 1) return json(429, {}, { 'Retry-After': '1' });
      return json(201, { snapshot_id: 'snap' });
    }
    return json(404, {});
  };
  const auth = await app.exchangeSpotifyCode(mockFetch, 'cid123',
    app.SPOTIFY_EXPORT_REDIRECT, 'codeABC', 'verifierXYZ');
  ok(auth.token === 'tok' && auth.expiresAt > Date.now(),
    'token exchange returns token + expiry');
  const tokenCall = calls[0];
  ok(tokenCall.opts.method === 'POST' &&
     String(tokenCall.opts.body).includes('grant_type=authorization_code') &&
     String(tokenCall.opts.body).includes('code_verifier=verifierXYZ') &&
     String(tokenCall.opts.body).includes('client_id=cid123'),
    'token exchange body: code + verifier + client, no secret');
  const ids205 = Array.from({ length: 205 }, (_, i) => 'track' + i);
  const progress = [];
  const result = await app.exportPlaylistToSpotify({
    fetchFn: mockFetch, token: auth.token, name: '', isPublic: false,
    ids: ids205.concat('track0'), /* dupe dropped, order kept */
    date: new Date(2026, 11, 30, 12),
    sleepFn: () => Promise.resolve(),
    onProgress: (label, frac) => progress.push([label, frac]) });
  const create = calls.find(c => c.url.endsWith('/v1/me/playlists'));
  const adds = calls.filter(c =>
    c.url.includes('/v1/playlists/pl123/items') &&
    JSON.parse(c.opts.body).uris.length);
  ok(result.id === 'pl123' && result.added === 205 &&
     result.url === 'https://open.spotify.com/playlist/pl123' &&
     result.name === 'Active Listening 2026-12-30',
    'mock export result: id/url/added/name');
  ok(create && create.opts.method === 'POST' &&
     JSON.parse(create.opts.body).public === false &&
     JSON.parse(create.opts.body).name === 'Active Listening 2026-12-30' &&
     create.opts.headers.Authorization === 'Bearer tok',
    'create playlist: POST /me/playlists, private by default');
  ok(adds.length === 4 && /* 1 rate-limited attempt + 3 batches */
     JSON.parse(adds[1].opts.body).uris.length === 100 &&
     JSON.parse(adds[2].opts.body).uris.length === 100 &&
     JSON.parse(adds[3].opts.body).uris.length === 5 &&
     JSON.parse(adds[1].opts.body).uris[0] === 'spotify:track:track0' &&
     JSON.parse(adds[3].opts.body).uris[4] === 'spotify:track:track204',
    'add items: batches 100/100/5 in order, 429 retried');
  ok(progress.length >= 4 && progress[progress.length - 1][1] === 1,
    'export progress reaches done');
  /* Public + journey name; plain errors. */
  const pub = await app.exportPlaylistToSpotify({
    fetchFn: mockFetch, token: 'tok', name: 'Rainy night',
    isPublic: true, ids: ['a', 'b'], sleepFn: () => Promise.resolve() });
  const creates = calls.filter(c => c.url.endsWith('/v1/me/playlists'));
  ok(pub.added === 2 &&
     JSON.parse(creates[creates.length - 1].opts.body).public === true &&
     JSON.parse(creates[creates.length - 1].opts.body).name === 'Rainy night',
    'export public + journey name honored');
  let emptyErr = '';
  try {
    await app.exportPlaylistToSpotify({ fetchFn: mockFetch,
      token: 'tok', ids: [] });
  } catch (e) { emptyErr = e.message; }
  ok(/empty/.test(emptyErr), 'empty playlist export rejected plainly');
  let err403 = '';
  try {
    await app.exportPlaylistToSpotify({
      fetchFn: () => Promise.resolve({ ok: false, status: 403,
        headers: { get: () => null }, json: () => Promise.resolve({}) }),
      token: 'tok', ids: ['a'], sleepFn: () => Promise.resolve() });
  } catch (e) { err403 = e.message; }
  ok(/403/.test(err403) && /allowlist/.test(err403) &&
     /Tell Andrew to add you/.test(err403),
    '403 error plain: not allowlisted, tell Andrew to add you');
  ok(appSrc.includes("BAKED_SPOTIFY_CLIENT_ID = 'ebede73c8bca4e62b11c906ff7a6cc6b'") &&
     !appSrc.includes('clientIdSetupHtml') &&
     !appSrc.includes('Paste Client ID') &&
     !appSrc.includes('Spotify for Developers'),
    'v3.5.2 baked Client ID, setup screen removed');
  ok(appSrc.includes('openExport') && appSrc.includes('exportSheetHtml') &&
     appSrc.includes('handleSpotifyReturn') &&
     appSrc.includes('SS_SPOTIFY_PENDING') &&
     appSrc.includes("data-act=\"copyLinks\""),
    'v3.4.3 export sheet + OAuth return restore; Copy links remains');
  /* v3.5.0 proper Spotify sync: pagination, enrichment merge,
     no snapshot leak, generic candidate fence. */
  /* v3.7.0 genre catalog: Spotify raw strings source of truth,
     invented fallback only when empty, inclusion >=3 liked or
     >=3 candidate, orphans closest, YES emphasizes / NO excludes. */
  const gTracks = [];
  for (let i = 0; i < 4; i++) gTracks.push({ id: 'gl' + i, title: 'L' + i,
    artist: 'A', saved: true, library: true, genres: ['Post-punk', 'Goth'],
    spotifyGenres: ['post-punk', 'darkwave'] });
  for (let i = 0; i < 3; i++) gTracks.push({ id: 'gc' + i, title: 'C' + i,
    artist: 'B', genres: ['Metal'], spotifyGenres: ['alternative metal'] });
  gTracks.push({ id: 'gfb', title: 'FB', artist: 'C', saved: true,
    library: true, genres: ['Shoegaze'], spotifyGenres: [] });
  gTracks.push({ id: 'gsearch', title: 'S', artist: 'D', genres: [],
    spotifyGenres: ['zeuhl'] });
  const gCat = app.genreCatalog(gTracks, []);
  ok(app.trackGenreKeys(gTracks[0]).join() === 'post-punk,darkwave' &&
     app.trackGenreKeys(gTracks[7]).join() === 'shoegaze',
    'v3.7.0 raw Spotify genres win, invented tags fallback only when empty');
  ok(gCat.popularLibrary.includes('post-punk') &&
     !('popularOverall' in gCat) &&
     gCat.groups.some(g => g.label === 'Punk' &&
       g.genres.includes('darkwave')) &&
     gCat.groups.some(g => g.label === 'Metal' &&
       g.genres.includes('alternative metal')) &&
     gCat.byKey.get('alternative metal').external === true &&
     gCat.byKey.get('post-punk').external === false &&
     !gCat.groups.some(g => g.genres.includes('zeuhl')) &&
     gCat.all.some(e => e.name === 'zeuhl'),
    'v3.8.0 catalog: Popular in your library merged (no overall), external shade flag, orphan darkwave in Punk, zeuhl search-only');
  /* v3.8.0 Based on your picks: matching + recommended per tab,
     darkwave surfaces beside goth though never co-occurring. */
  const gothPick = { id: 'gp1', title: 'Bela', artist: 'Bauhaus',
    saved: true, library: true, genres: ['Goth'],
    spotifyGenres: ['goth', 'post-punk'], lang: 'English', year: 1982,
    vibe: [55, 92, 15, 55], situations: ['Night drive'] };
  const based = app.basedOnPicks([gothPick], gCat);
  ok(based && based.genres.matching.includes('goth') &&
     based.genres.recommended.includes('darkwave') &&
     app.similarGenres(gCat, 'goth', 6).includes('darkwave'),
    'v3.8.0 Based genres: goth matching, darkwave recommended');
  ok(based.vibes.matching.length >= 3 &&
     based.region.languages.matching.includes('English') &&
     based.year.eras.matching.includes('80s') &&
     based.year.eras.recommended.includes('70s') &&
     based.year.years.matching.includes('1982') &&
     based.year.years.recommended.includes('1981') &&
     based.year.years.recommended.includes('1983') &&
     !based.region.countries.matching.includes('UK') &&
     based.region.countries.recommended.includes('UK') &&
     based.name.names.length >= 2 &&
     app.basedOnPicks([], gCat) === null,
    'v3.8.0 Based vibes/region/name from picks; no picks = no section');
  /* v3.8.1 Popular in your library + not-in-library shade on
     Vibes / Region / Year, mirroring Genre. */
  const vTracks = [];
  for (let i = 0; i < 4; i++) vTracks.push({ id: 'vl' + i, title: 'V' + i,
    artist: 'A', saved: true, library: true, genres: ['Indie rock'],
    vibe: [55, 50, 65, 80], situations: ['Night drive'] });
  for (let i = 0; i < 3; i++) vTracks.push({ id: 'vc' + i, title: 'E' + i,
    artist: 'B', genres: ['Pop'], vibe: [60, 10, 98, 92],
    situations: ['Shower'] });
  const vCat = app.vibeCatalog(vTracks);
  ok(vCat.popularLibrary.includes('driving') &&
     vCat.byWord.get('driving').external === false &&
     vCat.byWord.get('euphoric').external === true &&
     vCat.byWord.get('euphoric').candidate >= 3,
    'v3.8.1 vibe catalog: Popular in your library, euphoric not-in-library');
  /* v3.9.6 specific years: exact/adjacent/decade scoring, NO exact
     known year only, catalog groups + Popular specific years. */
  {
    const jy = Object.assign(app.newJourney(), {
      years: { '1984': 'yes', '1990': 'no' } });
    const yCtx = app.journeyContext(jy, 'year', new Map(), []);
    const rCtx = app.journeyContext(jy, 'region', new Map(), []);
    const t84 = { title: 'a', artist: 'x', lang: 'English',
      genres: ['Pop'], year: 1984, vibe: [50,50,50,50] };
    const t85 = { ...t84, year: 1985 };
    const t90 = { ...t84, year: 1990 };
    const tUnknown = { title: 'b', artist: 'y', lang: 'English',
      genres: ['City pop'], vibe: [50,50,50,50] };
    const neutral = app.journeyContext(app.newJourney(), 'year', new Map(), []);
    ok(yCtx.yesYears.join() === '1984' && yCtx.noYears.join() === '1990' &&
       rCtx.yesYears.length === 0 && rCtx.noYears.includes('1990') &&
       app.SPECIFIC_YEARS.includes('1984') &&
       app.decadeOfYear(1984) === '80s' &&
       app.decadeOfYear(2015) === '2010s' &&
       app.yearMatch(t84, '1984') === 1 &&
       app.yearMatch(t85, '1984') === 0.5 &&
       app.journeyScore(t84, yCtx) > app.journeyScore(t85, yCtx) &&
       app.journeyScore(t85, yCtx) > app.journeyScore(t84, neutral) &&
       app.regionFencedOut(t90, yCtx) &&
       !app.regionFencedOut(tUnknown, yCtx) &&
       app.existingLenses(app.lensMaterial(jy, []))
         .some(([k]) => k === 'year') &&
       app.existingLenses({ song: 0, vibes: 0, genre: 0, region: 0,
         year: 0, name: 3, image: 2 }).length === 0,
      'v3.9.6 specific years: YES exact>adjacent, NO exact known only, Year lens, Name/Image no lens');
    const yTracks = [];
    for (let i = 0; i < 4; i++) yTracks.push({ id: 'y' + i,
      title: 'Y' + i, artist: 'A', saved: true, library: true,
      genres: ['City pop'], lang: 'Japanese', year: 1984,
      vibe: [50,50,50,50] });
    const rCat = app.regionCatalog(yTracks);
    ok(rCat.popularYear.some(e => e.kind === 'year' && e.word === '1984') &&
       rCat.popularYear.some(e => e.kind === 'era' && e.word === '80s') &&
       !rCat.popularRegion.some(e => e.kind === 'era' || e.kind === 'year') &&
       rCat.regionSections.map(x => x.title).join() === 'COUNTRY,LANGUAGE' &&
       rCat.yearSections.map(x => x.title).join() === 'DECADES' &&
       rCat.yearGroups.some(g => g.title === '80s' &&
         g.words.includes('1984')) &&
       rCat.byKindWord.get('year:1984').external === false &&
       rCat.byKindWord.get('year:1900').external === true,
      'v3.9.6 Year catalog: Popular decades+specific, decade groups, external shade');
  }
  /* v3.9.1 Vibes screen: external extra words incl. chill shaded,
     never in Popular; proximity neighbors keep expanding. */
  ok(app.VIBE_EXTERNAL_WORDS.includes('chill') &&
     app.VIBE_EXTERNAL_WORDS.includes('hazy') &&
     app.VIBE_EXTERNAL_WORDS.includes('liminal') &&
     vCat.byWord.get('chill').external === true &&
     vCat.byWord.get('hazy').external === true &&
     !vCat.popularLibrary.includes('chill') &&
     app.VIBE_GROUP_ROWS.some(([dim, words]) =>
       dim === 'Energy' && words.includes('chill') &&
       words.includes('hazy') && words.includes('ethereal')) &&
     app.similarVibes('dreamy', 6).includes('chill') &&
     app.similarVibes('dreamy', 6).includes('hazy') &&
     app.similarVibes('chill', 6).includes('mellow') &&
     app.similarVibes('hazy', 6).includes('shimmering') &&
     app.vibeDisplayWord('Dreamy') === 'dreamy' &&
     app.vibeDisplayWord('CHILL') === 'chill' &&
     app.vibeMatch(vTracks[0], 'Chill') > 0,
    'v3.9.1 external vibes incl chill shaded, proximity neighbors');
  const dreamyPick = { id: 'dp1', title: 'D', artist: 'A', saved: true,
    library: true, genres: ['Dream pop'], lang: 'English',
    vibe: [92, 45, 45, 35], situations: ['Shower'] };
  const basedDreamy = app.basedOnPicks([dreamyPick], gCat);
  ok(basedDreamy.vibes.recommended.includes('chill') ||
     basedDreamy.vibes.recommended.includes('hazy'),
    'v3.9.1 Based vibes recommend external chill/hazy: ' +
    basedDreamy.vibes.recommended.join(','));
  const rTracks = [];
  for (let i = 0; i < 3; i++) rTracks.push({ id: 'rl' + i, title: 'R' + i,
    artist: 'A', saved: true, library: true, genres: ['Japanese indie'],
    lang: 'Japanese', year: 1982 });
  for (let i = 0; i < 3; i++) rTracks.push({ id: 'rc' + i, title: 'K' + i,
    artist: 'B', genres: ['K-pop'], lang: 'Korean', year: 2021 });
  const rCat = app.regionCatalog(rTracks);
  ok(rCat.popularLibrary.some(e => e.kind === 'country' && e.word === 'Japan') &&
     rCat.popularLibrary.some(e => e.kind === 'language' && e.word === 'Japanese') &&
     rCat.popularLibrary.some(e => e.kind === 'era' && e.word === '80s') &&
     rCat.byKindWord.get('country:Korea').external === true &&
     rCat.byKindWord.get('language:Korean').external === true &&
     rCat.byKindWord.get('country:Italy').external === true &&
     rCat.sections.map(x => x.title).join('/') === 'COUNTRY/LANGUAGE/DECADES' &&
     rCat.sections[0].words.indexOf('Japan') <
       rCat.sections[0].words.indexOf('Korea'),
    'v3.8.1 region catalog: Popular per kind, Korea/Italy not-in-library after library');
  const nCat = app.nameCatalog(
    ['Dreamy shower', 'Goth shower', 'Cyberpunk night', 'Liked Songs'],
    gCat, vCat, rCat);
  ok(nCat.popularWords[0] === 'shower' &&
     nCat.externalNames.length >= 3 &&
     nCat.externalNames.every(n =>
       !nCat.existingNames.has(n.toLowerCase())) &&
     nCat.styleNames.includes('Dreamy shower'),
    'v3.8.1 name catalog: Popular name words, external ideas not existing names');
  ok(app.similarGenres(gCat, 'post-punk').includes('darkwave') &&
     app.genreGroupOf('shoegaze') === 'Rock' &&
     app.genreGroupOf('new wave') === 'Punk' &&
     app.genreGroupOf('alternative metal') === 'Metal',
    'v3.7.0 similar by co-occurrence, orphans closest group');
  ok(app.genreMatchScore(gTracks[4], 'alternative metal') === 100 &&
     app.genreMatchScore({ genres: ['Metal'] }, 'alternative metal') === 70 &&
     app.genreFencedOut(gTracks[4], { noGenres: ['alternative metal'] }) &&
     !app.genreFencedOut(gTracks[0], { noGenres: ['alternative metal'] }) &&
     app.genreScore(gTracks[0], ['post-punk']) >
       app.genreScore(gTracks[4], ['post-punk']),
    'v3.7.0 YES emphasizes, NO excludes exact + mapped family');
  const gPool = app.recommendPool(
    [...gTracks, { id: 'gnew', title: 'New PP', artist: 'E',
      genres: [], spotifyGenres: ['post-punk'] }],
    { yesVibes: [], noVibes: [], yesGenres: [], noGenres: ['post-punk'],
      picks: [], yesCountries: [], noCountries: [], yesLanguages: [],
      noLanguages: [], yesEras: [], noEras: [] }, 'new', {});
  ok(!gPool.some(t => t.id === 'gnew'),
    'v3.7.0 NO genre hard-fences recommendations');
  ok(app.SPOTIFY_SYNC_SCOPES ===
     'user-library-read playlist-read-private playlist-read-collaborative' &&
     app.SPOTIFY_ALL_SCOPES.includes(app.SPOTIFY_SYNC_SCOPES) &&
     app.SPOTIFY_ALL_SCOPES.includes(app.SPOTIFY_EXPORT_SCOPES),
    'sync scopes + combined sync/export login');
  const snapTracks = [
    { id: 'known1', title: 'Known', artist: 'Known Artist', saved: true,
      library: true, genres: ['Dream pop'], lang: 'Japanese',
      vibe: [91, 42, 43, 44], situations: ['Shower'] },
    { id: 'removed1', title: 'Removed Andrew Song', artist: 'Andrew Only',
      saved: true, library: true, genres: ['Metal'], lang: 'English',
      vibe: [1,2,3,4], situations: [] },
    { id: 'cand1', title: 'Generic Candidate', artist: 'Candidate Artist',
      genres: ['Shoegaze'], lang: 'English', vibe: [88,55,40,45],
      situations: ['Zoning out'] },
    { id: 'candDup', title: 'Same Song', artist: 'Sister Artist',
      genres: ['Pop'], lang: 'English', vibe: [50,22,92,78],
      situations: [] },
  ];
  const rawTrack = (id, title, artistId, artist, year) => ({
    id, name: title, type: 'track', explicit: false,
    artists: [{ id: artistId, name: artist }],
    album: { name: title + ' Album', release_date: (year || 2024) + '-01-01' },
  });
  const syncCalls = [];
  const syncFetch = url => {
    const u = String(url); syncCalls.push(u);
    const json = (status, body, headers) => Promise.resolve({
      ok: status >= 200 && status < 300, status,
      headers: { get: k => (headers || {})[k] || null },
      json: () => Promise.resolve(body) });
    if (u.endsWith('/v1/me'))
      return json(200, { id: 'sister123', display_name: 'Sister' });
    if (u.includes('/v1/me/tracks?limit=50'))
      return json(200, { total: 2,
        next: 'https://api.spotify.com/v1/me/tracks?offset=1&limit=50',
        items: [{ track: rawTrack('known1', 'Known', 'aKnown', 'Known Artist', 1999) }] });
    if (u.includes('/v1/me/tracks?offset=1'))
      return json(200, { total: 2, next: null,
        items: [{ track: rawTrack('new1', 'Noite de Amor', 'aNew', 'Nova Voz', 1987) }] });
    if (u.includes('/v1/me/playlists?limit=50'))
      return json(200, { total: 2,
        next: 'https://api.spotify.com/v1/me/playlists?offset=1&limit=50',
        items: [{ id: 'pl1', name: 'dreamy shower lo-fi' }] });
    if (u.includes('/v1/me/playlists?offset=1'))
      return json(200, { total: 2, next: null,
        items: [{ id: 'plGone', name: 'Unavailable' }] });
    if (u.includes('/playlists/pl1/items'))
      return json(200, { total: 2, next: null, items: [
        { item: rawTrack('new1', 'Noite de Amor', 'aNew', 'Nova Voz', 1987) },
        { track: rawTrack('same1', 'Same Song', 'aSis', 'Sister Artist', 2020) },
      ] });
    if (u.includes('/playlists/plGone/items')) return json(403, {});
    if (u.includes('/v1/artists?ids=')) return json(403, {});
    if (u.endsWith('/v1/artists/aNew'))
      return json(200, { id: 'aNew', genres: ['bossa nova', 'dream pop'] });
    if (u.endsWith('/v1/artists/aSis'))
      return json(200, { id: 'aSis', genres: ['synth-pop', 'dance pop'] });
    if (u.includes('/v1/artists/'))
      return json(200, { id: u.split('/').pop(), genres: [] });
    return json(404, {});
  };
  const syncProgress = [];
  const synced = await app.importSpotifyLibrary({
    fetchFn: syncFetch, token: 'tok', snapshotTracks: snapTracks,
    now: '2026-12-31T12:00:00.000Z', sleepFn: () => Promise.resolve(),
    onProgress: (label, frac) => syncProgress.push([label, frac]) });
  const known = synced.tracks.find(t => t.id === 'known1');
  const fresh = synced.tracks.find(t => t.id === 'new1');
  ok(synced.userId === 'sister123' && synced.displayName === 'Sister' &&
     synced.playlists.length === 3 &&
     synced.playlists[0].trackIds.join() === 'known1,new1' &&
     synced.skippedPlaylists === 1,
    'sync import: identity, liked+playlist pagination, unavailable skipped');
  ok(syncCalls.some(u => u.endsWith('/v1/artists/aKnown')),
    'v3.7.0 sync: artist genres fetched for known snapshot tracks too, no cap/need filter');
  ok(known && known.spotifyGenres.length === 0 &&
     known.genres.join() === 'Dream pop' &&
     known.lang === 'Japanese' && known.vibe.join() === '91,42,43,44' &&
     known.situations.join() === 'Shower' && known.year === 1999,
    'sync enrichment: known snapshot tags preserved, year filled');
  ok(fresh && fresh.spotifyGenres.join() === 'bossa nova,dream pop' &&
     synced.genreCoverage && synced.genreCoverage.tracks === 3 &&
     synced.genreCoverage.withSpotifyGenres === 2,
    'v3.7.0 sync: raw Spotify genre strings stored + coverage counted');
  ok(fresh && fresh.saved && fresh.library &&
     fresh.genres.includes('Bossa nova') &&
     fresh.genres.includes('Dream pop') && fresh.lang === 'Portuguese' &&
     fresh.year === 1987 && fresh.vibe.length === 4 &&
     fresh.situations.includes('Shower'),
    'sync enrichment: new track derived genres/lang/vibe/situation/year');
  ok(!synced.tracks.some(t => t.id === 'removed1') &&
     syncCalls.some(u => u.includes('/playlists/pl1/items')) &&
     syncProgress[syncProgress.length - 1][1] === 1,
    'sync: removed snapshot song gone; items endpoint; progress done');
  const effective = app.mergeSyncedLibrary(
    { generated: '2026-12-29', librarySnapshot: '2026-12-28',
      catalogGenerated: '2026-12-29',
      playlists: [{ id: 'spotify:playlist:andrew', name: 'Andrew Playlist',
        trackIds: ['removed1'] }],
      tracks: snapTracks }, synced);
  ok(effective.playlists.every(p => p.name !== 'Andrew Playlist') &&
     !effective.tracks.some(t => t.id === 'removed1') &&
     effective.tracks.some(t => t.id === 'cand1' && !t.saved && !t.library),
    'synced boot: no Andrew playlist/song leak; generic candidate retained');
  const effFence = app.libraryFence(effective.tracks);
  ok(app.isGenuinelyNew(effective.tracks.find(t => t.id === 'cand1'), effFence) &&
     !app.isGenuinelyNew(effective.tracks.find(t => t.id === 'candDup'), effFence),
    'candidate fence vs synced library by title+artist');
  ok(appSrc.includes('welcomeConnect') &&
     appSrc.includes('activeListeningSyncedLibraryV1') &&
     appSrc.includes("accountKeySuffix") &&
     appSrc.includes('Disconnect & clear synced library') &&
     appSrc.includes('syncStatusLabel'),
    'v3.5.0 welcome + sync sheet + per-account state wired');
  console.log(checks + ' checks, ' + failures + ' failures');
  process.exit(failures ? 1 : 0);
})().catch(e => {
  console.log('FAIL: export async tests threw', e && e.stack || e);
  console.log(checks + ' checks, ' + (failures + 1) + ' failures');
  process.exit(1);
});
