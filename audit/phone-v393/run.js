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
    // seed a reference, then scroll to recommendations panel
    await page.locator('.snapLayer1 .grid .card').first().click();
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      const r = document.querySelector('.snapRecs');
      window.scrollTo(0, r.offsetTop);
    });
    await page.waitForTimeout(500);
    // rec tap: highlight + buttons, not picked, no heart
    await page.locator('#recSection .card').first().click();
    await page.waitForTimeout(400);
    meas[w+'recTap'] = await page.evaluate(() => ({
      highlighted: !!document.querySelector('#recSection .cardWrap.sel .card.highlighted'),
      picked: !!document.querySelector('#recSection .cardWrap.sel .card.picked'),
      heart: !!document.querySelector('.likeHeart'),
      buttons: [...document.querySelectorAll('#recSection .cardWrap.sel [data-act]')]
        .map(b => b.dataset.act),
      addLabel: document.querySelector('#recSection .cardWrap.sel [data-act="cardLike"]')?.textContent.trim(),
      overflow: document.documentElement.scrollWidth - innerWidth,
    }));
    await page.screenshot({ path: `${out}/${w}x${h}-rec-tap.png` });
    // Play: mini bar, no modal, card buttons stay
    await page.locator('#recSection .cardWrap.sel [data-act="playSelected"]').click();
    await page.waitForTimeout(700);
    meas[w+'mini'] = await page.evaluate(() => {
      const m = document.querySelector('.miniPlayer');
      const r = m ? m.getBoundingClientRect() : null;
      const deal = document.querySelector('#recSection .dealRow');
      const dr = deal ? deal.getBoundingClientRect() : null;
      return {
        visible: !!m && !m.hidden,
        height: r ? Math.round(r.height) : 0,
        bottomGap: r ? Math.round(innerHeight - r.bottom) : -1,
        overlapsDealRow: !!(r && dr && r.top < dr.bottom && r.bottom > dr.top),
        modal: !!document.querySelector('.playerSheet,.sheetWrap.playerWrap'),
        cardButtonsStay: !!document.querySelector('#recSection .cardWrap.sel [data-act="cardLike"]'),
        aria: m ? m.getAttribute('aria-label') : '',
        embedH: Math.round(document.querySelector('.miniEmbed iframe,.miniEmbed .playerFrame')?.getBoundingClientRect().height || 0),
      };
    });
    await page.screenshot({ path: `${out}/${w}x${h}-mini-preview.png` });
    // explicit Add, then tap + retap untap; modal tab check
    await page.locator('#recSection .cardWrap.sel [data-act="cardLike"]').click();
    await page.waitForTimeout(400);
    const addedId = await page.evaluate(() =>
      document.querySelector('#recSection .card.picked')?.dataset.id);
    await page.locator('#recSection .card.picked').first().click();
    await page.waitForTimeout(300);
    await page.locator('#recSection .cardWrap.sel .card').click();
    await page.waitForTimeout(400);
    // close mini to reach Added/refresh row; add another rec so
    // the modal has a removable row for the banner check
    const close = page.locator('.miniPlayer [data-act="closePlayer"]');
    if (await close.count()) { await close.click(); await page.waitForTimeout(300); }
    await page.locator('#recSection .card:not(.picked)').nth(1).click();
    await page.waitForTimeout(300);
    await page.locator('#recSection .cardWrap.sel [data-act="cardLike"]').click();
    await page.waitForTimeout(400);
    await page.locator('#recSection [data-act="openAddedModal"]').click();
    await page.waitForTimeout(400);
    meas[w+'addedModal'] = await page.evaluate(id => ({
      tab: document.querySelector('.addedTab.on')?.dataset.tab,
      label: document.querySelector('.addedTab.on')?.textContent.trim(),
      tabs: [...document.querySelectorAll('.addedTab')].map(b => b.textContent.trim()),
      untappedRowPresent: [...document.querySelectorAll('.addedRow [data-act="addedRemove"]')]
        .some(b => b.dataset.id === id),
      heart: !!document.querySelector('.likeHeart'),
    }), addedId);
    await page.screenshot({ path: `${out}/${w}x${h}-added-modal.png` });
    // removed banner clears: remove a row if present, wait past timer
    const rm = page.locator('.addedRow [data-act="addedRemove"]').first();
    if (await rm.count()) {
      await rm.click(); await page.waitForTimeout(300);
      meas[w+'noticeShown'] = await page.evaluate(() => ({
        text: document.getElementById('notice').textContent,
        display: document.getElementById('notice').style.display,
      }));
      await page.waitForTimeout(3000);
      meas[w+'noticeCleared'] = await page.evaluate(() => ({
        text: document.getElementById('notice').textContent,
        display: document.getElementById('notice').style.display,
      }));
    }
    meas[w+'errors'] = errors;
    await page.close();
  }
  fs.writeFileSync(`${out}/measurements.json`, JSON.stringify(meas, null, 2));
  console.log(JSON.stringify(meas, null, 2));
  await browser.close();
})();
