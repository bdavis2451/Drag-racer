# Engine sample banks

How `www/js/engbanks.js` is made from recordings of real cars: the Wikimedia
Commons "X - engine and exhaust sound" series (CC BY 3.0) and a BMW M3 E92
drive recorded by Nate Lee on the Internet Archive (CC BY 4.0).

The game plays engines the way Need for Speed Underground 2 (EA's AEMS) and
most racing games do: a ladder of seamless loops, one every 10% of rpm, each
holding the engine at one steady rpm, for pulling (throttle open) and
coasting. The two loops either side of the engine's rpm play together,
resampled a few percent to land on it and crossfaded by distance; throttle
blends pulling and coasting; a soft spread over the nearest three loops
keeps fast rpm changes gliding. Each loop now and then jumps to another of
its cycles on a short crossfade, so a held rpm (a 2-step, the limiter) never
repeats a pattern. An ignition cut (limiter, 2-step, shift) swaps the pulling
sound for the coasting one for the cut.

The rev limiter bounces on its own. The physics cuts and restores the
ignition many times a frame (a few rpm either side of the limit), far faster
than a real engine bounces, and a frame only ever saw a sample of it - an
irregular, digital-sounding chop. Now the physics only reports how much of
the time it is cutting, and the worklet bounces the way real limiters do:
the revs sag a few percent and the note dies away over ~15 ms as the pipe
stops ringing, then the charge lights again with a bark and the revs climb
back. A stock (fuel-cut) limiter bounces slowly and deeply ("bap-bap-bap",
~7 Hz free revving), an ignition cut (2-step, race exhaust / ECU) fast and
shallow (~13-16 Hz) with real pops; in gear the car holds the revs up, so
the dips are shallower. No two bounces are alike.

An earlier version strung single engine cycles together at run time
(granular, NFSU2 "Ginsu" style). With these recordings - short YouTube revs,
mostly below 4500 rpm - it spliced every 100 ms or so and filled the high
rpm with re-spaced copies of a few cycles, which sounded choppy and buzzy.

## Steps

1. `dl.py` downloads the Commons recordings listed in `sel.json` (use the
   transcoded MP3s; the originals are rate limited for scripts). The M3:
   `https://archive.org/download/2008-bmw-m3-e92-s65-exhaust-sound-recordings/DJI_02_20240428_090953.flac`.
2. `ffmpeg -i X -ac 1 -ar 44100 wav/X.wav` (M3: `wav/BMW_M3_E92.wav`).
3. `trcache.py` tracks the firing frequency of every recording once
   (`track.py`: whitened harmonic-sum salience + Viterbi) into `tr/`.
4. `build_all.py [IDS]` runs `loops.py` for each bank in `sources.json` +
   `sources_extra.json` (K = firing pulses per crank turn: cylinders / 2;
   2 for a twin rotor). For each rpm on the ladder and each layer it:
   - finds the stretches of the recordings within 6% of that rpm (pulling:
     revs rising or loud and steady; coasting: falling), best and longest
     first, preferring the bank's best-covered recording;
   - refines the pitch by matching each engine cycle against the next
     (sample accurate), then time-warps the stretch to exactly that rpm;
   - rejects stretches without a clear pitch, with pops or clicks (highs far
     above the recording's local level), or whose level jumps cycle to cycle;
     takes out each stretch's crescendo (revs climbing get louder; joined
     stretches would otherwise make a sawtooth of level) and splits it around
     any cycle that drops out (a gear change, a limiter cut);
   - builds each loop from one car only (stretches of different cars strung
     together change voice every tenth of a second, which held at one rpm
     sounds like a garbled word), trying the bank's main recording first and
     the next one if the loop comes out unsteady;
   - EQs the stretches to their average and joins them with phase-aligned
     crossfades (amplitude- or power-complementary by how alike the sides
     are), then closes the loop on a whole number of engine cycles (3+);
   - declicks the loop; rpm the recordings never held cleanly are made from
     the nearest real loop, 70% by re-spacing its firing pulses
     (pitch-synchronous overlap-add, so the pulse shape and exhaust
     resonance stay the car's) and 30% by plain resampling - the mix that
     came closest to real high-rpm loops in a held-out test;
   - measures how much each loop's spectral shape wobbles by itself (2-20 Hz,
     level removed; real engines held steady measure about 1.0) and remakes
     the ones far rougher than the engine's others from a steady neighbour;
   - lengthens loops under 0.45 s, and reshuffles every made loop, by
     stringing its own cycles together in a new order (no fast repeat, and
     loops made from one real loop don't comb against each other);
   - EQs every loop's spectral shape onto a smooth trend along the ladder and
     sets it to the same perceived loudness (energy above ~300 Hz), so a fast
     rev up or down glides through one voice; evens cycle-to-cycle level, and
     lines every loop's engine cycle up with its neighbour's, so loops
     crossfading fire in step;
   - writes `lbanks/ID.ogg` (Vorbis, 32 kHz) and `lbanks/ID.json` (per loop:
     offset, length, rpm, layer, real/made, engine cycles, likeness to the
     next loop up, which sets the crossfade law).
5. `mkcfg.py` gates the banks (real loops from near idle to 3200+ rpm) and
   maps each game engine to its bank, writing `banks.json` with credits and
   per-engine options (the V12 plays the inline-six loops doubled half a
   firing apart: a V12 is two sixes firing in between each other).
6. `popfind.py` finds real exhaust pops in the recordings (short transients
   standing well above the engine around them, with both a low thump and a
   crack); the good ones, picked by eye from a sheet of their waveforms
   (`popsel.json` indices), are cut and levelled by `popbank.py` into
   `lbanks/pops.ogg`. They replace the modelled pops and bangs: the 2-step and
   ignition-cut limiter pop with them, and a free-flowing exhaust crackles
   with them on a lift.
7. `build_engbanks.py lbanks banks.json` writes `www/js/engbanks.js` (Vorbis
   quality 7: lower settings fill the 1-4 kHz rasp with codec noise, a
   swirly, digital texture once loops crossfade).

## Checking against the real thing

`resyn.py NAME WAV K RED LBANK - auto 5 OUTDIR` takes a clean real rev from a
recording, drives the player (`wk.js`, the game's worklet run in Node) with
its tracked rpm and throttle, and compares the two: loudness fluctuation at
2-20 Hz (what the ear hears as choppiness), cycle-to-cycle level and
spectral change, clicks, and 1/3-octave timbre, plus spectrograms.

## Round 2 (Dec 8): Freesound recordings, built voices, levelling

See `docs/features/engine-sound-2.md` and `docs/features/sound-audit.md`.

- **Freesound** recordings (CC0 / CC BY 4.0; never NC: the game may be sold)
  are listed in `fs_sel.json` (id -> wav name, title, author, licence). Their
  originals need a Freesound account; the banks were built from the public
  previews (`https://cdn.freesound.org/previews/...-hq.mp3`, ~185 kbps, the
  link is on each sound's page): `ffmpeg -i ID.mp3 -ac 1 -ar 44100
  "wav/FS_Name.wav"` (the name from `fs_sel.json`, non-alphanumerics as `_`).
- **One main car per bank.** A bank pooled from several cars changes voice
  every few hundred rpm (what made the old classic V8 pool sound thin and
  "digital"). `v8_hotrod` is built from Ears68's hot rod plus lonemonk's 350.
  (Ears68's 2,000 hp drag car, `v8_promod`, is parked: mostly roar above
  ~2,000 rpm.)
- **`relevel.py BANKDIR ID [OUTID]`** after `loops.py` for free recordings:
  it sets every loop onto a smooth trend of its broadband level (60 Hz up)
  against log rpm (loops.py levels by the energy above 300 Hz, so close and
  far recordings jump 10+ dB in the bass).
- **Built voices:** `banks.json` `by_build` (engine -> {built, race}) becomes
  `DR.ENG_BANK_BUILT`; `DR.engineBank(eng, build)` picks it (`A.buildOf`:
  built = Stage 2+ cams or straight / open pipes; race = 1,000+ hp, unused
  while the drag-car bank is parked). Bank `gain` (hot rod 0.9, Beetle
  0.45) was set by rendering against the old voices and the LS.
- **Rumble gate (`loops.py`, quality pass Dec 8):** a loop with more than
  `RUMBLE` (0.3) of its energy below 1.6x the crank rate (under the engine's
  2nd order: wind, road roar, a contact mic's body shake) is dropped and
  remade from a cleaner neighbour; the rest are filtered below ~1.4x the
  crank rate around the loop (FFT, seamless). `DERUMBLE=0` turns the filter
  off. (The first hot-rod build's loops above 4,800 rpm were 75-80% roar:
  "electric and bassy" in the game.)
- **Bank tone (`banks.json` `tone`, the player's EQ for that bank):** `low`
  (the warmth shelf's dB, default +4), `pres` / `presF` / `presQ` (a lift),
  `peq` ([[Hz, dB, Q], ...]: a resonance the recording carries at every
  rpm), `hp` (a rumble cut at that many times the crank rate, fading in
  from 2,500 rpm). The hot rod: 290 Hz -10 dB (a boom that didn't climb with
  the revs), 170 Hz -3, +6 dB at 850 Hz, cut at 2x crank; the Beetle: +4 dB
  at 700 Hz, cut at 1.7x. Set by renders (`snd305.js` style) measuring the
  band balance at the top of a pull against the LS and the old voices.
- **Rebuilding `engbanks.js` without the old recordings:** the banks can be
  unpacked from `www/js/engbanks.js` back into `lbanks/` (each bank's base64
  Ogg and its loop table), then `ENGOUT=... build_engbanks.py lbanks
  banks.json` packs them again (checked identical, Dec 8).
- **Known gap:** `sel.json` lacks seven Wikimedia recordings the old pools
  used (Bronco, Thunderbird, Cobra, DeVille, Fury, Corvette Stingray, CTS-V,
  Mach 1, i8, Santa Fe); their credits live in `banks.json`, so `mkcfg.py`
  can't regenerate it from scratch: edit `banks.json` directly.
- Tried and not used (too little steady rpm): the 5.9 Cummins (#610771, real
  loops only to ~1,500 rpm), the Lamborghini V12 (#112075, #564373), and
  (mostly roar up top) the 2,000 hp drag car (#213975).

## Refine pass (Dec 8, later): the 305's "electronic" top, every bank checked

- **What "electronic" was:** loops *made* from a lower one (above a bank's
  last real loop) keep the source's character, and the hot rod's source (a
  short rev-up blip) has a firing note and little else: its upper bands are
  noise. Measured with `audit.py` / `sndlib.per()`: each loop's correlation
  with itself one engine cycle later, per band (150-400, 400-1k, 1-2.5k,
  2.5-6k Hz). A clean recording reads 0.5-0.9 (the LS); the hot rod's made
  top read 0.0-0.2: one note plus hiss, which sounds like a synth.
- **`loops.py LBLOCK=4`:** made loops were lengthened by shuffling their
  engine cycles one by one (so neighbours made from one real loop don't
  flange). On a recording that drifts a little that scrambles every cycle
  into the next: a buzz at the cycle rate. Now runs of 4 cycles, or a plain
  rotation when the loop is long enough (made top loops: 0.1 -> 0.7).
- **`stude_track.py`:** the Studebaker 350 tunnel ram (lonemonk #238847, CC
  BY 4.0) revs slowly from idle to ~5,700 rpm with a rich harmonic comb; the
  tracker locked onto its lumpy cam's half-orders. This follows the comb's
  spacing (the engine-cycle rate) from an anchor (31 s = 46.4 Hz, ~5,570
  rpm) and writes `tr/FS_Studebaker_350_tunnel_ram_4.npz` (1,935-5,660 rpm).
- **The hot rod, Dec 8 (later):** built from the rev ups, the Chev 350 and the
  Studebaker (`MINDUR=0.15 PMIN=0.3 LPMIN=0.25 WOBMAX=1.8 LBLOCK=4`), then
  `relevel.py`, then **`splice.py lbanks v8_hotrod lb_new B 3500 1950 OUT ID`**
  (env `BLEND0=0.25 BMAX=0.5`): the shipped bank's loops below 3,500 rpm
  pulling / 1,950 coasting kept as they were (the idle the owner liked: at a
  closed throttle the player plays the lowest coasting loop at about half
  speed), the new build's above, levelled on the loops both have, EQ'd part
  way onto the old loops' shape over three rungs (above 250 Hz only; the
  Studebaker is far brighter) and loudness-matched at the join.
- **`polish.py SRC OUT ID...`** (every other bank, in place, from the unpacked
  banks): a loop with over 30% of its energy below the engine's lowest real
  order (1.6x crank; 1.2x for a three-cylinder, whose firing note is 1.5x)
  is filtered there, around the loop; a made loop 0.25+ less periodic than
  its nearest real loop is remade from it (runs, not a shuffle), EQ'd and
  levelled onto the old one, aligned, and kept only if clearly better
  (+0.15). Dec 8: the 911's top went from 92% roar to the engine; 12 banks
  changed (plus the hot rod); the LS, Miata and STI had nothing to do.
- **`audit.py [ID...]`** (env `DIR`): per bank and layer, the real and made
  loops' periodicity, the worst rumble, and made loops that lost the
  structure.

