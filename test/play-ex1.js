// Uitspeelscript oefening 1 – Veilig een wiel wisselen
module.exports = async (page, t) => {
  const c = async (a, w = 250) => { await page.click(`[data-act="${a}"]`); await page.waitForTimeout(w); };
  // Fase A – PBM (bewuste fout 1: ring + horloge)
  await c('pbm-sieraad');
  await c('pbm-schoen'); await c('pbm-handschoen'); await c('pbm-bril');
  await t.overlap('pbm'); await t.shot('pbm');
  await c('pbm-klaar', 400);
  // Fase B – borgen
  await c('interieur');
  await t.overlap('handrem'); await t.shot('handrem');
  await c('tool-blokken'); await c('blok-RA');
  await c('tool-wielsleutel'); await c('wiel');
  await c('tool-krik'); await t.overlap('krik-kandidaten'); await t.shot('krik-kandidaten');
  await c('krik-punt');
  await c('krik-pomp', 1100);
  await c('tool-assteun'); await t.overlap('assteun'); await c('steunpunt', 300);
  await t.shot('opgekrikt');
  await c('tool-wielsleutel'); await c('wiel', 800);
  await c('tool-reservewiel'); await c('wiel', 800);
  await c('tool-hand'); await c('wiel', 1300);
  // kruislings licht aandraaien
  await c('tool-wielsleutel');
  await c('bout-0'); await c('bout-1'); // bewuste fout 2: naastgelegen bout
  await c('bout-2'); await c('bout-4'); await t.overlap('kruis'); await t.shot('kruislings');
  await c('bout-1'); await c('bout-3', 1200);
  await c('krik-pomp', 1500);
  await c('tool-moment'); await c('wiel', 300);
  await t.overlap('moment'); await t.shot('moment');
  await c('nm-120', 1200);
  for (const b of [0, 2, 4, 1, 3]) await c('bout-' + b, 300);
  await page.waitForTimeout(1100);
  await t.overlap('advies'); await t.shot('advies');
  await c('adv-k50', 1200);
};
