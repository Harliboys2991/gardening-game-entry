# Petalbrook Vale — a four-seasons gardening game

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Harliboys2991/gardening-game-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Harliboys2991/gardening-game-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An entry for the make.fun bounty
[Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200).

Tend four raised beds through spring, summer, autumn and winter — 28 days in
the vale. Plant seeds, carry your watering can to each bed, watch crops grow
through five stages (seed, sprout, young, budding, ripe), harvest them into
your basket and sell them at market. Rain waters every bed, weeds slow
growth, and each crop thrives in its own seasons. Earn 500 coins and harvest
40 crops in one year to win the Harvest Festival.

## Play

Open `game/index.html` in a desktop browser — it plays offline from its own
files with no network requests. Or serve it locally:

```sh
node serve.ts        # http://localhost:8080
```

## Controls

- Mouse: click beds, tools, seed packets, the well and buttons
- `1`–`6` pick a seed packet, `+` on a packet buys a seed
- `Q` watering can · `E` harvest basket · `H` hoe weeds
- `WASD` / arrows move between beds, `Enter` uses the tool
- `N` ends the day · `M` sells the harvest · `F` refills the can
- `P` pauses · `R` restarts · `?` help

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`
with the kit's `buildDossier` from `vendor/makefun-game.ts`.

## Layout

- `game/` — the playable game (plain JS + canvas, no libraries)
  - `src/config.js` crops, seasons, layout
  - `src/world.js` garden state and day simulation
  - `src/render.js` vale, beds, crops, gardener, calendar/inventory panels
  - `src/input.js` mouse and keyboard
  - `src/audio.js` synthesised garden sounds
  - `src/shots.js` staged screenshot scenes
  - `src/main.js` boot and game loop
- `main.ts` — dossier hand-in program (Node 22)
- `screenshots/` — four real renders of the game
- `vendor/makefun-game.ts` — kit library, copied unchanged

MIT licensed.
