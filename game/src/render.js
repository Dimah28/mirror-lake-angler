// Mirror Lake Angler — all canvas drawing: sky, lake, dock, angler, line,
// fish, HUD, catch log, tackle shop and day summary. Pure function of world
// state (decorative placement uses a hash, never the gameplay RNG).
import { W, H, WATER_Y, RODS, BAITS, UI, SHOP, SUMMARY_BTN } from './config.js';
import { timeOf, spotOf, rodOf, baitOf } from './world.js';

const INK = '#eaf4f8';
const MUTED = '#9fc0d0';
const ACCENT = '#ffd166';
const PANEL = 'rgba(9,25,36,0.84)';
const PANEL_EDGE = 'rgba(255,255,255,0.16)';

function hash(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, r = 14) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
function text(ctx, str, x, y, size, color = INK, align = 'left', weight = '600', font = 'system-ui, sans-serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Parametric fish silhouette; pattern + proportions carry the species identity.
export function drawFish(ctx, x, y, len, species, flip = 1, angle = 0) {
  const long = species.pattern === 'long';
  const hgt = len * (long ? 0.2 : species.pattern === 'whiskers' ? 0.3 : 0.36);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip, 1);
  // tail
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.66, -hgt * 0.72);
  ctx.lineTo(-len * 0.6, 0);
  ctx.lineTo(-len * 0.66, hgt * 0.72);
  ctx.closePath();
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.62, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.18, -hgt * 0.58, -len * 0.3, -hgt * 0.34);
  ctx.quadraticCurveTo(-len * 0.48, 0, -len * 0.3, hgt * 0.34);
  ctx.quadraticCurveTo(len * 0.18, hgt * 0.58, len * 0.5, 0);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.05, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.12, -hgt * 0.85, len * 0.24, -hgt * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(len * 0.14, hgt * 0.18);
  ctx.quadraticCurveTo(len * 0.02, hgt * 0.62, -len * 0.12, hgt * 0.34);
  ctx.closePath();
  ctx.fill();
  // species markings, clipped to the body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.18, -hgt * 0.58, -len * 0.3, -hgt * 0.34);
  ctx.quadraticCurveTo(-len * 0.48, 0, -len * 0.3, hgt * 0.34);
  ctx.quadraticCurveTo(len * 0.18, hgt * 0.58, len * 0.5, 0);
  ctx.clip();
  if (species.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(60,50,20,0.55)';
    for (let i = 0; i < 5; i++) ctx.fillRect(len * (0.28 - i * 0.16), -hgt / 2, len * 0.07, hgt);
  } else if (species.pattern === 'stripe') {
    ctx.fillStyle = 'rgba(232,110,140,0.85)';
    ctx.fillRect(-len * 0.5, -hgt * 0.14, len, hgt * 0.28);
    ctx.fillStyle = 'rgba(40,60,50,0.5)';
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.arc(len * (hash(i * 3 + 1) - 0.45), (hash(i * 7 + 2) - 0.5) * hgt * 0.8, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.arc(len * (hash(i * 5 + 3) - 0.42), (hash(i * 11 + 4) - 0.5) * hgt * 0.82, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'armor') {
    ctx.strokeStyle = 'rgba(50,40,26,0.65)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(len * (0.3 - i * 0.17), 0, hgt * 0.42, -1.1, 1.1);
      ctx.stroke();
    }
  } else if (species.pattern === 'long') {
    ctx.fillStyle = 'rgba(230,240,190,0.6)';
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.arc(len * (hash(i * 13 + 5) - 0.45), (hash(i * 17 + 6) - 0.5) * hgt * 0.7, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, hgt * 0.34, -1.15, 1.15);
  ctx.stroke();
  ctx.fillStyle = '#10202c';
  ctx.beginPath();
  ctx.arc(len * 0.36, -hgt * 0.14, Math.max(2.4, len * 0.028), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(len * 0.375, -hgt * 0.18, Math.max(1, len * 0.011), 0, Math.PI * 2);
  ctx.fill();
  if (species.pattern === 'whiskers') {
    ctx.strokeStyle = 'rgba(230,238,244,0.9)';
    ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.48, hgt * 0.08 * s);
      ctx.quadraticCurveTo(len * 0.66, hgt * 0.3 * s, len * 0.6, hgt * 0.55 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawSky(ctx, w) {
  const t = timeOf(w);
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, t.skyTop);
  grad.addColorStop(0.55, t.skyMid);
  grad.addColorStop(1, t.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y);
  // sun + glow
  const glow = ctx.createRadialGradient(t.sunX, t.sunY, 4, t.sunX, t.sunY, t.sunR * 4.2);
  glow.addColorStop(0, t.glitter + '0.55)');
  glow.addColorStop(1, t.glitter + '0)');
  ctx.fillStyle = glow;
  ctx.fillRect(t.sunX - t.sunR * 4.2, t.sunY - t.sunR * 4.2, t.sunR * 8.4, t.sunR * 8.4);
  ctx.fillStyle = t.sun;
  ctx.beginPath();
  ctx.arc(t.sunX, t.sunY, t.sunR, 0, Math.PI * 2);
  ctx.fill();
  // clouds drifting with the tick
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 6; i++) {
    const cx = ((hash(i * 3) * 1400 + w.tick * 0.14) % 1440) - 80;
    const cy = 56 + hash(i * 7) * 150;
    const s = 0.7 + hash(i * 11) * 0.9;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, cy + dy * s, r * s, r * 0.52 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // hills, then a pine treeline on the far shore
  ctx.fillStyle = t.hill;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) {
    ctx.lineTo(x, WATER_Y - 46 - Math.sin(x * 0.004 + 1.2) * 34 - hash(x) * 12);
  }
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = t.tree;
  for (let i = 0; i < 64; i++) {
    const x = i * 20 + hash(i * 3) * 10;
    const hgt = 34 + hash(i * 7) * 52;
    const wid = 13 + hash(i * 11) * 9;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y - hgt);
    ctx.lineTo(x - wid / 2, WATER_Y);
    ctx.lineTo(x + wid / 2, WATER_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(0, WATER_Y - 4, W, 5);
}

function drawWater(ctx, w) {
  const t = timeOf(w);
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, t.waterTop);
  grad.addColorStop(1, t.waterDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 12 + hash(i * 3) * 200;
    const spread = 26 + (y - WATER_Y) * 0.55;
    const x = t.sunX + (hash(i * 7) - 0.5) * 2 * spread;
    const len = 14 + hash(i * 11) * 40;
    const a = 0.1 + 0.3 * Math.abs(Math.sin(w.tick * 0.05 + i * 1.7));
    ctx.strokeStyle = t.glitter + a.toFixed(3) + ')';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - len / 2, y);
    ctx.lineTo(x + len / 2, y);
    ctx.stroke();
  }
  // general shimmer
  ctx.strokeStyle = 'rgba(255,255,255,0.13)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 70; i++) {
    const x = hash(i * 13) * W;
    const y = WATER_Y + 16 + hash(i * 17) * 196;
    const len = 18 + hash(i * 19) * 46;
    const drift = Math.sin(w.tick * 0.03 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(x + drift, y);
    ctx.lineTo(x + drift + len, y);
    ctx.stroke();
  }
}

function drawSpotProps(ctx, w) {
  const spot = spotOf(w).id;
  if (spot === 'lily') {
    for (let i = 0; i < 30; i++) {
      const x = 370 + hash(i * 3) * 870;
      const y = WATER_Y + 42 + hash(i * 7) * 190;
      const s = 0.55 + (y - WATER_Y) / 240;
      ctx.fillStyle = i % 3 ? '#2e7a4a' : '#37945c';
      ctx.beginPath();
      ctx.ellipse(x, y, 30 * s, 11 * s, 0, 0.35, Math.PI * 2 - 0.35);
      ctx.lineTo(x, y);
      ctx.closePath();
      ctx.fill();
      if (i % 5 === 0) {
        ctx.fillStyle = '#f2a7c3';
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * 6 * s, y - 4 * s + Math.sin(a) * 3 * s, 6 * s, 4 * s, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(x, y - 4 * s, 3.4 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (spot === 'deep') {
    ctx.fillStyle = 'rgba(6,30,48,0.4)';
    ctx.beginPath();
    ctx.ellipse(820, 560, 330, 92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    for (const r of [120, 210, 300]) {
      ctx.beginPath();
      ctx.ellipse(820, 560, r, r * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // channel buoy, bobbing
    const by = 496 + Math.sin(w.tick * 0.06) * 4;
    ctx.fillStyle = '#d94f3d';
    ctx.beginPath();
    ctx.moveTo(902, by);
    ctx.lineTo(926, by);
    ctx.lineTo(918, by + 26);
    ctx.lineTo(910, by + 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4f6f8';
    ctx.fillRect(906, by + 8, 16, 6);
    ctx.strokeStyle = '#7a2d20';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(914, by);
    ctx.lineTo(914, by - 20);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(914, by - 24, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // the old pier: weathered pilings marching into the lake
    for (let i = 0; i < 6; i++) {
      const x = 560 + i * 118;
      const top = 500 - i * 4;
      ctx.fillStyle = '#5c4630';
      ctx.fillRect(x, top, 15, 128);
      ctx.fillStyle = '#6f563c';
      ctx.fillRect(x - 4, top - 8, 23, 10);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(x + 7, top + 96, 26, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(90,70,48,0.9)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(560, 506);
    ctx.lineTo(1178, 486);
    ctx.stroke();
  }
}

function rodTip(w) {
  const sway = Math.sin(w.tick * 0.03) * 3;
  if (w.phase === 'casting') {
    const t = Math.min(1, w.phaseT / 0.75);
    return { x: 300 + Math.sin(t * Math.PI) * 90, y: 330 - Math.sin(t * Math.PI) * 66 };
  }
  if (w.phase === 'fight') {
    const bend = 26 + w.tension * 66;
    return { x: 336 + bend * 0.55, y: 306 + bend * 0.62 };
  }
  if (w.phase === 'bite') return { x: 334, y: 300 + Math.sin(w.tick * 0.7) * 5 };
  return { x: 330 + sway, y: 312 };
}

function drawDockAndAngler(ctx, w) {
  // dock planks + posts
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(0, 462, 312, 16);
  ctx.fillStyle = '#8d6a42';
  for (let x = 6; x < 312; x += 34) ctx.fillRect(x, 462, 28, 5);
  ctx.fillStyle = '#5c4630';
  for (const x of [36, 148, 282]) ctx.fillRect(x, 478, 16, 118);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.6;
  for (const x of [44, 156, 290]) {
    ctx.beginPath();
    ctx.ellipse(x, 592, 30, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // tackle box + bucket
  ctx.fillStyle = '#b5503d';
  rr(ctx, 96, 430, 54, 32, 5); ctx.fill();
  ctx.fillStyle = '#8f3e2f';
  ctx.fillRect(96, 442, 54, 5);
  ctx.strokeStyle = '#5c2a20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(123, 430, 13, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#9db4c0';
  ctx.beginPath();
  ctx.moveTo(52, 434); ctx.lineTo(84, 434); ctx.lineTo(79, 462); ctx.lineTo(57, 462);
  ctx.closePath(); ctx.fill();
  // lantern, lit at dawn and dusk
  const lit = timeOf(w).id !== 'midday';
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(296, 462); ctx.lineTo(296, 384); ctx.lineTo(272, 384);
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(266, 402, 2, 266, 402, 66);
    glow.addColorStop(0, 'rgba(255,190,90,0.55)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(200, 336, 132, 132);
  }
  ctx.fillStyle = lit ? '#ffca7a' : '#c8d4da';
  rr(ctx, 254, 388, 24, 30, 5); ctx.fill();
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 2.5;
  rr(ctx, 254, 388, 24, 30, 5); ctx.stroke();

  // angler: boots, legs, coat, head, hat, arms to the rod handle
  const ax = 205, feet = 462;
  const lean = w.phase === 'fight' ? -6 - w.tension * 8 : 0;
  ctx.fillStyle = '#33414e';
  ctx.fillRect(ax - 17, feet - 58, 13, 50);
  ctx.fillRect(ax + 5, feet - 58, 13, 50);
  ctx.fillStyle = '#22282e';
  ctx.fillRect(ax - 20, feet - 10, 20, 10);
  ctx.fillRect(ax + 3, feet - 10, 20, 10);
  ctx.fillStyle = '#2e7a7a';
  rr(ctx, ax - 24 + lean * 0.4, feet - 128, 50, 76, 14); ctx.fill();
  ctx.fillStyle = '#256666';
  ctx.fillRect(ax - 24 + lean * 0.4, feet - 74, 50, 9);
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(ax + 2 + lean * 0.6, feet - 146, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a35c';
  ctx.beginPath();
  ctx.ellipse(ax + 2 + lean * 0.6, feet - 156, 27, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  rr(ctx, ax - 13 + lean * 0.6, feet - 176, 30, 22, 8); ctx.fill();
  ctx.fillStyle = '#b5503d';
  ctx.fillRect(ax - 13 + lean * 0.6, feet - 160, 30, 6);
  // arms reaching to the handle at (240, 404)
  ctx.strokeStyle = '#2e7a7a';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax + 16 + lean * 0.4, feet - 112);
  ctx.lineTo(238, 402);
  ctx.stroke();
  ctx.strokeStyle = '#256666';
  ctx.beginPath();
  ctx.moveTo(ax + 12 + lean * 0.4, feet - 96);
  ctx.lineTo(228, 416);
  ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(240, 403, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(229, 417, 7, 0, Math.PI * 2); ctx.fill();

  // rod, bent by phase and tension
  const tip = rodTip(w);
  ctx.strokeStyle = rodOf(w).color;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(222, 424);
  ctx.quadraticCurveTo(282, 356, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(222, 424);
  ctx.quadraticCurveTo(282, 356, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#c8d4da';
  ctx.beginPath(); ctx.arc(234, 414, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5c6b76';
  ctx.beginPath(); ctx.arc(234, 414, 3.4, 0, Math.PI * 2); ctx.fill();
  return tip;
}

function drawLineAndBobber(ctx, w, tip) {
  let tx, ty, sag;
  if (w.phase === 'fight') { tx = w.fishX; ty = w.fishY - 8; sag = 8; }
  else { tx = w.bobber.x; ty = w.bobber.y; sag = w.phase === 'casting' ? 14 : 52; }
  ctx.strokeStyle = 'rgba(255,255,255,0.78)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + tx) / 2, Math.max(tip.y, ty) + sag, tx, ty);
  ctx.stroke();
  if (w.phase === 'fight' || w.phase === 'caught') return;
  const dip = w.phase === 'bite' ? 8 : Math.sin(w.tick * 0.09) * 2.4;
  const bx = w.bobber.x, by = w.bobber.y + dip;
  ctx.fillStyle = '#f4f6f8';
  ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath(); ctx.arc(bx, by, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a2d20';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(bx, by - 8); ctx.lineTo(bx, by - 19); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(bx, by - 21, 3.6, 0, Math.PI * 2); ctx.fill();
  if (w.phase === 'bite') {
    const bounce = Math.abs(Math.sin(w.tick * 0.35)) * 10;
    text(ctx, '!', bx, by - 52 - bounce, 40, '#ffd166', 'center', '900');
    ctx.strokeStyle = 'rgba(255,209,102,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(bx, w.bobber.y + 4, 30 + Math.sin(w.tick * 0.4) * 6, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawShadowAndFight(ctx, w) {
  if (w.shadow.active && (w.phase === 'waiting' || w.phase === 'bite')) {
    ctx.save();
    ctx.translate(w.shadow.x, w.shadow.y);
    ctx.rotate(w.shadow.angle);
    ctx.fillStyle = 'rgba(8,34,52,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    const wig = Math.sin(w.tick * 0.4) * 8;
    ctx.beginPath();
    ctx.moveTo(-40, 0);
    ctx.lineTo(-62, -13 + wig);
    ctx.lineTo(-62, 13 + wig);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (w.phase === 'fight' && w.fish) {
    const jump = w.running ? Math.max(0, Math.sin(w.time * 2.6)) * 48 : Math.max(0, Math.sin(w.time * 1.7)) * 16;
    const len = 86 + w.fish.kg * 11;
    drawFish(ctx, w.fishX, w.fishY - jump, len, w.fish.species, -1, Math.sin(w.time * 3.1) * 0.22);
  }
  for (const r of w.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.a).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const s of w.splashes) {
    ctx.fillStyle = 'rgba(235,248,255,0.9)';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTopBar(ctx, w) {
  ctx.fillStyle = 'rgba(9,25,36,0.72)';
  ctx.fillRect(0, 0, W, 52);
  text(ctx, 'Mirror Lake Angler', 20, 27, 25, INK, 'left', '700', 'Georgia, serif');
  text(ctx, `Day ${w.day}  •  ${timeOf(w).name}  •  ${spotOf(w).name}`, W / 2, 27, 18, MUTED, 'center', '600');
  // coins
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(1052, 26, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(1052, 26, 11, 0, Math.PI * 2); ctx.stroke();
  text(ctx, String(w.coins), 1072, 27, 20, ACCENT, 'left', '800');
  text(ctx, `Caught ${w.totalCaught}`, 1258, 27, 18, INK, 'right', '700');
}

function drawLog(ctx, w) {
  const { x, y, w: lw, h } = UI.log;
  panel(ctx, x, y, lw, h);
  text(ctx, 'Catch Log', x + 16, y + 26, 19, ACCENT, 'left', '800');
  text(ctx, `Day ${w.day}`, x + lw - 16, y + 26, 15, MUTED, 'right', '600');
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x + 14, y + 46); ctx.lineTo(x + lw - 14, y + 46); ctx.stroke();
  if (w.catches.length === 0) {
    text(ctx, 'No fish yet today.', x + 16, y + 76, 15, MUTED);
    text(ctx, 'The lake is patient.', x + 16, y + 100, 15, MUTED);
  }
  w.catches.slice(0, 6).forEach((c, i) => {
    const ry = y + 74 + i * 34;
    ctx.fillStyle = c.species.body;
    ctx.beginPath(); ctx.arc(x + 24, ry, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, c.name, x + 40, ry, 14, INK, 'left', '600');
    text(ctx, `${c.kg.toFixed(1)} kg`, x + lw - 56, ry, 14, MUTED, 'right', '600');
    text(ctx, `+${c.value}`, x + lw - 14, ry, 15, ACCENT, 'right', '800');
  });
  const fy = y + h - 58;
  ctx.strokeStyle = PANEL_EDGE;
  ctx.beginPath(); ctx.moveTo(x + 14, fy - 16); ctx.lineTo(x + lw - 14, fy - 16); ctx.stroke();
  text(ctx, `Today: ${w.dayCaught} fish • +${w.dayCoins} coins`, x + 16, fy + 2, 15, INK, 'left', '700');
  text(ctx, 'Casts left', x + 16, fy + 28, 13, MUTED, 'left', '600');
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i < w.castsLeft ? '#57cc7a' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(x + 92 + i * 13.4, fy + 28, 4.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawButton(ctx, r, label, value, opts = {}) {
  const grad = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  if (opts.primary) { grad.addColorStop(0, '#3fae62'); grad.addColorStop(1, '#2b7d46'); }
  else if (opts.amber) { grad.addColorStop(0, '#8a6a2f'); grad.addColorStop(1, '#6b5223'); }
  else { grad.addColorStop(0, 'rgba(23,48,64,0.92)'); grad.addColorStop(1, 'rgba(13,32,44,0.92)'); }
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = opts.primary ? 'rgba(160,255,190,0.55)' : PANEL_EDGE;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (label) text(ctx, label, r.x + r.w / 2, r.y + 16, 11, opts.primary ? '#d8ffe2' : MUTED, 'center', '800');
  text(ctx, value, r.x + r.w / 2, r.y + (label ? 40 : r.h / 2), opts.primary ? 24 : 19, '#ffffff', 'center', '800');
}

function drawBottomBar(ctx, w) {
  ctx.fillStyle = 'rgba(9,25,36,0.78)';
  ctx.fillRect(0, 634, W, H - 634);
  drawButton(ctx, UI.spot, 'SPOT', spotOf(w).name);
  drawButton(ctx, UI.time, 'TIME', timeOf(w).name);
  drawButton(ctx, UI.rod, 'ROD', rodOf(w).name);
  drawButton(ctx, UI.bait, 'BAIT', baitOf(w).name);
  const castLabel = {
    idle: 'CAST', casting: '…', waiting: 'WAIT…', bite: 'HOOK!',
    fight: w.reeling ? 'REELING' : 'HOLD TO REEL', caught: 'NICE!',
  }[w.phase];
  drawButton(ctx, UI.cast, null, castLabel, { primary: true });
  drawButton(ctx, UI.shop, 'TACKLE', 'SHOP', { amber: true });
}

function drawFightMeters(ctx, w) {
  if (w.phase !== 'fight') return;
  const x = 390, bw = 500;
  // progress
  text(ctx, 'REELING IN', x, 552, 13, MUTED, 'left', '800');
  if (w.fish) text(ctx, w.fish.species.name, x + bw, 552, 15, ACCENT, 'right', '800');
  rr(ctx, x, 564, bw, 15, 7);
  ctx.fillStyle = 'rgba(9,25,36,0.8)'; ctx.fill();
  rr(ctx, x + 2, 566, (bw - 4) * Math.max(0, Math.min(1, w.progress)), 11, 5);
  ctx.fillStyle = '#57cc7a'; ctx.fill();
  // tension with blue / green / red zones
  text(ctx, 'LINE TENSION', x, 596, 13, MUTED, 'left', '800');
  text(ctx, w.running ? 'FISH RUNNING — ease off!' : 'hold to reel, green = bonus', x + bw, 596, 13, w.running ? '#ff9e7a' : MUTED, 'right', '700');
  const ty = 606, th = 18;
  rr(ctx, x, ty, bw, th, 8);
  ctx.fillStyle = 'rgba(9,25,36,0.85)'; ctx.fill();
  ctx.fillStyle = '#4a90c4'; ctx.fillRect(x + 2, ty + 2, bw * 0.35 - 2, th - 4);
  ctx.fillStyle = '#57cc7a'; ctx.fillRect(x + bw * 0.35, ty + 2, bw * 0.4, th - 4);
  ctx.fillStyle = '#d94f3d'; ctx.fillRect(x + bw * 0.75, ty + 2, bw * 0.25 - 2, th - 4);
  const nx = x + Math.min(1, w.tension) * bw;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(nx, ty - 7); ctx.lineTo(nx - 7, ty - 18); ctx.lineTo(nx + 7, ty - 18);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2, ty - 2, 4, th + 4);
}

function drawMessage(ctx, w) {
  if (w.shopOpen || w.summary || w.messageT <= 0 || !w.message) return;
  const a = Math.min(1, w.messageT / 0.5);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  text(ctx, w.message, W / 2, 116, 36, '#ffffff', 'center', '800', 'Georgia, serif');
  if (w.messageSub) text(ctx, w.messageSub, W / 2, 152, 18, '#e8f4fa', 'center', '600');
  ctx.restore();
}

function drawCaughtCard(ctx, w) {
  if (w.phase !== 'caught' || !w.lastCatch) return;
  const f = w.lastCatch;
  ctx.fillStyle = 'rgba(4,14,20,0.45)';
  ctx.fillRect(0, 0, W, H);
  const x = 430, y = 170, cw = 420, ch = 320;
  panel(ctx, x, y, cw, ch, 18);
  text(ctx, 'Caught!', W / 2, y + 44, 34, ACCENT, 'center', '800', 'Georgia, serif');
  drawFish(ctx, W / 2, y + 138, 210, f.species, 1, -0.06);
  text(ctx, f.species.name, W / 2, y + 216, 26, INK, 'center', '800');
  text(ctx, `${f.kg.toFixed(2)} kg`, W / 2 - 70, y + 254, 20, MUTED, 'center', '700');
  text(ctx, `+${f.value} coins`, W / 2 + 76, y + 254, 20, ACCENT, 'center', '800');
  text(ctx, 'click or Space to keep fishing', W / 2, y + 290, 14, MUTED, 'center', '600');
}

function shopRow(ctx, row, item, owned, equipped, coins) {
  rr(ctx, row.x, row.y, row.w, row.h, 12);
  ctx.fillStyle = equipped ? 'rgba(46,94,64,0.55)' : 'rgba(255,255,255,0.06)';
  ctx.fill();
  ctx.strokeStyle = equipped ? 'rgba(120,230,160,0.6)' : PANEL_EDGE;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  text(ctx, item.name, row.x + 16, row.y + 24, 18, INK, 'left', '800');
  text(ctx, item.desc, row.x + 16, row.y + 50, 13.5, MUTED, 'left', '600');
  const btn = { x: row.x + 196, y: row.y + 58, w: 118, h: 36 };
  const label = equipped ? 'EQUIPPED' : owned ? 'EQUIP' : `BUY ${item.price}`;
  const afford = owned || coins >= item.price;
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 9);
  ctx.fillStyle = equipped ? '#2b7d46' : afford ? '#8a6a2f' : 'rgba(255,255,255,0.12)';
  ctx.fill();
  text(ctx, label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 15, afford || equipped ? '#ffffff' : MUTED, 'center', '800');
  if (!owned) text(ctx, `${item.price} coins`, row.x + 16, row.y + 76, 14, ACCENT, 'left', '700');
}

function drawShop(ctx, w) {
  if (!w.shopOpen) return;
  ctx.fillStyle = 'rgba(4,14,20,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, SHOP.x, SHOP.y, SHOP.w, SHOP.h, 18);
  text(ctx, 'Lakeside Tackle Shop', SHOP.x + 32, SHOP.y + 42, 30, ACCENT, 'left', '800', 'Georgia, serif');
  text(ctx, `Coins: ${w.coins}`, SHOP.x + SHOP.w - 96, SHOP.y + 42, 20, ACCENT, 'right', '800');
  rr(ctx, SHOP.close.x, SHOP.close.y, SHOP.close.w, SHOP.close.h, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fill();
  text(ctx, '✕', SHOP.close.x + SHOP.close.w / 2, SHOP.close.y + SHOP.close.h / 2 + 1, 20, INK, 'center', '800');
  text(ctx, 'RODS — reach & tension control', SHOP.rodRows[0].x + 4, SHOP.y + 92, 14, MUTED, 'left', '800');
  text(ctx, 'BAITS — bite speed & species odds', SHOP.baitRows[0].x + 4, SHOP.y + 92, 14, MUTED, 'left', '800');
  RODS.forEach((rod, i) => shopRow(ctx, SHOP.rodRows[i], rod, w.ownedRods[i], w.rodIdx === i, w.coins));
  BAITS.forEach((bait, i) => shopRow(ctx, SHOP.baitRows[i], bait, w.ownedBaits[i], w.baitIdx === i, w.coins));
  text(ctx, 'Better gear reaches deeper water and survives longer fights. Esc / S to close.',
    W / 2, SHOP.y + SHOP.h - 24, 14, MUTED, 'center', '600');
}

function drawSummary(ctx, w) {
  if (!w.summary) return;
  ctx.fillStyle = 'rgba(4,14,20,0.55)';
  ctx.fillRect(0, 0, W, H);
  const x = 420, y = 150, cw = 440, ch = 390;
  panel(ctx, x, y, cw, ch, 18);
  text(ctx, `Day ${w.day} Complete`, W / 2, y + 52, 34, ACCENT, 'center', '800', 'Georgia, serif');
  const best = w.catches.reduce((a, c) => (!a || c.value > a.value ? c : a), null);
  const rows = [
    ['Fish caught today', String(w.dayCaught)],
    ['Coins earned today', `+${w.dayCoins}`],
    ['Total fish', String(w.totalCaught)],
    ['Coin purse', String(w.coins)],
    ['Best catch', best ? `${best.name} (${best.kg.toFixed(1)} kg)` : '—'],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 118 + i * 42;
    text(ctx, k, x + 44, ry, 17, MUTED, 'left', '600');
    text(ctx, v, x + cw - 44, ry, 18, INK, 'right', '800');
  });
  drawButton(ctx, SUMMARY_BTN, null, `Start Day ${w.day + 1}`, { primary: true });
}

export function render(ctx, w) {
  drawSky(ctx, w);
  drawWater(ctx, w);
  drawSpotProps(ctx, w);
  drawShadowAndFight(ctx, w);
  const tip = drawDockAndAngler(ctx, w);
  drawLineAndBobber(ctx, w, tip);
  drawTopBar(ctx, w);
  drawLog(ctx, w);
  drawBottomBar(ctx, w);
  drawFightMeters(ctx, w);
  drawMessage(ctx, w);
  drawCaughtCard(ctx, w);
  drawShop(ctx, w);
  drawSummary(ctx, w);
}

// Draw order matters: water and props first, then shadow/fight fish, dock and
// angler, line and bobber above them, HUD last so panels never hide the lake
// action they describe.
