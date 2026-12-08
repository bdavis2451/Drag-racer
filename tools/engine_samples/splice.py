# (Dec 8) Splice two builds of a bank: keep bank A's loops below a cut per layer
# (the idle the owner likes) and bank B's from the cut up (the new top),
# B's level matched to A on the rpms both have near the cut, the cycle
# correlation at the joins recomputed. usage: splice.py A_DIR A_ID B_DIR B_ID ON_CUT OFF_CUT OUT_DIR OUT_ID
import json, sys, os, tempfile, subprocess, numpy as np
from scipy.io import wavfile
ad, aid, bd, bid, oncut, offcut, od, oid = sys.argv[1:9]; oncut, offcut = float(oncut), float(offcut)
SR = 32000
def load(d, i):
    sr, y = wavfile.read('%s/%s.wav' % (d, i)) if os.path.exists('%s/%s.wav' % (d, i)) else (None, None)
    if y is None:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '%s/%s.ogg' % (d, i), '-ar', '32000', '-ac', '1', os.path.join(tempfile.gettempdir(), 'sp_%s.wav' % i)], check=True)
        sr, y = wavfile.read(os.path.join(tempfile.gettempdir(), 'sp_%s.wav' % i))
    return y.astype(np.float32) / 32768, json.load(open('%s/%s.json' % (d, i)))
YA, JA = load(ad, aid); YB, JB = load(bd, bid)
def loops(Y, J, layer): return {round(l[2]): dict(y=Y[l[0]:l[0] + l[1]].copy(), l=list(l)) for l in J['loops'] if l[3] == layer}
def rms(y): return float(np.sqrt(np.mean(y.astype(np.float64) ** 2)) + 1e-12)
def cycle_corr(a, ma, b, mb, rng=np.random.default_rng(7)):
    # as loops.py: mean correlation of whole engine cycles of a and b, b stretched to a's cycle
    Na, Nb = len(a) / ma, len(b) / mb; out = []
    for _ in range(24):
        i, j = rng.integers(ma), rng.integers(mb)
        ca = a[int(i * Na):int(i * Na) + int(Na)]; cb = b[int(j * Nb):int(j * Nb) + int(Nb)]
        cb = np.interp(np.linspace(0, len(cb) - 1, len(ca)), np.arange(len(cb)), cb)
        out.append(np.dot(ca, cb) / (np.linalg.norm(ca) * np.linalg.norm(cb) + 1e-9))
    return float(np.mean(out))
import os
E = lambda k, d: float(os.environ.get(k, d))
EDG = [62, 125, 250, 500, 1000, 2000, 4000, 8000]
def shape(y):
    S = np.abs(np.fft.rfft(y)) ** 2 / len(y); f = np.fft.rfftfreq(len(y), 1 / SR)
    b = np.array([10 * np.log10(S[(f >= a) & (f < c)].sum() + 1e-12) for a, c in zip(EDG[:-1], EDG[1:])])
    return b - b[2:7].mean()
def eq(y, gdb):
    # a smooth curve through the band gains (log frequency), applied around the loop (seamless)
    Y = np.fft.rfft(y); f = np.fft.rfftfreq(len(y), 1 / SR)
    cen = np.sqrt(np.array(EDG[:-1]) * np.array(EDG[1:]))
    gf = np.interp(np.log2(np.maximum(f, 20)), np.log2(cen), gdb)
    return np.fft.irfft(Y * 10 ** (gf / 20), len(y)).astype(np.float32)
from scipy.signal import butter, sosfiltfilt
_hp = butter(2, 300, 'hp', fs=SR, output='sos')
def loud(y):
    h = sosfiltfilt(_hp, np.concatenate([y, y, y]).astype(np.float64))[len(y):2 * len(y)]
    return float(np.sqrt(np.mean(h ** 2)) + 1e-9)
res = {}
for layer, cut in ((1, oncut), (0, offcut)):
    A, B = loops(YA, JA, layer), loops(YB, JB, layer)
    # level: the rpms both builds have as real loops (the same recordings) near the cut
    both = [k for k in A if k in B and A[k]['l'][4] and B[k]['l'][4] and cut / 1.6 <= k < cut * 1.8]
    g = float(np.median([rms(A[k]['y']) / rms(B[k]['y']) for k in both])) if both else 1.0
    print('layer', layer, 'B gain to match A: %.2f dB on %s' % (20 * np.log10(g), both))
    # (Dec 8) a different recording above the cut can be much brighter or
    # duller: each of B's loops is EQ'd part-way onto the shape of A's loops
    # just below the cut (BLEND0 of its own shape kept at the first loop,
    # rising by BSTEP per ladder step to BMAX), its loudness kept, so the
    # voice changes over a few steps instead of switching
    refk = [k for k in sorted(A) if k < cut][-4:]
    ref = np.mean([shape(A[k]['y']) for k in refk], 0)
    b0, bs, bm = E('BLEND0', 0.3), E('BSTEP', 0.1), E('BMAX', 0.6)
    sel = [(k, A[k], 'A') for k in sorted(A) if k < cut]
    first = None
    for k in sorted(B):
        if k < cut: continue
        first = first or k
        beta = min(bm, b0 + bs * np.log(k / first) / np.log(1.1)) if E('BLEND', 1) else 1.0
        y = B[k]['y'] * g; sh = shape(y); gain = np.clip((beta - 1) * (sh - ref), -12, 12); gain[:2] = 0   # not below 250 Hz (the rumble we cut)
        z = eq(y, gain); z *= loud(y) / loud(z)
        print('  layer %d %d: keeps %.0f%% of its own shape, EQ %s dB' % (layer, k, 100 * beta, ' '.join('%+.0f' % v for v in gain)))
        sel.append((k, dict(y=z.astype(np.float32), l=B[k]['l']), 'B'))
    jb = [i for i, q in enumerate(sel) if q[2] == 'B'][0]
    la = loud(sel[jb - 1][1]['y']); lb = loud(sel[jb][1]['y'])
    # A's own loudness slope over its last rungs: the join continues it
    ak = [q for q in sel[:jb] if q[1]['l'][4]][-4:]
    sl = np.polyfit(np.log([q[0] for q in ak]) / np.log(1.1), [20 * np.log10(loud(q[1]['y'])) for q in ak], 1)[0] if len(ak) >= 2 else 0.0
    sl = float(np.clip(sl, -1.5, 1.5)); jg = 10 ** ((20 * np.log10(la / lb) + sl * np.log(sel[jb][0] / sel[jb - 1][0]) / np.log(1.1)) / 20)
    if E('JOINLEVEL', 1):
        for i in range(jb, len(sel)): sel[i][1]['y'] = (sel[i][1]['y'] * jg).astype(np.float32)
    print('  loudness step at the join %.1f dB -> %.1f dB (A slope %.1f dB per rung)' % (20 * np.log10(lb / la), 20 * np.log10(loud(sel[jb][1]['y']) / la), sl))
    res[layer] = sel
pcm, table, pos = [np.zeros(64, np.float32)], [], 64
for layer in (0, 1):
    sel = res[layer]
    for n, (k, lp, src) in enumerate(sel):
        y = lp['y']; l = lp['l']
        rho = l[6]
        if n + 1 < len(sel) and sel[n + 1][2] != src:
            nx = sel[n + 1][1]; rho = round(cycle_corr(y, l[5], nx['y'], nx['l'][5]), 3)
            print('join layer %d: %d(%s) -> %d(%s) rho %.3f (was %.3f)' % (layer, k, src, sel[n + 1][0], sel[n + 1][2], rho, l[6]))
        table.append([pos, len(y), l[2], layer, l[4], l[5], rho])
        pcm.append(y); pcm.append(y[:8]); pos += len(y) + 8
y = np.concatenate(pcm); pk = np.abs(y).max()
print('peak %.3f' % pk)
if pk > 0.99: y = y / pk * 0.99; print('scaled to avoid clipping: every loop down %.2f dB' % (20 * np.log10(0.99 / pk)))
wavfile.write('%s/%s.wav' % (od, oid), SR, (y * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '%s/%s.wav' % (od, oid), '-c:a', 'libvorbis', '-q:a', '7', '%s/%s.ogg' % (od, oid)], check=True)
ro = sorted(round(r[2]) for r in table if r[3] == 1 and r[4]); rf = sorted(round(r[2]) for r in table if r[3] == 0 and r[4])
json.dump(dict(id=JA['id'], k=JA['k'], sr=SR, loops=table, real_on=ro, real_off=rf), open('%s/%s.json' % (od, oid), 'w'))
print(oid, ' '.join('%d%s%s' % (r[2], '' if r[3] else 'c', '' if r[4] else '*') for r in table))
