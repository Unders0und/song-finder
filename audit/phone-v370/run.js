'use strict';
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
  const wc=page.locator('[data-act="welcomeContinue"]');
  if(await wc.count()) await wc.click();
  await page.waitForTimeout(400);
  await page.locator('[data-act="tab"][data-id="genre"]').click();
  await page.waitForTimeout(400);
  const before=await page.evaluate(()=>({
    sections:[...document.querySelectorAll('.branchHead span')].map(e=>e.textContent),
    overallExpanded:document.querySelector('.genreOverall')?.getAttribute('aria-expanded'),
    bubbles:document.querySelectorAll('.genreBubble').length,
    groups:[...document.querySelectorAll('.genreGroupHead')].map(e=>e.textContent),
    searchTop:Math.round(document.getElementById('genreSearch').getBoundingClientRect().top),
  }));
  await page.screenshot({path:path.join(__dirname,tag+'-genre-bubbles.png')});
  await page.locator('[data-hold="genre"][data-word="post-punk"]').first().click();
  await page.waitForTimeout(500);
  const after=await page.evaluate(()=>({
    yes:[...document.querySelectorAll('.genreBubble.yes')].map(e=>e.dataset.word),
    sizes:[...new Set([...document.querySelectorAll('.genreBubble:not(.small)')].map(e=>Math.round(e.getBoundingClientRect().width)))],
    small:[...document.querySelectorAll('.genreBubble.small')].map(e=>e.dataset.word),
    genreFilled:!!document.querySelector('.pillTab.tab-genre.hasContent.on'),
  }));
  await page.locator('[data-act="toggleGenreOverall"]').click();
  await page.waitForTimeout(400);
  const overall=await page.evaluate(()=>({
    expanded:document.querySelector('.genreOverall')?.getAttribute('aria-expanded'),
    bubbles:document.querySelectorAll('.genreBubble').length}));
  await page.screenshot({path:path.join(__dirname,tag+'-genre-overall-open.png')});
  results[tag]={before,after,overall,
   overflowX:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),
   footer:await page.evaluate(()=>document.querySelector('.note').textContent.trim()),errors};
  await ctx.close();
 }
 fs.writeFileSync(path.join(__dirname,'measurements.json'),JSON.stringify(results,null,1));
 console.log(JSON.stringify(results,null,1));
 await browser.close(); server.close();
})().catch(e=>{console.error(e);process.exit(1);});
