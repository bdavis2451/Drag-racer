# Working on Build Season (was Pixel Drag)

**Privacy first:** no personal info in the repo or in commit messages; call
the owner only "the owner". The rule and the check to run before each
commit: `docs/PRIVACY.md`.

A drag racing game (ES5, one global `DR`, `DR.Game` = `G`) shipped to GitHub
Pages from branch `claude/android-drag-racing-game-q2vro7`. A tester plays the
live Pages build on the owner's Android test phone (2021 mid-range): every push reaches him
(he is our tester).

## The goal (owner, Dec 3)

**A pixelated, in-depth, modern mobile racer with the feel of the early
2000s, the peak era of racing games.** Every feature is weighed against it:

- **Pixel art:** the look stays pixel art.
- **In depth:** real parts, real tuning, real racing (drag, circuit and
  street), with the depth kept under the hood so it never buries the
  player in words.
- **Modern mobile:** made for a phone, with big taps, short screens and
  sessions that fit a spare few minutes.
- **The early-2000s feel:** the era of Need for Speed: Underground 2,
  Most Wanted and ProStreet, Tokyo Xtreme Racer, Drag Racer v3 and Street
  Legal Racing: Redline. Night streets, crews and callouts, texts from
  your people, unlocks that arrive after a win, race days at the track,
  building one car up part by part.

## How we build a feature

1. **Research and talk first.** Research the real-world side, then discuss it
   with the owner. No code until they agree on what's in it.
2. **A short written plan, approved before building.** One page: what's in it
   item by item (with prices for parts), where each thing lives in the game
   (which shop section, which screen), what is deliberately left out, and
   what it changes for existing saves and for rivals.
3. **Item-by-item approval.** List the items as multiple-choice questions
   (multi-select where it fits) so the owner ticks what goes in. Big lists:
   the written plan plus questions on the real choices.
4. **Smallest version first.** Ship the core, let it be played, then add.
5. **Push straight to the tester.** Once the owner OKs a plan, build, test
   and push: the tester on GitHub Pages is the preview. Use the preview
   artifact only for huge reworks.
6. **Nothing beyond the plan without asking.** A change the feature turns out
   to need (a balance tweak, a rule, another system) becomes a question, not a
   surprise in the report.
7. **Ask before doing anything the owner hasn't agreed to.** Small bug fixes
   they asked for are fine; anything else, ask.

## Research

- **Never settle for thin research.** If a source can't be reached (a blocked
  site, a tool that fails, a paywall), don't make do with summaries: stop and
  ask the owner what to do (download it another way, they paste it, or skip).
- Pages the web-fetch tool can't reach: download them plainly with `curl`
  (no disguised browser identity; a site that blocks bots stays blocked).

## Quality (owner, Nov 14)

- **Every update fully integrated.** A new system reaches everything it
  touches: physics, rivals/AI, packages, the tuner, the data logger, every
  screen and help text that mentions it, saves. Anything not wired in yet
  is written down as a planned follow-up and done soon after, never left
  half-connected.
- **Recheck the work, in detail.** Before shipping: grep every caller and
  every text that mentions what changed, test the edge cases (diesel, NA,
  carbs, rotary, nitrous, old saves, rivals), look at the screens, and
  re-read the diff. The game is complex now: avoiding bugs and future
  issues is worth any amount of time and tokens.
- **Quality over usage, always (owner, Dec 9).** "Never favor usage over
  quality. Don't go crazy on usage either, but do good, detailed work so we
  can get this game to market." Being careful with usage means no wasted
  steps, never thinner research, testing or checking.

## Notes between sessions

Read `docs/NOTES.md` at the start of every session. It keeps what a long
conversation loses when it's summarized: where we are, the owner's standing
wishes, decisions that aren't in a feature file, the working setup and the
gotchas. Update it whenever one of those changes. The tests live in
`tools/tests/` (README there).

**The docs' map is `docs/README.md`** (owner, Dec 13: keep the docs
organized). Keep NOTES' "Where we are" short: replace it, don't append.
Each step's line goes at the top of `docs/archive/notes-log.md`. History
lives in `docs/archive/`; a new feature file gets a line on the map.

## A file per feature

Every update gets a working file, `docs/features/<name>.md`, started at the
first conversation and kept current as we talk: status, decisions, open
questions, the plan as it stands, research notes with sources, and build
notes (where the code lives, what was tested). It's mainly for Claude to
work from across sessions; update it whenever a decision is made.

**Notes that survive a compaction (owner, Dec 3).** Keep `docs/NOTES.md`
current as we go (every decision, every ship, any long task's progress),
never only at the end: a compaction can come at any time. Right after one,
a hook (`.claude/settings.json`) tells Claude to read the notes and the
feature file, then bring the notes up to date before anything else.

## Conventions

- **Show options only where they fit.** A part appears for the engines and
  mods it belongs with (like turbo manifolds only with a turbo), so the shop
  doesn't overwhelm.

- **Parts live where they live on a real car.** An intake part is in the
  intake section; a part that enables others (a multiport manifold enabling
  injectors and an ECU) unlocks them where they already are, not in a new slot.
- Keep the catalog lean: a new option must give the player a real choice.
- Rivals (`inst.ai`) must not change unless the plan says so: the rival
  snapshot must stay identical.
- Plain, short, player-facing wording; say what a thing does, not how it's
  coded.
- When a change trades loading speed against quality, favor quality.

## After every push

- A short "what changed" note for the owner, written for the tester: what to
  try and what to look out for. Add it to `docs/CHANGELOG.md`.
- Keep `docs/BACKLOG.md` current: parked ideas, proposals waiting on a yes or
  no, and decisions made.

## Practical

- Serve locally: `cd www && python3 -m http.server 8123`, open
  `index.html?noframe=1`. Headless Chromium + Playwright are available.
- `DR.SCHED_OFF = true` skips the calendar gates in tests.
- Bundle for the preview: `python3 tools/bundle_web.py <out.html> --fragment`,
  then `npx cap sync`.
