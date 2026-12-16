# The 3D maps: a polish pass

**Status (Dec 15): the owner picked everything (A1-A5 skies and
backgrounds, B6-B8 surfaces, C9-C13 landmarks), shipped in steps:
backgrounds first, then surfaces, then landmarks, each checked on the
owner's phone for speed. Phase A (backgrounds) shipped Dec 16, pushed at
the owner's ask while its full run was still going (the 3D, circuit and
street tests had passed; the full run finished clean after, 82 lines).
Next: the owner checks it and its speed on the phone, then phase B.**

Owner (Dec 15): "do a polish pass on our 3d maps, make backgrounds
especially better and just look at everything and see what we can improve.
See what needs help, etc"

## How the audit was done
A lap of each 3D track on a phone-sized screen (844 x 390, chase camera every
~3-4 s, two cockpit shots), plus a read of the scenery code:
`drive3d.js buildTrack()` (Pixel Raceway) and `drive3dworld.js D.world()`
(the four night street circuits). Contact sheets: scratchpad
`maps/sheet_<track>.png` (not kept in the repo).

## What's there and what needs help

**Pixel Raceway (day).**
- Sky: one flat blue (`0x6fa8e0`), no gradient, no clouds, no sun.
- Horizon: one ring of flat grey hills drawn past the fog; scattered cone trees.
- Ground: a single green; the asphalt a flat grey in two alternating shades;
  red and white kerbs and tyre walls; a gantry, a grandstand with coloured
  specks, a pit building.
- Reads clean but bare: little depth, nothing to look at past the walls.

**Bayview Airfield (night).**
- Dark sky with stars, a low city skyline strip, cones, street lamps.
- The road reads almost white-grey under the light pools: low contrast, and
  the lines get lost.
- Mostly empty dark ground; nothing says "airfield" (no hangars, tower,
  planes or runway lights).

**Route 99 Loop (night).**
- The best of the night set: orange sodium pools, lit tower blocks, a sign
  gantry silhouette.
- Close buildings pop up as plain boxes; the gantry has no signs; no
  overpasses.

**Canyon Run (night).**
- The cliffs are big flat grey slabs with no rock texture.
- Pine silhouettes, a guardrail, a double yellow line, few lamps.
- Nothing beyond the trees: no ridges, no moon.

**Downtown Grand Prix (night).**
- Dense lit towers (good).
- At street level: no storefronts or neon, just a few floating coloured signs.
- The windows are large uniform squares; the rooftops are bare.

**All tracks.**
- Flat untextured asphalt and ground (the voxel cars now out-detail the world).
- A hard horizon line where the ground meets the sky.
- No moon at night; no clouds anywhere.

## Proposals (cheap on a phone: static, merged geometry, small textures, no new lights)
**A. Skies and backgrounds** (the owner's focus)
1. Day: a gradient sky dome (deep blue overhead to a pale haze at the
   horizon) with pixel-art clouds and a sun with a soft glow; the fog
   matched to the haze.
2. Day: layered distant scenery: two or three rings of hills and mountains,
   paler and bluer with distance (snow on the farthest), a forest band
   behind the grass, a small town or water tower on one side.
3. Night: a moon with a halo, a few clouds lit from below by the city, a
   glow over the city on the horizon.
4. Night, per track: the airfield's city across a dark bay; Route 99's
   skyline both sides with hills behind; the canyon's layered moonlit ridges;
   downtown's skyline past the near blocks, rooftops with antennas and red
   blinking aircraft lights.
5. A soft haze band where the ground meets the sky (no hard line).

**B. Surfaces**
6. Asphalt: a fine pixel texture (dither, patches, seams), skid marks into
   the braking zones, crisper lines.
7. Grass (day): mowing stripes; gravel traps on the outside of the big
   corners.
8. Night: the airfield's road toned down so the asphalt and lines read.

**C. Trackside and landmarks**
9. Pixel Raceway: a proper pit building and grandstand roof, advertising
   boards along the straights, marshal posts, a footbridge over the track,
   light towers.
10. Bayview Airfield: hangars, a control tower, parked planes, blue taxiway
    lights, runway numbers, a windsock.
11. Route 99: overpasses, green highway signs on the gantries, concrete
    barriers with reflectors, billboards.
12. Canyon Run: rock strata on the cliffs (colour bands), boulders,
    reflector posts, distant ridges.
13. Downtown: neon storefronts at street level, traffic lights, banners on
    the barriers, rooftop water tanks.

## Owner's picks (Dec 15)
- Backgrounds: all four (the day sky, layered distance, night skies, night
  skylines per track).
- Surfaces: all three (asphalt texture with skid marks, grass stripes and
  gravel, the airfield's road).
- Landmarks: all five tracks.
- Order: backgrounds first (ship, play), then surfaces, then landmarks.

## Also (Dec 15): rivals "bouncing ... rubberbanding kind of"
Measured in a 10-car race on a simulated phone (each car every frame for
20 s):
- the rivals' body pitch and roll: under 1 degree, no rocking;
- their side-to-side movement: ~0.1 m, the same as your car;
- their speed wobble: ~0.3 m/s, the same as your car;
- the "hold its speed" cap behind a slower car: rarely toggles;
- the far-car switch (66 / 22 copy): once per rival;
- no catch-up rule: their pace only varies ~0.6% lap to lap.

Nothing found; waiting on the owner's video.

## Phase A build notes (Dec 15)
- **`www/js/drive3dsky.js`** (new, after drive3dworld.js): `D.skyDay` (Pixel
  Raceway, called from `drive3d.js start()`) and `D.skyNight` (the four
  street circuits, called from `drive3dworld.js D.world()`, which keeps its
  old dome/stars/moon only if the module is missing).
- **The sky moves with the camera** (a group set to the camera's x/z each
  frame, `skyFx.update(dt, cam)` before the render): the dome (radius 3000),
  the sun or the moon, the clouds, the stars, the farthest ridge. So it's
  always inside the far plane (4000) and never comes closer. It's drawn
  first and writes no depth, back to front by `renderOrder` (dome -6, stars
  -5, sun/moon -4, clouds -3, far ridge -2); everything else draws over it.
- **The dome**: a 256 x 256 canvas texture worked out per texel from the
  direction it looks in, dithered (4x4 Bayer) into pixel bands; nearest
  filtering. Day: haze `#cfe0ea` at the horizon (the fog's colour now) to
  `#3470c8` overhead, the sun's glow. Night: the fog colour at the horizon
  (no hard line), the circuit's low and top colours, the city's glow as
  before, the moon's glow.
- **Sun / moon**: 32 x 32 pixel-art discs on billboards. The sun at the
  sunlight's compass bearing, 15 degrees up; the moon over the longest
  straight's direction of travel, 13 degrees up (so it's in view down the
  straight). Lights unchanged.
- **Clouds**: a 4-cloud pixel atlas (lit tops, shaded bellies, flat bases),
  alpha-tested (hard pixel edges), tinted per cloud: day white, warmer near
  the sun; night dark blue, warm toward the city's glow, a moonlit rim.
- **Day distance**: the farthest mountains with snow on the high peaks (part
  of the sky), two rings of hills on the ground (R x 2.5 and R x 3.3, capped
  so they stay inside the far plane), paler with distance, their bases in
  the haze; a forest band round the circuit (two rows, lit and fogged like
  the infield trees) placed past the track's reach at every angle
  (`reach()`: the walls' farthest point per 1/128 of a turn, widened to the
  neighbours, + 110 m); a gap in it for the town: 26 houses with pitched
  roofs, a church with a steeple, a water tower. The old hill ring is off
  when the module is there.
- **Night per track**: a haze band (fog colour, fading up, 70 m) at the
  skyline's foot (R x 2.08; not the canyon); the far ridge (Route 99's
  hills behind the skyline 20-190 m, the canyon's 20-250 m with a moonlit
  edge, low elsewhere); the canyon's two nearer ridges (darker the nearer,
  kept past the track's reach); antennas and red aircraft-warning lights on
  the tallest buildings (downtown's 40, the skylines' 18), two sets blinking
  about 30 times a minute; the airfield's bay (dark water from the field's
  edge to the skyline, toward the city) with each skyline tower's lights as
  a shimmering streak on the water.
- `drive3dworld.js`: `building()` records every building (`blds`, `sky` for
  the skyline) for the rooftop lights and the reflections; `api.sky`.
- Bright night (Settings): the dome is brightened as before.
- **Cost** (measured, a test drive, renderer counts): by day +5 draw calls
  (30 -> 35) and +9k triangles (57k -> 66k: the forest and the town most of
  it); at night +4 to +8 calls (40-43 -> 44-50) and +3-4k triangles.
  Textures: 256 x 256 (the dome), 64 x 96 (clouds), 32 x 32 (sun or moon).
- **Tests**: `tools/tests/drive/web82_sky.js` (every track: the sky in the
  camera's group, nothing in it writing depth, following the camera, the
  old moon gone, the fog colour, the bright-night dome, downtown's lights
  blinking). Screenshots (scratchpad `maps2/`): chase and cockpit views on
  all five, views round each track from the start line and toward the town.

## Playtest of build 606 (Brandon, Dec 15-16) and the fixes
Notes doc: https://claude.ai/artifact/7Aeekj8DJWW1TYSKvxuS72 (screenshots,
track by track). Steady 58-60 fps on every track with 12 cars.
- **Sky: a grid of little X's; lone stray pixels in the dark skies.** The
  cause: the 4x4 ordered dithering, magnified on the phone. Fixed: no
  dithering; the gradient is cut into clean bands by elevation (each band
  one colour, a set colour step apart: 6/255 by day, 3/255 at night), the
  sun's, the moon's and the city's glows into stepped rings (two steps
  apart) laid over them, worked out from the gradient, not per colour
  channel, so no odd pixels at the edges. Texture 512 x 256 (square texels;
  256 wide gave the sun's glow streaks). "Still pixely, but not weird",
  like the glow round the moon he liked.
- **Clouds like loaves of bread** (flat bottoms, straight sides). Fixed: a
  new 96 x 40 atlas; puffs overlap along the cloud, the big ones in the
  middle and lower, so the bottom is round and lumpy; lit top, shaded belly;
  half of them flipped.
- **Patchy white spots on the mountains** (snowcaps smeared down the slopes
  by vertex colours). Fixed: the ridges are flat-lit facets (each stretch lit
  by which way its slope faces the sun; the moon at night), fading into the
  haze below; snow is a crisp cap only above 330 m.
- **GRASS shown on the airfield's apron and downtown's run-off.** The grip
  there was already 0.9 (paved); only the dash word was wrong. Now each
  track says what's there: GRASS (Pixel Raceway), OFF TRACK (airfield),
  SHOULDER (Route 99), GRAVEL (canyon), RUN-OFF (downtown)
  (`drive.js D.SIDES[...].off`). Physics unchanged.
- **Route 99: buildings cut off, half windows, slivers on top.** The cause:
  walls and heights not a whole number of windows, so edges and tops cut
  through the window texture. Fixed in `building()`: every wall a whole
  number of 3 m windows (never wider than placed), every building a whole
  number of 3.5 m floors. All tracks' buildings.
- **Rev the engine during the countdown** (owner's ask): the gas revs the
  engine on the grid, the tach and the sound follow, the limiter bounces;
  the start itself is unchanged (`drive3d.js revGrid`). The launch tie-in
  (too many revs spin, too few bog) is the owner's to decide.
- **Canyon Run's walls:** rebuilt as a mountain road with a tunnel (`canyon-rework.md`).
- **Downtown's neon signs** (owner, Dec 16: "keep neon, but very basic"):
  the flat sign bars replaced by a glowing frame round a doorway at street
  level and a thin trim line along the front at a floor line (3.5 or 7 m),
  small glows and a soft pool on the pavement, the same five colours; the
  same random draws, so nothing else downtown moved.
- **The launch tie-in** (owner: "too many revs spins the tires, too few bogs
  down"): a green zone on the tach on the grid round the launch rpm (the
  tune's, or 3,000; -10% to +12% of the rev range); at the green light the
  revs decide: above it less drive at the tires (0.8 down to 0.5 at the
  limiter, easing back over 0.7-1.2 s) with wheelspin shown; below it a bog
  (0.35 at idle up to 0.85, over 0.8-1.2 s); in it a clean start
  (`drive3d.js launchGo`, `drive.js` lch*). Auto-gas and the tests'
  autopilot hold the zone. Measured in the Mustang 2 s after the green:
  clean 22.3-22.9 mph, spin 19.7-21.2, bog 17.2-17.9 (`web83_launch.js`).
- The rivals-bouncing video: on hold.

