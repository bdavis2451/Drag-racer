# The racing line, readable

Status: **shipped Dec 2: the line starts at your car's nose.** The other
fixes were offered and parked (see below).

Owner (Dec 1): "our racing line needs some work. It changes color right
under the vehicle and is hard to follow."

## What's wrong (screenshots, scratchpad drv/web41.js, shots/line/)
- The line is a 0.7 m ribbon 4 cm above the road. From the chase camera
  (close and low) at 240 px tall, the line further than ~20-30 m ahead is
  a sliver one pixel wide: at 105 mph, 1.5 s before the first corner's
  braking point, the red braking zone ahead can't be seen.
- What you do see is the stretch between the camera and the car: the
  line under and behind your car. That's where the colours change, as you
  reach them: **the colour change happens under the car**.
- The colours near the car are worked out from your speed for every point
  ahead separately (`drive3d.js` `recolorLine`): the closer a point, the
  harder the braking it asks for, so in a corner at about the right speed
  the stretch just ahead flips between green and red. Behind the car the
  line goes back to the ideal lap's colours.

## Research: how others draw it
- **F1 games** (EA accessibility pages, F1 24/25): off / braking zones
  only / full; 2D or 3D; colours change with your speed (green to red);
  "Hi-Vis" (less see-through) and colour-blind options. F1Laps telemetry
  (F1 25): 42% of players run the full line, 41% corners only, 17% off.
- **Forza:** chevrons (arrows) along the line; green where you can keep
  your speed, yellow to slow, red to brake; full or braking-only. Guides
  note the red is conservative (you can brake a little later).
- **Gran Turismo 7:** a dotted driving line, plus a separate **Braking
  Indicator**: "a marker indicating when you should start braking will be
  displayed on the track". On in the Beginner and Intermediate presets.

## What we could do (for the owner to choose)
1. Start the line at your car's nose: nothing under or behind the car.
2. Make it readable ahead: wider, drawn over the road so it never sinks
   into it in the distance (perhaps chevrons, Forza style).
3. Colours fixed to the track: red starts where you need to start braking
   at your speed now, yellow just before it, green from the slowest point
   of the corner; they move smoothly as your speed changes, no flicker.
4. A brake marker (GT7 style): a board by the road at your braking point.

Where: `drive3d.js` (`lineMesh`, `recolorLine`; a marker mesh). Saves:
nothing, or one setting for the marker. Rivals: nothing.

## Owner's answers (Dec 2)
Picked item 1 only. Shown screenshots of the result (the line ahead is a
few pixels wide from the chase camera once nothing under or behind the car
is drawn) next to item 2 (a line about twice as wide, drawn over the road)
and asked again: "Nose only, as picked". Items 2-4 and a higher chase
camera are parked in the backlog.

## Build notes (Dec 2)
- `drive3d.js` `hideNear()`: every frame, the segments of the shown line
  (full, or braking and turns) from 40 m behind the car to its nose (half
  the car's length + 0.5 m) are folded to a point; they're put back once
  the car has moved on (or rewound back past them). Switching line modes:
  the other mesh catches up on its next frame.
- Guide (Driving yourself): "the racing line on the road, from your car's
  nose on".
- Tests (scratchpad drv/): web44 (test drives at Pixel Raceway and Canyon
  Run, both line modes, rewind, cockpit: every hidden segment folded, none
  stray), web41/42 (frames through the first corner, before and after),
  web3, web11, web12c, web30, web32 (drives, races, entry flows), rival
  snapshot identical.

## Sources
- ea.com/able/resources/f1-24, f1-25 (racing line options)
- f1laps.com/f1-25/assists/ (racing line use)
- ludo.guide Forza racing line pages; racinggames.gg "Ditch the training
  wheels" (Forza Motorsport braking line)
- gran-turismo.com/us/gt7/manual/drivingoption/03 (Braking Indicator,
  quoted in search results; the page itself loads by script)
