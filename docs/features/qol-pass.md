# QoL pass: menus, information and writing

Status: **research and audit done Nov 28; owner picked the items (below).
Round 1 plan sent for OK. No code yet.**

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
  (docs/writing.md): plain words, sentences that fit two lines, buttons as
  verbs, numbers with units.
- The Help page's text waits for the Guide (round 2).
**Not in round 1:** the Guide, full names for codes, empty sections, text
size setting (round 2).
**Saves and rivals:** nothing in play changes (no physics, no prices, no
rules); saves load as they are; rivals unchanged.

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
- Blocked to automated readers (not read): uxdesign.cc "How to not
  overwhelm players", Medium "The Acagamic Tip Tuesday #21: Avoid Menu
  Clutter" (both 403). The owner can paste them if wanted.
