'use strict';
/* Song Finder — "Let's build your profile tonight"
   Vibes+genres (one screen) -> Tonight shelf / pick songs / playlist+artist seeds,
   as many as he can) -> 5 NEW picks (never in his library) + 5 picks from
   his library only, same five angles each.
   Pure logic is exported for node tests; browser UI runs only in a document. */

const VIBE_DEFS = [
  // name, target [dreamy, dark, bright, energy], genre affinities, situations
  ['Dreamy',    [92,45,45,35], ['Dream pop','Shoegaze','Ambient'], ['Shower','Zoning out']],
  ['Dark',      [55,92,15,55], ['Post-punk','Goth','Metal','Trip-hop'], ['Night drive']],
  ['Bright',    [45,15,95,70], ['Pop','City pop','J-pop','K-pop'], ['Shower']],
  ['Energetic', [30,40,80,97], ['Punk','Garage rock','Metal','Funk'], ['Shower']],
  ['Chill',     [75,30,60,30], ['Lo-fi','Bossa nova','Ambient','Reggae'], ['Zoning out','Shower']],
  ['Melancholy',[70,75,25,40], ['Dream pop','Post-punk','Folk'], ['Night drive']],
  ['Groovy',    [45,25,85,80], ['Funk','Soul','Disco','City pop'], ['Shower']],
  ['Heavy',     [25,80,30,92], ['Metal','Hard rock','Punk'], ['Guitar inspiration']],
  ['Floating',  [96,35,55,25], ['Ambient','Dream pop','Shoegaze'], ['Zoning out']],
  ['Nostalgic', [70,45,60,45], ['City pop','Classic rock','MPB','Folk'], ['Night drive']],
  ['Angry',     [15,80,35,98], ['Punk','Metal','Hard rock'], ['Guitar inspiration']],
  ['Calm',      [85,25,55,18], ['Ambient','Classical','Folk','Bossa nova'], ['Zoning out']],
  ['Romantic',  [80,30,70,45], ['Soul','R&B','Bossa nova','City pop'], ['Night drive']],
  ['Lonely',    [65,85,18,35], ['Post-punk','Folk','Dream pop'], ['Night drive']],
  ['Euphoric',  [60,10,98,92], ['Pop','Electronic','K-pop','Disco'], ['Shower']],
  ['Mysterious',[75,85,20,45], ['Trip-hop','Goth','Ambient','Psychedelic'], ['Night drive']],
  ['Warm',      [70,20,80,50], ['Soul','MPB','Bossa nova','Folk'], ['Shower']],
  ['Cold',      [60,75,25,40], ['Post-punk','Electronic','Ambient','Goth'], ['Night drive']],
  ['Rainy',     [80,60,30,35], ['Jazz','Lo-fi','Dream pop','Bossa nova'], ['Zoning out']],
  ['Sunny',     [50,8,98,75],  ['Reggae','Samba','Pop','Surf rock'], ['Shower']],
  ['Night',     [75,80,25,50], ['Trip-hop','Synthwave','Post-punk','Electronic'], ['Night drive']],
  ['Morning',   [60,15,90,60], ['Folk','MPB','Jazz','Pop'], ['Shower']],
  ['Driving',   [55,50,65,80], ['Synthwave','Indie rock','Electronic','Classic rock'], ['Night drive']],
  ['Raw',       [25,60,50,90], ['Garage rock','Punk','Blues'], ['Guitar inspiration']],
  ['Polished',  [55,25,85,65], ['Pop','City pop','Electronic','R&B'], ['Shower']],
  ['Weird',     [70,60,50,65], ['Psychedelic','Electronic','Alternative rock','Vocaloid'], ['Zoning out']],
  ['Cozy',      [80,25,65,35], ['Folk','Lo-fi','Jazz','MPB'], ['Zoning out']],
  ['Playful',   [50,15,92,82], ['Vocaloid','J-pop','Funk','Samba'], ['Shower']],
];
const VIBES = VIBE_DEFS.map(v => v[0]);
const VIBE_BY_NAME = Object.fromEntries(VIBE_DEFS.map(v => [v[0], { target: v[1], genres: v[2], situations: v[3] }]));

const GENRES = ['Shoegaze','Dream pop','Japanese indie','J-pop','City pop','Vocaloid',
  'Post-punk','Goth','New wave','Indie rock','Alternative rock','Garage rock','Punk',
  'Hard rock','Metal','Classic rock','Surf rock','Psychedelic','Jangle pop',
  'Brazilian rock','MPB','Bossa nova','Samba','Jazz','Blues','Folk','Country',
  'Soul','Funk','Disco','R&B','Hip-hop','Electronic','Synthwave','Ambient',
  'Trip-hop','Lo-fi','Pop','K-pop','Classical','Reggae'];

/* Similarity groups for the picking screens (approved preview 2026-12-28).
   Every vibe/genre appears exactly once; order here is display order. */
const VIBE_GROUPS = [
  ['Soft & dreamy', ['Dreamy','Floating','Chill','Calm','Cozy','Rainy']],
  ['Dark & moody', ['Dark','Melancholy','Lonely','Mysterious','Cold','Night']],
  ['Bright & sunny', ['Bright','Sunny','Morning','Euphoric','Playful','Polished']],
  ['Warm & tender', ['Warm','Romantic','Nostalgic']],
  ['Groove & motion', ['Groovy','Driving','Energetic']],
  ['Edge & intensity', ['Heavy','Angry','Raw','Weird']],
];
const GENRE_GROUPS = [
  ['Japanese', ['Japanese indie','J-pop','City pop','Vocaloid']],
  ['Dreamy & indie rock', ['Shoegaze','Dream pop','Jangle pop','Indie rock','Alternative rock','Psychedelic','Surf rock']],
  ['Punk & dark', ['Post-punk','Goth','New wave','Garage rock','Punk']],
  ['Heavy & classic rock', ['Hard rock','Metal','Classic rock','Blues']],
  ['Brazilian & roots', ['Brazilian rock','MPB','Bossa nova','Samba','Folk','Country','Reggae']],
  ['Soul, groove & pop', ['Jazz','Soul','Funk','Disco','R&B','Hip-hop','Pop','K-pop']],
  ['Electronic & calm', ['Electronic','Synthwave','Trip-hop','Lo-fi','Ambient','Classical']],
];

const RELATED = {
  'Shoegaze':['Dream pop','Japanese indie'], 'Dream pop':['Shoegaze','Ambient','Japanese indie'],
  'Japanese indie':['J-pop','Dream pop','Shoegaze'], 'J-pop':['City pop','Vocaloid','Japanese indie','Pop'],
  'City pop':['J-pop','Funk','Japanese indie'], 'Vocaloid':['J-pop','Electronic','Japanese indie'],
  'Post-punk':['Goth','New wave','Indie rock'], 'Goth':['Post-punk','New wave'],
  'New wave':['Post-punk','Synthwave','Indie rock'], 'Indie rock':['Alternative rock','Garage rock','Jangle pop'],
  'Alternative rock':['Indie rock','Garage rock','Psychedelic'], 'Garage rock':['Indie rock','Punk','Surf rock'],
  'Punk':['Garage rock','Hard rock','Alternative rock'], 'Hard rock':['Metal','Classic rock','Garage rock'],
  'Metal':['Hard rock','Punk'], 'Classic rock':['Hard rock','Blues','Folk'],
  'Surf rock':['Garage rock','Psychedelic'], 'Psychedelic':['Alternative rock','Dream pop','Surf rock'],
  'Jangle pop':['Indie rock','Dream pop'], 'Brazilian rock':['MPB','Alternative rock','Reggae'],
  'MPB':['Bossa nova','Samba','Brazilian rock'], 'Bossa nova':['MPB','Jazz','Samba'],
  'Samba':['MPB','Bossa nova'], 'Jazz':['Bossa nova','Lo-fi','Soul','Funk'],
  'Blues':['Garage rock','Soul','Classic rock'], 'Folk':['Country','Ambient','MPB'],
  'Country':['Folk','Blues'], 'Soul':['Funk','R&B','Disco'], 'Funk':['Soul','Disco','R&B'],
  'Disco':['Funk','Soul','Pop'], 'R&B':['Soul','Pop','Hip-hop'],
  'Hip-hop':['Lo-fi','Funk','R&B'], 'Electronic':['Synthwave','Ambient','Trip-hop'],
  'Synthwave':['Electronic','New wave'], 'Ambient':['Electronic','Classical','Dream pop'],
  'Trip-hop':['Electronic','Ambient','Hip-hop'], 'Lo-fi':['Hip-hop','Jazz','Ambient'],
  'Pop':['J-pop','K-pop','R&B'], 'K-pop':['Pop','R&B'], 'Classical':['Ambient','Folk'],
  'Reggae':['Soul','Funk','Brazilian rock'],
};

const ARTIST_GENRES = [
  [/^rei\b|rei,/, ['Japanese indie','Garage rock','Indie rock']],
  [/smiths/, ['Indie rock','Jangle pop','Post-punk']],
  [/die antwoord/, ['Hip-hop','Electronic']],
  [/jack white|white stripes|raconteurs/, ['Garage rock','Blues','Alternative rock']],
  [/o rappa/, ['Brazilian rock','Reggae','Funk']],
  [/the cure/, ['Post-punk','Goth','New wave']],
  [/royal blood/, ['Hard rock','Garage rock','Alternative rock']],
  [/namitape|madobe/, ['Dream pop','Vocaloid','Japanese indie']],
  [/arctic monkeys/, ['Indie rock','Garage rock','Alternative rock']],
  [/jadu heart/, ['Dream pop','Indie rock']],
  [/franz ferdinand/, ['Indie rock','New wave','Post-punk']],
  [/daft punk/, ['Electronic','Funk','Disco']],
  [/los hermanos/, ['Brazilian rock','MPB','Indie rock']],
  [/grimes/, ['Electronic','Pop','Dream pop']],
  [/kinokoteikoku/, ['Shoegaze','Japanese indie','Dream pop']],
  [/james supercave/, ['Indie rock','Dream pop']],
  [/queens of the stone age/, ['Hard rock','Alternative rock']],
  [/tame impala/, ['Psychedelic','Indie rock','Electronic']],
  [/black sabbath/, ['Metal','Hard rock','Classic rock']],
  [/dire straits/, ['Classic rock','Blues']],
  [/death from above/, ['Garage rock','Punk','Hard rock']],
  [/legião urbana|legiao urbana/, ['Brazilian rock','Post-punk','Alternative rock']],
  [/led zeppelin/, ['Hard rock','Blues','Classic rock']],
  [/alcione/, ['Samba','MPB','Soul']],
  [/jobim|joão gilberto|joao gilberto|astrud gilberto/, ['Bossa nova','Jazz','MPB']],
  [/^muse$/, ['Alternative rock','Hard rock']],
  [/yeule/, ['Dream pop','Electronic','Ambient']],
  [/engenheiros/, ['Brazilian rock','Alternative rock']],
  [/charlie brown jr/, ['Brazilian rock','Punk','Reggae']],
  [/pixies/, ['Alternative rock','Indie rock','Punk']],
  [/fontaines/, ['Post-punk','Indie rock']],
  [/the strokes/, ['Garage rock','Indie rock']],
  [/sambomaster/, ['Japanese indie','Punk','Indie rock']],
  [/red hot chili peppers/, ['Funk','Alternative rock','Hard rock']],
  [/^chic$/, ['Funk','Soul','Disco']],
  [/the weeknd/, ['R&B','Pop','Electronic']],
  [/fall out boy/, ['Punk','Pop','Alternative rock']],
  [/the killers/, ['Indie rock','New wave','Alternative rock']],
  [/deftones/, ['Metal','Shoegaze','Alternative rock']],
  [/zz top/, ['Blues','Hard rock','Classic rock']],
  [/cory wong/, ['Funk','Jazz']],
  [/himalayas/, ['Alternative rock','Hard rock']],
  [/the midnight/, ['Synthwave','Electronic']],
  [/kiko loureiro/, ['Metal','Jazz']],
  [/timbalada/, ['Samba','MPB']],
  [/elton john/, ['Pop','Classic rock']],
  [/takanaka/, ['City pop','Jazz','Funk']],
  [/milo korbenski/, ['Post-punk','Indie rock','Surf rock']],
  [/pitty/, ['Brazilian rock','Alternative rock']],
  [/kasane teto|hatsune miku/, ['Vocaloid','J-pop']],
  [/fishmans/, ['Japanese indie','Dream pop','Psychedelic']],
  [/hitsujibungaku/, ['Japanese indie','Dream pop','Indie rock']],
  [/slowdive|my bloody valentine|cocteau twins|mazzy star|beach house|diiv/, ['Shoegaze','Dream pop']],
  [/ichiko aoba/, ['Japanese indie','Dream pop','Folk','Ambient']],
  [/portishead|massive attack/, ['Trip-hop','Electronic','Dream pop']],
  [/joy division/, ['Post-punk','New wave','Goth']],
  [/siouxsie/, ['Post-punk','Goth','New wave']],
  [/interpol/, ['Post-punk','Indie rock']],
  [/tim maia|jorge ben/, ['MPB','Soul','Funk','Samba']],
  [/elis regina|chico buarque|gonzaguinha/, ['MPB','Bossa nova','Samba']],
  [/anri|taeko onuki|mariya takeuchi|miki matsubara/, ['City pop','J-pop']],
  [/kirinji|cero|mei semones/, ['Japanese indie','City pop','Jazz']],
  [/9lana/, ['Vocaloid','Japanese indie','J-pop']],
  [/chromatics|desire/, ['Electronic','Synthwave','Dream pop']],
  [/dua lipa/, ['Pop','Disco','Funk']],
  [/newjeans/, ['K-pop','Pop','R&B']],
  [/nujabes/, ['Lo-fi','Hip-hop','Jazz']],
];

function expandGenres(track) {
  const out = new Set();
  for (const g of track.genres || []) {
    if (g === 'Brazilian') { out.add('MPB'); out.add('Brazilian rock'); }
    else if (g === 'Electronic night') { out.add('Electronic'); out.add('Synthwave'); }
    else if (g === 'Guitar rock') { out.add('Indie rock'); out.add('Alternative rock'); }
    else if (g === 'Dreamy Vocaloid') { out.add('Vocaloid'); out.add('Dream pop'); }
    else out.add(g);
  }
  const artist = (track.artist || '').toLowerCase();
  for (const [re, gs] of ARTIST_GENRES) if (re.test(artist)) gs.forEach(g => out.add(g));
  if (track.lang === 'Japanese') out.add('Japanese indie');
  if (track.lang === 'Portuguese') out.add('MPB');
  if (track.lang === 'Korean') out.add('K-pop');
  return [...out].filter(g => GENRES.includes(g));
}

function norm(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function vibeDist(a, b) {
  let s = 0; for (let i = 0; i < 4; i++) s += (a[i] - b[i]) * (a[i] - b[i]);
  return Math.sqrt(s);
}
function vibeMatch(track, vibeName) {
  const def = VIBE_BY_NAME[vibeName]; if (!def) return 0;
  let score = 100 - vibeDist(track.vibe || [50,50,50,50], def.target) / 2;
  const gs = track._genres || expandGenres(track);
  if (def.genres.some(g => gs.includes(g))) score += 12;
  if (def.situations.some(s => (track.situations || []).includes(s))) score += 6;
  return Math.max(0, Math.min(118, score));
}
function vibeScore(track, vibes) {
  if (!vibes || !vibes.length) return vibeMatch(track, 'Dreamy') * 0.6 + vibeMatch(track, 'Dark') * 0.4;
  return vibes.reduce((s, v) => s + vibeMatch(track, v), 0) / vibes.length;
}
function genreScore(track, genres) {
  if (!genres || !genres.length) return 0;
  const gs = track._genres || expandGenres(track);
  let best = 0, sum = 0;
  for (const g of genres) {
    let s = 0;
    if (gs.includes(g)) s = 100;
    else if ((RELATED[g] || []).some(r => gs.includes(r))) s = 45;
    best = Math.max(best, s); sum += s;
  }
  return best * 0.75 + (sum / genres.length) * 0.25;
}
function pickedScore(track, picks) {
  if (!picks || !picks.length) return 0;
  const gs = track._genres || expandGenres(track);
  let score = 0;
  if (picks.some(p => norm(p.artist) === norm(track.artist))) score += 42;
  const pickGenres = new Set(); picks.forEach(p => (p._genres || expandGenres(p)).forEach(g => pickGenres.add(g)));
  score += Math.min(30, gs.filter(g => pickGenres.has(g)).length * 11);
  const centroid = [0,1,2,3].map(i => picks.reduce((s,p) => s + (p.vibe||[50,50,50,50])[i], 0) / picks.length);
  score += Math.max(0, 26 - vibeDist(track.vibe || [50,50,50,50], centroid) / 4);
  if (track.lang && picks.some(p => p.lang === track.lang)) score += 8;
  const pickPlaylists = new Set(); picks.forEach(p => (p.playlists || []).forEach(x => pickPlaylists.add(x)));
  if ((track.playlists || []).some(x => pickPlaylists.has(x))) score += 10;
  const pickSit = new Set(); picks.forEach(p => (p.situations || []).forEach(x => pickSit.add(x)));
  if ((track.situations || []).some(x => pickSit.has(x))) score += 5;
  return score;
}

const CATEGORIES = [
  { key: 'vibes',        label: 'Based on your vibes' },
  { key: 'vibesPicks',   label: 'Based on your vibes + picked songs' },
  { key: 'genre',        label: 'Based on your genre(s)' },
  { key: 'genrePicks',   label: 'Based on your genre + picked songs' },
  { key: 'picks',        label: 'Based on your picked songs' },
];
function categoryScore(track, key, profile, picks, seeds) {
  const v = vibeScore(track, profile.vibes);
  const g = genreScore(track, profile.genres);
  const pk = pickedScore(track, picks);
  const sd = seeds ? seedScore(track, seeds) : 0;
  const p = (picks && picks.length && sd) ? Math.max(pk, sd) + Math.min(pk, sd) * 0.25 : Math.max(pk, sd);
  switch (key) {
    case 'vibes': return v;
    case 'vibesPicks': return 0.55 * v + 0.45 * p;
    case 'genre': return g + v * 0.02;
    case 'genrePicks': return 0.55 * g + 0.45 * p;
    case 'picks': return p;
    default: return 0;
  }
}
function whyText(track, key, profile, picks, seeds) {
  const gs = track._genres || expandGenres(track);
  const parts = [];
  if (key === 'vibes' || key === 'vibesPicks') {
    const matched = (profile.vibes || []).filter(v => vibeMatch(track, v) >= 72);
    if (matched.length) parts.push('matches your ' + matched.join(' + ').toLowerCase() + ' vibe');
    else if (profile.vibes && profile.vibes.length) parts.push('closest to your ' + profile.vibes.join(' + ').toLowerCase() + ' vibe');
    else parts.push('dreamy-dark, your usual center');
  }
  if (key === 'genre' || key === 'genrePicks') {
    const exact = (profile.genres || []).filter(g => gs.includes(g));
    const related = (profile.genres || []).filter(g => !exact.includes(g) && (RELATED[g] || []).some(r => gs.includes(r)));
    if (exact.length) parts.push(exact.join(' + '));
    else if (related.length) parts.push('next to ' + related.join(' + ') + ' (' + gs.slice(0,2).join(', ') + ')');
    else if (profile.genres && profile.genres.length) parts.push(gs.slice(0,2).join(' + '));
  }
  if (key === 'vibesPicks' || key === 'genrePicks' || key === 'picks') {
    const sameArtist = picks.find(p => norm(p.artist) === norm(track.artist));
    const pickGenres = new Set(); picks.forEach(p => (p._genres || expandGenres(p)).forEach(g => pickGenres.add(g)));
    const shared = gs.filter(g => pickGenres.has(g));
    if (sameArtist) parts.push('same artist as your pick “' + sameArtist.title + '”');
    else if (shared.length) parts.push('shares ' + shared.slice(0,2).join(' + ') + ' with your picks');
    else if (seeds && seeds.hasSeeds && seeds.seedNames && seeds.seedNames.length)
      parts.push('close to your seed “' + seeds.seedNames[0] + '”');
    else parts.push('close in mood to your picks');
  }
  if (!parts.length) parts.push(gs.slice(0,2).join(' + ') || 'from your profile');
  return parts.join(' · ');
}

function enrichTracks(data) {
  const plNames = new Map();
  (data.playlists || []).forEach(pl => (pl.trackIds || []).forEach(id => {
    if (!plNames.has(id)) plNames.set(id, []);
    plNames.get(id).push(pl.name);
  }));
  return data.tracks.map(t => Object.assign({}, t, {
    url: t.url || 'https://open.spotify.com/track/' + t.id,
    playlists: t.playlists || plNames.get(t.id) || [],
    _genres: t._genres || expandGenres(t),
    _search: t._search || norm(t.title + ' ' + t.artist),
  }));
}
/* His own songs, already narrowed by the vibes/genres he picked, best
   matches first — so song picking starts from a short list instead of
   5,391 tracks. Ranking reuses the same genre/vibe scores as the
   recommendations (genre tags + artist map + language; vibe vectors
   where tagged). Genres picked: only exact/related genre matches are
   shown, vibes rank within them. Vibes only: only strong vibe matches
   (>= 80, above the neutral score untagged tracks get). Neither picked:
   empty — the UI asks him to pick vibes/genres first. */
function profileFiltered(tracks, profile) {
  const vibes = (profile && profile.vibes) || [];
  const genres = (profile && profile.genres) || [];
  if (!vibes.length && !genres.length) return [];
  return tracks
    .filter(t => t.saved || t.library)
    .map(t => {
      const g = genreScore(t, genres);
      const v = vibeScore(t, vibes);
      const score = genres.length && vibes.length ? 0.6 * g + 0.4 * v
        : genres.length ? g + v * 0.02 : v;
      return { track: t, score, genre: g, vibe: v };
    })
    .filter(x => genres.length ? x.genre > 0 : x.vibe >= 80)
    .sort((a, b) => b.score - a.score || a.track.title.localeCompare(b.track.title))
    .map(x => x.track);
}
function buildResults(data, profile, feedback) {
  const tracks = enrichTracks(data);
  const byId = new Map(tracks.map(t => [t.id, t]));
  const picks = (profile.pickIds || []).map(id => byId.get(id)).filter(Boolean);
  const seeds = seedInfo(data, profile);
  const pickIds = new Set(profile.pickIds || []);
  const skipped = (feedback && feedback.skippedIds) || new Set();
  const kept = (feedback && feedback.keptIds) || new Set();
  const libraryIds = new Set();
  tracks.forEach(t => { if (t.saved || t.library) libraryIds.add(t.id); });
  (data.playlists || []).forEach(pl => (pl.trackIds || []).forEach(id => libraryIds.add(id)));

  // Score every track once (vibe/genre/picks), derive the five category
  // scores, and cache each ranked list so rerolls are instant even with
  // thousands of library tracks.
  const scored = tracks
    .filter(t => !pickIds.has(t.id) && !skipped.has(t.id))
    .map(t => {
      const v = vibeScore(t, profile.vibes);
      const g = genreScore(t, profile.genres);
      const pk0 = pickedScore(t, picks);
      const sd = seedScore(t, seeds);
      const pk = (picks.length && sd) ? Math.max(pk0, sd) + Math.min(pk0, sd) * 0.25 : Math.max(pk0, sd);
      const bonus = kept.has(t.id) ? 6 : 0;
      return { track: t, scores: {
        vibes: v + bonus, vibesPicks: 0.55 * v + 0.45 * pk + bonus,
        genre: g + v * 0.02 + bonus, genrePicks: 0.55 * g + 0.45 * pk + bonus,
        picks: pk + bonus } };
    });
  const rankedCache = new Map();
  // Section is a hard source restriction, never a preference: 'new' cards
  // can only ever draw tracks outside his library (not liked, not in any
  // playlist), 'library' cards only tracks inside it. No fallback between
  // the two — a thin new-candidate pool rerolls within itself.
  function ranked(key, section, exclude) {
    const cacheKey = key + '|' + section;
    if (!rankedCache.has(cacheKey)) {
      rankedCache.set(cacheKey, scored
        .filter(x => section === 'library'
          ? libraryIds.has(x.track.id)
          : !libraryIds.has(x.track.id))
        .map(x => ({ track: x.track, score: x.scores[key] }))
        .sort((a, b) => b.score - a.score || a.track.title.localeCompare(b.track.title)));
    }
    return rankedCache.get(cacheKey).filter(x => !exclude.has(x.track.id));
  }
  const chosen = new Set();
  const sections = [
    { key: 'new', title: 'Your 5 picks' },
    { key: 'library', title: '5 from your library' },
  ];
  const results = [];
  for (const section of sections) {
    for (const cat of CATEGORIES) {
      const top = ranked(cat.key, section.key, chosen)[0];
      if (!top) continue;
      chosen.add(top.track.id);
      results.push({
        section: section.key, sectionTitle: section.title, category: cat.key,
        label: cat.label, track: top.track, score: top.score,
        why: whyText(top.track, cat.key, profile, picks, seeds), shownIds: [top.track.id],
      });
    }
  }
  return { results, picks, seeds, libraryCount: libraryIds.size, libraryIds, _ranked: ranked,
    skipHistory: [], skippedIds: new Set(skipped) };
}
function rerollResult(built, profile, index) {
  const card = built.results[index]; if (!card) return null;
  const exclude = new Set(built.results.map(r => r.track.id));
  card.shownIds.forEach(id => exclude.add(id));
  // A skipped song stays out of every card until Back brings it back.
  (built.skippedIds || []).forEach(id => exclude.add(id));
  const top = built._ranked(card.category, card.section, exclude)[0];
  if (!top) return null;
  card.track = top.track; card.score = top.score;
  card.why = whyText(top.track, card.category, profile, built.picks, built.seeds);
  card.shownIds.push(top.track.id);
  return card;
}

/* Skip + Back (undo). Skipping records the exact card state so Back can
   restore that song even after further rerolls/skips, in reverse order. */
function skipResult(built, profile, index, feedback, playlistIds) {
  const card = built.results[index]; if (!card) return null;
  const entry = {
    index, track: card.track, why: card.why, score: card.score,
    wasKept: !!(feedback && feedback.keptIds.has(card.track.id)),
    playlistIndex: playlistIds ? playlistIds.indexOf(card.track.id) : -1,
  };
  if (!built.skippedIds) built.skippedIds = new Set();
  if (!built.skipHistory) built.skipHistory = [];
  built.skippedIds.add(card.track.id);
  if (feedback) {
    feedback.skippedIds.add(card.track.id);
    feedback.keptIds.delete(card.track.id);
  }
  if (playlistIds && entry.playlistIndex >= 0) playlistIds.splice(entry.playlistIndex, 1);
  if (!rerollResult(built, profile, index)) {
    // No replacement available: undo the skip entirely, keep the song.
    built.skippedIds.delete(card.track.id);
    if (feedback) {
      feedback.skippedIds.delete(card.track.id);
      if (entry.wasKept) feedback.keptIds.add(card.track.id);
    }
    if (playlistIds && entry.playlistIndex >= 0) {
      playlistIds.splice(Math.min(entry.playlistIndex, playlistIds.length), 0, card.track.id);
    }
    return null;
  }
  entry.replacementId = card.track.id;
  built.skipHistory.push(entry);
  return entry;
}
function backSkip(built, profile, feedback, playlistIds, index) {
  const history = built.skipHistory || [];
  let pos = history.length - 1;
  if (typeof index === 'number') {
    pos = -1;
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].index === index) { pos = i; break; }
    }
  }
  if (pos < 0) return null;
  const [entry] = history.splice(pos, 1);
  const card = built.results[entry.index];
  const displaced = card.track;
  // Undo the feedback penalty first, so rerolls below may use the song.
  if (built.skippedIds) built.skippedIds.delete(entry.track.id);
  if (feedback) {
    feedback.skippedIds.delete(entry.track.id);
    if (entry.wasKept) feedback.keptIds.add(entry.track.id);
  }
  if (playlistIds && entry.playlistIndex >= 0 && !playlistIds.includes(entry.track.id)) {
    playlistIds.splice(Math.min(entry.playlistIndex, playlistIds.length), 0, entry.track.id);
  }
  card.track = entry.track; card.why = entry.why; card.score = entry.score;
  // Distinctness safeguard: if another card somehow shows the restored
  // song, move that card on (or swap it the displaced song as a fallback).
  const otherIdx = built.results.findIndex((r, i) => i !== entry.index && r.track.id === entry.track.id);
  if (otherIdx >= 0 && !rerollResult(built, profile, otherIdx)) {
    const other = built.results[otherIdx];
    other.track = displaced;
    other.why = whyText(displaced, other.category, profile, built.picks, built.seeds);
    if (!other.shownIds.includes(displaced.id)) other.shownIds.push(displaced.id);
  }
  return entry;
}

/* In-page playlist being built with Keep. Ordered, deduped track ids. */
function addToPlaylist(playlistIds, id) {
  if (!playlistIds.includes(id)) playlistIds.push(id);
  return playlistIds;
}
function addAllToPlaylist(playlistIds, ids) {
  ids.forEach(id => addToPlaylist(playlistIds, id));
  return playlistIds;
}
function removeFromPlaylist(playlistIds, id) {
  const i = playlistIds.indexOf(id);
  if (i >= 0) playlistIds.splice(i, 1);
  return playlistIds;
}


/* ---- Playlist / artist seeds -------------------------------------------
   A seed is a whole playlist or an artist, picked instead of (or besides)
   individual songs. Seeds influence the picks-based angles through the
   genres / vibes / artists of the songs they contain. */
function seedInfo(data, profile) {
  const tracks = enrichTracks(data);
  const byId = new Map(tracks.map(t => [t.id, t]));
  const playlistIds = (profile && profile.seedPlaylistIds) || [];
  const artists = (profile && profile.seedArtists) || [];
  const seedTracks = [];
  const seen = new Set();
  const memberIds = new Set();
  for (const pid of playlistIds) {
    const pl = (data.playlists || []).find(p => p.id === pid);
    if (!pl) continue;
    for (const id of pl.trackIds || []) {
      memberIds.add(id);
      if (!seen.has(id) && byId.has(id)) { seen.add(id); seedTracks.push(byId.get(id)); }
    }
  }
  const seedNames = [...playlistIds.map(pid => { const pl=(data.playlists||[]).find(x=>x.id===pid); return pl?pl.name:null; }).filter(Boolean), ...artists];
  const artistNorms = new Set(artists.map(norm));
  for (const t of tracks) {
    if ((t.saved || t.library) && artistNorms.has(norm(t.artist)) && !seen.has(t.id)) {
      seen.add(t.id); seedTracks.push(t);
    }
  }
  const genreCounts = new Map();
  seedTracks.forEach(t => (t._genres || expandGenres(t)).forEach(g =>
    genreCounts.set(g, (genreCounts.get(g) || 0) + 1)));
  const topGenres = [...genreCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
  const centroid = seedTracks.length
    ? [0,1,2,3].map(i => seedTracks.reduce((s, t) => s + (t.vibe || [50,50,50,50])[i], 0) / seedTracks.length)
    : null;
  return { seedTracks, memberIds, artistNorms, topGenres, centroid, seedNames,
    hasSeeds: playlistIds.length > 0 || artists.length > 0 };
}
function seedScore(track, info) {
  if (!info || !info.hasSeeds || !info.seedTracks.length) return 0;
  const gs = track._genres || expandGenres(track);
  let score = 0;
  if (info.artistNorms.has(norm(track.artist))) score += 42;
  else if (info.seedTracks.some(t => norm(t.artist) === norm(track.artist))) score += 30;
  score += Math.min(30, gs.filter(g => info.topGenres.includes(g)).length * 11);
  if (info.centroid) score += Math.max(0, 26 - vibeDist(track.vibe || [50,50,50,50], info.centroid) / 4);
  if (info.memberIds.has(track.id)) score += 10;
  return score;
}

/* ---- Tonight shelf ------------------------------------------------------
   Deal ~9 of his own songs matching the profile: ranked pool, weighted
   variety so Shuffle feels fresh, max 2 per artist, never a picked song.
   rng is injectable for tests. */
function shelfDeal(tracks, profile, excludeIds, rng, count) {
  const n = count || 9;
  const rand = rng || Math.random;
  const exclude = new Set(excludeIds || []);
  let pool = profileFiltered(tracks, profile || {});
  if (!pool.length) {
    // No vibes/genres picked: deal from liked songs so the shelf still works.
    pool = tracks.filter(t => t.saved);
    if (!pool.length) pool = tracks.filter(t => t.library);
  }
  pool = pool.filter(t => !exclude.has(t.id));
  const windowSize = Math.min(pool.length, Math.max(n * 8, 60));
  const windowPool = pool.slice(0, windowSize).map((t, i) => ({ t, w: 1 / (1 + i / 12) }));
  const dealt = [];
  const artistCount = new Map();
  while (dealt.length < n && windowPool.length) {
    const total = windowPool.reduce((s, x) => s + x.w, 0);
    let r = rand() * total, idx = 0;
    while (idx < windowPool.length - 1 && (r -= windowPool[idx].w) > 0) idx++;
    const [pick] = windowPool.splice(idx, 1);
    const a = norm(pick.t.artist);
    if ((artistCount.get(a) || 0) >= 2 && windowPool.length > n) continue;
    artistCount.set(a, (artistCount.get(a) || 0) + 1);
    dealt.push(pick.t);
  }
  return dealt;
}

/* ---- Saved tonight profiles (localStorage round-trip) ------------------ */
function profileLabel(p) {
  const bits = [...(p.vibes || []).slice(0, 2), ...(p.genres || []).slice(0, 2)];
  const seeds = (p.pickIds || []).length + (p.seedPlaylistIds || []).length + (p.seedArtists || []).length;
  const base = bits.length ? bits.join(' · ') : 'Open profile';
  return seeds ? base + ' · ' + seeds + ' seed' + (seeds === 1 ? '' : 's') : base;
}
function serializeProfile(state, now) {
  const p = {
    id: 'p' + (now || Date.now()),
    vibes: [...(state.vibes || [])], genres: [...(state.genres || [])],
    pickIds: [...(state.pickIds || [])],
    seedPlaylistIds: [...(state.seedPlaylistIds || [])],
    seedArtists: [...(state.seedArtists || [])],
    createdAt: now || Date.now(),
  };
  p.name = profileLabel(p);
  return p;
}
function parseSavedProfiles(raw) {
  let arr = raw;
  if (typeof raw === 'string') { try { arr = JSON.parse(raw); } catch (e) { return []; } }
  if (!Array.isArray(arr)) return [];
  const strArr = v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
  return arr.filter(p => p && typeof p === 'object').map(p => {
    const out = {
      id: typeof p.id === 'string' ? p.id : 'p' + Math.random(),
      vibes: strArr(p.vibes).filter(v => VIBES.includes(v)),
      genres: strArr(p.genres).filter(g => GENRES.includes(g)),
      pickIds: strArr(p.pickIds),
      seedPlaylistIds: strArr(p.seedPlaylistIds),
      seedArtists: strArr(p.seedArtists),
      createdAt: typeof p.createdAt === 'number' ? p.createdAt : 0,
    };
    out.name = typeof p.name === 'string' && p.name ? p.name : profileLabel(out);
    return out;
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { VIBES, GENRES, VIBE_GROUPS, GENRE_GROUPS, CATEGORIES, expandGenres, vibeScore, genreScore,
    pickedScore, categoryScore, profileFiltered, buildResults, rerollResult, skipResult, backSkip,
    addToPlaylist, addAllToPlaylist, removeFromPlaylist, whyText, norm, enrichTracks,
    seedInfo, seedScore, shelfDeal, profileLabel, serializeProfile, parseSavedProfiles };
}

/* ---------------- Browser UI (v2.0) ----------------
   One button system: primary 56px in the fixed bottom bar (one per screen,
   never moves), secondary 52px, danger pink-outlined + confirm sheet,
   chips 48px, card actions 4 fixed equal slots (Back disabled, never
   vanished), Back 48px top-left. Updates happen in place where feasible
   so nothing jumps under the finger; scroll is preserved on re-render. */
if (typeof document !== 'undefined') {
  const tracks = enrichTracks(DATA);
  const byId = new Map(tracks.map(t => [t.id, t]));
  const liked = tracks.filter(t => t.saved);
  const libraryTracks = tracks.filter(t => t.saved || t.library);
  const newCount = tracks.filter(t => !t.saved && !t.library).length;
  const artistList = (() => {
    const m = new Map();
    libraryTracks.forEach(t => m.set(t.artist, (m.get(t.artist) || 0) + 1));
    return [...m.entries()].map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  })();

  const state = {
    screen: 'home', vibes: new Set(), genres: new Set(), pickIds: [],
    seedPlaylistIds: [], seedArtists: [],
    tab: 'shelf', openPlaylist: null, query: '', showCount: 60,
    shelfIds: [], built: null, profile: null, listenIndex: 0,
    savedProfiles: [], confirm: null, notice: '',
  };
  let feedback = { keptIds: new Set(), skippedIds: new Set() };
  try {
    const raw = JSON.parse(localStorage.getItem('songFinderFeedback') || '{}');
    feedback = { keptIds: new Set(raw.kept || []), skippedIds: new Set(raw.skipped || []) };
  } catch (e) { /* fresh start */ }
  let playlistIds = [];
  try {
    const rawPl = JSON.parse(localStorage.getItem('songFinderPlaylist') || 'null');
    playlistIds = Array.isArray(rawPl) ? rawPl.filter(id => byId.has(id)) : [...feedback.keptIds];
  } catch (e) { playlistIds = [...feedback.keptIds]; }
  playlistIds.forEach(id => feedback.keptIds.add(id));
  try { state.savedProfiles = parseSavedProfiles(localStorage.getItem('songFinderProfiles') || '[]'); }
  catch (e) { state.savedProfiles = []; }

  function saveFeedback() {
    try { localStorage.setItem('songFinderFeedback', JSON.stringify({
      kept: [...feedback.keptIds], skipped: [...feedback.skippedIds] })); } catch (e) {}
  }
  function savePlaylist() {
    try { localStorage.setItem('songFinderPlaylist', JSON.stringify(playlistIds)); } catch (e) {}
    saveFeedback();
  }
  function saveProfiles() {
    try { localStorage.setItem('songFinderProfiles', JSON.stringify(state.savedProfiles)); } catch (e) {}
  }

  /* Album art via Spotify oEmbed, lazy + cached, fixed-aspect placeholder
     with initials so loading never shifts layout. */
  let artCache = {};
  try { artCache = JSON.parse(localStorage.getItem('songFinderArt') || '{}'); } catch (e) { artCache = {}; }
  const artPending = new Set();
  function saveArt() {
    try {
      const keys = Object.keys(artCache);
      if (keys.length > 600) keys.slice(0, keys.length - 600).forEach(k => delete artCache[k]);
      localStorage.setItem('songFinderArt', JSON.stringify(artCache));
    } catch (e) {}
  }
  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
  }
  function artHtml(kind, id, label, cls) {
    const key = kind + ':' + id;
    const url = artCache[key];
    return `<span class="art ${cls || ''}" data-art="${esc(key)}" aria-hidden="true">` +
      `<span class="artInit">${esc(initials(label))}</span>` +
      (url ? `<img src="${esc(url)}" alt="" loading="lazy">` : '') + '</span>';
  }
  function fetchArt(kind, id) {
    const key = kind + ':' + id;
    if (artCache[key] || artPending.has(key) || typeof fetch === 'undefined') return;
    artPending.add(key);
    const target = 'https://open.spotify.com/' + kind + '/' + id;
    fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent(target))
      .then(r => r.ok ? r.json() : null)
      .then(j => {
        artPending.delete(key);
        if (j && j.thumbnail_url) {
          artCache[key] = j.thumbnail_url; saveArt();
          document.querySelectorAll('[data-art="' + key + '"]').forEach(el => {
            if (!el.querySelector('img')) {
              const img = document.createElement('img');
              img.src = j.thumbnail_url; img.alt = ''; img.loading = 'lazy';
              el.appendChild(img);
            }
          });
        }
      })
      .catch(() => { artPending.delete(key); });
  }
  function hydrateArt() {
    document.querySelectorAll('[data-art]').forEach(el => {
      const [kind, id] = el.dataset.art.split(':');
      if (id) fetchArt(kind, id);
    });
  }

  const app = document.getElementById('app');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const yt = t => 'https://www.youtube.com/results?search_query=' +
    encodeURIComponent(t.artist + ' ' + t.title);
  const seedCount = () => state.pickIds.length + state.seedPlaylistIds.length + state.seedArtists.length;

  /* Confirm sheet: exact scope, Cancel deletes nothing, backdrop = Cancel.
     Nothing mutates before the choice. */
  function openConfirm(title, body, confirmLabel, action) {
    state.confirm = { title, body, confirmLabel, action };
    renderConfirm();
  }
  function closeConfirm() { state.confirm = null; renderConfirm(); }
  function renderConfirm() {
    let el = document.getElementById('confirmSheet');
    if (!state.confirm) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'confirmSheet'; document.body.appendChild(el); }
    const c = state.confirm;
    el.innerHTML = `<div class="sheetBackdrop" id="sheetBackdrop"></div>
      <div class="sheet" role="alertdialog" aria-label="${esc(c.title)}">
        <h3>${esc(c.title)}</h3><p>${esc(c.body)}</p>
        <div class="sheetActions">
          <button class="btnSecondary" id="sheetCancel">Cancel</button>
          <button class="btnDanger" id="sheetConfirm">${esc(c.confirmLabel)}</button>
        </div>
      </div>`;
    document.getElementById('sheetBackdrop').onclick = closeConfirm;
    document.getElementById('sheetCancel').onclick = closeConfirm;
    document.getElementById('sheetConfirm').onclick = () => {
      const action = state.confirm.action; closeConfirm(); action();
    };
  }

  function bottomBar(hint, label, id, disabled) {
    return `<div class="bottomBar"><p class="barHint">${esc(hint || '')}</p>
      <button class="btnPrimary" id="${id}" ${disabled ? 'disabled' : ''}>${esc(label)}</button></div>`;
  }
  function topBar(backLabel, step) {
    return `<div class="topbar">${backLabel
      ? `<button class="backBtn" id="backBtn">‹ ${esc(backLabel)}</button>` : '<span class="backSpacer"></span>'}
      <span class="step">${esc(step || '')}</span></div>`;
  }
  function pickedBarHtml() {
    const chips = [];
    state.pickIds.forEach(id => { const t = byId.get(id); if (t)
      chips.push(`<button class="seedChip" data-unpick="${id}" aria-label="Remove ${esc(t.title)}">${esc(t.title)} ✕</button>`); });
    state.seedPlaylistIds.forEach(pid => { const pl = DATA.playlists.find(p => p.id === pid); if (pl)
      chips.push(`<button class="seedChip seedPl" data-unseed-pl="${esc(pid)}" aria-label="Remove playlist seed ${esc(pl.name)}">▦ ${esc(pl.name)} ✕</button>`); });
    state.seedArtists.forEach(name =>
      chips.push(`<button class="seedChip seedAr" data-unseed-ar="${esc(name)}" aria-label="Remove artist seed ${esc(name)}">♪ ${esc(name)} ✕</button>`));
    return `<div class="pickedBar" id="pickedBar"><span class="pickedLabel">${seedCount()
      ? seedCount() + ' picked' : 'Nothing picked yet — tap songs you feel like listening to'}</span>${chips.join('')}</div>`;
  }
  function refreshPickedBar() {
    const bar = document.getElementById('pickedBar');
    if (bar) { bar.outerHTML = pickedBarHtml(); attachPickedBar(); }
    const build = document.getElementById('buildBtn');
    if (build) build.textContent = 'Build my profile' + (seedCount() ? ' (' + seedCount() + ' picked)' : '');
    const hint = document.querySelector('.barHint');
    if (hint && state.screen === 'songs') hint.textContent = seedCount()
      ? 'Pick as many as you can — or build now' : 'Songs, a playlist, or an artist — any seed works';
  }
  function attachPickedBar() {
    app.querySelectorAll('[data-unpick]').forEach(b => b.onclick = () => togglePick(b.dataset.unpick));
    app.querySelectorAll('[data-unseed-pl]').forEach(b => b.onclick = () => togglePlaylistSeed(b.dataset.unseedPl));
    app.querySelectorAll('[data-unseed-ar]').forEach(b => b.onclick = () => toggleArtistSeed(b.dataset.unseedAr));
  }
  function syncPickButtons() {
    app.querySelectorAll('[data-song]').forEach(b => {
      const on = state.pickIds.includes(b.dataset.song);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('picked', on);
      const dot = b.querySelector('.dot'); if (dot) dot.textContent = on ? '✓' : '';
    });
    app.querySelectorAll('[data-seed-pl]').forEach(b => {
      const on = state.seedPlaylistIds.includes(b.dataset.seedPl);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? 'Seeded ✓' : 'Seed';
    });
    app.querySelectorAll('[data-seed-ar]').forEach(b => {
      const on = state.seedArtists.includes(b.dataset.seedAr);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('picked', on);
      const dot = b.querySelector('.dot'); if (dot) dot.textContent = on ? '✓' : '';
    });
  }
  function togglePick(id) {
    state.pickIds = state.pickIds.includes(id)
      ? state.pickIds.filter(x => x !== id) : [...state.pickIds, id];
    syncPickButtons(); refreshPickedBar();
    const title = document.getElementById('songsTitle');
    if (title) title.textContent = state.pickIds.length === 0 && !state.seedPlaylistIds.length && !state.seedArtists.length
      ? 'Can you pick 1 song that you would like to listen?' : 'Can you pick another?';
  }
  function togglePlaylistSeed(pid) {
    state.seedPlaylistIds = state.seedPlaylistIds.includes(pid)
      ? state.seedPlaylistIds.filter(x => x !== pid) : [...state.seedPlaylistIds, pid];
    syncPickButtons(); refreshPickedBar();
  }
  function toggleArtistSeed(name) {
    state.seedArtists = state.seedArtists.includes(name)
      ? state.seedArtists.filter(x => x !== name) : [...state.seedArtists, name];
    syncPickButtons(); refreshPickedBar();
  }

  function playlistTray() {
    if (!playlistIds.length) return '';
    const rows = playlistIds.map((id, i) => {
      const t = byId.get(id); if (!t) return '';
      return `<div class="plRow"><span class="plNum">${i + 1}</span>
        ${artHtml('track', t.id, t.title, 'artSmall')}
        <span class="plSong">${esc(t.title)}<small>${esc(t.artist)}</small></span>
        <a class="plLink" href="${esc(t.url)}" target="_blank" rel="noopener">Spotify</a>
        <a class="plLink" href="${esc(yt(t))}" target="_blank" rel="noopener">YouTube</a>
        <button class="plRemove" data-pl-remove="${id}" aria-label="Remove ${esc(t.title)}">✕</button></div>`;
    }).join('');
    return `<section class="tray"><h3 class="trayTitle">Your playlist (${playlistIds.length})</h3>
      <div class="plList">${rows}</div>
      <div class="trayActions">
        <button class="btnSecondary" id="copyLinks">Copy Spotify links</button>
        <button class="btnDanger" id="clearPlaylist">Clear playlist</button>
      </div>
      <p class="trayNote">This playlist lives in this page. Copy the Spotify links
      to turn it into a real Spotify playlist.</p></section>`;
  }
  function attachTrayHandlers() {
    app.querySelectorAll('[data-pl-remove]').forEach(b => b.onclick = () => {
      removeFromPlaylist(playlistIds, b.dataset.plRemove);
      feedback.keptIds.delete(b.dataset.plRemove);
      savePlaylist(); render(true);
    });
    const copy = document.getElementById('copyLinks');
    if (copy) copy.onclick = async () => {
      const text = playlistIds.map(id => byId.get(id)).filter(Boolean).map(t => t.url).join('\n');
      let done = false;
      try { await navigator.clipboard.writeText(text); done = true; } catch (e) {}
      if (!done) {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { done = document.execCommand('copy'); } catch (e) { done = false; }
        ta.remove();
      }
      copy.textContent = done ? 'Copied ✓' : 'Copy failed — long-press a link';
      setTimeout(() => { if (document.body.contains(copy)) copy.textContent = 'Copy Spotify links'; }, 2000);
    };
    const clear = document.getElementById('clearPlaylist');
    if (clear) clear.onclick = () => {
      const n = playlistIds.length;
      openConfirm('Clear your playlist?',
        'This removes all ' + n + ' song' + (n === 1 ? '' : 's') +
        ' from the playlist you are building and un-keeps them. Your profile and picks stay. This can\'t be undone.',
        'Clear ' + n + ' song' + (n === 1 ? '' : 's'), () => {
          playlistIds.forEach(id => feedback.keptIds.delete(id));
          playlistIds = []; savePlaylist(); render(true);
        });
    };
  }

  function summaryRow(name, value, screen) {
    return `<button class="row" data-go="${screen}"><span class="rowName">${name}</span>
      <span class="rowVal">${esc(value || 'not picked yet')}</span><span class="chev">›</span></button>`;
  }
  function renderHome() {
    const pickNames = state.pickIds.map(id => byId.get(id)).filter(Boolean).map(t => t.title);
    const seedBits = [...pickNames.slice(0, 2),
      ...state.seedPlaylistIds.map(pid => { const p = DATA.playlists.find(x => x.id === pid); return p ? '▦ ' + p.name : ''; }),
      ...state.seedArtists.map(a => '♪ ' + a)].filter(Boolean);
    const saved = state.savedProfiles.length ? `<h3 class="sectionTitle">Saved tonight profiles</h3>
      <div class="rows">${state.savedProfiles.map(p => `<div class="savedRow">
        <button class="row savedMain" data-load-profile="${esc(p.id)}">
          <span class="rowName">${esc(p.name)}</span><span class="chev">›</span></button>
        <button class="btnDanger savedDelete" data-delete-profile="${esc(p.id)}"
          aria-label="Delete saved profile ${esc(p.name)}">Delete</button></div>`).join('')}</div>` : '';
    const skipped = feedback.skippedIds.size ? `<section class="tray">
      <h3 class="trayTitle">Skipped songs (${feedback.skippedIds.size})</h3>
      <p class="trayNote">Skipped songs stay out of recommendations until you reset them.
      They are never banned forever.</p>
      <div class="trayActions"><button class="btnSecondary" id="resetSkipped">Reset skipped songs</button></div>
      </section>` : '';
    app.innerHTML = `${topBar('', 'Song Finder')}
      <h2>Let's build your profile tonight</h2>
      <p class="sub">Vibes, genre, and songs you feel like listening to — then
      5 genuinely new songs, plus 5 more from your own library, one from each angle.</p>
      ${state.notice ? `<p class="notice">${esc(state.notice)}</p>` : ''}
      <div class="rows">
        ${summaryRow('Vibes + genre', [...state.vibes, ...state.genres].join(', '), 'profile')}
        ${summaryRow('Songs', seedCount() ? seedCount() + ' picked: ' + seedBits.slice(0,3).join(', ') + (seedBits.length > 3 ? '…' : '') : '', 'songs')}
      </div>
      ${seedCount() ? '<button class="btnSecondary fullBtn" id="buildNow">Build my profile now</button>' : ''}
      ${saved}
      ${playlistTray()}
      ${skipped}
      <p class="note">${liked.length.toLocaleString('en-US')} liked songs · ${DATA.playlists.length} playlists ·
      ${newCount} new songs in the catalog</p>
      ${bottomBar('', (state.vibes.size || state.genres.size || seedCount()) ? 'Continue' : 'Start tonight', 'startBtn')}`;
    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    document.getElementById('startBtn').onclick = () =>
      go(state.vibes.size || state.genres.size ? 'songs' : 'profile');
    const bn = document.getElementById('buildNow');
    if (bn) bn.onclick = buildProfile;
    app.querySelectorAll('[data-load-profile]').forEach(b => b.onclick = () => {
      const p = state.savedProfiles.find(x => x.id === b.dataset.loadProfile);
      if (!p) return;
      state.vibes = new Set(p.vibes); state.genres = new Set(p.genres);
      state.pickIds = p.pickIds.filter(id => byId.has(id));
      state.seedPlaylistIds = p.seedPlaylistIds.filter(pid => DATA.playlists.some(x => x.id === pid));
      state.seedArtists = [...p.seedArtists];
      state.shelfIds = []; state.notice = '';
      go('songs');
    });
    app.querySelectorAll('[data-delete-profile]').forEach(b => b.onclick = () => {
      const p = state.savedProfiles.find(x => x.id === b.dataset.deleteProfile);
      if (!p) return;
      openConfirm('Delete this saved profile?',
        '“' + p.name + '” will be removed from this device. Your songs and playlist stay.',
        'Delete profile', () => {
          state.savedProfiles = state.savedProfiles.filter(x => x.id !== p.id);
          saveProfiles(); render(true);
        });
    });
    const reset = document.getElementById('resetSkipped');
    if (reset) reset.onclick = () => {
      const n = feedback.skippedIds.size;
      openConfirm('Reset skipped songs?',
        n + ' skipped song' + (n === 1 ? '' : 's') + ' can be recommended again. Nothing else changes.',
        'Reset ' + n + ' song' + (n === 1 ? '' : 's'), () => {
          feedback.skippedIds.clear(); saveFeedback(); render(true);
        });
    };
    attachTrayHandlers();
  }

  function chipSection(title, groups, selected, kind) {
    return `<h3 class="sectionTitle">${title} <span class="count" id="${kind}Count"></span></h3>` +
      groups.map(([label, items]) => `<section class="group"><h4>${esc(label)}</h4>
        <div class="chips">${items.map(x =>
          `<button class="chip" data-chip-kind="${kind}" data-chip="${esc(x)}"
            aria-pressed="${selected.has(x) ? 'true' : 'false'}">${esc(x)}</button>`).join('')}</div>
      </section>`).join('');
  }
  function renderProfile() {
    app.innerHTML = `${topBar('Home', 'Step 1 of 2 · Profile')}
      <h2>Your profile tonight</h2>
      <p class="sub">Pick vibes and genre(s) — as many as feel right. Both are
      skippable; you can build from songs alone.</p>
      ${chipSection('Vibes', VIBE_GROUPS, state.vibes, 'vibes')}
      ${chipSection('Genre(s)', GENRE_GROUPS, state.genres, 'genres')}
      ${bottomBar('', 'Next — songs', 'nextBtn')}`;
    const updateCounts = () => {
      document.getElementById('vibesCount').textContent =
        state.vibes.size ? '· ' + state.vibes.size + ' picked' : '';
      document.getElementById('genresCount').textContent =
        state.genres.size ? '· ' + state.genres.size + ' picked' : '';
      const n = state.vibes.size + state.genres.size;
      document.getElementById('nextBtn').textContent = 'Next — songs' + (n ? ' (' + n + ' picked)' : '');
    };
    app.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => {
      const set = b.dataset.chipKind === 'vibes' ? state.vibes : state.genres;
      const v = b.dataset.chip;
      if (set.has(v)) set.delete(v); else set.add(v);
      b.setAttribute('aria-pressed', set.has(v) ? 'true' : 'false');
      state.shelfIds = [];
      updateCounts();
    });
    updateCounts();
    document.getElementById('backBtn').onclick = () => go('home');
    document.getElementById('nextBtn').onclick = () => go('songs');
  }

  function songRow(t) {
    const picked = state.pickIds.includes(t.id);
    return `<button class="item ${picked ? 'picked' : ''}" data-song="${t.id}" aria-pressed="${picked}">
      ${artHtml('track', t.id, t.title, 'artRow')}
      <span class="itemMeta"><span class="itemTitle">${esc(t.title)}${t.explicit ? ' [E]' : ''}</span>
      <small>${esc(t.artist)}</small></span>
      <span class="dot">${picked ? '✓' : ''}</span></button>`;
  }
  function shelfCard(t) {
    const picked = state.pickIds.includes(t.id);
    return `<button class="shelfCard ${picked ? 'picked' : ''}" data-song="${t.id}" aria-pressed="${picked}"
      aria-label="${esc(t.title)} by ${esc(t.artist)}">
      ${artHtml('track', t.id, t.title, 'artShelf')}
      <span class="dot shelfDot">${picked ? '✓' : ''}</span>
      <span class="shelfTitle">${esc(t.title)}</span>
      <span class="shelfArtist">${esc(t.artist)}</span></button>`;
  }
  function dealShelf() {
    const dealt = shelfDeal(tracks, { vibes: [...state.vibes], genres: [...state.genres] },
      state.pickIds, Math.random, 9);
    state.shelfIds = dealt.map(t => t.id);
  }
  function songsBodyHtml() {
    const q = norm(state.query);
    const match = t => !q || t._search.includes(q);
    const moreBtn = total => total > state.showCount
      ? `<button class="btnSecondary fullBtn" id="moreBtn">Show more (${total - state.showCount} more)</button>` : '';
    if (state.tab === 'shelf') {
      if (!state.shelfIds.length) dealShelf();
      const shelf = state.shelfIds.map(id => byId.get(id)).filter(Boolean);
      const forWhat = [...state.vibes, ...state.genres].join(' + ');
      return `<p class="sub">${forWhat
          ? 'Your songs for ' + esc(forWhat) + ' — tap the ones you feel like listening to.'
          : 'A shelf from your liked songs — tap the ones you feel like listening to.'}</p>
        <div class="shelfGrid">${shelf.map(shelfCard).join('')}</div>
        <button class="btnSecondary fullBtn" id="shuffleShelf">Shuffle shelf — deal 9 more</button>`;
    }
    if (state.tab === 'search') {
      const list = q ? libraryTracks.filter(match) : [];
      return `<p class="sub">Search all ${libraryTracks.length.toLocaleString('en-US')} songs in your library.</p>
        <div class="list" id="songList">${list.slice(0, state.showCount).map(songRow).join('')}</div>
        ${moreBtn(list.length)}
        ${q && !list.length ? '<p class="sub">No songs match that search.</p>' : ''}
        ${!q ? '<p class="sub">Type a song or artist above.</p>' : ''}`;
    }
    if (state.tab === 'liked') {
      const list = liked.filter(match);
      return `<div class="list" id="songList">${list.slice(0, state.showCount).map(songRow).join('')}</div>
        ${moreBtn(list.length)}${!list.length ? '<p class="sub">No liked songs match that search.</p>' : ''}`;
    }
    if (state.tab === 'artists') {
      const list = artistList.filter(a => !q || norm(a.name).includes(q));
      return `<p class="sub">Seed a whole artist instead of single songs.</p>
        <div class="list" id="songList">${list.slice(0, state.showCount).map(a => {
          const on = state.seedArtists.includes(a.name);
          return `<button class="item ${on ? 'picked' : ''}" data-seed-ar="${esc(a.name)}" aria-pressed="${on}">
            <span class="itemMeta"><span class="itemTitle">♪ ${esc(a.name)}</span>
            <small>${a.count} song${a.count === 1 ? '' : 's'} in your library</small></span>
            <span class="dot">${on ? '✓' : ''}</span></button>`;
        }).join('')}</div>${moreBtn(list.length)}
        ${!list.length ? '<p class="sub">No artists match that search.</p>' : ''}`;
    }
    // playlists
    if (!state.openPlaylist) {
      const pls = DATA.playlists.filter(p => !q || norm(p.name).includes(q));
      return `<p class="sub">Open a playlist to pick songs, or seed the whole playlist.</p>
        <div class="list" id="songList">${pls.slice(0, state.showCount).map(p => {
          const bare = p.id.replace('spotify:playlist:', '');
          const on = state.seedPlaylistIds.includes(p.id);
          return `<div class="plPickRow">
            <button class="item plOpen" data-pl="${esc(p.id)}">
              ${artHtml('playlist', bare, p.name, 'artRow')}
              <span class="itemMeta"><span class="itemTitle">${esc(p.name)}</span>
              <small>${p.trackIds.length} songs</small></span><span class="chev">›</span></button>
            <button class="btnSecondary seedBtn" data-seed-pl="${esc(p.id)}" aria-pressed="${on}">${on ? 'Seeded ✓' : 'Seed'}</button>
          </div>`;
        }).join('')}</div>${moreBtn(pls.length)}
        ${!pls.length ? '<p class="sub">No playlists match that name.</p>' : ''}`;
    }
    const pl = DATA.playlists.find(p => p.id === state.openPlaylist);
    const list = (pl ? pl.trackIds.map(id => byId.get(id)).filter(Boolean) : []).filter(match);
    const seeded = pl && state.seedPlaylistIds.includes(pl.id);
    return `<button class="backBtn" id="closePl">‹ All playlists</button>
      <h3 class="plName">${esc(pl ? pl.name : '')} (${list.length})</h3>
      ${pl ? `<button class="btnSecondary fullBtn" data-seed-pl="${esc(pl.id)}" aria-pressed="${!!seeded}">${seeded ? 'Seeded ✓' : 'Seed'}</button>` : ''}
      <div class="list" id="songList">${list.slice(0, state.showCount).map(songRow).join('')}</div>
      ${moreBtn(list.length)}${!list.length ? '<p class="sub">No songs here match that search.</p>' : ''}`;
  }
  function attachSongsBody() {
    app.querySelectorAll('[data-song]').forEach(b => b.onclick = () => togglePick(b.dataset.song));
    app.querySelectorAll('[data-seed-pl]').forEach(b => b.onclick = () => togglePlaylistSeed(b.dataset.seedPl));
    app.querySelectorAll('[data-seed-ar]').forEach(b => b.onclick = () => toggleArtistSeed(b.dataset.seedAr));
    app.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => {
      state.openPlaylist = b.dataset.pl; state.showCount = 60; render(true);
    });
    const close = document.getElementById('closePl');
    if (close) close.onclick = () => { state.openPlaylist = null; state.showCount = 60; render(true); };
    const more = document.getElementById('moreBtn');
    if (more) more.onclick = () => { state.showCount += 60; refreshSongsBody(); };
    const shuffle = document.getElementById('shuffleShelf');
    if (shuffle) shuffle.onclick = () => { dealShelf(); refreshSongsBody(); };
    hydrateArt();
  }
  function refreshSongsBody() {
    const body = document.getElementById('songsBody');
    if (!body) { render(true); return; }
    body.innerHTML = songsBodyHtml();
    attachSongsBody();
  }
  function renderSongs() {
    const tabs = [['shelf', 'Shelf'], ['search', 'Search'], ['liked', 'Liked'],
      ['playlists', 'Playlists'], ['artists', 'Artists']];
    const title = seedCount() === 0
      ? 'Can you pick 1 song that you would like to listen?' : 'Can you pick another?';
    app.innerHTML = `${topBar('Profile', 'Step 2 of 2 · Songs')}
      <h2 id="songsTitle">${title}</h2>
      ${pickedBarHtml()}
      <div class="tabs" role="tablist">${tabs.map(([key, label]) =>
        `<button class="tab" role="tab" data-tab="${key}"
          aria-selected="${state.tab === key}">${label}</button>`).join('')}</div>
      ${state.tab !== 'shelf' ? `<input class="search" id="searchInput" type="search"
        placeholder="Search songs, artists, playlists…" value="${esc(state.query)}" autocomplete="off">` : ''}
      <div id="songsBody">${songsBodyHtml()}</div>
      ${bottomBar(seedCount() ? 'Pick as many as you can — or build now'
        : 'Songs, a playlist, or an artist — any seed works',
        'Build my profile' + (seedCount() ? ' (' + seedCount() + ' picked)' : ''), 'buildBtn')}`;
    document.getElementById('backBtn').onclick = () => go('profile');
    app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
      state.tab = b.dataset.tab; state.openPlaylist = null; state.showCount = 60;
      render(true);
    });
    const search = document.getElementById('searchInput');
    if (search) {
      let timer = null;
      search.oninput = () => {
        state.query = search.value; state.showCount = 60;
        clearTimeout(timer);
        timer = setTimeout(refreshSongsBody, 160);
      };
    }
    attachPickedBar();
    attachSongsBody();
    document.getElementById('buildBtn').onclick = buildProfile;
  }

  function buildProfile() {
    state.profile = { vibes: [...state.vibes], genres: [...state.genres],
      pickIds: [...state.pickIds], seedPlaylistIds: [...state.seedPlaylistIds],
      seedArtists: [...state.seedArtists] };
    state.built = buildResults({ tracks, playlists: DATA.playlists }, state.profile, feedback);
    state.listenIndex = 0;
    go('listen');
  }
  function cardActionsHtml(i) {
    const t = state.built.results[i].track;
    const kept = playlistIds.includes(t.id);
    const canBack = (state.built.skipHistory || []).some(e => e.index === i);
    return `<div class="cardActions">
      <button class="btnCard" data-keep="${i}" aria-pressed="${kept}">${kept ? 'Kept ✓' : 'Keep'}</button>
      <button class="btnCard" data-skip="${i}">Skip</button>
      <button class="btnCard" data-reroll="${i}">Another</button>
      <button class="btnCard" data-back="${i}" ${canBack ? '' : 'disabled'}>↩ Back</button>
    </div>`;
  }
  function attachCardActions(after) {
    app.querySelectorAll('[data-keep]').forEach(b => b.onclick = () => {
      const t = state.built.results[Number(b.dataset.keep)].track;
      if (playlistIds.includes(t.id)) {
        removeFromPlaylist(playlistIds, t.id); feedback.keptIds.delete(t.id);
      } else {
        addToPlaylist(playlistIds, t.id);
        feedback.keptIds.add(t.id); feedback.skippedIds.delete(t.id);
      }
      savePlaylist(); after();
    });
    app.querySelectorAll('[data-skip]').forEach(b => b.onclick = () => {
      skipResult(state.built, state.profile, Number(b.dataset.skip), feedback, playlistIds);
      savePlaylist(); after();
    });
    app.querySelectorAll('[data-reroll]').forEach(b => b.onclick = () => {
      rerollResult(state.built, state.profile, Number(b.dataset.reroll)); after();
    });
    app.querySelectorAll('[data-back]').forEach(b => b.onclick = () => {
      backSkip(state.built, state.profile, feedback, playlistIds, Number(b.dataset.back));
      savePlaylist(); after();
    });
  }
  function renderListen() {
    const built = state.built;
    const i = Math.min(state.listenIndex, built.results.length - 1);
    const r = built.results[i], t = r.track;
    const isNew = r.section === 'new';
    app.innerHTML = `${topBar('Songs', 'Listen · ' + (i + 1) + ' of ' + built.results.length)}
      <div class="progress" aria-hidden="true"><span style="width:${(i + 1) / built.results.length * 100}%"></span></div>
      <div class="listenCard">
        <div class="why">${esc(r.label)} · ${isNew ? 'New for you' : 'From your library'}</div>
        <div class="listenHead">${artHtml('track', t.id, t.title, 'artListen')}
          <div class="listenMeta"><div class="song">${esc(t.title)}${t.explicit ? ' [E]' : ''}</div>
          <div class="artist">${esc(t.artist)}</div>
          <p class="whyText">${esc(r.why)}</p></div></div>
        <iframe class="embed" title="Spotify player — ${esc(t.title)}"
          src="https://open.spotify.com/embed/track/${esc(t.id)}"
          loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
        <div class="linkRow">
          <a class="btnSecondary linkBtn" href="${esc(t.url)}" target="_blank" rel="noopener">Spotify</a>
          <a class="btnSecondary linkBtn" href="${esc(yt(t))}" target="_blank" rel="noopener">YouTube</a>
        </div>
        ${cardActionsHtml(i)}
      </div>
      <button class="btnSecondary fullBtn" id="toSummary">See all ${built.results.length} songs</button>
      ${bottomBar(playlistIds.length + ' in your playlist',
        i < built.results.length - 1 ? 'Next song' : 'Finish — see all ' + built.results.length, 'nextSongBtn')}`;
    document.getElementById('backBtn').onclick = () => go('songs');
    document.getElementById('toSummary').onclick = () => go('summary');
    document.getElementById('nextSongBtn').onclick = () => {
      if (state.listenIndex < built.results.length - 1) { state.listenIndex++; render(); }
      else go('summary');
    };
    attachCardActions(() => render(true));
    hydrateArt();
  }
  function resultCard(r, i) {
    const t = r.track;
    return `<div class="result">
      <div class="why">${esc(r.label)} · ${r.section === 'new' ? 'New for you' : 'From your library'}</div>
      <div class="resultHead">${artHtml('track', t.id, t.title, 'artRow')}
        <div class="listenMeta"><div class="song">${esc(t.title)}${t.explicit ? ' [E]' : ''}</div>
        <div class="artist">${esc(t.artist)}</div></div></div>
      <p class="whyText">${esc(r.why)}</p>
      <div class="linkRow">
        <a class="btnSecondary linkBtn" href="${esc(t.url)}" target="_blank" rel="noopener">Spotify</a>
        <a class="btnSecondary linkBtn" href="${esc(yt(t))}" target="_blank" rel="noopener">YouTube</a>
      </div>
      ${cardActionsHtml(i)}
    </div>`;
  }
  function renderSummary() {
    const built = state.built, p = state.profile;
    const currentIds = built.results.map(r => r.track.id);
    const allKept = currentIds.every(id => playlistIds.includes(id));
    const skippedList = [...feedback.skippedIds].map(id => byId.get(id)).filter(Boolean);
    let html = `${topBar('Listen', 'Your profile tonight')}
      <h2>Your ${built.results.length} songs</h2>
      <p class="sub">${esc(p.vibes.join(', ') || 'No vibes picked')} ·
      ${esc(p.genres.join(', ') || 'No genre picked')} ·
      ${p.pickIds.length} picked song${p.pickIds.length === 1 ? '' : 's'}${(p.seedPlaylistIds.length || p.seedArtists.length)
        ? ' · ' + (p.seedPlaylistIds.length + p.seedArtists.length) + ' playlist/artist seed' +
          (p.seedPlaylistIds.length + p.seedArtists.length === 1 ? '' : 's') : ''}</p>
      ${state.notice ? `<p class="notice">${esc(state.notice)}</p>` : ''}`;
    for (const section of ['new', 'library']) {
      const cards = built.results.map((r, i) => [r, i]).filter(([r]) => r.section === section);
      if (!cards.length) continue;
      html += `<h3 class="sectionTitle">${section === 'new' ? 'Your 5 picks — new for you' : '5 from your library'}</h3>` +
        cards.map(([r, i]) => resultCard(r, i)).join('');
    }
    html += playlistTray();
    if (skippedList.length) {
      html += `<section class="tray"><h3 class="trayTitle">Skipped (${skippedList.length})</h3>
        <div class="plList">${skippedList.map(t => `<div class="plRow">
          <span class="plSong">${esc(t.title)}<small>${esc(t.artist)}</small></span>
          <button class="btnSecondary unskipBtn" data-unskip="${t.id}">Undo skip</button></div>`).join('')}</div>
        <div class="trayActions"><button class="btnSecondary" id="resetSkipped2">Reset all skipped</button></div>
        <p class="trayNote">Skipped songs stay out until you undo or reset them — never banned forever.</p></section>`;
    }
    html += `<button class="btnSecondary fullBtn" id="listenAgain">Listen again</button>
      <button class="btnSecondary fullBtn" id="saveProfile">Save this profile for another night</button>
      <button class="btnSecondary fullBtn" id="tweakBtn">Tweak my picks</button>
      <button class="btnDanger fullBtn" id="againBtn">Build another profile</button>
      ${bottomBar(playlistIds.length + ' in your playlist',
        allKept ? 'All ' + built.results.length + ' in your playlist ✓'
          : 'Build playlist — add all ' + built.results.length, 'buildPlaylistBtn', allKept)}`;
    app.innerHTML = html;
    document.getElementById('backBtn').onclick = () => go('listen');
    attachCardActions(() => render(true));
    attachTrayHandlers();
    app.querySelectorAll('[data-unskip]').forEach(b => b.onclick = () => {
      feedback.skippedIds.delete(b.dataset.unskip); saveFeedback(); render(true);
    });
    const reset2 = document.getElementById('resetSkipped2');
    if (reset2) reset2.onclick = () => {
      const n = feedback.skippedIds.size;
      openConfirm('Reset skipped songs?',
        n + ' skipped song' + (n === 1 ? '' : 's') + ' can be recommended again. Nothing else changes.',
        'Reset ' + n + ' song' + (n === 1 ? '' : 's'), () => {
          feedback.skippedIds.clear(); saveFeedback(); render(true);
        });
    };
    document.getElementById('buildPlaylistBtn').onclick = () => {
      addAllToPlaylist(playlistIds, currentIds);
      currentIds.forEach(id => { feedback.keptIds.add(id); feedback.skippedIds.delete(id); });
      savePlaylist(); render(true);
    };
    document.getElementById('listenAgain').onclick = () => { state.listenIndex = 0; go('listen'); };
    document.getElementById('saveProfile').onclick = () => {
      const saved = serializeProfile(state);
      state.savedProfiles = [saved, ...state.savedProfiles].slice(0, 12);
      saveProfiles();
      state.notice = 'Saved “' + saved.name + '” — find it on the home screen.';
      render(true);
    };
    document.getElementById('tweakBtn').onclick = () => go('songs');
    document.getElementById('againBtn').onclick = () => {
      const bits = [];
      if (state.vibes.size) bits.push(state.vibes.size + ' vibe' + (state.vibes.size === 1 ? '' : 's'));
      if (state.genres.size) bits.push(state.genres.size + ' genre' + (state.genres.size === 1 ? '' : 's'));
      if (seedCount()) bits.push(seedCount() + ' picked seed' + (seedCount() === 1 ? '' : 's'));
      openConfirm('Build another profile?',
        'This clears ' + (bits.length ? bits.join(', ') : 'your current profile') +
        ' and starts fresh. Your playlist, kept songs and saved profiles stay.',
        'Clear and start fresh', () => {
          state.vibes.clear(); state.genres.clear(); state.pickIds = [];
          state.seedPlaylistIds = []; state.seedArtists = [];
          state.query = ''; state.openPlaylist = null; state.shelfIds = [];
          state.built = null; state.profile = null; state.notice = '';
          go('home');
        });
    };
    hydrateArt();
  }

  function go(screen) { state.screen = screen; state.notice = state.notice && screen === 'home' ? state.notice : ''; render(); }
  function render(preserveScroll) {
    const y = preserveScroll ? window.scrollY : 0;
    if (state.screen === 'home') renderHome();
    else if (state.screen === 'profile') renderProfile();
    else if (state.screen === 'songs') renderSongs();
    else if (state.screen === 'listen') renderListen();
    else if (state.screen === 'summary') renderSummary();
    window.scrollTo(0, y);
    hydrateArt();
  }
  render();
}
