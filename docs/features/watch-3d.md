# Watch your hired driver race in 3D (option B)

Status: **approved (Dec 8): build it, with 8x in place of 16x** (owner: "lets remove our 16x option in favor of an 8x and lets make sure our top down representation communicates that well as well": the 3D speeds are 1x / 4x / 8x, the endurance co-driver's too, and the 2D track view's fast-forward becomes 8x, its speed shown plainly).

## The owner's words (Dec 8)
"when you have downtime here, can you look into and tell me how easy it may
be to add the option to watch your circuit driver run the race in 3d?" Then,
of the two ways: "lets start planning B": your driver on the autopilot,
like the endurance co-driver; the 3D race decides the result.

## What the game does now
- **A hired driver's race** is planned lap by lap when you enter it
  (`team.js` `T.enter`: each car's pace from its driver's ratings, lap-time
  scatter, mistakes, the start, cold and worn tires, passing), then plays in
  game time: the 2D track map and order (`circuitui.js` `watchView`), or you
  do something else and it pays when it ends.
- **A race you drive** is the same field, but it happens in 3D
  (`drive3d.js` `D.race`): the rivals run their planned pace on the
  autopilot (their planned mistakes too), you drive, and **the 3D race is the
  result** (`T.selfResult`). Leaving early is a DNF.
- **The endurance co-driver** already drives your car on the autopilot at
  their planned pace (`coOf`: the car scaled to their lap), with **1x / 4x /
  16x** and **skip ahead** (the physics runs fast, so the 3D race still
  decides).
So option B is mostly the co-driver's stint for a whole race: your car on the
autopilot at your driver's pace, everything else as a race you drive.

## Research: Gran Turismo 4's B-Spec (2004)
The era's version of this: you manage, a CPU driver drives, the race plays in
3D. Your only inputs are commands: **Pace (1-5), Overtake, Pit in**; the
driver earns **B-Spec points** that raise their skill; a **3x speed** race
monitor. Pushing them too hard (a heat gauge) makes them ragged: mistakes, a
spin. ([Gran Turismo 4, Wikipedia](https://en.wikipedia.org/wiki/Gran_Turismo_4),
[GT6 manual: B-Spec](https://www.gran-turismo.com/us/gt6/manual/howtorace/bspec.html),
[GTPlanet: B-Spec guide](https://www.gtplanet.net/forum/threads/thehardwares-ultimate-b-spec-guide-unofficial.137714/))

## The plan (draft)
1. **Where it starts:** the race entry screen, with your hired driver picked:
   **Watch in 3D** (the race happens now, in 3D, and decides the result) or
   as today (it runs in the background on the plan). Question 1.
2. **Your driver drives:** the autopilot at their planned pace (as the
   co-driver), their scatter lap to lap, and their mistakes by their error
   rating (a lock-up, running wide, a half-spin), the rivals as in a race you
   drive. Tuned so a watched race finishes where the plan would, on average
   (so watching doesn't pay more or less).
3. **Watching:** the chase camera on your car, the bonnet and TV cameras as
   now, the order and gaps, **1x / 4x / 16x**, and **Skip to the flag** (the
   race runs on fast; still the 3D race).
4. **Leaving mid-race:** Question 2.
5. **Commands (B-Spec style), optional:** **Push / Normal / Save it**: push
   is quicker with more mistakes and tire wear, save it slower and cleaner.
   Question 3.
6. **Which races:** every race a hired driver can run: Sprint, Night,
   Feature, Championship rounds, the Night Series, team races (all your cars
   on the autopilot), endurance (both stints: the co-driver mode already),
   the Circuit King; a Hot Lap is one lap alone.
7. **Rivals' difficulty:** question 4.
8. **Fully wired:** pay, points, wear, damage, the driver's experience and
   form as now; the results screen says "Watched in 3D"; the Guide.
9. **Left out:** following another car's camera (later if wanted), pit
   strategy calls beyond what endurance has, weather.

## Owner's answers (Dec 8)
1. **A Watch in 3D choice at the entry** (the 3D race decides; without it the
   race runs in the background on the plan, as now).
2. **Leaving mid-race skips to the flag** (the 3D race runs to the end fast).
3. **Commands in the first build:** Push / Normal / Save it.
4. **The rivals at your Settings difficulty**, with its pay (as when you
   drive).

### The plan with the answers
- **Commands:** three buttons on the watch screen. **Push:** about 1% quicker
  a lap, twice the mistakes, a bit more tire wear; **Normal:** the plan's
  pace; **Save it:** about 1% slower, half the mistakes, less wear. A
  better driver loses less to Push (their error rating sets the risk). The
  numbers get tuned so Normal matches the plan on average.
- **Difficulty:** a watched race uses your Settings difficulty for the
  rivals and its pay, like a race you drive; the entry screen says so next
  to the Watch in 3D choice.

## Questions (for the owner)
1. How it starts: a **Watch in 3D** choice at the entry (the 3D race decides;
   without it the race runs on the plan as now), or every hired race in 3D?
2. Leaving mid-race: **skip to the flag** (the 3D race runs to the end fast),
   the plan finishes it from where it stands, or a DNF (as when you drive)?
3. B-Spec commands (Push / Normal / Save it): in the first build, later, or
   not at all?
4. Rivals in a watched race: Normal always (it's your driver's race; pay as
   now), or the difficulty you picked in Settings (with its pay)?
