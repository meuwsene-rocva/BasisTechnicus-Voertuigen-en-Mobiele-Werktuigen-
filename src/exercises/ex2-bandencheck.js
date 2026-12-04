/* Oefening 2 – Bandencheck: meten & beslissen
   Vier wielen in het bandenrek. Student zet de profieldieptemeter op nul, meet per band in de hoofdgroeven
   (binnen / midden / buiten), beoordeelt op de laagste waarde, kiest de oorzaak van het slijtagepatroon,
   inspecteert op schade, beslist repareren/vervangen en doet de controle na montage. Alles komt op de werkorder. */
window.EXERCISES.push({
  order: 2,
  slug: 'bandencheck',
  title: 'Bandencheck: meten & beslissen',
  level: 'Basis+',
  exam: false,
  kd: 'B1-K1 Onderhoud · Banden: profiel meten, slijtage beoordelen, repareren of vervangen',
  short: 'Meet het profiel van vier banden met een digitale profieldieptemeter, herken slijtagepatronen en beslis: goedkeuren, repareren of vervangen.',
  intro: 'De klant zegt dat de VW Golf “zwemt” op nat wegdek en dat de band rechtsvoor langzaam leegloopt. De vier wielen staan al in het bandenrek (<b>zomerbanden</b>). ' +
    'Meet bij elke band de <span class="term">profieldiepte</span> in de <span class="term">hoofdgroeven</span>: binnen, midden en buiten. ' +
    'Beoordeel de band op de <b>laagste</b> meetwaarde, zoek de oorzaak van de slijtage en controleer loopvlak en <span class="term">wangen</span> op schade. ' +
    'Beslis daarna: repareren of vervangen. Alles komt op de werkorder.',
  firstHint: 'Zet eerst de <b>digitale profieldieptemeter op nul</b>. Tik op de meter op de meetplaat (werkbank, onderaan).',
  terms: [
    ['Profieldiepte', 'Diepte van de groeven in het loopvlak, in mm. Wettelijk minimum voor personenauto’s: 1,6 mm. Advies vervangen: ca. 2 mm (zomer) en 4 mm (winter).'],
    ['Hoofdgroef', 'De brede groeven die rondom over de band lopen. Hierin meet je de profieldiepte; ze voeren het water af.'],
    ['TWI (Tread Wear Indicator)', 'Slijtage-indicator: een verhoging van 1,6 mm in de hoofdgroef. Op de schouder staat “TWI” of een driehoekje. Op het nokje zelf meet je niet.'],
    ['Schouder', 'De buitenrand van het loopvlak, de overgang naar de wang.'],
    ['Wang (zijwand)', 'De zijkant van de band. Schade in de wang (snee, bult) is nooit te repareren: de band moet vervangen worden.'],
    ['Combi-reparatie', 'Professionele reparatie van binnenuit: een steel vult het steekkanaal en een patch dicht de binnenkant vochtdicht af. De band gaat daarvoor van de velg.'],
    ['Noodprop (veter)', 'Prop die je van buitenaf in het gat drukt. Alleen een noodoplossing voor onderweg, geen eindreparatie in de werkplaats.'],
    ['Uitlijning', 'De stand van de wielen (sporing en camber). Verkeerde uitlijning of speling in de ophanging geeft eenzijdige bandenslijtage.']
  ],
  steps: [
    { id: 'nul', label: 'Profieldieptemeter op nul zetten' },
    { id: 'lv', label: 'Linksvoor: meten, beoordelen, inspecteren' },
    { id: 'rv', label: 'Rechtsvoor: meten, beoordelen, inspecteren' },
    { id: 'la', label: 'Linksachter: meten, beoordelen, inspecteren' },
    { id: 'ra', label: 'Rechtsachter: meten, beoordelen, inspecteren' },
    { id: 'ctl', label: 'Controle na montage in de juiste volgorde' },
    { id: 'wo', label: 'Werkorder aftekenen' }
  ],
  mount: function (stage, WP) {
    'use strict';
    /* ---------------- data ---------------- */
    var T = {
      LV: { name: 'Linksvoor', d: [3.1, 1.4, 3.0], cause: 'hoog', dmg: null, act: 'Vervangen + spanning' },
      RV: { name: 'Rechtsvoor', d: [5.9, 6.0, 6.1], cause: 'norm', dmg: 'schroef', rep: 'combi', act: 'Combi-reparatie' },
      LA: { name: 'Linksachter', d: [1.2, 3.8, 4.0], cause: 'uitl', dmg: null, act: 'Vervangen + uitlijnen' },
      RA: { name: 'Rechtsachter', d: [2.1, 4.2, 1.9], cause: 'laag', dmg: 'wang', rep: 'verv', act: 'Vervangen (wang)' }
    };
    var ORDER = ['LV', 'RV', 'LA', 'RA'];
    var ZN = ['binnen', 'midden', 'buiten'];
    var JUDGE_TXT = { goed: 'Goedgekeurd', advies: 'Advies vervangen', afkeur: 'Afkeuren < 1,6 mm' };
    var CAUSE_TXT = { hoog: 'Spanning te hoog', laag: 'Spanning te laag', uitl: 'Uitlijning/speling', norm: 'Normale slijtage' };
    var CTL = ['m-ventiel', 'm-monteer', 'm-balans', 'm-lek'];
    var CTL_LBL = { 'm-ventiel': 'Ventiel controleren / vervangen', 'm-monteer': 'Band monteren en op spanning brengen', 'm-balans': 'Wiel balanceren', 'm-lek': 'Lektest met lekspray of zeepsop' };

    var S = { zero: false, cur: null, phase: 'start', wrong: {}, meas: {}, res: {}, done: {}, ctl: 0, ctlOrder: null, ctlText: '', signed: false, signErr: false, zeroErr: false };
    ORDER.forEach(function (k) { S.meas[k] = [null, null, null]; S.res[k] = {}; });
    var timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

    /* ---------------- helpers ---------------- */
    function f1(v) { return v.toFixed(1).replace('.', ','); }
    function f2(v) { return v.toFixed(2).replace('.', ','); }
    function minOf(k) { return Math.min.apply(null, T[k].d); }
    function judgeOf(k) { var m = minOf(k); return m < 1.6 ? 'afkeur' : (m < 2 ? 'advies' : 'goed'); }
    function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
    function mix(a, b, t) { a = hex(a); b = hex(b); return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')'; }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function pill(x, y, txt, o) {
      o = o || {}; var fs = o.fs || 15; var w = Math.round(txt.length * fs * 0.6 + 18); var h = fs + 11;
      var lx = o.left ? x : x - w / 2;
      return '<g' + (o.id ? ' id="' + o.id + '"' : '') + ' pointer-events="none"><rect x="' + lx + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '" fill="' + (o.bg || '#fff') + '" stroke="' + (o.stroke || 'rgba(0,0,0,.18)') + '"/>' +
        '<text x="' + (lx + w / 2) + '" y="' + (y + fs * 0.36) + '" text-anchor="middle" font-size="' + fs + '" font-weight="' + (o.fw || 700) + '" fill="' + (o.fg || '#1B1918') + '">' + WP.esc(txt) + '</text></g>';
    }
    function tapAttrs(act, label) { return ' class="tap" data-act="' + act + '" role="button" tabindex="0" aria-label="' + WP.esc(label) + '"'; }

    /* ---------------- SVG: defs + achtergrond ---------------- */
    var defs = '<defs>' +
      '<linearGradient id="b2wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e7eb"/><stop offset="1" stop-color="#cfd5db"/></linearGradient>' +
      '<linearGradient id="b2floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa3a8"/><stop offset="1" stop-color="#6b7479"/></linearGradient>' +
      '<radialGradient id="b2tyre" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#18181a"/><stop offset=".8" stop-color="#2d2d30"/><stop offset="1" stop-color="#121213"/></radialGradient>' +
      '<linearGradient id="b2rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5f7f9"/><stop offset=".5" stop-color="#bcc3ca"/><stop offset="1" stop-color="#7b838b"/></linearGradient>' +
      '<linearGradient id="b2car" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3cedb"/><stop offset=".55" stop-color="#7f90a4"/><stop offset="1" stop-color="#4f5e70"/></linearGradient>' +
      '<linearGradient id="b2glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9e7f2"/><stop offset="1" stop-color="#6a849c"/></linearGradient>' +
      '<linearGradient id="b2post" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a6db3"/><stop offset=".5" stop-color="#2b5da0"/><stop offset="1" stop-color="#1c3e6e"/></linearGradient>' +
      '<linearGradient id="b2steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset="1" stop-color="#9aa2aa"/></linearGradient>' +
      '<linearGradient id="b2bench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c99158"/><stop offset="1" stop-color="#8d5a2f"/></linearGradient>' +
      '<linearGradient id="b2board" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8773f"/><stop offset="1" stop-color="#7c5225"/></linearGradient>' +
      '<linearGradient id="b2mat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#454b52"/><stop offset="1" stop-color="#2a2e33"/></linearGradient>' +
      '<linearGradient id="b2curv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset=".16" stop-color="#000" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient>' +
      '<linearGradient id="b2wangL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0e0e0f"/><stop offset="1" stop-color="#2a2a2d"/></linearGradient>' +
      '<linearGradient id="b2wangR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2a2d"/><stop offset="1" stop-color="#0e0e0f"/></linearGradient>' +
      '<radialGradient id="b2bulge" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#5a5a5e"/><stop offset="1" stop-color="#1d1d1f"/></radialGradient>' +
      '<pattern id="b2tiles" width="40" height="26" patternUnits="userSpaceOnUse"><rect width="40" height="26" fill="#f4f6f8" stroke="#cdd3d9" stroke-width="1.2"/></pattern>' +
      '<pattern id="b2peg" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#c9a979"/><circle cx="7" cy="7" r="1.6" fill="#7a5f3a"/></pattern>' +
      '<pattern id="b2matp" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="none"/><path d="M0 8h16" stroke="#000" stroke-opacity=".18" stroke-width="2"/></pattern>' +
      '<filter id="b2sh" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-opacity=".28"/></filter>' +
      '</defs>';

    var bg = '<rect width="960" height="330" fill="url(#b2wall)"/>' +
      '<rect y="230" width="960" height="100" fill="url(#b2tiles)"/>' +
      '<rect y="330" width="960" height="270" fill="url(#b2floor)"/>' +
      '<path d="M0 330h960" stroke="#5c6368" stroke-width="3"/>' +
      '<rect y="344" width="960" height="9" fill="#f2c200"/>' +
      '<rect y="344" width="960" height="9" fill="none" stroke="#b38f00" stroke-width="1"/>' +
      '<ellipse cx="320" cy="420" rx="300" ry="30" fill="#fff" opacity=".06"/>';

    /* ---------------- overzicht: werkplaats + bandenrek ---------------- */
    function wheel(cx, cy, r, k) {
      var s = '<ellipse cx="' + cx + '" cy="' + (cy + r + 3) + '" rx="' + (r * 0.85) + '" ry="6" fill="#000" opacity=".3"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#b2tyre)"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 3) + '" fill="none" stroke="#3b3b3f" stroke-width="6" stroke-dasharray="6 4"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.84) + '" fill="none" stroke="#333336" stroke-width="1.5"/>';
      var rr = r * 0.62;
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="url(#b2rim)"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rr * 0.88) + '" fill="#363b41"/>';
      for (var i = 0; i < 5; i++) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / 5, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx;
        var r1 = r * 0.12, r2 = rr * 0.9, w1 = 5, w2 = 11;
        s += '<polygon points="' + [[r1, w1], [r2, w2], [r2, -w2], [r1, -w1]].map(function (p) { return (cx + dx * p[0] + px * p[1]).toFixed(1) + ',' + (cy + dy * p[0] + py * p[1]).toFixed(1); }).join(' ') + '" fill="url(#b2rim)" stroke="#8a929a" stroke-width=".8"/>';
      }
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rr * 0.92) + '" fill="none" stroke="#dfe4e8" stroke-width="2"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.17) + '" fill="url(#b2rim)" stroke="#7b838b"/>';
      for (var j = 0; j < 5; j++) { var b = j * 2 * Math.PI / 5; s += '<circle cx="' + (cx + Math.cos(b) * r * 0.11).toFixed(1) + '" cy="' + (cy + Math.sin(b) * r * 0.11).toFixed(1) + '" r="2.2" fill="#4b5056"/>'; }
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.06) + '" fill="#23272b"/>';
      // ventiel
      s += '<rect x="' + (cx + rr * 0.55) + '" y="' + (cy + rr * 0.62) + '" width="5" height="9" rx="1.5" fill="#111" transform="rotate(-45 ' + (cx + rr * 0.55) + ' ' + (cy + rr * 0.62) + ')"/>';
      if (k === 'RA') { // bult in de wang, zichtbaar van opzij
        var bx = cx + Math.cos(-0.9) * r * 0.8, by = cy + Math.sin(-0.9) * r * 0.8;
        s += '<ellipse cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" rx="8" ry="5.5" fill="url(#b2bulge)" transform="rotate(40 ' + bx.toFixed(1) + ' ' + by.toFixed(1) + ')"/>';
      }
      return s;
    }
    var WX = { LV: 95, RV: 235, LA: 375, RA: 515 }, WY = 420, WR = 58;
    function wheelGroup(k) {
      var cx = WX[k];
      return '<g id="b2-w-' + k + '"' + tapAttrs('w-' + k, T[k].name + ' – band selecteren') + '>' +
        '<rect class="hit" x="' + (cx - 68) + '" y="' + (WY - 68) + '" width="136" height="164"/>' +
        wheel(cx, WY, WR, k) +
        '<rect class="hl" x="' + (cx - 64) + '" y="' + (WY - 64) + '" width="128" height="128" rx="64"/>' +
        '<g id="b2-wp-' + k + '"></g>' +
        '</g>';
    }
    function wheelPill(k) {
      var g = WP.$('#b2-wp-' + k, svg); if (!g) return;
      var done = S.done[k];
      g.innerHTML = pill(WX[k], 500, done ? k + ' ✓ klaar' : k + ' ' + T[k].name.toLowerCase(), done ? { bg: '#12805C', fg: '#fff', stroke: '#0d5f44' } : {});
    }

    var car =
      // hefbrug (2-koloms)
      '<rect x="278" y="34" width="342" height="10" rx="3" fill="#1f477f"/>' +
      '<rect x="280" y="40" width="18" height="294" fill="url(#b2post)"/><rect x="602" y="40" width="18" height="294" fill="url(#b2post)"/>' +
      '<rect x="272" y="330" width="34" height="8" fill="#1c2b40"/><rect x="594" y="330" width="34" height="8" fill="#1c2b40"/>' +
      '<rect x="276" y="210" width="26" height="34" rx="3" fill="#24292f"/><rect x="598" y="210" width="26" height="34" rx="3" fill="#24292f"/>' +
      '<g fill="#f2c200"><rect x="284" y="100" width="10" height="5"/><rect x="284" y="120" width="10" height="5"/><rect x="606" y="100" width="10" height="5"/><rect x="606" y="120" width="10" height="5"/></g>' +
      // auto zonder wielen
      '<path d="M308,214 L308,192 Q309,178 326,173 L382,164 Q398,148 420,131 Q428,124 446,123 L536,123 Q556,124 566,136 L584,166 Q594,172 594,188 L594,214 Q594,220 588,220 L314,220 Q308,220 308,214 Z" fill="url(#b2car)" stroke="#3e4a58" stroke-width="1.5"/>' +
      '<path d="M392,163 L424,135 Q430,130 444,130 L472,130 L472,163 Z" fill="url(#b2glass)" stroke="#2f3a46"/>' +
      '<path d="M480,130 L534,130 Q550,131 558,141 L574,163 L480,163 Z" fill="url(#b2glass)" stroke="#2f3a46"/>' +
      '<path d="M396,166 V212 M476,165 V212" stroke="#3e4a58" stroke-width="1.4"/>' +
      '<rect x="448" y="172" width="14" height="4" rx="2" fill="#2f3a46"/><rect x="528" y="172" width="14" height="4" rx="2" fill="#2f3a46"/>' +
      '<path d="M384,166 L398,159 L400,170 Z" fill="#2f3a46"/>' +
      '<path d="M309,183 Q312,176 330,174 L334,185 L310,189 Z" fill="#eef3f7" stroke="#6b7785"/>' +
      '<path d="M586,170 L594,176 L594,190 L586,188 Z" fill="#c81e3a"/>' +
      '<rect x="308" y="204" width="286" height="10" fill="#000" opacity=".22"/>' +
      '<path d="M340,140 Q440,118 560,128" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/>' +
      // lege wielkasten met remschijven
      [362, 540].map(function (x) {
        return '<path d="M' + (x - 32) + ',220 A32,32 0 0 1 ' + (x + 32) + ',220 Z" fill="#141619"/>' +
          '<circle cx="' + x + '" cy="214" r="21" fill="url(#b2steel)" stroke="#6b7280"/><circle cx="' + x + '" cy="214" r="13" fill="none" stroke="#8a9199" stroke-width="1"/>' +
          '<circle cx="' + x + '" cy="214" r="7" fill="#4b5563"/>' +
          '<path d="M' + (x + 8) + ',196 Q' + (x + 22) + ',198 ' + (x + 24) + ',210 L' + (x + 16) + ',212 Q' + (x + 15) + ',204 ' + (x + 6) + ',203 Z" fill="#c81e3a"/>';
      }).join('') +
      // hefarmen
      '<rect x="298" y="224" width="58" height="8" fill="url(#b2steel)" stroke="#6b7280"/><rect x="544" y="224" width="58" height="8" fill="url(#b2steel)" stroke="#6b7280"/>' +
      '<rect x="336" y="218" width="22" height="6" fill="#1b1b1b"/><rect x="542" y="218" width="22" height="6" fill="#1b1b1b"/>';

    var toolboard = '<rect x="24" y="26" width="228" height="126" rx="4" fill="url(#b2peg)" stroke="#8a6a3c" stroke-width="3"/>' +
      [46, 64, 82, 100].map(function (x, i) { var l = 62 + i * 10; return '<rect x="' + (x - 3.5) + '" y="44" width="7" height="' + l + '" rx="3" fill="url(#b2steel)" stroke="#6b7280" stroke-width=".8"/><circle cx="' + x + '" cy="44" r="7" fill="none" stroke="#9aa2aa" stroke-width="4"/><path d="M' + (x - 6) + ',' + (44 + l) + ' h12 v8 h-4 v-4 h-4 v4 h-4z" fill="#9aa2aa"/>'; }).join('') +
      '<rect x="128" y="42" width="11" height="34" rx="4" fill="#f2c200" stroke="#a57f00"/><rect x="132" y="76" width="3" height="40" fill="#9aa2aa"/>' +
      '<rect x="150" y="42" width="11" height="34" rx="4" fill="#ED1A3B" stroke="#a3112a"/><rect x="154" y="76" width="3" height="34" fill="#9aa2aa"/>' +
      '<rect x="178" y="44" width="40" height="12" rx="2" fill="#5b6168"/><rect x="194" y="56" width="7" height="58" rx="3" fill="#b07a3f"/>' +
      '<rect x="40" y="132" width="150" height="7" rx="3" fill="url(#b2steel)" stroke="#6b7280" stroke-width=".8"/><rect x="190" y="128" width="46" height="15" rx="6" fill="#ED1A3B"/><circle cx="40" cy="135.5" r="8" fill="#6b7280"/>';

    var rackBack = '<rect x="26" y="372" width="9" height="130" fill="#59616a"/><rect x="584" y="372" width="9" height="130" fill="#59616a"/>' +
      '<rect x="26" y="448" width="567" height="8" rx="3" fill="#6b737c"/>';
    var rackFront = '<g pointer-events="none"><rect x="20" y="474" width="579" height="9" rx="3" fill="url(#b2steel)" stroke="#59616a"/></g>';

    var bench = '<rect x="0" y="530" width="632" height="70" fill="url(#b2bench)"/><rect x="0" y="530" width="632" height="5" fill="#e0ad73"/>' +
      '<g' + tapAttrs('meter', 'Digitale profieldieptemeter op de meetplaat – op nul zetten') + '>' +
      '<rect class="hit" x="28" y="534" width="418" height="64"/>' +
      '<rect x="34" y="540" width="232" height="54" rx="4" fill="url(#b2steel)" stroke="#6b7280"/>' +
      '<rect x="48" y="545" width="152" height="44" rx="9" fill="#f2c230" stroke="#a57f00"/>' +
      '<rect x="56" y="549" width="136" height="36" rx="6" fill="#1f2328"/>' +
      '<rect x="66" y="553" width="76" height="28" rx="3" fill="#b7c4a0" stroke="#6f7d5c"/>' +
      '<text id="b2-lcd0" x="104" y="573" text-anchor="middle" font-size="18" font-weight="800" font-family="ui-monospace,Menlo,Consolas,monospace" fill="#1d2a14">- - -</text>' +
      '<circle cx="158" cy="567" r="7" fill="#ED1A3B"/><circle cx="178" cy="567" r="7" fill="#9ca3af"/>' +
      '<rect x="200" y="563" width="44" height="7" fill="url(#b2steel)" stroke="#6b7280" stroke-width=".8"/><rect x="242" y="550" width="8" height="34" rx="2" fill="#c8cdd2" stroke="#6b7280"/>' +
      pill(352, 567, 'Profieldieptemeter') +
      '<rect class="hl" x="30" y="536" width="414" height="60" rx="8"/>' +
      '</g>' +
      // lekspray + ventielen
      '<g pointer-events="none"><rect x="468" y="532" width="30" height="60" rx="6" fill="#e5e7eb" stroke="#9ca3af"/><rect x="468" y="546" width="30" height="24" fill="#ED1A3B"/><rect x="476" y="522" width="14" height="12" rx="2" fill="#1f2937"/>' +
      '<rect x="516" y="556" width="90" height="32" rx="3" fill="#2b5da0" stroke="#1c3e6e"/>' +
      [530, 548, 566, 584].map(function (x) { return '<rect x="' + x + '" y="548" width="6" height="12" rx="2" fill="#111"/>'; }).join('') + '</g>';

    var overview = '<g id="b2-ov">' + toolboard + car + rackBack + ORDER.map(wheelGroup).join('') + rackFront + bench + '</g>';

    /* ---------------- werkorder (klembord) ---------------- */
    var clip = '<g filter="url(#b2sh)" pointer-events="none"><rect x="638" y="8" width="308" height="586" rx="12" fill="url(#b2board)"/></g>' +
      '<rect x="650" y="40" width="284" height="546" rx="2" fill="#fffdf6" stroke="#e5e0cf" pointer-events="none"/>' +
      '<g pointer-events="none"><rect x="742" y="4" width="100" height="32" rx="8" fill="url(#b2steel)" stroke="#6b7280"/><rect x="772" y="12" width="40" height="8" rx="4" fill="#6b7280"/></g>' +
      '<g id="b2-wo"></g>';

    function renderWO() {
      var h = '<text x="664" y="72" font-size="18" font-weight="800" fill="#1B1918">WERKORDER 24-1187</text>' +
        '<text x="664" y="96" font-size="15" fill="#4b5563">VW Golf · 205/55 R16 · zomer</text>' +
        '<g font-size="15" font-weight="700" fill="#6b7280"><text x="664" y="124">band</text>' +
        '<text x="760" y="124" text-anchor="middle">binnen</text><text x="832" y="124" text-anchor="middle">midden</text><text x="902" y="124" text-anchor="middle">buiten</text></g>' +
        '<path d="M658 132H926" stroke="#1B1918" stroke-width="1.5"/>';
      ORDER.forEach(function (k, i) {
        var y = 138 + i * 92, m = S.meas[k], r = S.res[k];
        if (S.cur === k && !S.done[k]) h += '<rect x="654" y="' + (y + 1) + '" width="276" height="88" rx="6" fill="#fff1c7"/>';
        h += '<rect x="662" y="' + (y + 7) + '" width="40" height="22" rx="5" fill="' + (S.done[k] ? '#12805C' : '#1B1918') + '"/>' +
          '<text x="682" y="' + (y + 23) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">' + k + '</text>';
        [760, 832, 902].forEach(function (x, z) {
          var v = m[z];
          var col = v == null ? '#9ca3af' : (v < 1.6 ? '#ED1A3B' : (v < 2 ? '#B45309' : '#1B1918'));
          h += '<text x="' + x + '" y="' + (y + 24) + '" text-anchor="middle" font-size="17" font-weight="800" fill="' + col + '">' + (v == null ? '–' : f1(v)) + '</text>';
        });
        [['Oordeel', r.judge ? JUDGE_TXT[r.judge] : ''], ['Oorzaak', r.cause ? CAUSE_TXT[r.cause] : ''], ['Actie', r.act || '']].forEach(function (row, j) {
          var yy = y + 46 + j * 20;
          h += '<text x="664" y="' + yy + '" font-size="16" fill="#6b7280">' + row[0] + '</text>';
          if (row[1]) h += '<text x="742" y="' + yy + '" font-size="16" font-weight="700" fill="' + (row[1].indexOf('Afkeur') === 0 || row[1].indexOf('Vervangen') === 0 ? '#b3122d' : '#1B1918') + '">' + WP.esc(row[1]) + '</text>';
          else h += '<path d="M742 ' + (yy + 2) + 'H926" stroke="#cbd5e1" stroke-dasharray="2 3"/>';
        });
        h += '<path d="M658 ' + (y + 91) + 'H926" stroke="#e5e7eb"/>';
      });
      h += '<text x="664" y="530" font-size="15" fill="#6b7280">Montage</text>' +
        (S.ctlText ? '<text x="742" y="530" font-size="15" font-weight="700" fill="#12805C">' + WP.esc(S.ctlText) + '</text>' : '<path d="M742 532H926" stroke="#cbd5e1" stroke-dasharray="2 3"/>');
      h += '<g' + tapAttrs('sign', 'Werkorder aftekenen (paraaf)') + (S.phase === 'sign' ? ' data-pulse="1"' : '') + '>' +
        '<rect class="hit" x="656" y="540" width="274" height="48"/>' +
        '<text x="664" y="569" font-size="15" fill="#6b7280">Paraaf</text>' +
        '<rect x="740" y="546" width="186" height="34" rx="4" fill="' + (S.signed ? '#ecfdf5' : '#fff') + '" stroke="' + (S.signed ? '#12805C' : '#94a3b8') + '" stroke-dasharray="' + (S.signed ? '0' : '4 3') + '"/>' +
        (S.signed ? '<path d="M752 570 q10 -18 18 -2 t16 -4 q8 -12 14 2 t20 -6 q10 8 20 -2" fill="none" stroke="#1d4ed8" stroke-width="2.2" stroke-linecap="round"/><text x="916" y="569" text-anchor="end" font-size="15" font-weight="700" fill="#12805C">✓</text>' : '') +
        '<rect class="hl" x="738" y="544" width="190" height="38" rx="6"/>' +
        '</g>';
      var g = WP.$('#b2-wo', svg); g.innerHTML = h;
      if (S.phase === 'sign') WP.$('[data-act="sign"]', g).classList.add('pulse');
    }

    /* ---------------- detail: loopvlak bovenaanzicht ---------------- */
    var X0 = 50, X1 = 482, Y0 = 150, Y1 = 540, GC = [134, 222, 310, 398], GZ = [0, 1, 1, 2], TWIY = [236, 456];
    function segDepth(d) { return [d[0], (d[0] + d[1]) / 2, d[1], (d[1] + d[2]) / 2, d[2]]; }
    function blockCol(dep) { return mix('#36373c', '#74757b', clamp(1 - dep / 7, 0, 1)); }
    function grooveCol(dep) { return mix('#060607', '#45464b', clamp(1 - dep / 7, 0, 1)); }
    function depthAt(d, x) {
      var P = [[X0, d[0]], [GC[0], d[0]], [266, d[1]], [GC[3], d[2]], [X1, d[2]]];
      for (var i = 0; i < P.length - 1; i++) if (x <= P[i + 1][0]) { var t = (x - P[i][0]) / (P[i + 1][0] - P[i][0]); return P[i][1] + (P[i + 1][1] - P[i][1]) * t; }
      return d[2];
    }
    function xsPath(d) {
      var s = 'M' + X0 + ',114';
      for (var x = X0; x <= X1; x += 2) {
        var inG = GC.some(function (c) { return Math.abs(x - c) <= 14; });
        var y = inG ? 106 : 106 - depthAt(d, x) * 8;
        if (!inG && x < X0 + 12) y += (X0 + 12 - x) * 0.5;
        if (!inG && x > X1 - 12) y += (x - (X1 - 12)) * 0.5;
        s += ' L' + x + ',' + y.toFixed(1);
      }
      return s + ' L' + X1 + ',114 Z';
    }

    function buildDetail(k) {
      var t = T[k], d = t.d, sd = segDepth(d);
      var SEG = [[X0, 120], [148, 208], [236, 296], [324, 384], [412, X1]];
      var h = '<rect x="0" y="0" width="634" height="600" fill="url(#b2mat)"/><rect x="0" y="0" width="634" height="600" fill="url(#b2matp)"/>';
      var title = t.name + ' – loopvlak van boven';
      h += pill(20, 26, title, { left: true, fs: 16, bg: '#1B1918', fg: '#fff', stroke: '#000' });
      // wangen
      h += '<g pointer-events="none"><rect x="22" y="' + Y0 + '" width="28" height="' + (Y1 - Y0) + '" fill="url(#b2wangL)"/><rect x="482" y="' + Y0 + '" width="28" height="' + (Y1 - Y0) + '" fill="url(#b2wangR)"/>' +
        '<text x="496" y="420" font-size="15" font-weight="700" fill="#8b8d93" text-anchor="middle" transform="rotate(90 496 420)" letter-spacing="1">205/55 R16 91V</text></g>';
      // loopvlak (tikvlak 'profielblok')
      h += '<g' + tapAttrs('block', 'Profielblok') + '>';
      h += '<rect class="hit" x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '"/>';
      SEG.forEach(function (sg, i) {
        var dep = sd[i], col = blockCol(dep), op = clamp(dep / 7, 0.15, 1).toFixed(2), gcol = grooveCol(dep);
        h += '<rect x="' + sg[0] + '" y="' + Y0 + '" width="' + (sg[1] - sg[0]) + '" height="' + (Y1 - Y0) + '" fill="' + col + '"/>';
        for (var y = Y0 + 10; y < Y1 - 6; y += 44) {
          if (i === 0) h += '<rect x="' + X0 + '" y="' + y + '" width="44" height="8" fill="' + gcol + '"/><path d="M' + (X0 + 50) + ',' + (y + 18) + ' l14,6" stroke="#111" stroke-opacity="' + op + '" stroke-width="2"/>';
          else if (i === 4) h += '<rect x="' + (X1 - 44) + '" y="' + y + '" width="44" height="8" fill="' + gcol + '"/><path d="M' + (412 + 6) + ',' + (y + 18) + ' l14,6" stroke="#111" stroke-opacity="' + op + '" stroke-width="2"/>';
          else {
            h += '<path d="M' + (sg[0] + 6) + ',' + (y + 4) + ' L' + (sg[1] - 6) + ',' + (y + 16) + '" stroke="#111" stroke-opacity="' + op + '" stroke-width="2"/>';
            h += '<path d="M' + (sg[0] + 6) + ',' + (y + 26) + ' L' + (sg[1] - 6) + ',' + (y + 38) + '" stroke="#111" stroke-opacity="' + op + '" stroke-width="2"/>';
            h += '<rect x="' + sg[0] + '" y="' + (y + 18) + '" width="10" height="6" fill="' + gcol + '"/>';
          }
        }
        h += '<rect x="' + sg[0] + '" y="' + Y0 + '" width="' + (sg[1] - sg[0]) + '" height="' + (Y1 - Y0) + '" fill="#fff" opacity="' + (0.07 * clamp(1 - dep / 6, 0, 1)).toFixed(3) + '"/>';
      });
      GC.forEach(function (c, n) {
        var dep = d[GZ[n]];
        h += '<rect x="' + (c - 14) + '" y="' + Y0 + '" width="28" height="' + (Y1 - Y0) + '" fill="' + grooveCol(dep) + '"/>' +
          '<rect x="' + (c - 14) + '" y="' + Y0 + '" width="4" height="' + (Y1 - Y0) + '" fill="#000" opacity=".45"/><rect x="' + (c + 10) + '" y="' + Y0 + '" width="4" height="' + (Y1 - Y0) + '" fill="#fff" opacity=".07"/>';
        TWIY.forEach(function (ty) {
          h += '<rect x="' + (c - 14) + '" y="' + (ty - 7) + '" width="28" height="14" rx="2" fill="#57585d"/><rect x="' + (c - 14) + '" y="' + (ty - 7) + '" width="28" height="3" fill="#7b7c82"/>';
        });
      });
      h += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '" fill="url(#b2curv)"/>';
      TWIY.forEach(function (ty) {
        [85, 447].forEach(function (x) {
          h += '<path d="M' + (x - 6) + ',' + (ty - 12) + ' l6,-8 l6,8 z" fill="#d1d5db"/>' +
            '<rect x="' + (x - 21) + '" y="' + (ty - 7) + '" width="42" height="21" rx="5" fill="#000" opacity=".55"/>' +
            '<text x="' + x + '" y="' + (ty + 9) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#e5e7eb">TWI</text>';
        });
      });
      h += '<rect class="hl" x="' + (X0 - 2) + '" y="' + (Y0 - 2) + '" width="' + (X1 - X0 + 4) + '" height="' + (Y1 - Y0 + 4) + '" rx="4"/>';
      h += '</g>';
      // hoofdgroeven (tikvlakken)
      GC.forEach(function (c, n) {
        h += '<g' + tapAttrs('groove-' + (n + 1), 'Hoofdgroef ' + (n + 1) + ' (' + ZN[GZ[n]] + ')') + '><rect class="hit" x="' + (c - 24) + '" y="' + Y0 + '" width="48" height="' + (Y1 - Y0) + '"/>' +
          '<rect class="hl" x="' + (c - 15) + '" y="' + (Y0 + 2) + '" width="30" height="' + (Y1 - Y0 - 4) + '" rx="4"/></g>';
      });
      // TWI-nokjes (tikvlakken)
      GC.forEach(function (c, n) {
        TWIY.forEach(function (ty, j) {
          h += '<g' + tapAttrs('twi-' + (n + 1) + (j ? 'b' : ''), 'TWI-nokje in groef ' + (n + 1)) + '><rect class="hit" x="' + (c - 24) + '" y="' + (ty - 24) + '" width="48" height="48"/>' +
            '<rect class="hl" x="' + (c - 16) + '" y="' + (ty - 10) + '" width="32" height="20" rx="3"/></g>';
        });
      });
      // schade
      if (t.dmg === 'schroef') {
        h += '<g' + tapAttrs('damage', 'Schroef in het loopvlak') + '><rect class="hit" x="242" y="356" width="48" height="48"/>' +
          '<circle cx="266" cy="380" r="9" fill="url(#b2steel)" stroke="#4b5563" stroke-width="1.5"/><path d="M260,380 h12 M266,374 v12" stroke="#374151" stroke-width="2.2"/>' +
          '<circle cx="263" cy="377" r="2" fill="#fff" opacity=".8"/><rect class="hl" x="246" y="360" width="40" height="40" rx="20"/></g>';
      } else if (t.dmg === 'wang') {
        h += '<g' + tapAttrs('damage', 'Bult en snee in de wang') + '><rect class="hit" x="470" y="268" width="62" height="64"/>' +
          '<ellipse cx="499" cy="300" rx="17" ry="27" fill="url(#b2bulge)" stroke="#0b0b0c"/>' +
          '<path d="M492,286 q6,10 2,26" stroke="#0a0a0a" stroke-width="2.5" fill="none"/><path d="M503,284 q4,6 3,14" stroke="#8b8d93" stroke-width="1.5" fill="none" opacity=".7"/>' +
          '<rect class="hl" x="476" y="270" width="48" height="60" rx="16"/></g>';
      }
      // meetvoet (probe)
      h += '<g id="b2-probe" pointer-events="none" style="display:none"><rect x="-36" y="-6" width="72" height="12" rx="3" fill="url(#b2steel)" stroke="#4b5563"/><circle r="8" fill="none" stroke="#ED1A3B" stroke-width="3"/><circle r="2.5" fill="#ED1A3B"/></g>';
      // dwarsdoorsnede (na meten)
      h += '<g id="b2-xs" pointer-events="none" style="display:none"><path d="' + xsPath(d) + '" fill="#2b2c2f" stroke="#9ca3af" stroke-width="1.5"/>' +
        '<path d="M' + X0 + ',' + (106 - 1.6 * 8).toFixed(1) + 'H' + X1 + '" stroke="#ED1A3B" stroke-width="2" stroke-dasharray="6 4"/>' +
        pill(524, 93, '1,6 mm', { bg: '#ED1A3B', fg: '#fff', stroke: '#a3112a' }) +
        '<text x="572" y="64" text-anchor="middle" font-size="15" font-weight="700" fill="#e5e7eb">doorsnede</text></g>';
      h += '<g id="b2-vals"></g>';
      // zones
      h += pill(GC[0], 562, 'BINNEN', { bg: '#1B1918', fg: '#fff', stroke: '#000' }) + pill(266, 562, 'MIDDEN', { bg: '#1B1918', fg: '#fff', stroke: '#000' }) + pill(GC[3], 562, 'BUITEN', { bg: '#1B1918', fg: '#fff', stroke: '#000' });
      // digitale profieldieptemeter
      h += '<g pointer-events="none"><ellipse cx="574" cy="508" rx="34" ry="5" fill="#000" opacity=".3"/>' +
        '<rect x="530" y="166" width="84" height="152" rx="14" fill="#f2c230" stroke="#a57f00" stroke-width="1.5"/>' +
        '<rect x="538" y="176" width="68" height="128" rx="9" fill="#1f2328"/>' +
        '<rect x="544" y="186" width="56" height="38" rx="3" fill="#b7c4a0" stroke="#6f7d5c"/>' +
        '<text id="b2-lcd" x="572" y="213" text-anchor="middle" font-size="20" font-weight="800" font-family="ui-monospace,Menlo,Consolas,monospace" fill="#1d2a14">' + (S.lcd || '0,00') + '</text>' +
        '<text x="572" y="246" text-anchor="middle" font-size="15" font-weight="700" fill="#e5e7eb">mm</text>' +
        '<circle cx="556" cy="276" r="8" fill="#ED1A3B"/><circle cx="588" cy="276" r="8" fill="#9ca3af"/>' +
        '<rect x="565" y="318" width="14" height="150" fill="url(#b2steel)" stroke="#6b7280"/>' +
        [330, 345, 360, 375, 390, 405, 420, 435, 450].map(function (y, i) { return '<path d="M565 ' + y + 'h' + (i % 2 ? 4 : 7) + '" stroke="#374151"/>'; }).join('') +
        '<rect x="540" y="466" width="64" height="12" rx="3" fill="url(#b2steel)" stroke="#4b5563"/><rect x="570" y="478" width="4" height="24" fill="#cbd5e1" stroke="#6b7280" stroke-width=".6"/></g>';
      var g = WP.$('#b2-det', svg); g.innerHTML = h;
    }

    /* ---------------- opbouw stage ---------------- */
    stage.innerHTML =
      '<div id="b2">' +
      '<svg viewBox="0 0 960 600" class="w-full h-auto block rounded-lg" role="img" aria-label="Werkplaats: bandenrek met vier wielen, profieldieptemeter en werkorder" font-family="Inter,Segoe UI,Arial,sans-serif" style="paint-order:stroke">' +
      defs + bg + overview + '<g id="b2-det" style="display:none"></g>' + clip +
      '</svg>' +
      '<div id="b2-panel" class="mt-3 rounded-xl border border-gray-200 bg-gray-50 p-3">' +
      '<div id="b2-q" class="font-bold text-[15px] leading-snug mb-2"></div>' +
      '<div id="b2-tiles" class="grid gap-2 grid-cols-1"></div>' +
      '</div></div>' +
      '<style>#b2 .b2-bad > .hl{stroke-opacity:1;stroke:#ED1A3B;stroke-dasharray:none;fill:rgba(237,26,59,.22)}' +
      '#b2 svg .tap:focus:not(:focus-visible){outline:none}#b2 .b2-okm > .hl{stroke-opacity:1;stroke:#12805C;stroke-dasharray:none}' +
      '#b2-tiles .tile{min-height:56px}#b2-tiles .num{display:inline-flex;width:26px;height:26px;border-radius:999px;background:#12805C;color:#fff;align-items:center;justify-content:center;font-size:14px}</style>';
    var svg = WP.$('svg', stage);
    var ov = WP.$('#b2-ov', svg), det = WP.$('#b2-det', svg);

    function setPulse(act) {
      WP.$all('.tap.pulse', svg).forEach(function (n) { n.classList.remove('pulse'); });
      if (act) { var n = WP.$('[data-act="' + act + '"]', svg); if (n) n.classList.add('pulse'); }
    }
    function setPanel(q, tiles, cols) {
      WP.$('#b2-q', stage).innerHTML = q;
      var box = WP.$('#b2-tiles', stage);
      box.className = 'grid gap-2 grid-cols-1 ' + (cols === 2 ? 'sm:grid-cols-2' : cols === 3 ? 'sm:grid-cols-3' : '');
      box.innerHTML = (tiles || []).map(function (t) {
        return '<button type="button" class="tile' + (t.cls ? ' ' + t.cls : '') + '" data-act="' + t.act + '"><span>' + (t.num ? '<span class="num">' + t.num + '</span> ' : '') + t.label + '</span>' + (t.sub ? '<span class="text-xs font-normal text-gray-600">' + t.sub + '</span>' : '') + '</button>';
      }).join('');
    }
    function flashBad(node) {
      if (!node || !node.classList) return;
      node.classList.add('b2-bad');
      later(function () { node.classList.remove('b2-bad'); }, 1100);
    }
    function setLcd(txt) {
      S.lcd = txt;
      var a = WP.$('#b2-lcd', svg), b = WP.$('#b2-lcd0', svg);
      if (a) a.textContent = txt; if (b) b.textContent = txt;
    }
    function svgPoint(e) {
      if (!e || e.clientX == null || !svg.getScreenCTM()) return null;
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    }
    function showProbe(x, y) {
      var p = WP.$('#b2-probe', svg); if (!p) return;
      p.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')');
      p.style.display = '';
    }

    /* ---------------- fases ---------------- */
    function toOverview() {
      S.cur = null; S.phase = 'overview'; S.wrong = {};
      det.style.display = 'none'; det.innerHTML = ''; ov.style.display = '';
      ORDER.forEach(wheelPill); renderWO(); setPulse(null);
      var left = ORDER.filter(function (k) { return !S.done[k]; });
      setPanel(left.length ? 'Kies een band in het rek: tik op het wiel. Nog te doen: <b>' + left.join(', ') + '</b>.' : '');
    }
    function measurePanel() {
      var k = S.cur, m = S.meas[k];
      setPanel('Meet ' + T[k].name.toLowerCase() + ': tik met de meter in een <b>hoofdgroef</b> bij binnen, midden en buiten.' +
        '<div class="flex flex-wrap gap-2 mt-2 font-semibold">' + ZN.map(function (z, i) {
          return '<span class="px-3 py-2 rounded-lg border-2 ' + (m[i] != null ? 'border-[#12805C] bg-[#ecfdf5] text-[#065f46]' : 'border-gray-300 bg-white text-gray-500') + '">' + (m[i] != null ? '✓ ' : '○ ') + z + (m[i] != null ? ': ' + f1(m[i]) + ' mm' : '') + '</span>';
        }).join('') + '</div>');
    }
    function openTyre(k) {
      S.cur = k; S.phase = 'measure'; S.wrong = {};
      ov.style.display = 'none'; buildDetail(k); det.style.display = '';
      setLcd('0,00'); renderWO(); measurePanel();
      WP.info(T[k].name + ': profiel meten', 'Je ziet het loopvlak van boven. Tik in een <b>hoofdgroef</b> (de lange groeven rondom). Meet binnen, midden en buiten. Let op de <b>TWI</b>-nokjes en de profielblokken.');
    }
    function measure(n, node, e) {
      var k = S.cur, z = GZ[n - 1], m = S.meas[k];
      if (m[z] != null) { WP.info('Al gemeten', 'Zone ' + ZN[z] + ' is al gemeten (' + f1(m[z]) + ' mm). Meet de andere zones.'); return; }
      var p = svgPoint(e), y = p ? clamp(p.y, Y0 + 12, Y1 - 12) : 345;
      TWIY.forEach(function (ty) { if (Math.abs(y - ty) < 26) y = ty + (y < ty ? -26 : 26); });
      showProbe(GC[n - 1], y);
      m[z] = T[k].d[z];
      setLcd(f2(m[z]));
      WP.$('#b2-vals', svg).insertAdjacentHTML('beforeend', pill(GC[n - 1], 132, f1(m[z]) + ' mm', m[z] < 1.6 ? { bg: '#ED1A3B', fg: '#fff', stroke: '#a3112a' } : (m[z] < 2 ? { bg: '#fde68a', stroke: '#B45309' } : {})));
      node.classList.add('b2-okm');
      renderWO();
      var rest = ZN.filter(function (zz, i) { return m[i] == null; });
      if (rest.length) {
        measurePanel();
        WP.ok('Gemeten: ' + f1(m[z]) + ' mm (' + ZN[z] + ')', 'De meetvoet ligt op de blokken, de pen zakt in de groef. De waarde staat op de werkorder. Volgende: meet nog <b>' + rest.join(' en ') + '</b>.');
      } else {
        WP.$('#b2-xs', svg).style.display = '';
        startJudge();
      }
    }
    function startJudge() {
      var k = S.cur, d = T[k].d;
      S.phase = 'judge'; S.wrong = {};
      setPanel('Beoordeel ' + T[k].name.toLowerCase() + ' op de <b>laagste</b> meetwaarde (zomerband):', [
        { act: 'j-goed', label: 'Goedgekeurd', sub: 'profiel ruim voldoende' },
        { act: 'j-advies', label: 'Advies vervangen', sub: 'onder ca. 2 mm zomer / 4 mm winter' },
        { act: 'j-afkeur', label: 'Afkeuren', sub: 'onder wettelijk minimum 1,6 mm' }
      ], 3);
      WP.ok('Drie zones gemeten', 'Binnen ' + f1(d[0]) + ' · midden ' + f1(d[1]) + ' · buiten ' + f1(d[2]) + ' mm. Boven het loopvlak zie je nu de doorsnede met de 1,6 mm-lijn. Volgende: beoordeel de band.');
    }
    function judge(c, node) {
      var k = S.cur, ok = judgeOf(k), m = f1(minOf(k));
      if (c === ok) {
        S.res[k].judge = c; renderWO();
        var why = c === 'afkeur' ? 'De laagste meting is ' + m + ' mm: onder het wettelijk minimum van 1,6 mm. Deze band mag niet meer de weg op.' :
          c === 'advies' ? 'De laagste meting is ' + m + ' mm: nog net legaal (boven 1,6 mm), maar onder de adviesgrens van ca. 2 mm voor zomerbanden. Op nat wegdek is de remweg veel langer en de kans op aquaplaning groter.' :
          'De laagste meting is ' + m + ' mm: ruim boven 1,6 mm en boven de adviesgrens. Het profiel is goed.';
        startCause(why);
        return;
      }
      var msg = c === 'goed' ? 'De laagste meting is <b>' + m + ' mm</b>. Je beoordeelt altijd op de laagste waarde in de hoofdgroeven, niet op het gemiddelde of de beste plek. ' + (ok === 'afkeur' ? 'Dat is onder het wettelijk minimum van 1,6 mm.' : 'Dat is onder de adviesgrens van ca. 2 mm voor zomerbanden.') :
        c === 'advies' && ok === 'afkeur' ? '<b>' + m + ' mm</b> is onder het wettelijk minimum van 1,6 mm. Dan is het geen advies meer: de band mag niet meer de weg op.' :
        c === 'afkeur' && ok === 'advies' ? '<b>' + m + ' mm</b> is nog boven het wettelijk minimum van 1,6 mm, dus niet afkeuren. Wel onder ca. 2 mm (zomer): dan geef je advies om te vervangen.' :
        'Laagste meting <b>' + m + ' mm</b>: ruim boven 1,6 mm en boven de adviesgrens van 2 mm (zomer). Het profiel is in orde. Schade beoordeel je straks apart bij de inspectie.';
      wrongTile(c, node, 'Beoordeling klopt niet', msg);
    }
    function startCause(why) {
      var k = S.cur;
      S.phase = 'cause'; S.wrong = {};
      setPanel('Wat is de oorzaak van het slijtagepatroon van ' + T[k].name.toLowerCase() + '?', [
        { act: 'c-hoog', label: 'Bandenspanning te hoog' },
        { act: 'c-laag', label: 'Bandenspanning te laag' },
        { act: 'c-uitl', label: 'Uitlijning of speling in de ophanging' },
        { act: 'c-norm', label: 'Normale, gelijkmatige slijtage' }
      ], 2);
      WP.ok('Juist: ' + JUDGE_TXT[S.res[k].judge], why + ' Volgende: bekijk het patroon van de drie metingen en kies de oorzaak.');
    }
    var CAUSE_WHY = {
      hoog: 'Het midden is het meest versleten en de schouders minder. Bij te hoge spanning staat de band bol en draagt vooral het midden. Advies: bandenspanning volgens de sticker in de deurstijl.',
      laag: 'Beide schouders zijn versleten en het midden veel minder. Bij te lage spanning zakt het midden in en dragen de randen. De band wordt ook warmer: controleer de spanning regelmatig.',
      uitl: 'Alleen de binnenrand is versleten. De band loopt scheef over de weg door verkeerde uitlijning (sporing/camber) of speling in de wielophanging. Advies: ophanging controleren en uitlijnen.',
      norm: 'Alle metingen liggen dicht bij elkaar: gelijkmatige, normale slijtage. De bandenspanning en uitlijning zijn in orde.'
    };
    var CAUSE_PAT = {
      hoog: 'Te hoge spanning geeft slijtage in het <b>midden</b> van het loopvlak.',
      laag: 'Te lage spanning geeft slijtage aan <b>beide schouders</b> (binnen én buiten).',
      uitl: 'Verkeerde uitlijning of speling geeft <b>eenzijdige</b> slijtage: alleen binnen óf alleen buiten.',
      norm: 'Normale slijtage is <b>gelijkmatig</b>: alle metingen liggen dicht bij elkaar.'
    };
    function cause(c, node) {
      var k = S.cur, t = T[k], d = t.d;
      if (c === t.cause) {
        S.res[k].cause = c; renderWO();
        S.phase = 'inspect'; S.wrong = {};
        setPanel('Inspecteer loopvlak én wangen van ' + t.name.toLowerCase() + '. Zie je schade? <b>Tik de schade aan</b> in de afbeelding. Geen schade? Kies dan:', [
          { act: 'i-geen', label: 'Geen schade gevonden', sub: 'loopvlak en wangen zijn heel' }
        ]);
        WP.ok('Juist: ' + CAUSE_TXT[c], CAUSE_WHY[c] + ' Volgende: inspecteer de band op spijkers, schroeven, sneden en bulten.');
        return;
      }
      wrongTile(c, node, 'Oorzaak klopt niet', CAUSE_PAT[c] + ' Jouw metingen: binnen ' + f1(d[0]) + ' – midden ' + f1(d[1]) + ' – buiten ' + f1(d[2]) + ' mm. Past dat patroon? Kies opnieuw.');
    }
    function inspectNone(node) {
      var k = S.cur, t = T[k];
      if (t.dmg) {
        wrongTile('i-geen', node, 'Kijk nog eens goed', 'Er is wel schade aan deze band. Bekijk het hele loopvlak én de wangen links en rechts. Een gemiste schroef of bult kan tot een klapband leiden. Tik de schade aan.');
        return;
      }
      S.res[k].act = t.act;
      finishTyre(k, 'Geen schade', 'Deze band is ' + (S.res[k].judge === 'afkeur' ? 'afgekeurd' : 'beoordeeld') + ': actie <b>' + WP.esc(t.act.toLowerCase()) + '</b>. ' +
        (t.cause === 'hoog' ? 'Vertel de klant dat de bandenspanning te hoog stond. ' : t.cause === 'uitl' ? 'Laat ook de uitlijning en de ophanging controleren, anders slijt de nieuwe band net zo snel. ' : ''));
    }
    function damageFound() {
      var k = S.cur, t = T[k];
      S.phase = 'repair'; S.wrong = {};
      setPanel(t.dmg === 'schroef' ? 'Schroef in het loopvlak (profiel ' + f1(minOf(k)) + ' mm). Wat doe je?' : 'Bult en snee in de buitenwang. Wat doe je?', [
        { act: 'r-combi', label: 'Combi-reparatie van binnenuit', sub: 'band van de velg, binnenkant inspecteren' },
        { act: 'r-prop', label: 'Noodprop van buitenaf', sub: 'als eindreparatie' },
        { act: 'r-verv', label: 'Band vervangen' }
      ], 3);
      WP.ok(t.dmg === 'schroef' ? 'Goed gezien: schroef in het loopvlak' : 'Goed gezien: wangschade',
        t.dmg === 'schroef' ? 'Dit verklaart het langzaam leeglopen. De schroef zit midden in het loopvlak, niet in de schouder of wang. Volgende: kies de juiste reparatie.' :
          'Een bult in de wang betekent dat het karkas (de koordlagen) binnenin gebroken is. Volgende: beslis wat je met deze band doet.');
    }
    function repair(c, node) {
      var k = S.cur, t = T[k];
      if (c === t.rep) {
        S.res[k].act = t.act;
        finishTyre(k, c === 'combi' ? 'Juist: combi-reparatie' : 'Juist: vervangen',
          c === 'combi' ? 'De band gaat van de velg. Je controleert de binnenkant (geen schuurplekken door leeg rijden) en plaatst een combi-prop: de steel vult het steekkanaal, de patch dicht de binnenkant vochtdicht af. Zo roest de staalgordel niet. ' :
            'Schade in de wang of schouder repareer je nooit. Een bult betekent een gebroken karkas: de band kan klappen. Bovendien is het profiel al onder 2 mm. ');
        return;
      }
      var msg;
      if (t.rep === 'combi') {
        msg = c === 'prop' ? 'Een noodprop (veter) is alleen een noodoplossing voor onderweg. De binnenkant wordt niet gecontroleerd en het kanaal is niet altijd goed dicht: vocht kan de staalgordel aantasten. In de werkplaats is dat geen eindreparatie.' :
          'Vervangen is hier niet nodig: het profiel is 5,9 mm en de schroef zit als schone perforatie in het loopvlak. Als de binnenkant na demontage in orde is, is een combi-reparatie veilig en goedkoper voor de klant.';
      } else {
        msg = (c === 'prop' ? 'Een noodprop is nooit een eindreparatie, en zeker niet bij wangschade. ' : '') + 'Schade in de <b>wang of schouder</b> mag je nooit repareren. Een bult betekent dat het karkas gebroken is: de band kan klappen. Deze band moet vervangen worden.';
      }
      wrongTile('r-' + c, node, 'Verkeerde beslissing', msg);
    }
    function finishTyre(k, title, txt) {
      S.done[k] = true; S.phase = 'tyre-done';
      WP.completeStep(k.toLowerCase());
      renderWO();
      var left = ORDER.filter(function (kk) { return !S.done[kk]; });
      setPanel('');
      WP.ok(title, txt + (left.length ? 'Volgende: kies de volgende band in het rek.' : 'Alle vier banden zijn beoordeeld. Volgende: controle na montage.'));
      later(function () {
        toOverview();
        if (!left.length) startControl();
      }, 800);
    }
    function startControl() {
      S.phase = 'control'; S.ctl = 0; S.wrong = {};
      S.ctlOrder = WP.shuffle(CTL);
      renderControl();
      WP.info('Controle na montage', 'RV is van binnenuit gerepareerd en de nieuwe banden liggen op de velgen. Tik de controles in de <b>juiste volgorde</b>.');
    }
    function renderControl() {
      setPanel('Controle na montage: tik de stappen in de juiste volgorde (1 → 4).', S.ctlOrder.map(function (a) {
        var idx = CTL.indexOf(a), done = idx < S.ctl;
        return { act: a, label: CTL_LBL[a], num: done ? idx + 1 : null, cls: done ? 'ok off' : (S.wrong[a] ? 'bad' : '') };
      }), 2);
    }
    var CTL_WHY = {
      'm-ventiel': 'Begin met het ventiel: dat controleer of vervang je terwijl de band nog van de velg is. Een oud, uitgedroogd ventiel lekt.',
      'm-monteer': 'Eerst moet de band op de velg en op de juiste spanning. Balanceren of een lektest zonder spanning heeft geen zin.',
      'm-balans': 'Na het oppompen balanceer je het wiel: na de reparatie of met een nieuwe band is de massaverdeling anders. De lektest doe je als laatste.',
      'm-lek': 'Als laatste: lektest met lekspray of zeepsop op ventiel, reparatieplek en hiel. Bubbels = lek.'
    };
    function control(a, node) {
      var exp = CTL[S.ctl];
      if (CTL.indexOf(a) < S.ctl) return;
      if (a !== exp) {
        if (S.wrong[a]) { WP.warn('Al geprobeerd', 'Deze stap is nog niet aan de beurt. ' + CTL_WHY[exp]); return; }
        S.wrong[a] = true;
        WP.error('Nog niet aan de beurt', CTL_WHY[exp], node);
        renderControl();
        return;
      }
      S.ctl++; S.wrong = {};
      renderControl();
      if (S.ctl < CTL.length) { WP.ok('Stap ' + S.ctl + ': ' + CTL_LBL[a], CTL_WHY[a] + ' Volgende: stap ' + (S.ctl + 1) + '.'); return; }
      WP.completeStep('ctl');
      S.ctlText = '✓ 4 controles in orde';
      S.phase = 'sign'; renderWO();
      setPanel('Teken de werkorder af: tik op het <b>paraaf</b>-vak op het klembord.');
      WP.ok('Montagecontrole klaar', CTL_WHY['m-lek'] + ' Volgende: teken de werkorder af (paraaf).');
    }
    function wrongTile(a, node, title, msg) {
      if (S.wrong[a]) { WP.warn('Al geprobeerd', 'Deze keuze klopt niet. Kies een andere.'); return; }
      S.wrong[a] = true;
      if (node && node.classList) node.classList.add('bad');
      WP.error(title, msg, node);
    }

    /* ---------------- acties ---------------- */
    function act(id, node, e) {
      if (id === 'meter') {
        if (S.zero) { WP.info('Meter staat al op nul', 'De meter is nulgesteld. Kies een band in het rek.'); return; }
        S.zero = true; S.phase = 'overview'; setLcd('0,00'); setPulse(null);
        WP.completeStep('nul');
        WP.ok('Meter op nul', 'Je zet de meetvoet plat op de meetplaat en drukt op <b>ZERO</b>: het display toont 0,00 mm. Zo meet je zonder afwijking. Volgende: tik op een wiel in het rek.');
        toOverview();
        return;
      }
      if (id.indexOf('w-') === 0) {
        var k = id.slice(2);
        if (!S.zero) {
          if (S.zeroErr) { WP.warn('Eerst nulstellen', 'Zet eerst de profieldieptemeter op nul (werkbank).'); return; }
          S.zeroErr = true; flashBad(node);
          WP.error('Meter nog niet op nul', 'Zet de digitale profieldieptemeter eerst op nul op een vlakke meetplaat. Staat hij niet op nul, dan klopt elke meting niet en keur je misschien een goede band af – of een slechte band goed.', node);
          return;
        }
        if (S.done[k]) { WP.info(T[k].name + ' is klaar', 'Deze band heb je al beoordeeld. Kijk op de werkorder.'); return; }
        if (S.phase !== 'overview') return;
        openTyre(k); return;
      }
      if (id.indexOf('groove-') === 0) {
        if (S.phase === 'measure') measure(+id.slice(7), node, e);
        else WP.info('Al gemeten', 'Alle zones zijn gemeten. Maak de keuze onder de afbeelding.');
        return;
      }
      if (id.indexOf('twi-') === 0) {
        if (S.phase !== 'measure') return;
        var n = parseInt(id.slice(4), 10), z = GZ[n - 1], v = Math.max(0, T[S.cur].d[z] - 1.6);
        var p = WP.$('[data-act="' + id + '"] .hit', svg);
        showProbe(GC[n - 1], +p.getAttribute('y') + 24); setLcd(f2(v));
        flashBad(node);
        if (S.wrong.twi) { WP.warn('Weer op een TWI-nokje', 'Meet naast het nokje, in de vrije groef.'); return; }
        S.wrong.twi = true;
        WP.error('Dat is het TWI-nokje', 'Het display toont nu ' + f2(v) + ' mm: dat is alleen de afstand boven het slijtage-nokje, niet de profieldiepte. Het TWI-nokje is 1,6 mm hoog en geeft het wettelijk minimum aan. Meet naast het nokje, in de vrije hoofdgroef.', node);
        return;
      }
      if (id === 'block') {
        if (S.phase !== 'measure') { if (S.phase === 'inspect') WP.info('Zoek de schade', 'Bekijk het loopvlak en de wangen. Zie je niets? Kies dan “Geen schade gevonden”.'); return; }
        var pb = svgPoint(e); if (pb) showProbe(pb.x, pb.y); setLcd('0,00');
        flashBad(node);
        if (S.wrong.block) { WP.warn('Weer op een profielblok', 'Zet de pen in een lange hoofdgroef.'); return; }
        S.wrong.block = true;
        WP.error('Meet in de groef', 'Je staat met de pen op een profielblok: het display toont 0,00 mm. De profieldiepte meet je in de <b>hoofdgroeven</b>, de lange groeven rondom de band. Kleine dwarsgroefjes en lamellen tellen niet.', node);
        return;
      }
      if (id === 'damage') {
        if (S.phase === 'measure') { WP.info('Schade gezien', 'Goed opgemerkt! Die beoordeel je zo bij de inspectie. Meet eerst het profiel af.'); return; }
        if (S.phase === 'inspect') { node.classList.add('b2-okm'); damageFound(); }
        return;
      }
      if (id.indexOf('j-') === 0 && S.phase === 'judge') { judge(id.slice(2), node); return; }
      if (id.indexOf('c-') === 0 && S.phase === 'cause') { cause(id.slice(2), node); return; }
      if (id === 'i-geen' && S.phase === 'inspect') { inspectNone(node); return; }
      if (id.indexOf('r-') === 0 && S.phase === 'repair') { repair(id.slice(2), node); return; }
      if (id.indexOf('m-') === 0 && S.phase === 'control') { control(id, node); return; }
      if (id === 'sign') {
        if (S.signed) return;
        if (S.phase !== 'sign') {
          if (S.signErr) { WP.warn('Nog niet aftekenen', 'Eerst alle banden en de montagecontrole afronden.'); return; }
          S.signErr = true;
          WP.error('Nog niet aftekenen', 'Met je paraaf verklaar je dat alles gecontroleerd en genoteerd is. Teken pas af als alle banden beoordeeld zijn en de controle na montage gedaan is.', node);
          return;
        }
        S.signed = true; S.phase = 'end'; renderWO(); setPanel('Werkorder afgetekend. Goed gedaan!');
        WP.completeStep('wo');
        WP.ok('Werkorder afgetekend', 'Alle metingen, beslissingen en adviezen staan op de werkorder. Zo kan de klant zien wat er is gedaan en waarom.');
        later(function () {
          WP.finish({ summary: '<ul class="list-disc pl-5 space-y-1">' +
            '<li>Meetinstrument eerst <b>op nul</b> zetten op een vlakke meetplaat.</li>' +
            '<li>Meet in de <b>hoofdgroeven</b> binnen, midden en buiten – niet op het <b>TWI</b>-nokje en niet op een profielblok.</li>' +
            '<li>Beoordeel op de <b>laagste</b> waarde: onder <b>1,6 mm</b> afkeuren (wettelijk), onder ca. <b>2 mm</b> (zomer) / <b>4 mm</b> (winter) advies vervangen.</li>' +
            '<li>Patroon: midden versleten = spanning te hoog · beide schouders = te laag · één kant = uitlijning/speling.</li>' +
            '<li>Schroef in het loopvlak: <b>combi-reparatie van binnenuit</b>, geen noodprop als eindreparatie. Schade in wang of schouder: <b>altijd vervangen</b>.</li>' +
            '<li>Na montage: ventiel → op spanning → balanceren → lektest.</li></ul>' });
        }, 900);
      }
    }

    function handler(e) {
      var n = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!n || !stage.contains(n)) return;
      act(n.getAttribute('data-act'), n, e);
    }
    function keyHandler(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var n = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!n || n.tagName === 'BUTTON' || !stage.contains(n)) return;
      e.preventDefault(); act(n.getAttribute('data-act'), n, null);
    }
    stage.addEventListener('click', handler);
    stage.addEventListener('keydown', keyHandler);

    /* start */
    ORDER.forEach(wheelPill);
    renderWO();
    setPulse('meter');
    setPanel('Zet eerst de profieldieptemeter op nul: tik op de meter op de werkbank.');

    return function cleanup() {
      timers.forEach(clearTimeout); timers = [];
      stage.removeEventListener('click', handler);
      stage.removeEventListener('keydown', keyHandler);
    };
  }
});
