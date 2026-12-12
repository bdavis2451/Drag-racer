# A taste of a big build at the start (Dec 12: research and plan; no code)

## Status
**Approved Dec 12; building** (after the tune / imports round).

## The owner's words (Dec 9)
"I'd like to throw the player into a crazy build or 2 in the beginning of
the game, so they get a taste of what's possible. Nothing top top tier, but
maybe a 9 second drag car and a B tier circuit car. I'd like to weigh the
first street races that unlock the circuit and drag careers with [this], or
see how we could combine them well."

## How other games do it
- **Need for Speed Underground (2003):** the opening race is in a tuned
  Integra Type R, revealed as a dream. You wake up with "a long way to go
  before you can drive something as cool as what you just were"
  (TV Tropes, "A Taste of Power").
- **Need for Speed Most Wanted (2005):** you start in a fully built BMW M3
  GTR. Razor sabotages it and takes it, and winning it back at the end of
  the career is the goal.
- **Forza Horizon 5:** the opening drive puts you in the Mercedes-AMG One,
  among others, before you pick a starter car.
- **The common thread:** a short, spectacular drive first, then a clear
  "this is what you're building toward", then the humble start. It's never
  a long section, and you never keep the car.

## How our game starts now
**The street start** (`streetstart.js`): you pick a cheap car, land on Uncle
Ray's couch with bay three of his shop, then race:
- two street drag nights, which open the drag career;
- two night sprints, which open the circuit career;
- against street racers picked to fit your car.
Each event opens the first upgrades of a part group.

## The plan (proposed): "Ray's builds"
1. **The night before the street start, at Ray's shop.** Ray has two builds
   of his own:
   - **The drag car:** a 9-second street car, for example a '68 Nova on
     a turbo LS swap, drag radials and a TH400, about 800 hp on E85. The
     rival tool built it at exactly 9.50.
   - **The circuit car:** right at the Sport (B) class limit, for example
     a built C5 Corvette.
   He takes you out in both: one quarter-mile pass at the strip on a test
   night, then two laps of Pixel Raceway, about 3 minutes in all, with
   gentle help on (launch control, traction control, the racing line).
   Ray: "That's what a build does. Now pick your own car. We start on the
   street like everybody." Then the car pick, and the street start as now.
2. **They stay as your goals:** Ray's two cars sit in his shop (the garage
   shows them, not yours to drive). Two milestones:
   - when your own car runs a 9 in the quarter, Ray texts (and maybe a
     reward);
   - when it laps in Sport (B) class, the same.
   That's Most Wanted's "win it back" arc without taking a car away.
3. **Skippable:** a "Skip" for players who've seen it (later new games).
   Saves from before don't get it (they're past the start), but could open
   "Ray's builds" once from the garage as a test drive (optional).

**Left out:**
- keeping or buying Ray's cars;
- prize money for the taste drives;
- running the street start's races in Ray's cars: that would break the
  street racers fitted to your car and the part unlocks.

**What it touches:**
- **Screens:** the new game's flow (before the car pick); the drag pass and
  the circuit laps (both already exist as one-off modes, the test pass and
  the test drive).
- **Story:** Ray's texts.
- **Garage:** Ray's two cars shown.
- **Guide:** the street start's page.
- **Tests:** a new test.
- **Unchanged:** saves (new games only), rivals and prices.

## Questions for the owner
1. **Where it goes:** before the car pick (recommended, the NFSU / Forza
   way), after the street start as a celebration, or both (before, plus a
   second drive as the street-start finale)?
2. **Ray's cars:**
   - **Drag:** the turbo LS '68 Nova (9.5), a blown big-block Chevelle, or a
     nitrous small-block Camaro?
   - **Circuit:** a built C5 Corvette, a built E46 M3, or a built S2000?
3. **The milestones:** Ray's text only, or a text plus a reward (cash, or a
   part for the car that got there)?
4. **Older saves:** a one-time "Ray's builds" test drive from the garage,
   or nothing?

## Owner's answers (Dec 12)
1. **Where:** before the car pick.
2. **Ray's cars:** the turbo LS '68 Nova (9.5) and a built C5 Corvette.
3. **Milestones:** Ray's text only (no reward).
4. **Older saves:** nothing (new games only).

## Sources
- TV Tropes, Need for Speed Underground, "A Taste of Power":
  https://tvtropes.org/pmwiki/pmwiki.php/Videogame/NeedForSpeedUnderground
- Most Wanted (2005) prologue: https://www.gamepressure.com/needforspeedmostwanted/prologue/zf1e9 ,
  https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/NeedForSpeedMostWanted
- Forza Horizon 5 opening and starter cars:
  https://racinggames.gg/forza/forza-horizon-5-choosing-your-starter-car ,
  https://primagames.com/gaming/forza-horizon-5-opening-moments
