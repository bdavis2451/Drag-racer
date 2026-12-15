# Tests

Kept in the repo so they survive between sessions (they used to live in a
temporary folder). Headless Chromium + Playwright run them.

- `bash tools/tests/run_all.sh`: the regression run (about 20 minutes):
  the rivals' snapshot, the drive-yourself circuit tests, the circuit
  career tests, the street start, the drag tests. It serves `www/` itself on port 8150
  (`PORT=` to change). `SOAK=1` adds the long drag soaks. Results:
  `tools/tests/out/all.txt`.
- **Rivals' snapshot** (`snap_ai.js`, `snapai_base.txt`): the ET of every
  stock car, roster regular and rival build. Must stay identical unless a
  plan says the rivals change; then regenerate the baseline:
  `node tools/tests/snap_ai.js www > tools/tests/snapai_base.txt`.
- **The publish workflow** (`.github/workflows/web.yml`) runs a quick part
  of this before every publish: the scripts parse, `tools/simtest.js` and
  `tools/career.js`, the rivals' snapshot, the bundle in Chromium.
- **Preview bundle checks:** `python3 tools/bundle_web.py <out.html>
  --fragment`, then `node tools/tests/bundlecheck.js <out.html>` and
  `TRK=pixel node tools/tests/drive/bundle_drive2.js <out.html>`.
- Single tests take `PORT=` (a server already serving `www/`) and, for the
  node-only ones, `WWW=` (a www folder; default the repo's).

What's what:
- `drive/`: driving circuit races yourself. web11 career sprint entry and
  retire; web12c, web30, web32, web33 championships, open, series and team
  races; web34c the Circuit King with its pit stop; web50-53 difficulty
  (entry screen, Settings, planning and pay); web54 rivals' mistakes in a
  driven race; web56 the racing line on Route 99's straight (frames);
  t61 what a rival's mistake costs (node); t63, t64 the racing line's
  colours ahead (node); web57 Settings' build line, Bug report and
  Restore from a report; web80 the voxel cars play test (a 10-car Sprint by day and a night race, every car the voxel AE86; the readout and its far-car switch, the lamps, the bug report line); web60 circuit nitrous (open / shut, the entry
  screen, Drive a lap with ARM, the 15 lb bottle); t65_nos the nitrous
  numbers (node); web62 a Hot Lap driven yourself (the rolling start, a
  lap that doesn't count, the result and pay; with N, SECS, DIFF, K and
  VOID=0 it calibrates); cal.js races of one kind driven on the autopilot
  for win rates (THEME, SECS, DIFFS, K); `boot.js` loads the game in node.
- `circuit/`: the circuit career (c1a sprints and unlocks, c2a spec races
  and rentals, c3a endurance, c3ui the endurance entry screen, c4a the
  Build 2 layout: Club's three sections, Hot Laps, Features, endurance
  placement, old saves; c4ui its screens).
- `start/`: the street start, career rework Build 4 (ss1 the model: an old
  save as before, a new game's locks, stock parts, the fitted racers, both
  street nights (lose one, a rerun), both sprints (Danny), the careers and
  part groups opening, This Week, the phone, the first-time cards' lists;
  ss2 the screens through the real car pick: the tour, the garage line,
  Career > The street, the shop's tags, the pit's and a sprint's first-time
  cards, the entry, This Week, the Guide; ss3 raced for real: street night 1
  with a hired drag driver, night sprint 1 driven in 3D on the autopilot, K
  and CAR to calibrate; probe.js every starter's fitted racers and Danny's
  sprint wins, for the balance pass).
- `refine/streetlaunch.js`: how the AI launches on the street (street-launch.md):
  the starters through their first upgrades (none slower than before, none
  slower after an upgrade beyond a few hundredths), a sample of rival builds
  on street and no-prep (none slower; the prepped quarter identical), the
  launch it picks, a hired driver on the street, the race load and warmers.
- `start/ray.js`: Ray's builds (big-build-taste.md):
  - the two cars (tuned, safe, the Nova's estimate, the C5's B rating);
  - the opening through the UI: a coached burnout and a full-gas pass in
    the Nova (a 9), the C5's two laps on the debug autopilot (3D,
    swiftshader), nothing saved;
  - the car pick, the garage chip and card, Ray's two texts;
  - an older save (nothing), a held save on start over (disk untouched,
    back at the title), a game-over save, skipping.
- `wsets/`: two sets of wheels and tires (ws1 the model: an old save, the
  circuit set fitted from the shop, the circuit side reading it, the race
  rule, the swap yourself and at the shop, wear and pressure per set, a set
  that no longer fits; ws2 the screens: the shop's switch, the build sheet,
  a circuit entry's swap, a drag pass's and the load-up's offer; ws3 a
  part on both sets: Use on both sets, a new set starting shared, both
  sets / only this one, taking one off, a part moved to another car, the
  remount, old saves, the shop's question and block).
- `refine/`: the refinement pass (r1a: unlocks by Ray's text and NEW in
  the shop, the street start's first levels too; event cards as posters;
  r1b: the results' side, the tour, the first-time cards, the load-up
  remembered, the pit's warnings, the sponsor's bar, Where you stand as a
  bar, This Week's Go in one tap; r2: the Race menu's rail and every old
  way in, the Street tab, Easy / Even / Tough in the night's conditions, the
  bets, a win paying by tier, once a night, Midnight Madness; r3: the
  street crews and bosses, their rewards, early parts, the boss's text;
  ideas: the idea sweep's picks: short shop locks, the Upgrade tabs fit,
  the next race on the garage, rival texts, the wall, share pictures;
  fixes: Style > Wheels, AWD tire wear (both axles, the tuner, service),
  the two big turbos (listing, power, kept out of the packages);
  carb: carbureted engines' rev limit (none on a stock V8, the Beetle's
  rotor, the rev limiter box, the CDI box, EFI conversions, rivals);
  spares: the pit's spare tires by layout: front-drive the front pair, an
  AWD car all four, an old pair on an AWD car the rears, every AWD car;
  ladder: the ladder as picture cards, drag and circuit: soonest first,
  folds, the face-down section, the King's / the Champion's car last, the
  progress line, the badge and teaser, NEW and the flip, the new-class
  banner, Season, the old ways in, The field, an old save;
  drawthru: the Draw-Through Kit on a carb with a turbo or centrifugal,
  10 psi, no intercooler, the fuel's cooling, where it shows; classes: the
  two ratings and their bands, the open races on the six classes (an old
  save mapped), the Restrictor Plate Set (unlock, steps, any engine,
  Setup), the plate out at drag / in at circuit entry (with the tire swap
  in one window), the ratings on the garage, parts screen, part window,
  road cards, open races and badges; boost: the
  external gates' spring in Setup, creep from the turbo's size and the
  target, ported / external gates, no intercooler on a draw-through).
- `polish/`: the drivable races' polish (step 5): `models.js` the car
  models (the rail, open beds, scoops, the side view read right) and the
  four dashboards; `hud.js` the cockpit's rear-view mirror (on, off, not
  in the chase view) and the position under it; `sound.js` the 3D races'
  sound (shifts, limiter, slides, the two nearest rivals' engines, off).
- `pad/`: a controller everywhere (`pad.js`, a pretend pad): menus
  (move, press, back, tabs, a card on top), a drag race run with the pad
  alone to the timeslip, the 3D races' pause menu; `sweep.js`: every main
  screen and race tab walked with the D-pad, every button reached, nothing
  tappable left out, sliders and lists step).
- `circuit/hot.js`: Hot Laps (owner, Dec 4): the quickest regular sits out
  (the target is the second-quickest), the Hot Lap ghost off by default, a
  rewind to before a mistake makes the lap count again.
- `tires/`: the tire shop rework (`catalog.js`: about 150 tires, their
  types, sizes, grip ladder, the moves, the life factor, DOT slicks, every
  car's list, packages, an old save; `steps.js`: the shop in steps, type
  cards, rim, width (greyed with why), heights, Back, another rim offering
  wheels, Ray's pick and "Show me", the circuit set, every car's both
  tires on both sets).
- `audit/`: tools, not tests: `words.js` (words on every main screen at
  phone size), `street.js` (street spot races simulated), `streetmock.js`
  and `mapmock.js` (the Street screen mockups).
- `drag/`: the drag side (ltest the ladder: every class's layout and
  each kind's flow, reruns; money; web1-14 screens and races (web2,
  web5-8 and web11 in class 3: a Heads-Up day, the pit, the load-up, the
  vendor row, the tuner's bracket dial; web13 the Kings); web3 a race day through the real race screen, argv `si.k`
  (class and event); web15 career rework Build 3: old saves, a rerun with
  the calendar on, the new screens; soak1, soak2, ui1 long soaks; race4
  edge cars through class 1's kinds).

## Which run (owner, Dec 6: tiered)
- A small fix: its own test, `node snap_ai.js ../../www` against
  `snapai_base.txt`, a syntax check, a look at the screen.
- One system: `./run_quick.sh` (~15-20 min): all but the 3D driving tests
  (drive/, polish/, circuit/hot) and five of the six drag pass variants, in
  two lanes. Results in `out/q/quick.txt`.
- Big or shared changes, and before big ships: `./run_all.sh` (~55 min).
