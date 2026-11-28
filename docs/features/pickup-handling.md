# Pickups' circuit handling

Status: **research** (owner, Nov 28: "Research, then plan a fix"). No code
before a written plan and the owner's yes.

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

## Plan (to write after the research)
Likely shape: each truck's `hc` set so its skidpad in the game matches the
road tests, calibrated against the reference cars (`hc` only touches
cornering: drag times, the rival snapshot's drag ETs and the drag side
don't move; the trucks' circuit pace and class eligibility do, rival
circuit fields that use them too). Questions for the owner with the plan.
