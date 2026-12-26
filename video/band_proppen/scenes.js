'use strict';

/**
 * BTVMW Oefenwerkplaats — Exercise 3 "Band proppen" v3.0 Fullscreen Stage Assembler & 60fps Engine
 */

const {
  westpoortLogoSvg,
  buildStudioCss,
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

function buildStageHtml(timeline, heroDataUri) {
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
  <title>BTVMW Oefening 3 — Band proppen & Combi-reparatie (v4.0)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet"/>
  <style>${buildStudioCss()}</style>
</head>
<body>
  <div id="top-accent"></div>
  <header id="top-bar">
    <div class="tb-left">
      ${westpoortLogoSvg(42)}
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
    <div id="yt-slash-overlay">
      <div class="yt-slash-ribbon" id="yt-slash-ribbon"></div>
      <div class="yt-slash-trail" id="yt-slash-trail"></div>
      <div id="yt-stinger-pill">
        <span id="yt-stinger-tag">FASE 1</span>
        <span id="yt-stinger-title">VEILIGHEID &amp; BANDZONE</span>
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

    ${buildSculta3dScript()}

    const STINGER_META = {
      2: { tag: 'FASE 1', title: 'VEILIGHEID & BANDZONE', color: '#ED7C1A', grad: 'linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 52%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
      3: { tag: 'FASE 2 · DEEL A', title: 'NOODPROP VAN BUITENAF', color: '#ED7C1A', grad: 'linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 52%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
      5: { tag: 'FASE 3 · DEEL B', title: 'DRUKLOOS KEUREN & MAT', color: '#10B981', grad: 'linear-gradient(90deg, #059669 0%, #10B981 52%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
      7: { tag: 'FASE 4 · VAKWERK', title: 'COMBI-PROP & 0 G BALANS', color: '#10B981', grad: 'linear-gradient(90deg, #059669 0%, #10B981 52%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
      8: { tag: 'SAMENVATTING', title: 'KLAAR VOOR OEFENING 3!', color: '#ED7C1A', grad: 'linear-gradient(90deg, #10B981 0%, #ED7C1A 50%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
    };

    function applyWhipBeat(idA, idB, t, tCut) {
      const hw = 0.18;
      const elA = document.getElementById(idA);
      const elB = document.getElementById(idB);
      if (!elA || !elB) return { showA: t < tCut, showB: t >= tCut };
      if (t <= tCut - hw) {
        elA.style.display = '';
        elA.setAttribute('opacity', '1');
        elA.setAttribute('transform', '');
        elB.style.display = 'none';
        elB.setAttribute('opacity', '1');
        elB.setAttribute('transform', '');
        return { showA: true, showB: false };
      }
      if (t >= tCut + hw) {
        elA.style.display = 'none';
        elA.setAttribute('opacity', '1');
        elA.setAttribute('transform', '');
        elB.style.display = '';
        elB.setAttribute('opacity', '1');
        elB.setAttribute('transform', '');
        return { showA: false, showB: true };
      }
      const u = smooth(prog(t, tCut - hw, tCut + hw));
      elA.style.display = '';
      elB.style.display = '';
      elA.setAttribute('opacity', (1 - u).toFixed(3));
      elA.setAttribute('transform', 'translate(' + (-230 * u).toFixed(1) + ',0)');
      elB.setAttribute('opacity', u.toFixed(3));
      elB.setAttribute('transform', 'translate(' + (230 * (1 - u)).toFixed(1) + ',0)');
      return { showA: true, showB: true };
    }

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
      await window.initIntro3D();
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

    function setAttr(id, attr, val) {
      const el = document.getElementById(id);
      if (el) el.setAttribute(attr, String(val));
    }

    window.renderAt = function (tSec, frameIdx) {
      const totalDur = TIMELINE.totalDurationSec;
      const t = Math.max(0, Math.min(totalDur, tSec));
      const fi = Math.max(0, Math.min(TIMELINE.totalFrames - 1, frameIdx | 0));

      // 1. Active Scene & YouTube Transition Engine (Diagonal Speed-Slash on Major Phases + Dolly Push on Internal Cuts)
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
        const hw = isMaj ? 0.28 : 0.19;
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
          pane.style.zIndex = '1';
        } else if (transIn && s === transOut) {
          pane.style.display = 'flex';
          pane.style.zIndex = '2';
          pane.style.clipPath = '';
          if (transMajor) {
            pane.style.opacity = (1 - 0.25 * transU).toFixed(3);
            pane.style.transform = 'scale(' + (1 - 0.055 * transU).toFixed(4) + ') translateX(' + (-88 * transU).toFixed(1) + 'px)';
          } else {
            pane.style.opacity = (1 - transU).toFixed(3);
            pane.style.transform = 'scale(' + (1 + 0.045 * transU).toFixed(4) + ')';
          }
        } else if (transIn && s === transIn) {
          pane.style.display = 'flex';
          pane.style.zIndex = '3';
          if (transMajor) {
            const leadTop = -18 + 136 * transU;
            const leadBot = leadTop - 11;
            pane.style.opacity = '1';
            pane.style.clipPath = 'polygon(0% 0%, ' + leadTop.toFixed(2) + '% 0%, ' + leadBot.toFixed(2) + '% 100%, 0% 100%)';
            pane.style.transform = 'scale(' + (1.035 - 0.035 * transU).toFixed(4) + ')';
          } else {
            pane.style.clipPath = '';
            pane.style.opacity = transU.toFixed(3);
            pane.style.transform = 'scale(' + (0.96 + 0.04 * transU).toFixed(4) + ')';
          }
        } else {
          pane.style.display = 'flex';
          pane.style.opacity = '1';
          pane.style.transform = '';
          pane.style.clipPath = '';
          pane.style.zIndex = '2';
        }
      }

      const slashOv = document.getElementById('yt-slash-overlay');
      if (slashOv) {
        if (transIn && transMajor) {
          const meta = STINGER_META[transIn];
          slashOv.style.display = 'block';
          const slashX = -260 + 2360 * transU;
          const rib = document.getElementById('yt-slash-ribbon');
          const trl = document.getElementById('yt-slash-trail');
          if (rib) {
            rib.style.left = slashX.toFixed(1) + 'px';
            rib.style.background = meta.grad;
          }
          if (trl) trl.style.left = (slashX + 108).toFixed(1) + 'px';

          const pill = document.getElementById('yt-stinger-pill');
          const pTag = document.getElementById('yt-stinger-tag');
          const pTit = document.getElementById('yt-stinger-title');
          if (pill && pTag && pTit) {
            pTag.textContent = meta.tag;
            pTag.style.background = meta.color;
            pTit.textContent = meta.title;
            pill.style.borderColor = meta.color;
            const bell = Math.sin(Math.PI * transU);
            const popS = 0.86 + 0.18 * Math.pow(bell, 0.65);
            pill.style.opacity = Math.min(1, bell * 1.45).toFixed(3);
            pill.style.transform = 'translate(-50%, -50%) scale(' + popS.toFixed(4) + ')';
          }
        } else {
          slashOv.style.display = 'none';
        }
      }

      document.getElementById('top-part-badge').textContent = activeScene.partBadge;
      document.getElementById('top-scene-title').textContent = activeScene.title;
      document.getElementById('global-prog-fill').style.width = ((t / totalDur) * 100).toFixed(3) + '%';

      // 2. Active Voice Cue & Progressive Subtitles + 4-Bar Equalizer + Cue-Onset Chip Pop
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
      stepChip.textContent = curCue.stepTag || 'INSTRUCTIE';
      const isGreenPhase = activeScene.scene >= 5;
      stepChip.style.background = isGreenPhase ? '#10B981' : '#ED7C1A';
      const chipAge = Math.max(0, t - curCue.startSec);
      const chipScale = chipAge < 0.28 ? (0.90 + 0.10 * springPop(chipAge / 0.28)) : 1.0;
      stepChip.style.transform = 'scale(' + chipScale.toFixed(4) + ')';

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

      // 3. Bottom 4 Chunked Working-Memory Phases (F1..F4)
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

      // 4. Top Live Telemetry Pill
      const topBarEl = document.getElementById('top-live-bar');
      if (activeScene.scene <= 3) topBarEl.innerHTML = 'Druk: <strong>1,4 bar (LEK)</strong>';
      else if (activeScene.scene === 4) topBarEl.innerHTML = 'Druk: <strong>2,3 bar (TIJDELIJK)</strong>';
      else if (activeScene.scene <= 6) topBarEl.innerHTML = 'Druk: <strong>0,0 bar (DRUKLOOS)</strong>';
      else topBarEl.innerHTML = 'Eindcheck: <strong>2,3 bar · 0 g BALANS</strong>';

      // 5. Scene-Specific Deterministic 60fps Fullscreen Animations (evaluating all visible panes!)
      setDisp('sc1-3d-canvas', visScenes.has(1));
      if (visScenes.has(1)) {
        const c1 = cueById('s1_c1');
        const c2 = cueById('s1_c2');
        const sc2Start = TIMELINE.scenes[1] ? TIMELINE.scenes[1].startSec : 11.0;

        window.renderIntro3D(t, c1, c2, sc2Start);

        const z = 1.0 + 0.07 * smooth(prog(t, 0, sc2Start));
        const img = document.getElementById('sc1-hero-img');
        if (img) img.style.transform = 'scale(' + z.toFixed(4) + ')';

        const splitT = c2.startSec - 0.16;
        const inAct2 = t >= splitT;
        setDisp('sc1-act1-hud', !inAct2);
        setDisp('sc1-act2-hud', inAct2);

        // Internal Act1 -> Act2 diagonal speed-slash inside Scene 1
        const spSlash = document.getElementById('sc1-split-slash');
        if (spSlash) {
          if (t >= splitT - 0.20 && t <= splitT + 0.22) {
            const su = smooth(prog(t, splitT - 0.20, splitT + 0.22));
            spSlash.style.display = 'block';
            spSlash.style.left = (-220 + 2260 * su).toFixed(1) + 'px';
          } else {
            spSlash.style.display = 'none';
          }
        }

        if (!inAct2) {
          // Kinetic YouTube spring slam-in on headline & telemetry
          const p1 = springPop(prog(t, 0.04, 0.52));
          const p2 = springPop(prog(t, 0.18, 0.68));
          const p3 = smooth(prog(t, 0.36, 0.85));
          const p4 = springPop(prog(t, 0.48, 1.02));
          const k1 = document.getElementById('sc1-k1');
          const k2 = document.getElementById('sc1-k2');
          const kl = document.getElementById('sc1-k-lead');
          const tb = document.getElementById('sc1-tele-box');
          if (k1) {
            k1.style.opacity = clamp01(t / 0.22).toFixed(3);
            k1.style.transform = 'translateX(' + (-64 * (1 - p1)).toFixed(1) + 'px)';
          }
          if (k2) {
            k2.style.opacity = clamp01((t - 0.12) / 0.22).toFixed(3);
            k2.style.transform = 'skewX(-8deg) scale(' + (0.76 + 0.24 * p2).toFixed(4) + ')';
          }
          if (kl) kl.style.opacity = p3.toFixed(3);
          if (tb) {
            tb.style.opacity = clamp01((t - 0.35) / 0.30).toFixed(3);
            tb.style.transform = 'translateY(' + (34 * (1 - p4)).toFixed(1) + 'px)';
          }

          const dropP = smooth(prog(t, c1.startSec + 0.65, c1.startSec + 2.20));
          const barVal = 2.3 - 0.9 * dropP;
          const bf = document.getElementById('sc1-bar-fill');
          if (bf) bf.style.width = (88 - 34 * dropP).toFixed(1) + '%';
          const ro = document.getElementById('sc1-bar-readout');
          if (ro) ro.textContent = barVal.toFixed(1).replace('.', ',') + (dropP > 0.7 ? ' bar · LEK!' : ' bar');

          const scanEl = document.getElementById('sc1-scan-pill');
          if (scanEl) {
            const sp = springPop(prog(t, 1.75, 2.35));
            scanEl.style.opacity = clamp01((t - 1.70) / 0.28).toFixed(3);
            scanEl.style.transform = 'scale(' + (0.85 + 0.15 * sp).toFixed(4) + ')';
          }
        } else {
          const popA = springPop(prog(t, splitT + 0.04, splitT + 0.56));
          const popB = springPop(prog(t, splitT + 0.18, splitT + 0.72));
          const p2Start = (c2.chunks && c2.chunks[1]) ? c2.chunks[1].startSec : (c2.startSec + 1.9);
          const inB = t >= p2Start - 0.15;
          const podA = document.getElementById('sc1-pod-a');
          const podB = document.getElementById('sc1-pod-b');
          if (podA) {
            podA.style.transform = 'scale(' + (0.90 + 0.10 * popA).toFixed(4) + ')';
            podA.style.borderColor = !inB ? '#FDBA74' : 'rgba(237,124,26,0.45)';
          }
          if (podB) {
            podB.style.transform = 'scale(' + (0.90 + 0.10 * popB).toFixed(4) + ')';
            podB.style.borderColor = inB ? '#6EE7B7' : 'rgba(16,185,129,0.50)';
          }
        }
      }

      if (visScenes.has(2)) {
        const sc2Obj = TIMELINE.scenes[1];
        const c21 = cueById('s2_c1');
        const c22 = cueById('s2_c2');
        const c23 = cueById('s2_c3');
        const wb2 = applyWhipBeat('s2-beat-road', 's2-beat-zones', t, c23.startSec - 0.18);

        if (wb2.showA) {
          const carX = (Math.max(0, t - sc2Obj.startSec) * 260) % 1180;
          setAttr('s2-traffic-car', 'transform', 'translate(' + carX.toFixed(1) + ',0)');
          const blink = Math.sin(t * Math.PI * 4.0) > 0 ? 1 : 0.22;
          setAttr('s2-hazards', 'opacity', blink);

          const vestP = smooth(prog(t, c21.startSec + 1.6, c21.startSec + 2.5));
          const walkP = smooth(prog(t, c21.startSec + 3.4, c22.startSec + 1.8));
          const triP = smooth(prog(t, c22.startSec + 0.3, c22.startSec + 1.5));
          setAttr('s2-vest-inside', 'opacity', (0.45 + 0.55 * vestP).toFixed(2));
          setAttr('s2-berm-person', 'opacity', walkP > 0.02 ? '1' : '0');
          setAttr('s2-berm-person', 'transform', 'translate(' + (-810 * walkP).toFixed(1) + ',0)');
          setAttr('s2-triangle', 'opacity', triP.toFixed(2));
        }
        if (wb2.showB) {
          const flex = Math.sin((t - c23.startSec) * 5.2);
          const dx = (flex * 13.0).toFixed(1);
          setAttr('s2-flex-left', 'transform', 'translate(' + (-dx) + ',0)');
          setAttr('s2-flex-right', 'transform', 'translate(' + dx + ',0)');
          const bubScale = 0.92 + 0.12 * Math.sin(t * 9.0);
          setAttr('s2-soap-bubbles', 'transform', 'translate(912,162) scale(' + bubScale.toFixed(3) + ') translate(-912,-162)');
        }
      }

      if (visScenes.has(3)) {
        const cA1 = cueById('s3_c1');
        const cA2 = cueById('s3_c2');
        const cA3 = cueById('s3_c3');
        const cA4 = cueById('s3_c4');

        let stepKey = 'A1';
        if (t >= cA4.startSec - 0.16) stepKey = 'A4';
        else if (t >= cA3.startSec - 0.16) stepKey = 'A3';
        else if (t >= cA2.startSec - 0.16) stepKey = 'A2';

        setDisp('s3-sim-a12', stepKey === 'A1' || stepKey === 'A2');
        setDisp('s3-sim-a12-txt', stepKey === 'A1' || stepKey === 'A2');
        setDisp('s3-sim-a3', stepKey === 'A3');
        setDisp('s3-sim-a3-txt', stepKey === 'A3');
        setDisp('s3-sim-a4', stepKey === 'A4');
        setDisp('s3-sim-a4-txt', stepKey === 'A4');

        setDisp('s3-bubbles', stepKey === 'A1' && t < cA1.startSec + 2.0);
        setDisp('s3-screw', stepKey === 'A1');
        setDisp('s3-pliers', stepKey === 'A1');
        setDisp('s3-air-escape', stepKey === 'A1' || stepKey === 'A2');
        setDisp('s3-reamer', stepKey === 'A2');
        setDisp('s3-veter-pushed', stepKey === 'A3' || stepKey === 'A4');

        // Subtle 2.5D camera zoom onto the puncture channel during A2 & A4 spotlights
        let camScale = 1.0;
        const sc3End = TIMELINE.scenes[2] ? TIMELINE.scenes[2].endSec : 53.0;
        if (stepKey === 'A2') camScale = 1.0 + 0.045 * Math.sin(prog(t, cA2.startSec, cA2.endSec) * Math.PI);
        if (stepKey === 'A4') camScale = 1.0 + 0.05 * Math.sin(prog(t, cA4.startSec, sc3End) * Math.PI);
        setAttr('s3-cam', 'transform', 'translate(660,460) scale(' + camScale.toFixed(4) + ') translate(-660,-460)');

        if (stepKey === 'A1') {
          setDisp('s3-needle', false);
          const pull = smooth(prog(t, cA1.startSec + 1.5, cA1.startSec + 3.2));
          const dy = -60 * pull;
          setAttr('s3-screw', 'transform', 'translate(0,' + dy.toFixed(1) + ')');
          setAttr('s3-pliers', 'transform', 'translate(0,' + dy.toFixed(1) + ')');
          setAttr('s3-live-bar', 'width', Math.round(250 - 52 * pull));
        } else if (stepKey === 'A2') {
          setDisp('s3-needle', false);
          // 3 full rhythmic straight rasp strokes timed right across the 0.86s silence spotlight!
          const u = prog(t, cA2.startSec + 0.4, cA2.startSec + 3.4);
          const raspY = -30 + 58 * (Math.sin(u * Math.PI * 3.0) ** 2);
          setAttr('s3-reamer', 'transform', 'translate(0,' + raspY.toFixed(1) + ')');
          setAttr('s3-channel-wall', 'x', '630');
          setAttr('s3-channel-wall', 'width', '60');
        } else if (stepKey === 'A3') {
          setDisp('s3-needle', true);
          setAttr('s3-needle', 'opacity', '1');
          const push = smooth(prog(t, cA3.startSec + 0.3, cA3.startSec + 2.3));
          const ny = -115 * (1 - push);
          setAttr('s3-needle', 'transform', 'translate(0,' + ny.toFixed(1) + ')');
          setAttr('s3-veter-pushed', 'transform', 'translate(0,' + (ny * 0.55).toFixed(1) + ')');
          setAttr('s3-borglus', 'rx', '18');
          setAttr('s3-borglus', 'ry', '13');

          // Animated FOUT demos on right: 1/3 pops UP out of hole, 3/3 drops DOWN into tire!
          const failU = smooth(prog(t, cA3.startSec + 2.2, cA3.endSec));
          setAttr('s3-bad-13', 'transform', 'translate(0,' + (-26 * failU).toFixed(1) + ')');
          setAttr('s3-bad-33', 'transform', 'translate(0,' + (34 * failU).toFixed(1) + ')');
        } else {
          // A4: REPEATED 2x Clear Straight-Pull & Borg-lus Snap + Animated Twisting FOUT Demo!
          const pw = cA4.pauseWinSec || [cA4.startSec + 2.0, cA4.startSec + 2.7];
          const inReplay = t >= cA4.endSec - 0.05;
          const yank = inReplay
            ? smooth(prog(t, cA4.endSec - 0.05, cA4.endSec + 0.55))
            : smooth(prog(t, pw[0] - 0.15, pw[0] + 0.45));

          setDisp('s3-needle', yank < 0.96);
          setAttr('s3-needle', 'transform', 'translate(0,' + (-34 * yank).toFixed(1) + ')');
          setAttr('s3-needle', 'opacity', (1 - yank).toFixed(2));
          setAttr('s3-veter-pushed', 'transform', 'translate(0,0)');
          setAttr('s3-borglus', 'rx', (18 + 42 * yank).toFixed(1));
          setAttr('s3-borglus', 'ry', (13 + 13 * yank).toFixed(1));

          // Animated FOUT demo: twisting needle rotates & drags veter back UP out of channel!
          const twistCyc = 0.5 - 0.5 * Math.cos((t - cA4.startSec) * 2.6);
          setAttr('s3-bad-twist', 'transform', 'translate(0,' + (-44 * twistCyc).toFixed(1) + ')');
        }
      }

      if (visScenes.has(4)) {
        const cA5 = cueById('s4_c1');
        const cA6 = cueById('s4_c2');
        const inA6 = t >= cA6.startSec - 0.16;

        const pw5 = cA5.pauseWinSec || [cA5.startSec + 1.8, cA5.startSec + 2.3];
        const sliceP = smooth(prog(t, pw5[0] - 0.25, pw5[1] + 0.25));
        setDisp('s4-knife', !inA6);
        setDisp('s4-excess-tails', sliceP < 0.96 && !inA6);
        if (!inA6) {
          setAttr('s4-knife', 'transform', 'translate(' + (210 * sliceP).toFixed(1) + ',0)');
          setAttr('s4-excess-tails', 'opacity', (1 - sliceP).toFixed(2));
        }

        const pumpP = inA6 ? smooth(prog(t, cA6.startSec + 0.15, cA6.startSec + 1.85)) : 0;
        const deg = -15 + 158 * pumpP;
        setAttr('s4-gauge-needle', 'transform', 'rotate(' + deg.toFixed(1) + ' 1492 242)');
        const pVal = 1.1 + 1.2 * pumpP;
        const r4 = document.getElementById('s4-bar-readout');
        if (r4) r4.textContent = pVal.toFixed(1).replace('.', ',') + (pumpP > 0.92 ? ' bar · LEKVRIJ' : ' bar · POMPEN');
        setDisp('s4-leakfree', inA6 && t >= cA6.startSec + 1.3);

        const xrayP = inA6 ? smooth(prog(t, cA6.startSec + 2.0, cA6.startSec + 3.6)) : 0;
        setAttr('s4-rust-overlay', 'opacity', xrayP.toFixed(2));
      }

      if (visScenes.has(5)) {
        const cB1 = cueById('s5_c1');
        const cB2 = cueById('s5_c2');
        const wb5 = applyWhipBeat('s5-beat-wheel', 's5-beat-split', t, cB2.startSec - 0.18);

        if (wb5.showA) {
          const chalkP = smooth(prog(t, cB1.startSec + 0.3, cB1.startSec + 1.8));
          const deflP = smooth(prog(t, cB1.startSec + 2.0, cB1.endSec + 0.55));
          setAttr('s5-chalk-mark', 'opacity', chalkP.toFixed(2));
          setAttr('s5-chalk-tool', 'transform', 'translate(' + (42 * chalkP).toFixed(1) + ',0)');
          setAttr('s5-core-tool', 'opacity', deflP > 0.02 ? '1' : '0.35');
          setAttr('s5-bar-fill', 'width', Math.round(46 + 436 * (1 - deflP)));
          const bTxt = document.getElementById('s5-bar-txt');
          if (bTxt) {
            const bv = 2.3 * (1 - deflP);
            bTxt.textContent = bv.toFixed(1).replace('.', ',') + (deflP > 0.92 ? ' bar · DRUKLOOS' : ' bar · LEEGLOPEN');
          }
        }
      }

      if (visScenes.has(6)) {
        const cB3 = cueById('s6_c1');
        const cB4 = cueById('s6_c2');
        const cB5 = cueById('s6_c3');
        let s6Step = 'B3';
        if (t >= cB5.startSec - 0.16) s6Step = 'B5_MAT';
        else if (t >= cB4.startSec - 0.16) s6Step = 'B4';

        const inBuff = s6Step === 'B3' && t >= cB3.startSec + 2.1;
        setDisp('s6-drill', s6Step === 'B3' && !inBuff);
        setDisp('s6-buffer', s6Step === 'B3' && inBuff);
        setDisp('s6-clean-tools', s6Step === 'B4');

        setAttr('s6-good-box', 'stroke-width', s6Step === 'B3' ? '3.5' : '2');
        setAttr('s6-trap-box', 'stroke-width', s6Step === 'B4' ? '3.8' : '2');
        setAttr('s6-mat-box', 'stroke-width', s6Step === 'B5_MAT' ? '3.8' : '2');

        if (s6Step === 'B3') {
          if (!inBuff) {
            const dx = 36 * (1 - smooth(prog(t, cB3.startSec + 0.5, cB3.startSec + 1.8)));
            setAttr('s6-drill', 'transform', 'translate(' + dx.toFixed(1) + ',0)');
          } else {
            const orbX = 18 * Math.cos(t * 7.2);
            const orbY = 18 * Math.sin(t * 7.2);
            setAttr('s6-buffer', 'transform', 'translate(' + orbX.toFixed(1) + ',' + orbY.toFixed(1) + ')');
          }
          setAttr('s6-dust-dots', 'opacity', '1');
          setDisp('s6-wet-gloss', false);
          setAttr('s6-matte-glue', 'opacity', '0');
        } else if (s6Step === 'B4') {
          const cleanP = smooth(prog(t, cB4.startSec + 0.3, cB4.startSec + 2.4));
          const swX = 20 * Math.sin(t * 6.0);
          setAttr('s6-clean-tools', 'transform', 'translate(' + swX.toFixed(1) + ',0)');
          setAttr('s6-dust-dots', 'opacity', (1 - cleanP).toFixed(2));
          setDisp('s6-wet-gloss', false);
          setAttr('s6-matte-glue', 'opacity', '0');
        } else {
          setAttr('s6-dust-dots', 'opacity', '0');
          setAttr('s6-matte-glue', 'opacity', '1');
          const dryP = smooth(prog(t, cB5.startSec + 0.6, cB5.startSec + 2.9));
          setDisp('s6-wet-gloss', dryP < 0.97);
          setAttr('s6-wet-gloss', 'opacity', (1 - dryP).toFixed(2));

          // Pulse animated gas blisters under the wet patch in #s6-mat-box!
          const blist = 0.85 + 0.25 * Math.sin(t * 6.5);
          setAttr('s6-gas-blisters', 'transform', 'translate(1137,658) scale(' + blist.toFixed(3) + ') translate(-1137,-658)');
        }
      }

      if (visScenes.has(7)) {
        const cB5b = cueById('s7_c1');
        const cB6a = cueById('s7_c2');
        const cB6b = cueById('s7_c3');
        const wb7 = applyWhipBeat('s7-beat-combi', 's7-beat-finish', t, cB6a.startSec - 0.18);

        if (wb7.showA) {
          const seatP = smooth(prog(t, cB5b.startSec + 0.2, cB5b.startSec + 1.5));
          setAttr('s7-combiprop', 'transform', 'translate(0,' + (-24 * (1 - seatP)).toFixed(1) + ')');

          const rollU = prog(t, cB5b.startSec + 1.6, cB5b.endSec - 0.1);
          let rx = 0;
          if (rollU > 0) {
            const pass = Math.min(3, Math.floor(rollU * 4));
            const sub = (rollU * 4) - pass;
            const dir = pass % 2 === 0 ? -1 : 1;
            rx = dir * 185 * Math.sin(sub * Math.PI * 0.5);
          }
          setDisp('s7-roller', seatP > 0.85);
          setAttr('s7-roller', 'transform', 'translate(' + rx.toFixed(1) + ',0)');

          setDisp('s7-trapped-air', rollU < 0.92);
          setAttr('s7-bub-l1', 'cx', (610 - 175 * rollU).toFixed(1));
          setAttr('s7-bub-l2', 'cx', (556 - 135 * rollU).toFixed(1));
          setAttr('s7-bub-r1', 'cx', (790 + 175 * rollU).toFixed(1));
          setAttr('s7-bub-r2', 'cx', (844 + 135 * rollU).toFixed(1));
          setAttr('s7-trapped-air', 'opacity', (1 - rollU).toFixed(2));
        }
        if (wb7.showB) {
          // Calm 2-step focus: s7_c2 spotlights Top Row (Bays 1-2); s7_c3 spotlights Bottom Row (Bays 3-4)!
          const inBot = t >= cB6b.startSec - 0.15;
          setAttr('s7-row-top', 'opacity', inBot ? '0.72' : '1');
          setAttr('s7-row-bot', 'opacity', inBot ? '1' : '0.42');

          setAttr('s7-bay-1', 'stroke', !inBot && t < cB6a.startSec + 1.8 ? '#FACC15' : '#10B981');
          setAttr('s7-bay-2', 'stroke', !inBot && t >= cB6a.startSec + 1.8 ? '#FACC15' : '#10B981');
          setAttr('s7-bay-3', 'stroke', inBot && t < cB6b.endSec + 0.3 ? '#FACC15' : '#10B981');
          setAttr('s7-bay-4', 'stroke', inBot && t >= cB6b.endSec - 0.8 ? '#4ADE80' : '#10B981');

          const spinP = clamp01((t - cB6b.startSec) / 2.4);
          const angle = (1 - (1 - spinP) ** 2.4) * 1080;
          setAttr('s7-spin-wheel', 'transform', 'rotate(' + angle.toFixed(1) + ' 236 630)');
          const balTxt = document.getElementById('s7-bal-readout');
          if (balTxt) {
            balTxt.textContent = spinP < 0.72 ? '15 g | 10 g' : '0 g  |  0 g  ✓';
            balTxt.setAttribute('fill', spinP < 0.72 ? '#FDBA74' : '#4ADE80');
          }
        }
      }

      if (visScenes.has(8)) {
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
