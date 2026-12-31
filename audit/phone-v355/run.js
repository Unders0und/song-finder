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
  await page.locator('[data-act="welcomeContinue"]').click();
  await page.waitForTimeout(400);
  // seed one reference
  await page.evaluate(()=>document.querySelector('.snapLayer1').scrollIntoView());
  await page.waitForTimeout(300);
  await page.locator('.snapLayer1 .grid .card:not(.picked)').first().click();
  await page.waitForTimeout(400);
  // recommendations: tap first card -> buttons, not picked
  await page.evaluate(()=>document.querySelector('#recSection').scrollIntoView());
  await page.waitForTimeout(500);
  await page.locator('#recSection .card').first().click();
  await page.waitForTimeout(400);
  const recTap=await page.evaluate(()=>({
    picked:document.querySelectorAll('#recSection .card.picked').length,
    buttons:[...document.querySelectorAll('#recSection .cardWrap.sel button')].map(b=>b.textContent.trim()),
  }));
  await page.screenshot({path:path.join(__dirname,tag+'-rec-buttons.png')});
  // retap unselects/dismisses
  await page.locator('#recSection .cardWrap.sel .card').click();
  await page.waitForTimeout(300);
  const afterRetap=await page.evaluate(()=>({
    sel:!!document.querySelector('#recSection .cardWrap.sel'),
    picked:document.querySelectorAll('#recSection .card.picked').length}));
  // tap + explicit Add
  await page.locator('#recSection .card').first().click(); await page.waitForTimeout(300);
  await page.locator('#recSection .cardWrap.sel [data-act="cardLike"]').click(); await page.waitForTimeout(400);
  const afterAdd=await page.evaluate(()=>document.querySelectorAll('#recSection .card.picked').length);
  // Added sheet no Done, backdrop close
  await page.locator('#recSection [data-act="openAddedSheet"]').click(); await page.waitForTimeout(400);
  const addedSheet=await page.evaluate(()=>({
    rows:document.querySelectorAll('.addedRow').length,
    done:[...document.querySelectorAll('.addedSheet button')].some(b=>b.textContent.trim()==='Done')}));
  await page.screenshot({path:path.join(__dirname,tag+'-added-sheet-no-done.png')});
  await page.mouse.click(20,60); await page.waitForTimeout(400);
  const addedClosed=await page.evaluate(()=>!document.querySelector('.addedSheet'));
  // final: Reference beside End journey
  await page.locator('.mainNav [data-main="build"]').click(); await page.waitForTimeout(600);
  const finalRow=await page.evaluate(()=>{
    const row=document.querySelector('#finalWrap .finalEndRow');
    return row?[...row.querySelectorAll('button')].map(b=>({act:b.dataset.act,text:b.textContent.trim(),
      x:Math.round(b.getBoundingClientRect().x),w:Math.round(b.getBoundingClientRect().width),
      h:Math.round(b.getBoundingClientRect().height)})):null;});
  await page.screenshot({path:path.join(__dirname,tag+'-final-reference-end.png')});
  await page.locator('#finalWrap [data-act="openReferenceSheet"]').click(); await page.waitForTimeout(400);
  const refSheet=await page.evaluate(()=>({
    rows:document.querySelectorAll('.referenceSheet .seedRow').length,
    done:[...document.querySelectorAll('.referenceSheet button')].some(b=>b.textContent.trim()==='Done')}));
  await page.screenshot({path:path.join(__dirname,tag+'-reference-sheet-no-done.png')});
  await page.mouse.click(20,60); await page.waitForTimeout(400);
  const refClosed=await page.evaluate(()=>!document.querySelector('.referenceSheet'));
  results[tag]={recTap,afterRetap,afterAdd,addedSheet,addedClosed,finalRow,refSheet,refClosed,
   overflowX:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),
   footer:await page.evaluate(()=>document.querySelector('.note').textContent.trim()),errors};
  await ctx.close();
 }
 fs.writeFileSync(path.join(__dirname,'measurements.json'),JSON.stringify(results,null,1));
 console.log(JSON.stringify(results,null,1));
 await browser.close(); server.close();
})().catch(e=>{console.error(e);process.exit(1);});
