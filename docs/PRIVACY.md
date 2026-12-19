# Privacy: no personal info in the repo

**The rule (owner, Dec 19):** nothing personal about the owner (or anyone
else) goes into this repo: not in docs, code, comments, test data, file
names, images, or commit messages. Refer to him only as **"the owner"**.

## What counts as personal info
- His name (first or last), nicknames, initials used as a name.
- His handle or username anywhere except where the repo needs it (below).
- Email addresses, phone numbers, street addresses.
- Location: city, state, time zone, or a clock time with a zone that pins
  one ("10 PM" plus a zone). Dates alone are fine.
- His devices by exact model (phone, computer), his carrier.
- What he owns (his own car, house), his job, family, friends, health.
- His accounts, plans and billing beyond what a tool's setup needs.
- Photos of him or his things. Reference photos stay out of the repo anyway
  (`voxel-car-build-skill.md`).

## How to refer to him
- In text: "the owner"; quotes and decisions as "(owner, Dec 19)".
- His phone: "the owner's Android test phone (2021 mid-range)", with any
  frame rates or chip numbers the work needs.
- Photos he sent: "the photos the owner sent", never "his car".

## What stays as it is
- The repo path and the Pages URL (they carry his GitHub handle; GitHub
  needs them).
- "Davis Unified Ignition": a real ignition product in the game.
- Commit authors: Claude and github-actions only.

## The check before each commit
Run from the repo root. The patterns are kept encoded so this file doesn't
spell them out. Both commands must print nothing.

```sh
P=$(echo 'YnJhbmRvbnxkYXZpc3xtb3Rvcm9sYXw1ZyB1d3xnbWFpbA==' | base64 -d)
git grep -n -I -i -E "$P" | grep -v -i -E 'bdavis2451/drag-racer|bdavis2451\.github\.io|davis unified'
git grep -n -I -E '[0-9] ?(AM|PM) ?(E|C|M|P)[SD]?T\b'
```

Check the commit message too, before committing (`printf '%s' "$MSG" |
grep -i -E "$P"` prints nothing). Add a new term to the encoded list
(`printf '%s' 'a|b|c' | base64`) when something new turns up.

## The cleanup (Dec 19)
- His first name was replaced with "the owner" across the docs (NOTES,
  BACKLOG, CHANGELOG, README, the notes log, the feature files, the voxel
  build skill) and in comments in `tools/voxel/camfit.py` and
  `tools/voxel/cars/fox.py` (comments only, no code changed).
- His exact phone model was replaced with "the owner's Android test phone
  (2021 mid-range)" (CLAUDE.md, NOTES, the notes log, `car-art-plan.md`,
  `voxel-playtest.md`, the build skill).
- A clock time with his time zone was dropped (the batch 1 handoff).
- "Photos of his car" wording became "photos the owner sent".
- Audited clean: no email, no handle outside the repo path and Pages URL,
  no keys. Commit authors are clean; the gh-pages and backup branches were
  checked clean.
- **Not changed:** git history. Ten earlier commit messages (the latest
  edc37f6) carry his first name, and older versions of these files keep the
  name and phone model. Only a history rewrite and force-push removes them:
  that's the owner's call, not done.
