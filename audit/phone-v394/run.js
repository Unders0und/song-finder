const { chromium } = require('/tmp/domtest/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
(async () => {
  const exe = fs.readdirSync(process.env.HOME + '/.cache/ms-playwright')
    .filter(d => d.startsWith('chromium-'))[0];
  const browser = await chromium.launch({
    executablePath: `${process.env.HOME}/.cache/ms-playwright/${exe}/chrome-linux64/chrome`,
    args: ['--no-sandbox'] });
  const out = __dirname, meas = {};
  for (const [w, h] of [[412, 915], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const errors = []; page.on('pageerror', e => errors.push(String(e)));
    await page.goto('file://' + path.join(__dirname, '../../index.html'));
    await page.waitForTimeout(600);
    const cont = page.locator('[data-act="welcomeContinue"],[data-act="welcomeSkip"]').first();
    if (await cont.count()) { await cont.click(); await page.waitForTimeout(400); }
    await page.locator('.snapLayer1 .grid .card').first().click();
    await page.waitForTimeout(400);
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.snapRecs').offsetTop));
    await page.waitForTimeout(500);
    await page.locator('#recSection .card').first().click();
    await page.waitForTimeout(400);
    await page.locator('#recSection .cardWrap.sel [data-act="playSelected"]').click();
    await page.waitForTimeout(700);
    meas[w+'mini'] = await page.evaluate(() => {
      const r = s => { const e = document.querySelector(s);
        if (!e) return null; const b = e.getBoundingClientRect();
        return { top: Math.round(b.top), bottom: Math.round(b.bottom),
          height: Math.round(b.height), width: Math.round(b.width),
          fromBottom: Math.round(innerHeight - b.bottom) }; };
      const mini = r('.miniPlayer'), nav = r('.mainNav'),
            deal = r('#recSection .dealRow');
      const dealBtn = document.querySelector('#recSection .dealRow .dealBtn');
      const db = dealBtn ? dealBtn.getBoundingClientRect() : null;
      const hit = db ? document.elementFromPoint(db.left + db.width/2, db.top + db.height/2) : null;
      return { mini, nav, deal,
        coversNav: !!(mini && nav && mini.top <= nav.top && mini.bottom >= nav.bottom && mini.width >= nav.width),
        overlapsDealRow: !!(mini && deal && mini.top < deal.bottom - 1),
        dealTappable: !!(hit && (hit === dealBtn || dealBtn.contains(hit))),
        modal: !!document.querySelector('.playerSheet,.sheetWrap.playerWrap'),
        cardButtonsStay: !!document.querySelector('#recSection .cardWrap.sel [data-act="cardLike"]'),
        playHidden: !document.querySelector('#recSection .cardWrap.sel [data-act="playSelected"]'),
        playerActive: document.body.classList.contains('playerActive'),
        topBarHidden: (() => { const e = document.querySelector('.recHead');
          return !!e && getComputedStyle(e).visibility === 'hidden'; })(),
        pillBarHidden: (() => { const e = document.querySelector('.pillWrap');
          return !!e && getComputedStyle(e).visibility === 'hidden'; })(),
        overflow: document.documentElement.scrollWidth - innerWidth };
    });
    await page.screenshot({ path: `${out}/${w}x${h}-mini-preview.png` });
    meas[w+'errors'] = errors;
    await page.close();
  }
  fs.writeFileSync(`${out}/measurements.json`, JSON.stringify(meas, null, 2));
  console.log(JSON.stringify(meas, null, 2));
  await browser.close();
})();
