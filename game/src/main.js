// main.js — bootstrap, game loop, input. A complete playable game:
// thrust (WASD, fuel drains, plume + drift vector answer), scan (Space,
// a pulse that answers with a named find), the slingshot decision (1/2,
// priced and relic-modified), boarding the derelict (B, when close),
// contracts board (C). In ?shot= mode the frame is frozen on the
// canonical save state — no input mutates anything.

import * as THREE from 'three';
import { SAVE, LOG, DECISION } from './state.js';
import { buildScene } from './scene.js';
import { renderHUD } from './hud.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot') || null; // cover | decision | ledger | discovery
const seed = Number(params.get('seed') || 1);
let rngState = seed * 2654435761 >>> 0;
function rng() {
  rngState = (rngState * 1664525 + 1013904223) >>> 0;
  return rngState / 4294967296;
}
// deterministic textures: the scene paints with Math.random, so seed it
// once per load — every capture of the same shot looks the same.
const _random = Math.random;
Math.random = rng;

// ---- live state (a mutable copy of the canonical save) ----
const live = {
  fuel: SAVE.fuel,
  hull: SAVE.hull,
  salvage: SAVE.salvage,
  score: SAVE.score,
  collapseSec: SAVE.collapseSec,
  log: LOG.map((l) => ({ ...l })),
  boarded: false,
  contractsOpen: false,
};

const FINDS = [
  'SCAN VESK-3 — ICE MOON, +40 SALVAGE',
  'SCAN ORPHEUS — SIGNAL CACHE +85',
  'SCAN TALLOW GATE — WRECK FIELD, +60 SALVAGE',
  'SCAN AURELIA — SHALLOW REEF, +35 SALVAGE',
  'SCAN MERIDIAN DEEP — DERELICT K-9, RELIC SIGNAL',
  'SCAN CINDER WAKE — EMBER FIELD, +50 SALVAGE',
];
let findIdx = 0;

// ---- renderer + scene ----
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(1280, 800, false);
renderer.setPixelRatio(1);
const world = buildScene();
const { camera, ship, plume, driftLine, driftHead, derelict } = world;

// ship physics
const vel = new THREE.Vector3(0.35, 0.12, 0);
const pos = ship.position.clone();
const keys = {};
let thrusting = false;

// scan pulse ring
const pulse = new THREE.Mesh(
  new THREE.RingGeometry(0.9, 1.0, 48),
  new THREE.MeshBasicMaterial({
    color: 0x7fe0ff, transparent: true, opacity: 0,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
  }),
);
pulse.position.copy(pos);
pulse.rotation.x = -Math.PI / 2;
world.scene.add(pulse);
let pulseT = -1;

function logLine(text) {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  live.log.unshift({ t: `${hh}:${mm}`, text });
  live.log = live.log.slice(0, 5);
  refreshLog();
}

function refreshLog() {
  const el = document.querySelector('.panel.log');
  if (!el) return;
  el.innerHTML = `<div class="h">SHIP'S LOG — WHAT WAS FOUND</div>` + live.log
    .map((l) => `<div class="log-row"><span>${l.t}</span> ${l.text}</div>`).join('');
}

function refreshResources() {
  const scoreEl = document.querySelector('.topbar .score');
  if (scoreEl) scoreEl.innerHTML = `SCORE <b>${live.score.toLocaleString('en-US')}</b> · BEST <b>${SAVE.best.toLocaleString('en-US')}</b>`;
  const el = document.querySelector('.panel.res');
  if (!el) return;
  const fuelPct = Math.round((live.fuel / SAVE.fuelMax) * 100);
  el.innerHTML = `<div class="row"><span>FUEL</span><b>${Math.max(0, Math.round(live.fuel))}/${SAVE.fuelMax}</b></div>
    <div class="bar"><i style="width:${fuelPct}%" class="fuel"></i></div>
    <div class="row"><span>HULL</span><b>${Math.round(live.hull)}%</b></div>
    <div class="bar"><i style="width:${Math.round(live.hull)}%" class="hull"></i></div>
    <div class="row"><span>SALVAGE</span><b>${live.salvage.toLocaleString('en-US')}</b></div>
    <div class="row"><span>SITES</span><b>${SAVE.sitesDone}/${SAVE.sitesTotal}</b></div>
    <div class="row"><span>CONTRACTS</span><b>17/28</b></div>
    <div class="row"><span>CREW</span><b>${SAVE.crew}</b></div>`;
}

function doScan() {
  pulseT = 0;
  pulse.position.copy(pos);
  const find = FINDS[findIdx % FINDS.length];
  findIdx++;
  const m = find.match(/\+(\d+) SALVAGE/);
  if (m) { live.salvage += Number(m[1]); live.score += 25; }
  logLine(find);
  refreshResources();
}

function doDecision(key) {
  if (key === '1') {
    live.fuel = Math.max(0, live.fuel - 12); // 14, HELIO CHART −2
    live.score += 50;
    logLine('BURN 12 FUEL — DIRECT TO THE FAR LIGHT');
  } else if (key === '2') {
    live.collapseSec = Math.max(0, live.collapseSec - 40); // +40s on the clock
    live.score += 25;
    logLine('RODE THE WELL — 0 FUEL, SKIMMED THE CORONA');
  }
  refreshResources();
}

function doBoard() {
  if (live.boarded) return;
  const d = pos.distanceTo(derelict.position);
  if (d > 4) { logLine('NO DERELICT IN RANGE — FLY CLOSER TO K-7'); return; }
  live.boarded = true;
  live.salvage += 40; live.score += 200;
  logLine('BOARDED DERELICT K-7 — RELIC: MERIDIAN KEY');
  refreshResources();
}

if (!shotMode) {
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys[e.code] = true;
    if (e.code === 'Space') { e.preventDefault(); doScan(); }
    if (e.code === 'Digit1') doDecision('1');
    if (e.code === 'Digit2') doDecision('2');
    if (e.code === 'KeyB') doBoard();
    if (e.code === 'KeyC') {
      live.contractsOpen = !live.contractsOpen;
      document.querySelector('.mid')?.classList.toggle('hidden', !live.contractsOpen);
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });
}

// ---- framing ----
const mode = shotMode || 'cover';
applyShot(world, mode);
if (!shotMode) derelict.visible = true; // play mode: K-7 is there to board
renderHUD(mode, !shotMode);
if (mode === 'decision') {
  // the contracts board starts visible on the decision framing
  live.contractsOpen = true;
}

// ---- loop ----
const clock = new THREE.Clock();
const KARTHA_POS = new THREE.Vector3(-15, 2.5, -20);
let elapsed = 0;

function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  world.update(dt, mode);

  if (!shotMode) {
    // thrust
    thrusting = false;
    const acc = 3.2 * dt;
    if (keys.KeyW) { vel.y += acc; thrusting = true; }
    if (keys.KeyS) { vel.y -= acc; thrusting = true; }
    if (keys.KeyA) { vel.x -= acc; thrusting = true; }
    if (keys.KeyD) { vel.x += acc; thrusting = true; }
    if (thrusting && live.fuel > 0) {
      live.fuel = Math.max(0, live.fuel - dt * 1.6);
      plume.visible = true;
      plume.scale.set(1.15, 1, 1.15);
    } else {
      plume.visible = elapsed % 1 < 0.85; // idle burn flickers
    }
    // gravity: KARTHA pulls — the well is free, the fire is not
    const toKartha = KARTHA_POS.clone().sub(pos);
    const dist = toKartha.length();
    vel.addScaledVector(toKartha.normalize(), (26 / (dist * dist)) * dt);
    vel.multiplyScalar(1 - 0.12 * dt); // drag
    vel.clampLength(0, 3.2);
    pos.addScaledVector(vel, dt);
    pos.x = THREE.MathUtils.clamp(pos.x, -11, 12);
    pos.y = THREE.MathUtils.clamp(pos.y, -6.5, 7.5);
    pos.z = 0;
    ship.position.copy(pos);
    ship.rotation.z = THREE.MathUtils.clamp(-vel.y * 0.12, -0.35, 0.35) + 0.05;
    ship.rotation.y = THREE.MathUtils.clamp(-vel.x * 0.08, -0.3, 0.3);
    // drift vector follows velocity
    const dl = Math.min(vel.length() * 1.6, 4.2);
    driftLine.position.copy(pos).add(new THREE.Vector3(0.4, 0.2, 0.1));
    driftLine.scale.set(dl / 3.4, 1, 1);
    driftLine.rotation.z = Math.atan2(vel.y, vel.x) - 0.26;
    driftHead.position.copy(pos).add(new THREE.Vector3(
      Math.cos(Math.atan2(vel.y, vel.x)) * (dl + 0.5),
      Math.sin(Math.atan2(vel.y, vel.x)) * (dl + 0.5) + 0.2, 0.1,
    ));
    driftHead.rotation.z = -Math.PI / 2 + Math.atan2(vel.y, vel.x);
    // collapse clock ticks in play
    live.collapseSec = Math.max(0, live.collapseSec - dt);
    const cc = document.querySelector('.collapse b');
    if (cc) {
      const m = Math.floor(live.collapseSec / 60);
      const s = Math.floor(live.collapseSec % 60);
      cc.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    if (Math.floor(elapsed * 2) !== Math.floor((elapsed - dt) * 2)) refreshResources();
    // scan pulse
    if (pulseT >= 0) {
      pulseT += dt * 1.4;
      const r = 1 + pulseT * 9;
      pulse.scale.set(r, r, 1);
      pulse.material.opacity = Math.max(0, 0.8 - pulseT * 0.8);
      if (pulseT > 1) { pulseT = -1; pulse.material.opacity = 0; }
    }
    // boarding prompt
    const prompt = document.getElementById('prompt');
    if (pos.distanceTo(derelict.position) < 4 && !live.boarded) {
      if (!prompt) {
        const p = document.createElement('div');
        p.id = 'prompt'; p.className = 'prompt';
        p.textContent = 'DERELICT K-7 IN RANGE — PRESS B TO BOARD';
        document.getElementById('hud').appendChild(p);
      }
    } else if (prompt) prompt.remove();
  }

  renderer.render(world.scene, camera);
}

tick();
document.title = `HELIOFALL — ${mode}`;
