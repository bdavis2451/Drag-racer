# Car classes and ratings (talk, Dec 7)

Status: **plan approved Dec 7; building.**

## The owner's words (Dec 7)
"got the turbo working on the Monty, and at the lowest boost, lowest
wastegate, I am now too fast to compete in the circuit race. I needed around
a minute 44, and I'm running a minute 37 ... now I have to go back in and
either pull the ... turbo ... or I gotta pull the cam out and put a stock cam
in, or heads ... maybe we should do some sort of class system, like Forza ...
keep the races as a set challenge level and allow the player to build the
car to that spec ... how it might work with the drag racing side. I suppose
we could do 2 separate scores, 1 circuit, 1 drag ... so that when they're
upgrading their vehicle, they don't overdo it for the class that they're
trying to participate in or the current events that they have unlocked."

## What the game does now
- **Circuit:** every class has a **pace floor**, the car's ideal lap at
  Pixel Raceway (`T.idealLap`): a car quicker than the floor can't enter,
  like a breakout. Career classes (`ccareer.js` CLD): Club 1:44, Touring
  1:38, Sport 1:34, GT 1:29, GT Pro 1:25, Unlimited (none). Open races
  (`team.js` T.CLASSES): Club Cup 1:45, Sport Series 1:37, GT Challenge
  1:31, Supercar Trophy 1:25, Unlimited GP. The entry screen says "Too
  quick" with both times; nothing says it while you shop.
- **Drag:** no performance cap. Restricted events use rule classes (Four-
  Banger, All Motor, 275 Radial, Small Block, X275, Lightweight...,
  `career.js` DR.CLASSES); brackets use dial-ins. A quicker car just wins.
  The shop already shows a 1/4 mile best and the dyno's estimates.
- **Getting slower:** only by pulling parts (each a job), or the boost. The
  circuit setup (`inst.ctune`, set on a test day) is kept apart from the
  drag tune, so a circuit-only setting wouldn't touch the drag side. Spec
  series already add ballast up to their weight (`cspec.js`).

## Research
- **Forza:** one number, the Performance Index (100-999), puts a car in a
  letter class; upgrades raise or lower it and can move it to another
  class; events cap entry by class. Forza Motorsport (2023) bands: E to
  300, D 301-400, C 401-500, B 501-600, A 601-700, S 701-800, R 801-900,
  P 901-998, X 999. The index comes from a simulated lap test, much like
  our pace floor. Forza 2 (2007) first made upgrades move a car's class.
  ([Wikipedia: Forza Motorsport][fm], [samurai-gamers class list][sg],
  [Charlie Intel][ci])
- **Gran Turismo 7:** Performance Points (PP); many events have a PP cap
  you must be at or under. To get under it: a **Power Restrictor** (power as
  a %) and **Ballast** (kg), both cheap parts; swapping to slower tires; and
  parts that don't change PP much can be switched on or off in a settings
  sheet before a race, without buying or removing anything. Players argue
  over building a car past the cap and restricting it back down.
  ([Digital Trends: raise and lower PP][dt], [GTPlanet: ballast or
  restrictor][gtp])
- **Real track classes (NASA Time Trial / ST):** classed by an adjusted
  weight-to-power ratio from a dyno sheet; racers fit a class by adding
  **ballast** and **detuning** (a throttle restrictor, an ECU limit).
  ([NASA ST rules 2026][nasa], [Rennlist: NASA average hp rules][rl])
- **Real drag classes:** heads-up classes by rules (tires, power adders,
  engine size: what our restricted events do); **index classes** (NHRA Super
  Comp 8.90, Super Gas 9.90, Super Street 10.90) with a breakout, where cars
  are built quicker and slowed with a **throttle stop** to run right on the
  index; bracket racing by dial-in. ([Competition Plus: throttle stop
  racing][cp], [Wikipedia: Bracket racing][br])
- Not reached: the official Forza and GT7 manual pages (403 / blank page;
  the media guides above say the same).

## Options (to talk over)
1. **What you see:** a rating for each side, a number and a class letter
   (Forza style), or the real numbers (ideal lap, 1/4 mile ET) with the
   class they fit, or both.
2. **Where it shows:** the part window (before / after, "takes you out of
   Club"), the parts screen, the garage, the event cards (the class and
   whether your car fits).
3. **Fitting a class without pulling parts:** a power limit in the circuit
   setup (free, %, drag keeps full power), ballast, a "Fit to class" button
   at entry that sets the limit, parts switched off in a setup sheet.
4. **The drag side:** show its rating only (no caps; rules classes and
   brackets as now), or later index events with a breakout and a throttle
   stop.
5. **Class names:** the career and the open races use two different class
   lists today; one list would read better with letters.

## Owner's answers (Dec 7)
- **Look:** a number and a letter for each side (Forza style).
- **Fitting a class:** not a free power limit, not a fit-to-class button.
  "these all kind of tackle the power side but leave the handling side out.
  I want the player to kind of have to build a few cars for different
  things, I just want them to be able to see what theyre building easily.
  Im fine with adding a restrictor and with having it be adjustable but lets
  make it a purchasable part that maybe unlocks with our first turbo, the
  first real big power adder. besides this the player can go back and change
  tires or whatever manually to help fit the class."
- **Where:** the part window, the parts screen, the garage, the event cards.
- **Drag:** a rating only (no caps).

## Data (Dec 7, the game as it is)
- Stock cars' ideal laps at Pixel Raceway: 1:28.0 (Aventador) to 2:06.5
  (Beetle); the Monte stock 1:53.3; the Fox 1:47.2; the Miata 1:49.4.
- The drag classes' regulars (1/4 mile, fastest / median / slowest): Class 1
  Backroad Beaters 14.49 / 16.14 / 17.92; 2 Rookie Nights 12.54 / 13.64 /
  14.84; 3 Bracket Bandits 10.70 / 11.69 / 13.01; 4 Street Outlaws 9.14 /
  9.90 / 11.02; 5 Radial Wars 7.40 / 8.33 / 9.41; 6 Pro Mod Legends 6.76 /
  7.15 / 7.45.
- The first turbo (5057 T3/T4, $1,200) is a level 2 power part: drag Class
  1, section 3.
- Restrictors for real: turbo inlet restrictors 33 / 34 / 36 mm (FIA, rally
  classes) about $169 each; throttle-body restrictor plate sets $25-80
  (SCCA, NASA GTS); an adjustable billet plate for carburetors exists.
  ([Get-Primitive: VF turbo restrictor][gp], [Possum Bourne: Subaru turbo
  restrictor][pb], [BimmerWorld: NASA GTS plate set][bw], [SCCA
  Enterprises TB-01-2022][scca], [JEGS: Willy's adjustable restrictor
  plate][wil])

## The plan (Dec 7, for approval)
1. **Two ratings per car, a number and a letter.** Bigger is quicker.
   - **Circuit** from the car's ideal lap at Pixel Raceway (its circuit set
     of wheels and circuit setup), the same lap the classes use now:
     **D** up to 400 = Club (1:44 and slower), **C** 401-500 = Touring (to
     1:38), **B** 501-600 = Sport (to 1:34), **A** 601-700 = GT (to 1:29),
     **S** 701-800 = GT Pro (to 1:25), **R** 801-999 = Unlimited. A class
     allows its letter and below. Dragsters and Pro Mods: no circuit rating.
   - **Drag** from the car's 1/4 mile estimate (drag set, drag tune), the
     letters lined up with the drag classes' fields: **D** up to 400 (14.5 s
     and slower: Class 1), **C** to 12.5 (Class 2), **B** to 10.7 (Class 3),
     **A** to 9.1 (Class 4), **S** to 7.4 (Class 5), **R** quicker (Class 6).
     Information only: no caps.
   - The "?" gives the real numbers (the ideal lap, the 1/4 mile time).
2. **Where they show:** the part window (before and after for both, and
   "takes you out of Club" when a part moves you past a class you race),
   the parts screen's top, the garage's car card, the event cards (circuit:
   the class's letter and "fits" / "too quick: C 512"; drag: the field's
   letter next to yours). The entry screen's "Too quick" line says it in
   ratings too.
3. **The Restrictor Plate Set** (Intake section, about **$300**): a set of
   plates that cut the air the engine can take, so top-end power drops (low
   rpm much less). **Unlocks with the first turbo** (the same unlock, drag
   Class 1 section 3, or the circuit career's). Adjusted in Setup > Engine >
   Restrictor: Open, then 95% down to 50% of the engine's top-end air, each
   step showing the power and the circuit rating it gives. Any engine.
4. **Everything else stays manual** (tires, parts), as the owner wants.
5. **Rivals:** unchanged (no ratings on their builds; the rivals snapshot
   identical). **Saves:** nothing to convert (ratings are worked out; no
   plate = Open).
6. **Left out:** a free power limit, a fit-to-class button, ballast, parts
   switched off in a setup, drag caps; index drag events with a throttle
   stop parked as an idea.

## Owner's decisions on the plan (Dec 7)
- All four items in (the two ratings, where they show, the Restrictor Plate
  Set, nothing else changes).
- **Open races:** onto the career's six classes (one letter means the same
  everywhere); their fields and purses adjusted to match.
- **One plate for the car**, quick to pull: it comes out automatically at a
  drag race (offered at entry like the tire swap, in the same window when
  the tires need swapping too) and goes back in at a circuit race at the
  size picked in Setup. **10 minutes** each way, free, done yourself.
- **Any engine.** (The F-150 Lightning is the older gas one, not electric:
  no exception.)

## Open questions (sent Dec 7; answered above)
- The open races' classes (Club Cup 1:45, Sport Series 1:37, GT Challenge
  1:31, Supercar Trophy 1:25) don't line up with the career's: move them
  onto the same six classes, or keep them and show their own caps?
- The plate: its own setting for drag and for circuit (drag left open), or
  one plate for both?
- The plate on any engine (NA too), or boosted engines only?

[gp]: https://get-primitive.com/product/motorsport-and-rally-prep/rally-prep-misc-motorsport-and-rally-prep/turbo-restrictor
[pb]: https://possumbournemotorsport.com/subaru-turbo-restrictor
[bw]: https://www.bimmerworld.com/Intake-Fuel/Throttle-Body/NASA-GTS-E36-6-Cylinder-Restrictor-Plate-Set_2.html
[scca]: https://scca-e.com/wp-content/uploads/2022/01/TB-01-2022.pdf
[wil]: https://Jegs.com/p/Willys-Carburetor-Dyno-Shop/Willys-Carburetor-Dyno-Shop-Adjustable-Restrictor-Plate/7007744/10002/-1

[fm]: https://en.wikipedia.org/wiki/Forza_Motorsport
[sg]: https://samurai-gamers.com/forza-motorsport-8/car-class-list-and-guide/
[ci]: https://charlieintel.com/forza/forza-motorsport-pi-explained-what-is-performance-index-279227
[dt]: https://www.digitaltrends.com/gaming/how-to-raise-and-lower-pp-in-gran-turismo-7/
[gtp]: https://www.gtplanet.net/forum/threads/add-weight-or-decrease-performance-via-ecu-or-via-power-limiter.405857
[nasa]: https://nasa-assets.s3.amazonaws.com/document/document/23999/2026_ST_1-4_GT_SU_Rules.pdf
[rl]: https://rennlist.com/forums/racing-and-drivers-education-forum/1039015-how-to-deal-with-new-nasa-tt-and-st-avg-hp-rules-post14668163.html
[cp]: https://competitionplus.com/an-explanation-of-todays-throttle-stop-racing/
[br]: https://en.wikipedia.org/wiki/Bracket_racing
