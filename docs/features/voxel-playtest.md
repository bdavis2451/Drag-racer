# Voxel cars in a race: the play test

**Status (Dec 15): plan, waiting on the owner's picks. No code yet.**

## Why
Owner (Dec 15): "we'll put it in the game for a play test before we do the
monte. Let's make sure in a full race with these models a phone can handle
it before we sink too much time." The spin page already holds 60 fps with
12 cars at 66 per metre on the owner's iPhone; a race adds the track, the
rivals' driving, the rear-view mirror (it draws the scene a second time),
night lights and the game's own work.

## What's in it (proposed)
1. **A switch: Settings > "Voxel cars (test)"**, off by default, kept on the
   device like Text size (not in the save).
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
6. **Look:** the race's own lighting, with the cubes' corner shadows; the
   spin page's glossy paint is a later step if the speed holds.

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
on the iPhone: a day sprint, a night race, an endurance race (the longest).

## Open questions (for the owner)
See the questions asked with the round-12 pictures (Dec 15).
