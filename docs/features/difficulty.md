# Difficulty in the races you drive

Status: **approved Dec 2 (items below); third in line after the racing
line and car contact.** Sizes and pay answered Dec 2. No code yet: built
after 4c ships.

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
