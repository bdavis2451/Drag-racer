# A new name (Dec 9)

## Status
Shipped Dec 9: the game is Build Season (tagline BUILD • TUNE • RACE).

## Owner's answers (Dec 9)
- **Name: Build Season** (under the icon and on the title screen); store
  subtitle along the lines of "Drag, circuit & street racing" (store text
  when we release).
- **Pixel Dragway stays** (a place in the game's world).
- **Tagline: BUILD • TUNE • RACE.**
- App id `com.pixeldrag.game` and the save key stay (the plan's default; the
  id changes at the store release).
- Same round, on the OEM+ heads: fuelie heads to $800 now (Vortec stays
  $600); then plan a rival-builder tool (build any rival to a target time);
  then an LS1 check of its generic part gains with it.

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

## Build notes (Dec 9)
Renamed: `www/index.html` + `www/phone.html` (titles), `manifest.webmanifest`,
`capacitor.config.json` appName, iOS `Info.plist` CFBundleDisplayName,
Android `strings.xml`, the title screen logo + tagline (`screens.js`), the
share slip + dyno sheet footers (`share.js`), the trackside banner
(`render.js`: 94 px of its 140 px box), the bug report + audio check
headers, the APK file and release name (`android.yml`: BuildSeason.apk),
README and CLAUDE.md titles. Kept: Pixel Dragway, `pixeldrag_save_v1`,
`com.pixeldrag.game`. Checked: the title screen at 844x390 and 667x375 (the
logo fits: 504 px wide on the small phone), rivals identical, no errors.

- **Dec 9 update (owner):** "Build Season for now with the tag line drag & drive on the in game screen": the title-screen tagline is now DRAG & DRIVE (was BUILD • TUNE • RACE). Checked at 667x375.
- **Reversed (owner, Dec 9):** the DRAG & DRIVE message was an old one sent late ("ignore that whole message"): the tagline is BUILD • TUNE • RACE again.
