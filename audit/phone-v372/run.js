'use strict';
/* v3.7.2 Genre panel scrolling audit (Andrew: "It's not scrolling").
   Real CDP touch drags, not programmatic scrollTop: bubbles, search
   bar, tabs, bottom-edge overscroll to Recommendations, swipe back,
   horizontal tab swipe, tap YES / hold NO, search focus. */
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
      const search = document.getElementById('genreSearch');
      return { y: Math.round(scrollY),
        off: window.__magnetic.panelOffsets(),
        st: ts ? Math.round(ts.scrollTop) : null,
        sh: ts ? ts.scrollHeight : null,
        ch: ts ? ts.clientHeight : null,
        touchAction: ts ? getComputedStyle(ts).touchAction : null,
        searchTop: search
          ? Math.round(search.getBoundingClientRect().top) : null,
        tabsBottom: Math.round(document.querySelector('.pillWrap')
          .getBoundingClientRect().bottom),
        tab: document.body.dataset.journeyTab };
    });
    const r = { start: await meas() };
    await page.screenshot({ path: path.join(__dirname,
      tag + '-genre-top.png') });
    // 1. Drag up on the bubbles: native interior scroll.
    await drag(cdp, w / 2, 500, 200);
    await page.waitForTimeout(600);
    r.bubbleDrag = await meas();
    await page.screenshot({ path: path.join(__dirname,
      tag + '-genre-scrolled.png') });
    // 2. Drag down on the bubbles: back toward the top.
    await drag(cdp, w / 2, 250, 550);
    await page.waitForTimeout(600);
    r.bubbleDragDown = await meas();
    // 3. Drag starting on the search bar (was a dead zone).
    await page.evaluate(() => {
      document.querySelector('.tabScroll').scrollTop = 0; });
    await drag(cdp, w / 2, r.start.searchTop + 24, r.start.searchTop - 176);
    await page.waitForTimeout(600);
    r.searchDrag = await meas();
    // 4. Drag starting on the tabs: interior first, not a jump to recs.
    await page.evaluate(() => {
      document.querySelector('.tabScroll').scrollTop = 0; });
    await drag(cdp, w / 2, 40, 40 - 200 < 0 ? 5 : 40, 5, 16)
      .catch(() => {});
    await page.evaluate(() => {
      document.querySelector('.tabScroll').scrollTop = 0;
      scrollTo(0, window.__magnetic.panelOffsets()[1]); });
    await page.waitForTimeout(300);
    await drag(cdp, w / 2, 45, 5, 8, 16);
    await page.waitForTimeout(600);
    r.tabsDragSmall = await meas();
    // 5. Bottom edge: fresh drag up overscrolls to Recommendations.
    await page.evaluate(() => {
      const ts = document.querySelector('.tabScroll');
      ts.scrollTop = ts.scrollHeight;
      scrollTo(0, window.__magnetic.panelOffsets()[1]); });
    await page.waitForTimeout(300);
    await drag(cdp, w / 2, 500, 250);
    await page.waitForTimeout(800);
    r.bottomOverscrollToRecs = await meas();
    await page.screenshot({ path: path.join(__dirname,
      tag + '-recommendations.png') });
    // 6. Swipe down from Recommendations back to Reference.
    await drag(cdp, w / 2, 300, 600);
    await page.waitForTimeout(800);
    r.recsSwipeBack = await meas();
    // 7. Horizontal swipe on bubbles switches tab (pan-y must not eat it).
    await page.evaluate(() => {
      document.querySelector('.tabScroll').scrollTop = 0;
      scrollTo(0, window.__magnetic.panelOffsets()[1]); });
    await page.waitForTimeout(300);
    await dragX(cdp, w - 60, 60, 450);
    await page.waitForTimeout(800);
    r.horizontalTabSwipe = await meas();
    // Back to Genre for tap/hold/search checks.
    await page.locator('[data-act="tab"][data-id="genre"]').click();
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      document.querySelector('.tabScroll').scrollTop = 0;
      scrollTo(0, window.__magnetic.panelOffsets()[1]); });
    await page.waitForTimeout(300);
    // 8. Tap a bubble = YES.
    const bubble = page.locator('[data-hold="genre"][data-word="post-punk"]')
      .first();
    const bb = await bubble.boundingBox();
    await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2);
    await page.waitForTimeout(600);
    r.tapYes = await page.evaluate(() =>
      [...document.querySelectorAll('.genreBubble.yes')]
        .map(e => e.dataset.word));
    // 9. Search tap still focuses.
    const sb = await page.locator('#genreSearch').boundingBox();
    await page.touchscreen.tap(sb.x + 60, sb.y + sb.height / 2);
    await page.waitForTimeout(400);
    r.searchFocus = await page.evaluate(() =>
      document.activeElement && document.activeElement.id);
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
