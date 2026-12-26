'use strict';

/**
 * BTVMW Oefenwerkplaats — Band Proppen v2.0 Scenes 1..4 Mechanical Stage Builders
 * Zero tool-vs-text collisions: all animated tool actors move strictly inside dedicated
 * clear motion corridors while HUD labels & Fout-vs-Goed physics insets occupy disjoint zones.
 */

const {
  westpoortLogoSvg,
  svgPill,
  buildSharedSvgDefs,
  buildRailTemplate,
} = require('./scene_shell');

function buildScene1Html(heroDataUri) {
  return `
  <section class="scene-pane" id="sc-1" style="display:flex">
    <style>
      .sc1-grid {
        width: 1824px; height: 798px; display: flex; justify-content: space-between; gap: 24px;
      }
      .sc1-hero-card {
        width: 1050px; height: 798px; border-radius: 24px; overflow: hidden;
        position: relative; border: 1.5px solid rgba(255,255,255,0.14);
        background: #141312; box-shadow: 0 20px 48px rgba(0,0,0,0.55);
      }
      #sc1-hero-img {
        position: absolute; left: 0; top: 0; width: 100%; height: 100%;
        object-fit: cover; opacity: 0.42; transform-origin: center center;
      }
      .sc1-vignette {
        position: absolute; inset: 0;
        background: linear-gradient(135deg, rgba(15,14,14,0.94) 0%, rgba(20,18,17,0.78) 55%, rgba(15,14,14,0.92) 100%);
      }
      .sc1-overlay {
        position: relative; z-index: 2; width: 100%; height: 100%;
        padding: 38px 44px; display: flex; flex-direction: column; justify-content: space-between;
      }
      .sc1-top-tags { display: flex; align-items: center; gap: 14px; }
      .sc1-tag-red {
        padding: 7px 16px; border-radius: 999px; background: #ED1A3B; color: #FFFFFF;
        font-size: 13.5px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase;
      }
      .sc1-tag-kd {
        padding: 7px 16px; border-radius: 999px; background: rgba(255,255,255,0.09);
        border: 1px solid rgba(255,255,255,0.18); color: #E2E8F0;
        font-size: 13.5px; font-weight: 700;
      }
      .sc1-hero-mid { display: flex; flex-direction: column; gap: 16px; }
      .sc1-h1 {
        font-family: 'Anton', 'Inter', sans-serif; font-size: 62px; line-height: 1.05;
        letter-spacing: 0.01em; color: #FFFFFF; text-transform: uppercase;
      }
      .sc1-h1 span { color: #ED7C1A; }
      .sc1-lead {
        font-size: 21px; line-height: 1.45; color: #CBD5E1; font-weight: 600; max-width: 900px;
      }
      .sc1-roadmap {
        display: grid; grid-template-columns: 1fr 1fr; gap: 18px;
      }
      .sc1-part-card {
        border-radius: 18px; padding: 20px 22px;
        background: rgba(24,23,22,0.88); border: 1.5px solid rgba(255,255,255,0.14);
        display: flex; flex-direction: column; gap: 8px;
      }
      .sc1-part-card.part-a { border-left: 6px solid #ED7C1A; }
      .sc1-part-card.part-b { border-left: 6px solid #10B981; }
      .sc1-pk { font-size: 13px; font-weight: 900; letter-spacing: 0.07em; text-transform: uppercase; }
      .sc1-pt { font-size: 21px; font-weight: 800; color: #FFFFFF; }
      .sc1-pd { font-size: 15.5px; line-height: 1.38; color: #CBD5E1; font-weight: 500; }

      .sc1-case-box {
        width: 750px; height: 798px; border-radius: 24px; overflow: hidden;
        background: linear-gradient(180deg, #1D1B1A 0%, #131211 100%);
        border: 1.5px solid rgba(237,124,26,0.38);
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
            <span class="sc1-tag-red">OEFENING 3 · VOORBEREIDING</span>
            <span class="sc1-tag-kd">KD B1-K1 · Onderhoud</span>
          </div>
          <div class="sc1-hero-mid">
            <h1 class="sc1-h1">BAND PROPPEN &amp;<br/><span>COMBI-REPARATIE</span></h1>
            <p class="sc1-lead">Leer eerst precies <strong>hoe</strong> elke stap werkt én <strong>waarom</strong> — zodat je straks in de Oefenwerkplaats direct foutloos scoort.</p>
          </div>
          <div class="sc1-roadmap">
            <div class="sc1-part-card part-a" id="sc1-card-a">
              <div class="sc1-pk" style="color:#FDBA74">DEEL A · ONDERWEG (80 KM/H N-WEG)</div>
              <div class="sc1-pt">Tijdelijke noodprop (veter)</div>
              <div class="sc1-pd">Veiligheid eerst, daarna van buitenaf dichten om veilig naar de werkplaats te rijden.</div>
            </div>
            <div class="sc1-part-card part-b" id="sc1-card-b">
              <div class="sc1-pk" style="color:#6EE7B7">DEEL B · IN DE WERKPLAATS</div>
              <div class="sc1-pt">Blijvende combi-prop binnenuit</div>
              <div class="sc1-pd">Drukloos demonteren, inner liner keuren, mat vulkaniseren en op 0 g balanceren.</div>
            </div>
          </div>
        </div>
      </div>

      <div class="sc1-case-box">
        <svg viewBox="0 0 750 798" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
          ${buildSharedSvgDefs('s1')}
          <rect width="750" height="798" fill="url(#s1Glow)"/>
          <rect width="750" height="798" fill="url(#s1Grid)"/>

          <!-- Wheel & leaking tire illustration centered at (375, 340) -->
          <circle cx="375" cy="350" r="196" fill="#18191C" stroke="#334155" stroke-width="4"/>
          <circle cx="375" cy="350" r="184" fill="none" stroke="#2D3139" stroke-width="14" stroke-dasharray="22 12"/>
          <circle cx="375" cy="350" r="126" fill="#CBD5E1" stroke="#64748B" stroke-width="4"/>
          <circle cx="375" cy="350" r="106" fill="#1E293B"/>
          <!-- 5 alloy spokes -->
          <g fill="url(#s1Steel)" stroke="#64748B" stroke-width="1.2">
            <polygon points="362,350 388,350 398,246 352,246"/>
            <polygon points="362,350 388,350 398,246 352,246" transform="rotate(72 375 350)"/>
            <polygon points="362,350 388,350 398,246 352,246" transform="rotate(144 375 350)"/>
            <polygon points="362,350 388,350 398,246 352,246" transform="rotate(216 375 350)"/>
            <polygon points="362,350 388,350 398,246 352,246" transform="rotate(288 375 350)"/>
          </g>
          <circle cx="375" cy="350" r="30" fill="#475569" stroke="#E2E8F0" stroke-width="2"/>

          <!-- Animated air hiss & screw at top tread (cx=375, y=104..168), clear of HUD y=48 -->
          <g id="sc1-hiss-lines">
            <path d="M358 140 C346 122 338 112 330 98" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 6"/>
            <path d="M375 134 C375 116 375 106 375 92" fill="none" stroke="#7DD3FC" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="7 5"/>
            <path d="M392 140 C404 122 412 112 420 98" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 6"/>
          </g>
          <g id="sc1-screw-grp">
            <rect x="363" y="138" width="24" height="8" rx="2.5" fill="url(#s1Steel)" stroke="#334155" stroke-width="1.2"/>
            <polygon points="370,146 380,146 377,172 373,172" fill="#CBD5E1" stroke="#475569" stroke-width="1"/>
          </g>

          <!-- Telemetry panel below wheel (y = 582..756) -->
          <rect x="52" y="584" width="646" height="168" rx="20" fill="#181716" stroke="rgba(237,26,59,0.55)" stroke-width="2"/>
          <rect x="76" y="654" width="350" height="20" rx="10" fill="#27272A"/>
          <rect id="sc1-bar-fill" x="76" y="654" width="210" height="20" rx="10" fill="#ED1A3B"/>

          <!-- Foreground HUD Texts -->
          <g class="svg-hud-layer">
            ${svgPill(375, 48, 'PRAKTIJKCASUS · VW GOLF 205/55 R16 RECHTSVOOR', { fs: 15, bg: '#262321', stroke: '#ED7C1A', fg: '#FDBA74' })}
            <text x="80" y="628" font-family="Inter,sans-serif" font-size="15" font-weight="800" fill="#94A3B8">ACTUELE BANDENSPANNING (NORMAAL 2,3 BAR)</text>
            <text id="sc1-bar-readout" x="80" y="724" font-family="Inter,sans-serif" font-size="36" font-weight="900" fill="#FCA5A5">1,4 bar · LEK IN LOOPVLAK</text>
            ${svgPill(566, 668, 'SCHROEF ≤ 6 MM', { fs: 15, bg: 'rgba(237,26,59,0.22)', stroke: '#ED1A3B', fg: '#FECDD3' })}
          </g>
        </svg>
      </div>
    </div>
  </section>`;
}

function buildScene2Html() {
  return `
  <section class="scene-pane" id="sc-2">
    <div class="stage-left">
      <svg viewBox="0 0 1300 798" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
        ${buildSharedSvgDefs('s2')}
        <rect width="1300" height="798" fill="url(#s2Glow)"/>
        <rect width="1300" height="798" fill="url(#s2Grid)"/>

        <!-- ==================== BEAT 0A: 80 KM/H N-WEG SAFETY ==================== -->
        <g id="s2-beat-road">
          <!-- Asphalt highway (y=128..458) & safe grass verge (y=458..668) -->
          <rect x="40" y="128" width="1220" height="330" rx="16" fill="#262930" stroke="#3F4451" stroke-width="2"/>
          <line x1="56" y1="290" x2="1244" y2="290" stroke="#E2E8F0" stroke-width="4" stroke-dasharray="30 22" opacity="0.65"/>
          <line x1="56" y1="444" x2="1244" y2="444" stroke="#F8FAFC" stroke-width="5"/>
          <rect x="40" y="458" width="1220" height="206" rx="14" fill="#1C3325" stroke="#284B36" stroke-width="1.5"/>

          <!-- Reaction distance zones between triangle (x=310) and car rear (x=880) -->
          <rect x="310" y="320" width="380" height="112" rx="10" fill="rgba(16,185,129,0.16)" stroke="#10B981" stroke-width="2" stroke-dasharray="8 6"/>
          <rect x="700" y="320" width="170" height="112" rx="10" fill="rgba(237,26,59,0.18)" stroke="#ED1A3B" stroke-width="2" stroke-dasharray="6 5"/>

          <!-- Passing 80 km/h traffic car in upper lane (y=176..254) — completely clear corridor! -->
          <g id="s2-traffic-car">
            <rect x="120" y="178" width="172" height="72" rx="18" fill="#475569" stroke="#94A3B8" stroke-width="2"/>
            <rect x="156" y="188" width="92" height="52" rx="10" fill="#1E293B"/>
            <polygon points="292,190 365,168 365,260 292,238" fill="rgba(253,224,71,0.16)"/>
          </g>

          <!-- Parked customer VW Golf on shoulder (x=885..1140, y=328..426) -->
          <g id="s2-parked-car">
            <rect x="895" y="330" width="230" height="94" rx="22" fill="#64748B" stroke="#CBD5E1" stroke-width="2.5"/>
            <rect x="945" y="342" width="124" height="70" rx="12" fill="#1E293B"/>
            <!-- Flat right-front wheel highlight -->
            <rect x="1068" y="420" width="38" height="11" rx="4" fill="#ED1A3B"/>
          </g>

          <!-- Pulsing hazard lights -->
          <g id="s2-hazards">
            <circle cx="895" cy="342" r="11" fill="#F59E0B"/>
            <circle cx="895" cy="412" r="11" fill="#F59E0B"/>
            <circle cx="1125" cy="342" r="11" fill="#F59E0B"/>
            <circle cx="1125" cy="412" r="11" fill="#F59E0B"/>
          </g>

          <!-- High-vis EN ISO 20471 vest put on INSIDE cabin -->
          <g id="s2-vest-inside">
            <rect x="1016" y="360" width="30" height="34" rx="6" fill="#EAFF3C" stroke="#84CC16" stroke-width="2"/>
            <line x1="1018" y1="374" x2="1044" y2="374" stroke="#64748B" stroke-width="3"/>
            <line x1="1018" y1="384" x2="1044" y2="384" stroke="#64748B" stroke-width="3"/>
          </g>

          <!-- Technician walking safely in grass verge (y=505..565) -->
          <g id="s2-berm-person">
            <circle cx="960" cy="532" r="22" fill="#EAFF3C" stroke="#14532D" stroke-width="2.5"/>
            <circle cx="960" cy="532" r="10" fill="#1E293B"/>
          </g>

          <!-- Warning triangle at 30-50 m (x=265..315, y=350..402) -->
          <g id="s2-triangle">
            <polygon points="290,348 318,398 262,398" fill="#FFF7ED" stroke="#ED1A3B" stroke-width="6" stroke-linejoin="round"/>
            <polygon points="290,363 305,390 275,390" fill="#ED7C1A"/>
          </g>

          <!-- Foreground HUD for Beat 0A (all outside actor motion paths!) -->
          <g class="svg-hud-layer">
            ${svgPill(310, 66, 'STAP 0A · EIGEN VEILIGHEID LANGS 80 KM/H N-WEG (22,2 M/S)', { fs: 16, bg: '#26211D', stroke: '#ED7C1A', fg: '#FDBA74' })}
            ${svgPill(1035, 66, 'VOLGORDE: ALARM → VEST IN AUTO → BERM → DRIEHOEK', { fs: 14, bg: '#1E293B', stroke: '#64748B', fg: '#E2E8F0' })}
            ${svgPill(500, 622, '✓ 30–50 METER AFSTAND = ~2 SEC REACTIETIJD', { fs: 15, bg: 'rgba(16,185,129,0.24)', stroke: '#10B981', fg: '#A7F3D0' })}
            ${svgPill(960, 622, '✕ < 15 M = GEEN SECONDE TIJD!', { fs: 15, bg: 'rgba(237,26,59,0.24)', stroke: '#ED1A3B', fg: '#FECDD3' })}
            ${svgPill(650, 732, '80 km/h ÷ 3,6 = 22,2 meter per seconde — loop altijd veilig achter de bermrand', { fs: 16, bg: '#1C1B1A', stroke: 'rgba(255,255,255,0.18)', fg: '#F8FAFC' })}
          </g>
        </g>

        <!-- ==================== BEAT 0B: CYCLIC FLEXING TIRE ZONES ==================== -->
        <g id="s2-beat-zones" style="display:none">
          <!-- Rolling road surface at y=632 -->
          <rect x="240" y="628" width="820" height="22" rx="8" fill="#334155"/>
          <!-- Alloy rim bottom seat -->
          <rect x="470" y="548" width="360" height="44" rx="12" fill="url(#s2Steel)" stroke="#475569" stroke-width="2"/>

          <!-- Central stable Loopvlak crown (x=455..845, y=220..308) -->
          <rect x="455" y="220" width="390" height="86" rx="18" fill="url(#s2Rubber)" stroke="#10B981" stroke-width="3.5"/>
          <!-- Tread grooves -->
          <rect x="520" y="218" width="18" height="28" rx="4" fill="#0F172A"/>
          <rect x="641" y="218" width="18" height="28" rx="4" fill="#0F172A"/>
          <rect x="762" y="218" width="18" height="28" rx="4" fill="#0F172A"/>
          <!-- Braided steel belt under crown -->
          <rect x="470" y="308" width="360" height="28" rx="6" fill="url(#s2Cords)" stroke="#94A3B8" stroke-width="1.2"/>

          <!-- Screw in crown + foaming soap bubbles (x=615..685, y=150..225) -->
          <rect x="643" y="205" width="14" height="54" rx="2" fill="#CBD5E1" stroke="#475569"/>
          <g id="s2-soap-bubbles">
            <circle cx="632" cy="196" r="11" fill="rgba(56,189,248,0.45)" stroke="#BAE6FD" stroke-width="2"/>
            <circle cx="652" cy="184" r="15" fill="rgba(56,189,248,0.40)" stroke="#E0F2FE" stroke-width="2"/>
            <circle cx="670" cy="198" r="10" fill="rgba(56,189,248,0.48)" stroke="#BAE6FD" stroke-width="2"/>
            <circle cx="645" cy="166" r="8" fill="rgba(125,211,252,0.52)" stroke="#FFFFFF" stroke-width="1.5"/>
          </g>

          <!-- Left & Right Flexing Sidewalls (strictly inside x=350..470 and x=830..950) -->
          <g id="s2-flex-left">
            <path d="M465 245 C375 300 365 480 475 566 L515 544 C430 470 435 335 495 292 Z" fill="#25272C" stroke="#ED1A3B" stroke-width="3.5"/>
            <path d="M392 385 L362 385 M374 373 L360 385 L374 397" fill="none" stroke="#FB7185" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <g id="s2-flex-right">
            <path d="M835 245 C925 300 935 480 825 566 L785 544 C870 470 865 335 805 292 Z" fill="#25272C" stroke="#ED1A3B" stroke-width="3.5"/>
            <path d="M908 385 L938 385 M926 373 L940 385 L926 397" fill="none" stroke="#FB7185" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          </g>

          <!-- Foreground HUD for Beat 0B (completely outside x=345..955 sidewall corridors!) -->
          <g class="svg-hud-layer">
            ${svgPill(650, 62, 'STAP 0B · BEOORDEEL DE LEKZONE MET ZEEPSOP', { fs: 17, bg: '#1B2822', stroke: '#10B981', fg: '#6EE7B7' })}
            ${svgPill(650, 118, '✓ LOOPVLAK (GAT ≤ 6 MM) = WEL PROPPEN', { fs: 16, bg: 'rgba(16,185,129,0.25)', stroke: '#10B981', fg: '#ECFDF5' })}
            ${svgPill(175, 365, '✕ SCHOUDER & WANG', { fs: 16, bg: 'rgba(237,26,59,0.24)', stroke: '#ED1A3B', fg: '#FECDD3' })}
            ${svgPill(175, 420, 'VEERT & SCHUURT LOS!', { fs: 15, bg: '#2A161B', stroke: '#FB7185', fg: '#FDA4AF' })}
            ${svgPill(1125, 365, '✕ ZIJKANT = AFKEUR', { fs: 16, bg: 'rgba(237,26,59,0.24)', stroke: '#ED1A3B', fg: '#FECDD3' })}
            ${svgPill(1125, 420, 'RISICO OP KLAPBAND', { fs: 15, bg: '#2A161B', stroke: '#FB7185', fg: '#FDA4AF' })}
            ${svgPill(650, 720, 'Tijdens elke wielomwenteling buigt de zijwang in en uit — een prop werkt daar direct los', { fs: 16, bg: '#1C1B1A', stroke: 'rgba(255,255,255,0.18)', fg: '#F8FAFC' })}
          </g>
        </g>
      </svg>
    </div>
    <div class="stage-rail">
      ${buildRailTemplate(
        's2',
        'roadSafe',
        'STAP 0A · VOORAF',
        'Eigen veiligheid op 80 km/h-weg',
        [
          '<strong>1. Alarmlichten</strong> direct aanzetten.',
          '<strong>2. Veiligheidsvest</strong> (EN ISO 20471) al <strong>ín de auto</strong> aantrekken.',
          '<strong>3. Rechts uitstappen</strong> de berm in &amp; driehoek op <strong>30–50 m</strong>.',
        ],
        'Met 80 km/h legt verkeer <strong>22,2 meter per seconde</strong> af. Vlak achter de auto heeft een bestuurder géén reactietijd.',
        'Driehoek op 30–50 m (~2 sec zicht)',
        'Uitstappen zonder vest of < 15 m plaatsen',
        'orange'
      )}
    </div>
  </section>`;
}

function buildScene3Html() {
  return `
  <section class="scene-pane" id="sc-3">
    <div class="stage-left">
      <svg viewBox="0 0 1300 798" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
        ${buildSharedSvgDefs('s3')}
        <rect width="1300" height="798" fill="url(#s3Glow)"/>
        <rect width="1300" height="798" fill="url(#s3Grid)"/>

        <!-- Giant 4-Layer Cross-Section at x=80..860, y=280..625; puncture channel at CX=520 (x=502..538) -->
        <!-- Air chamber below liner -->
        <rect x="80" y="566" width="780" height="145" rx="16" fill="url(#s3Air)" stroke="rgba(56,189,248,0.28)" stroke-width="1.5"/>

        <!-- Layer 1: Loopvlak (y=280..395) -->
        <path d="M80 296 Q80 280 96 280 H210 V304 H245 V280 H498 V395 H80 Z" fill="url(#s3Rubber)" stroke="#475569" stroke-width="1.5"/>
        <path d="M542 280 H765 V304 H800 V280 H844 Q860 280 860 296 V395 H542 Z" fill="url(#s3Rubber)" stroke="#475569" stroke-width="1.5"/>
        <!-- Layer 2: Staalgordel (y=395..450) -->
        <rect x="80" y="395" width="418" height="55" fill="url(#s3Cords)" stroke="#64748B" stroke-width="1.2"/>
        <rect x="542" y="395" width="318" height="55" fill="url(#s3Cords)" stroke="#64748B" stroke-width="1.2"/>
        <!-- Layer 3: Karkas (y=450..518) -->
        <rect x="80" y="450" width="418" height="68" fill="url(#s3Ply)" stroke="#92400E" stroke-width="1.2"/>
        <rect x="542" y="450" width="318" height="68" fill="url(#s3Ply)" stroke="#92400E" stroke-width="1.2"/>
        <!-- Layer 4: Inner liner (y=518..566) -->
        <rect x="80" y="518" width="418" height="48" fill="url(#s3Liner)" stroke="#64748B" stroke-width="1.4"/>
        <rect x="542" y="518" width="318" height="48" fill="url(#s3Liner)" stroke="#64748B" stroke-width="1.4"/>

        <!-- Channel walls & 2/3 depth laser guide line (y=495) -->
        <rect id="s3-channel-wall" x="498" y="280" width="44" height="286" fill="#121316"/>
        <line x1="470" y1="495" x2="850" y2="495" stroke="#10B981" stroke-width="2.2" stroke-dasharray="8 6"/>

        <!-- ==================== DEDICATED TOOL CORRIDOR (x=420..620, y=82..650 — ZERO TEXT HERE!) ==================== -->
        <g id="s3-air-escape">
          <path d="M510 580 L510 215" stroke="#38BDF8" stroke-width="3.5" stroke-dasharray="10 8" stroke-linecap="round"/>
          <path d="M530 580 L530 225" stroke="#7DD3FC" stroke-width="3.5" stroke-dasharray="10 8" stroke-linecap="round"/>
        </g>

        <g id="s3-bubbles">
          <circle cx="495" cy="264" r="13" fill="rgba(56,189,248,0.45)" stroke="#E0F2FE" stroke-width="2"/>
          <circle cx="520" cy="252" r="17" fill="rgba(56,189,248,0.40)" stroke="#FFFFFF" stroke-width="2"/>
          <circle cx="545" cy="265" r="12" fill="rgba(56,189,248,0.48)" stroke="#E0F2FE" stroke-width="2"/>
        </g>

        <g id="s3-screw">
          <rect x="502" y="264" width="36" height="12" rx="3" fill="url(#s3Steel)" stroke="#334155" stroke-width="1.5"/>
          <polygon points="512,276 528,276 524,462 516,462" fill="url(#s3Steel)" stroke="#475569" stroke-width="1.2"/>
        </g>

        <g id="s3-pliers">
          <path d="M474 136 L508 232 L516 262" fill="none" stroke="#ED1A3B" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M566 136 L532 232 L524 262" fill="none" stroke="#ED1A3B" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M508 232 L515 264 M532 232 L525 264" stroke="#E2E8F0" stroke-width="9" stroke-linecap="round"/>
          <circle cx="520" cy="228" r="9" fill="#334155" stroke="#CBD5E1" stroke-width="2"/>
        </g>

        <g id="s3-reamer" style="display:none">
          <rect x="444" y="110" width="152" height="32" rx="14" fill="#ED7C1A" stroke="#FDBA74" stroke-width="2"/>
          <rect x="509" y="142" width="22" height="390" rx="4" fill="url(#s3Steel)" stroke="#475569" stroke-width="1.4"/>
          <path d="M509 190 L531 206 M509 230 L531 246 M509 270 L531 286 M509 310 L531 326 M509 350 L531 366 M509 390 L531 406 M509 430 L531 446 M509 470 L531 486" stroke="#334155" stroke-width="3.5"/>
        </g>

        <g id="s3-veter-pushed" style="display:none">
          <!-- Two butyl legs down channel + expanding internal borg-lus -->
          <rect id="s3-veter-leg-l" x="502" y="232" width="15" height="295" rx="6" fill="url(#s3Butyl)" stroke="#451A03" stroke-width="1.2"/>
          <rect id="s3-veter-leg-r" x="523" y="232" width="15" height="295" rx="6" fill="url(#s3Butyl)" stroke="#451A03" stroke-width="1.2"/>
          <ellipse id="s3-borglus" cx="520" cy="584" rx="18" ry="14" fill="url(#s3Butyl)" stroke="#FDBA74" stroke-width="2"/>
        </g>

        <g id="s3-needle" style="display:none">
          <rect x="444" y="102" width="152" height="32" rx="14" fill="#ED1A3B" stroke="#FCA5A5" stroke-width="2"/>
          <rect x="512" y="134" width="16" height="365" rx="4" fill="url(#s3Steel)" stroke="#475569" stroke-width="1.2"/>
          <rect x="516" y="458" width="8" height="34" rx="3" fill="#0F172A"/>
        </g>

        <!-- ==================== RIGHT PHYSICS & FOUT-VS-GOED INSET PANEL (x=895..1265, y=90..735) ==================== -->
        <rect x="895" y="96" width="370" height="638" rx="20" fill="#1A1918" stroke="rgba(255,255,255,0.15)" stroke-width="1.8"/>

        <!-- Inset A1/A2: Bramen & Drukverlies -->
        <g id="s3-inset-a12">
          <rect x="922" y="176" width="316" height="240" rx="16" fill="#121316" stroke="#334155" stroke-width="1.5"/>
          <circle cx="1005" cy="312" r="46" fill="#1E1B18" stroke="#ED1A3B" stroke-width="3"/>
          <path d="M982 312 L996 296 L1012 324 L1026 300" fill="none" stroke="#F87171" stroke-width="3"/>
          <circle cx="1155" cy="312" r="46" fill="#14261E" stroke="#10B981" stroke-width="3.5"/>
          <circle cx="1155" cy="312" r="24" fill="none" stroke="#6EE7B7" stroke-width="2.5" stroke-dasharray="5 4"/>
          <rect x="922" y="442" width="316" height="260" rx="16" fill="#141312" stroke="rgba(237,124,26,0.4)" stroke-width="1.5"/>
          <rect x="952" y="575" width="256" height="18" rx="9" fill="#27272A"/>
          <rect id="s3-live-bar" x="952" y="575" width="180" height="18" rx="9" fill="#ED7C1A"/>
        </g>

        <!-- Inset A3/A4: 2/3 Diepte & Niet-Draaien Borg-lus -->
        <g id="s3-inset-a34" style="display:none">
          <rect x="922" y="176" width="316" height="252" rx="16" fill="#121316" stroke="#334155" stroke-width="1.5"/>
          <!-- 3 mini depth bars: 1/3 bad, 2/3 good, 3/3 bad -->
          <rect x="952" y="255" width="64" height="110" rx="8" fill="#27272A" stroke="#ED1A3B" stroke-width="2"/>
          <rect x="974" y="255" width="20" height="36" rx="5" fill="#A86B32"/>
          <rect x="1048" y="255" width="64" height="110" rx="8" fill="#132A20" stroke="#10B981" stroke-width="2.5"/>
          <rect x="1070" y="255" width="20" height="76" rx="5" fill="#A86B32"/>
          <rect x="1144" y="255" width="64" height="110" rx="8" fill="#27272A" stroke="#ED1A3B" stroke-width="2"/>
          <rect x="1166" y="325" width="20" height="54" rx="5" fill="#A86B32"/>

          <rect x="922" y="450" width="316" height="252" rx="16" fill="#141312" stroke="rgba(16,185,129,0.45)" stroke-width="1.5"/>
          <ellipse cx="1080" cy="616" rx="54" ry="24" fill="url(#s3Butyl)" stroke="#6EE7B7" stroke-width="2.5"/>
          <rect x="1062" y="544" width="16" height="62" rx="5" fill="url(#s3Butyl)"/>
          <rect x="1082" y="544" width="16" height="62" rx="5" fill="url(#s3Butyl)"/>
        </g>

        <!-- ==================== FOREGROUND HUD TEXT LAYER (ZERO OVERLAP WITH x=420..620) ==================== -->
        <g class="svg-hud-layer">
          ${svgPill(238, 48, 'DEEL A · DOORSNEDE BAND', { fs: 16, bg: '#26211D', stroke: '#ED7C1A', fg: '#FDBA74' })}
          ${svgPill(210, 338, '1 · Loopvlak (rubber)', { fs: 15, bg: '#1F242D', stroke: '#64748B', fg: '#F8FAFC' })}
          ${svgPill(210, 422, '2 · Staalgordel', { fs: 15, bg: '#1F242D', stroke: '#94A3B8', fg: '#F8FAFC' })}
          ${svgPill(210, 484, '3 · Karkas (koordlagen)', { fs: 15, bg: '#292118', stroke: '#D97706', fg: '#FDE68A' })}
          ${svgPill(210, 542, '4 · Inner liner (luchtdicht)', { fs: 15, bg: '#1E242B', stroke: '#94A3B8', fg: '#E2E8F0' })}
          ${svgPill(230, 640, 'Binnenzijde band (luchtkamer)', { fs: 15, bg: 'rgba(14,165,233,0.18)', stroke: '#38BDF8', fg: '#BAE6FD' })}
          ${svgPill(742, 495, '✓ 2/3 INSTEEKDIEPTE', { fs: 14, bg: '#0D291E', stroke: '#10B981', fg: '#A7F3D0' })}

          ${svgPill(1080, 134, 'MECHANISCHE CHECK', { fs: 15, bg: '#26211D', stroke: '#ED7C1A', fg: '#FDBA74' })}

          <g id="s3-inset-a12-txt">
            <text x="1080" y="214" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="800" fill="#F8FAFC">STEEKKANAAL VAN BINNEN</text>
            <text x="1005" y="388" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="800" fill="#FCA5A5">✕ Staalbramen</text>
            <text x="1155" y="388" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="800" fill="#6EE7B7">✓ Rond &amp; ruw</text>
            <text x="1080" y="488" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="800" fill="#FDBA74">WERK VLOT DOOR!</text>
            <text x="1080" y="524" text-anchor="middle" font-family="Inter,sans-serif" font-size="14.5" font-weight="600" fill="#CBD5E1">Open gat verliest direct druk:</text>
            <text id="s3-bar-txt" x="1080" y="644" text-anchor="middle" font-family="Inter,sans-serif" font-size="28" font-weight="900" fill="#FFFFFF">1,4 bar → restdruk</text>
          </g>

          <g id="s3-inset-a34-txt" style="display:none">
            <text x="1080" y="214" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="800" fill="#F8FAFC">WAAROM PRECIES 2/3 DIEPTE?</text>
            <text x="984" y="394" text-anchor="middle" font-family="Inter,sans-serif" font-size="13.5" font-weight="800" fill="#FCA5A5">✕ 1/3 los</text>
            <text x="1080" y="394" text-anchor="middle" font-family="Inter,sans-serif" font-size="13.5" font-weight="800" fill="#6EE7B7">✓ 2/3 vast</text>
            <text x="1176" y="394" text-anchor="middle" font-family="Inter,sans-serif" font-size="13.5" font-weight="800" fill="#FCA5A5">✕ Te diep</text>
            <text x="1080" y="488" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="800" fill="#6EE7B7">RECHT TREKKEN = BORG-LUS</text>
            <text x="1080" y="518" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="700" fill="#FCA5A5">✕ Draaien trekt veter mee terug!</text>
            <text x="1080" y="676" text-anchor="middle" font-family="Inter,sans-serif" font-size="14.5" font-weight="800" fill="#A7F3D0">✓ Dikke prop-kraag achter inner liner</text>
          </g>
        </g>
      </svg>
    </div>
    <div class="stage-rail">
      ${buildRailTemplate(
        's3',
        'zeepTang',
        'STAP A1 · DEEL A',
        'Zeepsop & schroef recht trekken',
        [
          'Spuit <strong>zeepsop</strong> op het loopvlak: belletjes tonen het lek.',
          'Trek de schroef met de <strong>tang recht</strong> in de steekrichting los.',
          '<strong>Werk vlot door</strong> zodat er restdruk in de band blijft.',
        ],
        'Schuin wrikken scheurt de <strong>staalgordel</strong> verder open. Met restdruk duw je de ruimer en naald veel makkelijker naar binnen.',
        'Recht uittrekken & vlot doorwerken',
        'Schuin wrikken of band leeg laten lopen',
        'orange'
      )}
    </div>
  </section>`;
}

function buildScene4Html() {
  return `
  <section class="scene-pane" id="sc-4">
    <div class="stage-left">
      <svg viewBox="0 0 1300 798" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
        ${buildSharedSvgDefs('s4')}
        <rect width="1300" height="798" fill="url(#s4Glow)"/>
        <rect width="1300" height="798" fill="url(#s4Grid)"/>

        <!-- 4-Layer Cross-Section at x=80..850, y=280..625; channel CX=480 -->
        <rect x="80" y="566" width="770" height="145" rx="16" fill="url(#s4Air)" stroke="rgba(56,189,248,0.28)" stroke-width="1.5"/>
        <rect x="80" y="280" width="378" height="115" rx="10" fill="url(#s4Rubber)" stroke="#475569" stroke-width="1.5"/>
        <rect x="502" y="280" width="348" height="115" rx="10" fill="url(#s4Rubber)" stroke="#475569" stroke-width="1.5"/>

        <!-- Staalgordel (switches/overlays orange rust in A6 X-ray!) -->
        <rect x="80" y="395" width="378" height="55" fill="url(#s4Cords)" stroke="#64748B"/>
        <rect x="502" y="395" width="348" height="55" fill="url(#s4Cords)" stroke="#64748B"/>
        <g id="s4-rust-overlay" opacity="0">
          <rect x="360" y="395" width="98" height="55" fill="url(#s4RustCords)" stroke="#EA580C" stroke-width="2"/>
          <rect x="502" y="395" width="102" height="55" fill="url(#s4RustCords)" stroke="#EA580C" stroke-width="2"/>
          <!-- Seeping moisture droplets + hidden inner-liner crack -->
          <circle cx="456" cy="340" r="5" fill="#38BDF8"/>
          <circle cx="454" cy="378" r="5.5" fill="#38BDF8"/>
          <circle cx="505" cy="358" r="5" fill="#38BDF8"/>
          <path d="M504 548 L545 530 L572 554 L610 538" fill="none" stroke="#ED1A3B" stroke-width="4" stroke-linecap="round"/>
        </g>

        <rect x="80" y="450" width="378" height="68" fill="url(#s4Ply)" stroke="#92400E"/>
        <rect x="502" y="450" width="348" height="68" fill="url(#s4Ply)" stroke="#92400E"/>
        <rect x="80" y="518" width="378" height="48" fill="url(#s4Liner)" stroke="#64748B"/>
        <rect x="502" y="518" width="348" height="48" fill="url(#s4Liner)" stroke="#64748B"/>

        <!-- Installed butyl veter + 3-4 mm collar (y=264..575) & locked borg-lus -->
        <rect x="462" y="264" width="16" height="310" rx="6" fill="url(#s4Butyl)" stroke="#451A03"/>
        <rect x="482" y="264" width="16" height="310" rx="6" fill="url(#s4Butyl)" stroke="#451A03"/>
        <ellipse cx="480" cy="586" rx="48" ry="22" fill="url(#s4Butyl)" stroke="#FDBA74" stroke-width="2.2"/>

        <!-- Excess tails above 3-4 mm line (y=184..264) + horizontal utility knife -->
        <g id="s4-excess-tails">
          <rect x="460" y="184" width="16" height="80" rx="5" fill="url(#s4Butyl)"/>
          <rect x="484" y="184" width="16" height="80" rx="5" fill="url(#s4Butyl)"/>
        </g>
        <g id="s4-knife">
          <polygon points="350,246 450,246 465,264 350,264" fill="#E2E8F0" stroke="#64748B" stroke-width="1.5"/>
          <rect x="250" y="238" width="106" height="28" rx="8" fill="#FACC15" stroke="#A16207" stroke-width="2"/>
        </g>
        <g id="s4-leakfree" style="display:none">
          <ellipse cx="480" cy="258" rx="52" ry="11" fill="rgba(56,189,248,0.28)" stroke="#7DD3FC" stroke-width="1.8"/>
        </g>

        <!-- Right Column: Manometer (y=96..396) + X-Ray Warning Card (y=414..734) -->
        <rect x="890" y="96" width="374" height="300" rx="20" fill="#1A1918" stroke="rgba(255,255,255,0.15)" stroke-width="1.8"/>
        <circle cx="1077" cy="238" r="82" fill="#0F172A" stroke="#64748B" stroke-width="5"/>
        <path d="M1018 282 A74 74 0 1 1 1136 282" fill="none" stroke="#334155" stroke-width="10" stroke-linecap="round"/>
        <path d="M1098 168 A74 74 0 0 1 1146 254" fill="none" stroke="#10B981" stroke-width="10" stroke-linecap="round"/>
        <g id="s4-gauge-needle">
          <line x1="1077" y1="238" x2="1024" y2="262" stroke="#ED1A3B" stroke-width="5" stroke-linecap="round"/>
          <circle cx="1077" cy="238" r="9" fill="#E2E8F0"/>
        </g>

        <rect x="890" y="414" width="374" height="320" rx="20" fill="#231715" stroke="#F59E0B" stroke-width="2.2"/>

        <line x1="390" y1="264" x2="780" y2="264" stroke="#10B981" stroke-width="2" stroke-dasharray="7 5"/>

        <!-- Foreground HUD Layer -->
        <g class="svg-hud-layer">
          ${svgPill(210, 48, 'DEEL A · AFWERKEN & WAAROM TIJDELIJK', { fs: 15, bg: '#26211D', stroke: '#F59E0B', fg: '#FDE68A' })}
          ${svgPill(690, 152, '✓ SNIJLIJN: 3–4 MM BOVEN LOOPVLAK', { fs: 14, bg: 'rgba(16,185,129,0.24)', stroke: '#10B981', fg: '#A7F3D0' })}
          ${svgPill(230, 646, 'Zeepsop-check na oppompen: 0 belletjes', { fs: 14.5, bg: 'rgba(14,165,233,0.20)', stroke: '#38BDF8', fg: '#E0F2FE' })}
          ${svgPill(650, 646, '⚠️ VOCHT → ROEST & VERBORGEN SCHADE', { fs: 14, bg: 'rgba(245,158,11,0.24)', stroke: '#F59E0B', fg: '#FEF3C7' })}

          <text x="1077" y="134" text-anchor="middle" font-family="Inter,sans-serif" font-size="15.5" font-weight="800" fill="#CBD5E1">BANDENSPANNING (DEURSTICKER)</text>
          <text id="s4-bar-readout" x="1077" y="362" text-anchor="middle" font-family="Inter,sans-serif" font-size="30" font-weight="900" fill="#6EE7B7">2,3 bar · LEKVRIJ</text>

          <text x="1077" y="458" text-anchor="middle" font-family="Inter,sans-serif" font-size="17" font-weight="900" fill="#FCD34D">⚠️ GEEN EINDREPARATIE!</text>
          <text x="920" y="504" font-family="Inter,sans-serif" font-size="15.5" font-weight="700" fill="#F8FAFC">1. Vocht dringt langs veter naar binnen</text>
          <text x="940" y="532" font-family="Inter,sans-serif" font-size="14.5" font-weight="600" fill="#FDBA74">→ staalgordel roest &amp; laat los.</text>
          <text x="920" y="578" font-family="Inter,sans-serif" font-size="15.5" font-weight="700" fill="#F8FAFC">2. Binnenkant niet geïnspecteerd</text>
          <text x="940" y="606" font-family="Inter,sans-serif" font-size="14.5" font-weight="600" fill="#FCA5A5">→ karkasbreuk door rijden met 1,4 bar.</text>
          ${svgPill(1077, 676, 'ALTIJD BINNENUIT HERSTELLEN (DEEL B)', { fs: 14, bg: 'rgba(245,158,11,0.25)', stroke: '#F59E0B', fg: '#FEF3C7' })}
        </g>
      </svg>
    </div>
    <div class="stage-rail">
      ${buildRailTemplate(
        's4',
        'mesSnij',
        'STAP A5–A6 · DEEL A',
        '3–4 mm afsnijden & 2,3 bar pompen',
        [
          'Snijd de veter af op <strong>3 tot 4 mm</strong> boven het loopvlak.',
          'Pomp op tot <strong>2,3 bar</strong> en controleer opnieuw met <strong>zeepsop</strong>.',
          'Adviseer de klant: <strong>rustig naar de werkplaats</strong> voor Deel B.',
        ],
        'Een noodprop sluit de binnenzijde niet vochtdicht af: <strong>water laat het staal roesten</strong> en karkasschade binnenin zie je van buitenaf nooit.',
        '3–4 mm kraagje laten + direct naar werkplaats',
        'Vlak/diep afsnijden of blijvend doorrijden',
        'warn'
      )}
    </div>
  </section>`;
}

module.exports = {
  buildScene1Html,
  buildScene2Html,
  buildScene3Html,
  buildScene4Html,
};
