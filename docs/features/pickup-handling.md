# Pickups' circuit handling

Status: **grip shipped; factory tires built** (owner's yes Nov 28; rivals
kept near their times with a part each), regression running, then ship.

## The problem (from the circuit debug run, `debug-circuit.md` finding 2)
The pickups corner like sports cars on the circuits. The Lightning
(2,200 kg) laps Pixel Raceway in 99.9 s, with a Corvette C5 (99.1) and an
M3 (99.3); the 3,300 kg Ram (103.4) beats an S2000 (105.1) and a Miata
(109.4), and through the Canyon's switchbacks (92.0 vs 96.0 and 98.1). The
diesel is even "too quick for Club".

Cause in the game: the Lightning and the Ram both have the factory tire
`st_305` (Performance 305/30R20, Street, lat 1.06, the grippiest street
tire; an S2000's st_225 is 0.90, a Miata's st_195 0.84); the C1500 has
st_255 (lat 1.00). The lap model (`circuit.js` `DR.handling`) has no weight
or centre-of-gravity penalty; a car's `hc` (handling factor, else by era)
is the hook, and the trucks have none.

## The trucks in the game
- `hauler`: Chevrolet C1500, "1988-98 Chevrolet C1500 regular cab
  (GMT400)", RWD, 2,150 kg, factory st_255.
- `lightning`: Ford F-150 Lightning, "1999-04 Ford F-150 SVT Lightning",
  RWD, 2,200 kg, factory st_305.
- `diesel`: Ram 2500 Cummins, "2010-18 Ram 2500 Cummins 6.7 crew cab",
  4x4 (AWD in the game), 3,300 kg, factory st_305.

## Research so far (Nov 28)
- SVT Lightning: 0.81 g on the skidpad, attributed to Car and Driver's
  January 1999 cover test (EDC Tips,
  https://www.edctips.com/592407/5700-mile-1999-ford-f-150-svt-lightning-is-the-supercharged-but-pricey-work-truck-of-your-dreams/);
  0.85 g on a 100 ft skidpad for a 2000 (Racing World review,
  https://www.oocities.org/racingworld2002/articles/cars/lightning2000.htm).
  Factory tire 295/45ZR18 Goodyear Eagle F1 GS (to confirm). MotorWeek's
  1999 test: no skidpad figure
  (https://motorweek.org/road_tests/1999_ford_svt_lightning/).
- Ram 2500 Cummins: no 2010-18 skidpad figure found yet. Ram Power Wagon
  diesel (2027) 0.69 / 0.71 / 0.79 g by tire on a 200 ft skidpad (Edmunds,
  https://www.edmunds.com/car-news/2027-ram-power-wagon-diesel-tested.html);
  a 2017 Ram 2500 6.4 L gas 0.74 g (Car and Driver via Yahoo,
  https://news.yahoo.com/2017-ram-2500-hd-6-222000520.html). Factory tires
  LT265/70R17 / LT275/70R18 all-season (to confirm).
- C1500 (GMT400): no skidpad figure found yet; Consumer Guide calls the
  454 SS the best-handling full-size pickup of its time, no figures
  (https://consumerguide.com/used/1990-98-chevrolet-ck-pickup/).
- More (second search round): a Ram 2500 Power Wagon diesel 0.67 g on
  Car and Driver's 300 ft skidpad (EDC Tips repost,
  https://www.edctips.com/581811/ram-2500-power-wagon-diesel-tested-they-said-it-couldnt-be-done/);
  a magazine comparison (reprinted on a forum, magazine unconfirmed): the
  C1500 454 SS 0.78 g, the first Lightning 0.84 g
  (https://www.gminsidenews.com/threads/1990-93-chevrolet-c1500-454ss.294069/);
  a plain C1500 (narrower tires, softer springs than the SS) would be lower.
- Reference cars (forum-quoted magazine figures, rough): S2000 0.88-0.90 g,
  NA Miata ~0.83 g (R&T), E46 M3 0.89 g (C&D)
  (https://www.s2ki.com/forums/s2000-talk-1/s2000-vs-e46-m3-handling-111737/,
  https://forum.miata.net/vb/showthread.php?t=272993); no C5 Corvette
  figure found yet.
- So far: Lightning ~0.81-0.85 g (~0.92-0.95 of an S2000), Ram 2500
  ~0.67-0.74 g (~0.75-0.83), C1500 ~0.72-0.76 g (estimate below the SS's
  0.78, ~0.82-0.85). In the game today all three corner above an S2000.
- Still to do: Car and Driver / Motor Trend archive tests for the Ram
  2500 (2010-18) and a 1990s C1500; the reference sports cars' skidpad
  figures (S2000, NA Miata, C5 Corvette, E46 M3) to calibrate the game's
  grip against.

## Decisions (owner, Nov 28)
- Each truck's cornering grip to its road tests: "Yes, to the road tests"
  (Lightning 0.83 g, Ram 2500 0.70 g, C1500 0.74 g).
- The factory tires: "Research real tires too": research each truck's
  real factory tire and propose them as a separate plan (drag times and
  rival trucks would move), no code before a yes.

## The game's own skidpad (calibration, Nov 28)
`DR.latLimit(DR.handling(car), 12.5 m/s).ay / g` (steady cornering, no
downforce), stock cars, against the road tests:
- Miata 0.842 (real ~0.83), S2000 0.834 (~0.89), M3 E46 0.941 (~0.89),
  Corvette C5 0.926, Fox 0.820: ordinary cars land within about ±0.06 g.
- Lightning 0.967 (real ~0.81-0.85), C1500 0.896 (~0.72-0.76, estimate),
  Ram 2500 0.983 (~0.67-0.74): the trucks are 0.14-0.27 g too high; the Ram
  has more grip than a Corvette.

## Plan (proposed Nov 28)
1. **Each truck's handling factor (`hc` in `data.js`)** set so its skidpad
   in the game matches the road tests: Lightning 0.83 g (hc ~0.815), Ram
   2500 0.70 g (~0.712), C1500 0.74 g (~0.768); fine-tuned to the targets.
   `hc` only touches cornering and braking on the circuits (the lap model):
   the drag side doesn't move (checked: stock ETs identical to the
   thousandth; the rival snapshot's drag ETs stay identical).
   With it, at Pixel Raceway: Lightning 104.8 s (was 99.9: between an
   S2000 105.1 and an M3 99.3; it has 380 hp), Ram 113.7 (was 103.4:
   slower than a Miata 109.4), C1500 115.4 (was 109.1); the Canyon: 95.9 /
   102.5 / 103.3 (were 90.6 / 92.0 / 96.8). All three can then enter Club
   (the Ram no longer "too quick for Club").
2. **The circuits' stock-lap tables** (`tracks.js`, `tracks2.js`: each car's
   stock lap per track, used to pick the cars in open-race and Night Series
   fields and to scale their pace by track): only the three trucks' entries
   updated to the new laps, so every other pick stays as it is. (The
   regulars' pools have no trucks; the open-race fields already skip the
   Ram and the C1500; the Lightning will turn up at slower paces.)
3. Help text: none mentions truck handling (to check when building).
**Left out:** the trucks' factory tires (the Lightning and the Ram on the
Performance 305/30R20, the C1500 a 255/40R18 in the spec: real ones are a
295/45ZR18, LT265/70R17 all-season, P235/75R15): changing them moves their
drag launches and times and rival trucks on the drag side: a separate
question. The sports cars' own calibration (S2000 a little low, M3 a little
high): parked.
**For existing saves:** a player's truck gets slower on circuits from the
update (its rating and class eligibility move; a Ram that was "too quick
for Club" can enter it).

## Build notes (Nov 28, the grip)
- `data.js`: `hc` on the trucks, found by bisection to the targets:
  Lightning 0.806 (skidpad 0.830 g), Ram 2500 0.681 (0.700 g), C1500
  0.758 (0.740 g). `circuit.js` `era()` reads it (the Miata already had
  one).
- `tracks.js` / `tracks2.js`: the three trucks' stock laps on all five
  tracks set to the new laps (Pixel: Lightning 105.23, Ram 115.30, C1500
  115.88; Airfield 82.92 / 91.64 / 93.69; Route 99 118.50 / 133.68 /
  137.04; Canyon 96.32 / 104.15 / 103.77; Downtown 85.58 / 93.17 / 93.84);
  every other car's entry unchanged.
- Checked: the laps match the tables; all three can enter Club (ratings
  1:45.23, 1:55.30, 1:55.88); drag ETs unchanged and the rival snapshot
  identical; no help text mentions truck handling.

## The factory tires: research (Nov 28, next plan)
**What the game has:** the right factory sizes for fitment (`DR.CAR_WT`:
Lightning 295/45R18 on 18x9.5, Ram LT265/70R17 on 17x8, C1500 235/75R15 on
15x7), but the compound, the radius used for the gearing and the name come
from the borrowed tire (`st_305` "Performance 305/30R20", r 0.346 m,
lat 1.06, mu 1.48; the C1500 `st_255`, r 0.330, lat 1.00, mu 1.42).
**The real ones:**
- Lightning: P295/45ZR18 (Mavis,
  https://www.mavis.com/vehicle/ford/f-150/1999/lightning/; Goodyear,
  https://www.goodyear.com/en-us/vehicles/Ford/F~-150/1999/Lightning), a
  performance tire (the Eagle F1 is anecdotal); radius ~0.361 m.
- Ram 2500 crew cab: LT265/70R17 (2010 SLT) or LT275/70R18 (2013-18)
  (Big O, https://www.bigotires.com/tires/by-vehicle/dodge/ram-2500/2010/st;
  iSeeCars,
  https://www.iseecars.com/car/2017-ram-ram_pickup_2500-tire-size), an
  all-season light-truck tire; radius ~0.401 m (LT265/70R17).
- C1500 regular cab: P225/75R15 (P235/75R15 on the diesel and heavier
  GVWR) (Goodyear,
  https://www.goodyear.com/en-us/vehicles/Chevrolet/C1500/1994/Regular-Cab),
  an all-season; radius ~0.367 m (235/75R15).
**Drag times, real vs the game now:** Ram 2500 (2019) 0-60 7.2 s, 15.6 s @
89 mph (Car and Driver via Yahoo,
https://autos.yahoo.com/2019-ram-2500-3500-deliver-132500312.html; a 2017
Laramie 8.3 s to 60, Cars.com) vs the game 16.03; a 1994 C/K 1500 ext cab
9.5 s to 60, 17.0 s @ 77.5 (0-60specs,
https://www.0-60specs.com/index.php/chevrolet/ck-series-0-60-times) vs the
game's C1500 16.63; the 1999 Lightning 5.8 s, 14.3 s @ 99 (MotorWeek) vs
the game 13.97 (380 hp, the 2001-04 truck). So the drag side is about right
today, partly because the short borrowed radius gears the trucks short.
**What a swap would do (to work out for the plan):** each truck's own
tire (new entries: compound, radius, weight); the taller radius gears it
taller (the Ram's ~16%), the all-season compound launches softer; the
handling factor re-derived so the skidpads stay at the road tests; the
drag times checked against the real ones; rival trucks on the drag side
(the roster) would move.

## The factory tires: draft plan (Nov 28, for the owner's yes)
Worked out in the page (candidate entries, not game code):
1. **Each truck gets its own factory tire** (new `DR.TIRES` entries, the
   size already in `DR.CAR_WT`):
   - Lightning: "Performance 295/45ZR18": lat 1.00, mu 1.42, radius 0.361 m,
     24 kg (like today's st_255 performance compound).
   - Ram 2500: "All-season LT265/70R17": lat 0.80, mu 1.20, radius 0.401 m,
     25 kg, 50 psi.
   - C1500: "All-season P235/75R15": lat 0.82, mu 1.22, radius 0.367 m,
     17 kg.
2. **The handling factor re-derived** so the skidpads stay at the road
   tests (0.83 / 0.70 / 0.74 g): hc 0.854 / 0.908 / 0.925 (the tire now
   carries part of the lower grip; the chassis the rest). Circuit laps
   barely move from today's: Pixel 105.5 / 115.5 / 116.5.
3. **Drag times (stock):** Lightning 13.97 → 14.06 (real 13.9-14.3), Ram
   16.03 → 16.16 (a 2010s truck ~16.0; the 2019 one 15.6), C1500 16.63 →
   16.80 (real ~17.0). Small, all toward or within the real ranges.
4. **Rivals on the drag side that move** (their factory tires): Candy's
   C1500 (class 1), Kendra's Lightning (class 2), Priya's Ram (class 2, two
   builds), Hector's Lightning (class 3, first build) and one rival C1500
   in the old set: ~+0.1-0.2 s each. Every other truck build already runs
   bought tires (slicks, drag radials) and doesn't move.
5. Players' trucks on factory tires get the same changes (shop: the factory
   tire's name shows right; the tire shop and packages size from the same
   fitment as now).
**Owner's answers (Nov 28):** "Yes, swap them"; rivals: "Re-tune to keep
their times", then (gearing can't: every build is already on its best gear,
the time goes on the softer rubber's launch grip) "Give them a part
instead".

## Build notes (Nov 28, the factory tires)
- `data.js`: three factory-only tires in the size block (not in
  `DR.TIRE_SHOP`): `pf_295` Performance 295/45ZR18 (lat 1.00, mu 1.42,
  r 0.361, 24 kg, $900), `lt_265` All-season LT265/70R17 (0.80, 1.20, r
  0.401, 25 kg, 50 psi, $600), `as_235` All-season P235/75R15 (0.82, 1.22,
  r 0.367, 17 kg, $300); the trucks' `tire` set to them; `hc` re-derived:
  Lightning 0.854, Ram 0.908, C1500 0.925 (skidpads 0.830 / 0.700 / 0.740).
- `tracks.js` / `tracks2.js`: the trucks' stock laps again (Pixel 105.46 /
  115.46 / 116.46 ...).
- `game.js` `truckTiresV1` (in `G.CONVERTED`): a truck's spare set on the
  trailer still on its own wheels with the old factory id (st_305 / st_255)
  becomes the new factory set; a bought 305/30R20 on 20 in wheels stays.
- Stock drag times: Lightning 13.965 → 14.055, Ram 16.025 → 16.1625,
  C1500 16.625 → 16.800.
- **Rivals:** 47 rival truck builds moved (the six on factory rear tires by
  0.1-0.2 s, the rest 0.002-0.02 s through their front factory tires).
  Each got the small upgrade that lands nearest its old ET (searched: one,
  two or three bolt-ons from air filter, battery, weight, exhaust, intake,
  headers, throttle, pulleys, ignition, ECU, fuel pump, injectors,
  intercooler, then a wider list for four; no tire swaps): 39 + 4 builds a
  part; 9 left (no part brought them closer). Result against the old
  snapshot: 17 exact, 23 within 0.0025 s, 5 within 0.005, 2 within 0.0075
  (largest: Hector's class-3 Lightning top build and the old-set C1500,
  +0.0075). Every non-truck line of the rival snapshot identical. The
  roster's stored section ETs (rounded to 0.01) left as they are.
- Checked: the garage and shop show each truck's real factory tire (the
  stock option "Factory Tires LT265/70R17" etc.), none of the three for
  sale, a new set's price, the spare-set conversion (and a bought set and a
  non-truck's set untouched), new games start converted.
