'use strict';
/* Song Finder — "Let's build your profile tonight"
   Vibes -> Genre(s) -> pick songs (liked + playlists + profile-filtered,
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
function categoryScore(track, key, profile, picks) {
  const v = vibeScore(track, profile.vibes);
  const g = genreScore(track, profile.genres);
  const p = pickedScore(track, picks);
  switch (key) {
    case 'vibes': return v;
    case 'vibesPicks': return 0.55 * v + 0.45 * p;
    case 'genre': return g + v * 0.02;
    case 'genrePicks': return 0.55 * g + 0.45 * p;
    case 'picks': return p;
    default: return 0;
  }
}
function whyText(track, key, profile, picks) {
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
      const pk = pickedScore(t, picks);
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
        why: whyText(top.track, cat.key, profile, picks), shownIds: [top.track.id],
      });
    }
  }
  return { results, picks, libraryCount: libraryIds.size, libraryIds, _ranked: ranked,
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
  card.why = whyText(top.track, card.category, profile, built.picks);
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
    other.why = whyText(displaced, other.category, profile, built.picks);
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

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { VIBES, GENRES, VIBE_GROUPS, GENRE_GROUPS, CATEGORIES, expandGenres, vibeScore, genreScore,
    pickedScore, categoryScore, profileFiltered, buildResults, rerollResult, skipResult, backSkip,
    addToPlaylist, addAllToPlaylist, removeFromPlaylist, whyText, norm, enrichTracks };
}

/* ---------------- Browser UI ---------------- */
if (typeof document !== 'undefined') {
  const tracks = enrichTracks(DATA);
  const byId = new Map(tracks.map(t => [t.id, t]));
  const liked = tracks.filter(t => t.saved);
  const state = {
    screen: 'home', vibes: new Set(), genres: new Set(), pickIds: [],
    tab: 'liked', openPlaylist: null, query: '', showCount: 60,
    built: null, profile: null,
  };
  let feedback = { keptIds: new Set(), skippedIds: new Set() };
  try {
    const raw = JSON.parse(localStorage.getItem('songFinderFeedback') || '{}');
    feedback = { keptIds: new Set(raw.kept || []), skippedIds: new Set(raw.skipped || []) };
  } catch (e) { /* fresh start */ }
  // The playlist he's building with Keep, one song at a time. Ordered ids,
  // persisted; seeded from previously kept songs on first run.
  let playlistIds = [];
  try {
    const rawPl = JSON.parse(localStorage.getItem('songFinderPlaylist') || 'null');
    playlistIds = Array.isArray(rawPl) ? rawPl.filter(id => byId.has(id)) : [...feedback.keptIds];
  } catch (e) { playlistIds = [...feedback.keptIds]; }
  playlistIds.forEach(id => feedback.keptIds.add(id));
  function saveFeedback() {
    try { localStorage.setItem('songFinderFeedback', JSON.stringify({
      kept: [...feedback.keptIds], skipped: [...feedback.skippedIds] })); } catch (e) {}
  }
  function savePlaylist() {
    try { localStorage.setItem('songFinderPlaylist', JSON.stringify(playlistIds)); } catch (e) {}
    saveFeedback();
  }
  const app = document.getElementById('app');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const yt = t => 'https://www.youtube.com/results?search_query=' +
    encodeURIComponent(t.artist + ' ' + t.title);

  function playlistTray() {
    if (!playlistIds.length) return '';
    const rows = playlistIds.map((id, i) => {
      const t = byId.get(id); if (!t) return '';
      return `<div class="plRow">
        <span class="plNum">${i + 1}</span>
        <span class="plSong">${esc(t.title)}<small>${esc(t.artist)}</small></span>
        <a class="plLink" href="${esc(t.url)}" target="_blank" rel="noopener">Spotify</a>
        <a class="plLink" href="${esc(yt(t))}" target="_blank" rel="noopener">YouTube</a>
        <button class="plRemove" data-pl-remove="${id}" aria-label="Remove ${esc(t.title)}">✕</button>
      </div>`;
    }).join('');
    return `<section class="tray">
      <h3 class="trayTitle">Your playlist (${playlistIds.length})</h3>
      <div class="plList">${rows}</div>
      <div class="trayActions">
        <button class="linkBtn" id="copyLinks">Copy Spotify links</button>
        <button class="linkBtn" id="clearPlaylist">Clear</button>
      </div>
      <p class="trayNote">This playlist lives in this page. Copy the Spotify
      links to turn it into a real Spotify playlist.</p>
    </section>`;
  }
  function attachTrayHandlers() {
    app.querySelectorAll('[data-pl-remove]').forEach(b => b.onclick = () => {
      removeFromPlaylist(playlistIds, b.dataset.plRemove);
      feedback.keptIds.delete(b.dataset.plRemove);
      savePlaylist(); render();
    });
    const copy = document.getElementById('copyLinks');
    if (copy) copy.onclick = async () => {
      const text = playlistIds.map(id => byId.get(id)).filter(Boolean).map(t => t.url).join('\n');
      let done = false;
      try { await navigator.clipboard.writeText(text); done = true; } catch (e) { /* fallback below */ }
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
      if (!confirm('Clear your playlist (' + playlistIds.length + ' songs)?')) return;
      playlistIds.forEach(id => feedback.keptIds.delete(id));
      playlistIds = [];
      savePlaylist(); render();
    };
  }

  function summaryRow(name, value, screen) {
    return `<button class="row" data-go="${screen}"><span class="rowName">${name}</span>` +
      `<span class="rowVal">${esc(value || 'not picked yet')}</span></button>`;
  }
  function renderHome() {
    const pickNames = state.pickIds.map(id => byId.get(id)).filter(Boolean).map(t => t.title);
    app.innerHTML = `
      <h2>Let's build your profile tonight</h2>
      <p class="sub">Vibes, genre, and songs you feel like listening to — then I pick
      5 new songs from each angle, plus 5 more from your own library.</p>
      <div class="rows">
        ${summaryRow('Vibes', [...state.vibes].join(', '), 'vibes')}
        ${summaryRow('Genre', [...state.genres].join(', '), 'genres')}
        ${summaryRow('Song', pickNames.length ? pickNames.length + ' picked: ' + pickNames.slice(0,3).join(', ') + (pickNames.length > 3 ? '…' : '') : '', 'songs')}
      </div>
      <button class="next" id="start">${state.vibes.size || state.genres.size || state.pickIds.length ? 'Continue' : 'Start'}</button>
      ${state.pickIds.length ? '<button class="ghost" id="buildNow">Build my profile now</button>' : ''}
      ${playlistTray()}
      <p class="note">${liked.length} liked songs · ${DATA.playlists.length} playlists in your library snapshot</p>`;
    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { state.screen = b.dataset.go; render(); });
    document.getElementById('start').onclick = () => {
      state.screen = !state.vibes.size ? 'vibes' : !state.genres.size ? 'genres' : 'songs'; render();
    };
    const bn = document.getElementById('buildNow');
    if (bn) bn.onclick = buildProfile;
    attachTrayHandlers();
  }
  function chipScreen(title, sub, groups, selected, nextScreen, nextLabel) {
    app.innerHTML = `<h2>${title}</h2><p class="sub">${sub} <span class="count" id="chipCount"></span></p>
      ${groups.map(([label, items]) => `<section class="group"><h3>${esc(label)}</h3>
        <div class="chips">${items.map(x =>
          `<button class="chip ${selected.has(x) ? 'on' : ''}" data-chip="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      </section>`).join('')}
      <button class="next" id="next">${nextLabel}</button>
      <button class="back" id="back">Back</button>`;
    const updateCount = () => {
      const n = selected.size;
      document.getElementById('chipCount').textContent = n ? '· ' + n + ' picked' : '';
      document.getElementById('next').textContent = nextLabel + (n ? ' (' + n + ' picked)' : '');
    };
    app.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => {
      const v = b.dataset.chip;
      if (selected.has(v)) selected.delete(v); else selected.add(v);
      b.classList.toggle('on');
      updateCount();
    });
    updateCount();
    document.getElementById('next').onclick = () => { state.screen = nextScreen; render(); };
    document.getElementById('back').onclick = () => { state.screen = 'home'; render(); };
  }
  function songItem(t) {
    const picked = state.pickIds.includes(t.id);
    return `<button class="item ${picked ? 'picked' : ''}" data-song="${t.id}">
      ${picked ? '<span class="mark">Picked ✓</span>' : ''}${esc(t.title)}${t.explicit ? ' [E]' : ''}
      <small>${esc(t.artist)}</small></button>`;
  }
  function renderSongs() {
    const q = norm(state.query);
    const match = t => !q || t._search.includes(q);
    const profileList = profileFiltered(tracks,
      { vibes: [...state.vibes], genres: [...state.genres] });
    let body = '';
    if (state.tab === 'profile') {
      const list = profileList.filter(match);
      const forWhat = [...state.vibes, ...state.genres].join(' + ');
      body = (forWhat
        ? `<p class="sub">Your songs for ${esc(forWhat)} — best matches first.</p>`
        : '<p class="sub">Pick some vibes or genres first, and your songs that fit will show up here.</p>') +
        `<div class="list">${list.slice(0, state.showCount).map(songItem).join('')}</div>` +
        (list.length > state.showCount
          ? `<button class="ghost" id="more">Show more (${list.length - state.showCount} more)</button>` : '') +
        (forWhat && !list.length ? '<p class="sub">No songs of yours match that search.</p>' : '');
    } else if (state.tab === 'liked') {
      const list = liked.filter(match);
      body = `<div class="list">${list.slice(0, state.showCount).map(songItem).join('')}</div>` +
        (list.length > state.showCount
          ? `<button class="ghost" id="more">Show more (${list.length - state.showCount} more)</button>` : '') +
        (!list.length ? '<p class="sub">No liked songs match that search.</p>' : '');
    } else if (!state.openPlaylist) {
      const pls = DATA.playlists.filter(p => !q || norm(p.name).includes(q) ||
        p.trackIds.some(id => { const t = byId.get(id); return t && match(t); }));
      body = `<div class="list">${pls.slice(0, state.showCount).map(p =>
        `<button class="item" data-pl="${esc(p.id)}">${esc(p.name)}<small>${p.trackIds.length} songs</small></button>`).join('')}</div>` +
        (pls.length > state.showCount
          ? `<button class="ghost" id="more">Show more (${pls.length - state.showCount} more)</button>` : '') +
        (!pls.length ? '<p class="sub">No playlists match that search.</p>' : '');
    } else {
      const pl = DATA.playlists.find(p => p.id === state.openPlaylist);
      const list = (pl ? pl.trackIds.map(id => byId.get(id)).filter(Boolean) : []).filter(match);
      body = `<button class="back" id="closePl">← All playlists</button>
        <h3 class="plName">${esc(pl ? pl.name : '')} (${list.length})</h3>
        <div class="list">${list.slice(0, state.showCount).map(songItem).join('')}</div>` +
        (list.length > state.showCount
          ? `<button class="ghost" id="more">Show more (${list.length - state.showCount} more)</button>` : '') +
        (!list.length ? '<p class="sub">No songs here match that search.</p>' : '');
    }
    const title = state.pickIds.length === 0
      ? 'Can you pick 1 song that you would like to listen?'
      : 'Can you pick another?';
    app.innerHTML = `<h2>${title}</h2>
      <p class="sub">Pick as many as you can — from your liked songs or any playlist.
      ${state.pickIds.length} picked so far.</p>
      <input class="search" id="search" type="search" placeholder="Search songs, artists, playlists…"
        value="${esc(state.query)}" autocomplete="off">
      <div class="tabs">
        <button class="tab ${state.tab === 'profile' ? 'on' : ''}" data-tab="profile">For your profile (${profileList.length})</button>
        <button class="tab ${state.tab === 'liked' ? 'on' : ''}" data-tab="liked">Liked songs (${liked.length})</button>
        <button class="tab ${state.tab === 'playlists' ? 'on' : ''}" data-tab="playlists">Playlists (${DATA.playlists.length})</button>
      </div>
      ${body}
      ${state.pickIds.length ? `<div class="pickedBar">
          ${state.pickIds.map(id => { const t = byId.get(id); return t ?
            `<button class="seed" data-unpick="${id}" title="Remove">${esc(t.title)} ✕</button>` : ''; }).join('')}
        </div>
        <button class="next sticky" id="build">Build my profile (${state.pickIds.length} picked)</button>` : ''}
      <button class="back" id="back">Back</button>`;
    const search = document.getElementById('search');
    search.oninput = () => {
      state.query = search.value; state.showCount = 60;
      const pos = search.selectionStart; renderSongs();
      const s2 = document.getElementById('search'); s2.focus();
      try { s2.setSelectionRange(pos, pos); } catch (e) {}
    };
    app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
      state.tab = b.dataset.tab; state.openPlaylist = null; state.showCount = 60; render();
    });
    app.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { state.openPlaylist = b.dataset.pl; state.showCount = 60; render(); });
    const close = document.getElementById('closePl');
    if (close) close.onclick = () => { state.openPlaylist = null; state.showCount = 60; render(); };
    const more = document.getElementById('more');
    if (more) more.onclick = () => { state.showCount += 60; render(); };
    app.querySelectorAll('[data-song]').forEach(b => b.onclick = () => {
      const id = b.dataset.song;
      state.pickIds = state.pickIds.includes(id)
        ? state.pickIds.filter(x => x !== id) : [...state.pickIds, id];
      render();
    });
    app.querySelectorAll('[data-unpick]').forEach(b => b.onclick = () => {
      state.pickIds = state.pickIds.filter(x => x !== b.dataset.unpick); render();
    });
    const build = document.getElementById('build');
    if (build) build.onclick = buildProfile;
    document.getElementById('back').onclick = () => { state.screen = 'home'; render(); };
  }
  function buildProfile() {
    state.profile = { vibes: [...state.vibes], genres: [...state.genres], pickIds: [...state.pickIds] };
    state.built = buildResults({ tracks, playlists: DATA.playlists }, state.profile, feedback);
    state.screen = 'results'; render();
    window.scrollTo(0, 0);
  }
  function resultCard(r, i) {
    const t = r.track;
    return `<div class="result">
      <div class="why">${esc(r.label)}</div>
      <div class="song">${esc(t.title)}${t.explicit ? ' [E]' : ''}</div>
      <div class="artist">${esc(t.artist)} · ${(t.saved || t.library) ? 'From your library' : 'New for you'}</div>
      <p class="whyText">${esc(r.why)}</p>
      <div class="links">
        <a class="linkBtn" href="${esc(t.url)}" target="_blank" rel="noopener">Spotify</a>
        <a class="linkBtn" href="${esc(yt(t))}" target="_blank" rel="noopener">YouTube</a>
        <button class="linkBtn" data-reroll="${i}">Another</button>
      </div>
      <div class="feedback">
        <button data-keep="${i}" class="${playlistIds.includes(t.id) ? 'on' : ''}">${playlistIds.includes(t.id) ? 'Kept ✓' : 'Keep'}</button>
        <button data-skip="${i}">Skip</button>
        ${(state.built.skipHistory || []).some(e => e.index === i)
          ? `<button data-back="${i}" class="backBtn">↩ Back</button>` : ''}
      </div>
    </div>`;
  }
  function renderResults() {
    const built = state.built, p = state.profile;
    const currentIds = built.results.map(r => r.track.id);
    const allKept = currentIds.every(id => playlistIds.includes(id));
    const lastSkip = (built.skipHistory || [])[built.skipHistory.length - 1];
    let html = `<h2>Your profile tonight</h2>
      <p class="sub">${esc(p.vibes.join(', ') || 'No vibes picked')} ·
      ${esc(p.genres.join(', ') || 'No genre picked')} ·
      ${p.pickIds.length} picked song${p.pickIds.length === 1 ? '' : 's'}</p>
      <button class="next buildPlaylist" id="buildPlaylist" ${allKept ? 'disabled' : ''}>
        ${allKept ? 'All 10 in your playlist ✓' : 'Build playlist — add all 10'}</button>
      ${lastSkip ? `<div class="undoBar"><span>Skipped “${esc(lastSkip.track.title)}”</span>
        <button id="undoSkip">↩ Back</button></div>` : ''}
      ${playlistTray()}`;
    for (const section of ['new', 'library']) {
      const cards = built.results.map((r, i) => [r, i]).filter(([r]) => r.section === section);
      if (!cards.length) continue;
      html += `<h3 class="sectionTitle">${section === 'new' ? 'Your 5 picks' : '5 from your library'}</h3>` +
        cards.map(([r, i]) => resultCard(r, i)).join('');
    }
    html += `<button class="next" id="again">Build another profile</button>
      <button class="ghost" id="tweak">Tweak my picks</button>`;
    app.innerHTML = html;
    app.querySelectorAll('[data-reroll]').forEach(b => b.onclick = () => {
      rerollResult(state.built, state.profile, Number(b.dataset.reroll)); render();
    });
    const buildPl = document.getElementById('buildPlaylist');
    if (buildPl) buildPl.onclick = () => {
      const ids = state.built.results.map(r => r.track.id);
      addAllToPlaylist(playlistIds, ids);
      ids.forEach(id => { feedback.keptIds.add(id); feedback.skippedIds.delete(id); });
      savePlaylist(); render();
    };
    const undo = document.getElementById('undoSkip');
    if (undo) undo.onclick = () => {
      backSkip(state.built, state.profile, feedback, playlistIds);
      savePlaylist(); render();
    };
    app.querySelectorAll('[data-back]').forEach(b => b.onclick = () => {
      backSkip(state.built, state.profile, feedback, playlistIds, Number(b.dataset.back));
      savePlaylist(); render();
    });
    app.querySelectorAll('[data-keep]').forEach(b => b.onclick = () => {
      const t = state.built.results[Number(b.dataset.keep)].track;
      if (playlistIds.includes(t.id)) {
        removeFromPlaylist(playlistIds, t.id);
        feedback.keptIds.delete(t.id);
      } else {
        addToPlaylist(playlistIds, t.id);
        feedback.keptIds.add(t.id); feedback.skippedIds.delete(t.id);
      }
      savePlaylist(); render();
    });
    app.querySelectorAll('[data-skip]').forEach(b => b.onclick = () => {
      skipResult(state.built, state.profile, Number(b.dataset.skip), feedback, playlistIds);
      savePlaylist(); render();
    });
    attachTrayHandlers();
    document.getElementById('again').onclick = () => {
      state.vibes.clear(); state.genres.clear(); state.pickIds = [];
      state.query = ''; state.openPlaylist = null; state.screen = 'home'; render();
    };
    document.getElementById('tweak').onclick = () => { state.screen = 'songs'; render(); };
  }
  function render() {
    if (state.screen === 'home') renderHome();
    else if (state.screen === 'vibes') chipScreen('Pick your vibes',
      'As many as feel right tonight.', VIBE_GROUPS, state.vibes, 'genres', 'Next — genre');
    else if (state.screen === 'genres') chipScreen('Pick your genre(s)',
      'One, or a few mixed together.', GENRE_GROUPS, state.genres, 'songs', 'Next — songs');
    else if (state.screen === 'songs') renderSongs();
    else if (state.screen === 'results') renderResults();
  }
  render();
}
