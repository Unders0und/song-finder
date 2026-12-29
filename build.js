'use strict';
/* Rebuild song-finder.html: index.html with styles.css, data.js and app.js
   inlined, so the single file runs anywhere with no server. */
const fs = require('fs');
const dir = __dirname;
const read = f => fs.readFileSync(dir + '/' + f, 'utf8');
let html = read('index.html');
html = html.replace('<link rel="manifest" href="manifest.webmanifest">\n', '');
html = html.replace('<link rel="stylesheet" href="styles.css">',
  () => '<style>\n' + read('styles.css') + '</style>');
html = html.replace('<script src="data.js"></script>',
  () => '<script>\n' + read('data.js') + '\n</script>');
html = html.replace('<script src="app.js"></script>',
  () => '<script>\n' + read('app.js') + '\n</script>');
// Only shell references count: app.js legitimately contains Spotify embed
// iframe / oEmbed img src strings at runtime.
if (html.includes('<script src=') || html.includes('href="styles') || html.includes('href="manifest')) {
  throw new Error('external reference left in single-file build');
}
fs.writeFileSync(dir + '/song-finder.html', html);
console.log('song-finder.html', html.length, 'bytes');
