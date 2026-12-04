// Uitspeelscript oefening 3 – Vloeistoffencheck onder de motorkap
module.exports = async (page, t) => {
  const c = async (act, wait = 150) => { await page.click(`[data-act="${act}"]`); await page.waitForTimeout(wait); };
  // bewuste fout: peilstok trekken vóór de meetvoorwaarden
  await c('dipstick');
  await c('level'); await c('key'); await c('wait', 1100);
  // peilstokprocedure, met bewuste fout: direct aflezen
  await c('dipstick', 700);
  await t.shot('peilstok-vuil');
  await t.overlap('peilstok-vuil');
  await c('read');
  await c('cloth', 950);
  await c('dipstick', 650);
  await c('dipstick', 700);
  await c('read', 200);
  await t.overlap('peilstok-film');
  await t.shot('peilstok-aflezen');
  await c('dip-justmin', 700);
  // olieconditie
  await c('oilcap', 600);
  await t.overlap('vuldop');
  await c('cond-water', 300);
  // valstrik: dop expansievat openen
  await c('coolcap', 300);
  await c('cooltank', 200);
  await t.overlap('koel');
  await c('cool-ok', 200);
  await c('brake', 200);
  await t.overlap('rem');
  await c('brake-min', 200);
  await c('washer', 200);
  await c('wash-winter', 300);
  // bijvullen, met bewuste fout: koelvloeistof in remreservoir
  await c('b-cool'); await c('brake', 200);
  await c('b-brake'); await c('brake', 900);
  await c('b-oil'); await c('oilcap', 500);
  await c('pour', 300); await c('pour', 800);
  await t.overlap('bijvullen');
  await t.shot('bijvullen');
  await c('pour-done', 300);
  await c('b-wwin'); await c('washer', 900);
  // rapportage
  await t.overlap('rapport');
  await t.shot('rapport');
  for (const k of ['oil', 'cool', 'brake', 'wash']) await c(`rep-${k}-ok`, 150);
};
