'use strict';

/**
 * BTVMW Oefenwerkplaats — Exercise 3 "Band proppen" v2.0 Cinematic Dark-Workshop Shell
 * Provides brand assets, shared SVG defs/helpers, tool icons, CSS layout, and right-rail cards.
 */

const WESTPOORT_MARK_PATH =
  'M683 272l-12 5-14 8-8 8-9 12-5 16-1 6-1 14 1 14 4 12 3 6 8 12 12 10 12 7 14 4 16 1 10-1 16-4 9-5 14-10 4-4 4-6 5-10 5-16v-22l-2-12-5-12-6-10-6-7-14-10-16-6-10-1-12-1ZM355 274l-1 1v10l1 118 2 1h16l3-1v-98l1-6 5 10 14 42 2 2 10 30 8 20 1 1h14l1-1 3-8 27-74 2-2 4-14 3-6 1 4v100l9 1h10l2-1 1-4v-124l-1-1h-34l-7 15-4 14-2 2-21 57h-2l-33-87-1-1ZM523 275l-1 2v122l2 4 5 1h46l20-4 6-3 8-6 6-8 3-8 1-10-2-8-5-10-5-5-6-4-8-3 9-6 5-4 5-10 1-12-1-6-5-10-4-4-12-7-10-2h-52ZM715 384l-10 2h-6l-10-2-6-2-10-6-4-5-4-6-5-10-2-10v-14l2-10 6-12 7-7 8-6 6-2 8-2h14l10 3 8 4 6 5 7 9 3 8 3 10v10l-2 12-2 6-4 8-5 6-8 6ZM546 295l1-1h28l6 2 4 3 3 4 2 6-1 6-2 4-6 5-6 2h-28l-1-1ZM546 347l-1-1 28 1 8 1 9 5 2 4 1 6-1 8-2 4-5 4-4 2-8 2h-8l-20 1-1-1ZM476 461l-2 2v132l1 3 2 1h18l1-2 1-4v-128l-1-4-17-1ZM523 462l-1 135 1 1 2 1h18l2-2v-132l-1-4-17-1ZM347 579l-18-13-2 1-8 7-6 4-6 2-10 1-8-1-8-3-10-6-4-4-5-6-4-8-2-6-1-12 1-14 3-8 6-10 3-4 9-6 12-5h18l10 4 8 7h2l17-12-1-2-2-2-10-8-12-6-10-3h-22l-8 2-12 5-10 5-6 5-4 4-7 10-3 6-4 10-2 12-1 12 2 16 3 8 4 8 4 7 6 7 4 4 10 7 8 3 6 2 12 3h20l10-2 16-8 11-11ZM407 601l12-2 6-2 10-5 6-6 8-11 3-8 1-12-1-12-2-6-4-8-5-6-8-7-8-4-6-2-12-2-6 1-16 3-8 5-6 5-6 7-4 8-3 8v20l4 10 7 11 6 5 10 6 8 3ZM650 583l-11-9-4-2-4 4-8 5-10 2-8-1-6-2-4-3-5-8-1-5 2-1h62l2-1v-9l-1-12-5-12-4-6-6-7-8-4-8-3h-14l-10 2-10 4-8 6-5 4-6 10-3 10-1 16 4 14 7 10 4 4 6 5 6 3 8 3 12 1 14-2 6-2 10-5 7-7ZM743 589l1 2v8l-2 10-6 8-9 5h-12l-10-1-8-4-10-7-13 17v2l3 2 10 6 6 2 10 3h26l10-3 10-5 8-8 5-9 4-10v-94l-1-2h-18l-1 2v8l-1 1-8-7-10-5-8-1-6-1-10 2-6 2-8 5-8 8-3 4-4 8-2 8v6l1 14 4 12 4 6 4 5 4 4 6 3 10 4 8 1h10l12-4ZM870 583l-15-11-2 1-6 5-6 4-8 1-8-1-8-3-4-3-4-9-1-2 1-2h64l2-2-1-16-2-8-3-8-8-10-6-5-4-2h-2l-2-2-10-1h-8l-12 2-8 3-8 6-8 9-7 14v22l3 8 4 8 4 5 4 4 8 5 8 4 13 2h7l10-1 10-5 6-4 6-6ZM633 545l-4 1h-38l-3-1 4-10 7-7 6-2h8l10 2 4 3 4 6ZM852 545l-1 1h-42l-1-1 2-8 5-6 4-3 4-2h8l8 1 4 2 4 3 4 7ZM405 529l10 1 6 4 3 3 5 8 1 10v6l-2 6-6 8-7 4-10 2-8-1-8-5-4-4-3-4-2-6v-12l2-4 3-7 6-5 8-4ZM719 529l10 1 6 3 4 3 2 3 3 6 2 8-2 12-5 7-4 4-4 2-8 2-8-1-10-3-6-7-3-4-2-6 1-10 4-10 6-6 4-2ZM90 665v2l1 4 36 122 2 1h18l2-1 22-72 5-18 3-6 29 96 1 1h20l2-1 25-84v-4l2-2 9-34v-4l-6-1-16 1-10 36-9 34-1 2-3 12-3 8-28-92-4-1-19 1-2 4-27 88-10-36-1-2-7-30-1-2-3-14-1-2-1-4-1-2-1-1h-20ZM474 681v2l-1 23h-16l-1 1-1 2v14l1 2h15l2 1 1 1v44l1 8 3 8 3 4 4 2 8 3h18l4-1 5-2v-14l-1-3-10 2-4-1-6-2-2-4-1-4v-40l1-1 22-1 1-2-1-16-6-1h-16l-1-1v-22l-1-2ZM966 681l-1 4v20l-2 1h-12l-3 1-1 8 1 10 1 1 14-1 2 2v40l1 12 2 6 5 6 4 3 6 2h20l4-1 5-2v-14l-1-3-10 2-8-2-4-5-1-4v-40l1-2 18 1 4-1 1-2-1-16-4-1h-18l-1-1v-20l-1-4ZM355 779l-12-10-2-1h-2l-6 5-8 4-4 1h-10l-6-2-7-5-4-6-1-6 2-1h58l6-1 1-8-2-14-6-14-5-6-6-5-6-3-10-3h-12l-16 4-8 5-8 7-5 7-3 8-2 8v14l2 10 4 8 4 5 7 7 11 6 6 2 14 1h8l8-2 12-7 7-6ZM387 770l-10 9-4 4 2 2 8 6 6 3 8 2h22l12-4 8-7 4-6 2-8v-6l-2-8-4-6-6-4-6-3-18-4-6-2-4-3-1-2v-4l3-4 8-3h6l4 2 5 3 3 3h2l12-11 1-2-3-3-8-6-4-1-10-3-16 1-10 3-7 5-6 8-2 4v12l1 4 2 4 5 6 5 3 10 3 14 3 6 3 2 2 2 6-2 4-4 3-6 2h-4l-8-2-6-4-4-4ZM561 718l-1-1v-10l-3-1h-16l-2 1v128l2 1h18l1-1 1-2v-47l2-1 4 4 8 5 8 2h14l10-2 11-7 6-6 4-6 3-8 2-8 1-12-2-12-2-6-5-8-8-8-10-6-10-3h-14l-8 3-4 2-8 6ZM689 705l-8 2-8 3-6 4-7 7-4 6-4 10-2 8v12l3 10 6 11 6 6 8 6 8 4 8 2h20l12-4 6-4 6-5 5-6 6-10 2-16-1-10-3-10-6-10-6-6-9-6-14-4ZM801 704l-8 3-9 4-7 5-6 7-3 4-4 10-2 8v12l3 10 4 8 6 8 6 5 10 5 8 3h22l12-5 6-3 8-7 4-6 4-8 3-10v-10l-2-10-4-10-4-6-7-7-6-4-10-4-6-1ZM901 718l-1-11-1-1-20 1-1 2v82l1 3h20l2-1-1-46 3-10 6-7 6-3 8-1 10 1 1-2v-20l-7-1h-6l-8 3-6 4ZM336 741l-1 1h-32l-9-1-1-2 1-4 5-8 6-5 10-1 10 2 7 4 4 6 1 4ZM593 776h-10l-6-1-10-6-5-8-2-8v-4l3-10 2-4 3-4 7-5 10-2h6l6 2 4 3 4 4 3 4 2 4 1 10-1 8-3 6-3 4-3 3ZM705 776h-10l-8-2-8-6-4-7-3-10 2-10 2-4 4-6 7-5 10-2h6l6 2 8 6 3 5 2 4 2 10-2 10-4 6-3 3-6 4ZM817 776h-10l-8-2-5-3-3-3-5-7-1-8-1-4 1-4 3-8 5-7 8-4 6-2h8l6 2 8 6 5 9 2 10-3 10-3 6-3 3-6 4Z';

function westpoortLogoSvg(heightPx = 46) {
  return `<svg viewBox="0 0 276 60" xmlns="http://www.w3.org/2000/svg" style="height:${heightPx}px;width:auto;display:block;flex-shrink:0">
    <rect x="0" y="2" width="56" height="56" rx="8" fill="#ED1A3B"/>
    <g transform="translate(0,2) scale(0.05054)">
      <path d="${WESTPOORT_MARK_PATH}" fill="#FFFFFF" fill-rule="evenodd"/>
    </g>
    <line x1="67" y1="9" x2="67" y2="51" stroke="rgba(255,255,255,0.26)" stroke-width="1.5" stroke-linecap="round"/>
    <text x="78" y="26" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="16.5" font-weight="800" fill="#FFFFFF">MBO College Westpoort</text>
    <text x="78" y="45" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="12" font-weight="600" fill="#FFFFFF" opacity="0.76">ROC van Amsterdam</text>
  </svg>`;
}

function toolIconSvg(inner) {
  return `<svg viewBox="0 0 64 46" xmlns="http://www.w3.org/2000/svg" class="tool-svg">${inner}</svg>`;
}

const ICONS = {
  roadSafe: toolIconSvg(`
    <path d="M32 6 L54 40 H10 Z" fill="#FFF7ED" stroke="#ED1A3B" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M32 16 L44 35 H20 Z" fill="#ED7C1A" opacity="0.85"/>
    <rect x="46" y="9" width="14" height="18" rx="3" fill="#EAFF3C" stroke="#9FB10E" stroke-width="1.3"/>
    <rect x="47" y="17.5" width="12" height="2.2" fill="#94A3B8"/><rect x="47" y="22" width="12" height="2.2" fill="#94A3B8"/>
  `),
  zoneCheck: toolIconSvg(`
    <path d="M12 38 C10 24 12 14 20 10 H44 C52 14 54 24 52 38 H44 C45 26 44 19 40 17 H24 C20 19 19 26 20 38 Z" fill="#2A2A2D" stroke="#64748B" stroke-width="1"/>
    <rect x="22" y="7" width="20" height="10" rx="3" fill="rgba(18,128,92,0.32)" stroke="#10B981" stroke-width="2"/>
    <circle cx="32" cy="12" r="2.8" fill="#10B981"/>
    <path d="M7 22 l6 6 m0 -6 l-6 6 M51 22 l6 6 m0 -6 l-6 6" stroke="#ED1A3B" stroke-width="2.6" stroke-linecap="round"/>
  `),
  zeepTang: toolIconSvg(`
    <rect x="6" y="13" width="17" height="26" rx="4" fill="#93c5fd" stroke="#2563eb" stroke-width="1.4"/>
    <rect x="6" y="22" width="17" height="8" fill="#fff" opacity=".88"/>
    <path d="M10 13 V8 H22 L27 11 H20 V13" fill="#e5e7eb" stroke="#6b7280"/>
    <circle cx="30" cy="9" r="2.2" fill="#38bdf8"/><circle cx="34" cy="14" r="1.7" fill="#38bdf8"/>
    <path d="M31 39 L44 24" stroke="#ED1A3B" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M40 41 L48 26" stroke="#ED1A3B" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M44 24 L59 10 M48 26 L61 16" stroke="#cbd5e1" stroke-width="4.8" stroke-linecap="round"/>
    <circle cx="46" cy="25" r="3.2" fill="#475569"/>
  `),
  ruimer: toolIconSvg(`
    <rect x="13" y="5" width="38" height="11" rx="5.5" fill="#ED7C1A"/>
    <rect x="28.5" y="16" width="7" height="27" fill="#cbd5e1" stroke="#64748b" stroke-width=".8"/>
    <path d="M28.5 21h7M28.5 25.5h7M28.5 30h7M28.5 34.5h7M28.5 39h7" stroke="#334155" stroke-width="1.6"/>
  `),
  veterNaald: toolIconSvg(`
    <rect x="9" y="5" width="34" height="10" rx="5" fill="#ED7C1A"/>
    <rect x="24" y="15" width="4.5" height="27" fill="#cbd5e1" stroke="#64748b" stroke-width=".7"/>
    <rect x="25.3" y="29" width="1.9" height="9" fill="#0f172a"/>
    <path d="M12 33 Q26 37 54 24" stroke="#a16207" stroke-width="5.5" stroke-linecap="round" fill="none"/>
  `),
  naaldUp: toolIconSvg(`
    <rect x="10" y="7" width="30" height="9" rx="4.5" fill="#ED7C1A"/>
    <rect x="23" y="16" width="4" height="24" fill="#cbd5e1" stroke="#64748b" stroke-width=".7"/>
    <path d="M47 38 V11 M41 17 L47 10 L53 17" stroke="#10B981" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  `),
  mesSnij: toolIconSvg(`
    <rect x="6" y="34" width="52" height="7" rx="2" fill="#334155"/>
    <rect x="28" y="25" width="4.5" height="10" rx="1.5" fill="#a16207"/>
    <rect x="34" y="25" width="4.5" height="10" rx="1.5" fill="#854d0e"/>
    <path d="M5 20 L29 20 L33 12 L5 12 Z" fill="#facc15" stroke="#a16207" stroke-width="1.2"/>
    <path d="M29 12 L48 12 L41 20 L29 20 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="1.1"/>
    <line x1="23" y1="27" x2="43" y2="27" stroke="#ED7C1A" stroke-width="1.5" stroke-dasharray="2.5 2"/>
  `),
  compZeep: toolIconSvg(`
    <rect x="5" y="25" width="24" height="15" rx="3" fill="#334155"/>
    <rect x="5" y="25" width="24" height="4.5" rx="2" fill="#ED7C1A"/>
    <circle cx="23" cy="15" r="10.5" fill="#fff" stroke="#334155" stroke-width="2.3"/>
    <path d="M23 15 L28.5 9.5" stroke="#ED1A3B" stroke-width="2.3" stroke-linecap="round"/>
    <rect x="40" y="15" width="16" height="25" rx="4" fill="#93c5fd" stroke="#2563eb" stroke-width="1.3"/>
    <rect x="40" y="24" width="16" height="7" fill="#fff" opacity=".88"/>
    <circle cx="44" cy="9" r="2.3" fill="#38bdf8"/><circle cx="51" cy="7" r="1.8" fill="#38bdf8"/><circle cx="56" cy="11" r="1.6" fill="#38bdf8"/>
  `),
  krijtKern: toolIconSvg(`
    <g transform="rotate(-24 22 22)">
      <rect x="5" y="15" width="30" height="9" rx="2.5" fill="#facc15" stroke="#a16207" stroke-width="1.2"/>
      <path d="M35 15 L42 19.5 L35 24 Z" fill="#fef9c3" stroke="#a16207" stroke-width="1.1"/>
    </g>
    <rect x="27" y="31" width="20" height="7" rx="3.5" fill="#ED1A3B"/>
    <rect x="47" y="33" width="13" height="3" fill="#cbd5e1" stroke="#64748b" stroke-width=".7"/>
    <rect x="34" y="24" width="6" height="20" rx="3" fill="#b91c1c"/>
  `),
  inspect: toolIconSvg(`
    <circle cx="27" cy="22" r="13" fill="#e0f2fe" stroke="#64748b" stroke-width="2.8"/>
    <path d="M21 22 l4 4 l8 -8" stroke="#12805C" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M37 31 L53 42" stroke="#ED7C1A" stroke-width="5.5" stroke-linecap="round"/>
  `),
  boorRuw: toolIconSvg(`
    <path d="M6 10 H27 Q32 10 32 15 V19 Q32 23 27 23 H20 L18 38 H10 L12 23 H6 Z" fill="#16a34a" stroke="#15803d" stroke-width="1.2"/>
    <rect x="32" y="14" width="5" height="5" fill="#475569"/>
    <rect x="37" y="15.2" width="13" height="2.8" fill="#e2e8f0" stroke="#64748b" stroke-width=".6"/>
    <ellipse cx="55" cy="28" rx="5.5" ry="13" fill="#a16207" stroke="#713f12" stroke-width="1.4"/>
    <rect x="42" y="26" width="8" height="4" fill="#cbd5e1"/>
  `),
  zuigVoor: toolIconSvg(`
    <rect x="6" y="13" width="22" height="26" rx="5" fill="#facc15" stroke="#a16207" stroke-width="1.2"/>
    <rect x="6" y="11" width="22" height="7" rx="3" fill="#334155"/>
    <path d="M28 17 Q39 12 40 26 V36" stroke="#94a3b8" stroke-width="3.5" fill="none"/>
    <rect x="44" y="12" width="15" height="27" rx="3.5" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/>
    <rect x="44" y="20" width="15" height="10" fill="#2563eb"/>
    <rect x="47.5" y="6" width="8" height="6" rx="1.5" fill="#334155"/>
  `),
  vulkCombi: toolIconSvg(`
    <rect x="5" y="18" width="20" height="21" rx="3" fill="#1e293b" stroke="#64748b"/>
    <rect x="5" y="24" width="20" height="7" fill="#facc15"/>
    <path d="M21 18 L32 6" stroke="#a16207" stroke-width="3.4" stroke-linecap="round"/>
    <rect x="29" y="32" width="31" height="7" rx="3.5" fill="#64748b"/>
    <rect x="29" y="37" width="31" height="2.6" rx="1.2" fill="#ED7C1A"/>
    <rect x="42" y="10" width="5.5" height="23" rx="2" fill="#475569"/>
    <rect x="43.2" y="5" width="3" height="6" fill="#cbd5e1"/>
  `),
  balansEind: toolIconSvg(`
    <rect x="5" y="20" width="31" height="20" rx="3" fill="#334155" stroke="#64748b"/>
    <rect x="9" y="24" width="12" height="6" rx="1" fill="#86efac"/>
    <path d="M7 20 Q20 5 34 20" fill="#ED7C1A"/>
    <circle cx="48" cy="28" r="11" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
    <circle cx="48" cy="28" r="5.5" fill="#e2e8f0"/>
  `),
};

const CHAPTER_PILLS = [
  { id: '0A', top: 'Stap 0A', sub: 'Veiligheid', part: 'A' },
  { id: '0B', top: 'Stap 0B', sub: 'Bandzones', part: 'A' },
  { id: 'A1', top: 'Stap A1', sub: 'Zeepsop/tang', part: 'A' },
  { id: 'A2', top: 'Stap A2', sub: 'Ruimen', part: 'A' },
  { id: 'A3', top: 'Stap A3', sub: 'Veter 2/3', part: 'A' },
  { id: 'A4', top: 'Stap A4', sub: 'Borg-lus', part: 'A' },
  { id: 'A5', top: 'Stap A5', sub: '3–4 mm', part: 'A' },
  { id: 'A6', top: 'Stap A6', sub: '2,3 bar', part: 'A' },
  { id: 'B1', top: 'Stap B1', sub: 'Krijt & 0 bar', part: 'B' },
  { id: 'B2', top: 'Stap B2', sub: 'Inner liner', part: 'B' },
  { id: 'B3', top: 'Stap B3', sub: '6 mm & ruwen', part: 'B' },
  { id: 'B4', top: 'Stap B4', sub: 'Voorreiniger', part: 'B' },
  { id: 'B5', top: 'Stap B5', sub: 'Mat & combi', part: 'B' },
  { id: 'B6', top: 'Stap B6', sub: '0 g balans', part: 'B' },
];

/**
 * Safe SVG Pill Builder: guarantees >= 14px horizontal and >= 5px vertical internal padding
 * so render_frames.js pill padding audit passes with wide margin on every font weight.
 */
function svgPill(cx, cy, text, opts = {}) {
  const fs = opts.fs || 15;
  const fw = opts.fw || 800;
  const padX = opts.padX || 20;
  const estCharW = fs * 0.62;
  const w = Math.max(opts.minW || 84, Math.round(text.length * estCharW + padX * 2));
  const h = opts.h || Math.round(fs + 18);
  const x = opts.left != null ? opts.left : Math.round(cx - w / 2);
  const y = Math.round(cy - h / 2);
  const bg = opts.bg || '#1F242D';
  const stroke = opts.stroke || 'rgba(255,255,255,0.22)';
  const sw = opts.sw || 1.6;
  const fg = opts.fg || '#F8FAFC';
  const rx = opts.rx != null ? opts.rx : Math.round(h / 2);
  const idAttr = opts.id ? ` id="${opts.id}"` : '';
  const styleAttr = opts.hide ? ' style="display:none"' : '';
  return `<g${idAttr}${styleAttr}>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${bg}" stroke="${stroke}" stroke-width="${sw}"/>
    <text x="${Math.round(x + w / 2)}" y="${Math.round(cy + fs * 0.35)}" text-anchor="middle" font-family="Inter,Segoe UI,sans-serif" font-size="${fs}" font-weight="${fw}" fill="${fg}">${text}</text>
  </g>`;
}

function buildSharedSvgDefs(prefix) {
  return `<defs>
    <pattern id="${prefix}Grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="rgba(148,163,184,0.07)" stroke-width="1"/>
    </pattern>
    <radialGradient id="${prefix}Glow" cx="50%" cy="46%" r="58%">
      <stop offset="0%" stop-color="#272422"/>
      <stop offset="65%" stop-color="#181716"/>
      <stop offset="100%" stop-color="#111010"/>
    </radialGradient>
    <linearGradient id="${prefix}Rubber" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#36383D"/>
      <stop offset="50%" stop-color="#25262A"/>
      <stop offset="100%" stop-color="#191A1D"/>
    </linearGradient>
    <linearGradient id="${prefix}Steel" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#94A3B8"/>
      <stop offset="45%" stop-color="#F1F5F9"/>
      <stop offset="100%" stop-color="#64748B"/>
    </linearGradient>
    <linearGradient id="${prefix}Butyl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#6B3F1D"/>
      <stop offset="48%" stop-color="#A86B32"/>
      <stop offset="100%" stop-color="#5C3416"/>
    </linearGradient>
    <linearGradient id="${prefix}Liner" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#52565E"/>
      <stop offset="100%" stop-color="#383B42"/>
    </linearGradient>
    <linearGradient id="${prefix}Air" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(56,189,248,0.22)"/>
      <stop offset="100%" stop-color="rgba(14,165,233,0.06)"/>
    </linearGradient>
    <pattern id="${prefix}Cords" width="16" height="22" patternUnits="userSpaceOnUse">
      <rect width="16" height="22" fill="#8E96A0"/>
      <circle cx="8" cy="11" r="4.2" fill="#475569" stroke="#E2E8F0" stroke-width="1"/>
    </pattern>
    <pattern id="${prefix}RustCords" width="16" height="22" patternUnits="userSpaceOnUse">
      <rect width="16" height="22" fill="#7C3F1E"/>
      <circle cx="8" cy="11" r="4.4" fill="#C2410C" stroke="#FDBA74" stroke-width="1"/>
    </pattern>
    <pattern id="${prefix}Ply" width="12" height="22" patternUnits="userSpaceOnUse">
      <rect width="12" height="22" fill="#B88E58"/>
      <line x1="0" y1="22" x2="12" y2="0" stroke="#7C582B" stroke-width="2.2"/>
    </pattern>
    <pattern id="${prefix}Buff" width="8" height="8" patternUnits="userSpaceOnUse">
      <rect width="8" height="8" fill="#32353B"/>
      <circle cx="2" cy="2" r="1.1" fill="#94A3B8" opacity="0.55"/>
      <circle cx="6" cy="6" r="0.9" fill="#0F172A" opacity="0.7"/>
    </pattern>
  </defs>`;
}

function buildRailTemplate(prefix, iconKey, badgeTxt, titleTxt, bullets, whyHeadline, goodTxt, badTxt, theme = 'orange') {
  const accent = theme === 'green' ? '#10B981' : (theme === 'warn' ? '#F59E0B' : '#ED7C1A');
  const badgeBg = theme === 'green' ? 'rgba(16,185,129,0.18)' : (theme === 'warn' ? 'rgba(245,158,11,0.20)' : 'rgba(237,124,26,0.20)');
  return `
    <div class="rail-card" id="${prefix}-rail-action">
      <div class="rc-head">
        <div class="rc-icon-box" id="${prefix}-rail-icon">${ICONS[iconKey] || ICONS.zeepTang}</div>
        <div class="rc-meta">
          <span class="rc-badge" id="${prefix}-rail-badge" style="background:${badgeBg};color:${accent};border-color:${accent}">${badgeTxt}</span>
          <h3 class="rc-title" id="${prefix}-rail-title">${titleTxt}</h3>
        </div>
      </div>
      <ul class="rc-bullets" id="${prefix}-rail-bullets">
        ${bullets.map((b) => `<li>${b}</li>`).join('')}
      </ul>
    </div>
    <div class="rail-why-card" id="${prefix}-rail-why" style="border-color:${accent}">
      <div class="rw-kicker" style="color:${accent}">💡 WAAROM DOE JE DIT ZO?</div>
      <p class="rw-main" id="${prefix}-why-text">${whyHeadline}</p>
      <div class="rw-compare">
        <div class="rw-pill rw-good" id="${prefix}-why-good">✓ ${goodTxt}</div>
        <div class="rw-pill rw-bad" id="${prefix}-why-bad">✕ ${badTxt}</div>
      </div>
    </div>
  `;
}

function buildStudioCss() {
  return `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1920px; height: 1080px; overflow: hidden;
      background: #0F0E0E; color: #F8FAFC;
      font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    #top-accent {
      position: absolute; left: 0; top: 0; width: 1920px; height: 6px;
      background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 52%, #12805C 100%);
    }
    #top-bar {
      position: absolute; left: 48px; top: 10px; width: 1824px; height: 74px;
      background: linear-gradient(180deg, #1E1C1B 0%, #171615 100%);
      border: 1px solid rgba(255,255,255,0.11); border-radius: 16px;
      padding: 0 24px; display: flex; align-items: center; justify-content: space-between;
      box-shadow: 0 10px 28px rgba(0,0,0,0.45);
    }
    .tb-left { display: flex; align-items: center; gap: 20px; }
    .tb-divider { width: 1.5px; height: 38px; background: rgba(255,255,255,0.14); }
    .tb-part-badge {
      padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 800;
      letter-spacing: 0.06em; text-transform: uppercase;
      background: rgba(237,124,26,0.20); color: #FDBA74; border: 1px solid rgba(237,124,26,0.55);
    }
    .tb-title { font-size: 21px; font-weight: 800; color: #F8FAFC; letter-spacing: -0.01em; }
    .tb-right { display: flex; align-items: center; gap: 12px; }
    .tb-spec-pill {
      padding: 7px 15px; border-radius: 10px; background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.12); font-size: 14px; font-weight: 700; color: #CBD5E1;
    }
    .tb-spec-pill strong { color: #FFFFFF; }

    /* Band 2: Main Stage y = 94..892 (h = 798px) */
    #main-stage {
      position: absolute; left: 48px; top: 94px; width: 1824px; height: 798px;
      overflow: hidden;
    }
    .scene-pane {
      position: absolute; left: 0; top: 0; width: 1824px; height: 798px;
      display: none; align-items: stretch; justify-content: space-between;
    }
    .stage-left {
      width: 1300px; height: 798px; border-radius: 22px; overflow: hidden;
      background: #151413; border: 1.5px solid rgba(255,255,255,0.13);
      box-shadow: 0 18px 44px rgba(0,0,0,0.55); position: relative;
    }
    .stage-rail {
      width: 500px; height: 798px; display: flex; flex-direction: column;
      justify-content: space-between; gap: 18px;
    }
    .rail-card {
      height: 382px; border-radius: 22px; padding: 24px 26px;
      background: linear-gradient(180deg, #201E1D 0%, #181716 100%);
      border: 1.5px solid rgba(255,255,255,0.13);
      box-shadow: 0 14px 34px rgba(0,0,0,0.42);
      display: flex; flex-direction: column; justify-content: flex-start; gap: 18px;
      overflow: hidden;
    }
    .rc-head { display: flex; align-items: center; gap: 16px; }
    .rc-icon-box {
      width: 78px; height: 60px; border-radius: 14px;
      background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .tool-svg { width: 64px; height: 46px; display: block; }
    .rc-meta { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .rc-badge {
      align-self: flex-start; padding: 4px 12px; border-radius: 999px;
      font-size: 12.5px; font-weight: 800; letter-spacing: 0.06em;
      border: 1px solid #ED7C1A; text-transform: uppercase;
    }
    .rc-title { font-size: 23px; font-weight: 800; color: #FFFFFF; line-height: 1.2; }
    .rc-bullets {
      list-style: none; display: flex; flex-direction: column; gap: 12px;
      padding-top: 4px;
    }
    .rc-bullets li {
      position: relative; padding-left: 24px; font-size: 17.5px; line-height: 1.42;
      color: #E2E8F0; font-weight: 500;
    }
    .rc-bullets li::before {
      content: ''; position: absolute; left: 0; top: 9px; width: 10px; height: 10px;
      border-radius: 50%; background: #ED7C1A; box-shadow: 0 0 10px rgba(237,124,26,0.7);
    }
    .rc-bullets strong { color: #FFFFFF; font-weight: 800; }

    .rail-why-card {
      height: 396px; border-radius: 22px; padding: 24px 26px;
      background: linear-gradient(180deg, #231F1C 0%, #191715 100%);
      border: 2px solid #ED7C1A;
      box-shadow: 0 14px 36px rgba(0,0,0,0.48);
      display: flex; flex-direction: column; justify-content: space-between;
      overflow: hidden;
    }
    .rw-kicker {
      font-size: 14px; font-weight: 900; letter-spacing: 0.07em; text-transform: uppercase;
    }
    .rw-main {
      font-size: 19px; line-height: 1.44; font-weight: 700; color: #F8FAFC;
    }
    .rw-main strong { color: #FDBA74; font-weight: 800; }
    .rw-compare { display: flex; flex-direction: column; gap: 10px; }
    .rw-pill {
      padding: 11px 15px; border-radius: 13px; font-size: 15.5px; font-weight: 700; line-height: 1.3;
    }
    .rw-good {
      background: rgba(16,185,129,0.16); border: 1px solid rgba(16,185,129,0.52); color: #A7F3D0;
    }
    .rw-bad {
      background: rgba(237,26,59,0.16); border: 1px solid rgba(237,26,59,0.52); color: #FECDD3;
    }

    /* Band 3: Live Voice Equalizer & Progressive Subtitle Bar y = 902..1002 (h = 100px) */
    #studio-sub {
      position: absolute; left: 48px; top: 902px; width: 1824px; height: 100px;
      border-radius: 18px; padding: 0 26px;
      background: linear-gradient(180deg, #1E1D1C 0%, #161514 100%);
      border: 1.5px solid rgba(255,255,255,0.13);
      display: flex; align-items: center; gap: 20px;
      box-shadow: 0 12px 28px rgba(0,0,0,0.45); overflow: hidden;
    }
    #studio-wave {
      width: 44px; height: 46px; border-radius: 12px;
      background: rgba(237,124,26,0.14); border: 1px solid rgba(237,124,26,0.40);
      display: flex; align-items: center; justify-content: center; gap: 4px; flex-shrink: 0;
    }
    .sw-bar {
      width: 5px; height: 8px; border-radius: 99px;
      background: linear-gradient(180deg, #FDBA74 0%, #ED7C1A 100%);
    }
    #sub-step-chip {
      padding: 7px 15px; border-radius: 10px; font-size: 14px; font-weight: 800;
      letter-spacing: 0.05em; background: #ED7C1A; color: #FFFFFF;
      white-space: nowrap; flex-shrink: 0;
    }
    #sub-text {
      flex: 1; height: 84px; display: flex; align-items: center; flex-wrap: wrap;
      gap: 8px; font-size: 22.5px; font-weight: 700; color: #F8FAFC;
      line-height: 1.38; padding-bottom: 6px; overflow: hidden;
    }
    .cap-chunk {
      display: inline-block; padding-bottom: 3px; border-bottom: 3px solid transparent;
    }
    .cap-chunk.is-past { color: #CBD5E1; }
    .cap-chunk.is-now { color: #FFFFFF; border-bottom-color: #ED7C1A; }
    .cap-chunk.is-next { color: rgba(203,213,225,0.42); }

    /* Band 4: 14-Step Progress Strip y = 1012..1066 (h = 54px) + Hairline y = 1075..1080 */
    #chap-bar {
      position: absolute; left: 48px; top: 1012px; width: 1824px; height: 54px;
      display: grid; grid-template-columns: repeat(14, 1fr); gap: 8px;
    }
    .chap-seg {
      border-radius: 11px; padding: 5px 6px;
      background: #181716; border: 1px solid rgba(255,255,255,0.10);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      overflow: hidden;
    }
    .chap-seg .c-top { font-size: 11.5px; font-weight: 800; color: #94A3B8; line-height: 1.15; }
    .chap-seg .c-sub { font-size: 11px; font-weight: 600; color: #64748B; line-height: 1.15; white-space: nowrap; }
    .chap-seg.is-done {
      background: rgba(18,128,92,0.22); border-color: rgba(16,185,129,0.55);
    }
    .chap-seg.is-done .c-top { color: #6EE7B7; }
    .chap-seg.is-done .c-sub { color: #D1FAE5; }
    .chap-seg.is-active {
      background: linear-gradient(180deg, rgba(237,124,26,0.34) 0%, rgba(237,26,59,0.24) 100%);
      border-color: #FDBA74; box-shadow: 0 0 14px rgba(237,124,26,0.35);
    }
    .chap-seg.is-active .c-top { color: #FFFFFF; }
    .chap-seg.is-active .c-sub { color: #FFEDD5; }

    #global-prog {
      position: absolute; left: 0; top: 1075px; width: 1920px; height: 5px;
      background: rgba(255,255,255,0.08);
    }
    #global-prog-fill {
      height: 100%; width: 0%;
      background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 55%, #10B981 100%);
    }
  `;
}

module.exports = {
  WESTPOORT_MARK_PATH,
  westpoortLogoSvg,
  ICONS,
  CHAPTER_PILLS,
  svgPill,
  buildSharedSvgDefs,
  buildRailTemplate,
  buildStudioCss,
};
