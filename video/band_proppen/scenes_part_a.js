'use strict';

/**
 * BTVMW Oefenwerkplaats — Band Proppen v5.0 Scenes 1..4 (Intro + Eerst Langs de Weg / Deel A)
 *
 * Unified 2-Zone Split-Cinema Layout across all scenes (`1824 x 810`):
 *   - Left Primary 3D Instructional Stage (`1144 x 770`, transparent viewport over `#bp-3d-canvas`
 *     with minimal, non-overlapping top/bottom HUD telemetry pills — zero duplicate Westpoort logo!)
 *   - Rigid `24px` non-overlapping gutter
 *   - Right Authentic Westpoort Light-Card (`#F4F5F7` / `#FFFFFF`) Lesson-Material & Oefening 3
 *     Example Dock (`608 x 770`, ZERO URLs!) showcasing `media/infographic-band-proppen.png`,
 *     `oefening-3-band-proppen.html` UI widgets, and `💡 TIP & TRUC` cards 1–4.
 */

const { buildTipCardHtml } = require('./scene_shell');

function buildScene1Html() {
  return `
  <section class="scene-pane" id="sc-1" style="display:flex">
    <style>
      .s3d-hud-top {
        position: absolute; left: 18px; right: 18px; top: 14px;
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
      }
      .s3d-hud-bot {
        position: absolute; left: 18px; right: 18px; bottom: 14px;
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
      }
      .s3d-pill {
        padding: 7px 15px; border-radius: 999px;
        background: rgba(17,18,22,0.92); border: 1.5px solid rgba(237,124,26,0.68);
        font-size: 13px; font-weight: 800; color: #FED7AA; letter-spacing: 0.05em;
        box-shadow: 0 8px 20px rgba(0,0,0,0.45); white-space: nowrap;
      }
      .s3d-pill.emr { border-color: rgba(16,185,129,0.72); color: #A7F3D0; }
      .s3d-pill.red { border-color: rgba(237,26,59,0.76); color: #FECDD3; }
      .s3d-pill.dark { border-color: rgba(255,255,255,0.18); color: #E2E8F0; }

      /* Scene 1 Act 1 Left Kinetic Cold-Open HUD (no duplicate Westpoort logo!) */
      #sc1-act1-hud { position: absolute; inset: 0; pointer-events: none; }
      .sc1-left-col {
        position: absolute; left: 22px; top: 18px; width: 520px; bottom: 18px;
        display: flex; flex-direction: column; justify-content: space-between;
      }
      .sc1-series-pill {
        align-self: flex-start;
        padding: 7px 16px; border-radius: 999px;
        background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 100%);
        color: #FFFFFF; font-size: 12.5px; font-weight: 900;
        letter-spacing: 0.07em; text-transform: uppercase;
        box-shadow: 0 8px 22px rgba(237,26,59,0.36);
      }
      .sc1-k-stack { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
      .sc1-k-line1 {
        font-family: 'Anton', 'Inter', sans-serif; font-size: 70px; line-height: 0.98;
        letter-spacing: 0.015em; color: #FFFFFF; text-transform: uppercase;
        text-shadow: 0 10px 28px rgba(0,0,0,0.70);
      }
      .sc1-k-line2 {
        display: inline-block; padding: 5px 20px 8px 20px; border-radius: 14px;
        background: linear-gradient(90deg, #ED7C1A 0%, #ED1A3B 100%);
        transform: skewX(-8deg);
        box-shadow: 0 12px 30px rgba(237,124,26,0.38);
      }
      .sc1-k-line2 span {
        display: inline-block; transform: skewX(8deg);
        font-family: 'Anton', 'Inter', sans-serif; font-size: 64px; line-height: 1.0;
        letter-spacing: 0.015em; color: #FFFFFF; text-transform: uppercase;
      }
      .sc1-k-lead {
        margin-top: 6px; font-size: 17.5px; line-height: 1.38; font-weight: 600;
        color: #E2E8F0; max-width: 495px;
        background: rgba(15,15,16,0.74); padding: 10px 14px; border-radius: 12px;
        border-left: 4px solid #ED7C1A;
      }
      .sc1-tele-box {
        width: 500px; border-radius: 18px; padding: 15px 20px;
        background: rgba(18,17,16,0.93);
        border: 1.5px solid rgba(237,26,59,0.55);
        box-shadow: 0 14px 32px rgba(0,0,0,0.55);
        display: flex; flex-direction: column; gap: 9px;
      }
      .sc1-tele-top { display: flex; align-items: center; justify-content: space-between; }
      .sc1-tele-lbl { font-size: 12px; font-weight: 800; letter-spacing: 0.06em; color: #94A3B8; text-transform: uppercase; }
      .sc1-tele-alert {
        padding: 4px 10px; border-radius: 999px; background: rgba(237,26,59,0.22);
        border: 1px solid #ED1A3B; color: #FECDD3; font-size: 11.5px; font-weight: 800;
      }
      .sc1-bar-track { width: 100%; height: 14px; border-radius: 999px; background: #262629; overflow: hidden; }
      #sc1-bar-fill {
        height: 100%; width: 78%; border-radius: 999px;
        background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 100%);
      }
      .sc1-tele-bot { display: flex; align-items: baseline; justify-content: space-between; }
      #sc1-bar-readout { font-size: 32px; font-weight: 900; color: #FCA5A5; letter-spacing: -0.02em; }
      .sc1-tele-norm { font-size: 13.5px; font-weight: 700; color: #CBD5E1; }

      #sc1-scan-pill {
        position: absolute; right: 20px; top: 18px;
        padding: 9px 16px; border-radius: 999px;
        background: rgba(15,23,42,0.92); border: 1.8px solid #38BDF8;
        font-size: 13px; font-weight: 800; color: #BAE6FD; letter-spacing: 0.03em;
      }
      #sc1-3d-tag {
        position: absolute; right: 20px; bottom: 18px;
        padding: 7px 14px; border-radius: 10px;
        background: rgba(18,17,16,0.90); border: 1px solid rgba(255,255,255,0.16);
        font-size: 12px; font-weight: 700; color: #CBD5E1; letter-spacing: 0.04em;
      }

      /* Scene 1 Act 2 Dual 3D Pod Frames inside 1144x770 Left Stage */
      #sc1-act2-hud { position: absolute; inset: 0; pointer-events: none; }
      .sc1-pod {
        position: absolute; top: 64px; width: 526px; height: 682px; border-radius: 20px;
        display: flex; flex-direction: column; justify-content: space-between;
        padding: 16px 18px; overflow: hidden;
      }
      .sc1-pod.pod-a {
        left: 20px;
        background: linear-gradient(180deg, rgba(237,124,26,0.12) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 72%, rgba(16,15,15,0.86) 100%);
        border: 2px solid rgba(237,124,26,0.68);
      }
      .sc1-pod.pod-b {
        right: 20px;
        background: linear-gradient(180deg, rgba(16,185,129,0.12) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 72%, rgba(14,19,17,0.86) 100%);
        border: 2px solid rgba(16,185,129,0.70);
      }
      .sc1-part-card {
        border-radius: 14px; padding: 13px 16px;
        background: rgba(17,16,16,0.95); border: 1.5px solid rgba(255,255,255,0.15);
        display: flex; flex-direction: column; gap: 4px;
      }
      .pod-a .sc1-part-card { border-left: 5px solid #ED7C1A; }
      .pod-b .sc1-part-card { border-left: 5px solid #10B981; }
      .sc1-pt { font-size: 20px; font-weight: 900; color: #FFFFFF; }
      .sc1-pd { font-size: 13.5px; line-height: 1.35; color: #CBD5E1; font-weight: 600; }
      #sc1-vs-badge {
        position: absolute; left: 551px; top: 382px; width: 42px; height: 42px;
        border-radius: 50%; background: #1A1918; border: 2px solid #FDBA74;
        display: flex; align-items: center; justify-content: center;
        font-size: 19px; font-weight: 900; color: #FFFFFF;
      }

      /* Scene 1 Right Dock: Stappenkaart Poster + Oefening 3 Intro Card */
      .sc1-infog-frame {
        width: 100%; height: 294px; border-radius: 10px; overflow: hidden;
        border: 1.5px solid #CBD5E1; background: #FFFFFF; position: relative;
      }
      .sc1-infog-frame img {
        width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block;
      }
      .sc1-ex3-hero {
        width: 100%; height: 226px; border-radius: 12px; overflow: hidden;
        position: relative; border: 1.5px solid #1B1918; background: #1B1918;
      }
      .sc1-ex3-hero img {
        width: 100%; height: 100%; object-fit: cover; display: block;
      }
      .sc1-ex3-scrim {
        position: absolute; top: 0; right: 0; bottom: 0; width: 64%;
        background: linear-gradient(90deg, rgba(27,25,24,0.0) 0%, rgba(27,25,24,0.88) 32%, rgba(27,25,24,0.96) 100%);
        padding: 14px 16px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-end;
        text-align: right; color: #FFFFFF;
      }
      .sc1-ex3-tag {
        padding: 3px 9px; border-radius: 6px; background: #ED7C1A; color: #FFFFFF;
        font-size: 10.5px; font-weight: 900; letter-spacing: 0.06em;
      }
      .sc1-ex3-title {
        font-family: 'Anton', 'Inter', sans-serif; font-size: 23px; line-height: 1.06;
        letter-spacing: 0.01em; text-transform: uppercase; color: #FFFFFF;
      }
      .sc1-ex3-sub { font-size: 11.5px; font-weight: 600; color: #E2E8F0; line-height: 1.3; }
      .sc1-ex3-btn {
        padding: 7px 16px; border-radius: 9px; background: #ED7C1A; color: #FFFFFF;
        font-size: 13px; font-weight: 900; letter-spacing: 0.03em;
      }
    </style>

    <div class="split-stage-wrap">
      <div class="stage-3d-left" id="sc1-3d-pane">
        <!-- Act 1 HUD -->
        <div id="sc1-act1-hud">
          <div class="sc1-left-col">
            <div class="sc1-series-pill">⚡ BTVMW 3D INSTRUCTIE · VOORBEREIDING OEFENING 3</div>
            <div class="sc1-k-stack">
              <div class="sc1-k-line1" id="sc1-k1">SCHROEF IN</div>
              <div class="sc1-k-line2" id="sc1-k2"><span>JE AUTOBAND?!</span></div>
              <p class="sc1-k-lead" id="sc1-k-lead">Zie stap voor stap in <strong>3D &amp; doorsnede</strong> hoe je eerst langs de weg én daarna in de werkplaats repareert.</p>
            </div>
            <div class="sc1-tele-box" id="sc1-tele-box">
              <div class="sc1-tele-top">
                <span class="sc1-tele-lbl">CASUS · VW GOLF BAND RECHTSVOOR (RV)</span>
                <span class="sc1-tele-alert">⚠ LEK IN LOOPVLAK</span>
              </div>
              <div class="sc1-bar-track"><div id="sc1-bar-fill"></div></div>
              <div class="sc1-tele-bot">
                <span id="sc1-bar-readout">1,4 bar · LEK!</span>
                <span class="sc1-tele-norm">Norm: <strong>2,3 bar</strong> · 205/55 R16</span>
              </div>
            </div>
          </div>
          <div id="sc1-scan-pill">🎯 3D SCAN · SCHROEF LOOPVLAK (≤ 6 MM)</div>
          <div id="sc1-3d-tag">3D SCULTA CAD · 205/55 R16 TUBELESS</div>
        </div>

        <!-- Act 2 HUD -->
        <div id="sc1-act2-hud" style="display:none">
          <div class="s3d-hud-top">
            <span class="s3d-pill">3D OVERZICHT · 2 REPARATIES + KORTE TIPS &amp; TRUCS</span>
            <span class="s3d-pill emr">KD 23441 · B1-K1 ONDERHOUD</span>
          </div>
          <div class="sc1-pod pod-a" id="sc1-pod-a">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="s3d-pill">1 · EERST LANGS DE WEG</span>
              <span class="s3d-pill dark">DEEL A</span>
            </div>
            <div class="sc1-part-card">
              <div class="sc1-pt">Noodprop (veter) van buitenaf</div>
              <div class="sc1-pd">80 km/h veilig · 3× ruimen · 2/3 diepte · recht trekken tot borg-lus.</div>
            </div>
          </div>
          <div id="sc1-vs-badge">→</div>
          <div class="sc1-pod pod-b" id="sc1-pod-b">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="s3d-pill emr">2 · DAARNA WERKPLAATS</span>
              <span class="s3d-pill dark">DEEL B</span>
            </div>
            <div class="sc1-part-card">
              <div class="sc1-pt">Combi-prop van binnenuit</div>
              <div class="sc1-pd">Krijt &amp; 0 bar · inner liner · lage toeren &amp; MAT · midden → buiten · 0 g.</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Authentic Lesson-Material & Oefening 3 Example Dock -->
      <aside class="ex3-dock">
        <div class="ex3-dock-hdr">
          <div>
            <div class="ex3-dock-kicker">📋 LESMATERIAAL &amp; OEFENWERKPLAATS</div>
            <div class="ex3-dock-appname">Stappenkaart + Oefening 3 als voorbeeld</div>
          </div>
          <div class="ex3-score-row">
            <span class="ex3-stat-chip ok">10 STAPPEN</span>
          </div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>1 · LESMATERIAAL STAPPENKAART (INFOGRAPHIC)</span>
            <span style="color:#ED7C1A;font-weight:900">STAP 0A–B6</span>
          </div>
          <div class="sc1-infog-frame">
            <img src="https://local.sculta/infographic-band-proppen.png" alt="Stappenkaart Band Proppen"/>
          </div>
          <div style="font-size:12px;font-weight:700;color:#334155;display:flex;justify-content:space-between">
            <span>✓ Deel A: Noodprop langs de weg</span>
            <span style="color:#12805C">✓ Deel B: Combi-prop binnenuit</span>
          </div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>2 · INTERACTIEVE TOOL · OEFENING 3</span>
            <span style="color:#12805C;font-weight:900">NIVEAU: MIDDEN</span>
          </div>
          <div class="sc1-ex3-hero">
            <img src="https://local.sculta/hero-3.webp" alt="Oefening 3 Intro"/>
            <div class="sc1-ex3-scrim">
              <span class="sc1-ex3-tag">OPDRACHT 3 · B1-K1 ONDERHOUD</span>
              <div class="sc1-ex3-title">Band repareren: noodprop &amp; combi</div>
              <div class="sc1-ex3-sub">VW Golf · 205/55 R16 · band RV op 1,4 bar</div>
              <span class="sc1-ex3-btn">▶ START OEFENING 3</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </section>`;
}

function buildScene2Html() {
  return `
  <section class="scene-pane" id="sc-2">
    <style>
      .s2-seq-grid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 6px;
      }
      .s2-seq-item {
        padding: 7px 10px; border-radius: 9px; font-size: 12px; font-weight: 800;
        background: #ECFDF5; border: 1.5px solid #34D399; color: #065F46;
        display: flex; align-items: center; justify-content: space-between;
      }
      .s2-tape-bar {
        margin-top: 2px; padding: 7px 10px; border-radius: 9px;
        background: #FEF9C3; border: 1.5px solid #EAB308;
        display: flex; align-items: center; justify-content: space-between;
        font-size: 11.5px; font-weight: 800; color: #713F12;
      }
    </style>
    <div class="split-stage-wrap">
      <div class="stage-3d-left">
        <div class="s3d-hud-top">
          <span class="s3d-pill" id="s2-3d-top-l">3D N-WEG 80 KM/H · EERST EIGEN VEILIGHEID (STAP 0A)</span>
          <span class="s3d-pill dark" id="s2-3d-top-r">80 KM/H = 22,2 METER / SECONDE</span>
        </div>
        <div class="s3d-hud-bot" id="s2-hud-road">
          <span class="s3d-pill emr">✓ DRIEHOEK OP 30–50 M (~2 SEC REACTIETIJD)</span>
          <span class="s3d-pill red">✕ 5 OF 15 M = TE LAAT (&lt; 0,7 SEC)</span>
        </div>
        <div class="s3d-hud-bot" id="s2-hud-zones" style="display:none">
          <span class="s3d-pill emr">✓ LOOPVLAK (≤ 6 MM): STIJVE STAALGORDEL</span>
          <span class="s3d-pill red">✕ ZIJWANG &amp; SCHOUDER BUIGEN PROP LOS!</span>
        </div>
      </div>

      <aside class="ex3-dock">
        <div class="ex3-dock-hdr">
          <div>
            <div class="ex3-dock-kicker">VOORBEELD OEFENING 3 · STAP 1–2 / 10</div>
            <div class="ex3-dock-appname">MBO College Westpoort · 3. Band repareren</div>
          </div>
          <div class="ex3-score-row">
            <span class="ex3-stat-chip">VOORTGANG 2/10</span>
            <span class="ex3-stat-chip ok">FOUTEN: 0</span>
          </div>
        </div>

        <div class="ex3-parts-bar">
          <div class="ex3-part-pill is-active">Deel A · Langs de weg</div>
          <div class="ex3-part-pill">Deel B · In de werkplaats</div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>STAP 0A · KLIKVOLGORDE LANGS 80 KM/H N-WEG</span>
            <span style="color:#12805C">✓ VEILIG</span>
          </div>
          <div class="s2-seq-grid">
            <div class="s2-seq-item"><span>1. Alarmlichten aan</span><span>✓</span></div>
            <div class="s2-seq-item"><span>2. Vest ín de auto aan</span><span>✓</span></div>
            <div class="s2-seq-item"><span>3. Rechts (bermzijde)</span><span>✓</span></div>
            <div class="s2-seq-item"><span>4. Kofferbak openen</span><span>✓</span></div>
          </div>
          <div class="s2-tape-bar">
            <span>📏 Gevarendriehoek: <strong>30–50 m ✓</strong></span>
            <span style="color:#991B1B">✕ 5/15 m · ✕ 100 m+</span>
          </div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>STAP 0B · ZONE-BEOORDELING &amp; LEK ZOEKEN</span>
            <span style="color:#ED7C1A">STAPPENKAART</span>
          </div>
          <div class="wp-tile-choice is-good">
            <span>✓ Loopvlak (kroon, gat ≤ 6 mm) + Zeepsop belletjes</span><span>GOED</span>
          </div>
          <div class="wp-tile-choice is-bad">
            <span>✕ Schouder of zijwang (veert sterk → klapband)</span><span>AFKEUR</span>
          </div>
          <div style="font-size:11.5px;font-weight:700;color:#475569;padding:2px 4px">
            ℹ️ <strong>Steentje in de profielgroef?</strong> Géén lek — zit niet door het rubber!
          </div>
        </div>

        ${buildTipCardHtml({
          id: 's2-tip-1',
          pill: '💡 TIP & TRUC 1',
          ref: 'OEFENING 3 · STAP 0A',
          title: 'Eerst klikken, dan aantrekken, rechts eruit!',
          body: 'Klik <strong>altijd eerst Alarmlichten</strong> vóór het vest, stap rechts uit en kies <strong>30–50 m</strong>.',
        })}
        ${buildTipCardHtml({
          id: 's2-tip-2',
          pill: '💡 TIP & TRUC 2',
          ref: 'OEFENING 3 · STAP 0B',
          title: 'Eerst zeepsop, dan pas de tang — laat steentjes zitten!',
          body: 'Pak pas de tang nadat <strong>zeepsop</strong> belletjes op het <strong>loopvlak (≤ 6 mm)</strong> toont.',
          hide: true,
        })}
      </aside>
    </div>
  </section>`;
}

function buildScene3Html() {
  return `
  <section class="scene-pane" id="sc-3">
    <style>
      .s3-tools-grid {
        display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px;
      }
      .s3-tool-btn {
        padding: 8px 4px; border-radius: 10px; border: 1.5px solid #CBD5E1;
        background: #F8FAFC; text-align: center;
        display: flex; flex-direction: column; align-items: center; gap: 3px;
      }
      .s3-tool-btn.is-on {
        background: #FFF7ED; border-color: #ED7C1A; box-shadow: 0 0 0 2px rgba(237,124,26,0.22);
      }
      .s3-tool-btn.is-done {
        background: #ECFDF5; border-color: #34D399;
      }
      .s3-tnum {
        font-size: 10px; font-weight: 900; padding: 1px 6px; border-radius: 999px;
        background: #E2E8F0; color: #334155;
      }
      .s3-tool-btn.is-on .s3-tnum { background: #ED7C1A; color: #FFFFFF; }
      .s3-tool-btn.is-done .s3-tnum { background: #12805C; color: #FFFFFF; }
      .s3-tname { font-size: 11px; font-weight: 800; color: #1E293B; line-height: 1.15; }
      .s3-layer-legend {
        position: absolute; left: 18px; top: 68px; display: flex; flex-direction: column; gap: 7px;
      }
      .s3-lchip {
        padding: 5px 11px; border-radius: 8px; font-size: 12px; font-weight: 800;
        background: rgba(16,18,22,0.88); border-left: 4px solid #94A3B8; color: #F8FAFC;
      }
      #s3-fout-box {
        position: absolute; right: 18px; top: 72px; width: 258px;
        border-radius: 14px; padding: 9px 12px;
        background: rgba(28, 12, 16, 0.90); border: 1.5px solid #ED1A3B;
        box-shadow: 0 10px 24px rgba(0,0,0,0.48);
        display: flex; flex-direction: column; gap: 3px;
      }
      .s3-fout-k { font-size: 11px; font-weight: 900; color: #FDA4AF; letter-spacing: 0.06em; text-transform: uppercase; }
      .s3-fout-t { font-size: 12.5px; font-weight: 800; color: #FFFFFF; line-height: 1.25; }
    </style>
    <div class="split-stage-wrap">
      <div class="stage-3d-left">
        <div class="s3d-hud-top">
          <span class="s3d-pill" id="s3-3d-step-pill">3D DOORSNEDE · STAP A1: ZEEPSOP &amp; SCHROEF RECHT TREKKEN</span>
          <span class="s3d-pill dark">RESTDRUK ~1,4 BAR HOUDT LOOPVLAK STEVIG</span>
        </div>
        <div class="s3-layer-legend">
          <div class="s3-lchip" style="border-left-color:#64748B">1 · Loopvlak (#2A2A2D)</div>
          <div class="s3-lchip" style="border-left-color:#CBD5E1">2 · Staalgordel (#A7ADB4)</div>
          <div class="s3-lchip" style="border-left-color:#D97706">3 · Karkas (#C9A06A)</div>
          <div class="s3-lchip" style="border-left-color:#94A3B8">4 · Inner liner (#4A4D52)</div>
        </div>
        <div id="s3-fout-box" style="display:none">
          <div class="s3-fout-k">✕ 3D FOUT-INSET</div>
          <div class="s3-fout-t" id="s3-fout-txt">Te ondiep (1/3) schiet direct los uit het kanaal!</div>
        </div>
        <div class="s3d-hud-bot">
          <span class="s3d-pill emr" id="s3-3d-why-pill">✓ RECHT OMHOOG ZONDER DRAAIEN → STEVIGE 3D BORG-LUS!</span>
          <span class="s3d-pill red">✕ DRAAIEN WIKKELT DE VETER MEE TERUG</span>
        </div>
      </div>

      <aside class="ex3-dock">
        <div class="ex3-dock-hdr">
          <div>
            <div class="ex3-dock-kicker">VOORBEELD OEFENING 3 · STAP 3 / 10</div>
            <div class="ex3-dock-appname">Deel A · Noodprop (veter) plaatsen</div>
          </div>
          <div class="ex3-score-row">
            <span class="ex3-stat-chip">VOORTGANG 3/10</span>
            <span class="ex3-stat-chip ok">FOUTEN: 0</span>
          </div>
        </div>

        <div class="ex3-parts-bar">
          <div class="ex3-part-pill is-active">Deel A · Langs de weg</div>
          <div class="ex3-part-pill">Deel B · In de werkplaats</div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>GEREEDSCHAPSVOLGORDE IN OEFENING 3</span>
            <span class="wp-rep-pill" id="s3-rep-badge">
              <span id="s3-rep-txt">▶ Animatie 1 van 3</span>
              <span class="wp-rep-dot on" id="s3-dot-1"></span>
              <span class="wp-rep-dot" id="s3-dot-2"></span>
              <span class="wp-rep-dot" id="s3-dot-3"></span>
            </span>
          </div>
          <div class="s3-tools-grid">
            <div class="s3-tool-btn" id="s3-tb-1"><span class="s3-tnum">1</span><span class="s3-tname">Zeepsop</span></div>
            <div class="s3-tool-btn" id="s3-tb-2"><span class="s3-tnum">2</span><span class="s3-tname">Tang</span></div>
            <div class="s3-tool-btn" id="s3-tb-3"><span class="s3-tnum">3</span><span class="s3-tname">Ruimer</span></div>
            <div class="s3-tool-btn" id="s3-tb-4"><span class="s3-tnum">4</span><span class="s3-tname">Veters!</span></div>
            <div class="s3-tool-btn" id="s3-tb-5"><span class="s3-tnum">5</span><span class="s3-tname">Naald</span></div>
          </div>
          <div style="font-size:11.5px;font-weight:700;color:#9A3412;background:#FFF7ED;padding:5px 9px;border-radius:8px;border:1px solid #FED7AA">
            ⚠️ Let op: klik <strong>eerst 4. Veters</strong> (half door het oog) en <strong>daarna 5. Insteeknaald</strong>!
          </div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>KEUZETEGELS STAP A3 &amp; A4 IN DE OEFENING</span>
            <span style="color:#12805C">0 FOUTEN</span>
          </div>
          <div class="wp-tile-choice is-good">
            <span>✓ Diepte: Ongeveer 2/3 van de veter naar binnen duwen</span><span>A3</span>
          </div>
          <div class="wp-tile-choice is-bad" style="font-size:11.5px;padding:6px 10px">
            <span>✕ 1/3 (schiet eruit) · ✕ Helemaal (valt los ín de band)</span><span>FOUT</span>
          </div>
          <div class="wp-tile-choice is-good">
            <span>✓ Uittrekken: Recht en snel terugtrekken, zónder te draaien</span><span>A4</span>
          </div>
        </div>

        ${buildTipCardHtml({
          id: 's3-tip-3',
          pill: '💡 TIP & TRUC 3',
          ref: 'OEFENING 3 · STAP A2–A4',
          title: 'Eerst Veters in het oog, gebruik restdruk & NIET draaien!',
          body: 'Werk vlot op ~1,4 bar restdruk, duw tot <strong>2/3</strong> en trek in <strong>één rechte ruk omhoog</strong>.',
        })}
      </aside>
    </div>
  </section>`;
}

function buildScene4Html() {
  return `
  <section class="scene-pane" id="sc-4">
    <style>
      .s4-sticker {
        border-radius: 11px; overflow: hidden; border: 1.5px solid #94A3B8; background: #F8FAFC;
      }
      .s4-st-hdr {
        background: #1D4ED8; color: #FFFFFF; padding: 5px 11px;
        font-size: 11px; font-weight: 900; letter-spacing: 0.06em;
        display: flex; justify-content: space-between;
      }
      .s4-st-body {
        padding: 8px 11px; display: flex; align-items: center; justify-content: space-between; gap: 10px;
      }
      .s4-lcd {
        padding: 6px 12px; border-radius: 9px; background: #0F172A; color: #4ADE80;
        font-size: 18px; font-weight: 900; font-variant-numeric: tabular-nums;
        border: 1.5px solid #10B981;
      }
    </style>
    <div class="split-stage-wrap">
      <div class="stage-3d-left">
        <div class="s3d-hud-top">
          <span class="s3d-pill" id="s4-3d-top-l">3D AFWERKING · STAP A5: 3–4 MM KRAAG LATEN STAAN</span>
          <span class="s3d-pill emr" id="s4-3d-top-r">DEURSTICKER VOOR-AS: 2,3 BAR</span>
        </div>
        <div class="s3d-hud-bot">
          <span class="s3d-pill dark" id="s4-3d-bot-l">✓ ZEEPSOP NACONTROLE: 0 BELLETJES (LEKVRIJ)</span>
          <span class="s3d-pill red" id="s4-3d-bot-r">⚠️ TIJDELIJKE NOODHULP: VOCHT → ROEST STAALGORDEL</span>
        </div>
      </div>

      <aside class="ex3-dock">
        <div class="ex3-dock-hdr">
          <div>
            <div class="ex3-dock-kicker">VOORBEELD OEFENING 3 · STAP 4–5 / 10</div>
            <div class="ex3-dock-appname">Afsnijden, 2,3 bar oppompen &amp; klantadvies</div>
          </div>
          <div class="ex3-score-row">
            <span class="ex3-stat-chip">VOORTGANG 5/10</span>
            <span class="ex3-stat-chip ok">FOUTEN: 0</span>
          </div>
        </div>

        <div class="ex3-parts-bar">
          <div class="ex3-part-pill is-active">Deel A · Langs de weg</div>
          <div class="ex3-part-pill">Deel B · In de werkplaats</div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>DEURSTIJLSTICKER &amp; COMPRESSOR IN OEFENING 3</span>
            <span style="color:#12805C">BAND RV = VOOR</span>
          </div>
          <div class="s4-sticker">
            <div class="s4-st-hdr">
              <span>DEURSTIJLSTICKER · VW GOLF 205/55 R16</span>
              <span>NORMAAL BELADEN</span>
            </div>
            <div class="s4-st-body">
              <div style="font-size:12.5px;font-weight:800;color:#0F172A">
                <div>Voor-as (RV): <strong style="color:#12805C;font-size:14.5px">2,3 bar ✓</strong></div>
                <div style="color:#64748B;font-size:11.5px">Achter-as: 2,1 bar (✕ niet kiezen!)</div>
              </div>
              <div class="s4-lcd" id="s4-lcd-bar">2,3 bar</div>
            </div>
          </div>
          <div style="font-size:11.5px;font-weight:700;color:#065F46">
            ✓ Na oppompen altijd <strong>opnieuw Zeepsop</strong> spuiten → <em>Geen belletjes: lekvrij ✓</em>
          </div>
        </div>

        <div class="wp-light-card">
          <div class="wp-card-lbl">
            <span>KEUZETEGELS MES &amp; KLANTADVIES</span>
            <span style="color:#B45309">TIJDELIJK!</span>
          </div>
          <div class="wp-tile-choice is-good">
            <span>✓ Mes: Afsnijden, maar een paar mm (3–4 mm) laten staan</span><span>A5</span>
          </div>
          <div class="wp-tile-choice is-good">
            <span>✓ Advies: Noodreparatie — rustig naar werkplaats voor binnenuit-herstel</span><span>A6</span>
          </div>
        </div>

        ${buildTipCardHtml({
          id: 's4-tip-4',
          pill: '💡 TIP & TRUC 4',
          ref: 'OEFENING 3 · STAP A5–A6',
          title: 'Onderweg een paar mm laten staan & lees de VOOR-as!',
          body: 'Nooit vlak wegsnijden (werkt los!), kies <strong>2,3 bar</strong> (vooras, niet 2,1/1,8/3,5) en sop na.',
        })}
      </aside>
    </div>
  </section>`;
}

module.exports = {
  buildScene1Html,
  buildScene2Html,
  buildScene3Html,
  buildScene4Html,
};
