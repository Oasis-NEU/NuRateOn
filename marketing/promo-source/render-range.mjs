// node render-range.mjs <fps> <fromFrame> <toFrame>: re-render part of the frames.
import { chromium } from 'playwright-core';
const [fps, from, to] = process.argv.slice(2).map(Number);
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await p.goto('file://' + process.cwd() + '/index.html');
await p.evaluate(() => window.ready);
for (let i = from; i <= to; i++) {
  await p.evaluate(x => window.render(x), i / fps);
  await p.screenshot({ path: `frames/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
}
await b.close();
