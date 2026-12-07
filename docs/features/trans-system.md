# Transmissions: audit and plan (Dec 7)

Status: **approved (Dec 7): build it as written, all at once.** Building in
`/home/user/dr-trans` (branch `trans`); build notes at the end of this file. The first talk (the Monte's problem, the first options) is in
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

### 2d. Deeper research (Dec 7, the owner's "dig deeper")
- **Subaru STI 6-speed (TY856):** no official rating; a forum "550 lb-ft"
  (source unknown), one failure reported ~720 lb-ft on sticky tires; a tuner
  blog "450 whp reliably on stock internals", the input and output shafts
  breakable on hard launches / a stiff clutch.
  ([iwsti: 6 speed torque rating](https://www.iwsti.com/threads/6-speed-torque-rating.54643/),
  [NASIOC](https://forums.nasioc.com/forums/showthread.php?t=1475128),
  [JDM Florida: STI 6-speed vs WRX 5-speed](https://jdmflorida.com/blogs/news/sti-6-speed-vs-wrx-5-speed-which-subaru-transmission-should-you-buy))
- **Mitsubishi Evo 4-9 5-speed:** "Mitsu rated it at 350-375 ft-lbs" (forum,
  "iirc"); practical 450-600 whp / ~500 wtq; the clutch usually gives first;
  3rd and 4th worn after abuse. Upgrades: PPG 1-4 drag gearset (stock 5th),
  the Albins Extreme set (all five), PPG helical synchro set, the PPG
  dog box (~1,200 hp).
  ([EvolutionM: stock gear limits](https://www.evolutionm.net/forums/evo-engine-turbo-drivetrain/762381-stock-transmission-gear-hp-limits.html),
  [Precision Racing: Evo package](https://precisionracing.com.au/evo-transmission-package/),
  [Jack's Transmissions: Evo builds](https://www.jackstransmissions.com/transmission-services/evo/evo-8-9-build-services),
  [DSMtuners](https://www.dsmtuners.com/threads/awd-5-speed-transmission-are-strong.371941/))
- **Honda S2000 6-speed (Aisin):** no official rating; "keep it around 300
  lb-ft"; one gave out within months at 280 rw lb-ft driven hard; gearsets
  only from Honda and PPG; the usual fix is a T56 swap (600+ lb-ft built).
  ([VWVortex: strength of an S2000 six speed](https://www.vwvortex.com/threads/strength-of-an-s2000-six-speed.3064151/),
  [DSport: 757 whp S2000](https://dsportmag.com/the-cars/features/757-whp-honda-s2000/))
- **Mazda RX-7 FD 5-speed:** strips 3rd gear around 400-425 lb-ft (500+
  whp); "keep it under ~310 lb-ft"; others report 350-450 or ~500 rwhp
  driven gently. Upgrades: OS Giken close-ratio sets, dog gearsets (a few
  thousand dollars), or a swap (350Z CD009 with an adapter, a TKO).
  ([MotoIQ: FD transmission upgrade](https://motoiq.com/project-fd-rx7-restomod-part-18-choosing-a-transmission-upgrade/),
  [RX7Club: FD 500+ hp](https://www.rx7club.com/3rd-generation-specific-1993-2002-16/fd-transmission-solution-500-hp-905977/),
  [RX7Club: rebuild/upgrade options](https://www.rx7club.com/3rd-generation-specific-1993-2002-16/transmission-rebuild-upgrade-options-397485/))
- **Nissan S14 5-speed (FS5W71C):** NISMO: "designed allowable engine torque
  approx. 30 kgf-m" (~217 lb-ft; its reinforced 6-speed ~40 kgf-m); owners
  run 300-450 whp on it; a Level 10 build "500+ hp"; an R32 GT-R box bolts on
  with its bellhousing (~450 whp).
  ([Japan Parts: NISMO reinforced 6-speed](https://www.japanparts.com/parts/detail/?id=954),
  [Z31.com: transmissions](https://www.z31.com/transmission.shtml),
  [NICOclub: S13/14 limits](https://forums.nicoclub.com/s13-14-transmission-limits-t5584.html))
- **BMW E46 M3 Getrag 420G:** designed for up to 499 Nm (368 lb-ft); the
  SMG-II is built on it (clutch and hydraulics the weak points).
  ([Wikipedia: Getrag 420G](https://en.wikipedia.org/wiki/Getrag_420G_transmission))
- **Wikipedia's transmission pages** (downloaded Dec 7): **F35** (Cobalt
  SS) 260 lb-ft (353 Nm); **4L60E** 360 lb-ft (later versions with a 7th 3-4
  clutch and a hardened input shaft 380); **4L80E** 440 (the 4L85E 690);
  **6L80** 800 Nm (590 lb-ft; the 6L90 1,200 Nm); **ZF 8HP70 / 8HP90** 700 /
  900 Nm; **48RE** input 450 lb-ft; **4R70W** 700 Nm; **DSG DQ250** paired
  to engines up to 350 Nm (the DQ500 600 Nm); **Powerglide** cast iron
  1950-63, aluminum from 1962 (a heavy-duty aluminum one for the 409).
  **T-56 by car (lb-ft):** '92 Viper 330, '93-95 Viper 550, '93 Camaro M28
  350 / M29 400, '94-02 Camaro/Firebird 450, C5 Corvette 375, C5 Z06 385,
  '03-04 Cobra 450, Viper SRT-10 550, later Corvette 370.
  ([Wikipedia: F35](https://en.wikipedia.org/wiki/F35_transmission),
  [4L60-E](https://en.wikipedia.org/wiki/GM_4L60-E_transmission),
  [4L80-E](https://en.wikipedia.org/wiki/GM_4L80-E_transmission),
  [6L80](https://en.wikipedia.org/wiki/GM_6L80_transmission),
  [ZF 8HP](https://en.wikipedia.org/wiki/ZF_8HP_transmission),
  [TorqueFlite](https://en.wikipedia.org/wiki/TorqueFlite),
  [AOD](https://en.wikipedia.org/wiki/Ford_AOD_transmission),
  [DSG](https://en.wikipedia.org/wiki/Direct-shift_gearbox),
  [Powerglide](https://en.wikipedia.org/wiki/Powerglide),
  [T-56](https://en.wikipedia.org/wiki/Tremec_T-56_transmission))
- **A factory box must hold its factory engine:** where a real rating sits
  under the game's stock engine (the Z06's T-56 vs the LS7's 471 lb-ft, the
  8HP90's 664 vs the game's Hellcat at 693), the factory box gets at least
  the engine's torque plus a margin, and the engine audit checks the engine.
- **NA Miata 5-speed:** no official rating; "~200 wheel torque with rough
  shifts, ~250 without"; drag launches break it around 200-225 wtq; 1st gear
  the most stressed; the 1999+ box stronger; the 1998 NA car got an
  RX-7-derived box. ([Miata.net: stock driveline limits](https://forum.miata.net/vb/archive/index.php/t-358332.html),
  [Miata Turbo: 5-speed with boost](https://www.miataturbo.net/suspension-brakes-drivetrain-49/5-speed-power-capabilities-boost-78835/))
- **Supra Mk4:** W58 5-speed (NA), Getrag V160 6-speed (turbo), A340E
  automatic (Toyota's own spec page). No official ratings: the W58 "500
  lb-ft upper limit" / 578 Nm run fine (owners); the V160 the strongest of
  them (section 2a). ([Supras.org.nz: MKIV specs](http://mkiv.supras.org.nz/specs.htm),
  [mkivsupra.net: W58](https://www.mkivsupra.net/topic/241901-how-much-torque-and-hp-are-the-w58-boxes-known-to-hold/))
- **350Z:** the FS6R31A has no published rating; the later CD009 "around 400
  lb-ft" stock (has held far more in swaps, 500-600 hp reliably); the
  RE5R05A automatic 500 Nm (369 lb-ft).
  ([JDM Florida: CD009](https://jdmflorida.com/blogs/news/cd009-transmission-guide-what-every-swap-needs-to-know),
  [HGM: RE5R05A](https://hgmelectronics.com/blogs/hgmelectronics/re5r05a-transmission-control-and-the-compushift-pro),
  [Wikipedia: Jatco 5R05](https://en.wikipedia.org/wiki/Jatco_5R05_transmission))
- **MT82 (Mustang GT 2011+):** no official Ford/Getrag figure; owners and
  sellers put it at 375-400 lb-ft at the crank (one recalls "380" from
  engineer interviews); the MT82-D4 (2018+) improved. Built with upgrades,
  ~650 hp. ([Mustang6G: torque ratings](https://www.mustang6g.com/forums/threads/transmissions-torque-ratings.38610/),
  [Bearing Kits: MT82 parts](https://www.bearingkits.co.uk/FORD-GEARBOX-PARTS/FORD-MUSTANG-6-SPEED-MT82-GEARBOX-PARTS/C1-101-1-0.htm))
- **Lenco CS1 (2-, 3-, 4-speed):** the maker's own ratings: Standard Design
  "3500+ HP", the newer CS1 "4000+ HP" (blown alcohol and nitro cars, Top
  Sportsman, Pro Mod); the CS2-CS4 smaller and lighter. Planetary, air or
  lever shifted, no clutch between gears. ([Lenco: CS1](https://lencoracing.com/cs1),
  [Lenco: CS1 3-speed](https://lencoracing.com/cs1--3speed))
- **VW Beetle (Type 1) transaxle:** sized for ~60 hp; stock "about 200 hp"
  built in a light car, one tuner's "250 safe" for a stock box; the ring and
  pinion and the small diff gears are the limit, abuse breaks them more
  than peak power; the axles/CVs often go first. Bigger aftermarket boxes
  (larger ring and pinion) ~400 hp. ([TheSamba: swing axle upgrades](https://www.thesamba.com/vw/forum/viewtopic.php?p=10017003),
  [Glamis: The Transaxle Thread](https://glamisdunes.com/threads/the-transaxle-thread.222/),
  [GRM: VW transaxle](https://grassrootsmotorsports.com/forum/grm/ah-volkswagen-transaxle/88498/page1/))
- **AE86 T50:** no published rating; lives ~100k miles behind a stock 4A-GE,
  breaks when pushed well past stock torque (drifting counts as abuse); the
  W58 swap is the usual stronger box (84 lb vs 65 lb with bellhousing and
  clutch; then the diff is the weak point). ([Toymods: T50 power rating](https://www.toymods.org.au/forums/threads/43823-T50-Power-rating),
  [Club4AG: W58 questions](https://club4ag.com/forums/viewtopic.php?p=128524),
  [MotoIQ: AE86 drivetrain](https://motoiq.com/project-ae86-updating-the-drivetrain-with-sq-engineering-and-battle-garage))
- **G56 (Ram Cummins 2005-18):** the trucks' rated torque was 610 lb-ft (660
  for 2018) behind it; rebuilders: "up to 600 lb-ft" stock. The NV5600
  before it: 550 lb-ft max input (a 650 version never used in Rams).
  ([DieselHub: G56](https://www.dieselhub.com/transmission/g56.html),
  [DieselHub: NV5600](https://www.dieselhub.com/transmission/nv5600.html),
  [Diesel World: G56 problems](https://www.dieselworldmag.com/features/g56-transmission-problems-common-fixes/))
- **Muncie M20/M21/M22 and the A833:** neither maker ever published a torque
  rating. The M22 "Rock Crusher" (the heavy-duty, coarser-pitch gear version
  of the close-ratio M21) took the factory big blocks; the A833 the 440 and
  the Hemi (the 440/Hemi versions with an 18-spline input; 23-spline is the
  stronger later one, "fine behind 400 hp"). ([SlashGear: M22](https://www.slashgear.com/1838573/muncie-m22-transmission-called-rock-crusher-reason),
  [Junkyard Mob: A833](https://junkyardmob.com/misc/mopar-a-833-transmission),
  [FABO: 833 behind a 440](https://www.forabodiesonly.com/mopar/threads/833-behind-a-stout-440.433385/post-1972483268))
- **Honda B-series (Y80/S80, Integra Type R):** no factory rating; owners:
  "don't exceed 400 lb-ft" without a ~$5k build, some stock boxes holding
  ~600 whp with careful launches; how it's driven breaks them more than the
  number (shaft braces, the final drive and 2nd/3rd synchros the known
  failures). The Civic's D-series S20: nothing found (a smaller box).
  ([Honda-Tech: weak points](https://honda-tech.com/forums/transmission-drivetrain-127/transmission-weak-points-3310464/),
  [Honda-Tech: H/F series limit](https://honda-tech.com/forums/drag-racing-36/h-f-series-transmission-limit-3318544/),
  [Honda-Tech: final drive](https://honda-tech.com/forums/forced-induction-16/blew-my-final-drive-opinions-aftermarket-final-drives-turbo-hpde-car-3202126/))
- **Getrag 233 (R34 GT-R):** about 490 Nm (361 lb-ft) by Getrag (second-hand
  figure), used up to ~600 lb-ft; shock loads break it more than steady
  power; billet intermediate housings stop the case twisting.
  ([SAU: GT-R driveline strength](https://www.sau.com.au/forums/topic/97299-gtr-driveline-strenght),
  [SAU: R34 GT-R gearbox limits](https://www.sau.com.au/forums/topic/380109-34-gtr-gearbox-limitations))
- **Liberty:** no published rating on the clutchless 5-speed (the same box as
  the clutchless 4-speed plus a gear); their Extreme 3-speed "approximately
  1100 HP and 1000 lb-ft"; the purpose-built Pro Mod 2- and 3-speeds "over
  4,000 horsepower". **G-Force GF5R:** no rating found.
  ([Dragzine: Liberty 3 and 5 speeds](https://www.dragzine.com/features/libertys-new-3-and-5-speed-drag-racing-transmissions/),
  [Competition Plus: Liberty 3 and 2 speeds](https://competitionplus.com/node/32370))
- **VW 02Q (GTI 6-speed) and the Neon's box:** no rating found; the 02Q is
  close to the 02M (input bearing changed). The Neon R/T's box (NVG T350)
  has nothing published; the SRT-4 got its own T850.
  ([FCP Euro: VW 6-speeds](https://www.fcpeuro.com/blog/definitive-guide-vw-audi-6-speed-manual-transmissions-mq350-02m-02q-0fb),
  [Car and Driver via Yahoo: SRT-4](https://autos.yahoo.com/2003-dodge-neon-srt-4-120000820.html))
- **A design rating is where trouble starts, not where it breaks** (the S14's
  217 lb-ft design vs 300-450 whp run): the game's "holds" is the design
  number, the chance of breaking grows past it.

### 2e. Build levels: what's inside each step (Gearstar's build sheets, Dec 7)
Gearstar sells every common automatic in numbered levels, complete with a
converter, each with a crank rating and a parts list: the real "Stage"
ladder. Prices are complete boxes (a $650 core and ATF extra); "+" lists
what each level adds over the one below (the overhaul kit, filter, bands,
bushings, pump and pan come with every level). From each product page on
gearstar.com (fetched Dec 7; pages listed in Sources).

| Box | Level | Holds (crank) | Price | Adds |
|---|---|---|---|---|
| TH400 | 1 | 400 hp / 400 lb-ft | $4,995 | overhaul, high-energy frictions, shift kit, HD direct drum, HD forward hub, high-volume pump, hardened pump gears |
| TH400 | 2 | 550 / 500 | $5,495 | (as L1, bigger converter range) |
| TH400 | 3 | 750 / 700 | $5,995 | racing frictions, reprogrammed valve body, HD-lug low-reverse band, 8-clutch direct drum, 34-element intermediate sprag, hardened race |
| TH400 | 4 | 1,000 / 1,000 | $7,595 | competition valve body (or full manual), Kevlar front band, 9-clutch direct drum, extra intermediate clutches, high-rev springs, **300M** billet forward hub, input shaft, reinforced forward drum, main shaft |
| TH400 | 5 | 2,000 / 2,000 | call | all of L4 + **Reid SFI case, bellhousing and tailhousing** |
| TH350 | 2 | 400 / 375 | $4,995 | shift kit, boost valve, 5-clutch direct, 36-element sprag, hardened race |
| TH350 | 3 | 500 / 475 | $5,995 | racing frictions, competition shift kit, Kevlar band, HD center support |
| TH350 | 4 | 700 / 550 | $7,495 | 300M input shaft and forward drum |
| 200-4R | 2 | 400 / 400 | $5,995 | wide carbon intermediate band, recalibrated valve body, 10-vane pump, hardened stator shaft, HD forward drum |
| 200-4R | 3 | 550 / 500 | $6,995 | racing frictions, billet servo, 300M input shaft, 300M forward drum and shaft, extra-capacity direct drum |
| 200-4R | 4 | 750 / 675 | $7,995 | full race shift kit, high-rev governor, 300M overdrive ring gear and planetary, rollerized geartrain, 10-clutch direct drum |
| 4L60E | 1 | 350 / 325 | $3,495 | hardened sun shell, 29-element sprag, HD 2-4 band, 4-pinion planetaries |
| 4L60E | 2 | 400 / 400 | $4,095 | extra-capacity 3-4 drum, wide carbon 2-4 band, Corvette servo |
| 4L60E | 3 | 500 / 500 | $4,395 | racing frictions, 13-vane pump, HD sun shell, reinforced input drum, high-rev springs |
| 4L60E | 4 | 650 / 600 | $5,495 | **5-pinion** front and rear planetaries, hardened output and reaction shafts, super 4th servo |
| 4L60E | 5 | 700 / 650 | $7,895 | billet pump rotor and gears, Smart Tech 3-4 drum, super 2nd servo |
| 4L80E | 2 | 500 / 500 | $5,295 | heat-treated input and main shafts, extra 2nd clutch, HD sprag |
| 4L80E | 3 | 600 / 600 | $6,295 | racing frictions, recalibrated valve body, bigger forward and third drums, heat-treated forward hub |
| 4L80E | 4 | 800 / 750 | $7,295 | 300M input shaft, main shaft, forward hub |
| 4L80E | 5 | 1,000 / 900 | $8,895 | billet direct drum (and more) |
| 4L80E | Pro | 1,200 / 1,100 | $10,495 | case machined for an SFI bellhousing |
| 6L80E | 3 | 650 / 600 | $8,095 | every clutch pack expanded, hardened hubs, billet converter |
| 6L80E | 4 | 750 / 700 | $9,095 | billet pump rotor and 4-5-6 hub, hardened rear planetary |
| AOD | 2 | 400 / 375 | $6,495 | wide OD band, 4-plate intermediate, HD direct clutch, updated sun shell |
| AOD | 3 | 500 / 500 | $7,495 | racing frictions, 8-friction direct pack |
| AOD | 4 | 700 / 600 | $8,495 | carbon OD band, 300M intermediate shaft, heat-treated input shaft, wide reverse drum with mechanical diode |
| 4R70W | 2-5 | 400/400, 500/450, 650/550, 750/700 | $5,495-9,495 | the AOD's path; L5 billet valve body, Smart Tech drum |
| 4R100 | 3 | 600 / 550 | $8,495 | 5-plate forward, steel OD planetary, hardened input, 45-element sprag, 6-pinion front planetary |
| 4R100 | 4 | 700 / 650 | $9,495 | 4-plate intermediate |
| 6R80 | 3-4 | 650/600, 750/700 | $7,895 / $8,895 | L4: stronger planetary, hardened intermediate shaft |
| 8L90E | 3-4 | 600/550, 700/650 | $8,095 / $9,095 | |
| 727 | 2 | 400 / 400 | $7,295 | 4-pinion planetary, HE band, bolt-in sprag |
| 727 | 4 | 700 / 700 | $9,495 | racing frictions, high-RPM governor, carbon band, reinforced front planetary, **300M input shaft and one-piece drum**, 5-clutch direct |
| Powerglide | Pro | 2,000 hp | $10,295 | SFI case, 9310 straight-cut gears, 4340 output, transbrake, 300M input shaft, billet hub, 7-clutch high gear |

Read across: **frictions and a shift kit first, then drums, sprags and
bands, then 300M shafts and billet hubs, then the case**: the same order
every builder uses. The 727 Level 3 page repeats Level 2 (their error).
ATI's Powerglides for the race end: Footbrake Pro Glide 600 hp, straight-cut
Pro Glide 1,200-1,500 ($4,990 in SuperCase form), High Impact 1,700-1,900,
Superglide 2 2,400, Superglide 4 3,500 ($6,995-8,995).
([ATI: Superglide 4](https://atiracing.com/products/trans/pg/superglide4.htm),
[ATI: Footbrake Pro Glide](https://www.atiracing.com/products/trans/pg/footbrake-proglide.htm),
[Chevy Hardcore: ATI's Powerglides](https://www.chevyhardcore.com/news/ati-racings-versatile-range-of-powerglides/))

### 2f. Manuals, diesels and race boxes: upgrade parts and prices (Dec 7)
- **Tremec's ladder (V8 manuals):** T-5 (265-330) → TKO 500 / TKO 600 / TKX
  (all 600 lb-ft for the 600 and TKX; the TKX adds a mid plate) → T56
  Magnum (700 lb-ft: stronger input shaft, one-piece countershaft, wider
  gears; the TR6060 it's built from carries the same). Prices not in the
  results (check: ~$3,000-4,000 new). ([Holley: TKX vs TKO vs T56](https://holley.com/blog/post/inside_tremec_s_new_tkx_five-speed_manual_transmissions_and_how_they_compare_to_the_tko_t56/),
  [Street Muscle: T-56 Magnum](https://www.streetmusclemag.com/?p=198387),
  [American Powertrain: TKO vs TKX](https://americanpowertrain.com/tko-vs-tkx))
- **Gearsets in the stock case (imports):** Honda B-series PPG 4-speed dog
  box $8,399 ("1000hp", seller), AWD drag version "1500HP"; Albins helical
  dog set $10,400. Subaru STI 6-speed: PPG straight-cut 1st-4th synchro set
  $13,120 (synchros extra), PPG V2 drag set $9,349, PPG 6-speed sequential
  $23,099. ([Drag Cartel: B-series dog box](https://dragcartel.com/products/4-speed-b-series-dog-box),
  [Speed Science: PPG B-series AWD](https://speedscience.co.nz/collections/close-ratio-gear-kits/products/copy-of-ppg-4-speed-b-series-dog-box-for-honda),
  [IAG: PPG STI straight-cut](https://www.iagperformance.com/Albins-5-Speed-Subaru-WRX-Synchromesh-Gear-Set-p/21810.htm),
  [IAG: PPG V2 drag set](https://www.iagperformance.com/ppg-v2-subaru-1st-4th-drag-gear-set-26-spline-07-21-sti),
  [1320 Motorsports: PPG sequential](https://www.1320motorsports.com.au/products/ppg-subaru-6-speed-sequential-gear-system-post-2006))
- **Sequentials:** Quaife QBE69G heavy-duty 6-speed RWD from about £8,751,
  QBE60G £6,929, QBE89G 7-speed £7,551; Quaife's gearkits reuse the stock
  case, clutch and diff. Holinger SG 365 Nm (endurance life); Samsonas RS90
  up to 1,400 Nm. ([Quaife: QBE69G](https://shop.quaife.co.uk/shop/gearboxes/sequential/qbe69g/),
  [Holinger: SG](https://holinger.com.au/showroom/sg),
  [Tegiwa: Samsonas Type 9](https://tegiwa.com/products/samsonas-type-9-rwd-sequential-gearbox))
- **68RFE (Ram Cummins), SunCoast's categories:** Cat 1 450 hp $8,295; Cat 2
  500 hp $9,995; Cat 3 750 hp $12,995 (each + a $3,000 core); others sell
  a "Stage 3" 900 hp. ([Diesel Power Products: Cat 1](https://dieselpowerproducts.com/products/suncoast-68rfe-cat1-450hp-transmission-with-converter-0819-ram),
  [Diesel Power Products: Cat 2](https://dieselpowerproducts.com/products/suncoast-68rfe-cat-2-500hp-transmission-with-converter-0819-ram),
  [SunCoast: Cat 3](https://suncoastdiesel.com/i-30498425-68rfe-category-3-750hp-with-converter.html),
  [Willys Workshop: Stage 3](https://willysworkshop.com.au/product/68rfe-transmission-stage-3-2019/))

- **Tremec prices:** TKX ~$2,895 (Ford Performance $3,495), 600 lb-ft; a
  bare T-56 Magnum $3,545 (a 700 hp install kit $6,318; Bowler's upgraded
  packages ~$12,400). G-Force T5: "600 hp and 500 lb-ft" (no price found).
  ([Speedway: TKX](https://www.speedwaymotors.com/shop/transmissions-61-64-gm-c-body~8454278-1-949-20-345-117_118),
  [Ford Performance: TKX](https://www.performanceparts.ford.com/part/M-7003-TKX81),
  [Bowler: GM transmissions](https://bowlertransmissions.com/collections/gm-transmissions),
  [JEGS: G-Force](https://www.jegs.com/v/g-force-transmissions))
- **GT-R GR6 (JustJap's stages):** Stage 1 600 lb-ft $11,999 (Dodson seals,
  selector rings, filter); Stage 2 800 $18,999; Stage 3 900 $29,999; Stage 4
  1,200 $38,499; Stage 5 1,500+ $65,000. Colab's KS1 from $28,999 (1,300).
  The clutch packs go first. ([JustJap: GR6 upgrades](https://justjap.com/pages/gr6-transmission-upgrade),
  [MotoIQ: a 1,200 lb-ft GR6](https://motoiq.com/project-r35-gt-r-what-is-inside-our-1200-lb-ft-capable-gr-6-transmission),
  [Colab: KS1](https://colab-garage.squarespace.com/store/p/gr6-ks1-transmission))
- **ZF 8HP90 (Hellcat):** stock ~1,000 Nm (738 lb-ft) by most sources (900 by
  ZF's own name); built: Pure Drivetrain Stage 1 ~1,300 hp / 1,100 lb-ft,
  Stage 2 ~1,500 / 1,300 ($5,999-14,999 for three stages); a complete
  replacement ~$5,995. ([Jalopnik: 8HP70 vs 8HP90](https://jalopnik.com/2081826/dodge-8hp70-8hp90-differences/),
  [Street Machine: ZF 8HP](https://www.streetmachine.com.au/features/tech-eight-speed-zf-8hp-transmission),
  [5150 Autosport: ATS 8HP9x](https://5150autosport.com/products/ats-8hp9x-performance-transmission))
- **VW DQ250 (DSG) clutch packs:** RTMG Stage 1 620 lb-ft $959; APR $1,500;
  HPA Stage 1 550 lb-ft $2,499; Dodson Sportsman's Plus 550+ lb-ft $4,500;
  each needs a transmission tune. ([Edo: Dodson Sportsman's Plus](https://www.edoperformance.com/products/dodson-motorsport-dsg-sportsmans-plus-clutch-kit),
  [EQ Tuning: RTMG Stage 1](https://eqtuning.com/products/performance-upgrade-kit-for-dsg-dq250-stock-clutches-stage-1-850nm),
  [Urotuning: HPA](https://urotuning.com/products/hpa-motorsports-performance-clutch-pack-dq250-dsg-transmissions-hva-380))
- **Lenco, Liberty, Jerico prices:** none published (call for a quote);
  Jalopnik: the CS1 "in excess of 3,500 horses"; a 5-speed Jerico "almost 3
  times the price of a DR4". ([Jalopnik: Lenco explained](https://www.jalopnik.com/1961973/what-are-lenco-transmissions/),
  [Jerico: transmission guide](https://www.jericoperformance.com/startup.html))

- **Powerglides below the Pro end:** JW Performance's Powerglides 600-1,600
  hp at ~$2,500-7,500; JEGS's own 1,200-1,400 hp race Powerglide $3,960;
  Hughes competition 1,500+; TCI Pro-X ~2,000; Gearstar's SFI-case
  Powerglide 1,500 hp, the Pro Series 2,000 ($10,295).
  ([JEGS: JW Powerglides](https://www.jegs.com/p/JW-Performance/JW-Performance-Competition-Stock-Case-Powerglide-Transmissions/2930395/10002/-1),
  [JEGS: 1200 hp Powerglide](https://www.jegs.com/i/jegs-555-60319-1200-hp-powerglide-transmission-with-sfi-case),
  [JEGS: Hughes competition Powerglide](https://Jegs.com/p/Hughes-Performance/Hughes-Performance-Competition-Powerglide-Transmissions/760483/10002/-1),
  [Gearstar: Powerglide](https://gearstar.com/chevrolet-powerglide-performance-transmission/))
- **Bellhousing adapters:** bolt-on kits sit around $250-500 (Summit's
  adapter listings: GM TH350/TH400/700R4 to a Ford 289/302, a Mopar LA to a
  Powerglide, a Toyota R150 to a small block Chevy); FTI's 2JZ to Powerglide
  $279. A special converter or flexplate often goes with it.
  ([Summit: bellhousing adapters $250-500](https://www.summitracing.com/search/part-type/bellhousing-adapters/price-range/250-500),
  [Summit: Toyota bellhousing adapters](https://www.summitracing.com/search/part-type/bellhousing-adapters/sfi-approved/no/bellhousing-bolt-pattern/toyota))
- **10R80 (Mustang 2018+):** no common ladder; Tier One Stage 1 600 hp, Stage
  2 725-750 hp $10,699; RSA Stage 3 "1300 whp" $5,350 (core in); Monster's
  StreetMonster from $4,799. ([Blessed: Tier One Stage 2](https://blessedperformance.com/tier-one-stage-2-transmission-10r80-725hp-2018-to-2024-mustang),
  [Beefcake: RSA Stage 3](https://www.beefcakeracing.com/rsa-10r80stage3),
  [Monster: 10R80](https://monstertransmission.com/collections/transmissions-ford-10r80))
- **Supra V160:** rare and dear: rebuilt or new "well over $8,000"; a used
  one ~$4,000 with new synchros; a gearset ~$6,000 (2012 quote). Third-gear
  synchros the known wear point. ([Granna's: V160 rebuild cost](https://grannasracing.com/blogs/news/how-much-will-that-v160-rebuild-cost),
  [Club Lexus: V160 pricing](https://clublexus.com/forums/performance-and-maintenance/613542-pricing-for-v160-6-speed-v160-getrag-transmission-rebuilt-or-new.html),
  [mkivsupra.net: V161 prices](https://mkivsupra.net/topic/238964-v161-prices))

- **VW Beetle, built transaxles:** Rancho's Pro Street (4-spider super diff)
  $996 exchange, another street unit $1,349 exchange; the street/strip one
  (super diff or spool, an aluminum "Rhino" case) call for price; a
  "PRObuilt" box $2,500 no core. No hp ratings: owners run ~150-180 hp
  through a super diff. ([Rancho: VW transaxles](https://ranchotransaxles.com/?p=1300),
  [Rancho: street/strip](https://ranchotransaxles.com/?p=12762),
  [TheSamba: PRObuilt](https://www.thesamba.com/vw/classifieds/detail.php?id=1949943))
- **Miata, past the 5-speed:** one owner broke a 5-speed at 260 whp; the
  later 6-speed is "the stronger of the 2" on turbo cars; Mazda Motorsports
  sells a competition gearset with stronger tooth roots (no number); Quaife
  sells a synchro gearkit for the NA/NB 5-speed and the QBE60G sequential.
  ([GRM: turbo Miata reliability](https://grassrootsmotorsports.com/forum/grm/turbo-miata-reliability-question/27921/page1),
  [SPS: MX-5 gearbox guide](https://sps-motorsportshop.com/en/blog/MX-5-Transmission-Guide-Which-Gearbox-Handles-Your-Power-Upgrade-SPS-Motorsport),
  [Mazda Motorsports: competition gearset](https://www.mazdamotorsports.com/2025/07/09/competition-spec-miata-5-speed-gearset-sm-legal/),
  [Quaife: MX-5 gearkit](https://shop.quaife.co.uk/shop/gear-kits/h-pattern-2/synchromesh-2/mazda-mx5-miata-na-nb-5-speed-synchromesh-quaife-gearkit/))
- **Muncie M22 today:** Silver Sport builds new M22-style 4-speeds (no price
  in the results); originals are rare and dear and need a rebuild.
  ([DX Engineering: the Rock Crusher is back](https://www.dxengineering.com/techarticles/newproductreleases/silver-sport-transmissions-m22-four-speed-transmissions-the-rock-crusher-is-back))

- **T56, Tick Performance's rebuild levels** (rated at the wheels): Level 1
  stock refresh (from $1,900); Level 2 "600 rwtq" (bronze fork pads, billet
  3-4 keys, upgraded springs, ~$2,500); Level 3 "Viperized" 750 rwtq (carbon
  synchro rings, a 30-spline Viper mainshaft, $3,400); Level 4-5: Magnum
  conversions 900+ rwtq. ([Tick: T56 rebuild cost](https://tickperformance.com/happening-now/how-much-does-a-t56-rebuild-cost),
  [Tick: option guide](https://www.tickperformance.com/option-guide-for-t56-transmission-rebuilds/),
  [FI Performance: Level 3 Viperized](https://fiperformance.com/products/tick-performance-level-3-viperized-t56-rebuild-750rwtq-for-94-02-camaro-firebird),
  [Tick: Level 2 Magnum](https://tickperformance.com/tick-performance-level-2-t56-magnum-magnum-f-magnum-xl-rebuild-900rwtq-and-up))
- **MT82, Calimer's stages:** Stage 1 ~$3,000; Stage 2 $3,799-4,799 (core
  in); Stage 3 "1000hp 900tq" $5,100; Stage 3+ "up to 1,200 hp" $3,875 + core.
  ([Juggernaut: Calimer Stage 1](https://juggernautpower.com/products/calimer-built-stage-1-mt82-transmission-assembly),
  [AmericanMuscle: Calimer Stage 2](https://www.americanmuscle.com/calimers-transmissions-mustang-stage-2-complete-mt82-transmission-stg2-comp-15-17.html),
  [Beefcake: Calimer Stage 3](https://beefcakeracing.com/calimer-stg3mt82-2011-2017),
  [Ford Muscle: Stage 3-Plus](https://www.fordmuscle.com/?p=991360))
- **TorqueFlite 727, the race end:** TCI StreetFighter 575 hp $2,728; Super
  StreetFighter 750 hp $3,296; TCI drag race units "up to 750 HP" $1,874,
  with a transbrake and reverse manual valve body $2,996; JW Performance 727s
  "up to 700 HP" $2,836-4,356. No SFI-case 727 found: past ~750 hp Mopar
  racers run a TH400 or Powerglide with a Chrysler bellhousing.
  ([JEGS: TCI Super StreetFighter](https://www.jegs.com/i/tci-890-111005-super-streetfighter-transmission-chrysler-1967-79-torqueflite-727),
  [Speedway: TCI 727 transbrake](https://www.speedwaymotors.com/TCI-112700-Torqueflite-727-Transbrake-Drag-Race-Trans-for-SBC%2C333324.html),
  [JEGS: JW 727](https://jegs.com/p/JW-Performance/JW-Performance-Chrysler-Torqueflite-727-Transmissions/2932644/10002/-1))
- **Liberty pro-shifted Muncies, built A833s:** nothing published found
  (prices or ratings); Passon and Liberty quote by call.

- **350Z CD009:** new about $2,000-3,700; the mid-2004 update (triple-cone
  synchros in 1st-3rd) fixed the FS6R31A's grinding; "600+ hp" by swap
  sellers (low-authority); ADOPT's reinforced straight-cut gearset $7,700.
  ([Z1: new CD009](https://www.z1motorsports.com/manual-transmission/nissan/new-oem-cd009-6m-transmission-p-3342.html),
  [G Force crossmembers: CD009](https://www.crossmembers.com/cd009/),
  [ADOPT: CD009 gear set](https://adopt-motorsports.com/products/vehicles-and-parts-example-product-2))
- **Supra A340E (automatic):** ATF Stage III $3,895; Level 10 "500 hp,
  up to 700"; C&C Stage 2 "1,000 rwhp" and Marko's "800+ rwhp" (sellers);
  owners keep it near 420-450 whp. ([Powerhouse: ATF Stage III](https://www.powerhouseracing.com/shop/atf-toyota-a340e-stage-iii-automatic-transmission-factory-stage-iii-a340e-transmission-13660?page=2),
  [XA Racing: Level 10 A340](https://xatracing.com/level10-built-A340-transmission),
  [MVP: C&C Stage 2](https://www.mvpmotorsports.com/drivetrain/transmissions/c-c-motorsports-built-stage-2-a340e-transmission-1-000rwhp/c-c-stage-2/),
  [SupraMania: A340E lessons](https://supramania.com/threads/sharing-lessons-learned-from-upgrading-the-a340e.203041))
- **Billet input shafts:** Hughes's 4L80E Extreme Duty shaft "1,500+ hp"
  $523 (the part the 4L80E's Level 4-5 adds). ([JEGS: Hughes input shaft](https://www.jegs.com/p/Hughes-Performance/Hughes-Performance-Extreme-Duty-Input-Shaft/3854769/10002/-1))
- **Porsche PDK, Lamborghini ISR, BMW SMG:** no aftermarket ladders: a Dodson
  PDK clutch pack ~$9,000 (old forum figure); the ISR's clutch $15,000-20,000,
  with solenoids $18,000-28,000 (estimates); the E46 M3's SMG-to-6-speed
  conversion $4,500 (+ labour). These stay as their factory box (no stages)
  or a swap. ([Everything M3s / Top Gear: CSL manual](https://www.topgear.com/car-news/retro/you-can-now-get-manual-box-your-e46-bmw-m3-csl),
  [EAS: SMG to 6-speed](https://europeanautosource.com/products/eas-smg-to-6-speed-manual-conversion-bmw-e46-m3),
  [KBB: Aventador transmission](https://www.kbb.com/lamborghini/aventador/2022/transmission-repair-and-replacement/))

**Gaps left (Dec 7):** no number anywhere for the T50, S20, Metro, Neon T350,
02Q, A833, Muncie M20/M21, R154, Liberty 5-speed or G-Force GF5R. These get
**best estimates from the evidence** above (owners' failure reports, the
engines they were built for, the boxes they share parts with), marked
"est." in the plan.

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

## 3. The plan (for approval, Dec 7)

### 3a. The plan on one page
**What the player sees**
- **Each real gearbox once** in the gearbox slot, named for what it is (the
  TH400, the 200-4R, the T56, the V160, the GR6...), only the ones that
  fit the car's engine (its bellhousing), plus any rear-drive box **with an
  adapter** (+$600 for a manual: a bellhousing for your engine; +$700 for
  an automatic: an adapter plate, flexplate and converter spacer).
- On a box: a **Build** row, **Stock · Stage 1 · Stage 2 · Stage 3 · Stage
  4**. One tap per stage; a box only has the stages real builders sell for
  it, so some **top out** ("Stage 2 is as far as the 727 goes: for more, a
  TH400 or Powerglide on a Chrysler bellhousing").
- **Holds bar:** "Holds 500 lb-ft · your engine makes 441" (red when over,
  with the chance of breaking per pass).
- **Stage card:** what it puts in ("racing frictions, a billet servo, a 300M
  input shaft"), what it holds, the price, the job (8 h: the box out,
  built, back in).
- **What's inside:** each internal part, its grade and what it holds, the
  weakest marked ("Weakest: the input shaft, 700 lb-ft").

**The rules**
- **Holds** = the torque at the crank where trouble starts: the builder's
  rating for a built box; for a stock box, what owners run it to (where
  that's all there is, the maker's figure); a factory box always holds its
  own factory engine (question 1). Ratings in lb-ft at the crank, like the
  builders give them.
- **Breaking:** the same chance per pass as today (from 5% over), but per
  part: each internal part has its own rating and the one most over goes
  first. Load = the engine's peak torque plus nitrous (as now).
- **What a break takes** (section 3c): burnt clutches are just the
  clutches; a snapped input shaft takes its drum half the time and
  grenades the box 1 time in 4 (a new box).
- **The repair** (10 h, a grenade 12 h): a teardown, then a bill listing
  what broke and what it took ("The input shaft snapped and took the
  forward drum"): those parts at their grade, labour and $300 to pull and
  refit. **While it's apart**, go a stage up for the difference.
- **Stages open** with the drivetrain levels: Stage 1 and 2 at Class 1
  section 3, Stage 3 at Class 2 section 3, Stage 4 at Class 3 section 3
  (question 2). The Monte's 200-4R Stage 2 (500 lb-ft, $2,500 from stock)
  then comes at Class 1 section 3.
- **Prices:** from the builders' level prices (the step between levels)
  plus $800 for the job; kits at their price plus $800 (section 3b).

**Where it lives:** Parts > Drivetrain > Gearbox, as now (the Build row and
What's inside in the box's window). The valve body (shift kit, manual
valve body), transbrake, converter, clutch and shifter stay their own
parts: a stage never includes them.

**What it touches:** physics (each box's real ratios, shift time, the
rating per part), the race (which part breaks), the repair bill and the
calendar, the shelf (a box keeps its stage), packages and Ray's pick (the
cheapest box and stage that hold your torque), sponsors' discounts, the
spec sheet and warnings, the bottleneck line ("The input shaft holds
700"), the data logger, the build sheet, the Guide (a Gearboxes topic),
rentals' damage bill, old saves, the rivals' display names.

**Old saves** keep what's in: each box maps to its family at the **lowest
stage that holds at least as much as before** (nothing breaks that didn't);
where the family has no such stage, the old box stays as it is (no longer
sold). A box broken in an old save comes back as burnt clutches (the
cheapest repair).

**Rivals:** unchanged: their builds keep today's boxes behind the scenes
(the snapshot stays identical); their boxes show the real names. The stock
player cars' snapshot lines change only where the factory box changes
(the Nova's Powerglide, the Charger's 727, the Aventador's ISR).

**Left out:** wear (breaks only, owner); ratio choices inside a stage (a
Powerglide's 1.76 vs 1.80); torque management in the ECU; box weights;
transfer cases; boxes no car needs (TH350, 4R70W, C4/C6, TKX); other
families' boxes in the rear- and mid-engine cars (Beetle, 911, Aventador)
and the GT-R (their box sits at the back: own family only); in the AWD
cars (STI, R34), other families' boxes need the RWD conversion first, except
the 6-speed sequential (it comes in AWD versions) (question 4).

### 3b. Every box: stages, ratings, prices
Holds in lb-ft at the crank; prices **from stock** (a stage's chip shows the
step); "est." = no published number, estimated from owners' reports and the
boxes it shares parts with (section 2d). Opens: the box's level (Street 1,
Sport 2, Pro 3, Race 4, Pro Mod 5); every Stage n opens at level n.

**GM (Chevy V8s, LS; the Buick and 3800 V6s on GM's other pattern, to check
in the engine audit)**

| Box (fits; factory on) | Box price, level | Stock | Stage 1 | Stage 2 | Stage 3 | Stage 4 |
|---|---|---|---|---|---|---|
| Powerglide 2-speed (Chevy V8; Bel Air, Top Dragster at Stage 3, Nova's other box) | $900, 1 | 330 est. (the '57 cast iron) | 550 · $1,500 est.: racing frictions, HD band, billet servo, hardened input shaft (600 hp class) | 1,100 · $3,800: straight-cut gears, 7-clutch high gear, billet hub, 300M input shaft (ATI 1,200-1,500 hp) | 1,920 · $6,500: SFI case, 4340 output carrier (Gearstar Pro, 2,000 hp) | 2,880 · $9,000: billet case and carrier (ATI SuperGlide 4, 3,500 hp) |
| TH400 3-speed (Chevy V8, Buick V6; Chevelle and Nova other box) | $1,500, 1 | 450 | 700 · $1,800: racing frictions, 8-clutch direct drum, 34-element sprag, HD low-reverse band (Gearstar L3) | 1,000 · $3,400: 300M input and main shafts, billet forward hub, 9-clutch drum, Kevlar band (L4) | 1,480 · $5,900: SFI case, bellhousing, tailhousing (L5, 2,000 hp) | 3,170 · $9,500: billet case, center support and drums, gun-drilled shafts (Pro Mod) |
| 200-4R 4-speed (Chevy V8, Buick V6; Monte, GNX at "GN spec" 440) | $1,200, 1 | 330 est. | 400 · $1,500: wide carbon band, HD forward drum, hardened stator shaft, 10-vane pump (L2) | 500 · $2,500: racing frictions, billet servo, 300M input shaft and forward drum (L3) | 675 · $3,500: 300M overdrive planetary, rollerized geartrain, 10-clutch drum (L4) | tops out (the TH400 or 4L80E) |
| 4L60E / 700R4 (Chevy V8, 3800; Camaro V6, C1500; Camaro Z28 and C5 at 390) | $1,400, 1 | 360 | 400 · $1,200: 3-4 drum, wide carbon 2-4 band, Corvette servo (L2) | 500 · $1,700: racing frictions, 13-vane pump, HD sun shell, reinforced input drum (L3) | 600 · $2,800: 5-pinion planetaries, hardened output and reaction shafts (L4) | 650 · $5,200: billet pump, Smart Tech drum (L5) |
| 4L80E 4-speed (Chevy V8) | $1,800, 2 | 440 | 500 · $1,500: heat-treated shafts, extra 2nd clutch, HD sprag (L2) | 600 · $2,500: racing frictions, bigger drums (L3) | 750 · $3,500: 300M input and main shafts, forward hub (L4) | 1,100 · $6,700: case cut for an SFI bellhousing (Pro, 1,200 hp) |
| 6L80E 6-speed (LS; Camaro SS) | $2,500, 2 | 590 | 700 · $2,800: every clutch pack expanded, billet pump rotor and hub, hardened planetary (L4) | tops out | | |
| Muncie 4-speed (Chevy V8; Chevelle at M22 420, Nova, Willys, Nova's other box) | $1,200, 1 | 400 est. | 450 · $1,500 est.: M22 "Rock Crusher" gears | tops out (the dog box bolts in its place) | | |
| T-5 5-speed (GM and Ford; Mustangs, Camaro V6) | $1,200, 1 | 4-cyl 240, V6 300 est., V8 335 | 500 · $2,500 est.: G-Force gears and shafts ("600 hp, 500 lb-ft") | tops out (the T56) | | |
| Tremec 6-speed T56 / TR6060 (GM, Ford, Mopar; Z28 450, C5 390, Cobra 450, Z06 500, Camaro SS 450, Viper 650, Hellcat 730) | $3,500, 2 | by car | 700 · $2,500: bronze fork pads, billet 3-4 keys (Tick L2) | 880 · $3,400: carbon synchros, 30-spline Viper mainshaft (Tick L3) | 1,060 · $4,500: Magnum internals: one-piece countershaft, wider gears (Tick L4) | tops out (race boxes) |
| NV3500 5-speed (C1500's other box) | $1,800, 1 | 340 est. | tops out | | | |
| 3-speed column (Bel Air's other box) | $600, 1 | 370 est. | tops out | | | |

A stage that holds less than a car's factory grade is skipped for that car
(the Hellcat's TR6060 starts at 730, so its first stage is Stage 2).

**Ford** (the T-5 and the Tremec 6-speed come in Ford versions too)

| Box | Box price, level | Stock | Stage 1 | Stage 2 | Stage 3 |
|---|---|---|---|---|---|
| AOD 4-speed (302; Mustang GT '89 other box at 335) | $1,200, 1 | 300 | 375 · $1,500: wide OD band, 4-plate intermediate, updated sun shell (L2) | 500 · $2,500: racing frictions, 8-friction direct (L3) | 600 · $3,500: carbon band, 300M intermediate shaft, heat-treated input shaft (L4) |
| A4LD 4-speed (2.3; Mustang LX other box) | $1,000, 1 | 200 est. | tops out | | |
| 4R100 4-speed (modular; Lightning) | $2,800, 3 | 530 | 650 · $2,500: 5-plate forward, steel OD planetary, hardened input, 45-element sprag (L4) | tops out | |
| 10R80 10-speed (Coyote; Mustang '18 other box) | $6,500, 3 | 600 est. | 750 · $4,000: more clutch surfaces | 1,000 · $5,000 (RSA Stage 1) | 1,330 · $6,200 (RSA Stage 3) |
| MT82 6-speed (Coyote; Mustang '18 at 425) | $3,000, 2 | 425 | 550 · $4,600 est. (Calimer Stage 2) | 900 · $5,900 (Calimer Stage 3, "1000 hp 900 tq") | tops out |

**Mopar**

| Box | Box price, level | Stock | Stage 1 | Stage 2 |
|---|---|---|---|---|
| TorqueFlite 727 (B/RB; Charger, 'Cuda's other box) | $1,500, 1 | 450 (Hemi grade) | 575 · $2,000 (TCI StreetFighter class) | 700 · $3,300: racing frictions, 300M input shaft and one-piece drum, 5-clutch direct (Gearstar L4); tops out |
| A833 4-speed (B/RB; 'Cuda at 430, Charger's other box) | $1,200, 1 | 430 est. (Hemi 18-spline) | tops out (the dog box) | |
| ZF 8HP90 8-speed (Hemi; Hellcat) | $6,000, 3 | 740 | 1,100 · $6,800 (Pure Stage 1) | 1,300 · $10,000 (Pure Stage 2); tops out |

**Imports** (each on its own engine family; "tops out" = for more, another
box with an adapter, or the race boxes)

| Box (factory on) | Box price, level | Stock | Stage 1 | Stage 2 | Stage 3 | Stage 4 |
|---|---|---|---|---|---|---|
| Toyota T50 (AE86) | $800, 1 | 150 est. | tops out (the W58) | | | |
| Toyota W58 (4A with its bellhousing, JZ) | $1,200, 1 | 350 est. | tops out | | | |
| Getrag V160 (Supra) | $8,000, 2 | 550 (owners) | 700 · $6,800 est.: new synchros, a reinforced gearset | | | |
| Toyota A340E (Supra's other box, at 360) | $1,500, 1 | 360 | 450 · $3,900 (ATF Stage III, "500 hp") | 700 · $6,000 est. ("800-1,000 rwhp" builds) | | |
| Nissan FS5W71C (S14) | $1,000, 1 | 300 (owners; NISMO's design 217) | 400 · $2,800 est. ("500+ hp" builds) | | | |
| Jatco 4-speed auto (S14, Miata, RX-7 other box) | $1,000, 1 | 260 est. | tops out | | | |
| Getrag 233 (R34) | $5,000, 2 | 500 (owners; Getrag's 361) | 600 · $3,000 est.: billet intermediate housing | | | |
| FS6R31A / CD009 (350Z) | $2,500, 2 | 350 est. | 400 · $2,800: CD009 internals (triple-cone synchros) | 600 · $8,500 est.: straight-cut gearset | | |
| RE5R05A (350Z's other box) | $2,500, 2 | 370 | tops out | | | |
| Nissan GR6 dual-clutch (GT-R) | $15,000, 3 | 600 | 800 · $19,000 (JustJap Stage 2) | 900 · $30,000 (Stage 3) | 1,200 · $38,500 (Stage 4) | 1,500 · $65,000 (Stage 5) |
| Mazda Miata 5-speed | $900, 1 | 230 est. | 300 · $2,500 est.: competition gearset | | | |
| Mazda FD 5-speed (RX-7) | $1,500, 1 | 310 | 450 · $4,000 est.: dog gearset | | | |
| Honda S2000 6-speed | $2,000, 1 | 300 | 400 · $4,000 est.: PPG gearset | (the T56 with an adapter: the usual fix) | | |
| Subaru TY856 6-speed (STI) | $4,000, 2 | 450 (owners) | 600 · $10,100 est.: PPG V2 drag gearset | 850 · $23,900 est.: PPG 6-speed sequential | | |
| Getrag 420G (M3) / SMG-II (the M3's other box, quicker shifts) | $3,000, 2 | 370 | tops out | | | |
| Porsche PDK (911) | $12,000, 3 | 620 | 750 · $9,800 est.: Dodson clutch packs | | | |
| Lamborghini ISR (Aventador) | $25,000, 4 | 560 est. | tops out | | | |
| VW Type 1 transaxle (Beetle) | $600, 1 | 150 est. | 200 · $1,800: super diff (Rancho Pro Street) | 300 · $3,300 est.: aluminum case, spool | | |

**Transaxles** (front-drive and transverse AWD; each on its engine family)

| Box (factory on) | Box price, level | Stock | Stage 1 | Stage 2 | Stage 3 |
|---|---|---|---|---|---|
| Honda D 5-speed / 4-speed auto (Civic) | $700, 1 | 200 est. / 150 est. | tops out | | |
| Honda B 5-speed (Integra Type R) | $1,200, 1 | 350 est. | 450 · $1,800 est.: shaft brace, LSD, upgraded synchros | 750 · $9,200: PPG 4-speed dog box ("1,000 hp") | 1,100 · $13,000 est.: PPG AWD drag box ("1,500 hp") |
| Honda K 6-speed (with a K20 swap) | $1,500, 2 | 350 est. | 750 · $9,000 est.: PPG 4-speed dog box | | |
| Neon 5-speed (Neon R/T) | $700, 1 | 200 est. | 300 · $1,500 est.: the SRT-4's T850 gears | | |
| Metro 5-speed / 3-speed auto | $500, 1 | 120 est. / 100 est. | tops out | | |
| VW 02Q 6-speed (GTI) | $1,500, 1 | 320 est. | tops out | | |
| VW DQ250 DSG (GTI's other box) | $3,000, 2 | 280 (VW's 380 Nm) | 450 · $2,300: clutch packs and a gearbox tune | 550 · $5,300: Dodson Sportsman's Plus | |
| GM F35 5-speed (Cobalt SS) | $1,200, 1 | 260 | tops out | | |
| Toyota E153 5-speed (with a 3S-GTE swap) | $1,200, 1 | 300 est. | tops out | | |
| Mitsubishi 5-speed (Evo) | $2,500, 2 | 450 (owners) | 550 · $6,000 est.: PPG synchro gearset | 650 · $9,000 est.: Albins Extreme gearset | 1,000 · $12,000 est.: PPG dog box (~1,200 hp) |

**Diesel (Cummins)**: 68RFE (Ram): $6,000, level 3; 1,000 (owners, "with
programming") · Stage 1 1,100 $7,000 (SunCoast Cat 2) · Stage 2 1,500
$10,000 (Cat 3) · Stage 3 1,920 $12,000 est. (900 hp builds). G56 (the
Ram's other box): 850 (it must hold the game's Cummins), tops out. 48RE
(built): 3,100, $9,500, level 4, no stages. Behind a Cummins the race boxes
diesel drag trucks run stay offered (TH400 and Powerglide Stage 3-4, the
Lenco), as now.

**Race boxes** (any rear-drive car with an adapter; the dog box bolts into a
Chevy's Muncie spot): clutched 4-speed dog box (G-Force / Jerico) 1,700,
$9,000, level 4; 6-speed sequential 1,110, $14,000, level 4, Stage 1
"heavy duty" 1,770 (+$8,000); clutchless 5-speed (Liberty / G-Force Pro
Stock) 2,360, $26,000, level 5; Lenco 5-speed 3,320, $30,000, level 5. No
other stages (none sold).

**Factory boxes fixed** (from 1b): Charger → the 727 (A833 its other box);
'68 Nova → the Powerglide (TH400 and Muncie its other boxes); Aventador → the
ISR; Beetle → the Type 1 transaxle; Metro's automatic → the 3-speed; the M3
gets the SMG-II as its other box. Every car keeps its own factory ratios
(already in the game for most); a new box brings its real ratios.

### 3c. The internals and what a break takes
| Kind | Parts inside | When it breaks, it takes |
|---|---|---|
| Automatic | clutches and bands · sprag · drums and hubs · input shaft · gearset · case | clutches: only themselves · sprag: its drum half the time · a drum: its gearset 1 in 4 · input shaft: its drum half the time, the whole box 1 in 4 · gearset: the clutches, the whole box 1 in 4 · case: the whole box |
| Manual | gears · synchros · input shaft · case | a stripped gear: the gearset, the case 1 in 4 · input shaft: the gears half the time, the whole box 1 in 4 |
| Transaxle | + ring and pinion | the diff, the case 1 in 4 |
| Dual-clutch | clutch packs · gears · case | clutch packs: only themselves |
| Sequential, dog box, Lenco | dog rings · gears · case | dog rings: only themselves |

Each part has a rating per stage; the stage's "holds" is its weakest part,
the rest sit above it. Worked example, the **TH400** (lb-ft):

| Part | Stock | Stage 1 | Stage 2 | Stage 3 | Stage 4 |
|---|---|---|---|---|---|
| Clutches and bands | **450** | 800 | 1,150 | 1,700 | 3,500 |
| Intermediate sprag | 550 | **700** (34-element) | 1,150 | 1,700 | 3,500 |
| Drums and hubs | 600 | 750 | **1,000** (9-clutch, billet hub) | 1,700 | 3,300 |
| Input shaft | 700 | 760 | 1,500 (300M) | 1,500 | 3,500 |
| Gearset | 900 | 900 | 1,200 | **1,480** | **3,170** |
| Case | 1,100 | 1,100 | 1,100 | 2,500 (SFI) | 4,000 (billet) |

The stock case is why Stage 3 is a new case: past ~1,100-1,500 lb-ft the
die-cast one cracks (section 2a). The other families get the same table at
build time from their builders' lists (what a stage doesn't touch keeps its
rating), each stage's weakest part the one builders name.

### 3d. Build order (all at once, tested in steps)
1. The data: every box, its stages and internals; the engines' bellhousing
   families (the shared "2.0L I4 Turbo" and the Miata's 4A-GE follow their
   car until the engine audit); the old-box map for saves.
2. The shop: the list by family and adapter, the Build row, the Holds bar,
   What's inside, the stage job; packages and Ray's pick.
3. Physics and breaking: ratings per part, the break, what it takes, the
   repair bill, While it's apart; rentals.
4. Saves, the rivals' names, the spec sheet, warnings, bottleneck line,
   logger, build sheet, the Guide.
5. Tests: a new `refine/trans.js` (every car's list, every stage, a break
   of each kind, a grenade, the rebuild offer, adapters, old saves), the
   rivals snapshot identical, the full run; a look at the screens on a phone.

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

## Store release (owner, Dec 7)
The box names and the builders in the stage texts are real brands: before
selling the game they get made-up names and reworded texts. Listed at the top
of `docs/BACKLOG.md` ("Before a store release").

## Owner's answers on the plan (Dec 7)
1. **Holds = what owners run** (the builder's rating for a built box, owners'
   limit for a stock box, the maker's figure only where nothing else exists).
2. **Stages open with the drivetrain levels** (Stage 1-2 at Class 1 section 3,
   Stage 3 at Class 2 section 3, Stage 4 at Class 3 section 3).
3. **Use the estimates** (marked "est." in the data).
4. **Own box only** for the rear/mid-engine cars and the GT-R; the AWD cars
   their own family plus the 6-speed sequential (others after the RWD
   conversion).

## 4. Questions (Dec 7, on the plan)
The eight questions of the first draft are answered above. On this plan:
1. **Which "holds" number:** what owners and builders run a box to (the
   plan; the S14's box 300, the R34's 500), or the makers' design figures
   (lower: 217 and 361, so a boosted import breaks its box often)?
2. **When stages open:** with the drivetrain levels (the plan: Stage 1-2 at
   Class 1 section 3, so the Monte's 200-4R Stage 2 comes there), or by price
   like other parts (most stages at Class 2 section 3, as today's boxes)?
3. **The estimates** ("est." in 3b: about 25 boxes or stages with no
   published number anywhere): use them as shown, or leave those boxes
   without stages?
4. **AWD and rear-engine cars:** their own box only (plus the sequential
   for AWD; other boxes after the RWD conversion), as in the plan, or any
   box with an adapter like the rear-drive cars?
Also open to change, just say: what a break takes (3c), the prices (3b),
the adapter prices.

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
- Gearstar build sheets (fetched Dec 7; one page per box and level, e.g.
  https://gearstar.com/chevrolet-th400-performance-transmission-2wd-level-3/):
  TH400 L1-L5, TH350 L2-L4, 200-4R L2-L4, 4L60E L1-L5, 4L80E L2-L5 and Pro,
  6L80E L3-L4, 8L90E L3-L4, AOD L2-L4, 4R70W L2-L5, 4R100 L3-L4, 6R80
  L3-L4, 727 L2-L4, Powerglide and Powerglide Pro Series.

## Build notes (Dec 7-8)
- **Data** (`data.js`, the GEARBOXES block at the end): `DR.TFAM` (57
  families: name, type, mount, bell families, ratios, shift, efficiency,
  box price and level, kind, the weak part, stock holds, stages `[holds,
  price from stock, what it puts in, parts it upgrades, weakest, extras]`,
  the top-out line), `DR.TGRADE` (a car's own grade: the C5's T56 390, the
  GNX's 200-4R 440...), `DR.BELL` / `DR.CAR_BELL` (engines' bellhousing
  families; the shared 2.0 Turbo and the Miata's engine follow their car),
  `DR.TPARTS` / `TPART_K` / `TPART_TAKES` / `TPART_COST` (internals, spread,
  what a break takes, a part's share of the bill). The generator writes each
  family's stock box, stages (`fam_sN`) and grades into `DR.TRANS` and the
  ratings inside into `DR.TINSIDE`; `DR.TFLAGS` lists any part a stage left
  under its box (0). Cars: `car.trans` = the real box, `car.transAi` = the old
  one (rivals); `DR.TRANS_CHOICE` the real dealer alternatives
  (`TRANS_CHOICE_LEGACY` the old). The old boxes stay in `DR.TRANS`
  (`legacy: true`), the rivals' ones renamed.
- **Logic** (`parts.js`): `DR.transOffer` (what a car can take, the adapter,
  the group, own-box-only, AWD, diesel), `DR.transFits`, `DR.bellOf`,
  `DR.transInside` / `transWeak`, `DR.transNext` / `transStep`,
  `DR.transBreak` / `transBreakText`, the shop list (`partOptions('trans')`:
  hidden stage entries so `getOption` finds them; the car's own stages are
  `build: true` at the step price), `transFor` (packages: the cheapest box or
  stage that holds it), `stockPart` (a swapped sideways engine brings its
  transaxle, `DR.ENGINE_TX`; a converted front-driver gets a T-5 / 4L60E),
  `swapFit` (the transaxle or the adapter line).
- **Game** (`game.js`): `transV1` (old saves), `DR.transMapLegacy`,
  `G.transBuild` (8 h job), `G.transAdapter` (charged at install, like an
  engine's install), the itemized bill (a grenade: a new box), packages
  build the box in the car, move-over quotes the adapter, an engine swap
  shelves a box that no longer fits. `season.js`: a won rival car's box
  mapped. `physics.js`: `DR.transLoad`, own-family stages keep the car's
  ratios, the bottleneck and risk notes name the weak part, the G56 check.
  `race.js` / `tuner.js`: a break picks the part (`DR.transBreak`).
  `calendar.js`: a grenade 12 h.
- **Screens:** `garage.js` (the list by group, the adapter group folded; the
  slot header's **Build it up**; `transBlock` in the part window: Holds bar,
  build chips, top-out line, What's inside; the bill's **While it's apart**;
  the broken-box line), `ui.js` (Gearbox line on the spec sheet, the risk
  warning names the part), `screens.js` (dealer lines name the box),
  `guide.js` (the gearbox page rewritten, the swap page), `style.css`.
- **Stock times that changed** (the snapshot's car lines, rivals identical):
  the Nova (Powerglide), Charger (727), Aventador (ISR ratios), Willys (M21
  ratios). Shifts and efficiencies of the other cars' boxes match their old
  factory boxes.
- **Test:** `tools/tests/refine/trans.js` (data, every car's offer, the
  Monte's stages and build, breaks and bills, while it's apart, adapters,
  packages, rivals' names, old saves, the screens). Shots in
  `tools/tests/shots/trans_*.png`.
