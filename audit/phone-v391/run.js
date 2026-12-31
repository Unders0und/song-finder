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
    // pick a reference song so Based on your picks has material
    await page.locator('.snapLayer1 .grid .card').first().click();
    await page.waitForTimeout(300);
    await page.locator('[data-act="tab"][data-id="vibes"]').click();
    await page.waitForTimeout(400);
    meas[w + 'opening'] = await page.evaluate(() => ({
      heads: [...document.querySelectorAll('.tabPanel .branchHead span')]
        .map(e => e.textContent),
      bubbles: document.querySelectorAll('.vibeBubble').length,
      sizes: [...new Set([...document.querySelectorAll('.vibeBubble')]
        .map(e => Math.round(e.getBoundingClientRect().width)))],
      chillExternal: !!document.querySelector('.vibeBubble.external[data-word="chill"]'),
      hazyExternal: !!document.querySelector('.vibeBubble.external[data-word="hazy"]'),
      popularChill: !!document.querySelector('.popularSec [data-word="chill"]'),
      overflow: document.documentElement.scrollWidth - innerWidth,
    }));
    await page.screenshot({ path: `${out}/${w}x${h}-vibes-opening.png` });
    // tap dreamy in Energy -> proximity local
    await page.evaluate(() => {
      const g = [...document.querySelectorAll('.genreGroup')]
        .find(x => x.querySelector('.genreGroupHead').textContent === 'ENERGY');
      g.scrollIntoView({ block: 'start' });
      g.querySelector('[data-word="dreamy"]').click();
    });
    await page.waitForTimeout(400);
    meas[w + 'tapDreamy'] = await page.evaluate(() => {
      const g = label => [...document.querySelectorAll('.genreGroup')]
        .find(x => x.querySelector('.genreGroupHead').textContent === label);
      const energy = g('ENERGY'), mood = g('MOOD');
      return {
        dreamyYes: energy.querySelector('[data-word="dreamy"]').classList.contains('yes'),
        chillNear: !!energy.querySelector('[data-word="chill"].near'),
        hazyNear: !!energy.querySelector('[data-word="hazy"].near'),
        moodNear: mood.querySelectorAll('.near').length,
      };
    });
    await page.evaluate(() => {
      const g = [...document.querySelectorAll('.genreGroup')]
        .find(x => x.querySelector('.genreGroupHead').textContent === 'ENERGY');
      g.scrollIntoView({ block: 'start' });
    });
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${out}/${w}x${h}-vibes-tap-dreamy.png` });
    // tap recommended chill -> keeps expanding
    await page.evaluate(() => {
      const g = [...document.querySelectorAll('.genreGroup')]
        .find(x => x.querySelector('.genreGroupHead').textContent === 'ENERGY');
      g.querySelector('[data-word="chill"]').click();
    });
    await page.waitForTimeout(400);
    meas[w + 'tapChill'] = await page.evaluate(() => {
      const g = [...document.querySelectorAll('.genreGroup')]
        .find(x => x.querySelector('.genreGroupHead').textContent === 'ENERGY');
      return {
        chillYes: g.querySelector('[data-word="chill"]').classList.contains('yes'),
        mellowNear: !!g.querySelector('[data-word="mellow"].near'),
        liminalNear: !!g.querySelector('[data-word="liminal"].near'),
      };
    });
    await page.evaluate(() => {
      const g = [...document.querySelectorAll('.genreGroup')]
        .find(x => x.querySelector('.genreGroupHead').textContent === 'ENERGY');
      g.scrollIntoView({ block: 'start' });
    });
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${out}/${w}x${h}-vibes-tap-chill.png` });
    meas[w + 'errors'] = errors;
    await page.close();
  }
  fs.writeFileSync(out + '/measurements.json', JSON.stringify(meas, null, 2));
  console.log(JSON.stringify(meas, null, 2));
  await browser.close();
})();
