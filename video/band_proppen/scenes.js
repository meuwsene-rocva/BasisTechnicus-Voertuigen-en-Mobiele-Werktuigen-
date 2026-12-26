'use strict';

/**
 * BTVMW Oefenwerkplaats — Exercise 3 "Band proppen" v2.0 Stage Assembler & 60fps Virtual-Clock Engine
 * Zero wall-clock animations: 100% of DOM/SVG state is computed deterministically in window.renderAt(tSec, frameIdx).
 */

const {
  westpoortLogoSvg,
  ICONS,
  CHAPTER_PILLS,
  buildStudioCss,
} = require('./scene_shell');
const {
  buildScene1Html,
  buildScene2Html,
  buildScene3Html,
  buildScene4Html,
} = require('./scenes_part_a');
const {
  buildScene5Html,
  buildScene6Html,
  buildScene7Html,
  buildScene8Html,
} = require('./scenes_part_b');

const STEP_RAIL_DATA = {
  '0A': {
    scene: 's2', icon: 'roadSafe', badge: 'STAP 0A · VOORAF', theme: 'orange',
    title: 'Eigen veiligheid op 80 km/h-weg',
    bullets: [
      '<strong>1. Alarmlichten</strong> direct aanzetten.',
      '<strong>2. Veiligheidsvest</strong> al <strong>ín de auto</strong> aantrekken.',
      '<strong>3. Rechts de berm in</strong> &amp; driehoek op <strong>30–50 m</strong>.',
    ],
    why: 'Met 80 km/h rijdt verkeer <strong>22,2 meter per seconde</strong>. Dichterbij plaatsen geeft achteropkomend verkeer géén reactietijd.',
    good: 'Driehoek op 30–50 m (~2 sec zicht)',
    bad: 'Uitstappen zonder vest of < 15 m plaatsen',
  },
  '0B': {
    scene: 's2', icon: 'zoneCheck', badge: 'STAP 0B · ZONE-KEURING', theme: 'green',
    title: 'Alleen proppen in het loopvlak',
    bullets: [
      'Spuit <strong>zeepsop</strong> op de band om het lek te vinden.',
      'Controleer de plek: zit het lek midden in het <strong>loopvlak</strong>?',
      'Steekkanaal mag <strong>maximaal 6 mm</strong> zijn.',
    ],
    why: 'De <strong>schouder en zijwang</strong> buigen bij elke wielomwenteling sterk in en uit. Een prop werkt daar direct los met klapband-risico.',
    good: 'Loopvlak ≤ 6 mm → veilig te proppen',
    bad: 'Schouder of zijwang → band vervangen!',
  },
  'A1': {
    scene: 's3', icon: 'zeepTang', badge: 'STAP A1 · DEEL A', theme: 'orange',
    title: 'Zeepsop & schroef recht trekken',
    bullets: [
      'Spuit <strong>zeepsop</strong>: belletjes tonen exact het lek.',
      'Trek de schroef met de <strong>tang recht</strong> naar buiten.',
      '<strong>Werk vlot door</strong> zodat restdruk behouden blijft.',
    ],
    why: 'Schuin wrikken scheurt de <strong>staalgordel</strong> verder open. Met restdruk in de band druk je de ruimer en naald straks veel makkelijker in.',
    good: 'Recht uittrekken & vlot doorwerken',
    bad: 'Schuin wrikken of band leeg laten lopen',
  },
  'A2': {
    scene: 's3', icon: 'ruimer', badge: 'STAP A2 · DEEL A', theme: 'orange',
    title: 'Kanaal recht in en uit ruimen',
    bullets: [
      'Steek de <strong>ruimer (rasp)</strong> in dezelfde hoek in het gat.',
      'Beweeg <strong>3× krachtig recht</strong> op en neer.',
      'Maak het steekkanaal schoon, rond en ruw.',
    ],
    why: 'Losse <strong>staalbramen</strong> snijden anders de rubberen veter stuk, en op een glad kanaal dicht het butylrubber niet luchtdicht af.',
    good: 'Recht op en neer → bramen weg & ruw',
    bad: 'Niet ruimen → veter scheurt of lekt',
  },
  'A3': {
    scene: 's3', icon: 'veterNaald', badge: 'STAP A3 · DEEL A', theme: 'orange',
    title: 'Veter half door oog tot 2/3 diepte',
    bullets: [
      'Steek de <strong>veter 50/50</strong> in het midden door de naald.',
      'Druk recht naar binnen tot <strong>twéé derde (2/3)</strong> diepte.',
      'Beide uiteinden steken buiten nog duidelijk uit.',
    ],
    why: 'Bij maar <strong>1/3 diepte</strong> vormt zich binnenin geen lus en schiet de prop los; duw je <strong>te diep</strong>, dan valt de veter los ín de band.',
    good: '50/50 in het oog & precies tot 2/3 diepte',
    bad: '1/3 (schiet los) of 3/3 (valt in de band)',
  },
  'A4': {
    scene: 's3', icon: 'naaldUp', badge: 'STAP A4 · DEEL A', theme: 'orange',
    title: 'Snel recht terug — níét draaien!',
    bullets: [
      'Trek de naald in <strong>één vlotte ruk recht</strong> omhoog.',
      '<strong>Draai het handvat niet</strong> tijdens het terugtrekken!',
      'Het open oog laat de veter binnenin los als dikke <strong>borg-lus</strong>.',
    ],
    why: 'Als je de naald draait, wikkel je de veter om het staal en <strong>trek je hem mee naar buiten</strong>. Recht trekken trekt binnenin een stevige prop-kraag.',
    good: 'Snel recht omhoog → stevige borg-lus',
    bad: 'Kwartslag draaien → veter komt mee eruit',
  },
  'A5': {
    scene: 's4', icon: 'mesSnij', badge: 'STAP A5 · DEEL A', theme: 'warn',
    title: 'Afsnijden op 3–4 mm boven loopvlak',
    bullets: [
      'Snijd de twee uiteinden met een scherp mes netjes af.',
      'Laat <strong>3 tot 4 millimeter</strong> boven het loopvlak staan.',
      'Snijd nooit in de profielblokken van de band.',
    ],
    why: 'Onder het rijden zet het rubber nog iets na. Snijd je <strong>helemaal vlak of te diep</strong>, dan trekt de prop terug in het kanaal en gaat hij lekken.',
    good: '3–4 mm kraagje laten staan (slijt vlak)',
    bad: 'Strak op het rubber snijden → werkt los',
  },
  'A6': {
    scene: 's4', icon: 'compZeep', badge: 'STAP A6 · DEEL A', theme: 'warn',
    title: '2,3 bar, lektest & waarom tijdelijk',
    bullets: [
      'Pomp op tot <strong>2,3 bar</strong> (deursticker) &amp; check met <strong>zeepsop</strong>.',
      'Geen belletjes? Dan kan de auto veilig naar de werkplaats.',
      '<strong>Waarschuw de klant:</strong> dit is géén blijvende reparatie!',
    ],
    why: 'Langs een veter dringt buitenwater tot bij de <strong>staalgordel (roest!)</strong>, én onzichtbare karkasschade aan de binnenkant is nog niet gecontroleerd.',
    good: 'Direct door naar werkplaats voor Deel B',
    bad: 'Blijvend met een noodprop blijven rijden',
  },
  'B1': {
    scene: 's5', icon: 'krijtKern', badge: 'STAP B1 · DEEL B', theme: 'green',
    title: 'Geel bandenkrijt & 0 bar drukloos',
    bullets: [
      'Zet <strong>geel bandenkrijt</strong> op de band precies bij het ventiel.',
      'Draai met de <strong>ventielkerntrekker</strong> de kern eruit tot <strong>0,0 bar</strong>.',
      'Demonteer pas op de machine als de band volledig drukloos is.',
    ],
    why: 'Met de krijtstreep monteer je de band straks op dezelfde positie voor een <strong>betere balans</strong>. Drukloos werken voorkomt gevaarlijke klappen op de hiel.',
    good: 'Krijtstreep bij ventiel + volledig 0,0 bar',
    bad: 'Zonder markering of onder druk demonteren',
  },
  'B2': {
    scene: 's5', icon: 'inspect', badge: 'STAP B2 · DEEL B', theme: 'green',
    title: 'Inner liner in spreider beoordelen',
    bullets: [
      'Open de band in de <strong>bandenspreider</strong> met goed werklicht.',
      'Verwijder de noodprop en bekijk de <strong>inner liner</strong> rondom.',
      'Let scherp op <strong>rubberkruimels</strong> of een <strong>donkere schuurring</strong>.',
    ],
    why: 'Te lang rijden met 1,4 bar of minder verhit en vermaalt de zijwang van binnenuit. Kruimels of een schuurring betekenen <strong>verborgen karkasbreuk</strong>.',
    good: 'Gladde, gave inner liner → door naar B3',
    bad: 'Kruimels of schuurring → direct afkeuren!',
  },
  'B3': {
    scene: 's6', icon: 'boorRuw', badge: 'STAP B3 · DEEL B', theme: 'green',
    title: '6 mm boren & ruwen op lage toeren',
    bullets: [
      'Boor het steekkanaal schoon met een <strong>hardmetalen 6 mm boor</strong>.',
      'Ruw de inner liner rond het gat met de <strong>ruwschijf</strong>.',
      'Werk altijd op <strong>lage toeren</strong> (fluweel-ruw oppervlak).',
    ],
    why: 'Een snelle slijptol <strong>verbrandt en verglaast het rubber</strong>, waardoor vulkanisatievloeistof niet meer kan hechten en je het staal raakt.',
    good: '6 mm boor + ruwschijf op lage toeren',
    bad: 'Slijptol / hoge toeren → verbrand rubber',
  },
  'B4': {
    scene: 's6', icon: 'zuigVoor', badge: 'STAP B4 · DEEL B', theme: 'green',
    title: 'Stof wegzuigen & voorreiniger',
    bullets: [
      '<strong>Zuig</strong> of borstel al het losse slijpstof droog weg.',
      'Reinig en ontvet het ruwvlak met speciale <strong>voorreiniger</strong>.',
      'Gebruik <strong>nooit perslucht, WD-40 of remmenreiniger</strong>.',
    ],
    why: 'Werkplaatsperslucht bevat altijd <strong>olie- en condensnevel</strong> uit de compressor, en WD-40 maakt het rubber vet: de patch laat dan gegarandeerd los.',
    good: 'Stofzuiger + systeem-voorreiniger',
    bad: 'Perslucht, WD-40 of remmenreiniger',
  },
  'B5_MAT': {
    scene: 's6', icon: 'vulkCombi', badge: 'STAP B5a · DEEL B', theme: 'green',
    title: 'Vulkanisatievloeistof MAT drogen',
    bullets: [
      'Strijk een <strong>dunne, egale laag</strong> vulkanisatievloeistof uit.',
      'Wacht rustig (ca. 5–10 min) tot de glans helemaal weg is.',
      'Pas als het vlak <strong>100% MAT</strong> oogt is het plakklaar.',
    ],
    why: 'Zolang de lijm glanst zit er nog oplosmiddel in. Plak je te vroeg, dan sluit je dampen op en ontstaan er <strong>gasbellen onder de patch</strong>.',
    good: 'Volledig MAT laten uitdampen',
    bad: 'Op natte, glanzende lijm plakken',
  },
  'B5_ROLL': {
    scene: 's7', icon: 'vulkCombi', badge: 'STAP B5b · DEEL B', theme: 'green',
    title: 'Combi-prop & midden → buiten rollen',
    bullets: [
      'Steek de <strong>combi-prop van binnenuit</strong> door het 6 mm kanaal.',
      'Trek de steel strak tot de patch vlak op de inner liner ligt.',
      'Rol stevig aan met de <strong>drukroller vanuit het midden naar buiten</strong>.',
    ],
    why: 'Vanuit het midden naar de randen rollen perst <strong>alle ingesloten luchtbelletjes</strong> onder de patch vandaan voor een 100% luchtdichte vulkanisatie.',
    good: 'Vanuit het midden naar alle randen rollen',
    bad: 'Van buiten naar binnen rollen (sluit lucht op)',
  },
  'B6': {
    scene: 's7', icon: 'balansEind', badge: 'STAP B6 · AFMONTEREN', theme: 'green',
    title: 'Vlak snijden, ventiel, 2,3 bar & 0 g',
    bullets: [
      'Snijd de steel buiten <strong>vlak</strong> af &amp; plaats een <strong>nieuw ventiel</strong>.',
      'Monteer met <strong>montagepasta</strong> exact op de <strong>gele krijtstreep</strong>.',
      'Pomp <strong>2,3 bar</strong>, balanceer op <strong>0 gram</strong> &amp; vul de werkorder in.',
    ],
    why: 'De patch zit binnenin al gevulkaniseerd, dus buiten snijd je vlak. De combi-prop voegt massa toe: daarom moet je het wiel altijd op <strong>0 g balanceren</strong>.',
    good: 'Vlak snijden + nieuw ventiel + 0 g balans',
    bad: 'Oud ventiel laten zitten of niet balanceren',
  },
};

function buildStageHtml(timeline, heroDataUri) {
  const chapHtml = CHAPTER_PILLS.map(
    (p) => `<div class="chap-seg" id="chap-${p.id}" data-part="${p.part}">
      <span class="c-top" id="chap-top-${p.id}">${p.top}</span>
      <span class="c-sub">${p.sub}</span>
    </div>`
  ).join('');

  return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8"/>
  <title>BTVMW Oefening 3 — Band proppen & Combi-reparatie (v2.0)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet"/>
  <style>${buildStudioCss()}</style>
</head>
<body>
  <div id="top-accent"></div>
  <header id="top-bar">
    <div class="tb-left">
      ${westpoortLogoSvg(44)}
      <div class="tb-divider"></div>
      <span class="tb-part-badge" id="top-part-badge">INTRO · OEFENING 3</span>
      <div class="tb-title" id="top-scene-title">Praktijkinstructie · Band proppen &amp; combi-reparatie</div>
    </div>
    <div class="tb-right">
      <div class="tb-spec-pill">Band: <strong>205/55 R16</strong></div>
      <div class="tb-spec-pill" id="top-live-bar">Druk: <strong>1,4 bar (LEK)</strong></div>
    </div>
  </header>

  <main id="main-stage">
    ${buildScene1Html(heroDataUri)}
    ${buildScene2Html()}
    ${buildScene3Html()}
    ${buildScene4Html()}
    ${buildScene5Html()}
    ${buildScene6Html()}
    ${buildScene7Html()}
    ${buildScene8Html()}
  </main>

  <footer id="studio-sub">
    <div id="studio-wave">
      <div class="sw-bar" id="sw-b0"></div>
      <div class="sw-bar" id="sw-b1"></div>
      <div class="sw-bar" id="sw-b2"></div>
      <div class="sw-bar" id="sw-b3"></div>
    </div>
    <div id="sub-step-chip">INTRO</div>
    <div id="sub-text"></div>
  </footer>

  <nav id="chap-bar">${chapHtml}</nav>
  <div id="global-prog"><div id="global-prog-fill"></div></div>

  <script>
    const TIMELINE = ${JSON.stringify(timeline)};
    const ICONS_MAP = ${JSON.stringify(ICONS)};
    const STEP_RAIL = ${JSON.stringify(STEP_RAIL_DATA)};
    const PILLS_META = ${JSON.stringify(CHAPTER_PILLS)};

    function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
    function smooth(v) { const x = clamp01(v); return x * x * (3 - 2 * x); }
    function prog(t, t0, t1) { return t1 <= t0 ? 1 : clamp01((t - t0) / (t1 - t0)); }

    window.initStage = async function () {
      await Promise.all([
        document.fonts.load('400 18px Inter'),
        document.fonts.load('500 18px Inter'),
        document.fonts.load('600 18px Inter'),
        document.fonts.load('700 18px Inter'),
        document.fonts.load('800 18px Inter'),
        document.fonts.load('900 18px Inter'),
        document.fonts.load('400 48px Anton'),
      ]);
      await document.fonts.ready;
      const checks = {
        inter400: document.fonts.check('400 18px Inter'),
        inter600: document.fonts.check('600 18px Inter'),
        inter700: document.fonts.check('700 18px Inter'),
        inter800: document.fonts.check('800 18px Inter'),
        inter900: document.fonts.check('900 18px Inter'),
        anton400: document.fonts.check('400 48px Anton'),
      };
      window.renderAt(0, 0);
      return checks;
    };

    let lastRailKey = '';
    function applyRailStep(key) {
      if (!key || key === lastRailKey || !STEP_RAIL[key]) return;
      lastRailKey = key;
      const d = STEP_RAIL[key];
      const p = d.scene;
      const accent = d.theme === 'green' ? '#10B981' : (d.theme === 'warn' ? '#F59E0B' : '#ED7C1A');
      const badgeBg = d.theme === 'green' ? 'rgba(16,185,129,0.20)' : (d.theme === 'warn' ? 'rgba(245,158,11,0.22)' : 'rgba(237,124,26,0.22)');
      const iconBox = document.getElementById(p + '-rail-icon');
      const badgeEl = document.getElementById(p + '-rail-badge');
      const titleEl = document.getElementById(p + '-rail-title');
      const bulEl = document.getElementById(p + '-rail-bullets');
      const whyCard = document.getElementById(p + '-rail-why');
      const whyTxt = document.getElementById(p + '-why-text');
      const goodEl = document.getElementById(p + '-why-good');
      const badEl = document.getElementById(p + '-why-bad');
      if (iconBox) iconBox.innerHTML = ICONS_MAP[d.icon] || '';
      if (badgeEl) {
        badgeEl.textContent = d.badge;
        badgeEl.style.background = badgeBg;
        badgeEl.style.color = accent;
        badgeEl.style.borderColor = accent;
      }
      if (titleEl) titleEl.textContent = d.title;
      if (bulEl) bulEl.innerHTML = d.bullets.map((b) => '<li>' + b + '</li>').join('');
      if (whyCard) whyCard.style.borderColor = accent;
      if (whyTxt) whyTxt.innerHTML = d.why;
      if (goodEl) goodEl.textContent = '✓ ' + d.good;
      if (badEl) badEl.textContent = '✕ ' + d.bad;
    }

    function cueById(id) {
      for (let i = 0; i < TIMELINE.cues.length; i++) {
        if (TIMELINE.cues[i].id === id) return TIMELINE.cues[i];
      }
      return TIMELINE.cues[0];
    }

    function setDisp(id, show) {
      const el = document.getElementById(id);
      if (el) el.style.display = show ? '' : 'none';
    }

    function setAttr(id, attr, val) {
      const el = document.getElementById(id);
      if (el) el.setAttribute(attr, String(val));
    }

    window.renderAt = function (tSec, frameIdx) {
      const totalDur = TIMELINE.totalDurationSec;
      const t = Math.max(0, Math.min(totalDur, tSec));
      const fi = Math.max(0, Math.min(TIMELINE.totalFrames - 1, frameIdx | 0));

      // 1. Active Scene Selection
      let activeScene = TIMELINE.scenes[TIMELINE.scenes.length - 1];
      for (let i = 0; i < TIMELINE.scenes.length; i++) {
        const sc = TIMELINE.scenes[i];
        if (t >= sc.startSec && t < sc.endSec) { activeScene = sc; break; }
      }
      for (let s = 1; s <= 8; s++) {
        const pane = document.getElementById('sc-' + s);
        if (!pane) continue;
        if (s === activeScene.scene) {
          pane.style.display = 'flex';
          const fadeIn = activeScene.xfadeInSec > 0 ? smooth(prog(t, activeScene.startSec, activeScene.startSec + activeScene.xfadeInSec)) : 1;
          pane.style.opacity = (0.18 + 0.82 * fadeIn).toFixed(3);
        } else {
          pane.style.display = 'none';
        }
      }

      document.getElementById('top-part-badge').textContent = activeScene.partBadge;
      document.getElementById('top-scene-title').textContent = activeScene.title;
      document.getElementById('global-prog-fill').style.width = ((t / totalDur) * 100).toFixed(3) + '%';

      // 2. Active Voice Cue & Progressive Subtitles + 4-Bar Equalizer
      let curCue = TIMELINE.cues[0];
      for (let i = 0; i < TIMELINE.cues.length; i++) {
        const c = TIMELINE.cues[i];
        if (t >= c.startSec) curCue = c;
      }

      const wb = TIMELINE.waveBars60fps[fi] || [0, 0, 0, 0];
      for (let b = 0; b < 4; b++) {
        const barEl = document.getElementById('sw-b' + b);
        if (barEl) barEl.style.height = Math.round(7 + 28 * (wb[b] || 0)) + 'px';
      }

      const stepChip = document.getElementById('sub-step-chip');
      stepChip.textContent = curCue.stepId === 'INTRO' ? 'INTRO' : (curCue.stepId === 'SUMMARY' ? 'SAMENVATTING' : 'STAP ' + curCue.stepId);
      stepChip.style.background = curCue.stepId.startsWith('B') || curCue.stepId === 'SUMMARY' ? '#10B981' : '#ED7C1A';

      const subText = document.getElementById('sub-text');
      let htmlChunks = '';
      for (let k = 0; k < curCue.chunks.length; k++) {
        const ch = curCue.chunks[k];
        let cls = 'is-next';
        if (t >= ch.endSec && k + 1 < curCue.chunks.length) cls = 'is-past';
        else if (t >= ch.startSec || k === 0) cls = 'is-now';
        htmlChunks += '<span class="cap-chunk ' + cls + '">' + ch.text + '</span>';
      }
      subText.innerHTML = htmlChunks;

      // 3. Bottom 14-Step Progress Strip
      const doneSet = new Set(curCue.completedStepsBefore || []);
      const allSummary = activeScene.scene === 8;
      for (let i = 0; i < PILLS_META.length; i++) {
        const pm = PILLS_META[i];
        const seg = document.getElementById('chap-' + pm.id);
        const topLbl = document.getElementById('chap-top-' + pm.id);
        if (!seg || !topLbl) continue;
        const isDone = allSummary || doneSet.has(pm.id);
        const isAct = !allSummary && curCue.stepId === pm.id;
        seg.className = 'chap-seg' + (isAct ? ' is-active' : (isDone ? ' is-done' : ''));
        topLbl.textContent = (isDone && !isAct ? '✓ ' : '') + pm.top;
      }

      // 4. Top Live Telemetry Pill
      const topBarEl = document.getElementById('top-live-bar');
      if (activeScene.scene <= 3) topBarEl.innerHTML = 'Druk: <strong>1,4 bar (LEK)</strong>';
      else if (activeScene.scene === 4) topBarEl.innerHTML = 'Druk: <strong>2,3 bar (TIJDELIJK)</strong>';
      else if (activeScene.scene <= 6) topBarEl.innerHTML = 'Druk: <strong>0,0 bar (DRUKLOOS)</strong>';
      else topBarEl.innerHTML = 'Eindcheck: <strong>2,3 bar · 0 g BALANS</strong>';

      // 5. Scene-Specific Deterministic 60fps Mechanical Animations
      const scNum = activeScene.scene;

      if (scNum === 1) {
        const c1 = cueById('s1_c1');
        const c2 = cueById('s1_c2');
        const z = 1.0 + 0.06 * smooth(prog(t, 0, activeScene.endSec));
        const img = document.getElementById('sc1-hero-img');
        if (img) img.style.transform = 'scale(' + z.toFixed(4) + ')';

        // Animate pressure drop from 2,3 bar -> 1,4 bar during s1_c2 opening!
        const dropP = smooth(prog(t, c2.startSec - 0.3, c2.startSec + 1.4));
        const barVal = 2.3 - 0.9 * dropP;
        setAttr('sc1-bar-fill', 'width', Math.round(310 - 115 * dropP));
        const ro = document.getElementById('sc1-bar-readout');
        if (ro) ro.textContent = barVal.toFixed(1).replace('.', ',') + ' bar · LEK IN LOOPVLAK';

        const hissShift = -((t * 28) % 14);
        setAttr('sc1-hiss-lines', 'transform', 'translate(0,' + hissShift.toFixed(1) + ')');
        const cardA = document.getElementById('sc1-card-a');
        const cardB = document.getElementById('sc1-card-b');
        if (cardA && cardB) {
          const inPart2 = t >= c2.startSec + 2.2;
          const inPartB = t >= c2.startSec + 4.0;
          cardA.style.borderColor = inPart2 && !inPartB ? '#ED7C1A' : 'rgba(255,255,255,0.14)';
          cardB.style.borderColor = inPartB ? '#10B981' : 'rgba(255,255,255,0.14)';
        }
      }

      if (scNum === 2) {
        const c21 = cueById('s2_c1');
        const c23 = cueById('s2_c3');
        const in0B = t >= c23.startSec - 0.18;
        setDisp('s2-beat-road', !in0B);
        setDisp('s2-beat-zones', in0B);
        applyRailStep(in0B ? '0B' : '0A');

        if (!in0B) {
          const carX = ((t - activeScene.startSec) * 190) % 760;
          setAttr('s2-traffic-car', 'transform', 'translate(' + carX.toFixed(1) + ',0)');
          const blink = Math.sin(t * Math.PI * 4.0) > 0 ? 1 : 0.22;
          setAttr('s2-hazards', 'opacity', blink);
          const vestP = smooth(prog(t, c21.startSec + 1.5, c21.startSec + 2.3));
          const walkP = smooth(prog(t, c21.startSec + 2.7, c21.startSec + 5.0));
          const triP = smooth(prog(t, c21.startSec + 4.6, c21.startSec + 5.6));
          setAttr('s2-vest-inside', 'opacity', (vestP * (1 - 0.85 * walkP)).toFixed(2));
          setAttr('s2-berm-person', 'opacity', walkP > 0.02 ? '1' : '0');
          setAttr('s2-berm-person', 'transform', 'translate(' + (-640 * walkP).toFixed(1) + ',0)');
          setAttr('s2-triangle', 'opacity', triP.toFixed(2));
        } else {
          // Cyclic wheel-rotation flexing on left & right sidewalls!
          const flex = Math.sin((t - c23.startSec) * 5.2);
          const dx = (flex * 11.0).toFixed(1);
          setAttr('s2-flex-left', 'transform', 'translate(' + (-dx) + ',0)');
          setAttr('s2-flex-right', 'transform', 'translate(' + dx + ',0)');
          const bubScale = 0.92 + 0.12 * Math.sin(t * 9.0);
          setAttr('s2-soap-bubbles', 'transform', 'translate(650,188) scale(' + bubScale.toFixed(3) + ') translate(-650,-188)');
        }
      }

      if (scNum === 3) {
        const cA1 = cueById('s3_c1');
        const cA2 = cueById('s3_c2');
        const cA3 = cueById('s3_c3');
        const cA4 = cueById('s3_c4');

        let stepKey = 'A1';
        if (t >= cA4.startSec - 0.15) stepKey = 'A4';
        else if (t >= cA3.startSec - 0.15) stepKey = 'A3';
        else if (t >= cA2.startSec - 0.15) stepKey = 'A2';
        applyRailStep(stepKey);

        const show34 = stepKey === 'A3' || stepKey === 'A4';
        setDisp('s3-inset-a12', !show34);
        setDisp('s3-inset-a12-txt', !show34);
        setDisp('s3-inset-a34', show34);
        setDisp('s3-inset-a34-txt', show34);

        setDisp('s3-bubbles', stepKey === 'A1' && t < cA1.startSec + 2.4);
        setDisp('s3-screw', stepKey === 'A1');
        setDisp('s3-pliers', stepKey === 'A1');
        setDisp('s3-air-escape', stepKey === 'A1' || stepKey === 'A2');
        setDisp('s3-reamer', stepKey === 'A2');
        setDisp('s3-veter-pushed', show34);
        setDisp('s3-needle', stepKey === 'A3' || (stepKey === 'A4' && t < cA4.startSec + 3.1));

        if (stepKey === 'A1') {
          const pull = smooth(prog(t, cA1.startSec + 1.9, cA1.startSec + 3.4));
          const dy = -56 * pull;
          setAttr('s3-screw', 'transform', 'translate(0,' + dy.toFixed(1) + ')');
          setAttr('s3-pliers', 'transform', 'translate(0,' + dy.toFixed(1) + ')');
          setAttr('s3-live-bar', 'width', Math.round(186 - 36 * pull));
        } else if (stepKey === 'A2') {
          // 3 full straight push-pull rasp strokes!
          const u = prog(t, cA2.startSec + 0.2, cA2.startSec + 3.4);
          const raspY = -28 + 52 * Math.sin(u * Math.PI * 3.0) ** 2;
          setAttr('s3-reamer', 'transform', 'translate(0,' + raspY.toFixed(1) + ')');
          setAttr('s3-channel-wall', 'x', '495');
          setAttr('s3-channel-wall', 'width', '50');
        } else if (stepKey === 'A3') {
          const push = smooth(prog(t, cA3.startSec + 0.3, cA3.startSec + 2.5));
          const ny = -120 * (1 - push);
          setAttr('s3-needle', 'transform', 'translate(0,' + ny.toFixed(1) + ')');
          setAttr('s3-veter-pushed', 'transform', 'translate(0,' + (ny * 0.55).toFixed(1) + ')');
          setAttr('s3-borglus', 'rx', '16');
          setAttr('s3-borglus', 'ry', '12');
        } else {
          const yank = smooth(prog(t, cA4.startSec + 0.8, cA4.startSec + 2.3));
          setAttr('s3-needle', 'transform', 'translate(0,' + (-22 * yank).toFixed(1) + ')');
          setAttr('s3-needle', 'opacity', (1 - yank).toFixed(2));
          setAttr('s3-veter-pushed', 'transform', 'translate(0,0)');
          setAttr('s3-borglus', 'rx', (16 + 38 * yank).toFixed(1));
          setAttr('s3-borglus', 'ry', (12 + 12 * yank).toFixed(1));
        }
      }

      if (scNum === 4) {
        const cA5 = cueById('s4_c1');
        const cA6 = cueById('s4_c2');
        const inA6 = t >= cA6.startSec - 0.15;
        applyRailStep(inA6 ? 'A6' : 'A5');

        const sliceP = smooth(prog(t, cA5.startSec + 0.7, cA5.startSec + 2.4));
        setDisp('s4-knife', !inA6);
        setDisp('s4-excess-tails', sliceP < 0.96 && !inA6);
        if (!inA6) {
          setAttr('s4-knife', 'transform', 'translate(' + (190 * sliceP).toFixed(1) + ',0)');
          setAttr('s4-excess-tails', 'opacity', (1 - sliceP).toFixed(2));
        }

        const pumpP = inA6 ? smooth(prog(t, cA6.startSec + 0.2, cA6.startSec + 1.8)) : 0;
        const deg = -15 + 158 * pumpP;
        setAttr('s4-gauge-needle', 'transform', 'rotate(' + deg.toFixed(1) + ' 1077 238)');
        const pVal = 1.1 + 1.2 * pumpP;
        const r4 = document.getElementById('s4-bar-readout');
        if (r4) r4.textContent = pVal.toFixed(1).replace('.', ',') + (pumpP > 0.92 ? ' bar · LEKVRIJ' : ' bar · POMPEN');
        setDisp('s4-leakfree', inA6 && t >= cA6.startSec + 1.5);

        const xrayP = inA6 ? smooth(prog(t, cA6.startSec + 2.6, cA6.startSec + 4.2)) : 0;
        setAttr('s4-rust-overlay', 'opacity', xrayP.toFixed(2));
      }

      if (scNum === 5) {
        const cB1 = cueById('s5_c1');
        const cB2 = cueById('s5_c2');
        const inB2 = t >= cB2.startSec - 0.16;
        setDisp('s5-beat-wheel', !inB2);
        setDisp('s5-beat-split', inB2);
        applyRailStep(inB2 ? 'B2' : 'B1');

        if (!inB2) {
          const chalkP = smooth(prog(t, cB1.startSec + 0.3, cB1.startSec + 1.8));
          const deflP = smooth(prog(t, cB1.startSec + 2.1, cB1.endSec - 0.2));
          setAttr('s5-chalk-mark', 'opacity', chalkP.toFixed(2));
          setAttr('s5-chalk-tool', 'transform', 'translate(' + (36 * chalkP).toFixed(1) + ',0)');
          setAttr('s5-core-tool', 'opacity', deflP > 0.02 ? '1' : '0.35');
          setAttr('s5-bar-fill', 'width', Math.round(40 + 360 * (1 - deflP)));
          const bTxt = document.getElementById('s5-bar-txt');
          if (bTxt) {
            const bv = 2.3 * (1 - deflP);
            bTxt.textContent = bv.toFixed(1).replace('.', ',') + (deflP > 0.92 ? ' bar · VEILIG' : ' bar · LEEGLOPEN');
          }
        }
      }

      if (scNum === 6) {
        const cB3 = cueById('s6_c1');
        const cB4 = cueById('s6_c2');
        const cB5 = cueById('s6_c3');
        let s6Step = 'B3';
        if (t >= cB5.startSec - 0.15) s6Step = 'B5_MAT';
        else if (t >= cB4.startSec - 0.15) s6Step = 'B4';
        applyRailStep(s6Step);

        const inBuff = s6Step === 'B3' && t >= cB3.startSec + 2.3;
        setDisp('s6-drill', s6Step === 'B3' && !inBuff);
        setDisp('s6-buffer', s6Step === 'B3' && inBuff);
        setDisp('s6-clean-tools', s6Step === 'B4');

        setAttr('s6-card-b3', 'stroke', s6Step === 'B3' ? '#10B981' : 'rgba(255,255,255,0.16)');
        setAttr('s6-card-b4', 'stroke', s6Step === 'B4' ? '#ED7C1A' : 'rgba(255,255,255,0.16)');
        setAttr('s6-card-b5', 'stroke', s6Step === 'B5_MAT' ? '#FACC15' : 'rgba(255,255,255,0.16)');

        if (s6Step === 'B3') {
          if (!inBuff) {
            const dx = 32 * (1 - smooth(prog(t, cB3.startSec + 0.5, cB3.startSec + 1.8)));
            setAttr('s6-drill', 'transform', 'translate(' + dx.toFixed(1) + ',0)');
          } else {
            const orbX = 16 * Math.cos(t * 7.0);
            const orbY = 16 * Math.sin(t * 7.0);
            setAttr('s6-buffer', 'transform', 'translate(' + orbX.toFixed(1) + ',' + orbY.toFixed(1) + ')');
          }
          setAttr('s6-dust-dots', 'opacity', '1');
          setDisp('s6-wet-gloss', false);
          setAttr('s6-matte-glue', 'opacity', '0');
        } else if (s6Step === 'B4') {
          const cleanP = smooth(prog(t, cB4.startSec + 0.3, cB4.startSec + 2.5));
          const swX = 18 * Math.sin(t * 6.0);
          setAttr('s6-clean-tools', 'transform', 'translate(' + swX.toFixed(1) + ',0)');
          setAttr('s6-dust-dots', 'opacity', (1 - cleanP).toFixed(2));
          setDisp('s6-wet-gloss', false);
          setAttr('s6-matte-glue', 'opacity', '0');
        } else {
          setAttr('s6-dust-dots', 'opacity', '0');
          setAttr('s6-matte-glue', 'opacity', '1');
          const dryP = smooth(prog(t, cB5.startSec + 0.8, cB5.startSec + 3.4));
          setDisp('s6-wet-gloss', dryP < 0.97);
          setAttr('s6-wet-gloss', 'opacity', (1 - dryP).toFixed(2));
        }
      }

      if (scNum === 7) {
        const cB5b = cueById('s7_c1');
        const cB6 = cueById('s7_c2');
        const inB6 = t >= cB6.startSec - 0.16;
        setDisp('s7-beat-combi', !inB6);
        setDisp('s7-beat-finish', inB6);
        applyRailStep(inB6 ? 'B6' : 'B5_ROLL');

        if (!inB6) {
          const seatP = smooth(prog(t, cB5b.startSec + 0.2, cB5b.startSec + 1.6));
          setAttr('s7-combiprop', 'transform', 'translate(0,' + (-22 * (1 - seatP)).toFixed(1) + ')');

          const rollU = prog(t, cB5b.startSec + 1.7, cB5b.endSec - 0.2);
          let rx = 0;
          if (rollU > 0) {
            const pass = Math.min(3, Math.floor(rollU * 4));
            const sub = (rollU * 4) - pass;
            const dir = pass % 2 === 0 ? -1 : 1;
            rx = dir * 150 * Math.sin(sub * Math.PI * 0.5);
          }
          setDisp('s7-roller', seatP > 0.85);
          setAttr('s7-roller', 'transform', 'translate(' + rx.toFixed(1) + ',0)');

          // Expel trapped air micro-bubbles outward past patch edges!
          setDisp('s7-trapped-air', rollU < 0.92);
          setAttr('s7-bub-l1', 'cx', (420 - 135 * rollU).toFixed(1));
          setAttr('s7-bub-l2', 'cx', (380 - 105 * rollU).toFixed(1));
          setAttr('s7-bub-r1', 'cx', (560 + 135 * rollU).toFixed(1));
          setAttr('s7-bub-r2', 'cx', (600 + 105 * rollU).toFixed(1));
          setAttr('s7-trapped-air', 'opacity', (1 - rollU).toFixed(2));
        } else {
          const u6 = prog(t, cB6.startSec, cB6.endSec);
          setAttr('s7-bay-1', 'stroke', u6 < 0.26 ? '#FACC15' : '#10B981');
          setAttr('s7-bay-2', 'stroke', (u6 >= 0.26 && u6 < 0.55) ? '#FACC15' : '#10B981');
          setAttr('s7-bay-3', 'stroke', (u6 >= 0.55 && u6 < 0.85) ? '#FACC15' : '#10B981');
          setAttr('s7-bay-4', 'stroke', u6 >= 0.85 ? '#4ADE80' : '#10B981');

          const spinP = clamp01((t - (cB6.startSec + 3.0)) / 2.6);
          const angle = (1 - (1 - spinP) ** 2.4) * 1080;
          setAttr('s7-spin-wheel', 'transform', 'rotate(' + angle.toFixed(1) + ' 194 588)');
          const balTxt = document.getElementById('s7-bal-readout');
          if (balTxt) {
            balTxt.textContent = spinP < 0.82 ? '15 g | 10 g' : '0 g  |  0 g  ✓';
            balTxt.setAttribute('fill', spinP < 0.82 ? '#FDBA74' : '#4ADE80');
          }
        }
      }

      if (scNum === 8) {
        const pulse = 1.0 + 0.025 * Math.sin(t * 4.5);
        const btn = document.getElementById('sc8-cta-btn');
        if (btn) btn.style.transform = 'scale(' + pulse.toFixed(4) + ')';
      }
    };
  </script>
</body>
</html>`;
}

module.exports = { buildStageHtml };
