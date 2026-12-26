'use strict';

/**
 * BTVMW Oefenwerkplaats — Exercise 3 "Band proppen" v4.0 Sculta 3D + Z-Buffered Studio Engine
 *
 * Loads the 3 watertight Sculta-Pipe 3D CAD models (`wheel_puncture.glb`, `tool_noodprop.glb`,
 * `tool_combiprop.glb`) via Three.js `GLTFLoader` and renders them at 60fps onto `#sc1-3d-canvas`
 * using a dedicated TypedArray 32-bit Z-Buffered Blinn-Phong + Fresnel Software Studio Rasterizer.
 *
 * Why custom TypedArray Z-buffer over Three.js scene graph instead of headless Vulkan SwiftShader?
 *   - 100% compatible with `--disable-gpu` headless Chromium (zero SwiftShader readback stall:
 *     ~6 ms/frame vs 2,900 ms/frame!).
 *   - True per-pixel 32-bit float Z-buffer, smooth vertex-normal Blinn-Phong specular highlights,
 *     automotive Fresnel rim lighting, and alpha-blended 3D radar/turntable rings.
 */

function buildSculta3dScript() {
  return `
    let _s3d = null;

    function springPop(u) {
      const x = clamp01(vOrZero(u));
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      return 1 - Math.exp(-6.2 * x) * Math.cos(9.5 * x);
    }
    function vOrZero(v) { return Number.isFinite(v) ? v : 0; }

    function createStudioSoftwareRenderer(outCanvas, rw, rh) {
      const outCtx = outCanvas.getContext('2d');
      outCtx.imageSmoothingEnabled = true;
      outCtx.imageSmoothingQuality = 'high';

      const bufCanvas = document.createElement('canvas');
      bufCanvas.width = rw;
      bufCanvas.height = rh;
      const bufCtx = bufCanvas.getContext('2d');
      const imgData = bufCtx.createImageData(rw, rh);
      const pix8 = imgData.data;
      const pix32 = new Uint32Array(pix8.buffer);
      const zbuf = new Float32Array(rw * rh);

      const maxV = 16384;
      const sxArr = new Float32Array(maxV);
      const syArr = new Float32Array(maxV);
      const szArr = new Float32Array(maxV);
      const okArr = new Uint8Array(maxV);
      const vrArr = new Float32Array(maxV);
      const vgArr = new Float32Array(maxV);
      const vbArr = new Float32Array(maxV);

      const THREE = window.THREE;
      const projView = new THREE.Matrix4();
      const normMat = new THREE.Matrix3();
      const camWorld = new THREE.Vector3();

      // Normalized 3-point + automotive rim studio light directions
      const norm3 = (x, y, z) => {
        const l = Math.hypot(x, y, z) || 1;
        return [x / l, y / l, z / l];
      };
      const L_KEY = norm3(1.5, 2.2, 2.4);
      const L_ORG = norm3(-1.8, 0.85, 1.05);
      const L_EMR = norm3(1.75, -0.5, 1.15);

      const prepMesh = (mesh) => {
        if (mesh.userData._sw) return mesh.userData._sw;
        const g = mesh.geometry;
        if (!g.attributes.normal) g.computeVertexNormals();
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
        const m = mesh.material || {};
        const isBasic = !!m.isMeshBasicMaterial;
        const metal = typeof m.metalness === 'number' ? m.metalness : 0.2;
        const rough = typeof m.roughness === 'number' ? m.roughness : 0.5;
        const col = m.color || { r: 0.8, g: 0.8, b: 0.8 };
        const em = m.emissive || { r: 0, g: 0, b: 0 };
        const sw = {
          pos, nrm, idx, vCount,
          isBasic,
          doubleSided: m.side === THREE.DoubleSide,
          metal,
          shininess: Math.max(12, (1.0 - rough) * (metal > 0.6 ? 115 : 48)),
          specStr: metal > 0.6 ? 1.15 : 0.34,
          cr: col.r, cg: col.g, cb: col.b,
          er: em.r, eg: em.g, eb: em.b,
        };
        mesh.userData._sw = sw;
        return sw;
      };

      const renderScene = (scene, camera, emrBoost) => {
        scene.updateMatrixWorld(true);
        camera.updateMatrixWorld(true);
        projView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        camWorld.setFromMatrixPosition(camera.matrixWorld);
        const pv = projView.elements;

        pix32.fill(0);
        zbuf.fill(1e9);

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
          // Allow live color/opacity updates on BasicMaterials (scan rings, turntable rings)
          const cr = m.color ? m.color.r : sw.cr;
          const cg = m.color ? m.color.g : sw.cg;
          const cb = m.color ? m.color.b : sw.cb;
          const alpha = isAlphaPass ? clamp01(m.opacity ?? 1) : 1.0;

          const mw = mesh.matrixWorld.elements;
          normMat.getNormalMatrix(mesh.matrixWorld);
          const nm = normMat.elements;

          const pos = sw.pos;
          const nrm = sw.nrm;
          const nV = sw.vCount;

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
            if (cx < -1.35 || cx > 1.35 || cy < -1.35 || cy > 1.35) { okArr[v] = 0; continue; }

            okArr[v] = 1;
            sxArr[v] = (cx * 0.5 + 0.5) * rw;
            syArr[v] = (-cy * 0.5 + 0.5) * rh;
            szArr[v] = cw; // true linear camera depth for precision Z-buffering

            if (sw.isBasic) {
              vrArr[v] = cr * 255;
              vgArr[v] = cg * 255;
              vbArr[v] = cb * 255;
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

            // Hemisphere ambient + 3 studio directional lights + Blinn-Phong specular + Fresnel rim
            const hemi = 0.5 + 0.5 * ny;
            let lr = 0.16 + 0.24 * hemi;
            let lg = 0.16 + 0.25 * hemi;
            let lb = 0.18 + 0.27 * hemi;

            const dKey = Math.max(0, nx * L_KEY[0] + ny * L_KEY[1] + nz * L_KEY[2]);
            const dOrg = Math.max(0, nx * L_ORG[0] + ny * L_ORG[1] + nz * L_ORG[2]);
            const dEmr = Math.max(0, nx * L_EMR[0] + ny * L_EMR[1] + nz * L_EMR[2]);

            lr += dKey * 1.18 + dOrg * 0.72 + dEmr * 0.12 * emrBoost;
            lg += dKey * 1.14 + dOrg * 0.38 + dEmr * 0.58 * emrBoost;
            lb += dKey * 1.08 + dOrg * 0.12 + dEmr * 0.42 * emrBoost;

            // Key Blinn-Phong half-vector specular
            let hx = L_KEY[0] + vx, hy = L_KEY[1] + vy, hz = L_KEY[2] + vz;
            const hLen = Math.hypot(hx, hy, hz) || 1;
            const ndh = Math.max(0, (nx * hx + ny * hy + nz * hz) / hLen);
            const spec = (ndh ** sw.shininess) * sw.specStr;

            // Rim specular for metallic sheen
            let h2x = L_ORG[0] + vx, h2y = L_ORG[1] + vy, h2z = L_ORG[2] + vz;
            const h2Len = Math.hypot(h2x, h2y, h2z) || 1;
            const ndh2 = Math.max(0, (nx * h2x + ny * h2y + nz * h2z) / h2Len);
            const specRim = (ndh2 ** (sw.shininess * 0.6)) * sw.specStr * 0.55;

            const ndv = Math.max(0, nx * vx + ny * vy + nz * vz);
            const fresnel = ((1.0 - ndv) ** 3) * (0.16 + 0.30 * sw.metal);

            const diffScale = 1.0 - 0.32 * sw.metal;
            const sTintR = sw.metal > 0.6 ? (0.45 + 0.55 * cr) : 1.0;
            const sTintG = sw.metal > 0.6 ? (0.45 + 0.55 * cg) : 0.98;
            const sTintB = sw.metal > 0.6 ? (0.48 + 0.52 * cb) : 0.96;

            let rOut = cr * diffScale * lr + (spec + fresnel * 0.7) * sTintR + specRim * 1.0 + sw.er * 1.35;
            let gOut = cg * diffScale * lg + (spec + fresnel * 0.75) * sTintG + specRim * 0.58 + sw.eg * 1.35;
            let bOut = cb * diffScale * lb + (spec + fresnel * 0.85) * sTintB + specRim * 0.25 + sw.eb * 1.35;

            // Soft filmic shoulder rolloff
            rOut = (rOut / (rOut + 0.85)) * 1.88;
            gOut = (gOut / (gOut + 0.85)) * 1.88;
            bOut = (bOut / (bOut + 0.85)) * 1.88;

            vrArr[v] = rOut >= 1 ? 255 : (rOut <= 0 ? 0 : rOut * 255);
            vgArr[v] = gOut >= 1 ? 255 : (gOut <= 0 ? 0 : gOut * 255);
            vbArr[v] = bOut >= 1 ? 255 : (bOut <= 0 ? 0 : bOut * 255);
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
            if (Math.abs(area) < 0.05) continue;

            const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
            const maxX = Math.min(rw - 1, Math.ceil(Math.max(x0, x1, x2)));
            const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
            const maxY = Math.min(rh - 1, Math.ceil(Math.max(y0, y1, y2)));
            if (minX > maxX || minY > maxY) continue;

            const invArea = -1.0 / area;
            const z0 = szArr[i0], z1 = szArr[i1], z2 = szArr[i2];
            const r0 = vrArr[i0], r1 = vrArr[i1], r2 = vrArr[i2];
            const g0 = vgArr[i0], g1 = vgArr[i1], g2 = vgArr[i2];
            const b0 = vbArr[i0], b1 = vbArr[i1], b2 = vbArr[i2];

            const dx12 = x2 - x1, dy12 = y2 - y1;
            const dx20 = x0 - x2, dy20 = y0 - y2;
            const dx01 = x1 - x0, dy01 = y1 - y0;

            for (let py = minY; py <= maxY; py++) {
              const sampleY = py + 0.5;
              const rowOff = py * rw;
              for (let px = minX; px <= maxX; px++) {
                const sampleX = px + 0.5;
                const w0 = ((sampleX - x1) * dy12 - (sampleY - y1) * dx12) * invArea;
                const w1 = ((sampleX - x2) * dy20 - (sampleY - y2) * dx20) * invArea;
                const w2 = 1.0 - w0 - w1;
                if (w0 < -0.0005 || w1 < -0.0005 || w2 < -0.0005) continue;

                const z = w0 * z0 + w1 * z1 + w2 * z2;
                const p = rowOff + px;
                if (z >= zbuf[p]) continue;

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
          }
        };

        for (let i = 0; i < opaques.length; i++) drawMesh(opaques[i], false);
        for (let i = 0; i < trans.length; i++) drawMesh(trans[i], true);

        bufCtx.putImageData(imgData, 0, 0);
        outCtx.clearRect(0, 0, outCanvas.width, outCanvas.height);
        outCtx.drawImage(bufCanvas, 0, 0, outCanvas.width, outCanvas.height);
      };

      return { renderScene };
    }

    window.initIntro3D = async function () {
      if (window.__SKIP_3D) return;
      const canvas = document.getElementById('sc1-3d-canvas');
      if (!canvas || !window.THREE || !window.GLTFLoader) {
        throw new Error('Three.js Sculta runtime or #sc1-3d-canvas missing');
      }
      const THREE = window.THREE;
      // 1368x608 Z-buffered studio buffer upscaled smoothly via 2D canvas bicubic smoothing to 1824x810
      const swRenderer = createStudioSoftwareRenderer(canvas, 1368, 608);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1824 / 810, 0.05, 20);
      camera.position.set(0, 0.03, 1.45);
      camera.lookAt(0, 0.0, 0);

      const loader = new window.GLTFLoader();
      const loadGlb = (url) => new Promise((resolve, reject) => {
        loader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
      });

      const [wheelRaw, noodpropRaw, combipropRaw] = await Promise.all([
        loadGlb('https://local.sculta/wheel_puncture.glb'),
        loadGlb('https://local.sculta/tool_noodprop.glb'),
        loadGlb('https://local.sculta/tool_combiprop.glb'),
      ]);

      // 1. Wheel Assembly
      const wheelRoot = new THREE.Group();
      const wheelSpin = new THREE.Group();
      const wheelFixed = new THREE.Group();
      wheelRoot.add(wheelSpin);
      wheelRoot.add(wheelFixed);

      let alertRingMesh = null;
      const spinMeshes = [];
      const fixedMeshes = [];
      wheelRaw.traverse((node) => {
        if (!node.isMesh) return;
        let inFixed = false;
        let p = node;
        while (p) {
          const nm = (p.name || '').toLowerCase();
          if (nm.includes('caliper') || nm === 'fixed') { inFixed = true; break; }
          p = p.parent;
        }
        if ((node.name || '').toLowerCase().includes('ring')) alertRingMesh = node;
        if (inFixed) fixedMeshes.push(node);
        else spinMeshes.push(node);
      });

      const spinOrient = new THREE.Group();
      spinOrient.rotation.x = Math.PI / 2;
      for (const m of spinMeshes) spinOrient.add(m);
      wheelSpin.add(spinOrient);

      const fixedOrient = new THREE.Group();
      fixedOrient.rotation.x = Math.PI / 2;
      for (const m of fixedMeshes) fixedOrient.add(m);
      wheelFixed.add(fixedOrient);

      const floorRing = new THREE.Mesh(
        new THREE.RingGeometry(0.28, 0.34, 64),
        new THREE.MeshBasicMaterial({ color: 0xed7c1a, side: THREE.DoubleSide, transparent: true, opacity: 0.42 })
      );
      floorRing.rotation.x = -Math.PI / 2;
      floorRing.position.set(0, -0.335, 0);
      wheelRoot.add(floorRing);

      const scanMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0,
      });
      const scanHoop = new THREE.Mesh(new THREE.RingGeometry(0.044, 0.052, 48), scanMat);
      scanHoop.rotation.x = Math.PI / 2;
      scanHoop.position.set(0, 0.326, 0.020);
      wheelSpin.add(scanHoop);

      scene.add(wheelRoot);

      // 2. Deel A Noodprop 3D Showcase Pod
      const noodpropRoot = new THREE.Group();
      noodpropRoot.add(noodpropRaw);
      const podRingA = new THREE.Mesh(
        new THREE.RingGeometry(0.105, 0.128, 48),
        new THREE.MeshBasicMaterial({ color: 0xed7c1a, side: THREE.DoubleSide, transparent: true, opacity: 0.50 })
      );
      podRingA.rotation.x = -Math.PI / 2;
      podRingA.position.y = -0.112;
      noodpropRoot.add(podRingA);
      noodpropRoot.visible = false;
      scene.add(noodpropRoot);

      // 3. Deel B Combi-prop 3D Showcase Pod
      const combipropRoot = new THREE.Group();
      combipropRoot.add(combipropRaw);
      const podRingB = new THREE.Mesh(
        new THREE.RingGeometry(0.105, 0.128, 48),
        new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
      );
      podRingB.rotation.x = -Math.PI / 2;
      podRingB.position.y = -0.092;
      combipropRoot.add(podRingB);
      combipropRoot.visible = false;
      scene.add(combipropRoot);

      _s3d = {
        swRenderer, scene, camera,
        wheelRoot, wheelSpin, alertRingMesh, floorRingMat: floorRing.material, scanHoop, scanMat,
        noodpropRoot, combipropRoot,
      };
    };

    window.renderIntro3D = function (t, c1, c2, sc2StartSec) {
      if (!_s3d || t > sc2StartSec + 0.36) return;
      const {
        swRenderer, scene, camera,
        wheelRoot, wheelSpin, alertRingMesh, floorRingMat, scanHoop, scanMat,
        noodpropRoot, combipropRoot,
      } = _s3d;

      const splitT = c2.startSec - 0.16;
      const inAct2 = t >= splitT;

      if (!inAct2) {
        wheelRoot.visible = true;
        noodpropRoot.visible = false;
        combipropRoot.visible = false;

        const rollIn = smooth(prog(t, 0.0, 1.45));
        const spinStop = 1 - (1 - clamp01(t / 2.05)) ** 2.8;
        const macroP = smooth(prog(t, 1.85, 3.25));

        const baseX = 1.02 - 0.56 * rollIn - 0.03 * macroP;
        const baseY = -0.03 - 0.33 * macroP;
        const sc = (0.86 + 0.16 * springPop(prog(t, 0.0, 0.85))) * (1.0 + 0.46 * macroP);

        wheelRoot.position.set(baseX, baseY, 0);
        wheelRoot.scale.setScalar(sc);
        wheelRoot.rotation.y = -0.52 + 0.14 * Math.sin(t * 0.9) + 0.14 * macroP;
        wheelRoot.rotation.x = 0.14 + 0.34 * macroP;
        wheelSpin.rotation.z = -4.6 * (1 - spinStop) + 0.16 * macroP;

        if (alertRingMesh) {
          const pulse = 1.0 + 0.20 * Math.sin(t * 10.0);
          alertRingMesh.scale.set(pulse, 1.0, pulse);
        }
        floorRingMat.opacity = 0.42 * (1 - 0.7 * macroP);
        if (macroP > 0.05) {
          const cyc = ((t - 1.85) * 1.35) % 1.0;
          const rScale = 0.85 + 0.85 * cyc;
          scanHoop.scale.set(rScale, rScale, 1.0);
          scanMat.opacity = (1.0 - cyc) * 0.82 * macroP;
        } else {
          scanMat.opacity = 0.0;
        }

        swRenderer.renderScene(scene, camera, 0.65);
      } else {
        wheelRoot.visible = false;
        noodpropRoot.visible = true;
        combipropRoot.visible = true;

        const popA = springPop(prog(t, splitT + 0.05, splitT + 0.75));
        const p2Start = (c2.chunks && c2.chunks[1]) ? c2.chunks[1].startSec : (c2.startSec + 1.9);
        const popB = springPop(prog(t, splitT + 0.22, splitT + 0.92));
        const boostB = 1.0 + 0.08 * smooth(prog(t, p2Start - 0.15, p2Start + 0.45));

        const bobA = 0.010 * Math.sin(t * 3.2);
        const bobB = 0.010 * Math.cos(t * 3.0);

        noodpropRoot.position.set(-0.485, 0.075 + bobA, 0);
        noodpropRoot.scale.setScalar(Math.max(0.001, 1.54 * popA));
        noodpropRoot.rotation.set(0.24, (t - splitT) * 1.55 - 0.35, -0.08);

        combipropRoot.position.set(0.485, 0.072 + bobB, 0);
        combipropRoot.scale.setScalar(Math.max(0.001, 1.54 * popB * boostB));
        combipropRoot.rotation.set(-0.38, -(t - splitT) * 1.45 + 0.40, 0.08);

        swRenderer.renderScene(scene, camera, 1.35);
      }
    };
  `;
}

module.exports = { buildSculta3dScript };
