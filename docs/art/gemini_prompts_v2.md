# Pixel Drag: new car art with Gemini (v2)

## How it works (the short version)
- **One Gemini chat per car.** First the stock car, then four edits of that same picture: a Street kit, a Sport kit, a Race kit and the Wide Fenders. Because the kits are edits, the car around them stays the same pixel for pixel. The game can then swap any front bumper, hood or wing on and off cleanly, like Pixel Car Racer's per-car body kits.
- **The tires are drawn as flat cyan discs.** The game finds them exactly, cuts them out and puts its own wheels there. No more glitches around the wheels, and any tire size and ride height fits.
- **The body is painted one solid green.** The game recolors it to any paint; green is used nowhere else on a car, so nothing else gets painted by mistake.
- **A flat magenta background** that the game cuts away.
- **Test the first car before doing the rest.** Send me the SRT-4's pictures; I run them through the game's tools and adjust the prompt if needed, so the other 14 don't waste your daily limit.

## Why it's built this way (from the research)
- Google's guide for this image model: describe a scene in full sentences rather than a list of keywords, start with a clear verb, say what the picture is for, use camera terms, and say what you want rather than what you don't ("an empty street" instead of "no cars"). For edits: "change only X, keep everything else exactly the same."
- Edits keep a subject consistent from one image to the next; small shifts in size can still happen, and our tool lines the pictures back up before cutting the parts.
- Gemini can't make a transparent background, so we use a flat color with its exact hex code, and the tool removes it.
- Fewer things per image come out more accurate, so this is one car per chat.

## Before you start
- gemini.google.com, signed in (free), the image model.
- Choose the **wide 16:9** shape if it asks, and download every image at **full size**.
- Name the files: `srt4_stock.png`, `srt4_street.png`, `srt4_sport.png`, `srt4_race.png`, `srt4_flares.png`, and so on (the ids are in each car's block below).

---

## Prompt 1: the stock car (new chat for each car)

Paste this, with the car's STOCK line in the [brackets]:

```
Create a game sprite of a real car for a 2D side-view drag racing game: a single car shown in a perfect side elevation, as in a manufacturer's blueprint photo. The camera is at the height of the door handles and exactly square to the car's side, so there is no perspective at all: both wheels are the same size and the roof, doors and windows are seen flat-on. The car faces right, with its front on the right side of the image.

THE CAR: [paste the STOCK line here]. Draw it with the real car's exact proportions, body lines, lights, trim, mirrors and glass, as it left the factory.

PAINT: every painted body panel, the roof included, is one solid bright green (#22AA44), shaded smoothly by the light, so the car reads as a green car. Unpainted parts keep their real materials: black rubber trim, black plastic, chrome, red and amber lights, clear headlights.

GLASS: clear glass with a light blue tint, showing the seats and headrests inside.

WHEELS: in place of each wheel and tire there is a flat, solid cyan disc (#00FFFF) exactly the size of the tire, sitting in its wheel arch. The arch around it shows the dark inner wheel well.

LIGHTING AND STYLE: soft, even studio light from above and slightly in front, a gentle highlight along the shoulder line and the tops of the fenders, crisp clean edges, high detail, realistic. The car sits in the middle of the image with an empty margin all around it, and there is no ground or shadow under it.

BACKGROUND: the whole background is one flat, solid magenta, exact hex #FF00FF (RGB 255, 0, 255): an even, untextured color from edge to edge.
```

**Style test (on the first car only):** run Prompt 1 twice for the SRT-4: once as written (a realistic picture that the game turns into pixel art), and once with this line added at the end of LIGHTING AND STYLE: `Draw it as detailed, realistic pixel art in the style of a high-end 32-bit racing game sprite, with a thin dark outline and smooth shading.` Send me both and I'll show you how each looks in the game.

**Send me the SRT-4's pictures first** (stock, the style test, the three kits and the flares); I run them through the game's tools and adjust the prompts if needed before you do the other cars.

## Prompts 2-5: the kits and the Wide Fenders (in the same chat, one at a time)

Start each edit from the **stock** picture, not from the previous kit: attach the downloaded stock picture again, or say "using the first image". Then paste this, with the car's STREET, SPORT, RACE or FLARES line in the [brackets]:

```
Using the stock car image, change only these parts: [paste the kit line here]. Keep everything else exactly the same: the same car in the same position and at the same size, the same camera, the same green paint, the same glass, the same cyan wheel discs, the same lighting and the same flat magenta #FF00FF background. Every new painted part is the same bright green as the body; carbon parts are bare black carbon fiber with a subtle weave sheen.
```

For the **FLARES** edit, add this sentence at the end: `The flares make the wheel arches wider and a little taller, but the cyan wheel discs stay exactly the same size and in exactly the same place.`

---

## The 15 cars

### The kit sets
Most cars use one of these three sets; some cars have their own lines below.

**Tuner set**
- STREET: a slim front lip under the factory bumper, a rear valance, slim side skirts, a small ducktail spoiler on the trunk or hatch, and a hood with two small heat-extractor vents.
- SPORT: an aggressive aftermarket front bumper with a deep black splitter, a rear bumper with a black diffuser, sculpted side skirts, a mid-height rear wing on short uprights, and a cowl hood.
- RACE: a carbon race splitter, a carbon rear diffuser, carbon side blades, a large carbon GT wing on swan-neck mounts, and a vented carbon hood.
- FLARES: bolt-on wide fender flares (over-fenders) around all four wheel arches, each held on by a row of small exposed bolts, painted the same green as the body.

**Muscle set**
- STREET: a chin spoiler, a rear valance, rocker extensions, a ducktail spoiler, and a cowl hood.
- SPORT: a front splitter, a rear diffuser, side skirts, a rear spoiler with a raised wicker bill, and a hood with a raised scoop.
- RACE: a carbon front splitter, a carbon rear diffuser, carbon side skirts, a tall carbon drag wing on struts, and a carbon hood with a tall forward-facing scoop.
- FLARES: smooth wide fender flares molded around all four wheel arches, like a factory widebody muscle car's, painted the same green as the body.

**Truck set**
- STREET: a color-matched front bumper with a small air dam, a smooth color-matched rear roll pan, color-matched rocker panels, a tailgate spoiler lip, and a hood with a power bulge.
- SPORT: an aftermarket front bumper with a black lower skid plate, a rear roll pan with a black diffuser, black nerf bars along the cab, a spoiler on the bed rails, and a cowl hood.
- RACE (diesel drag truck): a low carbon front air dam, a carbon rear diffuser, carbon side skirts, a tall carbon wing over the bed, and a carbon hood with a big forward-facing scoop.
- FLARES: pocket-style truck fender flares around all four wheel arches, black textured plastic with a row of exposed bolt heads.

### The cars

1. **srt4** (tuner set). STOCK: a 2004 Dodge SRT-4: the second-generation Dodge Neon compact four-door sedan in its SRT-4 version, with a functional hood scoop, a large rear wing on two posts, a deep front fascia with a big lower intake, and side skirts. For STREET, also: the large factory wing taken off and replaced by the small ducktail.

2. **civicsi** (tuner set). STOCK: a 2006 Honda Civic Si coupe: the eighth-generation two-door Civic in Si trim, with its sloping roof, a small rear lip spoiler and 17-inch wheel arches.

3. **ms3** (tuner set). STOCK: a 2007 Mazdaspeed3: the five-door Mazda 3 hatchback in Mazdaspeed trim, with a hood scoop for the top-mounted intercooler and a roof spoiler over the hatch.

4. **minis** (tuner set). STOCK: a 2005 Mini Cooper S (R53): the two-door hatch with its hood scoop, short overhangs and roof in the same green as the body.

5. **ctr** (tuner set). STOCK: a 2017 Honda Civic Type R (FK8): the five-door Civic hatchback in Type R form, with its large rear wing, vortex generators along the roof edge, front and side vents, and wide arches. For STREET, also: the large factory wing replaced by the small ducktail.

6. **e46** (tuner set). STOCK: a 2003 BMW 330i sedan (E46 generation): the four-door BMW 3 Series, with the kidney grille, the shoulder crease along the side and the kink at the bottom of the rear side window.

7. **gt3cup**: one picture only, no kits. STOCK: a 2008 Porsche 911 GT3 Cup (997 generation), the factory one-make race car: a large rear wing, a front splitter, wide arches, a roll cage visible through the windows and race mirrors, plain green paint with no livery, no numbers and no decals.

8. **sto**: one picture only, no kits. STOCK: a 2018 Lamborghini Huracan Super Trofeo EVO, the factory one-make race car: a very large rear wing, a roof scoop with a shark fin, a front splitter and a rear diffuser, plain green paint with no livery, no numbers and no decals.

9. **duramax** (truck set). STOCK: a 2006 Chevrolet Silverado 2500HD with the Duramax diesel: the heavy-duty crew cab pickup with a short bed, a chrome grille and the raised hood of the HD trucks.

10. **psd** (truck set). STOCK: a 2001 Ford F-250 Super Duty with the 7.3 Power Stroke diesel: the tall crew cab pickup with a long 8-foot bed, a big chrome grille and the tall Super Duty stance.

11. **ws6** (muscle set). STOCK: a 2002 Pontiac Firebird Trans Am WS6: the two-door coupe with the Ram Air hood and its twin nostrils, hidden headlights closed, and the rear spoiler.

12. **demon** (muscle set, Demon lines; no FLARES picture: it has them from the factory). STOCK: a 2018 Dodge Challenger SRT Demon: the two-door Challenger with the Demon's wide bolt-on fender flares and its huge Air Grabber hood scoop on the front of the hood.
   - STREET: a chin spoiler, a rear valance, rocker extensions and a ducktail spoiler (keep the Demon hood).
   - SPORT: a front splitter, a rear diffuser, side skirts and a rear spoiler with a raised wicker bill (keep the Demon hood).
   - RACE: a carbon front splitter, a carbon rear diffuser, carbon side skirts, a tall carbon drag wing on struts, and a carbon hood with a tall forward-facing scoop.

13. **eclipse** (tuner set). STOCK: a 1995 Mitsubishi Eclipse GSX: the second-generation two-door hatchback coupe, rounded and smooth, with its rear wing.

14. **grsupra** (tuner set). STOCK: a 2020 Toyota GR Supra (A90): the two-door coupe with the double-bubble roof, the ducktail and the side vents.

15. **camaro69** (classic lines). STOCK: a 1969 Chevrolet Camaro SS 396 coupe: the hood with its two pairs of simulated vents, the chrome bumpers and the Rally-style trim.
   - STREET: a 1969-style front chin spoiler, a 1969-style rear deck spoiler, and a cowl-induction hood.
   - SPORT: a deeper front air dam, a rear spoiler with a raised lip, black rocker trim, and a hood with a raised scoop.
   - RACE (pro street drag): a fiberglass front air dam, a fiberglass rear valance, a tall rear drag wing on struts, and a lift-off fiberglass hood with a tall forward-facing scoop. Racing parts are bare fiberglass painted the same green.
   - FLARES: wide steel fender flares in the style of 1970 Trans-Am race cars, welded on and smoothed into the body around all four wheel arches, painted the same green as the body.

---

## Wheels (one picture, any time)

The game draws the wheels, so they need their own art too:

```
Create a reference sheet of 8 car wheel rims for a 2D side-view racing game. Each rim is seen exactly face-on, as a perfect circle, the way you see a wheel from the side of the car, and fills its cell. Arrange them in a grid of 4 columns and 2 rows, all the same size, evenly spaced. The rims, left to right, top row: a silver 8-spoke mesh rim; a silver 5-hole "pony" rim with five round holes; a silver turbine rim with many curved fins; a gunmetal split 5-spoke rim. Bottom row: a polished deep-dish 6-spoke rim with a wide lip; a black 5-spoke star drag-racing rim with a polished lip; a silver factory 5-spoke rim; a black 8-lug heavy-duty truck rim. Behind the spokes there is a dark brake rotor. Realistic metal, crisp edges, soft even light from the top. The whole background is one flat, solid magenta, exact hex #FF00FF, an even untextured color from edge to edge.
```

---

## The numbers
- This way: 13 cars x 4 pictures + 12 flares pictures + 2 cup cars + the wheel sheet + the style test = about 68 pictures, plus some redos.
- Gemini's free limit isn't published (it refills every 5 hours up to a weekly cap; earlier reports said about 20 a day), so plan on 4 or 5 days.
- (The one-picture-per-car shortcut is off the table: you chose edits per car for quality.)
- **Fixing a picture:** "Using this image, change only [the problem], keep everything else exactly the same." For example: "Using this image, make the front wheel disc a perfect flat cyan circle like the rear one."
