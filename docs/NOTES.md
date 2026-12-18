# Notes between sessions

Read this at the start of every session; keep it current. It holds what a
long conversation would otherwise lose when it's summarized: where we are,
the owner's standing wishes, decisions, the working setup and the gotchas.
**The docs' map is `docs/README.md`.** The feature files (`docs/features/`)
are the record of each feature, the backlog (`docs/BACKLOG.md`) the queue,
the changelog the tester's notes. The step-by-step log of past work is
`docs/archive/notes-log.md`.

## Where we are (replace, don't append; log each step in the archive)
**Updated Dec 16.**
- **Live for the tester** (https://bdavis2451.github.io/Drag-racer/, chat
  copy https://claude.ai/artifact/EYZ1waWG2ZfxtWGcqWL9zU, v216 = build 610):
  **build 610 (07a9173, Dec 16, tag build-610, CI green): maps phases B and
  C, the surfaces (rubber reworked: many cars) and the landmarks on every
  track**; build 609 (the launch, the canyon, neon); **build
  608 (3824a6d, Dec 16): Brandon's playtest fixes**; **build 606: the build number
  on the title screen, tag build-606**;
  **the skies (build 605)**; **the test race button (build 604)**; **the voxel
  cars play test (c550a21, Dec 15, CI green): every car in a 3D race is the
  voxel AE86**;
  Ray's builds (5da890a, Dec 12); the tune and the bolt-ons, the import
  engines (de57548 + 6ec33e6); the LS3 / LS7 / Coyote parts check (976c126);
  the circuit skill curve (3b6e979). CI green on all.
- **Shipped Dec 13 (4a394dc, CI green, chat copy v211):** how the AI launches on the street
  (`docs/features/street-launch.md`; owner: revs + soft start, accept the
  harder class 5-6 street nights and recheck them in the balance
  run-throughs, hide the cost in loading). Full run clean (79 lines),
  snapshot identical. The docs were organized first (703416e).
- **Art talk (Dec 14-15): the voxel car look.** The owner loves a voxel-car
  game's cars. Test car: the AE86 (pop-up Trueno: **use Trueno references,
  not the Levin's nose**), spin page https://claude.ai/artifact/CcfNbL9DxDeY6vgwMNWQX8
  (v12), files `docs/art/voxel-test/`, scripts `tools/voxel/` (`build_m.py`:
  rules in metres, any cube size). Rounds 1-9 in `car-art-plan.md`; the owner
  likes the hood (leave it). Round 10 (Dec 15, after "v9 looks worse, match
  the photos"): cameras fitted to two Commons photos of a 1983 GT-APEX
  (`camfit.py`) and the model laid over them; the cabin now leans in per
  Toyota's front-view drawing; the factory tail (no spoiler, lamps in a
  black garnish, white bumper over black). **Cube size: the other game is
  ~66 per metre, not ~44** (my first count was wrong); the owner: "I like
  the 66, looks so much better." 66 = ~26,000 triangles; phone test at 66
  is the owner's to run. Listing photos: we used none (BaT's terms forbid
  tools; C&B, Goo-net block scripts); the owner can send screenshots.
  **Swappable parts (owner's yes, Dec 15):** every cube filed under a part
  (bumpers, skirts, hood, head/tail lights, mirrors, tip; the rest is the
  body, "kit 0" as in NFSU2), mount points for bolt-ons, each part its own
  object in the .vox (the 66 now has one); spin page v11 has Car / Parts.
  No new parts yet. Owner: 60 fps at 66 with 12 cars. Round 12 (v12):
  curved sides and flared arch lips from Toyota's drawing, the hood part on
  straight shut lines. **Play test (owner's picks: all 10 cars as voxel
  AE86s, glossy, a far-car switch, on for everyone in this build): built,
  every car in a 3D race is the voxel AE86, a frames-a-second readout on the
  race screen** (`docs/features/voxel-playtest.md`; car files in
  `www/models/`, updated by rebuilding, no code change). **Owner (Dec 15):
  60 fps in races.** Done: the 86's A and C pillars (holes in the shell at 66,
  fixed; spin page v13, the game's car file). Done: a quick
  look at rivals "bouncing a bit while racing ... rubberbanding kind of"
  (measured: rivals drive as smoothly as your car; waiting on the owner's
  video). **3D maps polish (`docs/features/maps-polish.md`): the owner picked
  everything (A backgrounds, B surfaces, C landmarks), backgrounds first;
  phase A is being built** (a new `www/js/drive3dsky.js`). **Test race button (Dec 15, `test-race.md`): live** (4d1466d, CI green;
  title screen + circuit track screen; track, 6/10/12 cars, 1-5 laps picked
  each time; nothing counted). **Maps phase A (the skies): live** (ef72a6a = build 605, pushed early at the
  owner's ask; the full run after it was clean, 82 lines). **Build numbers
  (Dec 16, `dev-helpers.md`): the title screen shows BUILD <n>, the publish
  workflow tags each published build `build-<n>`.** **Build 609 live (Dec 16: the launch tie-in, Canyon Run as a mountain road,
  downtown's neon; Brandon: the canyon "looks so much better"). Maps phase B
  (surfaces: pixel asphalt, rubber, mown grass, gravel traps, the airfield
  toned down; `maps-polish.md`) built.** Brandon (Dec 16, on the surfaces
  screenshots): the corner rubber "looks like marks from just one car instead
  of rubber laid down by many cars" (reworked: a worn band + many faint tyre
  lines) and **go ahead with phase C, the landmarks: built**
  (`drive3dlandmarks.js`, all five tracks; the canyon got a low scree shelf
  at the cliff's foot so its boulders have somewhere to lie; test
  `web85_landmarks`). B + C shipped together as build 610; screenshots sent to Brandon's chat (https://claude.ai/artifact/2Gj1oyRBVLCXzEKtcZ8b11). Full run clean (85 lines, snapshot identical); then three fixes copied in (Pixel Raceway's writing canvas 512 wide, the water tanks on the front row, the billboards' faces wider) and the 3D group re-run. The bouncing video is on hold. The Monte
  after. **Do a car batch in a
  fresh session:** the context re-read at every step is most of the cost.
  Nothing in the game.
- **Voxel cars: `docs/voxel-car-build-skill.md`** (Dec 18, owner's ask): read it first in any voxel-car session (tools, 66 per metre, parts and mounts, references, the done checklist, one fresh session per batch). Brandon's answers (Dec 18) are at its top: 66 per metre only, stock bodies only (mount points and the parts framework, no kits or wings until after the phase 3 polish), bolt-ons per car and much later, no badges or logos (real names for now), script finishing, one revertable commit per car straight to the tester branch, retest the cube limit as cars grow. No car started; the per-car limit waits on the next phone test, with different car models (not copies of one car). Voxel models are for the current 45 cars only; the 30-car list (`new-cars.md`) isn't final (Brandon is reworking the car list). Reference photos: building only, never in the game; when a site blocks tools, Brandon sends screenshots if the photos can legally be used as reference. Ghost duels: cut (Dec 18).
- **Waiting on the owner:** BACKLOG "Waiting on a yes or no".
- **Parked by the owner:**
  - car art (a 3D-first Tripo / Blender plan in `car-art-plan.md`; waits on
    usage and maybe a Tripo plan);
  - money and mystery boxes (ideas only);
  - hosting / a private repo (back burner).
  - The old `PixelDrag.apk` on the APK release is the owner's to delete
    (this session gets a 403 on releases).
- **Tripo (Dec 9):** the MCP server was added user-scope in the container
  (`claude mcp add --transport http --scope user tripo
  https://msapi.tripo3d.ai/mcp`, then `claude mcp login --no-browser tripo`,
  the owner pasting back the localhost redirect). A new container needs the
  add and login again. Its free-plan models are test-only and can't be
  exported without paying (don't work around that). Reading Claude's stored
  credentials to reach it was refused (don't work around that either).

## The owner's standing wishes (beyond CLAUDE.md)
- **Fix what you find, on good data (owner, Dec 12 night):** "if you see
  any that need work go ahead and fix em. Just make sure we're using good
  data." Measure before and after, test, ship, report. A new feature, a
  balance or rule change, or anything that moves the rivals is still a
  question first.
- **Docs (owner, Dec 13):** keep them organized: one map
  (`docs/README.md`), NOTES short and current, history in `docs/archive/`.
- **Quality over usage (owner, Dec 9; also in CLAUDE.md):** never trade
  quality for usage. Avoid waste, but research, build and check thoroughly:
  the goal is a game good enough for market. (The earlier "hold big work, save
  usage for bugs" still decides WHAT we take on; this decides HOW WELL.)
- **Gotcha (Dec 15): the voxel cars slow the tests' software renderer** to
  ~8 frames a second. The tests' autopilot now steers every physics step
  (it used to once a frame, which at 8x put web34c's car into a wall at
  times); `D.debug3d.carMesh()` is the drawn model, `voxMesh()` the voxel one.
- **Gotcha (Dec 6): read the drag lines too.** `out/all.txt`'s `drag: <test> exit N` lines carry exit codes; my check grep skipped every `drag: ` line, so ltest ("Finish" -> "Clear"), web6 and web8 (the career cards: tap the Heads-Up card before Enter) had been failing unseen since the ladder cards and the wording fixes. Check with `grep -v 'exit 0 errs: 0\|identical\|ALLDONE\|drag: DONE' out/all.txt | grep -v 'exit 0$'`.
- **Testing, tiered (owner, Dec 6):** small fixes (a text, a message, one
  screen): the change's own test + the rivals snapshot + a syntax check of
  every file + a look at the screen (~5 min), then push. One system: the
  quick run, `tools/tests/run_quick.sh` (no 3D driving tests, one drag pass
  variant, two lanes at once; ~15-20 min; results `out/q/quick.txt`, ends
  QUICKDONE). Big or shared changes (physics core, race flow, the UI
  helpers, driving) and before big ships: the full run (`run_all.sh`, ~55
  min). The owner also OK'd pushing with the targeted checks done and the
  full run finishing behind it (fix right away if it catches anything).
- **Who it's for (Dec 6):** mostly the owner and their friends; **fun first,
  polish still wanted**, and keep a store release possible (the App Store
  for a couple of dollars). So: nothing that would block a store later
  without saying so (real brand names and logos, music or art we don't own,
  tracking or ads); flag such things when they come up.
  **The renaming list for a store release is at the top of `docs/BACKLOG.md`** (owner asked, Dec 7: cars, engines, gearboxes and the builders named in their texts).
- **Time in the game:** keep it as is for now (Dec 6); open question,
  parked in BACKLOG.
- Plain, short replies; questions as multiple choice; "don't mean to
  overwhelm": they send thoughts mid-work to be handled when convenient,
  not as a stop (Dec 2: an interruption was accidental; carry on).
- After a ship: say what changed, what to try; put open questions in the
  backlog's "Waiting on a yes or no".
- Bugs the owner or the tester report and ask to look into: find the
  cause, fix, test, ship (no extra approval needed); anything that
  changes balance or rules is a question first.
- Republish the preview artifact after each ship:
  https://claude.ai/artifact/EYZ1waWG2ZfxtWGcqWL9zU
- Commits end with the session's Co-Authored-By / Claude-Session lines;
  no model names in the repo. No pull requests unless asked. Keep
  personal details out of the repo.
- The owner's GT7 manual probing was refused once (an undocumented API):
  don't work around refusals; ask.

## Decisions not in a feature file
- Night Series title prize isn't scaled by difficulty (Dec 2).
- Rivals (drag `inst.ai`) stay identical unless a plan says otherwise:
  `tools/tests/snap_ai.js` against `snapai_base.txt`.

## Working setup
- Repo: `bdavis2451/Drag-racer`; the tester's branch
  `claude/android-drag-racing-game-q2vro7` (GitHub Pages; the tester plays
  `phone.html` on his Android phone, a Motorola Edge 5G UW (2021)).
- **Work copies:** `/home/user/dr-ws` (branch `ws`) is the main one;
  `/home/user/dr-main` is the tester's branch. Build and commit in `dr-ws`,
  then in `dr-main`: `git merge --ff-only ws` and
  `git push origin HEAD:claude/android-drag-racing-game-q2vro7`. For a
  build alongside a long test run, a temporary worktree (`git worktree add
  -b <name> /home/user/dr-<name> HEAD`), squash-merged into ws when done
  and removed (as `dr-ray`, Dec 12). About 40 old feature worktrees from
  Nov-Dec 9 still sit in `/home/user` (local to this container only).
- **Local servers:** `cd /home/user/dr-ws/www && python3 -m http.server
  8251` for probes; test runs start their own on `PORT`. They die when the
  worker restarts: start them again.
- **Rivals after a balance change (owner, Dec 9: rivals keep their times;
  rebuilt rivals only use parts unlocked by that race):** `node
  tools/rivals.js check` (who drifted; `--over` lists parts over the
  player's level), `fix` (rebuild them to their times, level cap on;
  `--over` also the over-level ones, `--nocap` without the cap), `laps --write` (circuit stock-lap
  tables), `build <car> <et> [--level C.S]` for a new rival, `set` to move a
  time on purpose. Then re-baseline the rivals snapshot only for the
  changes meant (`docs/features/rival-builder.md`).
- Tests: `tools/tests/` (see its README): `run_quick.sh` (~12-15 min, no
  3D driving tests) and `run_all.sh` (the full run, ~55 min). The session's scratchpad and any local
  servers vanish on a restart; keep anything worth keeping in the repo.
- Publishing: a push that changes `www/` (or the tests) runs
  `.github/workflows/web.yml`: checks first (scripts parse, physics and
  career run, rivals' snapshot, the bundle in Chromium; ~2-3 min), then
  publishes with the build stamp and tags the commit `build-<number>`
  (owner, Dec 16: the number is the tester branch's commit count up to it,
  `git rev-list --count`, shown on the title screen as BUILD 612 and in
  Settings; this session can't push tags itself, the workflow does; roll
  back by reverting to a tag's commit). A failed check publishes nothing: after
  each push, look at the run (`gh api repos/bdavis2451/Drag-racer/actions/
  runs?branch=...`) and say so if it failed. Settings' last line shows the
  build a phone has; the owner and tester can send a Bug report (build,
  device, save: Restore save loads it).
- Preview bundle: `python3 tools/bundle_web.py <out.html> --fragment`,
  then `tools/tests/bundlecheck.js` and `tools/tests/drive/bundle_drive2.js`.
- Context window: the owner sets it with `/autocompact 1000k` (Dec 2: set
  to 1M; it had been 400k, summarized at ~367k).

## Code map (the parts touched most)
- `DR.Game` = G (`game.js`; save in `G.state`, settings in
  `G.state.settings`; Text size in localStorage). `DR.Team` = T
  (`team.js`: `T.enter` plans every circuit race lap by lap, `T.tick`
  pays; `T.DIFF` difficulty). `DR.CL` (`ccareer.js`, `cspec.js` rentals,
  `cendur.js` endurance and the King; `G.cupFinish` chains through them).
- `drive.js`: car physics (240 Hz), autopilot, pit lane, contact.
  `drive3d.js`: the 3D drive and races (rivals run their median planned
  lap; `stepOthers`, mistakes `stepMistake`, the line `recolorLine`).
- `physics.js`: `DR.buildSpec` (the car's spec: breathing `B`, the engine's
  `rk` factor and `bg` ceiling, `DR.BOLT_UNTUNED`, the tune), `DR.Sim` (the
  drag pass), `DR.simulate` (the ideal driver's pass, behind `G.estimate`).
  `race.js`: the drag race screen (a test drive: `cfg.inst`; Ray's pass:
  `cfg.ray`). `raybuilds.js`: Ray's builds. `streetstart.js`: the street
  start. `tools/rivals.js`: the rival tool.
- `circuitui.js`: circuit screens and the entry screen (`entryModal`).
  `ui.js`: Settings. `guide.js`: the Guide and its glossary.

## Gotchas learned the hard way
- **The quick run skips the 3D tests** (`circuit/hot.js`, `drive/`,
  `polish/`): a change to circuit pace or targets needs the full run (the
  skill curve shipped with `hot.js` stale until the next full run, Dec 12).
- **Power probes and the fuel system:** 550 cc injectors and the 255 pump
  feed only about 600 hp, so big-engine probes need bigger ones (inj4 /
  fp4). But bigger injectors on the stock ECU run pig-rich (x0.88), so
  measure a tune's own gain on stock injectors.
- **A rival build is not a car you drive:** `inst.ai` counts as tuned,
  fuelled and safe on its own. The same parts as a player car need a real
  tune, fuel, internals and a cage (Ray's Nova, Dec 12).
- **Drag pass tests:** a beginner's full gas spins a big car's tires (the
  race ECU's traction control fixes it). A long burnout overheats drag
  radials, so follow the screen's coaching. Pressing the gas late after a
  tip lets the tree go green first. Wait about 2.5 s after the slip appears
  before reading its numbers (they print in).
- **The suite isn't done until `ALLDONE`** is the last line of
  `tools/tests/out/all.txt`: after ws2 it runs the drag side
  (`drag/runall.sh`, lines start `drag:`). Dec 3: the fixes were pushed
  before the drag side finished (it was checked after).
- **Dates:** check `date -u` before writing one. Work done Dec 3 was
  first labelled Dec 4 (fixed in the docs and comments the same day; the
  file name `ideas-dec4.md` stays).
- `st.sAlong` isn't measured from the start line: use the distance since
  the car crossed it.
- From the chase camera the car hides the first few metres ahead; check
  the racing line from the bonnet camera too.
- A test that sets a hired-driver race can vary between runs (the hired
  driver's own state changes); compare the rivals, not your driver.
- `T.classById('club')` isn't a class: use the class ids D, C, B, A, O.
