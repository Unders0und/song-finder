'use strict';
/* Active Listening — 50% library, 50% navigation.
   Build-a-playlist is a 5-tab journey (Song/Vibes/Genre/Region/Year;
   Name/Image hidden for now, v3.9.6) over one shared state;
   recommendations are viewed through magic camera lenses
   (Journey = full context, Songs/Vibes/Genre/Region/Year = that tab),
   hard new/library fence. Pure logic exported for tests. */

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
  const target = Array.isArray(def.target) && def.target.length === 4
    ? def.target : [50, 50, 50, 50];
  let score = 100 - vibeDist(track.vibe || [50,50,50,50], target) / 2;
  const gs = track._genres || expandGenres(track);
  if ((def.genres || []).some(g => gs.includes(g))) score += 12;
  if ((def.situations || []).some(s => (track.situations || []).includes(s))) score += 6;
  return Math.max(0, Math.min(118, score));
}
function vibeScore(track, vibes) {
  if (!vibes || !vibes.length) return vibeMatch(track, 'Dreamy') * 0.6 + vibeMatch(track, 'Dark') * 0.4;
  return vibes.reduce((s, v) => s + vibeMatch(track, v), 0) / vibes.length;
}
/* One genre statement vs one track: exact raw/fallback key = 100,
   same mapped family (e.g. YES "modern rock", candidate tagged
   Indie rock; YES "alternative metal", candidate tagged Metal) = 70,
   RELATED neighbor = 45. YES emphasizes with this score; NO
   excludes at >=70 (genreFencedOut), never merely penalizes. */
const mappedGenreCache = new Map();
function mappedGenresOf(key) {
  if (!mappedGenreCache.has(key))
    mappedGenreCache.set(key, mapSpotifyGenres([key]));
  return mappedGenreCache.get(key);
}
function genreMatchScore(track, genre) {
  const k = genreKey(genre);
  const keys = trackGenreKeys(track);
  if (keys.includes(k)) return 100;
  const mapped = mappedGenresOf(k);
  if (mapped.length) {
    if (!track._mappedGenres) {
      const set = new Set(track._genres || expandGenres(track));
      keys.forEach(key => mappedGenresOf(key).forEach(g => set.add(g)));
      track._mappedGenres = set;
    }
    if (mapped.some(g => track._mappedGenres.has(g))) return 70;
  }
  const title = GENRES.find(g => genreKey(g) === k);
  if (title && (RELATED[title] || []).some(r => keys.includes(genreKey(r))))
    return 45;
  return 0;
}
function genreFencedOut(track, ctx) {
  return ((ctx && ctx.noGenres) || [])
    .some(g => genreMatchScore(track, g) >= 70);
}
function genreScore(track, genres) {
  if (!genres || !genres.length) return 0;
  let best = 0, sum = 0;
  for (const g of genres) {
    const s = genreMatchScore(track, g);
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
  /* Same ID + normalized title/artist fence as recommendPool (v3.1.3):
     a different-ID version of a library song is not new here either. */
  const fence = libraryFence(tracks);
  libraryIds.forEach(id => fence.ids.add(id));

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
          : isGenuinelyNew(x.track, fence))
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

/* ---- Shelf dealing ------------------------------------------------------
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

/* ---- Saved profiles (v2 logic, kept for tests) (localStorage round-trip) ------------------ */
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


/* ---------------- Active Listening v3.0.2 logic ----------------
   Journey state, exclusive selection (tap YES / hold NO / unsaid),
   two-layer recommendations (full journey vs this-tab-only), hard
   new/library fence, deal-without-repeats. Pure + exported for tests. */

/* Vibe compass v1 (vocab/VIBE-COMPASS-v1.md): dimensions, parent first,
   flavors after. Repetition allowed — state is keyed by word, so a word
   stated in one dimension is stated everywhere it appears. */
const VIBE_COMPASS = [
  ['Mood', [['Dark', ['spooky', 'melancholy', 'lonely', 'mysterious', 'goth']],
            ['Bright', ['sunny', 'playful', 'silly', 'euphoric']]]],
  ['Energy', [['Calm', ['relaxing', 'cozy', 'dreamy', 'mellow', 'sleepy', 'laid-back']],
              ['Energetic', ['groovy', 'upbeat', 'driving']]]],
  ['Weight / texture', [['Soft', ['dreamy', 'cozy']],
                        ['Heavy', ['raw', 'angry', 'weird']]]],
  ['Temperature', [['Warm', ['romantic', 'nostalgic', 'cozy', 'sunny']],
                   ['Cool', []],
                   ['Cold', ['distant']]]],
  ['Aesthetic', [['cyberpunk', []], ['goth', []], ['oneiric', []], ['zef', []], ['weird', []],]],
  ['Situations', [['shower', []], ['night', []], ['midnight', []], ['rainy', []], ['hot days', []]]],
];
/* Scoring targets for compass words the v2 vibe list didn't have.
   Same shape as VIBE_DEFS entries minus the name:
   [[dreamy, dark, bright, energy], genres, situations]. (v3.1.7:
   these were flat [d,d,b,e,genres,situations], so normalization made
   genres a number and vibeMatch threw on flavor words like spooky —
   the throw happened mid-redeal before render, so the tap looked
   dead and every later tap crashed on the poisoned state. Andrew:
   "I can only pick one mood.") */
Object.assign(VIBE_BY_NAME, {
  'Spooky':    [[60, 90, 15, 45], ['Post-punk', 'Goth', 'Trip-hop'], ['Night drive']],
  'Goth':      [[55, 95, 12, 55], ['Goth', 'Post-punk', 'New wave'], ['Night drive']],
  'Silly':     [[45, 15, 92, 78], ['Vocaloid', 'J-pop', 'Funk'], ['Shower']],
  'Relaxing':  [[82, 25, 60, 22], ['Ambient', 'Lo-fi', 'Bossa nova'], ['Zoning out']],
  'Mellow':    [[78, 30, 58, 28], ['Soul', 'Jazz', 'Lo-fi'], ['Zoning out']],
  'Sleepy':    [[88, 45, 35, 12], ['Ambient', 'Dream pop', 'Lo-fi'], ['Zoning out']],
  'Laid-back': [[72, 25, 65, 32], ['Reggae', 'Bossa nova', 'Soul'], ['Shower']],
  'Upbeat':    [[40, 18, 90, 85], ['Pop', 'Funk', 'Disco'], ['Shower']],
  'Soft':      [[88, 35, 55, 25], ['Dream pop', 'Ambient', 'Folk'], ['Zoning out']],
  'Cool':      [[62, 55, 45, 48], ['City pop', 'Jazz', 'New wave'], ['Night drive']],
  'Distant':   [[68, 72, 28, 30], ['Ambient', 'Post-punk', 'Electronic'], ['Night drive']],
  'Cyberpunk': [[45, 82, 35, 78], ['Electronic', 'Synthwave', 'Trip-hop'], ['Night drive']],
  'Oneiric':   [[96, 55, 45, 28], ['Dream pop', 'Ambient', 'Shoegaze'], ['Zoning out']],
  'Zef':       [[35, 55, 70, 88], ['Hip-hop', 'Electronic'], ['Shower']],
  'Shower':    [[55, 25, 85, 72], ['Pop', 'Funk', 'City pop'], ['Shower']],
  'Midnight':  [[78, 85, 22, 42], ['Trip-hop', 'Jazz', 'Synthwave'], ['Night drive']],
  'Hot days':  [[45, 12, 95, 72], ['Samba', 'Reggae', 'Surf rock'], ['Shower']],
});
/* Normalize the added defs to the {target, genres, situations} shape. */
for (const k of Object.keys(VIBE_BY_NAME)) {
  const v = VIBE_BY_NAME[k];
  if (Array.isArray(v)) VIBE_BY_NAME[k] = { target: v[0], genres: v[1], situations: v[2] };
}
function vibeWordKey(word) {
  const w = String(word || '').trim();
  const cap = w.charAt(0).toUpperCase() + w.slice(1);
  if (VIBE_BY_NAME[cap]) return cap;
  if (VIBE_BY_NAME[w]) return w;
  return cap;
}
const COMPASS_WORDS = [...new Set(VIBE_COMPASS.flatMap(([, parents]) =>
  parents.flatMap(([p, flavors]) => [p, ...flavors])))];
/* Extra vibe words not necessarily in his library (v3.9.1, Andrew,
   preview-vibes-external/chill): the not-in-library layer for
   Vibes, same shade as external genres — they surface in groups /
   proximity / Based on your picks, never in Popular in your
   library. "chill" was Andrew's explicit add. Display lowercase,
   like compass flavors; scoring targets like every other word. */
const VIBE_EXTERNAL_WORDS = ['chill', 'hazy', 'ethereal', 'liminal',
  'wistful', 'nocturnal', 'brooding', 'eerie', 'blissful', 'tender',
  'dusty', 'neon', 'hypnotic', 'shimmering'];
Object.assign(VIBE_BY_NAME, {
  'Hazy':       { target: [88, 40, 50, 30], genres: ['Dream pop', 'Shoegaze', 'Ambient'], situations: ['Zoning out'] },
  'Ethereal':   { target: [95, 35, 55, 28], genres: ['Dream pop', 'Ambient', 'Shoegaze'], situations: ['Zoning out'] },
  'Liminal':    { target: [82, 65, 30, 35], genres: ['Ambient', 'Electronic', 'Trip-hop'], situations: ['Night drive'] },
  'Wistful':    { target: [78, 60, 35, 38], genres: ['Dream pop', 'Folk', 'Indie rock'], situations: ['Night drive'] },
  'Nocturnal':  { target: [72, 85, 22, 48], genres: ['Trip-hop', 'Synthwave', 'Post-punk'], situations: ['Night drive'] },
  'Brooding':   { target: [55, 90, 15, 50], genres: ['Post-punk', 'Goth', 'Trip-hop'], situations: ['Night drive'] },
  'Eerie':      { target: [65, 92, 12, 42], genres: ['Goth', 'Ambient', 'Trip-hop'], situations: ['Night drive'] },
  'Blissful':   { target: [72, 10, 95, 65], genres: ['Dream pop', 'Pop', 'Electronic'], situations: ['Shower'] },
  'Tender':     { target: [82, 25, 68, 32], genres: ['Soul', 'Folk', 'Bossa nova'], situations: ['Zoning out'] },
  'Dusty':      { target: [68, 45, 48, 38], genres: ['Blues', 'Folk', 'Lo-fi', 'Jazz'], situations: ['Zoning out'] },
  'Neon':       { target: [55, 60, 70, 78], genres: ['Synthwave', 'Electronic', 'City pop'], situations: ['Night drive'] },
  'Hypnotic':   { target: [78, 60, 40, 55], genres: ['Electronic', 'Trip-hop', 'Psychedelic'], situations: ['Zoning out'] },
  'Shimmering': { target: [85, 25, 78, 52], genres: ['Dream pop', 'Jangle pop', 'Electronic'], situations: ['Shower'] },
});
const VIBE_WORDS_ALL = [...new Set([...COMPASS_WORDS,
  ...VIBE_EXTERNAL_WORDS])];
/* Display form of a vibe word: compass/external spelling wins, so
   an old 'Dreamy' statement and the 'dreamy' bubble are one word. */
function vibeDisplayWord(word) {
  const w = String(word || '').trim();
  return VIBE_WORDS_ALL.find(x => x.toLowerCase() === w.toLowerCase()) || w;
}
/* Vibe groups as one row per dimension (v3.9.1 preview): parents
   in-row with their flavors, external words woven in shaded. */
const VIBE_GROUP_ROWS = [
  ['Mood', ['Dark', 'spooky', 'melancholy', 'lonely', 'mysterious',
    'goth', 'brooding', 'eerie', 'wistful', 'Bright', 'sunny',
    'playful', 'silly', 'euphoric', 'blissful']],
  ['Energy', ['Calm', 'chill', 'relaxing', 'cozy', 'dreamy', 'mellow',
    'sleepy', 'laid-back', 'hazy', 'ethereal', 'Energetic', 'groovy',
    'upbeat', 'driving', 'hypnotic']],
  ['Weight / texture', ['Soft', 'dreamy', 'cozy', 'tender', 'Heavy',
    'raw', 'angry', 'weird', 'dusty']],
  ['Temperature', ['Warm', 'romantic', 'nostalgic', 'cozy', 'sunny',
    'tender', 'dusty', 'Cool', 'Cold', 'distant', 'nocturnal', 'neon']],
  ['Aesthetic', ['cyberpunk', 'goth', 'oneiric', 'zef', 'weird',
    'liminal', 'ethereal', 'hypnotic', 'neon', 'shimmering']],
  ['Situations', ['shower', 'night', 'midnight', 'rainy', 'hot days',
    'nocturnal']],
];
/* Curated vibe neighbors for proximity (v3.9.1): tapping a bubble
   brings its close words beside it in the tapped region only,
   external words included — dreamy brings chill/hazy/ethereal,
   chill keeps expanding. Compass family + target distance fill
   any word not listed. */
const VIBE_NEIGHBORS = {
  'dreamy': ['chill', 'hazy', 'ethereal', 'liminal', 'cozy', 'mellow', 'sleepy', 'oneiric'],
  'chill': ['mellow', 'laid-back', 'cozy', 'hazy', 'ethereal', 'liminal', 'relaxing', 'dreamy'],
  'hazy': ['wistful', 'nocturnal', 'shimmering', 'dreamy', 'ethereal', 'liminal', 'chill'],
  'ethereal': ['dreamy', 'hazy', 'oneiric', 'liminal', 'shimmering', 'blissful'],
  'liminal': ['ethereal', 'hazy', 'nocturnal', 'oneiric', 'hypnotic', 'eerie'],
  'cozy': ['Warm', 'romantic', 'nostalgic', 'chill', 'mellow', 'tender', 'relaxing'],
  'mellow': ['chill', 'laid-back', 'cozy', 'Warm', 'dusty', 'relaxing'],
  'sleepy': ['dreamy', 'Calm', 'relaxing', 'hazy', 'oneiric'],
  'laid-back': ['chill', 'mellow', 'sunny', 'groovy', 'dusty'],
  'relaxing': ['Calm', 'chill', 'cozy', 'mellow', 'sleepy'],
  'Calm': ['relaxing', 'chill', 'cozy', 'sleepy', 'Soft'],
  'oneiric': ['dreamy', 'ethereal', 'liminal', 'hazy', 'mysterious'],
  'wistful': ['melancholy', 'nostalgic', 'hazy', 'lonely', 'dreamy'],
  'nocturnal': ['midnight', 'night', 'liminal', 'neon', 'mysterious', 'hazy'],
  'brooding': ['Dark', 'goth', 'eerie', 'melancholy', 'mysterious'],
  'eerie': ['spooky', 'brooding', 'goth', 'liminal', 'mysterious'],
  'blissful': ['euphoric', 'Bright', 'ethereal', 'sunny', 'shimmering'],
  'tender': ['romantic', 'Warm', 'cozy', 'Soft', 'wistful'],
  'dusty': ['nostalgic', 'mellow', 'Warm', 'laid-back', 'wistful'],
  'neon': ['cyberpunk', 'nocturnal', 'driving', 'hypnotic', 'Cool'],
  'hypnotic': ['liminal', 'ethereal', 'neon', 'driving', 'oneiric'],
  'shimmering': ['ethereal', 'blissful', 'dreamy', 'hazy', 'Bright'],
  'Dark': ['spooky', 'brooding', 'goth', 'melancholy', 'eerie'],
  'Bright': ['sunny', 'blissful', 'playful', 'euphoric', 'shimmering'],
  'Warm': ['romantic', 'nostalgic', 'cozy', 'tender', 'sunny'],
  'Cool': ['neon', 'distant', 'driving', 'mysterious'],
  'Cold': ['distant', 'nocturnal', 'eerie', 'lonely'],
  'goth': ['brooding', 'eerie', 'Dark', 'spooky', 'nocturnal'],
  'cyberpunk': ['neon', 'hypnotic', 'driving', 'nocturnal'],
  'weird': ['liminal', 'hypnotic', 'eerie', 'zef'],
  'groovy': ['upbeat', 'driving', 'laid-back', 'sunny'],
  'driving': ['neon', 'hypnotic', 'groovy', 'nocturnal', 'upbeat'],
  'nostalgic': ['wistful', 'dusty', 'Warm', 'romantic', 'melancholy'],
  'melancholy': ['wistful', 'lonely', 'brooding', 'rainy', 'dreamy'],
  'romantic': ['tender', 'Warm', 'cozy', 'nostalgic', 'blissful'],
  'euphoric': ['blissful', 'Bright', 'upbeat', 'shimmering'],
  'sunny': ['Bright', 'blissful', 'playful', 'laid-back', 'Warm'],
  'mysterious': ['eerie', 'liminal', 'nocturnal', 'Dark', 'oneiric'],
  'lonely': ['melancholy', 'wistful', 'distant', 'rainy'],
  'spooky': ['eerie', 'Dark', 'goth', 'brooding'],
  'playful': ['silly', 'sunny', 'upbeat', 'blissful'],
  'silly': ['playful', 'upbeat', 'Bright'],
  'upbeat': ['groovy', 'playful', 'euphoric', 'driving'],
  'Energetic': ['upbeat', 'groovy', 'driving', 'raw'],
  'raw': ['Heavy', 'angry', 'weird', 'driving'],
  'angry': ['Heavy', 'raw', 'brooding'],
  'Heavy': ['raw', 'angry', 'brooding', 'Dark'],
  'Soft': ['dreamy', 'cozy', 'tender', 'Calm', 'ethereal'],
  'distant': ['Cold', 'lonely', 'liminal', 'nocturnal'],
  'zef': ['weird', 'neon', 'raw'],
  'shower': ['sunny', 'playful', 'groovy', 'Bright'],
  'night': ['nocturnal', 'midnight', 'mysterious', 'Dark'],
  'midnight': ['nocturnal', 'night', 'liminal', 'eerie'],
  'rainy': ['melancholy', 'cozy', 'wistful', 'dreamy'],
  'hot days': ['sunny', 'laid-back', 'groovy', 'Warm'],
};
function similarVibes(word, limit) {
  const display = vibeDisplayWord(word);
  const out = [...(VIBE_NEIGHBORS[display] || [])];
  if (out.length < (limit || 4)) {
    /* Compass family first, then closest scoring targets. */
    VIBE_COMPASS.forEach(([, parents]) => parents.forEach(([p, flavors]) => {
      const family = [p, ...flavors];
      if (family.includes(display))
        family.forEach(w => { if (!out.includes(w)) out.push(w); });
    }));
    const def = VIBE_BY_NAME[vibeWordKey(display)];
    if (def && Array.isArray(def.target)) {
      VIBE_WORDS_ALL
        .filter(w => w !== display && !out.includes(w))
        .map(w => ({ w, d: vibeDist(def.target,
          (VIBE_BY_NAME[vibeWordKey(w)] || {}).target || [50, 50, 50, 50]) }))
        .sort((a, b) => a.d - b.d)
        .forEach(x => out.push(x.w));
    }
  }
  return out.filter(w => w !== display).slice(0, limit || 4);
}
/* Lowercase word -> canonical scoring key, for name parsing. */
const NAME_WORD_MAP = {};
COMPASS_WORDS.forEach(w => { NAME_WORD_MAP[w.toLowerCase()] = vibeWordKey(w); });
VIBES.forEach(w => { NAME_WORD_MAP[w.toLowerCase()] = w; });
VIBE_EXTERNAL_WORDS.forEach(w => { NAME_WORD_MAP[w] = vibeWordKey(w); });
Object.assign(NAME_WORD_MAP, {
  'rain': 'Rainy', 'shower': 'Shower', 'midnight': 'Midnight', 'night': 'Night',
  'dream': 'Dreamy', 'dark': 'Dark', 'sun': 'Sunny', 'summer': 'Sunny',
  'winter': 'Cold', 'hot': 'Hot days', 'sleep': 'Sleepy', 'calm': 'Calm',
  '真夜中': 'Midnight', 'シャワー': 'Shower', '雨': 'Rainy', '夢': 'Dreamy', '夜': 'Night',
});
const SITUATION_OF = { 'Shower': 'Shower', 'Night': 'Night drive', 'Midnight': 'Night drive',
  'Rainy': 'Zoning out', 'Hot days': 'Shower' };

/* Genre source of truth (v3.7.0, Andrew): genres come from Spotify
   itself as the starting point. Sync fetches artist genres for ALL
   artists (no cap) and stores the raw Spotify strings on each track
   (track.spotifyGenres). The invented 41-genre tags survive only as
   a fallback for tracks whose artists Spotify returns no genres for
   (and for the pre-sync snapshot / candidate pool). Display names
   are the raw lowercase strings; grouping is display-only. */
const GENRE_BRANCHES = GENRE_GROUPS;
const GENRE_GROUP_ORDER = ['Rock', 'Punk', 'Pop', 'Hip-hop', 'Metal',
  'Electronic', 'Jazz & soul', 'Brazilian', 'Japanese',
  'Folk & roots', 'More'];
function genreKey(g) { return norm(g).trim().replace(/\s+/g, ' '); }
/* Raw Spotify genres when present; invented tags only as fallback. */
function trackGenreKeys(track) {
  if (!track) return [];
  if (track._genreKeys) return track._genreKeys;
  const raw = (track.spotifyGenres || []).map(genreKey).filter(Boolean);
  const keys = raw.length ? [...new Set(raw)]
    : expandGenres(track).map(genreKey);
  track._genreKeys = keys;
  return keys;
}
/* Orphans sit with their closest genre (Andrew, 2026-12-31:
   "just put them in the closest genre" — no "no parent word"). */
function genreGroupOf(key) {
  const g = genreKey(key);
  if (/metal|metalcore|deathcore|doom|sludge/.test(g)) return 'Metal';
  if (/goth rock/.test(g)) return 'Rock';
  if (/punk|hardcore|emo|darkwave|new wave|goth|deathrock/.test(g))
    return 'Punk';
  if (/rock|shoegaze|grunge|psychedelic|surf/.test(g)) return 'Rock';
  if (/pop/.test(g)) return 'Pop';
  if (/hip hop|hip-hop|rap|trap|rave|trip-hop|lo-fi|lofi/.test(g))
    return 'Hip-hop';
  if (/electronic|electronica|techno|house|dance|edm|dubstep|electro|synthwave|retrowave|ambient|drone|idm|drum and bass|chillwave/.test(g))
    return 'Electronic';
  if (/jazz|blues|soul|funk|disco|r&b|rnb|motown/.test(g))
    return 'Jazz & soul';
  if (/mpb|samba|bossa|brazilian|pagode/.test(g)) return 'Brazilian';
  if (/japanese|vocaloid|anime|shibuya|j-indie/.test(g)) return 'Japanese';
  if (/folk|country|americana|singer-songwriter|reggae|ska/.test(g))
    return 'Folk & roots';
  return 'More';
}
/* Curated Spotify-genre neighbors (v3.8.0, Andrew): co-occurrence
   alone never surfaces darkwave beside goth — his Spotify artists
   are tagged goth, not darkwave, so the pair never co-occurs.
   These real Spotify artist-genre strings are the not-in-library
   layer: they appear in groups / proximity / Based on your picks
   in a different shade when his library has none of them. */
const GENRE_NEIGHBORS = {
  'goth': ['darkwave', 'deathrock', 'post-punk', 'new wave', 'coldwave'],
  'darkwave': ['goth', 'deathrock', 'coldwave', 'post-punk', 'ethereal wave'],
  'deathrock': ['goth', 'darkwave', 'post-punk', 'horror punk'],
  'new wave': ['post-punk', 'synth-pop', 'goth', 'darkwave', 'art pop'],
  'post-punk': ['goth', 'darkwave', 'new wave', 'indie rock', 'deathrock'],
  'indie rock': ['alternative rock', 'garage rock', 'jangle pop', 'post-punk'],
  'alternative rock': ['indie rock', 'garage rock', 'psychedelic rock', 'modern rock'],
  'shoegaze': ['dream pop', 'noise pop', 'slowcore', 'ethereal wave'],
  'dream pop': ['shoegaze', 'ethereal wave', 'chamber pop', 'indie pop'],
  'punk': ['hardcore punk', 'garage rock', 'emo', 'dance-punk'],
  'metal': ['heavy metal', 'thrash metal', 'doom metal', 'metalcore'],
  'hip-hop': ['east coast hip-hop', 'jazz rap', 'boom bap', 'conscious hip-hop'],
  'electronic': ['house', 'techno', 'idm', 'electroclash'],
  'jazz': ['bebop', 'hard bop', 'cool jazz', 'jazz fusion'],
  'mpb': ['tropicalia', 'bossa nova', 'samba', 'brazilian rock'],
  'japanese indie': ['shibuya-kei', 'japanese rock', 'j-pop', 'dream pop'],
  'j-pop': ['city pop', 'japanese indie', 'vocaloid', 'anime'],
  'folk': ['americana', 'singer-songwriter', 'folk rock', 'bluegrass'],
  'pop': ['synth-pop', 'electropop', 'art pop', 'indie pop'],
  'synth-pop': ['new wave', 'electropop', 'darkwave', 'dance pop'],
};
const SPOTIFY_GENRE_UNIVERSE = [...new Set([
  ...Object.keys(GENRE_NEIGHBORS),
  ...Object.values(GENRE_NEIGHBORS).flat(),
  'noise rock', 'math rock', 'krautrock', 'glam rock', 'stoner rock',
  'desert rock', 'folk rock', 'blues rock', 'southern rock',
  'progressive rock', 'art rock', 'experimental rock', 'slowcore',
  'noise pop', 'dance-punk', 'art punk', 'horror punk', 'screamo',
  'chamber pop', 'baroque pop', 'sunshine pop', 'dance pop',
  'west coast hip-hop', 'southern hip-hop', 'trap', 'drill',
  'death metal', 'black metal', 'sludge metal', 'nu metal',
  'alternative metal', 'trance', 'drum and bass', 'dubstep',
  'vaporwave', 'future bass', 'acid jazz', 'neo soul', 'quiet storm',
  'pagode', 'forro', 'axe', 'sertanejo', 'visual kei', 'japanese jazz',
  'classical', 'ambient', 'synthwave', 'trip-hop', 'lo-fi', 'k-pop',
])];
/* Catalog over library + candidates + Spotify genre universe
   (v3.8.0, Andrew): groups are mainly his library (liked +
   playlists), then Spotify genres not in his library in a
   different shade (candidate-supported, or close to a library
   genre — darkwave beside goth). Popular in your library is one
   merged ranking over liked + playlists; Popular overall is gone
   (it was doing the same thing). */
function genreCatalog(tracks, stated) {
  const byKey = new Map();
  const entry = k => {
    if (!byKey.has(k)) byKey.set(k, { name: k, liked: 0, library: 0,
      candidate: 0, total: 0, group: genreGroupOf(k), co: new Map() });
    return byKey.get(k);
  };
  (tracks || []).forEach(t => {
    const keys = trackGenreKeys(t);
    const lib = isLibraryTrack(t);
    keys.forEach(k => {
      const e = entry(k);
      e.total++;
      if (lib) e.library++; else e.candidate++;
      if (t.saved) e.liked++;
      keys.forEach(other => {
        if (other !== k) e.co.set(other, (e.co.get(other) || 0) + 1);
      });
    });
  });
  SPOTIFY_GENRE_UNIVERSE.forEach(k => entry(k));
  const all = [...byKey.values()];
  all.forEach(e => { e.external = e.library === 0; });
  const byLibrary = [...all].filter(e => e.library > 0)
    .sort((a, b) => b.library - a.library || b.liked - a.liked ||
      a.name.localeCompare(b.name));
  const statedKeys = new Set((stated || []).map(genreKey));
  const libraryKeys = new Set(all.filter(e => e.library > 0)
    .map(e => e.name));
  const nearLibrary = e => (GENRE_NEIGHBORS[e.name] || [])
    .some(n => libraryKeys.has(n)) ||
    [...libraryKeys].some(k => (GENRE_NEIGHBORS[k] || []).includes(e.name));
  const included = e => e.library >= 3 || e.liked >= 3 ||
    e.candidate >= 3 || statedKeys.has(e.name) ||
    (e.external && nearLibrary(e));
  const groups = GENRE_GROUP_ORDER.map(label => {
    const rows = all.filter(e => e.group === label && included(e));
    const mine = rows.filter(e => !e.external)
      .sort((a, b) => b.library - a.library || b.liked - a.liked ||
        a.name.localeCompare(b.name));
    const outside = rows.filter(e => e.external)
      .sort((a, b) => b.candidate - a.candidate ||
        a.name.localeCompare(b.name)).slice(0, 6);
    return { label, genres: [...mine, ...outside].map(e => e.name) };
  }).filter(g => g.genres.length);
  return { all, byKey, popularLibrary: byLibrary.slice(0, 10).map(e => e.name),
    groups };
}
/* Similar = co-occurrence on the same tracks (Spotify lists an
   artist's genres together), RELATED as the pre-sync fallback. */
function similarGenres(catalog, key, limit) {
  const k = genreKey(key);
  const e = catalog && catalog.byKey.get(k);
  let out = e ? [...e.co.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name) : [];
  /* Curated neighbors lead (v3.8.0): goth must surface darkwave
     even though the pair never co-occurs in his library and
     co-occurrence alone would crowd it past the limit. */
  out = [...(GENRE_NEIGHBORS[k] || []),
    ...out.filter(n => !(GENRE_NEIGHBORS[k] || []).includes(n))];
  if (!out.length) {
    const title = GENRES.find(g => genreKey(g) === k);
    out = title ? (RELATED[title] || []).map(genreKey) : [];
  }
  return out.filter(name => name !== k).slice(0, limit || 3);
}
/* Region/Era (v3.6.0, Andrew): country, language and year are
   their own tab — not genres, not quick filters. v3.6.1: a NO here
   is a hard fence, never a penalty a strong seed match can outvote
   (Andrew NO Brazil/Portuguese/Korea/Korean still got Clara Nunes,
   Sambabook, Nelson Cavaquinho, LE SSERAFIM, aespa, BLACKPINK —
   their tags were right, Samba/Portuguese + K-pop/Korean; the -45
   penalties were simply outscored and the deal window still held
   them). */
const COUNTRIES = [
  ['Japan', 'Japanese', ['Japanese indie', 'J-pop', 'City pop', 'Vocaloid']],
  ['Brazil', 'Portuguese', ['MPB', 'Bossa nova', 'Samba', 'Brazilian rock', 'Brazilian']],
  ['Korea', 'Korean', ['K-pop']],
  ['UK', 'English', []],
  ['US', 'English', []],
  ['France', 'French', []],
  ['Germany', 'German', []],
  ['Sweden', 'Swedish', []],
  ['Italy', 'Italian', []],
  ['Spain', 'Spanish', []],
  ['Netherlands', 'Dutch', []],
  ['Iceland', 'Icelandic', []],
  ['Finland', 'Finnish', []],
  ['Norway', 'Norwegian', []],
  ['Denmark', 'Danish', []],
];
const LANGUAGES = ['Japanese', 'Portuguese', 'English', 'Korean',
  'French', 'German', 'Spanish', 'Instrumental', 'Italian', 'Swedish',
  'Dutch', 'Russian', 'Icelandic', 'Finnish', 'Norwegian', 'Danish'];
const ERAS = ['50s', '60s', '70s', '80s', '90s', '2000s', '2010s', '2020s'];
/* Specific years (v3.9.6, Andrew): Year is not decades only — every
   individual year is choosable too, grouped by decade in the tab.
   1900..current year; tap YES emphasizes (exact strongest, adjacent
   and same-decade weaker, unknown-year tracks only via the decade's
   genre affinity), hold NO excludes that exact known year only. */
const SPECIFIC_YEARS = Array.from(
  { length: new Date().getFullYear() - 1900 + 1 },
  (_, i) => String(1900 + i));
function decadeOfYear(year) {
  const y = Number(year);
  if (!y) return '';
  if (y >= 2000) return Math.floor(y / 10) * 10 + 's';
  return String(Math.floor(y / 10) * 10).slice(2) + 's';
}
function yearMatch(track, year) {
  const y = Number(year), ty = Number(track && track.year);
  if (!y) return 0;
  if (ty) return ty === y ? 1 : Math.abs(ty - y) === 1 ? 0.5 :
    decadeOfYear(ty) === decadeOfYear(y) ? 0.25 : -1;
  return eraMatch(track, decadeOfYear(y)) > 0 ? 0.25 : 0;
}
/* Era scoring (v3.4.2; Region/Era tab v3.6.0): snapshot tracks carry no
   release year, so era matches by genre-era affinity (a track.year,
   when present from imports, wins). Multiple eras/countries can be
   YES and NO at once, same tap/hold logic as vibes/genres. */
const ERA_GENRES = {
  '50s': ['Jazz', 'Blues', 'Soul', 'Classical', 'Country'],
  '60s': ['Soul', 'Blues', 'Jazz', 'Bossa nova', 'Samba', 'Folk', 'Classical'],
  '70s': ['Soul', 'Funk', 'Disco', 'Blues', 'Jazz', 'MPB', 'Hard rock'],
  '80s': ['New wave', 'Synth-pop', 'City pop', 'Goth', 'Post-punk', 'Synthwave'],
  '90s': ['Grunge', 'Alternative rock', 'Hip-hop', 'Trip-hop', 'Shoegaze', 'Rap'],
  '2000s': ['Indie rock', 'Garage rock', 'Electronic', 'Hip-hop', 'Alternative rock'],
  '2010s': ['Indie rock', 'Dream pop', 'Electronic', 'Hip-hop', 'Lo-fi', 'K-pop'],
  '2020s': ['Lo-fi', 'Japanese indie', 'Vocaloid', 'K-pop', 'Electronic'],
};
function statementMap(journey, mapKey, legacyKey) {
  const j = journey || {};
  const map = Object.assign({}, j[mapKey] || {});
  if (j[legacyKey] && !map[j[legacyKey]]) map[j[legacyKey]] = 'yes';
  return map;
}
function eraMatch(track, era) {
  if (track.year) {
    const y = Number(track.year);
    const start = era === '2000s' ? 2000 : era === '2010s' ? 2010 :
      era === '2020s' ? 2020 : 1900 + parseInt(era, 10);
    return y >= start && y < start + 10 ? 1 : -1;
  }
  const gs = track._genres || expandGenres(track);
  return (ERA_GENRES[era] || []).some(g => gs.includes(g)) ? 1 : 0;
}

/* Exclusive selection: tap = YES (tap again = unsaid),
   hold = NO (hold again = unsaid). Silence is not a no. */
function toggleExclusive(map, word, action) {
  const next = Object.assign({}, map || {});
  const cur = next[word];
  if (action === 'hold') {
    if (cur === 'no') delete next[word]; else next[word] = 'no';
  } else {
    if (cur === 'yes') delete next[word]; else next[word] = 'yes';
  }
  return next;
}
function statedWords(map, value) {
  return Object.keys(map || {}).filter(k => map[k] === value);
}

/* Words in a playlist name feed the journey (vibes + situations). */
function parseNameWords(name) {
  const text = ' ' + norm(name) + ' ';
  const out = [];
  for (const [word, key] of Object.entries(NAME_WORD_MAP)) {
    const w = norm(word);
    const hit = /[^\x00-\x7f]/.test(word) ? String(name || '').includes(word)
      : new RegExp('[^a-z0-9-]' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^a-z0-9-]').test(text);
    if (hit && !out.includes(key)) out.push(key);
  }
  return out;
}

/* v3.9.6 (Andrew): Name/Image hidden for now; Region and Year
   split (Year, not Era). Name/Image state stays dormant in the
   journey/saved playlists so hiding loses nothing. */
const REF_TABS = [['song', 'Song'], ['vibes', 'Vibes'], ['genre', 'Genre'],
  ['region', 'Region'], ['year', 'Year']];
function newJourney() {
  return { name: '', vibes: {}, genres: {}, referenceIds: [], finalIds: [],
    addedRecIds: [],
    country: '', era: '', countries: {}, languages: {}, eras: {}, years: {}, imageId: '', imageLabels: [], kicked: {},
    addedTabs: REF_TABS.map(([k]) => k),
    seenShelf: [], seenRec: [], startedAt: Date.now() };
}
/* Unsaved in-progress work in a journey (v3.1.6): drives the End
   journey confirm. Saved playlists/listen-later/art are NOT journey
   progress — what's saved stays saved. */
function journeyHasProgress(j) {
  if (!j) return false;
  return !!(j.name || j.country || j.era ||
    Object.keys(j.countries || {}).length ||
    Object.keys(j.languages || {}).length ||
    Object.keys(j.eras || {}).length ||
    Object.keys(j.years || {}).length || j.imageId ||
    (j.referenceIds || []).length || (j.finalIds || []).length ||
    Object.keys(j.vibes || {}).length || Object.keys(j.genres || {}).length ||
    Object.keys(j.kicked || {}).length);
}
/* Journey panels (names adopted 2026-12-30): Setup (top: tabs,
   search, End journey), Reference (middle: the screenshot screen),
   Recommendations (bottom). Magnetic panels (v3.1.6): resistant
   while you pull, then a snappy settle. Setup is pull-to-reveal
   overscroll above Reference (v3.1.9, Andrew: like Telegram's
   archived chats / Instagram pull-to-refresh): Reference is the
   resting top, pulling down reveals Setup progressively, and the
   reveal is deliberately HARDER to commit — a long deliberate
   pull, so it never opens by accident. v3.2.0 (Andrew: hold-and-
   pull fought his finger, page repositioning under it): the pull
   moves the journey by CSS transform only — content stays glued
   to the finger (hard reveal 0.72x, other switches near 1:1 at
   0.92x), zero scrollY writes and zero re-renders mid-pull, hold
   still and it stays, reverse and it follows back; the decision
   is made only on release, from position + velocity.
   travel = finger px, velocity = px/ms. */
const PANEL_NAMES = ['Setup', 'Reference', 'Recommendations'];
function panelResistance(from, to) {
  if (from === 1 && to === 0) return 0.72; /* hard reveal, still glued */
  return 0.92; /* near 1:1, slight damping */
}
function panelSwitchThreshold(from, to, viewportH) {
  const vh = viewportH || 800;
  return (from === 1 && to === 0)
    ? Math.max(175, Math.round(vh * 0.24))
    : Math.max(64, Math.round(vh * 0.09));
}
/* Tap disambiguation (v3.1.8, Andrew: vibe taps inconsistent).
   A tap is short (< hold threshold) with generous finger slop:
   thumbs drift 15-25px, and the browser cancels the synthetic
   click once native scroll/momentum takes over, so taps are
   recognised on touchend from the touchstart target instead of
   relying on click. Longer = hold (NO) or scroll/pull, never tap. */
const TAP_SLOP_PX = 26, TAP_MAX_MS = 450, HOLD_MS = 450;
function tapDecision(distancePx, durationMs) {
  return distancePx <= TAP_SLOP_PX && durationMs < TAP_MAX_MS;
}
function panelSwitchDecision(from, to, travel, velocity, viewportH) {
  const hard = from === 1 && to === 0;
  if (travel >= panelSwitchThreshold(from, to, viewportH)) return true;
  /* A fast flick can switch with less travel — but the hard pull
     still demands real distance, never a casual flick. */
  return hard ? (velocity >= 0.95 && travel >= 115)
              : (velocity >= 0.55 && travel >= 36);
}
/* Release decision for a transform pull (v3.2.0): transformPx is
   the signed content offset at release (+ = pulled down, revealing
   the panel above; - = pulled up, revealing the panel below),
   velocityY is signed finger velocity (px/ms, + = moving down).
   Position is converted back to finger-equivalent travel through
   the resistance, so reversing back toward the origin un-commits
   the switch — only where the finger lets go matters. nextTall =
   the panel below is far away through tall content (native scroll
   territory), so a reversed pull can never commit to it. */
function panelReleaseTarget(from, transformPx, velocityY, viewportH, nextTall) {
  if (!Number.isFinite(transformPx) || Math.abs(transformPx) < 2) return from;
  const to = transformPx > 0 ? from - 1 : from + 1;
  if (to < 0 || to > 2 || (to > from && nextTall)) return from;
  const travel = Math.abs(transformPx) / panelResistance(from, to);
  const vel = transformPx > 0 ? velocityY : -velocityY;
  return panelSwitchDecision(from, to, travel, vel, viewportH) ? to : from;
}
/* Recommendation lenses (v3.3.3, Andrew): reference tabs are where
   he states things; lenses are how he looks at recommendations.
   Journey lens = everything stated combined; each specific lens is
   strictly that tab only. Swipe down from a reference tab lands
   on that tab's lens when available, else the Journey lens
   (v3.9.2). */
const REC_LENSES = [['journey', 'ALL'], ['song', 'Songs'],
  ['vibes', 'Vibes'], ['genre', 'Genre'], ['region', 'Region'],
  ['year', 'Year']];
function lensContextTab(lens) {
  return !lens || lens === 'journey' ? null : lens;
}
/* Continuous lens swipe (v3.3.12, Andrew): finger position on the
   linear track decides the candidate continuously — dragging past
   one filter (86px slot) makes the NEXT filter the candidate, so
   any lens can be positioned on the camera by continuing the
   motion. Release snaps the nearest candidate screwed on; a flick
   projects the drag a little further. */
const LENS_SLOT_PX = 86;
/* No visible lens repetition (v3.4.2, Andrew): with few lenses a
   fixed 86px slot makes the whole cycle shorter than the bar, so a
   ghost copy (Songs) sits inside the viewport beside the original.
   Slot spacing therefore widens when there are few lenses until one
   full cycle exceeds bar width + a lens width: each lens appears
   once in the viewport, and a copy only enters an edge as its
   original leaves the opposite edge, so long drags still cycle
   endlessly without nothingness. */
function lensSlotPx(lenses, barWidth) {
  const n = Math.max(1, (lenses && lenses.length) || REC_LENSES.length);
  const width = barWidth || 380;
  return Math.max(LENS_SLOT_PX, Math.ceil((width + 65) / n));
}
function lensBarWidth() {
  return typeof window !== 'undefined' && window.innerWidth
    ? Math.min(520, window.innerWidth) - 32 : 380;
}
function lensStepsForDrag(dx, vx, slotPx) {
  const proj = Math.max(-70, Math.min(70, (vx || 0) * 70));
  return Math.round(-(dx + proj) / (slotPx || LENS_SLOT_PX));
}
function lensCandidateLens(activeLens, dx, vx, slotPx, lenses) {
  const list = (lenses && lenses.length) ? lenses : REC_LENSES;
  const i = list.findIndex(([k]) => k === activeLens);
  if (i < 0) return activeLens;
  const steps = lensStepsForDrag(dx, vx, slotPx);
  return list[((i + steps) % list.length + list.length) % list.length][0];
}
/* Reference tabs rest cycle (v3.9.2, Andrew): same continuous
   highlight mechanic as the lenses at rest — swiping cycles the
   highlight through Song/Vibes/Genre/Region/Year
   (wrapping, panel content stays put), release locks the
   highlighted tab in. ~61px per tab like the lens rest slot. */
const REF_TAB_SLOT_PX = 61;
function refTabCandidate(activeTab, dx, vx, slotPx, tabs) {
  return lensCandidateLens(activeTab, dx, vx,
    slotPx || REF_TAB_SLOT_PX, (tabs && tabs.length) ? tabs : REF_TABS);
}
/* Swipe down from a reference tab (v3.9.2, Andrew): land on
   Recommendations with that tab's lens applied when it exists;
   otherwise ALL (journey). */
function lensForRefTab(tab, lenses) {
  const list = lenses || [];
  return list.some(([k]) => k === tab) ? tab : 'journey';
}
/* Lenses only start appearing after something other than songs
   (v3.4.1, Andrew): seeds alone would only ever show ALL/Songs,
   so songs-only material gets NO lens row at all — just
   recommendations (ALL). Once genre/region/year/vibes material
   exists, lenses appear: ALL + every dimension with material,
   Songs included when there are seeds. Hidden Name/Image never
   create a lens (v3.9.6). */
function existingLenses(material) {
  const m = material || {};
  const nonSong = ['vibes', 'genre', 'region', 'year']
    .some(k => (m[k] || 0) > 0);
  if (!nonSong) return [];
  return REC_LENSES.filter(([k]) =>
    k === 'journey' || (m[k] || 0) > 0);
}
function lensRelativeSlot(lens, activeLens, lenses) {
  const list = (lenses && lenses.length) ? lenses : REC_LENSES;
  const i = list.findIndex(([k]) => k === lens);
  const a = list.findIndex(([k]) => k === activeLens);
  if (i < 0 || a < 0 || i === a) return 0;
  if (list.length === 2) return i < a ? -1 : 1;
  let rel = ((i - a) % list.length + list.length) % list.length;
  if (rel > list.length / 2) rel -= list.length;
  return rel;
}
function lensRevealedOffsets(lenses) {
  const list = (lenses && lenses.length) ? lenses : REC_LENSES;
  const widths = list.map(([k]) => k === 'journey' ? 72 : 58);
  const total = widths.reduce((n, w) => n + w, 0) + 3 * (list.length - 1);
  let x = -total / 2;
  return widths.map(w => { const c = x + w / 2; x += w + 3; return c; });
}
/* Reference material per lens (v3.3.13, Andrew): how much he has
   stated in each dimension. Empty lenses dim; the white ring
   around the ALL camera is colored in these proportions
   (songs amber / vibes violet / genre teal / region olive /
   year copper; no material at all = plain white/silver). */
const LENS_RING_COLORS = { song: '#ffc37f', vibes: '#b79cff',
  genre: '#7fd4c1', region: '#b7d977', year: '#e39a6b',
  name: '#ff9ec4', image: '#8fc7ff' };
function lensMaterial(journey, fedArt) {
  const j = journey || newJourney();
  const art = (fedArt || []).find(a => a.id === j.imageId);
  const imageLabels = art ? (art.labels || []) : (j.imageLabels || []);
  const nameWords = parseNameWords(j.name);
  return {
    song: (j.referenceIds || []).length,
    vibes: statedWords(j.vibes, 'yes').length +
      statedWords(j.vibes, 'no').length,
    genre: statedWords(j.genres, 'yes').length +
      statedWords(j.genres, 'no').length,
    region: Object.keys(statementMap(j, 'countries', 'country')).length +
      Object.keys(j.languages || {}).length,
    year: Object.keys(statementMap(j, 'eras', 'era')).length +
      Object.keys(j.years || {}).length,
    name: Math.max(nameWords.length,
      String(j.name || '').trim() ? 1 : 0),
    image: Math.max(imageLabels.length, j.imageId ? 1 : 0),
  };
}
function allRingGradient(material, activeLens) {
  const keys = ['song', 'vibes', 'genre', 'region', 'year'];
  const total = keys.reduce((n, k) => n + (material[k] || 0), 0);
  /* Filter on (v3.3.15, Andrew): the circle around the camera
     only displays the filtered color — every other dimension's
     proportional segment grays out. No material for the filter
     yet: the whole ring takes its color so the filter reads. */
  if (activeLens && activeLens !== 'journey' &&
      (!total || !(material[activeLens] || 0)))
    return 'conic-gradient(' + LENS_RING_COLORS[activeLens] +
      ' 0deg 360deg)';
  if (!total) return 'conic-gradient(#f2f5f7 0deg 360deg)';
  let at = 0;
  const stops = [];
  keys.forEach(k => {
    const n = material[k] || 0;
    if (!n) return;
    const next = at + n / total * 360;
    const color = (!activeLens || activeLens === 'journey' ||
      k === activeLens) ? LENS_RING_COLORS[k] : '#4a4a52';
    stops.push(color + ' ' + (Math.round(at * 10) / 10) +
      'deg ' + (Math.round(next * 10) / 10) + 'deg');
    at = next;
  });
  return 'conic-gradient(from -90deg,' + stops.join(',') + ')';
}
/* The statement context recommendations score against. tab=null is the
   full journey (Journey lens); a tab name is that lens only. */
function journeyContext(journey, tab, byId, fedArt) {
  const j = journey || newJourney();
  const art = (fedArt || []).find(a => a.id === j.imageId);
  const imageLabels = art ? (art.labels || []) : (j.imageLabels || []);
  const nameWords = parseNameWords(j.name);
  const picks = (j.referenceIds || []).map(id => byId && byId.get(id)).filter(Boolean);
  const full = {
    yesVibes: [...new Set([...statedWords(j.vibes, 'yes').map(vibeWordKey),
      ...nameWords, ...imageLabels.map(vibeWordKey)])],
    noVibes: statedWords(j.vibes, 'no').map(vibeWordKey),
    yesGenres: statedWords(j.genres, 'yes'),
    noGenres: statedWords(j.genres, 'no'),
    picks,
    yesCountries: statedWords(statementMap(j, 'countries', 'country'), 'yes'),
    noCountries: statedWords(statementMap(j, 'countries', 'country'), 'no'),
    yesLanguages: statedWords(j.languages, 'yes'),
    noLanguages: statedWords(j.languages, 'no'),
    yesEras: statedWords(statementMap(j, 'eras', 'era'), 'yes'),
    noEras: statedWords(statementMap(j, 'eras', 'era'), 'no'),
    yesYears: statedWords(j.years, 'yes'),
    noYears: statedWords(j.years, 'no'),
    country: statedWords(statementMap(j, 'countries', 'country'), 'yes')[0] || '',
    era: statedWords(statementMap(j, 'eras', 'era'), 'yes')[0] || '',
    nameWords, imageLabels,
  };
  if (!tab) return full;
  /* Region/Year NOs are global exclusions (v3.6.1): they ride into
     every lens context, so Songs/Vibes/Genre lenses cannot deal a
     country, language, decade or specific year he struck through.
     YESes stay scoped to ALL + their own lens (Region = country/
     language only, Year = decades + specific years, v3.9.6). */
  const empty = { yesVibes: [], noVibes: [], yesGenres: [], noGenres: [],
    picks: [], yesCountries: [], noCountries: full.noCountries,
    yesLanguages: [], noLanguages: full.noLanguages,
    yesEras: [], noEras: full.noEras,
    yesYears: [], noYears: full.noYears,
    country: '', era: '', nameWords: [], imageLabels: [] };
  if (tab === 'song') return Object.assign(empty, { picks });
  if (tab === 'vibes') return Object.assign(empty, {
    yesVibes: statedWords(j.vibes, 'yes').map(vibeWordKey),
    noVibes: statedWords(j.vibes, 'no').map(vibeWordKey) });
  if (tab === 'genre') return Object.assign(empty, {
    yesGenres: full.yesGenres, noGenres: full.noGenres });
  if (tab === 'region') return Object.assign(empty, {
    yesCountries: full.yesCountries, noCountries: full.noCountries,
    yesLanguages: full.yesLanguages, noLanguages: full.noLanguages,
    country: full.country });
  if (tab === 'year') return Object.assign(empty, {
    yesEras: full.yesEras, noEras: full.noEras,
    yesYears: full.yesYears, noYears: full.noYears,
    era: full.era });
  if (tab === 'name') return Object.assign(empty, { yesVibes: nameWords, nameWords });
  if (tab === 'image') return Object.assign(empty, {
    yesVibes: imageLabels.map(vibeWordKey), imageLabels });
  return full;
}
/* Effective language (v3.6.2): many candidates carry lang:null, so a
   tagged-only fence let Brazilian lo-fi through (Andrew, Region lens,
   NO Brazil/Portuguese/Korea/Korean/France/French/Spanish and no YES
   at all — white chips are neutral, struck chips are NO: Epifania
   "o relógio me desperta", Lo-fi + lang null). Infer from genre,
   script and title words/diacritics so NO can fence it; still-unknown
   stays unknown (null), never a default-English guess. */
const INSTRUMENTAL_GENRES = ['Classical', 'Ambient', 'Synthwave'];
function trackGenres(track) {
  if (!track._genres) track._genres = expandGenres(track);
  return track._genres;
}
function isInstrumentalTrack(track) {
  if (!track) return false;
  if (track.lang === 'Instrumental') return true;
  if (/\binstrumental\b/i.test(track.title || '')) return true;
  /* A known non-English language wins over an instrumental-leaning
     genre (Japanese ambient may sing); English-tagged Classical/
     Ambient/Synthwave candidates are the instrumental ones. */
  if (track.lang && track.lang !== 'English') return false;
  return trackGenres(track).some(g => INSTRUMENTAL_GENRES.includes(g));
}
const PT_STRONG = new Set(('voce nao coracao saudade saudades tambem ' +
  'brasileiro brasileira paciencia relogio lembro chove partiu curtir ' +
  'acenda farol soubesse onde minha ela ele anjo ceu manha obrigado ' +
  'obrigada danca rua cidade praia verao inverno vento fogo lua sonho ' +
  'menina garota mulher vou fica olha sei foi sao ainda quando').split(' '));
const PT_WORDS = new Set(('o a de do da dos das me eu que em um uma ao ' +
  'amor vida noite tempo quero feliz certeza vem tambor sente desperta ' +
  'gente sabe preciso dizer amo toda vez te com sem para mais muito ' +
  'bem dia sol mar flor fica porque ja so tao casa terra agua musica ' +
  'vivo meu seu sua nosso nossa esse essa isso aqui ali la pra pelo ' +
  'pela pelos pelas num numa dum duma lhe nos vos').split(' '));
const ES_WORDS = new Set(('quiero contigo noche corazon amor vida ' +
  'siempre nunca donde cuando porque tambien corazon sueno corazon ' +
  'baila bailando fiesta playa verano invierno fuego tierra agua ' +
  'cielo luna sol mar flor tiempo dia noche hombre mujer casa calle ' +
  'ciudad pueblo corazon').split(' '));
const FR_WORDS = new Set(('je nous amour nuit coeur vie les une est ' +
  'dans sur pour avec mon ton son aux des du la le et en au serpent ' +
  'villes ville').split(' '));
const DE_WORDS = new Set(('ich und liebe nacht herz leben der die das ' +
  'ein eine nicht ist mit fur von zu den dem des im am an auf asche ' +
  'staub alles dreht sich eiszeit abendrot').split(' '));
const EN_WORDS = new Set(('the you your love my mine of and on to is it ' +
  'all night heart baby girl boy man woman home time day life world ' +
  'come go get got want need feel feeling let make take back down up ' +
  'out over under with without for from this that what when where why ' +
  'how who we they she he her him us them one two be been being am are ' +
  'was were will would can could should do does did have has had not ' +
  'no yes if but or as at by in into about after before again once ' +
  'only own same than too very just like know think see look way ' +
  'thing things year years people way ways man men child children ' +
  'other others some any each few more most much many i wanna gonna ' +
  'yours there goes god save queen face days boyish shoulda never ' +
  'allowed lovers fluorescent adolescent jealous lovers rock roll ' +
  'typical girls globe disorder birthday fallen leaves red flag police ' +
  'truck american jesus heaven hell alone round living midnight ' +
  'hallowed thy name electric eye summer let daisy rolling stone rebel ' +
  'another bubble waterfall lean chimes freedom sitting still freak ' +
  'mack knife solitude autumn leaves funny valentine little brown book ' +
  'fever coffee cold feeling good born under bad sign sweet mannish ' +
  'going down say prayer babe sexual healing boxer long nights fire ' +
  'rain hurt bridge troubled water wild choosin texas broken window ' +
  'serenade sunburn mexico honey bar song tipsy remember everything ' +
  'sleepless hotel room super freak fantasy september words funkytown ' +
  'thriller ring bell miss independent classic dilemma scrubs family ' +
  'affair goodies without empire state mind mesmerize smack lose ' +
  'yourself wanted living wrong place underground protection sea ' +
  'eternal rest sound waves overcome unwritten bad romance promiscuous ' +
  'lovefool hung applause sweet escape three birds here comes hotstepper ' +
  'pass dutchie chase devil celebration lovely boat dawn patrol outer ' +
  'space surf city snake dance maggot brain spooky nice decisions black ' +
  'star blank into entombed fool free goodbye christmas transmission ' +
  'public image change dominion mother russia shadowplay garden kiss ' +
  'bang version nine while egypt lion king happy house dear prudence ' +
  'disorder boy extended jealous loverman munich push override drive ' +
  'shadows shine silhouette unwell champagne supernova mount everest ' +
  'petrified modern sins fangs toes salmon pink california burnout ' +
  'silence bird kryptonite fade alone limelight victim changes jenny ' +
  'daisy restless selective perception ballet buildings voodoo child ' +
  'slight return venus furs waterfall tambourine paradise solitude ' +
  'fever hurt photographs memories boston sunburn fantasy september ' +
  'tarzan words alive boo classic dilemma club without step yeah ' +
  'hypnotic broke boys self aware makina mini game poker jamaican ' +
  'wanted underground mysterons protection affirmation null overcome ' +
  'unwritten dishes umbrella applause move celebration fame pipeline ' +
  'tequila rider rescue mavericks alice spooky down walk limits sanity ' +
  'picture starlust bloodhail andromeda days').split(' '));
function titleWords(title) {
  return norm(title || '').split(/[^a-z']+/).filter(Boolean);
}
function inferTitleLang(title, artist) {
  const s = (title || '') + ' ' + (artist || '');
  if (/[\u3040-\u30ff]/.test(s)) return 'Japanese';
  if (/[\uac00-\ud7af]/.test(s)) return 'Korean';
  if (/[\u4e00-\u9fff]/.test(s)) return 'Japanese';
  if (/[\u0400-\u04ff]/.test(s)) return 'Russian';
  const words = titleWords(title);
  const count = set => words.filter(w => set.has(w)).length;
  const ptStrong = count(PT_STRONG), pt = ptStrong + count(PT_WORDS);
  if (/[ãõç]/i.test(title || '') && pt >= 1) return 'Portuguese';
  if (ptStrong >= 1 || pt >= 2) return 'Portuguese';
  if (/[ñ¡¿]/i.test(s) || count(ES_WORDS) >= 2) return 'Spanish';
  if (count(FR_WORDS) >= 2 ||
      (/[àâèêëîïôùûÿæœ]/i.test(title || '') && count(FR_WORDS) >= 1))
    return 'French';
  if (/ß|eiszeit|abendrot|asche/.test(norm(title || '')) || count(DE_WORDS) >= 2 ||
      (/[äöü]/i.test(title || '') && count(DE_WORDS) >= 1))
    return 'German';
  if (/\b(amore|notte|cuore|vita|bella|bello)\b/i.test(title || ''))
    return 'Italian';
  if (words.some(w => /'(t|s|re|ve|ll|d|m)$/.test(w)) ||
      words.some(w => /(ing|in)'?$/.test(w) && w.length > 4) ||
      count(EN_WORDS) >= 2 ||
      words.some(w => w.length >= 4 && EN_WORDS.has(w))) return 'English';
  return null;
}
function effectiveLang(track) {
  if (!track) return null;
  if (track._effLang !== undefined) return track._effLang;
  const lang = computeEffectiveLang(track);
  track._effLang = lang;
  return lang;
}
function computeEffectiveLang(track) {
  if (isInstrumentalTrack(track)) return 'Instrumental';
  if (track.lang) return track.lang;
  const gs = trackGenres(track);
  if (gs.some(g => ['Japanese indie', 'J-pop', 'City pop', 'Vocaloid']
      .includes(g))) return 'Japanese';
  if (gs.includes('K-pop')) return 'Korean';
  if (gs.some(g => ['MPB', 'Bossa nova', 'Samba', 'Brazilian rock', 'Brazilian']
      .includes(g))) return 'Portuguese';
  return inferTitleLang(track.title, track.artist);
}
function countryMatch(track, country) {
  const def = COUNTRIES.find(c => c[0] === country);
  if (!def) return 0;
  if (def[2].some(g => trackGenres(track).includes(g))) return 1;
  const lang = effectiveLang(track);
  if (lang === def[1]) return 1;
  if (lang && lang !== 'Instrumental') return -1;
  return 0;
}
function languageMatch(track, language) {
  const lang = effectiveLang(track);
  if (lang === language) return 1;
  return lang ? -1 : 0;
}
/* Region/Era semantics, exactly as Andrew stated them: YES
   emphasizes, NO excludes, white/unsaid is neutral. The fence is
   NO-only: any NO country/language/year match removes the track
   from recommendations entirely, every lens. YES never fences —
   unknown or mismatched tracks stay in the pool; YES only adds
   score in journeyScore. */
function regionFencedOut(track, ctx) {
  if (!track || !ctx) return false;
  if ((ctx.noCountries || []).some(c => countryMatch(track, c) > 0))
    return true;
  if ((ctx.noLanguages || []).some(l => languageMatch(track, l) > 0))
    return true;
  if ((ctx.noEras || []).some(e => eraMatch(track, e) > 0)) return true;
  /* Specific-year NO fences that exact known year only; an
     unknown-year track is neutral, never guessed out. */
  if (track.year && (ctx.noYears || []).includes(String(track.year)))
    return true;
  return false;
}
function journeyScore(track, ctx) {
  let score = 0, parts = 0;
  if (ctx.yesVibes.length) { score += vibeScore(track, ctx.yesVibes); parts++; }
  if (ctx.yesGenres.length) { score += genreScore(track, ctx.yesGenres); parts++; }
  if (ctx.picks.length) { score += Math.min(100, pickedScore(track, ctx.picks) * 1.1); parts++; }
  if (!parts) {
    /* Nothing stated yet: his own center — saved, much-playlisted first. */
    score = (track.saved ? 30 : 0) + Math.min(30, (track.playlists || []).length * 4)
      + vibeScore(track, []) * 0.4;
  } else score = score / parts;
  for (const v of ctx.noVibes) {
    const m = vibeMatch(track, v);
    if (m >= 80) score -= (m - 70) * 1.6;
  }
  for (const g of ctx.noGenres) {
    const m = genreMatchScore(track, g);
    if (m >= 70) score -= 90;
    else if (m > 0) score -= 25;
  }
  /* YES emphasizes only: a match earns a bonus, mismatch/unknown
     earns nothing and loses nothing. NO already excluded above. */
  const yesCountries = ctx.yesCountries ||
    (ctx.country ? [ctx.country] : []);
  if (yesCountries.some(c => countryMatch(track, c) > 0)) score += 48;
  const yesLanguages = ctx.yesLanguages || [];
  if (yesLanguages.some(l => languageMatch(track, l) > 0)) score += 48;
  const yesEras = ctx.yesEras || (ctx.era ? [ctx.era] : []);
  if (yesEras.some(e => eraMatch(track, e) > 0)) score += 32;
  const yesYears = ctx.yesYears || [];
  if (yesYears.length) {
    const best = Math.max(...yesYears.map(y => yearMatch(track, y)));
    if (best >= 1) score += 56;
    else if (best >= 0.5) score += 24;
    else if (best > 0) score += 12;
  }
  return score;
}
function whyJourney(track, ctx) {
  const bits = [];
  const gs = track._genres || expandGenres(track);
  const exact = ctx.yesGenres.filter(g => genreMatchScore(track, g) >= 70);
  if (exact.length) bits.push(exact.slice(0, 2).join(' + '));
  else {
    const near = ctx.yesGenres.filter(g => genreMatchScore(track, g) > 0);
    if (near.length) bits.push('close to ' + near[0]);
  }
  const matched = ctx.yesVibes.filter(v => vibeMatch(track, v) >= 78);
  if (matched.length) bits.push(matched.slice(0, 2).join(' · ').toLowerCase());
  if (ctx.picks.length) {
    const same = ctx.picks.find(p => norm(p.artist) === norm(track.artist));
    if (same) bits.push('same artist as “' + same.title + '”');
    else {
      const pickGenres = new Set();
      ctx.picks.forEach(p => (p._genres || expandGenres(p)).forEach(g => pickGenres.add(g)));
      const shared = gs.filter(g => pickGenres.has(g));
      if (shared.length && !exact.length) bits.push('shares ' + shared[0] + ' with your reference songs');
    }
  }
  const hitCountry = (ctx.yesCountries || []).find(c =>
    countryMatch(track, c) > 0);
  if (hitCountry) bits.push(hitCountry);
  const hitLanguage = (ctx.yesLanguages || []).find(l =>
    languageMatch(track, l) > 0);
  if (hitLanguage) bits.push(hitLanguage);
  const hitEra = (ctx.yesEras || []).find(e => eraMatch(track, e) > 0);
  if (hitEra) bits.push(hitEra);
  const hitYear = (ctx.yesYears || []).find(y =>
    yearMatch(track, y) >= 1);
  if (hitYear) bits.push(hitYear);
  if (!bits.length) bits.push(gs.slice(0, 2).join(' + ') || 'close to your center');
  return bits.join(' · ');
}
/* Hard new/library fence (v3.1.3, Andrew: bottom-half recommendations
   were all playlist-only library songs he already has).
   Root cause was the old not-liked pool: !saved admitted all 3,228
   playlist-only library tracks against only 589 new candidates, and
   the nothing-stated score adds a playlist-count bonus new songs can
   never earn, so the deal window (top ~60) was 100% playlist-only in
   the empty/Song/Name/Image contexts. That pool is gone: every
   bottom-half grid, every tab, both layers, deals ONLY from 'new'.
   'new' = genuinely new: not liked, not in any playlist — fenced by
   track ID *and* by normalized title+artist against the full library,
   so a different-ID version of a library song (Misirlou vs "Misirlou
   - Single Version", Lullaby vs "Lullaby - 2010 Remaster") is library,
   not new. 'library' = inside only (journey-end More from your
   library). Any other section name fails closed to 'new' — there is
   no mixed/not-liked path back in. Reference/final/kicked never
   come back. */
function trackKey(t) {
  const clean = s => norm(s).replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim().replace(/\s+/g, ' ');
  /* Version suffixes don't make a library song new: drop bracketed
     qualifiers and everything after " - " (remaster/single version/
     short mix…), falling back to the full title if that empties it. */
  const title = clean(String((t && t.title) || '')
    .replace(/\s*[\[(][^\])]*[\])]\s*/g, ' ')
    .replace(/\s+-\s+.*$/, '')) || clean((t && t.title) || '');
  /* Primary artist only: "Nujabes, Cise Starr" is Nujabes; feat./with
     guests, "&" vs "and", and a leading "the" don't split identity. */
  const artist = clean(String((t && t.artist) || '')
    .replace(/\s+(feat\.?|featuring|with)\s+.*$/i, '')
    .split(',')[0]
    .replace(/&/g, ' and '))
    .replace(/^the /, '');
  return title + '|' + artist;
}
const isLibraryTrack = t => !!(t && (t.saved || t.library ||
  (t.playlists && t.playlists.length)));
function libraryFence(tracks) {
  const ids = new Set(), keys = new Set();
  (tracks || []).forEach(t => {
    if (isLibraryTrack(t)) { ids.add(t.id); keys.add(trackKey(t)); }
  });
  return { ids, keys };
}
function isGenuinelyNew(t, fence) {
  if (!t || isLibraryTrack(t)) return false;
  if (fence && (fence.ids.has(t.id) || fence.keys.has(trackKey(t))))
    return false;
  return true;
}
function recommendPool(tracks, ctx, section, journey, excludeIds) {
  const j = journey || {};
  const exclude = new Set(excludeIds || []);
  (j.referenceIds || []).forEach(id => exclude.add(id));
  (j.finalIds || []).forEach(id => exclude.add(id));
  Object.keys(j.kicked || {}).forEach(id => exclude.add(id));
  const fence = libraryFence(tracks);
  return tracks
    .filter(t => !exclude.has(t.id))
    .filter(t => !genreFencedOut(t, ctx))
    .filter(t => section === 'library'
      ? isLibraryTrack(t)
      : isGenuinelyNew(t, fence) && !regionFencedOut(t, ctx))
    .map(t => ({ track: t, score: journeyScore(t, ctx) }))
    .sort((a, b) => b.score - a.score || a.track.title.localeCompare(b.track.title))
    .map(x => x.track);
}
/* Deal from a ranked pool without repeating anything in `seen`.
   Weighted window so deals feel fresh, max 2 per artist where possible. */
function dealRanked(pool, seen, count, rng) {
  const n = count || 9;
  const rand = rng || Math.random;
  const seenSet = new Set(seen || []);
  const fresh = pool.filter(t => !seenSet.has(t.id));
  const windowSize = Math.min(fresh.length, Math.max(n * 8, 60));
  const bag = fresh.slice(0, windowSize).map((t, i) => ({ t, w: 1 / (1 + i / 10) }));
  const dealt = [], artistCount = new Map();
  while (dealt.length < n && bag.length) {
    const total = bag.reduce((s, x) => s + x.w, 0);
    let r = rand() * total, idx = 0;
    while (idx < bag.length - 1 && (r -= bag[idx].w) > 0) idx++;
    const [pick] = bag.splice(idx, 1);
    const a = norm(pick.t.artist);
    if ((artistCount.get(a) || 0) >= 2 && bag.length > n) continue;
    artistCount.set(a, (artistCount.get(a) || 0) + 1);
    dealt.push(pick.t);
  }
  return dealt;
}
/* Spotify embed; autoplay=1 after an explicit tap (Play / Next / Prev).
   Spotify/the browser may still require interaction inside the embed.
   v3.1.2: the plain embed is only the fallback — the primary player is
   Spotify's Embed IFrame API (loadEntity + play() on Next/Prev taps),
   because autoplay=1 alone did not autoplay on Andrew's phone. */
function spotifyEmbedUrl(id, autoplay) {
  return 'https://open.spotify.com/embed/track/' + id +
    '?utm_source=generator' + (autoplay ? '&autoplay=1' : '');
}
function spotifyTrackUri(id) { return 'spotify:track:' + id; }

/* ---- Real Spotify playlist export (v3.4.3) ----
   Authorization Code + PKCE, no secret, no backend (same pattern as
   the test-version import). Scopes only modify playlists; the token
   lives in memory/sessionStorage for the export session, never in
   localStorage. Create = POST /me/playlists, add =
   POST /playlists/{id}/items in batches of 100 (current endpoints;
   the /users/{id}/playlists and /tracks forms are deprecated). */
const SPOTIFY_EXPORT_SCOPES =
  'playlist-modify-private playlist-modify-public';
const SPOTIFY_SYNC_SCOPES =
  'user-library-read playlist-read-private playlist-read-collaborative';
const SPOTIFY_ALL_SCOPES = SPOTIFY_SYNC_SCOPES + ' ' + SPOTIFY_EXPORT_SCOPES;
const SPOTIFY_EXPORT_REDIRECT =
  'https://unders0und.github.io/song-finder/';
function spotifyExportName(journeyName, date) {
  const name = String(journeyName || '').trim();
  if (name) return name.slice(0, 100);
  let d = date instanceof Date ? date : new Date(date || Date.now());
  if (isNaN(d)) d = new Date();
  const pad = n => String(n).padStart(2, '0');
  const iso = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' +
    pad(d.getDate()); /* local date, not UTC */
  return 'Active Listening ' + iso;
}
function chunkIds(ids, size) {
  const n = Math.max(1, size || 100), out = [];
  const list = [...(ids || [])];
  for (let i = 0; i < list.length; i += n) out.push(list.slice(i, i + n));
  return out;
}
function base64UrlEncode(bytes) {
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  const b64 = typeof btoa !== 'undefined' ? btoa(bin)
    : Buffer.from(bin, 'binary').toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function pkceRandomString(len, cryptoObj) {
  const c = cryptoObj || (typeof crypto !== 'undefined' ? crypto : null);
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const buf = new Uint8Array(len);
  c.getRandomValues(buf);
  return [...buf].map(b => chars[b % chars.length]).join('');
}
function pkceChallenge(verifier, cryptoObj) {
  const c = cryptoObj || (typeof crypto !== 'undefined' ? crypto : null);
  return c.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
    .then(buf => base64UrlEncode(new Uint8Array(buf)));
}
function buildSpotifyAuthUrl(clientId, redirectUri, challenge, state, scopes) {
  const p = new URLSearchParams({
    client_id: clientId, response_type: 'code', redirect_uri: redirectUri,
    code_challenge_method: 'S256', code_challenge: challenge,
    state: state, scope: scopes || SPOTIFY_ALL_SCOPES,
  });
  return 'https://accounts.spotify.com/authorize?' + p.toString();
}
function spotifyErrorMessage(status) {
  if (status === 401)
    return 'Spotify login expired or was not approved. Connect again.';
  if (status === 403)
    return 'This Spotify account is not on the allowlist yet (403). ' +
      'Tell Andrew to add you, then connect again.';
  if (status === 429)
    return 'Spotify is rate-limiting right now (429). Wait a minute and ' +
      'try again in a minute.';
  return 'Spotify request failed (' + status + '). Try again in a minute.';
}
function spotifyApi(fetchFn, token, method, url, body, sleepFn) {
  let attempt = 0;
  const sleep = sleepFn ||
    (ms => new Promise(r => setTimeout(r, ms)));
  const go = () => fetchFn(url, {
    method: method,
    headers: Object.assign({ Authorization: 'Bearer ' + token },
      body ? { 'Content-Type': 'application/json' } : {}),
    body: body ? JSON.stringify(body) : undefined,
  }).then(res => {
    if (res.status === 429 && attempt < 3) {
      attempt++;
      const wait = Math.min(15, Number(
        (res.headers && res.headers.get &&
          res.headers.get('Retry-After')) || 2)) * 1000;
      return sleep(wait).then(go);
    }
    if (!res.ok) {
      const err = new Error(spotifyErrorMessage(res.status));
      err.status = res.status;
      throw err;
    }
    return res.status === 204 ? {} : res.json();
  });
  return go();
}
function exchangeSpotifyCode(fetchFn, clientId, redirectUri, code, verifier) {
  const body = new URLSearchParams({
    grant_type: 'authorization_code', code: code,
    redirect_uri: redirectUri, client_id: clientId,
    code_verifier: verifier,
  });
  return fetchFn('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  }).then(res => {
    if (!res.ok) throw new Error('Spotify login could not be completed (' +
      res.status + '). If this account is not on the allowlist yet, ' +
      'tell Andrew to add you, then connect again.');
    return res.json();
  }).then(data => {
    if (!data.access_token)
      throw new Error('Spotify did not return a token. Connect again.');
    return { token: data.access_token, scope: data.scope || '',
      expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000 };
  });
}
/* Create the playlist, then add every track in order, 100 per call.
   onProgress(label, fraction). Resolves {id, url, name, added}. */
function exportPlaylistToSpotify(opts) {
  const fetchFn = opts.fetchFn, token = opts.token;
  const ids = [...new Set(opts.ids || [])];
  const name = spotifyExportName(opts.name, opts.date);
  const progress = opts.onProgress || (() => {});
  if (!ids.length)
    return Promise.reject(new Error('Playlist is empty — nothing to export.'));
  progress('Creating playlist…', 0.05);
  return spotifyApi(fetchFn, token, 'POST',
    'https://api.spotify.com/v1/me/playlists',
    { name: name, public: !!opts.isPublic,
      description: 'Made with Active Listening' }, opts.sleepFn)
    .then(pl => {
      if (!pl || !pl.id)
        throw new Error('Spotify did not return the new playlist. ' +
          'Check your Spotify library before exporting again.');
      const batches = chunkIds(ids, 100);
      let added = 0;
      let chain = Promise.resolve();
      batches.forEach((batch, i) => {
        chain = chain.then(() => {
          progress('Adding songs… ' + added + ' / ' + ids.length,
            0.1 + 0.85 * (ids.length ? added / ids.length : 1));
          return spotifyApi(fetchFn, token, 'POST',
            'https://api.spotify.com/v1/playlists/' + pl.id + '/items',
            { uris: batch.map(spotifyTrackUri) }, opts.sleepFn)
            .then(() => { added += batch.length; });
        });
      });
      return chain.then(() => {
        progress('Done', 1);
        return { id: pl.id, name: name, added: added,
          url: (pl.external_urls && pl.external_urls.spotify) ||
            'https://open.spotify.com/playlist/' + pl.id };
      });
    });
}
/* ---- Proper Spotify sync (v3.5.0) ----
   The baked snapshot is only a fallback / enrichment source. A synced
   library fully replaces snapshot playlists + library tracks; the
   generic candidate pool is retained and fenced against the synced
   library. Known tracks keep snapshot genre/vibe/language/situation
   tags. New tracks are enriched from artist genres (when Spotify
   returns them), the artist map, playlist names, language and year. */
const SPOTIFY_GENRE_RULES = [
  [/shoegaze/, 'Shoegaze'], [/dream pop/, 'Dream pop'],
  [/japanese indie|j-indie|shibuya-kei/, 'Japanese indie'],
  [/j-pop|japanese pop|anime/, 'J-pop'], [/city pop/, 'City pop'],
  [/vocaloid/, 'Vocaloid'], [/post-punk/, 'Post-punk'],
  [/goth|darkwave|deathrock/, 'Goth'], [/new wave/, 'New wave'],
  [/indie rock|indie pop|modern rock/, 'Indie rock'],
  [/alternative rock|alt-rock/, 'Alternative rock'],
  [/garage/, 'Garage rock'], [/punk|hardcore|emo/, 'Punk'],
  [/hard rock/, 'Hard rock'],
  [/metal|metalcore|deathcore|doom|sludge/, 'Metal'],
  [/classic rock|album rock|heartland rock/, 'Classic rock'],
  [/surf/, 'Surf rock'], [/psychedelic|psych/, 'Psychedelic'],
  [/jangle/, 'Jangle pop'],
  [/brazilian rock|rock nacional|brazilian alternative/, 'Brazilian rock'],
  [/\bmpb\b|musica popular brasileira|brazilian pop|nova mpb/, 'MPB'],
  [/bossa nova/, 'Bossa nova'], [/samba|pagode/, 'Samba'],
  [/jazz/, 'Jazz'], [/blues/, 'Blues'],
  [/folk|singer-songwriter|americana|indie folk/, 'Folk'],
  [/country/, 'Country'], [/soul|motown/, 'Soul'],
  [/funk/, 'Funk'], [/disco/, 'Disco'],
  [/r&b|rnb|neo soul|contemporary r&b/, 'R&B'],
  [/hip hop|hip-hop|rap|trap|boom bap/, 'Hip-hop'],
  [/synthwave|retrowave|chillwave/, 'Synthwave'],
  [/ambient|drone/, 'Ambient'], [/trip hop|trip-hop|downtempo/, 'Trip-hop'],
  [/lo-fi|lofi|chillhop/, 'Lo-fi'],
  [/electronic|electronica|edm|house|techno|dance|dubstep|drum and bass|idm|electro/, 'Electronic'],
  [/k-pop|korean pop/, 'K-pop'], [/classical|orchestra|piano/, 'Classical'],
  [/reggae|dub|ska/, 'Reggae'], [/pop/, 'Pop'],
];
function mapSpotifyGenres(spotifyGenres) {
  const out = [];
  (spotifyGenres || []).forEach(g => {
    const s = String(g).toLowerCase();
    for (const [re, genre] of SPOTIFY_GENRE_RULES) {
      if (re.test(s)) {
        if (!out.includes(genre)) out.push(genre);
        break;
      }
    }
  });
  return out.slice(0, 4);
}
const GENRE_VIBE_VECTORS = {
  'Shoegaze': [88,55,40,45], 'Dream pop': [90,45,50,35],
  'Japanese indie': [70,45,60,50], 'J-pop': [55,25,90,75],
  'City pop': [70,30,85,65], 'Vocaloid': [60,40,85,80],
  'Post-punk': [50,88,20,60], 'Goth': [55,95,12,55],
  'New wave': [50,60,55,70], 'Indie rock': [55,50,55,65],
  'Alternative rock': [50,60,45,75], 'Garage rock': [35,55,55,88],
  'Punk': [25,65,45,97], 'Hard rock': [30,70,40,90],
  'Metal': [30,90,18,95], 'Classic rock': [45,45,60,72],
  'Surf rock': [55,25,90,78], 'Psychedelic': [78,55,55,55],
  'Jangle pop': [65,35,80,62], 'Brazilian rock': [50,50,65,70],
  'MPB': [72,35,72,48], 'Bossa nova': [85,25,70,32],
  'Samba': [55,20,95,85], 'Jazz': [75,45,60,45],
  'Blues': [45,70,35,60], 'Folk': [72,55,50,38],
  'Country': [55,40,70,55], 'Soul': [65,40,75,62],
  'Funk': [45,35,85,88], 'Disco': [55,20,95,90],
  'R&B': [68,45,70,58], 'Hip-hop': [50,60,55,80],
  'Electronic': [60,50,70,85], 'Synthwave': [72,70,45,72],
  'Ambient': [95,40,45,15], 'Trip-hop': [80,78,30,45],
  'Lo-fi': [85,40,55,30], 'Pop': [50,22,92,78],
  'K-pop': [55,22,95,88], 'Classical': [82,42,52,30],
  'Reggae': [70,25,90,60],
};
function vibeForGenres(genres, playlistNames) {
  const vs = (genres || []).map(g => GENRE_VIBE_VECTORS[g]).filter(Boolean);
  let base = vs.length
    ? [0,1,2,3].map(i => vs.reduce((s, v) => s + v[i], 0) / vs.length)
    : [50,50,50,55];
  /* Playlist names are real human filing: "dreamy shower", "dark
     night" etc. nudge the derived vector toward that vibe. */
  const words = [];
  (playlistNames || []).forEach(n => parseNameWords(n).forEach(w => {
    if (!words.includes(w)) words.push(w);
  }));
  words.forEach(w => {
    const def = VIBE_BY_NAME[w] || VIBE_BY_NAME[vibeWordKey(w)];
    if (def && Array.isArray(def.target))
      base = base.map((v, i) => v * 0.78 + def.target[i] * 0.22);
  });
  return base.map(v => Math.round(Math.max(0, Math.min(100, v))));
}
function guessTrackLang(title, artist) {
  /* Synced-library derivation: shared title inference (v3.6.2, incl.
     Portuguese words/diacritics); English remains the library-only
     fallback — candidate NO fences use effectiveLang, where unknown
     stays unknown. */
  return inferTitleLang(title, artist) || 'English';
}
function situationsForGenres(genres, playlistNames) {
  const out = [];
  (playlistNames || []).forEach(n => parseNameWords(n).forEach(w => {
    const sit = SITUATION_OF[w] || (['Shower','Night drive','Zoning out',
      'Guitar inspiration'].includes(w) ? w : '');
    if (sit && !out.includes(sit)) out.push(sit);
  }));
  VIBE_DEFS.forEach(([, , gs, sits]) => {
    if ((genres || []).some(g => gs.includes(g)))
      (sits || []).forEach(s => { if (!out.includes(s)) out.push(s); });
  });
  return out.slice(0, 3);
}
function usableSpotifyTrack(t) {
  return !!(t && t.id && t.name && !t.is_local &&
    (!t.type || t.type === 'track'));
}
function convertSpotifyLibrary(input) {
  const liked = (input && input.liked) || [];
  const playlists = (input && input.playlists) || [];
  const artistGenres = (input && input.artistGenres) || {};
  const snapshotById = new Map(((input && input.snapshotTracks) || [])
    .map(t => [t.id, t]));
  const playlistNamesById = new Map();
  playlists.forEach(pl => (pl.tracks || []).forEach(t => {
    if (!usableSpotifyTrack(t)) return;
    const names = playlistNamesById.get(t.id) || [];
    if (pl.name && !names.includes(pl.name)) names.push(pl.name);
    playlistNamesById.set(t.id, names);
  }));
  const byId = new Map();
  function add(t, saved) {
    if (!usableSpotifyTrack(t)) return null;
    const existing = byId.get(t.id);
    if (existing) {
      if (saved) existing.saved = true;
      return existing;
    }
    const artistNames = (t.artists || []).map(a => a && a.name).filter(Boolean);
    const artist = artistNames.join(', ');
    const known = snapshotById.get(t.id) || null;
    const lang = (known && known.lang) || guessTrackLang(t.name, artist);
    /* Raw Spotify genre strings are the source of truth (v3.7.0),
       stored verbatim for every track, known snapshot tracks too.
       The mapped/invented tags below are only the fallback for
       artists Spotify returns no genres for. */
    const spotifyGenres = [];
    (t.artists || []).forEach(a => {
      if (!a) return;
      (artistGenres[a.id] || []).forEach(g => {
        const raw = String(g).trim();
        if (raw && !spotifyGenres.includes(raw)) spotifyGenres.push(raw);
      });
    });
    let derived = mapSpotifyGenres(spotifyGenres);
    /* Playlist names often carry the genre when artist metadata is
       thin ("Chill lo-fi", "Dark 80's", "midnight jazz"). */
    (playlistNamesById.get(t.id) || []).forEach(name => {
      mapSpotifyGenres([name]).forEach(g => {
        if (!derived.includes(g)) derived.push(g);
      });
    });
    derived = expandGenres({ artist: artist, lang: lang, genres: derived })
      .slice(0, 5);
    const genres = spotifyGenres.length ? derived
      : (known && known.genres && known.genres.length
        ? [...known.genres] : derived);
    const expanded = expandGenres({ artist: artist, lang: lang,
      genres: genres });
    const album = t.album || {};
    const year = Number(String(album.release_date || '').slice(0, 4)) ||
      (known && known.year) || 0;
    const track = {
      id: t.id, title: t.name, artist: artist,
      saved: !!saved, library: true,
      genres: genres, spotifyGenres: spotifyGenres, lang: lang,
      vibe: known && Array.isArray(known.vibe) && known.vibe.length === 4
        ? [...known.vibe]
        : vibeForGenres(expanded, playlistNamesById.get(t.id) || []),
      situations: known && known.situations && known.situations.length
        ? [...known.situations]
        : situationsForGenres(expanded, playlistNamesById.get(t.id) || []),
    };
    if (t.explicit || (known && known.explicit)) track.explicit = true;
    if (album.name || (known && known.album))
      track.album = album.name || known.album;
    if (year) track.year = year;
    byId.set(t.id, track);
    return track;
  }
  const likedIds = [];
  liked.forEach(t => {
    const tr = add(t, true);
    if (tr && !likedIds.includes(tr.id)) likedIds.push(tr.id);
  });
  const outPlaylists = [{ id: 'spotify:playlist:liked-songs',
    name: 'Liked Songs', trackIds: likedIds }];
  playlists.forEach(pl => {
    const ids = [];
    (pl.tracks || []).forEach(t => {
      const tr = add(t, false);
      if (tr && !ids.includes(tr.id)) ids.push(tr.id);
    });
    outPlaylists.push({ id: 'spotify:playlist:' + pl.id,
      name: pl.name || 'Playlist', trackIds: ids });
  });
  const now = input && input.now ? new Date(input.now) : new Date();
  const allTracks = [...byId.values()];
  const withSpotify = allTracks.filter(t =>
    t.spotifyGenres && t.spotifyGenres.length).length;
  return {
    genreCoverage: { tracks: allTracks.length,
      withSpotifyGenres: withSpotify,
      artists: Object.keys(artistGenres).length,
      artistsWithGenres: Object.values(artistGenres)
        .filter(gs => gs && gs.length).length },
    generated: now.toISOString().slice(0, 10),
    librarySnapshot: now.toISOString().slice(0, 10),
    syncedAt: now.toISOString(),
    userId: (input && input.userId) || '',
    displayName: (input && input.displayName) || '',
    playlists: outPlaylists,
    tracks: allTracks,
  };
}
/* Synced library + generic candidates. Snapshot library tracks and
   playlists do NOT carry over: removed songs disappear, another
   person's sync shows none of Andrew's library. Candidates are
   stripped of saved/library/playlist membership and fenced later
   against the synced library by ID + title/artist. */
function mergeSyncedLibrary(snapshotData, synced) {
  const snap = snapshotData || {};
  const lib = synced || {};
  const libIds = new Set((lib.tracks || []).map(t => t.id));
  const candidates = (snap.tracks || [])
    .filter(t => !t.saved && !t.library && !libIds.has(t.id))
    .map(t => {
      const c = Object.assign({}, t);
      delete c.saved; delete c.library; delete c.playlists;
      return c;
    });
  return {
    generated: lib.generated || snap.generated || '',
    librarySnapshot: lib.librarySnapshot || '',
    catalogGenerated: snap.catalogGenerated || '',
    syncedAt: lib.syncedAt || '',
    userId: lib.userId || '',
    displayName: lib.displayName || '',
    genreCoverage: lib.genreCoverage || null,
    playlists: lib.playlists || [],
    tracks: [...(lib.tracks || []), ...candidates],
  };
}
function fetchSpotifyPages(fetchFn, token, firstUrl, onPage, sleepFn) {
  const items = [];
  const page = url => spotifyApi(fetchFn, token, 'GET', url, null, sleepFn)
    .then(data => {
      (data.items || []).forEach(it => { if (it) items.push(it); });
      if (onPage) onPage(items.length, data.total || items.length);
      return data.next ? page(data.next) : items;
    });
  return page(firstUrl);
}
function importSpotifyLibrary(opts) {
  const fetchFn = opts.fetchFn, token = opts.token;
  const progress = opts.onProgress || (() => {});
  const sleepFn = opts.sleepFn;
  const snapshotById = new Map((opts.snapshotTracks || [])
    .map(t => [t.id, t]));
  let user = {}, liked = [], playlistMetas = [], skippedPlaylists = 0;
  progress('Connecting to Spotify…', 0.01);
  return spotifyApi(fetchFn, token, 'GET',
    'https://api.spotify.com/v1/me', null, sleepFn)
    .catch(() => ({})) /* identity is for per-account state; not fatal */
    .then(me => {
      user = me || {};
      progress('Liked songs…', 0.03);
      return fetchSpotifyPages(fetchFn, token,
        'https://api.spotify.com/v1/me/tracks?limit=50',
        (n, total) => progress('Liked songs… ' + n + ' / ' + total,
          0.03 + 0.17 * (total ? n / total : 1)), sleepFn);
    })
    .then(items => {
      liked = items.map(it => it && (it.track || it.item))
        .filter(usableSpotifyTrack);
      progress('Playlists…', 0.22);
      return fetchSpotifyPages(fetchFn, token,
        'https://api.spotify.com/v1/me/playlists?limit=50', null, sleepFn);
    })
    .then(metas => {
      playlistMetas = metas.filter(p => p && p.id);
      const playlists = [];
      let chain = Promise.resolve();
      playlistMetas.forEach((meta, i) => {
        chain = chain.then(() => {
          progress('Playlist ' + (i + 1) + ' / ' + playlistMetas.length +
            ' — ' + (meta.name || ''),
            0.25 + 0.5 * (playlistMetas.length
              ? i / playlistMetas.length : 1));
          return fetchSpotifyPages(fetchFn, token,
            'https://api.spotify.com/v1/playlists/' +
              encodeURIComponent(meta.id) + '/items?limit=100',
            null, sleepFn)
            .then(items => {
              playlists.push({ id: meta.id, name: meta.name,
                tracks: items.map(it => it && (it.item || it.track))
                  .filter(usableSpotifyTrack) });
            })
            .catch(err => {
              /* A Spotify-owned / unavailable playlist must not kill
                 the whole sync; liked + the rest still land. */
              if (err && (err.status === 403 || err.status === 404)) {
                skippedPlaylists++;
                playlists.push({ id: meta.id, name: meta.name, tracks: [] });
                return;
              }
              throw err;
            });
        });
      });
      return chain.then(() => playlists);
    })
    .then(playlists => {
      /* Artist genres from Spotify itself (v3.7.0, Andrew): fetch
         for ALL artists in the library, known snapshot tracks too,
         no 300 cap — ~45 batch calls cover his whole library.
         Batch artists was removed for newer Spotify apps, so try
         it, then fall back to single-artist lookups, most frequent
         first (adaptive: if Spotify returns no genres at all,
         stop instead of burning requests). */
      const counts = new Map();
      const consider = t => {
        (t.artists || []).forEach(a => {
          if (a && a.id) counts.set(a.id, (counts.get(a.id) || 0) + 1);
        });
      };
      liked.forEach(consider);
      playlists.forEach(pl => pl.tracks.forEach(consider));
      const ids = [...counts.keys()].sort((a, b) =>
        (counts.get(b) || 0) - (counts.get(a) || 0));
      const artistGenres = {};
      if (!ids.length) return { playlists, artistGenres };
      progress('Learning genres…', 0.78);
      const batch = ids.slice(0, 50);
      return spotifyApi(fetchFn, token, 'GET',
        'https://api.spotify.com/v1/artists?ids=' + batch.join(','),
        null, sleepFn)
        .then(data => {
          let found = 0;
          (data.artists || []).forEach(a => {
            if (a && a.id) {
              artistGenres[a.id] = a.genres || [];
              if (artistGenres[a.id].length) found++;
            }
          });
          if (!found) return null;
          let chain = Promise.resolve();
          for (let i = 50; i < ids.length; i += 50) {
            const part = ids.slice(i, i + 50);
            chain = chain.then(() => {
              progress('Learning genres… ' + Math.min(ids.length, i + 50) +
                ' / ' + ids.length, 0.78 + 0.18 * (i / ids.length));
              return spotifyApi(fetchFn, token, 'GET',
                'https://api.spotify.com/v1/artists?ids=' + part.join(','),
                null, sleepFn)
                .then(d => (d.artists || []).forEach(a => {
                  if (a && a.id) artistGenres[a.id] = a.genres || [];
                }))
                .catch(() => {});
            });
          }
          return chain;
        })
        .catch(() => null)
        .then(batchDone => {
          if (batchDone !== null && Object.keys(artistGenres).length)
            return { playlists, artistGenres };
          /* Single-artist fallback, most frequent first, all artists. */
          let done = 0, found = 0, stop = false;
          const worker = () => {
            if (stop || done >= ids.length) return Promise.resolve();
            const id = ids[done++];
            return spotifyApi(fetchFn, token, 'GET',
              'https://api.spotify.com/v1/artists/' +
                encodeURIComponent(id), null, sleepFn)
              .then(a => {
                if (a && a.id) {
                  artistGenres[a.id] = a.genres || [];
                  if (artistGenres[a.id].length) found++;
                }
              })
              .catch(err => {
                if (err && err.status === 429) stop = true;
              })
              .then(() => {
                if (done === 12 && !found) stop = true;
                if (done % 25 === 0)
                  progress('Learning genres… ' + done + ' / ' +
                    ids.length, 0.78 + 0.18 * (done / ids.length));
                return worker();
              });
          };
          return Promise.all([worker(), worker(), worker(), worker()])
            .then(() => ({ playlists, artistGenres }));
        });
    })
    .then(({ playlists, artistGenres }) => {
      progress('Building your library…', 0.99);
      const lib = convertSpotifyLibrary({
        liked: liked, playlists: playlists, artistGenres: artistGenres,
        snapshotTracks: opts.snapshotTracks || [],
        userId: user.id || '', displayName: user.display_name || '',
        now: opts.now,
      });
      lib.skippedPlaylists = skippedPlaylists;
      progress('Done', 1);
      return lib;
    });
}
/* Card tap state machine (v3.9.3, Andrew): reference tap = seed;
   tap seeded = buttons; tap with buttons = undo seed.
   Recommendation tap NEVER likes/harvests: it highlights and
   shows Add/Kick/Later/Play immediately; explicit Add harvests;
   retap with buttons visible untaps (and an added recommendation
   leaves the Added modal's Recommendations tab, like an unseeded
   reference leaves Reference). Hold = kick screen. */
function cardTapAction(liked, buttonsVisible, isRecommendation) {
  if (buttonsVisible) return 'unlike';
  if (isRecommendation) return 'showButtons';
  return liked ? 'showButtons' : 'like';
}
/* Portal evolution (v3.3.0): NO counter/badge/number. The circular
   portal transforms with every pick — energy accumulates by source
   (violet = harvested recommendations, amber = reference seeds),
   each capped at 8, total charge brightens/opens the core.
   Deselecting reverses. */
const PORTAL_HUES = ['#b79cff', '#ffc37f'];
function portalCharge(counts) {
  const list = (counts && counts.length) ? counts : [0];
  const fracs = list.map(n =>
    Math.min(1, Math.max(0, n || 0) / 8));
  return { fracs, power: fracs.reduce((a, b) => a + b, 0) / fracs.length };
}
/* Art fetching discipline (v3.1.1, after a real 429): Spotify oEmbed is
   rate-limited, so art is visible-only, queued, deduped and cached.
   Library used to fire 201 concurrent oEmbed requests on load. */
const ART_MAX_CONCURRENT = 2;
const ART_START_DELAY_MS = 300;
const ART_FAIL_BACKOFF_MS = 15 * 60 * 1000;
const ART_429_COOLDOWN_MS = 5 * 60 * 1000;
function artFetchDecision(key, cache, attempted, failures, now, cooldownUntil) {
  if (!key || (cache && cache[key])) return 'cached';
  if (attempted && attempted.has(key)) return 'attempted';
  if (cooldownUntil && now < cooldownUntil) return 'cooldown';
  if (failures && failures[key] && now < failures[key]) return 'backoff';
  return 'fetch';
}
function artCooldownMs(status, retryAfterSec) {
  if (status !== 429) return ART_FAIL_BACKOFF_MS;
  const ra = Number(retryAfterSec);
  if (Number.isFinite(ra) && ra > 0)
    return Math.min(Math.max(ra * 1000, 30000), 30 * 60 * 1000);
  return ART_429_COOLDOWN_MS;
}
/* One persistent player iframe: src changes only on a real track change
   (or an explicit retry), never on Like/Kick/Later panel re-renders. */
function embedNeedsSrcChange(currentId, currentAutoplay, nextId, nextAutoplay, force) {
  if (force) return true;
  if (!currentId) return true;
  return currentId !== nextId || !!currentAutoplay !== !!nextAutoplay;
}
function addIdOnce(list, id) {
  const out = [...(list || [])];
  if (!out.includes(id)) out.push(id);
  return out;
}
function toggleInList(list, id) {
  const out = [...(list || [])];
  const i = out.indexOf(id);
  if (i >= 0) out.splice(i, 1); else out.push(id);
  return out;
}
function closeGenres(genre) { return [...(RELATED[genre] || [])]; }
function nameSuggestions(journey, playlistNames) {
  const j = journey || {};
  const yes = [...statedWords(j.vibes, 'yes'), ...statedWords(j.genres, 'yes')];
  const out = [];
  if (yes.length >= 2) out.push(yes[0] + ' ' + yes[1]);
  if (yes.length >= 1) out.push(yes[0] + ' songs');
  const yesCountry = statedWords(statementMap(j, 'countries', 'country'), 'yes')[0];
  const yesEra = statedWords(statementMap(j, 'eras', 'era'), 'yes')[0];
  if (yesCountry && yes.length) out.push(yesCountry + ' ' + yes[0].toLowerCase());
  if (yesEra && yes.length) out.push(yesEra + ' ' + yes[0].toLowerCase());
  const style = (playlistNames || []).filter(n =>
    n && n.length <= 28 && !/liked songs|your top|weekend vibes|jam #|\(b\)/i.test(n));
  return { fromJourney: [...new Set(out)].slice(0, 4), style: style.slice(0, 6) };
}

/* Based on your picks (v3.8.0, Andrew): the top of Genre / Vibes /
   Region / Year suggests from the songs he picked — reference
   seeds + Added recommendations in the playlist. Matching = on
   the picks themselves; recommended = close to the matching ones
   (genre neighbors incl. not-in-library darkwave beside goth,
   compass-adjacent vibes, adjacent eras / same-language
   countries). No picks = no section. */
function basedOnPicks(pickTracks, catalog) {
  const picks = (pickTracks || []).filter(Boolean);
  if (!picks.length) return null;
  const count = (items, keyFn) => {
    const m = new Map();
    items.forEach(it => {
      const k = keyFn(it);
      if (k) m.set(k, (m.get(k) || 0) + 1);
    });
    return [...m.entries()].sort((a, b) => b[1] - a[1] ||
      String(a[0]).localeCompare(String(b[0]))).map(([k]) => k);
  };
  /* Genres */
  const genreMatching = count(picks.flatMap(t => trackGenreKeys(t)), k => k)
    .slice(0, 10);
  const genreRecScore = new Map();
  genreMatching.forEach((g, i) => {
    similarGenres(catalog, g, 6).forEach((sim, j) => {
      if (genreMatching.includes(sim)) return;
      genreRecScore.set(sim, (genreRecScore.get(sim) || 0) +
        (genreMatching.length - i) * (6 - j));
    });
  });
  const genreRecommended = [...genreRecScore.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([k]) => k).slice(0, 8);
  /* Vibes: average match across picks; recommended = compass
     neighbors (same dimension parent/flavors) of the matching. */
  const vibeAvg = VIBE_WORDS_ALL.map(w => {
    const key = vibeWordKey(w);
    return { word: w, score: picks.reduce((sum, t) =>
      sum + vibeMatch(t, key), 0) / picks.length };
  }).sort((a, b) => b.score - a.score || a.word.localeCompare(b.word));
  const vibeMatching = vibeAvg
    .filter(x => COMPASS_WORDS.includes(x.word)).slice(0, 6)
    .map(x => x.word);
  const vibeRec = [];
  VIBE_COMPASS.forEach(([, parents]) => parents.forEach(([parent, flavors]) => {
    const family = [parent, ...flavors];
    if (family.some(w => vibeMatching.includes(w)))
      family.forEach(w => {
        if (!vibeMatching.includes(w) && !vibeRec.includes(w))
          vibeRec.push(w);
      });
  }));
  /* External extra words ride in as recommended (v3.9.1): picks
     that read dreamy recommend chill/hazy/nocturnal shaded, the
     same not-in-library layer as darkwave beside goth. */
  vibeMatching.forEach(w => similarVibes(w, 6).forEach(sim => {
    if (!vibeMatching.includes(sim) && !vibeRec.includes(sim))
      vibeRec.push(sim);
  }));
  const vibeRecommended = vibeRec
    .sort((a, b) => (vibeAvg.find(x => x.word === b) || {}).score -
      (vibeAvg.find(x => x.word === a) || {}).score).slice(0, 8);
  /* Region/Era */
  const languageMatching = count(picks, t => effectiveLang(t))
    .filter(l => LANGUAGES.includes(l));
  /* UK/US share English: language alone cannot match either one,
     so they surface as recommended, not matching. */
  const langCountryCount = {};
  COUNTRIES.forEach(([, lang]) => {
    langCountryCount[lang] = (langCountryCount[lang] || 0) + 1;
  });
  const countryMatching = COUNTRIES
    .map(([c, lang, gs]) => [c, picks.filter(t =>
      gs.some(g => trackGenres(t).includes(g)) ||
      (effectiveLang(t) === lang && langCountryCount[lang] === 1)).length])
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]).map(([c]) => c);
  const eraMatching = ERAS
    .map(e => [e, picks.filter(t => eraMatch(t, e) > 0).length])
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1] || ERAS.indexOf(a[0]) - ERAS.indexOf(b[0]))
    .slice(0, 2).map(([e]) => e);
  const eraRecommended = [];
  eraMatching.forEach(e => {
    const i = ERAS.indexOf(e);
    [ERAS[i - 1], ERAS[i + 1]].forEach(x => {
      if (x && !eraMatching.includes(x) && !eraRecommended.includes(x))
        eraRecommended.push(x);
    });
  });
  /* Specific years on the picks themselves (synced library carries
     release years); adjacent years recommended. */
  const yearMatching = count(picks, t => t.year ? String(t.year) : '')
    .filter(y => SPECIFIC_YEARS.includes(y)).slice(0, 6);
  const yearRecommended = [];
  yearMatching.forEach(y => {
    [Number(y) - 1, Number(y) + 1].forEach(n => {
      const x = String(n);
      if (SPECIFIC_YEARS.includes(x) && !yearMatching.includes(x) &&
          !yearRecommended.includes(x)) yearRecommended.push(x);
    });
  });
  const countryRecommended = COUNTRIES
    .filter(([c, lang]) => !countryMatching.includes(c) &&
      languageMatching.includes(lang)).map(([c]) => c);
  const languageRecommended = COUNTRIES
    .filter(([c]) => countryMatching.includes(c)).map(([, lang]) => lang)
    .filter(l => !languageMatching.includes(l));
  /* Name: pick words first, then combinations. */
  const nameWords = [...new Set([
    ...genreMatching.slice(0, 3),
    ...vibeMatching.slice(0, 3).map(w => w.toLowerCase()),
    ...countryMatching.slice(0, 1), ...eraMatching.slice(0, 1),
  ])];
  const names = [];
  if (genreMatching.length && vibeMatching.length)
    names.push(vibeMatching[0].toLowerCase() + ' ' + genreMatching[0]);
  if (genreMatching.length >= 2)
    names.push(genreMatching[0] + ' ' + genreMatching[1]);
  if (countryMatching.length && genreMatching.length)
    names.push(countryMatching[0] + ' ' + genreMatching[0]);
  if (eraMatching.length && vibeMatching.length)
    names.push(eraMatching[0] + ' ' + vibeMatching[0].toLowerCase());
  if (genreMatching.length) names.push(genreMatching[0] + ' songs');
  return {
    genres: { matching: genreMatching, recommended: genreRecommended },
    vibes: { matching: vibeMatching, recommended: vibeRecommended },
    region: {
      countries: { matching: countryMatching, recommended: countryRecommended },
      languages: { matching: languageMatching, recommended: languageRecommended },
    },
    year: {
      eras: { matching: eraMatching, recommended: eraRecommended },
      years: { matching: yearMatching,
        recommended: yearRecommended.slice(0, 6) },
    },
    name: { words: nameWords, names: [...new Set(names)].slice(0, 5) },
  };
}


/* Popular in your library + not-in-library layer on the other
   tabs (v3.8.1, Andrew): Vibes / Region / Year mirror Genre —
   Based on your picks, then Popular in your library, then the
   groups/options, mainly from his library with options that are
   not in his library in a different shade (violet-gray, same as
   external genre bubbles). YES still wins the fill. */
function vibeCatalog(tracks) {
  const byWord = new Map(VIBE_WORDS_ALL.map(w => [w,
    { word: w, library: 0, liked: 0, candidate: 0, external: false }]));
  (tracks || []).forEach(t => {
    const lib = isLibraryTrack(t);
    VIBE_WORDS_ALL.forEach(w => {
      /* Strong match only: vibeMatch is continuous, so a word is
         "in his library" when real library tracks sit right on it. */
      if (vibeMatch(t, vibeWordKey(w)) < 95) return;
      const e = byWord.get(w);
      if (lib) { e.library++; if (t.saved) e.liked++; }
      else e.candidate++;
    });
  });
  const all = [...byWord.values()];
  /* External extra words are always shaded (v3.9.1), chill
     included, however strongly library tracks match them;
     Popular in your library stays pure library. */
  all.forEach(e => { e.external = e.library < 3 ||
    VIBE_EXTERNAL_WORDS.includes(e.word); });
  const popularLibrary = all.filter(e => e.library > 0 &&
      !VIBE_EXTERNAL_WORDS.includes(e.word))
    .sort((a, b) => b.library - a.library || b.liked - a.liked ||
      a.word.localeCompare(b.word)).slice(0, 10).map(e => e.word);
  return { all, byWord, popularLibrary };
}
function regionCatalog(tracks) {
  const make = (kind, words, matchFn) => words.map((word, i) => {
    const e = { kind, word, order: i, library: 0, liked: 0,
      candidate: 0, external: false };
    (tracks || []).forEach(t => {
      if (matchFn(t, word) <= 0) return;
      if (isLibraryTrack(t)) { e.library++; if (t.saved) e.liked++; }
      else e.candidate++;
    });
    e.external = e.library < 3;
    return e;
  });
  const countries = make('country', COUNTRIES.map(([c]) => c), countryMatch);
  const languages = make('language', LANGUAGES, languageMatch);
  const eras = make('era', ERAS, eraMatch);
  /* Specific years: exact release-year counts (synced library);
     pre-sync snapshot tracks carry no year, so every specific
     year reads not-in-library shaded until he syncs. */
  const years = make('year', SPECIFIC_YEARS,
    (t, y) => Number(t.year) === Number(y) ? 1 : 0);
  const all = [...countries, ...languages, ...eras, ...years];
  const byKindWord = new Map(all.map(e => [e.kind + ':' + e.word, e]));
  const top = rows => rows.filter(e => e.library > 0)
    .sort((a, b) => b.library - a.library || b.liked - a.liked ||
      a.order - b.order).slice(0, 4);
  const popularLibrary = [...top(countries), ...top(languages),
    ...top(eras)].map(e => ({ kind: e.kind, word: e.word }));
  const popularRegion = [...top(countries), ...top(languages)]
    .map(e => ({ kind: e.kind, word: e.word }));
  const popularYear = [...top(eras), ...top(years)]
    .map(e => ({ kind: e.kind, word: e.word }));
  /* Groups: mainly his library first, not-in-library after —
     same ordering as genre groups. */
  const section = (title, kind, rows) => ({ title, kind,
    words: [...rows].sort((a, b) =>
      (a.external - b.external) || b.library - a.library ||
      a.order - b.order).map(e => e.word) });
  /* Specific years grouped by decade, newest decade first. */
  const yearGroups = [];
  for (let d = Math.floor(Number(SPECIFIC_YEARS[SPECIFIC_YEARS.length - 1]) / 10) * 10;
       d >= 1900; d -= 10) {
    const rows = years.filter(e => Math.floor(Number(e.word) / 10) * 10 === d);
    if (rows.length) yearGroups.push({ title: decadeOfYear(d + 5),
      kind: 'year', words: rows.map(e => e.word) });
  }
  return { all, byKindWord, popularLibrary, popularRegion, popularYear,
    sections: [section('COUNTRY', 'country', countries),
      section('LANGUAGE', 'language', languages),
      section('DECADES', 'era', eras)],
    regionSections: [section('COUNTRY', 'country', countries),
      section('LANGUAGE', 'language', languages)],
    yearSections: [section('DECADES', 'era', eras)],
    yearGroups };
}
function nameCatalog(playlistNames, genreCat, vibeCat, regionCat) {
  const names = (playlistNames || []).filter(Boolean);
  const existing = new Set(names.map(n => norm(n).trim()));
  /* His own naming, Spotify-generated names filtered out the same
     way nameSuggestions does for "Your naming style". */
  const own = names.filter(n => n.length <= 28 &&
    !/liked songs|your top|weekend vibes|jam #|\(b\)|daylist|on repeat/i.test(n));
  const stop = new Set(('the and for your songs song playlist mix radio ' +
    'complete collection favorite favourites top all time new my of a in on ' +
    'vol part days hot').split(' '));
  /* Popular name words are the naming vocabulary he actually
     reuses (vibe/genre/region words in his playlist names), not
     artist fragments like "antwoord". */
  const vocab = new Set([...COMPASS_WORDS, ...VIBES, ...GENRES,
    ...COUNTRIES.map(c => c[0]), ...LANGUAGES, ...ERAS]
    .flatMap(w => w.toLowerCase().split(/[\s-]+/)));
  const freq = new Map();
  own.forEach(n => {
    const words = [...new Set(norm(n).match(/[a-z][a-z-]{2,}/g) || [])];
    words.forEach(w => { if (!stop.has(w) && vocab.has(w))
      freq.set(w, (freq.get(w) || 0) + 1); });
  });
  const popularWords = [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10).map(([w]) => w);
  const styleNames = nameSuggestions({}, names).style;
  /* Not-in-library name ideas: combinations from what IS popular
     in his library (vibes/genres/eras/countries) plus external
     genres, none of them a name he already uses — shaded. */
  const vibes = (vibeCat && vibeCat.popularLibrary) || [];
  const genres = (genreCat && genreCat.popularLibrary) || [];
  const externalGenres = genreCat
    ? genreCat.all.filter(e => e.external && e.candidate >= 3)
        .sort((a, b) => b.candidate - a.candidate).slice(0, 4)
        .map(e => e.name) : [];
  const eras = regionCat ? regionCat.popularLibrary
    .filter(e => e.kind === 'era').map(e => e.word) : [];
  const countries = regionCat ? regionCat.popularLibrary
    .filter(e => e.kind === 'country' &&
      !['UK', 'US'].includes(e.word)).map(e => e.word) : [];
  const ideas = [];
  const add = n => {
    const clean = String(n || '').trim().replace(/\s+/g, ' ');
    if (clean && !existing.has(norm(clean)) && !ideas.includes(clean))
      ideas.push(clean);
  };
  vibes.slice(0, 4).forEach((v, i) =>
    add(v.toLowerCase() + ' ' + (genres[i] || genres[0] || '')));
  externalGenres.forEach((g, i) =>
    add(g + ' ' + ['night', 'shower', 'midnight', 'rainy'][i % 4]));
  eras.slice(0, 2).forEach((e, i) =>
    add(e + ' ' + (vibes[i] || 'night').toLowerCase()));
  countries.slice(0, 2).forEach((c, i) =>
    add(c + ' ' + (genres[i + 1] || genres[0] || '')));
  genres.slice(0, 3).forEach(g => add(g + ' songs'));
  return { popularWords, styleNames, externalNames: ideas.slice(0, 10),
    existingNames: existing };
}

/* Hold-and-drag reorder (never arrows): move one id within a list. */
function reorderIds(ids, from, to) {
  const out = [...(ids || [])];
  if (from < 0 || from >= out.length) return out;
  const target = Math.max(0, Math.min(out.length - 1, to));
  const [item] = out.splice(from, 1);
  out.splice(target, 0, item);
  return out;
}
/* A visible subset was reordered (e.g. one folder): write the new
   visible order back into the slots those ids occupied globally. */
function mergeVisibleOrder(globalIds, visibleReordered) {
  const visible = new Set(visibleReordered);
  let i = 0;
  return (globalIds || []).map(id => visible.has(id) ? visibleReordered[i++] : id);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { VIBES, GENRES, VIBE_GROUPS, GENRE_GROUPS, CATEGORIES, expandGenres, vibeScore, genreScore,
    pickedScore, categoryScore, profileFiltered, buildResults, rerollResult, skipResult, backSkip,
    addToPlaylist, addAllToPlaylist, removeFromPlaylist, whyText, norm, enrichTracks,
    seedInfo, seedScore, shelfDeal, profileLabel, serializeProfile, parseSavedProfiles,
    VIBE_COMPASS, COMPASS_WORDS, GENRE_BRANCHES, COUNTRIES, LANGUAGES, ERAS, SPECIFIC_YEARS, decadeOfYear, yearMatch, toggleExclusive,
    statedWords, parseNameWords, newJourney, journeyContext, journeyScore, whyJourney,
    recommendPool, dealRanked, trackKey, libraryFence, isLibraryTrack,
    isGenuinelyNew, regionFencedOut, effectiveLang, inferTitleLang, isInstrumentalTrack, toggleInList, closeGenres, nameSuggestions, countryMatch, languageMatch, eraMatch, statementMap,
    vibeWordKey, vibeMatch, genreKey, trackGenreKeys, genreGroupOf,
    genreCatalog, similarGenres, genreMatchScore, genreFencedOut,
    basedOnPicks, vibeCatalog, regionCatalog, nameCatalog,
    VIBE_EXTERNAL_WORDS, VIBE_WORDS_ALL, VIBE_GROUP_ROWS,
    VIBE_NEIGHBORS, similarVibes, vibeDisplayWord,
    GENRE_NEIGHBORS, SPOTIFY_GENRE_UNIVERSE,
    GENRE_GROUP_ORDER, reorderIds, mergeVisibleOrder, addIdOnce, spotifyEmbedUrl,
    ART_MAX_CONCURRENT, ART_START_DELAY_MS, ART_FAIL_BACKOFF_MS, ART_429_COOLDOWN_MS,
    artFetchDecision, artCooldownMs, embedNeedsSrcChange, spotifyTrackUri,
    cardTapAction, portalCharge, PORTAL_HUES, REC_LENSES, REF_TABS, lensContextTab, LENS_SLOT_PX,
    lensStepsForDrag, lensCandidateLens, refTabCandidate, REF_TAB_SLOT_PX,
    lensForRefTab, existingLenses, lensRelativeSlot, lensSlotPx,
    lensRevealedOffsets, lensMaterial, allRingGradient,
    LENS_RING_COLORS,
    journeyHasProgress, PANEL_NAMES, panelResistance,
    panelSwitchThreshold, panelSwitchDecision, panelReleaseTarget,
    tapDecision, TAP_SLOP_PX, TAP_MAX_MS,
    SPOTIFY_EXPORT_SCOPES, SPOTIFY_EXPORT_REDIRECT, spotifyExportName,
    chunkIds, base64UrlEncode, pkceRandomString, pkceChallenge,
    buildSpotifyAuthUrl, spotifyErrorMessage, spotifyApi,
    exchangeSpotifyCode, exportPlaylistToSpotify,
    SPOTIFY_SYNC_SCOPES, SPOTIFY_ALL_SCOPES, mapSpotifyGenres,
    vibeForGenres, guessTrackLang, situationsForGenres,
    usableSpotifyTrack, convertSpotifyLibrary, mergeSyncedLibrary,
    fetchSpotifyPages, importSpotifyLibrary };
}

/* ---------------- Browser UI (Active Listening v3.2.1) ----------------
   Dark neutral chrome, art carries the feeling. Library | Navigation
   bottom buttons; build-a-playlist is a 5-tab journey (Song, Vibes,
   Genre, Name, Image) over one shared state. Fixed layouts, 48px
   targets, destructive actions confirm exact scope (Cancel deletes
   nothing), scroll/focus preserved across re-renders. */
if (typeof document !== 'undefined') {
  /* ---- Spotify sync boot (v3.5.0) ----
     Snapshot = fallback + enrichment source + generic candidates.
     A synced library replaces snapshot playlists/library tracks
     completely, so the next person who connects sees only their
     own library. Saved app state is per Spotify account on this
     device (default key only for the pre-sync snapshot). */
  const LS_SYNC_LIBRARY = 'activeListeningSyncedLibraryV1';
  const LS_SYNC_META = 'activeListeningSyncedMetaV1';
  const LS_WELCOME_SEEN = 'activeListeningWelcomeSeenV1';
  const readStoredJson = key => {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); }
    catch (e) { return null; }
  };
  const snapshotData = { generated: DATA.generated,
    librarySnapshot: DATA.librarySnapshot,
    catalogGenerated: DATA.catalogGenerated,
    playlists: DATA.playlists, tracks: DATA.tracks };
  const isTestVersion = /\/test\/?$/.test(location.pathname);
  const storedSync = isTestVersion ? null : readStoredJson(LS_SYNC_LIBRARY);
  const syncedLibrary = storedSync && Array.isArray(storedSync.tracks) &&
    Array.isArray(storedSync.playlists) ? storedSync : null;
  const syncMeta = readStoredJson(LS_SYNC_META) || (syncedLibrary ? {
    userId: syncedLibrary.userId || '',
    displayName: syncedLibrary.displayName || '',
    syncedAt: syncedLibrary.syncedAt || '',
    liked: syncedLibrary.tracks.filter(t => t.saved).length,
    playlists: Math.max(0, syncedLibrary.playlists.length - 1),
    tracks: syncedLibrary.tracks.length,
  } : null);
  if (syncedLibrary) {
    const effective = mergeSyncedLibrary(snapshotData, syncedLibrary);
    DATA.generated = effective.generated;
    DATA.librarySnapshot = effective.librarySnapshot;
    DATA.playlists = effective.playlists;
    DATA.tracks = effective.tracks;
    DATA.syncedAt = effective.syncedAt;
    DATA.displayName = effective.displayName;
  }
  const accountKeySuffix = syncedLibrary && syncedLibrary.userId
    ? ':' + syncedLibrary.userId : '';
  const tracks = enrichTracks(DATA);
  const byId = new Map(tracks.map(t => [t.id, t]));
  const liked = tracks.filter(t => t.saved);
  const libraryTracks = tracks.filter(t => t.saved || t.library);
  /* Genuinely-new set behind the hard fence (ID + title/artist vs the
     full 5,391-track library); bottom-half grids may only ever show
     these IDs, whatever state they were dealt from. */
  const fence = libraryFence(tracks);
  const newIdSet = new Set(tracks
    .filter(t => isGenuinelyNew(t, fence)).map(t => t.id));
  const artistList = (() => {
    const m = new Map();
    libraryTracks.forEach(t => m.set(t.artist, (m.get(t.artist) || 0) + 1));
    return [...m.entries()].map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  })();
  const genreCounts = GENRES.map(g => ({ name: g,
    count: libraryTracks.filter(t => t._genres.includes(g)).length }))
    .sort((a, b) => b.count - a.count);

  /* ---- persistent store ---- */
  const STORE_KEY = 'activeListening3' + accountKeySuffix;
  let store = { listenLater: [], fedArt: [], savedPlaylists: [],
    folders: [], playlistFolder: {}, playlistNames: {}, playlistOrder: [],
    collections: [], sort: 'order', playlistAdds: {}, neverIds: [] };
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (raw && typeof raw === 'object') store = Object.assign(store, raw);
  } catch (e) { /* fresh */ }
  /* v3.1.6 (Andrew): every reopen is a NEW journey. The journey is
     session-only — never restored, never persisted; a stale journey
     key from older versions is dropped. What's saved stays saved:
     saved playlists, listen-later, folders/collections, fed art,
     never/later and library order all persist as before. Within a
     session, Library/Navigation and back keeps the current journey
     until End journey or reload. */
  delete store.journey;
  let journey = newJourney();
  const J = () => journey;
  let saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const persist = Object.assign({}, store);
      delete persist.journey; /* session-only, belt and braces */
      try { localStorage.setItem(STORE_KEY, JSON.stringify(persist)); }
      catch (e) { notice('Storage full'); }
    }, 120);
  }

  const state = {
    main: 'build', view: { kind: 'journey' }, journeyOpen: true,
    tab: 'song', songLayer: 'filtered', songLayersOpen: false, query: '',
    libQuery: '', genreQuery: '', genreSearchOpen: false,
    genreProximity: [], vibeProximity: [], regionQuery: '', yearQuery: '',
    openPlaylist: null, showCount: 80,
    shelfIds: [], recIds: [], recLens: 'journey', recByLens: {},
    lensBorn: '',
    knownLensKeys: [], addedModal: '', kickSheet: null, lastPickId: '',
    player: null, playerQuery: '', confirm: null, sheet: null, notice: '',
    exportSheet: null, syncSheet: null,
    welcome: !isTestVersion && !syncedLibrary &&
      !localStorage.getItem(LS_WELCOME_SEEN) &&
      !new URLSearchParams(location.search).get('code') &&
      !new URLSearchParams(location.search).get('error'),
    folderFilter: 'all', newFolder: '', newCollection: '',
    selected: null, cardQuery: '',
    songPlaylistId: null, songPlaylistQuery: '', songPlaylistDealIds: [],
    songPlaylistListScrollY: 0, plShowCount: 80, libPlaylistQuery: '',
    stripeAnim: '', tabAnimDir: 0, lensAnimDir: 0, lensFocus: 0,
    lensRevealed: true, lensScrewAnim: null, journeyReturnPanel: 1,
  };

  /* Panel pull state (v3.2.0): while a finger (or wheel) pull is
     active, NOTHING may re-render, paint art, or show a notice —
     the page under the finger must stay exactly as grabbed.
     Deferred work flushes once, after the settle lands. */
  let panelPullActive = false, panelSettleActive = false;
  let panelTransform = 0; /* current translateY on #journeyBody */
  let pendingRender = null, pendingArtPaints = [], pendingNotice = null;
  let suppressSwipeUntil = 0;

  /* ---- album art (Spotify oEmbed, visible-only queue, cached) ----
     v3.1.1 after Andrew hit "429 Too Many": Library rendered 201
     playlist rows and hydrateArt fired 201 concurrent oEmbed fetches;
     failures were not remembered, so the Song Playlists layer refired
     207 duplicates. Now: IntersectionObserver (visible/near only),
     max 2 concurrent with a start delay, in-flight + queued + session
     dedupe (never refetch a key in a session), persistent cache,
     persistent negative cache, and a global cooldown on 429 during
     which placeholders simply stay. */
  let artCache = {}, artFailures = {}, artCooldownUntil = 0;
  try { artCache = JSON.parse(localStorage.getItem('songFinderArt' + accountKeySuffix) || '{}'); } catch (e) { artCache = {}; }
  try { artFailures = JSON.parse(localStorage.getItem('songFinderArtFail' + accountKeySuffix) || '{}'); } catch (e) { artFailures = {}; }
  try { artCooldownUntil = Number(localStorage.getItem('songFinderArtCooldown' + accountKeySuffix) || 0) || 0; } catch (e) {}
  const artAttempted = new Set();   /* session: never refetch a key */
  const artQueued = new Set();
  const artQueue = [];
  let artInFlight = 0, artTimer = null, artObserver = null;
  function saveArt() {
    try {
      const keys = Object.keys(artCache);
      if (keys.length > 600) keys.slice(0, keys.length - 600).forEach(k => delete artCache[k]);
      localStorage.setItem('songFinderArt' + accountKeySuffix, JSON.stringify(artCache));
    } catch (e) {}
  }
  function saveArtFailures() {
    try {
      const now = Date.now();
      Object.keys(artFailures).forEach(k => { if (artFailures[k] <= now) delete artFailures[k]; });
      localStorage.setItem('songFinderArtFail' + accountKeySuffix, JSON.stringify(artFailures));
      localStorage.setItem('songFinderArtCooldown' + accountKeySuffix, String(artCooldownUntil || 0));
    } catch (e) {}
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = name => String(name || '?').trim().split(/\s+/).slice(0, 2)
    .map(w => w[0]).join('').toUpperCase() || '?';
  function artHtml(kind, id, label, cls) {
    const key = kind + ':' + id;
    const url = artCache[key];
    return `<span class="art ${cls || ''}" data-art="${esc(key)}" aria-hidden="true">` +
      `<span class="artInit">${esc(initials(label))}</span>` +
      (url ? `<img src="${esc(url)}" alt="" loading="lazy">` : '') + '</span>';
  }
  function paintArt(key, url) {
    /* No DOM changes under a pulling finger (v3.2.0). */
    if (panelPullActive || panelSettleActive) {
      pendingArtPaints.push([key, url]); return;
    }
    document.querySelectorAll('[data-art="' + key + '"]').forEach(el => {
      if (!el.querySelector('img')) {
        const img = document.createElement('img');
        img.src = url; img.alt = ''; img.loading = 'lazy';
        el.appendChild(img);
      }
    });
  }
  function queueArt(key) {
    const decision = artFetchDecision(key, artCache, artAttempted,
      artFailures, Date.now(), artCooldownUntil);
    if (decision !== 'fetch' || artQueued.has(key)) return;
    artQueued.add(key);
    artQueue.push(key);
    pumpArtQueue();
  }
  function pumpArtQueue() {
    if (artTimer || artInFlight >= ART_MAX_CONCURRENT || !artQueue.length) return;
    if (Date.now() < artCooldownUntil) { artQueue.length = 0; artQueued.clear(); return; }
    const key = artQueue.shift();
    artQueued.delete(key);
    /* Re-check at start time: a 429 may have landed while queued. */
    if (artFetchDecision(key, artCache, artAttempted, artFailures,
        Date.now(), artCooldownUntil) !== 'fetch') { pumpArtQueue(); return; }
    artAttempted.add(key);
    artInFlight++;
    const [kind, id] = key.split(/:(.+)/);
    let status = 0, retryAfter = null;
    fetch('https://open.spotify.com/oembed?url=' +
      encodeURIComponent('https://open.spotify.com/' + kind + '/' + id))
      .then(r => {
        status = r.status;
        try { retryAfter = r.headers && r.headers.get && r.headers.get('Retry-After'); } catch (e) {}
        return r.ok ? r.json() : null;
      })
      .then(j => {
        if (j && j.thumbnail_url) {
          artCache[key] = j.thumbnail_url; saveArt();
          paintArt(key, j.thumbnail_url);
        } else if (status === 429) {
          /* Respect the limit: stop everything, placeholders stay. */
          artCooldownUntil = Date.now() + artCooldownMs(429, retryAfter);
          artQueue.length = 0; artQueued.clear();
          saveArtFailures();
        } else {
          artFailures[key] = Date.now() + artCooldownMs(status, retryAfter);
          saveArtFailures();
        }
      })
      .catch(() => {
        artFailures[key] = Date.now() + ART_FAIL_BACKOFF_MS;
        saveArtFailures();
      })
      .finally(() => {
        artInFlight--;
        /* Pace starts so a visible grid never bursts Spotify. */
        artTimer = setTimeout(() => { artTimer = null; pumpArtQueue(); },
          ART_START_DELAY_MS);
        pumpArtQueue();
      });
    if (artInFlight < ART_MAX_CONCURRENT && artQueue.length) {
      artTimer = setTimeout(() => { artTimer = null; pumpArtQueue(); },
        ART_START_DELAY_MS);
    }
  }
  function hydrateArt() {
    const els = [...document.querySelectorAll('[data-art]')]
      .filter(el => !artCache[el.dataset.art]);
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach(el => queueArt(el.dataset.art));
      return;
    }
    if (artObserver) artObserver.disconnect();
    artObserver = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          artObserver.unobserve(en.target);
          queueArt(en.target.dataset.art);
        }
      });
    }, { rootMargin: '240px 0px' });
    els.forEach(el => artObserver.observe(el));
  }
  const spotifyCoolingDown = () => Date.now() < artCooldownUntil;

  let noticeTimer = null, noticeSeq = 0;
  function notice(msg) {
    const seq = ++noticeSeq;
    clearTimeout(noticeTimer); noticeTimer = null;
    state.notice = msg;
    const el = document.getElementById('notice');
    if (!msg) {
      /* Clearing always hides, even mid-pull (v3.9.3): the old
         early return left "Removed from added" on screen forever
         when its timer fired during a pull/settle. */
      pendingNotice = null;
      if (el) { el.textContent = ''; el.style.display = 'none'; }
      return;
    }
    /* No status updates mid-pull (v3.2.0); flush after settle. */
    if (panelPullActive || panelSettleActive) {
      pendingNotice = msg; return;
    }
    if (el) { el.textContent = msg; el.style.display = 'block'; }
    noticeTimer = setTimeout(() => {
      if (noticeSeq === seq) notice('');
    }, 2600);
  }
  /* Portal evolution: no counter — energy by source (violet ALL
     harvests, amber reference seeds), core brightens/opens. */
  function portalCounts() {
    const violet = J().finalIds.filter(id => newIdSet.has(id)).length;
    return [violet, new Set(J().referenceIds).size];
  }
  /* Portal energy (v3.3.15, Andrew): no segmented lines — a flow
     of energy mixing the colors already in the mix (violet ALL /
     amber Reference, weighted by picks), swirling
     like a portal. The picked card copy in the center is neat
     but transient: it fades out after the fly-in instead of
     staying forever. */
  let portalArtPickId = '', portalArtUntil = 0, portalArtTimer = null;
  function portalMixGradient(counts) {
    const total = counts.reduce((a, b) => a + Math.min(8, b || 0), 0);
    if (!total)
      return 'conic-gradient(from 0deg,#3a3f4a,#14161c,#3a3f4a)';
    let at = 0; const stops = [];
    counts.forEach((n, i) => {
      const w = Math.min(8, n || 0);
      if (!w) return;
      const next = at + w / total * 360;
      /* Soft blend into the next color: energy mixing, no hard
         segment boundaries. */
      stops.push(PORTAL_HUES[i] + ' ' + Math.round(at) + 'deg');
      stops.push(PORTAL_HUES[i] + ' ' +
        Math.round(at + (next - at) * 0.62) + 'deg');
      at = next;
    });
    stops.push(stops[0].replace(/\d+deg$/, '360deg'));
    return 'conic-gradient(from 0deg,' + stops.join(',') + ')';
  }
  function updatePortal() {
    const portal = document.querySelector('.mainNav .navPortal');
    if (!portal) return;
    const counts = portalCounts();
    const { power } = portalCharge(counts);
    document.documentElement.style.setProperty('--power', power.toFixed(3));
    const hue = PORTAL_HUES[0];
    document.documentElement.style.setProperty('--hue', hue);
    portal.style.setProperty('--portalMix', portalMixGradient(counts));
    portal.dataset.energy = counts.some(n => n > 0) ? 'on' : 'off';
    const artEl = portal.querySelector('.portalArt');
    const t = state.lastPickId && byId.get(state.lastPickId);
    if (t && portalArtPickId !== t.id) {
      portalArtPickId = t.id;
      portalArtUntil = Date.now() + 1900;
      clearTimeout(portalArtTimer);
      portalArtTimer = setTimeout(updatePortal, 1950);
    }
    if (!t) { portalArtPickId = ''; portalArtUntil = 0; }
    const showArt = !!(t && Date.now() < portalArtUntil);
    portal.classList.toggle('hasArt', showArt);
    if (showArt && artEl) {
      const url = artCache['track:' + t.id];
      artEl.innerHTML = url ? '<img src="' + esc(url) + '" alt="">'
        : esc(initials(t.title));
    } else if (artEl) artEl.innerHTML = '';
    portal.setAttribute('aria-label', state.journeyOpen
      ? (state.view.kind === 'end' ? 'Back to journey' : 'Final playlist')
      : 'Build a playlist');
  }
  function flyToPortal(fromRect, track) {
    const portal = document.querySelector('.mainNav .navPortal');
    if (!portal || !fromRect || !track) return;
    if (window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const p = portal.getBoundingClientRect();
    const f = document.createElement('div');
    f.className = 'flyArt';
    const url = artCache['track:' + track.id];
    f.innerHTML = url ? '<img src="' + esc(url) + '" alt="">'
      : esc(initials(track.title));
    f.style.left = fromRect.left + 'px';
    f.style.top = fromRect.top + 'px';
    f.style.width = fromRect.width + 'px';
    f.style.height = fromRect.height + 'px';
    document.body.appendChild(f);
    requestAnimationFrame(() => {
      f.style.left = (p.left + p.width / 2 - 14) + 'px';
      f.style.top = (p.top + 6) + 'px';
      f.style.width = '28px'; f.style.height = '28px';
      f.style.opacity = '.25'; f.style.borderRadius = '50%';
    });
    setTimeout(() => {
      f.remove();
      portal.classList.remove('bump'); void portal.offsetWidth;
      portal.classList.add('bump');
    }, 680);
  }
  function playlistName(pl) { return store.playlistNames[pl.id] || pl.name; }
  function sortedPlaylists() {
    let list = DATA.playlists.filter(p => p.name !== 'Liked Songs');
    if (state.folderFilter === 'unfiled')
      list = list.filter(p => !store.playlistFolder[p.id]);
    else if (state.folderFilter !== 'all')
      list = list.filter(p => store.playlistFolder[p.id] === state.folderFilter);
    if (store.sort === 'name')
      list = [...list].sort((a, b) => playlistName(a).localeCompare(playlistName(b)));
    else if (store.sort === 'size')
      list = [...list].sort((a, b) => b.trackIds.length - a.trackIds.length);
    else if (store.playlistOrder.length) {
      const rank = new Map(store.playlistOrder.map((id, i) => [id, i]));
      list = [...list].sort((a, b) => (rank.get(a.id) ?? 1e9) - (rank.get(b.id) ?? 1e9));
    }
    return list;
  }
  const isLater = id => store.listenLater.some(x => x.id === id);
  function toggleLater(id, toward) {
    if (isLater(id)) store.listenLater = store.listenLater.filter(x => x.id !== id);
    else store.listenLater.push({ id, toward: toward || '' });
    save();
  }

  /* Reference tabs (v3.5.4; v3.9.6 Andrew): Song/Vibes/Genre/
     Region/Year are all visible at once — no + creation step,
     Name/Image hidden for now. Tabs holding
     content stay filled in their dimension color; empty tabs stay
     plain; the open tab gets a white ring. No counters, no dots. */
  function ensureAddedTabs() {
    J().addedTabs = REF_TABS.map(([k]) => k);
    if (!J().addedTabs.includes(state.tab)) state.tab = 'song';
    return J().addedTabs;
  }
  function addedRefTabs() {
    ensureAddedTabs();
    return REF_TABS.filter(([k]) => J().addedTabs.includes(k));
  }
  /* Lenses only after non-song material (v3.4.1): the row is
     born with the first genre/region/year/vibe statement; if that
     material clears, the row goes away and recs are ALL again. */
  function currentLenses() {
    return existingLenses(lensMaterial(J(), store.fedArt));
  }
  function syncLensAvailability() {
    const lenses = currentLenses();
    const keys = lenses.map(([k]) => k);
    /* The lens row itself is born with the first non-song
       material: animate that filter, not Songs riding along. */
    const born = keys.find(k => k !== 'journey' && k !== 'song' &&
        !state.knownLensKeys.includes(k)) ||
      keys.find(k => k !== 'journey' &&
        !state.knownLensKeys.includes(k));
    if (born) state.lensBorn = born;
    state.knownLensKeys = keys;
    if (!lenses.length) {
      /* Songs-only: no lenses, recommendations are ALL. */
      if (state.recLens !== 'journey') {
        state.recLens = 'journey';
        state.lensScrewAnim = null;
        state.selected = null;
        if (state.recByLens.journey)
          state.recIds = state.recByLens.journey;
      }
      state.lensRevealed = true;
      return lenses;
    }
    if (!keys.includes(state.recLens)) {
      state.recLens = 'journey';
      state.lensRevealed = true;
      state.lensScrewAnim = null;
      state.selected = null;
      if (state.recByLens.journey)
        state.recIds = state.recByLens.journey;
    }
    return lenses;
  }

  /* ---- journey dealing ---- */
  /* Recommendation lenses (v3.3.3): Journey lens scores the full
     context (same pool/context as ALL); Songs/Vibes/
     Genre/Region/Year lenses score strictly that tab. */
  function ctxForLens(lens) {
    return journeyContext(J(), lensContextTab(lens || state.recLens),
      byId, store.fedArt);
  }
  function dealShelf() {
    const ctx = journeyContext(J(), null, byId, store.fedArt);
    let pool = recommendPool(libraryTracks, ctx, 'library', J(),
      J().referenceIds).filter(t => !store.neverIds.includes(t.id));
    let dealt = dealRanked(pool, J().seenShelf, 9);
    if (!dealt.length) { J().seenShelf = []; dealt = dealRanked(pool, [], 9); }
    state.shelfIds = dealt.map(t => t.id);
    J().seenShelf = [...new Set([...J().seenShelf, ...state.shelfIds])];
    save();
  }
  /* Live per statement (v3.5.3, Andrew): adding/removing a
     reference seed — and changing vibes/genre/region/year —
     immediately redeals recommendations, no refresh needed.
     Switching lenses or reference tabs alone never redeals;
     refresh recommendations still deals another set on demand. */
  function dealRecs(lens) {
    const l = lens || state.recLens;
    const ctx = ctxForLens(l);
    const pool = recommendPool(tracks, ctx, 'new', J(), state.shelfIds)
      .filter(x => !store.neverIds.includes(x.id));
    let dealt = dealRanked(pool, J().seenRec, 9);
    if (!dealt.length) { J().seenRec = []; dealt = dealRanked(pool, [], 9); }
    state.recByLens[l] = dealt.map(x => x.id);
    if (l === state.recLens) state.recIds = state.recByLens[l];
    J().seenRec = [...new Set([...J().seenRec, ...state.recByLens[l]])];
    save();
  }
  function ensureDeals() {
    if (!state.shelfIds.length) dealShelf();
    const cur = state.recByLens[state.recLens];
    if (!cur || !cur.length || cur.some(id => !newIdSet.has(id))) dealRecs();
    else state.recIds = cur;
  }
  /* Lens carousel geometry (v3.3.9, Andrew correction):
     landing shows all tabs side by side revealed in order. In
     centered mode the Journey camera lens stays FIXED in the
     center (biggest); Songs/Vibes/Genre/Region/Year are colored
     filters in an infinite carousel on its sides. The active
     filter screws onto the Journey lens (overlay tinting the
     center glass); the previous filter unscrews back to its side
     slot. Journey active = no filter screwed on. Cycle order is
     Journey -> Songs -> Vibes -> Genre -> Name -> Image -> back
     to Journey, wrapping forever. Andrew clarification:
     "carousel" = infinite LINEAR track only, NOT going around
     the camera — filters slide horizontally from one side of
     the screen to the other, passing the center Journey lens,
     no orbiting/swirling. Uniform 86px slots: near +-86, far
     +-172, opposite +-258 (offscreen, wraps to the other end).
     Each label sits at the bottom of its own lens and
     translates horizontally with it, but never rotates. */
  function lensSlotOffset(lens, activeLens, lenses, slotPx) {
    const list = lenses || currentLenses();
    return lensRelativeSlot(lens, activeLens, list) *
      (slotPx || lensSlotPx(list, lensBarWidth()));
  }
  function lensFromOffset(lens, anim, lenses) {
    if (!anim) return null;
    /* Continuous swipe: animate from the ACTUAL finger position at
       release, so the snap is only the residual distance and the
       outgoing/incoming timing stays balanced (v3.3.12). */
    if (anim.fromPositions && anim.fromPositions[lens] !== undefined)
      return anim.fromPositions[lens];
    const list = lenses || currentLenses();
    const i = list.findIndex(([k]) => k === lens);
    if (anim.fromRevealed)
      return i >= 0 ? lensRevealedOffsets(list)[i] : 0;
    if (lens === anim.from) return 0; /* was screwed on center */
    return lensSlotOffset(lens, anim.from, list);
  }
  function switchRecLens(lens, dir, animExtra) {
    const lenses = syncLensAvailability();
    if (!lenses.some(([k]) => k === lens)) return;
    let d = dir || 0;
    if (!d && lens !== state.recLens)
      d = lensRelativeSlot(lens, state.recLens, lenses) > 0 ? 1 : -1;
    state.lensAnimDir = d;
    if (lens !== state.recLens) state.lensFocus = 1;
    /* Snap without flicker (v3.3.15, Andrew): release positions
       are normalized to the copy nearest each lens's target slot
       (modulo the 516px cycle), so no tab traverses the track
       or jumps to find its place when the right lens snaps in. */
    if (animExtra && animExtra.fromPositions) {
      const cycle = lenses.length * lensSlotPx(lenses, lensBarWidth());
      const norm = {};
      lenses.forEach(([k]) => {
        const from = animExtra.fromPositions[k];
        if (from === undefined) return;
        const target = k === lens ? 0 : lensSlotOffset(k, lens, lenses);
        let delta = ((from - target + cycle / 2) % cycle + cycle) %
          cycle - cycle / 2;
        norm[k] = target + delta;
      });
      animExtra = Object.assign({}, animExtra, { fromPositions: norm });
      if (animExtra.fromAllLabelPos !== undefined &&
          animExtra.fromAllLabelPos !== null) {
        const target = lensSlotOffset('journey', lens, lenses);
        let delta = ((animExtra.fromAllLabelPos - target + cycle / 2) %
          cycle + cycle) % cycle - cycle / 2;
        animExtra.fromAllLabelPos = target + delta;
      }
    }
    state.lensScrewAnim = Object.assign({ from: state.recLens, to: lens,
      fromRevealed: state.lensRevealed, dir: d || 1 }, animExtra || {});
    state.recLens = lens;
    state.lensRevealed = false;
    state.selected = null;
    ensureDeals();
  }
  /* Tap the tabs area (center lens or bar gaps): reveal all
     filters side by side in order once again / collapse back to
     Journey centered with the active filter screwed on. */
  function toggleLensReveal() {
    state.lensScrewAnim = { from: state.recLens, to: state.recLens,
      fromRevealed: state.lensRevealed,
      toRevealed: !state.lensRevealed, dir: 1 };
    state.lensRevealed = !state.lensRevealed;
  }
  /* Landing rule (v3.3.8; v3.9.2 Andrew): swiping down from a
     reference tab lands on Recommendations with THAT tab's lens
     applied/centered when the lens is available (Vibes tab ->
     Vibes lens); when it isn't, ALL with the tabs side by side
     revealed in order. Applied at settle-finish when the swipe
     lands (never on grab — that render kills the tap target). */
  function resetRecLensForLanding() {
    if (state.recLens === 'journey' && state.lensRevealed)
      return false;
    state.lensScrewAnim = null;
    state.recLens = 'journey';
    state.lensRevealed = true;
    state.lensAnimDir = 0;
    state.selected = null;
    ensureDeals();
    return true;
  }
  function applyRecLensForLanding() {
    const lenses = syncLensAvailability();
    const lens = lensForRefTab(state.tab, lenses);
    if (lens === 'journey') return resetRecLensForLanding();
    if (state.recLens === lens && !state.lensRevealed) return false;
    switchRecLens(lens);
    return true;
  }
  /* Live recommendations (v3.5.3, Andrew): every statement change
     redeals ALL + Songs (when it exists) + the changed lens + the
     lens currently on screen, all against current statements.
     Other lenses are invalidated, not dealt unseen, so switching
     to one deals it fresh then — seen memory is only spent on
     sets Andrew can actually see, and dealRanked keeps repeats
     out until the pool is exhausted. Harvested Added/final songs
     are untouched (and excluded from every new deal). */
  function liveRedealRecs(changedLens) {
    const keys = currentLenses().map(([k]) => k);
    const targets = [];
    const add = k => { if (k && !targets.includes(k) &&
      (k === 'journey' || keys.includes(k))) targets.push(k); };
    add('journey'); add('song'); add(changedLens); add(state.recLens);
    Object.keys(state.recByLens).forEach(k => {
      if (!targets.includes(k)) delete state.recByLens[k];
    });
    targets.forEach(l => dealRecs(l));
    state.recIds = state.recByLens[state.recLens] ||
      state.recByLens.journey || state.recIds;
    state.recLiveUpdate = 1;
  }
  /* Statements feed the Reference shelf + recommendations live.
     Seed add/remove keeps the shelf itself still (the tapped card
     must not vanish under Andrew's finger); other statements
     redeal the filtered shelf as before. */
  function statementsChanged(changedLens, keepShelf) {
    ensureAddedTabs(); syncLensAvailability();
    if (!keepShelf) dealShelf();
    liveRedealRecs(changedLens);
    save();
  }
  /* ---- clean journey end (v3.4.4, Andrew) ----
     No magic cards, no threads/strings, no stack. Recommendations
     are harvested into J().finalIds during the journey; the final
     is the PLAYLIST only. v3.9.0 (Andrew): Reference/Added merged
     into ONE Added button; its modal has Reference / Recommendations tabs
     and opens on the tab matching the context (refresh reference
     -> Reference, refresh recommendations / final ->
     Recommendations).
     Rows toggle in/out of the playlist AND can be removed from
     the Reference/Recommendations list entirely (✕). */
  function addedRecommendationIds() {
    const ids = [...(J().addedRecIds || []),
      ...J().finalIds.filter(id => newIdSet.has(id))];
    return ids.filter((id, i, a) => newIdSet.has(id) &&
      byId.has(id) && a.indexOf(id) === i);
  }
  function rememberAddedRecommendation(id) {
    if (!newIdSet.has(id)) return;
    if (!Array.isArray(J().addedRecIds)) J().addedRecIds = [];
    J().addedRecIds = addIdOnce(J().addedRecIds, id);
  }
  function addedButtonHtml(tab) {
    const n = new Set([...J().referenceIds,
      ...addedRecommendationIds()]).size;
    const inPl = [...new Set([...J().referenceIds,
      ...addedRecommendationIds()])]
      .filter(id => J().finalIds.includes(id)).length;
    return `<button class="refBtn addedBtn${inPl ? ' on' : ''}"
      data-act="openAddedModal" data-tab="${tab || 'recommendations'}"
      aria-haspopup="dialog"
      aria-label="Added songs, ${n} picked, ${inPl} in playlist">` +
      `Added · ${n}</button>`;
  }
  function dealRowHtml(act, label) {
    const side = addedButtonHtml(act === 'dealRecs' ? 'recommendations' : 'reference');
    return `<div class="dealRow">${side}<button class="dealBtn" ` +
      `data-act="${act}">↻ ${label}</button></div>`;
  }
  function addedModalHtml() {
    if (!state.addedModal) return '';
    const tab = state.addedModal === 'reference' ? 'reference' : 'recommendations';
    const seeds = J().referenceIds.map(id => byId.get(id)).filter(Boolean);
    const addedIds = addedRecommendationIds();
    const added = addedIds.map(id => byId.get(id)).filter(Boolean);
    const songs = tab === 'reference' ? seeds : added;
    const listIds = tab === 'reference' ? J().referenceIds : addedIds;
    const inPl = songs.filter(t => J().finalIds.includes(t.id)).length;
    const rows = songs.map(t => {
      const on = J().finalIds.includes(t.id);
      return `<div class="seedRow${tab === 'recommendations' ? ' addedRow' : ''}${on ? ' on' : ''}">
        <button class="seedChk${tab === 'recommendations' ? ' addedChk' : ''}"
          data-act="${tab === 'reference' ? 'seedToggle' : 'addedToggle'}"
          data-id="${t.id}" aria-pressed="${on}"
          aria-label="${on ? 'Remove' : 'Add'} ${esc(t.title)} ` +
          `${on ? 'from' : 'to'} playlist">${on ? '✓' : ''}</button>
        ${artHtml('track', t.id, t.title, 'rowArt')}
        <span class="trowMain"><span class="trowTitle">${esc(t.title)}</span>
          <span class="trowSub">${esc(t.artist)}</span></span>
        <button class="micon" data-act="playSelected"
          ${playerAttrs(t, { from: tab + '-sheet', mode: 'final', listIds })}
          aria-label="Play ${esc(t.title)}">▶</button>
        <button class="micon seedRemove"
          data-act="${tab === 'reference' ? 'seedRemove' : 'addedRemove'}"
          data-id="${t.id}"
          aria-label="Remove ${esc(t.title)} from ${tab === 'reference' ? 'reference' : 'recommendations'}">✕</button>
      </div>`;
    }).join('');
    return `<div class="sheetWrap" data-act="closeAddedModal">
      <div class="sheet referenceSheet addedSheet" role="dialog" aria-modal="true"
        aria-label="Added songs">
        <div class="addedTabs" role="tablist" aria-label="Added songs">
          <button class="addedTab${tab === 'reference' ? ' on' : ''}"
            data-act="addedModalTab" data-tab="reference" role="tab"
            aria-selected="${tab === 'reference'}">Reference · ${seeds.length}</button>
          <button class="addedTab${tab === 'recommendations' ? ' on' : ''}"
            data-act="addedModalTab" data-tab="recommendations" role="tab"
            aria-selected="${tab === 'recommendations'}">Recommendations · ${added.length}</button>
        </div>
        <div class="seedHead"><span class="muted small">${inPl} in playlist</span></div>
        <div class="seedRows">${rows || '<p class="muted">—</p>'}</div>
        <div class="btnRow">
          <button class="btnGhost grow"
            data-act="${tab === 'reference' ? 'seedAddAll' : 'addedAddAll'}"
            ${songs.length && inPl < songs.length ? '' : 'disabled'}>Add all</button>
          <button class="btnGhost grow"
            data-act="${tab === 'reference' ? 'seedClear' : 'addedClear'}"
            ${inPl ? '' : 'disabled'}>Remove all</button>
        </div>
      </div></div>`;
  }

  /* ---- Kicking (v3.9.0, Andrew, preview-kicking3) ----
     Tap like, hold kick, kicking undoes like no matter what.
     Kick screen: Never FIRST, then a genre/vibes routing picker
     (picking a genre = "later, that direction" — it floats to
     listen-later there, out of this journey). No Later/Not now
     doors. Undo kick restores the exact pre-kick state. */
  function kickSuggestions(t) {
    const catalog = genreCatalogNow();
    const matching = trackGenreKeys(t).slice(0, 4);
    const recScore = new Map();
    matching.forEach((g, i) => similarGenres(catalog, g, 6)
      .forEach((sim, j) => {
        if (!matching.includes(sim))
          recScore.set(sim, Math.max(recScore.get(sim) || 0,
            (matching.length - i) * (6 - j)));
      }));
    let recommended = [...recScore.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([k]) => k).slice(0, 4);
    /* Genre-less track: routing picker still needs doors. */
    if (!matching.length && !recommended.length)
      recommended = catalog.popularLibrary.slice(0, 4);
    const vibes = COMPASS_WORDS.map(w => ({ w, score: vibeMatch(t, vibeWordKey(w)) }))
      .sort((a, b) => b.score - a.score || a.w.localeCompare(b.w))
      .slice(0, 8).map(x => x.w);
    return { matching, recommended, vibes };
  }
  function kickSheetHtml() {
    const k = state.kickSheet;
    if (!k) return '';
    const t = byId.get(k.id);
    if (!t) return '';
    const catalog = genreCatalogNow();
    const q = norm(k.query || '');
    let genreOpts, vibeOpts;
    if (q) {
      genreOpts = catalog.all.map(e => e.name)
        .filter(n => norm(n).includes(q)).slice(0, 18)
        .map(n => ({ name: n, rec: false }));
      vibeOpts = COMPASS_WORDS.filter(w => norm(w).includes(q))
        .slice(0, 12).map(w => ({ name: w, rec: false }));
    } else {
      genreOpts = [...k.sug.matching.map(n => ({ name: n, rec: false })),
        ...k.sug.recommended.map(n => ({ name: n, rec: true }))];
      vibeOpts = k.sug.vibes.map((w, i) => ({ name: w, rec: i >= 2 && i < 5 }));
    }
    /* Selected picks always stay visible, search or not. */
    k.genres.forEach(n => {
      if (!genreOpts.some(o => o.name === n)) genreOpts.push({ name: n, rec: false });
    });
    k.vibes.forEach(n => {
      if (!vibeOpts.some(o => o.name === n)) vibeOpts.push({ name: n, rec: false });
    });
    const bubble = o => {
      const on = k.genres.includes(o.name);
      const entry = catalog.byKey.get(genreKey(o.name));
      const external = !!(entry && entry.external);
      const longest = Math.max(...o.name.split(/[\s-]/).map(w => w.length), 1);
      const fs = Math.min(12, (66 - 14) / (longest * 0.58));
      return `<button class="genreBubble${o.rec && !on ? ' near' : ''}${external ? ' external' : ''}${on ? ' yes' : ''}"
        data-act="kickGenre" data-id="${esc(o.name)}" aria-pressed="${on}"
        aria-label="${esc(o.name)}${external ? ', not in your library' : ''}"
        style="font-size:${fs.toFixed(1)}px"><span>${esc(o.name)}</span></button>`;
    };
    const vibeChip = o => {
      const on = k.vibes.includes(o.name);
      return `<button class="chip kickVibeChip${on ? ' on' : o.rec ? ' recChip' : ''}"
        data-act="kickVibe" data-id="${esc(o.name)}" aria-pressed="${on}">${esc(o.name)}</button>`;
    };
    const toward = [...k.genres, ...k.vibes.map(w => w.toLowerCase())];
    return `<div class="sheetWrap kickWrap" data-act="closeKickSheet">
      <div class="sheet kickSheet" role="dialog" aria-modal="true"
        aria-label="Kick ${esc(t.title)}">
        <p class="kickLabel">Kicked${k.wasLiked ? ' · like removed' : ''}</p>
        <div class="kickSong">${artHtml('track', t.id, t.title, 'kickArt')}
          <span class="trowMain"><span class="kickTitle">${esc(t.title)}</span>
          <span class="trowSub">${esc(t.artist)}</span></span></div>
        <button class="kickNever" data-act="kickNever">Never
          <span>never recommend this again</span></button>
        <div class="kickOr">or it belongs somewhere else</div>
        <h3 class="kickH">Where does it belong?</h3>
        <p class="muted small kickSub">Pick its genre / vibes. It leaves this journey and floats there — listen later, when you're in that mood.</p>
        <p class="kickSec">Genre · suggested</p>
        <div class="bubbleRow">${genreOpts.map(bubble).join('') || '<p class="muted">—</p>'}</div>
        <p class="kickSec">Vibes · suggested</p>
        <div class="chipRow">${vibeOpts.map(vibeChip).join('') || '<p class="muted">—</p>'}</div>
        <input id="kickSearch" class="search kickSearch" type="search"
          placeholder="Search genre / vibe…" value="${esc(k.query || '')}"
          aria-label="Search genre or vibe">
        <div class="kickRoute">↪ Floats toward <b>${esc(toward.join(' · ') || '—')}</b><br>
          Listen later there, out of this journey.</div>
        <button class="btnPrimary kickConfirm" data-act="kickRoute"
          ${toward.length ? '' : 'disabled'}>Route it there</button>
        <button class="btnGhost full kickUndo" data-act="kickUndo">↩ Undo kick</button>
      </div></div>`;
  }

  /* ---- shared pieces ---- */
  /* Clean song cards/rows: art, title, artist, origin only.
     Reference tap seeds; recommendation tap highlights + shows
     Add/Kick/Later/Play (never likes). Play opens the tiny
     Spotify preview bar; the screen stays in focus. */
  function originLabel(t) {
    return isLibraryTrack(t) ? 'From your library' : 'ALL';
  }
  function playerAttrs(t, o) {
    const list = (o.listIds && o.listIds.length ? o.listIds : [t.id]).join(',');
    return `data-id="${t.id}" data-context="${esc(o.from || o.context || 'library')}"` +
      ` data-mode="${o.mode || 'reference'}" data-list="${esc(list)}"`;
  }
  function songStatus(t) {
    const bits = [];
    if (J().referenceIds.includes(t.id)) bits.push('reference');
    if (J().finalIds.includes(t.id)) bits.push('in playlist');
    if (isLater(t.id)) bits.push('listen later');
    if (J().kicked[t.id]) bits.push('kicked');
    return bits.join(' · ');
  }
  const isSelected = (t, o) => !!(state.selected && state.selected.id === t.id &&
    state.selected.context === (o.from || o.context || 'library'));
  /* Kick/Later sub-choices on the selected card (screen owns actions). */
  function songPanel(t, panel) {
    if (!panel) return '';
    if (panel === 'later') return `<div class="playerPanel cardPanel" role="group" aria-label="Later choices">
        <button class="btnGhost full" data-act="laterListen">${isLater(t.id) ? 'Listen later ✓' : 'Listen later'}</button>
        <button class="btnGhost full" data-act="laterPlaylist">Specific playlist…</button>
      </div>`;
    if (panel === 'laterPlaylist') {
      const q = norm(state.cardQuery);
      const saved = store.savedPlaylists.filter(pl => !q || norm(pl.name).includes(q));
      const spot = DATA.playlists.filter(pl => pl.name !== 'Liked Songs' &&
        (!q || norm(playlistName(pl)).includes(q))).slice(0, 40);
      const inputId = 'cardPlSearch';
      return `<div class="playerPanel cardPanel" role="group" aria-label="Choose a playlist">
        <input id="${inputId}" class="search" type="search" placeholder="Search playlists…"
          value="${esc(state.cardQuery)}" aria-label="Search playlists">
        <div class="playerPlList">
        ${saved.map(pl => `<button class="lrow" data-act="laterAddSaved" data-id="${pl.id}">
          <span>${esc(pl.name || 'Untitled journey')}</span><span class="muted">app</span></button>`).join('')}
        ${spot.map(pl => `<button class="lrow" data-act="laterAddSpotify" data-id="${esc(pl.id)}">
          <span>${esc(playlistName(pl))}</span><span class="muted">app</span></button>`).join('')}
        ${!saved.length && !spot.length ? '<p class="muted">—</p>' : ''}
        </div>
      </div>`;
    }
    return '';
  }
  const isRecContext = (t, o) => !!o && (o.from === 'rec' ||
    o.context === 'rec' ||
    (o.mode === 'final' && !isLibraryTrack(t)));
  /* Later only on recommendations; reference gets Like/Kick/Play. */
  function selectedActions(t, o) {
    const sel = state.selected;
    const rec = isRecContext(t, o);
    const liked = (o.mode === 'final' || rec) ? J().finalIds.includes(t.id)
      : J().referenceIds.includes(t.id);
    return `<div class="cardSide" role="group" aria-label="Song actions">
        <button class="playerAct${liked ? ' on' : ''}" data-act="cardLike"
          aria-pressed="${liked}" aria-label="${rec || o.mode === 'final' ? (liked ? 'Added, in playlist' : 'Add to playlist') : 'Like, reference'}">${rec || o.mode === 'final' ? (liked ? 'Added ✓' : 'Add') : 'Like' + (liked ? ' ✓' : '')}</button>
        <button class="playerAct" data-act="cardKick">Kick</button>
        ${rec ? `<button class="playerAct${sel.panel.startsWith('later') ? ' on' : ''}" data-act="cardLater"
          aria-expanded="${sel.panel.startsWith('later')}">Later</button>` : ''}
      </div>
      ${state.player && state.player.id === t.id ? '' :
        `<button class="cardPlay" data-act="playSelected" ${playerAttrs(t, o)}
        aria-label="Play ${esc(t.title)}">▶ Play</button>`}
      ${songPanel(t, sel.panel)}`;
  }
  function songCard(t, opts) {
    const o = opts || {};
    const isRef = J().referenceIds.includes(t.id);
    const isFinal = J().finalIds.includes(t.id);
    const rec = isRecContext(t, o);
    const sel = isSelected(t, o);
    const liked = (o.mode === 'final' || rec) ? isFinal : isRef;
    const side = (typeof o.index === 'number' && o.index % 3 === 2) ? 'side-left' : 'side-right';
    return `<div class="cardWrap${sel ? ' sel ' + side : ''}">
      <button class="card${rec ? ' recCard' : ' refCard'}${liked ? ' cardOn picked' : ''}${sel ? ' highlighted' : ''}"
        data-act="selectCard" ${playerAttrs(t, o)} aria-pressed="${liked}"
        aria-label="${esc(t.title)} by ${esc(t.artist)}${liked ? (rec ? ', in playlist' : ', reference') : ''}">
        ${artHtml('track', t.id, t.title, 'cardArt')}
        ${rec ? '<span class="newPill">NEW</span>' : ''}
        <span class="cardText">
          <span class="cardTitle">${esc(t.title)}</span>
          <span class="cardArtist">${esc(t.artist)}</span>
        </span>
      </button>
      ${sel ? selectedActions(t, o) : ''}
    </div>`;
  }
  function trackRow(t, opts) {
    const o = opts || {};
    const isRef = J().referenceIds.includes(t.id);
    const isFinal = J().finalIds.includes(t.id);
    const rec = isRecContext(t, o);
    const sel = isSelected(t, o);
    const liked = (o.mode === 'final' || rec) ? isFinal : isRef;
    return `<div class="rowWrap${sel ? ' sel' : ''}">
      <button class="trow${rec ? ' recRow' : ''}${liked ? ' cardOn picked' : ''}${sel ? ' highlighted' : ''}"
        data-act="selectCard" ${playerAttrs(t, o)} aria-pressed="${liked}"
        aria-label="${esc(t.title)} by ${esc(t.artist)}${liked ? (rec ? ', in playlist' : ', reference') : ''}">
        ${artHtml('track', t.id, t.title, 'rowArt')}
        <span class="trowMain"><span class="trowTitle">${esc(t.title)}</span>
          <span class="trowSub">${esc(t.artist)}</span></span>
        ${rec ? '<span class="newPill rowPill">NEW</span>' : ''}
      </button>
      ${sel ? `<div class="rowActionsBar">${selectedActions(t, o)}</div>` : ''}
    </div>`;
  }
  function chip(word, map, kind, opts) {
    const st = (map || {})[word];
    const rec = opts && opts.recommended && !st;
    const external = !!(opts && opts.external);
    return `<button class="chip${st === 'yes' ? ' yes' : st === 'no' ? ' no' : ''}${rec ? ' recChip' : ''}${external ? ' external' : ''}"
      data-hold="${kind}" data-word="${esc(word)}"${rec ? ' data-recommended="1"' : ''} aria-pressed="${st === 'yes'}"
      aria-label="${esc(word)}${external ? ', not in your library' : ''}${rec ? ', recommended from your picks' : ''}${st ? ', ' + (st === 'yes' ? 'definitely this' : 'definitely not this') : ''}">${esc(word)}</button>`;
  }
  function recSection() {
    const lenses = syncLensAvailability();
    ensureDeals();
    const lensLabel = (REC_LENSES.find(([k]) => k === state.recLens) ||
      ['', 'ALL'])[1];
    const material = lensMaterial(J(), store.fedArt);
    const ringStyle = '--allRing:' +
      allRingGradient(material, state.recLens);
    const cards = state.recIds.map(id => byId.get(id)).filter(Boolean)
      .map((t, i) => songCard(t, { index: i, mode: 'final',
        from: 'rec', listIds: state.recIds })).join('');
    const focus = state.lensFocus;
    const liveUpdate = state.recLiveUpdate;
    state.lensAnimDir = 0;
    state.lensFocus = 0;
    state.recLiveUpdate = 0;
    /* Lens tabs (v3.3.12, Andrew): glossy Journey camera lens; Journey is the
       camera lens itself and stays FIXED in the center in
       centered mode (barrel + clear glass, always largest);
       Songs/Vibes/Genre/Region/Year are colored filters in an
       infinite carousel on its sides. The active filter screws
       onto the Journey lens, overlaying/tinting the center
       glass; the previous filter unscrews back to its side slot.
       Journey active = no filter on. Landing / tap tabs area
       shows all tabs side by side revealed in order; tapping a
       revealed filter screws it on. Swiping cycles the filters
       around the fixed center (wrapping forever) — the grid
       never slides; on change it refocuses blur->sharp (focus
       pull) under a discrete CIRCULAR tinted vignette. The
       screwed filter is concentric with the Journey glass
       (same icon box, grid-centered, measured delta 0). Each
       label is fixed at the bottom of its respective lens and
       translates horizontally with that lens, but rotation is
       applied only to the glass, so labels stay upright and
       never spin during screw/unscrew. */
    const anim = state.lensScrewAnim;
    state.lensScrewAnim = null;
    const bornLens = state.lensBorn;
    state.lensBorn = '';
    const slotPx = lensSlotPx(lenses, lensBarWidth());
    const cyclePx = lenses.length * slotPx;
    const revealedOffsets = lensRevealedOffsets(lenses);
    const lensBtn = (k, label, cls, style, ariaExtra, slot, ghost) => {
      if (k === bornLens && !ghost) cls += ' lensBorn';
      const fullStyle = [k === 'journey' ? ringStyle : '', style || '']
        .filter(Boolean).join(';');
      return `<button role="tab" data-act="recLens" data-id="${k}"
        aria-selected="${state.recLens === k}"
        aria-expanded="${state.recLens === k ? state.lensRevealed : false}"
        ${ghost ? 'aria-hidden="true" tabindex="-1"' :
          `aria-label="${esc(label)} ${k === 'journey' ? 'camera lens' : 'filter'}${ariaExtra || ''}"`}
        class="lensPill ${cls}${ghost ? ' lensGhost' : ''}" data-lens="${k}"${slot !== undefined && slot !== null ? ` data-slot="${slot}"` : ''}${fullStyle ? ` style="${fullStyle}"` : ''}><span class="lensGlass${k === 'journey' ? ' cameraLens' : ' filterGlass'}" aria-hidden="true"><i></i></span><span class="lensLabel${k === 'journey' ? ' journeyLabel' : ''}" aria-hidden="true">${esc(label)}</span></button>`;
    };
    let lensBarInner;
    if (state.lensRevealed) {
      const trackW = lenses.reduce((n, [k]) =>
        n + (k === 'journey' ? 72 : 58), 0) + 3 * (lenses.length - 1);
      lensBarInner = `<div class="lensTrack" style="transform:translateX(${-trackW / 2}px) scale(var(--lensRevealScale,1))">${lenses.map(([k, label], i) => {
        let cls = (k === 'journey' ? 'journeyLens' : 'filterLens') +
          (state.recLens === k ? ' on' : '');
        let style = '';
        if (anim && anim.toRevealed) {
          const prev = k === 'journey'
            ? (anim.fromRevealed ? revealedOffsets[i]
              : lensSlotOffset('journey', anim.from, lenses))
            : (k === anim.from && !anim.fromRevealed ? 0
              : lensSlotOffset(k, anim.from, lenses));
          cls += ' revealMove';
          style = `--fromDelta:${Math.round((prev -
            revealedOffsets[i]) * 10) / 10}px`;
        }
        return lensBtn(k, label, cls, style,
          state.recLens === k ? ', active, tap to collapse' : '');
      }).join('')}</div>`;
    } else {
      /* Endless track: every filter also renders duplicate
         copies one full cycle to each side, so
         holding a long swipe never reaches nothingness — lenses
         that disappear through the left reappear through the
         right, forever. Ghosts are aria-hidden, untappable. */
      const sideFilters = lenses.slice(1)
        .filter(([k]) => k !== state.recLens)
        .flatMap(([k, label]) => {
          const baseSlot = lensSlotOffset(k, state.recLens, lenses);
          return [-cyclePx, 0, cyclePx].map(copy => {
            const slot = baseSlot + copy;
            const dist = copy || Math.abs(slot) > lensBarWidth() / 2 + 32 ? 3 :
              Math.abs(slot) > slotPx * 1.5 ? 2 : 1;
            let cls = 'filterLens sideFilter dist' + dist +
              (dist === 3 && !copy ? ' offTrack' : '');
            let style = `--slotX:${slot}px`;
            if (anim && !copy) {
              const from = lensFromOffset(k, anim, lenses);
              if (from !== null) {
                cls += (k === anim.from && anim.from !== anim.to)
                  ? ' unscrewOut' : ' carouselMove';
                style += `;--fromDelta:${Math.round((from - slot) * 10) / 10}px` +
                  `;--screwDir:${anim.dir || 1}`;
              }
            }
            return lensBtn(k, label, cls, style, '', slot, !!copy);
          });
        }).join('');
      const journeyBtn = lensBtn('journey', 'ALL',
        'journeyLens centerLens' +
        (state.recLens === 'journey' ? ' on' : ' underFilter'), '',
        state.recLens === 'journey'
          ? ', active, no filter, tap to reveal all filters' : '');
      /* ALL placeholder label (v3.3.14, Andrew): the camera stays
         fixed center, but its ALL label floats/cycles WITH the
         other lens labels in track sequence (between Image and
         Songs) as the placeholder for the empty/no-filter space.
         Filter applied -> ALL sits in its side slot; ALL active ->
         it sits center under the camera. The Journey button's own
         label is hidden in centered mode so ALL shows once. */
      const allSlot = lensSlotOffset('journey', state.recLens, lenses);
      const allDist = Math.abs(allSlot) > lensBarWidth() / 2 + 32 ? 3 :
        Math.abs(allSlot) > slotPx * 1.5 ? 2 : Math.abs(allSlot) > 0 ? 1 : 0;
      let allCls = 'allTrackLabel dist' + allDist +
        (state.recLens === 'journey' ? ' on' : '');
      let allStyle = `--slotX:${allSlot}px`;
      if (anim) {
        const fromAll = anim.fromAllLabelPos !== undefined &&
            anim.fromAllLabelPos !== null ? anim.fromAllLabelPos
          : anim.fromRevealed ? revealedOffsets[0]
          : lensSlotOffset('journey', anim.from, lenses);
        allCls += ' allLabelMove';
        allStyle += `;--fromDelta:${Math.round((fromAll - allSlot) * 10) / 10}px`;
      }
      const allLabel = [-cyclePx, 0, cyclePx].map(copy => copy
        ? `<span class="allTrackLabel lensGhost dist3" data-slot="${allSlot + copy}" style="--slotX:${allSlot + copy}px" aria-hidden="true">ALL</span>`
        : `<span class="${allCls}" data-slot="${allSlot}" style="${allStyle}" aria-hidden="true">ALL</span>`).join('');
      let screwed = '';
      if (state.recLens !== 'journey') {
        let cls = 'filterLens on screwedFilter';
        let style = '';
        if (anim) {
          const from = lensFromOffset(state.recLens, anim, lenses);
          if (from !== null) {
            cls += ' screwIn';
            style = `--fromDelta:${Math.round(from * 10) / 10}px` +
              `;--screwDir:${anim.dir || 1}`;
          }
        }
        screwed = lensBtn(state.recLens, lensLabel, cls, style,
          ', active, screwed onto ALL camera lens, tap to reveal all filters', 0) +
          [-cyclePx, cyclePx].map(copy => lensBtn(state.recLens, lensLabel,
            'filterLens on screwedFilter dist3',
            `--slotX:${copy}px`, '', copy, true)).join('');
      }
      lensBarInner = `<div class="lensCarousel" data-active="${state.recLens}">` +
        sideFilters + journeyBtn + allLabel + screwed + '</div>';
    }
    return `<section class="recs snapRecs tint-${state.recLens}${lenses.length ? '' : ' noLenses'}" id="recSection" aria-label="Recommendations">
      <div class="recHead"><h3>${state.recLens === 'journey'
        ? 'RECOMMENDATIONS' : 'RECOMMENDATIONS BASED ON'}</h3></div>
      ${lenses.length ? `<div class="lensBar${state.lensRevealed ? ' revealed' : ' centered'}" role="tablist" aria-label="Recommendation lenses" data-act="lensBar" data-lens="${state.recLens}" data-mode="${state.lensRevealed ? 'revealed' : 'centered'}">
        ${lensBarInner}
      </div>` : ''}
      <div class="recLensBody tint-${state.recLens}${focus ? ' lensFocusIn' : ''}${liveUpdate && !focus ? ' recLiveUpdate' : ''}">
        <div class="grid gridFit">${cards || '<p class="muted">—</p>'}</div>
        ${dealRowHtml('dealRecs', 'refresh recommendations')}
      </div>
    </section>`;
  }
  function confirmSheet() {
    if (!state.confirm) return '';
    const c = state.confirm;
    return `<div class="sheetWrap" data-act="confirmCancel">
      <div class="sheet" role="alertdialog" aria-label="${esc(c.title)}">
        <h3>${esc(c.title)}</h3><p>${esc(c.body)}</p>
        <button class="btnDanger full" data-act="confirmYes">${esc(c.label)}</button>
        <button class="btnGhost full" data-act="confirmCancel">Cancel</button>
      </div></div>`;
  }
  function actionSheet() {
    if (!state.sheet) return '';
    const s = state.sheet;
    return `<div class="sheetWrap" data-act="sheetCancel">
      <div class="sheet" role="dialog" aria-label="${esc(s.title)}">
        <h3>${esc(s.title)}</h3>${s.body || ''}
        ${s.options.map((o, i) =>
          `<button class="btnGhost full" data-act="sheetPick" data-id="${i}">${esc(o.label)}</button>`).join('')}
        <button class="btnGhost full" data-act="sheetCancel">Cancel</button>
      </div></div>`;
  }

  /* ---- Spotify sync + export (v3.5.0 / v3.4.3) ----
     One PKCE login, combined scopes: read library + modify playlists.
     Andrew's Spotify app Client ID is baked in (v3.5.2): Connect is
     one tap to Spotify login, no setup screen. A localStorage
     override is still honored for advanced use, never shown.
     Token stays in sessionStorage only. */
  const BAKED_SPOTIFY_CLIENT_ID = 'ebede73c8bca4e62b11c906ff7a6cc6b';
  const LS_SPOTIFY_CLIENT = 'activeListeningSpotifyClientId';
  const SS_SPOTIFY_PKCE = 'activeListeningSpotifyPkce';
  const SS_SPOTIFY_TOKEN = 'activeListeningSpotifyToken';
  const SS_SPOTIFY_PENDING = 'activeListeningSpotifyPending';
  const SS_SPOTIFY_RESTORE = 'activeListeningSpotifyRestore';
  function spotifyRedirectUri() {
    let path = location.pathname.replace(/index\.html$/, '');
    if (!path.endsWith('/')) path += '/';
    return location.origin + path;
  }
  function storedSpotifyAuth() {
    try {
      const t = JSON.parse(sessionStorage.getItem(SS_SPOTIFY_TOKEN) || 'null');
      return (t && t.token && t.expiresAt > Date.now() + 30000) ? t : null;
    } catch (e) { return null; }
  }
  function storedSpotifyToken(requiredScopes) {
    const auth = storedSpotifyAuth();
    if (!auth) return '';
    const have = new Set(String(auth.scope || '').split(/\s+/).filter(Boolean));
    /* Older export-only tokens carry no scope record: do not trust
       them for sync; a fresh combined login replaces them. */
    if ((requiredScopes || []).some(s => !have.has(s))) return '';
    return auth.token;
  }
  function spotifyClientId() {
    return localStorage.getItem(LS_SPOTIFY_CLIENT) ||
      BAKED_SPOTIFY_CLIENT_ID;
  }
  function syncStatusLabel() {
    if (!syncedLibrary) return 'Not connected';
    const when = syncMeta && syncMeta.syncedAt
      ? String(syncMeta.syncedAt).slice(0, 10) : '';
    return (syncMeta && syncMeta.displayName
      ? syncMeta.displayName + ' · ' : '') +
      (syncMeta ? syncMeta.liked + ' liked · ' +
        syncMeta.playlists + ' playlists' : 'Synced') +
      (when ? ' · ' + when : '');
  }
  function welcomeHtml() {
    if (!state.welcome) return '';
    return `<div class="sheetWrap welcomeWrap">
      <div class="sheet welcomeSheet" role="dialog" aria-label="Welcome to Active Listening">
        <img class="logoImg welcomeLogo" src="assets/logo-mark.svg" alt="" width="64" height="64">
        <h2>Active Listening</h2>
        <p>Build playlists from your own taste. Connect Spotify and the
          app becomes yours: your liked songs, your playlists, your
          recommendations.</p>
        <button class="btnPrimary full" data-act="welcomeConnect">Connect Spotify</button>
        <button class="btnGhost full" data-act="welcomeContinue">Continue without connecting</button>
        <p class="muted small">Without connecting you will see a built-in
          sample library. You can connect anytime in Navigation.</p>
      </div></div>`;
  }
  function syncSheetHtml() {
    const s = state.syncSheet;
    if (!s) return '';
    const busy = !!s.busy;
    const connected = !!syncedLibrary;
    return `<div class="sheetWrap" data-act="syncCancel">
      <div class="sheet exportSheet syncSheet" role="dialog" aria-label="Sync Spotify library">
        <h3>${connected ? 'Spotify library' : 'Connect Spotify'}</h3>
        ${connected ? `<div class="exportDone">✓ ${esc(syncStatusLabel())}</div>
          <p>Last synced ${esc(syncMeta && syncMeta.syncedAt
            ? new Date(syncMeta.syncedAt).toLocaleString() : '—')}.
            Resync replaces this device's library with Spotify's current
            liked songs and playlists. Saved app playlists stay separate
            for this Spotify account.</p>`
          : `<p>Make Active Listening yours. Sync brings in your liked
            songs and playlists, then recommendations learn from your
            library instead of the built-in sample.</p>`}
        ${s.result ? `<div class="exportDone">✓ Synced · ${esc(s.result)}</div>` : ''}
        ${s.error ? `<div class="exportErr">${esc(s.error)}</div>` : ''}
        ${busy || s.status ? `<div class="exportProgress">
          <div class="muted">${esc(s.status || '')}</div>
          <div class="exportBar"><i style="width:${Math.round((s.progress || 0) * 100)}%"></i></div>
        </div>` : ''}
        ${!connected && (store.savedPlaylists.length || store.listenLater.length)
          ? `<label class="checkRow"><input type="checkbox" id="syncCarry" ${s.carrySaved === false ? '' : 'checked'}>
            Keep saved app playlists already on this device for this Spotify account</label>` : ''}
        <button class="btnPrimary full" data-act="startSync" ${busy ? 'disabled' : ''}>${
          busy ? 'Syncing…' : connected ? 'Resync library'
            : storedSpotifyToken(SPOTIFY_SYNC_SCOPES.split(' '))
              ? 'Sync my library' : 'Connect Spotify & sync'}</button>
        ${connected ? `
        <button class="btnGhost full" data-act="disconnectSpotify" ${busy ? 'disabled' : ''}>Disconnect & clear synced library</button>
        <button class="btnGhost full" data-act="clearAccountData" ${busy ? 'disabled' : ''}>Clear saved app data for this account</button>` : ''}
        <button class="btnGhost full" data-act="syncCancel" ${busy ? 'disabled' : ''}>${
          s.result ? 'Done' : 'Close'}</button>
      </div></div>`;
  }
  function readSyncInputs() {
    const s = state.syncSheet;
    if (!s) return;
    const carry = document.getElementById('syncCarry');
    if (carry) s.carrySaved = carry.checked;
  }
  function openSyncSheet(prefill) {
    state.welcome = false;
    state.syncSheet = Object.assign({
      clientId: spotifyClientId(), status: '', progress: 0,
      error: '', result: '', busy: false,
    }, prefill || {});
    render(true);
  }
  function pendingSnapshot(action, extra) {
    let panel = state.journeyReturnPanel;
    try {
      const p = gesturePanel(panelOffsets());
      if (p !== null && p !== undefined) panel = p;
    } catch (e) { /* keep previous */ }
    return Object.assign({
      action: action,
      journey: JSON.parse(JSON.stringify(J())),
      ui: {
        main: state.main, view: state.view, journeyOpen: state.journeyOpen,
        tab: state.tab, songLayer: state.songLayer,
        recLens: state.recLens, lensRevealed: state.lensRevealed,
        journeyReturnPanel: state.journeyReturnPanel, panel: panel,
      },
    }, extra || {});
  }
  function restorePending(pending) {
    if (!pending) return;
    if (pending.journey && typeof pending.journey === 'object')
      journey = Object.assign(newJourney(), pending.journey);
    const ui = pending.ui || {};
    if (ui.main) state.main = ui.main;
    if (ui.view && ui.view.kind) state.view = ui.view;
    if (typeof ui.journeyOpen === 'boolean')
      state.journeyOpen = ui.journeyOpen;
    if (ui.tab) state.tab = ui.tab;
    if (ui.songLayer) state.songLayer = ui.songLayer;
    if (ui.recLens) state.recLens = ui.recLens;
    if (typeof ui.lensRevealed === 'boolean')
      state.lensRevealed = ui.lensRevealed;
    if (typeof ui.journeyReturnPanel === 'number')
      state.journeyReturnPanel = ui.journeyReturnPanel;
    state.shelfIds = []; state.recIds = []; state.recByLens = {};
    ensureAddedTabs(); syncLensAvailability();
    state.lastPickId = J().finalIds[J().finalIds.length - 1] || '';
  }
  function renderRestored(pending) {
    render(false);
    const ui = (pending && pending.ui) || {};
    if (state.journeyOpen && state.view.kind !== 'end')
      scrollToPanel(ui.panel === 0 || ui.panel === 2 ? ui.panel : 1,
        { preserveLens: true });
    else window.scrollTo(0, 0);
  }
  function beginSpotifyOAuth(pending, clientId, onError) {
    const verifier = pkceRandomString(64);
    const authState = pkceRandomString(24);
    try {
      sessionStorage.setItem(SS_SPOTIFY_PENDING, JSON.stringify(pending));
      sessionStorage.setItem(SS_SPOTIFY_PKCE, JSON.stringify(
        { verifier: verifier, state: authState, clientId: clientId }));
    } catch (e) {
      onError('This browser blocked session storage, so the Spotify ' +
        'login cannot return here.');
      return;
    }
    pkceChallenge(verifier).then(challenge => {
      location.href = buildSpotifyAuthUrl(clientId, spotifyRedirectUri(),
        challenge, authState, SPOTIFY_ALL_SCOPES);
    }).catch(() => onError('This browser could not start the secure ' +
      'login (crypto unavailable). Try a current browser over HTTPS.'));
  }
  function finishSync(lib, pending) {
    const meta = {
      userId: lib.userId || '', displayName: lib.displayName || '',
      syncedAt: lib.syncedAt || new Date().toISOString(),
      liked: lib.tracks.filter(t => t.saved).length,
      playlists: Math.max(0, lib.playlists.length - 1),
      tracks: lib.tracks.length,
      skippedPlaylists: lib.skippedPlaylists || 0,
    };
    try {
      localStorage.setItem(LS_SYNC_LIBRARY, JSON.stringify(lib));
      localStorage.setItem(LS_SYNC_META, JSON.stringify(meta));
      localStorage.setItem(LS_WELCOME_SEEN, '1');
      /* First sync on this device: carry the current saved app state
         into this Spotify account's own store. Later accounts get
         their own; nobody inherits another person's saved playlists. */
      if (meta.userId && (!pending || pending.carrySaved !== false)) {
        const userKey = 'activeListening3:' + meta.userId;
        if (!localStorage.getItem(userKey)) {
          const persist = Object.assign({}, store);
          delete persist.journey;
          localStorage.setItem(userKey, JSON.stringify(persist));
        }
      }
      sessionStorage.setItem(SS_SPOTIFY_RESTORE, JSON.stringify(
        Object.assign({}, pending || pendingSnapshot('sync'), {
          syncResult: meta.liked + ' liked · ' + meta.playlists +
            ' playlists · ' + meta.tracks + ' tracks' +
            (meta.skippedPlaylists
              ? ' · ' + meta.skippedPlaylists + ' unavailable skipped' : ''),
        })));
    } catch (e) {
      throw new Error('Your library synced but this browser ran out of ' +
        'storage saving it. Free some site data and resync.');
    }
    location.reload();
  }
  function runSpotifySync(token, pending) {
    if (!state.syncSheet) openSyncSheet();
    Object.assign(state.syncSheet,
      { busy: true, error: '', result: '', status: 'Connecting…', progress: 0.01 });
    render(true);
    return importSpotifyLibrary({
      fetchFn: fetch.bind(window), token: token,
      snapshotTracks: snapshotData.tracks,
      onProgress: (label, frac) => {
        if (!state.syncSheet) return;
        state.syncSheet.status = label;
        state.syncSheet.progress = frac;
        render(true);
      },
    }).then(lib => { finishSync(lib, pending); })
      .catch(err => {
        if (err && err.status === 401)
          sessionStorage.removeItem(SS_SPOTIFY_TOKEN);
        if (!state.syncSheet) openSyncSheet();
        Object.assign(state.syncSheet, { busy: false, status: '',
          progress: 0,
          error: (err && err.message) ||
            'Sync failed. Your previous library is untouched — try again.' });
        render(true);
      });
  }
  function startSpotifySync() {
    readSyncInputs();
    const s = state.syncSheet;
    if (!s || s.busy) return;
    const pending = pendingSnapshot('sync',
      { carrySaved: s.carrySaved !== false });
    const token = storedSpotifyToken(SPOTIFY_SYNC_SCOPES.split(' '));
    if (token) { runSpotifySync(token, pending); return; }
    const clientId = spotifyClientId();
    s.busy = true; s.error = ''; s.status = 'Opening Spotify login…';
    render(true);
    beginSpotifyOAuth(pending, clientId, msg => {
      s.busy = false; s.status = ''; s.error = msg; render(true);
    });
  }
  function disconnectSpotify() {
    askConfirm('Disconnect Spotify?',
      'The synced library on this device will be cleared and the app ' +
      'will ask who is using it again. Spotify itself is untouched. ' +
      'Saved app playlists for this account stay on this device unless ' +
      'you clear them separately.',
      'Disconnect & clear', () => {
        localStorage.removeItem(LS_SYNC_LIBRARY);
        localStorage.removeItem(LS_SYNC_META);
        localStorage.removeItem(LS_WELCOME_SEEN);
        sessionStorage.removeItem(SS_SPOTIFY_TOKEN);
        location.reload();
      });
  }
  function clearAccountData() {
    askConfirm('Clear saved app data?',
      'Saved playlists, listen-later, folders, collections and fed art ' +
      'for this Spotify account on this device will be deleted. ' +
      'Your synced library and Spotify account are untouched.',
      'Clear saved data', () => {
        localStorage.removeItem(STORE_KEY);
        localStorage.removeItem('songFinderArt' + accountKeySuffix);
        localStorage.removeItem('songFinderArtFail' + accountKeySuffix);
        location.reload();
      });
  }
  function exportSheetHtml() {
    const s = state.exportSheet;
    if (!s) return '';
    const busy = !!s.busy;
    return `<div class="sheetWrap" data-act="exportCancel">
      <div class="sheet exportSheet" role="dialog" aria-label="Export to Spotify">
        <h3>Export to Spotify</h3>
        <p>${J().finalIds.length} songs · creates a new playlist in your Spotify.</p>
        <label class="fieldLab">Playlist name
          <input id="exportName" class="search" type="text" maxlength="100"
            value="${esc(s.name)}" ${busy ? 'disabled' : ''}></label>
        <div class="exportVis" role="group" aria-label="Visibility">
          <button class="chip${s.isPublic ? '' : ' yes'}" data-act="exportVis"
            data-id="private" aria-pressed="${!s.isPublic}" ${busy ? 'disabled' : ''}>Private</button>
          <button class="chip${s.isPublic ? ' yes' : ''}" data-act="exportVis"
            data-id="public" aria-pressed="${!!s.isPublic}" ${busy ? 'disabled' : ''}>Public</button>
        </div>
        ${s.result ? `<div class="exportDone">✓ “${esc(s.result.name)}” · ${s.result.added} songs added</div>
          <a class="btnPrimary full exportOpen" href="${esc(s.result.url)}"
            target="_blank" rel="noopener">Open in Spotify</a>` : `
        ${s.error ? `<div class="exportErr">${esc(s.error)}</div>` : ''}
        ${busy || s.status ? `<div class="exportProgress">
          <div class="muted">${esc(s.status || '')}</div>
          <div class="exportBar"><i style="width:${Math.round((s.progress || 0) * 100)}%"></i></div>
        </div>` : ''}
        <button class="btnPrimary full" data-act="startExport" ${busy ? 'disabled' : ''}>${
          busy ? 'Exporting…' : storedSpotifyToken(SPOTIFY_EXPORT_SCOPES.split(' '))
            ? 'Export to Spotify' : 'Connect Spotify & export'}</button>`}
        <button class="btnGhost full" data-act="exportCancel" ${busy ? 'disabled' : ''}>${
          s.result ? 'Done' : 'Cancel'}</button>
      </div></div>`;
  }
  function readExportInputs() {
    const s = state.exportSheet;
    if (!s) return;
    const nameEl = document.getElementById('exportName');
    if (nameEl) s.name = nameEl.value;
  }
  function openExportSheet(prefill) {
    state.exportSheet = Object.assign({
      name: spotifyExportName(J().name), isPublic: false,
      clientId: spotifyClientId(),
      status: '', progress: 0, error: '', result: null, busy: false,
    }, prefill || {});
    render(true);
  }
  function runSpotifyExport(token, job) {
    const s = state.exportSheet;
    if (s) { s.busy = true; s.error = ''; s.result = null; }
    render(true);
    return exportPlaylistToSpotify({
      fetchFn: fetch.bind(window), token: token, name: job.name,
      isPublic: job.isPublic, ids: job.ids,
      onProgress: (label, frac) => {
        if (!state.exportSheet) return;
        state.exportSheet.status = label;
        state.exportSheet.progress = frac;
        render(true);
      },
    }).then(result => {
      if (!state.exportSheet) openExportSheet({ name: job.name,
        isPublic: job.isPublic });
      Object.assign(state.exportSheet,
        { busy: false, status: '', progress: 1, result: result, error: '' });
      render(true);
      notice('Exported · ' + result.added);
      return result;
    }).catch(err => {
      if (err && err.status === 401)
        sessionStorage.removeItem(SS_SPOTIFY_TOKEN);
      if (!state.exportSheet) openExportSheet({ name: job.name,
        isPublic: job.isPublic });
      Object.assign(state.exportSheet, { busy: false, status: '',
        progress: 0, result: null,
        error: (err && err.message) || 'Export failed. Copy links still works.' });
      render(true);
      return null;
    });
  }
  function startSpotifyExport() {
    readExportInputs();
    const s = state.exportSheet;
    if (!s || s.busy) return;
    const job = { name: spotifyExportName(s.name), isPublic: !!s.isPublic,
      ids: [...J().finalIds] };
    if (!job.ids.length) { s.error = 'Playlist is empty.'; render(true); return; }
    const token = storedSpotifyToken(SPOTIFY_EXPORT_SCOPES.split(' '));
    if (token) { runSpotifyExport(token, job); return; }
    const clientId = spotifyClientId();
    const pending = pendingSnapshot('export', { job: job });
    s.busy = true; s.error = ''; s.status = 'Opening Spotify login…';
    render(true);
    beginSpotifyOAuth(pending, clientId, msg => {
      s.busy = false; s.status = '';
      s.error = msg + ' Copy links still works.';
      render(true);
    });
  }
  /* Boot: Spotify return restores the exact journey/panel that left
     (sync or export); a completed sync reloads once to boot the new
     library, then restores that same place with the result sheet. */
  function handleSpotifyReturn() {
    const params = new URLSearchParams(location.search);
    const code = params.get('code'), authError = params.get('error');
    if (!code && !authError) {
      let restore = null;
      try { restore = JSON.parse(
        sessionStorage.getItem(SS_SPOTIFY_RESTORE) || 'null'); } catch (e) {}
      if (restore) {
        sessionStorage.removeItem(SS_SPOTIFY_RESTORE);
        restorePending(restore);
        renderRestored(restore);
        openSyncSheet({ result: restore.syncResult || 'Synced' });
        return;
      }
      render(false); scrollToReference(); return;
    }
    history.replaceState(null, '', location.pathname);
    let saved = null, pending = null;
    try { saved = JSON.parse(sessionStorage.getItem(SS_SPOTIFY_PKCE) || 'null'); } catch (e) {}
    try { pending = JSON.parse(sessionStorage.getItem(SS_SPOTIFY_PENDING) || 'null'); } catch (e) {}
    sessionStorage.removeItem(SS_SPOTIFY_PKCE);
    sessionStorage.removeItem(SS_SPOTIFY_PENDING);
    /* Legacy pending export shape (pre-v3.5.0). */
    if (pending && !pending.action && pending.ids)
      pending = { action: 'export', job: pending,
        journey: Object.assign(newJourney(), {
          name: pending.journeyName || '', finalIds: pending.ids,
          referenceIds: pending.referenceIds || [] }),
        ui: { journeyOpen: true, view: { kind: 'end' }, panel: 1 } };
    restorePending(pending);
    const isSync = pending && pending.action === 'sync';
    const job = pending && pending.job ? pending.job
      : { name: spotifyExportName(J().name), isPublic: false,
          ids: [...J().finalIds] };
    renderRestored(pending);
    if (isSync) openSyncSheet();
    else openExportSheet({ name: job.name, isPublic: !!job.isPublic,
      clientId: (saved && saved.clientId) || spotifyClientId() });
    const sheet = isSync ? state.syncSheet : state.exportSheet;
    if (authError) {
      sheet.error = 'Spotify login was cancelled or refused (' +
        authError + '). You are back where you left — try again.';
      render(true); return;
    }
    if (!saved || saved.state !== params.get('state')) {
      sheet.error = 'The login reply did not match this browser ' +
        'session. You are back where you left — connect again.';
      render(true); return;
    }
    sheet.busy = true;
    sheet.status = 'Finishing Spotify login…';
    render(true);
    exchangeSpotifyCode(fetch.bind(window), saved.clientId,
      spotifyRedirectUri(), code, saved.verifier)
      .then(auth => {
        try {
          sessionStorage.setItem(SS_SPOTIFY_TOKEN, JSON.stringify(auth));
        } catch (e) { /* token still usable from memory this run */ }
        return isSync ? runSpotifySync(auth.token, pending)
          : runSpotifyExport(auth.token, job);
      })
      .catch(err => {
        sheet.busy = false; sheet.status = '';
        sheet.error = (err && err.message) || 'Spotify login failed.';
        render(true);
      });
  }

  /* ---- Library ---- */
  function libraryView() {
    const q = norm(state.libQuery);
    let body = '';
    if (q) {
      const pls = DATA.playlists.filter(p => norm(playlistName(p)).includes(q)).slice(0, 12);
      const arts = artistList.filter(a => norm(a.name).includes(q)).slice(0, 8);
      const trs = libraryTracks.filter(t => t._search.includes(q)).slice(0, 40);
      body = `<h3 class="sec">Playlists</h3>${pls.map(plRow).join('') || '<p class="muted">—</p>'}
        <h3 class="sec">Artists</h3>${arts.map(a =>
          `<button class="lrow" data-act="openArtist" data-id="${esc(a.name)}"><span>${esc(a.name)}</span><span class="muted">${a.count}</span></button>`).join('') || '<p class="muted">—</p>'}
        <h3 class="sec">Songs</h3>${trs.map(t => trackRow(t, { from: 'search', listIds: trs.map(x => x.id) })).join('') || '<p class="muted">—</p>'}`;
    } else {
      const folderChips = ['all', 'unfiled', ...store.folders.map(f => f.id)].map(f => {
        const label = f === 'all' ? 'All' : f === 'unfiled' ? 'Unfiled'
          : (store.folders.find(x => x.id === f) || {}).name || f;
        const drag = (f !== 'all' && f !== 'unfiled') ? ` data-reorder-item="${esc(f)}"` : '';
        return `<button class="chip small${state.folderFilter === f ? ' yes' : ''}"${drag}
          data-act="folderFilter" data-id="${esc(f)}" aria-pressed="${state.folderFilter === f}">${esc(label)}</button>`;
      }).join('');
      body = `
      ${store.savedPlaylists.length ? `<h3 class="sec">Your app playlists</h3>` +
        '<div data-reorder-list="saved">' + store.savedPlaylists.map(p => `<div class="lrowWrap" data-reorder-item="${p.id}">
          <button class="lrow grow" data-act="openSaved" data-id="${p.id}">
            <span>${esc(p.name || 'Untitled journey')}</span>
            <span class="muted">${p.finalIds.length} songs</span></button>
          <button class="iconBtn" data-no-drag data-act="deleteSaved" data-id="${p.id}" aria-label="Delete">✕</button>
        </div>`).join('') + '</div>' : ''}
      <div class="secRow"><h3 class="sec">Playlists</h3>
        <label class="sortLab">Sort
          <select id="sortSel" aria-label="Sort playlists">
            <option value="order"${store.sort === 'order' ? ' selected' : ''}>My order</option>
            <option value="name"${store.sort === 'name' ? ' selected' : ''}>Name</option>
            <option value="size"${store.sort === 'size' ? ' selected' : ''}>Most songs</option>
          </select></label></div>
      <div class="chipRow" data-reorder-list="folders">${folderChips}
        <button class="chip small dashed" data-act="newFolder">+ Folder</button></div>
      <div data-reorder-list="playlists">${sortedPlaylists().map((p, i) => plRow(p, i)).join('')}</div>
      <h3 class="sec">Dimensions</h3>
      <div class="dimGrid">
        ${[['artists', 'Artists', artistList.length], ['albums', 'Albums', ''],
           ['genres', 'Genres', GENRES.length], ['vibes', 'Vibes', COMPASS_WORDS.length],
           ['collections', 'Collections', store.collections.length]]
          .map(([k, label, n]) => `<button class="dim" data-act="dimension" data-id="${k}">
            <span>${label}</span><span class="muted">${n}</span></button>`).join('')}
      </div>`;
    }
    return `<header class="head headLogo"><img class="logoImg" src="assets/logo-mark.svg" alt="" width="44" height="44">
      <div><h1>Active Listening</h1>
</div></header>
      <input id="libSearch" class="search" type="search" placeholder="Search playlists, artists, songs…"
        value="${esc(state.libQuery)}" aria-label="Search your library">
      <div class="systemLine">
        <button data-act="openLiked">Liked songs · ${liked.length}</button>
        <span aria-hidden="true">·</span>
        <button data-act="openLater">Listen later · ${store.listenLater.length}</button>
        <span aria-hidden="true">·</span>
        <button data-act="openSync">${syncedLibrary ? 'Spotify synced' : 'Connect Spotify'}</button>
      </div>${body}`;
  }
  function plRow(p, i, act) {
    const pid = p.id.replace('spotify:playlist:', '');
    const drag = store.sort === 'order' && typeof i === 'number'
      ? ` data-reorder-item="${esc(p.id)}"` : '';
    return `<div class="lrowWrap"${drag}>
      <button class="lrow grow" data-act="${act || 'openPlaylist'}" data-id="${p.id}">
        ${artHtml('playlist', pid, playlistName(p), 'rowArt')}
        <span class="grow left">${esc(playlistName(p))}</span>
        <span class="muted">${p.trackIds.length}</span></button></div>`;
  }
  function playlistView(pl) {
    const pq = norm(state.libPlaylistQuery);
    const allIds = [...(store.playlistAdds[pl.id] || []), ...pl.trackIds]
      .filter((id, i, a) => a.indexOf(id) === i);
    const shownIds = pq ? allIds.filter(id => { const t = byId.get(id);
      return t && t._search.includes(pq); }) : pl.trackIds;
    const ids = shownIds.slice(0, state.showCount);
    const folderOpts = ['<option value="">No folder</option>'].concat(
      store.folders.map(f => `<option value="${f.id}"${store.playlistFolder[pl.id] === f.id ? ' selected' : ''}>${esc(f.name)}</option>`)).join('');
    return `${backBtn('library')}
      <div class="detailHead">${artHtml('playlist', pl.id.replace('spotify:playlist:', ''), playlistName(pl), 'bigArt')}
        <div><h2>${esc(playlistName(pl))}</h2>
        <p class="muted">${pl.trackIds.length}</p></div></div>
      <label class="fieldLab">Rename in app
        <input id="renamePl" class="search" value="${esc(playlistName(pl))}" aria-label="Rename playlist"></label>
      <label class="fieldLab">Folder
        <select id="folderSel" aria-label="Folder">${folderOpts}</select></label>
      <div class="btnRow">
        <button class="btnGhost grow" data-act="addToCollection" data-kind="playlist"
          data-ref="${pl.id}" data-label="${esc(playlistName(pl))}">Add to collection</button>
        <button class="btnGhost grow" data-act="journeyFromPlaylist" data-id="${pl.id}">Start journey here</button>
      </div>
      <input id="libPlaylistSearch" class="search" type="search" placeholder="Search in this playlist…"
        value="${esc(state.libPlaylistQuery)}" aria-label="Search in this playlist">
      ${pq ? `<p class="muted small">${shownIds.length}</p>` : ''}
      ${!pq && (store.playlistAdds[pl.id] || []).length ? `<h3 class="sec">Added in app</h3>
        ${(store.playlistAdds[pl.id] || []).map(id => byId.get(id)).filter(Boolean)
          .map(t => trackRow(t, { from: 'playlist', listIds: store.playlistAdds[pl.id] })).join('')}` : ''}
      ${ids.map(id => byId.get(id)).filter(Boolean)
        .map(t => trackRow(t, { from: 'playlist', listIds: pl.trackIds })).join('')}
      ${shownIds.length > state.showCount
        ? `<button class="dealBtn" data-act="showMore">Show more (${shownIds.length - state.showCount} left)</button>` : ''}`;
  }
  function trackListView(title, sub, list, extra) {
    return `${backBtn('library')}<h2>${esc(title)}</h2><p class="muted">${esc(sub)}</p>
      ${extra || ''}
      ${list.slice(0, state.showCount).map(t => trackRow(t, { from: 'library', listIds: list.map(x => x.id) })).join('')}
      ${list.length > state.showCount
        ? `<button class="dealBtn" data-act="showMore">Show more (${list.length - state.showCount} left)</button>` : ''}`;
  }
  function dimensionView(kind) {
    if (kind === 'artists') return `${backBtn('library')}<h2>Artists</h2>
      ${artistList.slice(0, state.showCount).map(a =>
        `<button class="lrow" data-act="openArtist" data-id="${esc(a.name)}">
          <span>${esc(a.name)}</span><span class="muted">${a.count} songs</span></button>`).join('')}
      ${artistList.length > state.showCount ? '<button class="dealBtn" data-act="showMore">Show more</button>' : ''}`;
    if (kind === 'albums') return `${backBtn('library')}<h2>Albums</h2>
      <p class="muted">—</p>`;
    if (kind === 'genres') return `${backBtn('library')}<h2>Genres</h2>
      ${genreCounts.map(g => `<button class="lrow" data-act="openGenre" data-id="${esc(g.name)}">
        <span>${esc(g.name)}</span><span class="muted">${g.count} in library</span></button>`).join('')}`;
    if (kind === 'vibes') return `${backBtn('library')}<h2>Vibes</h2>
      ${VIBE_COMPASS.map(([dim, parents]) => `<h3 class="sec">${esc(dim)}</h3>
        ${parents.map(([p, flavors]) => `<div class="compassRow">
          <button class="lrow grow" data-act="openVibe" data-id="${esc(p)}"><span><b>${esc(p)}</b></span></button>
          ${flavors.length ? `<div class="muted small indent">${flavors.map(esc).join(' · ')}</div>` : ''}
        </div>`).join('')}`).join('')}`;
    if (kind === 'collections') return `${backBtn('library')}<h2>Collections</h2>
      <div class="btnRow"><input id="newCollection" class="search grow" placeholder="New collection name"
        value="${esc(state.newCollection)}" aria-label="New collection name">
        <button class="btnGhost" data-act="createCollection">Create</button></div>
      ${store.collections.length ? '<div data-reorder-list="collections">' +
        store.collections.map(c => `<div class="lrowWrap" data-reorder-item="${c.id}">
        <button class="lrow grow" data-act="openCollection" data-id="${c.id}">
          <span>${esc(c.name)}</span><span class="muted">${c.items.length} items</span></button>
        <button class="iconBtn" data-no-drag data-act="deleteCollection" data-id="${c.id}" aria-label="Delete collection">✕</button>
      </div>`).join('') + '</div>' : '<p class="muted">—</p>'}`;
    return libraryView();
  }
  function collectionView(c) {
    return `${backBtn('collections')}<h2>${esc(c.name)}</h2>
      ${c.items.length ? '<div data-reorder-list="collectionItems" data-reorder-owner="' + c.id + '">' +
        c.items.map((it, i) => `<div class="lrowWrap" data-reorder-item="${i}">
        <button class="lrow grow" data-act="openCollectionItem" data-id="${c.id}" data-idx="${i}">
          <span>${esc(it.label)}</span><span class="muted">${esc(it.kind)}</span></button>
        <button class="iconBtn" data-no-drag data-act="removeCollectionItem" data-id="${c.id}" data-idx="${i}"
          aria-label="Remove from collection">✕</button></div>`).join('') + '</div>' : ''}
        || '<p class="muted">—</p>'}`;
  }
  function laterView() {
    const items = store.listenLater.map(x => ({ ...x, t: byId.get(x.id) })).filter(x => x.t);
    return `${backBtn(state.main === 'navigation' ? 'navigation' : 'library')}
      <h2>Floating toward you</h2>
      ${items.map(x => trackRow(x.t, { meta: x.toward ? 'toward ' + x.toward : '', from: 'later', listIds: items.map(y => y.id) })).join('')
        || '<p class="muted">—</p>'}`;
  }
  function backBtn(to) {
    return `<button class="backBtn" data-act="back" data-id="${to}">‹ Back</button>`;
  }

  /* ---- Navigation ---- */
  function navigationView() {
    const doors = [
      ['spotifySync', syncedLibrary ? 'Spotify library' : 'Connect Spotify',
        syncStatusLabel(), false],
      ['genreCompass', 'Genre compass', '', false],
      ['vibeCompass', 'Vibe compass', '', false],
      ['floating', 'Floating toward you', String(store.listenLater.length), false],
    ];
    return `<header class="head"><h1>Navigation</h1>
</header>
      ${doors.map(([k, label, sub, parked]) => `<button class="door" data-act="door" data-id="${k}">
        <span class="doorMain"><span class="doorLabel">${label}</span>
        ${sub ? `<span class="muted small">${esc(sub)}</span>` : ''}</span>
        ${parked ? '<span class="parkedTag">parked</span>' : '<span class="muted">›</span>'}
      </button>`).join('')}`;
  }
  function parkedView(title) {
    return `${backBtn('navigation')}<h2>${esc(title)}</h2><p class="muted">Parked</p>`;
  }
  function genreCompassView() {
    return `${backBtn('navigation')}<h2>Genre compass</h2>
      <h3 class="sec">Heaviest branches</h3>
      ${[['rock', '409.3', 'alternative rock, indie rock, hard rock, garage rock…'],
         ['pop', '221.8', 'synth-pop, electropop, art pop, dream pop…'],
         ['metal', '91.1', 'alternative metal, nu metal, heavy metal…'],
         ['punk', '63.1', 'post-punk, dance-punk, art punk…'],
         ['hip-hop', '57.5', 'east coast hip-hop'],
         ['rap', '32.2', 'rap needs a rapper — separate from hip-hop']]
        .map(([b, w, kids]) => `<div class="compassRow"><div class="lrow static">
          <span><b>${b}</b></span><span class="muted">${w}</span></div>
          <div class="muted small indent">${kids}</div></div>`).join('')}
      <h3 class="sec">Top level (no parent word in the name)</h3>
      <p class="muted">new wave · rave · electronic · darkwave · shoegaze · jazz ·
      lo-fi · funk · trip hop · industrial · metalcore · EDM · MPB …</p>
      <h3 class="sec">Close in your library (affinity)</h3>
      ${['indie rock ⇄ post-punk', 'new wave ⇄ post-punk', 'garage rock ⇄ post-punk',
         'alternative rock ⇄ post-punk', 'hard rock ⇄ heavy metal',
         'dream pop ⇄ shoegaze', 'synth-pop ⇄ new wave']
        .map(x => `<div class="lrow static"><span>${x}</span></div>`).join('')}
`;
  }
  function vibeCompassView() {
    return `${backBtn('navigation')}<h2>Vibe compass</h2>
      ${VIBE_COMPASS.map(([dim, parents]) => `<h3 class="sec">${esc(dim)}</h3>
        ${parents.map(([p, flavors]) => `<div class="compassRow">
          <div class="lrow static"><span><b>${esc(p)}</b></span></div>
          ${flavors.length ? `<div class="muted small indent">${flavors.map(esc).join(' · ')}</div>` : ''}
        </div>`).join('')}`).join('')}`;
  }

  /* ---- Journey ---- */
  const TABS = REF_TABS;
  function journeyView() {
    ensureAddedTabs(); syncLensAvailability(); ensureDeals();
    /* Three panels (names adopted 2026-12-30), same on every tab:
       Setup (pull-to-reveal above: search / statements overview),
       Reference (resting screen: pill bar + this tab, interior
       scrolls inside a fixed-height panel), Recommendations
       (below, one magnetic swipe). No Navigation back button, no
       End journey here (v3.3.2, Andrew) — bottom bar + portal own
       leaving; End journey lives in the final PLAYLIST only. */
    const parts = { song: songTabParts, vibes: vibesTabParts,
      genre: genreTabParts, region: regionTabParts, year: yearTabParts,
      name: nameTabParts, image: imageTabParts }[state.tab]();
    const anim = state.tabAnimDir;
    state.tabAnimDir = 0;
    return `<div id="journeyBody">
      <section class="snapLayer snapLayer0" aria-label="Setup">${parts.head}</section>
      <section class="snapLayer snapLayer1" aria-label="Reference">${journeyPillBar()}${parts.bar || ''}
        <div class="tabScroll" data-tab-scroll="${state.tab}">
          <div class="tabPanel${anim ? ' tabIn' : ''}"${anim ? ` style="--tabInX:${anim * 34}px"` : ''}>${parts.main}</div>
        </div></section>
      ${recSection()}</div>`;
  }
  /* Journey pill bar (v3.5.4, Andrew): all five tabs visible at
     once, no + menu. Content fills the tab in its dimension
     color, empty stays plain, open tab white-ringed. Song pill
     still contains the layers (tap on Song unfolds the stripe). */
  const SONG_LAYERS = [['filtered', 'Filtered'], ['liked', 'Liked, all'],
    ['playlists', 'Playlists'], ['library', 'Library']];
  function journeyPillBar() {
    if (state.tab === 'song' && state.songLayersOpen) {
      const anim = state.stripeAnim; state.stripeAnim = '';
      return `<div class="seg wide unfolded${anim === 'open' ? ' stripeOpen' : ''}" role="tablist" aria-label="Song layers">
        ${SONG_LAYERS.map(([k, label]) => `<button data-act="songLayer" data-id="${k}"
          aria-selected="${state.songLayer === k}" class="${state.songLayer === k ? 'on' : ''}">${label}</button>`).join('')}
      </div>`;
    }
    const layerLabel = (SONG_LAYERS.find(([k]) => k === state.songLayer) || [])[1];
    const anim = state.stripeAnim; state.stripeAnim = '';
    const material = lensMaterial(J(), store.fedArt);
    return `<div class="pillWrap">
    <div class="pillBar${anim === 'close' ? ' stripeClose' : ''}" role="tablist" aria-label="Journey tabs">
      ${REF_TABS.map(([k, label]) => {
        const filled = material[k] > 0 ? ' hasContent' : '';
        const on = state.tab === k ? ' on' : '';
        return k === 'song'
          ? `<button role="tab" data-act="tab" data-id="song"
              aria-selected="${state.tab === 'song'}" aria-expanded="false"
              aria-label="Song, ${esc(layerLabel)} layer. Tap to unfold layers"
              class="pillTab songPill tab-song${filled}${on}"><span>Song</span><small>${esc(layerLabel)}</small></button>`
          : `<button role="tab" data-act="tab" data-id="${k}"
              aria-selected="${state.tab === k}"
              aria-label="${esc(label.replace('\n', '/'))}"
              class="pillTab tab-${k}${filled}${on}">${label.split('\n').map(esc).join('<br>')}</button>`;
      }).join('')}
    </div>
    </div>`;
  }
  function songTabParts() {
    const q = norm(state.query);
    let top = '';
    if (q) {
      const results = libraryTracks.filter(t => t._search.includes(q)).slice(0, 24);
      top = `<div class="grid">${results.map((t, i) =>
        songCard(t, { index: i, from: 'search', listIds: results.map(x => x.id) })).join('')
        || '<p class="muted">—</p>'}</div>`;
    } else if (state.songLayer === 'filtered') {
      top = `<div class="grid gridFit">${state.shelfIds.map(id => byId.get(id)).filter(Boolean)
        .map((t, i) => songCard(t, { index: i, from: 'shelf', listIds: state.shelfIds })).join('')}</div>
        ${dealRowHtml('dealShelf', 'refresh reference')}`;
    } else if (state.songLayer === 'liked') {
      top = liked.slice(0, state.showCount).map(t => trackRow(t, { from: 'liked', listIds: liked.map(x => x.id) })).join('') +
        (liked.length > state.showCount ? '<button class="dealBtn" data-act="showMore">Show more</button>' : '');
    } else if (state.songLayer === 'playlists') {
      const open = DATA.playlists.find(p => p.id === state.songPlaylistId);
      top = open ? songPlaylistView(open)
        : DATA.playlists.filter(p => p.name !== 'Liked Songs')
            .map(p => plRow(p, undefined, 'openSongPlaylist')).join('');
    } else {
      top = `<button class="btnGhost full" data-act="goLibrary">Open Library</button>`;
    }
    return {
      head: `<input id="songSearch" class="search" type="search" placeholder="Search your library…"
        value="${esc(state.query)}" aria-label="Search your library">`,
      main: top };
  }
  /* Song tab → Playlists → tap a playlist: its tracklist opens inside
     the journey (v3.1.1; before, the tap went to a Library view that
     the journey renderer shadowed, so nothing visibly happened).
     Same mechanic as Filtered: tap = Like (reference), tap liked =
     Kick/Later/Play buttons, tap with buttons = undo Like; deal 9. */
  function songPlaylistView(pl) {
    const q = norm(state.songPlaylistQuery);
    const allIds = [...(store.playlistAdds[pl.id] || []), ...pl.trackIds]
      .filter((id, i, a) => a.indexOf(id) === i);
    const tracksAll = allIds.map(id => byId.get(id)).filter(Boolean);
    const shown = q ? tracksAll.filter(t => t._search.includes(q)) : tracksAll;
    const dealt = state.songPlaylistDealIds.map(id => byId.get(id)).filter(Boolean);
    return `<div class="plJourneyHead">
        <button class="backBtn" data-act="closeSongPlaylist">‹ Playlists</button>
        <div class="detailHead">${artHtml('playlist',
            pl.id.replace('spotify:playlist:', ''), playlistName(pl), 'bigArt')}
          <div><h2>${esc(playlistName(pl))}</h2>
          <p class="muted">${pl.trackIds.length}</p></div></div>
      </div>
      <input id="songPlaylistSearch" class="search" type="search"
        placeholder="Search in this playlist…" value="${esc(state.songPlaylistQuery)}"
        aria-label="Search in this playlist">
      <button class="dealBtn" data-act="dealSongPlaylist">↻ Deal 9 from this playlist</button>
      ${dealt.length ? `<div class="grid">${dealt.map((t, i) =>
        songCard(t, { index: i, from: 'songPlaylist', listIds: state.songPlaylistDealIds })).join('')}</div>` : ''}
      <h3 class="sec">Tracklist${q ? ' · ' + shown.length + ' matching' : ''}</h3>
      ${shown.slice(0, state.plShowCount).map(t =>
        trackRow(t, { from: 'songPlaylist', listIds: shown.map(x => x.id) })).join('')
        || '<p class="muted">—</p>'}
      ${shown.length > state.plShowCount
        ? `<button class="dealBtn" data-act="showMorePlaylist">Show more (${shown.length - state.plShowCount} left)</button>` : ''}`;
  }
  /* Based on your picks (v3.8.0, Andrew): reference seeds + Added
     recommendations in the playlist drive the top section of
     Genre / Vibes / Region/Era / Name. */
  let genreCatalogCache = null;
  function genreCatalogNow() {
    if (!genreCatalogCache || genreCatalogCache.tracks !== DATA.tracks)
      genreCatalogCache = { tracks: DATA.tracks,
        catalog: genreCatalog(DATA.tracks, []) };
    return genreCatalogCache.catalog;
  }
  function pickTracksNow() {
    const added = addedRecommendationIds()
      .filter(id => J().finalIds.includes(id));
    const ids = [...new Set([...J().referenceIds, ...added])];
    return ids.map(id => byId.get(id)).filter(Boolean);
  }
  function basedNow() {
    return basedOnPicks(pickTracksNow(), genreCatalogNow());
  }
  function basedHead() {
    return `<h3 class="sec dimSec branchHead"><span>Based on your picks</span></h3>`;
  }
  function popularHead() {
    return `<h3 class="sec dimSec branchHead"><span>Popular in your library</span></h3>`;
  }
  /* Popular + not-in-library catalogs for Vibes / Region/Era /
     Name (v3.8.1, Andrew), cached per library like genres. */
  let tabCatalogCache = null;
  function tabCatalogsNow() {
    if (!tabCatalogCache || tabCatalogCache.tracks !== DATA.tracks ||
        tabCatalogCache.playlists !== DATA.playlists) {
      const vibes = vibeCatalog(DATA.tracks);
      const region = regionCatalog(DATA.tracks);
      tabCatalogCache = { tracks: DATA.tracks, playlists: DATA.playlists,
        vibes, region,
        name: nameCatalog(DATA.playlists.map(pl => pl.name),
          genreCatalogNow(), vibes, region) };
    }
    return tabCatalogCache;
  }
  function vibeBubble(word, opts) {
    const { near, nearTo, region, recommended } = opts || {};
    const name = vibeDisplayWord(word);
    const vibes = J().vibes || {};
    const st = vibes[name] || vibes[Object.keys(vibes)
      .find(k => vibeDisplayWord(k) === name)];
    const entry = tabCatalogsNow().vibes.byWord.get(name);
    const external = !!(entry && entry.external);
    const rec = (near || recommended) && !st;
    const longest = Math.max(...name.split(/[\s-]/).map(w => w.length), 1);
    const fs = Math.min(11.5, (66 - 14) / (longest * 0.58));
    return `<button class="genreBubble vibeBubble${near || recommended ? ' near' : ''}${external ? ' external' : ''}${st === 'yes' ? ' yes' : st === 'no' ? ' no' : ''}"
      data-hold="vibe" data-word="${esc(name)}" data-region="${esc(region || '')}"${nearTo ? ` data-near-to="${esc(nearTo)}"` : ''}${rec ? ' data-recommended="1"' : ''} aria-pressed="${st === 'yes'}"
      aria-label="${esc(name)}${external ? ', not in your library' : ''}${nearTo ? ', close to ' + esc(nearTo) : rec ? ', recommended from your picks' : ''}${st ? ', ' + (st === 'yes' ? 'definitely this' : 'definitely not this') : ''}"
      style="font-size:${fs.toFixed(1)}px"><span>${esc(name)}</span></button>`;
  }
  function vibesTabParts() {
    /* Vibes screen (v3.9.1, Andrew, preview-vibes-screen /
       external / chill): same language as Genre — Based on your
       picks, Popular in your library, then vibe groups, same-size
       neutral circles, YES violet, NO struck, recommended dashed
       violet ring, external extra words (chill, hazy, ethereal,
       liminal…) shaded not-in-library. Proximity local to the
       tapped region and keeps expanding from recommended bubbles;
       distant groups get no insertion (YES fill syncs everywhere:
       same statement, two doors). */
    const catalog = tabCatalogsNow().vibes;
    const yes = statedWords(J().vibes, 'yes').map(vibeDisplayWord);
    const arrangedRow = (names, region, recSet) => {
      const anchors = (state.vibeProximity || [])
        .filter(e => e.region === region && yes.includes(e.anchor))
        .map(e => e.anchor);
      if (!anchors.length)
        return `<div class="bubbleRow">${names
          .map(n => vibeBubble(n, { region,
            recommended: !!(recSet && recSet.has(n)) })).join('')}</div>`;
      const inRow = new Set(names);
      const moved = new Set();
      anchors.forEach(a => similarVibes(a, 6).forEach(sim => {
        if (inRow.has(sim) && sim !== a && !anchors.includes(sim))
          moved.add(sim);
      }));
      const emitted = new Set();
      const out = [];
      const emit = (name, opts) => {
        if (emitted.has(name)) return;
        emitted.add(name);
        out.push(vibeBubble(name, { ...opts, region,
          recommended: !!(recSet && recSet.has(name)) }));
        if (!anchors.includes(name)) return;
        similarVibes(name, 6).forEach(sim => {
          if (sim !== name && !emitted.has(sim))
            emit(sim, { near: true, nearTo: name });
        });
      };
      names.forEach(name => { if (!moved.has(name)) emit(name); });
      anchors.forEach(a => emit(a));
      return `<div class="bubbleRow">${out.join('')}</div>`;
    };
    const based = basedNow();
    const basedNames = based ? [...based.vibes.matching,
      ...based.vibes.recommended] : [];
    const groupsHtml = VIBE_GROUP_ROWS.map(([dim, words]) =>
      `<div class="genreGroup"><h4 class="genreGroupHead">${esc(dim.toUpperCase())}</h4>
        ${arrangedRow(words, 'group:' + dim)}</div>`).join('');
    return {
      head: '', /* v3.7.1: no panel title/header above the tabs */
      main: `${based ? `<div class="genreSec basedSec">${basedHead()}
          ${arrangedRow(basedNames, 'picks',
            new Set(based.vibes.recommended))}</div>` : ''}
        <div class="genreSec popularSec">${popularHead()}
          ${arrangedRow(catalog.popularLibrary, 'popular')}</div>
        <div class="genreSec"><h3 class="sec dimSec branchHead"><span>Vibe groups</span></h3>
          ${groupsHtml}</div>
        <p class="genreHint">tap YES · hold NO · shaded = not in your library</p>` };
  }
  function genreBubble(name, opts) {
    const { near, nearTo, region, recommended } = opts || {};
    const genres = J().genres || {};
    const st = genres[name] || genres[Object.keys(genres)
      .find(k => genreKey(k) === genreKey(name))];
    const entry = genreCatalogNow().byKey.get(genreKey(name));
    const external = !!(entry && entry.external);
    const rec = (near || recommended) && !st;
    const longest = Math.max(...name.split(/[\s-]/).map(w => w.length), 1);
    const fs = Math.min(12, (66 - 14) / (longest * 0.58));
    return `<button class="genreBubble${near || recommended ? ' near' : ''}${external ? ' external' : ''}${st === 'yes' ? ' yes' : st === 'no' ? ' no' : ''}"
      data-hold="genre" data-word="${esc(name)}" data-region="${esc(region || '')}"${nearTo ? ` data-near-to="${esc(nearTo)}"` : ''}${rec ? ' data-recommended="1"' : ''} aria-pressed="${st === 'yes'}"
      aria-label="${esc(name)}${external ? ', not in your library' : ''}${nearTo ? ', close to ' + esc(nearTo) : rec ? ', recommended from your picks' : ''}${st ? ', ' + (st === 'yes' ? 'definitely this' : 'definitely not this') : ''}"
      style="font-size:${fs.toFixed(1)}px"><span>${esc(name)}</span></button>`;
  }
  function genreTabParts() {
    /* Genre bubbles (v3.7.0, Andrew): genres from Spotify itself
       (raw strings; invented tags only pre-sync / empty-artist
       fallback). Based on your picks, Popular in your library
       (merged), then genre groups — same-size circles, one group
       per row, orphans with their closest genre. Tap = YES
       emphasizes, hold = NO excludes; below-threshold genres are
       search-only.
       v3.7.1 (Andrew): bubbles smaller (5 per phone row); search
       directly under the tabs, nothing above it but the tabs
       themselves (no Setup head on this tab, search outside the
       scrolling panel so it stays put); proximity must be
       visible on tap — similar genres move beside the YES bubble
       with a dashed ring. v3.7.4 (Andrew, confirmed preview):
       neutral circles, no branch tints, same size everywhere
       (no small proximity bubbles), proximity local to the
       tapped region and keeps expanding from recommended
       bubbles; search hidden by default, no magnifier, pull
       reveal only. */
    const q = norm(state.genreQuery);
    const yes = statedWords(J().genres, 'yes');
    const no = statedWords(J().genres, 'no');
    const catalog = genreCatalogNow();
    /* Proximity is LOCAL to the tapped region (v3.7.4, Andrew):
       tapping a genre expands its close genres beside it only in
       the section where he tapped — Based on your picks, Popular, one
       genre group, or search. Distant groups get no insertion
       (the YES fill itself still syncs everywhere: same statement,
       two doors). Tapping a recommended (near) bubble expands
       again from there, in that same region, so it keeps going.
       All circles same size, neutral, no branch tints. */
    const arrangedRow = (names, region, recSet) => {
      const anchors = (state.genreProximity || [])
        .filter(e => e.region === region && yes.includes(e.anchor))
        .map(e => e.anchor);
      if (!anchors.length)
        return `<div class="bubbleRow">${names
          .map(n => genreBubble(n, { region,
            recommended: !!(recSet && recSet.has(n)) })).join('')}</div>`;
      const inRow = new Set(names);
      /* Genres that will move beside an anchor leave their old
         spot in this row (only this row — other regions keep
         their own layout untouched). */
      const moved = new Set();
      anchors.forEach(a => similarGenres(catalog, a, 4).forEach(sim => {
        if (inRow.has(sim) && sim !== a && !anchors.includes(sim))
          moved.add(sim);
      }));
      const emitted = new Set();
      const out = [];
      const emit = (name, opts) => {
        if (emitted.has(name)) return;
        emitted.add(name);
        out.push(genreBubble(name, { ...opts, region,
          recommended: !!(recSet && recSet.has(name)) }));
        if (!anchors.includes(name)) return;
        similarGenres(catalog, name, 4).forEach(sim => {
          if (sim !== name && !emitted.has(sim))
            emit(sim, { near: true, nearTo: name });
        });
      };
      names.forEach(name => { if (!moved.has(name)) emit(name); });
      /* An anchor inserted by an earlier expansion (a recommended
         bubble he then tapped) is emitted through emit() above;
         an anchor no longer in the row at all still expands at
         the end rather than vanishing. */
      anchors.forEach(a => emit(a));
      return `<div class="bubbleRow">${out.join('')}</div>`;
    };
    let main;
    if (q) {
      const hits = catalog.all.filter(e => norm(e.name).includes(q))
        .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
        .map(e => e.name);
      main = arrangedRow(hits, 'search');
      if (!hits.length) main = '<p class="muted">—</p>';
    } else {
      const based = basedNow();
      const basedNames = based ? [...based.genres.matching,
        ...based.genres.recommended] : [];
      const visible = new Set([...basedNames, ...catalog.popularLibrary,
        ...catalog.groups.flatMap(g => g.genres)]);
      /* Stated genres always show in their group, threshold or not. */
      const extraByGroup = {};
      [...yes, ...no].forEach(name => {
        if (!visible.has(name)) {
          const label = genreGroupOf(name);
          (extraByGroup[label] = extraByGroup[label] || []).push(name);
          visible.add(name);
        }
      });
      const groupLabels = GENRE_GROUP_ORDER.filter(label =>
        catalog.groups.some(g => g.label === label) ||
        extraByGroup[label] ||
        yes.some(y => genreGroupOf(y) === label));
      const groupsHtml = groupLabels.map(label => {
        const base = (catalog.groups.find(g => g.label === label) ||
          { genres: [] }).genres;
        const names = [...base, ...(extraByGroup[label] || [])];
        if (!names.length) return '';
        return `<div class="genreGroup"><h4 class="genreGroupHead">${esc(label.toUpperCase())}</h4>
          ${arrangedRow(names, 'group:' + label)}</div>`;
      }).join('');
      main = `${based ? `<div class="genreSec basedSec">${basedHead()}
          ${arrangedRow(basedNames, 'picks',
            new Set(based.genres.recommended))}</div>` : ''}
        <div class="genreSec"><h3 class="sec dimSec branchHead"><span>Popular in your library</span></h3>
          ${arrangedRow(catalog.popularLibrary, 'popular')}</div>
        <div class="genreSec"><h3 class="sec dimSec branchHead"><span>Genre groups</span></h3>
          ${groupsHtml}</div>
        <p class="genreHint">tap YES · hold NO</p>`;
    }
    const searchOpen = state.genreSearchOpen || !!state.genreQuery;
    return {
      head: '',
      /* v3.7.4 (Andrew): no magnifier handle occupying space —
         the bar is hidden under the tabs by default when the
         Reference page opens, and pull-down at the top of the
         list is the only reveal. Scrolling collapses it again. */
      bar: `<div class="genreSearchWrap${searchOpen ? ' open' : ''}">
          <div class="genreSearchSlide"><input id="genreSearch"
            class="search tabSearch genreSearchBar" type="search"
            placeholder="Search genres…" value="${esc(state.genreQuery)}"
            aria-label="Search genres" tabindex="${searchOpen ? 0 : -1}"></div>
        </div>`,
      main };
  }
  /* Region / Year (v3.6.0; split v3.9.6, Andrew): Region =
     Country / Language, Year = decades + specific years. Search
     on top, tap YES / hold NO, multiple at once. Based on your
     picks, Popular in your library, then the groups — mainly his
     library first, not-in-library options after in a different
     shade (v3.8.1, mirroring Genre). */
  function regionYearParts(which) {
    const isYear = which === 'year';
    const q = norm(isYear ? state.yearQuery : state.regionQuery);
    const maps = { country: statementMap(J(), 'countries', 'country'),
      language: J().languages || {},
      era: statementMap(J(), 'eras', 'era'), year: J().years || {} };
    const catalog = tabCatalogsNow().region;
    const ext = (kind, w) => {
      const e = catalog.byKindWord.get(kind + ':' + w);
      return !!(e && e.external);
    };
    const chipFor = (kind, w, opts) => chip(w, maps[kind], kind,
      { ...(opts || {}), external: ext(kind, w) });
    const section = ({ title, kind, words }) => {
      const shown = words.filter(w => !q || norm(w).includes(q));
      if (!shown.length) return '';
      return `<div class="branchSec"><h3 class="sec dimSec branchHead"><span>${title}</span></h3>
        <div class="chipRow">${shown.map(w => chipFor(kind, w)).join('')}</div></div>`;
    };
    const kinds = isYear ? ['era', 'year'] : ['country', 'language'];
    const popularShown = (isYear ? catalog.popularYear
      : catalog.popularRegion).filter(e => !q || norm(e.word).includes(q));
    const popularHtml = popularShown.length
      ? `<div class="popularSec">${popularHead()}${kinds
          .map(kind => {
            const rows = popularShown.filter(e => e.kind === kind);
            return rows.length ? `<div class="chipRow">${rows
              .map(e => chipFor(kind, e.word)).join('')}</div>` : '';
          }).join('')}</div>` : '';
    const based = basedNow();
    const basedChips = based ? (isYear ? [
      ...based.year.eras.matching.map(w => chipFor('era', w)),
      ...based.year.eras.recommended.map(w => chipFor('era', w, { recommended: true })),
      ...based.year.years.matching.map(w => chipFor('year', w)),
      ...based.year.years.recommended.map(w => chipFor('year', w, { recommended: true })),
    ] : [
      ...based.region.countries.matching.map(w => chipFor('country', w)),
      ...based.region.countries.recommended.map(w => chipFor('country', w, { recommended: true })),
      ...based.region.languages.matching.map(w => chipFor('language', w)),
      ...based.region.languages.recommended.map(w => chipFor('language', w, { recommended: true })),
    ]).join('') : '';
    const basedHtml = based && basedChips && !q
      ? `<div class="basedSec">${basedHead()}<div class="chipRow">${basedChips}</div></div>` : '';
    const main = isYear
      ? catalog.yearSections.map(section).join('') +
        `<div class="branchSec"><h3 class="sec dimSec branchHead"><span>SPECIFIC YEARS</span></h3></div>` +
        catalog.yearGroups.map(section).join('')
      : catalog.regionSections.map(section).join('');
    return {
      head: '', /* v3.7.1: no panel title/header above the tabs */
      main: isYear
        ? `<input id="yearSearch" class="search tabSearch" type="search" placeholder="Search year…"
            value="${esc(state.yearQuery)}" aria-label="Search year">
          <div class="regionSecs yearSecs">${basedHtml}${popularHtml}${main || '<p class="muted">—</p>'}</div>`
        : `<input id="regionSearch" class="search tabSearch" type="search" placeholder="Search country, language…"
            value="${esc(state.regionQuery)}" aria-label="Search country, language">
          <div class="regionSecs">${basedHtml}${popularHtml}${main || '<p class="muted">—</p>'}</div>` };
  }
  function regionTabParts() { return regionYearParts('region'); }
  function yearTabParts() { return regionYearParts('year'); }
  function nameTabParts() {
    /* Based on your picks, Popular in your library (name words he
       reuses), journey/style names from his library, then
       not-in-library name ideas shaded (v3.8.1, Andrew —
       mirroring Genre). */
    const sug = nameSuggestions(J(), DATA.playlists.map(p => p.name));
    const based = basedNow();
    const catalog = tabCatalogsNow().name;
    const isExternal = n => !catalog.existingNames.has(norm(n).trim());
    const nameChip = (n, opts) => {
      const external = opts && opts.external !== undefined
        ? opts.external : isExternal(n);
      return `<button class="chip${opts && opts.rec ? ' recChip' : ''}${external ? ' external' : ''}"
        data-act="setName" data-id="${esc(n)}"
        aria-label="${esc(n)}${external ? ', not in your library' : ''}">${esc(n)}</button>`;
    };
    const shown = new Set([...(based ? based.name.names : []),
      ...sug.fromJourney, ...sug.style]);
    const externalNames = catalog.externalNames.filter(n => !shown.has(n));
    return {
      head: '', /* v3.7.1: no panel title/header above the tabs */
      main: `<input id="journeyName" class="nameInput" type="text" placeholder="Playlist name…"
          value="${esc(J().name)}" aria-label="Playlist name">
        ${based && based.name.names.length ? `<div class="basedSec">${basedHead()}
          <div class="chipRow">${based.name.names.map(n =>
            nameChip(n, { rec: true })).join('')}</div></div>` : ''}
        ${catalog.popularWords.length ? `<div class="popularSec">${popularHead()}
          <div class="chipRow">${catalog.popularWords.map(n =>
            nameChip(n, { external: false })).join('')}</div></div>` : ''}
        ${sug.fromJourney.length ? `<h3 class="sec">From your journey so far</h3>
          <div class="chipRow">${sug.fromJourney.map(n =>
            nameChip(n)).join('')}</div>` : ''}
        <h3 class="sec">Your naming style</h3>
        <div class="chipRow">${sug.style.map(n =>
          nameChip(n)).join('')}</div>
        ${externalNames.length ? `<div class="externalSec">
          <h3 class="sec dimSec branchHead"><span>More name ideas</span></h3>
          <div class="chipRow">${externalNames.map(n =>
            nameChip(n)).join('')}</div></div>` : ''}` };
  }
  function imageTabParts() {
    const art = store.fedArt.find(a => a.id === J().imageId);
    const yes = statedWords(J().vibes, 'yes').map(w => w.toLowerCase());
    const suggested = [...store.fedArt]
      .map(a => ({ a, score: (a.labels || []).filter(l => yes.includes(l.toLowerCase())).length }))
      .sort((x, y) => y.score - x.score).slice(0, 6);
    return {
      head: `<label class="btnGhost full fileLab">Feed an image
          <input id="feedImage" type="file" accept="image/*" hidden></label>
        ${art ? `<div class="chipRow">
          ${COMPASS_WORDS.slice(0, 24).map(w => `<button class="chip small${(art.labels || []).includes(w) ? ' yes' : ''}"
            data-act="artLabel" data-id="${esc(w)}" aria-pressed="${(art.labels || []).includes(w)}">${esc(w)}</button>`).join('')}
        </div>` : ''}`,
      main: `${art ? `<img class="coverImg" src="${art.dataUrl}" alt="Playlist cover art">
          <p class="muted small">Labels: ${(art.labels || []).map(esc).join(' · ') || '—'}</p>`
          : '<div class="coverEmpty">—</div>'}
        ${store.fedArt.length ? `<h3 class="sec">From art you fed before</h3>
          <div class="artGrid">${suggested.map(({ a }) => `<button class="artPick${a.id === J().imageId ? ' on' : ''}"
            data-act="pickArt" data-id="${a.id}" aria-pressed="${a.id === J().imageId}">
            <img src="${a.dataUrl}" alt=""><span>${(a.labels || []).map(esc).join(' · ') || 'unlabeled'}</span>
          </button>`).join('')}</div>`
          : '<p class="muted small">—</p>'}` };
  }
  function endView() {
    /* Clean journey end (v3.4.4): PLAYLIST only. What was
       harvested during the journey is here; nothing auto-adds.
       Hold-and-drag reorder, remove per row, Listen / Save /
       Export / Copy links, End journey. Portal tap returns to
       the panel he left. */
    const finalTracks = J().finalIds.map(id => byId.get(id)).filter(Boolean);
    const playlistRows = finalTracks.map(t =>
      `<div data-reorder-item="${t.id}"><div class="mrow sel plRow">
        ${artHtml('track', t.id, t.title, 'rowArt')}
        <span class="trowMain"><span class="trowTitle">${esc(t.title)}</span>
          <span class="trowSub">${esc(t.artist)}</span></span>
        <button class="micon" data-act="playSelected"
          ${playerAttrs(t, { from: 'final', mode: 'final', listIds: J().finalIds })}
          aria-label="Play ${esc(t.title)}">▶</button>
        <button class="micon" data-act="finalRemove" data-id="${t.id}"
          aria-label="Remove ${esc(t.title)} from playlist">✕</button>
      </div></div>`).join('');
    return `<div id="finalWrap">
      <section class="playlistBox">
        <div class="mhead finalHead"><h3>Playlist · ${finalTracks.length}</h3>
          <span class="pill">♪</span></div>
        <div id="finalRows" data-reorder-list="final">${playlistRows || '<p class="muted">—</p>'}</div>
        <div class="plActions">
          <button class="btnPrimary" data-act="listenFinal" ${finalTracks.length ? '' : 'disabled'}>▶ Listen</button>
          <button class="btnGhost" data-act="saveInApp" ${finalTracks.length ? '' : 'disabled'}>Save</button>
          <button class="btnGhost" data-act="openExport" ${finalTracks.length ? '' : 'disabled'}>Export</button>
          <button class="btnGhost" data-act="copyLinks" ${finalTracks.length ? '' : 'disabled'}>Copy links</button>
        </div>
      </section>
      <div class="finalEndRow">${addedButtonHtml('recommendations')}
        <button class="btnDanger endJourneyFinal" data-act="endJourney">End journey</button>
      </div>
    </div>`;
  }

  /* ---- render ---- */
  function viewHtml() {
    if (state.journeyOpen) return state.view.kind === 'end' ? endView() : journeyView();
    const v = state.view;
    switch (v.kind) {
      case 'library': return libraryView();
      case 'navigation': return navigationView();
      case 'playlist': return playlistView(DATA.playlists.find(p => p.id === v.id));
      case 'liked': return trackListView('Liked songs', liked.length + ' songs', liked);
      case 'later': return laterView();
      case 'dimension': return dimensionView(v.id);
      case 'artist': {
        const list = libraryTracks.filter(t => t.artist === v.id);
        return trackListView(v.id, list.length + ' songs in your library', list,
          `<div class="btnRow">
            <button class="btnGhost grow" data-act="journeyFromArtist" data-id="${esc(v.id)}">Start journey here</button>
            <button class="btnGhost grow" data-act="addToCollection" data-kind="artist"
              data-ref="${esc(v.id)}" data-label="${esc(v.id)}">Add to collection</button></div>`);
      }
      case 'genre': {
        const list = libraryTracks.filter(t => t._genres.includes(v.id));
        return trackListView(v.id, list.length + ' songs in your library', list,
          `<div class="btnRow">
            <button class="btnGhost grow" data-act="journeyFromGenre" data-id="${esc(v.id)}">Start journey here</button>
            <button class="btnGhost grow" data-act="addToCollection" data-kind="genre"
              data-ref="${esc(v.id)}" data-label="${esc(v.id)}">Add to collection</button></div>`);
      }
      case 'vibe': {
        const key = vibeWordKey(v.id);
        const list = [...libraryTracks]
          .sort((a, b) => vibeMatch(b, key) - vibeMatch(a, key)).slice(0, 60);
        return trackListView(v.id, 'Closest in your library', list,
          `<div class="btnRow">
            <button class="btnGhost grow" data-act="journeyFromVibe" data-id="${esc(v.id)}">Start journey here</button>
            <button class="btnGhost grow" data-act="addToCollection" data-kind="vibe"
              data-ref="${esc(v.id)}" data-label="${esc(v.id)}">Add to collection</button></div>`);
      }
      case 'collection': {
        const c = store.collections.find(x => x.id === v.id);
        return c ? collectionView(c) : dimensionView('collections');
      }
      case 'parked': return parkedView(v.id);
      case 'genreCompass': return genreCompassView();
      case 'vibeCompass': return vibeCompassView();
      default: return libraryView();
    }
  }
  function render(keepScroll) {
    /* Zero re-renders under a pulling finger (v3.2.0): defer and
       flush once after the settle lands. A render that arrives
       during the settle animation (a tap, a timer) cancels the
       animation and keeps the visual position instead of jumping
       back to the origin panel. */
    if (panelPullActive) {
      pendingRender = { keepScroll: pendingRender
        ? (pendingRender.keepScroll && keepScroll) : keepScroll };
      return;
    }
    let y = window.scrollY;
    if (panelSettleActive) {
      y = Math.max(0, Math.round(window.scrollY - panelTransform));
      cancelPanelMotion();
    }
    const app = document.getElementById('app');
    const active = document.activeElement;
    const focusId = active && active.id ? active.id : '';
    const sel = focusId && typeof active.selectionStart === 'number'
      ? active.selectionStart : null;
    const finalRowsEl = document.getElementById('finalRows');
    const finalRowsScroll = finalRowsEl ? finalRowsEl.scrollTop : 0;
    const tabScrollEl = document.querySelector('.tabScroll');
    const tabScrollTop = tabScrollEl ? tabScrollEl.scrollTop : 0;
    /* Anchor: if resting exactly on a panel, stay on that panel
       even when Setup height changes (Vibes summary grows as words
       are stated) instead of keeping a stale scrollY. */
    let anchorPanel = null;
    if (state.journeyOpen && state.view.kind !== 'end' &&
        !panelPullActive && !panelSettleActive) {
      try { anchorPanel = currentPanel(panelOffsets()); } catch (e) {}
    }
    app.innerHTML = viewHtml() + confirmSheet() + actionSheet() +
      addedModalHtml() + kickSheetHtml() + exportSheetHtml() +
      syncSheetHtml() + welcomeHtml();
    const fr = document.getElementById('finalRows');
    if (fr && finalRowsScroll) fr.scrollTop = finalRowsScroll;
    const ts = document.querySelector('.tabScroll');
    if (ts && tabScrollTop) ts.scrollTop = tabScrollTop;
    renderPlayer();
    document.querySelectorAll('.mainNav button').forEach(b => {
      const on = b.dataset.main === 'build' ? state.journeyOpen
        : b.dataset.main === state.main && !state.journeyOpen;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on);
    });
    /* Journey panels (Setup / Reference / Recommendations): the page
       itself is the scroll container. JS magnetic panels are the
       ONLY owner of panel motion (v3.1.9) — no CSS scroll-snap on
       the journey, which used to re-engage after the JS settle and
       fight it (bounce oscillation). Pulls move #journeyBody by
       transform only (v3.2.0); scrollY syncs once at settle end.
       The classes only scope layout. */
    const snapJourney = !!(state.journeyOpen && state.view.kind !== 'end');
    document.documentElement.classList.toggle('snapJourney', snapJourney);
    document.body.classList.toggle('journeyMode', snapJourney);
    /* v3.9.4 (Andrew): top bar hidden while the player is
       active; that song's Play button hides too (selectedActions). */
    document.body.classList.toggle('playerActive', !!state.player);
    document.body.classList.toggle('finalMode',
      !!(state.journeyOpen && state.view.kind === 'end'));
    /* Pull-to-refresh (v3.3.1): blocked everywhere EXCEPT the
       Navigation view, where Andrew refreshes to see the footer
       version. Journey/final/library never browser-refresh. */
    const allowPullRefresh = !state.journeyOpen &&
      state.view.kind === 'navigation';
    document.documentElement.classList.toggle('allowPullRefresh',
      allowPullRefresh);
    document.body.classList.toggle('allowPullRefresh', allowPullRefresh);
    updatePortal();
    document.body.dataset.journeyTab = snapJourney ? state.tab : '';
    document.body.dataset.songLayer = snapJourney ? state.songLayer : '';
    document.body.dataset.recLens = snapJourney ? state.recLens : '';
    hydrateArt();
    if (anchorPanel !== null && state.journeyOpen &&
        state.view.kind !== 'end') {
      const off = panelOffsets()[anchorPanel];
      if (off !== null && off !== undefined) window.scrollTo(0, off);
      else if (keepScroll) window.scrollTo(0, y);
    } else if (keepScroll) window.scrollTo(0, y);
    if (focusId) {
      const el = document.getElementById(focusId);
      if (el) { el.focus(); if (sel !== null && el.setSelectionRange) {
        try { el.setSelectionRange(sel, sel); } catch (e) {} } }
    }
  }
  function go(view, main) {
    /* Programmatic navigation wins over any panel motion. */
    cancelPanelMotion();
    state.view = view;
    if (main) state.main = main;
    state.showCount = 80;
    render(false);
    window.scrollTo(0, 0);
  }
  function scrollToPanel(index, opts) {
    if (index === 2 && !(opts && opts.preserveLens) &&
        applyRecLensForLanding()) render(true);
    const pending = pendingRender;
    cancelPanelMotion();
    if (pending) render(pending.keepScroll);
    const el = document.querySelector(
      ['.snapLayer0', '.snapLayer1', '.snapRecs'][index]);
    if (el) window.scrollTo(0, Math.max(0,
      Math.round(el.getBoundingClientRect().top + window.scrollY - 8)));
  }
  /* Reference is the resting position; Setup hidden above it. */
  function scrollToReference() { scrollToPanel(1); }
  /* Tab switches keep the panel you are on: Setup stays open if you
     are setting up, otherwise you land back on Reference. */
  function switchTabKeepingPanel(tab, dirOverride) {
    ensureAddedTabs();
    if (!J().addedTabs.includes(tab)) return;
    const fromI = TABS.findIndex(([k]) => k === state.tab);
    const toI = TABS.findIndex(([k]) => k === tab);
    state.tabAnimDir = dirOverride ||
      (toI > fromI ? 1 : toI < fromI ? -1 : 0);
    const refY = panelOffsets()[1];
    const effectiveY = window.scrollY - panelTransform;
    const setupOpen = refY !== null && effectiveY < refY - 48;
    state.tab = tab; state.songLayersOpen = false;
    if (tab === 'genre' && !state.genreQuery) state.genreSearchOpen = false;
    resetRecLensForLanding();
    ensureDeals(); render(false);
    scrollToPanel(setupOpen ? 0 : 1);
  }
  function openJourney(tab) {
    state.journeyOpen = true;
    state.view = { kind: 'journey' };
    if (tab) state.tab = tab; /* explicit entry (genre/vibe door) */
    ensureAddedTabs();
    state.songLayersOpen = false;
    if (!state.genreQuery) state.genreSearchOpen = false;
    resetRecLensForLanding();
    ensureDeals();
    render(false);
    /* Land on Reference; pull down to reveal Setup, pull up for
       Recommendations. */
    scrollToReference();
  }
  /* Portal to final / back (v3.3.15 return panel preserved). */
  function openEnd() {
    try {
      const panel = gesturePanel(panelOffsets());
      if (panel !== null && panel !== undefined)
        state.journeyReturnPanel = panel;
    } catch (e) { /* keep previous */ }
    cancelPanelMotion();
    state.view = { kind: 'end' };
    state.selected = null;
    state.addedModal = '';
    render(false);
    window.scrollTo(0, 0);
  }
  function askConfirm(title, body, label, fn) {
    state.confirm = { title, body, label, fn };
    render(true);
  }
  /* ---- Mini Spotify preview (v3.9.3, Andrew): Play opens a tiny
     bar over the refresh + bottom-bar area, NO modal/backdrop;
     the screen stays in focus and song actions stay on the cards. */
  /* Primary: Spotify Embed IFrame API. autoplay=1 on a plain embed did
     not autoplay Next/Prev on Andrew's phone, so Play/Next/Prev now
     loadEntity(uri) + play() on one controller (explicit taps = user
     interaction; Spotify docs note play() without interaction may be
     blocked, e.g. Safari). The API script loads lazily on first Play
     (no request storm, 429 lesson); if it fails/times out, fall back
     to the plain autoplay embed. Closing the modal stops the song:
     pause + destroy the controller / blank the fallback iframe. */
  let playerFrame = null, playerFrameTimer = null;
  let spotifyApiState = 'idle'; /* idle | loading | ready | failed */
  let spotifyApi = null, embedController = null;
  let controllerTrackId = '', controllerStartedFor = '';
  let apiLoadTimer = null, playRetryTimer = null;
  function controllerPlay() {
    if (!embedController) return;
    try { embedController.play(); } catch (e) { /* embed gates it */ }
  }
  function schedulePlayRetry(trackId) {
    clearTimeout(playRetryTimer);
    /* One retry while the tap's user-activation window is still open,
       only if playback never started for this track. */
    playRetryTimer = setTimeout(() => {
      const p = state.player;
      if (p && p.id === trackId && p.autoplay &&
          controllerStartedFor !== trackId) controllerPlay();
    }, 1200);
  }
  function stopPlayerEmbed() {
    clearTimeout(playerFrameTimer);
    clearTimeout(playRetryTimer);
    if (embedController) {
      try { embedController.pause(); } catch (e) {}
      try { embedController.destroy(); } catch (e) {}
      embedController = null;
    }
    controllerTrackId = ''; controllerStartedFor = '';
    if (playerFrame) {
      playerFrame.src = 'about:blank';
      playerFrame.dataset.trackId = '';
      playerFrame.dataset.autoplay = '0';
      if (playerFrame.parentNode) playerFrame.parentNode.removeChild(playerFrame);
    }
  }
  function loadSpotifyApi() {
    if (spotifyApiState === 'loading' || spotifyApiState === 'ready') return;
    spotifyApiState = 'loading';
    window.onSpotifyIframeApiReady = api => {
      spotifyApi = api; spotifyApiState = 'ready';
      clearTimeout(apiLoadTimer);
      if (state.player && state.player.embedState === 'loading') render(true);
    };
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    script.addEventListener('error', () => {
      if (spotifyApiState === 'loading') {
        spotifyApiState = 'failed'; clearTimeout(apiLoadTimer);
        if (state.player) render(true);
      }
    });
    document.head.appendChild(script);
    clearTimeout(apiLoadTimer);
    apiLoadTimer = setTimeout(() => {
      if (spotifyApiState === 'loading') {
        spotifyApiState = 'failed';
        if (state.player && state.player.embedState === 'loading') render(true);
      }
    }, 7000);
  }
  function ensurePlayerFrame() {
    if (playerFrame) return playerFrame;
    playerFrame = document.createElement('iframe');
    playerFrame.className = 'playerFrame';
    playerFrame.title = 'Spotify player';
    playerFrame.setAttribute('allow',
      'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
    playerFrame.addEventListener('load', () => {
      clearTimeout(playerFrameTimer);
      const p = state.player;
      if (p && p.embedState === 'loading') { p.embedState = 'ready'; }
    });
    playerFrame.addEventListener('error', () => {
      clearTimeout(playerFrameTimer);
      const p = state.player;
      if (p) { p.embedState = 'error'; render(true); }
    });
    return playerFrame;
  }
  function mountPlainEmbed(slot, p, force) {
    const frame = ensurePlayerFrame();
    if (frame.parentNode !== slot) slot.appendChild(frame);
    if (embedNeedsSrcChange(frame.dataset.trackId || '',
        frame.dataset.autoplay === '1', p.id, p.autoplay, force)) {
      frame.dataset.trackId = p.id;
      frame.dataset.autoplay = p.autoplay ? '1' : '0';
      frame.src = spotifyEmbedUrl(p.id, p.autoplay);
      p.embedState = 'loading';
      clearTimeout(playerFrameTimer);
      /* A 429 page inside a cross-origin iframe still fires load and
         cannot be inspected; a load that never completes, or a known
         Spotify cooldown, is what we can honestly detect. */
      playerFrameTimer = setTimeout(() => {
        if (state.player === p && p.embedState === 'loading') {
          p.embedState = 'error'; render(true);
        }
      }, 9000);
    }
  }
  function createEmbedController(slot, p) {
    const placeholder = document.createElement('div');
    placeholder.className = 'playerFrame playerLoading';
    placeholder.textContent = '…';
    slot.innerHTML = '';
    slot.appendChild(placeholder);
    controllerTrackId = p.id;
    controllerStartedFor = '';
    p.embedState = 'loading';
    clearTimeout(playerFrameTimer);
    playerFrameTimer = setTimeout(() => {
      if (state.player && state.player.embedState === 'loading' &&
          controllerStartedFor !== state.player.id) {
        stopPlayerEmbed();
        state.player.embedState = 'error'; render(true);
      }
    }, 9000);
    spotifyApi.createController(placeholder,
      { uri: spotifyTrackUri(p.id), width: '100%', height: 80 },
      controller => {
        embedController = controller;
        const frame = slot.querySelector('iframe');
        if (frame) {
          frame.classList.add('playerFrame');
          frame.addEventListener('error', () => {
            const cur = state.player;
            if (cur) { stopPlayerEmbed(); cur.embedState = 'error'; render(true); }
          });
        }
        controller.addListener('ready', () => {
          const cur = state.player;
          if (cur && cur.autoplay && controllerStartedFor !== cur.id)
            controllerPlay();
        });
        controller.addListener('playback_started', e => {
          const uri = e && e.data && e.data.playingURI;
          controllerStartedFor = uri ? uri.split(':').pop()
            : (state.player ? state.player.id : '');
          clearTimeout(playerFrameTimer);
          if (state.player) state.player.embedState = 'ready';
        });
        controller.addListener('playback_update', e => {
          if (e && e.data && !e.data.isPaused) {
            controllerStartedFor = state.player ? state.player.id : '';
            clearTimeout(playerFrameTimer);
            if (state.player) state.player.embedState = 'ready';
          }
        });
        const cur = state.player;
        if (!cur) { stopPlayerEmbed(); return; }
        if (controllerTrackId !== cur.id) {
          controllerTrackId = cur.id;
          if (controller.loadEntity) controller.loadEntity(spotifyTrackUri(cur.id));
          else controller.loadUri(spotifyTrackUri(cur.id));
        }
        if (cur.autoplay) { controllerPlay(); schedulePlayRetry(cur.id); }
      });
  }
  function mountPlayerFrame() {
    const slot = document.querySelector('[data-player-slot]');
    const p = state.player;
    if (!slot || !p) return;
    const force = !!p.embedForce; p.embedForce = false;
    if (embedController) {
      if (controllerTrackId !== p.id) {
        controllerTrackId = p.id;
        controllerStartedFor = '';
        if (embedController.loadEntity)
          embedController.loadEntity(spotifyTrackUri(p.id));
        else embedController.loadUri(spotifyTrackUri(p.id));
        p.embedState = 'loading';
        clearTimeout(playerFrameTimer);
        playerFrameTimer = setTimeout(() => {
          if (state.player === p && p.embedState === 'loading' &&
              controllerStartedFor !== p.id) {
            stopPlayerEmbed(); p.embedState = 'error'; render(true);
          }
        }, 9000);
        if (p.autoplay) { controllerPlay(); schedulePlayRetry(p.id); }
      } else if (force && p.autoplay) {
        controllerPlay(); schedulePlayRetry(p.id);
      }
      return;
    }
    if (spotifyApiState === 'ready' && spotifyApi) {
      createEmbedController(slot, p);
      return;
    }
    if (spotifyApiState === 'failed') {
      mountPlainEmbed(slot, p, force);
      return;
    }
    if (!slot.querySelector('.playerLoading'))
      slot.innerHTML = '<div class="playerFrame playerLoading">…</div>';
    loadSpotifyApi();
  }
  function openPlayer(id, context, mode, listIds) {
    const list = (listIds && listIds.length ? listIds : [id]).filter(x => byId.has(x));
    state.player = { id, context: context || 'library', mode: mode || 'reference',
      listIds: list.length ? list : [id], panel: '', status: '', autoplay: true,
      embedState: spotifyCoolingDown() ? 'cooldown' : 'loading',
      embedForce: true, lastNavAt: 0,
      scrollY: window.scrollY || 0 };
    state.playerQuery = '';
    render(true);
  }
  function closePlayer() {
    stopPlayerEmbed(); /* closing the mini preview stops the song */
    state.player = null; state.playerQuery = '';
    render(true); /* screen never left focus: no scroll restore */
  }
  function playerStatus(t) {
    const p = state.player;
    if (p && p.status) return p.status;
    const bits = [];
    if (J().referenceIds.includes(t.id)) bits.push('Reference');
    if (J().finalIds.includes(t.id)) bits.push('Playlist');
    if (isLater(t.id)) bits.push('Later');
    return bits.join(' · ');
  }
  /* Persistent mini preview outside #app (v3.9.3): re-renders never
     recreate or move the embed, so it loads once per explicit Play
     and only changes track on Prev/Next/retry. No backdrop, no
     sheet, no Like/Kick/Later duplicate actions — Andrew interacts
     with the songs on the screen behind/above it. Closing destroys
     the embed (song stops). */
  let playerRoot = null;
  function ensurePlayerRoot() {
    if (playerRoot) return playerRoot;
    playerRoot = document.createElement('div');
    playerRoot.className = 'miniPlayer';
    playerRoot.hidden = true;
    playerRoot.setAttribute('role', 'region');
    playerRoot.setAttribute('aria-label', 'Spotify preview');
    playerRoot.innerHTML = `
        <button class="miniBtn" data-act="playerPrev"
          aria-label="Previous preview">‹</button>
        <div class="miniEmbed" data-player-framewrap></div>
        <button class="miniBtn" data-act="playerNext"
          aria-label="Next preview">›</button>
        <button class="miniBtn miniClose" data-act="closePlayer"
          aria-label="Close preview">✕</button>`;
    document.body.appendChild(playerRoot);
    return playerRoot;
  }
  function renderPlayer() {
    const root = ensurePlayerRoot();
    const p = state.player;
    if (!p) { root.hidden = true; return; }
    const t = byId.get(p.id);
    if (!t) { root.hidden = true; return; }
    root.hidden = false;
    root.setAttribute('aria-label',
      'Spotify preview: ' + t.title + ' by ' + t.artist);
    const idx = p.listIds.indexOf(p.id);
    const prev = root.querySelector('[data-act="playerPrev"]');
    const next = root.querySelector('[data-act="playerNext"]');
    if (prev) prev.disabled = !(idx > 0);
    if (next) next.disabled =
      !(idx >= 0 && idx < p.listIds.length - 1);
    const wrap = root.querySelector('[data-player-framewrap]');
    const fallback = p.embedState === 'cooldown' || p.embedState === 'error';
    if (fallback && (embedController ||
        (playerFrame && playerFrame.dataset.trackId))) stopPlayerEmbed();
    const mode = fallback ? 'fallback:' + t.id : 'embed';
    if (wrap.dataset.mode !== mode) {
      wrap.dataset.mode = mode;
      wrap.innerHTML = fallback
        ? `<div class="playerFallback miniFallback" role="status">
              <span><b>Spotify · 429</b> ${esc(t.title)}</span>
              <a class="btnGhost playerFallbackBtn"
                href="https://open.spotify.com/track/${t.id}"
                target="_blank" rel="noopener">Open ↗</a>
              <button class="btnGhost"
                data-act="playerRetryEmbed">Retry</button>
            </div>`
        : '<div data-player-slot></div>';
    }
    mountPlayerFrame();
  }
  const activeSong = () => state.selected;
  /* Like = reference (journey/library) or in-final (journey end). */
  const isLikedId = (id, mode) => mode === 'final'
    ? J().finalIds.includes(id) : J().referenceIds.includes(id);
  function setLiked(id, mode, on) {
    if (mode === 'final') {
      J().finalIds = on ? addIdOnce(J().finalIds, id)
        : J().finalIds.filter(x => x !== id);
      if (on) { rememberAddedRecommendation(id); state.lastPickId = id; }
      else {
        /* Untapping a recommendation leaves the Added modal's
           Recommendations tab too (v3.9.3), like unseeding. */
        J().addedRecIds = (J().addedRecIds || []).filter(x => x !== id);
        if (state.lastPickId === id) state.lastPickId = '';
      }
      return on ? 'Playlist ✓' : 'Playlist —';
    }
    J().referenceIds = on ? addIdOnce(J().referenceIds, id)
      : J().referenceIds.filter(x => x !== id);
    if (on) {
      delete J().kicked[id];
      state.lastPickId = id;
    }
    statementsChanged('song', true);
    return on ? 'Reference ✓' : 'Reference —';
  }
  /* Hold kick / Kick button (v3.9.0): kicking undoes the like
     immediately and deals a replacement; the sheet then decides
     Never vs routing. Undo restores the exact pre-kick snapshot
     (like, playlist, Added, shelf/rec deals, never, later). */
  function openKick(id, from) {
    const t = byId.get(id);
    if (!t || state.kickSheet) return;
    const wasLiked = J().referenceIds.includes(id) ||
      J().finalIds.includes(id);
    const undo = JSON.parse(JSON.stringify({
      referenceIds: J().referenceIds, finalIds: J().finalIds,
      addedRecIds: J().addedRecIds || [], kicked: J().kicked,
      seenShelf: J().seenShelf, seenRec: J().seenRec,
      shelfIds: state.shelfIds, recIds: state.recIds,
      recByLens: state.recByLens, lastPickId: state.lastPickId,
      neverIds: store.neverIds, listenLater: store.listenLater,
    }));
    const sug = kickSuggestions(t);
    state.kickSheet = { id, from: from || '', wasLiked, sug,
      genres: sug.matching.slice(0, 2), vibes: sug.vibes.slice(0, 2),
      query: '', undo };
    state.selected = null;
    if (state.player) { stopPlayerEmbed(); state.player = null; }
    doKick(id, from, 'kicked', true);
    save(); render(true);
  }
  function undoKick() {
    const k = state.kickSheet;
    if (!k) return;
    const u = k.undo;
    J().referenceIds = u.referenceIds; J().finalIds = u.finalIds;
    J().addedRecIds = u.addedRecIds; J().kicked = u.kicked;
    J().seenShelf = u.seenShelf; J().seenRec = u.seenRec;
    state.shelfIds = u.shelfIds; state.recIds = u.recIds;
    state.recByLens = u.recByLens; state.lastPickId = u.lastPickId;
    store.neverIds = u.neverIds; store.listenLater = u.listenLater;
    state.kickSheet = null;
    syncLensAvailability();
    save(); render(true); notice('Kick undone');
  }
  function doKick(id, from, why, keepPlayer) {
    if (why) J().kicked[id] = why;
    const wasReference = J().referenceIds.includes(id);
    J().referenceIds = J().referenceIds.filter(x => x !== id);
    syncLensAvailability();
    J().finalIds = J().finalIds.filter(x => x !== id);
    J().addedRecIds = (J().addedRecIds || []).filter(x => x !== id);
    if (from === 'shelf' || state.shelfIds.includes(id)) {
      const ctx = journeyContext(J(), null, byId, store.fedArt);
      const [next] = dealRanked(recommendPool(libraryTracks, ctx, 'library', J()),
        J().seenShelf, 1);
      state.shelfIds = state.shelfIds.map(x => x === id ? (next ? next.id : x) : x)
        .filter((x, i, a) => a.indexOf(x) === i);
      if (next) J().seenShelf.push(next.id);
    }
    Object.keys(state.recByLens).forEach(lens => {
      if (!state.recByLens[lens].includes(id)) return;
      const ctx = ctxForLens(lens);
      const [next] = dealRanked(recommendPool(tracks, ctx, 'new', J(), state.shelfIds),
        J().seenRec, 1);
      state.recByLens[lens] = state.recByLens[lens]
        .map(x => x === id ? (next ? next.id : x) : x)
        .filter((x, i, a) => a.indexOf(x) === i);
      if (next) J().seenRec.push(next.id);
    });
    state.recIds = state.recByLens[state.recLens] || state.recIds;
    /* Kicking a seed changes the statements: redeal live. */
    if (wasReference) liveRedealRecs('song');
    if (state.lastPickId === id) state.lastPickId = '';
    save();
    if (!keepPlayer) render(true);
  }

  /* ---- actions ---- */

  /* ---- Magnetic panels: Setup / Reference / Recommendations ----
     (v3.1.6 magnetic; v3.1.9 pull-to-reveal Setup; v3.2.0
     transform pull, Andrew: hold-and-pull fought his finger, the
     page kept repositioning under it, only short swipes worked.)
     Root causes of the fight: every touchmove wrote scrollY at
     0.42-0.5x finger speed (content lagging the finger), native
     scroll could take over before the 12px activation threshold
     and then be yanked back by scrollTo, Android's toolbar
     resizing dvh changed panel heights mid-pull, and art/notice/
     render work could land under the finger.
     Now: a pull moves #journeyBody by CSS transform ONLY, glued
     to the finger (Reference->Setup 0.72x, others 0.92x), with
     ZERO scrollY writes and ZERO re-renders/art/notice updates
     while the finger is down (deferred work flushes after the
     settle). Hold still mid-pull: it stays exactly there. Reverse
     mid-gesture: it follows back. Release decides by position +
     velocity (panelReleaseTarget), one settle animation moves
     the transform to the target panel, then scrollY syncs ONCE
     in the same frame the transform clears — no visible jump.
     Grabbing mid-settle freezes the transform where it is and
     hands it to the finger. Native scrolling is untouched for
     tall content (Liked/Playlists lists, Vibes/Genre chips),
     internal lists, horizontal tab swipe, hold chips, and
     hold-and-drag reorder. No CSS scroll-snap on the journey. */
  function snapModeOn() {
    return !!(state.journeyOpen && state.view.kind !== 'end' &&
      !state.player && !state.confirm && !state.sheet && !state.exportSheet &&
      !state.syncSheet && !state.welcome &&
      !state.addedModal && !state.kickSheet &&
      !document.body.classList.contains('dragLock'));
  }
  function panelOffsets() {
    /* Layout offsets, corrected for the live transform so geometry
       stays stable while content is translated. */
    return ['.snapLayer0', '.snapLayer1', '.snapRecs'].map(sel => {
      const el = document.querySelector(sel);
      return el ? Math.max(0, Math.round(
        el.getBoundingClientRect().top + window.scrollY -
        panelTransform - 8)) : null;
    });
  }
  function currentPanel(offsets) {
    const effectiveY = window.scrollY - panelTransform;
    let best = null, bestD = 7;
    offsets.forEach((y, i) => {
      if (y === null) return;
      const d = Math.abs(effectiveY - y);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }
  /* Gesture start panel (v3.2.1): exact panel, or the nearest one
     when scroll rests off-panel (art/layout shift, toolbar resize,
     fractional scroll). Panels claim touch-action:none, so a null
     panel here would freeze the page — pull cancelled AND native
     scroll blocked. Mid tall-content stays null: native scroll
     owns it and can rest there. */
  function gesturePanel(offsets) {
    const exact = currentPanel(offsets);
    if (exact !== null) return exact;
    const y = window.scrollY - panelTransform;
    let best = null, bestD = Infinity;
    offsets.forEach((o, i) => {
      if (o === null) return;
      const d = Math.abs(y - o);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best === null) return null;
    const gaps = [offsets[best] - offsets[best - 1],
      offsets[best + 1] - offsets[best]]
      .filter(g => Number.isFinite(g) && g > 0);
    const tol = Math.max(64, Math.min(220,
      (gaps.length ? Math.min(...gaps) : 220) * 0.45));
    return bestD <= tol ? best : null;
  }
  function setPanelTransform(t) {
    panelTransform = t;
    const el = document.getElementById('journeyBody');
    if (el) el.style.transform = t
      ? 'translate3d(0,' + Math.round(t * 100) / 100 + 'px,0)' : '';
  }
  function flushDeferredPanelWork() {
    if (pendingRender) {
      const p = pendingRender; pendingRender = null;
      render(p.keepScroll);
    }
    if (pendingArtPaints.length) {
      const paints = pendingArtPaints; pendingArtPaints = [];
      paints.forEach(([key, url]) => paintArt(key, url));
    }
    if (pendingNotice) {
      const msg = pendingNotice; pendingNotice = null;
      notice(msg);
    }
  }
  let panelAnim = null, panelSettle = null;
  let mag = null, touchDown = false;
  let wheelState = null, wheelTimer = null, wheelLockUntil = 0;
  /* Programmatic navigation / render wins over panel motion:
     stop everything, clear the transform, drop deferred renders
     (the caller renders current state itself). */
  function cancelPanelMotion() {
    cancelAnimationFrame(panelAnim); panelAnim = null;
    clearTimeout(wheelTimer); wheelTimer = null; wheelState = null;
    mag = null; panelSettle = null;
    panelPullActive = false; panelSettleActive = false;
    pendingRender = null;
    setPanelTransform(0);
    document.body.classList.remove('panelPulling');
    if (pendingArtPaints.length || pendingNotice)
      flushDeferredPanelWork();
  }
  /* One settle at a time: animate the transform to the target
     panel, then sync scrollY once as the transform clears. */
  function animatePanelTransform(opts) {
    const { fromPanel, targetPanel, originScroll, fromT, done } = opts;
    const offsets = panelOffsets();
    if (offsets[targetPanel] === null ||
        offsets[targetPanel] === undefined) {
      cancelPanelMotion(); if (done) done(); return;
    }
    const targetT = originScroll - offsets[targetPanel];
    const dur = opts.dur || Math.min(300, Math.max(180,
      Math.abs(targetT - fromT) * 0.45));
    cancelAnimationFrame(panelAnim);
    panelSettle = { fromPanel, targetPanel, originScroll, targetT,
      until: performance.now() + dur + 80 };
    panelSettleActive = true;
    document.body.classList.add('panelPulling');
    const t0 = performance.now();
    const finish = () => {
      const targetOffset = panelOffsets()[targetPanel];
      if (targetOffset !== null && targetOffset !== undefined)
        window.scrollTo(0, targetOffset); /* the one sync write */
      setPanelTransform(0);
      panelAnim = null; panelSettle = null; panelSettleActive = false;
      document.body.classList.remove('panelPulling');
      flushDeferredPanelWork();
      /* Landing backstop: arriving at Recommendations from another
         panel applies the current tab's lens when available
         (v3.9.2), else ALL revealed side by side. */
      if (targetPanel === 2 && fromPanel !== 2 &&
          applyRecLensForLanding()) render(true);
      if (done) done();
    };
    if (Math.abs(targetT - fromT) < 0.5) {
      setPanelTransform(targetT); finish(); return;
    }
    const step = now => {
      const k = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - k, 3); /* fast out, magnetic catch */
      setPanelTransform(fromT + (targetT - fromT) * ease);
      if (k < 1) { panelAnim = requestAnimationFrame(step); return; }
      finish();
    };
    panelAnim = requestAnimationFrame(step);
  }
  function animatePanelTo(index, done) {
    const offsets = panelOffsets();
    if (offsets[index] === null || offsets[index] === undefined) return;
    let fromPanel = currentPanel(offsets);
    if (fromPanel === null) {
      const effectiveY = window.scrollY - panelTransform;
      fromPanel = offsets.reduce((best, y, i) =>
        y !== null && Math.abs(effectiveY - y) <
          Math.abs(effectiveY - offsets[best]) ? i : best, 1);
    }
    mag = null; panelPullActive = false;
    animatePanelTransform({ fromPanel, targetPanel: index,
      originScroll: window.scrollY, fromT: panelTransform, done });
  }
  function pullBounds(m) {
    const maxT = m.panel > 0
      ? m.originScroll - m.offsets[m.panel - 1] : 72;
    let minT = m.panel < 2
      ? m.originScroll - m.offsets[m.panel + 1] : -72;
    /* Reversing into tall-content territory rubber-bands instead
       of committing through it; native scroll owns that direction
       on the next gesture. */
    if (m.nextTall) minT = Math.max(minT, Math.min(m.baseT, -96));
    return [minT, maxT];
  }
  function pullResistance(m, delta) {
    const sign = m.T !== 0 ? Math.sign(m.T) : Math.sign(delta);
    const to = sign > 0 ? m.panel - 1 : m.panel + 1;
    if (to < 0 || to > 2 || (to > m.panel && m.nextTall)) return 0.28;
    return panelResistance(m.panel, to);
  }
  function applyPullDelta(m, delta) {
    if (!delta) return;
    const [minT, maxT] = pullBounds(m);
    m.T = Math.max(minT, Math.min(maxT,
      m.T + delta * pullResistance(m, delta)));
    setPanelTransform(m.T);
  }
  function pullVelocity(m, now) {
    const recent = m.samples.filter(s => s.t >= now - 120);
    if (recent.length < 2) return 0;
    const first = recent[0], last = recent[recent.length - 1];
    return last.t > first.t ? (last.y - first.y) / (last.t - first.t) : 0;
  }
  /* Reference interior (v3.3.2): every tab's Reference panel is
     fixed-height; tall content (Vibes/Genre chips, Liked/Playlists
     lists) scrolls INSIDE .tabScroll, custom-driven because the
     panel claims touch-action:none (chips used to let the browser
     steal horizontal drags — tab swipe died on every tab but Song).
     Interior scrolls first; overscroll at its top/bottom feeds the
     magnetic panel pull (Setup / Recommendations). */
  let interiorMomentum = null;
  function interiorCanScroll(el, dy) {
    if (!el) return false;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 1) return false;
    return dy < 0 ? el.scrollTop < max - 1 : el.scrollTop > 1;
  }
  function stopInteriorMomentum() {
    cancelAnimationFrame(interiorMomentum); interiorMomentum = null;
  }
  function startInteriorMomentum(el, fingerVel) {
    stopInteriorMomentum();
    let v = -fingerVel * 16; /* px per frame, scroll direction */
    if (Math.abs(v) < 2 || !el || !el.isConnected) return;
    const step = () => {
      const before = el.scrollTop;
      el.scrollTop = before + v;
      v *= 0.94;
      if (Math.abs(v) < 0.4 || el.scrollTop === before) {
        interiorMomentum = null; return;
      }
      interiorMomentum = requestAnimationFrame(step);
    };
    interiorMomentum = requestAnimationFrame(step);
  }
  function releaseTargetFor(m, velocityY) {
    const target = panelReleaseTarget(m.panel, m.T, velocityY,
      window.innerHeight, m.nextTall);
    if (target !== m.panel || cancelledRelease) return target;
    const [minT, maxT] = pullBounds(m);
    /* Fully revealed at the bound = committed, even when the
       panel above is shorter than the hard-pull threshold. */
    if (m.T > 40 && m.T >= maxT - 1 && m.panel > 0) return m.panel - 1;
    if (m.T < -40 && m.T <= minT + 1 && m.panel < 2 && !m.nextTall)
      return m.panel + 1;
    return target;
  }
  let cancelledRelease = false;
  function endPull(cancelled) {
    if (!mag) { schedulePanelSettle(); return; }
    const m = mag; mag = null;
    if (!m.active) {
      if (m.interruptedTarget !== null &&
          m.interruptedTarget !== undefined) {
        animatePanelTransform({ fromPanel: m.panel,
          targetPanel: m.interruptedTarget,
          originScroll: m.originScroll, fromT: m.T });
      } else schedulePanelSettle();
      return;
    }
    panelPullActive = false;
    if (m.maxTravel > 10) suppressClickUntil = Date.now() + 400;
    if (m.maxTravel > 26) suppressSwipeUntil = Date.now() + 400;
    if (m.interior) {
      document.body.classList.remove('panelPulling');
      if (!cancelled)
        startInteriorMomentum(m.scrollEl,
          pullVelocity(m, performance.now()));
      flushDeferredPanelWork();
      return;
    }
    cancelledRelease = cancelled;
    const target = cancelled ? m.panel
      : releaseTargetFor(m, pullVelocity(m, performance.now()));
    cancelledRelease = false;
    animatePanelTransform({ fromPanel: m.panel, targetPanel: target,
      originScroll: m.originScroll, fromT: m.T,
      dur: target !== m.panel ? 240 : 280 });
  }
  /* Genre search reveal/collapse without a re-render (v3.7.3;
     v3.7.4: pull-down only, no magnifier handle):
     toggling a class under the finger can never reset scroll. */
  function setGenreSearchOpen(open, focus) {
    state.genreSearchOpen = open;
    const wrap = document.querySelector('.genreSearchWrap');
    if (wrap) {
      wrap.classList.toggle('open', open);
      const input = wrap.querySelector('#genreSearch');
      if (input) {
        input.tabIndex = open ? 0 : -1;
        if (open && focus) input.focus();
        if (!open && document.activeElement === input) input.blur();
      }
    }
  }
  /* Interior edge gestures (v3.7.3): native pan-y owns interior
     touch scroll entirely (startPull bows out), so panel/search
     transitions at the list edges are detected here instead —
     pull down at the top reveals Genre search (again: Setup),
     drag up at the bottom goes to Recommendations. */
  let edgeGesture = null;
  document.addEventListener('touchstart', ev => {
    edgeGesture = null;
    if (ev.touches.length !== 1 || !snapModeOn()) return;
    const ts = ev.target.closest && ev.target.closest('.tabScroll');
    if (!ts) return;
    edgeGesture = { x: ev.touches[0].clientX, y: ev.touches[0].clientY,
      top: ts.scrollTop <= 1,
      bottom: ts.scrollTop >= ts.scrollHeight - ts.clientHeight - 1,
      fired: false };
  }, { passive: true });
  document.addEventListener('touchmove', ev => {
    if (!edgeGesture || edgeGesture.fired ||
        ev.touches.length !== 1) return;
    const dx = ev.touches[0].clientX - edgeGesture.x;
    const dy = ev.touches[0].clientY - edgeGesture.y;
    if (Math.abs(dx) > Math.abs(dy)) return;
    if (edgeGesture.top && dy > 64) {
      edgeGesture.fired = true;
      if (state.tab === 'genre' && !state.genreSearchOpen &&
          !state.genreQuery) setGenreSearchOpen(true, false);
      else animatePanelTo(0);
    } else if (edgeGesture.bottom && dy < -72) {
      edgeGesture.fired = true;
      animatePanelTo(2);
    }
  }, { passive: true });
  document.addEventListener('touchend', () => { edgeGesture = null; },
    { passive: true });
  /* Scrolling the Genre list collapses the search bar again
     (unless it holds a query or focus). */
  document.addEventListener('scroll', ev => {
    const ts = ev.target;
    if (!ts || !ts.classList || !ts.classList.contains('tabScroll'))
      return;
    if (state.tab !== 'genre' || !state.genreSearchOpen ||
        state.genreQuery || ts.scrollTop < 90) return;
    const input = document.getElementById('genreSearch');
    if (input && document.activeElement === input) return;
    setGenreSearchOpen(false, false);
  }, { passive: true, capture: true });
  function startPull(x, y, target, kind) {
    mag = null;
    if (!snapModeOn()) return;
    /* Search inputs are drag surfaces too (v3.7.2): the Genre
       search bar sits between the tabs and the list, and excluding
       inputs made it a dead zone — a drag starting there scrolled
       nothing. A tap still focuses it; a drag scrolls/pulls. */
    if (!target.closest || target.closest(
        'input:not([type="search"]), select, textarea, .mainNav,' +
        ' .sheetWrap, .miniPlayer, .endList, .playerPlList, [data-no-drag]')) return;
    const targetInScroll = !!(target.isConnected &&
      target.closest('.tabScroll') &&
      !target.closest('input, select, textarea'));
    /* v3.7.3 root simplification: a touch starting inside the
       Reference list is NEVER a magnetic pull. Native pan-y
       scroll owns it outright; JS only watches the edges
       (edgeGesture above). The v3.7.2 custom/native split still
       let movePull preventDefault the first moves on Andrew's
       phone when interiorCanScroll disagreed with the browser
       (toolbar-resized heights), freezing the list. */
    if (kind === 'touch' && targetInScroll) return;
    let offsets = panelOffsets();
    /* Landing lens applies at settle-finish (v3.9.2), never on
       grab: rendering on pointerdown replaces the tapped element
       under the finger and mouse taps die. */
    /* Grabbing mid-settle: freeze the transform exactly where it
       is and hand it to the finger; a plain tap resumes the
       settle on release. */
    let panel, originScroll, baseT = 0, interruptedTarget = null;
    if (panelSettle) {
      cancelAnimationFrame(panelAnim); panelAnim = null;
      panel = panelSettle.fromPanel;
      originScroll = panelSettle.originScroll;
      interruptedTarget = panelSettle.targetPanel;
      baseT = panelTransform;
      panelSettle = null; panelSettleActive = false;
    } else {
      panel = gesturePanel(offsets);
      originScroll = window.scrollY;
    }
    stopInteriorMomentum();
    /* Resolve the interior scroller LIVE (v3.7.2): the lens-reset
       render above replaces the DOM, so target.closest('.tabScroll')
       can return a DETACHED element whose scrollHeight is 0 —
       interiorCanScroll then said no, the drag became a panel pull
       that sprang back, and the Genre list did not scroll on the
       first grab after a centered lens. A grab anywhere in the
       Reference panel (tabs, search bar, list) scrolls the list
       first; overscroll feeds the panel pull. */
    const scrollEl = panel === 1
      ? document.querySelector('.snapLayer1 .tabScroll')
      : (target.isConnected && target.closest
        ? target.closest('.tabScroll') : null);
    mag = { x0: x, y0: y, lastX: x, lastY: y,
      scrollEl, kind: kind || 'touch',
      /* Touch drags starting inside the list are native pan-y
         scroll (v3.7.2, see styles.css): the browser owns them
         with real momentum, so no JS state can freeze the list.
         Custom interior driving remains for mouse/pen and for
         drags starting on the tabs/search bar. */
      nativeInterior: targetInScroll && kind !== 'pointer',
      interior: false,
      t0: performance.now(), offsets, panel, originScroll, baseT,
      T: baseT, interruptedTarget, active: false, cancelled: false,
      maxTravel: 0, pointerId: null, pointerTarget: null,
      nextTall: panel !== null && panel < 2 &&
        offsets[panel + 1] !== null &&
        offsets[panel + 1] - offsets[panel] > window.innerHeight * 1.2,
      samples: [{ t: performance.now(), y }] };
  }
  /* Returns true when the pull owns the gesture (caller preventDefaults). */
  function movePull(x, y) {
    if (!mag || mag.cancelled) return false;
    const dx = x - mag.x0, dy = y - mag.y0;
    mag.samples.push({ t: performance.now(), y });
    if (mag.samples.length > 24) mag.samples.shift();
    if (!mag.active) {
      /* Decide before native scroll takes over (~slop): horizontal
         intent is tab swipe / chip-row scroll, tall or no-panel
         direction is native scroll, everything else is a pull. */
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) {
        mag.cancelled = true; return false;
      }
      if (Math.abs(dy) < 6) return false;
      if (mag.scrollEl && !mag.scrollEl.isConnected)
        mag.scrollEl = document.querySelector('.snapLayer1 .tabScroll');
      if (mag.nativeInterior && mag.panel === 1 &&
          interiorCanScroll(mag.scrollEl, dy)) {
        /* Native pan-y owns this drag (v3.7.2): do not also drive
           scrollTop by hand or the list double-scrolls/jumps. At
           the list edge interiorCanScroll is false and the custom
           overscroll pull below takes the next drag to
           Setup/Recommendations. */
        mag.cancelled = true; return false;
      }
      if (mag.panel === 1 && interiorCanScroll(mag.scrollEl, dy)) {
        mag.interior = true; /* interior first, panel on overscroll */
      } else if (mag.panel === null ||
          document.body.classList.contains('dragLock')) {
        mag.cancelled = true; return false;
      }
      if (!mag.interior && mag.baseT === 0) {
        const to = mag.panel + (dy < 0 ? 1 : -1);
        if (to < 0 || to > 2 || mag.offsets[to] === null ||
            (to > mag.panel && mag.nextTall)) {
          mag.cancelled = true; return false; /* native scroll owns it */
        }
      }
      mag.active = true;
      panelPullActive = true;
      document.body.classList.add('panelPulling');
      clearTimeout(holdTimer); holdStart = null; /* not a chip hold */
      if (drag && !drag.lifted) { /* not a reorder lift either */
        clearTimeout(drag.timer); drag = null;
      }
      if (mag.pointerTarget && mag.pointerTarget.setPointerCapture) {
        try { mag.pointerTarget.setPointerCapture(mag.pointerId); }
        catch (e) { /* capture is a nicety, not the mechanism */ }
      }
      const sel = window.getSelection && window.getSelection();
      if (sel) sel.removeAllRanges(); /* mouse drag must not select text */
      if (mag.interior) mag.scrollEl.scrollTop -= dy;
      else applyPullDelta(mag, dy); /* include travel since start */
    } else if (mag.interior) {
      const delta = y - mag.lastY;
      if (mag.scrollEl && !mag.scrollEl.isConnected)
        mag.scrollEl = document.querySelector('.snapLayer1 .tabScroll');
      const el = mag.scrollEl;
      if (!el) { mag.cancelled = true; return false; }
      const before = el.scrollTop;
      el.scrollTop = before - delta;
      /* Hit the interior edge mid-gesture: leftover travel becomes
         panel pull in the same gesture (overscroll -> Setup /
         Recommendations without lifting the finger). */
      const consumed = before - el.scrollTop;
      const leftover = delta - consumed;
      if (leftover && !interiorCanScroll(el, leftover)) {
        mag.interior = false;
        applyPullDelta(mag, leftover);
      }
    } else {
      applyPullDelta(mag, y - mag.lastY);
    }
    mag.maxTravel = Math.max(mag.maxTravel, Math.abs(dy));
    mag.lastX = x; mag.lastY = y;
    return true; /* transform only; native scroll stays out */
  }
  document.addEventListener('touchstart', ev => {
    touchDown = true;
    if (mag && mag.active && ev.touches.length > 1) {
      endPull(true); return; /* second finger: spring back, no fight */
    }
    if (ev.touches.length !== 1) { mag = null; return; }
    startPull(ev.touches[0].clientX, ev.touches[0].clientY, ev.target,
      'touch');
  }, { passive: true });
  document.addEventListener('touchmove', ev => {
    if (ev.touches.length !== 1) {
      if (mag && mag.active) endPull(true);
      return;
    }
    if (movePull(ev.touches[0].clientX, ev.touches[0].clientY))
      ev.preventDefault();
  }, { passive: false });
  document.addEventListener('touchend', () => {
    touchDown = false; endPull(false);
  }, { passive: true });
  document.addEventListener('touchcancel', () => {
    touchDown = false; endPull(true);
  }, { passive: true });
  /* Mouse / pen drag (v3.2.1): Andrew on the web dragged with the
     mouse and the page did not move at all — only touch and wheel
     existed. Same pull mechanism via Pointer Events; touch pointer
     events are ignored here (the touch handlers own them). */
  document.addEventListener('pointerdown', ev => {
    if (ev.pointerType === 'touch' || ev.button !== 0) return;
    startPull(ev.clientX, ev.clientY, ev.target, 'pointer');
    if (mag) { mag.pointerId = ev.pointerId; mag.pointerTarget = ev.target; }
  });
  document.addEventListener('pointermove', ev => {
    if (!mag || mag.pointerId === null ||
        ev.pointerId !== mag.pointerId) return;
    if (!(ev.buttons & 1)) return;
    if (movePull(ev.clientX, ev.clientY)) ev.preventDefault();
  }, { passive: false });
  ['pointerup', 'pointercancel'].forEach(type =>
    document.addEventListener(type, ev => {
      if (!mag || mag.pointerId === null ||
          ev.pointerId !== mag.pointerId) return;
      endPull(type === 'pointercancel');
    }));
  /* Album art is draggable by default in desktop Chrome: a mouse
     pull starting on a cover would ghost-drag the image instead. */
  document.addEventListener('dragstart', ev => {
    if (snapModeOn()) ev.preventDefault();
  });
  /* Scroll-end guard: native momentum (a fling that started in tall
     content, layout shift) must not rest between panels. Once
     scrolling stops, settle to the nearest panel exactly once —
     unless resting mid tall-content, a legitimate reading place.
     The settle is transform-based like every panel motion. */
  let settleTimer = null;
  function schedulePanelSettle() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      if (!snapModeOn() || touchDown || panelSettleActive ||
          panelPullActive) return;
      const offsets = panelOffsets();
      if (offsets.some(y => y === null)) return;
      const y = window.scrollY - panelTransform;
      if (offsets.some(o => Math.abs(y - o) <= 2)) return;
      let seg = -1;
      for (let i = 0; i < 2; i++)
        if (y > offsets[i] && y < offsets[i + 1]) seg = i;
      if (seg < 0) return;
      const gap = offsets[seg + 1] - offsets[seg];
      const nearest = (y - offsets[seg] <= offsets[seg + 1] - y)
        ? seg : seg + 1;
      const dist = Math.abs(y - offsets[nearest]);
      if (gap > window.innerHeight * 1.25 && dist > 64)
        return; /* mid tall content: resting there is legitimate */
      animatePanelTransform({
        fromPanel: nearest === seg ? seg + 1 : seg,
        targetPanel: nearest, originScroll: window.scrollY,
        fromT: panelTransform, dur: 260 });
    }, 140);
  }
  document.addEventListener('scroll', () => {
    if (!panelSettleActive && !panelPullActive) schedulePanelSettle();
  }, { passive: true });
  /* Wheel/trackpad: same transform pull, accumulated; release
     (accumulation stops) decides by position like a finger. */
  document.addEventListener('wheel', ev => {
    if (!snapModeOn() || ev.ctrlKey || Date.now() < wheelLockUntil ||
        panelSettleActive || touchDown) return;
    if (ev.target.closest('input:not([type="search"]), select,' +
        ' textarea, .endList, .playerPlList')) return;
    /* Wheel over the tabs/search bar scrolls the list first too
       (v3.7.2 dead-zone fix, same as touch). */
    const tabScroll = (ev.target.closest &&
        ev.target.closest('.tabScroll')) ||
      (ev.target.closest && ev.target.closest('.snapLayer1')
        ? document.querySelector('.snapLayer1 .tabScroll') : null);
    if (tabScroll && interiorCanScroll(tabScroll, -ev.deltaY)) {
      stopInteriorMomentum();
      if (!ev.target.closest('.tabScroll')) {
        /* Over tabs/search: native wheel cannot reach the list. */
        ev.preventDefault();
        tabScroll.scrollTop += ev.deltaY *
          (ev.deltaMode === 1 ? 33 : 1);
      }
      return; /* native wheel scrolls the interior */
    }
    const delta = ev.deltaY * (ev.deltaMode === 1 ? 33
      : ev.deltaMode === 2 ? window.innerHeight : 1);
    if (!delta) return;
    if (!wheelState) {
      const offsets = panelOffsets();
      const panel = gesturePanel(offsets);
      if (panel === null) return;
      const to = panel + (delta > 0 ? 1 : -1);
      const nextTall = panel < 2 && offsets[panel + 1] !== null &&
        offsets[panel + 1] - offsets[panel] > window.innerHeight * 1.2;
      if (to < 0 || to > 2 || offsets[to] === null ||
          (to > panel && nextTall)) return; /* native scroll */
      wheelState = { panel, offsets, originScroll: window.scrollY,
        baseT: 0, T: 0, nextTall };
      panelPullActive = true;
      document.body.classList.add('panelPulling');
    }
    ev.preventDefault();
    applyPullDelta(wheelState, -delta);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      const m = wheelState; wheelState = null; wheelTimer = null;
      panelPullActive = false;
      wheelLockUntil = Date.now() + 420;
      cancelledRelease = false;
      const target = releaseTargetFor(m, 0);
      animatePanelTransform({ fromPanel: m.panel, targetPanel: target,
        originScroll: m.originScroll, fromT: m.T,
        dur: target !== m.panel ? 240 : 280 });
    }, 130);
  }, { passive: false });
  /* Test/inspection surface (no UI): panel geometry + pull state. */
  window.__magnetic = { panelOffsets, gesturePanel, panelSwitchDecision,
    panelSwitchThreshold, panelResistance, panelReleaseTarget,
    PANEL_NAMES, transform: () => panelTransform,
    pulling: () => panelPullActive,
    settling: () => panelSettleActive };

  const actions = {
    back: el => {
      const to = el.dataset.id;
      if (to === 'navigation') go({ kind: 'navigation' }, 'navigation');
      else if (to === 'collections') go({ kind: 'dimension', id: 'collections' }, 'library');
      else go({ kind: 'library' }, 'library');
    },
    goLibrary: () => { state.journeyOpen = false; go({ kind: 'library' }, 'library'); },
    openLiked: () => go({ kind: 'liked' }),
    openLater: () => go({ kind: 'later' }),
    openPlaylist: el => { state.libPlaylistQuery = '';
      go({ kind: 'playlist', id: el.dataset.id }); },
    openSongPlaylist: el => {
      state.songPlaylistListScrollY = window.scrollY || 0;
      state.songPlaylistId = el.dataset.id;
      state.songPlaylistQuery = '';
      state.songPlaylistDealIds = [];
      state.plShowCount = 80;
      state.selected = null;
      render(false); scrollToReference();
    },
    closeSongPlaylist: () => {
      state.songPlaylistId = null;
      state.selected = null;
      render(false);
      window.scrollTo(0, state.songPlaylistListScrollY || 0);
    },
    dealSongPlaylist: () => {
      const pl = DATA.playlists.find(p => p.id === state.songPlaylistId);
      if (!pl) return;
      const pool = [...(store.playlistAdds[pl.id] || []), ...pl.trackIds]
        .filter((id, i, a) => a.indexOf(id) === i)
        .map(id => byId.get(id)).filter(Boolean);
      const seen = state.songPlaylistDealIds;
      let dealt = dealRanked(pool, seen, 9);
      if (!dealt.length) dealt = dealRanked(pool, [], 9);
      state.songPlaylistDealIds = dealt.map(t => t.id);
      render(true);
    },
    showMorePlaylist: () => { state.plShowCount += 120; render(true); },
    openArtist: el => go({ kind: 'artist', id: el.dataset.id }),
    openGenre: el => go({ kind: 'genre', id: el.dataset.id }),
    openVibe: el => go({ kind: 'vibe', id: el.dataset.id }),
    dimension: el => go({ kind: 'dimension', id: el.dataset.id }),
    openCollection: el => go({ kind: 'collection', id: el.dataset.id }),
    openCollectionItem: el => {
      const c = store.collections.find(x => x.id === el.dataset.id);
      const it = c && c.items[Number(el.dataset.idx)];
      if (!it) return;
      if (it.kind === 'playlist') go({ kind: 'playlist', id: it.ref });
      else if (it.kind === 'artist') go({ kind: 'artist', id: it.ref });
      else if (it.kind === 'genre') go({ kind: 'genre', id: it.ref });
      else if (it.kind === 'vibe') go({ kind: 'vibe', id: it.ref });
    },
    removeCollectionItem: el => {
      const c = store.collections.find(x => x.id === el.dataset.id);
      if (c) { c.items.splice(Number(el.dataset.idx), 1); save(); render(true); }
    },
    createCollection: () => {
      const name = state.newCollection.trim();
      if (!name) { notice('Name?'); return; }
      store.collections.push({ id: 'c' + Date.now(), name, items: [] });
      state.newCollection = ''; save(); render(true);
    },
    deleteCollection: el => {
      const c = store.collections.find(x => x.id === el.dataset.id);
      if (!c) return;
      askConfirm('Delete collection?', '“' + c.name + '” and its ' + c.items.length +
        ' item links will be deleted. The songs and playlists themselves stay.',
        'Delete collection', () => {
          store.collections = store.collections.filter(x => x.id !== c.id);
          save(); render(true);
        });
    },
    addToCollection: el => {
      const item = { kind: el.dataset.kind, ref: el.dataset.ref, label: el.dataset.label };
      if (!store.collections.length) {
        notice('Collections → Create');
        go({ kind: 'dimension', id: 'collections' }, 'library');
        return;
      }
      state.sheet = { title: 'Add to collection', options: store.collections.map(c => ({
        label: c.name, run: () => {
          if (!c.items.some(x => x.kind === item.kind && x.ref === item.ref))
            c.items.push(item);
          save(); notice('Added · ' + c.name); render(true);
        } })) };
      render(true);
    },
    folderFilter: el => { state.folderFilter = el.dataset.id; render(true); },
    newFolder: () => {
      state.sheet = { title: 'New folder',
        body: '<input id="folderName" class="search" placeholder="Folder name" aria-label="Folder name">',
        options: [{ label: 'Create folder', run: () => {
          const input = document.getElementById('folderName');
          const name = input ? input.value.trim() : '';
          if (!name) { notice('Name?'); return; }
          store.folders.push({ id: 'f' + Date.now(), name });
          save(); render(true);
        } }] };
      render(true);
      const input = document.getElementById('folderName');
      if (input) input.focus();
    },
    showMore: () => { state.showCount += 120; render(true); },
    openPlayer: el => openPlayer(el.dataset.id, el.dataset.context,
      el.dataset.mode, (el.dataset.list || '').split(',').filter(Boolean)),
    closePlayer: () => closePlayer(),
    playerPrev: () => { const p = state.player; if (!p) return;
      if (Date.now() - (p.lastNavAt || 0) < 350) return; /* debounce embed reloads */
      const i = p.listIds.indexOf(p.id);
      if (i > 0) { p.lastNavAt = Date.now(); p.id = p.listIds[i - 1];
        p.panel = ''; p.status = ''; p.autoplay = true;
        p.embedState = spotifyCoolingDown() ? 'cooldown' : 'loading'; render(true); } },
    playerNext: () => { const p = state.player; if (!p) return;
      if (Date.now() - (p.lastNavAt || 0) < 350) return;
      const i = p.listIds.indexOf(p.id);
      if (i >= 0 && i < p.listIds.length - 1) {
        p.lastNavAt = Date.now(); p.id = p.listIds[i + 1];
        p.panel = ''; p.status = ''; p.autoplay = true;
        p.embedState = spotifyCoolingDown() ? 'cooldown' : 'loading'; render(true); } },
    playerRetryEmbed: () => { const p = state.player; if (!p) return;
      if (spotifyCoolingDown()) {
        p.status = 'Spotify · 429';
        render(true); return;
      }
      stopPlayerEmbed();
      p.embedState = 'loading'; p.embedForce = true; p.autoplay = true;
      render(true); },
    kickGenre: el => { const k = state.kickSheet; if (!k) return;
      k.genres = toggleInList(k.genres, el.dataset.id); render(true); },
    kickVibe: el => { const k = state.kickSheet; if (!k) return;
      k.vibes = toggleInList(k.vibes, el.dataset.id); render(true); },
    kickNever: () => { const k = state.kickSheet; if (!k) return;
      store.neverIds = addIdOnce(store.neverIds, k.id);
      J().kicked[k.id] = 'never';
      state.kickSheet = null; save(); render(true);
      notice('Kicked · never'); },
    kickRoute: () => { const k = state.kickSheet; if (!k) return;
      const toward = [...k.genres,
        ...k.vibes.map(w => w.toLowerCase())].join(' · ');
      if (!toward) return;
      const existing = store.listenLater.find(y => y.id === k.id);
      if (existing) existing.toward = toward;
      else store.listenLater.push({ id: k.id, toward });
      J().kicked[k.id] = 'different:' + toward;
      state.kickSheet = null; save(); render(true);
      notice('Floating · ' + toward); },
    kickUndo: () => undoKick(),
    closeKickSheet: (el, ev) => {
      if (el.classList.contains('sheetWrap') && ev.target !== el) return;
      undoKick();
    },
    laterListen: () => { const p = activeSong(); if (!p) return;
      toggleLater(p.id);
      p.status = isLater(p.id) ? 'Later ✓' : 'Later —';
      p.panel = ''; save();
      notice(p.status); state.selected = null;
      render(true); },
    laterPlaylist: () => { const p = activeSong(); if (p) { p.panel = 'laterPlaylist'; render(true); } },
    laterAddSaved: el => { const p = activeSong(); if (!p) return;
      const pl = store.savedPlaylists.find(x => x.id === el.dataset.id);
      if (!pl) return;
      pl.finalIds = addIdOnce(pl.finalIds, p.id);
      p.status = 'Added · ' + (pl.name || 'Untitled journey');
      p.panel = ''; save();
      notice(p.status); state.selected = null;
      render(true); },
    laterAddSpotify: el => { const p = activeSong(); if (!p) return;
      const pl = DATA.playlists.find(x => x.id === el.dataset.id);
      if (!pl) return;
      store.playlistAdds[pl.id] = addIdOnce(store.playlistAdds[pl.id] || [], p.id);
      p.status = 'Added · ' + playlistName(pl);
      p.panel = ''; save();
      notice(p.status); state.selected = null;
      render(true); },
    /* Reference tap = seed; recommendation tap = highlight +
       buttons, never like (v3.9.3). Retap with buttons = untap.
       Hold (pointerdown timer below) = kick screen. */
    selectCard: el => {
      const id = el.dataset.id, context = el.dataset.context;
      const mode = context === 'rec' ? 'final' : el.dataset.mode;
      const buttonsVisible = !!(state.selected && state.selected.id === id &&
        state.selected.context === context);
      const isRec = context === 'rec' ||
        (mode === 'final' && newIdSet.has(id));
      const act = cardTapAction(isLikedId(id, mode), buttonsVisible, isRec);
      state.cardQuery = '';
      const artEl = el.querySelector('.art');
      const fromRect = artEl ? artEl.getBoundingClientRect() : null;
      if (act === 'like') {
        setLiked(id, mode, true);
        state.selected = null;
        save(); render(true);
        flyToPortal(fromRect, byId.get(id));
      } else if (act === 'unlike') {
        setLiked(id, mode, false);
        state.selected = null;
        save(); render(true);
      } else {
        state.selected = { id, context, mode,
          listIds: (el.dataset.list || '').split(',').filter(Boolean),
          panel: '', status: '' };
        render(true);
      }
    },
    playSelected: el => {
      /* Mini preview is not a modal: keep the card highlighted
         with its buttons so Andrew keeps interacting on screen. */
      openPlayer(el.dataset.id, el.dataset.context,
        el.dataset.mode, (el.dataset.list || '').split(',').filter(Boolean)); },
    cardLike: (el) => { const p = state.selected; if (!p) return;
      const turningOn = !isLikedId(p.id, p.mode);
      const wrap = el && el.closest ? el.closest('.cardWrap,.rowWrap') : null;
      const artEl = wrap ? wrap.querySelector('.art') : null;
      const fromRect = artEl ? artEl.getBoundingClientRect() : null;
      setLiked(p.id, p.mode, turningOn);
      save(); state.selected = null; render(true);
      if (turningOn) flyToPortal(fromRect, byId.get(p.id)); },
    cardKick: () => { const p = state.selected; if (p) openKick(p.id, p.context); },
    cardLater: () => { const p = state.selected; if (!p) return;
      p.panel = p.panel.startsWith('later') ? '' : 'later'; render(true); },
    endJourney: () => {
      const doEnd = () => {
        journey = newJourney();
        Object.assign(state, { journeyOpen: true, view: { kind: 'journey' },
          tab: 'song', songLayer: 'filtered', query: '',
          genreQuery: '', genreSearchOpen: false, genreProximity: [],
          vibeProximity: [],
          regionQuery: '', yearQuery: '', shelfIds: [], recIds: [], recLens: 'journey',
          recByLens: {}, lensRevealed: true, lensScrewAnim: null,
          addedModal: '', kickSheet: null,
          lensBorn: '', knownLensKeys: [],
          songLayersOpen: false,
          lastPickId: '', selected: null, player: null,
          songPlaylistId: null, songPlaylistQuery: '',
          songPlaylistDealIds: [], showCount: 80 });
        save(); /* persists saved things; journey itself never saved */
        ensureDeals(); render(false); scrollToReference();
        notice('Journey ended');
      };
      if (!journeyHasProgress(J())) { doEnd(); return; }
      const bits = [];
      if (J().referenceIds.length) bits.push(J().referenceIds.length + ' reference song' +
        (J().referenceIds.length === 1 ? '' : 's'));
      if (J().finalIds.length) bits.push(J().finalIds.length + ' final-playlist song' +
        (J().finalIds.length === 1 ? '' : 's'));
      if (J().name) bits.push('the name “' + J().name + '”');
      const stated = Object.keys(J().vibes).length + Object.keys(J().genres).length;
      if (stated) bits.push(stated + ' stated vibe/genre word' + (stated === 1 ? '' : 's'));
      askConfirm('End this journey?',
        'Unsaved progress will be cleared: ' + (bits.join(', ') || 'this journey') +
        '. Saved playlists, listen-later and fed art stay saved.',
        'End journey', doEnd);
    },
    openAddedModal: el => {
      state.addedModal = el.dataset.tab === 'reference'
        ? 'reference' : 'recommendations';
      render(true);
    },
    addedModalTab: el => {
      state.addedModal = el.dataset.tab === 'reference'
        ? 'reference' : 'recommendations';
      render(true);
    },
    closeAddedModal: (el, ev) => {
      if (el.classList.contains('sheetWrap') && ev.target !== el) return;
      state.addedModal = ''; render(true);
    },
    seedToggle: el => {
      const id = el.dataset.id;
      const on = !J().finalIds.includes(id);
      J().finalIds = on ? addIdOnce(J().finalIds, id)
        : J().finalIds.filter(x => x !== id);
      if (on) state.lastPickId = id;
      save(); render(true);
    },
    seedRemove: el => {
      const id = el.dataset.id;
      J().referenceIds = J().referenceIds.filter(x => x !== id);
      J().finalIds = J().finalIds.filter(x => x !== id);
      if (state.lastPickId === id) state.lastPickId = '';
      statementsChanged('song', true);
      save(); render(true); notice('Removed from reference');
    },
    seedAddAll: () => {
      J().referenceIds.forEach(id => {
        J().finalIds = addIdOnce(J().finalIds, id);
      });
      save(); render(true);
    },
    seedClear: () => {
      const seeds = new Set(J().referenceIds);
      J().finalIds = J().finalIds.filter(id => !seeds.has(id));
      save(); render(true);
    },
    addedToggle: el => {
      const id = el.dataset.id;
      rememberAddedRecommendation(id);
      const on = !J().finalIds.includes(id);
      J().finalIds = on ? addIdOnce(J().finalIds, id)
        : J().finalIds.filter(x => x !== id);
      if (on) state.lastPickId = id;
      save(); render(true);
    },
    addedRemove: el => {
      const id = el.dataset.id;
      J().addedRecIds = (J().addedRecIds || []).filter(x => x !== id);
      J().finalIds = J().finalIds.filter(x => x !== id);
      if (state.lastPickId === id) state.lastPickId = '';
      save(); render(true); notice('Removed from added');
    },
    addedAddAll: () => {
      addedRecommendationIds().forEach(id => {
        J().finalIds = addIdOnce(J().finalIds, id);
      });
      save(); render(true);
    },
    addedClear: () => {
      const added = new Set(addedRecommendationIds());
      J().finalIds = J().finalIds.filter(id => !added.has(id));
      save(); render(true);
    },
    finalRemove: el => {
      J().finalIds = J().finalIds.filter(x => x !== el.dataset.id);
      if (state.lastPickId === el.dataset.id) state.lastPickId = '';
      save(); render(true);
    },
    door: el => {
      const k = el.dataset.id;
      if (k === 'build') openJourney('song');
      else if (k === 'spotifySync') openSyncSheet();
      else if (k === 'floating') go({ kind: 'later' }, 'navigation');
      else if (k === 'genreCompass') go({ kind: 'genreCompass' }, 'navigation');
      else if (k === 'vibeCompass') go({ kind: 'vibeCompass' }, 'navigation');
      else go({ kind: 'parked', id: { discoverSong: 'Discover song',
        discover: 'Discover', label: 'Label' }[k] || k }, 'navigation');
    },
    closeJourney: () => {
      state.journeyOpen = false;
      go({ kind: 'navigation' }, 'navigation');
    },
    tab: el => {
      /* Song pill contains the layers: tap while already on Song
         unfolds the full stripe; tap a layer to collapse back. */
      if (el.dataset.id === 'song' && state.tab === 'song') {
        state.songLayersOpen = !state.songLayersOpen;
        state.stripeAnim = state.songLayersOpen ? 'open' : 'close';
        render(true);
        return;
      }
      switchTabKeepingPanel(el.dataset.id);
    },
    songLayer: el => { state.songLayer = el.dataset.id; state.showCount = 80;
      state.songLayersOpen = false; state.stripeAnim = 'close';
      if (el.dataset.id !== 'playlists') state.songPlaylistId = null;
      render(true); },
    dealShelf: () => { dealShelf(); render(true); },
    dealRecs: () => { dealRecs(); render(true); },
    recLens: el => {
      if (el.dataset.id === state.recLens) toggleLensReveal();
      else switchRecLens(el.dataset.id);
      render(true);
    },
    /* Tap the tabs area gaps: reveal the tab list once again
       (or collapse back to the centered carousel). */
    lensBar: () => { toggleLensReveal(); render(true); },
    setName: el => { J().name = el.dataset.id; statementsChanged('name'); render(true); },
    pickArt: el => {
      J().imageId = el.dataset.id;
      const art = store.fedArt.find(a => a.id === el.dataset.id);
      J().imageLabels = art ? [...(art.labels || [])] : [];
      statementsChanged('image'); render(true);
    },
    artLabel: el => {
      const art = store.fedArt.find(a => a.id === J().imageId);
      if (!art) return;
      art.labels = toggleInList(art.labels || [], el.dataset.id);
      J().imageLabels = [...art.labels];
      statementsChanged('image'); render(true);
    },
    openEnd: () => { openEnd(); },
    backToJourney: () => { state.view = { kind: 'journey' };
      state.addedModal = '';
      const panel = state.journeyReturnPanel;
      /* Back to Recommendations: list/rest mode with the applied
         filter highlighted (not centered, not reset to ALL). */
      if (panel === 2) state.lensRevealed = true;
      render(false);
      scrollToPanel(panel === 0 || panel === 2 ? panel : 1,
        { preserveLens: true }); },
    listenFinal: () => {
      if (J().finalIds.length)
        openPlayer(J().finalIds[0], 'final', 'final', [...J().finalIds]);
    },
    saveInApp: () => {
      const entry = { id: 's' + Date.now(), name: J().name || 'Untitled journey',
        finalIds: [...J().finalIds], referenceIds: [...J().referenceIds],
        addedRecIds: addedRecommendationIds(),
        vibes: { ...J().vibes }, genres: { ...J().genres },
        country: J().country, era: J().era,
        countries: { ...statementMap(J(), 'countries', 'country') },
        languages: { ...(J().languages || {}) },
        eras: { ...statementMap(J(), 'eras', 'era') },
        years: { ...(J().years || {}) }, imageId: J().imageId,
        imageLabels: [...J().imageLabels],
        addedTabs: [...J().addedTabs], savedAt: Date.now() };
      store.savedPlaylists.unshift(entry);
      save(); notice('Saved');
    },
    openSaved: el => {
      const p = store.savedPlaylists.find(x => x.id === el.dataset.id);
      if (!p) return;
      Object.assign(J(), { name: p.name === 'Untitled journey' ? '' : p.name,
        finalIds: [...p.finalIds], referenceIds: [...p.referenceIds],
        addedRecIds: [...(p.addedRecIds || [])],
        vibes: { ...p.vibes }, genres: { ...p.genres }, country: p.country || '',
        era: p.era || '',
        countries: { ...statementMap(p, 'countries', 'country') },
        languages: { ...(p.languages || {}) },
        eras: { ...statementMap(p, 'eras', 'era') },
        years: { ...(p.years || {}) },
        imageId: p.imageId || '',
        imageLabels: [...(p.imageLabels || [])],
        addedTabs: [...(p.addedTabs || ['song'])] });
      ensureAddedTabs(); syncLensAvailability();
      state.shelfIds = []; state.recIds = []; state.recLens = 'journey';
      state.lensRevealed = true; state.lensScrewAnim = null;
        state.recByLens = {};
      state.addedModal = '';
      state.lastPickId = J().finalIds[J().finalIds.length - 1] || '';
      save();
      state.journeyOpen = true;
      state.view = { kind: 'end' };
      render(false); window.scrollTo(0, 0);
    },
    deleteSaved: el => {
      const p = store.savedPlaylists.find(x => x.id === el.dataset.id);
      if (!p) return;
      askConfirm('Delete saved playlist?', '“' + p.name + '” (' + p.finalIds.length +
        ' songs) will be deleted from the app. Spotify is untouched.',
        'Delete playlist', () => {
          store.savedPlaylists = store.savedPlaylists.filter(x => x.id !== p.id);
          save(); render(true);
        });
    },
    openExport: () => { openExportSheet(); },
    exportVis: el => {
      readExportInputs();
      if (state.exportSheet)
        state.exportSheet.isPublic = el.dataset.id === 'public';
      render(true);
    },
    startExport: () => { startSpotifyExport(); },
    exportCancel: (el, ev) => {
      if (state.exportSheet && state.exportSheet.busy) return;
      if (el.classList.contains('sheetWrap') && ev.target !== el) return;
      state.exportSheet = null; render(true);
    },
    openSync: () => { openSyncSheet(); },
    startSync: () => { startSpotifySync(); },
    syncCancel: (el, ev) => {
      if (state.syncSheet && state.syncSheet.busy) return;
      if (el.classList.contains('sheetWrap') && ev.target !== el) return;
      state.syncSheet = null; render(true);
    },
    disconnectSpotify: () => { disconnectSpotify(); },
    clearAccountData: () => { clearAccountData(); },
    welcomeConnect: () => { openSyncSheet(); },
    welcomeContinue: () => {
      try { localStorage.setItem(LS_WELCOME_SEEN, '1'); } catch (e) {}
      state.welcome = false; render(true);
    },
    copyLinks: () => {
      const links = J().finalIds.map(id => 'https://open.spotify.com/track/' + id).join('\n');
      const done = () => notice('Copied · ' + J().finalIds.length);
      if (navigator.clipboard && navigator.clipboard.writeText)
        navigator.clipboard.writeText(links).then(done).catch(() => notice(links));
      else notice(links);
    },
    journeyFromPlaylist: el => {
      const pl = DATA.playlists.find(p => p.id === el.dataset.id);
      if (pl && !J().name) J().name = playlistName(pl);
      save(); openJourney('song');
    },
    journeyFromArtist: el => {
      const top = libraryTracks.filter(t => t.artist === el.dataset.id).slice(0, 3);
      top.forEach(t => { if (!J().referenceIds.includes(t.id)) J().referenceIds.push(t.id); });
      statementsChanged('song'); openJourney('song');
    },
    journeyFromGenre: el => {
      J().genres = Object.assign({}, J().genres, { [el.dataset.id]: 'yes' });
      statementsChanged('genre'); openJourney('genre');
    },
    journeyFromVibe: el => {
      J().vibes = Object.assign({}, J().vibes, { [el.dataset.id]: 'yes' });
      statementsChanged('vibes'); openJourney('vibes');
    },
    confirmYes: () => {
      const fn = state.confirm && state.confirm.fn;
      state.confirm = null;
      if (fn) fn(); else render(true);
    },
    confirmCancel: (el, ev) => {
      if (el.classList.contains('sheetWrap') && ev.target !== el) return;
      state.confirm = null; render(true);
    },
    sheetPick: el => {
      const opt = state.sheet && state.sheet.options[Number(el.dataset.id)];
      state.sheet = null;
      if (opt) opt.run(); else render(true);
    },
    sheetCancel: (el, ev) => {
      if (el.classList.contains('sheetWrap') && ev.target !== el) return;
      state.sheet = null; render(true);
    },
  };

  /* ---- Hold-and-drag reorder (never arrows) ----
     Long-press lifts the item; drag moves it with a placeholder
     holding its slot and siblings shifting; drop persists; Escape /
     pointercancel / dropping far outside restores the old order.
     Scroll and journey-swipe are locked while dragging, and the
     click after a drag is swallowed. */
  function commitReorder(list, owner, keys) {
    if (list === 'playlists') {
      const ids = DATA.playlists.filter(p => p.name !== 'Liked Songs').map(p => p.id);
      const global = store.playlistOrder.length ? [...store.playlistOrder] : ids;
      ids.forEach(id => { if (!global.includes(id)) global.push(id); });
      store.playlistOrder = mergeVisibleOrder(global, keys);
    } else if (list === 'saved') {
      const byKey = new Map(store.savedPlaylists.map(x => [x.id, x]));
      store.savedPlaylists = keys.map(k => byKey.get(k)).filter(Boolean);
    } else if (list === 'collections') {
      const byKey = new Map(store.collections.map(x => [x.id, x]));
      store.collections = keys.map(k => byKey.get(k)).filter(Boolean);
    } else if (list === 'collectionItems') {
      const c = store.collections.find(x => x.id === owner);
      if (c) c.items = keys.map(k => c.items[Number(k)]).filter(Boolean);
    } else if (list === 'folders') {
      const byKey = new Map(store.folders.map(x => [x.id, x]));
      store.folders = keys.map(k => byKey.get(k)).filter(Boolean);
    } else if (list === 'final') {
      J().finalIds = mergeVisibleOrder(J().finalIds, keys);
    } else return;
    save();
  }
  let drag = null, suppressClickUntil = 0;
  function dragItems(container) {
    return [...container.querySelectorAll(':scope > [data-reorder-item]')];
  }
  function endDrag(commit) {
    if (!drag) return;
    const d = drag; drag = null;
    clearTimeout(d.timer);
    cancelAnimationFrame(d.raf);
    document.body.classList.remove('dragLock');
    if (!d.lifted) return;
    suppressClickUntil = Date.now() + 400;
    const keys = d.siblings.map(el => el.dataset.reorderItem);
    keys.splice(d.insertAt, 0, d.key);
    d.placeholder.remove();
    d.el.classList.remove('dragging');
    d.el.removeAttribute('style');
    d.siblings.forEach(el => { el.classList.remove('dragShift'); el.style.transform = ''; });
    if (commit && keys.join('|') !== d.originalKeys.join('|')) {
      commitReorder(d.list, d.owner, keys);
      notice('Order ✓');
    }
    render(true);
  }
  function dragMove(ev) {
    if (!drag) return;
    if (!drag.lifted) {
      if (Math.hypot(ev.clientX - drag.startX, ev.clientY - drag.startY) > 10) {
        clearTimeout(drag.timer); drag = null; /* it was a scroll */
      }
      return;
    }
    ev.preventDefault();
    drag.x = ev.clientX; drag.y = ev.clientY;
    drag.el.style.top = (ev.clientY - drag.grabDY) + 'px';
    drag.el.style.left = (ev.clientX - drag.grabDX) + 'px';
    let insertAt = drag.siblings.length;
    for (let i = 0; i < drag.siblings.length; i++) {
      const r = drag.siblings[i].getBoundingClientRect();
      const before = drag.horizontal
        ? (ev.clientY < r.top + r.height / 2 ||
           (ev.clientY < r.bottom && ev.clientX < r.left + r.width / 2))
        : ev.clientY < r.top + r.height / 2;
      if (before) { insertAt = i; break; }
    }
    if (insertAt !== drag.insertAt) {
      drag.insertAt = insertAt;
      drag.container.insertBefore(drag.placeholder, drag.siblings[insertAt] || null);
    }
  }
  function autoScroll() {
    if (!drag || !drag.lifted) return;
    const edge = 72;
    if (drag.y < edge) window.scrollBy(0, -10);
    else if (drag.y > window.innerHeight - edge) window.scrollBy(0, 10);
    drag.raf = requestAnimationFrame(autoScroll);
  }
  document.addEventListener('pointerdown', ev => {
    if (drag || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    const el = ev.target.closest('[data-reorder-item]');
    if (!el || ev.target.closest('[data-no-drag], input, select, textarea')) return;
    const container = el.closest('[data-reorder-list]');
    if (!container) return;
    const items = dragItems(container);
    if (items.length < 2) return;
    drag = { el, container, list: container.dataset.reorderList,
      owner: container.dataset.reorderOwner || '', key: el.dataset.reorderItem,
      startX: ev.clientX, startY: ev.clientY, x: ev.clientX, y: ev.clientY,
      lifted: false, timer: null, raf: 0,
      originalKeys: items.map(x => x.dataset.reorderItem),
      siblings: items.filter(x => x !== el),
      insertAt: items.indexOf(el),
      horizontal: container.classList.contains('chipRow') };
    drag.timer = setTimeout(() => {
      if (!drag || drag.el !== el) return;
      const r = el.getBoundingClientRect();
      drag.lifted = true;
      drag.grabDX = drag.x - r.left; drag.grabDY = drag.y - r.top;
      drag.placeholder = document.createElement('div');
      drag.placeholder.className = 'dragPlaceholder';
      drag.placeholder.style.height = r.height + 'px';
      if (drag.horizontal) drag.placeholder.style.width = r.width + 'px';
      container.insertBefore(drag.placeholder, el);
      el.classList.add('dragging');
      el.style.width = r.width + 'px';
      el.style.left = r.left + 'px';
      el.style.top = r.top + 'px';
      drag.siblings.forEach(x => x.classList.add('dragShift'));
      document.body.classList.add('dragLock');
      if (navigator.vibrate) navigator.vibrate(10);
      drag.raf = requestAnimationFrame(autoScroll);
    }, 350);
  });
  document.addEventListener('pointermove', dragMove, { passive: false });
  document.addEventListener('pointerup', ev => {
    if (!drag) return;
    if (!drag.lifted) { clearTimeout(drag.timer); drag = null; return; }
    const r = drag.container.getBoundingClientRect();
    const outside = ev.clientX < r.left - 90 || ev.clientX > r.right + 90 ||
      ev.clientY < r.top - 140 || ev.clientY > r.bottom + 140;
    endDrag(!outside);
  });
  document.addEventListener('pointercancel', () => endDrag(false));
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && drag && drag.lifted) endDrag(false);
  });
  document.addEventListener('touchmove', ev => {
    if (drag && drag.lifted) ev.preventDefault(); /* scroll lock */
  }, { passive: false });
  document.addEventListener('contextmenu', ev => {
    if (ev.target.closest('[data-reorder-item]')) ev.preventDefault();
  });
  document.addEventListener('click', ev => {
    if (Date.now() < suppressClickUntil) {
      ev.preventDefault(); ev.stopPropagation();
    }
  }, true);

  /* Tap YES / hold NO, with no accidental tap after a hold. */
  let holdTimer = null, holdFired = false, holdStart = null;
  document.addEventListener('pointerdown', ev => {
    const el = ev.target.closest('[data-hold]');
    if (!el) return;
    holdFired = false;
    holdStart = { x: ev.clientX, y: ev.clientY };
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      holdFired = true;
      applyExclusive(el.dataset.hold, el.dataset.word, 'hold', el);
    }, HOLD_MS);
  });
  /* Moving = scrolling/pulling, not holding: never fire NO mid-scroll. */
  document.addEventListener('pointermove', ev => {
    if (holdStart && Math.hypot(ev.clientX - holdStart.x,
        ev.clientY - holdStart.y) > 12) {
      clearTimeout(holdTimer); holdStart = null;
    }
  }, { passive: true });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(type =>
    document.addEventListener(type, () => clearTimeout(holdTimer)));
  document.addEventListener('contextmenu', ev => {
    if (ev.target.closest('[data-hold]')) ev.preventDefault();
  });
  /* Hold a song card/row = kick (v3.9.0, Andrew: tap like, hold
     kick). 450ms still hold; moving = scroll/pull, never kick.
     The release click/touch-tap after a fired hold is swallowed. */
  let cardHoldTimer = null, cardHoldFired = false, cardHoldStart = null;
  document.addEventListener('pointerdown', ev => {
    const el = ev.target.closest('[data-act="selectCard"]');
    if (!el || state.kickSheet) return;
    cardHoldFired = false;
    cardHoldStart = { x: ev.clientX, y: ev.clientY };
    clearTimeout(cardHoldTimer);
    cardHoldTimer = setTimeout(() => {
      cardHoldFired = true;
      el.classList.add('kickHeld');
      if (navigator.vibrate) navigator.vibrate(15);
      openKick(el.dataset.id, el.dataset.context);
    }, HOLD_MS);
  });
  document.addEventListener('pointermove', ev => {
    if (cardHoldStart && Math.hypot(ev.clientX - cardHoldStart.x,
        ev.clientY - cardHoldStart.y) > 12) {
      clearTimeout(cardHoldTimer); cardHoldStart = null;
    }
  }, { passive: true });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(type =>
    document.addEventListener(type, () => clearTimeout(cardHoldTimer)));
  document.addEventListener('contextmenu', ev => {
    if (ev.target.closest('[data-act="selectCard"]')) ev.preventDefault();
  });
  function applyExclusive(kind, word, action, el) {
    if (kind === 'vibe') {
      /* Canonical display keys (v3.9.1), same lesson as genres:
         an old 'Dreamy' statement must not hide behind the
         'dreamy' bubble, and a recommended bubble that does not
         look YES becomes YES, never untaps. Proximity local to
         the tapped region; un-YES / NO retracts that anchor. */
      const canon = {};
      Object.entries(J().vibes || {}).forEach(([k, v]) => {
        canon[vibeDisplayWord(k)] = v;
      });
      const key = vibeDisplayWord(word);
      if (action === 'tap' && el && el.dataset &&
          el.dataset.recommended && canon[key] === 'yes' &&
          !el.classList.contains('yes')) {
        J().vibes = canon;
      } else {
        J().vibes = toggleExclusive(canon, key, action);
      }
      word = key;
      const region = (el && el.dataset && el.dataset.region) || 'popular';
      state.vibeProximity = (state.vibeProximity || [])
        .filter(e => !(e.region === region && e.anchor === word));
      if (J().vibes[word] === 'yes')
        state.vibeProximity.push({ region, anchor: word });
    }
    else if (kind === 'country') {
      J().countries = toggleExclusive(
        statementMap(J(), 'countries', 'country'), word, action);
      J().country = statedWords(J().countries, 'yes')[0] || '';
    } else if (kind === 'language') {
      J().languages = toggleExclusive(J().languages || {}, word, action);
    } else if (kind === 'era') {
      J().eras = toggleExclusive(
        statementMap(J(), 'eras', 'era'), word, action);
      J().era = statedWords(J().eras, 'yes')[0] || '';
    } else if (kind === 'year') {
      J().years = toggleExclusive(J().years || {}, word, action);
    } else {
      /* Genre keys are canonical lowercase (v3.8.0): old journeys
         could carry 'New wave' while bubbles say 'new wave', so a
         tap on the dashed recommended bubble toggled the hidden
         YES off instead of turning it on (Andrew: tapping new
         wave untaps it). A recommended bubble that does not look
         YES must become YES, never untap. */
      const canon = {};
      Object.entries(J().genres || {}).forEach(([k, v]) => {
        canon[genreKey(k)] = v;
      });
      const key = genreKey(word);
      if (action === 'tap' && el && el.dataset &&
          el.dataset.recommended && canon[key] === 'yes' &&
          !el.classList.contains('yes')) {
        J().genres = canon;
      } else {
        J().genres = toggleExclusive(canon, key, action);
      }
      word = key;
      /* Local proximity (v3.7.4): a YES expands only in the
         region tapped; un-YES / NO retracts that anchor there.
         Other regions' expansions are untouched. */
      const region = (el && el.dataset && el.dataset.region) ||
        ('group:' + genreGroupOf(word));
      state.genreProximity = (state.genreProximity || [])
        .filter(e => !(e.region === region && e.anchor === word));
      if (J().genres[word] === 'yes')
        state.genreProximity.push({ region, anchor: word });
    }
    statementsChanged(kind === 'vibe' ? 'vibes' :
      kind === 'genre' ? 'genre' :
      (kind === 'era' || kind === 'year') ? 'year' : 'region');
    render(true);
  }

  function dispatchTap(holdEl, el, ev) {
    if (cardHoldFired) { cardHoldFired = false; return; }
    if (holdEl) {
      if (holdFired) { holdFired = false; return; }
      applyExclusive(holdEl.dataset.hold, holdEl.dataset.word, 'tap', holdEl);
      return;
    }
    const keepSel = ['selectCard', 'cardLike', 'cardKick', 'cardLater',
      'playSelected', 'kickGenre', 'kickVibe', 'kickNever', 'kickRoute',
      'kickUndo', 'closeKickSheet', 'laterListen', 'laterPlaylist',
      'laterAddSaved', 'laterAddSpotify',
      'playerPrev', 'playerNext', 'closePlayer',
      'openAddedModal', 'closeAddedModal',
      'addedModalTab', 'seedToggle', 'seedRemove', 'seedAddAll',
      'seedClear', 'finalRemove', 'addedToggle', 'addedRemove',
      'addedAddAll', 'addedClear',
      'playerRetryEmbed', 'dealSongPlaylist', 'tab', 'songLayer',
      'showMorePlaylist', 'closeSongPlaylist', 'openSongPlaylist'];
    if (state.selected && !(ev.target.closest &&
        ev.target.closest('.cardWrap, .rowWrap, .sheetWrap, .miniPlayer')) &&
        !(el && keepSel.includes(el.dataset.act))) state.selected = null;
    /* v3.3.8: revealed tabs stay revealed until a switch centers
       the carousel or the tabs area is tapped again — tapping
       elsewhere (cards, refresh) does not collapse them. */
    if (el && actions[el.dataset.act]) actions[el.dataset.act](el, ev);
    else if (state.selected === null) render(true);
  }
  document.addEventListener('click', ev => {
    dispatchTap(ev.target.closest('[data-hold]'),
      ev.target.closest('[data-act]'), ev);
  });

  /* Touch tap recognition (v3.1.8): do not rely on the synthetic
     click — the browser cancels it when native scroll/momentum or
     the magnetic pull takes over, and the old global 400ms
     suppress-after-pull ate the NEXT genuine tap (reproduced:
     taps 0-250ms after a pull all dead). A short touch with
     <=26px drift dispatches on touchend from its touchstart
     target (re-render-proof); the following synthetic click is
     suppressed by a one-shot token matching that target, and any
     new pointerdown clears stale suppression — suppression only
     ever eats the click of the gesture that caused it. */
  let touchTap = null, clickToken = null;
  const tapKey = el => el ? (el.dataset.hold
    ? 'hold:' + el.dataset.hold + ':' + el.dataset.word
    : 'act:' + el.dataset.act + ':' + (el.dataset.id || '')) : '';
  document.addEventListener('pointerdown', () => {
    suppressClickUntil = 0; clickToken = null; holdFired = false;
    cardHoldFired = false;
  }, true);
  document.addEventListener('click', ev => {
    if (!clickToken) return; /* no expiry: a late synthetic click
      after a redeal must not double-toggle (new wave untap bug);
      any genuine next tap clears the token on pointerdown */
    /* Eat the synthetic click UNCONDITIONALLY (v3.9.5, Andrew:
       pressing the player buttons pressed the screen behind).
       The touchend dispatch can hide/remove what was tapped —
       closing the mini preview hides it, so the synthetic click
       retargets to whatever is behind (bottom-bar Library/
       portal/Navigation carry no data-act and have their own
       click listeners, so gating on [data-act] let it through).
       Re-render/reflow can likewise move a different chip under
       the point (stress: sleepy tap also toggled groovy). A
       genuine next tap clears the token on its pointerdown, so
       this only ever eats this gesture's own synthetic click. */
    clickToken = null;
    ev.preventDefault(); ev.stopPropagation();
    ev.stopImmediatePropagation();
  }, true);
  document.addEventListener('touchstart', ev => {
    touchTap = null;
    if (ev.touches.length !== 1) return;
    if (ev.target.closest('input, select, textarea, label, a[href], ' +
        '.mainNav, [data-reorder-item]')) return;
    const el = ev.target.closest('[data-hold],[data-act]');
    if (!el) return;
    touchTap = { el, x: ev.touches[0].clientX, y: ev.touches[0].clientY,
      t: performance.now(), dist: 0 };
  }, { passive: true });
  document.addEventListener('touchmove', ev => {
    if (!touchTap || ev.touches.length !== 1) return;
    touchTap.dist = Math.max(touchTap.dist, Math.hypot(
      ev.touches[0].clientX - touchTap.x, ev.touches[0].clientY - touchTap.y));
  }, { passive: true });
  document.addEventListener('touchend', ev => {
    if (!touchTap) return;
    const tt = touchTap; touchTap = null;
    const c = ev.changedTouches[0];
    const dist = Math.max(tt.dist, Math.hypot(c.clientX - tt.x, c.clientY - tt.y));
    if (!tapDecision(dist, performance.now() - tt.t)) return;
    if (Date.now() < suppressClickUntil) return;
    if (holdFired || cardHoldFired) return; /* hold already applied */
    clearTimeout(holdTimer); holdStart = null;
    clickToken = { key: tapKey(tt.el), until: Date.now() + 700 };
    dispatchTap(tt.el.dataset.hold ? tt.el : null,
      tt.el.dataset.hold ? null : tt.el, ev);
  }, { passive: true });
  document.addEventListener('touchcancel', () => { touchTap = null; },
    { passive: true });
  document.querySelectorAll('.mainNav button').forEach(b =>
    b.addEventListener('click', () => {
      if (b.dataset.main === 'build') {
        /* Portal: outside journey enters it; inside, one tap to
           final; in final, back to journey. */
        if (!state.journeyOpen) openJourney('song');
        else if (state.view.kind === 'end') actions.backToJourney();
        else openEnd();
        return;
      }
      state.journeyOpen = false;
      go({ kind: b.dataset.main }, b.dataset.main);
    }));

  /* Inputs: debounced, focus + scroll preserved by render(true). */
  let inputTimer = null;
  document.addEventListener('input', ev => {
    const id = ev.target.id;
    if (!['libSearch', 'songSearch', 'genreSearch', 'regionSearch', 'yearSearch', 'journeyName', 'playerPlSearch',
          'renamePl', 'newCollection', 'cardPlSearch', 'songPlaylistSearch',
          'libPlaylistSearch', 'kickSearch'].includes(id)) return;
    clearTimeout(inputTimer);
    inputTimer = setTimeout(() => {
      const v = ev.target.value;
      if (id === 'libSearch') state.libQuery = v;
      else if (id === 'songSearch') state.query = v;
      else if (id === 'genreSearch') state.genreQuery = v;
      else if (id === 'regionSearch') state.regionQuery = v;
      else if (id === 'yearSearch') state.yearQuery = v;
      else if (id === 'newCollection') { state.newCollection = v; return; }
      else if (id === 'playerPlSearch') state.playerQuery = v;
      else if (id === 'cardPlSearch') state.cardQuery = v;
      else if (id === 'songPlaylistSearch') { state.songPlaylistQuery = v; state.plShowCount = 80; }
      else if (id === 'libPlaylistSearch') { state.libPlaylistQuery = v; state.showCount = 80; }
      else if (id === 'kickSearch') { if (state.kickSheet) state.kickSheet.query = v; }
      else if (id === 'renamePl') {
        const pl = DATA.playlists.find(p => p.id === state.view.id);
        if (pl) {
          if (v.trim() && v.trim() !== pl.name) store.playlistNames[pl.id] = v.trim();
          else delete store.playlistNames[pl.id];
          save();
        }
        return;
      } else if (id === 'journeyName') {
        J().name = v; statementsChanged('name');
      }
      render(true);
    }, 220);
  });
  document.addEventListener('change', ev => {
    if (ev.target.id === 'sortSel') { store.sort = ev.target.value; save(); render(true); }
    if (ev.target.id === 'folderSel') {
      const pl = DATA.playlists.find(p => p.id === state.view.id);
      if (pl) {
        if (ev.target.value) store.playlistFolder[pl.id] = ev.target.value;
        else delete store.playlistFolder[pl.id];
        save(); notice('Folder ✓');
      }
    }
    if (ev.target.id === 'feedImage' && ev.target.files && ev.target.files[0]) {
      feedImage(ev.target.files[0]);
    }
  });
  function feedImage(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 800 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const art = { id: 'a' + Date.now(), dataUrl, labels: [], fedAt: Date.now() };
        store.fedArt.unshift(art);
        J().imageId = art.id;
        J().imageLabels = [];
        statementsChanged('image');
        render(true);
        notice('Art ✓');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* Horizontal swipe (v3.3.1 tabs; v3.3.3 lenses; v3.3.6 lens
     tabs): finger-follow drag (touch + mouse), release past
     threshold or flick switches; short drags spring back.
     Starting in Reference switches reference tabs (content slides
     in place). Starting in Recommendations swipes through the
     lens TABS only — page/grid never slides; on change it
     refocuses blur->sharp (focus pull, not a flip).
     Vertical panel pull owns vertical gestures, chip hold cancels
     on movement, taps stay taps. */
  let tabSwipe = null, tabSwipeAnim = false;
  /* Tab-like swipe (v3.3.2, Andrew: changing tabs, not pages):
     the pill bar never moves, the target pill lights up as you
     drag toward it, and only the tab content + recommendations
     slide a short distance in place. Root cause of the old stuck
     swipe: only Song/Filtered claimed touch-action:none, so on
     Vibes/Genre/Name/Image the browser stole horizontal drags
     from chips (touch-action:manipulation) and pointercancelled
     the gesture. Reference now claims gestures on every tab. */
  function setTabContentX(x, opacity, mode) {
    /* v3.3.6 (Andrew): lens swipe swipes through the TABS only —
       there is no swiping for the page itself. The grid gets no
       transform during a lens drag; it refocuses on tab change.
       v3.9.2: reference-tab rest cycle is highlight only too —
       panel content stays put until release locks a tab in. */
    if (mode === 'lens' || mode === 'tab') return;
    const sel = '.tabPanel, .snapRecs';
    document.querySelectorAll(sel).forEach(el => {
      el.style.transform = x
        ? 'translate3d(' + Math.round(x * 100) / 100 + 'px,0,0)' : '';
      if (opacity !== undefined) el.style.opacity = opacity;
    });
  }
  function animateTabContentX(fromX, toX, dur, done, mode) {
    tabSwipeAnim = true;
    const t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - k, 3);
      setTabContentX(fromX + (toX - fromX) * ease,
        String(1 - 0.35 * Math.sin(k * Math.PI) *
          Math.min(1, Math.abs(toX - fromX) / 60)), mode);
      if (k < 1) { requestAnimationFrame(step); return; }
      tabSwipeAnim = false;
      if (done) done();
    };
    requestAnimationFrame(step);
  }
  function previewSwipePill(dx, mode) {
    const list = mode === 'lens' ? currentLenses() : addedRefTabs();
    const cur = mode === 'lens' ? state.recLens : state.tab;
    /* Candidate is CONTINUOUS (lenses v3.3.12; reference tabs
       v3.9.2, Andrew): dragging past one tab/filter makes the
       NEXT the highlighted candidate, wrapping forever. Panel
       content stays put until release locks the highlight in. */
    const bar = mode === 'lens' ? document.querySelector('.lensBar') : null;
    const rest = !!(bar && bar.dataset.mode === 'revealed');
    const next = mode === 'lens'
      ? (Math.abs(dx) > 12
        ? [lensCandidateLens(cur, dx, 0, rest ? 61 : lensSlotPx(list, bar ? bar.clientWidth : lensBarWidth()), list)] : null)
      : (Math.abs(dx) > 12
        ? [refTabCandidate(cur, dx, 0, REF_TAB_SLOT_PX, list)] : null);
    if (mode !== 'lens') {
      const pillBar = document.querySelector('.pillBar');
      if (pillBar) pillBar.classList.toggle('restCycling', !!next);
    }
    document.querySelectorAll(mode === 'lens' ? '.lensPill' : '.pillTab')
      .forEach(b => {
      b.classList.toggle('swipeTarget',
        !!next && b.dataset.id === next[0]);
    });
    return next ? next[0] : cur;
  }
  /* Lens track under the finger (v3.3.12, Andrew): filters slide
     on the linear infinite track IN FRONT of the fixed Journey
     camera lens (never behind it), following the finger 1:1.
     The candidate is continuous: drag past one filter and the
     next is nearest the camera. From the revealed landing row
     the track morphs into centered geometry as the drag grows,
     so Journey settles center and filters pass across its front.
     Each label rides under its own lens, upright (only glass
     rotates/scales with proximity to center). Grid never moves. */
  function lensDragPositions(dx) {
    const bar = document.querySelector('.lensBar');
    if (!bar) return null;
    const active = bar.dataset.lens;
    const revealed = bar.dataset.mode === 'revealed';
    const morph = revealed ? Math.min(1, Math.abs(dx) / 90) : 1;
    const lenses = currentLenses();
    const offsets = lensRevealedOffsets(lenses);
    const slotPx = lensSlotPx(lenses, bar.clientWidth || lensBarWidth());
    const positions = {};
    lenses.forEach(([k], i) => {
      if (k === 'journey') {
        positions[k] = revealed ? offsets[i] * (1 - morph) : 0;
        return;
      }
      const slot = k === active ? 0 :
        lensSlotOffset(k, active, lenses, slotPx);
      const centeredPos = slot + dx;
      positions[k] = revealed
        ? (offsets[i] + dx) * (1 - morph) + centeredPos * morph
        : centeredPos;
    });
    return { positions, morph, active, revealed,
      candidate: lensCandidateLens(active, dx, 0, slotPx, lenses), slotPx };
  }
  function setLensDragX(dx, sw) {
    const bar = document.querySelector('.lensBar');
    if (!bar) return null;
    bar.classList.remove('lensSpring');
    bar.classList.add('lensDragging');
    const restStage = bar.dataset.mode === 'revealed';
    bar.classList.toggle('restCycling', restStage);
    const lenses = currentLenses();
    const slotPx = lensSlotPx(lenses, bar.clientWidth || lensBarWidth());
    const cand = lensCandidateLens(bar.dataset.lens, dx, 0,
      restStage ? 61 : slotPx, lenses);
    bar.classList.toggle('candidateFilter', cand !== 'journey');
    bar.classList.toggle('candidateAll', cand === 'journey');
    if (restStage) {
      /* Rest stage (v3.3.13, Andrew): swiping first cycles through
         the tabs changing the HIGHLIGHT only — lenses stay side by
         side, nothing moves toward the camera. Release locks the
         highlighted option in and only then centered view applies
         it. Candidate still continuous: drag past one tab and the
         next is highlighted. */
      bar.style.setProperty('--lensDrag', '0px');
      const positions = {};
      const offsets = lensRevealedOffsets(lenses);
      lenses.forEach(([k], i) => { positions[k] = offsets[i]; });
      if (sw) { sw.lensPositions = positions;
        sw.lensCandidate = cand; sw.lensRest = true; }
      return { positions, morph: 0, active: bar.dataset.lens,
        revealed: true, candidate: cand };
    }
    const info = lensDragPositions(dx);
    if (!info) return null;
    /* Layout centers + resting translate captured once at drag
       start (before --lensDrag moves anything), so each pill's
       inline translate keeps its -50% baseline and lands its
       center exactly on the desired track position. */
    if (sw && !sw.lensLayout) {
      const barR = bar.getBoundingClientRect();
      const cx = barR.left + barR.width / 2;
      sw.lensLayout = new Map();
      bar.querySelectorAll('.lensPill').forEach(b => {
        const r = b.getBoundingClientRect();
        const g = b.querySelector('.lensGlass');
        const m = new DOMMatrixReadOnly(
          getComputedStyle(b).transform);
        sw.lensLayout.set(b, {
          center: (r.left + r.width / 2) - cx,
          tx: m.e,
          glass: g ? g.offsetWidth : 40 });
      });
    }
    bar.style.setProperty('--lensDrag',
      Math.round(dx * 100) / 100 + 'px');
    /* ALL placeholder label rides the track (between Image and
       Songs) while the camera itself stays fixed center. */
    const allPos = lensSlotOffset('journey', info.active, lenses, slotPx) + dx;
    const allLabs = [...bar.querySelectorAll('.allTrackLabel')];
    const allVisible = allLabs.map(allLab =>
      Number(allLab.dataset.slot || 0) + dx);
    const allNearest = allVisible.reduce((best, pos, i) =>
      Math.abs(pos) < Math.abs(allVisible[best]) ? i : best, 0);
    allLabs.forEach((allLab, labI) => {
      const pos = allVisible[labI];
      allLab.style.transform = 'translateX(calc(-50% + ' +
        Math.round(pos * 100) / 100 + 'px))';
      allLab.classList.toggle('swipeTarget', cand === 'journey');
      /* Only the ALL copy nearest center may show; a duplicate
         entering the viewport while another ALL is visible hides. */
      allLab.style.opacity = labI === allNearest ? String(Math.round(
        Math.max(0, Math.min(1, 1.15 - Math.abs(pos) / 300)) * 100) / 100) : '0';
    });
    if (sw) sw.lensAllLabelPos = allPos;
    const pillEls = [...bar.querySelectorAll('.lensPill')];
    const pillPos = pillEls.map(b => b.dataset.id === 'journey' ? 0
      : (b.dataset.slot !== undefined
        ? Number(b.dataset.slot) + dx : info.positions[b.dataset.id]));
    const nearestCopy = {};
    pillEls.forEach((b, i) => {
      const k = b.dataset.id;
      if (nearestCopy[k] === undefined ||
          Math.abs(pillPos[i]) < Math.abs(pillPos[nearestCopy[k]]))
        nearestCopy[k] = i;
    });
    pillEls.forEach((b, pillI) => {
      const k = b.dataset.id;
      /* Duplicate copies ride their own cycle slot, so
         a long hold-drag cycles endlessly instead of emptying. */
      const pos = pillPos[pillI];
      if (pos === undefined) return;
      const layout = sw && sw.lensLayout && sw.lensLayout.get(b);
      const base = layout ? layout.center : 0;
      const tx = layout ? layout.tx : 0;
      b.style.transform = 'translateX(' +
        Math.round((tx + pos - base) * 100) / 100 + 'px)';
      if (k === 'journey') { b.style.zIndex = '3'; return; }
      /* In FRONT of the camera: nearer center = higher, bigger,
         brighter; glass turns as it screws across the front. */
      const prox = Math.max(0, 1 - Math.abs(pos) / slotPx);
      b.style.zIndex = String(10 + Math.round(prox * 10));
      /* Duplicate copies never show together: only the copy of
         each lens nearest the camera is visible; ghosts take over
         seamlessly as the original leaves the opposite edge. */
      b.style.opacity = nearestCopy[k] === pillI ? String(
        Math.round((0.45 + 0.55 * Math.max(prox,
          1 - Math.abs(pos) / (slotPx * 2.4))) * 100) / 100) : '0';
      const baseGlass = layout ? layout.glass : 40;
      const targetGlass = 40 + 14 * prox;
      b.style.setProperty('--glassScale',
        String(Math.round(targetGlass / baseGlass * 1000) / 1000));
      b.style.setProperty('--glassDeg',
        Math.round(Math.max(-50, Math.min(50,
          pos / slotPx * 45)) * 10) / 10 + 'deg');
    });
    if (sw) { sw.lensPositions = info.positions;
      sw.lensCandidate = info.candidate; }
    return info;
  }
  function clearLensDragX(spring) {
    const bar = document.querySelector('.lensBar');
    if (!bar) return;
    if (spring) bar.classList.add('lensSpring');
    bar.classList.remove('lensDragging','candidateFilter',
      'candidateAll','restCycling');
    bar.querySelectorAll('.allTrackLabel').forEach(allLab => {
      allLab.style.transform = ''; allLab.style.opacity = '';
      allLab.classList.remove('swipeTarget');
    });
    bar.style.setProperty('--lensDrag', '0px');
    bar.style.setProperty('--lensDragDeg', '0deg');
    bar.querySelectorAll('.lensPill').forEach(b => {
      b.style.transform = ''; b.style.zIndex = '';
      b.style.opacity = '';
      b.style.removeProperty('--glassScale');
      b.style.removeProperty('--glassDeg');
    });
  }
  document.addEventListener('pointerdown', ev => {
    tabSwipe = null;
    if (!state.journeyOpen || state.view.kind === 'end' || state.player ||
        state.confirm || state.sheet || state.exportSheet || tabSwipeAnim ||
        document.body.classList.contains('dragLock')) return;
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    if (!ev.target.closest || ev.target.closest(
        'input, select, textarea, .mainNav, .sheetWrap, .miniPlayer, ' +
        '[data-reorder-item]')) return;
    /* Songs-only recommendations have no lenses to swipe
       through (v3.4.1): horizontal drags there switch nothing. */
    if (ev.target.closest('#recSection') && !currentLenses().length)
      return;
    tabSwipe = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY,
      mode: ev.target.closest('#recSection') ? 'lens' : 'tab',
      axis: null, dx: 0, samples: [{ x: ev.clientX, t: performance.now() }] };
  });
  document.addEventListener('pointermove', ev => {
    const sw = tabSwipe;
    if (!sw || ev.pointerId !== sw.id) return;
    if (ev.pointerType === 'mouse' && !(ev.buttons & 1)) return;
    const dx = ev.clientX - sw.x0, dy = ev.clientY - sw.y0;
    sw.samples.push({ x: ev.clientX, t: performance.now() });
    sw.samples = sw.samples.filter(q => performance.now() - q.t < 120);
    if (!sw.axis) {
      if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) {
        tabSwipe = null; return; /* vertical: panel pull / interior */
      }
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        if (panelPullActive || (drag && drag.lifted)) {
          tabSwipe = null; return;
        }
        sw.axis = 'x';
        if (mag) mag.cancelled = true; /* horizontal owns it now */
        clearTimeout(holdTimer); holdStart = null;
        if (drag && !drag.lifted) { clearTimeout(drag.timer); drag = null; }
        document.body.classList.add('tabSwiping');
        const sel = window.getSelection && window.getSelection();
        if (sel) sel.removeAllRanges();
      } else return;
    }
    ev.preventDefault();
    /* Both carousels wrap forever — no edge resistance. The
       highlight candidate follows the finger continuously;
       content stays put (rest cycle, v3.9.2). */
    sw.dx = dx;
    if (sw.mode === 'lens') setLensDragX(sw.dx, sw);
    sw.candidate = previewSwipePill(dx, sw.mode);
  }, { passive: false });
  ['pointerup', 'pointercancel'].forEach(type =>
    document.addEventListener(type, ev => {
      const sw = tabSwipe;
      if (!sw || ev.pointerId !== sw.id) return;
      tabSwipe = null;
      if (!sw.axis) return;
      document.body.classList.remove('tabSwiping');
      previewSwipePill(0, sw.mode);
      suppressClickUntil = Date.now() + 400;
      suppressSwipeUntil = Date.now() + 400;
      const old = sw.samples[0];
      const vx = old ? (ev.clientX - old.x) /
        Math.max(1, performance.now() - old.t) : 0;
      const list = sw.mode === 'lens' ? currentLenses() : addedRefTabs();
      const cur = sw.mode === 'lens' ? state.recLens : state.tab;
      const i = list.findIndex(([k]) => k === cur);
      const dir = sw.dx < 0 ? 1 : -1;
      if (sw.mode === 'lens') {
        /* Release snaps the NEAREST candidate screwed on — however
           many filters the finger passed. Animation starts from
           the actual release positions, so outgoing leaves and
           incoming arrives with the same residual timing. */
        const restStage = !!sw.lensRest;
        const slotPx = restStage ? 61 : lensSlotPx(list, lensBarWidth());
        const candidate = type === 'pointercancel' ? cur
          : lensCandidateLens(cur, sw.dx, vx, slotPx, list);
        /* Rest stage: release locks the highlighted option in —
           even the current one — and only then centered view
           applies it to the camera. A tiny drag springs back and
           stays at rest. Centered swipe unchanged. */
        const lockIn = candidate !== cur ||
          (restStage && type !== 'pointercancel' &&
            (Math.abs(sw.dx) > 34 ||
              (Math.abs(sw.dx) > 14 && Math.abs(vx) > 0.35)));
        if (!lockIn) { clearLensDragX(true); return; }
        const steps = lensStepsForDrag(sw.dx, vx, slotPx);
        switchRecLens(candidate, steps > 0 ? 1 : -1,
          { fromPositions: sw.lensPositions || null,
            fromAllLabelPos: sw.lensAllLabelPos });
        render(true);
        return;
      }
      /* Rest cycle release (v3.9.2): lock the highlighted tab in,
         however many tabs the highlight passed. A tiny drag
         springs the highlight back to the open tab. */
      const candidate = type === 'pointercancel' ? cur
        : refTabCandidate(cur, sw.dx, vx, REF_TAB_SLOT_PX, list);
      const lockIn = candidate !== cur ||
        (type !== 'pointercancel' &&
          (Math.abs(sw.dx) > 34 ||
            (Math.abs(sw.dx) > 14 && Math.abs(vx) > 0.35)));
      if (!lockIn || candidate === cur) return;
      const steps = lensStepsForDrag(sw.dx, vx, REF_TAB_SLOT_PX);
      switchTabKeepingPanel(candidate, steps > 0 ? 1 : -1);
    }));
  window.__tabSwipe = { active: () => !!(tabSwipe && tabSwipe.axis),
    animating: () => tabSwipeAnim };

  handleSpotifyReturn();
}
