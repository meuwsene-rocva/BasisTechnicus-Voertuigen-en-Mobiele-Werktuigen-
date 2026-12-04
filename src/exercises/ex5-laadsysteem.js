/* Oefening 5 – Laadsysteem meten met de multimeter (B1-K1 Onderhoud, laadsystemen) */
window.EXERCISES.push({
  order: 5,
  slug: 'laadsysteem',
  title: 'Laadsysteem meten met de multimeter',
  level: 'Midden+',
  exam: false,
  kd: 'B1-K1 Onderhoud · Laadsystemen: accu, dynamo en multiriem inspecteren en meten',
  short: 'Inspecteer accu, dynamo en multiriem, meet rust- en laadspanning met de multimeter, koppel de accu veilig los en vul de werkorder in.',
  intro: 'Een klant meldt dat de auto soms slecht start. Controleer het <span class="term">laadsysteem</span>: zoek de gebreken, meet de <span class="term">rustspanning</span> en de <span class="term">laadspanning</span> met de multimeter, reinig de accuklem veilig en schrijf een werkorderregel.',
  firstHint: 'Begin met je veiligheid. Kies hieronder de <strong>3 juiste</strong> PBM en veiligheidsmaatregelen voor werk aan de accu.',
  terms: [
    ['Rustspanning', 'Accuspanning met motor en contact uit. Vol: ca. 12,6–12,7 V. Rond 12,2 V is de accu half ontladen.'],
    ['Laadspanning', 'Spanning op de accu met draaiende motor. Normaal ca. 13,8–14,5 V: de dynamo laadt de accu bij.'],
    ['V DC (V⎓)', 'Gelijkspanning. Een accu en het boordnet van een auto leveren gelijkspanning.'],
    ['COM-bus', 'Gemeenschappelijke aansluiting (min/referentie) van de multimeter. Hier hoort altijd het zwarte meetsnoer.'],
    ['Shunt', 'Weerstandje van bijna 0 Ω in de multimeter voor stroommeting. Over een spanningsbron geeft dat kortsluiting.'],
    ['Overgangsweerstand', 'Extra weerstand door corrosie of een losse klem. Geeft start- en laadproblemen.'],
    ['Knalgas', 'Explosief mengsel van waterstof en zuurstof dat bij het laden uit een accu kan komen. Vonken vermijden!'],
    ['Multiriem', 'Geribbelde aandrijfriem die o.a. de dynamo aandrijft. Scheurtjes = vervangen, want de riem kan breken.']
  ],
  steps: [
    { id: 'pbm', label: 'PBM en veiligheid' },
    { id: 'insp', label: 'Visuele inspectie: 3 gebreken vinden' },
    { id: 'meter', label: 'Multimeter instellen (DC 20 V, snoeren)' },
    { id: 'rust', label: 'Rustspanning meten en beoordelen' },
    { id: 'laad', label: 'Laadspanning meten bij draaiende motor' },
    { id: 'klem', label: 'Accu loskoppelen, klem reinigen, aansluiten' },
    { id: 'wo', label: 'Werkorderregel samenstellen' }
  ],
  mount: function (stage, WP) {
    var timers = [];
    var S = { phase: 'pbm', pbm: 0, found: {}, nFound: 0, errOnce: {}, knob: 'off', plugR: false, plugB: false,
      pens: { r: null, b: null }, key: 0, k: 0, wo: {}, nWo: 0 };
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function once(key) { if (S.errOnce[key]) return false; S.errOnce[key] = true; return true; }

    function tap(act, label, inner) { return '<g class="tap" data-act="' + act + '" role="button" tabindex="0" aria-label="' + label + '">' + inner + '</g>'; }
    function pill(x, y, t, w) { return '<g pointer-events="none"><rect x="' + (x - w / 2) + '" y="' + (y - 14) + '" width="' + w + '" height="25" rx="12.5" fill="#fff" opacity=".93"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#1B1918">' + t + '</text></g>'; }

    var KNOB = [['off', 'OFF', 0], ['vac', 'V AC', 45], ['v20', 'DC 20V', 90], ['v200', 'DC 200V', 135], ['ohm', 'Ω', 180], ['cont', '•)))', 225], ['ma', 'mA', 270], ['a10', '10A', 315]];
    var KC = { x: 810, y: 320 };
    var knobSvg = KNOB.map(function (k) {
      var a = k[2] * Math.PI / 180, lx = KC.x + 84 * Math.sin(a), ly = KC.y - 84 * Math.cos(a);
      var tx = KC.x + 53 * Math.sin(a), ty = KC.y - 53 * Math.cos(a);
      return tap('k-' + k[0], 'Draaiknop stand ' + k[1], '<circle class="hit" cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="25"/><circle cx="' + tx.toFixed(1) + '" cy="' + ty.toFixed(1) + '" r="3" fill="#9aa0a6"/><text x="' + (lx + (k[0] === 'v20' ? 2 : 0)).toFixed(1) + '" y="' + (ly + 5).toFixed(1) + '" text-anchor="middle" font-size="15" font-weight="700" fill="' + (k[0] === 'v20' || k[0] === 'v200' ? '#ffd34d' : '#fff') + '">' + k[1] + '</text>');
    }).join('');
    function sock(act, x, lbl, col, aria) {
      return tap(act, aria, '<rect class="hit" x="' + (x - 27) + '" y="410" width="54" height="80"/><circle cx="' + x + '" cy="440" r="15" fill="#0d0e10" stroke="' + col + '" stroke-width="5"/><circle cx="' + x + '" cy="440" r="5" fill="#555"/><text x="' + x + '" y="483" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">' + lbl + '</text>');
    }

    var svg =
      '<svg viewBox="0 0 960 600" class="w-full h-auto block" role="img" aria-label="Motorruimte met accu en dynamo, dashboard en multimeter op de werkbank">' +
      '<style>.tap:focus:not(:focus-visible){outline:none}.ex4-bad{filter:drop-shadow(0 0 5px #ED1A3B)}.ex4-run .belt{stroke-dasharray:16 5;animation:ex4belt .45s linear infinite}@keyframes ex4belt{to{stroke-dashoffset:-21}}#ex4-clP,#ex4-clN{transition:transform .35s ease}</style>' +
      '<defs>' +
      '<linearGradient id="e4wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0f3"/><stop offset="1" stop-color="#d9dce2"/></linearGradient>' +
      '<pattern id="e4tile" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="none" stroke="#cfd3da" stroke-width="1.5"/></pattern>' +
      '<pattern id="e4peg" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="2" fill="#9c8256" opacity=".55"/></pattern>' +
      '<linearGradient id="e4bay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#40464d"/><stop offset="1" stop-color="#1f2326"/></linearGradient>' +
      '<linearGradient id="e4bat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34383e"/><stop offset="1" stop-color="#121417"/></linearGradient>' +
      '<linearGradient id="e4met" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset="1" stop-color="#8b9198"/></linearGradient>' +
      '<radialGradient id="e4alu" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#eef1f4"/><stop offset="1" stop-color="#8d939a"/></radialGradient>' +
      '<linearGradient id="e4yel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd84f"/><stop offset="1" stop-color="#d99a00"/></linearGradient>' +
      '<linearGradient id="e4bench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b78755"/><stop offset="1" stop-color="#7c5432"/></linearGradient>' +
      '<radialGradient id="e4knob" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#5a6068"/><stop offset="1" stop-color="#1c1f22"/></radialGradient>' +
      '<filter id="e4sh" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-opacity=".35"/></filter>' +
      '</defs>' +
      // werkplaats
      '<rect width="960" height="600" fill="url(#e4wall)"/><rect width="960" height="560" fill="url(#e4tile)"/>' +
      '<rect y="560" width="960" height="40" fill="#8f979f"/><rect y="573" width="960" height="9" fill="#F5C400"/>' +
      // gereedschapsbord
      '<g filter="url(#e4sh)"><rect x="15" y="15" width="410" height="125" rx="10" fill="#d3bb8f" stroke="#a88d60" stroke-width="2"/></g><rect x="15" y="15" width="410" height="125" rx="10" fill="url(#e4peg)"/>' +
      '<g stroke="#1B1918" stroke-width="3" fill="#bfe3ff" fill-opacity=".75"><path d="M40 62 L30 52 M110 62 L120 52" fill="none"/><ellipse cx="57" cy="78" rx="19" ry="13"/><ellipse cx="93" cy="78" rx="19" ry="13"/><path d="M76 74 q0 -6 0 0" fill="none"/></g>' +
      '<g fill="#2f6fd6" stroke="#1d4f9e" stroke-width="1.5"><rect x="140" y="62" width="30" height="46" rx="8"/><rect x="141" y="44" width="6" height="22" rx="3"/><rect x="149" y="40" width="6" height="24" rx="3"/><rect x="157" y="42" width="6" height="22" rx="3"/><rect x="165" y="48" width="6" height="18" rx="3"/><rect x="178" y="62" width="30" height="46" rx="8"/><rect x="179" y="48" width="6" height="18" rx="3"/><rect x="187" y="42" width="6" height="22" rx="3"/><rect x="195" y="40" width="6" height="24" rx="3"/><rect x="203" y="44" width="6" height="22" rx="3"/></g>' +
      '<g fill="url(#e4met)" stroke="#6b7178" stroke-width="1.5"><rect x="232" y="72" width="80" height="11" rx="5"/><circle cx="228" cy="77" r="13"/><circle cx="318" cy="77" r="11"/></g><rect x="214" y="72" width="14" height="10" fill="#d3bb8f"/><rect x="322" y="73" width="12" height="8" fill="#d3bb8f"/>' +
      '<rect x="345" y="38" width="14" height="58" rx="5" fill="#9b5a2e"/><rect x="340" y="94" width="24" height="22" rx="3" fill="#7d8389"/><path d="M343 116 v10 M348 116 v10 M353 116 v10 M358 116 v10 M362 116 v10" stroke="#555" stroke-width="2"/>' +
      '<rect x="382" y="84" width="30" height="34" rx="5" fill="#ED1A3B"/><rect x="380" y="78" width="34" height="10" rx="3" fill="#1B1918"/>' +
      // dashboard-inzet
      '<g filter="url(#e4sh)"><rect x="440" y="15" width="226" height="125" rx="14" fill="#141618" stroke="#3b3f44" stroke-width="2"/></g>' +
      '<g id="ex4-lamp"><rect x="474" y="56" width="42" height="28" rx="4" fill="none" stroke="#3a3d42" stroke-width="4"/><rect x="480" y="50" width="8" height="6" fill="#3a3d42"/><rect x="502" y="50" width="8" height="6" fill="#3a3d42"/><path d="M481 70 h9 M485.5 65.5 v9 M501 70 h9" stroke="#3a3d42" stroke-width="3"/></g>' +
      '<text x="495" y="125" text-anchor="middle" font-size="15" fill="#cfd3d8">Acculampje</text>' +
      tap('key', 'Contactslot', '<rect class="hit" x="565" y="35" width="80" height="76"/><circle cx="605" cy="72" r="31" fill="url(#e4met)" stroke="#5e646b" stroke-width="2"/><circle cx="605" cy="72" r="21" fill="#2a2d31"/><g id="ex4-keyg" style="transition:transform .3s"><rect x="601" y="46" width="8" height="52" rx="3" fill="#cfd4da"/><rect x="590" y="40" width="30" height="16" rx="6" fill="#1B1918"/></g>') +
      '<text id="ex4-keytxt" x="603" y="125" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">UIT</text>' +
      // motorruimte
      '<g filter="url(#e4sh)"><rect x="15" y="150" width="640" height="405" rx="14" fill="url(#e4bay)"/></g>' +
      '<path d="M15 164 q0 -14 14 -14 h612 q14 0 14 14 v4 h-640 z" fill="#ED1A3B"/>' +
      '<path d="M440 175 h200 v370 h-200 z" fill="#4b5158" opacity=".55"/><circle cx="470" cy="190" r="6" fill="#777"/><circle cx="625" cy="190" r="6" fill="#777"/>' +
      '<rect x="50" y="440" width="340" height="30" rx="4" fill="#2b2f34"/>' +
      // accu
      tap('case', 'Accubehuizing', '<rect class="hit" x="70" y="290" width="300" height="128"/><g filter="url(#e4sh)"><rect x="70" y="250" width="300" height="180" rx="8" fill="url(#e4bat)"/></g><rect x="64" y="236" width="312" height="30" rx="6" fill="#2f3338"/><path d="M175 251 h90" stroke="#1b1d20" stroke-width="6" stroke-linecap="round"/><rect x="150" y="298" width="140" height="74" rx="6" fill="#f4f5f7"/><rect x="150" y="298" width="140" height="10" rx="3" fill="#ED1A3B"/><text x="220" y="340" text-anchor="middle" font-size="26" font-weight="800" fill="#1B1918">12 V</text><text x="220" y="363" text-anchor="middle" font-size="15" fill="#444">70 Ah · 640 A</text><text x="102" y="312" text-anchor="middle" font-size="34" font-weight="800" fill="#ED1A3B">+</text><text x="338" y="312" text-anchor="middle" font-size="34" font-weight="800" fill="#e5e7eb">−</text>') +
      // klemplaat
      tap('beugel', 'Accubeugel / klemplaat', '<rect class="hit" x="50" y="408" width="345" height="50"/><rect x="58" y="424" width="324" height="14" rx="3" fill="url(#e4met)" stroke="#6b7178"/><polygon points="66,424 78,424 82,431 78,438 66,438 62,431" fill="#5e646b"/><g id="ex4-loose"><rect x="362" y="404" width="10" height="26" fill="#9aa0a6"/><path d="M362 410 h10 M362 416 h10 M362 422 h10" stroke="#6b7178" stroke-width="1.5"/><polygon points="359,398 375,398 379,404 375,410 359,410 355,404" fill="#5e646b"/></g><g id="ex4-tight" style="display:none"><polygon points="361,424 373,424 377,431 373,438 361,438 357,431" fill="#5e646b"/></g>') +
      // massakabel
      tap('massa', 'Massakabel naar carrosserie', '<rect class="hit" x="350" y="168" width="100" height="48"/><path d="M320 212 C 352 186, 392 204, 428 192" fill="none" stroke="#111" stroke-width="11" stroke-linecap="round"/><circle cx="432" cy="192" r="10" fill="#b8bec5" stroke="#555" stroke-width="2"/><circle cx="432" cy="192" r="4" fill="#666"/>') +
      // minpool
      tap('neg', 'Minpool met klem', '<rect class="hit" x="276" y="182" width="70" height="66"/><rect x="298" y="216" width="24" height="22" fill="#9aa0a6"/><g id="ex4-clN"><rect x="288" y="208" width="44" height="18" rx="4" fill="#b8bec5" stroke="#6b7178"/><circle cx="326" cy="217" r="5" fill="#6b7178"/></g>') +
      // pluspool
      tap('pos', 'Pluspool met klem en rode afdekkap', '<rect class="hit" x="90" y="178" width="80" height="70"/><rect x="118" y="216" width="24" height="22" fill="#9aa0a6"/><g id="ex4-clP"><path d="M120 212 C 90 190, 60 176, 15 172" fill="none" stroke="#c1121f" stroke-width="12" stroke-linecap="round"/><rect x="108" y="208" width="44" height="18" rx="4" fill="#b8bec5" stroke="#6b7178"/><circle cx="146" cy="217" r="5" fill="#6b7178"/></g><path d="M100 206 l-6 -20 q0 -6 8 -6 h42 q8 0 6 6 l-4 8 z" fill="#ED1A3B" stroke="#a50f27" stroke-width="1.5"/>' +
        '<g id="ex4-corr"><circle cx="114" cy="226" r="7" fill="#e9f7ec"/><circle cx="126" cy="230" r="6" fill="#8fd19e"/><circle cx="140" cy="228" r="7" fill="#f2fbf4"/><circle cx="152" cy="223" r="6" fill="#9fdcae"/><circle cx="120" cy="220" r="4" fill="#fff"/><circle cx="133" cy="234" r="4" fill="#cdeed5"/><circle cx="147" cy="232" r="4" fill="#fff"/></g>') +
      // dynamo + riem
      tap('dyn', 'Dynamohuis', '<circle class="hit" cx="545" cy="290" r="64"/><g filter="url(#e4sh)"><circle cx="545" cy="290" r="62" fill="url(#e4alu)" stroke="#6b7178" stroke-width="2"/></g><path d="M500 262 h90 M494 280 h102 M494 300 h102 M500 318 h90" stroke="#7d838a" stroke-width="3"/><rect x="590" y="240" width="18" height="14" rx="3" fill="#333"/><circle cx="599" cy="236" r="6" fill="#c1121f"/>') +
      tap('spanrol', 'Spanrol', '<circle class="hit" cx="630" cy="395" r="26"/><circle cx="630" cy="395" r="18" fill="url(#e4met)" stroke="#555" stroke-width="2"/><circle cx="630" cy="395" r="5" fill="#444"/>') +
      '<g pointer-events="none"><circle cx="545" cy="490" r="45" fill="#2f3337" stroke="#555" stroke-width="2"/><circle cx="545" cy="490" r="33" fill="none" stroke="#45494e" stroke-width="3"/><circle cx="545" cy="490" r="8" fill="#777"/>' +
      '<circle cx="545" cy="290" r="24" fill="#2a2d31"/><circle cx="545" cy="290" r="17" fill="none" stroke="#45494e" stroke-width="3"/><circle cx="545" cy="290" r="5" fill="#888"/></g>' +
      tap('riem', 'Multiriem', '<rect class="hit" x="488" y="350" width="54" height="120"/><path class="belt" d="M523 290 L500 490 A45 45 0 1 0 589 481 L646 402 A18 18 0 0 0 634 377 L563 276 A24 24 0 0 0 523 290 Z" fill="none" stroke="#151515" stroke-width="9" stroke-linejoin="round"/>') +
      pill(545, 212, 'Dynamo', 84) + '<path d="M486 368 L506 380" stroke="#fff" stroke-width="2" opacity=".8" pointer-events="none"/>' + pill(438, 362, 'Multiriem', 96) + pill(432, 230, 'Massa', 70) +
      '<g id="ex4-zoom" style="display:none" pointer-events="none"><path d="M497 452 L470 476" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="430" cy="500" r="46" fill="#1d1d1d" stroke="#fff" stroke-width="3"/><path d="M394 482 h72 M388 495 h84 M388 508 h84 M394 521 h72" stroke="#3a3a3a" stroke-width="7"/><path d="M402 476 l4 10 l-3 8 M418 489 l3 9 l-4 7 M438 474 l-3 11 l5 9 M452 494 l4 8 l-3 9 M412 511 l3 8 M446 513 l-4 9" stroke="#e8e8e8" stroke-width="1.8" fill="none"/><path d="M372 504 h12" stroke="#fff" stroke-width="2"/>' + pill(302, 504, 'Haarscheurtjes', 140) + '</g>' +
      '<g id="ex4-marks" pointer-events="none"></g>' +
      // werkbank + multimeter
      '<rect x="660" y="510" width="300" height="22" rx="3" fill="url(#e4bench)"/><rect x="660" y="532" width="300" height="28" fill="#5d3f26"/><rect x="672" y="560" width="14" height="40" fill="#4a3220"/><rect x="934" y="560" width="14" height="40" fill="#4a3220"/>' +
      '<g filter="url(#e4sh)"><rect x="675" y="70" width="270" height="440" rx="26" fill="url(#e4yel)"/></g><rect x="690" y="85" width="240" height="410" rx="16" fill="#24272b"/>' +
      '<rect x="712" y="102" width="196" height="84" rx="8" fill="#aebba5" stroke="#111" stroke-width="3"/><text id="ex4-disp" x="898" y="160" text-anchor="end" font-size="38" font-weight="700" font-family="Consolas,Menlo,monospace" fill="#1b1f1a"></text>' +
      '<text x="810" y="210" text-anchor="middle" font-size="15" font-weight="800" fill="#ffd34d" letter-spacing="1">WP-MM 20</text>' +
      '<circle cx="810" cy="320" r="49" fill="#15171a"/><circle cx="810" cy="320" r="41" fill="url(#e4knob)" stroke="#000" stroke-width="2"/>' +
      '<g id="ex4-ptr" style="transition:transform .25s"><rect x="805" y="281" width="10" height="38" rx="4" fill="#f4f5f7"/></g>' + knobSvg +
      sock('s-10a', 745, '10A', '#ED1A3B', 'Bus 10A') + sock('s-com', 810, 'COM', '#9aa0a6', 'Bus COM') + sock('s-v', 875, 'VΩmA', '#ED1A3B', 'Bus V Ohm mA') +
      '<g id="ex4-bench" pointer-events="none"><path d="M690 546 h92" stroke="#c1121f" stroke-width="6" stroke-linecap="round"/><rect x="782" y="541" width="30" height="10" rx="4" fill="#ED1A3B"/><path d="M838 552 h82" stroke="#111" stroke-width="6" stroke-linecap="round"/><rect x="808" y="547" width="30" height="10" rx="4" fill="#1B1918"/></g>' +
      '<g id="ex4-leads" pointer-events="none"></g>' +
      '</svg>';

    stage.innerHTML = svg + '<div id="ex4-ctl" class="mt-3 p-3 rounded-xl bg-gray-50 border border-gray-200"></div>';
    var $ = function (s) { return WP.$(s, stage); };
    var ctl = $('#ex4-ctl');

    /* ---------- weergave ---------- */
    function disp(t) { $('#ex4-disp').textContent = t; }
    function setKnob(k) {
      S.knob = k; var ang = 0; KNOB.forEach(function (x) { if (x[0] === k) ang = x[2]; });
      $('#ex4-ptr').setAttribute('transform', 'rotate(' + ang + ' 810 320)');
      if (k === 'off') disp(''); else if (k === 'ohm' || k === 'cont') disp('O.L'); else if (k === 'v200') disp('0.0 V'); else if (k === 'ma') disp('0.0 mA'); else if (k === 'a10') disp('0.00 A'); else disp(k === 'vac' ? '0.00 V~' : '0.00 V');
    }
    var POLE = { pos: [130, 212], neg: [310, 212] };
    function leadPath(sx, col, target) {
      if (!target) return '<path d="M' + sx + ' 440 C ' + sx + ' 520, ' + (sx - 20) + ' 546, ' + (sx - 70) + ' 546" fill="none" stroke="' + col + '" stroke-width="6" stroke-linecap="round"/><rect x="' + (sx - 110) + '" y="541" width="40" height="10" rx="4" fill="' + col + '"/>';
      var p = POLE[target], tx = p[0], ty = p[1];
      // nette kabelloop: omlaag uit de bus, onder de meter door naar de spleet naast de motorruimte,
      // omhoog en dan in een boog boven de motorruimte langs naar de pool (rood buiten, zwart binnen)
      var red = col !== '#1B1918', xv = red ? 661 : 669, H = red ? 184 : 176, dep = red ? 585 : 560;
      var bx = tx + 31, by = ty - 43;
      var d = 'M' + sx + ' 452 C ' + sx + ' ' + dep + ', ' + xv + ' ' + dep + ', ' + xv + ' 470 L ' + xv + ' ' + (H + 26) + ' Q ' + xv + ' ' + H + ', ' + (xv - 26) + ' ' + H +
        ' L ' + (bx + 70) + ' ' + H + ' C ' + (bx + 40) + ' ' + H + ', ' + (bx + 14) + ' ' + (by - 14) + ', ' + bx + ' ' + by;
      return '<path d="' + d + '" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="8" stroke-linecap="round" transform="translate(0,2)"/><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="6" stroke-linecap="round"/>' +
        '<g transform="rotate(40 ' + tx + ' ' + (ty - 6) + ')"><path d="M' + tx + ' ' + (ty - 6) + ' v-13" stroke="#d0d4d9" stroke-width="3"/><rect x="' + (tx - 6) + '" y="' + (ty - 54) + '" width="12" height="36" rx="5" fill="' + col + '" stroke="#000" stroke-width="1"/><rect x="' + (tx - 8) + '" y="' + (ty - 22) + '" width="16" height="5" rx="2" fill="' + col + '" stroke="#000" stroke-width="1"/></g>';
    }
    function drawLeads() {
      var h = '';
      if (S.plugR) h += '<circle cx="875" cy="440" r="12" fill="#ED1A3B"/>' + leadPath(875, '#d01530', S.pens.r);
      if (S.plugB) h += '<circle cx="810" cy="440" r="12" fill="#1B1918" stroke="#555"/>' + leadPath(810, '#1B1918', S.pens.b);
      $('#ex4-leads').innerHTML = h;
      $('#ex4-bench').style.display = (S.plugR || S.plugB) ? 'none' : '';
    }
    function mark(x, y, r) {
      $('#ex4-marks').insertAdjacentHTML('beforeend', '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="#ED1A3B" stroke-width="4"/><circle cx="' + (x + r * 0.72) + '" cy="' + (y - r * 0.72) + '" r="10" fill="#ED1A3B" stroke="#fff" stroke-width="2"/><path d="M' + (x + r * 0.72) + ' ' + (y - r * 0.72 - 5) + ' v5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="' + (x + r * 0.72) + '" cy="' + (y - r * 0.72 + 5) + '" r="1.8" fill="#fff"/>');
    }
    function lamp(on) {
      var c = on ? '#ff3b30' : '#3a3d42';
      WP.$all('#ex4-lamp rect, #ex4-lamp path', stage).forEach(function (n) { if (n.getAttribute('fill') !== 'none') n.setAttribute('fill', c); n.setAttribute('stroke', c); });
      WP.$('#ex4-lamp rect', stage).setAttribute('fill', on ? 'rgba(255,59,48,.25)' : 'none');
    }
    function setKey(k) {
      S.key = k;
      $('#ex4-keyg').setAttribute('transform', 'rotate(' + (k * 45) + ' 605 72)');
      $('#ex4-keytxt').textContent = ['UIT', 'CONTACT', 'MOTOR AAN'][k];
      lamp(k === 1);
      stage.querySelector('svg').classList.toggle('ex4-run', k === 2);
    }
    function badNode(n) { if (n && n.classList) n.classList.add('ex4-bad'); }

    /* ---------- bedieningspaneel ---------- */
    function head(t, sub) { return '<div class="font-extrabold text-[17px] mb-1">' + t + '</div>' + (sub ? '<div class="text-[15px] text-gray-700 mb-3">' + sub + '</div>' : ''); }
    function tile(act, txt, cls) { return '<button class="tile ' + (cls || '') + ' text-[15px]" data-act="' + act + '">' + txt + '</button>'; }
    var PBM = [['pbm-ok1', '🥽 Veiligheidsbril op'], ['pbm-x1', '🔧 Steeksleutel op de accu leggen, dan ligt hij klaar'], ['pbm-ok2', '🧤 Werkhandschoenen aan'], ['pbm-x2', '🔦 Aansteker gebruiken om bij de accu te kijken'], ['pbm-ok3', '💍 Ring, horloge en armband af']];
    var RUST = [['r-x1', '12,6 V of hoger', 'volledig geladen'], ['r-x2', '12,4 – 12,6 V', 'goed geladen'], ['r-ok', 'ca. 12,2 V', 'half ontladen → laden + accutest'], ['r-x3', 'onder 12,0 V', 'diep ontladen']];
    var LAAD = [['l-x1', 'onder 13,2 V', 'dynamo laadt niet (riem slipt / dynamo defect)'], ['l-ok', '13,8 – 14,5 V', 'dynamo laadt goed'], ['l-x2', 'boven 14,8 V', 'overladen (spanningsregelaar defect)']];
    var WO = [
      { t: 'Meetwaarden', o: [['ok', 'Rustspanning 12,2 V, laadspanning 14,1 V'], ['x1', 'Rustspanning 14,1 V, laadspanning 12,2 V'], ['x2', 'Accu gemeten: OK']] },
      { t: 'Bevinding + uitgevoerd werk', o: [['ok', 'Corrosie pluspool gereinigd, accubeugel vastgezet, multiriem haarscheurtjes'], ['x1', 'Geen bijzonderheden gevonden'], ['x2', 'Dynamohuis lekt olie, massakabel los']] },
      { t: 'Advies', o: [['ok', 'Advies: multiriem vervangen; accutest uitvoeren'], ['x1', 'Advies: dynamo vervangen'], ['x2', 'Geen advies nodig']] }
    ];
    WO.forEach(function (c) { c.o = WP.shuffle(c.o); });
    var WOERR = {
      'wo-0-x1': 'Omgedraaid. De rustspanning meet je met motor uit (12,2 V), de laadspanning met draaiende motor (14,1 V).',
      'wo-0-x2': '"OK" is niet meetbaar en niet feitelijk. Noteer altijd de echte meetwaarden in volt.',
      'wo-1-x1': 'Je hebt drie gebreken gevonden en hersteld. Die horen op de werkorder.',
      'wo-1-x2': 'Dat klopt niet: dynamohuis en massakabel waren in orde. Schrijf alleen op wat je echt hebt aangetroffen.',
      'wo-2-x1': 'De dynamo laadt goed (14,1 V). Vervangen is onnodig en kost de klant geld.',
      'wo-2-x2': 'Een multiriem met haarscheurtjes kan breken, en een half ontladen accu moet getest worden. Advies is dus wel nodig.'
    };
    function render() {
      var h = '';
      if (S.phase === 'pbm') h = head('Stap 1 · PBM en veiligheid', 'Kies de 3 juiste maatregelen voordat je aan de accu werkt.') + '<div class="grid gap-2 sm:grid-cols-2">' + PBM.map(function (p) { return tile(p[0], p[1]); }).join('') + '</div>';
      else if (S.phase === 'insp') h = head('Stap 2 · Visuele inspectie', 'Tik in de motorruimte op elk <strong>gebrek</strong>. Controleer accu (behuizing, polen, klemmen, bevestiging), massakabel, dynamo, multiriem en spanrol.') +
        '<div class="flex items-center gap-3 flex-wrap"><div class="text-lg font-extrabold">Gevonden: <span>' + S.nFound + '</span> / 3</div>' + (S.nFound === 3 ? '<button class="btn btn-primary" data-act="inspDone">✔ Inspectie klaar</button>' : '') + '</div>';
      else if (S.phase === 'meter') h = head('Stap 3 · Multimeter instellen', !S.knobOk ? 'Tik op de juiste stand van de <strong>draaiknop</strong> om accuspanning te meten.' : !S.plugR ? 'Tik op de bus voor het <strong>rode</strong> meetsnoer.' : 'Tik op de bus voor het <strong>zwarte</strong> meetsnoer.');
      else if (S.phase === 'rust') h = head('Stap 4 · Rustspanning meten (contact uit)', !S.pens.b || S.pens.r !== 'pos' ? 'Tik in volgorde: eerst de <strong>pluspool (+)</strong> voor de rode pen, dan de <strong>minpool (−)</strong> voor de zwarte pen.' : 'Display: <strong>12,21 V</strong>. Hoe beoordeel je deze rustspanning?') +
        (S.pens.b ? '<div class="grid gap-2 sm:grid-cols-2">' + RUST.map(function (r) { return tile(r[0], '<span class="text-lg">' + r[1] + '</span><span class="text-sm font-normal">' + r[2] + '</span>'); }).join('') + '</div>' : '');
      else if (S.phase === 'laad') h = head('Stap 5 · Laadspanning meten (motor draait)', S.key < 2 ? 'Tik op het <strong>contactslot</strong>: eerst contact aan (let op het acculampje), daarna nog een keer om de motor te starten.' : 'Display: <strong>14,12 V</strong> bij draaiende motor. Acculampje is uit. Wat is je oordeel?') +
        (S.key === 2 ? '<div class="grid gap-2 sm:grid-cols-3">' + LAAD.map(function (r) { return tile(r[0], '<span class="text-lg">' + r[1] + '</span><span class="text-sm font-normal">' + r[2] + '</span>'); }).join('') + '</div>' : '');
      else if (S.phase === 'klem') {
        var st = ['Pool 1 los', 'Pool 2 los', 'Klem reinigen', 'Pool 1 vast', 'Pool 2 vast'];
        h = head('Stap 6 · Accu loskoppelen en plusklem reinigen', S.k < 2 ? 'Motor en contact zijn uit. Tik op de pool die je nu <strong>losneemt</strong> met de steeksleutel.' : S.k === 2 ? 'Beide klemmen zijn los. Reinig nu de plusklem.' : 'Sluit de accu weer aan. Tik op de pool die je nu <strong>vastzet</strong>.') +
          '<div class="flex flex-wrap gap-2 mb-2">' + st.map(function (s, i) { return '<span class="px-3 py-2 rounded-lg text-sm font-semibold ' + (i < S.k ? 'bg-emerald-100 text-emerald-800' : i === S.k ? 'bg-white border-2 border-[#ED1A3B]' : 'bg-white border border-gray-200 text-gray-500') + '">' + (i < S.k ? '✔ ' : '') + s + '</span>'; }).join('') + '</div>' +
          (S.k === 2 ? '<button class="btn btn-primary" data-act="clean">🪥 Klem en pool reinigen + poolvet, beugel vastzetten</button>' : '');
      } else if (S.phase === 'wo') {
        h = head('Stap 7 · Werkorderregel', 'Kies per kolom de juiste bouwsteen: feitelijk, meetbaar en volledig.') + '<div class="grid gap-3 md:grid-cols-3">' + WO.map(function (c, ci) {
          return '<div><div class="text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">' + c.t + '</div><div class="flex flex-col gap-2">' + c.o.map(function (o) {
            var a = 'wo-' + ci + '-' + o[0], cls = S.wo[ci] ? (o[0] === 'ok' ? 'ok' : 'off') : (S.errOnce[a] ? 'bad off' : '');
            return tile(a, o[1], cls);
          }).join('') + '</div></div>';
        }).join('') + '</div>' + (S.nWo === 3 ? '<div class="mt-3 p-3 rounded-xl bg-white border-2 border-emerald-500 font-mono text-[15px]">📝 Rustspanning 12,2 V, laadspanning 14,1 V; corrosie pluspool gereinigd, accubeugel vastgezet, multiriem haarscheurtjes → advies: multiriem vervangen; accutest uitvoeren.</div>' : '');
      }
      ctl.innerHTML = h;
    }
    function markTile(act, cls) { var n = ctl.querySelector('[data-act="' + act + '"]'); if (n) n.className = 'tile text-[15px] ' + cls; }
    function notYet() { WP.info('Nog niet', { pbm: 'Kies eerst je PBM in het paneel onder de tekening.', insp: 'Zoek eerst de 3 gebreken in de motorruimte.', meter: 'Stel eerst de multimeter in (draaiknop en meetsnoeren).', rust: 'Meet eerst de rustspanning: rode pen op +, zwarte pen op −.', laad: 'Tik op het contactslot om contact aan te zetten en de motor te starten.', klem: 'Koppel nu de accu los: tik op de juiste pool.', wo: 'Stel de werkorderregel samen met de tegels hieronder.' }[S.phase]); }

    /* ---------- acties ---------- */
    function act(id, node) {
      WP.sound.click();
      var ph = S.phase;
      if (ph === 'pbm') {
        if (id.indexOf('pbm-') !== 0) return notYet();
        if (id.indexOf('ok') > 0) {
          if (S.errOnce[id]) return; S.errOnce[id] = true; S.pbm++; markTile(id, 'ok');
          if (S.pbm < 3) return WP.ok('Goed', id === 'pbm-ok1' ? 'Een veiligheidsbril beschermt je ogen tegen accuzuur en vonken.' : id === 'pbm-ok2' ? 'Handschoenen beschermen tegen accuzuur, vuil en scherpe randen.' : 'Metalen sieraden geleiden stroom: een ring die + en massa raakt, wordt gloeiend heet (brandwonden).');
          WP.completeStep('pbm'); S.phase = 'insp'; render();
          return WP.ok('Veilig aan de slag', 'Bril op, handschoenen aan, sieraden af. <strong>Volgende:</strong> inspecteer de motorruimte en tik op alle 3 de gebreken.');
        }
        if (!once(id)) return; markTile(id, 'bad off');
        return WP.error('Onveilig!', id === 'pbm-x1' ? 'Leg <strong>nooit metalen gereedschap op de accu</strong>. Raakt de sleutel beide polen (of + en carrosserie), dan ontstaat kortsluiting: honderden ampère, vonken, en het <span class="term">knalgas</span> boven de accu kan ontploffen.' : 'Open vuur bij een accu is levensgevaarlijk: accu’s kunnen <strong>knalgas</strong> (waterstof) afgeven dat ontploft. Gebruik een werklamp.', node);
      }
      if (ph === 'insp') {
        var DEF = { pos: ['corr', 130, 220, 36, 'Corrosie op de plusklem', 'Witte/groene aanslag geeft een hoge <span class="term">overgangsweerstand</span>: slecht starten en slecht laden. Deze klem ga je straks reinigen.'],
          beugel: ['beugel', 366, 418, 30, 'Accubeugel zit los', 'De bout van de klemplaat steekt uit: de accu staat niet vast. Door trillingen kan de accu schuiven, kapotgaan of kortsluiting maken tegen de motorkap.'],
          riem: ['riem', 515, 420, 34, 'Haarscheurtjes in de multiriem', 'Zie de vergroting: dwarse scheurtjes tussen de ribben. De riem kan breken; dan laadt de dynamo niet meer (en vaak valt ook de waterpomp of stuurbekrachtiging uit).'] };
        var OKP = { neg: 'Minpoolklem: schoon en goed vast.', massa: 'Massakabel: heel, schoon en stevig vast op de carrosserie.', case: 'Accubehuizing: geen scheuren, bolling of lekkage van accuzuur.', dyn: 'Dynamohuis: geen beschadiging, vervuiling of olie-/koelvloeistoflekkage.', spanrol: 'Spanrol: draait soepel, geen speling of bijgeluid.' };
        if (DEF[id]) {
          var d = DEF[id]; if (S.found[d[0]]) return;
          S.found[d[0]] = true; S.nFound++; mark(d[1], d[2], d[3]);
          if (id === 'riem') $('#ex4-zoom').style.display = '';
          render();
          return WP.ok(d[4] + ' (' + S.nFound + '/3)', d[5] + (S.nFound === 3 ? '<br><strong>Alle gebreken gevonden.</strong> Tik op “Inspectie klaar”.' : ''));
        }
        if (OKP[id]) { if (!once('ok-' + id)) return WP.info('Al gecontroleerd', OKP[id]); badNode(node); return WP.error('Dit onderdeel is in orde', OKP[id] + ' Zoek verder naar de echte gebreken.', node); }
        if (id === 'inspDone' && S.nFound === 3) {
          WP.completeStep('insp'); S.phase = 'meter'; render();
          return WP.ok('Inspectie afgerond', '3 gebreken genoteerd. <strong>Volgende:</strong> stel de multimeter in om de accuspanning te meten. Tik op de juiste stand van de draaiknop.');
        }
        return notYet();
      }
      if (ph === 'meter') {
        if (id.indexOf('k-') === 0) {
          var k = id.slice(2);
          if (S.plugR) return WP.info('Meter staat al goed', 'Laat de draaiknop op DC 20V staan.');
          setKnob(k); S.knobOk = k === 'v20'; render();
          if (k === 'v20') return WP.ok('Goed: DC 20V', 'Een accu levert <strong>gelijkspanning (V DC, V⎓)</strong>. 12–15 V past in het 20 V-bereik: je leest af in twee decimalen. <strong>Volgende:</strong> tik op de bus voor het rode meetsnoer.');
          if (k === 'v200') return WP.warn('Kan, maar onnauwkeurig', 'In het 200 V-bereik zie je maar één decimaal (12.2). Voor accumetingen wil je 12,21 kunnen zien. Kies het <strong>20 V-bereik</strong>.');
          if (k === 'off') return WP.info('Meter uit', 'Kies de stand voor gelijkspanning.');
          if (!once(id)) return WP.info('Verkeerde stand', 'Deze stand heb je al geprobeerd. Kies DC 20V.');
          var t = { vac: ['Verkeerde stand: V AC', 'V~ (AC) is <strong>wisselspanning</strong>, zoals uit het stopcontact. Een accu en het boordnet leveren gelijkspanning: kies V DC.'],
            ohm: ['Gevaarlijke stand: Ω', '<strong>Weerstand meten op een spanningsbron is onzinnig en kan de meter beschadigen.</strong> Weerstand meet je alleen in een spanningsloos circuit.'],
            cont: ['Gevaarlijke stand: doorgang', 'De doorgangstest is een weerstandsmeting. Op een spanningsbron is dat zinloos en kan de meter beschadigen. Alleen spanningsloos gebruiken.'],
            ma: ['Gevaarlijke stand: mA', 'In de stroomstand meet je via een <span class="term">shunt</span> (bijna 0 Ω). Over de accu maak je zo <strong>kortsluiting</strong>: de zekering in de meter brandt door.'],
            a10: ['Gevaarlijke stand: 10A', 'In de stroomstand meet je via een <span class="term">shunt</span> (bijna 0 Ω). Over de accu maak je zo <strong>kortsluiting</strong>: de zekering in de meter brandt door, of erger. Stroom meet je alleen in serie.'] }[k];
          return WP.error(t[0], t[1], node);
        }
        if (id.indexOf('s-') === 0) {
          if (!S.knobOk) return WP.info('Eerst de draaiknop', 'Zet de draaiknop eerst op de juiste stand voor accuspanning.');
          if (!S.plugR) {
            if (id === 's-v') { S.plugR = true; drawLeads(); render(); return WP.ok('Rood in VΩmA', 'Het rode snoer hoort in de bus voor spanning/weerstand. <strong>Volgende:</strong> tik op de bus voor het zwarte snoer.'); }
            if (!once(id + 'R')) return;
            return WP.error('Verkeerde bus voor rood', id === 's-10a' ? 'De <strong>10A-bus</strong> is alleen voor stroommeting in serie. Houd je zo de pennen op de accu, dan maak je kortsluiting via de shunt. Rood hoort in <strong>VΩmA</strong>.' : '<strong>COM</strong> (common) is de gemeenschappelijke min/referentie: daar hoort het <strong>zwarte</strong> snoer. Rood gaat in VΩmA.', node);
          }
          if (id === 's-com') {
            S.plugB = true; drawLeads(); WP.completeStep('meter'); S.phase = 'rust'; render();
            return WP.ok('Meter klaar voor spanningsmeting', 'Zwart in COM, rood in VΩmA, stand DC 20V. <strong>Volgende:</strong> contact staat uit. Tik eerst op de <strong>pluspool</strong> (rode pen) en dan op de <strong>minpool</strong> (zwarte pen).');
          }
          if (id === 's-v') return WP.info('Zit al', 'Het rode snoer zit al in VΩmA. Nu het zwarte snoer.');
          if (!once(id + 'B')) return;
          return WP.error('Verkeerde bus voor zwart', 'Het zwarte snoer hoort altijd in <strong>COM</strong>. De 10A-bus is alleen voor stroommeting.', node);
        }
        return notYet();
      }
      if (ph === 'rust') {
        if (S.pens.b === 'neg' && S.pens.r === 'pos') {
          var R = { 'r-x1': '12,2 V ligt duidelijk onder 12,6 V. Een volle accu heeft in rust ca. 12,6–12,7 V.', 'r-x2': '12,2 V is lager dan 12,4 V: de accu is niet goed geladen.', 'r-x3': '12,2 V is nog boven 12,0 V. Diep ontladen is onder 12,0 V; dan is de accu vaak al beschadigd (sulfatering).' };
          if (R[id]) { if (!once(id)) return; markTile(id, 'bad off'); return WP.error('Verkeerde beoordeling', R[id], node); }
          if (id === 'r-ok') {
            WP.completeStep('rust'); S.phase = 'laad'; render();
            return WP.ok('Juist: half ontladen', 'Rustspanning 12,2 V = ongeveer half ontladen. Advies: accu laden en een <strong>accutest</strong> doen. <strong>Volgende:</strong> laat de pennen zitten en tik op het contactslot.');
          }
          return notYet();
        }
        if (id === 'pos') { S.pens.r = 'pos'; drawLeads(); render(); return WP.info('Rode pen op +', 'Goed. Tik nu op de minpool (−) voor de zwarte pen.'); }
        if (id === 'neg') {
          if (S.pens.r === 'pos') { S.pens.b = 'neg'; drawLeads(); disp('12.21 V'); render(); return WP.ok('Meetwaarde staat in beeld', 'Contact uit, rood op +, zwart op −: de meter toont de <span class="term">rustspanning</span>. Beoordeel de waarde met de tegels hieronder.'); }
          S.pens.r = 'neg'; S.pens.b = 'pos'; drawLeads(); disp('-12.21 V');
          later(function () { if (S.phase === 'rust' && S.pens.r === 'neg') { S.pens = { r: null, b: null }; drawLeads(); disp('0.00 V'); } }, 1700);
          if (!once('rev')) return WP.warn('Weer omgekeerd', 'Rood hoort op +, zwart op −.');
          return WP.error('Pennen omgekeerd: −12,21 V', 'Rood op − en zwart op + geeft een <strong>min-teken</strong> op het display. Niet gevaarlijk, maar wel fout aangesloten: je leest dan verkeerd af. Begin met <strong>rood op de pluspool</strong>.', node);
        }
        return notYet();
      }
      if (ph === 'laad') {
        if (id === 'key' && S.key === 0) { setKey(1); disp('12.05 V'); render(); return WP.ok('Contact aan: acculampje brandt', 'Het acculampje moet bij contact aan oplichten (lampcontrole). De spanning zakt iets door de stroomverbruikers. Tik nogmaals om de motor te starten.'); }
        if (id === 'key' && S.key === 1) { setKey(2); disp('14.12 V'); render(); return WP.ok('Motor loopt: acculampje is uit', 'Na het starten moet het acculampje doven. Blijft het branden, dan is er een storing in het laadsysteem. Beoordeel nu de <span class="term">laadspanning</span>.'); }
        if (S.key === 2) {
          var L = { 'l-x1': '14,1 V is duidelijk hoger dan de rustspanning (12,2 V): de dynamo laadt dus wel.', 'l-x2': '14,1 V valt binnen 13,8–14,5 V. Pas boven ca. 14,8 V spreek je van overladen; dan gaat de accu gassen en droogt hij uit.' };
          if (L[id]) { if (!once(id)) return; markTile(id, 'bad off'); return WP.error('Verkeerde beoordeling', L[id], node); }
          if (id === 'l-ok') {
            WP.completeStep('laad'); setKey(0); S.pens = { r: null, b: null }; drawLeads(); disp('0.00 V'); S.phase = 'klem'; render();
            return WP.ok('Dynamo laadt goed', '14,1 V ligt binnen 13,8–14,5 V. Motor is weer uit en de pennen zijn eraf. <strong>Volgende:</strong> koppel de accu los om de plusklem te reinigen. Tik op de pool die je <strong>eerst</strong> losneemt.');
          }
        }
        return notYet();
      }
      if (ph === 'klem') {
        var exp = [['neg', 'los'], ['pos', 'los'], ['clean'], ['pos', 'vast'], ['neg', 'vast']][S.k];
        if (id === 'clean' && S.k === 2) {
          $('#ex4-corr').style.display = 'none'; $('#ex4-loose').style.display = 'none'; $('#ex4-tight').style.display = ''; S.k = 3; render();
          return WP.ok('Gereinigd en vastgezet', 'Klem en pool zijn schoon geborsteld en licht ingevet met poolvet. De accubeugel zit weer vast. <strong>Volgende:</strong> sluit de accu weer aan. Welke pool eerst?');
        }
        if (id !== 'pos' && id !== 'neg') return notYet();
        if (S.k === 2) return WP.info('Eerst reinigen', 'Beide klemmen zijn los. Tik op de knop om de klem te reinigen.');
        if (id === exp[0]) {
          var g = $(id === 'pos' ? '#ex4-clP' : '#ex4-clN');
          g.setAttribute('transform', exp[1] === 'los' ? 'translate(0,-24)' : '');
          S.k++; render();
          var M = ['− als eerste los. Raakt je sleutel nu de carrosserie, dan gebeurt er niets: het minnetje ís de massa.', 'Nu de pluspool los. De accu is helemaal vrij.', '', '+ als eerste vast. De minpool is nog los, dus er kan geen kortsluiting naar de carrosserie ontstaan.', '− als laatste vast. De accu is weer aangesloten.'];
          if (S.k < 5) return WP.ok('Goed', M[S.k - 1]);
          WP.completeStep('klem'); S.phase = 'wo'; render();
          return WP.ok('Accu weer aangesloten', 'Volgorde: <strong>los: − eerst, + daarna · vast: + eerst, − als laatste</strong>. <strong>Volgende:</strong> stel de werkorderregel samen.');
        }
        if (!once('klem' + S.k)) return WP.warn('Andere pool', 'Denk aan de volgorde: los − eerst, vast − als laatste.');
        return WP.error(S.k < 2 ? 'Gevaarlijk: + eerst los' : 'Gevaarlijk: − niet als laatste', S.k < 2 ? 'Draai je de pluspool eerst los en raakt je <strong>steeksleutel</strong> tegelijk de carrosserie (= massa), dan maak je <strong>kortsluiting</strong>: vonken, brandwonden en kans op een knalgasexplosie. Neem daarom altijd eerst de <strong>minpool</strong> los.' : 'Bij aansluiten komt de minpool als <strong>laatste</strong>. Zit − al vast en raakt je sleutel bij het vastzetten van + de carrosserie, dan krijg je kortsluiting. Zet eerst + vast.', node);
      }
      if (ph === 'wo') {
        var m = /^wo-(\d)-(\w+)$/.exec(id); if (!m) return notYet();
        var ci = +m[1]; if (S.wo[ci]) return;
        if (m[2] === 'ok') {
          S.wo[ci] = true; S.nWo++; render();
          if (S.nWo < 3) return WP.ok('Goed: ' + WO[ci].t, 'Kies nu de bouwsteen in de volgende kolom.');
          WP.completeStep('wo');
          WP.ok('Werkorder compleet', 'Meetwaarden, bevindingen, uitgevoerd werk en advies staan feitelijk op de werkorder.');
          return later(function () {
            WP.finish({ summary: '<ul class="list-disc pl-5 space-y-1"><li>PBM: bril, handschoenen, geen sieraden; nooit gereedschap op de accu (kortsluiting/knalgas).</li><li>Inspectie: polen/klemmen (corrosie), bevestiging, massakabel, behuizing, dynamo, multiriem, spanrol.</li><li>Multimeter: <strong>V DC, 20 V-bereik</strong>; rood in VΩmA, zwart in COM. Nooit in Ω- of A-stand op de accu.</li><li>Rustspanning: 12,6+ V vol · 12,4–12,6 goed · ca. 12,2 half ontladen · &lt;12,0 diep ontladen.</li><li>Laadspanning (motor loopt): <strong>13,8–14,5 V</strong>; acculampje aan bij contact, uit na starten.</li><li>Accu los: <strong>− eerst</strong>; aansluiten: <strong>+ eerst, − als laatste</strong>.</li></ul>' });
          }, 1200);
        }
        if (!once(id)) return; render();
        return WP.error('Niet juist voor de werkorder', WOERR[id], ctl.querySelector('[data-act="' + id + '"]'));
      }
    }

    function handler(e) {
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      var n = e.target.closest && e.target.closest('[data-act]');
      if (!n || !stage.contains(n)) return;
      if (e.type === 'keydown') e.preventDefault();
      act(n.getAttribute('data-act'), n);
    }
    stage.addEventListener('click', handler);
    stage.addEventListener('keydown', handler);
    setKnob('off'); render();
    return function cleanup() { timers.forEach(clearTimeout); stage.removeEventListener('click', handler); stage.removeEventListener('keydown', handler); };
  }
});
