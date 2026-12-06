# Draw-through turbo on a carb

Status: **approved Dec 6, building.** Owner's picks: **a Draw-Through Kit part** ($400, Sport); **10 psi** (not 8); **the intercooler does nothing** on a draw-through; **turbos and centrifugals**. Was: plan, waiting on the owner's picks. From the owner's bug
(Dec 6: a boosted 305 on its factory Quadrajet can't adjust boost). The
messages were fixed first (the game now says a carb needs a blow-through carb
or EFI). The owner picked "a small draw-through boost" over moving the
blow-through carb to Sport or leaving it.

## Research (Dec 6)
- **Draw-through:** the carb sits ahead of the turbo; the turbo pulls air and
  fuel through it, so the carb only ever sees vacuum, never boost. A stock-style
  carb works with little or no change (richer power circuit / secondaries).
  The easiest setup, but it doesn't perform as well as blow-through.
  ([Ford-Trucks][ft], [Haynes][hy], [forabodiesonly][fabo])
- **How much:** a stock-style carb takes about 7-8 psi on premium pump gas;
  past that it needs more fuel pressure (a boost-referenced regulator), water
  injection, enrichment. ([Ford-Trucks][ft])
- **The factory example:** Buick's 1978-83 turbo V6 ran a draw-through
  four-barrel (a Quadrajet); street wastegates at about 8-10 psi, up to 12 psi
  with the later ignition; the 1978 Indy pace car ran 22 psi as a race build.
  ([DrivingLine][dl], [turbobuick][tb], [Wikipedia: Buick V6][bv6])
- **The carb's flow** limits power the same at any boost: it flows air at
  outside pressure, ahead of the turbo (unlike a blow-through carb, which
  flows the pressurized air).
- From general knowledge (not checked tonight): draw-through cars rarely run
  an intercooler (the fuel would drop out of the mix in it), but the fuel
  evaporating ahead of the compressor cools the charge a little.

## The plan (to approve)
1. **A Draw-Through Kit** in Fuel & Spark > Carburetor & Induction: the carb
   moved ahead of the turbo on a plenum, an enriched power circuit. About
   **$400, Sport level** (so it arrives with the first turbo). It shows only
   on a carbureted engine with a turbo or centrifugal blower fitted (like the
   Blow-Through 950 does).
2. **Boost up to 8 psi** with it, on the carb you have (factory or any 4-barrel).
3. **Power:** the carb's flow caps power as if there were no boost (the carb
   is out of air sooner than a blow-through one), so a bigger carb matters.
4. **The intercooler** does nothing on a draw-through (no fuel through a
   cooler); the fuel's own cooling is left out of the first version.
5. **Left out:** Roots and screw blowers (they already sit on blower carbs,
   which are draw-through by nature), more than 8 psi (that's the
   blow-through carb's job, up to 22 psi), water injection on a carb.
6. **Saves and rivals:** a carb car with a turbo stays at 0 psi until it
   gets the kit (or the blow-through carb or EFI); rivals don't change (their
   builds don't run carbs with turbos this way), the snapshot stays identical.
7. **Where it shows:** the Setup boost line and "?", the turbo's shop line and
   window, the parts list's carb mark, the Guide's Fuel & Spark line, the
   tuner (boost target within 8), the dyno.

## Questions
1. How it's added: a Draw-Through Kit part ($400, Sport) / automatic (any carb
   with a turbo runs draw-through).
2. The boost cap: 8 psi / 6 psi / 10 psi.
3. The intercooler on a draw-through: no effect / works as normal.
4. Centrifugal blowers too: yes / turbos only.

[ft]: https://www.ford-trucks.com/articles/turbos-and-carburators/
[hy]: https://uk.haynes.com/blogs/tips-tutorials/what-is-blow-through-turbocharging
[fabo]: https://www.forabodiesonly.com/mopar/threads/draw-through-carb-info.541256/latest
[dl]: https://www.drivingline.com/articles/history-of-the-turbocharged-buick-38l-v6-gms-mightiest-80s-muscle-car-motor/
[tb]: https://www.turbobuick.com/goto/post?id=4020710
[bv6]: https://www.wikipedia.org/wiki/Buick_V6
