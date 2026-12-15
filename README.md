# 🍭 CANDY SPOT — Spot the Difference

[![make.fun](https://img.shields.io/badge/make.fun-spot--the--difference-ff5c8a)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)
[![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)](#tech)

A cheerful spot-the-difference game set in a candy land of smiling suns,
lollipop trees, balloon parties and one very sneaky bunny. Two near-identical
pictures sit side by side — **ORIGINAL** and **CHANGED** — and seven things
have quietly changed between them. Find them all before the clock runs out!

![CANDY SPOT gameplay](screenshots/1-cover.jpg)

## How to play

- **Tap or click** a difference in either picture. Found differences get a
  green ring and a ✓ on both pictures, and the counter shows how many are
  still hiding.
- **7 differences per level, 3 levels**: Rainbow Candy Land, Balloon Party
  Meadow and Ice-Cream Garden — each with its own sky, hills and roof colours.
- **90 seconds** on the clock. A wrong tap costs **−25 points and −5 seconds**
  (watch for the red ✕).
- **3 hints per level** (−50 points each) draw a dashed ring around a hiding
  difference.
- Scoring: **+100** per find, plus a **time bonus of 10 points per second**
  left when you clear a level.
- The seven sneaky changes: a rainbow stripe, the sun's sunglasses, the
  candy-house roof, the big lollipop's flavour, a missing balloon, the
  cupcake's cherry, and the bunny who hops away.

## Controls

| Input | Action |
|---|---|
| Tap / click | Mark a difference in either picture |
| Arrow keys | Move the keyboard target |
| Tab | Switch the target between pictures |
| Enter / Space | Tap at the target |
| Hint button | Ring one hiding difference (−50) |

Fully touch-friendly and responsive — on narrow screens the two pictures
stack vertically.

## Screenshots

| Level 2 · Balloon Party Meadow | Level 3 · Ice-Cream Garden |
|---|---|
| ![Level 2](screenshots/2-level2.jpg) | ![Level 3](screenshots/3-level3.jpg) |

## Tech

- Plain static files under `game/` — open `game/index.html` in any desktop
  browser; no build step, no network requests, no external assets.
- The candy-land picture is a **procedural SVG** painted by
  `game/src/scene.js`; both panels come from one painter, so exactly the
  seven hunted differences change and everything else is identical.
- Game logic in `game/src/engine.js`, level data in `game/src/data.js`,
  synthesised WebAudio bleeps in `game/src/audio.js`.
- `main.ts` (Node 22) hands the game in: it copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` with the
  vendored make.fun library.
- `?shot=play|level2|level3|hint` poses the game for screenshots;
  `?selftest=1` runs the built-in logic checks.

## Run locally

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```
