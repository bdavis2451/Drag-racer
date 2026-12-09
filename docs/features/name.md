# A new name (Dec 9)

## Status
Research done, questions asked (Dec 9). No code until the owner picks.

## The owner's words
"Thinking of a name change... Build Season Drag & Drive, or something like
that. Thinking like, a good mobile car game for true car people to play
mostly when it's build season, winter, the times where the cars are parked
and the people are bored."

## Research
- **"Build season" is real car-culture slang** for the off-season, when the
  car is parked for winter and the work gets done (Hagerty winter-project
  pieces, ECS Tuning's "staying motivated for winter car projects",
  StanceWorks). Informal, but car people know it.
- **Availability (quick checks only, not legal clearance):** no app called
  "Build Season" on the App Store (searched Dec 9); no trademark or Google
  Play listing with that exact phrase turned up in a web search (similar
  marks exist: BUILD TO BATTLE, live, for game software). A real USPTO search
  and a store search on a phone come before a store release.
- **Search note:** "build season" is also a common term in FIRST robotics
  (the weeks teams build their robot). A subtitle with "drag" and "racing" in
  it keeps store searches pointed at us.
- **Fit on a phone:** the label under an app icon shows about 12 characters:
  "Build Season" fits exactly; "Build Season Drag & Drive" would show as
  "Build Season..." or be cut. The App Store gives a 30-character subtitle
  (Google Play a short description) for the rest.
- My take (told the owner Dec 9): **"Build Season" as the name**, the rest as
  the subtitle. "Drive" is the weak word (generic, says nothing about circuit
  or street): "Drag & Circuit" or "drag, circuit & street racing" say more.

## Where the name lives (what a rename touches)
- **The app's name on a phone / browser:** `www/index.html` (title,
  apple-mobile-web-app-title), `www/manifest.webmanifest` (name,
  short_name), `capacitor.config.json` appName, iOS `Info.plist`, Android
  `strings.xml` (app_name, title_activity_main).
- **In the game:** the title screen logo "PIXEL DRAG" and its tagline
  "BUILD • TUNE • LAUNCH" (`screens.js` UI.Title); the share slip and dyno
  sheet footers (`share.js`); a trackside ad banner (`render.js`); the bug
  report and audio check headers (`ui.js`, `audiocheck.js`).
- **The strip "Pixel Dragway"** is a place in the game (schedule, promoter,
  Guide, phone, race screen): a separate choice, keep or rename.
- **Leave alone:** the save key `pixeldrag_save_v1` (renaming it would lose
  every save), the app id `com.pixeldrag.game` (changing it makes a new app on
  the phone: the tester's installed copy and its save wouldn't carry over;
  for the store release), the repo and GitHub Pages address.
- **Files and docs:** the APK file name `PixelDrag.apk` (workflow, README),
  README title, CLAUDE.md, code comments.
- **Icons:** the app icon is a car with no text: unchanged.

## Questions (asked Dec 9)
1. The name: Build Season / Build Season: Drag & Drive / Build Season: Drag
   & Circuit / other.
2. Pixel Dragway: keep or rename.
3. The title-screen tagline.
4. The phone app id: keep until the store release (recommended).
