// Uitspeelscript oefening 3 – Band repareren: noodprop & combi-reparatie
module.exports = async (page, t) => {
  const c = async (a, w = 150) => { await page.click(`[data-act="${a}"]`); await page.waitForTimeout(w); };
  // animatiestap: klikken en wachten tot alle 3 herhalingen klaar zijn (teller verdwenen)
  const r = async (a, w = 450) => {
    await page.click(`[data-act="${a}"]`); await page.waitForTimeout(250);
    await page.waitForFunction(() => { const b = document.querySelector('#p3-rep'); return !b || b.style.display === 'none'; }, null, { timeout: 20000 });
    await page.waitForTimeout(w);
  };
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
  await r('t-zeep');
  await t.shot('lektest');
  // noodprop
  await page.click('[data-act="t-tang"]'); await page.waitForTimeout(1500); await t.shot('herhaling'); await page.waitForFunction(() => document.querySelector('#p3-rep').style.display === 'none', null, { timeout: 20000 }); await page.waitForTimeout(450); await r('t-ruimer'); await r('t-veter');
  await c('t-naald'); await r('n-23');
  await t.shot('naald');
  await r('u-recht');
  await c('t-mes'); await r('k-mm');
  await c('t-comp'); await r('p-23');
  await r('t-zeep');
  await t.overlap('advies');
  await t.shot('advies');
  await c('a-ok', 1600);
  // DEEL B – werkplaats
  await t.overlap('werkplaats');
  await r('t-krijt'); await r('t-kern'); await c('s-machine', 900);
  await t.shot('binnenkant');
  await c('i-ok', 300);
  await r('t-boor'); await r('t-ruw'); await r('t-zuig'); await r('t-voor');
  await r('t-vulk'); await r('t-dry'); await r('t-combi');
  await c('t-roller', 200); await r('r-mid');
  await t.overlap('combi');
  await t.shot('combi');
  await r('t-mes'); await c('t-ventiel', 700); await c('t-machine', 900);
  await c('t-pomp', 800); await r('t-balans'); await r('t-lek');
  await t.overlap('werkorder');
  await c('wo-ok', 400);
  await t.shot('werkorder');
};
