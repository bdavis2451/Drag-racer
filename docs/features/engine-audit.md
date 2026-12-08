# Engine audit (Dec 8)

Status: **audit and questions, no code.** Like the transmission audit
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
- To check before the plan: the Monte Carlo SS's torque, the 1970 LS6's
  net estimate, the Lima 2.3's torque, each fix's price and shop level.
