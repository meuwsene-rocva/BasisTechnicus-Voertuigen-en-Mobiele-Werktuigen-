// Uitspeelscript oefening 3 – Band repareren: noodprop & combi-reparatie
module.exports = async (page, t) => {
  const c = async (a, w = 150) => { await page.click(`[data-act="${a}"]`); await page.waitForTimeout(w); };
  // DEEL A – veiligheid (bewuste fout 1: vest vóór alarmlichten)
  await c('vest');
  await c('alarm'); await c('vest'); await c('deur-r'); await c('koffer');
  await t.overlap('weg');
  await t.shot('weg');
  await c('d-5', 900); // bewuste fout 2: driehoek veel te dichtbij
  await c('d-40', 1700);
  // lek beoordelen
  await c('schroef'); await t.overlap('zones');
  await c('z-loopvlak', 1200);
  await c('t-zeep', 1200);
  await t.shot('lektest');
  // noodprop
  await c('t-tang', 1100); await c('t-ruimer', 1500); await c('t-veter', 700);
  await c('t-naald'); await c('n-23', 900);
  await t.shot('naald');
  await c('u-recht', 700);
  await c('t-mes'); await c('k-mm', 900);
  await c('t-comp'); await c('p-23', 1100);
  await c('t-zeep', 1200);
  await t.overlap('advies');
  await t.shot('advies');
  await c('a-ok', 1600);
  // DEEL B – werkplaats
  await t.overlap('werkplaats');
  await c('t-krijt', 800); await c('t-kern', 1000); await c('s-machine', 900);
  await t.shot('binnenkant');
  await c('i-ok', 300);
  await c('t-boor', 1100); await c('t-ruw', 1100); await c('t-zuig', 900); await c('t-voor', 1000);
  await c('t-vulk', 900); await c('t-dry', 1100); await c('t-combi', 1100);
  await c('t-roller', 200); await c('r-mid', 1200);
  await t.overlap('combi');
  await t.shot('combi');
  await c('t-mes', 900); await c('t-ventiel', 700); await c('t-machine', 900);
  await c('t-pomp', 800); await c('t-balans', 1200); await c('t-lek', 1100);
  await t.overlap('werkorder');
  await c('wo-ok', 400);
  await t.shot('werkorder');
};
