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
    // pick a reference seed so Based appears
    await page.locator('.snapLayer1 .grid .card').first().click();
    await page.waitForTimeout(400);
    const tabs = await page.evaluate(() =>
      [...document.querySelectorAll('.pillBar .pillTab')].map(e => e.dataset.id));
    await page.locator('[data-act="tab"][data-id="region"]').click();
    await page.waitForTimeout(500);
    meas[w+'region'] = await page.evaluate(() => ({
      tabs: [...document.querySelectorAll('.pillBar .pillTab')].map(e => e.dataset.id),
      heads: [...document.querySelectorAll('.branchHead span')].map(e => e.textContent),
      eraChips: document.querySelectorAll('[data-hold="era"]').length,
      yearChips: document.querySelectorAll('[data-hold="year"]').length,
      overflow: document.documentElement.scrollWidth - innerWidth }));
    await page.screenshot({ path: `${out}/${w}x${h}-region.png` });
    await page.locator('[data-act="tab"][data-id="year"]').click();
    await page.waitForTimeout(500);
    await page.locator('[data-hold="year"][data-word="1984"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.locator('[data-hold="year"][data-word="1984"]').click();
    await page.waitForTimeout(500);
    meas[w+'year'] = await page.evaluate(() => ({
      heads: [...document.querySelectorAll('.branchHead span')].map(e => e.textContent).slice(0,6),
      specificYears: document.querySelectorAll('[data-hold="year"]').length,
      decades: document.querySelectorAll('[data-hold="era"]').length,
      y1984yes: document.querySelector('[data-hold="year"][data-word="1984"]').classList.contains('yes'),
      yearTabFilled: !!document.querySelector('.pillTab.tab-year.hasContent.on'),
      countryChips: document.querySelectorAll('[data-hold="country"]').length,
      lenses: [...document.querySelectorAll('.lensBar .lensPill:not(.lensGhost)')].map(e => e.dataset.id),
      overflow: document.documentElement.scrollWidth - innerWidth }));
    await page.screenshot({ path: `${out}/${w}x${h}-year.png` });
    meas[w+'tabs'] = tabs;
    meas[w+'errors'] = errors;
    await page.close();
  }
  fs.writeFileSync(`${out}/measurements.json`, JSON.stringify(meas, null, 2));
  console.log(JSON.stringify(meas, null, 2));
  await browser.close();
})();
