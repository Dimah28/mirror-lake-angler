# Mirror Lake Angler

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Dimah28/mirror-lake-angler/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Dimah28/mirror-lake-angler/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete fishing game in vanilla JS + canvas — no libraries, no network.
Entry for the make.fun bounty
[Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200).

## How to play

- **Cast** with Space or the CAST button. Watch the bobber — a fish shadow
  circles it before the bite.
- **Hook** the instant the bobber dives and the "!" pops.
- **Fight**: hold to reel. Keep the line tension in the green zone for bonus
  progress; ease off while the fish runs or the line snaps. Let the progress
  drain to zero and the fish shakes the hook.
- **Spots** (Lily Pads, Deep Channel, Old Pier) and **time of day** (Dawn,
  Midday, Dusk) decide which of the eight species can bite — from Bluegill
  Sunfish to the dawn-only Golden Koi and the dusk Lake Sturgeon.
- **Tackle shop** (S): spend coins on rods (reach + tension control) and
  baits (bite speed + species odds).
- Each day gives 12 casts; the catch log tracks the day, and dusk ends with
  a summary before the next dawn.

Keys: Space cast/hook/hold-to-reel, 1/2/3 spots, T time, R rod, B bait,
S shop, Esc close.

## Structure

- `game/index.html` — canvas shell, loads `game/src/main.js` as a module.
- `game/src/config.js` — times, spots, gear, species tables, UI geometry.
- `game/src/random.js` — seeded RNG (mulberry32) for deterministic scenes.
- `game/src/world.js` — state and rules: casting, bites, reel fight, shop, day cycle.
- `game/src/render.js` — all canvas drawing (sky, lake, angler, fish, HUD).
- `game/src/input.js` — pointer + keyboard, hit-tests the shared UI geometry.
- `game/src/audio.js` — tiny WebAudio synth for cast/bite/reel/catch sounds.
- `game/src/shots.js` — deterministic staged scenes for screenshots.
- `game/src/main.js` — boot, main loop, `?shot=` screenshot mode.
- `main.ts` — entrypoint: verifies shots/modules, copies game + screenshots
  to `MAKEFUN_OUTPUT_DIR`, writes `dossier.json`.
- `shots.json` / `screenshots/` — the four staged 1280×720 screenshots.

Screenshots are staged deterministically with `?shot=start|cast|fight|shop&seed=1`.
