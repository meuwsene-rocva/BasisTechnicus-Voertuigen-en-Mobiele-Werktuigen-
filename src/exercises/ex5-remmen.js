/* Oefening 5 – Remblokken vervangen & remschijf meten (B1-K1 Onderhoud · Remmen) */
window.EXERCISES.push({
  order: 5,
  slug: 'remmen',
  title: 'Remblokken vervangen & remschijf meten',
  level: 'Gevorderd',
  exam: false,
  kd: 'B1-K1 Onderhoud · Remmen: slijtage meten, onderdelen inspecteren, remblokken vervangen',
  short: 'Inspecteer de schijfrem linksvoor, meet schijf en remblok met de schuifmaat en vervang de remblokken in de juiste volgorde.',
  intro: 'De auto staat op de hefbrug, het wiel <strong>linksvoor</strong> is eraf. Werk in drie fases: <strong>1</strong> inspecteer de <span class="term">remklauw</span> en remslang op gebreken, <strong>2</strong> meet de <span class="term">remschijf</span> en het remblok en beoordeel ze, <strong>3</strong> vervang de remblokken: kies gereedschap op de wagen en tik op het onderdeel.',
  firstHint: '<strong>Fase 1 – Inspectie.</strong> Bekijk de remklauw, de stofhoezen, de remslang en de remleiding. Tik op de <strong>2 onderdelen met een gebrek</strong>. Let op: niet alles is kapot.',
  terms: [
    ['Remklauw (zwevend)', 'Huis met de remzuiger. Schuift op geleidepennen in de klauwdrager en drukt beide remblokken tegen de schijf.'],
    ['Klauwdrager', 'Vaste beugel aan de fusee. Hierin glijden de remblokken (glijvlakken) en zitten de geleidepennen.'],
    ['MIN TH', 'Minimum thickness: de kleinste toegestane dikte van de remschijf, ingeslagen op de schijf. Eronder = afkeuren.'],
    ['Frictiemateriaal', 'De remvoering op het blok. Je meet alleen dit materiaal, níet de stalen rugplaat.'],
    ['Opstaande rand', 'Ongesleten rand (vaak roest) aan de buitenkant van de schijf. Daar meten geeft een te dikke waarde.'],
    ['Remmenvet', 'Speciaal (keramisch/siliconen) vet voor geleidepennen; tast rubber niet aan. Kopervet is hier niet toegestaan.'],
    ['Aanhaalmoment', 'Voorgeschreven aandraaikracht in Nm. Je zet het met een momentsleutel.']
  ],
  steps: [
    { id: 'insp', label: 'Klauw, stofhoezen en remslang inspecteren' },
    { id: 'schijf', label: 'Remschijfdikte meten en beoordelen' },
    { id: 'blok', label: 'Remblok meten en beoordelen' },
    { id: 'niveau', label: 'Remvloeistofniveau controleren' },
    { id: 'demont', label: 'Klauw los, ophangen, oude blokken uit' },
    { id: 'reinig', label: 'Glijvlakken reinigen, pennen smeren' },
    { id: 'monteer', label: 'Zuiger terug, nieuwe blokken, klauw op moment' },
    { id: 'as', label: 'Andere kant van de as ook doen' },
    { id: 'afrond', label: 'Pedaal op druk, eindcontrole, werkorder' }
  ],
  mount: function (stage, WP) {
    var CX = 265, CY = 290, RAD = Math.PI / 180;
    var HANG = { dx: -145, dy: -80 };          // klauw-positie aan de S-haak
    var BRK = [425, 125];                      // bevestiging remslang/remleiding
    function f1(n) { return (+n).toFixed(1); }
    function lbl(x, y, t, anchor, id) {
      return '<text ' + (id ? 'id="' + id + '" ' : '') + 'x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" font-size="15" font-weight="700" fill="#1B1918" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">' + t + '</text>';
    }
    function tapG(act, aria, inner, extra) {
      return '<g class="tap" data-act="' + act + '" role="button" tabindex="0" aria-label="' + aria + '"' + (extra || '') + '>' + inner + '</g>';
    }
    // ringsegment rechts van het midden (remblok in zijaanzicht)
    function seg(r1, r2, a) {
      var s = Math.sin(a * RAD), c = Math.cos(a * RAD);
      return 'M' + f1(CX + r2 * c) + ' ' + f1(CY - r2 * s) + ' A' + r2 + ' ' + r2 + ' 0 0 1 ' + f1(CX + r2 * c) + ' ' + f1(CY + r2 * s) +
        ' L' + f1(CX + r1 * c) + ' ' + f1(CY + r1 * s) + ' A' + r1 + ' ' + r1 + ' 0 0 0 ' + f1(CX + r1 * c) + ' ' + f1(CY - r1 * s) + ' Z';
    }
    // wielboutgaten + naaf
    var holes = '';
    for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; holes += '<circle cx="' + f1(CX + 50 * Math.cos(a)) + '" cy="' + f1(CY + 50 * Math.sin(a)) + '" r="9" fill="#24272b" stroke="#9aa1a8" stroke-width="2"/>'; }
    // slijtgroeven op het wrijvingsvlak
    var grooves = '';
    [104, 113, 124, 133, 142, 150].forEach(function (r, k) { grooves += '<circle cx="' + CX + '" cy="' + CY + '" r="' + r + '" fill="none" stroke="' + (k % 2 ? '#98a0a7' : '#d3d7db') + '" stroke-width="1.3" opacity=".85"/>'; });
    // roestrand (opstaande rand) met textuur
    var rust = '';
    for (var k2 = 0; k2 < 72; k2++) { var b = k2 * 5 * RAD; rust += '<line x1="' + f1(CX + 158 * Math.cos(b)) + '" y1="' + f1(CY + 158 * Math.sin(b)) + '" x2="' + f1(CX + 165 * Math.cos(b)) + '" y2="' + f1(CY + 165 * Math.sin(b)) + '" stroke="' + (k2 % 3 ? '#7b4a2a' : '#a8683b') + '" stroke-width="2"/>'; }
    // veerpoot-spiraalveer
    var coil = '';
    for (var y = 14; y <= 92; y += 13) coil += '<path d="M222 ' + y + ' Q265 ' + (y - 9) + ' 308 ' + (y + 4) + '" fill="none" stroke="#b30e28" stroke-width="9" stroke-linecap="round"/><path d="M226 ' + (y + 1) + ' Q265 ' + (y - 7) + ' 304 ' + (y + 4) + '" fill="none" stroke="#e8455c" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>';
    // wandtegels
    var wall = '';
    for (var tx = 0; tx < 960; tx += 48) for (var ty = 0; ty < 528; ty += 48) wall += '<rect x="' + tx + '" y="' + ty + '" width="48" height="48" fill="none" stroke="#d5d9de" stroke-width="1"/>';
    // gereedschap op de wagen
    var TOOLS = [
      ['ratel', 'Ratel + dop', '<rect x="-38" y="-4" width="58" height="8" rx="4" fill="#6b7178"/><circle cx="26" cy="0" r="11" fill="#b4bac0" stroke="#4b5055" stroke-width="2"/><rect x="-50" y="-6" width="20" height="12" rx="5" fill="#ED1A3B"/><rect x="20" y="8" width="12" height="12" rx="2" fill="#9aa1a8" stroke="#4b5055"/>'],
      ['spuit', 'Afzuigspuit', '<rect x="-26" y="-8" width="42" height="16" rx="3" fill="#eaf3fb" stroke="#7a8a99" stroke-width="2"/><rect x="16" y="-2" width="24" height="4" fill="#7a8a99"/><rect x="-42" y="-2" width="16" height="4" fill="#7a8a99"/><rect x="-48" y="-9" width="6" height="18" rx="2" fill="#555"/><rect x="-23" y="-5" width="20" height="10" fill="#d9a400" opacity=".75"/>'],
      ['reiniger', 'Remreiniger', '<rect x="-40" y="-16" width="22" height="34" rx="4" fill="#1f5fa8"/><rect x="-35" y="-23" width="12" height="8" fill="#333"/><rect x="-38" y="-5" width="18" height="7" fill="#fff"/><rect x="-8" y="-2" width="38" height="6" rx="3" fill="#a0522d"/><rect x="26" y="-9" width="16" height="20" rx="2" fill="#333"/><path d="M28 11 v5 M32 11 v5 M36 11 v5 M40 11 v5" stroke="#777" stroke-width="1.5"/>'],
      ['perslucht', 'Perslucht', '<path d="M-36 -9 h44 l10 6 h14 v5 h-14 l-10 2 h-20 l-6 18 h-11 l4 -18 h-11 z" fill="#2563eb"/><rect x="-46" y="-5" width="10" height="7" fill="#333"/>'],
      ['remvet', 'Remmenvet', '<rect x="-34" y="-10" width="52" height="20" rx="4" fill="#f4f4f4" stroke="#12805C" stroke-width="2"/><rect x="18" y="-4" width="14" height="8" fill="#12805C"/><text x="-8" y="5" font-size="11" text-anchor="middle" fill="#12805C" font-weight="700">KERAM</text>'],
      ['kopervet', 'Kopervet', '<rect x="-34" y="-10" width="52" height="20" rx="4" fill="#c46a2d"/><rect x="18" y="-4" width="14" height="8" fill="#7a3d13"/><text x="-8" y="5" font-size="11" text-anchor="middle" fill="#fff" font-weight="700">Cu</text>'],
      ['terug', 'Terugdrukker', '<path d="M-30 -15 h30 v30 h-30" fill="none" stroke="#4b5055" stroke-width="6"/><rect x="-30" y="-3" width="52" height="6" fill="#9aa1a8"/><rect x="22" y="-10" width="7" height="20" fill="#ED1A3B"/>'],
      ['blokken', 'Nieuwe blokken', '<rect x="-40" y="-15" width="66" height="30" rx="3" fill="#f59e0b"/><rect x="-34" y="-9" width="54" height="7" fill="#fff"/><path d="M-30 6 h20 M-2 6 h20" stroke="#1B1918" stroke-width="2"/>'],
      ['moment', 'Momentsleutel', '<rect x="-48" y="-4" width="78" height="8" rx="4" fill="#7c8288"/><rect x="-48" y="-6" width="26" height="12" rx="5" fill="#1B1918"/><circle cx="34" cy="0" r="9" fill="#b4bac0" stroke="#4b5055" stroke-width="2"/><rect x="-14" y="-6" width="14" height="12" fill="#f5c400"/>'],
      ['schuif', 'Schuifmaat', '<rect x="-46" y="-4" width="90" height="8" fill="#c9ced3" stroke="#7a8288"/><path d="M-46 -4 v18 h6 v-18 M-22 -4 v18 h6 v-18" fill="#9aa1a8" stroke="#7a8288"/><rect x="-26" y="-13" width="26" height="10" fill="#1B1918"/>']
    ];
    var toolTiles = '';
    TOOLS.forEach(function (t, k) {
      var x = k % 2 ? 798 : 644, y = 232 + Math.floor(k / 2) * 72;
      toolTiles += tapG('t-' + t[0], 'Gereedschap: ' + t[1],
        '<rect class="tile-bg" x="' + x + '" y="' + y + '" width="146" height="66" rx="8" fill="#f7f8fa" stroke="#c3c6cf" stroke-width="2"/>' +
        '<g transform="translate(' + (x + 73) + ',' + (y + 24) + ')">' + t[2] + '</g>' +
        '<text x="' + (x + 73) + '" y="' + (y + 58) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#1B1918">' + t[1] + '</text>');
    });

    var archPath = 'M479 455 A270 270 0 1 0 51 455 Z';
    stage.innerHTML =
      '<div id="p5">' +
      '<svg viewBox="0 0 960 600" class="w-full h-auto block" role="img" aria-label="Auto op de hefbrug: wielnaaf linksvoor met schijfrem, remvloeistofreservoir en gereedschapswagen">' +
      '<defs>' +
      '<radialGradient id="p5gDisc" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#eef0f2"/><stop offset=".65" stop-color="#bfc5ca"/><stop offset="1" stop-color="#8e959c"/></radialGradient>' +
      '<radialGradient id="p5gHat" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#858b92"/><stop offset="1" stop-color="#3b4046"/></radialGradient>' +
      '<linearGradient id="p5gCal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f04a60"/><stop offset=".55" stop-color="#cf1834"/><stop offset="1" stop-color="#8f0b21"/></linearGradient>' +
      '<linearGradient id="p5gBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d8fb5"/><stop offset=".45" stop-color="#3f6590"/><stop offset="1" stop-color="#26405f"/></linearGradient>' +
      '<radialGradient id="p5gLiner" cx="50%" cy="60%" r="60%"><stop offset="0" stop-color="#3a3e43"/><stop offset="1" stop-color="#16181a"/></radialGradient>' +
      '<linearGradient id="p5gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7afb6"/><stop offset="1" stop-color="#7f8890"/></linearGradient>' +
      '<linearGradient id="p5gIron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a7077"/><stop offset="1" stop-color="#363a3f"/></linearGradient>' +
      '<linearGradient id="p5gSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e9ec"/><stop offset="1" stop-color="#8d949b"/></linearGradient>' +
      '<linearGradient id="p5gBay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f45"/><stop offset="1" stop-color="#1f2226"/></linearGradient>' +
      '<linearGradient id="p5gCart" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d4122f"/><stop offset="1" stop-color="#a50f26"/></linearGradient>' +
      '<filter id="p5shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="4" stdDeviation="4" flood-color="#000" flood-opacity=".35"/></filter>' +
      '<path id="p5arc" d="M' + (CX - 70) + ' ' + CY + ' A70 70 0 0 1 ' + (CX + 70) + ' ' + CY + '"/>' +
      '</defs>' +
      // werkplaats: wand + epoxyvloer
      '<rect width="960" height="600" fill="#eceef1"/>' + wall +
      '<rect x="0" y="520" width="960" height="80" fill="url(#p5gFloor)"/><rect x="0" y="520" width="960" height="3" fill="#6b737b"/>' +
      '<rect x="0" y="566" width="960" height="10" fill="#f5c400"/>' +
      // wielkast (binnenscherm)
      '<path d="' + archPath + '" fill="url(#p5gLiner)"/>' +
      '<path d="M90 230 Q265 40 440 230 M70 300 Q265 80 460 300 M110 170 Q265 10 420 170" fill="none" stroke="#2b2e32" stroke-width="3" opacity=".8"/>' +
      // veerpoot met spiraalveer
      '<rect x="248" y="0" width="34" height="170" fill="url(#p5gIron)"/><rect x="256" y="0" width="18" height="170" fill="#9aa1a8" opacity=".35"/>' +
      '<ellipse cx="265" cy="6" rx="48" ry="7" fill="#4a4f55"/>' + coil +
      '<ellipse cx="265" cy="104" rx="50" ry="9" fill="#52575d" stroke="#2f3337" stroke-width="2"/>' +
      // stalen remleiding (tikbaar)
      tapG('p-leiding', 'Stalen remleiding', '<rect class="hit" x="372" y="52" width="66" height="56"/><path d="M' + BRK[0] + ' ' + BRK[1] + ' Q418 78 384 62 T330 44" fill="none" stroke="#c9ced3" stroke-width="5" stroke-linecap="round"/><path d="M' + BRK[0] + ' ' + BRK[1] + ' Q418 78 384 62 T330 44" fill="none" stroke="#fff" stroke-width="1.5" opacity=".6"/><rect x="376" y="56" width="10" height="12" rx="2" fill="#2b2e32" transform="rotate(25 381 62)"/>') +
      // carrosserie met wielkastopening
      '<path d="M0 0 H626 V455 H479 A270 270 0 1 0 51 455 H0 Z" fill="url(#p5gBody)"/>' +
      '<path d="M479 455 A270 270 0 1 0 51 455" fill="none" stroke="#15171a" stroke-width="12"/>' +
      '<path d="M0 455 H51 M479 455 H626" stroke="#15171a" stroke-width="12"/>' +
      '<rect x="0" y="455" width="626" height="16" fill="#1d2024"/>' +
      '<path d="M590 0 V455" stroke="#203750" stroke-width="3"/><path d="M594 0 V455" stroke="#7b9cc0" stroke-width="1" opacity=".6"/>' +
      '<rect x="604" y="230" width="18" height="8" rx="3" fill="#203750"/>' +
      '<ellipse cx="548" cy="120" rx="16" ry="6" fill="#f59e0b" stroke="#a35f00" stroke-width="1.5"/>' +
      // hefbrug: draagarm + opnameschotel onder de dorpel
      '<path d="M505 478 h78 l43 30 v14 h-121 z" fill="#f5c400" stroke="#b38f00" stroke-width="2"/><rect x="512" y="470" width="64" height="10" rx="3" fill="#202326"/>' +
      '<path d="M505 492 h121" stroke="#b38f00" stroke-width="2"/>' +
      // onderste draagarm achter de schijf
      '<path d="M250 400 L470 448 L470 470 L250 430 Z" fill="#3b3f44"/><circle cx="470" cy="459" r="14" fill="#2a2d31" stroke="#5a5f65" stroke-width="3"/>' +
      // remschijf (geventileerd) met opstaande roestrand
      '<g filter="url(#p5shadow)"><circle cx="' + CX + '" cy="' + CY + '" r="166" fill="#5e4636"/></g>' +
      '<circle cx="' + CX + '" cy="' + CY + '" r="158" fill="url(#p5gDisc)"/>' + grooves + rust +
      '<circle cx="' + CX + '" cy="' + CY + '" r="96" fill="#6a7077" stroke="#4a4f55" stroke-width="2"/>' +
      '<circle cx="' + CX + '" cy="' + CY + '" r="88" fill="url(#p5gHat)"/>' + holes +
      '<circle cx="' + CX + '" cy="' + CY + '" r="23" fill="#1e2124" stroke="#a7aeb5" stroke-width="3"/><circle cx="' + CX + '" cy="' + CY + '" r="12" fill="#3b4046"/>' +
      '<text font-size="15" font-weight="800" fill="#f2f2f2" letter-spacing="1"><textPath href="#p5arc" startOffset="50%" text-anchor="middle">MIN TH 22 mm</textPath></text>' +
      // klauwdrager met glijvlakken (tikvlak)
      tapG('p-drager', 'Klauwdrager met glijvlakken', '<rect class="hit" x="355" y="164" width="172" height="252"/>' +
        '<path d="M360 168 H500 Q522 168 522 190 V390 Q522 412 500 412 H360 V384 H470 V196 H360 Z" fill="url(#p5gIron)" stroke="#2a2d31" stroke-width="2"/>' +
        '<rect id="p5glij1" x="368" y="194" width="74" height="7" rx="2" fill="#8a5a3a"/><rect id="p5glij2" x="368" y="379" width="74" height="7" rx="2" fill="#8a5a3a"/>') +
      // geleidepennen met stofhoezen
      tapG('p-pennen', 'Geleidepen met stofhoes boven', '<rect class="hit" x="470" y="208" width="52" height="48"/><rect x="474" y="221" width="40" height="22" rx="6" fill="#202224"/><path d="M482 221 v22 M490 221 v22 M498 221 v22 M506 221 v22" stroke="#4a4e52" stroke-width="2"/>') +
      tapG('p-pennen', 'Geleidepen met stofhoes onder', '<rect class="hit" x="470" y="324" width="52" height="48"/><rect x="474" y="337" width="40" height="22" rx="6" fill="#202224"/><path d="M482 337 v22 M490 337 v22 M498 337 v22 M506 337 v22" stroke="#4a4e52" stroke-width="2"/>') +
      // klauwbouten
      tapG('p-bouten', 'Klauwbout boven', '<rect class="hit" x="472" y="159" width="50" height="46"/><path d="M487 176 l10 -6 l10 6 v12 l-10 6 l-10 -6 z" fill="url(#p5gSteel)" stroke="#4b5055" stroke-width="2"/><circle cx="497" cy="182" r="3" fill="#6b7178"/>') +
      tapG('p-bouten', 'Klauwbout onder', '<rect class="hit" x="472" y="375" width="50" height="46"/><path d="M487 392 l10 -6 l10 6 v12 l-10 6 l-10 -6 z" fill="url(#p5gSteel)" stroke="#4b5055" stroke-width="2"/><circle cx="497" cy="398" r="3" fill="#6b7178"/>') +
      // remblokken (buitenblok zichtbaar zodra de klauw weg is)
      '<g id="p5pads">' + tapG('p-blokken', 'Remblokken', '<rect class="hit" x="340" y="200" width="96" height="180"/><path d="' + seg(96, 162, 33) + '" fill="#6c7176" stroke="#43474c" stroke-width="2"/><path id="p5fric" d="' + seg(102, 156, 29) + '" fill="#3a3330"/><path d="M432 215 l10 -8 M432 365 l10 8" stroke="#c0c5ca" stroke-width="3"/>') + '</g>' +
      // zwevende remklauw (beweegt als geheel)
      '<g id="p5calg">' +
      tapG('p-klauw', 'Remklauw', '<rect class="hit" x="340" y="196" width="130" height="190"/>' +
        '<g filter="url(#p5shadow)"><path d="M360 200 h93 q15 0 15 15 v150 q0 15 -15 15 h-93 q-15 0 -15 -15 v-150 q0 -15 15 -15 z" fill="url(#p5gCal)" stroke="#7d0a1c" stroke-width="2"/></g>' +
        '<rect x="356" y="214" width="20" height="152" rx="8" fill="#a50f26" opacity=".55"/><path d="M386 214 v152" stroke="#f47a8a" stroke-width="2" opacity=".5"/>' +
        '<rect x="434" y="190" width="16" height="14" rx="3" fill="url(#p5gSteel)" stroke="#555" stroke-width="1.5"/><rect x="452" y="194" width="9" height="12" rx="2" fill="#9aa1a8" stroke="#555"/>' +
        '<rect id="p5piston" x="466" y="274" width="24" height="32" rx="3" fill="url(#p5gSteel)" stroke="#6b7178" stroke-width="1.5"/>' +
        '<text id="p5calTxt" x="399" y="296" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">Remklauw</text>') +
      '<g id="p5clamp" opacity="0"><path d="M444 258 h58 v64 h-58" fill="none" stroke="#4b5055" stroke-width="8" stroke-linejoin="round"/><rect x="490" y="284" width="30" height="12" fill="#9aa1a8" stroke="#4b5055"/><rect x="518" y="276" width="10" height="28" rx="2" fill="#ED1A3B"/></g>' +
      tapG('p-stofhoes', 'Stofhoes rond de remzuiger', '<rect class="hit" x="450" y="266" width="50" height="48"/><rect x="464" y="268" width="18" height="44" rx="5" fill="#202224"/><path d="M464 278 h18 M464 290 h18 M464 302 h18" stroke="#45494d" stroke-width="2"/><path d="M470 270 l5 8 l-4 6 l6 7 l-3 6" stroke="#e7eaed" stroke-width="2.2" fill="none" stroke-linejoin="round"/>') +
      '</g>' +
      // remslang (flexibel) met uitstulping
      tapG('p-slang', 'Remslang', '<path id="p5hose" d="" fill="none" stroke="#151515" stroke-width="9" stroke-linecap="round"/><path id="p5hoseHi" d="" fill="none" stroke="#4a4e52" stroke-width="2" stroke-linecap="round"/><ellipse id="p5bulge" rx="10" ry="8" fill="#151515"/><rect id="p5bulgehit" class="hit" width="56" height="56"/>') +
      '<rect x="' + (BRK[0] - 10) + '" y="' + (BRK[1] - 8) + '" width="20" height="16" rx="3" fill="#7a8288" stroke="#3b3f44" stroke-width="1.5"/>' +
      // S-haak aan de veerschotel
      '<g id="p5hook" opacity="0"><path d="M256 102 a6 6 0 1 1 7 6 v10 a6 6 0 1 0 6 6" fill="none" stroke="#c9ced3" stroke-width="3.5" stroke-linecap="round"/></g>' +
      // schuifmaat op de schijf (fase 2)
      '<g id="p5sm" style="display:none"><rect x="-128" y="-62" width="132" height="12" fill="url(#p5gSteel)" stroke="#6b7178"/>' +
      '<path d="M-6 -62 h10 v62 l-6 -6 h-4 z" fill="#b4bac0" stroke="#4b5055" stroke-width="1.5"/><path id="p5smJaw" d="M-20 -50 h9 v46 l-5 -4 h-4 z" fill="#b4bac0" stroke="#4b5055" stroke-width="1.5"/>' +
      '<rect x="-102" y="-70" width="84" height="32" rx="5" fill="#1f2328"/><rect x="-96" y="-66" width="56" height="24" rx="3" fill="#cfe3c8"/>' +
      '<text id="p5smVal" x="-68" y="-48" text-anchor="middle" font-size="15" font-family="monospace" font-weight="700" fill="#1B1918">30,0</text></g>' +
      // labels
      '<g id="p5labels">' +
      lbl(442, 74, 'Remleiding', 'start', 'p5l-leid') + lbl(468, 160, 'Remslang', 'start', 'p5l-slang') +
      lbl(528, 187, 'Klauwbout', 'start') + lbl(528, 237, 'Geleidepen', 'start') +
      '<g id="p5l-hoes">' + lbl(528, 287, 'Stofhoes', 'start') + lbl(528, 305, 'zuiger', 'start') + '</g>' +
      lbl(CX, 503, 'Remschijf linksvoor (geventileerd)') +
      '</g>' +
      // inzet: onder de motorkap
      '<rect x="636" y="8" width="316" height="180" rx="10" fill="url(#p5gBay)" stroke="#1B1918" stroke-width="2"/>' +
      '<circle cx="900" cy="122" r="44" fill="#15171a" stroke="#3b4046" stroke-width="3"/><circle cx="900" cy="122" r="30" fill="none" stroke="#2b2e32" stroke-width="2"/>' +
      '<path d="M800 150 C830 150 840 124 856 122" fill="none" stroke="#111" stroke-width="7"/>' +
      '<text x="650" y="32" font-size="15" font-weight="700" fill="#fff">Motorkap: remvloeistof</text>' +
      tapG('p-reservoir', 'Remvloeistofreservoir', '<rect class="hit" x="680" y="38" width="170" height="140"/>' +
        '<rect x="728" y="40" width="44" height="14" rx="3" fill="#f5c400" stroke="#b38f00"/><path d="M734 44 h32 M734 49 h32" stroke="#b38f00" stroke-width="1.5"/>' +
        '<rect id="p5fluid" x="703" y="75" width="94" height="84" rx="9" fill="#d9a400" opacity=".8"/>' +
        '<rect x="700" y="54" width="100" height="108" rx="12" fill="#eef3f7" fill-opacity=".35" stroke="#dfe5ea" stroke-width="2.5"/>' +
        '<rect x="708" y="60" width="8" height="94" rx="4" fill="#fff" opacity=".35"/>' +
        '<line x1="700" y1="75" x2="806" y2="75" stroke="#fff" stroke-width="2"/><line x1="700" y1="125" x2="806" y2="125" stroke="#fff" stroke-width="2"/>' +
        '<text x="812" y="80" font-size="15" font-weight="700" fill="#fff">MAX</text><text x="812" y="130" font-size="15" font-weight="700" fill="#fff">MIN</text>') +
      // gereedschapswagen
      '<g filter="url(#p5shadow)"><rect x="636" y="198" width="316" height="402" rx="10" fill="url(#p5gCart)"/></g>' +
      '<rect x="636" y="198" width="316" height="10" rx="4" fill="#8f0b21"/>' +
      '<text x="794" y="224" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">Gereedschapswagen</text>' + toolTiles +
      '</svg>' +
      '<div id="p5-panel" class="mt-3"></div>' +
      '</div>' +
      '<style>' +
      '#p5 .p5bad{filter:drop-shadow(0 0 6px rgba(237,26,59,.95))}' +
      '#p5 .tile-sel .tile-bg{stroke:#ED1A3B;stroke-width:4;fill:#fff1f3}' +
      '#p5-panel .tile{min-height:56px}' +
      '#p5-panel .cbtn{min-width:72px;min-height:48px;font-size:1.1rem}' +
      '</style>';

    var $ = function (s) { return stage.querySelector(s); };
    var svg = stage.querySelector('svg');
    var panel = $('#p5-panel');
    var phase = 1, found = {}, tool = null, busy = false, raf = 0, timers = [];
    var cal = { dx: 0, dy: 0 }, task = 0, fluidTop = 75, piston = 24;
    var cVal = 30.0, measuredAt = null, schijfOk = false;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function anim(ms, step, done) {
      var t0 = null; busy = true;
      function f(ts) { if (t0 === null) t0 = ts; var p = Math.min(1, (ts - t0) / ms); step(p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2); if (p < 1) raf = requestAnimationFrame(f); else { raf = 0; busy = false; if (done) done(); } }
      raf = requestAnimationFrame(f);
    }
    function setFluid(top) { fluidTop = top; var f = $('#p5fluid'); f.setAttribute('y', top); f.setAttribute('height', 159 - top); }
    function fluidTo(top, ms, done) { var s = fluidTop; anim(ms, function (p) { setFluid(s + (top - s) * p); }, done); }
    function drawCal() {
      $('#p5calg').setAttribute('transform', 'translate(' + f1(cal.dx) + ',' + f1(cal.dy) + ')');
      // remslang: van de klauwaansluiting naar de bevestiging; hangt door als de klauw opgehangen is
      var x0 = 442 + cal.dx, y0 = 192 + cal.dy, h = -cal.dy / 80;
      var P = [[x0, y0], [x0 + 12 + 25 * h, y0 - 46 + 120 * h], [BRK[0] + 14 - 40 * h, BRK[1] + 40 + 30 * h], BRK];
      var d = 'M' + f1(x0) + ' ' + f1(y0) + ' C' + f1(P[1][0]) + ' ' + f1(P[1][1]) + ' ' + f1(P[2][0]) + ' ' + f1(P[2][1]) + ' ' + BRK[0] + ' ' + BRK[1];
      $('#p5hose').setAttribute('d', d); $('#p5hoseHi').setAttribute('d', d);
      var mx = 0, my = 0, w = [.125, .375, .375, .125];
      P.forEach(function (p, i) { mx += w[i] * p[0]; my += w[i] * p[1]; });
      $('#p5bulge').setAttribute('cx', f1(mx)); $('#p5bulge').setAttribute('cy', f1(my));
      $('#p5bulgehit').setAttribute('x', f1(mx - 28)); $('#p5bulgehit').setAttribute('y', f1(my - 28));
    }
    drawCal();
    function moveCal(tx, ty, done) { var sx = cal.dx, sy = cal.dy; anim(850, function (p) { cal.dx = sx + (tx - sx) * p; cal.dy = sy + (ty - sy) * p; drawCal(); }, done); }
    function bad(node) { var g = node && node.closest ? (node.closest('g.tap') || node) : null; if (!g) return; g.classList.add('p5bad'); later(function () { g.classList.remove('p5bad'); }, 1200); }
    function err(t, h, node) { WP.error(t, h, node); bad(node); }
    function mark(x, y) { var c = WP.svgEl('circle', { cx: x, cy: y, r: 30, fill: 'none', stroke: '#12805C', 'stroke-width': 4, class: 'done-mark' }); svg.insertBefore(c, $('#p5labels')); return c; }
    function tiles(arr, title, cols) {
      panel.innerHTML = '<div class="card p-3 border border-gray-200"><div class="font-extrabold mb-2">' + title + '</div><div class="grid gap-2 sm:grid-cols-' + (cols || Math.min(arr.length, 3)) + '">' +
        arr.map(function (a) { return '<button class="tile" data-act="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div></div>';
    }
    function showSm(x, val, wrong) {
      var g = $('#p5sm'); g.style.display = ''; g.setAttribute('transform', 'translate(' + x + ',' + CY + ')');
      $('#p5smVal').textContent = val.toFixed(1).replace('.', ',');
      $('#p5smJaw').setAttribute('fill', wrong ? '#f7b4bf' : '#b4bac0');
    }

    /* ---------- Fase 1: inspectie ---------- */
    function renderP1() { panel.innerHTML = '<div class="card p-3 border border-gray-200 text-[15px]"><strong>Fase 1 – Inspectie:</strong> tik in de tekening op de onderdelen met een gebrek. Gevonden: <strong id="p5cnt">' + Object.keys(found).length + '</strong> / 2</div>'; }
    function inspect(part, node) {
      if (part === 'stofhoes' || part === 'slang') {
        if (found[part]) return;
        found[part] = true;
        if (part === 'stofhoes') { mark(473, 290); WP.ok('Gebrek: stofhoes remzuiger gescheurd', 'Door de scheur komen vuil en water bij de zuiger. Gevolg: roest, een vastlopende zuiger en een rem die blijft aanlopen. Melden: klauw reviseren of vervangen.'); }
        else { mark(+$('#p5bulge').getAttribute('cx'), +$('#p5bulge').getAttribute('cy')); WP.ok('Gebrek: uitstulping in de remslang', 'De slang is inwendig beschadigd. Onder remdruk kan hij scheuren → remuitval. Direct vervangen (APK-afkeur).'); }
        renderP1();
        if (found.stofhoes && found.slang) {
          WP.completeStep('insp'); phase = 2;
          later(function () { WP.ok('Inspectie klaar: 2 gebreken gevonden', 'Noteer ze voor de werkorder. <strong>Volgende:</strong> meet de remschijf. Kies eerst wáár je de schuifmaat zet.'); renderP2(); }, 900);
        }
      } else if (part === 'pennen') err('Geen gebrek', 'De stofhoezen van de geleidepennen zijn heel en de pennen schuiven soepel. Kijk goed naar het rubber rond de <strong>remzuiger</strong> en naar de <strong>remslang</strong>.', node);
      else if (part === 'leiding') err('Geen gebrek', 'De stalen remleiding is droog, zonder roest of vloeistofsporen. Zoek verder: scheurtjes, uitstulpingen of knikken.', node);
      else WP.info('Kijk goed', 'Dit onderdeel is in orde. Controleer vooral de stofhoezen (zuiger en geleidepennen), de remslang en de remleiding.');
    }

    /* ---------- Fase 2: meten ---------- */
    function caliperSvg(val) {
      var gap = 40 + (val - 20) * 8;
      return '<svg viewBox="0 0 520 110" class="w-full h-auto block max-w-[520px]" aria-hidden="true">' +
        '<rect x="0" y="0" width="520" height="110" fill="#f4f5f7"/>' +
        '<rect x="30" y="64" width="470" height="18" fill="#c9ced3" stroke="#7a8288"/>' +
        Array.apply(null, Array(46)).map(function (_, i) { return '<line x1="' + (40 + i * 10) + '" y1="64" x2="' + (40 + i * 10) + '" y2="' + (i % 5 ? 71 : 76) + '" stroke="#333"/>'; }).join('') +
        '<path d="M30 64 v-50 h14 v50" fill="#9aa1a8" stroke="#555"/>' +
        '<rect x="44" y="18" width="' + Math.max(0, gap - 2) + '" height="40" fill="url(#p5pDisc)"/>' +
        '<defs><linearGradient id="p5pDisc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e959c"/><stop offset=".5" stop-color="#d3d7db"/><stop offset="1" stop-color="#8e959c"/></linearGradient></defs>' +
        '<g transform="translate(' + (44 + gap) + ',0)"><path d="M0 64 v-50 h14 v50" fill="#9aa1a8" stroke="#555"/><rect x="14" y="52" width="130" height="44" rx="6" fill="#1f2328"/><rect x="24" y="58" width="90" height="30" rx="3" fill="#cfe3c8"/><text x="69" y="81" text-anchor="middle" font-size="20" font-family="monospace" font-weight="700" fill="#1B1918">' + val.toFixed(1).replace('.', ',') + '</text><text x="120" y="81" font-size="15" fill="#fff">mm</text></g>' +
        '</svg>';
    }
    function renderP2() {
      if (!measuredAt) {
        tiles([['m-rand', 'Schuifmaat op de <strong>buitenste rand</strong> van de schijf'], ['m-vlak', 'Schuifmaat op het <strong>wrijvingsvlak</strong> (waar het blok loopt)']], 'Fase 2 – Waar meet je de remschijfdikte?');
        return;
      }
      var touch = cVal <= 21.41;
      panel.innerHTML = '<div class="card p-3 border border-gray-200"><div class="font-extrabold mb-1">' + (touch ? 'Bekken liggen aan – lees af en beoordeel' : 'Schuif de bekken dicht tot ze tegen de schijf liggen') + '</div>' +
        '<div class="text-sm text-gray-600 mb-2">Gemeten op het wrijvingsvlak · ingeslagen op de schijf: <strong>MIN TH 22 mm</strong></div>' + caliperSvg(cVal) +
        '<div class="flex flex-wrap gap-2 mt-2"><button class="btn btn-ghost cbtn" data-act="c-m1">− 1 mm</button><button class="btn btn-ghost cbtn" data-act="c-m01">− 0,1</button><button class="btn btn-ghost cbtn" data-act="c-p01">+ 0,1</button><button class="btn btn-ghost cbtn" data-act="c-p1">+ 1 mm</button>' +
        (touch ? '<span class="self-center font-bold text-[#12805C]">✔ Aflezen: 21,4 mm</span>' : '') + '</div>' +
        (touch && !schijfOk ? '<div class="font-extrabold mt-3 mb-2">Jouw oordeel over de remschijf?</div><div class="grid gap-2 sm:grid-cols-3">' +
          '<button class="tile" data-act="j-goed">Goedkeuren: 21,4 mm is net genoeg</button><button class="tile" data-act="j-een">Afkeuren: alleen deze schijf LV vervangen</button><button class="tile" data-act="j-beide">Afkeuren: beide schijven op de vooras vervangen</button></div>' : '') + '</div>';
    }
    function renderBlok() {
      panel.innerHTML = '<div class="card p-3 border border-gray-200"><div class="font-extrabold mb-1">Remblok binnen – gemeten met de schuifmaat</div>' +
        '<svg viewBox="0 0 520 140" class="w-full h-auto block max-w-[520px]" aria-hidden="true"><rect width="520" height="140" fill="#f4f5f7"/>' +
        '<rect x="110" y="40" width="100" height="62" fill="#6c7176"/><rect x="210" y="40" width="50" height="62" fill="#3a3330"/>' +
        '<text x="160" y="77" text-anchor="middle" font-size="15" fill="#fff" font-weight="700">rugplaat</text><text x="235" y="77" text-anchor="middle" font-size="15" fill="#fff" font-weight="700" transform="rotate(-90 235 72)">frictie</text>' +
        '<path d="M110 32 v-14 M260 32 v-14 M110 24 h150" stroke="#1B1918" stroke-width="2"/><text x="185" y="15" text-anchor="middle" font-size="15" font-weight="700">totaal 7,5 mm</text>' +
        '<path d="M110 108 v10 M210 108 v10 M110 113 h100" stroke="#1B1918" stroke-width="2"/><text x="160" y="134" text-anchor="middle" font-size="15">rugplaat 5,0 mm</text>' +
        '<text x="290" y="62" font-size="15" fill="#1B1918">Norm: vervangen bij</text><text x="290" y="84" font-size="15" fill="#1B1918" font-weight="700">±2–3 mm frictiemateriaal</text></svg>' +
        '<div class="font-extrabold mt-2 mb-2">Hoeveel frictiemateriaal is er nog, en wat doe je?</div><div class="grid gap-2 sm:grid-cols-3">' +
        '<button class="tile" data-act="b-75">7,5 mm – nog ruim voldoende</button><button class="tile" data-act="b-25ok">2,5 mm – mag nog tot de volgende beurt</button><button class="tile" data-act="b-25">2,5 mm – vervangen (per as)</button></div></div>';
    }
    function phase2(a, node) {
      if (a === 'm-rand') {
        showSm(CX - 161, 22.6, true); later(function () { if (!measuredAt) $('#p5sm').style.display = 'none'; }, 1600);
        return err('Verkeerde meetplek', 'Op de buitenste rand is de schijf <strong>niet gesleten</strong>: daar zit een opstaande (roest)rand. Je meet dan te dik, bijvoorbeeld 22,6 mm, en keurt een versleten schijf ten onrechte goed. Meet op het wrijvingsvlak, op meerdere punten rondom.', node);
      }
      if (a === 'm-vlak') { measuredAt = 'vlak'; showSm(CX - 128, cVal); WP.ok('Goede meetplek', 'Op het wrijvingsvlak meet je de echte restdikte. Zet de bekken net binnen de opstaande rand. <strong>Volgende:</strong> schuif de bekken dicht.'); return renderP2(); }
      if (a.indexOf('c-') === 0) {
        if (schijfOk || !measuredAt) return;
        var d = { 'c-m1': -1, 'c-m01': -.1, 'c-p01': .1, 'c-p1': 1 }[a];
        cVal = Math.min(30, Math.max(21.4, Math.round((cVal + d) * 10) / 10)); WP.sound.click(); showSm(CX - 128, cVal); return renderP2();
      }
      if (!schijfOk && cVal <= 21.41) {
        if (a === 'j-goed') return err('Onveilig: schijf is te dun', '21,4 mm is <strong>kleiner</strong> dan MIN TH 22 mm. Een te dunne schijf wordt sneller heet, kan scheuren en de remweg wordt langer. Afkeuren!', node);
        if (a === 'j-een') return err('Altijd per as', 'Schijven (en blokken) vervang je altijd <strong>per as</strong>: links en rechts tegelijk. Anders remt de auto ongelijk en trekt hij scheef bij het remmen.', node);
        if (a === 'j-beide') { schijfOk = true; WP.completeStep('schijf'); WP.ok('Juist: schijven afkeuren', '21,4 mm &lt; 22 mm (MIN TH) → beide remschijven van de vooras vervangen. <strong>Volgende:</strong> beoordeel het remblok.'); return later(renderBlok, 700); }
      }
      if (!schijfOk) return;
      if (a === 'b-75') return err('Rugplaat telt niet mee', '7,5 mm is de dikte <strong>inclusief de stalen rugplaat</strong>. Je meet alleen het frictiemateriaal: 7,5 − 5,0 = 2,5 mm.', node);
      if (a === 'b-25ok') return err('Te weinig remvoering', 'Bij 2,5 mm adviseer je al vervangen (norm ±2–3 mm). Wacht je langer, dan schuurt de rugplaat over de schijf en neemt de remwerking af.', node);
      if (a === 'b-25') {
        WP.completeStep('blok'); phase = 3;
        $('#p5sm').style.display = 'none';
        WP.$all('.done-mark', svg).forEach(function (n) { n.remove(); });
        $('#p5l-hoes').style.opacity = 0;
        WP.ok('Juist: blokken vervangen', '2,5 mm frictiemateriaal → vervangen, per as. <strong>Fase 3:</strong> kies gereedschap op de wagen en tik op het onderdeel. Eerste stap: kijk onder de motorkap naar het <strong>remvloeistofniveau</strong>.');
        renderP3();
      }
    }

    /* ---------- Fase 3: stappenplan ---------- */
    var TN = { ratel: 'Ratel + dop', spuit: 'Afzuigspuit', reiniger: 'Remmenreiniger + borstel', perslucht: 'Persluchtpistool', remvet: 'Remmenvet (keramisch)', kopervet: 'Kopervet', terug: 'Zuigerterugdrukker', blokken: 'Nieuwe remblokken + veertjes', moment: 'Momentsleutel', schuif: 'Schuifmaat' };
    var T = [
      { part: 'reservoir', tool: 'spuit', hint: 'Controleer het remvloeistofniveau onder de motorkap.', step: 'niveau',
        ok: ['Niveau stond op MAX', 'Bij het terugdrukken van de zuiger stroomt vloeistof terug naar het reservoir. Op MAX loopt het dan over: remvloeistof tast lak aan. Je zuigt een klein beetje af. <strong>Volgende:</strong> draai de klauwbouten los.'],
        wrong: { perslucht: 'Perslucht hoort niet bij remvloeistof.' } },
      { part: 'bouten', tool: 'ratel', hint: 'Draai de twee klauwbouten los.',
        ok: ['Klauwbouten los', 'De klauw zit nu alleen nog vast aan de remslang. <strong>Volgende:</strong> waar laat je de klauw?'] },
      { panel: 'hang' },
      { part: 'blokken', tool: '*', hint: 'Haal de oude remblokken uit de klauwdrager (met de hand).', step: 'demont',
        ok: ['Oude blokken eruit', 'Leg ze in montagevolgorde neer: <strong>binnenblok</strong> (met slijtagesensor/veer) en <strong>buitenblok</strong>. Zo zet je de nieuwe blokken op de juiste plek. <strong>Volgende:</strong> reinig de glijvlakken van de klauwdrager.'] },
      { part: 'drager', tool: 'reiniger', hint: 'Reinig de glijvlakken in de klauwdrager.',
        ok: ['Glijvlakken schoon', 'Remmenreiniger en borstel halen roest en remstof weg, zonder olie achter te laten. <strong>Volgende:</strong> smeer de geleidepennen.'],
        wrong: { perslucht: 'Met perslucht blaas je <strong>remstof</strong> de lucht in: dat adem je in en het is schadelijk voor je longen. Ook kan olie uit de persluchtleiding op het frictiemateriaal komen. Gebruik remmenreiniger en een borstel.', remvet: 'Eerst schoonmaken, pas daarna smeren. Vet op vuil wordt slijppasta.' } },
      { part: 'pennen', tool: 'remvet', hint: 'Smeer de geleidepennen.', step: 'reinig',
        ok: ['Pennen gesmeerd', 'Het voorgeschreven remmenvet (keramisch/siliconen) laat de klauw soepel schuiven en tast de rubber stofhoezen niet aan. <strong>Volgende:</strong> druk de remzuiger terug.'],
        wrong: { kopervet: '<strong>Kopervet</strong> is niet toegestaan op moderne geleidepennen: het kan de rubber hoezen laten zwellen, waardoor de pen vastloopt. Gebruik het voorgeschreven remmenvet.', reiniger: 'De pennen zijn al schoon. Nu moet er juist smering op.' } },
      { part: 'klauw', tool: 'terug', hint: 'Druk de remzuiger in de klauw terug.',
        ok: ['Zuiger terug', 'Rustig en recht terugdrukken, anders beschadig je zuiger en afdichting. Kijk naar het reservoir: het niveau is gestegen. <strong>Volgende:</strong> plaats de nieuwe blokken.'],
        wrong: { ratel: 'Met een ratel of schroevendraaier wrikken beschadigt de zuiger en de afdichting. Gebruik een terugdrukker.' } },
      { part: 'drager', tool: 'blokken', hint: 'Plaats de nieuwe remblokken met veertjes in de drager.',
        ok: ['Nieuwe blokken geplaatst', 'Nieuwe veertjes/clips horen erbij, sensorblok weer aan de binnenkant. <strong>Volgende:</strong> monteer de klauw.'] },
      { part: 'klauw', tool: 'moment', hint: 'Monteer de klauw en zet de klauwbouten vast.', step: 'monteer',
        ok: ['Klauw gemonteerd', 'Klauwbouten op het voorgeschreven aanhaalmoment (bijv. 28 Nm, volg fabrieksvoorschrift; nieuwe bouten als dat voorgeschreven is). <strong>Volgende:</strong> en de andere kant?'],
        wrong: { ratel: 'Op gevoel vastdraaien kan te los (klauw komt los = levensgevaarlijk) of te vast (schroefdraad beschadigt) zijn. Gebruik de momentsleutel.' } },
      { panel: 'as' }, { panel: 'eind' }, { panel: 'wo' }
    ];
    function renderP3() {
      var t = T[task];
      if (!t) return;
      if (t.panel === 'hang') return tiles([['h-haak', 'Klauw ophangen aan een <strong>S-haak</strong> aan de veerpoot'], ['h-slang', 'Klauw laten hangen aan de <strong>remslang</strong>']], 'De klauw is los. Wat doe je ermee?');
      if (t.panel === 'as') return tiles([['z-ja', 'Ook <strong>rechtsvoor</strong>: schijf en blokken op dezelfde manier vervangen'], ['z-nee', 'Rechtsvoor overslaan: die kant remt nog goed']], 'Linksvoor is klaar. En de andere kant?');
      if (t.panel === 'eind') return tiles([['e-pomp', 'Rempedaal op druk pompen, vloeistofniveau checken, proefrit'], ['e-weg', 'Auto van de brug en direct naar buiten rijden']], 'Wielen gemonteerd en nagetrokken. Wat nu?');
      if (t.panel === 'wo') return tiles(WP.shuffle([
        ['w-ok', 'VA: schijf LV 21,4 mm (MIN 22), blok 2,5 mm → schijven + blokken VA vervangen, klauwbouten op moment, pedaal op druk, proefrit OK. Gebrek: stofhoes zuiger LV + remslang LV vervangen (advies).'],
        ['w-rand', 'VA: schijf LV 22,6 mm (MIN 22) goed, blok 2,5 mm → blokken VA vervangen, proefrit OK.'],
        ['w-blok', 'VA: schijf LV 21,4 mm, blok 7,5 mm → alleen schijf LV vervangen. Geen gebreken.']
      ]), 'Werkorder: kies de juiste regel', 1);
      panel.innerHTML = '<div class="card p-3 border border-gray-200 text-[15px] flex flex-wrap gap-x-4 gap-y-1 items-center"><span><strong>Fase 3 – Stap ' + (task + 1) + ' van ' + T.length + ':</strong> ' + t.hint + '</span>' +
        '<span class="px-3 py-1 rounded-lg bg-gray-100">In je hand: <strong>' + (tool ? TN[tool] : 'niets') + '</strong></span></div>';
    }
    function done3(t) {
      if (t.step) WP.completeStep(t.step);
      WP.ok(t.ok[0], t.ok[1]); task++; renderP3();
    }
    function partIn3(part, node) {
      var t = T[task];
      if (!t) return;
      if (t.panel) return WP.info('Kies hieronder', 'Maak eerst de keuze onder de tekening.');
      if (part !== t.part) {
        for (var i = 0; i < task; i++) if (T[i].part === part) return WP.info('Al gedaan', 'Dit onderdeel heb je al afgehandeld. Huidige stap: ' + t.hint);
        if (part === 'stofhoes' || part === 'slang' || part === 'leiding') return WP.info('Gebrek genoteerd', 'Dit staat al op je lijst voor de werkorder. Huidige stap: ' + t.hint);
        return err('Verkeerde volgorde', 'Dat is nu niet aan de beurt. Een vaste volgorde voorkomt fouten en schade. Huidige stap: <strong>' + t.hint + '</strong>', node);
      }
      if (t.tool !== '*' && !tool) return WP.warn('Kies eerst gereedschap', (part === 'reservoir' ? 'Het niveau staat op <strong>MAX</strong>. Als je straks de zuiger terugdrukt, stijgt het niveau. ' : '') + 'Tik op de wagen op het juiste gereedschap.');
      if (t.tool !== '*' && tool !== t.tool) return err('Verkeerd gereedschap', (t.wrong && t.wrong[tool]) || ('Met ' + TN[tool].toLowerCase() + ' doe je dit niet. Je hebt hier nodig: <strong>' + TN[t.tool] + '</strong>.'), node);
      // juiste handeling + animatie
      if (task === 0) return fluidTo(86, 650, function () { done3(t); });
      if (task === 1) {
        var bolts = WP.$all('[data-act="p-bouten"] path', svg);
        return anim(600, function (p) { bolts.forEach(function (bt, k) { var c = k ? 398 : 182; bt.setAttribute('transform', 'rotate(' + (-200 * p) + ' 497 ' + c + ')'); }); }, function () { done3(t); });
      }
      if (task === 3) { var pd = $('#p5pads'); return anim(750, function (p) { pd.setAttribute('transform', 'translate(' + f1(130 * p) + ',' + f1(-20 * p) + ')'); pd.style.opacity = 1 - p; }, function () { pd.style.display = 'none'; done3(t); }); }
      if (task === 4) { ['#p5glij1', '#p5glij2'].forEach(function (s) { $(s).setAttribute('fill', '#d5dade'); }); return done3(t); }
      if (task === 6) {
        var ps = $('#p5piston'), cl = $('#p5clamp'), s0 = piston, f0 = fluidTop;
        cl.setAttribute('opacity', 1);
        return anim(850, function (p) { piston = s0 - 16 * p; ps.setAttribute('width', f1(piston)); setFluid(f0 - 10 * p); cl.setAttribute('transform', 'translate(' + f1(-10 * p) + ',0)'); }, function () { later(function () { cl.setAttribute('opacity', 0); }, 500); done3(t); });
      }
      if (task === 7) {
        var pn = $('#p5pads'); pn.style.display = ''; $('#p5fric').setAttribute('fill', '#5b4a3f');
        return anim(750, function (p) { pn.setAttribute('transform', 'translate(' + f1(130 * (1 - p)) + ',' + f1(-20 * (1 - p)) + ')'); pn.style.opacity = p; }, function () { done3(t); });
      }
      if (task === 8) {
        return moveCal(0, 0, function () {
          $('#p5hook').setAttribute('opacity', 0); $('#p5calTxt').style.opacity = 1;
          WP.$all('[data-act="p-bouten"] path', svg).forEach(function (bt) { bt.removeAttribute('transform'); });
          done3(t);
        });
      }
      done3(t);
    }
    function panel3(a, node) {
      var t = T[task]; if (!t || !t.panel) return;
      if (t.panel === 'hang') {
        if (a === 'h-slang') return err('Remslang beschadigt', 'Het gewicht van de klauw trekt aan de remslang. Die kan <strong>inwendig</strong> beschadigen (van buiten onzichtbaar) en later onder remdruk scheuren. Hang de klauw altijd spanningsvrij op met een haak of draad.', node);
        if (a === 'h-haak') {
          panel.innerHTML = ''; $('#p5hook').setAttribute('opacity', 1); $('#p5calTxt').style.opacity = 0;
          return moveCal(HANG.dx, HANG.dy, function () { task++; WP.ok('Klauw spanningsvrij opgehangen', 'De klauw hangt aan de S-haak aan de veerpoot; de remslang hangt zonder trekkracht. <strong>Volgende:</strong> haal de oude remblokken eruit.'); renderP3(); });
        }
      }
      if (t.panel === 'as') {
        if (a === 'z-nee') return err('Altijd per as', 'Remschijven en -blokken vervang je <strong>per as</strong>. Nieuwe delen links en oude rechts geven ongelijke remkracht: de auto trekt scheef bij het remmen.', node);
        if (a === 'z-ja') { task++; WP.completeStep('as'); WP.ok('Rechtsvoor ook gedaan', 'Dezelfde stappen aan de andere kant: per as gelijk remmen. Daarna wielen kruislings monteren en op de grond natrekken met de momentsleutel. <strong>Volgende:</strong> eindcontrole.'); return renderP3(); }
      }
      if (t.panel === 'eind') {
        if (a === 'e-weg') return err('Levensgevaarlijk', 'Na het terugdrukken staan de zuigers ver terug. Bij de eerste keer remmen zakt het pedaal tot de vloer: <strong>geen remwerking</strong>. Pomp het pedaal eerst op druk en check het niveau.', node);
        if (a === 'e-pomp') {
          task++; panel.innerHTML = '';
          return fluidTo(82, 600, function () { WP.ok('Pedaal op druk, niveau gecontroleerd', 'Pedaal rustig intrappen tot het hard aanvoelt: de zuigers komen weer tegen de blokken. Niveau tussen MIN en MAX, daarna een rustige remtest/proefrit. <strong>Laatste stap:</strong> vul de werkorder in.'); renderP3(); });
        }
      }
      if (t.panel === 'wo') {
        if (a === 'w-rand') return err('Verkeerde meetwaarde', '22,6 mm is gemeten op de opstaande rand. De juiste waarde op het wrijvingsvlak is 21,4 mm: onder MIN TH. En de gebreken ontbreken.', node);
        if (a === 'w-blok') return err('Klopt niet', '7,5 mm is inclusief rugplaat, schijven gaan per as en de gebreken (stofhoes, remslang) ontbreken.', node);
        if (a === 'w-ok') {
          task++; WP.completeStep('afrond'); node.classList.add('ok');
          WP.ok('Werkorder compleet', 'Meetwaarden, normen, uitgevoerd werk en advies staan erin.');
          later(function () { WP.finish({ summary: '<ul class="list-disc pl-5 space-y-1"><li>Inspecteer stofhoezen, geleidepennen, remslang (uitstulping!) en remleiding.</li><li>Schijf meten op het <strong>wrijvingsvlak</strong>, niet op de opstaande rand; onder <strong>MIN TH</strong> = afkeuren.</li><li>Remblok: alleen <strong>frictiemateriaal</strong> meten (zonder rugplaat); ±2–3 mm = vervangen.</li><li>Altijd <strong>per as</strong> vervangen.</li><li>Klauw aan een haak, nooit aan de remslang. Reinigen met remmenreiniger, geen perslucht.</li><li>Geleidepennen alleen met voorgeschreven remmenvet; klauwbouten met de momentsleutel.</li><li>Vóór wegrijden: pedaal op druk, niveau checken, proefrit.</li></ul>' }); }, 1000);
        }
      }
    }
    function pickTool(name, node) {
      if (phase !== 3) return WP.info('Nog even wachten', 'Gereedschap kies je in fase 3. Eerst inspecteren en meten.');
      tool = name; WP.sound.click();
      WP.$all('[data-act^="t-"]', stage).forEach(function (n) { n.classList.toggle('tile-sel', n === node); });
      if (T[task] && !T[task].panel) renderP3();
    }

    /* ---------- events ---------- */
    function act(a, node) {
      if (busy) return;
      if (a.indexOf('t-') === 0) return pickTool(a.slice(2), node);
      if (a.indexOf('p-') === 0) {
        var part = a.slice(2);
        if (phase === 1) return inspect(part, node);
        if (phase === 2) return WP.info('Eerst meten', 'Gebruik de schuifmaat onder de tekening.');
        return partIn3(part, node);
      }
      if (phase === 2) return phase2(a, node);
      if (phase === 3) return panel3(a, node);
    }
    function onClick(e) { var n = e.target.closest('[data-act]'); if (n && stage.contains(n)) act(n.getAttribute('data-act'), n); }
    function onKey(e) { if (e.key !== 'Enter' && e.key !== ' ') return; var n = e.target.closest('[data-act]'); if (n && n.tagName !== 'BUTTON') { e.preventDefault(); act(n.getAttribute('data-act'), n); } }
    stage.addEventListener('click', onClick);
    stage.addEventListener('keydown', onKey);
    renderP1();
    return function cleanup() {
      if (raf) cancelAnimationFrame(raf); timers.forEach(clearTimeout);
      stage.removeEventListener('click', onClick); stage.removeEventListener('keydown', onKey);
    };
  }
});
