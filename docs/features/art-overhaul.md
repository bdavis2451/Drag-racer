# Art overhaul: realistic pixel-art cars, per-car body kits, game-drawn wheels

**Dec 9: superseded by `car-art-plan.md`** (real part swaps like Underground 2,
3D first in Blender with the 2D sprites rendered from it). This file keeps
the history, the colour keys and the prompts.

Status: **parked Dec 1** (owner: "let's hold off for now ... I will get us
the subscription at some point"). No code. Everything needed to pick it
back up is below.

## How to pick it back up
1. The owner buys PixelLab (Tier 2, $24 for a month: images and edits up
   to 512 px) and saves the API key through the session's secure key form
   (host api.pixellab.ai, Bearer). Optional first: a free-trial test on the
   SRT-4 (40 fast generations, 200x200, fits the SRT-4 at 44 px/m).
2. Test on the SRT-4 (`srt4_stock.png` from Gemini is done, Nov 30, in the
   session's uploads; the owner keeps the original): PixelLab
   image-to-pixel-art, then parts by inpainting (a bumper, the flares, the
   factory wing taken off), shown repainted in the game.
3. If it looks right: the owner makes one Gemini stock picture per car
   (`docs/art/gemini_car_prompts.md`, the Stock prompts only); Claude makes
   the universal parts set and the per-car parts through the API.
4. carsheet.py v2 and the game changes (below), the 15 new cars, then the
   45 old ones.
- Waiting on the owner if PixelLab is dropped: the SRT-4 kit prompts
  (Gemini edits per car, the earlier plan) are ready in the same file.
- **Decided (owner, Dec 9): 44 px per metre.** First car through the
  pipeline: the '87 Monte Carlo SS (`docs/art/monte_prompts.md`: **PixelLab only**
  (owner, Dec 9), drawn at game size, kits as img2img edits of the stock
  sprite, 1 generation each; Gemini kept as the fallback; about 11-12
  generations with the 8 views).

## Kits rethink (owner, Dec 9: "a new image for each kit sounds like a lot of waste; I've had it make a sheet of aftermarket parts we may be able to swap; our current visual mods look rough, except the wheels")
Proposal (waiting on the owner):
- **Universal bolt-on parts, made once, used on every car:**
  - in side view almost every mod sits on the car rather than replacing it:
    spoilers and wings, hood scoops and cowl bulges, front lips and
    splitters, side skirts (stretched to the wheelbase), fender flares
    (sized to the arch), wheelie bars, parachutes;
  - each part drawn by PixelLab at its exact game size (44 px/m),
    transparent, with the car's own colours as the palette (1 generation
    each), rather than a big sheet shrunk down;
  - each car gets anchor points (trunk lid, hood, bumper bottom, rocker,
    arches), so any part fits any car: mix and match, Pixel Car Racer style.
- **Car-specific parts only where needed** (bumpers): Inpaint on the stock
  sprite, 5 generations a crop, later and for the popular cars first.
- **First test (~14 generations):** the stock Monte (3), then 3 spoilers,
  3 hood scoops, 2 lips, 2 skirts and a wheelie bar (11), placed on the
  Monte in a mock-up.

## Owner (Nov 30)
"Let's go with Gemini. I'd like to refine our art in general ... update all
of our older art models so they don't have wheels, that way there isn't any
art glitches around the wheels ... add decent looking additions for our
cosmetics, our current ones look rough ... truly realistic looking pixel art
vehicles, including modifications." And: "if we need to change anything in
our game to get better quality let's do it ... what do other games do that
works well for cosmetic parts."

## Decisions (owner, Nov 30)
- **Kits: edits per car** (stock picture + Street, Sport, Race edits in one
  Gemini chat), as proposed.
- **Wide fenders: their own Body Shop part**, and "make sure it works with
  our tire width aspect well. Have it allow wider tires, realistically of
  course. Make sure to research." Plan approved Nov 30: `wide-fenders.md`
  (the flares get their own Gemini edit per car; prompts updated).
- **The 45 existing cars: all of them, after the new 15 work** (stock
  pictures first, which fixes the wheel glitches, kits after).
- **No quick fix for the wheel glitches now**: wait for the new art.
- **Style: realistic** (owner, Nov 30, after the SRT-4 test: "I like the
  realistic models ... it didn't do well with the pixel art"). The game's
  tool turns the realistic picture into game pixels.

## First picture: SRT-4 stock (Nov 30)
- 1408x768 JPEG (as attached in the chat), car 1,101 px long. Background
  not exactly #FF00FF (mean 246,12,239, +-3): key by tolerance.
- Measured against the real car (length 4,430 mm): wheelbase 677 px =
  2,723 mm (real 2,667, +2%); tire 156 px = 627 mm (205/50R17: 637);
  overhangs 868 / 840 mm (real ~930 / 833); height ~1,467 mm (real
  1,422); both discs level, round. Proportions are right.
- Preview (scratch `preview_v2.py`): repaints cleanly by hue (blue, red,
  white); a magenta fringe on the bottom edge to clean up in the real
  tool; 88 px/m looks much sharper than today's 44 px/m shown 2x (a
  question for the owner).

## PixelLab (owner asked Nov 30: "could we not have it make the car and then the mods and section it all up and make it modular?")
Owner would pay for a month if it can be used commercially, works well and
is the final revision.
- **Plans** (api.pixellab.ai/get-subscriptions, the list the site's pricing
  loads, Nov 30): Tier 1 Pixel Apprentice $12/mo ($99/yr), Tier 2 Pixel
  Artisan $24/mo ($220/yr), Tier 3 Pixel Architect $50/mo ($500/yr).
  Plan cards (site script): free trial 40 fast generations, then 5 a day
  (store up to 20), images up to 200x200, inpainting, API and MCP access,
  commercial license; Tier 1 images up to 320x320; Tier 2 images and
  inpainting up to 512x512, priority queue. Monthly generation counts come
  from the server; third-party listings say 2,000 (T1) / 5,000 (T2)
  (respawnstack.com, techbloat.com). Unused generations carry over.
- **License**: "Use generations commercially in your games and other
  projects. The user owns the rights to the generations with the exception
  of using them to train models" (plan card); Terms (updated 2026-10-30)
  1.3 / 3.3: you own the copyright, commercial and non-commercial use; no
  tie to an active subscription stated (not said either way after
  cancelling). Programmatic use only through the official API (2.2).
- **API** (pixellab.ai/pixellab-api, v2): image-to-pixel-art (output up to
  320, Pro Flash takes sources up to 2048 px), text-to-image with an init
  image (Pixflux area 400x400, Bitforge 200x200 with a style image, Pro up
  to 512), **inpaint with a mask, "preserving every pixel outside it"**
  (200x200 basic, Pro Flash 256, Pro 512), edit with a text instruction,
  remove background. Estimated $0.006-0.15 a call. An MCP server for
  Claude Code (api.pixellab.ai/mcp); here the REST API with the key in the
  session's secure store is simpler.
- **Sizes for our cars**: at 44 px/m (today's art grid) a 4.4 m car is
  195 px, a crew-cab long-bed truck ~300 px, a dragster ~335 px: the trial
  (200) fits the SRT-4; Tier 2 (512) fits everything. 88 px/m (390-600 px)
  is past every tool for the long vehicles.
- **What it changes (proposal)**: (1) the owner makes one Gemini stock
  picture per car (Gemini knows the real models; free); (2) Claude turns it
  into real pixel art with PixelLab and makes the per-car parts by
  inpainting (only the part's area is redrawn, every other pixel stays, so
  the parts line up exactly: front and rear bumpers, flares, the factory
  wing taken off); (3) a universal parts set made once (wings, lips,
  splitters, diffusers, side blades, hood and roof scoops, tips, rims),
  fitted to each car by the tool, as real universal parts are. About 60
  Gemini pictures for all 60 cars instead of ~68 for the first 15 alone.
  Test first on the free trial with the SRT-4 (fits 200x200 at 44 px/m).

## Research
- **Google's prompting guides for Gemini's image model** (Google Developers
  blog, "How to prompt Gemini 2.5 Flash Image Generation for the best
  results"; Google Cloud blog, "Ultimate prompting guide for Nano Banana"):
  describe a scene in sentences, not keywords; say what it's for; start
  with a strong verb; camera terms; positive framing ("empty street", not
  "no cars"); edits: "change only X ... keep everything else exactly the
  same, preserving style, lighting and composition"; refine in the same
  chat; aspect ratios 1:1 to 21:9 (and 4:1, 8:1 on Nano Banana 2); up to 14
  reference images; web search for real-world accuracy.
- **Consistency:** the model is built to keep a subject's look across
  edits (Google blog, Gemini image editing tips); small shifts in scale can
  still happen (Adobe community report) -> align before cutting.
- **Sprite work with Gemini** (Ben Hoyle, roboticape.com, Mar 2026): no
  real transparency (flat chroma color with an exact hex, "no gradient /
  noise / shadow"); one subject per image is more accurate; cut by content.
- **Cosmetics in other games:** customizable 2D cars are built as layers,
  body, wheels, glass and details separate, so parts recolor and swap
  (pxlcrs.com asset notes; itch.io creators: separate front/rear bumper,
  hood, spoiler sprites); Pixel Car Racer shows hundreds of per-car kits,
  hoods and spoilers on the pixel silhouette (only third-party descriptions
  found; no developer write-up).
- **Wheels:** rotating a small pixel wheel flickers; games cycle a few
  pre-drawn spoke frames (PixelJoint forum, OpenGameArt packs). We draw
  rims large and make the frames from the big picture before shrinking.

## The approach (proposed)
1. **One Gemini chat per car:** the stock car, then three edits of that
   same picture (Street, Sport, Race kits, matching the Body Shop's three
   tiers). Edits keep the car identical, so each kit part is cut out by
   comparing it with the stock picture and swaps cleanly (mix and match).
2. **Keys in the picture:** body paint one solid green (#22AA44) -> the
   paint ramp (repaintable); tires as flat cyan discs (#00FFFF) -> exact
   wheel centers and sizes, cut out, the game draws its wheels; background
   flat magenta (#FF00FF); glass light-blue tinted with the interior
   visible (window tint can darken it).
3. **Realistic picture -> pixel art by our tool** (scaled to the game's
   grid, palette reduced, dark outline), or Gemini's own pixel-art style:
   the style test on the first car decides.
4. **Cup cars** (911 GT3 Cup, Huracan ST EVO): one picture each (race cars
   as raced; paint, vinyl and tint only).
5. **Wheels:** a sheet of 8 rims drawn face-on, turned into a few spoke
   frames each by our tool; the game keeps drawing the tire.

## What changes in the game (to plan once the first car's pictures are in)
- carsheet.py v2: single-car pictures; magenta and cyan keys; green paint;
  glass; aligning the kit edits to the stock picture and cutting the parts
  by slot (front bumper, rear bumper, skirts, hood, spoiler or wing, fender
  flares, roof); pixel conversion.
- cars.js: draw the per-car part sprites instead of the drawn kit shapes;
  the factory wing as its own layer (an aftermarket spoiler replaces it).
- A new Body Shop slot: **Wide Fenders**, with tire room (`wide-fenders.md`).
- Wheels: rim sprites with spoke frames.
- The 45 existing cars: redone the same way, in batches.

## Prompts
`docs/art/gemini_prompts_v2.md` (sent to the owner Nov 30): the method.
`docs/art/gemini_car_prompts.md` (Nov 30, owner asked for copy-paste
prompts, one car at a time): every prompt written out in full per car,
made by `tools/carart/make_prompts.py`. Kit lines tailored per car: the
factory wing replaced on the SRT-4, Civic Si, Type R, Eclipse and WS6;
roof spoilers on the hatchbacks (Mazdaspeed3, Mini); edits say "attach
the stock picture". Updated once the first car is tested.

The owner asked about connecting Claude to Gemini directly (Nov 30):
the Gemini API has no free tier for image models (Google AI Studio
pricing page, Nov 30: Nano Banana 2.1 about $0.034 a 1K picture, $0.05
2K; Nano Banana Pro about $0.134), so: an API key (paid, ~$5-10 for the
first 15 cars), driving their browser (free, slow), or attaching the
pictures in the chat. The owner chose copy-paste prompts, step by step.

## Sources
- developers.googleblog.com/how-to-prompt-gemini-2-5-flash-image-generation-for-the-best-results/
- cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana
- blog.google/products/gemini/image-generation-prompting-tips/
- roboticape.com/2026/03/07/generating-game-sprites-with-gemini-image-generation-nano-banana-pro-lessons-learned/
- pxlcrs.com/pixel-art-car-vehicle-assets-for-games/ ; itch.io/t/5394095 ; happymod (Pixel Car Racer description, weak source)
- pixeljoint.com forum (wheel frames) ; opengameart.org/content/pixel-art-jeep
- community.adobe.com (Nano Banana edit drift report)
