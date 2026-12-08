# (Dec 8) Polish built banks in place, from what the hot rod taught us:
#  1. roar: a loop with more than 30% of its energy below the engine's lowest
#     real order (1.6x crank, 1.2x for a three-cylinder) gets it filtered out
#     around the loop (seamless), as loops.py now does when it builds;
#  2. made loops that lost the engine's cycle structure next to their real
#     neighbour (cycles shuffled one by one: a buzz) are remade from that real
#     loop, cycles in runs instead, then EQ'd and levelled onto the old made
#     loop so the bank's voice and level stay where they were.
# usage: polish.py SRC_DIR OUT_DIR ID...
import json, sys, os, subprocess, tempfile, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, resample as fft_resample
from sndlib import smooth, psola, extend, per
SR = 32000
src_dir, out_dir, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(out_dir, exist_ok=True)
def zone(K): return min(1.6, 0.8 * K)
def rumble(y, rpm, Z):
    S = np.abs(np.fft.rfft(y)) ** 2; f = np.fft.rfftfreq(len(y), 1 / SR); return float(S[f < Z * rpm / 60].sum() / (S.sum() + 1e-18))
def derumble(y, rpm, Z):
    Y = np.fft.rfft(y); f = np.fft.rfftfreq(len(y), 1 / SR); c0, c1 = 0.5625 * Z * rpm / 60, 0.875 * Z * rpm / 60
    g = np.clip((f - c0) / (c1 - c0), 0, 1); g = 0.5 - 0.5 * np.cos(np.pi * g)
    return np.fft.irfft(Y * g, len(y)).astype(np.float32)
def env_db(seg):
    n = 2048; acc = np.zeros(n // 2 + 1); cnt = 0
    for o in range(0, max(1, len(seg) - n), n // 2):
        fr = seg[o:o + n]
        if len(fr) < n: fr = np.pad(fr, (0, n - len(fr)))
        acc += np.abs(np.fft.rfft(fr * np.hanning(n))) ** 2; cnt += 1
    return smooth(10 * np.log10(acc / max(1, cnt) + 1e-12), 31)
def eq_to(seg, cur, tgt, lim):
    corr = np.clip(tgt - cur, -lim, lim); n = len(seg); m = 1 << int(np.ceil(np.log2(n + 4096)))
    S = np.fft.rfft(np.pad(seg, (2048, m - n - 2048), mode='wrap'))
    g = 10 ** (np.interp(np.linspace(0, 1, len(S)), np.linspace(0, 1, len(corr)), corr) / 20)
    return np.fft.irfft(S * g, m)[2048:2048 + n].astype(np.float32)
_hp = butter(2, 300, 'hp', fs=SR, output='sos')
def loud(y):
    h = sosfiltfilt(_hp, np.concatenate([y, y, y]).astype(np.float64))[len(y):2 * len(y)]; return float(np.sqrt(np.mean(h ** 2)) + 1e-9)
def cycle_corr(a, ma, b, mb, rng=None):
    rng = np.random.default_rng(7); Na, Nb = len(a) / ma, len(b) / mb; acc = []
    for _ in range(24):
        i, j = rng.integers(ma), rng.integers(mb)
        u = np.interp(i * Na + np.arange(1024) * Na / 1024, np.arange(len(a)), a)
        v = np.interp(j * Nb + np.arange(1024) * Nb / 1024, np.arange(len(b)), b)
        u -= u.mean(); v -= v.mean(); acc.append(np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-9))
    return float(np.clip(np.mean(acc), 0, 0.95))
def cycle_shape(y, m):
    N = len(y) / m; acc = np.zeros(512)
    for c in range(m): acc += np.interp(c * N + np.arange(512) * N / 512, np.arange(len(y) + 1), np.concatenate([y, y[:1]]))
    acc -= acc.mean(); return acc / (np.linalg.norm(acc) + 1e-9)
def align(y, m, ref):
    cc = np.fft.irfft(np.fft.rfft(ref) * np.conj(np.fft.rfft(cycle_shape(y, m))), 512)
    return np.roll(y, int(round(int(np.argmax(cc)) / 512 * len(y) / m)))
def runs(y, P, target=0.45, B=4, seed=0):
    """lengthen a short loop by runs of B engine cycles (seamless), or leave it"""
    N0 = SR * 120 / P; m = max(1, int(round(len(y) / N0)))
    if len(y) >= target * SR or m < 2 * B: return y
    N = len(y) / m; X = max(8, int(N / 4)); rng = np.random.default_rng(seed + int(P)); M = int(np.ceil(target * SR / N))
    order = []
    while len(order) < M:
        st = int(rng.integers(m)); order += [(st + j) % m for j in range(B)]
    order = order[:M]; yy = np.concatenate([y, y]); L = int(round(M * N)); out = np.zeros(L + X + 2)
    r = np.linspace(0, 1, X, endpoint=False)
    for j, c in enumerate(order):
        a = int(round(c * N)); o = int(round(j * N)); seg = yy[a:a + int(round(N)) + X].astype(np.float64)
        w = np.ones(len(seg)); w[:X] = r; w[-X:] = 1 - r
        if j == 0: w[:X] = 1
        out[o:o + len(seg)] += seg * w
    tail = out[L:L + X].copy(); out[:X] = out[:X] * r + tail
    return out[:L].astype(np.float32)
report = []
for bid in ids:
    wav = '%s/%s.wav' % (src_dir, bid)
    if not os.path.exists(wav):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '%s/%s.ogg' % (src_dir, bid), '-ar', '32000', '-ac', '1', os.path.join(tempfile.gettempdir(), 'polish_tmp.wav')], check=True); wav = os.path.join(tempfile.gettempdir(), 'polish_tmp.wav')
    sr, Y = wavfile.read(wav); Y = Y.astype(np.float32) / 32768; J = json.load(open('%s/%s.json' % (src_dir, bid))); K = float(J['k']); Z = zone(K)
    lp = [dict(y=Y[l[0]:l[0] + l[1]].copy(), l=list(l), ch='') for l in J['loops']]
    # 1. roar
    for q in lp:
        r = rumble(q['y'], q['l'][2], Z)
        if r > 0.3:
            q['y'] = derumble(q['y'], q['l'][2], Z); q['ch'] += 'r%.2f>%.2f ' % (r, rumble(q['y'], q['l'][2], Z))
    # 2. made loops that lost the structure
    for lay in (1, 0):
        L = sorted([q for q in lp if q['l'][3] == lay], key=lambda q: q['l'][2])
        pr = {id(q): sum(per(q['y'], q['l'][1] / q['l'][5])[:2]) / 2 for q in L}
        real = [q for q in L if q['l'][4]]
        for q in L:
            if q['l'][4] or not real: continue
            P = q['l'][2]; s = min(real, key=lambda r: abs(np.log(r['l'][2] / P)))
            if pr[id(s)] - pr[id(q)] <= 0.25: continue
            z = extend(s['y'], s['l'][2], P, K, 0.3)
            m0 = max(1, int(round(len(z) / (SR * 120 / P))))
            z = np.roll(z, int(round(np.random.default_rng(int(P)).integers(1, max(2, m0)) * len(z) / m0)))   # a different stretch than its neighbours
            z = runs(z, P)
            m = max(1, int(round(len(z) / (SR * 120 / P)))); n_ = int(round(m * SR * 120 / P))
            if n_ != len(z): z = fft_resample(z, n_).astype(np.float32)
            z = eq_to(z, env_db(z), env_db(q['y']), 10.0); z *= loud(q['y']) / loud(z)
            old = pr[id(q)]; new = sum(per(z, len(z) / m)[:2]) / 2
            if new - old < 0.15: continue          # only where it clearly helps
            q['y'] = z; q['l'][1] = len(z); q['l'][5] = m; q['l'][2] = round(SR * 120 * m / len(z), 2)
            q['ch'] += 'remade from %d (%.2f -> %.2f) ' % (s['l'][2], old, new)
        # line changed loops up with their lower neighbour (pulling), or the nearest pulling loop (coasting)
        on = sorted([q for q in lp if q['l'][3] == 1], key=lambda q: q['l'][2])
        for i, q in enumerate(L):
            if 'remade' not in q['ch']: continue
            if lay == 1 and i > 0: ref = L[i - 1]
            elif lay == 0 and on: ref = min(on, key=lambda r: abs(np.log(r['l'][2] / q['l'][2])))
            else: continue
            q['y'] = align(q['y'], q['l'][5], cycle_shape(ref['y'], ref['l'][5]))
        for i in range(len(L) - 1):
            if L[i]['ch'] or L[i + 1]['ch']: L[i]['l'][6] = round(cycle_corr(L[i]['y'], L[i]['l'][5], L[i + 1]['y'], L[i + 1]['l'][5]), 3)
    ch = [q for q in lp if q['ch']]
    if not ch: report.append('%s: nothing to do' % bid); continue
    pcm, table, pos = [np.zeros(64, np.float32)], [], 64
    for q in lp:
        y = q['y']; l = q['l']; table.append([pos, len(y), l[2], l[3], l[4], l[5], l[6]]); pcm.append(y); pcm.append(y[:8]); pos += len(y) + 8
    y = np.concatenate(pcm); pk = np.abs(y).max()
    if pk > 0.99: y = y / pk * 0.99
    wavfile.write('%s/%s.wav' % (out_dir, bid), SR, (y * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '%s/%s.wav' % (out_dir, bid), '-c:a', 'libvorbis', '-q:a', '7', '%s/%s.ogg' % (out_dir, bid)], check=True)
    J2 = dict(J); J2['loops'] = table; json.dump(J2, open('%s/%s.json' % (out_dir, bid), 'w'))
    report.append('%s (peak %.2f%s):\n   ' % (bid, pk, ', scaled' if pk > 0.99 else '') + '\n   '.join('%s%d: %s' % ('on ' if q['l'][3] else 'off', q['l'][2], q['ch']) for q in ch))
print('\n'.join(report))
