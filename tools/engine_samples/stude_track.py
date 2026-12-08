# A hand-guided rpm track for the Studebaker 350 sweep (lonemonk #238847): the
# generic tracker locks onto the lumpy cam's half-orders. Here the engine-cycle
# frequency (the comb's spacing, rpm/120) is followed from a known anchor
# (t=31 s: 46.4 Hz, ~5,570 rpm) with a many-harmonic comb, then the firing
# frequency is 8x that. Only the sweep is marked confident.
import numpy as np, sys
from scipy.io import wavfile
from scipy.ndimage import median_filter
W = 'wav/FS_Studebaker_350_tunnel_ram.wav'; OUT = 'tr/FS_Studebaker_350_tunnel_ram_4.npz'
T0, T1 = float(sys.argv[1]) if len(sys.argv) > 1 else 11.0, float(sys.argv[2]) if len(sys.argv) > 2 else 32.8
sr, x = wavfile.read(W); x = x.astype(np.float32); x = x.mean(1) if x.ndim > 1 else x; x /= np.abs(x).max() + 1e-9
hop = 0.0116; N = 8192; Z = 65536
def spec(t):
    a = int(t * sr) - N // 2
    seg = x[max(0, a):max(0, a) + N]
    if len(seg) < N: seg = np.pad(seg, (0, N - len(seg)))
    M = np.log(np.abs(np.fft.rfft(seg * np.hanning(N), Z)) + 1e-9)
    M = np.maximum(M - median_filter(M, 401, mode='nearest'), 0)
    return M
binhz = sr / Z
H = np.arange(2, 41)
def comb(M, fc):
    b = H * fc / binhz; i0 = b.astype(int); fr = b - i0; ok = i0 < len(M) - 1
    return float((M[i0[ok]] * (1 - fr[ok]) + M[i0[ok] + 1] * fr[ok]).sum())
def best(M, fc0, span=0.05, n=121):
    cand = fc0 * np.exp(np.linspace(-span, span, n)); s = np.array([comb(M, c) for c in cand]); k = int(np.argmax(s))
    return cand[k], s[k] / (np.median(s) + 1e-9)
ts = np.arange(0, len(x) / sr, hop)
fc = np.full(len(ts), np.nan); cq = np.zeros(len(ts))
anchor = 31.0; ia = int(round(anchor / hop))
c, q = best(spec(ts[ia]), 46.4, 0.03); fc[ia] = c; cq[ia] = q
for rng in (range(ia + 1, len(ts)), range(ia - 1, -1, -1)):
    prev = c
    for i in rng:
        if not (T0 - 0.3 <= ts[i] <= T1 + 0.3): break
        cc, qq = best(spec(ts[i]), prev, 0.04, 81); fc[i] = cc; cq[i] = qq; prev = cc
ok = ~np.isnan(fc)
fcs = fc.copy(); fcs[ok] = median_filter(fc[ok], 9, mode='nearest')
k = 7; fcs[ok] = np.convolve(np.pad(fcs[ok], k // 2, mode='edge'), np.ones(k) / k, 'valid')
f = np.where(ok, fcs * 8, 40.0)
conf = np.where(ok & (ts >= T0) & (ts <= T1), 0.9, 0.0)
# frame loudness like track.py (rms of the frame)
Nr = 2048 * 4; rms = np.array([np.sqrt(np.mean(x[max(0, int(t * sr) - Nr // 2):int(t * sr) + Nr // 2] ** 2) + 1e-12) for t in ts])
np.savez(OUT, t=ts, f=f, conf=conf, rms=rms, red=7500)
for t in np.arange(T0, T1, 1.0):
    i = int(round(t / hop)); print('%.0fs rpm %d (comb %.1f)' % (t, fcs[i] * 120, cq[i]))
