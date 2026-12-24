#!/usr/bin/env node
'use strict';

/**
 * BTVMW Oefenwerkplaats — Playwright Live Video Capture Pipeline
 * Records 10 modular 16:9 clips of 100% genuine live app footage + branded
 * Dutch title/outro cards into a scratch directory outside the repo.
 *
 * Usage:
 *   node video/capture.js --base-url http://127.0.0.1:8765 --out-dir /path/to/scratch
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('/tmp/pw/node_modules/playwright');

const REPO_ROOT = path.resolve(__dirname, '..');

// Parse CLI args
function parseArgs(argv) {
  const args = { baseUrl: 'http://127.0.0.1:8765', outDir: '' };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--base-url' && argv[i + 1]) args.baseUrl = argv[++i];
    else if (argv[i] === '--out-dir' && argv[i + 1]) args.outDir = argv[++i];
  }
  if (!args.outDir) {
    throw new Error('Missing required --out-dir argument');
  }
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

// Recording-only overlay script injected into live app pages
const OVERLAY_INIT_SCRIPT = () => {
  if (window.__wpVidInit) return;
  window.__wpVidInit = true;

  function setup() {
    if (!document.head || !document.body) {
      setTimeout(setup, 20);
      return;
    }

    // Load crisp Inter + Anton webfonts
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
      #wp-vid-cursor {
        position: fixed;
        top: 0; left: 0;
        width: 30px; height: 34px;
        pointer-events: none;
        z-index: 999999;
        transform: translate3d(-120px, -120px, 0);
        opacity: 0;
        transition: opacity 180ms ease;
        filter: drop-shadow(0 3px 6px rgba(0,0,0,0.45));
      }
      .wp-vid-ripple {
        position: fixed;
        width: 14px; height: 14px;
        margin-left: -7px; margin-top: -7px;
        border-radius: 999px;
        border: 3px solid #ED7C1A;
        background: rgba(237, 124, 26, 0.22);
        pointer-events: none;
        z-index: 999998;
        animation: wpVidRipple 380ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes wpVidRipple {
        0% { transform: scale(0.7); opacity: 0.95; }
        100% { transform: scale(3.4); opacity: 0; }
      }
      #wp-vid-l3 {
        position: fixed;
        left: 36px;
        bottom: 24px;
        max-width: 56%;
        background: rgba(27, 25, 24, 0.93);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-left: 5px solid #ED7C1A;
        border-radius: 10px;
        padding: 13px 20px 13px 18px;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42);
        pointer-events: none;
        z-index: 999990;
        opacity: 0;
        transform: translateY(14px);
        transition: opacity 260ms ease, transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
        font-family: "Inter", "Segoe UI", system-ui, sans-serif;
      }
      #wp-vid-l3.pos-right {
        left: auto;
        right: 36px;
        max-width: 44%;
      }
      #wp-vid-l3.pos-top-right {
        left: auto;
        right: 36px;
        bottom: auto;
        top: 84px;
        max-width: 42%;
      }
      #wp-vid-l3.show {
        opacity: 1;
        transform: translateY(0);
      }
      #wp-vid-l3 .l3-title {
        color: #FFFFFF;
        font-size: 21px;
        font-weight: 800;
        line-height: 1.2;
        letter-spacing: -0.01em;
      }
      #wp-vid-l3 .l3-sub {
        color: #E5E7EB;
        font-size: 14.5px;
        font-weight: 500;
        line-height: 1.32;
        margin-top: 4px;
      }
      #wp-vid-heartbeat {
        position: fixed;
        right: 0; bottom: 0;
        width: 2px; height: 2px;
        pointer-events: none;
        z-index: 1;
        opacity: 0.01;
      }
    `;
    document.head.appendChild(style);

    // SVG pointer cursor
    const cur = document.createElement('div');
    cur.id = 'wp-vid-cursor';
    cur.innerHTML = `<svg viewBox="0 0 28 32" width="28" height="32" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 2 L3 25 L9.5 19.5 L14 29 L18 27 L13.5 17.5 L22 17.5 Z"
            fill="#FFFFFF" stroke="#1B1918" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`;
    document.body.appendChild(cur);

    // Lower-third container
    const l3 = document.createElement('div');
    l3.id = 'wp-vid-l3';
    l3.innerHTML = '<div class="l3-title"></div><div class="l3-sub"></div>';
    document.body.appendChild(l3);

    // Continuous rAF heartbeat so CDP screencast never drops static frames
    const hb = document.createElement('canvas');
    hb.id = 'wp-vid-heartbeat';
    hb.width = 2;
    hb.height = 2;
    document.body.appendChild(hb);
    const ctx = hb.getContext('2d');
    let tick = 0;
    function beat() {
      tick = (tick + 1) & 255;
      if (ctx) {
        ctx.fillStyle = `rgb(${tick},128,128)`;
        ctx.fillRect(0, 0, 2, 2);
      }
      requestAnimationFrame(beat);
    }
    requestAnimationFrame(beat);

    // Cursor state & helpers
    window.__vidPos = { x: 800, y: 450 };

    window.__vidSetCursor = (x, y, visible = true) => {
      window.__vidPos = { x, y };
      cur.style.transform = `translate3d(${x - 3}px, ${y - 2}px, 0)`;
      cur.style.opacity = visible ? '1' : '0';
    };

    window.__vidHideCursor = () => {
      cur.style.opacity = '0';
    };

    window.__vidMoveTo = (tx, ty, durationMs = 420) => {
      return new Promise((resolve) => {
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
          cur.style.transform = `translate3d(${cx - 3}px, ${cy - 2}px, 0)`;
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        }
        requestAnimationFrame(step);
      });
    };

    window.__vidRipple = (x, y) => {
      const r = document.createElement('div');
      r.className = 'wp-vid-ripple';
      r.style.left = `${x}px`;
      r.style.top = `${y}px`;
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 420);
    };

    window.__vidShowL3 = (title, sub = '', pos = 'bottom-left') => {
      l3.classList.remove('pos-right', 'pos-top-right', 'show');
      if (pos === 'bottom-right') l3.classList.add('pos-right');
      else if (pos === 'top-right') l3.classList.add('pos-top-right');
      l3.querySelector('.l3-title').textContent = title;
      const subEl = l3.querySelector('.l3-sub');
      subEl.textContent = sub || '';
      subEl.style.display = sub ? 'block' : 'none';
      requestAnimationFrame(() => l3.classList.add('show'));
    };

    window.__vidHideL3 = () => {
      l3.classList.remove('show');
    };

    window.__vidSmoothScroll = (targetY, durationMs = 3000) => {
      return new Promise((resolve) => {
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
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup, { once: true });
  } else {
    setup();
  }
};

// Move custom cursor to element center and click with orange ripple
async function glideClick(page, selector, { moveMs = 420, afterMs = 250, preferHit = false } = {}) {
  let sel = selector;
  if (preferHit) {
    const hit = await page.$(`${selector} .hit`);
    if (hit) sel = `${selector} .hit`;
  }
  const el = await page.waitForSelector(sel, { state: 'visible', timeout: 10000 });
  const box = await el.boundingBox();
  if (!box) throw new Error(`No boundingBox for ${sel}`);
  const tx = box.x + box.width / 2;
  const ty = box.y + box.height / 2;
  await page.evaluate(({ x, y, ms }) => window.__vidMoveTo(x, y, ms), { x: tx, y: ty, ms: moveMs });
  await page.mouse.move(tx, ty);
  await page.evaluate(({ x, y }) => window.__vidRipple(x, y), { x: tx, y: ty });
  await page.click(sel);
  if (afterMs > 0) await page.waitForTimeout(afterMs);
}

async function glideHover(page, selector, moveMs = 450) {
  const el = await page.waitForSelector(selector, { state: 'visible', timeout: 10000 });
  const box = await el.boundingBox();
  if (!box) return;
  const tx = box.x + box.width / 2;
  const ty = box.y + box.height / 2;
  await page.evaluate(({ x, y, ms }) => window.__vidMoveTo(x, y, ms), { x: tx, y: ty, ms: moveMs });
  await page.mouse.move(tx, ty);
}

// Fast silent click for pre-setup before action recording starts
async function fastClick(page, act, wait = 90, preferHit = false) {
  const sel = preferHit && (await page.$(`[data-act="${act}"] .hit`))
    ? `[data-act="${act}"] .hit`
    : `[data-act="${act}"]`;
  await page.click(sel);
  if (wait > 0) await page.waitForTimeout(wait);
}

// Record a single clip with exact action timing tracked from end of recording
async function recordClip(browser, outDir, clipName, targetDurationSec, {
  width = 1600,
  height = 900,
  injectOverlay = true,
  setup,
  action,
}) {
  const rawDir = path.join(outDir, 'raw');
  fs.mkdirSync(rawDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    recordVideo: { dir: rawDir, size: { width, height } },
  });
  if (injectOverlay) {
    await context.addInitScript(OVERLAY_INIT_SCRIPT);
  }
  const page = await context.newPage();

  if (setup) {
    await setup(page);
  }
  // Ensure fonts & layout settled
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  await page.waitForTimeout(250);

  const actionStartMs = Date.now();
  await action(page);

  // Pad to ensure we have at least targetDurationSec + 0.65s of clean tail footage
  const elapsedSec = (Date.now() - actionStartMs) / 1000;
  const desiredTotalSec = targetDurationSec + 0.65;
  if (elapsedSec < desiredTotalSec) {
    await page.waitForTimeout(Math.ceil((desiredTotalSec - elapsedSec) * 1000));
  }
  const totalTailSec = (Date.now() - actionStartMs) / 1000;

  const videoPath = await page.video().path();
  await page.close();
  await context.close();

  const destPath = path.join(outDir, `${clipName}.webm`);
  fs.renameSync(videoPath, destPath);
  console.log(
    `[capture] ${clipName}.webm recorded (action=${elapsedSec.toFixed(2)}s, tailWindow=${totalTailSec.toFixed(2)}s, target=${targetDurationSec.toFixed(2)}s)`
  );
  return {
    name: clipName,
    file: destPath,
    targetDuration: targetDurationSec,
    tailWindowSec: totalTailSec,
  };
}

// Build Intro Card HTML (Clip 1 — 1920x1080 native)
function buildIntroCardHtml(heroWebpBase64) {
  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8"/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600;700;800;900&display=swap"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1920px; height: 1080px; overflow: hidden; background: #1B1918; font-family: 'Inter', sans-serif; color: #FFFFFF; }
  .bg {
    position: absolute; inset: -40px;
    background: url('data:image/webp;base64,${heroWebpBase64}') center/cover no-repeat;
    filter: blur(8px) brightness(0.32) saturate(1.15);
    transform: scale(1.06);
    animation: slowZoom 4.2s ease-out forwards;
  }
  @keyframes slowZoom {
    from { transform: scale(1.06); }
    to { transform: scale(1.13); }
  }
  .scrim {
    position: absolute; inset: 0;
    background: radial-gradient(circle at 30% 45%, rgba(27,25,24,0.45) 0%, rgba(27,25,24,0.88) 70%, rgba(27,25,24,0.96) 100%);
  }
  .wrap {
    position: relative; z-index: 2;
    width: 100%; height: 100%;
    display: flex; flex-direction: column; justify-content: center;
    padding: 0 140px;
  }
  .logo-row {
    height: 68px; margin-bottom: 44px;
    opacity: 0; transform: translateY(18px);
    animation: fadeUp 0.55s cubic-bezier(0.22,1,0.36,1) 0.12s forwards;
  }
  .hero-block {
    display: flex; align-items: stretch; gap: 36px;
  }
  .accent-bar {
    width: 10px; border-radius: 6px; background: #ED7C1A;
    transform-origin: top; transform: scaleY(0);
    animation: barGrow 0.6s cubic-bezier(0.22,1,0.36,1) 0.25s forwards;
  }
  @keyframes barGrow { to { transform: scaleY(1); } }
  .pill {
    display: inline-flex; align-items: center; gap: 10px;
    background: #ED7C1A; color: #FFFFFF;
    font-size: 21px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase;
    padding: 10px 22px; border-radius: 999px;
    margin-bottom: 24px;
    opacity: 0; transform: translateY(16px);
    animation: fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) 0.32s forwards;
  }
  h1 {
    font-size: 96px; font-weight: 900; line-height: 1.04; letter-spacing: -0.025em;
    color: #FFFFFF;
    opacity: 0; transform: translateY(22px);
    animation: fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) 0.42s forwards;
  }
  h1 span { color: #ED7C1A; }
  .sub {
    margin-top: 24px;
    font-size: 38px; font-weight: 600; color: #E5E7EB; line-height: 1.3;
    opacity: 0; transform: translateY(20px);
    animation: fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) 0.58s forwards;
  }
  .meta {
    margin-top: 36px;
    font-size: 22px; font-weight: 600; color: #9CA3AF; letter-spacing: 0.02em;
    opacity: 0; transform: translateY(16px);
    animation: fadeUp 0.55s cubic-bezier(0.22,1,0.36,1) 0.74s forwards;
  }
  @keyframes fadeUp {
    to { opacity: 1; transform: translateY(0); }
  }
  #hb { position: fixed; right: 0; bottom: 0; width: 2px; height: 2px; opacity: 0.01; }
</style>
</head>
<body>
  <div class="bg"></div>
  <div class="scrim"></div>
  <div class="wrap">
    <div class="logo-row">${westpoortLogoSvg('#FFFFFF')}</div>
    <div class="hero-block">
      <div class="accent-bar"></div>
      <div>
        <div class="pill">MBO College Westpoort · ROC van Amsterdam</div>
        <h1>Oefenwerkplaats <span>BTVMW</span></h1>
        <div class="sub">Interactief digitaal oefenen voor MBO-studenten</div>
        <div class="meta">Basistechnicus Voertuigen en Mobiele Werktuigen · MBO niveau 2 · B1-K1 Onderhoud</div>
      </div>
    </div>
  </div>
  <canvas id="hb" width="2" height="2"></canvas>
  <script>
    const c = document.getElementById('hb').getContext('2d');
    let t = 0;
    (function loop(){ t=(t+1)&255; c.fillStyle='rgb('+t+',128,128)'; c.fillRect(0,0,2,2); requestAnimationFrame(loop); })();
  </script>
</body>
</html>`;
}

// Build Act 5A Canvas ELO Embed + 3 Value Cards HTML (Clip 9 — 1920x1080 native, live iframe)
function buildEmbedValueHtml(embedIframeUrl) {
  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8"/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px; height: 1080px; overflow: hidden;
    background: linear-gradient(135deg, #1B1918 0%, #24201E 100%);
    font-family: 'Inter', sans-serif; color: #FFFFFF;
  }
  .layout {
    width: 100%; height: 100%;
    padding: 52px 60px;
    display: grid;
    grid-template-columns: 1.55fr 1fr;
    gap: 48px;
    align-items: center;
  }
  .browser-frame {
    background: #FFFFFF;
    border-radius: 18px;
    overflow: hidden;
    box-shadow: 0 28px 70px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.12);
    display: flex; flex-direction: column;
    height: 920px;
  }
  .lms-bar {
    height: 54px;
    background: #2D3B45;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 22px;
    color: #FFFFFF;
    flex-shrink: 0;
  }
  .lms-left { display: flex; align-items: center; gap: 14px; }
  .dots { display: flex; gap: 8px; }
  .dot { width: 12px; height: 12px; border-radius: 50%; }
  .lms-title { font-size: 16px; font-weight: 700; letter-spacing: 0.01em; color: #F3F4F6; }
  .lms-pill {
    background: #ED7C1A; color: #FFFFFF;
    font-size: 13px; font-weight: 800;
    padding: 5px 12px; border-radius: 999px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }
  .iframe-wrap {
    position: relative; flex: 1; width: 100%; overflow: hidden; background: #F4F5F7;
  }
  iframe {
    width: 1420px; height: 1090px;
    border: 0;
    transform: scale(0.775);
    transform-origin: top left;
  }
  .right-col {
    display: flex; flex-direction: column; gap: 26px;
  }
  .kicker {
    display: inline-block; align-self: flex-start;
    background: rgba(237, 124, 26, 0.16);
    border: 1px solid rgba(237, 124, 26, 0.55);
    color: #ED7C1A;
    font-size: 16px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase;
    padding: 8px 16px; border-radius: 999px;
  }
  .heading {
    font-size: 46px; font-weight: 900; line-height: 1.1; letter-spacing: -0.02em;
  }
  .cards { display: flex; flex-direction: column; gap: 20px; margin-top: 8px; }
  .vcard {
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.12);
    border-left: 5px solid #ED7C1A;
    border-radius: 14px;
    padding: 24px 26px;
    opacity: 0; transform: translateX(28px);
    transition: opacity 420ms ease, transform 460ms cubic-bezier(0.22,1,0.36,1);
  }
  .vcard.show { opacity: 1; transform: translateX(0); }
  .vcard-title {
    font-size: 25px; font-weight: 800; color: #FFFFFF; margin-bottom: 6px;
    display: flex; align-items: center; gap: 12px;
  }
  .vcard-sub {
    font-size: 18px; font-weight: 500; color: #D1D5DB; line-height: 1.4;
  }
  #hb { position: fixed; right: 0; bottom: 0; width: 2px; height: 2px; opacity: 0.01; }
</style>
</head>
<body>
  <div class="layout">
    <div class="browser-frame">
      <div class="lms-bar">
        <div class="lms-left">
          <div class="dots">
            <span class="dot" style="background:#EF4444"></span>
            <span class="dot" style="background:#F59E0B"></span>
            <span class="dot" style="background:#10B981"></span>
          </div>
          <span class="lms-title">Canvas ELO · Opdracht: Remblokken &amp; Remschijf</span>
        </div>
        <span class="lms-pill">?embed=true</span>
      </div>
      <div class="iframe-wrap">
        <iframe id="embed-frame" src="${embedIframeUrl}"></iframe>
      </div>
    </div>
    <div class="right-col">
      <div class="kicker">Direct inzetbaar in de les</div>
      <div class="heading">Geen gedoe.<br/>Direct oefenen.</div>
      <div class="cards">
        <div class="vcard" id="vc1">
          <div class="vcard-title"><span>🌐</span> Direct in elke browser</div>
          <div class="vcard-sub">Geen installatie of account nodig — werkt direct op laptop &amp; tablet.</div>
        </div>
        <div class="vcard" id="vc2">
          <div class="vcard-title"><span>🎓</span> Klaar voor Canvas ELO</div>
          <div class="vcard-sub">Insluiten via <code>?embed=true</code> zonder menu of afleiding.</div>
        </div>
        <div class="vcard" id="vc3">
          <div class="vcard-title"><span>⚡</span> Zelfstandig &amp; open</div>
          <div class="vcard-sub">Gratis via GitHub Pages — direct bruikbaar voor elke docent en student.</div>
        </div>
      </div>
    </div>
  </div>
  <canvas id="hb" width="2" height="2"></canvas>
  <script>
    const c = document.getElementById('hb').getContext('2d');
    let t = 0;
    (function loop(){ t=(t+1)&255; c.fillStyle='rgb('+t+',128,128)'; c.fillRect(0,0,2,2); requestAnimationFrame(loop); })();
  </script>
</body>
</html>`;
}

// Build Outro Card HTML (Clip 10 — 1920x1080 native)
function buildOutroCardHtml(heroWebpBase64) {
  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8"/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1920px; height: 1080px; overflow: hidden; background: #1B1918; font-family: 'Inter', sans-serif; color: #FFFFFF; }
  .bg {
    position: absolute; inset: -30px;
    background: url('data:image/webp;base64,${heroWebpBase64}') center/cover no-repeat;
    filter: blur(12px) brightness(0.22);
    transform: scale(1.08);
  }
  .top-rule {
    position: absolute; top: 0; left: 0; right: 0; height: 8px; background: #ED7C1A; z-index: 3;
  }
  .wrap {
    position: relative; z-index: 2;
    width: 100%; height: 100%;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center;
    padding: 0 110px;
  }
  .logo-box {
    height: 74px; margin-bottom: 42px;
    opacity: 0; transform: translateY(16px);
    animation: fadeUp 0.55s cubic-bezier(0.22,1,0.36,1) 0.1s forwards;
  }
  h1 {
    font-size: 82px; font-weight: 900; letter-spacing: -0.025em; line-height: 1.08;
    margin-bottom: 34px;
    opacity: 0; transform: translateY(18px);
    animation: fadeUp 0.55s cubic-bezier(0.22,1,0.36,1) 0.25s forwards;
  }
  h1 span { color: #ED7C1A; }
  .url-pill {
    display: inline-flex; align-items: center; gap: 16px;
    background: #2A2725;
    border: 2.5px solid #ED7C1A;
    border-radius: 16px;
    padding: 22px 38px;
    font-size: 31px; font-weight: 800; color: #FFFFFF;
    letter-spacing: -0.01em;
    box-shadow: 0 16px 42px rgba(237, 124, 26, 0.22);
    opacity: 0; transform: scale(0.96);
    animation: popIn 0.55s cubic-bezier(0.22,1,0.36,1) 0.42s forwards;
  }
  .url-dot { width: 14px; height: 14px; border-radius: 50%; background: #ED7C1A; flex-shrink: 0; }
  .tags {
    margin-top: 44px;
    display: flex; gap: 16px; flex-wrap: wrap; justify-content: center;
    opacity: 0; transform: translateY(14px);
    animation: fadeUp 0.55s cubic-bezier(0.22,1,0.36,1) 0.6s forwards;
  }
  .tag {
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.16);
    color: #E5E7EB;
    padding: 10px 20px; border-radius: 999px;
    font-size: 19px; font-weight: 700;
  }
  .footer {
    position: absolute; bottom: 52px; left: 0; right: 0; text-align: center;
    font-size: 20px; font-weight: 600; color: #9CA3AF;
    opacity: 0; animation: fadeUp 0.55s ease 0.72s forwards;
  }
  @keyframes fadeUp { to { opacity: 1; transform: translateY(0); } }
  @keyframes popIn { to { opacity: 1; transform: scale(1); } }
  #hb { position: fixed; right: 0; bottom: 0; width: 2px; height: 2px; opacity: 0.01; }
</style>
</head>
<body>
  <div class="bg"></div>
  <div class="top-rule"></div>
  <div class="wrap">
    <div class="logo-box">${westpoortLogoSvg('#FFFFFF')}</div>
    <h1>Probeer de <span>Oefenwerkplaats</span> zelf</h1>
    <div class="url-pill">
      <span class="url-dot"></span>
      <span>meuwsene-rocva.github.io/BasisTechnicus-Voertuigen-en-Mobiele-Werktuigen-</span>
    </div>
    <div class="tags">
      <span class="tag">7 interactieve praktijkoefeningen</span>
      <span class="tag">Directe feedback &amp; checklist</span>
      <span class="tag">Officieel PDF-certificaat</span>
      <span class="tag">Canvas ELO ?embed=true</span>
    </div>
  </div>
  <div class="footer">Basistechnicus Voertuigen en Mobiele Werktuigen · MBO niveau 2 · KD 23441 · C0229 · B1-K1 Onderhoud</div>
  <canvas id="hb" width="2" height="2"></canvas>
  <script>
    const c = document.getElementById('hb').getContext('2d');
    let t = 0;
    (function loop(){ t=(t+1)&255; c.fillStyle='rgb('+t+',128,128)'; c.fillRect(0,0,2,2); requestAnimationFrame(loop); })();
  </script>
</body>
</html>`;
}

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

  const manifest = { xfadeSec: 0.35, clips: [] };

  try {
    // ------------------------------------------------------------------
    // CLIP 1: Act 1A — Branded Dark Workshop Intro Card (0:00.0 – 0:03.2)
    // Duration: 3.55s (0.35s fade-out into Clip 2)
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordClip(browser, outDir, 'clip01_intro', 3.55, {
        width: 1920,
        height: 1080,
        injectOverlay: false,
        setup: async (page) => {
          await page.setContent(buildIntroCardHtml(heroHomeB64), { waitUntil: 'networkidle' });
        },
        action: async (page) => {
          await page.waitForTimeout(3550);
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 2: Act 1B + Act 2 — Live index.html Hero, Scroll 7 Cards, Ex1 Intro
    // Global 0:03.2 – 0:14.0 -> Duration: 11.15s
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordClip(browser, outDir, 'clip02_home_intro', 11.15, {
        width: 1600,
        height: 900,
        setup: async (page) => {
          await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
          await page.waitForSelector('.wp-hero-home', { state: 'visible' });
          await page.evaluate(() => window.scrollTo(0, 0));
        },
        action: async (page) => {
          // 0.0 - 2.6s: Let GTA-5 hero ("oefen / werk / plaats") breathe
          await page.waitForTimeout(2600);

          // 2.6 - 6.4s: Smooth eased scroll past welcome card & all 7 exercise cards
          await page.evaluate(() =>
            window.__vidShowL3(
              '7 praktijkgerichte werkplaatstaken',
              'KD 23441 · B1-K1 Onderhoud — van Basis tot Praktijkexamen'
            )
          );
          await page.evaluate(() => window.__vidSmoothScroll(540, 2200));
          await page.waitForTimeout(1000);
          await page.evaluate(() => window.__vidSmoothScroll(420, 600));

          // 6.4 - 7.3s: Glide cursor over Card 1 (Veilig een wiel wisselen) and click
          await page.evaluate(() => window.__vidSetCursor(980, 680, true));
          await glideClick(page, 'button[data-open="0"]', { moveMs: 550, afterMs: 250 });

          // 7.3 - 10.6s: GTA-5 mission briefing (OPDRACHT 1) + hold + click ▶ START
          await page.waitForSelector('#wp-intro-start', { state: 'visible' });
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.evaluate(() =>
            window.__vidShowL3(
              'Elke opdracht start met een echte praktijkcase',
              'Duidelijke opdracht, vaktaal en direct aan de slag'
            )
          );
          await page.waitForTimeout(1500);
          await glideClick(page, '#wp-intro-start', { moveMs: 480, afterMs: 350 });
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 3: Act 3A — Ex1 Wielwissel: Car Lift + Axle Stand
    // Global 0:14.0 – 0:17.2 -> Duration: 3.55s
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordClip(browser, outDir, 'clip03_ex1_lift', 3.55, {
        width: 1600,
        height: 900,
        setup: async (page) => {
          await page.goto(`${baseUrl}/oefening-1-wielwissel.html`, { waitUntil: 'networkidle' });
          await page.click('#wp-intro-start');
          await page.waitForTimeout(200);
          // Fast-forward to car on jack ready to pump
          await fastClick(page, 'pbm-schoen');
          await fastClick(page, 'pbm-handschoen');
          await fastClick(page, 'pbm-bril');
          await fastClick(page, 'pbm-klaar', 250);
          await fastClick(page, 'interieur');
          await fastClick(page, 'tool-blokken');
          await fastClick(page, 'blok-RA');
          await fastClick(page, 'tool-wielsleutel');
          await fastClick(page, 'wiel');
          await fastClick(page, 'tool-krik');
          await fastClick(page, 'krik-punt', 250);
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.evaluate(() => window.__vidSetCursor(780, 480, true));
        },
        action: async (page) => {
          await page.evaluate(() =>
            window.__vidShowL3(
              'Realistische werkplaats in de browser',
              'Kies gereedschap, voer stappen uit, volg je checklist'
            )
          );
          await glideClick(page, '[data-act="krik-pomp"]', { moveMs: 360, afterMs: 650 });
          await glideClick(page, '[data-act="tool-assteun"]', { moveMs: 360, afterMs: 180 });
          await glideClick(page, '[data-act="steunpunt"]', { moveMs: 360, afterMs: 450 });
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 4: Act 3B — Ex1 Wielwissel: Intentional Mistake (bout-1) -> Red Feedback -> Correction (bout-2)
    // Global 0:17.2 – 0:23.0 -> Duration: 6.15s
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordClip(browser, outDir, 'clip04_ex1_mistake', 6.15, {
        width: 1600,
        height: 900,
        setup: async (page) => {
          await page.goto(`${baseUrl}/oefening-1-wielwissel.html`, { waitUntil: 'networkidle' });
          await page.click('#wp-intro-start');
          await page.waitForTimeout(200);
          await fastClick(page, 'pbm-schoen');
          await fastClick(page, 'pbm-handschoen');
          await fastClick(page, 'pbm-bril');
          await fastClick(page, 'pbm-klaar', 200);
          await fastClick(page, 'interieur');
          await fastClick(page, 'tool-blokken');
          await fastClick(page, 'blok-RA');
          await fastClick(page, 'tool-wielsleutel');
          await fastClick(page, 'wiel');
          await fastClick(page, 'tool-krik');
          await fastClick(page, 'krik-punt');
          await fastClick(page, 'krik-pomp', 900);
          await fastClick(page, 'tool-assteun');
          await fastClick(page, 'steunpunt', 200);
          await fastClick(page, 'tool-wielsleutel');
          await fastClick(page, 'wiel', 650);
          await fastClick(page, 'tool-reservewiel');
          await fastClick(page, 'wiel', 650);
          await fastClick(page, 'tool-hand');
          await fastClick(page, 'wiel', 1100);
          await fastClick(page, 'tool-wielsleutel', 250);
          await page.waitForSelector('[data-act="bout-0"]', { state: 'visible' });
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.evaluate(() => window.__vidSetCursor(520, 420, true));
        },
        action: async (page) => {
          // 1. Click bout-0 (top bolt -> OK)
          await glideClick(page, '[data-act="bout-0"]', { moveMs: 300, afterMs: 320 });
          // 2. Intentional mistake: click adjacent bout-1 (hold 2.35s on red feedback + red checklist)
          await page.evaluate(() =>
            window.__vidShowL3(
              'Fouten maken mag — en leer direct waarom',
              'Directe feedback, foutenteller & rode voortgangsfase'
            )
          );
          await glideClick(page, '[data-act="bout-1"]', { moveMs: 320, afterMs: 2350 });
          // 3. Correction: click diagonal bout-2 -> green fb-ok pulse
          await glideClick(page, '[data-act="bout-2"]', { moveMs: 360, afterMs: 1150 });
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 5: Act 3C — Ex3 Band Repareren: Cross-section + 3x Live Tool Animation
    // Global 0:23.0 – 0:30.0 -> Duration: 7.35s
    // Lower-third placed BOTTOM-RIGHT so #p3-rep (▶ Animatie 1 van 3) is 100% unobstructed!
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordClip(browser, outDir, 'clip05_ex3_tire', 7.35, {
        width: 1600,
        height: 900,
        setup: async (page) => {
          await page.goto(`${baseUrl}/oefening-3-band-proppen.html`, { waitUntil: 'networkidle' });
          await page.click('#wp-intro-start');
          await page.waitForTimeout(200);
          // Fast-forward through roadside safety & leak assessment to puncture cross-section
          await fastClick(page, 'alarm');
          await fastClick(page, 'vest');
          await fastClick(page, 'deur-r');
          await fastClick(page, 'koffer');
          await fastClick(page, 'd-40', 1400);
          await fastClick(page, 'schroef');
          await fastClick(page, 'z-loopvlak', 1000);
          await fastClick(page, 't-zeep', 250);
          await page.waitForFunction(
            () => {
              const b = document.querySelector('#p3-rep');
              return !b || b.style.display === 'none';
            },
            null,
            { timeout: 20000 }
          );
          await page.waitForTimeout(350);
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.evaluate(() => window.__vidSetCursor(680, 560, true));
        },
        action: async (page) => {
          await page.evaluate(() =>
            window.__vidShowL3(
              'Band repareren met stapsgewijze animaties',
              '3× herhaalde animatie + technische doorsnede van het steekkanaal',
              'bottom-right'
            )
          );
          // Click Tang -> triggers 3x repeated animation with visible ▶ Animatie 1 van 3 -> 2 van 3
          await glideClick(page, '[data-act="t-tang"]', { moveMs: 420, afterMs: 6300 });
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 6: Act 3D — Ex5 Laadsysteem: Multimeter 12.21 V -> Start Engine -> 14.12 V
    // Global 0:30.0 – 0:36.0 -> Duration: 6.35s
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordClip(browser, outDir, 'clip06_ex5_multimeter', 6.35, {
        width: 1600,
        height: 900,
        setup: async (page) => {
          await page.goto(`${baseUrl}/oefening-5-laadsysteem.html`, { waitUntil: 'networkidle' });
          await page.click('#wp-intro-start');
          await page.waitForTimeout(200);
          await fastClick(page, 'pbm-ok1', 80, true);
          await fastClick(page, 'pbm-ok2', 80, true);
          await fastClick(page, 'pbm-ok3', 100, true);
          await fastClick(page, 'pos', 80, true);
          await fastClick(page, 'beugel', 80, true);
          await fastClick(page, 'riem', 80, true);
          await fastClick(page, 'inspDone', 150, true);
          await fastClick(page, 'k-v20', 200, true);
          await fastClick(page, 's-v', 100, true);
          await fastClick(page, 's-com', 100, true);
          await fastClick(page, 'pos', 100, true);
          await fastClick(page, 'neg', 250, true);
          await fastClick(page, 'r-ok', 200, true);
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.evaluate(() => window.__vidSetCursor(720, 420, true));
        },
        action: async (page) => {
          await page.evaluate(() =>
            window.__vidShowL3(
              'Ook elektra & diagnose met de multimeter',
              'Rust- en laadspanning meten, gebreken herkennen en beoordelen'
            )
          );
          // Show 12.21 V resting voltage briefly, then turn ignition key twice -> engine starts, belt spins, 14.12 V!
          await page.waitForTimeout(450);
          await glideClick(page, '[data-act="key"]', { moveMs: 340, afterMs: 250, preferHit: true });
          await glideClick(page, '[data-act="key"]', { moveMs: 180, afterMs: 1250, preferHit: true });
          // Select correct charging diagnosis (13,8 - 14,5 V)
          await glideClick(page, '[data-act="l-ok"]', { moveMs: 380, afterMs: 1600, preferHit: true });
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 7: Act 4A — Ex7 Praktijkexamen: OBD-II Scanner (P0171) + Diagnosis
    // Global 0:36.0 – 0:41.5 -> Duration: 5.85s
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordClip(browser, outDir, 'clip07_ex7_obd', 5.85, {
        width: 1600,
        height: 900,
        setup: async (page) => {
          await page.goto(`${baseUrl}/oefening-7-praktijkexamen.html`, { waitUntil: 'networkidle' });
          await page.click('#wp-intro-start');
          await page.waitForTimeout(200);
          await fastClick(page, 'start', 100);
          await fastClick(page, 'lights', 80);
          await fastClick(page, 'p-hlL', 80);
          await fastClick(page, 'p-wipL', 80);
          await fastClick(page, 'p-star', 80);
          await fastClick(page, 'tab-rear', 80);
          await fastClick(page, 'lights', 80);
          await fastClick(page, 'lights', 80);
          await fastClick(page, 'brake', 80);
          await fastClick(page, 'p-tlR', 80);
          await fastClick(page, 'tab-int', 100);
          await fastClick(page, 'p-belt', 80);
          await fastClick(page, 'p-obd', 80);
          await fastClick(page, 'ign-off', 80);
          await fastClick(page, 'obd-connect', 80);
          await fastClick(page, 'ign-on', 200);
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.evaluate(() => window.__vidSetCursor(780, 480, true));
        },
        action: async (page) => {
          await page.evaluate(() =>
            window.__vidShowL3(
              'Afsluitend praktijkexamen: inspectieronde & OBD',
              'Rondom de auto gebreken vinden, foutcode uitlezen & werkorder invullen'
            )
          );
          await page.waitForTimeout(350);
          // Read OBD fault code P0171
          await glideClick(page, '[data-act="obd-read"]', { moveMs: 380, afterMs: 1250 });
          // Answer first OBD question correctly
          await glideClick(page, '[data-act="obd-q0-0"]', { moveMs: 380, afterMs: 2100 });
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 8: Act 4B + 4C — Ex7 Geslaagd (94% ★★★) Modal -> Official PDF Certificate (Samira de Vries)
    // Global 0:41.5 – 0:48.0 -> Duration: 6.85s
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordClip(browser, outDir, 'clip08_ex7_cert', 6.85, {
        width: 1600,
        height: 900,
        setup: async (page) => {
          await page.goto(`${baseUrl}/oefening-7-praktijkexamen.html`, { waitUntil: 'networkidle' });
          await page.click('#wp-intro-start');
          await page.waitForTimeout(150);
          await fastClick(page, 'start', 100);
          // Make 2 realistic errors so score is 94% (≥80%, ★★★) with authentic red/green phase breakdown
          await fastClick(page, 'p-hlR', 100);
          await fastClick(page, 'lights', 100);
          await fastClick(page, 'spray', 1000);
          await fastClick(page, 'p-hlL', 100);
          await fastClick(page, 'p-wipL', 100);
          await fastClick(page, 'p-star', 100);
          await fastClick(page, 'tab-rear', 100);
          await fastClick(page, 'lights', 100);
          await fastClick(page, 'lights', 100);
          await fastClick(page, 'brake', 100);
          await fastClick(page, 'p-tlR', 100);
          await fastClick(page, 'tab-int', 100);
          await fastClick(page, 'p-belt', 100);
          await fastClick(page, 'p-obd', 100);
          await fastClick(page, 'obd-connect', 100); // 2nd realistic error
          await fastClick(page, 'ign-off', 100);
          await fastClick(page, 'obd-connect', 100);
          await fastClick(page, 'ign-on', 100);
          await fastClick(page, 'obd-read', 100);
          for (let q = 0; q < 4; q++) await fastClick(page, `obd-q${q}-0`, 100);
          await fastClick(page, 'tab-eng', 100);
          await fastClick(page, 'p-plug3', 100);
          await fastClick(page, 'p-hose', 100);
          await fastClick(page, 'sub-under', 100);
          await fastClick(page, 'p-tie', 100);
          await fastClick(page, 'tyre-LV', 100);
          await fastClick(page, 'judge-ok', 100);
          await fastClick(page, 'tyre-RV', 100);
          await fastClick(page, 'judge-bad', 100);
          await fastClick(page, 'finish-insp', 300);
          for (let r = 0; r < 9; r++) {
            await fastClick(page, 'wo-loc-0', 100);
            await fastClick(page, 'wo-find-0', 100);
            await fastClick(page, 'wo-adv-0', 850);
          }
          await fastClick(page, 'wo-submit', 600);
          await page.waitForSelector('#wp-res-cert', { state: 'visible' });
          await page.evaluate(() => window.__vidSetCursor(820, 480, true));
        },
        action: async (page) => {
          // 0.0 - 2.4s: Show Geslaagd (94%, ★★★, Voortgangsfasen) modal, then click 🎓 Naar certificaat
          await page.evaluate(() =>
            window.__vidShowL3('Direct resultaat per fase — geslaagd bij ≥80%', '')
          );
          await page.waitForTimeout(1400);
          await glideClick(page, '#wp-res-cert', { moveMs: 420, afterMs: 300 });

          // 2.4 - 6.85s: Official PDF certificate modal -> live type "Samira de Vries" -> hover Print button
          await page.waitForSelector('#wp-cert-name-in', { state: 'visible' });
          await page.evaluate(() =>
            window.__vidShowL3(
              'Officieel PDF-certificaat met verificatiecode',
              'Direct in te leveren als bewijs in Canvas'
            )
          );
          await glideClick(page, '#wp-cert-name-in', { moveMs: 320, afterMs: 80 });
          await page.fill('#wp-cert-name-in', '');
          await page.type('#wp-cert-name-in', 'Samira de Vries', { delay: 60 });
          await page.waitForTimeout(300);
          await glideHover(page, '#wp-cert-print-btn', 420);
          await page.waitForTimeout(1400);
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 9: Act 5A — Live oefening-6-remmen.html?embed=true + 3 Value Cards
    // Global 0:48.0 – 0:54.0 -> Duration: 6.35s
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordClip(browser, outDir, 'clip09_embed_value', 6.35, {
        width: 1920,
        height: 1080,
        injectOverlay: false,
        setup: async (page) => {
          const showcaseUrl = `${baseUrl}/__video_embed_showcase.html`;
          const embedUrl = `${baseUrl}/oefening-6-remmen.html?embed=true`;
          await page.route(showcaseUrl, (route) => {
            route.fulfill({
              status: 200,
              contentType: 'text/html; charset=utf-8',
              body: buildEmbedValueHtml(embedUrl),
            });
          });
          await page.goto(showcaseUrl, { waitUntil: 'networkidle' });
          // Drive the live same-origin ?embed=true iframe to the brake disc vernier caliper (21,4 mm) view!
          const frame = page.frameLocator('#embed-frame');
          await frame.locator('#wp-intro-start').click();
          await page.waitForTimeout(200);
          const fc = async (act, w = 80) => {
            await frame.locator(`[data-act="${act}"]`).click();
            if (w > 0) await page.waitForTimeout(w);
          };
          await fc('p-stofhoes', 120);
          await fc('p-slang', 800);
          await fc('m-vlak', 120);
          for (let i = 0; i < 8; i++) await fc('c-m1', 35);
          for (let i = 0; i < 6; i++) await fc('c-m01', 35);
          await page.waitForTimeout(250);
        },
        action: async (page) => {
          await page.waitForTimeout(350);
          await page.evaluate(() => document.getElementById('vc1').classList.add('show'));
          await page.waitForTimeout(1150);
          await page.evaluate(() => document.getElementById('vc2').classList.add('show'));
          await page.waitForTimeout(1150);
          await page.evaluate(() => document.getElementById('vc3').classList.add('show'));
          await page.waitForTimeout(3600);
        },
      })
    );

    // ------------------------------------------------------------------
    // CLIP 10: Act 5B — Branded Outro & Exact GitHub Pages URL CTA
    // Global 0:54.0 – 1:00.0 -> Duration: 6.00s
    // ------------------------------------------------------------------
    manifest.clips.push(
      await recordClip(browser, outDir, 'clip10_outro', 6.0, {
        width: 1920,
        height: 1080,
        injectOverlay: false,
        setup: async (page) => {
          await page.setContent(buildOutroCardHtml(heroHomeB64), { waitUntil: 'networkidle' });
        },
        action: async (page) => {
          await page.waitForTimeout(6000);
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
