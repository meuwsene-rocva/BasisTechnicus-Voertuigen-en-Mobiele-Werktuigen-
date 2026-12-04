module.exports = async (page, t) => {
  const c = async (a, w = 150) => { const h = await page.$(`[data-act="${a}"] .hit`); await page.click(h ? `[data-act="${a}"] .hit` : `[data-act="${a}"]`); await page.waitForTimeout(w); };
  await c('pbm-x1'); // bewuste fout
  await c('pbm-ok1'); await c('pbm-ok2'); await c('pbm-ok3');
  await c('dyn'); // bewuste fout: onderdeel in orde
  await c('pos'); await c('beugel'); await c('riem');
  await t.overlap('inspectie'); await t.shot('inspectie');
  await c('inspDone');
  await c('k-a10'); // bewuste fout
  await c('k-v20', 300); await c('s-v'); await c('s-com');
  await c('neg', 300); // omgekeerd
  await page.waitForTimeout(1800);
  await c('pos'); await c('neg', 300);
  await t.overlap('rustspanning'); await t.shot('rustspanning');
  await c('r-ok');
  await c('key', 300); await c('key', 300);
  await t.shot('laadspanning');
  await c('l-ok');
  await c('neg', 400); await c('pos', 400); await c('clean'); await c('pos', 400); await c('neg', 400);
  for (const ci of [0, 1, 2]) await c(`wo-${ci}-ok`);
  await t.shot('werkorder');
};
