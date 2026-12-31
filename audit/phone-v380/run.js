'use strict';
/* v3.8.0 Based on your picks audit: pick reference seeds + add a
   recommendation, then Genre/Vibes/Region/Name top sections,
   Popular in your library merged, external darkwave beside goth,
   recommended bubble tap turns YES (no untap). */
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
    // Pick two reference seeds + add one recommendation.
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
      const based=document.querySelector('.basedSec');
      return {
        tab:document.body.dataset.journeyTab,
        basedHead:based?based.querySelector('.branchHead span')?.textContent:null,
        basedItems:based?[...based.querySelectorAll('.genreBubble,.chip')]
          .map(e=>e.dataset.word||e.textContent.trim()):[],
        basedRecommended:based?[...based.querySelectorAll('[data-recommended]')]
          .map(e=>e.dataset.word||e.textContent.trim()):[],
        panelHeads:[...document.querySelectorAll('.tabPanel .branchHead span,.tabPanel .genreGroupHead')]
          .map(e=>e.textContent.trim()).slice(0,8),
        popularOverall:panel?panel.textContent.includes('Popular overall'):null,
        external:[...document.querySelectorAll('.genreBubble.external')]
          .map(e=>e.dataset.word).slice(0,12),
        overflowX:document.documentElement.scrollWidth>innerWidth,
      };
    });
    const r={};
    for(const tab of ['genre','vibes','region','name']){
      await page.locator('[data-act="tab"][data-id="'+tab+'"]').click();
      await page.waitForTimeout(500);
      await page.evaluate(()=>{const ts=document.querySelector('.tabScroll'); if(ts) ts.scrollTop=0;});
      await page.waitForTimeout(250);
      r[tab]=await meas();
      await page.screenshot({path:path.join(__dirname,tag+'-'+tab+'-based.png')});
    }
    // Genre: tap goth, darkwave must appear near it in same region.
    await page.locator('[data-act="tab"][data-id="genre"]').click();
    await page.waitForTimeout(500);
    const goth=page.locator('.genreBubble[data-word="goth"]').first();
    r.gothFound=await goth.count()>0;
    if(r.gothFound){
      await goth.scrollIntoViewIfNeeded(); await page.waitForTimeout(350);
      let bb=await goth.boundingBox();
      await page.touchscreen.tap(bb.x+bb.width/2, bb.y+bb.height/2);
      await page.waitForTimeout(600);
      r.afterGoth=await page.evaluate(()=>({
        gothYes:[...document.querySelectorAll('.genreBubble[data-word="goth"].yes')].length,
        darkwave:[...document.querySelectorAll('.genreBubble[data-word="darkwave"]')]
          .map(e=>({region:e.dataset.region,near:e.classList.contains('near'),
            external:e.classList.contains('external'),yes:e.classList.contains('yes')})),
      }));
      await page.screenshot({path:path.join(__dirname,tag+'-genre-goth-darkwave.png')});
      // Tap recommended darkwave: must turn YES, synthetic click must not untap.
      const dw=page.locator('.genreBubble[data-word="darkwave"][data-recommended]').first();
      r.darkwaveRecommended=await dw.count()>0;
      if(r.darkwaveRecommended){
        await dw.scrollIntoViewIfNeeded(); await page.waitForTimeout(350);
        bb=await dw.boundingBox();
        await page.touchscreen.tap(bb.x+bb.width/2, bb.y+bb.height/2);
        await page.waitForTimeout(900);
        r.afterDarkwaveTap=await page.evaluate(()=>({
          darkwaveYes:!!document.querySelector('.genreBubble[data-word="darkwave"].yes'),
        }));
        await page.screenshot({path:path.join(__dirname,tag+'-genre-darkwave-yes.png')});
      }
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
