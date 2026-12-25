#!/usr/bin/env node
'use strict';

/**
 * BTVMW Oefenwerkplaats — Studio Live Video Capture Pipeline (v7.0 — Human Voice & Visual Dynamics Edition)
 *
 * Key capabilities:
 *   1. ZERO UI clipping anywhere: precision animated spotlight callout rings (#ED7C1A),
 *      beat-pulsing floating 2x Detail-Loepen (Ex2 1,40 mm, Ex3 3x cross-section, Ex4 5W-30,
 *      Ex5 Multimeter 14,12 V, Ex7 OBD P0171), and high-visibility 40px studio cursor.
 *   2. Focal-point 2.5D "Living Camera" (#stage-cam) choreography with mistake micro-recoil,
 *      active-device spotlight transfer (Canvas ELO -> Live Smartphone), and breathing studio
 *      ambient light aura + anti-banding grain shifting color temperature with story moments.
 *   3. Live Reactive 4-Bar Voice-Waveform Visualizer (#studio-wave) dancing in sync with Ava's
 *      spoken phrases, dipping naturally during rhetorical thinking pauses, and resting between cues.
 *   4. Certificate Hero Podium & Golden Paper Shimmer (.wp-vid-cert-shimmer on #wp-cert-print)
 *      paired with a crystalline shimmer chime right as "Samira de Vries" completes the certificate.
 *   5. ALL 7 exercises live in action + zero-overlap side-by-side Canvas ELO & Mobile + 3 KPI outro cards.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('/tmp/pw/node_modules/playwright');

const REPO_ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = { baseUrl: 'http://127.0.0.1:8765', outDir: '' };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--base-url' && argv[i + 1]) args.baseUrl = argv[++i];
    else if (argv[i] === '--out-dir' && argv[i + 1]) args.outDir = argv[++i];
  }
  if (!args.outDir) throw new Error('Missing required --out-dir argument');
  return args;
}

// Official MBO College Westpoort emblem path (identical to src/core.js)
const WESTPOORT_MARK_PATH =
  'M683 272l-12 5-14 8-8 8-9 12-5 16-1 6-1 14 1 14 4 12 3 6 8 12 12 10 12 7 14 4 16 1 10-1 16-4 9-5 14-10 4-4 4-6 5-10 5-16v-22l-2-12-5-12-6-10-6-7-14-10-16-6-10-1-12-1ZM355 274l-1 1v10l1 118 2 1h16l3-1v-98l1-6 5 10 14 42 2 2 10 30 8 20 1 1h14l1-1 3-8 27-74 2-2 4-14 3-6 1 4v100l9 1h10l2-1 1-4v-124l-1-1h-34l-7 15-4 14-2 2-21 57h-2l-33-87-1-1ZM523 275l-1 2v122l2 4 5 1h46l20-4 6-3 8-6 6-8 3-8 1-10-2-8-5-10-5-5-6-4-8-3 9-6 5-4 5-10 1-12-1-6-5-10-4-4-12-7-10-2h-52ZM715 384l-10 2h-6l-10-2-6-2-10-6-4-5-4-6-5-10-2-10v-14l2-10 6-12 7-7 8-6 6-2 8-2h14l10 3 8 4 6 5 7 9 3 8 3 10v10l-2 12-2 6-4 8-5 6-8 6ZM546 295l1-1h28l6 2 4 3 3 4 2 6-1 6-2 4-6 5-6 2h-28l-1-1ZM546 347l-1-1 28 1 8 1 9 5 2 4 1 6-1 8-2 4-5 4-4 2-8 2h-8l-20 1-1-1ZM476 461l-2 2v132l1 3 2 1h18l1-2 1-4v-128l-1-4-17-1ZM523 462l-1 135 1 1 2 1h18l2-2v-132l-1-4-17-1ZM347 579l-18-13-2 1-8 7-6 4-6 2-10 1-8-1-8-3-10-6-4-4-5-6-4-8-2-6-1-12 1-14 3-8 6-10 3-4 9-6 12-5h18l10 4 8 7h2l17-12-1-2-2-2-10-8-12-6-10-3h-22l-8 2-12 5-10 5-6 5-4 4-7 10-3 6-4 10-2 12-1 12 2 16 3 8 4 8 4 7 6 7 4 4 10 7 8 3 6 2 12 3h20l10-2 16-8 11-11ZM407 601l12-2 6-2 10-5 6-6 8-11 3-8 1-12-1-12-2-6-4-8-5-6-8-7-8-4-6-2-12-2-6 1-16 3-8 5-6 5-6 7-4 8-3 8v20l4 10 7 11 6 5 10 6 8 3ZM650 583l-11-9-4-2-4 4-8 5-10 2-8-1-6-2-4-3-5-8-1-5 2-1h62l2-1v-9l-1-12-5-12-4-6-6-7-8-4-8-3h-14l-10 2-10 4-8 6-5 4-6 10-3 10-1 16 4 14 7 10 4 4 6 5 6 3 8 3 12 1 14-2 6-2 10-5 7-7ZM743 589l1 2v8l-2 10-6 8-9 5h-12l-10-1-8-4-10-7-13 17v2l3 2 10 6 6 2 10 3h26l10-3 10-5 8-8 5-9 4-10v-94l-1-2h-18l-1 2v8l-1 1-8-7-10-5-8-1-6-1-10 2-6 2-8 5-8 8-3 4-4 8-2 8v6l1 14 4 12 4 6 4 5 4 4 6 3 10 4 8 1h10l12-4ZM870 583l-15-11-2 1-6 5-6 4-8 1-8-1-8-3-4-3-4-9-1-2 1-2h64l2-2-1-16-2-8-3-8-8-10-6-5-4-2h-2l-2-2-10-1h-8l-12 2-8 3-8 6-8 9-7 14v22l3 8 4 8 4 5 4 4 8 5 8 4 13 2h7l10-1 10-5 6-4 6-6ZM633 545l-4 1h-38l-3-1 4-10 7-7 6-2h8l10 2 4 3 4 6ZM852 545l-1 1h-42l-1-1 2-8 5-6 4-3 4-2h8l8 1 4 2 4 3 4 7ZM405 529l10 1 6 4 3 3 5 8 1 10v6l-2 6-6 8-7 4-10 2-8-1-8-5-4-4-3-4-2-6v-12l2-4 3-7 6-5 8-4ZM719 529l10 1 6 3 4 3 2 3 3 6 2 8-2 12-5 7-4 4-4 2-8 2-8-1-10-3-6-7-3-4-2-6 1-10 4-10 6-6 4-2ZM90 665v2l1 4 36 122 2 1h18l2-1 22-72 5-18 3-6 29 96 1 1h20l2-1 25-84v-4l2-2 9-34v-4l-6-1-16 1-10 36-9 34-1 2-3 12-3 8-28-92-4-1-19 1-2 4-27 88-10-36-1-2-7-30-1-2-3-14-1-2-1-4-1-2-1-1h-20ZM474 681v2l-1 23h-16l-1 1-1 2v14l1 2h15l2 1 1 1v44l1 8 3 8 3 4 4 2 8 3h18l4-1 5-2v-14l-1-3-10 2-4-1-6-2-2-4-1-4v-40l1-1 22-1 1-2-1-16-6-1h-16l-1-1v-22l-1-2ZM966 681l-1 4v20l-2 1h-12l-3 1-1 8 1 10 1 1 14-1 2 2v40l1 12 2 6 5 6 4 3 6 2h20l4-1 5-2v-14l-1-3-10 2-8-2-4-5-1-4v-40l1-2 18 1 4-1 1-2-1-16-4-1h-18l-1-1v-20l-1-4ZM355 779l-12-10-2-1h-2l-6 5-8 4-4 1h-10l-6-2-7-5-4-6-1-6 2-1h58l6-1 1-8-2-14-6-14-5-6-6-5-6-3-10-3h-12l-16 4-8 5-8 7-5 7-3 8-2 8v14l2 10 4 8 4 5 7 7 11 6 6 2 14 1h8l8-2 12-7 7-6ZM387 770l-10 9-4 4 2 2 8 6 6 3 8 2h22l12-4 8-7 4-6 2-8v-6l-2-8-4-6-6-4-6-3-18-4-6-2-4-3-1-2v-4l3-4 8-3h6l4 2 5 3 3 3h2l12-11 1-2-3-3-8-6-4-1-10-3-16 1-10 3-7 5-6 8-2 4v12l1 4 2 4 5 6 5 3 10 3 14 3 6 3 2 2 2 6-2 4-4 3-6 2h-4l-8-2-6-4-4-4ZM561 718l-1-1v-10l-3-1h-16l-2 1v128l2 1h18l1-1 1-2v-47l2-1 4 4 8 5 8 2h14l10-2 11-7 6-6 4-6 3-8 2-8 1-12-2-12-2-6-5-8-8-8-10-6-10-3h-14l-8 3-4 2-8 6ZM689 705l-8 2-8 3-6 4-7 7-4 6-4 10-2 8v12l3 10 6 11 6 6 8 6 8 4 8 2h20l12-4 6-4 6-5 5-6 6-10 2-16-1-10-3-10-6-10-6-6-9-6-14-4ZM801 704l-8 3-9 4-7 5-6 7-3 4-4 10-2 8v12l3 10 4 8 6 8 6 5 10 5 8 3h22l12-5 6-3 8-7 4-6 4-8 3-10v-10l-2-10-4-10-4-6-7-7-6-4-10-4-6-1ZM901 718l-1-11-1-1-20 1-1 2v82l1 3h20l2-1-1-46 3-10 6-7 6-3 8-1 10 1 1-2v-20l-7-1h-6l-8 3-6 4ZM336 741l-1 1h-32l-9-1-1-2 1-4 5-8 6-5 10-1 10 2 7 4 4 6 1 4ZM593 776h-10l-6-1-10-6-5-8-2-8v-4l3-10 2-4 3-4 7-5 10-2h6l6 2 4 3 4 4 3 4 2 4 1 10-1 8-3 6-3 4-3 3ZM705 776h-10l-8-2-8-6-4-7-3-10 2-10 2-4 4-6 7-5 10-2h6l6 2 8 6 3 5 2 4 2 10-2 10-4 6-3 3-6 4ZM817 776h-10l-8-2-5-3-3-3-5-7-1-8-1-4 1-4 3-8 5-7 8-4 6-2h8l6 2 8 6 5 9 2 10-3 10-3 6-3 3-6 4Z';

function westpoortLogoSvg(textColor = '#FFFFFF') {
  return `<svg viewBox="0 0 272 60" xmlns="http://www.w3.org/2000/svg" style="height:100%;width:auto;display:block">
    <rect x="0" y="2" width="56" height="56" rx="7" fill="#ED1A3B"/>
    <g transform="translate(0,2) scale(0.05054)">
      <path d="${WESTPOORT_MARK_PATH}" fill="#FFFFFF" fill-rule="evenodd"/>
    </g>
    <line x1="66" y1="9" x2="66" y2="51" stroke="rgba(255,255,255,0.28)" stroke-width="1.5" stroke-linecap="round"/>
    <text x="76" y="26" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="16.5" font-weight="800" fill="${textColor}">MBO College Westpoort</text>
    <text x="76" y="45" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="12" font-weight="600" fill="${textColor}" opacity="0.72">ROC van Amsterdam</text>
  </svg>`;
}

// Dynamic v7.0 Dutch Storytelling Script (intake breaths, list stair-step arc, final declinations & waveform windows)
const VO_CUES = [
  {
    id: 's01_open',
    time: 0.18,
    rate: '-4%',
    pitch: '+0Hz',
    gain: 1.05,
    declination_semi: -1.1,
    text: 'Welkom in de Oefenwerkplaats van MBO College Westpoort.',
    spoken: 'Welkom in de oefenwerkplaats van MBO Colleezje Westpoort.',
    chunks: ['Welkom in de Oefenwerkplaats', 'van MBO College Westpoort.'],
    chunkAtMs: [250, 1650],
    speakStartMs: 250,
    speakDurMs: 3300,
  },
  {
    id: 's02_menu',
    time: 4.05,
    rate: '+2%',
    pitch: '+1Hz',
    gain: 1.01,
    focus_pct: 0.12,
    focus_semi: 1.5,
    declination_semi: -1.0,
    text: 'Zeven echte werkplaatstaken — van je eerste wielwissel tot het praktijkexamen.',
    spoken: 'Zeven echte werkplaatstaken: van je eerste wielwissel, tot het praktijkexamen.',
    chunks: ['Zeven echte werkplaatstaken —', 'van je eerste wielwissel tot het praktijkexamen.'],
    chunkAtMs: [0, 1850],
    speakStartMs: 0,
    speakDurMs: 4870,
  },
  {
    id: 's03_case',
    time: 9.65,
    rate: '+3%',
    pitch: '+2Hz',
    gain: 1.06,
    breath: true,
    focus_pct: 0.54,
    focus_semi: 1.5,
    declination_semi: -1.1,
    text: 'Geen droge theorie — meteen een echte praktijkklus.',
    spoken: 'Geen droge theorie: meteen een echte praktijkklus.',
    chunks: ['Geen droge theorie —', 'meteen een echte praktijkklus.'],
    chunkAtMs: [240, 1520],
    speakStartMs: 240,
    speakDurMs: 3090,
  },
  {
    id: 's04_lift',
    time: 13.80,
    rate: '+1%',
    pitch: '+1Hz',
    gain: 1.02,
    focus_pct: 0.21,
    focus_semi: 1.8,
    declination_semi: -1.0,
    text: 'Je kiest zélf je gereedschap en voert elke stap veilig uit.',
    spoken: 'Je kiest zelf je gereedschap, en voert elke stap veilig uit.',
    chunks: ['Je kiest zélf je gereedschap', 'en voert elke stap veilig uit.'],
    chunkAtMs: [300, 1840],
    speakStartMs: 300,
    speakDurMs: 3480,
  },
  {
    id: 's05_err',
    time: 18.45,
    rate: '+2%',
    pitch: '+2Hz',
    gain: 1.06,
    breath: true,
    text: 'En maak je onderweg een foutje? Geen probleem — je ziet meteen waarom, en lost het zélf op.',
    question_part: 'En maak je onderweg een foutje?',
    answer_part: 'Geen probleem: je ziet meteen waarom, en lost het zelf op.',
    question_pause_ms: 320,
    question_lift_semi: 3.1,
    answer_focus_pct: 0.84,
    answer_focus_semi: 1.7,
    declination_semi: -1.1,
    chunks: ['En maak je onderweg een foutje?', 'Geen probleem — je ziet meteen waarom,', 'en lost het zélf op.'],
    chunkAtMs: [350, 2220, 4150],
    speakStartMs: 350,
    speakDurMs: 5270,
    pauseWinMs: [1880, 2220],
  },
  {
    id: 's06_ex3',
    time: 24.65,
    rate: '-1%',
    pitch: '+0Hz',
    gain: 1.03,
    breath: true,
    focus_pct: 0.61,
    focus_semi: 1.8,
    declination_semi: -1.2,
    text: 'Lastige klussen, zoals een band proppen, zie je rustig dríé keer achter elkaar in doorsnede.',
    spoken: 'Lastige klussen, zoals een band proppen, zie je rustig drie keer achter elkaar in doorsnede.',
    chunks: ['Lastige klussen, zoals een band proppen,', 'zie je rustig dríé keer achter elkaar in doorsnede.'],
    chunkAtMs: [350, 2520],
    speakStartMs: 350,
    speakDurMs: 5080,
  },
  {
    id: 's07_broad',
    time: 30.48,
    rate: '+2%',
    pitch: '+2Hz',
    gain: 1.05,
    stairstep_list: true,
    declination_semi: -1.4,
    text: 'Bandenprofiel meten, olie bijvullen of doormeten met de multimeter — het zit er allemaal in.',
    spoken: 'Bandenprofiel meten, olie bijvullen, of doormeten met de multimeter: het zit er allemaal in.',
    chunks: ['Bandenprofiel meten,', 'olie bijvullen', 'of doormeten met de multimeter —', 'het zit er allemaal in.'],
    chunkAtMs: [180, 1564, 2833, 4863],
    speakStartMs: 180,
    speakDurMs: 5860,
  },
  {
    id: 's08_exam',
    time: 37.05,
    rate: '+2%',
    pitch: '+1Hz',
    gain: 1.02,
    breath: true,
    focus_pct: 0.78,
    focus_semi: 1.5,
    declination_semi: -1.0,
    text: 'In het praktijkexamen loop je de hele auto na en lees je zelf de OBD-foutcode uit.',
    spoken: 'In het praktijkexamen loop je de hele auto na, en lees je zelf de OBD-foutcode uit.',
    chunks: ['In het praktijkexamen loop je de hele auto na', 'en lees je zelf de OBD-foutcode uit.'],
    chunkAtMs: [250, 2460],
    speakStartMs: 250,
    speakDurMs: 4770,
  },
  {
    id: 's09_cert',
    time: 42.80,
    rate: '+1%',
    pitch: '+2Hz',
    gain: 1.06,
    breath: true,
    text: 'En ben je geslaagd? Mooi — je ziet direct je score, én je PDF-certificaat rolt er zo uit.',
    question_part: 'En ben je geslaagd?',
    answer_part: 'Mooi: je ziet direct je score, en je PDF-certificaat rolt er zo uit.',
    question_pause_ms: 250,
    question_lift_semi: 2.9,
    answer_focus_pct: 0.62,
    answer_focus_semi: 1.6,
    declination_semi: -1.15,
    chunks: ['En ben je geslaagd?', 'Mooi — je ziet direct je score,', 'én je PDF-certificaat rolt er zo uit.'],
    chunkAtMs: [300, 1950, 3650],
    speakStartMs: 300,
    speakDurMs: 5770,
    pauseWinMs: [1660, 1930],
  },
  {
    id: 's10_canvas',
    time: 49.85,
    rate: '+4%',
    pitch: '+2Hz',
    gain: 1.04,
    focus_pct: 0.88,
    focus_semi: 1.5,
    declination_semi: -1.2,
    text: 'Geen installatie en geen inlog — het werkt op elk scherm, ook rechtstreeks in Canvas.',
    spoken: 'Geen installatie en geen inlog: het werkt op elk scherm, ook rechtstreeks in Canvas.',
    chunks: ['Geen installatie en geen inlog —', 'het werkt op elk scherm, ook rechtstreeks in Canvas.'],
    chunkAtMs: [350, 2120],
    speakStartMs: 350,
    speakDurMs: 5010,
  },
  {
    id: 's11_outro',
    time: 55.85,
    rate: '-3%',
    pitch: '-1Hz',
    gain: 1.09,
    breath: true,
    focus_pct: 0.79,
    focus_semi: 1.8,
    declination_semi: -1.5,
    ritardando: true,
    text: 'De Oefenwerkplaats — veilig oefenen, klaar voor het échte werk.',
    spoken: 'De oefenwerkplaats: veilig oefenen, klaar voor het echte werk.',
    chunks: ['De Oefenwerkplaats —', 'veilig oefenen, klaar voor het échte werk.'],
    chunkAtMs: [0, 1260],
    speakStartMs: 0,
    speakDurMs: 3880,
  },
];

// Injected inside EVERY frame: high-visibility 40px studio cursor, click ripple,
// zero-clipping spotlight callout rings, certificate golden paper shimmer, and unclipped viewport fit.
const IFRAME_INIT_SCRIPT = () => {
  if (window.__wpVidIframeInit) return;
  window.__wpVidIframeInit = true;

  function setup() {
    if (!document.head || !document.body) {
      setTimeout(setup, 20);
      return;
    }
    const fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href =
      'https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600;700;800;900&display=swap';
    document.head.appendChild(fontLink);

    const style = document.createElement('style');
    style.textContent = `
      .wp-gta-word {
        font-family: "Anton", "Impact", "Arial Black", "Inter", sans-serif !important;
        letter-spacing: 0.01em !important;
      }
      ::-webkit-scrollbar { width: 0px; height: 0px; }
      .wp-header > div { padding-top: 0.5rem !important; padding-bottom: 0.5rem !important; }
      #wp-main { padding-top: 0.65rem !important; padding-bottom: 0.65rem !important; }
      #wp-vid-cursor {
        position: fixed; top: 0; left: 0;
        width: 40px; height: 44px;
        pointer-events: none; z-index: 999999;
        transform: translate3d(-140px, -140px, 0);
        opacity: 0; transition: opacity 150ms ease;
        filter: drop-shadow(0 4px 10px rgba(0,0,0,0.52));
      }
      .wp-vid-ripple {
        position: fixed;
        width: 18px; height: 18px;
        margin-left: -9px; margin-top: -9px;
        border-radius: 999px;
        border: 3.5px solid #ED7C1A;
        background: rgba(237, 124, 26, 0.28);
        pointer-events: none; z-index: 999998;
        animation: wpVidRipple 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes wpVidRipple {
        0% { transform: scale(0.65); opacity: 1; }
        100% { transform: scale(3.6); opacity: 0; }
      }
      .wp-vid-spot {
        position: fixed;
        border-radius: 14px;
        border: 3.5px solid #ED7C1A;
        box-shadow: 0 0 0 7px rgba(237, 124, 26, 0.22), 0 12px 30px rgba(0, 0, 0, 0.22);
        pointer-events: none;
        z-index: 999990;
        opacity: 0;
        transform: scale(1.04);
        transition: opacity 220ms ease, transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .wp-vid-spot.is-err {
        border-color: #ED1A3B;
        box-shadow: 0 0 0 7px rgba(237, 26, 59, 0.24), 0 12px 30px rgba(0, 0, 0, 0.24);
      }
      .wp-vid-spot.is-ok {
        border-color: #10B981;
        box-shadow: 0 0 0 7px rgba(16, 185, 129, 0.24), 0 12px 30px rgba(0, 0, 0, 0.22);
      }
      .wp-vid-spot.on {
        opacity: 1;
        transform: scale(1);
        animation: wpSpotPulse 1.3s ease-in-out infinite;
      }
      @keyframes wpSpotPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.016); }
      }
      /* Warm diagonal golden-white Paper Shimmer across the official PDF Certificate (#wp-cert-print) */
      #wp-cert-print { position: relative !important; overflow: hidden !important; transition: box-shadow 450ms ease, transform 450ms cubic-bezier(0.22,1,0.36,1) !important; }
      #wp-cert-print.wp-cert-glow {
        box-shadow: 0 22px 58px rgba(237, 124, 26, 0.32), 0 0 0 3px rgba(245, 158, 11, 0.68) !important;
        transform: scale(1.012) !important;
      }
      .wp-vid-cert-shimmer {
        position: absolute; inset: -20%;
        background: linear-gradient(
          112deg,
          rgba(255,255,255,0) 24%,
          rgba(255,237,204,0.45) 45%,
          rgba(255,255,255,0.86) 50%,
          rgba(237,124,26,0.24) 55%,
          rgba(255,255,255,0) 74%
        );
        transform: translateX(-115%);
        pointer-events: none; z-index: 50;
        animation: wpCertSheen 1150ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes wpCertSheen {
        0% { transform: translateX(-115%); }
        100% { transform: translateX(115%); }
      }
      /* Recording-only compact fit for Ex7 result modal so 94% + all 9 phases + "🎓 Naar certificaat" button fit 100% unclipped! */
      #wp-overlay { padding: 0.5rem !important; align-items: center !important; }
      #wp-overlay > .card { padding: 1.05rem 1.35rem !important; }
      #wp-overlay .text-5xl { font-size: 2.35rem !important; margin-bottom: 0.15rem !important; }
      #wp-overlay .my-4 { margin-top: 0.55rem !important; margin-bottom: 0.55rem !important; }
      #wp-overlay .wp-phase { padding: 0.26rem 0.6rem !important; font-size: 0.81rem !important; }
      #wp-res-phases { margin-bottom: 0.6rem !important; }
      #wp-res-phases + div {
        max-height: 92px !important;
        overflow: hidden !important;
        margin-bottom: 0.65rem !important;
        padding: 0.45rem 0.65rem !important;
        -webkit-mask-image: linear-gradient(180deg, #000 58%, transparent 100%);
        mask-image: linear-gradient(180deg, #000 58%, transparent 100%);
      }
    `;
    document.head.appendChild(style);

    const cur = document.createElement('div');
    cur.id = 'wp-vid-cursor';
    cur.innerHTML = `<svg viewBox="0 0 28 32" width="40" height="44" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 2 L3 25 L9.5 19.5 L14 29 L18 27 L13.5 17.5 L22 17.5 Z"
            fill="#FFFFFF" stroke="#1B1918" stroke-width="2.1" stroke-linejoin="round"/>
    </svg>`;
    document.body.appendChild(cur);

    window.__vidPos = { x: 640, y: 420 };
    window.__vidSetCursor = (x, y, visible = true) => {
      window.__vidPos = { x, y };
      cur.style.transform = `translate3d(${x - 4}px, ${y - 3}px, 0)`;
      cur.style.opacity = visible ? '1' : '0';
    };
    window.__vidHideCursor = () => { cur.style.opacity = '0'; };
    window.__vidMoveTo = (tx, ty, durationMs = 360) =>
      new Promise((resolve) => {
        const sx = window.__vidPos.x;
        const sy = window.__vidPos.y;
        cur.style.opacity = '1';
        const start = performance.now();
        function step(now) {
          const t = Math.min(1, (now - start) / Math.max(1, durationMs));
          const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          const cx = sx + (tx - sx) * ease;
          const cy = sy + (ty - sy) * ease;
          window.__vidPos = { x: cx, y: cy };
          cur.style.transform = `translate3d(${cx - 4}px, ${cy - 3}px, 0)`;
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        }
        requestAnimationFrame(step);
      });
    window.__vidRipple = (x, y) => {
      const r = document.createElement('div');
      r.className = 'wp-vid-ripple';
      r.style.left = `${x}px`;
      r.style.top = `${y}px`;
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 450);
    };
    window.__vidSpotlight = (selector, opts = {}) => {
      const el = document.querySelector(selector);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return;
      const pad = opts.pad ?? 8;
      const dur = opts.durationMs ?? 2300;
      const kind = opts.kind || '';
      const box = document.createElement('div');
      box.className = 'wp-vid-spot' + (kind ? ` is-${kind}` : '');
      box.style.left = `${Math.max(4, r.left - pad)}px`;
      box.style.top = `${Math.max(4, r.top - pad)}px`;
      box.style.width = `${r.width + pad * 2}px`;
      box.style.height = `${r.height + pad * 2}px`;
      document.body.appendChild(box);
      requestAnimationFrame(() => box.classList.add('on'));
      setTimeout(() => {
        box.classList.remove('on');
        setTimeout(() => box.remove(), 260);
      }, dur);
    };
    window.__vidClearSpotlights = () => {
      document.querySelectorAll('.wp-vid-spot').forEach((n) => n.remove());
    };
    window.__vidCertShimmer = () => {
      const cert = document.getElementById('wp-cert-print');
      if (!cert) return;
      cert.classList.add('wp-cert-glow');
      const sheen = document.createElement('div');
      sheen.className = 'wp-vid-cert-shimmer';
      cert.appendChild(sheen);
      setTimeout(() => sheen.remove(), 1250);
    };
    window.__vidSmoothScroll = (targetY, durationMs = 2000) =>
      new Promise((resolve) => {
        const startY = window.scrollY;
        const start = performance.now();
        function step(now) {
          const t = Math.min(1, (now - start) / Math.max(1, durationMs));
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          window.scrollTo(0, startY + (targetY - startY) * ease);
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        }
        requestAnimationFrame(step);
      });
  }
  setup();
};

// -------------------- Segmented 6-Chapter Footer Bar & Floating 2x Detail Loupe --------------------

const STUDIO_CHAPTERS = [
  '01 · Overzicht & Case',
  '02 · Veilig werken',
  '03 · Foutfeedback',
  '04 · Banden, motor & elektra',
  '05 · Examen & PDF-certificaat',
  '06 · Canvas & Mobiel',
];

const CHAPTER_BAR_CSS = `
  .chap-bar {
    position: fixed; left: 36px; right: 36px; bottom: 9px; height: 28px; z-index: 20;
    display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px;
  }
  .chap-seg {
    position: relative; overflow: hidden; border-radius: 7px;
    background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.10);
    display: flex; align-items: center; justify-content: center;
    padding: 0 10px;
  }
  .chap-seg.is-done {
    background: rgba(237,124,26,0.16); border-color: rgba(237,124,26,0.42);
  }
  .chap-seg.is-curr {
    background: rgba(255,255,255,0.08); border: 1.5px solid #ED7C1A;
    box-shadow: 0 0 14px rgba(237,124,26,0.28);
  }
  .chap-fill {
    position: absolute; top: 0; bottom: 0; left: 0; width: 0%;
    background: linear-gradient(90deg, rgba(237,124,26,0.52), rgba(245,158,11,0.42));
    z-index: 1;
  }
  .chap-txt {
    position: relative; z-index: 2; font-size: 11.5px; font-weight: 700;
    letter-spacing: 0.02em; color: rgba(255,255,255,0.46); white-space: nowrap;
  }
  .chap-seg.is-done .chap-txt { color: #FFD0A6; }
  .chap-seg.is-curr .chap-txt { color: #FFFFFF; font-weight: 800; }
`;

function buildChapterBarHtml(activeChapter = 0, chapStart = 0, chapEnd = 100) {
  return `<div class="chap-bar">${STUDIO_CHAPTERS.map((lbl, idx) => {
    if (idx < activeChapter) {
      return `<div class="chap-seg is-done"><span class="chap-txt">✓ ${lbl}</span></div>`;
    }
    if (idx === activeChapter) {
      return `<div class="chap-seg is-curr"><div class="chap-fill" id="studio-chap-fill" data-cs="${chapStart}" data-ce="${chapEnd}" style="width:${chapStart}%"></div><span class="chap-txt">${lbl}</span></div>`;
    }
    return `<div class="chap-seg"><span class="chap-txt">${lbl}</span></div>`;
  }).join('')}</div>`;
}

const LOUPE_CSS = `
  #studio-loupe {
    position: absolute; z-index: 45; pointer-events: none;
    background: rgba(20, 19, 18, 0.96);
    border: 2.5px solid #ED7C1A;
    border-radius: 16px;
    padding: 14px 18px;
    color: #FFFFFF;
    box-shadow: 0 22px 54px rgba(0,0,0,0.56), 0 0 0 6px rgba(237,124,26,0.20);
    opacity: 0;
    transform: translateY(14px) scale(0.90);
    transition: opacity 260ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease;
  }
  #studio-loupe.is-on {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  #studio-loupe.is-on.is-beat {
    animation: lpBeatPop 340ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  @keyframes lpBeatPop {
    0% { transform: translateY(0) scale(1); }
    45% { transform: translateY(-2px) scale(1.038); box-shadow: 0 26px 60px rgba(0,0,0,0.62), 0 0 0 9px rgba(237,124,26,0.38); }
    100% { transform: translateY(0) scale(1); }
  }
  .lp-head {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    font-size: 11px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
    color: #FFB067; margin-bottom: 10px; padding-bottom: 7px;
    border-bottom: 1px solid rgba(255,255,255,0.12);
  }
  .lp-tag {
    background: rgba(237,124,26,0.22); border: 1px solid rgba(237,124,26,0.55);
    color: #FFFFFF; padding: 2px 8px; border-radius: 999px; font-size: 10.5px;
  }
`;

const VOICE_WAVE_CSS = `
  .vo-wave {
    display: inline-flex; align-items: center; justify-content: center; gap: 3px;
    height: 16px; width: 22px; flex-shrink: 0; vertical-align: middle;
  }
  .vo-wave i {
    display: block; width: 3px; height: 15px; border-radius: 99px;
    background: linear-gradient(180deg, #FFB067 0%, #ED7C1A 100%);
    transform: scaleY(0.24);
    transform-origin: center center;
    opacity: 0.52;
    transition: transform 220ms ease, opacity 220ms ease;
  }
  .vo-wave.is-talking i { opacity: 1; }
  .vo-wave.is-talking i:nth-child(1) { animation: voBarA 390ms ease-in-out infinite alternate; }
  .vo-wave.is-talking i:nth-child(2) { animation: voBarB 285ms ease-in-out 55ms infinite alternate; }
  .vo-wave.is-talking i:nth-child(3) { animation: voBarC 340ms ease-in-out 110ms infinite alternate; }
  .vo-wave.is-talking i:nth-child(4) { animation: voBarD 430ms ease-in-out 35ms infinite alternate; }
  @keyframes voBarA { 0% { transform: scaleY(0.30); } 100% { transform: scaleY(0.86); } }
  @keyframes voBarB { 0% { transform: scaleY(0.38); } 100% { transform: scaleY(1.00); } }
  @keyframes voBarC { 0% { transform: scaleY(0.32); } 100% { transform: scaleY(0.92); } }
  @keyframes voBarD { 0% { transform: scaleY(0.26); } 100% { transform: scaleY(0.76); } }
`;

function buildVoiceWaveHtml() {
  return `<span class="vo-wave" id="studio-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
}

const STUDIO_ATMOS_CSS = `
  .studio-aura {
    position: fixed; inset: -120px; pointer-events: none; z-index: 0;
    background: radial-gradient(ellipse at 78% 24%, rgba(237,124,26,0.16) 0%, rgba(20,19,18,0) 58%);
    animation: auraDrift 7.5s ease-in-out infinite alternate;
    transition: background 620ms ease, opacity 520ms ease;
  }
  body[data-mood="alert"] .studio-aura {
    background: radial-gradient(ellipse at 65% 32%, rgba(237,26,59,0.24) 0%, rgba(20,19,18,0) 60%);
  }
  body[data-mood="ok"] .studio-aura {
    background: radial-gradient(ellipse at 72% 30%, rgba(16,185,129,0.20) 0%, rgba(20,19,18,0) 60%);
  }
  body[data-mood="hero"] .studio-aura {
    background: radial-gradient(ellipse at 64% 38%, rgba(245,158,11,0.26) 0%, rgba(237,124,26,0.10) 42%, rgba(20,19,18,0) 68%);
  }
  @keyframes auraDrift {
    0% { transform: translate3d(-14px, -8px, 0) scale(1.00); }
    100% { transform: translate3d(16px, 10px, 0) scale(1.05); }
  }
  .studio-grain {
    position: fixed; inset: 0; pointer-events: none; opacity: 0.022; z-index: 1;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
`;

const STUDIO_ATMOS_HTML = `<div class="studio-aura"></div><div class="studio-grain"></div>`;

const CAPTION_PROG_CSS = `
  ${VOICE_WAVE_CSS}
  .cap-chunk {
    transition: color 240ms ease, opacity 240ms ease, text-shadow 240ms ease;
  }
  .cap-chunk.is-dim {
    color: rgba(255,255,255,0.36);
  }
  .cap-chunk.is-done {
    color: rgba(255,255,255,0.92);
  }
  .cap-chunk.is-now {
    color: #FFFFFF;
    text-shadow: 0 0 18px rgba(237,124,26,0.45);
    border-bottom: 2px solid rgba(237,124,26,0.75);
    padding-bottom: 1px;
  }
`;

const LIVING_CAM_CSS = `
  .stage-cam {
    position: absolute; top: 14px; left: 36px; width: 1324px; height: 1004px; z-index: 3;
    will-change: transform;
    transition: transform 720ms cubic-bezier(0.22, 1, 0.36, 1), filter 500ms ease;
  }
  .stage-cam > .browser {
    position: relative !important; top: 0 !important; left: 0 !important;
    width: 100% !important; height: 100% !important;
    transition: box-shadow 520ms ease;
  }
  .stage-cam.cam-lift { animation: camLift 5.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
  @keyframes camLift {
    0% { transform: translate3d(0, 11px, 0) scale(0.982); }
    100% { transform: translate3d(0, -2px, 0) scale(1.003); }
  }
  .stage-cam.cam-focus { transform: translate3d(0, 2px, 0) scale(0.990); }
  .stage-cam.cam-drift-r { animation: camDriftR 6.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
  @keyframes camDriftR {
    0% { transform: translate3d(-10px, 5px, 0) scale(0.982); }
    100% { transform: translate3d(4px, -1px, 0) scale(1.004); }
  }
  .stage-cam.cam-trio { transform: translate3d(0, 0, 0) scale(0.996); }
  .stage-cam.cam-trio.is-pulse { animation: camTrioPop 460ms cubic-bezier(0.22, 1, 0.36, 1); }
  @keyframes camTrioPop {
    0% { transform: translate3d(8px, 0, 0) scale(0.984); }
    55% { transform: translate3d(-2px, -2px, 0) scale(1.006); }
    100% { transform: translate3d(0, 0, 0) scale(0.998); }
  }
  .stage-cam.cam-push-in { animation: camPushIn 6.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
  @keyframes camPushIn {
    0% { transform: translate3d(-7px, 6px, 0) scale(0.981); }
    100% { transform: translate3d(3px, -2px, 0) scale(1.005); }
  }
  .stage-cam.cam-climax { transform: translate3d(0, 3px, 0) scale(0.988); }
  .stage-cam.focus-low { transform: translate3d(6px, -3px, 0) scale(1.006) !important; }
  .stage-cam.focus-sec { transform: translate3d(5px, -2px, 0) scale(1.007) !important; }
  .stage-cam.focus-obd { transform: translate3d(6px, -3px, 0) scale(1.008) !important; }
  .stage-cam.state-alert {
    animation: camAlertJolt 260ms cubic-bezier(0.36, 0.07, 0.19, 0.97) forwards !important;
  }
  @keyframes camAlertJolt {
    0% { transform: translate3d(0, 0, 0) scale(0.994); }
    28% { transform: translate3d(-5px, -1px, 0) scale(1.006); }
    58% { transform: translate3d(5px, -2px, 0) scale(1.008); }
    82% { transform: translate3d(1px, -2px, 0) scale(1.007); }
    100% { transform: translate3d(3px, -2px, 0) scale(1.007); }
  }
  .stage-cam.state-alert > .browser {
    box-shadow: 0 30px 80px rgba(237,26,59,0.36), 0 0 0 2.5px rgba(237,26,59,0.72) !important;
  }
  .stage-cam.state-ok {
    transform: translate3d(0, 0, 0) scale(1.000) !important;
  }
  .stage-cam.state-ok > .browser {
    box-shadow: 0 28px 76px rgba(16,185,129,0.28), 0 0 0 2px rgba(16,185,129,0.55) !important;
  }
  .stage-cam.state-hero {
    transform: translate3d(8px, -3px, 0) scale(1.011) !important;
  }
  .stage-cam.state-hero > .browser {
    box-shadow: 0 34px 92px rgba(237,124,26,0.38), 0 0 0 2.5px rgba(245,158,11,0.75) !important;
  }
`;

const COMMON_HEARTBEAT_JS = `
  const _hb = document.getElementById('hb');
  const _ctx = _hb && _hb.getContext('2d');
  let _t = 0;
  (function loop(){
    _t = (_t + 1) & 255;
    if (_ctx) { _ctx.fillStyle = 'rgb('+_t+',128,128)'; _ctx.fillRect(0,0,2,2); }
    requestAnimationFrame(loop);
  })();
  window.__capTimers = [];
  window.__studioSetWave = (talking) => {
    const w = document.getElementById('studio-wave');
    if (!w) return;
    if (talking) w.classList.add('is-talking');
    else w.classList.remove('is-talking');
  };
  window.__studioStartProgress = (startPct, endPct, durMs) => {
    const bar = document.getElementById('studio-prog');
    if (bar) {
      bar.style.transition = 'none';
      bar.style.width = startPct + '%';
      void bar.offsetWidth;
      bar.style.transition = 'width ' + durMs + 'ms linear';
      bar.style.width = endPct + '%';
    }
    const cf = document.getElementById('studio-chap-fill');
    if (cf) {
      const cs = cf.getAttribute('data-cs') || '0';
      const ce = cf.getAttribute('data-ce') || '100';
      cf.style.transition = 'none';
      cf.style.width = cs + '%';
      void cf.offsetWidth;
      cf.style.transition = 'width ' + durMs + 'ms linear';
      cf.style.width = ce + '%';
    }
  };
  window.__studioCaption = (text) => {
    (window.__capTimers || []).forEach((id) => clearTimeout(id));
    window.__capTimers = [];
    window.__studioSetWave(false);
    const el = document.getElementById('studio-sub');
    if (!el) return;
    el.style.opacity = '0';
    setTimeout(() => { el.textContent = text; el.style.opacity = '1'; }, 110);
  };
  window.__studioPlayCaption = (chunks, timingsMs, speakStartMs, speakDurMs, pauseWinMs) => {
    (window.__capTimers || []).forEach((id) => clearTimeout(id));
    window.__capTimers = [];
    window.__studioSetWave(false);
    const el = document.getElementById('studio-sub');
    if (!el || !Array.isArray(chunks) || !chunks.length) return;
    el.innerHTML = chunks
      .map((c, idx) => '<span class="cap-chunk is-dim" id="cap-c-' + idx + '">' + c + '</span>')
      .join(' ');
    el.style.opacity = '1';
    chunks.forEach((_, idx) => {
      const delay = (timingsMs && timingsMs[idx] != null) ? timingsMs[idx] : idx * 1600;
      const tid = setTimeout(() => {
        for (let j = 0; j < chunks.length; j++) {
          const sp = document.getElementById('cap-c-' + j);
          if (!sp) continue;
          sp.classList.remove('is-dim', 'is-now', 'is-done');
          if (j < idx) sp.classList.add('is-done');
          else if (j === idx) sp.classList.add('is-now');
          else sp.classList.add('is-dim');
        }
      }, delay);
      window.__capTimers.push(tid);
    });
    const sStart = Math.max(0, speakStartMs ?? ((timingsMs && timingsMs[0]) || 0));
    const sDur = speakDurMs ?? 3800;
    window.__capTimers.push(setTimeout(() => window.__studioSetWave(true), sStart));
    if (Array.isArray(pauseWinMs) && pauseWinMs.length === 2 && pauseWinMs[1] > pauseWinMs[0]) {
      window.__capTimers.push(setTimeout(() => window.__studioSetWave(false), Math.max(0, pauseWinMs[0])));
      window.__capTimers.push(setTimeout(() => window.__studioSetWave(true), Math.max(0, pauseWinMs[1])));
    }
    window.__capTimers.push(setTimeout(() => window.__studioSetWave(false), Math.max(sStart + 120, sStart + sDur)));
  };
  window.__studioCamState = (state) => {
    const sc = document.getElementById('stage-cam');
    if (!sc) return;
    sc.classList.remove('state-alert', 'state-ok', 'state-hero');
    if (state) sc.classList.add('state-' + state);
  };
  window.__studioCamFocus = (focusName) => {
    const sc = document.getElementById('stage-cam');
    if (!sc) return;
    sc.classList.remove('focus-low', 'focus-sec', 'focus-obd');
    if (focusName) sc.classList.add('focus-' + focusName);
  };
  window.__studioMood = (mood) => {
    if (!mood) document.body.removeAttribute('data-mood');
    else document.body.setAttribute('data-mood', mood);
  };
  window.__studioCamPulse = () => {
    const sc = document.getElementById('stage-cam');
    if (!sc) return;
    sc.classList.remove('is-pulse');
    void sc.offsetWidth;
    sc.classList.add('is-pulse');
  };
  window.__studioHeader = (badge, titleHtml, desc, barTitle, barPill) => {
    const b = document.getElementById('st-badge');
    const h = document.getElementById('st-title');
    const d = document.getElementById('st-desc');
    const bt = document.getElementById('st-bar-title');
    const bp = document.getElementById('st-bar-pill');
    if (b && badge !== undefined) b.textContent = badge;
    if (h && titleHtml !== undefined) h.innerHTML = titleHtml;
    if (d && desc !== undefined) d.textContent = desc;
    if (bt && barTitle !== undefined) bt.textContent = barTitle;
    if (bp && barPill !== undefined) bp.textContent = barPill;
  };
  window.__studioPill = (id, state) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('is-active', 'is-err', 'is-ok');
    if (state) el.classList.add('is-' + state);
  };
  window.__studioShowLoupe = (html, pos) => {
    const el = document.getElementById('studio-loupe');
    if (!el) return;
    el.style.left = pos.left || 'auto';
    el.style.right = pos.right || 'auto';
    el.style.top = pos.top || 'auto';
    el.style.bottom = pos.bottom || 'auto';
    el.style.width = pos.width || '420px';
    el.innerHTML = html;
    requestAnimationFrame(() => el.classList.add('is-on'));
  };
  window.__studioUpdateLoupe = (html, pulse = true) => {
    const el = document.getElementById('studio-loupe');
    if (!el) return;
    el.innerHTML = html;
    if (pulse) {
      el.classList.remove('is-beat');
      void el.offsetWidth;
      el.classList.add('is-beat');
    }
  };
  window.__studioHideLoupe = () => {
    const el = document.getElementById('studio-loupe');
    if (el) el.classList.remove('is-on', 'is-beat');
  };
`;

// Clip 1: Vivid Atmospheric Branded Opening (0:00.0 – 0:02.65)
function buildIntroCardHtml(heroHomeB64, caption) {
  return `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1920px; height: 1080px; overflow: hidden; background-color: #141312; font-family: 'Inter', sans-serif; color: #fff; }
  .bg {
    position: absolute; inset: -24px;
    background: url("data:image/webp;base64,${heroHomeB64}") center/cover no-repeat;
    filter: blur(2px) brightness(0.62) contrast(1.06) saturate(1.18);
    transform: scale(1.07);
    animation: bgPull 2.8s cubic-bezier(0.22,1,0.36,1) forwards;
  }
  @keyframes bgPull { to { transform: scale(1.01); } }
  .scrim {
    position: absolute; inset: 0;
    background:
      radial-gradient(ellipse at 22% 48%, rgba(237,124,26,0.24) 0%, rgba(20,19,18,0) 56%),
      linear-gradient(98deg, rgba(16,15,14,0.94) 0%, rgba(16,15,14,0.82) 48%, rgba(18,16,14,0.32) 100%);
  }
  .top-rule { position: absolute; top: 0; left: 0; right: 0; height: 7px; background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 65%, #F59E0B 100%); }
  .wrap {
    position: relative; z-index: 2; width: 100%; height: 100%;
    padding: 76px 124px 132px;
    display: flex; flex-direction: column; justify-content: center;
  }
  .logo-box { height: 72px; margin-bottom: 28px; opacity: 0; transform: translateY(14px); animation: fadeUp 380ms ease 50ms forwards; }
  .kicker {
    display: inline-flex; align-items: center; gap: 10px; align-self: flex-start;
    background: rgba(237,124,26,0.20); border: 1.5px solid rgba(237,124,26,0.70);
    color: #FFB067; font-size: 17.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
    padding: 8px 20px; border-radius: 999px; margin-bottom: 20px;
    opacity: 0; transform: translateY(14px); animation: fadeUp 380ms ease 110ms forwards;
  }
  h1 {
    font-size: 96px; font-weight: 900; line-height: 1.02; letter-spacing: -0.03em; margin-bottom: 18px;
    text-shadow: 0 10px 32px rgba(0,0,0,0.45);
    opacity: 0; transform: translateY(18px); animation: fadeUp 440ms cubic-bezier(0.22,1,0.36,1) 160ms forwards;
  }
  h1 span { color: #ED7C1A; }
  .sub {
    font-size: 35px; font-weight: 600; color: #F3F4F6; max-width: 1080px; line-height: 1.28; margin-bottom: 28px;
    opacity: 0; transform: translateY(16px); animation: fadeUp 440ms ease 230ms forwards;
  }
  .intro-chips {
    display: flex; gap: 14px; flex-wrap: wrap;
    opacity: 0; transform: translateY(14px); animation: fadeUp 440ms ease 300ms forwards;
  }
  .intro-chip {
    background: rgba(20,19,18,0.76); border: 1px solid rgba(255,255,255,0.20);
    backdrop-filter: blur(8px);
    padding: 10px 18px; border-radius: 999px; font-size: 17.5px; font-weight: 700; color: #F9FAFB;
  }
  .sub-bar {
    position: absolute; left: 124px; right: 124px; bottom: 38px; z-index: 3;
    display: flex; align-items: center; gap: 16px;
    background: rgba(20,19,18,0.88); border: 1px solid rgba(255,255,255,0.16);
    border-left: 5px solid #ED7C1A; border-radius: 12px; padding: 15px 24px;
    font-size: 22px; font-weight: 600; color: #FFFFFF;
    opacity: 0; animation: fadeUp 360ms ease 190ms forwards;
  }
  ${STUDIO_ATMOS_CSS}
  ${CAPTION_PROG_CSS}
  .prog-track { position: fixed; left: 0; right: 0; bottom: 0; height: 5px; background: rgba(255,255,255,0.12); z-index: 9; }
  #studio-prog { height: 100%; width: 0%; background: linear-gradient(90deg, #ED7C1A, #F59E0B); }
  #hb { position: fixed; right: 0; bottom: 0; width: 2px; height: 2px; opacity: 0.01; }
  @keyframes fadeUp { to { opacity: 1; transform: translateY(0); } }
</style></head><body>
  <div class="bg"></div><div class="scrim"></div><div class="studio-grain"></div><div class="top-rule"></div>
  <div class="wrap">
    <div class="logo-box">${westpoortLogoSvg('#FFFFFF')}</div>
    <div class="kicker">Basistechnicus Voertuigen &amp; Mobiele Werktuigen · Niveau 2</div>
    <h1>Oefenwerkplaats <span>BTVMW</span></h1>
    <div class="sub">Veilig autotechniek oefenen — nog vóór de echte werkplaats</div>
    <div class="intro-chips">
      <span class="intro-chip">🔧 7 interactieve werkplaatstaken</span>
      <span class="intro-chip">🛡️ Veilig fouten maken met directe feedback</span>
      <span class="intro-chip">📱 Direct klaar voor browser &amp; Canvas</span>
    </div>
  </div>
  <div class="sub-bar">${buildVoiceWaveHtml()}<span id="studio-sub">${caption}</span></div>
  <div class="prog-track"><div id="studio-prog"></div></div>
  <canvas id="hb" width="2" height="2"></canvas>
  <script>${COMMON_HEARTBEAT_JS}</script>
</body></html>`;
}

// Layout A: Widescreen Studio Frame (Clip 2: GTA-5 Homepage Hero & Opdracht 1 Intro)
function buildWidescreenStudioHtml(iframeUrl, opts) {
  return `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px; height: 1080px; overflow: hidden;
    background-color: #141312;
    background-image: radial-gradient(ellipse at 50% 0%, #27201B 0%, #141312 65%);
    font-family: 'Inter', sans-serif; color: #FFFFFF;
  }
  .browser {
    position: absolute; top: 14px; left: 80px; width: 1760px; height: 904px; z-index: 3;
    background: #F4F5F7; border-radius: 16px; overflow: hidden;
    box-shadow: 0 28px 72px rgba(0,0,0,0.62), 0 0 0 1px rgba(255,255,255,0.14);
    display: flex; flex-direction: column;
    animation: wsArrive 11.5s cubic-bezier(0.22,1,0.36,1) forwards;
  }
  @keyframes wsArrive {
    0% { transform: translate3d(0, 8px, 0) scale(0.988); }
    100% { transform: translate3d(0, 0, 0) scale(1.002); }
  }
  .bar {
    height: 36px; background: #1F1D1B; padding: 0 18px;
    display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .bar-l { display: flex; align-items: center; gap: 12px; }
  .dots { display: flex; gap: 7px; }
  .dot { width: 10px; height: 10px; border-radius: 50%; }
  .bar-title { font-size: 13.5px; font-weight: 700; color: #E5E7EB; }
  .bar-pill {
    font-size: 11.5px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;
    color: #FFB067; background: rgba(237,124,26,0.16); border: 1px solid rgba(237,124,26,0.45);
    padding: 3px 10px; border-radius: 999px;
  }
  .viewport { position: relative; flex: 1; width: 1760px; height: 868px; overflow: hidden; background: #F4F5F7; }
  #app-frame {
    width: 1466px; height: 724px; border: 0;
    transform: scale(1.2005); transform-origin: top left; display: block;
  }
  .bottom-strip {
    position: absolute; left: 80px; right: 80px; bottom: 48px; height: 92px; z-index: 4;
    background: rgba(28, 26, 24, 0.95); border: 1px solid rgba(255,255,255,0.14);
    border-left: 6px solid #ED7C1A; border-radius: 14px;
    padding: 0 28px; display: flex; align-items: center; justify-content: space-between; gap: 36px;
    box-shadow: 0 12px 32px rgba(0,0,0,0.42);
  }
  .strip-left { display: flex; flex-direction: column; gap: 3px; flex-shrink: 0; }
  #st-badge { font-size: 12px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #ED7C1A; }
  #st-title { font-size: 23px; font-weight: 900; color: #FFFFFF; letter-spacing: -0.01em; }
  .strip-right {
    flex: 1; display: flex; align-items: center; justify-content: flex-end; gap: 14px;
  }
  .strip-sub {
    text-align: right; font-size: 20.5px; font-weight: 600; color: #F3F4F6; line-height: 1.3;
    transition: opacity 140ms ease;
  }
  ${STUDIO_ATMOS_CSS}
  ${CAPTION_PROG_CSS}
  ${CHAPTER_BAR_CSS}
  #hb { position: fixed; right: 0; bottom: 0; width: 2px; height: 2px; opacity: 0.01; }
</style></head><body>
  ${STUDIO_ATMOS_HTML}
  <div class="browser">
    <div class="bar">
      <div class="bar-l">
        <div class="dots"><span class="dot" style="background:#EF4444"></span><span class="dot" style="background:#F59E0B"></span><span class="dot" style="background:#10B981"></span></div>
        <span class="bar-title" id="st-bar-title">${opts.barTitle}</span>
      </div>
      <span class="bar-pill" id="st-bar-pill">${opts.barPill}</span>
    </div>
    <div class="viewport"><iframe id="app-frame" name="app-frame" src="${iframeUrl}"></iframe></div>
  </div>
  <div class="bottom-strip">
    <div class="strip-left">
      <div id="st-badge">${opts.badge}</div>
      <div id="st-title">${opts.title}</div>
    </div>
    <div class="strip-right">
      ${buildVoiceWaveHtml()}
      <div class="strip-sub" id="studio-sub">${opts.caption}</div>
    </div>
  </div>
  ${buildChapterBarHtml(opts.chapter ?? 0, opts.chapStart ?? 0, opts.chapEnd ?? 100)}
  <canvas id="hb" width="2" height="2"></canvas>
  <script>${COMMON_HEARTBEAT_JS}</script>
</body></html>`;
}

// Layout B: Studio Split-Stage with Living Camera Stage (#stage-cam) + 2x Detail Loupe + Progressive Captions
function buildSplitStudioHtml(iframeUrls, opts) {
  const urls = Array.isArray(iframeUrls) ? iframeUrls : [iframeUrls];
  const framesHtml = urls
    .map(
      (u, idx) =>
        `<div class="deck-pane ${idx === 0 ? 'is-on' : ''}" id="deck-pane-${idx}">
           <iframe class="app-frame" id="app-frame-${idx}" name="app-frame-${idx}" src="${u}"></iframe>
         </div>`
    )
    .join('');

  const pillsHtml = (opts.pills || [])
    .map(
      (p) =>
        `<div class="sp-pill ${p.initial ? 'is-' + p.initial : ''}" id="${p.id}">
           <span class="sp-ic">${p.icon}</span>
           <div><div class="sp-pt">${p.title}</div><div class="sp-ps">${p.sub}</div></div>
         </div>`
    )
    .join('');

  const camClass = opts.camClass || 'cam-lift';

  return `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px; height: 1080px; overflow: hidden;
    background-color: #141312;
    background-image: radial-gradient(ellipse at 85% 22%, #291D14 0%, #141312 62%);
    font-family: 'Inter', sans-serif; color: #FFFFFF;
  }
  .browser {
    position: absolute; top: 14px; left: 36px; width: 1324px; height: 1004px;
    background: #F4F5F7; border-radius: 16px; overflow: hidden;
    box-shadow: 0 28px 72px rgba(0,0,0,0.62), 0 0 0 1px rgba(255,255,255,0.14);
    display: flex; flex-direction: column;
  }
  .bar {
    height: 36px; background: #1F1D1B; padding: 0 18px;
    display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .bar-l { display: flex; align-items: center; gap: 12px; }
  .dots { display: flex; gap: 7px; }
  .dot { width: 10px; height: 10px; border-radius: 50%; }
  .bar-title { font-size: 13.5px; font-weight: 700; color: #E5E7EB; }
  .bar-pill {
    font-size: 11px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase;
    color: #FFB067; background: rgba(237,124,26,0.16); border: 1px solid rgba(237,124,26,0.45);
    padding: 3px 10px; border-radius: 999px;
  }
  .viewport { position: relative; width: 1324px; height: 968px; overflow: hidden; background: #F4F5F7; }
  .deck-pane {
    position: absolute; inset: 0; width: 1324px; height: 968px;
    opacity: 0; transform: translateX(36px); pointer-events: none;
    transition: opacity 320ms ease, transform 360ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .deck-pane.is-on { opacity: 1; transform: translateX(0); pointer-events: auto; z-index: 2; }
  .deck-pane.is-prev { opacity: 0; transform: translateX(-36px); z-index: 1; }
  .app-frame {
    width: 1480px; height: 1082px; border: 0;
    transform: scale(0.8946); transform-origin: top left;
    display: block;
  }
  .side {
    position: absolute; top: 14px; left: 1396px; width: 488px; height: 1004px; z-index: 4;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 8px 4px 4px;
  }
  .side-top { display: flex; flex-direction: column; gap: 18px; }
  .logo-mini { height: 42px; opacity: 0.94; }
  .rule { height: 1px; background: rgba(255,255,255,0.10); }
  #st-badge {
    display: inline-block; align-self: flex-start;
    background: rgba(237,124,26,0.16); border: 1px solid rgba(237,124,26,0.55);
    color: #FFB067; font-size: 13px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
    padding: 6px 14px; border-radius: 999px;
  }
  .side-mid { display: flex; flex-direction: column; gap: 16px; }
  #st-title { font-size: 39px; font-weight: 900; line-height: 1.08; letter-spacing: -0.025em; color: #FFFFFF; }
  #st-title span { color: #ED7C1A; }
  #st-desc { font-size: 18px; font-weight: 500; line-height: 1.44; color: #D1D5DB; }
  .sp-pills { display: flex; flex-direction: column; gap: 12px; margin-top: 4px; }
  .sp-pill {
    display: flex; align-items: center; gap: 14px;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.11);
    border-left: 4px solid rgba(255,255,255,0.22); border-radius: 12px;
    padding: 13px 16px; transition: all 300ms cubic-bezier(0.22,1,0.36,1);
  }
  .sp-pill.is-active {
    background: rgba(237,124,26,0.17); border-color: rgba(237,124,26,0.55); border-left-color: #ED7C1A;
    transform: translateX(5px);
  }
  .sp-pill.is-err {
    background: rgba(237,26,59,0.22); border-color: rgba(237,26,59,0.68); border-left-color: #ED1A3B;
    transform: translateX(6px);
  }
  .sp-pill.is-ok {
    background: rgba(18,128,92,0.22); border-color: rgba(52,211,153,0.55); border-left-color: #10B981;
    transform: translateX(6px);
  }
  .sp-ic { font-size: 23px; line-height: 1; flex-shrink: 0; }
  .sp-pt { font-size: 16.5px; font-weight: 800; color: #FFFFFF; line-height: 1.2; }
  .sp-ps { font-size: 13.5px; font-weight: 500; color: #D1D5DB; margin-top: 3px; line-height: 1.3; }
  .vo-box {
    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14);
    border-left: 5px solid #ED7C1A; border-radius: 14px; padding: 17px 20px;
  }
  .vo-lbl {
    font-size: 11.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
    color: #FFB067; margin-bottom: 7px; display: flex; align-items: center; gap: 9px;
  }
  #studio-sub { font-size: 18.5px; font-weight: 600; line-height: 1.38; color: #FFFFFF; transition: opacity 140ms ease; }
  ${STUDIO_ATMOS_CSS}
  ${LIVING_CAM_CSS}
  ${CAPTION_PROG_CSS}
  ${LOUPE_CSS}
  ${CHAPTER_BAR_CSS}
  #hb { position: fixed; right: 0; bottom: 0; width: 2px; height: 2px; opacity: 0.01; }
</style></head><body>
  ${STUDIO_ATMOS_HTML}
  <div class="stage-cam ${camClass}" id="stage-cam">
    <div class="browser">
      <div class="bar">
        <div class="bar-l">
          <div class="dots"><span class="dot" style="background:#EF4444"></span><span class="dot" style="background:#F59E0B"></span><span class="dot" style="background:#10B981"></span></div>
          <span class="bar-title" id="st-bar-title">${opts.barTitle}</span>
        </div>
        <span class="bar-pill" id="st-bar-pill">${opts.barPill || 'Live interactief'}</span>
      </div>
      <div class="viewport">${framesHtml}<div id="studio-loupe"></div></div>
    </div>
  </div>
  <aside class="side">
    <div class="side-top">
      <div class="logo-mini">${westpoortLogoSvg('#FFFFFF')}</div>
      <div class="rule"></div>
      <div id="st-badge">${opts.badge}</div>
    </div>
    <div class="side-mid">
      <h2 id="st-title">${opts.titleHtml}</h2>
      <p id="st-desc">${opts.desc}</p>
      <div class="sp-pills">${pillsHtml}</div>
    </div>
    <div class="vo-box">
      <div class="vo-lbl">${buildVoiceWaveHtml()}<span>Toelichting</span></div>
      <div id="studio-sub">${opts.caption}</div>
    </div>
  </aside>
  ${buildChapterBarHtml(opts.chapter ?? 1, opts.chapStart ?? 0, opts.chapEnd ?? 100)}
  <canvas id="hb" width="2" height="2"></canvas>
  <script>
    ${COMMON_HEARTBEAT_JS}
    window.__studioDeck = (activeIdx) => {
      document.querySelectorAll('.deck-pane').forEach((p, idx) => {
        p.classList.remove('is-on', 'is-prev');
        if (idx === activeIdx) p.classList.add('is-on');
        else if (idx < activeIdx) p.classList.add('is-prev');
      });
    };
  </script>
</body></html>`;
}

// Layout C: Clip 9 — TRUE 3-Column ZERO-OVERLAP Side-by-Side Live Canvas ELO + Live Smartphone + 3 Value Cards!
function buildSideBySideMultiDeviceHtml(embedUrl, mobileUrl, caption) {
  return `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px; height: 1080px; overflow: hidden;
    background-color: #141312;
    background-image: radial-gradient(ellipse at 18% 25%, #271C13 0%, #141312 62%);
    font-family: 'Inter', sans-serif; color: #FFFFFF;
  }
  .layout {
    position: relative; z-index: 3;
    width: 1920px; height: 1080px;
    padding: 18px 40px 62px;
    display: grid;
    grid-template-columns: 956px 312px 516px;
    gap: 28px;
    align-items: center;
  }
  /* Column 1: Unclipped Canvas ELO Browser Frame */
  .browser-frame {
    background: #FFFFFF; border-radius: 16px; overflow: hidden;
    box-shadow: 0 26px 68px rgba(0,0,0,0.58), 0 0 0 1px rgba(255,255,255,0.14);
    display: flex; flex-direction: column;
    width: 956px; height: 960px;
    transition: transform 480ms cubic-bezier(0.22,1,0.36,1), box-shadow 480ms ease;
  }
  .browser-frame.is-focus {
    transform: translateY(-3px);
    box-shadow: 0 30px 76px rgba(237,124,26,0.28), 0 0 0 2.5px rgba(237,124,26,0.75);
  }
  .lms-bar {
    height: 44px; background: #2D3B45;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 18px; color: #FFFFFF; flex-shrink: 0;
  }
  .lms-left { display: flex; align-items: center; gap: 11px; }
  .dots { display: flex; gap: 7px; }
  .dot { width: 10px; height: 10px; border-radius: 50%; }
  .lms-title { font-size: 14px; font-weight: 700; color: #F3F4F6; }
  .lms-pill {
    background: #ED7C1A; color: #FFFFFF; font-size: 12px; font-weight: 800;
    padding: 4px 11px; border-radius: 999px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }
  .iframe-wrap { position: relative; flex: 1; width: 956px; height: 916px; overflow: hidden; background: #F4F5F7; }
  #embed-frame {
    width: 1410px; height: 1350px; border: 0;
    transform: scale(0.678); transform-origin: top left; display: block;
  }
  /* Column 2: Standalone Live Smartphone (ZERO overlap with Canvas!) */
  .phone-col {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
  }
  .phone {
    width: 312px; height: 684px; border-radius: 38px;
    background: #1B1918; padding: 11px;
    box-shadow: 0 26px 64px rgba(0,0,0,0.68), 0 0 0 2px rgba(255,255,255,0.18);
    display: flex; flex-direction: column;
    transition: transform 480ms cubic-bezier(0.22,1,0.36,1), box-shadow 480ms ease;
  }
  .phone.is-focus {
    transform: translateY(-5px) scale(1.012);
    box-shadow: 0 32px 74px rgba(237,124,26,0.36), 0 0 0 2.5px #ED7C1A;
  }
  .phone-status {
    height: 24px; background: #FFFFFF; border-radius: 27px 27px 0 0;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .phone-notch { width: 76px; height: 14px; border-radius: 999px; background: #1B1918; }
  .phone-screen {
    position: relative; flex: 1; width: 290px; height: 638px;
    border-radius: 0 0 27px 27px; overflow: hidden; background: #F4F5F7;
  }
  #mobile-frame {
    width: 390px; height: 858px; border: 0;
    transform: scale(0.7436); transform-origin: top left; display: block;
  }
  .phone-tag {
    background: rgba(237,124,26,0.18); border: 1px solid rgba(237,124,26,0.55);
    color: #FFB067; font-size: 12.5px; font-weight: 800;
    letter-spacing: 0.06em; text-transform: uppercase; padding: 6px 14px; border-radius: 999px;
    transition: background 320ms ease, color 320ms ease;
  }
  .phone.is-focus + .phone-tag {
    background: #ED7C1A; color: #FFFFFF;
  }
  /* Column 3: Value Cards & Narration */
  .right-col { display: flex; flex-direction: column; justify-content: space-between; height: 960px; padding: 6px 0; }
  .rc-top { display: flex; flex-direction: column; gap: 16px; }
  .kicker {
    display: inline-block; align-self: flex-start;
    background: rgba(237,124,26,0.16); border: 1px solid rgba(237,124,26,0.55);
    color: #FFB067; font-size: 13px; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase;
    padding: 6px 14px; border-radius: 999px;
  }
  .heading { font-size: 44px; font-weight: 900; line-height: 1.08; letter-spacing: -0.025em; }
  .heading span { color: #ED7C1A; }
  .cards { display: flex; flex-direction: column; gap: 14px; }
  .vcard {
    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
    border-left: 5px solid #ED7C1A; border-radius: 14px; padding: 18px 20px;
    opacity: 0; transform: translateX(22px);
    transition: opacity 380ms ease, transform 420ms cubic-bezier(0.22,1,0.36,1);
  }
  .vcard.show { opacity: 1; transform: translateX(0); }
  .vcard-title { font-size: 20.5px; font-weight: 800; color: #FFFFFF; margin-bottom: 4px; display: flex; align-items: center; gap: 10px; }
  .vcard-sub { font-size: 15.5px; font-weight: 500; color: #D1D5DB; line-height: 1.38; }
  .vo-box {
    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14);
    border-left: 5px solid #ED7C1A; border-radius: 14px; padding: 16px 20px;
  }
  .vo-lbl { font-size: 11.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #FFB067; margin-bottom: 6px; display: flex; align-items: center; gap: 9px; }
  #studio-sub { font-size: 18.5px; font-weight: 600; line-height: 1.38; color: #FFFFFF; }
  ${STUDIO_ATMOS_CSS}
  ${CAPTION_PROG_CSS}
  ${CHAPTER_BAR_CSS}
  #hb { position: fixed; right: 0; bottom: 0; width: 2px; height: 2px; opacity: 0.01; }
</style></head><body>
  ${STUDIO_ATMOS_HTML}
  <div class="layout">
    <div class="browser-frame is-focus" id="dev-canvas">
      <div class="lms-bar">
        <div class="lms-left">
          <div class="dots"><span class="dot" style="background:#EF4444"></span><span class="dot" style="background:#F59E0B"></span><span class="dot" style="background:#10B981"></span></div>
          <span class="lms-title">Canvas ELO · Opdracht 6: Remblokken &amp; Remschijf</span>
        </div>
        <span class="lms-pill">?embed=true</span>
      </div>
      <div class="iframe-wrap"><iframe id="embed-frame" name="embed-frame" src="${embedUrl}"></iframe></div>
    </div>
    <div class="phone-col">
      <div class="phone" id="dev-phone">
        <div class="phone-status"><div class="phone-notch"></div></div>
        <div class="phone-screen"><iframe id="mobile-frame" name="mobile-frame" src="${mobileUrl}"></iframe></div>
      </div>
      <div class="phone-tag">📱 Live mobiele weergave</div>
    </div>
    <div class="right-col">
      <div class="rc-top">
        <div class="kicker">Direct inzetbaar in de les</div>
        <div class="heading">Geen gedoe.<br/><span>Direct oefenen.</span></div>
      </div>
      <div class="cards">
        <div class="vcard" id="vc1">
          <div class="vcard-title"><span>🌐</span> Laptop, tablet &amp; mobiel</div>
          <div class="vcard-sub">Werkt direct in elke browser — zonder installatie of inlogaccount.</div>
        </div>
        <div class="vcard" id="vc2">
          <div class="vcard-title"><span>🎓</span> Naadloos in Canvas ELO</div>
          <div class="vcard-sub">Insluiten per module via <code>?embed=true</code> zonder menu of afleiding.</div>
        </div>
        <div class="vcard" id="vc3">
          <div class="vcard-title"><span>⚡</span> Alle 7 taken compleet</div>
          <div class="vcard-sub">Van wielwissel en banden tot vloeistoffen, elektra, remmen en examen.</div>
        </div>
      </div>
      <div class="vo-box">
        <div class="vo-lbl">${buildVoiceWaveHtml()}<span>Toelichting</span></div>
        <div id="studio-sub">${caption}</div>
      </div>
    </div>
  </div>
  ${buildChapterBarHtml(5, 0, 100)}
  <canvas id="hb" width="2" height="2"></canvas>
  <script>
    ${COMMON_HEARTBEAT_JS}
    window.__studioDeviceFocus = (which) => {
      const c = document.getElementById('dev-canvas');
      const p = document.getElementById('dev-phone');
      if (c) c.classList.toggle('is-focus', which === 'canvas');
      if (p) p.classList.toggle('is-focus', which === 'phone');
    };
  </script>
</body></html>`;
}

// Clip 10: Branded Studio Outro with Animated Counting KPI Stat Cards (56.0 – 60.0s — ZERO GitHub link!)
function buildOutroCardHtml(heroHomeB64, caption) {
  return `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1920px; height: 1080px; overflow: hidden; background-color: #141312; font-family: 'Inter', sans-serif; color: #fff; }
  .bg {
    position: absolute; inset: -30px;
    background: url("data:image/webp;base64,${heroHomeB64}") center/cover no-repeat;
    filter: blur(3.5px) brightness(0.45) contrast(1.06) saturate(1.18);
    transform: scale(1.02); animation: drift 4.2s ease-out forwards;
  }
  @keyframes drift { to { transform: scale(1.08); } }
  .scrim {
    position: absolute; inset: 0;
    background:
      radial-gradient(ellipse at 50% 38%, rgba(237,124,26,0.27) 0%, rgba(20,19,18,0.85) 66%),
      linear-gradient(180deg, rgba(16,15,14,0.42) 0%, rgba(16,15,14,0.88) 100%);
  }
  .grain {
    position: absolute; inset: 0; pointer-events: none; opacity: 0.026; z-index: 1;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  .top-rule { position: absolute; top: 0; left: 0; right: 0; height: 7px; background: linear-gradient(90deg, #ED1A3B 0%, #ED7C1A 65%, #F59E0B 100%); }
  .wrap {
    position: relative; z-index: 2; width: 100%; height: 100%; padding: 68px 120px 96px;
    display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  }
  .logo-box { height: 74px; margin-bottom: 24px; opacity: 0; transform: translateY(14px); animation: fadeUp 400ms ease 50ms forwards; }
  h1 {
    font-size: 86px; font-weight: 900; line-height: 1.04; letter-spacing: -0.03em; margin-bottom: 14px;
    text-shadow: 0 10px 30px rgba(0,0,0,0.45);
    opacity: 0; transform: translateY(16px); animation: fadeUp 460ms ease 130ms forwards;
  }
  h1 span { color: #ED7C1A; }
  .tagline-row {
    display: inline-flex; align-items: center; justify-content: center; gap: 14px;
    font-size: 32px; font-weight: 600; color: #F3F4F6; margin-bottom: 42px;
    opacity: 0; transform: translateY(14px); animation: fadeUp 440ms ease 210ms forwards;
  }
  ${CAPTION_PROG_CSS}
  .kpis {
    display: grid; grid-template-columns: repeat(3, 390px); gap: 24px;
  }
  .kpi {
    background: rgba(24, 22, 20, 0.84); border: 1.5px solid rgba(237,124,26,0.50);
    border-top: 4px solid #ED7C1A; border-radius: 18px; padding: 24px 26px;
    box-shadow: 0 18px 44px rgba(0,0,0,0.42); backdrop-filter: blur(8px);
    opacity: 0; transform: translateY(18px);
  }
  .kpi.k1 { animation: fadeUp 440ms cubic-bezier(0.22,1,0.36,1) 260ms forwards; }
  .kpi.k2 { animation: fadeUp 440ms cubic-bezier(0.22,1,0.36,1) 370ms forwards; }
  .kpi.k3 { animation: fadeUp 440ms cubic-bezier(0.22,1,0.36,1) 480ms forwards; }
  .kpi-num { font-size: 52px; font-weight: 900; color: #ED7C1A; line-height: 1; margin-bottom: 8px; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
  .kpi-title { font-size: 20px; font-weight: 800; color: #FFFFFF; margin-bottom: 5px; }
  .kpi-sub { font-size: 15px; font-weight: 500; color: #D1D5DB; line-height: 1.35; }
  .footer {
    position: absolute; bottom: 26px; left: 0; right: 0; z-index: 2; text-align: center;
    font-size: 17.5px; font-weight: 600; color: #D1D5DB; opacity: 0.88;
  }
  .prog-track { position: fixed; left: 0; right: 0; bottom: 0; height: 5px; background: rgba(255,255,255,0.12); z-index: 9; }
  #studio-prog { height: 100%; width: 93.3%; background: linear-gradient(90deg, #ED7C1A, #F59E0B); }
  #hb { position: fixed; right: 0; bottom: 0; width: 2px; height: 2px; opacity: 0.01; }
  @keyframes fadeUp { to { opacity: 1; transform: translateY(0); } }
</style></head><body>
  <div class="bg"></div><div class="scrim"></div><div class="grain"></div><div class="top-rule"></div>
  <div class="wrap">
    <div class="logo-box">${westpoortLogoSvg('#FFFFFF')}</div>
    <h1>Oefenwerkplaats <span>BTVMW</span></h1>
    <div class="tagline-row">${buildVoiceWaveHtml()}<span id="studio-sub">${caption}</span></div>
    <div class="kpis">
      <div class="kpi k1">
        <div class="kpi-num" id="kn1">0</div>
        <div class="kpi-title">Praktijktaken B1-K1</div>
        <div class="kpi-sub">Van wielwissel &amp; banden tot vloeistoffen, elektra en OBD-examen</div>
      </div>
      <div class="kpi k2">
        <div class="kpi-num" id="kn2">&ge; 0%</div>
        <div class="kpi-title">Officieel PDF-certificaat</div>
        <div class="kpi-sub">Direct inzicht per voortgangsfase &amp; bewijslast voor Canvas</div>
      </div>
      <div class="kpi k3">
        <div class="kpi-num" id="kn3">0%</div>
        <div class="kpi-title">Direct in elke browser</div>
        <div class="kpi-sub">Zonder installatie of inlog op laptop, tablet, mobiel &amp; ELO</div>
      </div>
    </div>
  </div>
  <div class="footer">Basistechnicus Voertuigen en Mobiele Werktuigen · MBO niveau 2 · KD 23441 · C0229 · B1-K1 Onderhoud</div>
  <div class="prog-track"><div id="studio-prog"></div></div>
  <canvas id="hb" width="2" height="2"></canvas>
  <script>
    ${COMMON_HEARTBEAT_JS}
    window.__studioRunOutroCounters = () => {
      const specs = [
        { id: 'kn1', start: 1, target: 7, delay: 40, dur: 760, fmt: (v) => String(v) },
        { id: 'kn2', start: 15, target: 80, delay: 150, dur: 880, fmt: (v) => '\\u2265 ' + v + '%' },
        { id: 'kn3', start: 20, target: 100, delay: 260, dur: 960, fmt: (v) => v + '%' },
      ];
      specs.forEach((sp) => {
        const el = document.getElementById(sp.id);
        if (!el) return;
        el.textContent = sp.fmt(sp.start);
        setTimeout(() => {
          const t0 = performance.now();
          function tick(now) {
            const u = Math.min(1, (now - t0) / sp.dur);
            const ease = 1 - Math.pow(1 - u, 3);
            el.textContent = sp.fmt(Math.round(sp.start + (sp.target - sp.start) * ease));
            if (u < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        }, sp.delay);
      });
    };
  </script>
</body></html>`;
}

// -------------------- Frame Interaction Helpers --------------------

async function getFrameCenter(frame, selector, preferHit = false) {
  return frame.evaluate(
    ({ sel, hit }) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const target = (hit && el.querySelector && el.querySelector('.hit')) || el;
      const r = target.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) {
        const r2 = el.getBoundingClientRect();
        return { x: r2.left + r2.width / 2, y: r2.top + r2.height / 2 };
      }
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    },
    { sel: selector, hit: preferHit }
  );
}

async function domTriggerClick(frame, selector) {
  await frame.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) throw new Error('Missing element ' + s);
    const target = (el.querySelector && el.querySelector('.hit')) || el;
    if (typeof target.focus === 'function') target.focus();
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
  }, selector);
}

async function fastClick(frame, act, waitMs = 60, useDomClick = true) {
  const sel = `[data-act="${act}"]`;
  await frame.waitForSelector(sel, { state: 'attached', timeout: 15000 });
  if (useDomClick) {
    await domTriggerClick(frame, sel);
  } else {
    await frame.locator(sel).first().click({ force: true });
  }
  if (waitMs > 0) await frame.waitForTimeout(waitMs);
}

// -------------------- Modular Studio Clip Recorder --------------------

async function recordStudioClip(browser, outDir, cfg) {
  const { name, targetDuration, globalStart, globalEnd, transition = 'fade', setup, action } = cfg;
  const rawDir = path.join(outDir, 'raw');
  fs.mkdirSync(rawDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    recordVideo: { dir: rawDir, size: { width: 1920, height: 1080 } },
  });
  await context.addInitScript(IFRAME_INIT_SCRIPT);

  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));

  const events = [];
  let tActionStart = 0;

  const helpers = {
    logEvent(type) {
      if (tActionStart > 0) {
        events.push({ type, dt: Number(((Date.now() - tActionStart) / 1000).toFixed(3)) });
      }
    },
    async spotlight(frame, selector, opts = {}) {
      await frame.evaluate(({ s, o }) => window.__vidSpotlight && window.__vidSpotlight(s, o), {
        s: selector,
        o: opts,
      });
    },
    async clearSpotlights(frame) {
      await frame.evaluate(() => window.__vidClearSpotlights && window.__vidClearSpotlights());
    },
    async switchDeck(idx) {
      await page.evaluate((i) => window.__studioDeck && window.__studioDeck(i), idx);
    },
    async caption(text) {
      await page.evaluate((t) => window.__studioCaption && window.__studioCaption(t), text);
    },
    async playCaption(cue, offsetMs = 0) {
      if (cue && Array.isArray(cue.chunks) && cue.chunks.length) {
        const timings = (cue.chunkAtMs || []).map((t) => Math.max(0, t - offsetMs));
        const rawStart = cue.speakStartMs ?? ((cue.chunkAtMs && cue.chunkAtMs[0]) || 0);
        const rawDur = cue.speakDurMs ?? 3800;
        const sStart = Math.max(0, rawStart - offsetMs);
        const sDur = Math.max(0, rawStart + rawDur - offsetMs - sStart);
        const pWin = Array.isArray(cue.pauseWinMs)
          ? [Math.max(0, cue.pauseWinMs[0] - offsetMs), Math.max(0, cue.pauseWinMs[1] - offsetMs)]
          : null;
        await page.evaluate(
          ({ c, tm, ss, sd, pw }) => window.__studioPlayCaption && window.__studioPlayCaption(c, tm, ss, sd, pw),
          { c: cue.chunks, tm: timings, ss: sStart, sd: sDur, pw: pWin }
        );
      } else if (cue && cue.text) {
        await page.evaluate((t) => window.__studioCaption && window.__studioCaption(t), cue.text);
      }
    },
    async camState(state) {
      await page.evaluate((s) => window.__studioCamState && window.__studioCamState(s), state);
    },
    async camFocus(focusName) {
      await page.evaluate((f) => window.__studioCamFocus && window.__studioCamFocus(f), focusName);
    },
    async mood(moodName) {
      await page.evaluate((m) => window.__studioMood && window.__studioMood(m), moodName);
    },
    async deviceFocus(which) {
      await page.evaluate((w) => window.__studioDeviceFocus && window.__studioDeviceFocus(w), which);
    },
    async camPulse() {
      await page.evaluate(() => window.__studioCamPulse && window.__studioCamPulse());
    },
    async certShimmer(frame) {
      await frame.evaluate(() => window.__vidCertShimmer && window.__vidCertShimmer());
    },
    async header(badge, titleHtml, desc, barTitle, barPill) {
      await page.evaluate(
        ({ b, h, d, bt, bp }) => window.__studioHeader && window.__studioHeader(b, h, d, bt, bp),
        { b: badge, h: titleHtml, d: desc, bt: barTitle, bp: barPill }
      );
    },
    async pill(id, state) {
      await page.evaluate(({ i, s }) => window.__studioPill && window.__studioPill(i, s), { i: id, s: state });
    },
    async showLoupe(html, pos) {
      await page.evaluate(({ h, p }) => window.__studioShowLoupe && window.__studioShowLoupe(h, p), { h: html, p: pos });
    },
    async updateLoupe(html, pulse = true) {
      await page.evaluate(({ h, pl }) => window.__studioUpdateLoupe && window.__studioUpdateLoupe(h, pl), { h: html, pl: pulse });
    },
    async hideLoupe() {
      await page.evaluate(() => window.__studioHideLoupe && window.__studioHideLoupe());
    },
    async glideClick(frame, selector, opts = {}) {
      const moveMs = opts.moveMs ?? 340;
      const afterMs = opts.afterMs ?? 240;
      const preferHit = opts.preferHit ?? false;
      const sfx = opts.sfx ?? 'click';
      const center = await getFrameCenter(frame, selector, preferHit);
      if (!center) throw new Error(`Element not found in frame: ${selector}`);
      await frame.evaluate(({ x, y, d }) => window.__vidMoveTo(x, y, d), {
        x: center.x,
        y: center.y,
        d: moveMs,
      });
      await frame.evaluate(({ x, y }) => window.__vidRipple(x, y), center);
      if (sfx) helpers.logEvent(sfx);
      await domTriggerClick(frame, selector);
      if (afterMs > 0) await page.waitForTimeout(afterMs);
    },
    async glideHover(frame, selector, moveMs = 360) {
      const center = await getFrameCenter(frame, selector, false);
      if (center) {
        await frame.evaluate(({ x, y, d }) => window.__vidMoveTo(x, y, d), {
          x: center.x,
          y: center.y,
          d: moveMs,
        });
      }
    },
  };

  let appFrame = null;
  if (setup) {
    appFrame = await setup(page, helpers);
  }
  await page.waitForTimeout(220);

  tActionStart = Date.now();
  const sPct = ((globalStart / 60.0) * 100).toFixed(3);
  const ePct = ((globalEnd / 60.0) * 100).toFixed(3);
  await page.evaluate(
    ({ s, e, d }) => window.__studioStartProgress && window.__studioStartProgress(s, e, d),
    { s: sPct, e: ePct, d: Math.round(targetDuration * 1000) }
  );

  if (action) {
    await action(page, appFrame, helpers);
  }

  const elapsedMs = Date.now() - tActionStart;
  const targetMs = Math.round(targetDuration * 1000);
  if (elapsedMs < targetMs + 280) {
    await page.waitForTimeout(targetMs + 280 - elapsedMs);
  } else {
    await page.waitForTimeout(200);
  }
  const tailWindowSec = (Date.now() - tActionStart) / 1000;

  const videoHandle = page.video();
  await page.close();
  const rawVideoPath = await videoHandle.path();
  await context.close();

  const finalClipPath = path.join(outDir, `${name}.webm`);
  fs.renameSync(rawVideoPath, finalClipPath);

  if (pageErrors.length) {
    throw new Error(`Page errors during ${name}: ${pageErrors.join(' | ')}`);
  }

  console.log(
    `[capture] ${name}: target=${targetDuration.toFixed(2)}s, tailWindow=${tailWindowSec.toFixed(2)}s, events=${events.length}`
  );
  return { name, file: finalClipPath, targetDuration, tailWindowSec, transition, events };
}

async function mountWrapper(page, baseUrl, slug, html) {
  const wrapperUrl = `${baseUrl}/__studio_${slug}.html`;
  await page.route(wrapperUrl, (route) => {
    route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html });
  });
  await page.goto(wrapperUrl, { waitUntil: 'load', timeout: 45000 });
  const single = page.frames().find((f) => f.name() === 'app-frame' || f.name() === 'app-frame-0');
  for (const f of page.frames()) {
    if (f !== page.mainFrame()) {
      await f.waitForLoadState('load', { timeout: 30000 });
      await f.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve())).catch(() => {});
    }
  }
  await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve())).catch(() => {});
  await page.waitForTimeout(160);
  return single;
}

function buildEx2LoupeHtml() {
  return `
    <div class="lp-head"><span>🔍 Detail-loep · Profieldieptemeter</span><span class="lp-tag">Hoofdgroef midden</span></div>
    <div style="display:flex;align-items:center;justify-content:space-between;background:linear-gradient(135deg,#450A0A,#7F1D1D);border:1.5px solid #F87171;border-radius:11px;padding:9px 15px;margin-bottom:6px">
      <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:30px;font-weight:900;color:#FECACA;letter-spacing:0.02em">1,40 mm</span>
      <span style="font-size:11.5px;font-weight:800;background:#FEE2E2;color:#991B1B;padding:3px 9px;border-radius:999px">APK-AFKEUR &lt; 1,6 MM</span>
    </div>
    <div style="font-size:12.5px;font-weight:700;color:#F3F4F6">Midden sterker versleten · te hoge bandenspanning</div>`;
}

function buildEx3LoupeHtml(repNum) {
  const dots = [1, 2, 3]
    .map((n) => {
      const bg = n < repNum ? '#10B981' : n === repNum ? '#ED7C1A' : 'rgba(255,255,255,0.22)';
      return `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${bg};box-shadow:${n === repNum ? '0 0 10px #ED7C1A' : 'none'}"></span>`;
    })
    .join('');
  return `
    <div class="lp-head"><span>🔍 Detail-loep · 3× Herhaling</span><span class="lp-tag">2× Uitvergroot</span></div>
    <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.07);border-radius:11px;padding:10px 14px;margin-bottom:9px">
      <span style="font-size:21px;font-weight:900;color:#FFFFFF">▶ Animatie ${repNum} van 3</span>
      <span style="display:flex;gap:7px;align-items:center">${dots}</span>
    </div>
    <div style="display:flex;gap:6px;font-size:12px;font-weight:700;color:#E5E7EB">
      <span style="background:#374151;padding:4px 8px;border-radius:6px">Loopvlak</span>
      <span style="background:#4B5563;padding:4px 8px;border-radius:6px">Staalgordel</span>
      <span style="background:#92400E;padding:4px 8px;border-radius:6px">Karkas</span>
      <span style="background:#1E3A8A;padding:4px 8px;border-radius:6px">Inner liner</span>
    </div>`;
}

function buildEx4LoupeHtml(litersText, levelOk) {
  const bg = levelOk ? 'linear-gradient(135deg,#064E3B,#065F46)' : 'linear-gradient(135deg,#3B2308,#78350F)';
  const border = levelOk ? '#10B981' : '#F59E0B';
  return `
    <div class="lp-head"><span>🔍 Detail-loep · Oliepeil 5W-30</span><span class="lp-tag">Motor 92 °C</span></div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;background:${bg};border:1.5px solid ${border};border-radius:11px;padding:9px 14px;margin-bottom:6px">
      <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:23px;font-weight:900;color:#FEF3C7;white-space:nowrap">${litersText}</span>
      <span style="font-size:11.5px;font-weight:800;color:#FFFFFF;white-space:nowrap">${levelOk ? '✓ PEIL IN ORDE' : 'NET BOVEN MIN'}</span>
    </div>
    <div style="font-size:12.5px;font-weight:700;color:#E5E7EB">Stapsgewijs bijvullen volgens fabrieksspecificatie</div>`;
}

function buildEx5LoupeHtml(volts, isCharging) {
  const lcdBg = isCharging ? 'linear-gradient(135deg,#064E3B,#065F46)' : 'linear-gradient(135deg,#1F2937,#374151)';
  const lcdCol = isCharging ? '#6EE7B7' : '#FDE68A';
  const status = isCharging ? '✓ Dynamo laadt bij (norm: 13,8 – 14,5 V)' : 'Contact aan · motor nog uit';
  return `
    <div class="lp-head"><span>🔍 Detail-loep · Multimeter WP-MM 20</span><span class="lp-tag">DC 20V</span></div>
    <div style="display:flex;align-items:center;justify-content:space-between;background:${lcdBg};border:1.5px solid ${isCharging ? '#10B981' : 'rgba(255,255,255,0.2)'};border-radius:11px;padding:10px 16px;margin-bottom:7px">
      <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:32px;font-weight:900;color:${lcdCol};letter-spacing:0.03em">${volts}</span>
      <span style="font-size:12.5px;font-weight:800;color:#FFFFFF;opacity:0.9">${isCharging ? 'MOTOR DRAAIT' : 'RUST / CONTACT'}</span>
    </div>
    <div style="font-size:13px;font-weight:700;color:${isCharging ? '#6EE7B7' : '#D1D5DB'}">${status}</div>`;
}

function buildEx7LoupeHtml() {
  return `
    <div class="lp-head"><span>🔍 Detail-loep · OBD-II Scanner</span><span class="lp-tag">Live Foutcode</span></div>
    <div style="background:#FEFCE8;border:2px solid #FACC15;border-radius:11px;padding:10px 14px;color:#111827">
      <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:3px">
        <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:32px;font-weight:900;color:#DC2626;letter-spacing:0.02em">P0171</span>
        <span style="font-size:11.5px;font-weight:800;background:#FEE2E2;color:#B91C1C;padding:3px 8px;border-radius:999px">STATUS: ACTUEEL</span>
      </div>
      <div style="font-size:14.5px;font-weight:800;color:#1F2937">System too lean (bank 1)</div>
      <div style="font-size:12px;font-weight:600;color:#4B5563;margin-top:2px">Mengsel te arm · Motorstoringslampje (MIL)</div>
    </div>`;
}

// -------------------- Main Capture Sequence (10 Clips = 60.000s exact) --------------------

async function main() {
  const { baseUrl, outDir } = parseArgs(process.argv);
  fs.mkdirSync(outDir, { recursive: true });

  const heroHomeB64 = fs
    .readFileSync(path.join(REPO_ROOT, 'src/assets/hero-home.webp'))
    .toString('base64');

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
  });

  const manifest = { xfadeSec: 0.35, voCues: VO_CUES, clips: [] };

  try {
    // ------------------------------------------------------------------
    // CLIP 1: Kinetic Branded Opening (0:00.0 – 0:02.65 -> cut at 2.30s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStudioClip(browser, outDir, {
        name: 'clip01_intro',
        targetDuration: 2.65,
        globalStart: 0.0,
        globalEnd: 2.65,
        transition: 'fade',
        setup: async (page) => {
          await page.setContent(buildIntroCardHtml(heroHomeB64, VO_CUES[0].text), { waitUntil: 'load' });
          await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve())).catch(() => {});
          return null;
        },
        action: async (page, _frame, h) => {
          await h.playCaption(VO_CUES[0]);
          await page.waitForTimeout(2650);
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 2: Widescreen Studio — GTA-5 Hero -> Scroll ALL 7 Cards (hold #7!) -> Opdracht 1 Intro (full START visible!)
    // Global 0:02.30 – 0:13.85 -> dur 11.55s (cut at 13.50s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStudioClip(browser, outDir, {
        name: 'clip02_home_intro',
        targetDuration: 11.55,
        globalStart: 2.3,
        globalEnd: 13.85,
        transition: 'fade',
        setup: async (page) => {
          const html = buildWidescreenStudioHtml(`${baseUrl}/index.html`, {
            barTitle: 'MBO College Westpoort · Oefenwerkplaats Onderhoud',
            barPill: 'KD 23441 · B1-K1 Onderhoud',
            badge: '01 · OVERZICHT (1–7)',
            title: '7 echte werkplaatstaken',
            caption: VO_CUES[0].text,
            chapter: 0,
            chapStart: 0,
            chapEnd: 100,
          });
          const frame = await mountWrapper(page, baseUrl, 'home', html);
          await frame.waitForSelector('.wp-hero-home', { state: 'visible' });
          await frame.evaluate(() => window.scrollTo(0, 0));
          return frame;
        },
        action: async (page, frame, h) => {
          // 0.0 - 1.75s: Showcase GTA-5 Hero ("oefen / werk / plaats") continuing VO_CUES[0] seamlessly
          await h.playCaption(VO_CUES[0], 2300);
          await page.waitForTimeout(1750);

          // 1.75 - 7.11s: Show Card 1 ("eerste wielwissel"), then scroll & hold Card 7 ("tot het praktijkexamen")!
          await h.playCaption(VO_CUES[1]);
          await frame.evaluate(() => window.__vidSmoothScroll(420, 650));
          await page.waitForTimeout(450);
          await frame.evaluate(() => window.__vidSmoothScroll(1040, 1550));
          await h.spotlight(frame, 'button[data-open="6"]', { pad: 6, durationMs: 1550 });
          await page.waitForTimeout(1550);
          await frame.evaluate(() => window.__vidSmoothScroll(440, 580));
          await frame.evaluate(() => window.__vidSetCursor(340, 420, true));
          await h.glideClick(frame, 'button[data-open="0"]', { moveMs: 360, afterMs: 220 });

          // 7.11 - 11.55s: GTA-5 Mission Briefing (OPDRACHT 1) scrolled 96px so ▶ START sits 100% in frame!
          await frame.waitForSelector('#wp-intro-start', { state: 'visible' });
          await frame.evaluate(() => window.scrollTo(0, 96));
          await h.header('02 · PRAKTIJKCASE', 'Elke opdracht start met een case');
          await h.playCaption(VO_CUES[2]);
          await page.waitForTimeout(2450);
          await h.spotlight(frame, '#wp-intro-start', { pad: 8, durationMs: 950 });
          await h.glideClick(frame, '#wp-intro-start', { moveMs: 420, afterMs: 480 });
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 3: Split Studio — Ex1 Wielwissel: Hydraulic Jack + Axle Stand (0% clipping!)
    // Global 0:13.50 – 0:18.45 -> dur 4.95s (cut at 18.10s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStudioClip(browser, outDir, {
        name: 'clip03_ex1_lift',
        targetDuration: 4.95,
        globalStart: 13.5,
        globalEnd: 18.45,
        transition: 'smoothleft',
        setup: async (page) => {
          const html = buildSplitStudioHtml(`${baseUrl}/oefening-1-wielwissel.html`, {
            camClass: 'cam-lift',
            barTitle: 'Oefening 1 · Veilig een wiel wisselen',
            barPill: 'Taak 1 / 7 · Basis',
            badge: '03 · DIGITALE WERKPLAATS',
            titleHtml: 'Stapsgewijs zelf <span>uitvoeren</span>',
            desc: 'Studenten kiezen zelf hun gereedschap en voeren elke handeling in de veilige volgorde uit.',
            pills: [
              { id: 'p-jack', icon: '🔧', title: 'Auto veilig opkrikken', sub: 'Krik op het versterkte krikpunt oppompen', initial: 'active' },
              { id: 'p-stand', icon: '🛡️', title: 'Borgen met assteun', sub: 'Checklist vinkt elke voltooide stap direct af' },
            ],
            caption: VO_CUES[3].text,
            chapter: 1,
            chapStart: 0,
            chapEnd: 100,
          });
          const frame = await mountWrapper(page, baseUrl, 'ex1lift', html);
          await frame.waitForSelector('#wp-intro-start', { state: 'attached', timeout: 15000 });
          await domTriggerClick(frame, '#wp-intro-start');
          await page.waitForTimeout(160);
          await fastClick(frame, 'pbm-schoen');
          await fastClick(frame, 'pbm-handschoen');
          await fastClick(frame, 'pbm-bril');
          await fastClick(frame, 'pbm-klaar', 180);
          await fastClick(frame, 'interieur');
          await fastClick(frame, 'tool-blokken');
          await fastClick(frame, 'blok-RA');
          await fastClick(frame, 'tool-wielsleutel');
          await fastClick(frame, 'wiel');
          await fastClick(frame, 'tool-krik');
          await fastClick(frame, 'krik-punt', 180);
          await frame.evaluate(() => window.scrollTo(0, 0));
          await frame.evaluate(() => window.__vidSetCursor(520, 420, true));
          return frame;
        },
        action: async (page, frame, h) => {
          await h.playCaption(VO_CUES[3]);
          await page.waitForTimeout(240);
          await h.camFocus('low');
          await h.glideClick(frame, '[data-act="krik-pomp"]', { moveMs: 360, afterMs: 850, sfx: 'jack', useDomClick: false });
          await h.pill('p-jack', 'ok');
          await h.pill('p-stand', 'active');
          await h.glideClick(frame, '[data-act="tool-assteun"]', { moveMs: 360, afterMs: 220, useDomClick: false });
          await h.spotlight(frame, '[data-act="steunpunt"]', { pad: 12, durationMs: 1350 });
          await h.glideClick(frame, '[data-act="steunpunt"]', { moveMs: 360, afterMs: 220, sfx: 'success', useDomClick: false });
          await h.camFocus('');
          await h.camState('ok');
          await h.mood('ok');
          await h.pill('p-stand', 'ok');
          await page.waitForTimeout(980);
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 4: Split Studio — Ex1 Mistake -> Crimson Alert Glow + Micro-Recoil + Dual Spotlight -> Emerald Recovery
    // Global 0:18.10 – 0:24.65 -> dur 6.55s (cut at 24.30s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStudioClip(browser, outDir, {
        name: 'clip04_ex1_mistake',
        targetDuration: 6.55,
        globalStart: 18.1,
        globalEnd: 24.65,
        transition: 'fade',
        setup: async (page) => {
          const html = buildSplitStudioHtml(`${baseUrl}/oefening-1-wielwissel.html`, {
            camClass: 'cam-focus',
            barTitle: 'Oefening 1 · Kruislings aandraaien',
            barPill: 'Directe vakfeedback',
            badge: '04 · VEILIG FOUTEN MAKEN',
            titleHtml: 'Fouten maken mag — <span>leer direct waarom</span>',
            desc: 'Bij een onveilige handeling legt de app direct uit waarom en kleurt de voortgangsfase rood.',
            pills: [
              { id: 'p-err', icon: '⛔', title: 'Directe uitleg & rode fase', sub: 'Zichtbaar in feedbackbalk, checklist & foutenteller' },
              { id: 'p-fix', icon: '✅', title: 'Zelf direct herstellen', sub: 'Schuin tegenoverliggende bout kruislings aandraaien' },
            ],
            caption: VO_CUES[4].text,
            chapter: 2,
            chapStart: 0,
            chapEnd: 100,
          });
          const frame = await mountWrapper(page, baseUrl, 'ex1err', html);
          await frame.waitForSelector('#wp-intro-start', { state: 'attached', timeout: 15000 });
          await domTriggerClick(frame, '#wp-intro-start');
          await page.waitForTimeout(160);
          await fastClick(frame, 'pbm-schoen');
          await fastClick(frame, 'pbm-handschoen');
          await fastClick(frame, 'pbm-bril');
          await fastClick(frame, 'pbm-klaar', 160);
          await fastClick(frame, 'interieur');
          await fastClick(frame, 'tool-blokken');
          await fastClick(frame, 'blok-RA');
          await fastClick(frame, 'tool-wielsleutel');
          await fastClick(frame, 'wiel');
          await fastClick(frame, 'tool-krik');
          await fastClick(frame, 'krik-punt');
          await fastClick(frame, 'krik-pomp', 1050);
          await fastClick(frame, 'tool-assteun');
          await fastClick(frame, 'steunpunt', 220);
          await fastClick(frame, 'tool-wielsleutel');
          await fastClick(frame, 'wiel', 700);
          await fastClick(frame, 'tool-reservewiel');
          await fastClick(frame, 'wiel', 700);
          await fastClick(frame, 'tool-hand');
          await fastClick(frame, 'wiel', 1150);
          await fastClick(frame, 'tool-wielsleutel', 260);
          await frame.waitForSelector('[data-act="bout-0"]', { state: 'visible', timeout: 10000 });
          await frame.waitForFunction(() => document.querySelector('#wp-errors')?.textContent?.trim() === '0', null, { timeout: 5000 });
          await frame.evaluate(() => window.scrollTo(0, 0));
          await frame.evaluate(() => window.__vidSetCursor(440, 380, true));
          return frame;
        },
        action: async (page, frame, h) => {
          await h.playCaption(VO_CUES[4]);
          // 1. Top bolt -> OK
          await h.glideClick(frame, '[data-act="bout-0"]', { moveMs: 280, afterMs: 300, sfx: 'click', useDomClick: false });
          // 2. Intentional mistake: adjacent bolt -> RED feedback + RED checklist phase + crimson recoil & aura!
          await h.glideClick(frame, '[data-act="bout-1"]', { moveMs: 320, afterMs: 120, sfx: 'error', useDomClick: false });
          await h.camState('alert');
          await h.mood('alert');
          await h.pill('p-err', 'err');
          await h.spotlight(frame, '#wp-feedback', { pad: 5, durationMs: 2450, kind: 'err' });
          await h.spotlight(frame, '.chk.has-err', { pad: 5, durationMs: 2450, kind: 'err' });
          await page.waitForTimeout(2650);
          // 3. Recovery: diagonal bolt -> GREEN feedback + emerald Living Camera glow & aura!
          await h.clearSpotlights(frame);
          await h.glideClick(frame, '[data-act="bout-2"]', { moveMs: 360, afterMs: 140, sfx: 'success', useDomClick: false });
          await h.camState('ok');
          await h.mood('ok');
          await h.pill('p-fix', 'ok');
          await h.spotlight(frame, '#wp-feedback', { pad: 5, durationMs: 1400, kind: 'ok' });
          await page.waitForTimeout(1400);
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 5: Split Studio — Ex3 Band Repareren: 3x Repeated Animation + 2x Detail Loupe + Foley (0% clipping!)
    // Global 0:24.30 – 0:30.65 -> dur 6.35s (cut at 30.30s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStudioClip(browser, outDir, {
        name: 'clip05_ex3_tire',
        targetDuration: 6.35,
        globalStart: 24.3,
        globalEnd: 30.65,
        transition: 'smoothleft',
        setup: async (page) => {
          const html = buildSplitStudioHtml(`${baseUrl}/oefening-3-band-proppen.html`, {
            camClass: 'cam-drift-r',
            barTitle: 'Oefening 3 · Band repareren (noodprop & combi)',
            barPill: 'Taak 3 / 7 · 3× animatie',
            badge: '05 · TECHNISCHE ANIMATIE',
            titleHtml: '3× herhaald met <span>doorsnede</span>',
            desc: 'Elke reparatiehandeling wordt rustig drie keer herhaald, met vergrote doorsnede van het steekkanaal.',
            pills: [
              { id: 'p-anim', icon: '▶', title: 'Animatie 1 → 2 → 3 van 3', sub: 'Duidelijke voortgangsteller bij het loopvlak', initial: 'active' },
              { id: 'p-sec', icon: '🔍', title: 'Doorsnede steekkanaal', sub: 'Loopvlak, staalgordel, karkas en inner liner' },
            ],
            caption: VO_CUES[5].text,
            chapter: 3,
            chapStart: 0,
            chapEnd: 48,
          });
          const frame = await mountWrapper(page, baseUrl, 'ex3', html);
          await frame.waitForSelector('#wp-intro-start', { state: 'attached', timeout: 15000 });
          await domTriggerClick(frame, '#wp-intro-start');
          await page.waitForTimeout(160);
          await fastClick(frame, 'alarm', 60, true);
          await fastClick(frame, 'vest', 60, true);
          await fastClick(frame, 'deur-r', 60, true);
          await fastClick(frame, 'koffer', 60, true);
          await fastClick(frame, 'd-40', 200, true);
          await frame.waitForSelector('[data-act="t-zeep"]', { state: 'visible', timeout: 10000 });
          await page.waitForTimeout(150);
          await fastClick(frame, 'schroef', 200, true);
          await fastClick(frame, 'z-loopvlak', 200, true);
          await frame.waitForFunction(
            () => {
              const ch = document.querySelector('#p3-chan');
              const q = document.querySelector('#p3-q');
              return ch && ch.style.display !== 'none' && q && q.textContent.includes('zeepsop');
            },
            null,
            { timeout: 10000 }
          );
          await page.waitForTimeout(150);
          await fastClick(frame, 't-zeep', 300, true);
          await frame.waitForFunction(
            () => {
              const t = document.querySelector('#wp-fb-title');
              const b = document.querySelector('#p3-rep');
              return t && t.textContent.includes('Belletjes') && (!b || b.style.display === 'none');
            },
            null,
            { timeout: 25000 }
          );
          await page.waitForTimeout(250);
          await frame.evaluate(() => window.scrollTo(0, 0));
          await frame.evaluate(() => window.__vidSetCursor(540, 560, true));
          return frame;
        },
        action: async (page, frame, h) => {
          await h.playCaption(VO_CUES[5]);
          h.logEvent('air_hiss');
          await h.glideClick(frame, '[data-act="t-tang"]', { moveMs: 360, afterMs: 220, sfx: 'click' });
          await h.camFocus('sec');
          await h.spotlight(frame, '#p3-rep', { pad: 6, durationMs: 5200 });
          await h.spotlight(frame, '#p3-sec > rect', { pad: 6, durationMs: 5200 });
          await h.showLoupe(buildEx3LoupeHtml(1), { right: '452px', bottom: '252px', width: '382px' });
          await page.waitForTimeout(1650);
          await h.updateLoupe(buildEx3LoupeHtml(2), true);
          await h.pill('p-sec', 'active');
          await page.waitForTimeout(1750);
          await h.updateLoupe(buildEx3LoupeHtml(3), true);
          await page.waitForTimeout(1500);
          await h.mood('ok');
          await h.pill('p-anim', 'ok');
          await h.pill('p-sec', 'ok');
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 6: Live 3-Domain Deck (1-to-1 Audio-Locked!) — Ex2 (1,40 mm) -> Ex4 (5W-30) -> Ex5 (14,12 V) + 3 Loupes!
    // Global 0:30.30 – 0:37.15 -> dur 6.85s (cut at 36.80s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStudioClip(browser, outDir, {
        name: 'clip06_domains_trio',
        targetDuration: 6.85,
        globalStart: 30.3,
        globalEnd: 37.15,
        transition: 'smoothleft',
        setup: async (page) => {
          const html = buildSplitStudioHtml(
            [
              `${baseUrl}/oefening-2-bandencheck.html`,
              `${baseUrl}/oefening-4-vloeistoffen.html`,
              `${baseUrl}/oefening-5-laadsysteem.html`,
            ],
            {
              camClass: 'cam-trio',
              barTitle: 'Oefening 2 · Bandencheck: profieldiepte meten',
              barPill: 'Taak 2 / 7 · Beat 1 / 3',
              badge: '06 · BREEDTE VAN HET VAK',
              titleHtml: 'Banden, motor &amp; <span>elektra</span>',
              desc: 'Alle kerndomeinen van B1-K1 Onderhoud zitten als realistische meet- en praktijkopdracht in de app.',
              pills: [
                { id: 'p-d2', icon: '🛞', title: '2 · Bandencheck (1,40 mm)', sub: 'Digitale profieldieptemeter & slijtagepatroon', initial: 'active' },
                { id: 'p-d4', icon: '🛢️', title: '4 · Vloeistoffencheck (5W-30)', sub: 'Peilstokprocedure & bijvullen onder de motorkap' },
                { id: 'p-d5', icon: '⚡', title: '5 · Laadsysteem (14,12 V)', sub: 'Rust- en laadspanning meten bij draaiende motor' },
              ],
              caption: VO_CUES[6].text,
              chapter: 3,
              chapStart: 48,
              chapEnd: 100,
            }
          );
          await mountWrapper(page, baseUrl, 'trio', html);
          const f2 = page.frames().find((f) => f.name() === 'app-frame-0');
          const f4 = page.frames().find((f) => f.name() === 'app-frame-1');
          const f5 = page.frames().find((f) => f.name() === 'app-frame-2');

          await f2.waitForSelector('#wp-intro-start', { state: 'attached', timeout: 15000 });
          await domTriggerClick(f2, '#wp-intro-start');
          await page.waitForTimeout(150);
          await fastClick(f2, 'meter', 80, true);
          await fastClick(f2, 'w-LV', 220, true);
          await fastClick(f2, 'groove-1', 120, true);
          await f2.evaluate(() => window.__vidSetCursor(220, 380, true));

          await f4.waitForSelector('#wp-intro-start', { state: 'attached', timeout: 15000 });
          await domTriggerClick(f4, '#wp-intro-start');
          await page.waitForTimeout(150);
          await fastClick(f4, 'level', 60, true);
          await fastClick(f4, 'key', 60, true);
          await fastClick(f4, 'wait', 1100, true);
          await fastClick(f4, 'dipstick', 680, true);
          await fastClick(f4, 'cloth', 920, true);
          await fastClick(f4, 'dipstick', 620, true);
          await fastClick(f4, 'dipstick', 680, true);
          await fastClick(f4, 'read', 160, true);
          await fastClick(f4, 'dip-justmin', 650, true);
          await fastClick(f4, 'oilcap', 550, true);
          await fastClick(f4, 'cond-water', 220, true);
          await fastClick(f4, 'cooltank', 150, true);
          await fastClick(f4, 'cool-ok', 150, true);
          await fastClick(f4, 'brake', 150, true);
          await fastClick(f4, 'brake-min', 150, true);
          await fastClick(f4, 'washer', 150, true);
          await fastClick(f4, 'wash-winter', 220, true);
          await fastClick(f4, 'b-brake', 80, true);
          await fastClick(f4, 'brake', 850, true);
          await fastClick(f4, 'b-oil', 80, true);
          await fastClick(f4, 'oilcap', 450, true);
          await fastClick(f4, 'pour', 300, true);
          await f4.evaluate(() => window.scrollTo(0, 0));
          await f4.evaluate(() => window.__vidSetCursor(380, 620, true));

          await f5.waitForSelector('#wp-intro-start', { state: 'attached', timeout: 15000 });
          await domTriggerClick(f5, '#wp-intro-start');
          await page.waitForTimeout(150);
          await fastClick(f5, 'pbm-ok1', 60, true);
          await fastClick(f5, 'pbm-ok2', 60, true);
          await fastClick(f5, 'pbm-ok3', 80, true);
          await fastClick(f5, 'pos', 60, true);
          await fastClick(f5, 'beugel', 60, true);
          await fastClick(f5, 'riem', 60, true);
          await fastClick(f5, 'inspDone', 120, true);
          await fastClick(f5, 'k-v20', 150, true);
          await fastClick(f5, 's-v', 80, true);
          await fastClick(f5, 's-com', 80, true);
          await fastClick(f5, 'pos', 80, true);
          await fastClick(f5, 'neg', 200, true);
          await fastClick(f5, 'r-ok', 160, true);
          await f5.evaluate(() => window.scrollTo(0, 0));
          await f5.evaluate(() => window.__vidSetCursor(460, 290, true));

          return { f2, f4, f5 };
        },
        action: async (page, frames, h) => {
          const { f2, f4, f5 } = frames;
          await h.playCaption(VO_CUES[6]);
          // Beat 1 ("Bandenprofiel meten↗,"): Ex2 Bandencheck 1,40 mm + Detail-Loep (holds until 1564 ms valley!)
          await h.showLoupe(buildEx2LoupeHtml(), { right: '452px', bottom: '16px', width: '412px' });
          await h.glideClick(f2, '[data-act="groove-2"]', { moveMs: 210, afterMs: 1120, sfx: 'success' });
          await h.pill('p-d2', 'ok');

          // Beat 2 ("olie bijvullen↗,"): Ex4 Vloeistoffencheck +0,25 L -> +0,50 L 5W-30 + Detail-Loep (holds until 2833 ms valley!)
          await h.switchDeck(1);
          await h.camPulse();
          h.logEvent('whoosh');
          await h.header(undefined, undefined, undefined, 'Oefening 4 · Vloeistoffencheck onder de motorkap', 'Taak 4 / 7 · Beat 2 / 3');
          await h.pill('p-d4', 'active');
          await h.showLoupe(buildEx4LoupeHtml('Bijgevuld: +0,25 L', false), { right: '452px', bottom: '16px', width: '412px' });
          await page.waitForTimeout(80);
          await h.glideClick(f4, '[data-act="pour"]', { moveMs: 210, afterMs: 120, sfx: 'success' });
          await h.updateLoupe(buildEx4LoupeHtml('Bijgevuld: +0,50 L', true));
          await h.pill('p-d4', 'ok');
          await page.waitForTimeout(640);

          // Beat 3 ("of doormeten met de multimeter↗ — het zit er allemaal in.↘"): Ex5 14,12 V!
          await h.switchDeck(2);
          await h.camPulse();
          h.logEvent('whoosh');
          await h.header(undefined, undefined, undefined, 'Oefening 5 · Laadsysteem meten met de multimeter', 'Taak 5 / 7 · Beat 3 / 3');
          await h.pill('p-d5', 'active');
          await h.showLoupe(buildEx5LoupeHtml('12,21 V', false), { left: '24px', bottom: '12px', width: '372px' });
          await page.waitForTimeout(100);
          await h.glideClick(f5, '[data-act="key"]', { moveMs: 210, afterMs: 180, preferHit: true, sfx: 'click' });
          await h.updateLoupe(buildEx5LoupeHtml('12,05 V', false));
          await h.glideClick(f5, '[data-act="key"]', { moveMs: 140, afterMs: 140, preferHit: true, sfx: 'engine' });
          await h.updateLoupe(buildEx5LoupeHtml('14,12 V', true));
          await h.mood('ok');
          await h.glideClick(f5, '[data-act="l-ok"]', { moveMs: 260, afterMs: 1380, preferHit: true, sfx: 'success' });
          await h.pill('p-d5', 'ok');
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 7: Split Studio — Ex7 Praktijkexamen: OBD-II Scanner (P0171) + 2x OBD Loupe + Beep (0% clipping!)
    // Global 0:36.80 – 0:42.85 -> dur 6.05s (cut at 42.50s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStudioClip(browser, outDir, {
        name: 'clip07_ex7_obd',
        targetDuration: 6.05,
        globalStart: 36.8,
        globalEnd: 42.85,
        transition: 'smoothup',
        setup: async (page) => {
          const html = buildSplitStudioHtml(`${baseUrl}/oefening-7-praktijkexamen.html`, {
            camClass: 'cam-push-in',
            barTitle: 'Oefening 7 · Praktijkexamen inspectieronde + OBD',
            barPill: 'Taak 7 / 7 · Examen',
            badge: '07 · PRAKTIJKEXAMEN',
            titleHtml: 'Inspectieronde &amp; <span>OBD-diagnose</span>',
            desc: 'Studenten lopen de hele auto na op verborgen gebreken, lezen de OBD-foutcode uit en stellen de werkorder op.',
            pills: [
              { id: 'p-obd', icon: '📟', title: 'OBD-II foutcode uitlezen', sub: 'P0171 — System too lean (bank 1)', initial: 'active' },
              { id: 'p-wo', icon: '📋', title: 'Diagnose & werkorder', sub: 'Foutcode koppelen aan oorzaak onder de motorkap' },
            ],
            caption: VO_CUES[7].text,
            chapter: 4,
            chapStart: 0,
            chapEnd: 45,
          });
          const frame = await mountWrapper(page, baseUrl, 'ex7obd', html);
          await frame.waitForSelector('#wp-intro-start', { state: 'attached', timeout: 15000 });
          await domTriggerClick(frame, '#wp-intro-start');
          await page.waitForTimeout(160);
          await fastClick(frame, 'start', 90);
          await fastClick(frame, 'lights', 70);
          await fastClick(frame, 'p-hlL', 70);
          await fastClick(frame, 'p-wipL', 70);
          await fastClick(frame, 'p-star', 70);
          await fastClick(frame, 'tab-rear', 70);
          await fastClick(frame, 'lights', 70);
          await fastClick(frame, 'lights', 70);
          await fastClick(frame, 'brake', 70);
          await fastClick(frame, 'p-tlR', 70);
          await fastClick(frame, 'tab-int', 90);
          await fastClick(frame, 'p-belt', 70);
          await fastClick(frame, 'p-obd', 70);
          await fastClick(frame, 'ign-off', 70);
          await fastClick(frame, 'obd-connect', 70);
          await fastClick(frame, 'ign-on', 180);
          await frame.evaluate(() => window.scrollTo(0, 0));
          await frame.evaluate(() => window.__vidSetCursor(640, 480, true));
          return frame;
        },
        action: async (page, frame, h) => {
          await h.playCaption(VO_CUES[7]);
          await page.waitForTimeout(260);
          await h.glideClick(frame, '[data-act="obd-read"]', { moveMs: 340, afterMs: 180, sfx: 'obd_beep', useDomClick: false });
          await h.camFocus('obd');
          await h.showLoupe(buildEx7LoupeHtml(), { left: '28px', top: '574px', width: '402px' });
          await h.pill('p-obd', 'ok');
          await h.pill('p-wo', 'active');
          await page.waitForTimeout(1550);
          await h.glideClick(frame, '[data-act="obd-q0-0"]', { moveMs: 360, afterMs: 1850, sfx: 'success', useDomClick: false });
          await h.mood('ok');
          await h.pill('p-wo', 'ok');
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 8: Split Studio — Ex7 UNCLIPPED Geslaagd 94% Modal -> Hero Podium & Shimmering PDF Certificate!
    // Global 0:42.50 – 0:49.85 -> dur 7.35s (cut at 49.50s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStudioClip(browser, outDir, {
        name: 'clip08_ex7_cert',
        targetDuration: 7.35,
        globalStart: 42.5,
        globalEnd: 49.85,
        transition: 'fade',
        setup: async (page) => {
          const html = buildSplitStudioHtml(`${baseUrl}/oefening-7-praktijkexamen.html`, {
            camClass: 'cam-climax',
            barTitle: 'Oefening 7 · Resultaat & Officieel PDF-Certificaat',
            barPill: 'Bewijslast Canvas',
            badge: '08 · RESULTAAT & CERTIFICAAT',
            titleHtml: 'Direct inzicht &amp; <span>PDF-certificaat</span>',
            desc: 'Elke voortgangsfase met een fout kleurt rood. Vanaf 80% volgt direct een officieel certificaat met verificatiecode.',
            pills: [
              { id: 'p-res', icon: '📊', title: 'Score per voortgangsfase', sub: 'Direct zien wat goed ging en waar fouten zaten', initial: 'active' },
              { id: 'p-cert', icon: '🎓', title: 'Officieel PDF-certificaat', sub: 'Naam invullen en opslaan als PDF voor Canvas' },
            ],
            caption: VO_CUES[8].text,
            chapter: 4,
            chapStart: 45,
            chapEnd: 100,
          });
          const frame = await mountWrapper(page, baseUrl, 'ex7cert', html);
          await frame.waitForSelector('#wp-intro-start', { state: 'attached', timeout: 15000 });
          await domTriggerClick(frame, '#wp-intro-start');
          await page.waitForTimeout(140);
          await fastClick(frame, 'start', 80);
          await fastClick(frame, 'p-hlR', 80);
          await fastClick(frame, 'lights', 80);
          await fastClick(frame, 'spray', 950);
          await fastClick(frame, 'p-hlL', 80);
          await fastClick(frame, 'p-wipL', 80);
          await fastClick(frame, 'p-star', 80);
          await fastClick(frame, 'tab-rear', 80);
          await fastClick(frame, 'lights', 80);
          await fastClick(frame, 'lights', 80);
          await fastClick(frame, 'brake', 80);
          await fastClick(frame, 'p-tlR', 80);
          await fastClick(frame, 'tab-int', 80);
          await fastClick(frame, 'p-belt', 80);
          await fastClick(frame, 'p-obd', 80);
          await fastClick(frame, 'obd-connect', 80);
          await fastClick(frame, 'ign-off', 80);
          await fastClick(frame, 'obd-connect', 80);
          await fastClick(frame, 'ign-on', 80);
          await fastClick(frame, 'obd-read', 80);
          for (let q = 0; q < 4; q++) await fastClick(frame, `obd-q${q}-0`, 80);
          await fastClick(frame, 'tab-eng', 80);
          await fastClick(frame, 'p-plug3', 80);
          await fastClick(frame, 'p-hose', 80);
          await fastClick(frame, 'sub-under', 80);
          await fastClick(frame, 'p-tie', 80);
          await fastClick(frame, 'tyre-LV', 80);
          await fastClick(frame, 'judge-ok', 80);
          await fastClick(frame, 'tyre-RV', 80);
          await fastClick(frame, 'judge-bad', 80);
          await fastClick(frame, 'finish-insp', 260);
          for (let r = 0; r < 9; r++) {
            await fastClick(frame, 'wo-loc-0', 80);
            await fastClick(frame, 'wo-find-0', 80);
            await fastClick(frame, 'wo-adv-0', 800);
          }
          await fastClick(frame, 'wo-submit', 550);
          await frame.waitForSelector('#wp-res-cert', { state: 'visible' });
          await frame.evaluate(() => window.__vidSetCursor(720, 540, true));
          return frame;
        },
        action: async (page, frame, h) => {
          await h.playCaption(VO_CUES[8]);
          h.logEvent('fanfare');
          await page.waitForTimeout(1350);
          await h.spotlight(frame, '#wp-res-cert', { pad: 7, durationMs: 900 });
          await page.waitForTimeout(450);
          await h.pill('p-res', 'ok');
          await h.glideClick(frame, '#wp-res-cert', { moveMs: 380, afterMs: 260, sfx: 'fanfare', useDomClick: false });

          await frame.waitForSelector('#wp-cert-name-in', { state: 'visible' });
          await h.camState('hero');
          await h.mood('hero');
          await h.pill('p-cert', 'active');
          await h.glideClick(frame, '#wp-cert-name-in', { moveMs: 280, afterMs: 80, sfx: 'click', useDomClick: false });
          await frame.fill('#wp-cert-name-in', '');
          const studentName = 'Samira de Vries';
          for (let i = 0; i < studentName.length; i++) {
            await frame.type('#wp-cert-name-in', studentName[i], { delay: 0 });
            if (i % 2 === 0 && studentName[i] !== ' ') h.logEvent('type');
            await page.waitForTimeout(46);
          }
          await h.pill('p-cert', 'ok');
          h.logEvent('shimmer');
          await h.certShimmer(frame);
          await h.spotlight(frame, '#wp-cert-print-btn', { pad: 7, durationMs: 1700, kind: 'ok' });
          await h.glideHover(frame, '#wp-cert-print-btn', 360);
          await page.waitForTimeout(1850);
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 9: Side-by-Side ZERO-OVERLAP Live Canvas ELO (Ex6 Vernier Caliper 21,4 mm -> Afkeuren) + Live Smartphone!
    // Global 0:49.50 – 0:56.35 -> dur 6.85s (cut at 56.00s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStudioClip(browser, outDir, {
        name: 'clip09_canvas_mobile',
        targetDuration: 6.85,
        globalStart: 49.5,
        globalEnd: 56.35,
        transition: 'smoothleft',
        setup: async (page) => {
          const showcaseUrl = `${baseUrl}/__studio_canvas_mobile.html`;
          const embedUrl = `${baseUrl}/oefening-6-remmen.html?embed=true`;
          const mobileUrl = `${baseUrl}/oefening-4-vloeistoffen.html`;
          await page.route(showcaseUrl, (route) => {
            route.fulfill({
              status: 200,
              contentType: 'text/html; charset=utf-8',
              body: buildSideBySideMultiDeviceHtml(embedUrl, mobileUrl, VO_CUES[9].text),
            });
          });
          await page.goto(showcaseUrl, { waitUntil: 'load', timeout: 45000 });
          const embedFrame = page.frames().find((f) => f.name() === 'embed-frame');
          const mobileFrame = page.frames().find((f) => f.name() === 'mobile-frame');
          await embedFrame.waitForLoadState('load', { timeout: 30000 });
          await mobileFrame.waitForLoadState('load', { timeout: 30000 });
          await embedFrame.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve())).catch(() => {});
          await mobileFrame.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve())).catch(() => {});
          await page.waitForTimeout(160);

          // Stage Ex6 in Canvas ELO at 21,6 mm (2 clicks away from 21,4 mm!) so viewer watches the vernier caliper close live!
          await embedFrame.waitForSelector('#wp-intro-start', { state: 'attached', timeout: 15000 });
          await domTriggerClick(embedFrame, '#wp-intro-start');
          await page.waitForTimeout(160);
          await fastClick(embedFrame, 'p-stofhoes', 90, true);
          await fastClick(embedFrame, 'p-slang', 780, true);
          await fastClick(embedFrame, 'm-vlak', 100, true);
          for (let i = 0; i < 8; i++) await fastClick(embedFrame, 'c-m1', 25, true);
          for (let i = 0; i < 4; i++) await fastClick(embedFrame, 'c-m01', 25, true);
          await embedFrame.evaluate(() => window.__vidSetCursor(260, 820, true));

          return { embedFrame, mobileFrame };
        },
        action: async (page, frames, h) => {
          const { embedFrame, mobileFrame } = frames;
          await h.playCaption(VO_CUES[9]);
          await h.deviceFocus('canvas');
          await page.evaluate(() => document.getElementById('vc1').classList.add('show'));

          // Live on Canvas ELO: close caliper last 0,2 mm -> 21,4 mm (MIN TH 22 mm) & click "Afkeuren: beide schijven..."!
          await h.glideClick(embedFrame, '[data-act="c-m01"]', { moveMs: 240, afterMs: 140, sfx: 'click' });
          await h.glideClick(embedFrame, '[data-act="c-m01"]', { moveMs: 120, afterMs: 260, sfx: 'click' });
          await page.evaluate(() => document.getElementById('vc2').classList.add('show'));

          // Simultaneously on Smartphone: smooth touch-scroll down mobile intro card & tap ▶ START!
          await mobileFrame.evaluate(() => window.__vidSmoothScroll(260, 800));
          await h.glideClick(embedFrame, '[data-act="j-beide"]', { moveMs: 360, afterMs: 180, sfx: 'success' });
          await h.spotlight(embedFrame, '#wp-feedback', { pad: 5, durationMs: 2600, kind: 'ok' });
          await page.evaluate(() => document.getElementById('vc3').classList.add('show'));

          // Smoothly transfer active spotlight glow to the Live Smartphone!
          await h.deviceFocus('phone');
          await mobileFrame.evaluate(() => window.__vidSetCursor(195, 680, true));
          await h.glideClick(mobileFrame, '#wp-intro-start', { moveMs: 300, afterMs: 280, sfx: 'click' });
          await mobileFrame.waitForSelector('[data-act="level"]', { state: 'attached', timeout: 10000 });
          await mobileFrame.evaluate(() => window.scrollTo(0, 0));
          await h.glideClick(mobileFrame, '[data-act="level"]', { moveMs: 280, afterMs: 420, preferHit: true, sfx: 'click' });
          await h.glideClick(mobileFrame, '[data-act="key"]', { moveMs: 260, afterMs: 1350, preferHit: true, sfx: 'success' });
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 10: Branded Studio Outro (0:56.00 – 1:00.00 -> dur 4.00s, ZERO GitHub link!)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStudioClip(browser, outDir, {
        name: 'clip10_outro',
        targetDuration: 4.0,
        globalStart: 56.0,
        globalEnd: 60.0,
        transition: 'fade',
        setup: async (page) => {
          await page.setContent(buildOutroCardHtml(heroHomeB64, VO_CUES[10].text), { waitUntil: 'load' });
          await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve())).catch(() => {});
          return null;
        },
        action: async (page, _frame, h) => {
          await h.playCaption(VO_CUES[10]);
          await page.evaluate(() => window.__studioRunOutroCounters && window.__studioRunOutroCounters());
          await page.waitForTimeout(4000);
        },
      })
    );
  } finally {
    await browser.close();
  }

  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`[capture] Manifest written to ${manifestPath} (${manifest.clips.length} clips)`);
}

main().catch((err) => {
  console.error('[capture] FATAL:', err);
  process.exit(1);
});
