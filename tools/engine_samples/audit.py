# usage: DIR=lbanks audit.py [ID...]. Every bank: per layer, the real and made loops' cycle periodicity (150-1000 Hz, mean of two bands),
# the made loops that lost it against their nearest real loop, and rumble shares.
import json, sys, os, subprocess, numpy as np
from scipy.io import wavfile
from sndlib import per
SR = 32000
import tempfile
D = os.environ.get('DIR', 'lbanks')
def rumble(y, rpm):
    S = np.abs(np.fft.rfft(y)) ** 2; f = np.fft.rfftfreq(len(y), 1 / SR); return float(S[f < 1.6 * rpm / 60].sum() / (S.sum() + 1e-18))
ids = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(D) if f.endswith('.json') and f != 'pops.json')
for bid in ids:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '%s/%s.ogg' % (D, bid), '-ar', '32000', '-ac', '1', os.path.join(tempfile.gettempdir(), 'audit_tmp.wav')], check=True)
    sr, Y = wavfile.read(os.path.join(tempfile.gettempdir(), 'audit_tmp.wav')); Y = Y.astype(np.float32) / 32768; J = json.load(open('%s/%s.json' % (D, bid)))
    for lay in (1, 0):
        L = sorted([l for l in J['loops'] if l[3] == lay], key=lambda l: l[2])
        if not L: continue
        pr = {}; rm = {}
        for l in L:
            y = Y[l[0]:l[0] + l[1]]; p = per(y, l[1] / l[5]); pr[l[2]] = (p[0] + p[1]) / 2; rm[l[2]] = rumble(y, l[2])
        real = [l[2] for l in L if l[4]]; made = [l[2] for l in L if not l[4]]
        lost = []
        for k in made:
            if not real: break
            q = min(real, key=lambda r: abs(np.log(r / k)))
            if pr[q] - pr[k] > 0.25: lost.append('%d(%.2f<-%d:%.2f)' % (k, pr[k], q, pr[q]))
        print('%-11s %s real %2d med %.2f | made %2d med %s | rumble max %.2f @%d | lost: %s' % (bid, 'on ' if lay else 'off', len(real), np.median([pr[k] for k in real]) if real else -1, len(made), '%.2f' % np.median([pr[k] for k in made]) if made else '  - ', max(rm.values()), max(rm, key=rm.get), ' '.join(lost) or '-'))
