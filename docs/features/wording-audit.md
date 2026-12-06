# Wording audit (doc only, Dec 4 overnight)

Status: **approved Dec 6 (owner: 1 yes, 2 take the proposals, 3 yes, 4 drop the footer, 6 yes, 7 hold off); building.** Re-checked Dec 6 after the
career cards (the scans run again, the main screens read again): marked
**✓ fixed**, **◐ partly**, **○ still open** below, and what's new is in
section 6. The owner asked for "another
look over the whole game for misswording, contradicting wording, over
wording" with "dont build yet just make a doc". So the fixes below are
proposals. One bug of my own from the night before was fixed (below).

## Built (Dec 6)
The seven paths and their old-path comments; one name each (timeslip,
60-foot in a sentence, No-Prep for the list and the hosted event); the
Garage, This Week and the circuit champion's banner name classes the Race
menu's way ("Class 1 · Backroad Beaters", "Circuit 1 · Club", `G.cclassName`
without the series); the drag count "0/12 cleared"; **"Clear 3"** on both
ladders (the face-down cards, the "?" notes, the locks, the short locks on
the cards, the Guide, the event blurbs "Win it to clear the event", "Beat
the target... to clear it"); This Week's footer dropped; the drag tab
**Practice** (the tab, the Guide, the license texts, the calendar, the
logbook's label, the strip's hours); the Breakout glossary line. Left as
they were (the proposal already held): R-Compound in tire titles, the set
chips, NOS (only in code). Not done (owner: hold off): the full read of the
Guide and the phone texts. Tests updated: c4a (the champ lock), r2 and
ladder (the Practice tab).

## How I looked
- Every text in `www/js` (about 7,900 strings with a space in them) run
  through checks: menu paths ("A > B") against the real tabs and
  buttons, a word written twice, a/an, US/UK spelling, the same name
  written different ways, the longest toasts and confirms.
- The main screens read as a new player sees them (phone size): Garage,
  Upgrade (Parts, Setup, Log), Home, Team, Race (This Week, Drag,
  Circuit, Street) and a poster's Details.
- **Not done yet:** a line-by-line read of the Guide's long topics and of
  every phone text. That's the next pass if the owner wants it.

## Fixed tonight (my own bug)
- **Setup > Engine, a locked Rev Limiter on a fuel-injected car** (the
  Fox, the Miata) said "Needs a Standalone ECU, a rev limiter box or a CDI
  box". The boxes only work on carbureted engines (Dec 4's carb work), so
  a fuel-injected car now reads "Needs a Standalone ECU". Test in
  `tools/tests/refine/carb.js`. Shipped with the docs.

## 1. Paths that point to the wrong place (○ all seven still open, Dec 6)
The Upgrade screen's tabs are PARTS, PACKS, SHELF, SETUP, DYNO, LOG, PIT
GEAR; the Race rail is This Week, Drag, Circuit, Street, Events.

| Where | It says | It should say |
|---|---|---|
| Ray's street-tune text (`phone.js` 44) | Upgrade > Tune > Tuner, pick Street | Upgrade > Setup > Tuner, pick Street |
| The race card's street-tune hint (`race.js` 83) | Upgrade > Tune > Tuner, Street | Upgrade > Setup > Tuner, Street |
| The wheelspin note after a pass (`race.js` 1182) | Upgrade > Fuel & Spark > ECU | Upgrade > Parts > Fuel & Spark > ECU |
| The balance help in the setup (`physics.js` 1086) | Race Team > Test Lap | Race > Circuit > Test laps |
| A full garage when buying a car (`screens.js` 964) | My Cars > Home | Home > Move house |
| A setup saved by the tuner (`tuner.js` 952) | Tune > Setups | Setup > Setups |
| The Guide, Wheels and tires (`guide.js` 296) | Upgrade > Wheels & Tires | Upgrade > Parts > Wheels & Tires |

(Code comments in career.js, cars.js, garage.js and circuitui.js have the
same old paths; they don't show, but would be fixed with the rest.)

## 2. One thing, two names (○ still open, Dec 6; the counts barely moved)
| Written | Count | Proposal |
|---|---|---|
| Test & Tune / Test & tune | 13 / 9 | **Test & Tune** (it's an event's name); but see section 6: the tab and the event share the name |
| R-Compound / R-compound | 13 / 2 | **R-compound** in sentences, the card keeps its title |
| timeslip / time slip | 15+5 / 3 | **timeslip** |
| 60-foot / 60 ft | 8 / 4 | **60-foot** in sentences, 60 ft on slips and tables |
| No-Prep / No-prep | 33 / 1 | **No-Prep** as a name, no-prep as a word |
| drag set / Drag set (and circuit set) | 8 / 2 | lower case in sentences, the chips keep capitals |
| nitrous / NOS | 74+19 / 4 | **nitrous** (NOS is a brand) |
| greyed / gray | 1 / 2 | ✓ **grayed** (US English): the greyed one was mine (Dec 4), fixed |
| Garage: "Class 1: Backroad Beaters · Section 1 of 3 • 0/12 events" / "Circuit 1: section 1" | | The Race menu's badges now read **CLASS 1 · BACKROAD BEATERS** and **CIRCUIT 1 · CLUB**: the Garage should say it the same way, **Class 1 · Backroad Beaters · section 1** and **Circuit 1 · Club · section 1** (This Week has a third way: "Circuit 1: Club (Spec Miata): Saturday night race") |
| Section / section in the same line | | lower case mid-line |

## 3. Things that seem to contradict
- **◐ Drag "Finish 3" vs circuit "Win 3".** The ladder's rule lines are
  gone, but the words live on in the face-down cards ("Finish 3 in
  section 1 to open" / "Win 3 in section 1 to open") and the "?" notes.
  On the drag side "finish" means meet the event's goal (win the race,
  beat the Test & Tune target), so it's the same rule in different
  words. Proposal: **"Clear 3"** on both (the cards and the "?" notes),
  the poster saying what clears it (it already does).
- **◐ "0/12 events" vs "0/12 races won".** Gone from the Race menu (the
  progress line replaced the counts); still on the Garage's drag line
  ("Section 1 of 3 • 0/12 events"); the Garage's circuit line has no
  count. Proposal: the Garage lines in the badges' shape (section 2).
- **✓ KING and KINGS tabs:** fixed by the career cards (the King is the
  road's last card; KINGS is TRACK KINGS).

## 4. Over-wording
- **✓ The ladder's summary said twice:** fixed (one progress line).
- **○ This Week's footer:** "Test & tune, clubs: Drag • open races: Circuit
  • spots, Midnight Madness: Street • shows: Events". It's a map of the
  rail in shorthand; it reads like a puzzle. Proposal: drop it (the rail
  is beside it) or "More races: Drag, Circuit, Street, Events".
- **✓ The circuit's eleven regulars under the poster:** fixed (The field).
- **✓ The ladder's legend and rule lines:** fixed (the cards carry full
  names; the rules are in the progress line's "?").
- **○ This Week's circuit lines:** "Circuit 1: Club (Spec Miata): Saturday
  night race" (two colons, the class said three ways). Proposal:
  "Circuit 1 · Club: Saturday night race".

## 5. Small slips
- ○ Glossary, Breakout: "Running quicker than your dial-in in a bracket
  race." Proposal: "In a bracket race, running quicker than your
  dial-in. It loses the race."
- Nothing found for doubled words, a/an, or UK spellings beyond the
  above.

## 6. New since the career cards (Dec 6)
- **○ Two things called Test & Tune on the drag side:** the tab (open
  practice passes on any surface, and the license tests) and the class-1
  event on the cards (beat a target in three passes, Wednesday nights).
  A player who taps "Test & tune" looking for the event finds practice.
  Proposal: the tab becomes **Practice** (it holds practice passes and
  the license tests; the Guide says "Practice & licenses").
- ✓ Checked and fine: the cards' lines ("Win $210", "✓ Cleared", "After
  section 3", "King nights: race up the ladder", "The King: Big Lou",
  "Championship: Maddie "Apex" Cole"), the badges, the teaser lines
  ("Next: Class 2, Rookie Nights (beat the King)"), Season, The field.

## Questions for the owner (to ask as multiple choice)
1. Fix the seven wrong paths (section 1) now: yes / no.
2. The names in section 2 (and the Garage lines in the badges' shape):
   take my proposals / go through them one by one.
3. "Clear 3" on both ladders (the face-down cards and the "?" notes):
   yes / keep finish and win.
4. This Week: drop the footer / reword it / keep it; and the circuit
   lines as "Circuit 1 · Club: ...": yes / no.
5. ~~The circuit's regulars behind "The field"~~: done with the career
   cards.
6. The drag "Test & tune" tab renamed **Practice**: yes / another name /
   keep it.
7. A full read of the Guide and the phone texts next: yes / not now.
