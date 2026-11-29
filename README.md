# WRECKYARD — Build it. Break it. Beat the goal.

[![make.fun](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/competitions/best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/Schyd/best-physics-sandbox-game-01/rank.svg)](https://make.fun/competitions/best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/Schyd/best-physics-sandbox-game-01/reward.svg)](https://make.fun/competitions/best-physics-sandbox-game-20261129-0300)

A 2D physics sandbox game that runs in a desktop browser from its own files —
no network, no engine, no build step. Pick parts from the toolbar, drag on the
canvas to build bridges, towers and vehicles, then TEST the build, or DROP BALL
to attack it with a wrecking ball. Beams turn red as stress climbs and snap
when they overload; triangles and steel girders hold where plain wood fails.
Every part costs scrap, so a strong build is also a budgeted one.

## How to play

1. Pick a part in the toolbar (or hotkeys 1–7): Wood Beam, Steel Girder, Rope,
   Wheel, Balloon, Bomb, Plank.
2. Drag on the canvas to place it — beams and ropes snap to a 20px grid.
3. Press **TEST BUILD** to run the physics, **DROP BALL** to swing the
   wrecking ball at your build, **CLEAR** to start over.
4. Goals: **SPAN THE GAP** (bridge the water gap and hold 5s — 1,240 pts),
   **TOUCH THE FLAG** (build a 420px tower), **SURVIVE THE BALL**.

## How it works

Custom verlet / impulse physics written from scratch in plain JavaScript
(`game/src/physics.js`): points, distance constraints with break strain,
circle bodies for wheels and the wrecking ball, buoyancy for balloons and
radial impulses for bombs. Source is split one job per file:
`config.js`, `physics.js`, `parts.js`, `toolbar.js`, `goals.js`, `render.js`,
`shots.js`, `main.js`.

Open `game/index.html` in a desktop browser — it loads nothing from the
network. `?shot=1..4` stages the four deterministic screenshot scenes.

Built for the [best physics sandbox game bounty on make.fun](https://make.fun/competitions/best-physics-sandbox-game-20261129-0300).
