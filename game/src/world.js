// Mirror Lake Angler — game state and rules: casting, bites, the tension-meter
// reel fight, the catch log, the tackle shop and the day cycle.
import { TIMES, SPOTS, RODS, BAITS, SPECIES, CASTS_PER_DAY, WATER_Y } from './config.js';
import { makeRng, randRange, pickWeighted } from './random.js';

export function createWorld(seed = 1) {
  return {
    seed, rng: makeRng(seed), tick: 0, time: 0,
    day: 1, timeIdx: 0, spotIdx: 0, rodIdx: 0, baitIdx: 0,
    ownedRods: [true, false, false], ownedBaits: [true, false, false],
    coins: 40, catches: [], totalCaught: 0, dayCaught: 0, dayCoins: 0,
    castsLeft: CASTS_PER_DAY,
    phase: 'idle', phaseT: 0,
    bobber: { x: 356, y: 520 }, castFrom: { x: 322, y: 312 }, castTo: { x: 714, y: 540 },
    biteIn: 0, biteWindow: 0,
    shadow: { x: 0, y: 0, active: false, angle: 0 },
    fish: null, tension: 0, progress: 0, reeling: false,
    runT: 0, running: false, fishX: 0, fishY: 0,
    message: 'Dawn on Mirror Lake', messageSub: 'Pick a spot, then cast — Space or click CAST', messageT: 6,
    ripples: [], splashes: [], lastCatch: null,
    shopOpen: false, summary: false, sfx: [],
  };
}

export function timeOf(w) { return TIMES[w.timeIdx]; }
export function spotOf(w) { return SPOTS[w.spotIdx]; }
export function rodOf(w) { return RODS[w.rodIdx]; }
export function baitOf(w) { return BAITS[w.baitIdx]; }

function say(w, msg, sub = '', secs = 3.2) {
  w.message = msg; w.messageSub = sub; w.messageT = secs;
}
function ripple(w, x, y, big = false) {
  w.ripples.push({ x, y, r: big ? 10 : 5, max: big ? 68 : 40, a: 0.55 });
}
function splash(w, x, y, n = 10) {
  for (let i = 0; i < n; i++) {
    w.splashes.push({
      x: x + randRange(w.rng, -26, 26), y,
      vx: randRange(w.rng, -42, 42), vy: randRange(w.rng, -195, -70),
      life: randRange(w.rng, 0.35, 0.7),
    });
  }
}

// Species that can bite here and now; bait and rod reach bend the odds.
export function eligibleSpecies(w) {
  const spot = spotOf(w).id, time = timeOf(w).id, bait = baitOf(w).tag;
  return SPECIES
    .filter((s) => s.spots.includes(spot) && s.times.includes(time))
    .map((s) => ({
      s,
      wgt: s.rarity * ((s.baitBoost && s.baitBoost[bait]) || 1)
        * (spot === 'deep' ? 0.7 + rodOf(w).cast * 0.6 : 1),
    }));
}

function rollFish(w) {
  const picked = pickWeighted(w.rng, eligibleSpecies(w), (p) => p.wgt).s;
  const kg = randRange(w.rng, picked.weight[0], picked.weight[1]);
  const mid = (picked.weight[0] + picked.weight[1]) / 2;
  const value = Math.max(2, Math.round(picked.coins * (0.65 + 0.7 * (kg / mid))));
  return { species: picked, kg, value };
}

export function castLine(w) {
  if (w.phase !== 'idle' || w.shopOpen || w.summary) return;
  if (w.castsLeft <= 0) { w.summary = true; return; }
  w.castsLeft -= 1;
  const reach = rodOf(w).cast;
  w.castTo = {
    x: 470 + reach * 470 + randRange(w.rng, -30, 30),
    y: WATER_Y + 66 + reach * 92 + randRange(w.rng, -14, 22),
  };
  w.phase = 'casting'; w.phaseT = 0;
  w.sfx.push('cast');
  say(w, '', '', 0);
}

export function hookFish(w) {
  if (w.phase !== 'bite') return;
  w.fish = rollFish(w);
  w.phase = 'fight'; w.phaseT = 0;
  w.tension = 0.42; w.progress = 0.1;
  w.runT = randRange(w.rng, 1.2, 2.4); w.running = false;
  w.fishX = w.bobber.x; w.fishY = w.bobber.y;
  splash(w, w.bobber.x, w.bobber.y, 16);
  w.sfx.push('hook');
  say(w, 'Hooked! Hold to reel — mind the tension', 'Green zone pays bonus progress', 2.6);
}

function resolveIdle(w) {
  w.phase = 'idle'; w.fish = null; w.reeling = false; w.shadow.active = false;
  w.bobber = { x: 356, y: 520 };
  if (w.castsLeft <= 0) w.summary = true;
}

function landFish(w) {
  const f = w.fish;
  w.coins += f.value; w.dayCoins += f.value;
  w.dayCaught += 1; w.totalCaught += 1;
  w.catches.unshift({ name: f.species.name, kg: f.kg, value: f.value, species: f.species });
  w.lastCatch = f;
  w.phase = 'caught'; w.phaseT = 0; w.reeling = false; w.shadow.active = false;
  splash(w, w.fishX, w.fishY, 22);
  w.sfx.push('catch');
  say(w, '', '', 0);
}

export function primaryDown(w) {
  if (w.shopOpen || w.summary) return;
  if (w.phase === 'idle') castLine(w);
  else if (w.phase === 'bite') hookFish(w);
  else if (w.phase === 'fight') w.reeling = true;
  else if (w.phase === 'caught') dismissCatch(w);
}
export function primaryUp(w) { w.reeling = false; }
export function dismissCatch(w) { if (w.phase === 'caught') resolveIdle(w); }

export function cycleSpot(w) {
  if (w.phase !== 'idle') return;
  w.spotIdx = (w.spotIdx + 1) % SPOTS.length;
  say(w, spotOf(w).name, spotOf(w).blurb, 2.2);
}
export function cycleTime(w) {
  if (w.phase !== 'idle') return;
  w.timeIdx = (w.timeIdx + 1) % TIMES.length;
  say(w, timeOf(w).name + ' settles over the lake', 'Different hours, different fish', 2.2);
}
export function cycleRod(w) {
  if (w.phase !== 'idle') return;
  do { w.rodIdx = (w.rodIdx + 1) % RODS.length; } while (!w.ownedRods[w.rodIdx]);
  say(w, rodOf(w).name, rodOf(w).desc, 2.2);
}
export function cycleBait(w) {
  if (w.phase !== 'idle') return;
  do { w.baitIdx = (w.baitIdx + 1) % BAITS.length; } while (!w.ownedBaits[w.baitIdx]);
  say(w, baitOf(w).name, baitOf(w).desc, 2.2);
}

export function buyRod(w, i) {
  if (w.ownedRods[i]) { w.rodIdx = i; return; }
  if (w.coins < RODS[i].price) {
    say(w, 'Not enough coins', 'Land more fish to fill the purse', 2.4);
    w.sfx.push('deny'); return;
  }
  w.coins -= RODS[i].price; w.ownedRods[i] = true; w.rodIdx = i;
  w.sfx.push('buy');
  say(w, RODS[i].name + ' equipped', RODS[i].desc, 2.6);
}
export function buyBait(w, i) {
  if (w.ownedBaits[i]) { w.baitIdx = i; return; }
  if (w.coins < BAITS[i].price) {
    say(w, 'Not enough coins', 'Land more fish to fill the purse', 2.4);
    w.sfx.push('deny'); return;
  }
  w.coins -= BAITS[i].price; w.ownedBaits[i] = true; w.baitIdx = i;
  w.sfx.push('buy');
  say(w, BAITS[i].name + ' ready', BAITS[i].desc, 2.6);
}

export function nextDay(w) {
  w.day += 1; w.castsLeft = CASTS_PER_DAY;
  w.dayCaught = 0; w.dayCoins = 0;
  w.summary = false; w.phase = 'idle'; w.timeIdx = 0;
  say(w, 'Day ' + w.day + ' — dawn again', 'The lake keeps its promises', 3);
}

export function update(w, dt) {
  w.tick += 1; w.time += dt; w.phaseT += dt;
  if (w.messageT > 0) w.messageT -= dt;
  for (const r of w.ripples) { r.r += dt * 34; r.a -= dt * 0.5; }
  w.ripples = w.ripples.filter((r) => r.a > 0 && r.r < r.max + 30);
  for (const s of w.splashes) {
    s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 520 * dt;
  }
  w.splashes = w.splashes.filter((s) => s.life > 0);

  if (w.phase === 'casting') {
    const t = Math.min(1, w.phaseT / 0.75);
    w.bobber.x = w.castFrom.x + (w.castTo.x - w.castFrom.x) * t;
    w.bobber.y = w.castFrom.y + (w.castTo.y - w.castFrom.y) * t - Math.sin(t * Math.PI) * 120;
    if (t >= 1) {
      w.phase = 'waiting'; w.phaseT = 0;
      w.biteIn = randRange(w.rng, 1.8, 5.2) / baitOf(w).biteRate;
      w.shadow = {
        x: w.bobber.x + randRange(w.rng, -190, 190),
        y: w.bobber.y + randRange(w.rng, 16, 44),
        active: true, angle: 0,
      };
      ripple(w, w.bobber.x, w.bobber.y, true);
      w.sfx.push('plop');
    }
  } else if (w.phase === 'waiting') {
    const dx = w.bobber.x - w.shadow.x;
    const dy = (w.bobber.y + 26) - w.shadow.y;
    w.shadow.x += dx * dt * 0.35;
    w.shadow.y += dy * dt * 0.35;
    w.shadow.angle = Math.atan2(dy, dx);
    if (w.tick % 46 === 0) ripple(w, w.bobber.x, w.bobber.y);
    w.biteIn -= dt;
    if (w.biteIn <= 0) {
      w.phase = 'bite'; w.phaseT = 0; w.biteWindow = 1.15;
      ripple(w, w.bobber.x, w.bobber.y, true);
      splash(w, w.bobber.x, w.bobber.y, 6);
      w.sfx.push('bite');
    }
  } else if (w.phase === 'bite') {
    w.biteWindow -= dt;
    if (w.biteWindow <= 0) {
      w.phase = 'waiting'; w.phaseT = 0;
      w.biteIn = randRange(w.rng, 2.2, 5.6) / baitOf(w).biteRate;
      say(w, 'It slipped away…', 'Strike the moment the bobber dives', 2.4);
    }
  } else if (w.phase === 'fight') {
    const f = w.fish, tol = rodOf(w).tolerance;
    w.runT -= dt;
    if (w.runT <= 0) {
      w.running = !w.running;
      w.runT = w.running ? randRange(w.rng, 0.7, 1.5) : randRange(w.rng, 1.0, 2.2);
      if (w.running) { splash(w, w.fishX, w.fishY, 12); w.sfx.push('run'); }
    }
    if (w.reeling) {
      const green = w.tension > 0.35 && w.tension < 0.75;
      w.progress += dt * (green ? 0.16 : 0.1) * (1.15 - f.species.strength * 0.55);
      w.tension += (dt * 0.34) / tol;
      if (w.tick % 9 === 0) w.sfx.push('reel');
    } else {
      w.tension -= dt * 0.42;
      w.progress -= dt * 0.035;
    }
    if (w.running) w.tension += (dt * (0.3 + f.species.strength * 0.42)) / tol;
    w.tension = Math.max(0, Math.min(1.05, w.tension));
    const targetX = w.bobber.x - w.progress * (w.bobber.x - 330);
    w.fishX += (targetX - w.fishX) * dt * 2.2 + Math.sin(w.time * 7) * 26 * dt;
    w.fishY = w.bobber.y + Math.sin(w.time * 5.2) * 7;
    if (w.tick % 12 === 0) {
      ripple(w, w.fishX, w.fishY);
      if (w.running) splash(w, w.fishX, w.fishY, 5);
    }
    if (w.tension >= 1) {
      say(w, 'The line snapped!', 'Ease off while the fish is running', 3);
      w.sfx.push('snap');
      resolveIdle(w);
    } else if (w.progress >= 1) {
      landFish(w);
    } else if (w.progress <= 0) {
      say(w, 'It shook the hook…', 'Keep steady pressure on the line', 3);
      w.sfx.push('escape');
      resolveIdle(w);
    }
  } else if (w.phase === 'caught') {
    if (w.phaseT > 3.4) resolveIdle(w);
  }
}

// Fight tuning recap: green-zone reeling pays 0.16 progress/s scaled by
// species strength; runs add tension scaled by strength over rod tolerance,
// so better rods forgive longer holds against heavier fish.
