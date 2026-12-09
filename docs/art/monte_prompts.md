# '87 Monte Carlo SS: the art prompts (Gemini + PixelLab)

The first car through the new art pipeline (owner, Dec 9: "keep 44, generate
the prompts for the 87 Monte"). Game size: **44 pixels per metre**. The car
is 5.1 m long, so the sprite is **224 px long** (232 px with a small margin)
and about 61 px tall (72 with margin).

**How it goes:**
- **Gemini makes the realistic pictures (free):** the stock car and its kits.
- **PixelLab turns each one into pixel art at exactly our size**, about
  1 generation each.
- **PixelLab also draws the 8 views** for the 3D car.

You can run the PixelLab steps on the website with the settings below, or
send me the Gemini pictures and I'll run them through our PixelLab
connection: I crop to the exact size and keep the settings and seed the same
for every picture.

---

## Step 1: Gemini (free)

Open a **new chat** in Gemini and paste the Stock prompt. If it asks for a
shape, pick **wide 16:9**. Download at **full size** and save as
`monte_stock.png`.

**Stock:**
```
Create a game sprite of a real car for a 2D side-view drag racing game: a single car shown in a perfect side elevation, as in a manufacturer's blueprint photo. The camera is at the height of the door handles and exactly square to the car's side, so there is no perspective at all: both wheels are the same size and the roof, doors and windows are seen flat-on. The car faces right, with its front on the right side of the image.

THE CAR: A 1987 Chevrolet Monte Carlo SS: the two-door G-body coupe in SS form, with its sloped aerodynamic nose and air dam, body-color bumpers, a long hood, the formal notchback roofline with thick rear pillars, the small fixed quarter windows behind the doors, and the small factory spoiler on the trunk lid. Draw it with the real car's exact proportions, body lines, lights, trim, mirrors and glass, as it left the factory, with no badges, lettering, stripes or decals.

PAINT: every painted body panel, the roof included, is one solid bright green (#22AA44), shaded smoothly by the light, so the car reads as a green car. Unpainted parts keep their real materials: black rubber trim, black plastic, chrome, red and amber lights, clear headlights.

GLASS: clear glass with a light blue tint, showing the seats and headrests inside.

WHEELS: in place of each wheel and tire there is a flat, solid cyan disc (#00FFFF) exactly the size of the tire, sitting in its wheel arch. The arch around it shows the dark inner wheel well.

LIGHTING AND STYLE: soft, even studio light from above and slightly in front, a gentle highlight along the shoulder line and the tops of the fenders, crisp clean edges, high detail, realistic. The car sits in the middle of the image with an empty margin all around it, and there is no ground or shadow under it.

BACKGROUND: the whole background is one flat, solid magenta, exact hex #FF00FF (RGB 255, 0, 255): an even, untextured color from edge to edge.
```

**The kits:** in the same chat, **attach `monte_stock.png`**, paste each prompt
below and save the result under the name shown.

**Street kit**, save as `monte_street.png`:
```
Using the attached stock car picture, change only these parts: a front chin spoiler under the nose, a rear valance, a taller rear deck spoiler in place of the factory spoiler, and a 2-inch cowl-induction hood. Keep everything else exactly the same: the same car in the same position and at the same size, the same camera, the same green paint, the same glass, the same cyan wheel discs, the same lighting and the same flat magenta #FF00FF background. Every new painted part is the same bright green as the body; carbon parts are bare black carbon fiber with a subtle weave sheen.
```

**Sport kit**, save as `monte_sport.png`:
```
Using the attached stock car picture, change only these parts: a deeper front air dam, black rocker panel extensions, a rear spoiler with a raised wicker bill in place of the factory spoiler, and a 4-inch cowl-induction hood. Keep everything else exactly the same: the same car in the same position and at the same size, the same camera, the same green paint, the same glass, the same cyan wheel discs, the same lighting and the same flat magenta #FF00FF background. Every new painted part is the same bright green as the body; carbon parts are bare black carbon fiber with a subtle weave sheen.
```

**Race kit**, save as `monte_race.png`:
```
Using the attached stock car picture, change only these parts: a one-piece fiberglass front end with a low air dam, a fiberglass rear valance, a tall rear spoiler with a wicker bill on the trunk lid in place of the factory spoiler, and a lift-off fiberglass hood with a tall forward-facing scoop. The racing parts are fiberglass painted the same green as the body. Keep everything else exactly the same: the same car in the same position and at the same size, the same camera, the same green paint, the same glass, the same cyan wheel discs, the same lighting and the same flat magenta #FF00FF background.
```

**Wide Fenders**, save as `monte_flares.png`:
```
Using the attached stock car picture, change only these parts: smooth wide fender flares molded around all four wheel arches, like a factory widebody muscle car's, painted the same green as the body. The flares make the wheel arches wider and a little taller, but the cyan wheel discs stay exactly the same size and in exactly the same place. Keep everything else exactly the same: the same car in the same position and at the same size, the same camera, the same green paint, the same glass, the same lighting and the same flat magenta #FF00FF background.
```

---

## Step 2: PixelLab

**Before converting:** crop each Gemini picture around the car to a
**232 x 72** shape (about 3.2 to 1), with the car filling it end to end.
Crop all five the same way. (If I run it, I do this part.)

**2a. Each picture to pixel art: "Image to pixel art" (`image_to_pixelart`), 1 generation each**

Settings:
- output **232 x 72**
- **Faithful: on**
- init image strength **200** (100-300 keeps the picture; past 300 it stops
  being pixel art)
- text guidance 8
- the **same seed** for all five pictures

For the stock picture, try three strengths (**150, 200, 250**) and keep the
best; then use that strength on the four kits.

**2b. The 8 views for the 3D car: "Rotate" (`rotate_image`), 3 generations**

Settings:
- the stock pixel sprite, background removed
- direction **east** (it faces right)
- view **side**
- description: `1987 Monte Carlo SS coupe, notchback, sloped nose`

**8 or 4 views?** This tool always makes all 8 and charges by picture size,
so 8 costs the same as 4. Take all 8:
- the front and rear views become the 3D car's nose and tail textures;
- the 3/4 views are the check that the 3D car reads right.

**2c. The top view (later, with the 3D test): "Create image" (`create_image_pixflux`), 1 generation**

Settings:
- init image: a plain top outline of the car at 224 x 80 px (its real
  5.1 x 1.82 m), which I make from the dimensions or the Blender model
- init image strength **250**
- view **high top-down**
- no background on
- description: `green 1987 coupe seen from directly above, roof, hood, trunk, windshield`

**2d. Only if a part comes out wrong: "Inpaint" (Pro Flash), 5 generations each**

Settings:
- a crop around the part, 96 px or smaller (the full car costs 9)
- the full car as the context image
- a white mask over the part
- description: the part, e.g. `fiberglass cowl-induction hood, green`

---

## How many generations

| Step | Generations |
| --- | --- |
| Stock to pixel art, 3 strengths | 3 |
| Four kits to pixel art | 4 |
| 8 views (3D) | 3 |
| Top view (3D test) | 1-2 |
| **Total** | **about 11-12** |
| A part redone by inpainting, if needed | +5 each |

That fits today's free trial generations (15; they refill 5 a night, up to
20). No subscription is needed for this test.
