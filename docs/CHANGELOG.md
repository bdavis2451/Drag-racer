# What changed

Short notes for testing, newest first. November's notes: `docs/archive/changelog-2026-11.md`.

## Test race on the autopilot

- **Test race has a Driver choice:** You, or **Autopilot**. On Autopilot your
  car drives itself the whole race (the dash says AUTOPILOT), so a phone can
  run a full race with the whole field and nobody at the controls.
- **Try:** Test race, 12 cars, 3-5 laps, Autopilot, and let it run (a heat
  test: watch the frame rate and whether the phone gets hot). **Look out
  for:** the car not getting off the line, or stopping anywhere.

## Landmarks on every track, and track surfaces

- **Pixel Raceway:** a roof on the grandstand, sponsor boards along the
  straights, marshal posts before the corners, a footbridge over the back
  straight, light towers.
- **Bayview Airfield:** the runway's numbers (09 and 27), parked planes
  with their lights on, a windsock.
- **Route 99:** the green signs say where you're going, two overpasses,
  billboards lit up beside the freeway.
- **Canyon Run:** boulders at the foot of the cliff and down the drop.
- **Downtown:** traffic lights at the crossings, sponsor banners on the
  fences, water tanks on the roofs.
- **Pixel asphalt on every track:** fine grain at Pixel Raceway, worn with
  patches and cracks on the street circuits.
- **Rubber laid into every corner by many cars:** a dark worn band along
  the racing line, darkest from the braking into the apex, with lots of
  faint tyre lines in it (the owner: the first try looked like one car's
  marks).
- **Pixel Raceway:** the grass mown in stripes, and gravel traps on the
  outside of the big corners (the dash says GRAVEL when you're in one).
- **Bayview:** the road toned down under the floodlights, so the asphalt
  and its lines read.
- **Try:** a lap of each track; run wide into a gravel trap at Pixel
  Raceway. **Look out for:** anything that looks out of place or blocks
  the view, writing that's hard to read, shimmering or flicker in the
  distance, the frame rate.

## The launch, Canyon Run as a mountain road, downtown's neon

- **The launch off the grid:** during the countdown the tach shows a green
  launch zone (on the dash and on the cockpit gauges). Leave the line with
  the needle in the green for a clean start (GOOD LAUNCH); too many revs and
  the tires spin (WHEELSPIN), too few and it bogs (BOGGED DOWN): either way
  you lose a little for about a second. With Auto-gas on, the revs sit in
  the green for you. Rivals and watched races start as before.
- **Canyon Run is a mountain road:** solid rock on your left all lap (a
  cliff with ledges and layers, too tall to see over), the drop on your
  right past the guard rail down to a valley 60 m below with pines, and a
  tunnel through a rocky spur at 0.9 km, lit by orange sodium lamps. The
  road, its walls and the lap times are as they were.
- **Downtown's neon:** the flat sign bars are gone; glowing door frames at
  street level and thin neon trim along the fronts instead.
- **Try:** a race on each launch (hold the gas flat, none, then in the
  green); a lap of the canyon through the tunnel; downtown at night.
  **Look out for:** anything you can see through in the rock, the tunnel's
  ends, the frame rate in the canyon.

## Playtest fixes (the owner's notes on build 606)

- **Skies on every track:** no more grid of little X's or stray pixels.
  The sky is clean pixel bands now, and the glow round the sun, the moon
  and the city steps out in rings like the moon glow. Same colours.
- **Clouds:** round, lumpy bottoms, no more loaves of bread.
- **Mountains:** every ridge is lit on the side facing the sun (the moon at
  night) and darker on the other side; snow only as a crisp cap on the
  tallest peaks.
- **Off the track the dash says what's there:** OFF TRACK on the airfield's
  apron, RUN-OFF downtown, SHOULDER on Route 99, GRAVEL in the canyon,
  GRASS only on Pixel Raceway. (Only the word: the grip is as it was.)
- **Buildings:** whole windows and whole floors everywhere: no half
  windows, no slivers on top (Route 99's city stretch especially).
- **Rev it on the grid:** during the countdown the gas revs the engine; the
  tach and the sound follow, the limiter bounces if you hold it flat. (The
  start itself is the same for now: the launch tie-in comes next.)
- **Try:** a race on each track; hold the gas on the grid. **Look out for:**
  any odd pixels left in the sky, buildings that still look cut off.

## The build number on the title screen

- **The title screen shows which build you're playing** (BUILD 606 under
  BUILD • TUNE • RACE); Settings and the bug report show it too. Each
  published build is also tagged with its number in Git, to find it or go
  back to it. **Try:** after an update, check the number went up.

## New skies on the 3D tracks

- **Pixel Raceway:** a pixel-art sky with the sun and its glow, pixel clouds,
  snowy mountains far off, hills fading into the haze, a forest round the
  circuit, and a little town with a church and a water tower in a gap in
  the trees (look past the end of the main straight, to the side).
- **At night:** a moon low over the main straight, dark clouds lit by the
  city, and haze at the foot of the skyline instead of a hard line. The
  airfield has a dark bay with the city's lights on the water, Route 99 has
  hills behind its towers, the canyon has moonlit ridges, and downtown's
  tallest towers have antennas with red lights blinking.
- **Try:** a lap of each track, in the chase view and the cockpit (with the
  mirror). **Look out for:** the frame rate (it should stay where it was;
  note anything lower than before), anything flickering or popping at the
  horizon, the sky jumping when you rewind or switch view.

## Test race: straight into a 3D race that counts for nothing

- **A Test race button** on the title screen and on the circuit track screen
  (next to Drive a lap). Pick the track, 6, 10 or 12 cars and 1 to 5 laps,
  then race your picked car against rivals of its class at your Settings
  difficulty. No entry fee, no prize, no tire wear, nothing saved.
- At the flag: **Again** (a new field, same picks) or **Done**. Exit from
  the ❚❚ menu any time, no penalty.
- **Try:** a 12-car race on each track (handy for the frame-rate readout),
  and check your money and tires don't change. **Look out for:** anything
  that does change after a test race.

## The voxel AE86's pillars

- **The A and C pillars are solid now.** The rough look was holes in the
  car's shell along the windshield and the hatch; you could see into the
  car through them. **Try:** a race, and look at the rivals' pillars and the
  hatch from behind.

## Play test: voxel cars in the 3D races

- **Every car in a 3D race is now the voxel AE86** (the 66-per-metre car from
  the art test), in its own paint, glossy: your car and all nine rivals.
  That's the circuit races you drive, Watch in 3D and the test drive. At
  night the pop-ups are up. This is a speed test, so a pickup or a muscle car
  shows as the AE86 too; their racing doesn't change, and neither does the
  drag strip.
- **A readout at the top of the race screen** shows frames a second. Tap it
  to switch far-away cars between the light copy (22 per metre, past 35 m)
  and full detail everywhere (66), and see what that changes.
- **Try:** a 10-car race by day, a night race, an endurance race, the cockpit
  view with the mirror; flip the readout's switch mid-race. **Look out for:**
  the frames a second (60 is the goal; note the worst you see), a pause when
  the first race loads (the cars are built then), the phone getting hot.
  The bug report now carries the last race's average and worst frame rate.

## Rivals launch like real drivers on the street

- **On the street and at no-prep events, the AI drivers now launch the way
  a good driver would there:** the right revs for that surface, and easing
  into the throttle when the tires would light up. That covers rivals,
  your hired drag driver, and the times the game estimates. Before, they
  used the strip's launch at full throttle and smoked the tires.
- **Upgrades no longer read slower on the street.** Example, an AE86's
  street eighth: stock 10.23, cold air and cat-back 10.20, shorty headers
  10.18, the tune 10.13 (it used to get slower: 10.28 and 10.41).
- **No car is slower than before**, and nothing changes on the prepped
  strip (rivals' times and the ratings are the same).
- **The top two drag classes' street and no-prep nights get harder:** the
  2,000+ hp cars at the back of those fields used to smoke the tires and now
  launch properly. The leaders are about the same. Classes 1-4 barely
  change.
- **Try:** a street night or a no-prep event in a high class, and your
  hired driver on the street. **Look out for:** a pause when a street race
  or race day opens (the launches are worked out then), and street events
  that feel too hard.


## Ray's builds: a taste of a big build before you start

- **A new game now opens in Uncle Ray's shop.** The night before you
  start, he takes you out in two of his own builds:
  - **one quarter-mile pass at night in his '68 Nova:** a turbo LS3 on E85,
    about 800 hp, a 9.5-second street car. Ray's ECU eases it off the line
    and holds the tire spin, so even full gas the whole way runs a 9.
  - **two laps of Pixel Raceway in his C5 Corvette,** right at the top of
    Sport (B), with the racing line and driving help on.
  Then you pick your own car and the street start begins as before.
  "Skip to your car" skips it at any step.
- **His two cars stay as your goals:** a "Ray's builds" chip in the garage
  (tap it for both goals and where you stand). He texts when your own car
  runs a 9 in the quarter, and when it rates Sport (B) or quicker on the
  circuit.
- **Older saves are unchanged** (no opening, no goals). Starting over keeps
  your old save untouched until you pick the new car: back out to the title
  and it's still there.
- **Try:** New Game on the title. Follow the burnout coaching, hold the
  gas, LAUNCH on green; then the two laps. **Look out for:** a pass that
  isn't a 9, anything in the opening that changes your old save, the chip
  and the texts.

## A tune gets the most from your bolt-ons; the S2000, Integra and M3 wake up

- **On the stock ECU, bolt-ons now give about two-thirds of their gain**
  (intake, filter, throttle body, headers, exhaust, ported heads, a turbo
  manifold or downpipe). A tune (Street Tune Flash or better) gets the rest,
  as on real cars: a tune alone adds a little, a tune on a car with bolt-ons
  adds a lot more.
  - **Unchanged:** carbureted engines (the jets are their tune), rivals,
    cams (their own rule), and the factory OEM+ parts.
  - **Shown on:** the dyno screen's TUNE line ("Stock ECU: bolt-ons at 2/3"),
    a note in the part window, and the Guide.
- **The S2000, Integra Type R and M3 engines answer parts like the real
  ones.** Bolt-ons with a tune: S2000 about +12% (was +3%), Integra and M3
  about +15%. With ported heads and Stage 2 cams they reach their full NA
  potential: S2000 300 hp, Integra 253, M3 450.
- **Rivals on these engines run their old times** (9 rebuilt). The Circuit
  King is unchanged.
- **Your car:** one with bolt-ons and no tune loses a little power until it
  gets one. An S2000, Integra or M3 with parts gains, so its class can go up.
- **Try:** a car with headers and an intake, on the dyno before and after
  the Street Tune Flash; an S2000 or M3 with bolt-ons and a tune. **Look out
  for:** the TUNE line and the part notes, and rivals that feel off.

## The LS3, LS7 and Coyote answer street parts like the real ones

- **Street parts on the LS3 / L99 (Camaro SS), the LS7 (Z06) and the
  Coyote (Mustang GT) now give real-world gains.** Long tubes, a cat-back,
  a cold air intake, ported heads and a Stage 2 cam with a tune: LS3 about
  +39% (was +23%), LS7 and Coyote about +27% (were +11%). Long tubes,
  cat-back and cold air on a tuned car: LS3 about +10%, LS7 and Coyote
  about +8%.
- **Full race builds and stock cars are as before.** Prices are unchanged.
- **Rivals on these engines run the times they ran before** (52 rebuilt
  with fewer parts).
- **Your car:** one of these with street parts makes more power now, so its
  class rating can go up.
- **Try:** a Camaro SS or Mustang GT with headers, exhaust, intake and a
  tune, on the dyno and at the strip. **Look out for:** a rival on these
  engines running quicker or slower than before.


## Circuit rivals ease you in

- **The first circuit classes are a bit gentler** in the races you drive
  (or watch in 3D). Club rivals are about 3% slower, Touring 2%, Sport 1%
  and GT a touch. From GT Pro up the field is as before. Easy / Normal /
  Hard still work on top, and each class still gets harder round by round.
- **The Hot Lap target** on the entry screen is now the exact lap to beat
  (on Normal it used to show about 1% too slow).
- **Hired drivers' races, prizes and the drag side are unchanged.**
- **Try:** the Club and Touring races, especially the Championships.
  **Look out for:** early races that feel too easy, or a jump at GT Pro.

## A 25 shot, and rivals on parts you can buy

- **New: 25 Shot Dry Kit** ($450, in the nitrous section, open from the
  start like the 50 shot): a gentle first shot for a small engine, about
  half what the 50 shot gives. Real kits like ZEX's Safe Shot come this small.
- **Rivals run parts you could have by then:** a rival in a race only uses
  parts the career has opened by that race (a class boss one level more),
  and still runs the time it ran before (all within a few hundredths). About
  190 rivals got new builds; the slow class 1 cars (Beetles, Metros) now run
  nitrous instead of turbos they couldn't have yet.
- **Try:** a Beetle or Metro with the 25 shot; the class 1 street and ladder
  races. **Look out for:** a rival field that feels quicker or slower than
  before, a rival with a part that looks wrong for that point.

## The LS1 answers parts like the real thing

- **Camaro Z28 and Corvette C5 (LS1):** engine parts now give about what
  they give a real LS1: headers, cat-back, cold air and a tune about +13%,
  a Stage 1 cam +9%, Ported & Polished heads +11.5% (now ahead of the
  factory Z06 heads), a typical street build (long tubes, cat-back, cold
  air, ported heads, Stage 2 cam) +43%; a full NA race build tops out about
  570 hp. Past about 430 hp it needs bigger injectors and a pump, like the
  real car. Other engines unchanged.
- **Rivals keep their times:** the two regulars on LS1s (Chrome Carla's C5,
  Flint's Z28) were rebuilt to run what they ran before.
- **Try:** a C5 or Z28 on the dyno with headers, a cam and heads.
  **Look out for:** an LS1 car that now feels too quick for its class.

## The game is now called Build Season

- **New name:** Build Season (the title screen, the name under the app
  icon, the browser tab, the share slip and dyno sheet). Tagline on the title screen:
  BUILD • TUNE • RACE. Pixel Dragway keeps its name. Your save carries over.
- **Fuelie heads** for the 350 now cost $800 (was $1,000).
- **Try:** the title screen; add the game to your home screen again if the
  old name sticks under the icon. **Look out for:** "Pixel Drag" anywhere
  it shouldn't be (the strip, Pixel Dragway, keeps its name on purpose).

## Factory upgrades: a higher model's parts for your engine

- **15 new parts, marked Factory in the shop:** they show up only for the
  engines they fit, cost about what a used one does, and give the gain they
  gave the real car (smaller and cheaper steps than the aftermarket parts):
  - **LS1 (Camaro Z28, Corvette C5):** LS6 intake +2.5% ($250), Z06 cam
    +4% ($450), Z06 243 heads +6% ($700). All three on a C5: about 390 hp.
  - **350 (Nova, Willys):** fuelie heads +5%, '70 LT-1 solid cam +8% (with
    a lopey idle and the built engine sound), LT-1 aluminum intake +3%,
    Vortec heads +4% (+8% on the C1500's truck 350).
  - **283 (Bel Air):** the Duntov "097" cam +10%.
  - **5.0 (Fox):** the '93 Cobra's GT-40 intake +4%, GT-40 heads +6%, 1.7
    roller rockers +2%.
  - **440 (Charger):** the Six Pack, three Holley 2-barrels, +4%.
  - **M3:** a CSL-style carbon airbox, +4% at the top of the revs; needs a
    tune (no gain without one).
  - **GTI:** the K04 turbo from the Audi S3 / Edition 30: with a tune it
    runs 17 psi (about 230 hp) and pulls ahead of the stock turbo on race
    gas or E85. **Silvia:** the S15's ball-bearing turbo: spools sooner.
- **Try:** a Corvette C5 with all three LS6 parts on the dyno; the Nova with
  the LT-1 cam (listen to the idle); the GTI with the K04, a tune and E85.
  **Look out for:** a Factory part showing on an engine it doesn't belong
  to, a price that looks off.

## Engines: every car on its real engine, at real crank horsepower

- **Wrong engines fixed:** the Miata now has Mazda's 1.6 (B6), not Toyota's
  4A-GE (the 1.8 BP is in the shop as a swap); the Silvia an SR20DET, the
  GTI VW's 2.0 TFSI (197 hp), the Cobalt SS GM's LNF (260 hp), the
  Lightning its supercharged 5.4 (380 hp, 450 lb-ft), the Charger R/T the
  440 Magnum (the Hemi is a swap now).
- **Real crank horsepower everywhere:** old muscle cars were advertised
  with "gross" numbers (a bare engine on a stand); the game uses what they
  really made in the car: the Hemi 350 hp, the LS6 Chevelle 350, the '57
  Bel Air 160. The dealer and the engine shop show the old ad figure too
  ("350 hp (advertised 425)"). The dyno still shows wheel horsepower.
- **Real torque:** the torque curves now match the real peak torque
  (Supra 315 lb-ft, Cobra 390, Hellcat 650, Fox 5.0 300...). Some cars are
  a touch quicker (a flatter curve), some slower.
- **The Camaros:** the Z28 has the Corvette's LS1 breathing through its own
  F-body exhaust and airbox: 308 hp to the Corvette's 345. A cat-back takes
  it to 330. The automatic Camaro SS runs the L99 (the LS3 with a milder
  cam, cylinder deactivation and a 6,000 rpm limit): 401 hp. The parts
  list names those factory parts.
- **Model years:** the GT-R is the 2013-16 car (545 hp), the 911 Turbo the
  2010-12 car (493 hp).
- **Your cars:** cars on their old factory engine move to the real one
  (their boost, launch and shift settings start over, as after a swap).
  A gearbox you bought that won't bolt to the real engine goes to your
  shelf, and the car gets its factory box back.
- **Rivals** drive the real engines too, on the strip and the circuits:
  some fields are a little slower or quicker (a Charger rival is 2-4 s a
  lap slower on the circuits, a Cobalt 1-3 s quicker).
- **Try:** the Miata, Charger, Lightning, GTI and Cobalt at the dealer
  (look at the engine and power); a Camaro Z28 on the dyno, then with a
  cat-back; a race where the rivals drive these cars. **Look out for:**
  any number that looks wrong to you, a rival field that feels off.

## Engine sound refine: the 305 at 5k, blower whines, every engine checked

- **The built 305 above ~3,500 rpm is a real engine now.** The "a little
  electronic" top was loops the game made from one short rev: a single
  note plus hiss. It now plays a real recording from there to 5,800 rpm: a
  lumpy-cam, tunnel-ram Chevy 350 in a '53 Studebaker revved slowly to
  6,000. It's blended in over a few hundred rpm, so the voice grows raspier
  with the revs rather than switching.
- **The idle and low end are exactly as before** (you liked them).
- **Blower whines aren't test tones anymore.** Centrifugal (the street kit,
  the race centrifugals), Roots and screw blowers now whine with a little
  pitch wander and air through them instead of a pure electronic note.
  Same loudness as before.
- **Every other engine got a check-up** with what we learned: roar taken out
  of the 911 Turbo's top end (it was mostly wind), and the Civic, V6 cars,
  RX-7 and the stock V8s; buzzy in-between revs fixed on the S2000, Supra /
  M3 / Lambo six pool, Skyline, Evo, Civic, RX-7, Beetle, Metro and the
  diesel. Their voices and loudness should sound the same, just cleaner.
- **Try:** your blown 305 (dyno pull and a pass, 3,000 to the limiter), a
  centrifugal blower on anything, the 911 Turbo and the S2000 at full
  revs. **Look out for:** a jump in voice or level around 3,500 rpm on the
  built 305, anything that still sounds synthetic, the idle (should be
  unchanged).

## Engine sound quality pass (the 305 up top)

- **The built 305's top end is clean now.** The first hot-rod build carried
  the recordings' wind and road roar above ~4,800 rpm (that "electric and
  bassy" sound) and a boom around 290 Hz that stayed put while the note
  climbed. The roar is filtered out of the recordings, the top is made from
  the clean revs below, and the boom is cut: more bark, less mud, up to the
  limiter.
- **The Pro Mod (and 1,000+ hp builds)** play the clean hot rod for now: the
  drag car's recording turned out to be mostly roar above 2,000 rpm. A real
  drag recording is on the list.
- **The Beetle** lost most of its rumble up top too.
- **Try:** your blown 305: a dyno pull, then a pass, listening from 4,000 to
  the limiter. **Look out for:** anything still boomy or buzzy up top, the
  idle (should still be deep and lumpy). Clips (first build vs now):
  https://claude.ai/artifact/XXjUwWB7zHPKCoMz9sqvUm

## Fix: wastegate spring on a factory turbo

- An **External Wastegate** (or the Dual Gates) on a **factory turbo** (the
  Evo's, the WRX's, the GN's...) now takes a spring like on an aftermarket
  turbo: **Setup > Engine > Wastegate Spring** (5 / 7 / 10 / 14 / 18 psi).
  Before, the game didn't count the gate as external on a factory turbo
  and said "Requires an external wastegate".
- Its spring starts at 10 psi (what Setup shows), so the Evo's boost range
  with the gate goes from 13.5-20 to 10-20 psi until you pick a spring.
- A diesel with an external gate no longer shows a spring setting (a
  diesel's boost never used it).
- **Try:** the Evo with the External Wastegate: Setup, Wastegate Spring 14
  psi, the boost range follows (14-20).

## Engine sound: built V8s sound built

- **A built classic V8 now plays a hot-rod recording**: a 305, 283, 302,
  350, 454, 572 or 426 Hemi with a **Stage 2+ cam or straight / open pipes**
  switches from the stock show-car sound to a real hot rod's (revving to
  7,000+). Past **1,000 hp**, and on the **billet Pro Mod**, it's a 2,000 hp
  drag car's. Stock engines sound as before.
- **Big cams lope at idle** now on every recorded engine: the idle surges
  and stumbles, more with each cam stage.
- **The VW Beetle** sounds like a Beetle (it was a Subaru).
- Lifting off at high revs no longer plays a sped-up, chipmunky coasting
  sound on engines whose recordings stop low (the classic V8s).
- **Try:** your blown 305: a dyno pull, then a pass, then a 3D race (listen
  at idle for the lope). Then a stock car for the difference. **Look out for:** a voice that
  changes character in the middle of a rev, anything too loud or quiet next
  to other cars, a click or gap. Before/after clips:
  https://claude.ai/artifact/XXjUwWB7zHPKCoMz9sqvUm

## Fix: picking how you get to a race day

- A race day still goes the way you went last time, but the card now shows
  how as its **first chip, in blue: 🚗 Drive it ▾** (or Drive + trailer,
  Flatbed, Tow it). **Tap it** to open the load-up and pick drive, the
  trailer, the flatbed or your truck again. (It used to be a small "Change
  load" link under the card, easy to miss and cut off on a phone.)
- **Try:** Race > Drag (or the Race Day screen): tap the blue chip, pick the
  trailer, enter. **Look out for:** a race-day card without the chip after
  you've raced once.

## Watch your driver race in 3D

- **Race entry:** pick one of your hired drivers and a **Watch in 3D** chip
  shows (wherever you could drive that race yourself). On, the race happens
  now, on screen: your driver drives it on the autopilot at their own pace,
  with their own mistakes, and **the 3D race is the result**. Off, it runs in
  the background as before.
- **Watching:** 1x / 4x / 8x and **Skip to the flag** bottom left; your calls
  bottom right: **Push** (a little quicker, more mistakes, more tire wear),
  **Normal**, **Save it** (a little slower, cleaner, easier on the tires).
  The menu's Retire is now **Skip to the flag** (leaving runs it to the end
  fast); no Restart.
- **Rivals and prizes at your Settings difficulty**, as when you drive. The
  results say "Watched in 3D" with your calls and mistakes; the payout line
  names your driver.
- **Night Series:** the season's card has **Watch it in 3D ▶** next to Run
  round. Endurance with two hired drivers, team races and Hot Laps can be
  watched too.
- **Speeds:** the old 16x is now **8x** everywhere: the endurance
  co-driver's 1x / 4x / 8x, and the track map's race speed is two chips,
  **4x | 8x**, the one it runs at lit (on the race card and while you watch).
- **Try:** an open race at Pixel Raceway with a hired driver, Watch in 3D,
  tap Push for a lap, then 8x, then the ❚❚ menu's Skip to the flag. A Night
  Series round from the season card. **Look out for:** your driver stuck
  behind a car for long, the buttons covering something on a small phone,
  a result that feels very different from how races ran in the background.

## More tire sizes (drag slicks and the gaps)

- **Drag slicks:** the **28x10.0-15** and the **28x10.5-15** (the most-run
  street/strip slick), the tall **30x9.0-15**, the **31x10.5-15W** and
  **33x10.5-16W** (Outlaw 10.5's tire) and the Pro Mod **34.5x17-16**. On a
  15 in wheel the 9 and 10 in widths now have two heights, the 10.5 four.
- **Radial slicks:** 29.5x10.5R15, 30x9R15, 32x14R15.
- **Street slicks (DOT):** 26x10.5, 26x11.5, 28x12.5, 30x12.5-15 and
  26x11.5-17. **Drag radials:** 235/60R15, 315/50R17, 275/45R18, 305/35R19,
  275/40R20.
- **Classic street tires** (Sport): 235/60, 255/60, 275/60R15 and 295/50R15
  for the muscle cars on 15s.
- Also fixed: the tire shop's step chips had picked up the gearbox window's
  styling; they look as before again.
- **Try:** the Monte: Rear Tires > Drag Slick > 15 in > 10 in: the 26 and the
  new 28. A Nova or Chevelle: the 28x10 fits the stock wells, the 28x10.5
  needs tubs. **Look out for:** a size that won't fit where it should, or
  fits where it shouldn't.

## Real gearboxes, built in stages

- **Every gearbox is a real one now, sold once:** the TH400, Powerglide,
  200-4R, 4L60E, 4L80E, T-5, T56, Muncie, 727, the imports' own boxes (V160,
  Getrag 233, GR6, the Honda and Mitsubishi transaxles...). Parts >
  Transmission lists the boxes that **fit your engine**, the **race boxes**,
  and (folded) **any other rear-drive box with an adapter** ($600 manual,
  $700 automatic, fitted).
- **Build your box up:** the **Build it up** button on your box opens its
  window: **Holds N lb-ft vs your engine**, then **Stock · Stage 1-4**
  where real builders sell them (frictions and a shift kit, then drums and
  sprags, 300M shafts, a billet case). Some boxes top out and say what to
  go to next. A stage costs the build and 8 h in the shop; Stage 1-2 open
  at Class 1 section 3, Stage 3 at Class 2 section 3, Stage 4 at Class 3.
- **What's inside:** the box's parts and what each holds; the weakest goes
  first. A break says what went ("The input shaft snapped and took the
  drums and hubs"); sometimes the box **grenades** (a new box). The shop
  bill lists it, and **while it's apart** offers the next stage for the
  difference.
- **Cars' own boxes fixed:** the '68 Nova has its Powerglide (TH400 or
  Muncie at the dealer), the Charger its 727, the Aventador its ISR, the
  Beetle its own transaxle; the M3 can come with the SMG. The Nova, Charger,
  Aventador and Willys run slightly different times stock.
- **Swaps:** a sideways engine swapped in brings its own transaxle (a K20
  brings the K box); a rear-drive box from another engine pays an adapter.
  The Beetle, 911, Aventador and GT-R keep their own box; the STI and R34
  their own or the sequential.
- **Old saves keep what's in:** each box becomes its real box at the
  lowest stage that holds at least as much.
- **Try:** the Monte: Parts > Transmission > Build it up: Stage 2 (500
  lb-ft, $2,500) holds the turbo. **Look out for:** a box offered that
  shouldn't be (or missing), a stage price that feels off, a break or bill
  that reads wrong.

## Car classes: two ratings, the restrictor plate

- **Every car has two ratings**, a number and a letter (bigger is quicker):
  **circuit** (from the ideal lap: D up to 400 = Club, C Touring, B Sport,
  A GT, S GT Pro, R Unlimited) and **drag** (from the 1/4 mile, lettered
  like the drag classes). They show in the garage, at the top of Upgrade >
  Parts, and in a part's window (before and after, with **"Takes you out of
  Club"** when a part would).
- **Race cards:** circuit road cards show the class letter with ✓ or ✗ for
  your car; the badges show the class and your rating (drag: the field's
  letter next to yours).
- **Open races use the career's six classes** now (Club Cup D, the new
  Touring Cup C, Sport Series B, GT Challenge A, Supercar Trophy S,
  Unlimited GP R).
- **Restrictor Plate Set** ($300, Bolt-Ons, opens with the first turbo):
  Setup > Engine > Restrictor, Open down to 50% air. One plate: it comes
  out when you enter a drag race and goes back in for a circuit race, 10
  minutes each, offered like the tire swap (one window when both are due).
- **Try:** the turbo Monte: fit the plate, step it down in Setup until the
  Club card shows D ✓, then race the Club. Then a drag pass: it offers to
  pull the plate. **Look out for:** a rating that seems off for a car, a
  plate that doesn't come out or go back in.

## Fix: wastegate springs past the draw-through's limit

- On a draw-through the springs now stop at **10 psi** (the most the kit
  takes): a 14 or 18 psi spring held the gate shut past it, so boost was
  stuck at 10 with no range. Your 14 runs as the 10; the spring row says
  why. For a range below 10, pick the 5 or 7 psi spring. More than 10 psi
  needs a blow-through carb or EFI (Fuel & Spark).
- **Try:** the Monte: Setup > Wastegate Spring (now 5 / 7 / 10), then Boost.

## Front wheels fit in an hour

- Fitting front wheels is now 1 hour of work, the same as the rears (it
  was 2). **Try:** fit front wheels and check the work bar says 1 h.

## A wheel or tire on both sets

- **Use on both sets:** in Upgrade > Parts, a wheel or tire slot, pick the
  other set: when your drag set has something different there, an **ON
  YOUR DRAG SET** box offers **Use on both sets**. No second pair to buy;
  it's fitted like any wheel or tire (the job). If that set's tires don't
  go on those wheels, the tires come along too.
- **A shared part is one part:** one wear, and it stays on when you swap
  sets. The set bar lists what's on both.
- **Fitting over a shared part asks:** Both sets, or only this one (the
  other set keeps what it had, nothing lands on the shelf).
- **Remounts:** a wheel on both sets with a different tire on each (or
  tires on both on different wheels) means the tires are remounted at
  every swap: an hour more a pair (the swap window says so).
- **Old saves:** parts that were the same on both sets are now one part
  on both. If your wheels are on both and the tires differ, your swaps now
  take 1 h 30 min.
- **Try:** your 18s and the front tires: Circuit set > Front Wheels >
  Use on both sets. **Look out for:** a part showing up twice (on the
  shelf and on a set), or a swap time that seems wrong.

## Wastegate springs, a truer boost creep, no intercooler on a draw-through

- **Pick your wastegate spring** on the external gates (External Wastegate,
  Dual Gates): Setup > Engine > Wastegate Spring, 5 / 7 / 10 / 14 / 18 psi.
  The spring is the least boost it runs, so a 7 psi spring runs a clean
  7 psi with no creep.
- **Boost creep is truer:** it comes from how small the turbo is for the
  engine, and it's worse at a low target. A T3/T4 on a 5.0 creeps a lot on
  its internal gate; a big turbo or a small engine hardly at all. A ported
  gate still halves it, an external gate still stops it.
- **No intercooler on a draw-through:** fitting the kit sends the
  intercooler to your shelf (sell it there), and it can't go back on with
  the kit. A car that had both gets the intercooler on the shelf.
- **Try:** the boosted Monte: Wastegate Spring 7 psi, Boost 7. **Look out
  for:** creep on a car that didn't creep before (or the other way round).

## A fix: the hot-charge tip on a draw-through

- On a draw-through the "Hot intake charge" note told you to add an
  intercooler, which can't help there. It now points to water-meth
  injection (Power Adders), or E85 or methanol through an alcohol carb.
  Water-meth takes the owner's Monte from 78 C to 60 C at 10 psi.

## A Draw-Through Kit: boost on the carb you have

- **New in Fuel & Spark: the Draw-Through Turbo Kit** ($400, Sport). It
  shows on a carbureted engine once a turbo or centrifugal blower is on.
  It moves the carb ahead of the turbo, so the factory carb (or any
  4-barrel) runs **up to 10 psi**.
- **No intercooler on it** (the parts list says it does nothing), but the
  fuel cools the charge as it evaporates, so a 305 is good to about 10 psi
  on pump gas. The carb's size caps the power: a bigger carb helps.
- More than 10 psi is still the Blow-Through 950 carb's or EFI's job.
- **Try:** the boosted Monte: fit the kit, then Setup > Boost Pressure.
  **Look out for:** a turbo car that still shows 0 psi with the kit on.

## A fix: a turbo on a carb says why it makes no boost

- **A factory carb can't take boost** (a turbo blows into it, and only a
  sealed blow-through carb or EFI holds that), so a turbo on the stock
  Quadrajet stays at 0 psi. That was the rule already, but the game only
  said it behind the "?". Now Setup > Boost Pressure says it under the
  slider, the turbo's shop window warns before you buy, its line in the
  shop says it, and the parts list marks the carb "Can't take boost".
- **What fixes it:** Fuel & Spark > Carburetor & Induction: the Blow-Through
  950 carb (it shows once a turbo is on) or the Holley Sniper EFI; both
  open at Pro level.

## Wording cleanup

- **Menus point to the right places:** hints that said "Upgrade > Tune"
  now say Upgrade > Setup, and the other old paths (Fuel & Spark, Wheels &
  Tires, Test laps, moving house, saved setups) are fixed.
- **The drag tab "Test & tune" is now Practice** (practice passes and the
  license tests), so it isn't mixed up with the Test & Tune event.
- **"Clear 3" everywhere:** a section opens when you clear 3 of its 4
  events (on the circuit only a win clears one). The face-down cards, the
  "?" notes and the locks all say it the same way.
- **Classes are named one way:** "Class 1 · Backroad Beaters", "Circuit 1 ·
  Club", on the Garage, This Week and the Race menu.
- **This Week's footer is gone.**
- **Look out for:** a hint still pointing somewhere that doesn't exist.

## Spare tires that are too wide

- **A spare tire set too wide for the car's wheel wells** can't be packed
  or swapped on any more (it used to go on and leave the car unable to
  race), the same as a set that's too tall. It says why, and "tubs make
  room" where tubs would.

## The career as picture cards

- **Race > Drag and Race > Circuit are picture cards now**, like the street
  spots: the races you can enter, **soonest first**, each with its car (drag)
  or its track (circuit), the date and the purse. Tap one for its poster.
- **Locked races are hidden:** the next section is one face-down card ("4
  races, finish 3 in section 1 to open"); later sections don't show. A
  section you've done folds into one card (tap it to see its races again).
- **The King is the last card, with their car** (the prize), dark until the
  sections are done; tap it for King nights. On the circuit, the
  Championship's rival and their car.
- **One progress line** (S1 ✓ ─ S2 ●○○ ─ S3 ─ KING) instead of the boxes,
  the legend and the rule lines. The "?" beside it has the rules.
- **Only the classes you've reached** (◀ ▶ beside the class's name), and a
  line for the next one. A new class shows its name big the first time.
- **New races arrive:** a section's races flip in with NEW until you look.
- **Fewer tabs:** Road, Test & tune, Clubs & series, Track Kings. The King
  is on the Road; **Season** (beside the class's name) has sponsors and
  standings. On the circuit, **The field** shows the regulars.
- **Controller:** cards scrolled off the side of a row can be reached again.
- **Try:** a new game, win section 1, watch section 2 arrive; the circuit
  side. **Look out for:** a race you expected but can't find, cards in an
  odd order, NEW that doesn't go away.

## Spare tires on an AWD car: all four

- **An AWD car's spare tires (Upgrade > Pit gear) are a set of four now:**
  both axles' tires on their own wheels, priced and packed as four, and
  the pit crew swaps all four (an hour instead of half). The job says
  both axles' wear.
- A pair you bought before still swaps the rears on an AWD car (it says
  the fronts stay).
- **Front-drive cars:** checked; their spare set is the front pair (the
  ones that drive and wear), as it should be.
- **Try:** an Evo or STI at a race day with a spare set packed, worn tires,
  swap in the pit. **Look out for:** the fronts' wear not resetting.

## Install the game on an Android phone (it updates itself)

- **In Chrome on the phone:** open the game's page, tap ⋮, then "Install
  app" (or "Add to Home screen"). A Pixel Drag icon goes on the home
  screen; it opens full screen and landscape, and every launch loads the
  latest version. The save is the same as in Chrome on that phone. It
  needs a connection to start.
- The game now has proper Android icons (192 and 512 px, and one padded
  for Android's round icon masks).
- **Look out for:** the icon cut off on the home screen, or the game
  opening with Chrome's address bar showing.

## Ray's tire pick can be a race slick

- **Ray now picks the most launch grip, slicks included.** When his pick
  isn't street legal, it has a red NOT STREET LEGAL tag, he says a cop can
  write you up for it on the street, and a line under it names the best
  street-legal tire (with its own Show me).
- **Try:** a car with tubs and the slicks open. **Look out for:** the tag
  on a tire that is street legal (DOT street slicks are).

## A fix: the rev limiter hint on fuel-injected cars

- **Setup > Engine's locked Rev Limiter** on a fuel-injected car (the Fox,
  the Miata) now says it needs a Standalone ECU. It used to offer the rev
  limiter box and the CDI box too, which only work on carbureted engines.

## The controller reaches everything

- **Every card, tab and list row** takes the highlight now: the parts
  list, the race menu's rail (This Week, Drag, Circuit, Street, Events),
  the tuner's tabs, the dealer, the Guide's topics, calendar days, the
  tire shop's cards (they were skipped before).
- **Sliders and lists:** left and right step them (volume, tune sliders,
  pickers); A ticks a box.
- **Try:** an evening with the pad alone, tuning included. **Look out
  for:** anything the highlight skips or can't change.

## The tire shop in steps, and 150 tires

- **Tires are picked in steps:** the type first (cards with grip, life and
  street bars), then the rim size, then the width, then the height. A
  breadcrumb and Back on top. Your drag set opens on the drag tires, your
  circuit set on the track tires.
- **Sizes that won't fit are greyed** and say why (too wide: needs tubs,
  too tall, doesn't clear the brakes).
- **Another rim size brings wheels:** its window offers wheels in that
  size to buy with the tires.
- **Ray's pick** on top: the tire he'd fit for this set (the most launch
  grip that's street legal for the drag set, the most cornering grip for
  the circuit set, the lightest front runner for a rear-drive car's
  fronts). "Show me" jumps to it.
- **150 tires in twelve types:** new Extreme (200 treadwear, between
  Performance and R-compound), Street Slick (DOT slicks, street legal),
  every real width step. The old A052 / RT660 sizes are Extreme now; the
  ET Street is a Street Slick. Tires also wear by type now (Economy lasts,
  Extreme and R-compound go fast).
- **Try:** fit a circuit set from scratch; try a bigger rim with its
  wheels. **Look out for:** a size you'd expect that's missing, a greyed
  size that should fit, Ray picking something odd.

## An open lock for unlocks

- **The 🎁 is now a 🔓** on event cards, the circuit entry line and the
  street crews' rewards: winning there opens something new to buy (it was
  never a free part).

## Hot Laps: the second-quickest, rewinds that count, no ghost

- **Win a Hot Lap by beating the second-quickest regular:** the quickest
  one sits it out (the entry's target says whose lap to beat).
- **Rewind fixes a mistake:** go back before you left the track and the
  lap counts again if you finish it clean (Hot Laps and best laps alike).
- **The Hot Lap ghost is off by default** (Ghost in the pause menu).
- **Try:** a Hot Lap: run wide, rewind, finish clean. **Look out for:** a
  lap that still says it doesn't count after a rewind.

## A controller everywhere

- **Menus:** the D-pad or left stick moves a yellow highlight, A presses,
  B goes back, LB and RB switch tabs, the right stick scrolls.
- **Drag races:** RT is the gas (as far as you press it), A, X or RB the
  race button (stage, burnout, shift), Y the nitrous.
- **3D races:** as before, and the pause menu works with the pad too (B or
  Start drives on). The full list is in the Guide (Settings).
- **Try:** a whole evening with the controller: the garage, the shop, a
  drag race, a circuit race. **Look out for:** a button the highlight
  can't reach, a press that does nothing, the highlight jumping somewhere
  odd.

## Carb engines' rev limit, 3D race sounds, a cleaner race screen

- **A stock carbureted V8 has no rev limiter now:** it revs past the
  factory redline until the valves float (the Monte's 305 to 5,600). Keep
  an eye on the shift light. The Beetle keeps its factory limiter.
- **Adjustable Rev Limiter** ($200, Fuel & Spark, carbureted engines):
  set your limit in the tuner. The CDI box has one built in (it says so
  now).
- **3D races sound like races:** your shifts (and the turbo's blow-off),
  the limiter, the tires squealing in a slide or a lock-up, and the
  engines of the two cars nearest you, left or right.
- **The race screen** drops the ahead and behind names.
- **Try:** the Monte with the stock 305 (rev it out), then the rev
  limiter box; a race with rivals close, with sound on. **Look out for:**
  the frame rate with three engines playing, sounds that stick after a
  pause.

## The 3D races: car models, dashboards and a mirror

- **The rail dragster looks like one:** a narrow rail, big slicks, the
  engine behind you and the wing up high.
- **Pickups have open beds.** The gasser shows its blower and stacks, and
  the Pro Mod's hood scoop is its real width.
- **Four dashboards in the cockpit view:** modern; classic (cars from
  before 1980, the dash painted your car's colour, chrome gauges); race car
  (the Pro Mod and the rail: a cage, shift lights, a butterfly wheel);
  truck (a big flat dash, and you sit higher).
- **A rear-view mirror** at the top of the cockpit view, with the cars
  behind you in it. Switch it off in the pause menu (Mirror).
- **Try:** the cockpit view (CAM) in a few kinds of car, and a race against
  rivals in a pickup or the rail; watch the mirror when someone's close
  behind. **Look out for:** a dash or mirror that covers too much road,
  numbers too small to read on the phone, the frame rate in the cockpit
  view (the mirror draws the scene a second time).

## Fixes: AWD tire wear, two big turbos, Style > Wheels

- **AWD cars wear their front tires too** (by the weight on them). Both
  axles show on the car, the pit and the race-day card, and fresh tires
  fit both; worn fronts cost grip. Rear- and front-drive cars are as before.
- **Two turbos for a big inline six or the VR38:** the 102mm single
  ($28,000, about 3,000 hp on a full-race 2JZ; slow to wake, and weak on a V
  engine) and twin 8885s ($32,000, close to 3,000 hp on a full-race VR38 or
  2JZ). Level 5, in Turbo.
- **Style > Wheels:** "Go to Wheels & Tires" opens the wheels now (it could
  land on the last part you looked at).
- **Try:** an AWD car through a few passes (the wear on both axles, then
  Fit fresh), a built 2JZ or VR38 on the new turbos at the dyno, and Style >
  Wheels after opening another part. **Look out for:** AWD tire bills that
  feel too high, and the 102mm on a V engine (it should feel lazy).

## From the idea sweep: the wall, texts from rivals, share your slip

- **The wall** (Street): the street's names from the bottom up, the spot
  bosses, the wanderers and the Kings. Beat them all.
- **Rivals text you** after you race them (crews, bosses, wanderers).
- **Share** on the timeslip and the dyno: the slip or the dyno sheet as a
  picture, to send to a friend.
- **The garage shows your next race** with its Go button.
- **The shop:** short lock lines on the part cards, and the Upgrade tabs fit
  the screen (Packages is Packs, Logbook is Log, Pit & Trailer is Pit gear).
- **Try:** Share on a slip (does the share sheet come up?), the wall, a
  crew race and the text after it. **Look out for:** texts that come too
  often, and the share on the Android app.

## Street crews and bosses

- **Each street spot has a crew:** three regulars and a boss, in cars from
  the next class up, so they're something to build toward. Call one out for
  the spot's middle bet.
- **First wins pay:** regular 1 a purse, regular 2 an **early part** (one
  part from the next level up, before you've opened it, like a drag radial
  at Downtown), regular 3 a purse.
- **Beat all three and the boss texts you.** Beat the boss for a bigger
  early part and a purse. A loss costs the bet; try again another night.
- **Try:** Downtown's crew (Street > Downtown Lights), then look for the
  early part (NEW in the shop) and the boss's text. **Look out for:**
  crews that feel too easy or too hard, and early parts that don't make
  sense for your car.

## The new Race menu, and street races you can win

- **The rail is This Week | Drag | Circuit | Street | Events.** Drag has
  your strip road, King, standings, sponsors, test & tune, clubs and the
  Kings. Circuit has the circuit road, open races, test laps and the Circuit
  King. Events has car shows and your own events.
- **Street is new:** the city map is gone. The four spots are cards; tap
  one for tonight's three challengers: **Easy** (pays half your bet),
  **Even** (pays the bet) and **Tough** (pays double). They're sized up for
  that night, so they're beatable now. Each races you once a night.
  Smaller bets: Downtown $100-$500, up to the Runway's $1,000-$5,000.
- **Midnight Madness** is Wednesday's betting at the strip (it used to be
  called Grudge Night, like the career's events).
- **Try:** a street spot on a weeknight (all three), Midnight Madness on a
  Wednesday, and finding things you used before (test & tune, clubs, open
  circuit races, the Promoter). **Look out for:** anything that's hard to
  find now, and Easy/Even/Tough that don't feel right.

## Fewer words, part 2

- **Race results:** WIN or LOSE, the money and one line: what happened, or
  after a loss a tip ("Their car ran 0.28s quicker"). **Details** has the
  money line by line, wear and the rest.
- **The tour** is 4 quick pointers; the first-time cards are one sentence.
- **The load-up** comes up once. After that a race day goes the way you
  went last time; **Change load** on the event card picks again.
- **The pit** shows your car only when something needs you (a warm engine,
  worn tires, damage); otherwise "Ready to race".
- **Sponsors:** the contract is a progress bar; **Terms** has the rest.
- **Where you stand** (circuit entry) is a bar: the rivals' range, your car,
  your best lap. Quicker is to the left.
- **This Week's Go** jumps straight there (it asks only if bills are due on
  the way).
- **Try:** a few race days in a row (the load-up only the first time), a
  loss on the street (the tip), the Sponsors tab, a circuit entry.
  **Look out for:** anything you miss that used to be on screen.

## Fewer words, part 1

- **Event cards are posters now:** name, when, a row of chips (distance,
  field, pay, entry) and the button. **Details** on a card shows the rest.
  A 🎁 means winning it opens something.
- **Unlocks after the fact:** no more lists of what an event opens. Win,
  and Uncle Ray texts you what's new at the shop; the shop marks it NEW.
- Lock lines are short ("🔒 Win 3 in section 2"); tap the button for the
  full reason.
- **Try:** the strip's, the circuit's and the street start's cards; win an
  event that opens parts and look for Ray's text and NEW in the shop.
  **Look out for:** anything you miss on a card that should be up front,
  and a win that opened something without a text.

## Two sets of wheels and tires

- **Reload first** (browser menu, reload): Settings should show the new
  build. Your old copy was from before part 3.
- **Every car can have a drag set and a circuit set** of wheels and tires.
  In Upgrade > Parts, open a wheel or tire slot: pick **Drag set** or
  **Circuit set** at the top and fit parts to it as usual. ● marks the set
  on the car.
- **Drag races need the drag set, circuit races the circuit set.** If the
  other one is on, the race offers the swap: 30 minutes yourself, or the
  shop for $60. Until you fit something different, the two sets are the
  same and nothing changes.
- **Try:** drag radials on the drag set, track tires on the circuit set;
  enter a circuit race, then a drag race. **Look out for:** a swap offered
  when it shouldn't be (or not offered), the circuit rating using the
  wrong tires, and anything wordy.

## A new game starts on the street (career rework, part 4)

- **New games only.** Start a new career to see it; your current save
  plays as before.
- **The street start:** before the strip and the track, four races at
  night (Race > Career > The street). Two **street nights** on Friday
  nights: a list of callouts (three, then four), slowest first, one race
  each, lose one at most, $50 for every callout you beat. Two **night
  sprints** on Saturday nights: 2 laps of Bayview Airfield, then the
  Downtown Grand Prix, from the back of a handicap start. Drive it
  yourself or send Danny. $80 to win. Nothing to enter.
- **You start on stock parts.** Each street win opens a group of Street
  level parts: night 1 the engine bolt-ons, night 2 the 50-shot and the
  drivetrain basics, sprint 1 wheels, tires and pads, sprint 2 the
  suspension and weight basics. The shop's lock tags say which race.
- **Both street nights open the strip's career; both sprints open your
  team's circuit career.**
- **The street racers fit the car you pick,** so every starter can win.
- **First-time cards:** the first time you meet something (the pit, a
  list night, Test & Tune, a Shootout, the handicap start, Hot Laps,
  nitrous...), a short card says what it is. An old save only gets them
  for the new kinds: Hot Lap, Feature, Test & Tune, Shootout, Grudge Night
  and the handicap start.
- **Try:** a new career with the Beetle or the Metro, and one with a quick
  starter (the Camaro V6); lose a street night and run it again; drive a
  sprint and send Danny to the other. **Look out for:** a race you can't
  win, the cards (too many? the right moment?), the shop's lock tags,
  Ray's texts, and anything that still sends a new player to the strip
  first.

## The drag career's new start (career rework, part 3)

- **Drag class 1 (Backroad Beaters) is three sections now**, each a
  **Test & Tune**, a **Grudge Night**, a **Shootout** and a Street night.
  No Heads-Up, Bracket or No-Prep in class 1 any more.
- **Test & Tune** (Wednesday nights, no entry): three passes against the
  clock, the best counts. Beat the target (the middle regular's time) to
  finish it.
- **Grudge Night** (Wednesday nights, no entry): a card of heads-up races
  at the strip on a prepped eighth, slowest first. Lose one at most.
- **Shootout** (Saturdays): one time trial pairs you with the regular
  nearest your time, then best of three.
- **Class 2 (Rookie Nights):** your first Brackets and No-Prep nights, 8 cars
  with one time trial and 3 rounds, plus a Shootout or a Grudge Night each
  section. Heads-Up with qualifying starts in class 3.
- **Lost an event? Run it again now**, for its entry (Street, Grudge and
  Test & Tune nights are free), or wait for next week. A rerun counts only
  the races you win in the standings.
- **Sponsors** in classes 1 and 2 ask for Shootouts, Test & Tunes and Grudge
  Nights instead of the events those classes don't have. Old saves: class
  1 and 2 wins carry over by kind, and a signed contract follows.
- **Try:** a Test & Tune, a Grudge Night and a Shootout (lose one, then Run
  it again), a class 2 Bracket, and an old save. **Look out for:** the
  Test & Tune target, the Shootout's pairing (nearest your time trial),
  the Wednesday night schedule, anything still saying "five sections" in
  class 1, and the money (class 1 now pays more per pass: balance later).

## A new circuit career layout: Hot Laps, Features (career rework, part 2)

- **Club (circuit class 1) is three sections now**, each a **Hot Lap**, a
  Sprint, a Night race and a **Feature**. No Spec or Endurance races in
  Club any more.
- **Hot Lap:** you against the clock at Pixel Raceway. You start rolling
  down the back straight, take the last corner, and one flying lap counts.
  The target (the quickest regular's lap) is on screen with your gap to it
  and a ghost car at its pace. Off the track or rewound? That lap doesn't
  count; keep going, the next one does. A hired driver can run it too.
- **Feature:** the long race of each section, about 8 minutes, on a
  different track each section, from a handicap start, paying 1.5x per
  minute.
- **From Touring up:** Sprint, Spec, Night and Feature in each section;
  Endurance takes the Feature's place in Touring's last section and in
  sections 3 and 5 from Sport up.
- **Old saves:** a Spec or Endurance win where a section now has a
  Feature counts as that Feature; if you'd got past Club's old section 3,
  Club's three sections stay done.
- **Try:** a Hot Lap driven yourself (Restart, going off, rewinding), one
  sent with a driver, a Feature on a street circuit at night, and an old
  save's circuit career. **Look out for:** the rolling start (where you
  begin, the speed), the target and gap, the Feature's length, anything
  that says "five sections" in Club, and a Hot Lap target that's out of
  reach (in the starter Miata it is: we'll balance later).

## Short circuit races with a handicap start (career rework, part 1)

- **Circuit races are short now:** 2 laps (Route 99: 1), about 2-3
  minutes (Pixel Raceway about 3-4). Endurance races keep their length.
  Championships are feature races of about 8 minutes.
- **A handicap start**, touring-car style: the field lines up slowest
  first, quickest at the back, and the quicker your car, the further back
  you start (never on pole). Every race is a fight through the pack. The
  entry screen says about where you'll start. Championships and endurance
  races keep qualifying (your best Drive a lap there).
- **Money per minute stays the same:** shorter races pay less each (and
  cost less to enter, and drivers' wages are lower); Championships and
  endurance pay 1.5x per minute, so they're worth the time.
- **Difficulty retuned for it:** on Normal, a good drive in a car at its
  class's limit wins about half the time; Easy most of the time; Hard
  takes a very good drive.
- **Try:** a few Club sprints and night races on Normal, then Easy and
  Hard. **Look out for:** races that feel unwinnable or too easy, the
  start (where you line up, getting through the pack in 2 laps), pile-ups
  at the start, money that feels off.

## Nitrous on the circuit (a rough first version)

- **Nitrous now works on a circuit, in the Unlimited races only** (the
  career's Unlimited class, the Circuit King and the Unlimited GP).
  Everywhere else the bottle stays shut, and the entry screen says so.
- **Tap ARM** (top of the screen, by PIT) and it sprays whenever you're
  flat out above 3,000 rpm; it stops when you lift, brake or shift. The
  dash shows the bottle left (blue when armed, bright while spraying).
- **The bottle runs down fast:** a 150 shot empties a 10 lb bottle in
  about a lap and a half of spraying everywhere, so save it for the long
  straights. It's full at the start of every race and every Drive a lap;
  the endurance stop swaps in a full one; the power fades as it runs low
  (the Bottle Heater keeps it strong longer).
- **New part: a 15 lb bottle** (Power Adders, with a nitrous kit, $376):
  lasts half as long again, and at the strip it loses less pressure each
  pass.
- A best lap set spraying (Drive a lap) is marked N2O; in classes where
  the bottle's shut your grid slot uses your best lap without it. Hired
  drivers ration the bottle over the race.
- **Try:** an Unlimited GP with a nitrous car: ARM it, see how long it
  lasts and where it helps most; Drive a lap with and without it.
  **Look out for:** the car getting loose when it sprays, the bottle
  running out too soon or lasting too long, the ARM button where it
  shouldn't be. The numbers are easy to change.

## Which build you have, and a bug report button

- **The last line of Settings shows the build**: its date and a short
  code. If two phones show different builds, the older one hasn't picked
  up the update yet: close the game and open it again.
- **Settings > Bug report > Copy**: copies the build, the phone's details
  and your save as one text. Paste it in a message with what happened:
  the game you were in can then be loaded exactly as it was. (Restore save
  takes a pasted bug report too.)
- Behind the scenes, every update is now checked automatically before it
  reaches you; a broken one isn't published.
- **Try:** open Settings and read the build line; tap Bug report > Copy
  and paste it somewhere. **Look out for:** a build line that doesn't
  change after an update, or Copy doing nothing.

## The racing line no longer flashes red on a straight

- Flat out on a straight, close to the ideal lap's speed, the line just
  ahead of the car could turn red for a stretch with no braking coming.
  Fixed: the line stays green where the ideal lap is flat out; red still
  shows ahead of a corner when it's time to brake.
- **Try:** a lap of Route 99 Loop or Bayview Airfield (their long
  straights showed it most), then Downtown. **Look out for:** any red on
  a straight that isn't before a corner, or a corner where the red now
  comes too late to brake.

## Difficulty for the races you drive, and rivals who make mistakes

- **Settings > Difficulty: Easy, Normal or Hard** (next to Text size), for
  the circuit races you drive yourself. Easy: rivals 4% slower, prizes 20%
  less. Hard: rivals 2.5% quicker, prizes 25% more. Normal is the game as
  it was. Your hired drivers' races don't change. A race keeps the setting
  it was entered at.
- **Rivals make mistakes now**: now and then one locks up or runs wide
  into a corner and loses one to three seconds, as they always did in the
  races your hired drivers run.
- **The entry screen shows where you stand** when You is picked: the
  rivals' lap times at that track (at your setting), your car's ideal lap
  and your best driven lap there. The prizes shown are at your setting,
  marked (Easy) or (Hard); so is the result.
- **Try:** a race on Normal, then the same on Easy and Hard; watch the
  rivals ahead for a slow moment into a corner. **Look out for:** a
  mistake that looks odd (a rival crawling, stopping, or causing a pile-up
  behind it), the "Where you stand" line not matching how the race feels,
  prizes paid that don't match the entry screen.

## Endurance races and the Circuit King, driven: pit stops and your co-driver

- **Endurance races (and the Circuit King) are drivable.** You and a hired
  co-driver share the car; "Swap who starts" on the entry screen decides
  who goes first.
- **Press PIT** (top of the screen) in your stint: at the end of that lap
  the car takes itself into the new pit lane at Pixel Raceway, stops at its
  box (a panel shows the driver change, the fuel and tires, and counts
  down) and comes back out. Forget to stop and it boxes on your last lap
  but one.
- **Your co-driver's stint**: they drive your car; watch at 1x, 4x or 16x,
  or skip to the flag. If they start, skip to your stint and take over at
  their stop.
- Rivals make their stops too, on their own planned laps.
- Every career race and open race can now be driven yourself.
- **Try:** an Endurance race starting yourself (press PIT around halfway),
  then one with your co-driver starting; the Circuit King if you've got
  there. **Look out for:** the car not turning into the pits, a stop that
  takes far too long or too short, positions after the stops, your
  co-driver's pace.

## Cars no longer sink into each other

- Cars now stop at their bodywork: in a bump or when two cars lean on
  each other they overlap by 3 cm at most (it was up to 20 cm in a tight
  pack). Bumps still feel soft and do no damage; the knock you feel in a
  pack is a little gentler.
- **Try:** a race in a tight field (a downtown night race is the busiest),
  nudge the car ahead, run side by side through a corner, and lean on a
  rival. **Look out for:** cars that still look sunk into each other, a
  shimmer or shaking when two cars are pressed together, or cars that
  bounce apart harder than before.

## The racing line starts at your car's nose

- The line is no longer drawn under or behind your car, so it doesn't
  change colour under you any more. It starts just ahead of your front
  bumper.
- From the chase camera that leaves only a thin line ahead (it was the
  part between the camera and the car you could see most of); from the
  cockpit you see it starting a few metres past the bonnet. A wider line,
  colours that don't move, and a brake marker are parked ideas if you want
  them later.
- **Try:** a race in the chase camera and in the cockpit, both line modes
  (Full, Braking & turns), and a rewind. **Look out for:** bits of line
  missing ahead of the car, or line left showing under it.

## Spec races you can drive; top-class rivals at their proper pace

- **Spec races are drivable**: in your own car built to the spec, or in the
  rented series car. In a rental, a hard hit on a wall or another car (a
  big thud) bends it: "Rental bent" flashes and a quarter of the rental fee
  is charged after the race. **Rewind before the hit and it's undone.**
  Scrapes and rubbing don't count.
- **Top-class rivals now run their planned pace.** Rivals whose cars were
  scaled up a lot (the fast classes) were running 3-12% slow; fixed (their
  gearing now stretches with the extra speed), so fast-class races are as
  hard as the career means them to be.
- Fixed: on a Spec race's entry screen the rental was picked but didn't
  show as picked until you tapped it.
- **Try:** a Spec race in the rental: bump a wall hard, rewind, then finish
  clean; a race in a fast class (GT, GT Pro, Unlimited). **Look out for:**
  a bill for hits you rewound away, light scrapes being charged, fast-class
  rivals now too quick.

## Drive more races yourself: Championships, open races, the Night Series, team races

- **The career's Championships** are drivable, like the Sprints.
- **Open class races** (Race > Events > Circuit) at all five tracks: You is
  picked first on the entry screen.
- **The Night Series**: start a season with You as the driver and every
  round is yours ("Drive round 2: Route 99 Loop ▶" on the season card).
  Points and standings as before.
- **Team races** (invites): you drive one car, your hired driver drives the
  other, on track with you; every car still scores for the team.
- Still to come: Spec races (next), then Endurance and the Circuit King.
- **Try:** an open race downtown; a Night Series season; a team race
  (watch your team-mate). **Look out for:** the wrong car being yours in a
  team race, points or prize money that don't add up, a season round that
  won't start.

## Rivals drive cleaner; you're picked first on races you can drive

- **Rivals brake a little earlier and carry a little less speed into the
  corners.** The 911, Lamborghini and Viper no longer slide into the
  street circuits' walls (a couple of light scrapes left for the heavy
  Chevelle and Cuda on the freeway). It's also quicker for them, so their
  pace was re-measured: rivals still run the lap times their race plans.
- **"You: drive it yourself" is picked first** on Sprint and Night race
  entry screens; tap a hired driver to send them instead.
- **Try:** a Night race on the Route 99 Loop and downtown with a fast
  class; watch the rivals through the off-ramp corners. **Look out for:**
  rivals hitting walls, rivals much quicker or slower than before.

## The street circuits in 3D, at night, and Night races you can drive

- **All four street circuits are drivable**, at night: Bayview Airfield
  (runway lights, cones, hangars, the tower), the Route 99 Loop (orange
  freeway lamps, concrete barriers, sign gantries, the city blocks),
  Canyon Run (no street lights at all: guard rails, rock faces, your
  headlights) and the Downtown Grand Prix (floodlights, towers with lit
  windows, neon signs, the docks).
- **Drive a lap ▶ at every track** (Race > Practice > Circuit, pick the
  venue). Your best lap there sets your grid slot for that track.
- **Night races: "You: drive it yourself"** on the career's Night events,
  like the Sprints.
- **Headlights on every car**, glowing tail lights that brighten on the
  brakes, lamps with pools of light on the road.
- **Walls are close on the street circuits**, and hitting one is now
  cushioned (everywhere, Pixel Raceway too): a scrape costs speed and you
  slide along it, a hard hit bounces you off. Bouncing off walls is never
  quicker than braking.
- **Brighter night** in the ❚❚ menu if it's too dark on your screen.
- Fixed: Canyon Run's road had a kink near the finish line (it never
  affected lap times; in 3D it would have put a hidden wall there).
- **Try:** a lap of each circuit in chase and cockpit view; Canyon Run
  with only headlights; scrape a wall, then hit one hard; a Night race
  from the back of the grid; Brighter night on and off. **Look out for:**
  too dark or too bright anywhere, walls you hit but can't see (or see
  but drive through), rivals stuck on walls, slowdowns on the phone.

## Which races you can drive yourself

- Night, Spec and Endurance entry screens now show a greyed-out "You:
  drive it yourself: coming later" row (tap it for why), so it doesn't
  look missing. Driving yourself is the Sprints at Pixel Raceway for now;
  the street circuits and the other event types come in the next steps.

## Racing: smoother bumping, rivals give you room

- **Cars touch where they look like they touch.** Before, a car's contact
  shape was half its size, so cars sank deep into each other (up to a
  car's width) before anything happened, then got kicked apart in one
  frame. Now contact uses each car's real length and width.
- **Bumps are cushioned like real bumpers:** the push builds up over
  about a tenth of a second, the cars barely bounce, and sides slide along
  each other. A knock on a corner turns the car a little. Your car and the
  rivals react by their real weights.
- **A thud** you can hear (louder the harder the hit) and a small camera
  shake on big hits.
- **Rivals leave room when you're alongside** instead of turning in on
  you at corners. If they're squeezed against the edge and not ahead of
  you, they back off and tuck in behind.
- **Fixed:** rivals passing in a fast corner could run wide off the road.
- **Try:** nudge a rival from behind; lean on one down the straight; go
  alongside into a corner and see if they leave room; rewind after a
  hit. **Look out for:** bumps that still feel harsh or too soft, cars
  passing through each other, a rival that won't leave room or brakes
  oddly beside you.

## Race them yourself: drive the circuit Sprints in 3D

- **Career → Circuit → any Sprint → Enter → "You: drive it yourself" →
  Drive the race ▶.** You race the nine regulars on Pixel Raceway in 3D,
  in your own car. No wage and no license needed for you; your hired
  drivers can still be sent instead (they're still the one picked first).
- **Your grid slot** comes from your best lap in that car on the test
  track (Drive a lap). No lap yet: you start where an ideal lap + 4% puts
  you. Drive a quick test lap first to start further up.
- **The start:** a two-by-two grid and three red lights; go on green.
  On screen: your position, the lap, and who's just ahead and behind.
- **Rivals** drive the same physics as you, at the pace the career gives
  them, and pass where there's room (not into the hairpins). Bumping is
  allowed and does no damage. A rival that gets stuck is put back on the
  track.
- **Rewind** (hold ◀◀) works in races and winds back the whole field.
- **❚❚ menu:** Restart (the whole race, from the grid), Retire (you're
  classified last), Drive (back to it). The buttons are at the top now.
- **The result** is saved the moment you cross the line and paid when you
  tap Continue: the purse, the event win and its unlocks, like a hired
  driver's race. Closing the game mid-race counts as retiring.
- **Try:** a Club Sprint from the back (no test lap) and from pole (after
  a good test lap); overtaking into the first hairpin; rewinding after a
  bump; Retire. **Look out for:** rivals too quick or too slow, rivals
  piling up in a corner, a race that doesn't pay or doesn't count.

## Test drive, round 2: handling, car shapes, the racing line, controls

- **Braking in a corner no longer pushes you wide.** The tires now share
  their grip between braking, power and turning the way real ones do. With
  ABS on, hard braking while turning keeps most of the steering, and the
  car tightens its line a little. ABS off: brake too hard and the fronts
  lock and the car goes straight. Traction control now keeps the tail in
  line under power; with it off, a big rear-drive car can still spin if
  you floor it mid-corner.
- **Cars understeer gently before the limit**, like real road cars (front
  drive most, mid- and rear-engined least), so you feel the grip running
  out instead of it going all at once.
- **Car shapes fixed:** the flat black slab over the roof is gone (the
  windows were being read as a wing). Cabins, glass and roofs are right,
  and roofs and hoods have a slight crown.
- **The racing line reacts to your speed**, like Forza: ahead of you it's
  green where your speed is fine, yellow where you'll need to lift, red
  where you need to brake now.
- **Controls:** a tap on ◀ ▶ is now a small correction (holding still
  turns fully). New in the ❚❚ menu: **Slide** steering (touch the left
  side and slide; the further you slide, the more you steer) and **Press
  harder lower on the pedal** (off by default: the top of GAS or BRAKE is
  light, the bottom full).
- **Try:** brake hard into the hairpins with ABS on and off; trail off the
  brake as you turn in; Slide steering; the line going red on the long
  straight. **Look out for:** anything that now feels too loose or too
  stable, a car that looks wrong in 3D.

## Drive it yourself: the circuit test drive (3D)

- **Race > Practice > Circuit, Pixel Raceway: Drive a lap ▶.** Your car in
  low-poly 3D, like an old arcade racer, drawn in the game's big pixels.
  Same car, parts and tune as the test lap: power, gears, turbo lag,
  weight, tires, downforce, brakes, the diff. A clean lap lands within a
  few percent of the ideal lap if you drive it right.
- **Controls:** ◀ ▶ to steer, GAS and BRAKE on the right. Hold BRAKE when
  stopped to reverse. **CAM** switches chase / cockpit. **◀◀** (hold)
  rewinds up to 30 s. **❚❚** is the menu: steering help, ABS, traction
  control, automatic gears (each on or off; shift buttons appear with
  manual gears), the racing line (full, braking & turns only, or off), the
  ghost of the ideal lap, the gap to the ideal lap, engine sound, tilt
  steering (with Flip tilt), auto-gas, restart, exit.
- **Laps:** the first lap starts from a standstill; your best clean lap is
  kept per car and shows on the panel as "Driven best". A lap doesn't
  count if all four wheels leave the track or if you rewound during it.
- **Nothing else changed:** the sim test lap, races and rivals are as they
  were; saves load as they are.
- **Try:** a few laps in a stock car with everything on, then turn the
  assists off one by one (ABS off: brake hard while turning; traction
  control off in a powerful car), cockpit view, rewind, the "Braking &
  turns" line, tilt (tell me if it steers the wrong way: Flip tilt fixes
  it). **Look out for:** how it feels on the phone (too twitchy, too
  slow to turn, buttons in the wrong place or too small), the frame rate,
  sound, anything that looks wrong on a car's 3D body, a lap that should
  have counted.
