# makefun-soccer-v3

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/xkreyss-arch/makefun-soccer-v3/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/xkreyss-arch/makefun-soccer-v3/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

THROUGH — a 5v5 soccer game where a glowing through pass splits the line. Built for the make.fun best soccer game bounty, $100 in USDC.

## The mechanic (one verb, one rule)

**THROUGH** — play the ball into space ahead of a running teammate, along a thick glowing pass lane. If the lane beats the defensive line (two or more defenders left behind), it is a **SPLIT!** — the receiver bursts through, one-on-one with the keeper, and scores. One sharp mechanic, named in the title, visible in every frame: the lane, the split, the goal.

## How to play

- **WASD / arrows** — move the ball carrier.
- **X / K** (or click) — play a through pass into space ahead of the runner.
- **Space** — hold for power, release to shoot.
- **Shift** — sprint. **P** — pause. **R** — restart.

Full 90 minutes, 5v5, humanoid players, scoreboard with score and clock, a crowd that stands on a goal, and confetti when the ball hits the net.

## Run it

```sh
python3 -m http.server 8000 --directory game
```

Then open http://localhost:8000/ — no network, no build step, no assets outside `game/`. Screenshot states render deterministically with `?shot=cover|buildup|split|fulltime`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=kreysss&utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
