// The build this copy of the game is (Settings shows it; the bug report
// carries it): the commit's short code and its date (ISO). This copy in
// the repo is empty: a local copy. The publish workflow
// (.github/workflows/web.yml), the app builds and the preview bundle
// (tools/bundle_web.py) write the real one into what they ship.
(typeof globalThis !== 'undefined' ? globalThis : window).DR.BUILD = { sha: '', date: '' };
