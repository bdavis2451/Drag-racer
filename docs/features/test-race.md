# Test race: a 3D race that counts for nothing

**Status (Dec 15): built and tested; ships with the full run.** Owner's
picks: the button on the title screen and on the circuit track screen (next
to Drive a lap); the track, the cars on the grid (6, 10 or 12) and the laps
(1 to 5) picked each time.

Owner (Dec 15): "Please also look into making a test race button which will
just let me jump right into a test race that counts for nothing"

## What's there now
- **Drive a lap ▶** (circuit track screen, `circuitui.js`) opens the 3D test
  drive (`DR.Drive.open`): you alone, laps against your best. No rivals.
- **A 3D race** needs a race entry: `DR.Team.enter(...)` (team.js) builds the
  field and every rival's planned laps, then `DR.Drive.race(r)` plays it.
  The entry is a career race: it charges the fee and wages, checks the class,
  the car and the driver, files the race in the save, takes the distance off
  your tires and saves. At the end `T.selfResult` and `T.report` pay the purse,
  move the career on, write the history and roll the calendar.
- In a race your laps are not kept as driven bests (only Drive a lap keeps
  them), so the 3D race itself writes nothing; it's all the entry and the
  report.

## The plan (smallest version)
1. **A Test race button** (where: the owner's pick) that starts a 3D race
   right away in the car you have picked.
2. **The field** built the way a career race builds it (same rivals, same
   handicap start, rivals at your Settings difficulty), matched to your car's
   class from its circuit rating, so it's a fair fight in any car.
3. **Counts for nothing:** no fee or wages, no purse, no tire wear, nothing in
   the race list or the history, no career, calendar, licence or unlock
   change, no driven-best laps, no save. Your own car, parts and tune.
4. **The results box** says "Test race: nothing counted", with **Again** (a new
   field, same track) and **Done**.
5. Everything else as in a career race: rewind, the dash, mirrors, the voxel
   cars, the frame-rate readout, the far-car switch.

Not in it: drag racing (drag already has test passes), endurance and pit
stops, Hot Laps, team races, nitrous unless the car's class opens it (the
same rule as the career).

## Where it lives in the code
- `team.js`: `T.enter` gets a `test` option: build the field, skip the
  checks, the charge, the race list, the tires and the save; the race is
  marked `test`.
- `drive3d.js`: a `test` race sends no result and no report; its own results
  box (Again / Done).
- The button: on the screen(s) the owner picks.
- Guide: one line under Drivable races. Tests: a new drive test (the save
  unchanged after a test race, money and tires the same).

Saves: nothing new stored. Rivals' snapshot: unchanged (the career's rivals
aren't touched).

## Owner's answers (Dec 15)
- Where: **the title screen** (the first screen) **and the circuit track
  screen** (next to Drive a lap ▶, starting on that track). Not the garage.
- Track: **picked each time** (a row of the five).
- Cars on the grid: **picked each time: 6, 10 or 12.**
- Laps: **picked each time: 1 to 5** (it starts on the Sprint count: 2,
  Route 99 1).

## Build notes
- `team.js`: `T.enter` takes `test` (skips the checks, the charge, the race
  list, the tires and the save; the race is `id: 'test'`, `test: true`,
  `testInst`), `rivals` (the AI count) and `laps`; career calls are
  unchanged (`rivals` and `laps` unset). `T.testCar` (the circuit set on,
  the plate in, as a copy), `T.testClass` (the class of the car's circuit
  rating), `T.testRace(inst, track, cars, laps)` calls the raw `T.enter`
  (the calendar, ladder, endurance and wheel-set wrappers are about career
  races).
- `drive3d.js`: `D.testRace(inst, track)`: the pick box (buttons first, so
  they show on a phone without scrolling; the picks remembered for the
  session, not saved). `D.race` drives `r.testInst`; `submit` sends nothing;
  `close` skips `T.report`; the menu says TEST RACE and Exit (no retire
  question); the results box: "Test race: nothing counted", Done and Again
  (a new field, same picks).
- Buttons: `screens.js` (title, when a career is started) and
  `circuitui.js` (the test lap controls). Guide: a paragraph after Drive a lap.
- A dragster or Pro Mod: "they can't race a circuit".
- Test: `tools/tests/drive/web81_testrace.js` (in the full run): the title
  button and box, a 10-car 1-lap airfield race to the flag on the autopilot,
  the results, Again, Exit, the circuit screen's button on its track, the
  sizes 6/10/12, a dragster refused; the save (money, races, history, tires,
  the clock, the stored save) identical before and after.

## The autopilot (owner, Dec 19, via the Duet chat)
"Add an autopilot option to Test race, so the player's car drives itself the
whole race using the game's existing autopilot ... a phone heat test can run
a full race with the whole field, no one at the controls."
- The pick box has a Driver row: **You** (as before) or **Autopilot**
  (remembered for the session like the other picks; Again keeps it).
- Autopilot: `race.auto`; `drive3d.js start()` `autoOn()` (the race's flag or
  the tests' `D.debugAuto`) feeds `D.autopilot` every physics step, holds the
  launch zone on the grid (a clean start), shifts with the automatic box
  whatever Settings say; the dash's aid line says AUTOPILOT. Nothing else
  changes: the field, the laps, the results box (nothing counted).
- Test: `tools/tests/drive/web86_testauto.js` (in the full run): a 12-car
  race at Pixel Raceway with no input to the flag, AUTOPILOT on the dash,
  Again still on the autopilot; Driver: You makes no progress with no input.
