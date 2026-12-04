// scene.js — the 3D world: KARTHA collapsing, four worlds, the debris
// ring, SS KESTREL with a live plume and drift vector, the slingshot arc.
// All textures are painted on canvas at load — no network, no image files.

import * as THREE from 'three';

export function makeKarthaTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const base = g.createLinearGradient(0, 0, 0, 256);
  base.addColorStop(0, '#ff9a3c'); base.addColorStop(0.5, '#e85d04');
  base.addColorStop(1, '#7f1d1d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 256);
  // granulation: hundreds of hot cells
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 512, y = Math.random() * 256;
    const r = 3 + Math.random() * 14;
    const hot = Math.random();
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = hot < 0.5
      ? `rgba(255,${140 + Math.floor(Math.random() * 90)},40,${0.12 + Math.random() * 0.25})`
      : `rgba(120,20,8,${0.15 + Math.random() * 0.3})`;
    g.fill();
  }
  // bright limb streaks
  for (let i = 0; i < 40; i++) {
    const y = Math.random() * 256;
    g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(170, y - 14 + Math.random() * 28, 340, y - 14 + Math.random() * 28, 512, y);
    g.strokeStyle = `rgba(255,190,90,${0.08 + Math.random() * 0.16})`;
    g.lineWidth = 1 + Math.random() * 3; g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeBandedTexture(base1, base2, base3) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const bands = [base1, base2, base3, base2, base1, base3, base2];
  let y = 0;
  for (let i = 0; i < bands.length; i++) {
    const h = 256 / bands.length;
    g.fillStyle = bands[i]; g.fillRect(0, y, 512, h);
    // turbulence inside each band
    for (let j = 0; j < 60; j++) {
      g.beginPath();
      g.ellipse(Math.random() * 512, y + Math.random() * h, 8 + Math.random() * 26, 2 + Math.random() * 5, 0, 0, Math.PI * 2);
      g.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`;
      g.fill();
    }
    y += h;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeMoonTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#b8c4cc'; g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * 256, y = Math.random() * 128, r = 1 + Math.random() * 7;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = `rgba(70,90,105,${0.15 + Math.random() * 0.35})`; g.fill();
    g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.55, 0, Math.PI * 2);
    g.fillStyle = `rgba(230,240,245,${0.12 + Math.random() * 0.2})`; g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeRingTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 16;
  const g = c.getContext('2d');
  for (let x = 0; x < 256; x++) {
    const a = 0.25 + 0.55 * Math.abs(Math.sin(x * 0.11)) * Math.random();
    g.fillStyle = `rgba(${190 + Math.floor(Math.random() * 40)},${170 + Math.floor(Math.random() * 30)},130,${a})`;
    g.fillRect(x, 0, 1, 16);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeGlowSprite(color) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, color); grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04050c);
  scene.fog = new THREE.FogExp2(0x04050c, 0.012);

  const camera = new THREE.PerspectiveCamera(55, 1280 / 800, 0.1, 200);
  camera.position.set(0, 1.6, 15);

  // ---- lights: KARTHA is the key light, cool rim from the far side ----
  const karthaLight = new THREE.PointLight(0xff7a2a, 900, 120, 1.6);
  karthaLight.position.set(-14, 2, -14);
  scene.add(karthaLight);
  // warm key from the camera side so KARTHA's painted surface reads
  const key = new THREE.DirectionalLight(0xffd9a0, 1.6);
  key.position.set(2, 5, 18);
  scene.add(key);
  scene.add(new THREE.AmbientLight(0x223044, 1.4));
  const rim = new THREE.DirectionalLight(0x7fb4ff, 1.1);
  rim.position.set(18, 8, 10);
  scene.add(rim);

  // ---- starfield ----
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(1600 * 3);
  for (let i = 0; i < 1600; i++) {
    const r = 40 + Math.random() * 60;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    starPos[i * 3 + 1] = r * Math.cos(ph) * 0.6;
    starPos[i * 3 + 2] = -Math.abs(r * Math.sin(ph) * Math.sin(th)) - 5;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xcfe0ff, size: 0.14, sizeAttenuation: true,
  })));

  // ---- KARTHA, the collapsing red giant ----
  const kartha = new THREE.Mesh(
    new THREE.SphereGeometry(7, 48, 32),
    new THREE.MeshStandardMaterial({
      map: makeKarthaTexture(), emissive: 0x992200, emissiveIntensity: 0.4,
      roughness: 0.9, metalness: 0,
    }),
  );
  kartha.position.set(-15, 2.5, -20);
  scene.add(kartha);
  const karthaGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowSprite('rgba(255,110,30,0.85)'), transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  karthaGlow.scale.set(26, 26, 1);
  karthaGlow.position.copy(kartha.position);
  scene.add(karthaGlow);

  // ---- VESK, the ice moon (destination) ----
  const vesk = new THREE.Mesh(
    new THREE.SphereGeometry(1.7, 32, 24),
    new THREE.MeshStandardMaterial({
      map: makeMoonTexture(), color: 0xbfe0f0, roughness: 0.55, metalness: 0.05,
    }),
  );
  vesk.position.set(6.5, 3.6, -12);
  scene.add(vesk);
  const veskRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.05, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0x9fd4e8, transparent: true, opacity: 0.5 }),
  );
  veskRing.position.copy(vesk.position);
  veskRing.rotation.x = Math.PI / 2.6;
  scene.add(veskRing);

  // ---- THALOS, banded gas giant ----
  const thalos = new THREE.Mesh(
    new THREE.SphereGeometry(3.6, 40, 28),
    new THREE.MeshStandardMaterial({
      map: makeBandedTexture('#d99a4e', '#f2d5a0', '#8a5a2b'), roughness: 0.8,
    }),
  );
  thalos.position.set(14, -3.5, -24);
  scene.add(thalos);

  // ---- ringed world, upper right ----
  const ringed = new THREE.Mesh(
    new THREE.SphereGeometry(2.3, 36, 26),
    new THREE.MeshStandardMaterial({
      map: makeBandedTexture('#7fa8c9', '#d9c9a3', '#5a7a99'), roughness: 0.75,
    }),
  );
  ringed.position.set(11, 6.5, -17);
  scene.add(ringed);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(3.1, 5.2, 64),
    new THREE.MeshBasicMaterial({
      map: makeRingTexture(), transparent: true, side: THREE.DoubleSide, opacity: 0.9,
    }),
  );
  ring.position.copy(ringed.position);
  ring.rotation.x = Math.PI / 2.35;
  ring.rotation.y = 0.35;
  scene.add(ring);

  // ---- cratered moon, lower left of centre ----
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 28, 20),
    new THREE.MeshStandardMaterial({ map: makeMoonTexture(), roughness: 0.95 }),
  );
  moon.position.set(-4.5, -5.2, -10);
  scene.add(moon);

  // ---- debris ring around KARTHA ----
  const debrisGeo = new THREE.DodecahedronGeometry(0.22, 0);
  const debrisMat = new THREE.MeshStandardMaterial({ color: 0x6b5a4a, roughness: 1 });
  const debris = new THREE.InstancedMesh(debrisGeo, debrisMat, 150);
  const dummy = new THREE.Object3D();
  const debrisSeeds = [];
  for (let i = 0; i < 150; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 8.8 + Math.random() * 2.7;
    const x = kartha.position.x + Math.cos(a) * r;
    const y = kartha.position.y + (Math.random() - 0.5) * 3.2;
    const z = kartha.position.z + Math.sin(a) * r * 0.7;
    dummy.position.set(x, y, z);
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    const s = 0.3 + Math.random() * 0.8;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    debris.setMatrixAt(i, dummy.matrix);
    debrisSeeds.push({ a, r, y, s, sp: 0.02 + Math.random() * 0.05 });
  }
  scene.add(debris);

  // ---- SS KESTREL, the ship: a dart you know at a glance ----
  const ship = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xc8d8ea, roughness: 0.3, metalness: 0.6,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x2a3648, roughness: 0.5, metalness: 0.7,
  });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.6, 12), hullMat);
  nose.rotation.z = -Math.PI / 2;
  nose.position.x = 1.3;
  ship.add(nose);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.62, 2.4, 12), hullMat);
  body.rotation.z = Math.PI / 2;
  ship.add(body);
  // swept wings — two panels angled back, so the dart reads from above too
  const wingGeo = new THREE.BoxGeometry(1.1, 0.06, 1.0);
  const wingL = new THREE.Mesh(wingGeo, darkMat);
  wingL.position.set(-0.85, 0, 0.72);
  wingL.rotation.y = -0.55;
  ship.add(wingL);
  const wingR = new THREE.Mesh(wingGeo, darkMat);
  wingR.position.set(-0.85, 0, -0.72);
  wingR.rotation.y = 0.55;
  ship.add(wingR);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.06), darkMat);
  fin.position.set(-0.85, 0.32, 0);
  fin.rotation.z = 0.5;
  ship.add(fin);
  const cockpit = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 16, 12),
    new THREE.MeshStandardMaterial({
      color: 0x66d9ff, roughness: 0.1, metalness: 0.2,
      emissive: 0x1a5a7a, emissiveIntensity: 0.7,
    }),
  );
  cockpit.position.set(0.7, 0.38, 0);
  cockpit.scale.set(1.1, 0.6, 0.7);
  ship.add(cockpit);
  // navigation lights — the silhouette reads at a glance
  const navRed = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xff3b30 }),
  );
  navRed.position.set(-0.7, 0.1, 1.32);
  ship.add(navRed);
  const navGreen = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0x30ff70 }),
  );
  navGreen.position.set(-0.7, 0.1, -1.32);
  ship.add(navGreen);
  const navWhite = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  navWhite.position.set(2.6, 0.05, 0);
  ship.add(navWhite);
  // engine glow + plume (the feel beat: live thrust you can see)
  const engine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.42, 0.5, 12),
    new THREE.MeshBasicMaterial({ color: 0xffc46b }),
  );
  engine.rotation.z = Math.PI / 2;
  engine.position.x = -1.35;
  ship.add(engine);
  const plume = new THREE.Mesh(
    new THREE.ConeGeometry(0.34, 1.7, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffa63d, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false,
    }),
  );
  plume.rotation.z = Math.PI / 2;
  plume.position.x = -2.25;
  ship.add(plume);
  const plumeCore = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 1.1, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfff2c0, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false,
    }),
  );
  plumeCore.rotation.z = Math.PI / 2;
  plumeCore.position.x = -1.95;
  ship.add(plumeCore);
  ship.position.set(0, 0.2, 0);
  ship.rotation.z = 0.08;
  scene.add(ship);

  // ---- drift vector: a line + arrow showing where you are REALLY going ----
  const driftGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(3.4, 0.9, 0),
  ]);
  const driftLine = new THREE.Line(driftGeo, new THREE.LineDashedMaterial({
    color: 0x9feaff, dashSize: 0.35, gapSize: 0.22, transparent: true, opacity: 1.0,
  }));
  driftLine.computeLineDistances();
  driftLine.position.set(0.4, 0.2, 0.1);
  scene.add(driftLine);
  const driftHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.5, 8),
    new THREE.MeshBasicMaterial({ color: 0x7fe0ff }),
  );
  driftHead.rotation.z = -Math.PI / 2 - 0.26;
  driftHead.position.set(3.9, 1.05, 0.1);
  scene.add(driftHead);

  // ---- slingshot arc around KARTHA, dashed, through the ship ----
  const arcPts = [];
  for (let i = 0; i <= 60; i++) {
    const t = (i / 60) * Math.PI * 1.15;
    arcPts.push(new THREE.Vector3(
      kartha.position.x + Math.cos(t + 0.5) * 10.5,
      kartha.position.y + Math.sin(t * 0.6) * 2.2 + 0.4,
      kartha.position.z + 6 + Math.sin(t) * 4,
    ));
  }
  const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
  const arc = new THREE.Line(arcGeo, new THREE.LineDashedMaterial({
    color: 0xffd34d, dashSize: 0.5, gapSize: 0.3, transparent: true, opacity: 0.95,
  }));
  arc.computeLineDistances();
  scene.add(arc);

  // ---- derelict K-7: a broken hull the discovery shot boards ----
  const derelict = new THREE.Group();
  const dHull = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 3.2, 10),
    new THREE.MeshStandardMaterial({ color: 0x5a4a38, roughness: 1, metalness: 0.3 }),
  );
  dHull.rotation.z = Math.PI / 2.4;
  derelict.add(dHull);
  const dPanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.06, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x2a3a4a, roughness: 0.6, metalness: 0.6 }),
  );
  dPanel.position.set(0.8, 0.7, 0.4);
  dPanel.rotation.z = 0.4;
  derelict.add(dPanel);
  const dBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd34d }),
  );
  dBeacon.position.set(-1.4, 0.5, 0.3);
  derelict.add(dBeacon);
  derelict.position.set(-3.5, -3.0, -1.5); // in the ship's flight plane (z~0) so WASD can reach it
  derelict.rotation.set(0.2, 0.4, -0.3);
  derelict.visible = false; // only the discovery framing shows it close
  scene.add(derelict);

  let t = 0;
  function update(dt, mode) {
    t += dt;
    // KARTHA breathes; the collapse is a living threat, not a still
    const pulse = 1 + Math.sin(t * 0.9) * 0.012;
    kartha.scale.set(pulse, pulse, pulse);
    karthaGlow.material.opacity = 0.75 + Math.sin(t * 0.9) * 0.15;
    // debris drifts around the giant
    for (let i = 0; i < 150; i++) {
      const s = debrisSeeds[i];
      const a = s.a + t * s.sp;
      dummy.position.set(
        kartha.position.x + Math.cos(a) * s.r,
        s.y + Math.sin(t * 0.5 + i) * 0.15,
        kartha.position.z + Math.sin(a) * s.r * 0.7,
      );
      dummy.rotation.set(i, a, 0);
      dummy.scale.set(s.s, s.s, s.s);
      dummy.updateMatrix();
      debris.setMatrixAt(i, dummy.matrix);
    }
    debris.instanceMatrix.needsUpdate = true;
    // plume flicker — thrust you can see
    const f = 0.9 + Math.sin(t * 23) * 0.08 + Math.sin(t * 41) * 0.05;
    plume.scale.set(f, 1, f);
    plumeCore.scale.set(f, 1, f);
    plume.material.opacity = 0.7 + Math.sin(t * 17) * 0.15;
    // derelict beacon blinks
    dBeacon.material.color.setHex(Math.sin(t * 4) > 0 ? 0xffd34d : 0x8a6a1a);
    if (mode === 'discovery') derelict.visible = true;
  }

  return {
    scene, camera, ship, plume, driftLine, driftHead, arc, derelict, kartha, vesk,
    update,
  };
}
