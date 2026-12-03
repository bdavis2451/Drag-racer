# Drag and circuit parts in the shop

**Status (Dec 3):** first conversation. The owner asked: "How do we feel
about adding a tab to select between circuit and drag parts for applicable
parts, suspension, tires etc?" Nothing decided; no code.

## What the game has now
- Every part option is tagged drag, circuit or shared (`DR.PART_DISC` in
  `parts.js`); the tag decides which career opens it (drag wins open drag
  and shared parts, circuit wins circuit and shared ones) and the lock tag
  ("Sport-level circuit part").
- The shop shows a slot's options in one row (Street to Pro Mod), all
  kinds together.
- **A car has one set of parts.** The circuit uses the same parts as the
  strip; only the tune differs (the circuit tune, `inst.ctune`, from a test
  day). Drag radials fitted for the strip stay on for the circuit races.
- Slots that sell both drag and circuit options: drive tires, front tires,
  springs, shocks, brakes, transmission. Mostly-shared slots with a drag
  extra or two: nitrous (the big shots), gears, clutch, diff (spool), rear
  end, wheels, fuel (methanol), safety, weight, chassis. Whole slots of one
  kind: drag (converter, transbrake, launch control, nitrous controller,
  bottle heater, wheelie bars, drag rear suspension), circuit (anti-roll
  bars, aero, race cooling, dry sump).

## Two ways to read it
1. **A filter in the shop:** in a slot with both kinds, a small All / Drag
   / Circuit switch above For Sale (shared parts show under both). The
   screen only; saves, physics and rivals untouched.
2. **Two setups per car:** a drag set and a circuit set of the parts people
   really swap between a drag night and a track day (wheels and tires for
   sure; maybe brakes and springs/shocks), the right set used by each kind
   of race, like the circuit tune. Real racers do this (a second set of
   wheels with drag radials or track tires). Bigger: owning both sets, the
   race code picking the set, the circuit rating, class limits, the pit's
   swaps, the tuner, saves.

## Claude's take (to discuss)
- (1) is quick and tidies the busiest slots (tires, suspension); low risk.
- (2) fixes a real problem the filter doesn't: today a car set up for the
  strip races the circuit on drag radials. Worth it if the owner wants
  cars to do both careers well; keep it to wheels and tires first.
- Both can go together: the filter now, the second set later.

## Open questions
- Which reading did the owner mean (a filter, two setups, or both)?
