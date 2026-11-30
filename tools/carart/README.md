# Car art drawn in code (trial, Nov 30)

`demon.py` draws the Dodge Challenger SRT Demon as pixel art for the game:
44 px per metre (the game's art grid, shown 2 x 2 in the garage), facing
right, the tire circles cut out (the game draws its own wheels there), body
paint as ramp steps p0..p6 so the game can repaint it.

- Shape: measured off a true side photo of a 2016 Challenger Hellcat (the
  same body): "2016 DodgeChallenger (Texas Dealer special edition) Hellcat
  side 01" by Death Writer, CC BY-SA 4.0, via Wikimedia Commons. Only the
  proportions were taken (points along the outline, scaled to the real car:
  5,027 mm long, 2,951 mm wheelbase, 1,461 mm tall); nothing of the photo's
  pixels is in the art.
- Shading: a light model on a curved body surface (sill tuck-under, door
  panels, the crease, the shoulder rolling in to the belt line, the Demon's
  flares, the ends turning away), lit from above and in front, quantized to
  the 7 paint steps.
- Details: glass and frame in the game's sprite colours, the Demon's scoop,
  flares, splitter and black sills, shut lines, handle, mirror, fuel door,
  markers, lamps.

Run: `python3 tools/carart/demon.py` (writes demon_*.png in the current
folder: magenta-backed, 4x previews and transparent versions).
