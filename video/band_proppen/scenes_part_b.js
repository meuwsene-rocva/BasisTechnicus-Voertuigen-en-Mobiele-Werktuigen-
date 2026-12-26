'use strict';

/**
 * BTVMW Oefenwerkplaats — Band Proppen v2.0 Scenes 5..8 Mechanical Stage Builders
 */

const {
  svgPill,
  buildSharedSvgDefs,
  buildRailTemplate,
} = require('./scene_shell');

function buildScene5Html() {
  return `
  <section class="scene-pane" id="sc-5">
    <div class="stage-left">
      <svg viewBox="0 0 1300 798" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
        ${buildSharedSvgDefs('s5')}
        <rect width="1300" height="798" fill="url(#s5Glow)"/>
        <rect width="1300" height="798" fill="url(#s5Grid)"/>

        <!-- ==================== BEAT B1: YELLOW CHALK AT VALVE & 0,0 BAR DEFLATION ==================== -->
        <g id="s5-beat-wheel">
          <!-- Large alloy wheel & tire at (430, 446), r=240 -->
          <circle cx="430" cy="446" r="244" fill="#18191C" stroke="#334155" stroke-width="4"/>
          <circle cx="430" cy="446" r="228" fill="none" stroke="#2B2F37" stroke-width="14" stroke-dasharray="24 12"/>
          <circle cx="430" cy="446" r="158" fill="#CBD5E1" stroke="#64748B" stroke-width="4"/>
          <circle cx="430" cy="446" r="134" fill="#1E293B"/>
          <g fill="url(#s5Steel)" stroke="#64748B" stroke-width="1.3">
            <polygon points="414,446 446,446 458,314 402,314"/>
            <polygon points="414,446 446,446 458,314 402,314" transform="rotate(72 430 446)"/>
            <polygon points="414,446 446,446 458,314 402,314" transform="rotate(144 430 446)"/>
            <polygon points="414,446 446,446 458,314 402,314" transform="rotate(216 430 446)"/>
            <polygon points="414,446 446,446 458,314 402,314" transform="rotate(288 430 446)"/>
          </g>
          <circle cx="430" cy="446" r="36" fill="#475569" stroke="#E2E8F0" stroke-width="2.5"/>

          <!-- Valve stem at top of rim (430, 290..318) -->
          <rect x="423" y="276" width="14" height="34" rx="4" fill="#1E293B" stroke="#94A3B8" stroke-width="1.5"/>
          <rect x="425" y="266" width="10" height="12" rx="2" fill="#FACC15"/>

          <!-- Yellow bandenkrijt alignment marks drawn on tire bead at top (y=244..262) -->
          <path id="s5-chalk-mark" d="M392 252 Q430 244 468 252" fill="none" stroke="#FACC15" stroke-width="9" stroke-linecap="round"/>

          <!-- Animated Chalk Stick (corridor x=260..405, y=135..245 — clear of HUD y=52!) -->
          <g id="s5-chalk-tool">
            <g transform="translate(310, 175) rotate(28)">
              <rect x="0" y="0" width="76" height="22" rx="5" fill="#FACC15" stroke="#A16207" stroke-width="2"/>
              <polygon points="76,0 96,11 76,22" fill="#FEF9C3" stroke="#A16207" stroke-width="1.5"/>
            </g>
          </g>

          <!-- Animated Red Valve-Core Remover & Escaping Air Plume (corridor x=435..635, y=115..272) -->
          <g id="s5-core-tool">
            <rect x="498" y="156" width="84" height="24" rx="10" fill="#ED1A3B" stroke="#FCA5A5" stroke-width="1.8"/>
            <rect x="444" y="164" width="56" height="8" rx="3" fill="url(#s5Steel)"/>
            <path id="s5-air-plume" d="M430 258 L412 195 M430 258 L430 185 M430 258 L448 198" stroke="#38BDF8" stroke-width="3.5" stroke-dasharray="8 6" stroke-linecap="round"/>
          </g>

          <!-- Right Telemetry Panel (x=765..1245, y=118..700) -->
          <rect x="765" y="118" width="480" height="580" rx="22" fill="#1A1918" stroke="rgba(16,185,129,0.40)" stroke-width="2"/>
          <rect x="805" y="268" width="400" height="24" rx="12" fill="#27272A"/>
          <rect id="s5-bar-fill" x="805" y="268" width="40" height="24" rx="12" fill="#10B981"/>
          <rect x="805" y="430" width="400" height="226" rx="16" fill="#141312" stroke="rgba(250,204,21,0.42)" stroke-width="1.6"/>

          <g class="svg-hud-layer">
            ${svgPill(340, 52, 'STAP B1 · KRIJTSTREEP BIJ VENTIEL & DRUKLOOS MAKEN', { fs: 15.5, bg: '#182620', stroke: '#10B981', fg: '#6EE7B7' })}
            <text x="1005" y="172" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="800" fill="#94A3B8">VENTIELKERN ERUIT → BAND DRUKLOOS</text>
            <text id="s5-bar-txt" x="1005" y="236" text-anchor="middle" font-family="Inter,sans-serif" font-size="44" font-weight="900" fill="#6EE7B7">0,0 bar · VEILIG</text>
            <text x="1005" y="344" text-anchor="middle" font-family="Inter,sans-serif" font-size="15.5" font-weight="700" fill="#CBD5E1">Nooit een band onder druk op de machine zetten!</text>

            <text x="1005" y="476" text-anchor="middle" font-family="Inter,sans-serif" font-size="17" font-weight="900" fill="#FDE047">WAAROM GEEL BANDENKRIJT?</text>
            <text x="1005" y="518" text-anchor="middle" font-family="Inter,sans-serif" font-size="15.5" font-weight="600" fill="#E2E8F0">Band komt straks op exact dezelfde plek</text>
            <text x="1005" y="546" text-anchor="middle" font-family="Inter,sans-serif" font-size="15.5" font-weight="600" fill="#E2E8F0">terug ten opzichte van het ventiel:</text>
            ${svgPill(1005, 606, '✓ BEHOUDT BESTAANDE BALANS', { fs: 15, bg: 'rgba(250,204,21,0.18)', stroke: '#FACC15', fg: '#FEF08A' })}
          </g>
        </g>

        <!-- ==================== BEAT B2: 50/50 INNER LINER SPREADER INSPECTION ==================== -->
        <g id="s5-beat-split" style="display:none">
          <!-- Left Card: GAVE INNER LINER (GOEDKEUR) -->
          <rect x="52" y="114" width="576" height="596" rx="22" fill="#13221C" stroke="#10B981" stroke-width="3"/>
          <ellipse cx="340" cy="410" rx="210" ry="165" fill="#2A2D34" stroke="#64748B" stroke-width="6"/>
          <ellipse cx="340" cy="410" rx="164" ry="126" fill="url(#s5Liner)"/>
          <!-- Clean <= 6mm puncture in center -->
          <circle cx="340" cy="410" r="9" fill="#0F172A" stroke="#6EE7B7" stroke-width="3"/>
          <!-- Spreader claws -->
          <rect x="116" y="392" width="34" height="36" rx="6" fill="#94A3B8"/>
          <rect x="530" y="392" width="34" height="36" rx="6" fill="#94A3B8"/>

          <!-- Right Card: KRUIMELS & DONKERE SCHUURRING (DIRECT AFKEUREN!) -->
          <rect x="672" y="114" width="576" height="596" rx="22" fill="#261417" stroke="#ED1A3B" stroke-width="3"/>
          <ellipse cx="960" cy="410" rx="210" ry="165" fill="#2A2D34" stroke="#64748B" stroke-width="6"/>
          <ellipse cx="960" cy="410" rx="164" ry="126" fill="url(#s5Liner)"/>
          <!-- Dark heat/abrasion schuurring! -->
          <ellipse cx="960" cy="410" rx="132" ry="96" fill="none" stroke="#111113" stroke-width="22" stroke-dasharray="34 10"/>
          <ellipse cx="960" cy="410" rx="132" ry="96" fill="none" stroke="#EF4444" stroke-width="2.5" stroke-dasharray="10 8"/>
          <!-- Loose black rubber crumbs & exposed cords -->
          <g fill="#09090B" stroke="#F87171" stroke-width="1">
            <circle cx="910" cy="448" r="7"/><circle cx="932" cy="462" r="9"/><circle cx="958" cy="470" r="6"/>
            <circle cx="988" cy="456" r="8"/><circle cx="1012" cy="440" r="6.5"/><circle cx="946" cy="444" r="5.5"/>
          </g>
          <path d="M895 360 L935 344 M985 346 L1022 366" stroke="#FDBA74" stroke-width="3" stroke-linecap="round"/>
          <rect x="736" y="392" width="34" height="36" rx="6" fill="#94A3B8"/>
          <rect x="1150" y="392" width="34" height="36" rx="6" fill="#94A3B8"/>

          <g class="svg-hud-layer">
            ${svgPill(650, 52, 'STAP B2 · BINNENZIJDE (INNER LINER) IN BANDENSPREIDER KEUREN', { fs: 16, bg: '#1E293B', stroke: '#10B981', fg: '#A7F3D0' })}
            ${svgPill(340, 166, '✓ GAVE INNER LINER (GAT ≤ 6 MM)', { fs: 16, bg: 'rgba(16,185,129,0.25)', stroke: '#10B981', fg: '#ECFDF5' })}
            ${svgPill(340, 646, '✓ Geen schuurring of kruimels → Repareerbaar!', { fs: 15, bg: '#102A20', stroke: '#10B981', fg: '#A7F3D0' })}

            ${svgPill(960, 166, '✕ RUBBERKRUIMELS OF SCHUURRING', { fs: 16, bg: 'rgba(237,26,59,0.28)', stroke: '#ED1A3B', fg: '#FFE4E6' })}
            ${svgPill(960, 646, '✕ Te lang lek gereden → DIRECT AFKEUREN!', { fs: 15, bg: '#3B1219', stroke: '#ED1A3B', fg: '#FECDD3' })}
          </g>
        </g>
      </svg>
    </div>
    <div class="stage-rail">
      ${buildRailTemplate(
        's5',
        'krijtKern',
        'STAP B1–B2 · DEEL B',
        'Krijtstreep, 0 bar & inner liner',
        [
          'Zet <strong>geel bandenkrijt</strong> op de band tegenover het ventiel.',
          'Draai de <strong>ventielkern</strong> eruit tot <strong>0,0 bar</strong> vóór demontage.',
          'Keur de <strong>inner liner</strong> in de bandenspreider onder goed licht.',
        ],
        'Rijden met onderspanning verhit en vermaalt het karkas van binnenuit. Zie je <strong>rubberkruimels of een donkere schuurring</strong>, dan is het karkas onveilig.',
        'Gladde inner liner → veilig herstellen',
        'Kruimels of schuurring → band direct afkeuren!',
        'green'
      )}
    </div>
  </section>`;
}

function buildScene6Html() {
  return `
  <section class="scene-pane" id="sc-6">
    <div class="stage-left">
      <svg viewBox="0 0 1300 798" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
        ${buildSharedSvgDefs('s6')}
        <rect width="1300" height="798" fill="url(#s6Glow)"/>
        <rect width="1300" height="798" fill="url(#s6Grid)"/>

        <!-- Left Inner Liner Workbench Close-Up (x=52..812, y=108..728, center 432,424) -->
        <rect x="52" y="108" width="760" height="620" rx="22" fill="#1C1E22" stroke="rgba(255,255,255,0.14)" stroke-width="1.8"/>
        <circle cx="432" cy="424" r="230" fill="url(#s6Liner)" stroke="#475569" stroke-width="3"/>

        <!-- Buffed velvety circle + vulcanizing fluid layer -->
        <circle id="s6-buff-zone" cx="432" cy="424" r="128" fill="url(#s6Buff)" stroke="#94A3B8" stroke-width="2" stroke-dasharray="8 6"/>
        <circle id="s6-matte-glue" cx="432" cy="424" r="114" fill="rgba(234,179,8,0.16)" stroke="rgba(250,204,21,0.45)" stroke-width="2" opacity="0"/>

        <!-- Specular Wet-Gloss Reflection + Evaporating Solvent Wisps (fades to 0 when MATTE!) -->
        <g id="s6-wet-gloss" style="display:none">
          <ellipse cx="404" cy="392" rx="76" ry="42" fill="rgba(255,255,255,0.46)" transform="rotate(-18 404 392)"/>
          <ellipse cx="468" cy="456" rx="46" ry="20" fill="rgba(254,240,138,0.34)" transform="rotate(-18 468 456)"/>
          <path d="M385 330 C375 295 395 275 385 245" fill="none" stroke="#BAE6FD" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/>
          <path d="M432 320 C422 285 442 265 432 235" fill="none" stroke="#E0F2FE" stroke-width="3.5" stroke-dasharray="6 6" stroke-linecap="round"/>
          <path d="M478 330 C468 295 488 275 478 245" fill="none" stroke="#BAE6FD" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/>
        </g>

        <!-- Clean 6 mm drilled center hole -->
        <circle cx="432" cy="424" r="13" fill="#090D16" stroke="#CBD5E1" stroke-width="2.5"/>

        <!-- Rubber dust particles (sucked away during B4!) -->
        <g id="s6-dust-dots" fill="#0F172A">
          <circle cx="368" cy="380" r="4.5"/><circle cx="492" cy="396" r="5"/><circle cx="390" cy="482" r="4.5"/>
          <circle cx="478" cy="470" r="4"/><circle cx="354" cy="442" r="4"/><circle cx="504" cy="436" r="4.5"/>
        </g>

        <!-- Animated Tools strictly inside x=290..700, y=230..560 (ZERO text in this box!) -->
        <g id="s6-drill">
          <rect x="436" y="418" width="96" height="12" rx="4" fill="url(#s6Steel)" stroke="#475569"/>
          <rect x="532" y="394" width="136" height="60" rx="14" fill="#16A34A" stroke="#86EFAC" stroke-width="2"/>
        </g>

        <g id="s6-buffer" style="display:none">
          <ellipse cx="456" cy="424" rx="28" ry="56" fill="#A16207" stroke="#FDE047" stroke-width="2"/>
          <rect x="484" y="412" width="52" height="24" rx="4" fill="url(#s6Steel)"/>
          <rect x="536" y="398" width="128" height="52" rx="14" fill="#475569" stroke="#CBD5E1" stroke-width="2"/>
        </g>

        <g id="s6-clean-tools" style="display:none">
          <path d="M446 410 L585 285 L625 320 L476 438 Z" fill="#FACC15" stroke="#A16207" stroke-width="2"/>
          <rect x="520" y="455" width="76" height="104" rx="12" fill="#2563EB" stroke="#93C5FD" stroke-width="2"/>
        </g>

        <!-- Right 3-Rule Workshop Checklist Column (x=844..1256, y=108..728) -->
        <rect id="s6-card-b3" x="844" y="108" width="412" height="192" rx="18" fill="#1A241E" stroke="#10B981" stroke-width="2.2"/>
        <rect id="s6-card-b4" x="844" y="322" width="412" height="192" rx="18" fill="#1D1B1A" stroke="rgba(255,255,255,0.16)" stroke-width="1.8"/>
        <rect id="s6-card-b5" x="844" y="536" width="412" height="192" rx="18" fill="#1D1B1A" stroke="rgba(255,255,255,0.16)" stroke-width="1.8"/>

        <!-- Foreground HUD Layer -->
        <g class="svg-hud-layer">
          ${svgPill(432, 52, 'DEEL B · VOORBEREIDEN VAN DE INNER LINER (STAP B3–B5a)', { fs: 16, bg: '#182620', stroke: '#10B981', fg: '#6EE7B7' })}
          ${svgPill(432, 154, 'INNER LINER · 6 MM KANAAL & RUWVLAK', { fs: 15, bg: '#111827', stroke: '#64748B', fg: '#E2E8F0' })}
          ${svgPill(432, 684, 'Status ruwvlak: schoon, vetvrij & fluweel-mat', { fs: 15, bg: '#13261E', stroke: '#10B981', fg: '#A7F3D0', id: 's6-status-pill' })}

          <text x="872" y="150" font-family="Inter,sans-serif" font-size="16" font-weight="900" fill="#6EE7B7">B3 · 6 MM BOREN &amp; LAGE TOEREN</text>
          <text x="872" y="186" font-family="Inter,sans-serif" font-size="15" font-weight="700" fill="#F8FAFC">✓ Max. ~1.800–2.500 tpm (fluweel-ruw)</text>
          <text x="872" y="218" font-family="Inter,sans-serif" font-size="14.5" font-weight="700" fill="#FCA5A5">✕ Slijptol = verbrand, glad rubber!</text>
          ${svgPill(1050, 264, 'STAALGORDEL NIET BESCHADIGEN', { fs: 13.5, bg: 'rgba(16,185,129,0.20)', stroke: '#10B981', fg: '#D1FAE5' })}

          <text x="872" y="364" font-family="Inter,sans-serif" font-size="16" font-weight="900" fill="#FDBA74">B4 · STOFZUIGER &amp; VOORREINIGER</text>
          <text x="872" y="400" font-family="Inter,sans-serif" font-size="15" font-weight="700" fill="#F8FAFC">✓ Stof wegzuigen + voorreiniger</text>
          <text x="872" y="432" font-family="Inter,sans-serif" font-size="14.5" font-weight="700" fill="#FCA5A5">✕ NOOIT perslucht (olie/vocht) of WD-40!</text>
          ${svgPill(1050, 478, '✕ OOK GEEN REMMENREINIGER', { fs: 13.5, bg: 'rgba(237,26,59,0.22)', stroke: '#ED1A3B', fg: '#FECDD3' })}

          <text x="872" y="578" font-family="Inter,sans-serif" font-size="16" font-weight="900" fill="#FDE047">B5a · WACHT TOT 100% MAT (5–10 MIN)</text>
          <text x="872" y="614" font-family="Inter,sans-serif" font-size="15" font-weight="700" fill="#F8FAFC">✓ Oplosmiddel moet eerst verdampen</text>
          <text x="872" y="646" font-family="Inter,sans-serif" font-size="14.5" font-weight="700" fill="#FCA5A5">✕ Nat plakken = gasbellen onder patch!</text>
          ${svgPill(1050, 692, '✓ MAT = KLAAR VOOR COMBI-PROP', { fs: 13.5, bg: 'rgba(250,204,21,0.20)', stroke: '#FACC15', fg: '#FEF08A' })}
        </g>
      </svg>
    </div>
    <div class="stage-rail">
      ${buildRailTemplate(
        's6',
        'boorRuw',
        'STAP B3–B5a · DEEL B',
        'Lage toeren, reinigen & MAT drogen',
        [
          'Boor het kanaal op <strong>6 mm</strong> en ruw op <strong>lage toeren</strong>.',
          '<strong>Zuig</strong> slijpstof weg en ontvet met <strong>voorreiniger</strong>.',
          'Smeer vulkanisatievloeistof dun in en wacht tot hij <strong>helemaal MAT</strong> is.',
        ],
        'Perslucht en WD-40 blazen <strong>olie en vocht</strong> in het rubber. Plak je te vroeg op natte lijm, dan vormen dampen <strong>gasbellen</strong> onder de patch.',
        'Lage toeren + stofzuiger + MAT laten drogen',
        'Slijptol, perslucht, WD-40 of nat plakken',
        'green'
      )}
    </div>
  </section>`;
}

function buildScene7Html() {
  return `
  <section class="scene-pane" id="sc-7">
    <div class="stage-left">
      <svg viewBox="0 0 1300 798" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
        ${buildSharedSvgDefs('s7')}
        <rect width="1300" height="798" fill="url(#s7Glow)"/>
        <rect width="1300" height="798" fill="url(#s7Grid)"/>

        <!-- ==================== BEAT B5b: COMBI-PROP PULL & DRUKROLLER MIDDEN -> BUITEN ==================== -->
        <g id="s7-beat-combi">
          <!-- Workshop view with Inner Liner on TOP (y=300..346) & Loopvlak at BOTTOM (y=516..620), CX=490 -->
          <rect x="84" y="300" width="386" height="46" fill="url(#s7Liner)" stroke="#64748B"/>
          <rect x="510" y="300" width="386" height="46" fill="url(#s7Liner)" stroke="#64748B"/>
          <rect x="84" y="346" width="386" height="66" fill="url(#s7Ply)" stroke="#92400E"/>
          <rect x="510" y="346" width="386" height="66" fill="url(#s7Ply)" stroke="#92400E"/>
          <rect x="84" y="412" width="386" height="54" fill="url(#s7Cords)" stroke="#64748B"/>
          <rect x="510" y="412" width="386" height="54" fill="url(#s7Cords)" stroke="#64748B"/>
          <rect x="84" y="466" width="386" height="114" rx="10" fill="url(#s7Rubber)" stroke="#475569"/>
          <rect x="510" y="466" width="386" height="114" rx="10" fill="url(#s7Rubber)" stroke="#475569"/>

          <!-- Combi-prop (wide patch on top y=274..300 + active orange vulcanizing layer + 6mm stem through channel) -->
          <g id="s7-combiprop">
            <rect x="310" y="293" width="360" height="8" rx="4" fill="#ED7C1A"/>
            <path d="M298 294 Q310 272 350 272 H630 Q670 272 682 294 Z" fill="#334155" stroke="#94A3B8" stroke-width="2"/>
            <rect x="472" y="280" width="36" height="362" rx="8" fill="#334155" stroke="#CBD5E1" stroke-width="1.5"/>
            <rect x="486" y="642" width="8" height="46" rx="2" fill="url(#s7Steel)"/>
          </g>

          <!-- Trapped air micro-bubbles expelled sideways from under patch (y=292) -->
          <g id="s7-trapped-air">
            <circle id="s7-bub-l1" cx="420" cy="295" r="7" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.5"/>
            <circle id="s7-bub-l2" cx="380" cy="295" r="5.5" fill="#7DD3FC"/>
            <circle id="s7-bub-r1" cx="560" cy="295" r="7" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.5"/>
            <circle id="s7-bub-r2" cx="600" cy="295" r="5.5" fill="#7DD3FC"/>
          </g>

          <!-- Center-outward roll direction arrows inside Karkas band (y=378) -->
          <g id="s7-roll-arrows">
            <path d="M450 378 H320 M340 364 L316 378 L340 392" fill="none" stroke="#6EE7B7" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M530 378 H660 M640 364 L664 378 L640 392" fill="none" stroke="#6EE7B7" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>

          <!-- Animated Toothed Drukroller (corridor x=290..690, y=136..278 — ZERO text here!) -->
          <g id="s7-roller">
            <rect x="476" y="138" width="28" height="74" rx="10" fill="#ED1A3B" stroke="#FCA5A5" stroke-width="2"/>
            <rect x="485" y="212" width="10" height="32" fill="url(#s7Steel)"/>
            <circle cx="490" cy="252" r="24" fill="url(#s7Steel)" stroke="#334155" stroke-width="3" stroke-dasharray="6 4"/>
            <circle cx="490" cy="252" r="7" fill="#1E293B"/>
          </g>

          <!-- Right Explanation Panel (x=926..1256, y=114..704) -->
          <rect x="926" y="114" width="330" height="590" rx="20" fill="#17231E" stroke="#10B981" stroke-width="2.2"/>

          <g class="svg-hud-layer">
            ${svgPill(375, 52, 'STAP B5b · COMBI-PROP DOORTREKKEN & MIDDEN → BUITEN AANROLLEN', { fs: 15, bg: '#182620', stroke: '#10B981', fg: '#6EE7B7' })}
            ${svgPill(180, 323, 'Inner liner + patch', { fs: 14, bg: '#1E242B', stroke: '#94A3B8', fg: '#E2E8F0' })}
            ${svgPill(180, 524, 'Loopvlak (buiten)', { fs: 14, bg: '#1F242D', stroke: '#64748B', fg: '#F8FAFC' })}
            ${svgPill(490, 732, '✓ Steel dicht het hele kanaal tegen vocht & roest', { fs: 14.5, bg: 'rgba(16,185,129,0.22)', stroke: '#10B981', fg: '#A7F3D0' })}

            <text x="1091" y="168" text-anchor="middle" font-family="Inter,sans-serif" font-size="17" font-weight="900" fill="#6EE7B7">DUBBELE AFDICHTING</text>
            <text x="952" y="220" font-family="Inter,sans-serif" font-size="15.5" font-weight="700" fill="#F8FAFC">1. Steel vult het 6 mm kanaal</text>
            <text x="968" y="250" font-family="Inter,sans-serif" font-size="14.5" font-weight="600" fill="#A7F3D0">→ géén roest in staalgordel.</text>
            <text x="952" y="310" font-family="Inter,sans-serif" font-size="15.5" font-weight="700" fill="#F8FAFC">2. Patch vulkaniseert binnenin</text>
            <text x="968" y="340" font-family="Inter,sans-serif" font-size="14.5" font-weight="600" fill="#A7F3D0">→ 100% luchtdichte inner liner.</text>
            <text x="952" y="408" font-family="Inter,sans-serif" font-size="15.5" font-weight="800" fill="#FDBA74">WAAROM MIDDEN → BUITEN?</text>
            <text x="952" y="442" font-family="Inter,sans-serif" font-size="14.5" font-weight="600" fill="#E2E8F0">Je drukt ingesloten luchtbelletjes</text>
            <text x="952" y="468" font-family="Inter,sans-serif" font-size="14.5" font-weight="600" fill="#E2E8F0">onder de patch vandaan naar de rand.</text>
            ${svgPill(1091, 636, '✓ BLIJVENDE VAKREPARATIE', { fs: 14.5, bg: 'rgba(16,185,129,0.28)', stroke: '#10B981', fg: '#ECFDF5' })}
          </g>
        </g>

        <!-- ==================== BEAT B6: ANIMATED 4-STAGE MECHANICAL FINISHING GRID ==================== -->
        <g id="s7-beat-finish" style="display:none">
          <!-- Bay 1 (Top-Left x=52..634, y=108..404): Steel buiten 100% vlak snijden -->
          <rect id="s7-bay-1" x="52" y="108" width="582" height="296" rx="20" fill="#1A1D22" stroke="#10B981" stroke-width="2.5"/>
          <rect x="108" y="276" width="470" height="72" rx="10" fill="url(#s7Rubber)" stroke="#64748B" stroke-width="1.5"/>
          <rect x="327" y="276" width="32" height="72" fill="#334155" stroke="#10B981" stroke-width="2"/>
          <line x1="250" y1="274" x2="436" y2="274" stroke="#6EE7B7" stroke-width="3" stroke-dasharray="7 5"/>

          <!-- Bay 2 (Top-Right x=666..1248, y=108..404): Nieuw ventiel + montage op krijtstreep -->
          <rect id="s7-bay-2" x="666" y="108" width="582" height="296" rx="20" fill="#1A1D22" stroke="#10B981" stroke-width="2.5"/>
          <path d="M760 338 Q957 254 1154 338" fill="none" stroke="#CBD5E1" stroke-width="18" stroke-linecap="round"/>
          <path d="M740 314 Q957 224 1174 314" fill="none" stroke="#262930" stroke-width="26" stroke-linecap="round"/>
          <!-- New rubber snap-in valve + yellow chalk alignment -->
          <rect x="949" y="220" width="16" height="58" rx="5" fill="#111827" stroke="#E2E8F0" stroke-width="1.8"/>
          <rect x="951" y="206" width="12" height="14" rx="2" fill="#FACC15"/>
          <path d="M922 252 Q957 244 992 252" fill="none" stroke="#FACC15" stroke-width="8" stroke-linecap="round"/>

          <!-- Bay 3 (Bottom-Left x=52..634, y=428..724): 2,3 bar & Spinning 0 g | 0 g Digital Balancer -->
          <rect id="s7-bay-3" x="52" y="428" width="582" height="296" rx="20" fill="#1A1D22" stroke="#10B981" stroke-width="2.5"/>
          <!-- Spinning wheel strictly inside x=112..276, y=506..670 (cx=194, cy=588, r=78) -->
          <g id="s7-spin-wheel">
            <circle cx="194" cy="588" r="76" fill="#18191C" stroke="#475569" stroke-width="4"/>
            <circle cx="194" cy="588" r="48" fill="#CBD5E1" stroke="#64748B" stroke-width="2"/>
            <line x1="194" y1="540" x2="194" y2="636" stroke="#334155" stroke-width="7"/>
            <line x1="146" y1="588" x2="242" y2="588" stroke="#334155" stroke-width="7"/>
            <circle cx="194" cy="588" r="14" fill="#ED7C1A"/>
          </g>
          <!-- Digital Balancer Console (x=312..598, y=514..676) -->
          <rect x="312" y="514" width="286" height="162" rx="14" fill="#0F172A" stroke="#334155" stroke-width="2"/>

          <!-- Bay 4 (Bottom-Right x=666..1248, y=428..724): Eindcontrole & Werkorder -->
          <rect id="s7-bay-4" x="666" y="428" width="582" height="296" rx="20" fill="#14241D" stroke="#10B981" stroke-width="2.5"/>
          <rect x="714" y="514" width="486" height="166" rx="14" fill="#0F1A15" stroke="rgba(16,185,129,0.45)" stroke-width="1.6"/>

          <g class="svg-hud-layer">
            ${svgPill(650, 52, 'STAP B6 · VLAK AFWERKEN, NIEUW VENTIEL, 2,3 BAR & 0 GRAM BALANS', { fs: 15.5, bg: '#182620', stroke: '#10B981', fg: '#6EE7B7' })}

            <text x="86" y="152" font-family="Inter,sans-serif" font-size="17" font-weight="900" fill="#6EE7B7">1 · STEEL BUITEN VLAK SNIJDEN</text>
            <text x="86" y="184" font-family="Inter,sans-serif" font-size="14.5" font-weight="600" fill="#CBD5E1">Patch zit binnenin al vast → buiten precies vlak met loopvlak</text>
            ${svgPill(343, 232, '✓ 0 MM UITSTEEK = GEEN TRILLING', { fs: 13.5, bg: 'rgba(16,185,129,0.22)', stroke: '#10B981', fg: '#D1FAE5' })}

            <text x="700" y="152" font-family="Inter,sans-serif" font-size="17" font-weight="900" fill="#FDE047">2 · NIEUW VENTIEL &amp; KRIJTSTREEP</text>
            <text x="700" y="184" font-family="Inter,sans-serif" font-size="14.5" font-weight="600" fill="#CBD5E1">Montagepasta op hielen (nooit kopervet!) + uitlijnen op krijt</text>
            ${svgPill(957, 372, '✓ NIEUW SNAP-IN VENTIEL GEPLAATST', { fs: 13.5, bg: 'rgba(250,204,21,0.18)', stroke: '#FACC15', fg: '#FEF08A' })}

            <text x="86" y="472" font-family="Inter,sans-serif" font-size="17" font-weight="900" fill="#6EE7B7">3 · 2,3 BAR &amp; 0 GRAM BALANCEREN</text>
            <text x="455" y="556" text-anchor="middle" font-family="Inter,sans-serif" font-size="13.5" font-weight="800" fill="#94A3B8">DIGITAAL BALANS &amp; DRUK</text>
            <text id="s7-bal-readout" x="455" y="608" text-anchor="middle" font-family="Inter,sans-serif" font-size="32" font-weight="900" fill="#4ADE80">0 g  |  0 g  ✓</text>
            <text x="455" y="652" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="800" fill="#38BDF8">Spanning: 2,3 bar</text>

            <text x="700" y="472" font-family="Inter,sans-serif" font-size="17" font-weight="900" fill="#6EE7B7">4 · LEKTEST &amp; WERKORDER GEREED</text>
            <text x="742" y="556" font-family="Inter,sans-serif" font-size="16" font-weight="800" fill="#ECFDF5">✓ Combi-prop 6 mm binnenuit gevulkaniseerd</text>
            <text x="742" y="592" font-family="Inter,sans-serif" font-size="16" font-weight="800" fill="#ECFDF5">✓ Nieuw ventiel · 2,3 bar · 0 g onbalans</text>
            <text x="742" y="628" font-family="Inter,sans-serif" font-size="16" font-weight="800" fill="#6EE7B7">✓ Lektest lekvrij → Auto veilig afgeleverd!</text>
          </g>
        </g>
      </svg>
    </div>
    <div class="stage-rail">
      ${buildRailTemplate(
        's7',
        'vulkCombi',
        'STAP B5b–B6 · DEEL B',
        'Combi-prop rollen & 0 g balanceren',
        [
          'Trek de <strong>combi-prop</strong> door en rol <strong>vanuit het midden naar buiten</strong>.',
          'Snijd de steel buiten <strong>vlak</strong> af, plaats een <strong>nieuw ventiel</strong> en monteer op het krijt.',
          'Pomp <strong>2,3 bar</strong>, balanceer op <strong>0 gram</strong> en vul de werkorder in.',
        ],
        'Vanuit het midden naar buiten rollen perst <strong>alle lucht onder de patch weg</strong>. Door het extra gewicht van de patch moet je het wiel altijd opnieuw op <strong>0 gram</strong> balanceren.',
        'Midden → buiten rollen + nieuw ventiel + 0 g balans',
        'Heen-en-weer rollen of ongebanceerd monteren',
        'green'
      )}
    </div>
  </section>`;
}

function buildMiniSummarySvgA() {
  return `<svg viewBox="0 0 760 164" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:152px;display:block">
    ${buildSharedSvgDefs('sumA')}
    <rect width="760" height="164" rx="14" fill="#141312"/>
    <rect x="40" y="34" width="318" height="36" rx="6" fill="url(#sumARubber)"/>
    <rect x="402" y="34" width="318" height="36" rx="6" fill="url(#sumARubber)"/>
    <rect x="40" y="70" width="318" height="22" fill="url(#sumACords)"/>
    <rect x="402" y="70" width="318" height="22" fill="url(#sumACords)"/>
    <rect x="40" y="92" width="318" height="24" fill="url(#sumAPly)"/>
    <rect x="402" y="92" width="318" height="24" fill="url(#sumAPly)"/>
    <rect x="40" y="116" width="318" height="18" fill="url(#sumALiner)"/>
    <rect x="402" y="116" width="318" height="18" fill="url(#sumALiner)"/>
    <rect x="364" y="22" width="14" height="114" rx="5" fill="url(#sumAButyl)"/>
    <rect x="382" y="22" width="14" height="114" rx="5" fill="url(#sumAButyl)"/>
    <ellipse cx="380" cy="144" rx="34" ry="13" fill="url(#sumAButyl)" stroke="#FDBA74" stroke-width="2"/>
    <g class="svg-hud-layer">
      ${svgPill(175, 52, '3–4 mm kraag', { fs: 13.5, bg: '#26211D', stroke: '#ED7C1A', fg: '#FDBA74' })}
      ${svgPill(575, 52, 'Borg-lus · Alleen noodhulp!', { fs: 13.5, bg: '#2A1F10', stroke: '#F59E0B', fg: '#FDE68A' })}
    </g>
  </svg>`;
}

function buildMiniSummarySvgB() {
  return `<svg viewBox="0 0 760 164" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:152px;display:block">
    ${buildSharedSvgDefs('sumB')}
    <rect width="760" height="164" rx="14" fill="#121A16"/>
    <rect x="40" y="34" width="322" height="36" rx="6" fill="url(#sumBRubber)"/>
    <rect x="398" y="34" width="322" height="36" rx="6" fill="url(#sumBRubber)"/>
    <rect x="40" y="70" width="322" height="22" fill="url(#sumBCords)"/>
    <rect x="398" y="70" width="322" height="22" fill="url(#sumBCords)"/>
    <rect x="40" y="92" width="322" height="24" fill="url(#sumBPly)"/>
    <rect x="398" y="92" width="322" height="24" fill="url(#sumBPly)"/>
    <rect x="40" y="116" width="322" height="18" fill="url(#sumBLiner)"/>
    <rect x="398" y="116" width="322" height="18" fill="url(#sumBLiner)"/>
    <rect x="366" y="34" width="28" height="106" rx="4" fill="#334155" stroke="#CBD5E1" stroke-width="1.2"/>
    <rect x="250" y="134" width="260" height="6" rx="3" fill="#ED7C1A"/>
    <path d="M242 138 Q254 154 284 154 H476 Q506 154 518 138 Z" fill="#334155" stroke="#6EE7B7" stroke-width="2"/>
    <g class="svg-hud-layer">
      ${svgPill(175, 52, 'Steel 0 mm vlak', { fs: 13.5, bg: '#142820', stroke: '#10B981', fg: '#A7F3D0' })}
      ${svgPill(575, 52, 'Patch + steel · 100% dicht', { fs: 13.5, bg: '#0E291F', stroke: '#10B981', fg: '#ECFDF5' })}
    </g>
  </svg>`;
}

function buildScene8Html() {
  return `
  <section class="scene-pane" id="sc-8">
    <style>
      .sc8-wrap {
        width: 1824px; height: 798px; display: flex; flex-direction: column;
        justify-content: space-between; gap: 18px;
      }
      .sc8-cols {
        display: grid; grid-template-columns: 1fr 1fr; gap: 24px; height: 422px;
      }
      .sc8-col {
        border-radius: 22px; padding: 24px 28px;
        background: linear-gradient(180deg, #1F1D1C 0%, #161514 100%);
        border: 2px solid rgba(255,255,255,0.14);
        display: flex; flex-direction: column; justify-content: space-between;
        overflow: hidden;
      }
      #sc8-col-a { border-color: rgba(237,124,26,0.65); }
      #sc8-col-b { border-color: rgba(16,185,129,0.65); }
      .sc8-head { display: flex; align-items: center; justify-content: space-between; }
      .sc8-title { font-size: 24px; font-weight: 900; color: #FFFFFF; }
      .sc8-tag {
        padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 800;
        letter-spacing: 0.05em; text-transform: uppercase;
      }
      .sc8-steps {
        display: grid; grid-template-columns: 1fr 1fr; gap: 10px 16px;
        font-size: 16px; font-weight: 600; color: #E2E8F0;
      }
      .sc8-steps div {
        padding: 8px 12px; border-radius: 10px; background: rgba(255,255,255,0.05);
      }
      .sc8-golden {
        height: 184px; border-radius: 20px; padding: 18px 26px;
        background: linear-gradient(180deg, #1E1C1A 0%, #161514 100%);
        border: 1.5px solid rgba(255,255,255,0.14);
        display: flex; flex-direction: column; justify-content: space-between;
        overflow: hidden;
      }
      .sc8-gk { font-size: 14px; font-weight: 900; letter-spacing: 0.07em; color: #FDBA74; text-transform: uppercase; }
      .sc8-ggrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
      .sc8-gitem {
        padding: 14px 16px; border-radius: 14px; background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.10);
      }
      .sc8-gitem strong { display: block; font-size: 16px; color: #FFFFFF; margin-bottom: 4px; }
      .sc8-gitem span { font-size: 14.5px; color: #CBD5E1; font-weight: 500; }

      .sc8-cta {
        height: 150px; border-radius: 22px; padding: 0 36px;
        background: linear-gradient(95deg, #2B1810 0%, #1F1B18 48%, #122920 100%);
        border: 2px solid #ED7C1A;
        display: flex; align-items: center; justify-content: space-between;
        box-shadow: 0 16px 40px rgba(0,0,0,0.5); overflow: hidden;
      }
      .sc8-cta-left { display: flex; flex-direction: column; gap: 6px; }
      .sc8-cta-kicker { font-size: 14px; font-weight: 900; letter-spacing: 0.08em; color: #FDBA74; text-transform: uppercase; }
      .sc8-cta-h { font-size: 30px; font-weight: 900; color: #FFFFFF; }
      .sc8-cta-btn {
        padding: 18px 32px; border-radius: 16px;
        background: linear-gradient(135deg, #ED7C1A 0%, #ED1A3B 100%);
        color: #FFFFFF; font-size: 22px; font-weight: 900; letter-spacing: 0.02em;
        box-shadow: 0 10px 28px rgba(237,124,26,0.45);
      }
    </style>
    <div class="sc8-wrap">
      <div class="sc8-cols">
        <div class="sc8-col" id="sc8-col-a">
          <div class="sc8-head">
            <div class="sc8-title">DEEL A · Noodprop (veter) onderweg</div>
            <span class="sc8-tag" style="background:rgba(237,124,26,0.22);color:#FDBA74;border:1px solid #ED7C1A">TIJDELIJK</span>
          </div>
          ${buildMiniSummarySvgA()}
          <div class="sc8-steps">
            <div><strong>1. Veilig:</strong> vest ín auto, driehoek 30–50 m</div>
            <div><strong>2. Zone:</strong> alleen loopvlak ≤ 6 mm</div>
            <div><strong>3. Plaatsen:</strong> ruimen → 2/3 → recht trekken</div>
            <div><strong>4. Afwerken:</strong> 3–4 mm kraag &amp; 2,3 bar</div>
          </div>
        </div>

        <div class="sc8-col" id="sc8-col-b">
          <div class="sc8-head">
            <div class="sc8-title">DEEL B · Combi-prop in de werkplaats</div>
            <span class="sc8-tag" style="background:rgba(16,185,129,0.22);color:#6EE7B7;border:1px solid #10B981">BLIJVEND HERSTEL</span>
          </div>
          ${buildMiniSummarySvgB()}
          <div class="sc8-steps">
            <div><strong>1. Demontage:</strong> geel krijt &amp; 0,0 bar drukloos</div>
            <div><strong>2. Keuren:</strong> kruimels/schuurring = afkeur!</div>
            <div><strong>3. Voorbereiden:</strong> 6 mm, lage toeren, MAT</div>
            <div><strong>4. Afmonteren:</strong> midden→buiten, ventiel, 0 g</div>
          </div>
        </div>
      </div>

      <div class="sc8-golden">
        <div class="sc8-gk">★ DE 4 GOUDEN WAAROM-REGELS VOOR OEFENING 3</div>
        <div class="sc8-ggrid">
          <div class="sc8-gitem"><strong>22,2 m/s &amp; Zijwang</strong><span>Driehoek op 30–50 m; wang veert een prop direct los.</span></div>
          <div class="sc8-gitem"><strong>2/3 &amp; Niet draaien</strong><span>Recht terugtrekken vormt binnenin de stevige borg-lus.</span></div>
          <div class="sc8-gitem"><strong>Lage toeren &amp; MAT</strong><span>Geen verbrand rubber, geen olie uit perslucht, geen gasbellen.</span></div>
          <div class="sc8-gitem"><strong>Midden → buiten &amp; 0 g</strong><span>Lucht onder patch wegrollen + nieuw ventiel &amp; balanceren.</span></div>
        </div>
      </div>

      <div class="sc8-cta" id="sc8-cta-card">
        <div class="sc8-cta-left">
          <div class="sc8-cta-kicker">KLAAR VOOR DE PRAKTIJKOPDRACHT · BTVMW OEFENWERKPLAATS</div>
          <div class="sc8-cta-h">Open nu Oefening 3 en voer beide reparaties zelf uit!</div>
        </div>
        <div class="sc8-cta-btn" id="sc8-cta-btn">▶ START OEFENING 3</div>
      </div>
    </div>
  </section>`;
}

module.exports = {
  buildScene5Html,
  buildScene6Html,
  buildScene7Html,
  buildScene8Html,
};
