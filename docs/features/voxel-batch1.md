# Voxel cars, batch 1: the Fox Mustang, the '98 Camaro, the Monte Carlo SS

**Status (Dec 19):** Brandon's go (Dec 18, 10:04 PM ET): work straight
through. Order: the skill file (done, f87b5f2), the per-car spec refactor
(done, 68caf36), the AE86 rebuilt and checked (done, below), then the three
cars, each shown to Brandon after its checklist. Nothing goes into the game
until he OKs each car. Rules: `docs/voxel-car-build-skill.md`.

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

## Blocked links (flag to Brandon)
carsized.com, streetsideclassics.com and vehiclesizes.com answer this
session's tools with a bot check / 403 (Dec 19, both plain curl and the
web-fetch tool); so do lmr.com (captcha) and cjponyparts.com (403). Not
worked around; the other links are used instead. Brandon sent three photos
of a silver '86 Monte Carlo SS for reference (scratch only, never in the
repo).

## Cars

### Fox Mustang GT hatch, 1987-93 (`fox`, `fox23` shares it) - built and shown; not OK'd: the overlays need trusted photos (Brandon, Dec 19). The Camaro is on hold
Spec `tools/voxel/cars/fox.py`; art `docs/art/voxel-fox/` (spin page,
packed model, .vox closed and lamps-on, the sheet). Not in the game.

| # | Check | Fox |
|---|---|---|
| 1 | dimensions, sources, sprite height | 4,562 x 1,755 x 1,323 mm, wb 2,553, track 1,438 / 1,448 (Wikipedia's third-generation Mustang infobox; ConceptCarz's 1987 hatchback table). 225/60R15 (r 0.326). The game's sprite ~3% tall (not used) |
| 2 | references | a 1993 Cobra four-view drawing (outline only, scaled to Ford's length and height), an '88 GT side drawing, an '89 LX three-view; photos of 1988-93 GTs: front 3/4 both sides, rear 3/4 both sides, close-ups of nose and tail. All three drawings put the wheels ~3% too far apart: the wheels sit at Ford's wheelbase |
| 3 | photo overlays | the blue '90 GT front 3/4 (Commons): roof, glass, hood, nose and front arch within ~5-10 px after the arches were tightened (0.41 -> 0.39 m); the rear wheel and bumper land ~15 px rearward together (the fit's perspective, wheels at Ford's figures). The black '93 GT rear 3/4: tail lamps, plate, bumper ends within ~5-10 px; the wheels ~20 px (fit). The silver '92 GT rear right (cropped 2.16:1): **not trusted** (Brandon, Dec 19: off by more than a few px; my first report said a few px, wrongly). Refit with full rotation and the crop: no camera fits it. Fitted to sure points only (the plate, both near wheel hubs and tyre contacts) the wheels land within ~11-13 px but the rear end comes out small and the roof low; fitted to points along the body the rear lines up and the wheels miss by 40-50 px. Two fair fits, opposite verdicts: the photo (perhaps edited) can't separate camera from shape. **Check 3 is open for the Fox** until straight-on, uncropped photos settle it |
| 4 | holes, voxcheck | clean: 0 open to the outside or the sky, the cabin's air sealed (630,096 cells); 248 floor-end cubes seen only in the wheel openings |
| 5 | front and rear alone | aero lamps with amber corners, fogs, slatted intake (no front plate: Brandon's rule, Dec 19); louvred tail lamps with inboard reversing lenses, the wing. No badges, plates blank |
| 6 | parts and mounts | the nine + `spoiler` (the factory wing, its own part); mounts: spoiler, roof_scoop, hood_scoop, tips (pair, turn-down), mirror_l/r, plate_r, hitch, wheelie_bar, chute |
| 7 | day and night | night lights the headlamps' lenses (`lamps_on`, 476 cubes) |
| 8 | cubes, triangles | **1,107,432 cubes (+28% on the AE86: flagged, report only; a bigger car), 22,474 triangles (-28%)** |
| 9 | spin page | loads, no errors, day and night |
| 10 | race size | reads: the louvred tails, the lamp row, fogs and plate |
| 11 | signature details | louvred tail lamps, the aero nose with fog lamps, the hatch wing |
| 12 | fits the set | same palette and finish as the AE86 |
| 13 | to scale | the line-up: longer and a touch lower than the AE86, as the real cars |

Decisions and gaps (flagged to Brandon): the GT's factory wing is a new
stock part `spoiler` (a question: keep it its own part?); no front plate
(Brandon's rule, Dec 19: none on any car; it was built on the driver's side from
photos, he says the real GT's is centred); the rear plate centred; the
fuel door on the right rear quarter (photos); no rear side marker seen in
photos; the turn-down tailpipes hidden under the bumper, as stock; the
two-tone lower paint some GTs wore is a paint scheme, not built in.
Wheels: the 15 in turbines of 1987-90 (the '91-93 GT's 16 in five-spokes
would be a later visual mod).
