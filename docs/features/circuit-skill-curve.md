# Circuit rivals get tougher as the career goes on (Dec 12: research and plan; no code)

## Status
Built Dec 12 (answers below), tested, shipped to the tester.

## The owner's words (Dec 9)
"I'd like to scale opponent driver skill with career progression in circuit
racing. Let's keep Easy, Medium and Hard, but let's have it start a bit
lower skill level wise, and move up to where it is now."

## How it works today (measured Dec 12, scratchpad `skill/curve.js`)
**Within a class, rivals already get quicker race by race:**
- the field starts 5 s off the class's pace and closes to 0.3 s by the
  Championship (`CLD.GAP`);
- the drivers' skills step up as well (`CLD.STEP`);
- each class's drivers are better than the last (`ai` bands: Club 30-55 up
  to Unlimited 72-95).
- On top of that, Easy / Normal / Hard scale every rival in races you drive
  (`T.DIFF`: x1.02 / x0.99 / x0.97).

**How far off a perfect lap you must drive to match the quickest rival,**
in a car right at the class's limit (each class's Sprint at Pixel Raceway,
round 1, then its Championship; 0% = a perfect lap):

| Class | Round 1 (Easy / Normal / Hard) | Championship (Easy / Normal / Hard) |
| --- | --- | --- |
| Club | 10.7 / 7.4 / 5.3% | 4.2 / 1.1 / -0.9% |
| Touring | 10.4 / 7.2 / 5.1% | 4.1 / 1.0 / -1.0% |
| Sport | 11.1 / 7.9 / 5.7% | 4.0 / 0.9 / -1.2% |
| GT | 10.1 / 6.8 / 4.7% | 2.9 / -0.1 / -2.2% |
| GT Pro | 10.2 / 7.0 / 4.8% | 2.8 / -0.2 / -2.3% |
| Unlimited | 9.2 / 6.0 / 3.9% | 2.8 / -0.2 / -2.2% |

(Below 0%: only a car better than the class limit can match them.)

**What it shows:** a sawtooth. Every class, the first one included, starts
at about the same level and climbs to the same near-perfect level by its
Championship.
- **The Club Championship on Normal needs a lap about 1% off perfect** to
  match its quickest rival, the same as the Unlimited Championship.
- **Our one data point from a phone:** the owner's own drive was 6% off a
  perfect lap, "good driving" (difficulty.md).
- So from Club round 2 onward a good phone driver can't match the quickest
  rival on Normal. Wins there come from the handicap start, the short races
  and the rivals' mistakes.
- The career doesn't get harder overall; each class just repeats the same
  climb.

## Research: how other games handle it
- **New Star GP** (PC Gamer, 2024): the clearest match. Its career runs
  through the decades, and the AI's performance rises era by era, drawn as a
  difficulty curve on purpose; its adaptive part also gets less forgiving in
  later decades.
- **F1 25:** "Adaptive AI" in career mode moves the rivals' strength up or
  down with how you perform. Guides and players often turn it off as
  unpredictable and set the 0-110 level by hand, raising it as their car
  improves.
- **Gran Turismo 7:** its Easy / Normal / Hard only set the rivals' speed,
  and don't change with career progress. The career gates by licences and
  performance limits instead.
- **Need for Speed Underground 2:** reviewers found the career easy and
  noted rivals slowing down when they lead (rubber banding). Our difficulty
  research (difficulty.md) found players dislike rubber banding; it stays
  out.
- **Pure** (Black Rock, Gamasutra 2009): rivals' skills sit in bands, and
  keeping a race close is done by design, not by cheating speed.

## The plan (proposed)
**A career ramp on top of Easy / Normal / Hard,** in races you drive (and
races you watch in 3D, which use your difficulty):
- **The early classes' rivals a little slower, by class, easing back to
  today's level.**
- **Normal, the quickest rival at the Championship would need:**
  - Club about 4% off a perfect lap (Club rivals ~3% slower);
  - Touring about 3% (~2% slower);
  - Sport about 2% (~1% slower);
  - GT about 1% (~0.5% slower);
  - GT Pro and Unlimited exactly as today.
- **The sawtooth inside each class stays** (each class starts easier than
  it ends, and rounds still get harder), so the career gets harder overall.
- **Easy and Hard move by the same amounts:** Club on Easy is gentler than
  today, Club on Hard about today's Normal.

**Where it shows (fully wired in):**
- the rivals' pace when you enter a race (`T.enter`, alongside the
  difficulty factor);
- the entry screen's "where you stand" (`T.fieldPace`);
- the Hot Lap's target (`T.hotTarget`);
- the Settings line and the Guide's difficulty topic (one line: "rivals get
  tougher as you move up the classes").

**Unchanged:**
- races your hired drivers run (their pay and odds stay as tuned);
- the drag side;
- prizes;
- the race model's rosters (the same regulars, same cars, same skills on
  paper);
- old saves (nothing to change: it's worked out per race).

**Left out (ask if wanted):**
- **Adaptive rivals** (F1-style, following your laps): unpredictable,
  and players turn it off.
- **Rubber banding.**
- **Lower pay for the easier early races.**

## Owner's answers (Dec 12)
- **Club starts about 4% off a perfect lap** (Championship, Normal): Club
  rivals ~3% slower.
- **Today's level by GT Pro:** Club 3%, Touring 2%, Sport 1%, GT 0.5%
  slower rivals; GT Pro and Unlimited as today.
- **By class** (a Club race is always Club-easy).

## Questions for the owner (answered)
1. **How much easier should Club start (on Normal, Championship target)?**
   About 4% off a perfect lap (rivals ~3% slower; recommended), 3%
   (~2% slower), or 5% (~4% slower)?
2. **Where should it reach today's level?** By GT Pro (recommended: the last
   two classes as today), by GT, or only at Unlimited?
3. **By class, or by how far you've got?**
   - **By class (recommended):** a Club race is always Club-easy, even when
     you go back to it.
   - **By progress:** once you reach GT, every race is at today's level.

## Build notes (Dec 12)
- **The factor:** `team.js` `T.CURVE` (`club`/`D` 1.03, `touring`/`C` 1.02,
  `sport`/`B` 1.01, `gt`/`A` 1.005; GT Pro, Unlimited and the King 1) and
  `T.curveK(cls)`; the career's classes and the open races' share it.
- **Where it's applied:**
  - `T.enter`, races you drive or watch: `dk` = the difficulty's k x the
    class's factor;
  - `T.fieldPace`, the entry screen's "where you stand";
  - `T.hotTarget`, now `(cls, inst, ev, you)`: yours includes the
    difficulty and the ramp, a hired driver's neither.
- **A bug fixed on the way:** the entry screen asked for the Hot Lap
  target with factor 1 for You on Normal. Normal's factor has been 0.99
  since Dec 2, so the target shown was about 1% slower than the race's.
- **The street start's races are unchanged:** `streetstart.js` fits its
  rivals through `T.fieldPace` with the same class (`club`), so the factor
  cancels.
- **Texts:** the Settings line ("The rivals get tougher as you move up the
  classes"), the Guide's difficulty paragraph and the glossary.
- **Measured after** (class-limit car, Normal, the quickest rival in the
  Championship): Club 4.1% off a perfect lap (was 1.1), Touring 3.0 (1.0),
  Sport 1.9 (0.9), GT 0.4 (-0.1); GT Pro and Unlimited unchanged.
- **Test:** `circuit/c4a.js`:
  - the factor for every class id;
  - the Hot Lap target, you / hired = difficulty x 1.03;
  - the same seeded race with the ramp on and off: Club Hot Lap x1.0300,
    open Club x1.029, Touring x1.024, GT Pro and Unlimited identical;
  - a hired Hot Lap unchanged.
  Quick run clean (52); rivals snapshot identical.

## Follow-up (Dec 12, after the ship)
- The full run (round 2 of the parts check) caught `tools/tests/circuit/hot.js`
  still working out the hired Hot Lap target without the class ramp
  (`k = 1 / diff.k`): the game was right, the test was stale (it's a 3D test,
  so only in `run_all.sh`, and this ship ran the quick suite). The test now
  uses `1 / (diff.k * T.curveK(cls))` and passes.
