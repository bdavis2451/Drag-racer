# Big wheels and a full tire range

Status: **built Nov 28 (branch big-wheels), tested; shipping to the
tester.** Follow-ups in BACKLOG.

## Owner's decisions (Nov 28)
1. **All four tire groups go in:** street + 22/24 (14), track (7), drag
   radials incl. the 22 (5), radial slicks for big brakes (3).
2. **22 and 24 in wheels in cast and forged** (cast $1,000 / $1,400 a pair,
   forged $3,000 / $4,000).
3. **Height check on all tires** (not just 22/24): every tire on every wheel
   checked against the wheel wells' height; some old builds may be flagged.
   Needs: per-car (or per-body) room, what tubs / fender work add, how
   flagged builds are handled, front runners, lift kit question.
4. **Real wheel weights from 19 in up** (cars already on 19-21 in wheels get
   a few lb a corner heavier; rivals unchanged).
Second batch (Nov 28):
5. **Mini-tubs add about 2 in of tire height** (a mini-tubbed Fox takes a
   29.5x10.5 or a 295/65R15; 31 in and up needs Full Tubs).
6. **Packages: the biggest tire that fits in height too, and they may use
   the new 17-22 in drag radials and radial slicks.** Extreme adds Full
   Tubs where it needs them; package prices follow the parts.
7. **Add M/T's short runners 22.5x4.5-15 and 24x4.5-15** for small cars.
8. **Lift kit: the owner asks instead whether the adjustable suspension
   could raise the car** (coilovers already set ride height: Adjustable
   Coilovers -60/+30 mm, Drag Coilovers -60/+70 mm; Lowering Springs a
   fixed -30 mm). Physics already moves the CG (0.9 x the raise) and drag
   with ride height. Answer sent: yes, within the coilovers' range; each
   inch up gives about 2 in more tire height (the body rises with the
   axle, so a tire's top only gains its radius on the body). Open: does
   lowering take room away, and a cap on what raising gives.
Third batch (Nov 28):
9. **Raising with the coilovers gives tire room: each inch up about 2 in
   more tire height, at most 3 in more.**
10. **Lowering takes room away too (both ways):** Lowering Springs (-30
    mm) or coilovers set low; lowered drag cars on tall tires need raising
    back (flagged until then).
11. **Car show: no change** (stars stay by wheel style).
12. **275 classes: street tires 275 wide or less count, and the 305/30R20
    comes out too.**
All items decided: build.

Found in the build, asked and decided (Nov 28):
13. **Packages skip the drop:** Full Car packages leave the lowering
    springs out when they'd cost the drive tire (the rule stays 2 in of tire
    per inch lowered for a player who lowers the car). Test: with them in,
    41 Street/Sport Full Car builds got no tire at all and e.g. the Viper
    Sport package went 9.35 -> 11.63 s.
14. **Old saves: fit the fix free, once:** a car whose tires are now too
    tall gets what fixes it at no cost (mini-tubs -> full tubs, coilovers
    raised, lowering springs back to stock onto the shelf). Test: 156 of the
    360 builds today's packages make would have been flagged.
15. **Add 195/50R15 street (Yokohama A052) and track (Toyo R888R)** for the
    Metro, Beetle and other small cars (they could buy one tire).
Data fix in the build: the Fox's rear room 28.0 -> 28.5 (owners run M/T's
275/60R15, 28.2 in, in stock wells; the 28 in limit is for slicks).

## Height check: research and first test (Nov 28)
**Real data (threads read in full by curl, scratchpad web/ht):**
- Fox Mustang, stock wells: **28 in is the limit** ("28" tall ... the limit
  for a non-tubbed Fox chassis"; 28x10.5 with hammered inner wells and
  rolled lips; 28x9 "fits perfect"); yellowbullet, corral.net, dfwstangs.
- Fox, mini-tubbed (Auto Chassis Weld tubs): 29.5x10.5W fits (some
  trimming at the front of the opening); a 295/65R15 (30.3 in) in one;
  "a 30 inch diameter tire requires cutting of the inner front portion of
  the wheel well"; a 325/50R15 (28.3) was one owner's max.
- First-gen Camaro: 28x10.5 tight on a 15x10; 29.5x10.5 needs mini-tubs,
  spring moves, trimming. Nova: 28x10.5 on an 8 in wheel fits stock.
- Tri-Five (Bel Air) with stock-style mini-tubs: "30 to 31 inch tall tire
  will fit"; 305/45R18 (29 in) leaves 5/8 in at the front corner. "Mini-
  tubbing is about making space for tire width not tire diameter - if you
  use a stock tub"; more diameter takes race tubs. Chassis Engineering
  wheel tubs take up to ~32 in (Drag Zine search summary; page blocked 403).
- Trucks: a stock K1500 tops out at 265/75R16 (31.6 in); 285/75R16 (32.8)
  after torsion keys; a lowered C1500 runs ~29 in (Performance Plus Tire).

**Test of a draft rule** (scrcd/q_ht.js, out/ht_audit.txt): drive axle
factory + 2.6 in, steered front + 1.5, front-drive front + 2, runners + 3,
trucks + 3 / + 2, rolled fenders + 0.5 / + 1, mini-tubs + 3, full tubs and
the one-piece front end: any. Results:
- 28 car-axles lose some of today's shop tires (e.g. Fox: 295/65R15,
  305/45R18, 305/35R20).
- **34 Wheels & Tires package builds** (and the same in Full Car) would be
  too tall: 31x13 slicks on mini-tubs on small cars (Miata, AE86, Silvia,
  S2000, RX-7, 350Z, Supra, 'Cuda), 26 in front runners on small cars
  (AE86, Miata, Civic, Metro), AWD cars' fronts (STI with a 295/65R15,
  Aventador 305/35R20 on a 26 in front, Evo, 911).
- **Lesson: the room must be per body, not factory tire + n.** The Fox LX
  (195/75R14, 25.5 in) and Fox GT share wells; an E-body 'Cuda takes a
  275/60R15 the formula refused. So: a researched tallest tire per car,
  front and rear, like the widths (CAR_WT), with factory + 2.5 / + 1.5 only
  where nothing better is found.

## Owner's request (Nov 28)
"Do an audit of our wheels and tires, add 22 and 24 inch wheels for any
ballers out there, fill out our tire selection so it makes sense with tires
of all appropriate sizes."

## Audit (the game as of d8c20dd + the truck-tire swap)
Scripts: scratchpad scrcd/q_wt.js, q_fit.js, q_od.js (outputs in
scrcd/out/wt_audit.txt, fit_audit.txt, od_audit.txt).

**Tires in the shop: 36.**
- 15 in: 20 (drag radials, slicks, runners, one street 195, one track 205)
- 16 in: 2 (budget drag radial 245/50R16, Pro slick 36x17)
- 17 in: 5; 18 in: 6; 20 in: 3 (street 305, track 305, drag radial 305)
- **No 19 or 21 in tire at all**, though the shop sells 19 and 21 in wheels
  and the 911, Z06 and Viper (19 in) and Aventador (21 in) come on them.
- **Street tires: one per diameter** (195/60R15, 225/45R17, 255/40R18,
  305/30R20), none at 16 or 19.
- No 22 or 24 in wheels or tires.

**Wheels:** street cast 15-20 in ($600 a pair), forged 17-21 ($1,800), drag
15/17/18 ($900), beadlock 15-18 ($2,200). Same price for every size.
Weight formula k x (0.55 x diameter + 0.9 x width): right up to 18 in,
**light from 19 in up** (a cast 20x10 is 25.8 lb in the game, ~34 lb real;
a cast 24x10 would be 28.6 lb, real 45-57 lb).

**What each car can buy** (drive axle, factory brakes, stock wells):
- Small cars get almost nothing: Geo Metro 1 tire, Beetle 1, Cobalt SS 1
  (not even its own 225/40R18 size), Golf 2, AE86/Miata 4.
- Big-brake cars: Viper 3, Aventador 3, GT-R 7, 911 7, Z06 8; none has a
  street or track tire in its own wheel size.
- **Hellcat: no 20 in street tire fits its wells** (305 is too wide; its
  own size is 275/40R20).
- No front-drive hot hatch (Golf, Cobalt) has a track tire that fits.
- Trucks: no truck street sizes in the shop (factory only).
- Tire height is never checked (only width, wheel size and brakes). Today
  the tallest tire that fits a stock body is +4.7 in over the factory one
  (a 295/65R15 on a Fox).

**275 classes** (career.js RADIAL_275, ladder.js RADIAL): all four street
tires count, including the 305/30R20 (wider than 275). Found, not fixed.

## Research (sources at the end)
**Plus-sizing, the real rule:** go up in wheel and down in sidewall to keep
the tire's height near the factory one. Performance Plus Tire's OBS Chevy
guide: "keep the overall tire diameter near 29 inches on a dropped truck"
(factory 235/75R15 = 28.9 in); its Chevelle guide keeps a stock body
between 25.5 and 27 in (factory 25.9). Taller needs a lift: G-body owners
on 24s talk lifts and a QA1 "big wheel kit" (supports up to 24 in on a
G-body); a 405/30R24 on a Chevelle is ~8 in taller than stock.

**Who really runs 22s and 24s:** trucks (OBS Chevy 22s and 24s, Silverado
24s on 305/35R24 or 295/35R24, Escalade 22s on 285/45R22), modern muscle
(Challenger/Charger 22x9 front and 22x10.5 rear: 265/35R22, 275/35R22,
295/30R22; Camaro 22s), G-body and B-body classics ("donks" and
"high-risers", lifted for 24s and up).

**Real tire sizes by type** (official spec tables, read in full):
- *Drag radials* (Mickey Thompson ET Street S/S and ET Street R): 15-20 in.
  19 in: 285/35R19 (27.0 in tall, 11.6 in wide, 9.5-11 in wheel, 32 lb,
  $486), 305/35R19, 325/30R19 (27.0, 12.9, 11-12, 36 lb, $542). 17 in:
  305/45R17 (28.1, 11.7, 9.5-11.5, 33 lb, $422). 20 in: 275/40R20,
  305/35R20, 305/45R20, 315/30R20, 325/45R20. **Nitto NT555RII** adds
  315/35R20 (28.7, 12.6, 10.5-12.5, 35 lb), 345/30R19 and **305/40R22**
  (31.6 in, 12.3 in, 10-12 in wheel, 38.6 lb): the only 22 in drag
  radial; none at 24.
- *Radial slicks* (M/T Pro Bracket Radial): 15, 16 (34.5x15R16), **17**
  (26x10, 27x10.5, 28x10.5R17: 28.0 in, 11.7, 9-11, 31 lb, $370), **18**
  (29x10.5R18: 29.0, 11.8, 9-11, 32 lb, $428), **20** (29x11.5R20: 28.7,
  12.0, 9-11, 34 lb, $471).
- *Bias slicks* (M/T ET Drag): 13, 15 and 16 in only.
- *Front runners* (M/T ET Front): 15 and 17 in (22.5-29 in tall, 11-13 lb).
- *Track R-compound* (Nitto NT01, Toyo R888R): 13-20 in, none above.
  225/45R16 (23.9, 8.9, 7-8.5), 225/45R17 (24.8, 8.9, 7-8.5, 24 lb),
  225/40R18 (25.1, 9.1, 7.5-9, 24 lb), 275/35R18 (25.6, 10.9, 9-11, 28 lb),
  285/35R19 (26.9, 11.4, 9.5-11, 31 lb), 325/30R19 (26.7, 13.0, 11-12, 32
  lb), 285/35R20 (27.9, 11.4, 9.5-11, 33 lb).
- *Street UHP* (Michelin Pilot Sport 4S 17-23 in; Nitto NT555 G2 17-22;
  Falken RT660 14-19): 205/50R15 (23.1, 8.4, 5.5-7.5, 20 lb), 225/50R16
  (24.9, 9.2, 6-8, 25 lb), 275/40R17 (25.7, 10.9, 9-11, 29 lb), 225/40R18
  (25.1, 9.1, 7.5-9, 24 lb), 285/35R18 (25.9, 11.4, 9.5-11, 30 lb),
  245/35R19 (25.8, 9.8, 8-9.5, 24 lb), 295/30R19 (26.0, 11.9, 10-11, 28
  lb), 275/40R20 (28.7, 10.9, 9-11, 32 lb), 325/25R21 (27.4, 13.2,
  11.5-12.5, 29 lb).
- *22 and 24 in street* (Nitto Invo, NT555 G2, PS4S): 245/30R22 (27.8,
  9.6, 8-9, 27 lb), 255/30R22 (28.1), 285/30R22 (28.8, 11.2, 9.5-10.5, 33
  lb), 275/25R24 (29.5, 10.6, 10 in wheel, 30 lb).
- *22 and 24 in truck* (Nitto NT420V, Ridge Grappler): 285/45R22 (32.1,
  11.2, 9-10.5, 41 lb), 305/45R22, 305/35R24 (32.4, 12.3, 10-12, 47 lb),
  295/35R24 (32.1), 295/30R24 (31.0).

**Wheels (real):** cast 22x9 37-40 lb, $320-700 each (Performance
Replicas, TSW, ART); cast 24x10 45-57 lb (DUB 8-Ball 45, Baller 46, Flex
57); forged 22x9 24-27 lb; forged 24 in $1,300-2,100 each (American Racing
Forged, Velgen, Fuel Forged), weight not published (estimate ~32 lb).
Escalade 22 with 285/45R22: 89 lb a corner; 24x10 with 305/35R24: 95 lb.

**What big wheels do:** Car and Driver's plus-size test (VW Golf, 15 to 19
in at the same height): 0-60 7.6 s -> 7.9 s, more than a second by 100 mph;
grip rose up to 18 in, the 19 lost to the 18. Heavier wheels are rotating
mass; a taller tire is taller gearing.

**Game test** (test tires added in the page, no code change; scrcd/q_big.js):
| Car | Stock | 22s or 24s, today's wheel weights | with real weights |
|---|---|---|---|
| Hellcat | 11.657 | 22s 11.762, 24s 11.767 | 11.775 / 11.800 |
| Camaro SS | 12.597 | 22s 12.690 | 12.717 |
| C1500 | 16.800 | 24s car size 16.770 | 16.873 |
| Ram 2500 | 16.162 | 24s truck 16.290 | 16.365 |
| Lightning | 14.055 | 22s truck 14.387 | 14.440 |

## Plan (as approved and built, Nov 28)

**Wheels (Upgrade > Wheels & Tires, the wheel picker):** 22x9, 22x10 and
24x10 in Street 5-Spoke (cast) and Forged Lightweight. Prices by size for
the big ones: cast 22 in $1,000 a pair, 24 in $1,400; forged 22 in $3,000,
24 in $4,000 (15-21 in keep today's prices).

**Tires (29 new, each listed only on the wheels it fits):**
- Street (12): 205/50R15 $400, 225/50R16 $450, 275/40R17 $700, 225/40R18
  $600, 285/35R18 $900, 245/35R19 $800, 295/30R19 $1,000, 275/40R20
  $1,000, 325/25R21 $1,300, 245/30R22 $1,000, 285/30R22 $1,200, 275/25R24
  $1,300.
- Truck (2): 285/45R22 $1,000, 305/35R24 $1,300.
- Track R-compound (7): 225/45R16 $1,000, 225/45R17 $1,100, 225/40R18
  $1,300, 275/35R18 $1,500, 285/35R19 $1,900, 325/30R19 $2,100, 285/35R20
  $2,100.
- Drag radial (5): 305/45R17 $1,150, 285/35R19 $1,500, 325/30R19 $1,700,
  315/35R20 $1,700, 305/40R22 $1,700.
- Radial slick (3): 28x10.5R17 $2,100, 29x10.5R18 $2,400, 29x11.5R20
  $2,600.
Real sizes, heights, approved wheel widths and weights from the tables
above; grip from type and width, slotted between today's tires; unlock
levels like their neighbours.

**Tire height (all tires, owner's choice over 22/24 only):** each car's
wells take a tire only so tall, front and rear (DR.WELL_HT, below); fender
work (+0.5 rear rolled, +1.5 front rolled), mini-tubs (+2), full tubs or a
one-piece front end (any); ride height: raising on coilovers gives 2 in of
tire per inch (up to 3 in), lowering takes 1 in per inch; front runners
clear 1.5 in more; factory tires always fit. Plus 195/50R15 street and
track tires for small cars, M/T's 22.5 and 24 in front runners.

**Wheel weights:** real weights from 19 in up (cast +3.4 lb an inch over
18, forged +1.6): a cast 22x9 39.7 lb, 24x10 49 lb; forged 22x9 26.6,
24x10 31.8.

**Not changed:** rivals (their tires and the old wheel model; snapshot
identical) and every stock car's time. **Changed:** packages pick by height
too and use the new 17-22 in sizes; Full Car packages leave their lowering
springs out when those cost the drive tire; Extreme packages need full
tubs for a 31 in slick on most cars; 275 classes count street tires 275
wide or less (the 305/30R20 is out; a car's factory tires count by their
real size); old saves get the height fix free, once.

**Left out (parked):** a lift kit beyond the coilovers' range (true donks
and high-risers), 13/14 in tires, 21 in and bigger track tires and bias
slicks above 16 in (none are made), car-show stars for big wheels (owner:
no change).

## Questions for the owner (Nov 28)
1. Which tire groups go in (street fill, 22/24 street and truck, track
   fill, drag radials incl. the 22, radial slicks for big brakes)?
2. Wheel styles for 22/24: cast + forged, also a chrome "big rim" style,
   or cast only?
3. Height on 22/24: within 2 in of factory, a height check for all tires,
   or none?
4. Weights and prices: real weights 19 in up + prices by size, only for
   22/24, or as now?
5. Car show: extra stars for 22s and 24s?
6. Packages: keep today's picks, or use the new sizes?
7. The 305 street tire in the 275 classes: leave or take it out?
8. Lift kit: park, or add now?

## Sources
- Mickey Thompson product pages (ET Street S/S, ET Street R, ET Street
  Radial Pro, Pro Bracket Radial, ET Drag, ET Front), spec data embedded in
  each size page (OD, section width, approved rim width, weight, price):
  mickeythompsontires.com, read by plain curl Nov 28. Saved:
  scratchpad web/bw/mt_specs_all.txt.
- Nitto spec tables (NT01, NT05, NT555 G2, NT555RII, Invo, Motivo, NT420V,
  Ridge Grappler): nittotire.com, read by curl. web/bw/nitto_specs_all.txt.
- tiresize.com spec tables: Toyo Proxes R888R, Yokohama A052, Falken RT660,
  Michelin Pilot Sport 4S. web/bw/ts_specs_all.txt.
- Performance Plus Tire: "OBS Chevy (1988-98) Wheel and Tire Guide",
  "Chevelle Wheel and Tire Guide (1964-72)" (read in full).
- Tire height (read in full by curl, scratchpad web/ht): yellowbullet
  "biggest rim and tire under a fox body without mini tubbing", "tire size on
  a mini tubbed foxbody", "29.5-10.5 on a stock suspension 1st gen camaro";
  corral.net "will MT 28x10.5-15s fit my 90 Foxbody"; dfwstangs "biggest
  tire on a Fox body"; trifive.com "tallest and widest tire with a mini tub".
  Search summaries: Grassroots Motorsports (NA Miata 205/50R15 at stock and
  lowered, 225/45R15 needs a roll), Honda-Tech (EG Civic 195/55R15 stock,
  205/55R15 rubs, 205/50R15 lowered 1.5-1.75 in), Stangnet / mustangforums
  (lowered Fox on 275/60R15 rubs at launch), lowering vs bump stops
  (Grassroots bump-stop article, clublexus, mustang6g).
- Search summaries (not read in full): G-body forum threads on 24s and
  lifts (gbodyforum.com), QA1 G-body big wheel kit, Challenger 22 in
  fitment (americanmuscle.com, threepiece.us), 22/24 popular sizes
  (simpletire, tireheight.com, wheelsetgo.com), wheel weights and prices
  (DUB via carmaspeed.com, threepiece.us, speedwaymotors.com, Performance
  Replicas, American Racing Forged, Velgen, Fuel Forged), Car and Driver's
  wheel-size test (via slkworld.com and Wikipedia's plus sizing).

## Build notes (Nov 28)
**Where the code lives**
- data.js: 33 new tires (14 street/truck, 8 track, 5 drag radial, 3 radial
  slick, 2 runners, + st_195b/tr_195) in the `add` block and DR.TIRE_SHOP;
  WHEEL_STYLES street/forged sizes 22x9, 22x10, 24x10 with `big` prices and
  `plus` (lb an inch over 18: cast 3.4, forged 1.6) in DR.wheelLb;
  DR.wheelPrice; DR.WELL_HT (tallest tire per car, front / rear).
- parts.js: DR.rideIn, DR.tireRoom, DR.heightIssue (text says what fixes
  it: raise to N mm, coilovers, tubs / rolled fenders, fender work, shorter
  tires); DR.wheelsTires adds the height issue; wheel prices by size; spring,
  tubs and fender descriptions; tiresPkg: wellOk / wellFix (width and
  height, tub1 -> tub2 at Extreme, fw1 -> fw2), new sizes last in CAND,
  runners fr_26 -> fr_24 -> fr_22 by height, the package's own lowering
  springs come off when they cost the drive tire (search() twice).
- game.js: bigWheelsV1 (coilovers raised just enough; then the cheapest of
  lowering springs to the shelf and/or rolled fenders / tubs / fender work;
  then runners swap shorter or that axle back to factory, what came off to
  the shelf; a circuit setup's too-low ride heights dropped); in
  G.CONVERTED.
- career.js: tire275 (275 classes: RADIAL_275 for players, factory tires
  by real size; rivals keep RADIAL_AI with the 305).
- garage.js: wheel style card shows the 22/24 prices; tire list grouped by
  size then kind; tire window shows height and the wells' room.
- gear.js: a pit set that's too tall won't go on. tuner.js: the circuit
  test day skips ride heights that rub. screens.js: the tune screen warns.
  physics.js / ui.js: help texts.

**Tested**
- Rival snapshot (as the game builds rivals, ai): identical; every stock
  car's time identical.
- Packages, 45 cars x W&T and Full Car x 4 tiers (scrcd/q_pk.js): none
  can't race; Full Street/Sport keep their tires (Viper Sport 9.35 ->
  9.33); Extreme 31x13 slicks now on full tubs (+$3,150).
- Old saves: all 360 of today's package builds loaded through the
  conversion (scrcd/q_conv.js): 116 were too tall, 116 fixed, 0 left; a
  lowered coilover Fox raised back; a lowered circuit setup dropped.
- Spec series reference cars all fit (Spec Miata on its lowered kit).
- Screens (shotsbw/): wheel picker with 22/24 prices, tire list on 22s,
  tire window for a too-tall truck tire on a Monte, C1500 and Monte on 24s
  drawn, the tune-screen warning on a lowered Fox.
- Numbers: Hellcat 11.657 stock, 22s 11.715 (forged 11.685), 24s 11.767;
  C1500 on 24s 16.868 (stock 16.800); Ram on 22 in drag radials 16.270.
- Regression: drag web/soak/race and circuit c1a-c3ui (scrd2/runbw.sh).
