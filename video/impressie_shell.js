'use strict';

/**
 * BTVMW Oefenwerkplaats — Impressievideo v8.0 Unified Fullscreen Cinema Shell & Sculta 3D Stage
 *
 * Imports `westpoortLogoSvg` and `buildStudioCss` directly from `./band_proppen/scene_shell`
 * so BOTH videos share 100% pixel-identical 4-band studio layout, typography, colors,
 * YouTube 14-deg Diagonal Speed-Slash + Chapter Stinger transitions, voice equalizer,
 * progressive subtitle bar, and 4-phase working-memory progress blocks.
 */

const {
  westpoortLogoSvg,
  buildStudioCss,
} = require('./band_proppen/scene_shell');

function buildScene1IntroHtml(heroDataUri) {
  return `
  <section class="scene-pane" id="sc-1" style="display:flex">
    <style>
      #sc1-arena {
        position: relative; width: 1824px; height: 810px;
        background: radial-gradient(circle at 68% 46%, #241E1B 0%, #131211 58%, #0B0A0A 100%);
      }
      #sc1-hero-img {
        position: absolute; left: 36px; top: 28px; width: calc(100% - 72px); height: calc(100% - 56px);
        object-fit: cover; opacity: 0.16; mix-blend-mode: screen;
        transform-origin: center center; pointer-events: none;
      }
      #sc1-bg-grid {
        position: absolute; inset: 0; pointer-events: none; opacity: 0.85;
        background-image:
          linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px);
        background-size: 48px 48px;
      }
      #sc1-glow-orb {
        position: absolute; right: 110px; top: 80px; width: 780px; height: 640px;
        border-radius: 50%; pointer-events: none;
        background: radial-gradient(circle, rgba(237,124,26,0.23) 0%, rgba(16,185,129,0.09) 46%, rgba(0,0,0,0) 72%);
      }
      #sc1-3d-canvas {
        position: absolute; inset: 0; width: 100%; height: 100%;
        z-index: 4; display: block; pointer-events: none;
      }
      #sc1-act1-hud {
        position: absolute; inset: 0; z-index: 6; pointer-events: none;
      }
      .sc1-left-col {
        position: absolute; left: 64px; top: 44px; width: 810px; height: 722px;
        display: flex; flex-direction: column; justify-content: space-between;
      }
      .sc1-brand-row { display: flex; align-items: center; gap: 14px; }
      .sc1-yt-pill {
        padding: 8px 18px; border-radius: 999px;
        background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 100%);
        color: #FFFFFF; font-size: 13.5px; font-weight: 900;
        letter-spacing: 0.08em; text-transform: uppercase;
        box-shadow: 0 8px 24px rgba(237,26,59,0.38);
      }
      .sc1-k-stack { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
      .sc1-k-line1 {
        font-family: 'Anton', 'Inter', sans-serif; font-size: 84px; line-height: 0.98;
        letter-spacing: 0.015em; color: #FFFFFF; text-transform: uppercase;
        text-shadow: 0 12px 32px rgba(0,0,0,0.65);
      }
      .sc1-k-line2 {
        display: inline-block; padding: 6px 26px 10px 26px; border-radius: 16px;
        background: linear-gradient(90deg, #ED7C1A 0%, #ED1A3B 100%);
        transform: skewX(-8deg);
        box-shadow: 0 14px 36px rgba(237,124,26,0.38);
      }
      .sc1-k-line2 span {
        display: inline-block; transform: skewX(8deg);
        font-family: 'Anton', 'Inter', sans-serif; font-size: 76px; line-height: 1.0;
        letter-spacing: 0.015em; color: #FFFFFF; text-transform: uppercase;
      }
      .sc1-k-lead {
        margin-top: 8px; font-size: 22px; line-height: 1.42; font-weight: 600;
        color: #E2E8F0; max-width: 770px;
      }
      .sc1-tele-box {
        width: 776px; border-radius: 22px; padding: 22px 28px;
        background: rgba(20,19,18,0.92);
        border: 1.5px solid rgba(237,124,26,0.55);
        box-shadow: 0 18px 40px rgba(0,0,0,0.55);
        display: flex; flex-direction: column; gap: 12px;
      }
      .sc1-tele-top { display: flex; align-items: center; justify-content: space-between; }
      .sc1-tele-lbl { font-size: 13.5px; font-weight: 800; letter-spacing: 0.07em; color: #94A3B8; text-transform: uppercase; }
      .sc1-tele-ok {
        padding: 5px 13px; border-radius: 999px; background: rgba(16,185,129,0.20);
        border: 1px solid #10B981; color: #A7F3D0; font-size: 12.5px; font-weight: 800; letter-spacing: 0.05em;
      }
      .sc1-bar-track {
        width: 100%; height: 16px; border-radius: 999px; background: #262629; overflow: hidden;
      }
      #sc1-bar-fill {
        height: 100%; width: 100%; border-radius: 999px;
        background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 52%, #10B981 100%);
      }
      .sc1-tele-bot { display: flex; align-items: baseline; justify-content: space-between; }
      #sc1-bar-readout { font-size: 38px; font-weight: 900; color: #FDBA74; letter-spacing: -0.02em; }
      .sc1-tele-norm { font-size: 15px; font-weight: 700; color: #CBD5E1; }

      #sc1-scan-pill {
        position: absolute; right: 64px; top: 44px;
        padding: 11px 22px; border-radius: 999px;
        background: rgba(17,24,39,0.92); border: 2px solid #ED7C1A;
        box-shadow: 0 12px 30px rgba(0,0,0,0.55), 0 0 24px rgba(237,124,26,0.32);
        font-size: 15px; font-weight: 800; color: #FED7AA; letter-spacing: 0.03em;
      }
      #sc1-3d-tag {
        position: absolute; right: 64px; bottom: 42px;
        padding: 9px 18px; border-radius: 12px;
        background: rgba(20,19,18,0.88); border: 1px solid rgba(255,255,255,0.16);
        font-size: 13.5px; font-weight: 700; color: #CBD5E1; letter-spacing: 0.05em;
      }
    </style>

    <div class="stage-full" id="sc1-arena">
      <img id="sc1-hero-img" src="${heroDataUri}" alt=""/>
      <div id="sc1-bg-grid"></div>
      <div id="sc1-glow-orb"></div>
      <canvas id="sc1-3d-canvas" width="1824" height="810"></canvas>

      <div id="sc1-act1-hud">
        <div class="sc1-left-col">
          <div class="sc1-brand-row" id="sc1-brand-row">
            ${westpoortLogoSvg(46)}
            <span class="sc1-yt-pill">⚡ MBO NIVEAU 2 · BTVMW PRAKTIJK-APP</span>
          </div>

          <div class="sc1-k-stack">
            <div class="sc1-k-line1" id="sc1-k1">OEFENWERKPLAATS</div>
            <div class="sc1-k-line2" id="sc1-k2"><span>AUTOTECHNIEK BTVMW!</span></div>
            <p class="sc1-k-lead" id="sc1-k-lead">Veilig <strong>7 echte werkplaatstaken</strong> oefenen met directe vakfeedback — vóór je de echte werkplaats instapt.</p>
          </div>

          <div class="sc1-tele-box" id="sc1-tele-box">
            <div class="sc1-tele-top">
              <span class="sc1-tele-lbl">KD 23441 · C0229 · B1-K1 ONDERHOUD</span>
              <span class="sc1-tele-ok">✓ 7 MODULES INTERACTIEF</span>
            </div>
            <div class="sc1-bar-track"><div id="sc1-bar-fill"></div></div>
            <div class="sc1-tele-bot">
              <span id="sc1-bar-readout">7 Taken · ≥ 80% PDF</span>
              <span class="sc1-tele-norm">Wiel · Band · Motor · Elektra · Rem · <strong>OBD-II</strong></span>
            </div>
          </div>
        </div>

        <div id="sc1-scan-pill">🎯 3D WERKPLAATS · WIEL · MOMENTSLEUTEL · MULTIMETER</div>
        <div id="sc1-3d-tag">3D SCULTA CAD · BROWSER, TABLET &amp; CANVAS ELO</div>
      </div>
    </div>
  </section>`;
}

function buildLiveClipScenesHtml() {
  let out = '<style>.live-stage-img { width: 100%; height: 100%; display: block; object-fit: cover; }</style>';
  for (let s = 2; s <= 9; s++) {
    out += `
    <section class="scene-pane" id="sc-${s}">
      <div class="stage-full">
        <img class="live-stage-img" id="live-img-${s}" alt=""/>
      </div>
    </section>`;
  }
  return out;
}

function buildScene10OutroHtml(heroDataUri) {
  return `
  <section class="scene-pane" id="sc-10">
    <style>
      #sc10-wrap {
        position: relative; width: 1824px; height: 810px;
        padding: 26px 32px;
        background: radial-gradient(circle at 74% 36%, #231D19 0%, #141312 58%, #0C0B0B 100%);
        display: flex; flex-direction: column; justify-content: space-between;
      }
      #sc10-hero-bg {
        position: absolute; left: 32px; top: 26px; width: calc(100% - 64px); height: calc(100% - 52px);
        object-fit: cover; opacity: 0.11; mix-blend-mode: screen; pointer-events: none;
      }
      #sc10-grid-bg {
        position: absolute; inset: 0; pointer-events: none; opacity: 0.80;
        background-image:
          linear-gradient(rgba(255,255,255,0.032) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.032) 1px, transparent 1px);
        background-size: 48px 48px;
      }
      .sc10-top {
        position: relative; z-index: 4;
        height: 564px; display: flex; align-items: stretch; justify-content: space-between; gap: 24px;
      }
      .sc10-left {
        flex: 1; display: flex; flex-direction: column; justify-content: space-between;
      }
      .sc10-head-card {
        border-radius: 20px; padding: 20px 26px;
        background: rgba(20,19,18,0.92); border: 1.5px solid rgba(255,255,255,0.13);
        display: flex; align-items: center; justify-content: space-between; gap: 18px;
      }
      .sc10-h-title {
        font-family: 'Anton', 'Inter', sans-serif; font-size: 44px; line-height: 1.02;
        letter-spacing: 0.015em; text-transform: uppercase; color: #FFFFFF;
      }
      .sc10-h-title span { color: #ED7C1A; }
      .sc10-h-pill {
        padding: 8px 18px; border-radius: 999px;
        background: rgba(16,185,129,0.20); border: 1.5px solid #10B981;
        color: #A7F3D0; font-size: 13.5px; font-weight: 900; letter-spacing: 0.06em; white-space: nowrap;
      }
      .sc10-kpis {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px;
      }
      .sc10-kpi {
        background: rgba(22, 20, 19, 0.94); border: 1.5px solid rgba(237,124,26,0.52);
        border-top: 5px solid #ED7C1A; border-radius: 20px; padding: 24px 22px;
        box-shadow: 0 16px 38px rgba(0,0,0,0.46);
        display: flex; flex-direction: column; gap: 8px;
      }
      .sc10-kpi.k2 { border-color: rgba(16,185,129,0.58); border-top-color: #10B981; }
      .sc10-knum {
        font-family: 'Anton', 'Inter', sans-serif; font-size: 58px; line-height: 1.0;
        color: #ED7C1A; letter-spacing: 0.01em; font-variant-numeric: tabular-nums;
      }
      .sc10-kpi.k2 .sc10-knum { color: #34D399; }
      .sc10-kt { font-size: 20px; font-weight: 900; color: #FFFFFF; line-height: 1.2; }
      .sc10-ks { font-size: 14.5px; font-weight: 600; color: #CBD5E1; line-height: 1.35; }

      .sc10-domains {
        border-radius: 18px; padding: 18px 22px;
        background: rgba(20,19,18,0.92); border: 1.5px solid rgba(255,255,255,0.12);
        display: flex; flex-direction: column; gap: 11px;
      }
      .sc10-dom-lbl {
        font-size: 12.5px; font-weight: 900; letter-spacing: 0.08em; color: #FDBA74; text-transform: uppercase;
      }
      .sc10-dom-chips { display: flex; flex-wrap: wrap; gap: 9px; }
      .sc10-dchip {
        padding: 7px 13px; border-radius: 10px;
        background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.13);
        font-size: 14px; font-weight: 800; color: #F8FAFC;
      }

      .sc10-3d-pod {
        width: 656px; height: 564px; border-radius: 22px; position: relative; overflow: hidden;
        background: linear-gradient(180deg, rgba(237,124,26,0.12) 0%, rgba(18,17,16,0.88) 100%);
        border: 2px solid rgba(237,124,26,0.62);
        box-shadow: 0 20px 46px rgba(0,0,0,0.52), inset 0 0 36px rgba(237,124,26,0.08);
      }
      #sc10-3d-canvas {
        position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none;
      }
      .sc10-pod-pill {
        position: absolute; left: 20px; top: 18px; z-index: 5;
        padding: 6px 14px; border-radius: 999px;
        background: rgba(16,15,15,0.92); border: 1.5px solid #ED7C1A;
        font-size: 12.5px; font-weight: 900; color: #FED7AA; letter-spacing: 0.06em;
      }
      .sc10-pod-cap {
        position: absolute; left: 20px; right: 20px; bottom: 18px; z-index: 5;
        padding: 12px 16px; border-radius: 14px;
        background: rgba(16,15,15,0.92); border: 1px solid rgba(255,255,255,0.14);
        font-size: 14px; font-weight: 700; color: #E2E8F0; text-align: center;
      }

      .sc10-cta {
        position: relative; z-index: 4;
        height: 164px; border-radius: 24px; padding: 0 42px;
        background: linear-gradient(95deg, #2B1810 0%, #1F1B18 48%, #122920 100%);
        border: 2.5px solid #ED7C1A;
        display: flex; align-items: center; justify-content: space-between;
        box-shadow: 0 18px 42px rgba(0,0,0,0.52); overflow: hidden;
      }
      .sc10-cta-left { display: flex; flex-direction: column; gap: 8px; }
      .sc10-cta-kicker { font-size: 14px; font-weight: 900; letter-spacing: 0.08em; color: #FDBA74; text-transform: uppercase; }
      .sc10-cta-h { font-size: 33px; font-weight: 900; color: #FFFFFF; }
      .sc10-cta-btn {
        padding: 19px 36px; border-radius: 18px;
        background: linear-gradient(135deg, #ED7C1A 0%, #ED1A3B 100%);
        color: #FFFFFF; font-size: 23px; font-weight: 900; letter-spacing: 0.02em;
        box-shadow: 0 12px 30px rgba(237,124,26,0.48); white-space: nowrap;
      }
    </style>

    <div class="stage-full" id="sc10-wrap">
      <img id="sc10-hero-bg" src="${heroDataUri}" alt=""/>
      <div id="sc10-grid-bg"></div>

      <div class="sc10-top">
        <div class="sc10-left">
          <div class="sc10-head-card">
            ${westpoortLogoSvg(46)}
            <div class="sc10-h-title">OEFENWERKPLAATS <span>BTVMW</span></div>
            <span class="sc10-h-pill">✓ KD 23441 · NIVEAU 2</span>
          </div>

          <div class="sc10-kpis">
            <div class="sc10-kpi" id="sc10-k1">
              <div class="sc10-knum" id="kn1">7</div>
              <div class="sc10-kt">Praktijktaken B1-K1</div>
              <div class="sc10-ks">Van eerste wielwissel tot volledig OBD-praktijkexamen</div>
            </div>
            <div class="sc10-kpi k2" id="sc10-k2">
              <div class="sc10-knum" id="kn2">&ge; 80%</div>
              <div class="sc10-kt">Officieel PDF-certificaat</div>
              <div class="sc10-ks">Directe foutanalyse per fase &amp; bewijslast voor Canvas</div>
            </div>
            <div class="sc10-kpi" id="sc10-k3">
              <div class="sc10-knum" id="kn3">100%</div>
              <div class="sc10-kt">Direct in elke browser</div>
              <div class="sc10-ks">Zonder installatie of inlog op laptop, tablet &amp; mobiel</div>
            </div>
          </div>

          <div class="sc10-domains">
            <div class="sc10-dom-lbl">★ ALLE 7 BEROEPSVAARDIGHEDEN IN ÉÉN OEFENWERKPLAATS</div>
            <div class="sc10-dom-chips">
              <span class="sc10-dchip">1 · Wielwissel</span>
              <span class="sc10-dchip">2 · Bandencheck</span>
              <span class="sc10-dchip">3 · Band proppen</span>
              <span class="sc10-dchip">4 · Vloeistoffen</span>
              <span class="sc10-dchip">5 · Laadsysteem</span>
              <span class="sc10-dchip">6 · Remmen</span>
              <span class="sc10-dchip">7 · Praktijkexamen + OBD</span>
            </div>
          </div>
        </div>

        <div class="sc10-3d-pod">
          <span class="sc10-pod-pill">3D SCULTA WERKPLAATS</span>
          <canvas id="sc10-3d-canvas" width="656" height="564"></canvas>
          <div class="sc10-pod-cap">Onderstel · Momentsleutel (120 Nm) · Multimeter &amp; OBD-II</div>
        </div>
      </div>

      <div class="sc10-cta" id="sc10-cta-card">
        <div class="sc10-cta-left">
          <div class="sc10-cta-kicker">MBO COLLEGE WESTPOORT · ROC VAN AMSTERDAM</div>
          <div class="sc10-cta-h">De Oefenwerkplaats — veilig oefenen, klaar voor het échte werk!</div>
        </div>
        <div class="sc10-cta-btn" id="sc10-cta-btn">▶ DIRECT KLAAR VOOR DE LES</div>
      </div>
    </div>
  </section>`;
}

function buildImpressieSculta3dScript() {
  return `
    let _imp3d = null;

    function springPop(u) {
      const x = clamp01(Number.isFinite(u) ? u : 0);
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      return 1 - Math.exp(-6.2 * x) * Math.cos(9.5 * x);
    }

    function createStudioSoftwareRenderer(outCanvas, rw, rh) {
      const outCtx = outCanvas.getContext('2d');
      outCtx.imageSmoothingEnabled = true;
      outCtx.imageSmoothingQuality = 'high';

      const bufCanvas = document.createElement('canvas');
      bufCanvas.width = rw;
      bufCanvas.height = rh;
      const bufCtx = bufCanvas.getContext('2d');
      const imgData = bufCtx.createImageData(rw, rh);
      const pix8 = imgData.data;
      const pix32 = new Uint32Array(pix8.buffer);
      const zbuf = new Float32Array(rw * rh);

      const maxV = 16384;
      const sxArr = new Float32Array(maxV);
      const syArr = new Float32Array(maxV);
      const szArr = new Float32Array(maxV);
      const okArr = new Uint8Array(maxV);
      const vrArr = new Float32Array(maxV);
      const vgArr = new Float32Array(maxV);
      const vbArr = new Float32Array(maxV);

      const THREE = window.THREE;
      const projView = new THREE.Matrix4();
      const normMat = new THREE.Matrix3();
      const camWorld = new THREE.Vector3();

      const norm3 = (x, y, z) => {
        const l = Math.hypot(x, y, z) || 1;
        return [x / l, y / l, z / l];
      };
      const L_KEY = norm3(1.5, 2.2, 2.4);
      const L_ORG = norm3(-1.8, 0.85, 1.05);
      const L_EMR = norm3(1.75, -0.5, 1.15);

      const prepMesh = (mesh) => {
        if (mesh.userData._sw) return mesh.userData._sw;
        const g = mesh.geometry;
        if (!g.attributes.normal) g.computeVertexNormals();
        const pos = g.attributes.position.array;
        const nrm = g.attributes.normal.array;
        const vCount = g.attributes.position.count;
        let idx = null;
        if (g.index) {
          idx = g.index.array;
        } else {
          idx = new Uint32Array(vCount);
          for (let i = 0; i < vCount; i++) idx[i] = i;
        }
        const m = mesh.material || {};
        const isBasic = !!m.isMeshBasicMaterial;
        const metal = typeof m.metalness === 'number' ? m.metalness : 0.2;
        const rough = typeof m.roughness === 'number' ? m.roughness : 0.5;
        const col = m.color || { r: 0.8, g: 0.8, b: 0.8 };
        const em = m.emissive || { r: 0, g: 0, b: 0 };
        const sw = {
          pos, nrm, idx, vCount,
          isBasic,
          doubleSided: m.side === THREE.DoubleSide,
          metal,
          shininess: Math.max(12, (1.0 - rough) * (metal > 0.6 ? 115 : 48)),
          specStr: metal > 0.6 ? 1.15 : 0.34,
          cr: col.r, cg: col.g, cb: col.b,
          er: em.r, eg: em.g, eb: em.b,
        };
        mesh.userData._sw = sw;
        return sw;
      };

      const renderScene = (scene, camera, emrBoost) => {
        scene.updateMatrixWorld(true);
        camera.updateMatrixWorld(true);
        projView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        camWorld.setFromMatrixPosition(camera.matrixWorld);
        const pv = projView.elements;

        pix32.fill(0);
        zbuf.fill(1e9);

        const opaques = [];
        const trans = [];
        scene.traverseVisible((node) => {
          if (!node.isMesh || !node.geometry) return;
          const mat = node.material || {};
          if (mat.transparent) {
            if ((mat.opacity ?? 1) > 0.015) trans.push(node);
          } else {
            opaques.push(node);
          }
        });

        const drawMesh = (mesh, isAlphaPass) => {
          const sw = prepMesh(mesh);
          const m = mesh.material || {};
          const cr = m.color ? m.color.r : sw.cr;
          const cg = m.color ? m.color.g : sw.cg;
          const cb = m.color ? m.color.b : sw.cb;
          const alpha = isAlphaPass ? clamp01(m.opacity ?? 1) : 1.0;

          const mw = mesh.matrixWorld.elements;
          normMat.getNormalMatrix(mesh.matrixWorld);
          const nm = normMat.elements;
          const pos = sw.pos;
          const nrm = sw.nrm;
          const nV = sw.vCount;

          for (let v = 0; v < nV; v++) {
            const i3 = v * 3;
            const lx = pos[i3], ly = pos[i3 + 1], lz = pos[i3 + 2];
            const wx = mw[0] * lx + mw[4] * ly + mw[8] * lz + mw[12];
            const wy = mw[1] * lx + mw[5] * ly + mw[9] * lz + mw[13];
            const wz = mw[2] * lx + mw[6] * ly + mw[10] * lz + mw[14];

            const cw = pv[3] * wx + pv[7] * wy + pv[11] * wz + pv[15];
            if (cw <= 0.04) { okArr[v] = 0; continue; }
            const invW = 1.0 / cw;
            const cx = (pv[0] * wx + pv[4] * wy + pv[8] * wz + pv[12]) * invW;
            const cy = (pv[1] * wx + pv[5] * wy + pv[9] * wz + pv[13]) * invW;
            if (cx < -1.35 || cx > 1.35 || cy < -1.35 || cy > 1.35) { okArr[v] = 0; continue; }

            okArr[v] = 1;
            sxArr[v] = (cx * 0.5 + 0.5) * rw;
            syArr[v] = (-cy * 0.5 + 0.5) * rh;
            szArr[v] = cw;

            if (sw.isBasic) {
              vrArr[v] = cr * 255;
              vgArr[v] = cg * 255;
              vbArr[v] = cb * 255;
              continue;
            }

            const nlx = nrm[i3], nly = nrm[i3 + 1], nlz = nrm[i3 + 2];
            let nx = nm[0] * nlx + nm[3] * nly + nm[6] * nlz;
            let ny = nm[1] * nlx + nm[4] * nly + nm[7] * nlz;
            let nz = nm[2] * nlx + nm[5] * nly + nm[8] * nlz;
            const nLen = Math.hypot(nx, ny, nz) || 1;
            nx /= nLen; ny /= nLen; nz /= nLen;

            let vx = camWorld.x - wx, vy = camWorld.y - wy, vz = camWorld.z - wz;
            const vLen = Math.hypot(vx, vy, vz) || 1;
            vx /= vLen; vy /= vLen; vz /= vLen;

            if (sw.doubleSided && (nx * vx + ny * vy + nz * vz) < 0) {
              nx = -nx; ny = -ny; nz = -nz;
            }

            const hemi = 0.5 + 0.5 * ny;
            let lr = 0.16 + 0.24 * hemi;
            let lg = 0.16 + 0.25 * hemi;
            let lb = 0.18 + 0.27 * hemi;

            const dKey = Math.max(0, nx * L_KEY[0] + ny * L_KEY[1] + nz * L_KEY[2]);
            const dOrg = Math.max(0, nx * L_ORG[0] + ny * L_ORG[1] + nz * L_ORG[2]);
            const dEmr = Math.max(0, nx * L_EMR[0] + ny * L_EMR[1] + nz * L_EMR[2]);

            lr += dKey * 1.18 + dOrg * 0.72 + dEmr * 0.12 * emrBoost;
            lg += dKey * 1.14 + dOrg * 0.38 + dEmr * 0.58 * emrBoost;
            lb += dKey * 1.08 + dOrg * 0.12 + dEmr * 0.42 * emrBoost;

            let hx = L_KEY[0] + vx, hy = L_KEY[1] + vy, hz = L_KEY[2] + vz;
            const hLen = Math.hypot(hx, hy, hz) || 1;
            const ndh = Math.max(0, (nx * hx + ny * hy + nz * hz) / hLen);
            const spec = (ndh ** sw.shininess) * sw.specStr;

            let h2x = L_ORG[0] + vx, h2y = L_ORG[1] + vy, h2z = L_ORG[2] + vz;
            const h2Len = Math.hypot(h2x, h2y, h2z) || 1;
            const ndh2 = Math.max(0, (nx * h2x + ny * h2y + nz * h2z) / h2Len);
            const specRim = (ndh2 ** (sw.shininess * 0.6)) * sw.specStr * 0.55;

            const ndv = Math.max(0, nx * vx + ny * vy + nz * vz);
            const fresnel = ((1.0 - ndv) ** 3) * (0.16 + 0.30 * sw.metal);

            const diffScale = 1.0 - 0.32 * sw.metal;
            const sTintR = sw.metal > 0.6 ? (0.45 + 0.55 * cr) : 1.0;
            const sTintG = sw.metal > 0.6 ? (0.45 + 0.55 * cg) : 0.98;
            const sTintB = sw.metal > 0.6 ? (0.48 + 0.52 * cb) : 0.96;

            let rOut = cr * diffScale * lr + (spec + fresnel * 0.7) * sTintR + specRim * 1.0 + sw.er * 1.35;
            let gOut = cg * diffScale * lg + (spec + fresnel * 0.75) * sTintG + specRim * 0.58 + sw.eg * 1.35;
            let bOut = cb * diffScale * lb + (spec + fresnel * 0.85) * sTintB + specRim * 0.25 + sw.eb * 1.35;

            rOut = (rOut / (rOut + 0.85)) * 1.88;
            gOut = (gOut / (gOut + 0.85)) * 1.88;
            bOut = (bOut / (bOut + 0.85)) * 1.88;

            vrArr[v] = rOut >= 1 ? 255 : (rOut <= 0 ? 0 : rOut * 255);
            vgArr[v] = gOut >= 1 ? 255 : (gOut <= 0 ? 0 : gOut * 255);
            vbArr[v] = bOut >= 1 ? 255 : (bOut <= 0 ? 0 : bOut * 255);
          }

          const idx = sw.idx;
          const nIdx = idx.length;
          const dbl = sw.doubleSided || isAlphaPass;
          const a255 = Math.round(alpha * 255);

          for (let t = 0; t < nIdx; t += 3) {
            const i0 = idx[t], i1 = idx[t + 1], i2 = idx[t + 2];
            if (!okArr[i0] || !okArr[i1] || !okArr[i2]) continue;

            const x0 = sxArr[i0], y0 = syArr[i0];
            const x1 = sxArr[i1], y1 = syArr[i1];
            const x2 = sxArr[i2], y2 = syArr[i2];

            const area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
            if (!dbl && area >= 0) continue;
            if (Math.abs(area) < 0.05) continue;

            const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
            const maxX = Math.min(rw - 1, Math.ceil(Math.max(x0, x1, x2)));
            const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
            const maxY = Math.min(rh - 1, Math.ceil(Math.max(y0, y1, y2)));
            if (minX > maxX || minY > maxY) continue;

            const invArea = -1.0 / area;
            const z0 = szArr[i0], z1 = szArr[i1], z2 = szArr[i2];
            const r0 = vrArr[i0], r1 = vrArr[i1], r2 = vrArr[i2];
            const g0 = vgArr[i0], g1 = vgArr[i1], g2 = vgArr[i2];
            const b0 = vbArr[i0], b1 = vbArr[i1], b2 = vbArr[i2];

            const dx12 = x2 - x1, dy12 = y2 - y1;
            const dx20 = x0 - x2, dy20 = y0 - y2;
            const dx01 = x1 - x0, dy01 = y1 - y0;

            for (let py = minY; py <= maxY; py++) {
              const fy = py + 0.5;
              const rowOff = py * rw;
              for (let px = minX; px <= maxX; px++) {
                const fx = px + 0.5;
                const b0w = ((fx - x1) * dy12 - (fy - y1) * dx12) * invArea;
                const b1w = ((fx - x2) * dy20 - (fy - y2) * dx20) * invArea;
                const b2w = 1.0 - b0w - b1w;
                if (b0w < -0.0005 || b1w < -0.0005 || b2w < -0.0005) continue;

                const z = b0w * z0 + b1w * z1 + b2w * z2;
                const pIdx = rowOff + px;
                if (z >= zbuf[pIdx]) continue;

                const rr = (b0w * r0 + b1w * r1 + b2w * r2) | 0;
                const gg = (b0w * g0 + b1w * g1 + b2w * g2) | 0;
                const bb = (b0w * b0 + b1w * b1 + b2w * b2) | 0;

                if (!isAlphaPass) {
                  zbuf[pIdx] = z;
                  pix32[pIdx] = (255 << 24) | (bb << 16) | (gg << 8) | rr;
                } else {
                  const p4 = pIdx * 4;
                  const oldA = pix8[p4 + 3];
                  if (oldA === 0) {
                    pix8[p4] = rr;
                    pix8[p4 + 1] = gg;
                    pix8[p4 + 2] = bb;
                    pix8[p4 + 3] = a255;
                  } else {
                    const invA = 1.0 - alpha;
                    pix8[p4] = (rr * alpha + pix8[p4] * invA) | 0;
                    pix8[p4 + 1] = (gg * alpha + pix8[p4 + 1] * invA) | 0;
                    pix8[p4 + 2] = (bb * alpha + pix8[p4 + 2] * invA) | 0;
                    pix8[p4 + 3] = Math.min(255, oldA + a255);
                  }
                }
              }
            }
          }
        };

        for (let i = 0; i < opaques.length; i++) drawMesh(opaques[i], false);
        for (let i = 0; i < trans.length; i++) drawMesh(trans[i], true);

        bufCtx.putImageData(imgData, 0, 0);
        outCtx.clearRect(0, 0, outCanvas.width, outCanvas.height);
        outCtx.drawImage(bufCanvas, 0, 0, outCanvas.width, outCanvas.height);
      };

      return { renderScene };
    }

    window.initImpressie3D = async function () {
      const THREE = window.THREE;
      const c1 = document.getElementById('sc1-3d-canvas');
      const c10 = document.getElementById('sc10-3d-canvas');
      if (!THREE || !window.GLTFLoader || !c1 || !c10) {
        throw new Error('Three.js Sculta runtime or 3D canvas missing');
      }

      const sw1 = createStudioSoftwareRenderer(c1, 1368, 608);
      const sw10 = createStudioSoftwareRenderer(c10, 656, 564);

      const scene = new THREE.Scene();
      const cam1 = new THREE.PerspectiveCamera(34, 1824 / 810, 0.05, 20);
      const cam10 = new THREE.PerspectiveCamera(35, 656 / 564, 0.05, 20);

      const loader = new window.GLTFLoader();
      const loadGlb = (url) =>
        new Promise((resolve, reject) => loader.load(url, resolve, undefined, reject));

      const [wheelGltf, wrenchGltf, meterGltf] = await Promise.all([
        loadGlb('https://local.sculta/wheel_btvmw.glb'),
        loadGlb('https://local.sculta/tool_momentsleutel.glb'),
        loadGlb('https://local.sculta/tool_multimeter_obd.glb'),
      ]);

      const wheelAssembly = new THREE.Group();
      const wheelSpin = new THREE.Group();
      const wheelFixed = new THREE.Group();
      wheelAssembly.add(wheelSpin);
      wheelAssembly.add(wheelFixed);

      const rawWheel = wheelGltf.scene;
      const spinNode = rawWheel.getObjectByName('spin');
      const fixedNode = rawWheel.getObjectByName('fixed');
      if (spinNode && fixedNode) {
        spinNode.rotation.x = Math.PI / 2;
        fixedNode.rotation.x = Math.PI / 2;
        wheelSpin.add(spinNode);
        wheelFixed.add(fixedNode);
      } else {
        rawWheel.rotation.x = Math.PI / 2;
        wheelSpin.add(rawWheel);
      }

      const ringGeo = new THREE.RingGeometry(0.28, 0.34, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xed7c1a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.42,
      });
      const floorRing = new THREE.Mesh(ringGeo, ringMat);
      floorRing.rotation.x = -Math.PI / 2;
      floorRing.position.set(0, -0.33, 0);
      wheelAssembly.add(floorRing);
      scene.add(wheelAssembly);

      const wrenchPivot = new THREE.Group();
      const wrenchModel = wrenchGltf.scene;
      wrenchModel.scale.setScalar(1.38);
      wrenchPivot.add(wrenchModel);
      scene.add(wrenchPivot);

      const meterPivot = new THREE.Group();
      const meterModel = meterGltf.scene;
      meterModel.scale.setScalar(1.22);
      meterPivot.add(meterModel);
      scene.add(meterPivot);

      _imp3d = {
        sw1, sw10, scene, cam1, cam10,
        wheelAssembly, wheelSpin, floorRing, ringMat,
        wrenchPivot, meterPivot,
      };
    };

    window.renderScultaIntroAt = function (t) {
      if (!_imp3d) return;
      const { sw1, scene, cam1, wheelAssembly, wheelSpin, ringMat, wrenchPivot, meterPivot } = _imp3d;

      const uEntry = smooth(prog(t, 0.0, 0.90));
      wheelAssembly.scale.setScalar(1.0);
      wheelAssembly.position.set(1.06 - 0.64 * uEntry, -0.02, 0.0);
      wheelAssembly.rotation.set(0.06, -0.44 - 0.08 * Math.sin(t * 1.3), 0.0);
      wheelSpin.rotation.z = -(1.0 - uEntry) * 3.8 - t * 0.85;
      ringMat.opacity = 0.28 + 0.16 * Math.sin(t * 5.0);

      const pW = springPop(prog(t, 0.18, 0.72));
      wrenchPivot.scale.setScalar(Math.max(0.001, pW * 0.94));
      wrenchPivot.position.set(0.07, 0.09 + 0.014 * Math.sin(t * 2.6), 0.24);
      wrenchPivot.rotation.set(0.18, 0.42 + t * 1.15, -0.26);

      const pM = springPop(prog(t, 0.30, 0.86));
      meterPivot.scale.setScalar(Math.max(0.001, pM));
      meterPivot.position.set(0.75, -0.13 + 0.014 * Math.cos(t * 2.4), 0.26);
      meterPivot.rotation.set(-0.08, -0.48 + 0.32 * Math.sin(t * 1.8), 0.08);

      cam1.position.set(0.0, 0.05, 1.48);
      cam1.lookAt(0.02, 0.0, 0.0);
      sw1.renderScene(scene, cam1, 0.85);

      const k1 = document.getElementById('sc1-k1');
      if (k1) {
        const p1 = springPop(prog(t, 0.03, 0.46));
        k1.style.opacity = clamp01(prog(t, 0.03, 0.22)).toFixed(3);
        k1.style.transform = 'translateX(' + (-52 * (1 - p1)).toFixed(1) + 'px) scale(' + (0.88 + 0.12 * p1).toFixed(3) + ')';
      }
      const k2 = document.getElementById('sc1-k2');
      if (k2) {
        const p2 = springPop(prog(t, 0.14, 0.58));
        k2.style.opacity = clamp01(prog(t, 0.14, 0.32)).toFixed(3);
        k2.style.transform = 'skewX(-8deg) translateX(' + (-60 * (1 - p2)).toFixed(1) + 'px) scale(' + (0.86 + 0.14 * p2).toFixed(3) + ')';
      }
      const lead = document.getElementById('sc1-k-lead');
      if (lead) {
        const uL = smooth(prog(t, 0.28, 0.72));
        lead.style.opacity = uL.toFixed(3);
        lead.style.transform = 'translateY(' + (14 * (1 - uL)).toFixed(1) + 'px)';
      }
      const tele = document.getElementById('sc1-tele-box');
      if (tele) {
        const uT = springPop(prog(t, 0.36, 0.84));
        tele.style.opacity = clamp01(prog(t, 0.36, 0.58)).toFixed(3);
        tele.style.transform = 'translateY(' + (20 * (1 - uT)).toFixed(1) + 'px)';
      }
      const bf = document.getElementById('sc1-bar-fill');
      if (bf) {
        const pct = 18 + 82 * smooth(prog(t, 0.35, 1.85));
        bf.style.width = pct.toFixed(1) + '%';
      }
    };

    window.renderScultaOutroAt = function (t) {
      if (!_imp3d) return;
      const { sw10, scene, cam10, wheelAssembly, wheelSpin, ringMat, wrenchPivot, meterPivot } = _imp3d;
      const dt = Math.max(0, t - 55.50);

      wheelAssembly.scale.setScalar(0.88);
      wheelAssembly.position.set(0.0, 0.01, -0.05);
      wheelAssembly.rotation.set(0.08, -0.38 + 0.18 * Math.sin(dt * 1.1), 0.0);
      wheelSpin.rotation.z = -dt * 0.95;
      ringMat.opacity = 0.34;

      wrenchPivot.scale.setScalar(0.88);
      wrenchPivot.position.set(-0.26, 0.03 + 0.012 * Math.sin(dt * 2.4), 0.22);
      wrenchPivot.rotation.set(0.16, dt * 1.25, -0.22);

      meterPivot.scale.setScalar(0.92);
      meterPivot.position.set(0.27, -0.08 + 0.012 * Math.cos(dt * 2.2), 0.24);
      meterPivot.rotation.set(-0.08, -0.35 + 0.34 * Math.sin(dt * 1.6), 0.08);

      cam10.position.set(0.0, 0.04, 1.34);
      cam10.lookAt(0.0, 0.0, 0.0);
      sw10.renderScene(scene, cam10, 1.15);

      const u1 = smooth(prog(t, 55.85, 56.65));
      const u2 = smooth(prog(t, 55.98, 56.82));
      const u3 = smooth(prog(t, 56.10, 56.98));
      const kn1 = document.getElementById('kn1');
      const kn2 = document.getElementById('kn2');
      const kn3 = document.getElementById('kn3');
      if (kn1) kn1.textContent = String(Math.max(1, Math.round(1 + 6 * u1)));
      if (kn2) kn2.textContent = '\\u2265 ' + Math.round(20 + 60 * u2) + '%';
      if (kn3) kn3.textContent = Math.round(25 + 75 * u3) + '%';

      const btn = document.getElementById('sc10-cta-btn');
      if (btn) {
        const pulse = 1 + 0.024 * Math.sin((t - 55.8) * 5.2);
        btn.style.transform = 'scale(' + pulse.toFixed(4) + ')';
      }
    };
  `;
}

function buildImpressieStageHtml(timeline, heroDataUri) {
  const chapHtml = (timeline.phases || [])
    .map(
      (p) => `<div class="chap-seg" id="chap-${p.id}">
        <div class="ph-num" id="ph-num-${p.id}">${p.num}</div>
        <div class="ph-meta">
          <div class="ph-title">${p.title}</div>
          <div class="ph-sub">${p.sub}</div>
        </div>
        <div class="ph-bar-track"><div class="ph-bar-fill" id="ph-fill-${p.id}"></div></div>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8"/>
  <title>BTVMW Oefenwerkplaats — Impressievideo (v8.0)</title>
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
      <span class="tb-part-badge" id="top-part-badge">INTRO · OEFENWERKPLAATS</span>
      <div class="tb-title" id="top-scene-title">Digitale Oefenwerkplaats · Basistechnicus Voertuigen &amp; Mobiele Werktuigen</div>
    </div>
    <div class="tb-right">
      <div class="tb-spec-pill">KD 23441 · <strong>B1-K1 Onderhoud</strong></div>
      <div class="tb-spec-pill" id="top-live-bar"><strong>7 Praktijktaken</strong></div>
    </div>
  </header>

  <main id="main-stage">
    ${buildScene1IntroHtml(heroDataUri)}
    ${buildLiveClipScenesHtml()}
    ${buildScene10OutroHtml(heroDataUri)}
    <div id="yt-slash-overlay">
      <div class="yt-slash-ribbon" id="yt-slash-ribbon"></div>
      <div class="yt-slash-trail" id="yt-slash-trail"></div>
      <div id="yt-stinger-pill">
        <span id="yt-stinger-tag">FASE 1</span>
        <span id="yt-stinger-title">7 PRAKTIJKTAKEN &amp; CASE</span>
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
    <div id="sub-step-chip">INTRO · WESTPOORT</div>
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

    ${buildImpressieSculta3dScript()}

    const STINGER_META = {
      2: { tag: 'FASE 1', title: '7 PRAKTIJKTAKEN & CASE', color: '#ED7C1A', grad: 'linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 52%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
      3: { tag: 'FASE 2', title: 'VEILIG WERKEN & FEEDBACK', color: '#ED7C1A', grad: 'linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 52%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
      5: { tag: 'FASE 3', title: 'DOORSNEDE & ALLE DOMEINEN', color: '#10B981', grad: 'linear-gradient(90deg, #059669 0%, #10B981 52%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
      7: { tag: 'FASE 4', title: 'PRAKTIJKEXAMEN & CANVAS', color: '#10B981', grad: 'linear-gradient(90deg, #059669 0%, #10B981 52%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
      10: { tag: 'SAMENVATTING', title: 'KLAAR VOOR HET ÉCHTE WERK!', color: '#ED7C1A', grad: 'linear-gradient(90deg, #10B981 0%, #ED7C1A 50%, #FFFFFF 86%, rgba(255,255,255,0) 100%)' },
    };

    const _loadedSrc = {};
    async function ensureClipFrame(sceneNum, t) {
      if (sceneNum < 2 || sceneNum > 9) return;
      const sc = TIMELINE.scenes.find((x) => x.scene === sceneNum);
      if (!sc || !sc.frameCount) return;
      const img = document.getElementById('live-img-' + sceneNum);
      if (!img) return;
      const localIdx = Math.max(0, Math.min(sc.frameCount - 1, Math.round((t - (sc.clipZeroSec || 0)) * 60)));
      const pad = String(localIdx + 1).padStart(5, '0');
      const url = 'https://local.stage/sc' + sceneNum + '/' + pad + '.jpg';
      if (_loadedSrc[sceneNum] === url) return;
      _loadedSrc[sceneNum] = url;
      img.src = url;
      try {
        await img.decode();
      } catch (_e) {}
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
      await window.initImpressie3D();
      const checks = {
        inter400: document.fonts.check('400 18px Inter'),
        inter600: document.fonts.check('600 18px Inter'),
        inter700: document.fonts.check('700 18px Inter'),
        inter800: document.fonts.check('800 18px Inter'),
        inter900: document.fonts.check('900 18px Inter'),
        anton400: document.fonts.check('400 48px Anton'),
      };
      await window.renderAtAsync(0, 0);
      return checks;
    };

    window.renderAtAsync = async function (tSec, frameIdx) {
      const totalDur = TIMELINE.totalDurationSec;
      const t = Math.max(0, Math.min(totalDur, tSec));
      const fi = Math.max(0, Math.min(TIMELINE.totalFrames - 1, frameIdx | 0));

      let activeScene = TIMELINE.scenes[TIMELINE.scenes.length - 1];
      for (let i = 0; i < TIMELINE.scenes.length; i++) {
        const sc = TIMELINE.scenes[i];
        if (t >= sc.startSec && t < sc.endSec) { activeScene = sc; break; }
      }

      let transIn = null;
      let transOut = null;
      let transU = 0;
      let transMajor = false;
      let transWhip = false;
      for (let i = 1; i < TIMELINE.scenes.length; i++) {
        const scIn = TIMELINE.scenes[i];
        const isMaj = !!STINGER_META[scIn.scene];
        const isWh = scIn.scene === 9;
        const hw = isMaj ? 0.28 : 0.19;
        if (t > scIn.startSec - hw && t < scIn.startSec + hw) {
          transIn = scIn.scene;
          transOut = TIMELINE.scenes[i - 1].scene;
          transU = smooth(prog(t, scIn.startSec - hw, scIn.startSec + hw));
          transMajor = isMaj;
          transWhip = isWh;
          break;
        }
      }

      const visScenes = new Set([activeScene.scene]);
      if (transIn) { visScenes.add(transIn); visScenes.add(transOut); }

      const loadJobs = [];
      for (const s of visScenes) {
        if (s >= 2 && s <= 9) loadJobs.push(ensureClipFrame(s, t));
      }
      if (loadJobs.length) await Promise.all(loadJobs);

      for (let s = 1; s <= 10; s++) {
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
          } else if (transWhip) {
            pane.style.opacity = (1 - 0.85 * transU).toFixed(3);
            pane.style.transform = 'translateX(' + (-320 * transU).toFixed(1) + 'px)';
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
          } else if (transWhip) {
            pane.style.clipPath = '';
            pane.style.opacity = clamp01(0.15 + 0.85 * transU).toFixed(3);
            pane.style.transform = 'translateX(' + (320 * (1 - transU)).toFixed(1) + 'px)';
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

      // YouTube Diagonal Speed-Slash Ribbon + Chapter Stinger Pill
      const slashOv = document.getElementById('yt-slash-overlay');
      if (slashOv) {
        if (transMajor && transIn && STINGER_META[transIn]) {
          const meta = STINGER_META[transIn];
          slashOv.style.display = 'block';
          const leadPct = -18 + 136 * transU;
          const xPx = (leadPct / 100) * 1824 - 115;
          const rib = document.getElementById('yt-slash-ribbon');
          const trl = document.getElementById('yt-slash-trail');
          if (rib) {
            rib.style.left = xPx.toFixed(1) + 'px';
            rib.style.background = meta.grad;
          }
          if (trl) {
            trl.style.left = (xPx + 108).toFixed(1) + 'px';
          }
          const pill = document.getElementById('yt-stinger-pill');
          const pTag = document.getElementById('yt-stinger-tag');
          const pTit = document.getElementById('yt-stinger-title');
          if (pTag) {
            pTag.textContent = meta.tag;
            pTag.style.background = meta.color;
          }
          if (pTit) pTit.textContent = meta.title;
          if (pill) {
            const bell = Math.sin(Math.PI * transU);
            const popS = 0.86 + 0.17 * Math.pow(bell, 0.55);
            pill.style.opacity = Math.min(1, bell * 1.45).toFixed(3);
            pill.style.borderColor = meta.color;
            pill.style.transform = 'translate(-50%, -50%) scale(' + popS.toFixed(3) + ')';
          }
        } else {
          slashOv.style.display = 'none';
        }
      }

      if (visScenes.has(1)) window.renderScultaIntroAt(t);
      if (visScenes.has(10)) window.renderScultaOutroAt(t);

      // Top bar updates
      document.getElementById('top-part-badge').textContent = activeScene.partBadge;
      document.getElementById('top-scene-title').textContent = activeScene.sceneTitle;
      const topLive = document.getElementById('top-live-bar');
      if (topLive && activeScene.livePill) topLive.innerHTML = activeScene.livePill;

      // 4-Phase Working-Memory Progress Blocks
      const phases = TIMELINE.phases || [];
      let activePhIdx = 0;
      for (let i = 0; i < phases.length; i++) {
        if (phases[i].id === activeScene.phaseId) { activePhIdx = i; break; }
      }
      for (let i = 0; i < phases.length; i++) {
        const ph = phases[i];
        const seg = document.getElementById('chap-' + ph.id);
        const numEl = document.getElementById('ph-num-' + ph.id);
        const fillEl = document.getElementById('ph-fill-' + ph.id);
        if (!seg || !numEl || !fillEl) continue;
        if (i < activePhIdx || t >= totalDur - 0.05) {
          seg.className = 'chap-seg is-done';
          numEl.textContent = '✓';
          fillEl.style.width = '100%';
        } else if (i === activePhIdx) {
          seg.className = 'chap-seg is-active';
          numEl.textContent = ph.num;
          const pct = clamp01((t - ph.startSec) / Math.max(0.1, ph.endSec - ph.startSec)) * 100;
          fillEl.style.width = pct.toFixed(2) + '%';
        } else {
          seg.className = 'chap-seg';
          numEl.textContent = ph.num;
          fillEl.style.width = '0%';
        }
      }
      document.getElementById('global-prog-fill').style.width = ((t / totalDur) * 100).toFixed(3) + '%';

      // 4-Bar Voice Equalizer driven by real 60fps speech RMS
      const bars = (TIMELINE.waveEnv && TIMELINE.waveEnv[fi]) || [0, 0, 0, 0];
      for (let b = 0; b < 4; b++) {
        const hPx = 7 + Math.round(clamp01(bars[b] || 0) * 28);
        const barEl = document.getElementById('sw-b' + b);
        if (barEl) barEl.style.height = hPx + 'px';
      }

      // Progressive Subtitle & Step Chip Pop
      let activeCue = TIMELINE.cues[0];
      for (let i = 0; i < TIMELINE.cues.length; i++) {
        const c = TIMELINE.cues[i];
        if (t >= c.startSec - 0.14) activeCue = c;
      }
      const stepChipEl = document.getElementById('sub-step-chip');
      if (stepChipEl) {
        stepChipEl.textContent = activeCue.stepTag;
        const dtCue = t - activeCue.startSec;
        if (dtCue >= -0.05 && dtCue < 0.28) {
          const pop = 1 + 0.09 * Math.sin(clamp01((dtCue + 0.05) / 0.33) * Math.PI);
          stepChipEl.style.transform = 'scale(' + pop.toFixed(3) + ')';
        } else {
          stepChipEl.style.transform = '';
        }
      }

      const subEl = document.getElementById('sub-text');
      const chunks = activeCue.chunks || [];
      let html = '';
      for (let k = 0; k < chunks.length; k++) {
        const ch = chunks[k];
        let cls = 'cap-chunk is-next';
        if (t >= ch.endSec && k < chunks.length - 1) cls = 'cap-chunk is-past';
        else if (t >= ch.startSec - 0.05) cls = 'cap-chunk is-now';
        html += '<span class="' + cls + '">' + ch.text + '</span>';
      }
      if (subEl.innerHTML !== html) subEl.innerHTML = html;
    };
  </script>
</body>
</html>`;
}

module.exports = {
  buildImpressieStageHtml,
};
