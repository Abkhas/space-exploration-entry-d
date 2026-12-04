// state.js — HELIOFALL deepen (entry-d): the save state and the star chart.
// One source of truth. Every number on every shot and in the ledger is
// derived from this file, so the four shots can never disagree with each
// other. Ledger totals are COMPUTED from the rows, never hand-typed.

export const SAVE = {
  ship: 'SS KESTREL',
  day: 5,
  time: '06:18',
  fuel: 54,
  fuelMax: 100,
  hull: 82,
  salvage: 2180,
  sitesDone: 38,
  sitesTotal: 42,
  score: 31400,
  best: 35900,
  collapseSec: 178, // 02:58 — Day 5, deeper into the collapse than Day 3
  crew: 11,
};

// Nine systems. sites/salvage/anom/derelicts sum to the ledger totals:
// sites 38/42 · salvage 2,180 · anomalies 24 · derelicts 18 · relics 6.
export const SYSTEMS = [
  { name: 'HALCYON REACH',   sites: [6, 6], salvage: 310, anom: 5, derelicts: 4, risk: 'CALM' },
  { name: 'VESK',            sites: [6, 6], salvage: 285, anom: 4, derelicts: 3, risk: 'BANDS' },
  { name: 'KARTHA BELT',     sites: [5, 5], salvage: 340, anom: 4, derelicts: 3, risk: 'CORONA' },
  { name: 'ORPHEUS DRIFT',   sites: [5, 5], salvage: 265, anom: 3, derelicts: 2, risk: 'SIGNALS' },
  { name: 'TALLOW GATE',     sites: [4, 5], salvage: 230, anom: 2, derelicts: 2, risk: 'GATE' },
  { name: 'MERIDIAN DEEP',   sites: [4, 4], salvage: 220, anom: 2, derelicts: 1, risk: 'DEEP' },
  { name: 'CINDER WAKE',     sites: [3, 4], salvage: 195, anom: 2, derelicts: 1, risk: 'EMBER' },
  { name: 'AURELIA SHALLOWS',sites: [3, 3], salvage: 160, anom: 1, derelicts: 1, risk: 'SHALLOW' },
  { name: 'THE FAR LIGHT',   sites: [2, 4], salvage: 175, anom: 1, derelicts: 1, risk: 'FAR' },
];

export function ledgerTotals() {
  const t = { sites: 0, sitesTotal: 0, salvage: 0, anom: 0, derelicts: 0 };
  for (const s of SYSTEMS) {
    t.sites += s.sites[0]; t.sitesTotal += s.sites[1];
    t.salvage += s.salvage; t.anom += s.anom; t.derelicts += s.derelicts;
  }
  return t;
}

// Contracts — the economy STAR CHART beat us on. Three live contracts with
// conflicting routes: taking one changes fuel and days for the others.
// 17 of 28 signed so far; the three below are the live ones.
export const CONTRACTS = {
  done: 17,
  total: 28,
  live: [
    {
      id: 'ICE-RUN',
      route: 'HALCYON REACH → VESK',
      terms: 'DELIVER 400 SALVAGE TO VESK',
      payoff: '+40 FUEL AT VESK · KEEPS THE PASS OPEN',
      cost: '−2 DAYS',
      due: 'DUE DAY 7',
      state: 'SIGNED',
    },
    {
      id: 'RELIC HUNT',
      route: 'ORPHEUS DRIFT → THE FAR LIGHT',
      terms: 'CHART THE FAR LIGHT, BRING BACK 1 RELIC',
      payoff: '+1 RELIC · MERIDIAN KEY ROUTE',
      cost: '−1 DAY',
      due: 'DUE DAY 6',
      state: 'SIGNED',
    },
    {
      id: 'EVAC',
      route: 'CINDER WAKE',
      terms: 'RESCUE 6 CREW FROM THE EMBER FIELD',
      payoff: '+6 CREW · −120 SALVAGE',
      cost: 'TODAY OR THEY ARE LOST',
      due: 'DUE DAY 5',
      state: 'URGENT',
    },
  ],
};

// Relics — the interlocking system. Each fitted relic changes a ship option
// on screen (the decision panel quotes the two that matter right now).
export const RELICS = [
  { name: 'THE HELIO CHART',  effect: 'SLINGSHOT −2 FUEL',        fitted: true },
  { name: "KARTHA'S TEAR",    effect: 'CORONA SKIM −0% HULL',     fitted: true },
  { name: 'THE QUIET COMPASS',effect: 'SCAN ANSWERS 2 FINDS',      fitted: true },
  { name: 'ORPHEUS LENS',     effect: 'ANOMALY YIELD +50%',       fitted: true },
  { name: 'MERIDIAN KEY',     effect: 'UNLOCKS THE FAR LIGHT',    fitted: true },
  { name: 'CINDER CROWN',     effect: 'SALVAGE +25%',             fitted: true },
];

// The ship's log — five entries, all before 06:18, newest first.
export const LOG = [
  { t: '06:02', text: 'SCAN VESK-3 — ICE MOON, +40 SALVAGE' },
  { t: '05:47', text: 'CONTRACT ICE-RUN SIGNED — +40 FUEL AT VESK' },
  { t: '05:31', text: 'BOARDED DERELICT K-7 — RELIC: THE HELIO CHART' },
  { t: '05:14', text: 'SLINGSHOT KARTHA — SAVED 12 FUEL' },
  { t: '04:58', text: 'ANOMALY ORPHEUS — SIGNAL CACHE +85' },
];

// The live decision — priced, contract-staked, relic-modified.
// [1] BURN: 14 fuel, HELIO CHART knocks 2 off → 12 net, arrives now.
// [2] RIDE: 0 fuel, +40s, skim the corona — KARTHA'S TEAR makes it free.
export const DECISION = {
  title: 'SLINGSHOT DECISION — KARTHA’S WELL OR A STRAIGHT BURN?',
  options: [
    {
      key: '1',
      label: 'BURN 14 FUEL',
      detail: 'DIRECT TO THE FAR LIGHT',
      stake: 'RELIC HUNT DUE DAY 6 · HELIO CHART −2 FUEL → 12 NET',
      line: '−12 FUEL · ARRIVE NOW · HULL SAFE',
    },
    {
      key: '2',
      label: 'RIDE THE WELL',
      detail: '0 FUEL · SKIM THE CORONA',
      stake: 'EVAC CREW WAIT AT CINDER WAKE · TEAR HOLDS THE HULL',
      line: '0 FUEL · +40s · KARTHA’S TEAR: −0% HULL',
    },
  ],
  footnote: 'DRIFT VECTOR SHOWS WHERE YOU ARE REALLY GOING — THE ARC IS FREE, THE FIRE IS NOT',
};

// Discovery landing — derelict K-7 boarding, the relic that opens the route.
export const DISCOVERY = {
  banner: 'RELIC FOUND — MERIDIAN KEY',
  sub: 'THE FAR LIGHT ROUTE UNLOCKED · +1 RELIC · +200 SCORE',
  body: 'DERELICT K-7 GAVE UP ITS CHART ROOM. THE KEY TURNS IN A LOCK NO ONE HAS OPENED SINCE THE FIRST SURVEY — THE FAR LIGHT IS NO LONGER A RUMOUR.',
};

export function collapseClock() {
  const m = Math.floor(SAVE.collapseSec / 60);
  const s = SAVE.collapseSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function fmt(n) {
  return n.toLocaleString('en-US');
}
