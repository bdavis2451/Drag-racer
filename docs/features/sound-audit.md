# Sound audit: how the game sounds, where it comes from, what's next

The one place for the game's sound. Started Dec 8 (owner: "id love this game
to have kick ass amazing sound"); keep it current. The working file for the
Dec 8 build is `docs/features/engine-sound-2.md`; the pipeline's how-to is
`tools/engine_samples/README.md`.

## How the engine sound works
- **Recordings carry the engines** (`engsamples.js`, banks in `engbanks.js`):
  real recordings cut into seamless constant-rpm loops (one every ~10% of
  rpm, pulling and coasting), crossfaded by rpm and throttle, NFSU2 style.
- **The modelled engine** (`enginesim.js`, an exhaust-pulse simulation on
  the audio thread) is muted under a recording except the limiter's cuts,
  the **blower whine** and the intake; it voices any engine without a
  recording, and the Simple setting uses plain oscillators (`audio.js`).
- **Real exhaust pops** (a shared bank cut from the recordings) for the
  limiter, 2-step and lifts on a free-flowing exhaust.
- **What parts change** (Dec 8): the exhaust stage sets the recording's tone
  and level and the limiter style; **a classic V8 built up** (Stage 2+ cams
  or straight / open pipes) **switches to the hot-rod recording** (1,000+
  hp too, until a good drag-car recording); **cams lope** at idle (the revs
  and level surge and stumble, by cam stage); a blower adds its whine, a
  turbo its spool and blow-off. Heads, intake and headers don't change the
  recording yet.

## Every engine's voice (after Dec 8)
| Engine | Recording | Notes |
| --- | --- | --- |
| 305, 350, 283, 302 HO, TBI 350, 426 Hemi, 454, 572: stock | classic pool (11 stock show cars, Wikimedia) | mellow; the pool changes car every few hundred rpm (thin, "digital"); pulls to 5,820 rpm; roar at 2,500-2,700 filtered (Dec 8) |
| the same, built (Stage 2+ cam or open pipes) | **hot rod** (Ears68's V8 hot rod + lonemonk's 350 to 3,500 rpm, lonemonk's tunnel-ram Studebaker 350 above, Freesound) | real loops to 5,820 rpm (Dec 8 refine; the made top was "electronic"); its own EQ (a 290 Hz boom cut, a lift at 850 Hz, a rumble cut that follows the revs) |
| the same at 1,000+ hp, and the 8.6L billet Pro Mod | **hot rod** for now | the drag-car recording (Ears68's 2,000 hp car) was mostly roar above ~2,000 rpm: parked until a better drag recording |
| LS1 / LS3 / LS7, Coyote, Terminator, 6.2 Hemi SC | modern V8 (led by a Corvette Z06) | the reference: "dang, that's an LS" |
| Viper 8.4 V10 | modern V8 (LS) | wrong: needs a V10 recording |
| 6.5 V12 | inline-six pool played doubled | needs a V12 (the Lambo clips found are idle-only) |
| Buick 3.8 turbo (GN / GNX), 3800, L67, VQ35, VR38 | V6 pool (a 2016 NSX) | the GN's sound is iconic and nothing like this |
| Cummins 6.7 I6 | diesel pool (a VW 1.9 TDI four) | wrong; the 5.9 Cummins clip found was too short |
| VW 1.6 air-cooled flat-4 | **VW Beetle (1974), contact mic** (Freesound) | Dec 8 (was a Subaru WRX) |
| Subaru EJ257 | Subaru WRX STI | |
| 2JZ (NA/TT), S54 | inline-six pool | |
| RB26 | Skyline R34 | |
| 13B rotary | RX-7 | |
| B18C, D15, K20, F20C, 4A-GE, 3S-GTE, 4G63, Lima | Civic Type R / S2000 / MX-5 / Evo pools | |
| 3.8 flat-6 TT | Porsche 996 / GT2 pool | |
| Geo 1.0 I3 | up! GTI pool | |

## Checking a voice (learned Dec 8)
What makes a recording-built engine sound wrong, and how we measure it now
(`tools/engine_samples/audit.py`, renders in the style of `polish/voices.js`):
- **Roar** (wind, road, a mic's body shake) under the engine's lowest real
  order: "bassy", and built into loops "electric". Share of a loop's energy
  below 1.6x the crank rate (1.2x for a three-cylinder); over 30% is roar.
- **A note plus hiss** ("electronic", "digital"): a loop whose upper
  harmonics aren't there, only the firing note and noise. Correlation of a
  loop with itself one engine cycle later, per band: a clean recording 0.5-0.9,
  a broken one near 0. Loops made from a weak source, or with their cycles
  shuffled, do this.
- **Pure tones from the model** (blower whines): a line in a spectrogram that
  stands far above everything around it. Real whines wander and spread.
- **A fixed resonance** (a boom that doesn't climb with the revs): a peak at
  the same frequency in every loop; cut it in the bank's `tone`.
- **Level and voice jumps:** one main recording per bank; where two meet,
  match level on loops both have and blend the voice over a few rungs.

## Where recordings can come from (researched Dec 8)
**Licence rule:** CC0 and CC BY are fine for a game we sell (credit CC BY in
the game's Guide and the README); **never NC** (non-commercial) and never
"all rights reserved".

- **Wikimedia Commons:** where most of ours came from (the "X - engine and
  exhaust sound (YouTube ...)" series: YouTube videos their makers licensed
  CC BY, imported to Commons). Its car recordings are mostly used up for
  classic V8s. Its search API rate-limits scripts hard; a person browsing it
  is fine. Seen, not checked yet: "Top Fuel Dragster Start at Santa Pod.webm",
  "Tarlton-Drag racing-003.ogv".
- **Freesound** (freesound.org): good search, per-sound licence. Originals
  need a free account; the public previews (~185 kbps MP3) are decent and are
  what the Dec 8 banks use. Candidates kept for later in
  `docs/features/engine-sound-2.md` (hot rods, open headers, drag passes, a
  5.9 Cummins, Lamborghini V12, a supercharged big block that needs a listen).
- **Internet Archive:** one good find (Nate Lee's raw BMW M3 E92 recordings,
  CC BY 4.0: the M3 V8). Little else for engines.
- **Sonniss "GDC Game Audio Bundle":** free professional libraries released
  yearly, licensed for commercial use without credit; may hold vehicle
  recordings. The site blocks scripts: the owner can look in a browser
  (sonniss.com/gameaudiogdc) and download a bundle if it has cars.
- **Pixabay:** blocks scripts; not checked.
- **Kenney** (all CC0) and OpenGameArt (licence per file): game sound
  packs; not searched for engine recordings yet.

### YouTube (owner, Dec 8: "there's a bunch of them on YouTube... I don't
### even know if they're usable or if they need licensing")
- **Most YouTube videos use the Standard YouTube License: not usable** in
  the game without the owner's written permission.
- **Some are Creative Commons (CC BY):** the uploader chose it; anyone may
  reuse them, commercially too, with credit (title, author, link, licence).
  YouTube search has a **Creative Commons filter** among its search
  filters. ([YouTube Help: License types](https://support.google.com/youtube/answer/2797468))
- **But YouTube's terms forbid downloading** videos except where YouTube
  offers a download, or with permission ([YouTube Terms of Service](https://www.youtube.com/t/terms)).
  The clean route for a CC BY video is **Wikimedia Commons' import tool,
  video2commons**: Commons accepts YouTube CC BY videos after a licence
  review, and we then use the Commons file ([Commons: YouTube files](https://commons.wikimedia.org/wiki/Commons:YouTube_files)).
  That's how our current recordings got there. Importing needs a Wikimedia
  account (the owner's, if we do this).
- **Ask the creator.** Drag racing channels often say yes to a game that
  credits them; with written permission we can use their audio (ideally the
  original file, not a YouTube rip). Worth it for the voices free sources
  can't cover: a Buick GN, a Viper, a Cummins, Pro Mod launches.
- **Record our own.** The best sound for a drag game is our own: a phone at
  the tailpipe at a test-and-tune night, a friend's car on a dyno. What makes
  a recording useful: long steady holds at a few rpm (idle, 2,000, 3,000...),
  slow pulls to the limiter, little wind, the mic out of the wind, the car
  close and the crowd quiet. Launches (staging, the 2-step, the hit) for the
  drag start.

## What we want next (the owner's wishes and parked ideas)
- **Voices still wrong:** Buick GN / GNX turbo V6, Viper V10, Cummins 6.7,
  a real V12, (later) more diesels (Duramax, Power Stroke: `docs/features/diesel.md`).
- **The stock classic V8 pool:** one strong recording instead of eleven
  show cars (the same fix that made the hot rod smooth).
- **A Pro Mod / drag voice:** the free 2,000 hp drag car was roar up top;
  needs a clean big-power recording (YouTube CC BY via Commons, a creator's
  OK, or our own at the strip).
- **Drag launches:** a real staging / 2-step / launch / pass for the drag
  start (from CC BY drag videos via Commons, or our own).
- **Parts change the sound more** (from BACKLOG, Nov): headers bark, an
  exhaust drone by pipe, intake roar by intake; big-block and Hemi built
  voices of their own (they share the small-block hot rod for now).
- **Better recordings in place:** the Freesound originals (an account) in
  place of the previews.
- **Engine Simulator audio** (BACKLOG, Nov): simulated recordings for when
  the game is sold; open question how to get the tool's output.
- **A centrifugal's bypass valve** on a lift (the "pssh"), like the turbo's
  blow-off: not in yet.
- **The Geo three-cylinder** (an up! GTI pool) is 88% below 150 Hz at the top:
  mostly its firing note (1.5x crank), which is right for a three, but worth
  a listen.
- **Sound check line in Settings** shows "undefined" without an audio device
  (BACKLOG loose end): remove once sound is settled.

## History
- Dec 8 (refine): the 305's "a little electronic around 5k": its made top
  loops were a note plus hiss; real loops from lonemonk's tunnel-ram
  Studebaker 350 above 3,500 rpm (idle kept exactly); blower whines no longer
  pure tones (jitter, a band of noise, air); every bank checked: roar filtered
  in 5, broken made loops remade in 10 (12 banks changed, plus the hot rod).
- Nov: recordings replace the modelled engine (Wikimedia + Archive);
  real exhaust pops; limiter bounce; Simple setting for iPhones (since made
  Full by default).
- Dec 4: 3D races get engine sound (rivals, shifts, turbo, Doppler).
- Dec 8 (later): quality pass after the owner's "the 305 gets really weird
  up top around 5k, electric and bassy": the hot rod's top loops were 75-80%
  wind / road roar; a rumble gate in the builder, per-bank tone in the
  player; the drag car parked.
- Dec 8: the 305 complaint; audit; built voices (hot rod, drag car), the
  Beetle's own recording, cam lope on recordings, coasting above a bank's
  coasting range no longer sped up; this doc.
