# Project helpers: build stamp, bug report, check before publishing

Status: **built Dec 2** (the owner picked these three of four offered;
"tidy my old work folders" not picked). Shipped to the tester.

Asked (Dec 2): "do you have any other suggestions that would help this
project?" Offered: a build stamp, a bug report button, a check before
publishing, tidying the old worktrees.

## The plan
1. **Build stamp** (Settings, at the bottom): "Build Dec 2, 6:41 PM
   (d7f8891)": the commit's date in the phone's own time, and its code. So
   the owner and the tester can tell whether the phone has the latest
   build (Safari and GitHub Pages can keep an old copy for a while).
   - `www/js/build.js` holds `DR.BUILD` ({ sha, date }); the copy in the
     repo is empty ("a local copy"). The publish workflow writes the real
     one into what it publishes; the Android and iOS builds do the same;
     the preview bundle (`tools/bundle_web.py`) stamps its own.
2. **Bug report button** (Settings, beside Back up save): "Copy for a bug
   report": one text with the build, the time, the device (browser,
   screen, phone frame or app, text size) and the save. Pasted to Claude,
   the save loads the exact game. Restore save takes a pasted bug report
   too (it finds the save inside).
3. **Check before publishing** (`.github/workflows/web.yml`): a check job
   the publish job waits for: every script parses, the game's logic loads
   in node, the rivals' snapshot is unchanged, the preview bundle starts
   in Chromium without errors. If it fails, nothing is published (the
   tester keeps the last good build) and the run shows why.

Saves: nothing new. Rivals: nothing. Guide: the Settings topic gets the
two new lines.

Left out: an automatic error log in the report (offer later).

## Build notes (Dec 2)
- **Build stamp:** `www/js/build.js` (loaded right after `data.js`) sets
  `DR.BUILD = { sha, date }`, empty in the repo. Written by: the publish
  job (`web.yml`, into the copy it publishes), `android.yml` and `ios.yml`
  (before `cap sync`), `tools/bundle_web.py` (the preview: this checkout's
  commit, `+` when `www/` has uncommitted changes). `UI.buildText()`
  (`ui.js`): "Dec 2, 6:41 PM (d7f8891)" in the phone's time zone, or "a
  local copy (not a published build)". Shown on the last line of Settings.
- **Bug report:** `UI.bugReport()`: build, local time, user agent, screen
  and game size, phone frame / app / browser, text size, then the save
  (`G.exportSave()`). `UI.copyText()` copies it (or shows it to select
  when the phone won't), shared with Back up save. `G.importSave()` takes
  the text from the first `{` to the last `}`, so a whole report restores.
  A report with a short career is about 5 KB.
- **Check before publishing** (`.github/workflows/web.yml`): `check-logic`
  (every `www/js` script parses; `tools/simtest.js`, `tools/career.js`;
  the rivals' snapshot `tools/tests/snap_ai.js` against `snapai_base.txt`,
  about a minute) and `check-browser` (Playwright 1.63.0 and Chromium in
  /tmp, the preview bundle loaded with no page or console errors:
  `tools/tests/bundlecheck.js`) run side by side; `publish` needs both.
  The workflow now also runs when `tools/tests/` changes.
- Guide (Settings): Bug report, the build line.
- Tested: the build line (published and local), Bug report copy and its
  text, Restore from a whole report and from a plain save, junk refused,
  Back up save unchanged (scratchpad drv/web57.js, now
  `tools/tests/drive/web57.js`); the workflow's checks run locally the
  same way; the three workflow files parse.

## Build numbers and tags (owner, Dec 16)
"Please show the build number on the title screen, so I can always see which
build I'm playing, and tag each tester build in Git with its number."
- **The number** is the count of the tester branch's commits up to the build
  (`git rev-list --count HEAD`): the same commit always has the same number,
  and it only goes up (the branch is never rewritten). Build 605 was the
  skies (ef72a6a), 604 the test race (4d1466d).
- **Where it shows:** the title screen under BUILD • TUNE • RACE ("BUILD 606";
  a preview with uncommitted changes "BUILD 606+"; a local copy "LOCAL COPY"),
  Settings' build line and the bug report ("Build 606 • Dec 16, 12:40 AM
  (abc1234)").
- **The stamp:** `www/js/build.js` carries `num`; the publish workflow
  (`web.yml`, full history checkout) and the APK workflow write it;
  `tools/bundle_web.py` too (none in a shallow clone). The iOS check doesn't
  (editing it starts a macOS build; its app isn't handed out).
- **Tags:** the publish workflow tags each published build `build-<number>`
  after it's out (a failed tag is a warning, not a failed publish). This
  session's Git access pushes only to the branch, so it can't tag; builds
  604 and 605 (before this) have no tags: their commits are above.
- **Rolling back:** revert to the tag's commit on the branch (a new commit,
  history kept); the next publish gets a new, higher number.

