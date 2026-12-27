#!/usr/bin/env node
'use strict';

/**
 * BTVMW Oefenwerkplaats — Impressievideo v8.0 Deterministic 60/1 fps Virtual-Clock Compositor
 *
 * Combines:
 *   - Unified 4-Band Fullscreen Cinema Shell (100% identical to Band Proppen v4.0)
 *   - Live 60fps Sculta 3D Cold-Open Intro (#sc-1) & Sculta 3D + KPIs + CTA Outro (#sc-10)
 *   - Decoded 60fps 1824x810 live Playwright interactive web-app frames (#sc-2 .. #sc-9)
 *   - YouTube 14-deg Diagonal Speed-Slash + Chapter Stingers, Dolly Zooms & Horizontal Whip-Pans
 *   - Automated 360+ keyframe DOM Safe-Zone & Zero-URL Audit
 */

const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const { chromium } = require('/tmp/pw/node_modules/playwright');
const { buildImpressieStageHtml } = require('./impressie_shell');

const REPO_ROOT = path.resolve(__dirname, '..');
const HERO_PATH = path.join(REPO_ROOT, 'src', 'assets', 'hero-home.webp');

function parseArgs(argv) {
  const opts = {
    timeline: null,
    stageFramesDir: null,
    outDir: null,
    shardsList: null,
    workers: 4,
    auditOnly: false,
    previewDir: null,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--timeline') opts.timeline = path.resolve(argv[++i]);
    else if (a === '--stage-frames-dir') opts.stageFramesDir = path.resolve(argv[++i]);
    else if (a === '--out-dir') opts.outDir = path.resolve(argv[++i]);
    else if (a === '--shards-list') opts.shardsList = path.resolve(argv[++i]);
    else if (a === '--workers') opts.workers = Math.max(1, parseInt(argv[++i], 10) || 4);
    else if (a === '--audit-only') opts.auditOnly = true;
    else if (a === '--preview-dir') opts.previewDir = path.resolve(argv[++i]);
  }
  if (!opts.timeline || !opts.stageFramesDir) {
    throw new Error('Missing required --timeline <path> or --stage-frames-dir <dir>');
  }
  return opts;
}

function writeChunk(stream, buf) {
  return new Promise((resolve, reject) => {
    const ok = stream.write(buf, (err) => {
      if (err) reject(err);
    });
    if (ok) resolve();
    else stream.once('drain', resolve);
  });
}

async function runDomSafeZoneAudit(page, timeline, previewDir) {
  const rawPoints = [];
  const totalDur = timeline.totalDurationSec;
  const sceneForT = (tVal) => {
    for (const sc of timeline.scenes) {
      if (tVal >= sc.startSec && tVal < sc.endSec) return sc.scene;
    }
    return timeline.scenes[timeline.scenes.length - 1].scene;
  };

  for (let t = 0.0; t <= totalDur + 1e-6; t += 0.18) {
    const tc = Math.min(totalDur, t);
    rawPoints.push({ label: `grid_${tc.toFixed(3)}s`, t: tc, scene: sceneForT(tc) });
  }
  for (const sc of timeline.scenes) {
    rawPoints.push({ label: `sc${sc.scene}_start`, t: sc.startSec, scene: sc.scene });
    rawPoints.push({
      label: `sc${sc.scene}_mid`,
      t: 0.5 * (sc.startSec + sc.endSec),
      scene: sc.scene,
      check3dCanvas: sc.scene === 1 || sc.scene === 10,
      checkTipCard: sc.scene >= 3 && sc.scene <= 9,
    });
    rawPoints.push({ label: `sc${sc.scene}_end`, t: Math.max(sc.startSec, sc.endSec - 0.02), scene: sc.scene });
  }
  // Explicit targeted QA checkpoints for Scene 1/10 LCD & #imp-3d-pin and Scenes 3-9 .wp-tip-card
  const explicitChecks = [
    { label: 'qa_sc1_120nm_pin_lcd', t: 2.18, scene: 1, check3dCanvas: true, checkPin: true },
    { label: 'qa_sc1_1412v_pin_lcd', t: 3.10, scene: 1, check3dCanvas: true, checkPin: true },
    { label: 'qa_sc3_tip', t: 16.80, scene: 3, checkTipCard: true },
    { label: 'qa_sc4_tip', t: 21.10, scene: 4, checkTipCard: true },
    { label: 'qa_sc5_tip', t: 27.50, scene: 5, checkTipCard: true },
    { label: 'qa_sc6_b1_tip', t: 31.20, scene: 6, checkTipCard: true },
    { label: 'qa_sc6_b2_tip', t: 33.30, scene: 6, checkTipCard: true },
    { label: 'qa_sc6_b3_tip', t: 35.80, scene: 6, checkTipCard: true },
    { label: 'qa_sc7_tip', t: 39.50, scene: 7, checkTipCard: true },
    { label: 'qa_sc8_tip', t: 47.60, scene: 8, checkTipCard: true },
    { label: 'qa_sc9_tip', t: 52.50, scene: 9, checkTipCard: true },
    { label: 'qa_sc10_lcd_a', t: 56.20, scene: 10, check3dCanvas: true },
    { label: 'qa_sc10_lcd_b', t: 57.50, scene: 10, check3dCanvas: true },
  ];
  for (const ec of explicitChecks) rawPoints.push(ec);

  for (const c of timeline.cues) {
    rawPoints.push({ label: `${c.id}_on`, t: c.startSec + 0.05, scene: c.scene });
    rawPoints.push({ label: `${c.id}_end`, t: Math.max(c.startSec, c.endSec - 0.06), scene: c.scene });
    if (Array.isArray(c.chunks)) {
      for (const ch of c.chunks) {
        rawPoints.push({ label: `${c.id}_ch${ch.index}`, t: 0.5 * (ch.startSec + ch.endSec), scene: c.scene });
      }
    }
  }

  rawPoints.sort((a, b) => a.t - b.t);
  const samplePoints = [];
  for (const pt of rawPoints) {
    const isSpecial = pt.check3dCanvas || pt.checkPin || pt.checkTipCard;
    if (!samplePoints.length || Math.abs(pt.t - samplePoints[samplePoints.length - 1].t) >= 0.005 || isSpecial) {
      const fi = Math.min(timeline.totalFrames - 1, Math.max(0, Math.round(pt.t * timeline.fps)));
      samplePoints.push({ ...pt, fi });
    }
  }
  if (samplePoints.length < 360) {
    throw new Error(`Expected >= 360 audit timestamps, got ${samplePoints.length}`);
  }

  const failure = await page.evaluate(async (pts) => {
    const selectors = [
      '#top-bar',
      '#main-stage',
      '#studio-sub',
      '#sub-text',
      '#chap-bar',
      '.scene-pane',
      '.stage-full',
      '.chap-seg',
      '.sc1-tele-box',
      '.sc10-kpi',
      '.sc10-domains',
      '.sc10-3d-pod',
      '.sc10-cta',
    ];

    const c1 = document.getElementById('sc1-3d-canvas');
    const ctx1 = c1 ? c1.getContext('2d') : null;
    const c10 = document.getElementById('sc10-3d-canvas');
    const ctx10 = c10 ? c10.getContext('2d') : null;
    const probeCv = document.createElement('canvas');
    probeCv.width = 1824;
    probeCv.height = 810;
    const probeCtx = probeCv.getContext('2d', { willReadFrequently: true });

    for (const sp of pts) {
      await window.renderAtAsync(sp.t, sp.fi);
      const errs = [];

      const bodyText = document.body.innerText || '';
      if (/github|https?:\/\/|\.github\.io|\.io\b/i.test(bodyText)) {
        errs.push(`Forbidden URL/GitHub text detected: ${bodyText.match(/github|https?:\/\/|\.github\.io|\.io\b/i)[0]}`);
      }

      const r = (id) => {
        const n = document.getElementById(id);
        return n ? n.getBoundingClientRect() : null;
      };
      const topAcc = r('top-accent');
      const topBar = r('top-bar');
      const mainSt = r('main-stage');
      const subBar = r('studio-sub');
      const chapBar = r('chap-bar');
      const globPr = r('global-prog');

      if (topAcc.bottom > topBar.top + 0.6) errs.push(`top-accent overlaps top-bar`);
      if (topBar.bottom > mainSt.top + 0.6) errs.push(`top-bar overlaps main-stage`);
      if (mainSt.bottom > subBar.top + 0.6) errs.push(`main-stage overlaps studio-sub`);
      if (subBar.bottom > chapBar.top + 0.6) errs.push(`studio-sub overlaps chap-bar`);
      if (chapBar.bottom > globPr.top + 0.6) errs.push(`chap-bar overlaps global-prog`);
      if (globPr.bottom > 1080.6) errs.push(`global-prog exceeds 1080px`);

      const chapSegs = Array.from(document.querySelectorAll('#chap-bar .chap-seg'));
      for (let k = 0; k + 1 < chapSegs.length; k++) {
        const s1 = chapSegs[k].getBoundingClientRect();
        const s2 = chapSegs[k + 1].getBoundingClientRect();
        if (s1.right > s2.left + 0.6) errs.push(`chap-seg overlap between ${k} and ${k + 1}`);
      }

      // Active progressive caption underline clearance (>= 2.0px)
      const subTextEl = document.getElementById('sub-text');
      if (subTextEl) {
        const subRect = subTextEl.getBoundingClientRect();
        for (const chunk of subTextEl.querySelectorAll('.cap-chunk')) {
          const cr = chunk.getBoundingClientRect();
          if (cr.width === 0 || cr.height === 0) continue;
          if (chunk.classList.contains('is-now') && subRect.bottom - cr.bottom < 2.0) {
            errs.push(`Active caption underline clearance < 2.0px: ${(subRect.bottom - cr.bottom).toFixed(2)}px`);
          }
        }
      }

      const visPanes = [];
      for (let s = 1; s <= 10; s++) {
        const pane = document.getElementById('sc-' + s);
        if (pane && window.getComputedStyle(pane).display !== 'none') {
          visPanes.push({ s, pane });
        }
      }
      const inTransition = visPanes.length > 1;

      for (const vp of visPanes) {
        if (vp.s >= 2 && vp.s <= 9) {
          const img = document.getElementById('live-img-' + vp.s);
          if (!img || img.naturalWidth !== 1824 || img.naturalHeight !== 810) {
            errs.push(`sc-${vp.s} live image invalid dimensions: ${img ? img.naturalWidth + 'x' + img.naturalHeight : 'missing'}`);
          }
        }
      }

      for (const sel of selectors) {
        for (const node of document.querySelectorAll(sel)) {
          const st = window.getComputedStyle(node);
          if (st.display === 'none' || st.visibility === 'hidden') continue;
          const rect = node.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          if (inTransition && (sel === '#main-stage' || sel === '.scene-pane')) continue;
          if (node.scrollHeight > node.clientHeight + 1) {
            errs.push(`Vertical overflow on ${sel}#${node.id || ''}: ${node.scrollHeight} > ${node.clientHeight}`);
          }
          if (node.scrollWidth > node.clientWidth + 1) {
            errs.push(`Horizontal overflow on ${sel}#${node.id || ''}: ${node.scrollWidth} > ${node.clientWidth}`);
          }
        }
      }

      // Check #imp-3d-pin visibility, unclipped stage bounds, and zero left-col overlap during active windows
      if (sp.checkPin) {
        const pin = document.getElementById('imp-3d-pin');
        const leftCol = document.querySelector('.sc1-left-col');
        if (!pin || window.getComputedStyle(pin).display === 'none') {
          errs.push(`#imp-3d-pin is hidden at t=${sp.t.toFixed(2)}s`);
        } else {
          const pr = pin.getBoundingClientRect();
          if (pr.left < mainSt.left + 850 || pr.right > mainSt.right - 12 || pr.top < mainSt.top + 80 || pr.bottom > mainSt.bottom - 60) {
            errs.push(`#imp-3d-pin out of safe stage bounds: [${pr.left.toFixed(1)},${pr.top.toFixed(1)},${pr.right.toFixed(1)},${pr.bottom.toFixed(1)}]`);
          }
          if (leftCol) {
            const lr = leftCol.getBoundingClientRect();
            if (pr.left < lr.right + 8) {
              errs.push(`#imp-3d-pin overlaps .sc1-left-col (${pr.left.toFixed(1)} < ${lr.right.toFixed(1)} + 8)`);
            }
          }
        }
      }

      if (sp.check3dCanvas) {
        const cv = sp.scene === 1 ? c1 : c10;
        const cx = sp.scene === 1 ? ctx1 : ctx10;
        if (cv && cx) {
          const data = cx.getImageData(0, 0, cv.width, cv.height).data;
          let lit = 0;
          for (let p = 3; p < data.length; p += 16) {
            if (data[p] > 20) lit++;
          }
          if (lit < 2500) {
            errs.push(`3D canvas in Scene ${sp.scene} has insufficient lit pixels (${lit} < 2500)`);
          }
          // Verify multimeter 14,12 V LCD projection & high-contrast digit/backlight pixels
          const lcdBox = cv.__lastLcdBox;
          if (!lcdBox || lcdBox.width < 22 || lcdBox.height < 14) {
            errs.push(`Multimeter LCD readout missing or too small in Scene ${sp.scene}: ${JSON.stringify(lcdBox)}`);
          } else {
            const lw = Math.max(1, lcdBox.maxX - lcdBox.minX + 1);
            const lh = Math.max(1, lcdBox.maxY - lcdBox.minY + 1);
            const lcdPixels = cx.getImageData(lcdBox.minX, lcdBox.minY, lw, lh).data;
            let brightBacklight = 0;
            let darkGlyphs = 0;
            for (let p = 0; p < lcdPixels.length; p += 4) {
              if (lcdPixels[p + 3] < 160) continue;
              const rr = lcdPixels[p], gg = lcdPixels[p + 1], bb = lcdPixels[p + 2];
              const luma = 0.2126 * rr + 0.7152 * gg + 0.0722 * bb;
              if (gg > 175 && gg > rr + 20) brightBacklight++;
              if (luma < 68 && gg < 95) darkGlyphs++;
            }
            if (brightBacklight < 40 || darkGlyphs < 18) {
              errs.push(`Multimeter LCD 14,12 V readout contrast check failed in Scene ${sp.scene}: backlight=${brightBacklight}, glyphs=${darkGlyphs}`);
            }
          }
        }
      }

      // Verify visible, unclipped .wp-tip-card badge inside right dock on rendered live stage frames (Scenes 3..9)
      if (sp.checkTipCard && !inTransition) {
        const img = document.getElementById('live-img-' + sp.scene);
        if (img && img.complete && img.naturalWidth === 1824) {
          probeCtx.clearRect(0, 0, 1824, 810);
          probeCtx.drawImage(img, 0, 0, 1824, 810);
          const x0 = sp.scene === 9 ? 1310 : 1200;
          const x1 = 1785;
          const y0 = 600;
          const y1 = 782;
          const sub = probeCtx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
          let accentPx = 0;
          let brightTextPx = 0;
          for (let p = 0; p < sub.length; p += 4) {
            const rr = sub[p], gg = sub[p + 1], bb = sub[p + 2];
            const isAmber = rr > 105 && gg > 68 && (rr - bb) > 44 && rr >= gg;
            const isEmerald = gg > 95 && (gg - rr) > 34 && bb > 55;
            if (isAmber || isEmerald) accentPx++;
            if (rr > 210 && gg > 210 && bb > 195) brightTextPx++;
          }
          if (accentPx < 220 || brightTextPx < 350) {
            errs.push(`Scene ${sp.scene} .wp-tip-card pixel audit failed in dock region: accentPx=${accentPx}, brightTextPx=${brightTextPx}`);
          }
        }
      }

      if (errs.length > 0) {
        return { point: sp, errs };
      }
    }
    return null;
  }, samplePoints);

  if (failure) {
    throw new Error(
      `[audit] FAILED at t=${failure.point.t.toFixed(3)}s (${failure.point.label}):\n  - ${failure.errs.join('\n  - ')}`
    );
  }
  console.log(`[audit] PASS: ${samplePoints.length} keyframes verified across all 10 scenes (0 overflows, 0 overlaps, active Sc1/Sc10 3D + 14,12V LCD + #imp-3d-pin, Sc3-9 .wp-tip-card, >=2px underline clearance, 0 URLs)`);

  if (previewDir) {
    fs.mkdirSync(previewDir, { recursive: true });
    const snaps = [
      { name: '01_sc1_3d_120nm_click_2.18s.png', t: 2.18 },
      { name: '02_sc1_3d_1412v_pin_3.10s.png', t: 3.10 },
      { name: '03_sc2_home_cards_6.50s.png', t: 6.50 },
      { name: '04_sc3_ex1_assteun_16.80s.png', t: 16.80 },
      { name: '05_sc4_ex1_mistake_21.10s.png', t: 21.10 },
      { name: '06_sc5_ex3_doorsnede_27.50s.png', t: 27.50 },
      { name: '07_sc6_trio_1412V_35.80s.png', t: 35.80 },
      { name: '08_sc7_ex7_obd_39.50s.png', t: 39.50 },
      { name: '09_sc8_ex7_cert_47.60s.png', t: 47.60 },
      { name: '10_sc9_multidev_52.50s.png', t: 52.50 },
      { name: '11_sc10_3d_outro_56.20s.png', t: 56.20 },
      { name: '12_sc10_3d_outro_57.50s.png', t: 57.50 },
    ];
    for (const sn of snaps) {
      const fi = Math.min(timeline.totalFrames - 1, Math.round(sn.t * timeline.fps));
      await page.evaluate(({ t, f }) => window.renderAtAsync(t, f), { t: sn.t, f: fi });
      await page.screenshot({ path: path.join(previewDir, sn.name) });
    }
    console.log(`[audit] Saved ${snaps.length} QA preview PNGs -> ${previewDir}`);
  }
}

async function renderShard(workerIdx, page, context, startFrame, endFrame, fps, shardPath) {
  const cdp = await context.newCDPSession(page);
  const ff = spawn(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      '-loglevel', 'error',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-framerate', String(fps),
      '-i', 'pipe:0',
      '-c:v', 'copy',
      shardPath,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] }
  );

  let stderrText = '';
  ff.stderr.on('data', (d) => { stderrText += d.toString(); });
  const ffDone = new Promise((resolve, reject) => {
    ff.on('error', reject);
    ff.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg shard ${workerIdx} exited with code ${code}: ${stderrText}`));
    });
  });

  const count = endFrame - startFrame;
  const t0 = Date.now();
  for (let f = startFrame; f < endFrame; f++) {
    const tSec = f / fps;
    await cdp.send('Runtime.evaluate', {
      expression: `window.renderAtAsync(${tSec},${f})`,
      returnByValue: false,
      awaitPromise: true,
    });
    const { data } = await cdp.send('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 95,
      optimizeForSpeed: true,
    });
    await writeChunk(ff.stdin, Buffer.from(data, 'base64'));

    const done = f - startFrame + 1;
    if (done % 300 === 0 || done === count) {
      const elapsed = Math.max(0.001, (Date.now() - t0) / 1000);
      console.log(
        `[render/w${workerIdx}] ${done}/${count} frames (global ${f + 1}, ${(done / elapsed).toFixed(1)} fps)`
      );
    }
  }

  ff.stdin.end();
  await ffDone;
  await cdp.detach().catch(() => {});
}

async function main() {
  const opts = parseArgs(process.argv);
  const timeline = JSON.parse(fs.readFileSync(opts.timeline, 'utf-8'));

  if (!fs.existsSync(HERO_PATH)) {
    throw new Error(`Required hero asset missing: ${HERO_PATH}`);
  }
  const heroDataUri = `data:image/webp;base64,${fs.readFileSync(HERO_PATH).toString('base64')}`;
  const html = buildImpressieStageHtml(timeline, heroDataUri);

  const scultaCache = new Map();
  const runtimePath = path.join(__dirname, 'band_proppen', 'sculta', 'three_sculta_runtime.min.js');
  scultaCache.set('three_sculta_runtime.min.js', fs.readFileSync(runtimePath));
  for (const fn of ['wheel_btvmw.glb', 'tool_momentsleutel.glb', 'tool_multimeter_obd.glb']) {
    const fp = path.join(__dirname, 'sculta', fn);
    if (!fs.existsSync(fp)) throw new Error(`Missing required Sculta 3D asset: ${fp}`);
    scultaCache.set(fn, fs.readFileSync(fp));
  }

  const numWorkers = opts.auditOnly ? 1 : opts.workers;
  const br = await chromium.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--disable-extensions',
      '--disable-background-networking',
      '--disable-sync',
      '--mute-audio',
      '--hide-scrollbars',
      '--font-render-hinting=none',
    ],
  });
  const ctx = await br.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  });

  await ctx.route('https://local.sculta/**', async (route) => {
    const urlObj = new URL(route.request().url());
    const base = path.basename(urlObj.pathname);
    const body = scultaCache.get(base);
    if (!body) { await route.abort(); return; }
    const ctype = base.endsWith('.js') ? 'application/javascript' : 'model/gltf-binary';
    await route.fulfill({
      status: 200,
      contentType: ctype,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body,
    });
  });

  await ctx.route('https://local.stage/**', async (route) => {
    const urlObj = new URL(route.request().url());
    const rel = urlObj.pathname.replace(/^\/+/, '');
    const fp = path.join(opts.stageFramesDir, rel);
    if (!fs.existsSync(fp)) {
      await route.abort();
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'image/jpeg',
      headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=3600' },
      body: fs.readFileSync(fp),
    });
  });

  const pgs = await Promise.all(
    Array.from({ length: numWorkers }, async (_, w) => {
      const p = await ctx.newPage();
      await p.setContent(html, { waitUntil: 'networkidle', timeout: 45000 });
      const fontCheck = await p.evaluate(() => window.initStage());
      const allFontsOk = Object.values(fontCheck).every((v) => v === true);
      if (!allFontsOk) {
        throw new Error(`Google Fonts explicit weight check failed on tab ${w}: ${JSON.stringify(fontCheck)}`);
      }
      if (w === 0) {
        console.log(`[render/fonts] Verified loaded font weights & Sculta 3D stage:`, JSON.stringify(fontCheck));
      }
      return p;
    })
  );

  try {
    await runDomSafeZoneAudit(pgs[0], timeline, opts.previewDir);
    if (opts.auditOnly) return;

    if (!opts.outDir || !opts.shardsList) {
      throw new Error('Full render requires --out-dir <dir> and --shards-list <file>');
    }
    fs.mkdirSync(opts.outDir, { recursive: true });

    const totalFrames = timeline.totalFrames;
    const fps = timeline.fps;
    const numShards = Math.max(numWorkers, Math.min(8, Math.ceil(totalFrames / 450)));
    const baseChunk = Math.floor(totalFrames / numShards);
    const ranges = [];
    let cursor = 0;
    for (let s = 0; s < numShards; s++) {
      const next = s === numShards - 1 ? totalFrames : cursor + baseChunk;
      const shardPath = path.join(opts.outDir, `shard_${String(s).padStart(2, '0')}.mkv`);
      ranges.push({ shardIdx: s, startFrame: cursor, endFrame: next, shardPath });
      cursor = next;
    }

    const isShardIntact = (shardPath, expectedFrames) => {
      if (!fs.existsSync(shardPath) || fs.statSync(shardPath).size < 4096) return false;
      const pr = spawnSync('ffprobe', [
        '-v', 'error', '-select_streams', 'v:0',
        '-count_packets', '-show_entries', 'stream=nb_read_packets',
        '-of', 'csv=p=0', shardPath,
      ], { encoding: 'utf-8' });
      if (pr.status !== 0) return false;
      return parseInt((pr.stdout || '').trim(), 10) === expectedFrames;
    };

    console.log(`[render] Starting ${totalFrames} frames @ ${fps}/1 fps (${numShards} shards across ${numWorkers} tabs)...`);
    const tStart = Date.now();
    let nextQueueIdx = 0;

    await Promise.all(
      pgs.map(async (pg, wIdx) => {
        while (true) {
          const qIdx = nextQueueIdx++;
          if (qIdx >= ranges.length) break;
          const r = ranges[qIdx];
          const expFrames = r.endFrame - r.startFrame;
          if (isShardIntact(r.shardPath, expFrames)) {
            console.log(`[render/w${wIdx}] Reusing verified intact shard_${String(r.shardIdx).padStart(2, '0')}.mkv (${expFrames} frames)`);
            continue;
          }
          await renderShard(wIdx, pg, ctx, r.startFrame, r.endFrame, fps, r.shardPath);
        }
      })
    );

    const totalSec = ((Date.now() - tStart) / 1000).toFixed(1);
    const effFps = (totalFrames / Math.max(0.1, (Date.now() - tStart) / 1000)).toFixed(1);
    console.log(`[render] Completed ${totalFrames} unique frames in ${totalSec}s (effective ${effFps} fps)`);

    const concatLines = ranges.map((r) => `file '${r.shardPath.replace(/'/g, "'\\''")}'`).join('\n') + '\n';
    fs.writeFileSync(opts.shardsList, concatLines, 'utf-8');
  } finally {
    await br.close();
  }
}

main().catch((err) => {
  console.error('[render] FATAL:', err);
  process.exit(1);
});
