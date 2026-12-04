/* Oefening 7 – PRAKTIJKEXAMEN: inspectieronde rondom de auto, OBD uitlezen en werkorder invullen.
   Alle state staat in de closure van mount(); 'Opnieuw' roept mount() opnieuw aan. */
window.EXERCISES.push({
  order: 7,
  slug: 'praktijkexamen',
  title: 'Praktijkexamen: inspectieronde + werkorder',
  level: 'Praktijkexamen',
  exam: true,
  certTitle: 'Praktijkexamen Onderhoud – Inspectieronde & werkorder',
  kd: 'B1-K1 Onderhoud · Verlichting, zicht, veiligheid, wielen/ophanging, ontsteking, OBD en rapporteren',
  short: 'Loop een klantauto rondom na, vind de verborgen gebreken, lees de OBD-foutcode uit en vul de werkorder in. Bij 80% of meer krijg je het certificaat.',
  intro: 'Een klantauto staat binnen voor een <strong>onderhoudsbeurt</strong>. De klant klaagt: het <span class="term">MIL</span> brandt en de motor loopt onrustig stationair.<br><br>' +
    '1. Loop de auto rondom na via de <strong>4 tabbladen</strong> en tik elk gebrek aan. Gebruik de knoppen onder de afbeelding (licht aan, sproeien, rem intrappen, meten).<br>' +
    '2. Lees de foutcode uit met de <span class="term">OBD</span>-scanner en zoek de oorzaak van de klacht.<br>' +
    '3. Kies zelf wanneer je klaar bent: <strong>Inspectie afronden</strong>.<br>' +
    '4. Maak voor elk gevonden gebrek een <strong>werkorderregel</strong>.<br><br>' +
    '<strong>Score:</strong> per gebrek 5 punten voor vinden en 5 voor een goede werkorderregel, 10 punten voor OBD. Elke fout kost 3 punten. Tik je iets aan dat in orde is, dan telt dat als fout.',
  firstHint: 'Lees de werkorder bovenaan goed door en tik op <strong>Start inspectie</strong>. Daarna loop je de auto rondom na.',
  terms: [
    ['MIL', 'Malfunction Indicator Lamp: het oranje motorstoringslampje. Het brandt als de motorcomputer een storing in motor of emissie ziet.'],
    ['OBD / DTC', 'On-Board Diagnose: het diagnosesysteem van de auto. Een DTC is een foutcode, zoals P0171. Een foutcode is een aanwijzing, geen vervangopdracht.'],
    ['Valse lucht', 'Lucht die ná de luchtmassameter de motor in komt en dus niet is gemeten. Het mengsel wordt dan te arm.'],
    ['Bougiebeeld', 'Het uiterlijk van de punt van een gebruikte bougie. Het vertelt iets over de verbranding in die cilinder.'],
    ['Stofhoes', 'Rubberen hoes over een kogelgewricht. Die houdt vet in en vuil en water buiten.'],
    ['Profieldiepte', 'Diepte van de groeven in het loopvlak. Het wettelijke minimum voor personenauto’s in Nederland is 1,6 mm.'],
    ['Freeze frame', 'Momentopname van meetwaarden (toerental, temperatuur, belasting) op het moment dat de foutcode ontstond.'],
    ['Werkorderregel', 'Eén regel op de werkorder met de locatie, de bevinding en het advies of uitgevoerde werk.']
  ],
  steps: [
    { id: 'start', label: 'Werkorder en klacht lezen' },
    { id: 'front', label: 'Vooraanzicht: verlichting, ruit en wissers' },
    { id: 'rear', label: 'Achteraanzicht: achterlichten en remlichten' },
    { id: 'int', label: 'Interieur: gordel en dashboard' },
    { id: 'obd', label: 'OBD: aansluiten, uitlezen en beoordelen' },
    { id: 'motor', label: 'Motorruimte: bougies en inlaattraject' },
    { id: 'under', label: 'Onderkant: stuurdelen en profiel meten' },
    { id: 'insp', label: 'Inspectie afronden' },
    { id: 'wo', label: 'Werkorder invullen en afsluiten' }
  ],
  mount: function (stage, WP) {
    'use strict';
    var timers = [];
    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function E(s) { return WP.esc(s); }

    /* ------------------------------------------------------------------
       DATA: gebreken, onderdelen die in orde zijn, werkorderkeuzes
       ------------------------------------------------------------------ */
    var DEFECTS = [
      { id: 'hl', view: 'front', name: 'Koplamp (vooraanzicht)', sum: 'Vocht/condens in koplamp linksvoor', mk: [748, 300],
        loc: [['Koplamp linksvoor', ''], ['Koplamp rechtsvoor', 'Vanaf de voorkant zit de linkerkoplamp rechts in beeld. Links en rechts bepaal je altijd vanaf de bestuurdersstoel.'], ['Mistlamp linksvoor', 'Het vocht zit in de koplampunit zelf, niet in een mistlamp.']],
        find: [['Vocht/condens aan de binnenkant van het koplampglas', ''], ['Dimlicht brandt niet', 'Het dimlicht brandt wel. Je zag druppels en een waas aan de binnenkant van het glas.'], ['Koplamp staat verkeerd afgesteld', 'De afstelling zie je niet aan het glas. Je zag vocht ín de koplamp.']],
        adv: [['Afdichting, ontluchting en afdekkap controleren; bij blijvend vocht de koplampunit vervangen', ''], ['Het glas aan de buitenkant poetsen', 'Het vocht zit aan de binnenkant; poetsen helpt niet. Vocht tast reflector en contacten aan en geeft een slechte lichtbundel.'], ['Een gaatje in het glas boren zodat het vocht eruit kan', 'Nooit boren: dan komen er juist meer vocht en vuil in en is de koplamp niet meer goedgekeurd.']] },
      { id: 'wip', view: 'front', name: 'Wisserblad (vooraanzicht)', sum: 'Wisserblad bestuurderszijde ingescheurd', mk: [714, 240],
        loc: [['Wisserblad linksvoor (bestuurderszijde)', ''], ['Wisserblad rechtsvoor (bijrijderszijde)', 'Het blad aan de bijrijderszijde is gaaf. Het ingescheurde blad zit aan de bestuurderszijde (links).'], ['Achterruitwisser', 'Je hebt de voorruit gecontroleerd; het gaat om een wisserblad vóór.']],
        find: [['Rubber ingescheurd, laat strepen achter in het zichtveld', ''], ['Wisserarm heeft te weinig veerdruk', 'De arm drukt goed. De strepen komen door het ingescheurde rubber.'], ['Sproeier spuit over het dak', 'De sproeiers spuiten netjes op de ruit.']],
        adv: [['Wisserbladen vervangen (per set) en daarna wissen en sproeien testen', ''], ['Het rubber invetten met siliconenspray', 'Een ingescheurd rubber herstel je niet. Het blijft strepen trekken en het zicht blijft slecht.'], ['Vervangen bij de volgende APK', 'Slecht zicht is direct onveilig, zeker bij regen en laagstaande zon. Adviseer nu vervangen.']] },
      { id: 'star', view: 'front', name: 'Voorruit (vooraanzicht)', sum: 'Sterretje in voorruit, zichtveld bestuurder', mk: [640, 166],
        loc: [['Voorruit, in het zichtveld van de bestuurder', ''], ['Voorruit, rechtsonder buiten het zichtveld', 'Het sterretje zit aan de bestuurderszijde, recht in het zichtveld.'], ['Achterruit', 'Het sterretje zit in de voorruit.']],
        find: [['Sterretje (steenslag) in de ruit', ''], ['Kras van de wisserarm', 'Een kras is een streep. Je zag een kleine inslag met straaltjes: een sterretje.'], ['Ruitrubber zit los', 'De rubber zit goed; het gaat om schade in het glas.']],
        adv: [['Klant adviseren: ruit laten beoordelen door een ruitspecialist; in het zichtveld van de bestuurder meestal vervangen', ''], ['Afplakken met doorzichtige tape', 'Tape stopt een sterretje niet en maakt het zicht slechter. Laat het beoordelen door een specialist.'], ['Niets doen: een sterretje wordt niet groter', 'Door trillingen, temperatuurverschil en ruitverwarming groeit een sterretje vaak uit tot een barst.']] },
      { id: 'brake', view: 'rear', name: 'Remlicht (achteraanzicht)', sum: 'Remlicht rechtsachter brandt niet', mk: [756, 284],
        loc: [['Rechtsachter', ''], ['Linksachter', 'Linksachter brandt wel. Vanaf de achterkant zijn links en rechts gelijk aan links en rechts van de auto.'], ['Midden (derde remlicht)', 'Het derde remlicht brandt gewoon. Het gaat om het remlicht in de rechter achterlichtunit.']],
        find: [['Remlicht brandt niet bij intrappen van het rempedaal', ''], ['Remlicht brandt zwak en knippert mee met de richtingaanwijzer', 'Dat wijst op een slechte massa. Hier bleef het remlicht helemaal donker.'], ['Lampglas gebarsten, vocht in de unit', 'Het glas is heel. De fout is dat het remlicht niet brandt.']],
        adv: [['Lamp, fitting en stekker controleren; lamp vervangen en daarna alle remlichten testen', ''], ['Remlichtschakelaar vervangen', 'Het linker en het derde remlicht werken wel, dus de schakelaar is in orde. Zoek de fout bij lamp, fitting of stekker rechts.'], ['Geen actie nodig: het derde remlicht werkt nog', 'Elk remlicht moet werken. Achterliggers zien je anders slechter remmen; dit wordt afgekeurd.']] },
      { id: 'belt', view: 'int', name: 'Gordel (interieur)', sum: 'Gordel bestuurder gerafeld bij schoudergeleider', mk: [166, 196],
        loc: [['Bestuurdersstoel', ''], ['Bijrijdersstoel', 'Je hebt de gordel van de bestuurder uitgetrokken en gecontroleerd.'], ['Achterbank links', 'Het gaat om de gordel van de bestuurder, bij de schoudergeleider.']],
        find: [['Gordelband gerafeld bij de schoudergeleider', ''], ['Gordel rolt traag op', 'Het oprollen is niet het probleem; de band zelf is beschadigd.'], ['Gordeltong klikt niet vast in de gesp', 'De gesp werkt; de schade zit in de gordelband.']],
        adv: [['Complete gordel vervangen, niet repareren (let op gordelspanner en SRS-voorschrift)', ''], ['Rafels afknippen en de rand dichtbranden', 'Een beschadigde gordel kan bij een botsing scheuren. Een gordel wordt nooit gerepareerd, maar compleet vervangen.'], ['Gordel repareren met stevige tape', 'Tape houdt de krachten bij een botsing niet. Een beschadigde gordel altijd compleet vervangen.']] },
      { id: 'tie', view: 'under', name: 'Stuurkogel (onderkant)', sum: 'Stofhoes buitenste stuurkogel linksvoor gescheurd', mk: [280, 338],
        loc: [['Buitenste stuurkogel linksvoor', ''], ['Buitenste stuurkogel rechtsvoor', 'Je bekeek de wielophanging linksvoor.'], ['Fuseekogel linksvoor (onder aan de draagarm)', 'Het gaat om de kogel aan het eind van de spoorstang: de buitenste stuurkogel.']],
        find: [['Stofhoes gescheurd, vetverlies', ''], ['Draagarmrubber ingescheurd', 'Het draagarmrubber was in orde. De scheur zit in de stofhoes van de stuurkogel.'], ['Schokdemper lekt olie', 'De schokdemper is droog. Het vet komt uit de gescheurde stofhoes.']],
        adv: [['Stuurkogel vervangen en daarna de uitlijning controleren en afstellen', ''], ['De stofhoes dichtplakken met tape', 'Door de scheur komen vuil en vocht in de kogel en ontstaat snel speling. Tape lost dat niet op.'], ['Extra vet bijspuiten en zo laten', 'Zonder hele stofhoes spoelt het vet weg en slijt de kogel. Vervangen en daarna uitlijnen.']] },
      { id: 'tyre', view: 'under', name: 'Band (onderkant)', sum: 'Band rechtsvoor 1,4 mm profiel', mk: [928, 336],
        loc: [['Band rechtsvoor', ''], ['Band linksvoor', 'Linksvoor mat je 5,2 mm; die band is goed.'], ['Band rechtsachter', 'Je hebt de voorbanden gemeten; de afwijking zit rechtsvoor.']],
        find: [['Profieldiepte 1,4 mm: onder het wettelijk minimum van 1,6 mm', ''], ['Profieldiepte 1,4 mm: nog voldoende', 'Het wettelijk minimum voor personenauto’s is 1,6 mm. 1,4 mm is dus te weinig.'], ['Bandenspanning te laag', 'Je hebt de profieldiepte gemeten, niet de bandenspanning.']],
        adv: [['Band afkeuren en de banden per as (voor) vervangen', ''], ['Band binnenkort laten nakijken', 'Onder 1,6 mm mag de auto niet de weg op: kans op aquaplaning en een langere remweg. Nu vervangen.'], ['Band omwisselen met een achterband', 'Een band onder het minimum moet eruit, op welke plek hij ook zit.']] },
      { id: 'plug', view: 'motor', name: 'Bougie (motorruimte)', sum: 'Bougie cilinder 3 nat, olieaanslag', mk: [500, 404],
        loc: [['Bougie cilinder 3', ''], ['Bougie cilinder 1', 'Cilinder 1 had een normaal bougiebeeld.'], ['Bougie cilinder 4', 'Cilinder 4 had een normaal bougiebeeld.']],
        find: [['Natte, glanzende olieaanslag', ''], ['Droge, zwarte roetaanslag', 'Roet is droog en dof. Deze bougie is nat en glanzend: dat is olie.'], ['Witte, blazige isolator (oververhit)', 'De isolator is niet wit, maar zwart en nat.']],
        adv: [['Oorzaak van olie in de verbrandingsruimte onderzoeken (zuigerveren, klepsteelrubbers, carterventilatie) en bougie vervangen', ''], ['Bougie schoonmaken en terugplaatsen', 'Dan bestrijd je alleen het gevolg; de olie blijft in de cilinder komen.'], ['Een warmere bougie monteren, verder niets', 'Eerst moet de oorzaak van de olie in de verbrandingsruimte worden onderzocht.']] },
      { id: 'hose', view: 'motor', name: 'Inlaatslang (motorruimte)', sum: 'Inlaatslang na luchtmassameter gescheurd/los (valse lucht)', mk: [388, 102],
        loc: [['Inlaatslang tussen luchtmassameter en gasklephuis', ''], ['Luchtfilterhuis (vóór de luchtmassameter)', 'Het luchtfilterhuis is dicht. Het lek zit ná de luchtmassameter.'], ['Uitlaatspruitstuk', 'Het gaat om het inlaattraject, niet om de uitlaat.']],
        find: [['Slang gescheurd en losgeschoten: valse lucht (lucht die niet is gemeten)', ''], ['Luchtfilter vervuild', 'Een vuil filter geeft eerder te weinig lucht. Je zag een gescheurde, losse slang.'], ['Luchtmassameter vervuild', 'Aan de buitenkant zie je niet of de meter vuil is. De gescheurde slang zag je wel.']],
        adv: [['Slang en klem vervangen, foutcode wissen, proefrit maken en live data (brandstofcorrectie) controleren', ''], ['Lambdasensor vervangen', 'De lambdasensor meet terecht te veel zuurstof. De oorzaak is de valse lucht.'], ['Slang met tape omwikkelen', 'Tape houdt niet bij warmte en onderdruk. Vervang de slang en de klem.']] }
    ];
    var DEF = {}; DEFECTS.forEach(function (d) { DEF[d.id] = d; });

    // onderdeel (data-act) -> gebrek of 'in orde'
    var PARTS = {
      'p-hlL': { def: 'hl' }, 'p-wipL': { def: 'wip' }, 'p-star': { def: 'star' }, 'p-tlR': { def: 'brake', need: 'brake' },
      'p-belt': { def: 'belt' }, 'p-tie': { def: 'tie' }, 'p-plug3': { def: 'plug' }, 'p-hose': { def: 'hose' },
      'p-hlR': { ok: 'De koplamp rechtsvoor is in orde: het glas is helder en droog van binnen. Let op: vanaf de voorkant zit de rechterkoplamp links in beeld.', mk: [212, 300] },
      'p-wipR': { ok: 'Het wisserblad aan de bijrijderszijde is gaaf: het rubber heeft geen scheurtjes en veegt de ruit streeploos schoon.', mk: [316, 240] },
      'p-tlL': { ok: 'Het remlicht linksachter brandt fel als het rempedaal wordt ingetrapt. In orde.', need: 'brake', mk: [204, 284] },
      'p-3rd': { ok: 'Het derde remlicht brandt over de hele breedte als er wordt geremd. In orde.', need: 'brake', mk: [552, 150] },
      'p-plate': { ok: 'De kentekenplaatverlichting brandt aan beide kanten en verlicht de hele plaat. In orde.', need: 'lights', mk: [570, 362] },
      'p-mirror': { ok: 'De binnenspiegel zit stevig vast, het glas is heel en je hebt goed zicht naar achteren. In orde.', mk: [700, 54] },
      'p-fuse': { ok: 'Dit is het klepje van de zekeringkast. Daar is niets mis mee. (De OBD-aansluiting zit vaak wel in de buurt.)', mk: [234, 470] },
      'p-lmm': { ok: 'De luchtmassameter zit vast en de stekker is vergrendeld. Op het oog is hij in orde; of hij goed meet, controleer je met live data.', mk: [262, 96] },
      'p-plug1': { ok: 'Bougie cilinder 1: isolatorpunt lichtbruin tot grijs, elektroden droog en scherp. Dat is een normaal bougiebeeld.', mk: [40, 404] },
      'p-plug2': { ok: 'Bougie cilinder 2: isolatorpunt lichtbruin tot grijs, elektroden droog en scherp. Dat is een normaal bougiebeeld.', mk: [270, 404] },
      'p-plug4': { ok: 'Bougie cilinder 4: isolatorpunt lichtbruin tot grijs, elektroden droog en scherp. Dat is een normaal bougiebeeld.', mk: [730, 404] },
      'p-bush': { ok: 'Het draagarmrubber is gaaf: geen scheuren en niet uitgelubberd. In orde.', mk: [112, 470] },
      'p-shock': { ok: 'Schokdemper en veer zijn droog en heel: geen olielekkage en geen breuk in de veer. In orde.', mk: [430, 52] }
    };

    var OBDQ = [
      { q: 'Waar staat de letter <b>P</b> in P0171 voor?', o: [
        ['Powertrain: motor, brandstof, ontsteking, emissie en transmissie', ''],
        ['Body: carrosserie en comfortsystemen', 'Body-codes beginnen met een B. P staat voor Powertrain (aandrijflijn).'],
        ['Chassis: onderstel, ABS en ESP', 'Chassis-codes beginnen met een C. P staat voor Powertrain (aandrijflijn).'],
        ['Network: databus (CAN)', 'Netwerkcodes beginnen met een U. P staat voor Powertrain (aandrijflijn).']] },
      { q: 'Wat betekent de <b>0</b> als tweede teken?', o: [
        ['Generieke code (SAE-standaard, voor alle merken gelijk)', ''],
        ['Merkspecifieke code (alleen voor dit merk)', 'Merkspecifieke P-codes hebben een 1 (of 3) als tweede teken. Een 0 betekent generiek.'],
        ['Er is geen storing meer (0 = opgelost)', 'Het tweede teken zegt niets over de status. De status lees je apart af: hier ‘actueel’.']] },
      { q: 'Wat betekent <b>‘System too lean (bank 1)’</b>?', o: [
        ['Mengsel te arm: te veel lucht ten opzichte van brandstof', ''],
        ['Mengsel te rijk: te veel brandstof', 'Te rijk is ‘too rich’ (P0172). ‘Too lean’ betekent te arm: te veel lucht.'],
        ['Ontsteking slaat over op cilinder 1', 'Overslaan op cilinder 1 is P0301. Bank 1 is de cilinderrij met cilinder 1, bij een 4-cilinder de hele motor.']] },
      { q: 'Wat is de juiste <b>vervolgactie</b>?', o: [
        ['Eerst het inlaattraject en de luchtmassameter controleren op valse lucht, en freeze frame en live data bekijken', ''],
        ['Direct de lambdasensor vervangen', 'Een foutcode is een aanwijzing, geen vervangopdracht. De lambdasensor meet vaak terecht te veel zuurstof door valse lucht.'],
        ['De code wissen en de klant laten gaan', 'De oorzaak is niet opgelost: het lampje komt terug en de motor blijft slecht lopen. Eerst de oorzaak zoeken.']] }
    ];

    /* ------------------------------------------------------------------
       STATE
       ------------------------------------------------------------------ */
    var S = {
      phase: 'start', tab: 'front', sub: 'motor',
      lights: false, sprayed: false, spraying: false, brake: false, frontLit: false,
      found: {}, nFound: 0, okTapped: {},
      ign: 'run', connected: false, read: false, obdQ: 0, obdDone: false, obdOpen: false, obdErr: false,
      tyre: { LV: { m: false, j: false }, RV: { m: false, j: false } }, curTyre: null,
      visited: {}, warnedFinish: false,
      woList: [], woIdx: 0, woSel: {}, woDone: []
    };

    /* ------------------------------------------------------------------
       SVG-HULPFUNCTIES
       ------------------------------------------------------------------ */
    function A(o) { var s = ''; for (var k in o) s += ' ' + k + '="' + o[k] + '"'; return s; }
    function mx(x, m) { return m ? 960 - x : x; }
    function pill(x, y, txt, o) {
      o = o || {}; var fs = o.fs || 16, w = Math.round(txt.length * fs * 0.56 + 22);
      var x0 = o.anchor === 'start' ? x : x - w / 2;
      return '<g pointer-events="none"><rect x="' + x0 + '" y="' + (y - fs * 1.08) + '" width="' + w + '" height="' + (fs * 1.55) + '" rx="' + (fs * 0.77) + '" fill="' + (o.bg || '#fff') + '" opacity="' + (o.op || 0.94) + '" stroke="' + (o.stroke || '#d6d8de') + '"/>' +
        '<text x="' + (x0 + w / 2) + '" y="' + y + '" text-anchor="middle" font-size="' + fs + '" font-weight="' + (o.fw || 700) + '" fill="' + (o.color || '#1B1918') + '">' + E(txt) + '</text></g>';
    }
    function tap(act, label, hit, inner) {
      return '<g class="tap" data-act="' + act + '" role="button" tabindex="0" aria-label="' + E(label) + '">' + inner +
        '<rect class="hit" x="' + hit[0] + '" y="' + hit[1] + '" width="' + hit[2] + '" height="' + hit[3] + '"/></g>';
    }
    function marker(x, y, n) {
      return '<g class="done-mark" pointer-events="none" filter="url(#f6sh)"><circle cx="' + x + '" cy="' + y + '" r="16" fill="#ED1A3B" stroke="#fff" stroke-width="3"/>' +
        '<text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">' + n + '</text></g>';
    }
    function okBadge(x, y) {
      return '<g class="done-mark" pointer-events="none"><circle cx="' + x + '" cy="' + y + '" r="13" fill="#12805C" stroke="#fff" stroke-width="3"/>' +
        '<path d="M' + (x - 6) + ' ' + y + ' l4 4 l8 -8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>';
    }
    function rng(seed) { var s = seed; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
    function marks(view) {
      var s = '';
      DEFECTS.forEach(function (d) { if (d.view === view && S.found[d.id]) s += marker(d.mk[0], d.mk[1], S.found[d.id]); });
      for (var k in PARTS) if (PARTS[k].ok && S.okTapped[k] && viewOf(k) === view) s += okBadge(PARTS[k].mk[0], PARTS[k].mk[1]);
      return s;
    }
    var VIEWPARTS = { front: ['p-hlL', 'p-hlR', 'p-wipL', 'p-wipR', 'p-star'], rear: ['p-tlL', 'p-tlR', 'p-3rd', 'p-plate'], int: ['p-belt', 'p-mirror', 'p-fuse'],
      motor: ['p-lmm', 'p-hose', 'p-plug1', 'p-plug2', 'p-plug3', 'p-plug4'], under: ['p-tie', 'p-bush', 'p-shock'] };
    function viewOf(act) { for (var v in VIEWPARTS) if (VIEWPARTS[v].indexOf(act) >= 0) return v; return ''; }

    var DEFS = '<defs>' +
      '<linearGradient id="g6wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0f2"/><stop offset="1" stop-color="#d9dde2"/></linearGradient>' +
      '<linearGradient id="g6floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b9299"/><stop offset="1" stop-color="#5a6168"/></linearGradient>' +
      '<linearGradient id="g6paint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f84ad"/><stop offset=".5" stop-color="#34577f"/><stop offset="1" stop-color="#1d3352"/></linearGradient>' +
      '<linearGradient id="g6paintS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>' +
      '<linearGradient id="g6glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2531"/><stop offset="1" stop-color="#55697b"/></linearGradient>' +
      '<linearGradient id="g6glassHi" x1="0" y1="0" x2="1" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="g6chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8f9fa"/><stop offset=".5" stop-color="#9ba3ab"/><stop offset="1" stop-color="#e3e6ea"/></linearGradient>' +
      '<linearGradient id="g6tyre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b0b0b"/><stop offset=".5" stop-color="#303030"/><stop offset="1" stop-color="#0b0b0b"/></linearGradient>' +
      '<linearGradient id="g6lens" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7fa"/><stop offset="1" stop-color="#aab7c4"/></linearGradient>' +
      '<linearGradient id="g6red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c1220"/><stop offset="1" stop-color="#4a0710"/></linearGradient>' +
      '<linearGradient id="g6plastic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34383d"/><stop offset="1" stop-color="#141619"/></linearGradient>' +
      '<linearGradient id="g6alu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e6ea"/><stop offset=".55" stop-color="#9aa2aa"/><stop offset="1" stop-color="#c9ced3"/></linearGradient>' +
      '<linearGradient id="g6dash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3e44"/><stop offset="1" stop-color="#1e2125"/></linearGradient>' +
      '<radialGradient id="g6glow"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff8dc" stop-opacity=".85"/><stop offset="1" stop-color="#fff8dc" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="g6rglow"><stop offset="0" stop-color="#fff2f2"/><stop offset=".3" stop-color="#ff2236" stop-opacity=".95"/><stop offset="1" stop-color="#ff0018" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="g6aglow"><stop offset="0" stop-color="#fff6dd"/><stop offset=".4" stop-color="#ffab1a" stop-opacity=".9"/><stop offset="1" stop-color="#ff9500" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="g6bay" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#3b4046"/><stop offset="1" stop-color="#16181b"/></radialGradient>' +
      '<filter id="f6sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".35"/></filter>' +
      '<filter id="f6blur"><feGaussianBlur stdDeviation="2.5"/></filter>' +
      '<pattern id="p6tile" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#f2f3f5"/><path d="M48 0H0V48" fill="none" stroke="#c7cbd0" stroke-width="2"/></pattern>' +
      '<pattern id="p6peg" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#cdb48a"/><circle cx="7" cy="7" r="1.8" fill="#8a744f"/></pattern>' +
      '<pattern id="p6weave" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#3b3f45"/><path d="M0 3H6" stroke="#2a2d31" stroke-width="1.4"/></pattern>' +
      '<pattern id="p6cloth" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#2559a3"/><path d="M0 0L12 12M12 0L0 12" stroke="#1f4d8f" stroke-width="1"/></pattern>' +
      '<pattern id="p6fabric" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#3b3e44"/><circle cx="4" cy="4" r="1" fill="#33363b"/></pattern>' +
      '</defs>';
    var STYLE = '<style>' +
      '.ex6-wipe{transform-box:view-box;animation:ex6wipe .85s ease-in-out 1}' +
      '@keyframes ex6wipe{50%{transform:rotate(-100deg)}}' +
      '.ex6-pulse{animation:ex6pulse 1.4s ease-in-out infinite}@keyframes ex6pulse{50%{opacity:.35}}' +
      '</style>';
    function svgOpen(label) { return '<svg viewBox="0 0 960 600" class="w-full h-auto block" role="img" aria-label="' + E(label) + '" font-family="Inter,Segoe UI,Arial,sans-serif">' + DEFS + STYLE; }

    function bgShop() {
      var s = '<rect width="960" height="600" fill="url(#g6wall)"/>' +
        '<rect x="0" y="246" width="960" height="146" fill="url(#p6tile)"/>' +
        '<rect x="300" y="6" width="360" height="12" rx="6" fill="#fff" stroke="#cfd4da"/><rect x="300" y="18" width="360" height="30" fill="#fff" opacity=".18"/>' +
        // gereedschapsbord
        '<rect x="16" y="54" width="176" height="178" rx="6" fill="url(#p6peg)" stroke="#a88d5f" stroke-width="3"/>';
      for (var i = 0; i < 5; i++) {
        var x = 38 + i * 24, h = 58 + i * 8;
        s += '<rect x="' + (x - 3) + '" y="76" width="6" height="' + h + '" rx="3" fill="url(#g6chrome)"/><circle cx="' + x + '" cy="76" r="8" fill="none" stroke="#a7afb7" stroke-width="5"/>';
      }
      s += '<rect x="40" y="170" width="12" height="40" rx="5" fill="#d62839"/><rect x="44" y="150" width="4" height="22" fill="#9aa3ab"/>' +
        '<rect x="66" y="170" width="12" height="40" rx="5" fill="#f2b705"/><rect x="70" y="150" width="4" height="22" fill="#9aa3ab"/>' +
        '<rect x="92" y="170" width="12" height="40" rx="5" fill="#d62839"/><rect x="96" y="150" width="4" height="22" fill="#9aa3ab"/>' +
        '<rect x="130" y="160" width="46" height="12" rx="3" fill="#6b4f2a"/><rect x="164" y="148" width="18" height="36" rx="3" fill="#59626b"/>' +
        // gereedschapswagen
        '<rect x="806" y="176" width="138" height="214" rx="8" fill="#c8102e"/><rect x="806" y="176" width="138" height="16" rx="6" fill="#a50d26"/>';
      for (var j = 0; j < 5; j++) s += '<rect x="816" y="' + (200 + j * 36) + '" width="118" height="30" rx="4" fill="#d81d3a" stroke="#a50d26"/><rect x="852" y="' + (212 + j * 36) + '" width="46" height="6" rx="3" fill="url(#g6chrome)"/>';
      s += '<rect x="0" y="388" width="960" height="212" fill="url(#g6floor)"/><rect x="0" y="386" width="960" height="6" fill="#40464c"/>' +
        '<path d="M110 600L246 392" stroke="#f2c200" stroke-width="10"/><path d="M850 600L714 392" stroke="#f2c200" stroke-width="10"/>' +
        '<path d="M0 470H120M840 470H960" stroke="#fff" stroke-opacity=".08" stroke-width="30"/>';
      return s;
    }

    /* ------------------------------ VOORAANZICHT ------------------------------ */
    function headlight(m) {
      var p = 'M' + mx(222, m) + ' 308 L' + mx(352, m) + ' 320 L' + mx(346, m) + ' 356 L' + mx(230, m) + ' 352 Q' + mx(212, m) + ' 332 ' + mx(222, m) + ' 308 Z';
      var s = '<path d="' + p + '" fill="#1b2026" stroke="#0c0f12" stroke-width="2"/>' +
        '<path d="' + p + '" fill="url(#g6lens)" opacity=".5"/>' +
        '<circle cx="' + mx(264, m) + '" cy="333" r="16" fill="#dfe6ec" stroke="#7e8a96" stroke-width="2"/><circle cx="' + mx(264, m) + '" cy="333" r="8" fill="#fff"/>' +
        '<circle cx="' + mx(312, m) + '" cy="338" r="13" fill="#dfe6ec" stroke="#7e8a96" stroke-width="2"/><circle cx="' + mx(312, m) + '" cy="338" r="6" fill="#fff"/>' +
        '<path d="M' + mx(232, m) + ' 347 L' + mx(340, m) + ' 352" stroke="#f8fafc" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M' + mx(228, m) + ' 313 L' + mx(346, m) + ' 324" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>';
      if (S.lights) s += '<ellipse cx="' + mx(288, m) + '" cy="334" rx="86" ry="36" fill="url(#g6glow)"/>';
      if (m) { // linkerkoplamp (rechts in beeld): vocht/condens
        s += '<clipPath id="c6hl"><path d="' + p + '"/></clipPath><g clip-path="url(#c6hl)">' +
          '<rect x="600" y="306" width="150" height="28" fill="#dfe7ee" opacity=".6"/>';
        var r = rng(7);
        for (var i = 0; i < 34; i++) {
          var x = 612 + r() * 122, y = 312 + r() * 26, rr = 1.4 + r() * 2.6;
          s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + rr.toFixed(1) + '" fill="#f4f8fb" fill-opacity=".9" stroke="#5d6f82" stroke-width="1"/>';
        }
        s += '<path d="M640 334 q2 8 0 14 M700 330 q2 9 0 16" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none"/></g>';
      }
      return s;
    }
    function vFront() {
      var s = svgOpen('Vooraanzicht van de klantauto') + bgShop();
      if (S.lights) s += '<path d="M232 474L344 474L440 600L110 600Z" fill="#fffbe0" opacity=".2"/><path d="M728 474L616 474L520 600L850 600Z" fill="#fffbe0" opacity=".2"/>';
      s += '<ellipse cx="480" cy="522" rx="330" ry="22" fill="#000" opacity=".35"/>';
      [205, 691].forEach(function (x) {
        s += '<rect x="' + x + '" y="400" width="64" height="122" rx="14" fill="url(#g6tyre)"/><path d="M' + (x + 10) + ' 484h44M' + (x + 10) + ' 498h44M' + (x + 10) + ' 512h44" stroke="#3a3a3a" stroke-width="3"/>';
      });
      // carrosserie
      s += '<path d="M196 300Q196 284 214 282L746 282Q764 284 764 300L768 452Q768 474 746 476L214 476Q192 474 192 452Z" fill="url(#g6paint)"/>' +
        '<path d="M196 300Q196 284 214 282L746 282Q764 284 764 300L768 452Q768 474 746 476L214 476Q192 474 192 452Z" fill="url(#g6paintS)"/>' +
        '<path d="M322 136L638 136Q656 138 662 152L730 284L230 284L298 152Q304 138 322 136Z" fill="url(#g6paint)"/>' +
        '<path d="M334 150L626 150L706 278L254 278Z" fill="url(#g6glass)"/>' +
        '<path d="M334 150L626 150L706 278L254 278Z" fill="url(#g6glassHi)"/>' +
        '<path d="M230 284L730 284L752 302L208 302Z" fill="#4c719b"/><path d="M300 290Q480 282 660 290" stroke="#6f93bb" stroke-width="2" fill="none"/>' +
        // spiegels
        '<path d="M232 250L196 244Q172 246 170 262L174 276Q190 282 230 272Z" fill="url(#g6paint)" stroke="#1d3352"/>' +
        '<path d="M728 250L764 244Q788 246 790 262L786 276Q770 282 730 272Z" fill="url(#g6paint)" stroke="#1d3352"/>' +
        // grille + logo
        '<path d="M380 326L580 326L568 384L392 384Z" fill="#15171a" stroke="#0a0b0c" stroke-width="2"/>';
      for (var g = 0; g < 5; g++) s += '<path d="M' + (386 + g * 2.4) + ' ' + (336 + g * 10) + 'H' + (574 - g * 2.4) + '" stroke="#3b4148" stroke-width="3"/>';
      s += '<ellipse cx="480" cy="352" rx="20" ry="13" fill="url(#g6chrome)" stroke="#6c757d"/>' +
        // onderbumper
        '<rect x="296" y="430" width="368" height="32" rx="12" fill="#121417"/>';
      for (var h = 0; h < 7; h++) s += '<path d="M' + (316 + h * 50) + ' 436v20" stroke="#272b30" stroke-width="5"/>';
      // richtingaanwijzers in bumper
      s += '<rect x="222" y="408" width="66" height="16" rx="7" fill="#e8920c" stroke="#7a4a00"/><rect x="672" y="408" width="66" height="16" rx="7" fill="#e8920c" stroke="#7a4a00"/>' +
        // kenteken
        '<rect x="408" y="392" width="144" height="32" rx="4" fill="#f7c600" stroke="#111" stroke-width="2"/><rect x="408" y="392" width="16" height="32" rx="3" fill="#1f3f99"/>' +
        '<text x="490" y="415" text-anchor="middle" font-size="19" font-weight="800" fill="#111" letter-spacing="1">XK-482-B</text>';
      // koplampen
      s += tap('p-hlR', 'Koplamp rechtsvoor', [204, 298, 162, 66], headlight(false));
      s += tap('p-hlL', 'Koplamp linksvoor', [594, 298, 162, 66], headlight(true));
      // voorruit: sproeien, strepen, sterretje
      s += '<clipPath id="c6ws"><path d="M334 150L626 150L706 278L254 278Z"/></clipPath><g clip-path="url(#c6ws)" pointer-events="none">';
      if (S.spraying || S.sprayed) {
        var r = rng(3);
        if (S.spraying) for (var i = 0; i < 70; i++) s += '<circle cx="' + (260 + r() * 440).toFixed(0) + '" cy="' + (152 + r() * 124).toFixed(0) + '" r="' + (1 + r() * 2.2).toFixed(1) + '" fill="#d7ecff" opacity=".7"/>';
        // gewist veld bijrijder schoon, bestuurder strepen
        [128, 141, 152, 163, 171].forEach(function (rad, k) {
          var a1 = 6 * Math.PI / 180, a2 = 98 * Math.PI / 180;
          var x1 = 522 + rad * Math.cos(a1), y1 = 272 - rad * Math.sin(a1), x2 = 522 + rad * Math.cos(a2), y2 = 272 - rad * Math.sin(a2);
          s += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'A' + rad + ' ' + rad + ' 0 0 0 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" fill="none" stroke="#e8f3ff" stroke-opacity="' + (k === 2 ? 0.5 : 0.75) + '" stroke-width="' + (k === 2 ? 9 : 1.8) + '"/>';
        });
      }
      s += '</g>';
      s += tap('p-star', 'Voorruit aan bestuurderszijde', [572, 164, 60, 60],
        '<g pointer-events="none"><circle cx="602" cy="194" r="9" fill="#fff" opacity=".18"/><circle cx="602" cy="194" r="2.8" fill="#fff"/>' +
        '<path d="M602 194l-9 -6M602 194l10 -4M602 194l2 11M602 194l-8 7M602 194l12 5M602 194l-1 -11" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g>');
      // ruitenwissers
      var wipR = '<g' + (S.spraying ? ' class="ex6-wipe" style="transform-origin:318px 272px"' : '') + '><path d="M318 274L398 266" stroke="#111" stroke-width="4"/><path d="M322 270L470 259" stroke="#0d0d0d" stroke-width="7" stroke-linecap="round"/><path d="M324 274L468 263" stroke="#2c2c2c" stroke-width="2"/></g><circle cx="318" cy="274" r="7" fill="#1e1e1e"/>';
      var wipL = '<g' + (S.spraying ? ' class="ex6-wipe" style="transform-origin:522px 272px"' : '') + '><path d="M522 274L606 266" stroke="#111" stroke-width="4"/><path d="M526 270L640 262M662 260L700 258" stroke="#0d0d0d" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M640 262L652 261L660 279L648 278Z" fill="#0d0d0d"/><path d="M528 274L636 266" stroke="#2c2c2c" stroke-width="2"/></g><circle cx="522" cy="274" r="7" fill="#1e1e1e"/>';
      s += tap('p-wipR', 'Wisserblad rechtsvoor', [312, 240, 166, 50], wipR);
      s += tap('p-wipL', 'Wisserblad linksvoor', [514, 240, 196, 50], wipL);
      // oriëntatie
      s += pill(220, 574, 'Rechts (bijrijder)', { fs: 18 }) + pill(480, 574, 'Voorkant', { fs: 18, bg: '#1B1918', color: '#fff', stroke: '#1B1918' }) + pill(740, 574, 'Links (bestuurder)', { fs: 18 });
      s += marks('front') + '</svg>';
      return s;
    }

    /* ------------------------------ ACHTERAANZICHT ------------------------------ */
    function taillight(m, brakeOn) {
      var p = 'M' + mx(206, m) + ' 296 L' + mx(352, m) + ' 304 L' + mx(348, m) + ' 352 L' + mx(210, m) + ' 346 Q' + mx(198, m) + ' 322 ' + mx(206, m) + ' 296 Z';
      var s = '<path d="' + p + '" fill="url(#g6red)" stroke="#2a0408" stroke-width="2"/>' +
        // remlichtsegment (boven)
        '<path d="M' + mx(212, m) + ' 300 L' + mx(346, m) + ' 307 L' + mx(345, m) + ' 322 L' + mx(206, m) + ' 318 Z" fill="' + (brakeOn ? '#ff3b4d' : '#7b0d18') + '" stroke="#3a050b"/>' +
        // achterlicht (onder)
        '<path d="M' + mx(206, m) + ' 324 L' + mx(300, m) + ' 327 L' + mx(299, m) + ' 346 L' + mx(210, m) + ' 343 Z" fill="' + (S.lights ? '#d81b2c' : '#5a0a12') + '"/>' +
        // knipperlicht + achteruitrijlicht
        '<path d="M' + mx(304, m) + ' 327 L' + mx(345, m) + ' 328 L' + mx(344, m) + ' 338 L' + mx(304, m) + ' 337 Z" fill="#c77700"/>' +
        '<path d="M' + mx(304, m) + ' 340 L' + mx(344, m) + ' 341 L' + mx(343, m) + ' 349 L' + mx(304, m) + ' 348 Z" fill="#e9edf1"/>' +
        '<path d="M' + mx(212, m) + ' 301 L' + mx(346, m) + ' 308" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>';
      if (S.lights) s += '<ellipse cx="' + mx(255, m) + '" cy="336" rx="56" ry="16" fill="url(#g6rglow)" opacity=".55"/>';
      if (brakeOn) s += '<ellipse cx="' + mx(278, m) + '" cy="312" rx="92" ry="30" fill="url(#g6rglow)"/>';
      return s;
    }
    function vRear() {
      var s = svgOpen('Achteraanzicht van de klantauto') + bgShop();
      s += '<ellipse cx="480" cy="522" rx="330" ry="22" fill="#000" opacity=".35"/>';
      [205, 691].forEach(function (x) {
        s += '<rect x="' + x + '" y="400" width="64" height="122" rx="14" fill="url(#g6tyre)"/><path d="M' + (x + 10) + ' 484h44M' + (x + 10) + ' 498h44M' + (x + 10) + ' 512h44" stroke="#3a3a3a" stroke-width="3"/>';
      });
      s += '<path d="M196 300Q196 284 214 282L746 282Q764 284 764 300L768 452Q768 474 746 476L214 476Q192 474 192 452Z" fill="url(#g6paint)"/>' +
        '<path d="M196 300Q196 284 214 282L746 282Q764 284 764 300L768 452Q768 474 746 476L214 476Q192 474 192 452Z" fill="url(#g6paintS)"/>' +
        '<path d="M330 140L630 140Q648 142 654 156L720 284L240 284L306 156Q312 142 330 140Z" fill="url(#g6paint)"/>' +
        '<path d="M346 166L614 166L688 274L272 274Z" fill="url(#g6glass)"/><path d="M346 166L614 166L688 274L272 274Z" fill="url(#g6glassHi)"/>';
      for (var i = 0; i < 6; i++) s += '<path d="M' + (300 + i * 2) + ' ' + (206 + i * 12) + 'H' + (660 - i * 2) + '" stroke="#c0392b" stroke-opacity=".35" stroke-width="1.2"/>';
      s += '<path d="M480 270L432 214" stroke="#111" stroke-width="5" stroke-linecap="round"/><circle cx="480" cy="270" r="6" fill="#1e1e1e"/>' +
        '<path d="M240 284L720 284L742 300L218 300Z" fill="#4c719b"/>' +
        '<path d="M232 252L196 246Q172 248 170 264L174 278Q190 284 230 274Z" fill="url(#g6paint)" stroke="#1d3352"/>' +
        '<path d="M728 252L764 246Q788 248 790 264L786 278Q770 284 730 274Z" fill="url(#g6paint)" stroke="#1d3352"/>' +
        '<path d="M360 356L600 356" stroke="#1d3352" stroke-width="2"/>';
      // derde remlicht
      s += tap('p-3rd', 'Derde remlicht', [418, 128, 124, 50],
        '<rect x="420" y="144" width="120" height="14" rx="5" fill="#1b1d20"/><rect x="432" y="148" width="96" height="6" rx="3" fill="' + (S.brake ? '#ff3b4d' : '#6b0c16') + '"/>' +
        (S.brake ? '<ellipse cx="480" cy="151" rx="72" ry="14" fill="url(#g6rglow)"/>' : ''));
      // achterlichten
      s += tap('p-tlL', 'Achterlicht linksachter', [196, 286, 162, 74], taillight(false, S.brake));
      s += tap('p-tlR', 'Achterlicht rechtsachter', [602, 286, 162, 74], taillight(true, false));
      // kentekenplaat + verlichting
      s += tap('p-plate', 'Kentekenplaatverlichting', [404, 340, 152, 70],
        '<rect x="420" y="356" width="120" height="10" rx="4" fill="url(#g6chrome)"/>' +
        '<rect x="434" y="364" width="16" height="5" rx="2" fill="' + (S.lights ? '#fffbe6' : '#9aa3ab') + '"/><rect x="510" y="364" width="16" height="5" rx="2" fill="' + (S.lights ? '#fffbe6' : '#9aa3ab') + '"/>' +
        '<rect x="408" y="372" width="144" height="32" rx="4" fill="#f7c600" stroke="#111" stroke-width="2"/><rect x="408" y="372" width="16" height="32" rx="3" fill="#1f3f99"/>' +
        '<text x="490" y="395" text-anchor="middle" font-size="19" font-weight="800" fill="#111" letter-spacing="1">XK-482-B</text>' +
        (S.lights ? '<ellipse cx="442" cy="374" rx="22" ry="12" fill="url(#g6glow)" opacity=".8"/><ellipse cx="518" cy="374" rx="22" ry="12" fill="url(#g6glow)" opacity=".8"/>' : ''));
      // bumper
      s += '<rect x="262" y="428" width="436" height="36" rx="12" fill="#121417"/>' +
        '<rect x="222" y="414" width="34" height="8" rx="3" fill="#8f1420"/><rect x="704" y="414" width="34" height="8" rx="3" fill="#8f1420"/>' +
        '<ellipse cx="320" cy="470" rx="20" ry="9" fill="url(#g6chrome)"/><ellipse cx="320" cy="470" rx="13" ry="5" fill="#111"/>';
      s += pill(220, 574, 'Links (bestuurder)', { fs: 18 }) + pill(480, 574, 'Achterkant', { fs: 18, bg: '#1B1918', color: '#fff', stroke: '#1B1918' }) + pill(740, 574, 'Rechts (bijrijder)', { fs: 18 });
      if (S.brake) s += pill(480, 44, 'Collega trapt het rempedaal in', { fs: 18, bg: '#fff1f3', stroke: '#ED1A3B', color: '#9f1239' });
      s += marks('rear') + '</svg>';
      return s;
    }

    /* ------------------------------ INTERIEUR ------------------------------ */
    function needle(cx, cy, frac, len) {
      var a = (-120 + 240 * frac) * Math.PI / 180;
      return '<path d="M' + cx + ' ' + cy + 'L' + (cx + len * Math.sin(a)).toFixed(1) + ' ' + (cy - len * Math.cos(a)).toFixed(1) + '" stroke="#ff4d2e" stroke-width="3" stroke-linecap="round"/><circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#333"/>';
    }
    function gauge(cx, cy, frac) {
      var s = '<circle cx="' + cx + '" cy="' + cy + '" r="38" fill="#12151a" stroke="#4b5057" stroke-width="2"/>';
      for (var i = 0; i <= 8; i++) {
        var a = (-120 + 30 * i) * Math.PI / 180;
        s += '<path d="M' + (cx + 30 * Math.sin(a)).toFixed(1) + ' ' + (cy - 30 * Math.cos(a)).toFixed(1) + 'L' + (cx + 35 * Math.sin(a)).toFixed(1) + ' ' + (cy - 35 * Math.cos(a)).toFixed(1) + '" stroke="' + (S.ign === 'off' ? '#555' : '#e8eef5') + '" stroke-width="2"/>';
      }
      return s + needle(cx, cy, frac, 28);
    }
    function vInt() {
      var on = S.ign !== 'off';
      var s = svgOpen('Interieur vanaf de bestuurdersstoel');
      // door de voorruit: werkplaats (vaag)
      s += '<rect width="960" height="300" fill="url(#g6wall)"/><g filter="url(#f6blur)" opacity=".8"><rect x="0" y="150" width="960" height="150" fill="url(#p6tile)"/>' +
        '<rect x="240" y="70" width="170" height="150" fill="#cdb48a"/><rect x="640" y="110" width="120" height="180" fill="#c8102e"/></g>' +
        '<path d="M0 0H960V34Q480 58 0 34Z" fill="#cfc8bc"/>' +
        '<path d="M0 30L74 34L196 262L0 262Z" fill="#3b3e43"/><path d="M960 30L890 34L780 262L960 262Z" fill="#3b3e43"/>';
      // binnenspiegel
      s += tap('p-mirror', 'Binnenspiegel', [512, 30, 186, 76],
        '<rect x="597" y="34" width="10" height="20" fill="#2a2c30"/><rect x="518" y="50" width="172" height="48" rx="18" fill="#1b1d20"/>' +
        '<rect x="526" y="56" width="156" height="36" rx="13" fill="url(#g6glass)"/><path d="M548 62L600 88M610 60L660 86" stroke="#fff" stroke-opacity=".18" stroke-width="6"/>');
      // dashboard
      s += '<path d="M0 262Q480 206 960 262L960 380L0 380Z" fill="url(#g6dash)"/>' +
        '<path d="M0 380H960V600H0Z" fill="#1e2125"/>' +
        '<path d="M250 268Q420 204 590 268L590 278L250 278Z" fill="#17191c"/>' +
        '<rect x="266" y="252" width="308" height="94" rx="26" fill="#0a0c0f" stroke="#3a3d42" stroke-width="2"/>';
      var tach = S.ign === 'run' ? 0.13 : 0, spd = 0;
      s += gauge(346, 298, tach) + gauge(494, 298, spd);
      // MIL + andere lampjes
      var milOn = on;
      s += '<g class="tap" data-act="mil" role="button" tabindex="0" aria-label="Motorstoringslampje (MIL)">' +
        (milOn ? '<circle cx="420" cy="292" r="24" fill="url(#g6aglow)" opacity=".7"/>' : '') +
        '<path transform="translate(420 292)" d="M-15 -5h6v-4h11v4h4l4 -3v15l-4 -3h-2v6h-13l-4 -4h-2v-8z" fill="' + (milOn ? '#ffb020' : '#3a3d42') + '" stroke="' + (milOn ? '#7a4a00' : '#2a2c30') + '" stroke-width="1.2"/>' +
        '<rect class="hit" x="394" y="266" width="52" height="52"/></g>';
      var bulb = S.ign === 'on';
      s += '<rect x="402" y="322" width="16" height="11" rx="2" fill="' + (bulb ? '#ff3b3b' : '#33363b') + '"/><path d="M405 322v-2M415 322v-2" stroke="' + (bulb ? '#ff3b3b' : '#33363b') + '" stroke-width="2"/>' +
        '<path d="M426 332h14l4 -6h-6l-2 -3h-8z" fill="' + (bulb ? '#ff3b3b' : '#33363b') + '"/>';
      // middenconsole
      s += '<rect x="604" y="254" width="132" height="84" rx="10" fill="#0a0c0f" stroke="#3a3d42" stroke-width="2"/>' +
        (on ? '<rect x="612" y="262" width="116" height="68" rx="6" fill="#16304f"/><rect x="620" y="300" width="100" height="6" rx="3" fill="#3b82f6"/><rect x="620" y="314" width="60" height="6" rx="3" fill="#60a5fa" opacity=".6"/><circle cx="636" cy="280" r="8" fill="#60a5fa"/>' : '') +
        '<rect x="616" y="352" width="44" height="16" rx="4" fill="#111316"/><rect x="680" y="352" width="44" height="16" rx="4" fill="#111316"/>' +
        '<circle cx="636" cy="400" r="16" fill="#2b2e33" stroke="#4b5057" stroke-width="3"/><circle cx="704" cy="400" r="16" fill="#2b2e33" stroke="#4b5057" stroke-width="3"/>' +
        '<path d="M640 600L650 470Q670 450 690 470L700 600Z" fill="#141619"/><path d="M658 474L666 430" stroke="#8d959c" stroke-width="8" stroke-linecap="round"/><ellipse cx="667" cy="424" rx="16" ry="12" fill="#2b2e33" stroke="#5a6068" stroke-width="2"/>';
      // dashboardkastje + bijrijdersstoel
      s += '<path d="M752 286Q860 270 960 280V356H752Z" fill="#2c2f34"/><path d="M800 334H900" stroke="#1a1c1f" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M744 410Q850 392 960 404V600H744Z" fill="url(#p6fabric)"/><path d="M750 470Q850 456 960 466" stroke="#2a2d31" stroke-width="3" fill="none"/>';
      // kniepaneel, zekeringkast, OBD
      s += '<path d="M110 430H340V548H110Z" fill="#26292e"/><path d="M110 548H360V600H110Z" fill="#0f1113"/>';
      s += tap('p-fuse', 'Klepje zekeringkast', [130, 460, 110, 76],
        '<rect x="142" y="472" width="86" height="54" rx="8" fill="#30343a" stroke="#4a4f56" stroke-width="2"/><rect x="176" y="476" width="18" height="6" rx="3" fill="#1b1d20"/>');
      s += tap('p-obd', 'Aansluiting onder het dashboard', [222, 546, 96, 54],
        '<path d="M238 558L302 558L296 584L244 584Z" fill="#090a0b" stroke="#5b6168" stroke-width="2"/>' +
        (function () { var t = ''; for (var i = 0; i < 8; i++) { t += '<rect x="' + (247 + i * 6) + '" y="564" width="3" height="5" fill="#c9a227"/><rect x="' + (249 + i * 5.4).toFixed(1) + '" y="574" width="3" height="5" fill="#c9a227"/>'; } return t; })());
      // stuur
      s += '<rect x="400" y="560" width="40" height="40" fill="#141619"/>' +
        '<circle cx="420" cy="480" r="122" fill="none" stroke="#17181b" stroke-width="26"/><circle cx="420" cy="480" r="134" fill="none" stroke="#2c2e33" stroke-width="2"/>' +
        '<path d="M300 488L376 478M540 488L464 478M420 600L420 524" stroke="#1b1c20" stroke-width="22" stroke-linecap="round"/>' +
        '<circle cx="420" cy="482" r="46" fill="#1d1f22" stroke="#2f3237"/><ellipse cx="420" cy="482" rx="16" ry="10" fill="url(#g6chrome)"/>';
      // gordel-inzet
      s += '<g filter="url(#f6sh)"><rect x="12" y="62" width="176" height="290" rx="14" fill="#e3dfd8" stroke="#fff" stroke-width="4"/></g>' +
        '<path d="M40 74H160V352H40Z" fill="#d6d1c8" opacity=".6"/>';
      s += tap('p-belt', 'Gordel bestuurder bij de schoudergeleider', [44, 118, 116, 230],
        '<path d="M84 150L118 150L146 350L110 350Z" fill="url(#p6weave)"/>' +
        '<path d="M117 156l9 5l-6 6l10 5l-7 6l11 6l-8 5l10 7l-8 4l9 7l-6 4L124 220L118 156Z" fill="#e3dfd8"/>' +
        '<path d="M117 156l9 5l-6 6l10 5l-7 6l11 6l-8 5l10 7l-8 4l9 7l-6 4" fill="none" stroke="#c5cad0" stroke-width="2"/>' +
        '<path d="M124 166l16 -4M126 178l18 0M127 190l16 4M129 202l15 7M130 212l12 8" stroke="#8d939a" stroke-width="1.6"/>' +
        '<rect x="64" y="128" width="74" height="26" rx="9" fill="#1d1f22"/><rect x="76" y="137" width="50" height="8" rx="4" fill="#4b5057"/><circle cx="101" cy="122" r="7" fill="#9aa3ab"/>');
      s += pill(100, 98, 'Gordel bestuurder', { fs: 16 });
      // scanner op bijrijdersstoel
      if (S.connected) s += '<path d="M270 584C380 640 640 560 790 584" fill="none" stroke="#111" stroke-width="7" stroke-linecap="round"/>';
      s += '<g filter="url(#f6sh)"><rect x="768" y="372" width="180" height="222" rx="20" fill="#f2b705" stroke="#b38600" stroke-width="2"/></g>' +
        '<rect x="780" y="384" width="156" height="198" rx="12" fill="#1d1f22"/>' +
        '<rect x="788" y="392" width="140" height="112" rx="6" fill="' + (S.connected && S.ign !== 'off' ? '#dfe9f2' : '#2e3338') + '"/>';
      if (S.connected && S.read) {
        s += '<text x="858" y="414" text-anchor="middle" font-size="15" font-weight="700" fill="#334155">OBD-II · 1 code</text>' +
          '<text x="858" y="444" text-anchor="middle" font-size="26" font-weight="800" fill="#b91c1c">P0171</text>' +
          '<text x="858" y="468" text-anchor="middle" font-size="15" fill="#0f172a">System too lean</text>' +
          '<text x="858" y="490" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a">bank 1 · actueel</text>';
      } else if (S.connected && S.ign !== 'off') {
        s += '<text x="858" y="444" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a">Verbonden</text><text x="858" y="466" text-anchor="middle" font-size="15" fill="#334155">Klaar om uit te lezen</text>';
      } else if (S.connected) {
        s += '<text x="858" y="452" text-anchor="middle" font-size="15" fill="#cbd5e1">Wacht op contact…</text>';
      } else {
        s += '<text x="858" y="452" text-anchor="middle" font-size="15" fill="#94a3b8">Niet verbonden</text>';
      }
      s += '<circle cx="826" cy="540" r="16" fill="#3a3e44"/><circle cx="890" cy="540" r="16" fill="#3a3e44"/><path d="M820 540h12M884 534l12 6l-12 6z" stroke="#cbd5e1" stroke-width="3" fill="#cbd5e1"/>' +
        '<rect x="840" y="578" width="36" height="20" fill="#111"/>';
      s += pill(858, 362, 'OBD-scanner', { fs: 17 });
      // contactstatus
      var st = S.ign === 'run' ? 'Motor draait (stationair)' : S.ign === 'on' ? 'Contact aan, motor uit' : 'Contact uit';
      s += pill(420, 234, st, { fs: 17, bg: S.ign === 'run' ? '#fffbeb' : '#fff', stroke: S.ign === 'run' ? '#f59e0b' : '#d6d8de' });
      s += marks('int') + '</svg>';
      return s;
    }

    /* ------------------------------ MOTORRUIMTE ------------------------------ */
    function plug(cx, n) {
      var ax = cx - 46, oil = n === 3;
      var s = '<rect x="' + (ax - 6) + '" y="400" width="12" height="16" rx="3" fill="#b9c0c7"/>' +
        '<rect x="' + (ax - 12) + '" y="414" width="24" height="64" rx="7" fill="#f6f6f3" stroke="#c9c9c3"/>';
      for (var i = 0; i < 5; i++) s += '<path d="M' + (ax - 12) + ' ' + (422 + i * 9) + 'h24" stroke="#d6d6d0" stroke-width="2"/>';
      s += '<path d="M' + (ax - 17) + ' 478h34l4 10l-4 12h-34l-4 -12z" fill="url(#g6alu)" stroke="#7d858d"/>' +
        '<rect x="' + (ax - 15) + '" y="500" width="30" height="4" fill="#d4af37"/>' +
        '<rect x="' + (ax - 10) + '" y="504" width="20" height="38" fill="#c7ccd1"/>';
      for (var j = 0; j < 7; j++) s += '<path d="M' + (ax - 10) + ' ' + (507 + j * 5) + 'l20 -3" stroke="#8d959d" stroke-width="1.5"/>';
      s += '<path d="M' + (ax - 4) + ' 542h8l-2 8h-4z" fill="' + (oil ? '#111' : '#d1b384') + '"/><path d="M' + (ax + 8) + ' 540v14h-10" fill="none" stroke="' + (oil ? '#1a1a1a' : '#8e969e') + '" stroke-width="3"/>';
      if (oil) s += '<rect x="' + (ax - 10) + '" y="504" width="20" height="38" fill="#1a1408" opacity=".72"/><path d="M' + (ax - 6) + ' 508v30M' + (ax + 4) + ' 510v26" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>' +
        '<path d="M' + (ax - 2) + ' 556q-3 8 0 12q3 -4 0 -12z" fill="#2a1d08"/>';
      // vergrootglas
      var lx = cx + 40, ly = 470;
      s += '<path d="M' + (ax + 6) + ' 548L' + (lx - 34) + ' ' + (ly + 22) + '" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<circle cx="' + lx + '" cy="' + ly + '" r="46" fill="' + (oil ? '#2b2f33' : '#e7e9ec') + '" stroke="#1B1918" stroke-width="4"/>' +
        '<clipPath id="c6pl' + n + '"><circle cx="' + lx + '" cy="' + ly + '" r="44"/></clipPath><g clip-path="url(#c6pl' + n + ')">' +
        '<rect x="' + (lx - 40) + '" y="' + (ly - 48) + '" width="80" height="40" fill="' + (oil ? '#1c1408' : '#b9bfc5') + '"/>';
      for (var k = 0; k < 4; k++) s += '<path d="M' + (lx - 40) + ' ' + (ly - 44 + k * 10) + 'l80 -6" stroke="' + (oil ? '#4a3a1a' : '#8d959d') + '" stroke-width="3"/>';
      s += '<path d="M' + (lx - 20) + ' ' + (ly - 8) + 'L' + (lx + 20) + ' ' + (ly - 8) + 'L' + (lx + 8) + ' ' + (ly + 18) + 'L' + (lx - 8) + ' ' + (ly + 18) + 'Z" fill="' + (oil ? '#0d0d0d' : '#d8bb8d') + '"/>' +
        '<rect x="' + (lx - 3) + '" y="' + (ly + 16) + '" width="6" height="10" fill="' + (oil ? '#111' : '#a3aab1') + '"/>' +
        '<path d="M' + (lx + 30) + ' ' + (ly - 8) + 'V' + (ly + 34) + 'H' + (lx - 6) + '" fill="none" stroke="' + (oil ? '#151515' : '#8a929a') + '" stroke-width="7"/>';
      if (oil) s += '<path d="M' + (lx - 14) + ' ' + (ly - 2) + 'l6 14M' + (lx + 24) + ' ' + (ly - 4) + 'v20M' + (lx - 30) + ' ' + (ly - 30) + 'l40 -4" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="' + (lx - 4) + '" cy="' + (ly + 34) + '" rx="6" ry="4" fill="#3b2a0c"/><circle cx="' + (lx + 12) + '" cy="' + (ly + 6) + '" r="3" fill="#fff" opacity=".6"/>';
      else s += '<path d="M' + (lx - 10) + ' ' + (ly) + 'l14 4" stroke="#a9adb2" stroke-width="3" stroke-opacity=".6"/>';
      s += '</g>';
      s += '<text x="' + cx + '" y="586" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Cil ' + n + '</text>';
      return s;
    }
    function vMotor() {
      var s = svgOpen('Motorruimte met uitgebouwde bougies');
      s += '<rect width="960" height="372" fill="url(#g6bay)"/>' +
        '<path d="M0 0H960V26Q480 46 0 26Z" fill="#41464c"/><path d="M0 26Q480 46 960 26" stroke="#2a2d31" stroke-width="3" fill="none"/>' +
        '<path d="M0 28L40 32L58 372H0Z" fill="url(#g6paint)"/><path d="M960 28L920 32L902 372H960Z" fill="url(#g6paint)"/>' +
        '<rect x="58" y="344" width="844" height="20" fill="#121417"/>';
      // luchtfilterhuis
      s += '<rect x="66" y="66" width="166" height="146" rx="18" fill="url(#g6plastic)" stroke="#0b0c0e" stroke-width="2"/><path d="M66 100H232" stroke="#0b0c0e" stroke-width="3"/>' +
        '<rect x="60" y="92" width="14" height="18" rx="3" fill="#4b5057"/><rect x="224" y="92" width="14" height="18" rx="3" fill="#4b5057"/>' +
        '<rect x="60" y="174" width="14" height="18" rx="3" fill="#4b5057"/><path d="M66 150H40V120" stroke="#1b1d20" stroke-width="22" fill="none"/>';
      // luchtmassameter
      s += tap('p-lmm', 'Luchtmassameter', [226, 96, 74, 92],
        '<rect x="230" y="122" width="62" height="48" rx="8" fill="url(#g6alu)" stroke="#6c757d"/><rect x="248" y="102" width="28" height="22" rx="4" fill="#111"/>' +
        '<path d="M262 102C262 80 300 74 330 70" stroke="#1d1d1d" stroke-width="5" fill="none"/><path d="M256 102C254 84 280 78 300 76" stroke="#0e7a3a" stroke-width="2" fill="none"/>');
      // inlaatslang (losgeschoten + scheur)
      var hose = '<rect x="292" y="130" width="24" height="32" fill="url(#g6alu)"/>' +
        '<path d="M308 124H452Q468 124 468 146Q468 168 452 168H308Q302 146 308 124Z" fill="#161719" stroke="#050506"/>';
      for (var i = 0; i < 8; i++) hose += '<path d="M' + (346 + i * 11) + ' 126v40" stroke="#2c2e33" stroke-width="3"/>';
      hose += '<path d="M316 126l9 7l-6 6l9 6l-7 6l8 6l-5 8l-4 0l3 -8l-8 -6l7 -6l-9 -6l6 -6l-9 -7z" fill="#c9ced3"/>' +
        '<path d="M300 118l14 -2l8 52l-14 2z" fill="url(#g6chrome)" stroke="#6c757d" transform="rotate(14 310 144)"/>' +
        '<rect x="446" y="120" width="10" height="52" rx="3" fill="url(#g6chrome)" stroke="#6c757d"/>';
      s += tap('p-hose', 'Inlaatslang', [302, 108, 168, 76], hose);
      // gasklephuis, inlaatspruitstuk, kleppendeksel
      s += '<rect x="466" y="118" width="64" height="58" rx="10" fill="url(#g6alu)" stroke="#6c757d"/><circle cx="498" cy="147" r="18" fill="#2b2f33" stroke="#6c757d" stroke-width="3"/>' +
        '<rect x="478" y="176" width="42" height="24" rx="4" fill="#1b1d20"/>' +
        '<path d="M530 124H690Q712 124 712 146V184H530Z" fill="#2c3035" stroke="#15171a"/>';
      for (var r = 0; r < 4; r++) s += '<path d="M' + (560 + r * 38) + ' 184V204" stroke="#2c3035" stroke-width="20"/>';
      s += '<rect x="330" y="204" width="400" height="124" rx="20" fill="url(#g6alu)" stroke="#5b636b" stroke-width="2"/>' +
        '<rect x="346" y="216" width="368" height="100" rx="14" fill="#3c4148" opacity=".55"/>';
      [404, 478, 552, 626].forEach(function (x, k) {
        s += '<circle cx="' + x + '" cy="280" r="20" fill="#0a0a0a" stroke="#8d959c" stroke-width="4"/><text x="' + x + '" y="247" text-anchor="middle" font-size="19" font-weight="800" fill="#f1f5f9">' + (k + 1) + '</text>';
      });
      s += '<circle cx="694" cy="244" r="12" fill="#e7b416" stroke="#8a6a00" stroke-width="2"/>';
      // accu + reservoirs
      s += '<rect x="764" y="62" width="150" height="112" rx="8" fill="#1c1e21" stroke="#000"/><rect x="764" y="62" width="150" height="20" rx="6" fill="#2d3035"/>' +
        '<rect x="782" y="52" width="26" height="18" rx="4" fill="#c81e2d"/><rect x="872" y="52" width="26" height="18" rx="4" fill="#111" stroke="#555"/>' +
        '<rect x="760" y="208" width="80" height="112" rx="14" fill="#f8fafc" fill-opacity=".55" stroke="#c9ced4" stroke-width="2"/><rect x="762" y="246" width="76" height="72" rx="10" fill="#f472b6" opacity=".8"/>' +
        '<path d="M766 236h22M766 290h22" stroke="#111" stroke-width="3"/><circle cx="800" cy="204" r="14" fill="#1b1d20"/>' +
        '<rect x="858" y="214" width="62" height="86" rx="10" fill="#fdf6d8" fill-opacity=".7" stroke="#c9ced4" stroke-width="2"/><rect x="860" y="236" width="58" height="62" rx="8" fill="#e8d27a" opacity=".75"/>' +
        '<path d="M864 230h18M864 276h18" stroke="#111" stroke-width="3"/><rect x="872" y="200" width="34" height="18" rx="5" fill="#1b1d20"/><rect x="880" y="204" width="18" height="8" fill="#f2c200"/>';
      // doek met bougies
      s += '<path d="M24 372H936V594H24Z" fill="url(#p6cloth)"/><path d="M32 380H928V588H32Z" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="7 5"/>';
      [130, 360, 590, 820].forEach(function (cx, k) {
        var n = k + 1;
        s += tap('p-plug' + n, 'Bougie cilinder ' + n, [cx - 100, 392, 196, 172], plug(cx, n));
      });
      s += pill(480, 44, 'Motorkap open · bougies uitgebouwd op de doek', { fs: 18 });
      s += marks('motor') + '</svg>';
      return s;
    }

    /* ------------------------------ ONDERKANT ------------------------------ */
    function treadCard(y0, key, title) {
      var t = S.tyre[key], worn = key === 'RV', val = worn ? '1,4 mm' : '5,2 mm';
      var s = '<rect x="588" y="' + y0 + '" width="358" height="246" rx="14" fill="#fff" stroke="#d6d8de" stroke-width="2"/>' +
        '<text x="606" y="' + (y0 + 30) + '" font-size="20" font-weight="800" fill="#1B1918">' + title + '</text>' +
        '<rect x="604" y="' + (y0 + 44) + '" width="172" height="188" rx="16" fill="' + (worn ? '#2b2b2b' : '#1c1c1c') + '"/>';
      [630, 668, 712, 750].forEach(function (x) {
        s += '<rect x="' + (x - (worn ? 2 : 5)) + '" y="' + (y0 + 44) + '" width="' + (worn ? 4 : 10) + '" height="188" fill="' + (worn ? '#1d1d1d' : '#050505') + '"/>';
        if (worn) s += '<rect x="' + (x - 3) + '" y="' + (y0 + 120) + '" width="6" height="14" fill="#2b2b2b"/>';
      });
      if (!worn) for (var i = 0; i < 9; i++) {
        var yy = y0 + 56 + i * 20;
        s += '<path d="M612 ' + yy + 'l12 8M640 ' + yy + 'l20 8M680 ' + yy + 'l24 8M722 ' + yy + 'l20 8M758 ' + yy + 'l12 8" stroke="#060606" stroke-width="3"/>';
      } else s += '<path d="M612 ' + (y0 + 50) + 'H770" stroke="#fff" stroke-opacity=".06" stroke-width="80"/>';
      // profieldieptemeter
      if (t.m) s += '<path d="M792 ' + (y0 + 116) + 'H712" stroke="#9aa3ab" stroke-width="5"/><path d="M712 ' + (y0 + 110) + 'v12" stroke="#cfd4d9" stroke-width="4"/>';
      s += '<rect x="792" y="' + (y0 + 76) + '" width="140" height="74" rx="12" fill="#f2b705" stroke="#b38600" stroke-width="2"/>' +
        '<rect x="804" y="' + (y0 + 88) + '" width="116" height="48" rx="6" fill="#c9d6ba" stroke="#7b8a6c"/>' +
        '<text x="862" y="' + (y0 + 121) + '" text-anchor="middle" font-size="24" font-weight="800" fill="' + (t.m ? '#1f2a17' : '#7b8a6c') + '">' + (t.m ? val : '--,- mm') + '</text>';
      var msg = !t.m ? 'Tik om te meten' : !t.j ? 'Beoordeel de band' : (worn ? 'Afgekeurd' : 'Goedgekeurd');
      var col = !t.m ? '#475569' : !t.j ? '#b45309' : (worn ? '#b91c1c' : '#12805C');
      s += '<text x="862" y="' + (y0 + 190) + '" text-anchor="middle" font-size="18" font-weight="800" fill="' + col + '">' + msg + '</text>';
      if (S.curTyre === key && !t.j) s += '<rect x="590" y="' + (y0 + 2) + '" width="354" height="242" rx="13" fill="none" stroke="#ED1A3B" stroke-width="3" stroke-dasharray="8 5" class="ex6-pulse"/>';
      return s;
    }
    function vUnder() {
      var s = svgOpen('Onderkant: wielophanging linksvoor en profieldiepte voorbanden');
      s += '<rect width="960" height="600" fill="#2a2e33"/><rect width="572" height="600" fill="url(#g6bay)"/>' +
        '<path d="M0 560H572V600H0Z" fill="#f2c200"/>';
      for (var i = 0; i < 12; i++) s += '<path d="M' + (i * 52) + ' 600l30 -40" stroke="#1B1918" stroke-width="12"/>';
      // band (binnenzijde) + remschijf
      s += '<circle cx="402" cy="318" r="166" fill="#151515"/><circle cx="402" cy="318" r="160" fill="none" stroke="#262626" stroke-width="8"/>' +
        '<circle cx="402" cy="318" r="116" fill="#6f777f"/><circle cx="402" cy="318" r="110" fill="#5b6269"/>' +
        '<circle cx="402" cy="318" r="94" fill="#9aa2a9" stroke="#6c747c" stroke-width="3"/>';
      for (var v = 0; v < 24; v++) {
        var a = v * 15 * Math.PI / 180;
        s += '<path d="M' + (402 + 44 * Math.cos(a)).toFixed(1) + ' ' + (318 + 44 * Math.sin(a)).toFixed(1) + 'L' + (402 + 90 * Math.cos(a)).toFixed(1) + ' ' + (318 + 90 * Math.sin(a)).toFixed(1) + '" stroke="#858d94" stroke-width="2"/>';
      }
      s += '<circle cx="402" cy="318" r="38" fill="#4d545b"/><circle cx="402" cy="318" r="16" fill="#2c3136"/>' +
        '<path d="M470 236Q512 318 470 400L500 410Q546 318 500 226Z" fill="#59606a" stroke="#2c3136" stroke-width="2"/>' +
        // fusee
        '<path d="M372 246L432 246L446 388L404 430L360 400Z" fill="#555c63" stroke="#2c3136" stroke-width="2"/>' +
        '<path d="M372 360L252 392L256 410L380 392Z" fill="#555c63" stroke="#2c3136" stroke-width="2"/>';
      // schokdemper + veer
      var spring = '<rect x="384" y="40" width="36" height="200" rx="6" fill="#262a2f"/><rect x="394" y="34" width="16" height="30" fill="url(#g6chrome)"/><path d="M360 60H444" stroke="#1b1d20" stroke-width="10"/>';
      var sp = 'M364 74'; for (var k = 0; k < 7; k++) sp += 'L440 ' + (88 + k * 20) + 'L364 ' + (98 + k * 20);
      spring += '<path d="' + sp + '" fill="none" stroke="#1e3a8a" stroke-width="9" stroke-linejoin="round"/><path d="' + sp + '" fill="none" stroke="#5b7fd1" stroke-width="2"/>';
      s += tap('p-shock', 'Schokdemper en veer', [352, 30, 100, 210], spring);
      // draagarm + rubber
      s += '<path d="M60 500L360 400L380 430L76 534Z" fill="#4b5157" stroke="#2c3136" stroke-width="2"/><circle cx="372" cy="416" r="14" fill="#3a4046" stroke="#9aa3ab" stroke-width="2"/>';
      s += tap('p-bush', 'Draagarmrubber', [36, 478, 84, 84], '<circle cx="74" cy="518" r="28" fill="#111" stroke="#2b2b2b" stroke-width="3"/><circle cx="74" cy="518" r="11" fill="#9aa1a8"/>');
      // spoorstang + stuurkogel
      s += '<rect x="0" y="388" width="200" height="16" rx="6" fill="url(#g6chrome)"/><rect x="140" y="382" width="22" height="28" rx="3" fill="#7d858d"/>';
      s += tap('p-tie', 'Buitenste stuurkogel', [176, 334, 104, 100],
        '<circle cx="226" cy="402" r="22" fill="#6b7177" stroke="#2c3136" stroke-width="2"/>' +
        '<path d="M204 396Q204 358 228 352Q252 358 252 396Z" fill="#121212" stroke="#000"/>' +
        '<path d="M208 384H248M210 372H246M216 362H240" stroke="#2a2a2a" stroke-width="2"/>' +
        '<path d="M224 354l6 10l-6 8l7 10l-5 9" fill="none" stroke="#9aa1a8" stroke-width="2"/>' +
        '<ellipse cx="238" cy="372" rx="9" ry="6" fill="#c99a33"/><ellipse cx="246" cy="392" rx="6" ry="4" fill="#a87d22"/><path d="M240 398q2 14 -2 22" stroke="#a87d22" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<circle cx="214" cy="378" r="4" fill="#c99a33"/>');
      s += pill(286, 40, 'Linksvoor · wielophanging (op de brug)', { fs: 18 });
      // profiel
      s += '<rect x="572" y="0" width="388" height="600" fill="#eef0f2"/>' + pill(767, 34, 'Profieldiepte voorbanden', { fs: 18 });
      s += tap('tyre-LV', 'Band linksvoor meten', [588, 56, 358, 246], treadCard(56, 'LV', 'Band linksvoor'));
      s += tap('tyre-RV', 'Band rechtsvoor meten', [588, 320, 358, 246], treadCard(320, 'RV', 'Band rechtsvoor'));
      s += marks('under') + '</svg>';
      return s;
    }

    /* ------------------------------------------------------------------
       HTML-OPBOUW
       ------------------------------------------------------------------ */
    var TABS = [['front', 'Vooraanzicht', '🚘'], ['rear', 'Achteraanzicht', '🔴'], ['int', 'Interieur', '🎛️'], ['eng', 'Motor & onderkant', '🔧']];
    function woHeader() {
      return '<div class="rounded-xl border-2 border-gray-200 bg-white p-3 flex flex-wrap gap-x-5 gap-y-2 items-center text-[15px]">' +
        '<div class="font-extrabold">Werkorder WO-24117</div>' +
        '<span class="inline-flex items-center rounded-md border-2 border-black bg-[#F7C600] px-2 py-0.5 font-extrabold tracking-wider">XK-482-B</span>' +
        '<div><span class="text-gray-500">Km-stand:</span> <b>148.327 km</b></div>' +
        '<div><span class="text-gray-500">Werk:</span> <b>onderhoudsbeurt + klacht</b></div>' +
        '<div class="basis-full"><span class="text-gray-500">Klacht klant:</span> <b>“Motorstoringslampje brandt, auto loopt onrustig stationair.”</b></div></div>';
    }
    function btn(act, label, cls, extra) { return '<button type="button" class="btn ' + (cls || 'btn-ghost') + '" data-act="' + act + '"' + (extra || '') + '>' + label + '</button>'; }
    function ctrlHtml() {
      var v = S.tab === 'eng' ? S.sub : S.tab, h = '';
      if (v === 'front') h = btn('lights', S.lights ? '💡 Dimlicht uit' : '💡 Dimlicht aan', S.lights ? 'btn-dark' : 'btn-ghost') + btn('spray', '💦 Sproeien + wissen');
      else if (v === 'rear') h = btn('lights', S.lights ? '💡 Verlichting uit' : '💡 Verlichting aan', S.lights ? 'btn-dark' : 'btn-ghost') + btn('brake', S.brake ? '🦶 Collega laat rem los' : '🦶 Collega trapt rem in', S.brake ? 'btn-primary' : 'btn-ghost');
      else if (v === 'int') h = S.obdOpen ? '' : '<div class="text-[15px] text-gray-700 px-1">Controleer het interieur. Zoek ook de <b>OBD-aansluiting</b> (16-polig) en tik die aan.</div>';
      else if (v === 'under' && S.curTyre && !S.tyre[S.curTyre].j) h = '<div class="text-[15px] font-bold w-full sm:w-auto">Band ' + (S.curTyre === 'LV' ? 'linksvoor' : 'rechtsvoor') + ':</div>' + btn('judge-ok', '✔ Goedkeuren') + btn('judge-bad', '✘ Afkeuren (gebrek)');
      else if (v === 'under') h = '<div class="text-[15px] text-gray-700 px-1">Controleer de wielophanging en meet de profieldiepte van beide voorbanden.</div>';
      else if (v === 'motor') h = '<div class="text-[15px] text-gray-700 px-1">Beoordeel het bougiebeeld per cilinder en controleer het inlaattraject.</div>';
      return h;
    }
    function obdHtml() {
      if (S.tab !== 'int' || !S.obdOpen) return '';
      var st = S.ign === 'run' ? 'Motor draait' : S.ign === 'on' ? 'Contact aan' : 'Contact uit';
      var h = '<div class="rounded-xl border-2 border-gray-200 bg-gray-50 p-3 flex flex-col gap-3">' +
        '<div class="flex flex-wrap items-center gap-x-4 gap-y-1"><div class="font-extrabold">📟 OBD-diagnose</div>' +
        '<div class="text-[15px]">Contactslot: <b>' + st + '</b></div><div class="text-[15px]">Scanner: <b>' + (S.connected ? 'aangesloten' : 'niet aangesloten') + '</b></div></div>';
      if (!S.read) {
        h += '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">' +
          btn('ign-off', '🔑 Contact uit', S.ign === 'off' ? 'btn-dark' : 'btn-ghost') + btn('ign-on', '🔑 Contact aan', S.ign === 'on' ? 'btn-dark' : 'btn-ghost') +
          btn('obd-connect', '🔌 Scanner aansluiten', S.connected ? 'btn-dark' : 'btn-ghost') + btn('obd-read', '📟 Codes uitlezen', 'btn-ghost') + '</div>';
      } else if (S.obdQ < OBDQ.length) {
        var q = OBDQ[S.obdQ];
        h += '<div class="text-[15px]"><span class="text-gray-500">Vraag ' + (S.obdQ + 1) + ' van 4 · foutcode P0171 (actueel)</span><br><span class="text-base">' + q.q + '</span></div>' +
          '<div class="grid gap-2 ' + (q.o.length > 3 ? 'sm:grid-cols-2' : '') + '">' + order('obd' + S.obdQ, q.o.length).map(function (i) {
            var bad = S.woSel['obdbad' + S.obdQ + '_' + i];
            return '<button type="button" class="tile text-[15px] ' + (bad ? 'bad off' : '') + '" data-act="obd-q' + S.obdQ + '-' + i + '">' + E(q.o[i][0]) + '</button>';
          }).join('') + '</div>';
      } else {
        h += '<div class="text-[15px] text-green-800 font-semibold">✔ OBD afgerond: P0171 = Powertrain, generiek, mengsel te arm (bank 1), status actueel. Vervolg: valse lucht zoeken.</div>';
      }
      return h + '</div>';
    }
    var ORD = {};
    function order(key, n) { if (!ORD[key]) { var a = []; for (var i = 0; i < n; i++) a.push(i); ORD[key] = WP.shuffle(a); } return ORD[key]; }

    function render() {
      if (S.phase === 'wo' || S.phase === 'done') { renderWO(); return; }
      var started = S.phase !== 'start';
      var h = '<div class="flex flex-col gap-3">' + woHeader();
      if (!started) {
        h += '<div class="rounded-xl bg-[#1B1918] text-white p-4 flex flex-col sm:flex-row gap-3 sm:items-center">' +
          '<div class="flex-1 text-[15px] leading-relaxed"><b class="text-base">Praktijkexamen.</b> Loop de auto rondom na en tik elk gebrek aan. Lees ook de foutcode uit. Tik je iets aan dat in orde is, dan kost dat 3 punten. Jij bepaalt wanneer de inspectie klaar is.</div>' +
          btn('start', '▶ Start inspectie', 'btn-primary') + '</div>';
      }
      h += '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">' + TABS.map(function (t, i) {
        return '<button type="button" class="btn ' + (S.tab === t[0] && started ? 'btn-dark' : 'btn-ghost') + ' !text-[15px] !px-2"' + (started ? '' : ' disabled') + ' data-act="tab-' + t[0] + '">' + t[2] + ' ' + (i + 1) + '. ' + t[1] + '</button>';
      }).join('') + '</div>';
      if (S.tab === 'eng') h += '<div class="flex gap-2">' + btn('sub-motor', 'Motorruimte', S.sub === 'motor' ? 'btn-dark flex-1' : 'btn-ghost flex-1') + btn('sub-under', 'Onderkant & banden', S.sub === 'under' ? 'btn-dark flex-1' : 'btn-ghost flex-1') + '</div>';
      var v = S.tab === 'eng' ? S.sub : S.tab;
      h += '<div class="rounded-xl overflow-hidden border border-gray-200' + (started ? '' : ' opacity-60') + '">' +
        (v === 'front' ? vFront() : v === 'rear' ? vRear() : v === 'int' ? vInt() : v === 'motor' ? vMotor() : vUnder()) + '</div>';
      if (started) {
        var c = ctrlHtml();
        if (c) h += '<div class="flex flex-wrap gap-2 items-center">' + c + '</div>';
        h += obdHtml();
        h += '<div class="flex flex-wrap items-center gap-3 border-t border-gray-200 pt-3">' +
          '<div class="rounded-xl bg-[#fff1f3] border-2 border-[#ED1A3B] px-4 py-2 font-extrabold" aria-live="polite">🔍 Gevonden: <span data-count>' + S.nFound + '</span></div>' +
          '<div class="text-sm text-gray-600 flex-1 min-w-[160px]">Klaar met alle aanzichten en OBD? Rond dan de inspectie af.</div>' +
          btn('finish-insp', '✅ Inspectie afronden', 'btn-primary') + '</div>';
      }
      h += '</div>';
      stage.innerHTML = h;
    }

    function renderWO() {
      var rows = S.woDone.map(function (r, i) {
        return '<tr class="border-t border-gray-200 align-top"><td class="py-2 pr-2 font-bold">' + (i + 1) + '</td><td class="py-2 pr-2">' + E(r[0]) + '</td><td class="py-2 pr-2">' + E(r[1]) + '</td><td class="py-2">' + E(r[2]) + '</td></tr>';
      }).join('');
      var obdRow = '<tr class="border-t border-gray-200 align-top bg-gray-50"><td class="py-2 pr-2 font-bold">D</td><td class="py-2 pr-2">Motormanagement (OBD)</td><td class="py-2 pr-2">P0171 actueel: mengsel te arm, bank 1</td><td class="py-2">Valse lucht in inlaattraject onderzoeken; na herstel code wissen en live data controleren</td></tr>';
      var h = '<div class="flex flex-col gap-3">' + woHeader() +
        '<div class="rounded-xl border-2 border-gray-300 bg-[#fffef8] p-3 overflow-x-auto"><div class="font-extrabold mb-1">📝 Werkorder – bevindingen inspectie</div>' +
        '<table class="w-full text-sm min-w-[520px]"><thead><tr class="text-left text-gray-500 text-xs uppercase"><th class="pr-2">#</th><th class="pr-2">Locatie</th><th class="pr-2">Bevinding</th><th>Advies / werk</th></tr></thead><tbody>' + obdRow + rows + '</tbody></table>' +
        (S.woDone.length === 0 ? '<div class="text-sm text-gray-500 mt-2">Nog geen regels voor de gevonden gebreken.</div>' : '') + '</div>';
      if (S.phase === 'wo' && S.woIdx < S.woList.length) {
        var d = DEF[S.woList[S.woIdx]], sel = S.woSel;
        h += '<div class="rounded-xl border-2 border-[#ED1A3B] bg-white p-3 flex flex-col gap-3">' +
          '<div><div class="text-xs font-bold uppercase tracking-wide text-gray-500">Regel ' + (S.woIdx + 1) + ' van ' + S.woList.length + '</div>' +
          '<div class="text-lg font-extrabold">Gebrek #' + S.found[d.id] + ': ' + E(d.name) + '</div></div>';
        [['loc', 'Locatie'], ['find', 'Bevinding'], ['adv', 'Advies']].forEach(function (g) {
          var key = d.id + g[0], okI = sel[key + '_ok'];
          h += '<div><div class="font-bold mb-1">' + g[1] + '</div><div class="grid gap-2 ' + (g[0] === 'loc' ? 'sm:grid-cols-3' : '') + '">' +
            order(key, d[g[0]].length).map(function (i) {
              var cls = okI && i === 0 ? 'ok' : okI ? 'off' : sel[key + '_bad' + i] ? 'bad off' : '';
              return '<button type="button" class="tile text-[15px] ' + cls + '" data-act="wo-' + g[0] + '-' + i + '">' + E(d[g[0]][i][0]) + '</button>';
            }).join('') + '</div></div>';
        });
        h += '</div>';
      } else if (S.phase === 'wo') {
        h += '<div class="rounded-xl border-2 border-[#12805C] bg-[#ecfdf5] p-3 flex flex-col sm:flex-row gap-3 sm:items-center"><div class="flex-1 text-[15px]">Alle gevonden gebreken staan op de werkorder. Controleer de regels en lever de werkorder in.</div>' +
          btn('wo-submit', '📤 Werkorder inleveren', 'btn-primary') + '</div>';
      }
      stage.innerHTML = h + '</div>';
    }

    function nodeOf(act) { return stage.querySelector('[data-act="' + act + '"]'); }
    function rerenderErr(title, text, act) { render(); WP.error(title, text, act ? nodeOf(act) : null); }

    /* ------------------------------------------------------------------
       LOGICA
       ------------------------------------------------------------------ */
    function checkViewSteps() {
      if (S.frontLit && S.sprayed) WP.completeStep('front');
      if (S.visited.int) WP.completeStep('int');
      if (S.visited.motor) WP.completeStep('motor');
      if (S.tyre.LV.j && S.tyre.RV.j) WP.completeStep('under');
    }
    function findDefect(id) {
      if (S.found[id]) { WP.info('Al gemarkeerd', 'Dit gebrek heb je al genoteerd als #' + S.found[id] + '.'); return; }
      S.nFound++; S.found[id] = S.nFound;
      render();
      var extra = id === 'hose' && S.obdDone ? ' Dit past bij foutcode P0171 (mengsel te arm): hier komt ongemeten lucht binnen.' : '';
      WP.ok('Afwijking #' + S.nFound + ' gemarkeerd', 'Goed gezien: <b>' + E(DEF[id].name) + '</b>. Kijk goed wát er mis is en wáár het zit: dat zet je straks op de werkorder.' + extra + ' Ga door met de inspectie.');
    }
    function part(act) {
      var p = PARTS[act];
      if (p.need === 'brake' && !S.brake) { WP.info('Remlichten testen', 'Je ziet nu niet of de remlichten werken. Laat je collega het rempedaal intrappen (knop onder de afbeelding).'); return; }
      if (p.need === 'lights' && !S.lights) { WP.info('Verlichting aan', 'Zet eerst de verlichting aan. Anders kun je de kentekenplaatverlichting niet beoordelen.'); return; }
      if (p.def) { findDefect(p.def); return; }
      if (S.okTapped[act]) { WP.info('In orde', p.ok); return; }
      S.okTapped[act] = true;
      rerenderErr('Dit onderdeel is in orde (−3)', p.ok + ' Markeer alleen echte gebreken: een onterechte afkeuring kost de klant geld en jou punten.', act);
    }

    function act(a, node) {
      if (S.phase === 'start') {
        if (a === 'start') {
          S.phase = 'insp'; S.visited.front = true; WP.completeStep('start'); render();
          WP.ok('Inspectie gestart', 'Begin bij het <b>vooraanzicht</b>. Zet het dimlicht aan en test sproeien en wissen. Tik elk gebrek aan. Volgende: kijk ook goed naar de ruit en de koplampen.');
        } else WP.info('Eerst starten', 'Lees de werkorder en tik op <b>Start inspectie</b>.');
        return;
      }
      if (S.phase === 'insp') return actInsp(a, node);
      if (S.phase === 'wo') return actWO(a, node);
    }

    function actInsp(a, node) {
      if (a.indexOf('tab-') === 0) {
        WP.sound.click(); S.tab = a.slice(4); S.curTyre = null;
        var v = S.tab === 'eng' ? S.sub : S.tab; S.visited[v] = true;
        if (S.tab !== 'rear') S.brake = false;
        render(); checkViewSteps();
        var tips = { front: 'Vooraanzicht: verlichting, ruit en wissers.', rear: 'Achteraanzicht: zet de verlichting aan en laat je collega remmen.', int: 'Interieur: controleer gordel, spiegel en dashboard. Zoek de OBD-aansluiting.', motor: 'Motorruimte: beoordeel de bougies en het inlaattraject.', under: 'Onderkant: controleer de wielophanging en meet het profiel.' };
        WP.info(TABS.filter(function (t) { return t[0] === S.tab; })[0][1], tips[v]);
        return;
      }
      if (a === 'sub-motor' || a === 'sub-under') {
        WP.sound.click(); S.sub = a.slice(4); S.visited[S.sub] = true; S.curTyre = null; render(); checkViewSteps();
        WP.info(S.sub === 'motor' ? 'Motorruimte' : 'Onderkant & banden', S.sub === 'motor' ? 'Beoordeel het bougiebeeld per cilinder en controleer het inlaattraject.' : 'Controleer stuurdelen en ophanging. Tik op een band om de profieldiepte te meten.');
        return;
      }
      if (a === 'lights') {
        WP.sound.click(); S.lights = !S.lights; if (S.lights && S.tab === 'front') S.frontLit = true; render(); checkViewSteps(); return;
      }
      if (a === 'spray') {
        WP.sound.click(); S.spraying = true; render();
        later(function () { S.spraying = false; S.sprayed = true; if (S.phase === 'insp') { render(); checkViewSteps(); } }, 900);
        WP.info('Sproeien en wissen', 'Kijk goed naar het zichtveld na het wissen: veegt elk blad de ruit schoon?');
        return;
      }
      if (a === 'brake') {
        WP.sound.click(); S.brake = !S.brake; render();
        if (S.brake) { WP.completeStep('rear'); WP.info('Rem ingetrapt', 'Je collega trapt het rempedaal in. Controleer alle drie de remlichten.'); }
        return;
      }
      if (a === 'mil') { WP.info('Motorstoringslampje (MIL)', 'Dit oranje lampje is de klacht van de klant. Je noteert het niet als los gebrek: zoek de oorzaak met de OBD-scanner.'); return; }
      if (a === 'p-obd') {
        if (!S.obdOpen) { S.obdOpen = true; render(); WP.ok('OBD-aansluiting gevonden', 'De 16-polige diagnosestekker (DLC) zit onder het dashboard, op kniehoogte links. Let op: de motor draait nog. Volgende: maak de auto klaar en sluit de scanner aan.'); }
        else WP.info('OBD-aansluiting', 'Gebruik de knoppen van de OBD-diagnose onder de afbeelding.');
        return;
      }
      if (a === 'ign-off') { WP.sound.click(); S.ign = 'off'; render(); WP.info('Contact uit', 'Motor uit, contact uit. Het dashboard is nu donker.'); return; }
      if (a === 'ign-on') {
        WP.sound.click(); S.ign = 'on'; render();
        WP.info('Contact aan', S.connected ? 'Het contact staat aan (motor uit). De scanner krijgt spanning en maakt verbinding. Volgende: lees de foutcodes uit.' : 'Contact aan, motor uit. Alle controlelampjes branden even ter controle.');
        return;
      }
      if (a === 'obd-connect') {
        if (S.connected) { WP.info('Al aangesloten', 'De scanner is al aangesloten.'); return; }
        if (S.ign !== 'off') {
          S.obdErr = true;
          WP.error('Niet aansluiten met ' + (S.ign === 'run' ? 'draaiende motor (−3)' : 'contact aan (−3)'),
            'Sluit de diagnose-interface aan met <b>contact uit</b>. Bij aansluiten onder spanning kan een spanningspiek de scanner of een regelapparaat storen en mislukt de communicatie vaak. Werkwijze: contact uit → stekker recht en zonder kracht insteken → contact aan.', node);
          return;
        }
        S.connected = true; render();
        WP.ok('Scanner aangesloten', 'Goed: contact uit, stekker recht en zonder kracht in de poort. Let op dat de kabel niet bij de pedalen hangt. Volgende: zet het contact aan.');
        return;
      }
      if (a === 'obd-read') {
        if (!S.connected) { WP.warn('Geen scanner', 'Sluit eerst de scanner aan op de OBD-poort.'); return; }
        if (S.ign !== 'on') { WP.warn('Geen communicatie', 'De scanner krijgt geen verbinding met de motorcomputer: het contact moet aan staan.'); return; }
        S.read = true; render();
        WP.ok('Foutcode uitgelezen', 'De scanner toont <b>P0171 – System too lean (bank 1)</b>, status <b>actueel</b>. Noteer altijd code, omschrijving en status. Volgende: ontcijfer de code.');
        return;
      }
      var mq = a.match(/^obd-q(\d)-(\d)$/);
      if (mq) {
        var qi = +mq[1], oi = +mq[2];
        if (qi !== S.obdQ) return;
        if (oi === 0) {
          S.obdQ++;
          if (S.obdQ >= OBDQ.length) {
            S.obdDone = true; render(); WP.completeStep('obd');
            WP.ok('OBD-diagnose afgerond', 'Een foutcode is een <b>aanwijzing</b>, geen vervangopdracht. P0171 betekent: de motorcomputer moet extra brandstof bijregelen omdat er te veel zuurstof is. Volgende: zoek in de motorruimte naar de oorzaak (valse lucht) en maak de inspectie af.' + (S.found.hose ? ' Je had de gescheurde inlaatslang al gevonden: dat verklaart de code.' : ''));
          } else { render(); WP.ok('Juist', 'Goed. Volgende vraag.'); }
        } else {
          S.woSel['obdbad' + qi + '_' + oi] = true;
          rerenderErr('Niet juist (−3)', OBDQ[qi].o[oi][1], a);
        }
        return;
      }
      if (a === 'tyre-LV' || a === 'tyre-RV') {
        var key = a.slice(5), t = S.tyre[key];
        if (t.j) { WP.info('Al beoordeeld', 'Deze band heb je al beoordeeld.'); return; }
        t.m = true; S.curTyre = key; WP.sound.click(); render();
        WP.info('Profieldiepte gemeten', 'De meter staat in de hoofdgroef. Meetwaarde: <b>' + (key === 'RV' ? '1,4 mm' : '5,2 mm') + '</b>. Keur de band goed of af met de knoppen onder de afbeelding.');
        return;
      }
      if (a === 'judge-ok' || a === 'judge-bad') {
        var k = S.curTyre; if (!k) return;
        var good = (k === 'LV') === (a === 'judge-ok');
        if (!good) {
          WP.error('Onjuiste beoordeling (−3)', k === 'LV' ? '5,2 mm ligt ruim boven het wettelijk minimum van 1,6 mm (advies vervangen bij zomerbanden rond 2 mm). Deze band is goed.' : '1,4 mm ligt onder het wettelijk minimum van <b>1,6 mm</b>. Deze band moet worden afgekeurd: grotere kans op aquaplaning en een langere remweg.', node);
          return;
        }
        S.tyre[k].j = true; S.curTyre = null;
        if (k === 'RV') { checkViewSteps(); findDefect('tyre'); }
        else { render(); checkViewSteps(); WP.ok('Band linksvoor goedgekeurd', '5,2 mm is ruim boven het minimum van 1,6 mm.' + (S.tyre.RV.j ? '' : ' Volgende: meet de band rechtsvoor.')); }
        return;
      }
      if (PARTS[a]) { part(a); return; }
      if (a === 'finish-insp') {
        if (!S.obdDone) { WP.warn('OBD nog niet afgerond', 'De klant komt met een klacht over het motorstoringslampje. Lees eerst de foutcode uit (interieur, OBD-aansluiting) en rond de OBD-vragen af.'); return; }
        var miss = [];
        if (!WP.isDone('front')) miss.push('vooraanzicht (dimlicht + sproeien)');
        if (!WP.isDone('rear')) miss.push('achteraanzicht (remlichten testen)');
        if (!S.visited.motor) miss.push('motorruimte');
        if (!WP.isDone('under')) miss.push('onderkant (beide banden meten)');
        if (miss.length && !S.warnedFinish) { S.warnedFinish = true; WP.warn('Weet je het zeker?', 'Je hebt nog niet alles gecontroleerd: ' + miss.join(', ') + '. Gemiste gebreken kosten punten. Tik nog een keer op <b>Inspectie afronden</b> om toch door te gaan.'); return; }
        S.phase = 'wo'; WP.completeStep('insp');
        S.woList = DEFECTS.filter(function (d) { return S.found[d.id]; }).sort(function (x, y) { return S.found[x.id] - S.found[y.id]; }).map(function (d) { return d.id; });
        S.woIdx = 0; render();
        WP.ok('Inspectie afgerond', 'Je hebt <b>' + S.nFound + '</b> gebrek(en) gemarkeerd. Maak nu per gebrek een werkorderregel: kies de juiste <b>locatie</b>, <b>bevinding</b> en <b>advies</b>. De OBD-regel staat er al.');
        return;
      }
    }

    function actWO(a, node) {
      if (a === 'wo-submit') { WP.completeStep('wo'); S.phase = 'done'; render(); finishExam(); return; }
      var m = a.match(/^wo-(loc|find|adv)-(\d)$/);
      if (!m || S.woIdx >= S.woList.length) return;
      var d = DEF[S.woList[S.woIdx]], g = m[1], i = +m[2], key = d.id + g;
      if (S.woSel[key + '_ok'] || S.woSel[key + '_bad' + i]) return;
      if (i !== 0) { S.woSel[key + '_bad' + i] = true; rerenderErr('Niet juist (−3)', d[g][i][1], a); return; }
      S.woSel[key + '_ok'] = true;
      var all = ['loc', 'find', 'adv'].every(function (x) { return S.woSel[d.id + x + '_ok']; });
      if (!all) { render(); WP.sound.click(); WP.info('Goed', 'Kies nu de andere onderdelen van deze regel.'); return; }
      S.woDone.push([d.loc[0][0], d.find[0][0], d.adv[0][0]]);
      render();
      WP.ok('Werkorderregel compleet', 'Regel ' + S.woDone.length + ' staat op de werkorder.' + (S.woIdx + 1 < S.woList.length ? ' Volgende regel komt eraan.' : ' Alle regels staan erop.'));
      later(function () { if (S.phase === 'wo') { S.woIdx++; render(); } }, 700);
    }

    function finishExam() {
      var found = S.nFound, regels = S.woDone.length, errs = WP.errors;
      var pts = found * 5 + regels * 5 + (S.obdDone ? 10 : 0), aftrek = errs * 3;
      var pct = Math.max(0, Math.min(100, pts - aftrek));
      var rows = DEFECTS.map(function (d) {
        var f = !!S.found[d.id];
        return '<tr class="border-t border-gray-200"><td class="pr-1">' + (f ? '✅' : '❌') + '</td><td class="pr-2">' + E(d.sum) + (f ? '' : ' <b class="text-red-700">(gemist)</b>') + '</td><td class="text-right whitespace-nowrap">' + (f ? '+5 +5' : '0') + '</td></tr>';
      }).join('');
      var summary = '<div class="font-bold mb-1">Scoreoverzicht</div>' +
        '<table class="w-full text-xs mb-2"><tbody>' + rows +
        '<tr class="border-t border-gray-200"><td>📟</td><td>OBD: aansluiten (3) + ontcijferen (3) + vervolgactie (4)</td><td class="text-right">+10</td></tr>' +
        '<tr class="border-t border-gray-200"><td>⛔</td><td>Aftrek: ' + errs + ' fout(en) × 3 punten</td><td class="text-right">−' + aftrek + '</td></tr>' +
        '<tr class="border-t-2 border-gray-400 font-bold"><td></td><td>Totaal (gevonden ' + found + ' van 9)</td><td class="text-right">' + pct + '</td></tr></tbody></table>' +
        '<div class="font-bold mb-1">Leerpunten</div><ul class="list-disc pl-4 text-xs space-y-0.5">' +
        '<li>Links en rechts bepaal je altijd vanaf de bestuurdersstoel.</li>' +
        '<li>Profieldiepte: wettelijk minimum 1,6 mm; banden per as vervangen.</li>' +
        '<li>Een beschadigde gordel wordt nooit gerepareerd, maar compleet vervangen.</li>' +
        '<li>OBD: contact uit bij aansluiten. Een foutcode is een aanwijzing: P0171 → eerst valse lucht en live data controleren.</li>' +
        '</ul>';
      later(function () {
        WP.finish({ pct: pct, summary: summary, title: pct >= 80 ? 'Geslaagd: inspectie en werkorder in orde!' : 'Nog niet geslaagd' });
      }, 400);
      WP.ok('Werkorder ingeleverd', 'Je score wordt berekend…');
    }

    /* ------------------------------------------------------------------
       EVENTS
       ------------------------------------------------------------------ */
    function onClick(e) {
      var n = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!n || !stage.contains(n) || n.disabled) return;
      act(n.getAttribute('data-act'), n);
    }
    function onKey(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var n = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!n || n.tagName === 'BUTTON') return;
      e.preventDefault();
      var a = n.getAttribute('data-act');
      act(a, n);
      var again = nodeOf(a); if (again && again.focus) again.focus();
    }
    stage.addEventListener('click', onClick);
    stage.addEventListener('keydown', onKey);
    render();

    return function cleanup() {
      timers.forEach(clearTimeout);
      stage.removeEventListener('click', onClick);
      stage.removeEventListener('keydown', onKey);
    };
  }
});
