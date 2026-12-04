/* Oefening 4 – Vloeistoffencheck onder de motorkap (B1-K1 Onderhoud, smeersysteem en koeling).
   Werkvolgorde: voorwaarden → peilstokprocedure → olieconditie (vuldop) → koelvloeistof (NIET openen, warm!)
   → remvloeistof → ruitensproeiervloeistof → bijvullen (fles tikken, daarna reservoir) → rapportage. */
window.EXERCISES.push({
  order: 4,
  slug: 'vloeistoffen',
  title: 'Vloeistoffencheck onder de motorkap',
  level: 'Midden',
  exam: false,
  kd: 'B1-K1 Onderhoud · Smeersysteem en koeling: vloeistoffen controleren en bijvullen',
  short: 'Peil de motorolie volgens de peilstokprocedure, beoordeel de olie, controleer koel-, rem- en sproeiervloeistof bij een warme motor en vul bij met de juiste vloeistof.',
  intro: 'Je hebt net een <strong>proefrit</strong> gemaakt: de motor is <strong>warm</strong>. Het is december. Doe een complete <span class="term">vloeistofcheck</span>: motorolie (peil én conditie), koelvloeistof, remvloeistof en ruitensproeiervloeistof. Vul bij waar nodig met de <strong>juiste</strong> vloeistof en maak een rapportage per vloeistof.',
  firstHint: 'De motor is warm en draait nog stationair. Zorg eerst voor de juiste meetvoorwaarden: controleer met de <strong>waterpas</strong> of de auto vlak staat, zet de <strong>motor uit</strong> (sleutel) en <strong>wacht 5 minuten</strong> (klok).',
  terms: [
    ['Peilstok', 'Metalen strip in een buis in het motorblok. Met de oliefilm tussen de MIN- en MAX-markering lees je het oliepeil af (verschil MIN–MAX ≈ 1 liter).'],
    ['Pluisvrije doek', 'Doek die geen vezels achterlaat. Pluizen op de peilstok komen anders in de motorolie terecht.'],
    ['Emulsie (‘koffie met melk’)', 'Lichtgrijze/beige, romige aanslag: olie gemengd met water. Oorzaak: condens (korte ritten) of koelvloeistof in de olie (bijv. koppakking).'],
    ['Expansievat', 'Doorzichtig reservoir van het koelsysteem met MIN/MAX. Het systeem staat onder druk: bij een warme motor nooit de dop openen.'],
    ['Hygroscopisch', 'Trekt vocht aan uit de lucht. Remvloeistof doet dit; daardoor daalt het kookpunt. Fles en reservoir dus kort open houden.'],
    ['DOT 4', 'Specificatie van remvloeistof (glycolbasis). Staat op de dop van het reservoir. Nooit mengen met olie of koelvloeistof.'],
    ['5W-30', 'Viscositeit van motorolie: 5W = vloeibaarheid bij koude start (winter), 30 = dikte bij bedrijfstemperatuur. Gebruik ook de fabrieksspecificatie.'],
    ['G13', 'Specificatie van koelvloeistof (glycol met antivries en corrosiewerende stoffen). Concentraat meng je met gedemineraliseerd water.']
  ],
  steps: [
    { id: 'prep', label: 'Voorwaarden: vlak, motor uit, 5 min wachten' },
    { id: 'dip', label: 'Oliepeil meten met de peilstok' },
    { id: 'cond', label: 'Olieconditie beoordelen (vuldop)' },
    { id: 'cool', label: 'Koelvloeistofpeil aflezen' },
    { id: 'brake', label: 'Remvloeistofpeil controleren' },
    { id: 'wash', label: 'Ruitensproeiervloeistof controleren' },
    { id: 'fill', label: 'Bijvullen met de juiste vloeistoffen' },
    { id: 'report', label: 'Rapportage per vloeistof' }
  ],

  mount: function (stage, WP) {
    var timers = [];
    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    var CHECKS = ['dip', 'cond', 'cool', 'brake', 'wash'];
    var L0 = 0.15;                                   // oliepeil (L boven MIN) bij aankomst
    function dipX(L) { return 680 - 120 * L; }       // MIN op x=680, MAX (1,0 L) op x=560
    var S = { phase: 'prep', prep: { level: false, key: false, wait: false }, task: null, dip: 0, flags: {}, sel: null, filled: {}, added: 0, rep: {} };
    var OPTS = {};

    /* ---------- SVG-helpers ---------- */
    function pill(x, y, txt) {
      var w = Math.round(txt.length * 9 + 20);
      return '<g pointer-events="none"><rect x="' + (x - w / 2) + '" y="' + (y - 14) + '" width="' + w + '" height="27" rx="8" fill="#fff" fill-opacity=".94" stroke="#1B1918" stroke-opacity=".18"/>' +
        '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#1B1918">' + txt + '</text></g>';
    }
    function tap(act, label, hit, inner) {
      return '<g class="tap" data-act="' + act + '" role="button" tabindex="0" aria-label="' + label + '">' + inner +
        '<rect class="hit" x="' + hit[0] + '" y="' + hit[1] + '" width="' + hit[2] + '" height="' + hit[3] + '" rx="10"/></g>';
    }
    function tank(id, x, y, w, h, rx, color, level) {
      return '<clipPath id="ex3c-' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '"/></clipPath>' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="#e6ebef" fill-opacity=".75"/>' +
        '<g clip-path="url(#ex3c-' + id + ')"><g id="ex3-lq-' + id + '" data-top="' + y + '" style="transform:translateY(' + (level - y) + 'px);transition:transform .8s ease">' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + color + '" fill-opacity=".82"/>' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="3" fill="#fff" fill-opacity=".55"/></g></g>' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="url(#ex3-gloss)" stroke="#97a2ab" stroke-width="2"/>';
    }
    function ticks(x, ys) { return ys.map(function (y) { return '<line x1="' + x + '" y1="' + y + '" x2="' + (x + 14) + '" y2="' + y + '" stroke="#5b636b" stroke-width="2.5"/>'; }).join(''); }
    function badge(id, x, y) {
      return '<g id="ex3-ok-' + id + '" opacity="0" style="transition:opacity .3s" pointer-events="none"><circle cx="' + x + '" cy="' + y + '" r="13" fill="#12805C" stroke="#fff" stroke-width="2.5"/>' +
        '<path d="M' + (x - 6) + ',' + y + ' l4,4 l8,-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
    }
    function card(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12" fill="#fff" filter="url(#ex3-sh)"/>'; }

    /* ---------- Hoofdscène: open motorcompartiment ---------- */
    var fins = ''; for (var fx = 120; fx < 848; fx += 9) fins += '<line x1="' + fx + '" y1="466" x2="' + (fx + (fx - 480) * 0.02) + '" y2="496" stroke="#3b3e43" stroke-width="2"/>';
    var slats = ''; for (var sy = 532; sy < 572; sy += 9) slats += '<line x1="' + (338 + (sy - 524) * 0.25) + '" y1="' + sy + '" x2="' + (622 - (sy - 524) * 0.25) + '" y2="' + sy + '" stroke="#30343a" stroke-width="3"/>';
    var coils = ''; for (var ci = 0; ci < 4; ci++) { var cx0 = 384 + ci * 44; coils += '<rect x="' + (cx0 + 6) + '" y="258" width="18" height="10" rx="2" fill="#5d636b"/><rect x="' + cx0 + '" y="266" width="30" height="46" rx="6" fill="#121315" stroke="#2f3237" stroke-width="2"/><rect x="' + (cx0 + 4) + '" y="272" width="22" height="5" rx="2" fill="#2a2d31"/>'; }
    var runners = ''; for (var ri = 0; ri < 4; ri++) runners += '<rect x="' + (392 + ri * 54) + '" y="326" width="34" height="32" rx="6" fill="#1f2226"/>';

    var svg =
      '<svg id="ex3-svg" viewBox="0 0 960 600" class="w-full h-auto block" role="img" aria-label="Open motorcompartiment van een personenauto in de werkplaats">' +
      '<style>' +
        '#ex3-svg .tap:focus:not(:focus-visible){outline:none}' +
        '#ex3-svg .ex3-bad > .hit{fill:rgba(237,26,59,.10);stroke:#ED1A3B;stroke-width:2.5;stroke-dasharray:7 5}' +
        '#ex3-svg .ex3-sel > .hit{fill:rgba(237,26,59,.07);stroke:#ED1A3B;stroke-width:3;stroke-dasharray:7 5}' +
        '@keyframes ex3steam{0%{opacity:0;transform:translateY(0)}25%{opacity:.9}100%{opacity:0;transform:translateY(-46px)}}' +
        '#ex3-svg .ex3-steam-on{animation:ex3steam 1.3s ease-out}' +
        '@keyframes ex3glow{0%,100%{opacity:.25}50%{opacity:.9}}' +
      '</style>' +
      '<defs>' +
        '<filter id="ex3-sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#000" flood-opacity=".22"/></filter>' +
        '<filter id="ex3-blur"><feGaussianBlur stdDeviation="4"/></filter>' +
        '<pattern id="ex3-tiles" width="48" height="32" patternUnits="userSpaceOnUse"><rect width="48" height="32" fill="#e4e7eb"/><path d="M0,0.5 H48 M0.5,0 V32" stroke="#cfd4da" stroke-width="1.5"/></pattern>' +
        '<pattern id="ex3-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#4b5159" stroke-width="2"/></pattern>' +
        '<pattern id="ex3-mat" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#34373c"/><circle cx="7" cy="7" r="1.6" fill="#2a2c30"/></pattern>' +
        '<linearGradient id="ex3-paint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f9cbb"/><stop offset=".55" stop-color="#4e6d8d"/><stop offset="1" stop-color="#34506d"/></linearGradient>' +
        '<linearGradient id="ex3-hood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4e55"/><stop offset="1" stop-color="#2a2d31"/></linearGradient>' +
        '<radialGradient id="ex3-bay" cx=".5" cy=".55" r=".7"><stop offset="0" stop-color="#3b3f45"/><stop offset="1" stop-color="#17191c"/></radialGradient>' +
        '<linearGradient id="ex3-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9afb7"/><stop offset="1" stop-color="#666c74"/></linearGradient>' +
        '<linearGradient id="ex3-alu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9ced4"/><stop offset="1" stop-color="#868c94"/></linearGradient>' +
        '<linearGradient id="ex3-vc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3e45"/><stop offset="1" stop-color="#141518"/></linearGradient>' +
        '<linearGradient id="ex3-gloss" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".3" stop-color="#fff" stop-opacity=".05"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>' +
        '<linearGradient id="ex3-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".5" stop-color="#b9c0c8"/><stop offset="1" stop-color="#7f8790"/></linearGradient>' +
        '<linearGradient id="ex3-batt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34363a"/><stop offset="1" stop-color="#121315"/></linearGradient>' +
        '<linearGradient id="ex3-lamp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7fa"/><stop offset="1" stop-color="#aeb8c2"/></linearGradient>' +
        '<linearGradient id="ex3-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa1a9"/><stop offset="1" stop-color="#7b828a"/></linearGradient>' +
        '<clipPath id="ex3-zclip"><rect x="240" y="92" width="482" height="12" rx="6"/></clipPath>' +
      '</defs>' +
      // werkplaats
      '<rect width="960" height="600" fill="url(#ex3-tiles)"/>' +
      '<rect y="548" width="960" height="52" fill="url(#ex3-floor)"/><rect y="586" width="960" height="9" fill="#f2c200"/>' +
      // motorkap omhoog (binnenzijde met isolatiemat)
      '<path d="M182,152 L778,152 L838,4 L122,4 Z" fill="url(#ex3-paint)"/>' +
      '<path d="M200,146 L760,146 L812,16 L148,16 Z" fill="url(#ex3-hood)"/>' +
      '<path d="M232,132 L728,132 L770,30 L190,30 Z" fill="url(#ex3-mat)" opacity=".9"/>' +
      '<path d="M480,30 V132 M330,30 L350,132 M630,30 L610,132" stroke="#24262a" stroke-width="5" opacity=".7"/>' +
      // spatborden en spatbordbeschermer
      '<path d="M0,150 L182,150 L172,178 L94,505 L0,520 Z" fill="url(#ex3-paint)"/>' +
      '<path d="M960,150 L778,150 L788,178 L866,505 L960,520 Z" fill="url(#ex3-paint)"/>' +
      '<path d="M172,178 L94,505 M788,178 L866,505" stroke="#a9c0d6" stroke-width="3" opacity=".8"/>' +
      '<path d="M6,246 L152,246 L124,412 L6,420 Z" fill="#2c3036" stroke="#1d2024" stroke-width="2"/><path d="M6,256 L148,256" stroke="#ED1A3B" stroke-width="4"/>' +
      // torpedo/ruitroosterafdekking en motorruimte
      '<path d="M172,150 L788,150 L792,180 L168,180 Z" fill="#1d1f22"/>' +
      '<path d="M260,160 H700 M260,170 H700" stroke="#2f3237" stroke-width="3"/>' +
      '<path d="M168,180 L792,180 L868,505 L92,505 Z" fill="url(#ex3-bay)"/>' +
      // radiateur, sluitplaat, bumper, koplampen, grille
      '<path d="M104,462 L856,462 L866,500 L94,500 Z" fill="#26282b"/>' + fins +
      '<path d="M90,496 L870,496 L878,512 L82,512 Z" fill="#40607f"/><rect x="468" y="498" width="24" height="12" rx="2" fill="#8d939b"/>' +
      '<path d="M30,512 L930,512 L912,586 L48,586 Z" fill="url(#ex3-paint)"/>' +
      '<path d="M40,514 L196,514 L184,546 L54,550 Z" fill="url(#ex3-lamp)" stroke="#5f6b77" stroke-width="2"/>' +
      '<path d="M920,514 L764,514 L776,546 L906,550 Z" fill="url(#ex3-lamp)" stroke="#5f6b77" stroke-width="2"/>' +
      '<path d="M330,524 L630,524 L618,576 L342,576 Z" fill="#15171a"/>' + slats +
      // kapsteun
      '<line x1="858" y1="470" x2="790" y2="128" stroke="#2a2d31" stroke-width="8" stroke-linecap="round"/><line x1="858" y1="470" x2="790" y2="128" stroke="#cfd4da" stroke-width="4" stroke-linecap="round"/>' +
      // rembekrachtiger + hoofdremcilinder
      '<circle cx="235" cy="232" r="46" fill="#26292d" stroke="#111" stroke-width="3"/><circle cx="235" cy="232" r="34" fill="none" stroke="#33373c" stroke-width="3"/>' +
      '<rect x="214" y="262" width="42" height="42" rx="6" fill="url(#ex3-alu)"/>' +
      '<path d="M256,284 C290,286 300,310 318,330 M256,296 C282,300 290,326 300,350" stroke="#b9895a" stroke-width="3" fill="none"/>' +
      // versnellingsbak + motorblok
      '<path d="M272,262 L336,250 L336,442 L282,442 Q260,400 272,262 Z" fill="url(#ex3-alu)" stroke="#6d737b" stroke-width="2"/>' +
      '<rect x="330" y="200" width="312" height="248" rx="16" fill="url(#ex3-metal)" stroke="#575d64" stroke-width="2"/>' +
      '<rect x="352" y="212" width="268" height="128" rx="20" fill="url(#ex3-vc)"/>' +
      '<path d="M372,226 H600 M372,236 H600" stroke="#4a4f57" stroke-width="2" opacity=".7"/>' +
      '<circle cx="364" cy="224" r="4" fill="#8a9098"/><circle cx="608" cy="224" r="4" fill="#8a9098"/><circle cx="364" cy="328" r="4" fill="#8a9098"/><circle cx="608" cy="328" r="4" fill="#8a9098"/>' +
      coils + runners +
      '<path d="M396,352 L612,352 Q628,352 628,368 L628,412 Q628,428 612,428 L396,428 Q380,428 380,412 L380,368 Q380,352 396,352 Z" fill="url(#ex3-vc)"/>' +
      '<path d="M398,372 H610 M398,390 H610 M398,408 H610" stroke="#2c3036" stroke-width="3"/>' +
      '<circle cx="636" cy="392" r="15" fill="url(#ex3-alu)" stroke="#5d636b" stroke-width="2"/>' +
      // koelvloeistofslangen
      '<path d="M740,322 C740,346 690,340 642,330" stroke="#111" stroke-width="10" fill="none"/>' +
      '<path d="M642,404 C690,410 700,442 712,466" stroke="#151618" stroke-width="13" fill="none"/>' +
      // accu
      tap('battery', 'Accu', [126, 350, 156, 104],
        '<path d="M150,372 C120,380 118,430 108,452" stroke="#c62828" stroke-width="6" fill="none"/>' +
        '<rect x="128" y="354" width="150" height="96" rx="8" fill="url(#ex3-batt)" stroke="#000" stroke-width="2"/>' +
        '<rect x="128" y="404" width="150" height="8" fill="#575b61"/>' +
        '<rect x="176" y="372" width="56" height="26" rx="3" fill="#dfe3e8"/><path d="M182,380 H226 M182,388 H214" stroke="#9aa1a9" stroke-width="3"/>' +
        '<circle cx="152" cy="370" r="10" fill="#c62828"/><path d="M147,370 h10 M152,365 v10" stroke="#fff" stroke-width="2.5"/>' +
        '<circle cx="256" cy="370" r="10" fill="#3a3d42"/><path d="M251,370 h10" stroke="#fff" stroke-width="2.5"/>') +
      // remvloeistofreservoir (op MIN)
      tap('brake', 'Remvloeistofreservoir', [180, 178, 106, 128],
        '<rect x="222" y="194" width="22" height="14" fill="#cfd5da"/>' +
        tank('brake', 190, 206, 86, 56, 10, '#c48a1e', 250) + ticks(194, [216, 250]) +
        '<circle cx="233" cy="198" r="17" fill="#17181a" stroke="#000" stroke-width="2"/><circle cx="233" cy="198" r="15" fill="none" stroke="#33363b" stroke-width="3" stroke-dasharray="3 3"/>' +
        '<circle cx="233" cy="198" r="6" fill="none" stroke="#f2c200" stroke-width="2"/><path d="M224,192 q-3,6 0,12 M242,192 q3,6 0,12" stroke="#f2c200" stroke-width="2" fill="none"/>') +
      badge('brake', 282, 204) +
      // expansievat koelvloeistof (tussen MIN en MAX)
      tap('cooltank', 'Expansievat koelvloeistof (reservoir)', [684, 222, 112, 106],
        tank('cool', 690, 216, 100, 106, 14, '#e05aa8', 270) + ticks(694, [240, 300])) +
      tap('coolcap', 'Dop van het expansievat', [710, 176, 60, 46],
        '<rect x="728" y="204" width="24" height="14" fill="#dfe3e8"/>' +
        '<circle cx="740" cy="200" r="19" fill="#17181a" stroke="#000" stroke-width="2"/><circle cx="740" cy="200" r="17" fill="none" stroke="#34373c" stroke-width="3" stroke-dasharray="3 3"/>' +
        '<path d="M740,189 L750,207 L730,207 Z" fill="#f2c200" stroke="#111" stroke-width="1"/><path d="M740,195 v6" stroke="#111" stroke-width="2"/>') +
      '<g id="ex3-steam" opacity="0" pointer-events="none" filter="url(#ex3-blur)"><ellipse cx="730" cy="180" rx="16" ry="12" fill="#fff"/><ellipse cx="752" cy="170" rx="14" ry="10" fill="#fff"/><ellipse cx="740" cy="160" rx="18" ry="11" fill="#fff"/></g>' +
      badge('cool', 798, 226) +
      // ruitensproeierreservoir (bijna leeg)
      tap('washer', 'Ruitensproeierreservoir', [726, 368, 128, 106],
        '<rect x="752" y="380" width="20" height="16" fill="#e8ecef"/>' +
        tank('wash', 736, 394, 108, 74, 12, '#3d8fe0', 460) +
        '<circle cx="762" cy="384" r="16" fill="#1f6fd1" stroke="#134b8f" stroke-width="2"/>' +
        '<path d="M753,389 Q762,375 771,389" stroke="#fff" stroke-width="2.2" fill="none"/><path d="M757,380 l-3,-4 M762,378 v-5 M767,380 l3,-4" stroke="#fff" stroke-width="1.8"/>') +
      badge('wash', 848, 396) +
      // olievuldop (oliekan-symbool)
      tap('oilcap', 'Olievuldop op het kleppendeksel', [556, 220, 60, 60],
        '<circle cx="585" cy="250" r="15" fill="#20160a" stroke="#0b0b0b" stroke-width="3"/><ellipse cx="582" cy="247" rx="6" ry="3" fill="#9a6a12" opacity=".7"/>' +
        '<g id="ex3-oilcap" style="transition:transform .45s ease">' +
          '<circle cx="585" cy="250" r="23" fill="#121315" stroke="#000" stroke-width="2"/><circle cx="585" cy="250" r="21" fill="none" stroke="#33363b" stroke-width="3" stroke-dasharray="3 3"/>' +
          '<path d="M573,250 h10 l3,-3 h3 v3 l9,-4 l1,2 -10,6 v6 h-16 z" fill="#f2c200"/><circle cx="598" cy="258" r="2" fill="#f2c200"/>' +
        '</g>') +
      badge('cond', 618, 276) +
      // peilstok
      '<line x1="348" y1="408" x2="342" y2="446" stroke="#8b9097" stroke-width="6"/>' +
      tap('dipstick', 'Peilstok (gele greep)', [318, 280, 60, 160],
        '<g id="ex3-dipin" style="transition:opacity .2s">' +
          '<rect x="344" y="390" width="8" height="22" fill="#d9a400"/><circle cx="348" cy="382" r="13" fill="none" stroke="#7a5c00" stroke-width="9"/><circle cx="348" cy="382" r="13" fill="none" stroke="#f2c200" stroke-width="6"/>' +
        '</g>' +
        '<g id="ex3-dipout" style="opacity:0;transform:translateY(90px);transition:transform .55s ease, opacity .2s">' +
          '<line x1="348" y1="304" x2="348" y2="412" stroke="url(#ex3-steel)" stroke-width="5"/><line x1="348" y1="304" x2="348" y2="412" stroke="#c8ced5" stroke-width="3"/>' +
          '<line id="ex3-dipoil" x1="348" y1="330" x2="348" y2="412" stroke="#9a6a12" stroke-width="5" opacity=".75"/>' +
          '<rect x="344" y="300" width="8" height="18" fill="#d9a400"/><circle cx="348" cy="292" r="13" fill="none" stroke="#7a5c00" stroke-width="9"/><circle cx="348" cy="292" r="13" fill="none" stroke="#f2c200" stroke-width="6"/>' +
        '</g>') +
      badge('dip', 374, 362) +
      // pluisvrije doek op spatbordbeschermer
      tap('cloth', 'Pluisvrije doek', [20, 312, 104, 62],
        '<g id="ex3-cloth" style="transition:transform .4s ease">' +
          '<path d="M30,330 Q50,316 80,322 Q112,318 116,340 Q120,362 92,366 Q60,372 38,362 Q22,348 30,330 Z" fill="#2f7fd8" stroke="#1d5ea8" stroke-width="2"/>' +
          '<path d="M44,334 Q70,344 104,336 M40,352 Q72,358 100,352" stroke="#7fb4ef" stroke-width="2.5" fill="none"/>' +
        '</g>') +
      // waterpas op de sluitplaat
      tap('level', 'Waterpas', [390, 490, 180, 52],
        '<rect x="400" y="499" width="160" height="20" rx="3" fill="#f2c200" stroke="#8a6d00" stroke-width="2"/>' +
        '<rect x="458" y="502" width="44" height="14" rx="7" fill="#c8ecb8" stroke="#4b5159" stroke-width="1.5"/>' +
        '<line x1="474" y1="502" x2="474" y2="516" stroke="#4b5159" stroke-width="1.5"/><line x1="486" y1="502" x2="486" y2="516" stroke="#4b5159" stroke-width="1.5"/>' +
        '<circle id="ex3-bubble" cx="491" cy="509" r="5" fill="#f6fff0" stroke="#5c9c6e" stroke-width="1.5" style="transition:transform .6s ease"/>') +
      badge('level', 572, 496) +
      // labels
      pill(232, 322, 'Remvloeistof') + pill(740, 346, 'Expansievat') + pill(790, 486, 'Sproeiervloeistof') +
      pill(585, 204, 'Olievuldop') + pill(350, 470, 'Peilstok') + pill(204, 470, 'Accu') + pill(70, 298, 'Doek') + pill(480, 556, 'Waterpas') +
      // kaarten: motortemperatuur, sleutel, klok, weer
      '<g pointer-events="none">' + card(12, 12, 176, 104) +
        '<rect x="30" y="26" width="12" height="58" rx="6" fill="#eef0f2" stroke="#9aa1a9" stroke-width="1.5"/><rect x="33" y="36" width="6" height="50" rx="3" fill="#ED1A3B"/><circle cx="36" cy="92" r="10" fill="#ED1A3B"/>' +
        '<text x="58" y="42" font-size="16" font-weight="800" fill="#ED1A3B">Motor WARM</text>' +
        '<text x="58" y="72" font-size="25" font-weight="800" fill="#1B1918">92 °C</text>' +
        '<text x="58" y="98" font-size="15" fill="#555">na proefrit</text></g>' +
      tap('key', 'Contactsleutel: motor uitzetten', [12, 124, 176, 64], card(12, 124, 176, 64) +
        '<circle cx="36" cy="156" r="10" fill="none" stroke="#5d636b" stroke-width="5"/><rect x="45" y="153" width="20" height="6" rx="2" fill="#8d939b"/><path d="M57,159 v5 M62,159 v4" stroke="#8d939b" stroke-width="3"/>' +
        '<text id="ex3-key1" x="74" y="151" font-size="15" font-weight="800" fill="#B45309">Motor draait</text>' +
        '<text id="ex3-key2" x="74" y="174" font-size="15" fill="#555">tik: motor uit</text>') +
      tap('wait', 'Klok: 5 minuten wachten', [772, 12, 176, 104], card(772, 12, 176, 104) +
        '<circle cx="812" cy="64" r="30" fill="#fff" stroke="#1B1918" stroke-width="3"/>' +
        '<path d="M812,38 v5 M812,85 v5 M786,64 h5 M833,64 h5" stroke="#1B1918" stroke-width="2.5"/>' +
        '<line x1="812" y1="64" x2="826" y2="64" stroke="#1B1918" stroke-width="4" stroke-linecap="round"/>' +
        '<line id="ex3-minhand" x1="812" y1="64" x2="812" y2="42" stroke="#ED1A3B" stroke-width="3" stroke-linecap="round" style="transform-origin:812px 64px;transition:transform .85s ease-in-out"/>' +
        '<circle cx="812" cy="64" r="3.5" fill="#1B1918"/>' +
        '<text x="852" y="50" font-size="16" font-weight="800" fill="#1B1918">Wacht</text>' +
        '<text id="ex3-clock2" x="852" y="72" font-size="15" fill="#1B1918">5 minuten</text>' +
        '<text x="852" y="94" font-size="15" fill="#555">olie zakt</text>') +
      '<g pointer-events="none">' + card(772, 124, 176, 64) +
        '<path d="M800,144 v24 M789.6,150 l20.8,12 M789.6,162 l20.8,-12" stroke="#2b7bd6" stroke-width="3" stroke-linecap="round"/>' +
        '<text x="824" y="151" font-size="16" font-weight="800" fill="#1B1918">December</text>' +
        '<text x="824" y="174" font-size="15" fill="#555">buiten 1 °C</text></g>' +
      // loep / zoomkaart
      '<g id="ex3-zoom" style="display:none" pointer-events="none"><rect x="200" y="12" width="560" height="140" rx="14" fill="#fff" stroke="#1B1918" stroke-width="2" filter="url(#ex3-sh)"/>' +
        '<text id="ex3-ztitle" x="218" y="38" font-size="16" font-weight="800" fill="#1B1918"></text><g id="ex3-zbody"></g></g>' +
      '</svg>';

    stage.innerHTML = svg + '<div id="ex3-panel" class="mt-3 flex flex-col gap-3"></div>';
    var panel = WP.$('#ex3-panel', stage);
    function $(id) { return WP.$('#' + id, stage); }

    /* ---------- loep-inhoud ---------- */
    function showZoom(title, body) { $('ex3-ztitle').textContent = title; $('ex3-zbody').innerHTML = body; $('ex3-zoom').style.display = ''; }
    function hideZoom() { $('ex3-zoom').style.display = 'none'; }
    function dipZoom(mode, L) {
      var s = '<path d="M240,86 l-6,6 l6,6 l-6,6 l6,6" stroke="#9aa1a9" stroke-width="2" fill="none"/>' +
        '<rect x="240" y="92" width="482" height="12" rx="6" fill="url(#ex3-steel)" stroke="#6f7780" stroke-width="1"/>' +
        '<rect x="560" y="92" width="120" height="12" fill="url(#ex3-hatch)" opacity=".55" clip-path="url(#ex3-zclip)"/>' +
        '<circle cx="560" cy="98" r="3.5" fill="#3b3f45"/><circle cx="680" cy="98" r="3.5" fill="#3b3f45"/>' +
        '<line x1="560" y1="84" x2="560" y2="91" stroke="#3b3f45" stroke-width="2"/><line x1="680" y1="84" x2="680" y2="91" stroke="#3b3f45" stroke-width="2"/>' +
        '<text x="560" y="78" text-anchor="middle" font-size="15" font-weight="800" fill="#1B1918">MAX</text>' +
        '<text x="680" y="78" text-anchor="middle" font-size="15" font-weight="800" fill="#1B1918">MIN</text>' +
        '<text x="244" y="140" font-size="15" fill="#555">← naar handgreep</text><text x="722" y="140" text-anchor="end" font-size="15" fill="#555">punt</text>';
      if (mode === 'smear') s += '<g clip-path="url(#ex3-zclip)" fill="#9a6a12" fill-opacity=".7"><rect x="246" y="88" width="96" height="20"/><rect x="352" y="88" width="150" height="20"/><rect x="512" y="88" width="214" height="20"/></g>' +
        '<g fill="#9a6a12" fill-opacity=".6"><ellipse cx="300" cy="106" rx="9" ry="3"/><ellipse cx="452" cy="90" rx="12" ry="3"/><ellipse cx="610" cy="107" rx="10" ry="3"/><ellipse cx="724" cy="107" rx="3" ry="5"/></g>';
      if (mode === 'film') s += '<g clip-path="url(#ex3-zclip)"><rect id="ex3-film" x="400" y="88" width="330" height="20" fill="#9a6a12" fill-opacity=".72" style="transform:translateX(' + (dipX(L) - 400) + 'px);transition:transform .7s ease"/></g>' +
        '<ellipse cx="724" cy="107" rx="3" ry="5" fill="#9a6a12" fill-opacity=".7"/>';
      return s;
    }
    function setFilm(L) { var f = $('ex3-film'); if (f) f.style.transform = 'translateX(' + (dipX(L) - 400) + 'px)'; }
    function capZoom() {
      return '<circle cx="400" cy="94" r="46" fill="#151618" stroke="#000" stroke-width="2"/><circle cx="400" cy="94" r="34" fill="#2b2d31"/>' +
        '<path d="M374,86 Q384,66 404,70 Q426,72 428,92 Q430,112 410,118 Q388,122 378,108 Q368,98 374,86 Z" fill="#d9c7a0"/>' +
        '<path d="M384,90 Q394,78 410,82 Q420,90 414,104 Q400,112 390,104 Z" fill="#c4a874"/>' +
        '<g fill="none" stroke="#efe6d2" stroke-width="1.5"><circle cx="392" cy="84" r="3"/><circle cx="414" cy="96" r="2.5"/><circle cx="402" cy="108" r="2"/><circle cx="420" cy="84" r="2"/></g>' +
        '<circle cx="600" cy="94" r="34" fill="#20160a" stroke="#0b0b0b" stroke-width="4"/><ellipse cx="592" cy="86" rx="14" ry="6" fill="#9a6a12" opacity=".7"/>' +
        '<path d="M570,82 q6,-10 12,-12 M624,104 q-4,10 -14,14" stroke="#d9c7a0" stroke-width="5" stroke-linecap="round" fill="none"/>' +
        '<text x="470" y="98" font-size="15" fill="#555" text-anchor="middle">←</text>' +
        '<text x="400" y="148" text-anchor="middle" font-size="15" fill="#555">binnenkant dop</text><text x="600" y="148" text-anchor="middle" font-size="15" fill="#555">vulopening</text>';
    }
    function tankZoom(kind) {
      var c = { cool: ['#e05aa8', 92, '#17181a'], brake: ['#c48a1e', 124, '#17181a'], wash: ['#3d8fe0', 132, '#1f6fd1'] }[kind];
      var s = '<rect x="575" y="34" width="40" height="14" rx="4" fill="' + c[2] + '"/>' +
        '<clipPath id="ex3zc"><rect x="540" y="46" width="110" height="94" rx="12"/></clipPath>' +
        '<rect x="540" y="46" width="110" height="94" rx="12" fill="#e6ebef"/>' +
        '<g clip-path="url(#ex3zc)"><rect x="540" y="' + c[1] + '" width="110" height="60" fill="' + c[0] + '" fill-opacity=".85"/><rect x="540" y="' + c[1] + '" width="110" height="3" fill="#fff" fill-opacity=".6"/></g>' +
        '<rect x="540" y="46" width="110" height="94" rx="12" fill="url(#ex3-gloss)" stroke="#97a2ab" stroke-width="2"/>';
      if (kind !== 'wash') s += '<line x1="636" y1="62" x2="664" y2="62" stroke="#1B1918" stroke-width="2.5"/><line x1="636" y1="124" x2="664" y2="124" stroke="#1B1918" stroke-width="2.5"/>' +
        '<text x="670" y="67" font-size="15" font-weight="800" fill="#1B1918">MAX</text><text x="670" y="129" font-size="15" font-weight="800" fill="#1B1918">MIN</text>';
      if (kind === 'cool') s += '<path d="M240,70 L256,98 L224,98 Z" fill="#f2c200" stroke="#111" stroke-width="1.5"/><path d="M240,78 v10 M240,92 v2" stroke="#111" stroke-width="2.5"/>' +
        '<text x="266" y="82" font-size="15" fill="#1B1918">Symbool op de dop:</text><text x="266" y="104" font-size="15" font-weight="700" fill="#ED1A3B">heet, onder druk</text>';
      if (kind === 'brake') s += '<text x="222" y="82" font-size="15" fill="#1B1918">Op de dop:</text><text x="222" y="106" font-size="16" font-weight="800" fill="#1B1918">DOT 4</text>';
      if (kind === 'wash') s += '<text x="222" y="82" font-size="15" fill="#1B1918">Blauwe dop met</text><text x="222" y="104" font-size="15" fill="#1B1918">ruitsymbool</text>';
      return s;
    }

    /* ---------- feedback-helpers ---------- */
    function markBad(node) {
      if (!node || node.namespaceURI !== 'http://www.w3.org/2000/svg') return;
      node.classList.add('ex3-bad'); later(function () { node.classList.remove('ex3-bad'); }, 1600);
    }
    function errOnce(key, node, title, msg) {
      markBad(node);
      if (S.flags[key]) { WP.warn(title, msg); return; }
      S.flags[key] = true; WP.error(title, msg, node);
    }
    function showBadge(id) { var b = $('ex3-ok-' + id); if (b) b.setAttribute('opacity', '1'); }
    var NEXT = {
      dip: 'meet het oliepeil – tik op de gele peilstok.',
      cond: 'beoordeel de olie aan de binnenkant van de olievuldop (oliekan-symbool).',
      cool: 'controleer het koelvloeistofpeil bij het expansievat.',
      brake: 'controleer het remvloeistofreservoir.',
      wash: 'controleer het ruitensproeierreservoir (blauwe dop).'
    };
    function nextTxt() { for (var i = 0; i < CHECKS.length; i++) if (!WP.isDone(CHECKS[i])) return '<br><strong>Volgende:</strong> ' + NEXT[CHECKS[i]]; return ''; }
    function setPanel(html) { panel.innerHTML = html; }
    function neutral(txt) { setPanel('<div class="text-[15px] text-gray-600 px-1">' + (txt || 'Tik op een onderdeel in de motorruimte.') + '</div>'); }
    function tileBtn(id, grp, label) { return '<button type="button" class="tile !items-start text-left ' + (grp.indexOf('rep-') === 0 ? '!font-medium' : '!font-semibold') + '" data-act="' + id + '" data-grp="' + grp + '">' + label + '</button>'; }
    function ask(q, grp, items, onRight, cols) {
      items.forEach(function (it) { OPTS[it.id] = { ok: !!it.ok, fb: it.fb, title: it.title, grp: grp, onRight: onRight }; });
      setPanel('<div class="font-extrabold text-[16px] px-1">' + q + '</div><div class="grid gap-2 ' + (cols === 1 ? '' : 'sm:grid-cols-2') + '">' +
        WP.shuffle(items).map(function (it) { return tileBtn(it.id, grp, it.label); }).join('') + '</div>');
    }
    function pick(id, node) {
      var o = OPTS[id];
      if (node.classList.contains('off') || node.classList.contains('ok')) return;
      if (node.classList.contains('bad')) { WP.warn(o.title || 'Niet juist', o.fb); return; }
      if (o.ok) {
        node.classList.add('ok');
        WP.$all('[data-grp="' + o.grp + '"]', stage).forEach(function (n) { if (n !== node) n.classList.add('off'); });
        o.onRight(id);
      } else { node.classList.add('bad'); WP.error(o.title || 'Niet juist', o.fb, node); }
    }

    /* ---------- animaties ---------- */
    function pullOut() { $('ex3-dipin').style.opacity = '0'; var o = $('ex3-dipout'); o.style.opacity = '1'; void o.getBoundingClientRect(); o.style.transform = 'translateY(0px)'; }
    function pushIn() { var o = $('ex3-dipout'); o.style.transform = 'translateY(90px)'; later(function () { o.style.opacity = '0'; $('ex3-dipin').style.opacity = '1'; }, 520); }
    function capOpen(open) { $('ex3-oilcap').style.transform = open ? 'translate(6px,64px)' : 'translate(0px,0px)'; }

    /* ---------- fase 1: voorwaarden ---------- */
    function prepProgress(title, msg) {
      var P = S.prep;
      if (P.level && P.key && P.wait) { WP.completeStep('prep'); S.phase = 'check'; neutral(); WP.ok(title, msg + '<br>De meetvoorwaarden zijn in orde.' + nextTxt()); return; }
      var todo = [];
      if (!P.level) todo.push('controleer met de waterpas of de auto vlak staat');
      if (!P.key) todo.push('zet de motor uit (sleutel)');
      if (!P.wait) todo.push('wacht 5 minuten (klok)');
      WP.ok(title, msg + '<br><strong>Volgende:</strong> ' + todo.join(' en ') + '.');
    }
    function prepAct(a, node) {
      var P = S.prep;
      if (a === 'level') {
        if (P.level) return WP.info('Al gecontroleerd', 'De auto staat vlak.');
        P.level = true; $('ex3-bubble').style.transform = 'translateX(-11px)'; showBadge('level');
        return prepProgress('Auto staat vlak', 'De luchtbel staat tussen de streepjes. Staat de auto scheef, dan loopt de olie naar één kant van het carter en lees je het peil verkeerd af.');
      }
      if (a === 'key') {
        if (P.key) return WP.info('Motor staat al uit', 'De sleutel is eruit.');
        P.key = true; var k1 = $('ex3-key1'); k1.textContent = 'Motor UIT'; k1.setAttribute('fill', '#12805C'); $('ex3-key2').textContent = 'sleutel eruit';
        return prepProgress('Motor uit', 'Sleutel eruit: zo kan niemand de motor starten terwijl jij met je handen bij riemen en koelventilator zit.');
      }
      if (a === 'wait') {
        if (!P.key) return errOnce('wait-key', node, 'De motor draait nog', 'Wachten heeft pas zin als de motor uit staat. Zolang de motor draait, pompt de oliepomp de olie rond door de motor en loopt het carter nooit vol. Zet eerst de motor uit.');
        if (P.wait || S.waiting) return WP.info('Even geduld', 'De wachttijd is al gestart of voorbij.');
        S.waiting = true; $('ex3-minhand').style.transform = 'rotate(360deg)';
        later(function () {
          P.wait = true; var c2 = $('ex3-clock2'); c2.textContent = '5 min ✓'; c2.setAttribute('fill', '#12805C'); c2.setAttribute('font-weight', '800');
          prepProgress('5 minuten gewacht', 'De warme olie is uit de cilinderkop en de oliekanalen teruggelopen naar het carter. Nu klopt de peilstokmeting.');
        }, 900);
        return;
      }
      var oil = (a === 'dipstick' || a === 'oilcap' || a === 'cloth');
      errOnce('prep-' + a, node, 'Eerst de meetvoorwaarden', oil
        ? 'De motor is warm' + (P.key ? ' en net uitgezet' : ' en draait nog') + ': een deel van de olie zit nog boven in de motor (cilinderkop, oliekanalen). Je leest dan een te laag peil af en vult te veel bij. Eerst: auto vlak, motor uit, ca. 5 minuten wachten.'
        : 'Houd de vaste werkvolgorde aan: eerst de meetvoorwaarden (auto vlak, motor uit, 5 minuten wachten). Daarna loop je alle vloeistoffen systematisch langs.');
    }

    /* ---------- fase 2: controles ---------- */
    function completeCheck(id, title, msg) {
      WP.completeStep(id); showBadge(id); S.task = null; hideZoom();
      if (CHECKS.every(function (c) { return WP.isDone(c); })) return startFill(title, msg);
      neutral(); WP.ok(title, msg + nextTxt());
    }
    function cancelTask() { if (S.task === 'cond') capOpen(false); S.task = null; hideZoom(); }
    function readBtn() {
      setPanel('<div class="flex flex-wrap items-center gap-3 px-1"><button type="button" class="btn btn-dark" data-act="read">📏 Peil aflezen</button>' +
        '<span class="text-[15px] text-gray-600">De peilstok is uit de buis. Handel in de motorruimte of lees af.</span></div>');
    }
    function dipAct(a, node) {
      if (WP.isDone('dip')) return WP.info('Oliepeil al gemeten', 'Je hebt het oliepeil al afgelezen: net boven MIN.');
      if (S.task && S.task !== 'dip') cancelTask();
      if (a === 'cloth') {
        if (S.dip === 1) {
          S.dip = 2; S.busy = true; $('ex3-cloth').style.transform = 'translate(262px,8px)';
          later(function () { $('ex3-dipoil').setAttribute('opacity', '0'); showZoom('Loep · punt van de peilstok', dipZoom('clean')); }, 420);
          later(function () { $('ex3-cloth').style.transform = 'translate(0px,0px)'; S.busy = false; readBtn();
            WP.ok('Schoongeveegd', 'Een pluisvrije doek laat geen vezels achter die met de peilstok in de motorolie komen.<br><strong>Volgende:</strong> steek de peilstok volledig terug (tik op de peilstok).'); }, 820);
          return;
        }
        if (S.dip === 2) return WP.info('Al schoon', 'De peilstok is al schoon. Steek hem nu volledig terug.');
        if (S.dip === 4) return WP.info('Niet weer schoonvegen', 'Dit is je meting: lees eerst het peil af. Veeg je nu, dan moet je de procedure overdoen.');
        return WP.info('Pluisvrije doek', 'Met deze doek veeg je de peilstok schoon zodra hij uit de buis is.');
      }
      if (a === 'dipstick') {
        if (S.dip === 0) {
          S.task = 'dip'; S.dip = 1; $('ex3-dipoil').setAttribute('opacity', '.75'); pullOut();
          later(function () { showZoom('Loep · punt van de peilstok', dipZoom('smear')); readBtn();
            WP.info('Peilstok uitgetrokken', 'Bekijk de punt van de peilstok in de loep. Wat is volgens de peilstokprocedure je volgende handeling?'); }, 560);
          return;
        }
        if (S.dip === 1) return errOnce('dirtyback', node, 'Eerst schoonvegen', 'Steek je de peilstok vuil terug, dan blijft de oude oliefilm op de stok zitten en lees je straks nog steeds een verkeerde waarde af. Veeg hem eerst schoon met de pluisvrije doek.');
        if (S.dip === 2) {
          S.dip = 3; pushIn(); hideZoom(); neutral('De peilstok zit volledig in de buis.');
          return WP.ok('Volledig teruggestoken', 'Druk de peilstok helemaal tot de aanslag in de buis. Zit hij niet volledig in, dan lees je een te laag peil af.<br><strong>Volgende:</strong> trek de peilstok opnieuw uit.');
        }
        if (S.dip === 3) {
          S.dip = 4; $('ex3-dipoil').setAttribute('y1', '392'); $('ex3-dipoil').setAttribute('opacity', '.75'); pullOut();
          later(function () { showZoom('Loep · punt van de peilstok', dipZoom('film', L0)); readBtn();
            WP.info('Opnieuw uitgetrokken', 'Houd de stok schuin omlaag, zodat de olie niet omhoog loopt, en kijk in de loep. Tik op <strong>Peil aflezen</strong>.'); }, 560);
          return;
        }
        return WP.info('Lees eerst af', 'Tik onder de motorruimte op Peil aflezen.');
      }
      if (a === 'read') {
        if (S.dip === 1) return errOnce('read1', node, 'Eerste aflezing klopt niet', 'Na de eerste keer uittrekken zit de olie langs de hele stok: tijdens het rijden spat olie omhoog in de peilstokbuis en bij het uittrekken veegt de stok langs de wand. Veeg hem eerst schoon met een pluisvrije doek, steek hem volledig terug en trek hem opnieuw uit.');
        if (S.dip === 2) return errOnce('read2', node, 'Niets af te lezen', 'De stok is schoon: er zit nog geen olie op. Steek hem eerst volledig terug en trek hem dan opnieuw uit.');
        if (S.dip === 4) {
          return ask('Waar staat het oliepeil op de peilstok?', 'dip', [
            { id: 'dip-low', label: 'Onder MIN – motor niet meer gebruiken', fb: 'Kijk goed in de loep: de oliefilm loopt nét over het MIN-merkje heen. Onder MIN zou de film vóór het onderste merkje ophouden.' },
            { id: 'dip-justmin', ok: true, label: 'Net boven MIN – bijvullen tot ongeveer het midden (ca. 0,5 L)' },
            { id: 'dip-mid', label: 'Midden tussen MIN en MAX – in orde', fb: 'De oliefilm komt maar net boven het MIN-merkje, niet tot halverwege het gearceerde deel. Het peil is aan de lage kant.' },
            { id: 'dip-high', label: 'Boven MAX – te veel olie', fb: 'Boven MAX zou de oliefilm voorbij het bovenste merkje (MAX, richting handgreep) lopen. Hier stopt de film vlak bij MIN.' }
          ], function () {
            S.dip = 0; pushIn();
            completeCheck('dip', 'Oliepeil: net boven MIN', 'Tussen MIN en MAX zit bij de meeste motoren ongeveer 1 liter. Het peil is aan de lage kant: straks vul je ca. 0,5 L bij met de voorgeschreven olie. De peilstok zit weer volledig in de buis.');
          });
        }
        return WP.info('Peilstok zit in de buis', 'Trek de peilstok eerst uit.');
      }
    }
    function startCond() {
      if (WP.isDone('cond')) return WP.info('Al beoordeeld', 'Je hebt de vuldop al bekeken.');
      cancelTask(); S.task = 'cond'; capOpen(true);
      later(function () { if (S.task === 'cond') showZoom('Loep · binnenkant olievuldop', capZoom()); }, 420);
      WP.info('Vuldop eraf', 'Bekijk de binnenkant van de dop en de rand van de vulopening. Wat betekent deze aanslag?');
      ask('Wat zie je aan de binnenkant van de vuldop en wat doe je ermee?', 'cond', [
        { id: 'cond-water', ok: true, label: 'Lichte ‘koffie met melk’-aanslag: condens (korte ritten) of koelvloeistof in de olie → noteren en advies voor nader onderzoek' },
        { id: 'cond-ok', label: 'Normale kleur van verse olie – niets aan de hand', fb: 'Verse olie is helder lichtbruin tot amber. Een lichte, romige aanslag is een emulsie van olie met water: dat is niet normaal en moet je melden.' },
        { id: 'cond-burnt', label: 'Verbrande olie door oververhitting → direct verversen', fb: 'Verbrande olie is juist zwart, dik en stroperig en ruikt verbrand. Deze aanslag is licht en romig: dat wijst op water (condens of koelvloeistof) in de olie.' },
        { id: 'cond-metal', label: 'Metaalslijpsel → lagerschade', fb: 'Metaaldeeltjes zie je als glinstering in de olie of op de magnetische carterplug, niet als lichte, romige aanslag.' }
      ], function () {
        capOpen(false);
        completeCheck('cond', 'Juist: emulsie aan de vuldop', 'Lichtgrijze/beige smurrie (‘koffie met melk’) = water in de olie. Bij veel korte ritten wordt de motor niet warm genoeg en slaat condens neer in de vuldop. Komt het terug of daalt de koelvloeistof, dan kan er koelvloeistof in de olie lekken (koppakking, oliekoeler) → nader onderzoek. De vuldop zit weer dicht.');
      });
    }
    function startTank(kind) {
      if (WP.isDone(kind)) return WP.info('Al gecontroleerd', 'Dit reservoir heb je al gecontroleerd.');
      cancelTask(); S.task = kind;
      if (kind === 'cool') {
        showZoom('Expansievat koelvloeistof (van buitenaf)', tankZoom('cool'));
        WP.info('Expansievat', 'Lees het peil af in de loep.');
        return ask('Hoe staat het met de koelvloeistof?', 'cool', [
          { id: 'cool-ok', ok: true, label: 'Peil tussen MIN en MAX – in orde, dop dicht laten' },
          { id: 'cool-low', label: 'Onder MIN – bijvullen', fb: 'Kijk goed in de loep: de roze vloeistof staat tussen de MIN- en de MAX-streep. Bijvullen is niet nodig (en bij een warme motor open je de dop sowieso niet).' },
          { id: 'cool-open', label: 'Niet goed te zien – dop even openen om te kijken', title: 'Nooit openen bij een warme motor!', fb: 'Het koelsysteem staat onder druk: kokende koelvloeistof en stoom spuiten eruit → ernstige brandwonden. Het reservoir is doorzichtig: lees het peil van buitenaf af.' }
        ], function () {
          completeCheck('cool', 'Koelvloeistof: peil in orde', 'Je leest het peil van buitenaf af op het doorzichtige expansievat – de dop blijft dicht. Een warme motor geeft een iets hoger peil (vloeistof zet uit). De vorstbescherming meet je later bij een koude motor met een refractometer.');
        });
      }
      if (kind === 'brake') {
        showZoom('Remvloeistofreservoir', tankZoom('brake'));
        WP.info('Remvloeistofreservoir', 'Lees het peil af in de loep.');
        return ask('Hoe staat het met de remvloeistof?', 'brake', [
          { id: 'brake-ok', label: 'Tussen MIN en MAX – in orde', fb: 'De vloeistof staat precies op de MIN-streep, niet ertussen. Lager mag het niet worden.' },
          { id: 'brake-min', ok: true, label: 'Op MIN – bijvullen met de juiste remvloeistof én de oorzaak laten controleren' },
          { id: 'brake-max', label: 'Boven MAX – te vol', fb: 'Boven MAX zou de vloeistof boven de bovenste streep staan. Hier staat hij helemaal onderaan, op MIN.' }
        ], function () {
          completeCheck('brake', 'Remvloeistof: peil op MIN', 'Als de remblokken slijten, schuiven de remzuigers verder uit en zakt het peil langzaam. Bij een laag peil controleer je dus altijd remblokken en leidingen op lekkage. Op de dop staat het type: DOT 4.');
        });
      }
      showZoom('Ruitensproeierreservoir', tankZoom('wash'));
      WP.info('Ruitensproeierreservoir', 'Bekijk het vulniveau. Denk aan de tijd van het jaar.');
      ask('Wat doe je met de ruitensproeiervloeistof?', 'wash', [
        { id: 'wash-winter', ok: true, label: 'Bijna leeg – bijvullen met wintervloeistof (met antivries)' },
        { id: 'wash-water', label: 'Bijna leeg – bijvullen met kraanwater', fb: 'Het is december (1 °C buiten): kraanwater bevriest in reservoir, pomp en leidingen en op de ruit. Bovendien geeft kalk verstopte sproeiers.' },
        { id: 'wash-ok', label: 'Er zit nog wat in – niets doen', fb: 'Het reservoir is bijna leeg. In de winter (pekel, vuil) verbruik je veel sproeiervloeistof; zonder schone ruit is de auto niet veilig. Vul bij.' }
      ], function () {
        completeCheck('wash', 'Sproeiervloeistof: bijna leeg', 'In de winter gebruik je wintervloeistof met antivries (bijv. tot −20 °C). Die bevriest niet in het reservoir of op de ruit.');
      });
    }
    function coolTrap(node) {
      var st = $('ex3-steam'); st.classList.remove('ex3-steam-on'); void st.getBoundingClientRect(); st.classList.add('ex3-steam-on');
      if (S.flags.trap) { markBad(node); return WP.warn('Niet openen!', 'Nog steeds: de motor is warm, het systeem staat onder druk. Lees het peil van buitenaf af op het expansievat.'); }
      errOnce('trap', node, 'STOP – heet systeem onder druk!', 'De motor is warm (92 °C). Het koelsysteem staat onder overdruk (ca. 1–1,5 bar), daardoor kookt de koelvloeistof pas boven 100 °C. Draai je de dop open, dan valt de druk weg: kokende koelvloeistof en stoom spuiten eruit → ernstige brandwonden. Lees het peil van buitenaf af op het doorzichtige expansievat (MIN/MAX). Open alleen bij een koude motor.');
    }
    function checkAct(a, node) {
      if (S.busy) return;
      if (S.task === 'dip' && ['dipstick', 'cloth', 'read'].indexOf(a) < 0) return WP.info('Rond eerst de peilstokmeting af', 'De peilstok is nog uit de buis. Maak de peilstokprocedure eerst af.');
      if (a === 'dipstick' || a === 'cloth' || a === 'read') return dipAct(a, node);
      if (a === 'oilcap') return startCond();
      if (a === 'cooltank') return startTank('cool');
      if (a === 'brake') return startTank('brake');
      if (a === 'washer') return startTank('wash');
      if (a === 'level' || a === 'key' || a === 'wait') return WP.info('Al gedaan', 'De meetvoorwaarden zijn in orde.');
    }

    /* ---------- fase 3: bijvullen ---------- */
    var BOTTLES = [
      { k: 'oil', n1: 'Motorolie', n2: '5W-30 · 1 L' }, { k: 'cool', n1: 'Koelvloeistof', n2: 'G13 concentraat' }, { k: 'brake', n1: 'Remvloeistof', n2: 'DOT 4' },
      { k: 'wwin', n1: 'Ruitensproeier', n2: 'winter −20 °C' }, { k: 'wsum', n1: 'Ruitensproeier', n2: 'zomer' }, { k: 'water', n1: 'Kraanwater', n2: 'uit de kraan' }, { k: 'clean', n1: 'Remmen-', n2: 'reiniger (spray)' }
    ];
    function bottleArt(k, cx) {
      var B = 176;
      if (k === 'oil') return '<path d="M' + (cx - 32) + ',88 q-2,-26 24,-28 h14 v12 h-12 q-10,2 -10,16 z" fill="#1d1d1f"/>' +
        '<rect x="' + (cx - 38) + '" y="84" width="76" height="' + (B - 84) + '" rx="10" fill="#1d1d1f"/><rect x="' + (cx + 4) + '" y="60" width="18" height="28" fill="#1d1d1f"/><rect x="' + (cx + 1) + '" y="50" width="24" height="12" rx="3" fill="#c62828"/>' +
        '<rect x="' + (cx - 33) + '" y="108" width="66" height="44" rx="4" fill="#e2b007"/><text x="' + cx + '" y="135" text-anchor="middle" font-size="15" font-weight="800" fill="#1d1d1f">5W-30</text>' +
        '<rect x="' + (cx - 34) + '" y="90" width="5" height="80" rx="2" fill="#fff" opacity=".12"/>';
      if (k === 'cool') return '<rect x="' + (cx - 10) + '" y="60" width="20" height="22" fill="#b8389e"/><rect x="' + (cx - 13) + '" y="50" width="26" height="12" rx="3" fill="#f5f5f5" stroke="#ccc"/>' +
        '<rect x="' + (cx - 30) + '" y="78" width="60" height="' + (B - 78) + '" rx="12" fill="#b8389e" fill-opacity=".9"/><rect x="' + (cx - 25) + '" y="108" width="50" height="40" rx="4" fill="#fff"/>' +
        '<text x="' + cx + '" y="134" text-anchor="middle" font-size="16" font-weight="800" fill="#8a1d75">G13</text><rect x="' + (cx - 26) + '" y="84" width="5" height="84" rx="2" fill="#fff" opacity=".2"/>';
      if (k === 'brake') return '<rect x="' + (cx - 8) + '" y="88" width="16" height="16" fill="#e9e9e6"/><rect x="' + (cx - 12) + '" y="78" width="24" height="12" rx="3" fill="#1d1d1f"/>' +
        '<rect x="' + (cx - 32) + '" y="102" width="64" height="' + (B - 102) + '" rx="8" fill="#f3f3f0" stroke="#c9c9c4" stroke-width="1.5"/><rect x="' + (cx - 29) + '" y="118" width="58" height="38" rx="3" fill="#f2c200"/>' +
        '<text x="' + cx + '" y="142" text-anchor="middle" font-size="15" font-weight="800" fill="#1d1d1f">DOT 4</text>';
      if (k === 'wwin' || k === 'wsum') {
        var col = k === 'wwin' ? '#2468c8' : '#e5b81a', tc = k === 'wwin' ? '#1d4f99' : '#7a5c00';
        var ic = k === 'wwin' ? '<path d="M' + cx + ',119 v18 M' + (cx - 8) + ',123.5 l16,9 M' + (cx - 8) + ',132.5 l16,-9" stroke="#2b7bd6" stroke-width="2.5" stroke-linecap="round"/>'
          : '<circle cx="' + cx + '" cy="128" r="6" fill="#f0a500"/><path d="M' + (cx - 11) + ',128 h4 M' + (cx + 7) + ',128 h4 M' + cx + ',117 v4 M' + cx + ',135 v4" stroke="#f0a500" stroke-width="2.5"/>';
        return '<rect x="' + (cx + 14) + '" y="66" width="18" height="20" fill="' + col + '"/><rect x="' + (cx + 11) + '" y="58" width="24" height="10" rx="3" fill="#fff" stroke="#ccc"/>' +
          '<rect x="' + (cx - 40) + '" y="84" width="80" height="' + (B - 84) + '" rx="10" fill="' + col + '"/><rect x="' + (cx - 32) + '" y="92" width="34" height="12" rx="6" fill="#cfd4da"/>' +
          '<rect x="' + (cx - 32) + '" y="112" width="64" height="50" rx="5" fill="#fff"/>' + ic +
          '<text x="' + cx + '" y="156" text-anchor="middle" font-size="15" font-weight="800" fill="' + tc + '">' + (k === 'wwin' ? '−20 °C' : 'zomer') + '</text>';
      }
      if (k === 'water') return '<rect x="' + (cx - 8) + '" y="66" width="16" height="22" fill="#cfe8f7" stroke="#8fb8d3"/><rect x="' + (cx - 10) + '" y="58" width="20" height="10" rx="2" fill="#3a88c8"/>' +
        '<rect x="' + (cx - 24) + '" y="86" width="48" height="' + (B - 86) + '" rx="14" fill="#e3f2fb" fill-opacity=".8" stroke="#8fb8d3" stroke-width="1.5"/>' +
        '<rect x="' + (cx - 22) + '" y="104" width="44" height="70" rx="10" fill="#9fd0ef" fill-opacity=".65"/><path d="M' + (cx - 24) + ',120 h48 M' + (cx - 24) + ',150 h48" stroke="#8fb8d3" stroke-width="1.5"/>';
      return '<rect x="' + (cx - 4) + '" y="54" width="8" height="12" fill="#333"/><path d="M' + (cx - 20) + ',78 q0,-14 20,-14 q20,0 20,14 z" fill="#c9ced4"/>' +
        '<rect x="' + (cx - 22) + '" y="76" width="44" height="' + (B - 76) + '" rx="6" fill="#d22f2f"/><rect x="' + (cx - 22) + '" y="76" width="44" height="6" fill="#c9ced4"/><rect x="' + (cx - 22) + '" y="' + (B - 6) + '" width="44" height="6" fill="#c9ced4"/>' +
        '<rect x="' + (cx - 22) + '" y="108" width="44" height="30" fill="#fff" opacity=".92"/><circle cx="' + cx + '" cy="123" r="10" fill="none" stroke="#333" stroke-width="3"/><circle cx="' + cx + '" cy="123" r="3" fill="#333"/>';
    }
    function shelfSvg() {
      var s = '<svg id="ex3-shelf" viewBox="0 0 960 270" class="w-full h-auto block rounded-xl" role="group" aria-label="Vloeistoffenkast">' +
        '<defs><pattern id="ex3-peg" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#d5d9de"/><circle cx="12" cy="12" r="2.2" fill="#b4bac2"/></pattern></defs>' +
        '<rect width="960" height="270" fill="url(#ex3-peg)"/>' +
        '<text x="16" y="28" font-size="16" font-weight="800" fill="#1B1918">Vloeistoffenkast</text>' +
        '<rect x="0" y="176" width="960" height="14" fill="#8b6b47"/><rect x="0" y="190" width="960" height="5" fill="#000" opacity=".15"/>' +
        '<rect x="8" y="200" width="944" height="64" rx="10" fill="#fff" opacity=".95"/>';
      BOTTLES.forEach(function (b, i) {
        var cx = 70 + i * 136;
        s += '<g class="tap" data-act="b-' + b.k + '" role="button" tabindex="0" aria-label="Fles ' + b.n1 + ' ' + b.n2 + '">' +
          '<g class="ex3-btl" style="transition:transform .2s ease">' + bottleArt(b.k, cx) + '</g>' +
          '<text x="' + cx + '" y="226" text-anchor="middle" font-size="15" font-weight="800" fill="#1B1918">' + b.n1 + '</text>' +
          '<text x="' + cx + '" y="249" text-anchor="middle" font-size="15" fill="#4b5563">' + b.n2 + '</text>' +
          '<rect class="hit" x="' + (cx - 64) + '" y="40" width="128" height="226" rx="10"/></g>';
      });
      return s + '</svg>';
    }
    function fmtL(n) { return n.toFixed(2).replace('.', ',') + ' L'; }
    function nameOf(k) { for (var i = 0; i < BOTTLES.length; i++) if (BOTTLES[i].k === k) return BOTTLES[i].n1 + ' (' + BOTTLES[i].n2 + ')'; return k; }
    function renderFill() {
      setPanel('<div class="text-[15px] px-1"><strong>Bijvullen:</strong> tik op een fles in de kast en daarna op de juiste vulopening of het juiste reservoir in de motorruimte. Gekozen fles: <strong id="ex3-selname">geen</strong></div>' +
        '<div id="ex3-pour"></div>' + shelfSvg());
    }
    function startFill(title, msg) {
      S.phase = 'fill'; S.task = null; renderFill();
      WP.ok(title, msg + '<br><strong>Alle controles gedaan. Volgende:</strong> vul bij wat nodig is. Tik eerst op een fles in de vloeistoffenkast (onder de motorruimte) en daarna op de juiste vulopening of het juiste reservoir.');
    }
    function setSel(k) {
      S.sel = k;
      WP.$all('#ex3-shelf [data-act]', stage).forEach(function (g) {
        var on = g.getAttribute('data-act') === 'b-' + k;
        g.classList.toggle('ex3-sel', on); WP.$('.ex3-btl', g).style.transform = on ? 'translateY(-12px)' : '';
      });
      var sn = $('ex3-selname'); if (sn) sn.textContent = k ? nameOf(k) : 'geen';
    }
    function bottleOff(k) { var g = WP.$('#ex3-shelf [data-act="b-' + k + '"]', stage); if (g) { g.style.opacity = '.35'; } }
    function wrongMsg(b, t) {
      if (b === 'clean') return 'Remmenreiniger is een ontvettend oplosmiddel in een spuitbus om remdelen schoon te maken – géén vulvloeistof. In een reservoir of motor tast het rubbers en afdichtingen aan.';
      if (t === 'cooltank') return 'Het koelvloeistofpeil staat tussen MIN en MAX: bijvullen is niet nodig. En bij een warme motor open je het expansievat nooit (overdruk, brandwonden).';
      if (t === 'dipstick') return 'De peilstokbuis is geen vulopening. Motorolie vul je bij via de olievuldop op het kleppendeksel (oliekan-symbool).';
      if (t === 'brake') {
        if (b === 'cool') return 'Koelvloeistof hoort nooit in het remsysteem: het water erin verlaagt het kookpunt (dampbellen bij hard remmen) en de stoffen erin laten de rubbers zwellen. Gevolg: remuitval. Het hele remsysteem moet dan gespoeld en alle rubbers vervangen worden.';
        if (b === 'oil') return 'Motorolie (minerale olie) laat de rubbers in het remsysteem opzwellen: cups en afdichtingen gaan lekken → remuitval. Alleen remvloeistof volgens de dop (DOT 4).';
        return 'Water of sproeiervloeistof in het remsysteem verlaagt het kookpunt drastisch: bij hard remmen ontstaan dampbellen en zakt het rempedaal door. Remvloeistof is hygroscopisch en moet juist zo droog mogelijk blijven.';
      }
      if (t === 'oilcap') {
        if (b === 'brake') return 'Remvloeistof smeert niet en tast de motor aan. Via de olievuldop gaat alleen motorolie volgens specificatie (5W-30).';
        if (b === 'cool') return 'Koelvloeistof in de olie geeft juist die ‘koffie met melk’-emulsie: de olie smeert niet meer → lagerschade. Alleen motorolie 5W-30.';
        return 'Water of sproeiervloeistof in de motorolie vormt een emulsie; de smering valt weg → motorschade. Via de olievuldop alleen motorolie 5W-30.';
      }
      if (t === 'washer') {
        if (b === 'water') return 'Het is december: puur kraanwater bevriest in reservoir, pomp en leidingen (scheuren) en op de ruit. Kalk verstopt bovendien de sproeiers. Gebruik wintervloeistof met antivries.';
        if (b === 'wsum') return 'Zomervloeistof bevat geen antivries. In december bevriest dit in het reservoir en op de ruit → geen zicht. Kies wintervloeistof (tot −20 °C).';
        if (b === 'oil') return 'Olie op de voorruit geeft een vettige waas: je ziet niets meer. Pomp en leidingen raken vervuild.';
        if (b === 'brake') return 'Remvloeistof is giftig, tast lak en rubbers aan en hoort niet in het sproeiersysteem. En je hebt hem nodig voor het remreservoir.';
        return 'Koelvloeistof hoort niet in het sproeierreservoir: het is giftig (glycol) en geeft een vettige film op de ruit. Gebruik ruitensproeiervloeistof voor de winter.';
      }
      return 'Deze combinatie klopt niet.';
    }
    function afterFill(title, msg) {
      if (S.filled.oil && S.filled.brake && S.filled.wwin) {
        WP.completeStep('fill'); return startReport(title, msg);
      }
      WP.ok(title, msg + '<br><strong>Volgende:</strong> kies de volgende fles die je nodig hebt.');
    }
    function renderPour() {
      $('ex3-pour').innerHTML = '<div class="flex flex-wrap items-center gap-3 border-2 border-[#ED1A3B] rounded-xl p-3 bg-white">' +
        '<div class="font-extrabold">Motorolie 5W-30 bijvullen</div><div class="text-[15px]">Bijgevuld: <strong id="ex3-added">' + fmtL(S.added) + '</strong></div>' +
        '<button type="button" class="btn btn-dark" data-act="pour">+ 0,25 L gieten</button><button type="button" class="btn btn-primary" data-act="pour-done">Klaar – peil controleren</button></div>';
    }
    function doFill(t, b) {
      if (b === 'oil') {
        S.task = 'pour'; capOpen(true); renderPour();
        showZoom('Oliepeil op de peilstok tijdens bijvullen', dipZoom('film', L0 + S.added));
        return WP.ok('Juiste olie: 5W-30', 'Motorolie volgens fabrieksspecificatie (viscositeit 5W-30 + norm van de fabrikant). Giet in stapjes via de vulopening en houd het peil in de gaten: tussen MIN en MAX zit ongeveer 1 L.');
      }
      if (b === 'brake') {
        S.filled.brake = true; setSel(null); bottleOff('brake'); var g = $('ex3-lq-brake'); g.style.transform = 'translateY(' + (232 - 206) + 'px)';
        return afterFill('Remvloeistof DOT 4 bijgevuld', 'Tot tussen MIN en MAX. Gebruik een nieuwe, gesloten fles en draai de doppen direct dicht: remvloeistof is hygroscopisch (trekt vocht aan), daardoor daalt het kookpunt. Gemorst? Direct afspoelen, het tast lak aan.');
      }
      S.filled.wwin = true; setSel(null); bottleOff('wwin'); $('ex3-lq-wash').style.transform = 'translateY(' + (404 - 394) + 'px)';
      return afterFill('Wintervloeistof bijgevuld', 'Ruitensproeiervloeistof met antivries tot −20 °C: bevriest niet in reservoir, pomp of op de ruit en reinigt pekel en vuil van de ruit.');
    }
    function fillAct(a, node) {
      if (S.task === 'pour') {
        if (a === 'pour') {
          if (S.added >= 0.75) return errOnce('overmax', node, 'Stop – dan kom je boven MAX', 'Nog 0,25 L erbij brengt het peil boven de MAX-markering. Te veel olie: de krukas slaat in de olie → schuimvorming, slechtere smering, olie in de carterventilatie en katalysator. Te veel olie moet je weer afzuigen.');
          S.added += 0.25; setFilm(L0 + S.added); $('ex3-added').textContent = fmtL(S.added); WP.sound.click(); return;
        }
        if (a === 'pour-done') {
          if (S.added === 0) return errOnce('pour0', node, 'Nog niets bijgevuld', 'Het peil staat net boven MIN. Vul eerst olie bij tot ongeveer het midden tussen MIN en MAX.');
          if (S.added < 0.5) return errOnce('pour25', node, 'Peil nog te laag', 'Met 0,25 L zit het peil nog in het onderste kwart. Vul bij tot ongeveer het midden tussen MIN en MAX (in totaal ca. 0,5 L).');
          S.filled.oil = true; S.task = null; capOpen(false); setSel(null); bottleOff('oil'); $('ex3-pour').innerHTML = ''; later(hideZoom, 1200);
          return afterFill('Olie bijgevuld: ' + fmtL(S.added), 'Het peil staat nu tussen MIN en MAX. Nooit boven MAX vullen (schuimvorming). Tip: wacht na het bijvullen even en peil daarna opnieuw. Vuldop goed dichtdraaien.');
        }
        return WP.info('Eerst de olie afmaken', 'Vul de motorolie af en tik op ‘Klaar – peil controleren’.');
      }
      if (a.indexOf('b-') === 0) {
        var k = a.slice(2);
        if (S.filled[k]) return WP.info('Al gebruikt', 'Met deze fles heb je al bijgevuld.');
        if (S.sel === k) { setSel(null); return WP.info('Fles teruggezet', 'Kies een fles.'); }
        setSel(k); return WP.info('Gekozen: ' + nameOf(k), 'Tik nu in de motorruimte op de vulopening of het reservoir waar deze vloeistof in moet.');
      }
      var T = { oilcap: 'oil', brake: 'brake', washer: 'wwin', cooltank: 'cool', dipstick: 'dip' };
      if (T[a]) {
        if (!S.sel) return WP.info('Kies eerst een fles', 'Tik eerst in de vloeistoffenkast op de fles die je wilt gebruiken.');
        var b = S.sel;
        if ((a === 'oilcap' && b === 'oil') || (a === 'brake' && b === 'brake') || (a === 'washer' && b === 'wwin')) return doFill(a, b);
        if ((a === 'oilcap' && S.filled.oil) || (a === 'brake' && S.filled.brake) || (a === 'washer' && S.filled.wwin)) return WP.info('Al bijgevuld', 'Dit reservoir heb je al op peil gebracht.');
        return errOnce('fill-' + b + '-' + a, node, 'Verkeerde vloeistof!', wrongMsg(b, a));
      }
      return WP.info('Bijvullen', 'Kies een fles in de kast en tik daarna op het juiste reservoir.');
    }

    /* ---------- fase 4: rapportage ---------- */
    function startReport(title, msg) {
      S.phase = 'report';
      var amt = fmtL(S.added);
      var R = [
        { k: 'oil', name: '🛢️ Motorolie', items: [
          { id: 'rep-oil-ok', ok: true, label: 'Peil net boven MIN; ' + amt + ' motorolie 5W-30 bijgevuld tot tussen MIN en MAX. Lichte ‘koffie met melk’-aanslag in vuldop → advies: koelvloeistofpeil volgen, bij terugkeer nader onderzoek (koppakking/oliekoeler).' },
          { id: 'rep-oil-x1', label: 'Peil in orde, niets bijgevuld. Olie ziet er goed uit.', fb: 'Dit klopt niet met wat je hebt gemeten en gedaan: het peil stond net boven MIN, je hebt bijgevuld en je zag een emulsie in de vuldop. Een rapportage moet feitelijk zijn.' },
          { id: 'rep-oil-x2', label: 'Peil laag; olie bijgevuld. Vuldop vies.', fb: 'Te vaag: noteer hoeveel en welke olie (viscositeit/specificatie) je hebt bijgevuld, wat je precies zag (emulsie) en geef een concreet advies.' }] },
        { k: 'cool', name: '🌡️ Koelvloeistof', items: [
          { id: 'rep-cool-ok', ok: true, label: 'Peil tussen MIN en MAX, van buitenaf afgelezen bij warme motor; dop niet geopend, niets bijgevuld. Advies: vorstbescherming meten bij koude motor.' },
          { id: 'rep-cool-x1', label: 'Peil tussen MIN en MAX; dop geopend en aangevuld met kraanwater.', fb: 'Je hebt de dop niet geopend (warm, onder druk) en niets bijgevuld. Kraanwater hoort er ook niet in: kalk en geen antivries.' },
          { id: 'rep-cool-x2', label: 'Peil onder MIN; koelsysteem lekt, radiateur vervangen.', fb: 'Het peil stond tussen MIN en MAX en je hebt geen lekkage vastgesteld. Schrijf alleen op wat je echt hebt gemeten.' }] },
        { k: 'brake', name: '🛑 Remvloeistof', items: [
          { id: 'rep-brake-ok', ok: true, label: 'Peil op MIN; bijgevuld met remvloeistof DOT 4 tot tussen MIN en MAX. Advies: remblokken en leidingen controleren, vochtgehalte meten met remvloeistoftester.' },
          { id: 'rep-brake-x1', label: 'Peil op MIN; bijgevuld. Verder geen bijzonderheden.', fb: 'Noteer het type (DOT 4) en geef advies: een dalend remvloeistofpeil wijst op remblokslijtage of lekkage. Dat moet gecontroleerd worden.' },
          { id: 'rep-brake-x2', label: 'Peil op MIN; tot boven MAX bijgevuld, dan kan de klant weer even.', fb: 'Nooit boven MAX: bij het terugdrukken van remzuigers (nieuwe blokken) loopt het reservoir over en remvloeistof tast lak aan. Jij hebt tot tussen MIN en MAX gevuld.' }] },
        { k: 'wash', name: '💧 Ruitensproeiervloeistof', items: [
          { id: 'rep-wash-ok', ok: true, label: 'Reservoir bijna leeg; bijgevuld met ruitensproeiervloeistof winter (tot −20 °C).' },
          { id: 'rep-wash-x1', label: 'Reservoir bijna leeg; bijgevuld met kraanwater.', fb: 'Je hebt wintervloeistof gebruikt – terecht, want kraanwater bevriest in december. Noteer wat je echt hebt gedaan.' },
          { id: 'rep-wash-x2', label: 'Reservoir bijna leeg; klant moet zelf bijvullen.', fb: 'Je hebt het zelf bijgevuld. Noteer wat je gedaan hebt, met type en vorstbescherming.' }] }
      ];
      var html = '<div class="font-extrabold text-[16px] px-1">Werkorder – rapportage vloeistofcheck: kies per vloeistof de juiste regel</div>';
      R.forEach(function (g) {
        g.items.forEach(function (it) { OPTS[it.id] = { ok: !!it.ok, fb: it.fb, title: 'Klopt niet met je werk', grp: 'rep-' + g.k, onRight: (function (k) { return function () { repDone(k); }; })(g.k) }; });
        html += '<div class="border border-gray-200 rounded-xl p-3"><div class="font-extrabold mb-2">' + g.name + '</div><div class="grid gap-2">' +
          WP.shuffle(g.items).map(function (it) { return tileBtn(it.id, 'rep-' + g.k, it.label); }).join('') + '</div></div>';
      });
      setPanel(html); hideZoom();
      WP.ok(title, msg + '<br><strong>Alles bijgevuld. Volgende:</strong> maak de rapportage. Kies per vloeistof de regel die precies beschrijft wat je hebt gemeten, gedaan en geadviseerd.');
    }
    function repDone(k) {
      S.rep[k] = true;
      var n = ['oil', 'cool', 'brake', 'wash'].filter(function (x) { return S.rep[x]; }).length;
      if (n < 4) return WP.ok('Goed genoteerd (' + n + '/4)', 'Feitelijk en volledig: peil, wat je hebt gedaan (type en hoeveelheid) en advies.');
      WP.completeStep('report'); S.phase = 'done';
      WP.ok('Rapportage compleet', 'De werkorder is volledig ingevuld. Motorkap kan dicht.');
      later(function () {
        WP.finish({ summary: '<ul class="list-disc pl-5 space-y-1">' +
          '<li>Oliepeil meten: auto vlak, motor uit, bij een warme motor ca. 5 minuten wachten.</li>' +
          '<li>Peilstok: uittrekken → schoonvegen met pluisvrije doek → volledig terugsteken → opnieuw uittrekken → aflezen. Tussen MIN en MAX zit ca. 1 L.</li>' +
          '<li>‘Koffie met melk’ in de vuldop = water in de olie (condens of koelvloeistof) → noteren en advies.</li>' +
          '<li>Expansievat bij een warme motor nooit openen (overdruk, brandwonden): peil van buitenaf aflezen.</li>' +
          '<li>Remvloeistof (DOT 4) is hygroscopisch; peil op MIN → oorzaak laten controleren (remblokslijtage of lekkage).</li>' +
          '<li>Nooit vloeistoffen verwisselen: olie of koelvloeistof in het remsysteem = remuitval. In december wintervloeistof in de sproeier, geen kraanwater.</li>' +
          '<li>Olie niet boven MAX (schuimvorming). Rapporteer per vloeistof: peil, wat bijgevuld (type + hoeveelheid) en advies.</li></ul>' });
      }, 900);
    }

    /* ---------- event-afhandeling ---------- */
    function act(a, node) {
      if (S.phase === 'done' || !a) return;
      if (OPTS[a]) return pick(a, node);
      if (a === 'coolcap') return coolTrap(node);
      if (a === 'battery') return WP.info('Accu', 'De accu hoort niet bij deze vloeistofcheck. Richt je op motorolie, koelvloeistof, remvloeistof en ruitensproeiervloeistof.');
      if (S.phase === 'prep') return prepAct(a, node);
      if (S.phase === 'check') return checkAct(a, node);
      if (S.phase === 'fill') return fillAct(a, node);
      if (S.phase === 'report') return WP.info('Rapportage invullen', 'Kies onder de motorruimte per vloeistof de juiste rapportageregel.');
    }
    function onClick(e) { var n = e.target.closest('[data-act]'); if (n && stage.contains(n)) act(n.getAttribute('data-act'), n); }
    function onKey(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var n = e.target.closest('[data-act]'); if (!n || n.tagName === 'BUTTON') return;
      e.preventDefault(); act(n.getAttribute('data-act'), n);
    }
    stage.addEventListener('click', onClick);
    stage.addEventListener('keydown', onKey);
    neutral('Tik op de onderdelen in de motorruimte. Begin met de meetvoorwaarden.');

    return function cleanup() {
      timers.forEach(clearTimeout); timers = [];
      stage.removeEventListener('click', onClick); stage.removeEventListener('keydown', onKey);
    };
  }
});
