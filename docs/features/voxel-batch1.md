# Voxel cars, batch 1: the Fox Mustang, the '98 Camaro, the Monte Carlo SS

**Status (Dec 19):** The owner's go (Dec 18): work straight
through. Order: the skill file (done, f87b5f2), the per-car spec refactor
(done, 68caf36), the AE86 rebuilt and checked (done, below), then the three
cars, each shown to the owner after its checklist. Nothing goes into the game
until he OKs each car. Rules: `docs/voxel-car-build-skill.md`.
**Now (Dec 19):** the Fox's round 5 waits on his look; the Camaro's rough
phase-1 pass is pushed (below), its front and rear waiting on his photos; the
Monte's rough phase-1 pass is pushed (his go, relayed), stopped for his look.

## The AE86 rebuild (checklist 14: the baseline)
Rebuilt through the shared builder (`tools/voxel/cars/ae86.py`): the JSON's
cubes, wheel cubes, lights-up changes and parts, and the .vox files, are
**identical byte for byte** at 22, 44 and 66 with the model before the
refactor (which matched the spin page's and the game's copies). Only the
mount points changed on purpose: `tow_r` became the four rear mounts
(`spoiler`, `hitch` under the bumper's middle at 0.33 m, `wheelie_bar` on
the floor 0.40 m in at 0.32 m, `chute` on the bumper's top at 0.60 m).

| # | Check | AE86 |
|---|---|---|
| 1 | dimensions, sources, sprite height | 4,205 x 1,625 x 1,335 mm, wb 2,400 (Wikipedia, Toyota); the sprite ~10% too tall (squashed) |
| 2 | references | Trueno brochure, Toyota drawings, Commons photos (rounds 2-13) |
| 3 | photo overlays | round 10, within ~10 px; the model is cube-identical, so they still hold |
| 4 | holes, voxcheck | clean: 0 inside cubes open to the outside or the sky; the cabin's air sealed (621,650 cells). 236 floor-end cubes show inside the rear wheel openings, behind the tyre (cosmetic, listed apart; no AE86 polish this batch) |
| 5 | front and rear alone | pop-ups and corner lamps; the tail lamps and garnish; no badges |
| 6 | parts and mounts | 9 parts; mounts with the four rear ones |
| 7 | day and night | pop-ups down by day, up and lit at night |
| 8 | cubes, triangles | **866,118 cubes, 31,394 triangles** at 66 (the docs' ~849,000 was an older count); 32,332 with the lamps up |
| 9 | spin page | the per-car page (`spin_page.py`) loads with no errors |
| 10 | race size | reads at 220 x 140 px: the panda bands, the tail lamps, the amber corners |
| 11 | signature details | pop-ups (both states), panda bands, the hatch's big glass |
| 12 | fits the set | the reference for the others |
| 13 | to scale | the line-up page (`lineup.html`) draws every car at 22 units a metre |

## Blocked links (flag to the owner)
carsized.com, streetsideclassics.com and vehiclesizes.com answer this
session's tools with a bot check / 403 (Dec 19, both plain curl and the
web-fetch tool); so do lmr.com (captcha) and cjponyparts.com (403). Not
worked around; the other links are used instead. The owner sent three photos
of a silver '86 Monte Carlo SS for reference (scratch only, never in the
repo).

## Cars

### Fox Mustang GT hatch, 1987-93 (`fox`, `fox23` shares it) - round 2 reshaped from the owner's photos and shown; waiting on his OK
Spec `tools/voxel/cars/fox.py`; art `docs/art/voxel-fox/` (spin page,
packed model, .vox closed and lamps-on, the sheet). Not in the game.

| # | Check | Fox |
|---|---|---|
| 1 | dimensions, sources, sprite height | 4,562 x 1,755 x 1,323 mm, wb 2,553, track 1,438 / 1,448 (Wikipedia's third-generation Mustang infobox; ConceptCarz's 1987 hatchback table). 225/60R15 (r 0.326). The game's sprite ~3% tall (not used) |
| 2 | references | a 1993 Cobra four-view drawing (outline only, scaled to Ford's length and height), an '88 GT side drawing, an '89 LX three-view; photos of 1988-93 GTs: front 3/4 both sides, rear 3/4 both sides, close-ups of nose and tail. All three drawings put the wheels ~3% too far apart: the wheels sit at Ford's wheelbase |
| 3 | photo overlays | round 2 (the '92 GT photos the owner sent): side and straight rear within ~5-10 px (sure-point fits, wheels within ~2 px); the 3/4s rough only (camera height can't be pinned from their low sure points). See Round 2 below. Round 1's silver-photo fit was not trusted |
| 4 | holes, voxcheck | clean (round 2): 0 open to the outside or the sky, the cabin's air sealed (631,196 cells); 254 floor-end cubes seen only in the wheel openings |
| 5 | front and rear alone | aero lamps with amber corners, fogs, slatted intake (no front plate: the owner's rule, Dec 19); louvred tail lamps with inboard reversing lenses, the wing. No badges, plates blank |
| 6 | parts and mounts | the nine + `spoiler` (the factory wing, its own part); mounts: spoiler, roof_scoop, hood_scoop, tips (pair, turn-down), mirror_l/r, plate_r, hitch, wheelie_bar, chute |
| 7 | day and night | night lights the headlamps' lenses (`lamps_on`, 476 cubes) |
| 8 | cubes, triangles | round 5: **946,998 cubes (+9% on the AE86), 33,670 triangles (+7%)**; round 4: 954,560 / 27,274; round 3: 946,734 / 25,494; round 2: 954,746 / 25,748 (round 1: 1,107,432 / 22,474) |
| 9 | spin page | loads, no errors, day and night |
| 10 | race size | reads: the louvred tails, the lamp row, fogs and plate |
| 11 | signature details | louvred tail lamps, the aero nose with fog lamps, the hatch wing |
| 12 | fits the set | same palette and finish as the AE86 |
| 13 | to scale | the line-up: longer and a touch lower than the AE86, as the real cars |

Decisions and gaps (flagged to the owner): the GT's factory wing is a new
stock part `spoiler` (a question: keep it its own part?); no front plate
(the owner's rule, Dec 19: none on any car; it was built on the driver's side from
photos, he says the real GT's is centred); the rear plate centred; the
fuel door on the right rear quarter (photos); no rear side marker seen in
photos; the turn-down tailpipes hidden under the bumper, as stock; the
two-tone lower paint some GTs wore is a paint scheme, not built in.
Wheels: the 15 in turbines of 1987-90 (the '91-93 GT's 16 in five-spokes
would be a later visual mod).

**Round 2 (Dec 19, photos the owner sent, reference only, scratch, deleted after):**
straight left side, straight rear and front/rear 3/4s of a green '92 GT,
carsized front (an LX) and side (aftermarket wheels). The side photo is the
trusted one: fitted to sure points only (both hubs, both tyre contacts, the
ends' midpoint; camera height from the roof's visible top, lens checked at
6-26 degrees), the wheels land within ~2 px and the 16 in rim measures right
to a few mm. Readings (car metres, near side, camera-height proof):
arches match within ~5-10 px (the silver photo's "rear arch 40-50 px" was
its bad fit); the middle matches (belt 0.92, rocker 0.23 vs 0.19); the ends
do not: the GT's silver lower band (bumpers and door cladding) tops out at
0.57-0.60 with a step line at 0.475 (model: strip at 0.44, seam at 0.40);
bumper bottoms ~0.30 (model 0.15-0.21); headlamps 0.615-0.77 (model
0.545-0.695); tail lamps 0.64-0.79 (model 0.545-0.735); the door glass top
1.265 (model 1.215), its black frame running up to the roof edge. In plan
the tail panel sits ~0.10 forward of the bumper's back (model 0.03) and the
tail lamps wrap round onto the sides back to m 0.30; the front lamps' amber
wraps back to m 4.20. The rear photo (plate-fitted, camera on the axis):
three lamp sections a side, six slats, the inner section's top three
slats clear (model: four sections); the third brake lamp ~0.29 wide;
the wing ~1.36 wide. Cause: the four-view was a '93 Cobra (its bumpers
and lamps differ) and the GT ends were guessed.

**Round 2 result (Dec 19):** reshaped to those readings: bumpers and the
lower band to 0.597 with the step line at 0.475, bumper bottoms 0.30,
rocker 0.235; headlamps 0.615-0.775, amber corners wrapping back as a wedge
to m 4.19; tail lamps 0.64-0.795, three sections a side, five slats (the
real six don't fit at 1.5 cm cubes), the inner section's top two clear,
wrapping onto the sides back to m 0.29; the tail panel 0.11 inside the
bumper; door glass to 1.265 with its frame to the roof, a bigger quarter
window, the B-pillar at 1.69-1.77, door shut lines 1.665 / 2.98; mirrors at
m 2.62-2.80; the wing from m 0.20 to 0.45 at ~1.0 m, 5 cm thick, ends
inboard; the fuel door on the right quarter (m 0.36-0.54, h 0.63-0.79,
from the rear 3/4); tips at m 0.14, h 0.25. Overlays: the side (sure-point
fit) matches roof, glass, rocker, arches, bumpers and lamps within ~5-10 px,
the nose's top corner ~12 px forward; the straight rear (plate fit) matches
wing, glass, lamps and bumper with the camera at ~1.4 m. The 3/4s are rough
only: their sure points all sit low, so they can't pin the camera height
(the rear 3/4 reads ~45 px low up top; the front 3/4, fitted on lamp and
windshield corners, lands the front wheel within ~10 px and the rear
~20 px off). Open: the roof (photos read ~1.34-1.37 m against Ford's
1.323, Ford's kept); the plan's bow from the side camera's distance (a top
view would settle it); the intake behind the plate (unseen, kept
continuous); the right tailpipe (not seen in the rear 3/4, kept a pair).
**954,746 cubes (+10% on the AE86), 25,748 triangles (-18%).**

**Flat side check (the owner's fix 1, Dec 19):** the model's side projected
straight (no camera) over the '89 hatch side drawing (an LX), scaled to
Ford's 100.5 in wheelbase on the hubs and the ground line. Within ~2 cm:
wheels and tyres (the drawing's tyre radius 0.33 m), roof (~1.34 m on the
drawing), windshield, hood, sills, arches, door lines. Misses: the
headlamp band stands ~10-14 cm ahead of the drawing's sloped nose (the side
photo also had the nose's top corner forward: two sources, so likely the
model); the hatch glass ~5 cm low near the roof; the quarter window's rear
corner ~15 cm further back than the drawing (the side photo read it bigger:
the two disagree); the rear bumper ~8 cm and the tail lamps ~5 cm further
back, the front bumper ~3 cm ahead; the LX's lower front bumper tucks under
(~17 cm, a trim difference) and it has no wing. At this scale the drawing is
4.45 m long against Ford's 4.562 m, so the ends' misses sit inside that
disagreement (the drawing may be traced from a photo). Waiting on the owner:
which to trust for the ends and the nose. Tool: scratch `flat.py` (to
move into `tools/voxel/` if he wants it kept).

**Lens bow (the owner's ask, Dec 19):** `camfit.py` now measures radial
distortion from straight lines (d7ba214, with `distort.py`). The Fox's
photos: the side's long painted line (1,380 px across) bows 0.6 px, k1
-0.003; the front 3/4's two painted lines give k1 +0.02 (slight pincushion,
not barrel). Fitted through those lenses the picked points move under 1 px
and the front 3/4's wheel checks stay 9-33 px off, the plate 26 px. The rear
and rear 3/4 are long lenses with no long straight line to measure. So the
lens isn't why things read off: the side's bumper and roof readings stand
(the bumpers were already reshaped to them; the roof's ~2-4 cm over Ford's
figure stays a flag), and the 3/4s' misses are their cameras (no sure
points high on the car) or the shape (the nose).

**Round 3 (the owner's answers, Dec 19):** (1) the nose pulled back to the
drawing's slope: the lamp face's foot at m 4.36, its top at 4.30 (it stood
at 4.46); the flat check now within 1.5 cm on the lamp band, and the side
photo's lamp corner lines up; the bumper keeps Ford's length, so a ~10 cm
ledge of bumper stands ahead of the lamps, as on the real GT. (2) Ford's
4.562 m kept over the drawing. (3) The rear side window: the side photo
has no lens bow (k1 -0.003) and puts the frame's rear corner at m 0.866,
h 0.89 (glass 0.93): the model's (~0.865) matches it, so the photo wins and
the window stays. The hatch glass: the side photo's hatch line, back-
projected, sits within ~2-3 cm of the model's (2 cm higher near the roof,
1-3 cm lower further down), not 5 cm low: unchanged (the drawing alone
disagrees). **946,734 cubes (+9% on the AE86), 25,494 triangles (-19%).**

**Round 4 (the owner's sheet notes, Dec 19):** (1) Hatch: the glass and its
black border now reach to ~8.5 cm inside the body's edge (the rear photo's
sail panels are ~8-9 cm); the white staircase that stays is the body-colour
sail beside the glass stepping in layer by layer as the cabin narrows: a
cube-size limit, options put to the owner. (2) Bumpers: straight across the
middle, the corners rounding back ~9 cm by d 0.75 (was a 30 cm bow from
end to end, which striped the faces); their top and bottom roll under (four
thin bands stepping in 1.2-4 cm). The side photo's outline puts the near
corners further in (front ~3.5 cm, rear ~6 cm past it now); how much
depends on the side camera's distance, which was assumed (fov 12, no camera
data): a photo from above would settle the bow. (3) The Fox's body line:
the sides stand nearly upright to a crease at 0.86 m (side photo: the line
runs from the tail lamps' top to the front fender, back-projected at
0.858-0.862 along the car), then turn in to the belt. The dark diagonal band
on the doors is the near mirror's shadow from the viewer's sun (gone with
the mirrors removed): the viewers make one mesh per colour, so switching off
just that shadow is a viewer change for every car: asked. (4) Nose: the
lamps now fill from the bumper's seam to the hood's edge (0.607-0.78, the
front photo shows no strip under them). **954,560 cubes (+10% on the AE86),
27,274 triangles (-13%).**

**Mirror shadows (the owner, Dec 19): off in every viewer** (e7d5239): the
mirrors' cubes are meshed apart with castShadow and receiveShadow both off
(with VSM shadows three.js draws every receiver into the shadow map, so
castShadow alone left the band).

**Round 5, the curve pass (the owner: "boxy, curvature over the whole car,
windows above all"; a panel-by-panel list from the review session, Dec 19),
each item checked against the photos first:**
- Plan (a straight-overhead photo of a late Fox, a notchback, sent by the
  owner; scratch only, deleted after this pass; read on its clean sunlit
  side about the car's centre line; length/width ~2.63 vs Ford's 2.60): the
  section now moves in by the plan (SIDE_PLAN) instead of being cut by it,
  so the body line keeps its shape. Arches widest (the lips land on Ford's
  1,755; round 4's rear lips were 1.82 m, 6 cm over), doors 1.70, the
  front fenders narrowing to 0.82 ahead of the arch, the rear quarters
  stepping in behind the rear arch to ~1.57 m at the tail lamps (the drone
  and the long-lens rear photo agree). Bumpers: the rear corner rounds over
  ~20 cm to the narrower tail, the front bows ~2 cm by d 0.55 with its
  corners wrapping ~13 cm. Within ~3 cm of the overhead photo from the
  front corner to behind the rear arch; open: the last ~25 cm of the tail
  (the photo reads up to 15 cm a side narrower, the rear photo shows the
  bumper near full width there; kept) and the nose tip (perspective).
- Roof: crowns ~4 cm with rounded edges (SIDE's top), which also arches the
  windshield's and hatch's tops.
- Glass corners: side glass rounded ~6 cm (the side photo shows tight
  corners, not the 10-15 cm the list said); windshield and hatch ~8 cm
  along the glass (an opening of each glass's outline seen from above, the
  cut corners turned to black frame); the windshield's foot bows ~4 cm
  forward at the middle, the cowl and the hood's back edge with it.
- Sides: they tuck under a little more and in just below the body line; a
  3-5 cm bulge (the list) drew stepped contour lines all over the doors and
  the side photo shows them nearly upright, so it was taken back out.
- Hood: a one-cube raised centre from behind the cowl to where the nose
  turns down (narrowing 0.60 to 0.44 m).
- Wing: its ends now sweep down into the body (a fillet from d 0.50 to
  0.68), not posts.
- Not changed, with reasons: the nose's lean (the list said 40-45 degrees;
  the side photo and the '89 drawing both give ~25 from upright, fitted in
  round 3), the centre panel between the lamps (the front drawing has it
  ~0.67 m wide, ours 0.60), the hatch's sail staircase (cube size).
**946,998 cubes (+9% on the AE86), 33,670 triangles (+7%).**


### Camaro Z28 coupe, 1998-2002 (`camaro`, solid roof) - rough phase-1 pass (Dec 19), waiting on the owner's look; the Monte waits for it
The owner's go (Dec 19, relayed): straight on from the Fox's curve pass to
the Camaro with the Fox's lessons, a rough phase-1 pass, push the sheet,
then stop for his look before the Monte. Spec `tools/voxel/cars/camaro.py`;
art `docs/art/voxel-camaro/` (spin page, packed model, .vox closed and
lamps-on, `camaro_sheet.png`). Wheel face `five` in `tools/voxel/rims.js`
(af4a433). Not in the game.

| # | Check | Camaro (rough pass) |
|---|---|---|
| 1 | dimensions, sources | 4,915 x 1,882 x 1,300 mm, wb 2,568 (Wikipedia's fourth-generation Camaro infobox, the coupe's height); track 1,542 / 1,542 (auto-data.net, 1998 Z28 coupe; it gives 1,303 tall); P235/55R16 on 16 x 8 (cars.com, 1998 Z28 coupe), r 0.332 |
| 2 | references (scratch only) | a straight side photo of a white '98-02 coupe (aftermarket wheels; Commons, CC BY-SA); front and rear 3/4 photos of black '02 Z28s (T-tops, aftermarket wheels and exhaust); a 2002 four-view drawing (getoutlines, an SS, 500 px: widths and lamp layout only) |
| 3 | photo overlays | side: camera fitted on the hubs, arch tops, roof and rocker (a phone's main lens, ~53 degrees, fits within ~3 px); the maker's length lands on the photo's nose and tail, the wheels, arches, rocker, roof and fuel door within a few cm. The front, rear and 3/4 overlays are open: no straight front or rear photo yet |
| 4 | holes, voxcheck | clean: 0 open to the outside or the sky, the cabin sealed (702,788 cells); 264 floor-end cubes seen only in the wheel openings |
| 5 | front and rear alone | teardrop headlamps, amber turn lamps wrapping round, a wide slatted low intake, round fog lamps; tail lamps red outboard, reversing over amber inboard; spoiler with the third brake lamp under its middle; blank rear plate in the bumper; no front plate, no badges |
| 6 | parts and mounts | the nine + `spoiler`; mounts: spoiler, roof_scoop, hood_scoop, tips (a placeholder pair), mirror_l/r, plate_r, hitch, wheelie_bar, chute |
| 7 | day and night | night lights the headlamps (`lamps_on`, 434 cubes) |
| 8 | cubes, triangles | **1,054,278 cubes (+22% on the AE86: flag; the car is 17% longer and 9% wider), 30,774 triangles (-2%)** |
| 9 | spin page | loads, no errors, day and night |

**Open, flagged to the owner (rough pass):**
- No straight front or rear photo: Wikimedia answered every request after
  the first two with "too many requests" (HTTP 429), the blocked sites stay
  blocked. The front and rear are shaped from the small drawing and the 3/4
  photos; their overlays wait on better photos (his stop rule).
- The stock exhaust's outlets: not seen (both photos' cars have
  aftermarket exhaust; the forums that would say are blocked). Left out;
  the `tips` mount is a placeholder.
- The stock 16 in wheel's exact design: drawn as a plain five-spoke
  (`five`), to be checked.
- The fog lamps: on the black Z28 photo; whether every '98 Z28 had them
  is not yet checked.
- The third brake lamp under the spoiler's middle: from a forum post, not
  a photo yet.
- Cubes +22% on the AE86 (over the ~20% flag line): it's the bigger car.
- The ends were stretched to the maker's length (the side photo's
  close camera shortens the round nose and tail ~30 cm); the fitted
  camera's overlay agrees.
- Shapes still rough: the sides' curvature, the hood (a plain hood for
  now), the rear bumper's corners, the hatch glass's width.

### Monte Carlo SS, 1983-88 (`monte`) - rough phase-1 pass (Dec 19), waiting on the owner's look
Started on the owner's go (Dec 19, relayed: "Can you have it start on the
monte?"), with the Fox and Camaro lessons.
- **Maker figures (SS):** 5,141 x 1,824 x 1,394 mm, wheelbase 2,743, track
  1,486 / 1,468 (ultimatespecs, the 1985 SS pages); ConceptCarz's 1987 page:
  108 in wheelbase, 71.8 in wide, 54.4 in tall, the SS 202.4 in long.
  P215/65R15 on 15 x 7 (as in `data.js`).
- **References:** three photos of a silver 1986 SS the owner sent (straight
  side, front 3/4, rear 3/4), scratch only, never in Git; kept until the
  models are done (his rule).
- **Shape:** the profile from the side photo (hubs found, 370 px/m; the photo
  reads 4.93 m long, so the overhangs are stretched x1.0985 to the maker's
  length; heights scaled to Chevrolet's 1,394 mm, the photo reads ~1.44 m:
  flag). Section and plan estimated from the 3/4s (no top or front drawing:
  flag). Sloped nose with the black grille and four lamps, parking lamps in
  the bumper, black front spoiler, formal roof with the flat rear glass,
  decklid spoiler lip (part `spoiler`), tail lamps with the inboard lens, a
  blank plate, side markers, the body crease, dual chrome tips (their side
  offset and height estimated from the rear 3/4: flag). No badges, no stripes.
- **Wheels:** the SS's 15 in five-slot alloy, a new `slots5` face in
  `rims.js` (0478f4e).
- **Side overlay:** the camera fitted at a fixed 1.2 m eye height, rms 2.1
  px (10 deg) / 3.6 (25 deg): length, wheels, doors, glass and deck land; the
  roof sits ~3% low by keeping Chevrolet's height.
- **Numbers:** 1,109,381 cubes (+28% on the AE86: flagged, a 5.1 m car; the
  trunk is hollowed with the cabin, it was +50%), 83,310 wheel cubes, 22,918
  triangles. voxcheck clean (nothing open to the sky; 706 cubes seen only in
  the wheel openings). Spin page tested day and night, no errors.
- **Art:** `docs/art/voxel-monte/` (spin page, packed model, .vox closed and
  lamps on, `monte_sheet.png`).
- **Open flags:** the photos are an '86, not an '87 (tail lamp details to
  check); no straight front or rear photo; no top view; the height 3% under
  the photo; the tailpipe placement; cubes +28%.

