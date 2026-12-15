# Voxel car test (Dec 15; art test only, nothing in the game)

The AE86 built from cubes at 22 per metre (`docs/features/car-art-plan.md`,
"The voxel look"). Results in `docs/art/voxel-test/`.

Run in an empty scratch folder (the scripts read and write the current folder):

1. `node <repo>/tools/voxel/sheet2png.js <repo>/www/js/sheet_hachi.js hachi hachi_sheet.json`
   (the game's sprite, decoded)
2. `python3 <repo>/tools/voxel/side.py` (the sprite sampled onto the side grid: `side.npy`;
   wheels keep their real size, the body is squashed to the real 1,335 mm roof)
3. `python3 <repo>/tools/voxel/build.py` (the voxel car: `ae86.json` for the viewer,
   `ae86.vox` for MagicaVoxel)
4. Copy `mesher.js`, `view.html` and `www/lib/three.min.js` beside them, serve the
   folder on port 8271 (`python3 -m http.server 8271`) and run
   `node <repo>/tools/voxel/shoot.js <outdir> [view[:paint][:cube]] ...` for pictures.

`build.py` has AE86-only rules (the panda bands, the front and rear faces, the
cabin): another car needs its own.
