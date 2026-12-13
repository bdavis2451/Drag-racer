# QoL pass: menus, information and writing

Status: **Done. Round 2 planned and OK'd Nov 29: 2a (code names, empty
sections, text size) and 2b (the Guide) built and shipped Nov 29.
Round 1 built and shipped Nov 29** ("?" cards, readable sizes,
the phone banner, the writing pass; owner's OK on the plan Nov 28). Round
2 (the Guide with search and a glossary, full names for codes,
empty-section cleanup, a text size setting): the owner said to start it
without waiting for round 1 to be played (Nov 29).

## Owner's decisions (Nov 28)
- **Round 1 (now):** "?" info buttons, bigger text and buttons, the phone
  banner fix, the writing cleanup.
- **Round 2 (after round 1 has been played):** the Guide with search and a
  glossary, full names for codes, empty-section cleanup, a text size
  setting.
- **"?" opens a small card over the screen** (tap anywhere to close).
- **On screen: one short line where it matters for the choice;** the rest
  behind "?".

## Owner's request (Nov 28)
"Do a qol pass on all menus and writing, add buttons for additional info
instead of throwing it random places, things like that. Do a bunch of
research on how games display info and set up menus and make things
playable, see what we can do."

## Research (sources at the end)
**What players do with text**
- Over 80% of playtesters clicked straight through a how-to-play screen;
  the ~20% who read it all won (Jason Davey, "7 UX Lessons From The
  Trenches", GameDev.net, Steamhounds playtests). Players also missed small
  on-screen prompts.
- Prompts that say what to do *now*, one at a time, beat a block of
  instructions (same). A tooltip that names the benefit ("Gain focus.
  Unlocks your most powerful abilities") gets used; a bare label doesn't.
- Tutorials aren't documentation: pop-up tutorials interrupted and players
  forgot them; a searchable in-game codex plus richer context tooltips
  fixed retention (Wayline, "Tutorials Aren't Docs").
- Apple HIG, Offering help: relate help to the task in front of the
  player; make it easy to dismiss; tips one or two sentences, simple
  features only (more than three actions is too much for a tip); show a tip
  only to people who haven't used the feature.

**Progressive disclosure** (the core of "buttons for more info")
- Keep essential content in the primary UI; put advanced detail one tap
  away (Interaction Design Foundation; ui-audit patterns). On touch there's
  no hover: tooltips open on tap, stay short, never hold required steps or
  buttons (ui-audit; Smashing Magazine, "Designing Better Tooltips For
  Mobile"). Long tooltip text that covers the screen confuses as much as
  it helps (Smashing).
- Clean UI isn't minimal UI: prioritise what matters at this moment,
  "if you can't justify an item's prominence, shrink it; if you can't
  justify its existence, kill it"; use plain language; limit options
  (Indieklem, "Make your game's interface clearer"). Overload and underload
  both drive players off; keep the back button in one place (itch.io,
  "Why Your UI Design Is Pushing Players Away").
- Racing games: Forza players ask for a current / selected / difference
  view of stats rather than hunting per part (forums.forza.net); Gran
  Turismo gives each tuning setting a short description of its range and
  effect (GT7 guides; GT6 manual); Top Drives' 2025 redesign replaced text
  with track outlines, surface icons and clear labels "so you instantly
  know" (Hutch).

**Sizes and readability (numbers)**
- Apple: text default 17 pt, minimum 11 pt on iPhone; buttons 44x44 pt,
  minimum 28x28 (HIG Typography, Designing for games).
- Xbox Accessibility Guidelines 101/102: minimum default text sizes, text
  scaling to 200%, lines under 80 characters, 1.5 line spacing; contrast
  4.5:1 for normal text, 3:1 for large text and inactive elements.
- Game Accessibility Guidelines: readable default font size, simple clear
  language and formatting, contextual in-game help, a reminder of current
  objectives, large and well-spaced touch targets, no information by colour
  alone, choice of text size.

## Audit of the game (Nov 28; scrcd/qol_crawl.js, shots in shotsqol/)
30 screens at iPhone landscape (844x390):
- **Text size:** most labels are the pixel font at 7-9 px (tags, level
  names, rail labels, chips, table heads), body text VT323 at 13-17 px:
  below Apple's 11 pt minimum for the 7-9 px labels. In the pixel font
  "lb" reads "1b": the Packages card "-133lb" reads as "-1331b".
- **Tap targets:** most rows, chips and buttons are under 44 px tall (Parts
  list 66 of 69; Shelf 27 of 27, 15 under 28 px). The top tab row overflows
  ("LOGBO..." cut off).
- **Always-on explanations** (the "random places"):
  - Tune: all 33 settings carry help text under the slider (avg 147
    characters, up to 358), always visible; 31 locked settings carry their
    requirement in full ("Requires a Standalone ECU (a Flash tune raises it
    automatically), or on a carbureted engine a CDI ignition box").
  - Section intros as paragraphs: Team (each driver group), Packages, the
    Race ladder rules ("Finish 3 of a section's 4 events..."), the
    wheel picker ("Your rear tires... ✓ = they fit. Smallest wheel over
    your brakes..."), Home (garage work, bills), circuit pages (9 long
    lines).
  - The part window: risk boxes and a list of technical notes under them.
  - Empty states taking space: "No spare turbo parts on your shelf",
    Shelf filters shown when the shelf is empty, "Empty seat / Hire from
    the board below" twice.
- **Help:** one page of 56,600 characters (about 12,000 px of scrolling),
  125 long paragraphs; tabs at the top, no search, no glossary.
- **Codes and abbreviations:** ladder nodes HU, BKT, NP, ST, SPR, SPEC,
  END, NGT; dash labels LCH, TB, 2ST, NOS, TC, BRN; classes C1-C6.
- **Notifications:** a phone message banner sits over the top bar (tabs,
  clock) on every screen until tapped.
- **Writing:** the tab says Shelf, nine messages say "inventory"; a few
  British spellings in American text (favourite, centre, fibreglass,
  grey); 115 player-facing strings over 200 characters (77 in ui.js help).
- Fine as is: contrast (dim text 5.1-6.8:1), the Settings layout (label +
  one short line + control), the part window's before -> after numbers,
  the race screen.

## Round 1 plan (sent for OK, Nov 28)
**1. "?" info buttons (a small card over the screen; tap anywhere to close)**
- One component: a "?" beside a label (a 44 px tap area around a small
  mark); its card shows a title, the explanation, and later (round 2) a
  link to the Guide topic.
- Where, with what stays on screen (one short line where it matters):
  - **Tune:** all 33 settings: the paragraph under each slider moves to
    "?". Stays: the tire's ideal psi; the boost range in one line. The 31
    locked settings: "🔒 Needs a Standalone ECU" in a few words, the rest in
    "?".
  - **Parts:** the wheel picker's note becomes one line ("✓ = fits your
    tires; brakes take 17 in and up") + "?"; the part window's technical
    notes go behind a "Why?" under the risk boxes.
  - **Packages:** the intro paragraph becomes "?" by the title.
  - **Race > Career (drag and circuit):** the section rules and the event
    card's long text: one line + "?".
  - **Team:** the four group intros (circuit drivers, drag drivers,
    tuners, mechanics): "?" by each title.
  - **Home, Calendar, Shows, Promoter, Logbook, Build sheet:** their intro
    paragraphs: "?" by the title.
  - Settings keeps its layout (already label + one line).
**2. Bigger text and buttons**
- Pixel-font labels no smaller than 9 px (now 6-8: tags, level names, rail
  labels, chips, table heads); body text no smaller than 16 px on phones
  (now 11-15).
- Units with a space everywhere numbers meet them ("133 lb", "350 hp").
- List rows at least 44 px tall; chips and small buttons at least 36 px.
- The top tab row scrolls sideways instead of cutting off.
**3. Phone banner**
- Shows for about 4 seconds, then slides away; sits below the top bar, so
  it never covers tabs or the clock; tap it to open the phone; the message
  stays in the phone.
**4. Writing**
- One name per thing: Shelf (9 messages say "inventory").
- American spelling (favorite, center, fiberglass, gray).
- Every text touched in this round written to a short style guide
  (docs/guides/writing.md): plain words, sentences that fit two lines, buttons as
  verbs, numbers with units.
- The Help page's text waits for the Guide (round 2).
**Not in round 1:** the Guide, full names for codes, empty sections, text
size setting (round 2).
**Saves and rivals:** nothing in play changes (no physics, no prices, no
rules); saves load as they are; rivals unchanged.

## Round 2: research, audit and plan (Nov 29, sent for OK; no code)
Owner (Nov 29): "go ahead and start on round 2 of the qol whenever you
are ready".

**Research**
- Crusader Kings III (Paradox UX team, Game Developer deep dive): the old
  tutorial was 67 boxes of text; they cut it to about a third and moved the
  rest into tooltips, revealing information bit by bit (progressive
  disclosure). Every important term is highlighted and opens its own
  tooltip, nested, so players learn the words without leaving the screen
  (Philip Ardeljan, "Tooltips in tooltips": intuitive; limit the depth to 2
  or 3; on touch, make the terms tappable).
- Wayline ("Tutorials Aren't Docs"): a searchable in-game codex with every
  mechanic, plus context tooltips, fixed retention after pop-up tutorials
  failed; players learn at their own pace.
- Acagamic ("Label unfamiliar icons"): label every icon and code; plain
  labels; a setting between icon-only and labelled modes; Destiny 2 added
  labels so players don't need a wiki to decode the screen.
- Text size in shipped games: Small / Medium / Large tiers (Wild Hearts,
  Need for Speed Unbound subtitles), sliders (DOOM: The Dark Ages, HUD and
  subtitle scale), two sizes (Dragon Age: The Veilguard), UI text and
  subtitles linked (Hogwarts Legacy); DOOM offers text size at first
  launch. Unity's guide and XAG 101: a readable default, let players make
  it bigger (XAG: up to 200% where it can).

**Audit**
- Help: one page, 14 sections (Drag Racing, Time Home & Money, Calendar,
  Promoting, Wanderers Clubs & Series, The Season, At the Track, Race
  Menu, Drag Career, Car Shows, Building, Tuning, Circuit & the Team,
  Engine sounds), 93 paragraphs, about 45,000 characters (Building 11,700,
  Drag Career 8,300, The Season 5,300, Circuit 5,100); jump chips at the
  top; no search, no glossary.
- Codes: ladder nodes HU, BKT, NP, ST (drag), SPR, SPEC, END, NGT
  (circuit); race dash lamps LCK, TB, 2ST, NOS, TC, BRK; logbook heads RT,
  60', 330'; lock tags say "C1, section 3" for drag class 1 but "Circuit 1,
  section 1" for the circuit (C1 also names circuit class 1 on the circuit
  tabs): ambiguous. Technical words in cards: CG, AFR, instant center,
  wastegate, stall...
- Empty sections: Parts > every category: "ON YOUR SHELF / No spare X on
  your shelf"; Shelf empty: all its filters still shown beside "No spare
  parts"; Team: each empty seat a full card with "Hire from the board
  below" (twice for circuit, twice for drag).
- Text size test: the whole screen drawn 15% bigger on an iPhone (844x390)
  and a small iPhone: no text runs out of its box; the top bar gets
  crowded on Parts (the Shelf tab under the clock) and the Garage build
  sheet loses its last line; both fixable.

**Owner's answers (Nov 29):** the Guide rewritten as short topics
(nothing lost); glossary words tappable in "?" cards and the Guide (one
level); text size Normal / Large (about 15%); small items first: **2a** =
code names, empty sections, text size; **2b** = the Guide with search and
the glossary, right after.

**Plan (as sent; OK'd with the answers above)**
1. The Guide (replaces Help, same buttons): topics on a rail like the
   other screens, a search box at the top (titles, glossary and text;
   results list the matches), each topic a few short paragraphs written to
   docs/guides/writing.md, nothing the Help says lost. A Glossary topic (about 60
   terms: ET, reaction time, 60 ft, trap speed, dial-in, breakout, red
   light, heads-up, bracket, no-prep, 2-step, transbrake, line lock,
   stall, lockup, wastegate, boost creep, knock, air/fuel, wideband,
   center of gravity, instant center, anti-squat, rebound, bump, rake,
   anti-roll bar, understeer, ideal lap, stint, spec, permit...). Every "?"
   card gets "More in the Guide" to its topic.
2. Full names for codes: a legend under each ladder (HU Heads-Up, BKT
   Bracket...); the race dash lamps in the Guide and a "?" on the race
   screen before staging; lock tags "Class 1, section 3" (drag) and
   "Circuit 1, section 1"; logbook heads in a "?".
3. Empty sections: Parts hides an empty "On your shelf"; an empty Shelf
   shows one line and a "Go to Parts" button, no filters; Team shows empty
   seats as one small line ("2 empty seats: hire below").
4. Text size: Settings > Text size, Normal / Large (everything about 15%
   bigger), kept on the device; the top bar and Garage build sheet fixed
   for Large.
Saves and rivals: nothing in play changes.

## Build notes, round 2b: the Guide (Nov 29)
**Where the code lives**
- `js/guide.js` (after work.js, before main.js; the web bundle picks it up
  from index.html): `DR.GUIDE_GROUPS` (7 groups with rail icons),
  `DR.GUIDE` (52 written topics: id, group, title, paragraphs, see-also,
  `cards` = the "?" titles that link to it), `DR.GLOSSARY` (74 entries:
  term, meaning, other spellings, topic). The Tune settings topics
  (`tune-Engine` ... `tune-Nitrous`) are built from `DR.TUNE_DEFS` at
  first use (label, help, FWD help, what it needs), and every setting's
  "?" links there.
- `UI.Guide(back)` (`UI.Help` is the same function; the title screen's
  button says Guide): rail of groups, a search box (`input type=search`,
  20 px so iOS doesn't zoom on focus; every word of the query must match;
  title hits weigh 5, text hits up to 4; glossary matches listed first),
  group lists, topic pages with "See also" chips (they wrap), the glossary
  list. `UI.openGuide(id)` remembers the screen you came from (and its
  argument) for the back button.
- `UI.glossText(text, seen)`: glossary words become `.gl` spans, the
  first of each per card or topic; terms of 4 capitals or fewer (ET, RT,
  TC, CG, AFR, ECU, E85) match only in capitals. Aliases that would link
  the wrong meaning were left out: stop (70-0 stop), flash (converters
  that flash), limiter (rev limiter), permit (promoter permit), stage
  (stage 1 cam), creep (creeps through the brakes), bump (bump stops),
  mph. `UI.glossCard(entry)`: one level (no links inside), z-index 65,
  "More in the Guide" to its topic.
- `UI.infoCard(title, body, topic)` is wrapped in guide.js: words linked,
  and "More in the Guide ▶" when the title (or the topic passed) has a
  topic. `UI.info(title, body, cls, topic)` and `UI.brief(text, title,
  max, topic)` pass a topic where the title changes (event names: drag
  ladder, circuit ladder; Kings).
- The old one-page `UI.Help` text is gone from ui.js (its content lives in
  the Guide). The tutorial's last step points at the Guide.

**Writing:** every Help paragraph mapped to a topic and rewritten to
docs/guides/writing.md (short sentences, one idea a paragraph, units with a space,
American spelling: centre and favours were the last British ones). New
text only where a "?" card or a screen already said it (Team groups,
Settings, the phone banner, bills paid by themselves). Fixed: "Race opens
on the career road" (it opens on This Week).

**Tested**
- Coverage (`guide/help_dom.md`, the rendered old Help, 90 paragraphs):
  every number, price, name, code and quoted phrase is in the Guide; the
  only words dropped are rewordings.
- `guide_test.js`: the garage "?" opens the Guide; groups, topics, a
  glossary word (card, closes), the Tune settings topic, search (boost:
  Boost heat and knock, Turbos..., Nitrous, Tune settings: Engine...;
  license: Licenses and tech first; nonsense: a helpful line), the
  glossary list, back to the garage; a Tune "?" card has linked words and
  More in the Guide, which opens Fuel, carbs and ECU tunes, and back
  returns to Tune. All 30 card titles in the game map to a topic.
- `guide_over.js`: all 57 topics and the glossary at 844x390 and
  667x375, Normal and Large: nothing out of its box, no page errors.
- Rival snapshot identical; full regression on the 2b build.

## Build notes, round 2a (Nov 29)
**Where the code lives**
- Text size: `ui.js` `UI.textSize()` / `UI.setTextSize()` (localStorage
  `drTextSize`, on the device, not the save; class `big` on `<html>`, set
  at load), the Settings row at the top. `css/style.css`: `html.big body`
  is laid out at 1/1.15 of the screen and scaled up 1.15 with a transform.
  **Not CSS zoom:** with zoom, whether touch positions and element
  positions are in the same units differs between Chrome and Safari (the
  gas pedal's Slide mode, the track probe, the city map and the Home room
  turn touch positions into positions on screen); a transform measures the
  same in every browser. Sizes tied to the screen (vh/vw) are divided by
  1.15 under `html.big` (modal panels, city map, track map, logbook,
  Home side, phone list, save box, store header, body preview, phone
  banner, tutorial card). `UI.scale()` (screen px per page px) puts the
  tutorial's ring in place and keeps the pinch-pan under the finger. On a
  phone in Large the top bar takes its narrow form (short clock, no car
  name) up to 874 px screens; the Garage build sheet scrolls with a fade.
- Codes: `UI.ladderLegend(pairs)` under both ladders (screens.js,
  circuitui.js); `ladder.js` `G.unlockWhere` / `G.carUnlockWhere` say
  "Class N, section N" / "Class N King" (circuit: "Circuit N ..."
  unchanged); race.js `dashQ` (a "?" by the dash while the phase is pre or
  burnout and the gas hasn't been touched); logbook "?" explains the
  columns; circuit entry "?" by DRIVER explains B, C, K.
- Empty sections: garage.js Parts ("ON YOUR SHELF" only with items), Shelf
  (`.invempty`: one line and Go to Parts; no filters or bar);
  circuitui.js `seats(list, max, empty, release, tab)`: one `.seatempty`
  line with Hire (sets the board's tab, scrolls to `.hireboard`).

**Tested**
- `qol_over.js` on the 2a build: 33 screens x 2 saves, normal and Large
  (BIG=1) at 844x390: nothing out of its box (the ladder nodes' corner
  badges as before), every "?" opens and closes, no page errors.
- `big_race.js`: a test run in Normal and Large: the dash "?" shows before
  the gas, its card opens and closes, the burnout runs from the gas pedal
  (pressed at its on-screen spot), the "?" is gone after.
- `r2a_shots.js`: legends, empty seats (Hire jumps to the Drag drivers
  board), the empty Shelf (Go to Parts), lock tags on Packages.
- Rival snapshot identical; full regression (runbw.sh) on the 2a build.
- Not testable here: Safari/WebKit (only Chromium is installed); the
  transform was chosen so touch math doesn't depend on the browser.

## Build notes, round 1 (Nov 29)
**Where the code lives**
- `ui.js`: `UI.info(title, body)` (the "?" button: a 20 px mark with a
  44 px tap area via `::after`), `UI.infoCard` (the card: `.modal.infomodal`,
  z-index 60 so it opens over a part window; tap anywhere closes it, the
  window under it stays), `UI.brief(text, title, max=90)` (first sentence on
  screen, the whole text behind "?"; returns an array, so use it only as an
  `h()` child, never in a string), `UI.titled`. `riskBox` notes behind a
  "Why? (N notes)" button. `sectionTop` scrolls the active tab into view.
- `screens.js` Tune: every setting's help in its "?" card (boost: the knock
  and charge-temperature paragraph and the RANGE WHY bullets; jets: the
  mixture tip, still hidden in Sim mode). On screen only psi ("Ideal: X
  psi.") and boost ("Range a-b psi", plus "knocks past about N psi" only
  when N is inside the range; diesel: the head gasket). Locked rows: "🔒
  label" + "?" (the full requirement and the help) + `def.reqShort` or the
  requirement with "Requires" -> "Needs". `physics.js` TUNE_DEFS carry
  `reqShort` for jets, revLimit, gearBoost, fd.
- Section intros to "?": drag ladder rule (screens.js), circuit ladder rule,
  circuit event cards, Team group heads (`head(t, sub)` in circuitui.js),
  circuit races note, test laps note, spec rules, the regulars, circuit
  entry window (team race and season: prizes on screen, rules in the card),
  Kings blurbs, sponsor card, Packages tipline and wheel picker
  (garage.js), Home garage work and bills (home.js), Calendar weekly
  schedule (schedule.js), Logbook header, Shows, Promoter, Pit gear.
- `css/style.css` QoL block at the end: 9 px floor for the pixel-font
  labels, 16 px for small body text, rows 44 px, chips and small buttons 36
  px, the tab row's fade, the phone banner (top 52 px, 46 px on short
  screens, right 10 px, slides in from the right), lock tags wrapping inside
  part/package cards, skill labels 104 px, the work card's long buttons
  wrapping (`.bayjobs` keeps 160 px), the calendar's warning on its own
  line (`.calev.haswhy`, `.calwhy`).
- `phone.js`: banner hides after 4 s; the message stays unread in the phone.
- Writing: `docs/guides/writing.md` (the style guide); Shelf for inventory in 9
  messages; favorite, center, fiberglass, gray, curbs, fulfill.

**Fixed on the way (layout bugs on the tester build too):** the Calendar's
day list squeezed an event's name to one word a line beside a warning; the
work card's buttons on Home ran off the right; the Dyno's job list shrank
to "43 j..."; "Consistency" was cut short on driver cards (the 9 px floor).

**Tested**
- `scrcd/qol_over.js` (new): 33 screens in a new game and a mid-career save
  with a built car at 844x390: text running out of its box or off screen,
  every "?" opens and closes. Left: only the ladder nodes' corner ✔/🔒
  badges sit 4 px over their node (by design, same on the tester build).
  No page errors.
- `scrcd/qol_cards.js`: every "?" card on Tune (5 tabs), Team, both
  ladders, Home, Packages: 131-295 px tall at 390 px high; the longest
  (Boost Pressure on a blown engine) scrolls a little.
- `scrcd/qol_banner.js`: the banner sits below the top bar, is gone after
  4.5 s, the message is kept (phone and 1280x720); Why? opens its card,
  closing it leaves the part window open.
- Rivals snapshot identical (`snap_ai.js`); full regression (runbw.sh).
- Screens looked at against the tester build (8130): Tune (locked and
  built), Parts (turbo, rear tires, rear wheels), Packages, part window,
  Home, Garage, Team, Calendar, Logbook, Shelf, Shows, Promoter, Dyno,
  Dealer, both ladders, Kings, circuit races.

## Proposals (draft for the owner)
1. **"?" info buttons:** one standard button beside a setting, a part or a
   section title; tap opens a small card (title, one-line summary, detail,
   "More in the Guide"). Moves the always-on help, section intros, locked
   requirements and the part window's technical notes behind it; one short
   line stays where it matters for the choice (e.g. a tire's ideal psi).
2. **Readable sizes:** pixel-font labels no smaller than 9-10 px, body text
   16+ on phones; units with a space ("133 lb"); tap targets to 44 px where
   the layout allows (36+ elsewhere); scrollable top tabs.
3. **Notification banner:** short, auto-hides after a few seconds, never
   over the navigation; the phone keeps the message.
4. **Writing pass + style guide:** one name per thing (Shelf), American
   spelling, plain words, sentences short enough for two lines, buttons as
   verbs, numbers with units.
5. **Guide:** Help split into topics with search and a glossary (ET, 60 ft,
   trap speed, 2-step, transbrake, stall, X275...); every "?" links to its
   topic.
6. **Codes:** event codes and dash labels get full names on tap / a legend.
7. **Empty states:** hide empty shelf blocks and filters; one helpful line
   and a button instead.
8. **Text size setting** (Normal / Large).

## Sources
- Jason Davey, "7 UX Lessons From The Trenches", GameDev.net (via the
  web-fetch reader).
- Wayline, "Tutorials Aren't Docs: A UX Flow Fix Saved Our Game" (curl).
- Apple Human Interface Guidelines: Offering help, Typography, Layout,
  Designing for games (curl, Markdown).
- Microsoft, Xbox Accessibility Guidelines 101 Text display, 102 Contrast,
  112 UI navigation (learn.microsoft.com, curl).
- Game Accessibility Guidelines full list (gameaccessibilityguidelines.com).
- Smashing Magazine, Eric Olive, "Designing Better Tooltips For Mobile User
  Interfaces" (curl).
- Indieklem, "Make your game's interface clearer" (A Good Interface #15).
- itch.io, "Why Your UI Design Is Pushing Players Away".
- Interaction Design Foundation, Progressive disclosure; ui-audit
  "Patterns: Progressive Disclosure".
- Hutch, "A Better Way to Plan Your Races" (Top Drives, Sep 2025).
- forums.forza.net "More menu info for tuning" and the comparison-window
  request; Gran Turismo 6 manual, Car Settings; GT7 tuning guides (search
  summaries).
- Round 2: Valeska Martins and Ellinor Zetterman, "Deep Dive: Refreshing
  the Crusader Kings III tutorial mode through optimized UX", Game
  Developer (curl); Philip Ardeljan, "Tooltips in tooltips" (curl);
  Acagamic, "Label unfamiliar icons" (curl); publisher accessibility pages
  for Wild Hearts, Need for Speed Unbound, Dragon Age: The Veilguard
  (EA), DOOM: The Dark Ages (Bethesda), Hogwarts Legacy (WB) and Unity's
  accessibility basics (search summaries); PC Gamer and Gamewatcher on
  CK3's highlighted terms and encyclopedia (search summaries).
- Blocked to automated readers (not read): uxdesign.cc "How to not
  overwhelm players", Medium "The Acagamic Tip Tuesday #21: Avoid Menu
  Clutter" (both 403). The owner can paste them if wanted.
