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
    const cdp = await page.context().newCDPSession(page);
    const touch = async (type, x, y) => cdp.send('Input.dispatchTouchEvent',
      { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    const drag = async (x0, y0, x1, y1, steps=12, holdMid=false) => {
      await touch('touchStart', x0, y0);
      for (let i = 1; i <= steps; i++) {
        await touch('touchMove', x0 + (x1-x0)*i/steps, y0 + (y1-y0)*i/steps);
        await page.waitForTimeout(40);
        if (holdMid && i === steps) await page.waitForTimeout(250);
      }
    };
    await page.goto('file://' + path.join(__dirname, '../../index.html'));
    await page.waitForTimeout(600);
    const cont = page.locator('[data-act="welcomeContinue"],[data-act="welcomeSkip"]').first();
    if (await cont.count()) { await cont.click(); await page.waitForTimeout(400); }
    await page.locator('.snapLayer1 .grid .card').first().click();
    await page.waitForTimeout(300);
    await page.locator('[data-act="tab"][data-id="vibes"]').click();
    await page.waitForTimeout(400);
    await page.evaluate(() => document.querySelector('[data-word="dreamy"]').click());
    await page.waitForTimeout(400);
    // Rest cycle: drag left across tabs, hold mid-drag for screenshot
    await drag(w*0.75, 320, w*0.75-122, 320, 12, true);
    meas[w+'cycleMid'] = await page.evaluate(() => ({
      highlight: document.querySelector('.pillTab.swipeTarget')?.dataset.id,
      open: document.querySelector('.pillTab.on')?.dataset.id,
      restCycling: !!document.querySelector('.pillBar.restCycling'),
      panelVibes: !!document.querySelector('[data-hold="vibe"]'),
      overflow: document.documentElement.scrollWidth - innerWidth,
    }));
    await page.screenshot({ path: `${out}/${w}x${h}-tab-cycle-mid.png` });
    await touch('touchEnd', w*0.75-122, 320);
    await page.waitForTimeout(500);
    meas[w+'cycleLock'] = await page.evaluate(() => ({
      open: document.querySelector('.pillTab.on')?.dataset.id,
      restCycling: !!document.querySelector('.pillBar.restCycling'),
    }));
    // Back to Vibes, swipe down (finger up from pill bar) to recs
    await page.locator('[data-act="tab"][data-id="vibes"]').click();
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      const ts = document.querySelector('.tabScroll');
      ts.scrollTop = ts.scrollHeight;
    });
    await page.waitForTimeout(300);
    await drag(w/2, 620, w/2, 300, 14);
    await touch('touchEnd', w/2, 300);
    await page.waitForTimeout(700);
    meas[w+'vibesLens'] = await page.evaluate(() => ({
      recLens: document.body.dataset.recLens,
      lensMode: document.querySelector('.lensBar')?.dataset.mode,
      header: document.querySelector('.recHead h3')?.textContent.trim(),
      tintVibes: !!document.querySelector('.recLensBody.tint-vibes'),
      scrollY: Math.round(scrollY),
      recTop: Math.round(document.querySelector('.snapRecs').getBoundingClientRect().top),
    }));
    await page.screenshot({ path: `${out}/${w}x${h}-swipe-vibes-lens.png` });
    // Back up to Reference, Genre tab (no material) -> ALL revealed
    await drag(w/2, 300, w/2, 620, 14);
    await touch('touchEnd', w/2, 620);
    await page.waitForTimeout(700);
    await page.locator('[data-act="tab"][data-id="genre"]').click();
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      const ts = document.querySelector('.tabScroll');
      ts.scrollTop = ts.scrollHeight;
    });
    await page.waitForTimeout(300);
    await drag(w/2, 620, w/2, 300, 14);
    await touch('touchEnd', w/2, 300);
    await page.waitForTimeout(700);
    meas[w+'genreNoLens'] = await page.evaluate(() => ({
      recLens: document.body.dataset.recLens,
      lensMode: document.querySelector('.lensBar')?.dataset.mode,
      header: document.querySelector('.recHead h3')?.textContent.trim(),
    }));
    meas[w+'errors'] = errors;
    await page.close();
  }
  fs.writeFileSync(`${out}/measurements.json`, JSON.stringify(meas, null, 2));
  console.log(JSON.stringify(meas, null, 2));
  await browser.close();
})();
