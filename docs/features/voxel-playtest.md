# Voxel cars in a race: the play test

**Status (Dec 15): live for the tester (c550a21, CI green; chat copy v212). **Owner (Dec 15): 60 fps in races.**

**Owner's picks (Dec 15):** all 10 cars as voxel AE86s (the hardest load);
a switch to compare far cars (the 22 copy beyond ~35 m vs always 66); **on
for everyone in this build** (no Settings switch); **glossy paint like the
spin page** (clear coat, reflections).

## Why
Owner (Dec 15): "we'll put it in the game for a play test before we do the
monte. Let's make sure in a full race with these models a phone can handle
it before we sink too much time." The spin page already holds 60 fps with
12 cars at 66 per metre on the owner's phone (Android, a Motorola Edge 5G UW (2021)); a race adds the track, the
rivals' driving, the rear-view mirror (it draws the scene a second time),
night lights and the game's own work.

## What's in it (proposed)
1. ~~A Settings switch~~: owner: on for everyone in this build (one constant
   turns it off).
2. **With it on, every car in a 3D race is drawn as the voxel AE86** at 66
   per metre in its own paint (the panda's black lower half stays): the
   drivable circuit races and Watch in 3D. The game's round wheels sit in the
   voxel car's arches. On night circuits the pop-ups are up and the lamps'
   light comes from the voxel car's lamps.
3. **Far cars use the 22 copy** (beyond ~35 m; you can't see the difference
   at that size) -- or always 66, the hardest case (owner's pick).
4. **A frames-a-second readout** on the race screen while the switch is on,
   also written into the bug report.
5. **Loading:** the 66 and 22 cars (packed, ~0.9 MB together) load once, when
   the first race starts; all the cars share one model (each only has its own
   paint), so ten cars cost the memory of one.
6. **Look (owner: glossy):** clear-coat paint and reflections as on the spin
   page (a small reflection map made for day or night), with the cubes'
   corner shadows.

## Where it lives
- `www/js/voxcar.js` (new): loads a packed car, builds it from cubes (the
  spin page's mesher, ES5), hands `drive3d.js` a car group.
- `www/models/ae86_66.json`, `ae86_22.json` (new, built by
  `tools/voxel/build_m.py` + `pack.py`).
- `drive3d.js` `carMesh()`: draws the voxel car when the switch is on.
- `ui.js` Settings: the switch. The race HUD: the readout.

## Left out on purpose
- The drag strip (2D sprites), the garage and the showroom.
- Other car models (only the AE86 exists): a pickup or a dragster also shows
  as the AE86 in the test. Contact still uses each car's real shape.
- Saves, rivals (snapshot identical), prices, parts: unchanged.

## Testing
Full test run and the rivals snapshot; a 10-car race on a simulated phone
with the readout, day and night, mirror on; screenshots. Then the owner plays
on his Android phone: a day sprint, a night race, an endurance race (the longest).

## Build notes (Dec 15)
- `www/js/voxcar.js` (ES5): `DR.Voxcar.load(cb)` fetches `www/models/ae86_66.json`
  and `ae86_22.json` once (the one-file copy carries them inline as
  `DR.VOXMODELS`, `tools/bundle_web.py`); `prepare(renderer, night)` makes the
  race's reflection map (day: sky and sun; night: dark with three warm lamps)
  and tunes the materials; `make(paint)` returns a `THREE.LOD` (66 near, the
  22 copy past 35 m), the axles, the lamps (night: the pop-ups up, their
  lamps lit) and the height. The cube mesher is a typed-array port of the
  spin page's (greedy faces, corner shadows): the 66 builds in ~0.45 s here.
  Geometry is built once and shared by every car; each car only has its own
  paint (clear-coat) material.
- `drive3d.js`: `voxLoad()` before the test drive and a race start;
  `carMesh()` draws `voxMesh()` when the voxel cars are ready (not the
  ghost): the voxel car's wheelbase centred on the car's own, the game's
  round wheels in its arches. The readout (`.drvvx`, top middle): frames a
  second over half a second, tap to switch far cars between the 22 copy and
  66. `ui.js` bug report: a line with the last race's average and worst.
- **Two test-side fixes (no effect on play):** the tests' autopilot
  (`D.debugAuto`) now steers every physics step, as the co-driver and the
  rivals already do: with the voxel cars the software renderer the tests run
  in draws ~8 frames a second, and at 8x a frame's 0.8 s on one steering input
  could put the car into the wall at the start (web34c, intermittent).
  `D.debug3d.carMesh()` still returns the drawn model (the models test checks
  those; they come back if the voxel cars are off); `D.debug3d.voxMesh()` the
  voxel one.
- **Updating the car:** change `tools/voxel/build_m.py`, rebuild (`side.py
  66`, `build_m.py 66`, same for 22), then `pack.py ae86_m66.json
  www/models/ae86_66.json --plain` (and 22). No game code changes.
- **Turning it off:** `ON: false` in `voxcar.js` (the drawn cars come back).
- **Tested:** `tools/tests/drive/web80_voxel.js` (a 10-car Sprint by day at
  Pixel Raceway and a 10-car night race at the airfield: all 10 voxel, the
  LODs, the switch, the lamps, the bug report line, no errors); the one-file
  copy (`bundlecheck.js`, `bundle_drive2.js` now reports `voxel: true`); the
  full run (`run_all.sh`) and the rivals' snapshot. The simulated phone has
  no graphics chip, so its frame rate means nothing: the owner's Android phone
  (a Motorola Edge 5G UW (2021)) is the test.

## Open questions (for the owner)
- After the play test: the 86's A and C pillars ("rough", owner Dec 15),
  then the Monte at 66.
