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
   `ae86_22.vox` / `ae86_44.vox` and the lights-up versions for MagicaVoxel; the 66
   is longer than MagicaVoxel's 256 cubes a side, so it has no .vox yet).
   Run `side.py` at the same size first.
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

