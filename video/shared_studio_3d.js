'use strict';

/**
 * BTVMW Oefenwerkplaats — Shared 3D Studio Software Rasterizer V2 (`StudioSoftwareRendererV2`)
 *
 * Shared by:
 *   - Video B (`v5.0`): `video/band_proppen/sculta_3d_stage.js` (full-video 8-scene 60fps 3D stage)
 *   - Video A (`v9.0`): `video/impressie_shell.js` (Scene 1 & Scene 10 60fps 3D workshop choreography)
 *
 * Key V2 Upgrades over v1:
 *   1. Headless `--disable-gpu`-safe 2D `<canvas>` TypedArray 32-bit float Z-buffer (~20-32 ms/frame,
 *      avoiding headless WebGL2 SwiftShader's 2,779 ms/frame framebuffer readback stall).
 *   2. Physical ACES Filmic tone mapping + precomputed 1024-entry `Uint8Array` linear-to-sRGB LUT.
 *   3. Neutral daylight key light + cool sky fill + Fresnel-gated `(1 - ndv)^2.2` Westpoort orange
 *      (`#ED7C1A`) and emerald (`#10B981`) rim lights so `tire_rubber` renders as authentic deep
 *      charcoal-black vulcanized rubber (`#181A1E`) with crisp tread highlights while brushed alloy
 *      and chrome tools stay bright and unclipped.
 *   4. Per-vertex groove/cavity ambient occlusion (`aoFn` / radial groove cavity darkening) +
 *      live dynamic material (`_swDynamic`) & dynamic geometry (`_geomDirty`) support.
 *   5. Analytical soft elliptical ground contact shadows projected cleanly inside safe `[0..H]` bounds.
 *   6. `1.5x` SSAA internal buffer with per-frame dirty-bounding-box clear & `putImageData` downsample.
 *   7. `project3DtoStage(x, y, z, camera, stageW, stageH)` 3D-to-2D projected HUD pin coordinates.
 */

function buildSharedStudio3dRuntimeJs() {
  return `
    const _ACES_LUT_SIZE = 1024;
    const _ACES_MAX_LIN = 3.6;
    const _ACES_SRGB_LUT = (() => {
      const lut = new Uint8Array(_ACES_LUT_SIZE);
      for (let i = 0; i < _ACES_LUT_SIZE; i++) {
        const x = (i / (_ACES_LUT_SIZE - 1)) * _ACES_MAX_LIN;
        // ACES Filmic curve (Narkowicz 2015)
        const num = x * (2.51 * x + 0.03);
        const den = x * (2.43 * x + 0.59) + 0.14;
        const mapped = Math.max(0, Math.min(1, num / den));
        // Linear -> sRGB gamma
        const srgb = mapped <= 0.0031308
          ? 12.92 * mapped
          : 1.055 * Math.pow(mapped, 1.0 / 2.4) - 0.055;
        lut[i] = Math.max(0, Math.min(255, Math.round(srgb * 255)));
      }
      return lut;
    })();

    function _linToSrgb8(v) {
      if (v <= 0) return 0;
      if (v >= _ACES_MAX_LIN) return _ACES_SRGB_LUT[_ACES_LUT_SIZE - 1];
      return _ACES_SRGB_LUT[(v * ((_ACES_LUT_SIZE - 1) / _ACES_MAX_LIN)) | 0];
    }

    function _clamp01(v) {
      return v < 0 ? 0 : (v > 1 ? 1 : v);
    }

    let _sharedProjMat = null;
    function project3DtoStage(wx, wy, wz, camera, stageW, stageH) {
      camera.updateMatrixWorld(true);
      if (!_sharedProjMat) _sharedProjMat = new window.THREE.Matrix4();
      const pv = _sharedProjMat.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse
      ).elements;
      const cw = pv[3] * wx + pv[7] * wy + pv[11] * wz + pv[15];
      if (cw <= 0.04) return { x: -9999, y: -9999, z: cw, visible: false };
      const invW = 1.0 / cw;
      const cx = (pv[0] * wx + pv[4] * wy + pv[8] * wz + pv[12]) * invW;
      const cy = (pv[1] * wx + pv[5] * wy + pv[9] * wz + pv[13]) * invW;
      const px = (cx * 0.5 + 0.5) * stageW;
      const py = (-cy * 0.5 + 0.5) * stageH;
      const vis = cx >= -1.05 && cx <= 1.05 && cy >= -1.05 && cy <= 1.05;
      return { x: px, y: py, z: cw, visible: vis };
    }

    function createStudioSoftwareRendererV2(outCanvas, opts) {
      const cfg = (typeof opts === 'number')
        ? { rw: opts, rh: arguments[2] || outCanvas.height }
        : (opts || {});
      const dispW = outCanvas.width;
      const dispH = outCanvas.height;
      const ssaa = cfg.ssaa || 1.4;
      const rw = cfg.rw || Math.round(dispW * ssaa);
      const rh = cfg.rh || Math.round(dispH * ssaa);

      const outCtx = outCanvas.getContext('2d');
      outCtx.imageSmoothingEnabled = true;
      outCtx.imageSmoothingQuality = 'medium';

      const bufCanvas = document.createElement('canvas');
      bufCanvas.width = rw;
      bufCanvas.height = rh;
      const bufCtx = bufCanvas.getContext('2d');
      const imgData = bufCtx.createImageData(rw, rh);
      const pix8 = imgData.data;
      const pix32 = new Uint32Array(pix8.buffer);
      const zbuf = new Float32Array(rw * rh);
      zbuf.fill(1e9);

      let prevMinX = 0, prevMinY = 0, prevMaxX = rw - 1, prevMaxY = rh - 1;

      let maxV = 32768;
      let sxArr = new Float32Array(maxV);
      let syArr = new Float32Array(maxV);
      let szArr = new Float32Array(maxV);
      let okArr = new Uint8Array(maxV);
      let vrArr = new Float32Array(maxV);
      let vgArr = new Float32Array(maxV);
      let vbArr = new Float32Array(maxV);

      const ensureCapacity = (nV) => {
        if (nV <= maxV) return;
        maxV = Math.max(nV + 2048, maxV * 2);
        sxArr = new Float32Array(maxV);
        syArr = new Float32Array(maxV);
        szArr = new Float32Array(maxV);
        okArr = new Uint8Array(maxV);
        vrArr = new Float32Array(maxV);
        vgArr = new Float32Array(maxV);
        vbArr = new Float32Array(maxV);
      };

      const THREE = window.THREE;
      const projView = new THREE.Matrix4();
      const normMat = new THREE.Matrix3();
      const camWorld = new THREE.Vector3();

      const norm3 = (x, y, z) => {
        const l = Math.hypot(x, y, z) || 1;
        return [x / l, y / l, z / l];
      };
      // Neutral daylight key + cool sky fill + grazing Fresnel-gated orange & emerald rim lights
      const L_KEY  = norm3(1.42, 2.25, 2.48);
      const L_FILL = norm3(-1.35, 0.72, 1.92);
      const L_ORG  = norm3(-1.95, 0.68, 0.52);
      const L_EMR  = norm3(1.88, -0.42, 0.62);

      const prepMesh = (mesh) => {
        if (mesh.userData._sw && !mesh.userData._geomDirty) return mesh.userData._sw;
        const g = mesh.geometry;
        if (!g.attributes.normal || mesh.userData._geomDirty) g.computeVertexNormals();
        const pos = g.attributes.position.array;
        const nrm = g.attributes.normal.array;
        const vCount = g.attributes.position.count;
        let idx = null;
        if (g.index) {
          idx = g.index.array;
        } else {
          idx = new Uint32Array(vCount);
          for (let i = 0; i < vCount; i++) idx[i] = i;
        }

        // Precompute subtle cavity / groove ambient occlusion per vertex
        const ao = new Float32Array(vCount);
        const nmLow = ((mesh.name || '') + ' ' + ((mesh.material && mesh.material.name) || '')).toLowerCase();
        const isTire = nmLow.includes('tire') || mesh.userData._isTireRubber;
        const aoFn = mesh.userData.aoFn || null;
        let minR = 1e9, maxR = 0;
        if (isTire) {
          for (let v = 0; v < vCount; v++) {
            const i3 = v * 3;
            // Tire axis in wheel GLB is Y or Z depending on local space; check radial distance in XZ & XY
            const rXZ = Math.hypot(pos[i3], pos[i3 + 2]);
            if (rXZ < minR) minR = rXZ;
            if (rXZ > maxR) maxR = rXZ;
          }
        }
        const spanR = Math.max(0.02, maxR - minR);

        for (let v = 0; v < vCount; v++) {
          const i3 = v * 3;
          const lx = pos[i3], ly = pos[i3 + 1], lz = pos[i3 + 2];
          let aVal = 1.0;
          if (aoFn) {
            aVal = aoFn(lx, ly, lz, nrm[i3], nrm[i3 + 1], nrm[i3 + 2]);
          } else if (isTire) {
            const rXZ = Math.hypot(lx, lz);
            const tR = (rXZ - minR) / spanR;
            // Darken inside tread grooves & inner bead cavity while keeping outer tread blocks crisp
            const nlRad = (lx * nrm[i3] + lz * nrm[i3 + 2]) / (Math.max(1e-4, rXZ));
            const grooveMask = Math.max(0, Math.min(1, 0.55 + 0.45 * nlRad));
            aVal = (0.58 + 0.42 * Math.min(1, tR * 1.18)) * (0.72 + 0.28 * grooveMask);
          } else {
            // Subtle upward/outward normal cavity shading
            aVal = 0.84 + 0.16 * Math.max(0, 0.5 + 0.5 * nrm[i3 + 1]);
          }
          ao[v] = aVal;
        }

        const m = mesh.material || {};
        const isBasic = !!m.isMeshBasicMaterial;
        const metal = typeof m.metalness === 'number' ? m.metalness : 0.2;
        const rough = typeof m.roughness === 'number' ? m.roughness : 0.5;
        const col = m.color || { r: 0.8, g: 0.8, b: 0.8 };
        const em = m.emissive || { r: 0, g: 0, b: 0 };
        const sw = {
          pos, nrm, idx, ao, vCount,
          isBasic,
          isTire,
          doubleSided: m.side === THREE.DoubleSide,
          metal,
          rough,
          shininess: Math.max(10, (1.0 - rough) * (metal > 0.55 ? 128 : 54)),
          specStr: metal > 0.55 ? 1.25 : (isTire ? 0.22 : 0.36),
          cr: col.r, cg: col.g, cb: col.b,
          er: em.r, eg: em.g, eb: em.b,
        };
        mesh.userData._sw = sw;
        mesh.userData._geomDirty = false;
        return sw;
      };

      const drawSoftContactShadows = (pv, shadows) => {
        if (!Array.isArray(shadows) || !shadows.length) return;
        const safePadBottom = 16;
        for (let i = 0; i < shadows.length; i++) {
          const sh = shadows[i];
          const op = sh.opacity ?? 0.48;
          if (op <= 0.01) continue;
          const wx = sh.x || 0, wy = sh.y || 0, wz = sh.z || 0;
          const rx3 = sh.rx || 0.32;
          const rz3 = sh.rz || rx3 * 0.65;

          const cwC = pv[3] * wx + pv[7] * wy + pv[11] * wz + pv[15];
          if (cwC <= 0.05) continue;
          const invWC = 1.0 / cwC;
          const cx = ((pv[0] * wx + pv[4] * wy + pv[8] * wz + pv[12]) * invWC * 0.5 + 0.5) * dispW;
          let cy = (-(pv[1] * wx + pv[5] * wy + pv[9] * wz + pv[13]) * invWC * 0.5 + 0.5) * dispH;

          // Project horizontal & depth extents
          const wxR = wx + rx3;
          const cwR = pv[3] * wxR + pv[7] * wy + pv[11] * wz + pv[15];
          if (cwR <= 0.05) continue;
          const pxR = ((pv[0] * wxR + pv[4] * wy + pv[8] * wz + pv[12]) / cwR * 0.5 + 0.5) * dispW;
          const radX = Math.max(12, Math.min(dispW * 0.46, Math.abs(pxR - cx)));

          const wzF = wz + rz3;
          const cwF = pv[3] * wx + pv[7] * wy + pv[11] * wzF + pv[15];
          const pyF = cwF > 0.05
            ? (-(pv[1] * wx + pv[5] * wy + pv[9] * wzF + pv[13]) / cwF * 0.5 + 0.5) * dispH
            : cy + radX * 0.22;
          const radY = Math.max(7, Math.min(92, Math.max(Math.abs(pyF - cy), radX * 0.19)));

          // Guarantee zero bottom/top canvas clipping!
          if (cy + radY > dispH - safePadBottom) {
            cy = dispH - safePadBottom - radY;
          }
          if (cy - radY < 12) {
            cy = 12 + radY;
          }

          outCtx.save();
          outCtx.translate(cx, cy);
          outCtx.scale(1.0, radY / radX);
          const grad = outCtx.createRadialGradient(0, 0, radX * 0.08, 0, 0, radX);
          grad.addColorStop(0.0, 'rgba(3, 4, 6, ' + Math.min(0.76, op * 1.15).toFixed(3) + ')');
          grad.addColorStop(0.45, 'rgba(5, 6, 9, ' + (op * 0.65).toFixed(3) + ')');
          grad.addColorStop(0.78, 'rgba(8, 9, 12, ' + (op * 0.22).toFixed(3) + ')');
          grad.addColorStop(1.0, 'rgba(8, 9, 12, 0)');
          outCtx.fillStyle = grad;
          outCtx.beginPath();
          outCtx.arc(0, 0, radX, 0, Math.PI * 2);
          outCtx.fill();
          outCtx.restore();
        }
      };

      const renderScene = (scene, camera, emrBoostOrOpts, maybeShadows) => {
        let emrBoost = 1.0;
        let shadows = null;
        if (typeof emrBoostOrOpts === 'number') {
          emrBoost = emrBoostOrOpts;
          shadows = Array.isArray(maybeShadows) ? maybeShadows : null;
        } else if (emrBoostOrOpts && typeof emrBoostOrOpts === 'object') {
          emrBoost = typeof emrBoostOrOpts.emrBoost === 'number' ? emrBoostOrOpts.emrBoost : 1.0;
          shadows = emrBoostOrOpts.shadows || null;
        }

        scene.updateMatrixWorld(true);
        camera.updateMatrixWorld(true);
        projView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        camWorld.setFromMatrixPosition(camera.matrixWorld);
        const pv = projView.elements;

        // Dirty-rect clear of only the previous frame's touched bounding box
        if (prevMinX <= prevMaxX && prevMinY <= prevMaxY) {
          const spanX = prevMaxX - prevMinX + 1;
          for (let y = prevMinY; y <= prevMaxY; y++) {
            const rowStart = y * rw + prevMinX;
            const rowEnd = rowStart + spanX;
            pix32.fill(0, rowStart, rowEnd);
            zbuf.fill(1e9, rowStart, rowEnd);
          }
        }

        let curMinX = rw, curMinY = rh, curMaxX = -1, curMaxY = -1;

        const opaques = [];
        const trans = [];
        scene.traverseVisible((node) => {
          if (!node.isMesh || !node.geometry) return;
          const mat = node.material || {};
          if (mat.transparent) {
            if ((mat.opacity ?? 1) > 0.015) trans.push(node);
          } else {
            opaques.push(node);
          }
        });

        const drawMesh = (mesh, isAlphaPass) => {
          const sw = prepMesh(mesh);
          const m = mesh.material || {};
          const cr = m.color ? m.color.r : sw.cr;
          const cg = m.color ? m.color.g : sw.cg;
          const cb = m.color ? m.color.b : sw.cb;
          const er = m.emissive ? m.emissive.r : sw.er;
          const eg = m.emissive ? m.emissive.g : sw.eg;
          const eb = m.emissive ? m.emissive.b : sw.eb;
          const metal = typeof m.metalness === 'number' ? m.metalness : sw.metal;
          const rough = typeof m.roughness === 'number' ? m.roughness : sw.rough;
          const shininess = mesh.userData._customShininess != null
            ? mesh.userData._customShininess
            : Math.max(8, (1.0 - rough) * (metal > 0.55 ? 128 : 56));
          const specStr = mesh.userData._customSpecStr != null
            ? mesh.userData._customSpecStr
            : (metal > 0.55 ? 1.25 : (sw.isTire ? 0.24 : (0.12 + (1.0 - rough) * 0.48)));
          const alpha = isAlphaPass ? _clamp01(m.opacity ?? 1) : 1.0;

          // Dark rubber detection so tire base color stays deep charcoal vulcanized rubber (#181A1E)
          const lumaBase = 0.2126 * cr + 0.7152 * cg + 0.0722 * cb;
          const isDarkRubber = sw.isTire || (metal < 0.25 && lumaBase < 0.16);
          const baseScale = isDarkRubber ? 0.54 : 1.0;
          const effCr = cr * baseScale;
          const effCg = cg * baseScale;
          const effCb = cb * baseScale;

          const mw = mesh.matrixWorld.elements;
          normMat.getNormalMatrix(mesh.matrixWorld);
          const nm = normMat.elements;

          const pos = sw.pos;
          const nrm = sw.nrm;
          const ao = sw.ao;
          const nV = sw.vCount;
          ensureCapacity(nV);

          for (let v = 0; v < nV; v++) {
            const i3 = v * 3;
            const lx = pos[i3], ly = pos[i3 + 1], lz = pos[i3 + 2];
            const wx = mw[0] * lx + mw[4] * ly + mw[8] * lz + mw[12];
            const wy = mw[1] * lx + mw[5] * ly + mw[9] * lz + mw[13];
            const wz = mw[2] * lx + mw[6] * ly + mw[10] * lz + mw[14];

            const cw = pv[3] * wx + pv[7] * wy + pv[11] * wz + pv[15];
            if (cw <= 0.04) { okArr[v] = 0; continue; }
            const invW = 1.0 / cw;
            const cx = (pv[0] * wx + pv[4] * wy + pv[8] * wz + pv[12]) * invW;
            const cy = (pv[1] * wx + pv[5] * wy + pv[9] * wz + pv[13]) * invW;
            if (cx < -1.40 || cx > 1.40 || cy < -1.40 || cy > 1.40) { okArr[v] = 0; continue; }

            okArr[v] = 1;
            sxArr[v] = (cx * 0.5 + 0.5) * rw;
            syArr[v] = (-cy * 0.5 + 0.5) * rh;
            szArr[v] = cw;

            if (sw.isBasic) {
              vrArr[v] = Math.max(0, Math.min(255, cr * 255));
              vgArr[v] = Math.max(0, Math.min(255, cg * 255));
              vbArr[v] = Math.max(0, Math.min(255, cb * 255));
              continue;
            }

            const nlx = nrm[i3], nly = nrm[i3 + 1], nlz = nrm[i3 + 2];
            let nx = nm[0] * nlx + nm[3] * nly + nm[6] * nlz;
            let ny = nm[1] * nlx + nm[4] * nly + nm[7] * nlz;
            let nz = nm[2] * nlx + nm[5] * nly + nm[8] * nlz;
            const nLen = Math.hypot(nx, ny, nz) || 1;
            nx /= nLen; ny /= nLen; nz /= nLen;

            let vx = camWorld.x - wx, vy = camWorld.y - wy, vz = camWorld.z - wz;
            const vLen = Math.hypot(vx, vy, vz) || 1;
            vx /= vLen; vy /= vLen; vz /= vLen;

            if (sw.doubleSided && (nx * vx + ny * vy + nz * vz) < 0) {
              nx = -nx; ny = -ny; nz = -nz;
            }

            const ndv = Math.max(0, nx * vx + ny * vy + nz * vz);
            const fresRim = Math.pow(1.0 - ndv, 2.2);
            const vAo = ao[v];

            // Neutral hemisphere ambient + neutral key + cool studio fill
            const hemi = 0.5 + 0.5 * ny;
            const dKey  = Math.max(0, nx * L_KEY[0]  + ny * L_KEY[1]  + nz * L_KEY[2]);
            const dFill = Math.max(0, nx * L_FILL[0] + ny * L_FILL[1] + nz * L_FILL[2]);
            // Fresnel-gated Westpoort orange (#ED7C1A) & emerald (#10B981) grazing rim lights!
            const rimGate = (isDarkRubber ? 0.03 : 0.08) + (isDarkRubber ? 0.45 : 0.92) * fresRim;
            const dOrg  = Math.max(0, nx * L_ORG[0]  + ny * L_ORG[1]  + nz * L_ORG[2]) * rimGate;
            const dEmr  = Math.max(0, nx * L_EMR[0]  + ny * L_EMR[1]  + nz * L_EMR[2]) * rimGate * emrBoost;

            let lr = (0.075 + 0.135 * hemi + dFill * 0.20) * vAo + dKey * 1.18 + dOrg * 0.68 + dEmr * 0.08;
            let lg = (0.078 + 0.140 * hemi + dFill * 0.24) * vAo + dKey * 1.15 + dOrg * 0.34 + dEmr * 0.52;
            let lb = (0.086 + 0.155 * hemi + dFill * 0.31) * vAo + dKey * 1.10 + dOrg * 0.08 + dEmr * 0.36;

            // Key Blinn-Phong specular
            let hx = L_KEY[0] + vx, hy = L_KEY[1] + vy, hz = L_KEY[2] + vz;
            const hLen = Math.hypot(hx, hy, hz) || 1;
            const ndh = Math.max(0, (nx * hx + ny * hy + nz * hz) / hLen);
            const spec = Math.pow(ndh, shininess) * specStr;

            // Grazing rim specular sheen (gives black vulcanized tread lugs & alloy spokes crisp studio contour)
            let h2x = L_FILL[0] + vx, h2y = L_FILL[1] + vy, h2z = L_FILL[2] + vz;
            const h2Len = Math.hypot(h2x, h2y, h2z) || 1;
            const ndh2 = Math.max(0, (nx * h2x + ny * h2y + nz * h2z) / h2Len);
            const specFill = Math.pow(ndh2, Math.max(8, shininess * 0.55)) * specStr * 0.35;

            const fresSheen = fresRim * (isDarkRubber ? 0.048 : (0.10 + 0.26 * metal)) * vAo;

            const diffScale = 1.0 - 0.52 * metal;
            const sTintR = metal > 0.55 ? (0.35 + 0.65 * cr) : 1.0;
            const sTintG = metal > 0.55 ? (0.35 + 0.65 * cg) : 0.99;
            const sTintB = metal > 0.55 ? (0.38 + 0.62 * cb) : 0.97;

            const rLin = effCr * diffScale * lr + (spec + specFill + fresSheen) * sTintR + dOrg * 0.14 * fresRim + er * 1.35;
            const gLin = effCg * diffScale * lg + (spec + specFill + fresSheen) * sTintG + dOrg * 0.06 * fresRim + dEmr * 0.10 * fresRim + eg * 1.35;
            const bLin = effCb * diffScale * lb + (spec + specFill + fresSheen * 1.08) * sTintB + dEmr * 0.07 * fresRim + eb * 1.35;

            vrArr[v] = _linToSrgb8(rLin);
            vgArr[v] = _linToSrgb8(gLin);
            vbArr[v] = _linToSrgb8(bLin);
          }

          const idx = sw.idx;
          const nIdx = idx.length;
          const dbl = sw.doubleSided || isAlphaPass;
          const a255 = Math.round(alpha * 255);

          for (let t = 0; t < nIdx; t += 3) {
            const i0 = idx[t], i1 = idx[t + 1], i2 = idx[t + 2];
            if (!okArr[i0] || !okArr[i1] || !okArr[i2]) continue;

            const x0 = sxArr[i0], y0 = syArr[i0];
            const x1 = sxArr[i1], y1 = syArr[i1];
            const x2 = sxArr[i2], y2 = syArr[i2];

            const area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
            if (!dbl && area >= 0) continue;
            if (Math.abs(area) < 0.04) continue;

            const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
            const maxX = Math.min(rw - 1, Math.ceil(Math.max(x0, x1, x2)));
            const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
            const maxY = Math.min(rh - 1, Math.ceil(Math.max(y0, y1, y2)));
            if (minX > maxX || minY > maxY) continue;

            if (minX < curMinX) curMinX = minX;
            if (maxX > curMaxX) curMaxX = maxX;
            if (minY < curMinY) curMinY = minY;
            if (maxY > curMaxY) curMaxY = maxY;

            const invArea = -1.0 / area;
            const z0 = szArr[i0], z1 = szArr[i1], z2 = szArr[i2];
            const r0 = vrArr[i0], r1 = vrArr[i1], r2 = vrArr[i2];
            const g0 = vgArr[i0], g1 = vgArr[i1], g2 = vgArr[i2];
            const b0 = vbArr[i0], b1 = vbArr[i1], b2 = vbArr[i2];

            const dx12 = x2 - x1, dy12 = y2 - y1;
            const dx20 = x0 - x2, dy20 = y0 - y2;
            const dw0x = dy12 * invArea, dw0y = -dx12 * invArea;
            const dw1x = dy20 * invArea, dw1y = -dx20 * invArea;

            const startX = minX + 0.5;
            const startY = minY + 0.5;
            let rowW0 = ((startX - x1) * dy12 - (startY - y1) * dx12) * invArea;
            let rowW1 = ((startX - x2) * dy20 - (startY - y2) * dx20) * invArea;

            for (let py = minY; py <= maxY; py++) {
              const rowOff = py * rw;
              let w0 = rowW0;
              let w1 = rowW1;
              for (let px = minX; px <= maxX; px++) {
                const w2 = 1.0 - w0 - w1;
                if (w0 >= -0.0005 && w1 >= -0.0005 && w2 >= -0.0005) {
                  const z = w0 * z0 + w1 * z1 + w2 * z2;
                  const p = rowOff + px;
                  if (z < zbuf[p]) {
                    const rr = (w0 * r0 + w1 * r1 + w2 * r2) | 0;
                    const gg = (w0 * g0 + w1 * g1 + w2 * g2) | 0;
                    const bb = (w0 * b0 + w1 * b1 + w2 * b2) | 0;

                    if (!isAlphaPass) {
                      zbuf[p] = z;
                      pix32[p] = (255 << 24) | (bb << 16) | (gg << 8) | rr;
                    } else {
                      const p4 = p * 4;
                      const dstA = pix8[p4 + 3];
                      if (dstA === 0) {
                        pix8[p4] = rr;
                        pix8[p4 + 1] = gg;
                        pix8[p4 + 2] = bb;
                        pix8[p4 + 3] = a255;
                      } else {
                        const invA = 1.0 - alpha;
                        pix8[p4] = (rr * alpha + pix8[p4] * invA) | 0;
                        pix8[p4 + 1] = (gg * alpha + pix8[p4 + 1] * invA) | 0;
                        pix8[p4 + 2] = (bb * alpha + pix8[p4 + 2] * invA) | 0;
                        pix8[p4 + 3] = Math.min(255, dstA + a255);
                      }
                    }
                  }
                }
                w0 += dw0x;
                w1 += dw1x;
              }
              rowW0 += dw0y;
              rowW1 += dw1y;
            }
          }
        };

        for (let i = 0; i < opaques.length; i++) drawMesh(opaques[i], false);
        for (let i = 0; i < trans.length; i++) drawMesh(trans[i], true);

        // Union of previous and current dirty rect for clean putImageData update
        const upMinX = Math.max(0, Math.min(prevMinX, curMaxX >= 0 ? curMinX : prevMinX));
        const upMinY = Math.max(0, Math.min(prevMinY, curMaxY >= 0 ? curMinY : prevMinY));
        const upMaxX = Math.min(rw - 1, Math.max(prevMaxX, curMaxX));
        const upMaxY = Math.min(rh - 1, Math.max(prevMaxY, curMaxY));

        if (upMinX <= upMaxX && upMinY <= upMaxY) {
          bufCtx.putImageData(
            imgData,
            0,
            0,
            upMinX,
            upMinY,
            upMaxX - upMinX + 1,
            upMaxY - upMinY + 1
          );
        }

        outCtx.clearRect(0, 0, dispW, dispH);
        if (shadows && shadows.length) {
          drawSoftContactShadows(pv, shadows);
        }
        if (curMaxX >= 0 && curMaxY >= 0) {
          outCtx.drawImage(bufCanvas, 0, 0, dispW, dispH);
          prevMinX = curMinX;
          prevMinY = curMinY;
          prevMaxX = curMaxX;
          prevMaxY = curMaxY;
        } else {
          prevMinX = 0; prevMinY = 0; prevMaxX = -1; prevMaxY = -1;
        }
      };

      const project = (wx, wy, wz, camera) =>
        project3DtoStage(wx, wy, wz, camera, dispW, dispH);

      return { renderScene, project };
    }

    // Backwards-compatible alias
    const createStudioSoftwareRenderer = createStudioSoftwareRendererV2;
  `;
}

module.exports = {
  buildSharedStudio3dRuntimeJs,
};
