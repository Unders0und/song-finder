'use strict';
/* Active Listening — test version (for Andrew's girlfriend).
   Spotify Authorization Code + PKCE import (no secret, no backend):
   her liked songs + playlists are fetched in her browser and stored
   ONLY in this device's localStorage. The access token lives in
   memory for the import and is discarded — never stored.
   After import, the real app (../app.js) boots with her library
   replacing Andrew's snapshot; the genuinely-new candidate pool is
   retained and fenced against her library by the app itself.
   App storage keys are namespaced so the test version can never
   touch the main app's saved state on the same origin. */
(function () {
  var PROD_REDIRECT = 'https://unders0und.github.io/song-finder/test/';
  var BAKED_CLIENT_ID = ''; /* paste a Client ID here to skip setup */
  var SCOPES = 'user-library-read playlist-read-private playlist-read-collaborative';
  var LS_CLIENT = 'alTestClientId';
  var LS_LIBRARY = 'alTestLibrary';
  var LS_META = 'alTestMeta';
  var SS_PKCE = 'alTestPkce';
  var APP_KEYS = ['activeListening3', 'songFinderArt', 'songFinderArtFail',
    'songFinderArtCooldown'];

  /* ---------- genre mapping: Spotify artist genres -> app taxonomy --- */
  var GENRE_RULES = [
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
  function mapGenres(spotifyGenres) {
    var out = [];
    (spotifyGenres || []).forEach(function (g) {
      var s = String(g).toLowerCase();
      for (var i = 0; i < GENRE_RULES.length; i++) {
        if (GENRE_RULES[i][0].test(s)) {
          if (out.indexOf(GENRE_RULES[i][1]) < 0) out.push(GENRE_RULES[i][1]);
          break;
        }
      }
    });
    return out.slice(0, 4);
  }
  /* Vibe vector [dreamy, dark, bright, energy] per app genre; a track's
     vector is the average of its genres, neutral when untagged. */
  var GENRE_VIBE = {
    'Shoegaze': [88, 55, 40, 45], 'Dream pop': [90, 45, 50, 35],
    'Japanese indie': [70, 45, 60, 50], 'J-pop': [55, 25, 90, 75],
    'City pop': [70, 30, 85, 65], 'Vocaloid': [60, 40, 85, 80],
    'Post-punk': [50, 88, 20, 60], 'Goth': [55, 95, 12, 55],
    'New wave': [50, 60, 55, 70], 'Indie rock': [55, 50, 55, 65],
    'Alternative rock': [50, 60, 45, 75], 'Garage rock': [35, 55, 55, 88],
    'Punk': [25, 65, 45, 97], 'Hard rock': [30, 70, 40, 90],
    'Metal': [30, 90, 18, 95], 'Classic rock': [45, 45, 60, 72],
    'Surf rock': [55, 25, 90, 78], 'Psychedelic': [78, 55, 55, 55],
    'Jangle pop': [65, 35, 80, 62], 'Brazilian rock': [50, 50, 65, 70],
    'MPB': [72, 35, 72, 48], 'Bossa nova': [85, 25, 70, 32],
    'Samba': [55, 20, 95, 85], 'Jazz': [75, 45, 60, 45],
    'Blues': [45, 70, 35, 60], 'Folk': [72, 55, 50, 38],
    'Country': [55, 40, 70, 55], 'Soul': [65, 40, 75, 62],
    'Funk': [45, 35, 85, 88], 'Disco': [55, 20, 95, 90],
    'R&B': [68, 45, 70, 58], 'Hip-hop': [50, 60, 55, 80],
    'Electronic': [60, 50, 70, 85], 'Synthwave': [72, 70, 45, 72],
    'Ambient': [95, 40, 45, 15], 'Trip-hop': [80, 78, 30, 45],
    'Lo-fi': [85, 40, 55, 30], 'Pop': [50, 22, 92, 78],
    'K-pop': [55, 22, 95, 88], 'Classical': [82, 42, 52, 30],
    'Reggae': [70, 25, 90, 60],
  };
  function vibeFor(genres) {
    var vs = (genres || []).map(function (g) { return GENRE_VIBE[g]; })
      .filter(Boolean);
    if (!vs.length) return [50, 50, 50, 55];
    return [0, 1, 2, 3].map(function (i) {
      return Math.round(vs.reduce(function (s, v) { return s + v[i]; }, 0) / vs.length);
    });
  }
  function guessLang(title, artist) {
    var s = (title || '') + ' ' + (artist || '');
    if (/[\u3040-\u30ff]/.test(s)) return 'Japanese';
    if (/[\uac00-\ud7af]/.test(s)) return 'Korean';
    if (/[\u4e00-\u9fff]/.test(s)) return 'Japanese';
    if (/[ãõçáéíóúâêôà]/i.test(s) &&
        /\b(de|do|da|que|não|nao|você|voce|amor|vida)\b/i.test(s)) return 'Portuguese';
    return 'English';
  }

  /* ---------- data conversion: Spotify payloads -> app DATA shape --- */
  function usableTrack(t) {
    return !!(t && t.id && t.name && !t.is_local &&
      (!t.type || t.type === 'track'));
  }
  function convertLibrary(input) {
    var liked = input.liked || [];
    var playlists = input.playlists || [];
    var artistGenres = input.artistGenres || {};
    var byId = new Map();
    function add(t, saved) {
      if (!usableTrack(t)) return null;
      var existing = byId.get(t.id);
      if (existing) { if (saved) existing.saved = true; return existing; }
      var artistNames = (t.artists || []).map(function (a) { return a.name; })
        .filter(Boolean);
      var genres = [];
      (t.artists || []).forEach(function (a) {
        mapGenres(artistGenres[a.id] || []).forEach(function (g) {
          if (genres.indexOf(g) < 0) genres.push(g);
        });
      });
      genres = genres.slice(0, 4);
      var track = {
        id: t.id, title: t.name, artist: artistNames.join(', '),
        saved: !!saved, library: true,
        genres: genres,
        lang: guessLang(t.name, artistNames.join(' ')),
        vibe: vibeFor(genres), situations: [],
      };
      if (t.explicit) track.explicit = true;
      byId.set(t.id, track);
      return track;
    }
    var likedIds = [];
    liked.forEach(function (t) {
      var tr = add(t, true);
      if (tr && likedIds.indexOf(tr.id) < 0) likedIds.push(tr.id);
    });
    var outPlaylists = [{ id: 'spotify:playlist:liked-songs',
      name: 'Liked Songs', trackIds: likedIds }];
    playlists.forEach(function (pl) {
      var ids = [];
      (pl.tracks || []).forEach(function (t) {
        var tr = add(t, false);
        if (tr && ids.indexOf(tr.id) < 0) ids.push(tr.id);
      });
      outPlaylists.push({ id: 'spotify:playlist:' + pl.id,
        name: pl.name || 'Playlist', trackIds: ids });
    });
    return {
      generated: new Date().toISOString().slice(0, 10),
      librarySnapshot: new Date().toISOString().slice(0, 10),
      playlists: outPlaylists,
      tracks: Array.from(byId.values()),
    };
  }
  function mergeCandidates(libData, candidates) {
    var have = new Set(libData.tracks.map(function (t) { return t.id; }));
    var extra = (candidates || []).filter(function (t) { return !have.has(t.id); });
    return Object.assign({}, libData, { tracks: libData.tracks.concat(extra) });
  }

  /* ---------- PKCE ---------- */
  function base64url(bytes) {
    var bin = '';
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function randomString(len) {
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    var buf = new Uint8Array(len);
    crypto.getRandomValues(buf);
    return Array.from(buf).map(function (b) { return chars[b % chars.length]; }).join('');
  }
  function sha256Base64url(text) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
      .then(function (buf) { return base64url(new Uint8Array(buf)); });
  }
  function buildAuthUrl(clientId, redirectUri, challenge, state) {
    var p = new URLSearchParams({
      client_id: clientId, response_type: 'code', redirect_uri: redirectUri,
      code_challenge_method: 'S256', code_challenge: challenge,
      state: state, scope: SCOPES,
    });
    return 'https://accounts.spotify.com/authorize?' + p.toString();
  }

  /* ---------- Spotify API (paginated, 429-aware) ---------- */
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function apiGet(fetchFn, token, url, sleepFn) {
    var attempt = 0;
    function go() {
      return fetchFn(url, { headers: { Authorization: 'Bearer ' + token } })
        .then(function (res) {
          if (res.status === 429 && attempt < 3) {
            attempt++;
            var wait = Math.min(15, Number(
              (res.headers && res.headers.get &&
                res.headers.get('Retry-After')) || 2)) * 1000;
            return (sleepFn || sleep)(wait).then(go);
          }
          if (!res.ok) {
            var err = new Error(res.status === 401
              ? 'Spotify login expired or was not approved. Connect again.'
              : res.status === 403
                ? 'Spotify refused access (403). If the app is in development mode, this Spotify account must be added under User Management in the Spotify dashboard.'
                : 'Spotify request failed (' + res.status + '). Try again in a minute.');
            err.status = res.status;
            throw err;
          }
          return res.json();
        });
    }
    return go();
  }
  function fetchAllPages(fetchFn, token, firstUrl, onPage, sleepFn) {
    var items = [];
    function page(url) {
      return apiGet(fetchFn, token, url, sleepFn).then(function (data) {
        (data.items || []).forEach(function (it) { items.push(it); });
        if (onPage) onPage(items.length, data.total || items.length);
        return data.next ? page(data.next) : items;
      });
    }
    return page(firstUrl);
  }
  function importLibrary(token, fetchFn, onProgress, sleepFn) {
    var progress = onProgress || function () {};
    var liked, playlistMetas;
    progress('Liked songs…', 0.02);
    return fetchAllPages(fetchFn, token,
      'https://api.spotify.com/v1/me/tracks?limit=50',
      function (n, total) {
        progress('Liked songs… ' + n + ' / ' + total,
          0.02 + 0.18 * (total ? n / total : 1));
      }, sleepFn)
      .then(function (items) {
        liked = items.map(function (it) { return it.track; }).filter(usableTrack);
        progress('Playlists…', 0.22);
        return fetchAllPages(fetchFn, token,
          'https://api.spotify.com/v1/me/playlists?limit=50', null, sleepFn);
      })
      .then(function (metas) {
        playlistMetas = metas.filter(function (p) { return p && p.id; });
        var playlists = [];
        var chain = Promise.resolve();
        playlistMetas.forEach(function (meta, i) {
          chain = chain.then(function () {
            progress('Playlist ' + (i + 1) + ' / ' + playlistMetas.length +
              ' — ' + (meta.name || ''),
              0.25 + 0.55 * (playlistMetas.length ? i / playlistMetas.length : 1));
            var fields = 'items(track(id,name,explicit,is_local,type,artists(id,name))),next,total';
            return fetchAllPages(fetchFn, token,
              'https://api.spotify.com/v1/playlists/' + meta.id +
                '/tracks?limit=100&fields=' + encodeURIComponent(fields),
              null, sleepFn)
              .then(function (items) {
                playlists.push({ id: meta.id, name: meta.name,
                  tracks: items.map(function (it) { return it.track; })
                    .filter(usableTrack) });
              });
          });
        });
        return chain.then(function () { return playlists; });
      })
      .then(function (playlists) {
        var artistIds = new Set();
        liked.concat.apply(liked, playlists.map(function (p) { return p.tracks; }))
          .forEach(function (t) {
            (t.artists || []).forEach(function (a) { if (a.id) artistIds.add(a.id); });
          });
        var ids = Array.from(artistIds);
        var artistGenres = {};
        var chain = Promise.resolve();
        for (var i = 0; i < ids.length; i += 50) {
          (function (batch, idx) {
            chain = chain.then(function () {
              progress('Artist genres… ' + Math.min(ids.length, idx + 50) +
                ' / ' + ids.length,
                0.82 + 0.16 * (ids.length ? idx / ids.length : 1));
              return apiGet(fetchFn, token,
                'https://api.spotify.com/v1/artists?ids=' + batch.join(','),
                sleepFn)
                .then(function (data) {
                  (data.artists || []).forEach(function (a) {
                    if (a && a.id) artistGenres[a.id] = a.genres || [];
                  });
                })
                .catch(function () { /* genres are enrichment; never fatal */ });
            });
          })(ids.slice(i, i + 50), i);
        }
        return chain.then(function () {
          progress('Building your library…', 0.99);
          return convertLibrary({ liked: liked, playlists: playlists,
            artistGenres: artistGenres });
        });
      });
  }
  function exchangeCode(fetchFn, clientId, redirectUri, code, verifier) {
    var body = new URLSearchParams({
      grant_type: 'authorization_code', code: code,
      redirect_uri: redirectUri, client_id: clientId,
      code_verifier: verifier,
    });
    return fetchFn('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    }).then(function (res) {
      if (!res.ok) throw new Error('Spotify login could not be completed (' +
        res.status + '). Check the Client ID and that the redirect URI in ' +
        'the Spotify dashboard matches exactly, then connect again.');
      return res.json();
    }).then(function (data) {
      if (!data.access_token) throw new Error('Spotify did not return a token. Connect again.');
      return data.access_token;
    });
  }

  var api = { mapGenres: mapGenres, vibeFor: vibeFor, guessLang: guessLang,
    convertLibrary: convertLibrary, mergeCandidates: mergeCandidates,
    base64url: base64url, randomString: randomString,
    sha256Base64url: sha256Base64url, buildAuthUrl: buildAuthUrl,
    fetchAllPages: fetchAllPages, importLibrary: importLibrary,
    exchangeCode: exchangeCode, SCOPES: SCOPES, PROD_REDIRECT: PROD_REDIRECT };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
    return;
  }

  /* ---------- browser boot ---------- */
  var redirectUri = location.origin + location.pathname;
  var appEl = document.getElementById('app');
  var navEl = document.querySelector('.mainNav');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function storedLibrary() {
    try {
      var raw = JSON.parse(localStorage.getItem(LS_LIBRARY) || 'null');
      return (raw && Array.isArray(raw.tracks) && Array.isArray(raw.playlists))
        ? raw : null;
    } catch (e) { return null; }
  }
  function namespaceAppStorage() {
    var ls = window.localStorage;
    var get = ls.getItem.bind(ls), set = ls.setItem.bind(ls),
      remove = ls.removeItem.bind(ls);
    function key(k) { return APP_KEYS.indexOf(k) >= 0 ? 'alTest:' + k : k; }
    ls.getItem = function (k) { return get(key(k)); };
    ls.setItem = function (k, v) { return set(key(k), v); };
    ls.removeItem = function (k) { return remove(key(k)); };
  }
  function clearAll() {
    localStorage.removeItem(LS_LIBRARY);
    localStorage.removeItem(LS_META);
    APP_KEYS.forEach(function (k) { localStorage.removeItem('alTest:' + k); });
  }

  function renderSetup(error) {
    navEl.hidden = true;
    var clientId = BAKED_CLIENT_ID || localStorage.getItem(LS_CLIENT) || '';
    appEl.innerHTML =
      '<div class="testSetup">' +
      '<div class="head"><div class="headLogo">' +
      '<img class="logoImg" src="../assets/logo-mark.svg" alt="">' +
      '<div><h1>Active Listening</h1><p class="muted">Test version · your library</p></div>' +
      '</div></div>' +
      (error ? '<div class="testErr">' + esc(error) + '</div>' : '') +
      '<div class="testCard"><h2>Connect Spotify</h2>' +
      '<p class="testPrivacy">Import your liked songs and playlists, then ' +
      'use the full app with your own library. Your library is stored ' +
      '<strong>only in this browser on this device</strong> — nothing is ' +
      'sent to a server, and the Spotify token is discarded right after ' +
      'the import. You can clear everything anytime.</p>' +
      (BAKED_CLIENT_ID ? '' :
        '<ol class="testSteps">' +
        '<li>Open <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">developer.spotify.com/dashboard</a> and log in with the Spotify account whose library you want.</li>' +
        '<li>Create an app (any name, e.g. “Active Listening Test”). For the redirect URI, paste exactly:' +
        '<code class="testCode">' + esc(PROD_REDIRECT) + '</code>' +
        'Select <strong>Web API</strong>, save.</li>' +
        '<li>If someone else created the app for you, they must add your Spotify name + email under the app’s <strong>Settings → User Management</strong> first, or Spotify will refuse the login.</li>' +
        '<li>Copy the app’s <strong>Client ID</strong> and paste it here:</li></ol>' +
        '<label class="fieldLab">Spotify Client ID' +
        '<input id="clientId" class="search" type="text" autocomplete="off" ' +
        'spellcheck="false" placeholder="Paste Client ID" value="' +
        esc(clientId) + '"></label>') +
      '<button class="btnPrimary full" id="connectBtn">Connect Spotify</button>' +
      '<div class="testProgress" id="progress" hidden>' +
      '<div id="progressLabel" class="muted"></div>' +
      '<div class="testBar"><i id="progressBar"></i></div></div>' +
      '</div></div>';
    document.getElementById('connectBtn').addEventListener('click', function () {
      var id = BAKED_CLIENT_ID ||
        (document.getElementById('clientId').value || '').trim();
      if (!id) { renderSetup('Paste the Client ID first.'); return; }
      localStorage.setItem(LS_CLIENT, id);
      var verifier = randomString(64);
      var state = randomString(24);
      sessionStorage.setItem(SS_PKCE, JSON.stringify(
        { verifier: verifier, state: state, clientId: id }));
      sha256Base64url(verifier).then(function (challenge) {
        location.href = buildAuthUrl(id, redirectUri, challenge, state);
      }).catch(function () {
        renderSetup('This browser could not start the secure login (crypto unavailable). Try a current browser over HTTPS.');
      });
    });
  }
  function renderProgress(label, frac) {
    var box = document.getElementById('progress');
    if (!box) { renderSetup(''); box = document.getElementById('progress'); }
    box.hidden = false;
    document.getElementById('progressLabel').textContent = label;
    document.getElementById('progressBar').style.width =
      Math.round(Math.max(0, Math.min(1, frac)) * 100) + '%';
    var btn = document.getElementById('connectBtn');
    if (btn) btn.disabled = true;
  }

  function bootApp(libData) {
    namespaceAppStorage();
    window.DATA = mergeCandidates(libData, window.AL_CANDIDATES || []);
    navEl.hidden = false;
    var meta = {};
    try { meta = JSON.parse(localStorage.getItem(LS_META) || '{}'); } catch (e) {}
    var btn = document.createElement('button');
    btn.className = 'testLibBtn';
    btn.textContent = 'Test library';
    btn.addEventListener('click', function () {
      var sheet = document.createElement('div');
      sheet.className = 'testSheet';
      sheet.innerHTML = '<div class="testSheetCard">' +
        '<h2>Test library</h2>' +
        '<p class="testPrivacy">' + esc(meta.liked || 0) + ' liked songs · ' +
        esc(meta.playlists || 0) + ' playlists · ' + esc(meta.tracks || 0) +
        ' tracks' + (meta.importedAt
          ? '<br>Imported ' + esc(meta.importedAt.slice(0, 10)) : '') +
        '<br>Stored only in this browser on this device. ' +
        'Clearing site data removes it.</p>' +
        '<div class="btnCol">' +
        '<button class="btnGhost full" data-t="reimport">Re-import from Spotify</button>' +
        '<button class="btnDanger full" data-t="clear">Clear / reset everything</button>' +
        '<button class="btnGhost full" data-t="close">Close</button>' +
        '</div></div>';
      sheet.addEventListener('click', function (ev) {
        var t = ev.target && ev.target.dataset && ev.target.dataset.t;
        if (ev.target === sheet || t === 'close') sheet.remove();
        if (t === 'reimport') { clearAll(); location.reload(); }
        if (t === 'clear') {
          if (confirm('Clear the imported library and all test-version data on this device?')) {
            clearAll(); location.reload();
          }
        }
      });
      document.body.appendChild(sheet);
    });
    document.body.appendChild(btn);
    var script = document.createElement('script');
    script.src = '../app.js?v=3.4.2';
    document.body.appendChild(script);
  }

  var params = new URLSearchParams(location.search);
  var code = params.get('code'), state = params.get('state'),
    authError = params.get('error');
  if (code || authError) {
    history.replaceState(null, '', location.pathname);
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(SS_PKCE) || 'null'); } catch (e) {}
    sessionStorage.removeItem(SS_PKCE);
    if (authError) {
      renderSetup('Spotify login was cancelled or refused (' + authError + '). You can try again.');
    } else if (!saved || saved.state !== state) {
      renderSetup('The login reply did not match this browser session. Connect again.');
    } else {
      renderSetup('');
      renderProgress('Finishing Spotify login…', 0.01);
      exchangeCode(fetch.bind(window), saved.clientId, redirectUri, code, saved.verifier)
        .then(function (token) {
          return importLibrary(token, fetch.bind(window), renderProgress);
        })
        .then(function (libData) {
          var likedCount = libData.tracks.filter(function (t) { return t.saved; }).length;
          try {
            localStorage.setItem(LS_LIBRARY, JSON.stringify(libData));
            localStorage.setItem(LS_META, JSON.stringify({
              liked: likedCount,
              playlists: Math.max(0, libData.playlists.length - 1),
              tracks: libData.tracks.length,
              importedAt: new Date().toISOString(),
            }));
          } catch (e) {
            throw new Error('Your library imported but this browser ran out of storage saving it. Free some site data and try again.');
          }
          renderProgress('Done — opening your library…', 1);
          setTimeout(function () { location.reload(); }, 400);
        })
        .catch(function (err) {
          renderSetup(err && err.message ? err.message :
            'Import failed. Check your connection and try again.');
        });
    }
  } else {
    var lib = storedLibrary();
    if (lib && lib.tracks.length) bootApp(lib);
    else renderSetup('');
  }
})();
