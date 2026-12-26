'use strict';

/**
 * BTVMW Oefenwerkplaats — Band Proppen v3.0 Scenes 1..4 Fullscreen Mechanical Cinema
 * 100% Fullscreen 1824x810 stage, minimal spatial keyword pills (Mayer), authentic side-view
 * VW Golf roadside scene (0A), complete tire-on-rim profile (0B), and animated Fout-vs-Goed physics.
 */

const {
  westpoortLogoSvg,
  svgPill,
  buildSharedSvgDefs,
} = require('./scene_shell');

function buildScene1Html(heroDataUri) {
  return `
  <section class="scene-pane" id="sc-1" style="display:flex">
    <style>
      .sc1-grid { width: 1824px; height: 810px; display: flex; justify-content: space-between; gap: 24px; }
      .sc1-hero-card {
        width: 1054px; height: 810px; border-radius: 24px; overflow: hidden;
        position: relative; border: 1.5px solid rgba(255,255,255,0.14);
        background: #141312; box-shadow: 0 20px 48px rgba(0,0,0,0.55);
      }
      #sc1-hero-img {
        position: absolute; left: 0; top: 0; width: 100%; height: 100%;
        object-fit: cover; opacity: 0.44; transform-origin: center center;
      }
      .sc1-vignette {
        position: absolute; inset: 0;
        background: linear-gradient(135deg, rgba(15,14,14,0.94) 0%, rgba(20,18,17,0.76) 55%, rgba(15,14,14,0.92) 100%);
      }
      .sc1-overlay {
        position: relative; z-index: 2; width: 100%; height: 100%;
        padding: 40px 46px; display: flex; flex-direction: column; justify-content: space-between;
      }
      .sc1-top-tags { display: flex; align-items: center; gap: 14px; }
      .sc1-tag-red {
        padding: 7px 16px; border-radius: 999px; background: #ED1A3B; color: #FFFFFF;
        font-size: 13.5px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase;
      }
      .sc1-tag-kd {
        padding: 7px 16px; border-radius: 999px; background: rgba(255,255,255,0.09);
        border: 1px solid rgba(255,255,255,0.18); color: #E2E8F0; font-size: 13.5px; font-weight: 700;
      }
      .sc1-hero-mid { display: flex; flex-direction: column; gap: 14px; }
      .sc1-h1 {
        font-family: 'Anton', 'Inter', sans-serif; font-size: 66px; line-height: 1.04;
        letter-spacing: 0.01em; color: #FFFFFF; text-transform: uppercase;
      }
      .sc1-h1 span { color: #ED7C1A; }
      .sc1-lead { font-size: 22px; line-height: 1.42; color: #E2E8F0; font-weight: 600; max-width: 860px; }
      .sc1-roadmap { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
      .sc1-part-card {
        border-radius: 18px; padding: 22px 24px;
        background: rgba(24,23,22,0.90); border: 1.5px solid rgba(255,255,255,0.14);
        display: flex; flex-direction: column; gap: 8px;
      }
      .sc1-part-card.part-a { border-left: 6px solid #ED7C1A; }
      .sc1-part-card.part-b { border-left: 6px solid #10B981; }
      .sc1-pk { font-size: 13.5px; font-weight: 900; letter-spacing: 0.07em; text-transform: uppercase; }
      .sc1-pt { font-size: 23px; font-weight: 800; color: #FFFFFF; }
      .sc1-pd { font-size: 16px; line-height: 1.35; color: #CBD5E1; font-weight: 600; }

      .sc1-case-box {
        width: 746px; height: 810px; border-radius: 24px; overflow: hidden;
        background: linear-gradient(180deg, #1D1B1A 0%, #131211 100%);
        border: 1.5px solid rgba(237,124,26,0.40);
        box-shadow: 0 20px 48px rgba(0,0,0,0.55);
      }
    </style>
    <div class="sc1-grid">
      <div class="sc1-hero-card">
        <img id="sc1-hero-img" src="${heroDataUri}" alt=""/>
        <div class="sc1-vignette"></div>
        <div class="sc1-overlay">
          <div class="sc1-top-tags">
            ${westpoortLogoSvg(48)}
            <span class="sc1-tag-red">OEFENING 3 · INSTRUCTIE VOORAF</span>
            <span class="sc1-tag-kd">KD B1-K1 · Onderhoud</span>
          </div>
          <div class="sc1-hero-mid">
            <h1 class="sc1-h1">BAND PROPPEN &amp;<br/><span>COMBI-REPARATIE</span></h1>
            <p class="sc1-lead">Bekijk eerst in doorsnede <strong>hoe</strong> elke handeling werkt én <strong>waarom</strong> — daarna voer je het zelf uit in de Oefenwerkplaats.</p>
          </div>
          <div class="sc1-roadmap">
            <div class="sc1-part-card part-a" id="sc1-card-a">
              <div class="sc1-pk" style="color:#FDBA74">1 · ONDERWEG (NOODHULP)</div>
              <div class="sc1-pt">Noodprop (veter)</div>
              <div class="sc1-pd">Tijdelijk van buitenaf dichten om veilig naar de werkplaats te rijden.</div>
            </div>
            <div class="sc1-part-card part-b" id="sc1-card-b">
              <div class="sc1-pk" style="color:#6EE7B7">2 · WERKPLAATS (EINDHERSTEL)</div>
              <div class="sc1-pt">Combi-prop binnenuit</div>
              <div class="sc1-pd">Drukloos keuren, mat vulkaniseren, aanrollen en op 0 g balanceren.</div>
            </div>
          </div>
        </div>
      </div>

      <div class="sc1-case-box">
        <svg viewBox="0 0 746 810" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
          ${buildSharedSvgDefs('s1')}
          <rect width="746" height="810" fill="url(#s1Glow)"/>
          <rect width="746" height="810" fill="url(#s1Grid)"/>

          <circle cx="373" cy="356" r="200" fill="#18191C" stroke="#334155" stroke-width="4"/>
          <circle cx="373" cy="356" r="186" fill="none" stroke="#2D3139" stroke-width="14" stroke-dasharray="22 12"/>
          <circle cx="373" cy="356" r="128" fill="#CBD5E1" stroke="#64748B" stroke-width="4"/>
          <circle cx="373" cy="356" r="108" fill="#1E293B"/>
          <g fill="url(#s1Steel)" stroke="#64748B" stroke-width="1.2">
            <polygon points="360,356 386,356 396,250 350,250"/>
            <polygon points="360,356 386,356 396,250 350,250" transform="rotate(72 373 356)"/>
            <polygon points="360,356 386,356 396,250 350,250" transform="rotate(144 373 356)"/>
            <polygon points="360,356 386,356 396,250 350,250" transform="rotate(216 373 356)"/>
            <polygon points="360,356 386,356 396,250 350,250" transform="rotate(288 373 356)"/>
          </g>
          <circle cx="373" cy="356" r="30" fill="#475569" stroke="#E2E8F0" stroke-width="2"/>

          <g id="sc1-hiss-lines">
            <path d="M356 142 C344 124 336 112 328 98" fill="none" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="6 6"/>
            <path d="M373 136 C373 116 373 106 373 92" fill="none" stroke="#7DD3FC" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="7 5"/>
            <path d="M390 142 C402 124 410 112 418 98" fill="none" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="6 6"/>
          </g>
          <g id="sc1-screw-grp">
            <rect x="361" y="140" width="24" height="8" rx="2.5" fill="url(#s1Steel)" stroke="#334155" stroke-width="1.2"/>
            <polygon points="368,148 378,148 375,176 371,176" fill="#CBD5E1" stroke="#475569" stroke-width="1"/>
          </g>

          <rect x="52" y="594" width="642" height="168" rx="20" fill="#181716" stroke="rgba(237,26,59,0.55)" stroke-width="2"/>
          <rect x="78" y="662" width="350" height="22" rx="11" fill="#27272A"/>
          <rect id="sc1-bar-fill" x="78" y="662" width="210" height="22" rx="11" fill="#ED1A3B"/>

          <g class="svg-hud-layer">
            ${svgPill(373, 50, 'CASUS · VW GOLF 205/55 R16 RECHTSVOOR', { fs: 16, bg: '#26211D', stroke: '#ED7C1A', fg: '#FDBA74' })}
            <text x="80" y="638" font-family="Inter,sans-serif" font-size="15.5" font-weight="800" fill="#94A3B8">BANDENSPANNING (NORMAAL 2,3 BAR)</text>
            <text id="sc1-bar-readout" x="80" y="734" font-family="Inter,sans-serif" font-size="38" font-weight="900" fill="#FCA5A5">1,4 bar · LEK</text>
            ${svgPill(562, 674, 'SCHROEF ≤ 6 MM', { fs: 15.5, bg: '#3B1219', stroke: '#ED1A3B', fg: '#FECDD3' })}
          </g>
        </svg>
      </div>
    </div>
  </section>`;
}

function buildScene2Html() {
  return `
  <section class="scene-pane" id="sc-2">
    <div class="stage-full">
      <svg viewBox="0 0 1824 810" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
        ${buildSharedSvgDefs('s2')}
        <rect width="1824" height="810" fill="url(#s2Glow)"/>

        <!-- ==================== BEAT 0A: REAL PERSPECTIVE N-WEG SCENE (MATCHING EX3 APP!) ==================== -->
        <g id="s2-beat-road">
          <!-- Dusk sky + distant treeline + 80 km/h sign + steel guardrail -->
          <rect x="32" y="24" width="1760" height="236" rx="18" fill="url(#s2Sky)"/>
          <path d="M32 232 Q260 198 540 220 T1080 212 T1792 224 V260 H32 Z" fill="#1D3526"/>
          <!-- Dutch 80 km/h sign at left x=116 -->
          <rect x="112" y="168" width="8" height="76" fill="#94A3B8"/>
          <circle cx="116" cy="144" r="34" fill="#FFFFFF" stroke="#ED1A3B" stroke-width="10"/>

          <!-- Guardrail (y=236..260) -->
          <rect x="32" y="238" width="1760" height="18" fill="url(#s2Steel)" stroke="#475569" stroke-width="1.5"/>

          <!-- 2-Lane Asphalt N-weg (y=260..506) + Grass Berm (y=506..706) -->
          <rect x="32" y="260" width="1760" height="246" fill="#282C34"/>
          <line x1="48" y1="272" x2="1776" y2="272" stroke="#E2E8F0" stroke-width="4"/>
          <line x1="48" y1="380" x2="1776" y2="380" stroke="#E2E8F0" stroke-width="5" stroke-dasharray="64 44"/>
          <line x1="48" y1="494" x2="1776" y2="494" stroke="#FFFFFF" stroke-width="6"/>
          <rect x="32" y="506" width="1760" height="200" rx="14" fill="#1E3B27" stroke="#2D5A3C" stroke-width="1.5"/>

          <!-- 2 Recognizable Oefening-3 Cabin Action Miniatures in top sky (x=420..720 & x=750..1070, y=38..194) -->
          <rect x="420" y="38" width="300" height="154" rx="16" fill="#151921" stroke="#ED7C1A" stroke-width="2.5"/>
          <g id="s2-ui-alarm">
            <rect x="536" y="56" width="68" height="54" rx="10" fill="#0F172A" stroke="#64748B" stroke-width="2"/>
            <polygon points="570,66 590,98 550,98" fill="none" stroke="#ED1A3B" stroke-width="5" stroke-linejoin="round"/>
          </g>
          <rect x="750" y="38" width="320" height="154" rx="16" fill="#151921" stroke="#EAFF3C" stroke-width="2.5"/>
          <g id="s2-vest-inside">
            <path d="M876 54 L898 48 L910 60 L922 48 L944 54 L942 108 L878 108 Z" fill="#EAFF3C" stroke="#84CC16" stroke-width="2"/>
            <rect x="880" y="78" width="60" height="6" fill="#94A3B8"/>
            <rect x="880" y="90" width="60" height="6" fill="#94A3B8"/>
          </g>

          <!-- Passing Red 80 km/h Traffic Car in upper lane (y=288..362 — completely clear horizontal lane!) -->
          <g id="s2-traffic-car">
            <line x1="70" y1="312" x2="132" y2="312" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
            <line x1="56" y1="328" x2="126" y2="328" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>
            <path d="M144,348 L144,326 Q148,314 170,310 L204,296 Q220,284 246,284 L286,284 Q308,286 322,304 L344,312 Q356,316 356,332 L356,348 Z" fill="#DC2626" stroke="#FCA5A5" stroke-width="1.5"/>
            <path d="M210,304 L230,290 L268,290 L268,305 Z M276,290 L300,290 Q310,293 316,305 L276,305 Z" fill="url(#s2Glass)"/>
            <circle cx="186" cy="348" r="16" fill="#111827" stroke="#CBD5E1" stroke-width="3"/>
            <circle cx="314" cy="348" r="16" fill="#111827" stroke="#CBD5E1" stroke-width="3"/>
            <polygon points="356,318 470,294 470,360 356,338" fill="rgba(253,224,71,0.18)"/>
          </g>

          <!-- Reaction distance zones on shoulder between triangle (x=470) and VW Golf rear (x=1180) -->
          <rect x="470" y="394" width="460" height="88" rx="12" fill="rgba(16,185,129,0.20)" stroke="#10B981" stroke-width="2.5" stroke-dasharray="10 7"/>
          <rect x="944" y="394" width="220" height="88" rx="12" fill="rgba(237,26,59,0.22)" stroke="#ED1A3B" stroke-width="2.5" stroke-dasharray="8 6"/>

          <!-- Parked Silver-Blue Customer VW Golf Hatchback (side-view matching ex3-band-proppen.js! x=1180..1650, y=322..480) -->
          <g id="s2-parked-car">
            <ellipse cx="1415" cy="480" rx="235" ry="11" fill="rgba(0,0,0,0.42)"/>
            <g transform="translate(2110, 160) scale(-1.55, 1.45)">
              <path d="M308,214 L308,192 Q309,178 326,173 L382,164 Q398,148 420,131 Q428,124 446,123 L536,123 Q556,124 566,136 L584,166 Q594,172 594,188 L594,214 Q594,220 588,220 L314,220 Q308,220 308,214 Z" fill="url(#s2Car)" stroke="#334155" stroke-width="1.5"/>
              <path d="M392,163 L424,135 Q430,130 444,130 L472,130 L472,163 Z" fill="url(#s2Glass)" stroke="#1E293B"/>
              <path d="M480,130 L534,130 Q550,131 558,141 L574,163 L480,163 Z" fill="url(#s2Glass)" stroke="#1E293B"/>
            </g>
            <!-- Left-rear wheel + flat right-front wheel -->
            <circle cx="1272" cy="466" r="36" fill="#141619" stroke="#CBD5E1" stroke-width="5"/>
            <circle cx="1272" cy="466" r="18" fill="#94A3B8"/>
            <ellipse cx="1548" cy="472" rx="40" ry="29" fill="#141619" stroke="#ED1A3B" stroke-width="4"/>
            <circle cx="1548" cy="470" r="17" fill="#94A3B8"/>
          </g>

          <!-- Pulsing amber hazard lights on front & rear of VW Golf -->
          <g id="s2-hazards">
            <circle cx="1192" cy="422" r="18" fill="rgba(245,158,11,0.45)"/>
            <circle cx="1192" cy="422" r="9" fill="#F59E0B"/>
            <circle cx="1628" cy="432" r="18" fill="rgba(245,158,11,0.45)"/>
            <circle cx="1628" cy="432" r="9" fill="#F59E0B"/>
          </g>

          <!-- Real Standing MBO Technician in Fluorescent EN ISO 20471 Vest walking safely in grass berm (y=512..620) -->
          <g id="s2-berm-person">
            <ellipse cx="1360" cy="618" rx="26" ry="7" fill="rgba(0,0,0,0.35)"/>
            <rect x="1347" y="576" width="11" height="40" rx="4" fill="#1E293B"/>
            <rect x="1362" y="576" width="11" height="40" rx="4" fill="#1E293B"/>
            <path d="M1340 534 Q1360 524 1380 534 L1383 580 L1337 580 Z" fill="#EAFF3C" stroke="#84CC16" stroke-width="2"/>
            <rect x="1339" y="556" width="42" height="6" fill="#CBD5E1"/>
            <rect x="1339" y="568" width="42" height="6" fill="#CBD5E1"/>
            <circle cx="1360" cy="516" r="14" fill="#E0B48A"/>
            <path d="M1346 512 Q1360 498 1374 512" fill="#3B2A1D"/>
          </g>

          <!-- Reflective Warning Triangle at 30-50 m (x=435..505, y=402..474) -->
          <g id="s2-triangle">
            <polygon points="470,404 506,468 434,468" fill="#FFF7ED" stroke="#ED1A3B" stroke-width="8" stroke-linejoin="round"/>
            <polygon points="470,424 490,458 450,458" fill="#ED7C1A"/>
            <line x1="444" y1="470" x2="432" y2="480" stroke="#94A3B8" stroke-width="4"/>
            <line x1="496" y1="470" x2="508" y2="480" stroke="#94A3B8" stroke-width="4"/>
          </g>

          <!-- Yellow Distance Measuring Tape (matching ex3-band-proppen.js! y=644..660) -->
          <rect x="360" y="646" width="820" height="14" rx="4" fill="#FACC15" stroke="#A16207" stroke-width="1.5"/>

          <!-- Foreground Spatial HUD Pills (disjoint from all actor corridors!) -->
          <g class="svg-hud-layer">
            <text x="116" y="153" text-anchor="middle" font-family="Inter,sans-serif" font-size="25" font-weight="900" fill="#111827">80</text>
            ${svgPill(570, 158, '1 · ALARMLICHTEN AAN', { fs: 15, bg: '#26211D', stroke: '#ED7C1A', fg: '#FDBA74' })}
            ${svgPill(910, 158, '2 · VEST AAN IN DE AUTO', { fs: 15, bg: '#1F2612', stroke: '#EAFF3C', fg: '#FEF08A' })}
            ${svgPill(1455, 116, '3 · RECHTS UITSTAPPEN (BERMZIJDE)', { fs: 16.5, bg: '#12291E', stroke: '#10B981', fg: '#A7F3D0' })}
            ${svgPill(690, 748, '✓ 30–50 METER = ~2 SEC TIJD BIJ 22 M/S', { fs: 17.5, bg: '#0E291F', stroke: '#10B981', fg: '#ECFDF5' })}
            ${svgPill(1260, 748, '✕ < 15 M = TE LAAT (< 0,7 SEC!)', { fs: 17.5, bg: '#3B1219', stroke: '#ED1A3B', fg: '#FFE4E6' })}
          </g>
        </g>

        <!-- ==================== BEAT 0B: COMPLETE ANATOMICAL TIRE SEATED ON ALLOY RIM ==================== -->
        <g id="s2-beat-zones" style="display:none">
          <rect width="1824" height="810" fill="url(#s2Grid)"/>
          <!-- Rolling asphalt floor -->
          <rect x="340" y="688" width="1144" height="24" rx="10" fill="#334155"/>

          <!-- Sculpted Metallic Alloy Rim Cross-Section with Bead Seats (Hielen) at y=536..654 -->
          <path d="M620 536 L652 536 L666 592 L1158 592 L1172 536 L1204 536 L1184 644 L640 644 Z" fill="url(#s2Steel)" stroke="#64748B" stroke-width="3"/>
          <rect x="740" y="608" width="344" height="36" rx="8" fill="#475569"/>

          <!-- Complete Continuous U-Shaped Tubeless Tire Body seated in both rim flanges! -->
          <!-- Inner pressurized air cavity -->
          <path d="M656 544 C612 430 618 310 680 264 H1144 C1206 310 1212 430 1168 544 Z" fill="url(#s2Air)"/>

          <!-- Rigid Steel-Belted Loopvlak Crown (x=664..1160, y=184..274) -->
          <path d="M664 220 Q672 184 714 184 H778 V212 H804 V184 H898 V212 H926 V184 H1020 V212 H1046 V184 H1110 Q1152 184 1160 220 V274 H664 Z" fill="url(#s2Rubber)" stroke="#10B981" stroke-width="4"/>
          <rect x="688" y="250" width="448" height="22" rx="5" fill="url(#s2Cords)"/>

          <!-- Continuous Left & Right Sidewalls seated into Rim Beads (cyclically flex outward!) -->
          <g id="s2-flex-left">
            <path d="M668 222 C568 300 562 462 636 566 L678 552 C618 456 624 318 696 266 Z" fill="url(#s2Rubber)" stroke="#ED1A3B" stroke-width="3.8"/>
            <!-- Wiggling loose sidewall plug + shear arrow! -->
            <rect x="572" y="382" width="46" height="12" rx="5" fill="url(#s2Butyl)" stroke="#FCA5A5" stroke-width="1.5" transform="rotate(-14 595 388)"/>
            <path d="M556 388 L516 388 M532 374 L514 388 L532 402" fill="none" stroke="#FB7185" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <g id="s2-flex-right">
            <path d="M1156 222 C1256 300 1262 462 1188 566 L1146 552 C1206 456 1200 318 1128 266 Z" fill="url(#s2Rubber)" stroke="#ED1A3B" stroke-width="3.8"/>
            <path d="M1268 388 L1308 388 M1292 374 L1310 388 L1292 402" fill="none" stroke="#FB7185" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>

          <!-- Puncture screw in crown + foaming soap bubbles (x=870..954, y=126..244) -->
          <rect x="905" y="176" width="14" height="68" rx="2" fill="#CBD5E1" stroke="#475569"/>
          <g id="s2-soap-bubbles">
            <circle cx="892" cy="166" r="13" fill="rgba(56,189,248,0.48)" stroke="#E0F2FE" stroke-width="2"/>
            <circle cx="912" cy="150" r="17" fill="rgba(56,189,248,0.42)" stroke="#FFFFFF" stroke-width="2"/>
            <circle cx="934" cy="168" r="12" fill="rgba(56,189,248,0.50)" stroke="#E0F2FE" stroke-width="2"/>
          </g>

          <g class="svg-hud-layer">
            ${svgPill(912, 68, '✓ ALLEEN LOOPVLAK PROPPEN (GAT ≤ 6 MM)', { fs: 20, bg: '#0E291F', stroke: '#10B981', fg: '#ECFDF5' })}
            ${svgPill(250, 388, '✕ ZIJWANG & SCHOUDER VEREN LOS', { fs: 18, bg: '#3B1219', stroke: '#ED1A3B', fg: '#FFE4E6' })}
            ${svgPill(1574, 388, '✕ BUITEN LOOPVLAK = KLAPBAND-RISICO', { fs: 18, bg: '#3B1219', stroke: '#ED1A3B', fg: '#FFE4E6' })}
            ${svgPill(912, 748, 'Velg + band onder belasting: zijwangen buigen bij elke omwenteling sterk in en uit', { fs: 17, bg: '#1B1A19', stroke: 'rgba(255,255,255,0.22)', fg: '#E2E8F0' })}
          </g>
        </g>
      </svg>
    </div>
  </section>`;
}

function buildScene3Html() {
  return `
  <section class="scene-pane" id="sc-3">
    <div class="stage-full">
      <svg viewBox="0 0 1824 810" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
        ${buildSharedSvgDefs('s3')}
        <rect width="1824" height="810" fill="url(#s3Glow)"/>
        <rect width="1824" height="810" fill="url(#s3Grid)"/>

        <!-- Camera-zoomable Giant 4-Layer Cross-Section (x=88..1168, y=282..695, channel CX=660) -->
        <g id="s3-cam">
          <rect x="88" y="580" width="1080" height="140" rx="18" fill="url(#s3Air)" stroke="rgba(56,189,248,0.28)" stroke-width="1.6"/>
          <path d="M88 300 Q88 282 106 282 H290 V310 H330 V282 H634 V404 H88 Z" fill="url(#s3Rubber)" stroke="#475569" stroke-width="1.6"/>
          <path d="M686 282 H980 V310 H1020 V282 H1150 Q1168 282 1168 300 V404 H686 Z" fill="url(#s3Rubber)" stroke="#475569" stroke-width="1.6"/>
          <rect x="88" y="404" width="546" height="58" fill="url(#s3Cords)" stroke="#64748B"/>
          <rect x="686" y="404" width="482" height="58" fill="url(#s3Cords)" stroke="#64748B"/>
          <rect x="88" y="462" width="546" height="70" fill="url(#s3Ply)" stroke="#92400E"/>
          <rect x="686" y="462" width="482" height="70" fill="url(#s3Ply)" stroke="#92400E"/>
          <rect x="88" y="532" width="546" height="48" fill="url(#s3Liner)" stroke="#64748B"/>
          <rect x="686" y="532" width="482" height="48" fill="url(#s3Liner)" stroke="#64748B"/>

          <rect id="s3-channel-wall" x="634" y="282" width="52" height="298" fill="#101216"/>
          <line x1="590" y1="506" x2="1140" y2="506" stroke="#10B981" stroke-width="2.6" stroke-dasharray="9 6"/>

          <!-- Dedicated Tool Motion Corridor x=560..760, y=76..660 (ZERO text here!) -->
          <g id="s3-air-escape">
            <path d="M648 595 L648 210" stroke="#38BDF8" stroke-width="4" stroke-dasharray="11 8" stroke-linecap="round"/>
            <path d="M672 595 L672 220" stroke="#7DD3FC" stroke-width="4" stroke-dasharray="11 8" stroke-linecap="round"/>
          </g>
          <g id="s3-bubbles">
            <circle cx="632" cy="264" r="14" fill="rgba(56,189,248,0.48)" stroke="#E0F2FE" stroke-width="2"/>
            <circle cx="660" cy="250" r="19" fill="rgba(56,189,248,0.42)" stroke="#FFFFFF" stroke-width="2"/>
            <circle cx="688" cy="265" r="13" fill="rgba(56,189,248,0.50)" stroke="#E0F2FE" stroke-width="2"/>
          </g>
          <g id="s3-screw">
            <rect x="640" y="264" width="40" height="13" rx="3" fill="url(#s3Steel)" stroke="#334155" stroke-width="1.5"/>
            <polygon points="651,277 669,277 664,475 656,475" fill="url(#s3Steel)" stroke="#475569" stroke-width="1.2"/>
          </g>
          <g id="s3-pliers">
            <path d="M608 128 L646 230 L655 262" fill="none" stroke="#ED1A3B" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M712 128 L674 230 L665 262" fill="none" stroke="#ED1A3B" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M646 230 L654 264 M674 230 L666 264" stroke="#E2E8F0" stroke-width="9.5" stroke-linecap="round"/>
            <circle cx="660" cy="226" r="10" fill="#334155" stroke="#CBD5E1" stroke-width="2"/>
          </g>
          <g id="s3-reamer" style="display:none">
            <rect x="576" y="102" width="168" height="34" rx="15" fill="#ED7C1A" stroke="#FDBA74" stroke-width="2"/>
            <rect x="648" y="136" width="24" height="404" rx="4" fill="url(#s3Steel)" stroke="#475569" stroke-width="1.5"/>
            <path d="M648 188 L672 206 M648 232 L672 250 M648 276 L672 294 M648 320 L672 338 M648 364 L672 382 M648 408 L672 426 M648 452 L672 470 M648 496 L672 514" stroke="#1E293B" stroke-width="4"/>
          </g>
          <g id="s3-veter-pushed" style="display:none">
            <rect x="640" y="232" width="17" height="308" rx="6" fill="url(#s3Butyl)" stroke="#451A03"/>
            <rect x="663" y="232" width="17" height="308" rx="6" fill="url(#s3Butyl)" stroke="#451A03"/>
            <ellipse id="s3-borglus" cx="660" cy="600" rx="20" ry="14" fill="url(#s3Butyl)" stroke="#FDBA74" stroke-width="2.5"/>
          </g>
          <g id="s3-needle" style="display:none">
            <rect x="576" y="96" width="168" height="34" rx="15" fill="#ED1A3B" stroke="#FCA5A5" stroke-width="2"/>
            <rect x="651" y="130" width="18" height="378" rx="4" fill="url(#s3Steel)" stroke="#475569"/>
            <rect x="656" y="468" width="8" height="36" rx="3" fill="#0F172A"/>
          </g>
        </g>

        <!-- Right Visual Cause-and-Effect Simulation Window (x=1228..1756, y=88..734) -->
        <rect x="1228" y="88" width="528" height="646" rx="24" fill="#1A1918" stroke="rgba(255,255,255,0.16)" stroke-width="2"/>

        <!-- Mode A1/A2: Bramen weg & Restdruk -->
        <g id="s3-sim-a12">
          <rect x="1264" y="176" width="214" height="236" rx="18" fill="#241417" stroke="#ED1A3B" stroke-width="2.2"/>
          <circle cx="1371" cy="276" r="54" fill="#141312" stroke="#ED1A3B" stroke-width="3"/>
          <path d="M1338 276 L1358 250 L1374 302 L1394 256 L1406 282" fill="none" stroke="#F87171" stroke-width="4"/>

          <rect x="1506" y="176" width="214" height="236" rx="18" fill="#11241C" stroke="#10B981" stroke-width="2.5"/>
          <circle cx="1613" cy="276" r="54" fill="#141312" stroke="#10B981" stroke-width="3.5"/>
          <circle cx="1613" cy="276" r="32" fill="none" stroke="#6EE7B7" stroke-width="3" stroke-dasharray="6 5"/>

          <rect x="1264" y="444" width="456" height="248" rx="18" fill="#141312" stroke="rgba(237,124,26,0.45)" stroke-width="1.8"/>
          <rect x="1312" y="576" width="360" height="22" rx="11" fill="#27272A"/>
          <rect id="s3-live-bar" x="1312" y="576" width="250" height="22" rx="11" fill="#ED7C1A"/>
        </g>

        <!-- Mode A3: Animated 1/3 vs 2/3 vs Te diep -->
        <g id="s3-sim-a3" style="display:none">
          <rect x="1266" y="196" width="136" height="440" rx="18" fill="#241417" stroke="#ED1A3B" stroke-width="2.2"/>
          <rect x="1296" y="290" width="76" height="190" rx="10" fill="#16181D" stroke="#475569" stroke-width="2"/>
          <g id="s3-bad-13"><rect x="1322" y="260" width="24" height="68" rx="8" fill="url(#s3Butyl)"/></g>

          <rect x="1424" y="196" width="136" height="440" rx="18" fill="#11261D" stroke="#10B981" stroke-width="2.8"/>
          <rect x="1454" y="290" width="76" height="190" rx="10" fill="#16181D" stroke="#10B981" stroke-width="2"/>
          <rect x="1480" y="274" width="24" height="148" rx="8" fill="url(#s3Butyl)"/>

          <rect x="1582" y="196" width="136" height="440" rx="18" fill="#241417" stroke="#ED1A3B" stroke-width="2.2"/>
          <rect x="1612" y="290" width="76" height="190" rx="10" fill="#16181D" stroke="#475569" stroke-width="2"/>
          <g id="s3-bad-33"><rect x="1638" y="425" width="24" height="86" rx="8" fill="url(#s3Butyl)"/></g>
        </g>

        <!-- Mode A4: Animated Twisting Needle FOUT vs Straight Pull GOED! -->
        <g id="s3-sim-a4" style="display:none">
          <!-- Left: FOUT (Draaien trekt veter mee eruit!) -->
          <rect x="1264" y="186" width="214" height="504" rx="18" fill="#261418" stroke="#ED1A3B" stroke-width="2.4"/>
          <rect x="1326" y="400" width="90" height="160" rx="10" fill="#25272C" stroke="#475569" stroke-width="2"/>
          <g id="s3-bad-twist">
            <rect x="1332" y="292" width="78" height="20" rx="9" fill="#ED1A3B"/>
            <rect x="1365" y="312" width="12" height="145" rx="3" fill="url(#s3Steel)"/>
            <path d="M1354 396 Q1371 414 1388 394 Q1371 434 1354 451" fill="none" stroke="#B07035" stroke-width="11" stroke-linecap="round"/>
          </g>

          <!-- Right: GOED (Recht trekken = dikke borg-lus!) -->
          <rect x="1506" y="186" width="214" height="504" rx="18" fill="#11261D" stroke="#10B981" stroke-width="2.6"/>
          <rect x="1568" y="370" width="90" height="160" rx="10" fill="#25272C" stroke="#10B981" stroke-width="2"/>
          <rect x="1598" y="354" width="13" height="178" rx="5" fill="url(#s3Butyl)"/>
          <rect x="1615" y="354" width="13" height="178" rx="5" fill="url(#s3Butyl)"/>
          <ellipse id="s3-good-lus" cx="1613" cy="548" rx="46" ry="22" fill="url(#s3Butyl)" stroke="#6EE7B7" stroke-width="2.5"/>
        </g>

        <!-- Minimal Spatial HUD Labels (100% outside tool corridor x=560..760!) -->
        <g class="svg-hud-layer">
          ${svgPill(280, 56, 'DEEL A · DOORSNEDE BAND', { fs: 17, bg: '#26211D', stroke: '#ED7C1A', fg: '#FDBA74' })}
          ${svgPill(245, 344, '1 · Loopvlak', { fs: 16, bg: '#1A1F28', stroke: '#64748B', fg: '#F8FAFC' })}
          ${svgPill(245, 433, '2 · Staalgordel', { fs: 16, bg: '#1A1F28', stroke: '#94A3B8', fg: '#F8FAFC' })}
          ${svgPill(245, 497, '3 · Karkas', { fs: 16, bg: '#292118', stroke: '#D97706', fg: '#FDE68A' })}
          ${svgPill(245, 556, '4 · Inner liner', { fs: 16, bg: '#1E242B', stroke: '#94A3B8', fg: '#E2E8F0' })}
          ${svgPill(275, 650, 'Luchtkamer binnenin', { fs: 16, bg: '#102636', stroke: '#38BDF8', fg: '#BAE6FD' })}
          ${svgPill(965, 506, '✓ 2/3 DIEPTE', { fs: 16, bg: '#0D291E', stroke: '#10B981', fg: '#ECFDF5' })}

          ${svgPill(1492, 132, 'WAAROM? · FOUT VS. GOED', { fs: 16, bg: '#26211D', stroke: '#ED7C1A', fg: '#FDBA74' })}

          <g id="s3-sim-a12-txt">
            <text x="1371" y="382" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="800" fill="#FCA5A5">✕ Bramen snijden</text>
            <text x="1613" y="382" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="800" fill="#6EE7B7">✓ 3× Ruimen = hecht</text>
            <text x="1492" y="502" text-anchor="middle" font-family="Inter,sans-serif" font-size="19" font-weight="900" fill="#FDBA74">WERK VLOT DOOR!</text>
            <text x="1492" y="540" text-anchor="middle" font-family="Inter,sans-serif" font-size="15.5" font-weight="600" fill="#CBD5E1">Restdruk houdt de band stevig bij insteken</text>
            <text x="1492" y="652" text-anchor="middle" font-family="Inter,sans-serif" font-size="30" font-weight="900" fill="#FFFFFF">1,4 bar restdruk</text>
          </g>

          <g id="s3-sim-a3-txt" style="display:none">
            <text x="1334" y="580" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="900" fill="#FCA5A5">✕ 1/3</text>
            <text x="1334" y="608" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="700" fill="#FECDD3">Schiet los</text>
            <text x="1492" y="580" text-anchor="middle" font-family="Inter,sans-serif" font-size="17" font-weight="900" fill="#6EE7B7">✓ 2/3</text>
            <text x="1492" y="608" text-anchor="middle" font-family="Inter,sans-serif" font-size="14.5" font-weight="800" fill="#ECFDF5">Precies goed</text>
            <text x="1650" y="580" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="900" fill="#FCA5A5">✕ Te diep</text>
            <text x="1650" y="608" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="700" fill="#FECDD3">Valt erin</text>
          </g>

          <g id="s3-sim-a4-txt" style="display:none">
            <text x="1371" y="226" text-anchor="middle" font-family="Inter,sans-serif" font-size="16.5" font-weight="900" fill="#FCA5A5">✕ DRAAIEN</text>
            <text x="1371" y="636" text-anchor="middle" font-family="Inter,sans-serif" font-size="15" font-weight="800" fill="#FECDD3">Trekt veter mee</text>
            <text x="1371" y="660" text-anchor="middle" font-family="Inter,sans-serif" font-size="15" font-weight="800" fill="#FECDD3">naar buiten!</text>
            <text x="1613" y="226" text-anchor="middle" font-family="Inter,sans-serif" font-size="16.5" font-weight="900" fill="#6EE7B7">✓ RECHT OMHOOG</text>
            <text x="1613" y="636" text-anchor="middle" font-family="Inter,sans-serif" font-size="15.5" font-weight="800" fill="#ECFDF5">Stevige borg-lus</text>
            <text x="1613" y="660" text-anchor="middle" font-family="Inter,sans-serif" font-size="15" font-weight="700" fill="#A7F3D0">achter inner liner</text>
          </g>
        </g>
      </svg>
    </div>
  </section>`;
}

function buildScene4Html() {
  return `
  <section class="scene-pane" id="sc-4">
    <div class="stage-full">
      <svg viewBox="0 0 1824 810" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
        ${buildSharedSvgDefs('s4')}
        <rect width="1824" height="810" fill="url(#s4Glow)"/>
        <rect width="1824" height="810" fill="url(#s4Grid)"/>

        <!-- Giant Cross-Section x=88..1168, channel CX=640 -->
        <rect x="88" y="576" width="1080" height="148" rx="18" fill="url(#s4Air)" stroke="rgba(56,189,248,0.28)" stroke-width="1.6"/>
        <rect x="88" y="286" width="526" height="118" rx="10" fill="url(#s4Rubber)" stroke="#475569"/>
        <rect x="666" y="286" width="502" height="118" rx="10" fill="url(#s4Rubber)" stroke="#475569"/>
        <rect x="88" y="404" width="526" height="58" fill="url(#s4Cords)" stroke="#64748B"/>
        <rect x="666" y="404" width="502" height="58" fill="url(#s4Cords)" stroke="#64748B"/>

        <!-- Animated X-Ray Rust & Inner-Liner Crack Overlay -->
        <g id="s4-rust-overlay" opacity="0">
          <rect x="470" y="404" width="144" height="58" fill="url(#s4RustCords)" stroke="#EA580C" stroke-width="2.5"/>
          <rect x="666" y="404" width="148" height="58" fill="url(#s4RustCords)" stroke="#EA580C" stroke-width="2.5"/>
          <circle cx="612" cy="342" r="6" fill="#38BDF8"/>
          <circle cx="610" cy="386" r="6.5" fill="#38BDF8"/>
          <circle cx="670" cy="364" r="6" fill="#38BDF8"/>
          <path d="M670 558 L724 536 L758 566 L812 544" fill="none" stroke="#ED1A3B" stroke-width="5" stroke-linecap="round"/>
        </g>

        <rect x="88" y="462" width="526" height="68" fill="url(#s4Ply)" stroke="#92400E"/>
        <rect x="666" y="462" width="502" height="68" fill="url(#s4Ply)" stroke="#92400E"/>
        <rect x="88" y="530" width="526" height="46" fill="url(#s4Liner)" stroke="#64748B"/>
        <rect x="666" y="530" width="502" height="46" fill="url(#s4Liner)" stroke="#64748B"/>

        <!-- Trimmed 3-4 mm collar (y=268..586) + locked borg-lus -->
        <rect x="620" y="268" width="18" height="318" rx="6" fill="url(#s4Butyl)" stroke="#451A03"/>
        <rect x="642" y="268" width="18" height="318" rx="6" fill="url(#s4Butyl)" stroke="#451A03"/>
        <ellipse cx="640" cy="598" rx="54" ry="24" fill="url(#s4Butyl)" stroke="#FDBA74" stroke-width="2.5"/>

        <line x1="520" y1="268" x2="980" y2="268" stroke="#10B981" stroke-width="2.5" stroke-dasharray="8 6"/>

        <g id="s4-excess-tails">
          <rect x="618" y="182" width="18" height="86" rx="6" fill="url(#s4Butyl)"/>
          <rect x="644" y="182" width="18" height="86" rx="6" fill="url(#s4Butyl)"/>
        </g>
        <g id="s4-knife">
          <polygon points="490,248 604,248 622,268 490,268" fill="#E2E8F0" stroke="#64748B" stroke-width="1.5"/>
          <rect x="374" y="240" width="122" height="30" rx="8" fill="#FACC15" stroke="#A16207" stroke-width="2"/>
        </g>
        <g id="s4-leakfree" style="display:none">
          <ellipse cx="640" cy="260" rx="60" ry="13" fill="rgba(56,189,248,0.30)" stroke="#7DD3FC" stroke-width="2"/>
        </g>

        <!-- Right Visual Panel: Large Manometer + Crisp 2-Icon X-Ray Warning -->
        <rect x="1228" y="88" width="528" height="334" rx="24" fill="#1A1918" stroke="rgba(255,255,255,0.16)" stroke-width="2"/>
        <circle cx="1492" cy="242" r="90" fill="#0F172A" stroke="#64748B" stroke-width="5"/>
        <path d="M1426 292 A82 82 0 1 1 1558 292" fill="none" stroke="#334155" stroke-width="11" stroke-linecap="round"/>
        <path d="M1514 166 A82 82 0 0 1 1568 260" fill="none" stroke="#10B981" stroke-width="11" stroke-linecap="round"/>
        <g id="s4-gauge-needle">
          <line x1="1492" y1="242" x2="1434" y2="268" stroke="#ED1A3B" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="1492" cy="242" r="10" fill="#E2E8F0"/>
        </g>

        <rect x="1228" y="444" width="528" height="290" rx="24" fill="#231714" stroke="#F59E0B" stroke-width="2.5"/>

        <g class="svg-hud-layer">
          ${svgPill(290, 56, 'DEEL A · AFWERKEN & WAAROM TIJDELIJK', { fs: 17, bg: '#26211D', stroke: '#F59E0B', fg: '#FDE68A' })}
          ${svgPill(910, 166, '✓ 3–4 MM KRAAG LATEN STAAN', { fs: 17, bg: '#0D291E', stroke: '#10B981', fg: '#ECFDF5' })}
          ${svgPill(280, 660, '✓ Zeepsop: 0 belletjes', { fs: 16.5, bg: '#102636', stroke: '#38BDF8', fg: '#E0F2FE' })}
          ${svgPill(890, 660, '⚠️ VOCHT = ROEST · KARKASSCHEUR ONZICHTBAAR', { fs: 16, bg: '#2B1B0E', stroke: '#F59E0B', fg: '#FEF3C7' })}

          <text x="1492" y="130" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="800" fill="#94A3B8">OPPOMPEN OP DEURSTICKER-WAARDE</text>
          <text id="s4-bar-readout" x="1492" y="384" text-anchor="middle" font-family="Inter,sans-serif" font-size="36" font-weight="900" fill="#6EE7B7">2,3 bar · LEKVRIJ</text>

          <text x="1492" y="498" text-anchor="middle" font-family="Inter,sans-serif" font-size="22" font-weight="900" fill="#FCD34D">⚠️ GEEN EINDREPARATIE!</text>
          <text x="1492" y="550" text-anchor="middle" font-family="Inter,sans-serif" font-size="18" font-weight="700" fill="#F8FAFC">• Vocht laat de staalgordel roesten</text>
          <text x="1492" y="590" text-anchor="middle" font-family="Inter,sans-serif" font-size="18" font-weight="700" fill="#FCA5A5">• Binnenschade is niet gecontroleerd</text>
          ${svgPill(1492, 672, '→ DIRECT DOOR NAAR DE WERKPLAATS (DEEL B)', { fs: 16, bg: '#2E1E0F', stroke: '#F59E0B', fg: '#FEF3C7' })}
        </g>
      </svg>
    </div>
  </section>`;
}

module.exports = {
  buildScene1Html,
  buildScene2Html,
  buildScene3Html,
  buildScene4Html,
};
