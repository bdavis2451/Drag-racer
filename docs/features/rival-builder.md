# Rival builder (Dec 9)

## Status
Built and shipped Dec 9 (9cb71e2). It's the tool for every balance change
since: rivals keep their times, rebuilt with parts from their level.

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
  - `fix [--over] [--all] [--nocap]` (the level cap is on by default; `--over`
    also rebuilds the ones over the player's level), `set <name|C.R> <1-5|rung|boss> <et>` (set always
    uses the cap), `laps [--write]` (0 differences after the engine ship).
  - The level cap leaves circuit-only parts alone (brakes, springs...: they
    don't change a drag time). Over the cap today: 195 builds (188 sections,
    4 rungs, 3 bosses).

## The LS1 check (research, Dec 9; no code)
**Game (C5, with a Street Tune Flash, 351 hp):** cold air +1.1%, long tubes
+3.8%, cat-back +1.1%, ported intake +1.6%, Ported & Polished heads +5.4%,
Stage 1 cam +4.3%, Stage 2 +8.7%; a street combo (long tubes, cat-back, cold
air, P&P heads, Stage 2 cam) **+20%** (351 -> 421). The '68 350 gets +30% for
the same parts (its carb caps it), the 5.0 +21%, the Coyote +11%.
**Real LS1 (forum dyno reports: LS1Tech, CorvetteForum, Rennlist; no clean
magazine back-to-back found):** stock ~300 rwhp; intake + headers + exhaust +
tune +35-45 rwhp (+12-15%); a cam alone +20-30 rwhp (+7-10%); heads + cam +
bolt-ons 400-450 rwhp (+33-50%).
**Why:** every generic part's gain is a share (its `bw`) of the engine's
headroom (`bg`: 1.55 on the LS1 = a 535 hp full NA build; 2.46 on the 350).
The LS1's real character is big gains from the first parts (a mild factory
cam), so a low bg halves every street part.
**Two ways to fix it (for the owner):** (A) raise the LS1's bg to ~1.9 (every
part gains more, and the full NA build tops out higher, ~655 hp); (B) a
per-engine "responds to parts" factor (~1.8 on the LS1): street parts give
about the real gains, the full-build ceiling stays 535. B matches the real
LS1 better. Either way LS1 builds get quicker: rivals on LS1s (Camaro Z28,
C5 regulars, Dale "The Mullet" Rhodes) are rebuilt to their times with the
rival builder.

### The LS1 check: owner picked B (Dec 9: "chase realism"), built
- `v8_57`: `rk: 1.75` (new: how strongly an engine answers the breathing
  parts; physics multiplies the parts' breathing share by it before the
  clamp; every other engine 1, identical) and `bg` 1.55 -> 1.68 (a full NA
  build ~572 hp: real max-effort NA LS1s 550-600; told the owner).
- **Measured (C5, tuned, injectors + pump):** cold air +2.3%, long tubes
  +8.0%, cat-back +2.3%, P&P heads +11.5%, Stage 1 cam +9.2%, Stage 2 +18.4%;
  street combo +43% (351 -> 509 with the old tune base 357); full NA race
  build 572 (was 512). The stock fuel system caps it at ~431 (real LS1 stock
  injectors: about the same).
- **Rivals:** `rivals.js check`: 10 builds moved (Chrome Carla's C5, class 3;
  Flint's Z28, class 4); `fix` rebuilt them with the cap and a new trim step
  (one part a size down at a time onto the time): all within 0.02 s except
  Carla's section 1 (0.06 s quick: no smaller step). The rivals snapshot
  re-baselined for those 10 lines plus 2 unraced template builds (RIVAL_SET
  4.0 and 1.s0, Camaros: quicker). Tests engines / oem / classes pass.
- **Trial of the cap on the existing roster** (scratch copy, not applied):
  of the 195 builds over the player's level, rebuilt with unlocked parts
  only: 27 on time, 7 quicker, 161 slower (median +0.30 s; class 1 Beetles
  and Metros up to +3.5 s: they need a turbo to run their times). So
  capping today's roster means re-picking cars, not just parts: a question
  for the owner.

### Beetles and Metros under the cap (owner, Dec 9: "can they be swapped at that stage? nitrous?")
- Class 1 hands out: section 1 level 1 only (incl. the **50-shot nitrous**,
  bolt-on intake/exhaust/headers, drag radials); section 2 + tires/body 2;
  section 3 + susp/engine 2 (**engine swaps** at level 2: D15, B6/BP, the
  supercharged 4A-GZE 165 hp, the 2.3 Turbo Lima 205 hp; the Metro can't
  take the Lima, B6/BP or V8s). Turbos and the 75 shot only after class 1.
- Probe: Hoss (Beetle) and Kenta (Metro) hit their class 1 times on the 50
  shot alone (one section 0.43 s quick: no smaller shot).
- `rebuild` now falls back (cap only) to the same car on nitrous instead of
  boost, then the 5 strongest allowed swaps with nitrous; nearest wins, own
  engine on a tie.
- **Second trial (all 193 over-level, scratch copy, not applied):** 139 on
  time (+-0.05 s), 4 slower (Hoss +0.29/+0.06, Shay's Nova +0.08, the class 3
  boss Lexi +0.19), **50 quicker** (median 0.23 s, worst 1.54: Pizza Pete's
  Metro 17.84 -> 16.30): class 1's slowest cars, where the smallest kit
  doubles a 50-55 hp engine. 34 of the 50 in class 1.

## Plan: a small nitrous kit (Dec 9; owner picked "add a 25-35 shot kit")
**Research:** ZEX Safe Shot (82357): a dry, push-button kit sold for 15 to 35
hp, about $455-475 (CJ Pony Parts, New Level Motorsports, FR Sport
listings); budget wet kits ship with 35/50/75 jets (LCE Performance, $627);
NOS and Nitrous Express single-nozzle kits jet from 35 up. Measured: a
Metro on bolt-ons runs ~18.9 with no shot, 16.89 on 35, 16.30 on 50; Pizza
Pete's 17.84 sits between none and 25, so a 15-35 range is what the
slowest class 1 rivals need. (On a carb engine the game already runs a dry
kit as a plate that sprays its own fuel.)
**The part:** "Small Shot Dry Kit (15-35)", Power Adders > Nitrous, $450,
level 1 (open from the first race), beside the 50/75/150... kits. Its jets
are set in Setup (15, 25 or 35 hp; free to change, like swapping real
jets); the other kits stay fixed. Fuel as the 50 dry kit (through the
injectors; a plate on a carb).
**Rivals:** the rival builder may fit it and pick the jet that lands each
rival on its time; then the level cap goes on the 193 over-level builds
(the trial again, then applied). **Saves:** nothing changes. **Guide:** the
nitrous line names it. **Left out:** jets for the bigger kits.
**Bosses (owner: "allow a boss parts that beating them unlocks"):** checked:
that doesn't change anything, because each class's races already reach the
level its boss unlocks (Lexi: level 4); what Lexi runs over is a level-5
part (the lightest weight package). Big Lou and Dale make their times under
the cap anyway; only Lexi would be 0.19 s slower.
**Owner's answers (Dec 9):** a **fixed 25 shot** (no jets in Setup):
"25 Shot Dry Kit", $450, level 1. **Bosses: one level above the class** (a
boss may run parts one level beyond what its class has opened). Then the cap
goes on the over-level rivals with the tool.

### The cap applied (Dec 9)
- 25 Shot Dry Kit built (`n25`, $450, level 1; test `refine/smallshot.js`);
  the tool lets a boss use parts one level above its class.
- `fix --over` on the 191 builds over the player's level, then fix passes on
  the misses (45 -> 40 -> 26 -> 25 off, 0 over the level). Tool changes on the
  way: trim takes the nearest time and searches both ways (a small part a
  size up; a smaller shot plus one small part up); a rival that can't make
  its time keeps the time it should run as `want` (the game races `et`).
- Last fallback (for those still off): every known build of the car as the
  template (`templates()`, shared with `build`). Hoss's Beetle (class 1
  section 3) found 15.89 for 15.78 this way (50 shot with heads, cam and
  small parts; was 14.58).
- **Result (Dec 9):** all 636 rival builds on their times (within 0.05 s;
  the snapshot: 191 changed, 167 within 0.02 s, none more than 0.043 s off
  what they ran before), 0 with parts over the player's level. Snapshot
  re-baselined (190 regulars + class 2's boss Dale).
- **Tool fixes on the way:** `rebuild` had returned as soon as a rival came out
  quick, so the fallbacks never ran for the quick misses: it now stops only
  within 0.05 s and keeps the nearest time (slow counts 1.5x, as `build`).
  The shop's part lists are grouped by type, not sorted, so "the next size"
  by list order went wrong (a TH400 "down" to a 10-speed auto, a drag radial
  to a road-race slick, a street 305 "up" to a track tire): `stepPart()` now
  stays within the same kind of part, really cheaper or dearer, never a
  circuit-only part; the capped builder's steps stay the same kind as the
  template's part. Tires now count for the level cap (a circuit-sold tire
  still changes a drag time; brakes and springs still pass). Eight rivals
  that had picked up odd parts were put back and rebuilt. Left as it was:
  Ximena's Lamborghini on track tires (4.5.5 and the rung; from before).
