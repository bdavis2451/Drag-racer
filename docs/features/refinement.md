# Refinement pass (fewer words, complexity under the hood, layout)

**Status (Dec 3):** the owner picked all of A (fewer words) and B (under
the hood); talking about the layout, the city map and the street races
before a plan. No code.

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

## Open questions
- The street: fix the spots as a fair side event (pick your odds: Easy /
  Even / Tough), add spot ladders with a boss each, or remove the spots
  (keeping the street start and the career's street nights)?
- The city map: the Street's screen only, remove it, or the hub of
  everything?
- The layout: This Week | Drag | Circuit | Street | Meets (Meets: car shows
  and your own events), or keep the menus and only cut words?
- Where the Promoter goes: Meets (with car shows), Home, or Drag?
