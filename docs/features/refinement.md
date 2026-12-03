# Refinement pass (fewer words, complexity under the hood, layout)

**Status (Dec 3):** the owner picked A (fewer words), B (under the hood),
the street fixed with spot bosses, the map replaced by a phone-friendly
street screen (or redone), and the layout This Week | Drag | Circuit |
Street | Events. Plan decided Dec 3; building Round 1.

## The owner's words (Dec 3)
"I think we need a refinement pass. This is sooo many words. This game is
complex, which is cool, but I think a lot of it should be under the hood,
know what I mean? Let's show the player the unlocks by just a text or
notification after they're unlocked, kind of like underground 2. Things
like that. Look at pretty much the whole game, what can be made better?
Look at where strip and circuit are, where street is, practice, layout of
the game in general. What can we do to make it better? Throw out any ideas
you have, do some digging, and be creative."
(With three phone screenshots of Career > The street: each card a column
of text: what it is, the callouts with their cars, pay, the first upgrades
as a list of parts, what both nights open.)

## What the game shows now (measured Dec 3)
`tools/tests/audit/words.js`, phone landscape (844x390): words on the
screen, and on the first view before scrolling. Screenshots:
`tools/tests/shots/audit_*.png`.

| Screen | Words | On first view | Buttons |
|---|---|---|---|
| Garage | 97 | 97 | 11 |
| This Week (new / mid) | 112 / 215 | 112 / 110 | 10 / 16 |
| Career > The street | 509 | 231 | 15 |
| Career > Strip | 217 | 143 | 21 |
| A strip event (tapped) | 272 | 151 | 21 |
| Career > King | 228 | 167 | 16 |
| Standings | 251 | 116 | 16 |
| Sponsors | 392 | 134 | 36 |
| Career > Circuit | 331 | 147 | 20 |
| Kings | 344 | 149 | 13 |
| Street (map) | 146 | 111 | 17 |
| Practice | 197 | 128 | 13 |
| Events | 281 | 112 | 24 |
| Team | 291 | 47 | 24 |
| Parts | 336 | 80 | 11 |
| Circuit entry | 143 | 140 | 4 |

Other counts: the Guide is about 10,700 words; the tour 13 steps; Ray's
texts 26, about 25 words each; the Race menu has 6 rails, Career 7 tabs
and 6 class chips (and the circuit's own 6 chips); the circuit lives in 3
places (Career > Circuit, Events > Circuit, Practice > Circuit), the drag
side in 5 (Career > Strip and King, Street, Practice > Drag strip, Kings,
Events > Car shows).

## Research (Dec 3)
- **Underground 2:** unlocks are announced by SMS on the in-game phone ("a
  new car is opened after every URL race you will be told by SMS"), and
  new shops found on the map open parts. The career is the city map:
  events are markers you drive to. (GameFAQs guides; Guru3D review: "an
  SMS notification feature which will give you tips on new races, unlocks
  and store location".)
- **CSR Racing:** each tier is a ladder of races against tougher
  opponents, then a boss; the screen is the car, the opponent and one
  number. (Wikipedia; Kotaku.)
- **Real Racing 3's redesign:** replaced the Career button with a Race
  button that goes straight to the most relevant series for your car:
  fewer menus between you and the next race. (EA news.)
- **Tutorials and text:** show, don't tell; teach in context, one thing at
  a time, when it's needed; don't repeat a tip; let players skip.
  (Smashing Magazine "Rethinking Mobile Tutorials"; Apple WWDC 2017 session 811
  on game tutorials; GDevelop
  "Text-Based Game Tutorials Don't Work".)
- Sources:
  https://gamefaqs.gamespot.com/pc/920469-need-for-speed-underground-2/faqs/33703 ,
  https://www.guru3d.com/review/need-for-speed-underground-2-review/page-3/ ,
  https://en.wikipedia.org/wiki/CSR_Racing ,
  https://kotaku.com/csr-racing-2-does-its-one-thing-better-than-before-1783118795 ,
  https://www.ea.com/games/real-racing/real-racing-3/news/upcoming-changes-to-career-and-series ,
  https://www.smashingmagazine.com/2014/04/rethinking-mobile-tutorials-which-patterns-really-work/ ,
  https://developer.apple.com/videos/play/wwdc2017/811 ,
  https://gdevelop.io/blog/improve-game-tutorials

## Ideas (Claude, for the owner to pick from)
### A. Fewer words
1. **Event cards as posters:** name, when, one line of chips (1/8 mi • 3
   callouts • $50 each), a reward icon, the button. The rest (who's on the
   card, the rules, the purse table) behind a tap on the card. Target: 15-25
   words a card.
2. **Unlocks after the fact (Underground 2):** no "First upgrades: ..."
   lists before a race. Win, and an **UNLOCKED** moment shows the parts
   (icons and names, one screen), Ray texts it ("New parts at the shop:
   headers, exhausts..."), and the shop marks them NEW. Before the race, a
   small 🎁 says there's something to win.
3. **Lock lines in five words:** "🔒 Win Street night 1".
4. **Numbers as chips, not sentences** everywhere (entry, pay, laps,
   cars, distance, when).
5. **Where you stand as a picture:** a bar with your car and the field's
   range, instead of a paragraph.
6. **Results:** WIN/LOSE, the money, one tip; the rest behind Details.
7. **The tour:** 13 steps down to 4 pointers (Race, the next race,
   Upgrade, the phone); first-time cards one sentence each.
8. **A text budget for new work:** about 40 words on a screen's first view
   (lists aside), 12 a line.

### B. Under the hood
1. **The load-up:** goes with your last choice (a small "Change" link)
   instead of a dialog before every race day.
2. **Heat, pressure, wear, pit gear, licenses, tech:** only shown when
   they matter (a warning when something's off), not as standing text.
3. **Sponsors and standings:** a progress bar and a line, the contract
   terms behind a tap.
4. **The clock:** "Not on now: Go there" dialogs become one tap from This
   Week (Go jumps there already).

### C. Layout
1. **Three worlds:** the Race menu's rail becomes **This Week | Strip |
   Track | Street | Meets**. Strip: the drag career (sections, King,
   standings), test & tune. Track: the circuit career, open races, series,
   test laps, the team's races. Street: the city map (street spots, the
   street start, wanderers, Kings). Meets: car shows, clubs, your own
   events (Promoter). Practice folds into Strip and Track; Career's 7 tabs
   go away; Sponsors and Kings move to a Profile page (from the garage's
   career line).
2. **The map as the hub (Underground 2):** the city map is the Race
   screen: tap Pixel Dragway for the strip, Pixel Raceway for the track,
   the street circuits for night races, the street spots, the shops.
   This Week as a side list. The most atmospheric; the most work.
3. **One-tap next race:** the garage's Race button shows the next race
   ("Street night 1 • Fri 10 PM") and goes straight to it (Real Racing
   3's fix), with the full menu one tap further.

### D. Feel
1. **A reward sequence after a win:** the money counting up, the stars,
   the UNLOCKED cards, a new car rolling in.
2. **Rivals with a line each:** a one-line taunt before a callout or a
   King race, Underground style.
3. **Icons for event kinds** on the road (a tree for Test & Tune, two cars
   for Shootout...) instead of SO / BKT / NP codes.

## Suggested order (smallest first)
1. Words and unlocks: posters, the UNLOCKED moment and Ray's texts, short
   locks, the tour (no layout change).
2. Under the hood: the load-up, standing text to warnings.
3. Layout: three worlds (or the map hub), one-tap next race.
4. Feel: the reward sequence, rival lines, icons.

## The owner's answers and questions (Dec 3)
- "All of A and B." Wants the three worlds explained more, asks where the
  event hosting (Promoter) ends up, and suggests calling them **Drag** and
  **Circuit** rather than Strip and Track.
- On the city map: "Originally, the city map was supposed to be the hub,
  but at this point I think it's kind of moved more to a calendar/time
  aspect. I'm kind of wondering if we should just get rid of the city map."
- On the street races: "I haven't used them in any of my testing
  playthroughs. They're a little too challenging... my chances to win are
  pretty much zero. I'm down to fix them and have them as a side event...
  I'm wondering if we should just get rid of that street section. But then
  again, I kind of like the street section. Maybe there's a better way that
  we could just tie it in."

## Findings (Dec 3)
- **The street spots can't be won.** `G.streetOpponents` (game.js) picks
  the regulars' builds whose estimate (`G.estimate` at the spot's grip,
  without the night's conditions) is nearest your car's; on a real pass in
  the night's conditions they run 0.3-0.5 s quicker. Simulated, 40 passes
  each (`tools/tests/audit/street.js`), at Downtown Lights: an AE86, Miata,
  Camaro V6 and Mustang 2.3 with a driver of skill .6, .75 or .9 won **0
  of 40** against every opponent offered. Bets start at $250 (Downtown),
  $1,000 (Route 99), $2,500 (Docks), $5,000 (Runway); the opponents are
  random names with no story; a win counts only for the money.
- **What the street section holds:** four bet spots on the map (Downtown
  Lights; Route 99, Harbor Docks and the Airfield Runway open by class),
  the wanderers (legend racers at one spot on certain nights, hinted by
  text), Wednesday's betting "Grudge Night" at the strip (the same name as
  the career's Grudge Night events), the No-Prep callouts and the Street
  King (Kings).
- **The city map** holds those four spots and five circuit venues whose
  buttons only lead to Events > Circuit and Practice > Circuit; the
  calendar (This Week) is what drives the game now.
- **Events** holds the open circuit races, the car clubs and short series
  (both drag: strip ladders and class series) and the car shows; the
  Promoter is its own rail.

## The owner's answers (Dec 3, later)
- The street: "go with 2: Fix it and add spot bosses".
- The map: "remove the map and make a new street screen that is more
  mobile friendly, or redo the map to be more mobile friendly. open to
  opinions and ideas here."
- Event hosting: "keep it in Meets but change Meets to Events".

## Research for the street (Dec 3)
- **Tokyo Xtreme Racer:** rivals are grouped in teams; beat every member
  and the team's leader challenges you; in TXR3, beating a leader or a
  wanderer lets you buy their car. Wanderers belong to no team.
  (speedrun.com TXR guide; Wikipedia, Tokyo Xtreme Racer 3; Gameranx.)
- **Most Wanted's Blacklist:** each rival opens with so many race wins
  and milestones; after beating one you pick 2 of 6 reward markers.
  (StrategyWiki; NFS wiki; TrueAchievements.)
- **Street Outlaws' list:** call out the driver directly above you, once
  a week. (Wikipedia; fan rules on the Forza forum.) The game's No-Prep
  King list already works this way (Drag).
- Sources: https://www.speedrun.com/tokyo_xtreme_racer/guide/661yx ,
  https://www.wikipedia.com/wiki/Tokyo_Xtreme_Racer_3 ,
  https://gameranx.com/features/id/526540/article/tokyo-xtreme-racer-how-to-unlock-all-wanderers/ ,
  https://www.strategywiki.org/wiki/Need_for_Speed:_Most_Wanted/Game_modes ,
  https://nfs.fandom.com/wiki/Blacklist_Duel ,
  https://Www.wikipedia.org/wiki/Street_Outlaws ,
  https://forums.forza.net/t/street-outlaws/54187

## Street screen mockups (Dec 3)
`tools/tests/audit/streetmock.js` (screenshots `shots/mock_*.png`): (A)
spot cards, each with its piece of the city map as its picture, the crew
and boss pips, tonight's hours and a wanderer tag; a spot's page with the
crew, the boss and tonight's three challengers (Easy / Even / Tough). (B)
the map fitted to the screen with big pins and a panel. Claude's pick: A
(big tap targets; B's downtown pins crowd each other on a phone).
The owner picked A. Pictures kept in `docs/features/refinement-mockups/`
(A: the spots and a spot's page; B: the map; C: the map redone).

## Plan (Dec 3, for the owner's OK)
### Round 1: words, unlocks, under the hood (A and B; no menus move)
- **Event cards as posters** (the career's cards, the street start's,
  This Week's): name, when, a line of chips (distance, field, pay), 🎁 when
  there's something to win, the button. The rest on a tap.
- **Unlocks after the fact:** after a win, an UNLOCKED card with the parts'
  icons and names (or the car), Ray's text ("New at the shop: ..."), NEW in
  the shop. No unlock lists on cards, entry screens or slips.
- **Locks in five words**; numbers as chips; **Where you stand** as a bar;
  **results**: WIN or LOSE, the money, one tip, Details for the rest.
- **The tour:** 4 pointers; **first-time cards:** one sentence each.
- **The load-up** goes with your last choice ("Change" to pick); heat,
  pressure, wear, licenses and pit gear only as warnings when they matter;
  **sponsors** as a progress bar with the terms on a tap.
- **A text budget** for every screen: about 40 words on its first view
  (lists aside).
### Round 2: the layout, and the street fixed
- **The rail: This Week | Drag | Circuit | Street | Events.**
  - Drag: the road (sections, the King), standings and sponsors, test &
    tune and licenses, clubs and short series, the drag Kings.
  - Circuit: the road (sections, the Championship), open races (Pixel
    Raceway and the street circuits), the Night Series and invitations,
    test laps and test days, the Circuit King.
  - Street: the new spot screen (the map goes), the street start while it
    lasts, the four spots, the wanderers on their nights.
  - Events: car shows and your own events (the Promoter).
  - Career's tabs, Practice and the Promoter rail go; This Week stays.
- **The street races, fixed:** each night, three challengers measured in
  the night's real conditions: Easy, Even and Tough, paying 0.5x, 1x and
  2x the bet; smaller bets (Downtown $100-$500, Route 99 $250-$1,000,
  Docks $500-$2,500, Runway $1,000-$5,000).
### Round 3: crews and bosses
- **Each spot has a crew** of three regulars (names, cars, a line each)
  and a **boss**. Call out each regular once (a bet race); beat all three
  and the boss texts you a callout; beat the boss for the reward
  (question) and the next spot opens (question).
- **Strength:** the crews fitted to your car when the spot opens (so
  they're winnable), the bosses fixed builds to build toward (question).
- **Wanderers** stay, at their spots on their nights.
- **Wednesday's betting night at the strip** ("Grudge Night", the same
  name as the career's events): folded into the spots and removed
  (question).
### Saves, rivals, left out
- Old saves keep everything they've won; the street's crews start fresh.
  The career's rivals (the snapshot) don't change.
- Left out: street rep, a quick-race mode, the circuit venues on a map.

## The owner's answers to the first plan questions (Dec 3)
- **The street screen:** likes B's way of working (the map with a panel)
  but "the map looks just bad": asked how good it could look with real
  curves and a better inner city, and for a look at other games' maps.
- **Boss rewards:** a mix of cash purses and **early parts**: "unlock a
  part from the next set of parts that the player hasn't unlocked yet...
  say a racer is stuck, he can come here, do these races, and leave with
  say the race exhaust when he doesn't quite have it unlocked yet... make
  sure the part unlocks make sense".
- **Spots open by drag class, as now** (Downtown class 1, Route 99 class
  2, Harbor Docks class 3, Airfield Runway class 4).
- **Crews and bosses: all fixed builds.**

## Map research (Dec 3)
- **Mini Motorways** (Steam screenshots): flat colour, big soft land
  shapes, thick rounded roads, only the roads that matter, bold coloured
  blocks; its night palette (dark navy, grey roads, bright blocks) reads
  well on a small dark screen. The look came from novelty tourist maps
  that blow up the important roads and buildings (Dinosaur Polo Club).
- **Tokyo Xtreme Racer (2025)** (Steam screenshots): rivals meet you with a
  portrait and one line ("CINDERELLA PAST MIDNIGHT"): a model for the
  bosses' callouts.
- **Underground 2's map:** a dark GPS city with glowing freeways (what
  ours copies); The Crew Motorfest's map was called the coolest of 2023
  (Kotaku, Yahoo/Kotaku).
- **Why ours looks bad:** it's drawn at 480x270 and blown up 2-3x
  (blocky), the roads are straight runs with sharp corners, the dithering
  is noise at phone size, every line has the same weight, and the pins are
  small and crowd downtown.
- **The prototype** (`tools/tests/audit/mapmock.js`,
  `shots/mock_C_map_redone.png`): the same city drawn at the phone's own
  resolution: coast and roads as smooth curves, freeways cyan with a glow,
  streets amber, downtown as lit blocks on a turned grid, the harbor's
  containers, the runway, the hills as contour lines, a soft glowing
  shoreline, thumb-size pins with the crew's pips, the panel beside the
  map. A day's polish could add: light trails moving on the freeways,
  pulsing pins for what's on tonight, landmark sprites (the towers, the
  bridge, the dragway, the raceway), the wanderer's marker on their nights,
  a quick zoom into the district when a spot is tapped.
- Sources: https://store.steampowered.com/app/1127500/Mini_Motorways ,
  https://dinopoloclub.com/2023/07/23/behind-the-scenes-concepting-mini-motorways/ ,
  https://twinfinite.net/features/mini-motorways-interview-dinosaur-polo-club-talks-aesthetics-traffic-their-name/ ,
  https://store.steampowered.com/app/2634950/ ,
  https://kotaku.com/the-crew-motorfest-best-cool-map-ubisoft-forza-horizon-1850829974

## Boss rewards (proposal, Dec 3)
- Each spot: three regulars and a boss, fixed builds a step above the
  class the spot opens with. First wins pay: regular 1 a purse, regular 2
  an **early part**, regular 3 a purse; the boss a bigger early part and a
  purse. Later races there: the money races (Easy / Even / Tough).
- **An early part** is one level above what the player has in that group
  when they win it (if they have that level already, the next one up, or
  the purse if the group's maxed). It opens that one part only, not the
  whole level.
- **Parts that fit the place:** Downtown (cold asphalt, 1/8): a drag
  radial (regular) and a cold air intake or exhaust (boss); Route 99
  (better road, bigger bets): headers (regular), a camshaft or ECU tune
  (boss); Harbor Docks (hard to hook): traction bars or rear suspension
  (regular), a converter or clutch (boss); Airfield Runway (1/4, big
  power): an intercooler or fuel system (regular), a turbo or blower kit
  (boss). The exact parts are chosen per level from the catalog so each is
  buyable and fits the cars that race there.

## The owner's decisions (Dec 3, last)
- **The street screen: A, spot cards** (not the redone map C; the map
  goes).
- **Rewards:** "Yes, that mix": regular 1 a purse, regular 2 an early
  part, regular 3 a purse, the boss a bigger early part and a purse.
- **Money races:** Easy / Even / Tough at 0.5x / 1x / 2x, the smaller bets.
- **Wednesday's betting night** stays, renamed: **Midnight Madness**
  (research: real tracks' street-legal weeknight programs: Brainerd's
  "Wednesday Night Drags - Street Legal Style", IRP's "Wild Wednesdays",
  WWT Raceway's and Maryland's "Midnight Madness", Bandimere's "Take it to
  the Track"; cash grudge races are "Cash Days". Sources: exploreminnesota
  .com/event/wednesday-night-drags-street-legal-style/8873 ,
  raceirp.com/wildwednesdays/ , wwtraceway.com (Midnight Madness),
  pressreader.com (Bandimere), dragzine.com (Pacemakers Cash Days).)
- **Unlocks:** "Ray's text + NEW only": no UNLOCKED card; Ray texts what
  opened, the shop marks it NEW.
- **Overnight, Dec 3:** Round 2 is built and pushed straight to the tester
  ("Build and push it"), no preview hold.
- **Order:** Round 1 first (words, unlocks, under the hood), then Round 2
  (the layout, the spot cards, the money races fixed), then Round 3 (crews,
  bosses, early parts).

## Round 1a build notes (Dec 3)
- **Posters** (`UI.poster` in `ui.js`): the picture and tag (or a badge),
  the name, when (`G.whenText`), chips (`.pchip`), 🎁 when a win opens
  something, one status line, a note, a warning, the lock shortened
  (`DR.shortLock`: "Win both street nights", "Win 3 in section 2", "Again
  next Saturday night"; the toast keeps the full reason), Details ▾ for the
  rest (the blurb, the class rule, who's in it, the purse table, the cost
  a pass). Used by the strip's event cards (`screens.js` ladderCard), the
  circuit career's (`circuitui.js` cEventCard) and the street start's.
  Words on a card: the street start's 27-33 (were about 130), the strip's
  and the circuit's about 25 (were 80-100).
- **Unlocks by text** (the owner: "Ray's text + NEW only"): `phone.js`
  `P.unlocked(tokens)` sends Ray's "Nice win. New at the shop: Sport wheel
  & tire parts (drag), window tint at the body shop." (urgent, a few
  seconds after the race); `G.winEvent` (the drag ladder, the Kings, the
  class's races) and `G.cupFinish` (the circuit) call it; the street
  start's wins call it with their groups ("engine bolt-ons"). No unlock
  lists any more on the slip (`race.js` unlockBox), the circuit results,
  the race toasts, the cards or the circuit entry (a 🎁 instead).
- **NEW in the shop** for the street start's first levels: per shop
  section (`c.ss.seen`), till you've looked.
- **Guide:** Parts (the 🎁, Ray's text, NEW), the Race menu (Details).
- **Tested:** `tools/tests/refine/r1a.js`; `start/ss2.js` updated.

## Round 1b build notes (Dec 3, overnight)
- **Results** (`race.js` showResult): the side shows WIN or LOSE, the
  margin, one line and the money; Details ▾ has the rest (the news, the
  money line by line, wear, notes, your best). The one line, in order: a
  pink slip, what broke, a license, a tuner's verdict; then after a win the
  big moment or the night's progress (the ladder's first news line), after
  a loss a tip: the wheelspin/TC note, or a new one worked out from the
  pass ("Your car was quicker: the launch lost it (reaction .437 to
  .262)", "Their car ran 0.277s quicker. Upgrade or tune to close it",
  "Red light: you left before the green"). Wear on the side only when
  half gone. 13-14 words before Details (were 40-60). The pit button no
  longer says "next: Next callout".
- **The tour** (`tutorial.js`): 13 steps down to 4 pointers: Upgrade (with
  the welcome), the phone (and the Guide's ?), Race, This Week's Next up.
- **First-time cards** (`firsttime.js`): one sentence each.
- **The load-up** (`gear.js` UI.loadUp): the sheet the first time; after
  that a race day goes the way you went and packs what you packed (or the
  automatic load, if you kept it: `last.auto`), unless that no longer fits
  or you can't pay, then the sheet. **Change load** on the strip's cards
  and the street start's (`screens.js` changeLoad, `UI.loadFull`) opens
  the sheet.
- **Warnings only:** the pit's car box (`pit.js`) shows a warm or hot
  engine (with the cool-down), nitrous under 90%, wear from 50%, damage;
  else "Ready to race". Pit work shows only when the crew can do a job or
  the car's broken. The race-day card (`race.js`) shows tech and wear only
  when there's a problem (it showed "No tech on the street" in red for a
  car that couldn't run: now the real reason). The garage's build sheet
  shows wear from 50%.
- **Sponsors** (`sponsors.js`): the class sponsor's card is the pay, a
  contract bar (each line's share), one line of the counts, Terms ▾ for the
  contract, its payout and the King's rule. The headers' explanations
  went behind their ? (words 392 → 277, on screen 134 → 75).
- **Where you stand** (`circuitui.js`): a bar, quicker to the left: the
  rivals' range shaded, your car's ideal lap (green), your best driven lap
  (blue); one line of the times and the handicap start's slot.
- **The clock** (`schedule.js`): This Week's Go jumps straight there,
  asking only when the jump passes the 1st with bills due or leaves garage
  work waiting (`G.skipText(t, noWork, warnOnly)`). "Not on yet" (racing
  something that isn't on): when, the warnings, Go there.
- **Text budget:** the circuit entry's lines cut (the "You" row says "in
  3D", which also fixed its overlap from the backlog; the prizes line; the
  car rule "Cars rated 1:44.00 or slower"). Words now: pit 57 (86), race
  day card 56 (73), circuit entry 120 (140), sponsors 277 (392). The race
  menu's screens carry 30-40 words of menus each: Round 2 redoes those.
- **Guide:** the slip's side, Go, the pit, the load-up, the sponsor bar,
  wear, Where you stand.
- **Tested:** `tools/tests/refine/r1b.js` (a street night won with a hired
  driver, a street spot lost, the tour, the cards, the load-up three ways,
  the pit, the sponsor card, the entry's bar, Go).

## Round 2 build notes (Dec 3, overnight; the owner: "Build and push it")
- **The rail** (`screens.js` UI.RaceMenu): This Week | Drag | Circuit |
  Street | Events (tab ids week, drag, circ, street, events). Career's tabs,
  Practice and the Promoter rail are gone. `route()` takes every old way in
  (`'career'` with `UI.careerSub`, `'map'`, `'practice'`, `'test'`,
  `'circuit'` with `UI.circuitTab`, `'promo'`, old saved tabs) to its new
  place; `UI.careerSub = 'cking'` is the Circuit King.
  - **Drag:** Road (the class's sections), King, Standings, Sponsors, Test &
    tune (and the license tests), Clubs & series, Kings (the drag Kings).
  - **Circuit:** Road (the circuit classes, the Championship), Open races
    (`UI.circuitEventsView`: Pixel Raceway, the street circuits, the Night
    Series, invitations, watching), Test laps, Circuit King.
  - **Street** (`street.js`, new): the street start while it lasts, Midnight
    Madness, the spots as cards (each with its corner of the old city map,
    `DR.drawCityMap` at zoom 3.2), a spot's page, the rumors.
  - **Events:** car shows and your own events (`UI.promoterBody`).
  - The map view, the circuit venues' panel and the old spot panel are
    gone from `screens.js`; `citymap.js` stays for the card pictures.
- **The street races, fixed** (`street.js` `DR.Street.challengers`): each
  night a spot has three: Easy (about 0.35 s slower than your car on an
  eighth), Even (about 0.05 s slower), Tough (about 0.25 s quicker; a
  quarter takes 1.55x the gap), paying 0.5x, 1x and 2x the bet (`cfg.payMult`
  in `race.js`); a loss costs the bet. Measured with `G.estimate` in the
  race's own conditions (`DR.Race.cond`, the grip over the surface's base),
  which matched simulated passes within about 0.05 s (probe, Dec 3; the old
  `G.streetOpponents` read the street's grip as absolute and the night's
  conditions not at all, so powerful cars looked slow). A shortlist first
  (the regulars' quarter times scaled by your car's own quarter-to-tonight
  ratio, 5 per tier) keeps it to about 15 estimates (all 600 took 22 s).
  Cached per spot, night and build; the night picks among the 3 nearest by
  a seeded draw, names and colors too. **Each challenger races you once a
  night** (`G.state.stNight`; a forfeit counts as a loss): my call, to stop
  farming Easy for money; the owner to confirm.
- **Bets** (the owner): Downtown $100/$250/$500, Route 99 $250/$500/$1,000,
  Docks $500/$1,000/$2,500, Runway $1,000/$2,500/$5,000 (`ST.BETS`, set on
  `DR.CITY` at load).
- **Midnight Madness** (the owner's name): Wednesday's betting at the strip
  (slot `grudge`, Wed 6-11 PM) with the same three on the prepped eighth,
  its stakes as before. Renamed in the card, the gate, This Week, the
  calendar's legend and info, the Guide and the glossary (the career's
  Grudge Night events keep their name). The old comment's "class rep"
  wasn't in the code.
- **Texts:** every menu path ("Career > Circuit", "Race > Practice", "Race >
  Events > Circuit", "Race > Promoter"...) in the Guide, Ray's texts, the
  street start, the Kings, licenses; the Guide's Race menu and Street
  topics rewritten; This Week's footer.
- **A redraw keeps its tab:** `UI.refresh` replays the original argument
  ('career' with `UI.careerSub` already used up), so RaceMenu takes
  `UI.raceTab` when `UI.refreshing` (found by drive/web11: tapping a
  circuit stop bounced to Drag).
- **Tested:** `tools/tests/refine/r2.js` (the rail, every old way in, the
  street start first in a new game, a spot's three in the night's
  conditions, the bets, mid-game spots by class, Midnight Madness's three,
  an Easy race won for half the bet, once a night).

## The owner's answers (Dec 4, morning)
- **Each street challenger once a night: keep.**
- The ideas doc (`ideas-dec4.md`): the owner is looking; answer to come.
- **Round 3: go** ("go ahead and start round 3").

- **Round 3's purses: half the proposal** (regulars half the crew's class
  base, the boss the base): Downtown $300 / $600, Route 99 $900 / $1,800,
  Harbor Docks $2,500 / $5,000, Airfield Runway $6,000 / $12,000.
- **Crew and boss races: the spot's middle bet** (Downtown $250, Route 99
  $500, Docks $1,000, Runway $2,500); win their bet and the reward, lose
  yours and call them out again another night.
- **The boss: any street night** once the crew is beaten, after a callout
  text.

## Round 3 build notes (Dec 4)
- **Crews** (`street.js` `ST.CREWS`): Downtown "The Lights" (Tony
  "Two-Step" Vasquez, Shay Brooks, Marcus "Ghost" Lin; boss Vince "Redline"
  Okafor), Route 99 "Ramp Runners" (Dee "Overpass" Harmon, Rocco Bianchi,
  Nina "Nitro" Park; Big Sal Moreno), Harbor Docks "Dock Rats" (Jules Kane,
  Pete "Wrench" Duarte, Kenji Sato; Lena "Harbor Master" Voss), Airfield
  Runway "Airfield Aces" (Ace Callahan, Rhonda Fleet, Diego "Afterburner"
  Cruz; Cole "Captain" Hayes). A line each; the boss's callout text.
- **Their cars** (`ST.crewOpp`): from the drag class above the spot's,
  every regular's five builds sorted slowest first; the three at the 30%,
  50% and 70% marks, the boss at 97% (a different regular each); skill at
  least .6/.68/.76, the boss .88. Downtown's: 13.87, 13.64, 13.39 s on a
  prepped quarter (a stock starter runs about 16).
- **Rewards** (`ST.crewResult`, called from `race.js`'s street result):
  regular 1 a purse, regular 2 an early part, regular 3 a purse, the boss
  an early part and a purse (`ST.PURSE`); a second win pays nothing more.
  Beat the three and the boss texts you (sender `boss_<spot>`, its own name
  and color; `P.SCRIPT` exposed in `phone.js`). The callout is the spot's
  middle bet (`ST.stake`); each crew member races you once a night.
- **Early parts** (`ST.earlyPart`): the spot's slots in order (Downtown: a
  drag radial; the boss a cold air box or exhaust. Route 99: headers; cams
  or an ECU. Docks: rear suspension; a converter or clutch. Runway: an
  intercooler or fuel pump; a turbo or blower kit), one level above your
  drag level in that group (or the one after), a drag or shared part that
  fits your car, the cheapest. Stored in `careerState().early` ('cat:id' →
  {lvl, seen}); `G.partUnlocked` opens that part only; NEW in the shop till
  you look (`groupHasNew`, `isNewPart`, `markGroupSeen`); Ray texts it
  ("... (opened early, from the street)"). None to give: the purse.
- **Screens:** the spot's page lists the crew (who, car, line, what a first
  win pays, Call out / Beaten / Again another night) above the money races;
  the spot's card shows CREW ●●○ and the boss (🔒, ! when open, ♛).
- **Guide:** the Street topic; glossary Crew, Early part.
- **Tested:** `tools/tests/refine/r3.js`.

## Open questions
- None for Round 3.
