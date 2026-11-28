# Gobble Run — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ajidasidiq/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ajidasidiq/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete, original turkey escape game for the make.fun bounty
**turkey-run-game-01**. Thanksgiving is coming and the farmer is coming
faster: outrun him from the farmyard, through the barn, past the kitchen
— dodging the oven and the carving knife — and reach the forest gate
before you become dinner.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network requests, no build step, no libraries.

- **Space / ↑ / W** — jump (press again mid-air for a double flap)
- **↓ / S** — slide; near a haystack, hide from the farmer
- **Shift** — dash (uses stamina)
- **M** — mute, **R** — restart

## The game

- **Chased, always.** The farmer runs behind you, closes in whenever you
  stumble, searches the haystacks when you hide, and lunges for you in
  the kitchen.
- **Three stages, growing harder:** the farmyard (fences, hay bales,
  puddles), the barn (crates, pitchforks), the kitchen (ovens with timed
  fire jets, swinging carving knives, frying pans).
- **HUD:** score, distance, stage, lives, a farmer-proximity meter and a
  dash stamina bar.
- **Pickups:** corn for points and combos, golden feathers for a life.
- **Ends two ways:** caught (the farmer grabs you) or escaped (reach
  1,500 m and the forest gate) — both with stats and a restart.
- **Sound:** everything is synthesised live with WebAudio — gobbles,
  banjo plucks, alarms, sizzles. No audio files ship with the game.
- **Art:** every sprite is drawn in canvas paths — original Thanksgiving
  art in a coherent autumn palette.

## Screenshots

`?shot=start|play|kitchen|end` stages a fixed frame for screenshots:

| file | shows |
| --- | --- |
| `screenshots/1-play.jpg` (cover) | mid-run in the farmyard: turkey jumping, farmer closing in, HUD |
| `screenshots/2-title.jpg` | title screen |
| `screenshots/3-kitchen.jpg` | the kitchen: oven fire jet, swinging carving knife, SPOTTED! |
| `screenshots/4-escaped.jpg` | the escaped end screen with stats and restart |

## Hand in

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and
writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
