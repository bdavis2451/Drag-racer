# Evens a built bank's loudness along its rpm ladder (Dec 8). loops.py levels
# each loop by its energy above ~300 Hz, which suits recordings made the same
# way; free recordings made close up and far away differ by 10+ dB in the
# bass, so a rev jumps in level loop to loop. This sets every loop (pulling
# and coasting apart) onto a smooth trend of its broadband level (60 Hz up)
# against log rpm, at most +-9 dB per loop, and re-encodes the bank.
# usage: relevel.py BANKDIR ID [OUTID]
import json, os, subprocess, sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

d, bid = sys.argv[1], sys.argv[2]
out = sys.argv[3] if len(sys.argv) > 3 else bid
sr, y = wavfile.read(os.path.join(d, bid + '.wav'))
y = y.astype(np.float32) / 32768
J = json.load(open(os.path.join(d, bid + '.json')))
hp = sosfilt(butter(2, 60, 'hp', fs=sr, output='sos'), y)
for layer in (0, 1):
    L = [l for l in J['loops'] if l[3] == layer]
    if len(L) < 3: continue
    lr = np.log([l[2] for l in L])
    lv = np.array([20 * np.log10(np.sqrt((hp[l[0]:l[0] + l[1]] ** 2).mean()) + 1e-9) for l in L])
    # a robust straight line: fit, drop the worst third, fit again
    a, b = np.polyfit(lr, lv, 1)
    keep = np.argsort(np.abs(lv - (a * lr + b)))[:max(3, int(len(L) * 0.67))]
    a, b = np.polyfit(lr[keep], lv[keep], 1)
    for l, x, v in zip(L, lr, lv):
        g = 10 ** (np.clip(a * x + b - v, -9, 9) / 20)
        y[l[0]:l[0] + l[1] + 8] *= g
    print(bid, 'layer', layer, 'spread before %.1f dB' % np.ptp(lv), 'trend %.1f dB/octave' % (a * np.log(2)))
y = y / (np.abs(y).max() + 1e-9) * 0.95
wavfile.write(os.path.join(d, out + '.wav'), sr, (y * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(d, out + '.wav'), '-c:a', 'libvorbis', '-q:a', os.environ.get('Q', '7'), os.path.join(d, out + '.ogg')], check=True)
J['id'] = out
json.dump(J, open(os.path.join(d, out + '.json'), 'w'))
