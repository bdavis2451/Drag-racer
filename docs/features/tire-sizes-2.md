# Tire sizes, round 2: drag slicks and the gaps (Dec 8)

Status: **shipped Dec 8 (e2ce60a); built (the owner picked all 23; the 28x10 kept because it's the 28 that fits stock wells on 9 cars).** Build notes at the end.

## The owner's words (Dec 8)
"can we add some more drag slick options? im assuming a 28x10-15 would be a
common size, we only have a 26. can we do some research and make sure we have
a good selection of atleast the most used sets? go ahead and check our tire
section as well and see if we have similar issues elsewhere"

## What's wrong (audit, Dec 8)
- **The shop goes type > rim > width > height.** On a 15 in drag wheel most
  slick widths have **one height**: at 10 in wide only the **26x10.0-15**;
  the most common street/strip slick, the **28x10.5-15**, isn't there (only
  its wide "W" version, 13.1 in across, too wide for a stock-well Monte at
  12.5); no **28x10-15**, no tall-skinny **30x9-15**, no **Outlaw 10.5**
  slick (33x10.5-16W), no Pro Mod **34.5x17-16**.
- **The same gap elsewhere:** radial slicks have no **29.5x10.5R15** (the
  outlaw radial size) and no **30x9R15**; street slicks (DOT) miss the
  **26x10.5 / 26x11.5 / 28x12.5 / 30x12.5-15**; drag radials (DOT) miss the
  small **235/60R15** and the modern 17-20 in muscle-car sizes (315/50R17,
  275/45R18, 305/35R19, 275/40R20).
- **Street tires for the classics:** the 15 in muscle-car street sizes
  (235/60, 255/60, 275/60R15, 295/50R15) aren't in any street type, so a
  Monte, Nova, Chevelle or Charger on 15s has almost nothing for its circuit
  set but Economy or R-compound.
- **Fine as is:** Economy, Performance, Extreme, R-compound, road race slicks,
  front runners and truck tires cover the cars' wheel sizes (the Dec 4 work).
  (A tire for another rim or width already offers wheels to buy with it.)

## Research
- **Mickey Thompson ET Drag, the current chart** (sizes, measured rim, OD,
  section, tread, weight each): 26.0/8.5-15 (8 in rim, 25.9 OD, 9.9 sec);
  26.0/10.0-15 (10, 26.0, 11.6); 28.0/9.0-15 (8, 27.3, 10.8, 22 lb);
  **28.0/10.5-15** (10, 28.1, 12.5, 23 lb; also S and W versions, W 13.1
  sec); 29.5/9.0-15ST (8, 29.3, 11.4, 22 lb); 29.5/10.5-15 S and W (10,
  29.6-29.9, 13.2-13.6); 29.5/13.5-15; **31.0/10.5-15W** (10, 31.3, 14.5, 33
  lb); 31.0/13.0-15; 32.0/14.0-15 (14, 31.8, 17.2); **33.0/10.5-16W** (15,
  33.0, 16.8, 34 lb); 34.0/13.5-16W; 35.0/15.0-16; **34.5/17.0-16** (16, 35.0,
  21.0, 45 lb); 36.0/17.0-16. ([Mickey Thompson ET Drag chart](http://www.mickeythompsontires.co.jp/drag-tires/et-drag.html),
  [M/T full line catalog](https://barkertrailersales.com/wp-content/pdf/MT_Tires.pdf))
- **Hoosier drag bias slicks** (Dec 4 tables, `tire-sizes-data.md`):
  **28/10-15** (dia 28.0, tread 10, rim 8-10, sec 11.3) is Hoosier's;
  28/9, 28/10.5 (sec 12.5), 28/10.5W, 29/9, 29/10, 30/9 (dia 30, sec 11.5),
  30/10.5 and the big ones up to 17/36-16.
- **Radial slicks:** M/T ET Drag Radial 26.0/8.5R15, **30.0/9.0R15**; M/T
  Pro Drag Radial 29.5/9.0R15, 30.0/9.0R15, 31.25/12.2R15W, **32.0/14.0R15**
  (32.3 OD, 17.4 sec, rim 14), 33.0/14.5R15; Hoosier radials 26/8.5R15,
  26/10R15, 28/9R15, 28/10.5R15-18, **29.5/10.5R15** (29.5 OD, 13.2 sec, rim
  9.5-12), 29.5/10.5R17, 29.5/11.5R20, 30/9R15, 31/10.5WR15.
- **Street slicks (DOT bias):** M/T ET Street **26x10.50-15LT** (26.1 OD,
  10.5 sec), **26x11.50-15LT**, 27x10.50-15LT, 28x11.50-15LT,
  **28x12.50-15LT** (28.1, 12.6), 28x13.50-15LT, **30x12.50-15LT** (30.0,
  13.3), 30x13.50, 31x14.50, 31x16.50, 32x17.50, 33x18.50-15LT, the 16s and
  **26x11.50-17LT**; Hoosier Quick Time the same family.
- **Drag radials (DOT):** M/T ET Street R: P225/50R15, P275/50R15,
  P255/60R15, P275/60R15, P325/50R15, P295/65R15, P315/60R15, P275/40R17,
  P315/35R17, P245/45R17, P305/45R17, **P315/50R17**, P315/55R17, P325/35R18,
  P305/45R18; ET Street S/S: P275/50R15, **P235/60R15**, P255/60R15,
  P275/60R15, P295/55R15, P295/65R15, P255/50R16, P275/40R17, P305/45R17,
  P305/35R18, **P275/45R18**, P345/35R18, P285/35R19, **P305/35R19**,
  **P275/40R20**, P305/35R20, P305/45R20.
  ([M/T ET Street R](http://www.mickeythompsontires.co.jp/drag-tires/et-street-r.html),
  [M/T ET Street S/S](http://www.mickeythompsontires.co.jp/drag-tires/et-street-s-s.html))
- **What's run most:** JEGS's guide names the **28x10.5-15** for street/
  strip, the **29.5x10.5-15** for more power, the 26x8.5-15 for light cars
  and the **30x9-15** for tall-tire setups; 26-28 in is the sweet spot for
  most street/strip cars. The classes: **Outlaw 10.5** runs a 10.5W slick
  (33x10.5W the biggest), X275 / Outlaw 275 a 275 radial, Pro Mod the big
  bias slicks (34.5x17-16, 36x17-16). ([JEGS: M/T size guide](https://www.jegs.com/tech-articles/mickey-thompson-tire-size-chart-guide/),
  [Drag Illustrated: class list](https://dragillustrated.com/top-8/),
  [Dragzine: No Prep Kings O.G. 10.5](https://www.dragzine.com/news/no-prep-kings-to-debut-new-o-g-outlaw-10-5-style-doorslammer-class/))
- **Classic 15 in street tires:** M/T Sportsman S/T P235/60R15, P245/60R15,
  P255/60R15, P275/60R15, P295/50R15; BFGoodrich Radial T/A the same sizes.
  ([M/T Sportsman S/T](https://www.mickeythompsontires.com/Sema360/street-tires/sportsman-s-t),
  [JEGS: Radial T/A P275/60R15](https://www.jegs.com/i/bf-goodrich-131-61789-radial-t-a-tire-p275-60r15))

## The plan (draft: the owner picks the sizes)
Each new size gets the maker's measured size (height, section, rim range,
weight), grip and life from its type at that width (as the Dec 4 sizes did),
a price by width next to its neighbours, and a level like them. New ids only:
saves, rivals (the snapshot) and the existing tires don't change; packages
and Ray's pick can choose the new sizes.

| # | Type | Size | Height / section / rim | Why | Price, level |
|---|---|---|---|---|---|
| 1 | Drag Slick | **28x10.0-15** | 28.0 / 11.3 / 8-10 | the owner's; Hoosier's | $1,550, 3 |
| 2 | Drag Slick | **28x10.5-15** | 28.1 / 12.5 / 9-11 | the most-run street/strip slick (fits a stock-well G-body) | $1,650, 3 |
| 3 | Drag Slick | **30x9.0-15** | 30.0 / 11.5 / 8-10 | tall and skinny: stock-suspension and Stock classes | $1,700, 3 |
| 4 | Drag Slick | **31x10.5-15W** | 31.3 / 14.5 / 10-12 | the tall 10.5W | $2,300, 4 |
| 5 | Drag Slick | **33x10.5-16W** | 33.0 / 16.8 / 14-15 | Outlaw 10.5's tire | $3,200, 4 |
| 6 | Drag Slick | **34.5x17-16** | 35.0 / 21.0 / 16 | the Pro Mod slick | $4,000, 5 |
| 7 | Radial Slick | **29.5x10.5R15** | 29.5 / 13.2 / 9.5-12 | the outlaw radial size | $2,200, 3 |
| 8 | Radial Slick | **30x9R15** | 29.7 / 12.5 / 9-10 | tall skinny radial | $2,000, 3 |
| 9 | Radial Slick | **32x14R15** | 32.3 / 17.4 / 13-15 | big-tire radial | $3,000, 4 |
| 10 | Street Slick | **26x10.5-15** | 26.1 / 10.5 / 7-9 | small cars | $1,200, 3 |
| 11 | Street Slick | **26x11.5-15** | 26.1 / 10.8 / 8-10 | small cars | $1,250, 3 |
| 12 | Street Slick | **28x12.5-15** | 28.1 / 12.6 / 9-11 | the 28 between 11.5 and 13.5 | $1,550, 3 |
| 13 | Street Slick | **30x12.5-15** | 30.0 / 13.3 / 9-11 | the tall one | $1,650, 3 |
| 14 | Street Slick | **26x11.5-17** | 26.5 / 11.1 / 10-12 | 17 in (late cars with big brakes) | $1,700, 3 |
| 15 | Drag Radial | **235/60R15** | 26.0 / 9.3 / 7-9 | small classics and compacts | $700, 1 |
| 16 | Drag Radial | **315/50R17** | 29.4 / 12.6 / 10.5-12 | the tall 17 | $1,300, 3 |
| 17 | Drag Radial | **275/45R18** | 27.7 / 11.0 / 9-10.5 | modern muscle on 18s | $1,150, 2 |
| 18 | Drag Radial | **305/35R19** | 27.4 / 12.1 / 10-11.5 | 19 in cars | $1,450, 3 |
| 19 | Drag Radial | **275/40R20** | 28.7 / 10.9 / 9-10 | Camaro / Challenger 20s | $1,400, 3 |
| 20 | Sport | **235/60R15** | 26.1 / 9.3 / 6.5-8 | classic street (Sportsman S/T, Radial T/A) | $350, 1 |
| 21 | Sport | **255/60R15** | 27.1 / 10.1 / 7-9 | classic street | $400, 1 |
| 22 | Sport | **275/60R15** | 28.0 / 11.0 / 7.5-9.5 | classic street (the muscle-car rear) | $450, 1 |
| 23 | Sport | **295/50R15** | 26.6 / 11.9 / 8-10.5 | classic street, the widest | $500, 1 |

(Heights and sections from the makers' charts above, a metric size's height
worked out from its size; a size's rim range from the chart's measured or
approved rims; weights: the maker's per tire, x2. Prices and levels are
drafts in line with the sizes next to them.)

**Left out:** 13 and 14 in drag tires (no shop wheel in those sizes), the
S / W / ST versions of sizes we have, the 36x17 class tires already in,
bias-ply street tires and the 16 in street slicks (no new choice).

## Questions (for the owner)
1. Drag slicks: which of #1-6?
2. Radial slicks: which of #7-9?
3. Street slicks and drag radials: which of #10-19?
4. Classic 15 in street sizes (#20-23): yes or no?

## Owner's picks (Dec 8)
All of #1-23. On #1 the owner said: both 28s, or only the most-run one if
the 28x10 is obscure. The 28x10 is Hoosier's (M/T doesn't make it), less
common than the 28x10.5, but it's the 28 that fits the stock wells (11.5-12.4
in across) of the Nova, Chevelle, Charger, 'Cuda, Bel Air, Cobra, Hellcat,
Camaro SS and GT-R, where the 28x10.5 (12.5) needs tubs: kept, a real choice.

## Build notes (Dec 8)
- `data.js`: `add3` after `add2` (the 23 sizes; ids `slx_28010015`,
  `slx_28010515`, `slx_30009015`, `slx_31010515w`, `slx_33010516w`,
  `slx_34517016`, `rsx_295105r15`, `rsx_309r15`, `rsx_3214r15`,
  `ss_26x105015lt`, `ss_26x115015lt`, `ss_28x125015lt`, `ss_30x125015lt`,
  `ss_26x115017lt`, `drx_23560r15`, `drx_31550r17`, `drx_27545r18`,
  `drx_30535r19`, `drx_27540r20`, `sp_23560r15`, `sp_25560r15`,
  `sp_27560r15`, `sp_29550r15`), each type's own physics fields, `r` from
  the height, `m` the pair (kg). The shop now 173 tires.
- The 33x10.5-16W takes a 14-16 in wide 16 in wheel (the shop's 16x16
  beadlock), per M/T's measured 15 in rim.
- Fixed on the way: the gearbox Build chips had borrowed the tire steps'
  `tchip` class and restyled the tire shop's chips: now `gbchip` /
  `gbchips`.
- Tests: `tires/catalog.js` (count bound 165-185), `tires/steps.js`,
  `refine/trans.js`, the rivals snapshot identical; the quick run. A look:
  the Monte's 15 in drag slicks: 9 in two heights, 10 in two (26, 28), 10.5 in
  four.
