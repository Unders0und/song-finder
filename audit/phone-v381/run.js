'use strict';
/* v3.8.1 Popular in your library + not-in-library shade on
   Vibes / Region/Era / Name (mirroring Genre), Based on your
   picks still on top of every tab. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('/tmp/domtest/node_modules/playwright-core');
const root = path.join(__dirname, '..', '..');
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css',
  '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json', '.png':'image/png' };
const server = http.createServer((req,res)=>{
  const url=decodeURIComponent(req.url.split('?')[0]);
  const file=path.join(root, url==='/'?'index.html':url);
  if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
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
    const wc=page.locator('[data-act="welcomeContinue"]');
    if(await wc.count()) await wc.click();
    await page.waitForTimeout(400);
    const cards=page.locator('.snapLayer1 .grid .card');
    await cards.nth(0).click(); await page.waitForTimeout(350);
    await cards.nth(1).click(); await page.waitForTimeout(350);
    const rec=page.locator('#recSection .card').first();
    await rec.scrollIntoViewIfNeeded(); await rec.click(); await page.waitForTimeout(350);
    const add=page.locator('#recSection .cardWrap.sel [data-act="cardLike"]');
    if(await add.count()) await add.click();
    await page.waitForTimeout(500);
    const meas=()=>page.evaluate(()=>{
      const panel=document.querySelector('.tabPanel');
      const sec=sel=>{const el=document.querySelector(sel);
        return el?[...el.querySelectorAll('.genreBubble,.chip')]
          .map(e=>e.dataset.word||e.textContent.trim()):[];};
      return {
        tab:document.body.dataset.journeyTab,
        panelHeads:[...document.querySelectorAll('.tabPanel .branchHead span,.tabPanel .genreGroupHead')]
          .map(e=>e.textContent.trim()).slice(0,10),
        based:sec('.basedSec'),
        popular:sec('.popularSec'),
        popularExternal:[...document.querySelectorAll('.popularSec .external')]
          .map(e=>e.dataset.word||e.textContent.trim()),
        external:[...document.querySelectorAll('.tabPanel .external')]
          .map(e=>e.dataset.word||e.textContent.trim()).slice(0,16),
        externalShade:(()=>{const e=document.querySelector('.tabPanel .chip.external');
          return e?getComputedStyle(e).backgroundColor:null;})(),
        overflowX:document.documentElement.scrollWidth>innerWidth,
      };
    });
    const r={};
    for(const tab of ['vibes','genre','region','name']){
      await page.locator('[data-act="tab"][data-id="'+tab+'"]').click();
      await page.waitForTimeout(500);
      await page.evaluate(()=>{const ts=document.querySelector('.tabScroll'); if(ts) ts.scrollTop=0;});
      await page.waitForTimeout(250);
      r[tab]=await meas();
      await page.screenshot({path:path.join(__dirname,tag+'-'+tab+'.png')});
    }
    r.footer=await page.evaluate(()=>document.querySelector('.note').textContent.trim());
    r.errors=errors;
    results[tag]=r;
    await ctx.close();
  }
  fs.writeFileSync(path.join(__dirname,'measurements.json'),JSON.stringify(results,null,1));
  console.log(JSON.stringify(results,null,1));
  await browser.close(); server.close();
})().catch(e=>{console.error(e);process.exit(1);});
