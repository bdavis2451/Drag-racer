# Voxel car build skill

How to build a car as a voxel model so it matches the AE86. **Read this first
in any voxel-car session.** Owner's request, Dec 18; written from the AE86
work (Dec 14-15, rounds 1-13). Building cars is not started: each batch needs
Brandon's go.

**Brandon's answers (Dec 18), these win over anything below:**
- **66 cubes per metre only.** No 22 copy for now; if the phone ever
  struggles, we make 22s then.
- **Stock bodies only,** with their mount points and the swappable-parts
  framework. No body kits, wings or other aftermarket parts until after the
  phase 3 polish.
- **Bolt-ons are per car** (each car gets its own, not one shared set), and
  they come much later.
- **Very recognizable:** the real body shape, headlights, taillights and
  grille as true as possible. **Remove every badge and logo.** Keep the real
  car names for now; made-up names come once the cars are done.
- **Finishing is by script** (~99%); Brandon may touch a car up by hand.
- **Retest the cube limit as we go,** e.g. when a bigger car with more cubes
  comes in.
- **Commits go straight to the tester branch,** each one revertable on its
  own (one car a commit; see section 10).
- The 3D drag strip is decided and follows the roadmap (not this file's work).
- **The current 45 cars only.** The 30-car list in `docs/features/new-cars.md`
  (Nov 30) isn't final: Brandon is reworking the car list.
- **The next cube-limit phone test uses different car models,** not copies
  of one car.

## 1. Read first (in this order)
1. `CLAUDE.md` and `docs/NOTES.md` (house rules, where we are).
2. This file.
3. `tools/voxel/README.md` (every script, how to run it).
4. `docs/features/car-art-plan.md`, from "The AE86 test" to "Open questions":
   what each round fixed and why. Skim; don't re-read it every step.
5. `docs/features/voxel-playtest.md` (how the game loads car models).
Don't read the rest of car-art-plan (the Tripo/Blender options): parked.

## 2. The tools (built for the AE86, in `tools/voxel/`)
Run in an empty scratch folder; the scripts read and write the current folder.

| Step | Command | What it does |
|---|---|---|
| 1 | `node sheet2png.js <repo>/www/js/sheet_<car>.js <name> <name>_sheet.json` | decodes the game's sprite |
| 2 | `python3 side.py 66` | samples the sprite onto the side grid (outline, windows, wheels), squashed to the real roof height |
| 3 | `python3 build_m.py 66` | builds the car from rules in metres: JSON for the viewer, `.vox` (each part a named object), lights-up version |
| 4 | `python3 voxcheck.py 66` | reads the `.vox` back, checks every cube |
| 5 | copy `mesher.js`, `view.html`, `www/lib/three.min.js` beside them; `python3 -m http.server 8271`; `MODEL=<car>_m66.json node shoot.js <outdir> [view[:paint][:flags]]` | pictures (flags: `night`, `parts`, `cube`) |
| 6 | `python3 camfit.py fit.json` | solves a photo's camera from known points (plate corners, lamp corners, a wheel centre) so a render can be laid over the photo |
| 7 | `python3 pack.py <car>_m66.json <out>.json [--plain]` | packs for the spin page, or (`--plain`) for the game's `www/models/` |

**AE86-only today:** `side.py` (its sprite, 4.205 m, 1.335 m) and `build_m.py`'s
constants: `WHEELS_M`, `TRACK`, `PROF` (plan view), `BODY_SECTION` and
`TUMBLE` (cross-section), `HOOD_HW`, `WS`, `HATCH`, the bands, lamp rules,
`part_of()` cuts, `MOUNTS`. **First job of the first batch:** move the car's
numbers into a per-car spec (e.g. `tools/voxel/cars/ae86.py`), keep
`build_m.py` generic, and prove the AE86 rebuilds **cube for cube** (compare
the JSON) before any new car. Ask Brandon before that refactor.

## 3. Scale and cube density
- **66 cubes per metre only**, the AE86's (Brandon: "I like the 66, looks so
  much better"). Don't build a 22 copy for new cars (Brandon, Dec 18); the
  game's far-car switch (`voxcar.js FAR_M`) keeps the AE86's 22 for now.
- **Real size from the maker's figures** (length, width, height, wheelbase,
  front/rear track, tyre size): Wikipedia's spec box, brochures. Note the
  sources in the car's spec.
- **Check the sprite against the real height.** The AE86 sprite was ~10% too
  tall; `side.py` squashes above the axles to the real roof.
- AE86 at 66 for scale: ~849,000 cubes, ~31,400 triangles, 12 s to build.

## 4. Cube / triangle limit per car
**PER-CAR LIMIT: ________ (BLANK: set by the next phone test; don't guess).**
Known so far: Brandon's Android phone (a Motorola Edge 5G UW (2021)), 12 AE86s at 66 in
a race, 60 fps (~375,000 triangles a frame). The limit is set by the next
phone test, **with different car models, not copies of one car**. Until the Android number exists, report each car's cubes
and triangles next to the AE86's and flag any car more than ~20% over it.
**Retest as we go:** a bigger car with more cubes (a Bel Air, a pickup) gets a
phone test in a full race before the batch moves on.

## 5. Parts and mount points (same as the AE86; stock parts only)
- Every cube is filed under a part, cut along the real car's seams:
  `body, bumper_f, bumper_r, skirts, hood, lights_f, lights_r, mirrors, tips`.
  The stock car is "kit 0" (as in NFSU2). Same ids on every car.
- **Mount points** (`MOUNTS`, metres from the rear, across with left +, up;
  the way it faces; the part it's fixed to): `wing` (trailing edge of the
  roof/boot/hatch), `roof_scoop`, `hood_scoop` (on the hood part), `tips`
  (on the rear bumper), `mirror_l`, `mirror_r`, `plate_r`, `tow` (wheelie
  bar, chute). Put each where the real part would bolt on. **Make no
  bolt-ons now:** each car will get its own later (Brandon: per car, not a
  shared set, after the phase 3 polish).
- Check in the viewer: `window.showParts(true)` / shot flag `parts`.

## 6. Reference photos
- **Right car:** the exact year, generation and trim the game's car is
  (the AE86 is the pop-up Trueno: Levin photos gave the wrong nose). Read the
  car's entry in `www/js/data.js` and `www/js/cars.js` first; its sprite
  is `www/js/sheet_<car>.js` (45 of them).
- **Views needed:** side, front, rear, three-quarter front and rear; top
  and front-view drawings (brochure 3-views) for the cross-section.
- **Stock only:** factory body, wheels, lamps, no spoiler (the AE86's first
  spoiler came from a replica photo and was wrong).
- **Recognizable, but no badges:** body shape, headlights, taillights and
  grille as true as the cubes allow; every badge, logo and script left out
  (a plain grille, a blank plate).
- **Sources we may use:** Wikimedia Commons, Wikipedia, maker brochures and
  press photos. Listing sites: Bring a Trailer forbids tools; Cars & Bids and
  Goo-net block scripts: don't work around them. **When a site blocks tools,
  Brandon sends screenshots,** as long as the photos can legally be used as
  reference.
- **Reference photos are for building only;** they never go into the game
  (nothing from them in `www/`; photo overlays are for review only).
- **Unsure what's right? Search again.** **Still missing? Flag it to
  Brandon. Never guess** a shape, a lamp or a trim detail.
- Note each photo's link and what it showed in the car's spec.

## 7. Lessons from the AE86 (do these up front)
1. Cross-section from a front-view drawing (`BODY_SECTION`, `TUMBLE`): the
   body's widest line and the cabin leaning in. Flat sides looked wrong.
2. Glass stays upright in steps; no rolled roof edges (they made stripes).
3. Hollow cabin: a skin **two cubes thick from every open face**; check no
   inside cube is open to the sky (the AE86's "rough pillars" were holes).
4. Hood shut lines straight from the top view, the same on every layer.
5. Arch lips stand out ~3 cm at 66.
6. Lamps, bands, grille, plate from photos with `camfit.py`; heights fitted
   with the plate (it's a known size).
7. Match the photos before polishing anything (round 9 was worse because
   it was polish without a photo match).

## 8. "Done" checklist (aim: 2-3 review rounds a car)
- [ ] Real dimensions in the spec, with sources; sprite height checked.
- [ ] References: side, front, rear, both 3/4s, a top/front drawing; right
      year and trim; stock; links noted. Gaps flagged to Brandon.
- [ ] Rendered from `camfit` cameras on at least two photos and laid over
      them; differences under ~10 px or explained.
- [ ] No holes (cabin skin check), `voxcheck.py` clean at 66.
- [ ] Recognizable from the front and rear alone (lamps, grille); no badge
      or logo anywhere.
- [ ] Parts and mounts filed (`parts` shot looks right); bolt-on points
      where the real part would go.
- [ ] Lights: day and night shots; pop-ups or special lamps both states.
- [ ] Cubes and triangles reported against the AE86 (and the limit, once set).
- [ ] Spin page updated; nothing in the game yet. Done by script (Brandon
      may touch it up by hand after).

## 9. What to show Brandon, and when
- **Once per car, after the checklist passes:** the spin page (66),
  a sheet with side, front, rear, 3/4 views, day and night, and the photo
  overlays. One short message: what was matched, what's uncertain, cubes
  and triangles.
- **Ask before:** a reference gap (never guess), anything beyond the plan,
  putting cars into the game (the game shows the AE86 for every car today;
  a car-by-car model list is its own plan).
- Don't send work-in-progress shots unless asked.

## 10. One fresh session per batch
- Start each batch in a **new session** (a long one re-reads its whole
  context every step: the AE86 took ~117,000 tokens written and ~19.6
  million re-read). Read section 1, nothing else up front.
- A batch: 3-5 similar cars (all hatchbacks, all muscle cars...); odd shapes
  (Beetle, 911, Bel Air, Willys, dragster, Pro Mod, pickups, open cars)
  get their own batch.
- Commit early, straight to the tester branch, **one car a commit** (its
  spec, art in `docs/art/voxel-<car>/`, its model) so any one can be reverted
  on its own; a tool change gets its own commit. Update `docs/NOTES.md` and
  this file's lessons at the end of each car.
