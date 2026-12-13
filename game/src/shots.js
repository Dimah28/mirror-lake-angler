// Deterministic staged scenes for the entry screenshots (?shot=start|cast|
// fight|shop&seed=1). Each scene drives the real world state into a moment
// that shows the complete game: water, line, fish, catch count and log/shop.
import { SPECIES } from './config.js';

function speciesByName(name) {
  return SPECIES.find((s) => s.name === name);
}
function addCatch(w, name, kg, value) {
  w.catches.unshift({ name, kg, value, species: speciesByName(name) });
}

export function stageShot(name, w) {
  w.tick = 260;
  w.time = 4.33;
  if (name === 'start') {
    w.timeIdx = 0; w.spotIdx = 0;
    w.coins = 64; w.castsLeft = 10;
    w.dayCaught = 2; w.dayCoins = 17; w.totalCaught = 2;
    addCatch(w, 'Bluegill Sunfish', 0.6, 7);
    addCatch(w, 'Yellow Perch', 0.8, 10);
    w.phase = 'idle';
    w.message = 'Dawn at the Lily Pads';
    w.messageSub = 'The lake is glass — cast when ready';
    w.messageT = 99;
  } else if (name === 'cast') {
    w.timeIdx = 1; w.spotIdx = 1;
    w.ownedRods[1] = true; w.rodIdx = 1;
    w.ownedBaits[2] = true; w.baitIdx = 2;
    w.coins = 88; w.castsLeft = 8;
    w.dayCaught = 3; w.dayCoins = 41; w.totalCaught = 3;
    addCatch(w, 'Bluegill Sunfish', 0.5, 6);
    addCatch(w, 'Common Carp', 2.4, 15);
    addCatch(w, 'Rainbow Trout', 1.6, 24);
    w.phase = 'waiting';
    w.bobber = { x: 812, y: 548 };
    w.shadow = { x: 738, y: 580, active: true, angle: -0.18 };
    w.ripples = [
      { x: 812, y: 548, r: 16, max: 40, a: 0.5 },
      { x: 812, y: 548, r: 31, max: 40, a: 0.3 },
    ];
    w.message = 'Something is circling the lure…';
    w.messageSub = 'Deep Channel • Spinner Lure • watch the bobber';
    w.messageT = 99;
  } else if (name === 'fight') {
    w.timeIdx = 2; w.spotIdx = 2;
    w.ownedRods[1] = true; w.rodIdx = 1;
    w.coins = 121; w.castsLeft = 5;
    w.dayCaught = 4; w.dayCoins = 73; w.totalCaught = 4;
    addCatch(w, 'Bluegill Sunfish', 0.7, 8);
    addCatch(w, 'Yellow Perch', 0.9, 11);
    addCatch(w, 'Common Carp', 3.1, 20);
    addCatch(w, 'Rainbow Trout', 2.2, 34);
    w.fish = { species: speciesByName('Channel Catfish'), kg: 3.2, value: 26 };
    w.phase = 'fight';
    w.time = 3.02; // jump arc at its apex: the fish clears the surface
    w.bobber = { x: 760, y: 540 };
    w.fishX = 618; w.fishY = 536;
    w.tension = 0.58; w.progress = 0.62;
    w.running = true; w.reeling = true;
    w.ripples = [
      { x: 618, y: 542, r: 22, max: 68, a: 0.5 },
      { x: 618, y: 542, r: 44, max: 68, a: 0.3 },
      { x: 760, y: 540, r: 14, max: 40, a: 0.4 },
    ];
    w.splashes = [
      { x: 592, y: 512, vx: -30, vy: -120, life: 0.5 },
      { x: 610, y: 498, vx: -12, vy: -160, life: 0.6 },
      { x: 630, y: 506, vx: 18, vy: -140, life: 0.55 },
      { x: 646, y: 520, vx: 36, vy: -95, life: 0.45 },
      { x: 602, y: 524, vx: -44, vy: -80, life: 0.4 },
    ];
    w.message = 'Channel Catfish is running!';
    w.messageSub = 'Hold to reel — keep the tension in the green';
    w.messageT = 99;
  } else if (name === 'shop') {
    w.timeIdx = 0; w.spotIdx = 2;
    w.ownedRods[1] = true; w.rodIdx = 1;
    w.ownedBaits[1] = true; w.baitIdx = 1;
    w.coins = 145; w.castsLeft = 9;
    w.dayCaught = 3; w.dayCoins = 105; w.totalCaught = 3;
    addCatch(w, 'Bluegill Sunfish', 0.5, 6);
    addCatch(w, 'Yellow Perch', 0.8, 10);
    addCatch(w, 'Golden Koi', 1.4, 95);
    w.phase = 'idle';
    w.shopOpen = true;
    w.message = ''; w.messageSub = ''; w.messageT = 0;
  }
  return w;
}

// Scenes are staged through the same state fields live play uses, so what
// the screenshots show is exactly what a player can reach in game.
