# Engine sound, round 2: better recordings, parts that change the voice

Status: **research (Dec 8), no code.** Answers in; waiting on the owner's picks by ear (listening page).

## The owner's words (Dec 8)
- "can you look into our 305 engine sound... For a stock, nutless 305 it is
  what it is but now my blown 305 with cnc heads and a cam and open exhaust
  sounds like, well not right to say the least."
- "we may just have a poor quality recording, it just does not sound like a
  race car at all. the LS is like, dang, thats an LS, the 305 sound is very
  meh, sounds digital, not aggressive or open at all"
- "keep an eye out for other recordings that may help us out. there are a lot
  of engines id like to improve the sound of. id love this game to have kick
  ass amazing sound"

## What the game does now (found Dec 8)
- Engines play **real recordings** cut into seamless constant-rpm loops
  (`engbanks.js`, built by `tools/engine_samples/`), the way NFSU2 does it.
  The modelled engine (`enginesim.js`) is silenced under a recording except
  the limiter cuts, pops, the **blower whine** and the **intake**.
- **The 305 uses `v8_classic`**, a pool of 11 short free-revving clips of
  mostly stock show cars (Pontiac Trans Am, Bel Air, Nova, Olds 442, Super
  Bee, '79 Bronco, '55 Thunderbird, Cobra, DeVille, Monte Carlo, Fury),
  camera mics, mostly under 4,500 rpm. The same pool voices the 283, 302 HO,
  350, the TBI truck 350, the 426 Hemi, the 454, the **572** and the
  **8.6L billet Pro Mod**.
- Its pulling loops stop at **5,820 rpm**, coasting at **3,285 rpm**: above
  that the top loop is played sped up (a lift from 5,500 plays a coasting
  loop at 1.7x: chipmunky).
- **Parts barely change a recording:** the exhaust stage moves a low-pass
  filter and the level (rendered: the owner's 305 is ~4 dB louder and
  brighter than stock, the same voice). The **cam's lope isn't applied to
  recordings at all** (only to the modelled engine, which is muted). Heads
  aren't in the sound. A blower adds the modelled whine on top.
- The LS sounds right because `v8_modern` is led by a clean, hard-revving
  Corvette Z06 dealer recording.

### Other engines on a borrowed voice (audit Dec 8)
| Engine | Voiced by | Problem |
| --- | --- | --- |
| 305, 350, 283, 302 HO, 454, 572, 426 Hemi | `v8_classic` (stock show cars) | stock, mellow, low rpm; built engines sound the same |
| 8.6L billet Pro Mod | `v8_classic` | a stock show car for a 3,000+ hp Pro Mod |
| Buick 3.8 turbo (GN/GNX), 3800, L67 | `v6_pool` (2016 NSX) | the GN's sound is iconic and nothing like an NSX |
| VR38 (GT-R) | `v6_pool` (NSX) | close enough family, still not a GT-R |
| Cummins 6.7 I6 | `d_pool` (VW 1.9 TDI four) | a four-cylinder car diesel for a big I6 truck |
| Viper 8.4 V10 | `v8_modern` (LS) | the Viper's odd-fire V10 is its own sound |
| 6.5 V12 | `i6_pool` doubled | an inline six played twice |
| VW 1.6 air-cooled flat-4 | `boxer_sti` (Subaru WRX) | a turbo boxer for a Beetle |

## Candidate recordings (CC0 or CC BY only: non-commercial licences are out,
## the game may be sold)
Freesound (freesound.org; search works for scripts; **original files need a
free account to download**, the public previews are ~128 kbps MP3):

**Built small block / hot rod (the 305/350 "built" voice)**
- 238847 "1953 Studebaker Idle up to 6000rpm" (lonemonk, CC BY 4.0, 39 s,
  44.1 kHz): an over-bored Chevy 350, **very bumpy cam, tunnel ram, 2x4
  carbs**, idle to 6,000. The closest thing to the owner's build.
- 123685 "Chev 350 rev and idle" (lonemonk, CC BY 4.0, 26 s): a hot-rod 350.
- 432508 "Open header V8 cars idling and revving" (holderall, CC0): old V8s
  on open headers.
- 213977 "V-8 Hot Rod Approach, Rev Ups, Drive Past" (Ears68, CC0, 74 s).
- 438062 "Hot Rod Revs" (craigsmith, CC0, 54 s, 48 kHz).
- 369522 "1974 Camaro Engine Start and Takeoff" (alelizama, CC0, 42 s).
- 391671 "Chevrolet Caprice, motor at different speeds" (romanh, CC0, 82 s).

**Drag cars / Pro Mod / big power**
- 264913 "Pro_Mod_idle01" (akdanie, CC0, 15 s, 48 kHz).
- 213975 "V-8 drag racer 2000HP idle, slow drive past" (Ears68, CC0).
- 238836 "Drag Racing 1" (squashy555, CC0, 60 s): Santa Pod passes, stereo.
- 646304 "Drag race track" (cpark12, CC0, 190 s); 332636 "Muscle car sounds"
  at a drag race (Superhollyward, CC0, 175 s).
- 156642 "Rail Dragster burnout, run" (lonemonk, CC BY 4.0, 84 s).
- 750729 "...Supercharger Big Block..." (CC BY 4.0, 36 s): the text reads
  machine-written; **needs a listen** before trusting it's a real recording.

**Modern V8 extras**
- 712593 "Big Cam C6 Corvette" (Angel_soto, CC0, 16 s): a cammed LS.
- 360451 "Corvette C5" (Galarne, CC0, 232 s, 96 kHz): an LS1, long.
- 711565 "Tuned 2023 Corvette Stingray" (Quold, CC0, 27 s).

**Other families**
- Cummins: 610771 "Ram 5.9 Cummins startup idle" (Therancher01, CC0, 64 s):
  the 5.9 I6, the same family as the 6.7.
- V12: 112075 "Lambo idle and rev" (cheesepuff, CC0, 64 s); 564373
  "Lambo Start Up" (JaimeLopes, CC0); 857147 "Ferrari motor idle" (CC0).
- Air-cooled VW: 331707 "'74 VW bug, contact mic on hood, idle, revs,
  accelerate" (CC0, 180 s, 96 kHz).
- Subaru: 273334 "WRX exhaust sounds" (CC0, 35 s).
- Honda: 692112 "Honda Civic Engine Sounds" (MPooman, CC0, 219 s).
- Anti-lag crackle: 797835 "Car Antilag" (modusmogulus, CC0, 11 s).

Not found free so far: a Buick GN/GNX, a Viper V10, a 2JZ, an RB26, a 13B
beyond what we use. Wikimedia's "engine and exhaust sound" series (what
`v8_classic` came from) is already used up for classic V8s. Pixabay and the
Sonniss GDC bundles (free, game-licensed pro libraries) **block scripts**:
the owner can check them in a browser (Sonniss: sonniss.com/gameaudiogdc).

**Caveat:** free recordings are mostly phone/camera mics at shows, free
revving, not under load. A recording only sounds as good as it is: we have
to listen to each before building a bank (the owner, on the tester build or
from a short test page).

## Ideas for the plan (for the owner)
1. **A "built" classic V8 voice:** a new bank from the hot-rod recordings
   (the Studebaker 350, the 350 hot rod, open headers, the Camaro), used when
   the engine is built (a Stage 2+ cam or open/straight pipes), the current
   pool for stock ones. Same for the big blocks and the Hemi.
2. **A Pro Mod / drag voice** from the drag recordings, for the billet Pro
   Mod and big-power builds.
3. **Parts change the recording, not just its tone:** the cam's lope on the
   recording at idle (a real lumpy idle), a higher rev ceiling, the blower
   whine tuned against the recording.
4. **Re-voice the mismatches:** Cummins (the 5.9 recording), V12 (the Lambo),
   the Beetle (the contact-mic bug); look further for a GN/GNX and a Viper.
5. **Paid game libraries** if free ones fall short (the owner's call: I can
   research what's sold for games, with prices).

## Owner's answers (Dec 8)
1. **Free first** (CC0 / CC BY).
2. Downloads: asked for a burner email + account; declined (no making
   accounts on outside services). **Using the public previews** (~185 kbps
   MP3) for now; originals swapped in if the owner downloads them later.
3. **Stock and built voices** (a Stage 2+ cam or open/straight pipes switch
   to the built recording, with a real lumpy cam idle).
4. First: **Classic V8s, Pro Mod / drag, Cummins + V12 + Beetle** (GN/GNX
   and Viper later, no free recordings found yet).

## Listening step (Dec 8)
Measured each candidate's preview (`track.py` on the preview, seconds held
near each rpm band): the hot-rod 350 (#123685) reaches ~6,100; the open-
header parade (#432508) covers 800-5,500 well; the 5.9 Cummins (#610771)
idle to 3,200 (its whole range); the contact-mic Beetle (#331707) 800-5,500;
the Pro Mod (#264913) and the Lambos (#112075, #564373) are mostly idle; the
drag passes are mostly far-off runs. Published a listening page for the owner
to pick by ear (the game's stock and built 305 on top for comparison):
https://claude.ai/artifact/XXjUwWB7zHPKCoMz9sqvUm (files from the scratchpad:
`listen/`, `fsdl/`, `fs_db.json`). **Next:** the owner's picks, then the
written plan (banks, which parts switch to the built voice, the cam lope on
recordings, the rev ceiling), approval, build.

## Questions (for the owner)
1. Where recordings come from: free (CC0 / CC BY) first, paid libraries, or
   both?
2. Freesound originals need a free account to download: will you download
   the ones I list (I'd give the links), or should I use the public
   previews (lower quality)?
3. Built engines get their own recording (stock vs built voice)?
4. Which engines first?
