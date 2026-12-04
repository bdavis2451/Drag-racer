# Wording audit (doc only, Dec 4 overnight)

Status: **findings, waiting on the owner.** The owner asked for "another
look over the whole game for misswording, contradicting wording, over
wording" with "dont build yet just make a doc". So the fixes below are
proposals. One bug of my own from the night before was fixed (below).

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

## 1. Paths that point to the wrong place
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

## 2. One thing, two names
| Written | Count | Proposal |
|---|---|---|
| Test & Tune / Test & tune | 13 / 8 | **Test & Tune** (it's an event's name) |
| R-Compound / R-compound | 13 / 2 | **R-compound** in sentences, the card keeps its title |
| timeslip / time slip | 15+5 / 3 | **timeslip** |
| 60-foot / 60 ft | 8 / 4 | **60-foot** in sentences, 60 ft on slips and tables |
| No-Prep / No-prep | 33 / 1 | **No-Prep** as a name, no-prep as a word |
| drag set / Drag set (and circuit set) | 8 / 2 | lower case in sentences, the chips keep capitals |
| nitrous / NOS | 74+19 / 4 | **nitrous** (NOS is a brand) |
| greyed / gray | 1 / 2 | **grayed** (US English): the greyed one was mine (Dec 4), fixed tonight |
| Garage: "Class 1: Backroad Beaters" / "Circuit 1: section 1" | | **Drag 1: Backroad Beaters · section 1** and **Circuit 1: Club · section 1**: the same shape for both |
| Section / section in the same line | | lower case mid-line |

## 3. Things that seem to contradict
- **Drag: "Finish 3 of a section's 4 events" vs circuit: "Win 3 of the 4
  events of a section".** On the drag side "finish" means meet the
  event's goal (win the race, beat the Test & Tune target), so it's
  the same rule in different words. Proposal: **"Clear 3 of a section's
  4 events to open the next"** on both, and the poster says what clears
  it (it already does: "Beat the target... to finish it").
- **Drag counts "0/12 events", circuit "0/12 races won".** The same
  count: say **"0/12 cleared"** on both.
- **KING and KINGS** tabs side by side (the class King; the Bracket King
  and No-Prep King lists). Proposal: KINGS becomes **TRACK KINGS** (or
  see the ladder doc, which folds KING into the road).

## 4. Over-wording
- **The ladder's summary is said twice:** the bar ("Backroad Beaters ·
  Section 1 of 3 · 0/12 events · ✗ King · the King opens the next
  class") and the heading under it ("Backroad Beaters 0 / 12 events").
  Keep the bar, drop the heading's repeat. (The ladder doc goes further.)
- **This Week's footer:** "Test & tune, clubs: Drag • open races: Circuit
  • spots, Midnight Madness: Street • shows: Events". It's a map of the
  rail in shorthand; it reads like a puzzle. Proposal: drop it (the rail
  is beside it) or "More races: Drag, Circuit, Street, Events".
- **Race > Circuit lists the section's eleven regulars and their lap
  times** under the poster: three screens of names before anything else.
  Proposal: behind a "The field" button on the poster.
- **The ladder's legend and rule lines** ("TT Test & Tune · GR Grudge
  Night..." and the "Finish 3" line) exist because the boxes use
  two-letter codes. Full names on the boxes (or the cards in the ladder
  doc) would make both lines unnecessary.

## 5. Small slips
- Glossary, Breakout: "Running quicker than your dial-in in a bracket
  race." Proposal: "In a bracket race, running quicker than your
  dial-in. It loses the race."
- Nothing found for doubled words, a/an, or UK spellings beyond the
  above.

## Questions for the owner (to ask as multiple choice)
1. Fix the wrong paths (section 1) now: yes / no.
2. The names in section 2: take my proposals / go through them one by
   one.
3. "Clear 3" and "0/12 cleared" on both ladders: yes / keep finish and
   win.
4. Drop This Week's footer / reword it / keep it.
5. The circuit's regulars behind "The field": yes / keep them on the tab.
6. A full read of the Guide and the phone texts next: yes / not now.
