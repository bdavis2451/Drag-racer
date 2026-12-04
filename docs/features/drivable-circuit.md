# Drivable circuit races

Status: **step 1 (the test drive) and round 2 shipped Dec 1; step 2
(drive the career's Sprint races yourself, rivals on track) shipped Dec 1;
step 3 (the four street circuits at night, Night events drivable) shipped
Dec 1 (`docs/features/street-circuits-3d.md`); step 4a (the Championships,
open races, the Night Series, team races) shipped Dec 1
(`docs/features/drive-every-event.md`); 4b (Spec races) and 4c (Endurance
and the Circuit King: pit stops, your co-driver) shipped Dec 1: every race
can be driven. Next: step 5 (polish).**

## Decisions (owner, Dec 1)
- **Look: low-poly 3D** (like Winning Run), drawn at low resolution with
  hard pixels.
- **Cameras: cockpit and chase**, switchable.
- **Drive or sim, per race**: both stay.
- **Default controls: on-screen steering with gas and brake pedals** (no
  auto-gas by default; tilt and auto-gas stay as options in Settings).

## Owner (Dec 1)
"I want to make the circuit races drivable." With a picture of Namco's
Winning Run (1988: flat-shaded 3D polygons, cockpit view, a big digital
time and position readout): "let me know how realistic this could be. I
want it to feel basic-ish and arcadey, fun to play, fun to race, however
still maintaining appropriate levels of realism for grip, handling, power,
etc. This I'm guessing would require 3D models, is that a big deal here?
... let me know how difficult and out of reach this is. We can change
whatever is needed to make a complete fun experience."

## What the game has now
- **The lap** (`circuit.js DR.lapSim`): a quasi-steady-state lap sim along
  a fixed racing line (cornering limit per point from per-axle grip with
  load transfer and downforce, a braking pass, a power pass with the real
  engine curve, gearing, shifts, turbo lag, drag, traction). Calibrated to
  real Hockenheim times within ~2.5%. Everything comes from
  `DR.buildSpec` and `DR.handling`: the same parts and tune as the drag
  side.
- **Tracks** (`tracks.js`, `tracks2.js`): Pixel Raceway (3.46 km), Bayview
  Airfield, Route 99 Loop (5.19 km), Canyon Run, Downtown Grand Prix (the
  last four are night street circuits with themes). Each has a centerline
  every 3 m, the track width, a K1999 racing line with curvature, sectors
  and named corners. Flat (no elevation).
- **Races** (`team.js`, `circuitui.js`, `cendur.js`, `cspec.js`): drivers
  have braking / cornering / consistency skills that become lap-sim
  factors; the race is worked out lap by lap (pace, wear, fuel, stops) and
  shown as dots on a top-down map. Events: Sprint, Spec (rent or own),
  Endurance (two drivers, pit stops), Night street, the Circuit King.

## Research (Dec 1)
- **The picture**: Winning Run ran on Namco's System 21 "Polygonizer",
  about 60,000 flat-shaded polygons a second (a fan wiki lists 769 quads a
  frame), with depth cueing and a Z-buffer (Wikipedia; Giant Bomb; gaming
  fandom wiki). A phone's browser today draws hundreds of times that: the
  look itself is the easy part.
- **3D in the browser**: three.js is the standard WebGL library (Slow
  Roads, a three.js driving game, web.dev case study). Its last plain
  script build (no modules, which our ES5 code needs) is r160; r161
  removed it (three.js GitHub issue 27763; forum). Known iPhone pitfalls:
  instanced draws were slow on some iPhones, and `powerPreference:
  "high-performance"` dropped a three.js scene to 20 fps on an iPhone 12
  (WebKit bugs 218949, 276959): keep draw calls low, leave the default,
  test on the tester's phone early.
- **Phone controls**: Real Racing 3 starts on tilt steering with
  auto-accelerate, both optional, full touch available; F1 Mobile Racing
  and GRID Autosport offer tilt or on-screen steering, each with an
  auto-accelerate option and touch to brake (Codemasters and Feral help
  pages; Autoblog; The Race). Opinions on tilt are split; offering both is
  the norm.
- **Arcade feel on real physics**: GRID: "a really solid handling model
  ... then a series of assists layered on top" (Codemasters, via
  Autosport); Project CARS 3 and Forza: assists on by default, off for the
  full sim; almost every racing game limits the front wheels' steering
  angle by speed. Criterion's GDC talk on vehicle feel: much of the feel is
  the camera and the assists, not the physics; a GDC tire-dynamics talk
  argues for a simpler tire curve than Pacejka's for "simcade" handling.
  Pacejka's formula is ill-behaved at very low speed (needs a fix for
  starts and slow corners).

## Options for the look
| | What it is | Fits us | Effort |
|---|---|---|---|
| **A. Low-poly 3D** (the picture) | Real 3D: flat-shaded polygons, cockpit and chase cameras, drawn at a low resolution and scaled up so it's pixelly like the rest of the game | Real track layouts and racing lines as they are now; realistic physics in 2D underneath | Highest, but the style keeps it in reach: no textures, simple models |
| B. Pseudo-3D (OutRun) | A road drawn line by line, sprites scaled | Very arcade; the road is a strip, so real layouts and racing lines don't map well | Medium; needs rear-view car sprites |
| C. Mode 7 (F-Zero, Super Mario Kart) | A flat track picture in perspective, cars as sprites | Real layouts; chase view only | Medium; cars need sprites from many angles |
| D. Top-down | The current map, driven | Easiest; least like the picture | Low |

Recommendation: **A**. It's the picture, the real tracks and racing line
carry over as they are, and the flat-shaded style needs no textures or
detailed models.

## How A would be built (proposal for discussion)
- **Rendering**: three.js r160 (MIT, ~650 KB) kept in the game's files,
  drawn at about 400x225 and scaled up with hard pixels, flat shading, fog
  for distance, a sky gradient, mountains or a skyline. Night tracks:
  dark sky, street lights, a headlight glow.
- **Tracks in 3D**: built by code from the existing centerlines and widths:
  road, red-white curbs at the named corners, grass or runoff, walls and
  barriers, grandstands, pit building, start gantry, trees, and each
  theme's scenery (runway markings and hangars, canyon walls, downtown
  blocks, highway signs). Flat at first; hills later would change the lap
  sim too.
- **Cars in 3D**: made by code from each car's data (length, width,
  height, wheelbase, track width) and its side-view outline, so no car is
  modeled by hand: about 150-300 polygons each (Winning Run's cars were in
  that range), in its paint, with its wheels and a wing if it has one. A
  few dashboards (modern, classic, race car, truck) for the cockpit view.
- **Physics**: a real-time car model (two axles, tire slip, weight transfer,
  drivetrain) fed by the same `DR.buildSpec` and `DR.handling`: power
  curve, gears and shift times, turbo lag, mass and balance, tire grip and
  load sensitivity, downforce and drag, brakes, the differential (open,
  LSD, spool), sway bars. Calibrated so a clean lap matches `DR.lapSim`
  within a few percent, so the career's balance holds.
- **Assists** (arcade by default, each can be turned off): steering help
  (speed-limited lock, catching slides), brake help, traction control,
  ABS, automatic gears, the racing line on the road.
- **Controls**: on-screen steering or tilt (iOS asks permission once),
  gas and brake pedals, auto-gas as an assist; keyboard and game
  controllers too.
- **Rivals on track**: they drive the racing line at their own lap-sim
  speeds with their own skills (the same numbers that set their times
  now), move across to pass, and avoid hitting you. Rival builds and
  times stay the same.
- **Driving stays optional**: each circuit race can be driven or simmed as
  now (endurance's long stints, the hired co-driver).

## Step 1 answers (owner, Dec 1): approved, building
- **Pixel Raceway only.**
- **Assists: every one can be turned on or off**; on at first: steering
  help, ABS, traction control, automatic gears.
- **Extras, all optional** (a switch each): engine sound, best lap vs the
  sim, the ghost of the sim's lap (in practice only, never in races), the
  racing line on the road with a choice like Forza's: **the full line, or
  braking and turns only** (or off).
- Asked: "how difficult would it be to add Forza's rewind feature?"
  Proposal (hold a button to wind back up to 30 s, as often as you like; a
  lap you rewound in doesn't count as your best): **add it now** (owner,
  Dec 1). Whether races allow it: decided with step 2.
- **Track limits** (a rule the build needed, asked Dec 1): **keep it**: a
  lap doesn't count if the whole car leaves the track (all four wheels
  past the kerb).

## Step 1 plan: the test drive (approved Dec 1)
**What's in it**
1. **Where**: Race > Practice > Circuit (the test lap panel, where "Run
   test lap" and "Test day" are): a new **Drive a lap** button opens the
   3D test drive on the track picked there (Pixel Raceway only).
2. **The view**: low-poly 3D, flat-shaded, drawn at about 400x225 and
   scaled up with hard pixels; sky and fog; the road with curbs at the
   corners, grass, walls, a grandstand, the pit building, the start gantry
   and trees. **Cockpit** (a simple dashboard: speed, revs, gear) and
   **chase** views, a button to switch.
3. **Your car**: built by code from its data (body from its side outline,
   its width and track, wheels, its paint; a wing if it has one).
4. **Handling**: real-time physics from your build (the same numbers as
   the drag strip and the lap sim: power curve, gears and shifts, turbo
   lag, weight and balance, tires, downforce and drag, brakes, the
   differential, sway bars). Checked by a self-driving test car: a clean
   lap within a few percent of the sim's lap, for front-, rear- and
   all-wheel drive, a diesel truck and a car with downforce.
5. **Assists** (each on or off): steering help (less steering lock as
   speed grows, help catching a slide), ABS, traction control, automatic
   gears (shift buttons when off).
6. **Controls**: on-screen steering buttons, gas and brake pedals; tilt
   and auto-gas in Settings; keyboard and game controllers.
7. **On the screen**: lap time, last and best lap, speed, gear; your best
   driven lap saved per car and track, shown next to the sim's lap.
8. **Engine sound**: the game's engine sound follows your revs.
9. **Off the road**: grass is slippery and slows you; walls stop you and
   you slide along them. No damage yet.

**Where the code goes**: a new `js/drive3d.js` (the view, the track and
car models) and `js/drive.js` (the physics, assists, controls); three.js
r160 (MIT) in `www/lib/`, loaded the first time you drive.

**Left out of step 1**: rivals and races, damage, tire wear and heat,
fuel, the pit lane, night lighting, mirrors, elevation, per-car
dashboards, Body Shop parts on the 3D car (only the wing), replays.

**Saves and rivals**: saves only gain the driven best laps and the
control and assist settings. Rivals, the lap sim and race results don't
change (rival snapshot identical).

## Step 1 build notes (Dec 1)
**Code**
- `www/js/drive.js` (`DR.Drive`): the real-time car. `D.carParams(inst,
  S)` from `DR.buildSpec` / `DR.handling` (the lap sim's grip numbers times
  `DR.CIRCUIT_GRIP`); `D.step(run, inp, assists, dt)` at 240 Hz: a
  two-axle car, each axle's sideways force from its slip angle on a curve
  peaking at exactly the force `DR.latLimit`'s axle limit allows (same load
  transfer and load sensitivity), drive force from the lap sim's engine,
  gears, shift times and turbo spool, longitudinal load transfer,
  downforce, drag. Grip sharing: the front gives braking its share and
  steering what's left; the rear keeps cornering first with ABS (brake
  force distribution), without ABS braking eats it and an axle can lock;
  a drive axle without traction control spins and loses sideways grip.
  Steering help: the front never asked past its peak slip, steering
  follows a slide, plus a stability yaw moment when the yaw rate passes
  what the grip carries or the rear slides. Grass 55% grip and extra
  drag; tyre-barrier walls (push out, lose the speed into the wall, scrub
  along it). Reverse: hold brake when stopped. `D.trackGeo` (normals,
  walls halfway to other parts of the track, kerbs at the corners, sector
  marks, centreline -> racing-line map), `D.newTimer` / `D.timerStep`
  (laps at centreline point 0, sectors, track limits, rewound laps),
  `D.ghostOf` / `D.ghostAt` (the lap sim's lap as a car), `D.aiProfile` +
  `D.autopilot` (drives the racing line at the sim's speeds, braking at
  92%, 1.5% margin in corners, lifts when running wide; the test tool now,
  the rivals' driver in step 2).
- `www/js/drive3d.js`: the screen (a full-screen overlay). three.js r160
  (`www/lib/three.min.js`, MIT, its deprecation warning line taken out;
  loaded the first time you drive; the one-file bundle carries it inline,
  `tools/bundle_web.py`). Drawn at 240 px tall and scaled up with hard
  pixels; flat-shaded vertex colours, fog, horizon hills outside the fog.
  The track built by code from the centreline: road in alternating shades,
  white edge lines, red-white kerbs, chequered start, tyre-barrier walls,
  start gantry, a stepped grandstand with a crowd, pit buildings, 340
  trees clear of the track. The car built from its side-view sprite
  (repainted green to tell paint from glass): body top found from the
  bottom up so a wing above a gap is separate, thin posts filtered out, 30
  slices with the greenhouse narrower, glass where the sprite has glass,
  tail-light panel, plate, bumper, headlights and grille, a wing with end
  plates and posts; wheels that turn and steer. Ghost: the same body,
  see-through. Racing line: full, or braking and turns only (plus 24 m
  before each braking zone), coloured by the sim (green gas, yellow
  limit, red braking). Cameras: chase (trails the heading) and cockpit
  (A-pillars, dash with a rev bar, speed and gear, a steering wheel that
  turns). HUD: lap, time (red when the lap won't count), last, best,
  ideal, the live gap to the ideal lap, speed, gear, revs, TC / STAB /
  LOCK / SPIN / GRASS. Controls: steering buttons, gas, brake, shift
  buttons when the gears are manual, ◀◀ rewind, CAM, ❚❚ menu; tilt by
  gravity along the phone (iOS motion permission, "Flip tilt");
  keyboard; game controllers (left stick, triggers, bumpers to shift, Y
  camera, B rewind, Start menu). Rewind: a snapshot every 1/30 s, 900
  kept, holding winds back at 2x. Engine sound: the game's engine voice.
  Pauses (menu) when the app goes to the background.
- Saves: `G.state.settings.drive` (camera, assists, line, ghost, gap,
  sound, controls, auto-gas, flip tilt, rewind), `G.state.circuit.drive
  [track][uid]` = { t, sec, sim, name } (the best clean driven lap).
- `circuitui.js`: the Drive a lap button and "Driven best" on the test lap
  panel (Pixel Raceway). `guide.js`: two paragraphs in Test laps.
  `style.css`: `.drv*`.

**Tested**
- Physics vs the lap sim (`scratchpad/drv`): skidpad 0.94-1.04 of
  `DR.latLimit` (6 cars); braking 30-0 m/s within 1-3% (ABS); the
  autopilot's clean laps of Pixel Raceway 3.0-5.3% slower than the sim's
  for 15 stock cars (FWD, RWD, AWD, the 911, Lamborghini, GT-R, AE86...)
  plus the Ram diesel (4.1%), the Viper with factory downforce, a Fox on
  race slicks with a wing, a 20 psi Supra. Extreme drag builds on front
  runners push wide (real power understeer; the sim is optimistic there).
- In headless Chromium at 844x390: open from the panel, two full laps (a
  standing lap, then a flying lap saved as best, shown on the panel after
  exit), touch pads (two fingers at once), manual gears, the menu, exit,
  Large text, rewind (2 s held = 4.1 s back; the rewound lap not saved,
  the next clean lap saved), ten cars' models incl. trucks, the dragster
  and the Pro Mod; ~60 fps even on software GL; the one-file bundle opens
  the drive. No page errors anywhere.
- Rival snapshot identical; the full regression (Node, 17 browser tests,
  soaks, the race test, the circuit tests) passed with 0 errors.
- Not testable here: tilt on a real iPhone (the sign may need "Flip tilt"),
  touch feel, frame rate on the tester's phone.

**Known / follow-ups**
- The dragster's and Pro Mod's bodies come out boxy (their wing struts
  read as body); every car's model gets a polish in step 5.
- The autopilot is 3-5% off the sim: fine for testing; for rivals in step
  2 their pace gets set so their times match their sim times.

## Round 2 (owner, Dec 1 night): handling, models, line, controls
Owner: "they have an odd flat portion near the top ... test the build
thoroughly as is, test oversteer, understeer ... when braking, the car
understeers hard. how can we fix this? ... can we make it so that the
racing line turns green when you are at the appropriate speed for the
turn ... can we use full 3d models easily in the future?" Then: research
phone input, apply it, and go ahead with step 2 once the base is solid.
Answers (Dec 1): Slide steering as an option (buttons stay default);
pedal pressure by finger height optional, off by default ("maintain some
fun need for speed arcady feel and make sure our single button presses
function well"); step 2 straight into the career's Sprint events; bump
contact, no damage, rewind allowed in all races.

**Tests as shipped (scratchpad drv/t9, t10)**: mid-corner at 64% of the
limit (60 m radius), wheel held: full ABS braking dropped the path
curvature to ~1/3 (the front kept ~35% of its steering grip: the
understeer the owner felt); 60% braking without ABS spun every RWD/AWD car;
full gas without TC spun RWD cars abruptly; below the limit every car was
dead neutral (0.0-0.1 deg extra steering up to 0.7 g; real road cars run
~2-3 deg/g of understeer).

**Changes (drive.js)**: combined slip per axle (the longitudinal slip a
drive or brake force needs and the slip angle make one slip; the tire
curve gives the force, split along and across in proportion). ABS holds
the front at peak slip (~70% steering kept at full braking on the limit);
traction control and ABS's rear brake distribution keep the cornering grip
first; without them a wheel spins or locks progressively (sliding share
grows with the excess). Without ABS a fixed split set so the fronts lock
first. Compliance understeer per layout (FWD 3.5, front-engine 2.5, AWD
2.8, mid 1.5, rear 1.2 deg/g; race cars 40%), steering help and the
autopilot account for it. Button steering finer near centre (input^1.3);
analog inputs (slide, tilt, a stick) follow the hand faster. After: ABS
braking mid-corner tightens the line a little (trail-brake rotation),
no spins with assists on; no ABS: fronts lock, car goes straight; TC holds
the line under power; ~2.5 deg/g progressive understeer. Calibration:
skidpad 0.91-1.06 of the sim's limit, braking within 1-4%, autopilot laps
3.5-4.6% off the ideal for 13 of 15 cars (911 6%, Lamborghini 7.8% with
one off: the autopilot's skill, tuned with step 2).

**Models (drive3d.js)**: the sprite's glass and interior layer (drawn
under the body, whose windows are cut out) is merged before reading the
outline: the "flat portion" was the whole greenhouse read as a wing.
Paint vs glass by hue (green test paint, blue-tinted glass); wings only
at the back; crowned roofs and hoods. Left for the polish step: open
pickup beds, dragster and Pro Mod.

**Racing line by your speed** (Forza): the next ~420 m recoloured each
frame from the speed you need there (the ideal lap's x 0.98) and the
braking it would take from your speed: green under 30% of your braking,
yellow under 70%, red above; behind and further on, the ideal lap's
colours.

**Controls**: Slide steering (left 46% of the screen, 10% of the screen's
width each way = full lock, a bar shows where your finger is); pedal
pressure by finger height (35% at the top, 100% at the bottom; off by
default). Research: GBA/DS racers steer on the d-pad with a timed ramp
(Ridge Racer DS: "turns just the right amount for the length of time you
hold"); GRID Autosport mobile: Wheel Touch (touch the left side, rotate),
Arrow Touch, Tilt, an analog Throttle Slider, a mirrored layout
(Feral FAQ; PocketGamer: "nigh on perfect").

**Full 3D models later** (research): three.js loads glTF with its
GLTFLoader (an ES module: bundle it into a plain script with esbuild).
Models: CC0 packs (Kenney Car Kit: 40+ cars, glTF, CC0) are generic cars,
not our real models; AI image-to-3D from the art overhaul's Gemini
pictures (Meshy: commercial use on paid plans / CC BY on free; Tripo:
paid for commercial; Hunyuan3D: open weights, licence excludes the EU, UK,
South Korea) would need cleanup and a paint material per car. Doable with
the art overhaul; the code-built models stay until then.

## Step 2 build notes (Dec 1): drive the Sprint races yourself
Scope as answered: the career's Sprint events (every class's Sprints are
at Pixel Raceway), bump contact with no damage, rewind allowed in races.

**Where it lives**: the Sprint's entry screen (Career → Circuit → a Sprint
→ Enter) lists "You: drive it yourself" above the hired drivers; picking
it turns the button into "Drive the race ▶". The event card's DRIVER line
says "or drive it yourself". The 3D view loads (and WebGL is checked)
before the entry is made, so a phone that can't show it pays nothing.

**Decisions made while building (confirmed by the owner, Dec 1)**
- You need no wage and no license (team.js `T.YOU`, license 'full').
- Your grid slot: your best driven lap at the track (the test drive's
  saved best), or the ideal lap + 4% if you haven't driven one.
- Retire (race menu) or closing the game mid-race: classified last, no
  refund of the entry. The result is saved the moment you cross the line,
  so a reload on the results screen keeps it; it pays out when you leave
  the results.
- Stuck rivals (under 1.5 m/s for 3.5 s, or facing the wrong way, after
  the first 10 s) are put back on the racing line.
- Restart (race menu) restarts the whole race from the grid (like Forza's
  single-player restart); not offered after the finish.
- ~~Your hired driver stays the pre-picked driver~~ Owner (Dec 1): **"You"
  is picked first** on a drivable race's entry screen; a hired driver is
  one tap away.

**How it works (code)**
- team.js: `T.enter(..., { self: true })` qualifies the field as before
  (your lap from the drive), marks the race `self` with `end = 1e12` so
  the clock never finishes it; `T.tick` skips it while `DR.Drive.liveRace`
  is this race, and retires it (`T.selfResult(r, null)`) if the game
  comes back without it live. `T.selfResult(r, order)` puts the driven
  order (and lap times) into `r.field`; the payout, unlocks and history
  run through the normal finish (`G.cupFinish`), with "You finished P1"
  in the line. Drivers' learning skips you.
- drive.js: `D.scaleCar` (a rival's grip, power and brakes scaled by k²
  so its autopilot lap matches its planned lap), `D.traffic` (pass or
  hold: a faster car closing picks a side, a slower one holds its line;
  no passing into tight corners, |k| > 0.012 within ~80 m), `D.collide`
  (two circles per car, impulse with restitution 0.25: bumps, no
  damage), `D.recover`. Grip at crawl speed fades in from 1 to 3.5 m/s
  (the slip angles there meant nothing and held the front-drive cars on
  the grid).
- drive3d.js: the grid (two by two, 9 m rows, staggered), a 3-light start,
  positions (P x/N), laps, gaps ahead and behind, rewind of the whole
  field, the finish (the rest of the field simmed to the flag, up to
  200 s), the results table, the in-menu Retire question. Rivals' pace:
  `k = clamp(lap2/base * 1.04, 0.8, 1.35)` from the race's planned lap
  times, ±0.6% a lap, 85% after the flag.

**Tests (scratchpad drv/)**: t12 (node, 10-car races, every car finishes,
rare hairpin recoveries), web10 (a 5-lap race on autopilot: grid,
lights, positions, results, Continue pays $300, the event won, the
unlock, the car back), web11 (tap-through entry: card, You, $30 with no
wage; Retire: last, the car freed; reload mid-race: retired last;
reload on the results: P1 kept and paid), web3 (the test drive still
saves its best), the rival snapshot identical, the full regression.

**Car contact reworked (Dec 1, owner: "the bumping into other cars in
race seems very rough")**: see `docs/features/car-contact.md` (real-sized
boxes, soft bumpers, thud and shake, rivals leave room alongside, rivals'
passing lanes kept on the road).

**Not drivable yet, said so (Dec 1)**: the tester read the missing "You"
row on a Night event's entry screen as a bug. Career events you can't
drive yet now show a greyed "You: drive it yourself: coming later" row
(circuitui.js `entryModal`, `selfOk`); tapping it names the Sprints at
Pixel Raceway and says which kind comes later.

**Known / follow-ups**
- Rivals sometimes tangle at the first and East hairpins and get put back.
- Rival models: the same code-built shapes (pickups, dragster boxy): step 5.

## Steps (smallest first)
1. **Test drive**: one track (Pixel Raceway), your own car, cockpit and
   chase cameras, the real handling from your build, a lap timer, touch,
   tilt and keyboard. No rivals. The tester drives it; we tune the feel.
2. **Racing**: rivals on track, the grid start, positions, contact, results
   into Sprint events.
3. **All five tracks** with their scenery and night lighting.
4. **Every event**: Spec (rentals), Night street, Endurance (drive into the
   pit lane, the stop menu, sim your co-driver's stint), the Circuit King.
5. **Polish**: every car's model, dashboards, engine sound (the game's
   engine sound), mirrors, the HUD, assist settings, maybe ghosts.
   **The owner (Dec 3): go, all four:** (1) car models (the boxy dragster
   and Pro Mod, open pickup beds, odd shapes tidied; rivals use them too),
   (2) four dashboards by kind (modern, classic, race car, truck), (3) the
   game's engine sound in the 3D races, (4) a rear-view mirror strip in the
   cockpit, a tidier race HUD, assist settings in the pause menu. Ghosts
   not picked.

### Step 5 build notes (Dec 3)

**Part 1: car models** (`drive3d.js`). A gallery of every car's model
(three views each, before and after) was the check; only the cars below
changed.
- **The rail dragster** is built by hand (`dragsterMesh`): the side view
  read its wing as body and made a car-wide slab. A narrow rail tapering
  to a pointed nose, the driver's canopy, the engine (block, headers, the
  blower and its scoop) behind the driver ahead of the rear axle, the big
  rear slicks (0.44 m wide) outside the rail, skinny front wheels on a
  0.92 m axle, a tilted rear wing on two struts with end plates, a small
  front wing, the chutes. No headlights (the night beam starts at the nose).
- **Pickups' beds are open** (body `truck`: the C1500, the Lightning, the
  Ram): from the tailgate to where the cab rises, the rails' tops, the
  inner walls, a bed-liner floor 0.5 m down, the bed's front wall.
- **Reading the side view** (`carShape`): the wheels are skipped (a lifted
  car showed a gap between tire and fender); each column's body is its
  tallest unbroken run of pixels, not the lowest (the gasser's frame rails
  under its lifted body had become the "body", the real body a "wing").
- **A hood scoop or a blower** (a 25 cm to 1.2 m bump above the hood line
  in the front half, short of the nose): painted (65% paint pixels) it's a
  scoop, bright metal (25% bright) a blower with injector stacks; drawn
  0.54 m / 0.4 m wide instead of the car's full width. Only the Pro Mod
  (scoop) and the gasser (blower) have one; mirrors (dark, or short) don't
  count. Real wings stay (Cobalt SS, Aventador, Viper).
- The Pro Mod already looked like a Pro Mod (its scoop is now narrow).
  Rivals use the same models.

**Part 2: dashboards** (`drive3d.js` `DASH`, `D.dashKind`). Four kinds by
the car: **race** (the Pro Mod, the rail): a roll cage up the pillars, a
flat carbon panel, a digital dash with a row of shift lights (green,
yellow, red, all blue flashing at the limiter), the speed and a big gear,
a butterfly wheel (centred in the rail); **truck** (the three pickups):
a big flat dash, a wide rectangular cluster (the speed sweeping along the
top, the revs along the bottom, speed and gear in digits), a climate
panel, a big wheel, the eyes at 1.45 m (1.05 in a car, 0.95 in a race
car); **classic** (built before 1980: Beetle, Nova, Chevelle, Charger,
Cuda, Bel Air, the gasser): the dash painted the car's colour with a
chrome strip, two chrome-ringed round gauges, the gear in a chrome window,
a big thin wheel with a horn ring; **modern** (the rest): a cluster hood
with two round gauges, the gear and speed between, a centre screen, a
three-spoke wheel with a hub. The clusters sit at 37% of the width, clear
of the steering buttons.

**Tests:** `tools/tests/polish/models.js` (the scoops and wings found,
every model builds with four wheels and lamps, the rail's shape, the beds,
the dash kinds, each kind drawn, the eye heights).

**Part 3: the mirror and the HUD.** A rear-view mirror at the top of the
cockpit view (`mir` in `start()`): a camera at the driver's eyes looking
back (11 degree tall view, 400 m) draws into a small picture (34% of the
width, 12% of the height, the game's pixel size) every other frame; it's
shown flipped left to right, as a mirror shows it, with a dark frame and
its mount. Mirror (cockpit) is a switch in the pause menu's Show row (on
by default); none in the chase view. The position (P2/6) moves under the
mirror in the cockpit view. The assist settings were already in the pause
menu (since round 2: steering help, ABS, traction control, automatic gears,
rewind, the racing line, controls, pedals). The rest of the HUD was
already tidy (lap and time, last and best, ahead and behind on the left;
the position at the top; speed, gear and revs at the bottom, hidden in the
cockpit where the dash shows them); asked the owner if anything there
bothers them. Test: `tools/tests/polish/hud.js`.

**Owner's answers (Dec 4):** engine sound: rivals' engines, shifts and the
turbo, tire squeal; the HUD: drop the ahead and behind names (done: the
left block is lap, time, last, best).

**Part 4: the sound** (`soundOf`, `rivalSound` in `start()`; `A.stopVoice`
in audio.js). The game's engine voice already had the turbo's whistle and
blow-off, the limiter's chop and the tire noise; the 3D races fed it only
revs, throttle and wheelspin. Now: a shift lifts the throttle in the
sound (a manual or sequential box; an automatic doesn't), so a turbo
blows off between gears; the limiter chops it (revs within 40 of the
limit, throttle down); the tires squeal in a slide (either axle past 0.9
of its peak slip, above 5 m/s) or a lock-up, as they do in wheelspin, by
the tire's kind; nitrous hiss; a sequential box whines. The two nearest
rivals' engines play (a voice each when within 70 m, dropped past 90 m,
re-picked every half second): panned left or right of you, quieter and
duller with distance, a little Doppler. Engine sound off (or the pause)
stops every voice. Test: `tools/tests/polish/sound.js`.

## Hot Laps and the rewind (owner, Dec 4)
"The hot lap events are difficult, the ghost there I'm not sure I like,
and the rewind doesn't appear to make a lap count again after an off
track mistake has been rewound and fixed." Answers: a rewound lap counts
if it ends clean; win by beating the second-quickest regular; the ghost
off by default.
- `team.js`: in a Hot Lap the quickest regular sits out (dropped from the
  field after the laps are run, simmed and driven alike); `T.hotTarget` is
  the second-quickest's pace; the entry's TARGET and "vs N laps" say so;
  the event's blurb and first-time card too.
- `drive3d.js`: a rewind no longer marks the lap rewound (the snapshot
  brings back `tm.valid` from before the mistake); the Hot Lap ghost has
  its own switch (`hotGhost`, off), the test drive keeps the ideal-lap
  ghost (`ghost`, on). The pause menu's and the Guide's rewind texts.
- Test: `tools/tests/circuit/hot.js`.

**Engine sound:** your car's engine has played in the 3D races since step
1 (`soundSet`, the game's engine voice following your revs, boost and
wheelspin). Asked the owner what more it should do (rivals' engines,
shifts and the turbo, tire squeal).

## Difficulty (honest)
The look is the easy part. The hard parts: the feel on a phone screen
(controls and assists, many test rounds with the tester), rivals that race
well, building five tracks' scenery by code, keeping it smooth on an
iPhone, and fitting it into every circuit event. It's the biggest feature
the game has had (bigger than the circuit ladder's three builds), but
nothing in it is out of reach: step 1 alone shows whether it's fun.


## Sources
- en.wikipedia.org/wiki/Winning_Run ; en.wikipedia.org/wiki/Namco_System_21 ;
  giantbomb.com/wiki/Concepts/Namco_System_21 ; gaming.fandom.com/wiki/Namco_System_21
- web.dev/case-studies/slow-roads
- github.com/mrdoob/three.js/issues/27763 ; discourse.threejs.org/t/umd-version-of-three-js-v-161/60912
- bugs.webkit.org/show_bug.cgi?id=218949 ; bugs.webkit.org/show_bug.cgi?id=276959
- codemasters.helpshift.com (F1 Mobile Racing controls) ;
  support.feralinteractive.com (GRID Autosport iOS controls) ;
  autoblog.com (best mobile racing games 2019) ; the-race.com (realistic mobile racing)
- autosport.com/f1/news/how-f1-2023-has-better-balanced-the-handling-conundrum-of-racing-games/10507628/
- gdcvault.com/play/1025383 (Criterion, Vehicle Feel Masterclass) ;
  gdcvault.com/play/1026035 (Vehicle Physics and Tire Dynamics)
- gamedev.net/forums/topic/612987-pacejka-tire-model-question/ ;
  arxiv.org/pdf/2205.10841 (dynamic bicycle model, low-speed issue)
