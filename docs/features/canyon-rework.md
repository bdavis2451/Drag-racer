# Canyon Run: a real mountain road

**Status (Dec 16): the owner's answers in (below); built in a side copy,
checked on screen; goes in with the launch tie-in and its own full run.**

From Brandon's playtest of build 606 (notes doc
https://claude.ai/artifact/7Aeekj8DJWW1TYSKvxuS72): the canyon walls are
flat 2D slabs ("basically a line") that jump sides of the road, end in thin
points, and where they're short you can see over and behind them. What the
track is meant to be (his words): a back road on the side of a mountain,
cliff face on one side, the open drop on the other. Switching sides is fine
if there's a reason; he loves the idea of a tunnel (drive into the rock,
come out the other side); a hairpin is another way.

## What's there now (measured)
- 2.9 km, a road 9 m wide, a gravel strip and then the wall 5.7 m from the
  middle on both sides (the physics walls: `drive.js D.SIDES.canyon`).
- The lap turns one full circle to the left (counter-clockwise).
- The rock is drawn on the inside of each bend and the guard rail on the
  outside (`drive3dworld.js`), so it flips sides at every change of bend:
  **6 times a lap** (at 0.9, 1.2, 1.5, 1.6, 2.0 and 2.2 km).
- The rock is one sloping strip, 3 to 10 m tall, with flat ground behind
  it; pines on the flat valley side.

## The plan (proposed)
1. **The mountain stays on one side all lap:** the inside of the loop (your
   left), the drop always on your right, like a road wound round a
   mountain. No more switching. (A real contour road does this: round a
   spur it bends away from the mountain, into a gully toward it.)
2. **Real rock faces:** a solid mountain along the left: a near-vertical
   cliff 18 to 45 m tall with ledges and rock layers (bands of colour),
   rough pixel facets, and its top running back up the mountain, so there's
   nothing to see over or behind. Moonlit where it faces the moon. It fills
   the whole inside of the lap, rising to a peak.
3. **A real drop:** past the guard rail on the right the ground falls away
   to a valley about 60 m below, pines down the slope, the valley's lights
   (the ones there now) far below.
4. **A tunnel** where a rocky spur comes across the road on a right-hand
   bend: a rock portal, a tunnel lit by lamps, out the other side with the
   cliff still on your left. (Candidates: the right-hand bends at 0.9-1.2
   km, 300 m; 1.5-1.6 km, 150 m; 2.0-2.2 km, 280 m.)

Unchanged: the road, its walls and the physics (the rock and the rail
stand where the walls already are), the rivals, the lap times. Cost on a
phone: about the same as the other night circuits (one merged rock mesh,
the slope, the tunnel lamps as glows and pools like the street lamps).

## Questions for the owner
1. The mountain on the same side all lap (recommended), or keep it
   switching with a tunnel at each switch (6 a lap)?
2. How many tunnels: one, two, or all three right-hand bends?
3. The drop: a real drop to a valley ~60 m below (recommended), or keep the
   ground level beyond the rail?
4. Inside the tunnel: orange sodium lamps (recommended) or white strip
   lights?

## Owner's answers (Dec 16)
1. The mountain on the same side all lap.
2. One tunnel, at the 300 m right-hander at 0.9 km.
3. A real drop to a valley about 60 m below.
4. Orange sodium lamps in the tunnel.

## Build notes
- **`www/js/drive3dcanyon.js`** (new, after drive3dsky.js): `D.canyonWorld(k)`
  called from `drive3dworld.js` in the canyon (with the world's builders:
  pile, unlit, box, glow, pool, clear, pt...); `D.CANYON = { valley: -60,
  tunnel: [900, 1170] m, crown 6.6, spring 4.4, spur 34 }`.
- **The mountain's side:** the inside of the lap, from the centreline's
  signed area (the lap turns left: your left). The guard rail on the other
  side all lap (not in the tunnel).
- **Cliff:** a cross-section every other track point (~6 m): from the wall
  line up a near-vertical face with a ledge to the cliff top (18-45 m, a
  smooth wobble along the lap), then back and up the mountain (to +60 m at
  125 m back). Each column's points jitter a little (smoothed over its
  neighbours: buttresses and recesses, never a saw); bands of rock by
  height (5 tones), the top darker. Lit by the night's lights (Lambert, flat).
  Where another part of the track comes near, the rock stops 6 m short of
  its walls (`reach()`, the least of the neighbours).
- **Drop:** past the rail a 0.8 m verge, then the slope to the valley floor
  (-60 m) over ~65 m, stopped short of other parts of the track the same
  way; the world's ground plane is at -60 in the canyon. 520 pines down the
  slope and on the floor, at the slope's height; the valley's lights at
  -59.4 m. The sky's ridges (drive3dsky.js) stand on the valley floor.
- **Tunnel:** 900-1170 m: the bore (walls to 4.4 m, an arch to 6.6 m; unlit
  colours, brighter by each lamp, sodium-warm), the spur's rock over it
  (crest 34 m) and down into the valley; the cliff rises to the spur near
  it; at each end a rock portal face round the arch with a concrete lip, and
  the spur's skirt sloping into the valley over ~36 m. A lamp every ~24 m:
  a fitting at the crown, a sodium glow, its pool on the road.
- Unchanged: the road, the walls, the physics, the rivals' racing.

