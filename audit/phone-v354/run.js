'use strict';
/* v3.5.4 all tabs visible, filled content, no +/counters/dots. */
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
  await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'load'});
  await page.waitForTimeout(700);
  await page.locator('[data-act="welcomeContinue"]').click();
  await page.waitForTimeout(400);
  await page.evaluate(()=>document.querySelector('.snapLayer1').scrollIntoView());
  await page.waitForTimeout(400);
  const tabs0=await page.evaluate(()=>[...document.querySelectorAll('.pillBar .pillTab')].map(e=>e.dataset.id+':'+e.className));
  await page.screenshot({path:path.join(__dirname,tag+'-all-tabs-empty.png')});
  /* seed a song, state a vibe + genre: those tabs fill */
  await page.locator('.snapLayer1 .grid .card:not(.picked)').first().click();
  await page.waitForTimeout(300);
  await page.locator('[data-act="tab"][data-id="vibes"]').click();
  await page.waitForTimeout(300);
  await page.locator('[data-hold="vibe"][data-word="Dark"]').click();
  await page.waitForTimeout(300);
  await page.locator('[data-act="tab"][data-id="genre"]').click();
  await page.waitForTimeout(300);
  await page.locator('[data-hold="genre"][data-word="Alternative rock"]').click();
  await page.waitForTimeout(300);
  await page.locator('[data-act="tab"][data-id="song"]').click();
  await page.waitForTimeout(400);
  await page.evaluate(()=>document.querySelector('.snapLayer1').scrollIntoView());
  await page.waitForTimeout(400);
  const tabs1=await page.evaluate(()=>[...document.querySelectorAll('.pillBar .pillTab')].map(e=>({
    id:e.dataset.id,cls:e.className,bg:getComputedStyle(e).backgroundColor,
    shadow:getComputedStyle(e).boxShadow,w:Math.round(e.getBoundingClientRect().width)})));
  const pillY=await page.evaluate(()=>Math.round(document.querySelector('.pillBar').getBoundingClientRect().top));
  await page.screenshot({path:path.join(__dirname,tag+'-all-tabs-filled.png')});
  /* Song chip strip untouched: tap Song while on Song unfolds */
  await page.locator('[data-act="tab"][data-id="song"]').click();
  await page.waitForTimeout(400);
  const strip=await page.evaluate(()=>[...document.querySelectorAll('.seg.wide.unfolded button')].map(e=>e.textContent.trim()));
  await page.screenshot({path:path.join(__dirname,tag+'-song-strip.png')});
  results[tag]={tabs0,tabs1,strip,
   plus:await page.evaluate(()=>!!document.querySelector('[data-act="addTabMenu"]')),
   pillY,
   overflowX:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),
   footer:await page.evaluate(()=>document.querySelector('.note').textContent.trim()),errors};
  await ctx.close();
 }
 fs.writeFileSync(path.join(__dirname,'measurements.json'),JSON.stringify(results,null,1));
 console.log(JSON.stringify(results,null,1));
 await browser.close(); server.close();
})().catch(e=>{console.error(e);process.exit(1);});
