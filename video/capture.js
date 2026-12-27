#!/usr/bin/env node
'use strict';

/**
 * BTVMW Oefenwerkplaats — Live Web-App Stage Capture Pipeline (v8.0 — Unified Series Edition)
 *
 * Captures the 8 live interactive web-app stage scenes (Scenes 2..9) at native 1824x810
 * (#main-stage dimensions of the unified 4-band Westpoort YouTube-Explainer Cinema Shell):
 *   - Scene 2 (4.00s..13.65s): Widescreen Homepage (GTA-5 Hero -> All 7 Cards -> Opdracht 1 Case & START)
 *   - Scene 3 (13.65s..18.30s): Ex1 Wielwissel — Hydraulic Jack + Axle Stand + Visual Telemetry Dock
 *   - Scene 4 (18.30s..24.50s): Ex1 Foutfeedback — Bolt Mistake (Crimson Recoil & Red Phase) -> Diagonal Recovery
 *   - Scene 5 (24.50s..30.35s): Ex3 Band Proppen — 3x Repeated Cross-Section Animation + 2x Detail-Loep Dock
 *   - Scene 6 (30.35s..36.95s): 3-Domain Trio with Horizontal Whip-Pans (Ex2 1,40 mm -> Ex4 +0,50 L -> Ex5 14,12 V)
 *   - Scene 7 (36.95s..42.65s): Ex7 Praktijkexamen — OBD-II Scanner P0171 + 2x OBD Detail-Loep Dock
 *   - Scene 8 (42.65s..49.65s): Ex7 Resultaat 94% -> Shimmering PDF Certificate ("Samira de Vries")
 *   - Scene 9 (49.65s..55.80s): Multi-Device Zero-Overlap Live Canvas ELO (?embed=true) + Live Smartphone
 *
 * Scene 1 (Sculta 3D Cold-Open Intro) and Scene 10 (Sculta 3D + KPIs + CTA Outro), along with the
 * 4-Band Cinema Shell and 14-deg Diagonal Speed-Slash Stingers, are rendered at deterministic 60fps
 * by `video/render_master.js`.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('/tmp/pw/node_modules/playwright');

function parseArgs(argv) {
  const args = { baseUrl: 'http://127.0.0.1:8765', outDir: '' };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--base-url' && argv[i + 1]) args.baseUrl = argv[++i];
    else if (argv[i] === '--out-dir' && argv[i + 1]) args.outDir = argv[++i];
  }
  if (!args.outDir) throw new Error('Missing required --out-dir argument');
  return args;
}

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
      #wp-overlay {
        padding: 0.5rem !important; align-items: center !important;
        background: rgba(18, 17, 16, 0.95) !important;
        backdrop-filter: blur(10px) !important;
        -webkit-backdrop-filter: blur(10px) !important;
      }
      #wp-overlay p.no-print {
        background: rgba(15, 14, 14, 0.96) !important;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
        border-radius: 0.65rem !important;
        padding: 0.42rem 0.9rem !important;
        color: #F8FAFC !important;
        font-weight: 600 !important;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45) !important;
      }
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

    // Prevent feedback() mobile auto-scroll (src/core.js:265) from scrolling desktop/Canvas single-exercise
    // iframes down by ~45px and slicing <header class="wp-header"> horizontally at y = 0!
    const isDesktopSingleExercise = () =>
      document.body &&
      document.body.getAttribute('data-single') != null &&
      document.body.getAttribute('data-single') !== '' &&
      window.innerWidth >= 1024;

    const origScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function () {
      if (isDesktopSingleExercise()) {
        window.scrollTo(0, 0);
        return;
      }
      return origScrollIntoView.apply(this, arguments);
    };
    window.addEventListener(
      'scroll',
      () => {
        if (isDesktopSingleExercise() && window.scrollY !== 0 && !document.getElementById('wp-intro-start')) {
          window.scrollTo(0, 0);
        }
      },
      { passive: true }
    );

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

const STAGE_BG_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1824px; height: 810px; overflow: hidden;
    background: radial-gradient(circle at 72% 38%, #221D1A 0%, #141312 60%, #0E0D0D 100%);
    font-family: 'Inter', 'Segoe UI', Arial, sans-serif; color: #F8FAFC;
    -webkit-font-smoothing: antialiased;
  }
  .stage-grid {
    position: fixed; inset: 0; pointer-events: none; z-index: 0; opacity: 0.78;
    background-image:
      linear-gradient(rgba(255,255,255,0.032) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.032) 1px, transparent 1px);
    background-size: 48px 48px;
  }
  .studio-aura {
    position: fixed; inset: -90px; pointer-events: none; z-index: 0;
    background: radial-gradient(ellipse at 78% 28%, rgba(237,124,26,0.16) 0%, rgba(20,19,18,0) 58%);
    transition: background 480ms ease;
  }
  body[data-mood="alert"] .studio-aura {
    background: radial-gradient(ellipse at 64% 34%, rgba(237,26,59,0.28) 0%, rgba(20,19,18,0) 62%);
  }
  body[data-mood="ok"] .studio-aura {
    background: radial-gradient(ellipse at 72% 32%, rgba(16,185,129,0.24) 0%, rgba(20,19,18,0) 62%);
  }
  body[data-mood="hero"] .studio-aura {
    background: radial-gradient(ellipse at 66% 38%, rgba(245,158,11,0.28) 0%, rgba(237,124,26,0.12) 44%, rgba(20,19,18,0) 68%);
  }
  #hb { position: fixed; right: 0; bottom: 0; width: 2px; height: 2px; opacity: 0.01; z-index: 99; }
`;

const COMMON_STAGE_JS = `
  const _hb = document.getElementById('hb');
  const _ctx = _hb && _hb.getContext('2d');
  let _t = 0;
  (function loop(){
    _t = (_t + 1) & 255;
    if (_ctx) { _ctx.fillStyle = 'rgb('+_t+',128,128)'; _ctx.fillRect(0,0,2,2); }
    requestAnimationFrame(loop);
  })();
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
  window.__studioHeader = (badge, titleHtml, barTitle, barPill) => {
    const b = document.getElementById('st-badge');
    const h = document.getElementById('st-title');
    const bt = document.getElementById('st-bar-title');
    const bp = document.getElementById('st-bar-pill');
    if (b && badge !== undefined) b.textContent = badge;
    if (h && titleHtml !== undefined) h.innerHTML = titleHtml;
    if (bt && barTitle !== undefined) bt.textContent = barTitle;
    if (bp && barPill !== undefined) bp.textContent = barPill;
  };
  window.__studioPill = (id, state) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('is-active', 'is-err', 'is-ok');
    if (state) el.classList.add('is-' + state);
  };
  window.__studioUpdateLoupe = (html, pulse = true) => {
    const el = document.getElementById('dock-loupe');
    if (!el) return;
    el.innerHTML = html;
    if (pulse) {
      el.classList.remove('is-beat');
      void el.offsetWidth;
      el.classList.add('is-beat');
    }
  };
  window.__studioUpdateTip = (html, isEmerald = false, pulse = true) => {
    const el = document.getElementById('dock-tip');
    if (!el) return;
    el.innerHTML = html;
    el.classList.toggle('is-emerald', !!isEmerald);
    if (pulse) {
      el.classList.remove('is-pop');
      void el.offsetWidth;
      el.classList.add('is-pop');
    }
  };
`;

function buildTipCardInnerHtml(tip) {
  if (!tip) return '';
  const pill = tip.pill || '💡 VAKTRUC';
  const ref = tip.ref || 'KD 23441 · B1-K1';
  return `
    <div class="wp-tip-top">
      <span class="wp-tip-pill">${pill}</span>
      <span class="wp-tip-ref">${ref}</span>
    </div>
    <div class="wp-tip-title">${tip.title}</div>
    <div class="wp-tip-body">${tip.body}</div>`;
}

// Scene 2: Widescreen Homepage Browser inside 1824x810 #main-stage
function buildWidescreenStageHtml(iframeUrl, opts) {
  return `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600;700;800;900&display=swap"/>
<style>
  ${STAGE_BG_CSS}
  .browser {
    position: absolute; top: 16px; left: 24px; width: 1776px; height: 778px; z-index: 3;
    background: #F4F5F7; border-radius: 18px; overflow: hidden;
    box-shadow: 0 24px 64px rgba(0,0,0,0.65), 0 0 0 1.5px rgba(255,255,255,0.15);
    display: flex; flex-direction: column;
  }
  .bar {
    height: 36px; background: #1E1C1B; padding: 0 18px;
    display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
    border-bottom: 1px solid rgba(255,255,255,0.10);
  }
  .bar-l { display: flex; align-items: center; gap: 12px; }
  .dots { display: flex; gap: 7px; }
  .dot { width: 10px; height: 10px; border-radius: 50%; }
  .bar-title { font-size: 13.5px; font-weight: 700; color: #E5E7EB; }
  .bar-pill {
    font-size: 11.5px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase;
    color: #FDBA74; background: rgba(237,124,26,0.18); border: 1px solid rgba(237,124,26,0.52);
    padding: 3px 11px; border-radius: 999px;
  }
  .viewport { position: relative; flex: 1; width: 1776px; height: 742px; overflow: hidden; background: #F4F5F7; }
  #app-frame {
    width: 1580px; height: 660px; border: 0;
    transform: scale(1.1241); transform-origin: top left; display: block;
  }
</style></head><body>
  <div class="stage-grid"></div><div class="studio-aura"></div>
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
  <canvas id="hb" width="2" height="2"></canvas>
  <script>${COMMON_STAGE_JS}</script>
</body></html>`;
}

// Scenes 3..8: Live Browser (1136x778) + Right Visual Telemetry, 2x Detail-Loep & Unified VAKTRUC Dock (616x778) inside 1824x810
function buildInteractiveStageHtml(iframeUrls, opts) {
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

  return `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600;700;800;900&display=swap"/>
<style>
  ${STAGE_BG_CSS}
  .stage-cam {
    position: absolute; top: 16px; left: 24px; width: 1136px; height: 778px; z-index: 3;
    will-change: transform;
    transition: transform 620ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .browser {
    width: 1136px; height: 778px;
    background: #F4F5F7; border-radius: 18px; overflow: hidden;
    box-shadow: 0 24px 64px rgba(0,0,0,0.64), 0 0 0 1.5px rgba(255,255,255,0.15);
    display: flex; flex-direction: column;
    transition: box-shadow 440ms ease;
  }
  .bar {
    height: 36px; background: #1E1C1B; padding: 0 18px;
    display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
    border-bottom: 1px solid rgba(255,255,255,0.10);
  }
  .bar-l { display: flex; align-items: center; gap: 12px; }
  .dots { display: flex; gap: 7px; }
  .dot { width: 10px; height: 10px; border-radius: 50%; }
  .bar-title { font-size: 13.5px; font-weight: 700; color: #E5E7EB; }
  .bar-pill {
    font-size: 11px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase;
    color: #FDBA74; background: rgba(237,124,26,0.18); border: 1px solid rgba(237,124,26,0.52);
    padding: 3px 10px; border-radius: 999px;
  }
  .viewport { position: relative; width: 1136px; height: 742px; overflow: hidden; background: #F4F5F7; }
  .deck-pane {
    position: absolute; inset: 0; width: 1136px; height: 742px;
    opacity: 0; transform: translateX(380px) scale(0.985); pointer-events: none;
    transition: opacity 260ms ease, transform 300ms cubic-bezier(0.18, 0.92, 0.32, 1);
  }
  .deck-pane.is-on { opacity: 1; transform: translateX(0) scale(1); pointer-events: auto; z-index: 2; }
  .deck-pane.is-prev { opacity: 0; transform: translateX(-380px) scale(0.985); z-index: 1; }
  #whip-flash {
    position: absolute; top: 0; left: -180px; width: 130px; height: 100%; z-index: 25;
    pointer-events: none; opacity: 0; transform: skewX(-14deg);
    background: linear-gradient(90deg, #ED7C1A 0%, #FFFFFF 55%, #10B981 100%);
    box-shadow: 0 0 36px rgba(237,124,26,0.75);
  }
  #whip-flash.is-go {
    animation: whipSweep 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  @keyframes whipSweep {
    0% { left: -160px; opacity: 0.95; }
    100% { left: 1240px; opacity: 0; }
  }
  /* Virtual 1546x1010 -> uniform scale 0.7348 = 1136x742 (100% unclipped for all 7 exercises + modals + certificate!) */
  .app-frame {
    width: 1546px; height: 1010px; border: 0;
    transform: scale(0.7348); transform-origin: top left; display: block;
  }
  .stage-cam.focus-low { transform: translate3d(4px, -2px, 0) scale(1.006) !important; }
  .stage-cam.focus-sec { transform: translate3d(4px, -2px, 0) scale(1.006) !important; }
  .stage-cam.focus-obd { transform: translate3d(5px, -2px, 0) scale(1.007) !important; }
  .stage-cam.is-pulse { animation: camTrioPop 340ms cubic-bezier(0.22, 1, 0.36, 1); }
  @keyframes camTrioPop {
    0% { transform: translate3d(10px, 0, 0) scale(0.988); }
    60% { transform: translate3d(-2px, -1px, 0) scale(1.004); }
    100% { transform: translate3d(0, 0, 0) scale(1); }
  }
  .stage-cam.state-alert {
    animation: camAlertJolt 260ms cubic-bezier(0.36, 0.07, 0.19, 0.97) forwards !important;
  }
  @keyframes camAlertJolt {
    0% { transform: translate3d(0, 0, 0); }
    30% { transform: translate3d(-6px, -1px, 0); }
    60% { transform: translate3d(5px, -1px, 0); }
    100% { transform: translate3d(0, 0, 0); }
  }
  .stage-cam.state-alert > .browser {
    box-shadow: 0 26px 70px rgba(237,26,59,0.38), 0 0 0 2.5px rgba(237,26,59,0.80) !important;
  }
  .stage-cam.state-ok > .browser {
    box-shadow: 0 26px 68px rgba(16,185,129,0.30), 0 0 0 2px rgba(16,185,129,0.62) !important;
  }
  .stage-cam.state-hero > .browser {
    box-shadow: 0 28px 76px rgba(237,124,26,0.40), 0 0 0 2.5px rgba(245,158,11,0.78) !important;
  }

  /* Right Visual Telemetry, 2x Detail-Loep & Unified VAKTRUC Dock (matches Band Proppen v5.0 series tokens!) */
  .dock {
    position: absolute; top: 16px; left: 1184px; width: 616px; height: 778px; z-index: 4;
    background: linear-gradient(180deg, rgba(28,26,24,0.96) 0%, rgba(19,18,17,0.96) 100%);
    border: 1.5px solid rgba(255,255,255,0.13); border-radius: 20px;
    padding: 18px 22px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px;
    box-shadow: 0 22px 52px rgba(0,0,0,0.52); overflow: hidden;
  }
  .dock-top { display: flex; flex-direction: column; gap: 8px; }
  #st-badge {
    display: inline-flex; align-self: flex-start;
    background: rgba(237,124,26,0.18); border: 1px solid rgba(237,124,26,0.58);
    color: #FDBA74; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
    padding: 5px 13px; border-radius: 999px;
  }
  #st-title {
    font-family: 'Anton', 'Inter', sans-serif; font-size: 36px; font-weight: 400;
    line-height: 1.03; letter-spacing: 0.015em; text-transform: uppercase; color: #FFFFFF;
  }
  #st-title span { color: #ED7C1A; }

  /* Dedicated 2x Visual Detail-Loep / Telemetry Card */
  #dock-loupe {
    background: rgba(15, 14, 14, 0.92);
    border: 2px solid rgba(237,124,26,0.72);
    border-radius: 16px;
    padding: 14px 18px;
    box-shadow: inset 0 0 28px rgba(237,124,26,0.08), 0 14px 32px rgba(0,0,0,0.42);
  }
  #dock-loupe.is-beat {
    animation: lpBeatPop 320ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  @keyframes lpBeatPop {
    0% { transform: scale(1); }
    45% { transform: scale(1.024); border-color: #FDBA74; }
    100% { transform: scale(1); }
  }
  .lp-head {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    font-size: 11.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
    color: #FDBA74; margin-bottom: 9px; padding-bottom: 7px;
    border-bottom: 1px solid rgba(255,255,255,0.12);
  }
  .lp-tag {
    background: rgba(237,124,26,0.22); border: 1px solid rgba(237,124,26,0.58);
    color: #FFFFFF; padding: 2px 10px; border-radius: 999px; font-size: 10.5px;
  }

  .sp-pills { display: flex; flex-direction: column; gap: 9px; }
  .sp-pill {
    display: flex; align-items: center; gap: 12px;
    background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.11);
    border-left: 5px solid rgba(255,255,255,0.22); border-radius: 12px;
    padding: 10px 14px; transition: all 280ms cubic-bezier(0.22,1,0.36,1);
  }
  .sp-pill.is-active {
    background: rgba(237,124,26,0.18); border-color: rgba(237,124,26,0.58); border-left-color: #ED7C1A;
    transform: translateX(4px);
  }
  .sp-pill.is-err {
    background: rgba(237,26,59,0.22); border-color: rgba(237,26,59,0.72); border-left-color: #ED1A3B;
    transform: translateX(5px);
  }
  .sp-pill.is-ok {
    background: rgba(16,185,129,0.18); border-color: rgba(16,185,129,0.58); border-left-color: #10B981;
    transform: translateX(5px);
  }
  .sp-ic { font-size: 21px; line-height: 1; flex-shrink: 0; }
  .sp-pt { font-size: 15.5px; font-weight: 800; color: #FFFFFF; line-height: 1.18; }
  .sp-ps { font-size: 12.8px; font-weight: 600; color: #CBD5E1; margin-top: 2px; line-height: 1.24; }

  /* Unified Series Mentor Tip & Truc Card (.wp-tip-card — identical to scene_shell.js & Scene 9) */
  .wp-tip-card {
    border-radius: 15px; padding: 11px 15px;
    background: linear-gradient(135deg, #231910 0%, #191614 100%);
    border: 1.8px solid #F59E0B;
    box-shadow: 0 10px 24px rgba(0,0,0,0.34);
    display: flex; flex-direction: column; gap: 4px;
    color: #F8FAFC; overflow: hidden; flex-shrink: 0;
    transition: border-color 260ms ease, background 260ms ease;
  }
  .wp-tip-card.is-emerald {
    background: linear-gradient(135deg, #10241C 0%, #141817 100%);
    border-color: #10B981;
  }
  .wp-tip-card.is-pop {
    animation: wpTipPop 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  @keyframes wpTipPop {
    0% { transform: scale(1); }
    45% { transform: scale(1.02); }
    100% { transform: scale(1); }
  }
  .wp-tip-top {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
  }
  .wp-tip-pill {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 3px 10px; border-radius: 999px;
    background: rgba(245,158,11,0.22); border: 1px solid #F59E0B;
    color: #FDE68A; font-size: 11px; font-weight: 900;
    letter-spacing: 0.07em; text-transform: uppercase; white-space: nowrap;
  }
  .wp-tip-card.is-emerald .wp-tip-pill {
    background: rgba(16,185,129,0.22); border-color: #10B981; color: #A7F3D0;
  }
  .wp-tip-ref {
    font-size: 11px; font-weight: 800; color: #94A3B8; letter-spacing: 0.04em; white-space: nowrap;
  }
  .wp-tip-title {
    font-size: 14.5px; font-weight: 900; color: #FFFFFF; line-height: 1.22;
  }
  .wp-tip-body {
    font-size: 12.6px; font-weight: 600; color: #E2E8F0; line-height: 1.32;
  }
  .wp-tip-body strong { color: #FDE68A; font-weight: 800; }
  .wp-tip-card.is-emerald .wp-tip-body strong { color: #6EE7B7; }
</style></head><body>
  <div class="stage-grid"></div><div class="studio-aura"></div>
  <div class="stage-cam" id="stage-cam">
    <div class="browser">
      <div class="bar">
        <div class="bar-l">
          <div class="dots"><span class="dot" style="background:#EF4444"></span><span class="dot" style="background:#F59E0B"></span><span class="dot" style="background:#10B981"></span></div>
          <span class="bar-title" id="st-bar-title">${opts.barTitle}</span>
        </div>
        <span class="bar-pill" id="st-bar-pill">${opts.barPill || 'Live interactief'}</span>
      </div>
      <div class="viewport">${framesHtml}<div id="whip-flash"></div></div>
    </div>
  </div>
  <aside class="dock">
    <div class="dock-top">
      <div id="st-badge">${opts.badge}</div>
      <h2 id="st-title">${opts.titleHtml}</h2>
    </div>
    <div id="dock-loupe">${opts.initialLoupeHtml || ''}</div>
    <div class="sp-pills">${pillsHtml}</div>
    <div class="wp-tip-card ${opts.tip && opts.tip.emerald ? 'is-emerald' : ''}" id="dock-tip">${buildTipCardInnerHtml(opts.tip)}</div>
  </aside>
  <canvas id="hb" width="2" height="2"></canvas>
  <script>
    ${COMMON_STAGE_JS}
    window.__studioDeck = (activeIdx) => {
      const wf = document.getElementById('whip-flash');
      if (wf) {
        wf.classList.remove('is-go');
        void wf.offsetWidth;
        wf.classList.add('is-go');
      }
      document.querySelectorAll('.deck-pane').forEach((p, idx) => {
        p.classList.remove('is-on', 'is-prev');
        if (idx === activeIdx) p.classList.add('is-on');
        else if (idx < activeIdx) p.classList.add('is-prev');
      });
    };
  </script>
</body></html>`;
}

// Scene 9: Side-by-Side ZERO-OVERLAP Live Canvas ELO + Live Smartphone + 3 Visual Badges inside 1824x810
function buildMultiDeviceStageHtml(embedUrl, mobileUrl) {
  return `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600;700;800;900&display=swap"/>
<style>
  ${STAGE_BG_CSS}
  .layout {
    position: relative; z-index: 3;
    width: 1824px; height: 810px;
    padding: 16px 24px;
    display: grid;
    grid-template-columns: 948px 282px 498px;
    gap: 24px;
    align-items: center;
  }
  .browser-frame {
    background: #FFFFFF; border-radius: 18px; overflow: hidden;
    box-shadow: 0 24px 62px rgba(0,0,0,0.58), 0 0 0 1.5px rgba(255,255,255,0.15);
    display: flex; flex-direction: column;
    width: 948px; height: 778px;
    transition: transform 420ms cubic-bezier(0.22,1,0.36,1), box-shadow 420ms ease;
  }
  .browser-frame.is-focus {
    transform: translateY(-2px);
    box-shadow: 0 28px 70px rgba(237,124,26,0.30), 0 0 0 2.5px rgba(237,124,26,0.78);
  }
  .lms-bar {
    height: 40px; background: #2D3B45;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 18px; color: #FFFFFF; flex-shrink: 0;
  }
  .lms-left { display: flex; align-items: center; gap: 11px; }
  .dots { display: flex; gap: 7px; }
  .dot { width: 10px; height: 10px; border-radius: 50%; }
  .lms-title { font-size: 13.5px; font-weight: 700; color: #F3F4F6; }
  .lms-pill {
    background: #ED7C1A; color: #FFFFFF; font-size: 12px; font-weight: 800;
    padding: 3px 11px; border-radius: 999px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }
  .iframe-wrap { position: relative; flex: 1; width: 948px; height: 738px; overflow: hidden; background: #F4F5F7; }
  #embed-frame {
    width: 1410px; height: 1098px; border: 0;
    transform: scale(0.6723); transform-origin: top left; display: block;
  }
  .phone-col {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
  }
  .phone {
    width: 274px; height: 618px; border-radius: 36px;
    background: #1B1918; padding: 10px;
    box-shadow: 0 24px 58px rgba(0,0,0,0.68), 0 0 0 2px rgba(255,255,255,0.18);
    display: flex; flex-direction: column;
    transition: transform 420ms cubic-bezier(0.22,1,0.36,1), box-shadow 420ms ease;
  }
  .phone.is-focus {
    transform: translateY(-4px) scale(1.015);
    box-shadow: 0 30px 70px rgba(16,185,129,0.36), 0 0 0 2.5px #10B981;
  }
  .phone-status {
    height: 22px; background: #FFFFFF; border-radius: 26px 26px 0 0;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .phone-notch { width: 70px; height: 13px; border-radius: 999px; background: #1B1918; }
  .phone-screen {
    position: relative; flex: 1; width: 254px; height: 576px;
    border-radius: 0 0 26px 26px; overflow: hidden; background: #F4F5F7;
  }
  #mobile-frame {
    width: 390px; height: 884px; border: 0;
    transform: scale(0.6513); transform-origin: top left; display: block;
  }
  .phone-tag {
    background: rgba(237,124,26,0.18); border: 1px solid rgba(237,124,26,0.55);
    color: #FDBA74; font-size: 12px; font-weight: 800;
    letter-spacing: 0.06em; text-transform: uppercase; padding: 6px 14px; border-radius: 999px;
    transition: all 300ms ease;
  }
  .phone.is-focus + .phone-tag {
    background: #10B981; border-color: #34D399; color: #052E16;
  }
  .right-col {
    height: 778px; background: linear-gradient(180deg, rgba(28,26,24,0.96) 0%, rgba(19,18,17,0.96) 100%);
    border: 1.5px solid rgba(255,255,255,0.13); border-radius: 20px;
    padding: 24px 24px; display: flex; flex-direction: column; justify-content: space-between; gap: 12px;
    box-shadow: 0 22px 52px rgba(0,0,0,0.52);
  }
  .rc-top { display: flex; flex-direction: column; gap: 10px; }
  .kicker {
    display: inline-block; align-self: flex-start;
    background: rgba(16,185,129,0.18); border: 1px solid rgba(16,185,129,0.58);
    color: #6EE7B7; font-size: 12.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
    padding: 6px 14px; border-radius: 999px;
  }
  .heading {
    font-family: 'Anton', 'Inter', sans-serif; font-size: 42px; line-height: 1.03;
    letter-spacing: 0.015em; text-transform: uppercase;
  }
  .heading span { color: #ED7C1A; }
  .cards { display: flex; flex-direction: column; gap: 12px; }
  .vcard {
    background: rgba(255,255,255,0.055); border: 1px solid rgba(255,255,255,0.13);
    border-left: 5px solid #ED7C1A; border-radius: 14px; padding: 15px 18px;
    opacity: 0; transform: translateX(20px);
    transition: opacity 280ms ease, transform 320ms cubic-bezier(0.22,1,0.36,1);
  }
  .vcard.v2 { border-left-color: #10B981; }
  .vcard.show { opacity: 1; transform: translateX(0); }
  .vcard-title { font-size: 18.5px; font-weight: 800; color: #FFFFFF; margin-bottom: 4px; display: flex; align-items: center; gap: 10px; }
  .vcard-sub { font-size: 14px; font-weight: 600; color: #CBD5E1; line-height: 1.34; }
  .wp-tip-card {
    border-radius: 15px; padding: 13px 16px;
    background: linear-gradient(135deg, #10241C 0%, #141817 100%);
    border: 1.8px solid #10B981;
    box-shadow: 0 10px 24px rgba(0,0,0,0.34);
    display: flex; flex-direction: column; gap: 5px;
  }
  .wp-tip-pill {
    align-self: flex-start;
    padding: 3px 10px; border-radius: 999px;
    background: rgba(16,185,129,0.22); border: 1px solid #10B981;
    color: #A7F3D0; font-size: 11px; font-weight: 900; letter-spacing: 0.07em; text-transform: uppercase;
  }
  .wp-tip-title { font-size: 15px; font-weight: 900; color: #FFFFFF; line-height: 1.24; }
  .wp-tip-body { font-size: 13px; font-weight: 600; color: #E2E8F0; line-height: 1.34; }
  .wp-tip-body strong { color: #6EE7B7; font-weight: 800; }
</style></head><body>
  <div class="stage-grid"></div><div class="studio-aura"></div>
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
        <div class="kicker">DIRECT INZETBAAR IN DE LES</div>
        <div class="heading">GEEN GEDOE.<br/><span>DIRECT OEFENEN.</span></div>
      </div>
      <div class="cards">
        <div class="vcard show" id="vc1">
          <div class="vcard-title"><span>🌐</span> Laptop, tablet &amp; mobiel</div>
          <div class="vcard-sub">100% browser-based — zonder installatie of inlogaccount.</div>
        </div>
        <div class="vcard v2" id="vc2">
          <div class="vcard-title"><span>🎓</span> Naadloos in Canvas ELO</div>
          <div class="vcard-sub">Los per module via <code>?embed=true</code> zonder afleiding.</div>
        </div>
        <div class="vcard" id="vc3">
          <div class="vcard-title"><span>⚡</span> Alle 7 B1-K1 taken klaar</div>
          <div class="vcard-sub">Wielwissel · Banden · Proppen · Motor · Elektra · Rem · OBD.</div>
        </div>
      </div>
      <div class="wp-tip-card">
        <span class="wp-tip-pill">💡 DOCENT- &amp; STUDENT-TIP</span>
        <div class="wp-tip-title">Embed los per weektaak of open het hele menu!</div>
        <div class="wp-tip-body">Voeg <strong>?embed=true</strong> toe in Canvas voor een strakke lesmodule zonder afleiding.</div>
      </div>
    </div>
  </div>
  <canvas id="hb" width="2" height="2"></canvas>
  <script>
    ${COMMON_STAGE_JS}
    window.__studioDeviceFocus = (which) => {
      const c = document.getElementById('dev-canvas');
      const p = document.getElementById('dev-phone');
      if (c) c.classList.toggle('is-focus', which === 'canvas');
      if (p) p.classList.toggle('is-focus', which === 'phone');
    };
  </script>
</body></html>`;
}

// -------------------- Dock 2x Detail-Loep Visual Builders --------------------

function buildEx1LiftLoupeHtml(locked) {
  const bg = locked ? 'linear-gradient(135deg,#064E3B,#065F46)' : 'linear-gradient(135deg,#3B2308,#78350F)';
  const border = locked ? '#10B981' : '#ED7C1A';
  return `
    <div class="lp-head"><span>🛡️ Veiligheidscheck · Onderstel</span><span class="lp-tag">${locked ? 'GEBORGD' : 'OPKRIKKEN'}</span></div>
    <div style="display:flex;align-items:center;justify-content:space-between;background:${bg};border:1.5px solid ${border};border-radius:12px;padding:12px 16px;margin-bottom:10px">
      <span style="font-size:24px;font-weight:900;color:#FFFFFF">${locked ? '✓ Assteun geplaatst' : '▲ Krikpunt dorpel'}</span>
      <span style="font-size:12px;font-weight:800;background:rgba(0,0,0,0.35);color:#FDE68A;padding:4px 10px;border-radius:999px">${locked ? 'ARBO VEILIG' : 'STAP 1 / 2'}</span>
    </div>
    <div style="font-size:13.5px;font-weight:700;color:#E2E8F0">Nooit werken onder een auto die alleen op de krik rust</div>`;
}

function buildEx1BoltLoupeHtml(state) {
  const isErr = state === 'err';
  const isOk = state === 'ok';
  const bg = isErr
    ? 'linear-gradient(135deg,#450A0A,#7F1D1D)'
    : isOk
    ? 'linear-gradient(135deg,#064E3B,#065F46)'
    : 'rgba(255,255,255,0.06)';
  const border = isErr ? '#ED1A3B' : isOk ? '#10B981' : 'rgba(255,255,255,0.22)';
  const label = isErr
    ? '⛔ FOUT: Bout ernaast gekozen!'
    : isOk
    ? '✓ GOED: Kruislings (sterpatroon)'
    : '1 · Bovenste wielbout vast';
  const sub = isErr
    ? 'Remschijf trekt scheef · Fase kleurt direct rood'
    : isOk
    ? 'Gelijkmatige klemkracht op naaf & remschijf'
    : 'Volgende stap: schuin tegenoverliggende bout';
  return `
    <div class="lp-head"><span>🔩 5-Bouts Sterpatroon</span><span class="lp-tag">120 Nm</span></div>
    <div style="background:${bg};border:1.5px solid ${border};border-radius:12px;padding:12px 16px;margin-bottom:9px">
      <div style="font-size:21px;font-weight:900;color:#FFFFFF">${label}</div>
    </div>
    <div style="font-size:13.5px;font-weight:700;color:#E2E8F0">${sub}</div>`;
}

function buildEx3LoupeHtml(repNum) {
  const dots = [1, 2, 3]
    .map((n) => {
      const bg = n < repNum ? '#10B981' : n === repNum ? '#ED7C1A' : 'rgba(255,255,255,0.22)';
      return `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${bg};box-shadow:${n === repNum ? '0 0 12px #ED7C1A' : 'none'}"></span>`;
    })
    .join('');
  return `
    <div class="lp-head"><span>🔍 Detail-loep · 3× Herhaling</span><span class="lp-tag">2× Doorsnede</span></div>
    <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.14);border-radius:12px;padding:12px 16px;margin-bottom:10px">
      <span style="font-size:23px;font-weight:900;color:#FFFFFF">▶ Animatie ${repNum} van 3</span>
      <span style="display:flex;gap:8px;align-items:center">${dots}</span>
    </div>
    <div style="display:flex;gap:7px;flex-wrap:wrap;font-size:12.5px;font-weight:800;color:#F8FAFC">
      <span style="background:#374151;padding:5px 10px;border-radius:7px">Loopvlak</span>
      <span style="background:#4B5563;padding:5px 10px;border-radius:7px">Staalgordel</span>
      <span style="background:#92400E;padding:5px 10px;border-radius:7px">Karkas</span>
      <span style="background:#1E3A8A;padding:5px 10px;border-radius:7px">Inner liner</span>
    </div>`;
}

function buildEx2LoupeHtml() {
  return `
    <div class="lp-head"><span>🔍 Profieldieptemeter</span><span class="lp-tag">Hoofdgroef midden</span></div>
    <div style="display:flex;align-items:center;justify-content:space-between;background:linear-gradient(135deg,#450A0A,#7F1D1D);border:1.5px solid #F87171;border-radius:12px;padding:11px 16px;margin-bottom:8px">
      <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:32px;font-weight:900;color:#FECACA">1,40 mm</span>
      <span style="font-size:12px;font-weight:800;background:#FEE2E2;color:#991B1B;padding:4px 10px;border-radius:999px">APK-AFKEUR &lt; 1,6 MM</span>
    </div>
    <div style="font-size:13.5px;font-weight:700;color:#E2E8F0">Midden versleten · te hoge bandenspanning</div>`;
}

function buildEx4LoupeHtml(litersText, levelOk) {
  const bg = levelOk ? 'linear-gradient(135deg,#064E3B,#065F46)' : 'linear-gradient(135deg,#3B2308,#78350F)';
  const border = levelOk ? '#10B981' : '#F59E0B';
  return `
    <div class="lp-head"><span>🔍 Oliepeil 5W-30</span><span class="lp-tag">Motor 92 °C</span></div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;background:${bg};border:1.5px solid ${border};border-radius:12px;padding:11px 16px;margin-bottom:8px">
      <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:25px;font-weight:900;color:#FEF3C7">${litersText}</span>
      <span style="font-size:12px;font-weight:800;color:#FFFFFF">${levelOk ? '✓ PEIL OP MAX' : 'NET BOVEN MIN'}</span>
    </div>
    <div style="font-size:13.5px;font-weight:700;color:#E2E8F0">Stapsgewijs bijvullen volgens fabrieksspecificatie</div>`;
}

function buildEx5LoupeHtml(volts, isCharging) {
  const lcdBg = isCharging ? 'linear-gradient(135deg,#064E3B,#065F46)' : 'linear-gradient(135deg,#1F2937,#374151)';
  const lcdCol = isCharging ? '#6EE7B7' : '#FDE68A';
  const status = isCharging ? '✓ Dynamo laadt bij (norm: 13,8 – 14,5 V)' : 'Contact aan · motor nog uit';
  return `
    <div class="lp-head"><span>🔍 Multimeter WP-MM 20</span><span class="lp-tag">DC 20V</span></div>
    <div style="display:flex;align-items:center;justify-content:space-between;background:${lcdBg};border:1.5px solid ${isCharging ? '#10B981' : 'rgba(255,255,255,0.22)'};border-radius:12px;padding:11px 16px;margin-bottom:8px">
      <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:32px;font-weight:900;color:${lcdCol}">${volts}</span>
      <span style="font-size:12.5px;font-weight:800;color:#FFFFFF">${isCharging ? 'MOTOR DRAAIT' : 'RUSTSPANNING'}</span>
    </div>
    <div style="font-size:13.5px;font-weight:700;color:${isCharging ? '#6EE7B7' : '#CBD5E1'}">${status}</div>`;
}

function buildEx7LoupeHtml() {
  return `
    <div class="lp-head"><span>🔍 OBD-II Diagnose</span><span class="lp-tag">Live Foutcode</span></div>
    <div style="background:#FEFCE8;border:2px solid #FACC15;border-radius:12px;padding:12px 16px;color:#111827">
      <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:4px">
        <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:32px;font-weight:900;color:#DC2626">P0171</span>
        <span style="font-size:11.5px;font-weight:800;background:#FEE2E2;color:#B91C1C;padding:3px 9px;border-radius:999px">STATUS: ACTUEEL</span>
      </div>
      <div style="font-size:15px;font-weight:800;color:#1F2937">System too lean (bank 1)</div>
      <div style="font-size:12.5px;font-weight:600;color:#4B5563;margin-top:2px">Mengsel te arm · Vacuümlek inlaatspruitstuk</div>
    </div>`;
}

function buildEx7CertLoupeHtml(certified) {
  const bg = certified ? 'linear-gradient(135deg,#451A03,#78350F)' : 'linear-gradient(135deg,#064E3B,#065F46)';
  const border = certified ? '#F59E0B' : '#10B981';
  return `
    <div class="lp-head"><span>🎓 Bewijslast Canvas</span><span class="lp-tag">${certified ? 'PDF GEREED' : 'GESLAAGD ≥ 80%'}</span></div>
    <div style="display:flex;align-items:center;justify-content:space-between;background:${bg};border:1.5px solid ${border};border-radius:12px;padding:12px 16px;margin-bottom:8px">
      <span style="font-size:28px;font-weight:900;color:#FFFFFF">${certified ? 'Samira de Vries' : 'Score: 94%'}</span>
      <span style="font-size:12px;font-weight:800;background:rgba(255,255,255,0.16);color:#FEF3C7;padding:4px 10px;border-radius:999px">${certified ? '✓ GEVERIFIEERD' : '8 / 9 FOUTLOOS'}</span>
    </div>
    <div style="font-size:13.5px;font-weight:700;color:#E2E8F0">${certified ? 'Direct opslaan als PDF voor inlevering in Canvas' : 'Rode markering toont direct welke fase een fout had'}</div>`;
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
    if (typeof target.focus === 'function') {
      try { target.focus({ preventScroll: true }); } catch (_e) {}
    }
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

async function recordStageClip(browser, outDir, cfg) {
  const { scene, name, clipZeroSec, targetDuration, setup, action } = cfg;
  const rawDir = path.join(outDir, 'raw');
  fs.mkdirSync(rawDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 1824, height: 810 },
    deviceScaleFactor: 1,
    recordVideo: { dir: rawDir, size: { width: 1824, height: 810 } },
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
      await frame.evaluate(({ s, o }) => window.__vidSpotlight && window.__vidSpotlight(s, o), { s: selector, o: opts });
    },
    async clearSpotlights(frame) {
      await frame.evaluate(() => window.__vidClearSpotlights && window.__vidClearSpotlights());
    },
    async switchDeck(idx) {
      await page.evaluate((i) => window.__studioDeck && window.__studioDeck(i), idx);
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
    async header(badge, titleHtml, barTitle, barPill) {
      await page.evaluate(
        ({ b, h, bt, bp }) => window.__studioHeader && window.__studioHeader(b, h, bt, bp),
        { b: badge, h: titleHtml, bt: barTitle, bp: barPill }
      );
    },
    async pill(id, state) {
      await page.evaluate(({ i, s }) => window.__studioPill && window.__studioPill(i, s), { i: id, s: state });
    },
    async updateLoupe(html, pulse = true) {
      await page.evaluate(({ h, pl }) => window.__studioUpdateLoupe && window.__studioUpdateLoupe(h, pl), { h: html, pl: pulse });
    },
    async updateTip(tipObj, pulse = true) {
      const html = buildTipCardInnerHtml(tipObj);
      await page.evaluate(
        ({ h, em, pl }) => window.__studioUpdateTip && window.__studioUpdateTip(h, em, pl),
        { h: html, em: !!(tipObj && tipObj.emerald), pl: pulse }
      );
      if (scene >= 3 && scene <= 9) {
        await assertDockAndTipSafe(page, scene, `updateTip_${(tipObj && tipObj.pill) || 'tip'}`);
      }
    },
    async glideClick(frame, selector, opts = {}) {
      const moveMs = opts.moveMs ?? 320;
      const afterMs = opts.afterMs ?? 220;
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
    async glideHover(frame, selector, moveMs = 340) {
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

  async function assertDockAndTipSafe(pg, scNum, phaseLabel) {
    const res = await pg.evaluate(() => {
      const errs = [];
      const bodyText = document.body ? (document.body.innerText || '') : '';
      if (/github|https?:\/\/|\.github\.io|\.io\b/i.test(bodyText)) {
        errs.push(`Forbidden URL/GitHub text in outer stage: ${bodyText.match(/github|https?:\/\/|\.github\.io|\.io\b/i)[0]}`);
      }
      const dock = document.querySelector('.dock') || document.querySelector('.right-col');
      const tip = document.querySelector('.wp-tip-card');
      if (!dock) {
        errs.push('Missing .dock / .right-col container');
        return { errs, tipBox: null };
      }
      if (!tip) {
        errs.push('Missing .wp-tip-card inside dock');
        return { errs, tipBox: null };
      }
      if (dock.scrollHeight > dock.clientHeight + 1) {
        errs.push(`Dock vertical overflow: ${dock.scrollHeight} > ${dock.clientHeight}`);
      }
      if (dock.scrollWidth > dock.clientWidth + 1) {
        errs.push(`Dock horizontal overflow: ${dock.scrollWidth} > ${dock.clientWidth}`);
      }
      if (tip.scrollHeight > tip.clientHeight + 1) {
        errs.push(`.wp-tip-card vertical overflow: ${tip.scrollHeight} > ${tip.clientHeight}`);
      }
      if (tip.scrollWidth > tip.clientWidth + 1) {
        errs.push(`.wp-tip-card horizontal overflow: ${tip.scrollWidth} > ${tip.clientWidth}`);
      }
      const dr = dock.getBoundingClientRect();
      const tr = tip.getBoundingClientRect();
      if (tr.width < 430 || tr.height < 64) {
        errs.push(`.wp-tip-card unexpectedly small: ${tr.width.toFixed(1)}x${tr.height.toFixed(1)}`);
      }
      if (tr.top < dr.top + 8 || tr.bottom > dr.bottom - 8 || tr.left < dr.left + 8 || tr.right > dr.right - 8) {
        errs.push(`.wp-tip-card clipped against dock bounds: tip=[${tr.left.toFixed(1)},${tr.top.toFixed(1)},${tr.right.toFixed(1)},${tr.bottom.toFixed(1)}] vs dock=[${dr.left.toFixed(1)},${dr.top.toFixed(1)},${dr.right.toFixed(1)},${dr.bottom.toFixed(1)}]`);
      }
      const kids = Array.from(dock.children).filter((el) => {
        const s = window.getComputedStyle(el);
        return s.display !== 'none' && s.visibility !== 'hidden';
      });
      for (let i = 0; i + 1 < kids.length; i++) {
        const a = kids[i].getBoundingClientRect();
        const b = kids[i + 1].getBoundingClientRect();
        if (a.bottom > b.top + 0.6) {
          errs.push(`Dock child overlap between ${kids[i].id || kids[i].className} (${a.bottom.toFixed(1)}) and ${kids[i + 1].id || kids[i + 1].className} (${b.top.toFixed(1)})`);
        }
      }
      const tipTitle = (tip.querySelector('.wp-tip-title')?.textContent || '').trim();
      if (!tipTitle) {
        errs.push('.wp-tip-card has empty .wp-tip-title');
      }
      return {
        errs,
        tipBox: {
          left: Math.round(tr.left),
          top: Math.round(tr.top),
          right: Math.round(tr.right),
          bottom: Math.round(tr.bottom),
          width: Math.round(tr.width),
          height: Math.round(tr.height),
          isEmerald: tip.classList.contains('is-emerald'),
          title: tipTitle,
        },
      };
    });
    if (res.errs.length) {
      throw new Error(`[capture/dock-audit] Scene ${scNum} (${phaseLabel}) FAILED:\n  - ${res.errs.join('\n  - ')}`);
    }
    return res.tipBox;
  }

  let appFrame = null;
  if (setup) {
    appFrame = await setup(page, helpers);
  }
  await page.waitForTimeout(220);

  let verifiedTipBox = null;
  if (scene >= 3 && scene <= 9) {
    verifiedTipBox = await assertDockAndTipSafe(page, scene, 'post_setup');
  }

  tActionStart = Date.now();
  if (action) {
    await action(page, appFrame, helpers);
  }

  if (scene >= 3 && scene <= 9) {
    verifiedTipBox = await assertDockAndTipSafe(page, scene, 'post_action');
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
    `[capture] sc${scene} (${name}): zero=${clipZeroSec.toFixed(2)}s, dur=${targetDuration.toFixed(2)}s, tail=${tailWindowSec.toFixed(2)}s, events=${events.length}${verifiedTipBox ? `, tipBox=[${verifiedTipBox.left},${verifiedTipBox.top},${verifiedTipBox.width}x${verifiedTipBox.height}]` : ''}`
  );
  return { scene, name, file: finalClipPath, clipZeroSec, targetDuration, tailWindowSec, events, tipBox: verifiedTipBox };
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

async function main() {
  const { baseUrl, outDir } = parseArgs(process.argv);
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
  });

  const manifest = { clips: [] };

  try {
    // ------------------------------------------------------------------
    // SCENE 2 (4.00s..13.65s): Widescreen Homepage — GTA-5 Hero -> All 7 Cards -> Opdracht 1 Case & START
    // clipZeroSec = 3.68s, targetDuration = 10.35s (covers 3.68s..14.03s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStageClip(browser, outDir, {
        scene: 2,
        name: 'clip02_home_intro',
        clipZeroSec: 3.68,
        targetDuration: 10.35,
        setup: async (page) => {
          const html = buildWidescreenStageHtml(`${baseUrl}/index.html`, {
            barTitle: 'MBO College Westpoort · Oefenwerkplaats Onderhoud',
            barPill: 'KD 23441 · 7 Praktijktaken',
          });
          const frame = await mountWrapper(page, baseUrl, 'home', html);
          await frame.waitForSelector('.wp-hero-home', { state: 'visible' });
          await frame.evaluate(() => window.scrollTo(0, 0));
          return frame;
        },
        action: async (page, frame, h) => {
          await page.waitForTimeout(1050);
          // Compute exact card-row scroll positions so cards 1..6 and 4..7 land on clean card borders (zero mid-line text slicing at t=6.50s!)
          const scrollStops = await frame.evaluate(() => {
            const c0 = document.querySelector('button[data-open="0"]');
            const c3 = document.querySelector('button[data-open="3"]');
            const c6 = document.querySelector('button[data-open="6"]');
            const r0 = c0 ? c0.getBoundingClientRect().top + window.scrollY : 420;
            const r3Bot = c3 ? c3.getBoundingClientRect().bottom + window.scrollY : r0 + 520;
            const r6Bot = c6 ? c6.getBoundingClientRect().bottom + window.scrollY : 1150;
            // Stop 1 shows Rows 1 & 2 (cards 1..6) cleanly unclipped inside 660px viewport
            const stop1 = Math.max(0, Math.min(r0 - 16, r3Bot - window.innerHeight + 16));
            // Stop 2 shows Rows 2 & 3 (cards 4..7) cleanly unclipped with 18px bottom margin
            const stop2 = Math.max(0, r6Bot - window.innerHeight + 18);
            return { stop1: Math.round(stop1), stop2: Math.round(stop2), pickTop: Math.max(0, Math.round(r0 - 18)) };
          });
          await frame.evaluate((y) => window.__vidSmoothScroll(y, 580), scrollStops.stop1);
          await page.waitForTimeout(1420); // Holds cleanly across t = 5.3s .. 6.75s (including t = 6.50s!)
          await frame.evaluate((y) => window.__vidSmoothScroll(y, 920), scrollStops.stop2);
          await h.spotlight(frame, 'button[data-open="6"]', { pad: 6, durationMs: 1150 });
          await page.waitForTimeout(1180);
          await frame.evaluate((y) => window.__vidSmoothScroll(y, 520), scrollStops.pickTop);
          await frame.evaluate(() => window.__vidSetCursor(340, 320, true));
          await h.glideClick(frame, 'button[data-open="0"]', { moveMs: 340, afterMs: 220 });

          // Center Opdracht 1 Mission Briefing + START button cleanly inside the 660px frame!
          await frame.waitForSelector('#wp-intro-start', { state: 'visible' });
          await frame.evaluate(() => {
            const sec = document.querySelector('.wp-intro');
            if (sec) {
              const r = sec.getBoundingClientRect();
              const targetScroll = Math.max(0, window.scrollY + r.bottom - window.innerHeight + 18);
              window.scrollTo(0, targetScroll);
            }
          });
          await h.header(undefined, undefined, 'Opdracht 1 · Praktijkcase & Veiligheidsbriefing', 'Start Praktijkklus');
          await page.waitForTimeout(2150);
          await h.spotlight(frame, '#wp-intro-start', { pad: 8, durationMs: 920 });
          await h.glideClick(frame, '#wp-intro-start', { moveMs: 390, afterMs: 550 });
        },
      })
    );

    // ------------------------------------------------------------------
    // SCENE 3 (13.65s..18.30s): Ex1 Wielwissel — Hydraulic Jack + Axle Stand
    // clipZeroSec = 13.33s, targetDuration = 5.32s (covers 13.33s..18.65s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStageClip(browser, outDir, {
        scene: 3,
        name: 'clip03_ex1_lift',
        clipZeroSec: 13.33,
        targetDuration: 5.32,
        setup: async (page) => {
          const html = buildInteractiveStageHtml(`${baseUrl}/oefening-1-wielwissel.html`, {
            barTitle: 'Oefening 1 · Veilig een wiel wisselen',
            barPill: 'Taak 1 / 7 · Basis',
            badge: 'TAAK 1 · DIGITALE WERKPLAATS',
            titleHtml: 'STAPSGEWIJS ZELF <span>UITVOEREN</span>',
            initialLoupeHtml: buildEx1LiftLoupeHtml(false),
            pills: [
              { id: 'p-jack', icon: '🔧', title: '1 · Auto veilig opkrikken', sub: 'Krik op versterkt krikpunt oppompen', initial: 'active' },
              { id: 'p-stand', icon: '🛡️', title: '2 · Borgen met assteun', sub: 'Verplichte Arbo-borging onder steunpunt' },
            ],
            tip: {
              pill: '💡 VAKTRUC · ONDERSTEL',
              ref: 'TAAK 1 · ARBO',
              title: 'Krik = heffen, assteun = dragen!',
              body: 'Werk <strong>nooit</strong> onder een auto op alleen de krik — borg altijd direct onder het steunpunt.',
              emerald: false,
            },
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
          await page.waitForTimeout(420);
          await h.camFocus('low');
          await h.glideClick(frame, '[data-act="krik-pomp"]', { moveMs: 360, afterMs: 850, sfx: 'jack', useDomClick: false });
          await h.pill('p-jack', 'ok');
          await h.pill('p-stand', 'active');
          await h.glideClick(frame, '[data-act="tool-assteun"]', { moveMs: 360, afterMs: 220, useDomClick: false });
          await h.spotlight(frame, '[data-act="steunpunt"]', { pad: 12, durationMs: 1300 });
          await h.glideClick(frame, '[data-act="steunpunt"]', { moveMs: 360, afterMs: 220, sfx: 'success', useDomClick: false });
          await h.updateLoupe(buildEx1LiftLoupeHtml(true), true);
          await h.updateTip({
            pill: '💡 VAKTRUC · ONDERSTEL',
            ref: '✓ ARBO GEBORGD',
            title: 'Krik = heffen, assteun = dragen!',
            body: 'Werk <strong>nooit</strong> onder een auto op alleen de krik — nu staat het onderstel veilig geborgd.',
            emerald: true,
          }, true);
          await h.camFocus('');
          await h.camState('ok');
          await h.mood('ok');
          await h.pill('p-stand', 'ok');
          await page.waitForTimeout(1050);
        },
      })
    );

    // ------------------------------------------------------------------
    // SCENE 4 (18.30s..24.50s): Ex1 Foutfeedback — Bolt Mistake -> Diagonal Recovery
    // clipZeroSec = 18.08s, targetDuration = 6.76s (covers 18.08s..24.84s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStageClip(browser, outDir, {
        scene: 4,
        name: 'clip04_ex1_mistake',
        clipZeroSec: 18.08,
        targetDuration: 6.76,
        setup: async (page) => {
          const html = buildInteractiveStageHtml(`${baseUrl}/oefening-1-wielwissel.html`, {
            barTitle: 'Oefening 1 · Kruislings aandraaien (5-bouts sterpatroon)',
            barPill: 'Directe vakfeedback',
            badge: 'VEILIG FOUTEN MAKEN',
            titleHtml: 'DIRECT ZIEN <span>WAAROM</span>',
            initialLoupeHtml: buildEx1BoltLoupeHtml('init'),
            pills: [
              { id: 'p-err', icon: '⛔', title: 'Fout kleurt fase direct rood', sub: 'Uitleg in feedbackbalk + checklist-markering' },
              { id: 'p-fix', icon: '✅', title: 'Zelf kruislings herstellen', sub: 'Schuin tegenoverliggende wielbout kiezen' },
            ],
            tip: {
              pill: '💡 VAKTRUC · STERPATROON',
              ref: 'TAAK 1 · 120 NM',
              title: 'Kruislings sterpatroon (1-3-5-2-4) op 120 Nm',
              body: 'Sla steeds één bout over voor vlakke klemkracht op de naaf en trek na op <strong>120 Nm</strong>.',
              emerald: false,
            },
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
          await page.waitForTimeout(260);
          await h.glideClick(frame, '[data-act="bout-0"]', { moveMs: 280, afterMs: 280, sfx: 'click', useDomClick: false });
          await h.glideClick(frame, '[data-act="bout-1"]', { moveMs: 320, afterMs: 120, sfx: 'error', useDomClick: false });
          await h.camState('alert');
          await h.mood('alert');
          await h.pill('p-err', 'err');
          await h.updateLoupe(buildEx1BoltLoupeHtml('err'), true);
          await h.spotlight(frame, '#wp-feedback', { pad: 5, durationMs: 2450, kind: 'err' });
          await h.spotlight(frame, '.chk.has-err', { pad: 5, durationMs: 2450, kind: 'err' });
          await page.waitForTimeout(2600);
          await h.clearSpotlights(frame);
          await h.glideClick(frame, '[data-act="bout-2"]', { moveMs: 360, afterMs: 140, sfx: 'success', useDomClick: false });
          await h.camState('ok');
          await h.mood('ok');
          await h.pill('p-fix', 'ok');
          await h.updateLoupe(buildEx1BoltLoupeHtml('ok'), true);
          await h.updateTip({
            pill: '💡 VAKTRUC · STERPATROON',
            ref: '✓ HERSTELD',
            title: 'Kruislings sterpatroon (1-3-5-2-4) op 120 Nm',
            body: 'Sla steeds één bout over voor vlakke klemkracht op de naaf en trek na op <strong>120 Nm</strong>.',
            emerald: true,
          }, true);
          await h.spotlight(frame, '#wp-feedback', { pad: 5, durationMs: 1400, kind: 'ok' });
          await page.waitForTimeout(1450);
        },
      })
    );

    // ------------------------------------------------------------------
    // SCENE 5 (24.50s..30.35s): Ex3 Band Proppen — 3x Repeated Cross-Section Animation
    // clipZeroSec = 24.18s, targetDuration = 6.45s (covers 24.18s..30.63s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStageClip(browser, outDir, {
        scene: 5,
        name: 'clip05_ex3_tire',
        clipZeroSec: 24.18,
        targetDuration: 6.45,
        setup: async (page) => {
          const html = buildInteractiveStageHtml(`${baseUrl}/oefening-3-band-proppen.html`, {
            barTitle: 'Oefening 3 · Band repareren (noodprop & combi-prop)',
            barPill: 'Taak 3 / 7 · 3× Animatie',
            badge: 'TAAK 3 · TECHNISCHE ANIMATIE',
            titleHtml: '3× HERHAALD IN <span>DOORSNEDE</span>',
            initialLoupeHtml: buildEx3LoupeHtml(1),
            pills: [
              { id: 'p-anim', icon: '▶', title: 'Animatie 1 → 2 → 3 van 3', sub: 'Rustig tempo zodat elke beweging duidelijk is', initial: 'active' },
              { id: 'p-sec', icon: '🔍', title: 'Doorsnede steekkanaal', sub: 'Loopvlak, staalgordel, karkas & inner liner' },
            ],
            tip: {
              pill: '💡 VAKTRUC · BAND PROPPEN',
              ref: 'TAAK 3 · DEEL A',
              title: 'Veter 2/3 diep &amp; recht uittrekken zonder draaien!',
              body: 'Eerst <strong>Veters</strong> door het naaldoog; recht terugtrekken vormt binnenin de borg-lus.',
              emerald: true,
            },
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
          await page.waitForTimeout(340);
          h.logEvent('air_hiss');
          await h.glideClick(frame, '[data-act="t-tang"]', { moveMs: 360, afterMs: 200, sfx: 'click' });
          await h.camFocus('sec');
          await h.spotlight(frame, '#p3-rep', { pad: 6, durationMs: 5100 });
          await h.spotlight(frame, '#p3-sec > rect', { pad: 6, durationMs: 5100 });
          await page.waitForTimeout(1650);
          await h.updateLoupe(buildEx3LoupeHtml(2), true);
          await h.pill('p-sec', 'active');
          await page.waitForTimeout(1720);
          await h.updateLoupe(buildEx3LoupeHtml(3), true);
          await page.waitForTimeout(1450);
          await h.mood('ok');
          await h.pill('p-anim', 'ok');
          await h.pill('p-sec', 'ok');
        },
      })
    );

    // ------------------------------------------------------------------
    // SCENE 6 (30.35s..36.95s): Live 3-Domain Trio with Horizontal Whip-Pans (Ex2 -> Ex4 -> Ex5)
    // clipZeroSec = 30.13s, targetDuration = 7.15s (covers 30.13s..37.28s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStageClip(browser, outDir, {
        scene: 6,
        name: 'clip06_domains_trio',
        clipZeroSec: 30.13,
        targetDuration: 7.15,
        setup: async (page) => {
          const html = buildInteractiveStageHtml(
            [
              `${baseUrl}/oefening-2-bandencheck.html`,
              `${baseUrl}/oefening-4-vloeistoffen.html`,
              `${baseUrl}/oefening-5-laadsysteem.html`,
            ],
            {
              barTitle: 'Oefening 2 · Bandencheck: profieldiepte meten',
              barPill: 'Taak 2 / 7 · Beat 1 / 3',
              badge: 'BREEDTE VAN HET VAK (B1-K1)',
              titleHtml: 'BANDEN, MOTOR &amp; <span>ELEKTRA</span>',
              initialLoupeHtml: buildEx2LoupeHtml(),
              pills: [
                { id: 'p-d2', icon: '🛞', title: '2 · Bandencheck (1,40 mm)', sub: 'Digitale profieldieptemeter & APK-grens', initial: 'active' },
                { id: 'p-d4', icon: '🛢️', title: '4 · Vloeistoffencheck (5W-30)', sub: 'Peilstokprocedure & stapsgewijs bijvullen' },
                { id: 'p-d5', icon: '⚡', title: '5 · Laadsysteem (14,12 V)', sub: 'Multimeter DC 20V bij draaiende motor' },
              ],
              tip: {
                pill: '💡 VAKTRUC · BANDENCHECK',
                ref: 'TAAK 2 · APK-GRENS',
                title: 'De laagste hoofdgroef telt (&lt; 1,6 mm = afkeur)',
                body: 'Meet binnen, midden én buiten naast het TWI-nokje: <strong>1,40 mm</strong> is direct vervangen.',
                emerald: false,
              },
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
          await page.waitForTimeout(240);
          // Beat 1: Ex2 Bandencheck 1,40 mm
          await h.glideClick(f2, '[data-act="groove-2"]', { moveMs: 210, afterMs: 1120, sfx: 'success' });
          await h.pill('p-d2', 'ok');

          // Whip-Pan 1 -> Beat 2: Ex4 Vloeistoffen +0,50 L 5W-30
          await h.switchDeck(1);
          await h.camPulse();
          h.logEvent('whoosh');
          await h.header(undefined, undefined, 'Oefening 4 · Vloeistoffencheck onder de motorkap', 'Taak 4 / 7 · Beat 2 / 3');
          await h.pill('p-d4', 'active');
          await h.updateLoupe(buildEx4LoupeHtml('Bijgevuld: +0,25 L', false), true);
          await h.updateTip({
            pill: '💡 VAKTRUC · OLIEPEIL',
            ref: 'TAAK 4 · 5W-30',
            title: 'Auto vlak, motor uit &amp; eerst 5 min wachten',
            body: 'Tussen MIN en MAX zit ca. <strong>1,0 liter</strong> — vul dus stapsgewijs bij en peil opnieuw.',
            emerald: true,
          }, true);
          await page.waitForTimeout(80);
          await h.glideClick(f4, '[data-act="pour"]', { moveMs: 210, afterMs: 120, sfx: 'success' });
          await h.updateLoupe(buildEx4LoupeHtml('Bijgevuld: +0,50 L', true), true);
          await h.pill('p-d4', 'ok');
          await page.waitForTimeout(660);

          // Whip-Pan 2 -> Beat 3: Ex5 Multimeter 14,12 V
          await h.switchDeck(2);
          await h.camPulse();
          h.logEvent('whoosh');
          await h.header(undefined, undefined, 'Oefening 5 · Laadsysteem meten met de multimeter', 'Taak 5 / 7 · Beat 3 / 3');
          await h.pill('p-d5', 'active');
          await h.updateLoupe(buildEx5LoupeHtml('12,21 V', false), true);
          await h.updateTip({
            pill: '💡 VAKTRUC · MULTIMETER',
            ref: 'TAAK 5 · DC 20V',
            title: 'Zwart op COM, rood op VΩmA · Bereik DC 20V',
            body: 'Laadspanning hoort tussen <strong>13,8 en 14,5 V</strong> te liggen (nooit op de 10A-bus zetten!).',
            emerald: true,
          }, true);
          await page.waitForTimeout(100);
          await h.glideClick(f5, '[data-act="key"]', { moveMs: 210, afterMs: 180, preferHit: true, sfx: 'click' });
          await h.updateLoupe(buildEx5LoupeHtml('12,05 V', false), false);
          await h.glideClick(f5, '[data-act="key"]', { moveMs: 140, afterMs: 140, preferHit: true, sfx: 'engine' });
          await h.updateLoupe(buildEx5LoupeHtml('14,12 V', true), true);
          await h.mood('ok');
          await h.glideClick(f5, '[data-act="l-ok"]', { moveMs: 260, afterMs: 1450, preferHit: true, sfx: 'success' });
          await h.pill('p-d5', 'ok');
        },
      })
    );

    // ------------------------------------------------------------------
    // SCENE 7 (36.95s..42.65s): Ex7 Praktijkexamen — OBD-II Scanner (P0171)
    // clipZeroSec = 36.63s, targetDuration = 6.25s (covers 36.63s..42.88s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStageClip(browser, outDir, {
        scene: 7,
        name: 'clip07_ex7_obd',
        clipZeroSec: 36.63,
        targetDuration: 6.25,
        setup: async (page) => {
          const html = buildInteractiveStageHtml(`${baseUrl}/oefening-7-praktijkexamen.html`, {
            barTitle: 'Oefening 7 · Praktijkexamen inspectieronde + OBD',
            barPill: 'Taak 7 / 7 · Examen',
            badge: 'TAAK 7 · PRAKTIJKEXAMEN',
            titleHtml: 'INSPECTIERONDE &amp; <span>OBD-II</span>',
            initialLoupeHtml: buildEx7LoupeHtml(),
            pills: [
              { id: 'p-obd', icon: '📟', title: '1 · OBD-II foutcode uitlezen', sub: 'P0171 — System too lean (bank 1)', initial: 'active' },
              { id: 'p-wo', icon: '📋', title: '2 · Diagnose & werkorder', sub: 'Foutcode koppelen aan technisch gebrek' },
            ],
            tip: {
              pill: '💡 VAKTRUC · OBD-DIAGNOSE',
              ref: 'TAAK 7 · EXAMEN',
              title: 'Koppel OBD-code P0171 altijd aan het fysieke lek',
              body: 'Een foutcode wijst de richting: controleer bij <strong>arm mengsel</strong> de inlaatslang op valse lucht.',
              emerald: true,
            },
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
          await frame.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(420);
          await h.glideClick(frame, '[data-act="obd-read"]', { moveMs: 340, afterMs: 180, sfx: 'obd_beep', useDomClick: true });
          await frame.evaluate(() => window.scrollTo(0, 0));
          await h.camFocus('obd');
          await h.updateLoupe(buildEx7LoupeHtml(), true);
          await h.pill('p-obd', 'ok');
          await h.pill('p-wo', 'active');
          await page.waitForTimeout(1550);
          await h.glideClick(frame, '[data-act="obd-q0-0"]', { moveMs: 360, afterMs: 1950, sfx: 'success', useDomClick: true });
          await frame.evaluate(() => window.scrollTo(0, 0));
          await h.mood('ok');
          await h.pill('p-wo', 'ok');
        },
      })
    );

    // ------------------------------------------------------------------
    // SCENE 8 (42.65s..49.35s): Ex7 Resultaat 94% -> Shimmering PDF Certificate ("Samira de Vries")
    // clipZeroSec = 42.43s, targetDuration = 7.45s (covers 42.43s..49.88s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStageClip(browser, outDir, {
        scene: 8,
        name: 'clip08_ex7_cert',
        clipZeroSec: 42.43,
        targetDuration: 7.45,
        setup: async (page) => {
          const html = buildInteractiveStageHtml(`${baseUrl}/oefening-7-praktijkexamen.html`, {
            barTitle: 'Oefening 7 · Resultaat & Officieel PDF-Certificaat',
            barPill: 'Bewijslast Canvas',
            badge: 'RESULTAAT & CERTIFICAAT',
            titleHtml: 'SCORE &amp; <span>PDF-BEWIJS</span>',
            initialLoupeHtml: buildEx7CertLoupeHtml(false),
            pills: [
              { id: 'p-res', icon: '📊', title: 'Score per voortgangsfase', sub: 'Fasen met een fout kleuren direct rood', initial: 'active' },
              { id: 'p-cert', icon: '🎓', title: 'Officieel PDF-certificaat', sub: 'Met Westpoort-logo, naam & verificatiecode' },
            ],
            tip: {
              pill: '💡 VAKTRUC · PORTFOLIO',
              ref: 'TAAK 7 · ≥ 80%',
              title: 'Sla bij ≥ 80% direct op als PDF voor Canvas',
              body: 'Vul je volledige naam in en kies bij Printen <strong>Opslaan als pdf</strong> als officiële bewijslast.',
              emerald: false,
            },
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
          await page.waitForTimeout(260);
          h.logEvent('fanfare');
          await page.waitForTimeout(1200);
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
          await h.updateLoupe(buildEx7CertLoupeHtml(true), true);
          h.logEvent('shimmer');
          await h.certShimmer(frame);
          await h.spotlight(frame, '#wp-cert-print-btn', { pad: 7, durationMs: 1700, kind: 'ok' });
          await h.glideHover(frame, '#wp-cert-print-btn', 360);
          await page.waitForTimeout(1850);
        },
      })
    );

    // ------------------------------------------------------------------
    // SCENE 9 (49.35s..55.25s): Multi-Device Zero-Overlap Live Canvas ELO + Live Smartphone
    // clipZeroSec = 49.13s, targetDuration = 6.70s (covers 49.13s..55.83s)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordStageClip(browser, outDir, {
        scene: 9,
        name: 'clip09_canvas_mobile',
        clipZeroSec: 49.13,
        targetDuration: 6.70,
        setup: async (page) => {
          const showcaseUrl = `${baseUrl}/__studio_canvas_mobile.html`;
          const embedUrl = `${baseUrl}/oefening-6-remmen.html?embed=true`;
          const mobileUrl = `${baseUrl}/oefening-4-vloeistoffen.html`;
          await page.route(showcaseUrl, (route) => {
            route.fulfill({
              status: 200,
              contentType: 'text/html; charset=utf-8',
              body: buildMultiDeviceStageHtml(embedUrl, mobileUrl),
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

          await embedFrame.waitForSelector('#wp-intro-start', { state: 'attached', timeout: 15000 });
          await domTriggerClick(embedFrame, '#wp-intro-start');
          await page.waitForTimeout(160);
          await fastClick(embedFrame, 'p-stofhoes', 90, true);
          await fastClick(embedFrame, 'p-slang', 780, true);
          await fastClick(embedFrame, 'm-vlak', 100, true);
          for (let i = 0; i < 8; i++) await fastClick(embedFrame, 'c-m1', 25, true);
          for (let i = 0; i < 4; i++) await fastClick(embedFrame, 'c-m01', 25, true);
          await embedFrame.evaluate(() => {
            window.scrollTo(0, 0);
            window.__vidSetCursor(260, 820, true);
          });

          return { embedFrame, mobileFrame };
        },
        action: async (page, frames, h) => {
          const { embedFrame, mobileFrame } = frames;
          await embedFrame.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(180);
          await h.deviceFocus('canvas');
          await page.evaluate(() => {
            document.getElementById('vc1').classList.add('show');
            setTimeout(() => document.getElementById('vc2').classList.add('show'), 160);
            setTimeout(() => document.getElementById('vc3').classList.add('show'), 320);
          });

          await h.glideClick(embedFrame, '[data-act="c-m01"]', { moveMs: 240, afterMs: 140, sfx: 'click' });
          await embedFrame.evaluate(() => window.scrollTo(0, 0));
          await h.glideClick(embedFrame, '[data-act="c-m01"]', { moveMs: 120, afterMs: 260, sfx: 'click' });
          await embedFrame.evaluate(() => window.scrollTo(0, 0));

          await mobileFrame.evaluate(() => window.__vidSmoothScroll(260, 800));
          await h.glideClick(embedFrame, '[data-act="j-beide"]', { moveMs: 360, afterMs: 180, sfx: 'success' });
          await embedFrame.evaluate(() => window.scrollTo(0, 0));
          await h.spotlight(embedFrame, '#wp-feedback', { pad: 5, durationMs: 2400, kind: 'ok' });
          await page.evaluate(() => {
            document.getElementById('vc2').classList.add('show');
            document.getElementById('vc3').classList.add('show');
          });

          await h.deviceFocus('phone');
          await mobileFrame.evaluate(() => window.__vidSetCursor(195, 680, true));
          await h.glideClick(mobileFrame, '#wp-intro-start', { moveMs: 300, afterMs: 280, sfx: 'click' });
          await mobileFrame.waitForSelector('[data-act="level"]', { state: 'attached', timeout: 10000 });
          await mobileFrame.evaluate(() => window.scrollTo(0, 0));
          await h.glideClick(mobileFrame, '[data-act="level"]', { moveMs: 280, afterMs: 380, preferHit: true, sfx: 'click' });
          await h.glideClick(mobileFrame, '[data-act="key"]', { moveMs: 260, afterMs: 1200, preferHit: true, sfx: 'success' });
        },
      })
    );
  } finally {
    await browser.close();
  }

  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`[capture] Stage manifest written to ${manifestPath} (${manifest.clips.length} live stage clips)`);
}

main().catch((err) => {
  console.error('[capture] FATAL:', err);
  process.exit(1);
});
