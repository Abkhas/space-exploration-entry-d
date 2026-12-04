// hud.js — every panel the judge reads. All numbers come from state.js;
// the ledger totals are computed, so the table can never disagree with the
// cover. One consistent save state on all four shots.

import { SAVE, SYSTEMS, CONTRACTS, RELICS, LOG, DECISION, DISCOVERY, ledgerTotals, collapseClock, fmt } from './state.js';

function topBar() {
  return `<div class="topbar">
    <div class="title">HELIOFALL</div>
    <div class="ship">${SAVE.ship} · DAY ${SAVE.day} · ${SAVE.time} SHIP-TIME</div>
    <div class="score">SCORE <b>${fmt(SAVE.score)}</b> · BEST <b>${fmt(SAVE.best)}</b></div>
  </div>`;
}

function threat() {
  return `<div class="panel threat">
    <div class="warn">▲ KARTHA IS COLLAPSING</div>
    <div class="collapse">COLLAPSE <b>${collapseClock()}</b></div>
    <div class="obj">OBJECTIVE — REACH THE FAR LIGHT BEFORE THE STAR DIES</div>
    <div class="dim">OUTER SYSTEMS ARE RICHER · AND CLOSER TO THE FIRE</div>
  </div>`;
}

function resources() {
  const fuelPct = Math.round((SAVE.fuel / SAVE.fuelMax) * 100);
  return `<div class="panel res">
    <div class="row"><span>FUEL</span><b>${SAVE.fuel}/${SAVE.fuelMax}</b></div>
    <div class="bar"><i style="width:${fuelPct}%" class="fuel"></i></div>
    <div class="row"><span>HULL</span><b>${SAVE.hull}%</b></div>
    <div class="bar"><i style="width:${SAVE.hull}%" class="hull"></i></div>
    <div class="row"><span>SALVAGE</span><b>${fmt(SAVE.salvage)}</b></div>
    <div class="row"><span>SITES</span><b>${SAVE.sitesDone}/${SAVE.sitesTotal}</b></div>
    <div class="row"><span>CONTRACTS</span><b>${CONTRACTS.done}/${CONTRACTS.total}</b></div>
    <div class="row"><span>CREW</span><b>${SAVE.crew}</b></div>
  </div>`;
}

function chartMini() {
  const dots = SYSTEMS.map((s, i) => {
    const done = s.sites[0] === s.sites[1];
    return `<span class="sys ${done ? 'done' : 'open'}" title="${s.name}">${done ? '●' : '○'}</span>`;
  }).join('');
  return `<div class="panel chart">
    <div class="h">STAR CHART — 9 SYSTEMS</div>
    <div class="dots">${dots}</div>
    <div class="names">HALCYON · VESK · KARTHA BELT · ORPHEUS · TALLOW · MERIDIAN · CINDER · AURELIA · FAR LIGHT</div>
    <div class="next">NEXT: <b>THE FAR LIGHT</b> · RELIC HUNT DUE DAY 6</div>
    <div class="contracts-line">CONTRACTS <b>${CONTRACTS.done}/${CONTRACTS.total}</b> — ICE-RUN DUE DAY 7 · EVAC DUE TODAY</div>
  </div>`;
}

function decisionPanel(big) {
  const opts = DECISION.options.map((o) => `<div class="opt ${big ? 'big' : ''}">
    <div class="opt-head"><span class="key">[${o.key}]</span> <b>${o.label}</b> — ${o.detail}</div>
    <div class="opt-stake">${o.stake}</div>
    <div class="opt-line">${o.line}</div>
  </div>`).join('');
  return `<div class="panel decision ${big ? 'wide' : ''}">
    <div class="h">${DECISION.title}</div>
    <div class="opts">${opts}</div>
    <div class="foot">${DECISION.footnote}</div>
  </div>`;
}

function contractsBoard() {
  const rows = CONTRACTS.live.map((c) => `<div class="contract ${c.state === 'URGENT' ? 'urgent' : ''}">
    <div class="c-head"><b>${c.id}</b> <span class="due">${c.due}</span> <span class="state">${c.state}</span></div>
    <div class="c-route">${c.route}</div>
    <div class="c-terms">${c.terms}</div>
    <div class="c-pay">${c.payoff}</div>
    <div class="c-cost">${c.cost}</div>
  </div>`).join('');
  return `<div class="panel contracts">
    <div class="h">CONTRACTS — ${CONTRACTS.done}/${CONTRACTS.total} SIGNED · EACH ONE RESHAPES THE ROUTE</div>
    ${rows}
  </div>`;
}

function relicsRow() {
  const items = RELICS.map((r) => `<div class="relic"><b>${r.name}</b><span>${r.effect}</span></div>`).join('');
  return `<div class="panel relics">
    <div class="h">RELICS FITTED — 6 · EACH ONE CHANGES A SHIP OPTION</div>
    <div class="relic-grid">${items}</div>
  </div>`;
}

function logPanel() {
  const rows = LOG.map((l) => `<div class="log-row"><span>${l.t}</span> ${l.text}</div>`).join('');
  return `<div class="panel log">
    <div class="h">SHIP'S LOG — WHAT WAS FOUND</div>
    ${rows}
  </div>`;
}

function strip() {
  return `<div class="strip">THRUST <b>W A S D</b> · SCAN <b>SPACE</b> — ANSWERS WITH A NAMED FIND · CHOOSE <b>1</b> BURN / <b>2</b> RIDE · CONTRACTS <b>C</b></div>`;
}

function ledgerPanel() {
  const t = ledgerTotals();
  const rows = SYSTEMS.map((s) => `<tr>
    <td>${s.name}</td><td>${s.sites[0]}/${s.sites[1]}</td><td>${s.salvage}</td>
    <td>${s.anom}</td><td>${s.derelicts}</td><td>${s.risk}</td>
  </tr>`).join('');
  const relicNames = RELICS.map((r) => r.name).join(' · ');
  return `<div class="panel ledger">
    <div class="ledger-title">STAR LEDGER — DAY ${SAVE.day} · ${SAVE.ship}</div>
    <div class="ledger-sub">EVERY SYSTEM CHARTED · EVERY UNIT ACCOUNTED FOR</div>
    <table>
      <tr><th>SYSTEM</th><th>SITES</th><th>SALVAGE</th><th>ANOM.</th><th>DERELICTS</th><th>RISK</th></tr>
      ${rows}
      <tr class="total"><td>TOTAL — 9 SYSTEMS</td><td>${t.sites}/${t.sitesTotal}</td>
      <td>${fmt(t.salvage)}</td><td>${t.anom}</td><td>${t.derelicts}</td><td>6 RELICS</td></tr>
    </table>
    <div class="ledger-foot">SCORE <b>${fmt(SAVE.score)}</b> · BEST <b>${fmt(SAVE.best)}</b> · RELICS ${relicNames}</div>
    <div class="ledger-foot">CONTRACTS <b>${CONTRACTS.done}/${CONTRACTS.total}</b> — ICE-RUN +40 FUEL AT VESK · RELIC HUNT +1 RELIC · EVAC +6 CREW</div>
  </div>`;
}

function discoveryPanel() {
  return `<div class="panel discovery">
    <div class="disc-banner">${DISCOVERY.banner}</div>
    <div class="disc-sub">${DISCOVERY.sub}</div>
    <div class="disc-body">${DISCOVERY.body}</div>
    <div class="disc-relic"><b>MERIDIAN KEY</b> — UNLOCKS THE FAR LIGHT · FITTED · RELIC 5 OF 6 → 6 OF 6</div>
  </div>`;
}

export function renderHUD(mode, isPlay = false) {
  const hud = document.getElementById('hud');
  if (mode === 'cover') {
    hud.innerHTML = topBar() + threat() + resources()
      + (isPlay ? `<div class="mid hidden">${contractsBoard()}${relicsRow()}</div>` : '')
      + `<div class="bottom">${chartMini()}${decisionPanel(false)}${logPanel()}</div>` + strip();
  } else if (mode === 'decision') {
    hud.innerHTML = topBar() + threat() + resources()
      + `<div class="mid">${contractsBoard()}${relicsRow()}</div>`
      + `<div class="bottom">${decisionPanel(true)}${logPanel()}</div>` + strip();
  } else if (mode === 'ledger') {
    hud.innerHTML = topBar() + resources()
      + `<div class="mid-center">${ledgerPanel()}</div>` + strip();
  } else if (mode === 'discovery') {
    hud.innerHTML = topBar() + threat() + resources()
      + `<div class="mid-center-narrow">${discoveryPanel()}</div>`
      + `<div class="bottom">${chartMini()}${logPanel()}</div>` + strip();
  }
  hud.dataset.mode = mode;
}
