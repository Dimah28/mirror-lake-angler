// Pointer + keyboard input. Button geometry comes from config so the drawn
// UI and the hit targets can never drift apart.
import { UI, SHOP, SUMMARY_BTN } from './config.js';
import {
  primaryDown, primaryUp, cycleSpot, cycleTime, cycleRod, cycleBait,
  buyRod, buyBait, nextDay,
} from './world.js';

function hit(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
function shopButton(row) {
  return { x: row.x + 196, y: row.y + 58, w: 118, h: 36 };
}

export function attachInput(canvas, w, onGesture) {
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (onGesture) onGesture();
    const { x, y } = pos(e);
    if (w.summary) {
      if (hit(SUMMARY_BTN, x, y)) nextDay(w);
      return;
    }
    if (w.shopOpen) {
      if (hit(SHOP.close, x, y)) { w.shopOpen = false; return; }
      SHOP.rodRows.forEach((row, i) => { if (hit(shopButton(row), x, y)) buyRod(w, i); });
      SHOP.baitRows.forEach((row, i) => { if (hit(shopButton(row), x, y)) buyBait(w, i); });
      return;
    }
    if (hit(UI.spot, x, y)) { cycleSpot(w); return; }
    if (hit(UI.time, x, y)) { cycleTime(w); return; }
    if (hit(UI.rod, x, y)) { cycleRod(w); return; }
    if (hit(UI.bait, x, y)) { cycleBait(w); return; }
    if (hit(UI.shop, x, y)) {
      if (w.phase === 'idle') w.shopOpen = true;
      return;
    }
    if (hit(UI.cast, x, y) || y < UI.barY) primaryDown(w);
  });
  window.addEventListener('pointerup', () => primaryUp(w));

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (onGesture) onGesture();
    if (e.code === 'Space') {
      e.preventDefault();
      if (w.summary) nextDay(w);
      else primaryDown(w);
    } else if (e.code === 'KeyS') {
      if (w.phase === 'idle') w.shopOpen = !w.shopOpen;
    } else if (e.code === 'Escape') {
      w.shopOpen = false;
    } else if (e.code === 'KeyT') cycleTime(w);
    else if (e.code === 'KeyR') cycleRod(w);
    else if (e.code === 'KeyB') cycleBait(w);
    else if (e.code === 'Digit1' && w.phase === 'idle') w.spotIdx = 0;
    else if (e.code === 'Digit2' && w.phase === 'idle') w.spotIdx = 1;
    else if (e.code === 'Digit3' && w.phase === 'idle') w.spotIdx = 2;
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') primaryUp(w);
  });
}

// Clicking anywhere on the lake is the primary action (cast / hook / hold to
// reel); the bottom-bar buttons are checked first so gear changes never cast.
