// node render.mjs stills t1 t2 ...   |   node render.mjs frames <fps> <seconds>
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
const [mode, ...args] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await p.goto('file://' + process.cwd() + '/index.html');
await p.evaluate(() => window.ready);
if (mode === 'stills') {
  mkdirSync('stills', { recursive: true });
  for (const t of args) { await p.evaluate(x => window.render(x), Number(t)); await p.screenshot({ path: `stills/t${t}.png` }); }
} else {
  const fps = Number(args[0]); const secs = Number(args[1]);
  mkdirSync('frames', { recursive: true });
  for (let i = 0; i < fps * secs; i++) {
    await p.evaluate(x => window.render(x), i / fps);
    await p.screenshot({ path: `frames/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
    if (i % 300 === 0) console.log('frame', i);
  }
}
await b.close();
