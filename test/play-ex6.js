// Uitspeelscript oefening 6 (praktijkexamen). Maakt bewust 2 fouten (OK-onderdeel aantikken, scanner aansluiten met draaiende motor)
// en speelt daarna alles goed uit: 9/9 gebreken, OBD en werkorder -> 100 - 2x3 = 94%.
module.exports = async (page, t) => {
  const c = async (act, wait = 120) => { await page.click(`[data-act="${act}"]`); await page.waitForTimeout(wait); };
  await c('start');
  // 1. Vooraanzicht
  await c('p-hlR');                 // bewuste fout: koplamp rechts is in orde
  await c('lights');
  await c('spray', 1000);
  await c('p-hlL'); await c('p-wipL'); await c('p-star');
  await t.shot('voor');
  await t.overlap('voor');
  // 2. Achteraanzicht
  await c('tab-rear'); await c('lights'); await c('lights'); await c('brake');
  await c('p-tlR');
  await t.overlap('achter');
  await t.shot('achter');
  // 3. Interieur + OBD
  await c('tab-int'); await c('p-belt'); await c('p-obd');
  await c('obd-connect');           // bewuste fout: motor draait nog
  await c('ign-off'); await c('obd-connect'); await c('ign-on'); await c('obd-read');
  await t.overlap('obd');
  await t.shot('obd');
  for (let q = 0; q < 4; q++) await c(`obd-q${q}-0`);
  // 4. Motorruimte & onderkant
  await c('tab-eng'); await c('p-plug3'); await c('p-hose');
  await t.overlap('motor');
  await t.shot('motor');
  await c('sub-under'); await c('p-tie');
  await c('tyre-LV'); await c('judge-ok'); await c('tyre-RV'); await c('judge-bad');
  await t.overlap('onder');
  await t.shot('onder');
  // Inspectie afronden + werkorder
  await c('finish-insp', 300);
  for (let r = 0; r < 9; r++) {
    await c('wo-loc-0'); await c('wo-find-0'); await c('wo-adv-0', 850);
    if (r === 4) await t.shot('werkorder');
  }
  await c('wo-submit', 600);
};
