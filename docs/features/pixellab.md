# PixelLab: what it can do for Pixel Drag, and is a subscription worth it

Started Dec 8 (owner: "add this to a notes doc about pixellab ... see what
we can do with this pixellab thing. I know we can use it for awesome 2d
models, but im wondering if I should just get a subscription and we could
do 3d models if thats realistic"). The earlier research (Nov 30) and the
parked art plan are in `art-overhaul.md`; this file is the up-to-date view.

**Dec 9:** prompting notes, the 8 views and 3D, Blender: `pixellab-prompting.md`.

## Links
- **MCP docs (owner's link): https://api.pixellab.ai/mcp/docs** (the full
  tool guide, 1,500+ lines; read Dec 8)
- REST API v2 guide: https://www.pixellab.ai/llms.txt (same tools as REST)
- Terms: https://www.pixellab.ai/termsofservice
- Rotating a character (guide): https://www.pixellab.ai/docs/guides/rotating-a-character

## Setup (Dec 8)
- The owner gave the command; the server is added to this session's local
  Claude Code config (`claude mcp add pixellab https://api.pixellab.ai/mcp
  -t http -H "Authorization: Bearer ..."`), and reports **Connected**. The key
  is **not** in the repo.
- The cloud container is rebuilt for each new session, so a new session
  needs the server added again (the same command), or set up once in the
  environment's settings. The key was pasted into the chat: regenerating it
  on pixellab.ai after setup is the safe habit.
- **Account (get_balance, Dec 8): free trial, used up** (50 used of the 40
  plus daily bonus). The trial gives 5 more generations a night, stored up
  to 20 (10 available today). Music and sound effects need Tier 2.

## What it is
An AI pixel-art generator for games, driven from here through MCP tools:
jobs run in the background (30 s to 5 min) and come back as PNGs/ZIPs.
- **Images:** text to pixel art (up to 256 px a side on Pro Flash, 512 on
  Pro), **image to pixel art** (a photo or a Gemini render redrawn as clean
  pixel art), **edit** by instruction, **inpaint** (redraw only a masked
  area, every other pixel kept), remove background, reduce colours to a
  palette.
- **Objects and characters in 8 directions:** one view and its rotations
  (south, south-east, east ... at a "low top-down", "high top-down" or
  "side" camera); `rotate_image` turns our own sprite into 8 views.
- **Animation:** characters (walk, idle...), objects (ambient loops),
  frame-by-frame edits.
- **Normal maps** (`create_normal_map`): so a game engine can light a
  flat sprite as if it had depth (0.1 generation).
- **Tiles and maps:** top-down, side-scroller and isometric tilesets.
- **UI:** panels, buttons, button states; **fonts**; **portraits** with
  talking animations and lip-sync.
- **Music and sound effects** (Tier 2+): short clips and two-take tracks.
- **Pixel editor tools** (free): exact edits, drawing, inspecting.

**Licence:** you own the copyright of what you make, commercial use
included (Terms 1.3 and 3.3); the one limit is not using the output to
train other AI models. Programmatic use only through their official API
(2.2), which is what the MCP server is.

## 3D: realistic?
**PixelLab does not make 3D models.** Every tool returns flat pixel art
(confirmed in the tool guide and by PixelLab's own help agent, Dec 8:
"I find no PixelLab tool for generating 3D meshes"). Its "3D" is views:
8-direction rotations, isometric tiles, normal maps.

But our 3D races don't use separate 3D models: **each 3D car is built from
its 2D side picture** (`drive3d.js` `carShape`: the outline becomes the
body's profile, the glass the greenhouse, widths from the car's track,
wings and scoops read off the sprite). So:
1. **Better side art = better 3D cars, for free.** The art overhaul
   (realistic pixel cars, per-car kits) improves both views at once.
2. **Pixel textures on the 3D cars** (realistic, one build): PixelLab's
   rotations give a car's **front, rear and top** views; we'd map them onto
   the 3D car's nose, tail, hood and roof, so in 3D you see the real
   grille, headlights, taillights and paint lines instead of flat colour.
   That's the "pixel 3D" look (PS1 / early-2000s handheld racers), and it
   keeps the game pixel art. Cost: one 8-direction set per car (11
   generations at 200x88) plus our code.
3. **Track-side art for the 3D night circuits:** building fronts, signs,
   billboards, crowds and trees as pixel sprites standing in the 3D world,
   road and kerb tiles, with normal maps so the street lights light them.
4. **Real 3D meshes from another AI tool** (Meshy, Tripo and the like):
   not recommended: they make detailed meshes that wouldn't look like our
   pixel game, weigh far more on a phone, and real car shapes raise brand
   and likeness questions. Not researched further unless you want it.

## What else it could do for us
- **The art overhaul** (parked Dec 1, `art-overhaul.md`): Gemini makes a
  realistic stock picture per car (free); PixelLab converts it to clean
  pixel art (`image_to_pixelart_pro_flash`, 6 generations) and makes each
  kit part by inpainting on that same picture (bumpers, skirts, flares,
  wings, hoods: 6 each at car size), so parts line up exactly and swap.
- **Portraits for the texts from your people** (crew, rivals, Ray, the
  Kings): pixel portraits, even talking ones: the early-2000s "texts from
  your people" feel.
- **Shop and UI art:** part icons, wheels and rims (8 rotation frames for a
  spinning wheel), garage and strip backgrounds at night, menu panels.
- **Sound and music** (Tier 2+): UI sounds, air wrenches and garage
  ambience, crowd at the strip, menu music we'd own outright. Not engine
  sounds: ours come from real recordings and that's staying.

## What it costs
Plans (per PixelLab's help agent, Dec 8; the same as the Nov 30 check of
their plan list. The pricing page is drawn by script, so confirm on
pixellab.ai before buying):

| Plan | Price | Generations | Notes |
| --- | --- | --- | --- |
| Free trial | $0 | 40 once, then 5 a night (up to 20) | ours is used up |
| Tier 1 Pixel Apprentice | $12/month ($99/year) | 2,000 a month | images to 320 px, Pro tools |
| Tier 2 Pixel Artisan | $24/month ($220/year) | 5,000 a month | images and inpainting to 512 px, music and sound effects, priority |
| Tier 3 Pixel Architect | $50/month ($500/year) | 10,000 a month | |

Prices per job, for a car-sized picture (200x88 px at our 44 px a metre),
from the free quote tool:
- convert a render to pixel art: 6; one kit part by inpainting: 6;
  the car in 8 directions: 11 (6 image + 5 rotation); a normal map: 0.1.
- Longer than 256 px (trucks, dragsters: ~300-335 px) needs the Pro tools
  (10-25 a job, Tier 2 for 512 px).
- **One car with three kits and its 3D views: roughly 150-200** (about 20
  parts with retries, plus a conversion and one rotation set). **All 60
  cars: roughly 10,000-12,000**: two months of Tier 2 ($48), or one month
  of Tier 3 plus a bit. Portraits, icons and track-side art add a few
  thousand more.

## My take
- **For 3D models: no.** It won't make them, and we don't need it to: our
  3D cars come from the 2D art.
- **For the game's look: yes, when we restart the art overhaul.** It's the
  piece the parked plan was waiting on, it's cheap for what it does, the
  licence is clean for a game you sell, and the same subscription covers
  the 3D cars' textures, portraits, icons and (on Tier 2) sounds.
- **Which plan:** Tier 2, month to month, when the art work starts (not
  before: generations pile up unused otherwise). If you'd rather do all 60
  cars in one push, one month of Tier 3.
- **First, a free test:** the trial's nightly generations (10 today, up to
  20 stored) cover one conversion and one part (12). On the SRT-4 (your
  Gemini picture from Nov 30) that shows the real quality before you pay.

## Questions (for the owner)
1. Test first on the free nightly generations (the SRT-4: convert + one
   part), or go straight to a subscription?
2. When we pick the art overhaul back up: all 60 cars in one push (Tier 3
   for a month) or the 15 newest first (Tier 2)?
3. Textures on the 3D cars (front, rear, top views mapped onto them): want
   it in the art plan?
4. Portraits for the texts and the crews: in or out?
5. Music and UI sounds from it (Tier 2): interested?
