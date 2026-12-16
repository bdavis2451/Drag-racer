// The build this copy of the game is (the title screen and Settings show
// it; the bug report carries it): its number (the tester branch's commits
// up to it; each published build is tagged build-<number> in Git), the
// commit's short code and its date (ISO). This copy in
// the repo is empty: a local copy. The publish workflow
// (.github/workflows/web.yml), the app builds and the preview bundle
// (tools/bundle_web.py) write the real one into what they ship.
(typeof globalThis !== 'undefined' ? globalThis : window).DR.BUILD = { num: '', sha: '', date: '' };
