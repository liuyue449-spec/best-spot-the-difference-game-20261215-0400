# Twin Lanterns — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/liuyue449-spec/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/liuyue449-spec/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

An entry for the make.fun bounty
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
([bounty page](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)).

Every scene is painted twice — but the twin is never quite honest. Hunt down
every hidden difference before the lanterns burn out.

## Play

Open `game/index.html` in a desktop browser (no build step, no network), or
serve it locally:

```sh
node serve.ts        # http://localhost:8080
```

- **Six hand-painted scenes** — Lantern Market, Harbor Morning, Pine Cabin,
  Bakery Window, Desert Observatory and Coral Reef — climbing from 5 to 10
  hidden differences each. All art is drawn with canvas shapes in
  `game/src/scenes.js`; there are no image files.
- **Click either picture** to mark a difference. Found ones ring on both
  panels with a pop and a chime that climbs with your streak.
- **The lantern clock** ticks down in the bar up top; a wrong guess costs
  5 seconds and resets your streak, finishing early banks a time bonus.
- **Hints** (3 per scene) circle one hiding difference in teal for −150.
- **Magnifier** lens, **pause** with covered pictures, star ratings saved
  per scene, and full **keyboard play**: arrows move the ring, Enter marks,
  H hint, M magnifier, P pause, R restart.
- Sound effects are synthesized with WebAudio — no audio files.

## Layout

- `game/index.html` — page, HUD and overlays
- `game/src/scenes.js` — the six scene painters and where each difference hides
- `game/src/main.js` — game logic: clock, score, streaks, hints, input
- `game/src/audio.js` — synthesized sound effects
- `main.ts` — hands `game/` + `screenshots/` in and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier builder, unchanged
- `screenshots/` — real renders of the game (first by name is the cover)

## Hand in locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see [LICENSE](LICENSE).
