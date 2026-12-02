# Car-to-car contact (drivable races)

Status: **approved and built Dec 1; shipped to the tester. Round 2 (cars
sinking into each other): hard stop at 3 cm, built and shipped Dec 2.** Owner (Dec 1): "Can you take a closer look at our vehicle on
vehicle interactions? The bumping into other cars in race seems very
rough."

## What's wrong now (measured, scratchpad drv/t20, t23, t24)
- **The contact shape is far too small.** Each car is two circles 1 m
  across (`D.collide`: radius = width / 4), placed at 30% of the length
  ahead and behind the middle. A Fox is 1.83 m wide and 4.6 m long, so
  the bodies sink ~0.4 m into each other at the bumpers and doors before
  anything touches. The middle of each door has no contact shape at all.
  Measured body overlap: rear-end 85 cm, side-swipe 95 cm, leaning door
  to door up to 183 cm, a nose into a rear corner 114 cm with no contact
  at all. A 10-car race: deepest overlap 174 cm.
- **The bump happens in one 4 ms step.** An 8 m/s (18 mph) rear-end
  changes both cars' speed by 5.1 m/s in a single physics step (about
  31 g averaged over a 60 fps frame); a 3 m/s nudge by 2.2 m/s (13 g a
  frame). Bounce is fixed at 0.25 of the closing speed.
- **Contact freezes the car's rotation**: every contact step multiplies
  the yaw rate by 0.85, so the steering feels dead while touching, and an
  off-centre knock turns nobody.
- **Rivals don't see a car alongside**: `D.traffic` only looks at cars
  ahead, so a rival follows its racing line into a car beside it at a
  corner entry.
- `st.bump` is set but nothing uses it (no sound, no shake).

## Research
- Real low-speed bumper hits: contact lasts 90-124 ms, restitution
  0.3-0.5 at low speed (SAE 2001, aligned rear bumper-to-bumper tests),
  ~0.1 at medium and high speed (SAE 931842).
- Soft constraints (Erin Catto, GDC 2011, "Soft Constraints"): a
  spring-damper contact tuned by frequency (Hz) and damping ratio, stable
  when stepped often enough (at least 4 steps per oscillation; we run 240
  a second, the contact at 6 Hz).
- Racing AI (Game AI Pro ch. 38, "An Architecture Overview for AI in
  Racing Games"): normal driving "allow[s] a reasonable amount of space
  between any car in front or that happens to be alongside"; a short-range
  avoidance layer handles racing alongside; "in some game types some
  light, controlled contact might be allowed".
- Arcade games: heavier karts knock lighter ones further (Mario Kart
  weight classes); small arcade projects fire the push once per contact
  and keep the separation running, to stop chatter.
- Academic racing planners: the car behind is responsible for avoiding,
  unless side by side.

## Prototype (scratchpad drv/proto.js, along.js)
Car-shaped box contact (the car's own length and width), a soft push
(6 Hz, light damping that builds with depth), bumpers that give back less
than they take (hysteresis: bounce ~0.1-0.2 of the closing speed), low
side friction (0.15: cars slide along each other), half a real car's
yaw response to an off-centre knock, never deeper than 30 cm.

| | now | prototype |
|---|---|---|
| rear-end 8 m/s: overlap / worst frame | 85 cm / 31 g | 18-20 cm / 12 g |
| rear-end 3 m/s | 85 cm / 13 g | 7 cm / 5 g |
| side-swipe overlap | 95 cm | 2-4 cm |
| nose into rear corner | 114 cm, no contact | 6-7 cm, a real bump |
| 10-car race, deepest overlap | 174 cm | 15 cm |

Every car still finishes (no one put back). Rivals leaving room
alongside: mixed in a scripted test (fewer touches in one case, more
light 3 cm touches in another): needs its own tuning round.

## Owner's answers (Dec 1)
All four contact items (real-sized shape, soft bumpers, knocks turn the
car, thud and shake); **equal weights** (your car reacts by its real
weight, no advantage); **rivals leave room alongside: now**, with this fix.

## Plan (approved)
1. Real-sized contact shape (each car's own length and width).
2. Soft bumpers: the push over ~80-100 ms, little bounce, cars slide
   along each other's sides.
3. Knocks turn the car a little (half a real car's response) instead of
   freezing its rotation.
4. Your car in contact: its real weight (owner: equal).
5. A thud scaled to the hit, and a small camera shake on big hits.
6. Rivals leave room for a car alongside (owner: now).

Where: `drive.js` (`D.collide`, `D.traffic` for 6), `drive3d.js` (sound,
shake). Saves: nothing changes. Rival snapshot (drag sim): untouched.
Rewind: the contact state is part of the car state already.

## Build notes (Dec 1)
- `drive.js` `D.collide`: each car a box (`P.len` x `P.width`); overlap and
  push direction by the separating axes (`boxSat`); the contact point is
  the corners inside the other car (else halfway). Push: `D.BUMP` (6 Hz
  spring on the effective mass at the contact point, damping ratio 0.2
  built up over the first 5 cm, 0.2 of the spring on the way out =
  bounce ~0.1, side friction 0.15, yaw response 0.5, 30 cm cap). The old
  `r *= 0.85` is gone. `st.bump` (0-1, ~10 g = 1) for the sound and shake.
  `D.carsOverlap(A, B)` for tests.
- `D.recover` sets `st.ghost = 1`: a car put back passes through others
  until it's been clear of them for a second (no shove off a car it
  landed on).
- `D.traffic`: (a) every rival's lane is kept on the road (a lane is
  kept beside the racing line, which swings to the edge through fast
  corners: a passing lane 3.3 m beside it ran off the road; found in
  testing, a bug since step 2); (b) `room4`: a car alongside (bodies
  overlapping lengthwise) bounds the rival's lane to its own side with
  0.5 m between bodies; squeezed against the edge and not ahead: it
  holds 1.5 m/s under that car's speed. `D.ROOM` (on) and
  `cars[i].yields === false` exist for tests.
- `drive3d.js` `place()`: a thud (filtered noise via `A.burst`, louder
  and lower the harder the hit, a clack above 3 g) on a new hit or a
  harder one, not while rubbing; a camera shake above ~2.5 g, decaying
  in ~0.1 s; none while rewinding or paused.

**Tests (scratchpad drv/)**: t20 (scenarios), t23 (bumper pulse), t24
(AI races), t26 (you starting last in a quick car that never gives way),
web12c (contact in the browser: thuds, screenshots, a full race paid),
web3 (test drive), web11 (entry, retire, reloads), rival snapshot
identical.

| | before | after |
|---|---|---|
| rear-end 8 m/s: overlap / worst frame | 85 cm / 31 g | 19 cm / 12 g |
| rear-end 3 m/s | 85 cm / 13 g | 7-8 cm / 5 g |
| bounce | 0.25 in one step | ~0.1 over ~80 ms + a slow part |
| side-swipe / leaning overlap | 95 / 183 cm | 7 / 4 cm |
| re-hits within 50 ms | up to 1 | 0 |
| jumbled 10-car race: time touching | 160 car-pair s | 54 (95 without room) |
| you passing the field (6 races): time touching you | - | 62 s with room, 146 s without |
| worst bump you feel in a race | 16-27 g | 4-7 g |

## Round 2 (Dec 1-2, built)
Owner, playing 4a: "Our collision is also still not right." Asked what
feels wrong (rivals driving into you, bouncy hits, a touch spinning you,
cars sinking into each other): **"Cars sink into each other"** (Dec 2).

**Measured (Dec 2, scratchpad drv/web45.js, proto2.js):**
- The 3D bodies match their contact boxes (within 2 cm; the wheels stick
  out 1-2 cm). So the sinking is the soft bumper itself: the push builds
  up as the cars dig in, so they overlap before it stops them: 19 cm in
  an 8 m/s (18 mph) rear-end, 8 cm at 3 m/s, 7 cm in a side-swipe, 12 cm
  on a rear-corner hit, 13 cm light car into heavy, up to 15 cm in packed
  races (round 1).
- Prototypes on round 1's scenarios (overlap of the bodies / worst jolt):

| | now | push starts 8 cm early | 12 cm early | hard stop at 3 cm | stiffer (10 Hz) |
|---|---|---|---|---|---|
| rear-end 8 m/s | 19 cm / 0.62 | 1 cm / 0.56 | 0 / 0.56 | 3 cm / 0.33 + 15 mm shoves | 12 cm / 0.87 |
| rear-end 3 m/s | 8 / 0.21 | 0 / 0.24 | 0 / 0.24 | 3 / 0.20 | 5 / 0.41 |
| side-swipe | 7 / 0.15 | 0 / 0.14 | 0 / 0.14 | 3 / 0.11 | 3 / 0.24 |
| rear-corner hit | 12 / 0.36 | 0 / 0.36 | 0 / 0.36 | 3 / 0.29 | 7 / 0.64 |
| light into heavy | 13 / 0.63 | 0 / 0.63 | 0 / 0.63 | 3 / 0.47 | 8 / 1.11 |

(jolt: the biggest one-step speed change, m/s.) **Starting the push 12 cm
before the bodies touch** (what physics engines call a contact offset:
PhysX starts contacts before shapes touch) keeps the soft feel and the
bodies never overlap; cars resting against each other sit up to ~10 cm
apart. A hard stop shoves the cars apart in 15 mm steps (visible
jitter); stiffer bumpers hit harder and still sink 12 cm.

Research: PhysX `contactOffset` / `restOffset` (contacts start before the
shapes touch; they come to rest at the rest offset), Unity's
`defaultContactOffset` (the same), Box2D's linear slop (a small allowed
overlap, 0.5 cm) and position correction (which "artificially affects the
momentum... false bounce").
Sources: nvidia-omniverse.github.io/PhysX/physx/5.4.0/docs/AdvancedCollisionDetection.html,
docs.unity3d.com/ScriptReference/Physics-defaultContactOffset.html,
pybullet.org/Bullet/phpBB3/viewtopic.php?p=6202 (position correction).

**Owner's choice (Dec 2): "Hard stop at 3 cm"** (offered: push starts
12 cm early (recommended), hard stop at 3 cm, push starts 8 cm early).

**Build notes (Dec 2):** one number: `D.BUMP.maxPen` 0.3 → 0.03
(`www/js/drive.js`, the contact comment updated). The soft bumper is
unchanged; past 3 cm of overlap the cars are put straight back to 3 cm,
split by weight (the lighter car moves more). Walls, track limits and
the rivals' room are untouched. Help text ("Bumping is allowed and does
no damage") still holds.

Tests (scratchpad drv/t20, t24e, t26; before → after):
- Round 1's scenarios: overlap 19/8/7/4/12/13 cm → 3 cm in all; worst
  one-step jolt 0.62/0.21/0.15/0.10/0.36/0.63 → 0.33/0.20/0.11/0.08/0.29/0.47
  m/s; position shoves up to 15-16 mm per physics step (240 a second) in
  the hardest rear-ends, 2-10 mm otherwise. Speeds after the hits the
  same; heading changes the same within 0.4°.
- Packed 9-car races: deepest overlap Pixel Raceway 9 → 3 cm, downtown
  23 → 3 cm; nobody put back, nobody stuck; lap times on target (each
  rival's laps within the usual race-to-race spread).
- 10-car race with you starting last: P2 both ways, deepest touch with
  you 9 → 3 cm, worst bump you feel 5.7 → 3.5 g.
- Rival snapshot identical; browser races (contact thuds, results,
  rewind, rentals, series, team races) run clean.
- Watch for: the 15 mm shoves showing as a shimmer when two cars lean
  hard on each other. If the tester sees it, the 12 cm early push is the
  fallback (prototype in proto2.js).

## Sources
- saemobilus.sae.org (SAE 2001 bumper-to-bumper restitution and
  duration; 931842 "Vehicle Restitution Response in Low Velocity
  Collisions"; 2002-01-0540 low-speed collinear impact severity)
- box2d.org/files/ErinCatto_SoftConstraints_GDC2011.pdf
- gameaipro.com/GameAIPro/GameAIPro_Chapter38_An_Architecture_Overview_for_AI_in_Racing_Games.pdf
- mariowiki.com/Kart (heavier karts knock lighter ones further)
- github.com/choijunhuk/arcade-kart-racer/pull/41 (response once per
  contact, separation every tick)
- arxiv.org/pdf/2402.09548 (avoidance responsibility: the trailing car)
