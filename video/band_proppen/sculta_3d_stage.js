'use strict';

/**
 * BTVMW Oefenwerkplaats — Exercise 3 "Band proppen" v5.0 Full-Video Step-by-Step 3D Engine
 *
 * Powered by shared `StudioSoftwareRendererV2` (`video/shared_studio_3d.js`):
 *   - ACES Filmic + 1024-entry sRGB LUT + Fresnel-gated orange/emerald rim lights
 *   - 1.5x SSAA + per-frame dirty-bounding-box clear & downsample (~22-32 ms/frame on 2D <canvas>)
 *   - Soft elliptical ground contact shadows (strictly inside safe canvas margins) + cavity AO
 *   - Active across ALL 8 SCENES (Scenes 1..8 — zero Scene-1 cutoff!):
 *       * Scene 1: 3D `wheel_puncture.glb` roll-in & macro screw radar scan -> dual 3D `tool_noodprop` vs `tool_combiprop` preview
 *       * Scene 2: 0A 3D N-weg 80 km/h roadside safety car/vest/30-50 m triangle -> 0B 3D flexing tire & alloy rim cross-section
 *       * Scene 3: 3D 4-layer cutaway tire block (`#2A2A2D`, `#A7ADB4`, `#C9A06A`, `#4A4D52`) + A1 3D soap & pliers screw pull,
 *                  A2 3x rotating helical spiral reamer, A3 `tool_noodprop` + 3D `TubeGeometry` veter to 2/3 depth,
 *                  A4 fast straight pull (`0 deg` twist) morphing 3D mushroom `borg-lus` + 3D twisting-needle FOUT inset
 *       * Scene 4: A5 3D utility knife trimming veter to `3-4 mm` collar -> A6 `2,3 bar` chuck + 3D moisture/rust X-ray in steel belt
 *       * Scene 5: B1 3D `wheel_puncture` + tire changer + yellow `bandenkrijt` + red `ventielkerntrekker` (`0,0 bar`) ->
 *                  B2 Dual 3D cutaway tire bowls in yellow `bandenspreiders` (intact `GOED` vs dark `schuurring` & crumbs `AFKEUR`)
 *       * Scene 6: B3 3D low-RPM `6 mm` carbide drill + orbiting domed `ruwschijf` -> B4 3D yellow vacuum nozzle sucking dust +
 *                  blue `voorreiniger` -> B5a 3D brush `vulkanisatievloeistof` glossy-to-`100% MAT` specular transition
 *       * Scene 7: B5b Inverted 3D 4-layer cutaway + `tool_combiprop.glb` (`#ED7C1A` bond) pulled `van binnenuit` +
 *                  3D toothed `drukroller` rolling `midden -> buiten` expelling micro-bubbles ->
 *                  B6 `0 mm` flush knife trim, new 3D valve on chalk mark, and 3D wheel spinning to `0 g | 0 g` balance
 *       * Scene 8: Dual rotating 3D cutaway summary pods (Deel A Noodprop vs Deel B Combi-prop)
 */

const { buildSharedStudio3dRuntimeJs } = require('../shared_studio_3d');

function buildSculta3dScript() {
  return `
    ${buildSharedStudio3dRuntimeJs()}

    let _bp3d = null;

    function springPop(u) {
      const x = clamp01(vOrZero(u));
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      return 1 - Math.exp(-6.2 * x) * Math.cos(9.5 * x);
    }
    function vOrZero(v) { return Number.isFinite(v) ? v : 0; }

    // Helper: create MeshStandardMaterial with sensible defaults
    function stdMat(hex, rough = 0.48, metal = 0.15, extra = {}) {
      const THREE = window.THREE;
      return new THREE.MeshStandardMaterial(Object.assign({
        color: hex,
        roughness: rough,
        metalness: metal,
      }, extra));
    }

    // Build reusable 3D 4-layer cutaway tire block ('Loopvlak' #2A2A2D, 'Staalgordel' #A7ADB4, 'Karkas' #C9A06A, 'Inner liner' #4A4D52)
    function buildCutawayTireBlock3D(THREE, opts = {}) {
      const inverted = !!opts.inverted;
      const sc = opts.scale || 1.0;
      const grp = new THREE.Group();
      const innerGrp = new THREE.Group();

      const matTread = stdMat(0x26282d, 0.76, 0.06);
      const matGroove = stdMat(0x16181c, 0.86, 0.04);
      const matSteelPlate = stdMat(0xa7adb4, 0.34, 0.72);
      const matSteelCord = stdMat(0x5f666e, 0.28, 0.82);
      const matCarcass = stdMat(0xc9a06a, 0.62, 0.08);
      const matPlyRib = stdMat(0x8c6239, 0.68, 0.06);
      const matLiner = stdMat(0x4a4d52, 0.58, 0.10);
      const matChan = stdMat(0x101215, 0.90, 0.05);

      const halfGap = 0.030;
      const sideW = 0.335;
      const depthZ = 0.32;
      const sideCenters = [-(halfGap + sideW * 0.5), halfGap + sideW * 0.5];

      const treadMeshes = [];
      const steelCordMeshes = [];

      for (const sx of sideCenters) {
        // 1. Loopvlak (y = 0.075 .. 0.175)
        const treadBase = new THREE.Mesh(new THREE.BoxGeometry(sideW, 0.072, depthZ), matTread);
        treadBase.position.set(sx, 0.101, 0);
        treadBase.userData._isTireRubber = true;
        innerGrp.add(treadBase);
        treadMeshes.push(treadBase);

        // 3 Sculpted tread lug blocks on top with rain grooves between them
        const lugW = (sideW - 0.036) / 3;
        for (let k = 0; k < 3; k++) {
          const lx = sx - sideW * 0.5 + lugW * 0.5 + k * (lugW + 0.018);
          const lug = new THREE.Mesh(new THREE.BoxGeometry(lugW, 0.036, depthZ * 0.96), matTread);
          lug.position.set(lx, 0.153, 0);
          lug.userData._isTireRubber = true;
          innerGrp.add(lug);
          treadMeshes.push(lug);
        }
        // Dark groove base strip
        const grv = new THREE.Mesh(new THREE.BoxGeometry(sideW * 0.96, 0.008, depthZ * 0.97), matGroove);
        grv.position.set(sx, 0.138, 0);
        innerGrp.add(grv);

        // 2. Staalgordel (y = 0.025 .. 0.065)
        const steel = new THREE.Mesh(new THREE.BoxGeometry(sideW, 0.040, depthZ * 0.99), matSteelPlate);
        steel.position.set(sx, 0.045, 0);
        innerGrp.add(steel);

        for (let c = 0; c < 6; c++) {
          const cx = sx - sideW * 0.40 + c * (sideW * 0.16);
          const cordMat = matSteelCord.clone();
          const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, depthZ * 1.02, 10), cordMat);
          cord.rotation.x = Math.PI / 2;
          cord.position.set(cx, 0.045, 0);
          innerGrp.add(cord);
          steelCordMeshes.push(cord);
        }

        // 3. Karkas (y = -0.040 .. 0.025)
        const carc = new THREE.Mesh(new THREE.BoxGeometry(sideW, 0.065, depthZ * 0.99), matCarcass);
        carc.position.set(sx, -0.0075, 0);
        innerGrp.add(carc);

        for (let p = 0; p < 5; p++) {
          const px = sx - sideW * 0.36 + p * (sideW * 0.18);
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.058, 0.012), matPlyRib);
          rib.rotation.z = 0.36;
          rib.position.set(px, -0.0075, depthZ * 0.50);
          innerGrp.add(rib);
        }

        // 4. Inner liner (y = -0.082 .. -0.040)
        const liner = new THREE.Mesh(new THREE.BoxGeometry(sideW, 0.042, depthZ), matLiner);
        liner.position.set(sx, -0.061, 0);
        innerGrp.add(liner);
      }

      // Back half-wall of the cylindrical puncture channel so 3D tools sit inside an authentic 3D bore
      const chanBack = new THREE.Mesh(
        new THREE.CylinderGeometry(halfGap * 1.02, halfGap * 1.02, 0.256, 18, 1, true, Math.PI, Math.PI),
        stdMat(0x13161b, 0.85, 0.08, { side: THREE.DoubleSide })
      );
      chanBack.position.set(0, 0.046, -0.004);
      innerGrp.add(chanBack);

      if (inverted) {
        innerGrp.rotation.z = Math.PI;
      }
      grp.add(innerGrp);
      grp.scale.setScalar(sc);
      return { grp, innerGrp, steelCordMeshes, matSteelCord };
    }

    // Build pre-computed 17-step morphing 3D TubeGeometry butyl veter (from straight folded loop in needle eye to mushroom borg-lus!)
    function buildDeformingVeter3D(THREE) {
      const matVeter = stdMat(0x8b5a2b, 0.54, 0.06);
      const tubularSegs = 36;
      const radialSegs = 10;
      const radius = 0.0125;

      const makeCurve = (lusU) => {
        // lusU = 0: tight vertical U-loop threaded through needle eye
        // lusU = 1: wide mushroom borg-lus anchored right below inner liner (y = -0.095)
        const wTop = 0.015 + 0.004 * lusU;
        const wNeck = 0.014 + 0.004 * lusU;
        const wBelly = 0.016 + 0.056 * lusU;
        const yTip = 0.25 - 0.02 * lusU;
        const yLiner = -0.075;
        const yBelly = -0.108 - 0.012 * (1 - lusU);
        const yBottom = -0.138 + 0.014 * lusU;
        return new THREE.CatmullRomCurve3([
          new THREE.Vector3(-wTop, yTip, 0.004),
          new THREE.Vector3(-wNeck, 0.08, 0.003),
          new THREE.Vector3(-wNeck, yLiner, 0.002),
          new THREE.Vector3(-wBelly, yBelly, 0.0),
          new THREE.Vector3(0.0, yBottom, 0.0),
          new THREE.Vector3(wBelly, yBelly, 0.0),
          new THREE.Vector3(wNeck, yLiner, -0.002),
          new THREE.Vector3(wNeck, 0.08, -0.003),
          new THREE.Vector3(wTop, yTip, -0.004),
        ]);
      };

      const steps = 16;
      const morphArrays = [];
      let baseGeo = null;
      for (let s = 0; s <= steps; s++) {
        const g = new THREE.TubeGeometry(makeCurve(s / steps), tubularSegs, radius, radialSegs, false);
        if (s === 0) baseGeo = g;
        morphArrays.push(new Float32Array(g.attributes.position.array));
        if (s > 0) g.dispose();
      }
      const mesh = new THREE.Mesh(baseGeo, matVeter);
      const setMorph = (u) => {
        const x = clamp01(u) * steps;
        const k0 = Math.min(steps - 1, Math.floor(x));
        const f = x - k0;
        const a0 = morphArrays[k0];
        const a1 = morphArrays[k0 + 1];
        const dst = mesh.geometry.attributes.position.array;
        for (let i = 0; i < dst.length; i++) {
          dst[i] = a0[i] + (a1[i] - a0[i]) * f;
        }
        mesh.userData._geomDirty = true;
      };
      return { mesh, setMorph };
    }

    // Build 3D Pliers (Tang), 3D Helical Reamer (Ruimer), 3D Utility Knife (Mes), 3D Drukroller
    function buildWorkshopTools3D(THREE) {
      // 1. 3D Pliers (Tang)
      const pliers = new THREE.Group();
      const matRedGrip = stdMat(0xed1a3b, 0.42, 0.08);
      const matChrome = stdMat(0xdbe4ee, 0.22, 0.86);
      const matDarkSteel = stdMat(0x475569, 0.35, 0.78);
      for (const sgn of [-1, 1]) {
        const arm = new THREE.Group();
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.16, 12), matRedGrip);
        grip.position.set(sgn * 0.048, 0.16, 0);
        grip.rotation.z = sgn * 0.22;
        arm.add(grip);
        const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.075, 0.022), matChrome);
        jaw.position.set(sgn * 0.014, 0.036, 0);
        jaw.rotation.z = -sgn * 0.10;
        arm.add(jaw);
        pliers.add(arm);
      }
      const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.028, 16), matDarkSteel);
      pivot.rotation.x = Math.PI / 2;
      pivot.position.set(0, 0.075, 0);
      pliers.add(pivot);

      // 2. 3D Helical Spiral Reamer (Ruimer / rasp)
      const reamer = new THREE.Group();
      const rHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.18, 16), stdMat(0xed7c1a, 0.38, 0.10));
      rHandle.rotation.z = Math.PI / 2;
      rHandle.position.set(0, 0.26, 0);
      reamer.add(rHandle);
      const rCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.020, 0.032, 16), matDarkSteel);
      rCollar.position.set(0, 0.24, 0);
      reamer.add(rCollar);
      const rShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.008, 0.30, 14), matChrome);
      rShaft.position.set(0, 0.09, 0);
      reamer.add(rShaft);
      // Helical spiral rasp flute
      const helixPts = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const ang = u * Math.PI * 10;
        const rr = 0.0135;
        helixPts.push(new THREE.Vector3(Math.cos(ang) * rr, -0.04 + u * 0.22, Math.sin(ang) * rr));
      }
      const helix = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 52, 0.0038, 8, false),
        matDarkSteel
      );
      reamer.add(helix);

      // 3. 3D Utility Knife (Mes)
      const knife = new THREE.Group();
      const kBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.038, 0.024), stdMat(0xfacc15, 0.36, 0.12));
      kBody.position.set(-0.11, 0.012, 0);
      knife.add(kBody);
      const kGrip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.026), stdMat(0x1e293b, 0.72, 0.08));
      kGrip.position.set(-0.12, 0.026, 0);
      knife.add(kGrip);
      const bladeShape = new THREE.Shape();
      bladeShape.moveTo(-0.035, -0.012);
      bladeShape.lineTo(0.055, -0.012);
      bladeShape.lineTo(0.032, 0.014);
      bladeShape.lineTo(-0.035, 0.014);
      bladeShape.closePath();
      const kBlade = new THREE.Mesh(
        new THREE.ExtrudeGeometry(bladeShape, { depth: 0.004, bevelEnabled: false }),
        matChrome
      );
      kBlade.position.set(0.0, 0.010, -0.002);
      knife.add(kBlade);

      // 4. 3D Toothed Stitcher Roller (Drukroller)
      const roller = new THREE.Group();
      const rlHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.021, 0.15, 16), matRedGrip);
      rlHandle.position.set(0, 0.165, 0);
      roller.add(rlHandle);
      const rlFork = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.075, 0.036), matChrome);
      rlFork.position.set(0, 0.068, 0);
      roller.add(rlFork);
      const rlWheelGrp = new THREE.Group();
      rlWheelGrp.position.set(0, 0.028, 0);
      const rlDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.016, 22), matChrome);
      rlDisc.rotation.x = Math.PI / 2;
      rlWheelGrp.add(rlDisc);
      for (let t = 0; t < 12; t++) {
        const a = (t / 12) * Math.PI * 2;
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.007, 0.018), matDarkSteel);
        tooth.position.set(Math.cos(a) * 0.034, Math.sin(a) * 0.034, 0);
        tooth.rotation.z = a;
        rlWheelGrp.add(tooth);
      }
      roller.add(rlWheelGrp);

      return { pliers, reamer, knife, roller, rlWheelGrp };
    }

    // Build curved 3D tire trough inside yellow 3D Bandenspreider (used in Scene 5 Beat B2 & Scene 6 workbench)
    function buildSpreaderTireBowl3D(THREE, withDamage) {
      const root = new THREE.Group();
      const matOuter = stdMat(0x23262c, 0.78, 0.05, { side: THREE.DoubleSide });
      const matLiner = stdMat(withDamage ? 0x3b3e44 : 0x4a4e55, 0.62, 0.08, { side: THREE.DoubleSide });
      const matYellow = stdMat(0xeab308, 0.36, 0.25);

      // Outer & inner half-torus / cylinder bowl representing spread tire
      const outerShell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.34, 28, 1, true, -Math.PI * 0.48, Math.PI * 0.96),
        matOuter
      );
      outerShell.rotation.z = Math.PI / 2;
      outerShell.rotation.x = Math.PI;
      outerShell.userData._isTireRubber = true;
      root.add(outerShell);

      const linerDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 0.024, 32), matLiner);
      linerDisc.position.set(0, -0.04, 0);
      root.add(linerDisc);

      // Side bead lips held wide by yellow 3D spreader claws
      for (const sgn of [-1, 1]) {
        const claw = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.075, 0.09), matYellow);
        claw.position.set(sgn * 0.215, 0.015, 0.02);
        root.add(claw);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.18, 10), matYellow);
        arm.rotation.z = sgn * 0.42;
        arm.position.set(sgn * 0.26, -0.055, 0.02);
        root.add(arm);
      }

      const hole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.030, 16),
        stdMat(0x0b0d11, 0.92, 0.04)
      );
      hole.position.set(0, -0.026, 0);
      root.add(hole);

      const crumbs = [];
      if (withDamage) {
        // Dark heat-abrasion schuurring + 3D rubber crumbs!
        const schuurRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.125, 0.019, 10, 32),
          stdMat(0x101114, 0.95, 0.02)
        );
        schuurRing.rotation.x = Math.PI / 2;
        schuurRing.position.set(0, -0.024, 0);
        root.add(schuurRing);

        const warnHalo = new THREE.Mesh(
          new THREE.RingGeometry(0.145, 0.158, 36),
          new THREE.MeshBasicMaterial({ color: 0xed1a3b, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
        );
        warnHalo.rotation.x = -Math.PI / 2;
        warnHalo.position.set(0, -0.022, 0);
        root.add(warnHalo);

        const matCrumb = stdMat(0x141518, 0.90, 0.03);
        for (let c = 0; c < 14; c++) {
          const ang = (c / 14) * Math.PI * 2 + (c % 3) * 0.2;
          const rad = 0.055 + (c % 4) * 0.026;
          const cr = new THREE.Mesh(new THREE.SphereGeometry(0.011 + (c % 3) * 0.004, 8, 7), matCrumb);
          cr.scale.set(1.2, 0.7, 0.9);
          cr.position.set(Math.cos(ang) * rad, -0.018, Math.sin(ang) * rad);
          root.add(cr);
          crumbs.push({ mesh: cr, baseX: cr.position.x, baseZ: cr.position.z, phase: c * 0.7 });
        }
      } else {
        const okHalo = new THREE.Mesh(
          new THREE.RingGeometry(0.145, 0.158, 36),
          new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
        );
        okHalo.rotation.x = -Math.PI / 2;
        okHalo.position.set(0, -0.022, 0);
        root.add(okHalo);
      }

      return { root, crumbs };
    }

    window.initBandProppen3D = async function () {
      if (window.__SKIP_3D) return;
      const canvas = document.getElementById('bp-3d-canvas');
      if (!canvas || !window.THREE || !window.GLTFLoader) {
        throw new Error('Three.js Sculta runtime or #bp-3d-canvas missing');
      }
      const THREE = window.THREE;
      // 1.35x SSAA (1544x1040 internal Z-buffer -> 1144x770 display canvas) with dirty-rect blitting
      const swRenderer = createStudioSoftwareRendererV2(canvas, { ssaa: 1.35 });

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(33, canvas.width / canvas.height, 0.05, 25);

      const loader = new window.GLTFLoader();
      const loadGlb = (url) => new Promise((resolve, reject) => {
        loader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
      });

      const [wheelRaw, noodpropRaw, combipropRaw] = await Promise.all([
        loadGlb('https://local.sculta/wheel_puncture.glb'),
        loadGlb('https://local.sculta/tool_noodprop.glb'),
        loadGlb('https://local.sculta/tool_combiprop.glb'),
      ]);

      // Fix material colors: deep charcoal-black vulcanized tire & Westpoort orange (#ED7C1A) combiprop_bond!
      const fixTireMeshes = (root) => {
        root.traverse((n) => {
          if (!n.isMesh) return;
          const nm = ((n.name || '') + ' ' + ((n.material && n.material.name) || '')).toLowerCase();
          if (nm.includes('tire')) {
            n.material = stdMat(0x202328, 0.78, 0.05);
            n.userData._isTireRubber = true;
          }
        });
      };
      const fixCombiBondOrange = (root) => {
        root.traverse((n) => {
          if (!n.isMesh) return;
          const nm = ((n.name || '') + ' ' + ((n.material && n.material.name) || '')).toLowerCase();
          if (nm.includes('bond')) {
            n.material = stdMat(0xed7c1a, 0.36, 0.08);
          }
        });
      };
      fixTireMeshes(wheelRaw);
      fixCombiBondOrange(combipropRaw);

      // ==================== GROUP 1: WHEEL ASSEMBLY (Scenes 1, 5-B1, 7-B6) ====================
      const gWheelStage = new THREE.Group();
      const wheelRoot = new THREE.Group();
      const wheelSpin = new THREE.Group();
      const wheelFixed = new THREE.Group();
      wheelRoot.add(wheelSpin);
      wheelRoot.add(wheelFixed);

      let alertRingMesh = null;
      let wheelScrewMesh = null;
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
        const lowName = (node.name || '').toLowerCase();
        if (lowName.includes('ring')) alertRingMesh = node;
        if (lowName.includes('screw')) wheelScrewMesh = node;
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

      const scanMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.0,
      });
      const scanHoop = new THREE.Mesh(new THREE.RingGeometry(0.044, 0.055, 48), scanMat);
      scanHoop.rotation.x = Math.PI / 2;
      scanHoop.position.set(0, 0.326, 0.020);
      wheelSpin.add(scanHoop);

      // 3D Valve Stem + Yellow Chalk Arc + Red Core Puller + Balancer Hood for Scenes 5 & 7
      const valveGrp = new THREE.Group();
      valveGrp.position.set(0, 0.205, 0.072);
      const valveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.042, 12), stdMat(0x1e293b, 0.65, 0.15));
      const valveTip = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.014, 12), stdMat(0xeab308, 0.28, 0.85));
      valveTip.position.y = 0.024;
      valveGrp.add(valveBody);
      valveGrp.add(valveTip);
      wheelSpin.add(valveGrp);

      const chalkArc = new THREE.Mesh(
        new THREE.TorusGeometry(0.228, 0.0075, 8, 24, 0.52),
        stdMat(0xfacc15, 0.72, 0.04, { emissive: 0x423300 })
      );
      chalkArc.rotation.z = Math.PI * 0.5 - 0.26;
      chalkArc.position.set(0, 0, 0.074);
      chalkArc.visible = false;
      wheelSpin.add(chalkArc);

      const chalkStick = new THREE.Group();
      const chCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.095, 12), stdMat(0xfacc15, 0.55, 0.05));
      chCyl.rotation.z = -0.55;
      chalkStick.add(chCyl);
      chalkStick.visible = false;
      gWheelStage.add(chalkStick);

      const corePuller = new THREE.Group();
      const cpGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.085, 14), stdMat(0xed1a3b, 0.38, 0.10));
      cpGrip.position.y = 0.085;
      const cpShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.075, 10), stdMat(0xe2e8f0, 0.22, 0.88));
      cpShaft.position.y = 0.025;
      corePuller.add(cpGrip);
      corePuller.add(cpShaft);
      corePuller.visible = false;
      gWheelStage.add(corePuller);

      // 3D Tire Changer Machine Column (Scene 5 Beat B1) & 3D Balancer Spindle/Cabinet (Scene 7 Beat B6)
      const changerMachine = new THREE.Group();
      const chCab = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.24), stdMat(0x2563eb, 0.42, 0.35));
      chCab.position.set(-0.46, -0.19, -0.06);
      const chTable = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.032, 24), stdMat(0xed1a3b, 0.36, 0.40));
      chTable.position.set(-0.46, -0.04, -0.06);
      const chCol = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.36, 0.048), stdMat(0x64748b, 0.32, 0.75));
      chCol.position.set(-0.54, 0.14, -0.10);
      const chArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.034, 0.038), stdMat(0x94a3b8, 0.28, 0.82));
      chArm.position.set(-0.46, 0.28, -0.10);
      changerMachine.add(chCab, chTable, chCol, chArm);
      changerMachine.visible = false;
      gWheelStage.add(changerMachine);

      const balancerRig = new THREE.Group();
      const balCab = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.34, 0.26), stdMat(0x1e293b, 0.45, 0.35));
      balCab.position.set(-0.36, -0.13, -0.08);
      const balSpindle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.26, 16), stdMat(0xcbd5e1, 0.24, 0.88));
      balSpindle.rotation.z = Math.PI / 2;
      balSpindle.position.set(-0.16, 0.02, -0.02);
      const balOkRing = new THREE.Mesh(
        new THREE.RingGeometry(0.308, 0.324, 48),
        new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
      );
      balOkRing.position.set(0.08, 0.02, 0.09);
      balancerRig.add(balCab, balSpindle, balOkRing);
      balancerRig.visible = false;
      gWheelStage.add(balancerRig);

      // Scene 7 Beat B6: Protruding 3D Combi-Prop Stem + 3D Knife cutting 0 mm flush + Montagepasta Brush
      const b6OuterStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0085, 0.0095, 0.075, 12),
        stdMat(0x272a30, 0.72, 0.06)
      );
      b6OuterStem.position.set(0, 0.355, 0.018);
      b6OuterStem.visible = false;
      wheelSpin.add(b6OuterStem);

      const b6Knife = buildWorkshopTools3D(THREE).knife;
      b6Knife.scale.setScalar(0.85);
      b6Knife.visible = false;
      gWheelStage.add(b6Knife);

      const b6PastaBrush = new THREE.Group();
      const pbHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.11, 10), stdMat(0x2563eb, 0.42, 0.15));
      pbHandle.position.y = 0.075;
      const pbHead = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.020, 0.032, 12), stdMat(0xf8fafc, 0.78, 0.03));
      pbHead.position.y = 0.014;
      b6PastaBrush.add(pbHandle, pbHead);
      b6PastaBrush.visible = false;
      gWheelStage.add(b6PastaBrush);

      gWheelStage.add(wheelRoot);
      scene.add(gWheelStage);

      // ==================== GROUP 1B & SCENE 8: DUAL NOODPROP vs COMBIPROP PODS ====================
      const gDualPods = new THREE.Group();
      const podLeft = new THREE.Group();
      const podRight = new THREE.Group();
      const miniBlockA = buildCutawayTireBlock3D(THREE, { scale: 0.56 });
      miniBlockA.grp.position.set(0, -0.12, 0);
      podLeft.add(miniBlockA.grp);
      const noodpropIntro = noodpropRaw.clone(true);
      noodpropIntro.scale.setScalar(1.22);
      noodpropIntro.position.set(0, 0.08, 0);
      podLeft.add(noodpropIntro);

      const miniBlockB = buildCutawayTireBlock3D(THREE, { scale: 0.56, inverted: false });
      miniBlockB.grp.position.set(0, -0.02, 0);
      podRight.add(miniBlockB.grp);
      const combipropIntro = combipropRaw.clone(true);
      fixCombiBondOrange(combipropIntro);
      combipropIntro.scale.setScalar(1.38);
      combipropIntro.position.set(0, -0.08, 0);
      podRight.add(combipropIntro);

      gDualPods.add(podLeft, podRight);
      gDualPods.visible = false;
      scene.add(gDualPods);

      // ==================== GROUP 2A: SCENE 2 BEAT 0A (3D N-WEG 80 KM/H SAFETY) ====================
      const gRoad3D = new THREE.Group();
      const roadAsphalt = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.024, 0.56), stdMat(0x262a32, 0.85, 0.05));
      roadAsphalt.position.set(0, -0.16, -0.04);
      const roadBerm = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.026, 0.26), stdMat(0x1f422b, 0.88, 0.02));
      roadBerm.position.set(0, -0.162, 0.36);
      const shoulderLine = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.027, 0.014), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      shoulderLine.position.set(0, -0.15, 0.22);
      const guardRail = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.042, 0.020), stdMat(0x94a3b8, 0.34, 0.78));
      guardRail.position.set(0, -0.09, -0.32);
      gRoad3D.add(roadAsphalt, roadBerm, shoulderLine, guardRail);
      for (let d = -3; d <= 3; d++) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.027, 0.012), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
        dash.position.set(d * 0.21, -0.15, -0.05);
        gRoad3D.add(dash);
      }

      // 3D Safety zone corridor (30-50m green vs <15m red)
      const safeZoneFloor = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.008, 0.16),
        new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.36 })
      );
      safeZoneFloor.position.set(-0.34, -0.144, 0.12);
      const tooCloseFloor = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.008, 0.16),
        new THREE.MeshBasicMaterial({ color: 0xed1a3b, transparent: true, opacity: 0.34 })
      );
      tooCloseFloor.position.set(0.03, -0.144, 0.12);
      gRoad3D.add(safeZoneFloor, tooCloseFloor);

      // 3D Customer VW Golf Hatchback
      const buildCar3D = (bodyHex, scaleVal) => {
        const car = new THREE.Group();
        const lower = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.068, 0.17), stdMat(bodyHex, 0.32, 0.45));
        lower.position.y = 0.048;
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.060, 0.15), stdMat(0x38bdf8, 0.20, 0.30));
        cabin.position.set(-0.02, 0.105, 0);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.012, 0.152), stdMat(bodyHex, 0.32, 0.45));
        roof.position.set(-0.02, 0.136, 0);
        car.add(lower, cabin, roof);
        const wMat = stdMat(0x181a1e, 0.80, 0.05);
        for (const [wx, wz] of [[-0.11, -0.088], [0.11, -0.088], [-0.11, 0.088], [0.11, 0.088]]) {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.024, 16), wMat);
          wh.rotation.x = Math.PI / 2;
          wh.position.set(wx, 0.032, wz);
          wh.userData._isTireRubber = true;
          car.add(wh);
        }
        car.scale.setScalar(scaleVal);
        return car;
      };

      const parkedCar = buildCar3D(0x94a3b8, 1.05);
      parkedCar.position.set(0.38, -0.148, 0.12);
      const hazardSpheres = [];
      for (const [hx, hz] of [[-0.185, -0.075], [-0.185, 0.075], [0.185, -0.075], [0.185, 0.075]]) {
        const hs = new THREE.Mesh(
          new THREE.SphereGeometry(0.016, 10, 8),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.95 })
        );
        hs.position.set(hx, 0.055, hz);
        parkedCar.add(hs);
        hazardSpheres.push(hs);
      }
      gRoad3D.add(parkedCar);

      const passingCar = buildCar3D(0xdc2626, 0.98);
      passingCar.position.set(-0.65, -0.148, -0.16);
      gRoad3D.add(passingCar);

      // 3D Technician in EN ISO 20471 Vest + 3D Warning Triangle
      const techPerson = new THREE.Group();
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.082, 12), stdMat(0xeaff3c, 0.45, 0.05, { emissive: 0x353b00 }));
      torso.position.y = 0.086;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 10), stdMat(0xe0b48a, 0.55, 0.02));
      head.position.y = 0.144;
      const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.055, 10), stdMat(0x1e293b, 0.75, 0.05));
      legs.position.y = 0.028;
      techPerson.add(torso, head, legs);
      techPerson.position.set(0.36, -0.148, 0.32);
      gRoad3D.add(techPerson);

      const warnTri3D = new THREE.Group();
      const triShape = new THREE.Shape();
      triShape.moveTo(0, 0.095);
      triShape.lineTo(-0.058, 0);
      triShape.lineTo(0.058, 0);
      triShape.closePath();
      const triMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(triShape, { depth: 0.010, bevelEnabled: false }),
        stdMat(0xed1a3b, 0.30, 0.15, { emissive: 0x450812 })
      );
      triMesh.rotation.y = Math.PI / 2;
      warnTri3D.add(triMesh);
      warnTri3D.position.set(-0.56, -0.145, 0.14);
      gRoad3D.add(warnTri3D);

      gRoad3D.visible = false;
      scene.add(gRoad3D);

      // ==================== GROUP 2B: SCENE 2 BEAT 0B (3D FLEXING TIRE & RIM CROSS-SECTION) ====================
      const gFlexZones3D = new THREE.Group();
      const rimBed = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.048, 0.28), stdMat(0xcbd5e1, 0.26, 0.85));
      rimBed.position.set(0, -0.22, 0);
      const rimFlangeL = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.10, 0.28), stdMat(0xe2e8f0, 0.24, 0.86));
      rimFlangeL.position.set(-0.23, -0.18, 0);
      const rimFlangeR = rimFlangeL.clone();
      rimFlangeR.position.x = 0.23;
      gFlexZones3D.add(rimBed, rimFlangeL, rimFlangeR);

      // Rigid steel-belted crown
      const flexCrown = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.072, 0.28), stdMat(0x23262c, 0.76, 0.06));
      flexCrown.position.set(0, 0.17, 0);
      flexCrown.userData._isTireRubber = true;
      const crownBelt = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.022, 0.285), stdMat(0xa7adb4, 0.32, 0.78));
      crownBelt.position.set(0, 0.135, 0);
      const crownGreenBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.014, 0.292),
        stdMat(0x10b981, 0.35, 0.15, { emissive: 0x053826 })
      );
      crownGreenBar.position.set(0, 0.212, 0);
      const crownScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.006, 0.09, 12), stdMat(0xe2e8f0, 0.22, 0.88));
      crownScrew.position.set(0, 0.20, 0.04);
      gFlexZones3D.add(flexCrown, crownBelt, crownGreenBar, crownScrew);

      // Flexing 3D left & right sidewalls hinged at crown shoulders
      const swLeftPivot = new THREE.Group();
      swLeftPivot.position.set(-0.205, 0.155, 0);
      const swLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.33, 0.275), stdMat(0x25282e, 0.78, 0.05));
      swLeftWall.position.set(-0.018, -0.16, 0);
      swLeftWall.userData._isTireRubber = true;
      const swLeftRed = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.28, 0.286), stdMat(0xed1a3b, 0.40, 0.10, { emissive: 0x3b0710 }));
      swLeftRed.position.set(-0.048, -0.16, 0);
      const ejectPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.075, 10), stdMat(0x8b5a2b, 0.55, 0.05));
      ejectPlug.rotation.z = Math.PI / 2;
      ejectPlug.position.set(-0.055, -0.15, 0.03);
      swLeftPivot.add(swLeftWall, swLeftRed, ejectPlug);

      const swRightPivot = new THREE.Group();
      swRightPivot.position.set(0.205, 0.155, 0);
      const swRightWall = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.33, 0.275), stdMat(0x25282e, 0.78, 0.05));
      swRightWall.position.set(0.018, -0.16, 0);
      swRightWall.userData._isTireRubber = true;
      const swRightRed = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.28, 0.286), stdMat(0xed1a3b, 0.40, 0.10, { emissive: 0x3b0710 }));
      swRightRed.position.set(0.048, -0.16, 0);
      swRightPivot.add(swRightWall, swRightRed);

      gFlexZones3D.add(swLeftPivot, swRightPivot);
      gFlexZones3D.visible = false;
      scene.add(gFlexZones3D);

      // ==================== GROUP 3 & 4: 3D 4-LAYER CUTAWAY + DEEL A TOOLS (Scenes 3 & 4) ====================
      const gCutawayA = new THREE.Group();
      const blockA = buildCutawayTireBlock3D(THREE, { scale: 1.0 });
      gCutawayA.add(blockA.grp);

      // 2/3 glowing emerald depth ring at y = -0.052
      const depth23Ring = new THREE.Mesh(
        new THREE.RingGeometry(0.046, 0.058, 32),
        new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      depth23Ring.rotation.x = -Math.PI / 2;
      depth23Ring.position.set(0, -0.055, 0);
      gCutawayA.add(depth23Ring);

      // 3D Screw inside channel
      const screwA = new THREE.Group();
      const scHead = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 6), stdMat(0xe2e8f0, 0.24, 0.88));
      scHead.position.y = 0.182;
      const scShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.004, 0.22, 12), stdMat(0x94a3b8, 0.30, 0.84));
      scShaft.position.y = 0.070;
      screwA.add(scHead, scShaft);
      gCutawayA.add(screwA);

      // 3D Foaming soap spheres
      const soapGroup = new THREE.Group();
      const soapSpheres = [];
      for (let b = 0; b < 9; b++) {
        const ang = (b / 9) * Math.PI * 2;
        const sp = new THREE.Mesh(
          new THREE.SphereGeometry(0.014 + (b % 3) * 0.005, 10, 8),
          new THREE.MeshBasicMaterial({ color: b % 2 === 0 ? 0xe0f2fe : 0x38bdf8, transparent: true, opacity: 0.72 })
        );
        sp.position.set(Math.cos(ang) * 0.034, 0.182 + (b % 3) * 0.012, Math.sin(ang) * 0.030);
        soapGroup.add(sp);
        soapSpheres.push(sp);
      }
      gCutawayA.add(soapGroup);

      // 3D Workshop Tools (Pliers, Helical Reamer, Utility Knife, Drukroller)
      const tools3D = buildWorkshopTools3D(THREE);
      gCutawayA.add(tools3D.pliers);
      gCutawayA.add(tools3D.reamer);
      gCutawayA.add(tools3D.knife);

      // Sculta T-Needle ('tool_noodprop.glb' without static veter) + Deforming 3D TubeGeometry Veter!
      const needleOnly = noodpropRaw.clone(true);
      needleOnly.traverse((n) => {
        if (n.isMesh && (n.name || '').toLowerCase().includes('veter')) n.visible = false;
      });
      needleOnly.scale.setScalar(1.48);
      gCutawayA.add(needleOnly);

      const deformVeter = buildDeformingVeter3D(THREE);
      gCutawayA.add(deformVeter.mesh);

      // Trimmed 3-4 mm collar + severed excess tails for Scene 4
      const collar34mm = new THREE.Group();
      const matButyl = stdMat(0x8b5a2b, 0.54, 0.06);
      for (const sgn of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.275, 10), matButyl);
        leg.position.set(sgn * 0.014, 0.056, 0);
        collar34mm.add(leg);
      }
      const lus4 = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.015, 10, 22), matButyl);
      lus4.position.set(0, -0.098, 0);
      collar34mm.add(lus4);
      gCutawayA.add(collar34mm);

      const severedTails = new THREE.Group();
      for (const sgn of [-1, 1]) {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.085, 10), matButyl);
        st.position.set(sgn * 0.015, 0.235, 0);
        severedTails.add(st);
      }
      gCutawayA.add(severedTails);

      // 3D Moisture Droplets & Inner-Liner Crack for Scene 4 X-Ray
      const xrayDrops = new THREE.Group();
      for (let d = 0; d < 6; d++) {
        const dr = new THREE.Mesh(
          new THREE.SphereGeometry(0.009, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 })
        );
        dr.position.set((d % 2 === 0 ? -1 : 1) * 0.028, 0.14 - d * 0.022, 0.14);
        xrayDrops.add(dr);
      }
      const linerCrack = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.009, 0.012),
        new THREE.MeshBasicMaterial({ color: 0xed1a3b })
      );
      linerCrack.rotation.z = -0.18;
      linerCrack.position.set(0.12, -0.065, 0.165);
      xrayDrops.add(linerCrack);
      xrayDrops.visible = false;
      gCutawayA.add(xrayDrops);

      // Scene 4 Beat A6: 3D Brass Air-Chuck + Inflation Hose for 2,3 bar inflation
      const airChuck3D = new THREE.Group();
      const acNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.058, 16), stdMat(0xeab308, 0.28, 0.86));
      acNozzle.position.set(0, 0.215, 0);
      const acCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.020, 16), stdMat(0x10b981, 0.35, 0.30));
      acCollar.position.set(0, 0.245, 0);
      const acHose = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.24, 14), stdMat(0x1e293b, 0.72, 0.12));
      acHose.rotation.z = -0.58;
      acHose.position.set(0.075, 0.335, 0);
      airChuck3D.add(acNozzle, acCollar, acHose);
      airChuck3D.visible = false;
      gCutawayA.add(airChuck3D);

      gCutawayA.visible = false;
      scene.add(gCutawayA);

      // Scene 3 Beat A3/A4: Genuine 3D FOUT Comparison Inset (1/3 too shallow & twisting needle winding veter out!)
      const gFoutInsetA = new THREE.Group();
      const foutBlock = buildCutawayTireBlock3D(THREE, { scale: 0.38 });
      gFoutInsetA.add(foutBlock.grp);
      const foutRing = new THREE.Mesh(
        new THREE.RingGeometry(0.145, 0.160, 36),
        new THREE.MeshBasicMaterial({ color: 0xed1a3b, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
      );
      foutRing.rotation.x = -Math.PI / 2;
      foutRing.position.set(0, -0.075, 0);
      gFoutInsetA.add(foutRing);
      const foutNeedle = noodpropRaw.clone(true);
      foutNeedle.scale.setScalar(0.62);
      gFoutInsetA.add(foutNeedle);
      gFoutInsetA.position.set(0.36, -0.02, -0.04);
      gFoutInsetA.visible = false;
      scene.add(gFoutInsetA);

      // ==================== GROUP 5B: DUAL 3D SPREADER TIRE BOWLS (Scene 5 Beat B2) ====================
      const gDualSpreader = new THREE.Group();
      const bowlGood = buildSpreaderTireBowl3D(THREE, false);
      bowlGood.root.position.set(-0.34, 0.0, 0);
      bowlGood.root.rotation.x = 0.48;
      const bowlBad = buildSpreaderTireBowl3D(THREE, true);
      bowlBad.root.position.set(0.34, 0.0, 0);
      bowlBad.root.rotation.x = 0.48;
      gDualSpreader.add(bowlGood.root, bowlBad.root);
      gDualSpreader.visible = false;
      scene.add(gDualSpreader);

      // ==================== GROUP 6: 3D INNER-LINER WORKBENCH (Scene 6: 6mm Boor, Ruwschijf, Vacuum, MAT) ====================
      const gWorkbench6 = new THREE.Group();
      const wbBowl = buildSpreaderTireBowl3D(THREE, false);
      wbBowl.root.scale.setScalar(1.38);
      wbBowl.root.rotation.x = 0.52;
      gWorkbench6.add(wbBowl.root);

      // Buffed circular zone + Dynamic Wet-to-MAT Vulcanisatievloeistof 3D Film!
      const buffDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.135, 0.135, 0.005, 32),
        stdMat(0x32363d, 0.88, 0.04)
      );
      buffDisc.rotation.x = 0.52;
      buffDisc.position.set(0, -0.036, 0.018);
      gWorkbench6.add(buffDisc);

      const cementMat = stdMat(0x524c3a, 0.12, 0.15);
      const cementDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.006, 32), cementMat);
      cementDisc.rotation.x = 0.52;
      cementDisc.position.set(0, -0.032, 0.020);
      cementDisc.visible = false;
      gWorkbench6.add(cementDisc);

      // 3D Rubber dust particles sucked up by vacuum
      const dustGroup = new THREE.Group();
      const dustSpheres = [];
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const rr = 0.045 + (i % 3) * 0.034;
        const ds = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 7, 6), stdMat(0x16181d, 0.90, 0.02));
        ds.position.set(Math.cos(ang) * rr, -0.02 + Math.sin(ang) * rr * 0.45, Math.sin(ang) * rr * 0.85);
        dustGroup.add(ds);
        dustSpheres.push({ mesh: ds, bx: ds.position.x, by: ds.position.y, bz: ds.position.z });
      }
      gWorkbench6.add(dustGroup);

      // 3D Low-RPM 6mm Carbide Drill
      const drill6mm = new THREE.Group();
      const drBody = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.16, 16), stdMat(0x16a34a, 0.36, 0.25));
      drBody.position.y = 0.17;
      const drChuck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.035, 14), stdMat(0x475569, 0.30, 0.82));
      drChuck.position.y = 0.075;
      const drBit = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.11, 12), stdMat(0xe2e8f0, 0.20, 0.90));
      drBit.position.y = 0.01;
      drill6mm.add(drBody, drChuck, drBit);
      gWorkbench6.add(drill6mm);

      // 3D Low-RPM Domed Ruwschijf
      const bufferTool = new THREE.Group();
      const bfDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.056, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        stdMat(0xb45309, 0.52, 0.48)
      );
      bfDome.rotation.x = Math.PI;
      bfDome.position.y = 0.028;
      const bfMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.15, 16), stdMat(0x64748b, 0.32, 0.78));
      bfMotor.position.y = 0.115;
      bufferTool.add(bfDome, bfMotor);
      gWorkbench6.add(bufferTool);

      // 3D Yellow Vacuum Nozzle + Blue Voorreiniger Bottle
      const vacNozzle = new THREE.Group();
      const vnTip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.14, 0.026), stdMat(0xfacc15, 0.38, 0.12));
      vnTip.rotation.z = -0.45;
      vnTip.position.set(0.06, 0.08, 0.02);
      const vnHose = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 14), stdMat(0x334155, 0.75, 0.10));
      vnHose.rotation.z = -0.75;
      vnHose.position.set(0.16, 0.17, 0.02);
      vacNozzle.add(vnTip, vnHose);
      gWorkbench6.add(vacNozzle);

      const cleanerBottle = new THREE.Group();
      const cbCan = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.13, 16), stdMat(0x1d4ed8, 0.32, 0.25));
      const cbPad = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.014, 0.065), stdMat(0xf8fafc, 0.80, 0.02));
      cbPad.position.set(-0.10, -0.045, 0.02);
      cleanerBottle.add(cbCan, cbPad);
      cleanerBottle.position.set(0.24, 0.08, 0.06);
      gWorkbench6.add(cleanerBottle);

      // 3D Cement Brush + Solvent Vapor Rings
      const cementBrush = new THREE.Group();
      const brHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.13, 12), stdMat(0xf59e0b, 0.40, 0.15));
      brHandle.position.y = 0.095;
      const brTip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.036, 12), stdMat(0xfef08a, 0.65, 0.05));
      brTip.position.y = 0.018;
      cementBrush.add(brHandle, brTip);
      gWorkbench6.add(cementBrush);

      const vaporRings = [];
      for (let v = 0; v < 3; v++) {
        const vr = new THREE.Mesh(
          new THREE.RingGeometry(0.04 + v * 0.025, 0.048 + v * 0.025, 28),
          new THREE.MeshBasicMaterial({ color: 0xbae6fd, side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
        );
        vr.rotation.x = -Math.PI / 2 + 0.52;
        gWorkbench6.add(vr);
        vaporRings.push(vr);
      }

      gWorkbench6.visible = false;
      scene.add(gWorkbench6);

      // ==================== GROUP 7: INVERTED 3D CUTAWAY + COMBI-PROP + DRUKROLLER (Scene 7 Beat B5b) ====================
      const gCombi7 = new THREE.Group();
      const blockB = buildCutawayTireBlock3D(THREE, { scale: 1.0, inverted: true });
      gCombi7.add(blockB.grp);

      const combipropWork = combipropRaw.clone(true);
      fixCombiBondOrange(combipropWork);
      // Orient combiprop so mushroom patch sits on top (y = +0.088) and stem/pin points downward through channel!
      combipropWork.scale.setScalar(1.68);
      combipropWork.rotation.x = Math.PI;
      gCombi7.add(combipropWork);

      const roller7 = tools3D.roller;
      gCombi7.add(roller7);

      const microBubbles = [];
      for (let b = 0; b < 8; b++) {
        const sgn = b < 4 ? -1 : 1;
        const idx = b % 4;
        const mb = new THREE.Mesh(
          new THREE.SphereGeometry(0.010, 10, 8),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
        );
        mb.position.set(sgn * (0.045 + idx * 0.032), 0.092, (idx % 2 === 0 ? 1 : -1) * 0.028);
        gCombi7.add(mb);
        microBubbles.push({ mesh: mb, sgn, baseDist: 0.045 + idx * 0.032 });
      }

      gCombi7.visible = false;
      scene.add(gCombi7);

      _bp3d = {
        THREE, swRenderer, scene, camera,
        gWheelStage, wheelRoot, wheelSpin, alertRingMesh, wheelScrewMesh, scanHoop, scanMat,
        chalkArc, chalkStick, corePuller, changerMachine, balancerRig, balOkRing,
        b6OuterStem, b6Knife, b6PastaBrush, valveGrp,
        gDualPods, podLeft, podRight, noodpropIntro, combipropIntro,
        gRoad3D, parkedCar, hazardSpheres, passingCar, techPerson, warnTri3D,
        gFlexZones3D, swLeftPivot, swRightPivot, ejectPlug,
        gCutawayA, blockA, depth23Ring, screwA, soapGroup, soapSpheres,
        tools3D, needleOnly, deformVeter, collar34mm, severedTails, xrayDrops, airChuck3D,
        gFoutInsetA, foutNeedle,
        gDualSpreader, bowlGood, bowlBad,
        gWorkbench6, buffDisc, cementDisc, dustGroup, dustSpheres,
        drill6mm, bufferTool, vacNozzle, cleanerBottle, cementBrush, vaporRings,
        gCombi7, combipropWork, roller7, microBubbles,
      };
    };

    // Backwards-compatible alias
    window.initIntro3D = window.initBandProppen3D;

    window.renderBandProppen3D = function (t, activeSceneNum, helpers) {
      if (!_bp3d) return;
      const B = _bp3d;
      const { swRenderer, scene, camera } = B;
      const cueById = helpers.cueById;

      // Hide all top-level 3D scene groups first, then activate current scene's 3D stage
      B.gWheelStage.visible = false;
      B.gDualPods.visible = false;
      B.gRoad3D.visible = false;
      B.gFlexZones3D.visible = false;
      B.gCutawayA.visible = false;
      B.gFoutInsetA.visible = false;
      B.gDualSpreader.visible = false;
      B.gWorkbench6.visible = false;
      B.gCombi7.visible = false;

      B.changerMachine.visible = false;
      B.balancerRig.visible = false;
      B.chalkArc.visible = false;
      B.chalkStick.visible = false;
      B.corePuller.visible = false;
      B.b6OuterStem.visible = false;
      B.b6Knife.visible = false;
      B.b6PastaBrush.visible = false;
      B.valveGrp.scale.setScalar(1.0);
      B.scanMat.opacity = 0.0;

      let shadows = [];
      let emrBoost = 0.85;
      let pinSpec = null;

      if (activeSceneNum === 1) {
        const c1 = cueById('s1_c1');
        const c2 = cueById('s1_c2');
        const splitT = c2.startSec - 0.16;
        if (t < splitT) {
          B.gWheelStage.visible = true;
          const rollIn = smooth(prog(t, 0.0, 1.35));
          const spinStop = 1 - Math.pow(1 - clamp01(t / 1.95), 2.8);
          const macroP = smooth(prog(t, 1.80, 3.20));

          const wx = 0.58 - 0.36 * rollIn - 0.04 * macroP;
          const wy = 0.02 - 0.24 * macroP;
          const sc = (0.84 + 0.14 * springPop(prog(t, 0.0, 0.80))) * (1.0 + 0.34 * macroP);

          B.wheelRoot.position.set(wx, wy, 0);
          B.wheelRoot.scale.setScalar(sc);
          B.wheelRoot.rotation.set(0.14 + 0.32 * macroP, -0.48 + 0.14 * Math.sin(t * 1.0) + 0.12 * macroP, 0);
          B.wheelSpin.rotation.z = -4.2 * (1 - spinStop) + 0.15 * macroP;

          if (B.alertRingMesh) {
            B.alertRingMesh.visible = true;
            const pulse = 1.0 + 0.20 * Math.sin(t * 9.5);
            B.alertRingMesh.scale.set(pulse, 1.0, pulse);
          }
          if (macroP > 0.05) {
            const cyc = ((t - 1.80) * 1.35) % 1.0;
            const rScale = 0.85 + 0.85 * cyc;
            B.scanHoop.scale.set(rScale, rScale, 1.0);
            B.scanMat.opacity = (1.0 - cyc) * 0.82 * macroP;
          }
          camera.position.set(0, 0.04, 1.46);
          camera.lookAt(0.02, 0.0, 0);
          shadows = [{ x: wx, y: -0.34, z: 0, rx: 0.33 * sc, rz: 0.20 * sc, opacity: 0.55 * (1 - 0.45 * macroP) }];
          emrBoost = 0.72;
        } else {
          B.gDualPods.visible = true;
          const popA = springPop(prog(t, splitT + 0.04, splitT + 0.68));
          const popB = springPop(prog(t, splitT + 0.18, splitT + 0.82));
          const plungeA = Math.sin((t - splitT) * 3.0) * 0.045;
          const pullB = Math.cos((t - splitT) * 2.8) * 0.042;

          B.podLeft.position.set(-0.33, -0.02, 0);
          B.podLeft.scale.setScalar(Math.max(0.01, 0.96 * popA));
          B.podLeft.rotation.set(0.22, -0.26 + 0.22 * Math.sin((t - splitT) * 1.2), 0);
          B.noodpropIntro.position.y = 0.11 + plungeA;

          B.podRight.position.set(0.33, -0.02, 0);
          B.podRight.scale.setScalar(Math.max(0.01, 0.96 * popB));
          B.podRight.rotation.set(0.22, 0.26 - 0.22 * Math.sin((t - splitT) * 1.15), 0);
          B.combipropIntro.position.y = -0.07 - pullB;

          camera.position.set(0, 0.14, 1.50);
          camera.lookAt(0, -0.01, 0);
          shadows = [
            { x: -0.33, y: -0.28, z: 0, rx: 0.24, rz: 0.16, opacity: 0.48 },
            { x:  0.33, y: -0.28, z: 0, rx: 0.24, rz: 0.16, opacity: 0.48 },
          ];
          emrBoost = 1.25;
        }
      } else if (activeSceneNum === 2) {
        const sc2 = TIMELINE.scenes[1];
        const c21 = cueById('s2_c1');
        const c22 = cueById('s2_c2');
        const c23 = cueById('s2_c3');
        if (t < c23.startSec - 0.18) {
          B.gRoad3D.visible = true;
          const blink = Math.sin(t * Math.PI * 4.2) > 0 ? 0.98 : 0.16;
          for (const hs of B.hazardSpheres) hs.material.opacity = blink;

          const passU = ((t - sc2.startSec) * 0.72) % 1.0;
          B.passingCar.position.x = -0.78 + 1.56 * passU;

          const walkU = smooth(prog(t, c21.startSec + 2.8, c22.startSec + 1.6));
          B.techPerson.position.x = 0.36 - 0.84 * walkU;
          B.techPerson.position.y = -0.148 + Math.abs(Math.sin(walkU * Math.PI * 7)) * 0.012;

          const triPop = springPop(prog(t, c22.startSec + 0.15, c22.startSec + 1.05));
          B.warnTri3D.scale.setScalar(Math.max(0.001, triPop));

          camera.position.set(-0.04, 0.44, 1.66);
          camera.lookAt(-0.06, -0.08, 0.04);
          shadows = [{ x: 0.38, y: -0.16, z: 0.12, rx: 0.24, rz: 0.12, opacity: 0.40 }];
          emrBoost = 0.90;
          if (triPop > 0.65) {
            pinSpec = { x: -0.52, y: -0.04, z: 0.14, text: '30–50 M VEILIG', color: '#10B981' };
          }
        } else {
          B.gFlexZones3D.visible = true;
          const cyc = Math.sin((t - c23.startSec) * 5.0);
          const flexAng = 0.17 + 0.15 * cyc;
          B.swLeftPivot.rotation.z = -flexAng;
          B.swRightPivot.rotation.z = flexAng;
          B.ejectPlug.position.x = -0.055 - 0.042 * (0.5 + 0.5 * cyc);
          B.ejectPlug.rotation.z = Math.PI / 2 + 0.28 * cyc;
          B.gFlexZones3D.rotation.y = 0.22 * Math.sin((t - c23.startSec) * 1.1);

          camera.position.set(0.0, 0.16, 1.38);
          camera.lookAt(0, -0.01, 0);
          shadows = [{ x: 0, y: -0.27, z: 0, rx: 0.32, rz: 0.19, opacity: 0.52 }];
          emrBoost = 0.95;
          pinSpec = { x: 0.02, y: 0.21, z: 0.05, text: 'LOOPVLAK ≤ 6 MM ✓', color: '#10B981' };
        }
      } else if (activeSceneNum === 3) {
        B.gCutawayA.visible = true;
        const cA1 = cueById('s3_c1');
        const cA2 = cueById('s3_c2');
        const cA3 = cueById('s3_c3');
        const cA4 = cueById('s3_c4');

        // Reset sub-actors
        B.gCutawayA.position.set(0, 0, 0);
        B.screwA.visible = false;
        B.soapGroup.visible = false;
        B.tools3D.pliers.visible = false;
        B.tools3D.reamer.visible = false;
        B.tools3D.knife.visible = false;
        B.needleOnly.visible = false;
        B.deformVeter.mesh.visible = false;
        B.collar34mm.visible = false;
        B.severedTails.visible = false;
        B.xrayDrops.visible = false;
        B.airChuck3D.visible = false;
        for (const cm of B.blockA.steelCordMeshes) cm.material.color.setHex(0x5f666e);

        let stepKey = 'A1';
        if (t >= cA4.startSec - 0.16) stepKey = 'A4';
        else if (t >= cA3.startSec - 0.16) stepKey = 'A3';
        else if (t >= cA2.startSec - 0.16) stepKey = 'A2';

        B.gCutawayA.rotation.y = -0.18 + 0.08 * Math.sin(t * 0.85);

        if (stepKey === 'A1') {
          const pullU = smooth(prog(t, cA1.startSec + 1.15, cA1.endSec + 0.35));
          B.screwA.visible = true;
          B.screwA.position.set(0, 0.14 * pullU, 0);
          B.tools3D.pliers.visible = true;
          B.tools3D.pliers.position.set(0, 0.145 + 0.14 * pullU, 0);
          B.soapGroup.visible = pullU < 0.45;
          for (let i = 0; i < B.soapSpheres.length; i++) {
            const s = 0.85 + 0.25 * Math.sin(t * 10 + i);
            B.soapSpheres[i].scale.setScalar(s);
          }
          pinSpec = { x: 0.04, y: 0.17 + 0.10 * pullU, z: 0.02, text: 'A1 · RECHT ERUIT', color: '#ED7C1A' };
        } else if (stepKey === 'A2') {
          B.tools3D.reamer.visible = true;
          const u = prog(t, cA2.startSec + 0.25, cA2.startSec + 3.15);
          const stroke = Math.pow(Math.sin(u * Math.PI * 3.0), 2);
          B.tools3D.reamer.position.set(0, 0.15 - 0.19 * stroke, 0);
          B.tools3D.reamer.rotation.y = u * Math.PI * 6.0;
          pinSpec = { x: 0.04, y: 0.08, z: 0.02, text: 'A2 · 3× RUIMEN', color: '#ED7C1A' };
        } else if (stepKey === 'A3') {
          B.gCutawayA.position.set(-0.11, 0, 0);
          const pushU = smooth(prog(t, cA3.startSec + 0.25, cA3.startSec + 2.25));
          B.needleOnly.visible = true;
          B.deformVeter.mesh.visible = true;
          B.deformVeter.setMorph(0.12 * pushU);
          const yOff = 0.22 * (1 - pushU);
          B.needleOnly.position.set(0, 0.085 + yOff, 0);
          B.needleOnly.rotation.set(0, 0, 0);
          B.deformVeter.mesh.position.set(0, yOff, 0);

          // 3D FOUT Inset on right: 1/3 too shallow popping back out!
          B.gFoutInsetA.visible = true;
          const shallowBounce = 0.12 + 0.045 * Math.abs(Math.sin((t - cA3.startSec) * 4.5));
          B.foutNeedle.position.set(0, shallowBounce, 0);
          B.foutNeedle.rotation.set(0, 0, 0.08 * Math.sin(t * 7.0));
          B.gFoutInsetA.rotation.y = 0.22;

          pinSpec = { x: -0.09, y: -0.055, z: 0.04, text: 'A3 · 2/3 DIEPTE ✓', color: '#10B981' };
        } else {
          // A4: Fast straight pull (0 twist!) expanding 3D mushroom borg-lus + 3D twisting-needle FOUT inset!
          B.gCutawayA.position.set(-0.11, 0, 0);
          const pw = cA4.pauseWinSec || [cA4.startSec + 2.0, cA4.startSec + 2.66];
          const yankU = smooth(prog(t, pw[0] - 0.12, pw[0] + 0.46));
          B.needleOnly.visible = yankU < 0.96;
          B.needleOnly.position.set(0, 0.085 + 0.30 * yankU, 0);
          B.needleOnly.rotation.set(0, 0, 0); // Strictly ZERO rotation on GOED!
          B.deformVeter.mesh.visible = true;
          B.deformVeter.mesh.position.set(0, 0, 0);
          B.deformVeter.setMorph(0.12 + 0.88 * yankU);

          // 3D FOUT Inset on right: twisting 180+ deg winds the veter right back out of the channel!
          B.gFoutInsetA.visible = true;
          const foutCyc = ((t - cA4.startSec) * 0.55) % 1.0;
          const foutLift = smooth(foutCyc);
          B.foutNeedle.position.set(0, 0.04 + 0.18 * foutLift, 0);
          B.foutNeedle.rotation.set(0, foutLift * Math.PI * 2.5, 0);
          B.gFoutInsetA.rotation.y = 0.22;

          pinSpec = { x: -0.06, y: -0.10, z: 0.04, text: 'A4 · 3D BORG-LUS ✓', color: '#10B981' };
        }

        camera.position.set(0.08, 0.25, 1.48);
        camera.lookAt(0.02, 0.04, 0);
        shadows = stepKey === 'A3' || stepKey === 'A4'
          ? [
              { x: -0.11, y: -0.24, z: 0, rx: 0.34, rz: 0.20, opacity: 0.50 },
              { x:  0.36, y: -0.21, z: -0.04, rx: 0.14, rz: 0.09, opacity: 0.38 },
            ]
          : [{ x: 0, y: -0.24, z: 0, rx: 0.38, rz: 0.22, opacity: 0.50 }];
        emrBoost = 0.88;
      } else if (activeSceneNum === 4) {
        B.gCutawayA.visible = true;
        B.gCutawayA.position.set(0, 0, 0);
        const cA5 = cueById('s4_c1');
        const cA6 = cueById('s4_c2');
        const pw5 = cA5.pauseWinSec || [cA5.startSec + 1.9, cA5.startSec + 2.32];
        const sliceU = smooth(prog(t, pw5[0] - 0.22, pw5[1] + 0.20));
        const pumpPhase = t >= pw5[1] + 0.12 && t < cA6.startSec - 0.08;
        const xrayU = smooth(prog(t, cA6.startSec + 0.35, cA6.endSec - 0.25));

        B.screwA.visible = false;
        B.soapGroup.visible = t >= cA5.endSec - 0.55 && t < cA6.startSec + 0.55;
        B.tools3D.pliers.visible = false;
        B.tools3D.reamer.visible = false;
        B.needleOnly.visible = false;
        B.deformVeter.mesh.visible = false;
        B.collar34mm.visible = true;

        B.tools3D.knife.visible = t < pw5[1] + 0.18;
        B.tools3D.knife.position.set(-0.22 + 0.44 * sliceU, 0.195, 0.02);

        B.severedTails.visible = sliceU < 0.94;
        B.severedTails.position.set(0.18 * sliceU, 0.08 * sliceU, 0);
        B.severedTails.rotation.z = -1.4 * sliceU;

        // 3D Brass Air-Chuck engaging for 2,3 bar inflation!
        B.airChuck3D.visible = pumpPhase;
        if (pumpPhase) {
          const chPop = springPop(prog(t, pw5[1] + 0.12, pw5[1] + 0.60));
          B.airChuck3D.position.set(0.14, 0.08 * (1 - chPop), 0.04);
        }

        // X-Ray rust bloom on 3D steel belt cords + moisture droplets
        B.xrayDrops.visible = xrayU > 0.05;
        for (let i = 0; i < B.blockA.steelCordMeshes.length; i++) {
          const cm = B.blockA.steelCordMeshes[i];
          if (xrayU > 0.05 && (i === 4 || i === 5 || i === 6 || i === 7)) {
            cm.material.color.setRGB(
              0.37 + 0.42 * xrayU,
              0.40 - 0.15 * xrayU,
              0.43 - 0.35 * xrayU
            );
          } else {
            cm.material.color.setHex(0x5f666e);
          }
        }

        if (xrayU > 0.25) {
          pinSpec = { x: 0.05, y: 0.045, z: 0.12, text: 'ROEST IN STAALGORDEL!', color: '#ED1A3B' };
        } else if (pumpPhase) {
          pinSpec = { x: 0.16, y: 0.23, z: 0.04, text: 'A6 · POMP 2,3 BAR ✓', color: '#10B981' };
        } else {
          pinSpec = { x: 0.03, y: 0.185, z: 0.03, text: 'A5 · 3–4 MM KRAAG ✓', color: '#ED7C1A' };
        }

        B.gCutawayA.rotation.y = -0.14 + 0.10 * Math.sin(t * 0.8);
        camera.position.set(0.12, 0.22, 1.38);
        camera.lookAt(0, 0.02, 0);
        shadows = [{ x: 0, y: -0.24, z: 0, rx: 0.38, rz: 0.22, opacity: 0.50 }];
        emrBoost = 0.80;
      } else if (activeSceneNum === 5) {
        const cB1 = cueById('s5_c1');
        const cB2 = cueById('s5_c2');
        if (t < cB2.startSec - 0.18) {
          B.gWheelStage.visible = true;
          B.changerMachine.visible = true;
          if (B.alertRingMesh) B.alertRingMesh.visible = false;

          B.wheelRoot.position.set(0.12, -0.02, 0);
          B.wheelRoot.scale.setScalar(0.88);
          B.wheelRoot.rotation.set(0.08, -0.20, 0);
          B.wheelSpin.rotation.z = 0.0;

          const chalkU = smooth(prog(t, cB1.startSec + 0.25, cB1.startSec + 1.85));
          B.chalkArc.visible = chalkU > 0.08;
          B.chalkStick.visible = t < cB1.startSec + 2.15;
          B.chalkStick.position.set(0.04 + 0.16 * chalkU, 0.20, 0.14);

          const coreU = smooth(prog(t, cB1.startSec + 2.0, cB1.endSec + 0.35));
          B.corePuller.visible = t >= cB1.startSec + 1.85;
          B.corePuller.position.set(0.12, 0.21 + 0.05 * coreU, 0.09);
          B.corePuller.rotation.y = coreU * Math.PI * 5.0;

          camera.position.set(-0.04, 0.08, 1.54);
          camera.lookAt(-0.08, 0.0, 0);
          shadows = [
            { x: -0.46, y: -0.33, z: -0.06, rx: 0.22, rz: 0.16, opacity: 0.45 },
            { x:  0.12, y: -0.33, z: 0.0,   rx: 0.30, rz: 0.18, opacity: 0.52 },
          ];
          emrBoost = 1.15;
          pinSpec = B.corePuller.visible
            ? { x: 0.14, y: 0.22, z: 0.09, text: '0,0 BAR DRUKLOOS ✓', color: '#10B981' }
            : { x: 0.14, y: 0.19, z: 0.09, text: 'GEEL KRIJT BIJ VENTIEL', color: '#FACC15' };
        } else {
          B.gDualSpreader.visible = true;
          const dt = t - cB2.startSec;
          B.bowlGood.root.rotation.y = -0.18 + 0.14 * Math.sin(dt * 1.2);
          B.bowlBad.root.rotation.y = 0.18 - 0.14 * Math.sin(dt * 1.2);
          for (const cr of B.bowlBad.crumbs) {
            cr.mesh.position.y = -0.018 + 0.008 * Math.abs(Math.sin(dt * 3.5 + cr.phase));
          }
          camera.position.set(0, 0.26, 1.46);
          camera.lookAt(0, -0.02, 0);
          shadows = [
            { x: -0.34, y: -0.27, z: 0, rx: 0.26, rz: 0.18, opacity: 0.48 },
            { x:  0.34, y: -0.27, z: 0, rx: 0.26, rz: 0.18, opacity: 0.48 },
          ];
          emrBoost = 1.20;
        }
      } else if (activeSceneNum === 6) {
        B.gWorkbench6.visible = true;
        const cB3 = cueById('s6_c1');
        const cB4 = cueById('s6_c2');
        const cB5 = cueById('s6_c3');

        let step6 = 'B3';
        if (t >= cB5.startSec - 0.16) step6 = 'B5';
        else if (t >= cB4.startSec - 0.16) step6 = 'B4';

        B.drill6mm.visible = false;
        B.bufferTool.visible = false;
        B.vacNozzle.visible = false;
        B.cleanerBottle.visible = false;
        B.cementBrush.visible = false;
        for (const vr of B.vaporRings) vr.material.opacity = 0;

        if (step6 === 'B3') {
          const inBuff = t >= cB3.startSec + 1.95;
          B.cementDisc.visible = false;
          B.buffDisc.visible = inBuff;
          B.dustGroup.visible = inBuff;
          if (!inBuff) {
            B.drill6mm.visible = true;
            const dU = smooth(prog(t, cB3.startSec + 0.2, cB3.startSec + 1.8));
            B.drill6mm.position.set(0, 0.12 - 0.11 * Math.sin(dU * Math.PI), 0.02);
            B.drill6mm.rotation.y = t * 14.0;
            pinSpec = { x: 0.05, y: 0.08, z: 0.02, text: '6 MM BOOR (LAGE TOEREN)', color: '#10B981' };
          } else {
            B.bufferTool.visible = true;
            const ang = t * 5.2;
            B.bufferTool.position.set(Math.cos(ang) * 0.065, 0.02, 0.02 + Math.sin(ang) * 0.045);
            B.bufferTool.rotation.y = t * 9.0;
            for (const ds of B.dustSpheres) {
              ds.mesh.visible = true;
              ds.mesh.position.set(ds.bx, ds.by, ds.bz);
            }
            pinSpec = { x: 0.09, y: 0.04, z: 0.04, text: 'RUWSCHIJF LAGE TOEREN', color: '#10B981' };
          }
        } else if (step6 === 'B4') {
          B.buffDisc.visible = true;
          B.cementDisc.visible = false;
          const vacU = smooth(prog(t, cB4.startSec + 0.15, cB4.startSec + 2.40));
          const inWipe = t >= cB4.startSec + 2.25;
          B.vacNozzle.visible = !inWipe;
          B.vacNozzle.position.set(-0.08 + 0.16 * Math.sin(t * 5.0), 0.01, 0.02);
          B.dustGroup.visible = vacU < 0.96;
          for (let i = 0; i < B.dustSpheres.length; i++) {
            const ds = B.dustSpheres[i];
            const suck = clamp01(vacU * 1.35 - (i / B.dustSpheres.length) * 0.35);
            ds.mesh.visible = suck < 0.98;
            ds.mesh.position.set(ds.bx * (1 - suck), ds.by + 0.12 * suck, ds.bz * (1 - suck));
          }
          B.cleanerBottle.visible = inWipe;
          if (inWipe) {
            B.cleanerBottle.position.x = 0.16 + 0.06 * Math.sin(t * 6.0);
          }
          pinSpec = { x: 0.08, y: 0.05, z: 0.03, text: inWipe ? 'VOORREINIGER (VETVRIJ)' : 'DROOG WEGZUIGEN ✓', color: '#10B981' };
        } else {
          // B5a: Brush applies thin Vulkanisatievloeistof -> visible wet mirror-gloss to 100% MAT transition!
          B.buffDisc.visible = true;
          B.dustGroup.visible = false;
          B.cementDisc.visible = true;
          const dryU = smooth(prog(t, cB5.startSec + 0.85, cB5.endSec - 0.30));
          B.cementBrush.visible = t < cB5.startSec + 1.35;
          B.cementBrush.position.set(0.06 * Math.cos(t * 7.0), 0.01, 0.02 + 0.04 * Math.sin(t * 7.0));

          // Wet gloss: shininess 148, specStr 1.38 -> 100% MAT: shininess 9, specStr 0.05!
          B.cementDisc.userData._customShininess = 148 - 139 * dryU;
          B.cementDisc.userData._customSpecStr = 1.38 - 1.33 * dryU;
          B.cementDisc.material.color.setRGB(0.24 + 0.12 * dryU, 0.23 + 0.11 * dryU, 0.19 + 0.10 * dryU);

          for (let v = 0; v < B.vaporRings.length; v++) {
            const cyc = ((t * 0.9 + v * 0.33) % 1.0);
            B.vaporRings[v].position.set(0, 0.01 + 0.14 * cyc, 0.02);
            B.vaporRings[v].scale.setScalar(0.75 + 0.55 * cyc);
            B.vaporRings[v].material.opacity = (1 - cyc) * (1 - dryU) * 0.55;
          }
          pinSpec = {
            x: 0.10, y: -0.02, z: 0.04,
            text: dryU > 0.72 ? '100% MAT GEDROOGD ✓' : 'NOG NAT (WACHT 5–10 MIN)',
            color: dryU > 0.72 ? '#10B981' : '#F59E0B',
          };
        }

        camera.position.set(0.0, 0.36, 1.26);
        camera.lookAt(0, -0.02, 0);
        shadows = [{ x: 0, y: -0.30, z: 0, rx: 0.36, rz: 0.22, opacity: 0.52 }];
        emrBoost = 1.25;
      } else if (activeSceneNum === 7) {
        const cB5b = cueById('s7_c1');
        const cB6a = cueById('s7_c2');
        const cB6b = cueById('s7_c3');

        if (t < cB6a.startSec - 0.18) {
          B.gCombi7.visible = true;
          const pullU = smooth(prog(t, cB5b.startSec + 0.15, cB5b.startSec + 1.55));
          // Combi-prop pulls downward van binnenuit until mushroom patch seats flush at y = -0.016 (patch head at y = +0.085 on Inner liner!)
          B.combipropWork.position.set(0, 0.16 - 0.176 * pullU, 0);

          const rollU = prog(t, cB5b.startSec + 1.55, cB5b.endSec - 0.12);
          B.roller7.visible = pullU > 0.88;
          let rx = 0;
          if (rollU > 0) {
            const pass = Math.min(3, Math.floor(rollU * 4));
            const sub = (rollU * 4) - pass;
            const dir = pass % 2 === 0 ? -1 : 1;
            rx = dir * 0.165 * Math.sin(sub * Math.PI * 0.5);
          }
          B.roller7.position.set(rx, 0.106, 0.01);
          B.tools3D.rlWheelGrp.rotation.z = -rx * 24.0;

          for (const mb of B.microBubbles) {
            const outDist = mb.baseDist + 0.15 * rollU;
            mb.mesh.visible = rollU < 0.94;
            mb.mesh.position.x = mb.sgn * outDist;
            mb.mesh.material.opacity = 0.85 * (1 - rollU);
          }

          B.gCombi7.rotation.y = 0.16 * Math.sin(t * 0.8);
          camera.position.set(0.14, 0.25, 1.38);
          camera.lookAt(0, 0.02, 0);
          shadows = [{ x: 0, y: -0.25, z: 0, rx: 0.38, rz: 0.22, opacity: 0.50 }];
          emrBoost = 1.30;
          pinSpec = {
            x: 0.09, y: 0.085, z: 0.04,
            text: B.roller7.visible ? 'ROL MIDDEN → BUITEN ✓' : 'ORANJE HECHTLAAG (#ED7C1A)',
            color: '#ED7C1A',
          };
        } else {
          // Beat B6: 0 mm flush knife trim -> new 3D valve + montagepasta on chalk alignment -> 0 g | 0 g balance spin!
          B.gWheelStage.visible = true;
          B.balancerRig.visible = true;
          B.chalkArc.visible = true;
          if (B.alertRingMesh) B.alertRingMesh.visible = false;
          if (B.wheelScrewMesh) B.wheelScrewMesh.visible = false;

          B.wheelRoot.position.set(0.08, 0.01, 0);
          B.wheelRoot.scale.setScalar(0.88);
          B.wheelRoot.rotation.set(0.06, -0.22, 0);

          if (t < cB6b.startSec - 0.10) {
            const b6U = prog(t, cB6a.startSec, cB6a.endSec);
            B.wheelSpin.rotation.z = 0.0;
            B.balOkRing.material.opacity = 0.0;

            if (b6U < 0.46) {
              // Sub-beat 1: 3D knife cutting protruding combi-prop stem 0 mm flush with tread!
              const cutU = smooth(b6U / 0.46);
              B.b6OuterStem.visible = cutU < 0.85;
              B.b6OuterStem.scale.y = Math.max(0.05, 1.0 - 0.88 * cutU);
              B.b6Knife.visible = true;
              B.b6Knife.position.set(-0.08 + 0.30 * cutU, 0.32, 0.05);
              pinSpec = { x: 0.10, y: 0.31, z: 0.04, text: '0 MM VLAK AFSNIJDEN ✓', color: '#10B981' };
            } else {
              // Sub-beat 2: New 3D valve pop + montagepasta brush on yellow chalk stripe!
              const vPop = springPop((b6U - 0.46) / 0.54);
              B.valveGrp.scale.setScalar(0.75 + 0.40 * vPop);
              B.b6PastaBrush.visible = true;
              const swp = (b6U - 0.46) / 0.54;
              B.b6PastaBrush.position.set(0.02 + 0.14 * Math.sin(swp * Math.PI * 2), 0.19, 0.12);
              B.b6PastaBrush.rotation.z = -0.35;
              pinSpec = { x: 0.10, y: 0.19, z: 0.08, text: 'NIEUW VENTIEL + PASTA OP KRIJT', color: '#FACC15' };
            }
          } else {
            const spinU = clamp01((t - cB6b.startSec) / 3.1);
            const decel = 1 - Math.pow(1 - spinU, 2.6);
            B.wheelSpin.rotation.z = -decel * Math.PI * 8.0;
            B.balOkRing.material.opacity = spinU > 0.78 ? smooth((spinU - 0.78) / 0.22) * 0.88 : 0.0;
            if (spinU > 0.76) {
              pinSpec = { x: 0.12, y: 0.04, z: 0.08, text: 'BALANS: 0 G | 0 G ✓', color: '#10B981' };
            }
          }

          camera.position.set(0.02, 0.06, 1.54);
          camera.lookAt(-0.04, 0.0, 0);
          shadows = [
            { x: -0.36, y: -0.32, z: -0.08, rx: 0.22, rz: 0.16, opacity: 0.45 },
            { x:  0.08, y: -0.32, z: 0.0,   rx: 0.32, rz: 0.19, opacity: 0.52 },
          ];
          emrBoost = 1.35;
        }
      } else {
        // Scene 8: Dual 3D Turntable Cutaway Summary Pods (upper 3D arena above Korte Tips & Trucs cheat-sheet!)
        B.gDualPods.visible = true;
        B.podLeft.position.set(-0.34, 0.12, 0);
        B.podLeft.scale.setScalar(0.84);
        B.podLeft.rotation.set(0.24, t * 0.85, 0);
        B.noodpropIntro.position.y = 0.09;

        B.podRight.position.set(0.34, 0.12, 0);
        B.podRight.scale.setScalar(0.84);
        B.podRight.rotation.set(0.24, -t * 0.85, 0);
        B.combipropIntro.position.y = -0.07;

        camera.position.set(0, 0.14, 1.54);
        camera.lookAt(0, -0.02, 0);
        shadows = [
          { x: -0.34, y: -0.09, z: 0, rx: 0.21, rz: 0.13, opacity: 0.38 },
          { x:  0.34, y: -0.09, z: 0, rx: 0.21, rz: 0.13, opacity: 0.38 },
        ];
        emrBoost = 1.25;
      }

      if (activeSceneNum === 1 && B.wheelScrewMesh) B.wheelScrewMesh.visible = true;
      swRenderer.renderScene(scene, camera, { emrBoost, shadows });

      // Update 3D-to-2D projected callout pin (#bp-3d-pin) via project3DtoStage
      const pinEl = document.getElementById('bp-3d-pin');
      if (pinEl) {
        if (pinSpec) {
          const pr = swRenderer.project(pinSpec.x, pinSpec.y, pinSpec.z, camera);
          if (pr.visible && pr.x >= 80 && pr.x <= 860 && pr.y >= 105 && pr.y <= 665) {
            pinEl.style.display = 'flex';
            pinEl.style.left = (24 + pr.x).toFixed(1) + 'px';
            pinEl.style.top = (20 + pr.y).toFixed(1) + 'px';
            const dotEl = document.getElementById('bp-pin-dot');
            const lblEl = document.getElementById('bp-pin-lbl');
            if (dotEl) dotEl.style.background = pinSpec.color || '#10B981';
            if (lblEl) {
              lblEl.textContent = pinSpec.text;
              lblEl.style.borderColor = pinSpec.color || '#10B981';
            }
          } else {
            pinEl.style.display = 'none';
          }
        } else {
          pinEl.style.display = 'none';
        }
      }
    };
  `;
}

module.exports = { buildSculta3dScript };
