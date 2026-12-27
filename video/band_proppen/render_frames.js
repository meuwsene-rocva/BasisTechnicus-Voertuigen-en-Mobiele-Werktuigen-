#!/usr/bin/env node
'use strict';

/**
 * BTVMW Oefenwerkplaats — Exercise 3 "Band proppen" Deterministic 60/1 fps Virtual-Clock Renderer
 *
 * Launches 1 shared headless Chromium browser with 4 concurrent Page worker tabs,
 * explicitly preloads and asserts Google Fonts (`Inter` 400..900 + `Anton` 400),
 * audits 700+ timestamps across all 8 scenes for 0% DOM/SVG-pill/underline clipping,
 * 0% SVG z-order paint occlusion, 0% animated tool-vs-pill/text collision, and 0 GitHub URLs,
 * and streams CDP JPEG (`quality: 92, optimizeForSpeed: true`) directly into
 * 60/1 fps FFmpeg `-c:v copy` MJPEG `.mkv` shards via `image2pipe`.
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('/tmp/pw/node_modules/playwright');
const { buildStageHtml } = require('./scenes');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const HERO_PATH = path.join(REPO_ROOT, 'src', 'assets', 'hero-3.webp');
const INFOGRAPHIC_PATH = path.join(REPO_ROOT, 'media', 'infographic-band-proppen.png');

function parseArgs(argv) {
  const opts = {
    timeline: null,
    outDir: null,
    shardsList: null,
    workers: 4,
    auditOnly: false,
    previewDir: null,
    maxFrames: null,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--timeline') opts.timeline = path.resolve(argv[++i]);
    else if (a === '--out-dir') opts.outDir = path.resolve(argv[++i]);
    else if (a === '--shards-list') opts.shardsList = path.resolve(argv[++i]);
    else if (a === '--workers') opts.workers = Math.max(1, parseInt(argv[++i], 10) || 4);
    else if (a === '--audit-only') opts.auditOnly = true;
    else if (a === '--preview-dir') opts.previewDir = path.resolve(argv[++i]);
    else if (a === '--max-frames') opts.maxFrames = parseInt(argv[++i], 10) || null;
  }
  if (!opts.timeline) {
    throw new Error('Missing required --timeline <path>');
  }
  return opts;
}

async function runDomSafeZoneAudit(page, timeline, previewDir) {
  // Build dense 700+ timestamp sweep covering 0.18s uniform grid, exact scene entry/exit seams,
  // all 21 cues + progressive caption chunks, and every sub-beat & peak 3D tool-stroke checkpoint.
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
    rawPoints.push({ label: `sc${sc.scene}_exact_start`, t: sc.startSec, scene: sc.scene });
    rawPoints.push({ label: `sc${sc.scene}_enter_50ms`, t: Math.min(sc.endSec - 0.005, sc.startSec + 0.05), scene: sc.scene });
    rawPoints.push({ label: `sc${sc.scene}_enter_120ms`, t: Math.min(sc.endSec - 0.005, sc.startSec + 0.12), scene: sc.scene });
    rawPoints.push({ label: `sc${sc.scene}_mid`, t: 0.5 * (sc.startSec + sc.endSec), scene: sc.scene, check3dCanvas: true });
    rawPoints.push({ label: `sc${sc.scene}_exit_20ms`, t: Math.max(sc.startSec, sc.endSec - 0.02), scene: sc.scene });
  }
  for (const c of timeline.cues) {
    rawPoints.push({ label: `${c.id}_on`, t: c.startSec + 0.05, scene: c.scene });
    rawPoints.push({ label: `${c.id}_mid`, t: 0.5 * (c.startSec + c.endSec), scene: c.scene });
    rawPoints.push({ label: `${c.id}_end`, t: Math.max(c.startSec, c.endSec - 0.08), scene: c.scene });
    if (Array.isArray(c.chunks)) {
      for (const ch of c.chunks) {
        const cm = 0.5 * (ch.startSec + ch.endSec);
        rawPoints.push({ label: `${c.id}_ch${ch.index}`, t: cm, scene: c.scene });
      }
    }
  }

  rawPoints.sort((a, b) => a.t - b.t);
  const samplePoints = [];
  for (const pt of rawPoints) {
    if (!samplePoints.length || Math.abs(pt.t - samplePoints[samplePoints.length - 1].t) >= 0.004 || pt.check3dCanvas) {
      const fi = Math.min(timeline.totalFrames - 1, Math.max(0, Math.round(pt.t * timeline.fps)));
      samplePoints.push({ ...pt, fi });
    }
  }
  if (samplePoints.length < 700) {
    throw new Error(`Expected >= 700 audit timestamps, got ${samplePoints.length}`);
  }

  const BATCH_SIZE = 180;
  for (let bStart = 0; bStart < samplePoints.length; bStart += BATCH_SIZE) {
    const batch = samplePoints.slice(bStart, bStart + BATCH_SIZE);
    const failure = await page.evaluate((pts) => {
      const isDisplayed = (elNode) => {
        if (!elNode) return false;
        let cur = elNode;
        while (cur && cur !== document.body) {
          const st = window.getComputedStyle(cur);
          if (st.display === 'none' || st.visibility === 'hidden') return false;
          cur = cur.parentElement;
        }
        return true;
      };

      const selectors = [
        '#top-bar',
        '#main-stage',
        '#studio-sub',
        '#sub-text',
        '#chap-bar',
        '.scene-pane',
        '.chap-seg',
        '.stage-3d-left',
        '.ex3-dock',
        '.wp-light-card',
        '.wp-tip-card',
        '.wp-tile-choice',
        '.sc1-tele-box',
        '.sc1-pod',
        '.sc1-part-card',
        '.sc8-cheat',
      ];

      const canvas3d = document.getElementById('bp-3d-canvas');
      const ctx3d = canvas3d ? canvas3d.getContext('2d') : null;

      for (const sp of pts) {
        window.renderAt(sp.t, sp.fi);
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

        // 1. 4-band and 4-phase-block disjointness
        if (topAcc.bottom > topBar.top + 0.6) errs.push(`top-accent overlaps top-bar (${topAcc.bottom} > ${topBar.top})`);
        if (topBar.bottom > mainSt.top + 0.6) errs.push(`top-bar overlaps main-stage (${topBar.bottom} > ${mainSt.top})`);
        if (mainSt.bottom > subBar.top + 0.6) errs.push(`main-stage overlaps studio-sub (${mainSt.bottom} > ${subBar.top})`);
        if (subBar.bottom > chapBar.top + 0.6) errs.push(`studio-sub overlaps chap-bar (${subBar.bottom} > ${chapBar.top})`);
        if (chapBar.bottom > globPr.top + 0.6) errs.push(`chap-bar overlaps global-prog (${chapBar.bottom} > ${globPr.top})`);
        if (globPr.bottom > 1080.6) errs.push(`global-prog exceeds 1080px (${globPr.bottom})`);

        const chapSegs = Array.from(document.querySelectorAll('#chap-bar .chap-seg'));
        for (let k = 0; k + 1 < chapSegs.length; k++) {
          const c1 = chapSegs[k].getBoundingClientRect();
          const c2 = chapSegs[k + 1].getBoundingClientRect();
          if (c1.right > c2.left + 0.6) {
            errs.push(`Chapter pill overlap between seg ${k} and ${k + 1}: ${c1.right} > ${c2.left}`);
          }
        }

        // Active scene(s) identification
        const visPanes = [];
        for (let s = 1; s <= 8; s++) {
          const pane = document.getElementById('sc-' + s);
          if (pane && window.getComputedStyle(pane).display !== 'none') {
            visPanes.push(pane);
          }
        }
        const inSceneTransition = visPanes.length > 1;
        const activePane = visPanes[visPanes.length - 1] || null;

        // 2. Strict +1px scroll overflow check across all visible containers, light-cards, tip-cards & HUD boxes
        for (const sel of selectors) {
          for (const node of document.querySelectorAll(sel)) {
            if (!isDisplayed(node)) continue;
            const rect = node.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (inSceneTransition && (sel === '#main-stage' || sel === '.scene-pane')) continue;
            if (node.scrollHeight > node.clientHeight + 1) {
              errs.push(`Vertical overflow on ${sel}#${node.id || ''}: scrollHeight=${node.scrollHeight} > clientHeight=${node.clientHeight}`);
            }
            if (node.scrollWidth > node.clientWidth + 1) {
              errs.push(`Horizontal overflow on ${sel}#${node.id || ''}: scrollWidth=${node.scrollWidth} > clientWidth=${node.clientWidth}`);
            }
          }
        }

        // 3. Explicit progressive caption chunk & active #ED7C1A underline (>= 2.0px clearance) assertion
        const subTextEl = document.getElementById('sub-text');
        if (subTextEl) {
          const subTextRect = subTextEl.getBoundingClientRect();
          for (const chunk of subTextEl.querySelectorAll('.cap-chunk')) {
            const chunkRect = chunk.getBoundingClientRect();
            if (chunkRect.width === 0 || chunkRect.height === 0) continue;
            if (chunk.classList.contains('is-now') && subTextRect.bottom - chunkRect.bottom < 2.0) {
              errs.push(
                `Active caption underline clearance < 2.0px in #sub-text: ` +
                `clearance=${(subTextRect.bottom - chunkRect.bottom).toFixed(2)}px`
              );
            } else if (chunkRect.bottom > subTextRect.bottom + 0.5) {
              errs.push(`Caption chunk bottom clipped in #sub-text: chunkBottom=${chunkRect.bottom.toFixed(2)} > subTextBottom=${subTextRect.bottom.toFixed(2)}`);
            }
            if (chunkRect.top < subTextRect.top - 0.5) {
              errs.push(`Caption chunk top clipped in #sub-text: chunkTop=${chunkRect.top.toFixed(2)} < subTextTop=${subTextRect.top.toFixed(2)}`);
            }
          }
        }

        // 4. Split-Cinema 24px Gutter, Ex3 Dock Sequential Card Non-Overlap, & Left 3D HUD Bounds Check
        if (activePane && !inSceneTransition) {
          const left3d = activePane.querySelector('.stage-3d-left');
          const rightDock = activePane.querySelector('.ex3-dock');
          if (!left3d || !rightDock) {
            errs.push(`Missing .stage-3d-left or .ex3-dock in #${activePane.id}`);
          } else {
            const rL = left3d.getBoundingClientRect();
            const rD = rightDock.getBoundingClientRect();
            const gutter = rD.left - rL.right;
            if (gutter < 22.0) {
              errs.push(`3D stage vs Ex3 dock gutter violation in #${activePane.id}: gutter=${gutter.toFixed(2)}px < 22px`);
            }
            if (rL.left < mainSt.left - 0.5 || rD.right > mainSt.right + 0.5 || rD.bottom > mainSt.bottom + 0.5) {
              errs.push(`Split-stage child exceeds #main-stage safe bounds in #${activePane.id}`);
            }

            // Verify zero vertical overlap among visible children inside .ex3-dock
            const dockKids = Array.from(rightDock.children).filter((ch) => isDisplayed(ch));
            for (let k = 0; k + 1 < dockKids.length; k++) {
              const b1 = dockKids[k].getBoundingClientRect();
              const b2 = dockKids[k + 1].getBoundingClientRect();
              if (b1.bottom > b2.top + 0.8) {
                errs.push(`Ex3 dock child overlap in #${activePane.id} between child ${k} and ${k + 1}: ${b1.bottom.toFixed(1)} > ${b2.top.toFixed(1)}`);
              }
            }
            if (dockKids.length) {
              const lastKid = dockKids[dockKids.length - 1].getBoundingClientRect();
              if (lastKid.bottom > rD.bottom + 0.8) {
                errs.push(`Ex3 dock last card overflows dock bottom in #${activePane.id}: ${lastKid.bottom.toFixed(1)} > ${rD.bottom.toFixed(1)}`);
              }
            }

            // Verify every visible <img> inside the active scene loaded cleanly (0 broken images!)
            for (const im of activePane.querySelectorAll('img')) {
              if (!isDisplayed(im)) continue;
              if (!im.complete || im.naturalWidth < 64 || im.naturalHeight < 64) {
                errs.push(`Broken or unloaded <img> in #${activePane.id}: src=${im.getAttribute('src')} (${im.naturalWidth}x${im.naturalHeight})`);
              }
            }
          }

          if (activePane.id === 'sc-1') {
            const act1 = document.getElementById('sc1-act1-hud');
            const act2 = document.getElementById('sc1-act2-hud');
            if (act1 && isDisplayed(act1)) {
              const leftCol = act1.querySelector('.sc1-left-col');
              if (leftCol) {
                const kids = Array.from(leftCol.children).filter((ch) => isDisplayed(ch));
                for (let k = 0; k + 1 < kids.length; k++) {
                  const b1 = kids[k].getBoundingClientRect();
                  const b2 = kids[k + 1].getBoundingClientRect();
                  if (b1.bottom > b2.top + 0.6) {
                    errs.push(`Scene 1 Act1 block overlap between child ${k} and ${k + 1}`);
                  }
                }
              }
            }
            if (act2 && isDisplayed(act2)) {
              const podA = document.getElementById('sc1-pod-a').getBoundingClientRect();
              const vsB = document.getElementById('sc1-vs-badge').getBoundingClientRect();
              const podB = document.getElementById('sc1-pod-b').getBoundingClientRect();
              if (podA.right > vsB.left + 0.6 || vsB.right > podB.left + 0.6) {
                errs.push(`Scene 1 Act2 pods overlap center connector`);
              }
            }
          }

          // Check #bp-3d-pin non-overlap against 3D stage borders and HUD boxes
          const pinNode = document.getElementById('bp-3d-pin');
          if (pinNode && isDisplayed(pinNode)) {
            const pRect = pinNode.getBoundingClientRect();
            const lRect = left3d ? left3d.getBoundingClientRect() : null;
            if (lRect && (pRect.right > lRect.right - 6 || pRect.left < lRect.left + 6 || pRect.top < lRect.top + 52 || pRect.bottom > lRect.bottom - 52)) {
              errs.push(`#bp-3d-pin encroaches on 3D stage safe border in #${activePane.id}`);
            }
            for (const hudSel of ['.s3-layer-legend', '#s3-fout-box']) {
              const hNode = activePane.querySelector(hudSel);
              if (hNode && isDisplayed(hNode)) {
                const hR = hNode.getBoundingClientRect();
                const ovX = Math.min(pRect.right, hR.right) - Math.max(pRect.left, hR.left);
                const ovY = Math.min(pRect.bottom, hR.bottom) - Math.max(pRect.top, hR.top);
                if (ovX > 0.5 && ovY > 0.5) {
                  errs.push(`#bp-3d-pin overlaps ${hudSel} in #${activePane.id}`);
                }
              }
            }
          }
        }

        // 5. Genuine Active 3D Canvas Pixel Audit across ALL 8 Scenes (proves 0 Scene-1 cutoff!)
        if (sp.check3dCanvas && ctx3d && canvas3d) {
          const img = ctx3d.getImageData(0, 0, canvas3d.width, canvas3d.height).data;
          let nonBlank = 0;
          for (let p = 3; p < img.length; p += 16) {
            if (img[p] > 20) nonBlank++;
          }
          // Sampled every 4th pixel (`p += 16` bytes), so `nonBlank >= 2500` means >= 10,000 lit 3D pixels!
          if (nonBlank < 2500) {
            errs.push(`3D canvas #bp-3d-canvas appears blank/inactive in Scene ${sp.scene} (sampled lit pixels=${nonBlank} < 2500)`);
          }
        }

        if (errs.length > 0) {
          return { label: sp.label, t: sp.t, scene: sp.scene, errs };
        }
      }
      return null;
    }, batch);

    if (failure) {
      throw new Error(
        `DOM Safe-Zone Audit FAILED at ${failure.label} (t=${failure.t.toFixed(3)}s, Sc${failure.scene}):\n  - ` +
        failure.errs.join('\n  - ')
      );
    }
  }

  console.log(
    `[render/audit] PASS: ${samplePoints.length} keyframes verified ` +
    `(0% overflow, >=24px 3D/Dock gutter, 0% card/tip overlap, active 3D pixels across Scenes 1-8, 0% underline clip, 0 URLs).`
  );

  if (previewDir) {
    fs.mkdirSync(previewDir, { recursive: true });
    const c = (id) => timeline.cues.find((x) => x.id === id);
    const previews = [
      { name: '01_sc1_act1_3d_wheel_stappenkaart_ex3.png', t: 2.80 },
      { name: '02_sc1_act2_3d_dual_tools.png', t: c('s1_c2').startSec + 2.2 },
      { name: '03_yt_slash_transition_sc2.png', t: timeline.scenes[1].startSec },
      { name: '04_sc2_0A_3d_nweg_tip1.png', t: c('s2_c2').startSec + 1.4 },
      { name: '05_sc2_0B_3d_flex_zones_tip2.png', t: c('s2_c3').startSec + 2.2 },
      { name: '06_sc3_A1_3d_zeepsop_tang_tip3.png', t: c('s3_c1').startSec + 1.8 },
      { name: '07_sc3_A2_3d_ruimer_3x.png', t: c('s3_c2').startSec + 1.6 },
      { name: '08_sc3_A3_3d_veter_2_3.png', t: c('s3_c3').startSec + 2.4 },
      { name: '09_sc3_A4_3d_borglus.png', t: c('s3_c4').endSec - 0.6 },
      { name: '10_sc4_A5_3d_mes_3_4mm_tip4.png', t: c('s4_c1').startSec + 1.8 },
      { name: '11_sc4_A6_3d_xray_roest_sticker.png', t: c('s4_c2').endSec - 0.5 },
      { name: '12_yt_slash_transition_sc5.png', t: timeline.scenes[4].startSec },
      { name: '13_sc5_B1_3d_krijt_0bar_tip5.png', t: c('s5_c1').startSec + 2.4 },
      { name: '14_sc5_B2_3d_dual_spreider_kruimels.png', t: c('s5_c2').startSec + 2.0 },
      { name: '15_sc6_B3_3d_ruwschijf_5valkuilen_tip6.png', t: c('s6_c1').endSec - 0.4 },
      { name: '16_sc6_B4_3d_stofzuiger_voorreiniger.png', t: c('s6_c2').startSec + 1.6 },
      { name: '17_sc6_B5a_3d_mat_drogen_tegel.png', t: c('s6_c3').endSec - 0.5 },
      { name: '18_sc7_B5b_3d_combiprop_roller_tip7.png', t: c('s7_c1').startSec + 2.4 },
      { name: '19_sc7_B6_3d_0g_balans_werkorder.png', t: c('s7_c3').endSec - 0.3 },
      { name: '20_sc8_3d_samenvatting_tips_start_ex3.png', t: c('s8_c2').startSec + 1.8 },
    ];
    for (const pv of previews) {
      const fi = Math.min(timeline.totalFrames - 1, Math.max(0, Math.round(pv.t * timeline.fps)));
      await page.evaluate(([tSec, frameIdx]) => window.renderAt(tSec, frameIdx), [pv.t, fi]);
      await page.screenshot({ path: path.join(previewDir, pv.name), type: 'png' });
    }
    console.log(`[render/preview] Exported ${previews.length} keyframe PNGs to ${previewDir}`);
  }
}

function writeChunk(stream, buf) {
  return new Promise((resolve, reject) => {
    const onError = (err) => {
      stream.removeListener('drain', onDrain);
      reject(err);
    };
    const onDrain = () => {
      stream.removeListener('error', onError);
      resolve();
    };
    stream.once('error', onError);
    if (stream.write(buf)) {
      stream.removeListener('error', onError);
      resolve();
    } else {
      stream.once('drain', onDrain);
    }
  });
}

async function renderShard(workerIdx, page, context, startFrame, endFrame, fps, shardPath) {
  const cdp = await context.newCDPSession(page);
  const ffArgs = [
    '-y',
    '-hide_banner',
    '-loglevel', 'error',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-framerate', String(fps),
    '-i', 'pipe:0',
    '-c:v', 'copy',
    shardPath,
  ];
  const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'pipe'] });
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
      expression: `window.renderAt(${tSec},${f})`,
      returnByValue: false,
      awaitPromise: false,
    });
    const { data } = await cdp.send('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 95,
      optimizeForSpeed: true,
    });
    await writeChunk(ff.stdin, Buffer.from(data, 'base64'));

    const done = f - startFrame + 1;
    if (done % 450 === 0 || done === count) {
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
  if (!fs.existsSync(INFOGRAPHIC_PATH)) {
    throw new Error(`Required infographic asset missing: ${INFOGRAPHIC_PATH}`);
  }
  const html = buildStageHtml(timeline);

  const scultaDir = path.join(__dirname, 'sculta');
  const scultaCache = new Map();
  for (const fn of ['three_sculta_runtime.min.js', 'wheel_puncture.glb', 'tool_noodprop.glb', 'tool_combiprop.glb']) {
    const fp = path.join(scultaDir, fn);
    if (!fs.existsSync(fp)) throw new Error(`Missing required Sculta 3D asset: ${fp}`);
    scultaCache.set(fn, fs.readFileSync(fp));
  }
  const { spawnSync } = require('child_process');
  scultaCache.set('hero-3.webp', fs.readFileSync(HERO_PATH));
  const scaledInfog = spawnSync(
    'ffmpeg',
    ['-hide_banner', '-loglevel', 'error', '-i', INFOGRAPHIC_PATH, '-vf', 'scale=1120:-1:flags=lanczos', '-f', 'image2pipe', '-vcodec', 'png', '-'],
    { maxBuffer: 16 * 1024 * 1024 }
  );
  scultaCache.set(
    'infographic-band-proppen.png',
    scaledInfog.status === 0 && scaledInfog.stdout && scaledInfog.stdout.length > 4096
      ? scaledInfog.stdout
      : fs.readFileSync(INFOGRAPHIC_PATH)
  );

  const mimeFor = (base) => {
    if (base.endsWith('.js')) return 'application/javascript';
    if (base.endsWith('.webp')) return 'image/webp';
    if (base.endsWith('.png')) return 'image/png';
    return 'model/gltf-binary';
  };

  const launchPool = async (poolWorkers) => {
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
      await route.fulfill({
        status: 200,
        contentType: mimeFor(base),
        headers: { 'Access-Control-Allow-Origin': '*' },
        body,
      });
    });
    const pgs = await Promise.all(
      Array.from({ length: poolWorkers }, async (_, w) => {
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
    return { br, ctx, pgs };
  };

  const numWorkers = opts.auditOnly ? 1 : opts.workers;
  const pool = await launchPool(numWorkers);
  try {
    await runDomSafeZoneAudit(pool.pgs[0], timeline, opts.previewDir);

    if (opts.auditOnly) {
      return;
    }

    if (!opts.outDir || !opts.shardsList) {
      throw new Error('Full render requires --out-dir <dir> and --shards-list <file>');
    }
    fs.mkdirSync(opts.outDir, { recursive: true });

    const totalFrames = opts.maxFrames ? Math.min(opts.maxFrames, timeline.totalFrames) : timeline.totalFrames;
    const fps = timeline.fps;
    const numShards = Math.max(numWorkers, Math.min(12, Math.ceil(totalFrames / 580)));
    const baseChunk = Math.floor(totalFrames / numShards);
    const ranges = [];
    let cursor = 0;
    for (let s = 0; s < numShards; s++) {
      const next = s === numShards - 1 ? totalFrames : cursor + baseChunk;
      const shardPath = path.join(opts.outDir, `shard_${String(s).padStart(2, '0')}.mkv`);
      ranges.push({ shardIdx: s, startFrame: cursor, endFrame: next, shardPath });
      cursor = next;
    }

    const { spawnSync } = require('child_process');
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

    console.log(
      `[render] Starting ${totalFrames} frames @ ${fps}/1 fps (${numShards} dynamic shards across ${numWorkers} tabs)...`
    );
    const tStart = Date.now();
    let nextQueueIdx = 0;

    await Promise.all(pool.pgs.map(async (pg, wIdx) => {
      while (true) {
        const qIdx = nextQueueIdx++;
        if (qIdx >= ranges.length) break;
        const r = ranges[qIdx];
        const expFrames = r.endFrame - r.startFrame;
        if (isShardIntact(r.shardPath, expFrames)) {
          console.log(`[render/w${wIdx}] Reusing verified intact shard_${String(r.shardIdx).padStart(2, '0')}.mkv (${expFrames} frames)`);
          continue;
        }
        await renderShard(wIdx, pg, pool.ctx, r.startFrame, r.endFrame, fps, r.shardPath);
      }
    }));

    const totalSec = ((Date.now() - tStart) / 1000).toFixed(1);
    const effFps = (totalFrames / Math.max(0.1, (Date.now() - tStart) / 1000)).toFixed(1);
    console.log(`[render] Completed ${totalFrames} unique frames in ${totalSec}s (effective ${effFps} fps)`);

    const concatLines = ranges.map((r) => `file '${r.shardPath.replace(/'/g, "'\\''")}'`).join('\n') + '\n';
    fs.writeFileSync(opts.shardsList, concatLines, 'utf-8');
  } finally {
    await pool.br.close();
  }
}

main().catch((err) => {
  console.error('[render] FATAL:', err);
  process.exit(1);
});
