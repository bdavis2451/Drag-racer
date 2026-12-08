# banks.json for the loop banks: credits, engine -> bank (first that passes
# the gate), per-engine playback options
import json, os, re
sel = json.load(open('sel.json')); src = json.load(open('sources.json')); src.update(json.load(open('sources_extra.json')))
LB = os.environ.get('LBDIR', 'lbanks')
I6, V6, V8M, V8C, I4 = ['i6_pool', 'i6_r34'], ['v6_pool', 'v6_nsx'], ['v8_modern', 'v8_z06'], ['v8_classic', 'v8_modern'], ['i4_mx5', 'i4_ctr']
PREF = {
 'i3_10': ['i3_pool', 'i3_up'], 'f4_16': ['vw_bug', 'vw_beetle', 'boxer_sti'], 'i4_15': ['i4_ctr', 'i4_mx5'], 'i4_16': ['i4_mx5', 'i4_s2k'], 'i4_18': ['i4_ctr', 'i4_s2k'],
 'i4_20': ['i4_mx5', 'i4_ctr'], 'i4_20hi': ['i4_s2k', 'i4_ctr'], 'i4_20t': ['i4_evo', 'i4_240'], 'i4_20tev': ['i4_evo', 'i4_240'],
 'f4_25t': ['boxer_sti'], 'rot_13t': ['rotary_rx7'],
 'i6_30': I6, 'i6_32': I6, 'i6_26tt': ['i6_r34'] + I6, 'i6_30tt': I6,
 'v6_35': V6, 'v6_38t': V6, 'v6_38gnx': V6, 'v6_38tt': V6, 'f6_38tt': ['flat6_pool', 'flat6_996'],
 'v8_46sc': V8M, 'v8_50d': V8M, 'v8_57': V8M, 'v8_62': V8M, 'v8_70': V8M, 'v8_62sc': V8M,
 'v8_305': V8C, 'v8_50': V8C, 'v8_283': V8C, 'sbc350': V8C, 'v8_57tbi': V8C, 'hemi_70': V8C, 'bb_74': V8C, 'bb_94': V8C, 'v8_86b': ['v8_promod', 'v8_hotrod'] + V8C,
 'v10_84': ['v10_viper', 'v8_modern'], 'd_67': ['d_pool', 'd_defender'],
 # a V12 is two inline sixes firing in between each other: the six's
 # recordings, doubled half a firing apart
 'v12_65': I6,
}
OPTS = {'v12_65': {'dbl': 1}}
# (Dec 8, docs/features/engine-sound-2.md) a classic V8 built up (Stage 2+
# cams or straight / open pipes) plays the hot-rod bank, 1,000+ hp the drag
# car's (audio.js A.buildOf: built / big; engsamples.js DR.engineBank)
# (the drag-car bank is out until a good recording: big power plays the hot rod)
BUILT = {e: {'built': 'v8_hotrod'} for e in ['v8_305', 'v8_50', 'v8_283', 'sbc350', 'v8_57tbi', 'hemi_70', 'bb_74', 'bb_94']}
# loudness matched by renders against the old voices and the LS (snd305.js)
GAIN = {'v8_hotrod': 0.9, 'vw_bug': 0.45}
# (Dec 8, quality pass) each bank's tone in the player (engsamples.js attach)
TONE = {'v8_hotrod': {'low': -2, 'hp': 2.0, 'pres': 6, 'presF': 850, 'presQ': 0.7, 'peq': [[290, -10, 1.2], [170, -3, 1]]}, 'vw_bug': {'low': -2, 'hp': 1.7, 'pres': 4, 'presF': 700, 'presQ': 0.7}}
# Freesound recordings (fs_sel.json: id -> wav name, title, author, licence)
FSEL = json.load(open('fs_sel.json')) if os.path.exists('fs_sel.json') else {}

EXTRA_CREDIT = {
 'BMW M3 E92': '"2008 BMW M3 E92 s65 V8 Exhaust Sound Recordings (Raw WAV Files)" by Nate Lee, CC BY 4.0, via Internet Archive (https://archive.org/details/2008-bmw-m3-e92-s65-exhaust-sound-recordings)',
}
ok = {}
for bid in src:
    fn = f'{LB}/{bid}.json'
    if not os.path.exists(fn): continue
    ro = json.load(open(fn)).get('real_on') or []
    # gate: real recorded loops from near idle to 3200+ rpm
    # (the Viper's recording is sparse, but it is the only V10)
    if ro and ro[0] <= 1800 and ro[-1] >= 2900 and len(ro) >= (6 if bid == 'v10_viper' else 8): ok[bid] = ro
    # (the drag car's recording is sparse: 6 real loops from 1,393 rpm; it's the only one)
    elif bid == 'v8_promod' and ro and len(ro) >= 5: ok[bid] = ro
banks, by_engine = {}, {}
for eng, prefs in PREF.items():
    for b in prefs:
        if b in ok: by_engine[eng] = b; break
for b in sorted(set(by_engine.values())):
    cars = src[b][0] if isinstance(src[b][0], list) else [src[b][0]]
    parts = []
    for car in cars:
        if car in EXTRA_CREDIT: parts.append('%s: %s' % (car, EXTRA_CREDIT[car])); continue
        fsid = [k for k, v in FSEL.items() if v[0] == car]
        if fsid:
            nm, title, who, lic = FSEL[fsid[0]]
            parts.append('%s: "%s" by %s, %s, via Freesound (https://freesound.org/s/%s/)' % (car.replace('FS ', ''), title, who, lic, fsid[0])); continue
        info = sel[car]; title = info['title'].replace('File:', '').rsplit('.', 1)[0]
        parts.append('%s: "%s" by %s, CC BY 3.0, via Wikimedia Commons (https://commons.wikimedia.org/wiki/%s)' % (car, title, info['artist'].replace(' (YouTube)', '').replace('<', '').replace('>', ''), info['title'].replace(' ', '_')))
    banks[b] = {'credit': '; '.join(parts)}
    if b in GAIN: banks[b]['gain'] = GAIN[b]
    if b in TONE: banks[b]['tone'] = TONE[b]
# the pop bank's recordings
pops = None
if os.path.exists(f'{LB}/pops.json'):
    pj = json.load(open(f'{LB}/pops.json')); parts = []
    names = {re.sub(r'[^A-Za-z0-9]+', '_', k).strip('_'): k for k in sel}
    for w in pj['sources']:
        car = names[w]; info = sel[car]; title = info['title'].replace('File:', '').rsplit('.', 1)[0]
        parts.append('%s (exhaust pops): "%s" by %s, CC BY 3.0, via Wikimedia Commons (https://commons.wikimedia.org/wiki/%s)' % (car, title, info['artist'].replace(' (YouTube)', '').replace('<', '').replace('>', ''), info['title'].replace(' ', '_')))
    pops = {'credit': '; '.join(parts)}
# the built voices' banks go in too
for e, bb in BUILT.items():
    for v in bb.values():
        if v in ok and v not in banks:
            cars = src[v][0] if isinstance(src[v][0], list) else [src[v][0]]
            ps = []
            for car in cars:
                fsid = [k for k, x in FSEL.items() if x[0] == car]
                if fsid: nm, title, who, lic = FSEL[fsid[0]]; ps.append('%s: "%s" by %s, %s, via Freesound (https://freesound.org/s/%s/)' % (car.replace('FS ', ''), title, who, lic, fsid[0]))
            banks[v] = {'credit': '; '.join(ps)}
            if v in GAIN: banks[v]['gain'] = GAIN[v]
            if v in TONE: banks[v]['tone'] = TONE[v]
by_build = {e: {k: v for k, v in bb.items() if v in banks} for e, bb in BUILT.items()}
json.dump({'pops': pops, 'banks': banks, 'by_layout': {}, 'by_engine': by_engine, 'opts': {e: o for e, o in OPTS.items() if e in by_engine}, 'by_build': by_build}, open('banks.json', 'w'), indent=1)
print('banks', len(banks), sorted(banks), 'engines voiced', len(by_engine), 'of', len(PREF))
print('unvoiced:', sorted(set(PREF) - set(by_engine)))
for e in sorted(by_engine): print(' ', e, by_engine[e], ok[by_engine[e]][0], ok[by_engine[e]][-1], len(ok[by_engine[e]]))
