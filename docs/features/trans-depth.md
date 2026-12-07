# Transmission depth (talk, Dec 7 night)

Status: **superseded by `trans-system.md` (Dec 7): the audit, the research and the plan live there.** This file keeps the first talk.

## The owner's words (Dec 7, night)
"having a hard time winning races in the monte. Trans is the limiting factor.
All I have unlocked is the factory trans and the T5. Neither handle the
power I need to be competitive in mid class 2. Do you think we should break
the trans up into upgradable parts like our engine? keep it basic maybe?
what are your thoughts here? be creative with the solution if needed. take
ur time do some research on upgrade tiers and how it should be displayed
etc."

## What the game does now (audit, Dec 7)
- **The Monte's boxes:** the factory **4-Speed Automatic** holds 550 Nm
  (405 lb-ft); the only level-2 box, the **T5 World Class**, 470 Nm (347
  lb-ft): weaker than the factory automatic. The owner's turbo Monte makes
  441 lb-ft (598 Nm, his screenshot): about 9% over the automatic, so a 4%
  chance of breaking it every pass.
- **Level 3 boxes** (HD 5-speed 650 Nm, 4-speed close-ratio 900, 6-speed
  750, 6-speed automatic 800, built Turbo 400 2,000 and Powerglide 2,600 for
  drag) open at **Class 2, section 3**.
- **The unlock pace** (when a level opens, `G.unlockWhere`): engine L3 Class
  2 S2; power L3 Class 2 S3; **drivetrain L3 Class 2 S3**; engine and power
  L4 Class 3 S1-S2, drivetrain L4 Class 3 S3. So in mid Class 2 the engine
  (cams, heads, the turbo) outruns every box you can buy.
- **Drivetrain parts already in:** clutch, converter, transbrake, shifter,
  valve body (2 levels), flywheel, driveshaft, diff, gears, rear end, mounts,
  layout. Nothing makes the box itself stronger: a stronger box means a
  different box.
- **How it breaks:** the failure chance per pass grows with the engine's
  torque over the box's rating (`physics.js` risk, "Too much torque" in the
  parts list).

## Research
- **Built automatics come in levels.** Gearstar's 200-4R (the Monte SS's
  real box): Level 2 "400 HP ... 400 Ft-Lbs" ($5,995), Level 3 "550 HP ...
  500 Ft-Lbs" ($6,995), Level 4 "750 HP ... 675 Ft-Lbs" ($7,995), complete
  units (plus a $750 core). What each level adds: L2 a master overhaul, high-
  energy frictions, a wide band, a shift kit, a hardened sun shell and
  forward drum; L3 racing frictions, a billet servo, a 300M input shaft and
  forward drum; L4 a full race shift kit, a 300M overdrive planetary, a
  rollerized geartrain, a 10-clutch direct drum. Weak points by their
  account: the forward drum and shaft, the input shaft ("the second weakest
  link"), light parts built for small engines. ([Gearstar: 200-4R][gs],
  [Gearstar: The 200-4R transfer of power][gsb])
- Others sell the same idea: Transmission Center 200-4R Level 2 400 hp,
  Level 3 500 hp, Level 4 600 hp ($3,249 / $3,379 ...); JEGS a "Stage 2
  2004R 450HP" ($2,633). Ratings are sellers' figures. ([Transmission
  Center: 200-4R][tc], [JEGS: Stage 2 2004R][jg])
- **Manuals:** the T5 is rated 265 lb-ft (standard), 300 lb-ft (World
  Class, after hardened first gears ~1990), 330 (the last Z-spec); the next
  box up is the TKO 500 / 600 (500 / 600 lb-ft), then the T56 Magnum.
  ([Wikipedia: T-5][t5], [Street Muscle: TKX vs T-5][tkx])
- **The junkyard swap:** a used Turbo 400 behind a small block is the old
  budget move: about $1,000-1,500 for the box, $185-300 for a converter,
  plus a crossmember and shifter; owners report a stock TH400 living behind
  a 750 hp big block. ([LS1Tech: TH400 swap price][ls1], [Corvette Forum:
  TH400 power][cf])
- **Torque management:** factory and tuner computers cap engine torque to
  protect the box (torque limits, slip protection, brake-torque limits on
  the line); tuners raise them "methodically" as the box allows. ([HP
  Academy: torque management][hpa])
- **Other games:** Forza's transmission upgrades go Street / Sport / Race:
  shorter shifts, Sport unlocks the final drive, Race every ratio (and they
  cost PI). NFS Underground packs parts into Street / Pro / Extreme levels
  (the Extreme drivetrain a 6-speed and a stronger driveshaft). CSR2:
  gearbox stages 1-5, stage 4 unlocks the final drive. ([Forza forums:
  sport transmission][fz], [ForzaFire: drivetrain guide][ff], [NFS wiki:
  drivetrain package][nfs], [Pocket Gamer: CSR2 tuning][csr])

## Options (for the morning)
1. **A transmission build, basic (my pick):** one new slot under the
   gearbox, **Transmission Build**: Stock, **Street rebuild** (a shift kit,
   fresh high-energy clutches: holds about 15% more, firmer shifts), then
   **Performance build** (hardened input shaft and sun shell, extra
   clutches, billet servo: about 40% more), **Race build** (300M shafts,
   billet drums, a 5-pinion planetary: about 80% more). It upgrades
   whatever box is in, factory or bought, automatic or manual (for a
   manual: hardened gears and synchros, then shot-peened gears and billet
   forks, then a race gear set). Levels 1, 2, 3; about $500 / $1,200 /
   $2,500 plus the job (the box out and back in, ~8 h). The part window
   lists what each build puts inside, so the depth is there for anyone who
   wants it. For the Monte: the Performance build takes the automatic to
   about 565 lb-ft: it holds his 441.
2. **The trans in parts, like the engine:** a Transmission Internals group
   with its weak links as slots: clutches and bands (synchros for a
   manual), hard parts (input shaft, drums, sun shell / the gear set), with
   the valve body and converter already there. The box holds what its
   weakest part holds. Deeper, but more slots and more reading.
3. **Junkyard boxes:** tough used boxes from trucks and big cars (a Turbo
   400, a 4L80E, an NV4500) at levels 1-2: cheap, strong, heavier and a bit
   more power lost, worn on arrival (a rebuild soon). The early-2000s swap
   culture; could sit in the gearbox slot as "Used" or rotate as Ray's deal
   of the week.
4. **Fix the pace:** drivetrain level 3 at Class 2 section 2 (with the
   engine's), and/or a stronger level-2 box (the factory Turbo 400 swap,
   900 Nm, $1,500, today only at the dealer).
5. **Show it:** the gearbox slot gets a bar, "Holds 405 lb-ft · your engine
   makes 441" (red when over) next to the break chance; every box and build
   in the shop says what it holds; the build sheet names the build. Ratings
   in lb-ft (the game's torque unit on screen).
6. **Extras:** when a box breaks, the repair offers to build it a level up
   while it's apart (pay the difference); a torque limit in 1st and 2nd with
   a standalone ECU (boost by gear already does this for electronic boost
   controllers).

## Questions (for the owner)
- Which way: 1 (a build slot), 2 (parts like the engine), 3 (junkyard
  boxes), any mix?
- The pace fix (4) as quick relief now, before the rest?
- The display (5): the bar and lb-ft ratings everywhere?
- The extras (6)?

[gs]: https://gearstar.com/gm-200r4-transmissions/
[gsb]: https://gearstar.com/blog/the-200-4r-transfer-of-power/
[tc]: https://transmissioncenter.net/product-category/gm/200-4r/level-4-200-4r
[jg]: https://www.jegs.com/i/JEGS-Performance-Products/555/60306/10002/-1
[t5]: https://en.wikipedia.org/wiki/BorgWarner_T-5_transmission
[tkx]: https://www.streetmusclemag.com/tech-stories/tremec-tkx-vs-t-5-picking-the-right-five-speed
[ls1]: https://ls1tech.com/forums/automatic-transmission/453163-th400-swap-price.html
[cf]: https://corvetteforum.com/forums/c3-tech-performance/695196-how-much-power-torque-can-a-turbo-400-handle.html
[hpa]: https://www.hpacademy.com/courses/practical-transmission-tuning/transmission-fundamentals-torque-management-and-other-limits
[fz]: https://forums.forza.net/t/sport-transmission-gear-ratio/100067
[ff]: https://forzafire.com/guides/drivetrain-tuning-guide
[nfs]: https://nfs.fandom.com/wiki/Need_for_Speed:_Underground/Customisation/Performance/Drivetrain_Package
[csr]: https://www.pocketgamer.com/csr-racing-2/how-to-tune-your-car-in-csr-racing-2-tires-nitro-and-final-drive

## Owner's direction (Dec 7, before reading the doc in full)
- **Audit the whole gearbox list:** dedupe it. A box like the Turbo 400 should
  be in the shop **once**, then upgrade from there up to the billet case
  (today: the factory Turbo 400, the built Turbo 400 and the Pro Mod billet
  TH400 are three separate boxes); the Powerglide the same (the cheap
  2-speed, the Powerglide 2-Speed, the Pro Mod billet one).
- **Not percentage-based:** each box gets its own realistic upgrade path,
  trans by trans. A % of a stock rating can't reach what a billet TH400
  holds now (4,300 Nm), so each step has its own real rating.
- Waiting on: the owner reading this doc, then "go" for the research.
