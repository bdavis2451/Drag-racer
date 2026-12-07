# Boost creep and wastegate springs (audit, Dec 6)

Status: **approved Dec 6, building:** (1) block the intercooler on a draw-through (fitting the kit sends it to the shelf; the slot says why); (2) the external gates' spring a choice in Setup (5 / 7 / 10 / 14 / 18 psi, free); (3) a truer creep (the turbo's size for the engine, the target). Was: audit done, waiting on the owner's picks. From the owner's play
(Dec 6): the boosted Monte (305, T3/T4, Draw-Through Kit) can't run 7 psi:
"either 10 without creep or 11 with". And: "we should make it so you cant
run an intercooler on a draw through maybe?"

## What the game does now (`physics.js` ~620-650, `parts.js` C.wastegate)
- The gates: Internal 7 psi spring (creep 1), Stiffer Actuator Spring 10
  psi (creep 1), Manual Boost Controller (7 psi spring, up to 14; creep 1),
  Ported Gate + 10 psi Spring + Controller (creep 0.5), **External Wastegate
  + Manual Controller (10 psi spring, no creep)**, **Dual Gates + Electronic
  (10 psi spring, no creep)**. The spring is the least boost a gate runs.
- So **no creep-free setup goes below 10 psi**. The owner's 7 psi is only
  on an internal gate, which creeps.
- Creep = gate factor x clamp((litres x redline/1000 - 8) / 10, 0, 1) x 4
  psi, near redline. It saturates at 4 psi for about 3 L and up (a 305 at
  5600: 4 psi; 7 + 4 = the owner's 11). It doesn't look at the turbo's size
  for the engine, the boost target or the downpipe.
- Already right: a ported internal gate halves it, an external gate stops
  it; past the knock limit the pulled timing adds up to 1 psi (hot exhaust:
  real, "retarded ignition timing acts like anti-lag").

## Research
- Creep: the wastegate can't bypass enough exhaust round the turbine, so
  boost climbs past the target at high rpm; internal flapper gates are the
  usual weak point; the fixes are porting the gate, a bigger turbine
  housing, or an external gate; it's mostly a mismatched turbo / gate /
  engine combination; a restrictive downpipe right after the turbo can cause
  it. ([Wikipedia: Wastegate][wg], [COBB][cobb], [EngineerFix][ef],
  [HybridZ][hz])
- External gate springs swap: Tial's 38 mm gate takes springs from about
  3.6 to 23 psi (0.25-1.6 bar), e.g. 0.5 bar = 7.25 psi, 0.7 bar = 10.15
  psi; the spring is the base boost, the turbo shifts it a little.
  ([JEGS: Tial springs][jsp], [JEGS: F38 0.5 bar][j05], [JEGS: F38 0.7 bar][j07])

## Proposals (to ask)
1. **The intercooler on a draw-through:** it can't go on with the kit
   (fitting the kit sends an intercooler to the shelf; the intercooler
   slot says why), or leave it allowed (does nothing, marked).
2. **External gate springs as a choice:** Setup > Engine: Wastegate spring
   5 / 7 / 10 / 14 / 18 psi on the external gates (free to swap, like real
   springs); the controller works from the spring up (manual: up to twice
   it; electronic: to the turbo's limit).
3. **A truer creep:** creep grows with how small the turbo is for the
   engine (its flow against the engine's air at redline) and with a low
   target (more exhaust to bypass), still halved by a ported gate and gone
   with an external one. Numbers checked against the cars' turbo builds.

## Build notes (Dec 6)
- `parts.js`: `DR.WG_SPRINGS` = 5 / 7 / 10 / 14 / 18; the external gates
  (`wg1`, `wg2`) carry `ext: true`, their lines say the spring is yours.
- `physics.js`: the gate block reads `inst.tune.wgSpring` (an index) on an
  external gate (`S.wgExt`); the setting `wgSpring` in Setup > Engine
  (shown on an external gate; 10 psi to start, `tuneDefaults`). Creep:
  `S.creepBase` = gate factor x clamp((litres x redline/1000 / (turbo
  flow hp / 30) - 0.8) x 3, 0, 6), then at the target: x clamp(10 /
  target, 0.6, 1.5), at most 8 psi. Examples (internal gate): the Fox's
  5.0 with the 5057 6.5 psi at 7 psi, 3.5 at 14; with a 7685 none; a 1.8
  with the 5057 1.5; the old model gave 4 / 4 / 3. Rivals use their own
  gate model: the snapshot is identical. The "?" and the parts list say it.
- `game.js`: the intercooler comes off to the shelf when a draw-through
  goes on (`setPart`; the install's message says so), can't be fitted with
  it (`partFitIssue`), and an old save with both gets it on the shelf once
  (`dtIcV1`).
- `tuner.js`: on an external gate, a target below the spring takes the
  stiffest spring under it.
- Guide: the creep and spring line. Test: `tools/tests/refine/boost.js`.
- **Fix (Dec 7, owner's report: "my 14 psi spring ... wont budge from
  10psi"):** a spring stiffer than the system takes (the turbo's limit, a
  carb's: the draw-through's 10 psi) held the gate shut past the cap and
  left a 10-10 boost range. Now `S.wgMaxI` (physics.js) stops the springs
  at the stiffest that fits (the draw-through: 10 psi), a stiffer pick runs
  as that one, Setup's spring row says why (`S.wgCapWhy`), the boost "?"
  says 5 to N psi. EFI turbo cars keep all five. Test: boost.js (dt14).

[wg]: https://en.wikipedia.org/wiki/Wastegate
[cobb]: https://www.cobbtuning.com/subaru-tuning-a-quick-look-into-boost-creep/
[ef]: https://engineerfix.com/what-is-boost-creep-and-how-do-you-fix-it/
[hz]: https://forums.hybridz.org/topic/42941-any-ideas-on-how-to-manage-boost-creep/
[jsp]: https://www.jegs.com/i/tial-sport-768-001838-wastegate-spring-fits-f38-f40-f41-v44-f46-v60-wastegate
[j05]: https://www.jegs.com/i/tial-sport-768-002888-f38-38mm-wastegate-1-50-od-inlet-outlet-flange
[j07]: https://www.jegs.com/i/tial-sport-768-002899-f38-38mm-wastegate-1-50-od-inlet-outlet-flange
