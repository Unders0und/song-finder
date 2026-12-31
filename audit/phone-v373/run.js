'use strict';
/* v3.7.3 Genre scroll + hidden search audit. Real CDP touch drags
   from multiple starts: bubble, gap, heading, tabs; pull-down
   reveal, scroll collapse, handle tap, bottom edge to recs. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('/tmp/domtest/node_modules/playwright-core');
const root = path.join(__dirname, '..', '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript',
  '.css': 'text/css', '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(root, url === '/' ? 'index.html' : url);
  if (!file.startsWith(root) || !fs.existsSync(file) ||
      fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end(); return;
  }
  res.writeHead(200, { 'content-type':
    mime[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
async function drag(cdp, x, y0, y1, steps = 20, delay = 16) {
  await cdp.send('Input.dispatchTouchEvent',
    { type: 'touchStart', touchPoints: [{ x, y: y0, id: 1 }] });
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove',
      touchPoints: [{ x, y: y0 + (y1 - y0) * i / steps, id: 1 }] });
    await new Promise(r => setTimeout(r, delay));
  }
  await cdp.send('Input.dispatchTouchEvent',
    { type: 'touchEnd', touchPoints: [] });
}
async function dragX(cdp, x0, x1, y, steps = 20, delay = 16) {
  await cdp.send('Input.dispatchTouchEvent',
    { type: 'touchStart', touchPoints: [{ x: x0, y, id: 1 }] });
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove',
      touchPoints: [{ x: x0 + (x1 - x0) * i / steps, y, id: 1 }] });
    await new Promise(r => setTimeout(r, delay));
  }
  await cdp.send('Input.dispatchTouchEvent',
    { type: 'touchEnd', touchPoints: [] });
}
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await chromium.launch({
    executablePath: process.env.HOME +
      '/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome',
    args: ['--no-sandbox'] });
  const results = {};
  for (const [w, h] of [[412, 915], [390, 844], [360, 740]]) {
    const tag = w + 'x' + h;
    const ctx = await browser.newContext({ viewport: { width: w, height: h },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 ' +
        'Chrome/126 Mobile Safari/537.36' });
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.route('**open.spotify.com/**', r => r.abort());
    await page.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'load' });
    await page.waitForTimeout(700);
    const wc = page.locator('[data-act="welcomeContinue"]');
    if (await wc.count()) await wc.click();
    await page.waitForTimeout(400);
    await page.locator('[data-act="tab"][data-id="genre"]').click();
    await page.waitForTimeout(500);
    const cdp = await ctx.newCDPSession(page);
    const meas = () => page.evaluate(() => {
      const ts = document.querySelector('.tabScroll');
      const wrap = document.querySelector('.genreSearchWrap');
      const slide = document.querySelector('.genreSearchSlide');
      const bubble = document.querySelector('.genreBubble');
      return { y: Math.round(scrollY),
        off: window.__magnetic.panelOffsets(),
        st: ts ? Math.round(ts.scrollTop) : null,
        sh: ts ? ts.scrollHeight : null,
        ch: ts ? ts.clientHeight : null,
        bubbleTouchAction: bubble
          ? getComputedStyle(bubble).touchAction : null,
        searchOpen: wrap ? wrap.classList.contains('open') : null,
        slideH: slide ? Math.round(slide.getBoundingClientRect().height) : null,
        tab: document.body.dataset.journeyTab };
    });
    const reset = async () => {
      await page.evaluate(() => {
        document.querySelector('.tabScroll').scrollTop = 0;
        scrollTo(0, window.__magnetic.panelOffsets()[1]); });
      await page.waitForTimeout(350);
    };
    const r = { start: await meas() };
    await page.screenshot({ path: path.join(__dirname,
      tag + '-genre-hidden-search.png') });
    // 1. Drag up starting ON a bubble.
    const bb = await page.locator('.genreBubble').first().boundingBox();
    await drag(cdp, bb.x + bb.width / 2, bb.y + bb.height / 2,
      bb.y - 260);
    await page.waitForTimeout(600);
    r.bubbleDrag = await meas();
    await page.screenshot({ path: path.join(__dirname,
      tag + '-genre-scrolled.png') });
    // 2. Drag up starting in a gap / heading area.
    await reset();
    await drag(cdp, 24, 300, 60);
    await page.waitForTimeout(600);
    r.gapDrag = await meas();
    // 3. Drag down back to top, then pull down to reveal search.
    await reset();
    await drag(cdp, w / 2, 320, 560);
    await page.waitForTimeout(700);
    r.pullDownReveal = await meas();
    await page.screenshot({ path: path.join(__dirname,
      tag + '-genre-search-revealed.png') });
    // 4. Scrolling the list collapses it again.
    await drag(cdp, w / 2, 560, 240);
    await page.waitForTimeout(700);
    r.scrollCollapse = await meas();
    // 5. Handle tap toggles.
    await reset();
    const hb = await page.locator('.genreSearchHandle').boundingBox();
    await page.touchscreen.tap(hb.x + hb.width / 2, hb.y + hb.height / 2);
    await page.waitForTimeout(500);
    r.handleTapOpen = await meas();
    const hb2 = await page.locator('.genreSearchHandle').boundingBox();
    await page.touchscreen.tap(hb2.x + hb2.width / 2,
      hb2.y + hb2.height / 2);
    await page.waitForTimeout(500);
    r.handleTapClose = await meas();
    // 6. Tabs drag scrolls interior first.
    await reset();
    await drag(cdp, w / 2, 45, 5, 8, 16);
    await page.waitForTimeout(600);
    r.tabsDrag = await meas();
    // 7. Bottom edge drag up -> Recommendations, swipe back.
    await page.evaluate(() => {
      const ts = document.querySelector('.tabScroll');
      ts.scrollTop = ts.scrollHeight;
      scrollTo(0, window.__magnetic.panelOffsets()[1]); });
    await page.waitForTimeout(350);
    await drag(cdp, w / 2, 500, 250);
    await page.waitForTimeout(900);
    r.bottomEdgeToRecs = await meas();
    await drag(cdp, w / 2, 300, 600);
    await page.waitForTimeout(900);
    r.recsSwipeBack = await meas();
    // 8. Horizontal swipe switches tab.
    await reset();
    await dragX(cdp, w - 60, 60, 450);
    await page.waitForTimeout(800);
    r.horizontalTabSwipe = await meas();
    r.footer = await page.evaluate(() =>
      document.querySelector('.note').textContent.trim());
    r.overflowX = await page.evaluate(() =>
      document.documentElement.scrollWidth > innerWidth);
    r.errors = errors;
    results[tag] = r;
    await ctx.close();
  }
  fs.writeFileSync(path.join(__dirname, 'measurements.json'),
    JSON.stringify(results, null, 1));
  console.log(JSON.stringify(results, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
