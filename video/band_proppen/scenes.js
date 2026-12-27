'use strict';

/**
 * BTVMW Oefenwerkplaats — Exercise 3 "Band proppen" v5.0 Full-Video 3D Stage & Split-Cinema Assembler
 */

const {
  westpoortLogoSvg,
  buildStudioCss,
  buildSubtitleHelperJs,
} = require('./scene_shell');
const { buildSculta3dScript } = require('./sculta_3d_stage');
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

function buildStageHtml(timeline) {
  const chapHtml = (timeline.phases || []).map(
    (p) => `<div class="chap-seg" id="chap-${p.id}">
      <div class="ph-num" id="ph-num-${p.id}">${p.num}</div>
      <div class="ph-meta">
        <div class="ph-title">${p.title}</div>
        <div class="ph-sub">${p.sub}</div>
      </div>
      <div class="ph-bar-track"><div class="ph-bar-fill" id="ph-fill-${p.id}"></div></div>
    </div>`
  ).join('');

  return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8"/>
  <title>BTVMW Oefening 3 — Band proppen &amp; Combi-reparatie (v5.0 Full 3D &amp; Lesmateriaal)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet"/>
  <style>
    ${buildStudioCss()}
    #stage-3d-backdrop {
      position: absolute; left: 24px; top: 20px; width: 1144px; height: 770px;
      border-radius: 20px; overflow: hidden; z-index: 1; pointer-events: none;
      background: radial-gradient(circle at 56% 44%, #241F1C 0%, #141312 62%, #0C0B0B 100%);
    }
    #stage-3d-grid {
      position: absolute; inset: 0; opacity: 0.85;
      background-image:
        linear-gradient(rgba(255,255,255,0.036) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,0.036) 1px, transparent 1px);
      background-size: 44px 44px;
    }
    #sc1-hero-bg {
      position: absolute; inset: 0; width: 100%; height: 100%;
      object-fit: cover; opacity: 0.14;
      transform-origin: center center;
    }
    #bp-3d-canvas {
      position: absolute; left: 24px; top: 20px; width: 1144px; height: 770px;
      border-radius: 20px; z-index: 3; display: block; pointer-events: none;
    }
    #bp-3d-pin {
      position: absolute; left: 0; top: 0; z-index: 4; pointer-events: none;
      display: none; align-items: center; gap: 7px;
      transform: translate(12px, -50%);
    }
    .bp-pin-dot {
      width: 11px; height: 11px; border-radius: 50%;
      background: #10B981; border: 2px solid #FFFFFF;
      box-shadow: 0 0 12px rgba(16,185,129,0.9);
      flex-shrink: 0;
    }
    .bp-pin-lbl {
      padding: 4px 10px; border-radius: 999px;
      background: rgba(15, 17, 22, 0.92); border: 1.5px solid #10B981;
      color: #ECFDF5; font-size: 11.5px; font-weight: 800; letter-spacing: 0.04em;
      white-space: nowrap; box-shadow: 0 6px 16px rgba(0,0,0,0.5);
    }
    .scene-pane { z-index: 5; background: transparent; }
    .stage-3d-left { background: transparent !important; box-shadow: none !important; }
  </style>
</head>
<body>
  <div id="top-accent"></div>
  <header id="top-bar">
    <div class="tb-left">
      ${westpoortLogoSvg(42)}
      <div class="tb-divider"></div>
      <span class="tb-part-badge" id="top-part-badge">INTRO · LESMATERIAAL &amp; 3D</span>
      <div class="tb-title" id="top-scene-title">3D Praktijkinstructie · Band proppen met Stappenkaart &amp; Oefening 3</div>
    </div>
    <div class="tb-right">
      <div class="tb-spec-pill">Band: <strong>205/55 R16</strong></div>
      <div class="tb-spec-pill" id="top-live-bar">Druk: <strong>1,4 bar (LEK)</strong></div>
    </div>
  </header>

  <main id="main-stage">
    <div id="stage-3d-backdrop">
      <img id="sc1-hero-bg" src="https://local.sculta/hero-3.webp" alt=""/>
      <div id="stage-3d-grid"></div>
    </div>
    <canvas id="bp-3d-canvas" width="1144" height="770"></canvas>
    <div id="bp-3d-pin"><span class="bp-pin-dot" id="bp-pin-dot"></span><span class="bp-pin-lbl" id="bp-pin-lbl">2/3 DIEPTE</span></div>

    ${buildScene1Html()}
    ${buildScene2Html()}
    ${buildScene3Html()}
    ${buildScene4Html()}
    ${buildScene5Html()}
    ${buildScene6Html()}
    ${buildScene7Html()}
    ${buildScene8Html()}

    <div id="yt-slash-overlay">
      <div class="yt-slash-ribbon" id="yt-slash-ribbon"></div>
      <div class="yt-slash-trail" id="yt-slash-trail"></div>
      <div class="yt-slash-accent" id="yt-slash-accent"></div>
      <div id="yt-stinger-pill">
        <span id="yt-stinger-tag">DEEL A</span>
        <span id="yt-stinger-title">EERST LANGS DE WEG</span>
      </div>
    </div>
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

  <script src="https://local.sculta/three_sculta_runtime.min.js"></script>
  <script>
    const TIMELINE = ${JSON.stringify(timeline)};

    function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
    function smooth(v) { const x = clamp01(v); return x * x * (3 - 2 * x); }
    function prog(t, t0, t1) { return t1 <= t0 ? 1 : clamp01((t - t0) / (t1 - t0)); }

    ${buildSubtitleHelperJs()}
    ${buildSculta3dScript()}

    const STINGER_META = {
      2: { tag: 'STAP 0A–0B', title: 'EERST LANGS DE WEG · VEILIG & ZONE', color: '#ED7C1A', grad: 'linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 52%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
      3: { tag: 'DEEL A · 3D', title: 'NOODPROP STAP VOOR STAP (A1–A4)', color: '#ED7C1A', grad: 'linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 52%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
      5: { tag: 'DEEL B · 3D', title: 'DAARNA IN DE WERKPLAATS (0 BAR)', color: '#10B981', grad: 'linear-gradient(90deg, #059669 0%, #10B981 52%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
      7: { tag: 'COMBI-PROP', title: 'VAN BINNENUIT & 0 GRAM BALANS', color: '#10B981', grad: 'linear-gradient(90deg, #059669 0%, #10B981 52%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
      8: { tag: 'TIPS & TRUCS', title: 'STAPPENKAART & START OEFENING 3!', color: '#ED7C1A', grad: 'linear-gradient(90deg, #10B981 0%, #ED7C1A 50%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
    };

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
      const imgs = Array.from(document.querySelectorAll('img'));
      await Promise.all(imgs.map((im) => im.decode().catch(() => {})));
      await window.initBandProppen3D();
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

    function setText(id, txt) {
      const el = document.getElementById(id);
      if (el && el.textContent !== txt) el.textContent = txt;
    }

    window.renderAt = function (tSec, frameIdx) {
      const totalDur = TIMELINE.totalDurationSec;
      const t = Math.max(0, Math.min(totalDur, tSec));
      const fi = Math.max(0, Math.min(TIMELINE.totalFrames - 1, frameIdx | 0));

      // 1. Active Scene & YouTube v2 Diagonal Speed-Slash / Dolly Transitions
      let activeScene = TIMELINE.scenes[TIMELINE.scenes.length - 1];
      for (let i = 0; i < TIMELINE.scenes.length; i++) {
        const sc = TIMELINE.scenes[i];
        if (t >= sc.startSec && t < sc.endSec) { activeScene = sc; break; }
      }

      let transIn = null;
      let transOut = null;
      let transU = 0;
      let transMajor = false;
      for (let i = 1; i < TIMELINE.scenes.length; i++) {
        const scIn = TIMELINE.scenes[i];
        const isMaj = !!STINGER_META[scIn.scene];
        const hw = isMaj ? 0.28 : 0.18;
        if (t > scIn.startSec - hw && t < scIn.startSec + hw) {
          transIn = scIn.scene;
          transOut = TIMELINE.scenes[i - 1].scene;
          transU = smooth(prog(t, scIn.startSec - hw, scIn.startSec + hw));
          transMajor = isMaj;
          break;
        }
      }

      const visScenes = new Set([activeScene.scene]);
      if (transIn) { visScenes.add(transIn); visScenes.add(transOut); }

      for (let s = 1; s <= 8; s++) {
        const pane = document.getElementById('sc-' + s);
        if (!pane) continue;
        if (!visScenes.has(s)) {
          pane.style.display = 'none';
          pane.style.opacity = '1';
          pane.style.transform = '';
          pane.style.clipPath = '';
          pane.style.zIndex = '4';
        } else if (transIn && s === transOut) {
          pane.style.display = 'flex';
          pane.style.zIndex = '5';
          pane.style.clipPath = '';
          if (transMajor) {
            pane.style.opacity = (1 - 0.35 * transU).toFixed(3);
            pane.style.transform = 'scale(' + (1 - 0.045 * transU).toFixed(4) + ') translateX(' + (-72 * transU).toFixed(1) + 'px)';
          } else {
            pane.style.opacity = (1 - transU).toFixed(3);
            pane.style.transform = 'scale(' + (1 + 0.035 * transU).toFixed(4) + ')';
          }
        } else if (transIn && s === transIn) {
          pane.style.display = 'flex';
          pane.style.zIndex = '6';
          if (transMajor) {
            const leadTop = -18 + 136 * transU;
            const leadBot = leadTop - 11;
            pane.style.opacity = '1';
            pane.style.clipPath = 'polygon(0% 0%, ' + leadTop.toFixed(2) + '% 0%, ' + leadBot.toFixed(2) + '% 100%, 0% 100%)';
            pane.style.transform = 'scale(' + (1.03 - 0.03 * transU).toFixed(4) + ')';
          } else {
            pane.style.clipPath = '';
            pane.style.opacity = transU.toFixed(3);
            pane.style.transform = 'scale(' + (0.97 + 0.03 * transU).toFixed(4) + ')';
          }
        } else {
          pane.style.display = 'flex';
          pane.style.opacity = '1';
          pane.style.transform = '';
          pane.style.clipPath = '';
          pane.style.zIndex = '5';
        }
      }

      // v2 Dual-Ribbon + Accent Speed-Slash Overlay
      const slashOv = document.getElementById('yt-slash-overlay');
      if (slashOv) {
        if (transIn && transMajor) {
          const meta = STINGER_META[transIn];
          slashOv.style.display = 'block';
          const slashX = -260 + 2360 * transU;
          const rib = document.getElementById('yt-slash-ribbon');
          const trl = document.getElementById('yt-slash-trail');
          const acc = document.getElementById('yt-slash-accent');
          if (rib) {
            rib.style.left = slashX.toFixed(1) + 'px';
            rib.style.background = meta.grad;
          }
          if (trl) trl.style.left = (slashX + 114).toFixed(1) + 'px';
          if (acc) {
            acc.style.left = (slashX - 28).toFixed(1) + 'px';
            acc.style.background = meta.color;
          }

          const pill = document.getElementById('yt-stinger-pill');
          const pTag = document.getElementById('yt-stinger-tag');
          const pTit = document.getElementById('yt-stinger-title');
          if (pill && pTag && pTit) {
            pTag.textContent = meta.tag;
            pTag.style.background = meta.color;
            pTit.textContent = meta.title;
            pill.style.borderColor = meta.color;
            const bell = Math.sin(Math.PI * transU);
            const popS = 0.86 + 0.18 * Math.pow(bell, 0.60);
            pill.style.opacity = Math.min(1, bell * 1.45).toFixed(3);
            pill.style.transform = 'translate(-50%, -50%) scale(' + popS.toFixed(4) + ')';
          }
        } else {
          slashOv.style.display = 'none';
        }
      }

      // 2. Persistent Full-Video 60fps 3D Stage across ALL 8 Scenes!
      const heroBg = document.getElementById('sc1-hero-bg');
      if (heroBg) {
        heroBg.style.display = activeScene.scene === 1 ? 'block' : 'none';
      }
      window.renderBandProppen3D(t, activeScene.scene, { cueById });

      // 3. Top Bar & Global Progress
      document.getElementById('top-part-badge').textContent = activeScene.partBadge;
      document.getElementById('top-scene-title').textContent = activeScene.title;
      document.getElementById('global-prog-fill').style.width = ((t / totalDur) * 100).toFixed(3) + '%';

      const topBarEl = document.getElementById('top-live-bar');
      if (activeScene.scene <= 3) topBarEl.innerHTML = 'Druk: <strong>1,4 bar (LEK)</strong>';
      else if (activeScene.scene === 4) topBarEl.innerHTML = 'Druk: <strong>2,3 bar (TIJDELIJK)</strong>';
      else if (activeScene.scene <= 6) topBarEl.innerHTML = 'Druk: <strong>0,0 bar (DRUKLOOS)</strong>';
      else topBarEl.innerHTML = 'Eindcheck: <strong>2,3 bar · 0 g BALANS</strong>';

      // 4. Clean Scene-Cut Subtitle Selection + 4-Bar Voice Equalizer
      const curCue = selectActiveCueForScene(TIMELINE.cues, activeScene.scene, t);
      const waveArr = TIMELINE.waveBars60fps || TIMELINE.waveEnv || [];
      const wb = waveArr[fi] || [0, 0, 0, 0];
      for (let b = 0; b < 4; b++) {
        const barEl = document.getElementById('sw-b' + b);
        if (barEl) barEl.style.height = Math.round(7 + 28 * (wb[b] || 0)) + 'px';
      }

      if (curCue) {
        const stepChip = document.getElementById('sub-step-chip');
        stepChip.textContent = curCue.stepTag || 'INSTRUCTIE';
        const isGreenPhase = activeScene.scene >= 5 && activeScene.scene <= 7;
        stepChip.style.background = isGreenPhase ? '#10B981' : '#ED7C1A';
        const chipAge = t - curCue.startSec;
        const chipScale = (chipAge >= 0 && chipAge < 0.28) ? (0.90 + 0.10 * springPop(chipAge / 0.28)) : 1.0;
        stepChip.style.transform = 'scale(' + chipScale.toFixed(4) + ')';

        const subText = document.getElementById('sub-text');
        const beforeSpeech = t < curCue.startSec - 0.04;
        let htmlChunks = '';
        for (let k = 0; k < curCue.chunks.length; k++) {
          const ch = curCue.chunks[k];
          let cls = 'is-next';
          if (!beforeSpeech) {
            if (t >= ch.endSec && k + 1 < curCue.chunks.length) cls = 'is-past';
            else if (t >= ch.startSec || k === 0) cls = 'is-now';
          }
          htmlChunks += '<span class="cap-chunk ' + cls + '">' + ch.text + '</span>';
        }
        if (subText.innerHTML !== htmlChunks) subText.innerHTML = htmlChunks;
      }

      // 5. Bottom 4 Working-Memory Phase Blocks
      const phases = TIMELINE.phases || [];
      const allSummary = activeScene.scene === 8;
      for (let i = 0; i < phases.length; i++) {
        const ph = phases[i];
        const seg = document.getElementById('chap-' + ph.id);
        const numEl = document.getElementById('ph-num-' + ph.id);
        const fillEl = document.getElementById('ph-fill-' + ph.id);
        if (!seg || !numEl || !fillEl) continue;
        const isDone = allSummary || t >= ph.endSec;
        const isAct = !allSummary && t >= ph.startSec && t < ph.endSec;
        seg.className = 'chap-seg' + (isAct ? ' is-active' : (isDone ? ' is-done' : ''));
        numEl.textContent = isDone ? '✓' : ph.num;
        const pFill = isDone ? 100 : (isAct ? prog(t, ph.startSec, ph.endSec) * 100 : 0);
        fillEl.style.width = pFill.toFixed(1) + '%';
        fillEl.style.background = ph.part === 'B' || isDone ? '#10B981' : '#ED7C1A';
      }

      // 6. Scene-Specific HUD & Oefening 3 Dock Synchronization
      if (visScenes.has(1)) {
        const c1 = cueById('s1_c1');
        const c2 = cueById('s1_c2');
        const splitT = c2.startSec - 0.16;
        const inAct2 = t >= splitT;
        setDisp('sc1-act1-hud', !inAct2);
        setDisp('sc1-act2-hud', inAct2);

        if (!inAct2) {
          const p1 = springPop(prog(t, 0.04, 0.50));
          const p2 = springPop(prog(t, 0.16, 0.64));
          const k1 = document.getElementById('sc1-k1');
          const k2 = document.getElementById('sc1-k2');
          if (k1) {
            k1.style.opacity = clamp01(t / 0.22).toFixed(3);
            k1.style.transform = 'translateX(' + (-48 * (1 - p1)).toFixed(1) + 'px)';
          }
          if (k2) {
            k2.style.opacity = clamp01((t - 0.10) / 0.22).toFixed(3);
            k2.style.transform = 'skewX(-8deg) scale(' + (0.80 + 0.20 * p2).toFixed(4) + ')';
          }
          const dropP = smooth(prog(t, c1.startSec + 0.50, c1.startSec + 2.00));
          const barVal = 2.3 - 0.9 * dropP;
          const bf = document.getElementById('sc1-bar-fill');
          if (bf) bf.style.width = (88 - 34 * dropP).toFixed(1) + '%';
          setText('sc1-bar-readout', barVal.toFixed(1).replace('.', ',') + (dropP > 0.7 ? ' bar · LEK!' : ' bar'));
        }
      }

      if (visScenes.has(2)) {
        const c23 = cueById('s2_c3');
        const inZones = t >= c23.startSec - 0.18;
        setDisp('s2-hud-road', !inZones);
        setDisp('s2-hud-zones', inZones);
        setDisp('s2-tip-1', !inZones);
        setDisp('s2-tip-2', inZones);
        setText(
          's2-3d-top-l',
          inZones
            ? '3D BANDDOORSNEDE · STAP 0B: LOOPVLAK VS. VERENDE ZIJWANG'
            : '3D N-WEG 80 KM/H · EERST EIGEN VEILIGHEID (STAP 0A)'
        );
      }

      if (visScenes.has(3)) {
        const cA1 = cueById('s3_c1');
        const cA2 = cueById('s3_c2');
        const cA3 = cueById('s3_c3');
        const cA4 = cueById('s3_c4');
        let stepIdx = 1;
        let stepLabel = '3D DOORSNEDE · STAP A1: ZEEPSOP & SCHROEF RECHT TREKKEN';
        if (t >= cA4.startSec - 0.16) {
          stepIdx = 5;
          stepLabel = '3D DOORSNEDE · STAP A4: RECHT OMHOOG ZONDER DRAAIEN → BORG-LUS';
        } else if (t >= cA3.startSec - 0.16) {
          stepIdx = 4;
          stepLabel = '3D DOORSNEDE · STAP A3: VETER HALF DOOR OOG TOT 2/3 DIEPTE';
        } else if (t >= cA2.startSec - 0.16) {
          stepIdx = 3;
          stepLabel = '3D DOORSNEDE · STAP A2: 3× RECHT OP EN NEER RUIMEN';
        } else if (t >= cA1.startSec + 1.15) {
          stepIdx = 2;
        }
        setText('s3-3d-step-pill', stepLabel);
        const showFout = stepIdx >= 4;
        setDisp('s3-fout-box', showFout);
        if (showFout) {
          setText(
            's3-fout-txt',
            stepIdx === 4
              ? '1/3 diepte zit niet voorbij het karkas → schiet direct los!'
              : 'Naald draaien bij uittrekken wikkelt de veter weer mee naar buiten!'
          );
        }

        for (let b = 1; b <= 5; b++) {
          const btn = document.getElementById('s3-tb-' + b);
          if (!btn) continue;
          btn.className = 's3-tool-btn' + (b === stepIdx ? ' is-on' : (b < stepIdx ? ' is-done' : ''));
        }

        // Animate 3x repeat badge dots ('▶ Animatie 1 van 3' .. '3 van 3')
        const repNum = (Math.floor(Math.max(0, t - cA1.startSec) * 0.9) % 3) + 1;
        setText('s3-rep-txt', '▶ Animatie ' + repNum + ' van 3');
        for (let d = 1; d <= 3; d++) {
          const dot = document.getElementById('s3-dot-' + d);
          if (dot) dot.className = 'wp-rep-dot' + (d <= repNum ? ' on' : '');
        }
      }

      if (visScenes.has(4)) {
        const cA5 = cueById('s4_c1');
        const cA6 = cueById('s4_c2');
        const pumpU = smooth(prog(t, cA5.endSec - 1.2, cA5.endSec + 0.1));
        const pVal = 1.4 + 0.9 * pumpU;
        setText('s4-lcd-bar', pVal.toFixed(1).replace('.', ',') + (pumpU > 0.92 ? ' bar ✓' : ' bar'));
        const inXray = t >= cA6.startSec - 0.12;
        setText(
          's4-3d-top-l',
          inXray
            ? '3D RÖNTGEN · WAAROM TIJDELIJK: VOCHT GEEFT ROEST IN STAALGORDEL'
            : '3D AFWERKING · STAP A5: 3–4 MM KRAAG LATEN STAAN'
        );
      }

      if (visScenes.has(5)) {
        const cB1 = cueById('s5_c1');
        const cB2 = cueById('s5_c2');
        const inB2 = t >= cB2.startSec - 0.18;
        setDisp('s5-hud-b1', !inB2);
        setDisp('s5-hud-b2', inB2);
        setText(
          's5-3d-top-l',
          inB2
            ? '3D BANDENSPREIDER · STAP B2: INNER LINER KEUREN OP KRUIMELS'
            : '3D WERKPLAATS · STAP B1: GEEL KRIJT & 0,0 BAR DRUKLOOS'
        );
        if (!inB2) {
          const deflU = smooth(prog(t, cB1.startSec + 2.0, cB1.endSec + 0.35));
          const bVal = 2.3 * (1 - deflU);
          setText('s5-3d-bar-pill', '✓ 2. VENTIELKERN ERUIT → ' + bVal.toFixed(1).replace('.', ',') + ' BAR');
        }
      }

      if (visScenes.has(6)) {
        const cB4 = cueById('s6_c2');
        const cB5 = cueById('s6_c3');
        let topTxt = '3D INNER LINER · STAP B3: 6 MM BOREN & LAGE TOEREN RUWEN';
        let matTxt = '⏱ VULKANISATIEVLOEISTOF: EERST REINIGEN';
        if (t >= cB5.startSec - 0.16) {
          topTxt = '3D VULKANISATIEVLOEISTOF · STAP B5A: VAN NATTE GLANS NAAR 100% MAT';
          const dryU = smooth(prog(t, cB5.startSec + 0.85, cB5.endSec - 0.30));
          matTxt = dryU > 0.72
            ? '✓ 100% MAT GEDROOGD (KLAAR VOOR COMBI-PROP!)'
            : '⏳ NOG NAT & GLANZEND — WACHT 5–10 MINUTEN!';
        } else if (t >= cB4.startSec - 0.16) {
          topTxt = '3D REINIGEN · STAP B4: DROOG WEGZUIGEN & VOORREINIGER';
          matTxt = '✕ NOOIT PERSLUCHT, WD-40 OF REMMENREINIGER';
        }
        setText('s6-3d-top-l', topTxt);
        setText('s6-3d-mat-pill', matTxt);
      }

      if (visScenes.has(7)) {
        const cB6a = cueById('s7_c2');
        const cB6b = cueById('s7_c3');
        const inFinish = t >= cB6a.startSec - 0.18;
        setDisp('s7-hud-combi', !inFinish);
        setDisp('s7-hud-finish', inFinish);
        setText(
          's7-3d-top-l',
          inFinish
            ? '3D EINDMONTAGE · STAP B6: 0 MM VLAK, NIEUW VENTIEL & 0 G BALANS'
            : '3D COMBI-PROP · STAP B5B: VAN BINNENUIT & MIDDEN → BUITEN'
        );
        if (inFinish) {
          const spinU = clamp01((t - cB6b.startSec) / 2.4);
          setText(
            's7-3d-bal-pill',
            t < cB6b.startSec
              ? 'NIEUW VENTIEL + MONTAGEPASTA OP KRIJTSTREEP'
              : (spinU < 0.75 ? 'BALANCEREN: 15 G | 10 G → KALIBREREN...' : '✓ 2,3 BAR & BALANS: 0 G | 0 G ✓')
          );
        }
      }

      if (visScenes.has(8)) {
        const pulse = 1.0 + 0.022 * Math.sin(t * 4.6);
        const btn = document.getElementById('sc8-cta-btn');
        if (btn) btn.style.transform = 'scale(' + pulse.toFixed(4) + ')';
      }
    };
  </script>
</body>
</html>`;
}

module.exports = { buildStageHtml };
