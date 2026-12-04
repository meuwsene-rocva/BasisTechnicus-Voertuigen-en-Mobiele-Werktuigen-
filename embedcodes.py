#!/usr/bin/env python3
"""Genereert Canvas-iframe-embedcodes voor alle oefeningen (embedcodes.md + embedcodes.html)."""
import pathlib, re, html

ROOT = pathlib.Path(__file__).parent
BASE = "https://meuwsene-rocva.github.io/BasisTechnicus-Voertuigen-en-Mobiele-Werktuigen-/"

items = [("Totaalbestand – Oefenwerkplaats Onderhoud (keuzemenu)", "index.html", 900)]
for f in sorted(ROOT.glob("oefening-*.html"), key=lambda p: int(p.name.split("-")[1])):
    t = re.search(r"<title>(.*?) – MBO College Westpoort</title>", f.read_text(encoding="utf8")).group(1)
    n = f.name.split("-")[1]
    items.append(("Oefening %s – %s" % (n, t), f.name, 1000 if "praktijkexamen" in f.name else 900))

def code(title, fn, h):
    return ('<iframe src="%s%s?embed=true" title="%s" width="100%%" height="%d" '
            'style="border:0; max-width:100%%; border-radius:12px;" '
            'allow="fullscreen; autoplay" allowfullscreen loading="lazy"></iframe>') % (BASE, fn, html.escape(title, quote=True), h)

md = ["# Canvas-embedcodes – Oefenwerkplaats Onderhoud (BTVMW niveau 2)", "",
      "Plak een code in Canvas via **Bewerken → HTML-editor (</>)** in een pagina of opdracht.", ""]
for title, fn, h in items:
    md += ["## " + title, "", "Directe link: " + BASE + fn, "", "```html", code(title, fn, h), "```", ""]
(ROOT / "embedcodes.md").write_text("\n".join(md), encoding="utf8")

doc = ['<html><head><meta charset="utf-8"><title>Canvas-embedcodes</title></head><body style="font-family:Arial">',
       "<h1>Canvas-embedcodes – Oefenwerkplaats Onderhoud</h1>",
       "<p><b>Opleiding:</b> Basistechnicus Voertuigen en Mobiele Werktuigen (KD 23441, certificaat C0229), MBO niveau 2, kerntaak B1-K1 Onderhoud. MBO College Westpoort – ROC van Amsterdam.</p>",
       "<p><b>Zo werkt het:</b> open in Canvas een pagina of opdracht → <i>Bewerken</i> → klik op <i>HTML-editor</i> (&lt;/&gt;) → plak de code → <i>Opslaan</i>. Met <code>?embed=true</code> worden de footer en de menuknoppen automatisch verborgen. In oefening 7 (praktijkexamen) krijgt de student bij een score van 80% of hoger een certificaat met naamveld en een knop om dat te printen of als PDF op te slaan. Dat PDF-bestand levert de student in via Canvas.</p>"]
for title, fn, h in items:
    doc += ["<h2>%s</h2>" % html.escape(title),
            '<p>Directe link: <a href="%s%s">%s%s</a></p>' % (BASE, fn, BASE, fn),
            '<p style="font-family:Courier New,monospace;font-size:10pt;background:#f4f5f7;padding:8px;border:1px solid #ddd">%s</p>' % html.escape(code(title, fn, h))]
doc.append("</body></html>")
(ROOT / "embedcodes.html").write_text("\n".join(doc), encoding="utf8")
print("\n\n".join("%s\n%s" % (t, code(t, f, h)) for t, f, h in items))
