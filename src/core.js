/* ==========================================================================
   WP-Oefenframework  –  MBO College Westpoort (ROC van Amsterdam)
   Gedeelde runtime voor alle micro-oefeningen. Geen externe afhankelijkheden.
   ========================================================================== */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var inFrame = false;
  try { inFrame = window.self !== window.top; } catch (e) { inFrame = true; }
  var EMBED = params.get('embed') === 'true' || params.get('embed') === '1' || inFrame;

  window.EXERCISES = window.EXERCISES || [];

  /* ---------- helpers ---------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === 'class') n.className = attrs[k]; else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]); else n.setAttribute(k, attrs[k]); }
    if (html != null) n.innerHTML = html;
    return n;
  }
  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- geluid (Web Audio, subtiel) ---------- */
  var actx = null, muted = false;
  function tone(freq, dur, type, vol, delay) {
    if (muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var t0 = actx.currentTime + (delay || 0);
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.08, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* geen audio beschikbaar */ }
  }
  var sound = {
    ok: function () { tone(660, 0.12, 'sine', 0.07); tone(880, 0.16, 'sine', 0.06, 0.09); },
    err: function () { tone(180, 0.22, 'square', 0.035); },
    click: function () { tone(1200, 0.04, 'triangle', 0.03); },
    done: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.22, 'sine', 0.06, i * 0.12); }); }
  };

  /* ---------- logo (inline SVG) ---------- */
  var LOGO = '<svg viewBox="0 0 260 64" role="img" aria-label="MBO College Westpoort – ROC van Amsterdam" xmlns="http://www.w3.org/2000/svg" style="height:100%;width:auto">' +
    '<rect x="0" y="4" width="56" height="56" rx="10" fill="#ED1A3B"/>' +
    '<path d="M11 20 L18 44 L24 28 L30 44 L37 20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<rect x="41" y="20" width="5" height="24" rx="2.5" fill="#fff"/>' +
    '<text x="68" y="27" font-family="Segoe UI,Arial,sans-serif" font-size="13" font-weight="600" fill="currentColor" letter-spacing=".5">MBO COLLEGE</text>' +
    '<text x="68" y="47" font-family="Segoe UI,Arial,sans-serif" font-size="21" font-weight="800" fill="currentColor">Westpoort</text>' +
    '<text x="68" y="60" font-family="Segoe UI,Arial,sans-serif" font-size="9" fill="currentColor" opacity=".7" letter-spacing=".4">ROC VAN AMSTERDAM</text>' +
    '</svg>';

  /* ---------- App-state ---------- */
  var App = {
    mode: 'single', // 'single' | 'menu'
    current: null,
    errors: 0,
    steps: [],
    doneSteps: {},
    cleanup: null
  };

  function renderShell() {
    document.body.classList.toggle('embed', EMBED);
    var root = $('#wp-app');
    root.innerHTML =
      '<header class="wp-header bg-white border-b border-gray-200">' +
        '<div class="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">' +
          '<div class="h-11 shrink-0" style="color:#1B1918">' + LOGO + '</div>' +
          '<div class="h-8 w-px bg-gray-200 hidden sm:block"></div>' +
          '<div class="min-w-0 flex-1">' +
            '<div class="text-xs font-semibold uppercase tracking-wider text-gray-500 truncate">Basistechnicus Voertuigen &amp; Mobiele Werktuigen · niv. 2 · B1-K1 Onderhoud</div>' +
            '<div id="wp-title" class="text-lg sm:text-xl font-extrabold leading-tight truncate"></div>' +
          '</div>' +
          '<button id="wp-mute" class="btn btn-ghost !min-h-[44px] !px-3" aria-label="Geluid aan/uit" title="Geluid aan/uit">🔊</button>' +
          '<button id="wp-menu-btn" class="btn btn-ghost !min-h-[44px] hide-embed" hidden>☰ Menu</button>' +
        '</div>' +
      '</header>' +
      '<main id="wp-main" class="max-w-7xl mx-auto px-3 sm:px-4 py-4"></main>' +
      '<footer class="hide-embed text-center text-xs text-gray-500 py-6">MBO College Westpoort · ROC van Amsterdam · Oefenmateriaal Basistechnicus Voertuigen en Mobiele Werktuigen (KD 23441, certificaat C0229) · Waarden zijn indicatief: volg altijd fabrieksvoorschrift.</footer>' +
      '<div id="wp-overlay" class="wp-overlay" hidden></div>';
    $('#wp-mute').addEventListener('click', function () { muted = !muted; this.textContent = muted ? '🔇' : '🔊'; });
    $('#wp-menu-btn').addEventListener('click', showMenu);
  }

  /* ---------- Menu (alleen totaalbestand) ---------- */
  function showMenu() {
    if (App.cleanup) { try { App.cleanup(); } catch (e) {} App.cleanup = null; }
    App.current = null;
    closeOverlay();
    $('#wp-menu-btn').hidden = true;
    $('#wp-title').textContent = 'Oefenwerkplaats – kies een oefening';
    document.title = 'Oefenwerkplaats Onderhoud – MBO College Westpoort';
    var main = $('#wp-main');
    var cards = window.EXERCISES.map(function (ex, i) {
      return '<button class="card text-left p-5 flex flex-col gap-3 hover:ring-2 hover:ring-[#ED1A3B] transition tap" data-open="' + i + '">' +
        '<div class="flex items-center gap-3"><span class="w-11 h-11 rounded-xl bg-wp-dark text-white font-extrabold text-lg flex items-center justify-center">' + (i + 1) + '</span>' +
        '<span class="text-xs font-bold uppercase tracking-wide px-2 py-1 rounded-md ' + (ex.exam ? 'bg-wp-red text-white' : 'bg-gray-100 text-gray-700') + '">' + esc(ex.level) + '</span></div>' +
        '<div class="text-lg font-extrabold leading-snug">' + esc(ex.title) + '</div>' +
        '<div class="text-sm text-gray-600 leading-relaxed">' + esc(ex.short) + '</div>' +
        '<div class="text-xs text-gray-500 mt-auto pt-2 border-t border-gray-100">' + esc(ex.kd) + '</div>' +
      '</button>';
    }).join('');
    main.innerHTML =
      '<section class="card p-5 sm:p-6 mb-5 flex flex-col md:flex-row gap-5 md:items-center">' +
        '<div class="flex-1"><h1 class="text-2xl font-extrabold mb-1">Welkom in de oefenwerkplaats 🔧</h1>' +
        '<p class="text-gray-600">Oefen echte werkplaatstaken uit kerntaak <strong>B1-K1 Onderhoud</strong>. Werk de oefeningen van boven naar beneden af: ze worden steeds moeilijker. De laatste oefening is het <strong>praktijkexamen</strong>: haal je 80% of meer, dan krijg je een certificaat voor Canvas.</p></div>' +
        '<div class="flex gap-2 text-sm"><span class="px-3 py-2 rounded-lg bg-gray-100">✅ directe feedback</span><span class="px-3 py-2 rounded-lg bg-gray-100">📋 checklist</span><span class="px-3 py-2 rounded-lg bg-gray-100">🎓 certificaat</span></div>' +
      '</section>' +
      '<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">' + cards + '</div>';
    $all('[data-open]', main).forEach(function (b) { b.addEventListener('click', function () { startExercise(+b.getAttribute('data-open')); }); });
    window.scrollTo(0, 0);
  }

  /* ---------- Oefening-layout ---------- */
  function startExercise(idx) {
    var ex = window.EXERCISES[idx];
    if (!ex) return;
    if (App.cleanup) { try { App.cleanup(); } catch (e) {} App.cleanup = null; }
    closeOverlay();
    App.current = idx; App.errors = 0; App.doneSteps = {}; App.steps = ex.steps.slice();
    $('#wp-title').textContent = (App.mode === 'menu' ? (ex.order || idx + 1) + '. ' : '') + ex.title;
    document.title = ex.title + ' – Oefenwerkplaats MBO College Westpoort';
    $('#wp-menu-btn').hidden = App.mode !== 'menu';
    var main = $('#wp-main');
    main.innerHTML =
      '<div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">' +
        '<section class="flex flex-col gap-3 min-w-0">' +
          '<div id="wp-feedback" class="fb-info card border-2 p-4 flex gap-3 items-start" role="status" aria-live="polite">' +
            '<div id="wp-fb-icon" class="text-2xl leading-none shrink-0">🧰</div>' +
            '<div class="min-w-0"><div id="wp-fb-title" class="font-extrabold"></div><div id="wp-fb-text" class="text-[15px] leading-relaxed text-gray-700"></div></div>' +
          '</div>' +
          '<div id="wp-stage" class="card p-2 sm:p-3 min-w-0"></div>' +
        '</section>' +
        '<aside class="flex flex-col gap-3">' +
          '<div class="card p-4"><div class="text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">Opdracht</div><div class="text-[15px] leading-relaxed">' + ex.intro + '</div>' +
            '<div class="text-xs text-gray-500 mt-3 pt-2 border-t border-gray-100">' + esc(ex.kd) + '</div></div>' +
          '<div class="card p-4"><div class="flex items-center justify-between mb-2"><div class="text-xs font-bold uppercase tracking-wide text-gray-500">Voortgang</div><div id="wp-prog-num" class="text-sm font-bold"></div></div>' +
            '<div class="h-2 bg-gray-100 rounded-full overflow-hidden mb-3"><div id="wp-prog-bar" class="h-full bg-wp-red transition-all duration-500" style="width:0%"></div></div>' +
            '<div id="wp-checklist"></div></div>' +
          '<div class="card p-4 flex items-center gap-3">' +
            '<div class="flex-1"><div class="text-xs font-bold uppercase tracking-wide text-gray-500">Fouten</div><div id="wp-errors" class="text-3xl font-extrabold">0</div></div>' +
            '<button id="wp-reset" class="btn btn-dark">↺ Opnieuw</button>' +
          '</div>' +
          (ex.terms && ex.terms.length ? '<details class="card p-4"><summary class="font-bold cursor-pointer select-none min-h-[32px]">📖 Vaktaal bij deze oefening</summary><dl class="mt-2 text-sm space-y-2">' +
            ex.terms.map(function (t) { return '<div><dt class="font-bold">' + esc(t[0]) + '</dt><dd class="text-gray-600">' + esc(t[1]) + '</dd></div>'; }).join('') + '</dl></details>' : '') +
        '</aside>' +
      '</div>';
    $('#wp-reset').addEventListener('click', function () { startExercise(idx); });
    renderChecklist();
    feedback('info', 'Aan de slag', ex.firstHint || 'Volg de opdracht. Tik op de onderdelen in de werkplaats.');
    var stage = $('#wp-stage');
    var r = ex.mount(stage, api);
    App.cleanup = typeof r === 'function' ? r : null;
    window.scrollTo(0, 0);
  }

  function renderChecklist() {
    var box = $('#wp-checklist'); if (!box) return;
    var firstOpen = true, n = 0;
    box.innerHTML = App.steps.map(function (s) {
      var d = !!App.doneSteps[s.id]; if (d) n++;
      var cur = !d && firstOpen; if (cur) firstOpen = false;
      return '<div class="chk ' + (d ? 'done' : '') + (cur ? ' current' : '') + '" data-step="' + esc(s.id) + '"><span class="box"></span><span class="lbl">' + esc(s.label) + '</span></div>';
    }).join('');
    var pct = App.steps.length ? Math.round(n / App.steps.length * 100) : 0;
    $('#wp-prog-bar').style.width = pct + '%';
    $('#wp-prog-num').textContent = n + ' / ' + App.steps.length;
  }

  /* ---------- feedback ---------- */
  var ICONS = { info: '🧰', ok: '✅', err: '⛔', warn: '⚠️' };
  function feedback(type, title, text) {
    var box = $('#wp-feedback'); if (!box) return;
    box.className = 'card border-2 p-4 flex gap-3 items-start fb-' + type;
    $('#wp-fb-icon').textContent = ICONS[type] || '🧰';
    $('#wp-fb-title').textContent = title || '';
    $('#wp-fb-text').innerHTML = text || '';
    box.classList.remove('shake', 'flash-ok'); void box.offsetWidth;
    if (type === 'err') box.classList.add('shake');
    if (type === 'ok') box.classList.add('flash-ok');
    // op kleine schermen feedback in beeld brengen
    var r = box.getBoundingClientRect();
    if (r.top < 0 || r.top > window.innerHeight * 0.6) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- Resultaat / certificaat ---------- */
  function overlay(html) { var o = $('#wp-overlay'); o.innerHTML = html; o.hidden = false; return o; }
  function closeOverlay() { var o = $('#wp-overlay'); if (o) { o.hidden = true; o.innerHTML = ''; } }

  function finish(opts) {
    opts = opts || {};
    var ex = window.EXERCISES[App.current];
    var errs = App.errors;
    var pct = typeof opts.pct === 'number' ? Math.round(opts.pct) : Math.max(0, 100 - errs * 10);
    var stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
    sound.done();
    var passed = pct >= 80;
    var showCert = !!ex.exam && passed;
    var o = overlay(
      '<div class="card max-w-lg w-full p-6 text-center" role="dialog" aria-modal="true" aria-labelledby="wp-res-title">' +
        '<div class="text-5xl mb-2">' + (ex.exam ? (passed ? '🎓' : '📚') : '🏁') + '</div>' +
        '<h2 id="wp-res-title" class="text-2xl font-extrabold mb-1">' + esc(opts.title || (ex.exam ? (passed ? 'Geslaagd!' : 'Nog niet geslaagd') : 'Oefening afgerond!')) + '</h2>' +
        '<div class="text-3xl tracking-widest my-2" aria-label="' + stars + ' van 3 sterren">' + '★★★'.slice(0, stars) + '<span class="text-gray-300">' + '★★★'.slice(0, 3 - stars) + '</span></div>' +
        '<div class="grid grid-cols-2 gap-3 my-4"><div class="rounded-xl bg-gray-50 p-3"><div class="text-xs uppercase font-bold text-gray-500">Score</div><div id="wp-res-score" class="text-3xl font-extrabold">' + pct + '%</div></div>' +
        '<div class="rounded-xl bg-gray-50 p-3"><div class="text-xs uppercase font-bold text-gray-500">Fouten</div><div class="text-3xl font-extrabold">' + errs + '</div></div></div>' +
        (opts.summary ? '<div class="text-left text-sm text-gray-700 bg-gray-50 rounded-xl p-3 mb-4 leading-relaxed">' + opts.summary + '</div>' : '') +
        (ex.exam && !passed ? '<p class="text-sm text-gray-700 mb-4">Voor het certificaat heb je minimaal <strong>80%</strong> nodig. Lees de feedback nog eens goed door en probeer het opnieuw.</p>' : '') +
        '<div class="flex flex-wrap gap-2 justify-center">' +
          (showCert ? '<button id="wp-res-cert" class="btn btn-primary">🎓 Naar certificaat</button>' : '') +
          '<button id="wp-res-again" class="btn btn-dark">↺ Opnieuw</button>' +
          '<button id="wp-res-review" class="btn btn-ghost">Bekijk werkplaats</button>' +
          (App.mode === 'menu' ? '<button id="wp-res-menu" class="btn btn-ghost hide-embed">☰ Menu</button>' : '') +
        '</div></div>');
    $('#wp-res-again', o).addEventListener('click', function () { startExercise(App.current); });
    $('#wp-res-review', o).addEventListener('click', closeOverlay);
    var m = $('#wp-res-menu', o); if (m) m.addEventListener('click', showMenu);
    var c = $('#wp-res-cert', o); if (c) c.addEventListener('click', function () { certificate(pct, opts); });
  }

  function certificate(pct, opts) {
    var ex = window.EXERCISES[App.current];
    var d = new Date();
    var datum = d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
    var code = 'WP-BTVMW-' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
    var o = overlay(
      '<div class="w-full max-w-[900px] flex flex-col gap-3">' +
        '<div class="card p-4 no-print flex flex-col sm:flex-row gap-3 sm:items-end">' +
          '<label class="flex-1"><span class="block text-sm font-bold mb-1">Jouw volledige naam</span>' +
          '<input id="wp-cert-name-in" type="text" autocomplete="name" maxlength="60" placeholder="Voornaam Achternaam" class="w-full border-2 border-gray-300 focus:border-[#ED1A3B] outline-none rounded-xl px-4 py-3 text-lg"></label>' +
          '<button id="wp-cert-print-btn" class="btn btn-primary">🖨️ Printen / Opslaan als PDF</button>' +
          '<button id="wp-cert-close" class="btn btn-ghost">Sluiten</button>' +
        '</div>' +
        '<p class="no-print text-sm text-white/90 px-1">Tip: kies bij <em>Printer</em> “Opslaan als PDF” en lever het PDF-bestand in bij de opdracht in Canvas.</p>' +
        '<div id="wp-cert-print" class="cert">' +
          '<div class="flex items-start justify-between gap-4 pl-6"><div class="h-14" style="color:#1B1918">' + LOGO + '</div>' +
            '<div class="text-right text-xs text-gray-500 leading-snug">Kwalificatiedossier 23441<br>Certificaat C0229 · B1-K1 Onderhoud<br>Niveau 2</div></div>' +
          '<div class="flex-1 flex flex-col justify-center items-center text-center pl-6">' +
            '<div class="uppercase tracking-[.3em] text-sm font-bold" style="color:#ED1A3B">Certificaat praktijkoefening</div>' +
            '<div class="text-3xl sm:text-4xl font-extrabold mt-2">' + esc(ex.certTitle || ex.title) + '</div>' +
            '<div class="mt-5 text-gray-600">Hierbij verklaren wij dat</div>' +
            '<div id="wp-cert-name" class="text-3xl sm:text-4xl font-extrabold mt-2 min-w-[60%] border-b-2 border-gray-300 pb-1" style="font-family:Georgia,serif">&nbsp;</div>' +
            '<div class="mt-4 text-gray-700 max-w-xl leading-relaxed">het digitale praktijkexamen <strong>' + esc(ex.title) + '</strong> van de opleiding Basistechnicus Voertuigen en Mobiele Werktuigen met succes heeft afgerond.</div>' +
            '<div class="mt-5 flex gap-8 justify-center text-center">' +
              '<div><div class="text-xs uppercase font-bold text-gray-500">Score</div><div class="text-2xl font-extrabold" style="color:#ED1A3B">' + pct + '%</div></div>' +
              '<div><div class="text-xs uppercase font-bold text-gray-500">Fouten</div><div class="text-2xl font-extrabold">' + App.errors + '</div></div>' +
              '<div><div class="text-xs uppercase font-bold text-gray-500">Datum</div><div class="text-2xl font-extrabold">' + esc(datum) + '</div></div>' +
            '</div>' +
          '</div>' +
          '<div class="flex justify-between items-end text-xs text-gray-500 pl-6"><div>Verificatiecode: <span class="font-mono">' + code + '</span></div><div>MBO College Westpoort · ROC van Amsterdam</div></div>' +
        '</div>' +
      '</div>');
    var inp = $('#wp-cert-name-in', o), out = $('#wp-cert-name', o);
    inp.addEventListener('input', function () { out.textContent = inp.value.trim() || '\u00a0'; inp.classList.remove('border-[#ED1A3B]'); });
    $('#wp-cert-print-btn', o).addEventListener('click', function () {
      if (!inp.value.trim()) { inp.focus(); inp.classList.add('border-[#ED1A3B]'); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); sound.err(); return; }
      if (EMBED && printInWindow($('#wp-cert-print', o))) return;
      try { window.print(); } catch (e) {}
    });
    $('#wp-cert-close', o).addEventListener('click', closeOverlay);
    setTimeout(function () { inp.focus(); }, 50);
  }

  /* Certificaat in een eigen venster printen (voor Canvas-iframes waar print() geblokkeerd kan zijn) */
  function printInWindow(node) {
    var w = null;
    try { w = window.open('', '_blank'); } catch (e) { w = null; }
    if (!w) return false;
    var styles = $all('style').map(function (s) { return s.outerHTML; }).join('\n');
    w.document.open();
    w.document.write('<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>Certificaat – MBO College Westpoort</title>' + styles +
      '<style>body{background:#F4F5F7;display:flex;justify-content:center;padding:24px}</style></head><body>' +
      node.outerHTML + '<scr' + 'ipt>setTimeout(function(){window.focus();window.print();},400);</scr' + 'ipt></body></html>');
    w.document.close();
    return true;
  }

  /* ---------- Publieke API voor oefeningen ---------- */
  var api = {
    embed: EMBED,
    el: el, svgEl: svgEl, $: $, $all: $all, esc: esc, shuffle: shuffle,
    sound: sound,
    feedback: feedback,
    ok: function (title, text) { sound.ok(); feedback('ok', title, text); },
    info: function (title, text) { feedback('info', title, text); },
    warn: function (title, text) { feedback('warn', title, text); },
    error: function (title, text, target) {
      App.errors++; sound.err(); feedback('err', title, text);
      var e = $('#wp-errors'); if (e) { e.textContent = App.errors; e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); }
      if (target && target.classList) { target.classList.remove('shake'); void target.getBoundingClientRect(); target.classList.add('shake'); }
      var st = $('#wp-stage'); if (st && !target) { st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake'); }
    },
    get errors() { return App.errors; },
    completeStep: function (id) { if (!App.doneSteps[id]) { App.doneSteps[id] = true; renderChecklist(); } },
    isDone: function (id) { return !!App.doneSteps[id]; },
    allDone: function () { return App.steps.every(function (s) { return App.doneSteps[s.id]; }); },
    finish: finish,
    restart: function () { startExercise(App.current); }
  };
  window.WP = api;

  /* ---------- Boot ---------- */
  function boot() {
    window.EXERCISES.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    renderShell();
    var single = document.body.getAttribute('data-single');
    if (single != null && single !== '') { App.mode = 'single'; startExercise(+single); }
    else {
      App.mode = 'menu';
      var q = parseInt(params.get('oefening'), 10);
      var qi = -1; window.EXERCISES.forEach(function (e, i) { if (e.order === q) qi = i; });
      if (qi >= 0) startExercise(qi); else showMenu();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
