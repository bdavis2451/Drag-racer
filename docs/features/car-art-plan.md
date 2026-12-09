# Car art and customization: the plan (Dec 9, research; no code)

## Status
Research done, recommendation written, waiting on the owner. Supersedes the
2D-only approach in `art-overhaul.md` (kept for its history, colour keys and
prompts). Big work is otherwise on hold (usage); this is planning only.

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
  depth); suggested a side-by-side test on the Monte.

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

## Sources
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
