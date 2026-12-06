// Renders both YouTube thumbnails (1280x720) to PNG.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  for (const t of ['overview', 'promo']) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
    await p.goto(require('url').pathToFileURL(path.join(__dirname, 'thumbs.html')).href + '?t=' + t);
    await p.waitForTimeout(600);
    await p.screenshot({ path: path.join(__dirname, `thumb-${t}.png`) });
    console.log('shot', t);
  }
  await b.close();
})();
