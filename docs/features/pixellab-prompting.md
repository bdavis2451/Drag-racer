# PixelLab prompting, and recognizable 3D cars (Dec 9: research notes)

## Status
Research only (owner, Dec 9: "research on pixel lab prompting... would the
8-sided view help us make our 3D models? is it worth a test run? I want our
3D models recognizable and of good quality... could I hook you up to
Blender?"). No generations spent, no code. Big work is on hold (usage), so
the test run below waits for the owner's go. Tools, plans and prices are in
`pixellab.md`.

## 1. Prompting PixelLab: what works
From PixelLab's own help agent and tool guide (Dec 9), plus our Dec 8 reading
of the full MCP docs.
- **Short, plain descriptions: 3 to 10 words work best.** Subject first,
  then its defining features and colours: "1970 muscle coupe, long hood,
  chrome bumpers, deep red". Name the era or style when it matters ("16-bit",
  "night street").
- **No technical instructions** ("at 32x32", "pixel perfect"): the tools set
  size and style themselves.
- **No negative prompts.** They're deprecated, and naming the thing you don't
  want can bring it in. Say what you do want.
- **Avoid mixed concepts** (two eras, two cars) in one prompt.
- **The style knobs are only on two tools and only nudge:** outline, shading,
  detail and view exist on `create_image_pixflux` (and outline, detail and
  view on `pixen`). Pro, Pro Flash, edit and inpaint have none. They "weakly
  guide", not guarantee.
- **Starting from our own picture beats a text prompt.** `init_image_strength`
  (pixflux / pixen; default 150, higher keeps more of ours),
  `image_to_pixelart_pro_flash` for a render, `inpaint_image` to redraw only
  one area (a bumper, a hood) while every other pixel stays.
- **One look across 60 cars:**
  - `create_image_pro_from_style` with 1 to 4 style images (our best cars as
    the anchor);
  - a fixed `palette` (every pixel from our colours);
  - `style_object_id` for 8-direction objects;
  - a `seed` to repeat a result.
  Keep one "house style" sheet and pass it to every job.
- **Vehicles are a known hard case** for rotations: the front and back look
  different, so the model has fewer cues. Detailed front and rear views come
  out worst.

## 2. The 8 views for our cars: which tool
- **Use `rotate_image` with our own side sprite** (direction east or west,
  view "side"): our side picture comes back unchanged and the other 7 are
  drawn to match it.
  - Cost: width x height x 8 / 65,536, so about **3 generations for a
    200x88 car**. Max 256x256 (trucks and dragsters at 300+ px would need
    scaling).
  - Add a front view we like through `direction_images` (up to 6 anchors,
    same canvas size) and the rest follow it.
- **Not `create_8_direction_object`:** it starts facing the camera (south),
  tops out at 168 px, and costs 25 generations at car size.
- **What the views are:** AI-drawn, not true rotations. PixelLab says
  proportions and details aren't guaranteed to match between angles.

## 3. Do the 8 views help make 3D models?
**As pictures to paint the models with and to look at: yes. As the shape
itself: no.**
- **Not the shape:** they're about 200 px of pixel art drawn by AI, a little
  different each angle. Carving a model out of 8 outlines gives a lumpy blob.
  It's also too coarse to measure from.
- **The shape comes from real numbers:** length, width, height, wheelbase
  and track (we have most of these), plus the side profile we already draw.
- **Where the views help:**
  - The **front and rear views become the textures** on the 3D car's nose and
    tail: the grille, headlights and taillights, which is what makes a car
    recognizable at a glance.
  - The **3/4 views are a check:** render our 3D car at the same angle, put
    the two side by side, and fix what reads wrong.

## 4. How to get recognizable, good-looking 3D cars
**Target the early-2000s look: low-poly with crisp pixel textures.** PS2-era
racers (Underground 2, Tokyo Xtreme Racer) used cars of a few thousand
triangles with small textures. That fits the goal exactly (pixel art plus
the era) and runs easily on a phone (10 cars at ~3,000 triangles is light).
- **Recognizable comes from three things, in order:**
  1. **Proportions:** real dimensions, wheels in the right place and the
     right size.
  2. **The silhouette:** the roofline, the greenhouse, the hood length, the
     fender shapes.
  3. **The face and tail:** grille, lights, bumpers. In a low-poly car this
     is mostly texture, which is where PixelLab comes in.
- **What we have today:** each 3D car is built from its 2D side picture
  (`drive3d.js`: the outline becomes the body, flat colours, no texture). It
  gets the side profile right, but from the front or 3/4 it's a box with that
  profile.
- **Three ways up, cheapest first:**
  - **A. Better automatic cars:** add a top-view outline and a front
    cross-section per car (from real dimensions), plus pixel textures on the
    nose, tail, sides and roof. Every car improves at once; no fender flares
    or hood bulges unless coded.
  - **B. Modelled cars (my pick for the hero cars):** I build each car in
    Blender from its dimensions and profile (about 1,500-4,000 triangles),
    with its PixelLab views as textures. It's exported as a file the game
    loads; a car without a model falls back to A. Best quality, but each car
    is a real piece of work, so we'd go in batches, most-played cars first.
  - **C. AI image-to-3D** (Meshy, Tripo, Hunyuan3D and the like: one picture
    in, a model out). Fast, but cars come out lumpy and lopsided with merged
    wheels, need cleanup and shrinking for a phone, and the services need an
    account (yours) or a GPU we don't have here. Worth a look only if B turns
    out too slow.
- **No badges or logos on the models**, same as the 2D art.

## 5. Blender: two ways
- **Here in the cloud (nothing to set up, checked Dec 9):** Blender runs
  without a screen in this container (its Python module `bpy` installs from
  PyPI; blender.org downloads are reachable). I write a script per car, render
  preview pictures to show you, and export a `.glb` the game loads
  (three.js reads glTF). This is enough for me to model.
- **On your computer, live** (only if you want to watch or tweak by hand):
  - Install Blender, plus the community Blender MCP add-on (`mcp-for-blender`,
    formerly `blender-mcp`; needs uv and Python 3.10+).
  - Run Claude Code on that same computer, since the add-on talks to the
    Blender running there.
  - You see the model being built and can grab and fix it yourself.
  - It runs Python inside Blender on your machine, so turn it on only while
    we work.
- **Hybrid:** I build here, you open the `.blend` file on your PC to tweak.

## 6. The test run (when usage allows; my recommendation)
1. Pick one car with a famous shape: the Charger or the Beetle.
2. `rotate_image` its side sprite: 8 views, about 3 free daily generations
   (15 available on Dec 9).
3. Build it in Blender here: real dimensions, our side profile, ~2,000
   triangles, the views as textures. Render 4 angles and a turntable.
4. Put it in the 3D drive beside today's model for a side-by-side screenshot.

Then decide: A for everyone, B for the hero cars, or both.

## 7. Top view, realism and proportions (owner's questions, Dec 9)
PixelLab's help agent, Dec 9:
- **No true straight-down view.** The views are side, low top-down and high
  top-down, and high top-down is still angled. Words like "bird's-eye" don't
  lock the camera.
- **The way to get one: give it the shape.** Draw a plain top silhouette at
  the car's real length and width (our 44 px per metre: a 4.8 x 1.9 m car is
  211 x 84 px), or render it from the Blender model. Then let
  `create_image_pixflux` paint over it with a high `init_image_strength` so
  it keeps our outline.
- **Best pipeline:** Blender gives the true shape from any angle (top, front,
  3/4); PixelLab only makes it pixel art, so proportions are never left to
  the AI.
- **"Realistic proportions" and numbers in the prompt** can nudge, but they
  aren't controls. Proportions come from the canvas and the picture we start
  from (our side sprites are already drawn to real size). A word like
  "realistic" or "stock" is fine as a style hint, next to the car's plain
  features.
- **How much a top view matters:** on a low-poly car the roof and hood are
  mostly paint and glass. The front and rear views carry most of the "that's
  a Charger".

## 8. Colours that make the art easy to bring into the game (Dec 9)
The keys from the art plan (`art-overhaul.md`, Nov 30) carry over:
- **Body paint: one solid green (#22AA44).** The game turns that green into
  the player's paint, shade for shade. It works the same on the 3D cars'
  textures. Green, because nothing else on a car is green (lights are red and
  amber, glass blue, trim black, grey and chrome).
- **Tires: flat cyan discs (#00FFFF).** They mark the exact wheel centres and
  sizes; the game cuts them out and draws its own wheels (fixes the wheel
  glitches). On 3D cars the wheels are separate pieces anyway.
- **Background: flat magenta (#FF00FF)** for Gemini pictures (Gemini can't do
  transparency). PixelLab can (`no_background`), so it doesn't need one.
- **Glass: light blue with the interior visible** (window tint darkens it).
- **New with PixelLab:** pass a fixed `palette` with the green paint ramp
  reserved (4 or 5 greens, plus greys, black, chrome, glass blues, light
  colours). Every paint pixel is then one of a known set, so repainting is
  exact, and all 60 cars share one look.

## Sources
- PixelLab help agent and tool references (`search_help`: rotate_image,
  create_8_direction_object, the prompting and controls table), Dec 9.
- PixelLab MCP docs: https://api.pixellab.ai/mcp/docs ; REST guide:
  https://www.pixellab.ai/llms.txt
- Blender MCP: https://github.com/ahujasid/blender-mcp (README: renamed to
  `mcp-for-blender`; `claude mcp add blender uvx mcp-for-blender`, then
  `uvx mcp-for-blender install-addon`).
- General AI pixel-art prompting (name the view, keep it short, name the
  style): https://www.sprite-ai.art/blog/advanced-prompting-tips
