# Debug run, circuit side (Nov 28)

Status: **owner's answers (Nov 28): ship the two fixes and the tire-wear lines (built, below); the pickups: research, then a plan for a yes (`docs/features/pickup-handling.md`).** The owner asked for
"the same bug fix pass but for the circuit side". As on the drag side:
small bugs get fixed; anything that changes money, balance or a rule goes to
the owner first as a question.

## What it covers
The circuit ladder's three builds and what they touched:
- **C1:** classes and their limits, five sections x (Sprint, Spec,
  Endurance, Night), the Championship, the twelve regulars a class, purses,
  unlocks by first section win, `c.cl` state, the tire-wear rating fix
  (`T.freshCar`), couch rent by `G.cbest`, the schedule slots (`cnight`).
- **C2:** spec events (rent at 1.5x the win, or own built to the spec),
  `CL.specCheck`, the M3's 265 hp cap (`inst.tune.capHp`), rental damage,
  licenses (school $495, novice permit, full license), 2 of 3, the new
  track tires (`tr_205`, `tr_305`).
- **C3:** endurance (3x laps, 1.5x purse, two drivers, one stop by fuel,
  the mechanic's save), 3 of 4, the Circuit King (`CK`, the 911 GT racer,
  $120,000, `G.awardCar`).
- Around them: open races, team races and invitations, the Night Series,
  the Circuit King title, the circuit career's unlocks for the drag side.

## Plan
1. Every existing circuit test on the current tree (`c1a`, `c1ui`, `c1old`,
   `c2a`, `c2ui`, `c2old`, `c3a`, `c3ui`, `c3old`), plus the drag regression
   (circuit code touches team.js, schedule.js, screens.js).
2. A circuit career soak, calendar off: whole careers through the real
   engine (enter, race, finish), class 1 to 6 and the Circuit King, random
   results, rentals and own cars, licenses, endurance with stops;
   invariants after every race (money, sections, unlocks never taken away,
   licenses, driver availability, the field) and save / load round trips.
3. Calendar on: race weekends by the clock (Sprint, Spec, Endurance, Night,
   the school), conflicts (a driver at the school, two endurance drivers, a
   car at the track, drag and circuit on the same day).
4. Screens (phone and wide) at a mid-career save: the road, entry cards,
   the spec rules, endurance entry, watching, results, Team, This Week.
5. Edge cases: no money, a rental bent, the M3 cap in and out of a Spec
   race, a car too quick for a class, old saves from each build, rivals
   (the snapshot).
6. The physics the circuit uses (lap times, wear, fuel) for odd cars:
   diesel, rotary, carbs, nitrous, AWD, FWD.

## Findings
1. **Bug (saves, every new game): the first reload converted the new
   player's cars as if they were an old save.** Found by the circuit soak:
   a Spec Miata built to the rules (the 205/50R15 track tire all round) lost
   its front wheels and tires after a save / load and was no longer to spec.
   Cause: `G.load` runs a dozen one-time conversions for older saves
   (`carbV2`, `tubeV2`, `vbV2`, `turboV2`, `dieselV2`, `dieselV3`,
   `wheelsV1`, `wheelsV2`, `raceCarV1`, `fwdPartsV1`, `tcV2`, `simDefault2`),
   each marking itself done, but a new game never had them marked, so the
   first reload of every new game (the next app launch) ran them all on
   today's parts. Measured on a first-session garage: the Spec Miata's front
   wheels and track tires deleted; a Fox's tire package: beadlock wheels
   swapped for drag wheels, front runners and front wheels deleted (nothing
   to the shelf: bought parts gone); an automatic's shifter deleted and a
   valve body added; a TBI Chevelle given a fuel pump; traction control
   switched back on; sim mode switched off. Existing saves already went
   through it once (their first reload), so nothing more happens to them.
   **Fix (prepared, `game.js`):** `G.newGame` marks them all done
   (`G.CONVERTED`, the list to add a new conversion to); not in `G.defaults`,
   because `G.load` fills an old save's missing keys from the defaults
   before converting. Tested: the same first reload leaves every car as it
   was; an old save (old front runners, old wheels, an old shifter) still
   converts as before.
2. **Question (circuit physics): pickups corner like sports cars.** Lap
   times for every car on all five circuits (stock, built, nitrous) are all
   sane numbers, but the pickups are far too quick round corners: the
   Lightning (2,200 kg) laps Pixel Raceway in 99.9 s, with a Corvette C5
   (99.1) and an M3 (99.3); the 3,300 kg diesel pickup (103.4) beats an
   S2000 (105.1) and a Miata (109.4), and through the canyon's switchbacks
   (92.0 vs 96.0 and 98.1). Cause: both ride on the factory tire
   `st_305` (Performance 305/30R20, the grippiest street tire, lat 1.06),
   and the lap model has no weight or centre-of-gravity penalty (a car's
   `hc` handling factor exists, but the trucks have none). Road tests put a
   heavy pickup near 0.70-0.80 g on the skidpad, a sports car near 0.90.
   Sources found so far: a 2000 SVT Lightning 0.85 g on a 100 ft skidpad
   (Racing World review,
   https://www.oocities.org/racingworld2002/articles/cars/lightning2000.htm);
   a Ram 2500 Power Wagon diesel 0.69 / 0.71 / 0.79 g by tire (Edmunds,
   https://www.edmunds.com/car-news/2027-ram-power-wagon-diesel-tested.html);
   a 2017 Ram 2500 6.4 L 0.74 g (Car and Driver via Yahoo,
   https://news.yahoo.com/2017-ram-2500-hd-6-222000520.html). No 2004
   Lightning or Cummins-specific skidpad figure found yet. In the game the
   trucks' tire grip (1.06) is 18% above an S2000's (0.90).
   Side effect: the diesel pickup is "too quick for Club". A fix is data
   (the trucks' `hc` and/or their factory tires): needs research (the
   trucks' real tires and skidpad figures) and the
   owner's yes; rivals' trucks would move too.
3. **Bug: a car at the circuit could be entered for a drag event.** The
   circuit's Sunday race day and the Sunday bracket day overlap (Saturday's
   Night race and the No-Prep night too). With the car away, the drag event
   card still offered "Enter": the race day took the entry and the week,
   then the lanes refused the car ("at the track") and the calls went by.
   **Fix (prepared):** `team.js`: `G.carIssue` says where the car is (the
   card shows it and won't enter), `DR.Ladder.enter` refuses a new entry;
   `schedule.js`: This Week's line says it too, with a Watch button (it
   offered "Upgrade"). A run already under way can still continue.
4. **Built (owner's yes): tire wear on the circuit side.** Was: Worn drive tires cost a lot on a circuit (a stock S2000 on Pixel
   Raceway: new 1:45.1; half worn 1:48.0; three-quarters 1:50.9; worn out
   1:54.7), and a Sprint wears about 3.5% (an endurance race more). The
   garage and the drag slip show it ("Drive tires 62%"), but the circuit
   entry and the circuit result don't; the result only says how much the
   tires went off during the race. Proposal: the entry's car row and the
   result say the wear and what it costs a lap ("Tires 62% worn: about
   +2 s a lap").
   **Built:** `team.js` `T.tireWear(inst, tid)` (the drive tires' wear and
   the lap with them less the car's rating on new ones, cached) and
   `T.tireWearText`; `circuitui.js`: the entry's summary under the cost
   (each car of a team race; "the first stint" when an endurance car takes
   new tires at the stop; from 50% in the warning colour with "New ones:
   Garage") and the result card ("Now: ..."). Nothing shown under 5% wear.
   Tested: a 62% worn S2000 at Pixel Raceway: "about +4.1 s a lap" on the
   entry, "Now: Tires 64% worn: about +4.3 s a lap" after a Club Sprint; new
   tires show nothing; no errors (phone).
- Test notes (not bugs): a hired driver's skills set above their
  potential drop back to it after a race (learning is capped at the
  potential; generated drivers never start above it); the mechanic gets a
  raise when he learns at an endurance entry, so the wage charged is the
  one before.

## Checked and fine
- Every existing circuit test on this tree (`c1a`, `c1ui`, `c2a`, `c2ui`,
  `c3a`, `c3ui`): clean. Rival snapshot identical.
- **Career soak, calendar off** (`scrcd/csoak1.js`): whole circuit careers,
  class 1 to 6 and the Circuit King, through the same entry calls as the
  entry screen (Sprint, Night, Championship; Spec rented and own built to
  the spec; Endurance with two drivers, a stop lap and tires), 2,300+ races
  a career: every entry cost exact (fee + wage(s) + the mechanic + the
  rental), every payout the purse for the position less the rental's bill,
  no class, section, win, unlock or car taken away, no race left running,
  rentals never in the garage, save / load round trips unchanged, the
  circuit screens rendered every 40 races. The Circuit King's car arrives
  (marked as theirs). A Club Championship in a stock S2000 with an 85
  driver: 10 wins in 10.
- **Four whole careers after the fixes** (seeds 1-3 with 90 drivers, one
  with 60 drivers): 2,244-2,314 races each, endurance 539-586, owned spec
  cars 180-206, rentals 366-388: no failures (the only flag each time: the
  mechanic's raise, see the test notes), the spec cars stay legal.
- **Drag regression on this tree** (`team.js`, `schedule.js`, `game.js`
  changed): `ltest`, `money`, `web1`-`web14`, `web3` x3, four drag career
  soaks, the calendar soak, the screen sweep, the real-race sweep (RX-7,
  Fox, diesel): all clean, no errors.
- **Calendar on** (`csoak2.js`, ten weekends, two seeds): Sunday events
  refused on a weekday, refused again while racing and for the rest of the
  week once run; races finish by the clock; an unlicensed rookie booked
  into the school (the next weekend when booked during one), can't race
  while there, comes out with a permit; a car at the circuit refused for
  drag (after fix 3).
- **Old saves:** a pre-circuit save (a race day running, a Night Series
  under way), a C1 save and a C2 save (licenses, sections), a C3 save (an
  endurance race and a rented spec race running): all load, finish their
  races and pay, no errors.
- **Lap times** for every car (stock, built, nitrous) on all five circuits:
  finite and positive; drag builds on slicks slower round a circuit than
  stock (right). Only the pickups look wrong (2).
- **Screens** (phone and wide, a mid-career save): the circuit road, an
  endurance entry, watching (lap, gaps), the result (the stop: 98.4 s for
  the driver change, 5.1 gal and new tires), Kings, Team, This Week, the
  garage. No errors.
