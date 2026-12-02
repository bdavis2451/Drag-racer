# Difficulty in the races you drive

Status: **built Dec 2** (all four items), tested, shipped to the tester.
Owner (Dec 2): the Night Series title prize stays as it is (not scaled).

Owner (Dec 1, playing 4a): "the career feels a bit difficult. What do
similar games run for difficulty? What percentage off the ideal, what's
the chance of mistakes, etc. do some deep research." Their race: a 10-car
race at Pixel Raceway in an AE86 (ideal lap 1:49.49); their best lap
1:56.01, P3. The two winners were in an S2000 and an Integra Type R,
best laps 1:53.9-1:54.1.

## How our rivals are paced now (measured, scratchpad drv/web40.js)
A rival's pace comes from the race model (`team.js` `T.enter`): its car
is picked near the class limit (the floor plus 0.2 s up to the class's
spread), its driver's skills (30-55 in the Club Cup, up to 72-95 in
Unlimited) make it slower than the car's ideal lap, and each lap it may
make a mistake (0.8-3.5 s). In a race you drive (`drive3d.js`), each
rival runs **its median planned lap every lap**: none of the planned
mistakes happen.

25 races per class at Pixel Raceway, rivals' median laps against the
class limit (a car at the limit driven perfectly):

| class | fastest rival | middle | slowest | mistakes in the model |
|---|---|---|---|---|
| Club Cup (1:45 limit) | +5.2% | +8.8% | +11.4% | 10% of laps |
| Sport Series (1:37) | +4.8% | +7.6% | +10.1% | 12% |
| GT Challenge (1:31) | +3.6% | +5.7% | +8.7% | 9% |
| Supercar Trophy (1:25) | +2.9% | +5.8% | +7.8% | 4% |
| Unlimited GP | no limit: rivals' cars are the quickest | | | 4% |

So with a car right at the class limit you match the fastest Club Cup
rival at about 5% off your car's ideal lap; the middle of the field at
9%. **The owner's race:** 6.0% off the AE86's ideal is good driving; the
AE86 is 4.5 s (4.3%) slower than the Club Cup's quickest cars, so
matching the two leaders needed 4% off ideal in that car. Most of that
race's gap was the car, not the rivals' pace.

## Research: what other games run
**F1 25** (Codemasters). Difficulty 0-110. F1Laps publishes the AI's lap
time at every level per track (benchmark runs in the game):

| level | Bahrain | Silverstone | Monaco | Spa |
|---|---|---|---|---|
| 110 | 1:28.88 | 1:27.11 | 1:12.38 | 1:44.24 |
| 100 | +1.9% | +2.1% | +1.8% | +2.2% |
| 90 | +2.8% | +3.2% | +3.2% | +3.2% |
| 79 (players' average) | +3.8% | +4.0% | +4.3% | +4.2% |
| 70 | +4.7% | +4.9% | +5.1% | +5.2% |
| 50 | +7.8% | +8.0% | +8.0% | +8.2% |
| 0 | +15.5% | +15.9% | +15.1% | +16.2% |

One level is about 0.13% of a lap (~0.12 s); the whole range ~16%. The
level players actually run averages 79 (per track 76-83). Over 2,644
weekends at one setting players qualified P5.7 on average and finished
P4.2: people set the AI so they **fight for the podium, not win every
race**. F1Laps picks a level from your own time-trial lap.

**rFactor / Automobilista talent files.** Speed 0-100 sets how close a
driver gets to the AI's best: 100 = 100%, 0 = 90% (a 10% band). Composure
sets how often a driver makes "intentional" mistakes (running wide, a
missed braking point), switched on by "AI Mistakes" 0 (none) to 1
("sometimes"). The "AI Limiter" makes drivers alternate good and bad
stretches. AMS2 has an "AI mistakes" multiplier; players report 2-3 small
mistakes a race even at 5x.

**Gran Turismo 7.** Easy / Normal / Hard change only the rivals' speed,
single-player races only. A separate "Boost" (catch-up) option in custom
races speeds up cars that fall behind. Prize money: sources disagree.

**Forza Motorsport (2023).** Drivatar difficulty 1-8: each step brakes,
corners and accelerates more precisely. A payout bonus up to about +50%
at the top (paid only for a top-3 finish). You also pick your grid slot:
further back pays more. Forza Motorsport 7 (player-reported): +20% at
Above Average up to +100% at Unbeatable. Forza Horizon: 8 levels, New
Racer to Unbeatable.

**Pure** (Black Rock, GDC Europe / Gamasutra 2009). Rejected rubber
banding ("superhumanly fast or brain dead slow" rivals; a race decided by
the last stretch). Each AI has skills 0-1 (normal difficulty 0.4-0.6) and
a race script keeps groups of rivals near the player; rivals are more
forgiving of the player's mistakes late in the race.

**GRID (2019).** A "race choreographer" adds human-like errors to the AI.

**What a pass looks like in Gran Turismo's licence tests:** bronze is
3-10% slower than gold (most tests 7-10%).

**Rubber banding** (rivals slow down when ahead, speed up behind): arcade
racers use it; sim racers and players dislike it (Pure's talk,
reviews of Hotshot Racing, Star Wars racers).

Not found: a source on touch-screen pace. The owner's 6.0% off ideal on
a phone is our only data point.

## What we could do (for the owner to choose)
1. **A rival pace setting** for races you drive: Easy / Normal / Hard,
   GT7 style. Normal = today. Proposed sizes, from the F1 data: Easy,
   rivals 4% slower (about 30 F1 levels); Hard, rivals 2.5% quicker (the
   Club Cup's fastest rival then runs ~2.5% off a perfect lap).
2. **Rivals make their mistakes** in races you drive: the mistakes the
   race model already gives them (10% of laps in the Club Cup), played as
   a lock-up or a run wide that costs the planned time. Then a driven race
   matches a hired driver's race.
3. **Show where your car stands** on the entry screen: "the class's
   quickest cars are 4.5 s a lap quicker than yours".
4. **Harder pays more** (Forza style), or the same pay (GT7).
- Left out unless the owner wants it: catch-up (rubber banding).

Saves: the setting is one new field (default Normal); old saves get
Normal. Rivals' snapshot: the drag rivals don't change; hired drivers'
races don't change (the setting is for races you drive).

## Owner's answers (Dec 2)
All four: **Easy / Normal / Hard**, **rivals make mistakes**, **show where
your car stands**, **harder pays more**. Order: the racing line first,
then car contact, then this.

Sizes and pay (Dec 2): **Easy, rivals 4% slower; Hard, rivals 2.5%
quicker** ("Easy -4%, Hard +2.5% (Recommended)"); **pay: Easy −20%, Hard
+25%** ("Easy -20%, Hard +25% (Recommended)"). Normal stays as it is now.
Hired drivers' races are unchanged; old saves start on Normal.

Where you pick it (Dec 2): **"In Settings"**: one setting for every race
you drive, on the game's Settings screen next to Text size; the entry
screen shows which one is on. Locked once a race starts (the pay and the
rivals' pace are set at entry). (Offered: on the entry screen, recommended;
in Settings.)

## Build notes (Dec 2)
**The setting** (`ui.js` Settings, after Text size): Easy / Normal / Hard,
saved in `G.state.settings.difficulty` (old saves: none = Normal).
`team.js`: `T.DIFF` (k: the rivals' pace factor, pay), `T.diffId()`,
`T.diff()`, `T.diffPay(prize, id)` (rounded to $10), `T.diffTag(r)`.

**Rivals' pace:** `T.enter`, races you drive only (`opts.self`): every AI
entry's `base` (and `base2`, an endurance car's second driver) x k, before
the stop plan, so the whole planned race and the 3D race (which runs each
rival's median planned lap) follow it. Hired races: `dId` null, k = 1,
nothing changes (checked: same seed, same rivals' laps at every setting).
The race keeps the setting it was entered at (`r.diff`), so changing it
mid-race changes nothing.

**Pay:** `T.tick`, `r.self` only: the team prize, the open race's prize
and the career purse (from `G.cupFinish`, the King's cash included) x the
race's own setting's pay. The result line says "(Easy)" / "(Hard)". The
rental damage bill is charged on its own (cspec.js), so it isn't scaled.
**Not scaled: the Night Series title prize** (`seriesRound`): a season
can mix settings round by round. Owner (Dec 2): "leave the season prize as
is".

**Rivals' mistakes:** `T.enter` records each entry's planned mistakes
(`e.mk`: [lap, seconds]); in a race you drive they're exported on the
field (`x.mk`, AI only). `drive3d.js`: at each lap crossing a rival gets
that lap's mistake (`mistakeFor`: a spot 10-75% into the lap, measured
from where it crossed the line: `sAlong` doesn't start at the line);
there it waits for a braking zone (the speed plan 30 m ahead under 85%)
or 400 m, then runs at half pace. The time lost is measured (its speed
against its clean lap's speed there, `ap.prof` x its lap pace) and it
picks up when that, plus an estimate of what getting back up to speed
costs ((vref-v)^2 / 2a vref, a from power x pk and drag, x MK_KR 1.15),
makes the planned time (15 s at most). In rewind snapshots.
Calibration (scratchpad drv/t61.js: one car, a mistake 0.8-3.5 s at 7
spots, lap lost / planned): mean 0.93-1.04 (pip 55 hp, fox 225 hp, lambo
770 hp; Pixel and Downtown), p10-p90 about 0.6-1.4 (widest for the 55 hp
car). The first version (half pace for a fixed time) gave 0.04-2.46: a
mistake in a braking zone cost nothing, one before a slow corner over
double.

**Where you stand** (`circuitui.js` entry screen, when You is picked):
`T.fieldPace(cls, car, track, field, ev)`: the rivals' race pace here at
the current setting, worked out as `T.enter` does: the event's known
field (`CLD.field(ev)`: career events, the King), or for open, team and
series races the class's range (its quickest car with its best driver,
its slowest with its weakest). Shown against your car's ideal lap here
and your best driven lap (`DR.Drive.bestDriven`). The car: your own, the
rental (`CLD.rentInst`), your own spec car as it races (`specRaceCar`),
or in a team race the car You drives. One rival (the King): "your rival
runs ...". Prizes on the entry screen show at your setting, "(Easy)" /
"(Hard)", only when You is picked.

**Guide:** Settings topic (Difficulty), the drive-it-yourself topic
(rivals' mistakes, where you stand), glossary "Difficulty".

**Tested:** entry screen for an open race, a sprint, a spec rental, an
endurance race, the GT Pro Championship, the King, a Night Series round
and a team race, at Easy / Normal / Hard, You picked and not (drv/web50,
51); Settings saves and survives a reload (web52); planning and pay
(web53: rivals x1.04 / x0.975, mistakes recorded, hired races unchanged,
a win pays $1,600 / $2,000 / $2,500 with "(Easy)"/"(Hard)"); a driven
race with mistakes played (web54); rivals' snapshot identical.

## Retuned (Dec 2, career rework Build 1)
Short 2-lap races from a handicap start changed how winnable a race is;
the owner's target (career-rework.md, answer 5a): on Normal a good drive
(about 5% off the car's ideal lap, in a car at its class's limit) wins
about half the time, Easy most of the time, Hard takes a very good drive.
Measured in 3D and retuned: `T.DIFF` k Easy 1.02 (was 1.04), Normal 0.99
(was 1), Hard 0.97 (was 0.975); pay unchanged (0.8 / 1 / 1.25). Results
and method: career-rework.md, Build 1 notes.

## Sources
- f1laps.com/f1-25/ai-difficulty-calculator/{bahrain,silverstone,monaco,spa}/
  (AI lap time per level), f1laps.com/f1-25/average-difficulty/,
  f1laps.com/f1-25/qualifying-vs-race-ai-difficulty/, f1laps.com/f1-25/assists/
- sites.google.com/site/myvracelog/rfactor/rfactor-hosting-your-own-server/rfactor-ai-compulations
  (rFactor talent files, AI Mistakes, AI Limiter)
- forum.reizastudios.com, Official General AI thread (AMS2 AI mistakes)
- gamedeveloper.com/design/the-pure-advantage-advanced-racing-game-ai
- mcvuk.com, "Black Rock Studio blasts rubber banding"
- samurai-gamers.com, racinggames.gg, attackofthefanboy.com (GT7
  difficulty, quoting the manual)
- gamesradar.com, racinggames.gg, destructoid.com, charlieintel.com
  (Forza Motorsport 2023 difficulty, grid bonus); forums.forza.net
  (Forza Motorsport 7 bonus)
- wccftech.com, realsport101.com (GRID 2019 AI)
- gran-turismo.fandom.com (licence test times)
- Couldn't read: support.forza.net (403), forza.fandom.com (402), the GT7
  online manual (loads by script).
