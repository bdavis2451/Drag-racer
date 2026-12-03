# Career rework: shorter races, an easier start

Status: **research done Dec 2 (night); questions for the owner below. No
code.** Nitrous (approved) is being built meanwhile in a rough, easily
retuned form, because shorter races change how long a bottle has to last.

## The owner's words (Dec 2, night)
- "The circuit races are long... a 9 minute race on a phone game is rough,
  I'm thinking maybe we should [go] for 2-3 minutes."
- "Our endurance events I believe should stay the same, and maybe we should
  sprinkle in some events that are the current 7-9 minute range, but I feel
  they should pay worth the time, and be infrequent."
- "I'm having a tough time with our career layout. The repeating difficult
  or complex events throughout the first stage feels tedious. The bracket
  racing on the drag racing side, and the endurance and spec racing on the
  other."
- "I'm not digging our timed events with included qualifiers etc. Right off
  the bat, I feel like this is a lot. Maybe we should ease the player into
  the more complex events? What do other games do? Should we start them on
  the street? Are there sanctioned heads up quarter mile drag races that run
  15+ seconds? It just feels a tad silly."
- "Look at our current career, use your own judgement on what else should
  be changed and research that as well."

## What the game has now (measured Dec 2)
**Circuit** (`ccareer.js`, `cspec.js`, `cendur.js`; scratchpad
career/c_audit.js). Six classes, each 5 sections x 4 events (Sprint, Spec,
Endurance, Night) then a Championship: 21 events a class. Every class has 5
Sprints, 5 Spec races and 5 Endurance races.

| class | sprint / spec | night (4 street circuits) | endurance | championship |
|---|---|---|---|---|
| Club | 5 laps of Pixel | 3-6 laps | 15 laps | 7 laps + a qualifying lap |
| Touring | 6 | 4-8 | 18 | 8 |
| Sport | 6 | 4-8 | 18 | 8 |
| GT | 8 | 5-10 | 24 | 10 |
| GT Pro | 10 | 7-13 | 30 | 12 |
| Unlimited | 12 | 8-15 | 36 | 14 |

Lap times (an ideal lap + 5%, scratchpad career/laps.js):

| car | Pixel (3.46 km) | Airfield (3.14) | Route 99 (5.19) | Canyon (2.85) | Downtown (2.68) |
|---|---|---|---|---|---|
| AE86 | 1:59 | 1:36 | 2:20 | 1:47 | 1:37 |
| Mustang '89 | 1:53 | 1:29 | 2:08 | 1:42 | 1:31 |
| M3 | 1:44 | 1:22 | 1:57 | 1:35 | 1:25 |
| Z06 | 1:39 | 1:17 | 1:47 | 1:32 | 1:20 |
| Lamborghini | 1:32 | 1:11 | 1:39 | 1:26 | 1:14 |

So a Club sprint is about **9-10 minutes** (5 laps plus the start), a Club
endurance race about **28**, an Unlimited sprint about **18** and an
Unlimited endurance race about **50**. A 2-3 minute race is **1-2 laps of
Pixel Raceway, or 2 laps of a street circuit**.

**Drag** (`ladder.js`, `career.js`; scratchpad career/d_audit.js). Six
classes, each 5 sections x 4 events, then the King event: 20 events a class.
Every section of every class has the same four:
- Heads-Up: 16 cars, **2 qualifying passes**, then a 4-round ladder, 1/4
  mile (1/8 from class 4-5). Win every round.
- Bracket: 16 cars, **2 time trials**, you set a dial-in, 4 rounds with the
  breakout rule, 1/4 mile. Win every round.
- No-Prep: 16 cars, 1/8 mile from a dig, 4 rounds.
- Street: a list night, 4-7 callouts, 1/8 mile, lose at most one.

Class 1 (Backroad Beaters) rivals run **14-20 s** in the 1/4 mile, so the
first thing the game asks is a qualified 16-car heads-up ladder and a
bracket race with dial-ins and breakouts, at 15-20 s, five times each.
Events come back weekly (one try a week). A race day opens the pit between
rounds (Build 2).

## Research
### Race length and phones
- **Session length (mobile, all genres):** GameAnalytics' 2025 benchmarks
  (2024 data): median session about **5-6 minutes**, the top quarter of
  games 8-9 minutes. Its 2026 report: top quarter about 5.2, top 10% about
  8. (Earlier, Nov 15: median about 4.5 min in the 2024 report.)
- **Real Racing 3** (the big phone circuit racer): its career cups are
  mostly **2-3 laps** (fan wiki event list: a 2-lap cup at the
  Nurburgring GP and at Brands Hatch, 3 laps at Melbourne; that page
  couldn't be downloaded, see "Not reached"). EA's 2017 notes: the long
  endurance events moved into their own series (Endurance GT Racing) and a
  separate series kept 10-lap races for players who want them.
- **Gran Turismo 7:** races **start you at the back** and you work
  forward: no qualifying, even in championships (Edge / GamesRadar). Long
  events pay for their time, but not hugely more: the ~28-30 min Tokyo 600
  and Le Mans 700 races pay roughly **1.1-1.75 million credits an hour**
  against roughly **0.8-1.1 million an hour** for 3-minute dirt races
  (GTPlanet's money guide and its forum; community figures, patch-
  dependent). So about **1.5x per minute** for the long ones.
- **Forza Motorsport (2023):** no qualifying in the career. **"Challenge
  the Grid"**: you pick your starting slot (3rd to 24th) and **starting
  further back pays more**; a podium bonus on top (Forza preview; Dot
  Esports; reviews).

### Easing players in
- **Project CARS 3:** **10 classes, each 4 branches of 4 events and a
  championship**: our exact shape. Its first class "eases you into the
  game's new modes": short event types besides races: **Hot Lap** (one
  fastest lap), **Pace Setter** (three clean laps quickly), Breakout, and
  in-race objectives (clean corners, overtakes) instead of always "win".
  Stuck? Spend credits to open the next series (PlayStation Blog; PC Gamer).
- **Gran Turismo 7:** the café's "menu books" lead you by the hand,
  "gradually introducing modes and features"; licence tests are
  "bite-sized exercises" (a gentle turn, a sharper one, two in a row, then
  a longer stretch) (GamesRadar / Edge).
- **Forza Motorsport:** a couple of intro races, then the Builders Cup;
  Turn 10 "took a close look at how to introduce the game's complexity
  over time" (GamesHub interview).
- **Design guides:** add mechanics incrementally "without overwhelming the
  player" (Unity's first-time-user-experience guide); explain a mechanic
  when it's unlocked (PICO-8 design notes); but too slow is also a mistake:
  don't keep the core loop waiting (Josh Bycer, Game Developer).
- **CSR2** (phone drag): five tiers; the first tier is everyday hot
  hatches (Mini Cooper S, Golf GTI, Fiesta ST); the harder race types
  (Amateur and Pro regulation races) open after beating the first crew
  members (Wikipedia; iMore guide).

### Drag racing in real life
- **How people start:** a **test-and-tune night**: "you'll simply be
  making runs so you won't be concerned with competition. It will be you
  against the clock" (NHRA, "Ready to drag race?"); about $20-30
  (Gainesville Raceway: Wednesday nights, $25 to race). Tracks run
  test-and-tune, time trials, grudge runs and street-legal nights under
  various names.
- **Two kinds of racing:** heads-up ("the fastest vehicle is the winner")
  and handicapped (predict your time) (Gainesville Raceway's how-to).
- **Bracket racing is the casual racer's format:** "popular with casual
  weekend racers, some who even drive their vehicles to the track, race
  them, and then simply drive them home"; "run-what-ya-brung"; any vehicle
  that passes tech (Wikipedia, Bracket racing).
- **Slow cars in sanctioned racing race on a handicap, not heads-up:**
  NHRA Stock Eliminator's indexes run from 10.60 (AA/S) to **16.65
  (W/SA)**, with dial-unders and the breakout rule (Dragzine on Stock
  Eliminator; NHRA rulebook).
- **Heads-up for slow cars does exist, informally:** grudge runs at
  test-and-tune nights, the street, and shootouts that **pair similar
  cars**: the **Pure Stock Muscle Car Drag Race** (1955-79 stock muscle
  cars, about 12-15 s): "paired up based on time trial e.t.s and compete
  in a best-of-three heads-up shootout"; run more than 0.3 s quicker than
  your time trial and you forfeit; quicker than 11.50 is disqualified
  (psmcdr.com/rules).
- **Heads-up classes with qualifying and ladders** are for quick cars:
  NOPI Street Car Challenge (16-car fields, Pro Tree), X275, radial, Pro
  Mod (earlier research, `career-ladder.md`).
- **So, to the owner's question:** a sanctioned 1/4-mile heads-up class
  of 15-20 s cars with qualifying isn't really a thing. A 15 s car either
  bracket races or runs grudge / street / paired shootouts.

### Circuit racing in real life
- The usual path: **autocross** (cheapest, a normal licence), **HPDE track
  days** (not racing; beginners can't pass freely), **time trials** ("a
  driver against himself, against the clock"; SCCA's has four levels and
  a Time Trials novice permit), then a **competition school** and
  wheel-to-wheel club racing, which costs about $5,000-10,000 a year
  (search summaries of racer.com, SCCA, Hybrid Racing, Hagerty; the
  earlier SCCA research: a club weekend is about 3 x 20-minute races).
- So the real ladder also starts against the clock, and racing in a pack
  comes later.

## Ideas (Claude)
Some are the owner's, sharpened; some are mine. All are questions below.
1. **Short races, 2-3 minutes, as the normal race.** Circuit: 2 laps of a
   street circuit or the airfield, or a new short "Club" layout of Pixel
   Raceway (about 1.7 km, about a minute a lap: 3 laps). Drag: unchanged
   (passes are seconds; it's the event format that's long, see 4-5).
2. **Feature races, 7-9 minutes, now and then:** the Championship and
   about one per section (or one per class besides the Championship),
   **paying more per minute** (GT7's ~1.5x). Endurance stays as it is,
   rarer (see 6), paying for its time too.
3. **No qualifying in normal races.** Options: start at the back and work
   forward (GT7); pick your grid slot, further back pays more (Forza); or
   the grid by your car's rating against the field (no session to drive).
   Keep qualifying for the Championship / feature races only (or not at
   all).
4. **Drag class 1 on the street and at test-and-tune nights** (the real
   way in), with no qualified ladders and no brackets:
   - **Test & Tune:** beat a target time in three passes (you against
     the clock; teaches launches and shifts; like PC3's Hot Lap).
   - **Grudge Night:** heads-up single races against named locals, 1/8
     mile, no qualifying (a short card like the street list).
   - **Shootout:** paired with a car of your speed by one time trial,
     best of three, heads-up (the Pure Stock format).
   - **Street:** the list night (as now).
   Brackets arrive in class 2 with a gentle first one (8 cars, one time
   trial, 3 rounds, the dial-in explained), full brackets later. Qualified
   16-car heads-up ladders start where real heads-up classes start (about
   12 s and quicker: class 3 or 4).
5. **Smaller early fields:** 8-car eliminations (3 rounds) in classes 1-2,
   16-car (4 rounds) later; one time trial instead of two.
6. **Circuit class 1 as track days:** Hot Lap (beat a target lap), short
   Sprints (2 laps from the back), Night street sprints (2 laps). **Spec
   from class 2** (the rental explained the first time), **Endurance from
   class 2 or 3 and rarer** (one or two a class, not five).
7. **New things explained once, when they arrive:** a short card the first
   time you meet a dial-in, a rental, a pit stop, a licence, the pit
   between rounds (and an easier field that first time).
8. **A shared start on the street (an idea, NFS Underground style):** both
   careers' first steps at night on the street (street drags and the night
   street circuits), then the strip and the track open.
9. **Fewer sections in class 1** (3 instead of 5) so the first class
   finishes sooner, the full 5 from class 2.
10. **Retries:** now one try a week. On a phone, waiting a week to retry an
    event may feel like a wall; option: retry at once for the entry fee.
11. **Pay per minute:** set purses from an event's expected length so the
    time pays the same (short races) or better (features, endurance).

What it touches (to plan after the answers): `ladder.js` / `career.js`
(event types and formats per class), `ccareer.js` / `cspec.js` /
`cendur.js` (event mix, laps), possibly a new short layout (`tracks.js`,
`drive3d.js` scenery), purses, the Guide's career topics, the entry
screens, old saves (progress mapped or the classes reset), the hired
drivers (their races get shorter too). Rivals' builds (the drag snapshot)
needn't change unless a class's field changes.

## Owner's answers so far (Dec 2)
- Normal circuit race: **2-3 minutes** ("2-3 minutes (Recommended)").
- How: **fewer laps only** (no new short layout): 2 laps on the street
  circuits and the airfield, 1-2 laps of Pixel Raceway.
- Feature races (7-9 min): **the Championship plus about one per
  section** ("Champ + ~1 per section (Recommended)").
- Long races' pay (features and endurance): **about 1.5x per minute** of a
  short race ("~1.5x per minute (Recommended)").
- The rest (Dec 2, numbered as sent; the doc's questions 4-16 plus Hot
  Laps):
  1. Endurance: **1-2 a class, from class 2**.
  2. Grid: **start at the back and fight through the pack (GT7)**: "I think
     it may be a fun addition to have the player need to fight through the
     pack to the front. Let's just make sure we handle difficulty scaling
     well with it."
  3. Spec races: **from class 2**, the rental explained the first time.
  4. **Hot Lap events in circuit class 1**: yes.
  5. Drag class 1: **street and test-and-tune only** (Test & Tune, Grudge
     Night, Shootout, Street).
  6. Brackets: **a gentle first bracket in class 2, full from class 3**.
  7. Heads-up ladders with qualifying: **from class 3**.
  8. Smaller early drag fields (8 cars, 3 rounds, one time trial in
     classes 1-2): **yes**.
  9. Class 1: **3 sections**.
  10. Retries: "Allow a **restart if the race is still in progress for
      circuits** and allow a **rerun for the entry fee to drag racing**."
  11. A shared street start for both careers: **yes, "let's try it out"**.
  12. First-time cards for new mechanics: **yes**.
  13. Old saves: **progress mapped where it fits, classes past 1 kept**.
  14. Blocked sources: "go ahead and try again in whatever way you can,
      but if you feel like we have enough research you can go ahead and
      skip."
- Next: the written plan (item by item), with research on scaling rival
  pace when you start at the back.

## Research for the answers (Dec 2)
- **Starting at the back:** Gran Turismo 7's career starts you last with
  the leader roughly 20-40 s up the road on a rolling start; reviewers call
  it "less a race than a chase" (VGChartz, Trusted Reviews). Players dislike
  obvious catch-up ("rubber banding": the field always within a second of
  you whatever you do; Steam and GTPlanet forums) and ask for "proper grid
  starts where you ... work to overtake 3-6 people" (GTPlanet). So: a
  standing start from the back of our 10-car grid (about 40 m, 2-3 s,
  behind the pole car), a real fight through the field, rivals' pace tuned
  per difficulty, no catch-up tricks.
- **Restart:** the race menu already has Restart during a race.
- **Blocked sources, tried again:** the GT7 fan wiki page has an archived
  copy and one Real Racing 3 page too, but the Internet Archive is blocked
  by this environment's network rules. Skipped, as the owner allowed (the
  findings don't hinge on them).

## Plan (proposed Dec 2, for the owner's OK)
Four builds, each played before the next; smallest first.

**Build 1: short circuit races from the back** (the feel change first)
1. Normal circuit races (Sprint, Night, Spec, open races, the Night Series,
   team races) run 2 laps on the street circuits and the airfield (about
   2.5-3.2 min), 2 at Pixel Raceway (about 3-4 min), 1 on Route 99 (about
   2-2.3 min). Your hired drivers' races are as long.
2. **A handicap start** (decided Dec 2): your slot from your car's rated
   pace here (its ideal lap plus a good driver's margin) against the
   field's: quicker than the whole field, last; about its middle,
   mid-pack; slower than most, up to P2 (never pole). The rivals in pace
   order around you. Championships and endurance keep qualifying. Hired
   drivers: the same rules.
3. Difficulty: measured in the game (a driver at set paces from the car's
   ideal lap, 2-lap races from the handicap slot), then Easy / Normal /
   Hard retuned so on Normal a good drive (about 5% off ideal) in a
   class-limit car wins about half the time, Easy most of the time, Hard
   needs a very good drive. No catch-up.
3b. **Money per hour about as now** (answer 6a): a normal race's purse,
   entry fee and driver wage scale with its length; the Championships go
   to feature length (7-9 min) and pay 1.5x per minute; endurance as now.
4. Restart: already in the race menu while racing; after the flag, the
   weekly rule stays (circuit).

**Build 2: the circuit career's layout**
5. Class 1 (Club): 3 sections of Hot Lap, Sprint, Night sprint and a
   Feature; 3 of 4 opens the next; then the Championship.
6. **Hot Lap:** one lap against a target time (the class's quickest
   regulars' pace), you against the clock (about 1.5-2 min); a hired driver
   can run it too (the race model's lap).
7. **Feature races** (7-9 min: 4-6 laps) about once a section, and the
   Championship; they pay about 1.5x per minute of a short race.
8. **Spec from class 2** (the rental explained the first time); **endurance
   from class 2, 1-2 a class**, length as now, paying 1.5x per minute.
   Classes 2-6: Sprint, Spec, Night, Feature (endurance instead of the
   Feature in one or two sections).
9. Purses per minute (see question 6).

**Build 3: the drag career's start**
10. Class 1 (Backroad Beaters): 3 sections of **Test & Tune** (three
    passes to beat a target time), **Grudge Night** (heads-up single races
    against named locals, 1/8 mile, lose at most one), **Shootout** (one
    time trial pairs you with the regular closest to your time, best of
    three, heads-up) and **Street** (as now); then the King event.
11. Class 2: Shootout / Grudge, a **gentle Bracket** (8 cars, one time
    trial, 3 rounds, the dial-in explained), No-Prep and Street, with 8-car
    fields (3 rounds, one time trial). Heads-up ladders with qualifying and
    full brackets from class 3, 16 cars as now.
12. **Rerun at once for the entry fee** (drag): a lost event can be run
    again straight away.

**Build 4: the street start, first-time cards, old saves**
13. **A shared street start:** a short first chapter at night on the
    street: street drags (1/8 mile callouts) and night street sprints
    (2 laps of Downtown and the airfield); finishing it opens the strip
    and the track careers. (Size: question 8.)
14. **First-time cards:** a short card the first time you meet a dial-in,
    a rental, a pit stop, a licence, the pit between rounds, a Hot Lap,
    starting at the back, nitrous.
15. **Old saves:** finished classes stay finished; in a class that changed,
    events you've won count where the same kind of event exists, and the
    sections you'd opened stay open; a save past class 1 skips the street
    start.

Every build: the Guide, the entry screens and event cards, hired drivers,
the race model, the tests; nitrous retuned for 2-lap races (its numbers
are in one table). **Rivals:** the drag rivals' builds don't change (the
snapshot stays identical); class 1-2 fields use the same regulars.
**Left out:** a new short track layout (owner: fewer laps only), catch-up
/ rubber banding, qualifying sessions in normal races.

## Owner's answers to the plan questions (Dec 2)
1a Pixel Raceway 2 laps; 2a Route 99 1 lap; 5a on Normal a good drive
(about 5% off your car's ideal lap in a class-limit car) wins about half
the time, Easy most of the time, Hard needs a very good drive; 6a about the
same money per hour as now (short races pay less each, long ones 1.5x per
minute); 7a no breakout rule in the Shootout; 8a a short street start (2
street drag nights, 2 night street sprints); 9a the build order as planned.
**The start (Dec 2): a handicap start** (owner: "Go with handicap start,
have championships and endurance keep qualifying"): in normal races the
quicker your car is against the field, the further back you start
(quicker than all of it: last; about its middle: mid-pack; slower than
most: as high as P2, never pole), like the BTCC's reversed grids (the
owner asked whether a quick car starting at the front suits a fun, arcade,
early-2000s game: NFS Underground and Burnout kept you in the pack with
catch-up AI; this keeps you in the pack without it). Championships and
endurance keep qualifying; hired drivers use the same rules. (Before:)
**The start (3-4): the owner is changing the approach** ("let's go with a
diff approach for the start"; hired drivers use the same start). Options
sent again: A floats with your car (your car's rated lap + a good driver's
margin sets your slot), B the same but never on the front row (capped at
P3), C always at the back, D pick your slot (Forza), E your best driven
lap (as now). Recommended B. Waiting on the pick and on whether it applies
to Championships and endurance too.

## Build 1 notes (shipped Dec 2, f7103a6; CI and Pages green)
- Rival grid around you (owner, Dec 2): **"Reversed for all"**: the slowest
  rival on pole, the quickest at the back, you slotted among them.
- **Race lengths** (`team.js`): `T.RACE_LAPS` (2 laps; Route 99 1),
  `T.lapsAt` returns them; `T.lapsOld` is the old length (endurance keeps
  3x it, `cendur.js`); `T.featLaps` a feature race of about 8 minutes (the
  Championships: 4 laps in Club, 5 in classes 2-5, 6 in Unlimited).
- **Money per minute as before:** `T.lenK(cls, tid)` (new / old length):
  career purses and fees (`ccareer.js`), open races' prizes and fees
  (`T.prize`, `T.fee`), team prizes, the Night Series title
  (`T.titlePrize`: its rounds' average). Long races 1.5x per minute
  (`T.LONG_K`): the Championships, endurance (`ev.cash` x its laps / a
  short race's x 1.5). Club: a sprint wins $120 (was $300), endurance
  $1,350 (was $450), the Championship $1,290.
- **Wages:** `T.wageFor(d, cls, tid, ev)`: the wage x the race's length
  against the old (`T.raceK`; endurance 1); the team screen shows a short
  race's (`T.SHORT_K` 0.4). Charged in `T.enter`, `cspec.js`; shown on
  the entry screen.
- **The handicap start** (`T.enter`): normal races (not Championships,
  endurance, the King): the field sorted slowest first by planned pace;
  you (driving) as your car's ideal lap x 1.05 (`T.HCAP_MARGIN`), a hired
  driver by their planned pace; never on pole. `r.hcap`.
- **Texts:** the event blurbs (Sprint, Night, Spec), the entry screen's
  "a handicap start: the quicker your car, the further back", "Lining up…"
  (qualifying only for Championships and endurance), the Guide.
- **Hired drivers** (scratchpad cr1/hired.js, 200 planned races each, a
  class-limit S2000 in Club section 3, fresh tires each race): win rate
  and net money per minute before -> after: skill 35: 69% -> 59%, $21 ->
  $19; 55: ~100% -> 93%, $16 -> $13; 75: 100% -> 99%, ~$0 -> ~$0.
- **Calibration** (scratchpad cr1/cal.js, now `tools/tests/drive/cal.js`:
  career Club 2-lap sprints at Pixel in 3D on the debug autopilot, the
  class-limit S2000, its car scaled so it runs 5% off its ideal lap (a
  good drive; 1.011) or about 3% (a very good drive; 1.025); one race at
  a time: several side by side starve the frame loop, where the rivals'
  passing logic runs, and pile-ups skew the result). Before (Easy rivals
  4% slower, Normal as planned, Hard 2.5% quicker), a good drive won:
  Easy 18/18, Normal 15/18, Hard 5/18. **Retuned** (`T.DIFF` k): Easy
  1.02, Normal 0.99, Hard 0.97. After: Easy (good) 11/12 (92%), Normal
  (good) 8/18 (44%: section 1 6/6, section 3 2/6, section 5 0/6), Hard
  (very good) 12/18 (67%). Within a class the sections ramp steeply (the
  rivals step up by section). The texts no longer quote the percentages
  ("slower rivals", "the standard field", "quicker rivals").
- **Where you stand** now says where you'd start in a handicap start
  (career events: their field is known): `T.hcapSlot`.
- Test hooks (`drive3d.js`, tests only): `D.debugPace`, `D.debugAp`.

## Build 2 design (Dec 2: answered, built: see Build 2 notes)
**Owner's answers (Dec 2): "a" for all five:** Hot Lap one flying lap
(a rolling start), beat the target; the target the quickest regular's
clean lap at your difficulty; Features from a handicap start; Feature
tracks rotating, a different one each section; endurance in class 2's
section 5 and classes 3-6's sections 3 and 5. **Win rate:** the steep
ramp across sections stays for now; full run-throughs for balance once
the career is more solid.
**Layout** (`ccareer.js` builds the events; ids stay `C{class}.{section}{code}`):
- Class 1 (Club): 3 sections x [Hot Lap `H`, Sprint `S`, Night `N`,
  Feature `F`], then the Championship. Its unlock packs from the old
  sections 4-5 move to section 3 and the Championship (none lost).
- Classes 2-6: 5 sections x [Sprint `S`, Spec `P`, Night `N`, Feature
  `F`]; Endurance `E` takes the Feature's place in one or two sections.
- 3 of 4 opens the next section (as now). The section count becomes per
  class (`CLD.secCount(si)`; today `CLD.SECTIONS` = 5 in ~12 places: the
  gates, the road view, the progress bar, texts "the five sections").
**New event kinds:**
- **Hot Lap:** one lap against a target time, you against the clock;
  driven in the Drive a lap view with the target on screen; a hired
  driver runs it in the race model (one lap). Pays like a short race.
- **Feature:** 7-9 minutes (`T.featLaps`), 1.5x per minute.
**Old saves:** sprint and night wins keep their ids. Class 1's old spec
and endurance wins count as that section's Feature; old wins in class 1's
sections 4-5 are kept as done (the class's sections open). In classes
2-6 an old endurance win where a section now has a Feature counts as the
Feature. `cl.open` capped to the class's sections.
**Questions:** (1) Hot Lap format: one flying lap (a rolling start), beat
the target (recommended) / up to 3 flying laps, the best counts / medals
(bronze, silver, gold; gold wins). (2) The target: the section's quickest
regular's clean lap at your difficulty (recommended) / fixed per
section. (3) Feature grid: the handicap start (recommended: more laps to
fight through) / qualifying like the Championship. (4) Feature tracks:
rotating, a different track each section (recommended) / always Pixel
Raceway. (5) Endurance: class 2 one (section 5), classes 3-6 two
(sections 3 and 5) (recommended) / one a class.

## Build 2 notes (built Dec 2)
- **Layout** (`ccareer.js`): `CLD.SECS` (Club 3, the rest 5),
  `CLD.secCount(si)`, `CLD.layout(si, s)`: Club [Hot Lap, Sprint, Night,
  Feature]; the rest [Sprint, Spec, Night, Feature], Endurance in the
  Feature's place (`CLD.ENDUR_SECS`: Touring section 5, Sport up sections
  3 and 5). Ids `C{class}.{section}{H|S|P|N|F|E}`. `CLD.need()` 3,
  `CLD.secRule()` "3 of the 4 events". `CLD.SECTIONS` is gone (every use
  now per class: the gates, `G.csec`, the road, the progress bar, the
  regulars card, the garage line, the Championship lock "Finish the three
  sections first", the section-done note).
- **The pace ramp** by step, not section: `CLD.lvl(si, s)`; Club's three
  sections take steps 1, 3 and 5 (`ev.lvl` 0, 2, 4), so the class starts
  and ends where it did (the field, the purse `PURSE_K`, the co-drivers'
  skills and the spec gap all read `ev.lvl`). The Championship is step 6.
- **Club's unlocks:** sections 1-2 as before; section 3 takes the old
  sections 3-4 packs (engine, drivetrain, body); the Championship the old
  Cup's.
- **Hot Lap** (`H`, Club only, Pixel Raceway, Sunday): one flying lap
  against the field's nine regulars, each on a clean lap (no mistakes, no
  traffic, warm tires) at your difficulty (hired: Normal's). The target:
  the quickest of them (`T.hotTarget`); your lap ranks among theirs, so
  P2-P5 pay as in a race. Pays a Sprint's purse; a short race's wage.
  Race model (`team.js`): `hot` laps once, no grid, no overtaking,
  `r.hot`. Driven (`drive3d.js`): alone on track; the rolling start is at
  the start of the straight before the last corner (about 650 m and 15 s
  to the line at Pixel Raceway, at the ideal lap's speed there); "TO THE
  LINE", then the lap clock, TARGET, a live gap to the target (the ideal
  lap's shape at the target's pace) and the ghost at the target's pace. A
  lap off the track or rewound doesn't count: the next lap does. Restart
  any time; the results list your lap among theirs.
- **Feature** (`F`): `T.featLaps` (about 8 minutes), a different track each
  section (`FEAT`: Canyon, Downtown, Pixel, Airfield, Route 99; never the
  section's Night track), a handicap start, 1.5x per minute; on a street
  circuit it runs Saturday night (`ev.slot` 'cnight'); its wage by its
  length (`T.raceK`).
- **Old saves** (`migrate`, once: `cl.v` 2): a Spec or Endurance win
  where a section now has a Feature counts as the Feature; a win in Club's
  old sections 4-5 keeps its three sections done; `cl.open` capped.
  `CLD.alias(id, far)`: a race running across the update under an old id
  finishes as the event in its place (`G.cupFinish`). Known: an old save
  that had won Club's section 3 gets the old section 4 unlocks too (now
  in the same pack).
- **Screens:** the road (glyphs HOT, FEAT; colours), the legend and the
  "?" per class, the event card (one flying lap; about 8 min; TARGET),
  the entry screen (the header, "one flying lap against the clock", the
  target for the picked car and driver, "Drive the lap"), the watch view
  ("HOT LAP"), the Guide (the circuit career topic).
- **Tested:** `tools/tests/circuit/c4a.js` (layout, money, wages, locks,
  a hired Hot Lap and Feature, the target, old saves, old ids),
  `c4ui.js` (screens, phone and wide), `drive/web62.js` (a Hot Lap driven:
  the rolling start, a voided lap, the result and pay); a Feature driven
  at Canyon Run (cal.js THEME=feature: from P8, won); c1a, c2a, c3a, c3ui,
  web11, web32, web33 updated for the layout (Spec and Endurance races now
  from Touring).
- **Numbers to look at in the balance pass:**
  - Hot Lap targets on Normal (% off your car's ideal lap): a near-limit
    S2000 5.4 / 2.6 / 0.7 in sections 1-3; the starter Miata 0.8 / -1.7 /
    -3.6 (out of reach: a good drive places about 4th-5th in section 1).
  - Hired drivers (S2000; skill 35 / 55 / 75), wins: Hot Lap s1 96 / 100 /
    100%, s2 55 / 94 / 98%, s3 1 / 13 / 81%; Sprint s1 99%, s2 54 / 90 /
    98%, s3 14 / 48 / 70%; Feature s1 87 / 98 / 100%, s2 83 / 100 / 100%,
    s3 3 / 37 / 85%.
  - A Hot Lap pays a Sprint's purse in about half the time: about twice
    the money per minute of a Sprint in Club.

## Build 2: the owner's balance answers (Dec 2)
1a, 2a: the Hot Lap target (out of reach in the starter Miata) and the Hot
Lap's money per minute (about 2x a Sprint's) stay as they are until the
balance run-throughs. "Go ahead with build 3."

## Build 3 plan (Dec 2: approved; built: see Build 3 notes)
**Owner's answers (Dec 2), all as recommended:** (1) the Test & Tune
target is the section's middle regular's time; (2) class 2 alternates:
Shootout in sections 1, 3 and 5, Grudge Night in 2 and 4; (3) any lost
event can be rerun at once for its entry fee (Street and Grudge nights
free); (4) old saves map class 1 by kind (Heads-Up to Shootout, Bracket to
Test & Tune, No-Prep to Grudge Night, Street to Street; past the old
section 3, class 1's sections done).
- **Class 1 (Backroad Beaters): 3 sections** of Test & Tune, Grudge
  Night, Shootout and Street, then the King event. The regulars' builds
  of sections 1, 3 and 5 (as the circuit's Club: the class starts and ends
  where it did); section 3 takes the old sections 3-5 unlocks.
  - **Test & Tune** (Wednesday night at the strip, 1/4 mile, no entry):
    three passes, the best counts; beat the target to finish it; pays a
    Street night's purse. Target: question 1.
  - **Grudge Night** (Wednesday night at the strip, 1/8 mile, prepped):
    single heads-up races against the class's regulars, slowest first,
    lose at most one; a stake a race, like the Street.
  - **Shootout** (Saturday at the strip, 1/4 mile, an entry fee): one time
    trial pairs you with the regular nearest your time; best of three,
    heads-up, no breakout rule (owner 7a); pays the win.
  - **Street:** as now.
- **Class 2: 5 sections** of [Shootout or Grudge Night (question 2), a
  gentle Bracket (8 cars, one time trial, 3 rounds; the dial-in explained
  on its card), No-Prep (8 cars, 3 rounds), Street]. Payouts by round for
  8 cars: semifinal 25%, runner-up 50%, the win.
- **Classes 3-6 as now** (16-car Heads-Up with qualifying, Brackets,
  No-Prep, Street).
- **Reruns** (question 3).
- **Kings:** the Bracket King's invite (6 Bracket events) and the No-Prep
  list (3 No-Prep events) now count from class 2.
- **Where:** Career > Strip road (new stops TT, GR, SO), the event cards,
  the race-day screen ("Test pass 1 of 3", "Time trial", "Best of three:
  1-0"), This Week (Wednesday nights), the Guide. Hired drag drivers,
  the pit, sponsors' contingency and standings points work as for the
  other events.
- **Rivals:** builds unchanged (the snapshot stays identical).
- **Old saves:** question 4.
- **Left out (Build 4):** first-time cards, the street start.

## Build 3 notes (built Dec 2)
- **Layout** (`ladder.js`): `DR.SECS` (class 1 three sections, the rest
  five), `DR.secCount(si)`, `DR.layoutFor(si, s)`: class 1 [Test & Tune,
  Grudge Night, Shootout, Street]; class 2 [Shootout in sections 1, 3, 5 /
  Grudge Night in 2, 4, Bracket, No-Prep, Street]; classes 3-6 as before.
  Ids `{class}.E{section}{T|G|O|H|B|N|S}`. `DR.lvl(si, s)`: the regulars'
  build step (class 1's sections take builds 1, 3, 5); purses, fields and
  cards read `ev.lvl`. `ev.size` (class 2's eliminations 8, else 16),
  `ev.quals` (class 1-2 one time trial; Heads-Up and class 3+ Brackets two;
  Test & Tune three). `DR.SECTIONS` stays 5 (the most a class has); every
  section count is per class now (gates, the road, the King locks, the
  vendor row, This Week, the texts).
- **Class rules** move with the events: class 1's Four-Banger to its
  section-2 Shootout, Stock Motor to its section-3 Test & Tune; class 2's
  All Motor to its section-3 Shootout (Street Tire stays on the section-4
  Bracket). Class 1's unlock packs: its old sections 4-5 had none.
- **Test & Tune** (`fmt` 'tt', Wednesday night, 1/4 mile at night on a
  prepped strip, no entry): three passes (`run.phase` 'qual', a lane
  partner from the field), the best counts; beat `DR.Ladder.ttTarget(ev)`
  (the median of the field's estimated times in the night's conditions,
  cached per event) to finish it, at once; pays `ev.cash`. Broken: the
  pit may fix it for the next pass, else the night's over.
- **Grudge Night** (`fmt` 'card', Wednesday night, 1/8 mile prepped, no
  entry): the Street card's rules, the strip's regulars first; "Race n".
- **Shootout** (`fmt` 'shoot', Saturday, 1/4 mile, an entry): one time
  trial, then `pairShoot`: the regular whose own time trial is nearest
  yours (no time: the slowest); `run.phase` 'bo3' (`run.bo`, races at 12,
  12:45, 13:30); two wins finish it and pay `ev.cash`. No breakout rule.
- **Eliminations of 8** (class 2): 3 rounds (Quarterfinal, Semifinal,
  Final), pay by round shifted (`payFor`: semifinal 25%, runner-up 50%),
  `DR.Ladder.roundsOf(ev)`, `ROUND_NAMES(ev)`; sponsors' runner-up bonus
  at `roundsOf - 1` wins.
- **Reruns:** `c.lost[ev.id]` = the window lost in (`markLost` in
  `endRun`, `withdraw`, `brokeOut`); `G.rerunOk(ev)` lifts the weekly lock
  and the late-entry lock; a rerun's day starts now (`run.day0` shifted so
  the first session is called in 6 minutes; `run.until` past the window
  if need be) and the rest of a ladder day isn't gated by the slot
  (`schedule.js`: `cfg.lad && !cfg.ladFirst`). Its entry is paid again
  (Street, Grudge and Test & Tune: none). **A rerun scores no 20 points
  for racing** (only rounds won and the win), for everyone in it, so
  reruns can't farm the standings (a choice to confirm with the owner).
- **Sponsors** (`sponsors.js`): `SP.keysFor(si)`: class 1's contracts ask
  for Shootouts (for Heads-Ups), a Test & Tune (for a Bracket) and a Grudge
  Night (for a No-Prep); class 2's for Shootouts (for Heads-Ups). Kinds
  `so`, `tt`, `gr` counted and written out.
- **Old saves** (`migrate2`, once: `c.ladderV2`): class 1 wins by kind in
  its first three sections (Heads-Up to Shootout, Bracket to Test & Tune,
  No-Prep to Grudge Night, Street to Street); a win in its old sections
  4-5 keeps its three sections done (`c.dopen`); class 2's Heads-Up wins to
  the section's Shootout or Grudge Night; a day still running under a gone
  event ends with its entry back as track credit; signed contracts remap
  their kinds and counted events (`G.migrateContracts`).
- **Screens:** the road (TT, GR, SO stops; the legend and the "?" per
  class), the cards (the Test & Tune target, the Grudge card, the
  Shootout's field range, class 2's 8-car Bracket with the dial-in
  explained, "Run it again" after a loss), the pit (test passes, the
  Shootout's three races, the round names), the race slip (TEST & TUNE,
  TIME TRIAL, GRUDGE NIGHT, SHOOTOUT), This Week ("Wednesday night at the
  strip"), the Guide (the drag career, Kings, sponsors, glossary), the
  tutorial.
- **Tested:** `tools/tests/drag/ltest.js` rewritten (layout, every kind's
  flow, reruns and their points, class 3's Heads-Up as before; it now
  fails its exit code on a FAIL); `web15.js` (old saves, a contract, a
  rerun with the calendar on, the screens); `web3.js` takes `si.k` and runs
  class 1's four kinds and class 2's Bracket and No-Prep through real race
  days; web2, web5-8 (Heads-Up days, the pit, the load-up, the vendor
  row) and web11 (the tuner's bracket dial) moved to class 3, web13 (Kings)
  to class 2's events; race4's edge cars (diesel, rotary, carbs, nitrous,
  Evo, Kaze) through class 1's kinds: all clean (the nitrous Fox broke in a
  Shootout race and lost it, as a stock Fox on a 75 shot can). The full
  regression run: all pass, the rivals' snapshot identical.
- **For the balance pass:** class 1 pays more per pass than before (a Test
  & Tune pays its $210 in one to three passes; the old Heads-Up paid it for
  six); the Test & Tune targets (Normal has no effect on drag): 17.04,
  15.94, 17.57 s (the last is the Stock Motor one); the stock Miata runs
  about 16.1.

## Build 4 notes (built Dec 2)
- **The street start** (`www/js/streetstart.js`, `DR.StreetStart` = SS):
  `c.ss = { on, won, open, fit }`, set by `SS.begin()` from the car pick's
  Choose (`screens.js`). A save without `c.ss` (every save from before, and
  test games that call `G.newGame` alone) plays exactly as before.
  - **Events** (`SS.EVENTS`, ids `SS.D1`, `SS.D2`, `SS.C1`, `SS.C2`): the
    street nights are ladder list nights (`ladder: true, type: 'street',
    fmt: 'card'`, Friday night, 1/8 mile on the street, no entry,
    `cash` 120 / 160 so the stake is $50 a callout); the sprints are
    circuit ladder events (`cl: true, theme: 'night', cls: 'club'`,
    Saturday night, 2 laps of Bayview Airfield / the Downtown Grand Prix,
    `cash` 80, `fee` 0). Night 2 and sprint 2 wait for the first.
  - **Hooks:** `G.eventLock` / `G.cupLock` (the street's own locks; class
    1's events, its King and callouts wait for both street nights, Club's
    events and Championship for both sprints), `DR.Ladder.evById`,
    `G.cupEvent`, `CLD.field`, `DR.raceDayName`, `G.finishLadderEvent` and
    `G.cupFinish` (a win: the event, its part groups, a half done opens its
    career with a banner and Ray's text), `G.ladderAwards` (none on the
    street), `G.cupUnlocks`/`DR.unlockChip`/`DR.unlockText` ('ss:<group>'),
    `G.partUnlocked`/`G.unlockWhere` (a group's level 1 waits for its
    event: "The street: Street night 1"), `G.dayAgenda` (This Week).
    Street ids never go into the careers' own won lists.
  - **List nights lose one at most** (`ladder.js`): the rule is now
    `run.n - 1` (was `ceil(0.75 n)`: the same for 4-7 callouts, and lets a
    3-callout night lose one). A street night scores no standings.
  - **The racers fit your car** (the owner, Dec 2, after testing found the
    Beetle, Metro and Mustang 2.3 couldn't win: "Racers fit your car"):
    `SS.fitFor(inst)` at the start, kept in `c.ss.fit`. The eight names
    stay; their cars come from the cars of $12,000 or less (not Pro), by
    their stock eighth on the street at night: night 1 three slower than
    yours (by 0.25-0.7 s, at least 0.12; none that slow: the slowest car
    with a sloppy driver, skill 0.25); night 2 four around your car less
    0.08 s for bolt-ons (+0.35, +0.2, +0.05, -0.1 s). The sprints: each
    racer keeps their drag car (Wen Li, sprints only: a car near yours,
    not a truck), their pace worked back from your car's ideal lap there
    (`T.fieldPace`): sprint 1 5-15% slower, sprint 2 3.5-12% slower. The
    ladder reads `ev.opps` / `ev._card`: getters on the street nights
    return this game's card. The cheap cars' times (0.8 s cold) are worked
    out while the car pick is up.
  - **A higher level opens the first** (the owner, Dec 2: "Higher opens
    the first"): a group's level 1 waits for its street event unless a
    career win has opened a higher level of that group (class 1's Test &
    Tune opens Sport wheels and tires, for one).
- **First-time cards** (`www/js/firsttime.js`, `DR.First`):
  `G.state.ft = { v: 1, seen: {} }`. Kinds: pit, list, testtune, grudge,
  shootout, dialin, dnos, team, license, hcap, hotlap, feature, rental,
  pitstop, cnos. A new game sees them all (`F.fresh()` from SS.begin); a
  save without `ft` gets the old kinds marked seen, so only Hot Lap,
  Feature, Test & Tune, Shootout, Grudge Night and the handicap start show.
  Hooks: `UI.show` (the pit: pit + the night's kind), `DR.Race.raceDay`
  (a bracket's dial-in), `DR.Race.start` (nitrous on the car, your own
  passes only), the circuit entry (`circuitui.js`: the cards first, then
  the entry; team, license, hcap / hotlap, feature, rental, pitstop,
  cnos). None in tests (`tips.done`) or during the tour. A card tapped
  away counts as Got it; "More in the Guide" opens its topic.
- **Screens and texts:** Career's "The street" tab (first, and where Career
  opens, until both halves are won), the garage's status line, the pit
  ("The street"), the sprint's entry ("The street", "five street racers",
  6 cars), the result ("STREET NIGHT 1 WON: 3 of 3!"), This Week, the tour
  (texts for a street start), Ray's texts (`ssstart` in place of the intro,
  `ssdrag`, `sscirc`; Danny's text; no "circuit" text and no nitrous hint
  before the 50-shot opens), the Guide ("The street start", the Race menu,
  Parts, the glossary). The car pick says "plus $4,000 to start".
- **Tested:** `tools/tests/start/ss1.js` (model), `ss2.js` (screens through
  the real car pick), `ss3.js` (street night 1 with a hired drag driver;
  sprint 1 driven in 3D). Balance probe, Danny (hired) over 16 races each:
  sprint 1 won 10-16 of 16 for every starter, sprint 2 6-13 of 16.
- **Seen, not changed (already on the live build):** on the circuit entry
  screen at phone size the "You: drive it yourself" row's text overlaps.

## Build 4 plan (Dec 2: answered; built: see Build 4 notes)
**Owner's answers (Dec 2):** the street start is two street drag nights
(list nights of 3, then 4 callouts) and two night sprints (Airfield, then
Downtown); **each half opens its own career** (the drag nights the strip,
the sprints the circuit); **new games must play it, existing saves skip
it**, and it should "pay money and actually be a rewarding functional
beginning"; on pay: "a bit less than class one and unlock the first
upgrades": **new games start on stock parts and each street event opens one
part group's first level** (drag night 1 the engine bolt-ons, drag night 2
the 50-shot and a clutch, sprint 1 sport tires and pads, sprint 2 lowering
springs and the weight delete); **$50 a callout won, $80 to win a sprint**
(top five paid), no entry fees; **new street locals** (new names and cars,
not class 1's regulars); first-time cards for all four groups (drag race
days, circuit races, the team, nitrous); **existing saves get cards only for
the new kinds** (Hot Lap, Feature, Test & Tune, Shootout, Grudge Night, the
handicap start). Rerun points: unanswered, left as built (a rerun scores no
racing points).
(The plan as first written:)
The owner didn't answer the rerun-points question with "go ahead with
build 4": a rerun keeps scoring no racing points (my pick) until they say.
- **The street start** (a new game's first chapter, before the strip and
  circuit careers): four events at night on the street.
  - Two **street drag nights** (Friday, 1/8 mile on the street): list
    nights of 3, then 4 callouts, slowest first, lose at most one; class
    1's slowest regulars at their first builds (no new rival builds: the
    snapshot stays identical); small stakes.
  - Two **night street sprints** (Saturday night): 2 laps of Bayview
    Airfield, then the Downtown Grand Prix, a handicap start against five
    of Club's slowest regulars at their first pace; you drive (3D) or
    Danny does; small purses.
  - Finishing them opens both careers (question 2); Ray's texts lead the
    way; Career shows a "The street" card in place of the classes until
    then; the street spots, practice and open races stay as they are.
- **First-time cards:** a short card, once per save, the first time you
  meet a mechanic (question 4): what it is in two or three lines and a
  link to its Guide topic.
- **Old saves:** question 3.

## Build 3 design outline (the drag start; after Build 2)
- `ladder.js` builds the drag events (5 sections x Heads-Up, Bracket,
  No-Prep, Street; `DR.SECTIONS` = 5 in the gates and texts). New event
  kinds: **Test & Tune** (three passes to beat a target time: the
  section's regulars'), **Grudge Night** (a card of heads-up single races,
  1/8 mile, lose at most one: like Street, at the strip), **Shootout** (one
  time trial pairs you with the regular nearest your time, best of three,
  heads-up, no breakout rule).
- Class 1: 3 sections x [Test & Tune, Grudge Night, Shootout, Street],
  then the King event. Class 2: [Shootout or Grudge, a gentle Bracket (8
  cars, one time trial, 3 rounds, the dial-in explained), No-Prep (8 cars,
  3 rounds), Street]. Classes 3-6 as now (16 cars).
- Rerun at once for the entry fee (drag): the weekly window lifted for a
  lost event.
- Rivals' builds unchanged (the snapshot stays identical); class 1-2
  fields from the same regulars; old saves mapped like the circuit's.

## Questions for the owner (Dec 3 morning)
1. **Normal circuit race length:** (a) 2-3 min (Recommended); (b) 3-4 min;
   (c) other.
2. **How to make them short:** (a) fewer laps on the tracks we have (2
   laps of the street circuits, 1-2 of Pixel); (b) also a new short Club
   layout of Pixel Raceway for 3-lap races (Recommended: Pixel sprints
   otherwise become 1-2 laps); (c) other.
3. **Feature races (7-9 min):** (a) the Championship plus about one per
   section (Recommended); (b) the Championship only; (c) a few per class,
   somewhere else. **Their pay:** (a) about 1.5x per minute of a short
   race (Recommended, GT7); (b) the same per minute; (c) more.
4. **Endurance:** length stays. (a) one or two per class, from class 2
   (Recommended); (b) from class 3; (c) as now, 5 a class.
5. **Qualifying:** (a) none in normal races, the grid by your car against
   the field, qualifying kept for the Championship (Recommended); (b) start
   at the back (GT7); (c) pick your grid slot, further back pays more
   (Forza); (d) keep as now.
6. **Drag class 1:** (a) street and test-and-tune events only: Test &
   Tune, Grudge Night, Shootout, Street (Recommended); (b) keep the four
   themes with smaller fields; (c) other.
7. **Brackets:** (a) a gentle first bracket in class 2, full brackets from
   class 3 (Recommended); (b) only as their own path to the Bracket King;
   (c) as now.
8. **Heads-up ladders with qualifying:** (a) from class 3 (about 12 s
   cars) (Recommended); (b) from class 4; (c) as now.
9. **Spec races:** (a) from class 2 (Recommended); (b) from class 1 with
   the rental only, own car later; (c) as now.
10. **Smaller early fields** (8 cars, 3 rounds, one time trial in classes
    1-2): yes (Recommended) / no.
11. **Class 1 sections:** (a) 3 sections (Recommended); (b) 5 as now.
12. **Retries:** (a) retry at once for the entry fee (Recommended); (b)
    weekly as now.
13. **A shared street start for both careers** (idea 8): yes / no / later.
14. **First-time cards** for new mechanics (idea 7): yes (Recommended) /
    no.
15. **Old saves:** (a) progress mapped onto the new layout where it fits,
    classes past class 1 kept (Recommended); (b) careers reset (cars,
    parts, money kept).
16. **Not reached** (see below): want me to get these another way (you
    paste them), or skip them?

## Not reached (Dec 2)
- The Real Racing 3 fan wiki (rr3.fandom.com: 403 to a plain download):
  its event lap counts are from the search tool's summary only.
- The Gran Turismo fan wiki (gran-turismo.fandom.com: 403) and GTPlanet
  pages (403 earlier): GT7's early event lap counts not found; the money
  figures are from GTPlanet via search summaries.
- NOPI Street Car Challenge class page (404).

## Sources
- GameAnalytics benchmarks 2025 / 2026 (via gamedevreports.substack.com,
  investgame.net PDF): session lengths.
- rr3.fandom.com (event lists, via search); ea.com Real Racing 3 news
  ("upcoming career changes", 2017): endurance series and 10-lap series.
- gamesradar.com, "Gran Turismo 7's unconventional design..." (Edge).
- gtplanet.net/gt7-easiest-money-20220308 and its forum (money per hour,
  via search summaries).
- forza.net Builders Cup / preview; dotesports.com; reviews (Challenge
  the Grid, no qualifying).
- blog.playstation.com, "How Project Cars 3's career mode..."; pcgamer.com,
  "Project CARS 3 check-in".
- unity.com, first-time user experience tips; nerdyteachers.com PICO-8
  game design 106; gamedeveloper.com, "How onboarding should be applied
  to tutorials" (Bycer).
- en.wikipedia.org, CSR Racing; imore.com CSR2 guide.
- nhra.com, "Ready to drag race? Here's how to get started" (2019);
  gainesvilleraceway.com, "How to drag race".
- en.wikipedia.org, Bracket racing; Drag racing.
- dragzine.com, "Understanding Class Racing: Stock Eliminator"; NHRA
  rulebook (indexes).
- psmcdr.com/rules (Pure Stock Muscle Car Drag Race).
- racer.com, "How to start racing SCCA Time Trials"; scca.com autocross
  levels; hybrid-racing.com, "So you wanna go racing"; hagerty.com
  "Avoidable Contact #145" (via search summaries).
