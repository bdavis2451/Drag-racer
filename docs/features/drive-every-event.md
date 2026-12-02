# Drivable circuits, step 4: drive every event type

Status: **approved Dec 1; 4a and 4b built and shipped Dec 1, 4c Dec 2: every career and open race can be driven.**
Part of the drivable circuit races (`docs/features/drivable-circuit.md`).

## What's drivable now, and what isn't
Drivable: the career's Sprints (Pixel Raceway) and Night races (the four
street circuits), and test laps at every track. Not yet (a greyed "coming
later" row on their entry screens): the Championships, Spec races,
Endurance races, the Circuit King; and outside the career, open class
races (Events > Circuit), the Night Series and team races (invites).

How they run today (`team.js`, `cspec.js`, `cendur.js`, `ccareer.js`):
- **Championship** (each class's finale): the class's nine best at Pixel
  Raceway, a Sprint's laps + 2; grid by one qualifying lap each.
- **Open class races**: any of the five tracks, 6 cars, class limit by
  ideal lap; prize money.
- **Night Series**: one car and driver all season against the same five
  rivals on the four street circuits, points 25-18-15-12-10-8.
- **Team races** (invites): two of your cars and drivers against two AI
  teams of two, every car scores, team points.
- **Spec races**: rent the series car (a fee; ~1 in 5 of your driver's
  mistakes bends it, 25% of the rental each) or your own car built to the
  spec rules.
- **Endurance** (3x a Sprint at Pixel Raceway): two of your drivers share
  your car, one stop (35 s pit lane and driver change + the fuel the
  second stint needs + 30 s for new tires, less your mechanic's
  hands); you pick who starts, the stop lap and new tires.
- **The Circuit King**: the GT Pro finale's reward race, endurance format
  at Pixel Raceway, two cars: yours against the King's 911.

## Research
- **Pit lane speed**: club enduros 35 mph (PCA enduro protocols, checked
  at the line), 40 mph at Sebring's club pits (an SCCA Central Florida
  enduro), 25 mph at SCCA Time Trials; games use ~60 km/h (37 mph).
- **Stops in games**: the F1 games put on the limiter automatically (with
  pit assist) and take over in the lane; Forza takes the steering and
  speed from the pit entry, which players dislike ("little control"); GT7's
  stop is ~50 s of waiting, players want a clear menu of what's being
  done. A LibreCorsa design: an automatic limiter inside the pit zone, a
  pit overlay showing the service's progress.
- **Driver swaps**: Le Mans Ultimate does swaps from the pit menu, the
  teammate takes over at the next stop; its asynchronous mode lets AI
  drive a teammate's stint "like an extension of mid-race saving".
- Club enduro rules (circuit ladder C3 research): a fuel stop at least
  5 minutes in some series, driver change alone no minimum (SCCA); our
  endurance races are short and keep their stop times.

## Plan (proposed), smallest first
**4a: the Sprint-format events** (same race code as now)
1. The Championship: drivable like a Sprint (grid by your best driven
   lap at Pixel Raceway, as the Sprints).
2. Open class races at all five tracks: drivable (6 cars).
3. The Night Series: pick You at the season's start and every round is
   yours to drive; points and standings as now.
4. Team races: you drive one car; your hired driver drives the other on
   track (an AI rival at their pace, in your team's colour); team points
   as now.

**4b: Spec races**
5. Your own car built to the spec: drivable (the car as it races there).
6. A rented series car: drivable; how damage works is a question (below).

**4c: Endurance and the Circuit King** (the big one)
7. A pit lane at Pixel Raceway: a lane beside the main straight, your box
   by the pit building, a 60 km/h limit in the lane.
8. The stop: how much you control is a question (below). A clear stop
   panel shows what's being done (driver change, fuel, tires) and counts
   down.
9. Your co-driver's stint: how it's run is a question (below).
10. The Circuit King: the same, two cars.

**Left out**: tire wear and fuel weight changing the car in 3D (the race
plan's times still include them), damage to your own car, pit-lane
speeding penalties (the limiter is automatic), flags and safety cars,
weather. **Saves**: nothing changes. **Rivals**: the drag rivals'
snapshot untouched; the 3D rivals drive with the current AI.

## Owner's answers (Dec 1)
- **4a, 4b, 4c in turn**, each to the tester when done.
- **Rental damage from your real hits** (a hard hit bends it: 25% of the
  rental each), and **rewinding past a hit takes the damage back** ("make
  sure rewind reverses the penalty if used appropriately").
- **Pit stops: press PIT, all automatic** (the car takes itself in at the
  next pit entry, stops, and comes back out).
- **Your co-driver's stint: fast-forward, watch or skip.**
- Not asked, as proposed: the Championship's grid by your best driven lap
  (like the Sprints); a team race's other car driven on track by your
  hired driver.

## Open questions (answered, kept for the record)
- Build order: 4a, 4b, 4c one at a time to the tester, or all at once?
- A rental bent by your real hits (a hard hit bends it: 25% of the rental
  each, as now), the old random roll, or no damage when you drive?
- The stop: you steer into the lane and the limiter and the stop are
  automatic, you drive out; or press PIT and the car does it all; or all
  manual?
- Your co-driver's stint: simulated in fast-forward (watch at 4x / 16x
  or skip to your stint); you drive both stints (no co-driver: the stop is
  fuel and tires); or watch them drive it at 1x?

## 4a build notes (Dec 1)
- `circuitui.js` `selfOk(ev, tid)`: no event (open races, the Night
  Series, team races) = any track with a 3D build; career events: Sprint,
  Night, Champ. "You" is picked first everywhere it's offered (a team race:
  you and your first free driver; `pick2` swaps). `selfPicked()` decides
  the button ("Drive the race ▶") and the entry. The Night Series card's
  button reads "Drive round N: track ▶" when the season is yours; the 3D
  view loads before the round is entered.
- `team.js`: `T.enter(..., { self })` for open races and team races;
  `T.nextRound` passes `self` when the season's driver is you; your grid
  slot from your best driven lap for the car you drive (a team race:
  either of your two); `T.selfResult` finds the car you drove by
  `drv === 'you'`; team races don't "teach" you (only hired drivers
  learn).
- `drive3d.js`: the car you drive is the field entry with `drv === 'you'`;
  your team-mate's car is an AI rival at their planned pace, in your
  team's colour.
- The "coming later" row: Spec ("comes next"), Endurance and the Circuit
  King ("after the Spec races").

**Tests (scratchpad drv/web30)**: an open race at Downtown by taps (You
picked first; won, $2,500), the Club Championship (7 laps; P6, "needed the
win"), a Night Series season by taps (round 1 driven and won: 25 points,
$2,500; the card then offers "Drive round 2: Route 99 Loop ▶"), a team
race (Danny drove the other car on track: P4 and P5, the team 3rd on 22
points; an earlier run P2 and P5, 2nd on 28); no errors.

## 4b build notes (Dec 1)
- `circuitui.js`: `selfOk` adds Spec races. The You row on a rental shows
  what a hard hit costs. Fixed on the way (an old display bug from C2):
  the rental was picked by default but its row only lit up after a tap;
  the default is now picked before the rows are drawn.
- `cspec.js`: driving a rental yourself skips the random roll of a hired
  driver's mistakes; `r.rent.dmg` is set from your hits at the finish and
  billed by `G.cupFinish` as before (25% of the rental each).
- `drive3d.js`: your own car in a Spec race is `CL.specRaceCar` (the
  series' power cap); a rental is `r.rentInst`. A hard hit (the bump from
  a wall or another car at ~8 g, `RENT_HARD` 0.8; scrapes and rubbing
  don't count, one count per hit) bends the rental: "Rental bent: −$110"
  flashes; the count is in every rewind snapshot, so rewinding past a hit
  takes it back ("Rewound: rental damage undone"); Restart clears it; the
  results show the bill.

**Also in this build (owner's yes): top-class rivals' pace.** `D.scaleCar`
now scales a rival's car consistently: grip and brakes x k^2, the gearing
stretched by k (before, a car scaled up hit its rev limiter short of the
speed its race needed), the engine's force x k^3, shifts k times quicker.
Rivals' laps vs their planned laps (scratchpad drv/t43, k 0.9-1.3, Pixel,
the freeway, downtown): most within ±1.5% (were +3 to +12% at k 1.2-1.3:
the Chevelle on the freeway +11.8% -> +0.3%); left: the 911 at k 1.3 (an
extreme the career doesn't field) +3-6%.

**Tests (scratchpad drv/web32)**: the Spec event card ("or drive it
yourself"), the entry by taps (the rental lit, You picked, the hit cost
shown), a rental race (a forced hard hit, rewound away: 0; another kept:
1; billed $110 at the finish with "bent the rental" in the history), your
own spec-built Miata raced (no rental, no bill); t24 10-car races with the
new scaling.

## 4c build notes (Dec 1-2)
- **Pit lane** (`drive.js` `D.pitLane`, `D.pitStart`, `D.pitStep`): Pixel
  Raceway, on the straight just after the start line (the road bends right
  just before it: a lane there jumped about on the bend), 324 m, 7.5 m out
  from the road edge, ten boxes. A car taking its stop is moved along a set
  path (no physics): the entry starts earlier the faster it arrives
  (braking ~0.75 g to 60 km/h), the box, 60 km/h out, up the exit ramp back
  to the racing line. The state is plain numbers in `st` (snapshots copy
  it); the car is a ghost to others while in it. Its time at the box is the
  stop's time less 13 s (the lane's extra driving, already in `T.PIT.base`).
  Drawn at Pixel Raceway (asphalt, a white line, yellow box lines; the
  garages moved along it).
- **Your stint and theirs** (`drive3d.js`): `en.who` from the field entry
  (`drv` / `drv2`); your co-driver drives your car on the autopilot, scaled
  to their planned lap (`base` / `base2`, now in the race's field). PIT (top
  buttons) arms the stop for the end of that lap; on your last lap but one
  it arms itself. Their stop (when they start) is on their planned lap. The
  stop panel shows the driver change, the fuel (worked out for the lap you
  actually stop, `stopTimes`), tires and a countdown. Their stint: a bar
  with 1x / 4x / 16x and Skip (to the flag, or to your stint); your pedals
  hidden. Rewind: your stint only (cleared at the stop).
- **Rivals' stops**: each on its planned lap, then its second driver's pace.
- **Entry** (`circuitui.js`): Endurance and the Circuit King drivable (at
  Pixel Raceway); You and your first licensed driver picked; Swap who
  starts; You counts as one of the two drivers.
- `team.js`: the field keeps `base` / `base2` for endurance cars; your
  co-driver starting qualifies for the car; the history names both of you
  ("You & Danny", "Danny & You").

**Tests (scratchpad drv/web33, web34; t50 the pit path)**: an Endurance race
by taps (you start, PIT after lap 3: "Driver change: Danny Ortiz takes over
• Fuel: 3.5 gal • tires stay on • 45.4 s", Danny's stint at 16x then
skipped, all nine rivals stopped on their planned laps, won: $450 and the
unlock); Danny starting (his stop on lap 8, you take over, pedals back);
the Circuit King (two cars) with the stop forced on the last lap but one.
Dec 2 (web34c, 6 laps, the King's stop moved to lap 3): forced stop at lap
5, the King stopped on his lap (199.8 s with the stop), "the King holds
on", no errors. Then merged with the racing-line and contact fixes and
re-run: the full regression (drag tests, soak, race day, c1a/c2a/c3a/c3ui),
the rival snapshot (identical), the contact tests (unchanged by 4c) and
web33/web34c.

## Sources
- pca.org 2014 PCA Club Racing ENDURO PROTOCOLS ; files.constantcontact.com
  (SCCA Central Florida enduro, Sebring club pits 40 mph) ;
  timetrials.scca.com Rules of the Track
- forums.forza.net (manual control of steering and speed limit in pit
  lanes) ; steamcommunity.com F1 2016 / F1 2017 pit limiter threads ;
  overtake.gg Guide for Pitstops ; github.com/librecorsa/librecorsa PR 183
- lemansultimate.com (driver swap and team races) ; traxion.gg (how to do
  a driver swap in Le Mans Ultimate) ; overtake.gg (LMU asynchronous mode)
- docs/features/circuit-ladder.md (C2 rentals, C3 endurance research)
