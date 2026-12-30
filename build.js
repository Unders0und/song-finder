'use strict';
/* Rebuild song-finder.html: index.html with styles.css, data.js and app.js
   inlined, so the single file runs anywhere with no server. The portal-rings
   logo (assets/logo-mark.svg) is inlined as a data URI for the favicon and
   the header/portal <img>s; PNG icon + manifest links are dropped (they
   only make sense served). */
const fs = require('fs');
const dir = __dirname;
const read = f => fs.readFileSync(dir + '/' + f, 'utf8');
const logoDataUri = 'data:image/svg+xml,' +
  encodeURIComponent(read('assets/logo-mark.svg').replace(/\s+/g, ' '));
let html = read('index.html');
html = html.replace(/<link rel="manifest"[^>]*>\n/, '');
html = html.replace(/<link rel="icon" type="image\/png"[^>]*>\n/g, '');
html = html.replace(/<link rel="apple-touch-icon"[^>]*>\n/, '');
html = html.replace('href="assets/logo-mark.svg"', () => 'href="' + logoDataUri + '"');
html = html.replace(/<link rel="stylesheet" href="styles\.css[^"]*">/,
  () => '<style>\n' + read('styles.css') + '</style>');
html = html.replace(/<script src="data\.js[^"]*"><\/script>/,
  () => '<script>\n' + read('data.js') + '\n</script>');
html = html.replace(/<script src="app\.js[^"]*"><\/script>/,
  () => '<script>\n' + read('app.js') + '\n</script>');
html = html.split('src="assets/logo-mark.svg"').join('src="' + logoDataUri + '"');
// Only shell references count: app.js legitimately contains Spotify embed
// iframe / oEmbed img src strings at runtime.
if (html.includes('<script src=') || html.includes('href="styles') ||
    html.includes('href="manifest') || html.includes('assets/logo')) {
  throw new Error('external reference left in single-file build');
}
fs.writeFileSync(dir + '/song-finder.html', html);
console.log('song-finder.html', html.length, 'bytes');
