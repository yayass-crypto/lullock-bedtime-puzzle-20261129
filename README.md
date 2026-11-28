# Lullock — a bedtime puzzle that dims you to sleep

[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/yayass-crypto/lullock-bedtime-puzzle-20261129/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/yayass-crypto/lullock-bedtime-puzzle-20261129/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

An entry for the [make.fun bounty "Lullock: the bedtime puzzle that dims you to sleep"](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

## The game

One slow rotating puzzle for winding down. Turn the moon — drag it, or
use the arrow keys — and settle each of the seven dream motes into its
resting hollow on the outer ring. Every mote that settles dims the night
a little further and quiets the soft pad a little more. When all seven
have settled, the session closes on a short breathing cue: four slow
breaths, in for four seconds and out for six, and then goodnight.

There is no score, no timer, no fail state and no fast action. The whole
point is a calm wind-down for an adult who plays to switch off.

## How to open it

Serve `game/` with any static server and open `game/index.html` in
desktop Chrome — no install, no network request. For example:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

or simply open the file directly; every script, sound and font is a file
under `game/` (all sounds are synthesised with WebAudio — there are no
audio files).

## Controls

- **Drag the moon** or **← / →** — turn it, slowly
- **Enter / click** — begin (and begin again after goodnight)
- **M** — sound on / off
- **R** — begin again

## Files

- `game/index.html` — the page
- `game/src/config.js` — tuning, palette and story
- `game/src/random.js` — seeded random (reproducible night sky)
- `game/src/audio.js` — synthesised pad, settle chimes, breathing swell
- `game/src/world.js` — puzzle state: disc, motes, hollows, dimming
- `game/src/art.js` — all drawing: sky, moon disc, motes, breath ring
- `game/src/input.js` — keyboard and mouse
- `game/src/hud.js` — title, hints, breathing cue, goodnight screens
- `game/src/shots.js` — deterministic `?shot=` staging for screenshots
- `game/src/game.js` — state machine and render loop
- `game/src/main.js` — boot and headless hooks
- `main.ts` — the hand-in program (copies `game/` + `screenshots/` and
  writes `dossier.json`)
- `vendor/makefun-game.ts` — the dossier library, copied from the kit
  unchanged
