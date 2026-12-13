# How the AI launches on the street (Dec 13: research and plan; no code)

## Status
**Shipped Dec 13** (4a394dc; full test run clean, 79 lines; CI green web + Android; chat copy v211). Prototype measured (scratchpad `proto2/`,
probes `launch/*.js`).

## The owner's words
Dec 13: "Go ahead with [the street estimate's launch fix] ... Send me any
info you think I should know and any questions please."

## What's wrong (found Dec 12 night, measured Dec 13)
- **The launch is chosen on the prepped strip only.** A clutch car without a
  2-step: the AI drivers pick their launch rpm from short test runs on the
  prepped strip (`DR.aiLaunchRpm`). On a street or no-prep surface (less
  grip) they use those same revs. This covers rivals, your hired drag
  driver, and the estimate behind street matchups and the street start's
  fit.
- **And they never ease into the throttle.** With more torque than the
  street tire holds, the tires light up off the line. The driver only backs
  off once the spin is three times the tire's best slip, then holds 45%
  throttle while it recovers.
- **So an upgrade can read slower on the street.** AE86, street eighth
  (night):
  - stock 10.23;
  - cold air and cat-back 10.20;
  - shorty headers 10.28;
  - the flash 10.41 (a 60 ft of 2.46 against 2.26);
  - its quarter on the strip improves all the way (15.94 to 15.63).
- **Big street cars smoke the tires.** In the top two drag classes, the
  slower half of the street and no-prep fields lose 0.2 s to almost 2 s to
  wheelspin. Their real drivers would launch softer.

## What I measured
- **The launch rpm alone** (tested on the surface it races on): helps, but
  the AE86 still reads slower with headers and the flash (10.26 against
  10.20). The extra torque spins it at any revs.
- **Easing into the throttle as well** (a soft start: 40-85% throttle,
  full within half a second, only when the tires light up): each upgrade
  is quicker on the street:
  - AE86 10.23 / 10.20 / 10.18 / 10.13;
  - Camaro V6 10.06 / 10.04 / 10.02 / 9.91;
  - Fox 11.75 / 11.68 / 11.63 / 11.49.
- **Every car and rival build, before and after** (645 builds):
  - prepped strip: **no change at all**, so every rival's time, every drag
    rating and the rivals snapshot stay identical;
  - street eighth: 418 quicker (median 0.06 s, up to 1.9 s for big cars
    that used to smoke the tires), **none slower**;
  - no-prep eighth: 379 quicker (median 0.06 s, up to 1.35 s), none slower.
- **The career's street and no-prep fields** (each class and section, the
  20 regulars on that section's builds):
  - classes 1-3: the median moves 0.00-0.08 s; the quickest three
    within 0.1 s;
  - class 4: the median 0.0-0.1 s quicker;
  - **classes 5 and 6: the quickest three barely move (0.0-0.1 s), but the
    medians get 0.2-0.95 s quicker** (class 6 street, section 5: 7.08 to
    6.12). The back half of those fields used to smoke the tires and now
    runs near the leaders, so those events get harder.
- **Cost** (the first time a car runs on a street surface; cached after):
  - up to about 0.16 s per car on a desktop, probably 2-3 times that on a
    phone;
  - the street start's setup (16 cheap cars at the car pick): 0.7 s today,
    1.6 s after (desktop).

## The plan (proposed)
1. **The launch is tried on the surface the car races on** (street,
   no-prep). For a clutch car, the revs; for every car, if the tires light
   up, easing into the throttle. Whatever gets down the track quickest is
   kept, checked over the race's whole distance against today's launch, so
   no car is ever slower than before.
2. **The prepped strip is untouched:** every rival's strip time, every
   rating and the snapshot stay the same.
3. **The same driver everywhere:** rivals in street and no-prep races, your
   hired drag driver there, and the estimates (street matchups, the street
   start's fit) all launch this way. The shown times match the real runs.
4. **Your own launch is yours:** nothing changes when you drive.
5. **The cost is hidden:**
   - the street start's cars are worked out while Ray's builds and the car
     pick are up;
   - a street race works out its rivals' launches while the race loads.
6. **Tests:**
   - every car on the street is never slower than today;
   - a car never reads slower after an upgrade by more than a hundredth
     or two;
   - the prepped snapshot is identical;
   - the street start, street races, no-prep events and the hired driver
     on the street run.

**Not possible as first said: "rebuild the street rivals to keep their
times."** Rivals have no street times of their own. Each has one build per
section, made for its strip time, and it races both. Holding the street
fields as they are today would mean rivals that launch worse than they could
on purpose.

## Questions for the owner
1. The fix: launch revs and the soft start (recommended), or the launch
   revs only?
2. Classes 5 and 6's street and no-prep events get harder (the back half of
   the fields launches properly): accept it (realistic), or accept it and
   recheck it in the balance run-throughs?
3. The cost: as measured, hidden behind loading (recommended), or a lighter
   search (cheaper, a few hundredths of jitter)?

## Owner's answers (Dec 13)
1. **Launch revs and the soft start.**
2. **Accept the harder class 5-6 street and no-prep events, and recheck them
   in the balance run-throughs.**
3. **Hide the cost in loading.**

## Build notes (Dec 13)
- **`physics.js`:**
  - `DR.aiLaunch(S, run)` gives `{ rpm, cap, ramp }`. The prepped strip
    keeps `DR.aiLaunchRpm`'s revs at full throttle (identical).
  - On a street or no-prep surface:
    - trials to 330 ft over a 400 rpm grid, given up once 0.5 s behind
      the best;
    - if the best spins past three times the tire's best slip, caps of
      0.8 / 0.6 / 0.4 ramping to full in 0.5 s, at the best revs and
      either side;
    - then the winner against the strip's launch, both over the race's
      distance at the estimate's step (1/400 s), the quicker kept.
  - Cached on the spec per surface, grip, tire temperature and distance.
  - The `Sim` keeps `gripIn` and `tireT0`.
  - `AIDriver.input` takes its launch from `DR.aiLaunch` (once per driver)
    and applies the cap.
  - `DR.STREET_LAUNCH = false` gives the old launch (the test compares).
- **Hiding the cost:**
  - `race.js` works out the opponent's and the hired driver's launches as
    the race loads;
  - `streetstart.js` `SS.warm()` does the cheap cars one per tick, from
    Ray's builds (`raybuilds.js`) and the car pick;
  - `ladder.js` `DR.Ladder.warm(ev)` does a street or no-prep event's field
    one per tick when its race day opens (`pit.js`).
- **Unchanged:**
  - the street matchups' estimates (`G.streetOpponents`) pass a grip, not
    a surface, so they work as before;
  - brackets (prepped), the rivals' strip times, the ratings;
  - your own launch.
- **Measured:**
  - the starters' chains: none slower than before; the Neon's cold air and
    cat-back 0.025 s behind its (now quicker) stock;
  - the sample of rival builds: about half quicker on the street and
    no-prep, none slower, the prepped quarter identical;
  - one search on a class 6 car about 0.19 s (desktop).
- **Test:** `tools/tests/refine/streetlaunch.js` (in both suites). Full run clean (79 lines), the rivals snapshot identical.
