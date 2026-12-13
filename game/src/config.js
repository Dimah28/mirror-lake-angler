// Mirror Lake Angler — tuning tables: times of day, spots, gear, species, UI layout.
export const W = 1280;
export const H = 720;
export const WATER_Y = 430; // horizon line where the lake begins
export const CASTS_PER_DAY = 12;

export const TIMES = [
  { id: 'dawn', name: 'Dawn', skyTop: '#2e4a6b', skyMid: '#e8906f', skyLow: '#ffd9a0',
    sunX: 980, sunY: 390, sunR: 34, sun: '#ffb26b', waterTop: '#7fa8b8', waterDeep: '#1d4258',
    hill: '#33506b', tree: '#22384c', glitter: 'rgba(255,178,107,' },
  { id: 'midday', name: 'Midday', skyTop: '#3d7dc4', skyMid: '#8fc7e8', skyLow: '#dff3fb',
    sunX: 640, sunY: 96, sunR: 40, sun: '#fff3b0', waterTop: '#5fa8c4', waterDeep: '#174a66',
    hill: '#4a7a5e', tree: '#2f5c40', glitter: 'rgba(255,243,176,' },
  { id: 'dusk', name: 'Dusk', skyTop: '#2b2a55', skyMid: '#b5506e', skyLow: '#ff9e64',
    sunX: 300, sunY: 396, sunR: 38, sun: '#ff8c5a', waterTop: '#6b7fa8', waterDeep: '#16283f',
    hill: '#2c2c4e', tree: '#1d1d38', glitter: 'rgba(255,140,90,' },
];

export const SPOTS = [
  { id: 'lily', name: 'Lily Pads', blurb: 'Shallow, weedy, full of panfish' },
  { id: 'deep', name: 'Deep Channel', blurb: 'Cold water, big shadows below' },
  { id: 'pier', name: 'Old Pier', blurb: 'Pilings, perch and quiet gold' },
];

export const RODS = [
  { name: 'Bamboo Rod', price: 0, tolerance: 1.0, cast: 0.52, color: '#c9a35c', desc: 'Trusty, short casts, touchy line' },
  { name: 'Fiberglass Rod', price: 60, tolerance: 1.3, cast: 0.74, color: '#4a90c4', desc: 'Longer casts, calmer tension' },
  { name: 'Carbon Pro Rod', price: 160, tolerance: 1.6, cast: 0.96, color: '#2b2f36', desc: 'Reach the channel, master the fight' },
];

export const BAITS = [
  { name: 'Garden Worm', price: 0, biteRate: 1.0, tag: 'worm', desc: 'Everything nibbles a worm' },
  { name: 'Sweet Corn', price: 25, biteRate: 1.1, tag: 'corn', desc: 'Carp and panfish cannot resist' },
  { name: 'Spinner Lure', price: 55, biteRate: 1.35, tag: 'lure', desc: 'Flashy — predators strike fast' },
];

// weight: [minKg, maxKg]; coins: base value near mid weight; strength: fight power 0..1
// pattern drives the drawn silhouette: spots | stripes | stripe | whiskers | long | armor
export const SPECIES = [
  { name: 'Bluegill Sunfish', spots: ['lily'], times: ['dawn', 'midday'], weight: [0.2, 0.8], coins: 7, strength: 0.25, rarity: 10, body: '#e08a3c', belly: '#f7d08a', fin: '#3c6e91', pattern: 'spots', baitBoost: { corn: 2.2, worm: 1.4 } },
  { name: 'Channel Catfish', spots: ['lily', 'pier'], times: ['dusk'], weight: [1.0, 4.2], coins: 19, strength: 0.55, rarity: 6, body: '#5a6b7a', belly: '#c9d4dc', fin: '#43525f', pattern: 'whiskers', baitBoost: { worm: 1.8 } },
  { name: 'Rainbow Trout', spots: ['deep'], times: ['dawn', 'midday'], weight: [0.5, 2.6], coins: 24, strength: 0.6, rarity: 7, body: '#9db8a4', belly: '#f2e8d8', fin: '#7a9a86', pattern: 'stripe', baitBoost: { lure: 2.0 } },
  { name: 'Northern Pike', spots: ['deep'], times: ['midday', 'dusk'], weight: [2.0, 6.5], coins: 36, strength: 0.8, rarity: 4.5, body: '#4e7a3a', belly: '#d8e6b0', fin: '#3a5c2c', pattern: 'long', baitBoost: { lure: 2.4 } },
  { name: 'Lake Sturgeon', spots: ['deep'], times: ['dusk'], weight: [5.0, 12.0], coins: 75, strength: 0.95, rarity: 1.6, body: '#7a6a52', belly: '#d8cbb2', fin: '#5c4f3a', pattern: 'armor', baitBoost: { worm: 1.5 } },
  { name: 'Yellow Perch', spots: ['pier'], times: ['dawn', 'midday'], weight: [0.3, 1.1], coins: 10, strength: 0.3, rarity: 9, body: '#e8c33c', belly: '#f7ecc0', fin: '#d97b2f', pattern: 'stripes', baitBoost: { corn: 1.8, worm: 1.3 } },
  { name: 'Common Carp', spots: ['pier', 'lily'], times: ['midday', 'dusk'], weight: [1.2, 5.0], coins: 16, strength: 0.5, rarity: 7, body: '#b08a4a', belly: '#ecd9ae', fin: '#8a6a34', pattern: 'spots', baitBoost: { corn: 2.6 } },
  { name: 'Golden Koi', spots: ['pier'], times: ['dawn'], weight: [0.8, 2.2], coins: 95, strength: 0.5, rarity: 1.1, body: '#f5a623', belly: '#ffe9b0', fin: '#ffcf5c', pattern: 'spots', baitBoost: { corn: 1.6 } },
];

// Bottom-bar buttons + catch-log panel, shared by render and input hit-testing.
export const UI = {
  barY: 646,
  spot: { x: 16, y: 646, w: 214, h: 58 },
  time: { x: 242, y: 646, w: 168, h: 58 },
  rod: { x: 422, y: 646, w: 222, h: 58 },
  bait: { x: 656, y: 646, w: 222, h: 58 },
  cast: { x: 890, y: 640, w: 178, h: 64 },
  shop: { x: 1080, y: 646, w: 184, h: 58 },
  log: { x: 1006, y: 66, w: 258, h: 330 },
};

// Tackle-shop overlay geometry; row buy buttons sit at row.x+196, row.y+58.
export const SHOP = {
  x: 260, y: 96, w: 760, h: 528,
  close: { x: 956, y: 112, w: 48, h: 40 },
  rodRows: [0, 1, 2].map((i) => ({ x: 292, y: 216 + i * 118, w: 330, h: 104 })),
  baitRows: [0, 1, 2].map((i) => ({ x: 658, y: 216 + i * 118, w: 330, h: 104 })),
};

export const SUMMARY_BTN = { x: 520, y: 470, w: 240, h: 56 };

// Tuning note: species rarity is a relative weight, not a percentage —
// baitBoost and rod reach multiply it before the weighted pick in world.js.
