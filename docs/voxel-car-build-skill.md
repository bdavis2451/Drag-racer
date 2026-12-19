# Voxel car build skill

**Privacy:** no personal info in the repo or in commit messages, and "the
owner" only (`docs/PRIVACY.md`, with the check to run before each commit).

How to build a car as a voxel model so it matches the AE86. **Read this first
in any voxel-car session.** Owner's request, Dec 18; written from the AE86
work (Dec 14-15, rounds 1-13). Building cars is not started: each batch needs
the owner's go.

**The owner's answers (Dec 18), these win over anything below:**
- **Batch 1 handoff (Dec 18):** build batches are **3 cars**
  (batch 1: the Fox Mustang, the '98 Camaro, the Monte Carlo SS); the
  per-car spec refactor is approved (section 2); the rules added below
  (side shape from drawings and photos, US car first, links only, the
  rear mounts, checklist items 10-14).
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
- **Finishing is by script** (~99%); the owner may touch a car up by hand.
- **Retest the cube limit as we go,** e.g. when a bigger car with more cubes
  comes in.
- **Commits go straight to the tester branch,** each one revertable on its
  own (one car a commit; see section 10).
- The 3D drag strip is decided and follows the roadmap (not this file's work).
- **The current 45 cars only.** The 30-car list in `docs/features/new-cars.md`
  (Nov 30) isn't final: the owner is reworking the car list.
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
| 6b | `python3 distort.py render.png out.png k1 k2` | bends the render by the photo's lens bow (camfit's `k`, from `"lines"`) before the overlay |
| 7 | `python3 pack.py <car>_m66.json <out>.json [--plain]` | packs for the spin page, or (`--plain`) for the game's `www/models/` |

**AE86-only today:** `side.py` (its sprite, 4.205 m, 1.335 m) and `build_m.py`'s
constants: `WHEELS_M`, `TRACK`, `PROF` (plan view), `BODY_SECTION` and
`TUMBLE` (cross-section), `HOOD_HW`, `WS`, `HATCH`, the bands, lamp rules,
`part_of()` cuts, `MOUNTS`. **First job of the first batch (approved,
Dec 18):** move the car's numbers into a per-car spec
(`tools/voxel/cars/ae86.py`), keep one shared builder, and prove the AE86
rebuilds **cube for cube** (compare the JSON) before any new car.

**Side shape for new cars:** from blueprints (side, top, front, rear
drawings) and photos, scaled to the maker's figures, **not from the game's
2D sprite** (sprites are unreliable: the AE86's was ~10% too tall). Only
the AE86 keeps its sprite-sampled side (`side.py`), so its copy stays the
same cube for cube. Still check the sprite's height against the real car
(checklist 1) and note it.

## 3. Scale and cube density
- **66 cubes per metre only**, the AE86's (the owner: "I like the 66, looks so
  much better"). Don't build a 22 copy for new cars (the owner, Dec 18); the
  game's far-car switch (`voxcar.js FAR_M`) keeps the AE86's 22 for now.
- **Real size from the maker's figures** (length, width, height, wheelbase,
  front/rear track, tyre size): Wikipedia's spec box, brochures. Note the
  sources in the car's spec.
- **Check the sprite against the real height.** The AE86 sprite was ~10% too
  tall; `side.py` squashes above the axles to the real roof.
- AE86 at 66 for scale: ~849,000 cubes, ~31,400 triangles, 12 s to build.

## 4. Cube / triangle limit per car
**PER-CAR LIMIT: ________ (BLANK: set by the next phone test; don't guess).**
Known so far: the owner's Android test phone (2021 mid-range), 12 AE86s at 66 in
a race, 60 fps (~375,000 triangles a frame). The limit is set by the next
phone test, **with different car models, not copies of one car**. Until the Android number exists, report each car's cubes
and triangles next to the AE86's and flag any car more than ~20% over it.
**Retest as we go:** a bigger car with more cubes (a Bel Air, a pickup) gets a
phone test in a full race before the batch moves on.

## 5. Parts and mount points (same as the AE86; stock parts only)
- **No front licence plates on any car (the owner, Dec 19).** Keep the
  blank rear plate and the `plate_r` mount as they are.
- Every cube is filed under a part, cut along the real car's seams:
  `body, bumper_f, bumper_r, skirts, hood, lights_f, lights_r, mirrors, tips`.
  The stock car is "kit 0" (as in NFSU2). Same ids on every car.
- **Mount points** (`MOUNTS`, metres from the rear, across with left +, up;
  the way it faces; the part it's fixed to), the same names on every car:
  `roof_scoop`, `hood_scoop` (on the hood part), `tips` (on the rear
  bumper), `mirror_l`, `mirror_r`, `plate_r`, and **four separate rear
  mounts** (the owner, Dec 18): `spoiler` (one name for wing and spoiler: the
  trailing edge of the boot, hatch or roof), `hitch` (the tow hitch: the
  game's hitch part shows here, low behind the rear bumper), `wheelie_bar`
  (low, on the frame under the rear) and `chute` (higher, on the rear above
  the bumper). Put each where the real part would bolt on. **Make no
  bolt-ons now:** each car will get its own later (the owner: per car, not a
  shared set, after the phase 3 polish).
- Check in the viewer: `window.showParts(true)` / shot flag `parts`.

## 6. Reference photos
- **Links only (the owner, Dec 18):** nothing reference-related goes on
  GitHub: no photos, no photo or drawing links in a car's spec, no photo
  overlays in `docs/art/`. The spec keeps the maker's figures with their
  sources (spec tables, not pictures) and says in words what each view
  showed. Photo links go in the message to the owner, never the repo.
- **One exception, the scratch folder:** a reference photo or drawing may
  be downloaded to the session's scratch folder only for the `camfit.py`
  overlay check (fitting the camera and laying the render over it). Never
  commit, upload or share it; the overlays are shown to the owner, never
  committed. **Keep the photos in scratch until the models are done (the
  owner, Dec 19):** they serve later rounds and checks; delete them only
  when the batch's cars are finished (a new container loses them anyway).
- **Stripes are expected (the owner, Dec 19):** cubes show vertical
  stripes, likely many. Don't fight striping for its own sake; fix a
  stripe only where it comes from a wrong shape.
- **US car first:** build the US-market car (bumpers, lamps, markers,
  mirrors as sold in the US). Other markets' versions are later visual mods.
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
  press photos. Tool-friendly: getoutlines, carsized,
  streetsideclassics, vehiclesizes. Listing sites: Bring a Trailer forbids
  tools; Cars & Bids and Goo-net block scripts: **never work around a
  site:** use other links and flag the blocked one to the owner.
- **Reference photos are for building only;** they never go into the game
  (nothing from them in `www/`; photo overlays are for review only).
- **Unsure what's right? Search again.** **Still missing? Flag it to
  the owner. Never guess** a shape, a lamp or a trim detail.
- Note in the car's spec, in words, what each view showed (no links);
  the links go in the message to the owner.

### Photo quality, stop rules and the overlay method (the owner, Dec 19; follow these)
- **Good photos:** straight-on side, front and rear, shot from a distance
  with the car filling the frame; uncropped and unedited (not
  straightened), camera data intact where possible; a normal lens; the
  right year and trim, stock, on flat ground. 3/4s come on top of these,
  not instead.
- **Bad photos:** cropped (above all off-centre or odd frames), long-lens or
  zoomed, straightened or edited, angled views only, the wrong year or trim,
  or modified.
- **Stop rules:**
  - No straight-on side, front or rear photo (or a clean drawing of that
    view)? Stop before building and ask the owner for photos.
  - A cropped, edited or long-lens photo can't pass the overlay check:
    report it unusable.
  - Two fair fits disagree? Stop, report the check open, ask for better
    photos.
  - Never report a match from numbers alone: show the overlay every time.
- **Overlay fixes, in order:**
  1. Flat side check first: the model's side over the car's side drawing,
     scaled to the maker's wheelbase, no camera. A miss there means the
     model is wrong.
  2. Set the lens from the photo's camera data (e.g. Commons file info)
     instead of solving for it; the lens centre in the middle of an
     uncropped frame.
  3. Fit only good photos (the list above).
  4. Fit 2-3 photos with one model: the same miss in the same spot means
     the shape is wrong; misses that move mean the camera is wrong.
  5. Sure points: all four tyres on one flat ground, hub points at the
     wheel's face (not the tyre's middle); draw the misses as arrows on
     every overlay.
  6. Lens bow (the owner, Dec 19): `camfit.py` treats a lens as perfect
     unless told otherwise. Phone and wide lenses bow straight lines
     (barrel), worst near the frame's edges, so the bumpers can read off
     while the wheels near the middle fit. Give `"lines"` (points along a
     painted line, a kerb, a building's edge, the rocker) and it measures
     k1 (and k2), fits through it, and `distort.py` bends the render the
     same way. Check the lines come out straight, and report whether the
     misses stay once the bow is fitted: if they stay, it's the camera or
     the model, not the lens. (The Fox's photos: side k1 -0.003, front 3/4
     +0.02; under 1 px at the bumpers, so their misses weren't the lens.)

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
8. Use the right variant's photos (the Levin's nose isn't the Trueno's).

**From the Fox (Dec 19):**
9. Off-centre details: check them in 3/4 photos from **both** sides.
   Perspective squeezes the far side, so a centred plate looks offset (the
   Fox's rear plate is centred, the fuel door on the right).
10. Set `HOLLOW_X = True` on new cars: an arch lip's flare is one slice
   thick, and without it the hollowing cut through the wall beside it.
   voxcheck finds it (the cabin's air stops being sealed).
11. Faces stepping sideways inside a lamp take the lamp's colour too, or
   paint specks show in the lens (`side_col` passes them to `front_col`).
12. Match each photo's own camera (the owner, Dec 19): `camfit.py` with
   `"shift": true` tries a range of lenses, roll, and a lens centre off the
   picture's centre (a crop); `shoot.js` renders the same window (`shift`,
   `roll` in the view). Fit to **sure points only** (wheel hubs, where the
   tyres meet the ground, the plate) and list the rest as `check` points:
   where the wheels and lamps land is the test. If two fair fits of one
   photo disagree, the photo can't decide: get straight-on, uncropped photos
   (side, front, rear) and report it as open, never as a match. Trace the
   model's edge on the photo; don't call a fit good from numbers alone.
13. **A straight side photo is the strongest reference** (Fox round 2): fit
   it on both hubs, both tyre contacts and the bumpers' midpoint, and the
   features on the near side read true in metres whatever the camera's
   height. Shape the car's ends, lamp rows, glass line and mirrors from it.
14. A 3/4 photo whose sure points all sit low (plate, hubs, tyres) can't
   pin the camera's height: the upper body comes out tens of px off with
   a perfect wheel fit. Use 3/4s for what the side can't show (the fuel
   door's side, the lamp wrap), and show them as rough, never pass/fail.
15. Don't take a drawing of another variant's ends (the Fox's four-view was
   a Cobra): the middle can come from it, the bumpers and lamps from photos
   of the right trim.
16. Check the maker's height against the photos and flag a gap (the Fox's
   photos read 2-4 cm above Ford's 1,323 mm; Ford's figure kept).
17. Mirrors cast no shadow in the viewers (the owner, Dec 19: the near
   mirror's shadow read as a dark band across the doors). Before blaming
   a part for a mark, test it in the viewer (hide the part, switch the
   sun's shadows off); see `tools/voxel/README.md` for how it's done.
18. A close camera shortens round ends (the Camaro, Dec 19): a phone a few
   metres off sees the nose and tail's outline well inboard of the side, so
   a side photo read flat came out ~30 cm short of the maker's length. Keep
   the maker's length, stretch the overhangs, then check with a fitted camera
   (the phone's main lens, ~53 degrees for a 4:3 picture): the ends landed.
   Points all in the side's plane don't pin the lens: every lens from 5 to 53
   degrees fitted within ~3 px, so take the lens from the camera, not the fit.

## 8. "Done" checklist (aim: 2-3 review rounds a car)
- [ ] 1. Real dimensions in the spec, with sources; sprite height checked.
- [ ] 2. References: side, front, rear, both 3/4s, a top/front drawing; right
      year and trim; stock; links in the message to the owner. Gaps flagged to the owner.
- [ ] 3. Rendered from `camfit` cameras on at least two photos and laid over
      them; differences under ~10 px or explained.
- [ ] 4. No holes (cabin skin check), `voxcheck.py` clean at 66.
- [ ] 5. Recognizable from the front and rear alone (lamps, grille); no badge
      or logo anywhere.
- [ ] 6. Parts and mounts filed (`parts` shot looks right); bolt-on points
      where the real part would go.
- [ ] 7. Lights: day and night shots; pop-ups or special lamps both states.
- [ ] 8. Cubes and triangles reported against the AE86 (and the limit, once set).
- [ ] 9. Spin page updated; nothing in the game yet. Done by script (the owner
      may touch it up by hand after).
- [ ] 10. Recognizable at race size (a render at the size a rival car is
      on a phone's screen in a race).
- [ ] 11. Its 2-3 signature details read (named in the spec).
- [ ] 12. Fits the set: colours and detail level like the other cars.
- [ ] 13. True to scale in the game next to other cars (a line-up render
      with the AE86, all at their real sizes).
- [ ] 14. Every check run on the AE86 rebuild first (batch 1), so the set
      has a measured baseline.
- **Cube flag:** the cube count is open on purpose: build accurate and to
  scale, never shrink to save cubes. Report cubes and triangles against the
  AE86 and flag a car more than ~20% over it (report only).

## 9. What to show the owner, and when
- **Once per car, after the checklist passes:** the spin page (66),
  a sheet with side, front, rear, 3/4 views, day and night, and the photo
  overlays (shown to him, never committed). Then commit the car's spec, art
  and model as one commit and update `docs/NOTES.md` and section 7's
  lessons. One short message: what was matched, what's uncertain, cubes
  and triangles.
- **Every round ends with a pushed picture sheet (the owner, Dec 19).**
  Whenever a round is done, push the car's sheet,
  `docs/art/voxel-<car>/<car>_sheet.png`, before reporting. Keep one sheet
  per car and replace it each round. Name it in the report with the commit
  hash. It must show at least the front 3/4, rear 3/4, side, front and rear
  views (top and night views welcome). Render it with `shoot.js` from the
  model the round actually built (the packed json/.vox from `build_m.py`),
  never a preview or an older build. The sheet must show the same state the
  report describes: it gets opened and compared with the report and the
  real photos before anything goes to the owner.
- **Ask before:** a reference gap (never guess), anything beyond the plan,
  putting cars into the game (the game shows the AE86 for every car today;
  a car-by-car model list is its own plan).
- Don't send work-in-progress shots unless asked.

## 10. One fresh session per batch
- Start each batch in a **new session** (a long one re-reads its whole
  context every step: the AE86 took ~117,000 tokens written and ~19.6
  million re-read). Read section 1, nothing else up front.
- A batch: **3 cars** (the owner, Dec 18), similar ones together (all hatchbacks, all muscle cars...); odd shapes
  (Beetle, 911, Bel Air, Willys, dragster, Pro Mod, pickups, open cars)
  get their own batch.
- Commit early, straight to the tester branch, **one car a commit** (its
  spec, art in `docs/art/voxel-<car>/`, its model) so any one can be reverted
  on its own; a tool change gets its own commit. Update `docs/NOTES.md` and
  this file's lessons at the end of each car.
