# The tire shop, step by step

Status: **built Dec 4 (overnight): parts 1-3** (the catalog, the stepped shop, Ray's pick and the bars). Waiting on the owner's play.

## Decisions (owner, Dec 4)
- Flow: **type, then rim size, then size** (1a).
- Wheels: **in the same flow** when the rim size changes.
- Extras (owner, Dec 4, after the explanation): **Ray's pick** yes (one
  tap: type, rim and size for this set's job on this car, with a one-line
  why; the same logic as the Wheels & Tires package); **the size step:
  pick the width, then the height** (two short steps), sizes that won't
  fit greyed out with the reason; **the bars on the type cards** yes
  (grip, life, street); **the set picks where you start** yes (the drag
  set opens on Drag, the circuit set on Track).
- **Parked (the owner's note):** the size grid (widths across, heights
  down, one tap) instead of width-then-height. If width-then-height doesn't
  play well, try the grid.
- Types: **add a 200-treadwear "extreme summer" tire** (between street
  Performance and R-compound). **Not** all-terrain or bias-ply.
- Sizes: **flesh them out**; a big research phase first (real size ranges
  per type from the makers' catalogs, weights, prices, grip), then a list
  to pick from.

- **After the research (owner, Dec 4):** grip: **keep the game's ladder**
  (Tire Rack's tests unreachable), the 200TW between Performance and
  R-compound; **Street Slick (DOT) is its own type**; **about 150 sizes**
  (the common sizes per type, every real width step).

## The plan (approved by the owner, Dec 4)
**1. The shop** (Upgrade > Parts > Wheels & Tires: the drive tires and the
other axle's tires, for the set you're fitting):
- **Type:** big cards in groups. Street: Economy, Sport, Performance,
  Extreme (200TW). Track: R-Compound, Road Race Slick. Drag: Drag Radial,
  Street Slick (DOT), Radial Slick, Drag Slick, Front Runner (the front
  axle of a rear-drive car only). Truck (light truck, the pickups only).
  Each card: one line on what it's for, three bars (grip, life, street),
  your current tire's type marked. The drag set opens on Drag, the
  circuit set on Track. **Ray's pick** at the top: type, rim and size for
  this set's job on this car, one line of why (the package logic).
- **Rim:** the sizes that type comes in (13-24 in); your wheels' size marked
  "your wheels". Another size offers that size's wheels right there (the
  styles and prices you'd see under Wheels), bought with the tires.
- **Width**, then **height** (sidewall, or overall height for a slick):
  sizes that won't fit greyed with the reason (rubs the wells, needs tubs,
  too tall). Picking one shows it against yours (grip, weight, height and
  so the gearing) and Buy.
- A breadcrumb ("Drag > 15 in > 275 > /60") and one-tap back at every step.

**2. The catalog: about 150 sizes** from the makers' tables
(`tire-sizes-data.md`), the common sizes per type and every real width step:
| Type | Rims | Sizes (about) | Level |
|---|---|---|---|
| Economy | 13-20 | 12 | 1 |
| Sport | 15-22 | 14 | 1 |
| Performance | 17-23 | 16 | 1-2 |
| Extreme (200TW), new | 15-20 | 16 | 2 |
| R-Compound | 13-21 | 18 | 2-3 |
| Road Race Slick | 15-18 | 7 | 4 |
| Drag Radial (DOT) | 15-22 | 18 | 1-3 |
| Street Slick (DOT), new card | 15-17 | 8 | 3 |
| Radial Slick | 15-20 | 10 | 3-4 |
| Drag Slick | 13-16 | 14 | 3-5 |
| Front Runner | 15-18 | 6 | 2 |
| Truck (LT, highway) | 16-24 | 8 | 1 |
Grip: today's ladder (Economy 0.84 ... R-compound 1.06-1.15, slick 1.42
in corners; the drag tires' launch grip as today); Extreme sits between
Performance and R-compound (about 1.04-1.10), its life between them too.
Prices: today's ladder by type and width. Weights: the makers' where we
have them, else by type and size as today.

**3. Saves, rivals, packages:** every tire id stays with its numbers, so
saves and the shelf are unchanged; the A052 and RT660 sizes ("Sport
195/50R15" and kin) move to Extreme and get its grip; the ET Street slick
moves to the Street Slick card. Rivals keep their tires (the snapshot
stays identical). The Wheels & Tires package and Ray's pick choose from the
bigger catalog, so a package can now fit a size it couldn't before.

**4. Left out:** all-terrain, bias-ply street, wets (no rain in the game),
an autocross compound, the size grid (parked: try it if width-then-height
doesn't play well).

**5. Build order (smallest first):** (1) the catalog: the new types and
sizes, the moves, tests; (2) the stepped shop; (3) Ray's pick and the bars.

## Build notes
**Part 1, the catalog (Dec 4 night):** 81 new tires from the makers'
tables (generator: scratchpad `tgen.py`, not kept; its picks and rules are
here), 150 in the shop (+3 factory). `data.js`: `add2` (the new tires),
`TTYPE` (every existing tire's type), `MOVED` (the A052/RT660 sizes to
Extreme: their grip from the ladder, life 0.75, level 2), `ets_28.dot`,
`DR.TIRE_TYPES` (the twelve cards in order, with groups, a line and the
grip / life / street bars). New tires' numbers: grip by type and width from
the tires of that type already in the shop (Extreme: halfway between
Performance and R-compound at that width); weight the makers' (the pair,
kg) where published, else by size; prices: Economy $300 + $40 an inch over
15, drag and street slicks and road-race slicks by width, the rest fitted
to the shop's ladder by width and rim. Sizes no shop or factory wheel takes
were left out (13 and 23 in, some wide 19-21 and 16 in slicks). `life`
multiplies the kind's wear (game.js addWear / addTireKm, team.js lap
fade); `legal.js` lets a DOT slick on the street. Counts: Economy 10, Sport
13, Performance 14, Extreme 17, R-Compound 22, Road Race Slick 6, Drag
Radial 22, Street Slick 8, Radial Slick 10, Drag Slick 15, Front Runner 6,
Truck 7. Test: `tools/tests/tires/catalog.js`. Ships with part 2 (the
stepped shop): 144 cards on one list would be a step back.

**Part 2, the stepped shop (Dec 4 night):** `garage.js` `catalogGrid` ->
`tireSteps()` for a car with wheel data (`rtires` / `ftires`). Steps kept in
`UI.tireStep[uid:cat]` (a new visit to the slot starts on the types; a
refresh, such as a purchase or the set switch, keeps the step). Step 1:
type cards in groups (`DR.TIRE_TYPES`; the set's group first: the circuit
set on Track, else Drag), each with its line, the three bars, "N sizes,
from $X" and ON CAR. Step 2: rim chips (your wheels marked; a rim the
brakes block greyed). Step 3: width chips (`DR.tireSize`: metric width,
road-race mm or a slick's inches; a width whose every height fails greyed
with `DR.tireWhy`: brakes, too wide (needs tubs / for the wells), too
tall). Step 4: the heights as the usual cards (`cardsFor`), a failing one
with its reason in its group label; its window is the usual one, so
another rim offers the wheels to buy with it. Breadcrumb + Back.

**Part 3, Ray's pick (Dec 4 night):** on the type step. The pool: this
set's tires that fit as they are (`tireWhy` empty, brakes clear) and are
unlocked. Drive tires (rear slot, or the fronts of an AWD car): the drag
set the highest launch grip (`mu`); the circuit set the highest
cornering grip (`lat`). **A slick that isn't street legal (owner, Dec 4:
"allow illegal tires just be sure to communicate that to the player"):**
on the drag set of a car that sees the street, the pick gets a red NOT
STREET LEGAL tag, Ray says a cop can write you up for it on the street,
and a "Street legal:" line names the best street-legal tire with its own
Show me. (Overnight it had been street-legal only.) A
rear-drive car's fronts on the drag set: the lightest Front Runner. Your
wheel size gets a 4% edge; a size on another rim only if a wheel to fit it
is on sale; ties go to the cheaper. "Show me" opens its last step. The
bars were in part 2. Not the package's candidate lists (those only cover
drag tires and the old ids). Test: `tools/tests/tires/steps.js`.

## Research (Dec 4): real types and sizes
Raw tables: `tire-sizes-data.md` (this folder); earlier ones in
`big-wheels.md`. Read by plain download from the makers' catalogs and
tiresize.com.

**The real categories** (how tire sellers and makers sort them; UTQG
treadwear from the tables):
| Type | Real lines read | Treadwear | Rims (real) | In the game now |
|---|---|---|---|---|
| Economy (touring all-season) | Michelin Defender2, Goodyear Assurance MaxLife | 820-840 | 15-20 | Economy 195/60R15 + factory all-seasons |
| Sport (ultra-high-performance all-season) | Michelin Pilot Sport All Season 4 | 340-540 | 16-23 | Sport 205-225 |
| Performance (max performance summer) | Bridgestone Potenza Sport, Michelin PS4S, Nitto NT555 G2 | 300 | 16-23 | Performance 255-325 |
| **Extreme (200 treadwear, new)** | Bridgestone RE-71RS, Yokohama A052, Kumho V730, Toyo R1R, Falken RT660, Hoosier TrackAttack Pro | 200 (R1R 140) | 14-20 | none: the A052 and RT660 sizes sit in "Sport" today |
| R-compound (track, DOT) | Hoosier TrackAttack Race (R8/A8, the R7/A7's successors), Nitto NT01, Toyo R888R | 40-100 | 13-21 | 12 |
| Road race slick | Hoosier radial circuit slicks | - | 13-18 (car sizes 15-18) | 1 |
| Drag radial (DOT) | M/T ET Street S/S and R, Nitto NT555RII, Hoosier DOT drag radial | - | 15-22 | 16 |
| Radial slick (non-DOT) | M/T Pro Bracket Radial, Hoosier drag and bracket radials | - | 15-20 | 5 |
| Drag slick (bias) | M/T ET Drag, Hoosier bias slicks (67 sizes) | - | 13-16 | 10 |
| Street slick (DOT bias) | M/T ET Street, Hoosier Quick Time Pro (26x9.5-15 to 33x22.5-15) | - | 14-17 | 1 (inside Slick) |
| Front runner | M/T ET Front | - | 15-18 | 6 |
| Truck (light truck, highway) | Nitto NT420V; factory LT all-seasons | - | 15-24 | factory + trucks' sizes |

**What the tests say about grip** (search summaries only, see below):
the RE-71RS led Tire Rack's 2025 200-treadwear test, with Hoosier's A7
(R-compound) nearly its equal on average lap and narrowly quicker on one
lap; 200TW tires come close to an R-compound for a lap or two, then fade
sooner; all-season touring tires are clearly the slowest; standard touring
tires are bought for tread life. Grassroots Motorsports' wear test: the
A052 and RE-71RS were half a second quicker than the CR-S and P1 at 4/32
in of tread; the RE-71RS lasts longer than the A052.

**Not reached:** Tire Rack's test pages (the measured skidpad g, lap times
and braking by category: Test 4F 2025, Test 4C 2025, the 2024 category
test) return a bot check; tyrereviews.com and grassrootsmotorsports.com
refuse downloads (403); Hoosier's old catalog PDF links are 404 (the
catalog site has the data). Asked the owner (Dec 4).

## The owner (Dec 4)
"Can we change our tire system a bit? Separate it into a few selections:
first select which material/type the player wants (R compound, road
racing slick, drag radial, drag slick, economy, sport, etc.), then rim
diameter, then width/height. This will help not overwhelm players with
too many options. We have a unique amount of tire selections and I think
we will probably end up adding more sizes, so I'd love to see some
creative solutions."

## What the shop has now
- 72 tires in the catalog; **every car sees 63** (64 on a truck) on one
  list of cards, by tier (Street, Sport, Pro), plus up to 49 wheels on
  another list. Wheels and tires are separate parts in Wheels & Tires
  (drive wheels, drive tires, the other axle's wheels and tires, brakes).
- By kind: Street 22 (Economy, Sport, Performance, All-season P and LT,
  Truck; 15-24 in), Track / R-compound 12 (15-20 in), Road Race Slick 1
  (18 in), Drag Radial 16 (Budget and Drag Radial; 15-22 in), Radial Slick
  5, Slick 10 (ET Street, Drag Slick, Pro Slick; 15-16 in), Front Runner 6.
- The height check already knows which tires fit each car (wells, tubs,
  wide fenders), and each car has a drag set and a circuit set.

## My take
Yes: the owner's three steps are the right shape (it's how a tire shop or
a tire site works: what kind, what wheel, what size), and it scales, since
a new size becomes one more choice in step 3 instead of one more card. A
few things would make it better on a phone:
1. **Start from the wheels you have.** Step 2 opens on your wheel's
   diameter (most of the time you keep your wheels). Other diameters show
   as "needs new wheels" and, if picked, the matching wheels are offered
   right there, so you never buy a tire that doesn't fit your rim.
2. **Step 1 as a few big cards grouped by use**: Street (Economy, Sport,
   Performance, All-season, Truck), Track (R-compound, Road race slick),
   Drag (Drag radial, Radial slick, ET street slick, Drag slick, Pro
   slick), plus Front runners for the drag front. Each card: one line on
   what it's for and three small bars (grip, life, street-legal). The set
   you're shopping for decides what's shown first (the drag set opens on
   Drag, the circuit set on Track).
3. **Step 3 as a small grid**: widths across, heights (sidewall, or
   overall height for a slick, like 28x10.5) down; a cell is a size, with
   its price; sizes that won't fit your car are greyed with why (rubs the
   wells, needs tubs). Tapping one shows what it does against what you
   have (grip, weight, how tall it is, which changes the gearing).
4. **"Ray's pick" / "Ask the tuner"**: one tap that picks the best size
   for this set's job and your car, for players who don't want to choose.
5. **Back is one tap** at every step, with a breadcrumb ("Drag > 15 in >
   28x10.5") so it's clear where you are.

Things it changes: the Parts screen's Wheels & Tires cards (the tire list
becomes the three steps; the wheels list stays, but gets a diameter step
too?), the packages (they pick tires by code; no change), the two sets
(each set's tires are picked the same way), saves (no change: the parts
are the same ids), rivals (no change).

## Questions for the owner
1. The flow: (a) the three steps as you said (type, rim, size); (b) two
   steps (type, then the size grid), the rim following your wheels unless
   you change it; (c) one screen with three filter rows above a short
   list.
2. The wheels: (a) offered in the same flow when the rim size changes;
   (b) kept separate as now.
3. Extras: Ray's pick; the size grid with greyed sizes; the type cards'
   bars; the set deciding which type opens first.
4. More sizes and types you'd like to add (and when): more R-compound and
   road race slick sizes, more drag radials, others?

## Sources (Dec 4)
- Hoosier catalog: hoosiertirecatalog.com/products/circuit-racing/,
  /products/performance-street/, /products/drag-racing/ (downloaded; size,
  diameter, tread width, rim, compound).
- tiresize.com: Bridgestone Potenza RE-71RS, Toyo Proxes R1R, Kumho Ecsta
  V730, Michelin Defender2, Goodyear Assurance MaxLife, Michelin Pilot
  Sport All Season 4, Bridgestone Potenza Sport (UTQG, overall diameter,
  section width, rim range). Nankang CR-S: no page (404).
- Search summaries only (pages blocked): Tire Rack 2025 Test 4F
  (tirerack.com/tires/tests/extreme-performance-summer-track-tire-test?ttid=345),
  Tire Rack category definitions (tirerack.com/tires/types), Tire Rack's
  2024 category test (ttid=333), tyrereviews.com's write-up of Test 4F,
  Grassroots Motorsports "How do today's top Super 200 tires perform as they
  wear?", MX-5 Miata forum threads on 200TW vs 300TW and R-compounds.
