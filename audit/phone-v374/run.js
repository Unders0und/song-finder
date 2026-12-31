'use strict';
/* v3.7.4 Genre neutral + local proximity audit. Real touch taps:
   opening (no magnifier, search hidden, neutral same-size),
   tap indie rock in ROCK (near only there, Punk untouched),
   tap recommended bubble (keeps expanding same region),
   pull-down reveals search, scroll collapses. */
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
async function drag(cdp,x,y0,y1,steps=20,delay=16){
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:y0,id:1}]});
  for(let i=1;i<=steps;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y0+(y1-y0)*i/steps,id:1}]});await new Promise(r=>setTimeout(r,delay));}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
}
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
    await page.locator('[data-act="tab"][data-id="genre"]').click();
    await page.waitForTimeout(500);
    const cdp=await ctx.newCDPSession(page);
    const meas=()=>page.evaluate(()=>{
      const ts=document.querySelector('.tabScroll');
      const wrap=document.querySelector('.genreSearchWrap');
      const slide=document.querySelector('.genreSearchSlide');
      const bubbles=[...document.querySelectorAll('.genreBubble')];
      const near=bubbles.filter(b=>b.classList.contains('near'));
      return {
        searchOpen: wrap?wrap.classList.contains('open'):null,
        slideH: slide?Math.round(slide.getBoundingClientRect().height):null,
        magnifier: !!document.querySelector('.genreSearchHandle') ||
          document.body.textContent.includes('⌕'),
        bubbleSizes:[...new Set(bubbles.map(b=>Math.round(b.getBoundingClientRect().width)))],
        neutralFills:[...new Set(bubbles.filter(b=>!b.classList.contains('yes'))
          .map(b=>getComputedStyle(b).backgroundColor))],
        tintOrSmall: bubbles.some(b=>/tint-|\bsmall\b/.test(b.className)),
        near: near.map(b=>b.dataset.word+'<-'+b.dataset.nearTo+'@'+b.dataset.region),
        st: ts?Math.round(ts.scrollTop):null,
        overflowX: document.documentElement.scrollWidth>innerWidth,
      };
    });
    const r={opening:await meas()};
    await page.screenshot({path:path.join(__dirname,tag+'-genre-opening.png')});
    // Tap indie rock inside ROCK group (scroll it into view first)
    const indie=page.locator('[data-region="group:Rock"][data-word="indie rock"]').first();
    await indie.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
    let bb=await indie.boundingBox();
    await page.touchscreen.tap(bb.x+bb.width/2, bb.y+bb.height/2);
    await page.waitForTimeout(600);
    r.tapIndieRock=await meas();
    await page.screenshot({path:path.join(__dirname,tag+'-genre-tap-indie-rock.png')});
    // Tap recommended post-punk if present in Rock, else first near there
    let rec=page.locator('[data-region="group:Rock"].near[data-word="post-punk"]').first();
    if(!(await rec.count())) rec=page.locator('[data-region="group:Rock"].near').first();
    r.recommendedTapped=await rec.getAttribute('data-word');
    await rec.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
    bb=await rec.boundingBox();
    await page.touchscreen.tap(bb.x+bb.width/2, bb.y+bb.height/2);
    await page.waitForTimeout(600);
    r.tapRecommended=await meas();
    await page.screenshot({path:path.join(__dirname,tag+'-genre-tap-recommended.png')});
    // Pull down at top reveals search; scroll collapses
    await page.evaluate(()=>{document.querySelector('.tabScroll').scrollTop=0;
      scrollTo(0,window.__magnetic.panelOffsets()[1]);});
    await page.waitForTimeout(400);
    await drag(cdp,w/2,320,560); await page.waitForTimeout(700);
    r.pullDownReveal=await meas();
    await page.screenshot({path:path.join(__dirname,tag+'-genre-search-revealed.png')});
    await drag(cdp,w/2,560,240); await page.waitForTimeout(700);
    r.scrollCollapse=await meas();
    r.footer=await page.evaluate(()=>document.querySelector('.note').textContent.trim());
    r.errors=errors;
    results[tag]=r;
    await ctx.close();
  }
  fs.writeFileSync(path.join(__dirname,'measurements.json'),JSON.stringify(results,null,1));
  console.log(JSON.stringify(results,null,1));
  await browser.close(); server.close();
})().catch(e=>{console.error(e);process.exit(1);});
