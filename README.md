# Oefenwerkplaats Onderhoud – Basistechnicus Voertuigen en Mobiele Werktuigen

Interactieve micro-oefengames voor **MBO niveau 2 – Basistechnicus Voertuigen en Mobiele Werktuigen** (KD 23441, certificaat C0229, kerntaak **B1-K1 Onderhoud**) in de huisstijl van **MBO College Westpoort (ROC van Amsterdam)**.

| # | Oefening | Bestand |
|---|---|---|
| – | Totaalbestand met keuzemenu | `index.html` |
| 1 | Veilig een wiel wisselen | `oefening-1-wielwissel.html` |
| 2 | Bandencheck: meten & beslissen | `oefening-2-bandencheck.html` |
| 3 | Band repareren: noodprop & combi-reparatie | `oefening-3-band-proppen.html` |
| 4 | Vloeistoffencheck onder de motorkap | `oefening-4-vloeistoffen.html` |
| 5 | Laadsysteem meten met de multimeter | `oefening-5-laadsysteem.html` |
| 6 | Remblokken vervangen & remschijf meten | `oefening-6-remmen.html` |
| 7 | Praktijkexamen: inspectieronde + werkorder (certificaat ≥ 80%) | `oefening-7-praktijkexamen.html` |

## Gebruik in Canvas
Elk HTML-bestand is volledig zelfstandig (Tailwind via CDN, inline SVG en JavaScript). Je kunt ze op twee manieren gebruiken:
- Embedden via een `<iframe>`. De oefening herkent de iframe vanzelf en ondersteunt ook `?embed=true`. In die modus worden de footer en de menuknoppen verborgen.
- Het HTML-bestand rechtstreeks uploaden naar Canvas-bestanden.

`index.html?oefening=3` opent direct oefening 3 binnen het totaalbestand.

## Ontwikkelen
```
src/core.js, src/core.css        gedeelde runtime (shell, checklist, feedback, certificaat)
src/exercises/exN-*.js           de afzonderlijke oefeningen
python3 build.py                 bouwt index.html + oefening-N-*.html
node test/run.js N               speelt oefening N automatisch uit (Playwright) en maakt screenshots
```
De waarden zijn indicatief en ontleend aan het lesmateriaal. Volg in de praktijk altijd het fabrieksvoorschrift.
