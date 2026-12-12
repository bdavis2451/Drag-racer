# Backlog

What's parked, what's waiting on a decision, and what was decided. Newest at
the top of each section.


## Before a store release (owner, Dec 7: read this before selling the game)
The game uses real names that belong to other companies. For a store
release (App Store / Google Play, even for a couple of dollars) they need
made-up names and reworded descriptions:
- **Cars:** real makes and models everywhere (each car already has a
  made-up `alias` in `data.js`, e.g. "Fox Stallion '89", not used yet).
- **Engines:** names like Hemi, Coyote, LS, 2JZ-GTE, VTEC.
- **Gearboxes (Dec 7):** box names (Turbo 400 / TH400, Powerglide, Muncie,
  Tremec T56 / TR6060, Borg-Warner T-5, Getrag, ZF 8HP, Jatco, Lenco, PDK,
  SMG...) and the builders named in the stage texts and descriptions (PPG,
  Dodson, G-Force, Liberty, Jerico, Albins, ATI SuperGlide, Raybestos, Smart
  Tech, NISMO, SFI). All in `data.js` (the GEARBOXES block: `DR.TFAM`, the
  `n`, `d` and stage texts) and the Guide's gearbox page.
- Logos, music and art we don't own: none so far (keep it that way).
- **Shapes, AI tools, a lawyer (Dec 9, `docs/features/legal-real-cars.md`):**
  car shapes "inspired by, not copies" (keep proportions and era, change the
  grille, lights and badge areas; more on famous or recent designs, which
  may hold EU design rights that now cover virtual copies); AI 3D models only
  from paid plans and our own pictures, with dated copies of the terms; one
  games/IP lawyer review before release.
The numbers (ratings, prices, ratios) can stay: they're facts, not names.

## Next up

- **Owner's to-do (Dec 9 morning; research, talk and plan each before code):**
  - **Hosting, on the back burner** (owner, Dec 9: make the GitHub project
    private, but keep a link for the tester): on the free plan GitHub Pages
    only runs from a public project. Options given: GitHub Pro (~$4/month:
    private, same link), a second public project with only the built game
    (free, new link, a token to set up), or Cloudflare Pages / Netlify (free,
    new link, an account). The owner flips the visibility themselves.
  - **Done Dec 9:** the rival-builder tool (`tools/rivals.js`, notes in
    `docs/features/rival-builder.md`: rivals keep their times, rebuilt
    rivals use only parts the player could have by that race, bosses one
    level more); the LS1 check (option B, shipped 847db1a); the 25 Shot Dry
    Kit and the level cap on the roster.
  - **Done Dec 12: the LS3 / L99, LS7 and Coyote parts check** (factors
    2 / 2.5 / 2.5, rivals kept to their times; `v8-parts-check.md`).
  - **Done Dec 12: the tune and the bolt-ons; the import engines** (bolt-ons
    on the stock ECU give two-thirds of their gain; S2000, Integra Type R and
    M3 fitted to real dyno tests; `docs/features/tune-and-imports.md`).
    **Follow-up idea (not asked):** a per-engine tune gain (the S2000's and
    M3's real tune alone is +5-7%, the game's +3%).
  - **Car art and customization (PARKED Dec 9 until more usage / a Tripo plan; research done):**
    Underground 2-style part swaps (per-car bumpers, skirts, hoods, wide
    bodies; shared wings and scoops on mount points), 3D first in Blender
    with the pixel sprites rendered from it, pilot the Monte
    (`docs/features/car-art-plan.md`).
  - **Money and mystery boxes (parked; ideas only):** rewarded ads for game
    cash (player's choice, capped, scaled by class), mystery boxes that give
    looks only (aura, tire smoke color, purge color...), earned by playing,
    not sold at random (`docs/features/money-and-boxes.md`).
  - **Done Dec 12: circuit rivals' skill grows with the career** (Club 3%,
    Touring 2%, Sport 1%, GT 0.5% slower rivals, today's field from GT Pro;
    `docs/features/circuit-skill-curve.md`).
  - **Found Dec 12 night, waiting on the owner (touches rivals): the street
    estimate's launch.** The ideal-driver pass (`DR.simulate`, used by
    `G.estimate` for street matchups, the street start's fit and the street
    rivals' times) launches every car at its tune's fixed launch rpm. On a
    street surface a small power gain can tip the tires into wheelspin, so
    the estimate reads slower after an upgrade. Example (scratchpad
    `ss/hachi2.js`), AE86 street eighth:
    - stock 10.23 (spin 0.02);
    - + shorty headers 10.28 (spin 0.35);
    - + the flash 10.41 (spin 0.75; 60 ft 2.26 to 2.46);
    - its quarter on the strip improves 15.94 to 15.63.
    Fix idea: the estimate tries a few launch rpms (as a good driver would)
    and keeps the best. Street rivals' times would move, so they'd be rebuilt
    to keep them (rival tool).
  - **Checked Dec 12 night: the street start's night 2 fit and the tune rule.**
    The fit assumes 0.08 s from "a few bolt-ons" (`SS.BOLTONS`). Measured on
    every starter (scratchpad `ss/bolt.js`; cold air + cat-back + shorty
    headers in the street eighth):
    - on the stock ECU, EFI cars gain 0.02-0.12 s and carb cars 0.17-0.27 s;
    - with the flash (opened with them), 0.11-0.30 s.
    The two-thirds rule moved the untuned case by about 0.01 s against the
    "about even" racer. Left as is.
  - **Done Dec 12: Ray's builds** (a new game opens with a night pass in
    Ray's 9.5 turbo-LS '68 Nova and two laps in his Sport-class C5, then the
    car pick; his cars stay as goals with a text for each; new games only;
    `docs/features/big-build-taste.md`).


- **The owner's order (Dec 1):** flesh out the car list fully (the 30 new
  cars, with the new art once the PixelLab subscription starts), play it
  through, re-adjust the career for the new cars, then expand. Meanwhile:
  **drivable circuit races** (`docs/features/drivable-circuit.md`): step 1,
  the test drive at Pixel Raceway, shipped Dec 1 (3D, real handling from
  the build, assists, racing line, ghost, rewind); round 2 (grip shared
  between braking and turning, car shapes, line by your speed, Slide
  steering, pedal pressure) shipped Dec 1; **step 2 shipped Dec 1: drive
  the career's Sprint races yourself** (10-car grid, start lights,
  positions, bump contact without damage, rewind, results paid through
  the career); **car contact reworked Dec 1** (real-sized shapes, soft
  bumpers, a thud and shake, rivals leave room alongside:
  `docs/features/car-contact.md`); **step 3 shipped Dec 1: the four street
  circuits in 3D at night, Night events drivable, soft wall hits**
  (`docs/features/street-circuits-3d.md`). Confirmed by the owner (Dec 1):
  the step 2 calls (no wage or license for you; your best driven lap sets
  the grid; retire or closing the game = last; Restart restarts the race;
  stuck rivals put back).
  Decided Dec 1: "You" is picked first on drivable races' entry screens;
  rivals brake earlier (fixes the 911 / Lamborghini / Viper wall touches),
  their pace re-measured so they still run their planned times.
  Found in the re-check (pre-existing): top-class rivals scaled up a lot
  (k 1.2-1.3) ran 3-12% slower than planned. Owner (Dec 1): fix it; fixed
  with 4b (consistent scaling: gearing stretched with the speed). **Step 4a shipped Dec 1** (Championships, open
  races, the Night Series, team races: `docs/features/drive-every-event.md`).
  **Step 4b shipped Dec 1** (Spec races: your spec car, rentals bent by
  your real hits, rewind takes the damage back). **Step 4c shipped Dec 2**
  (Endurance and the Circuit King: a pit lane at Pixel Raceway, press PIT,
  your co-driver's stint at 1x / 4x / 16x or skipped). Every race can now
  be driven. **Owner's notes (Dec 1-2, playing 4a), in this order:** (1) the
  racing line: shipped Dec 2, it starts at your car's nose
  (`docs/features/racing-line.md`); (2) car contact: "cars sink into each
  other": shipped Dec 2, a hard stop at 3 cm (`docs/features/car-contact.md`,
  round 2); (3) difficulty in the races you drive
  (`docs/features/difficulty.md`): approved Easy / Normal / Hard (rivals 4%
  slower on Easy, 2.5% quicker on Hard), rivals make their mistakes, the
  entry screen shows where your car stands, harder pays more (Easy −20%,
  Hard +25%): **shipped Dec 2** (in Settings); (4) nitrous on circuits
  (owner, Dec 2): plan approved (Unlimited only, an ARM button, the bottle
  runs down, a 15 lb bottle; `docs/features/circuit-nitrous.md`): **a rough
  version shipped Dec 2** (owner: rough, easy to retune; follow-ups in its
  build notes: the test lap with a bottle, 15 lb pit spares, rationing per
  straight; retune with the career's race lengths);
  (5) the owner's screenshot (Dec 2): flat out on a night circuit's
  straight, the line showed a short red stretch where there's no braking:
  **fixed Dec 2** (the ideal lap's full-throttle points stay green;
  `docs/features/racing-line.md`, round 2). Project helpers the owner
  picked (Dec 2): a build stamp in Settings, a Bug report button, checks
  before publishing: **shipped Dec 2** (`docs/features/dev-helpers.md`;
  not picked: tidying the old work folders). Then step 5
  (polish: every car's model, incl. the boxy dragster and Pro Mod,
  dashboards, mirrors). **Started Dec 3** (owner: go, all four; see In progress). The tester's notes on the night circuits come first
  whenever they arrive.
- **New cars: 30, in two sheets of 15** (`docs/features/new-cars.md`, Nov
  30): list approved as proposed (Muscle 4, JDM 5, Classic 4, Compact 5,
  Euro 6 incl. the 330i and the two factory cup cars, Truck 4 incl. the
  Duramax and Power Stroke, Pro Stock + Radial vs Tire). Art: the new
  pipeline (art overhaul, parked until the PixelLab subscription). Next:
  the sheet-1 research and build plan.

## In progress

Nothing (Dec 7).

## Waiting on a yes or no
- **PixelLab** (owner, Dec 8: subscription? 3D models?): `docs/features/pixellab.md`
  (no 3D models; our 3D cars come from the 2D art; worth it for the art
  overhaul: Tier 2, a free test first). Questions there.

Owner's note (Nov 15): playing and sending bugs; open questions go here
to answer later.


- **Balance run-throughs (owner, Dec 2):** full career run-throughs for
  balance once the career is more solid. Until then the steep ramp across
  a class's sections stays (Normal, a good drive in a class-limit car:
  section 1 won 6/6, section 3 2/6, section 5 0/6).
- **FWD drag shocks:** Adjustable Drag Shocks adjust front rebound and rear
  bump, which do almost nothing on a FWD car (rear rebound and spring rates
  matter there). Make them adjust rear rebound on FWD cars instead?
- **Front traction bar and K-member share the Front Suspension slot**, so a
  FWD car can't have both. Split them (traction bar under Engine & Trans
  Mounts, or a combined option)?
- **Shelf tires are per axle:** a tire bought for the front sits on the
  shelf as a front tire (can't go on another car's rear). Make shelf wheels
  and tires fit either axle?
- **Old FWD saves on a 275 drag radial** are flagged "can't race" until the
  fenders are done, and the front end unlocks at Pro. Give those saves a
  fitting tire swap instead?
- **Tuner and the slider clutch:** the tuner doesn't try base pressure low
  enough (15-20% is quicker on big turbo cars). Widen its search (tuner
  work)?
- **Rerun points (from career rework Builds 3-4, Dec 2):** a rerun scores no
  "racing" points (so reruns can't farm the standings): keep?
- **For the balance pass (from the career rework, Dec 2):** the street
  start's pay and win rates, class 1 pay per pass, the Hot Lap targets (out
  of reach in the starter Miata; a Hot Lap pays about twice a Sprint's
  money per minute; numbers in `docs/features/career-rework.md`).
- **Circuit class limits (from the circuit ladder, Nov 28):** a Spec Miata
  on the 15 in track tires laps 1:39.7, too quick for Club's 1:44, so it
  races only Club's Spec events.
- **FWD/AWD traction** (`docs/features/awd-fwd-traction.md`): AWD tire
  packages and the FWD update shipped (1,500 hp FWD Civic 10.3 -> 8.8; real
  7.8, 60 ft 1.35 vs our 1.70). Remaining gap is front grip (~1.25 g max).
  **Owner is researching the front slick sizes 7-second FWD cars run**,
  then picks: let the wide front end take a 31x13 slick, a FWD slick
  compound, or leave it. Follow-up: the tuner doesn't search the slider
  clutch low enough (tuner work).

## Parked ideas
- **Index drag events** (Dec 7, from the classes talk): a Super Comp-style
  index with a breakout and a throttle stop part. Parked: the drag side has
  a rating only for now.

- **Time in the game (owner, Dec 6: keep it as is for now):** the owner
  wondered whether the clock adds enough for what it asks (a lot to read
  and think about). My take: keep it lighter (cards say "Wed night", not
  hours; going to an event moves the clock, sleep happens by itself; give
  time a cost so do-it-yourself vs the shop matters: a callout or a
  sponsor deadline that expires). Bigger option: race nights as turns, no
  clock. Not decided; "we'll figure it out later". If it comes back: first
  count the taps that only move the clock and the dates on screen in class 1.

- **From the Dec 3-4 idea sweeps** (`docs/features/ideas-dec4.md`; the
  owner picked 1, 2, 3, 5, 9 and 10: built and shipped Dec 3):
  - **Liked, thinking on it (owner, Dec 3: "not sure it's a good idea to
    prioritize them yet... make sure they fit the game feel"):** a used car
    lot (Street Legal Racing: project cars with miles, wear and surprises);
    dents you can see after circuit contact (ProStreet).
  - **Parked:** a "versus" splash before the big races; highway battles on
    Route 99 (Tokyo Xtreme Racer's SP bars, on the 3D Route 99 Loop); heat
    and cops at the spots (Most Wanted); a "Now playing" card when the
    music changes.
- **An error log in the bug report** (Dec 2): the last few script errors
  the game hit, added to the report. Offer when a bug is hard to pin down.
- **Racing line, more** (offered Dec 2 with screenshots; the owner chose
  only "start at your nose"): a wider line drawn over the road so it shows
  far ahead, colours fixed to the track (red from your braking point, no
  flicker), a GT7-style brake marker board, a higher chase camera.
  `docs/features/racing-line.md`.
- **Art overhaul, parked Dec 1** (`docs/features/art-overhaul.md`, "How to
  pick it back up"): realistic cars from Gemini (one stock picture per car,
  tires as cyan discs so the game draws every wheel, green paint key),
  turned into pixel art and cut into modular parts with PixelLab (inpainting
  keeps every other pixel, so parts line up) plus a universal parts set
  (wings, lips, splitters, diffusers, side blades, scoops, tips, rims).
  Waiting on the owner buying PixelLab (Tier 2, $24 a month; commercial use
  allowed, you own the images). Wide Fenders (approved Nov 30,
  `docs/features/wide-fenders.md`) ships with it. Decided: realistic style;
  all 45 old cars redone after the new 15; no quick wheel-glitch fix.
- **A BMW 330i (E46)** for Touring's Spec E46 events (owner, Nov 27): the
  real series races the 330i/330Ci (225 whp cap, 2,850 lb with driver);
  until it's added, C2 uses the M3 E46 power-capped.
- **Audit heat soak between rounds, maybe rework it** (owner, Nov 15).
  Nov 26: folded into the career ladder, build 2 (heat by the minute,
  real cooling gear, a hot engine worth up to ~0.05-0.10 s).
  Today (`game.js G.roundHeat / G.afterRound`, `physics.js knockDT`, Sim
  `airK`): each pass adds engine heat by power vs cooling and ET, 35% carries
  to the next round; past ~8 C it costs up to ~6% power and warms the
  charge up to +6 C (often capped to no knock change on cool alcohol
  charges); `race.js rollFailure` adds detonation risk past where power
  stops; the race intro shows water temperature and "heat-soaked". Check
  it against real between-round temps and cool-down (ice on the intake,
  fans, time between rounds), what the player can do about it, and whether
  it's worth keeping as is.
- **In-app browser tip.** A one-time note to open the game in Chrome/Safari
  when it's running inside Facebook's browser (no sound there). Owner said
  not now (2026-11-10).
- **Wheels & tires later:** rollout / reaction time from the front tire's
  height, wheel offset and spacers, tire compounds, a 16 in drag wheel for
  more big-slick choices, wheel finishes (polished, chrome) in Style.
- **Big wheels later** (Nov 28, `docs/features/big-wheels.md`): a lift kit
  past the coilovers' range for true donks and high-risers (24s and up on a
  classic); a narrower 24 in tire (255/30R24) for classic fronts (no maker's
  spec table found); 13 and 14 in tires.
- **Diesel fuel by rpm** (a boost-referenced fuel limit on the race tune):
  a big compound setup's hottest exhaust is at 1,500 rpm, before the big
  turbo lights, so the single Fuel setting has to come down for the whole
  pass (compounds + 200% injectors: 60%). Real race calibrations limit fuel
  by boost down low. Idea only (Nov 14).
- **Boost by rpm** (a taper setting): the knock model makes the midrange
  give up a little at high boost; real tunes taper boost from the midrange.
  Only boost by gear exists. Pinned for later (owner, Nov 14).
- **Engine part wear** (turbo, internals): wanted (owner, Nov 15): "Aluminum
  rods stretch irl, things wear. I'd like to implement that, but well and
  not in an annoying manner." Big-power engines get freshened on a schedule
  (Pro Mod ~20 runs; aluminum rods ~8-10 runs in nitro, ~20 blown alcohol,
  100+ in a mild bracket engine; GRP says they grow hot and don't really
  stretch, fatigue is the limit). Real: wear by part, faster with power,
  rpm and pulled timing; a freshen-up resets it. Needs the general wear
  rework first (owner, Nov 14). Until then hot exhaust from pulled timing
  stays a per-pass engine risk.
- **Turbo diagram view** (Drag Racing: Streets style: the turbo system laid
  out as a flow diagram). Later (owner, Nov 12).
- **More diesels** (Duramax, Power Stroke) with the next batch of cars
  (owner, Nov 12). Propane and water-meth injection: later. Rework the diesel motors and
  their upgrade paths. Research and test results done (Nov 11), options
  waiting on the owner: `docs/features/diesel.md`.
- **Ghost duels (online step 1).** Race a friend's recorded run from a
  share link. Plan and 4 open questions in `docs/features/ghost-duels.md`.
- **Engine sound by parts on recorded engines.** Dec 8: cams lope, a built
  classic V8 switches recording. Still open: header bark, an exhaust drone,
  intake roar, big-block / Hemi voices of their own (`docs/features/sound-audit.md`).
- **Time-specific tunes for brackets.** The tuner tunes to a target ET
  ("8.50 prepped", "9.10 street"), saved as setups. Expensive. See
  `docs/features/street-tune.md`.
- **Career ladder and the calendar.** How the ladder and the week's race
  days fit together (e.g. ladder races marked on calendar days, This Week
  flagging a ladder race you'd miss). Back burner (owner, 2026-11-10).
  Nov 26: the ladder build 1 puts every event on a weekly slot and in the
  week agenda; calendar-day marks are still open.
- **Engine Simulator audio.** Real or simulated engine recordings, for when
  the game is sold. Open question: how to give access to the tools.
- **Free-to-use engine recordings.** Dec 8: first ones in (Freesound); the
  sources, licence rules and what's left: `docs/features/sound-audit.md`.
- **Ray's tab.** When you can't pay Ray on the 1st, his share goes on a tab
  that grows with no limit and no consequence; it's paid in full on any 1st
  you can cover it, or any time with the Pay button (Nov 15). Maybe: Ray takes a cut of race winnings once the tab gets
  big, or a gentle nudge text at some amount.

## Loose ends

- **Sound check line in Settings** (from the audio fix) shows "undefined"
  without an audio device. Check what the tester's phone shows, then remove
  it once sound is settled.
- **Hilborn on methanol** runs lean with the stock fuel pump: realistic, but
  may surprise players. Revisit with the carb redo.

## Shipped (moved here Dec 3; newest first)
- **The name: Build Season** (Dec 9, `docs/features/name.md`): title screen, app name, share slip, dyno sheet, banner, APK (BuildSeason.apk); tagline BUILD • TUNE • RACE; Pixel Dragway, the save key and the app id kept (the id changes at the store release). Fuelie heads $800.
- **Engines phase 2: OEM+ factory upgrades** (Dec 9, `docs/features/engine-audit.md` section 8 + build notes): 15 factory parts for the engines they fit (LS6/Z06 for the LS1, LT-1/fuelie/Vortec for the 350, Duntov 097 for the 283, '93 Cobra GT-40 set for the 5.0, 440 Six Pack, M3 CSL-style airbox, GTI K04, S15 T28) at their real gains and used prices, marked Factory.
- **Engines phase 1** (Dec 8, `docs/features/engine-audit.md`): real factory
  engines (Miata B6, Silvia SR20DET, GTI EA113, Cobalt LNF, Lightning 5.4
  SC, Charger 440), real crank hp (gross-era at realistic crank, advertised
  shown), real peak torque (torque plateau), the Camaros' factory parts
  (Z28 F-body exhaust/airbox, SS L99), rivals and saves follow.
- **Engine sound refine** (Dec 8, `docs/features/engine-sound-2.md`): the
  built 305's top from a real recording (lonemonk's tunnel-ram Studebaker
  350, spliced above 3,500 rpm, idle kept); blower whines no longer pure
  tones; every bank checked (`tools/engine_samples/audit.py`, `polish.py`):
  roar filtered in 5, buzzy made loops remade in 10.
- **Engine sound, round 2** (Dec 8, `docs/features/engine-sound-2.md`): built
  classic V8s play a hot-rod recording, 1,000+ hp and the Pro Mod a drag
  car's, the Beetle its own; cam lope on recordings; no sped-up coasting
  loop. The whole sound picture and what's next: `docs/features/sound-audit.md`
  (voices still wrong: GN/GNX, Viper, Cummins, V12; drag launches; YouTube:
  only CC BY videos, via Wikimedia's import tool, or the creator's OK).
- **Watch your hired driver race in 3D** (Dec 8, option B,
  `docs/features/watch-3d.md`): a Watch in 3D choice at the entry (and on
  the Night Series card), your driver on the autopilot at their planned
  pace with their mistakes, Push / Normal / Save it, 1x / 4x / 8x and skip
  to the flag, the 3D race the result, rivals and prizes at the Settings
  difficulty. 16x became 8x everywhere (the co-driver, the track map's 4x |
  8x chips). Parked for later if wanted: following another car's camera,
  pit calls beyond endurance's, weather.
- **More tire sizes** (Dec 8): 23 sizes (the 28x10 / 28x10.5-15 and the
  other most-run drag slicks, radial and street slicks, drag radials, the
  classics' 15 in street tires) (`docs/features/tire-sizes-2.md`).
- **Real gearboxes, built in stages** (Dec 8, 3befef3): every real box once
  by the engine's bellhousing (others with an adapter), Stage 1-4 builds on
  the box in the car, the parts inside and what a break takes, the itemized
  bill and "while it's apart", engine swaps bring their transaxle, old saves
  mapped (`docs/features/trans-system.md`). Follow-ups: none planned; the
  engine audit is next (parked, `docs/features/engine-audit.md`).
- **Car classes and ratings** (Dec 7): circuit and drag ratings (number +
  letter) on the garage, parts screen, part window, race cards and badges;
  the open races on the career's six classes; the Restrictor Plate Set
  (out at drag, in at circuit, 10 min) (`docs/features/car-classes.md`).
- **Wastegate springs stop at what the system takes** (Dec 7, owner's bug:
  the draw-through's 10 psi).
- **Front wheels fit in 1 h like the rears** (Dec 7, owner: "make both one
  hour"; `fwheels` added to calendar.js HOURS).
- **A wheel or tire on both sets** (Dec 6, owner's report): Use on both
  sets, ask both / this set, remount +1 h a pair at the swap, old saves
  share (`docs/features/shop-drag-circuit.md`).

Work that shipped, kept word for word from where it sat; a note says what
changed since.

- **Drivable races' polish pass** (step 5, `docs/features/drivable-circuit.md`;
  owner, Dec 3: go, all four): car models (the boxy dragster and Pro Mod,
  open pickup beds, odd shapes; rivals too), four dashboards (modern,
  classic, race car, truck), the game's engine sound in the 3D races, a
  rear-view mirror and a tidier HUD, assist settings in the pause menu.
  **Dec 3:** car models, dashboards and the mirror done (parts 1-3; the
  assists were already in the pause menu). Engine sound and the HUD:
  questions (below).
- **Controller support everywhere (owner, Dec 4):** **Built Dec 4**
  (`docs/features/controller.md`): menus, the drag races, the 3D races'
  pause menu. **Swept Dec 4:** every screen walked; cards, rails, tabs and
  lists reachable; sliders and lists step with left / right.
- **Hot Laps (owner, Dec 4, from a playthrough; after the night's other
  items):** the Hot Lap events are difficult; not sure about the ghost
  there; a rewind doesn't make the lap count again after an off-track
  mistake has been rewound and fixed (today a lap you rewind in never
  counts: the pause menu says so). Look into all three, then talk.
  **Owner (Dec 4):** a rewound lap counts if it ends clean; a Hot Lap is
  won by beating the second-quickest regular's lap; the Hot Lap ghost is
  off by default (a switch in the pause menu). **Built Dec 4.**
- **The unlock icon (owner, Dec 4: "note for later"):** the gift/present
  shown when a race unlocks an item reads as "you'll receive a part".
  Change it to an open lock (or similar). **Done Dec 4** (owner: yes): 🔓.
- **Carb engines' rev limit (owner, Dec 4):** stock carbureted V8s stopped
  hard at the factory redline. **Built Dec 4** (owner: no limiter on a
  stock carb V8, a $200 rev limiter box, the CDI box says it has one):
  `docs/features/carb-rev-limit.md`.
- **Tire shop in steps (owner, Dec 4):** type, then rim size, then width,
  then height; wheels in the same flow; Ray's pick; bars on the type cards;
  the set picks where you start; a 200-treadwear type; sizes fleshed out.
  **Built Dec 4:** the catalog (150 tires, twelve types) and the stepped
  shop with Ray's pick and the bars (`docs/features/tire-shop.md`). Parked:
  the size grid, if width-then-height doesn't play well.
- **Engine sound in the 3D races (polish, Dec 3):** **Built Dec 4**
  (owner: rivals' engines, shifts and turbo, tire squeal). Was: your own engine
  already plays there (since step 1: the game's engine voice following
  your revs, boost and wheelspin). What more: rivals' engines when they're
  near, your shifts and the turbo's sounds like the drag races, tire
  squeal in a slide, or leave it?
- **The race HUD (polish, Dec 3):** **Done Dec 4** (owner: drop the
  ahead and behind names). Was: it was already fairly tidy (lap and
  times on the left, the position at the top, speed and gear at the
  bottom); the position now sits under the cockpit's mirror. Anything on
  it that bothers you (too many words on the left, sizes, the ahead and
  behind names)?

- **Style > Wheels "Go to Wheels & Tires" opens the wrong part** (found Nov
  28 in the big-wheels build): once the parts list has been opened in a
  session, the button lands on the last category used (e.g. Intake
  Manifold) instead of the wheels. A small fix; waiting on a yes.
  **Fixed Dec 3** (owner: yes): it opens the driven wheels.
- **AWD tire wear:** only the drive tires wear and get charged for fresh
  tires; an AWD car's front tires never wear. Add front wear and charge both
  axles?
  **Shipped Dec 3** (owner: yes): an AWD car's front tires wear by the
  weight on them; both axles show and get fresh tires; the grip, the
  tuner's "tires first" and the circuit's wear line count both; RWD and FWD
  unchanged. Open: the pit's spare tires swap the rears only (Waiting).
- **A bigger turbo for 3.0-3.8 L record builds.** 2JZ-GTE and VR38 stop at
  ~2,350 / ~2,450 hp (twin 7685s run out of flow; Pro Mod twins too big to
  spool). Records are ~3,000 / ~3,500. Option: a ~100 mm single or twin
  8891s. Asked Nov 13. Best decided before the rebalance (it changes the
  top of stages 5-6).
  **Shipped Dec 3** (owner: both): a 102mm single ($28,000; 3,031 hp on
  a full-race 2JZ) and twin 8885s ($32,000; the 8891's compressor on an
  85 mm turbine so each spools on half a six; twin 8891s made only
  2,130-2,384 hp; 2,855 hp on a full-race VR38). The single is weak on a V
  engine (crossover pipes). Shop only: the power packages keep their picks
  (the 102 would have replaced the 9498 in the Extreme kit on big V
  engines). The shop lists them by its usual rule (they spool once the
  engine is built), so the 102 also shows for the high-revving 2.0 L fours
  and the 13B, like the 9498.
- **Refinement Round 1a shipped Dec 3** (posters, unlocks by Ray's text
  and NEW, short locks). **Round 1b shipped Dec 3 overnight** (results,
  Where you stand as a bar, the tour's 4 pointers, one-sentence first-time
  cards, the load-up remembered, warnings only, sponsors as a bar, Go in
  one tap; the circuit entry's "You" row overlap fixed by the shorter
  text). **Round 2 shipped Dec 3 overnight** (the rail, the Street tab with
  spot cards, the money races fixed, Midnight Madness). Each street
  challenger once a night (owner: keep). **Round 3 shipped Dec 3** (crews,
  bosses, early parts). Next: the idea sweep's picks (1, 2, 3, 5, 9, 10). Was: Round 2 (the layout:
  This Week | Drag | Circuit | Street | Events; the street spot cards; the
  money races fixed; Midnight Madness), then Round 3 (crews, bosses, early
  parts). Plan: `docs/features/refinement.md`.
  The idea sweep's picks (1, 2, 3, 5, 9, 10) shipped Dec 3 (`docs/features/ideas-dec4.md`).
- **Refinement pass** (owner, Dec 3: "so many words... a lot of it should
  be under the hood"; unlocks shown as a notification after the fact, like
  Underground 2; look at the whole layout: strip, circuit, street,
  practice): audit and ideas written (`docs/features/refinement.md`),
  waiting on the owner's picks; no code yet.
  Done: the owner picked "all of A and B" and the layout and street rounds; Rounds 1-3 shipped Dec 3-4.
- **Two sets of wheels and tires per car: shipped Dec 3**
  (`docs/features/shop-drag-circuit.md`). Decided: no check for new builds
  (the tester reloads).
- **Wheel & tire sets for street / strip / circuit**
  (`docs/features/wheel-sets.md`): research done Nov 15, options with the
  owner. No code.
  Superseded by the two sets of wheels and tires per car (shipped Dec 3).
- **Career rework: Build 4 shipped Dec 2** (the street start for new
  games: two street nights and two night sprints, stock parts opened group
  by group, the racers fit your car; first-time cards; old saves get cards
  for the new kinds only). That finishes the rework's plan. Still waiting
  on the owner: rerun points (a rerun scores no "racing" points). For the
  balance pass: the street start's pay and win rates, class 1 pay per
  pass, the Hot Lap targets. Seen on the live build: the circuit entry's
  "You: drive it yourself" row overlaps at phone size (a small fix, ask).
  The "You" row overlap was fixed in refinement Round 1b (Dec 3). The open questions moved to Waiting.
- **Career rework: Build 3 shipped Dec 2** (the drag start: class 1 three
  sections of Test & Tune, Grudge Night, Shootout, Street; class 2 8-car
  Brackets and No-Prep with a Shootout or Grudge Night; reruns for the
  entry). Next: Build 4 (the street start, first-time cards). Waiting on
  the owner: a rerun scores no "racing" points (so reruns can't farm the
  standings): keep? For the balance pass: class 1 pays more per pass now.
- **Career rework: Build 2 shipped Dec 2** (the circuit layout: Club 3
  sections of Hot Lap, Sprint, Night, Feature; Spec and Endurance from
  Touring; Features 8 minutes at 1.5x per minute). Build 1 shipped the same
  day (short races, the handicap start). Next: Build 3 (the drag start),
  Build 4 (the street start, first-time cards). For the balance pass: the
  Hot Lap target is out of reach in the starter Miata, and a Hot Lap pays
  about twice a Sprint's money per minute (numbers in the doc's Build 2
  notes); questions to the owner. Plan and answers in the doc.
- **Career rework** (Dec 2 night, `docs/features/career-rework.md`): the
  owner finds circuit races too long (a 9-minute race; wants 2-3 minutes,
  endurance unchanged, rare 7-9 minute races that pay for the time) and
  the first class tedious (brackets, endurance, spec, qualifying from the
  start). Research done; **16 questions waiting** (race length, short
  layout, feature races, endurance, qualifying, drag class 1 on the street
  and test-and-tune, brackets later, heads-up ladders later, spec later,
  smaller fields, 3 sections in class 1, retries, a shared street start,
  first-time cards, old saves, sites not reached).
  Answered Dec 2; Builds 1-4 shipped (above).
- **QoL pass round 2** (`docs/features/qol-pass.md`): round 1 ("?" cards,
  readable sizes, the phone banner, the writing pass) shipped Nov 29. Round
  2 OK'd Nov 29: **2a shipped Nov 29** (code names and legends, empty
  sections, Text size Normal / Large); **2b shipped Nov 29** (the Guide:
  57 topics, search, a 74-word glossary, tappable words in the Guide and
  "?" cards, "More in the Guide" on every card). The QoL pass is done;
  next: the tester's notes.
- **Circuit ladder** (`docs/features/circuit-ladder.md`, Nov 26): a fresh
  circuit career in the drag ladder's shape (Sprint, Spec, Endurance, Night
  street; rent or own spec cars; shortened endurance with pit stops and a
  driver swap; SCCA-style licenses). Detailed design approved (all A, Nov
  27). **Build C1 shipped Nov 27:** six classes with their spec series,
  class limits, five sections of Sprint and Night street events (Spec and
  Endurance shown as coming), the Championship, twelve named regulars a
  class, top-5 purses, unlocks by first wins, the circuit career restarted
  at class 1 for old saves; also the tire-wear fix for ratings and field
  pace (owner's yes). **Next: C2 (spec cars: rent or own; drivers'
  school and licenses) once C1 has been played**, then C3 (endurance with
  pit stops and driver swaps; the Night Series and Circuit King fold in).
  **Build C2 shipped Nov 28:** Spec races (rent or own, the spec check,
  rental damage), licenses (drivers' school, novice permit, full license),
  2 of 3 to open a section, two new track tires (205/50R15, 305/30R20).
  **Build C3 shipped Nov 28:** endurance races (two drivers, one stop by
  fuel, your strategy, the mechanic at the stop), 3 of 4 to open a
  section, the Circuit King race for their car. The circuit ladder's three
  builds are done; next: the tester's notes. Open for the owner: the
  class limits (a Spec Miata on the new 15 in track tires laps 1:39.7,
  too quick for Club's 1:44, so it races only Club's Spec events).
  The class-limits question moved to Waiting.
- **Career ladder rework** (`docs/features/career-ladder.md`, Nov 15):
  five builds, plan approved Nov 26. **Build 1 (the ladder) shipped Nov
  26:** 5 sections x 4 events per class (Heads-Up, Bracket, No-Prep,
  Street list night), the King event with its ladder, weekly slots,
  standings, generated rosters, unlocks by first wins, old saves mapped.
  **Build 2 (race day and the pit) shipped Nov 26:** race days by the
  clock, the pit, heat by the minute, breakage rules, a mechanic, pit
  gear, cargo room, trailers and hitches replacing the $8,500 rig, a
  vendor row at big events. **The drag tuner at the pit shipped Nov 27**
  (set it up for this track, a read of every pass, the bracket dial).
  **Build 3 (sponsors) shipped Nov 27:** ladder contracts, associates,
  decals and contingency, track awards; its rules and amounts confirmed by
  the owner Nov 27. **Build 4 (Bracket / No-Prep King ladders) shipped Nov
  27:** bracket points and the King of the Track, the no-prep top-10 list
  and its callouts. The drag ladder builds are done; the circuit ladder
  is next (above).
## Decided
- **Boost creep and springs (owner, Dec 6):** external gate springs in Setup
  (5-18 psi), creep from the turbo's size for the engine and the target, no
  intercooler on a draw-through (`docs/features/boost-creep.md`).
- **Draw-through boost on a carb (owner, Dec 6, from their boosted 305):**
  a $400 Sport Draw-Through Kit, 10 psi on the carb you have, no
  intercooler, the fuel's cooling (~25 C), turbos and centrifugals
  (`docs/features/draw-through.md`).
- **Wording audit (owner, Dec 6):** built: the paths, one name each,
  "Clear 3", classes named the Race menu's way, This Week's footer gone,
  the drag tab Practice. The full read of the Guide and phone texts: on
  hold (owner). `docs/features/wording-audit.md`.
- **Spare tire sets checked for width (owner, Dec 6):** a set too wide for
  the wells is refused at the pit and in Pit gear like one too tall (front
  pair too, on an AWD set); "tubs make room" where tubs would. Test:
  `tools/tests/refine/spares.js`.
- **The career ladder's look (owner, Dec 4):** built (drag and circuit at
  once): picture cards soonest first, locked hidden (a face-down card), the
  King's / Champion's car last, a progress line, reached classes only with a
  teaser, NEW and the flip, a new class's name once, Season, Track Kings,
  The field (`docs/features/ladder-presentation.md`). No night map (too much
  for mobile), no flyer skins (hold).
- **AWD spare tires (owner, Dec 4: "go ahead"):** an AWD car's spare set
  is all four (both axles' tires on their wheels: priced, packed and
  weighed as four, an hour to swap instead of half); an old pair still
  swaps the rears and says so. Front-drive checked: its spare set is the
  front (drive) pair, wear and checks on the front axle (it was right).
  Test: `tools/tests/refine/spares.js`. Still waiting: the spare set's
  width check (Waiting).
- **Installing on Android (owner, Dec 4):** install the web version from
  Chrome (it loads the latest push every launch); the manifest has 192 /
  512 px PNG icons and a maskable one. Not done: a fixed signing key for
  the APK so it can update in place (each CI build is signed with a new
  debug key today, so an update means uninstalling, which loses the save);
  then Obtainium could auto-update it from GitHub Releases.
- **Ray's tire pick may be a slick that isn't street legal (owner, Dec 4):**
  he says so (a red tag and a line) and names the best street-legal one.

- **Claude-app preview:** keep republishing it on every push (done since
  Nov 15), or play only the Pages link?
  **Decided (CLAUDE.md, the owner):** the preview artifact only for huge reworks; the tester plays the Pages build.
- **Difficulty and the Night Series title prize** (Dec 2): the round
  prizes follow your setting in a season you drive; the title prize at the
  end stays as it is (a season can mix settings). Owner: leave it.
- **QoL pass** (Nov 28, `docs/features/qol-pass.md`): round 1 = "?" info
  buttons (a small card over the screen, tap anywhere to close), bigger
  text and buttons, the phone banner (about 4 s, below the top bar), the
  writing pass (Shelf, American spelling, `docs/writing.md`); on screen one
  short line where it matters for the choice, the rest behind "?". Round 2
  = the Guide with search, full names for codes, empty sections, a text
  size setting. Round 2 answers (Nov 29): the Guide rewritten as short
  topics; glossary words tappable (one level); text size Normal / Large
  (about 15%); small items first (2a), then the Guide (2b).
- **Big wheels and a full tire range** (Nov 28, `docs/features/big-wheels.md`):
  owner's choices: 22x9, 22x10 and 24x10 in cast and forged (by-size
  prices); all four tire groups plus 195/50R15 street and track and short
  runners; a height check on all tires (per-car room, mini-tubs +2 in,
  raising 2 in per inch up to 3, lowering 1 in per inch after research);
  real wheel weights from 19 in up; packages pick by height, use the new
  sizes and skip their own lowering springs when those cost the tire; old
  saves get the fix free, once; car-show stars unchanged; 275 classes:
  street tires 275 wide or less, the 305 out.
- **Pickups' factory tires** (Nov 28, `docs/features/pickup-handling.md`):
  owner's yes: each truck on its real factory tire (Lightning 295/45ZR18,
  Ram LT265/70R17, C1500 P235/75R15); rival trucks kept near their times
  with a small bolt-on each (gearing couldn't: "Give them a part instead").
- **Pickups' circuit grip** (Nov 28, `docs/features/pickup-handling.md`):
  owner's yes to road-test grip: Lightning 0.83 g, Ram 2500 0.70 g, C1500
  0.74 g (their `hc`; the circuits' stock-lap tables updated for the three
  trucks only); drag side unchanged. Their factory tires: done (above).
- **Circuit debug run** (Nov 28, `docs/features/debug-circuit.md`): owner's
  yes: a new game starts already converted (its first reload no longer runs
  the old-save conversions on the player's cars); a car at the circuit
  can't be entered for drag; the circuit entry and result show the tires'
  wear and what it costs a lap. The pickups' grip: done (above).
- **Drag debug run** (Nov 28, `docs/features/debug-nov28.md`): owner's yes
  to fix everything found: a King night is one race day (trip, wage,
  stipend, day money once); the style bonus on the purse only; the Kings
  tab counter stops at what's needed; the tuner stops suggesting the setup
  once it's done and says what would help; the hired drag driver reads the
  spin instead of holding through it for 0.35 s (and their bracket dial
  comes from their own driving).
- **Circuit ladder C3** (Nov 28): the stop by fuel, your strategy (who
  starts, the stop lap, tires), 1.5x the Sprint's purse, your mechanic at
  the stops; the Circuit King race for their car and $120,000 after the
  GT Pro Championship; the Night Series stays as an extra; open and team
  races stay.
- **Circuit ladder C2** (Nov 27-28): rental 1.5x the event's win; 1 in 5
  mistakes bends a rental (25% each); the M3 power-capped for Spec E46
  (a 330i parked); licenses: Danny a permit, hires 50+ licensed, rookies
  the $495 school, old saves' drivers with 3+ races licensed; 2 of 3
  events open a section; new 205/50R15 and 305/30R20 track tires.
- **Circuit ladder C1** (Nov 27, `docs/features/circuit-ladder.md`): the
  detailed design (all A) and the build's own questions (sections open on
  both the Sprint and the Night race until Spec and Endurance arrive; 10
  cars; the middle purse level; Sprints on Sundays, Night races on
  Saturday nights, once a week each) and the tire-wear fix for a car's
  rating and the field's pace (yes). Class limits and the field's pace
  steps were set in the build (numbers in the feature file), to adjust
  after play.
- **Career ladder build 1** (Nov 26, `docs/features/career-ladder.md`):
  shipped. Race-day scoring (it was switched off), rep, the old callout
  ladder and side brackets are removed, folded into the ladder.
- **Career ladder builds 3 and 4** (Nov 27): shipped; build 3's rules and
  amounts and build 4's design confirmed by the owner (all A).
- **Career ladder build 2** (Nov 26-27): shipped, with the owner's answers
  (vendor row at the last section's Heads-Up and No-Prep; the mechanic's
  signing fee 40% of a driver's; bottles never run dry; the cargo
  estimates) and the drag tuner at the pit (1 A, 2 A).
- **Tuner, knock risk, fuels, weather** (Nov 15,
  `docs/features/fuel-knock-review.md`): air temperature no longer changes
  the engine (grip only; heat soak between rounds stays); timing-pulled
  zone risk 3% x depth^2; tuners Safe at the knock point / Balanced 1/3 /
  On the edge 60%, no boost past the knock point that buys no power, notes
  state the risk; methanol and old-head limits by option G. Shipped.
- **Chassis parts review** (Nov 15, `docs/features/chassis-parts-review.md`):
  fenders front and rear on every car, FWD rear suspension (stiff rear,
  lockout), FWD front traction bar, FWD halfshafts (no driveshaft),
  flexplates on automatics, diff matters on the circuit. Shipped.
- **More tire sizes** (Nov 15, `docs/features/tire-sizes.md`): 9 real MT
  sizes, tires listed by the fitted wheel's diameter with the rest folded,
  26x10 corrected to its real width. Shipped.
- **Audit Nov 15** (`docs/features/audit-nov15.md`): stale app preview
  republished; old-save matching tires and dragster runners fixed. Noted for
  later: AWD front tires never wear; shelf tires are per axle.
- **Weight reduction audit** (Nov 15, `docs/features/weight-reduction.md`):
  stages rescaled to real weigh-ins (Fox 90 / 219 / 387 / 490 lb), real
  cage weights, Pro Mod / dragster can't take weight stages, cages or
  battery moves, A/C no longer counted twice. Shipped.
- **FWD update** (Nov 14): front wheel wells (rolled fenders, wide
  one-piece front end), 26x10 slick, front race battery, front ballast,
  weight reduction strips the back half on FWD, FWD wheelie bars, slider
  clutch ranges, Extreme drive package keeps FWD cars FWD. Shipped.
- **AWD tire packages** fit the same tire on both axles (Nov 14). Shipped.
- **Wheels & tires rework** (plan approved Nov 14, `docs/features/wheels-tires.md`):
  4 slots, 5 wheel styles, 20 tires incl. radial slicks, tubs + brake rule,
  Claude-drawn wheels, per-car limits, old saves keep over-size tires
  flagged until tubbed. Shipped Nov 15.
- **Dyno work is always paid** (owner, Nov 14): "no gain, no pay" covers the
  track work only; a dyno-only booking costs what its quote says (no track
  day fee for its check pass). Shipped.
- **Diesel head studs** (owner, Nov 14): diesel numbers, studs ~65 psi,
  O-ringed block ~100 psi (factory head ~45). Gas engines unchanged; no
  package used studs on a diesel, so packages unchanged. Shipped.
- **Diesel fuel setting** (owner, Nov 14): shipped. Setup > Engine > Fuel
  (60-100%) on a tuned diesel; the tuner sets boost to the head gasket, then
  turns the fuel down for the exhaust and internals. Also fixed: the tuner's
  "never slower" check now compares with the dyno tune, not the tune from
  before the dyno (it could undo the dyno's safety work).
- **Audit answers (Nov 14):** shop lists turbos the built engine can use (A);
  blowers filtered by engine; nitrous spools turbos; diesel power packages
  made safe; diesel tuner advises on EGT. Shipped. Wheels & tires questions
  held for the rework.
- **Nitrous on boost lowers the knock point** (Nov 14): shipped.
- **Turbo wear: no** (owner, Nov 14). Hot exhaust stays an engine risk.
- **Knock model (Nov 14):** engine-aware knock point (compression, design,
  fuel, charge temperature, rpm), timing pulled past it to a plateau, then
  detonation. Shipped. `docs/features/knock-model.md`.
- Tuner session clipboard (live log, ET chart, summary sheet; one pass at a
  time) when a driver runs the session (owner, Nov 12): shipped.
- Diesel rework (Nov 12): fuel makes the power, real 370 / 800 stock, diesel
  parts list, smoke + EGT, converters capped at 3,000 for diesels, G56 with
  the factory manual calibration, Cummins $12,500 + swap kit, Diesel Dan in a
  real truck: shipped.
- Turbo rework (Nov 12): spool from physics, 8 singles + 4 twins with real-style
  model numbers, Single/Twin sections (Compound with the diesel), spec sheet
  with everything (A/R info only), one bearing per size, real factory
  turbos, honest manifolds + twin-scroll (full trade, gates built in),
  wastegates control only, rivals change and get rebalanced: shipped.
- Nov 11 playtest: all-setups button, 10R80 (+built), AWD rolling burnout,
  burnout upshift / rev limit / tire length, truck & trailer prompts: shipped.
- Manual burnout shifting (SHIFT on the gas, STAGE off it) and the dealer
  gearbox choice (Buy pop-up, real option prices): shipped. The free sponsor
  car gets the same choice, free either way (owner, Nov 11): shipped.
- Contract line on the timeslip, This Week keeps contract races, shifter /
  valve body split, iPhone sound default Full: shipped 2026-11-10.
- Tuner v2 (combination search, whole-range search, second sweep, real
  passes trusted more, never slower + refund, skill = accuracy, tires
  first, fuel limit by aggression): shipped.
- Street tunes (Strip/Street/Both 1.7x, saved setups, pick pop-up, hint,
  tuner text) and the tube chassis move: shipped.
- Bracket racing: hired drivers drive the stripe (lift/brake to win close
  without breaking out), pick their own dial (editable); rivals do it from
  class 3, dialing honest.
- Manual valve body on an automatic: you shift it (Auto-shift still works).
- Lock tags name the race when a rival ends more than one in a class.
- Art changes go to the preview first, live only after approval.
