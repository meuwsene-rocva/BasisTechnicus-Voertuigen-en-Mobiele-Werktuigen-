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
  buildSubtitleHelperJs,
} = require('./band_proppen/scene_shell');
const { buildSharedStudio3dRuntimeJs } = require('./shared_studio_3d');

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
        object-fit: cover; opacity: 0.14;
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
      #imp-3d-pin {
        position: absolute; left: 0; top: 0; z-index: 7; pointer-events: none;
        display: none; align-items: center; gap: 8px;
        transform: translate(14px, -50%);
      }
      .imp-pin-dot {
        width: 12px; height: 12px; border-radius: 50%;
        background: #10B981; border: 2px solid #FFFFFF;
        box-shadow: 0 0 14px rgba(16,185,129,0.9); flex-shrink: 0;
      }
      .imp-pin-lbl {
        padding: 5px 12px; border-radius: 999px;
        background: rgba(15, 17, 22, 0.93); border: 1.5px solid #10B981;
        color: #ECFDF5; font-size: 12.5px; font-weight: 900; letter-spacing: 0.05em;
        white-space: nowrap; box-shadow: 0 8px 18px rgba(0,0,0,0.55);
      }
      #sc1-act1-hud {
        position: absolute; inset: 0; z-index: 6; pointer-events: none;
      }
      .sc1-left-col {
        position: absolute; left: 64px; top: 44px; width: 810px; height: 722px;
        display: flex; flex-direction: column; justify-content: space-between;
      }
      .sc1-brand-row { display: flex; align-items: center; gap: 12px; }
      .sc1-yt-pill {
        padding: 8px 18px; border-radius: 999px;
        background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 100%);
        color: #FFFFFF; font-size: 13.5px; font-weight: 900;
        letter-spacing: 0.08em; text-transform: uppercase;
        box-shadow: 0 8px 24px rgba(237,26,59,0.38);
      }
      .sc1-sub-pill {
        padding: 7px 15px; border-radius: 999px;
        background: rgba(16,185,129,0.18); border: 1.5px solid rgba(16,185,129,0.65);
        color: #A7F3D0; font-size: 12.5px; font-weight: 800; letter-spacing: 0.06em;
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
      <div id="imp-3d-pin"><span class="imp-pin-dot" id="imp-pin-dot"></span><span class="imp-pin-lbl" id="imp-pin-lbl">120 NM KLIK ✓</span></div>

      <div id="sc1-act1-hud">
        <div class="sc1-left-col">
          <div class="sc1-brand-row" id="sc1-brand-row">
            <span class="sc1-yt-pill">⚡ MBO NIVEAU 2 · BTVMW PRAKTIJK-APP</span>
            <span class="sc1-sub-pill">SERIE · WESTPOORT</span>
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

        <div id="sc1-scan-pill">🎯 3D ACTIE · WIEL · 120 NM MOMENTSLEUTEL · 14,12 V OBD</div>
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
        <img class="live-stage-img" id="live-img-${s}" crossorigin="anonymous" alt=""/>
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
        object-fit: cover; opacity: 0.11; pointer-events: none;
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
      .sc10-h-badge {
        padding: 8px 16px; border-radius: 999px;
        background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 100%);
        color: #FFFFFF; font-size: 13px; font-weight: 900; letter-spacing: 0.07em; white-space: nowrap;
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
            <span class="sc10-h-badge">★ WESTPOORT SERIE</span>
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
          <span class="sc10-pod-pill">3D SCULTA WERKPLAATS · 120 NM &amp; OBD</span>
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
    ${buildSharedStudio3dRuntimeJs()}

    let _imp3d = null;

    function springPop(u) {
      const x = clamp01(Number.isFinite(u) ? u : 0);
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      return 1 - Math.exp(-6.2 * x) * Math.cos(9.5 * x);
    }

    function impStdMat(hex, rough = 0.48, metal = 0.15, extra = {}) {
      const THREE = window.THREE;
      return new THREE.MeshStandardMaterial(Object.assign({
        color: hex,
        roughness: rough,
        metalness: metal,
      }, extra));
    }

    window.initImpressie3D = async function () {
      const THREE = window.THREE;
      const c1 = document.getElementById('sc1-3d-canvas');
      const c10 = document.getElementById('sc10-3d-canvas');
      if (!THREE || !window.GLTFLoader || !c1 || !c10) {
        throw new Error('Three.js Sculta runtime or 3D canvas missing');
      }

      // Shared StudioSoftwareRendererV2 (ACES Filmic + Fresnel-gated rim lights + soft contact shadows)
      const sw1 = createStudioSoftwareRendererV2(c1, { rw: 1824, rh: 810 });
      const sw10 = createStudioSoftwareRendererV2(c10, { ssaa: 1.35 });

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

      // Fix tire_rubber material to authentic deep charcoal-black vulcanized rubber (#181A1E)
      wheelGltf.scene.traverse((n) => {
        if (!n.isMesh) return;
        const nm = ((n.name || '') + ' ' + ((n.material && n.material.name) || '')).toLowerCase();
        if (nm.includes('tire')) {
          n.material = impStdMat(0x202328, 0.78, 0.05);
          n.userData._isTireRubber = true;
        }
      });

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

      // Emerald 120 Nm Torque-Click Halo Ring on top lug bolt!
      const torqueRingMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0,
      });
      const torqueRing = new THREE.Mesh(new THREE.RingGeometry(0.036, 0.052, 36), torqueRingMat);
      torqueRing.position.set(0, 0.072, 0.088);
      wheelAssembly.add(torqueRing);
      scene.add(wheelAssembly);

      // Torque Wrench pivoted around its drive socket head so it engages the lug bolt and swings a 38-deg 120 Nm arc!
      const wrenchPivot = new THREE.Group();
      const wrenchModel = wrenchGltf.scene;
      wrenchModel.scale.setScalar(1.36);
      wrenchModel.rotation.set(0.0, Math.PI * 0.5, 0.0);
      wrenchModel.position.set(-0.18, 0.0, 0.02);
      wrenchPivot.add(wrenchModel);
      scene.add(wrenchPivot);

      // Multimeter & OBD-II unit with 3D red/black test probe leads + live emerald diagnostic pulse ring
      const meterPivot = new THREE.Group();
      const meterModel = meterGltf.scene;
      meterModel.scale.setScalar(1.36);
      meterPivot.add(meterModel);

      // Locate exact meter_lcd front plane bounds from tool_multimeter_obd.glb (with exact .sculta fallback)
      let lcdLocal = { cx: 0.0, cy: 0.052, cz: 0.0204, hw: 0.035, hh: 0.019, mesh: meterModel };
      meterModel.traverse((n) => {
        if (!n.isMesh || !n.geometry) return;
        const nm = ((n.name || '') + ' ' + ((n.material && n.material.name) || '')).toLowerCase();
        if (nm.includes('lcd')) {
          n.geometry.computeBoundingBox();
          const bb = n.geometry.boundingBox;
          if (bb) {
            lcdLocal = {
              cx: 0.5 * (bb.min.x + bb.max.x),
              cy: 0.5 * (bb.min.y + bb.max.y),
              cz: bb.max.z + 0.0005,
              hw: Math.max(0.022, 0.5 * (bb.max.x - bb.min.x)),
              hh: Math.max(0.013, 0.5 * (bb.max.y - bb.min.y)),
              mesh: n,
            };
          }
        }
      });

      const leadRed = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.04, -0.09, 0.02),
            new THREE.Vector3(-0.09, -0.12, 0.05),
            new THREE.Vector3(-0.14, -0.05, 0.07),
          ]),
          20, 0.0045, 8, false
        ),
        impStdMat(0xed1a3b, 0.42, 0.10)
      );
      const leadBlack = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.03, -0.09, 0.02),
            new THREE.Vector3(0.08, -0.13, 0.05),
            new THREE.Vector3(0.13, -0.06, 0.07),
          ]),
          20, 0.0045, 8, false
        ),
        impStdMat(0x1e293b, 0.55, 0.10)
      );
      const diagRingMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0,
      });
      const diagRing = new THREE.Mesh(new THREE.RingGeometry(0.096, 0.114, 36), diagRingMat);
      diagRing.position.set(0, 0.02, 0.048);
      meterPivot.add(leadRed, leadBlack, diagRing);
      scene.add(meterPivot);

      _imp3d = {
        c1, c10, sw1, sw10, scene, cam1, cam10,
        wheelAssembly, wheelSpin, torqueRing, torqueRingMat,
        wrenchPivot, meterPivot, lcdLocal, diagRing, diagRingMat,
      };
    };

    function drawMultimeterLcdReadout(outCanvas, sw, cam, lcdLocal, alpha) {
      if (!outCanvas || !sw || !cam || !lcdLocal || alpha <= 0.08) {
        if (outCanvas) outCanvas.__lastLcdBox = null;
        return;
      }
      const mw = lcdLocal.mesh.matrixWorld.elements;
      const toW = (lx, ly, lz) => ({
        x: mw[0] * lx + mw[4] * ly + mw[8] * lz + mw[12],
        y: mw[1] * lx + mw[5] * ly + mw[9] * lz + mw[13],
        z: mw[2] * lx + mw[6] * ly + mw[10] * lz + mw[14],
      });
      const wc = toW(lcdLocal.cx, lcdLocal.cy, lcdLocal.cz);
      const wx = toW(lcdLocal.cx + lcdLocal.hw, lcdLocal.cy, lcdLocal.cz);
      const wy = toW(lcdLocal.cx, lcdLocal.cy - lcdLocal.hh, lcdLocal.cz);

      const sc = sw.project(wc.x, wc.y, wc.z, cam);
      const sx = sw.project(wx.x, wx.y, wx.z, cam);
      const sy = sw.project(wy.x, wy.y, wy.z, cam);
      if (!sc.visible || !sx.visible || !sy.visible) {
        outCanvas.__lastLcdBox = null;
        return;
      }

      const ux = sx.x - sc.x;
      const uy = sx.y - sc.y;
      const vx = sy.x - sc.x;
      const vy = sy.y - sc.y;
      const halfW = Math.hypot(ux, uy);
      const halfH = Math.hypot(vx, vy);
      if (halfW < 9 || halfH < 6 || (ux * vy - uy * vx) <= 0) {
        outCanvas.__lastLcdBox = null;
        return;
      }

      const ctx = outCanvas.getContext('2d');
      ctx.save();
      ctx.globalAlpha = clamp01(alpha);
      ctx.transform(ux / 50.0, uy / 50.0, vx / 28.0, vy / 28.0, sc.x, sc.y);

      const bgGrad = ctx.createLinearGradient(0, -25, 0, 25);
      bgGrad.addColorStop(0.0, '#DCFCE7');
      bgGrad.addColorStop(0.55, '#A7F3D0');
      bgGrad.addColorStop(1.0, '#6EE7B7');
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(-47, -25, 94, 50, 5);
      } else {
        ctx.rect(-47, -25, 94, 50);
      }
      ctx.fill();
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = '#064E3B';
      ctx.stroke();

      ctx.fillStyle = '#065F46';
      ctx.font = '900 8.8px Inter, Arial, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText('DC', -41, -15.2);
      ctx.textAlign = 'right';
      ctx.fillText('OBD OK', 41, -15.2);

      ctx.fillStyle = 'rgba(6, 78, 59, 0.30)';
      ctx.fillRect(-41, -8.8, 82, 1.4);

      ctx.fillStyle = '#022C22';
      ctx.font = '900 21.5px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('14,12 V', 0, 9.5);
      ctx.restore();

      const corners = [
        [sc.x - ux - vx, sc.y - uy - vy],
        [sc.x + ux - vx, sc.y + uy - vy],
        [sc.x + ux + vx, sc.y + uy + vy],
        [sc.x - ux + vx, sc.y - uy + vy],
      ];
      const xs = corners.map((p) => p[0]);
      const ys = corners.map((p) => p[1]);
      outCanvas.__lastLcdBox = {
        cx: sc.x,
        cy: sc.y,
        minX: Math.max(0, Math.floor(Math.min(...xs))),
        maxX: Math.min(outCanvas.width - 1, Math.ceil(Math.max(...xs))),
        minY: Math.max(0, Math.floor(Math.min(...ys))),
        maxY: Math.min(outCanvas.height - 1, Math.ceil(Math.max(...ys))),
        width: Math.max(...xs) - Math.min(...xs),
        height: Math.max(...ys) - Math.min(...ys),
      };
    }

    window.renderScultaIntroAt = function (t) {
      if (!_imp3d) return;
      const {
        c1, sw1, scene, cam1, wheelAssembly, wheelSpin,
        torqueRing, torqueRingMat, wrenchPivot, meterPivot, lcdLocal, diagRing, diagRingMat,
      } = _imp3d;

      // 1. Wheel rolls in smoothly and locks at lug-bolt station (t = 0.0 -> 1.10s)
      const uEntry = smooth(prog(t, 0.0, 1.08));
      const wx = 1.02 - 0.56 * uEntry;
      wheelAssembly.scale.setScalar(0.98);
      wheelAssembly.position.set(wx, -0.01, 0.0);
      wheelAssembly.rotation.set(0.08, -0.36 - 0.05 * Math.sin(t * 1.4), 0.0);
      wheelSpin.rotation.z = -(1.0 - uEntry) * 4.2;

      // 2. Momentsleutel engages top lug bolt & executes 38-deg clockwise 120 Nm torque-click arc (t = 0.95 -> 2.45s)!
      const pW = springPop(prog(t, 0.45, 1.05));
      const engageU = smooth(prog(t, 0.85, 1.32));
      const strokeU = smooth(prog(t, 1.32, 2.08));
      // Crisp mechanical click micro-recoil right at t = 2.08s
      const clickAge = t - 2.08;
      const clickRecoil = (clickAge >= 0 && clickAge < 0.24)
        ? Math.sin((clickAge / 0.24) * Math.PI) * 0.065
        : 0.0;
      const arcRad = 0.34 - (0.663 * strokeU) + clickRecoil; // ~38 deg clockwise torque sweep

      wrenchPivot.scale.setScalar(Math.max(0.001, pW * 0.95));
      wrenchPivot.position.set(
        wx - 0.02,
        0.065 + 0.11 * (1.0 - engageU),
        0.16 - 0.07 * engageU
      );
      wrenchPivot.rotation.set(0.10, -0.28, arcRad);

      if (t >= 2.02) {
        const ringCyc = clamp01((t - 2.02) / 0.95);
        torqueRing.scale.setScalar(0.85 + 0.85 * ringCyc);
        torqueRingMat.opacity = (1.0 - ringCyc * 0.72) * 0.92;
      } else {
        torqueRingMat.opacity = 0.0;
      }

      // 3. Multimeter & OBD-II probe enters lower-right with active 14,12 V / OBD emerald pulse
      const pM = springPop(prog(t, 0.72, 1.35));
      meterPivot.scale.setScalar(Math.max(0.001, pM * 0.98));
      meterPivot.position.set(0.73, -0.12 + 0.010 * Math.cos(t * 2.4), 0.28);
      meterPivot.rotation.set(-0.07, -0.34 + 0.14 * Math.sin(t * 1.7), 0.05);
      if (t >= 1.45) {
        const dCyc = ((t - 1.45) * 1.25) % 1.0;
        diagRing.scale.setScalar(0.85 + 0.55 * dCyc);
        diagRingMat.opacity = (1.0 - dCyc) * 0.78;
      } else {
        diagRingMat.opacity = 0.0;
      }

      cam1.position.set(0.0, 0.05, 1.50);
      cam1.lookAt(0.02, 0.0, 0.0);
      sw1.renderScene(scene, cam1, {
        emrBoost: t >= 2.02 ? 1.20 : 0.88,
        shadows: [
          { x: wx, y: -0.34, z: 0.0, rx: 0.33, rz: 0.20, opacity: 0.52 },
          { x: 0.73, y: -0.34, z: 0.24, rx: 0.16, rz: 0.10, opacity: 0.34 * clamp01((t - 0.75) * 2) },
        ],
      });
      drawMultimeterLcdReadout(c1, sw1, cam1, lcdLocal, clamp01(prog(t, 0.88, 1.28)));

      // Live 3D-to-2D projected HUD pin (#imp-3d-pin) locking onto 120 Nm torque click -> 14,12 V OBD
      const pinEl = document.getElementById('imp-3d-pin');
      if (pinEl) {
        let pSpec = null;
        if (t >= 1.28 && t < 2.75) {
          pSpec = {
            x: wx + 0.02, y: 0.09, z: 0.09,
            text: t >= 2.04 ? '✓ 120 NM KLIK GEBORGD!' : 'MOMENTSLEUTEL → 120 NM',
            color: t >= 2.04 ? '#10B981' : '#ED7C1A',
          };
        } else if (t >= 2.75 && t < 3.86) {
          pSpec = {
            x: 0.66, y: -0.05, z: 0.30,
            text: '✓ 14,12 V DC · OBD-II P0171',
            color: '#10B981',
          };
        }
        if (pSpec) {
          const pr = sw1.project(pSpec.x, pSpec.y, pSpec.z, cam1);
          if (pr.visible && pr.x >= 880 && pr.x <= 1790 && pr.y >= 95 && pr.y <= 715) {
            pinEl.style.display = 'flex';
            pinEl.style.left = pr.x.toFixed(1) + 'px';
            pinEl.style.top = pr.y.toFixed(1) + 'px';
            if (pr.x > 1420) {
              pinEl.style.flexDirection = 'row-reverse';
              pinEl.style.transform = 'translate(calc(-100% - 14px), -50%)';
            } else {
              pinEl.style.flexDirection = 'row';
              pinEl.style.transform = 'translate(14px, -50%)';
            }
            const dot = document.getElementById('imp-pin-dot');
            const lbl = document.getElementById('imp-pin-lbl');
            if (dot) dot.style.background = pSpec.color;
            if (lbl) {
              lbl.textContent = pSpec.text;
              lbl.style.borderColor = pSpec.color;
            }
          } else {
            pinEl.style.display = 'none';
          }
        } else {
          pinEl.style.display = 'none';
        }
      }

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
      const {
        c10, sw10, scene, cam10, wheelAssembly, wheelSpin,
        torqueRing, torqueRingMat, wrenchPivot, meterPivot, lcdLocal, diagRing, diagRingMat,
      } = _imp3d;
      const sc10Start = (TIMELINE.scenes[9] && TIMELINE.scenes[9].startSec) || 55.25;
      const dt = Math.max(0, t - sc10Start);

      wheelAssembly.scale.setScalar(0.84);
      wheelAssembly.position.set(0.02, 0.02, -0.05);
      wheelAssembly.rotation.set(0.08, -0.34 + 0.16 * Math.sin(dt * 1.15), 0.0);
      wheelSpin.rotation.z = -dt * 0.75;

      // Coordinated 120 Nm torque arc & diagnostic pulse in Scene 10 summary pod
      const stroke10 = smooth(prog(dt, 0.35, 1.45));
      wrenchPivot.scale.setScalar(0.84);
      wrenchPivot.position.set(-0.18, 0.07, 0.18);
      wrenchPivot.rotation.set(0.12, -0.22, 0.28 - 0.58 * stroke10);
      torqueRing.scale.setScalar(1.0 + 0.25 * Math.sin(dt * 5.0));
      torqueRingMat.opacity = stroke10 > 0.85 ? 0.78 : 0.0;

      meterPivot.scale.setScalar(0.95);
      meterPivot.position.set(0.24, -0.07 + 0.010 * Math.cos(dt * 2.2), 0.26);
      meterPivot.rotation.set(-0.06, -0.28 + 0.18 * Math.sin(dt * 1.5), 0.05);
      const dCyc = (dt * 1.1) % 1.0;
      diagRing.scale.setScalar(0.85 + 0.50 * dCyc);
      diagRingMat.opacity = (1.0 - dCyc) * 0.72;

      cam10.position.set(0.0, 0.05, 1.42);
      cam10.lookAt(0.0, 0.0, 0.0);
      sw10.renderScene(scene, cam10, {
        emrBoost: 1.20,
        shadows: [
          { x: 0.02, y: -0.28, z: -0.04, rx: 0.28, rz: 0.17, opacity: 0.48 },
        ],
      });
      drawMultimeterLcdReadout(c10, sw10, cam10, lcdLocal, 1.0);

      const u1 = smooth(prog(t, sc10Start + 0.05, sc10Start + 0.85));
      const u2 = smooth(prog(t, sc10Start + 0.18, sc10Start + 1.02));
      const u3 = smooth(prog(t, sc10Start + 0.30, sc10Start + 1.18));
      const kn1 = document.getElementById('kn1');
      const kn2 = document.getElementById('kn2');
      const kn3 = document.getElementById('kn3');
      if (kn1) kn1.textContent = String(Math.max(1, Math.round(1 + 6 * u1)));
      if (kn2) kn2.textContent = '\\u2265 ' + Math.round(20 + 60 * u2) + '%';
      if (kn3) kn3.textContent = Math.round(25 + 75 * u3) + '%';

      const btn = document.getElementById('sc10-cta-btn');
      if (btn) {
        const pulse = 1 + 0.024 * Math.sin((t - sc10Start) * 5.2);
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
  <title>BTVMW Oefenwerkplaats — Impressievideo (v9.0 Unified Series Edition)</title>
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
      <div class="yt-slash-accent" id="yt-slash-accent"></div>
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

    ${buildSubtitleHelperJs()}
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
      const imgs = Array.from(document.querySelectorAll('img')).filter((im) => im.getAttribute('src'));
      await Promise.all(imgs.map((im) => im.decode().catch(() => {})));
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

      // YouTube v2 Diagonal Speed-Slash Ribbon + Accent + Chapter Stinger Pill
      const slashOv = document.getElementById('yt-slash-overlay');
      if (slashOv) {
        if (transMajor && transIn && STINGER_META[transIn]) {
          const meta = STINGER_META[transIn];
          slashOv.style.display = 'block';
          const leadPct = -18 + 136 * transU;
          const xPx = (leadPct / 100) * 1824 - 115;
          const rib = document.getElementById('yt-slash-ribbon');
          const trl = document.getElementById('yt-slash-trail');
          const acc = document.getElementById('yt-slash-accent');
          if (rib) {
            rib.style.left = xPx.toFixed(1) + 'px';
            rib.style.background = meta.grad;
          }
          if (trl) {
            trl.style.left = (xPx + 114).toFixed(1) + 'px';
          }
          if (acc) {
            acc.style.left = (xPx - 28).toFixed(1) + 'px';
            acc.style.background = meta.color;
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
            const popS = 0.86 + 0.18 * Math.pow(bell, 0.60);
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

      // 4-Phase Working-Memory Progress Blocks (Scene 10 marks all 4 phases complete!)
      const phases = TIMELINE.phases || [];
      const allDoneSummary = activeScene.scene === 10 || t >= totalDur - 0.05;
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
        if (allDoneSummary || i < activePhIdx) {
          seg.className = 'chap-seg is-done';
          numEl.textContent = '✓';
          fillEl.style.width = '100%';
          fillEl.style.background = '#10B981';
        } else if (i === activePhIdx) {
          seg.className = 'chap-seg is-active';
          numEl.textContent = ph.num;
          const pct = clamp01((t - ph.startSec) / Math.max(0.1, ph.endSec - ph.startSec)) * 100;
          fillEl.style.width = pct.toFixed(2) + '%';
          fillEl.style.background = i >= 2 ? '#10B981' : '#ED7C1A';
        } else {
          seg.className = 'chap-seg';
          numEl.textContent = ph.num;
          fillEl.style.width = '0%';
        }
      }
      document.getElementById('global-prog-fill').style.width = ((t / totalDur) * 100).toFixed(3) + '%';

      // 4-Bar Voice Equalizer driven by real 60fps speech RMS
      const waveArr = TIMELINE.waveBars60fps || TIMELINE.waveEnv || [];
      const bars = waveArr[fi] || [0, 0, 0, 0];
      for (let b = 0; b < 4; b++) {
        const hPx = 7 + Math.round(clamp01(bars[b] || 0) * 28);
        const barEl = document.getElementById('sw-b' + b);
        if (barEl) barEl.style.height = hPx + 'px';
      }

      // Scene-Scoped Progressive Subtitle & Step Chip Pop (zero pre-cut caption bleed!)
      const activeCue = selectActiveCueForScene(TIMELINE.cues, activeScene.scene, t) || TIMELINE.cues[0];
      const stepChipEl = document.getElementById('sub-step-chip');
      if (stepChipEl) {
        stepChipEl.textContent = activeCue.stepTag;
        const isGreenPhase = activeScene.scene >= 5 && activeScene.scene <= 9;
        stepChipEl.style.background = isGreenPhase ? '#10B981' : '#ED7C1A';
        const dtCue = t - activeCue.startSec;
        if (dtCue >= 0 && dtCue < 0.28) {
          const pop = 0.90 + 0.10 * springPop(dtCue / 0.28);
          stepChipEl.style.transform = 'scale(' + pop.toFixed(4) + ')';
        } else {
          stepChipEl.style.transform = '';
        }
      }

      const subEl = document.getElementById('sub-text');
      const chunks = activeCue.chunks || [];
      const beforeSpeech = t < activeCue.startSec - 0.04;
      let html = '';
      for (let k = 0; k < chunks.length; k++) {
        const ch = chunks[k];
        let cls = 'cap-chunk is-next';
        if (!beforeSpeech) {
          if (t >= ch.endSec && k < chunks.length - 1) cls = 'cap-chunk is-past';
          else if (t >= ch.startSec || k === 0) cls = 'cap-chunk is-now';
        }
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
