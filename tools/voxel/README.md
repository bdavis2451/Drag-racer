# Voxel car test (Dec 15; art test only, nothing in the game)

The AE86 built from cubes at 22 per metre (`docs/features/car-art-plan.md`,
"The voxel look"). Results in `docs/art/voxel-test/`.

Run in an empty scratch folder (the scripts read and write the current folder):

1. `node <repo>/tools/voxel/sheet2png.js <repo>/www/js/sheet_hachi.js hachi hachi_sheet.json`
   (the game's sprite, decoded)
2. `python3 <repo>/tools/voxel/side.py 22` and `side.py 44` (the sprite sampled onto
   the side grid at each size: `side_22.npy`, `side_44.npy`; wheels keep their real
   size, the body is squashed to the real 1,335 mm roof)
3. `python3 <repo>/tools/voxel/build_m.py 22`, `44` or `66` (the voxel car from one
   set of rules in metres: `ae86_m22.json` ... `ae86_m66.json` for the viewer,
   `ae86_22.vox` ... `ae86_66.vox` and the lights-up versions for MagicaVoxel).
   Run `side.py` at the same size first. `python3 voxcheck.py 44` reads a .vox back
   and checks every cube lands where the builder put it.

   **Parts (Dec 15, groundwork for swappable parts):** every cube is filed under a
   part (`PARTS` in `build_m.py`: body, bumper_f, bumper_r, skirts, hood, lights_f,
   lights_r, mirrors, tips), cut along the real car's seams by `part_of()`; mount
   points for bolt-ons are in `MOUNTS` (metres from the rear, across with left +,
   up). The JSON carries `parts`, `part` (one id per cube, same order as `vox`),
   `openpart` and `mounts`; the .vox files hold each part as its own named object
   (a part longer than 256 cubes, like the 66's body, comes in two). In the viewer,
   `window.showParts(true)` (or the shot flag `parts`) colours each part.
   `build.py` is the older 22-only builder (kept for history).
4. Copy `mesher.js`, `view.html` and `www/lib/three.min.js` beside them, serve the
   folder on port 8271 (`python3 -m http.server 8271`) and run
   `MODEL=ae86_m44.json node <repo>/tools/voxel/shoot.js <outdir> [view[:paint][:flags]] ...`
   for pictures (flags: `cube` for cube wheels, `night` for lights up).

`build.py` has AE86-only rules (the panda bands, the front and rear faces, the
cabin): another car needs its own.

Matching a photo (Dec 15): pick points you know in the photo (the plate's
corners, lamp corners, a wheel centre, a mirror) and their places on the car in
metres, put them in a JSON file like `{"W":1280,"H":947,"p0":[...],"pts":[[[m_from_rear,
side_m (left +), height_m],[px,py]], ...]}` and run `python3 camfit.py fit.json`: it
prints the camera (`pos`, `at`, `fov`) to put in `shoot.js` (see `likebig1`,
`likebig2`). Render from it and lay the picture over the photo to see what differs.

The spin page (`docs/art/voxel-test/ae86-spin.html`) loads the 44 and 66 cars from
files made by `python3 pack.py ae86_m44.json ae86_44.json` (run-length packed).

The game's copy (the voxel cars play test, `docs/features/voxel-playtest.md`):
`python3 pack.py ae86_m66.json <repo>/www/models/ae86_66.json --plain` and the same
for 22 (`--plain` leaves out the parts data). The game picks the new car up with no
code change.
