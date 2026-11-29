# Writing in the game

Short rules for every text a player reads (Nov 28, QoL pass round 1;
research in `docs/features/qol-pass.md`). Players skip blocks of text: say
what matters for the choice in front of them, and put the rest one tap away.

## Where text goes
- **On screen: names, numbers, and at most one short line** where it helps
  the choice right there (a tire's ideal pressure, what a locked setting
  needs in a few words, the rule that opens the next section).
- **Everything else behind "?"** (`UI.info(title, body)`): what a setting
  does, how a system works, schedules, the long form of a rule. `UI.brief`
  keeps a long text's first sentence on screen and the whole of it behind
  "?". A card is a few short paragraphs, not a manual.
- **The why behind risk numbers** sits behind the "Why?" button.
- **The Guide** is the full reference (`js/guide.js`): short topics, search,
  a glossary. New systems get a topic there, and their "?" cards list the
  topic (`cards`) or pass it (`UI.info(title, body, cls, topic)`). New
  racing words go in the glossary.

## How it reads
- Plain words; say what a thing does, not how it's coded. Short sentences:
  a line should fit on a phone in two lines.
- Buttons say what they do: "Fit", "Buy & install", "Go", "Hire $400".
- Numbers carry their units with a space: "133 lb", "350 hp", "32 psi",
  "9.85 s", "1/4 mile". Money as "$1,300".
- One name per thing: **Shelf** (never inventory), **Upgrade > Parts**,
  **Tune**, **Garage**, **Race**. In running text: "your shelf".
- American spelling: tire, color, center, favorite, fiberglass, gray,
  fulfill, aluminum.
- Locked things say what opens them in a few words ("🔒 Needs a Standalone
  ECU", "🔒 C1, section 3").
- No color-only meaning: a red number also has a minus sign or a word.
