# The tire shop, step by step

Status: **talk** (owner, Dec 4). No code until we agree on it.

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
