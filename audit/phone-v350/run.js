'use strict';
/* v3.5.0 Spotify sync: welcome, setup, synced no-leak, OAuth return. */
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('/tmp/domtest/node_modules/playwright-core');
const root=path.join(__dirname,'..','..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=http.createServer((req,res)=>{const url=decodeURIComponent(req.url.split('?')[0]);
 const file=path.join(root,url==='/'?'index.html':url);
 if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'});
 fs.createReadStream(file).pipe(res);});
const sisterLib={
 generated:'2026-12-31',librarySnapshot:'2026-12-31',
 syncedAt:'2026-12-31T12:00:00.000Z',userId:'sister123',displayName:'Sister',
 playlists:[
  {id:'spotify:playlist:liked-songs',name:'Liked Songs',trackIds:['sis1','sis2']},
  {id:'spotify:playlist:sisterpl',name:'Sister Dreamy Shower',trackIds:['sis1','sis3']}],
 tracks:[
  {id:'sis1',title:'Sister Song One',artist:'Nova Voz',saved:true,library:true,genres:['Bossa nova','Dream pop'],lang:'Portuguese',vibe:[86,34,62,36],situations:['Shower'],year:1987,album:'Noite'},
  {id:'sis2',title:'Sister Song Two',artist:'Glass Coast',saved:true,library:true,genres:['Shoegaze','Dream pop'],lang:'English',vibe:[90,52,44,42],situations:['Zoning out'],year:1993,album:'Coast'},
  {id:'sis3',title:'Sister Song Three',artist:'Mika Wave',library:true,genres:['City pop','J-pop'],lang:'Japanese',vibe:[68,28,86,66],situations:['Shower'],year:1984,album:'Wave'}]};
const sisterMeta={userId:'sister123',displayName:'Sister',syncedAt:sisterLib.syncedAt,liked:2,playlists:1,tracks:3};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const port=server.address().port;
 const browser=await chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome',args:['--no-sandbox']});
 const results={};
 for(const [w,h] of [[412,915],[390,844]]){
  const tag=w+'x'+h;
  // 1) first-run welcome + sync setup
  let ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true,
   userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36'});
  let page=await ctx.newPage(); const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**open.spotify.com/**',r=>r.abort());
  await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'load'});
  await page.waitForTimeout(800);
  const welcome=await page.evaluate(()=>({sheet:!!document.querySelector('.welcomeSheet'),
    connect:!!document.querySelector('[data-act="welcomeConnect"]'),
    overflowX:document.documentElement.scrollWidth>innerWidth,
    footer:document.querySelector('.note').textContent.trim()}));
  await page.screenshot({path:path.join(__dirname,tag+'-welcome.png')});
  await page.locator('[data-act="welcomeConnect"]').click();
  await page.waitForTimeout(400);
  const setup=await page.evaluate(()=>({sheet:!!document.querySelector('.syncSheet'),
    client:!!document.getElementById('syncClientId'),
    plain:document.body.textContent.includes('You only do this once on this device'),
    redirect:document.body.textContent.includes(location.origin+'/'),
    overflowX:document.documentElement.scrollWidth>innerWidth}));
  await page.screenshot({path:path.join(__dirname,tag+'-sync-setup.png')});
  await ctx.close();
  // 2) synced sister library: no Andrew leak
  ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true,
   userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36'});
  page=await ctx.newPage(); page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**open.spotify.com/**',r=>r.abort());
  await page.addInitScript(([lib,meta])=>{
    localStorage.setItem('activeListeningSyncedLibraryV1',JSON.stringify(lib));
    localStorage.setItem('activeListeningSyncedMetaV1',JSON.stringify(meta));
    localStorage.setItem('activeListeningWelcomeSeenV1','1');
    localStorage.setItem('activeListeningSpotifyClientId','saved-client-id');
  },[sisterLib,sisterMeta]);
  await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'load'});
  await page.waitForTimeout(800);
  await page.locator('.mainNav [data-main="library"]').click();
  await page.waitForTimeout(500);
  const library=await page.evaluate(()=>({text:document.body.textContent,
    likedLine:[...document.querySelectorAll('.systemLine button')].map(b=>b.textContent.trim()),
    overflowX:document.documentElement.scrollWidth>innerWidth}));
  const libraryCheck={likedLine:library.likedLine,
    sisterPlaylist:library.text.includes('Sister Dreamy Shower'),
    andrewLiked2163:library.text.includes('2163'),
    andrewPlaylistBrazilian:library.text.includes('Brazilian'),
    overflowX:library.overflowX};
  await page.screenshot({path:path.join(__dirname,tag+'-synced-library.png')});
  await page.locator('.mainNav [data-main="navigation"]').click();
  await page.waitForTimeout(400);
  const nav=await page.evaluate(()=>({text:document.body.textContent,
    overflowX:document.documentElement.scrollWidth>innerWidth}));
  const navCheck={spotifyLibrary:nav.text.includes('Spotify library'),
    sister:nav.text.includes('Sister'),counts:nav.text.includes('2 liked'),
    overflowX:nav.overflowX};
  await page.screenshot({path:path.join(__dirname,tag+'-synced-navigation.png')});
  await page.locator('[data-act="door"][data-id="spotifySync"]').click();
  await page.waitForTimeout(400);
  const syncedSheet=await page.evaluate(()=>({sheet:!!document.querySelector('.syncSheet'),
    clientValue:document.getElementById('syncClientId')?.value,
    disconnect:!!document.querySelector('[data-act="disconnectSpotify"]'),
    resync:document.body.textContent.includes('Resync library')}));
  await page.screenshot({path:path.join(__dirname,tag+'-synced-sheet.png')});
  await ctx.close();
  // 3) OAuth return: mocked token/API, restore Recommendations panel
  ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true,
   userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36'});
  page=await ctx.newPage(); page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**open.spotify.com/**',r=>r.abort());
  await page.route('**accounts.spotify.com/api/token',r=>r.fulfill({status:200,contentType:'application/json',
    body:JSON.stringify({access_token:'tok',expires_in:3600,scope:'user-library-read playlist-read-private playlist-read-collaborative playlist-modify-private playlist-modify-public'})}));
  await page.route('**api.spotify.com/v1/**',r=>{
    const u=r.request().url(); let body={};
    const track=(id,name,artistId,artist)=>({id,name,type:'track',artists:[{id:artistId,name:artist}],album:{name:'Album',release_date:'2024-01-01'}});
    if(u.endsWith('/v1/me')) body={id:'sister123',display_name:'Sister'};
    else if(u.includes('/v1/me/tracks')) body={total:1,next:null,items:[{track:track('sis1','Sister Song One','a1','Nova Voz')}]};
    else if(u.includes('/v1/me/playlists')) body={total:1,next:null,items:[{id:'sisterpl',name:'Sister Dreamy Shower'}]};
    else if(u.includes('/playlists/sisterpl/items')) body={total:1,next:null,items:[{item:track('sis1','Sister Song One','a1','Nova Voz')}]};
    else if(u.includes('/v1/artists?ids=')) body={artists:[{id:'a1',genres:['bossa nova','dream pop']}]};
    r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});
  });
  await page.addInitScript(()=>{
    if(sessionStorage.getItem('__seeded'))return; sessionStorage.setItem('__seeded','1');
    localStorage.setItem('activeListeningWelcomeSeenV1','1');
    localStorage.setItem('activeListeningSpotifyClientId','saved-client-id');
    sessionStorage.setItem('activeListeningSpotifyPkce',JSON.stringify({verifier:'v',state:'state123',clientId:'saved-client-id'}));
    sessionStorage.setItem('activeListeningSpotifyPending',JSON.stringify({
      action:'sync',
      journey:{name:'',vibes:{},genres:{},referenceIds:['sis1'],finalIds:[],addedRecIds:[],country:'',era:'',countries:{},eras:{},imageId:'',imageLabels:[],kicked:{},addedTabs:['song'],seenShelf:[],seenRec:[],startedAt:1},
      ui:{main:'build',view:{kind:'journey'},journeyOpen:true,tab:'song',songLayer:'filtered',recLens:'journey',lensRevealed:true,journeyReturnPanel:2,panel:2}}));
  });
  await page.goto('http://127.0.0.1:'+port+'/?code=abc&state=state123',{waitUntil:'load'});
  await page.waitForTimeout(2200);
  const returned=await page.evaluate(()=>({sheet:!!document.querySelector('.syncSheet'),
    result:document.body.textContent.includes('Synced · 1 liked'),
    recHead:document.querySelector('.recHead h3')?.textContent.trim(),
    scrollY:Math.round(scrollY),
    overflowX:document.documentElement.scrollWidth>innerWidth}));
  await page.screenshot({path:path.join(__dirname,tag+'-oauth-return-synced.png')});
  await ctx.close();
  results[tag]={welcome,setup,libraryCheck,navCheck,syncedSheet,returned,errors};
 }
 fs.writeFileSync(path.join(__dirname,'measurements.json'),JSON.stringify(results,null,1));
 console.log(JSON.stringify(results,null,1));
 await browser.close(); server.close();
})().catch(e=>{console.error(e);process.exit(1);});
