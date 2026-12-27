'use strict';

/**
 * BTVMW Oefenwerkplaats — Exercise 3 "Band proppen" v3.0 Fullscreen Cinema Shell
 * Eliminates the right text rail completely (Mayer Split-Attention & Redundancy fix):
 *   - 100% Fullscreen 1824x810 Mechanical Cinema Stage (y = 88..898)
 *   - Clean Lower-Third Voice Equalizer + Spotlight Indicator + Progressive Subtitle (y = 906..996)
 *   - 4 Chunked Working-Memory Phase Blocks with live internal progress fill (y = 1004..1066)
 */

const WESTPOORT_MARK_PATH =
  'M683 272l-12 5-14 8-8 8-9 12-5 16-1 6-1 14 1 14 4 12 3 6 8 12 12 10 12 7 14 4 16 1 10-1 16-4 9-5 14-10 4-4 4-6 5-10 5-16v-22l-2-12-5-12-6-10-6-7-14-10-16-6-10-1-12-1ZM355 274l-1 1v10l1 118 2 1h16l3-1v-98l1-6 5 10 14 42 2 2 10 30 8 20 1 1h14l1-1 3-8 27-74 2-2 4-14 3-6 1 4v100l9 1h10l2-1 1-4v-124l-1-1h-34l-7 15-4 14-2 2-21 57h-2l-33-87-1-1ZM523 275l-1 2v122l2 4 5 1h46l20-4 6-3 8-6 6-8 3-8 1-10-2-8-5-10-5-5-6-4-8-3 9-6 5-4 5-10 1-12-1-6-5-10-4-4-12-7-10-2h-52ZM715 384l-10 2h-6l-10-2-6-2-10-6-4-5-4-6-5-10-2-10v-14l2-10 6-12 7-7 8-6 6-2 8-2h14l10 3 8 4 6 5 7 9 3 8 3 10v10l-2 12-2 6-4 8-5 6-8 6ZM546 295l1-1h28l6 2 4 3 3 4 2 6-1 6-2 4-6 5-6 2h-28l-1-1ZM546 347l-1-1 28 1 8 1 9 5 2 4 1 6-1 8-2 4-5 4-4 2-8 2h-8l-20 1-1-1ZM476 461l-2 2v132l1 3 2 1h18l1-2 1-4v-128l-1-4-17-1ZM523 462l-1 135 1 1 2 1h18l2-2v-132l-1-4-17-1ZM347 579l-18-13-2 1-8 7-6 4-6 2-10 1-8-1-8-3-10-6-4-4-5-6-4-8-2-6-1-12 1-14 3-8 6-10 3-4 9-6 12-5h18l10 4 8 7h2l17-12-1-2-2-2-10-8-12-6-10-3h-22l-8 2-12 5-10 5-6 5-4 4-7 10-3 6-4 10-2 12-1 12 2 16 3 8 4 8 4 7 6 7 4 4 10 7 8 3 6 2 12 3h20l10-2 16-8 11-11ZM407 601l12-2 6-2 10-5 6-6 8-11 3-8 1-12-1-12-2-6-4-8-5-6-8-7-8-4-6-2-12-2-6 1-16 3-8 5-6 5-6 7-4 8-3 8v20l4 10 7 11 6 5 10 6 8 3ZM650 583l-11-9-4-2-4 4-8 5-10 2-8-1-6-2-4-3-5-8-1-5 2-1h62l2-1v-9l-1-12-5-12-4-6-6-7-8-4-8-3h-14l-10 2-10 4-8 6-5 4-6 10-3 10-1 16 4 14 7 10 4 4 6 5 6 3 8 3 12 1 14-2 6-2 10-5 7-7ZM743 589l1 2v8l-2 10-6 8-9 5h-12l-10-1-8-4-10-7-13 17v2l3 2 10 6 6 2 10 3h26l10-3 10-5 8-8 5-9 4-10v-94l-1-2h-18l-1 2v8l-1 1-8-7-10-5-8-1-6-1-10 2-6 2-8 5-8 8-3 4-4 8-2 8v6l1 14 4 12 4 6 4 5 4 4 6 3 10 4 8 1h10l12-4ZM870 583l-15-11-2 1-6 5-6 4-8 1-8-1-8-3-4-3-4-9-1-2 1-2h64l2-2-1-16-2-8-3-8-8-10-6-5-4-2h-2l-2-2-10-1h-8l-12 2-8 3-8 6-8 9-7 14v22l3 8 4 8 4 5 4 4 8 5 8 4 13 2h7l10-1 10-5 6-4 6-6ZM633 545l-4 1h-38l-3-1 4-10 7-7 6-2h8l10 2 4 3 4 6ZM852 545l-1 1h-42l-1-1 2-8 5-6 4-3 4-2h8l8 1 4 2 4 3 4 7ZM405 529l10 1 6 4 3 3 5 8 1 10v6l-2 6-6 8-7 4-10 2-8-1-8-5-4-4-3-4-2-6v-12l2-4 3-7 6-5 8-4ZM719 529l10 1 6 3 4 3 2 3 3 6 2 8-2 12-5 7-4 4-4 2-8 2-8-1-10-3-6-7-3-4-2-6 1-10 4-10 6-6 4-2ZM90 665v2l1 4 36 122 2 1h18l2-1 22-72 5-18 3-6 29 96 1 1h20l2-1 25-84v-4l2-2 9-34v-4l-6-1-16 1-10 36-9 34-1 2-3 12-3 8-28-92-4-1-19 1-2 4-27 88-10-36-1-2-7-30-1-2-3-14-1-2-1-4-1-2-1-1h-20ZM474 681v2l-1 23h-16l-1 1-1 2v14l1 2h15l2 1 1 1v44l1 8 3 8 3 4 4 2 8 3h18l4-1 5-2v-14l-1-3-10 2-4-1-6-2-2-4-1-4v-40l1-1 22-1 1-2-1-16-6-1h-16l-1-1v-22l-1-2ZM966 681l-1 4v20l-2 1h-12l-3 1-1 8 1 10 1 1 14-1 2 2v40l1 12 2 6 5 6 4 3 6 2h20l4-1 5-2v-14l-1-3-10 2-8-2-4-5-1-4v-40l1-2 18 1 4-1 1-2-1-16-4-1h-18l-1-1v-20l-1-4ZM355 779l-12-10-2-1h-2l-6 5-8 4-4 1h-10l-6-2-7-5-4-6-1-6 2-1h58l6-1 1-8-2-14-6-14-5-6-6-5-6-3-10-3h-12l-16 4-8 5-8 7-5 7-3 8-2 8v14l2 10 4 8 4 5 7 7 11 6 6 2 14 1h8l8-2 12-7 7-6ZM387 770l-10 9-4 4 2 2 8 6 6 3 8 2h22l12-4 8-7 4-6 2-8v-6l-2-8-4-6-6-4-6-3-18-4-6-2-4-3-1-2v-4l3-4 8-3h6l4 2 5 3 3 3h2l12-11 1-2-3-3-8-6-4-1-10-3-16 1-10 3-7 5-6 8-2 4v12l1 4 2 4 5 6 5 3 10 3 14 3 6 3 2 2 2 6-2 4-4 3-6 2h-4l-8-2-6-4-4-4ZM561 718l-1-1v-10l-3-1h-16l-2 1v128l2 1h18l1-1 1-2v-47l2-1 4 4 8 5 8 2h14l10-2 11-7 6-6 4-6 3-8 2-8 1-12-2-12-2-6-5-8-8-8-10-6-10-3h-14l-8 3-4 2-8 6ZM689 705l-8 2-8 3-6 4-7 7-4 6-4 10-2 8v12l3 10 6 11 6 6 8 6 8 4 8 2h20l12-4 6-4 6-5 5-6 6-10 2-16-1-10-3-10-6-10-6-6-9-6-14-4ZM801 704l-8 3-9 4-7 5-6 7-3 4-4 10-2 8v12l3 10 4 8 6 8 6 5 10 5 8 3h22l12-5 6-3 8-7 4-6 4-8 3-10v-10l-2-10-4-10-4-6-7-7-6-4-10-4-6-1ZM901 718l-1-11-1-1-20 1-1 2v82l1 3h20l2-1-1-46 3-10 6-7 6-3 8-1 10 1 1-2v-20l-7-1h-6l-8 3-6 4ZM336 741l-1 1h-32l-9-1-1-2 1-4 5-8 6-5 10-1 10 2 7 4 4 6 1 4ZM593 776h-10l-6-1-10-6-5-8-2-8v-4l3-10 2-4 3-4 7-5 10-2h6l6 2 4 3 4 4 3 4 2 4 1 10-1 8-3 6-3 4-3 3ZM705 776h-10l-8-2-8-6-4-7-3-10 2-10 2-4 4-6 7-5 10-2h6l6 2 8 6 3 5 2 4 2 10-2 10-4 6-3 3-6 4ZM817 776h-10l-8-2-5-3-3-3-5-7-1-8-1-4 1-4 3-8 5-7 8-4 6-2h8l6 2 8 6 5 9 2 10-3 10-3 6-3 3-6 4Z';

function westpoortLogoSvg(heightPx = 44) {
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

/**
 * Safe SVG Pill Builder: guarantees >= 16px horizontal and >= 5px vertical internal padding
 * with solid high-contrast backgrounds so text never bleeds over patterns.
 */
function svgPill(cx, cy, text, opts = {}) {
  const fs = opts.fs || 17;
  const fw = opts.fw || 800;
  const padX = opts.padX || 22;
  const estCharW = fs * 0.62;
  const w = Math.max(opts.minW || 92, Math.round(text.length * estCharW + padX * 2));
  const h = opts.h || Math.round(fs + 20);
  const x = opts.left != null ? opts.left : Math.round(cx - w / 2);
  const y = Math.round(cy - h / 2);
  const bg = opts.bg || '#1A1F28';
  const stroke = opts.stroke || 'rgba(255,255,255,0.26)';
  const sw = opts.sw || 1.8;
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
    <pattern id="${prefix}Grid" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M36 0H0V36" fill="none" stroke="rgba(148,163,184,0.065)" stroke-width="1"/>
    </pattern>
    <radialGradient id="${prefix}Glow" cx="50%" cy="45%" r="60%">
      <stop offset="0%" stop-color="#262320"/>
      <stop offset="65%" stop-color="#171615"/>
      <stop offset="100%" stop-color="#100F0F"/>
    </radialGradient>
    <linearGradient id="${prefix}Sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#172438"/>
      <stop offset="100%" stop-color="#283A52"/>
    </linearGradient>
    <linearGradient id="${prefix}Car" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#CBD5E1"/>
      <stop offset="55%" stop-color="#7F90A4"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <linearGradient id="${prefix}Glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#93C5FD"/>
      <stop offset="100%" stop-color="#1E3A5F"/>
    </linearGradient>
    <linearGradient id="${prefix}Rubber" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#383B42"/>
      <stop offset="50%" stop-color="#25272C"/>
      <stop offset="100%" stop-color="#18191D"/>
    </linearGradient>
    <linearGradient id="${prefix}Steel" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#94A3B8"/>
      <stop offset="48%" stop-color="#F8FAFC"/>
      <stop offset="100%" stop-color="#64748B"/>
    </linearGradient>
    <linearGradient id="${prefix}Butyl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#6B3F1D"/>
      <stop offset="48%" stop-color="#B07035"/>
      <stop offset="100%" stop-color="#5C3416"/>
    </linearGradient>
    <linearGradient id="${prefix}Liner" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#545861"/>
      <stop offset="100%" stop-color="#383B42"/>
    </linearGradient>
    <linearGradient id="${prefix}Air" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(56,189,248,0.22)"/>
      <stop offset="100%" stop-color="rgba(14,165,233,0.06)"/>
    </linearGradient>
    <pattern id="${prefix}Cords" width="18" height="24" patternUnits="userSpaceOnUse">
      <rect width="18" height="24" fill="#8E96A0"/>
      <circle cx="9" cy="12" r="4.6" fill="#475569" stroke="#E2E8F0" stroke-width="1.1"/>
    </pattern>
    <pattern id="${prefix}RustCords" width="18" height="24" patternUnits="userSpaceOnUse">
      <rect width="18" height="24" fill="#7C3F1E"/>
      <circle cx="9" cy="12" r="4.8" fill="#C2410C" stroke="#FDBA74" stroke-width="1.1"/>
    </pattern>
    <pattern id="${prefix}Ply" width="14" height="24" patternUnits="userSpaceOnUse">
      <rect width="14" height="24" fill="#B88E58"/>
      <line x1="0" y1="24" x2="14" y2="0" stroke="#7C582B" stroke-width="2.4"/>
    </pattern>
    <pattern id="${prefix}Buff" width="8" height="8" patternUnits="userSpaceOnUse">
      <rect width="8" height="8" fill="#32353B"/>
      <circle cx="2" cy="2" r="1.2" fill="#94A3B8" opacity="0.58"/>
      <circle cx="6" cy="6" r="1.0" fill="#0F172A" opacity="0.72"/>
    </pattern>
  </defs>`;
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
      position: absolute; left: 48px; top: 10px; width: 1824px; height: 68px;
      background: linear-gradient(180deg, #1E1C1B 0%, #161514 100%);
      border: 1px solid rgba(255,255,255,0.12); border-radius: 15px;
      padding: 0 24px; display: flex; align-items: center; justify-content: space-between;
      box-shadow: 0 10px 26px rgba(0,0,0,0.45);
    }
    .tb-left { display: flex; align-items: center; gap: 18px; }
    .tb-divider { width: 1.5px; height: 34px; background: rgba(255,255,255,0.14); }
    .tb-part-badge {
      padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 800;
      letter-spacing: 0.06em; text-transform: uppercase;
      background: rgba(237,124,26,0.20); color: #FDBA74; border: 1px solid rgba(237,124,26,0.55);
    }
    .tb-title { font-size: 20.5px; font-weight: 800; color: #F8FAFC; letter-spacing: -0.01em; }
    .tb-right { display: flex; align-items: center; gap: 12px; }
    .tb-spec-pill {
      padding: 6px 15px; border-radius: 10px; background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.12); font-size: 14px; font-weight: 700; color: #CBD5E1;
    }
    .tb-spec-pill strong { color: #FFFFFF; }

    /* Band 2: 100% Fullscreen Cinema Stage y = 86..896 (w = 1824px, h = 810px) */
    #main-stage {
      position: absolute; left: 48px; top: 86px; width: 1824px; height: 810px;
      border-radius: 24px; overflow: hidden; background: #100F0E;
    }
    .scene-pane {
      position: absolute; left: 0; top: 0; width: 1824px; height: 810px;
      display: none; align-items: stretch; justify-content: space-between;
      border-radius: 24px; overflow: hidden; transform-origin: center center;
    }
    .stage-full {
      width: 1824px; height: 810px; border-radius: 24px; overflow: hidden;
      background: #141312; border: 1.5px solid rgba(255,255,255,0.13);
      box-shadow: 0 20px 48px rgba(0,0,0,0.55); position: relative;
    }

    /* YouTube-Explainer v2 14-deg Diagonal Speed-Slash & Phase Stinger Overlay */
    #yt-slash-overlay {
      position: absolute; inset: 0; z-index: 60; pointer-events: none;
      display: none; overflow: hidden; border-radius: 24px;
    }
    .yt-slash-ribbon {
      position: absolute; top: 0; width: 162px; height: 100%;
      transform: skewX(-14deg);
      background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 48%, #FFFFFF 82%, rgba(255,255,255,0) 100%);
      box-shadow: 0 0 46px rgba(237,124,26,0.72);
    }
    .yt-slash-trail {
      position: absolute; top: 0; width: 46px; height: 100%;
      transform: skewX(-14deg);
      background: linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(253,186,116,0.88) 100%);
      box-shadow: 0 0 24px rgba(255,255,255,0.55);
    }
    .yt-slash-accent {
      position: absolute; top: 0; width: 18px; height: 100%;
      transform: skewX(-14deg);
      background: rgba(237,124,26,0.82);
    }
    #yt-stinger-pill {
      position: absolute; left: 50%; top: 50%;
      transform: translate(-50%, -50%) scale(0.9);
      padding: 16px 38px; border-radius: 999px;
      background: linear-gradient(180deg, rgba(22,20,19,0.97) 0%, rgba(14,13,13,0.97) 100%);
      border: 2.5px solid #ED7C1A;
      box-shadow: 0 24px 58px rgba(0,0,0,0.82), 0 0 38px rgba(237,124,26,0.48);
      display: flex; align-items: center; gap: 16px; white-space: nowrap;
    }
    #yt-stinger-tag {
      padding: 6px 15px; border-radius: 999px; background: #ED7C1A; color: #FFFFFF;
      font-size: 14px; font-weight: 900; letter-spacing: 0.08em; text-transform: uppercase;
    }
    #yt-stinger-title {
      font-family: 'Anton', 'Inter', sans-serif; font-size: 32px; letter-spacing: 0.02em;
      color: #FFFFFF; text-transform: uppercase;
    }

    /* Unified Series Mentor Tip & Truc Card (.wp-tip-card — shared by Video A v9.0 & Video B v5.0) */
    .wp-tip-card {
      border-radius: 16px; padding: 12px 16px;
      background: linear-gradient(135deg, #231910 0%, #191614 100%);
      border: 1.8px solid #F59E0B;
      box-shadow: 0 10px 24px rgba(0,0,0,0.34);
      display: flex; flex-direction: column; gap: 5px;
      color: #F8FAFC; overflow: hidden;
    }
    .wp-tip-card.is-emerald {
      background: linear-gradient(135deg, #10241C 0%, #141817 100%);
      border-color: #10B981;
    }
    .wp-tip-top {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .wp-tip-pill {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 3px 10px; border-radius: 999px;
      background: rgba(245,158,11,0.22); border: 1px solid #F59E0B;
      color: #FDE68A; font-size: 11.5px; font-weight: 900;
      letter-spacing: 0.07em; text-transform: uppercase; white-space: nowrap;
    }
    .wp-tip-card.is-emerald .wp-tip-pill {
      background: rgba(16,185,129,0.22); border-color: #10B981; color: #A7F3D0;
    }
    .wp-tip-ref {
      font-size: 11px; font-weight: 800; color: #94A3B8; letter-spacing: 0.04em; white-space: nowrap;
    }
    .wp-tip-title {
      font-size: 15px; font-weight: 900; color: #FFFFFF; line-height: 1.24;
    }
    .wp-tip-body {
      font-size: 13px; font-weight: 600; color: #E2E8F0; line-height: 1.34;
    }
    .wp-tip-body strong { color: #FDE68A; font-weight: 800; }
    .wp-tip-card.is-emerald .wp-tip-body strong { color: #6EE7B7; }

    /* Unified 2-Zone Split-Cinema Layout & Authentic Westpoort Light-Card Dock (src/core.css tokens) */
    :root {
      --wp-red: #ED7C1A;
      --wp-logo-red: #ED1A3B;
      --wp-dark: #1B1918;
      --wp-bg: #F4F5F7;
      --wp-ok: #12805C;
      --wp-warn: #B45309;
    }
    .split-stage-wrap {
      position: absolute; inset: 0; padding: 20px 24px;
      display: flex; align-items: stretch; justify-content: space-between; gap: 24px;
      pointer-events: none;
    }
    .stage-3d-left {
      width: 1144px; height: 770px; border-radius: 20px; position: relative; overflow: hidden;
      border: 1.5px solid rgba(255,255,255,0.14);
      background: radial-gradient(circle at 52% 44%, rgba(38,34,30,0.45) 0%, rgba(16,15,15,0.72) 100%);
      box-shadow: inset 0 0 36px rgba(0,0,0,0.45);
      flex-shrink: 0;
    }
    .ex3-dock {
      width: 608px; height: 770px; border-radius: 20px; padding: 14px 16px;
      background: var(--wp-bg); color: var(--wp-dark);
      border: 2px solid rgba(255,255,255,0.22);
      box-shadow: 0 18px 42px rgba(0,0,0,0.55);
      display: flex; flex-direction: column; justify-content: space-between; gap: 10px;
      overflow: hidden; flex-shrink: 0;
    }
    .ex3-dock-hdr {
      background: #1B1918; color: #FFFFFF; border-radius: 13px; padding: 9px 14px;
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      border-bottom: 3px solid var(--wp-red);
    }
    .ex3-dock-hdr.is-b { border-bottom-color: var(--wp-ok); }
    .ex3-dock-kicker {
      font-size: 11px; font-weight: 900; letter-spacing: 0.07em; color: #FDBA74; text-transform: uppercase;
    }
    .ex3-dock-hdr.is-b .ex3-dock-kicker { color: #6EE7B7; }
    .ex3-dock-appname {
      font-size: 14px; font-weight: 800; color: #FFFFFF; line-height: 1.2;
    }
    .ex3-score-row {
      display: flex; align-items: center; gap: 7px; flex-shrink: 0;
    }
    .ex3-stat-chip {
      padding: 4px 9px; border-radius: 8px; font-size: 11.5px; font-weight: 800;
      background: rgba(255,255,255,0.10); color: #F8FAFC; white-space: nowrap;
    }
    .ex3-stat-chip.ok { background: #ECFDF5; color: #065F46; border: 1px solid #34D399; }
    .ex3-parts-bar {
      display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
    }
    .ex3-part-pill {
      padding: 7px 11px; border-radius: 10px; font-size: 12px; font-weight: 800;
      text-align: center; background: #E5E7EB; color: #4B5563; border: 1.5px solid #D1D5DB;
      white-space: nowrap;
    }
    .ex3-part-pill.is-active {
      background: #1B1918; color: #FFFFFF; border-color: #ED7C1A;
      box-shadow: 0 4px 10px rgba(27,25,24,0.18);
    }
    .ex3-part-pill.is-done {
      background: #ECFDF5; color: #065F46; border-color: #34D399;
    }
    .wp-light-card {
      background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 14px;
      padding: 11px 13px; box-shadow: 0 3px 10px rgba(15,23,42,0.06);
      display: flex; flex-direction: column; gap: 7px; overflow: hidden;
    }
    .wp-card-lbl {
      font-size: 11px; font-weight: 900; letter-spacing: 0.06em; color: #64748B;
      text-transform: uppercase; display: flex; align-items: center; justify-content: space-between;
    }
    .wp-rep-pill {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 3px 10px; border-radius: 999px; background: #1B1918; color: #FFFFFF;
      font-size: 11px; font-weight: 800;
    }
    .wp-rep-dot {
      width: 7px; height: 7px; border-radius: 50%; background: rgba(255,255,255,0.28); display: inline-block;
    }
    .wp-rep-dot.on { background: #ED1A3B; }
    .wp-tile-choice {
      padding: 8px 11px; border-radius: 10px; border: 1.5px solid #CBD5E1;
      background: #F8FAFC; font-size: 12.5px; font-weight: 700; color: #1E293B;
      display: flex; align-items: center; justify-content: space-between; gap: 8px; line-height: 1.28;
    }
    .wp-tile-choice.is-good {
      background: #ECFDF5; border-color: #12805C; color: #064E3B; font-weight: 800;
    }
    .wp-tile-choice.is-bad {
      background: #FEF2F2; border-color: #FCA5A5; color: #991B1B;
    }
    .wp-tile-choice.is-act {
      background: #FFF7ED; border-color: #ED7C1A; color: #9A3412; font-weight: 800;
    }

    /* Band 3: Lower-Third Voice Equalizer + Progressive Subtitle Bar y = 904..996 (h = 92px) */
    #studio-sub {
      position: absolute; left: 48px; top: 904px; width: 1824px; height: 92px;
      border-radius: 17px; padding: 0 26px;
      background: linear-gradient(180deg, #1E1D1C 0%, #151413 100%);
      border: 1.5px solid rgba(255,255,255,0.13);
      display: flex; align-items: center; gap: 18px;
      box-shadow: 0 12px 28px rgba(0,0,0,0.45); overflow: hidden;
    }
    #studio-wave {
      width: 44px; height: 44px; border-radius: 11px;
      background: rgba(237,124,26,0.14); border: 1px solid rgba(237,124,26,0.40);
      display: flex; align-items: center; justify-content: center; gap: 4px; flex-shrink: 0;
    }
    .sw-bar {
      width: 5px; height: 8px; border-radius: 99px;
      background: linear-gradient(180deg, #FDBA74 0%, #ED7C1A 100%);
    }
    #sub-step-chip {
      padding: 7px 15px; border-radius: 10px; font-size: 13.5px; font-weight: 800;
      letter-spacing: 0.05em; background: #ED7C1A; color: #FFFFFF;
      white-space: nowrap; flex-shrink: 0;
    }
    #sub-text {
      flex: 1; height: 78px; display: flex; align-items: center; flex-wrap: wrap;
      gap: 8px; font-size: 23.5px; font-weight: 700; color: #F8FAFC;
      line-height: 1.35; padding-bottom: 6px; overflow: hidden;
    }
    .cap-chunk {
      display: inline-block; padding-bottom: 3px; border-bottom: 3px solid transparent;
    }
    .cap-chunk.is-past { color: #CBD5E1; }
    .cap-chunk.is-now { color: #FFFFFF; border-bottom-color: #ED7C1A; }
    .cap-chunk.is-next { color: rgba(203,213,225,0.40); }

    /* Band 4: 4 Chunked Working-Memory Phase Blocks y = 1004..1066 (h = 62px) */
    #chap-bar {
      position: absolute; left: 48px; top: 1004px; width: 1824px; height: 62px;
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px;
    }
    .chap-seg {
      position: relative; border-radius: 14px; padding: 8px 16px 12px 16px;
      background: #171615; border: 1.5px solid rgba(255,255,255,0.11);
      display: flex; align-items: center; gap: 12px; overflow: hidden;
    }
    .ph-num {
      width: 32px; height: 32px; border-radius: 999px;
      background: rgba(255,255,255,0.08); color: #94A3B8;
      font-size: 14px; font-weight: 900; display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .ph-meta { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .ph-title { font-size: 15px; font-weight: 800; color: #CBD5E1; line-height: 1.2; white-space: nowrap; }
    .ph-sub { font-size: 12.5px; font-weight: 600; color: #64748B; line-height: 1.2; white-space: nowrap; }
    .ph-bar-track {
      position: absolute; left: 14px; right: 14px; bottom: 5px; height: 4px;
      border-radius: 99px; background: rgba(255,255,255,0.08); overflow: hidden;
    }
    .ph-bar-fill {
      height: 100%; width: 0%; border-radius: 99px; background: #ED7C1A;
    }
    .chap-seg.is-done {
      background: rgba(16,185,129,0.16); border-color: rgba(16,185,129,0.55);
    }
    .chap-seg.is-done .ph-num { background: #10B981; color: #06281E; }
    .chap-seg.is-done .ph-title { color: #ECFDF5; }
    .chap-seg.is-done .ph-sub { color: #A7F3D0; }
    .chap-seg.is-done .ph-bar-fill { width: 100%; background: #10B981; }

    .chap-seg.is-active {
      background: linear-gradient(180deg, rgba(237,124,26,0.24) 0%, rgba(24,22,20,0.95) 100%);
      border-color: #FDBA74; box-shadow: 0 0 16px rgba(237,124,26,0.28);
    }
    .chap-seg.is-active .ph-num { background: #ED7C1A; color: #FFFFFF; }
    .chap-seg.is-active .ph-title { color: #FFFFFF; }
    .chap-seg.is-active .ph-sub { color: #FED7AA; }

    #global-prog {
      position: absolute; left: 0; top: 1075px; width: 1920px; height: 5px;
      background: rgba(255,255,255,0.08);
    }
    #global-prog-fill {
      height: 100%; width: 0%;
      background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 52%, #10B981 100%);
    }
  `;
}

function buildTipCardHtml(opts = {}) {
  const pill = opts.pill || '💡 TIP & TRUC';
  const ref = opts.ref || '';
  const title = opts.title || '';
  const body = opts.body || '';
  const cls = 'wp-tip-card' + (opts.emerald ? ' is-emerald' : '');
  const idAttr = opts.id ? ` id="${opts.id}"` : '';
  const styleAttr = opts.hide ? ' style="display:none"' : '';
  return `<div class="${cls}"${idAttr}${styleAttr}>
    <div class="wp-tip-top">
      <span class="wp-tip-pill">${pill}</span>
      ${ref ? `<span class="wp-tip-ref">${ref}</span>` : ''}
    </div>
    <div class="wp-tip-title">${title}</div>
    <div class="wp-tip-body">${body}</div>
  </div>`;
}

function buildSubtitleHelperJs() {
  return `
    function selectActiveCueForScene(cues, activeSceneNum, t) {
      if (!cues || !cues.length) return null;
      const scCues = cues.filter((c) => c.scene === activeSceneNum);
      if (scCues.length) {
        let pick = scCues[0];
        for (let i = 0; i < scCues.length; i++) {
          if (t >= scCues[i].startSec - 0.08) pick = scCues[i];
        }
        return pick;
      }
      let cur = cues[0];
      for (let i = 0; i < cues.length; i++) {
        if (t >= cues[i].startSec - 0.08) cur = cues[i];
      }
      return cur;
    }
  `;
}

module.exports = {
  WESTPOORT_MARK_PATH,
  westpoortLogoSvg,
  svgPill,
  buildSharedSvgDefs,
  buildStudioCss,
  buildTipCardHtml,
  buildSubtitleHelperJs,
};
