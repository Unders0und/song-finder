'use strict';
/* v3.5.2 baked Client ID: connect sheet has no setup, one tap to login. */
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('/tmp/domtest/node_modules/playwright-core');
const root=path.join(__dirname,'..','..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=http.createServer((req,res)=>{const url=decodeURIComponent(req.url.split('?')[0]);
 const file=path.join(root,url==='/'?'index.html':url);
 if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'});
 fs.createReadStream(file).pipe(res);});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const port=server.address().port;
 const browser=await chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome',args:['--no-sandbox']});
 const results={};
 for(const [w,h] of [[412,915],[390,844]]){
  const tag=w+'x'+h;
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true,
   userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36'});
  const page=await ctx.newPage(); const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**open.spotify.com/**',r=>r.abort());
  let authUrl='';
  await page.route('**accounts.spotify.com/authorize**',r=>{authUrl=r.request().url();r.abort();});
  await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'load'});
  await page.waitForTimeout(800);
  await page.screenshot({path:path.join(__dirname,tag+'-welcome.png')});
  await page.locator('[data-act="welcomeConnect"]').click();
  await page.waitForTimeout(400);
  const connect=await page.evaluate(()=>{const sh=document.querySelector('.syncSheet');
    return {sheet:!!sh,clientInput:!!document.getElementById('syncClientId'),
    clientIdText:sh?sh.textContent.includes('Client ID'):null,
    setupText:sh?sh.textContent.includes('Spotify for Developers'):null,
    connectBtn:sh?sh.textContent.includes('Connect Spotify & sync'):null,
    overflowX:document.documentElement.scrollWidth>innerWidth,
    footer:document.querySelector('.note').textContent.trim()};});
  await page.screenshot({path:path.join(__dirname,tag+'-connect-no-client-id.png')});
  await page.locator('[data-act="startSync"]').click();
  await page.waitForTimeout(800);
  const pkce=await page.evaluate(()=>{try{return JSON.parse(sessionStorage.getItem('activeListeningSpotifyPkce')||'null')}catch(e){return null}});
  results[tag]={connect,authClientId:authUrl?new URL(authUrl).searchParams.get('client_id'):null,
    authScopes:authUrl?new URL(authUrl).searchParams.get('scope'):null,
    pkceClientId:pkce&&pkce.clientId,errors};
  await ctx.close();
 }
 fs.writeFileSync(path.join(__dirname,'measurements.json'),JSON.stringify(results,null,1));
 console.log(JSON.stringify(results,null,1));
 await browser.close(); server.close();
})().catch(e=>{console.error(e);process.exit(1);});
