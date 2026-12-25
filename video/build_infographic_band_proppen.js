#!/usr/bin/env node
'use strict';

/**
 * BTVMW Oefenwerkplaats — High-Resolution Educational Infographic Renderer
 * Oefening 3: Band repareren — noodprop (veter) & combi-reparatie van binnenuit
 *
 * Renders a print- & Canvas-ready 3200px-wide (2x Retina) PNG infographic
 * 100% consistent with the MBO College Westpoort color palette in src/core.css
 * and the technical tire layer colors & pedagogy in src/exercises/ex3-band-proppen.js.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('/tmp/pw/node_modules/playwright');

const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_OUT = path.join(REPO_ROOT, 'media', 'infographic-band-proppen.png');

const WESTPOORT_MARK_PATH =
  'M683 272l-12 5-14 8-8 8-9 12-5 16-1 6-1 14 1 14 4 12 3 6 8 12 12 10 12 7 14 4 16 1 10-1 16-4 9-5 14-10 4-4 4-6 5-10 5-16v-22l-2-12-5-12-6-10-6-7-14-10-16-6-10-1-12-1ZM355 274l-1 1v10l1 118 2 1h16l3-1v-98l1-6 5 10 14 42 2 2 10 30 8 20 1 1h14l1-1 3-8 27-74 2-2 4-14 3-6 1 4v100l9 1h10l2-1 1-4v-124l-1-1h-34l-7 15-4 14-2 2-21 57h-2l-33-87-1-1ZM523 275l-1 2v122l2 4 5 1h46l20-4 6-3 8-6 6-8 3-8 1-10-2-8-5-10-5-5-6-4-8-3 9-6 5-4 5-10 1-12-1-6-5-10-4-4-12-7-10-2h-52ZM715 384l-10 2h-6l-10-2-6-2-10-6-4-5-4-6-5-10-2-10v-14l2-10 6-12 7-7 8-6 6-2 8-2h14l10 3 8 4 6 5 7 9 3 8 3 10v10l-2 12-2 6-4 8-5 6-8 6ZM546 295l1-1h28l6 2 4 3 3 4 2 6-1 6-2 4-6 5-6 2h-28l-1-1ZM546 347l-1-1 28 1 8 1 9 5 2 4 1 6-1 8-2 4-5 4-4 2-8 2h-8l-20 1-1-1ZM476 461l-2 2v132l1 3 2 1h18l1-2 1-4v-128l-1-4-17-1ZM523 462l-1 135 1 1 2 1h18l2-2v-132l-1-4-17-1ZM347 579l-18-13-2 1-8 7-6 4-6 2-10 1-8-1-8-3-10-6-4-4-5-6-4-8-2-6-1-12 1-14 3-8 6-10 3-4 9-6 12-5h18l10 4 8 7h2l17-12-1-2-2-2-10-8-12-6-10-3h-22l-8 2-12 5-10 5-6 5-4 4-7 10-3 6-4 10-2 12-1 12 2 16 3 8 4 8 4 7 6 7 4 4 10 7 8 3 6 2 12 3h20l10-2 16-8 11-11ZM407 601l12-2 6-2 10-5 6-6 8-11 3-8 1-12-1-12-2-6-4-8-5-6-8-7-8-4-6-2-12-2-6 1-16 3-8 5-6 5-6 7-4 8-3 8v20l4 10 7 11 6 5 10 6 8 3ZM650 583l-11-9-4-2-4 4-8 5-10 2-8-1-6-2-4-3-5-8-1-5 2-1h62l2-1v-9l-1-12-5-12-4-6-6-7-8-4-8-3h-14l-10 2-10 4-8 6-5 4-6 10-3 10-1 16 4 14 7 10 4 4 6 5 6 3 8 3 12 1 14-2 6-2 10-5 7-7ZM743 589l1 2v8l-2 10-6 8-9 5h-12l-10-1-8-4-10-7-13 17v2l3 2 10 6 6 2 10 3h26l10-3 10-5 8-8 5-9 4-10v-94l-1-2h-18l-1 2v8l-1 1-8-7-10-5-8-1-6-1-10 2-6 2-8 5-8 8-3 4-4 8-2 8v6l1 14 4 12 4 6 4 5 4 4 6 3 10 4 8 1h10l12-4ZM870 583l-15-11-2 1-6 5-6 4-8 1-8-1-8-3-4-3-4-9-1-2 1-2h64l2-2-1-16-2-8-3-8-8-10-6-5-4-2h-2l-2-2-10-1h-8l-12 2-8 3-8 6-8 9-7 14v22l3 8 4 8 4 5 4 4 8 5 8 4 13 2h7l10-1 10-5 6-4 6-6ZM633 545l-4 1h-38l-3-1 4-10 7-7 6-2h8l10 2 4 3 4 6ZM852 545l-1 1h-42l-1-1 2-8 5-6 4-3 4-2h8l8 1 4 2 4 3 4 7ZM405 529l10 1 6 4 3 3 5 8 1 10v6l-2 6-6 8-7 4-10 2-8-1-8-5-4-4-3-4-2-6v-12l2-4 3-7 6-5 8-4ZM719 529l10 1 6 3 4 3 2 3 3 6 2 8-2 12-5 7-4 4-4 2-8 2-8-1-10-3-6-7-3-4-2-6 1-10 4-10 6-6 4-2ZM90 665v2l1 4 36 122 2 1h18l2-1 22-72 5-18 3-6 29 96 1 1h20l2-1 25-84v-4l2-2 9-34v-4l-6-1-16 1-10 36-9 34-1 2-3 12-3 8-28-92-4-1-19 1-2 4-27 88-10-36-1-2-7-30-1-2-3-14-1-2-1-4-1-2-1-1h-20ZM474 681v2l-1 23h-16l-1 1-1 2v14l1 2h15l2 1 1 1v44l1 8 3 8 3 4 4 2 8 3h18l4-1 5-2v-14l-1-3-10 2-4-1-6-2-2-4-1-4v-40l1-1 22-1 1-2-1-16-6-1h-16l-1-1v-22l-1-2ZM966 681l-1 4v20l-2 1h-12l-3 1-1 8 1 10 1 1 14-1 2 2v40l1 12 2 6 5 6 4 3 6 2h20l4-1 5-2v-14l-1-3-10 2-8-2-4-5-1-4v-40l1-2 18 1 4-1 1-2-1-16-4-1h-18l-1-1v-20l-1-4ZM355 779l-12-10-2-1h-2l-6 5-8 4-4 1h-10l-6-2-7-5-4-6-1-6 2-1h58l6-1 1-8-2-14-6-14-5-6-6-5-6-3-10-3h-12l-16 4-8 5-8 7-5 7-3 8-2 8v14l2 10 4 8 4 5 7 7 11 6 6 2 14 1h8l8-2 12-7 7-6ZM387 770l-10 9-4 4 2 2 8 6 6 3 8 2h22l12-4 8-7 4-6 2-8v-6l-2-8-4-6-6-4-6-3-18-4-6-2-4-3-1-2v-4l3-4 8-3h6l4 2 5 3 3 3h2l12-11 1-2-3-3-8-6-4-1-10-3-16 1-10 3-7 5-6 8-2 4v12l1 4 2 4 5 6 5 3 10 3 14 3 6 3 2 2 2 6-2 4-4 3-6 2h-4l-8-2-6-4-4-4ZM561 718l-1-1v-10l-3-1h-16l-2 1v128l2 1h18l1-1 1-2v-47l2-1 4 4 8 5 8 2h14l10-2 11-7 6-6 4-6 3-8 2-8 1-12-2-12-2-6-5-8-8-8-10-6-10-3h-14l-8 3-4 2-8 6ZM689 705l-8 2-8 3-6 4-7 7-4 6-4 10-2 8v12l3 10 6 11 6 6 8 6 8 4 8 2h20l12-4 6-4 6-5 5-6 6-10 2-16-1-10-3-10-6-10-6-6-9-6-14-4ZM801 704l-8 3-9 4-7 5-6 7-3 4-4 10-2 8v12l3 10 4 8 6 8 6 5 10 5 8 3h22l12-5 6-3 8-7 4-6 4-8 3-10v-10l-2-10-4-10-4-6-7-7-6-4-10-4-6-1ZM901 718l-1-11-1-1-20 1-1 2v82l1 3h20l2-1-1-46 3-10 6-7 6-3 8-1 10 1 1-2v-20l-7-1h-6l-8 3-6 4ZM336 741l-1 1h-32l-9-1-1-2 1-4 5-8 6-5 10-1 10 2 7 4 4 6 1 4ZM593 776h-10l-6-1-10-6-5-8-2-8v-4l3-10 2-4 3-4 7-5 10-2h6l6 2 4 3 4 4 3 4 2 4 1 10-1 8-3 6-3 4-3 3ZM705 776h-10l-8-2-8-6-4-7-3-10 2-10 2-4 4-6 7-5 10-2h6l6 2 8 6 3 5 2 4 2 10-2 10-4 6-3 3-6 4ZM817 776h-10l-8-2-5-3-3-3-5-7-1-8-1-4 1-4 3-8 5-7 8-4 6-2h8l6 2 8 6 5 9 2 10-3 10-3 6-3 3-6 4Z';

function westpoortLogoSvg() {
  return `<svg viewBox="0 0 276 60" xmlns="http://www.w3.org/2000/svg" style="height:54px;width:auto;display:block">
    <rect x="0" y="2" width="56" height="56" rx="8" fill="#ED1A3B"/>
    <g transform="translate(0,2) scale(0.05054)">
      <path d="${WESTPOORT_MARK_PATH}" fill="#FFFFFF" fill-rule="evenodd"/>
    </g>
    <line x1="67" y1="9" x2="67" y2="51" stroke="rgba(255,255,255,0.26)" stroke-width="1.5" stroke-linecap="round"/>
    <text x="78" y="26" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="16.5" font-weight="800" fill="#FFFFFF">MBO College Westpoort</text>
    <text x="78" y="45" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="12" font-weight="600" fill="#FFFFFF" opacity="0.74">ROC van Amsterdam</text>
  </svg>`;
}

// Tool icons taken directly from src/exercises/ex3-band-proppen.js palette
function toolIconSvg(inner) {
  return `<svg viewBox="0 0 64 46" xmlns="http://www.w3.org/2000/svg" class="tool-svg">${inner}</svg>`;
}

const ICONS = {
  zeepTang: toolIconSvg(`
    <rect x="6" y="13" width="17" height="26" rx="4" fill="#93c5fd" stroke="#2563eb" stroke-width="1.4"/>
    <rect x="6" y="22" width="17" height="8" fill="#fff" opacity=".85"/>
    <path d="M10 13 V8 H22 L27 11 H20 V13" fill="#e5e7eb" stroke="#6b7280"/>
    <circle cx="30" cy="9" r="2.2" fill="#38bdf8"/><circle cx="34" cy="14" r="1.7" fill="#38bdf8"/>
    <path d="M31 39 L44 24" stroke="#ED1A3B" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M40 41 L48 26" stroke="#ED1A3B" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M44 24 L59 10 M48 26 L61 16" stroke="#9aa2aa" stroke-width="4.8" stroke-linecap="round"/>
    <circle cx="46" cy="25" r="3.2" fill="#4b5563"/>
  `),
  ruimer: toolIconSvg(`
    <rect x="13" y="5" width="38" height="11" rx="5.5" fill="#1f2937"/>
    <rect x="28.5" y="16" width="7" height="27" fill="#b8bec5" stroke="#6b7280" stroke-width=".8"/>
    <path d="M28.5 21h7M28.5 25.5h7M28.5 30h7M28.5 34.5h7M28.5 39h7" stroke="#4b5563" stroke-width="1.6"/>
  `),
  veterNaald: toolIconSvg(`
    <rect x="9" y="5" width="34" height="10" rx="5" fill="#ED7C1A"/>
    <rect x="24" y="15" width="4.5" height="27" fill="#c7ccd1" stroke="#6b7280" stroke-width=".7"/>
    <rect x="25.3" y="29" width="1.9" height="9" fill="#fff"/>
    <path d="M12 33 Q26 37 54 24" stroke="#8b5a2b" stroke-width="5.5" stroke-linecap="round" fill="none"/>
  `),
  naaldUp: toolIconSvg(`
    <rect x="10" y="7" width="30" height="9" rx="4.5" fill="#ED7C1A"/>
    <rect x="23" y="16" width="4" height="24" fill="#c7ccd1" stroke="#6b7280" stroke-width=".7"/>
    <path d="M47 38 V11 M41 17 L47 10 L53 17" stroke="#12805C" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  `),
  mesSnij: toolIconSvg(`
    <rect x="6" y="34" width="52" height="7" rx="2" fill="#2A2A2D"/>
    <rect x="28" y="25" width="4.5" height="10" rx="1.5" fill="#8b5a2b"/>
    <rect x="34" y="25" width="4.5" height="10" rx="1.5" fill="#7a4a24"/>
    <path d="M5 20 L29 20 L33 12 L5 12 Z" fill="#f2c200" stroke="#a57f00" stroke-width="1.2"/>
    <path d="M29 12 L48 12 L41 20 L29 20 Z" fill="#d6dbe0" stroke="#6b7280" stroke-width="1.1"/>
    <line x1="23" y1="27" x2="43" y2="27" stroke="#ED7C1A" stroke-width="1.5" stroke-dasharray="2.5 2"/>
  `),
  compZeep: toolIconSvg(`
    <rect x="5" y="25" width="24" height="15" rx="3" fill="#1f2937"/>
    <rect x="5" y="25" width="24" height="4.5" rx="2" fill="#ED7C1A"/>
    <circle cx="23" cy="15" r="10.5" fill="#fff" stroke="#1f2937" stroke-width="2.3"/>
    <path d="M23 15 L28.5 9.5" stroke="#ED1A3B" stroke-width="2.3" stroke-linecap="round"/>
    <rect x="40" y="15" width="16" height="25" rx="4" fill="#93c5fd" stroke="#2563eb" stroke-width="1.3"/>
    <rect x="40" y="24" width="16" height="7" fill="#fff" opacity=".88"/>
    <circle cx="44" cy="9" r="2.3" fill="#38bdf8"/><circle cx="51" cy="7" r="1.8" fill="#38bdf8"/><circle cx="56" cy="11" r="1.6" fill="#38bdf8"/>
  `),
  krijtKern: toolIconSvg(`
    <g transform="rotate(-24 22 22)">
      <rect x="5" y="15" width="30" height="9" rx="2.5" fill="#f2c200" stroke="#a57f00" stroke-width="1.2"/>
      <path d="M35 15 L42 19.5 L35 24 Z" fill="#fff8c4" stroke="#a57f00" stroke-width="1.1"/>
    </g>
    <rect x="27" y="31" width="20" height="7" rx="3.5" fill="#ED1A3B"/>
    <rect x="47" y="33" width="13" height="3" fill="#c7ccd1" stroke="#6b7280" stroke-width=".7"/>
    <rect x="34" y="24" width="6" height="20" rx="3" fill="#b91c1c"/>
  `),
  inspect: toolIconSvg(`
    <circle cx="27" cy="22" r="13" fill="#e0f2fe" stroke="#1f2937" stroke-width="3"/>
    <path d="M21 22 l4 4 l8 -8" stroke="#12805C" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M37 31 L53 42" stroke="#ED7C1A" stroke-width="5.5" stroke-linecap="round"/>
  `),
  boorRuw: toolIconSvg(`
    <path d="M6 10 H27 Q32 10 32 15 V19 Q32 23 27 23 H20 L18 38 H10 L12 23 H6 Z" fill="#15803d" stroke="#14532d" stroke-width="1.2"/>
    <rect x="32" y="14" width="5" height="5" fill="#374151"/>
    <rect x="37" y="15.2" width="13" height="2.8" fill="#c7ccd1" stroke="#4b5563" stroke-width=".6"/>
    <ellipse cx="55" cy="28" rx="5.5" ry="13" fill="#8b5a2b" stroke="#5b3a1a" stroke-width="1.4"/>
    <rect x="42" y="26" width="8" height="4" fill="#9aa2aa"/>
  `),
  zuigVoor: toolIconSvg(`
    <rect x="6" y="13" width="22" height="26" rx="5" fill="#f2c200" stroke="#a57f00" stroke-width="1.2"/>
    <rect x="6" y="11" width="22" height="7" rx="3" fill="#1f2937"/>
    <path d="M28 17 Q39 12 40 26 V36" stroke="#374151" stroke-width="3.5" fill="none"/>
    <rect x="44" y="12" width="15" height="27" rx="3.5" fill="#e5e7eb" stroke="#475569" stroke-width="1.2"/>
    <rect x="44" y="20" width="15" height="10" fill="#2563eb"/>
    <rect x="47.5" y="6" width="8" height="6" rx="1.5" fill="#1f2937"/>
  `),
  vulkCombi: toolIconSvg(`
    <rect x="5" y="18" width="20" height="21" rx="3" fill="#111827"/>
    <rect x="5" y="24" width="20" height="7" fill="#f2c200"/>
    <path d="M21 18 L32 6" stroke="#8b5a2b" stroke-width="3.4" stroke-linecap="round"/>
    <rect x="29" y="32" width="31" height="7" rx="3.5" fill="#4b5563"/>
    <rect x="29" y="37" width="31" height="2.6" rx="1.2" fill="#ED7C1A"/>
    <rect x="42" y="10" width="5.5" height="23" rx="2" fill="#374151"/>
    <rect x="43.2" y="5" width="3" height="6" fill="#9aa2aa"/>
  `),
  balansEind: toolIconSvg(`
    <rect x="5" y="20" width="31" height="20" rx="3" fill="#374151"/>
    <rect x="9" y="24" width="12" height="6" rx="1" fill="#86efac"/>
    <path d="M7 20 Q20 5 34 20" fill="#ED7C1A"/>
    <circle cx="48" cy="28" r="11" fill="#18181a" stroke="#4b5563" stroke-width="2"/>
    <circle cx="48" cy="28" r="5.5" fill="#d1d5db"/>
  `),
};

function buildZoneSvg() {
  return `<svg viewBox="0 0 430 184" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">
    <defs>
      <pattern id="zCord" width="8" height="12" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="6" r="1.8" fill="#5f666e"/>
      </pattern>
    </defs>
    <rect x="2" y="2" width="426" height="180" rx="12" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1.5"/>
    <!-- Rim base -->
    <rect x="108" y="158" width="214" height="12" rx="4" fill="#9AA2AA"/>
    <!-- Tire arch cross-section -->
    <path d="M118,160 C104,118 96,72 118,44 Q130,26 160,23 L270,23 Q300,26 312,44 C334,72 326,118 312,160 L294,160 C304,118 310,76 294,54 Q285,41 264,39 L166,39 Q145,41 136,54 C120,76 126,118 136,160 Z" fill="#2A2A2D"/>
    <!-- Tread grooves -->
    <rect x="174" y="22" width="8" height="9" fill="#F8FAFC"/>
    <rect x="199" y="22" width="8" height="9" fill="#F8FAFC"/>
    <rect x="223" y="22" width="8" height="9" fill="#F8FAFC"/>
    <rect x="248" y="22" width="8" height="9" fill="#F8FAFC"/>
    <!-- Steel belt & carcass hints -->
    <rect x="158" y="34" width="114" height="4" rx="2" fill="#A7ADB4"/>
    <rect x="154" y="38" width="122" height="3.5" rx="1.5" fill="#C9A06A"/>
    <!-- GREEN ZONE: Loopvlak -->
    <rect x="156" y="14" width="118" height="32" rx="7" fill="rgba(18,128,92,0.16)" stroke="#12805C" stroke-width="2.5"/>
    <circle cx="215" cy="26" r="5.5" fill="#12805C" stroke="#FFFFFF" stroke-width="2"/>
    <!-- RED ZONES: Schouder & Wang -->
    <rect x="104" y="26" width="48" height="42" rx="7" fill="rgba(237,26,59,0.14)" stroke="#ED1A3B" stroke-width="2" stroke-dasharray="4 3"/>
    <rect x="278" y="26" width="48" height="42" rx="7" fill="rgba(237,26,59,0.14)" stroke="#ED1A3B" stroke-width="2" stroke-dasharray="4 3"/>
    <rect x="96" y="76" width="44" height="76" rx="7" fill="rgba(237,26,59,0.14)" stroke="#ED1A3B" stroke-width="2" stroke-dasharray="4 3"/>
    <rect x="290" y="76" width="44" height="76" rx="7" fill="rgba(237,26,59,0.14)" stroke="#ED1A3B" stroke-width="2" stroke-dasharray="4 3"/>
    <!-- Labels -->
    <rect x="145" y="54" width="140" height="24" rx="12" fill="#12805C"/>
    <text x="215" y="70" text-anchor="middle" font-family="Inter,sans-serif" font-size="11.2" font-weight="800" fill="#FFFFFF">✓ LOOPVLAK (≤ 6 mm)</text>
    <text x="215" y="96" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="700" fill="#065F46">Alleen hier proppen</text>
    <text x="215" y="111" text-anchor="middle" font-family="Inter,sans-serif" font-size="10.5" font-weight="600" fill="#475569">(eerst zeepsop-lektest)</text>

    <rect x="8" y="34" width="90" height="22" rx="6" fill="#FEE2E2" stroke="#ED1A3B"/>
    <text x="53" y="49" text-anchor="middle" font-family="Inter,sans-serif" font-size="10.5" font-weight="800" fill="#991B1B">✕ SCHOUDER</text>
    <rect x="8" y="102" width="82" height="22" rx="6" fill="#FEE2E2" stroke="#ED1A3B"/>
    <text x="49" y="117" text-anchor="middle" font-family="Inter,sans-serif" font-size="10.5" font-weight="800" fill="#991B1B">✕ ZIJWANG</text>

    <rect x="332" y="34" width="90" height="22" rx="6" fill="#FEE2E2" stroke="#ED1A3B"/>
    <text x="377" y="49" text-anchor="middle" font-family="Inter,sans-serif" font-size="10.5" font-weight="800" fill="#991B1B">✕ SCHOUDER</text>
    <rect x="340" y="102" width="82" height="22" rx="6" fill="#FEE2E2" stroke="#ED1A3B"/>
    <text x="381" y="117" text-anchor="middle" font-family="Inter,sans-serif" font-size="10.5" font-weight="800" fill="#991B1B">✕ ZIJWANG</text>
    <text x="381" y="140" text-anchor="middle" font-family="Inter,sans-serif" font-size="9.8" font-weight="700" fill="#991B1B">Buigt te sterk →</text>
    <text x="381" y="153" text-anchor="middle" font-family="Inter,sans-serif" font-size="9.8" font-weight="700" fill="#991B1B">band vervangen!</text>
  </svg>`;
}

function buildCrossSectionDeelASvg() {
  return `<svg viewBox="0 0 680 176" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">
    <defs>
      <pattern id="cordA" width="10" height="18" patternUnits="userSpaceOnUse">
        <circle cx="5" cy="9" r="2.3" fill="#5F666E"/>
      </pattern>
      <pattern id="plyA" width="8" height="18" patternUnits="userSpaceOnUse">
        <line x1="0" y1="18" x2="8" y2="0" stroke="#A67C46" stroke-width="1.6"/>
      </pattern>
    </defs>
    <rect x="0" y="0" width="680" height="176" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
    <!-- Tire layers matching ex3-band-proppen.js -->
    <rect x="16" y="38" width="400" height="42" fill="#2A2A2D"/>
    <rect x="116" y="37" width="22" height="18" fill="#F8FAFC"/>
    <rect x="294" y="37" width="22" height="18" fill="#F8FAFC"/>
    <rect x="16" y="80" width="400" height="18" fill="#A7ADB4"/>
    <rect x="16" y="80" width="400" height="18" fill="url(#cordA)"/>
    <rect x="16" y="98" width="400" height="18" fill="#C9A06A"/>
    <rect x="16" y="98" width="400" height="18" fill="url(#plyA)"/>
    <rect x="16" y="116" width="400" height="16" fill="#4A4D52"/>
    <rect x="16" y="132" width="400" height="32" fill="#E0F2FE"/>

    <!-- Layer callout pills left -->
    <rect x="24" y="49" width="70" height="19" rx="5" fill="rgba(255,255,255,0.92)"/>
    <text x="59" y="62.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="10.5" font-weight="800" fill="#1B1918">Loopvlak</text>
    <rect x="24" y="80.5" width="78" height="17" rx="4" fill="rgba(255,255,255,0.92)"/>
    <text x="63" y="92.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="800" fill="#334155">Staalgordel</text>
    <rect x="24" y="98.5" width="60" height="17" rx="4" fill="rgba(255,255,255,0.92)"/>
    <text x="54" y="110.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="800" fill="#78350F">Karkas</text>
    <rect x="24" y="116" width="74" height="16" rx="4" fill="rgba(255,255,255,0.92)"/>
    <text x="61" y="127.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="800" fill="#1E293B">Inner liner</text>
    <text x="24" y="153" font-family="Inter,sans-serif" font-size="10.2" font-weight="700" fill="#0369A1">Binnenzijde (2,3 bar)</text>

    <!-- Puncture channel + Rubber Veter (#8B5A2B) -->
    <rect x="208" y="38" width="16" height="94" fill="#6B3F1D"/>
    <!-- Protruding few mm above tread -->
    <rect x="205" y="27" width="10" height="13" rx="3" fill="#8B5A2B"/>
    <rect x="217" y="27" width="10" height="13" rx="3" fill="#7A4A24"/>
    <!-- Internal mushroom loop (2/3 depth) -->
    <ellipse cx="216" cy="138" rx="18" ry="8.5" fill="#8B5A2B" stroke="#5B3415" stroke-width="1.5"/>

    <!-- Annotations on right panel -->
    <line x1="229" y1="31" x2="434" y2="31" stroke="#ED7C1A" stroke-width="1.8" stroke-dasharray="4 3"/>
    <circle cx="229" cy="31" r="3.5" fill="#ED7C1A"/>
    <text x="442" y="28" font-family="Inter,sans-serif" font-size="12" font-weight="800" fill="#1B1918">1. Paar mm laten uitsteken</text>
    <text x="442" y="43" font-family="Inter,sans-serif" font-size="10.8" font-weight="600" fill="#475569">Slijt vanzelf vlak · te diep snijden lekt</text>

    <line x1="224" y1="90" x2="434" y2="86" stroke="#ED7C1A" stroke-width="1.8" stroke-dasharray="4 3"/>
    <circle cx="224" cy="90" r="3.5" fill="#ED7C1A"/>
    <text x="442" y="83" font-family="Inter,sans-serif" font-size="12" font-weight="800" fill="#1B1918">2. Geruimd kanaal (rond &amp; ruw)</text>
    <text x="442" y="98" font-family="Inter,sans-serif" font-size="10.8" font-weight="600" fill="#475569">Let op: niet altijd 100% vochtdicht</text>

    <line x1="234" y1="138" x2="434" y2="138" stroke="#ED7C1A" stroke-width="1.8" stroke-dasharray="4 3"/>
    <circle cx="234" cy="138" r="3.5" fill="#ED7C1A"/>
    <text x="442" y="135" font-family="Inter,sans-serif" font-size="12" font-weight="800" fill="#1B1918">3. Borg-lus binnenin (2/3 diepte)</text>
    <text x="442" y="150" font-family="Inter,sans-serif" font-size="10.8" font-weight="600" fill="#475569">Ontstaat door naald recht uit te trekken</text>
  </svg>`;
}

function buildCrossSectionDeelBSvg() {
  return `<svg viewBox="0 0 680 176" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">
    <defs>
      <pattern id="cordB" width="10" height="18" patternUnits="userSpaceOnUse">
        <circle cx="5" cy="9" r="2.3" fill="#5F666E"/>
      </pattern>
      <pattern id="plyB" width="8" height="18" patternUnits="userSpaceOnUse">
        <line x1="0" y1="18" x2="8" y2="0" stroke="#A67C46" stroke-width="1.6"/>
      </pattern>
    </defs>
    <rect x="0" y="0" width="680" height="176" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
    <!-- Tire layers -->
    <rect x="16" y="38" width="400" height="42" fill="#2A2A2D"/>
    <rect x="116" y="37" width="22" height="18" fill="#F8FAFC"/>
    <rect x="294" y="37" width="22" height="18" fill="#F8FAFC"/>
    <rect x="16" y="80" width="400" height="18" fill="#A7ADB4"/>
    <rect x="16" y="80" width="400" height="18" fill="url(#cordB)"/>
    <rect x="16" y="98" width="400" height="18" fill="#C9A06A"/>
    <rect x="16" y="98" width="400" height="18" fill="url(#plyB)"/>
    <rect x="16" y="116" width="400" height="16" fill="#4A4D52"/>
    <rect x="16" y="132" width="400" height="32" fill="#E0F2FE"/>

    <!-- Roughened + Matte vulcanized zone on inner liner -->
    <rect x="136" y="129" width="160" height="4" fill="#F2C200"/>
    <!-- Combi-prop stem (6 mm calibrated, cut flush with tread!) -->
    <rect x="209" y="38" width="14" height="95" fill="#3A3A3C"/>
    <!-- Combi-prop inner patch + orange bonding layer -->
    <rect x="146" y="132" width="140" height="3.5" rx="1.5" fill="#ED7C1A"/>
    <rect x="146" y="135" width="140" height="10" rx="4" fill="#374151"/>
    <!-- Outward roller arrows (midden -> buiten) -->
    <path d="M206 155 H162 M169 150 L160 155 L169 160" stroke="#12805C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M226 155 H270 M263 150 L272 155 L263 160" stroke="#12805C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

    <!-- Layer badges -->
    <rect x="24" y="49" width="70" height="19" rx="5" fill="rgba(255,255,255,0.92)"/>
    <text x="59" y="62.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="10.5" font-weight="800" fill="#1B1918">Loopvlak</text>
    <rect x="24" y="80.5" width="78" height="17" rx="4" fill="rgba(255,255,255,0.92)"/>
    <text x="63" y="92.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="800" fill="#334155">Staalgordel</text>
    <rect x="24" y="98.5" width="60" height="17" rx="4" fill="rgba(255,255,255,0.92)"/>
    <text x="54" y="110.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="800" fill="#78350F">Karkas</text>
    <rect x="24" y="116" width="74" height="16" rx="4" fill="rgba(255,255,255,0.92)"/>
    <text x="61" y="127.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="800" fill="#1E293B">Inner liner</text>
    <text x="24" y="153" font-family="Inter,sans-serif" font-size="10.2" font-weight="700" fill="#0369A1">Binnenzijde (2,3 bar)</text>

    <!-- Annotations on right panel -->
    <line x1="216" y1="38" x2="434" y2="31" stroke="#12805C" stroke-width="1.8" stroke-dasharray="4 3"/>
    <circle cx="216" cy="38" r="3.5" fill="#12805C"/>
    <text x="442" y="28" font-family="Inter,sans-serif" font-size="12" font-weight="800" fill="#1B1918">1. Steel gelijk met loopvlak</text>
    <text x="442" y="43" font-family="Inter,sans-serif" font-size="10.8" font-weight="600" fill="#475569">6 mm uitgeboord · sluit vocht buiten</text>

    <line x1="286" y1="133" x2="434" y2="86" stroke="#12805C" stroke-width="1.8" stroke-dasharray="4 3"/>
    <circle cx="286" cy="133" r="3.5" fill="#12805C"/>
    <text x="442" y="83" font-family="Inter,sans-serif" font-size="12" font-weight="800" fill="#1B1918">2. Geruwd &amp; MAT gedroogd vlak</text>
    <text x="442" y="98" font-family="Inter,sans-serif" font-size="10.8" font-weight="600" fill="#475569">Vulkanisatie hecht blijvend op inner liner</text>

    <line x1="274" y1="154" x2="434" y2="138" stroke="#12805C" stroke-width="1.8" stroke-dasharray="4 3"/>
    <circle cx="274" cy="154" r="3.5" fill="#12805C"/>
    <text x="442" y="135" font-family="Inter,sans-serif" font-size="12" font-weight="800" fill="#1B1918">3. Patch: rol midden → buiten</text>
    <text x="442" y="150" font-family="Inter,sans-serif" font-size="10.8" font-weight="600" fill="#475569">Duwt alle luchtbellen onder de patch weg</text>
  </svg>`;
}

function stepCardHtml(num, accent, iconSvg, title, actionHtml, whyHtml) {
  const isGreen = accent === 'green';
  const numBg = isGreen ? '#12805C' : '#ED7C1A';
  const whyBg = isGreen ? '#ECFDF5' : '#FFF7ED';
  const whyBorder = isGreen ? '#6EE7B7' : '#FDBA74';
  const whyTagCol = isGreen ? '#065F46' : '#9A3412';
  return `
    <div class="step-card">
      <div class="step-left">
        <div class="step-num" style="background:${numBg}">${num}</div>
        <div class="step-icon-box">${iconSvg}</div>
      </div>
      <div class="step-body">
        <div class="step-title">${title}</div>
        <div class="step-act">${actionHtml}</div>
        <div class="step-why" style="background:${whyBg};border-color:${whyBorder}">
          <span class="why-lbl" style="color:${whyTagCol}">WAAROM:</span> ${whyHtml}
        </div>
      </div>
    </div>`;
}

function buildInfographicHtml() {
  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8"/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"/>
<style>
  :root {
    --wp-red: #ED7C1A;
    --wp-mark: #ED1A3B;
    --wp-dark: #1B1918;
    --wp-bg: #F4F5F7;
    --wp-ok: #12805C;
    --wp-warn: #B45309;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    background: #E5E7EB;
    font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
    color: var(--wp-dark);
    -webkit-font-smoothing: antialiased;
  }
  #poster {
    width: 1600px;
    background: var(--wp-bg);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .top-accent {
    height: 8px;
    background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 60%, #F59E0B 100%);
  }
  .header {
    background: var(--wp-dark);
    color: #FFFFFF;
    padding: 26px 44px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 32px;
    border-bottom: 1px solid rgba(255,255,255,0.1);
  }
  .head-left {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .head-brand-row {
    display: flex;
    align-items: center;
    gap: 18px;
  }
  .kicker {
    display: inline-flex;
    align-items: center;
    background: rgba(237, 124, 26, 0.2);
    border: 1.5px solid rgba(237, 124, 26, 0.72);
    color: #FFB067;
    font-size: 12.5px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 5px 14px;
    border-radius: 999px;
  }
  .main-title {
    font-size: 40px;
    font-weight: 900;
    letter-spacing: -0.025em;
    line-height: 1.08;
  }
  .main-title .hl-or { color: #ED7C1A; }
  .main-title .hl-gr { color: #34D399; }
  .main-sub {
    font-size: 16.5px;
    font-weight: 500;
    color: #D1D5DB;
    line-height: 1.4;
  }
  .head-meta {
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.15);
    border-left: 4px solid #ED7C1A;
    border-radius: 14px;
    padding: 15px 20px;
    min-width: 288px;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .meta-tag { font-size: 11.5px; font-weight: 800; color: #FFB067; letter-spacing: 0.07em; text-transform: uppercase; }
  .meta-main { font-size: 16px; font-weight: 800; color: #FFFFFF; }
  .meta-sub { font-size: 13px; font-weight: 500; color: #D1D5DB; line-height: 1.35; }

  .content {
    padding: 26px 40px 26px;
    display: flex;
    flex-direction: column;
    gap: 22px;
  }

  /* Row 1: Roadside safety + Tire zone judgement */
  .foundation-grid {
    display: grid;
    grid-template-columns: 740px 756px;
    gap: 24px;
  }
  .panel {
    background: #FFFFFF;
    border-radius: 16px;
    border: 1px solid #E2E8F0;
    box-shadow: 0 2px 6px rgba(27,25,24,0.05), 0 8px 22px rgba(27,25,24,0.05);
    padding: 18px 22px;
  }
  .panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1.5px solid #F1F5F9;
  }
  .panel-kicker {
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--wp-red);
  }
  .panel-title {
    font-size: 19px;
    font-weight: 900;
    color: var(--wp-dark);
    margin-top: 2px;
  }
  .panel-pill {
    font-size: 11.5px;
    font-weight: 800;
    padding: 4px 11px;
    border-radius: 999px;
    background: #FEF3C7;
    color: #92400E;
    border: 1px solid #FCD34D;
  }

  .safety-steps {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin-bottom: 12px;
  }
  .safe-box {
    background: #F8FAFC;
    border: 1.5px solid #E2E8F0;
    border-top: 4px solid var(--wp-red);
    border-radius: 12px;
    padding: 11px 11px 12px;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .safe-num {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 900;
    color: var(--wp-red);
    text-transform: uppercase;
  }
  .safe-t { font-size: 14px; font-weight: 800; color: var(--wp-dark); line-height: 1.22; }
  .safe-d { font-size: 12px; font-weight: 500; color: #475569; line-height: 1.32; }
  .safe-why-bar {
    background: #FFF7ED;
    border: 1px solid #FDBA74;
    border-left: 4px solid var(--wp-red);
    border-radius: 10px;
    padding: 9px 13px;
    font-size: 12.5px;
    font-weight: 600;
    color: #7C2D12;
    line-height: 1.38;
  }

  .zone-layout {
    display: grid;
    grid-template-columns: 430px 1fr;
    gap: 16px;
    align-items: center;
  }
  .zone-rules {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .z-rule {
    border-radius: 11px;
    padding: 10px 13px;
    font-size: 12.5px;
    line-height: 1.4;
  }
  .z-rule.ok { background: #ECFDF5; border: 1.5px solid #6EE7B7; color: #064E3B; }
  .z-rule.bad { background: #FEE2E2; border: 1.5px solid #FCA5A5; color: #7F1D1D; }
  .z-head { display: block; font-size: 13.5px; font-weight: 800; margin-bottom: 3px; }

  /* Row 2: Two main workflow columns (Deel A vs Deel B) */
  .workflow-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    align-items: stretch;
  }
  .col-card {
    background: #FFFFFF;
    border-radius: 18px;
    overflow: hidden;
    border: 1.5px solid #DCE1E8;
    box-shadow: 0 4px 12px rgba(27,25,24,0.06), 0 12px 28px rgba(27,25,24,0.05);
    display: flex;
    flex-direction: column;
  }
  .col-banner {
    padding: 18px 24px;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .col-banner.deel-a {
    background: linear-gradient(135deg, #1B1918 0%, #332115 60%, #ED7C1A 155%);
    border-bottom: 4px solid #ED7C1A;
  }
  .col-banner.deel-b {
    background: linear-gradient(135deg, #1B1918 0%, #0F2E24 62%, #12805C 155%);
    border-bottom: 4px solid #12805C;
  }
  .cb-kicker {
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.9;
  }
  .cb-title {
    font-size: 23px;
    font-weight: 900;
    letter-spacing: -0.015em;
    margin-top: 2px;
  }
  .cb-badge {
    font-size: 11.5px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 6px 13px;
    border-radius: 999px;
    white-space: nowrap;
  }
  .cb-badge.a { background: #ED7C1A; color: #FFFFFF; }
  .cb-badge.b { background: #12805C; color: #FFFFFF; }

  .col-inner {
    padding: 18px 22px 20px;
    display: flex;
    flex-direction: column;
    gap: 13px;
    flex: 1;
  }
  .diag-caption {
    font-size: 11.5px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #64748B;
    margin-bottom: 5px;
    display: flex;
    justify-content: space-between;
  }

  .steps-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .step-card {
    display: flex;
    gap: 13px;
    background: #F9FAFB;
    border: 1px solid #E5E7EB;
    border-radius: 13px;
    padding: 11px 14px;
    align-items: flex-start;
  }
  .step-left {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
    width: 60px;
  }
  .step-num {
    width: 56px;
    height: 24px;
    border-radius: 999px;
    color: #FFFFFF;
    font-size: 12px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    letter-spacing: 0.03em;
  }
  .step-icon-box {
    width: 60px;
    height: 44px;
    background: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 3px;
  }
  .tool-svg { width: 52px; height: 38px; display: block; }
  .step-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .step-title {
    font-size: 15.5px;
    font-weight: 800;
    color: var(--wp-dark);
    line-height: 1.22;
  }
  .step-act {
    font-size: 13px;
    font-weight: 500;
    color: #374151;
    line-height: 1.38;
  }
  .step-act b { color: #111827; font-weight: 700; }
  .step-why {
    margin-top: 2px;
    border: 1px solid;
    border-radius: 8px;
    padding: 6px 10px;
    font-size: 12.2px;
    font-weight: 600;
    color: #1F2937;
    line-height: 1.35;
  }
  .why-lbl {
    font-weight: 900;
    letter-spacing: 0.04em;
    margin-right: 3px;
  }

  .col-note {
    margin-top: auto;
    border-radius: 12px;
    padding: 12px 15px;
    font-size: 12.8px;
    line-height: 1.44;
  }
  .col-note.warn {
    background: #FFFBEB;
    border: 1.5px solid #F59E0B;
    border-left: 5px solid #D97706;
    color: #78350F;
  }
  .col-note.ok {
    background: #ECFDF5;
    border: 1.5px solid #34D399;
    border-left: 5px solid #12805C;
    color: #064E3B;
  }
  .note-head {
    display: block;
    font-size: 13.8px;
    font-weight: 900;
    margin-bottom: 4px;
  }

  /* Row 3: Verboden / Veelgemaakte fouten strip */
  .dont-panel {
    background: var(--wp-dark);
    color: #FFFFFF;
    border-radius: 16px;
    padding: 16px 22px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .dont-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .dont-title {
    font-size: 15.5px;
    font-weight: 900;
    letter-spacing: 0.02em;
    display: flex;
    align-items: center;
    gap: 9px;
  }
  .dont-title span.tag {
    background: #ED1A3B;
    color: #FFFFFF;
    font-size: 11px;
    font-weight: 800;
    padding: 3px 9px;
    border-radius: 999px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .dont-sub {
    font-size: 12.5px;
    font-weight: 600;
    color: #9CA3AF;
  }
  .dont-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }
  .dont-item {
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(237,26,59,0.48);
    border-left: 4px solid #ED1A3B;
    border-radius: 11px;
    padding: 10px 13px;
  }
  .di-top {
    font-size: 13.5px;
    font-weight: 800;
    color: #FCA5A5;
    margin-bottom: 3px;
  }
  .di-txt {
    font-size: 12px;
    font-weight: 500;
    color: #E5E7EB;
    line-height: 1.35;
  }

  .footer {
    background: #141312;
    color: #9CA3AF;
    padding: 13px 44px;
    font-size: 12.5px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid rgba(255,255,255,0.08);
  }
  .footer strong { color: #FFFFFF; }
  .footer .cta-pill {
    background: rgba(237,124,26,0.18);
    border: 1px solid rgba(237,124,26,0.55);
    color: #FFB067;
    padding: 4px 12px;
    border-radius: 999px;
    font-weight: 800;
    font-size: 12px;
  }
</style>
</head>
<body>
<div id="poster">
  <div class="top-accent"></div>

  <!-- HEADER -->
  <header class="header">
    <div class="head-left">
      <div class="head-brand-row">
        ${westpoortLogoSvg()}
        <span class="kicker">Stappenkaart &amp; Vakinstructie · Oefening 3</span>
      </div>
      <h1 class="main-title">Band proppen &amp; repareren: <span class="hl-or">noodprop</span> vs. <span class="hl-gr">combi-prop</span></h1>
      <p class="main-sub">Alle handelingen in de juiste volgorde mét het vaktechnische <strong>waarom</strong> — gebruik deze kaart als voorbereiding op Oefening 3.</p>
    </div>
    <div class="head-meta">
      <div class="meta-tag">Kwalificatiedossier 23441</div>
      <div class="meta-main">B1-K1 Onderhoud · Niveau 2</div>
      <div class="meta-sub">Basistechnicus Voertuigen en Mobiele Werktuigen · Certificaat C0229 · Tubeless band (bijv. 205/55 R16)</div>
    </div>
  </header>

  <div class="content">
    <!-- ROW 1: SAFETY & TIRE ZONES -->
    <div class="foundation-grid">
      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-kicker">Vooraf · Stap 0A</div>
            <div class="panel-title">Eigen veiligheid langs de weg (N-weg 80 km/h)</div>
          </div>
          <span class="panel-pill">Altijd eerst jezelf beveiligen</span>
        </div>
        <div class="safety-steps">
          <div class="safe-box">
            <div class="safe-num">Stap 1</div>
            <div class="safe-t">Alarmlichten direct aan</div>
            <div class="safe-d">Waarschuw achteropkomend verkeer meteen vanuit de auto.</div>
          </div>
          <div class="safe-box">
            <div class="safe-num">Stap 2</div>
            <div class="safe-t">Veiligheidsvest ín de auto aan</div>
            <div class="safe-d">Norm <strong>EN ISO 20471</strong>: trek hem aan vóórdat je het portier opent.</div>
          </div>
          <div class="safe-box">
            <div class="safe-num">Stap 3</div>
            <div class="safe-t">Uitstappen aan bermzijde</div>
            <div class="safe-d">Verkeersluwe rechterkant; blijf achter de vangrail of in de berm.</div>
          </div>
          <div class="safe-box">
            <div class="safe-num">Stap 4</div>
            <div class="safe-t">Driehoek op 30–50 meter</div>
            <div class="safe-d">Loop in de berm terug met je gezicht naar het verkeer toe.</div>
          </div>
        </div>
        <div class="safe-why-bar">
          <strong>WAAROM 30–50 m?</strong> Bij 80 km/h legt een auto <strong>ruim 22 meter per seconde</strong> af. Op 5 of 15 meter heeft het verkeer minder dan één seconde reactietijd; op 30–50 meter kan men veilig afremmen of uitwijken.
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-kicker">Vooraf · Stap 0B</div>
            <div class="panel-title">Zone-beoordeling: mag je deze band proppen?</div>
          </div>
          <span class="panel-pill" style="background:#ECFDF5;color:#065F46;border-color:#6EE7B7">Alleen loopvlak ≤ 6 mm</span>
        </div>
        <div class="zone-layout">
          <div>${buildZoneSvg()}</div>
          <div class="zone-rules">
            <div class="z-rule ok">
              <span class="z-head">✓ Loopvlak (kroon): WEL repareerbaar</span>
              Alleen bij een schone perforatie van <strong>max. 6 mm</strong> midden in het loopvlak én zonder karkasschade. Spuit eerst <strong>zeepsop</strong> op de schroef (belletjes = echte lekplek).
            </div>
            <div class="z-rule bad">
              <span class="z-head">✕ Schouder &amp; zijwang: NOOIT repareren</span>
              <strong>Waarom:</strong> de wang en schouder buigen en veren bij elke wielomwenteling zwaar in. Een prop of patch werkt daar altijd los → kans op plotselinge <strong>klapband</strong>.
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- ROW 2: DEEL A vs DEEL B -->
    <div class="workflow-grid">
      <!-- DEEL A -->
      <article class="col-card">
        <div class="col-banner deel-a">
          <div>
            <div class="cb-kicker" style="color:#FFB067">Deel A · Langs de weg (van buitenaf)</div>
            <div class="cb-title">Noodprop (rubberen veter) plaatsen</div>
          </div>
          <span class="cb-badge a">Tijdelijke noodreparatie</span>
        </div>
        <div class="col-inner">
          <div>
            <div class="diag-caption">
              <span>Doorsnede steekkanaal · Noodprop</span>
              <span>Van buiten naar binnen</span>
            </div>
            ${buildCrossSectionDeelASvg()}
          </div>

          <div class="steps-list">
            ${stepCardHtml(
              'Stap A1',
              'orange',
              ICONS.zeepTang,
              'Lek bevestigen met zeepsop & schroef recht uittrekken',
              'Spuit <b>zeepsop</b> op de schroef (belletjes bevestigen het lek) en trek de schroef met de <b>tang</b> recht uit de band.',
              'Het lek kan ook bij het ventiel of de hiel zitten. Zodra de schroef eruit is ontsnapt er lucht: werk vlot door.'
            )}
            ${stepCardHtml(
              'Stap A2',
              'orange',
              ICONS.ruimer,
              'Steekkanaal schoon en ruw maken met de ruimer (rasp)',
              'Steek de <b>ruimer</b> in het gat en beweeg hem enkele keren stevig recht <b>in en uit</b> het steekkanaal.',
              'Verwijdert roest en scherpe schroefdraadbraam en maakt het kanaal rond en ruw zodat de veter luchtdicht hecht.'
            )}
            ${stepCardHtml(
              'Stap A3',
              'orange',
              ICONS.veterNaald,
              'Veter half door het oog & tot ca. 2/3 diepte insteken',
              'Haal een <b>veter</b> precies half door het oog van de <b>insteeknaald</b> en druk hem tot <b>ca. 2/3</b> van de veter in het kanaal.',
              'Bij 1/3 komt de veter niet goed voorbij het karkas en wordt hij eruit gedrukt; helemaal duw je hem los de band in.'
            )}
            ${stepCardHtml(
              'Stap A4',
              'orange',
              ICONS.naaldUp,
              'Insteeknaald recht en snel uittrekken — NIET draaien!',
              'Trek de naald in <b>één snelle, rechte beweging</b> terug naar buiten, zonder te draaien of te wiebelen.',
              'Als je draait, wikkelt de veter om de naald en trek je hem weer mee naar buiten. Recht trekken laat binnenin een lus achter.'
            )}
            ${stepCardHtml(
              'Stap A5',
              'orange',
              ICONS.mesSnij,
              'Veter afwerken op een paar millimeter boven het loopvlak',
              'Snijd de uitstekende uiteinden met het <b>mes</b> af en laat <b>een paar millimeter</b> boven het loopvlak staan.',
              'Snijd je vlak of tot onder het loopvlak weg, dan gaat de veter bewegen en weer lekken. Die paar mm slijt tijdens het rijden vlak.'
            )}
            ${stepCardHtml(
              'Stap A6',
              'orange',
              ICONS.compZeep,
              'Oppompen op spanning (2,3 bar), nacontrole & klantadvies',
              'Pomp op volgens de <b>deurstijlsticker</b> (bijv. <b>2,3 bar</b>), controleer met <b>zeepsop</b> op belletjes en verwijs door naar de werkplaats.',
              'Rijden met te lage spanning verhit en vernielt het karkas; de zeepsoptest bewijst dat het steekkanaal niet meer nasist.'
            )}
          </div>

          <div class="col-note warn">
            <span class="note-head">⚠️ Klantadvies — waarom een noodprop GÉÉN eindreparatie is:</span>
            Van buitenaf kun je <strong>niet zien</strong> of de binnenkant (karkas/inner liner) beschadigd is door rijden met te lage spanning, én vocht kan langs de veter de <strong>staalgordel</strong> laten roesten. Adviseer altijd: rustig doorrijden naar de werkplaats!
          </div>
        </div>
      </article>

      <!-- DEEL B -->
      <article class="col-card">
        <div class="col-banner deel-b">
          <div>
            <div class="cb-kicker" style="color:#6EE7B7">Deel B · In de werkplaats (van binnenuit)</div>
            <div class="cb-title">Professionele combi-prop plaatsen</div>
          </div>
          <span class="cb-badge b">Blijvende eindreparatie</span>
        </div>
        <div class="col-inner">
          <div>
            <div class="diag-caption">
              <span>Doorsnede steekkanaal · Combi-prop (steel + patch)</span>
              <span>Van binnen naar buiten</span>
            </div>
            ${buildCrossSectionDeelBSvg()}
          </div>

          <div class="steps-list">
            ${stepCardHtml(
              'Stap B1',
              'green',
              ICONS.krijtKern,
              'Markeren bij het ventiel, ventielkern eruit (0 bar) & demonteren',
              'Zet met <b>bandenkrijt</b> een streep op band én velg bij het ventiel, draai de <b>ventielkern</b> eruit en haal de band van de velg.',
              'Dankzij de krijtstreep monteer je straks in dezelfde stand terug (minder onbalans). Onder druk losdrukken is gevaarlijk.'
            )}
            ${stepCardHtml(
              'Stap B2',
              'green',
              ICONS.inspect,
              'Binnenkant (inner liner) eerst streng inspecteren',
              'Controleer in de bandenspreider op <b>rubberkruimels</b>, een donkere <b>schuurring</b> of losse koordlagen.',
              'Zie je kruimels of schuursporen? Dan is er (bijna) leeg doorgereden en is het karkas inwendig kapot → <b>band direct afkeuren!</b>'
            )}
            ${stepCardHtml(
              'Stap B3',
              'green',
              ICONS.boorRuw,
              'Uitboren (6 mm) & inner liner ruwen op LAGE toeren',
              'Boor met de <b>hardmetalen boor (6 mm)</b> de noodprop eruit en ruw de inner liner rond het gat (iets groter dan de patch) met de <b>ruwschijf</b>.',
              'Allebei op <b>lage toeren</b>: hoge toeren (slijptol) verbranden en verharden het rubber waardoor lijm niet meer hecht. Gat &gt; 6 mm = afkeur.'
            )}
            ${stepCardHtml(
              'Stap B4',
              'green',
              ICONS.zuigVoor,
              'Rubberstof wegzuigen & vetvrij maken met voorreiniger',
              'Zuig of borstel het losse stof weg, reinig met <b>voorreiniger (buffer cleaner)</b> en raak het vlak daarna niet meer met je vingers aan.',
              'Gebruik <b>nooit perslucht</b>: werkplaatsperslucht bevat olie- en waternevel uit de compressor, waardoor de patch loslaat.'
            )}
            ${stepCardHtml(
              'Stap B5',
              'green',
              ICONS.vulkCombi,
              'Vloeistof MAT laten drogen, combi-prop plaatsen & aanrollen',
              'Smeer <b>vulkanisatievloeistof</b> dun in, wacht <b>5–10 min tot hij MAT is</b>, trek de <b>combi-prop</b> door en rol aan <b>van midden naar buiten</b>.',
              'Op natte, glanzende vloeistof sluit je oplosmiddelgas op onder de patch. Van midden naar buiten rollen duwt alle lucht eronder weg.'
            )}
            ${stepCardHtml(
              'Stap B6',
              'green',
              ICONS.balansEind,
              'Steel vlak afsnijden, nieuw ventiel, balanceren & werkorder',
              'Snijd steel <b>gelijk met loopvlak</b> af, plaats een <b>nieuw ventiel</b>, monteer op de krijtstreep (met montagepasta), pomp op (<b>2,3 bar</b>), <b>balanceer (0 g)</b> &amp; lektest.',
              'Oud ventielrubber droogt uit; patch en steel veranderen de massaverdeling dus balanceren en lekdetectiespray zijn verplicht.'
            )}
          </div>

          <div class="col-note ok">
            <span class="note-head">✓ Controleerbare werkorderregel (laatste stap):</span>
            Noteer altijd <strong>waar</strong> (band RV, loopvlak), <strong>wat &amp; hoe</strong> (schroef verwijderd, binnenkant gekeurd, 6 mm uitgeboord, combi-prop geplaatst, nieuw ventiel) én <strong>welke controles</strong> zijn uitgevoerd (2,3 bar, balans 0/0 g, lektest lekvrij).
          </div>
        </div>
      </article>
    </div>

    <!-- ROW 3: 4 CLASSIC WORKSHOP MISTAKES TO AVOID -->
    <section class="dont-panel">
      <div class="dont-head">
        <div class="dont-title"><span class="tag">Veelgemaakte fouten</span> 4 dingen die je bij bandenreparatie NOOIT gebruikt</div>
        <div class="dont-sub">Herken deze valkuilen straks direct in Oefening 3</div>
      </div>
      <div class="dont-grid">
        <div class="dont-item">
          <div class="di-top">✕ Géén slijptol / hoge toeren</div>
          <div class="di-txt">Verbrandt en verhardt het rubber en beschadigt de staalgordel. Altijd boor &amp; ruwschijf op <strong>lage toeren</strong>.</div>
        </div>
        <div class="dont-item">
          <div class="di-top">✕ Géén perslucht op ruw vlak</div>
          <div class="di-txt">Compressorlucht bevat olie- en condensnevel. Stof altijd droog <strong>wegzuigen of wegborstelen</strong>.</div>
        </div>
        <div class="dont-item">
          <div class="di-top">✕ Niet plakken op natte lijm</div>
          <div class="di-txt">Glanzende vulkanisatievloeistof sluit oplosmiddeldamp op → blazen. Wacht altijd tot het vlak <strong>mat</strong> is.</div>
        </div>
        <div class="dont-item">
          <div class="di-top">✕ Géén WD-40, remmenreiniger of kopervet</div>
          <div class="di-txt">Tast rubber aan of laat een vette film achter. Gebruik <strong>voorreiniger</strong> binnenin en <strong>montagepasta</strong> op de hielen.</div>
        </div>
      </div>
    </section>
  </div>

  <!-- FOOTER -->
  <footer class="footer">
    <div><strong>MBO College Westpoort · ROC van Amsterdam</strong> · Oefenwerkplaats Basistechnicus Voertuigen en Mobiele Werktuigen (KD 23441 · B1-K1 Onderhoud)</div>
    <span class="cta-pill">▶ Klaar voor de praktijk? Start Oefening 3</span>
  </footer>
</div>
</body>
</html>`;
}

async function main() {
  const outPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_OUT;
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const svgHtmlPath = outPath.replace(/\.png$/i, '.html');
  const html = buildInfographicHtml();
  fs.writeFileSync(svgHtmlPath, html, 'utf-8');

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1640, height: 2400 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await page.setContent(html, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve())).catch(() => {});
    await page.waitForTimeout(250);

    const poster = page.locator('#poster');
    const box = await poster.boundingBox();
    await poster.screenshot({ path: outPath, type: 'png' });
    fs.unlinkSync(svgHtmlPath);

    const sizeMb = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
    console.log(
      `[infographic] Rendered ${outPath} (${Math.round(box.width * 2)}x${Math.round(box.height * 2)} px @2x, ${sizeMb} MB)`
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('[infographic] FATAL:', err);
  process.exit(1);
});
