# The notes' log (Nov 11 - Dec 12)

What `docs/NOTES.md` said at each step, newest first: every ship, every
answer from the owner, every long task's progress. Kept for history; the
live state is in `docs/NOTES.md`. New entries go at the top, one line each.

- **Dec 19 (voxel Monte, rough pass):** on the owner's go (relayed); the '83-88 SS roughed in from three photos of an '86 SS he sent (scratch only) at Chevrolet's figures: 1,109,381 cubes (+28%), 22,918 tris; a five-slot wheel face (0478f4e); side overlay good; stopped for his look. The Camaro's front and rear wait on his photos.
- **Dec 19 (voxel Camaro, rough pass):** the owner's rules: keep reference photos in scratch until the models are done, stripes are expected (fa3439c); the '98 Z28 coupe roughed in from a side photo, two 3/4s and a small four-view drawing at GM's figures: 1,054,278 cubes, 30,774 tris; side overlay good; front/rear photos blocked by Wikimedia's rate limit; stopped for his look before the Monte.
- **Dec 19 (voxel Fox round 5):** mirror shadows off in every viewer (e7d5239); the curve pass: plan from an overhead photo (scratch only), roof crown, rounded glass corners, windshield foot bow, hood ridge, wing ends swept; 946,998 cubes, 33,670 tris; stopped for the owner's look before the Camaro.
- **Dec 19 (privacy):** docs-only cleanup: his name -> "the owner", the exact phone model -> "the owner's Android test phone (2021 mid-range)", a time-zone stamp dropped; `docs/PRIVACY.md` (the rule, the check), pointed to from CLAUDE.md and the build skill. History not rewritten.
- **Dec 19 (voxel batch 1):** skill file, per-car builder, AE86 rebuilt cube for cube; the Fox built (7e70d81), then round 2 (e8ebd0b) reshaped from the '92 GT photos the owner sent (scratch only): 954,746 cubes, 25,748 tris; waiting on his OK, the Camaro on hold.
- **Dec 18-19:** docs only (the voxel car build skill and the owner's answers; the test phone: the owner's Android test phone (2021 mid-range); ghost duels cut; the 30-car list not final). Dec 19: Test race on the autopilot (Driver: You / Autopilot), web86_testauto; this session now holds the code side, planning in the owner's Duet chat.
- **Dec 16:** build 610 live (07a9173, tag build-610, CI green): surfaces + reworked rubber + landmarks; full run clean (85 lines, snapshot identical), then three fixes (Pixel Raceway's writing canvas, front-row water tanks, wider billboards) and the 3D group re-run clean; chat copy v216; screenshots https://claude.ai/artifact/2Gj1oyRBVLCXzEKtcZ8b11 sent to the owner.
- **Dec 16:** The owner on the surfaces shots: the rubber looked like one car's marks; go ahead with landmarks. Rubber reworked (worn band + many faint tyre lines); phase C built (drive3dlandmarks.js: all five tracks; the canyon got a scree shelf for its boulders); web85_landmarks (nothing low inside the walls); phase B's full run was clean (84 lines); B + C in a full run, then ship.
- **Dec 16:** build 609 live (launch, canyon, neon; 83/83). The owner (morning): canyon looks much better; go ahead with phase B. Built: pixel asphalt (race/street), rubber in braking zones, mown grass, gravel traps with GRAVEL on the dash, the airfield toned down (drive3dsurface.js); web84_surface.
- **Dec 16:** build 608 live (the playtest fixes, full run clean 82/82). Next update built and in its full run: the launch tie-in (owner: spin/bog), Canyon Run as a mountain road + one tunnel (owner's answers), downtown's basic neon (owner: door frames and trim).
- **Dec 16:** The owner's playtest of build 606 (doc 7Aeekj8DJWW1TYSKvxuS72): fixed the sky (no dithering: clean bands and stepped glows), clouds (round bottoms), mountains (faceted light, crisp snow), the off-track word, Route 99's windows (whole windows/floors), revving on the grid; canyon plan + questions sent; neon open.
- **Dec 16:** owner: the build number on the title screen and a Git tag per tester build. Number = commit count (604 test race, 605 skies); the publish workflow stamps and tags it (this session's Git can't push tags: refused); title/Settings/bug report show it.
- **Dec 16:** the skies pushed at the owner's ask before the full run finished (the 3D drive tests incl. web82_sky, the circuit career and the street start had passed); rollback: revert the skies commit.
- **Dec 15:** test race shipped (4d1466d, full run 81 lines clean, snapshot identical, CI green); the skies (phase A) built in a side copy (scratchpad `wwwdev`), merged after, second full run.
- **Dec 15:** maps polish: the owner picked all of A, B and C, backgrounds first; phase A started. New ask: a test race button (look into it, plan + questions).
- **Dec 15:** A and C pillars: the roughness was holes (the roof-edge rounding emptied the 2-cube shell's second layer at 66); rounding dropped above the window line, the cabin hollowed to a 2-cube skin from every open face; solid pillars; spin page v13, `www/models/` updated. Rivals' bouncing: measured in a 10-car race (body pitch/roll tiny, no weaving or surging vs your car, far-car switch once per rival, no catch-up): nothing found, asking for the owner's video.
- **Dec 15:** owner: 60 fps in races with the voxel cars. Next: the A and C pillars, a look at rivals bouncing ("rubberbanding kind of"), then a 3D-maps polish pass (audit, plan, picks).
- **Dec 15:** play test built (owner: all 10 as voxel AE86s, a far-car switch, on for everyone, glossy): `voxcar.js` (loader, typed-array mesher, clear-coat materials and a reflection map per race, LOD 66/22), `drive3d.js` hooks, a readout with the switch, the bug report line, the car files in `www/models/` (inline in the one-file copy); web80 test. Owner: the 86's A and C pillars next, after the play test.
- **Dec 15:** owner: 60 fps at 66 with 12 cars; sides look flat, the hood part rough; then a play test in the game before the Monte. Round 12: body cross-section from Toyota's front view (widest 0.60-0.66 m, leaning in and tucking under), flared arch lips, the hood on straight shut lines (0.69 m, top view); 66 = ~31k triangles; spin page v12.
- **Dec 15:** owner picked: swappable-parts groundwork on the AE86 now (all four groups: body-kit panels, hood, head/tail lights, mount points); the Monte at 66. Built: each cube filed under its part along the real seams, mount points, each part its own object in the .vox (66 included, body in two), all sizes read back cube for cube; spin page v11 (Car / Parts).
- **Dec 15:** owner: v9 looks worse, match the photos; used-car pics? (none used: BaT's terms, C&B/Goo-net block scripts). Round 10: cameras fitted to two Commons GT-APEX photos and overlaid; the cabin leans in per Toyota's front-view drawing; the factory tail (no spoiler). Owner: the other game looks finer: re-measured, ~66/m (my 42-46 was wrong); built the AE86 at 66 (~26k triangles); owner likes the 66. Spin page v10 (22/44/66, opens at 66). Owner asked for groundwork for swappable parts (NFSU2): proposal sent.
- **Dec 15:** owner: 60 fps still; look at the roof and the hatch (likes the hood). Upright side glass with the roof's edge rolled over it (a leaning-glass try left white stripes), thinner roof edge, hatch glass sealed at the roof, spoiler from the glass's foot; spin page v9.
- **Dec 15:** owner: rebuild the 44 from the 22; the Monte at 44 from scratch to compare. Built `build_m.py` (rules in metres): 22 matches the approved car (14 cubes differ, the thinner lid lines), 44 = ~264k cubes, ~14,500 triangles, with slats, lamp surrounds, thin frames, pinstripe, wipers; spin page v8 opens at 44.
- **Dec 15:** owner: 60 fps on every phone-test setting (44/m, 12 cars included); asked about building at 22 and switching to 44. Proposed: the builder's rules in metres, draft at 22, rebuild at 44, a short 44 polish; doubling only for hand-edited 22 models; the 22 copy kept as the far-car detail level.
- **Dec 15:** owner: is the other game's higher cube count feasible on a phone? Their density ~40/m (screenshots); the AE86 at 44/m (doubled + smoothed): 278k cubes, ~17,900 triangles (3x), 12 cars ~183k a frame; phone test added to the spin page (v7, 22/44, 1/6/12 cars, fps); waiting on the owner's iPhone numbers.
- **Dec 15:** AE86 round 6: the front bumper (intake, clear lamps, chin, black to the arches) and the early Trueno's rear (separate amber/red lamps with reversing lights, black middle panel, black bumper, spoiler sticking out); three colouring slips fixed; spin page v6.
- **Dec 15:** AE86 round 5: the open pop-ups as wedges (hinged at the back edge, front raised, lamp forward), per the owner's description; spin page v5.
- **Dec 15:** AE86 round 4 (owner: pop-ups boxy, bulge odd, enough references?): Commons photos via category pages (lids flush in the hood; the panda nose black with wrap-round amber lamps); fixed the lids, the nose, slimmer open units; spin page v4. Asked for a lights-up side photo.
- **Dec 15:** AE86 round 3 (owner: keep going, fix what needs fixing): the side re-traced from Toyota's factory drawing (the sprite's windows were short, its tail low, its hood high), thin B-pillar, bigger arches, seats moved, lids as full panels with the black lamp line, crisp fenders, hatch spoiler; ~6,000 triangles; spin page v3, both .vox files updated.
- **Dec 15:** AE86 round 2 (owner's picks): white A-pillar, pop-ups closed by day and up at night (second version + `ae86_lights_up.vox`, spin page Day/Night), the Trueno brochure's front and rear lamps, the hatch spoiler; references from Toyota's Trueno brochure (the Levin's nose doesn't apply: owner); listing sites' terms forbid automated copying (BaT) or block scripts (C&B, Goo-net): the owner can send screenshots. Next: the Monte.
- **Dec 15:** owner asked: fix the A-pillar (white) and the headlights, how long it took, feasible for all cars? Measured: ~24 min, 68 steps, ~117k tokens written, ~19.6M re-read (the big context). Options and a per-car estimate written in `car-art-plan.md`; waiting on the owner's picks.
- **Dec 15:** owner: "Make the test car at 22 per metre but let's go with the ae86". Built it (93 x 36 x 29, 36,192 cubes; outline from `sheet_hachi.js`, the rest by rules from Commons photos; real size from Wikipedia); greedy mesh + corner shadows ~7,600 triangles; pictures + `.vox` sent, spin page https://claude.ai/artifact/CcfNbL9DxDeY6vgwMNWQX8; kept in `docs/art/voxel-test/` and `tools/voxel/`. Found: the AE86 sprite is ~10% taller than the real car.
- **Dec 15:** owner asked if Claude can use MagicaVoxel: not the app (Windows/Mac, mouse-driven, no screen here), but its published `.vox` format can be written and read by script, so the owner edits in the app and Claude picks up the files. Noted in `car-art-plan.md`.
- **Dec 14:** owner, art chat: loves a voxel-car mobile game's cars, asks how to get something similar. Researched voxel making (MagicaVoxel free for any project; Tripo voxel/Lego stylize; Blender Remesh Blocks; generating from our own `cars.js` side data) and drawing (greedy meshing, corner shadows). Written up in `car-art-plan.md` "The voxel look", four questions to the owner. Talk only.
- **Dec 13:** owner's answers: revs + soft start; accept class 5-6 street difficulty, recheck in balance run-throughs; hide cost in loading. Built: physics `DR.aiLaunch` (+ `DR.STREET_LAUNCH` switch), race.js precompute, `SS.warm` (Ray's builds + car pick), `DR.Ladder.warm` (pit). Snapshot identical; test streetlaunch.js passes; full run started.
- **Dec 13:** street launch measured: the strip launch used on the street (rivals, hired driver, estimates); the rpm alone isn't enough (AE86 still slower with parts); with a soft start every starter improves per upgrade, 418/645 builds quicker on the street, 0 slower, the strip identical; classes 5-6 street medians 0.2-0.95 s quicker; cost about 2.4x on first use. Plan `street-launch.md`, three questions to the owner.
- **Dec 13:** owner: go ahead with the street estimate's launch fix; first organize the docs. Done: `docs/README.md` (the map), NOTES trimmed to the current state (this log moved here), BACKLOG by status (history to `backlog-history.md`), November's changelog archived, `guides/` (writing, iPhone) and `art/car-art-status.md`, stale feature statuses fixed, CLAUDE.md points at the map, root README opening and counts refreshed (45 cars, 53 engines).
- **Dec 12 night (latest, 50): Ray's builds SHIPPED** (quick run clean 54 lines, full run clean 78 lines; squashed from worktree branch `ray` into ws). Findings written to BACKLOG for the owner: the street estimate's fixed launch rpm (wheelspin makes upgrades read slower on the street; touches rivals, so it waits); the night 2 bolt-on fit checked (fine). The worktree `/home/user/dr-ray` can be removed (`git worktree remove`).
- **Dec 12 night (latest, 49): owner going to bed:** "if you see any that need work go ahead and fix em. Just make sure we're using good data." So overnight: finish + ship Ray's builds; fix issues found along the way (measured, tested); report what was done. Anything that's a new feature or a design call still waits for the owner.
- **Dec 12 (latest, 48):** round 2 SHIPPED 6ec33e6 (CI green web + Android; chat copy v209). **Ray's builds** done in `/home/user/dr-ray` (branch `ray`, merged ws in): `start/ray.js` passes (a coached burnout + full gas = 9.66; the 3D laps on the debug autopilot); build notes, CHANGELOG "Ray's builds: a taste of a big build before you start", BACKLOG done. Quick suite running on dr-ray (PORT 8263). Pending fix after it: the 3D menu's Restart must clear `tour.times`. Then run_all (race.js/drive3d.js/screens changed), merge ray into ws (ff), push, CI, chat copy, tell the owner. Findings: a newcomer's full-gas pass needs the race ECU's TC (else 12-13 s); a long burnout overheats radials (~10.4; the screen coaches it); tire shake could snap an axle (Ray's pass can't break).
- **Dec 12 (latest, 47): round 2 full run clean** except `circuit/hot.js` (stale since the skill curve: fixed the test, passes). Shipping round 2 now. **Ray's builds built in worktree `/home/user/dr-ray` (branch `ray`, server 8262)**: `www/js/raybuilds.js` (new), race.js (cfg.ray: tip, label, slip lead line + buttons, auto-shift, never breaks), drive3d.js (tour: counted laps + end box), screens.js/home.js (New Game / game over -> RB.start; car pick -> RB.begin), index.html, guide, style.css; test `tools/tests/start/ray.js`. Nova: ecu3 + launchThr 60 / thrRamp 1.0 / tcSlip 18 / tcGain 6 / rebR 8 (a full-gas newcomer runs 9.53-9.85; scratchpad `ray/pass.js`). C5: B 595. Saves blocked while the opening runs; an old save is held aside. Next: finish ray.js test (it got 10.75 once via the title path: check), merge into ws, quick + run_all, ship.
- **Dec 12 (latest, 46): round 2 BUILT, uncommitted in ws** (physics DR.BOLT_UNTUNED + S.boltsUntuned, King proTune, data rk/bg, garage/screens/parts/guide texts, roster 9 rebuilt, snapshot re-baselined, test refine/tunebolt.js passes; build notes in tune-and-imports.md; CHANGELOG + BACKLOG written). **Full run going** (background task buxp9ojag, PORT 8254, `tools/tests/out/all.txt`). Don't edit dr-ws/www while it runs. After: commit, push, CI, chat copy, tell the owner; then Ray's builds.
- **Dec 12 (latest, 45):** V8 ship 976c126 CI green (web + Android), chat copy v208. **Owner's answers:** bolt-ons on the stock tune **two-thirds**; imports **the fits** (F20C rk 3.5 bg 1.25, B18C rk 3.5 bg 1.3, S54 rk 3 bg 1.35); Ray's builds **older saves get nothing**. Owner: "Go ahead with both" (my order): building the tune/imports round first (`tune-and-imports.md`), then Ray's builds (`big-build-taste.md`; Ray's cars must carry a real tune: as player-driven cars they are not `ai`, so ecu0 would leave them untuned).
- **Dec 12 (latest, 44): V8 parts check SHIPPED** (quick run clean 52; data.js rk, roster.js 52 rebuilt, snapshot re-baselined, physics.js comment; CHANGELOG "The LS3, LS7 and Coyote answer street parts like the real ones"). **Round 2 plan written:** `docs/features/tune-and-imports.md` (bolt-ons on the stock tune ~2/3 of their gain, rivals untouched since `ai` = tuned; imports F20C rk 3.5 bg 1.25, B18C rk 3.5 bg 1.3, S54 rk 3 bg 1.35; prototype in scratchpad `proto/www` on port 8260 with `DR.PROTO_U`, probes `ls3/inter.js`, `ls3/imp2.js`/`imp3.js`). Asking the owner: the 2/3 rule, the import fits, older saves for Ray's builds. Next: Ray's builds (rebuild the Nova after the LS3 change).
- **Dec 12 (latest, 43, after a compaction):** owner's answers: **imports** "Go ahead with all 3 as long as they are truly realistic. Lets keep in mind usually a tune doesnt net as much without bolt ons"; **big build**: before the car pick, Nova + C5 Corvette, milestones = Ray's text only (still to ask: older saves get a one-time "Ray's builds" drive, or nothing). **V8 change uncommitted in ws** (data.js rk LS3 2 / LS7 2.5 / Coyote 2.5; `rivals.js fix` rebuilt 52 rivals, 0 missed; check: 636 builds, 0 off, 0 over level; snapshot re-baselined from scratchpad `ls3/snap_new.txt`: 69 lines, only `3.boss.0` raced, -0.0075 s); quick suite running (PORT 8253, `tools/tests/out/q/quick.txt`). **Tune finding** (scratchpad `ls3/tune2.js`, stock injectors): the tune alone +0.6-3.6% (fine) but it adds the SAME on top of bolt-ons (B is a plain sum, `physics.js` ~560): no "bolt-ons need a tune" interaction. Imports grid (`ls3/grid.js`): bolt-ons+tune (h2,e1,af2,ecu1) s2k +2.8% today, +5.6% at rk 2 (real +10-18%); the 'combo' (+ hd1, c2) +8% -> +16%. Next: ship V8; then put the tune interaction + imports as a plan/questions to the owner (it touches every engine); build Ray's builds (rebuild the Nova build after the LS3 change).
- **Dec 12 (latest, 42):** owner approved the V8 check (all three); data.js rk set (LS3 2, LS7 2.5, Coyote 2.5); `rivals.js fix` running on 52 drifted rivals (scratchpad `ls3/fix.err`; backups `ls3/roster_pre.js`, `rivals_pre.js`). Imports researched (F20C/B18C/S54, proposal rk 2, in v8-parts-check.md). **Big-build taste plan written** (`docs/features/big-build-taste.md`: "Ray's builds" the night before the street start: a 9.5 turbo-LS '68 Nova (rival tool: 799 hp) and a B-class car, ~3 min, then goals + texts). Next: after fix: check, snapshot diff/re-baseline, quick run, commit, push; ask the owner imports + big-build questions.
- **Dec 12 (latest, 41):** owner: do both next (my order). **V8 parts check** researched + measured (`docs/features/v8-parts-check.md`, scratchpad `ls3/survey.js`, `ls3/rk.js`; note: inj1/fp1 flow only ~600 hp, use inj4/fp4 in probes): LS3/L99 combo +23% (real ~35-40%), LS7 +11% (~30%), Coyote +11% (~28%). Plan: rk LS3 2.0, LS7 2.5, Coyote 2.5 (ceilings ~unchanged), rivals rebuilt to keep times. Asking the owner; then research the early big-build taste.
- **Dec 12 (latest, 40): circuit skill curve BUILT** (owner's picks: Club Championship ~4% off perfect on Normal, today's level by GT Pro, by class). `T.CURVE`/`T.curveK` in team.js; applied in T.enter (dk), T.fieldPace, T.hotTarget (now takes `you`; fixed the entry screen's Hot Lap target being ~1% slow on Normal). Texts: Settings, Guide, glossary. Test c4a.js extended; quick run clean 52. **SHIPPED 3b6e979** (CI green web + Android; chat copy v207). Told the owner. Then the owner's list: early big-build taste; maybe the LS3/L99 check.
- **Dec 12 (latest, 39):** owner back; asked what was left before the art talk (answered: circuit rival skill curve, early big-build taste, maybe LS3/L99 check; art/money/hosting parked). Owner picked **circuit rival skill** first. Researched + measured (scratchpad `skill/curve.js`, server 8251 = dr-ws/www): today a sawtooth, every class round 1 ~7% off perfect (Normal) to Championship ~1%, the Club class as hard at its end as Unlimited. Plan in `docs/features/circuit-skill-curve.md` (a per-class career ramp on top of Easy/Normal/Hard: Club ~3% slower rivals, Touring 2, Sport 1, GT 0.5, GT Pro/Unl as today; races you drive and watch; hired races, drag, prizes unchanged). Waiting on the owner's 3 answers (how much, where it reaches today, by class or by progress).
- **Dec 9 (latest, 38): PARKED (owner):** the car art work waits for more usage and maybe a Tripo plan. State: plan in `car-art-plan.md` (route B 3D-first; owner picks: stock + 5 kits per slot, two wide-body styles; services compared; Tripo favoured, Christmas sale), legal notes in `legal-real-cars.md`. The owner made a free Tripo Monte (one front/side picture, rear a little off) but free models can't be exported without paying; I declined to dodge that, and reading the stored Tripo sign-in was blocked by the safety check (not worked around). **When resumed:** the owner exports the model (paid plan, or Blender/3D-print export) and attaches it, or the Tripo tools load after a session restart (re-add + login in a new container); then Blender here (`pip install bpy`), check size/symmetry/arches, renders, a 44 px/m sprite test. Big work otherwise still on hold; bugs first.
- **Dec 9 (latest, 37):** **Tripo MCP added and signed in** (owner's command: `claude mcp add --transport http --scope user tripo https://msapi.tripo3d.ai/mcp`, then `claude mcp login --no-browser tripo`: the owner opened the link and pasted back the localhost redirect address, fed to the waiting login through a FIFO; `claude mcp list` shows tripo Connected). Its tools don't load into the session already running: they appear after the session/worker restarts. Lives in this container only (a new session needs add + login again). Generations spend the owner's Tripo credits: run only what's agreed; free-plan models are test-only.
- **Dec 9 (latest, 36):** owner asked about legal issues (Tripo + real cars). Researched: `docs/features/legal-real-cars.md` (Tripo free plan = test only, paid owns outputs; own input pictures only; AI output not copyrightable alone (USCO Part 2); names/logos = the store-takedown risk (Apple 5.2.1, Google Play IP policy) -> aliases before release; shapes: US games protected (AM General v Activision, Saber v Oovee) but trade dress exists (Ferrari v Roberts, GM v Lanard) and Jack Daniel's limits it to non-brand use; EU designs now cover virtual copies (newer cars); safe pattern: inspired-by shapes; lawyer review before release). BACKLOG store-release section updated. Not legal advice.
- **Dec 9 (latest, 35):** owner tested **Tripo** (one front/side picture; rear a little off; likes it as a trial base; Tripo Christmas sale). Asked them to send the **GLB** (+ the picture and settings). Licence: ship only models generated on a paid plan. Next when it arrives: install Blender here (`pip install bpy`), import, render side/3-4/front/rear + a 44 px/m pixel test, check symmetry/arches/size, show the owner.
- **Dec 9 (latest, 34):** owner: look into other image-to-3D services; hold off on Meshy. Surveyed 14 (car-art-plan.md "Every image-to-3D service compared": Meshy, Tripo, Rodin (Creator $30 ~60 models), Hunyuan (open licence excludes EU/UK/KR), TRELLIS.2 (MIT, 24 GB GPU), Seed3D, Hitem3D, Sloyd ($15 flat, commercial), Kaedim ($400+), CSM, Stability, SAM 3D, N4D/Triverse; Luma Genie shut down). Suggested: a fal.ai bake-off (one pay-as-you-go key, same Monte pictures through ~6 models, ~$5-8; I run and score them). Waiting on the owner.
- **Dec 9 (latest, 33):** owner's answers: **kits stock + 5 per slot**, **two wide-body styles** (overfender + smooth), skip the blocked wikis; asked about the AI 3D base route. Researched (car-art-plan.md "Option C in depth": Meshy docs read directly: 20-30 credits a model, ~1 min, multi-view, Smart Topology split parts, Auto Split 10, Remesh free, free plan CC BY, Pro ~$20/1,000 credits; Tripo/Rodin/Hunyuan compared). Advice: AI for the body shell, my kits; test on the Monte side by side with a scripted body. Waiting on the owner (route + account).
- **Dec 9 (latest, 32):** owner wants Underground 2-style real part swaps (bumpers, skirts, wide bodies, mirrors, a variety of wings), well detailed, the same in 3D, recognizable; "chase perfection from the beginning"; Blender modelling OK. Researched NFSU2 (modding docs: per-car KIT00-KITnn bumpers/skirts, KITW wide bodies, STYLE hoods/lights, shared spoilers/scoops on mount points, LODs), Carbon Autosculpt, MC3, TXR 2025, Pixel Car Racer, Dead Cells (3D rendered to pixel art). **Plan: `docs/features/car-art-plan.md`** (the living "what we're looking for" list; recommended route B: 3D first in Blender, 2D sprites rendered from it per slot; pilot the Monte). Fandom wikis blocked (bot check): asked the owner paste/skip. Owner rule added to CLAUDE.md: quality over usage.
- **Dec 9 (latest, 31):** owner questioned a new image per kit ("waste"; has had PixelLab make a parts sheet; current visual mods look rough, wheels good). Proposed: universal bolt-on parts at exact size with anchor points per car, bumpers per car later; first test ~14 gens (`art-overhaul.md` "Kits rethink"). Waiting on the owner.
- **Dec 9 (latest, 30):** owner: art at **44 px/m**; Monte prompt sheet written (`docs/art/monte_prompts.md`: Gemini stock + 4 kits, then PixelLab image_to_pixelart 232x72 faithful, 1 gen each; rotate_image 8 views 3 gens (8 = same price as 4); top view via pixflux init; ~11-12 gens total, fits the free 15). **Then (owner): PixelLab only**, Gemini as the fallback: sheet reworked (pixflux 232x72 text, 3 tries; kits as pixflux img2img on the stock at strength 300, 1 gen each, my tool cuts the kit areas; ~11-12 gens).
- **Dec 9 (latest, 29):** ideas docs written (no code, on hold): `money-and-boxes.md` (rewarded ads for cash, looks-only mystery boxes earned not sold) and `pixellab-prompting.md` (prompting rules; the 8 views help as textures, not shapes; low-poly PS2-era cars with pixel textures; Blender runs headless here via `bpy` from PyPI, or live on the owner's PC with the Blender MCP add-on; a test run proposed: Charger or Beetle, ~3 free PixelLab generations). PixelLab: 15 free generations today.
- **Dec 9 (latest, 28): owner: HOLD big work** (low on usage; save it for bugs the tester finds). Only bug fixes until the owner says otherwise; the to-do list (circuit rival skill, early big build, LS3/L99 check) waits.
- **Dec 9 (latest, 27): SHIPPED 9cb71e2** (pushed with 10857f7 the 25 Shot Dry Kit and the rival-tool commits; quick run clean 52 lines; CI green web + Android; chat copy v206). All 636 rival builds on their times (snapshot: 191 changed, all within 0.043 s of before), 0 over the player's level; snapshot re-baselined. Told the owner. Rival tool work done (task closed). **Next (owner's to-do, research and plan before code):** circuit rival skill grows with the career; an early big-build taste with the street start; maybe the LS3/L99 realism check (not asked). Hosting/private repo still on the back burner; the old PixelDrag.apk on the release is the owner's to delete.
- **Dec 9 (latest, 26):** rival tool fixes, all 636 rivals now on their times (0 off): (1) `rebuild` returned early whenever a rival came out quick, so the fallbacks never ran for quick misses; now it stops only within 0.05 s, and picks the nearest time (slow counts 1.5x, as `build`); (2) last fallback: every known build of the car as the template (`templates()`). Then found odd parts from list-order steps (the shop lists are grouped by type, not sorted): trim's "a size down" took a TH400 to a 10-speed auto and a drag radial to a road-race slick; the builder's in-between step took a street 305 to a track tire. Fixed: `stepPart()` (same kind of part, really cheaper/dearer, never a circuit-only part, allowed), the capped builder's steps the same kind as the template's part; **tires now count for the level cap** (circuit-sold tires do change a drag time; brakes/springs still pass). Running: scratchpad `redo8.js` puts 8 rivals back to their HEAD builds and rebuilds them (Coach Phil 1.15.2 front sl_36, Tyler 2.18.2 rr_slk, Darla 1.5.2 / Kendra 2.10.2 tr_205, Nadia 2.5.2 / Big Bertha 3.1.1 tr_255, Sal 4.2.1 / Tank 4.14.1 a10). Ximena's Lambo tr_255 (4.5.5/6) was there before: left alone. Next: check (0 off, 0 over), oddparts/circtires probes, snapshot diff + re-baseline, quick run, commit, push, CI, chat copy, tell the owner.
- **Dec 9 (latest, 25, after a compaction):** the `fix` pass on the 26 ended: 636 builds, 25 off their time (all quick except Coach Phil 1.15.1 +0.16), 0 over the player's level. Hoss (Beetle) 1.7.3 was 1.2 s quick: hand-set from `build beetle 15.78 --level 1.3` (15.89, 111 hp, 50 shot + small parts; want 15.78). Still off (quick): Grandma Edna 1.20.2 -0.47, Pizza Pete 1.19.3/1.19.1 -0.44/-0.42, Kenta 1.6.1 -0.43, Cody 1.12.1 -0.35, Skip 1.11.2 -0.32, Lyle 1.8.2 -0.27, Cousin Ray 1.17.2/4 -0.24/-0.20, Darla/Old Earl/Tex/Rosa -0.15 to -0.19. Next: check, snapshot diff + re-baseline, quick run, commit roster.js/rivals.js, push all (10857f7 onward), CI, chat copy, tell the owner the list.
- **Dec 9 (latest, 24):** rebuild passes on the off-time rivals: 45 -> 40 -> 26 off (all class 1, all QUICK by 0.2-1.2 s: Beetles/Metros between shot sizes). Trim now searches both ways plus 'smaller shot + one small part up'; missed rivals keep `want` (no more restoring needed). Running: `fix` on the 26 (scratchpad `fix26.err`). After: check, snapshot re-baseline, quick run, commit roster.js/rivals.js, push all, CI, chat copy, tell the owner (list what's still off).
- **Dec 9 (latest, 23):** the capped rebuild finished (191: 146 on time, 3
  slower <=0.29, 42 quicker): roster.js/rivals.js written (uncommitted). The
  trim only accepted moves not slower than the time, so a 25 shot 0.2 s slow
  lost to a 50 shot 1 s quick: **trim now takes the nearest time**; and a miss
  had overwritten the rival's time: the 45 off ones got their original times
  back from HEAD (scratchpad `restore_et.js` + `capfix_real.err`), and the
  tool now keeps a missed rival's intended time as `want` (game reads `et`).
  **Running:** `node tools/rivals.js fix` on those 45 (log scratchpad
  `fix45.err`; this run is on the old put, so restore again from its log if
  any miss). Then check, snapshot diff + re-baseline, quick run, commit,
  push (incl. 10857f7 the 25 shot + 7a1a0e2), CI, chat copy, tell the owner.
- **Dec 9 (latest, 22) — READ THIS FIRST after a compaction.**
  - **SHIPPED today (all pushed, CI green):** engines phase 1 (76935af);
    OEM+ factory upgrades (5df9b27); the name **Build Season** (1ad8d69; the
    title tagline is **BUILD • TUNE • RACE**: the "Drag & Drive" message was
    an old one the owner said to ignore and reverse, 581c165); fuelie heads
    $800; **LS1 realism** (847db1a: `v8_57` rk 1.75 + bg 1.68; Chrome Carla
    and Flint rebuilt to their times; snapshot re-baselined). Chat copy v205
    (847db1a). Tester link https://bdavis2451.github.io/Drag-racer/ (sent).
  - **In ws, committed, NOT pushed:** 10857f7 the **25 Shot Dry Kit** (`n25`,
    $450, level 1, dry; street start + Guide say "the 25- and 50-shot kits");
    rival tool: a boss may run parts **one level above** its class (owner's
    pick). Also (this commit) `tools/tests/refine/smallshot.js` (passes; in
    run_all.sh + run_quick.sh) and the CHANGELOG note "A 25 shot, and rivals
    on parts you can buy".
  - **RUNNING at 14:35 UTC:** `node tools/rivals.js fix --over` in
    `/home/user/dr-ws` (background; it WRITES www/js/roster.js + rivals.js
    when done). Log: scratchpad `capfix_real.err` (a line per rival), result
    `capfix_real.out`. It rebuilds the 191 rivals over the player's level with
    unlocked parts only (owner's rule), to their own times (fallbacks: nitrous,
    then allowed swaps; then trim). If the container restarted mid-run the
    files are untouched: run it again. **After it:** count on time / quicker /
    slower (last trial, before the 25 shot: 139 on time, 4 slower <=0.3 s, 50
    quicker, mostly class 1 Beetles/Metros the 50 shot overshoots; the 25
    shot should fix those); `node tools/rivals.js check` (0 off); snap_ai
    diff (only rebuilt rivals move), re-baseline; quick run; commit; push;
    CI; chat copy; tell the owner, listing rivals that still miss.
  - **Owner decisions today:** rivals KEEP their times after balance
    changes; rebuilt rivals use only parts unlocked by that race (circuit-only
    parts don't count); bosses one level above; a fixed 25 shot (not jets);
    LS1 option B ("chase realism"); fuelie $800; **hosting / private repo on
    the back burner** (free GitHub Pages needs a public repo; options given:
    GitHub Pro ~$4/mo, a public build-only repo, Cloudflare/Netlify; the owner
    flips visibility; this session can't change releases: 403). The old
    `PixelDrag.apk` is still on the APK release: the owner deletes it.
  - **Told the owner** about the old sound download script (fixed to a
    generic identity; old copy in public history).
  - **Owner's to-do still open (BACKLOG Next up):** circuit rival skill grows
    with the career; an early big-build taste (9-second drag car, B-class
    circuit car) with the street start; maybe the same realism check for the
    LS3/L99 (not asked yet).
  - **Rival tool:** Working setup below + `docs/features/rival-builder.md`
    (build/check/fix/set/init/laps; `fix` caps by default, `--over`, `--all`,
    `--nocap`; module exports for probes).
- **Dec 9 (latest, 21):** tagline REVERTED to BUILD • TUNE • RACE (the Drag & Drive message was old; pushed 581c165). Hosting/private repo: on the back burner (options in BACKLOG). **LS1 check built (option B, owner: "chase realism")**: v8_57 rk 1.75 (new physics factor on the breathing share) + bg 1.68 (~572 hp full NA); Carla/Flint rebuilt to their times with the tool (trim step added), snapshot re-baselined (12 lines), tests engines/oem/classes pass; quick run going (port 8232). Owner asked what Beetles/Metros can do under the level cap: **the 50 shot (level 1) gets them there** (Hoss, Kenta tested); swaps open in class 1 section 3. Tool `rebuild` now falls back to nitrous, then allowed swaps; second trial on all 195 over-level builds running in scratch `dry2/` (fix --over).
- **Dec 9 (latest, 20): owner: tagline DRAG & DRIVE on the title screen** (done; name stays Build Season "for now"). Owner asked about the email in the sound script: explained (not a virus; written by Claude Nov 12 for Wikimedia downloads; only the request header; repo is PUBLIC so the old version is in public history; options given). Rival builder: trial capped rebuild running in scratch `dry/` (results -> the cap question).
- **Dec 9 (latest, 19): BUILD SEASON rename SHIPPED 1ad8d69** (+ bundler title 9183190; CI green web/Android/iOS; chat copy v203 titled Build Season). Fuelie heads $800. **Rival builder approved** (`docs/features/rival-builder.md`): rivals KEEP their times after balance changes (rebuilt to hit them), rebuilt rivals use only parts unlocked by that race. Building `tools/rivals.js` next (reuse roster.js's `upTo`), then the LS1 check with it. Old PixelDrag.apk still on the APK release: this session can't change releases (403): the owner deletes it.
- **Dec 9 (latest, 18): owner picked the name: BUILD SEASON** (Pixel Dragway stays; tagline BUILD • TUNE • RACE; app id + save key unchanged; store subtitle later). Also: fuelie heads $800 now; then PLAN a rival-builder tool (any rival built to a target time, importable), then an LS1 generic-parts check with it. Building the rename + $800 now (`docs/features/name.md` lists every place). Also fixed this morning: the sound download script carried the owner's contact details in its request header since Nov 12; now generic (told the owner; old commits still hold it).
- **Dec 9 (latest, 17): OEM+ FACTORY UPGRADES SHIPPED 5df9b27** (merge of `oem`; quick run clean 51 lines, rivals identical, refine/oem.js in both suites; CI green web + Android; chat copy v202). Told the owner the value note (350 fuelie/Vortec heads vs Ported & Polished; LS1 Z06 heads beat it) as a question, and my take on the name ("Build Season" as the name, "Drag & Circuit"-style subtitle). Next: the owner's to-do list (BACKLOG Next up), research + plan before code. Worktrees `eng` and `oem` can be removed.
- **Dec 9 (latest, 16, morning): OEM+ parts BUILT in `/home/user/dr-oem`** (WIP commit deb84b3; refine/oem.js passes; in both suites; quick run going on port 8231). Then: merge oem -> ws, push, CI, chat copy, tell the owner (incl. the value note: on the '68 350 the fuelie/Vortec heads are well behind Ported & Polished; on the LS1 the Z06 heads beat it). **Owner's new messages (Dec 9 morning):** (1) name idea "Build Season Drag & Drive" (wants my opinion; quick search found no app called Build Season); (2) to-do: circuit rivals' skill grows with the career (Easy/Normal/Hard kept, start lower, climb to today's); (3) to-do: an early taste of a big build (~9-second drag car, B-class circuit car) weighed against / combined with the first street races. All three in BACKLOG Next up ("Owner's to-do"). Research/plan each before code.
- **Dec 9 (latest, 15): owner approved ALL 15 OEM+ parts**; side rules left to me ("realism without overwhelming the player, early-mid 2000s PS2 racer vibe"): no AFM-delete charge (cams that keep AFM lifters exist), CSL airbox = replica at a real listing price, LT-1 solid cam gets the built voice. Answers in `engine-audit.md`. **Next: build phase 2** in a new worktree (`/home/user/dr-oem`, branch `oem` from ws).
- **Dec 9 (latest, 14): ENGINES PHASE 1 SHIPPED 76935af** (merge of `eng` into ws; full run clean 74 lines ALLDONE, rivals identical; lap tables applied and recomputed: 0 mismatches; quick run clean 50 lines; CI green web + Android; chat copy EYZ1waWG2ZfxtWGcqWL9zU v201). Last fixes: `engV1` shelves a bought gearbox that won't fit the real engine's bell (test in refine/engines.js); classes test takes D 39x/400. **Waiting on the owner:** the OEM+ plan (`engine-audit.md` section 8, 15 parts) and questions a-d (which parts by family; AFM delete cost on L99 cam swaps; CSL airbox real $4,000 vs replica ~$2,000; LT-1 cam gets the built voice?). No code for phase 2 before the answers. The `eng` worktree can be removed once the owner's happy.
- **Dec 9 (latest, 13): owner: "delete the duplicate as long as we are sure thats all it is, then continue as planned; do what you can without the tester playing it yet".** Checked: CRHWNCqiqBaXVWjh2irxsG held build 637c009 (same as the main chat copy v200), so it was DELETED. The first full run on `eng` was killed by a container restart; its one failure was `refine/classes.js` expecting the plated C5 at exactly "D 399" (now D 400 from the LS1's real torque; window still says out of Club): check widened to D 39x/400 (in eng, uncommitted). **Full run restarted** Dec 9 00:19 UTC (port 8221, `dr-eng/tools/tests/out/all.txt`, expect 73 lines + ALLDONE). Then: apply lap tables, quick run, commit, merge eng->ws, push, CI, chat copy, tell the owner. Meanwhile phase 2 OEM+ research (Ford/Mopar, GM/Buick) into eng's `engine-audit.md`.
  - **Phase 2 research done, plan drafted** (eng's `engine-audit.md` section 8: 15 OEM+ parts with real fixed gains via the factory-part `fpw` mechanism, used/repro prices, not engine-price-scaled; left-out list; 4 questions a-d). Key finding: factory boost is already adjustable (fi_oem_sc max 16, fi_oem_s 20), so Hellcat DC Stage 1 and the LNF kit are dropped. MotoIQ fetched fine with plain curl (web tool got a bot check): CSL plenum +8-12.5 whp at 7,500-8,200. Blocked: BangShift (403), EngineLabs (skip). Ask the owner the plan questions after the phase 1 ship.
- **Dec 8 (latest, 8): sound refine SHIPPED 637c009** (quick run clean 49 lines, rivals identical, voices/sound/web12c clean): hot rod top from the Studebaker (splice above 3,500 / 1,950, idle kept), blower whines (jitter + resonator bands + air; test: on-note share 0.3, old 0.9), polish.py on 12 banks (roar 5, remakes 10), Guide credit line names Freesound, Studebaker credit (CC BY) in banks.json/README/fs_sel. PixelLab doc written (`docs/features/pixellab.md`: no 3D meshes; 3D cars come from the side art; Tier 2 when the art overhaul restarts; trial used up, 10 daily gens). Engine audit doc WRITTEN (`docs/features/engine-audit.md`: 45 cars vs real; wrong engines: Miata 4A-GE (real B6ZE/BP), Lightning 4.6 Terminator (real 5.4 SC), Silvia/GTI/Cobalt one generic 2.0T (real SR20DET/EA113/LNF); Charger R/T standard 440; Camaro SS auto = L99; 911 = Turbo S numbers; GT-R = 2017+ 565; Z28 shares the Vette's 345; torques 5-10% high on several; 7 questions). Data dump scratchpad `engdump.json`, wikitext `ea/`. Waiting on the owner's answers (engine audit + PixelLab questions). Pushed a353b60 (audit doc). Chat copy republished to EYZ1waWG2ZfxtWGcqWL9zU v200 (an accidental duplicate artifact CRHWNCqiqBaXVWjh2irxsG was created first: told the owner, delete only if they say so). Listening page v4 has a Refine block (rf_*.mp3: 305 no blower, centrifugal, Roots, 911, S2000 before/after).
- **Dec 8 (latest, 9): owner answered the engine audit + PixelLab:** (1) factory engines + per-car ratings, BUT per-car output must come from the real differing parts (e.g. the Corvette LS1's cam), and plan OEM+ parts (Corvette cams etc.) as upgrades; (2) muscle hp: "the in between": real crank hp in most displays, wheel hp only at the dyno; research realistic crank hp for the gross-rated cars; (3) Charger R/T = 440 Magnum, Hemi a swap; (4) PixelLab: hold. Answers in `engine-audit.md`. **Now: research for the engine plan** (no code). Also told: a duplicate chat-copy artifact exists (CRHWNCqiqBaXVWjh2irxsG).
- **Dec 8 (latest, 10): owner: crank hp = realistic net-equivalent for every gross-era engine ("if the real crank HP is truly 350 instead of the advertised 450, go with the 350. Do this for all like this"); skip the blocked sources (Hagerty, EngineLabs, Dodge Garage).** Research notes in `engine-audit.md` (anchors table; LS1 F-body vs Corvette: exhaust, airbox, milder cam from 2001). Next: the new factory engines' specs + OEM+ parts per family, then the one-page plan with item questions.
- **Dec 8 (latest, 11): engine plan answered** (`engine-audit.md` section 7): L99 = LS3 + factory L99 parts on the auto Camaro SS (owner's idea; confirmed: milder AFM cam, phaser, 10.4 pistons, heavy valves, 6,000 rpm); the Camaro Z28 = LS1 + F-body exhaust/airbox/cam (305 vs the Vette's 345); rivals follow; old saves move to real engines; OEM+ research all four families after phase 1. **Phase 1 = build next** (new records: B6ZE, BP-ZE, SR20DET, EA113, LNF, 5.4 SC, 440 Magnum; car-level factory parts mechanism; real crank ratings; "advertised" labels; displays; sound map; bellhousings; saves; rivals re-baseline; Guide).
- **Dec 8 (latest, 12d):** full run on `eng` in progress (bg task waits for ALLDONE in `dr-eng/tools/tests/out/all.txt`). Lap tables computed: scratchpad `laps_new.json`; apply with `python3 scratchpad/apply_laps.py scratchpad/laps_new.json /home/user/dr-eng/www/js` AFTER the run, then quick run, merge eng->ws, ff dr-main, push, CI, chat copy (EYZ1waWG2ZfxtWGcqWL9zU), tell the owner. Phase 2 OEM+ research notes started in eng's `engine-audit.md` (import NA: CSL airbox, B6->BP, ITR cam; import turbo: K04, GM LNF kit 290/340 $650, S15 T28). Ford/Mopar and GM/Buick families still to research.
- **Dec 8 (latest, 12c) `eng` nearly done:** test refine/engines.js passes (both suites); rivals.js 7 builds mapped; snapshot re-baselined (21 cars, 292 regs, 45 rivals; all traced); Guide lines in the swaps topic; docs written in eng (audit build notes, CHANGELOG, BACKLOG). **Full run going** (port 8221, `dr-eng/tools/tests/out/all.txt`). After it: regenerate the circuits' stock ideal-lap tables (`tracks.js` t.stock, `tracks2.js` 4 tables) for ALL cars with DR.Team.idealLap (scratchpad `laps.js` reproduces them; some already stale), then quick run (circuit/team/street), merge eng -> ws, ff dr-main, push, CI, chat copy, tell the owner (incl. rival time moves; the duplicate artifact).
- **Dec 8 (latest, 12b) progress on `eng`:** A plateau (tqx, DR.plateauOf, DR.resetEngineCal for tests) done; B records + cars done (b6ze/bpze/sr20det/ea113/lnf/v8_54sc/rb440; i4_20t retired: true hidden in the shop); C ratings done (tqx on 2JZ-GTE 315, Terminator 390, Hellcat 650, 302HO 300, 13B 217, LS1 350, LS7 470, LS3 426/420, VR38 545/463 pk6400, 997.2 493/479 pk6000, L539 759; adv labels on Hemi 425, LS6 450 (hp 350, Holley 800), 350 295, 283 185 (hp 160), 440 375; DR.advLabel in dealer/starter/engine shop); D DR.CAR_FACTORY (camaro F-body exhaust/airbox fpw .945 fpk -200 -> 308/332; camss L99 cams fpw .95 ftq -500, pistons .99, valves vt -600, red 6000 -> 401/410); E so far: DR.ENG_MIGRATE + DR.engMap in G.oppInst/awardCar, engV1 save migration (drops boost/launch/shift/revLimit tune), roster re-timed (`node tools/roster.js --engines`: 61 regulars changed; biggest Bel Air +0.76, Lightning +0.67, Charger +0.66, GTI +0.62; some were already stale from the gearbox build). Left: test refine/engines.js, snapai re-baseline (check diff only on changed cars), Guide line, docs (audit build notes, CHANGELOG, BACKLOG), full run, merge to ws, push.
- **Dec 8 (latest, 12): BUILDING engines phase 1 in `/home/user/dr-eng` (branch `eng`, from ws 4d74c98).** Steps: A torque plateau (`tqx` per engine: the curve stays flat after the torque peak just enough to hit the real peak torque with the rated hp; engines without it identical), B new records (B6ZE, BP-ZE, SR20DET, EA113, LNF, 5.4 SC, 440) + cars + BELL/FIT/TX/sound, C ratings + `adv` labels, D car factory parts (Camaro Z28 F-body exhaust/airbox; Camaro SS L99 parts on the LS3), E saves/rivals/displays/Guide/tests/ship. Physics notes: hp is calibrated (stockTpk), torque comes from the shape (tq rpm, pk rpm, highK from xp so hp peaks at pk).
- **Dec 7 night (US) -> Dec 8 morning: owner's asks (in order):** (1) finish the sound refine (hot rod 5k, blowers, all-banks polish) and push; (2) **PixelLab**: the PixelLab MCP server was added (`claude mcp add pixellab ... -t http`, local config, key NOT in the repo; tools load in a new session); read https://api.pixellab.ai/mcp/docs, say what we can do with it (2D sprites for sure; is a subscription worth it, could it do 3D models?), put it all in a doc (`docs/features/pixellab.md`); (3) **an engine audit like the trans audit** (car by car, real factory engines, "the Miata having the 4A-GE etc."): research + doc + questions, no code (`docs/features/engine-audit.md` is the parked stub). The overnight wake-up didn't fire; resumed Dec 8 morning (US).
- **Dec 8 (latest, 7): owner on the 305 after the quality pass (shipped 1df1287, CI green):** "sounds a lot better, a little electronic though. the idle sounds sick (keep it). One more refine pass to get that electronic sound out, same spot around 5k. Then go over ALL our sounds and polish with what we learned. And the centrifugal blowers sound a little electronic too." **In progress (no code yet):** measured "roughness" (30-300 Hz envelope flutter vs 0.5-30 Hz, dB) per loop: hot rod MADE loops (PSOLA, above 3,285) 19-29 vs its real loops 7-12, LS made 10-15. In-game renders (snd305.js, `snd2/`): fin_own305 8-14 along the pull, ls_open 7-12. Held-out test `eng/psolatest.py` (make a real loop from a lower one): every PSOLA/resample variant ~17-23 vs real 8.7 (LS). Next: find a made-loop method nearer the real flutter (stretch-scaled envelope smoothing / phase randomising / better source loop), rebuild v8_hotrod, verify by renders; then the centrifugal blower (enginesim.js cent = near-pure sine `sin(ph)+0.25 sin(2ph)`, bHz = rpm/60*3.4*11: make it a narrowband noise whistle + air rush + pitch wander); then the all-banks pass (rumble per bank, fixed-resonance notches via per-bank `tone`; old banks can't be rebuilt from source, so tone or post-processing of unpacked loops in `eng/lbanks`).
  - **Progress (hot rod):** cause found: the hot rod's loops above 3,285 were MADE from one short rev-up loop whose upper bands are noise (per-band cycle periodicity 0.0-0.2 vs the LS 0.5-0.9): a fundamental line + hiss = synth-like. Fix: the **Studebaker 350 tunnel ram** (lonemonk #238847, CC BY 4.0, already in wav/) has a slow idle-6,000 sweep; the tracker had locked onto half-orders: `eng/stude_track.py` writes a guided track (cycle comb from an anchor at 31 s; 1,935-5,660 rpm). Built B = rev ups + Chev 350 + Studebaker (`WOBMAX=1.8 LBLOCK=4`), relevel, then `eng/splice.py` keeps the CURRENT bank below 3,500 (on) / 1,950 (off) byte-for-byte (the idle = the lowest coast loop played at half speed, owner loves it) and B above, B EQ'd part-way onto A's shape (`BLEND0=0.25 BMAX=0.5`, above 250 Hz only) with loudness matched at the join -> `eng/lb_new/v8_hotrod_sp3` (test copy served from scratchpad `wwwt/` on port 8198). Render: idle unchanged (-29.1 dB, same bands), top now real harmonics. `loops.py` new `LBLOCK` (made loops: runs of cycles / rotation instead of a cycle-by-cycle shuffle, which scrambled drifting recordings into a buzz). Next: blowers (enginesim.js), then the all-banks audit (made loops' periodicity; maybe remake them from the banks' real loops).
- **Dec 8 (latest, 6): sound quality pass** (owner: "the 305 gets really weird up top around 5k, electric and bassy... quick quality check/pass"). Hot rod top loops were 75-80% roar: `loops.py` rumble gate + FFT de-rumble; rebuilt hot rod + Beetle; drag-car bank parked (Pro Mod / 1,000+ hp -> hot rod); per-bank `tone` in the player (hot rod: 290 Hz -10, 170 -3, +6 @ 850, shelf -2, cut 2x crank from 2,500 rpm, gain 0.9; Beetle: +4 @ 700, cut 1.7x). `polish/voices.js` guards the top's bass (<20%). Wastegate fix shipped 49a017e (CI green).
- **Dec 8 (latest, 5): owner's bug: Evo + external wastegate couldn't take a spring.** `physics.js` `S.wgExt = gate.ext && !oem` left factory turbos out; now `gate.ext && !e.diesel` (a diesel's boost ignores the spring), and with no spring picked yet the 10 psi Setup default applies. Evo + gate: 13.5-20 -> 10-20 until a spring is picked; every other build identical (old vs new compared). `refine/boost.js` has the Evo case. Sound round 2 shipped d98ac24 (CI green).
- **Dec 8 (latest, 4): engine sound round 2 BUILT + pushed** (owner: "use what you think is best... do what we can with what we got"; also asked: other free sources, drag-strip launches, YouTube licensing, a sound audit doc). Built: `v8_hotrod` (Ears68 hot rod + lonemonk 350), `v8_promod` (Ears68 2,000 hp drag car), `vw_bug` (contact-mic Beetle) from Freesound previews; one main car per bank + `relevel.py`; `DR.ENG_BANK_BUILT` / `DR.engineBank(eng, build)` (built = Stage 2+ cam or e2/e3; big = 1,000+ hp); cam lope on recordings; coasting above the coast ladder hands to pulling loops; gains hot rod 0.55, Beetle 0.45. Cummins + Lambo V12 recordings too thin: not built. New `docs/features/sound-audit.md` (everything sound: voices table, sources, YouTube = only CC BY via Wikimedia's video2commons or the creator's OK, record-our-own tips, plans). Test `polish/voices.js` (in run_all). Quick run clean. Before/after page: https://claude.ai/artifact/XXjUwWB7zHPKCoMz9sqvUm. Work dir (rebuilt lbanks, wavs, tracks): scratchpad `eng/`.
- **Dec 8 (latest, 3): engine sound answers:** free first; stock + built voices; first the classic V8s, Pro Mod/drag, Cummins + V12 + Beetle. The owner asked me to make a burner email + Freesound account: declined, using the public previews. Listening page published (https://claude.ai/artifact/XXjUwWB7zHPKCoMz9sqvUm, 16 candidates + the game's stock/built 305); waiting on their picks by ear, then the written plan. Chip fix shipped 570b825 (quick run clean, CI green, chat copy v196).
- **Dec 8 (latest, 2): the owner's bug "can't pick drive / tow / trailer":** not gone, the Dec 3 "goes with your last load" rule hid it behind a tiny "Change load" link (cut off on a phone). Fixed: the way is now the card's first chip, blue "🚗 Drive it ▾" (`screens.js` `changeLoad` → `UI.poster` `o.way`, streetstart too, `.pchip.waychip`), Guide line, `refine/r1b.js` updated. Commit 2825692, quick run going, then push. Sound research written to `docs/features/engine-sound-2.md` (audit table, Freesound CC0/CC BY candidates, 4 questions); Pixabay + Sonniss block scripts (owner can check in a browser).
- **Dec 8 (latest): the 3D watch SHIPPED 6549686** (full run clean 72/72, rivals identical, bundle checked, chat copy v195). Code map + calibration in `docs/features/watch-3d.md`. **Now: the owner's engine-sound ask** ("our 305 sounds not great... blown 305 with cnc heads, cam, open exhaust sounds not right"; then "we may just have a poor quality recording... the LS is like dang thats an LS, the 305 is meh, digital, not aggressive"; then "keep an eye out for other recordings... a lot of engines id like to improve... kick ass amazing sound"). Research in `docs/features/engine-sound-2.md`; no code until the owner picks.
- **Dec 8 (later): tire sizes built** (owner picked all 23; the 28x10 kept: the 28 that fits stock wells on 9 cars). Shipped e2ce60a (quick run clean, 9 min; rivals identical; bundle check clean; chat copy republished). Also fixed: the gearbox chips' CSS class clashed with the tire steps' `tchip` (renamed `gbchip`). **Watching the hired circuit driver in 3D, option B: approved** (answers: a Watch in 3D choice at entry; leaving = skip to the flag; Push / Normal / Save it in the first build; rivals at the Settings difficulty with its pay; **8x replaces 16x** everywhere: 3D speeds 1x/4x/8x incl. the co-driver, the 2D view's fast-forward 8x shown plainly). Building in ws.
- **Dec 8 (later): two owner asks.** (1) **More drag slick sizes** (28x10-15 etc.) and a check of the whole tire section: audit + research + 23-size plan in `docs/features/tire-sizes-2.md` (cause: one height per width on 15 in slicks; the 28x10.5 standard missing; radial/street slicks, drag radials and the classics' 15 in street sizes had gaps too). Asked the owner to pick; no code. (2) **How easy to watch your hired circuit driver in 3D?** Answered with options A (3D view of the planned race, ~one build) / B (autopilot decides, rule change); in BACKLOG Waiting.
- **Dec 8: real gearboxes shipped** (3befef3, from `trans` merged into ws; full run clean ALLDONE, rivals identical, bundle check clean; the chat copy republished). Stock-car snapshot lines updated (Nova, Charger, Aventador, Willys). The store-release renaming list (owner asked) is at the top of BACKLOG. Next on the owner's list: the engine audit (parked doc), when they say go.
- **Dec 7 (later): the transmission plan is written** (`trans-system.md` section 3; research in 2d-2f: Gearstar's build sheets per level, Tick's T56 levels, Calimer's MT82, JustJap's GR6, PPG kits, SunCoast's 68RFE...). Every real box once by bellhousing family, Stage 1-4 where builders sell them (some top out), holds = owners'/builders' number, a factory box holds its factory engine, breaks per internal part with collateral (3c), repair bill itemized, While it's apart, stages open with drivetrain levels, adapters $600/$700, old saves to the lowest stage holding as much, rivals keep their boxes behind the scenes. **Owner's answers (Dec 7): all four recommended** (holds = what owners run; stages open with drivetrain levels; use the estimates; AWD/rear-engine cars own box only). **Owner: build it as written (Dec 7).** Building in `/home/user/dr-trans` (branch `trans`), all at once; then the full run, push. Progress: WIP commit on `trans` (data in data.js GEARBOXES block: DR.TFAM families, generated ids fam/fam_sN/grades, DR.TINSIDE; parts.js DR.transOffer/transFits/bellOf/transInside/transBreak/transNext/transStep; game.js transV1 migration, G.transBuild, G.transAdapter, itemized bill, DR.transMapLegacy; garage.js transBlock window, gearbox list groups, header 'Build it up', While it's apart in the bill; guide 'gearbox' page). Test `tools/tests/refine/trans.js` passes; rivals identical; stock-car lines change: Nova (Powerglide), Charger (727), Aventador (ISR ratios), Willys (M21 ratios). Done since: engine swaps (a sideways engine brings its transaxle, DR.ENGINE_TX; a rear-drive box from another engine pays an adapter line in swapFit; a box that no longer fits goes to the shelf), won rival cars mapped (season.js awardCar), own boxes fit their own car with any engine, stage n opens at level n on your own box, builds priced from the box in the car, docs (build notes, CHANGELOG), bundle check clean. **The full run is going on `trans` (port 8201, out/all.txt)**; when ALLDONE and clean: merge trans into ws, ff dr-main, push, CI, republish the chat artifact, tell the owner (also: the store-release renaming list is at the top of BACKLOG, owner asked Dec 7).
- **Dec 7: trans plan answers** (in `trans-system.md`): family + any box with an adapter; breaks only; old saves keep what's in; rebuild offers a stage up; **Stage 1-4**; real ratings; **dig deeper** on the unrated boxes first; **all families at once**. Now: deeper research (section 2d of the doc), then every family's stage table, then the plan for approval. No code.
- **Dec 7: transmission audit + plan** (owner: go; stages 1/2/3 on top, real internals underneath, part-level breaks with collateral: a snapped input shaft can grenade the box): `docs/features/trans-system.md` (car-by-car audit, ratings research, draft plan, 8 questions). Engine audit parked in `docs/features/engine-audit.md` (the Miata's 4A-GE...). **No code** until the owner answers.
- **Dec 7: transmission direction** (owner, before reading the doc in full): audit and dedupe the gearbox list (each box once: the TH400, the Powerglide... then upgrades up to the billet case), realistic per-box upgrade steps, **no percentages**. He's reading `docs/features/trans-depth.md` first: **no research until he says go.**
- **Dec 7: the chat's game link updated** (owner: it was the Dec 3 build): https://claude.ai/artifact/EYZ1waWG2ZfxtWGcqWL9zU now holds 3692327 (bundle_web.py --fragment, published to the same URL). It's a separate copy from GitHub Pages: it only changes when we republish it. Sent the trans doc again.
- **Dec 7: car classes shipped** (merged with the spring fix; full suite clean on `cls` before the merge, ALLDONE, rivals identical; `docs/features/car-classes.md`).
- **Dec 7 (night): transmission depth talk** (owner, then went to bed): the Monte in mid Class 2 outruns every box (factory automatic 405 lb-ft, T5 347; his 441; drivetrain L3 opens a section after the engine's). Research and six options in `docs/features/trans-depth.md` (my pick: a Transmission Build slot, Street / Performance / Race); **no code** until the owner picks. Classes build: full run going on `cls`; then merge ws (the spring fix) into cls, quick run, push.
- **Dec 7: fix, springs past the draw-through** (owner's screenshot: 14 psi spring, boost stuck at 10): the springs stop at what the system takes (`S.wgMaxI`); shipped from ws (boost/drawthru/carb tests, rivals identical). Merge into `cls` before the classes ship.
- **Dec 7: car classes talk** (owner: too quick for Club after the turbo, wants Forza-style classes, two ratings: circuit and drag). Owner's answers in (number + letter; a bought, adjustable restrictor that unlocks with the first turbo, nothing free; shown in the part window, parts screen, garage, event cards; drag rating only). Plan **approved** (`docs/features/car-classes.md`): ratings (circuit from the ideal lap, drag from the 1/4), shown in the part window / parts screen / garage / event cards; open races onto the career's six classes; Restrictor Plate Set ($300, Intake, unlocks with the first turbo, any engine), one plate, out at drag entry and back in at circuit entry (10 min each, offered like the tire swap). **Built** in `/home/user/dr-cls` (branch `cls`): `refine/classes.js` passes, rivals identical, the nearest tests pass. Next: the full suite (shared change: physics, race flow), bundle checks, push. Front wheels 1 h shipped (f111132).
- **Dec 6 (later): the owner's report, wheels and tires on both sets:** the 18" wheels and front tires fitted to the drag set can't go on the circuit set without buying another pair. Reproduced (a fit goes on one set once the sets differ; plus a leak: the replaced part goes to the shelf while the other set keeps a copy). Plan in `docs/features/shop-drag-circuit.md` (Sharing a part between the sets); **owner picked all three recommended** (ask each time; remount +1 h a pair; old saves share). **Shipped** (6f56270, branch `share` merged into ws; quick run clean in 8 min, bundle check clean, rivals identical): test `wsets/ws3.js`, ws1/ws2 updated (remount). Front wheels 2 h to fit vs rears 1 h: owner (Dec 7) said both 1 h; done (calendar.js HOURS `fwheels: 1`; ws3 checks 1,1; rivals identical). The full run on the boost change finished clean (once the three stale drag tests were fixed: db4f8d4); the quick run timed at **8 min** (all clean).
- **Dec 6: boost creep shipped** (e42f790, pushed on targeted checks: owner's "Push now"; `docs/features/boost-creep.md`): external gate springs in Setup (5/7/10/14/18), creep from the turbo's size and the target, no intercooler on a draw-through (to the shelf; old saves too); test `refine/boost.js`; rivals identical. The full suite on it runs behind (`out/all.txt`, port 8171): check ALLDONE, fix anything. Then time `run_quick.sh` alone (not with the full run) and tell the owner both. `run_quick.sh` + the tiered policy committed 8c0edfd in ws, **not pushed yet**.
- **Dec 6: draw-through built** (`docs/features/draw-through.md`) in `/home/user/dr-dthru` (branch `dthru`): the $400 Sport kit, 10 psi, no intercooler, the fuel's cooling 25 C (owner's later pick); test `refine/drawthru.js`; rivals identical. Shipped with the wording fixes and the carb messages (full suite clean, rivals identical).
- **Dec 6: the owner's bug (boosted 305, no boost):** the factory Quadrajet can't take boost (by design); the reason now shows on Setup, the turbo's window and line, and the parts list (`DR.carbNeeds`, a `carb` bottleneck). Design question in BACKLOG Waiting (Sport turbo vs Pro blow-through carb). Full suite on the wording + this, then push.
- **Dec 6: wording fixes built** (wording-audit.md: the seven paths, the names, "Clear 3", This Week's footer dropped, the drag tab Practice; the full read on hold). Full suite, then push.
- **Dec 6:** the spare set's width check (owner: go ahead), in ws. The
  wording audit re-checked after the career cards (owner asked): fixed /
  partly / open marked, new: the drag "Test & tune" tab vs the Test & Tune
  event, This Week's circuit lines; seven questions now (sent again).
- **Dec 4 (evening): the ladder look built** in `/home/user/dr-ladder`
  (branch `ladder`): tests `refine/ladder.js` + the updated ones pass, the
  pad sweep found and fixed rows scrolled sideways. Shipped 183273e (full
  suite clean, bundle checks clean). Waiting on the owner: the wording
  audit's questions, the spare set's width check.
- **Dec 4 (afternoon): the ladder look approved** (decisions in
  `docs/features/ladder-presentation.md`): ideas 1-7 on drag and circuit
  at once; cards ordered soonest first; the King's card is his car (art =
  the vehicle). No night map, no flyer skins. The owner wants the week's
  limit used before it resets (Sat 03:00 UTC, 10 PM their time): no 95%
  stop today. Spare width check still waiting.
- **Dec 4 (late morning):** AWD spare tires (owner: go ahead): built in
  `/home/user/dr-spares` (branch `spares`): `gear.js` sets carry `ftire`,
  `fwheel`, `fwear`, `fn` on an AWD car (P.awd, setNow, setPrice,
  setDims, setName, setFits, buy, the swap job, Pit gear's card and list);
  test `tools/tests/refine/spares.js` (FWD, RWD, AWD, an old pair, all
  seven AWD cars). FWD checked: right already. The owner is reading the
  two docs. Shipped c5870b4 (Ray's pick, icons, AWD spares; full suite clean, CI green). Waiting on the owner: the docs' questions, the spare set's width check.
- **Dec 4 (morning):** Android install: the owner picked the web version
  installed from Chrome (auto-updates); added `icon-192.png`,
  `icon-512.png`, `icon-maskable-512.png` to `manifest.webmanifest`
  (Chromium's CDP reports no installability errors, as a Pixel 7 too; the
  phone lands on phone.html, which links the manifest). The APK is a debug
  build signed with a fresh key per CI run (an update means uninstall and
  a lost save): not changed (BACKLOG Decided).
- **Dec 4 (morning, the owner back):** Ray's pick may be a non-DOT slick
  (owner), with a NOT STREET LEGAL tag, a line and the best street-legal
  one named. Sent the owner both docs; asked about the AWD spares and the
  spare width check (BACKLOG Waiting).
- **Dec 4 (07:50 UTC), overnight done:** both docs written
  (`docs/features/ladder-presentation.md`, `docs/features/wording-audit.md`),
  the Rev Limiter hint fixed for fuel-injected cars (47ded77; carb test +
  rivals snapshot), my "greyed" fixed. Pushed with the docs (6d7ad54; full suite clean, CI green; the sweep's 7e4451f green too). Waiting on
  the owner: the two docs' questions, Ray's street-legal pick (BACKLOG
  Waiting), the AWD spare tires question. Week ~84%.
- **Dec 4 (07:10 UTC):** shipped the tire shop (804923d: catalog + steps
  + Ray's pick; CI green) and the controller sweep (7e4451f; full suite
  clean, the sweep test's off-screen fix). The 5-hour window ran out at
  04:11 and came back at 07:00; the week is at 83% (stop near 95%). Now:
  the two docs, no building: `docs/features/wording-audit.md` and
  `docs/features/ladder-presentation.md`. Found so far for the audit:
  stale paths ("Upgrade > Tune" / "Tune > Tuner" when the tab is SETUP;
  "Upgrade > Wheels & Tires" and "Upgrade > Fuel & Spark" missing
  "Parts >"; "Race Team > Test Lap"), "greyed" vs "gray", drag "Finish 3"
  vs circuit "Win 3" of a section, KING vs KINGS tabs, the ladder's
  summary said twice.
- **Dec 4 (04:10 UTC):** tire shop parts 2-3 committed in ws (e68acac;
  `tools/tests/tires/steps.js` passes on all 45 cars; bundle checks clean);
  the full suite running on ws (out/all.txt, port 8161). The controller
  sweep committed on branch `sweep` (`/home/user/dr-sweep`, 54a679a, on
  top of e68acac): `h()` marks tap targets `_tap` and the pad presses them
  (the parts list, race rail, tuner tabs, dealer, Guide topics, calendar,
  tire cards were out of reach), left/right step sliders and lists, A
  ticks boxes; `tools/tests/pad/sweep.js`. Ray's drag pick stays street
  legal unless the car runs slicks already (my call overnight: tell the
  owner). Next: suite ALLDONE clean -> push ws; merge sweep, suite, push;
  then the two docs (wording audit; career ladder presentation).
- **Dec 4 (03:25 UTC), overnight progress:** in ws, not pushed yet: the
  open-lock unlock icon (8acdbd3), tire catalog part 1 (455612a: 150
  tires, twelve types, `tools/tests/tires/catalog.js` passes). Uncommitted
  in dr-ws: **part 2, the stepped shop** (garage.js `tireSteps()` inside
  `catalogGrid`: type cards with bars, rim chips, width chips greyed by
  `DR.tireWhy`, height cards; `DR.tireSize` / `DR.tireWhy` in parts.js;
  `.tsteps` styles) plus **Ray's pick** on the type step (part 3's core:
  the most launch grip for the drag set, the most cornering grip for the
  circuit set, that fits and is open; "Show me" jumps to its size). Next:
  a steps test (`tools/tests/tires/steps.js`), docs, commit, full suite
  (timeout 7200000, wait for ALLDONE), bundle checks, push ws -> dr-main,
  CI (also 9170a3b's). Then the controller sweep, then the two docs (no
  building). Usage at 03:25: week 81%, 5-hour 87% (resets 07:00 UTC;
  wake-up trig_018SBj8XtHi5adrc1BFG6ifN at 07:05). Test server: port 8197
  serves dr-ws/www.
- **Overnight Dec 4 (from 03:10 UTC; the owner asleep):** shipped
  9170a3b (carb + sound + HUD + controller + Hot Laps; full suite clean).
  **Stop near 95% of the week** (77% at 03:06; resets Sat Dec 5 03:00
  UTC). Order: (1) the unlock icon: an open lock instead of the present
  (owner: yes); (2) tire catalog, part 1 of the approved plan
  (`docs/features/tire-shop.md`), build + full suite + push; (3) a
  controller sweep (every screen reachable, fix what isn't), push; (4) two
  docs, **no building**: a wording audit of the whole game (miswording,
  contradictions, over-wording) and the career ladder's presentation
  (research, critical thinking, be creative; maybe hide locked events,
  maybe show races like the street spots); (5) tire part 2 (the stepped
  shop) and part 3 (Ray's pick, bars) as the budget allows, each pushed.
  When the 5-hour window runs out, a send_later wake-up at its reset.
- **Dec 4 (02:45 UTC):** everything tonight is on branch `hot`
  (`/home/user/dr-hot`): carb rev limit + sound + HUD (aac22f0), the
  stock-car snapshot lines (2043c80), the controller (85c5a09), Hot Laps
  (b1cbda6). Bundle checks clean. The full suite is running on `hot`
  (one suite at a time: two at once slows both past the 2-hour limit).
  When it ends with ALLDONE and is clean: in dr-ws `git merge --ff-only
  hot`, dr-main ff, push, CI. Waiting on the owner: the tire shop talk.
- **Dec 4 (02:30 UTC), the owner's answers:** carb engines: no limiter on
  a stock carbureted V8 (the Beetle keeps its factory rotor limit), a
  $200 Adjustable Rev Limiter box in Fuel & Spark, the CDI box says it has
  one. Engine sound in the 3D races: rivals' engines, shifts and turbo,
  tire squeal. Race HUD: drop the ahead/behind names (done in dr-ws,
  uncommitted). Tires: talk first (my take sent). Then, after those: the
  Hot Lap notes (BACKLOG). Building in `/home/user/dr-ws` (branch ws).
  Order (owner): sounds, then **controller support** (menus + drag
  races), then the Hot Lap notes. Carb limiter + HUD built and tested
  (refine/carb.js), not committed yet.
- **Dec 4 (02:30 UTC):** carb + sound + HUD committed in ws (aac22f0, the
  stock-car snapshot lines updated 2043c80: rivals identical); the
  controller in `pad` (85c5a09, rebased on ws); suites running on both.
  Hot Laps (owner): a rewound clean lap counts, win = beat the 2nd-best
  regular, the ghost off by default: building in `/home/user/dr-hot`.
- **Dec 4 (02:10 UTC):** the polish (models, dashboards, mirror) shipped
  (fa4f316; full suite clean incl. the drag side; CI green). The owner's
  notes from a playthrough: the unlock icon (a present) should be an open
  lock; carb engines' rev limit (research in
  `docs/features/carb-rev-limit.md`); the tire shop in steps (my take in
  `docs/features/tire-shop.md`). All three wait on a talk (BACKLOG). Also
  waiting: engine sound (what more) and the race HUD. Background runs
  stop at 30 minutes unless given `timeout` up to 7,200,000 (the full
  suite needs ~60-90 min).
- **Dec 3 (night, UTC):** the fixes shipped (cfeca6e, CI green). The
  polish pass (step 5) is built in `/home/user/dr-hud` (branch `hud`, on
  top of `polish`): car models (c7dcbdf: the rail by hand, open beds, the
  side view read with wheels skipped and the tallest run as body, narrow
  scoops), four dashboards (c7dcbdf), the cockpit mirror (c815153). Tests
  `tools/tests/polish/models.js` and `hud.js`; a model gallery script in
  the scratchpad (not kept). Assists were already in the pause menu. Two
  questions in BACKLOG Waiting: what more for engine sound (yours already
  plays), and whether anything on the race HUD bothers them. Next: the
  full suite on `hud` (wait for `ALLDONE`), bundle checks, push.
- **Dec 3 (evening, UTC):** Round 3 + the idea picks pushed together
  (f16f44d; full suite clean, bundle checks clean). The fixes batch is
  built in `/home/user/dr-fixes` (branch `fixes`, test
  `tools/tests/refine/fixes.js`): AWD tire wear (`G.awdShare`,
  `G.wearName`, the fronts' wear in `inst.wear.ftires`), Style > Wheels
  opens the driven wheels, the two big turbos. The twins are **8885s, not
  8891s**: twin 8891s couldn't spool on half a six each (2,130-2,384 hp);
  the 8891's compressor on an 85 mm turbine gives 2,855 hp on a full-race
  VR38. The 102 mm single: 3,031 hp on a 2JZ, weak on a V engine (the
  crossover pipes). BACKLOG restructured: Next up, In progress, Waiting,
  Parked, Loose ends, **Shipped** (newest first), Decided; no line lost
  (checked line by line). Next: push the fixes, then the polish pass
  (step 5), smallest piece first (car models), a push per piece.
- **Dec 3 (later), the owner:** add the bigger turbos for 3.0-3.9 L
  (**both**: twin 8891s ~$32,000 and a ~102 mm single ~$28,000); AWD tire
  wear (front wear, both axles charged); fix Style > Wheels; the drivable
  races' **polish pass, all four items** (car models, dashboards, engine
  sound, mirrors and HUD); clean up the backlog without losing anything.
- **Dec 3 (morning), the owner:** keep each street challenger once a
  night. Round 3 (crews, bosses, early parts; commit 129f234) and the idea
  picks (a9bb28e) built and tested (refine/r3.js, refine/ideas.js); one
  full suite on both before the push. Answers in
  `docs/features/refinement.md`, build notes there and in
  `docs/features/ideas-dec4.md`. Then the idea sweeps' picks: 1 (the shop's
  short locks), 2 (the shop's tabs fit), 3 (a wall of names, after Round
  3), 5 (rivals text you), 9 (next race from the garage), 10 (share a
  timeslip or dyno sheet). 11 and 12 liked but parked; 4, 6, 7, 8 parked
  (BACKLOG).
- **Overnight Dec 2-3 (the owner is asleep):** ship Round 1a, then Round 1b,
  then build Round 2 and **push it** like the smaller rounds (owner: "Build
  and push it"). **Stop when the weekly usage nears 75%** (it was 47% at
  03:10 UTC; resets Sat Dec 5 03:00 UTC). Check it with list_events on this
  session, kinds ["rate_limit_event"] (seven_day utilization). When the
  5-hour window runs out, set a send_later wake-up for just after its
  resetsAt (the owner asked for these alarms). One is set for 05:25 UTC.
- **Overnight Dec 2-3, done:** Round 1a (58a4606), Round 1b (01f374c) and
  Round 2 (ba95a22 + 0382747) shipped, every full suite clean, CI green on
  each. The idea sweeps are in `docs/features/ideas-dec4.md` (for the
  morning chat). Stopped there (Round 3 wasn't on the overnight list, and
  Round 2 should be played first); the week's usage was about 56%.
  Questions for the morning: each street challenger once a night (my
  call, keep?); the ideas doc; Round 3 next?
  Gotcha found: `UI.refresh` replays the menu's original tab name, so a
  routed old name ('career' with careerSub) must not route again on a
  redraw (RaceMenu uses `UI.raceTab` when `UI.refreshing`). The race menu's tabs are now week, drag,
  circ, street, events; old names route (`screens.js` route()).
- **If everything above is done** (owner, Dec 3): a few quick sweeps of the
  game for improvement ideas, weighed against the goal at the top of
  CLAUDE.md. Ideas only, no code: write them in
  `docs/features/ideas-dec4.md` for the morning chat.
- Dec 3 (later): refinement Round 1a shipped (event cards as posters,
  unlocks by Ray's text and NEW, short locks). The owner's plan for the
  rest is in `docs/features/refinement.md` (Round 1b, the layout and the
  street, crews and bosses).
- Dec 3: two sets of wheels and tires per car shipped (drag set, circuit
  set, the swap 30 min / $60, offered at entry). The tester's phone had
  been on a copy from before Build 3 (browser cache): reload. Next: the
  owner's refinement pass (fewer words, unlocks as notifications, the
  layout): ideas first.
- Dec 2 (late): career rework Build 4 shipped (the street start for new
  games, the racers fitted to your car, first-time cards). The rework's
  plan is done; next: the balance run-throughs the owner asked for, the
  rerun-points answer, then the backlog (nitrous follow-ups, new cars).
- Dec 2 (night): career rework Build 3 shipped (the drag start: class 1
  Test & Tune, Grudge Night, Shootout, Street in three sections; class 2
  8-car Brackets and No-Prep; reruns for the entry). Next: Build 4 (the
  street start, first-time cards). Owner's Build 2 balance answers: 1a 2a
  (leave both for the balance pass).
- Dec 2 (late): career rework Build 2 shipped (the circuit layout: Club's
  three sections of Hot Lap, Sprint, Night, Feature; Spec and Endurance
  from Touring; Features). Next: Build 3 (the drag start: Test & Tune,
  Grudge Night, Shootout, Street in class 1), then Build 4. Owner: balance
  waits for full run-throughs once the career is more solid; two balance
  questions put to them with Build 2 (the Hot Lap target in a starter car,
  the Hot Lap's money per minute).
- Dec 2 (later): career rework Build 1 shipped (2-lap circuit races, a
  handicap start with a reversed grid, money per minute kept, difficulty
  retuned in 3D). Next: Build 2 (the circuit layout: class 1 Hot Laps and
  3 sections, features, spec and endurance from class 2), then Build 3
  (the drag start), Build 4 (the street start, first-time cards, saves).
- Dec 2: shipped difficulty (Settings: Easy / Normal / Hard, rivals'
  mistakes, where you stand), the racing-line fix (no red on a flat-out
  straight), then the project helpers (build stamp, Bug report, checks
  before publishing: `docs/features/dev-helpers.md`). Owner (night): the
  career is next: shorter circuit races, an easier first class; research
  and 16 questions in `docs/features/career-rework.md`, waiting on the
  owner. Nitrous: a rough version shipped the same night (`DR.CNOS` in
  circuit.js holds every number; retune after the career rework). Next: **circuit nitrous** (plan approved,
  `docs/features/circuit-nitrous.md`), then step 5 polish (car models,
  dashboards, mirrors), the tester's notes whenever they come, new cars
  (waiting on the PixelLab subscription).
