/* Oefening 1 – Veilig een wiel wisselen (B1-K1 Onderhoud · wielen en ophanging / banden) */
(function () {
  function f1(n) { return Math.round(n * 10) / 10; }
  function P(cx, cy, r, a) { var t = a * Math.PI / 180; return [f1(cx + r * Math.cos(t)), f1(cy + r * Math.sin(t))]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pill(x, y, txt, o) {
    o = o || {}; var fs = o.fs || 16, w = o.w || Math.round(txt.length * fs * ((o.fw || 700) >= 700 ? 0.6 : 0.56)) + 20, h = fs + 12, a = o.anchor || 'middle';
    var rx = a === 'middle' ? x - w / 2 : a === 'start' ? x : x - w;
    return '<g' + (o.cls ? ' class="' + o.cls + '"' : '') + (o.id ? ' id="' + o.id + '"' : '') + ' pointer-events="none"><rect x="' + rx + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + h / 2 + '" fill="' + (o.bg || '#fff') + '" stroke="' + (o.stroke || 'rgba(27,25,24,.2)') + '"/><text x="' + (rx + w / 2) + '" y="' + f1(y + fs * 0.36) + '" text-anchor="middle" font-size="' + fs + '" font-weight="' + (o.fw || 700) + '" fill="' + (o.color || '#1B1918') + '">' + esc(txt) + '</text></g>';
  }
  function slots(cx, cy, r1, r2, off, half, fill) {
    var s = '';
    for (var i = 0; i < 5; i++) {
      var a = off + 72 * i, p1 = P(cx, cy, r1, a - half * 0.6), p2 = P(cx, cy, r2, a - half), p3 = P(cx, cy, r2, a + half), p4 = P(cx, cy, r1, a + half * 0.6);
      s += '<path d="M' + p1 + ' L' + p2 + ' A' + r2 + ',' + r2 + ' 0 0 1 ' + p3 + ' L' + p4 + ' A' + r1 + ',' + r1 + ' 0 0 0 ' + p1 + ' Z" fill="' + fill + '"/>';
    }
    return s;
  }
  function rim(cx, cy, r, bolts) {
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#x1rim)" stroke="#7b838c" stroke-width="1.5"/>' + slots(cx, cy, r * 0.36, r * 0.86, -54, 20, '#2f353b') +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + f1(r * 0.32) + '" fill="url(#x1chrome)" stroke="#8a929b"/><circle cx="' + cx + '" cy="' + cy + '" r="' + f1(r * 0.1) + '" fill="#4b5563"/>';
    for (var i = 0; i < 5; i++) { var p = P(cx, cy, r * 0.21, -90 + 72 * i); s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.8" fill="' + (bolts ? '#d1d5db' : '#1f2937') + '" stroke="#4b5563" stroke-width=".8"/>'; }
    return s;
  }
  function wheel(cx, cy, R) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="url(#x1tyre)"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (R - 7) + '" fill="none" stroke="#2e2e2e" stroke-width="3"/>' + rim(cx, cy, f1(R * 0.63), false);
  }
  function jackSvg(sx, sy, parked) {
    var hx = parked ? sx + 160 : sx + 212, hy = parked ? 436 : 458, gx = f1(sx + 146 + (hx - sx - 146) * 0.7), gy = f1(528 + (hy - 528) * 0.7);
    return '<line x1="' + (sx + 146) + '" y1="528" x2="' + hx + '" y2="' + hy + '" stroke="#9f1028" stroke-width="7" stroke-linecap="round"/>' +
      '<line x1="' + gx + '" y1="' + gy + '" x2="' + hx + '" y2="' + hy + '" stroke="#1f1f1f" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M' + (sx - 14) + ',540 L' + (sx - 14) + ',530 Q' + (sx - 12) + ',524 ' + sx + ',523 L' + (sx + 124) + ',517 Q' + (sx + 150) + ',517 ' + (sx + 152) + ',528 L' + (sx + 152) + ',540 Z" fill="url(#x1red)" stroke="#7f0d1f" stroke-width="1.5"/>' +
      '<rect x="' + (sx + 102) + '" y="506" width="22" height="14" rx="3" fill="url(#x1chrome)" stroke="#6b7280"/>' +
      '<line x1="' + (sx + 84) + '" y1="527" x2="' + (sx + 2) + '" y2="' + f1(sy + 11) + '" stroke="#c8102e" stroke-width="12" stroke-linecap="round"/><circle cx="' + (sx + 84) + '" cy="527" r="5" fill="#4b5563"/>' +
      '<rect x="' + (sx - 5) + '" y="' + f1(sy + 4) + '" width="10" height="10" fill="#6b7280"/><rect x="' + (sx - 17) + '" y="' + f1(sy) + '" width="34" height="7" rx="2" fill="#262626"/>' +
      '<circle cx="' + (sx + 2) + '" cy="535" r="6" fill="#1f1f1f"/><circle cx="' + (sx + 136) + '" cy="533" r="9" fill="#1f1f1f"/><circle cx="' + (sx + 136) + '" cy="533" r="3" fill="#9ca3af"/>';
  }
  function standSvg(ax, ty, base) {
    var tt = Math.min(base - 30, ty + 16);
    return '<path d="M' + (ax - 34) + ',' + base + ' L' + (ax - 9) + ',' + (base - 22) + ' L' + (ax + 9) + ',' + (base - 22) + ' L' + (ax + 34) + ',' + base + '" fill="none" stroke="#374151" stroke-width="6" stroke-linejoin="round"/>' +
      '<line x1="' + (ax - 3) + '" y1="' + (base - 22) + '" x2="' + (ax + 8) + '" y2="' + base + '" stroke="#6b7280" stroke-width="4"/>' +
      '<rect x="' + (ax - 5) + '" y="' + f1(ty + 6) + '" width="10" height="' + f1(base - 20 - ty - 6) + '" fill="url(#x1chrome)" stroke="#6b7280" stroke-width=".8"/>' +
      '<rect x="' + (ax - 8) + '" y="' + f1(tt) + '" width="16" height="' + f1(base - 18 - tt) + '" rx="2" fill="#c81e1e"/>' +
      '<line x1="' + (ax + 8) + '" y1="' + (base - 26) + '" x2="' + (ax + 22) + '" y2="' + (base - 34) + '" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M' + (ax - 16) + ',' + f1(ty) + ' L' + (ax - 12) + ',' + f1(ty + 8) + ' L' + (ax + 12) + ',' + f1(ty + 8) + ' L' + (ax + 16) + ',' + f1(ty) + ' L' + (ax + 9) + ',' + f1(ty) + ' L' + (ax + 7) + ',' + f1(ty + 4) + ' L' + (ax - 7) + ',' + f1(ty + 4) + ' L' + (ax - 9) + ',' + f1(ty) + ' Z" fill="#374151"/>';
  }
  function wedge(x, base, dir, h) { h = h || 26; return '<path d="M' + x + ',' + base + ' L' + (x + dir * h * 1.1) + ',' + base + ' L' + x + ',' + (base - h) + ' Z" fill="url(#x1yel)" stroke="#a16207" stroke-width="1.5"/>'; }
  var DEFS = '<defs>' +
    '<linearGradient id="x1wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset="1" stop-color="#dde2e8"/></linearGradient>' +
    '<linearGradient id="x1floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d97a2"/><stop offset="1" stop-color="#a9b2bc"/></linearGradient>' +
    '<linearGradient id="x1body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e6e9ed"/><stop offset="1" stop-color="#c3c9d0"/></linearGradient>' +
    '<linearGradient id="x1glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5f7891"/><stop offset="1" stop-color="#22303d"/></linearGradient>' +
    '<radialGradient id="x1tyre"><stop offset="0" stop-color="#1a1a1a"/><stop offset=".62" stop-color="#1a1a1a"/><stop offset=".82" stop-color="#3a3a3a"/><stop offset=".95" stop-color="#202020"/><stop offset="1" stop-color="#0d0d0d"/></radialGradient>' +
    '<linearGradient id="x1rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".55" stop-color="#aab2bb"/><stop offset="1" stop-color="#e3e7eb"/></linearGradient>' +
    '<linearGradient id="x1chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5f6f7"/><stop offset=".5" stop-color="#9ca3af"/><stop offset="1" stop-color="#e5e7eb"/></linearGradient>' +
    '<linearGradient id="x1red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4d5e"/><stop offset="1" stop-color="#a8001a"/></linearGradient>' +
    '<linearGradient id="x1yel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84d"/><stop offset="1" stop-color="#e0a800"/></linearGradient>' +
    '<radialGradient id="x1disc"><stop offset="0" stop-color="#9ca3af"/><stop offset="1" stop-color="#5b6168"/></radialGradient>' +
    '<pattern id="x1peg" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#c49a62"/><circle cx="8" cy="8" r="2" fill="#7a5a33"/></pattern>' +
    '<filter id="x1sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".25"/></filter>' +
    '<clipPath id="x1clip"><path d="BODY"/></clipPath>' +
    '</defs>';
  var BODY = 'M112,507 Q100,505 99,490 L98,462 Q98,440 112,428 L150,412 Q230,394 330,386 L410,301 Q426,289 470,288 L636,288 Q676,290 700,306 L758,378 Q776,392 779,428 L781,490 Q781,507 764,507 L703.2,507 A68,68 0 1 0 576.8,507 L313.2,507 A68,68 0 1 0 186.8,507 Z';
  DEFS = DEFS.replace('BODY', BODY);
  window.__x1 = { f1: f1, P: P, pill: pill, slots: slots, rim: rim, wheel: wheel, jackSvg: jackSvg, standSvg: standSvg, wedge: wedge, DEFS: DEFS, BODY: BODY };
})();

(function () {
  var X = window.__x1, pill = X.pill, f1 = X.f1;
  function tapG(act, label, inner, hit) {
    return '<g class="tap" data-act="' + act + '" role="button" tabindex="0" aria-label="' + label + '"><rect class="hit" x="' + hit[0] + '" y="' + hit[1] + '" width="' + hit[2] + '" height="' + hit[3] + '"/><rect class="hl" x="' + hit[0] + '" y="' + hit[1] + '" width="' + hit[2] + '" height="' + hit[3] + '" rx="10"/>' + inner + '</g>';
  }
  X.tapG = tapG;
  /* ---------- PBM-items ---------- */
  var ITEMS = {
    sneaker: '<path d="M-100,30 L90,30 Q100,30 98,44 L-96,44 Q-106,44 -100,30Z" fill="#f3f4f6" stroke="#9ca3af" stroke-width="2"/><path d="M-100,30 Q-104,6 -80,0 L-30,-10 Q-10,-34 20,-38 L60,-40 Q76,-40 80,-28 L88,30 Z" fill="#fff" stroke="#9ca3af" stroke-width="2"/><path d="M-50,16 Q10,-2 76,-18" stroke="#2563eb" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-22,-14 l10,10 M-10,-22 l10,10 M2,-28 l10,10" stroke="#6b7280" stroke-width="3"/>',
    handschoen: (function () {
      function g(dx, rot) {
        var s = '<g transform="translate(' + dx + ',0) rotate(' + rot + ')"><rect x="-26" y="32" width="52" height="34" rx="6" fill="#374151"/><rect x="-29" y="-22" width="58" height="60" rx="16" fill="#9ca3af"/>';
        [[-28, 40], [-14, 48], [0, 46], [14, 38]].forEach(function (f) { s += '<rect x="' + f[0] + '" y="' + (-14 - f[1]) + '" width="13" height="' + (f[1] + 8) + '" rx="6.5" fill="#9ca3af" stroke="#6b7280"/><rect x="' + f[0] + '" y="' + (-14 - f[1]) + '" width="13" height="16" rx="6.5" fill="#c81e1e"/>'; });
        return s + '<rect x="22" y="-6" width="13" height="38" rx="6.5" fill="#9ca3af" stroke="#6b7280" transform="rotate(-35 28 12)"/><path d="M-29,10 h58 v18 q0,10 -10,10 h-38 q-10,0 -10,-10z" fill="#c81e1e" opacity=".85"/></g>';
      }
      return g(-52, -12) + g(52, 12);
    })(),
    bril: '<path d="M-100,0 Q0,-70 100,0" stroke="#222" stroke-width="10" fill="none"/><path d="M-95,-20 Q-95,-40 -70,-40 L70,-40 Q95,-40 95,-20 L95,15 Q95,35 70,35 L20,35 Q0,16 -20,35 L-70,35 Q-95,35 -95,15 Z" fill="rgba(186,230,253,.6)" stroke="#1f2937" stroke-width="7"/><path d="M-80,-24 L-40,-24" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><rect x="-102" y="-12" width="10" height="20" rx="3" fill="#ED1A3B"/><rect x="92" y="-12" width="10" height="20" rx="3" fill="#ED1A3B"/>',
    sieraad: '<rect x="-74" y="-82" width="32" height="164" rx="9" fill="#7c4a1e"/><circle cx="-58" cy="0" r="36" fill="url(#x1chrome)" stroke="#6b7280" stroke-width="2"/><circle cx="-58" cy="0" r="28" fill="#fff"/><path d="M-58,0 L-58,-20 M-58,0 L-44,8" stroke="#1B1918" stroke-width="4" stroke-linecap="round"/><rect x="-24" y="-6" width="8" height="12" rx="2" fill="#9ca3af"/><circle cx="52" cy="24" r="26" fill="none" stroke="#d4a017" stroke-width="9"/><circle cx="52" cy="-6" r="10" fill="#93c5fd" stroke="#2563eb" stroke-width="2"/>',
    schoen: (function () {
      function sh(dx, dy, c, tag) {
        return '<g transform="translate(' + dx + ',' + dy + ')"><path d="M-96,34 L84,34 Q92,34 92,42 L92,50 L-92,50 Q-102,50 -100,42 Z" fill="#1c1c1c"/><path d="M-90,50 h176" stroke="#555" stroke-width="3" stroke-dasharray="8 6"/>' +
          '<path d="M-94,34 Q-100,6 -78,-2 L-30,-14 L-20,-62 Q-18,-72 -6,-72 L58,-72 Q70,-72 70,-60 L74,10 Q80,26 84,34 Z" fill="' + c + '"/><path d="M-94,34 Q-100,6 -78,-2 L-52,-8 Q-46,14 -48,34 Z" fill="#4b4b4b"/>' +
          '<path d="M-88,26 L80,26" stroke="#f5c400" stroke-dasharray="4 3" stroke-width="2"/><path d="M-26,-50 l14,6 M-28,-36 l14,6 M-30,-22 l14,6" stroke="#f5c400" stroke-width="3"/>' +
          (tag ? '<rect x="28" y="-44" width="34" height="24" rx="4" fill="#f5c400"/><text x="45" y="-26" text-anchor="middle" font-size="16" font-weight="800" fill="#1B1918">S3</text>' : '') + '</g>';
      }
      return sh(-16, -14, '#1a1a1a', false) + sh(10, 6, '#2b2b2b', true);
    })(),
    slipper: (function () {
      function s(dx, rot) { return '<g transform="translate(' + dx + ',0) rotate(' + rot + ')"><path d="M0,-72 Q32,-72 32,-30 Q32,10 25,40 Q20,74 0,74 Q-20,74 -25,40 Q-32,10 -32,-30 Q-32,-72 0,-72Z" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/><path d="M0,-52 L-28,-4 M0,-52 L28,-4" stroke="#1e3a8a" stroke-width="8" stroke-linecap="round"/></g>'; }
      return s(-42, -8) + s(42, 8);
    })()
  };
  X.PBM = [['sneaker', 'Sneakers', 196, 80], ['handschoen', 'Werkhandschoenen', 480, 80], ['bril', 'Veiligheidsbril', 764, 80],
    ['sieraad', 'Ring + horloge om', 196, 330], ['schoen', 'Veiligheidsschoenen S3', 480, 330], ['slipper', 'Slippers', 764, 330]];
  X.viewPbm = function () {
    var s = '<g id="x1-v-pbm"><rect width="960" height="600" fill="url(#x1wall)"/><rect x="40" y="62" width="880" height="514" rx="8" fill="#cfd4da" stroke="#6b7280" stroke-width="4" filter="url(#x1sh)"/><rect x="52" y="74" width="856" height="490" fill="#eef1f4"/>' +
      '<rect x="48" y="314" width="864" height="9" fill="#9ca3af"/><rect x="48" y="560" width="864" height="9" fill="#9ca3af"/>' + pill(480, 34, 'PBM-rek: wat trek jij aan voor deze klus?', { fs: 18 });
    X.PBM.forEach(function (it) {
      var cx = it[2], top = it[3];
      s += tapG('pbm-' + it[0], it[1], '<rect id="x1-pf-' + it[0] + '" x="' + (cx - 132) + '" y="' + (top + 4) + '" width="264" height="222" rx="12" fill="#fff" fill-opacity=".55" stroke="#d6d8de" stroke-width="2"/>' +
        '<g transform="translate(' + cx + ',' + (top + 98) + ')">' + ITEMS[it[0]] + '</g>' + pill(cx, top + 204, it[1], { fs: 16 }) +
        '<g id="x1-pc-' + it[0] + '" style="display:none" pointer-events="none"><circle cx="' + (cx + 108) + '" cy="' + (top + 28) + '" r="17" fill="#12805C"/><path d="M' + (cx + 100) + ',' + (top + 28) + ' l6,6 l11,-12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>',
        [cx - 136, top, 272, 230]);
    });
    return s + '</g>';
  };
  /* ---------- Hoofdscène ---------- */
  X.viewMain = function () {
    var s = '<g id="x1-v-main" style="display:none"><rect width="960" height="400" fill="url(#x1wall)"/>';
    for (var x = 0; x < 960; x += 40) s += '<line x1="' + x + '" y1="300" x2="' + x + '" y2="398" stroke="#cdd3da"/>';
    s += '<line x1="0" y1="340" x2="960" y2="340" stroke="#cdd3da"/><line x1="0" y1="300" x2="960" y2="300" stroke="#b8c0c9" stroke-width="2"/><rect y="394" width="960" height="8" fill="#3f4650"/>' +
      '<rect y="400" width="960" height="200" fill="url(#x1floor)"/><rect y="414" width="960" height="5" fill="#f5c400" opacity=".9"/><rect y="584" width="960" height="7" fill="#f5c400"/>';
    for (var i = 0; i < 10; i++) s += '<line x1="' + (480 + (i - 4.5) * 90) + '" y1="402" x2="' + (480 + (i - 4.5) * 160) + '" y2="600" stroke="#fff" stroke-opacity=".08" stroke-width="2"/>';
    // gereedschapsbord
    s += '<rect x="232" y="34" width="308" height="170" rx="6" fill="url(#x1peg)" stroke="#7a5a33" stroke-width="3"/>' +
      '<g stroke-linecap="round"><line x1="262" y1="60" x2="262" y2="170" stroke="#9aa3ad" stroke-width="10"/><circle cx="262" cy="56" r="11" fill="none" stroke="#9aa3ad" stroke-width="6"/>' +
      '<line x1="292" y1="66" x2="292" y2="160" stroke="#9aa3ad" stroke-width="8"/><circle cx="292" cy="62" r="9" fill="none" stroke="#9aa3ad" stroke-width="5"/>' +
      '<line x1="330" y1="60" x2="330" y2="110" stroke="#c8102e" stroke-width="14"/><line x1="330" y1="110" x2="330" y2="176" stroke="#9aa3ad" stroke-width="5"/>' +
      '<line x1="360" y1="60" x2="360" y2="110" stroke="#f5c400" stroke-width="14"/><line x1="360" y1="110" x2="360" y2="176" stroke="#9aa3ad" stroke-width="5"/>' +
      '<rect x="390" y="56" width="52" height="20" rx="4" fill="#4b5563"/><line x1="416" y1="76" x2="416" y2="180" stroke="#7c4a1e" stroke-width="9"/>' +
      '<path d="M470,60 L486,120 L476,180 M502,60 L486,120 L496,180" stroke="#2563eb" stroke-width="8" fill="none"/></g>';
    // werkorder
    s += '<rect x="556" y="26" width="216" height="184" rx="8" fill="#8b5a2b" filter="url(#x1sh)"/><rect x="568" y="44" width="192" height="158" fill="#fff"/><rect x="636" y="18" width="76" height="22" rx="5" fill="url(#x1chrome)" stroke="#6b7280"/>' +
      '<text x="580" y="70" font-size="15" font-weight="800">WERKORDER 24-118</text><text x="580" y="96" font-size="15">Lesauto: band LV lek</text><text x="580" y="120" font-size="15">→ reservewiel erop</text>' +
      '<line x1="580" y1="133" x2="748" y2="133" stroke="#d6d8de"/><text x="580" y="156" font-size="15">Aanhaalmoment</text><text x="578" y="182" font-size="15" font-weight="800" fill="#ED1A3B">wielbouten: 120 Nm</text>';
    // gereedschapswagen + geparkeerd materiaal
    s += '<g pointer-events="none"><rect x="812" y="304" width="136" height="222" rx="6" fill="url(#x1red)" stroke="#7f0d1f" stroke-width="2"/><rect x="806" y="294" width="148" height="12" rx="3" fill="#2b2b2b"/>';
    for (var d = 0; d < 4; d++) s += '<rect x="822" y="' + (316 + d * 52) + '" width="116" height="44" rx="4" fill="none" stroke="#7f0d1f" stroke-width="2"/><rect x="858" y="' + (322 + d * 52) + '" width="44" height="7" rx="3" fill="url(#x1chrome)"/>';
    s += '<circle cx="826" cy="534" r="8" fill="#1f1f1f"/><circle cx="934" cy="534" r="8" fill="#1f1f1f"/>' +
      '<g id="x1-p-stand">' + X.standSvg(842, 248, 294) + '</g><g id="x1-p-blocks">' + X.wedge(884, 294, 1, 24) + X.wedge(944, 294, -1, 24) + '</g>' +
      '<g id="x1-p-spare">' + X.wheel(50, 500, 42) + '</g><g id="x1-p-jack">' + X.jackSvg(772, 512, true) + '</g></g>';
    // wielblokken rechtsachter (achterkant, dus achter de auto)
    s += '<g id="x1-wedges" style="display:none" pointer-events="none">' + X.wedge(580, 541, -1) + X.wedge(700, 541, 1) + '</g>';
    s += '<ellipse cx="440" cy="543" rx="345" ry="9" fill="#000" opacity=".25"/>';
    // auto (roteert om contactpunt achterwiel)
    s += '<g id="x1-car">' +
      '<circle cx="250" cy="482" r="66" fill="#121416"/><circle cx="640" cy="482" r="66" fill="#121416"/>' +
      '<path d="' + X.BODY + '" fill="url(#x1body)" stroke="#8f969e" stroke-width="2"/>' +
      '<rect x="90" y="446" width="700" height="10" fill="#ED1A3B" clip-path="url(#x1clip)"/>' +
      '<path d="M338,384 L412,306 Q428,298 466,297 L522,297 L522,384 Z" fill="url(#x1glass)"/><path d="M532,297 L636,297 Q666,299 684,310 L732,380 L532,384 Z" fill="url(#x1glass)"/>' +
      '<rect x="522" y="297" width="10" height="88" fill="#1f2327"/><ellipse cx="384" cy="350" rx="9" ry="24" fill="none" stroke="#0f1215" stroke-width="5"/><path d="M462,384 L470,320 Q476,310 488,312 L494,384Z" fill="#1a2027" opacity=".8"/>' +
      '<path d="M100,440 Q104,428 118,424 L160,414 Q166,420 160,428 L112,446 Z" fill="#eaf4ff" stroke="#6b7a88"/><path d="M772,396 Q779,404 780,428 L766,430 Q762,412 758,398 Z" fill="#d0102b"/>' +
      '<rect x="100" y="474" width="52" height="18" rx="4" fill="#2a2a2a"/><path d="M332,372 Q340,360 356,364 L358,380 Q344,384 332,380 Z" fill="#d9dde2" stroke="#8f969e"/>' +
      '<path d="M330,388 Q322,440 320,494 M527,384 L527,494 M686,310 L692,390 L694,440" stroke="#9aa1a9" stroke-width="2" fill="none"/><rect x="468" y="404" width="30" height="6" rx="3" fill="#b8bec6"/><rect x="628" y="404" width="30" height="6" rx="3" fill="#b8bec6"/>' +
      '<rect x="318" y="494" width="254" height="13" fill="#2a2d31"/><path d="M339,497 L353,497 L346,505 Z" fill="#e5e7eb"/><rect x="340" y="507" width="12" height="4" fill="#5b6168"/><rect x="400" y="507" width="18" height="4" fill="#5b6168"/><path d="M452,507 L556,507 L552,514 L456,514Z" fill="#3f4650"/>' +
      X.wheel(640, 482, 58) +
      '<g id="x1-lv"><circle cx="250" cy="482" r="36" fill="url(#x1disc)" stroke="#4b5563"/><circle cx="250" cy="482" r="15" fill="#6b7280"/><path d="M226,452 A38,38 0 0 1 274,452 L268,462 A28,28 0 0 0 232,462Z" fill="#c8102e"/>' +
      '<g id="x1-flat" class="x1-fade"><path d="M186,488 Q186,424 250,424 Q314,424 314,488 Q316,530 300,541 L200,541 Q184,530 186,488Z" fill="url(#x1tyre)"/><rect x="196" y="533" width="108" height="9" rx="4" fill="#111"/>' + X.rim(250, 488, 36, true) + '</g>' +
      '<g id="x1-spare" class="x1-fade" style="opacity:0;transform:translate(40px,0)">' + X.wheel(250, 482, 58) + '<g id="x1-spb" class="x1-fade" style="opacity:0">' + X.rim(250, 482, 36.5, true) + '</g></g></g>' +
      tapG('interieur', 'Interieur: handrem en versnelling', '<g id="x1-int-lbl">' + pill(430, 366, 'Interieur', { fs: 15 }) + '</g>', [336, 294, 188, 92]) +
      tapG('wiel', 'Wiel linksvoor', '<g id="x1-wiel-lbl">' + pill(232, 366, 'Wiel linksvoor (lek)', { fs: 16, color: '#b3001b' }) + '</g>', [182, 416, 134, 132]) +
      '<g id="x1-cands">' + tapG('krik-bumper', 'Voorspoiler', pill(130, 588, 'Voorspoiler', { fs: 15, cls: 'lbl-krik' }), [98, 498, 62, 58]) +
      tapG('krik-punt', 'Dorpel bij markering', pill(346, 588, 'Dorpel bij markering', { fs: 15, cls: 'lbl-krik' }), [320, 498, 56, 58]) +
      tapG('krik-plaat', 'Bodemplaat', pill(512, 588, 'Bodemplaat', { fs: 15, cls: 'lbl-krik' }), [458, 498, 80, 58]) + '</g>' +
      tapG('steunpunt', 'Steunpunt voor de assteun', pill(410, 588, 'Steunpunt', { fs: 15, cls: 'lbl-steun' }), [382, 498, 56, 58]) +
      '</g>';
    s += '<g id="x1-stand" pointer-events="none"></g><g id="x1-jack" pointer-events="none"></g><g id="x1-pomp"></g>';
    s += '<g id="x1-wlbl" style="display:none">' + pill(640, 572, 'Wielblokken RA', { fs: 15 }) + '</g>';
    // bovenaanzicht
    s += '<g><rect x="16" y="16" width="200" height="240" rx="12" fill="#fff" stroke="#d6d8de" filter="url(#x1sh)"/><text x="116" y="40" text-anchor="middle" font-size="15" font-weight="800">Bovenaanzicht</text>' +
      '<path d="M90,62 Q116,52 142,62 L150,90 L150,226 Q116,240 82,226 L82,90 Z" fill="url(#x1body)" stroke="#8f969e" stroke-width="2"/><path d="M90,112 Q116,102 142,112 L138,132 Q116,126 94,132Z" fill="url(#x1glass)"/>' +
      '<text x="116" y="88" text-anchor="middle" font-size="15" font-weight="700">▲ voor</text>';
    [['LV', 64, 88, 38, 112], ['RV', 150, 88, 194, 112], ['LA', 64, 180, 38, 204], ['RA', 150, 180, 194, 204]].forEach(function (w) {
      s += tapG('blok-' + w[0], 'Wiel ' + w[0], '<rect x="' + w[1] + '" y="' + w[2] + '" width="18" height="40" rx="5" fill="' + (w[0] === 'LV' ? '#c8102e' : '#1f1f1f') + '"/><text x="' + w[3] + '" y="' + (w[4] + 5) + '" text-anchor="middle" font-size="15" font-weight="800" fill="' + (w[0] === 'LV' ? '#c8102e' : '#1B1918') + '">' + w[0] + '</text>',
        [w[0][1] === 'V' && w[0][0] === 'L' || w[0] === 'LA' ? 26 : 142, w[2] - 12, 66, 64]);
    });
    s += '<g id="x1-iblocks" style="display:none" pointer-events="none"><path d="M150,178 h18 l-9,-10z M150,222 h18 l-9,10z" fill="#f5c400" stroke="#a16207"/></g></g>';
    return s + '</g>';
  };
})();

(function () {
  var X = window.__x1, pill = X.pill;
  X.BOLT = function (i) { return X.P(480, 318, 74, -90 + 72 * i); };
  X.viewNaaf = function () {
    var s = '<g id="x1-v-naaf" style="display:none"><rect width="960" height="600" fill="#15181c"/>' +
      '<path d="M0,0 H960 V600 H0 Z M198,318 a282,282 0 1,0 564,0 a282,282 0 1,0 -564,0" fill="url(#x1body)" fill-rule="evenodd"/><circle cx="480" cy="318" r="282" fill="none" stroke="#9aa1a9" stroke-width="6"/>' +
      '<rect y="560" width="960" height="40" fill="#8d97a2"/>' +
      '<circle cx="480" cy="318" r="242" fill="url(#x1tyre)"/><circle cx="480" cy="318" r="236" fill="none" stroke="#0b0b0b" stroke-width="10" stroke-dasharray="14 10"/><circle cx="480" cy="318" r="200" fill="none" stroke="#2b2b2b" stroke-width="3"/>' +
      '<text x="480" y="532" text-anchor="middle" font-size="16" font-weight="700" fill="#7a7a7a">195/65 R15 91H</text>' +
      '<circle cx="480" cy="318" r="170" fill="url(#x1rim)" stroke="#8b939c" stroke-width="3"/><circle cx="480" cy="318" r="160" fill="none" stroke="#cfd4da" stroke-width="2"/>' +
      X.slots(480, 318, 106, 154, -54, 18, '#262b31') +
      '<circle cx="480" cy="318" r="104" fill="url(#x1chrome)" stroke="#8b939c" stroke-width="2"/><circle cx="480" cy="318" r="30" fill="#3f4650"/><circle cx="480" cy="318" r="18" fill="#6b7280"/>';
    for (var i = 0; i < 5; i++) {
      var p = X.BOLT(i), hex = '';
      for (var k = 0; k < 6; k++) { var q = X.P(p[0], p[1], 19, k * 60); hex += (k ? 'L' : 'M') + q; }
      s += X.tapG('bout-' + i, 'Wielbout ' + (i + 1), '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="23" fill="none" stroke="#6b7280" stroke-width="2"/><path d="' + hex + 'Z" fill="url(#x1chrome)" stroke="#4b5563" stroke-width="2"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#9ca3af" stroke="#6b7280"/>', [p[0] - 30, p[1] - 30, 60, 60]);
    }
    s += '<g id="x1-badges" pointer-events="none"></g><g id="x1-wr" pointer-events="none" style="display:none"><g id="x1-wr-in"></g></g>' +
      pill(20, 30, 'Wiel linksvoor – vooraanzicht', { fs: 16, anchor: 'start' }) + '<g id="x1-ntitle"></g><g id="x1-ntool"></g>';
    return s + '</g>';
  };
  X.WRENCH = {
    wielsleutel: '<circle r="24" fill="url(#x1chrome)" stroke="#4b5563" stroke-width="2"/><rect x="18" y="-9" width="230" height="18" rx="7" fill="url(#x1chrome)" stroke="#4b5563"/><rect x="200" y="-60" width="18" height="120" rx="7" fill="url(#x1chrome)" stroke="#4b5563"/>',
    moment: '<circle r="24" fill="#374151" stroke="#111"/><rect x="18" y="-9" width="300" height="18" rx="6" fill="url(#x1chrome)" stroke="#4b5563"/><rect x="170" y="-11" width="60" height="22" fill="#e5e7eb" stroke="#4b5563"/><rect x="250" y="-13" width="80" height="26" rx="9" fill="#ED1A3B"/>'
  };
  X.ICON = {
    hand: '<path d="M14 44 L12 24 Q12 20 15 20 Q18 20 18 24 L18 12 Q18 9 21 9 Q24 9 24 12 L24 8 Q24 5 27 5 Q30 5 30 8 L30 11 Q30 8 33 8 Q36 8 36 11 L36 30 Q36 40 30 44 Z" fill="#9ca3af" stroke="#374151" stroke-width="2"/><path d="M14 36 h22" stroke="#c81e1e" stroke-width="5"/>',
    wielsleutel: '<g transform="rotate(45 24 24)"><rect x="21" y="3" width="6" height="42" rx="2" fill="#9ca3af" stroke="#4b5563"/><rect x="3" y="21" width="42" height="6" rx="2" fill="#9ca3af" stroke="#4b5563"/></g>',
    slagmoer: '<path d="M10 14 h24 q6 0 6 6 v4 q0 4 -4 4 h-9 l-3 14 h-8 l2 -14 h-8 q-4 0 -4 -4 v-6 q0 -4 4 -4z" fill="#1f2937"/><rect x="2" y="17" width="8" height="8" fill="#9ca3af"/><rect x="18" y="18" width="14" height="5" fill="#2563eb"/>',
    blokken: '<path d="M4 40 H44 V14 Z" fill="#facc15" stroke="#a16207" stroke-width="2"/><path d="M30 40 V26 M38 40 V20" stroke="#a16207" stroke-width="2"/>',
    krik: '<path d="M4 36 h30 l8 -4 v8 h-38z" fill="#dc2626"/><line x1="24" y1="34" x2="10" y2="18" stroke="#dc2626" stroke-width="5"/><rect x="3" y="13" width="14" height="4" fill="#222"/><line x1="40" y1="34" x2="46" y2="10" stroke="#7f1d1d" stroke-width="3"/><circle cx="8" cy="42" r="3"/><circle cx="36" cy="42" r="3"/>',
    assteun: '<path d="M10 44 L21 28 H27 L38 44" stroke="#374151" stroke-width="4" fill="none"/><rect x="20" y="12" width="8" height="18" fill="#c81e1e"/><path d="M14 8 h20 l-3 6 h-14z" fill="#374151"/>',
    reservewiel: '<circle cx="24" cy="24" r="21" fill="#1f1f1f"/><circle cx="24" cy="24" r="12" fill="#d1d5db" stroke="#6b7280"/><circle cx="24" cy="24" r="3" fill="#4b5563"/>',
    moment: '<rect x="6" y="21" width="38" height="6" rx="2" fill="#9ca3af" stroke="#4b5563"/><rect x="30" y="19" width="15" height="10" rx="3" fill="#ED1A3B"/><circle cx="7" cy="24" r="6" fill="#374151"/>'
  };
  X.TOOLS = [['hand', 'Hand'], ['wielsleutel', 'Wielsleutel'], ['slagmoer', 'Slagmoersleutel'], ['blokken', 'Wielblokken'], ['krik', 'Garagekrik'], ['assteun', 'Assteun'], ['reservewiel', 'Reservewiel'], ['moment', 'Momentsleutel']];
  X.nmX = function (v) { return X.f1(260 + (v - 20) / 240 * 360); };
  X.momentSvg = function () {
    var s = '<svg viewBox="0 0 900 150" class="w-full h-auto block" role="img" aria-label="Momentsleutel met schaalverdeling" style="font-family:Inter,Segoe UI,system-ui,Arial,sans-serif">' +
      '<circle cx="70" cy="90" r="42" fill="#374151" stroke="#111" stroke-width="2"/><rect x="58" y="78" width="24" height="24" fill="#9ca3af"/><rect x="108" y="76" width="540" height="28" rx="10" fill="url(#x1chrome)" stroke="#4b5563"/>' +
      '<rect x="250" y="74" width="380" height="32" fill="#f9fafb" stroke="#4b5563"/><rect x="640" y="70" width="240" height="40" rx="16" fill="#ED1A3B"/>';
    for (var k = 0; k < 12; k++) s += '<line x1="' + (660 + k * 18) + '" y1="74" x2="' + (660 + k * 18) + '" y2="106" stroke="#a8001a" stroke-width="3"/>';
    for (var v = 20; v <= 260; v += 10) s += '<line x1="' + X.nmX(v) + '" y1="74" x2="' + X.nmX(v) + '" y2="' + (v % 40 === 0 || v === 250 ? 94 : 84) + '" stroke="#1B1918" stroke-width="2"/>';
    [40, 80, 120, 160, 200, 250].forEach(function (v) { s += '<text x="' + X.nmX(v) + '" y="60" text-anchor="middle" font-size="17" font-weight="700">' + v + '</text>'; });
    return s + '<text x="222" y="60" text-anchor="middle" font-size="17" font-weight="800" fill="#ED1A3B">Nm</text><g id="x1-mk" style="transition:transform .5s ease;transform:translateX(' + X.nmX(20) + 'px)"><line x1="0" y1="70" x2="0" y2="110" stroke="#ED1A3B" stroke-width="4"/><path d="M-10,128 L10,128 L0,112Z" fill="#ED1A3B"/></g></svg>';
  };
})();

window.EXERCISES.push({
  order: 1,
  slug: 'wielwissel',
  title: 'Veilig een wiel wisselen',
  level: 'Basis',
  exam: false,
  kd: 'B1-K1 Onderhoud · Wielen en ophanging / banden: voertuig borgen en wiel verwisselen',
  short: 'Trek de juiste PBM aan, borg de lesauto, krik hem veilig op en wissel het lekke wiel. Draai de bouten kruislings aan op het juiste moment.',
  intro: 'De lesauto heeft een <strong>lekke band linksvoor</strong>. Trek eerst je <span class="term">PBM</span> aan. Borg daarna de auto, krik hem op bij het <span class="term">krikpunt</span>, zet er een <span class="term">assteun</span> onder en monteer het reservewiel. Draai de bouten <strong>kruislings</strong> aan en trek ze na met de <span class="term">momentsleutel</span>.<br><br>Kies gereedschap op de <strong>gereedschapswagen</strong> (onder de tekening) en tik daarna op de juiste plek.',
  firstHint: 'Stap 1: tik in het PBM-rek aan wat jij aantrekt voor deze klus. Tik daarna op <strong>Klaar</strong>.',
  terms: [
    ['PBM', 'Persoonlijke beschermingsmiddelen, zoals veiligheidsschoenen S3, werkhandschoenen en een veiligheidsbril.'],
    ['Wielblok', 'Gele wig tegen een wiel dat op de grond blijft, zodat de auto niet kan wegrollen.'],
    ['Krikpunt', 'Versterkt punt onder de dorpel waar de krik onder mag. Herkenbaar aan een inkeping of driehoekje.'],
    ['Assteun', 'Stevige bok die de auto draagt als het wiel eraf is. Een krik is alleen om te heffen.'],
    ['Naaf', 'Het draaiende deel waar het wiel met de wielbouten op vastzit.'],
    ['Kruislings aandraaien', 'Bouten in een ster aandraaien (bij 5 bouten: 1-3-5-2-4), zodat het wiel recht en gelijkmatig tegen de naaf komt.'],
    ['Aanhaalmoment', 'Hoe vast een bout moet zitten, in newtonmeter (Nm). Staat op de werkorder (fabrieksvoorschrift).'],
    ['Momentsleutel', 'Sleutel die klikt zodra het ingestelde aanhaalmoment bereikt is.']
  ],
  steps: [
    { id: 'pbm', label: 'PBM aantrekken' },
    { id: 'borgen', label: 'Auto borgen: handrem, versnelling, wielblokken' },
    { id: 'los', label: 'Wielbouten ½ slag los (wiel op de grond)' },
    { id: 'krik', label: 'Krik onder krikpunt en opkrikken' },
    { id: 'assteun', label: 'Assteun plaatsen' },
    { id: 'wissel', label: 'Wiel wisselen, bouten met de hand indraaien' },
    { id: 'kruis', label: 'Kruislings licht aandraaien' },
    { id: 'zakken', label: 'Auto laten zakken' },
    { id: 'moment', label: 'Natrekken met momentsleutel (120 Nm)' },
    { id: 'advies', label: 'Klantadvies geven' }
  ],
  mount: function (stage, WP) {
    var X = window.__x1, pill = X.pill;
    var S = { tool: null, cur: 0, pbm: {}, pbmBad: {}, angle: 0, jack: false, stand: false, busy: false, seq: [], mode: 'licht', nm: false, view: 'pbm' };
    var timers = [], rafs = [];
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function tween(dur, step, done) {
      var t0 = null;
      function f(ts) { if (t0 === null) t0 = ts; var p = Math.min(1, (ts - t0) / dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; step(e); if (p < 1) rafs.push(requestAnimationFrame(f)); else if (done) done(); }
      rafs.push(requestAnimationFrame(f));
    }
    var toolTiles = X.TOOLS.map(function (t) { return '<button class="tile" data-act="tool-' + t[0] + '" aria-pressed="false"><svg viewBox="0 0 48 48" aria-hidden="true">' + X.ICON[t[0]] + '</svg><span class="text-sm">' + t[1] + '</span></button>'; }).join('');
    stage.innerHTML = '<div class="x1"><style>' +
      '.x1 .tap:focus:not(:focus-visible){outline:none}.x1 svg.t-assteun.st .lbl-steun{display:none}.x1 .x1-bad{filter:drop-shadow(0 0 6px rgba(237,26,59,.95))}.x1 .lbl-krik,.x1 .lbl-steun{display:none}.x1 svg.t-krik .lbl-krik,.x1 svg.t-assteun .lbl-steun{display:inline}' +
      '.x1 .x1-turn{animation:x1turn .5s ease}@keyframes x1turn{0%{transform:rotate(-18deg)}60%{transform:rotate(8deg)}100%{transform:rotate(0)}}.x1 .x1-fade{transition:opacity .55s ease,transform .6s ease}' +
      '.x1 .tile svg{width:40px;height:40px}.x1 .tray{background:linear-gradient(#f8f9fb,#eef0f3);border-top:6px solid #ED1A3B}</style>' +
      '<svg id="x1-svg" viewBox="0 0 960 600" class="w-full h-auto block" role="img" aria-label="Werkplaats met lesauto" style="font-family:Inter,Segoe UI,system-ui,Arial,sans-serif">' + X.DEFS + X.viewPbm() + X.viewMain() + X.viewNaaf() + '</svg>' +
      '<div id="x1-pnl-pbm" class="mt-3 flex flex-wrap items-center gap-3"><button class="btn btn-primary" data-act="pbm-klaar">Klaar – aan het werk</button><span id="x1-pbm-sel" class="text-sm text-gray-600">Nog niets gekozen.</span></div>' +
      '<div id="x1-pnl-tools" class="tray mt-3 rounded-xl p-3" hidden><div class="flex items-center justify-between mb-2 gap-2"><div class="text-xs font-bold uppercase tracking-wide text-gray-500">Gereedschapswagen – kies gereedschap</div><div id="x1-toolname" class="text-sm font-bold">Niets gekozen</div></div><div class="grid grid-cols-4 gap-2">' + toolTiles + '</div></div>' +
      '<div id="x1-pnl-moment" class="mt-3 rounded-xl border-2 border-gray-200 p-3 bg-white" hidden><div class="font-extrabold">Momentsleutel instellen</div><p class="text-sm text-gray-600 mb-1">Draai de greep naar de juiste waarde. Welk aanhaalmoment staat op de werkorder?</p>' + X.momentSvg() +
      '<div class="grid grid-cols-4 gap-2 mt-2">' + [40, 80, 120, 250].map(function (v) { return '<button class="tile" data-act="nm-' + v + '">' + v + ' Nm</button>'; }).join('') + '</div></div>' +
      '<div id="x1-pnl-adv" class="mt-3 rounded-xl border-2 border-gray-200 p-3 bg-white" hidden><div class="font-extrabold mb-2">Welk advies geef je de klant bij het afleveren?</div><div class="grid gap-2 sm:grid-cols-2">' +
      WP.shuffle([['k50', 'Laat de wielbouten na 50–100 km natrekken.'], ['k15000', 'Laat de wielbouten bij de volgende beurt (na 15.000 km) natrekken.'], ['nooit', 'Natrekken is niet nodig: ze zijn met een momentsleutel vastgezet.'], ['extra', 'Draai de bouten thuis zelf nog wat extra vast met een verlengstuk.']])
        .map(function (a) { return '<button class="tile !items-start text-left" data-act="adv-' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div></div></div>';
    var $ = function (id) { return stage.querySelector('#' + id); };
    var svg = $('x1-svg');
    var NEXT = ['Volgende: borg de auto. Tik op het <strong>interieur</strong> om de handrem aan te trekken en een versnelling in te schakelen.',
      'Volgende: kies de <strong>wielblokken</strong> en tik in het <strong>bovenaanzicht</strong> op het wiel waar ze moeten komen.',
      'Volgende: draai de wielbouten van het lekke wiel een halve slag los. Kies het juiste gereedschap en tik op het wiel.',
      'Volgende: kies de <strong>garagekrik</strong> en tik op de plek onder de auto waar de krik hoort.',
      'Volgende: tik op de <strong>krikhendel</strong> om op te krikken tot het wiel vrij hangt.',
      'Volgende: kies de <strong>assteun</strong> en zet hem onder het steunpunt.',
      'Volgende: draai de wielbouten eruit en neem het lekke wiel af.',
      'Volgende: kies het <strong>reservewiel</strong> en tik op de naaf.',
      'Volgende: draai de bouten eerst <strong>met de hand</strong> in. Kies <strong>Hand</strong> en tik op het wiel.',
      'Volgende: kies de <strong>wielsleutel</strong> en draai de bouten licht aan. Werk <strong>kruislings</strong>: tik de 5 bouten in de goede volgorde aan.',
      'Volgende: laat de auto zakken. Tik op de <strong>krikhendel</strong>.',
      'Volgende: kies de <strong>momentsleutel</strong> en tik op het wiel om hem in te stellen.',
      'Volgende: geef de klant het juiste advies (onder de tekening).'];
    function toolName() { for (var i = 0; i < X.TOOLS.length; i++) if (X.TOOLS[i][0] === S.tool) return X.TOOLS[i][1]; return ''; }
    function bad(node) { if (!node || !node.classList) return; node.classList.add('x1-bad'); later(function () { node.classList.remove('x1-bad'); }, 1300); }
    function err(t, h, node) { bad(node); WP.error(t, h, node); }
    function ok(t, h, next) { WP.ok(t, h + (next ? '<br><span class="font-semibold">' + NEXT[S.cur] + '</span>' : '')); }
    function warnTool() {
      if (!S.tool) return WP.warn('Kies eerst gereedschap', 'Tik op de gereedschapswagen onder de tekening. ' + NEXT[S.cur]);
      WP.warn('Ander gereedschap nodig', 'Met de ' + toolName().toLowerCase() + ' kun je hier nu niets. ' + NEXT[S.cur]);
    }
    function rot(x, y) { var a = S.angle * Math.PI / 180, dx = x - 640, dy = y - 540; return [640 + Math.cos(a) * dx - Math.sin(a) * dy, 540 + Math.sin(a) * dx + Math.cos(a) * dy]; }
    function render() {
      $('x1-car').setAttribute('transform', 'rotate(' + X.f1(S.angle) + ' 640 540)');
      var p = rot(346, 507);
      $('x1-jack').innerHTML = S.jack ? X.jackSvg(X.f1(p[0]), X.f1(p[1]), false) : '';
      $('x1-pomp').innerHTML = S.jack ? X.tapG('krik-pomp', 'Krikhendel', '<g style="display:' + (S.cur === 4 || S.cur === 10 ? 'inline' : 'none') + '">' + pill(565, 432, S.cur === 10 ? 'Krik laten zakken' : 'Krikhendel: pompen', { fs: 15, bg: '#fff1f3' }) + '</g>', [X.f1(p[0] + 100), 440, 160, 100]) : '';
      var q = rot(409, 511);
      $('x1-stand').innerHTML = S.stand ? X.standSvg(409, X.f1(q[1]), 540) : '';
      cues();
    }
    function cues() {
      svg.setAttribute('class', 'w-full h-auto block' + (S.tool ? ' t-' + S.tool : '') + (S.stand ? ' st' : ''));
      // labels in de auto draaien mee met de carrosserie: verbergen zolang de auto gekanteld op de krik staat
      $('x1-int-lbl').style.display = Math.abs(S.angle) > 0.3 ? 'none' : '';
      var map = { blokken: ['blok-'], krik: ['krik-bumper', 'krik-punt', 'krik-plaat'], assteun: ['steunpunt'], wielsleutel: ['wiel', 'bout-'], slagmoer: ['wiel', 'bout-'], hand: ['wiel'], reservewiel: ['wiel'], moment: ['wiel', 'bout-'] };
      WP.$all('[data-act]', svg).forEach(function (n) {
        var a = n.getAttribute('data-act'), on = false;
        (map[S.tool] || []).forEach(function (m) { if (a.indexOf(m) === 0) on = true; });
        if (a === 'interieur' && S.cur === 0) on = true;
        if (a === 'krik-pomp' && (S.cur === 4 || S.cur === 10)) on = true;
        n.classList.toggle('pulse', on);
      });
      $('x1-cands').style.display = S.jack || S.cur > 3 ? 'none' : '';
    }
    function setView(v) {
      S.view = v;
      ['pbm', 'main', 'naaf'].forEach(function (k) { $('x1-v-' + k).style.display = k === v ? '' : 'none'; });
      $('x1-pnl-pbm').style.display = v === 'pbm' ? '' : 'none';
      $('x1-pnl-tools').hidden = v === 'pbm' || S.cur >= 12;
    }
    function selectTool(t) {
      S.tool = t; WP.sound.click();
      WP.$all('[data-act^="tool-"]', stage).forEach(function (b) { var on = b.getAttribute('data-act') === 'tool-' + t; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
      $('x1-toolname').textContent = 'In je hand: ' + toolName();
      if (S.view === 'naaf') ntool();
      cues();
    }
    function done(step) { S.cur++; if (step) WP.completeStep(step); render(); }
    /* ---------- Fase A: PBM ---------- */
    var PBM_OK = { schoen: 'Veiligheidsschoenen S3: stalen neus tegen vallende onderdelen (een wiel weegt al snel 15–20 kg), antislipzool en waterdicht.', handschoen: 'Werkhandschoenen beschermen je handen tegen scherpe randen, vuil en remstof.', bril: 'Goede keus. Een veiligheidsbril beschermt je ogen tegen vuil en roest van onder de auto. Verplicht als je met perslucht werkt.' };
    var PBM_BAD = { sneaker: ['Geen sneakers', 'Sneakers hebben geen stalen neus. Valt er een wiel of de krik op je voet, dan raak je zwaar gewond. In de werkplaats draag je altijd veiligheidsschoenen S3.'], slipper: ['Slippers zijn gevaarlijk', 'Je voeten zijn onbeschermd en je glijdt makkelijk uit op olie of water. Draag veiligheidsschoenen S3.'], sieraad: ['Ring en horloge af!', 'Een ring of horloge kan blijven haken achter een wiel, de krik of een draaiend onderdeel. Je kunt dan je vinger verliezen. Doe sieraden af voordat je gaat werken.'] };
    function pbmTap(k, node) {
      if (k === 'klaar') {
        var miss = [];
        if (!S.pbm.schoen) miss.push('veiligheidsschoenen S3 (stalen neus tegen een vallend wiel of krik)');
        if (!S.pbm.handschoen) miss.push('werkhandschoenen (scherpe randen, vuil en remstof)');
        if (miss.length) return err('Nog niet compleet', 'Voor deze klus zijn verplicht: ' + miss.join(' en ') + '.', node);
        WP.completeStep('pbm'); setView('main'); render();
        return ok('PBM in orde', S.pbm.bril ? 'Met de veiligheidsbril erbij ben je extra goed beschermd.' : 'Tip: met een veiligheidsbril bescherm je ook je ogen.', true);
      }
      if (PBM_BAD[k]) { if (S.pbmBad[k]) return WP.info('Al beoordeeld', 'Dit trek je niet aan. Kies iets anders.'); S.pbmBad[k] = 1; return err(PBM_BAD[k][0], PBM_BAD[k][1], node); }
      S.pbm[k] = !S.pbm[k];
      $('x1-pc-' + k).style.display = S.pbm[k] ? '' : 'none';
      $('x1-pf-' + k).setAttribute('stroke', S.pbm[k] ? '#12805C' : '#d6d8de');
      $('x1-pf-' + k).setAttribute('stroke-width', S.pbm[k] ? 4 : 2);
      var names = { schoen: 'veiligheidsschoenen S3', handschoen: 'werkhandschoenen', bril: 'veiligheidsbril' }, sel = [];
      for (var n in names) if (S.pbm[n]) sel.push(names[n]);
      $('x1-pbm-sel').textContent = sel.length ? 'Gekozen: ' + sel.join(', ') + '.' : 'Nog niets gekozen.';
      if (S.pbm[k]) WP.ok('Aangetrokken', PBM_OK[k] + ' Klaar? Tik op <strong>Klaar</strong>.'); else WP.info('Teruggelegd', 'Je hebt dit weer teruggelegd.');
    }
    /* ---------- Fase B: werkplaats ---------- */
    var NOT_SECURED = 'Borg de auto eerst: handrem aan, versnelling erin en wielblokken plaatsen. Anders kan de auto wegrollen of van de krik rollen.';
    var OVERSPAN = 'Een slagmoersleutel op volle kracht draait de bouten veel te vast (overspannen). De bout rekt uit of breekt, de remschijf kan krom trekken en langs de weg krijg je de bouten niet meer los.';
    function interieur() {
      if (S.cur > 0) return WP.info('Al gedaan', 'De handrem staat al aan en de versnelling zit erin.');
      $('x1-int-lbl').innerHTML = pill(430, 366, '✓ Handrem aan', { fs: 15, bg: '#ecfdf5', color: '#065f46' });
      done(); ok('Auto staat op de handrem', 'Handrem aan en de 1e versnelling erin (bij een automaat: P). Zo kan de auto niet wegrollen.', true);
    }
    function blok(w, node) {
      if (S.tool !== 'blokken') return warnTool();
      if (S.cur === 0) return err('Eerst de handrem', 'Zet eerst de handrem aan en schakel een versnelling in. Pas als de auto zelf stilstaat, buk je bij de wielen om blokken te plaatsen.', node);
      if (S.cur > 1) return WP.info('Al gedaan', 'De wielblokken staan al bij rechtsachter.');
      if (w === 'LV') return err('Niet bij het lekke wiel', 'Linksvoor gaat straks omhoog. Een wielblok bij een wiel dat van de grond komt, borgt niets. Zet de blokken bij het wiel dat diagonaal tegenover ligt.', node);
      if (w === 'RV') return err('Niet op dezelfde as', 'Rechtsvoor staat op dezelfde as als het lekke wiel. Bij het opkrikken kantelt de auto over de diagonaal. Zet de blokken bij het wiel diagonaal tegenover linksvoor.', node);
      if (w === 'LA') return err('Kies het diagonale wiel', 'Linksachter staat aan dezelfde kant als de krik. Het meeste gewicht komt op het wiel diagonaal tegenover het lekke wiel. Daar horen de wielblokken (voor én achter het wiel).', node);
      ['x1-wedges', 'x1-iblocks', 'x1-wlbl'].forEach(function (id) { $(id).style.display = ''; });
      $('x1-p-blocks').style.display = 'none';
      done('borgen'); ok('Wielblokken bij rechtsachter', 'Eén blok vóór en één achter het wiel. Dit wiel blijft op de grond en draagt bij het opkrikken veel gewicht. Zo kan de auto niet van de krik rollen.', true);
    }
    function krikCand(c, node) {
      if (S.tool !== 'krik') return warnTool();
      if (S.cur < 2) return err('Eerst borgen', NOT_SECURED, node);
      if (S.cur === 2) return err('Eerst de wielbouten losdraaien', 'Draai de bouten een halve slag los terwijl het wiel nog op de grond staat. Hangt het wiel vrij, dan draait het mee als je aan de sleutel trekt en krijg je de bouten niet los.', node);
      if (c === 'bumper') return err('Niet onder de voorspoiler', 'De voorspoiler is van kunststof. Die breekt onder het gewicht van de auto en de auto kan van de krik vallen. Gebruik het versterkte krikpunt onder de dorpel.', node);
      if (c === 'plaat') return err('Niet onder de bodemplaat', 'De bodemplaat is dun plaatwerk of kunststof. Die vervormt en de krik kan wegglijden. Zet de krik onder het versterkte krikpunt: herkenbaar aan de inkeping of het driehoekje op de dorpel.', node);
      S.jack = true; $('x1-p-jack').style.display = 'none';
      done(); ok('Krik onder het krikpunt', 'Het krikpunt is een versterkt stuk van de dorpel, gemarkeerd met een driehoekje. Zet het zadel van de krik er recht onder.', true);
    }
    function lift(to, cb) { S.busy = true; var from = S.angle; tween(850, function (e) { S.angle = from + (to - from) * e; render(); }, function () { S.busy = false; cb(); }); }
    function pomp(node) {
      if (S.cur === 4) return lift(5, function () { done('krik'); ok('Opgekrikt', 'Krik alleen zo hoog dat het wiel net vrij is van de vloer. Hoe hoger, hoe instabieler.', true); });
      if (S.cur === 10) {
        S.stand = false; $('x1-p-stand').style.display = ''; render();
        return lift(0, function () { S.jack = false; $('x1-p-jack').style.display = ''; done('zakken'); ok('Auto staat weer op de grond', 'Krik iets op, assteun weg en de auto rustig laten zakken. Nu staat het wiel op de grond en draait het niet mee bij het natrekken.', true); });
      }
      WP.warn('Nog niet laten zakken', S.cur === 5 ? 'De krik staat hoog genoeg. Zet nu eerst de assteun eronder.' : 'Eerst moet het nieuwe wiel erop en licht aangedraaid zijn. ' + NEXT[S.cur]);
    }
    function steun(node) {
      if (S.tool !== 'assteun') return warnTool();
      if (S.cur < 5) return WP.warn('Krik de auto eerst op', 'Een assteun zet je pas als het wiel vrij is. ' + NEXT[S.cur]);
      if (S.cur > 5) return WP.info('Al gedaan', 'De assteun staat er al onder.');
      S.stand = true; $('x1-p-stand').style.display = 'none';
      done('assteun'); ok('Assteun staat onder het steunpunt', 'Nu draagt de assteun de auto. Zakt de krik weg, dan valt de auto niet op je. <strong>Krik = heffen, assteun = dragen.</strong>', true);
    }
    function wiel(node) {
      var t = S.tool, c = S.cur;
      if (c < 2) return (t === 'wielsleutel' || t === 'slagmoer') ? err('Eerst borgen', NOT_SECURED, node) : warnTool();
      if (c === 2) {
        if (t === 'slagmoer') return WP.warn('Gebruik hier de wielsleutel', 'Met de wielsleutel voel je hoe vast de bouten zitten en draai je ze precies een halve slag los. Een slagmoersleutel draait ze meteen helemaal los.');
        if (t !== 'wielsleutel') return warnTool();
        done('los'); return ok('Bouten een halve slag los', 'Het wiel staat nog op de grond, dus het draait niet mee. Niet helemaal losdraaien: het wiel moet vast blijven zitten tijdens het opkrikken.', true);
      }
      if (c < 5) return t === 'wielsleutel' ? WP.info('Al gedaan', 'De bouten zitten al een halve slag los. ' + NEXT[c]) : warnTool();
      if (c === 5) return (t === 'wielsleutel' || t === 'slagmoer' || t === 'hand') ? err('Eerst een assteun!', 'De auto hangt nu alleen op de krik. Een krik is alleen om te heffen: hij kan zakken of wegglijden. Werk nooit aan of onder een auto zonder assteun.', node) : warnTool();
      if (c === 6) {
        if (t !== 'wielsleutel' && t !== 'slagmoer') return warnTool();
        var fl = $('x1-flat'); fl.style.transform = 'translate(-40px,26px)'; fl.style.opacity = 0; S.busy = true;
        later(function () { fl.style.display = 'none'; S.busy = false; }, 650);
        done(); return ok('Lekke wiel eraf', 'Bouten eruit en het wiel afgenomen. Kijk meteen naar de naaf: geen dikke roest of vuil op het pasvlak.', true);
      }
      if (c === 7) {
        if (t !== 'reservewiel') return warnTool();
        var sp = $('x1-spare'); sp.style.opacity = 1; sp.style.transform = 'translate(0,0)'; $('x1-p-spare').style.display = 'none';
        $('x1-wiel-lbl').innerHTML = pill(232, 366, 'Wiel linksvoor', { fs: 16 });
        done(); return ok('Reservewiel op de naaf', 'Controleer het reservewiel op scheuren, profiel en bandenspanning.', true);
      }
      if (c === 8) {
        if (t === 'slagmoer') return err('Niet met de slagmoersleutel', 'Draai bouten altijd eerst met de hand in. Met een slagmoersleutel kan een bout scheef de schroefdraad in gaan, en ' + OVERSPAN.charAt(0).toLowerCase() + OVERSPAN.slice(1), node);
        if (t === 'wielsleutel' || t === 'moment') return err('Eerst met de hand indraaien', 'Met een sleutel voel je niet of de bout recht pakt. Draai elke bout eerst een paar slagen met de hand in, dan kan hij niet scheef de schroefdraad in.', node);
        if (t !== 'hand') return warnTool();
        $('x1-spb').style.opacity = 1; S.busy = true;
        done('wissel'); ok('Bouten met de hand ingedraaid', 'Alle 5 bouten pakken recht. Nu ga je ze licht aandraaien.', true);
        return later(function () { S.busy = false; naaf('licht'); }, 1000);
      }
      if (c === 10) return t === 'moment' ? err('Eerst laten zakken', 'De auto staat nog op de krik en assteun. Het wiel hangt vrij en draait mee als je kracht zet, en de auto kan van de assteun schuiven. Natrekken doe je als het wiel op de grond staat.', node) : WP.warn('Eerst laten zakken', NEXT[c]);
      if (c === 11) {
        if (t === 'slagmoer') return err('Geen slagmoersleutel', OVERSPAN + ' Gebruik de momentsleutel.', node);
        if (t === 'wielsleutel') return WP.warn('Gebruik de momentsleutel', 'Alleen met de momentsleutel weet je zeker dat de bouten op het voorgeschreven aanhaalmoment zitten.');
        if (t !== 'moment') return warnTool();
        if (S.nm) return naaf('moment');
        $('x1-pnl-tools').hidden = true; $('x1-pnl-moment').hidden = false;
        return WP.info('Momentsleutel instellen', 'Kies onder de tekening het aanhaalmoment. Kijk op de werkorder aan de muur.');
      }
      WP.info('Al gedaan', 'Dit wiel is klaar. ' + (NEXT[c] || ''));
    }
    /* ---------- vooraanzicht: kruislings ---------- */
    function ntool() { $('x1-ntool').innerHTML = pill(940, 30, 'In je hand: ' + (toolName() || 'niets'), { fs: 15, anchor: 'end' }); }
    function naaf(mode) {
      S.mode = mode; S.seq = []; $('x1-badges').innerHTML = '';
      $('x1-ntitle').innerHTML = pill(20, 68, mode === 'licht' ? 'Kruislings licht aandraaien' : 'Kruislings natrekken: 120 Nm', { fs: 17, anchor: 'start', bg: '#fff1f3', color: '#b3001b' });
      ntool(); setView('naaf'); cues();
      WP.info(mode === 'licht' ? 'Kruislings licht aandraaien' : 'Natrekken op 120 Nm', (mode === 'licht' ? 'Kies de <strong>wielsleutel</strong>. ' : '') + 'Tik de 5 bouten aan in een <strong>sterpatroon</strong>: begin bij een bout en kies steeds de bout die er schuin tegenover ligt, nooit de buurbout.');
    }
    function bout(i, node) {
      if (S.seq.indexOf(i) >= 0) return WP.info('Deze bout heb je al gehad', 'Kies een andere bout.');
      var need = S.mode === 'licht' ? 'wielsleutel' : 'moment';
      if (S.tool === 'slagmoer') return err('Geen slagmoersleutel', OVERSPAN, node);
      if (S.mode === 'licht' && S.tool === 'moment') return err('Momentsleutel pas op de grond', 'Nu hangt het wiel nog vrij: het draait mee en de auto kan van de assteun schuiven. Draai eerst licht aan met de wielsleutel; op moment natrekken doe je als de auto op de grond staat.', node);
      if (S.tool !== need) return warnTool();
      if (S.seq.length) { var d = (i - S.seq[S.seq.length - 1] + 5) % 5; if (d === 1 || d === 4) return err('Niet naast elkaar!', 'Draai je naastgelegen bouten na elkaar aan, dan trekt het wiel scheef tegen de naaf. Gevolg: slingeren, een kromme remschijf en bouten die los gaan lopen. Kies de bout die er schuin tegenover ligt.', node); }
      S.seq.push(i); WP.sound.click();
      var p = X.BOLT(i), b = X.P(480, 318, 124, -90 + 72 * i), n = S.seq.length;
      $('x1-badges').insertAdjacentHTML('beforeend', '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="16" fill="#12805C" stroke="#fff" stroke-width="2"/><text x="' + b[0] + '" y="' + (b[1] + 6) + '" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">' + n + '</text>');
      var wr = $('x1-wr'), wi = $('x1-wr-in');
      wr.setAttribute('transform', 'translate(' + p[0] + ',' + p[1] + ') rotate(' + (-90 + 72 * i) + ')'); wr.style.display = '';
      wi.innerHTML = X.WRENCH[need]; wi.classList.remove('x1-turn'); void wi.getBoundingClientRect(); wi.classList.add('x1-turn');
      var tok = S.wrTok = (S.wrTok || 0) + 1; later(function () { if (S.wrTok === tok) wr.style.display = 'none'; }, 700);
      if (n < 5) return WP.ok('Bout ' + n + ' ' + (S.mode === 'licht' ? 'licht aangedraaid' : 'klik! 120 Nm'), 'Kies nu de bout die er schuin tegenover ligt.');
      S.busy = true;
      later(function () {
        wr.style.display = 'none'; S.busy = false; setView('main');
        if (S.mode === 'licht') { done('kruis'); ok('Kruislings licht aangedraaid', 'Het wiel zit nu recht en gelijkmatig tegen de naaf. Vast op moment kan pas als het wiel op de grond staat.', true); }
        else { done('moment'); $('x1-pnl-tools').hidden = true; $('x1-pnl-adv').hidden = false; ok('Alle bouten op 120 Nm', 'Kruislings nagetrokken met de momentsleutel. Noteer op de werkorder: wielbouten op 120 Nm aangetrokken.', true); }
      }, 900);
    }
    function nm(v, node) {
      S.tool = 'moment';
      $('x1-mk').style.transform = 'translateX(' + X.nmX(v) + 'px)';
      WP.$all('[data-act^="nm-"]', stage).forEach(function (b) { b.classList.remove('sel', 'bad', 'ok'); });
      if (v !== 120) {
        node.classList.add('bad');
        var why = { 40: ['Veel te laag', '40 Nm is veel te weinig voor een wielbout: het wiel kan tijdens het rijden los gaan lopen.'], 80: ['Te laag', 'Met 80 Nm kunnen deze wielbouten loslopen.'], 250: ['Veel te hoog', 'Met 250 Nm zijn de bouten overspannen: ze rekken uit of breken, en de remschijf kan krom trekken.'] }[v];
        return err(why[0], why[1] + ' Kijk op de werkorder: daar staat het voorgeschreven aanhaalmoment.', node);
      }
      node.classList.add('ok'); S.nm = true;
      WP.ok('Ingesteld op 120 Nm', 'Precies volgens de werkorder.');
      later(function () { $('x1-pnl-moment').hidden = true; $('x1-pnl-tools').hidden = false; naaf('moment'); }, 900);
    }
    function adv(k, node) {
      if (S.cur > 12) return;
      if (k !== 'k50') {
        node.classList.add('bad');
        return err('Niet het goede advies', { k15000: 'Dat is te laat. Een nieuw gemonteerd wiel kan zich in de eerste kilometers nog zetten op de naaf, waardoor de bouten iets loskomen.', nooit: 'Ook met een momentsleutel kan het wiel zich in de eerste kilometers nog zetten.', extra: 'Extra vastdraaien met een verlengstuk geeft overspannen bouten.' }[k] + ' Juist advies: laat de wielbouten na 50–100 km natrekken.', node);
      }
      node.classList.add('ok'); S.cur = 13; WP.completeStep('advies');
      WP.ok('Goed advies', 'Na 50–100 km kan het wiel zich hebben gezet. Natrekken met de momentsleutel voorkomt een loslopend wiel.');
      later(function () {
        WP.finish({ summary: '<ul class="list-disc pl-5 space-y-1"><li><strong>PBM:</strong> veiligheidsschoenen S3 en werkhandschoenen; geen ring of horloge.</li><li><strong>Borgen:</strong> handrem, versnelling (of P) en wielblokken bij het wiel diagonaal tegenover.</li><li>Wielbouten een halve slag los <strong>vóór</strong> het opkrikken.</li><li>Krik alleen onder het versterkte krikpunt. <strong>Krik = heffen, assteun = dragen.</strong></li><li>Bouten met de hand indraaien, daarna kruislings (1-3-5-2-4) licht aandraaien.</li><li>Op de grond natrekken met de momentsleutel op <strong>120 Nm</strong> (werkorder), geen slagmoersleutel.</li><li>Klantadvies: na <strong>50–100 km</strong> wielbouten laten natrekken.</li></ul>' });
      }, 900);
    }
    function act(a, node) {
      if (S.busy) return;
      if (a.indexOf('tool-') === 0) return selectTool(a.slice(5));
      if (a.indexOf('pbm-') === 0) return pbmTap(a.slice(4), node);
      if (a.indexOf('bout-') === 0) return bout(+a.slice(5), node);
      if (a.indexOf('nm-') === 0) return nm(+a.slice(3), node);
      if (a.indexOf('adv-') === 0) return adv(a.slice(4), node);
      if (a.indexOf('blok-') === 0) return blok(a.slice(5), node);
      if (a === 'krik-pomp') return pomp(node);
      if (a.indexOf('krik-') === 0) return krikCand(a.slice(5), node);
      if (a === 'interieur') return interieur();
      if (a === 'steunpunt') return steun(node);
      if (a === 'wiel') return wiel(node);
    }
    stage.addEventListener('click', function (e) { var n = e.target.closest && e.target.closest('[data-act]'); if (n && stage.contains(n)) act(n.getAttribute('data-act'), n); });
    stage.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var n = e.target.closest && e.target.closest('[data-act]');
      if (n && n.tagName !== 'BUTTON') { e.preventDefault(); act(n.getAttribute('data-act'), n); }
    });
    setView('pbm');
    return function cleanup() { timers.forEach(clearTimeout); rafs.forEach(cancelAnimationFrame); timers = []; rafs = []; };
  }
});
