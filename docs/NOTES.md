# Notes between sessions

Read this at the start of every session; keep it current. It holds what a
long conversation would otherwise lose when it's summarized: where we are,
the owner's standing wishes, decisions, the working setup and the gotchas.
**The docs' map is `docs/README.md`.** The feature files (`docs/features/`)
are the record of each feature, the backlog (`docs/BACKLOG.md`) the queue,
the changelog the tester's notes. The step-by-step log of past work is
`docs/archive/notes-log.md`.

## Where we are (replace, don't append; log each step in the archive)
**Updated Dec 19.**
- **Who works where (Dec 19):** planning and docs live in the owner's Claude
  Duet chat; this session holds the code side (build, test, ship). Requests
  arrive as cross-session messages (the user's own words relayed with their
  Allow): reply with `send_message` to the sender's session id.
- **Live for the tester** (https://bdavis2451.github.io/Drag-racer/; chat
  copy https://claude.ai/artifact/EYZ1waWG2ZfxtWGcqWL9zU, v216 = build 610;
  each published build is tagged `build-<n>` by CI): build 610 (07a9173,
  Dec 16): maps phases B + C (surfaces, rubber laid by many cars,
  landmarks on every track; `maps-polish.md`; screenshots
  https://claude.ai/artifact/2Gj1oyRBVLCXzEKtcZ8b11). Before it: 609 (the
  launch tie-in, Canyon Run as a mountain road, downtown's neon), 608
  (the owner's playtest fixes), 606 (build number), 605 (the skies), 604 (test
  race), the voxel AE86 play test (every 3D car is the voxel AE86, 66 per
  metre near, 22 far). Docs-only commits since (Dec 18).
- **Live Dec 19 (build 615, 82bc143, CI green; owner, via Duet): Test race on the autopilot** (`test-race.md`; the 3D tests near it re-run, not the full run):
  the pick box's Driver row (You / Autopilot); Autopilot drives your car the
  whole race with the game's autopilot (`D.autopilot`, as the tests'
  `D.debugAuto`), the dash says AUTOPILOT, Again keeps it. For a phone heat
  test with the whole field and no one at the controls. Test
  `web86_testauto`. Waiting on the owner: his look at 610 on the phone (the
  canyon's scree shelf: keep or drop), the bouncing video (on hold).
- **Voxel batch 1 in progress (Dec 19; `features/voxel-batch1.md`):** The owner's handoff (Dec 18): work straight through; build the Fox Mustang GT hatch, the '98 Camaro Z28 coupe (solid roof) and the '87 Monte Carlo SS, show him each after the checklist, nothing in the game until he OKs each. Done: skill file (f87b5f2), shared builder + cars/ae86.py (68caf36), AE86 rebuilt byte-identical and checked, tool additions (b262c2f: EXTRA_PARTS, HOLLOW_X, turbine wheel), **the Fox built and shown, NOT OK'd: the photo overlays weren't trusted (the owner, Dec 19); round 2 in progress: the Fox reshaped from the owner's seven reference photos (scratch only, deleted after; whole-car camera fits with a wheel-centre check; GT ends, lamps, wing, glass, mirrors from the side photo; Ford's 1.323 m height kept though photos read ~1.34-1.37: flag); the Camaro on hold until the Fox is OK'd; the owner's photo rules and stop rules added to the skill (acbc58c); fix 1, the flat side check over the '89 drawing, done and shown: the nose's lamp band ~10-14 cm forward, the drawing 4.45 m long at Ford's wheelbase vs Ford's 4.562: his call; lens bow added to camfit (d7ba214): the Fox's photos show almost none (k1 -0.003 side, +0.02 front 3/4), so the misses aren't the lens** (`cars/fox.py`, `docs/art/voxel-fox/`; round 3 (Dec 19, his answers: the nose pulled back to the drawing's slope, Ford's length kept, the rear side window kept per the side photo, the hatch unchanged as the photo doesn't back the drawing); round 4 (his sheet notes: hatch sail narrower, bumpers flatter with rolled edges, the 0.86 m body line, lamps fill to the bumper; asked: the mirror's shadow in the viewers, the hatch staircase, a top photo for the bumper bow): 954,560 cubes, 27,274 tris; mirror shadows then switched off in every viewer (e7d5239, his answer); round 5, the curve pass (his ask: less boxy, curvature, windows first; the review session's list, each item checked against the photos): plan from an overhead photo he sent (scratch only, delete after), roof crown, rounded glass corners, windshield foot bow, hood ridge, wing ends swept; 946,998 cubes, 33,670 tris; front plate removed per his rule: no front plates on any car, Dec 19). **The '98 Camaro Z28 coupe (solid roof): rough phase-1 pass pushed** (his go-ahead, Dec 19, relayed): 1,054,278 cubes (+22% on the AE86, flagged: bigger car), 30,774 tris; side overlay good; sheet `docs/art/voxel-camaro/camaro_sheet.png`; open: no straight front/rear photo (Wikimedia 429s), stock exhaust outlets, the 16 in wheel's design, fog lamps, third brake lamp (feature file). Its front and rear wait on his photos (later, Dec 19). **The '87 Monte Carlo SS: rough phase-1 pass pushed** (his go, Dec 19, relayed): 1,109,381 cubes (+28%, flagged), 22,918 tris; side overlay good; sheet `docs/art/voxel-monte/monte_sheet.png`; open: '86 photos not '87, no front/rear/top view, height 3% under the photo, tailpipes. **STOPPED for his look.** Rate limits: save each reference photo to scratch once and reuse it; on a 429, note the missing shots and carry on (his suggestion). Reference photos stay in scratch until the models are done (his rule, Dec 19; never in Git). Relays now come from session …7ou8; reply there. The owner sent three Monte photos for reference only (scratch, never in the repo). Flags for him: blocked sites (carsized, streetsideclassics, vehiclesizes, lmr, cjponyparts), `ae86_v10_photo_match.png` and car-art-plan photo titles vs the new no-overlays rule, the drawings' wheelbase ~3% long, the Fox wing as part `spoiler`.
- **Voxel art so far** (history: `car-art-plan.md`, AE86 rounds 1-13): the
  AE86 (pop-up Trueno references, not the Levin's nose; the owner likes the
  hood: leave it) is the only car built; the next car picked was the Monte
  (Dec 15), when the owner gives the go. Older history: `archive/notes-log.md`.
- **Voxel cars: `docs/voxel-car-build-skill.md`** (Dec 18, owner's ask): read it first in any voxel-car session (tools, 66 per metre, parts and mounts, references, the done checklist, one fresh session per batch). The owner's answers (Dec 18) are at its top: 66 per metre only, stock bodies only (mount points and the parts framework, no kits or wings until after the phase 3 polish), bolt-ons per car and much later, no badges or logos (real names for now), script finishing, one revertable commit per car straight to the tester branch, retest the cube limit as cars grow. No car started; the per-car limit waits on the next phone test, with different car models (not copies of one car). Voxel models are for the current 45 cars only; the 30-car list (`new-cars.md`) isn't final (the owner is reworking the car list). Reference photos: building only, never in the game; when a site blocks tools, the owner sends screenshots if the photos can legally be used as reference. Ghost duels: cut (Dec 18).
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
- **Privacy (owner, Dec 19):** no personal info in the repo or in commit
  messages; "the owner" only. Run the check in `docs/PRIVACY.md` before
  each commit. History is not rewritten (his call).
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
  `phone.html` on the owner's Android test phone (2021 mid-range)).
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
- Context window: the owner sets it with `/autocompact <size>` (a command
  only they can type). Dec 2: 1M. Dec 19: asked for 400k (planning and docs
  moved to the Duet chat; this session holds the code side).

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
