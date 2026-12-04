# The career ladder's presentation (doc only, no building)

Status: **approved Dec 4 (owner), building: everything at once, drag and
circuit together.** Was: research and ideas, Dec 4 (overnight).

## Decisions (owner, Dec 4)
- **1 Race nights as cards:** yes, all of it. **Order the cards by the
  next available: soonest event first.**
- **2 The King as a card:** yes, but **the art is the King's car** (you
  win the King's car), not a face. The street can stay crew-based.
- **3 Progress line:** yes. **4 Classes only once reached, one teaser for
  the next:** yes. **5 Fewer tabs:** yes (KING into the road, KINGS ->
  TRACK KINGS, STANDINGS and SPONSORS behind SEASON), **on the circuit
  too**. **6 Unlocks arrive (flip, NEW):** yes. **7 The circuit the same
  way (the regulars behind "The field"):** yes.
- **8 Night map:** no (more a sit-down console thing: too much time and
  fluff for mobile). **9 Flyer skins:** hold.
- Questions: 1 hide locked (a face-down card); 2 picture cards like the
  street spots; 3 the King's card shows his car; 4 hidden, one teaser
  for the next; 5 the merge; 6 both ladders at once; 7 no night map.
 The owner asked for a doc
only: "Look into how we may be able to make the career ladder more
presentable... hide the locked events in some manner, perhaps have the
races appear in a fashion like the street night spots do? dont build yet
just make a doc and research, do some critical thinking, be creative."
Nothing here is decided. Questions for the owner are at the end.

## Build notes (Dec 4)
- **Shared pieces** (`ui.js`): `UI.lcard` (a picture card: picture, distance
  or laps tag, NEW, title, date, one line; class `lcard ev` + `t-<kind>`, a
  hidden `.rglyph` code the tests use), `UI.lcover` (a folded or face-down
  section), `UI.lprogress` (S1 ✓ ─ S2 ●○○ ─ S3 ─ KING, with the old "?"
  note), `UI.lbadge` (CLASS n · NAME, ◀ ▶ over reached classes, an extra
  button), `UI.lbanner` (a new class's name, up 6 s, grows in once),
  `UI.lsoon` / `UI.lwhen` (the order and the date from `G.slotWindow`),
  `UI.lseen` / `UI.lsee` / `UI.lseenInit` (NEW: `careerState().lseen` for
  drag, `lseenC` for circuit; the first look marks everything open as seen,
  so old saves and new games see no NEW), `UI.lflip` (the flip plays for
  its first 0.65 s, through a redraw).
- **Drag** (`screens.js`): `dragView` (tabs Road, Test & tune, Clubs &
  series, Track Kings; the badge with Season; `kingPick` / `seasonOn` take
  the old King / Standings / Sponsors ways in; a fresh visit opens on the
  Road), `seasonView` (sponsors + standings), `sectionsView` (cards: the
  open races soonest first, then this section's cleared ones; done sections
  fold (`foldOpen`); the next section face down; the King's card last with
  their car from `G.oppInst`, grey until the sections are done; tap it for
  King nights (`kingView`) in the detail column), `evArt` (the poster's car:
  the quickest regular, the opponent, or the show's picture). Class chips
  (`stageChips`) and the road (`.sroad`, `.secol`, `.rnode` CSS) are gone;
  `UI.ladderLegend` too.
- **Circuit** (`circuitui.js` `careerCard`, `screens.js` `circView`): the
  same, each race's picture its track's postcard (`UI.circuitThumb`), the
  Championship's rival and their car last, the regulars in a card from "The
  field" (the old list under the poster). The badge CIRCUIT n · NAME; the
  tabs were already four.
- **Pad** (`pad.js`): something scrolled off the side of a row that scrolls
  sideways stays reachable (the sweep found the circuit row's first card cut
  off after moving right).
- **Guide**: the Race menu topic (the Road as cards, Season, Track Kings,
  NEW; the circuit's cards and The field), the sponsor line (Season).
- **Tests**: `tools/tests/refine/ladder.js` (new); the tests that tapped the
  old squares now tap `.lcard.ev`, by kind where the order matters (web15,
  r1b); web1 checks the King's card and Season.

## What a new player sees today (Race > Drag, phone size, a new game)
Screenshots taken on the 844x390 phone view:
- **Two rows of tabs before any race:** ROAD, KING, STANDINGS, SPONSORS,
  TEST & TUNE, CLUBS & SERIES, KINGS, then CLASS 1 plus five locked
  classes (🔒 CLASS 2 to 6).
- **The summary is said twice:** "Backroad Beaters · Section 1 of 3 ·
  0/12 events · ✗ King · the King opens the next class" on a bar, then
  "Backroad Beaters 0 / 12 events" as the heading under it.
- **The road is 12 boxes plus a King, and 8 of them are "?":** sections 2
  and 3 are grey question marks; the King is a locked box. A legend line
  ("TT Test & Tune · GR Grudge Night · SO Shootout · ST Street") decodes
  the two-letter boxes, and a rule line under it ("Finish 3 of a
  section's 4 events to open the next.").
- **The race you can actually run** (the poster, NEXT UP) sits to the
  right and is cut off at the bottom of the phone screen.
- **KING and KINGS** are neighbouring tabs: the class King, and the
  Bracket King / No-Prep King lists. Easy to mix up.
- **Race > Circuit** is the same shape (C1-C6 tabs, 12 boxes with locks,
  the poster), plus the section's eleven regulars with lap times under
  it: the tab is three screens tall.
- **Race > Street**, by contrast, is the one players like: big picture
  cards of the spots (Downtown Lights, Route 99, Harbor Docks, Airfield
  Runway), a lock and one short line on the ones you can't race yet
  ("🔒 Drag class 2"), the crew and boss pips on the open one.

## How the era did it (research)
- **Underground 2:** a city map; the map shows the shops, the Outrun
  opponents and the **known** races, **not the hidden ones**; your stage
  decides which races exist at all; winning unlocks parts, cars and new
  events that then appear on the map. ([Wikipedia][nfsu2-wiki],
  [NFS wiki: Drag][nfsu2-drag], [NFS wiki: Special Event][nfsu2-special])
- **Most Wanted (2005):** the career is a ranked list of named rivals,
  the Blacklist, #15 up to Razor at #1; each rival is a wall to work
  toward, with conditions to meet before you can race them; beating one
  gives you a pick of reward markers. ([GamePressure][mw-career],
  [StrategyWiki][mw-modes], [NFS wiki: Markers][mw-markers])
- **ProStreet:** a career map of **race days**; each race day has a win
  score and a higher dominate score (each earns a reward pick);
  **Showdown** race days are the tier gates, and dominating all three
  opens the Showdown King. ([NFS wiki: Career][ps-career],
  [TrueAchievements][ps-ta])
- **Tokyo Xtreme Racer** (from memory, not checked tonight): rivals by
  team on the highway, a list of named "Wanderers" whose names are hidden
  until you meet them.

What they share: **you see the next thing, not the whole tree.** The
future is a name, a face or a silhouette, never a grid of question marks.
Unlocks are an event (a new marker, a new face), not a box turning from
grey to blue.

## Ideas
**1. Race nights as cards (the owner's idea).** The Drag tab opens on a
row of big picture cards, like the street spots: only what you can enter
now (this section's four events), each a scene (the strip at night for
Test & Tune, the grudge lanes, the Shootout board, a street spot), the
distance, the purse, ✓ and your best if you've won it, and its date.
Tap = the poster you have today. Done sections fold into one "Section 1
✓" card (tap to rerun). Behind the open cards, **one face-down card:
"Section 2 · 4 races · win 3 here to open"**. Locked events aren't
listed at all.

**2. The King as a face, not a box (Most Wanted's wall, our street
bosses).** The last card in the row is the class King as a person: name,
car, best time, a short line (for example "Backroad King: 'Bones' Reyes,
'79 Malibu, 13.9": a made-up example; the class's roster has the real
names). Grey silhouette until the sections are done, then lit:
"He'll race you now." The street crews already work this way (CREW ○○○
BOSS 🔒); the ladder would speak the same language.

**3. A progress line instead of the 12 boxes.** One line on top:
`CLASS 1  ●●○ S1 ─ S2 ─ S3 ─ KING`. It says how far you are and how far
is left without naming what's locked. It replaces the summary bar, the
heading, the legend and the rule line (four lines become one).

**4. Classes: only the ones you've reached.** The class tabs become a
badge, `CLASS 1 · BACKROAD BEATERS`, with ◀ ▶ between the classes you've
opened (for reruns). The next class shows as one teaser line after the
King card: "Next: Class 2, Rookie Nights (beat the King)". Classes 3-6
don't show until they're next.

**5. Fewer tabs.** KING goes (the King is the last card); KINGS becomes
**TRACK KINGS** (the Bracket King and No-Prep King lists); STANDINGS and
SPONSORS could move behind one SEASON button. From seven tabs to four:
ROAD | TEST & TUNE | CLUBS & SERIES | TRACK KINGS.

**6. Unlocks arrive (Underground 2's feel).** When a section opens, its
four cards are dealt face down and flip the first time you look (NEW on
each), with Ray's text as today. A new class: the badge changes with the
new class's name in big letters, once.

**7. The circuit the same way.** The same cards for Hot Lap, Sprint,
Night, Feature; the Championship as the face card (the class's champion,
car and lap). The eleven regulars move behind a "The field" button on
the card (they matter at the race, not on the menu).

**8. Bigger, later: one night map for everything** (Underground 2's
world map). The strip, the raceway, the street spots, the shows, as
places on the city map, with markers for what's open this week. It fits
the circuit (several tracks) and the street (spots already on a map),
less so the drag ladder (most of it is one strip). A big rework of the
Race menu: park it unless the owner loves it.

**9. Skins for idea 1, if the art time is there:** flyers pinned on the
shop's corkboard (paper, tape, tear-off strips; "new flyers on the
board" after a win), or a race-night poster wall. Same data, more art.

## Critical thinking
- **Hiding costs the goal.** A player who can't see what's ahead loses a
  reason to keep going. The progress line (3), the face-down card (1),
  the King's face (2) and the next-class teaser (4) keep the goal in
  view while hiding the clutter. Named locked events (what races section
  3 holds) are what goes; the Guide can still list them.
- **Reruns must stay easy.** Done events are still cards (✓, your best),
  and older sections fold into one card, so nothing a player has earned
  disappears.
- **The phone screen is short (390 px).** Today the race you can run is
  cut off; cards first puts it on top. A sideways row of 4-6 cards
  scrolls like the street spots already do.
- **Two ladders, one look.** Doing drag and circuit together keeps the
  game consistent; doing one first is the smaller step (the drag ladder
  is the first thing a new player meets).
- **The calendar stays the truth.** This Week and the posters don't
  change; this is how the ladder is shown, not how it works. No data
  change, so old saves, rivals and the tests of the ladder's rules are
  untouched (only the screen tests change).
- **The controller** reaches cards already (the sweep, Dec 4).
- **Risk: two places that say the same thing.** The Garage's NEXT box and
  This Week already show the next race; the ladder shouldn't become a
  third copy. Its job is "where am I in the career", so the progress line
  and the King lead, the cards follow.

## A sketch (Race > Drag, phone)
```
 CLASS 1 · BACKROAD BEATERS      ●●○ S1 ─ S2 ─ S3 ─ KING      [◀ ▶]
 ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
 │ (strip   │ │ (grudge  │ │ (board   │ │ (street  │ │ ▒▒▒▒▒▒▒▒ │
 │  at night│ │  lanes)  │ │  lights) │ │  spot)   │ │ SECTION 2│
 │ TEST &   │ │ GRUDGE   │ │ SHOOTOUT │ │ STREET   │ │ 4 races  │
 │ TUNE ✓   │ │ NIGHT    │ │ 1/8 mi   │ │ 1/8 mi   │ │ win 3 to │
 │ 14.92    │ │ Sat 8 PM │ │ Win $300 │ │ Fri 10PM │ │ open     │
 └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘
 THE KING  ▓ "Bones" Reyes · '79 Malibu · 13.9 · after S3   (example name)
 ROAD | TEST & TUNE | CLUBS & SERIES | TRACK KINGS
```

## My recommendation
Ideas **1 + 2 + 3 + 4 + 5** as one round, on the drag ladder first, then
the circuit (7). Then 6 (the flip) as polish. Keep 8 (the night map)
and 9 (flyer skins) parked.

## Questions for the owner (to ask as multiple choice)
1. Locked events: **hide them** (a face-down card per locked section) /
   show them greyed but without names / keep today's boxes.
2. The look: **picture cards like the street spots** / flyers on a
   corkboard / keep the road but tidy it.
3. The King: **a face card (name, car, time)** / a locked box as today.
4. Classes not reached yet: **hidden, one teaser line for the next** /
   all six tabs as today.
5. Tabs: **merge KING into the road, rename KINGS to TRACK KINGS** /
   also put STANDINGS and SPONSORS behind one SEASON button / as today.
6. Order: **drag first, then circuit** / both at once.
7. The night map (idea 8): park it / talk about it.

[nfsu2-wiki]: https://en.wikipedia.com/wiki/Need_For_Speed_Underground_2
[nfsu2-drag]: https://nfs.fandom.com/wiki/Need_for_Speed:_Underground_2/Drag
[nfsu2-special]: https://nfs.fandom.com/wiki/Need_for_Speed:_Underground_2/Special_Event
[mw-career]: https://www.gamepressure.com/needforspeedmostwanted/career/ze1e8
[mw-modes]: https://www.strategywiki.org/wiki/Need_for_Speed:_Most_Wanted/Game_modes
[mw-markers]: https://nfs.fandom.com/wiki/Need_for_Speed:_Most_Wanted_(2005)/Markers
[ps-career]: https://nfs.fandom.com/wiki/Need_for_Speed:_ProStreet/Career
[ps-ta]: https://www.trueachievements.com/game/Need-for-Speed-ProStreet/walkthrough/3
