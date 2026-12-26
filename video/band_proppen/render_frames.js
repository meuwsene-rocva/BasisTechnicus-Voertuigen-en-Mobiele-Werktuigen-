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
  // all 20 cues + progressive caption chunks, and every sub-beat & peak tool-stroke checkpoint.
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
    rawPoints.push({ label: `sc${sc.scene}_mid`, t: 0.5 * (sc.startSec + sc.endSec), scene: sc.scene });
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
  const subBeats = [
    9.50,
    13.00, 14.00, 15.60, 17.60, 19.20, 27.50,
    33.80, 34.80, 38.60, 39.20, 42.70, 44.50, 47.967, 50.00,
    54.40, 55.00, 55.50, 61.50,
    66.50, 66.80, 72.00,
    75.60, 77.20, 82.50, 88.00, 90.80,
    95.20, 96.30, 103.50,
    105.50, 112.50,
  ];
  for (const sb of subBeats) {
    if (sb <= totalDur) {
      rawPoints.push({ label: `subbeat_${sb.toFixed(3)}s`, t: sb, scene: sceneForT(sb) });
    }
  }

  rawPoints.sort((a, b) => a.t - b.t);
  const samplePoints = [];
  for (const pt of rawPoints) {
    if (!samplePoints.length || Math.abs(pt.t - samplePoints[samplePoints.length - 1].t) >= 0.004) {
      const fi = Math.min(timeline.totalFrames - 1, Math.max(0, Math.round(pt.t * timeline.fps)));
      samplePoints.push({ ...pt, fi });
    }
  }
  if (samplePoints.length < 700) {
    throw new Error(`Expected >= 700 audit timestamps, got ${samplePoints.length}`);
  }

  const BATCH_SIZE = 200;
  for (let bStart = 0; bStart < samplePoints.length; bStart += BATCH_SIZE) {
    const batch = samplePoints.slice(bStart, bStart + BATCH_SIZE);
    const failure = await page.evaluate((pts) => {
      const TOOL_ACTOR_IDS = [
        'sc1-screw-grp', 'sc1-hiss-lines',
        's2-traffic-car', 's2-vest-inside', 's2-hazards', 's2-berm-person', 's2-triangle',
        's2-soap-bubbles', 's2-flex-left', 's2-flex-right',
        's3-air-escape', 's3-bubbles', 's3-screw', 's3-pliers', 's3-reamer', 's3-veter-pushed', 's3-needle',
        's3-bad-13', 's3-bad-33', 's3-bad-twist',
        's4-excess-tails', 's4-knife', 's4-leakfree', 's4-gauge-needle',
        's5-chalk-tool', 's5-core-tool',
        's6-wet-gloss', 's6-drill', 's6-buffer', 's6-clean-tools', 's6-gas-blisters',
        's7-combiprop', 's7-trapped-air', 's7-roller', 's7-roll-arrows', 's7-spin-wheel',
      ];

      const BEAT_GROUPS = [
        's2-beat-road', 's2-beat-zones',
        's5-beat-wheel', 's5-beat-split',
        's7-beat-combi', 's7-beat-finish',
      ];

      const isSvgNodeVisible = (elNode) => {
        let cur = elNode;
        while (cur && cur !== document.body) {
          const st = window.getComputedStyle(cur);
          if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) < 0.02) {
            return false;
          }
          const opAttr = cur.getAttribute && cur.getAttribute('opacity');
          if (opAttr !== null && parseFloat(opAttr) < 0.02) {
            return false;
          }
          cur = cur.parentElement;
        }
        return true;
      };

      const isDisplayed = (elNode) => !!elNode && window.getComputedStyle(elNode).display !== 'none';

      const getBeatRoot = (elNode) => {
        let cur = elNode;
        while (cur && cur.tagName && cur.tagName.toLowerCase() !== 'svg') {
          if (cur.id && BEAT_GROUPS.includes(cur.id)) return cur;
          cur = cur.parentElement;
        }
        return cur;
      };

      const rectOverlap = (a, b) => {
        const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        return { ox, oy, hit: ox > 0.4 && oy > 0.4 };
      };

      const describeEl = (elNode) => {
        if (!elNode) return 'null';
        const tag = elNode.tagName.toLowerCase();
        if (elNode.id) return `${tag}#${elNode.id}`;
        let cur = elNode.parentElement;
        while (cur && cur.tagName && cur.tagName.toLowerCase() !== 'svg') {
          if (cur.id) return `${tag}(in #${cur.id})`;
          cur = cur.parentElement;
        }
        return tag;
      };

      const selectors = [
        '#top-bar',
        '#main-stage',
        '#studio-sub',
        '#sub-text',
        '#chap-bar',
        '.scene-pane',
        '.stage-full',
        '.chap-seg',
        '.sc8-col',
        '.sc8-golden',
        '.sc8-cta',
        '.sc1-tele-box',
        '.sc1-pod',
        '.sc1-part-card',
      ];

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

        // Active scene(s) identification (1 steady-state pane, or 2 simultaneous panes during YouTube speed-slash / dolly transition)
        const visPanes = [];
        for (let s = 1; s <= 8; s++) {
          const pane = document.getElementById('sc-' + s);
          if (pane && window.getComputedStyle(pane).display !== 'none') {
            visPanes.push(pane);
          }
        }
        const inSceneTransition = visPanes.length > 1;
        const activePane = visPanes[visPanes.length - 1] || null;

        // Strict +1px scroll overflow check on all visible containers and overflow:hidden boxes
        for (const sel of selectors) {
          for (const node of document.querySelectorAll(sel)) {
            const st = window.getComputedStyle(node);
            if (st.display === 'none' || st.visibility === 'hidden') continue;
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

        // Explicit progressive caption chunk & active #ED7C1A underline (>= 2.0px clearance) assertion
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

        if (activePane && !inSceneTransition) {
          if (activePane.id === 'sc-1') {
            const act1 = document.getElementById('sc1-act1-hud');
            const act2 = document.getElementById('sc1-act2-hud');
            if (act1 && isDisplayed(act1)) {
              const leftCol = act1.querySelector('.sc1-left-col');
              if (leftCol) {
                const kids = Array.from(leftCol.children);
                for (let k = 0; k + 1 < kids.length; k++) {
                  const b1 = kids[k].getBoundingClientRect();
                  const b2 = kids[k + 1].getBoundingClientRect();
                  if (b1.bottom > b2.top + 0.6) {
                    errs.push(`Scene 1 Act1 block overlap between child ${k} and ${k + 1}: ${b1.bottom} > ${b2.top}`);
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
          if (activePane.id === 'sc-8') {
            const kids = Array.from(activePane.querySelector('.sc8-wrap').children);
            for (let k = 0; k + 1 < kids.length; k++) {
              const b1 = kids[k].getBoundingClientRect();
              const b2 = kids[k + 1].getBoundingClientRect();
              if (b1.bottom > b2.top + 0.6) {
                errs.push(`Scene 8 block overlap between child ${k} and ${k + 1}: ${b1.bottom} > ${b2.top}`);
              }
            }
            const colA = document.getElementById('sc8-col-a');
            const colB = document.getElementById('sc8-col-b');
            if (colA && colB) {
              const ra = colA.getBoundingClientRect();
              const rb = colB.getBoundingClientRect();
              if (ra.right > rb.left + 0.6) {
                errs.push(`Scene 8 columns overlap: ${ra.right} > ${rb.left}`);
              }
            }
          }
        }

        // 2. Automated SVG <text>-inside-own-pill-<rect> padding check (>=10px H, >=3px V across stage SVGs),
        //    SVG Z-Order Paint-Occlusion Check (DOM paint order + elementsFromPoint), and
        //    Animated Tool/Actor Group vs Callout Pill/Text Non-Collision Check!
        const inCrossDissolve =
          inSceneTransition ||
          (isDisplayed(document.getElementById('s2-beat-road')) && isDisplayed(document.getElementById('s2-beat-zones'))) ||
          (isDisplayed(document.getElementById('s5-beat-wheel')) && isDisplayed(document.getElementById('s5-beat-split'))) ||
          (isDisplayed(document.getElementById('s7-beat-combi')) && isDisplayed(document.getElementById('s7-beat-finish')));

        for (const svgEl of (inCrossDissolve ? [] : document.querySelectorAll('svg'))) {
          if (!isSvgNodeVisible(svgEl)) continue;
          const svgRect = svgEl.getBoundingClientRect();
          if (svgRect.width <= 0 || svgRect.height <= 0) continue;
          const isIconOrLogo = svgEl.classList.contains('tool-svg') || svgRect.height <= 90;
          const isMiniDiagram = !isIconOrLogo && svgRect.height < 200;

          const visTexts = [];
          const pillRectMap = new Map();

          for (const txt of svgEl.querySelectorAll('text')) {
            if (!isSvgNodeVisible(txt)) continue;
            const textRect = txt.getBoundingClientRect();
            if (textRect.width <= 0 || textRect.height <= 0) continue;

            if (
              textRect.left < svgRect.left - 0.5 ||
              textRect.right > svgRect.right + 0.5 ||
              textRect.top < svgRect.top - 0.5 ||
              textRect.bottom > svgRect.bottom + 0.5
            ) {
              errs.push(`SVG <text> "${txt.textContent.trim()}" overflows owning <svg> bounds`);
            }

            if (isIconOrLogo) continue;

            let ownPillEl = null;
            let ownPillBox = null;
            const parent = txt.parentElement;
            if (parent) {
              const tcx = 0.5 * (textRect.left + textRect.right);
              const tcy = 0.5 * (textRect.top + textRect.bottom);
              for (const rNode of parent.querySelectorAll(':scope > rect')) {
                if (!isSvgNodeVisible(rNode)) continue;
                const rb = rNode.getBoundingClientRect();
                if (rb.width <= 0 || rb.height <= 0) continue;
                if (rb.width <= 660 && rb.height < 110) {
                  if (tcx >= rb.left && tcx <= rb.right && tcy >= rb.top && tcy <= rb.bottom) {
                    if (!ownPillBox || rb.width * rb.height < ownPillBox.width * ownPillBox.height) {
                      ownPillEl = rNode;
                      ownPillBox = rb;
                    }
                  }
                }
              }
            }

            if (ownPillEl && ownPillBox) {
              const padH = Math.min(textRect.left - ownPillBox.left, ownPillBox.right - textRect.right);
              const padV = Math.min(textRect.top - ownPillBox.top, ownPillBox.bottom - textRect.bottom);
              const minReqH = isMiniDiagram ? 6.0 : 10.0;
              const minReqV = isMiniDiagram ? 2.5 : 3.0;
              if (padH < minReqH || padV < minReqV) {
                errs.push(
                  `SVG pill internal padding violation on "${txt.textContent.trim()}": ` +
                  `padH=${padH.toFixed(2)}px (min ${minReqH}px), padV=${padV.toFixed(2)}px (min ${minReqV}px)`
                );
              }
              if (!pillRectMap.has(ownPillEl)) {
                pillRectMap.set(ownPillEl, {
                  el: ownPillEl,
                  box: ownPillBox,
                  texts: [],
                  beat: getBeatRoot(ownPillEl),
                });
              }
              pillRectMap.get(ownPillEl).texts.push(txt);
            }

            visTexts.push({
              el: txt,
              box: textRect,
              label: txt.textContent.trim(),
              ownPillEl,
              beat: getBeatRoot(txt),
            });
          }

          if (isIconOrLogo) continue;

          const visPills = Array.from(pillRectMap.values());
          const visPrims = [];
          for (const prim of svgEl.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line, use, image')) {
            if (!isSvgNodeVisible(prim)) continue;
            const pb = prim.getBoundingClientRect();
            if (pb.width <= 0 || pb.height <= 0) continue;
            visPrims.push({ el: prim, box: pb, beat: getBeatRoot(prim) });
          }

          // 2A. Z-Order Paint-Occlusion on every visible <text>
          for (const vt of visTexts) {
            for (const vp of visPrims) {
              if (vp.beat !== vt.beat) continue;
              if (!(vt.el.compareDocumentPosition(vp.el) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
              const ov = rectOverlap(vt.box, vp.box);
              if (ov.hit) {
                errs.push(
                  `SVG z-order occlusion over <text> "${vt.label}" by ${describeEl(vp.el)} ` +
                  `(${ov.ox.toFixed(1)}x${ov.oy.toFixed(1)}px)`
                );
              }
            }
            if (!inCrossDissolve && vt.box.width >= 6 && vt.box.height >= 6) {
              const tSamplePts = [
                [0.5, 0.5],
                [0.15, 0.5],
                [0.85, 0.5],
                [0.5, 0.25],
                [0.5, 0.75],
              ];
              for (const [fx, fy] of tSamplePts) {
                const sx = vt.box.left + vt.box.width * fx;
                const sy = vt.box.top + vt.box.height * fy;
                const stack = document.elementsFromPoint(sx, sy);
                for (const hitEl of stack) {
                  if (hitEl === vt.el || vt.el.contains(hitEl)) break;
                  if (!svgEl.contains(hitEl)) continue;
                  errs.push(
                    `elementsFromPoint(${sx.toFixed(0)},${sy.toFixed(0)}) occlusion over <text> "${vt.label}" by ${describeEl(hitEl)}`
                  );
                  break;
                }
              }
            }
          }

          // 2B. Z-Order Paint-Occlusion on every visible callout pill <rect>
          for (const pill of visPills) {
            const pillLabel = pill.texts.map((tEl) => tEl.textContent.trim()).join(' / ');
            for (const vp of visPrims) {
              if (vp.el === pill.el || vp.beat !== pill.beat) continue;
              if (!(pill.el.compareDocumentPosition(vp.el) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
              const ov = rectOverlap(pill.box, vp.box);
              if (!ov.hit) continue;
              const isAnchoredPointerLine =
                vp.el.tagName.toLowerCase() === 'line' &&
                vp.el.getAttribute('stroke-dasharray') !== null &&
                Math.min(ov.ox, ov.oy) <= 3.0;
              if (isAnchoredPointerLine) continue;
              errs.push(
                `SVG z-order occlusion over pill "${pillLabel}" by ${describeEl(vp.el)} ` +
                `(${ov.ox.toFixed(1)}x${ov.oy.toFixed(1)}px)`
              );
            }
            if (!inCrossDissolve && pill.box.width >= 10 && pill.box.height >= 10) {
              const rxAttr = parseFloat(pill.el.getAttribute('rx') || pill.el.getAttribute('ry') || '0') || 0;
              const scaleX = pill.box.width / Math.max(1, parseFloat(pill.el.getAttribute('width') || pill.box.width));
              const rxPx = rxAttr * scaleX;
              const capInset = Math.min(pill.box.width * 0.40, Math.max(4, rxPx + 2.5));
              const edgeY = Math.min(3.5, pill.box.height * 0.22);
              const endX = Math.min(3.5, pill.box.width * 0.20);
              const cx = 0.5 * (pill.box.left + pill.box.right);
              const cy = 0.5 * (pill.box.top + pill.box.bottom);
              const pSamplePts = [
                [cx, cy],
                [pill.box.left + endX, cy],
                [pill.box.right - endX, cy],
                [pill.box.left + capInset, pill.box.top + edgeY],
                [cx, pill.box.top + edgeY],
                [pill.box.right - capInset, pill.box.top + edgeY],
                [pill.box.left + capInset, pill.box.bottom - edgeY],
                [cx, pill.box.bottom - edgeY],
                [pill.box.right - capInset, pill.box.bottom - edgeY],
              ];
              for (const [sx, sy] of pSamplePts) {
                const stack = document.elementsFromPoint(sx, sy);
                for (const hitEl of stack) {
                  if (hitEl === pill.el) break;
                  if (pill.texts.some((tEl) => hitEl === tEl || tEl.contains(hitEl))) continue;
                  if (!svgEl.contains(hitEl)) continue;
                  const isAnchoredLine =
                    hitEl.tagName.toLowerCase() === 'line' && hitEl.getAttribute('stroke-dasharray') !== null;
                  if (isAnchoredLine) continue;
                  errs.push(
                    `elementsFromPoint(${sx.toFixed(0)},${sy.toFixed(0)}) occlusion over pill "${pillLabel}" by ${describeEl(hitEl)}`
                  );
                  break;
                }
              }
            }
          }

          // 3. Animated Tool/Actor Group vs Callout Pill/Text Non-Collision Check (even behind a pill!)
          for (const tid of TOOL_ACTOR_IDS) {
            const toolEl = document.getElementById(tid);
            if (!toolEl || !svgEl.contains(toolEl) || !isSvgNodeVisible(toolEl)) continue;
            const toolBeat = getBeatRoot(toolEl);
            const toolBox = toolEl.getBoundingClientRect();
            if (toolBox.width <= 0 || toolBox.height <= 0) continue;

            for (const pill of visPills) {
              if (pill.beat !== toolBeat) continue;
              if (toolEl.contains(pill.el) || pill.el.contains(toolEl)) continue;
              const ov = rectOverlap(toolBox, pill.box);
              if (ov.hit) {
                const pillLabel = pill.texts.map((tEl) => tEl.textContent.trim()).join(' / ');
                errs.push(
                  `Animated group #${tid} collides with callout pill "${pillLabel}" ` +
                  `(${ov.ox.toFixed(1)}x${ov.oy.toFixed(1)}px)`
                );
              }
            }
            for (const vt of visTexts) {
              if (vt.beat !== toolBeat) continue;
              if (toolEl.contains(vt.el)) continue;
              const ov = rectOverlap(toolBox, vt.box);
              if (ov.hit) {
                errs.push(
                  `Animated group #${tid} collides with <text> "${vt.label}" ` +
                  `(${ov.ox.toFixed(1)}x${ov.oy.toFixed(1)}px)`
                );
              }
            }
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
    `(0% overflow, 0% SVG pill spill, 0% underline clip, 0% SVG z-order occlusion, 0% tool-vs-pill collision, 0 URLs).`
  );

  if (previewDir) {
    fs.mkdirSync(previewDir, { recursive: true });
    const c = (id) => timeline.cues.find((x) => x.id === id);
    const previews = [
      { name: '00a_sc1_3d_wheel_rollin.png', t: 1.15 },
      { name: '00b_sc1_3d_macro_screw_scan.png', t: 3.65 },
      { name: '01_sc1_3d_split_tools.png', t: c('s1_c2').startSec + 2.3 },
      { name: '01b_yt_slash_transition_fase1.png', t: timeline.scenes[1].startSec },
      { name: '02_sc2_0A_nweg_80kmh.png', t: c('s2_c2').startSec + 1.2 },
      { name: '03_sc2_0B_flex_zones.png', t: c('s2_c3').startSec + 2.0 },
      { name: '04_sc3_A1_zeepsop_tang.png', t: c('s3_c1').startSec + 2.0 },
      { name: '05_sc3_A2_ruimer_3x.png', t: c('s3_c2').startSec + 1.8 },
      { name: '06_sc3_A3_veter_2_3.png', t: c('s3_c3').endSec - 0.3 },
      { name: '07_sc3_A4_borglus_twist.png', t: c('s3_c4').endSec - 0.5 },
      { name: '08_sc4_A5_mes_3_4mm.png', t: c('s4_c1').startSec + 1.6 },
      { name: '09_sc4_A6_23bar_xray_roest.png', t: c('s4_c2').endSec - 0.6 },
      { name: '09b_yt_slash_transition_fase3.png', t: timeline.scenes[4].startSec },
      { name: '10_sc5_B1_wisselmachine_0bar.png', t: c('s5_c1').endSec - 0.4 },
      { name: '11_sc5_B2_spreider_50_50.png', t: c('s5_c2').startSec + 2.0 },
      { name: '12_sc6_B3_ruwschijf_lagetoeren.png', t: c('s6_c1').endSec - 0.5 },
      { name: '13_sc6_B4_valkuilen_voorreiniger.png', t: c('s6_c2').startSec + 2.0 },
      { name: '14_sc6_B5a_mat_gasblaren.png', t: c('s6_c3').startSec + 1.6 },
      { name: '15_sc7_B5b_combiprop_roller.png', t: c('s7_c1').startSec + 2.4 },
      { name: '16_sc7_B6a_toprow_spotlight.png', t: c('s7_c2').startSec + 1.4 },
      { name: '17_sc7_B6b_botrow_0g_balans.png', t: c('s7_c3').endSec - 0.4 },
      { name: '18_sc8_samenvatting_cta.png', t: c('s8_c1').startSec + 2.0 },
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
  const heroB64 = fs.readFileSync(HERO_PATH).toString('base64');
  const heroDataUri = `data:image/webp;base64,${heroB64}`;
  const html = buildStageHtml(timeline, heroDataUri);

  const scultaDir = path.join(__dirname, 'sculta');
  const scultaCache = new Map();
  for (const fn of ['three_sculta_runtime.min.js', 'wheel_puncture.glb', 'tool_noodprop.glb', 'tool_combiprop.glb']) {
    const fp = path.join(scultaDir, fn);
    if (!fs.existsSync(fp)) throw new Error(`Missing required Sculta 3D asset: ${fp}`);
    scultaCache.set(fn, fs.readFileSync(fp));
  }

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
      const ctype = base.endsWith('.js') ? 'application/javascript' : 'model/gltf-binary';
      await route.fulfill({
        status: 200,
        contentType: ctype,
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
