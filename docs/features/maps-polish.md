# The 3D maps: a polish pass

**Status (Dec 15): audit done, proposals written, waiting on the owner's
picks. No code yet.**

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

## Questions for the owner
Which items, and in what order (proposed: A first and ship it, then B,
then C). Asked Dec 15.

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
