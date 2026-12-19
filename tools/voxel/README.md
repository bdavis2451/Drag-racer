# Voxel cars (Dec 15 test; per-car specs from Dec 19)

**Since Dec 19 one shared builder builds every car from its spec:**
`python3 build_m.py <car> 66` reads `cars/<car>.py` (the car's size, wheels,
profile, cross-section, glass, lamps, bands, part cuts and mount points, plus
its rules as hooks: see the top of `build_m.py`) and writes `<car>_m66.json`,
`<car>_66.vox` (and the lamps-on / lights-up copy if the car has one).
Checks: `python3 voxcheck.py <car> 66` (the .vox files read back cube for
cube, and holes: no inside cube reachable from outside but through glass,
none open to the sky; the floor's ends seen inside the wheel openings are
listed apart). Pictures: `shoot.js` (views `race34`, `racerear`, `racefront`
at race size; `PAGE=lineup.html ROW=1 MODEL=a.json,b.json` with `lineside`,
or without `ROW` with `line34`, for the scale line-up), `sheet.py` lays shots
on one sheet. Spin page: `pack.py <car>_m66.json <car>_66.json` then
`python3 spin_page.py <car> <car>-spin.html` (its words come from `PAGE` in
the spec, the wheel faces from `rims.js`). New cars take their side shape
from drawings and photos (`PROF`, `BOT`); only the AE86 samples the game's
sprite (`side.py 66` first). The AE86 through the shared builder is the same
car, cube for cube, as before (checked at 22, 44 and 66, Dec 19).
A spec may add its own stock parts (`EXTRA_PARTS`, e.g. the Fox GT's factory
wing as `spoiler`) and set `HOLLOW_X = True` so the hollow cabin keeps a wall
two cubes thick along the length too (an arch lip's flare is one slice
thick; without it the Fox's cabin opened to the outside there). `rims.js`
draws each stock wheel style for the viewers (`turbine`: the 1987-90 GT's).
Mirrors cast no shadow in the viewers (`view.html`, the spin pages; the
owner, Dec 19): the cubes tagged `mirrors` are meshed apart under colour
index + 100 (same look, paint and night) with `castShadow` and
`receiveShadow` off. Both must be off: with soft (VSM) shadows three.js also
draws every shadow receiver into the shadow map.
Photo overlays: `camfit.py fit.json` fits a camera to landmarks picked in a
photo; with `"shift": true` it matches a cropped or long-lens photo's own
camera (the lens, and the lens centre off the picture's centre), and a view
with `shift` renders that same window.
Lens bow (Dec 19): give `camfit.py` `"lines"` (photo points along things
known to be straight: a painted line, a kerb, a rocker) and it measures the
lens's radial distortion (k1, k2), fits the camera through it and prints
`k`; `distort.py render.png out.png k1 k2 [shift_x shift_y]` bends the
render the same way before it is laid over the photo.

The rest of this file is the AE86 test's history.

The AE86 built from cubes at 22 per metre (`docs/features/car-art-plan.md`,
"The voxel look"). Results in `docs/art/voxel-test/`.

Run in an empty scratch folder (the scripts read and write the current folder):

1. `node <repo>/tools/voxel/sheet2png.js <repo>/www/js/sheet_hachi.js hachi hachi_sheet.json`
   (the game's sprite, decoded)
2. `python3 <repo>/tools/voxel/side.py 22` and `side.py 44` (the sprite sampled onto
   the side grid at each size: `side_22.npy`, `side_44.npy`; wheels keep their real
   size, the body is squashed to the real 1,335 mm roof)
3. `python3 <repo>/tools/voxel/build_m.py ae86 22`, `44` or `66` (the voxel car from one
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
