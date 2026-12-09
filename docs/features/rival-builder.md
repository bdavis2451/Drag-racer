# Rival builder (Dec 9)

## Status
Approved Dec 9 (answers below): building.

## The owner's words
"Is there a tool we could build to help us more easily adjust rival times or
something like that? Maybe a rival builder that builds a car to a specific
time easily that you could just import?" Order (Dec 9): fuelie $800 (done),
then this tool, then an LS1 check of its generic part gains using it.

## How rivals get their cars and times today
- **Drag regulars and King-ladder rungs** (`www/js/roster.js`): built by
  `tools/roster.js` to target ETs per class section (TARGETS at its top),
  part by part from a template build (`upTo`). Re-run after a balance change:
  they land on their targets again. This is the builder the owner means;
  it just only serves the roster.
- **Hand-made career rivals** (`www/js/rivals.js`, DR.RIVAL_SET: each
  career event's opponents): fixed part lists. Their times drift whenever
  physics or parts change; nothing stores the time each one was meant to
  run. `tools/career.js` only prints their ETs.
- **Circuit rivals:** no builds; their pace comes from each class's target
  lap and the stock ideal-lap tables (`tracks.js`, `tracks2.js`), which a
  scratch script recomputed at the last engine ship.
- **The safety net:** `tools/tests/snap_ai.js` snapshots every rival's time;
  any drift shows as "RIVALS SNAPSHOT CHANGED".

## The plan (a developer tool: nothing changes in the game itself)
One command, `node tools/rivals.js`, with four jobs:
1. **Build one rival to a time:** `--car charger --et 11.80` (quarter mile,
   prepped strip; `--eighth` for street) prints a build (engine, parts, tune,
   its ET and hp) ready to paste in. Optional `--style turbo|nitrous|blower|na`
   and a level cap so it stays within the shop the player has at that point.
   It reuses the roster's part-by-part builder (moved into a shared module).
2. **Give every hand-made rival a target:** each RIVAL_SET entry gets its
   time stored (`et`), set once from today's game (the snapshot's numbers).
3. **Check and fix after any change:** `--check` lists every rival whose time
   moved off its target (and by how much); `--fix` rebuilds those to their
   targets and rewrites `rivals.js`, then re-runs the roster and the stock
   lap tables. Afterwards the snapshot is re-baselined only for rivals whose
   time really changed on purpose.
4. **Set a time on purpose:** `--set 2.3:1 11.6` (event 2.3, opponent 1)
   changes that rival's target and rebuilds it: "make the Stage 2 Charger an
   11.6" becomes one line.

**What it means for the game:** after a balance change (like the LS1 check)
the career's fields stay as hard as they were tuned, unless we move a target
on purpose.

## Left out
- An in-game screen for it (this is for building the game, not playing it).
- Circuit rival builds (they have none; their pace is a number per class).

## Questions
1. After a balance change, should rivals keep their times (rebuilt to hit
   them), or let their times move with their parts?
2. The level cap: should a rebuilt rival only use parts the player could have
   unlocked by that race?

## Owner's answers (Dec 9)
1. **Rivals keep their times** after a balance change: the tool rebuilds
   their parts to hit the time they ran before; a time moves only on purpose.
2. **Level cap: yes**, a rebuilt rival only uses parts the player could have
   unlocked by that race.
(Same round: delete the old PixelDrag.apk from the Android release: this session may not change releases (GitHub 403), so the owner does it: Releases, "Build Season APK", Edit, remove the file.)

## Build notes (Dec 9, in progress)
- **Finding while building:** in today's game almost every drag rival you
  race is a roster regular (`roster.js`: the ladder fields, the King rungs,
  the street crews and Midnight Madness, all through `DR.regOpp`); of the
  hand-made `RIVAL_SET` builds only the six class bosses (`si.boss`) are
  still raced; the other 58 and `DR.RIVALS` are only the roster tool's
  templates. The roster already stores each regular's times (`et[s]`, the
  rung's `et`), so "keep their times" uses those; the bosses get an `et`.
- **Level cap:** a race in class c, section s can use the part levels the
  career has handed out before it (every earlier class's section packs and
  King unlock, this class's packs of earlier sections; drag levels per part
  group, base 1). Today **188 of the 600 regular section builds** use a part
  above that (e.g. class 1 regulars on a turbo before power parts open).
  Bringing them under the cap is a question for the owner (it changes their
  builds and maybe times), with numbers from the tool first.
- **Shared builder** `tools/lib/upto.js`: the roster's part-by-part builder
  moved out, with an optional allow-filter for the cap (no filter = exactly
  the roster's old behaviour; checked by running the roster tool before and
  after on two classes).
- **The tool, `tools/rivals.js`** (help: run it with no command):
  - `build <car> <et> [--level C.S] [--style turbo|blower|nitrous|na]`: tries
    every known build of that car (hand-made, roster, shop packages) as the
    template and keeps the closest; e.g. Charger 11.60 asked -> 11.60, 479 hp
    (with `--level 3.2`: 11.60 on parts unlocked by class 3 section 2).
  - `check [--over]`: 636 builds (600 regular sections, 30 King rungs, 6
    bosses): all regulars on their times; bosses had no time until `init`.
  - `init`: stored the bosses' times (Big Lou 14.06, Dale 12.79, Lexi 10.22,
    Nate 8.92, Tina 7.24, THE KING 6.71); rivals snapshot identical.
  - `fix [--cap] [--all]`, `set <name|C.R> <1-5|rung|boss> <et>` (set always
    uses the cap), `laps [--write]` (0 differences after the engine ship).
  - The level cap leaves circuit-only parts alone (brakes, springs...: they
    don't change a drag time). Over the cap today: 195 builds (188 sections,
    4 rungs, 3 bosses).
