# Drivable circuits, step 3: the four street circuits in 3D, at night

Status: **approved and built Dec 1; shipped to the tester.**
Part of the drivable circuit races (`docs/features/drivable-circuit.md`).
Owner (Dec 1): asked for step 3 planning after a tester read the missing
"drive it yourself" on a Night event as a bug.

## What the game has now
- The four circuits exist for the sim: centreline, racing line, corners,
  lap times for every car (`tracks2.js`). Widths: Bayview Airfield 16 m
  (3.19 km), Route 99 Loop 14 m (5.21 km), Canyon Run 9 m (2.91 km),
  Downtown Grand Prix 12 m (2.71 km). All flat.
- Their 2D night look (`circuitui.js` `STREET`, `drawStreet`): the
  airfield's apron, grass strips, three hangars, a tower, cones at the
  corners, runway edge lights; the freeway's lane lines, street lights
  and city blocks; the canyon's double yellow line, guard rails on the
  outside of corners, pines and rocks; downtown's dense blocks, neon
  signs, zebra crossings, street lights. City-map blurbs: "down the
  runway, a cone hairpin onto the taxiway and back round the hangars";
  "flat-out sweepers, a tight off-ramp and two downtown blocks"; "square
  corners between the towers, neon signs and a long avenue down by the
  docks"; "switchbacks, guard rails and a fast valley straight".
- 3D (`drive3d.js` `buildTrack`): Pixel Raceway only, daytime: grass,
  road, kerbs, tyre walls 14 m out, a gantry, grandstand, pits, trees,
  horizon hills. Everything is one merged mesh (cheap to draw).
- Walls (`drive.js`): every track's wall is 14 m past the road edge
  (`D.RUNOFF`). A wall hit is a one-frame kick (like car contact was):
  pushed out, 115% of the speed into the wall taken away.

## Research
- **Airfield lighting** (FAA Aeronautical Information Manual ch. 2):
  runway edge lights white, runway end lights red/green, taxiway edge
  lights blue, taxiway centreline green.
- **Night street racing** (Singapore GP, F1 and Philips): ~1,600
  floodlights 10 m up, ~3,000 lux (FIA guide: 1,500 lux on track),
  beams angled so they don't reflect into the drivers' eyes; ordinary
  street lighting is ~30 lux.
- **Freeway**: sodium lamps are orange (~2,100 K), LED lamps white
  (3,000-5,000 K+, look brighter at night); concrete safety-shape
  barriers are 32 in (0.81 m) tall, often with reflective markers on
  top (FHWA, FDOT).
- **Back roads**: W-beam guard rail ~31 in on posts, a few feet off the
  edge line, with delineator posts / reflectors on curves (FHWA, TxDOT:
  "effective aids for night driving").
- **Night in racing games**: headlight cones on the road are "one of the
  most useful parts of the effect" (Midnight Club review); every car,
  yours and the rivals', lights the road ahead (indie devlogs); stages
  must be dark enough for headlights to matter (V-Rally 2 review);
  taillights guide you in the dark (Enduro).
- **Phone 3D**: real-time lights are the expensive part (each point
  light is per-pixel work; keep to a few, no shadows); the usual night
  recipe is moonlight + ambient fill, a few lights at most, and glowing
  (emissive) props and painted light pools for the rest (three.js guides
  and forum).
- **Walls in arcade racers**: a full stop on a shallow scrape "pulled
  my attention from the fun stuff to my mistake"; a glancing hit should
  cost speed, a head-on one bounce you back; sliding along a wall must
  not be faster than taking the corner (itch.io developer and player
  notes).

## Plan (proposed)
**The night look, for all four** (`drive3d.js`)
1. Night sky and fog: dark blue sky, stars and a moon, a city glow on the
   horizon, dark fog for depth.
2. Headlights: a light cone on the road ahead of every car (yours and the
   rivals'), taillights and brake lights that glow.
3. Lamps and light pools: lamps that glow, with pools of light painted on
   the road under them (no real-time lights: cheap on a phone).
4. Walls close to the road where a street circuit has them (per track
   below), with a cushioned wall hit: a scrape costs some speed and you
   slide along it; a head-on hit bounces you back. Never faster than
   taking the corner. (The same soft hit on Pixel Raceway's tyre walls.)

**The four circuits** (scenery by code, like Pixel Raceway)
5. Bayview Airfield: pale concrete runway and taxiway with expansion
   joints, runway markings, white runway edge lights and blue taxiway
   lights, orange cones and tyre stacks marking the corners, three
   hangars with lit doors, the control tower, floodlight masts on the
   apron, grass strips. Open apron past the cones (no near walls; leaving
   the course still means the lap doesn't count).
6. Route 99 Loop: three-lane freeway with lane dashes and reflective
   markers, concrete barriers both sides (~1.5 m off the road), tall
   orange street lamps, overhead green sign gantries, the off-ramp, two
   city blocks with lit windows and traffic lights.
7. Canyon Run: narrow two-lane road, double yellow line, guard rails on
   the valley side with reflector posts, rock faces on the hill side,
   pines, valley lights far below, no street lamps: headlights only.
8. Downtown Grand Prix: concrete walls with debris fences, tyre walls at
   the corners, white floodlights like a night Grand Prix, towers right
   up to the road with lit windows, neon signs, zebra crossings, the
   docks avenue (cranes, water).

**Where you can drive them**
9. Drive a lap ▶ at all five tracks (Practice > Circuit), best laps kept
   per track.
10. The career's Night events drivable (they are Sprints on the street
    circuits: the same race code), so "drive it yourself" shows on them.

**Left out (later steps)**: Spec, Endurance, the Championship, the Circuit
King, open races and the Night Series (step 4); hills and elevation (the
tracks are flat in the sim too); rain; real-time shadows; knockable cones;
damage.

**Saves**: nothing changes (driven bests are already kept per track).
**Rivals**: the drag rivals' snapshot is untouched; the 3D rivals drive
the street circuits with the same AI.

## Owner's answers (Dec 1)
- The night look: all four (sky and fog, headlights on every car, lamps
  and light pools, close walls with soft wall hits).
- **All four circuits at once** (one update).
- **Night events drivable with step 3**, plus Drive a lap at every track.
- Extras: **orange sodium lamps on the freeway**; a **Brighter night**
  option. Knockable cones: no.

## Open questions (answered, kept for the record)
- All four circuits at once, or the night look plus Bayview Airfield first
  (smallest version first), then the other three?
- Night events drivable with step 3, or wait for step 4?
- Street lamp colour on the freeway: orange sodium or white LED?
- A "brighter night" option for playing in daylight on a phone?

## Build notes (Dec 1)
**Physics (`drive.js`)**
- `D.SIDES` per circuit: walls past the road edge (airfield 12 m on the
  straights, tyre stacks 5 m outside / 3 m inside the corners; freeway
  1.6 m; canyon 1.2 m; downtown 1.2 m, 5 m run-off with tyre walls on
  the outside of corners), the ground's grip beside the road (Pixel grass
  0.55, apron 0.9, shoulder 0.95, gravel 0.6, downtown 0.9) and kerbs
  (Pixel and downtown). `geo.zone` (+1 left-hander, -1 right) marks the
  corners. Pixel Raceway's walls and kerbs are unchanged (checked point by
  point).
- `D.wallHit`: the deepest corner in a wall gets a cushioned push (8 Hz
  spring, damping building up over 4 cm, a quarter back on the way out),
  friction 0.35 along the wall, a turn about that corner (60% of a real
  car's), never deeper than 25 cm; `st.wall` and `st.bump` (sound and
  shake). Replaces the one-frame push-out (115% of the speed into the
  wall taken off). Measured (t30): a 5-degree scrape at 35 m/s costs
  little and leaves you parallel; 15 degrees ~4 m/s; a 60-degree hit at
  20 m/s stops you, bouncing back ~1 m/s. Driving 12% too fast and
  bouncing off the walls is always slower than braking (t31, every
  circuit).
- Canyon Run's centreline had a zigzag over its last ~20 points (the
  generator bent the end of the lap to meet the start: up to 57 degrees
  between neighbouring points), which put a phantom wall across the road.
  Smoothed in `tracks2.js` (points 945-968); the racing line, lap sim and
  lap times are untouched (checked: identical), the racing line stays
  inside the road everywhere.

**3D (`drive3dworld.js`, new; hooks in `drive3d.js`)**
- `D.world(scene, geo, track, { bright })` builds a street circuit and
  returns `addCar`, `update(dt, brakes, cockpit)`, `setBright`.
- Sky: a dark dome with a warm city glow (not the canyon), 700 stars, a
  moon; fog 30-520 m; hemisphere + moonlight only.
- Lamps: unlit lamp heads, glowing points (additive sprites, 4 sizes),
  light pools painted on the road (additive fans). Freeway: orange sodium
  lamps every 45 m; downtown: white floodlight masts every ~40 m; airfield:
  apron floodlight masts every 90 m; canyon: none.
- Headlights: a soft beam on the road ahead of every car (fades in from
  the bumper, brightest ~10 m out, gone by 50 m, soft sides); beams take
  the brightest light where they overlap (max blending) so a grid of ten
  cars doesn't wash out to white; head and tail lamp glows, tails
  brighter on the brakes; your own lamps hidden in the cockpit view.
- Lit windows: one 64 px window texture (sRGB) on every building face.
- Airfield: runway (the longest straight) with centre dashes, piano keys,
  white edge lights, red/green end lights; blue taxiway lights; cones in
  the corners; tyre stacks (corners) and red/white water barriers
  (straights) where the walls are; three hangars with lit doors; the
  tower; floodlight masts; grass strips; a skyline one way.
- Freeway: concrete barriers with amber/white reflectors, three lanes with
  reflective markers, sodium lamps, three sign gantries on the longest
  straight, towers round the tight corners (the city blocks), traffic
  lights at them.
- Canyon: guard rail on posts on the valley side (the outside of the last
  corner), rock faces on the hill side, reflector posts, double yellow
  line, pines, the valley's lights far off; headlights only.
- Downtown: concrete walls with debris fences, red/white tyre walls on
  the corners' run-off, kerbs, zebra crossings before the corners,
  floodlights, towers with lit windows, neon signs on the street fronts,
  the docks (water, cranes with red lights) along the longest straight.
- Brighter night (❚❚ menu, Camera row, night only): about three times the
  sky and moon light, a sky twice as light, a lighter fog pushed out to
  850 m.
- Cost (headless): 21-26 draw calls, 34k-60k triangles per circuit; opens
  in ~2.5 s.

**Where you drive them (`circuitui.js`)**: Drive a lap at every track;
`selfOk` adds the career's Night events (the "coming later" row now says
Sprints and Night races).

**Tests (scratchpad drv/)**: t30 (wall hits), t31 (all 45 cars on the four
circuits: 2-5% off the sim; no car stuck; wall touches only the Pro
dragsters (can't race circuits) and a few for the 911, Lamborghini and
Viper), t32-34 (the canyon seam), simcmp (lap sim identical), t24 (AI
races on each circuit), web20 (test drives, screenshots, draw calls),
web21 (a full Night race at Bayview Airfield: results, P2 paid $180),
web22 (Night race grids and starts on all four, retire), rival snapshot.

**Known / follow-ups**
- ~~The 911, Lamborghini and Viper touch the walls~~ Fixed Dec 1 (owner's
  yes): the autopilot braked too late (911 / Lamborghini: still braking
  hard as they turned in, the rear let go and they slid wide; Viper: full
  throttle on the exit, the rear stepped out). Rivals now brake earlier
  and carry a little less into the corners (`D.AI_KB` 0.92 -> 0.86,
  `D.AI_CORNER` 0.985 -> 0.975), which is also quicker: every car is now
  2.1-5.3% off the sim (mean 3.5%; was 3.5-7.8%), street circuit wall
  touches 33 -> 14 for all cars over 3 laps, the 911 / Lamborghini / Viper
  0-1. Tried and dropped: easing gas and brakes in a slide (more touches,
  slower), gentler braking at the front's limit (no change), rivals
  learning problem corners (slower, the Chevelle's scrape stayed).
  Rival pace re-measured: `D.AI_GAP` per track (1.031-1.038, was 1.04).
- Left: the Chevelle and the Cuda (heavy, front-engined) scrape the
  freeway's outside barrier lightly once a lap in one fast sweeper.
- Found in the pace re-check (pre-existing, not new): rivals scaled up a
  lot (k 1.2-1.3, the top classes) run 3-7% slower than their planned
  laps (the Chevelle 12% on the freeway); up to k 1.1 they're within
  about 2%. The old code did the same (slightly worse). A k-dependent
  correction would fix it: a proposal for the owner.
- No knockable cones (owner: no); no hills (the tracks are flat).

## Sources
- faa.gov/air_traffic/publications/atpubs/aim_html/chap2_section_1.html ;
  skybrary.aero/articles/aerodrome-lighting ; pilotinstitute.com/runway-lights-explained-colors-spacing-types
- formula1.com (how Singapore changed F1 as the sport's first night race) ;
  philips.com.sg (The First Formula One Night Race) ; en.wikipedia.org/wiki/Marina_Bay_Circuit
- energy.gov (Get the Facts on LED Street Lighting) ; spectrum.ieee.org
  (LED Streetlights Are Giving Neighborhoods the Blues)
- safety.fhwa.dot.gov concrete barriers (web archive) ; fdot.gov Design
  Standards Index 410 ; txdot.gov delineators ; nationalacademies.org
  (Delineation of Linear Roadside Hardware Systems, 2026)
- discoverthreejs.com/tips-and-tricks ; discourse.threejs.org (Light and
  framerate) ; gist.github.com/iErcann (Three JS Performance Guide)
- thedreamcastjunkyard.co.uk (All The Lights That Light The Way) ;
  mefistofeles57.itch.io/cool-racing devlog 9 ; en.wikipedia.org/wiki/Enduro_(video_game)
- itch.io player and developer notes on wall hits (posts 546716, 2945695, 13472405)
