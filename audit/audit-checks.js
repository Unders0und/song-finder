const fs=require('fs');
const app=require('../app.js');
// load DATA
const src=fs.readFileSync(__dirname+'/../data.js','utf8');
const DATA=JSON.parse(src.slice(src.indexOf('=')+1).trim().replace(/;$/,''));
// static inventory
const js=fs.readFileSync(__dirname+'/../app.js','utf8');
const css=fs.readFileSync(__dirname+'/../styles.css','utf8');
const classes=[...css.matchAll(/^\.([A-Za-z][\w-]*)/gm)].map(m=>m[1]);
console.log('CSS classes:',[...new Set(classes)].join(', '));
console.log('button elements in templates:',(js.match(/<button/g)||[]).length,'anchors:',(js.match(/<a /g)||[]).length);
console.log('confirm() calls:',(js.match(/confirm\(/g)||[]).length,'localStorage keys:',[...js.matchAll(/localStorage\.(?:get|set)Item\('([^']+)'/g)].map(m=>m[1]).join(','));
console.log('aria-pressed/selected:',(js.match(/aria-(pressed|selected)/g)||[]).length,'aria-label:',(js.match(/aria-label/g)||[]).length);
console.log('full re-render calls render():',(js.match(/\brender\(\);/g)||[]).length);

// logic edge cases
const tracks=app.enrichTracks(DATA);
const liked=tracks.filter(t=>t.saved);
function build(profile,feedback){return app.buildResults({tracks,playlists:DATA.playlists},profile,feedback);}
let fb={keptIds:new Set(),skippedIds:new Set()};
let profile={vibes:[],genres:[],pickIds:[liked[0].id]};
let b=build(profile,fb);
console.log('empty vibes+genres,1 pick -> results',b.results.length,'distinct',new Set(b.results.map(r=>r.track.id)).size);
// skip 3 then back in reverse
let orig=b.results.slice(0,3).map(r=>r.track.title);
let pl=[];
for(let i=0;i<3;i++) app.skipResult(b,profile,i,fb,pl);
console.log('after 3 skips distinct',new Set(b.results.map(r=>r.track.id)).size,'history',b.skipHistory.length);
for(let i=0;i<3;i++) app.backSkip(b,profile,fb,pl);
console.log('after 3 backs restored exact:',JSON.stringify(b.results.slice(0,3).map(r=>r.track.title))===JSON.stringify(orig),'skippedIds left',fb.skippedIds.size);
// skip persists into next profile build
let skippedTitle=b.results[0].track.title, skippedId=b.results[0].track.id;
app.skipResult(b,profile,0,fb,pl);
let b2=build(profile,fb);
console.log('skipped song excluded in NEXT profile too:',!b2.results.some(r=>r.track.id===skippedId),'(',skippedTitle,') no UI to undo after rebuild');
// keep/build playlist dedupe
pl=[]; app.addToPlaylist(pl,b2.results[0].track.id); app.addAllToPlaylist(pl,b2.results.map(r=>r.track.id));
console.log('keep 1 + build all 10 -> playlist length',pl.length);
app.addAllToPlaylist(pl,b2.results.map(r=>r.track.id));
console.log('build all again -> length',pl.length);
// reroll 20x distinct
for(let i=0;i<20;i++) app.rerollResult(b2,profile,i%10);
console.log('after 20 rerolls distinct',new Set(b2.results.map(r=>r.track.id)).size);
// search behaviour counts
const q=app.norm('interpol');
console.log('search "interpol": liked matches',liked.filter(t=>t._search.includes(q)).length,
 'playlists shown (name or any track matches)',DATA.playlists.filter(p=>app.norm(p.name).includes(q)||p.trackIds.some(id=>{const t=tracks.find(x=>x.id===id);return t&&t._search.includes(q);})).length,'of',DATA.playlists.length);
console.log('empty playlists:',DATA.playlists.filter(p=>!p.trackIds.length).map(p=>p.name).join(',')||'none');
console.log('largest playlist:',Math.max(...DATA.playlists.map(p=>p.trackIds.length)));
