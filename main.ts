// Mirror Lake Angler — make.fun entrypoint (Node 22, stdlib only).
// Verifies the staged screenshots and game modules, copies the static game
// plus screenshots into MAKEFUN_OUTPUT_DIR, and writes a deterministic
// dossier.json describing the entry. No network, no timestamps: two runs
// over the same repo produce byte-identical output.
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || join(root, 'out');

const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
if (!Array.isArray(shots) || shots.length !== 4) {
  throw new Error('shots.json must list exactly 4 staged screenshots');
}
const images = shots.map((shot) => {
  const file = join(root, 'screenshots', shot.name);
  if (!existsSync(file)) throw new Error('missing screenshot: ' + shot.name);
  const size = statSync(file).size;
  if (size > 256 * 1024) throw new Error('screenshot over 256 KiB: ' + shot.name);
  return { name: shot.name, query: shot.query, bytes: size };
});

if (!existsSync(join(root, 'game', 'index.html'))) {
  throw new Error('game/index.html missing');
}
for (const mod of ['config', 'random', 'world', 'input', 'render', 'audio', 'shots', 'main']) {
  if (!existsSync(join(root, 'game', 'src', mod + '.js'))) {
    throw new Error('missing game module: ' + mod);
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = {
  title: 'Mirror Lake Angler',
  slug: 'best-fishing-game-20261213-1200',
  kind: 'game',
  cover: 0,
  images,
  entry: 'game/index.html',
  description:
    'A complete fishing game: three spots, three times of day, eight species, ' +
    'a tackle shop, tension-meter reel fights and a catch log.',
};
writeFileSync(join(out, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n');
console.log(
  'Mirror Lake Angler: wrote game, ' + images.length +
  ' screenshots and dossier.json to ' + out,
);
// The dossier intentionally carries no timestamps or absolute paths, keeping
// grader output reproducible run over run.
