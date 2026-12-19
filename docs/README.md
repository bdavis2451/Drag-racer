# The docs: a map

Where everything about Build Season is written down, and what each file is
for. Start here.

## The four working files
| File | What it's for | Who reads it |
| --- | --- | --- |
| `NOTES.md` | Where we are right now, the owner's standing wishes, decisions, the working setup, gotchas. Read at the start of every session; kept short. | Claude, every session |
| `BACKLOG.md` | Everything open, by status: in progress, waiting on the owner, next up, parked ideas, loose ends; the store-release checklist on top. | Owner and Claude |
| `CHANGELOG.md` | What changed in each push, written for the tester: what to try, what to look out for. Newest first, December onward. | Owner and tester |
| `features/` | One file per feature: research with sources, the plan, the owner's answers, build notes. | Claude (the record) |

## Guides
- `PRIVACY.md`: no personal info in the repo; how to refer to the
  owner; the check to run before each commit.
- `voxel-car-build-skill.md`: read first in any voxel-car session: how to
  build each car to match the AE86 (tools, 66 per metre, stock bodies,
  references, the done checklist, one session per batch).
  Batch 1 (the Fox, the '98 Camaro, the Monte Carlo SS):
  `features/voxel-batch1.md`.
- `guides/writing.md`: the rules for every text a player reads.
- `guides/iphone.md`: how the tester installs and plays on an iPhone, sends
  a bug report; the native iOS app notes.

## Art
- `art/car-art-status.md`: which real model each car's sprite is drawn
  from.
- `art/*prompts*.md`: image prompt sheets (Gemini, the Monte for PixelLab).
- `art/voxel-test/` (the AE86), `art/voxel-fox/` (the Fox): each voxel
  car's spin page, packed model, .vox files and sheet. Not in the game until
  the owner OKs the car.

## Archive (history, not maintained)
- `archive/notes-log.md`: every step of the work, Nov 11 - Dec 12 (the old
  "Where we are" log of `NOTES.md`). New steps get a line at its top.
- `archive/backlog-history.md`: what shipped and what was decided, to
  Dec 12.
- `archive/changelog-2026-11.md`: the tester's notes from November.

## The feature files, by area
Status: **shipped**, **parked** (the owner's call), **waiting** (approved,
waits on something), **research** (no code), **reference** (data or an
audit to work from).

### The career
- `career-ladder.md`: the drag and circuit ladders' rework (shipped).
- `career-rebalance.md`: rivals and pay rebalanced (shipped).
- `career-rework.md`: shorter races, an easier start, the street start (shipped).
- `circuit-ladder.md`: the circuit career, classes, spec and endurance (shipped).
- `ladder-presentation.md`: the ladder as picture cards (shipped).
- `refinement.md` + `refinement-mockups/`: fewer words, layout, unlocks by Ray's text (shipped).
- `big-build-taste.md`: Ray's builds, the new game's opening (shipped Dec 12).
- `circuit-skill-curve.md`: circuit rivals get tougher class by class (shipped Dec 12).
- `difficulty.md`: Easy / Normal / Hard in the races you drive (shipped).
- `rival-builder.md`: the tool that rebuilds rivals to their times (shipped).
- `money-and-boxes.md`: rewarded ads, looks-only mystery boxes (parked, ideas).
- `ideas-dec4.md`: ideas from the Dec 3-4 sweeps (some built, the rest in BACKLOG).
- `playtest-nov.md`: the owner's Nov 11 playtest notes and picks (shipped).

### Driving the circuits (3D)
- `drivable-circuit.md`: the test drive and driving model (shipped).
- `drive-every-event.md`: every circuit event drivable (shipped).
- `street-circuits-3d.md`: the four night street circuits (shipped).
- `racing-line.md`, `car-contact.md`, `watch-3d.md`, `circuit-nitrous.md`,
  `pickup-handling.md`, `controller.md`: the line, contact, watching your
  driver, nitrous, trucks' handling, a controller (all shipped).
- `ghost-duels.md`: racing a friend's recorded run (cut, Dec 18).

### Drag physics, tuning and the tuner
- `turbo-system.md`, `boost-creep.md`, `knock-model.md`,
  `fuel-knock-review.md`, `draw-through.md`, `carbs.md`, `carb-rev-limit.md`:
  boost, knock, fuels, carburetors (shipped).
- `tuner-v2.md`, `street-tune.md`, `data-logger.md`, `gearing-and-tc.md`,
  `burnouts-10r80.md`, `contracts-valvebody.md`, `chassis-hint.md`: the
  tuner, tunes, the logger, gears and launches (shipped).
- `awd-fwd-traction.md`: AWD and FWD traction (shipped; a question open in
  BACKLOG).
- `street-launch.md`: how the AI launches on the street and no-prep (shipped Dec 13).
- `diesel.md`: the diesel trucks (shipped).
- `weight-reduction.md`, `chassis-parts-review.md`: weight and chassis parts (shipped).

### Engines, parts and cars
- `engine-audit.md`: every car on its real engine; OEM+ factory parts (shipped).
- `engine-ceilings.md`: how much each engine can make (shipped).
- `v8-parts-check.md`: the LS1 / LS3 / LS7 / Coyote part gains (shipped Dec 9-12).
- `tune-and-imports.md`: the tune and the bolt-ons; the S2000 / Integra / M3 (shipped Dec 12).
- `trans-depth.md` (the talk), `trans-system.md` (the plan): real gearboxes in stages (shipped).
- `shop-drag-circuit.md`: two setups per car (shipped).
- `car-classes.md`: the drag and circuit ratings, the restrictor plate (shipped).
- `new-cars.md`: 30 new cars (not final: the car list is being reworked).

### Wheels and tires
- `wheels-tires.md`, `wheel-sets.md`, `big-wheels.md`, `tire-shop.md`,
  `tire-sizes.md`, `tire-sizes-2.md`: wheels, tires, sets and sizes (shipped).
- `tire-sizes-data.md`: the makers' size tables (reference).
- `wide-fenders.md`: wider bodywork for wider tires (waiting: ships with the new car art).

### Art, name and the law
- `car-art-plan.md`: the 3D-first car art plan, Tripo and Blender (parked); the voxel look (talking, Dec 14; the AE86 test car Dec 15, `art/voxel-test/`, scripts `tools/voxel/`).
- `voxel-playtest.md`: the voxel AE86 in a race on a phone, the play test (plan, Dec 15).
- `maps-polish.md`: the 3D maps' polish pass: the audit of all five tracks, the proposals and the owner's picks (Dec 15: all of it, backgrounds first; phase A in progress).
- `test-race.md`: the Test race button, a 3D race that counts for nothing (Dec 15).
- `canyon-rework.md`: Canyon Run as a real mountain road (rock faces, the drop, a tunnel): plan and questions (Dec 16).
- `art-overhaul.md`: the earlier 2D art plan, prompts and colour keys (parked; superseded by car-art-plan).
- `pixellab.md`, `pixellab-prompting.md`: what PixelLab can do (research).
- `legal-real-cars.md`: real car names and shapes, AI tools (research; read before a store release).
- `name.md`: the name Build Season (shipped).

### Sound
- `engine-sound-2.md`: recorded engines, built engines sound built (shipped).
- `sound-audit.md`: every sound, where it comes from, what's next (reference).

### Menus, words and checks
- `qol-pass.md`: menus, "?" cards, the Guide (shipped).
- `wording-audit.md`: one name for each thing (shipped).
- `dev-helpers.md`: build stamp, bug report, checks before publishing (shipped).
- `audit-nov14.md`, `audit-nov15.md`, `debug-nov28.md`, `debug-circuit.md`:
  audits and debug runs (reference).

## Elsewhere
- `../CLAUDE.md`: how we work (the process, the rules).
- `../tools/tests/README.md`: the tests, the quick run and the full run.
- `../README.md`: the game at a glance.
