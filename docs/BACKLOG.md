# Backlog

What's open, by status: in progress, waiting on the owner's yes or no,
next up, parked, loose ends. Newest at the top of each section. Shipped work
is in `docs/CHANGELOG.md` (the tester's notes) and the feature files; the
history of this file (shipped and decided items to Dec 12) is in
`docs/archive/backlog-history.md`.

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


## In progress
- **The maps polish (`maps-polish.md`):** all three phases are live (build
  610: the surfaces and the landmarks). Waiting on the owner's look on the
  phone (and the frame rate); the canyon's scree shelf was a choice made in
  the build (for the boulders): his to keep or drop.

## Waiting on a yes or no
Open questions for the owner to answer when convenient (owner, Nov 15:
"open questions go here to answer later").
- **A per-engine tune gain** (idea, Dec 12, not asked): the S2000's and M3's
  real tune alone is worth about +5-7%; the game's tune adds about +3% on
  every engine (`docs/features/tune-and-imports.md`, "Left out").
- **Balance run-throughs (owner, Dec 2):** full career run-throughs for
  balance once the career is more solid. **Recheck there (owner, Dec 13):**
  the street and no-prep nights in drag classes 5 and 6, harder since the
  street launch fix (the back half of those fields launches properly now;
  `docs/features/street-launch.md`). Until then the steep ramp across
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


## Next up (the owner's to-do)
- **New cars: 30, in two sheets of 15** (`docs/features/new-cars.md`, Nov
  30). **Not final (owner, Dec 18): the owner is reworking the car list;** the
  voxel models cover the current 45 cars only. Was: list approved (Muscle 4, JDM 5, Classic 4, Compact 5, Euro 6 incl.
  the 330i and the two factory cup cars, Truck 4 incl. the Duramax and
  Power Stroke, Pro Stock + Radial vs Tire). Waits on the art (parked).
  The owner's order (Dec 1): the car list, play it through, re-adjust the
  career, then expand. The tester's notes come first whenever they arrive.
- **Hosting, on the back burner** (owner, Dec 9: make the GitHub project
  private but keep a link for the tester). On the free plan GitHub Pages
  only runs from a public project. Options given:
  - GitHub Pro (~$4/month): private, same link;
  - a second public project with only the built game: free, a new link, a
    token to set up;
  - Cloudflare Pages / Netlify: free, a new link, an account.
  The owner flips the visibility themselves.

## Parked ideas
- **Car art and customization** (parked Dec 9 until more usage / a Tripo
  plan; research done): Underground 2-style part swaps (per-car bumpers,
  skirts, hoods, wide bodies; shared wings and scoops on mount points), 3D
  first in Blender with the pixel sprites rendered from it, pilot the Monte
  (`docs/features/car-art-plan.md`; legal notes `legal-real-cars.md`).
  The PixelLab subscription question (Dec 8, `pixellab.md`) waits with it.
  **A voxel look is on the table (Dec 14-15):** the owner loves a voxel-car
  game's cars; a test AE86 was built (Dec 15; 22, then 44, now 66 cubes per
  metre, which the owner likes; `docs/art/voxel-test/`, spin page in
  `car-art-plan.md`), cut into swappable parts (NFSU2-style slots and mount
  points, owner's yes Dec 15; no new parts yet). Owner's phone: 60 fps at 66
  with 12 cars. **In the game as a play test (Dec 15): every car in a 3D race
  is the voxel AE86** (`docs/features/voxel-playtest.md`); waiting on the
  owner's race numbers. Next: the 86's A and C pillars (owner: rough), then
  the Monte at 66, from scratch, with parts.
- **Money and mystery boxes** (ideas only): rewarded ads for game cash
  (player's choice, capped, scaled by class), mystery boxes that give looks
  only (aura, tire smoke color, purge color...), earned by playing, not sold
  at random (`docs/features/money-and-boxes.md`).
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
- **Ghost duels (online step 1): cut** (owner, Dec 18: cut, not parked).
  The old plan stays in `docs/features/ghost-duels.md` for the record.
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


## Recently done (details: CHANGELOG and the feature files)
- Dec 15: the test race button (`test-race.md`); the voxel cars play test
  and the AE86's pillars (`voxel-playtest.md`); the 3D maps audit
  (`maps-polish.md`).
- Dec 13: how the AI launches on the street (`street-launch.md`); the docs
  organized (`docs/README.md`).
- Dec 12: Ray's builds (`big-build-taste.md`); the tune and the bolt-ons,
  the import engines (`tune-and-imports.md`); the LS3 / L99, LS7 and Coyote
  parts check (`v8-parts-check.md`); the circuit skill curve
  (`circuit-skill-curve.md`). Checked: the street start's night 2 fit
  still holds with the two-thirds rule (the untuned bolt-ons moved about
  0.01 s against the "about even" racer).
- Dec 9: the rival-builder tool (`rival-builder.md`), the LS1 check, the 25
  Shot Dry Kit, the name Build Season (`name.md`), OEM+ factory upgrades.
