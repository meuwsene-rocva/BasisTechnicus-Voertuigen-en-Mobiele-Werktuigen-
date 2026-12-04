#!/usr/bin/env python3
"""Bouwt 100% zelfstandige HTML-bestanden uit src/.

- index.html                 : totaalbestand met keuzemenu (alle oefeningen)
- oefening-N-<slug>.html     : losse, vergrendelde oefening (geen menu/navigatie)

Gebruik:  python3 build.py
"""
import pathlib, re

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src"
CSS = (SRC / "core.css").read_text(encoding="utf8")
CORE = (SRC / "core.js").read_text(encoding="utf8")

EXS = []
for f in sorted((SRC / "exercises").glob("ex*.js")):
    js = f.read_text(encoding="utf8").replace("</script", "<\\/script")
    order = int(re.search(r"order:\s*(\d+)", js).group(1))
    slug = re.search(r"slug:\s*['\"]([a-z0-9-]+)['\"]", js).group(1)
    title = re.search(r"title:\s*['\"]([^'\"]+)['\"]", js).group(1)
    EXS.append((order, slug, title, js))
EXS.sort()

TEMPLATE = """<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="Interactieve micro-oefening voor MBO Basistechnicus Voertuigen en Mobiele Werktuigen (niveau 2, B1-K1 Onderhoud) – MBO College Westpoort.">
<script src="https://cdn.tailwindcss.com"></script>
<style>
{css}
</style>
</head>
<body data-single="{single}">
<div id="wp-app"><noscript>Deze oefening heeft JavaScript nodig.</noscript></div>
<script>
{core}
</script>
{exercises}
</body>
</html>
"""

def page(title, single, exs):
    scripts = "\n".join("<script>\n%s\n</script>" % e[3] for e in exs)
    return TEMPLATE.format(title=title, single=single, css=CSS, core=CORE, exercises=scripts)

import sys
out = []
ONLY = int(sys.argv[1]) if len(sys.argv) > 1 else None
if ONLY is None:
    (ROOT / "index.html").write_text(page("Oefenwerkplaats Onderhoud – MBO College Westpoort", "", EXS), encoding="utf8")
    out.append("index.html")
for order, slug, title, js in EXS:
    if ONLY is not None and order != ONLY:
        continue
    name = "oefening-%d-%s.html" % (order, slug)
    (ROOT / name).write_text(page(title + " – MBO College Westpoort", "0", [(order, slug, title, js)]), encoding="utf8")
    out.append(name)
    if ONLY is not None:  # menu-variant met alleen deze oefening, voor de testharnas
        (ROOT / "test" / ("_menu-%d.html" % order)).write_text(page("TEST", "", [(order, slug, title, js)]), encoding="utf8")
        out.append("test/_menu-%d.html" % order)
print("Gebouwd:", *out, sep="\n  ")

