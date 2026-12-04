// Uitspeelscript oefening 5 – remmen
module.exports = async (page, t) => {
  const c = async (s, w = 250) => { await page.click(`[data-act="${s}"]`); await page.waitForTimeout(w); };
  // Fase 1: bewuste fout (OK-onderdeel), daarna de 2 gebreken
  await c('p-leiding');
  await c('p-stofhoes');
  await t.overlap('inspectie');
  await c('p-slang', 1200);
  await t.shot('inspectie');
  // Fase 2: eerst foute meetplek, dan juist meten
  await c('m-rand');
  await c('m-vlak');
  for (let i = 0; i < 8; i++) await c('c-m1', 60);
  for (let i = 0; i < 6; i++) await c('c-m01', 60);
  await t.shot('meten');
  await t.overlap('meten');
  await c('j-een');
  await c('j-beide', 1000);
  await c('b-75');
  await c('b-25', 500);
  // Fase 3: stappenplan
  await c('t-spuit'); await c('p-reservoir', 900);
  await c('t-ratel'); await c('p-bouten', 900);
  await c('h-slang');
  await c('h-haak', 1200);
  await c('p-blokken', 1100);
  await t.shot('klauw-opgehangen');
  await t.overlap('fase3');
  await c('t-perslucht'); await c('p-drager');
  await c('t-reiniger'); await c('p-drager', 400);
  await c('t-kopervet'); await c('p-pennen');
  await c('t-remvet'); await c('p-pennen', 400);
  await c('t-terug'); await c('p-klauw', 1100);
  await t.shot('zuiger-terug');
  await c('t-blokken'); await c('p-drager', 1100);
  await c('t-moment'); await c('p-klauw', 1200);
  await c('z-ja', 400);
  await c('e-pomp', 1000);
  await t.shot('werkorder');
  await c('w-ok', 1500);
};
