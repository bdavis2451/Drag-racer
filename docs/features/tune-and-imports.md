# The tune and the bolt-ons; the import engines (Dec 12: research and plan; no code)

## Status
**Shipped Dec 12** (de57548, with the Hot Lap test fix 6ec33e6; CI green).
Round 2 of the parts check (`v8-parts-check.md`: the V8s shipped first).

## The owner's words (Dec 12)
"Go ahead with all 3 [imports] as long as they are truly realistic. Lets
keep in mind usually a tune doesnt net as much without bolt ons, things
like that."

## The game today (measured, scratchpad `ls3/tune2.js`, `ls3/inter.js`, `ls3/imp2.js`)
- **The tune** (Street Tune Flash) on a stock car: V8s +2-4%, the imports
  +0.6%.
- **No link between the tune and the bolt-ons:** the tune adds the same on
  a stock car as on one with long tubes, a cat-back and a cold air intake.
  The bolt-ons give their full gain on the stock tune.
- **The imports' tuned gains are far under the real ones** (bolt-ons + tune:
  S2000 +2.8%, Integra Type R +3.5%, M3 +2.8%).

## Real dyno tests
**The tune and the bolt-ons:**
- **Coyote (2021 Mustang GT, Ford Muscle):** tune alone +15 hp; tune +
  cold air +24. A cold air intake on the stock tune: about +5.
- **Coyote (F-150, More Power Tuning):** stock 301 hp; tune 335; tune +
  JLT intake 344 (the intake's bigger air meter won't run without a tune).
- **LS1 (Hot Rod, relayed on LS1Tech):** long tubes on the stock tune +11
  hp; with a tune about +21.
- **S54 (E46 M3, Right Foot Down, 22RPD):** headers on the stock tune
  +10-15 whp; with a tune up to +35. With headers on, the tune picks up
  +25 whp (22RPD).
- **B18C (Trinituner, stock ECU):** header and exhaust +10 hp on average in
  VTEC.
- **S2000 (StageUp guide):** "without a proper tune, bolt-ons show minimal
  gains."
- **Camaro5 (LS3):** long tubes untuned "a few hp"; owners say a tune is a
  must.
- **Takeaway:** on the stock tune the bolt-ons give roughly half to
  two-thirds of their gain; the tune unlocks the rest. So a tune nets about
  twice as much on a car with bolt-ons as on a stock one.

**The imports** (percent over stock, same dyno):

| Engine | Tune alone | Bolt-ons + tune | + cams, heads | Full NA build |
| --- | --- | --- | --- | --- |
| S2000 F20C | ~+5% | +12-18% | ~+20-25% | ~+25% (2.0 L) |
| Integra Type R B18C | small | +15-20% | ~+24% (race car, 204 whp) | ~+30% |
| M3 S54 | ~+7% | +12-20% | +32% (cams) | ~+35% |

These are high-output engines from the factory: a street combo gets most of
what they have left.

## The plan
### 1. Bolt-ons on the stock tune (every engine, your cars only)
- **On the stock ECU:** the breathing bolt-ons give **about two-thirds** of
  their gain. That covers the air filter or cold air, intake manifold,
  throttle body, headers, exhaust, heads, and on a turbo car the turbo
  manifold and downpipe.
- **A tune** (Street Tune Flash, Standalone or Race ECU) gets the full gain.
- **What it changes:**

| Car | Tune alone | Bolt-ons, stock tune | Bolt-ons + tune | The tune adds on bolt-ons |
| --- | --- | --- | --- | --- |
| Camaro SS (LS3) | +2.7% | +6.5% (was +9.6%) | +12.6% (same) | +5.7% (was +2.7%) |
| Mustang GT (Coyote) | +2.2% | +5.5% (was +8.2%) | +10.5% (same) | +4.7% (was +2.1%) |
| C5 Corvette (LS1) | +3.6% | +8.7% (was +13.1%) | +16.7% (same) | +7.3% (was +3.2%) |

(Bolt-ons: long tubes, cat-back, cold air.)

- **Unchanged:**
  - **Carbureted engines:** jetting the carb is their tune.
  - **Cams:** they keep their own rule (Stage 1 half, Stage 2 up won't run
    untuned).
  - **The OEM+ factory parts:** factory-calibrated, so full gain.
  - **The Performance Chip:** still not a tune. It keeps its own small gain
    and doesn't unlock the bolt-ons.
  - **Packages:** the Fuel package already brings a tune.
- **Rivals:** unchanged (their builds always count as tuned). The rival
  snapshot stays identical for this part.
- **Screens:**
  - the garage's TUNE line: "Stock ECU: bolt-ons about 2/3 (a tune gets
    the rest)";
  - the ECU section and Street Tune Flash text: it gets the full gain from
    the bolt-ons;
  - a line in the Guide (tune topic).
- **Old saves:** a car with bolt-ons and no tune loses some power (an LS1
  Corvette with intake, long tubes and cat-back: about -4%). It comes back
  with a tune. Its rating may drop a little.

### 2. The import engines (the factor and the ceiling)

| Engine | Factor | Ceiling | Tune | Bolt-ons + tune | Street combo | Full NA |
| --- | --- | --- | --- | --- | --- | --- |
| S2000 F20C | 1 → 3.5 | +20% → +25% | +2.6% | +12% (+16% with pipes, ram air) | +25% | 300 hp (was 288) |
| Integra B18C | 1 → 3.5 | +25% → +30% | +3.1% | +15% (+19%) | +30% | 253 hp (was 243) |
| M3 S54 | 1 → 3 | +20% → +35% | +3.1% | +15% (+19%) | +35% | 450 hp (was 400) |

- The street combo here is ported heads and Stage 2 cams with the bolt-ons.
  It reaches each engine's full NA ceiling. That's realistic for these
  engines: the race heads and cams then add little on an NA build.
- **Rivals keep their times:** the rival tool rebuilds the ones on these
  engines with parts from their level. The snapshot is re-baselined only for
  them.

**Left out:**
- **The tune alone on the S2000 and M3** stays smaller than real (+2.6-3.1%
  vs about +5-7%; BMW's and Honda's US tunes are conservative). A
  per-engine tune gain would be a new rule; it can be a follow-up.
- **Every other engine's factor:** a later round if wanted.

## Questions for the owner
1. **Bolt-ons on the stock tune:**
   - about two-thirds of their gain (recommended, the B18C and S54 tests);
   - about half (the LS1 test);
   - leave as today (full gain).
2. **The imports:** the measured fits above (recommended), or the earlier
   plan (factor 2, ceilings unchanged)?

## Owner's answers (Dec 12)
- **Bolt-ons on the stock tune: about two-thirds** of their gain.
- **The imports: the fits to the real tests** (S2000 3.5 / +25%, Integra
  3.5 / +30%, M3 3 / +35%).
- (Owner, same day: "Go ahead with both next", this and Ray's builds, in
  my order: this first, so Ray's cars are built on the final physics.)

## Build notes (Dec 12)
- **Physics** (`physics.js`): `DR.BOLT_UNTUNED = 2 / 3`; in `DR.buildSpec`
  the bolt-ons' breathing (air filter, intake, throttle body, exhaust,
  headers, heads, turbo manifold, downpipe) counts `DR.BOLT_UNTUNED` of
  itself when not `tuned`; the ECU's own `bw` and the cams (their own camK)
  as before. Same sum order as before, so tuned builds are bit-identical.
  `S.boltsUntuned` for the screens.
- **The Circuit King** (`cendur.js` `kingInst`): `proTune: true` (a rival's
  own car on a proper tune; physics treats it as tuned), so his lap is
  unchanged (without it his 911 lost 3 hp). Won cars already get a flash
  (`G.raceReady`).
- **Spec series:** the rental and the field both come from the reference
  build (`CLD.refInst`), so they move together; the spec allows no ECU, so a
  car built to spec is untuned too.
- **The street start** (`streetstart.js`): night 2's field is fit to your
  car with "a few bolt-ons" (`SS.BOLTONS` = 0.08 s in the eighth). On the
  stock ECU they're worth about two-thirds of that now, so you sit about
  0.03 s slower than it assumes. The "about even" racer stays a little
  behind you. Left as is; the flash opens with the bolt-ons.
- **Engines** (`data.js`): `i4_20hi` bg 1.25 rk 3.5, `i4_18` bg 1.3 rk 3.5,
  `i6_32` bg 1.35 rk 3.
- **Screens:**
  - the dyno screen's TUNE line reads "Stock ECU: bolt-ons at 2/3" in the
    accent color;
  - the part window adds a note on a bolt-on (`BOLT_CATS` in `garage.js`)
    on the stock ECU;
  - the chip and Street Tune Flash texts;
  - the Guide (fuel topic, ECU glossary line).
- **Rivals:** `rivals.js check`: 9 off (Mo Torr and Deacon's Integras, Lenny's
  S2000); `fix` rebuilt all 9 (within 0.03 s); check 636 builds: 0 off, 0
  over level. Snapshot: 12 lines moved, the raced ones by at most 0.0225 s;
  the two unraced template builds RIVAL_SET 4.3 / 4.9 (an S54-swapped GT-R
  on a big turbo) 0.37 s quicker. Re-baselined.
- **Test:** `tools/tests/refine/tunebolt.js` (in `run_quick.sh` and
  `run_all.sh`) covers:
  - the 2/3 ratio on 8 engines, including a turbo car;
  - carb engines and rival builds at full gain;
  - the chip; Stage 1 cam half; an OEM+ part unchanged;
  - the King unchanged;
  - the import fits;
  - the part window and the dyno line.
  Passes.

## Research limits
These sites block scripts, so I worked from search summaries: S2KI,
Trinituner, Club Integra, G8Nation and Ford Muscle. The plan rests on the
pages I could read: More Power Tuning, 22RPD, Right Foot Down, StageUp,
Camaro5 and ThreePiece.

## Sources
- More Power Tuning, JLT intake on a 5.0 F-150: https://morepowertuning.com/jlt-cai-f150-11-14-5.0-coyote
- Ford Muscle, 2021 Mustang GT intake and tune: https://www.fordmuscle.com/tech-stories/dyno-testing/we-dyno-test-a-cold-air-intake-and-tune-on-a-2021-mustang-gt/ (blocked; search summary)
- LS1Tech, gains from long tubes (Hot Rod's test relayed): https://ls1tech.com/forums/generation-iii-external-engine/729554-gain-longtubes.html (blocked; search summary)
- Camaro5, headers without a tune: https://www.camaro5.com/forums/showthread.php?t=559022
- 22RPD, S54 airbox and Stage 2 tune: https://22rpd.com/blog/s54-turner-motorsport-airbox-on-the-dyno
- Right Foot Down, a tuner's guide to the E46 M3: https://rightfootdown.com/opinions/a-tuners-guide-to-the-e46-m3-engine/
- ThreePiece, E46 M3 build guide: https://www.threepiece.us/blog/e46-m3-build-guide-s54-mod-order-that-actually-works/
- StageUp, S2000 power guide: https://stageup.build/learn/s2000-power-guide
- Trinituner, B18C header test: https://www.trinituner.com/v4/forums/viewtopic.php?t=232422 (blocked; search summary)
- S2KI threads (header, FlashPro, BC2 cams, ITBs; blocked; search summaries)
- IPG, World Challenge Integra Type R (204 whp, Tuner 2 cams, 11.5:1): https://ipgparts.com/blogs/blog/ex-world-challenge-integra-type-r-race-car-for-sale
