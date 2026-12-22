# RC Racer

[![CI](https://github.com/wayne-folkes/rc-racer/actions/workflows/ci.yml/badge.svg)](https://github.com/wayne-folkes/rc-racer/actions/workflows/ci.yml)

A browser racing game in the spirit of RC Pro-Am: cel-shaded, low-poly RC cars with bold
ink outlines, on a track seen from a fixed 3/4 camera. TypeScript + Vite + Three.js, no backend yet.

![RC Racer: four cel-shaded cars on Meadow Loop, one of them blown up by a missile, with the lap timer, race position, speed, item slot and mini map](docs/screenshot.png)

**Play it at [racer.folkes.dev](https://racer.folkes.dev)**, or run it yourself below.

## Run it

```bash
cd client
npm install
npm run dev
```

The game opens on a title screen with Continue, New season, Records, Settings (sound, volume, reset
progress) and How to play. New season asks you to pick a circuit, then a Buggy or a Monster Truck, and
everyone on the track drives the same one. All four circuits are open from the start and run four rounds:
the Classic Cup (meadow, desert, lakeside, snow); the Space Cup, which races over the Moon (Tranquility
Run), Mars (Olympus Rally), Io (Pele Loop) and Europa (Conamara Run), each with its own scenery and weather, and meteors that now and then crash in beside the track and leave craters; the Toybox Cup, round the
house at an RC car's scale (Bedroom Floor, Kitchen Dash, Sandbox Scramble, Garage Grand Prix); and the City
Cup, raced at night by neon and street light (Neon Downtown, Rooftop Run, and Harbour Docks and Midnight
Freeway in the rain). The buggy is quicker and sharper; the truck is a few percent slower
and softer to steer, but its big tires shrug off oil and puddles. Easy mode, a switch on the same
screen, starts you 2nd (instead of 4th) and makes the opponents a little slower. Reverse, a switch on the
circuit screen, drives every track the other way round. Every circuit, vehicle and direction has its own records. Oil and puddles are drawn at random within set stretches of road, so each race has them in different spots.

`npm test` runs the unit tests (handling, track maths, collisions, race rules, AI, items, season
rules, and full four-car races on every track). `npm run build` type-checks and builds to `client/dist`.

## Controls

Keyboard, gamepad and touch all work, and you can switch between them mid-race.

### Keyboard

| Action | Keys |
|---|---|
| Gas / brake and reverse | Up / Down, or W / S |
| Steer | Left / Right, or A / D |
| Handbrake (slide) | Space |
| Use item | X or Shift |
| Reset onto the track | R |
| Restart race | N (or Enter on the results screen) |
| Pause | Esc or P |
| Mute | M (or the speaker button under your race position) |
| Menus | Arrow keys to move, Enter to select |

### Gamepad

Any controller with the browser's "standard" layout works, which covers Xbox, PlayStation and most
others. It rumbles when you're hit.

![Gamepad diagram: left stick and d-pad steer, RT or A for gas, LT or X to brake, either bumper for the handbrake, B to use an item, Y to reset, Back to restart, Start to pause](docs/controller.svg)

| Action | Xbox | PlayStation |
|---|---|---|
| Steer | Left stick or d-pad left / right | Left stick or d-pad left / right |
| Gas | RT or A | R2 or ✕ |
| Brake / reverse | LT or X | L2 or □ |
| Handbrake (slide) | LB or RB | L1 or R1 |
| Use item | B | ○ |
| Reset onto the track | Y | △ |
| Restart race | Back | Share / Create |
| Pause | Start | Options |
| Menus | D-pad or left stick to move, A to select | D-pad or left stick to move, ✕ to select |

### Touch

On touch screens an on-screen joystick sits under your left thumb (the further you push it, the harder you steer), with gas, brake, drift and
item buttons under your right, and small reset and pause buttons in the top-right corner.

## Deploy

Pushes to `main` run CI (`.github/workflows/ci.yml`: unit tests and build) and deploy to Vercel,
which builds `client/` as a static site (`vercel.json`). Pull requests get preview deployments.

## Layout

- `client/src/main.ts`: renderer, lights, fixed-timestep game loop, HUD.
- `client/src/game/carPhysics.ts`: arcade handling. All the feel lives in `DEFAULT_TUNING`.
- `client/src/game/trackPath.ts`: track centreline, projection onto it, the demo layout.
- `client/src/game/collision.ts`: walls and car-to-car bumps.
- `client/src/game/race.ts`: race rules: countdown, checkpoints, laps, standings.
- `client/src/game/world.ts`: the whole race simulation (cars, AI, collisions, rules) without rendering.
- `client/src/game/racingLine.ts`, `aiDriver.ts`, `racers.ts`: AI racing line, driving, opponents and grid.
- `client/src/game/items.ts`: pickups, missiles, bombs, boost pads, oil and puddles (placed at random within each track's hazard zones), and the demo layout.
- `client/src/game/jumps.ts`: ramps, car height and jumping. Airborne cars can't steer and pass over
  pickups, hazards, bombs and other cars.
- `client/src/game/tracks.ts`, `spaceTracks.ts`: the circuits and their tracks, each with its layout and
  theme, and the reversed copy of each. `tracks.test.ts` checks every track both ways round (corner radii,
  spacing, hazard placement, a full AI race).
- `client/src/game/season.ts`, `seasonStorage.ts`: season rules (prize money, upgrades, difficulty per
  round, top three or game over) and saving progress in the browser.
- `client/src/game/vehicles.ts`: the buggy and the monster truck: names, blurbs and handling. The truck is the
  buggy's `DEFAULT_TUNING` with a few numbers changed.
- `client/src/game/controls.ts`, `input.ts`, `gamepad.ts`, `touch.ts`: keyboard, gamepad and touch input,
  merged into one set of controls.
- `client/src/game/audio.ts`: engine notes and sound effects, synthesized with the Web Audio API (no
  sound files).
- `client/src/game/minimapLayout.ts`, `client/src/ui/minimap.ts`: the mini map of the track and cars, shown on wide screens with a mouse.
- `client/src/game/carModel.ts`, `trackScene.ts`, `itemScene.ts`, `weatherScene.ts`, `meteorScene.ts`, `followCamera.ts`:
  visuals.
- `client/src/game/toon.ts`, `inkPass.ts`: the cel-shaded look: the three-tone material and the day and night
  light, and the ink outlines, drawn over the finished picture from its depth buffer.

## Contributing

Contributions are welcome, from bug fixes to new tracks. See [CONTRIBUTING.md](CONTRIBUTING.md) for how
to get started, and please follow the [Code of Conduct](CODE_OF_CONDUCT.md). The title screen's
"Contribute on GitHub" link brings you here.

## Roadmap

1. One car on a track, tuned until it's fun to drive. **(done)**
2. Proper race: countdown, checkpoints, 3-lap races, results. **(done)**
3. AI opponents following the racing line, race positions. **(done)**
4. Pickups and weapons (missiles, bombs), boost pads, oil slicks and puddles. **(done)**
5. Progression: several tracks, upgrades between races, top-3-or-game-over. **(done)**
6. Polish: sound, gamepad and touch controls, title and pause menus, ramps and jumps **(done)**; track
   editor.

Later: a Roblox version. The plan, and a first spike to size it up, are in
[docs/roblox-port.md](docs/roblox-port.md).
