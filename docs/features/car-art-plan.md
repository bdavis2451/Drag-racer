# Car art and customization: the plan (Dec 9, research; no code)

## Status
**Parked Dec 9** (owner: waits on more usage and maybe a Tripo plan).
Research done, recommendation written. Supersedes the
2D-only approach in `art-overhaul.md` (kept for its history, colour keys and
prompts). Big work is otherwise on hold (usage); this is planning only.
**Dec 14: talking about a voxel look** (the owner loves a voxel-car game's
cars): see "The voxel look" below. **Dec 15: a test car built** (the AE86 at
22 cubes per metre, owner's pick; art test only, nothing in the game): see
"The AE86 test" there.

## The voxel look (owner, Dec 14; talking, no code)
**The owner's words:** "I love this art style, the vehicles specifically.
The game is a cash grab imo, as much as I like it ... How can we achieve
something similar." (Three screenshots of a mobile game with voxel cars: a
garage showroom, a green Trans Am-style car, a Mini, unpainted white cars in
a carousel.) We take the look, not the gems and keys.

**What the style is:**
- **Voxel art, 3D pixel art:** the car is built from small cubes, each one
  colour.
- **In the screenshots (by eye, not measured):**
  - cubes of a few centimetres: a car about 100-150 cubes long;
  - soft shadows where cubes meet (ambient occlusion), glossy paint with
    highlights;
  - round, smooth wheels and tires (not cubes);
  - dark glass with the seats visible through it;
  - cars you don't own shown unpainted (white).
- **Why it fits us:** it's pixel art in 3D. One model can give the 3D car
  for the circuits and the side sprite for the drag strip (its side view is
  a pixel sprite). That's route B's goal (3D first, 2D from it) without the
  risk of a rendered 3D car not looking like pixel art.

**The scale question** (our sprites are 44 px per metre):

| Cubes per metre | Cube | The Monte (5.1 m long) | Look |
| --- | --- | --- | --- |
| 44 | 2.3 cm | ~224 x 80 x 60 | the side view is today's sprite, pixel for pixel; fine detail; heavy on a phone |
| 22 | 4.5 cm | ~112 x 40 x 30 | close to the screenshots (by eye); a cube is 2 x 2 sprite pixels |
| 11 | 9 cm | ~56 x 20 x 15 | toy-like; lights and grilles get hard |

**Four ways to make the models (they mix):**
1. **Generated from what we already have.** Every car in `cars.js` already
   has a measured side outline, windows, lights, seams, creases and its
   kit parts (bumpers, mirror, spoiler). A script can turn that into a first
   voxel car for all 45: the outline extruded across the car's width,
   tapered at the ends, the cabin pulled in, glass, lamps and seams placed
   as cubes. Strong from the side; boxy from above and the front until
   refined (we have no top or front shapes yet). Today's 3D car is built the
   same way, from ~30 slices (`drive3d.js` `carMesh`).
2. **Built or finished by hand in MagicaVoxel:** free ("Free to use for any
   project", its developer's page), Windows and Mac. You place and paint
   cubes, far easier than modelling a mesh. The owner could finish cars in
   it, or I edit by script.
   **Can Claude use MagicaVoxel? (owner asked, Dec 15)** Not the app: it's
   a Windows and Mac window you work with the mouse (its help covers only
   those two), and this container is Linux with no screen and no scripting
   way in. But its `.vox` file format is published by its developer, so I
   write `.vox` files by script and read them back: I build a car, the
   owner opens it in MagicaVoxel, edits and saves, I pick up the changes.
   The file carries the 256-colour palette (paint can be its own colour
   slot) and materials (metal, glass, roughness). Limit: one model is at
   most 256 cubes a side (a byte per coordinate), enough for a car at 44
   per metre (the Monte is 224 long); a longer car splits into two models.
   I see the cars by rendering them myself (three.js in the test browser,
   the game's own 3D engine); MagicaVoxel's own showroom renders are the
   owner's to make.
3. **A 3D model turned into cubes:** a Tripo (or other AI) model, or a
   Blender one. Blender's Remesh modifier has a Blocks mode ("There is no
   smoothing at all"); Tripo lists Voxel and Lego styles. Voxels make the
   AI cleanup much easier: symmetry is one mirror of the grid, wheel arches
   are cylinders cut out, panel lines are one-cube grooves, small lumps
   vanish below the cube size. Tripo exports still need a paid plan.
4. **Three views carved:** side, top and front silhouettes intersected,
   the quickest true 3D shape once we have top and front references.

**Part swaps suit voxels:** every part sits on the same cube grid, so a
bumper, skirt, hood or wide body is a block of cubes that replaces the
stock one in its region. They always line up; no seams to match. Wings,
scoops, mirrors and tips are shared voxel models at the car's mount points
(NFSU2's way, below). Paint is one colour group: repainting changes one
colour, in 2D and 3D.

**Drawing them on a phone (three.js):**
- **Greedy meshing:** flat runs of same-colour faces merge into big
  rectangles, far fewer than one square per cube face (0fps).
- **Soft shadows** baked at each corner from its 3 neighbouring cubes
  (0fps's `vertexAO(side1, side2, corner)`, with its quad-flip fix).
- **Glossy paint:** a shiny material with a reflection map in the garage;
  something cheaper on track.
- **Far cars:** half-size versions (merge 2 x 2 x 2 cubes), free levels of
  detail.
- **Estimate, not measured:** a 22-per-metre car ~7,000-12,000 triangles
  after merging (inside the 5,000-15,000 range above); 44 per metre about 4
  times that, too heavy for a full field on a phone without far-car
  versions. A test would measure it.

**Seen in the screenshots, worth a thought later (not proposed):** cars you
don't own shown in white primer at the dealer.

**The AE86 test (owner, Dec 15: "Make the test car at 22 per metre but
let's go with the ae86"; on the phone tonight):**
- **What was made:** the Trueno hatch at 22 cubes per metre, 93 x 36 x 29
  cubes (4,205 x 1,625 x 1,335 mm, Wikipedia's figures from Toyota), 36,192
  cubes in the body. Pictures, a `.vox` file and a spin page (drag, pinch,
  8 paints, round or cube wheels): https://claude.ai/artifact/CcfNbL9DxDeY6vgwMNWQX8
  (private). Files kept in `docs/art/voxel-test/`, the scripts in
  `tools/voxel/` (its README says how to run them).
- **How:** the side outline and windows sampled from the game's own sprite
  (`sheet_hachi.js`); the rest by rules set from photos (Wikimedia Commons,
  references only): plan-view corners, a flat cabin side with black pillars,
  the panda bands (black lower, a white stripe, a black strip), the front
  (closed pop-up lids, the black slot, amber and clear lamps) and the rear
  (the tail-lamp band, the black middle), a hollow cabin with seats, a dash
  and a right-hand wheel, mirrors, door shut lines.
- **Drawing it:** greedy meshing with corner shadows: **about 7,600
  triangles** for the body (about 9,100 with cube wheels), inside the
  5,000-15,000 phone range; the mesh builds in about 0.1 s on a desktop.
  Glossy clear-coat paint with a studio reflection map, soft shadows, round
  wheels (a lathed tire and a textured 6-hole rim). Repainting is one colour
  change; the shut lines follow it.
- **What worked:** flat glass sides with blacked-out pillars (the first try,
  with the roof stepping in every couple of rows, looked like stacked
  plates); the sprite as the side outline; the bands and lamps read at this
  size.
- **Weak points:** the hood and windshield come out as terraces (part of
  the look, but busy); the hatch sides are stair-stepped; the nose is boxy
  (no top or front drawings); the cabin is hard to see; the `.vox`
  materials (glass, metal, gloss) haven't been checked in MagicaVoxel.
- **Found on the way:** the game's AE86 sprite is about 10% taller than
  the real car (its roof at 1.48 m against 1.335 m); the test squashes it
  above the axles. Other sprites may be the same: worth a check if the art
  is redone.
- **For other cars:** the outline, cabin, arches, shading and meshing are
  automatic; the bands and the front and rear faces are per-car rules (a
  short spec per car).
- **What it cost (measured from the session log, Dec 15):** about 24
  minutes from the owner's message to the pictures and the spin page; 68
  steps, about 117,000 tokens written, about 19.6 million re-read from the
  cache (the session's ~290,000-token context re-read at every step). About
  the same as the street-launch build (22 million re-read, 26,000 written,
  when the context was larger still). Most of it built the tools (the
  sampler, the mesher, the viewer, the `.vox` writer, the spin page), which
  the next cars reuse.
- **Owner's follow-ups (Dec 15):** fix the A-pillar (white, looking right)
  and the headlights; is it feasible for all the cars, or too much usage?
  Options given:
  - **A-pillar:** (a) a clean one-cube white pillar along the windshield
    edge with the black moulding inside it (the jagged white came from the
    cabin's front corners rounding inward as they rise; recommended);
    (b) finer cubes (~30 per metre) for smoother diagonals everywhere;
    (c) placed by hand in MagicaVoxel.
  - **Headlights** (the Trueno's pop-ups, modelled closed, don't read):
    (a) closed but clearer: raised lids with a seam round them and the
    black lamp face under each lid only; (b) open: the pop-ups up, showing
    the rectangular lamps; (c) both, swapped (closed in the garage and by
    day, open at night and in races): a small feature, a question.
  - **All the cars:** each car reuses the tools; its own rules (front,
    rear, bands, special shapes) plus a render and a fix round, about 10-15
    steps. In a fresh session (a small context) that's roughly 1/10 to 1/20
    of the AE86 test each, so all 45 about 2-4 AE86 tests' worth (estimate).
    Odd shapes (the Beetle, the 911, the Bel Air, the Willys, the dragster,
    the Pro Mod, the pickups, the open cars) cost more. The real limit is
    quality, not tokens: without top and front shapes each nose comes out
    boxy, so each car needs front and top references and the owner's eye.
    The body kits (stock + 5 per slot, two wide bodies: ~1,000 parts for 45
    cars) are the big multiplier; on a voxel grid a kit style could be a
    rule applied to each car's own outline. Putting voxel cars into the
    game (garage, 3D races, the drag side) is separate work.

**Round 2 (owner, Dec 15: "Clean white pillar, both for headlights, then do
a check for better images, checked used car listings if we can use them
maybe idk, then do another quality improvement pass"; and "our car is the
pop up version"):**
- **References found:** Toyota's own **Trueno** brochure (scans on
  steemit.com, ~1983): the 3-door GT-APEX front (closed pop-ups, the
  TRUENO grille, the amber and clear corner lamps beside it), the open
  pop-up (a rectangular lamp in a black housing), the rear (lamps, the
  hatch's black lip spoiler) and its spec page with front, rear, top and
  side drawings (small). The Levin brochure (banpei.net) has a sharper
  three-view and the spec table (tread 1,355 front / 1,350 rear, ground
  clearance 155 mm), but the **Levin is the fixed-headlight car**: its nose
  doesn't apply (owner caught it); only the body behind the nose is shared.
  Wikimedia Commons is rate-limiting this container's connection.
- **Used-car listings:** Bring a Trailer's terms forbid any robot, crawler
  or data-gathering tool, "automated or manual", to access or copy its
  content, so I don't pull its photos (its robots file also bars its search
  pages; I fetched one search page before reading that, and stopped). Cars &
  Bids and Goo-net refuse scripts (403 / 429). Photos are the
  photographer's; looking at them to model a car is normal practice
  (nothing is copied into the game), so the owner can screenshot listing
  angles and send them as references. Brochures and Commons photos stay the
  first choice.
- **Built:** a clean white A-pillar (no inward rounding on the cabin; the
  pillar one cube wide in body colour, the black moulding inside it); the
  Trueno front from its brochure (lids, a black line, the grille between
  amber and clear corner lamps that wrap round the corner, the bumper top,
  the rub strip and the stripe); the rear lamps (amber and clear outside,
  red, smoked, the black middle); the hatch's black lip spoiler; **pop-ups
  both ways**: a second version with them up (a black housing, a
  rectangular lamp, the lid on top), shown at night on the spin page with
  the lamps lit and their beams on the floor. Two `.vox` files (lights down,
  lights up). 6,420 triangles (the straighter cabin merges better).

**Round 3 (owner, Dec 15: "Keep going on the 86, do another round fixing
anything you think needs fixing"):**
- **Checked against Toyota's factory side drawing** (the 3-door's spec page,
  read on a 10 cm grid; it matches the real height, 1,335 mm, so the scale is
  sound): the game sprite's proportions were off in places. Fixed from the
  drawing: the side windows (glass from the 0.90 m belt to about 1.27 m,
  they stopped at 1.18), the tail (the hatch's end at 1.0 m, it was about two
  cubes low), the hood (about one cube too high along its length), the
  wheel arches (top at about 0.65 m), a thin B-pillar between black frames,
  the quarter window running back under the roof rail, the door's shut lines,
  handle and mirror, the seats, dash and wheel moved forward to where the
  drawing has them. The Trueno's nose stays from its own brochure.
- **Also:** the pop-up lids are now full panels to the front edge with the
  black lamp line under them (they read as pop-ups now); crisp fender tops
  (no rounding on the hood, less noise); the black spoiler along the hatch's
  trailing edge; the rear plate's black recess. About 6,000 triangles.
- **Left as is:** the hood's steps (the real hood falls about 20 cm, which is
  four cubes: the voxel look); the mirror's shadow on the door.

**Round 4 (owner, Dec 15: "Take another look at the hood and front end, pop
up headlights are super boxy, bulge is odd. Lmk if you have enough for
reference material or not"):**
- **New references** (Wikimedia Commons, through its category pages; its
  search is rate-limiting this connection): a US pop-up Corolla hatch from
  above ("Toyota Corolla SR5 hatch front": the closed lids lie **flush** in the
  hood, drawn only by their shut lines) and a panda Trueno from the front
  ("Right (hand) Drive AE86", Flickr/Moto@Club4AG: under the white hood edge
  the whole nose is black, with the amber corner lamps wrapping round and
  clear lamps in the bumper); the brochure's straight-on close-up of an open
  pop-up (a rectangular lens in a black housing, the lid above).
- **Fixed:** the lids flush (the raised panel was the odd bulge), outlined by
  shut lines; the nose black under the hood edge (the closed lamps' faces,
  the grille, the bumper), amber corner lamps that wrap round, clear lamps in
  the bumper; the side's white stripe no longer runs across the front; the
  open units slimmer (two cubes deep, the lens two rows high in a black
  housing, the lid on top reaching back). About 5,900 triangles.
- **Still missing:** a side photo of a Trueno with its lights up, to set the
  open units' tilt and depth (asked the owner).
- **Round 5 (owner, Dec 15: "The pop up basically are hinged on the side
  that is towards the windshield and pop up the front only to reveal the
  light that was tucked down. The side view is more or less a triangle"):**
  the open units rebuilt as wedges: each lid hinges at its back edge (flush
  there), its front raised three cubes, the black housing filling the
  triangle under it, the lamp facing forward under the lid's front edge.
- **Round 6 (owner, Dec 15: "one more pass on the front and rear ends as a
  whole, bumper mostly for the front but try and get the rear looking a bit
  more recognizable in the lights"):** two rear designs exist: the later
  full-width smoked band (Commons "Toyota SPRINTER TRUENO 3door (AE86) rear")
  and the early separate lamps (Commons "Initial_D!.jpg", the 1983 brochure).
  Used the early one, matching our panda car: amber ends that wrap round, red
  lamps each with a white reversing light, a black middle panel, the white
  panel under them, black bumpers wrapping to the arches, the black spoiler
  sticking out behind the hatch with its edge turned up. The front bumper
  (the panda photo): the centre intake's slats, small clear lamps, a chin
  slot, black to the arches; the grille a touch lighter so it shows. Fixed
  three colouring slips (the lamps' middle row and the bumper top took the
  top-surface colour; the floor behind the valance defaulted to white).

**A higher cube count? (owner, Dec 15, two more screenshots of the other
game: "I think that other game is using a way higher voxel count. Can we look
into whether it's feasible to use a count similar to theirs and still do what
we want in our game on a phone and maintain good performance?")**
- **Their density, measured from the screenshots** (cube steps against the
  wheels and lamps; rough): about 40 cubes per metre (~2.5 cm), nearly twice
  our 22. That is about our sprites' own scale, **44 per metre**, where one
  cube would be one sprite pixel: the voxel car's side view could *be* the
  drag sprite.
- **Measured on the AE86 at 44 per metre** (our car doubled and its steps
  smoothed, `tools/voxel/upscale.py`: the shape and cost of a 44 model, not a
  finished one): about **278,000 cubes** (8 times), but only **~17,900
  triangles** after merging (3 times, from ~6,000), ~27,000 a frame with the
  wheels and the shadow pass. Twelve on a grid: ~183,000 triangles a frame.
  The mesh builds in ~0.2 s on a desktop (~0.3 s in the phone-sized test
  browser); the voxel data is ~380 KB a car raw, ~15 KB gzipped.
- **The phone test** (spin page v7: 22 or 44 per metre, 1, 6 or 12 cars,
  shadows on, frames a second shown): the test browser here has no graphics
  chip, so only the owner's phone (Android, a Motorola Edge 5G UW (2021)) gives a real number.
- **What it would take:** build the meshes once at publish time (or once per
  car and keep them) rather than at a race's start; far-away cars drawn from
  a half-size copy (made automatically); MagicaVoxel's 256-cube limit fits a
  car at 44 (the AE86 is 186 long, a pickup ~242), only the dragster needs
  two parts; the real cost is modelling time: four times the surface to
  shape and detail per car.
- **Owner's phone (Dec 15): 60 frames a second on every setting**, 44 per
  metre with 12 cars included. So 44 is fine on his phone.
- **Owner asked: build at 22 and switch every car to 44, to save build
  time?** My view: yes in spirit, but switch by **rebuilding, not by
  doubling the cubes**. The builder's shapes come from measurements in
  metres (the factory profile, the window lines, the lamp sizes); turn the
  rest of its rules (which still name cube rows) into metres too, once, and
  any car can be drafted and checked at 22 (quick to render and review)
  then built at 44 from the same rules, with true 44 curves rather than
  doubled 22 steps. Then a short 44-only polish for what only shows at 44
  (thin trims and seals, lamp shapes, seams, slimmer pillars). Doubling (the
  test's way) stays the fallback for anything hand-edited at 22. The 22
  version is kept either way: it's the far-away level of detail. Honest
  saving: the render-and-check rounds at 22 are faster; the reference work,
  the design calls and the owner's review rounds cost the same.
- **Owner's pick (Dec 15): "Go ahead with 1, rebuild the 44 from the 22. I
  think with the monte we will do it the other way and just have you build
  the 44 from scratch so we can compare."** Done: `tools/voxel/build_m.py`
  holds every rule in metres. At 22 it rebuilds the approved car exactly
  (14 of ~35,000 cubes differ: the lids' shut lines, made one cube thin on
  purpose). At 44: ~264,000 cubes, **~14,500 triangles** (fewer than the
  doubled test's 17,900: flat glass and panels merge better), built in ~4 s
  on a desktop, ~0.36 s for the page to mesh it in the phone-sized test
  browser. What 44 adds (only where the grid is fine): the grille's and the
  intake's slats, the tail lamps' black surrounds, a one-cube pinstripe and
  window frames, thinner shut lines, parked wipers, finer steps everywhere.
  The spin page (v8) opens at 44, with 22 one tap away; 12 cars at 44 now
  draw ~250,000 triangles a frame (worth a re-run of the phone test).
- **The Monte: built straight at 44 from scratch,** to compare the two ways.
- **Owner (Dec 15): still 60 fps; "take another look at the roof. I like the
  hood. The rear hatch could use a look as well."** Found: from the side the
  white band above the door windows was about twice the real roof edge;
  from behind the roof's edges stepped down in shelves (the glass's
  tumblehome); the hatch glass met the roof with no seal. Tried leaning the
  side glass in: its steps' tops caught the light as white stripes across the
  windows, so the glass stays upright and only the roof's edge rolls over
  (8.5 cm radius above 1.25 m). Also: the door and quarter glass reach 1.25 m
  (a thinner roof edge), a black seal where the hatch glass meets the roof,
  the black spoiler from the glass's foot to the trailing edge (a white strip
  in front of it was tried and dropped: the photo has none). The hood is
  untouched. ~14,000 triangles; spin page v9.
- **Owner (Dec 15): "I think this looks worse tbh. Let's try and match it
  closely to our ref photos and look for more if we need a better angle.
  Where did we get our used car pics, can we use them?"** Answer: we used
  no listing photos (Bring a Trailer's terms forbid any automated tool;
  Cars & Bids and Goo-net block scripts); ours come from Wikimedia Commons,
  Toyota's brochures and Wikipedia. Listing photos work as references only
  if the owner screenshots and sends them. **Round 10 (rebuilt from v8):**
  - **Matched cameras:** a small fitter (`tools/voxel/camfit.py`) solves
    the camera of a photo from points we know (the 330 x 165 mm plate's
    corners, the lamps' corners, a wheel, a mirror); the model is then
    rendered from that exact camera and laid over the photo (Commons
    big1 "AE86 前期リア" and big2, the 1983 GT-APEX). Within ~10 px.
  - **The cabin leans in:** Toyota's front-view drawing (Levin brochure
    3-view) gives the cabin's half-width at each height: 0.735 m at the
    window line, 0.687 at 1.02 m, 0.614 at 1.17, 0.542 at 1.28, a 0.95 m
    flat roof. Ours stood almost upright to 1.15 m, so the roof came out
    too wide and boxy. Now drawn from that table (`TUMBLE`); the v9 rolled
    roof edge is gone. The hood is unchanged.
  - **The hatch:** no spoiler on the factory car (the black one came from
    an Initial D replica photo); big glass in a black rubber frame, 1.22 m
    wide at its foot and ~1.0 m at the roof (top view, photos), thin white
    C-pillars at the top, wide at the foot; a parked rear wiper.
  - **The tail (heights fitted with the plate):** lamps 0.665-0.82 m in a
    black garnish across the tail, amber outer quarter, a grey reversing
    lens (dark at night), a blank plate in the middle, a black band under
    the lamps, a white bumper (0.50-0.62) over a black lower half down to
    0.36; the amber wraps only round the corner.
- **"Their cube count is higher" (owner, Dec 15).** My first answer (42-46
  per metre, from a tyre and a plate) was wrong: it counted steps that were
  2 to 3 cubes wide. Rendered side by side at their screen size with the
  front wheel the same size, their steps match our **66 per metre** (the
  window edges agree: ~65-70). The AE86 at 66: ~873,000 cubes, **~25,700
  triangles** (flat faces merge, so 1.7x the 44, not 2.25x), built in 12 s.
  Too long for one MagicaVoxel model (256 a side): .vox files stay at 22 and
  44 for now. **Owner: "I like the 66, looks so much better."** Spin page
  v10 opens at 66 with 22 / 44 / 66 to compare; the phone test at 66 (12
  cars ~310,000 triangles a frame) is the owner's to run.
- **Swappable parts (owner, Dec 15):** "take into account us eventually
  having these be modular and having swapable parts like underground 2 ...
  headlight tail lights body kits? Not looking to design extra visuals yet
  but ... set the groundwork." **Owner's picks:** set it up on the AE86 now;
  all four groups (body-kit panels, hood, head and tail lights, mount points
  for bolt-ons); **the Monte at 66 per metre.** Built (round 11; the car
  looks the same):
  - **Every cube is filed under a part**, cut along the real car's seams
    (`part_of()` in `build_m.py`), the stock car being "kit 0" as in NFSU2:
    the body; the front bumper (from the nose 0.25 m back, and its sides to
    the arches, below 0.545 m); the rear bumper (below 0.59 m, 0.30 m deep,
    and its sides); the side skirts (the sill's outer skin between the
    arches, below 0.30 m); the hood (inside its shut lines, cowl to nose);
    the headlights (the pop-ups' lids, housings and lamps, both states, and
    the corner lamps); the tail lights (lamps and their surrounds, and the
    ends round the corner); the mirrors; the exhaust tip.
  - **Mount points** for shared bolt-ons (`MOUNTS`, in metres, with the way
    they face and the part they're fixed to): wing (the hatch's trailing
    edge), roof scoop, hood scoop (on the hood, so a new hood carries its
    own), exhaust tips (on the rear bumper), both mirrors, the rear plate,
    a tow point (wheelie bar, chute).
  - **Files:** the JSON has the part of every cube and the mount points; the
    MagicaVoxel files hold each part as its own named object, so a part can
    be edited or swapped on its own. That also gives the 66 its .vox (its
    body in two halves, the limit being 256 cubes a side). All three sizes
    read back cube for cube (`voxcheck.py`).
  - **Spin page v11:** a Car / Parts switch (each part in its own colour,
    mount points as pink markers, a key below).
  - **How the game would use it (later, its own plan):** the garage puts
    the car together from the body plus the chosen part for each slot, then
    draws it as one model (the same cost as the stock car; paint covers
    every painted part). A kit part replaces the stock part's cubes and may
    reach past them (a deeper bumper). Saves keep today's slot choices
    (Style's skirt, bumpers, hood, spoiler, mirror, roof, tips) and map them
    onto parts.
  - **Not done (on purpose):** no new parts, no wide body (a whole-side
    swap, later), no grille slot, no game code.
- **Owner (Dec 15): still 60 fps at 66 with 12 cars. "Do another pass on
  the 86, look at the sides and how our hood replacement is drawn. Sides
  look flat and hood replacement section looks rough. After that run it by
  me, and we'll put it in the game for a play test before we do the monte.
  Let's make sure in a full race with these models a phone can handle it
  before we sink too much time."** Round 12:
  - **Sides:** the body's cross-section from Toyota's front-view drawing
    (its outline by height, scaled to 1,625 mm): widest (0.8125 m half) at
    0.60-0.66 m, leaning in to 0.754 at 0.85 (the window line), tucking under
    to 0.779 at 0.40 and the sill just inside the tyres. Was a flat wall from
    0.25 to 0.86 m. The steps now draw the curve as light lines on the doors
    and the rear quarters.
  - **Arches:** the black lips stand out 3 cm at 66 (2 cm at 44, none at 22),
    as on the photos' flared arches.
  - **Hood:** its shut lines are straight, 0.69 m from the middle (Toyota's
    top view), the same on every layer; the hood part follows them. Before,
    the edge followed the body's width at each height, so it zigzagged.
  - 66: ~849,000 cubes, **~31,000 triangles** (44: ~17,000; 22: ~6,400).
    Spin page v12.
- **Owner (Dec 15): 60 fps in races; "the 86 still has rough a and c
  pillars."** Round 13: the roughness was **holes**: at 66 the roof edges'
  rounding took two cubes off the second layer while the hollow cabin kept
  a shell only two cubes thick, so that layer vanished and the interior
  showed through, along the A-pillars, the C-pillars and the hatch's sides
  (at 44 it took one cube, so it only showed at 66). The cabin leans in
  (TUMBLE), so the rounding above the window line is gone, and the cabin is
  now hollowed to a skin two cubes thick from every open face (where a layer
  is much narrower than the one below, the one below keeps its top). No
  cube of the interior is open to the sky now (checked). The A-pillars read
  as solid white bands, the C-pillars as one white band from the hatch glass
  to the quarter window. 66: ~31,400 triangles. Spin page v13; the game's
  car file updated (`www/models/`).

**Open questions (for the owner):**
1. ~~Cube size~~: 22 per metre for the first test, then 44, now 66 (owner
   likes it, Dec 15). Pending: the phone test at 66.

2. Where: voxel cars everywhere (garage, circuits, drag strip), or the drag
   strip keeps 2D sprites rendered from them?
3. ~~A first test car~~: done (the AE86, Dec 15). What to change on it?
4. Who finishes the cars: me by script, the owner in MagicaVoxel, or both?

**Sources (Dec 14):**
- MagicaVoxel (licence on its page): https://ephtracy.github.io/ ,
  https://ephtracy.github.io/mv_main.html ; its file format:
  https://github.com/ephtracy/voxel-model (`MagicaVoxel-file-format-vox.txt`,
  `MagicaVoxel-file-format-vox-extension.txt`)
- Tripo stylization (Voxel, Lego, Voronoi):
  https://www.tripo3d.ai/features/ai-model-stylization ,
  https://www.tripo3d.ai/blog/how-to-achieve-different-artistic-styles ; the
  API's stylize task (LEGO / VOXEL / VORONOI / MINECRAFT, block size) as
  seen in community code: https://comfy.icu/node/TripoStylizeModel ,
  https://huggingface.co/spaces/CokoStatus/Coko/blob/main/comfy_api_nodes/apis/tripo_api.py
  (Tripo's own docs are behind a browser check; the session's Tripo tools
  have no stylize tool).
- Blender Remesh, Blocks mode:
  https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/remesh.html
- Greedy meshing: https://0fps.net/2012/06/30/meshing-in-a-minecraft-game/
- Voxel ambient occlusion:
  https://0fps.net/2013/07/03/ambient-occlusion-for-minecraft-like-worlds/
- The AE86's size (Dec 15): https://en.wikipedia.org/wiki/Toyota_AE86 (its
  infobox, citing Toyota's 75-years site); reference photos from Wikimedia
  Commons (not kept or shipped): "Toyota SPRINTER TRUENO 3door (AE86) front",
  "... rear", "Toyota SPRINTER TRUENO GT-APEX (E-AE86) ver.INITIAL D".

## The owner's words (Dec 9)
"Is there any way we could achieve the same goal but have it be actually like
Underground 2 where the body parts themselves swap, bumpers, wings, mirrors
etc? ... we may as well just chase perfection from the beginning ... make sure
we include our wide body kits ... Research Need for Speed, Midnight Club, Tokyo
Xtreme Racer and see how they built their car customization models and areas
... keep an updated list of what we're really looking for: realism, pixel art,
lots of modifications including bumper replacements, side skirt replacements,
wide bodies, quality variety of wings etc. All well detailed. All that will
translate into our 3D circuit racing well, and keep mods and cars recognizable
at absolute worst ... If we need to just model them all ourselves in Blender
we can."

## What we're looking for (the list; keep it current)
1. **Realistic cars:** real proportions and real body lines; each car
   recognizable at a glance, at the very worst still recognizable.
2. **Pixel art:** the 2D game stays pixel art at **44 px per metre** (owner,
   Dec 9).
3. **Real part swaps, Underground 2 style:** the parts themselves change, not
   stickers over a fixed car.
   - **Bumpers:** front and rear replaced.
   - **Side skirts:** replaced.
   - **Hoods:** vented, cowl, scoop, carbon.
   - **Wings and spoilers:** a quality variety (ducktail, lip, wicker bill,
     mid wing, GT wing, drag wing).
   - **Mirrors.**
   - **Roof scoops.**
   - **Exhaust tips.**
   - **Lights:** later.
4. **Wide bodies:** full widebody kits, plus the Wide Fenders part. Both make
   room for wider tires (`wide-fenders.md`).
5. **Mix and match:** any bumper with any skirt with any wing, per slot.
6. **Well detailed** in every part, not rough shapes.
7. **The same cars and parts in 3D** for the circuit races: what you build
   in the garage is what you drive.
8. **Paintable:** one paint colour drives every painted part. Carbon parts
   stay carbon. Vinyls later.
9. **The early-2000s feel:** NFSU2 / Midnight Club 3 / Tokyo Xtreme Racer era
   tuner parts, plus muscle (cowl hoods, wicker bills) and drag (wheelie bars,
   parachutes) parts.
10. **Phone friendly:** the cars must run smoothly on a phone in 2D and 3D.
11. **No real brand names or logos** on parts or cars (styles, not tuner
    names).

## How the classic games built it

### Need for Speed: Underground 2 (2004): the model to copy
From the modding documentation (the car part list in CarToolkit's
`Parts_Racer.txt` as published by NFS Modder's Corner, and the NFS:U2 Geometry
Compiler guide):
- **One file per car holds every part as its own mesh.** The stock car is
  "KIT00":
  - body; front bumper; rear bumper; skirt; hood; roof;
  - left and right mirrors; spoiler; head- and brake-lights;
  - doors; exhaust; engine; trunk (with the audio install).
- **Body kits are per car:** KIT01 to KIT24 and beyond are that car's own
  front bumper, rear bumper and skirt sets. They are modelled to that car's
  body, not shared.
- **Wide bodies are per car too:** KITW01 to KITW04 replace the whole body
  shell (and the doors).
- **Hoods and lights come in styles per car:** STYLE01, STYLE02... for hoods,
  headlights and brake lights.
- **Bolt-on parts are shared** and attach at **mount points**: small named
  boxes placed on each car (`_SPOILER00`, `_ROOF_SCOOP00`...), each tied to
  the part they sit on. Spoilers, roof scoops and neon use them. A shared
  spoiler takes the car's own paint through a "skin" material.
- **Each part has 3 or 4 levels of detail** (A to D: full detail near the
  camera, simpler far away).
- **The menu:** NFSU2 let you tune "almost everything, including side
  mirrors and lights" (Gamepressure). The categories:
  - spoilers, hoods, front and rear bumpers, side skirts, roof scoops;
  - side mirrors, head- and taillights, exhaust tips;
  - carbon parts, rims and wide body kits.

### Need for Speed: Underground (2003)
- **Wide body kits** replace the front and rear bumpers and the side skirts
  as a set (Strategy Wiki).

### Need for Speed: Carbon (2006): Autosculpt
- **Parts with shape sliders:** each Autosculpt part has a few points whose
  height, width and shape can be dragged. The parts: rims, front and rear
  bumpers, side skirts, hood, roof scoops, spoilers and exhaust tips.
- **Ready-made kits still exist** as "entire body kits for different cars"
  next to them.
- **The weakness players noticed:** sculpted parts and ready kits can't be
  mixed (Gamepressure). Lesson: let every slot mix with every other.
- **Possible later idea:** sliders on our parts (spoiler height and angle,
  bumper lip depth) are cheap to add once the parts are 3D.

### Midnight Club 3: DUB Edition (2005)
- **A Body Shop per car:** body upgrades (bumpers, spoilers) are specific to
  each vehicle. Luxury cars "typically feature 6 bumpers and spoilers";
  tuners have more (front bumpers up to number 20 unlock in club races).
- **DUB parts:** special kits locked behind club races.
- **Separate shops:** Performance Shop and a Detail Shop sit beside the Body
  Shop. Some exotics get no body parts at all.
- Source caveat: the Midnight Club and NFS fan wikis are behind a bot check,
  so this comes from search summaries of those pages. See "Blocked" below.

### Tokyo Xtreme Racer (2025)
- **Aero per car:** the customization covers aero bonnet, bumper, skirts and
  spoiler, plus wheels, chosen brake calipers (adjustable angle, twin
  calipers), alignment and a livery designer (Drifted, Jan 2025).
- **Real tuners' kits:** the full release adds licensed tuners' kits. Some,
  like Abflug's, are widebody kits that "completely transform OEM cars",
  with fenders, bumpers and vents over the entire car (Drifted, Sep 2025).

### Pixel Car Racer and 2D pixel car packs
- **Layered sprites:** customizable pixel cars are built as separate layers
  per part (hoods, spoilers, splitters, rear wings, bumpers), so parts swap
  and recolour (itch.io pack descriptions).
- No developer write-up for Pixel Car Racer itself was found.

### What it adds up to
- **Body panels are per car:** bumpers, skirts, hoods and wide bodies are
  modelled for each car. That's what makes a kitted car still look like
  itself.
- **Bolt-ons are shared:** wings, scoops, mirrors and tips are made once and
  placed with per-car mount points.
- **The stock car is just "kit 00"** in the same slot system.
- **Wide body is a whole-body swap,** not a sticker on the arches.
- **Every slot mixes with every other** (Carbon's split is the counter-example).

## Our slots (proposed)
Today the game has 6 drawn slots: skirt, rear bumper, front bumper, hood,
spoiler and mirror, plus roof, tips, vinyl and Wide Fenders.

| Slot | Per car or shared | First pass (per car) | Notes |
| --- | --- | --- | --- |
| Front bumper | per car | stock + 5 | street, sport, race styles; muscle and truck versions differ |
| Rear bumper | per car | stock + 5 | with diffuser / valance styles |
| Side skirts | per car | stock + 5 | |
| Hood | per car | stock + 5 | vented, cowl, carbon (scoop hoods for muscle) |
| Wide body | per car | 2 (overfender, smooth) | whole body sides; takes its own bumpers or fits the stock ones; wider tires |
| Wide Fenders | per car (fitted) | 1 | bolt-on flares, the existing part |
| Spoiler / wing | shared, mount point | library of ~12 | ducktail, lip, wicker bill, mid, GT, drag, truck bed |
| Roof scoop | shared, mount point | library of ~4 | |
| Hood scoop | shared, on the stock hood | library of ~4 | for cars without a scoop hood |
| Mirrors | stock per car, aftermarket shared | stock + 2 | |
| Exhaust tips | shared | library of ~4 | |
| Drag parts | shared | wheelie bar, parachute | drag career |
| Lights, grille | per car | later | |
| Wheels | shared | the current rims | already good (owner) |

## How we get there with our tools

### The options

| | **A. 2D only (PixelLab)** | **B. 3D first (Blender), 2D rendered from it** | **C. AI image-to-3D, cleaned up in Blender** |
| --- | --- | --- | --- |
| How | PixelLab draws each car and each part as pixel sprites; inpainting for per-car parts | each car and part modelled in Blender (NFSU2 structure); the 2D sprites are rendered from the 3D model | Tripo / Meshy / Rodin / Hunyuan3D make a base mesh from pictures; cut into parts and fixed in Blender |
| 2D and 3D match | no: the 3D cars would be separate work | **always, by construction** | yes, once cleaned up |
| Bumper / skirt / widebody swaps | per car, by inpainting (5-9 generations each) | per car, modelled | per car, modelled (the AI makes one closed shell) |
| Wings and bolt-ons | shared sprites | shared models with mount points | shared models |
| Detail and realism | good in 2D (AI) | as good as the modelling; pixel look from the render | variable: reviews say cleanup is most of the work; nothing found tested on cars |
| Cost | PixelLab Tier 2 (~$24 a month) | free tools; my time (your usage) | a paid account (yours) and cleanup time |
| Risk | parts drawn separately may not line up; no 3D | modelling time per car | lumpy, lopsided cars; merged wheels |

### My recommendation: B, 3D first, with PixelLab and AI as helpers
**Why:**
- **It's how the games you named did it:** separate part models per slot,
  mount points for the shared parts.
- **2D and 3D can never drift apart.** The pixel sprite is a picture of the
  exact 3D car, so every bumper, skirt, wing and wide body you fit in the
  garage is what you see on the strip and drive in the circuit races.
- **Pixel art from 3D is proven.** Dead Cells' art came from simple 3D
  models "rendered in a very small size and without antialiasing, giving us
  that pixelated look", lit with normal maps and a toon shader, so one artist
  could deliver "great looking pixel art without hand drawing each and every
  retake" (Thomas Vasseur, Game Developer). Blender has free tools for this
  (Lospec's Blender toolkit, Blender Studio's 3D pixel art file,
  open-source sprite renderers).
- **New parts are cheap once the car exists:** a new bumper is modelled once
  and appears in both 2D and 3D.

**The pipeline, step by step:**
1. **References:** real dimensions (we have length, wheelbase and track), plus
   side, top, front and rear drawings (the-blueprints.com / Getoutlines have
   them; used only as references to model from, never shipped) and photos.
2. **Model the stock car in Blender**, split the NFSU2 way:
   - body shell; front bumper; rear bumper; skirts; hood;
   - mirrors; glass; lights; wheels separate;
   - mount points for spoiler, roof scoop, hood scoop, tips, wheelie bar
     and parachute.
3. **Model the car's kit parts** (front and rear bumpers, skirts, hoods,
   wide body) against that body, so they fit like real parts.
4. **Shared library:** wings, scoops, mirrors and tips, modelled once,
   placed at each car's mount points (adjustable per car).
5. **Materials:**
   - **Paint:** one paint material using the green key, so the game
     repaints it in 2D and 3D.
   - **Carbon** and **black trim** as their own materials.
   - **Glass:** light blue, interior visible.
6. **2D render, per slot as its own layer:**
   - orthographic side camera at exactly 44 px per metre;
   - no antialiasing, toon shading in a few tones, a dark outline;
   - the paint rendered as shades of green;
   - the game stacks the layers (as `cars.js` does today with its drawn
     slots) and swaps one when you buy a part.
   - **Optional PixelLab pass** (faithful conversion, about 1 generation a
     layer) if the raw render looks too clean or too "3D".
7. **3D export:**
   - one glTF file per car with every part; the game shows the fitted ones
     (NFSU2's way);
   - **detail:** 5,000-15,000 triangles per car is the range mobile
     developers report as plenty;
   - **simpler versions for rivals further away** (NFSU2's A-D levels; a
     Forza tip: keep the most detail on the rear, the side you follow);
   - three.js loads glTF directly.
8. **Recognizable check:** each car rendered beside photos at the same angle
   (side, front, 3/4) before it goes in; you sign it off.

**What PixelLab does in this plan:**
- concept sketches of kit styles to model from;
- small textures (grilles, light lenses, badge-free details);
- an optional pixel pass on renders;
- part icons for the shop.
Tier 1 ($12 a month) is enough. Its 8 views aren't needed: Blender renders
any view exactly.

**What AI image-to-3D does (option C), only if B is too slow:** make a
starting shell from pictures, which I then cut into slots and clean up. Not
tested on cars yet; reviewers say cleanup is most of the cost.

### Option C in depth: an AI 3D base, finished in Blender (owner asked, Dec 9)
**How it works:**
1. We give an AI service pictures of the car: one, or better 2 to 4 views
   (front, side, back, 3/4).
2. In about a minute it returns a full 3D model with its colours painted on
   (a texture).
3. I bring it into Blender: make it perfectly symmetrical (keep the better
   half, mirror it), cut off its wheels (ours replace them), cut the body
   into our slots along the panel lines, set our materials (green paint
   key, glass, trim, carbon), shrink it to a phone-sized mesh, and add the
   mount points.
4. From there it's route B: kits, wide bodies, 2D renders, 3D export.

**The services** (prices from their own docs where readable, Dec 9):

| | Meshy | Tripo | Rodin (Hyper3D) | Hunyuan3D 2.1 |
| --- | --- | --- | --- | --- |
| One model from pictures | 20 credits (mesh), 30 with texture; ~1 min; up to 4 views on paid plans | ~40-50 credits (API $1 per 100) | ~$0.40 a model through API resellers; up to 5 pictures | free, open weights |
| Game-ready mesh | low-poly version with a normal map (+10); "Smart Topology" 100-30,000 faces, **comes split into parts**; Remesh free in the web app (Meshy's advice: under ~10,000 faces for mobile) | | quad meshes 4k-50k faces | |
| Splitting into parts | Auto Split: up to 10 named parts, 10 credits | | | |
| Plans | Free 100 credits a month (models CC BY 4.0: credit them); Pro ~$20 a month for 1,000 credits; Premium ~$40 for 3,000; Ultra ~$100 for 8,000; paid plans own the models outright | Pro ~$16-20 a month for ~3,000 credits; the free plan's commercial terms are unclear (its own pages disagree) | pay per model | needs a big graphics card (10 GB for the shape, ~29 GB with textures); none here; a custom Tencent licence |
| Read | docs read directly | docs need a browser (search summaries only) | reseller pages | GitHub / Hugging Face |

**Does it speed things up? Yes, for the hardest part:**
- The car's own body (the smooth curves, the roofline, the fenders) is the
  slowest and least certain part for me to build by script. An AI shell
  gets it in a minute, and the curves come from the pictures.
- **What it doesn't do:**
  - it doesn't make our kits: each car's 5 bumpers, skirts and hoods still
    have to fit that body exactly;
  - it doesn't cut the car into slots cleanly along real panel lines;
  - it doesn't guarantee symmetry, round wheel arches or a believable
    underside (Meshy's own car checklist says to check exactly those).
  Reviewers agree the cleanup is most of the work with any of these tools.
  So it saves time on the shell, and the slot work stays.
- **Kits from AI too?** Possible: a picture of the car wearing a kit becomes a
  second model, and I take its bumper and skirt pieces. But each kit would
  be a whole new car model (30-40 credits) that has to line up exactly with
  the stock one. Kits are simpler shapes than a whole body, so I'd model
  those myself to fit; the AI is worth it for the body.

**What it would cost:**
- **The body only, all 60 cars:** about 40-80 credits a car with a retry
  (multi-view + texture + low-poly), so ~2,400-4,800 credits: roughly 1-2
  months of Meshy Premium (~$40-80).
- **Kits from AI as well:** ~7 more models a car, ~20,000 credits in all
  (a few months of Ultra).

**The pictures we feed it:** our own, never real photos. Gemini makes the
car in our green paint from the front, side, back and 3/4 (free), or
PixelLab. Clean, realistic pictures on a plain background give the best
models.

**Accounts:** a Meshy (or Tripo) account would be yours (I don't make
accounts). Use the web app and send me the downloaded file, or save an API
key for me through the session's secure key form (Meshy's API needs Pro).

**Suggested test (the Monte):**
- Run the stock Monte through Meshy on the free plan (100 credits covers 2
  or 3 tries; CC BY is fine for a test).
- In parallel, I build the Monte's body by script.
- Compare both in renders (2D sprite and 3D, beside photos at the same
  angles), then pick: AI shell + my kits, or all mine.

### Every image-to-3D service compared (owner: "look into other similar services", Dec 9)
Prices and licences from each service's own pages where they could be
read (marked "own"), otherwise from reseller or review pages (marked
"secondary"). None of these has a published test on cars; the only fair
test is the same Monte pictures through each.

| Service | How we'd use it | Price | Several views? | Useful extras | Licence for a game we sell | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| **Meshy** | web app or API (Pro) | free 100 credits a month; Pro ~$20 for 1,000; a model 20-30 credits (own) | up to 4 (paid) | Smart Topology (game mesh, **split into parts**), Auto Split, free Remesh, low-poly + normal map | paid: you own it; free: CC BY (credit them) (own) | the most complete toolset for games |
| **Tripo** | web app, API | API ~$0.20-0.40 a model, quad option (fal, own); Pro ~$16-20 a month (secondary) | yes | quad meshes with a face limit | paid: commercial; free plan unclear (its pages disagree) | praised for clean, light topology |
| **Rodin (Hyper3D)** | web app; API on Business | Free (previews; $1.50 a credit); **Creator $30 a month, about 60 models**; Business $120, about 416 + API (own); $0.40 a model on fal (own) | up to 5 | quad meshes (High-Poly Quad on Business), very high detail | paid plans: broader export and usage rights (own) | usually ranked best for realism |
| **Hunyuan3D 3.x (Tencent)** | Tencent's web app (20 free a day, up to 4 views: Tencent's launch post, secondary), fal API $0.375 + $0.15 multi-view (own); open 2.x weights need a 10-29 GB graphics card | low | yes | PBR materials, set face count | **the open model's licence excludes the EU, UK and South Korea** and requires a licence above 1 million monthly users (own, the 2.0 licence); a game sold worldwide shouldn't ship its models unless the hosted terms say otherwise | strong quality, licence risk |
| **TRELLIS.2 (Microsoft)** | fal API $0.25-0.35 (own); open weights need a 24 GB card (own) | low | one picture | | MIT licence (own); one rendering library it uses is NVIDIA non-commercial (secondary) | best open-source option per reviews |
| **Seed3D (ByteDance)** | resellers only (WaveSpeed $0.35-0.80, secondary) | low | | | unclear | newer, little coverage |
| **Hitem3D** | web app, fal multi-view (own) | ~$0.73 a model (secondary) | yes | split-for-print tools | free: commercial with credit (its FAQ, secondary) | aimed at 3D printing |
| **Sloyd** | web app | Guest free (personal use only); **Plus $15 a month, unlimited (fair use), commercial**; Pro $50 adds multi-image (own blog, citing its pricing page) | Pro only | template generators, game-ready focus | Plus and Pro: commercial | flat price wins above ~40-50 models a month |
| **Kaedim** | service with human artists | Trial $50 for 5; **Indie $400 a month** for 20 geometries or 1 finished asset; Pro $1,200 (own) | | artists fix the models | commercial | far too expensive for 60 cars and kits |
| **CSM (Cube)** | web app, API on mid tiers | credit-based, prices not published (secondary) | | splits into components (uses Meta's segmenter) | unclear | parts splitting is interesting; pricing opaque |
| **Stable Fast 3D / SPAR3D (Stability)** | open weights | free under $1M revenue (Stability Community Licence, secondary) | one picture | fast, simple | free under $1M revenue a year | older, lower detail |
| **SAM 3D Objects (Meta)** | open weights (gated download) | free | one picture | | SAM Licence: commercial allowed (secondary) | for reconstructing real objects from photos |
| **N4D (Neural4D), Triverse** | web apps | Triverse paid from ~$4.99 (secondary) | Triverse up to 4-6 | | unclear | newer names in the leaderboards; not researched further |
| ~~Luma Genie~~ | | | | | | **shut down 1 Jan 2026** (Luma's own App Store notice, secondary) |

**Quality rankings:**
- **3D Arena:** a public Hugging Face leaderboard where people vote between
  two anonymous results; 123,243 votes across 19 models by June 2025 (its
  paper). Its live order changes; check it before choosing.
- **Another arena, quoted by Sloyd (Aug 2026):** the cheapest well-ranked
  models are ~$0.26-0.40 each (N4D-2.5, Triverse 3.0, Rodin Gen 2.5, Tripo
  3.1, Meshy 6).

**The cheapest way to find out which works on our cars: a bake-off on fal.ai**
(own pages):
- **One pay-as-you-go account runs most of these:**
  - Rodin 2.5: $0.40
  - Hunyuan 3.1 Pro: $0.375, +$0.15 multi-view
  - TRELLIS.2: $0.25-0.35
  - Tripo 2.5: $0.20-0.40, quad +$0.05
  - Meshy 6: $0.80
  - Hitem3D: multi-view
- **The same 4 Monte pictures through each, twice, is about $5-8.** With an
  API key saved through the session's secure key form, I run all of them
  myself, render every result side by side (2D sprite, 3D views, beside
  photos) and score symmetry, arches, panel lines and how cleanly it cuts
  into slots.
- **The winner then decides the plan:** its own subscription if we go with
  it (Rodin Creator ~60 models a month, Meshy, Tripo or Sloyd Plus flat), or
  no AI at all if my scripted body beats them.

**Ruled out:**
- **Kaedim:** cost.
- **Luma:** shut down.
- **Hunyuan's open weights:** territory licence.
- **Self-hosting anything:** needs a 10-29 GB graphics card we don't have.
  Renting one is possible but adds setup and cost.

### Who models, and honestly how good it will be
- **I'd model in Blender here in the cloud** (headless, by script; checked:
  Blender's Python module installs here and blender.org is reachable). I
  render pictures for you after each step.
- **You can open every `.blend` file** in Blender on your computer to look
  around or tweak by hand. The Blender add-on for Claude (`mcp-for-blender`)
  would let us work in the same scene live, if you want that later.
- **Honest expectation:** I get proportions, panel lines and clean
  PS2-era-plus shapes right. Smooth, complex curves (a C8's sides) take more
  rounds. Muscle cars, trucks and 80s-90s boxy cars come out best first. The
  Monte pilot will show the real level before we commit to 60 cars.
- **Buying ready-made models** is possible (marketplaces sell low-poly car
  packs), but quality and style vary, licences need checking, they rarely
  come split into kit parts, and real cars' designs raise licensing
  questions. Not recommended as the main route.

## Scope and phases (smallest first)
1. **Pilot, the '87 Monte Carlo SS:**
   - stock car;
   - 2 front bumpers, 2 rear bumpers, 2 skirts, 2 hoods;
   - 1 wide body;
   - 3 shared wings and 1 hood scoop.
   - Rendered as 2D layers and a 3D turntable, then shown in the game beside
     today's art. Your call on quality before anything else.
2. **Hero cars:** about 5 of the most played (career start cars and a
   couple of favourites), full first-pass kits (table above).
3. **The shared library** to about 12 wings, 4 roof scoops, 4 hood scoops,
   4 tips, mirrors, a wheelie bar and a parachute.
4. **The rest of the 60 cars,** in batches.
5. **Later:** lights and grilles, Carbon-style sliders, vinyls on 3D.

**The real cost is my time (your usage), not money:** each car with its kits
is a big piece of work. Phasing keeps it playable all the way.

## What changes in the game (to plan in detail after the pilot)
- `cars.js`: the drawn shapes give way to rendered sprite layers per slot.
  Paint stays a recolour of the green.
- `drive3d.js`: loads each car's glTF and shows its fitted parts instead of
  building the car from the side outline.
- **Body Shop:** slots per the table. Saves map today's tier parts (Street /
  Sport / Race) onto the nearest new part.
- **Rivals:** keep their looks via the same parts (their builds carry slot
  choices).
- **Wide body and Wide Fenders** keep their tire-width rules.

## Owner's answers (Dec 9)
- **Kits per car, first pass: stock + 5 per slot** (front bumper, rear
  bumper, skirts, hood).
- **Wide bodies: two styles per car:** a bolt-on overfender style and a
  smooth full widebody.
- **The blocked wikis: skip them.**
- **The route:** the owner asked for more on the AI 3D base + Blender route
  ("this sounds like it may speed things up a bit"): researched (Option C in
  depth); suggested a side-by-side test on the Monte. Then: "can we look into
  any other similar services?" and "hold off for now" on Meshy: researched
  every service (the comparison above); suggested a fal.ai bake-off when
  the owner is ready.

- **Tripo test (owner, Dec 9):** made a model from one front/side picture;
  "the rear end is a little wrong, but I don't mind it ... a good trial base";
  Tripo has a Christmas sale and the owner likes it. Asked for: GLB (plus
  the picture used and the settings); a model we ship should be generated on
  a paid plan (Tripo's own FAQ says free-plan models aren't for commercial
  use).

## Open questions (for the owner)
1. **The route:** B (3D first, 2D rendered from it)? Or another?
2. **The pilot:** the Monte with the scope above?
3. **Kits per car in the first pass:** stock + 3 per slot as in the table, or
   more?
4. **Wide body:** one per car to start, or two (a bolt-on flare style and a
   full smooth widebody)?
5. **PixelLab:** Tier 1 for textures, concepts and icons, or wait until the
   pilot shows it's needed?

## Blocked sources
- The NFS fan wiki (nfs.fandom.com) and the Midnight Club wiki
  (midnightclub.fandom.com) answer scripts with a bot check, so their
  customization pages couldn't be read directly. Their content is covered
  here only through search summaries, and the NFSU2 structure comes from the
  modding docs instead.
- **Ask the owner:** paste those pages, or skip them (the modding docs
  already give the structure)?
- **Car reference photos (owner, Dec 18):** when a photo site blocks tools,
  Brandon sends screenshots, as long as the photos can legally be used as
  reference. Reference photos are for building only and never go into the
  game.

## Sources
- Service survey: Rodin pricing https://hyper3d.ai/pricing ; Sloyd pricing
  https://www.sloyd.ai/blog/ai-3d-model-generator-pricing ; Kaedim plans
  https://kaedim3d.com/plans ; Hunyuan3D 2.0 licence
  https://huggingface.co/tencent/Hunyuan3D-2/blob/main/LICENSE ; Tencent Hunyuan
  3D launch https://www.tencent.com/en-us/articles/2202235.html ; TRELLIS.2
  https://huggingface.co/microsoft/TRELLIS.2-4B ; Stability licence
  https://stability.ai/license ; SAM 3D https://huggingface.co/facebook/sam-3d-objects ;
  Hitem3D FAQ https://www.hitem3d.ai/ai-faq/what-is-hitem3ds-pricing-model ;
  Seed3D https://wavespeed.ai/models/bytedance/seed3d-2.0/image-to-3d ; CSM
  https://www.csm.ai/ ; Luma Genie sunset (review)
  https://www.fast.io/resources/luma-ai-review-2026.md ; Neural4D
  https://neural4d.com/ ; 3D Arena paper https://arxiv.org/abs/2506.18787 ;
  fal.ai model pages: https://fal.ai/models/fal-ai/hyper3d/rodin/v2.5 ,
  https://fal.ai/models/fal-ai/hunyuan-3d/v3.1/pro/image-to-3d ,
  https://fal.ai/models/fal-ai/trellis-2 ,
  https://fal.ai/models/tripo3d/tripo/v2.5/image-to-3d ,
  https://fal.ai/models/fal-ai/meshy/v6-preview/image-to-3d ,
  https://fal.ai/models/hitem3d/hi3d/multi-view-to-3d
- Meshy docs (pricing, licensing, Image to 3D, Smart Topology, Auto Split,
  Remesh): https://docs.meshy.ai/en/webapp/pricing ,
  https://docs.meshy.ai/en/api/pricing ,
  https://docs.meshy.ai/en/webapp/image-to-3d ,
  https://docs.meshy.ai/en/webapp/guides/3d-model/auto-split ,
  https://docs.meshy.ai/en/webapp/guides/3d-model/remesh ; plan prices
  (secondary): https://stacksheriff.com/ai-tools/meshy-ai-pricing/
- Tripo pricing and licence (Tripo's blog; docs need a browser):
  https://www.tripo3d.ai/blog/commercial-use-ai-3d-models ,
  https://www.tripo3d.ai/product-doc/getting-started/pricing-credits
- Rodin through resellers: https://fal.ai/models/fal-ai/hyper3d/rodin/v2/api
- Hunyuan3D 2.1 (requirements, licence):
  https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2.1/main/README.md ,
  https://huggingface.co/tencent/Hunyuan3D-2.1
- Meshy's car checklist (symmetry, arches): https://www.meshy.ai/tutorials/how-to-make-and-print-a-car-3d-model
- NFSU2 car part list (CarToolkit `Parts_Racer.txt`), NFS Modder's Corner:
  https://nfsmodderscorner.blogspot.com/p/need-for-speed-underground-2.html
- NFS:U2 Geometry Compiler usage (mount points, KITW copies):
  https://nfs-tools.blogspot.com/2010/01/nfsu2-geometry-compiler-usage.html
- NFSU2 converter (KIT00/BASE split, extra bumpers):
  https://github.com/dinhow/nfsu2-car-tools
- NFS Carbon visual tuning and Autosculpt (Gamepressure):
  https://www.gamepressure.com/needforspeedcarbon/visual-tuning/z7b14
- NFS Underground upgrades and parts (Strategy Wiki):
  https://strategywiki.org/wiki/Need_for_Speed:_Underground/Upgrades_and_Parts
- Midnight Club Body Shop (via search summaries):
  https://midnightclub.fandom.com/wiki/Body_Shop ,
  https://midnightclub.fandom.com/wiki/Body_Shop/Body_Upgrades_(Tuners)
- Tokyo Xtreme Racer customization (Drifted):
  https://www.drifted.com/tokyo-xtreme-racers-tuning-customization-revealed/ ,
  https://www.drifted.com/tokyo-xtreme-racer-announces-golden-era-jdm-aero-and-tuning-legends-for-full-release/
- Dead Cells' 3D-to-pixel-art pipeline (Thomas Vasseur, Game Developer):
  https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-
- Blender Studio, 3D pixel art in Blender: https://studio.blender.org/blog/3d-pixel-art-in-blender
- Lospec Blender toolkit: https://lospec.com/blender-toolkit ; open-source
  sprite renderer: https://github.com/coreway-labs/blender-sprite-render
- Vehicle detail levels (Microsoft / Simplygon, Forza tip):
  https://developer.microsoft.com/games/articles/2025/12/level-of-detail-vehicle-models-simplygon/
- Mobile car triangle budgets (forum reports):
  https://forums.unrealengine.com/t/polycount-of-vehicles-for-racing-games/17346 ,
  https://discussions.unity.com/t/what-would-be-an-ideal-poly-count-for-a-mobile-racing-game/673701
- AI image-to-3D comparisons (general, not car-tested):
  https://www.3daistudio.com/blog/rodin-2-5-vs-tripo-vs-hunyuan-3d-comparison
- Blueprint references: https://www.the-blueprints.com ,
  https://getoutlines.com/car-blueprints/license
- Pixel car sprite packs built as part layers (itch.io):
  https://patricio449.itch.io/car-pack-jdm-sprites-whit-tuning-parts
