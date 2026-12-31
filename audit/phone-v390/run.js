const { chromium } = require('/tmp/domtest/node_modules/playwright-core');
const fs=require('fs'), path=require('path');
(async()=>{
 const exe=fs.readdirSync(process.env.HOME+'/.cache/ms-playwright').filter(d=>d.startsWith('chromium-'))[0];
 const browser=await chromium.launch({executablePath:`${process.env.HOME}/.cache/ms-playwright/${exe}/chrome-linux64/chrome`,args:['--no-sandbox']});
 const out=__dirname, meas={};
 for(const [w,h] of [[412,915],[390,844]]){
  const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[]; page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('file://'+path.join(__dirname,'../../index.html'));
  await page.waitForTimeout(600);
  // dismiss welcome if present
  const cont=page.locator('[data-act="welcomeContinue"],[data-act="welcomeSkip"]').first();
  if(await cont.count()){await cont.click(); await page.waitForTimeout(400);}
  // tap like a reference card, tap liked for buttons, Kick
  await page.locator('.snapLayer1 .grid .card').first().click();
  await page.waitForTimeout(300);
  const picked=page.locator('.snapLayer1 .grid .card.picked').first();
  meas[w+'pickedHeart']=await page.locator('.likeHeart').count();
  await picked.click(); await page.waitForTimeout(200);
  await page.locator('[data-act="cardKick"]').click(); await page.waitForTimeout(400);
  meas[w+'kick']=await page.evaluate(()=>({sheet:!!document.querySelector('.kickSheet'),
    neverFirst:document.body.textContent.indexOf('Never')<document.body.textContent.indexOf('Where does it belong?'),
    genres:document.querySelectorAll('[data-act="kickGenre"]').length,
    vibes:document.querySelectorAll('[data-act="kickVibe"]').length,
    overflow:document.documentElement.scrollWidth-innerWidth}));
  await page.screenshot({path:`${out}/${w}x${h}-kick.png`});
  await page.locator('[data-act="kickUndo"]').click(); await page.waitForTimeout(300);
  // Added modal reference context
  await page.locator('.snapLayer1 [data-act="openAddedModal"]').click(); await page.waitForTimeout(300);
  meas[w+'addedRef']=await page.evaluate(()=>({tab:document.querySelector('.addedTab.on')?.dataset.tab,
    rows:document.querySelectorAll('.seedRow').length,
    removes:document.querySelectorAll('[data-act="seedRemove"]').length}));
  await page.screenshot({path:`${out}/${w}x${h}-added-reference.png`});
  await page.locator('[data-act="addedModalTab"][data-tab="added"]').click(); await page.waitForTimeout(200);
  meas[w+'addedTab']=await page.evaluate(()=>document.querySelector('.addedTab.on')?.dataset.tab);
  await page.screenshot({path:`${out}/${w}x${h}-added-added.png`});
  await page.mouse.click(10,10); await page.waitForTimeout(200);
  // hold a rec card -> kick
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  await page.waitForTimeout(500);
  const card=page.locator('#recSection .card').first();
  const box=await card.boundingBox();
  if(box){ await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2); }
  // touchscreen tap is quick; use dispatch pointer hold via CDP-ish mouse down
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await page.mouse.down(); await page.waitForTimeout(700); await page.mouse.up();
  await page.waitForTimeout(400);
  meas[w+'holdKick']=await page.evaluate(()=>!!document.querySelector('.kickSheet'));
  await page.screenshot({path:`${out}/${w}x${h}-hold-kick.png`});
  meas[w+'errors']=errors;
  await page.close();
 }
 fs.writeFileSync(out+'/measurements.json',JSON.stringify(meas,null,2));
 console.log(JSON.stringify(meas,null,2));
 await browser.close();
})();
