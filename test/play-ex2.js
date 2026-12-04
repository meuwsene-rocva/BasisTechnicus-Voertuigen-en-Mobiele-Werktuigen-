// Uitspeelscript oefening 2 – Bandencheck
module.exports = async (page, t) => {
  const c = async (a, w = 120) => { await page.click(`[data-act="${a}"]`); await page.waitForTimeout(w); };
  // bewuste fout 1: band kiezen zonder de meter op nul te zetten
  await c('w-LV');
  await c('meter');
  // LV
  await c('w-LV', 300);
  await c('twi-1'); // bewuste fout 2: meten op het TWI-nokje
  await c('groove-1'); await c('groove-2');
  await t.shot('meten');
  await c('groove-4');
  await t.overlap('lv-gemeten');
  await t.shot('lv-gemeten');
  await c('j-afkeur'); await c('c-hoog'); await c('i-geen', 1000);
  // RV
  await c('w-RV', 300);
  await c('groove-1'); await c('groove-3'); await c('groove-4');
  await c('j-goed'); await c('c-norm');
  await c('damage');
  await t.shot('rv-reparatie');
  await c('r-combi', 1000);
  // LA
  await c('w-LA', 300);
  await c('groove-4'); await c('groove-2'); await c('groove-1');
  await c('j-afkeur'); await c('c-uitl'); await c('i-geen', 1000);
  // RA
  await c('w-RA', 300);
  await c('groove-1'); await c('groove-2'); await c('groove-4');
  await t.overlap('ra-gemeten');
  await c('j-advies'); await c('c-laag'); await c('damage'); await c('r-verv', 1000);
  // controle na montage
  for (const a of ['m-ventiel', 'm-monteer', 'm-balans', 'm-lek']) await c(a);
  await t.overlap('werkorder');
  await t.shot('werkorder');
  await c('sign', 1300);
};
