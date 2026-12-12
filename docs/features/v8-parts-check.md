# The LS3 / L99, LS7 and Coyote parts check (Dec 12: research and plan; no code)

## Status
**Shipped Dec 12** (LS3 / L99, LS7, Coyote). The imports and the tune's
link to the bolt-ons went on to round 2: `tune-and-imports.md`.

## The owner's words
Dec 9 (BACKLOG, "maybe"): the same realism check as the LS1's for the LS3 /
L99 and other engines whose generic part gains look low. Dec 12: "Go ahead
with both next" (this and the early big build).

## The game today (measured Dec 12, scratchpad `ls3/survey.js`, `ls3/rk.js`)
**The street combo:** long tubes, cat-back, cold air, ported heads, a
Stage 2 cam, with a tune, injectors and pump so fuel isn't the limit.
Every engine's gain with it:
- **LS1 (since its fix, Dec 9):** +43% on the C5, +60% on the Z28 (its
  restrictive factory exhaust and airbox).
- **Old small-blocks (283, 305, 350, 302):** +42-51%.
- **Big blocks:** +35%.
- **LS3 as the Camaro SS's L99:** +23% (bolt-ons alone +5%).
- **LS7:** +11% (bolt-ons +3%).
- **Coyote:** +11% (bolt-ons +3%).
- **Viper V10 and Hellcat** +9% (the Hellcat's real lever is its blower),
  **Lamborghini V12** +4%.
- **S2000, M3 S54, Integra B18C:** +7-9%.
(A first pass read the Viper, V12 and Hellcat as 0%: my probe's injectors
flowed only ~600 hp. With bigger ones they gain as listed.)

## Real dyno reports (forum dyno sheets; no clean magazine back-to-back found)
- **LS3** (stock ~375 rwhp):
  - long tubes, intake and tune +40-47 rwhp (+11-12%);
  - a cam with headers +60-65 rwhp;
  - L99 cam swaps with the AFM delete +60-100 rwhp;
  - cam and bolt-on cars 460-500 rwhp.
  - Street combo about **+35-40%**.
- **LS7** (C6 Z06, stock ~430 rwhp):
  - headers +27 rwhp (+6%);
  - a cam alone +65 rwhp (+15%);
  - cam, headers, intake and tune 545 rwhp (+27%);
  - cams with ported heads 535-560.
  - About **+30%**.
- **Coyote:**
  - intake, long tubes, cat-back and tune +50-70 rwhp (+13-17%);
  - cams about +50 more.
  - About **+28%**.
- **Same pattern as the LS1:** these engines answer street parts about
  twice as strongly as the game's generic gains give them.

## The plan
**The same fix as the LS1's** ("chase realism", owner Dec 9): the per-engine
"responds to parts" factor (`rk`), the full-build ceilings unchanged.

| Engine | Factor | Bolt-ons | Street combo | Full NA build |
| --- | --- | --- | --- | --- |
| LS3 / L99 | 2.0 | +10% (real +11-12%) | +39% (real ~+35-40%) | 612 hp (was 596) |
| LS7 | 2.5 | +8% (real ~+8-10%) | +27% (real ~+30%) | 657 hp (was 644) |
| Coyote | 2.5 | +8% (real +13-17%) | +27% (real ~+28%) | 598 hp (was 587) |

**Rivals keep their times** (owner, Dec 9): the rival tool rebuilds the
ones on these engines (and swaps to them) to the times they ran, with parts
from their level. The rivals snapshot is re-baselined only for them.

**Unchanged:**
- stock cars and their circuit laps;
- the factory (OEM+) parts' fixed gains;
- every other engine;
- prices.

**Left out for now:**
- **The S2000 / Integra / M3 engines** (a gap is likely but smaller, and
  the dyno data is thinner): a later round if wanted.
- **The Viper and V12** (close enough).
- **The Coyote's bolt-ons** stay a bit under the real +13-17%: the factor
  moves every part together, and the combo matches.

## Questions for the owner
1. Which engines: LS3 / L99, LS7, Coyote (all recommended)?
2. The import engines (S2000, Integra, M3): research them next, or leave?

## Owner's answers (Dec 12)
- **All three engines:** LS3 / L99 (factor 2.0), LS7 (2.5), Coyote (2.5).
- **The import engines: research them next.**

## The imports (research Dec 12)
**Real dyno reports** (forum dyno sheets, MotoIQ's project E46 M3):
- **S2000 F20C:** full bolt-ons and a tune +20-40 whp (≈ +10-18%), the
  intake and tune the biggest; headers mostly mid-range; no cam data.
- **Integra Type R B18C:** about 165-170 whp stock to 190-200 with
  bolt-ons and a tune (≈ +15-20%); cams more.
- **M3 S54:** about 290 whp stock; headers, intake and tune nearly +40
  (≈ +13%); cams rare.

**The game today vs factor 2** (street combo; the bolt-ons alone in
brackets):

| Engine | Today | Factor 2 |
| --- | --- | --- |
| S2000 | +7% (+2%) | +15% (+4%) |
| Integra | +9% (+3%) | +18% (+5%) |
| M3 | +7% (+2%) | +15% (+4%) |

**Full-build ceilings** (S2000 288 hp, Integra 243, M3 400): the M3's
matches real NA builds. The Hondas' look low next to real built engines
(cams, ITBs), but that data is thin.

**Proposal:** factor 2 for all three, ceilings unchanged, rivals kept to
their times.

## Build notes (Dec 12)
- **Data:** `www/js/data.js` `rk` on `v8_62` (LS3 / L99) 2, `v8_70` (LS7)
  2.5, `v8_50d` (Coyote) 2.5; ceilings (`bg`) unchanged. The comment on
  `e.rk` in `physics.js` now says engines without one use 1.
- **Rivals:** `node tools/rivals.js fix` rebuilt the 52 rivals whose times
  moved (0 missed); `check`: 636 builds, 0 off their time, 0 with parts over
  the player's level. `www/js/roster.js` written by the tool.
- **Snapshot:** `tools/tests/snapai_base.txt` re-baselined: 69 lines moved
  (56 regulars, 13 rival-set lines), all rivals on these engines; the one
  raced line that moved (`3.boss.0`) by 0.0075 s.
- **Tests:** quick run clean (52 lines, every test exit 0).
- **Unchanged:** stock cars, prices, every other engine, the circuit rivals
  (their pace is a number, not a build).
- **For players:** a Camaro SS, Z06 or Mustang GT (or a swap to these
  engines) with street parts makes more power now, so its class rating can
  go up.
