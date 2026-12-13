// Mirror Lake Angler — boot, main loop, and deterministic shot mode.
// ?shot=start|cast|fight|shop&seed=1 stages a scene, paints it twice and
// flags window.__shotReady for the screenshot harness.
import { createWorld, update } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { playSfx, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '1', 10) || 1;
const world = createWorld(seed);
const shot = params.get('shot');

if (shot) {
  // Fill the viewport exactly so staged captures are pixel-perfect 1280x720.
  document.getElementById('status').style.display = 'none';
  document.getElementById('wrap').style.padding = '0';
  canvas.style.width = '1280px';
  canvas.style.height = '720px';
  canvas.style.borderRadius = '0';
  stageShot(shot, world);
  render(ctx, world);
  render(ctx, world);
  window.__shotReady = true;
} else {
  attachInput(canvas, world, unlockAudio);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(world, dt);
    while (world.sfx.length) playSfx(world.sfx.shift());
    render(ctx, world);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Shot mode paints twice before flagging readiness so font metrics and the
// first-frame layout are settled when the harness captures the frame.
