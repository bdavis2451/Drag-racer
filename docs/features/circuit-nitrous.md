# Nitrous in circuit races

Status: **a rough first version built Dec 2 (night)** at the owner's word:
"go ahead and add a rough version of the nos update if you feel it could be
adjusted easy enough later to better suit our needs". Every number is in
one table (`DR.CNOS`, circuit.js) to retune once the career rework settles
race lengths (`career-rework.md`). Shipped to the tester.

## What the game does now (measured, scratchpad nos/p1.js)
On a circuit, nitrous adds **no power**: neither the lap model
(`circuit.js` `DR.lapSim` → `driveForce` → `DR.boostedTorque`, which has no
nitrous) nor the 3D drive (`drive.js`, the same `driveForce`) adds the shot.
It still counts against you:
- the kit's 18 kg (`physics.js`, `extraRear`): 0.03-0.13 s a lap slower;
- "Runs hot in long races" counts `peakHp + nosHp` against the radiator
  (`team.js` heat, `circuitui.js` 432, `DR.bottlenecks`), as if it sprayed
  all race;
- tire wear counts `peakHp + nosHp` (`team.js` `powK`).
On the strip it works fully (`physics.js` sim: `nosLvl`, `nosP` bottle
pressure, delay and ramp; race-day bottle swaps in `gear.js`).

## What it would be worth (prototype: spray at full throttle over 3,000 rpm)
| track | car | shot | gain a lap | spraying | bottle a lap | 10 lb lasts |
|---|---|---|---|---|---|---|
| Pixel Raceway | AE86 | 50 | 3.5 s (3.1%) | 78 of 110 s | 3.1 lb | 3.2 laps |
| Pixel Raceway | Mustang '89 | 75 | 2.1 s (2.0%) | 73 of 105 s | 4.4 lb | 2.3 laps |
| Pixel Raceway | Mustang '89 | 150 | 3.2 s (2.9%) | 71 of 104 s | 8.5 lb | 1.2 laps |
| Pixel Raceway | Camaro | 150 | 4.1 s (3.8%) | 72 of 104 s | 8.6 lb | 1.2 laps |
| Pixel Raceway | Supra | 150 | 2.0 s (2.0%) | 66 of 98 s | 8.0 lb | 1.3 laps |
| Downtown | AE86 | 50 | 3.0 s (3.3%) | 65 of 89 s | 2.6 lb | 3.9 laps |
| Downtown | Mustang '89 | 75 | 1.8 s (2.1%) | 60 of 85 s | 3.6 lb | 2.8 laps |
| Downtown | Camaro | 150 | 3.8 s (4.3%) | 60 of 84 s | 7.1 lb | 1.4 laps |

(Bottle: 0.8 lb per 10 s per 100 hp, OnAllCylinders/Summit; full power from
about the first 6 lb of a 10 lb bottle, DSPORT.) So sprayed on every
straight, a shot is worth 2-4% a lap, about the gap between our Easy and
Normal, but **a 10 lb bottle lasts 1-4 laps**; our races are 5-12 laps.
Nitrous on a circuit is a one-lap (time attack) tool, or a rationed one in
a race.

## Research
**Rules (who lets you spray on a road course):**
- Global Time Attack (2027): Unlimited "Nitrous oxide is permitted with
  appropriate blow-down tube and mounting" (B.2); Street "Nitrous oxide is
  not allowed" (B.5); Enthusiast "not permitted" (B.4).
- World Time Attack Challenge (2022 Open regs, §9): "Nitrous Oxide is
  permitted only on naturally aspirated vehicles in Open." Must switch off
  when the throttle closes, by an arming switch and by the ignition (§9c);
  a yellow N2O diamond on the car (§9d); bottle heaters must be bought, not
  home-made (§9b).
- Australian Time Attack 2026: allowed on all vehicles in Pro and in Open
  (§9, same wording as WTAC).
- UK Time Attack 2025: not allowed in the lower classes or Club Pro;
  allowed in Pro / Pro Extreme (§5.12.2-5.12.3: an N2O warning light when
  armed, a device so it can't fire before the throttle is opened).
- SCCA Time Trials 2026: never named; Sport, Tuner and Max are restricted
  rulesets ("If it doesn't say you can, you can't"), and even Unlimited bans
  "Oxygen and/or nitrogen bearing additives" in the fuel. In practice: no.
- NASA's ST/TT rules PDF: blocked (403 to a plain download).
- Formula Drift: "nitrous only for the initial launch from the starting
  line or to help spool the turbo", programmed for "specific gears and at
  specific RPMs" (FD news 2019; the rulebook PDF links are dead, 404).
- Summary: club road racing and most time trial classes ban it; the top
  time attack classes (Unlimited, Pro, Open) allow it.

**How it's used on a car:**
- Armed by a switch, fired by a full-throttle switch, inside an rpm window
  (DSPORT: "don't activate unless throttle is at least 95 percent... don't
  activate below 3,500 RPM or above 7,000 RPM"); progressive controllers
  ramp it in (20-100%, 0-4.5 s, Nitrous Express); gear lockouts (Nitrous
  Outlet window switch, up to 3 gears).
- Bottle use: 0.8 lb per 10 s per 100 hp (OnAllCylinders); DSPORT: 10 lb
  bottle, 6 lb of it at full power: 40 shot 188 s, 80 shot 95 s, 160 shot
  47 s of spray.
- Pressure falls as it sprays: a 10 lb bottle at 1,000 psi "might drop
  near 800 psi after 8-to-10 seconds" on a 150 shot (DSPORT pt 2); best at
  950-1,000 psi (85-97 °F); a cold bottle (40 °F, 520 psi) flows 70% of the
  shot. A heater "should be considered a required element". Purging cools
  the bottle too. (Our Bottle Heater part already models this: no heater,
  88% of the shot.)
- Forum use on track: a time attack Z4M ran "consistent laps with
  completely stock engine" first, nitrous for the final runs; a Civic owner
  wanted it only from late 2nd / 3rd gear on the straights.
- Bottles: Nitrous Express 10 lb $305, 15 lb $376 (JEGS); NOS 10 lb
  $372-610, 15 lb $520-665 (Holley).

**Games and series with a limited boost in races:**
- IndyCar push-to-pass: about 60 hp more boost, hold a button; 15-20 s per
  push, 150-200 s a race (Fox Sports 2024); since May 2026 usable at all
  times once past the alternate start line, the time limits unchanged
  (indycar.com).
- Gran Turismo 7: nitrous is a tuning part with a gauge that runs down;
  some events ban it (Clubman Cup Plus at Goodwood: "Nitrous/Overtake:
  Prohibited"); the details (capacity, refills) are on pages that block
  plain downloads (GTPlanet, the GT7 manual): not read.
- Need for Speed: refills by driving (drifts, drafting) or by time. Not
  what we'd copy.

## Options (for the owner)
1. **Make it count** in circuit laps: your races, test laps, hired drivers'
   races. Or **leave it out** and just say so in the shop and on the
   circuit car screen (it's weight and heat on a circuit).
2. **How you spray in 3D:** an ARM button (sprays whenever you're flat out
   over the rpm window, like a real arming switch: phone-friendly), or hold
   a NOS button (push-to-pass), with the bottle on the dash either way.
3. **The bottle:** 10 lb, full at the start of each race (and each test
   lap); power fades on its last part, the heater holds it longer. An
   endurance stop swaps in a full one. Maybe a bigger bottle (15 lb) as a
   choice in the nitrous section.
4. **Which classes allow it:** all; only the top classes (like time
   attack Unlimited / Pro); or none (like club racing / SCCA).
5. **How the class rating counts it:** the full shot (like a dyno), the
   bottle's worth spread over the race, or not at all (a loophole).
6. **Hired drivers** spray it on the long straights so it lasts the race.
7. Heat and tire wear count nitrous only for the time it sprays.
- Left out unless asked: rivals with nitrous (their snapshot stays the
  same); refills by driving (arcade).

## Owner's answers (Dec 2)
- Make it count: **"Yes, make it count (Recommended)"**: it adds its power
  when sprayed, the bottle runs down, the power fades as it empties; heat
  and tire wear count only the time it sprays.
- Spraying in your races: **"ARM button (Recommended)"**.
- Classes: **"Unlimited only (Recommended)"** (bottle shut below; spec
  series never).
- Rating: **"Spread over the race (Recommended)"**.

## Plan (approved Dec 2)
1. **Where it sprays:** the Unlimited class only: the career's Unlimited
   section (Sprints, Championship, Night, Endurance, the Circuit King) and
   the open races' Unlimited GP. Every other class and the spec series:
   the bottle stays shut (the kit is weight), and the entry screen says so:
   "Nitrous isn't allowed in Club: the bottle stays shut."
2. **The ARM button** (races you drive and Drive a lap): top buttons, by
   PIT. Armed, it sprays whenever you're flat out (gas 95%+) above 3,000
   rpm, and stops when you lift, brake or shift. The dash shows the bottle
   (% left) and an N2O light (on when armed, bright while spraying). The
   Progressive Controller ramps each spray in (its ramp time); without it
   the shot comes in at once. Rewind puts the bottle back too.
3. **The bottle:** 10 lb, full at the start of each race and each Drive a
   lap session. It uses 0.8 lb per 10 s per 100 hp of the shot. Full power
   for its first 60%, then fading to 70% of the shot when nearly empty; the
   Bottle Heater keeps full power down to the last 20% (no heater: 88% of
   the shot from the start, as now).
4. **Hired drivers and your co-driver** spray where it gains the most, the
   long straights first, rationed so the bottle lasts the race. Their lap
   times (the race model) include it.
5. **Ratings:** the class limits are checked without nitrous (it's only
   allowed in Unlimited, which has no limit). An Unlimited car's rating
   counts the bottle spread over that race's laps. Run test lap (the ideal
   lap) uses a full bottle on one lap, like time attack.
6. **Your best laps:** a lap where you sprayed is marked N2O. For a class
   where the bottle is shut, your grid slot uses your best lap without it.
   (Old saves' best laps had no nitrous power, so they count as without.)
7. **Endurance:** the stop swaps in a full bottle (Unlimited endurance and
   the Circuit King); no extra time, the fuel takes longer.
8. **Heat and tire wear** count nitrous only for the share of the race it
   sprays (now: as if it sprayed all race), in the race model and the
   circuit car screen's "runs hot" note.
9. **Texts:** the nitrous parts' shop text ("On circuits: Unlimited only;
   tap ARM in a race"), the entry-screen note, the circuit car screen, the
   Guide (nitrous and the circuit driving topic).

10. **A 15 lb bottle** ($376, Nitrous Express 15 lb, JEGS): a new choice
   in the Power Adders section beside the Bottle Heater, only with a
   nitrous kit ("Nitrous Bottle": 10 lb, comes with the kit / 15 lb).
   Lasts 50% longer; about 4 kg more full (33.5 lb full vs ~25 lb). On the
   strip too: its weight, and it loses about a third less pressure per
   pass (DSPORT: after a 150 shot ~800 psi in a 10 lb bottle, ~850 in a
   15 lb), so it runs more rounds before a swap.

Left out: rivals with nitrous (their snapshot stays identical); refills by
driving.
Saves: the N2O mark on best laps; the bottle part (old saves: 10 lb).
Rivals: unchanged.

## Owner's approval (Dec 2)
- Part 1, all: "ARM button + dash", "Bottle runs down and fades", "Hired
  drivers ration it", "Endurance swaps the bottle".
- Part 2, all: "Ratings", "N2O best laps", "Heat and tire wear", "Texts".
- 15 lb bottle: **"Add it ($376)"**; on the strip too: **"Yes, on both
  (Recommended)"**.
- Source for the weights: americanmuscle / extremeterrain NX 15 lb listing
  "18.5 LBS Empty, 33.5 LBS Full"; NX 11100 10 lb 15.4 lb (tacticalsurplususa).

## Build notes (Dec 2, rough version)
- **The numbers:** `DR.CNOS` (circuit.js): where it opens (classes `O`
  and `unl`, never a spec race), the 10 lb bottle, use 0.0008 lb/s per
  rated hp, full power for 60% (heater: 80%) fading to 70%, sprays at gas
  95%+ above 3,000 rpm, rationing 1.25x as effective, average power 0.95
  over a bottle (race model), the 15 lb bottle's pressure drop 0.67x on
  the strip. `DR.cnosPower(lbFrac, heater)`.
- **Lap model** (`DR.lapSim`, `drv.nos`): sprays at every full-throttle
  point above the rpm; returns `nosT` (s sprayed) and `nosLb` (lb a lap).
  Mustang '89 with a 150 shot at Pixel: −3.0 s a lap, 65 s of spraying,
  7.8 lb a lap (a 10 lb bottle: 1.3 laps; 15 lb: 1.9).
- **3D** (`drive.js` `D.nosSetup`, `D.step`): the shot's power at the
  wheels while armed and flat out; the Progressive Controller's ramp; the
  bottle in `run.st` (rewind restores it). Checked against the lap model:
  driven flat out on the nitrous lap's speeds, −3.35 s a lap (model −2.97);
  it used 4.9 lb a lap (a real driver isn't at 95% gas everywhere; the
  race model's 7.8 is the cautious side).
- **Races** (`drive3d.js`): a full bottle at every (re)start where the
  race is open (`race.nos`, set by `T.enter`) and in every Drive a lap;
  ARM by PIT (N on a keyboard); the dash shows "N2O 85%" (blue armed,
  bright spraying); "The nitrous bottle's empty"; the endurance stop swaps
  in a full one. Your co-driver doesn't spray in 3D: their car is scaled
  to their planned laps, which already include rationed nitrous.
- **Race model** (`team.js`): `T.nosOpen(cls, ev)`, `T.nosGain(inst,
  tid)` (cached), `T.nosRace(inst, tid, laps, bottles)`: your cars' (and
  your hired drivers') planned laps gain the rationed share (a 150 shot
  over a 12-lap Unlimited GP at Pixel: −0.38 s a lap; 36 laps with the
  stop's second bottle: −0.25); heat and tire wear count nitrous for the
  share of the race it sprays (shut classes: none; before: all of it).
- **Best laps** (Drive a lap): a lap that sprayed is marked N2O (record
  `nos`), and the best lap without it is kept (`clean`); `D.bestDriven(
  inst, track, clean)`; the grid in a shut class uses the clean lap; the
  HUD's LAST/BEST rows, the test tab and Where you stand show N2O. Old
  records have no `nos`: clean.
- **Screens:** the entry screen's car rows show "rating 1:47.25 • N2O
  1:46.87" where it's open; a note: "Nitrous is allowed here. Tap ARM..."
  or "Nitrous isn't allowed in Club Cup: the bottle stays shut."; the test
  lap card's WITH N2O line (a full bottle, one lap); the circuit car
  screen's cooling note counts the spray share; each kit's shop text says
  "On a circuit: allowed only in the Unlimited races, where you tap ARM";
  the Guide (Nitrous; drive-yourself).
- **The 15 lb bottle:** `C.nosbottle` (Power Adders, after the Bottle
  Heater; only with a kit): 10 lb (stock) or 15 lb ($376, +4 kg);
  `S.nosLb`, `S.nosHeater`; fitting time, pit room, "needs a nitrous kit"
  as the heater. Strip: the pressure drop per pass x0.67 (`game.js`,
  `ladder.js`).
- **Rough-version differences from the plan (follow-ups):** (1) Run test
  lap stays without nitrous (its records are the car's rating reference);
  a WITH N2O line shows the full-bottle lap instead. (2) The pit's spare
  bottles stay "10 lb" for a car with the 15 lb bottle. (3) The race
  model's rationing is a fixed factor (1.25), not a per-straight plan.
  (4) The 3D drive's spray time per lap is lower than the model's (a
  driver lifts), so the model's bottle estimate is cautious.
- **Tested:** the lap model and 3D numbers (scratchpad nos2/n1.js); a
  browser run (nos2/web60.js): spec, open/shut, planning, entry screens,
  Drive a lap with ARM (the bottle drains; an N2O best and a clean best
  saved), ARM only in the open race, the shop's 15 lb bottle; rivals'
  snapshot identical.

## Sources
- globaltimeattack.com/rules/unlimited/ , /street/ , /enthusiast/
- cdn.worldtimeattack.com/2022/03/08104747/WTACOpenClass2022_REGS.pdf
- austimeattack.com.au/wp-content/uploads/2026/03/ATAProRegs2026.pdf ,
  ATAOpenRegs2026.pdf
- timeattack.co.uk/wp-content/uploads/2025/04/2025TimeAttack_Championship_RegulationsFINAL.pdf
- scca.com/wp-content/uploads/2026/06/TT-Rules_v102726.pdf
- news.formulad.com/2019/fd-news/10-car-mods-used-for-professional-drifting/
- dsportmag.com/the-tech/tech-series-nitrous-basics-and-beyond-pt-1/ , pt-2/
- onallcylinders.com/2025/10/17/fundamentals-of-nitrous-oxide-systems-for-your-performance-engine/
- nitrousexpress.com/blog/progressive-nitrous-controllers/
- support.haltech.com (nitrous controller: throttle-position gate)
- foxsports.com/stories/motor/indycar-push-to-pass-rule-2024-controversy ;
  indycar.com/news/2026/05/05-05-p2p
- jegs.com (Nitrous Express 744-11100, 744-11150); holley.com bottles
- bimmerfest.com/threads/time-attack-nitrous-z4m.493123/ ;
  8thcivic.com/threads/id-like-to-add-some-nitrous-oxide-for-the-circuit-track.261453/
- Blocked (not read): GTPlanet, gamerjournalist, strategywiki (403 to
  plain curl), Holley support (403), NASA rules on S3 (403), Formula Drift
  rulebook PDFs (404).
