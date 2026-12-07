# Transmissions: audit and plan (Dec 7)

Status: **owner's answers in (Dec 7); deeper research on the unrated boxes,
then every family's stage table, then the plan for approval. No code.** The first talk (the Monte's problem, the first options) is in
`trans-depth.md`; this file is the working plan from here.

## The owner's words (Dec 7)
- "audit our trans system ... make sure each car has the appropriate trans
  selections. I think we have some that are labeled just like four speed
  close ratio. Let's make sure that's appropriate for the vehicle."
- "start planning to move toward upgrade tier packages ... simple, stage 1,
  stage 2, stage 3, etc. But underneath that simple selection ... the real
  groundwork or framework for transmission internals. So say stage 1 gets
  you a hardened input shaft and upgraded clutches ... one simple selection
  for the player, but underneath ... separate individual parts ... if
  somebody is pushing a trans and just the clutch breaks in it ... it can get
  torn down, rebuilt, and just that gets replaced."
- "A failure breaking one part, that's not necessarily true ... if clutches
  were to burn up, that's one thing, but say an input shaft snaps ... that
  could very well grenade the entire transmission."
- Earlier the same day: the TH400 should be in the shop **once**, then
  upgrade up to the billet case (the Powerglide the same); **no
  percentages**: each box gets real ratings step by step.
- The engine audit comes next, in its own doc (`engine-audit.md`), parked.

## 1. Audit: what the game has

### 1a. How gearboxes work in the game now
- A gearbox is one part (`DR.TRANS`, `data.js`): its ratios, shift time,
  efficiency, a torque rating (`maxTq`) and a price. 44 boxes.
- **One shop list for every car** (`DR.TRANS_SHOP`, 30 boxes): only the
  transaxle / rear-drive split and diesel or not filter it. So a Miata can
  buy a muscle car's close-ratio 4-speed, a Hemi a GM Turbo 400, a Beetle a
  10-speed.
- **Breaking:** one chance per pass when the engine's peak torque (plus
  nitrous) passes the rating by 5% (`physics.js` risk). Nothing else loads
  it: not the transbrake launch, the converter's multiplication or heat.
  The whole box is broken; the repair bill is the box: remove and refit
  $300, "rebuild parts (gears, bands, clutches)" 30% of its price, labour;
  10 hours in the shop.
- **No wear** (the clutch disc of a manual wears; the gearbox doesn't).
- **Related parts already in** (Drivetrain): torque converter (stall),
  valve body (a shift kit, a manual valve body), transbrake, shifter,
  clutch, flywheel, driveshaft, diff, gears, rear end. A real shift kit and
  transbrake live in the valve body, so these fit the new plan as they are.
- **Gear ratios** can only be set on the sequential race boxes.
- **Rivals** use 11 box ids in their builds (T5 V8, close-ratio 4-speed,
  8-speed auto, built TH400, Powerglide, 7-speed DCT, sequentials, built
  transaxle, clutchless 5-speed, Lenco).

### 1b. Car by car (the game's box vs the real ones)
Real boxes from each car's Wikipedia infobox unless noted; ratings in
lb-ft (the game's, then the real or best estimate, section 2).

| Car | Game: factory box (holds) | Game: dealer's other box | Real boxes | Problem |
|---|---|---|---|---|
| Mustang GT '89 | "5-Speed Manual" (339) | "4-Speed Automatic" (406) | Borg-Warner T-5 World Class; AOD 4-speed auto | generic names; too strong (T-5 WC 265 before 1990, AOD ~300) |
| Mustang LX 2.3 '89 | T5 (4-cyl) (280) | "4-Speed Automatic" | T-5 (4-cyl, 240); A4LD auto | rating; generic auto |
| Camaro V6 '98 | T5 (V6) (310) | "4-Speed Automatic" | T-5; 4L60E | generic auto |
| Camaro SS '12 | "6-Speed Automatic" (590) | TR6060 (701) | TR-6060; 6L80 | generic auto |
| AE86 Trueno | "5-Speed Manual" (339) | none | T50 5-speed (owners call it the weak point); A42DL auto | far too strong; name |
| Supra Turbo | "6-Speed Manual" (553) | "4-Speed Automatic" | Getrag V160 6-speed; A340E auto | generic names |
| Civic Hatch | 5-speed transaxle (295) | 4-speed auto transaxle | Honda S20 5-speed; S24A 4-speed auto | generic names |
| Neon R/T | 5-speed transaxle (295) | none | NVG T-350 5-speed | name |
| Geo Metro | 5-speed transaxle (295) | **4-speed** auto transaxle | 5-speed; **3-speed** MX17 auto | wrong auto |
| Integra Type R | 5-speed transaxle (295) | none | close-ratio 5-speed (B-series) | name |
| Golf GTI | 6-speed transaxle (406) | 6-speed DSG | 6-speed (02Q); 6-speed DSG (DQ250) | names |
| Cobalt SS | HD 5-speed transaxle (443) | none | Saab F35 5-speed | name |
| VW Beetle | **"4-Speed Close Ratio" (664)** | none | VW 4-speed manual transaxle | wrong box (a muscle car's), 664 lb-ft on a 71 lb-ft engine |
| MX-5 Miata | "5-Speed Manual" (339) | "4-Speed Automatic" | Mazda 5-speed; Jatco 4-speed auto | generic; too strong (owners report 2nd breaking near 250) |
| Silvia S14 | "5-Speed Manual" (339) | "4-Speed Automatic" | 5-speed (FS5W71C); 4-speed auto | names |
| S2000 | "6-Speed Manual" (553) | none | Honda 6-speed | name |
| RX-7 FD | "5-Speed Manual" (339) | "4-Speed Automatic" | Mazda 5-speed; 4-speed auto | names |
| Lancer Evo IX | HD 5-speed transaxle (443) | none | 5-speed (6-speed on the MR) | name |
| WRX STI | "6-Speed Manual" (553) | none | Subaru TY85 6-speed | name |
| Skyline GT-R R34 | "6-Speed Manual" (553) | none | Getrag 233 6-speed | name |
| 350Z | "6-Speed Manual" (553) | RE5R05A 5-speed auto (479) | FS6R31A 6-speed; RE5R05A | manual's name |
| GT-R R35 | "6-Speed Dual-Clutch" (590) | none | GR6 dual-clutch | name |
| M3 E46 | "6-Speed Manual" (553) | none | Getrag 6-speed; SMG-II | name; SMG missing |
| 911 Turbo | "7-Speed Dual-Clutch" (664) | none | PDK (ZF 7DT); 6-speed manual | name; manual missing |
| Aventador SVJ | **"7-Speed Dual-Clutch"** (664) | none | **7-speed Graziano ISR single-clutch automated manual** | wrong box |
| Nova SS '68 | **"4-Speed Automatic" (406)** | "4-Speed Close Ratio" | Powerglide; TH400; Muncie M20/M21/M22; Saginaw 3-speed | no 4-speed autos in 1968 |
| Chevelle SS '70 | "4-Speed Close Ratio" (664) | Turbo 400 (664) | Muncie M21/M22; TH400 | names; ratings |
| Charger R/T '69 | **"3-Speed Turbo 400 (Built)" (1,475)** | "4-Speed Close Ratio" | TorqueFlite 727; A833 4-speed | a built GM box in a Mopar |
| Hemi 'Cuda '70 | "4-Speed Close Ratio" (664) | TorqueFlite 727 (664) | A833 4-speed; 727 | name |
| Bel Air '57 | 2-Speed Powerglide (332) | 3-Speed column manual | Powerglide (cast iron); 3-speed; Turboglide | fine |
| Willys Gasser '41 | "4-Speed Close Ratio" (664) | none | a gasser's: a Muncie 4-speed (period swap) | name |
| Monte Carlo SS '87 | "4-Speed Automatic" (406) | none | 200-4R | name; rating (built 200-4Rs 400-675) |
| Buick GNX | "4-Speed Automatic" (406) | none | 200-4R (GN-spec) | name |
| Camaro Z28 '98 | "6-Speed Manual" (553) | "4-Speed Automatic" | T56; 4L60E | names; too strong (T56 450) |
| Cobra '03 | "6-Speed Manual" (553) | none | T56 | name |
| Mustang GT '18 | "6-Speed Manual" (553) | 10R80 (664) | Getrag/Ford MT82; 10R80 | manual's name |
| Corvette C5 | "6-Speed Manual" (553) | "4-Speed Automatic" | T56; 4L60E | names |
| Corvette Z06 | "6-Speed Manual" (553) | none | T56 (TR6060 from 2008) | name |
| Challenger Hellcat | "8-Speed Automatic" (811) | TR6060 (701) | ZF 8HP90; TR6060 | auto's name |
| Viper ACR | TR6060 (701) | none | TR6060 | fine |
| C1500 | "4-Speed Automatic" (406) | NV3500 (332) | 4L60E; NV3500 (4L80E on heavy duty) | auto's name |
| F-150 Lightning | 4R100 (664) | none | 4R100 | fine (its engine: see the engine audit) |
| Ram 2500 Cummins | 68RFE (1,180) | G56 (1,254) | 68RFE; G56 (AS68RC on the 3500) | ratings to check |
| Pro Mod Camaro | Lenco 5-speed (3,319) | none | Lenco, Liberty clutchless, Pro Mod TH400 / Powerglide | fine |
| Top Dragster | Powerglide (1,918) | none | Powerglide | fine |

### 1c. The shop list
- **The same box several times:** the Turbo 400 three times (the factory
  one, dealer-only, 664; "Built", 1,475; "Pro Mod Billet", 3,172); the
  Powerglide three times (the cheap 2-speed 332; "Powerglide 2-Speed"
  1,918; "Pro Mod Billet Case" 2,877); the 10R80 twice; the 68RFE twice; a
  6-speed manual and a "Built" one; transaxles plain and HD/built; the
  sequential plain and heavy duty.
- **Generic boxes** with no real box behind them, offered to every car:
  "5-Speed Manual", "5-Speed Manual HD", "4-Speed Close Ratio", "6-Speed
  Manual", "6-Speed Manual (Built)", "4-Speed Automatic", "6-Speed
  Automatic", "8-Speed Automatic", the transaxles.
- **Race boxes** that fit any engine for real (with its bellhousing or an
  adapter): the clutched dog box, the sequentials, the clutchless 5-speed,
  the Lenco, the Pro Mod Powerglide and TH400.

## 2. Research

### 2a. Ratings and weak points by family
Ratings are engine torque the box holds (lb-ft); builders rate in hp, so
some are hp. "Est." = no published rating; from owners' and builders'
reports.

| Box | Stock | Weak points (first to go) | Built | Sources |
|---|---|---|---|---|
| GM TH400 | 450 lb-ft ("conservative"); OEM parts ~500 hp | clutches, then the intermediate sprag, forward hub / input shaft to drum, sun shell; the case cracks at very high power | 1,000+ hp built on the stock case; ~1,500 hp needs an aftermarket case; Pro Mod 3,000 hp | Chevy Hardcore, Dragzine, LS1Tech, TCI via Dragzine |
| GM Powerglide | est. ~350 hp; aluminum case from '62 (the cast iron one ~100 lb heavier) | the input shaft ("oft-considered the weak link"), the die-cast case at high power | ~700 hp properly upgraded; Pro Mod (ATI 356T6 SFI case) 3,000 hp | Dragzine, Chevy Hardcore, Gearstar |
| GM 200-4R | not published (est. ~330) | forward drum and shaft, input shaft, sun shell | Gearstar Level 2 400 lb-ft, Level 3 500, Level 4 675 ($5,995 / $6,995 / $7,995 complete) | Gearstar |
| GM 700R4 / 4L60E | 300-375 lb-ft | 3-4 clutch pack, sun shell (splits on a hard 1-2 or a brake-torque launch), 3-pinion planetaries | builds to ~500-700 hp (est.) | Speedway, Bowler, Gearstar, TCI |
| GM 4L80E | 440 lb-ft | | built 1,000+ hp (est.) | Chevy Hardcore, Hughes |
| Ford AOD | ~300 lb-ft | the input shaft (more so with a lockup converter, hard downshifts) | ~450 hp (JEGS performance AOD) | forums, JEGS, Sonnax |
| Ford 4R100 | 1,000 lb-ft at the input after the converter (~526 engine) | the input shaft | a 300M shaft rated 2,000 lb-ft | forums, vendors |
| Ford 10R80 | stock clutches ~600-700 hp | clutch packs | 1,000-1,500 hp with more friction surfaces | Brady Performance, Performance Racing |
| Mopar 727 | ~450-500 hp (Hemi-grade parts stronger) | clutches | 600+ hp | Gearstar |
| Mopar A833 | never published | | | forums |
| Muncie M22 | 400 lb-ft (reproduction's rating) | | M20 / M21 weaker (est.) | Silver Sport via DX Engineering |
| Borg-Warner T-5 | 240 (4-cyl), 265 (standard), 300 (World Class after ~1990), 330 (Z-spec) | gears (3rd), input bearing | next box up: TKO 500 / 600 | Wikipedia, JEGS |
| Tremec T56 / TR6060 | T56 450; TR6060 430-650 by gearing | synchros, 3rd gear | Magnum 700 lb-ft | CJ Pony Parts, Wikipedia, Tremec |
| Ford MT82 | not published (one forum claim of 600) | 2nd / 3rd synchros (owners) | | forums |
| ZF 8HP90 | 900 Nm (~664 lb-ft) | clutch packs | 1,100 lb-ft / 1,300 hp built | Jalopnik |
| 68RFE / 48RE | 48RE input ~560 lb-ft; 68RFE ~500 rwhp / 1,000 lb-ft with programming | converter, clutches | ~1,000 hp built (both) | Diesel Hub, FASS |
| G56 | not published | its clutch; the case flexes | | FASS |
| Nissan GR6 (GT-R) | stock clutches ~650 lb-ft | clutch packs | Stage 1 600, Stage 3 900, Stage 4 1,200 lb-ft (JustJap); KS1 1,000-1,300 | JustJap, Colab |
| VW DQ250 (DSG) | software 350-380 Nm; ~500 Nm before the mechatronic gives out | clutches, mechatronic | clutch kits 700-750 Nm | tuners, Bar-Tek, 9FF |
| Porsche PDK (ZF 7DT) | 7DT-70 700 Nm, 7DT-75 750 Nm | | | ZF paper, Just Auto |
| Lamborghini ISR | not published (engine 720 Nm) | | | Wikipedia, Top Gear |
| Getrag V160 (Supra) | est. ~490 Nm (forum) | | owners report ~900 whp with a clutch | forums |
| Toyota T50 (AE86) | weak ("anemic"); no number | | swap to a W58 (adapter kits) | owners, vendors |
| Mazda (Miata) 5-speed | 2nd broke near 250 lb-ft (owner report) | 2nd gear | | forums |
| Honda B-series | weak 2nd / 3rd synchros | synchros | | forums |
| Holinger / Quaife sequentials | Holinger SG / SF 365 Nm (endurance life), MF 700 Nm, G6S 800 Nm; Quaife QBE69G 750+ bhp | | | Holinger, Quaife |
| Lenco, Liberty clutchless, dog boxes | no published ratings | | Pro Mod / Pro Stock power | forums, Dragzine |

Not found yet: the S2000, RX-7 FD, S14, Evo IX, STI, M3, 350Z, F35, NV T-350
and 02Q gearboxes' ratings, the 6L80's, the Liberty's and the G-Force dog
box's (question 7).

### 2b. What breaks and what it takes with it
- **Clutches and bands burn** (slip, heat): a rebuild replaces the frictions
  and steels; the hard parts live. The fluid gets the debris.
- **An input shaft snaps** (a torque spike, a hard launch): it can take the
  input bearing and its bore, gears and the clutch with it; a builder may
  refuse the core. Can grenade the box. (Roadranger tech note, forums)
- **A sprag or one-way clutch shatters:** no 2nd gear; metal through the
  box.
- **A sun shell splits / a drum strips** (700R4 / 4L60E, a brake-torque
  launch): the gear it drives is gone.
- **Planetaries and gears break:** shrapnel; the case can crack.
- **The case cracks** (the stock die-cast case at very high power): a new
  box.

### 2c. Other games
- Forza: Street / Sport / Race transmission (shorter shifts; Race sets every
  ratio). NFS Underground: Street / Pro / Extreme drivetrain packs. CSR2:
  gearbox stages 1-5. All are one choice with nothing underneath.
- Car Mechanic Simulator: you remove gearboxes, but no internals (players
  have asked for them). Nobody we found does internals under a simple stage:
  this would be ours.

## 3. The plan (draft)

### 3a. What the player sees
- **One box per family** in the gearbox slot (the TH400 once, the Powerglide
  once, the 200-4R once...), then a **Build** row on it: **Stock · Stage 1 ·
  Stage 2 · Stage 3 · (Pro Mod)**. One tap per stage, like the other parts.
- On the box: **"Holds 500 lb-ft · your engine makes 441"** (red when over),
  and a **"What's inside"** card: each internal part, its grade and what it
  holds, the weakest marked ("Weakest: the sun shell, 400 lb-ft").
- A stage's card says what it puts in ("Stage 2: a 300M input shaft, a
  billet servo, racing frictions, a 10-vane pump"), what it holds, its price
  and the job (the box out, built and back in).

### 3b. Underneath: the internals
Each box family has its own parts, each with a grade and a real rating:
- **Automatics:** clutches and bands, input shaft, sprag / one-way clutch,
  drums and shells (forward drum, sun shell), planetaries, output shaft,
  pump, case. The valve body (shift kit, manual valve body) and transbrake
  stay their own parts, as now.
- **Manuals:** the gear set (1st / 2nd the usual weak gears), synchros, input
  shaft and bearing, shift forks, case. The clutch stays its own part.
- **Dual-clutches:** clutch packs, the mechatronic / its software limit, the
  gear set, case.
- **Sequentials, dog boxes, Lencos:** dog rings, gears, selector barrel,
  case.
A stage is a set of those parts at a grade. The box holds what its weakest
part holds. No percentages: every grade of every part has its own number.

Worked example, the **TH400** (numbers to settle with question 7):

| Stage | Puts in | Holds (lb-ft) | Price from stock | Opens |
|---|---|---|---|---|
| Stock | | 450 | | |
| Stage 1 | high-energy frictions and steels, wider bands, shift kit | 550 | $800 | drivetrain level 1 |
| Stage 2 | + a 300M input shaft, a 36-element intermediate sprag in a billet drum, a heavy-duty forward hub | 800 | $2,000 | level 2 |
| Stage 3 | + a 300M output shaft, 5-pinion planetaries, a high-capacity pump, a billet forward drum | 1,150 (the stock case's limit) | $3,800 | level 3 |
| Pro Mod | + a billet SFI case, billet drums, gun-drilled shafts | 3,000 | $9,800 | level 4 |

The other families get their own tables the same way (the 200-4R from
Gearstar's levels: 400 / 500 / 675).

### 3c. Breaking and the rebuild
- The load on the box is the engine's torque, more on a transbrake launch
  and through the converter's multiplication. Each part over its rating
  carries a chance to fail; the part most over goes first.
- **What a failure takes** depends on the part: burnt clutches are the
  clutches; a snapped input shaft or a shattered sprag can take drums,
  gears or the pump with it, and sometimes cracks the case (a grenade: a
  new box).
- **The repair:** a teardown, then the bill lists what broke and what it
  took ("The input shaft snapped and took the forward drum"), the parts and
  the labour. Burnt clutches are a cheap rebuild; a grenade costs a box.
- Option: **"While it's apart"**: the rebuild can go a stage up for the
  difference (question 4).

### 3d. Which boxes a car can get
- Engines get a **bellhousing family** (GM small / big block and LS, Ford,
  Mopar, Toyota, Nissan, Honda, Subaru, VW, BMW, Mazda, Cummins...). A car
  is offered its family's boxes (a small block Monte: the 200-4R, 700R4,
  TH350, TH400, Powerglide, 4L60E, 4L80E, T5, T56, Muncie...).
- **Race boxes** (the dog box, sequentials, clutchless, Lenco, Pro Mod TH400
  and Powerglide) fit any engine with an adapter (a bellhousing / adapter
  plate, priced on the swap).
- A swapped engine brings its family's boxes.

### 3e. The factory boxes fixed (from 1b)
Real names everywhere (the T-5, AOD, 200-4R, 4L60E, T56, TR6060, V160, T50,
GR6, PDK, 8HP90...), and the wrong ones replaced: the Charger's built TH400
→ the 727 (the A833 its other choice), the Aventador's DCT → the ISR, the
Beetle's close-ratio 4-speed → its own 4-speed transaxle, the '68 Nova's
4-speed auto → the Powerglide (the TH400 and the Muncie its other choices),
the Metro's 4-speed auto → its 3-speed, and real ratings (some drop: the
Beetle's from 664 to about 100, the T-5s to their real 240-300).

### 3f. Unlocks and prices
- Stage n opens with drivetrain level n (Stage 1 from the start, Stage 2 at
  Class 1 section 3, Stage 3 at Class 2 section 3, Pro Mod at level 4). The
  Monte's 200-4R Stage 2 (500 lb-ft) then opens at Class 1 section 3.
- Prices from the builders' kits and the game's economy (the table above).

### 3g. What it changes
- **Saves:** each box a car has maps to its family and the stage that holds
  about what it holds now; a box no longer offered for that car stays in as
  a swap (question 3).
- **Rivals:** unchanged: their builds keep the boxes they have (kept for
  them, out of the shop); the rivals snapshot identical.
- Packages, the tuner, the data logger, the build sheet, the part windows,
  the pit (no rebuilds at the track), the Guide and the repair bill all
  follow.

### 3h. Smallest first
1. **Phase 1:** the factory boxes and names fixed, the bellhousing families,
   the stage + internals framework, the breaking and the rebuild, and the
   stages for the core drag boxes: TH400, Powerglide, 200-4R, 700R4 / 4L60E,
   4L80E, AOD, 727, T-5, T56 / TR6060, Muncie / A833.
2. **Phase 2:** the imports' boxes, the dual-clutches, the modern
   automatics (6L80, 8HP, 10R80, A340E, RE5R05A, 4R100), the diesel boxes
   and the race boxes' internals.
3. Later, if wanted: wear (clutch packs glazing, synchros) and warnings
   before a break (a slip you can see in the data logger).

### 3i. Left out
Gear ratio choices inside a stage (a Powerglide's 1.76 vs 1.80), torque
management in the ECU, the TH350 and other boxes no car has, transfer cases.

## Owner's answers (Dec 7)
1. **Boxes offered:** the engine's family **plus anything with an adapter**
   (an adapter kit priced for a box from another family).
2. **Breaks only** for now (no wear).
3. **Old saves keep what's in** (as a swap, mapped to its family and stage).
4. **Yes**: the rebuild offers "while it's apart, go a stage up" (pay the
   difference).
5. **Stage 1-4** (no "Pro Mod" name: Stage 4 is the billet build).
6. **Real ratings**, even where they drop.
7. **Dig deeper first** on the boxes with no published rating.
8. **All at once**: every family in one build (still a written plan and
   its approval first).

## 4. Questions (for the owner)
1. Which boxes a car can get: its engine's family plus race boxes for all
   (adapter priced); or its family plus anything with an adapter kit; or
   everything for everyone (as now)?
2. Wear: breaks only for now; or internals wear too (like tires and the
   clutch)?
3. Old saves and the fixed factory boxes (the Charger, the Nova, the
   Beetle...): keep what's in (as a swap); or put the right one in?
4. The rebuild's "while it's apart, go a stage up" offer: yes or no?
5. Stage names: Stage 1 / 2 / 3 / Pro Mod; or Stage 1-4?
6. Real stock ratings even where they drop (the Beetle, the T-5s, the
   generic 5- and 6-speeds): yes or keep today's?
7. Boxes with no published rating: estimate from owners' and builders'
   reports (marked in the data); or dig deeper (vendor catalogs, service
   manuals) before building?
8. Phase 1 first (the core drag boxes), then Phase 2; or all at once?

## Sources
- Car boxes: Wikipedia infoboxes (Mustang 3rd gen, Camaro 4th / 5th gen,
  AE86, Supra, Civic 5th gen, Neon, Metro, Integra Type R, Golf Mk6, Cobalt
  SS, Beetle, MX-5 NA, Silvia, S2000, RX-7, Lancer Evolution, Impreza WRX
  STI, Skyline GT-R, 350Z, GT-R, M3, 911 (997), Aventador, Chevy II / Nova,
  Chevelle, Charger (B-body), Barracuda, Bel Air, Monte Carlo, Mustang SVT
  Cobra, Mustang 6th gen, Corvette C5 / C6, Challenger (2008), C/K 4th gen,
  Ram Pickup), downloaded Dec 7.
- [Chevy Hardcore: TH350 vs TH400](https://www.chevyhardcore.com/?p=16808),
  [Dragzine: upgrading a TH400](https://www.dragzine.com/?p=33579),
  [LS1Tech: TH400 weakest link](https://ls1tech.com/forums/automatic-transmission/1673935-what-s-weakest-link-th400.html),
  [Dragzine: Powerglide or Turbo 400](https://www.dragzine.com/tech-stories/drivetrain/tech-powerglide-turbo-400-two-speed-three/),
  [Dragzine: 3,000 hp Pro Mod Powerglides at ATI](https://www.dragzine.com/?p=4090),
  [Gearstar: Powerglide vs TH400 vs TH350](https://gearstar.com/blog/powerglide-vs-th400-vs-th350),
  [Gearstar: 200-4R](https://gearstar.com/gm-200r4-transmissions/),
  [Gearstar: the 200-4R transfer of power](https://gearstar.com/blog/the-200-4r-transfer-of-power/),
  [Speedway: 4L60 guide](https://www.speedwaymotors.com/the-toolbox/4l60-transmission-complete-guide-diagrams-hp-ratings-swap-faq/145926),
  [Gearstar: 700R4 horsepower](https://gearstar.com/blog/how-much-horsepower-can-a-700r4-transmission-handle/),
  [Chevy Hardcore: 4L60E vs 4L80E](https://www.chevyhardcore.com/?p=17625),
  [Gearstar: the bulletproof AOD](https://gearstar.com/ford-aod-transmission-bulletproof/),
  [Sonnax: heavy-duty input shaft](https://sonnax.com/parts/4946-heavy-duty-input-shaft),
  [Diesel Hub: 4R100](https://www.dieselhub.com/transmission/4r100.html),
  [Ford Muscle: 10R80 with Brady Performance](https://www.fordmuscle.com/tech-stories/ask-an-expert-10r80-transmissions-with-brady-performance/),
  [Performance Racing: 10R80 clutches](https://www.PerformanceRacing.com/magazine/sponsored-content/11-15-2023/drop-solution-increase-10r80-clutch-performance),
  [Gearstar: TorqueFlite 727](https://gearstar.com/torqueflite-727-performance-transmissions/),
  [DX Engineering: M22](https://www.dxengineering.com/techarticles/newproductreleases/silver-sport-transmissions-m22-four-speed-transmissions-the-rock-crusher-is-back),
  [Wikipedia: T-5](https://en.wikipedia.org/wiki/BorgWarner_T-5_transmission),
  [CJ Pony Parts: T-56](https://www.cjponyparts.com/resources/t-56-transmission),
  [Wikipedia: TR-6060](https://en.wikipedia.com/wiki/TR-6060),
  [Street Muscle: T-56 Magnum](https://www.streetmusclemag.com/?p=198387),
  [Jalopnik: 8HP70 vs 8HP90](https://jalopnik.com/2081826/dodge-8hp70-8hp90-differences/),
  [Diesel Hub: 48RE](https://www.dieselhub.com/transmission/48re.html),
  [FASS: 4th gen Cummins transmissions](https://fassmotorsports.com/blogs/news/4th-gen-cummins-transmissions-68rfe-vs-aisin-vs-g56-vs-48-swap),
  [JustJap: GR6 stages](https://justjap.com/pages/gr6-transmission-upgrade),
  [Colab: GR6 KS1](https://colab-garage.squarespace.com/store/p/gr6-ks1-transmission),
  [Dark Side: DQ250](https://www.darksidedevelopments.co.uk/Blog/dq250-servicing-replacements-upgrades/),
  [Bar-Tek: DQ250 clutch](https://bar-tek.com/dodson-verstaerkte-kupplung-2-0-l-tfsi-dsg-dq250),
  [Gearbox list: ZF 7DT-70](https://gearboxlist.com/zf/7dt-70/),
  [Wikipedia: Aventador](https://en.wikipedia.com/wiki/Aventador),
  [mkivsupra.net: V160](https://mkivsupra.net/topic/194181-gertag-v160-damaged),
  [GRM: turbo Miata reliability](https://grassrootsmotorsports.com/forum/grm/turbo-miata-reliability-question/27921/page1),
  [Honda-Tech: B-series](https://honda-tech.com/forums/transmission-drivetrain-127/gsr-trans-2nd-gear-problem-3271750/),
  [Holinger](https://holinger.com.au/showroom/sg),
  [Quaife QBE69G](https://shop.quaife.co.uk/shop/gearboxes/sequential/qbe69g/),
  [Truck Parts & Service: input shaft breakage](https://www.truckpartsandservice.com/workforce/sales-coachingtraining/article/14976772/input-shaft-breakage),
  [Forza forums: sport transmission](https://forums.forza.net/t/sport-transmission-gear-ratio/100067),
  [NFS wiki: drivetrain package](https://nfs.fandom.com/wiki/Need_for_Speed:_Underground/Customisation/Performance/Drivetrain_Package),
  [Steam: CMS gearbox internals request](https://steamcommunity.com/app/645630/discussions/0/1470840994977938607).
