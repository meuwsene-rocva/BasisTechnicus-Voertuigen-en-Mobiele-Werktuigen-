/* Oefening 3 – Band repareren: noodprop & combi-reparatie
   Deel A (langs de weg): eigen veiligheid in de juiste volgorde, lek zoeken en zone beoordelen,
   noodprop (veter) plaatsen met de reparatieset, oppompen, lektest en klantadvies.
   Deel B (werkplaats): markeren, demonteren, binnenkant inspecteren, uitboren, ruwen, reinigen,
   vulkanisatievloeistof mat laten drogen, combi-prop doortrekken en aanrollen, afmonteren en werkorder. */
window.EXERCISES.push({
  order: 3,
  slug: 'band-proppen',
  title: 'Band repareren: noodprop & combi-reparatie',
  level: 'Midden',
  exam: false,
  kd: 'B1-K1 Onderhoud · Banden: lekke band beoordelen en repareren (noodprop en reparatie van binnenuit)',
  short: 'Langs de weg: eerst je eigen veiligheid, dan een noodprop (veter) plaatsen. In de werkplaats: de band professioneel van binnenuit repareren met een combi-prop.',
  intro: 'De VW Golf van de klant (205/55 R16) loopt langzaam leeg: er zit een schroef in de band rechtsvoor. ' +
    '<b>Deel A:</b> je staat met de auto op de vluchtstrook van een N-weg (80 km/h). Zorg eerst voor je eigen veiligheid en plaats daarna een <span class="term">noodprop</span> (veter). ' +
    '<b>Deel B:</b> in de werkplaats repareer je de band professioneel van binnenuit met een <span class="term">combi-prop</span>. ' +
    'Kies steeds het juiste gereedschap, in de juiste volgorde.',
  firstHint: 'Je staat stil op de vluchtstrook en zit nog in de auto. Tik je handelingen in de <b>juiste volgorde</b> aan in de tekening: dashboard, vest, portier, kofferbak.',
  terms: [
    ['Noodprop (veter)', 'Rubberen veter die je van buitenaf in het gat drukt. Alleen een noodoplossing voor onderweg: de binnenkant wordt niet gecontroleerd en het kanaal is niet altijd vochtdicht.'],
    ['Ruimer (rasp)', 'Gereedschap met T-greep waarmee je het steekkanaal schoon, rond en ruw maakt, zodat de veter goed afdicht.'],
    ['Insteeknaald', 'Naald met T-greep en een open oog. Je haalt de veter half door het oog en drukt hem zo in het kanaal.'],
    ['Combi-prop', 'Professionele reparatie van binnenuit: een steel vult het steekkanaal en een patch dicht de binnenzijde vochtdicht af.'],
    ['Inner liner', 'De luchtdichte binnenlaag van een tubeless band. Hierop plak je de patch.'],
    ['Vulkanisatievloeistof', 'Vloeistof die je op het geruwde vlak smeert. Pas als hij mat is (oplosmiddel verdampt) hecht de patch goed.'],
    ['Gevarendriehoek', 'Waarschuwt achteropkomend verkeer. Buiten de bebouwde kom zet je hem ca. 30–50 m achter de auto.'],
    ['EN ISO 20471', 'Norm voor fluorescerende veiligheidskleding met reflecterende strepen. Trek het vest al in de auto aan.']
  ],
  steps: [
    { id: 'veilig', label: 'A · Eigen veiligheid langs de weg' },
    { id: 'lek', label: 'A · Lek zoeken en zone beoordelen' },
    { id: 'prop', label: 'A · Noodprop (veter) plaatsen' },
    { id: 'pomp', label: 'A · Afsnijden, oppompen, lektest' },
    { id: 'advies', label: 'A · Klantadvies geven' },
    { id: 'demont', label: 'B · Markeren, demonteren, binnenkant inspecteren' },
    { id: 'voorb', label: 'B · Uitboren, ruwen en reinigen' },
    { id: 'combi', label: 'B · Combi-prop plaatsen en aanrollen' },
    { id: 'mont', label: 'B · Afsnijden, monteren, balanceren, lektest' },
    { id: 'wo', label: 'B · Werkorder invullen' }
  ],
  mount: function (stage, WP) {
    'use strict';
    var CX = 186; // midden van het steekkanaal in de doorsnede (lokale coördinaten)
    var S = { phase: 'safe', alarm: false, vest: false, out: false, tri: false, leak: 0, ops: null, opi: 0, wrong: {}, wrongC: {}, sw: {}, busy: false, choice: null, pressure: 1.4, pal: null };
    var timers = [], rafs = [], dead = false;
    function later(fn, ms) { timers.push(setTimeout(function () { if (!dead) fn(); }, ms)); }
    function ease(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
    function tween(ms, fn, done) {
      var t0 = null;
      function step(ts) {
        if (dead) return;
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / ms);
        fn(ease(p), p);
        if (p < 1) rafs.push(requestAnimationFrame(step)); else if (done) done();
      }
      rafs.push(requestAnimationFrame(step));
    }
    function f1(v) { return v.toFixed(1).replace('.', ','); }
    function q(id) { return WP.$('#' + id, stage); }
    function show(id, on) { var n = q(id); if (n) n.style.display = on ? '' : 'none'; }
    function tr(id, x, y, extra) { var n = q(id); if (n) n.setAttribute('transform', 'translate(' + x + ',' + y + ')' + (extra || '')); }
    function pill(x, y, txt, o) {
      o = o || {}; var fs = o.fs || 15; var w = Math.round(txt.length * fs * 0.6 + 18); var h = fs + 11;
      var lx = o.left ? x : x - w / 2;
      return '<g' + (o.id ? ' id="' + o.id + '"' : '') + ' pointer-events="none"' + (o.hide ? ' style="display:none"' : '') + '><rect x="' + lx + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '" fill="' + (o.bg || '#fff') + '" stroke="' + (o.stroke || 'rgba(0,0,0,.18)') + '"/>' +
        '<text x="' + (lx + w / 2) + '" y="' + (y + fs * 0.36) + '" text-anchor="middle" font-size="' + fs + '" font-weight="' + (o.fw || 700) + '" fill="' + (o.fg || '#1B1918') + '">' + WP.esc(txt) + '</text></g>';
    }
    var OKP = { bg: '#12805C', fg: '#fff', stroke: '#0d5f44' };
    function tapAttrs(act, label) { return ' class="tap" data-act="' + act + '" role="button" tabindex="0" aria-label="' + WP.esc(label) + '"'; }
    function wrap(txt, n) {
      var out = [], line = '';
      txt.split(' ').forEach(function (w) { if ((line + ' ' + w).trim().length > n) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); });
      if (line) out.push(line);
      return out;
    }

    /* ======================= gereedschap ======================= */
    function can(c1, c2, cap) { return '<rect x="21" y="11" width="22" height="31" rx="4" fill="' + c1 + '" stroke="#475569"/><rect x="21" y="20" width="22" height="12" fill="' + c2 + '"/><rect x="26" y="4" width="12" height="8" rx="2" fill="' + cap + '"/>'; }
    var SH = '\u00ad';
    var TOOLS = {
      tang: { label: 'Tang', icon: '<path d="M8 40 L27 22" stroke="#ED1A3B" stroke-width="7" stroke-linecap="round"/><path d="M20 42 L31 24" stroke="#ED1A3B" stroke-width="7" stroke-linecap="round"/><path d="M27 22 L52 6 M31 24 L56 12" stroke="#9aa2aa" stroke-width="6" stroke-linecap="round"/><circle cx="29" cy="23" r="4" fill="#6b7280"/>' },
      ruimer: { label: 'Ruimer (rasp)', icon: '<rect x="8" y="5" width="34" height="10" rx="5" fill="#1f2937"/><rect x="22" y="15" width="6" height="27" fill="#b8bec5"/><path d="M22 20h6M22 24h6M22 28h6M22 32h6M22 36h6" stroke="#6b7280" stroke-width="1.5"/>' },
      naald: { label: 'Insteek' + SH + 'naald', icon: '<rect x="8" y="5" width="34" height="10" rx="5" fill="#ED1A3B"/><rect x="23" y="15" width="4" height="26" fill="#c7ccd1" stroke="#6b7280" stroke-width=".6"/><rect x="24.2" y="29" width="1.6" height="9" fill="#fff"/><path d="M30 30 Q46 34 52 24" stroke="#8b5a2b" stroke-width="4" fill="none"/>' },
      veter: { label: 'Veters', icon: '<g transform="rotate(-18 32 22)"><rect x="8" y="12" width="48" height="6" rx="3" fill="#7a4a24"/><rect x="8" y="20" width="48" height="6" rx="3" fill="#8b5a2b"/><rect x="8" y="28" width="48" height="6" rx="3" fill="#6b3f1d"/></g>' },
      mes: { label: 'Mes', icon: '<path d="M6 30 L36 30 L40 22 L6 22 Z" fill="#f2c200" stroke="#a57f00"/><path d="M36 22 L58 22 L50 30 L36 30 Z" fill="#d6dbe0" stroke="#6b7280"/>' },
      comp: { label: 'Compres' + SH + 'sor + mano' + SH + 'meter', icon: '<rect x="4" y="12" width="36" height="27" rx="4" fill="#1f2937"/><rect x="4" y="12" width="36" height="7" rx="3" fill="#f97316"/><circle cx="50" cy="22" r="11" fill="#fff" stroke="#374151" stroke-width="2"/><path d="M50 22 L56 16" stroke="#ED1A3B" stroke-width="2"/><path d="M40 33 Q48 41 58 38" stroke="#111" stroke-width="2.5" fill="none"/>' },
      zeep: { label: 'Zeepsop', icon: '<rect x="22" y="14" width="20" height="28" rx="5" fill="#93c5fd" stroke="#2563eb"/><rect x="22" y="24" width="20" height="9" fill="#fff" opacity=".8"/><path d="M26 14 V8 H42 L48 12 H40 V14" fill="#e5e7eb" stroke="#6b7280"/><circle cx="54" cy="10" r="2" fill="#93c5fd"/><circle cx="58" cy="15" r="1.6" fill="#93c5fd"/>' },
      krijt: { label: 'Banden' + SH + 'krijt', icon: '<g transform="rotate(-30 32 22)"><rect x="10" y="17" width="40" height="10" rx="3" fill="#f2c200" stroke="#a57f00"/><path d="M50 17 L58 22 L50 27 Z" fill="#fff8c4" stroke="#a57f00"/></g>' },
      kern: { label: 'Ventielkern' + SH + 'trekker', icon: '<rect x="8" y="18" width="30" height="8" rx="4" fill="#ED1A3B"/><rect x="38" y="20" width="18" height="4" fill="#c7ccd1" stroke="#6b7280" stroke-width=".6"/><rect x="18" y="8" width="8" height="28" rx="4" fill="#b91c1c"/>' },
      machine: { label: 'Banden' + SH + 'wissel' + SH + 'machine', icon: '<rect x="10" y="22" width="34" height="20" rx="2" fill="#2b5da0"/><ellipse cx="27" cy="21" rx="20" ry="5" fill="#ED1A3B"/><rect x="46" y="4" width="6" height="38" fill="#4b5563"/><rect x="28" y="4" width="22" height="5" fill="#4b5563"/><rect x="30" y="9" width="4" height="9" fill="#9aa2aa"/>' },
      boor: { label: 'Hardmetalen boor 6 mm', icon: '<path d="M12 10 H38 Q44 10 44 16 V20 Q44 24 38 24 H30 L28 40 H18 L20 24 H12 Z" fill="#15803d" stroke="#14532d"/><rect x="44" y="15" width="6" height="6" fill="#374151"/><rect x="50" y="16.5" width="12" height="3" fill="#c7ccd1"/><path d="M52 16.5 l2 3 M55 16.5 l2 3 M58 16.5 l2 3" stroke="#6b7280"/>' },
      ruw: { label: 'Ruwschijf (lage toeren)', icon: '<rect x="6" y="18" width="36" height="10" rx="5" fill="#9aa2aa" stroke="#4b5563"/><rect x="42" y="20" width="6" height="6" fill="#374151"/><ellipse cx="53" cy="23" rx="5" ry="15" fill="#8b5a2b" stroke="#5b3a1a"/>' },
      slijp: { label: 'Slijptol grove schijf', bad: 'Een slijptol met grove schijf draait veel te snel en is veel te agressief: het rubber verbrandt en verhardt, en je kunt de staalgordel of het karkas raken. Uitboren doe je met een hardmetalen boor en ruwen met een ruwschijf, allebei op <b>lage toeren</b>.', icon: '<rect x="4" y="16" width="34" height="12" rx="6" fill="#1d4ed8"/><rect x="36" y="12" width="10" height="18" rx="3" fill="#111827"/><ellipse cx="46" cy="34" rx="16" ry="4" fill="#6b7280" stroke="#374151"/><rect x="12" y="10" width="6" height="8" fill="#ED1A3B"/>' },
      zuig: { label: 'Stofzuiger / borstel', icon: '<rect x="8" y="12" width="26" height="28" rx="6" fill="#f2c200" stroke="#a57f00"/><rect x="8" y="10" width="26" height="8" rx="3" fill="#1f2937"/><path d="M34 16 Q50 10 52 26 L52 36" stroke="#374151" stroke-width="4" fill="none"/><rect x="46" y="36" width="14" height="5" rx="2" fill="#374151"/>' },
      pers: { label: 'Perslucht' + SH + 'pistool', bad: 'Werkplaatsperslucht bevat vaak olie- en waternevel uit de compressor. Daarmee maak je het geruwde vlak vet en vochtig: de vulkanisatievloeistof en de patch hechten dan niet. Stof <b>zuig</b> of <b>borstel</b> je weg.', icon: '<path d="M10 14 H44 L50 18 H44 V20 H22 L18 38 H10 L14 20 H10 Z" fill="#2563eb" stroke="#1e3a8a"/><rect x="50" y="16" width="10" height="3" fill="#c7ccd1"/><path d="M12 38 Q6 42 2 40" stroke="#facc15" stroke-width="3" fill="none"/>' },
      voor: { label: 'Voor' + SH + 'reiniger', icon: can('#e5e7eb', '#2563eb', '#1f2937') },
      remr: { label: 'Remmen' + SH + 'reiniger', bad: 'Remmenreiniger is niet bedoeld voor bandenreparatie: het kan het rubber aantasten en laat residu achter. Gebruik de <b>voorreiniger</b> (buffer cleaner) van het reparatiesysteem.', icon: can('#ED1A3B', '#111827', '#111') },
      wd40: { label: 'WD-40', bad: 'WD-40 is een kruipolie: het laat een vette film achter op het rubber. Vulkanisatievloeistof en patch hechten daar niet op, en vet hoort niet in of op een band.', icon: can('#1d4ed8', '#facc15', '#ED1A3B') },
      vulk: { label: 'Vulkanisatie' + SH + 'vloeistof', icon: '<rect x="12" y="18" width="26" height="22" rx="3" fill="#111827" stroke="#374151"/><rect x="12" y="24" width="26" height="8" fill="#f2c200"/><path d="M36 20 L54 4" stroke="#8b5a2b" stroke-width="4"/><path d="M33 23 L38 18" stroke="#111" stroke-width="5"/>' },
      combi: { label: 'Combi-prop', icon: '<rect x="8" y="30" width="48" height="8" rx="4" fill="#4b5563"/><rect x="8" y="30" width="48" height="3" fill="#f97316"/><rect x="28" y="6" width="8" height="26" rx="3" fill="#374151"/><rect x="29" y="2" width="6" height="6" fill="#9aa2aa"/>' },
      roller: { label: 'Drukroller', icon: '<circle cx="18" cy="30" r="10" fill="#9aa2aa" stroke="#374151" stroke-width="2"/><circle cx="18" cy="30" r="3" fill="#374151"/><path d="M18 30 L50 11" stroke="#9aa2aa" stroke-width="4"/><rect x="44" y="4" width="16" height="9" rx="4" fill="#ED1A3B" transform="rotate(-30 52 8)"/>' },
      ventiel: { label: 'Nieuw ventiel', icon: '<path d="M24 40 L28 14 H36 L40 40 Z" fill="#111827"/><rect x="27" y="6" width="10" height="9" rx="2" fill="#c7ccd1" stroke="#6b7280"/><ellipse cx="32" cy="40" rx="10" ry="3" fill="#111827"/>' },
      pomp: { label: 'Banden' + SH + 'vulmeter', icon: '<circle cx="22" cy="20" r="14" fill="#fff" stroke="#111827" stroke-width="3"/><path d="M22 20 L30 12" stroke="#ED1A3B" stroke-width="2"/><rect x="34" y="16" width="16" height="8" rx="3" fill="#111827"/><path d="M50 20 Q60 26 56 40" stroke="#111" stroke-width="3" fill="none"/>' },
      balans: { label: 'Balanceer' + SH + 'machine', icon: '<rect x="6" y="20" width="36" height="22" rx="3" fill="#374151"/><rect x="10" y="24" width="14" height="6" fill="#86efac"/><rect x="42" y="27" width="16" height="5" fill="#9aa2aa"/><path d="M8 20 Q24 4 40 20" fill="#ED1A3B" opacity=".85"/>' },
      lek: { label: 'Lek' + SH + 'detectie' + SH + 'spray', icon: can('#e5e7eb', '#12805C', '#12805C') },
      koper: { label: 'Kopervet', bad: 'Kopervet is een anti-vastloopmiddel voor bouten en remonderdelen. Vet op of in een band zorgt dat vulkanisatievloeistof en patch niet hechten. Voor de hielen gebruik je <b>montagepasta</b>, geen kopervet.', icon: '<rect x="14" y="16" width="30" height="24" rx="3" fill="#b45309" stroke="#78350f"/><rect x="14" y="22" width="30" height="8" fill="#fbbf24"/><rect x="12" y="12" width="34" height="6" rx="2" fill="#92400e"/>' },
      dry: { label: 'Laten drogen' }
    };
    var PAL = {
      A: ['tang', 'ruimer', 'naald', 'veter', 'mes', 'comp', 'zeep'],
      B1: ['krijt', 'kern', 'machine', 'slijp', 'koper', 'pers', 'wd40', 'lek'],
      B2: ['boor', 'ruw', 'slijp', 'zuig', 'pers', 'voor', 'remr', 'wd40'],
      B3: ['vulk', 'combi', 'roller', 'mes', 'koper', 'pers', 'wd40', 'remr'],
      B4: ['mes', 'ventiel', 'machine', 'pomp', 'balans', 'lek', 'koper', 'wd40']
    };

    /* ======================= SVG: defs ======================= */
    var defs = '<defs>' +
      '<linearGradient id="p3sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9cbe8"/><stop offset="1" stop-color="#e8f1f8"/></linearGradient>' +
      '<linearGradient id="p3asph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5e6267"/><stop offset="1" stop-color="#45484c"/></linearGradient>' +
      '<linearGradient id="p3grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86ad62"/><stop offset="1" stop-color="#5f8546"/></linearGradient>' +
      '<linearGradient id="p3steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f4f6"/><stop offset="1" stop-color="#99a1a9"/></linearGradient>' +
      '<linearGradient id="p3car" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3cedb"/><stop offset=".55" stop-color="#7f90a4"/><stop offset="1" stop-color="#4f5e70"/></linearGradient>' +
      '<linearGradient id="p3glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9e7f2"/><stop offset="1" stop-color="#6a849c"/></linearGradient>' +
      '<radialGradient id="p3tyre" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#18181a"/><stop offset=".8" stop-color="#2e2e31"/><stop offset="1" stop-color="#111112"/></radialGradient>' +
      '<linearGradient id="p3rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5f7f9"/><stop offset=".5" stop-color="#bcc3ca"/><stop offset="1" stop-color="#7b838b"/></linearGradient>' +
      '<linearGradient id="p3wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e7eb"/><stop offset="1" stop-color="#cdd3d9"/></linearGradient>' +
      '<linearGradient id="p3floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa3a8"/><stop offset="1" stop-color="#6b7479"/></linearGradient>' +
      '<linearGradient id="p3dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b636b"/><stop offset="1" stop-color="#363c42"/></linearGradient>' +
      '<radialGradient id="p3liner" cx=".5" cy=".48" r=".6"><stop offset="0" stop-color="#565a60"/><stop offset=".7" stop-color="#3a3d42"/><stop offset="1" stop-color="#26282c"/></radialGradient>' +
      '<linearGradient id="p3curv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient>' +
      '<linearGradient id="p3wangL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0d0d0e"/><stop offset="1" stop-color="#2b2b2e"/></linearGradient>' +
      '<linearGradient id="p3wangR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b2b2e"/><stop offset="1" stop-color="#0d0d0e"/></linearGradient>' +
      '<linearGradient id="p3board" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8773f"/><stop offset="1" stop-color="#7c5225"/></linearGradient>' +
      '<linearGradient id="p3vest" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaff3c"/><stop offset="1" stop-color="#c6dc12"/></linearGradient>' +
      '<pattern id="p3grain" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".9" fill="#fff" opacity=".08"/><circle cx="6.5" cy="7" r=".8" fill="#000" opacity=".18"/></pattern>' +
      '<pattern id="p3tiles" width="40" height="26" patternUnits="userSpaceOnUse"><rect width="40" height="26" fill="#f4f6f8" stroke="#cdd3d9" stroke-width="1.2"/></pattern>' +
      '<pattern id="p3peg" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#c9a979"/><circle cx="7" cy="7" r="1.6" fill="#7a5f3a"/></pattern>' +
      '<pattern id="p3cord" width="10" height="22" patternUnits="userSpaceOnUse"><circle cx="5" cy="11" r="2.6" fill="#5f666e"/></pattern>' +
      '<pattern id="p3ply" width="8" height="22" patternUnits="userSpaceOnUse"><path d="M4 0V22" stroke="#8a6436" stroke-width="2"/></pattern>' +
      '<pattern id="p3rough" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#9ca3af"/><circle cx="5" cy="5" r=".8" fill="#2b2d31"/></pattern>' +
      '<filter id="p3sh" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-opacity=".28"/></filter>' +
      '<clipPath id="p3clip"><rect x="1" y="1" width="370" height="246" rx="11"/></clipPath>' +
      '</defs>';

    /* ======================= wiel (zijaanzicht) ======================= */
    function wheel(cx, cy, r, opt) {
      opt = opt || {};
      var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#p3tyre)"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 3) + '" fill="none" stroke="#3b3b3f" stroke-width="' + Math.max(3, r * 0.06) + '" stroke-dasharray="' + (r * 0.1) + ' ' + (r * 0.07) + '"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.84) + '" fill="none" stroke="#333336" stroke-width="1.5"/>';
      var rr = r * 0.62;
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="url(#p3rim)"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rr * 0.88) + '" fill="#363b41"/>';
      for (var i = 0; i < 5; i++) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / 5, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx;
        var r1 = r * 0.12, r2 = rr * 0.9, w1 = r * 0.05, w2 = r * 0.11;
        s += '<polygon points="' + [[r1, w1], [r2, w2], [r2, -w2], [r1, -w1]].map(function (p) { return (cx + dx * p[0] + px * p[1]).toFixed(1) + ',' + (cy + dy * p[0] + py * p[1]).toFixed(1); }).join(' ') + '" fill="url(#p3rim)" stroke="#8a929a" stroke-width=".8"/>';
      }
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rr * 0.92) + '" fill="none" stroke="#dfe4e8" stroke-width="2"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.17) + '" fill="url(#p3rim)" stroke="#7b838b"/>';
      for (var j = 0; j < 5; j++) { var b = j * 2 * Math.PI / 5; s += '<circle cx="' + (cx + Math.cos(b) * r * 0.11).toFixed(1) + '" cy="' + (cy + Math.sin(b) * r * 0.11).toFixed(1) + '" r="' + Math.max(1.6, r * 0.022) + '" fill="#4b5056"/>'; }
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.06) + '" fill="#23272b"/>';
      if (opt.valve) { // ventiel rechtsonder (45°)
        var vx = cx + rr * 0.95 * Math.cos(Math.PI / 4), vy = cy + rr * 0.95 * Math.sin(Math.PI / 4);
        s += '<g transform="rotate(-45 ' + vx.toFixed(1) + ' ' + vy.toFixed(1) + ')"><rect x="' + (vx - 5).toFixed(1) + '" y="' + (vy - 4).toFixed(1) + '" width="10" height="20" rx="3" fill="#111"/><rect x="' + (vx - 4).toFixed(1) + '" y="' + (vy + 14).toFixed(1) + '" width="8" height="8" rx="2" fill="#c7ccd1"/></g>';
      }
      return s;
    }

    /* ======================= scène A: langs de weg ======================= */
    var DX = { '100': 80, '40': 330, '15': 500, '5': 580 };
    function triangle() {
      return '<path d="M0,-42 L24,0 L-24,0 Z" fill="none" stroke="#ED1A3B" stroke-width="7" stroke-linejoin="round"/>' +
        '<path d="M0,-29 L13,-6 L-13,-6 Z" fill="#f97316" opacity=".6"/><path d="M-16 1 L-24 7 M16 1 L24 7" stroke="#374151" stroke-width="3"/>';
    }
    var road = '<g id="p3-road" class="p3-view">' +
      '<rect width="960" height="214" fill="url(#p3sky)"/>' +
      '<path d="M0 192 Q120 156 260 180 T540 172 T820 178 T960 170 V214 H0Z" fill="#9cbf7e"/>' +
      [[120, 186, 14], [148, 182, 18], [430, 180, 15], [700, 184, 13], [728, 180, 17], [880, 182, 15]].map(function (t) { return '<circle cx="' + t[0] + '" cy="' + t[1] + '" r="' + t[2] + '" fill="#5f8a4a"/>'; }).join('') +
      '<rect x="58" y="160" width="4" height="48" fill="#9aa2aa"/><circle cx="60" cy="146" r="20" fill="#fff" stroke="#ED1A3B" stroke-width="6"/><text x="60" y="152" text-anchor="middle" font-size="17" font-weight="800" fill="#1B1918">80</text>' +
      Array.apply(null, Array(16)).map(function (z, i) { return '<rect x="' + (20 + i * 60) + '" y="204" width="6" height="26" fill="#7b838b"/>'; }).join('') +
      '<rect x="0" y="206" width="960" height="12" fill="url(#p3steel)" stroke="#6b7280"/>' +
      '<rect y="226" width="960" height="204" fill="url(#p3asph)"/><rect y="226" width="960" height="204" fill="url(#p3grain)"/>' +
      '<rect y="234" width="960" height="4" fill="#eef2f5"/>' +
      '<path d="M0 302H960" stroke="#eef2f5" stroke-width="5" stroke-dasharray="70 50"/>' +
      '<rect y="368" width="960" height="6" fill="#eef2f5"/>' +
      // passerende auto
      '<g pointer-events="none"><path d="M100 268h40M90 280h46M104 292h34" stroke="#eef2f5" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M150,292 L150,278 Q152,270 166,268 L188,260 Q198,252 214,252 L238,252 Q252,253 260,264 L272,268 Q280,270 280,280 L280,292 Z" fill="#b91c1c" stroke="#7f1d1d"/>' +
      '<path d="M192,264 L204,256 L226,256 L226,265 Z M232,256 L246,256 Q252,258 256,265 L232,265 Z" fill="url(#p3glass)"/>' +
      '<circle cx="176" cy="292" r="11" fill="#151517"/><circle cx="176" cy="292" r="5" fill="#9aa2aa"/><circle cx="254" cy="292" r="11" fill="#151517"/><circle cx="254" cy="292" r="5" fill="#9aa2aa"/>' +
      '<path d="M274 274 h6 v6 h-6z" fill="#fde68a"/></g>' +
      '<rect y="428" width="960" height="10" fill="#a19f92"/><rect y="436" width="960" height="124" fill="url(#p3grass)"/>' +
      [40, 150, 260, 420, 520, 640, 790, 900].map(function (x) { return '<path d="M' + x + ' 556 l4 -12 l3 12 l4 -10 l3 10" stroke="#4f7a39" stroke-width="2" fill="none"/>'; }).join('') +
      pill(770, 30, 'N-weg buiten de bebouwde kom · 80 km/h') +
      // auto (gespiegeld: front rechts, achterkant naar het verkeer)
      '<g pointer-events="none"><ellipse cx="760" cy="430" rx="160" ry="8" fill="#000" opacity=".28"/>' +
      '<g transform="translate(1210,185) scale(-1,1)">' +
      '<path d="M308,214 L308,192 Q309,178 326,173 L382,164 Q398,148 420,131 Q428,124 446,123 L536,123 Q556,124 566,136 L584,166 Q594,172 594,188 L594,214 Q594,220 588,220 L314,220 Q308,220 308,214 Z" fill="url(#p3car)" stroke="#3e4a58" stroke-width="1.5"/>' +
      '<path d="M392,163 L424,135 Q430,130 444,130 L472,130 L472,163 Z" fill="url(#p3glass)" stroke="#2f3a46"/>' +
      '<path d="M480,130 L534,130 Q550,131 558,141 L574,163 L480,163 Z" fill="url(#p3glass)" stroke="#2f3a46"/>' +
      '<path d="M396,166 V212 M476,165 V212" stroke="#3e4a58" stroke-width="1.4"/>' +
      '<rect x="448" y="172" width="14" height="4" rx="2" fill="#2f3a46"/><rect x="528" y="172" width="14" height="4" rx="2" fill="#2f3a46"/>' +
      '<path d="M384,166 L398,159 L400,170 Z" fill="#2f3a46"/>' +
      '<path d="M309,183 Q312,176 330,174 L334,185 L310,189 Z" fill="#eef3f7" stroke="#6b7785"/>' +
      '<path d="M586,170 L594,176 L594,190 L586,188 Z" fill="#c81e3a"/>' +
      '<rect x="308" y="204" width="286" height="10" fill="#000" opacity=".22"/>' +
      '<path d="M340,140 Q440,118 560,128" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/>' +
      '<path d="M330,220 A32,32 0 0 1 394,220 Z M508,220 A32,32 0 0 1 572,220 Z" fill="#141619"/>' +
      '</g>' +
      wheel(670, 399, 29) +
      '<g>' + wheel(848, 401, 29) + '<rect x="826" y="424" width="44" height="6" rx="3" fill="#151517"/></g>' +
      '<circle cx="852" cy="372" r="4" fill="#c7ccd1" stroke="#4b5563"/>' +
      '</g>' +
      // knipperlichten
      '<g id="p3-blink" pointer-events="none" style="display:none" class="p3-blink">' +
      '<circle cx="893" cy="366" r="14" fill="#fb923c" opacity=".45"/><ellipse cx="893" cy="366" rx="8" ry="5" fill="#f97316"/>' +
      '<circle cx="620" cy="364" r="14" fill="#fb923c" opacity=".45"/><ellipse cx="620" cy="364" rx="5" ry="8" fill="#f97316"/>' +
      '<circle cx="858" cy="350" r="9" fill="#fb923c" opacity=".5"/></g>' +
      // portieren en kofferbak
      '<g' + tapAttrs('deur-r', 'Bijrijdersportier, bermzijde') + '><rect class="hit" x="730" y="300" width="88" height="104"/>' +
      '<rect class="hl" x="732" y="302" width="84" height="100" rx="8"/>' + pill(774, 352, 'Bijrijdersportier') + '</g>' +
      '<g' + tapAttrs('deur-l', 'Bestuurdersportier, verkeerszijde') + '><rect class="hit" x="618" y="250" width="312" height="44"/>' +
      '<rect class="hl" x="620" y="256" width="308" height="32" rx="16"/>' + pill(774, 272, 'Bestuurdersportier (verkeerszijde)') +
      '<path d="M774 286 v14" stroke="#fff" stroke-width="3"/></g>' +
      '<g' + tapAttrs('koffer', 'Kofferbak met gevarendriehoek') + '><rect class="hit" x="596" y="300" width="110" height="70"/>' +
      '<rect class="hl" x="598" y="302" width="106" height="66" rx="8"/>' + pill(642, 330, 'Kofferbak') + '</g>' +
      // persoon met vest
      '<g id="p3-person" pointer-events="none" style="display:none">' +
      '<ellipse cx="708" cy="538" rx="22" ry="5" fill="#000" opacity=".25"/>' +
      '<rect x="697" y="500" width="9" height="36" rx="3" fill="#1f2937"/><rect x="710" y="500" width="9" height="36" rx="3" fill="#1f2937"/>' +
      '<path d="M692 466 Q708 458 724 466 L726 504 L690 504 Z" fill="url(#p3vest)" stroke="#9fb10e"/>' +
      '<rect x="691" y="484" width="34" height="5" fill="#d1d5db"/><rect x="691" y="494" width="34" height="5" fill="#d1d5db"/>' +
      '<path d="M692 468 L682 500 M724 468 L734 496" stroke="#1f2937" stroke-width="8" stroke-linecap="round"/>' +
      '<circle cx="708" cy="450" r="11" fill="#e0b48a"/><path d="M697 446 Q708 434 719 446" fill="#3b2a1d"/></g>' +
      // afstandslint
      '<g pointer-events="none">' + pill(320, 452, 'Afstand achter de auto') +
      '<rect x="30" y="466" width="584" height="12" rx="3" fill="#f2c200" stroke="#a57f00"/>' +
      Array.apply(null, Array(58)).map(function (z, i) { var x = 36 + i * 10; return (x > 128 && x < 246) ? '' : '<path d="M' + x + ' 466v' + (i % 5 ? 4 : 8) + '" stroke="#1B1918" stroke-width="1.2"/>'; }).join('') +
      '<path d="M176 462 l8 20 M188 462 l8 20" stroke="#1B1918" stroke-width="3"/>' +
      '<rect x="252" y="466" width="156" height="12" fill="#12805C" opacity=".25"/></g>' +
      ['100', '40', '15', '5'].map(function (k) {
        var x = DX[k], w = k === '40' ? 160 : 60, lbl = { '100': '100 m+', '40': '30–50 m', '15': '15 m', '5': '5 m' }[k];
        return '<g' + tapAttrs('d-' + k, 'Gevarendriehoek op ' + lbl + ' plaatsen') + '><rect class="hit" x="' + (x - w / 2) + '" y="440" width="' + w + '" height="92"/>' +
          '<path d="M' + x + ' 460 v24" stroke="#1B1918" stroke-width="3"/>' +
          '<rect class="hl" x="' + (x - w / 2 + 2) + '" y="442" width="' + (w - 4) + '" height="88" rx="10"/>' + pill(x, 512, lbl, { fs: 16 }) + '</g>';
      }).join('') +
      '<g id="p3-tri" pointer-events="none" style="display:none">' + triangle() + '</g>' +
      // insets: dashboard + vest
      '<g' + tapAttrs('alarm', 'Dashboard: alarmlichten') + ' filter="url(#p3sh)"><rect class="hit" x="14" y="12" width="194" height="114"/>' +
      '<rect x="16" y="14" width="190" height="110" rx="12" fill="url(#p3dark)" stroke="#1f2937"/>' +
      '<path d="M30 40 Q111 24 192 40" stroke="#6b7280" stroke-width="2" fill="none"/>' +
      '<rect x="40" y="46" width="34" height="14" rx="3" fill="#1f2937"/><rect x="148" y="46" width="34" height="14" rx="3" fill="#1f2937"/>' +
      '<rect x="91" y="44" width="40" height="36" rx="7" fill="#111827" stroke="#4b5563"/>' +
      '<path id="p3-hazard" d="M111 52 L124 74 L98 74 Z" fill="none" stroke="#ED1A3B" stroke-width="4" stroke-linejoin="round"/>' +
      pill(111, 104, 'Alarmlichten') + '<rect class="hl" x="18" y="16" width="186" height="106" rx="11"/>' +
      '<g id="p3-ok-alarm" style="display:none"><circle cx="196" cy="24" r="12" fill="#12805C"/><path d="M190 24l4 4 8-8" stroke="#fff" stroke-width="3" fill="none"/></g></g>' +
      '<g' + tapAttrs('vest', 'Veiligheidsvest in het portiervak') + ' filter="url(#p3sh)"><rect class="hit" x="216" y="12" width="194" height="114"/>' +
      '<rect x="218" y="14" width="190" height="110" rx="12" fill="#b9a38a" stroke="#7c6a55"/>' +
      '<rect x="230" y="66" width="166" height="26" rx="6" fill="#8a7660"/>' +
      '<g id="p3-vestimg"><path d="M262 40 L290 34 L313 46 L336 34 L364 40 L360 82 L266 82 Z" fill="url(#p3vest)" stroke="#9fb10e"/>' +
      '<rect x="266" y="58" width="94" height="6" fill="#d1d5db"/><rect x="266" y="70" width="94" height="6" fill="#d1d5db"/></g>' +
      pill(313, 104, 'Veiligheidsvest') + '<rect class="hl" x="220" y="16" width="186" height="106" rx="11"/>' +
      '<g id="p3-ok-vest" style="display:none"><circle cx="398" cy="24" r="12" fill="#12805C"/><path d="M392 24l4 4 8-8" stroke="#fff" stroke-width="3" fill="none"/></g></g>' +
      '</g>';

    /* ======================= scène A: loopvlak (detail) ======================= */
    var GX = [166, 232, 328, 394];
    var tread = '<g id="p3-tread" class="p3-view" style="display:none">' +
      '<rect width="560" height="560" fill="#4b4f55"/><rect width="560" height="560" fill="url(#p3grain)"/>' +
      '<rect x="62" y="0" width="436" height="560" fill="#000" opacity=".22"/>' +
      '<rect x="70" y="0" width="44" height="560" fill="url(#p3wangL)"/><rect x="446" y="0" width="44" height="560" fill="url(#p3wangR)"/>' +
      '<rect x="114" y="0" width="332" height="560" fill="#2b2b2e"/>' +
      GX.map(function (x) { return '<rect x="' + (x - 8) + '" y="0" width="16" height="560" fill="#0c0c0d"/>'; }).join('') +
      Array.apply(null, Array(13)).map(function (z, i) { var y = 6 + i * 44; return '<rect x="114" y="' + y + '" width="44" height="9" fill="#0f0f10"/><rect x="402" y="' + (y + 20) + '" width="44" height="9" fill="#0f0f10"/>'; }).join('') +
      Array.apply(null, Array(19)).map(function (z, i) { var y = 4 + i * 30; return '<path d="M178 ' + y + ' l40 14 M246 ' + (y + 8) + ' l26 10 M290 ' + (y + 4) + ' l24 10 M340 ' + y + ' l40 14" stroke="#141415" stroke-width="3"/>'; }).join('') +
      '<rect x="70" y="0" width="420" height="560" fill="url(#p3curv)"/>' +
      '<g' + tapAttrs('steen', 'Steentje in de groef') + '><rect class="hit" x="204" y="124" width="56" height="56"/><ellipse cx="232" cy="152" rx="6" ry="8" fill="#9ca3af" stroke="#4b5563"/><rect class="hl" x="206" y="126" width="52" height="52" rx="10"/></g>' +
      '<g id="p3t-wet" style="display:none" pointer-events="none"><ellipse cx="280" cy="300" rx="70" ry="54" fill="#bfdbfe" opacity=".28"/></g>' +
      '<g' + tapAttrs('schroef', 'Schroef in het loopvlak') + '><rect class="hit" x="238" y="258" width="84" height="84"/>' +
      '<g id="p3t-screw"><ellipse cx="282" cy="304" rx="12" ry="8" fill="#000" opacity=".5"/><circle cx="280" cy="300" r="11" fill="url(#p3steel)" stroke="#6b7280" stroke-width="1.5"/><path d="M274 300h12M280 294v12" stroke="#4b5563" stroke-width="2.4"/></g>' +
      '<rect class="hl" x="240" y="260" width="80" height="80" rx="12"/></g>' +
      '<g id="p3t-hole" style="display:none" pointer-events="none"><ellipse cx="280" cy="300" rx="6" ry="6" fill="#000"/></g>' +
      '<g id="p3t-tails" style="display:none" pointer-events="none"><rect x="272" y="270" width="8" height="34" rx="4" fill="#7a4a24" transform="rotate(-28 276 300)"/><rect x="280" y="270" width="8" height="34" rx="4" fill="#8b5a2b" transform="rotate(24 284 300)"/></g>' +
      '<g id="p3t-stub" style="display:none" pointer-events="none"><circle cx="280" cy="300" r="7" fill="#7a4a24" stroke="#4a2c12"/><path d="M276 300h8" stroke="#4a2c12"/></g>' +
      '<g id="p3t-bub" class="p3-bub" style="display:none" pointer-events="none">' +
      [[-14, -6, 6], [10, -10, 5], [16, 6, 7], [-8, 12, 5], [2, -16, 4]].map(function (b, i) { return '<circle cx="' + (280 + b[0]) + '" cy="' + (300 + b[1]) + '" r="' + b[2] + '" fill="#e0f2fe" fill-opacity=".55" stroke="#fff" stroke-width="1.5" style="animation-delay:' + (i * 0.18) + 's"/>'; }).join('') + '</g>' +
      '<g id="p3t-mist" style="display:none" pointer-events="none"><path d="M400 210 L300 280 L330 320 Z" fill="#dbeafe" opacity=".45"/>' +
      '<rect x="398" y="186" width="34" height="52" rx="7" fill="#93c5fd" stroke="#2563eb" transform="rotate(-30 415 212)"/></g>' +
      pill(280, 380, 'Geen belletjes: lekvrij ✓', { id: 'p3t-okp', hide: true, bg: '#12805C', fg: '#fff', stroke: '#0d5f44' }) +
      pill(280, 26, 'Band rechtsvoor · loopvlak van bovenaf') +
      '</g>';

    /* ======================= scène B: werkplaats met wiel ======================= */
    var WCX = 392, WCY = 350, WR = 148;
    var chalkA = Math.PI / 4;
    var shop = '<g id="p3-shop" class="p3-view" style="display:none">' +
      '<rect width="560" height="340" fill="url(#p3wall)"/><rect y="250" width="560" height="90" fill="url(#p3tiles)"/>' +
      '<rect y="340" width="560" height="220" fill="url(#p3floor)"/><path d="M0 340h560" stroke="#5c6368" stroke-width="3"/>' +
      '<rect y="354" width="560" height="9" fill="#f2c200"/>' +
      // gereedschapsbord
      '<rect x="270" y="22" width="270" height="120" rx="4" fill="url(#p3peg)" stroke="#8a6a3c" stroke-width="3"/>' +
      [292, 310, 328, 346].map(function (x, i) { var l = 58 + i * 9; return '<rect x="' + (x - 3.5) + '" y="40" width="7" height="' + l + '" rx="3" fill="url(#p3steel)" stroke="#6b7280" stroke-width=".8"/><circle cx="' + x + '" cy="40" r="7" fill="none" stroke="#9aa2aa" stroke-width="4"/>'; }).join('') +
      '<rect x="372" y="40" width="11" height="34" rx="4" fill="#f2c200" stroke="#a57f00"/><rect x="376" y="74" width="3" height="40" fill="#9aa2aa"/>' +
      '<rect x="394" y="40" width="11" height="34" rx="4" fill="#ED1A3B" stroke="#a3112a"/><rect x="398" y="74" width="3" height="34" fill="#9aa2aa"/>' +
      '<rect x="420" y="44" width="100" height="12" rx="3" fill="url(#p3steel)" stroke="#6b7280"/><rect x="500" y="40" width="26" height="20" rx="5" fill="#ED1A3B"/>' +
      '<rect x="420" y="80" width="40" height="44" rx="4" fill="#1f2937"/><circle cx="440" cy="98" r="11" fill="#fff" stroke="#374151" stroke-width="2"/><rect x="474" y="80" width="46" height="44" rx="4" fill="#2b5da0"/>' +
      // bandenwisselmachine (aantikbaar)
      '<g' + tapAttrs('s-machine', 'Bandenwisselmachine') + '><rect class="hit" x="20" y="120" width="200" height="380"/>' +
      '<ellipse cx="116" cy="482" rx="96" ry="10" fill="#000" opacity=".25"/>' +
      '<rect x="36" y="300" width="160" height="178" rx="6" fill="#2b5da0" stroke="#1c3e6e" stroke-width="2"/>' +
      '<rect x="36" y="300" width="160" height="16" fill="#1f477f"/><rect x="50" y="330" width="60" height="120" rx="4" fill="#1f477f" opacity=".5"/>' +
      '<rect x="176" y="140" width="20" height="160" fill="#4b5563"/><rect x="92" y="140" width="104" height="16" rx="3" fill="#4b5563"/>' +
      '<rect x="98" y="156" width="12" height="96" fill="url(#p3steel)" stroke="#6b7280"/><path d="M92 252 h24 l-6 16 h-12 z" fill="#1f2937"/>' +
      '<ellipse cx="116" cy="294" rx="86" ry="14" fill="#ED1A3B" stroke="#a3112a"/><ellipse cx="116" cy="290" rx="20" ry="5" fill="#1f2937"/>' +
      '<rect x="60" y="470" width="24" height="10" rx="3" fill="#111827"/><rect x="92" y="470" width="24" height="10" rx="3" fill="#111827"/><rect x="124" y="470" width="24" height="10" rx="3" fill="#111827"/>' +
      '<path d="M196 330 q30 10 22 60" stroke="#111" stroke-width="4" fill="none"/>' +
      pill(116, 520, 'Bandenwisselmachine') + '<rect class="hl" x="22" y="122" width="196" height="414" rx="12"/></g>' +
      // wiel
      '<ellipse cx="' + WCX + '" cy="' + (WCY + WR + 4) + '" rx="' + (WR * 0.9) + '" ry="9" fill="#000" opacity=".3"/>' +
      '<g id="p3w-spin">' + wheel(WCX, WCY, WR, { valve: true }) +
      '<g id="p3w-chalk" style="display:none"><path d="M' + (WCX + WR * 0.7 * Math.cos(chalkA)).toFixed(1) + ' ' + (WCY + WR * 0.7 * Math.sin(chalkA)).toFixed(1) + ' L' + (WCX + WR * 0.96 * Math.cos(chalkA)).toFixed(1) + ' ' + (WCY + WR * 0.96 * Math.sin(chalkA)).toFixed(1) + '" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M' + (WCX + WR * 0.52 * Math.cos(chalkA - 0.12)).toFixed(1) + ' ' + (WCY + WR * 0.52 * Math.sin(chalkA - 0.12)).toFixed(1) + ' L' + (WCX + WR * 0.6 * Math.cos(chalkA - 0.12)).toFixed(1) + ' ' + (WCY + WR * 0.6 * Math.sin(chalkA - 0.12)).toFixed(1) + '" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>' +
      '<circle cx="' + WCX + '" cy="' + (WCY - WR + 6) + '" r="5" fill="#7a4a24" stroke="#4a2c12"/>' +
      '</g>' +
      '<g id="p3w-hiss" style="display:none" pointer-events="none"><path d="M488 452 q14 4 20 16 M494 444 q18 2 28 10 M484 462 q8 8 10 20" stroke="#e5e7eb" stroke-width="3" fill="none" stroke-linecap="round"/></g>' +
      '<g id="p3w-mist" style="display:none" pointer-events="none"><ellipse cx="' + WCX + '" cy="' + (WCY - WR + 8) + '" rx="36" ry="14" fill="#bbf7d0" opacity=".5"/><ellipse cx="478" cy="440" rx="22" ry="14" fill="#bbf7d0" opacity=".5"/></g>' +
      pill(WCX, 182, 'Wiel rechtsvoor (met noodprop)', { id: 'p3w-title' }) +
      '<g id="p3w-info"></g>' +
      '</g>';

    /* ======================= scène B: binnenkant in bandenspreider ======================= */
    var LX = 275, LY = 262;
    var liner = '<g id="p3-liner" class="p3-view" style="display:none">' +
      '<rect width="560" height="560" fill="url(#p3wall)"/><rect y="400" width="560" height="160" fill="url(#p3floor)"/><rect y="414" width="560" height="8" fill="#f2c200"/>' +
      '<path d="M120 500 L64 384 L64 150 M430 500 L486 384 L486 150" stroke="#d4a800" stroke-width="14" fill="none" stroke-linejoin="round"/>' +
      '<rect x="70" y="490" width="410" height="30" rx="7" fill="#f2c200" stroke="#a57f00"/><rect x="250" y="440" width="50" height="52" fill="#d4a800" stroke="#a57f00"/>' +
      '<ellipse cx="275" cy="530" rx="210" ry="8" fill="#000" opacity=".25"/>' +
      '<rect x="44" y="52" width="462" height="420" rx="70" fill="#151517" filter="url(#p3sh)"/>' +
      Array.apply(null, Array(15)).map(function (z, i) { var x = 104 + i * 24; return '<rect x="' + x + '" y="54" width="13" height="10" fill="#2a2a2d"/><rect x="' + x + '" y="460" width="13" height="10" fill="#2a2a2d"/>'; }).join('') +
      '<rect x="96" y="96" width="358" height="332" rx="44" fill="url(#p3liner)"/>' +
      [130, 170, 350, 390].map(function (y) { return '<path d="M140 ' + y + ' Q275 ' + (y - 10) + ' 410 ' + y + '" stroke="#6b7076" stroke-opacity=".35" stroke-width="1.5" fill="none"/>'; }).join('') +
      '<rect x="80" y="110" width="28" height="304" rx="14" fill="#202023" stroke="#3f4247" stroke-width="2"/><rect x="442" y="110" width="28" height="304" rx="14" fill="#202023" stroke="#3f4247" stroke-width="2"/>' +
      [[64, 150], [64, 370], [486, 150], [486, 370]].map(function (p) { var d = p[0] < 275 ? 1 : -1; return '<path d="M' + p[0] + ' ' + p[1] + ' h' + (d * 26) + ' v14 h' + (-d * 8) + '" stroke="#1B1918" stroke-width="7" fill="none"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#f2c200" stroke="#a57f00"/>'; }).join('') +
      '<g id="p3l-rough" style="display:none"><circle cx="' + LX + '" cy="' + LY + '" r="64" fill="#6b6f75"/><circle cx="' + LX + '" cy="' + LY + '" r="64" fill="url(#p3rough)"/></g>' +
      '<g id="p3l-dust" style="display:none">' + Array.apply(null, Array(26)).map(function (z, i) { var a = i * 2.4, rr = 30 + (i * 13) % 50; return '<circle cx="' + (LX + Math.cos(a) * rr).toFixed(1) + '" cy="' + (LY + Math.sin(a) * rr).toFixed(1) + '" r="' + (1.5 + i % 3) + '" fill="#a8a29e"/>'; }).join('') + '</g>' +
      '<g id="p3l-cem" style="display:none"><circle id="p3l-cemc" cx="' + LX + '" cy="' + LY + '" r="58" fill="#141414"/><path id="p3l-gloss" d="M' + (LX - 36) + ' ' + (LY - 30) + ' Q' + LX + ' ' + (LY - 54) + ' ' + (LX + 34) + ' ' + (LY - 32) + '" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"/></g>' +
      '<g id="p3l-plug"><path d="M' + (LX - 6) + ' ' + LY + ' q-10 22 2 30 M' + (LX + 6) + ' ' + LY + ' q12 20 0 30" stroke="#7a4a24" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="' + LX + '" cy="' + LY + '" r="6" fill="#4a2c12"/></g>' +
      '<g id="p3l-hole" style="display:none"><circle cx="' + LX + '" cy="' + LY + '" r="8" fill="#050505" stroke="#6b7280"/></g>' +
      '<g id="p3l-patch" style="display:none"><circle cx="' + LX + '" cy="' + LY + '" r="48" fill="#5b5f65" stroke="#f97316" stroke-width="5"/><circle cx="' + LX + '" cy="' + LY + '" r="32" fill="none" stroke="#6f747a" stroke-width="2"/>' +
      '<path d="M' + (LX - 20) + ' ' + LY + 'h40M' + LX + ' ' + (LY - 20) + 'v40" stroke="#6f747a" stroke-width="2"/><circle cx="' + LX + '" cy="' + LY + '" r="8" fill="#3a3a3a"/>' +
      '<g id="p3l-air">' + [[-30, -14], [26, 18], [-14, 30]].map(function (a) { return '<ellipse cx="' + (LX + a[0]) + '" cy="' + (LY + a[1]) + '" rx="7" ry="5" fill="#8b9096" stroke="#a1a6ab"/>'; }).join('') + '</g></g>' +
      '<g id="p3l-roll" style="display:none"><path d="M0 0 L58 -46" stroke="#9aa2aa" stroke-width="6"/><rect x="50" y="-62" width="34" height="14" rx="6" fill="#ED1A3B" transform="rotate(-38 58 -46)"/><circle cx="0" cy="0" r="16" fill="url(#p3steel)" stroke="#374151" stroke-width="2"/><circle cx="0" cy="0" r="4" fill="#374151"/></g>' +
      '<g id="p3l-mist" style="display:none"><ellipse cx="' + LX + '" cy="' + LY + '" rx="80" ry="70" fill="#dbeafe" opacity=".35"/></g>' +
      pill(LX, 28, 'Binnenkant van de band (bandenspreider)') +
      '</g>';

    /* ======================= doorsnede (rechts boven) ======================= */
    function vRect(id, x, y2top) { return '<rect id="' + id + '" x="' + x + '" y="' + y2top + '" width="6" height="' + (190 - y2top) + '" rx="2" fill="' + (id === 'p3s-vL' ? '#7a4a24' : '#8b5a2b') + '"/>'; }
    var zones = '<g id="p3-zones">' +
      '<rect x="60" y="234" width="252" height="14" fill="#9aa2aa"/>' +
      '<path d="M70,236 C60,180 50,120 72,82 Q84,58 116,54 L256,54 Q288,58 300,82 C322,120 312,180 302,236 L284,236 C292,180 300,122 282,94 Q272,76 248,74 L124,74 Q100,76 90,94 C72,122 80,180 88,236 Z" fill="#2a2a2d"/>' +
      [136, 168, 200, 232].map(function (x) { return '<rect x="' + x + '" y="53" width="8" height="9" fill="#f8fafc"/>'; }).join('') +
      '<circle id="p3-zdot" cx="186" cy="58" r="7" fill="#ED1A3B" stroke="#fff" stroke-width="2" style="display:none"/>' +
      '<g' + tapAttrs('z-loopvlak', 'Zone loopvlak') + '><rect class="hit" x="118" y="40" width="136" height="48"/><rect class="hl" x="120" y="42" width="132" height="44" rx="8"/>' + pill(186, 108, 'loopvlak') + '</g>' +
      '<g' + tapAttrs('z-schouder', 'Zone schouder') + '><rect class="hit" x="14" y="38" width="104" height="62"/><rect class="hit" x="254" y="38" width="106" height="62"/><rect class="hl" x="16" y="40" width="100" height="58" rx="8"/><rect class="hl" x="256" y="40" width="102" height="58" rx="8"/>' + pill(54, 52, 'schouder') + pill(318, 52, 'schouder') + '</g>' +
      '<g' + tapAttrs('z-wang', 'Zone wang (zijwand)') + '><rect class="hit" x="14" y="128" width="84" height="100"/><rect class="hit" x="276" y="128" width="84" height="100"/><rect class="hl" x="16" y="130" width="80" height="96" rx="8"/><rect class="hl" x="278" y="130" width="80" height="96" rx="8"/>' + pill(46, 176, 'wang') + pill(326, 176, 'wang') + '</g>' +
      '</g>';
    var chan = '<g id="p3-chan" style="display:none">' +
      '<rect x="0" y="176" width="372" height="72" fill="#e0f2fe"/>' +
      '<rect x="0" y="50" width="372" height="60" fill="#2a2a2d"/>' +
      '<rect x="100" y="49" width="20" height="26" fill="#f8fafc"/><rect x="252" y="49" width="20" height="26" fill="#f8fafc"/>' +
      '<rect x="0" y="110" width="372" height="22" fill="#a7adb4"/><rect x="0" y="110" width="372" height="22" fill="url(#p3cord)"/>' +
      '<rect x="0" y="132" width="372" height="22" fill="#c9a06a"/><rect x="0" y="132" width="372" height="22" fill="url(#p3ply)"/>' +
      '<rect x="0" y="154" width="372" height="22" fill="#4a4d52"/>' +
      '<rect id="p3s-rough" x="110" y="172" width="152" height="4" fill="#a1a6ab" style="display:none"/>' +
      '<g id="p3s-dust" style="display:none">' + [118, 140, 162, 210, 232, 254].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (182 + (i % 3) * 4) + '" r="2.4" fill="#78716c"/>'; }).join('') + '</g>' +
      '<rect id="p3s-cem" x="110" y="176" width="152" height="4" fill="#0a0a0a" style="display:none"/>' +
      '<rect id="p3s-ch" x="' + (CX - 3) + '" y="50" width="6" height="126" fill="#0b0b0c" style="display:none"/>' +
      '<text class="p3lbl" x="16" y="86" fill="#fff">loopvlak</text><text class="p3lbl" x="16" y="127" fill="#111">staalgordel</text><text class="p3lbl" x="16" y="149" fill="#111">karkas</text><text class="p3lbl" x="16" y="171" fill="#fff">inner liner</text><text class="p3lbl" x="16" y="234" fill="#1B1918">binnenzijde (lucht)</text>' +
      // schroef
      '<g id="p3s-screw"><rect x="' + (CX - 14) + '" y="40" width="28" height="10" rx="3" fill="url(#p3steel)" stroke="#6b7280"/><rect x="' + (CX - 3) + '" y="50" width="6" height="128" fill="#aab1b8"/>' +
      Array.apply(null, Array(15)).map(function (z, i) { return '<path d="M' + (CX - 5) + ' ' + (56 + i * 8) + ' l10 4" stroke="#6b7280" stroke-width="1.6"/>'; }).join('') + '<path d="M' + (CX - 3) + ' 178 L' + CX + ' 188 L' + (CX + 3) + ' 178 Z" fill="#aab1b8"/></g>' +
      // veter
      '<g id="p3s-veter" style="display:none">' + vRect('p3s-vL', CX - 9, -14) + vRect('p3s-vR', CX + 3, -14) + '<path d="M' + (CX - 6) + ' 188 Q' + CX + ' 204 ' + (CX + 6) + ' 188" stroke="#7a4a24" stroke-width="6" fill="none"/></g>' +
      // insteeknaald
      '<g id="p3s-naald" style="display:none"><rect x="' + (CX - 40) + '" y="6" width="80" height="14" rx="7" fill="#ED1A3B"/><rect x="' + (CX - 2) + '" y="20" width="4" height="176" fill="#d1d5db" stroke="#6b7280" stroke-width=".6"/><rect x="' + (CX - 1) + '" y="182" width="2" height="10" fill="#fff"/></g>' +
      // tang
      '<g id="p3s-tang" style="display:none"><path d="M' + (CX - 18) + ' 46 L' + (CX - 8) + ' 28 L' + (CX - 30) + ' -60" stroke="#6b7280" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M' + (CX + 18) + ' 46 L' + (CX + 8) + ' 28 L' + (CX + 30) + ' -60" stroke="#6b7280" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M' + (CX - 26) + ' -40 L' + (CX - 34) + ' -100 M' + (CX + 26) + ' -40 L' + (CX + 34) + ' -100" stroke="#ED1A3B" stroke-width="10" stroke-linecap="round"/><circle cx="' + CX + '" cy="22" r="5" fill="#4b5563"/></g>' +
      // ruimer
      '<g id="p3s-ruim" style="display:none"><rect x="' + (CX - 40) + '" y="16" width="80" height="16" rx="8" fill="#1f2937"/><rect x="' + (CX - 4) + '" y="32" width="8" height="154" fill="#b8bec5" stroke="#6b7280" stroke-width=".6"/>' +
      Array.apply(null, Array(16)).map(function (z, i) { return '<path d="M' + (CX - 4) + ' ' + (40 + i * 9) + ' l8 -4" stroke="#4b5563" stroke-width="1.4"/>'; }).join('') + '</g>' +
      // mes
      '<g id="p3s-mes" style="display:none"><path d="M0 0 L40 0 L48 -8 L0 -8 Z" fill="#e5e7eb" stroke="#6b7280"/><rect x="-60" y="-11" width="60" height="14" rx="3" fill="#f2c200" stroke="#a57f00"/></g>' +
      // bubbels
      '<g id="p3s-bub" class="p3-bub" style="display:none">' + [[-14, 4], [12, 6], [0, 2], [20, 8]].map(function (b, i) { return '<circle cx="' + (CX + b[0]) + '" cy="' + (44 - b[1]) + '" r="' + (4 + i % 2 * 2) + '" fill="#e0f2fe" fill-opacity=".6" stroke="#38bdf8" stroke-width="1.2" style="animation-delay:' + (i * 0.2) + 's"/>'; }).join('') + '</g>' +
      // mist (spray)
      '<g id="p3s-mist" style="display:none"><ellipse cx="' + CX + '" cy="44" rx="60" ry="10" fill="#bfdbfe" opacity=".6"/></g>' +
      '<g id="p3s-mistB" style="display:none"><ellipse cx="' + CX + '" cy="182" rx="80" ry="10" fill="#bfdbfe" opacity=".6"/></g>' +
      // boor
      '<g id="p3s-boor" style="display:none"><rect x="' + (CX - 7) + '" y="50" width="14" height="210" fill="#9ca3af" stroke="#4b5563"/>' +
      '<g id="p3s-flute">' + Array.apply(null, Array(24)).map(function (z, i) { return '<path d="M' + (CX - 7) + ' ' + (44 + i * 10) + ' l14 8" stroke="#4b5563" stroke-width="2"/>'; }).join('') + '</g><path d="M' + (CX - 7) + ' 50 L' + CX + ' 40 L' + (CX + 7) + ' 50 Z" fill="#9ca3af" stroke="#4b5563"/></g>' +
      // ruwschijf
      '<g id="p3s-ruw" style="display:none"><rect x="' + (CX - 4) + '" y="190" width="8" height="70" fill="#9aa2aa"/><ellipse cx="' + CX + '" cy="186" rx="40" ry="9" fill="#8b5a2b" stroke="#5b3a1a" stroke-width="2"/></g>' +
      // combi-prop
      '<g id="p3s-combi" style="display:none"><rect id="p3s-stem" x="' + (CX - 6) + '" y="-6" width="12" height="184" fill="#3a3a3c"/><rect id="p3s-tip" x="' + (CX - 2) + '" y="-24" width="4" height="20" fill="#9aa2aa"/>' +
      '<rect x="' + (CX - 66) + '" y="177" width="132" height="10" rx="4" fill="#5b5f65"/><rect x="' + (CX - 66) + '" y="185" width="132" height="3" rx="1.5" fill="#f97316"/>' +
      '<g id="p3s-air">' + [-44, 36].map(function (d) { return '<ellipse cx="' + (CX + d) + '" cy="182" rx="7" ry="3" fill="#cbd5e1"/>'; }).join('') + '</g></g>' +
      // drukroller
      '<g id="p3s-roll" style="display:none"><path d="M0 0 L40 44" stroke="#9aa2aa" stroke-width="5"/><circle cx="0" cy="0" r="12" fill="url(#p3steel)" stroke="#374151" stroke-width="2"/><circle cx="0" cy="0" r="3" fill="#374151"/></g>' +
      '</g>';
    var sec = '<g id="p3-sec" transform="translate(574,14)" style="display:none">' +
      '<rect width="372" height="248" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>' +
      '<g clip-path="url(#p3clip)">' + zones + chan + '</g>' +
      '<g id="p3-sect"></g></g>';

    /* ======================= kolom A: sticker + manometer ======================= */
    var colA = '<g id="p3-colA" style="display:none">' +
      '<rect x="574" y="274" width="372" height="68" rx="8" fill="#fff" stroke="#9ca3af" filter="url(#p3sh)"/>' +
      '<rect x="574" y="274" width="12" height="68" rx="4" fill="#2b5da0"/>' +
      '<text x="600" y="300" font-size="15" font-weight="700" fill="#4b5563">Deurstijlsticker · 205/55 R16</text>' +
      '<text x="600" y="328" font-size="17" font-weight="800" fill="#1B1918">voor 2,3 bar · achter 2,1 bar</text>' +
      '<rect x="574" y="354" width="372" height="194" rx="12" fill="#eef1f4" stroke="#cbd5e1"/>' +
      '<text x="592" y="380" font-size="15" font-weight="700" fill="#4b5563">Compressor uit de reparatieset</text>' +
      '<circle cx="676" cy="468" r="68" fill="#1f2937"/><circle cx="676" cy="468" r="60" fill="#fff"/>' +
      [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map(function (v) { var a = (-210 + v / 4 * 240) * Math.PI / 180, r1 = v % 1 ? 52 : 48; return '<path d="M' + (676 + Math.cos(a) * r1).toFixed(1) + ' ' + (468 + Math.sin(a) * r1).toFixed(1) + ' L' + (676 + Math.cos(a) * 58).toFixed(1) + ' ' + (468 + Math.sin(a) * 58).toFixed(1) + '" stroke="#1B1918" stroke-width="2"/>'; }).join('') +
      [0, 1, 2, 3, 4].map(function (v) { var a = (-210 + v / 4 * 240) * Math.PI / 180; return '<text x="' + (676 + Math.cos(a) * 36).toFixed(1) + '" y="' + (468 + Math.sin(a) * 36 + 5).toFixed(1) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#1B1918">' + v + '</text>'; }).join('') +
      '<path d="M' + (676 + Math.cos(-0.785) * 58).toFixed(1) + ' ' + (468 + Math.sin(-0.785) * 58).toFixed(1) + ' A58 58 0 0 1 ' + (676 + Math.cos(0.524) * 58).toFixed(1) + ' ' + (468 + Math.sin(0.524) * 58).toFixed(1) + '" stroke="#ED1A3B" stroke-width="4" fill="none" opacity=".6"/>' +
      '<line id="p3-needle" x1="676" y1="468" x2="676" y2="420" stroke="#ED1A3B" stroke-width="4" stroke-linecap="round"/><circle cx="676" cy="468" r="6" fill="#1f2937"/>' +
      '<rect x="770" y="396" width="160" height="136" rx="10" fill="#1f2937"/><rect x="770" y="396" width="160" height="20" rx="8" fill="#f97316"/>' +
      '<rect x="790" y="428" width="120" height="50" rx="5" fill="#b7c4a0" stroke="#6f7d5c"/>' +
      '<text id="p3-lcd" x="850" y="463" text-anchor="middle" font-size="26" font-weight="800" font-family="ui-monospace,Menlo,Consolas,monospace" fill="#1d2a14">1,4</text>' +
      '<text x="850" y="504" text-anchor="middle" font-size="15" font-weight="700" fill="#e5e7eb">bar</text>' +
      '</g>';

    /* ======================= kolom B: werkorder ======================= */
    var colB = '<g id="p3-colB" style="display:none">' +
      '<g filter="url(#p3sh)"><rect x="574" y="276" width="372" height="272" rx="12" fill="url(#p3board)"/></g>' +
      '<rect x="586" y="300" width="348" height="240" rx="2" fill="#fffdf6" stroke="#e5e0cf"/>' +
      '<rect x="716" y="270" width="88" height="26" rx="7" fill="url(#p3steel)" stroke="#6b7280"/>' +
      '<g id="p3-wo"></g></g>';

    /* ======================= opbouw stage ======================= */
    stage.innerHTML =
      '<div id="p3">' +
      '<div id="p3-parts" class="flex flex-wrap gap-2 mb-2 text-sm font-bold"></div>' +
      '<div class="relative">' +
      '<svg viewBox="0 0 960 560" class="w-full h-auto block rounded-lg" role="img" aria-label="Lekke band: langs de weg en in de werkplaats" font-family="Inter,Segoe UI,Arial,sans-serif">' +
      defs + road + tread + shop + liner + sec + colA + colB +
      '</svg>' +
      '<div id="p3-rep" aria-live="polite" style="display:none"></div>' +
      '</div>' +
      '<div id="p3-panel" class="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-3">' +
      '<div id="p3-q" class="font-bold text-[15px] leading-snug mb-2"></div>' +
      '<div id="p3-tiles" class="grid gap-2 grid-cols-1"></div>' +
      '<div id="p3-tools" class="grid gap-2 grid-cols-2 sm:grid-cols-4"></div>' +
      '</div>' +
      '<style>#p3 .p3-bad > .hl{stroke-opacity:1;stroke:#ED1A3B;stroke-dasharray:none;fill:rgba(237,26,59,.18)}' +
      '#p3 .p3-okm > .hl{stroke-opacity:1;stroke:#12805C;stroke-dasharray:none}' +
      '#p3 svg .tap:focus:not(:focus-visible){outline:none}' +
      '#p3 .p3-blink{animation:p3blink .8s steps(1) infinite}@keyframes p3blink{50%{opacity:.1}}' +
      '#p3 .p3-bub circle{animation:p3bub 1.1s ease-in infinite;transform-box:fill-box;transform-origin:center}' +
      '@keyframes p3bub{0%{transform:translateY(0) scale(.3);opacity:0}30%{opacity:1}100%{transform:translateY(-12px) scale(1.15);opacity:0}}' +
      '#p3 .p3-view{animation:p3fade .35s ease}@keyframes p3fade{from{opacity:0}to{opacity:1}}' +
      '#p3 .p3lbl{font-size:15px;font-weight:800}' +
      '#p3-tools:not(:empty){margin-top:.5rem}#p3-tiles:empty{display:none}' +
      '#p3-tools .tool{display:flex;align-items:center;gap:.45rem;min-height:56px;padding:.35rem .5rem;border-radius:.75rem;background:#fff;border:2px solid #d6d8de;font-weight:600;font-size:14px;line-height:1.15;text-align:left;cursor:pointer;hyphens:manual;transition:border-color .15s,background .15s,transform .08s}' +
      '#p3-tools .tool:hover{border-color:#1B1918}#p3-tools .tool:active{transform:scale(.98)}' +
      '#p3-tools .tool svg{width:46px;height:32px;flex:none}#p3-tools .tool.bad{border-color:#ED1A3B;background:#fff1f3}#p3-tools .tool.okt{border-color:#12805C;background:#ecfdf5}' +
      '#p3-tools.off{opacity:.4;pointer-events:none}' +
      '#p3-rep{position:absolute;bottom:10px;left:10px;pointer-events:none;background:#1B1918;color:#fff;font-weight:700;font-size:14px;padding:.3rem .8rem;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.25);white-space:nowrap;display:flex;align-items:center;gap:.5rem}' +
      '#p3-rep .p3-dots{display:inline-flex;gap:4px}#p3-rep .p3-dots i{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.3)}#p3-rep .p3-dots i.on{background:#ED1A3B}' +
      '#p3-parts span{padding:.35rem .7rem;border-radius:999px;background:#e5e7eb;color:#4b5563}#p3-parts span.on{background:#1B1918;color:#fff}#p3-parts span.done{background:#ecfdf5;color:#065f46}' +
      '</style></div>';
    var svg = WP.$('svg', stage);

    /* ======================= paneel-helpers ======================= */
    function setPart(p) {
      q('p3-parts').innerHTML = '<span class="' + (p === 'A' ? 'on' : 'done') + '">' + (p === 'B' ? '✓ ' : '') + 'Deel A · Langs de weg</span><span class="' + (p === 'B' ? 'on' : '') + '">Deel B · In de werkplaats</span>';
    }
    function setQ(h) { q('p3-q').innerHTML = h; }
    function setTiles(tiles, cols) {
      var box = q('p3-tiles');
      box.className = 'grid gap-2 grid-cols-1 ' + (cols === 2 ? 'sm:grid-cols-2' : cols === 3 ? 'sm:grid-cols-3' : '');
      box.innerHTML = (tiles || []).map(function (t) {
        return '<button type="button" class="tile" data-act="' + t.act + '"><span>' + t.label + '</span>' + (t.sub ? '<span class="text-xs font-normal text-gray-600">' + t.sub + '</span>' : '') + '</button>';
      }).join('');
    }
    function setTools(key) {
      S.pal = key;
      var box = q('p3-tools');
      if (!key) { box.innerHTML = ''; return; }
      box.innerHTML = WP.shuffle(PAL[key]).map(function (id) {
        var t = TOOLS[id];
        return '<button type="button" class="tool" data-act="t-' + id + '" aria-label="' + WP.esc(t.label.replace(/\u00ad/g, '')) + '"><svg viewBox="0 0 64 44" aria-hidden="true">' + t.icon + '</svg><span>' + t.label + '</span></button>';
      }).join('');
    }
    function toolsOff(off) { q('p3-tools').classList.toggle('off', !!off); }
    function setPulse(act) {
      WP.$all('.tap.pulse', svg).forEach(function (n) { n.classList.remove('pulse'); });
      if (act) WP.$all('[data-act="' + act + '"]', svg).forEach(function (n) { n.classList.add('pulse'); });
    }
    function flashBad(node) {
      if (!node || !node.classList) return;
      var c = node.classList.contains('tool') ? 'bad' : 'p3-bad';
      node.classList.add(c);
      later(function () { node.classList.remove(c); }, 1100);
    }
    function errOnce(key, title, msg, node) {
      flashBad(node);
      if (S.sw[key]) { WP.warn('Al geprobeerd', msg); return; }
      S.sw[key] = true;
      WP.error(title, msg, node);
    }
    function showView(v) {
      ['road', 'tread', 'shop', 'liner'].forEach(function (k) { show('p3-' + k, k === v); });
      show('p3-sec', v !== 'road');
      show('p3-colA', v === 'tread');
      show('p3-colB', v === 'shop' || v === 'liner');
    }
    function secMode(m, title) {
      show('p3-zones', m === 'zones'); show('p3-chan', m === 'chan');
      q('p3-sect').innerHTML = pill(186, 22, title);
    }
    function setGauge(v) {
      var a = (-210 + v / 4 * 240) * Math.PI / 180, n = q('p3-needle');
      n.setAttribute('x2', (676 + Math.cos(a) * 50).toFixed(1)); n.setAttribute('y2', (468 + Math.sin(a) * 50).toFixed(1));
      q('p3-lcd').textContent = f1(v);
    }
    function animGauge(to, done) {
      var from = S.pressure; S.pressure = to;
      tween(Math.min(900, 300 + Math.abs(to - from) * 300), function (e) { setGauge(from + (to - from) * e); }, done);
    }
    function wInfo(txt, ok) { q('p3w-info').innerHTML = txt ? pill(WCX, 532, txt, ok ? OKP : {}) : ''; }
    function veterTop(y) { ['p3s-vL', 'p3s-vR'].forEach(function (id) { var n = q(id); n.setAttribute('y', y); n.setAttribute('height', 190 - y); }); }
    function chanW(w) { var n = q('p3s-ch'); n.setAttribute('x', CX - w / 2); n.setAttribute('width', w); }

    /* ===== animaties 3× herhalen: SVG-toestand vastleggen, afspelen, terugzetten ===== */
    var REPS = 3;
    function snap() {
      var els = [svg].concat(Array.prototype.slice.call(svg.querySelectorAll('*')));
      return { p: S.pressure, list: els.map(function (n) {
        var a = {}; for (var i = 0; i < n.attributes.length; i++) a[n.attributes[i].name] = n.attributes[i].value;
        return [n, a, n.children.length === 0 ? n.textContent : null];
      }) };
    }
    function restore(s) {
      S.pressure = s.p;
      s.list.forEach(function (r) {
        var n = r[0], a = r[1], k, i;
        for (i = n.attributes.length - 1; i >= 0; i--) { k = n.attributes[i].name; if (!(k in a)) n.removeAttribute(k); }
        for (k in a) if (n.getAttribute(k) !== a[k]) n.setAttribute(k, a[k]);
        if (r[2] !== null && n.textContent !== r[2]) n.textContent = r[2];
      });
    }
    function repInd(i) {
      var b = q('p3-rep'); if (!b) return;
      if (!i) { b.style.display = 'none'; return; }
      b.innerHTML = '▶ Animatie ' + i + ' van ' + REPS + ' <span class="p3-dots">' + [1, 2, 3].map(function (k) { return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('') + '</span>';
      b.style.display = '';
    }
    // play(cb): speelt de animatie één keer af en roept cb aan; finish(): eenmalige afronding na de laatste keer
    function rep(play, finish) {
      var s = snap(), i = 0;
      S.busy = true;
      function one() {
        i++; repInd(i);
        play(function () {
          if (i < REPS) later(function () { restore(s); one(); }, 550);
          else later(function () { repInd(0); finish(); }, 200);
        });
      }
      one();
    }

    var WO_OK = 'Band RV: schroef in loopvlak, noodprop verwijderd, combi-reparatie van binnenuit uitgevoerd, gebalanceerd, lekvrij, spanning 2,3 bar.';
    function renderWO(line) {
      var h = '<text x="600" y="328" font-size="17" font-weight="800" fill="#1B1918">WERKORDER 24-1203</text>' +
        '<text x="600" y="352" font-size="15" fill="#4b5563">VW Golf · 205/55 R16 · band RV</text>' +
        '<text x="600" y="376" font-size="15" fill="#4b5563">Klacht: band loopt langzaam leeg</text>' +
        '<path d="M596 388H924" stroke="#1B1918" stroke-width="1.2"/>' +
        '<text x="600" y="410" font-size="15" font-weight="700" fill="#1B1918">Uitgevoerd:</text>';
      if (line) wrap(line, 38).forEach(function (l, i) { h += '<text x="600" y="' + (434 + i * 21) + '" font-size="15" font-weight="600" fill="#12805C">' + WP.esc(l) + '</text>'; });
      else [430, 452, 474, 496, 518].forEach(function (y) { h += '<path d="M600 ' + y + 'H920" stroke="#cbd5e1" stroke-dasharray="2 3"/>'; });
      q('p3-wo').innerHTML = h;
    }

    /* ======================= keuze-engine ======================= */
    function ask(question, tiles, cols, onOk, onWrong) {
      S.choice = { tiles: tiles, onOk: onOk, onWrong: onWrong }; S.wrongC = {};
      setQ(question); setTiles(tiles, cols); toolsOff(true);
    }
    function choose(act, node) {
      var c = S.choice; if (!c || S.busy) return;
      var t = null; c.tiles.forEach(function (x) { if (x.act === act) t = x; });
      if (!t) return;
      if (t.ok) { S.choice = null; setTiles([]); toolsOff(false); c.onOk(t); return; }
      if (S.wrongC[act]) { WP.warn('Al geprobeerd', 'Deze keuze klopt niet. Kies een andere.'); return; }
      S.wrongC[act] = true;
      node.classList.add('bad');
      WP.error(t.title || 'Niet juist', t.msg, node);
      if (c.onWrong) c.onWrong(t);
    }

    /* ======================= gereedschap-engine ======================= */
    function startOps(list, done) { S.ops = list; S.opi = 0; S.opsDone = done; S.wrong = {}; showOp(); }
    function curOp() { return S.ops ? S.ops[S.opi] : null; }
    function showOp() {
      var op = curOp(); if (!op) return;
      if (op.pal && op.pal !== S.pal) setTools(op.pal);
      setQ(op.ask);
      setTiles(op.btn ? [op.btn] : []);
      toolsOff(false);
    }
    function nextOp() {
      S.opi++; S.wrong = {};
      if (S.opi >= S.ops.length) { var d = S.opsDone; S.ops = null; d(); } else showOp();
    }
    function useTool(id, node) {
      if (S.busy) return;
      if (S.choice) { WP.warn('Maak eerst je keuze', 'Kies eerst een antwoord onder de afbeelding.'); return; }
      var op = curOp();
      if (!op) {
        if (S.phase === 'leak') WP.warn('Eerst de schade beoordelen', 'Zoek eerst de lekplek en beoordeel in welke zone de schade zit. Pas daarna pak je gereedschap.');
        return;
      }
      if (id === op.tool) {
        if (node && node.classList && node.classList.contains('tool')) { node.classList.add('okt'); later(function () { node.classList.remove('okt'); }, 900); }
        S.busy = true; op.run(); return;
      }
      if (op.soft && op.soft[id]) { WP.warn('Nog even niet', op.soft[id]); return; }
      flashBad(node);
      var msg = (op.wrongs && op.wrongs[id]) || TOOLS[id].bad || ('<b>' + WP.esc(TOOLS[id].label.replace(/\u00ad/g, '')) + '</b> is nu nog niet aan de beurt. ' + op.hint);
      if (S.wrong[id]) { WP.warn('Al geprobeerd', msg); return; }
      S.wrong[id] = true;
      WP.error(TOOLS[id].bad ? 'Verkeerd gereedschap' : 'Niet in deze volgorde', msg, node);
    }
    function done(title, txt) { S.busy = false; WP.ok(title, txt); nextOp(); }

    /* ======================= DEEL A: veiligheid ======================= */
    function safety(id, node) {
      if (S.phase !== 'safe' || S.busy) return;
      if (id === 'alarm') {
        if (S.alarm) { WP.info('Alarmlichten staan aan', 'Ze knipperen al. Ga verder met de volgende handeling.'); return; }
        S.alarm = true; show('p3-blink', true); show('p3-ok-alarm', true); q('p3-hazard').setAttribute('fill', '#ED1A3B');
        WP.ok('Alarmlichten aan', 'Als eerste zet je de alarmlichten aan: achteropkomend verkeer ziet direct dat je stilstaat, ook terwijl je nog in de auto zit. Volgende: wat doe je vóórdat je uitstapt?');
        setQ('Alarmlichten knipperen. Wat is de volgende handeling? Tik hem aan in de tekening.');
        return;
      }
      if (id === 'vest') {
        if (S.vest) { WP.info('Vest is al aan', 'Je draagt het veiligheidsvest. Ga verder.'); return; }
        if (!S.alarm) { errOnce('vest-early', 'Eerst de alarmlichten', 'Het vest is belangrijk, maar zet als <b>eerste</b> de alarmlichten aan. Dan is je auto meteen zichtbaar voor het verkeer, terwijl jij je vest aantrekt.', node); return; }
        S.vest = true; show('p3-vestimg', false); show('p3-ok-vest', true);
        WP.ok('Vest aan – nog in de auto', 'Je trekt het fluorescerende veiligheidsvest (EN ISO 20471) al aan vóór je uitstapt. Zo ben je vanaf de eerste stap buiten zichtbaar, ook bij regen of in het donker. Volgende: uitstappen – maar aan welke kant?');
        setQ('Je draagt het vest. Aan welke kant stap je uit? Tik op het juiste portier.');
        return;
      }
      if (id === 'deur-l') {
        errOnce('deur-l', 'Niet aan de verkeerszijde uitstappen', 'Aan de bestuurderskant raast het verkeer met 80 km/h op een armlengte langs. Stap uit aan de <b>verkeersluwe zijde</b>: via het bijrijdersportier, aan de bermkant.', node);
        return;
      }
      if (id === 'deur-r') {
        if (S.out) { WP.info('Je staat al buiten', 'Je staat veilig in de berm. Ga verder.'); return; }
        if (!S.alarm || !S.vest) { errOnce('deur-early', S.alarm ? 'Eerst je vest aan!' : 'Eerst alarmlichten en vest', 'Stap nooit uit zonder <b>alarmlichten</b> en <b>veiligheidsvest</b>. Langs een 80 km/h-weg word je zonder vest pas op het laatste moment gezien. Trek het vest in de auto aan.', node); return; }
        S.out = true; show('p3-person', true);
        WP.ok('Veilig uitgestapt', 'Je stapt uit aan de bermkant, de verkeersluwe zijde. Blijf zo veel mogelijk achter de vangrail of in de berm. Volgende: waarschuw het achteropkomende verkeer.');
        setQ('Je staat in de berm. Wat doe je nu? Tik het aan in de tekening.');
        return;
      }
      if (id === 'koffer') {
        if (S.tri) { WP.info('Driehoek in de hand', 'Kies nu de afstand op het lint.'); return; }
        if (!S.out) { errOnce('koffer-early', 'Eerst veilig uitstappen', 'Je zit nog in de auto. Eerst alarmlichten aan, vest aan en uitstappen aan de bermzijde. Pas dan pak je de gevarendriehoek uit de kofferbak.', node); return; }
        S.tri = true; show('p3-tri', true); tr('p3-tri', 744, 500);
        WP.ok('Gevarendriehoek gepakt', 'Je pakt de driehoek uit de kofferbak en loopt achter de vangrail/in de berm terug, met je gezicht naar het verkeer. Volgende: hoe ver zet je hem achter de auto?');
        setQ('Hoe ver achter de auto zet je de gevarendriehoek (N-weg, buiten de bebouwde kom)? Tik op het afstandslint.');
        setPulse(null);
        return;
      }
      if (id.indexOf('d-') === 0) {
        if (!S.tri) { WP.warn('Nog geen driehoek', 'Haal eerst de gevarendriehoek uit de kofferbak (na het veilig uitstappen).'); return; }
        var k = id.slice(2), x = DX[k], g = q('p3-tri');
        var m = g.getAttribute('transform').match(/translate\(([-\d.]+),([-\d.]+)\)/), fx = +m[1], fy = +m[2];
        S.busy = true;
        tween(600, function (e) { tr('p3-tri', fx + (x - fx) * e, fy + (426 - fy) * e); }, function () {
          S.busy = false;
          if (k === '40') {
            S.phase = 'safe-done'; node.classList.add('p3-okm');
            WP.completeStep('veilig');
            WP.ok('Driehoek op 30–50 m', 'Buiten de bebouwde kom zet je de gevarendriehoek ca. <b>30–50 m</b> achter de auto, aan de rand van de weg. Bij 80 km/h heeft het verkeer dan genoeg tijd om te reageren. Volgende: bekijk de lekke band rechtsvoor.');
            later(startLeak, 1100);
            return;
          }
          var msg = k === '5' ? 'Op 5 m staat de driehoek vlak achter de auto: aankomend verkeer ziet hem pas als het al bij je auto is. Buiten de bebouwde kom: ca. <b>30–50 m</b> achter de auto.' :
            k === '15' ? 'Te dichtbij. Bij 80 km/h legt een auto ruim 22 m per seconde af: 15 m is minder dan een seconde reactietijd. Buiten de bebouwde kom zet je hem op ca. <b>30–50 m</b>.' :
              'Te ver. Je loopt dan onnodig lang langs de rijbaan en het verkeer koppelt de driehoek niet meer aan jouw auto. Buiten de bebouwde kom is ca. <b>30–50 m</b> genoeg.';
          errOnce('d-' + k, k === '100' ? 'Te ver weg' : 'Te dichtbij', msg, node);
        });
      }
    }

    /* ======================= DEEL A: lek beoordelen ======================= */
    function startLeak() {
      S.phase = 'leak'; S.leak = 0;
      showView('tread'); secMode('zones', 'Doorsnede band: zones');
      setTools('A'); setTiles([]);
      setQ('Zoek de lekplek: tik in het loopvlak aan wat het lek veroorzaakt.');
      setPulse(null);
      WP.info('De lekke band', 'Je ziet het loopvlak van de band rechtsvoor van bovenaf. Rechts staat je reparatieset klaar. Zoek eerst de oorzaak van het lek en tik die aan.');
    }
    function leak(id, node) {
      if (S.phase !== 'leak' || S.busy) return;
      if (id === 'steen') { WP.info('Steentje in de groef', 'Een steentje in de profielgroef is geen lek: het zit niet in het rubber. Zoek verder.'); return; }
      if (id === 'schroef') {
        if (S.leak > 0) { WP.info('Schroef gevonden', S.leak === 1 ? 'Beoordeel nu de zone in de doorsnede rechts.' : 'Kies nu het gereedschap.'); return; }
        S.leak = 1; node.classList.add('p3-okm'); setPulse(null);
        secMode('zones', 'Waar zit de schroef?');
        WP.ok('Schroef gevonden', 'Er zit een schroef in het loopvlak. Volgende: beoordeel in welke zone hij zit – tik de zone aan in de doorsnede rechts.');
        setQ('In welke zone zit de schroef? Tik de zone aan in de doorsnede (rechtsboven).');
        return;
      }
      if (id.indexOf('z-') === 0) {
        if (S.leak === 0) { WP.warn('Zoek eerst de schade', 'Tik eerst in het loopvlak aan wat het lek veroorzaakt.'); return; }
        if (S.leak > 1) return;
        var z = id.slice(2);
        if (z === 'loopvlak') {
          S.leak = 2; node.classList.add('p3-okm'); show('p3-zdot', true);
          WP.ok('Juist: loopvlak – repareerbaar', 'Alleen een schone perforatie in het <b>loopvlak</b> komt in aanmerking voor reparatie. In de schouder of wang buigt de band te sterk: daar houdt geen enkele reparatie. Volgende: controleer met zeepsop of hier echt de lucht ontsnapt.');
          later(function () {
            secMode('chan', 'Doorsnede steekkanaal (vergroot)');
            startOps(OPS_A, startAdvice);
          }, 900);
          return;
        }
        errOnce('z-' + z, 'Verkeerde zone', z === 'wang' ? 'De schroef zit midden in het loopvlak, niet in de wang. Let op: schade in de <b>wang</b> (zijwand) mag je nooit repareren – de band moet dan vervangen worden.' :
          'De schroef zit midden in het loopvlak, niet in de schouder. Let op: schade in de <b>schouder</b> repareer je nooit – daar buigt de band sterk en houdt een prop niet.', node);
      }
    }

    /* ======================= DEEL A: noodprop ======================= */
    var notYetA = 'Controleer eerst met zeepsop of de schroef echt de lekplek is: belletjes = lek. Het lek kan ook bij het ventiel of de hiel zitten; dan helpt een prop niet.';
    var OPS_A = [
      { tool: 'zeep', ask: 'Controleer met <b>zeepsop</b> of de lucht echt bij de schroef ontsnapt. Kies het gereedschap uit de reparatieset.', hint: 'Eerst de lektest met zeepsop.',
        wrongs: { tang: notYetA, ruimer: notYetA, naald: notYetA, veter: notYetA, comp: 'Oppompen kan straks. Zoek eerst met zeepsop waar de lucht ontsnapt.' },
        run: function () {
          rep(function (cb) {
            show('p3t-mist', true); show('p3t-wet', true); show('p3s-mist', true);
            later(function () { show('p3t-bub', true); show('p3s-bub', true); show('p3t-mist', false); show('p3s-mist', false); }, 550);
            later(cb, 1500);
          }, function () {
            WP.completeStep('lek');
            done('Belletjes bij de schroef', 'Het zeepsop vormt belletjes rond de schroef: hier ontsnapt de lucht. Het lek zit in het loopvlak, dus een noodprop is mogelijk. Volgende: haal de schroef eruit.');
          });
        } },
      { tool: 'tang', ask: 'Haal de <b>schroef</b> uit de band. Kies het gereedschap.', hint: 'Eerst moet de schroef eruit.',
        wrongs: { ruimer: 'De schroef zit nog in het gat. Haal eerst de schroef eruit, anders kun je het kanaal niet ruimen.', naald: 'De schroef zit nog in het gat. Eerst de schroef eruit.', veter: 'Eerst de schroef eruit; de veter komt later.', comp: 'Oppompen heeft nu geen zin: de schroef zit er nog in. Eerst repareren, dan op spanning brengen.' },
        run: function () {
          rep(function (cb) {
            show('p3s-tang', true); tr('p3s-tang', 0, -130);
            tween(400, function (e) { tr('p3s-tang', 0, -130 + 130 * e); }, function () {
              show('p3s-ch', true); chanW(6);
              tween(700, function (e) { tr('p3s-tang', 0, -200 * e); tr('p3s-screw', 0, -200 * e); }, function () {
                show('p3s-tang', false); show('p3s-screw', false); show('p3s-bub', false); show('p3t-bub', false); show('p3t-wet', false);
                show('p3t-screw', false); show('p3t-hole', true);
                cb();
              });
            });
          }, function () {
            done('Schroef eruit', 'Je trekt de schroef er met de tang recht uit. Je hoort de lucht ontsnappen: werk vlot door. Volgende: maak het steekkanaal schoon en rond.');
          });
        } },
      { tool: 'ruimer', ask: 'Maak het <b>steekkanaal</b> schoon en rond. Kies het gereedschap.', hint: 'Nu moet het steekkanaal geruimd worden.',
        wrongs: { naald: '<b>Ruimer overgeslagen!</b> Zonder ruimen is het kanaal ruw en vuil door de schroefdraad en roest: de naald gaat er moeilijk in en de veter dicht niet goed af. Eerst de ruimer gebruiken.', veter: 'Eerst het kanaal ruimen met de ruimer (in- en uitgaande beweging). Daarna pas de veter klaarmaken.' },
        run: function () {
          rep(function (cb) {
            show('p3s-ruim', true); tr('p3s-ruim', 0, -210);
            tween(400, function (e) { tr('p3s-ruim', 0, -210 + 210 * e); }, function () {
              chanW(8);
              tween(1000, function (e, p) { tr('p3s-ruim', 0, -40 * Math.abs(Math.sin(p * Math.PI * 3))); }, function () {
                tween(350, function (e) { tr('p3s-ruim', 0, -210 * e); }, function () {
                  show('p3s-ruim', false); q('p3t-hole').firstChild.setAttribute('rx', 7); q('p3t-hole').firstChild.setAttribute('ry', 7);
                  cb();
                });
              });
            });
          }, function () {
            done('Kanaal geruimd', 'Met de ruimer ga je een paar keer <b>in en uit</b> het steekkanaal. Zo wordt het kanaal schoon, rond en iets ruw: de veter hecht en dicht beter af. Volgende: maak de insteeknaald klaar.');
          });
        } },
      { tool: 'veter', ask: 'Maak de <b>insteeknaald</b> klaar voor gebruik. Wat pak je eerst?', hint: 'Eerst een veter half door het oog van de naald halen.',
        wrongs: { naald: 'De naald is nog leeg. Haal eerst een veter <b>half</b> door het open oog van de naald, zodat beide helften even lang zijn.' },
        run: function () {
          rep(function (cb) {
            show('p3s-naald', true); show('p3s-veter', true); tr('p3s-naald', 0, -320); tr('p3s-veter', 0, -320);
            tween(650, function (e) { var y = -320 + 170 * e; tr('p3s-naald', 0, y); tr('p3s-veter', 0, y); }, cb);
          }, function () {
            done('Veter in het oog', 'Je haalt de veter half door het open oog van de insteeknaald: beide helften zijn even lang. Volgende: steek de naald met de veter in het kanaal.');
          });
        } },
      { tool: 'naald', ask: 'Breng de <b>veter</b> in het kanaal. Kies het gereedschap.', hint: 'Nu de naald met veter insteken.',
        soft: {},
        run: function () {
          S.busy = false;
          ask('Hoe ver steek je de naald met veter in het kanaal?', [
            { act: 'n-13', label: 'Ongeveer 1/3 van de veter', msg: 'Te ondiep: de veter komt dan niet goed door het karkas en wordt er bij het rijden weer uitgedrukt. Steek in tot ca. <b>2/3</b> van de veter.' },
            { act: 'n-23', label: 'Ongeveer 2/3 van de veter', ok: true },
            { act: 'n-all', label: 'Helemaal, tot de T-greep op de band', msg: 'Te diep: de veter verdwijnt dan (bijna) helemaal in de band en er blijft buiten niets over om het kanaal af te dichten. Ca. <b>2/3</b> is goed.' }
          ], 3, function () {
            rep(function (cb) {
              tween(900, function (e) { var y = -150 + 150 * e; tr('p3s-naald', 0, y); tr('p3s-veter', 0, y); }, cb);
            }, function () {
              S.busy = false;
              WP.ok('Naald ingestoken', 'De naald zit erin tot ca. 2/3 van de veter. Volgende: haal de naald eruit – maar hoe?');
              ask('Hoe haal je de naald eruit, zodat de veter blijft zitten?', [
                { act: 'u-draai', label: 'Naald een halve slag draaien en dan uittrekken', title: 'Niet draaien!', msg: 'Door te draaien draait de veter om de naald en trek je hem mee terug naar buiten. Trek de naald <b>recht en snel</b> eruit, zonder te draaien.' },
                { act: 'u-recht', label: 'Recht en snel uittrekken, zonder te draaien', ok: true },
                { act: 'u-wiebel', label: 'Langzaam heen en weer wiebelend uittrekken', msg: 'Door te wiebelen maak je het kanaal weer groter en neemt de naald de veter mee terug. Trek recht en in één snelle beweging.' }
              ], 3, function () {
                rep(function (cb) {
                  tween(550, function (e) { tr('p3s-naald', 0, -320 * e); }, function () {
                    show('p3s-naald', false); show('p3t-hole', false); show('p3t-tails', true);
                    cb();
                  });
                }, function () {
                  WP.completeStep('prop');
                  done('Veter zit erin', 'Door de naald recht en snel uit te trekken, blijft de veter in het kanaal: binnen zit de lus als een paddenstoeltje, buiten steken de uiteinden uit. Volgende: werk de uitstekende veter af.');
                });
              }, function () {
                rep(function (cb) {
                  tween(550, function (e) { tr('p3s-naald', 0, -120 * e); tr('p3s-veter', 0, -120 * e); }, function () {
                    later(function () { tween(400, function (e) { tr('p3s-naald', 0, -120 + 120 * e); tr('p3s-veter', 0, -120 + 120 * e); }, cb); }, 400);
                  });
                }, function () { S.busy = false; });
              });
            });
          });
        } },
      { tool: 'mes', ask: 'Werk de <b>uitstekende veter</b> af. Kies het gereedschap.', hint: 'Nu de uitstekende veter afsnijden.',
        soft: { comp: 'Snijd eerst de uitstekende veter af; daarna breng je de band op spanning.' },
        run: function () {
          S.busy = false;
          ask('Hoe snijd je de veter af?', [
            { act: 'k-diep', label: 'Diep wegsnijden, tot onder het loopvlak', msg: 'Snijd je de veter onder het loopvlak weg, dan kan hij gaan bewegen en het kanaal gaat weer lekken. Laat een <b>paar mm</b> staan; dat slijt vanzelf mee.' },
            { act: 'k-mm', label: 'Afsnijden, maar een paar mm laten uitsteken', ok: true },
            { act: 'k-lang', label: 'De lange uiteinden laten zitten', msg: 'Lange uiteinden slaan tegen de weg, worden eruit getrokken en geven geklapper. Snijd ze af tot een paar mm boven het loopvlak.' }
          ], 3, function () {
            rep(function (cb) {
              show('p3s-mes', true);
              var cut = false;
              tween(800, function (e) { var x = 290 - 200 * e; tr('p3s-mes', x, 46); if (!cut && x < CX + 10) { cut = true; veterTop(44); } }, function () {
                show('p3s-mes', false); show('p3t-tails', false); show('p3t-stub', true);
                cb();
              });
            }, function () {
              done('Veter afgesneden', 'Je snijdt de uitstekende veter af en laat een paar mm staan. Volgende: breng de band op de voorgeschreven spanning.');
            });
          });
        } },
      { tool: 'comp', ask: 'Breng de band op <b>spanning</b>. Kies het gereedschap.', hint: 'Nu oppompen.',
        wrongs: { zeep: 'Zonder spanning zie je bij de lektest niets. Eerst oppompen tot de voorgeschreven spanning.' },
        run: function () {
          S.busy = false;
          ask('Op welke spanning breng je de band? Kijk op de deurstijlsticker.', [
            { act: 'p-18', label: '1,8 bar', val: 1.8, msg: 'Te laag: een zachte band wordt warm, slijt aan de schouders en het weggedrag wordt slecht. Op de deurstijlsticker staat voor <b>2,3 bar</b>.' },
            { act: 'p-23', label: '2,3 bar', val: 2.3, ok: true },
            { act: 'p-35', label: '3,5 bar', val: 3.5, title: 'Te hoge spanning', msg: 'Te hoog: de band staat bol, heeft minder grip en remvermogen, en je belast de verse reparatie onnodig. Gebruik de voorgeschreven spanning van de deurstijlsticker: <b>2,3 bar</b>.' }
          ], 3, function () {
            rep(function (cb) { animGauge(2.3, cb); }, function () {
              done('Op spanning: 2,3 bar', 'De voorgeschreven spanning staat op de sticker in de deurstijl (of in het tankklepje/instructieboekje). Volgende: controleer of de reparatie lekvrij is.');
            });
          }, function (t) {
            rep(function (cb) { animGauge(t.val, cb); }, function () { S.busy = false; });
          });
        } },
      { tool: 'zeep', ask: 'Controleer of de <b>reparatie lekvrij</b> is. Kies het gereedschap.', hint: 'Nu de lektest.',
        run: function () {
          rep(function (cb) {
            show('p3t-mist', true); show('p3t-wet', true); show('p3s-mist', true);
            later(function () { show('p3t-mist', false); show('p3s-mist', false); show('p3t-okp', true); }, 600);
            later(cb, 1300);
          }, function () {
            WP.completeStep('pomp');
            done('Lekvrij', 'Geen belletjes bij de veter en het ventiel: de noodreparatie houdt lucht. Volgende: geef de klant advies.');
          });
        } }
    ];

    function startAdvice() {
      S.phase = 'advice';
      ask('Wat zeg je tegen de klant?', [
        { act: 'a-klaar', label: 'De band is weer als nieuw; er hoeft niets meer te gebeuren.', title: 'Verkeerd advies', msg: 'Een noodprop is <b>geen eindreparatie</b>: de binnenkant is niet gecontroleerd en het kanaal is niet altijd vochtdicht. Vocht kan de staalgordel laten roesten. De band moet zo snel mogelijk van binnenuit gerepareerd worden.' },
        { act: 'a-ok', label: 'Noodreparatie: rustig rijden en zo snel mogelijk naar de werkplaats voor een reparatie van binnenuit.', ok: true },
        { act: 'a-apk', label: 'Laat het bij de volgende onderhoudsbeurt nakijken.', title: 'Verkeerd advies', msg: 'Dat kan maanden duren. Een noodprop is alleen bedoeld om veilig en rustig bij de werkplaats te komen. Laat de band <b>zo snel mogelijk</b> van binnenuit repareren.' }
      ], 1, function () {
        WP.completeStep('advies');
        S.phase = 'toB';
        WP.ok('Goed advies', 'Een noodprop is een noodoplossing voor onderweg. De klant rijdt rustig naar de werkplaats. Volgende: deel B – de professionele reparatie van binnenuit.');
        setQ('Deel A is klaar. Op naar de werkplaats…'); setTools(null);
        later(startB, 1100);
      });
    }

    /* ======================= DEEL B: werkplaats ======================= */
    function startB() {
      S.phase = 'B'; setPart('B'); showView('shop');
      secMode('chan', 'Doorsnede steekkanaal');
      show('p3s-veter', true); tr('p3s-veter', 0, 0); veterTop(44);
      show('p3s-naald', false); show('p3s-screw', false); show('p3s-ch', true); chanW(8);
      renderWO(null); wInfo('');
      startOps(OPS_B, startWO);
      WP.info('In de werkplaats', 'De klant is er. Je gaat de band professioneel van binnenuit repareren. Rechts zie je de doorsnede van het steekkanaal (met de noodprop) en de werkorder. Kies steeds het juiste gereedschap.');
    }
    var OPS_B = [
      { pal: 'B1', tool: 'krijt', ask: 'Begin met het wiel: wat doe je als eerste, vóór de lucht eruit gaat? Kies het gereedschap.', hint: 'Eerst de stand van de band t.o.v. het ventiel markeren.',
        wrongs: { machine: 'De band staat nog op spanning en is nog niet gemarkeerd. Eerst markeren en de lucht eruit, anders kun je de hielen niet losdrukken en is dat gevaarlijk.', kern: 'Markeer eerst de stand van de band ten opzichte van het ventiel. Daarna pas de lucht eruit.' },
        run: function () {
          rep(function (cb) {
            show('p3w-chalk', true); q('p3w-chalk').style.opacity = 0;
            tween(700, function (e) { q('p3w-chalk').style.opacity = e; }, cb);
          }, function () {
            done('Gemarkeerd', 'Met bandenkrijt zet je een streep op band én velg ter hoogte van het ventiel. Zo monteer je de band straks in dezelfde stand terug en blijft de balans zo goed mogelijk. Volgende: laat de lucht eruit.');
          });
        } },
      { tool: 'kern', ask: 'Laat de <b>lucht</b> uit de band. Kies het gereedschap.', hint: 'Nu moet de lucht eruit.',
        wrongs: { machine: 'Er zit nog lucht in de band. Laat eerst alle lucht eruit (ventielkern eruit), anders kun je de hielen niet losdrukken en kan de band met kracht van de velg schieten.' },
        run: function () {
          rep(function (cb) {
            show('p3w-hiss', true);
            later(function () { show('p3w-hiss', false); cb(); }, 1000);
          }, function () {
            wInfo('0 bar – ventielkern eruit');
            done('Lucht eruit', 'Met de ventielkerntrekker draai je de ventielkern eruit: de band loopt helemaal leeg. Volgende: haal de band van de velg.');
          });
        } },
      { tool: 'machine', ask: 'Haal de band van de <b>velg</b>. Kies het gereedschap (of tik op de machine).', hint: 'Nu de band demonteren.',
        run: function () {
          later(function () {
            showView('liner'); wInfo('');
            S.busy = false;
            WP.ok('Band van de velg', 'Hielen losgedrukt en de band met de montagekop van de velg gehaald. In de bandenspreider zie je nu de binnenkant. Volgende: inspecteer de binnenkant.');
            ask('Bekijk de binnenkant (inner liner). Wat is je oordeel?', [
              { act: 'i-ok', label: 'In orde: geen karkasschade of rubberkruimels – repareerbaar', ok: true },
              { act: 'i-afk', label: 'Afkeuren: band vervangen', title: 'Kijk nog eens goed', msg: 'De inner liner is glad: geen rubberkruimels, geen schuurring en geen losse koordlagen. De klant heeft dus niet (bijna) leeg gereden. Een schone perforatie in het loopvlak van max. 6 mm mag je dan repareren.' }
            ], 2, function () {
              WP.completeStep('demont');
              done('Binnenkant in orde', 'Geen schuurplekken of rubberkruimels: er is niet leeg gereden en het karkas is heel. Had de klant wel leeg gereden, dan keur je de band af. Volgende: haal de noodprop eruit en maak het kanaal op maat.');
            });
          }, 500);
        } },
      { pal: 'B2', tool: 'boor', ask: 'Verwijder de noodprop en maak het <b>steekkanaal</b> van binnenuit op maat. Kies het gereedschap.', hint: 'Nu het kanaal uitboren.',
        wrongs: { ruw: 'Eerst het steekkanaal uitboren: de noodprop moet eruit en het kanaal moet op maat (6 mm) voor de steel van de combi-prop.' },
        run: function () {
          rep(function (cb) {
            show('p3s-boor', true); tr('p3s-boor', 0, 170);
            var gone = false;
            tween(1100, function (e, p) {
              var y = p < 0.5 ? 170 - 340 * p : 340 * (p - 0.5);
              tr('p3s-boor', 0, y); tr('p3s-flute', 0, -((p * 1000) % 10));
              if (!gone && p >= 0.5) { gone = true; show('p3s-veter', false); chanW(14); show('p3l-plug', false); show('p3l-hole', true); }
            }, function () { show('p3s-boor', false); cb(); });
          }, function () {
            done('Kanaal uitgeboord: 6 mm', 'Met de hardmetalen boor op <b>lage toeren</b> boor je de noodprop eruit en maak je het kanaal schoon en rond, op de maat van de combi-prop: 6 mm. Is het gat groter dan 6 mm, dan is de band niet meer repareerbaar. Volgende: maak de binnenzijde rond het gat klaar voor de patch.');
          });
        } },
      { tool: 'ruw', ask: 'Maak de <b>inner liner</b> rond het gat klaar, zodat de patch hecht. Kies het gereedschap.', hint: 'Nu ruwen rond het gat.',
        wrongs: { zuig: 'Er is nog niets om weg te zuigen. Eerst ruwen rond het gat.', voor: 'Eerst ruwen, daarna stof weg en reinigen.' },
        run: function () {
          rep(function (cb) {
            show('p3s-ruw', true); tr('p3s-ruw', 0, 0);
            tween(1000, function (e, p) { tr('p3s-ruw', 46 * Math.sin(p * Math.PI * 4), 0); }, function () {
              show('p3s-ruw', false); show('p3s-rough', true); show('p3s-dust', true); show('p3l-rough', true); show('p3l-dust', true);
              cb();
            });
          }, function () {
            done('Geruwd', 'Met de ruwschijf op <b>lage toeren</b> ruw je de inner liner rond het gat, iets groter dan de patch. Zo verwijder je de gladde toplaag en hecht de vulkanisatievloeistof goed. Volgende: verwijder het rubberstof.');
          });
        } },
      { tool: 'zuig', ask: 'Verwijder het <b>rubberstof</b>. Kies het gereedschap.', hint: 'Nu het losse stof weghalen.',
        wrongs: { voor: 'Eerst het losse rubberstof weg (zuigen/borstelen). Anders smeer je het stof met de reiniger uit over het vlak.' },
        run: function () {
          rep(function (cb) {
            later(function () { show('p3s-dust', false); show('p3l-dust', false); }, 700);
            later(cb, 1100);
          }, function () {
            done('Stof verwijderd', 'Het stof zuig je weg of borstel je naar buiten, weg van het gat. Volgende: maak het geruwde vlak vetvrij.');
          });
        } },
      { tool: 'voor', ask: 'Maak het geruwde vlak <b>schoon en vetvrij</b>. Kies het gereedschap.', hint: 'Nu reinigen.',
        run: function () {
          rep(function (cb) {
            show('p3l-mist', true); show('p3s-mistB', true);
            later(function () { show('p3l-mist', false); show('p3s-mistB', false); cb(); }, 900);
          }, function () {
            WP.completeStep('voorb');
            done('Gereinigd', 'De voorreiniger (buffer cleaner) verwijdert vet en vuil. Raak het vlak daarna niet meer aan met je vingers of een vette doek. Volgende: breng de hechtlaag aan.');
          });
        } },
      { pal: 'B3', tool: 'vulk', ask: 'Breng de <b>hechtlaag</b> aan op het kanaal en het geruwde vlak. Kies het gereedschap.', hint: 'Nu de vulkanisatievloeistof aanbrengen.',
        wrongs: { combi: 'Zonder vulkanisatievloeistof hecht de patch niet aan de inner liner. Breng eerst de vloeistof aan.', roller: 'Er ligt nog geen patch. Eerst vulkanisatievloeistof aanbrengen.' },
        run: function () {
          rep(function (cb) {
            show('p3l-cem', true); q('p3l-cem').style.opacity = 0; show('p3s-cem', true);
            tween(800, function (e) { q('p3l-cem').style.opacity = e; }, cb);
          }, function () {
            done('Vloeistof aangebracht', 'Je smeert de vulkanisatievloeistof dun in het kanaal en op het geruwde vlak. Hij is nu nog nat en glanzend. Volgende: wat doe je nu?');
          });
        } },
      { tool: 'dry', ask: 'De vulkanisatievloeistof is nat en glanst. Wat doe je nu?', hint: 'Eerst laten drogen tot de vloeistof mat is.',
        btn: { act: 't-dry', label: '⏱ Laten drogen tot hij mat is', sub: 'ca. 5–10 minuten' },
        wrongs: { combi: '<b>Direct de prop plaatsen is fout.</b> De vloeistof is nog nat en glanzend. De oplosmiddelen worden dan opgesloten onder de patch: hij hecht niet en laat later los. Wacht tot het vlak <b>mat</b> is.', roller: 'Er ligt nog geen patch om aan te rollen. Laat eerst de vloeistof drogen tot hij mat is.', vulk: 'De vloeistof zit er al op. Een extra laag op een natte laag droogt nog langer. Laat eerst drogen tot hij mat is.' },
        run: function () {
          setTiles([]);
          rep(function (cb) {
            var c = q('p3l-cemc'), g = q('p3l-gloss');
            tween(1100, function (e) { g.setAttribute('stroke-opacity', (0.55 * (1 - e)).toFixed(2)); var v = Math.round(20 + 40 * e); c.setAttribute('fill', 'rgb(' + v + ',' + v + ',' + (v + 2) + ')'); q('p3s-cem').setAttribute('fill', 'rgb(' + v + ',' + v + ',' + v + ')'); }, cb);
          }, function () {
            done('Mat en droog', 'De oplosmiddelen zijn verdampt: de vloeistof is mat. Pas nu hecht de patch goed. Volgende: plaats de combi-prop.');
          });
        } },
      { tool: 'combi', ask: 'Plaats de <b>combi-prop</b>: steel van binnen naar buiten door het kanaal. Kies het gereedschap.', hint: 'Nu de combi-prop doortrekken.',
        wrongs: { roller: 'Eerst de combi-prop plaatsen; daarna pas aanrollen.' },
        run: function () {
          rep(function (cb) {
            show('p3s-combi', true); tr('p3s-combi', 0, 95);
            tween(1000, function (e) { tr('p3s-combi', 0, 95 - 95 * e); }, function () {
              show('p3l-hole', false); show('p3l-patch', true); show('p3l-air', true); show('p3s-air', true);
              cb();
            });
          }, function () {
            done('Combi-prop doorgetrokken', 'Je steekt de steel van binnenuit in het kanaal en trekt hem aan de buitenkant met een tang door, tot de patch vlak tegen de inner liner ligt. De steel vult het kanaal, de patch dicht de binnenkant vochtdicht af. Volgende: druk de patch goed aan.');
          });
        } },
      { tool: 'roller', ask: 'Druk de <b>patch</b> aan. Kies het gereedschap.', hint: 'Nu de patch aanrollen.',
        run: function () {
          S.busy = false;
          ask('Hoe rol je de patch aan met de drukroller?', [
            { act: 'r-rand', label: 'Van de rand naar het midden', msg: 'Dan duw je de lucht juist naar het midden en sluit je luchtbellen op onder de patch. Rol altijd <b>van het midden naar buiten</b>.' },
            { act: 'r-mid', label: 'Van het midden naar buiten', ok: true }
          ], 2, function () {
            rep(function (cb) {
              show('p3s-roll', true); show('p3l-roll', true);
              var P = [[0, 0], [1, 0], [0, 0], [-1, 0], [0, 0], [0, -1], [0, 0], [0, 1], [0, 0]];
              tween(1300, function (e, p) {
                var f = p * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), t = f - i;
                var dx = P[i][0] + (P[i + 1][0] - P[i][0]) * t, dy = P[i][1] + (P[i + 1][1] - P[i][1]) * t;
                tr('p3l-roll', LX + dx * 40, LY + dy * 40); tr('p3s-roll', CX + dx * 56, 200);
                if (p > 0.3) { show('p3l-air', false); show('p3s-air', false); }
              }, function () { show('p3s-roll', false); show('p3l-roll', false); cb(); });
            }, function () {
              WP.completeStep('combi');
              done('Patch aangerold', 'Met de drukroller rol je de patch van het midden naar buiten aan: zo duw je alle lucht eronder vandaan en hecht de patch over het hele vlak. Volgende: werk de steel aan de buitenkant af.');
            });
          });
        } },
      { pal: 'B4', tool: 'mes', ask: 'Werk de <b>steel</b> aan de buitenkant van de band af. Kies het gereedschap.', hint: 'Nu de steel aan de buitenkant afsnijden.',
        wrongs: { machine: 'Snijd eerst de steel aan de buitenkant af. Daarna het nieuwe ventiel en monteren.', ventiel: 'Eerst de steel aan de buitenkant afsnijden.' },
        run: function () {
          rep(function (cb) {
            show('p3s-mes', true); var cut = false;
            tween(800, function (e) { var x = 290 - 200 * e; tr('p3s-mes', x, 50); if (!cut && x < CX + 10) { cut = true; var s = q('p3s-stem'); s.setAttribute('y', 50); s.setAttribute('height', 128); show('p3s-tip', false); } }, function () {
              show('p3s-mes', false); cb();
            });
          }, function () {
            done('Steel afgesneden', 'Aan de buitenkant snijd je de steel <b>gelijk met het loopvlak</b> af. Volgende: maak de velg klaar voor montage.');
          });
        } },
      { tool: 'ventiel', ask: 'Maak de velg klaar voor montage. Kies het gereedschap.', hint: 'Eerst een nieuw ventiel plaatsen.',
        wrongs: { machine: 'Eerst het nieuwe ventiel in de velg. Als de band erop zit, kun je er niet meer bij.' },
        run: function () {
          later(function () { done('Nieuw ventiel', 'Bij elke reparatie plaats je een nieuw ventiel: het oude rubber is uitgedroogd en kan scheuren of lekken. Volgende: monteer de band terug op de velg.'); }, 400);
        } },
      { tool: 'machine', ask: 'Monteer de band terug op de <b>velg</b>. Kies het gereedschap.', hint: 'Nu de band monteren.',
        wrongs: { pomp: 'De band ligt nog niet op de velg. Eerst monteren.', balans: 'De band ligt nog niet op de velg. Eerst monteren en oppompen.', lek: 'De band ligt nog niet op de velg. Eerst monteren en oppompen.' },
        run: function () {
          later(function () {
            showView('shop'); q('p3w-title').querySelector('text').textContent = 'Wiel rechtsvoor (gerepareerd)';
            wInfo('Krijtstreep weer bij het ventiel ✓', true);
            done('Band gemonteerd op de markering', 'Je monteert de band zo dat de krijtstreep weer bij het ventiel staat: dezelfde stand als eerst. Op de hielen gebruik je montagepasta, geen vet of kopervet. Volgende: breng de band op spanning.');
          }, 500);
        } },
      { tool: 'pomp', ask: 'Breng de band op <b>spanning</b>. Kies het gereedschap.', hint: 'Nu oppompen tot 2,3 bar.',
        wrongs: { balans: 'Balanceer pas als de band op de voorgeschreven spanning staat: de hielen moeten goed op de velgschouder liggen.', lek: 'Zonder spanning zie je bij de lektest niets. Eerst oppompen.' },
        run: function () {
          later(function () { wInfo('2,3 bar ✓', true); done('Op spanning: 2,3 bar', 'Je pompt de band op tot 2,3 bar (deurstijlsticker). Blijf tijdens het oppompen uit het vlak van de zijwang. Volgende: het wiel balanceren.'); }, 500);
        } },
      { tool: 'balans', ask: 'Zorg dat het wiel <b>trillingsvrij</b> loopt. Kies het gereedschap.', hint: 'Nu balanceren.',
        run: function () {
          wInfo('');
          rep(function (cb) {
            tween(1200, function (e) { q('p3w-spin').setAttribute('transform', 'rotate(' + (720 * e).toFixed(1) + ' ' + WCX + ' ' + WCY + ')'); }, function () {
              q('p3w-spin').removeAttribute('transform'); cb();
            });
          }, function () {
            wInfo('Balans: 0 g / 0 g ✓', true);
            done('Gebalanceerd', 'Door de reparatie (patch en steel) is de massaverdeling iets veranderd. Na het balanceren: 0 g binnen / 0 g buiten. Volgende: de laatste controle.');
          });
        } },
      { tool: 'lek', ask: 'Doe de <b>eindcontrole</b> op lekkage. Kies het gereedschap.', hint: 'Nu de lektest.',
        run: function () {
          rep(function (cb) {
            show('p3w-mist', true);
            later(function () { show('p3w-mist', false); cb(); }, 1000);
          }, function () {
            wInfo('Lekvrij: geen belletjes ✓', true);
            WP.completeStep('mont');
            done('Lekvrij', 'Lekdetectiespray op reparatieplek, ventiel en hielen: geen belletjes. Het wiel is klaar. Volgende: vul de werkorder in.');
          });
        } }
    ];

    function startWO() {
      S.phase = 'wo'; setTools(null);
      ask('Welke regel schrijf je op de werkorder?', [
        { act: 'wo-prop', label: 'Band RV: noodprop geplaatst, band in orde.', title: 'Klopt niet', msg: 'De noodprop is juist <b>verwijderd</b>: een noodprop is geen eindreparatie. Schrijf op wat je echt hebt gedaan en gecontroleerd.' },
        { act: 'wo-vaag', label: 'Band RV: lek gerepareerd.', title: 'Te vaag', msg: 'Te vaag. Een goede werkorderregel zegt <b>wat</b> er mis was, <b>waar</b>, <b>hoe</b> je het hebt gerepareerd en welke <b>controles</b> je hebt gedaan (balans, lektest, spanning).' },
        { act: 'wo-ok', label: WO_OK, ok: true },
        { act: 'wo-wang', label: 'Band RV: schroef in de wang, combi-reparatie uitgevoerd, spanning 3,5 bar.', title: 'Feitelijk onjuist', msg: 'De schroef zat in het <b>loopvlak</b> (schade in de wang mag je nooit repareren) en de spanning is <b>2,3 bar</b> volgens de deurstijlsticker.' }
      ], 1, function () {
        renderWO(WO_OK);
        WP.completeStep('wo');
        S.phase = 'end'; setQ('Werkorder ingevuld. Goed gedaan!');
        WP.ok('Werkorder ingevuld', 'Volledig en controleerbaar: de klant en je collega’s zien precies wat er is gedaan en waarom.');
        later(function () {
          WP.finish({ summary: '<ul class="list-disc pl-5 space-y-1">' +
            '<li>Langs de weg: <b>alarmlichten → vest (EN ISO 20471) → uitstappen aan de bermzijde → gevarendriehoek</b> ca. 30–50 m achter de auto (buiten de bebouwde kom).</li>' +
            '<li>Alleen een schone perforatie in het <b>loopvlak</b> is repareerbaar. Schade in <b>wang of schouder</b>: band vervangen.</li>' +
            '<li>Noodprop: schroef eruit → <b>ruimen</b> → veter half door het oog → insteken tot ca. 2/3 → naald <b>recht en snel</b> eruit → paar mm laten staan → spanning volgens sticker → lektest.</li>' +
            '<li>Een noodprop is <b>geen eindreparatie</b>: zo snel mogelijk naar de werkplaats.</li>' +
            '<li>Werkplaats: markeren → lucht eruit → demonteren → binnenkant inspecteren → uitboren (max. 6 mm) → ruwen (lage toeren) → stof weg + voorreiniger (géén perslucht of vet) → vloeistof <b>mat laten drogen</b> → combi-prop doortrekken → aanrollen van het midden naar buiten.</li>' +
            '<li>Afronden: steel gelijk met het loopvlak afsnijden → nieuw ventiel → monteren op de markering → spanning → balanceren → lektest → werkorder.</li></ul>' });
        }, 1000);
      });
    }

    /* ======================= acties ======================= */
    function act(id, node) {
      if (id.indexOf('t-') === 0) { useTool(id.slice(2), node); return; }
      if (id === 's-machine') { useTool('machine', node); return; }
      if (S.choice) { var hit = false; S.choice.tiles.forEach(function (t) { if (t.act === id) hit = true; }); if (hit) { choose(id, node); return; } }
      if (['alarm', 'vest', 'deur-r', 'deur-l', 'koffer'].indexOf(id) >= 0 || id.indexOf('d-') === 0) { safety(id, node); return; }
      if (id === 'schroef' || id === 'steen' || id.indexOf('z-') === 0) { leak(id, node); return; }
    }
    function handler(e) {
      var n = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!n || !stage.contains(n)) return;
      act(n.getAttribute('data-act'), n);
    }
    function keyHandler(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var n = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!n || n.tagName === 'BUTTON' || !stage.contains(n)) return;
      e.preventDefault(); act(n.getAttribute('data-act'), n);
    }
    stage.addEventListener('click', handler);
    stage.addEventListener('keydown', keyHandler);

    /* start */
    setPart('A'); showView('road'); setGauge(1.4);
    setQ('Je zit nog in de auto op de vluchtstrook. Tik je eerste handeling aan in de tekening.');

    return function cleanup() {
      dead = true;
      timers.forEach(clearTimeout); timers = [];
      rafs.forEach(cancelAnimationFrame); rafs = [];
      stage.removeEventListener('click', handler);
      stage.removeEventListener('keydown', keyHandler);
    };
  }
});
