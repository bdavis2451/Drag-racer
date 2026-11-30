"""Write the copy-paste Gemini prompts, every car filled in.

Usage: python3 tools/carart/make_prompts.py docs/art/gemini_car_prompts.md
"""
import sys

STOCK = ("Create a game sprite of a real car for a 2D side-view drag racing game: a single car shown in a perfect side elevation, "
         "as in a manufacturer's blueprint photo. The camera is at the height of the door handles and exactly square to the car's side, "
         "so there is no perspective at all: both wheels are the same size and the roof, doors and windows are seen flat-on. "
         "The car faces right, with its front on the right side of the image.\n\n"
         "THE CAR: {car} Draw it with the real car's exact proportions, body lines, lights, trim, mirrors and glass, as it left the factory.\n\n"
         "PAINT: every painted body panel, the roof included, is one solid bright green (#22AA44), shaded smoothly by the light, so the car reads as a green car. "
         "Unpainted parts keep their real materials: black rubber trim, black plastic, chrome, red and amber lights, clear headlights.\n\n"
         "GLASS: clear glass with a light blue tint, showing the seats and headrests inside.\n\n"
         "WHEELS: in place of each wheel and tire there is a flat, solid cyan disc (#00FFFF) exactly the size of the tire, sitting in its wheel arch. "
         "The arch around it shows the dark inner wheel well.\n\n"
         "LIGHTING AND STYLE: soft, even studio light from above and slightly in front, a gentle highlight along the shoulder line and the tops of the fenders, "
         "crisp clean edges, high detail, realistic.{pix} The car sits in the middle of the image with an empty margin all around it, and there is no ground or shadow under it.\n\n"
         "BACKGROUND: the whole background is one flat, solid magenta, exact hex #FF00FF (RGB 255, 0, 255): an even, untextured color from edge to edge.")
PIX = " Draw it as detailed, realistic pixel art in the style of a high-end 32-bit racing game sprite, with a thin dark outline and smooth shading."
EDIT = ("Using the attached stock car picture, change only these parts: {parts} Keep everything else exactly the same: the same car in the same position "
        "and at the same size, the same camera, the same green paint, the same glass, the same cyan wheel discs, the same lighting and the same flat magenta "
        "#FF00FF background. Every new painted part is the same bright green as the body; carbon parts are bare black carbon fiber with a subtle weave sheen.")
FLARE_END = " The flares make the wheel arches wider and a little taller, but the cyan wheel discs stay exactly the same size and in exactly the same place."

TUNER = {
    'street': "a slim front lip under the factory bumper, a rear valance, slim side skirts, {wingS}, and a hood with two small heat-extractor vents.",
    'sport': "an aggressive aftermarket front bumper with a deep black splitter, a rear bumper with a black diffuser, sculpted side skirts, {wingP}, and a cowl hood.",
    'race': "a carbon race splitter, a carbon rear diffuser, carbon side blades, {wingR}, and a vented carbon hood.",
    'flares': "bolt-on wide fender flares (over-fenders) around all four wheel arches, each held on by a row of small exposed bolts, painted the same green as the body.",
}
TRUNK = {'wingS': "a small ducktail spoiler on the trunk lid", 'wingP': "a mid-height rear wing on short uprights", 'wingR': "a large carbon GT wing on swan-neck mounts"}
MUSCLE = {
    'street': "a chin spoiler, a rear valance, rocker extensions, {wingS}, and a cowl hood.",
    'sport': "a front splitter, a rear diffuser, side skirts, a rear spoiler with a raised wicker bill{repl}, and a hood with a raised scoop.",
    'race': "a carbon front splitter, a carbon rear diffuser, carbon side skirts, a tall carbon drag wing on struts{repl}, and a carbon hood with a tall forward-facing scoop.",
    'flares': "smooth wide fender flares molded around all four wheel arches, like a factory widebody muscle car's, painted the same green as the body.",
}
TRUCK = {
    'street': "a color-matched front bumper with a small air dam, a smooth color-matched rear roll pan, color-matched rocker panels, a tailgate spoiler lip, and a hood with a power bulge.",
    'sport': "an aftermarket front bumper with a black lower skid plate, a rear roll pan with a black diffuser, black nerf bars along the cab, a spoiler on the bed rails, and a cowl hood.",
    'race': "a low carbon front air dam, a carbon rear diffuser, carbon side skirts, a tall carbon wing over the bed, and a carbon hood with a big forward-facing scoop.",
    'flares': "pocket-style truck fender flares around all four wheel arches, black textured plastic with a row of exposed bolt heads.",
}
def fill(d, **kw): return {k: v.format(**kw) for k, v in d.items()}
def hatch(roof):
    return {'wingS': "a larger roof spoiler over the hatch in place of the factory " + roof, 'wingP': "a deep roof spoiler with small end plates in place of the factory " + roof,
            'wingR': "a large carbon GT wing on tall swan-neck mounts on the hatch, at roof height, in place of the factory " + roof}

CARS = [
    ('srt4', '2004 Dodge SRT-4', "A 2004 Dodge SRT-4: the second-generation Dodge Neon compact four-door sedan in its SRT-4 version, with a functional hood scoop, a large rear wing on two posts, a deep front fascia with a big lower intake, and side skirts.",
     fill(TUNER, wingS="the large factory rear wing taken off, with a small ducktail spoiler on the trunk lid in its place", wingP="a mid-height rear wing on short uprights in place of the factory wing", wingR="a large carbon GT wing on swan-neck mounts in place of the factory wing")),
    ('civicsi', '2006 Honda Civic Si coupe', "A 2006 Honda Civic Si coupe: the eighth-generation two-door Civic in Si trim, with its sloping roof, a small rear lip spoiler and 17-inch wheel arches.",
     fill(TUNER, wingS="a small ducktail spoiler on the trunk lid in place of the factory lip spoiler", wingP="a mid-height rear wing on short uprights in place of the factory lip spoiler", wingR="a large carbon GT wing on swan-neck mounts in place of the factory lip spoiler")),
    ('ms3', '2007 Mazdaspeed3', "A 2007 Mazdaspeed3: the five-door Mazda 3 hatchback in Mazdaspeed trim, with a hood scoop for the top-mounted intercooler and a roof spoiler over the hatch.",
     fill(TUNER, **hatch('roof spoiler'))),
    ('minis', '2005 Mini Cooper S', "A 2005 Mini Cooper S (R53): the two-door hatch with its hood scoop, short overhangs, the roof spoiler over the hatch, and the roof in the same green as the body.",
     fill(TUNER, **hatch('roof spoiler'))),
    ('ctr', '2017 Honda Civic Type R', "A 2017 Honda Civic Type R (FK8): the five-door Civic hatchback in Type R form, with its large rear wing, vortex generators along the roof edge, front and side vents, and wide arches.",
     fill(TUNER, wingS="the large factory wing taken off, with a small ducktail spoiler on the hatch in its place", wingP="a mid-height rear wing on short uprights in place of the factory wing", wingR="a large carbon GT wing on swan-neck mounts in place of the factory wing")),
    ('e46', '2003 BMW 330i', "A 2003 BMW 330i sedan (E46 generation): the four-door BMW 3 Series, with the kidney grille, the shoulder crease along the side and the kink at the bottom of the rear side window.",
     fill(TUNER, **TRUNK)),
    ('gt3cup', '2008 Porsche 911 GT3 Cup', "A 2008 Porsche 911 GT3 Cup (997 generation), the factory one-make race car: a large rear wing, a front splitter, wide arches, a roll cage visible through the windows and race mirrors, plain green paint with no livery, no numbers and no decals.", None),
    ('sto', '2018 Lamborghini Huracan Super Trofeo EVO', "A 2018 Lamborghini Huracan Super Trofeo EVO, the factory one-make race car: a very large rear wing, a roof scoop with a shark fin, a front splitter and a rear diffuser, plain green paint with no livery, no numbers and no decals.", None),
    ('duramax', '2006 Chevrolet Silverado 2500HD Duramax', "A 2006 Chevrolet Silverado 2500HD with the Duramax diesel: the heavy-duty crew cab pickup with a short bed, a chrome grille and the raised hood of the HD trucks.", dict(TRUCK)),
    ('psd', '2001 Ford F-250 Super Duty 7.3 Power Stroke', "A 2001 Ford F-250 Super Duty with the 7.3 Power Stroke diesel: the tall crew cab pickup with a long 8-foot bed, a big chrome grille and the tall Super Duty stance.", dict(TRUCK)),
    ('ws6', '2002 Pontiac Firebird Trans Am WS6', "A 2002 Pontiac Firebird Trans Am WS6: the two-door coupe with the Ram Air hood and its twin nostrils, hidden headlights closed, and the rear spoiler.",
     fill(MUSCLE, wingS="a ducktail spoiler in place of the factory spoiler", repl=" in place of the factory spoiler")),
    ('demon', '2018 Dodge Challenger SRT Demon', "A 2018 Dodge Challenger SRT Demon: the two-door Challenger with the Demon's wide bolt-on fender flares and its huge Air Grabber hood scoop on the front of the hood.",
     {'street': "a chin spoiler, a rear valance, rocker extensions and a ducktail spoiler. Keep the Demon hood and its fender flares.",
      'sport': "a front splitter, a rear diffuser, side skirts and a rear spoiler with a raised wicker bill. Keep the Demon hood and its fender flares.",
      'race': "a carbon front splitter, a carbon rear diffuser, carbon side skirts, a tall carbon drag wing on struts, and a carbon hood with a tall forward-facing scoop. Keep the Demon's fender flares."}),
    ('eclipse', '1995 Mitsubishi Eclipse GSX', "A 1995 Mitsubishi Eclipse GSX: the second-generation two-door hatchback coupe, rounded and smooth, with its rear wing on the hatch.",
     fill(TUNER, wingS="a small ducktail spoiler on the hatch in place of the factory wing", wingP="a mid-height rear wing on short uprights in place of the factory wing", wingR="a large carbon GT wing on swan-neck mounts in place of the factory wing")),
    ('grsupra', '2020 Toyota GR Supra', "A 2020 Toyota GR Supra (A90): the two-door coupe with the double-bubble roof, the ducktail built into the trunk lid and the side vents.",
     fill(TUNER, wingS="a taller ducktail lip on the trunk lid", wingP="a mid-height rear wing on short uprights", wingR="a large carbon GT wing on swan-neck mounts")),
    ('camaro69', '1969 Chevrolet Camaro SS 396', "A 1969 Chevrolet Camaro SS 396 coupe: the hood with its two pairs of simulated vents, the chrome bumpers and the Rally-style trim.",
     {'street': "a 1969-style front chin spoiler, a 1969-style rear deck spoiler, and a cowl-induction hood.",
      'sport': "a deeper front air dam, a rear spoiler with a raised lip, black rocker trim, and a hood with a raised scoop.",
      'race': "a fiberglass front air dam, a fiberglass rear valance, a tall rear drag wing on struts, and a lift-off fiberglass hood with a tall forward-facing scoop. The racing parts are fiberglass painted the same green as the body.",
      'flares': "wide steel fender flares in the style of 1970 Trans-Am race cars, welded on and smoothed into the body around all four wheel arches, painted the same green as the body."}),
]
KITS = [('street', 'Street kit'), ('sport', 'Sport kit'), ('race', 'Race kit'), ('flares', 'Wide Fenders')]

def block(t): return "```\n" + t + "\n```\n"
out = ["# Pixel Drag: car art prompts for Gemini (copy and paste)\n",
       "Every prompt is complete: copy it, paste it, nothing to edit.\n",
       "**How each car goes**",
       "1. Open a **new chat** in Gemini and paste the car's **Stock** prompt. If it asks for a shape, pick **wide 16:9**. Download the picture at **full size**.",
       "2. For each kit: in the same chat, **attach the stock picture you downloaded**, paste the kit prompt, download the result.",
       "3. Name the files as shown (for example `srt4_stock.png`) and send them to me.\n",
       "**We go one car at a time:** the SRT-4 first, including a style test, so I can check the pictures in the game before you spend your daily limit on the rest. If a picture comes out wrong, tell me what's off and I'll give you a fix prompt. (The other cars' stock prompts are written for the realistic style; if the pixel-art style wins the test, I'll send you this file updated.)\n",
       "---\n"]
for n, (cid, title, car, kits) in enumerate(CARS, 1):
    out.append("## %d. %s (`%s`)\n" % (n, title, cid))
    if cid == 'srt4':
        out.append("**Step 1: two stock pictures, each in its own new chat** (the style test).\n")
        out.append("**Stock A (realistic)**, save as `srt4_stock.png`:\n")
        out.append(block(STOCK.format(car=car, pix="")))
        out.append("**Stock B (pixel art)**, in a second new chat, save as `srt4_stock_pixel.png`:\n")
        out.append(block(STOCK.format(car=car, pix=PIX)))
        out.append("Send me both. I'll show you how each looks in the game and we pick the style; then the kits below go in the chat of the one we pick.\n")
        out.append("**Step 2: the kits** (after we pick the style).\n")
    else:
        out.append("**Stock**, save as `%s_stock.png`:\n" % cid)
        out.append(block(STOCK.format(car=car, pix="")))
    if not kits:
        out.append("One picture only: a factory race car, no kits.\n")
    else:
        for k, name in KITS:
            if k not in kits:
                out.append("*(No Wide Fenders picture: the Demon has its flares from the factory.)*\n"); continue
            out.append("**%s**, attach the stock picture, save as `%s_%s.png`:\n" % (name, cid, k))
            out.append(block(EDIT.format(parts=kits[k]) + (FLARE_END if k == 'flares' else "")))
    out.append("---\n")
out.append("## Wheels (one picture, any time)\n")
out.append("Save as `rims.png`:\n")
out.append(block("Create a reference sheet of 8 car wheel rims for a 2D side-view racing game. Each rim is seen exactly face-on, as a perfect circle, the way you see a wheel from the side of the car, and fills its cell. Arrange them in a grid of 4 columns and 2 rows, all the same size, evenly spaced. The rims, left to right, top row: a silver 8-spoke mesh rim; a silver 5-hole \"pony\" rim with five round holes; a silver turbine rim with many curved fins; a gunmetal split 5-spoke rim. Bottom row: a polished deep-dish 6-spoke rim with a wide lip; a black 5-spoke star drag-racing rim with a polished lip; a silver factory 5-spoke rim; a black 8-lug heavy-duty truck rim. Behind the spokes there is a dark brake rotor. Realistic metal, crisp edges, soft even light from the top. The whole background is one flat, solid magenta, exact hex #FF00FF, an even untextured color from edge to edge."))
open(sys.argv[1], 'w').write("\n".join(out))
