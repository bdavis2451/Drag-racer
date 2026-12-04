# Rev limits on carbureted engines

Status: **built Dec 4** (owner picked options 1, 2 and 3; found in a
playthrough with the Monte Carlo SS and its 305).

## The owner (Dec 4)
"Our carb engines don't seem to have a way to change the rev limit, no ECU
options, which makes sense factory, but I believe people often add
adjustable rev boxes, and they have a hard rev limit from factory, which I
don't think is realistic, unless they have a rev box or came from the
factory with that."

## What the game does now (`physics.js` ~line 540)
- A carbureted engine has no ECU slot (Fuel & Spark shows the carb,
  ignition, fuel pump, fuel type, logger; the ECU appears only with the
  Multiport EFI manifold).
- Its limiter is `S.red = e.red`, the factory redline, and it's a **hard
  limiter**: the 305 stops at 5,200 rpm.
- **An adjustable limiter already exists, hidden:** with the **CDI Ignition
  Box** (ig2, $900) or the Race Ignition (ig3), `S.revAdj` is set and the
  tuner's Rev Limiter row opens (up to the engine's safe limit + 800). The
  tuner's locked row says so ("on a carbureted engine a CDI ignition box"),
  but the shop's CDI box text only says "Lights about 20 psi more boost and
  300 hp more nitrous". Nothing tells a player in the shop.
- Past the valvetrain's limit (`S.vtLimit`: factory redline + 400 rpm + the
  valvetrain parts) the valves float; past the bottom end's the engine may
  let go. The tuner warns when the limiter is set past either.

The carbureted engines: the Beetle's 1.6 flat-4 (Solex, red 5,000), the
283 (Rochester 2GC, 5,500), the 305 (Quadrajet E4ME, 5,200), the 350
(Quadrajet, 5,800), the 426 Street Hemi (twin AFBs, 6,000), the 454 LS6
(Holley 780, 6,000), the 572 (Dominator, 6,800).

## The real world
- **A stock GM HEI ignition has no rev limiter**: rev limiting on an HEI
  is an add-on (MSD's HEI module with a built-in limiter, MSD's Digital
  Soft Touch HEI rev limiter, 3,000-9,900 rpm, plugs into the distributor;
  Davis Unified Ignition's limiter drops spark a cylinder at a time). The
  same goes for points and the Ford and Mopar factory electronic
  ignitions of the era. A carbureted V8 from the factory simply revs until
  it runs out of breath and the valves float (springs can't keep the
  lifters on the cam), which bends valves or worse if held there.
- **The Monte SS's L69 305** (1983-88, Computer Command Control E4ME
  Quadrajet with an ECM): no documented factory rev limit found. A C4
  Corvette ECM of the era is reported to have a fuel cut at 12,500 rpm,
  i.e. none in practice (a forum report, not verified for the Monte).
  Aftermarket limiters are listed for it.
- **Rev boxes people add:** MSD Soft Touch Rev Control (8728, for points
  and inductive ignitions; plug-in rpm modules, 3,000-8,000 in the box; no
  module, no limit), the MSD 6AL family of CD ignition boxes (the Digital
  6AL-2 has a built-in two-step rev limiter set with rotary dials), and
  HEI modules with a limiter built in.
- **The Beetle did have one from the factory**: Bosch rev-limiting
  distributor rotors (a centrifugal weight in the rotor cuts the spark),
  sold for 1968-79 Beetles and Buses at 5,400 rpm (VW part 071905225A) and
  in 5,800 / 6,500 / 6,800 / 7,100 rpm versions. They work only with
  points ignition.

So: the 305 (and the 283, 350, Hemi, 454, 572) shouldn't stop dead at a
factory number; the Beetle's limit is realistic.

## Options for the owner
1. **No limiter on a stock carbureted V8:** it revs past the factory
   redline until the valves float (power falls away sharply past
   `S.vtLimit`); holding it there risks the valvetrain (a missed shift, a
   long burnout). The shift light and the tuner's shift point keep you
   honest. The Beetle keeps its factory rotor limit.
2. **A rev limiter as a part in Fuel & Spark** (where it lives on a real
   car, next to the ignition): an "Adjustable Rev Limiter" (an MSD Soft
   Touch style box, about $200) that works with the stock or Hot Coils
   ignition and opens the tuner's Rev Limiter row. The CDI box and the
   Race Ignition keep theirs built in.
3. **Say it in the shop:** the CDI box's text adds "a built-in adjustable
   rev limiter" (a text fix either way).
4. Rivals: their carbureted cars are built with fixed parts (`inst.ai`);
   whatever the player gets, the rival snapshot must stay identical (the
   change applies to `!ai`, or rivals keep `S.red = e.red`).

Open questions: which of 1-3; a price and level for the box in 2; does a
no-limiter engine need a "valves floated" warning on the timeslip (the
data logger already names "hit the limiter").

## Build notes (Dec 4)
- `physics.js`: `S.noLimiter` (a carb, no EFI conversion, no rev box, not
  the Beetle's `revRotor`): the limit is `max(factory redline, S.mech)`,
  where the valves float or the bottom end says stop (the 305: 5,200 ->
  5,600; the 283/350 Nova 5,800 -> 6,200; the LS6 and Hemi 6,000 -> 6,400).
  `S.revAdj` also with the box (`revlim: rl1`): the tuner's Rev Limiter
  row, its default the safe limit (mech - 200: the 305 at 5,400 until
  tuned). Rivals (`inst.ai`) keep the factory redline: the snapshot is
  identical.
- `parts.js`: `C.revlim` (No Rev Limiter / Adjustable Rev Limiter $200,
  no level), in Fuel & Spark after Ignition, carb engines only (not after
  a TBI or port EFI conversion), engine-bound like the ignition; the
  Beetle's stock option reads Factory Rev-Limiting Rotor. The CDI box and
  the Race Ignition say they have a limiter built in. An icon (a dial).
- Texts: the tuner's locked row, the Guide's carb topic and a Valve float
  glossary entry, the logbook ("Floated the valves in 2nd" on a car with
  no limiter); install time 1 hour (calendar.js).
- Test: `tools/tests/refine/carb.js`.

## Sources
- MSD Digital Soft Touch HEI rev limiter (3,000-9,900 rpm): jegs.com/i/msd-ignition-121-8727ct-digital-soft-touch-hei-rev-limiter-for-gm-hei-distributor-v8-engines-red
- MSD HEI module with rev limiter 83647: summitracing.com/parts/msd-83647
- DUI rev limiter for HEI (drops spark a cylinder at a time; lists 1970-88 Monte Carlo): opgi.com/ignition-electrical/ignition-components/rev-limiter-dui-all-dui-hei-distributors-CH33810.html
- Engine Labs, limiting revs with an HEI unit: enginelabs.com/?p=6400
- MSD 8728 Soft Touch Rev Control: msdignition.com/products/8728 ; install sheet images.carid.com/msd/items/pdf/8728-frm28768-installation-instructions.pdf (inductive only; no module, no limit)
- MSD Digital 6AL-2 (built-in 2-step rev limiter, rotary dials): jegs.com/i/MSD-Ignition/121/6421/10002/-1
- Monte Carlo SS FAQ (L69 HO 305, E4ME CCC Quadrajet, ECM): montecarloss.com/ss-faq-1/
- C4 Corvette ECM rev limiter thread: corvetteforum.com/forums/c4-tech-performance/821384-does-an-85-ecm-have-a-rev-limiter.html
- Bosch/VW rev-limiting rotors: heritagepartscentre.com/us/071905225a-rotor-arm-5400-rpm-limit.html ; jbugs.com/product/98-9606.html ; mamotorworks.com/vw/product/1971-1979-volkswagen-6500-rpm-limiting-distributor-rotor-48474
- Valve float: en.wikipedia.org/wiki/Valve_float
