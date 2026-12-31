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
  const before=await page.evaluate(()=>{
    const bubbles=[...document.querySelectorAll('.genreBubble:not(.small)')];
    const firstRowY=Math.round(bubbles[0].getBoundingClientRect().top);
    const inFirstRow=bubbles.filter(b=>Math.abs(b.getBoundingClientRect().top-firstRowY)<2).length;
    const tabs=document.querySelector('.pillWrap').getBoundingClientRect();
    const search=document.getElementById('genreSearch').getBoundingClientRect();
    return {bubbleSize:Math.round(bubbles[0].getBoundingClientRect().width),
      inFirstRow, tabsBottom:Math.round(tabs.bottom), searchTop:Math.round(search.top),
      searchGap:Math.round(search.top-tabs.bottom),
      setupText:document.querySelector('.snapLayer0').textContent.trim(),
      setupRow:!!document.querySelector('.setupRow'),
      nearBefore:document.querySelectorAll('.genreBubble.near').length};
  });
  await page.screenshot({path:path.join(__dirname,tag+'-genre-before-tap.png')});
  await page.locator('[data-hold="genre"][data-word="post-punk"]').first().click();
  await page.waitForTimeout(600);
  const after=await page.evaluate(()=>({
    yes:[...document.querySelectorAll('.genreBubble.yes')].map(e=>e.dataset.word),
    near:[...document.querySelectorAll('.genreBubble.near')].map(e=>e.dataset.word+'<-'+e.dataset.nearTo),
    nearSmall:[...document.querySelectorAll('.genreBubble.near.small')].map(e=>e.dataset.word),
    genreFilled:!!document.querySelector('.pillTab.tab-genre.hasContent.on'),
    searchStillUnderTabs:document.getElementById('genreSearch').previousElementSibling.classList.contains('pillWrap'),
  }));
  await page.screenshot({path:path.join(__dirname,tag+'-genre-after-tap.png')});
  // scroll genre panel: search must stay put under tabs
  await page.evaluate(()=>{document.querySelector('.tabScroll').scrollTop=600;});
  await page.waitForTimeout(300);
  const scrolled=await page.evaluate(()=>({
    searchTop:Math.round(document.getElementById('genreSearch').getBoundingClientRect().top),
    tabsBottom:Math.round(document.querySelector('.pillWrap').getBoundingClientRect().bottom)}));
  await page.screenshot({path:path.join(__dirname,tag+'-genre-scrolled.png')});
  results[tag]={before,after,scrolled,
   overflowX:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),
   footer:await page.evaluate(()=>document.querySelector('.note').textContent.trim()),errors};
  await ctx.close();
 }
 fs.writeFileSync(path.join(__dirname,'measurements.json'),JSON.stringify(results,null,1));
 console.log(JSON.stringify(results,null,1));
 await browser.close(); server.close();
})().catch(e=>{console.error(e);process.exit(1);});
