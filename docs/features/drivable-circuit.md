# Drivable circuit races

Status: **step 1 (test drive) approved Dec 1, building.**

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
  (answered with a proposal, waiting on a yes).

## Step 1 plan: the test drive (approved Dec 1)
**What's in it**
1. **Where**: the car's circuit panel in the Garage (where "Run test lap"
   and "Test day" are): a new **Drive a lap** button opens the 3D test
   drive on the track picked there.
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
