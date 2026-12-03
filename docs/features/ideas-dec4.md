# Ideas from the overnight sweeps (Dec 3-4)

**The owner's picks (Dec 3):** build **1, 2, 3, 5, 9 and 10**. **11 and
12** liked, but not a priority yet: the owner wants to be sure they fit the
game's feel and is thinking on them. **4, 6, 7, 8** parked in the backlog.

**Status:** ideas only, for the morning chat (the owner, Dec 3: "do a few
quick sweeps of the game and see what you can come up with... keeping in
mind our main goals"). Nothing here is built or agreed. Weighed against the
goal at the top of `CLAUDE.md`: a pixelated, in-depth, modern mobile racer
with the early-2000s feel (Underground 2, Most Wanted, ProStreet, Tokyo
Xtreme Racer, Drag Racer v3, Street Legal Racing: Redline).

Sizes: **S** an evening, **M** a build, **L** a feature with its own plan.
Already planned or parked elsewhere (Round 3's crews and bosses, ghost
duels, engine wear, the art overhaul, street rep) isn't repeated here.

## Quick fixes the sweep turned up
1. **The parts shop's lock lines are long** ("🔒 The street: Street night
   1" wraps to four lines on a part card). Use the short locks the event
   cards got ("🔒 Win Street night 1"). **S**
2. **The shop's top tabs run off the screen** at phone width ("LOGBO…"):
   shorter labels or icons. **S**

## The early-2000s feel
3. **A wall of names (Most Wanted's Blacklist).** One board on the Street
   tab: the spot bosses (Round 3), the wanderers and the Kings, ranked #15
   up to #1, each with a pixel portrait, their car and a line. Beat them in
   order. It ties the street, Round 3 and the Kings into one goal you can
   see. **M** (after Round 3)
4. **A "versus" splash before the big races (UG2, TXR).** Before a boss, a
   King or a wanderer: both cars side by side, the names, a stat bar or two,
   two seconds, then the lanes. Big feeling for little work. **S**
5. **Rivals text you (UG2's SMS).** After you beat a named racer, or they
   beat you, a short text from them ("Run it back Friday"). Ray already
   texts; the rivals would use the same phone. **S**
6. **Highway battles (Tokyo Xtreme Racer).** On Route 99 at night, flash
   your lights at a wanderer and race them on the 3D Route 99 Loop: stay
   ahead to drain their bar, fall behind and yours drains. Uses the 3D
   street circuits we already have. **L**
7. **Heat (Most Wanted).** Street wins raise your car's heat; high heat
   means the cops are likelier at the spots (a fine, or the car impounded a
   few days). Lay low, or change the paint and plates, to cool it. Builds on
   the cop stops that already happen on the way to the track. **M**
8. **Now playing (UG2's EA Trax card).** When the music changes, a small
   card with the track's name slides in, the way the early-2000s games did
   it. **S** (with the music we have)

## Modern mobile
9. **Next race from the garage.** One button on the garage: "Next: Street
   night 1, Fri 10 PM • GO", the same as This Week's Next Up. A spare few
   minutes means one tap to a race. **S**
10. **Share a timeslip or dyno sheet.** Save the slip or the dyno graph as
    a picture to send a friend (Drag Racer v3's bragging, by text). **S-M**

## Depth (building one car up)
11. **A used car lot (Street Legal Racing).** Cars of a certain age with
    miles, wear and the odd surprise (a blown head gasket, a rare part left
    on), cheap. Project cars to build up, next to the dealer's clean ones.
    **M**
12. **Dents you can see (ProStreet).** Hard contact in a circuit race
    leaves pixel dents on the car till it's repaired; a bad one costs a
    little speed. **M**

## Build notes (Dec 3: 1, 2, 3, 5, 9, 10)
- **1** (`ui.js` `DR.shortWhere`, `garage.js`): the part cards' locks read
  "Street night 1", "Class 1 · S2", "Circuit 2 · S3", "Circuit 3 Champ";
  tapping a locked part still gives the full line.
- **2** (`ui.js`, `gear.js`, CSS): the Upgrade tabs Parts, Packs, Shelf,
  Setup, Dyno, Log, Pit gear ("Packages", "Logbook", "Pit & Trailer"
  shortened, texts that named them too), a little less padding, and the
  short clock in that header: all seven fit at 844 px; smaller phones still
  scroll (the fade at the edge says so).
- **9** (`screens.js` `UI.nextChip`, `garage.js`): the garage's top line
  "NEXT • <what> • <when> • GO (12 H)", the same pick as This Week's Next
  Up, or what's in the way and its fix.
- **5** (`street.js` `ST.rivalText`): after a race with a crew member, a
  boss or a wanderer, a text from them (once a night each): five lines for
  a win, five for a loss, the bosses their own. Every rival's number is
  registered at load (an old text keeps its sender after a reload). The
  career's regulars don't text (too many).
- **3** (`street.js` `ST.wall`): the street's names from #18 (the bottom)
  to #1: the four bosses, the ten wanderers, the four Kings, ordered by
  where they come in the game (the Heads-Up King on top). A line on the
  Street tab ("1 of 18 beaten • Next: #17 ...") opens the list; a wanderer
  you haven't heard of is "???". Not enforced in order: each is raced where
  they always were.
- **10** (`share.js`, new): Share on the timeslip and on the dyno: the slip
  drawn in the game's pixel font on slip paper with its WIN/LOSS stamp, the
  dyno graph with the car and its peaks; to the phone's share sheet
  (iPhone, Android browsers) or a download. The Android app's web view may
  have no share sheet: there it downloads, if anything (to check).
- **Guide:** the slip and the dyno's Share, the wall, the texts, the
  garage's next race.
- **Tested:** `tools/tests/refine/ideas.js`.

## My pick for the morning
- **First:** 1 and 2 (quick fixes), 4 (the versus splash) and 9 (next race
  from the garage). All small, and each makes the game feel better at once.
- **Then:** 3 (the wall of names) once Round 3's bosses exist. It turns the
  street into a goal you can see, the way Most Wanted did.
- **Worth a talk:** 6 (highway battles). It's the biggest one, and the
  most "ours", since the 3D street circuits already exist.
