# Drag and circuit setups (two sets per car)

**Status (Dec 3):** the owner picked option 2, "two setups per car" ("Go
with 2"); plan approved Dec 3; built and shipped Dec 3.

## The owner's words
- Dec 3: "How do we feel about adding a tab to select between circuit and
  drag parts for applicable parts, suspension, tires etc?" Then, offered a
  shop filter (1) or two setups per car (2): "Go with 2."

## What the game has now
- Every part option is tagged drag, circuit or shared (`DR.PART_DISC` in
  `parts.js`); the tag decides which career opens it and the lock tag.
- **A car has one set of parts.** The circuit uses the same parts as the
  strip; only the tune differs (the circuit tune `inst.ctune`, overlaid by
  `T.circuitCar(inst)` in `team.js`, which every circuit race, rating and
  lap goes through). Drag radials fitted for the strip stay on for the
  circuit races.
- Wheels & Tires (shop group `tires`): `wheels` (rear or all four),
  `fwheels` (fronts, when different), `rtires`, `ftires` ("Matching Tires
  All Round" puts the drive tire on all four), `brakes`. Tire height room
  per car and wide fenders limit what fits. Spare parts live on the shelf
  (`G.state.inv`); the pit at drag race days can swap spares in.
- Slots that sell both drag and circuit options: drive tires, front tires,
  springs, shocks, brakes, transmission. Circuit-only slots: anti-roll
  bars, aero, race cooling, dry sump. Drag-only: converter, transbrake,
  launch, wheelie bars, drag rear suspension and more.

## Research (Dec 3)
- **Wheels and tires are what dual-purpose cars swap.** Magazines and
  forums: a second set of wheels for the strip (drag radials, skinny
  fronts) or the track (track tires), swapped in the garage or at the
  track with a jack and a lug wrench; Tire Rack's track-day guide says the
  same for track tires. Some run one set of drag radials for both, with
  mixed results. (Dragzine "What To Look For In Wheels And Tires For
  Street/Strip Action"; Tire Rack "Track Day Tires 101"; Corvette Forum
  "track set up wheels tires".)
- **Anti-roll bars:** drag racers often disconnect the front bar at the
  strip (quick-disconnect end links exist for it) and reconnect it for a
  road course; the gain at the strip is small. (LS1Tech, Corvette Forum,
  Ford Muscle on Lakewood QwikLinks.)
- **Brakes:** drag brakes are light and work cool; road-race brakes are
  big and work hot. A car that does both usually keeps one brake setup
  (often the bigger one) or changes pads; swapping whole brake kits
  between events is rare (it's a real job). (Grassroots Motorsports,
  Dragzine, Strange Engineering.)
- **Springs and shocks:** swapped rarely; adjustable coilovers are reset
  instead (in the game that's the tune, and the circuit tune already
  exists).
- Sources:
  https://www.dragzine.com/?p=8071 ,
  https://www.tirerack.com/upgrade-garage/track-day-tires-101 ,
  https://www.corvetteforum.com/forums/c7-tech-performance/4031408-track-set-up-wheels-tires.html ,
  https://ls1tech.com/forums/drag-racing-tech/578208-front-sway-bar-quick-disconnects.html ,
  https://www.fordmuscle.com/?p=654710 ,
  https://grassrootsmotorsports.com/articles/difference-between-street-brakes-and-racing-brakes ,
  https://www.strangeengineering.net/ufaqs/whats-the-difference-between-street-drag-race-brakes/

## Owner's answers (Dec 3)
- **Which parts:** wheels and tires only (wheels, front wheels, drive
  tires, front tires). Brakes, suspension and aero stay one per car.
- **The swap:** a garage job (not automatic, not at the track).
- **New-build check:** no; the tester reloads the page.
- (Dec 3, the tester's phone showed class 1 as five sections with HU and
  BKT: a copy from before Build 3 kept by the browser. The site serves
  Build 4 (`14b8668`); Settings shows the build a copy is running.)

## Owner's answers to the plan (Dec 3)
- **The swap:** 30 minutes yourself, or the shop's $60 ("30 min / $60").
- **The wrong set on at entry:** offer the swap there.
- **The plan:** "Yes, build it".

## Build notes (built Dec 3)
- **`www/js/wheelsets.js`** (`DR.WSet` = WS), loaded after `firsttime.js`.
  `inst.wset = { on, off: { wheels, fwheels, rtires, ftires }, wear, psi }`:
  the set that's off the car (its parts, its tires' wear, its tire
  pressure). No `wset`: both sets are what's on (every car before this).
  `WS.exchange` swaps the sets in place (parts, wear, `tune.psi`, `on`), so
  the state is always a real car with one set on; `WS.with(inst, set, fn)`
  runs fn with a set on and swaps back; `WS.carWith(inst, set)` is a copy.
- **The circuit side** reads the circuit set: `T.circuitCar` is wrapped
  (ideal laps, ratings, class limits, Where you stand, races, the circuit
  tuner); the test lap view gets `WS.carWith(inst, 'circuit')`.
- **The race rule:** `T.enter` refuses a car whose drag set is on when the
  sets differ (every way in); the entry screen (`circuitui.js`) says so and
  offers the swap on Send (`WS.circuitFirst`, both cars of a team race);
  the Night Series round button too; Drive a lap and the test day
  (`DR.Drive.open`, `DR.Tuner.openCircuit`) offer it. Drag: `DR.Race.start`
  (every pass in your car: tests, career, street, Kings, tuner sessions),
  `DR.Race.raceDay` and `UI.loadUp` offer the drag set.
- **The swap** (`WS.offer`): "Swap them myself" puts the other set on and
  moves the clock 30 minutes, whenever (not held to the 8 PM rule for
  garage work: it's a jack and lug nuts); "The shop" queues the half-hour
  job and sends it (`DR.Work.toShop`): $60, in shop hours, the car away
  till it's done. A set that doesn't fit the car as it is now (tubs,
  fenders, brakes, ride height: `DR.wheelsTires` issues) can't go on.
- **The shop** (`UI.Parts` wrapped; `UI.partsSlot()` added in
  `garage.js`): in a wheel or tire slot, the bar "WHEELS & TIRES FOR ●
  Drag set | Circuit set" (● = on the car), "On the car." or "In the
  garage: what you fit goes on this set.", "Swap sets". With the other set
  picked, the screen and `G.installPart` / `G.removePart` /
  `G.partFitIssue` / `G.moveOver` run with that set on (every fit rule,
  the shelf, the job: as on the car). Packages fit the set on the car.
- **Build sheet:** "On the car: The drag set" and "In the garage: The
  circuit set: <tires> on <wheels>" when they differ.
- **Kept as they are:** car shows judge the wheels on the car; drag
  screens (power, weight, the Tune screen) show the car as it is.
- **Guide:** Wheels and tires (the two sets).
- **Tested:** `tools/tests/wsets/ws1.js` (model), `ws2.js` (screens).

## Plan (Dec 3: approved, built)
- **Two sets of wheels and tires per car:** the **drag set** and the
  **circuit set**, each its own wheels, front wheels, drive tires and
  front tires. One set is on the car; the other sits in the garage with
  the car (no shelf space; it goes with the car if it's sold).
- **Which set races:** drag races (career, street, Kings, tests, shows)
  need the drag set on; circuit races (career, open, team, series,
  endurance, test laps, Drive a lap) the circuit set. While the two sets
  are the same (every car until you fit something different) nothing
  needs swapping.
- **The swap is a garage job:** 30 minutes, done yourself (free, the
  clock moves) or by the shop ($60 at its rate), like any other job. A
  **Swap to the circuit set / drag set** button in Upgrade > Parts >
  Wheels & Tires and on the car's build sheet.
- **The wrong set on at entry:** the entry screen (a circuit race) or the
  load-up (a drag day) says so and offers the swap (question).
- **Fitting:** Wheels & Tires gets a **Drag set | Circuit set** switch at
  the top; buying or fitting a wheel or tire fits it to the set picked,
  the same job as now (1 hour). Tire height room and wide fenders check
  each set on its own.
- **Numbers per set:** the drag side (ET estimates, the dyno's slip, the
  drag tuner, the logbook) always reads the drag set; the circuit side
  (ideal lap, the class limits, Where you stand, the circuit tuner's test
  day, best laps) the circuit set, whichever is on.
- **Wear:** each set keeps its own tire wear.
- **Existing saves:** every car's circuit set starts as a copy of what's
  on it, the drag set on: nothing changes until you fit a circuit set.
- **Rivals and the street start:** unchanged.
- **Left out:** brakes, suspension, aero; swaps at the track; a check for
  new builds.
- **Reaches:** the shop, the garage's build sheet and work queue, the
  entry screen and load-up, `T.circuitCar` (the circuit side), the drag
  estimates, packages (fit to the set picked), spec races (your own car's
  circuit set), the pit's spare tires (the drag set), wear, selling a car,
  the Guide (Wheels and tires, the circuit career), saves.

## Sharing a part between the sets (Dec 6: owner's report; approved, built)
Owner (Dec 6): "our circuit/drag tire categories dont seem to allow me to
have the same set of 18 inch wheel on for both drag and circuit, they dont
show up under my circuit set without having to buy another pair. Same for
my 18 inch front tires i want to use to both."

**What happens now** (reproduced: Fox, circuit tires fitted to the circuit
set, then 18x8 front wheels to the drag set): once the sets differ
anywhere, a fit goes on the set picked only; the other set keeps what it
had, and the shop's list for it shows the 18s only for sale. Also a leak:
the part the fit replaces goes to the shelf while the other set still
holds a copy of it (the circuit set started as a copy of what was on), so
it can be sold and still be on the other set.

**The fix (plan):** a part can be on both sets: one part, one wear; it
stays on the car when the sets are swapped.
1. Upgrade > Parts, a wheel or tire slot: when the other set has a
   different part there, a block **ON YOUR DRAG SET** (or CIRCUIT SET) shows
   it with **Use on both sets**: no part to buy, fitted like any wheel or
   tire (1 h, yours or the shop's); the part this set had goes to the shelf.
2. The set bar says what's shared ("Shared: front wheels, front tires");
   the slot's card says "On both sets".
3. A new second set starts with every part shared (it's one set till you
   fit something different), so no free copies.
4. Fitting over a shared part: Q1. A shared wheel with a different tire on
   each set (or a shared tire on different wheels): Q2. Old saves: Q3.
5. The swap stays 30 min; the circuit side's numbers, the drag estimates,
   wear, the pit's spare tires, packages (the set on the car), selling a
   car, the Guide's Wheels and tires topic and the "?" all follow.
- **Rivals:** unchanged (no sets). **Left out:** a shorter swap when only
  one axle changes.

**Owner's picks (Dec 6): all three recommended:** ask each time (Both sets / Only this set); a shared wheel with a different tire on each set (or a shared tire on different wheels) is remounted at every swap, +1 h a pair (yours, or the shop at its rate); old saves: matching parts become one shared part (the wear of the one on the car).

**Build notes (Dec 6, built):**
- `wheelsets.js`: `inst.wset.share[cat]` = on both sets (`WS.shared`;
  no `wset` = everything is). Shared parts stay on the car in
  `WS.exchange` / `WS.carWith` (`put` skips them), `WS.differ` ignores
  them, `sync` keeps the other set's record equal. `WS.ensure` starts a
  new set with all four shared. `fitWrap` around `G.installPart` /
  `G.removePart`: on a shared slot `WS.fitTo` 'both' changes both,
  'one' (the default with no question: packages, the pit) only the set
  it's on and the old part goes back to the other set off the shelf
  (spent kept right); `WS.moving` (a part moved to another car) leaves
  both. `UI.fitAsk(inst, cats, go)`: the BOTH SETS? question (none when
  there's no second set and the car's set is picked). `WS.shareFrom` /
  `WS.useOnBoth`: the other set's part (and its tire or wheel when this
  set's wouldn't go with it), fitted like any wheel or tire (the job),
  no part to buy, this set's old one to the shelf. `WS.remounts` /
  `WS.swapHours` / `WS.remountLine`: +1 h a pair (`WS.REMOUNT`) in the
  swap yourself, the shop's quote and job, the offer's text. The shop:
  the ON YOUR DRAG SET block (`.wshare`) under the set bar, the bar's
  "On both sets: ..." line, the "?" card.
- `garage.js`: every fit button in a wheel or tire slot goes through
  `fitAsk` (Buy & Install, Install Yours, the shelf's Install, Remove,
  Move over, the wheel + tire chips). `circuitui.js`: the entry line
  says the real swap time. `game.js`: `wsShareV1` (old saves).
  `guide.js`: Wheels and tires, a line on sharing.
- Found: front wheels took 2 h to fit, the rears 1 h (`fwheels` wasn't
  in calendar.js HOURS). Owner (Dec 7): both 1 h; done.
- Tests: `tools/tests/wsets/ws3.js` (new), ws1 / ws2 updated (their cars
  share the wheels with different tires: the swap is 1 h 30 min, $170).

**Questions (sent Dec 6):**
- Q1 fitting a different part over a shared one: ask each time "Both sets /
  Only this set" (rec.); the set picked only (as now) and share it after
  with Use on both sets; or a third chip, "Both sets", in the switch.
- Q2 a tire sits on its wheel: a shared wheel with a different tire on each
  set means the tires are remounted at every swap, +1 h a pair (yours, or
  the shop at $110/h) (rec.); pairs only (a wheel shares with its tire,
  different tires need their own wheels, like a real drag pack); or no
  extra (the swap stays 30 min).
- Q3 old saves: parts the same on both sets become one shared part (rec.:
  ends the free copies; anyone who really bought the same part twice for
  the two sets would lose one); or they stay two copies.

## Open questions
- None (both answered Dec 3: 30 min / $60; offer the swap at entry).
