// Testharnas: node test/run.js <N> [--shots]
// Opent oefening-N-*.html (los) én index.html?oefening=N, speelt test/play-exN.js volledig uit,
// controleert JS-fouten, overlappende SVG-teksten en maakt screenshots (tablet + laptop).
const { chromium } = require('/tmp/pw/node_modules/playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const N = process.argv[2];
const SHOTS = path.join(ROOT, 'test', 'shots');
fs.mkdirSync(SHOTS, { recursive: true });
const file = fs.readdirSync(ROOT).find(f => f.startsWith(`oefening-${N}-`) && f.endsWith('.html'));
if (!file) { console.error('Geen bestand voor oefening', N); process.exit(1); }
const play = require(path.join(__dirname, `play-ex${N}.js`));

async function overlapCheck(page) {
  return page.evaluate(() => {
    const texts = Array.from(document.querySelectorAll('#wp-stage svg text')).filter(t => {
      const cs = getComputedStyle(t); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
      let p = t; while (p && p.tagName !== 'svg') { const c = getComputedStyle(p); if (c.display === 'none' || +c.opacity === 0 || c.visibility === 'hidden') return false; p = p.parentElement; }
      const r = t.getBoundingClientRect(); return r.width > 0 && r.height > 0 && t.textContent.trim();
    });
    const boxes = texts.map(t => ({ t: t.textContent.trim().slice(0, 30), r: t.getBoundingClientRect() }));
    const out = [];
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i].r, b = boxes[j].r;
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 2 && oy > 2 && ox * oy > 0.15 * Math.min(a.width * a.height, b.width * b.height)) out.push(`"${boxes[i].t}" × "${boxes[j].t}"`);
    }
    return out;
  });
}

(async () => {
  const browser = await chromium.launch();
  let failed = false;
  const variants = [
    { name: 'los-tablet-landscape', url: `file://${ROOT}/${file}`, vp: { width: 1024, height: 768 }, touch: true },
    { name: 'los-tablet-portrait', url: `file://${ROOT}/${file}?embed=true`, vp: { width: 768, height: 1024 }, touch: true },
    { name: 'menu-laptop', url: fs.existsSync(path.join(ROOT, 'test', `_menu-${N}.html`)) && !process.argv.includes('--full') ? `file://${ROOT}/test/_menu-${N}.html?oefening=${N}` : `file://${ROOT}/index.html?oefening=${N}`, vp: { width: 1366, height: 800 }, touch: false },
  ];
  for (const v of variants) {
    const ctx = await browser.newContext({ viewport: v.vp, hasTouch: v.touch, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    page.on('dialog', d => d.dismiss());
    await page.goto(v.url);
    await page.waitForSelector('#wp-intro-start, #wp-stage *', { timeout: 15000 });
    if (await page.$('#wp-intro-start')) {
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(SHOTS, `ex${N}-${v.name}-intro.png`), fullPage: true });
      await page.click('#wp-intro-start');
      await page.waitForSelector('#wp-stage *', { timeout: 15000 });
    }
    await page.waitForTimeout(500);
    const ov0 = await overlapCheck(page);
    await page.screenshot({ path: path.join(SHOTS, `ex${N}-${v.name}-start.png`), fullPage: true });
    const snaps = [];
    const ctxObj = {
      shot: async (label) => { await page.screenshot({ path: path.join(SHOTS, `ex${N}-${v.name}-${label}.png`), fullPage: true }); },
      overlap: async (label) => { const o = await overlapCheck(page); if (o.length) snaps.push(`[${label}] ` + o.join('; ')); },
      variant: v.name,
    };
    try {
      await play(page, ctxObj);
      await page.waitForSelector('#wp-res-title', { timeout: 8000 });
      const score = await page.textContent('#wp-res-score');
      const errors = await page.textContent('#wp-errors');
      await ctxObj.shot('result');
      console.log(`✔ ${v.name}: uitgespeeld, score ${score}, fouten ${errors}`);
      if (await page.$('#wp-res-cert')) {
        await page.click('#wp-res-cert');
        await page.fill('#wp-cert-name-in', 'Test Student');
        await ctxObj.shot('certificaat');
        await page.emulateMedia({ media: 'print' });
        await page.pdf({ path: path.join(SHOTS, `ex${N}-${v.name}-certificaat.pdf`), landscape: true, format: 'A4', printBackground: true });
        await page.emulateMedia({ media: 'screen' });
        console.log('  certificaat + PDF gemaakt');
      }
    } catch (e) {
      failed = true; console.log(`✘ ${v.name}: ${e.message.split('\n')[0]}`);
      await ctxObj.shot('FAIL');
    }
    if (ov0.length) snaps.unshift('[start] ' + ov0.join('; '));
    if (snaps.length) { console.log('  ⚠ overlappende SVG-teksten:\n   ' + snaps.join('\n   ')); }
    if (errs.length) { failed = true; console.log('  ✘ JS-fouten:\n   ' + errs.join('\n   ')); }
    if (v.name.includes('portrait')) {
      const embedOk = await page.evaluate(() => document.body.classList.contains('embed') && getComputedStyle(document.querySelector('footer')).display === 'none');
      if (!embedOk) { failed = true; console.log('  ✘ embed-modus verbergt footer niet'); }
    }
    const hscroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (hscroll) console.log('  ⚠ horizontale scroll op ' + v.name);
    await ctx.close();
  }
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
