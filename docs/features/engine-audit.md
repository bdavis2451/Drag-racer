# Engine audit (Dec 8)

Status: **phase 1 built (Dec 8, branch `eng`); phase 2 (OEM+ parts) to research.** Like the transmission audit
(`trans-system.md`): what the game has, car by car against the real
factory engines, the engine list, what a fix would touch, and questions.
The plan comes after the owner's answers.

## The owner's words
- Dec 7: "we're probably going to do an engine audit next, because I've
  seen things like the Miata having a 4AGE in it from factory, which, while
  they're both 1.6 liter inline 4s, that's not the correct engine for the
  Miata. So we'll audit that next, make that a separate doc."
- Dec 8: "go ahead and do an engine audit similar to how we did our trans
  audit today, addressing the miata having the 4age, etc."

## 1. How engines work in the game now
- **One engine record per engine** (`DR.ENGINES`, `data.js`, 46 engines):
  name, cylinders, displacement, rated hp and the rpm it peaks at, the rpm
  of peak torque, the redline, compression, weight, price, the shop level
  it opens at, a "safe" power the stock internals hold, the torque-curve
  shape, and where it applies: the factory turbo or blower (with the
  turbo's real name), the factory carb, VTEC crossover, rotary, direct
  injection, a knock offset.
- **Torque comes out of the curve**, not a typed number: the physics builds
  the curve from the hp, its rpm, the torque peak's rpm and the shape, so a
  car's peak torque can drift from the real rating (several do, below).
- **Each car names one factory engine** (`DR.CARS[...].engine`); there are
  no per-car tunes of a shared engine: the Camaro Z28 and the C5 Corvette
  get the same LS1 at the same 345 hp.
- **Swaps:** any engine that fits the bay (`DR.ENGINE_FIT`: a size 1-5 and
  how it sits: transverse, lengthwise or both); a sideways engine brings
  its own transaxle (`DR.ENGINE_TX`); the gearbox needs the engine's
  **bellhousing family** (`DR.BELL`; the transmission build added
  `DR.CAR_BELL` stand-ins for the Miata, GTI and Cobalt "until the engine
  audit") or an adapter.
- **Parts bound to the engine** (`DR.ENGINE_BOUND`: heads, cams, intake,
  exhaust, headers, turbo...) go to the shelf on a swap.
- **Sound:** each engine maps to a recording (`DR.ENG_BANK_BY_ENGINE`) or
  borrows another engine's voice (`soundAs`).
- **Rivals** name engines in their builds (`roster.js`), so an engine id
  that changes for a car doesn't change the rivals unless we migrate them.

## 2. Car by car (the game's engine vs the real one)
Real engines and ratings from each car's Wikipedia article (Dec 8) unless
noted. Pre-1972 American cars were rated **gross** (no accessories, open
exhaust); the game mostly uses something near the later **net** figures.
✓ right, ~ right engine with numbers off, ✗ wrong engine.

| Car | Game (hp, peak torque lb-ft, redline) | Real factory engine(s) | Verdict |
|---|---|---|---|
| Mustang GT '89 (Fox) | 302 HO: 225, 315, 6,250 | 5.0 HO (302): 225 hp, 300 lb-ft ('87-92; 205 hp in '93) | ~ torque +5% |
| Mustang LX 2.3 '89 | 2.3 Lima SOHC: 90, 144, 5,000 | 2.3 Lima EFI: 88-90 hp ('87-90), 105 hp twin-plug ('91-93), ~130 lb-ft | ~ |
| Camaro V6 '98 | 3800 Series II: 200, 225, 6,000 | L36 3800 Series II: 200 hp, 225 lb-ft | ✓ |
| Camaro SS '12 | LS3: 430, 425, 6,600, **with the 6-speed auto** | **manual: LS3 426 hp / 420 lb-ft; automatic: L99 400 hp / 410 lb-ft** (cylinder deactivation, 6,000 rpm) | ~ the auto car should have the L99 |
| AE86 Trueno | 4A-GE: 116, 102, 7,600 | 4A-GE 16-valve: 112 hp US, 120-130 PS Japan | ✓ |
| Supra Turbo (A80) | 2JZ-GTE: 320, 343, 6,800 | 2JZ-GTE: 320 hp, 315 lb-ft (US); 280 PS (Japan) | ~ torque +9% |
| Civic hatch (EG) | D15 SOHC: 102, 98, 6,800 | D15B7 (DX) 102 hp; D16Z6 (Si) 125 hp; D15B8 (CX) 70 hp | ✓ (the DX) |
| Neon R/T ('01-02) | "2.0L I4 DOHC": 150, 131 | 2.0 **SOHC** "Magnum" high output, 150 hp (the DOHC was the 1998-99 R/T) | ~ name |
| Geo Metro | G10 1.0 I3: 55 | G10: 55 hp | ✓ |
| Integra Type R (DC2) | B18C: 195, 132, 8,400 | B18C5: 195 hp @ 8,000, 130 lb-ft | ✓ |
| Golf GTI (Mk5) | generic "2.0L I4 Turbo": 220, 228 | **EA113 2.0 TFSI**: 200 PS (197 hp), 207 lb-ft, K03 turbo | ✗ generic, +23 hp |
| Cobalt SS ('08-10) | the same generic 2.0 turbo: 220, 228 | **LNF 2.0 Ecotec turbo (direct injection)**: 260 hp, 260 lb-ft | ✗ generic, -40 hp |
| VW Beetle ('67-77) | 1.6 air-cooled flat-4: 50, 71, Solex 34 PICT-3 | 1600 dual-port: 50 hp DIN (46 SAE net), Solex 34 PICT-3 | ✓ |
| **MX-5 Miata (NA)** | **Toyota 4A-GE**: 116, 102, 7,600 | **Mazda B6ZE(RS) 1.6 DOHC: 116 hp @ 6,500, 100 lb-ft, 7,200 redline ('90-93); BP-ZE 1.8: 128-133 hp, 110-114 lb-ft ('94-97)** | ✗ wrong engine (the numbers happen to match the B6) |
| Silvia S14 / 240SX | the same generic 2.0 turbo: 220, 228 | Silvia K's: **SR20DET** 220 PS (217 hp), 202 lb-ft, Garrett T28 (the later S14 a ball-bearing T28); US 240SX: **KA24DE 2.4 NA, 155 hp** | ✗ generic (and the 240SX had no turbo) |
| S2000 (AP1) | F20C: 240, 159, 9,000 | F20C: 240 hp @ 8,300, 153 lb-ft, 9,000 | ✓ |
| RX-7 FD | 13B-REW: 255, 230, 8,000 | 13B-REW: 255 hp (US), 217 lb-ft, Hitachi sequential twins | ✓ (torque +6%) |
| Lancer Evo IX | 4G63 turbo: 286, 284, 7,000 | 4G63T MIVEC: 286 hp, 289 lb-ft (US), TD05HR-16G6-10.5T | ✓ |
| WRX STI (GD, '04-07) | EJ257: 300, 306, 7,000, "IHI VF48" | EJ257: 300 hp, 300 lb-ft; **IHI VF39 ('04-05), VF43 ('06-07)** | ~ turbo name |
| Skyline GT-R R34 | RB26DETT: 320, 291, 8,000 | RB26DETT: 280 PS official (about 320 real), 293 lb-ft | ✓ (uses the real output) |
| 350Z | VQ35: 287, 271, 6,600 | VQ35DE 287 hp ('03-04), 300 ('05-06 manual), VQ35HR 306 ('07-08) | ✓ (the early car) |
| GT-R R35 ('09-16) | VR38DETT: 565, 549, 7,100 | 480 PS ('09), 485 ('10), 530 PS ('11-12), 545 hp ('13-16); **565 hp is 2017-on** | ~ pick a year |
| M3 E46 | S54: 333, 263, 8,000 | S54: 333 hp @ 7,900, 262 lb-ft, 8,000 | ✓ |
| 911 Turbo (997, '07-12) | "3.8L Flat-6 TT" direct injection: 530, 579 | 997.1 ('07-09): **3.6 Mezger**, 480 PS, 457 lb-ft (502 overboost); 997.2 ('10-12): 3.8 direct injection, 500 PS, 479 lb-ft (516 overboost); **530 PS is the Turbo S** | ~ the Turbo S's power, torque too high |
| Aventador SVJ | "6.5L V12": 770, 525, 8,700 | L539 6.5 V12: 770 PS (759 hp), 531 lb-ft | ✓ (PS vs hp) |
| Nova SS '68-72 | "Small Block 350" (Quadrajet): 240, 306 | SS 350 (L48): 295 hp gross ('68-70), 270 gross ('71), 200 net ('72); SS 396: 350 / 375 hp gross | ~ rating basis |
| Chevelle SS 454 '70 | "454 LS6": 360, 398, Holley 780 | **LS6: 450 hp gross, 500 lb-ft, Holley 800**; LS5: 360 hp gross | ~ 360 is the LS5's rating |
| Charger R/T '69 | 426 Hemi: 350, 404 | **R/T standard: 440 Magnum, 375 hp gross, 480 lb-ft**; 426 Hemi optional (425 gross, 490) | ~ the Hemi was the rare option |
| Hemi 'Cuda '70-71 | 426 Hemi: 350, 404 | 425 hp gross / 490 lb-ft; 1971 net 350 hp / 390 lb-ft | ✓ (net) |
| Bel Air '57 | 283 2-barrel: 180, 234 | 283: 185 hp (2-barrel) up to 283 hp (fuel injection) | ✓ |
| Willys gasser | 350 (a period build) | built cars: anything | ✓ |
| Monte Carlo SS '87 | 305 (L69-style, Quadrajet E4ME): 180, 284 | 5.0 H.O. (L69 '83-86): 180 hp, about 225-240 lb-ft (to check) | ~ torque high |
| Buick GNX '87 | 3.8 turbo (GNX): 300, 415 | LC2 3.8 SFI turbo: 276 hp / 360 lb-ft as rated (about 300 / 420 real) | ✓ (real output) |
| Camaro Z28 '98 | LS1: 345, 370 (the Corvette's) | **LS1 in the Camaro: 305 hp ('98-00), 310 ('01-02)**; SS 320-325 | ~ shares the Corvette's rating |
| Mustang Cobra '03 | 4.6 DOHC supercharged "Terminator": 390, 427 | 390 hp, 390 lb-ft, Eaton M112 | ~ torque +10% |
| Mustang GT '18 | Coyote: 460, 404, 7,500 | Coyote Gen 3: 460 hp, 420 lb-ft, 7,500 | ✓ |
| Corvette C5 | LS1: 345, 370 | 345 hp / 350 lb-ft ('97-00), 350 / 375 ('01-04) | ✓ |
| Corvette Z06 (C6) | LS7: 505, 471, 7,100 | LS7: 505 hp, 470 lb-ft, 7,000 | ✓ |
| Challenger Hellcat | 6.2 Hemi supercharged: 707, 693 | 707 hp / 650 lb-ft ('15-18), 717 / 656 ('19-23) | ~ torque +7% |
| Viper ACR ('16-17) | "8.4L V10": 645, 599 | 8.4 V10: 645 hp, 600 lb-ft | ✓ (name) |
| C1500 ('88-98) | 5.7 TBI: 210, 317 | L05 5.7 TBI 190-210 hp ('88-95); **L31 Vortec 5700, 255 hp ('96-98)** | ✓ (the Vortec missing) |
| **F-150 Lightning ('99-04)** | **4.6 DOHC supercharged "Terminator" (the Cobra's)**: 390, 427 | **5.4 SOHC Triton supercharged (Eaton M112): 360 hp / 440 lb-ft ('99-00), 380 / 450 ('01-04)** | ✗ wrong engine |
| Ram 2500 Cummins ('10-18) | 6.7 Cummins: 370, 801 | 350 hp / 650 lb-ft ('10-12), 370 / 800 ('13-18 with the 68RFE) | ✓ (the later truck) |
| Pro Mod Camaro | billet 8.6 V8: 1,250 | race car (Pro Mods make 3,000+ hp with a blower, turbos or nitrous) | ✓ as a base |
| Top Dragster | 572 big block: 720 | race car | ✓ |

**Summary:** 2 cars on the wrong engine (Miata, Lightning) and 3 sharing
one generic engine none of them had (Silvia, GTI, Cobalt); 1 car on the
rare option rather than the standard engine (Charger R/T); 2 cars with the
wrong version of the right engine (Camaro SS automatic, 911 Turbo); and a
handful of ratings off: a shared rating (Camaro Z28 = Corvette), peak
torque 5-10% high (Supra, Cobra, Hellcat, Fox, Monte, 911), a name on the
wrong number (the LS6 at the LS5's 360).

## 3. The engine list (the shop's swaps)
- **Generic engines:** "2.0L I4 Turbo" (no real engine; three cars),
  "2.0L I4 DOHC" (the Neon's, really a SOHC), "8.4L V10", "6.5L V12",
  "3.8L Flat-6 Twin-Turbo" (no codes).
- **Engines the cars need that aren't in the list:** Mazda B6ZE / BP-ZE,
  Nissan SR20DET (and KA24DE), VW EA113 2.0 TFSI, GM LNF, Ford 5.4
  supercharged, GM L99, Chrysler 440 Magnum, the GM L31 Vortec 5700, the
  997.1's 3.6 Mezger (if we keep the early Turbo).
- **Shared engines with per-car ratings in real life:** the LS1 (Camaro
  305-310 vs Corvette 345-350: the Camaro's intake and exhaust), the 3.8 GN
  vs GNX (already two engines), the Hemi (net vs gross).
- **Real swap favourites already there:** 4A-GE (and Blacktop, 4A-GZE), K20,
  B18C, 3S-GTE, 2JZ, RB26, LS family, Coyote, 572 big block, Cummins.
  Common ones missing (for a later round, not this audit): the K24, SR20DET
  as a swap, the truck LS (L33 / LQ4 / LQ9: the cheap junkyard LS), the
  1JZ, the 13B-RE / 20B, the B6 / BP for Miata people.
- **Bellhousing families** (`DR.BELL`): the stand-ins for the Miata (Mazda
  B), GTI (VW 02Q) and Cobalt (GM F35) become real when those engines get
  their own records.

## 4. What a fix touches (by the "fully integrated" rule)
- **Physics and ETs:** a changed engine or rating changes that car's
  quarter-mile and lap (and its class ratings).
- **Rivals:** 1 Miata, 2 Silvias, 1 GTI, 1 Cobalt, 5 Lightnings, 1 Camaro
  Z28, 2 Neons, 7 Chargers, 4 Chevelles in the rosters; the rivals snapshot
  changes for any whose engine or rating changes (needs your OK, as
  always).
- **Saves:** a car in a save keeps its engine id: an old Miata keeps its
  4A-GE (it's a real swap, so it stays valid) unless we move factory-engine
  cars to the new one (the trans build did that for gearboxes).
- **Parts:** heads, cams, turbos and the like that list engines by id;
  the factory turbo names (STI: VF39 / VF43); carbs (the LS6's Holley 800).
- **Gearboxes:** each new engine's bellhousing (section 3).
- **Sound:** each new engine maps to a recording (the Miata's bank already
  is an MX-5's; the 5.4 Lightning would share the modern V8 or the
  Terminator with a blower whine; the SR20 / EA113 / LNF the turbo-four
  bank).
- **Prices and shop levels** of the new engines; the classes' ratings.
- **Screens and Guide:** engine names in the shop, garage, dealer and
  spec lines; the Guide's swap page.

## 5. Options (for the plan, after your answers)
1. **Fix the factory engines only** (smallest): each car gets its real
   engine and rating (new records for the B6, SR20DET, EA113, LNF, 5.4 SC,
   L99; the 911 and GT-R pinned to a model year; ratings corrected). The
   4A-GE stays a swap. Rivals and saves follow.
2. **Option 1 plus per-car ratings of shared engines** (the Camaro's LS1 at
   its own rating) without new engine records: a car can carry its own
   rating for a shared engine.
3. **Option 2 plus the dealer's other engines** (the Charger R/T's 440 and
   Hemi both, the Miata's 1.6 and 1.8, the Civic's DX and Si, the C1500's
   TBI and Vortec): when you buy the car you pick, the way the dealer
   already offers a second gearbox.
4. Separately, later: **more swap engines** (K24, truck LS, 1JZ, 20B...).

## 6. Questions (for the owner)
1. **How far:** factory engines only (1), plus per-car ratings of shared
   engines (2), or plus the dealer's engine choices (3)?
2. **Ratings basis for the old muscle cars:** keep the realistic net-style
   numbers (the Hemi at 350, what it really put down), or the advertised
   gross numbers (425), or show both (net in the physics, "rated 425 hp
   gross" in the text)?
3. **The Charger R/T:** the standard 440 Magnum (with the Hemi as the
   dealer option or a swap), or keep the Hemi as its engine?
4. **Model years** where the car spans several ratings: the GT-R (2009-16:
   480-545 hp), the 911 Turbo (3.6 Mezger '07-09 or 3.8 '10-12), the Miata
   (1.6 or 1.8): one year each, or the dealer choice (option 3)?
5. **The S14:** the Japanese Silvia (SR20DET turbo) or the US 240SX (KA24DE,
   no turbo)? Or both as a dealer choice?
6. **Old saves:** move factory-engine cars to their new engine (the
   transmission build did), or let them keep what they have?
7. **Rivals:** follow the change (their ETs move a little), or keep their
   builds as they are behind the scenes (like the gearboxes)?

## Owner's answers (Dec 8)
1. **Scope: option 1 (factory engines + per-car ratings), but through real
   differences:** "look into what each engine's differences are. Say the
   Corvette gets a more aggressive cam and that's how it achieves its extra
   power, let's make sure our engine does that as well. If this requires
   adding OEM+ parts like Corvette cams, etc, go ahead and start planning
   for that as well." So a shared engine's per-car output comes from the
   real parts that differ (cam, intake, exhaust, heads...), modelled as
   parts, and those factory parts become upgrades (OEM+).
2. **Muscle-car hp:** "find the in between if we can, let's use real crank
   HP for most displays and wheel hp only at the dyno. See if you can find
   realistic crank HP numbers for these vehicles." Research real crank
   numbers (as installed: factory exhaust, accessories) for the gross-rated
   cars.
3. **Charger R/T:** the 440 Magnum, the Hemi as a swap.
4. **PixelLab:** hold for now.
Next: research (shared engines' real differences, OEM+ parts, realistic
crank hp), then the one-page plan with item-by-item questions. No code.

## Research for the plan (Dec 8, in progress)

### What "real crank hp" means
- **Gross** (the 1960s-1970 ads): the bare engine on a stand, no
  accessories, no air cleaner, open headers, timing and jetting optimised.
- **Net** (SAE J1349, from 1971-72): **still at the crankshaft**, but as
  installed: water pump, alternator, air cleaner, the car's exhaust and
  mufflers, stock timing. It is *not* wheel horsepower; magazines got that
  wrong in 1971-72 and the myth stuck (Severson, Ate Up With Motor).
- **Wheel hp** (a chassis dyno): net minus the drivetrain (roughly 15-20%
  with a manual, 20-25% with an old 3-speed automatic).
- So "real crank hp, wheel hp only at the dyno" = **net-equivalent crank
  numbers** in the garage, shop and spec lines (the game's dyno already
  shows wheel hp, SAE corrected), with the famous gross figure shown as the
  car's advertised rating.
- There's **no formula** from gross to net: the gap ran 5-10% on honest
  engines to 25-30%+ on hot ones (Severson). The best anchors are the
  **1971 brochures that printed both** for the same engine, adjusted for
  1971's lower compression where it changed.

### Anchors and estimates for the game's gross-era cars
| Car / engine | Advertised (gross) | Anchor | Realistic crank (net-equivalent) | Game now |
|---|---|---|---|---|
| Hemi 'Cuda '70, 426 Hemi | 425 hp / 490 lb-ft | 1971, same spec: 425 gross = **350 net** / 390 lb-ft (Chrysler, both printed) | **350** / ~390 | 350 / 404 |
| Chevelle SS '70, 454 LS6 | 450 / 500 | 1971 LS6 at 9.0:1 (vs 11.25:1 in 1970): 425 gross = **325 net**; 1971 LS5: 365 / 285 | **~350** (1970's compression on top of 1971's 325) | 360 / 398 |
| Nova SS '68-70, 350 L48 | 295-300 / 380 | 1971 L48 at 8.5:1 (vs 10.25:1): 270 gross = **210 net** | **~240** | 240 / 306 |
| Charger R/T '69, 440 Magnum | 375 / 480 | 1971: 370 gross; 1972 (8.2:1, unleaded): **280 net** | **~310** (to firm up) | (new) |
| Bel Air '57, 283 2-barrel | 185 | Chevrolet's 265 two-barrel, 1955: 162 gross = **137 net** (factory figures, Severson) | **~155-160** | 180 / 234 |
The game's numbers are already near net for most of these (someone set them
that way); the changes would be the Bel Air (down ~20), the Chevelle (down
~10, and correctly named), the Charger's new 440, and torques checked.

### Shared engines: what really differs
- **LS1, Camaro Z28 vs Corvette C5** (the only factory engine two of our
  cars share once the audit's fixes are in): Z28 305-310 hp @ 5,200, SS
  320-325, Corvette 345-350 @ 5,600 (Wikipedia, LS-based small block).
  What made the difference: the **exhaust** (the F-body's single catalytic
  converter and merged single pipe vs the Corvette's true duals), the
  **intake air path** (the F-body's airbox; the SS's ram-air hood is what
  gave it +15), and from 2001 a **milder F-body cam** than the Corvette's
  (LS6 intake manifold on both from 2001). Owners report the two
  dyno within 5-10 wheel hp stock-for-stock (LS1Tech, CorvetteForum
  threads: forum-level, not GM documents); GM's lower Camaro rating is
  widely held to be partly marketing.
- **Plan idea:** the Camaro's LS1 is the same engine with the Camaro's
  factory exhaust, airbox and cam as its fitted parts (rated 305), and
  the OEM+ parts (SS ram-air hood, Corvette true duals, LS6 intake, LS6 /
  Z06 cam) are upgrades that take it to the Corvette's numbers and past.

### Owner's answers (Dec 8, second round)
- **Crank hp:** "If the factory simply over promised with its engines and
  the real crank HP is truly 350 horse instead of the advertised 450, go
  with the 350. Do this for all like this." So every gross-era engine runs
  on its realistic net-equivalent crank figure; the advertised number is
  only a label.
- **Blocked sources:** skip them; the factory dual ratings and Severson's
  study are the basis.

### Blocked sources (owner asked)
- Hagerty, "Muscle Car Horsepower: How Exaggerated Was It?" (period
  chassis-dyno numbers; the LS6 ~285 rwhp in Super Chevy): **403 to scripts
  and the fetch tool.**
- EngineLabs, "Bringing a Classic LS6 454 Back to Factory Specs" (a stock
  rebuild's dyno sheet): **403.**
- Dodge Garage, "Manifold Mystery Tour" (a stock-spec 426 Street Hemi on
  the dyno with factory manifolds): **redirects to dodge.com's news index.**

## 7. The plan (draft for approval, Dec 8)

### Phase 1: every car on its real engine, at real crank hp (the first build)
**New engine records** (realistic crank hp, the real torque peak, redline;
price and shop level set like their neighbours):
| Engine | For | hp / lb-ft / redline | Notes |
|---|---|---|---|
| Mazda B6ZE(RS) 1.6 DOHC | MX-5 Miata | 116 @ 6,500 / 100 @ 5,500 / 7,200 | the 4A-GE stays a swap; bellhousing Mazda B (replaces the stand-in) |
| Mazda BP-ZE 1.8 DOHC | swap (OEM+ for the Miata) | 133 @ 6,500 / 114 @ 5,500 / 7,000 | the '94-97 Miata's |
| Nissan SR20DET (S14) | Silvia S14 | 217 @ 6,000 / 202 @ 4,800 / 7,500 | Garrett T28 |
| VW EA113 2.0 TFSI | Golf GTI Mk5 | 197 @ 5,100-6,000 / 207 @ 1,800-5,000 / 6,500 | BorgWarner K03; bellhousing VW 02Q |
| GM LNF 2.0 turbo, direct injection | Cobalt SS | 260 @ 5,300 / 260 @ 2,000-5,250 / 6,300 | BorgWarner K04 twin-scroll; bellhousing GM F35 |
| Ford 5.4 SOHC supercharged | F-150 Lightning | 380 @ 4,750 / 450 @ 3,250 / ~5,000 | Eaton M112, the '01-04 truck |
| (no new record) L99 = the LS3 + its factory parts | Camaro SS with the automatic | 400 @ 5,900 / 410 @ 4,300 / 6,000 | owner's answer 1 |
| Chrysler 440 Magnum | Charger R/T | ~310 / ~410 (estimates from the 1971-72 net ratings) / 5,200 | owner: the 440, the Hemi a swap |
The generic "2.0L I4 Turbo" leaves the dealer (stays for rivals and old
saves that have it).

**Ratings corrected to real crank numbers:**
- **Gross-era engines at their realistic crank figure** (owner): the Hemi
  350 / 390, the 1970 LS6 ~350 (named LS6, its Holley 800), the Nova's L48
  240, the '57 283 two-barrel ~160, the 440 ~310. The ad figure shows
  beside them: "advertised 450 hp".
- **Torques high today:** Supra 315 (was 343), Cobra 390 (427), Hellcat 650
  (693), Fox 5.0 300 (315), RX-7 217 (230), Monte Carlo SS (to check).
- **One model year where the car spans several:** GT-R 2013-16: 545 hp /
  463 lb-ft (was 565, the 2017-on figure); 911 Turbo 997.2 ('10-12, the
  game's 3.8 direct-injection engine): 493 hp / 479 lb-ft, 516 on overboost
  (was the Turbo S's 530 / 579); Aventador SVJ 759 hp (770 PS).
- **Names:** the Neon's 2.0 is a SOHC; the STI's turbo an IHI VF43
  ('06-07); the Viper's, Aventador's and 911's engines get their codes.

**The Camaro Z28 vs the Corvette (the owner's "make our engine do that"):**
one LS1 (345, the Corvette's), and the Camaro's car carries the F-body's
factory parts that cost it the 40 hp: **F-body exhaust (single cat, merged
pipe)**, **F-body airbox**, and its **cam** for the '01-02 cars. Rated 305
in the Camaro, 345 in the Corvette, same engine. Upgrading the Camaro's
exhaust or intake replaces those parts, as on the real car.

**Displays:** crank hp in the shop, garage, dealer and spec lines; wheel hp
only on the dyno (already so on the dyno sheet; every screen checked).

**Integration:** physics, classes' ratings, sound (each new engine mapped
to a recording), bellhousings and gearbox families, engine-bound parts,
the Guide's swap page, saves and rivals (questions 2-3), the rivals
snapshot (changes only where the plan says).

### Phase 2: OEM+ parts (planned now, built after Phase 1 is played)
Factory parts from a higher-spec sibling, sold for the engines they fit
(like the Lima's factory 2.3 Turbo pistons already are). Candidates found
so far, with the real gain where a source gives one:
- **GM LS:** LS6 intake manifold (factory on every 2001+ LS1); LS6 / Z06
  cam; SS ram-air hood (the Camaro SS's +15 hp); Corvette true dual
  exhaust; 243 / LS6 heads.
- **GM LNF:** the **GM Performance Turbo Upgrade Kit** (dealer-sold: 290 hp
  / 340 lb-ft, Wikipedia: GM Ecotec).
- **VW EA113:** the Edition 30 / Audi S3 **K04 turbo** (the classic OEM+
  swap).
- **Mazda B6 / BP:** the BP 1.8 swap; the later VVT BP.
- **Nissan SR20DET:** the S15's ball-bearing T28.
- **BMW S54:** the M3 CSL airbox.
- **Chevy small block:** Vortec (L31) heads; the '70 LT1 / Z28 cam.
- **Ford 5.0:** GT-40 heads and intake ('93 Cobra / Lightning).
- **Mopar 440:** the Six Pack (three two-barrels).
- **Buick 3.8:** the GNX's turbo and intercooler on a GN; the L67
  supercharger on the L36 (the classic 3800 swap).
- **Subaru EJ257 / Mitsubishi 4G63 / Honda:** STI and Evo turbos, Type R
  intake and cams.
Each family gets its own research (gains, prices, what it fits) when it's
picked.

### Owner's answers on the plan (Dec 8)
1. **Camaro SS:** "Is the L99 a modified LS3 more or less? Could we do what
   we do with Camaro vs Corvette and just add a DOD cam and ECU changes...?
   If not go ahead with building the L99." **It is** (Wikipedia: "derived
   from the LS3 with reduced output but adds Active Fuel Management and
   variable valve timing"; SlashGear, "LS3 vs L99"): the same 6.2 block and
   rectangular-port heads, with (a) a **milder cam with less duration**
   (the deactivation lifters can't take the LS3's lobes), (b) the
   **AFM (cylinder deactivation) lifters** and a **cam phaser**, (c)
   **valve-relief pistons, 10.4:1** vs 10.7, (d) **heavier intake valves**
   (it revs to 6,000, the LS3 to 6,600). So: **one LS3 record; the
   automatic Camaro SS carries the L99's factory parts** (cam + lifters +
   phaser, pistons, valves, its tune): 400 hp / 410 lb-ft, 6,000 rpm. OEM+:
   the **AFM delete with an LS3 cam** (the common real conversion) takes it
   to the LS3's 426.
2. **Rivals:** follow the change (snapshot re-baselined for those cars).
3. **Old saves:** factory-engine cars move to their real engine; swapped
   engines stay.
4. **OEM+ research:** all four families (import NA, import turbo, Ford and
   Mopar, GM V8s and Buick), after phase 1.

### Questions for the plan
1. **Camaro SS '12:** the automatic car on the L99 (real), or make its
   factory box the manual so it keeps the LS3?
2. **Rivals:** follow the engine changes (their ETs move a little) or keep
   theirs behind the scenes (like the gearboxes)?
3. **Old saves:** move factory-engine cars to their new engine, or keep
   what they have?
4. **OEM+ families to research first** (Phase 2).

## Sources
- Wikipedia (Dec 8): Ford Mustang (third generation); Chevrolet Camaro
  (fourth and fifth generation); Toyota AE86; Toyota Supra; Honda Civic
  (fifth generation); Chrysler Neon; Geo Metro; Honda Integra; Volkswagen
  Golf Mk5; Chevrolet Cobalt; Volkswagen Beetle; Mazda MX-5 (NA); Nissan
  Silvia; Honda S2000; Mazda RX-7; Mitsubishi Lancer Evolution; Subaru
  Impreza (second generation); Nissan Skyline GT-R; Nissan 350Z; Nissan
  GT-R; BMW M3; Porsche 911 (997); Lamborghini Aventador; Chevrolet Chevy
  II / Nova; Chevrolet Chevelle; Dodge Charger (1966); Plymouth Barracuda;
  Chevrolet Bel Air; Chevrolet Monte Carlo; Buick Regal; Ford Mustang
  (sixth generation); Chevrolet Corvette (C5, C6); Dodge Challenger; Dodge
  Viper; Chevrolet C/K (fourth generation); Ford F-Series (SVT Lightning);
  Ram pickup; Ford Mustang SVT Cobra.
- The game's data: `DR.ENGINES`, `DR.CARS`, `DR.ENGINE_FIT`, `DR.BELL`,
  `DR.CAR_BELL`, `roster.js` (dumped Dec 8).
- Also (Dec 8): Aaron Severson, "Understanding Gross Versus Net Horsepower Ratings", Ate Up With Motor; Wikipedia: Chevrolet small-block (1954-2003), Chevrolet big-block, Chrysler B engine, Chrysler Hemi engine, GM LS-based small-block, Horsepower; LS1Tech and CorvetteForum threads on the F-body vs Corvette LS1.
- To check before the plan: the Monte Carlo SS's torque, the 1970 LS6's
  net estimate, the Lima 2.3's torque, each fix's price and shop level.

## Build notes (phase 1, Dec 8)
- **Torque plateau** (`physics.js`): an engine can carry its real peak
  torque (`tqx`, lb-ft at the crank). `plateauOf(e)` bisects the share of
  the torque-to-power-peak span the curve holds flat (`S.x2`) so the stock
  engine makes its rated hp *and* that torque; `highK` follows from `x2`
  so power still peaks at `pk`. Engines without `tqx` keep the old curve
  exactly (rivals snapshot identical before any engine used it).
  `DR.resetEngineCal()` clears the calibrations (tests).
- **New engines** (`data.js`): `b6ze`, `bpze` (swap), `sr20det`, `ea113`,
  `lnf`, `v8_54sc`, `rb440`; fits, `DR.BELL` families (the `CAR_BELL`
  stand-ins are gone), sounds (`banks.json` `by_engine`; the 440 gets the
  hot-rod voice when built). The generic 2.0 turbo is `retired` (hidden in
  the shop unless the car has it).
- **Ratings:** `tqx` on 2JZ-GTE 315, Terminator 390, Hellcat 650, 302 HO
  300, 13B 217, LS1 350, LS7 470, LS3 426 / 420, VR38 545 / 463 (pk 6,400),
  997.2 Turbo 493 / 479 (pk 6,000), L539 759 / 531 (its curve reaches 517);
  gross-era engines at their realistic crank figure with `adv` (the
  advertised rating): Hemi 350 (adv 425), LS6 350 (adv 450, Holley 800),
  L48 350 240 (adv 295), 283 160 (adv 185), 440 310 (adv 375).
  `DR.advLabel(e)` on the dealer, first-car pick and engine shop. Names:
  the Neon's SOHC, the STI's VF43, codes for the V10, V12 and 997.
- **Car factory parts** (`DR.CAR_FACTORY`, `parts.js` `partOptions`,
  `physics.js`): a car's own part stands in for "Stock" while it runs its
  factory engine; `fpw` power factor, `fpk` / `ftq` peak shifts, `vt`
  valve float, `red` limiter (stock ECU only). Camaro Z28: F-body exhaust
  and airbox (0.945 each, -200 rpm each): 308 hp @ 5,200 / 332 lb-ft on the
  345 LS1. Camaro SS: L99 cam (0.95, torque peak -500), pistons (0.99),
  valves (-600 rpm float), limiter 6,000: 401 / 410. A cat-back on the Z28:
  330 hp; a swap drops the factory parts.
- **Rivals, won cars, saves** (`DR.ENG_MIGRATE`, `DR.engMap`): `G.oppInst`,
  `G.awardCar` and the save migration `engV1` (engine settings reset as
  after a swap). Hand-made rival builds in `rivals.js` mapped (7). Roster:
  `node tools/roster.js --engines` maps and re-times every regular on the
  current game (61 changed; biggest: Bel Air +0.76 s, Lightning +0.67,
  Charger +0.66, GTI +0.62, Camaro SS +0.39, Cobalt -0.36; some were
  already stale from the gearbox build). Snapshot re-baselined: 21 stock
  cars, 292 regular builds, 45 rival builds changed, every one traced to a
  changed engine or car.
- **Circuits:** the stock ideal-lap tables (`tracks.js`, `tracks2.js`,
  used to pick AI cars by pace and scale paces between tracks) regenerated
  from the current game.
- **Test:** `tools/tests/refine/engines.js` (both suites): every car's
  engine and numbers, the Camaros' factory parts, an upgrade and a swap,
  the advertised label, the shop, rivals, an old save, gearbox families,
  sounds.

- **Dec 9 recheck:** `engV1` (old saves) now also handles a gearbox bought
  for the old stand-in engine's bellhousing: if it doesn't fit the real
  engine (a Nissan box on a GTI that ran the generic 2.0T), it goes to the
  shelf at its price with its wear and the factory box goes back in, as
  after a swap. A box that still fits with an adapter (a Toyota T50 on a
  Miata that ran the 4A-GE) stays, no adapter charged (it went in when it
  needed none). In `refine/engines.js`. The classes test's plated C5 now
  rates D 400 (was D 399, the LS1's real torque): the check takes D 39x/400.

- **Dec 9 ship checks:** full run clean (74 lines, ALLDONE, rivals identical),
  then the circuits' stock ideal-lap tables rewritten for every car
  (`tracks.js` t.stock, the 4 tables in `tracks2.js`; they set circuit
  rivals' pace and the street start's rival pick): 131 entries moved by
  0.05 s or more, biggest Charger +4.1 s (Highway), Cobalt -2.9, GTI +3.0;
  Pro Mod, dragster and Willys moves were already stale from the gearbox
  build. Recomputed afterwards: 0 mismatches. Quick run clean (50 lines).

## Phase 2 research: OEM+ parts (started Dec 8)
Owner: research all four families (import NA, import turbo, Ford and Mopar,
GM V8s and Buick). Notes as found; gains from forum dynos are marked so.

### Import NA (first pass)
- **BMW S54: the M3 CSL airbox.** The CSL's carbon airbox (with the CSL's
  intake tune) is the classic OEM+ on the E46 M3. Isolated gain not
  documented cleanly: vendors say "up to 20-25 hp" with a tune; a tuner's
  guide calls the stock airbox already good and says a tune alone gives
  20+ whp; forum dyno sheets mix it with other parts. Needs an Alpha-N /
  CSL tune to run (Turner, Karbonius listings; Right Foot Down "A Tuner's
  Guide to the E46 M3"; nam3forum S54 dyno database). To firm up.
- **Mazda B6 -> BP 1.8.** Flyin' Miata sells the 1.6-to-1.8 kit for the
  '90-93 cars; the NA 1.8 makes ~128-133 hp (vs 116), runs on the 1.6's
  harness and ECU with the NA cam angle sensor and alternator; the NB's
  head (1999-2000) is the better 1.8 (owners); a well-built NA 1.8 with
  ITBs, cams and an NB head ~170-180 whp (forum estimate). (The BP is in
  the game as a swap already.)
- **Honda B18: Type R parts on a GSR.** The ITR intake cam on a stock GSR
  with bolt-ons: 197.8 whp / 138 lb-ft on a Mustang dyno (Honda-Tech
  build thread); the ITR's single-port intake manifold doesn't bolt to a
  B18C1 without changes (forum). Our Integra is already the Type R; this
  fits a GSR-engined swap or a Civic with a B18.

### Import turbo (first pass)
- **VW EA113: the K04 turbo.** Factory on the Golf GTI Edition 30, Audi S3
  (8P), TTS and Golf R (Mk6) (bar-tek listings); needs its software and a
  higher-flow fuel pump (Integrated Engineering kit notes). Shop claims of
  270+ hp stock-K04 cars and 350-420 hp "Stage 2" are marketing; one Mk5
  owner measured 184 hp stock, 225 Stage 1 (mk5golfgti.co.uk). To firm up
  with dyno sheets.
- **GM LNF: GM's Turbo Upgrade Kit** (Chevrolet Performance 19369111): 290
  hp / 340 lb-ft (from 260 / 260), launched at $650 MSRP (2008), ~$930 now
  (JEGS); a dealer flashes the calibration, two new MAP sensors, premium
  fuel; GM's description keeps the factory warranty (dealers have
  disagreed). Sources: JEGS listing, Autoblog / Motor Authority (Dec 2008),
  Wikipedia (GM Ecotec). **The cleanest OEM+ part found so far.**
- **Nissan SR20DET: the S15's ball-bearing T28.** A bolt-on for an S14
  (reroute the intake pipe); good for ~280-310 hp at ~1.3 bar (vendor and
  tuning-guide estimates); the S14 kouki already had a ball-bearing T28 in
  Japan per some owners: the gain over an S14 T28 is small. Low priority.

### Already in the game (OEM+ parts that exist)
- Lima 2.3: Factory 2.3 Turbo Pistons (forged) `p_lima`.
- 283: Dual Carter WCFB 4-barrels (1957) `c2x4`; Rochester Ramjet fuel
  injection (1957) `ramjet`. So the Bel Air's period options are mostly in;
  only the Duntov solid-lifter cam ("097") is missing.
- The engine swaps already cover several "OEM+ engines": the BP 1.8 for the
  Miata, the L67 3800 (`v6_38sc`) and the GN 3.8 Turbo (`v6_38t`) for the
  Camaro V6. A part version of those would duplicate the swap.

### Import NA (second pass, Dec 9)
- **S54 CSL-style plenum, measured** (MotoIQ, Project E46 M3 part 11, Castro
  Motorsport plenum, back-to-back on MKC's dyno): **+8 to 12.5 whp at
  7,500-8,200 rpm**, nothing lower (it got back the midrange a no-plenum
  setup lost); baseline already had an EAS intake kit (+3-5 whp up top
  itself). Needs a MAP or Alpha-N tune (the factory air meter goes). So:
  about +4% at the top only, with a tune. Real CSL carbon box: "four to five
  grand"; replicas cheaper. (Fetched plainly with curl; the web tool got a
  bot check.)

### Ford and Mopar (first pass, Dec 9)
- **5.0 HO (Fox): the '93 Cobra package.** The Cobra (235 hp) vs the '93
  GT (205 hp): GT-40 iron heads (1.84/1.54 valves, 62.5 cc), the GT-40
  two-piece aluminum intake, 1.7 roller rockers (GT 1.6 stamped), a
  different cam, 24 lb injectors (GT 19), 65 mm throttle body, 70 mm MAF.
  Ford re-rated the 5.0 from 225 to 205 in 1993 without hardware changes,
  so the package is worth about +30 hp on the same test (Wikipedia: Ford
  Mustang SVT Cobra; mustangspecs.com; forum threads). In the game the Fox
  is the 225 rating: the package = +30 hp, split heads / intake / rockers.
- **Coyote (2018 GT): the Bullitt 87 mm throttle body** (Ford Performance
  M-9926-M50B, adapter M-9474-M5087, needs a calibration). The 2018 GT's
  own intake is already as good as the GT350/Bullitt intakes on the dyno
  (VMP test via FordMuscle: the stock 2018 manifold narrowly beat them).
  The Bullitt makes 480 vs the GT's 460 with that throttle body + the
  GT350 intake + tune. Throttle-body-only gain not isolated anywhere found.
  Probably not worth a part (no real choice). **Drop unless a test turns
  up.**
- **440 Magnum -> 440 Six Pack** (Charger): 390 vs 375 gross (490 vs 480
  lb-ft). Differences: the Six Pack aluminum intake with three Holley
  2-barrels (the main part), a slightly hotter hydraulic cam, Hemi valve
  springs, heavier rods, chrome-stem valves, a Hemi high-volume oil pump
  (Jalopnik, SlashGear, For A-Bodies Only 1969 comparison). In net terms
  about +4% (15/375). Part: the Six Pack induction (intake + three 2bbls)
  in the carb section, like the 283's dual quads.
- **Hellcat: Direct Connection Stage 1** (a 3.17 in supercharger pulley + a
  calibration; dealer-installed keeps the warranty): 717 -> 747 hp
  (2015-20) / 757 (2021-23), 696 lb-ft. Stage 2 (885 hp) is Redeye only.
  Price: Pre-Stage kit $895 + Stage 1 (Redeye Stage 1 listed at $395)
  (Dodge Garage, Mopar Insiders, The Drive). Factory-backed, so OEM+ in
  spirit. In the game: our Hellcat is 707: +5.6% = ~747.
- To do: Terminator and the 5.4 Lightning (Ford Racing pulley/calibration
  kits, factory-brand), 454 LS6 (top of the line, likely nothing).

### GM V8s and Buick (first pass, Dec 9)
- **LS1: LS6 intake manifold** on a '98-00 LS1 (factory on 2001+): forums
  agree ~5-10 whp on a stock car, 12-17 with headers/cam (Corvetteforum,
  ls1tech threads; no magazine test found yet). Cheap (used ~$100-200).
- **LS1: LS6 cam** (the '02-04 Z06 cam): gains mostly with LS6 (243) heads;
  on 241 heads "not worth the squeeze" (forum). Owners report ~15-20 rwhp
  with supporting mods. Needs better springs. To firm up.
- **Camaro SS (WS6) ram-air hood + SS exhaust:** 320 vs 305 rated ('98-00);
  owners: the hood is the main difference, the exhaust is 2.5 vs 2.25 in
  tailpipes (1-2 hp); real gain 3-5 hp "inside dyno repeatability"
  (camaroz28.com, ls1tech). **Drop** (no real gain).
- **L99 -> LS3 cam (AFM delete):** vendor: AFM delete ~12-15 hp by itself;
  the LS3 conversion (heads off: the AFM lifters sit under the deck)
  ~$4,500 with a tune (Camaro5 threads). In the game this is "put the LS3
  cam back": the L99 cam's -5% goes; the L99 valves and pistons stay.
- **SBC 350: Vortec (L31) heads:** +30-50 hp over smog-era heads (forum
  estimates); MotorTrend Engine Masters: +50 hp on a ZZ4 with stock Vortec
  heads (via Jalopnik); they need a Vortec intake. Also raise compression
  (64 cc). Cheap, iconic. Our Nova's 350 is a '68 L48 (not smog heads): the
  gain over 1968 heads is smaller; to firm up.
- **C1500 TBI: the 454's TBI throttle body** (50 mm bores, 80 lb injectors):
  alone on a stock 350 TBI it adds little; it wants a bored intake, the
  injectors and a chip (gmsquarebody, gmt400 forums). **Drop** (or a small
  part with a tune).
- **Buick GN: the GNX parts** (the swap engine `v6_38t`, 245): GNX = bigger
  Garrett turbo (ceramic wheel), bigger intercooler + piping, a less
  restrictive exhaust, a recalibrated ECU (and freer-flowing heads per some
  sources). Rated 276, believed ~300 (Carscoops, Classic Industries).
  Parts only matter for the GN swap engine: low priority.
- **L36 + L67 supercharger:** forums disagree (the L67's lower compression
  and different heads/pushrods; L36 pistons "soft"); ZZP's kit bolts an M90
  onto a FWD Series II but "will not work on RWD Firebirds or Camaros".
  **Drop** (the L67 swap engine already covers it).

### Second pass (Dec 9): anchors and prices
- **Factory boost is already adjustable in the game** (`DR.FI.fi_oem_sc`
  maxBoost 16, `fi_oem_s` 20; Setup's boost with an ECU tune). So the
  Hellcat's Direct Connection Stage 1 (pulley + calibration) and GM's LNF
  kit (calibration) add nothing a player can't already do: **drop both as
  parts** (a Guide line can name them).
- **LS6 parts on an LS1, anchored on GM's ratings:** the 2002-04 LS6 (405)
  vs the 2001 C5 LS1 (350): heads (243: bigger ports, 64 cc chambers ->
  10.5:1), cam, intake (also on '01+ LS1s), a better MAF. Forum gains:
  intake 5-10 whp; 243 heads on a stock LS1 ~20 whp (15-30); the '02 LS6
  cam ~15-20 whp with the heads (less on 241 heads). Sum ~+15%, matching
  the rating gap.
- **'70 LT-1 parts for a '68 L48 350** (Wikipedia: Chevrolet LT-1;
  Corvette Forum C3 threads): LT-1 370 gross vs L48 300 (295 in '68): the
  solid-lifter cam, 11:1 pistons, 2.02/1.60 "fuelie" heads with screw-in
  studs and guide plates, a high-rise aluminum intake + Holley 780,
  2.5 in exhaust, transistor ignition. +25% gross for the whole package
  (compression and exhaust are already parts in the game: p2 +4%, cat-back).
- **283: the Duntov "097" solid cam** (NCRS threads: 228/230 @ .050, .395/
  .400 lift): 1957 dual quads 245 (hydraulic) vs 270 (Duntov) = +10%;
  fuelie 250 vs 283 = +13%. Repros sold (Sealed Power/Speed Pro "097"
  clones; Elgin ~$250).
- **440 Six Pack prices:** Edelbrock 2475 Six Pack intake $588-650 (JEGS,
  Summit); three Holley 2-barrels ~$1,300 (older article); a complete
  Mancini kit $5,395 (new, all parts). In-game the 283's dual quads cost
  $1,800: same ballpark (~$1,900).
- **'93 Cobra GT-40 intake:** Holdener's dyno test (EngineLabs, search
  snippet only: site blocked, owner said skip): "nearly 20 hp over the
  stock 5.0 H.O. intake" on a modified engine, a little low-speed torque
  lost; owners: intake alone 10-15 hp on a stock 5.0. BangShift's head test
  (E7TE vs GT40P vs AFR) is blocked (403).
- **VW EA113 K04: the Golf GTI Edition 30 / Audi S3 turbo.** Edition 30:
  230 PS / 300 Nm vs GTI 200 PS / 280 Nm, boost 1.2 bar (vs 0.9), a
  bigger intercooler, uprated rods, pins (21 vs 19 mm) and rings (Autobild,
  australiancar.reviews, mk5golfgti.co.uk). BorgWarner: the K04 flows
  ~330 hp max. The swap needs software + a fuel pump.
- **SR20DET S15 turbo:** the S15 Spec-R 250 PS (6-speed) vs S14 kouki 220
  PS: the ball-bearing T28R plus management (Wikipedia SR20DET; DSport
  Test & Tune). A bolt-on for an S14 (intake pipe reroute).
- **S54 CSL plenum:** measured +8-12.5 whp at 7,500-8,200 (above).

## 8. The OEM+ plan (phase 2, draft Dec 9, for approval)
Factory parts from a higher model, sold for the engines they fit. Each one
gives its **real gain** (a fixed percentage, like the Camaros' factory
parts already do, not the headroom-scaled gain of the generic bolt-ons)
and costs about what it costs **used or as a reproduction**, so it's the
cheaper, smaller step before the aftermarket parts. Shown only on the
engines they fit, with a small FACTORY tag and the car they come from.

| # | Part (where it lives) | Fits | Gain | Price |
|---|---|---|---|---|
| 1 | LS6 Intake Manifold (2001+) - Bolt-Ons > Intake | LS1 (Camaro Z28, C5) | +2.5% | $250 |
| 2 | Z06 Camshaft + LS6 Springs - Top End > Cams | LS1 | +4% | $450 |
| 3 | Z06 Heads (243 castings) - Top End > Heads | LS1 | +6% | $700 |
| 4 | Fuelie Heads (2.02 "double hump") - Top End > Heads | 350 (Nova, Willys) | +5% | $1,000 |
| 5 | '70 LT-1 Solid Lifter Cam - Top End > Cams | 350 | +8%, peak +400 rpm, lopey idle | $500 |
| 6 | LT-1 Aluminum High-Rise Intake - Bolt-Ons > Intake | 350 | +3% | $450 |
| 7 | Vortec Heads (L31) + Vortec intake - Top End > Heads | 350, C1500's TBI 350 | +4% (350) / +8% (TBI) | $600 |
| 8 | Duntov "097" Solid Cam (1957) - Top End > Cams | 283 (Bel Air) | +10%, peak +400 rpm | $400 |
| 9 | GT-40 Intake ('93 Cobra) - Bolt-Ons > Intake | 5.0 HO (Fox) | +4%, a little low end lost | $350 |
| 10 | GT-40 Iron Heads - Top End > Heads | 5.0 HO | +6% | $600 |
| 11 | 1.7 Roller Rockers ('93 Cobra) - Top End > Valvetrain | 5.0 HO | +2% | $300 |
| 12 | 440 Six Pack (three Holley 2-barrels) - Fuel > Carburetor | 440 (Charger) | +4% | $1,900 |
| 13 | M3 CSL Carbon Airbox - Bolt-Ons > Intake | S54 (M3) | +4% up top only; needs an ECU tune | $4,000 |
| 14 | K04 Turbo (Audi S3 / GTI Edition 30) - Forced Induction | EA113 (GTI) | 17 psi: ~227 hp (230 PS, vs 197); needs a tune | $900 |
| 15 | S15 Ball-Bearing T28 - Forced Induction | SR20DET (Silvia) | quicker spool, ~+10% at S15 boost | $700 |

Checks against the factory: 1-3 on a C5 = +13% (345 -> ~390, the 2001
Z06 made 385); 4-6 + the high-comp pistons = +21% (the LT-1 was +25%
gross over the L48 with its exhaust); 9-11 = +12% (the '93 Cobra +15% over
the GT with its injectors and throttle body); 8 = the 1957 245 -> 270;
12 = 375 -> 390; 13 = MotoIQ's dyno; 14 = 200 -> 230 PS; 15 = 220 -> 250 PS.

**Left out (no real choice or no real gain):** Hellcat Direct Connection
Stage 1 and GM's LNF kit (Setup's boost already does it); the Camaro SS
ram-air hood (3-5 hp, inside dyno noise); the Coyote's Bullitt throttle
body (the 2018 intake already tests best); the 454 TBI throttle body on the
C1500 (little alone); the L67 blower on the L36 (the L67 swap engine covers
it; the bolt-on kit is FWD only); GNX parts (the GN is only a swap
engine); GT-R NISMO turbos (same power, response only); the top-spec
engines (2JZ, RB26, 13B, 4G63, EJ257, VR38, 997 Turbo, LS7, Hemi, Viper,
V12); the Miata BP (already a swap); Type R parts (our Integra is the Type
R); the Metro's Sprint Turbo parts (the turbo kits cover it).

**What it touches:** parts data (`only:` engines, fixed prices: not the
engine price scale); physics: the factory-part gain (`fpw`, `fpk`, `ftq`)
read from bought parts too, two factory turbo records, one carb record;
the shop (FACTORY tag + "from the 2002 Corvette Z06"); the dyno and
classes follow by themselves; engine swaps send them to the shelf like any
engine part; the Guide (one line in the parts topic). **Saves:** nothing
changes (new options only). **Rivals:** unchanged, snapshot identical.

**Questions with it:** (a) which parts go in (by family); (b) on the auto
Camaro SS's L99, should any cam swap also cost the AFM delete (lifters +
valley cover, heads off: about $500-700 in parts, an estimate), since the L99
cam can't be swapped without it?; (c) the CSL airbox: the real carbon
part at $4,000, or a replica at ~$2,000?; (d) the LT-1 solid cam: give it
the built (lopey) engine voice?

### Owner's answers on the OEM+ plan (Dec 9)
- **All 15 parts go in** (GM: LS6 intake, Z06 cam + springs, Z06 243 heads,
  Duntov 097 cam; 350: fuelie heads, '70 LT-1 solid cam, LT-1 aluminum
  intake, Vortec heads; Ford/Mopar/imports: the '93 Cobra GT-40 set (intake,
  heads, 1.7 rockers), the 440 Six Pack, the K04 and S15 turbos, the M3 CSL
  airbox).
- **Side rules:** "Go with what you think is best for each of these 3,
  keeping in mind we're looking for realism without overwhelming the player
  and maintaining the early-mid 2000s PS2 racer vibe." Decided:
  - **No AFM-delete charge on L99 cam swaps.** Rechecked: cams are sold that
    keep the AFM lifters (Camaro5 vendor posts: "gains up to approx. 80hp by
    just sliding in the camshaft kit while keeping AFM lifters"; the delete
    adds ~12-15 hp for bigger lobes). So my question's premise was wrong;
    a hidden extra charge would only confuse.
  - **CSL airbox: the replica**, not the $4-5k carbon original: the measured
    gain (MotoIQ) is from a replica plenum, and replicas are what tuners
    bought. Price from a current listing.
  - **The LT-1 solid cam gets the built (lopey) voice**, like a Stage 2 cam.

## Build notes (phase 2, OEM+ parts, Dec 9)
Built in `/home/user/dr-oem` (branch `oem`).
- **Data (`parts.js`):** 13 options with `oem: true`, `only: [engines]`,
  `fpw` (power factor; `fpwBy` per engine: the Vortec heads +4% on the 350,
  +8% on the C1500's TBI 350), `fpk` (power-peak rpm), `from` (the donor car,
  added to the text as "A factory part, from ..."): intake i_ls6 / i_lt1 /
  i_gt40 (low +0.02) / i_csl (tune 'hard', fpk +200, low +0.03); heads
  hd_243 / hd_fuelie / hd_vortec / hd_gt40; cams c_z06 (fpk +200) / c_lt1
  (fpk +400, low .05) / c_097 (fpk +400, low .03), all stress 0; valvetrain
  vt_cobra (vt 0); carb c6pk (cfm 1000, vacuum outboards, pw 1.04).
  Prices are fixed (`o.oem` skips the engine price scale); levels come from
  the price as for any part (most Street; fuelie Sport; Six Pack and CSL Pro).
- **Turbos:** `DR.FI.fi_oem_k04` (ea113: comp 46 / turb 50, max 22, donor
  boost 17, $900) and `fi_oem_t28bb` (sr20det: ball bearing, comp 47, max
  20, donor boost 9, $700). `swap: true` and no `price` (so the physics
  treats them as a factory turbo: factory intercooler, ECU boost control,
  no extra weight), the shop price is `cost`. `DR.turboSpec` returns their
  own hardware; the FI list shows them first under "Factory upgrades" for
  their engine only. Physics: `fb` = the donor boost once tuned (untuned the
  ECU holds the engine's old boost); `tuneDefaults` starts at the donor
  boost; the Setup note names it.
- **Physics:** bought `oem` parts join the car factory parts in `facParts`
  (fixed power factor and peak shift); a `tune: 'hard'` one (the CSL airbox)
  gains nothing without a tune and adds an untuned note.
- **Shop:** "Factory" after the level on the card and in the window.
- **Sound:** `DR.camSound(id)` (the option's `snd`): the LT-1 cam sounds like
  a Stage 2 (lope + the built voice), the Z06 and 097 cams a Stage 1.
- **Guide:** one line in the swaps topic.
- **Measured** (`refine/oem.js`): every gain on target (LS6 intake +2.5%,
  Z06 cam +4% / +200 rpm, 243 heads +6%, fuelie +5%, LT-1 cam +8% / +400,
  LT-1 intake +3%, Vortec +4% / +8% TBI, 097 +10% / +400, GT-40 intake +4%,
  heads +6%, rockers +2%, Six Pack +4%, CSL 0 untuned / +4% tuned, peak
  +200). K04: untuned 13 psi, tuned 17 psi ~228 hp (a K03 tuned to its 18
  psi tops out at 233 with injectors and pump); E85 269 vs the K03's 255,
  race gas 255 vs 242. S15 T28: spool lag 0.132 vs 0.156, E85 280 vs 266.
  Nothing listed on an engine it doesn't fit (every car checked). A swap
  sends a fitted part to the shelf at its price; it doesn't fit the new
  engine. Rivals identical.
- **For the owner (value against the aftermarket parts):** on the LS1 the
  Z06 heads (+6%, $700) beat Ported & Polished heads (+5.5%, ~$1,650); on
  the '68 350 the fuelie heads (+5%, $1,000) and the Vortec heads (+4%,
  $600) are well behind Ported & Polished (+14%, ~$1,300). Those are the
  real gains; the 350's generic head gains are generous. A question, not
  a change.

- **Dec 9, after the ship:** owner: fuelie heads to $800 (from $1,000); the Vortec heads stay $600. Then a rival-builder tool, then an LS1 check of its generic gains (BACKLOG).
