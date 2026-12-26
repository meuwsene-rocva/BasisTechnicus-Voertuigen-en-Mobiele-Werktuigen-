'use strict';

/**
 * BTVMW Oefenwerkplaats — Band Proppen v3.0 Scenes 5..8 Fullscreen Mechanical Cinema
 * Includes direct visual transfer of Oefening-3 equipment (Bandenwisselmachine, gele Bandenspreider,
 * and the exact 4 Toolbox Trap Tools: Slijptol, Persluchtpistool, WD-40, Remmenreiniger).
 */

const {
  svgPill,
  buildSharedSvgDefs,
} = require('./scene_shell');

function buildScene5Html() {
  return `
  <section class="scene-pane" id="sc-5">
    <div class="stage-full">
      <svg viewBox="0 0 1824 810" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
        ${buildSharedSvgDefs('s5')}
        <rect width="1824" height="810" fill="url(#s5Glow)"/>
        <rect width="1824" height="810" fill="url(#s5Grid)"/>

        <!-- ==================== BEAT B1: BANDENWISSELMACHINE + GEEL KRIJT & 0,0 BAR ==================== -->
        <g id="s5-beat-wheel">
          <!-- Recognizable Blue & Red Bandenwisselmachine from Oefening 3 (x=96..412, y=156..696) -->
          <g id="s5-changer-machine">
            <ellipse cx="254" cy="686" rx="146" ry="14" fill="rgba(0,0,0,0.45)"/>
            <rect x="128" y="424" width="252" height="258" rx="12" fill="#2B5DA0" stroke="#60A5FA" stroke-width="2.5"/>
            <rect x="128" y="424" width="252" height="26" rx="6" fill="#1E3A8A"/>
            <rect x="336" y="180" width="32" height="244" fill="#475569" stroke="#94A3B8" stroke-width="1.5"/>
            <rect x="206" y="180" width="162" height="26" rx="6" fill="#475569" stroke="#94A3B8" stroke-width="1.5"/>
            <rect x="218" y="206" width="18" height="142" fill="url(#s5Steel)"/>
            <polygon points="208,348 246,348 236,374 218,374" fill="#1E293B" stroke="#CBD5E1" stroke-width="1.5"/>
            <ellipse cx="254" cy="414" rx="134" ry="22" fill="#ED1A3B" stroke="#FCA5A5" stroke-width="2"/>
            <rect x="164" y="662" width="36" height="16" rx="4" fill="#0F172A"/>
            <rect x="218" y="662" width="36" height="16" rx="4" fill="#0F172A"/>
            <rect x="272" y="662" width="36" height="16" rx="4" fill="#0F172A"/>
          </g>

          <!-- Center 5-Spoke Alloy Wheel (cx=790, cy=454, r=244) -->
          <circle cx="790" cy="454" r="246" fill="#18191C" stroke="#334155" stroke-width="4"/>
          <circle cx="790" cy="454" r="230" fill="none" stroke="#2B2F37" stroke-width="14" stroke-dasharray="24 12"/>
          <circle cx="790" cy="454" r="160" fill="#CBD5E1" stroke="#64748B" stroke-width="4"/>
          <circle cx="790" cy="454" r="136" fill="#1E293B"/>
          <g fill="url(#s5Steel)" stroke="#64748B" stroke-width="1.3">
            <polygon points="774,454 806,454 818,320 762,320"/>
            <polygon points="774,454 806,454 818,320 762,320" transform="rotate(72 790 454)"/>
            <polygon points="774,454 806,454 818,320 762,320" transform="rotate(144 790 454)"/>
            <polygon points="774,454 806,454 818,320 762,320" transform="rotate(216 790 454)"/>
            <polygon points="774,454 806,454 818,320 762,320" transform="rotate(288 790 454)"/>
          </g>
          <circle cx="790" cy="454" r="36" fill="#475569" stroke="#E2E8F0" stroke-width="2.5"/>

          <!-- Valve stem + yellow bandenkrijt stripe -->
          <rect x="783" y="282" width="14" height="36" rx="4" fill="#1E293B" stroke="#94A3B8" stroke-width="1.5"/>
          <rect x="785" y="272" width="10" height="12" rx="2" fill="#FACC15"/>
          <path id="s5-chalk-mark" d="M748 258 Q790 250 832 258" fill="none" stroke="#FACC15" stroke-width="10" stroke-linecap="round"/>

          <!-- Animated Chalk Stick & Red Valve-Core Tool (corridor x=620..980, y=130..274 — ZERO text here!) -->
          <g id="s5-chalk-tool">
            <g transform="translate(665, 180) rotate(28)">
              <rect x="0" y="0" width="82" height="24" rx="6" fill="#FACC15" stroke="#A16207" stroke-width="2"/>
              <polygon points="82,0 104,12 82,24" fill="#FEF9C3" stroke="#A16207" stroke-width="1.5"/>
            </g>
          </g>
          <g id="s5-core-tool">
            <rect x="862" y="160" width="90" height="26" rx="11" fill="#ED1A3B" stroke="#FCA5A5" stroke-width="2"/>
            <rect x="804" y="169" width="60" height="8" rx="3" fill="url(#s5Steel)"/>
            <path id="s5-air-plume" d="M790 264 L770 198 M790 264 L790 186 M790 264 L810 200" stroke="#38BDF8" stroke-width="4" stroke-dasharray="9 6" stroke-linecap="round"/>
          </g>

          <!-- Right Clean Telemetry Panel (x=1150..1744, y=116..706) -->
          <rect x="1150" y="116" width="594" height="590" rx="24" fill="#1A1918" stroke="rgba(16,185,129,0.45)" stroke-width="2.2"/>
          <rect x="1206" y="286" width="482" height="26" rx="13" fill="#27272A"/>
          <rect id="s5-bar-fill" x="1206" y="286" width="46" height="26" rx="13" fill="#10B981"/>
          <rect x="1206" y="438" width="482" height="216" rx="18" fill="#141312" stroke="rgba(250,204,21,0.45)" stroke-width="1.8"/>

          <g class="svg-hud-layer">
            ${svgPill(420, 56, 'DEEL B · WERKPLAATS: MARKEREN & DRUKLOOS MAKEN', { fs: 17, bg: '#16261F', stroke: '#10B981', fg: '#6EE7B7' })}
            ${svgPill(254, 738, 'Pas op 0,0 bar op de machine!', { fs: 15.5, bg: '#1A1F28', stroke: '#60A5FA', fg: '#DBEAFE' })}
            <text x="1447" y="180" text-anchor="middle" font-family="Inter,sans-serif" font-size="17" font-weight="800" fill="#94A3B8">VENTIELKERN ERUIT</text>
            <text id="s5-bar-txt" x="1447" y="254" text-anchor="middle" font-family="Inter,sans-serif" font-size="50" font-weight="900" fill="#6EE7B7">0,0 bar · DRUKLOOS</text>
            <text x="1447" y="362" text-anchor="middle" font-family="Inter,sans-serif" font-size="17" font-weight="700" fill="#CBD5E1">Drukloos demonteren voorkomt gevaar op de hiel</text>

            <text x="1447" y="492" text-anchor="middle" font-family="Inter,sans-serif" font-size="20" font-weight="900" fill="#FDE047">GEEL KRIJT BIJ VENTIEL</text>
            <text x="1447" y="536" text-anchor="middle" font-family="Inter,sans-serif" font-size="17" font-weight="600" fill="#E2E8F0">Band komt straks op exact dezelfde plek terug</text>
            ${svgPill(1447, 602, '✓ BEHOUDT BESTAANDE BALANS', { fs: 16.5, bg: '#282210', stroke: '#FACC15', fg: '#FEF08A' })}
          </g>
        </g>

        <!-- ==================== BEAT B2: 50/50 YELLOW BANDENSPREIDER INSPECTION ==================== -->
        <g id="s5-beat-split" style="display:none">
          <!-- Left: GAVE INNER LINER -->
          <rect x="64" y="114" width="812" height="624" rx="24" fill="#12221C" stroke="#10B981" stroke-width="3.2"/>
          <!-- Yellow spreader frame matching ex3-band-proppen.js! -->
          <path d="M210 620 L156 480 L156 236 M730 620 L784 480 L784 236" stroke="#D4A800" stroke-width="14" fill="none" stroke-linejoin="round"/>
          <ellipse cx="470" cy="426" rx="276" ry="188" fill="#2A2D34" stroke="#64748B" stroke-width="7"/>
          <ellipse cx="470" cy="426" rx="218" ry="144" fill="url(#s5Liner)"/>
          <circle cx="470" cy="426" r="11" fill="#0F172A" stroke="#6EE7B7" stroke-width="3.5"/>
          <rect x="172" y="406" width="42" height="40" rx="8" fill="#FACC15" stroke="#A16207" stroke-width="2"/>
          <rect x="726" y="406" width="42" height="40" rx="8" fill="#FACC15" stroke="#A16207" stroke-width="2"/>

          <!-- Right: RUBBERKRUIMELS OF DONKERE SCHUURRING = DIRECT AFKEUREN! -->
          <rect id="s5-reject-card" x="948" y="114" width="812" height="624" rx="24" fill="#261317" stroke="#ED1A3B" stroke-width="3.2"/>
          <path d="M1094 620 L1040 480 L1040 236 M1614 620 L1668 480 L1668 236" stroke="#D4A800" stroke-width="14" fill="none" stroke-linejoin="round"/>
          <ellipse cx="1354" cy="426" rx="276" ry="188" fill="#2A2D34" stroke="#64748B" stroke-width="7"/>
          <ellipse cx="1354" cy="426" rx="218" ry="144" fill="url(#s5Liner)"/>
          <!-- Dark heat abrasion schuurring + crumbs -->
          <ellipse cx="1354" cy="426" rx="176" ry="110" fill="none" stroke="#101012" stroke-width="26" stroke-dasharray="40 12"/>
          <ellipse cx="1354" cy="426" rx="176" ry="110" fill="none" stroke="#EF4444" stroke-width="3" stroke-dasharray="12 8"/>
          <g fill="#09090B" stroke="#F87171" stroke-width="1.3">
            <circle cx="1290" cy="468" r="9"/><circle cx="1318" cy="486" r="11"/><circle cx="1352" cy="494" r="8"/>
            <circle cx="1388" cy="480" r="10"/><circle cx="1418" cy="460" r="8.5"/><circle cx="1338" cy="462" r="7.5"/>
          </g>
          <path d="M1275 368 L1325 348 M1382 350 L1432 372" stroke="#FDBA74" stroke-width="3.5" stroke-linecap="round"/>
          <rect x="1056" y="406" width="42" height="40" rx="8" fill="#FACC15" stroke="#A16207" stroke-width="2"/>
          <rect x="1610" y="406" width="42" height="40" rx="8" fill="#FACC15" stroke="#A16207" stroke-width="2"/>

          <g class="svg-hud-layer">
            ${svgPill(912, 56, 'BINNENZIJDE (INNER LINER) IN BANDENSPREIDER KEUREN', { fs: 18, bg: '#1A1F28', stroke: '#10B981', fg: '#A7F3D0' })}
            ${svgPill(470, 174, '✓ GLAD & GAAF (GAT ≤ 6 MM)', { fs: 18, bg: '#0E291F', stroke: '#10B981', fg: '#ECFDF5' })}
            ${svgPill(470, 678, '✓ Karkas intact → Veilig herstellen!', { fs: 17, bg: '#0E291F', stroke: '#10B981', fg: '#A7F3D0' })}

            ${svgPill(1354, 174, '✕ KRUIMELS OF DONKERE SCHUURRING', { fs: 18, bg: '#3B1219', stroke: '#ED1A3B', fg: '#FFE4E6' })}
            ${svgPill(1354, 678, '✕ Karkas kapot gereden → METEEN AFKEUREN!', { fs: 17, bg: '#3B1219', stroke: '#ED1A3B', fg: '#FECDD3' })}
          </g>
        </g>
      </svg>
    </div>
  </section>`;
}

function buildScene6Html() {
  return `
  <section class="scene-pane" id="sc-6">
    <div class="stage-full">
      <svg viewBox="0 0 1824 810" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
        ${buildSharedSvgDefs('s6')}
        <rect width="1824" height="810" fill="url(#s6Glow)"/>
        <rect width="1824" height="810" fill="url(#s6Grid)"/>

        <!-- Left Inner Liner Workbench (x=60..916, y=104..744, center 488,430) -->
        <rect x="60" y="104" width="856" height="640" rx="24" fill="#1B1E23" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>
        <circle cx="488" cy="434" r="236" fill="url(#s6Liner)" stroke="#475569" stroke-width="3.5"/>
        <circle id="s6-buff-zone" cx="488" cy="434" r="134" fill="url(#s6Buff)" stroke="#94A3B8" stroke-width="2.2" stroke-dasharray="9 6"/>
        <circle id="s6-matte-glue" cx="488" cy="434" r="118" fill="rgba(234,179,8,0.18)" stroke="rgba(250,204,21,0.48)" stroke-width="2.2" opacity="0"/>

        <!-- Specular Wet-Gloss Reflection + Evaporating Solvent Wisps -->
        <g id="s6-wet-gloss" style="display:none">
          <ellipse cx="458" cy="400" rx="82" ry="44" fill="rgba(255,255,255,0.48)" transform="rotate(-18 458 400)"/>
          <ellipse cx="526" cy="466" rx="48" ry="22" fill="rgba(254,240,138,0.36)" transform="rotate(-18 526 466)"/>
          <path d="M438 334 C428 298 448 278 438 248" fill="none" stroke="#BAE6FD" stroke-width="3.5" stroke-dasharray="6 6" stroke-linecap="round"/>
          <path d="M488 324 C478 288 498 268 488 238" fill="none" stroke="#E0F2FE" stroke-width="4" stroke-dasharray="6 6" stroke-linecap="round"/>
          <path d="M536 334 C526 298 546 278 536 248" fill="none" stroke="#BAE6FD" stroke-width="3.5" stroke-dasharray="6 6" stroke-linecap="round"/>
        </g>

        <circle cx="488" cy="434" r="14" fill="#090D16" stroke="#CBD5E1" stroke-width="2.5"/>

        <g id="s6-dust-dots" fill="#0F172A">
          <circle cx="420" cy="388" r="5"/><circle cx="552" cy="404" r="5.5"/><circle cx="442" cy="494" r="5"/>
          <circle cx="536" cy="482" r="4.5"/><circle cx="406" cy="452" r="4.5"/><circle cx="564" cy="446" r="5"/>
        </g>

        <!-- Animated Tools strictly inside x=330..780, y=240..575 -->
        <g id="s6-drill">
          <rect x="492" y="427" width="104" height="14" rx="4" fill="url(#s6Steel)" stroke="#475569"/>
          <rect x="596" y="402" width="146" height="64" rx="15" fill="#16A34A" stroke="#86EFAC" stroke-width="2.2"/>
        </g>
        <g id="s6-buffer" style="display:none">
          <ellipse cx="514" cy="434" rx="30" ry="60" fill="#A16207" stroke="#FDE047" stroke-width="2.2"/>
          <rect x="544" y="421" width="54" height="26" rx="4" fill="url(#s6Steel)"/>
          <rect x="598" y="406" width="136" height="56" rx="14" fill="#475569" stroke="#CBD5E1" stroke-width="2"/>
        </g>
        <g id="s6-clean-tools" style="display:none">
          <!-- Workshop Vacuum Crevice Nozzle + Ribbed Suction Hose -->
          <path d="M648 312 Q696 286 728 294" fill="none" stroke="#1E293B" stroke-width="24" stroke-linecap="round"/>
          <path d="M648 312 Q696 286 728 294" fill="none" stroke="#475569" stroke-width="20" stroke-dasharray="6 7" stroke-linecap="round"/>
          <polygon points="498,420 518,396 638,302 666,334 536,442" fill="#FACC15" stroke="#A16207" stroke-width="2.2" stroke-linejoin="round"/>
          <polygon points="494,424 516,398 526,408 504,434" fill="#1E293B" stroke="#94A3B8" stroke-width="1.5"/>
          <!-- Lint-free cloth + Voorreiniger bottle -->
          <rect x="536" y="472" width="54" height="44" rx="10" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2" transform="rotate(-12 563 494)"/>
          <rect x="598" y="454" width="28" height="16" rx="4" fill="#E2E8F0" stroke="#64748B" stroke-width="1.5"/>
          <rect x="576" y="468" width="72" height="104" rx="13" fill="#1D4ED8" stroke="#93C5FD" stroke-width="2.2"/>
          <rect x="578" y="498" width="68" height="34" fill="#F8FAFC"/>
          <rect x="588" y="510" width="48" height="10" rx="4" fill="#2563EB"/>
        </g>

        <!-- Right Column: Recognizable Oefening-3 Toolbox (4 Good Tools vs 4 Trap Tools + Animated Wet Gas-Blister Demo!) -->
        <!-- Top Box (x=956..1764, y=104..316): ✓ JUISTE GEREEDSCHAP IN OEFENING 3 -->
        <rect id="s6-good-box" x="956" y="104" width="808" height="212" rx="22" fill="#12231C" stroke="#10B981" stroke-width="2.5"/>
        <!-- 4 Authentic Tool Tiles -->
        <rect x="984" y="168" width="176" height="122" rx="14" fill="#182F25" stroke="#10B981" stroke-width="1.6"/>
        <path d="M1022 198 H1072 L1068 232 H1052 L1054 212 H1022 Z" fill="#16A34A"/>
        <rect x="1072" y="201" width="44" height="6" fill="#E2E8F0"/>

        <rect x="1176" y="168" width="176" height="122" rx="14" fill="#182F25" stroke="#10B981" stroke-width="1.6"/>
        <rect x="1208" y="204" width="58" height="16" rx="7" fill="#94A3B8"/>
        <ellipse cx="1286" cy="212" rx="12" ry="26" fill="#A16207" stroke="#FDE047" stroke-width="1.5"/>

        <rect x="1368" y="168" width="176" height="122" rx="14" fill="#182F25" stroke="#10B981" stroke-width="1.6"/>
        <rect x="1420" y="190" width="46" height="46" rx="10" fill="#FACC15" stroke="#A16207" stroke-width="1.5"/>
        <path d="M1466 202 Q1492 198 1492 232" fill="none" stroke="#94A3B8" stroke-width="6"/>

        <rect x="1560" y="168" width="176" height="122" rx="14" fill="#182F25" stroke="#10B981" stroke-width="1.6"/>
        <rect x="1630" y="188" width="36" height="50" rx="7" fill="#E2E8F0"/>
        <rect x="1630" y="204" width="36" height="18" fill="#2563EB"/>

        <!-- Middle Box (x=956..1764, y=336..548): ✕ VALSTRIKKEN IN OEFENING 3 (NIET KIEZEN!) -->
        <rect id="s6-trap-box" x="956" y="336" width="808" height="212" rx="22" fill="#261317" stroke="#ED1A3B" stroke-width="2.5"/>
        <!-- 4 Authentic Trap Tool Tiles (Slijptol, Perslucht, WD-40, Remmenreiniger) -->
        <rect x="984" y="400" width="176" height="124" rx="14" fill="#33171D" stroke="#ED1A3B" stroke-width="1.8"/>
        <rect x="1016" y="424" width="66" height="22" rx="9" fill="#1D4ED8"/>
        <ellipse cx="1096" cy="448" rx="28" ry="8" fill="#94A3B8"/>

        <rect x="1176" y="400" width="176" height="124" rx="14" fill="#33171D" stroke="#ED1A3B" stroke-width="1.8"/>
        <path d="M1222 424 H1290 V434 H1246 L1238 462 H1222 Z" fill="#2563EB"/>
        <rect x="1290" y="426" width="22" height="5" fill="#E2E8F0"/>

        <rect x="1368" y="400" width="176" height="124" rx="14" fill="#33171D" stroke="#ED1A3B" stroke-width="1.8"/>
        <rect x="1438" y="416" width="36" height="50" rx="7" fill="#1D4ED8"/>
        <rect x="1438" y="432" width="36" height="16" fill="#FACC15"/>

        <rect x="1560" y="400" width="176" height="124" rx="14" fill="#33171D" stroke="#ED1A3B" stroke-width="1.8"/>
        <rect x="1630" y="416" width="36" height="50" rx="7" fill="#ED1A3B"/>
        <rect x="1630" y="432" width="36" height="16" fill="#111827"/>

        <!-- Bottom Box (x=956..1764, y=568..744): Animated Wet-Glue Gas Blister Demo vs 100% MAT -->
        <rect id="s6-mat-box" x="956" y="568" width="808" height="176" rx="22" fill="#1F1C14" stroke="rgba(250,204,21,0.45)" stroke-width="2.2"/>
        <!-- Animated gas blisters swelling under a wet patch -->
        <rect x="1002" y="666" width="270" height="22" rx="6" fill="#383B42"/>
        <path d="M1032 666 Q1137 642 1242 666" fill="#475569" stroke="#ED1A3B" stroke-width="2.5"/>
        <g id="s6-gas-blisters">
          <circle cx="1095" cy="660" r="10" fill="#FACC15" opacity="0.85"/>
          <circle cx="1137" cy="656" r="13" fill="#FEF08A" opacity="0.9"/>
          <circle cx="1180" cy="660" r="9.5" fill="#FACC15" opacity="0.85"/>
        </g>
        <!-- Flat bonded MAT patch on right -->
        <rect x="1430" y="666" width="270" height="22" rx="6" fill="#383B42"/>
        <rect x="1456" y="656" width="218" height="10" rx="4" fill="#334155" stroke="#10B981" stroke-width="2.5"/>

        <g class="svg-hud-layer">
          ${svgPill(488, 54, 'DEEL B · VOORBEREIDEN & VALSTRIKKEN IN DE OEFENING', { fs: 17, bg: '#16261F', stroke: '#10B981', fg: '#6EE7B7' })}
          ${svgPill(488, 696, '6 mm boren → Lage toeren ruwen → Zuigen → 100% MAT', { fs: 16, bg: '#11221B', stroke: '#10B981', fg: '#ECFDF5' })}

          <text x="986" y="146" font-family="Inter,sans-serif" font-size="17" font-weight="900" fill="#6EE7B7">✓ WEL KIEZEN IN OEFENING 3</text>
          <text x="1072" y="272" text-anchor="middle" font-family="Inter,sans-serif" font-size="14.5" font-weight="800" fill="#ECFDF5">Boor 6 mm</text>
          <text x="1264" y="272" text-anchor="middle" font-family="Inter,sans-serif" font-size="14.5" font-weight="800" fill="#ECFDF5">Lage toeren</text>
          <text x="1456" y="272" text-anchor="middle" font-family="Inter,sans-serif" font-size="14.5" font-weight="800" fill="#ECFDF5">Stofzuiger</text>
          <text x="1648" y="272" text-anchor="middle" font-family="Inter,sans-serif" font-size="14.5" font-weight="800" fill="#ECFDF5">Voorreiniger</text>

          <text x="986" y="378" font-family="Inter,sans-serif" font-size="17" font-weight="900" fill="#FCA5A5">✕ VALSTRIKKEN — NOOIT GEBRUIKEN!</text>
          <text x="1072" y="502" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="800" fill="#FECDD3">✕ Slijptol (verbrandt)</text>
          <text x="1264" y="502" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="800" fill="#FECDD3">✕ Perslucht (olie)</text>
          <text x="1456" y="502" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="800" fill="#FECDD3">✕ WD-40 (vet!)</text>
          <text x="1648" y="502" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="800" fill="#FECDD3">✕ Remmenreiniger</text>

          <text x="1137" y="612" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="900" fill="#FCA5A5">✕ NAT PLAKKEN = GASBELLEN</text>
          <text x="1565" y="612" text-anchor="middle" font-family="Inter,sans-serif" font-size="16" font-weight="900" fill="#FDE047">✓ WACHT TOT 100% MAT</text>
        </g>
      </svg>
    </div>
  </section>`;
}

function buildScene7Html() {
  return `
  <section class="scene-pane" id="sc-7">
    <div class="stage-full">
      <svg viewBox="0 0 1824 810" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">
        ${buildSharedSvgDefs('s7')}
        <rect width="1824" height="810" fill="url(#s7Glow)"/>
        <rect width="1824" height="810" fill="url(#s7Grid)"/>

        <!-- ==================== BEAT B5b: FULLSCREEN COMBI-PROP & DRUKROLLER MIDDEN -> BUITEN ==================== -->
        <g id="s7-beat-combi">
          <!-- Huge Cross-Section x=140..1260, Inner Liner on TOP (y=310..360), Loopvlak at BOTTOM (y=486..610), CX=700 -->
          <rect x="140" y="310" width="536" height="50" fill="url(#s7Liner)" stroke="#64748B"/>
          <rect x="724" y="310" width="536" height="50" fill="url(#s7Liner)" stroke="#64748B"/>
          <rect x="140" y="360" width="536" height="68" fill="url(#s7Ply)" stroke="#92400E"/>
          <rect x="724" y="360" width="536" height="68" fill="url(#s7Ply)" stroke="#92400E"/>
          <rect x="140" y="428" width="536" height="58" fill="url(#s7Cords)" stroke="#64748B"/>
          <rect x="724" y="428" width="536" height="58" fill="url(#s7Cords)" stroke="#64748B"/>
          <rect x="140" y="486" width="536" height="122" rx="12" fill="url(#s7Rubber)" stroke="#475569"/>
          <rect x="724" y="486" width="536" height="122" rx="12" fill="url(#s7Rubber)" stroke="#475569"/>

          <!-- Combi-prop (x=460..940, y=280..704) -->
          <g id="s7-combiprop">
            <rect x="476" y="302" width="448" height="9" rx="4" fill="#ED7C1A"/>
            <path d="M460 304 Q478 278 524 278 H876 Q922 278 940 304 Z" fill="#334155" stroke="#94A3B8" stroke-width="2.2"/>
            <rect x="678" y="288" width="44" height="370" rx="8" fill="#334155" stroke="#CBD5E1" stroke-width="1.6"/>
            <rect x="695" y="658" width="10" height="46" rx="2" fill="url(#s7Steel)"/>
          </g>

          <!-- Trapped air micro-bubbles squeezed outward -->
          <g id="s7-trapped-air">
            <circle id="s7-bub-l1" cx="610" cy="304" r="8" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.6"/>
            <circle id="s7-bub-l2" cx="556" cy="304" r="6.5" fill="#7DD3FC"/>
            <circle id="s7-bub-r1" cx="790" cy="304" r="8" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.6"/>
            <circle id="s7-bub-r2" cx="844" cy="304" r="6.5" fill="#7DD3FC"/>
          </g>

          <!-- Center-outward roll arrows inside Karkas band -->
          <g id="s7-roll-arrows">
            <path d="M645 394 H485 M508 378 L480 394 L508 410" fill="none" stroke="#6EE7B7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M755 394 H915 M892 378 L920 394 L892 410" fill="none" stroke="#6EE7B7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>

          <!-- Animated Toothed Drukroller (corridor x=460..940, y=134..284 — ZERO text here!) -->
          <g id="s7-roller">
            <rect x="684" y="138" width="32" height="80" rx="11" fill="#ED1A3B" stroke="#FCA5A5" stroke-width="2"/>
            <rect x="694" y="218" width="12" height="34" fill="url(#s7Steel)"/>
            <circle cx="700" cy="260" r="26" fill="url(#s7Steel)" stroke="#334155" stroke-width="3" stroke-dasharray="6 4"/>
            <circle cx="700" cy="260" r="8" fill="#1E293B"/>
          </g>

          <!-- Right Visual Seal Card (x=1316..1756, y=126..696) -->
          <rect x="1316" y="126" width="440" height="570" rx="24" fill="#13231D" stroke="#10B981" stroke-width="2.5"/>

          <g class="svg-hud-layer">
            ${svgPill(540, 56, 'FASE 4 · COMBI-PROP & DRUKROLLER MIDDEN → BUITEN', { fs: 17.5, bg: '#16261F', stroke: '#10B981', fg: '#6EE7B7' })}
            ${svgPill(280, 335, 'Inner liner + patch', { fs: 16, bg: '#1E242B', stroke: '#94A3B8', fg: '#E2E8F0' })}
            ${svgPill(280, 546, 'Loopvlak (buiten)', { fs: 16, bg: '#1A1F28', stroke: '#64748B', fg: '#F8FAFC' })}
            ${svgPill(700, 748, '✓ Steel dicht kanaal tegen roest · Patch dicht binnenzijde 100% luchtdicht', { fs: 16.5, bg: '#0E291F', stroke: '#10B981', fg: '#ECFDF5' })}

            <text x="1536" y="196" text-anchor="middle" font-family="Inter,sans-serif" font-size="21" font-weight="900" fill="#6EE7B7">MIDDEN → BUITEN</text>
            <text x="1536" y="256" text-anchor="middle" font-family="Inter,sans-serif" font-size="18" font-weight="700" fill="#F8FAFC">Perst alle luchtbelletjes</text>
            <text x="1536" y="288" text-anchor="middle" font-family="Inter,sans-serif" font-size="18" font-weight="700" fill="#F8FAFC">onder de patch weg!</text>
            ${svgPill(1536, 404, '✓ STEEL = GEEN VOCHT / ROEST', { fs: 16, bg: '#0E291F', stroke: '#10B981', fg: '#A7F3D0' })}
            ${svgPill(1536, 476, '✓ PATCH = BLIJVEND LUCHTDICHT', { fs: 16, bg: '#0E291F', stroke: '#10B981', fg: '#A7F3D0' })}
            ${svgPill(1536, 616, 'BLIJVENDE VAKREPARATIE ✓', { fs: 17, bg: '#10B981', stroke: '#A7F3D0', fg: '#052E16' })}
          </g>
        </g>

        <!-- ==================== BEAT B6: UN-RUSHED 2-ROW SPOTLIGHTED FINISHING SEQUENCE ==================== -->
        <g id="s7-beat-finish" style="display:none">
          <!-- Top Row (Cue s7_c2): Bay 1 Vlak snijden & Bay 2 Nieuw ventiel + montagepasta op krijt -->
          <g id="s7-row-top">
            <rect id="s7-bay-1" x="64" y="110" width="820" height="310" rx="22" fill="#181C22" stroke="#10B981" stroke-width="2.8"/>
            <rect x="154" y="288" width="640" height="84" rx="12" fill="url(#s7Rubber)" stroke="#64748B" stroke-width="1.6"/>
            <rect x="454" y="288" width="40" height="84" fill="#334155" stroke="#10B981" stroke-width="2.2"/>
            <line x1="340" y1="286" x2="608" y2="286" stroke="#6EE7B7" stroke-width="3.5" stroke-dasharray="8 6"/>

            <rect id="s7-bay-2" x="940" y="110" width="820" height="310" rx="22" fill="#181C22" stroke="#10B981" stroke-width="2.8"/>
            <path d="M1080 356 Q1350 264 1620 356" fill="none" stroke="#CBD5E1" stroke-width="20" stroke-linecap="round"/>
            <path d="M1050 330 Q1350 232 1650 330" fill="none" stroke="#262930" stroke-width="28" stroke-linecap="round"/>
            <rect x="1341" y="226" width="18" height="62" rx="5" fill="#111827" stroke="#E2E8F0" stroke-width="2"/>
            <rect x="1343" y="210" width="14" height="16" rx="3" fill="#FACC15"/>
            <path d="M1308 260 Q1350 250 1392 260" fill="none" stroke="#FACC15" stroke-width="9" stroke-linecap="round"/>
          </g>

          <!-- Bottom Row (Cue s7_c3): Bay 3 2,3 bar & 0 g Balancer + Bay 4 Werkorder -->
          <g id="s7-row-bot">
            <rect id="s7-bay-3" x="64" y="446" width="820" height="310" rx="22" fill="#181C22" stroke="#10B981" stroke-width="2.8"/>
            <g id="s7-spin-wheel">
              <circle cx="236" cy="630" r="74" fill="#18191C" stroke="#475569" stroke-width="4.5"/>
              <circle cx="236" cy="630" r="46" fill="#CBD5E1" stroke="#64748B" stroke-width="2.5"/>
              <line x1="236" y1="584" x2="236" y2="676" stroke="#334155" stroke-width="7"/>
              <line x1="190" y1="630" x2="282" y2="630" stroke="#334155" stroke-width="7"/>
              <circle cx="236" cy="630" r="14" fill="#ED7C1A"/>
            </g>
            <rect x="380" y="526" width="450" height="180" rx="18" fill="#0F172A" stroke="#334155" stroke-width="2.2"/>

            <rect id="s7-bay-4" x="940" y="446" width="820" height="310" rx="22" fill="#13231D" stroke="#10B981" stroke-width="2.8"/>
            <rect x="996" y="532" width="708" height="184" rx="16" fill="#0E1A15" stroke="rgba(16,185,129,0.45)" stroke-width="1.8"/>
          </g>

          <g class="svg-hud-layer">
            ${svgPill(912, 54, 'FASE 4 · VAKKUNDIG AFMONTEREN, 2,3 BAR & 0 GRAM BALANCEREN', { fs: 17.5, bg: '#16261F', stroke: '#10B981', fg: '#6EE7B7' })}

            <text x="104" y="162" font-family="Inter,sans-serif" font-size="20" font-weight="900" fill="#6EE7B7">1 · STEEL BUITEN 0 MM VLAK SNIJDEN</text>
            ${svgPill(474, 232, '✓ Patch houdt binnenin al vast', { fs: 15.5, bg: '#0E291F', stroke: '#10B981', fg: '#ECFDF5' })}

            <text x="980" y="162" font-family="Inter,sans-serif" font-size="20" font-weight="900" fill="#FDE047">2 · NIEUW VENTIEL &amp; MONTAGEPASTA OP KRIJT</text>
            ${svgPill(1350, 386, '✓ Montagepasta (✕ nooit kopervet!)', { fs: 15.5, bg: '#282210', stroke: '#FACC15', fg: '#FEF08A' })}

            <text x="104" y="498" font-family="Inter,sans-serif" font-size="20" font-weight="900" fill="#6EE7B7">3 · 2,3 BAR &amp; OP 0 GRAM BALANCEREN</text>
            <text id="s7-bal-readout" x="605" y="610" text-anchor="middle" font-family="Inter,sans-serif" font-size="42" font-weight="900" fill="#4ADE80">0 g  |  0 g  ✓</text>
            <text x="605" y="666" text-anchor="middle" font-family="Inter,sans-serif" font-size="20" font-weight="800" fill="#38BDF8">Spanning: 2,3 bar</text>

            <text x="980" y="498" font-family="Inter,sans-serif" font-size="20" font-weight="900" fill="#6EE7B7">4 · LEKTEST &amp; WERKORDER AFGEROND</text>
            <text x="1036" y="588" font-family="Inter,sans-serif" font-size="19" font-weight="800" fill="#ECFDF5">✓ Combi-prop binnenuit gevulkaniseerd</text>
            <text x="1036" y="632" font-family="Inter,sans-serif" font-size="19" font-weight="800" fill="#ECFDF5">✓ Nieuw ventiel · 2,3 bar · 0 g onbalans</text>
            <text x="1036" y="676" font-family="Inter,sans-serif" font-size="19" font-weight="800" fill="#6EE7B7">✓ Lekvrij → Klaar voor aflevering!</text>
          </g>
        </g>
      </svg>
    </div>
  </section>`;
}

function buildMiniSummarySvgA() {
  return `<svg viewBox="0 0 780 180" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:172px;display:block">
    ${buildSharedSvgDefs('sumA')}
    <rect width="780" height="180" rx="16" fill="#141312"/>
    <rect x="40" y="38" width="328" height="40" rx="6" fill="url(#sumARubber)"/>
    <rect x="412" y="38" width="328" height="40" rx="6" fill="url(#sumARubber)"/>
    <rect x="40" y="78" width="328" height="24" fill="url(#sumACords)"/>
    <rect x="412" y="78" width="328" height="24" fill="url(#sumACords)"/>
    <rect x="40" y="102" width="328" height="26" fill="url(#sumAPly)"/>
    <rect x="412" y="102" width="328" height="26" fill="url(#sumAPly)"/>
    <rect x="40" y="128" width="328" height="20" fill="url(#sumALiner)"/>
    <rect x="412" y="128" width="328" height="20" fill="url(#sumALiner)"/>
    <rect x="374" y="24" width="14" height="124" rx="5" fill="url(#sumAButyl)"/>
    <rect x="392" y="24" width="14" height="124" rx="5" fill="url(#sumAButyl)"/>
    <ellipse cx="390" cy="158" rx="38" ry="14" fill="url(#sumAButyl)" stroke="#FDBA74" stroke-width="2.2"/>
    <g class="svg-hud-layer">
      ${svgPill(185, 58, '3–4 mm kraag', { fs: 14.5, bg: '#26211D', stroke: '#ED7C1A', fg: '#FDBA74' })}
      ${svgPill(590, 58, 'Borg-lus · Alleen noodhulp!', { fs: 14.5, bg: '#2A1F10', stroke: '#F59E0B', fg: '#FDE68A' })}
    </g>
  </svg>`;
}

function buildMiniSummarySvgB() {
  return `<svg viewBox="0 0 780 180" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:172px;display:block">
    ${buildSharedSvgDefs('sumB')}
    <rect width="780" height="180" rx="16" fill="#111A16"/>
    <rect x="40" y="38" width="332" height="40" rx="6" fill="url(#sumBRubber)"/>
    <rect x="408" y="38" width="332" height="40" rx="6" fill="url(#sumBRubber)"/>
    <rect x="40" y="78" width="332" height="24" fill="url(#sumBCords)"/>
    <rect x="408" y="78" width="332" height="24" fill="url(#sumBCords)"/>
    <rect x="40" y="102" width="332" height="26" fill="url(#sumBPly)"/>
    <rect x="408" y="102" width="332" height="26" fill="url(#sumBPly)"/>
    <rect x="40" y="128" width="332" height="20" fill="url(#sumBLiner)"/>
    <rect x="408" y="128" width="332" height="20" fill="url(#sumBLiner)"/>
    <rect x="376" y="38" width="28" height="114" rx="4" fill="#334155" stroke="#CBD5E1" stroke-width="1.4"/>
    <rect x="256" y="148" width="268" height="7" rx="3" fill="#ED7C1A"/>
    <path d="M248 152 Q260 168 292 168 H488 Q520 168 532 152 Z" fill="#334155" stroke="#6EE7B7" stroke-width="2.2"/>
    <g class="svg-hud-layer">
      ${svgPill(185, 58, 'Steel 0 mm vlak', { fs: 14.5, bg: '#142820', stroke: '#10B981', fg: '#A7F3D0' })}
      ${svgPill(590, 58, 'Patch + steel · 100% dicht', { fs: 14.5, bg: '#0E291F', stroke: '#10B981', fg: '#ECFDF5' })}
    </g>
  </svg>`;
}

function buildScene8Html() {
  return `
  <section class="scene-pane" id="sc-8">
    <style>
      .sc8-wrap {
        width: 1824px; height: 810px; display: flex; flex-direction: column;
        justify-content: space-between; gap: 20px;
      }
      .sc8-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; height: 428px; }
      .sc8-col {
        border-radius: 24px; padding: 26px 30px;
        background: linear-gradient(180deg, #1F1D1C 0%, #161514 100%);
        border: 2px solid rgba(255,255,255,0.14);
        display: flex; flex-direction: column; justify-content: space-between; overflow: hidden;
      }
      #sc8-col-a { border-color: rgba(237,124,26,0.70); }
      #sc8-col-b { border-color: rgba(16,185,129,0.70); }
      .sc8-head { display: flex; align-items: center; justify-content: space-between; }
      .sc8-title { font-size: 26px; font-weight: 900; color: #FFFFFF; }
      .sc8-tag {
        padding: 7px 16px; border-radius: 999px; font-size: 13.5px; font-weight: 800;
        letter-spacing: 0.05em; text-transform: uppercase;
      }
      .sc8-chips { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 17px; font-weight: 700; color: #F8FAFC; }
      .sc8-chips div { padding: 11px 14px; border-radius: 12px; background: rgba(255,255,255,0.06); }

      .sc8-golden {
        height: 172px; border-radius: 22px; padding: 18px 28px;
        background: linear-gradient(180deg, #1E1C1A 0%, #161514 100%);
        border: 1.5px solid rgba(255,255,255,0.14);
        display: flex; flex-direction: column; justify-content: space-between; overflow: hidden;
      }
      .sc8-gk { font-size: 14px; font-weight: 900; letter-spacing: 0.07em; color: #FDBA74; text-transform: uppercase; }
      .sc8-ggrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
      .sc8-gitem {
        padding: 14px 18px; border-radius: 14px; background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.10); font-size: 17px; font-weight: 800; color: #FFFFFF;
      }
      .sc8-gitem span { display: block; font-size: 14.5px; color: #CBD5E1; font-weight: 600; margin-top: 4px; }

      .sc8-cta {
        height: 168px; border-radius: 24px; padding: 0 42px;
        background: linear-gradient(95deg, #2B1810 0%, #1F1B18 48%, #122920 100%);
        border: 2.5px solid #ED7C1A;
        display: flex; align-items: center; justify-content: space-between;
        box-shadow: 0 18px 42px rgba(0,0,0,0.52); overflow: hidden;
      }
      .sc8-cta-left { display: flex; flex-direction: column; gap: 8px; }
      .sc8-cta-kicker { font-size: 14.5px; font-weight: 900; letter-spacing: 0.08em; color: #FDBA74; text-transform: uppercase; }
      .sc8-cta-h { font-size: 34px; font-weight: 900; color: #FFFFFF; }
      .sc8-cta-btn {
        padding: 20px 38px; border-radius: 18px;
        background: linear-gradient(135deg, #ED7C1A 0%, #ED1A3B 100%);
        color: #FFFFFF; font-size: 24px; font-weight: 900; letter-spacing: 0.02em;
        box-shadow: 0 12px 30px rgba(237,124,26,0.48);
      }
    </style>
    <div class="sc8-wrap">
      <div class="sc8-cols">
        <div class="sc8-col" id="sc8-col-a">
          <div class="sc8-head">
            <div class="sc8-title">1 · Noodprop (veter) onderweg</div>
            <span class="sc8-tag" style="background:rgba(237,124,26,0.22);color:#FDBA74;border:1px solid #ED7C1A">TIJDELIJK</span>
          </div>
          ${buildMiniSummarySvgA()}
          <div class="sc8-chips">
            <div>✓ Vest ín auto &amp; driehoek 30–50 m</div>
            <div>✓ Alleen loopvlak ≤ 6 mm</div>
            <div>✓ 3× Ruimen · 2/3 · Recht trekken</div>
            <div>✓ 3–4 mm kraag &amp; 2,3 bar</div>
          </div>
        </div>

        <div class="sc8-col" id="sc8-col-b">
          <div class="sc8-head">
            <div class="sc8-title">2 · Combi-prop in de werkplaats</div>
            <span class="sc8-tag" style="background:rgba(16,185,129,0.22);color:#6EE7B7;border:1px solid #10B981">BLIJVEND HERSTEL</span>
          </div>
          ${buildMiniSummarySvgB()}
          <div class="sc8-chips">
            <div>✓ Geel krijt &amp; 0,0 bar drukloos</div>
            <div>✕ Kruimels / schuurring = afkeur!</div>
            <div>✓ 6 mm · Lage toeren · 100% MAT</div>
            <div>✓ Midden→buiten · Ventiel · 0 g</div>
          </div>
        </div>
      </div>

      <div class="sc8-golden">
        <div class="sc8-gk">★ ONTHOUD DEZE 4 VALKUILEN IN OEFENING 3</div>
        <div class="sc8-ggrid">
          <div class="sc8-gitem">30–50 m &amp; Loopvlak<span>22 m/s · zijwang veert prop los</span></div>
          <div class="sc8-gitem">2/3 &amp; Niet draaien<span>Recht omhoog vormt de borg-lus</span></div>
          <div class="sc8-gitem">Geen perslucht / WD-40<span>Lage toeren · zuigen · 100% MAT</span></div>
          <div class="sc8-gitem">Midden → buiten &amp; 0 g<span>Lucht wegrollen + nieuw ventiel</span></div>
        </div>
      </div>

      <div class="sc8-cta" id="sc8-cta-card">
        <div class="sc8-cta-left">
          <div class="sc8-cta-kicker">NU JIJ · BTVMW OEFENWERKPLAATS</div>
          <div class="sc8-cta-h">Start nu Oefening 3 en voer beide reparaties foutloos uit!</div>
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
