# Shared helpers for the bank tools (Dec 8): the made-loop maker as loops.py
# has it (psola + resample), and the per-band cycle periodicity check.
import numpy as np
from scipy.signal import resample as fft_resample, butter, sosfiltfilt

SR = 32000
def smooth(v, n):
    if n < 2: return v
    c = np.cumsum(np.pad(v, (n // 2, n - 1 - n // 2), mode='edge'), dtype=np.float64)
    c = np.concatenate([[0], c]); return (c[n:] - c[:-n]) / n
def psola(base, P0, P1, K, win='src'):
    CYCF = 2 * K
    T0 = SR * 60 / (P0 * K); T1 = SR * 60 / (P1 * K)
    L0 = len(base); nf = max(1, int(round(L0 / (T0 * CYCF)))) * int(round(CYCF)); T0 = L0 / nf
    env = smooth(np.abs(base).astype(np.float64), max(3, int(T0 / 6))); env3 = np.concatenate([env, env, env])
    fold = np.zeros(64)
    for m in range(nf): fold += env[(m * T0 + np.arange(64) * T0 / 64).astype(int) % L0]
    ph0 = np.argmax(fold) / 64 * T0; marks = []
    for m in range(nf):
        c = ph0 + m * T0; w = int(T0 / 4); seg = env3[int(c) + L0 - w:int(c) + L0 + w + 1]
        marks.append(c - w + int(np.argmax(seg)) if len(seg) else c)
    marks = np.array(marks); nout = nf; L1 = int(round(nout * T1)); T1 = L1 / nout
    ext = np.concatenate([base, base, base])
    h = int(np.ceil(T0 if win == 'src' else min(T0, T1))); wnd = np.hanning(2 * h).astype(np.float32)
    H = int(np.ceil(T0))
    out = np.zeros(L1 + 4 * H + 8); ws = np.zeros_like(out)
    for m in range(-3, nout + 3):
        mm = m % nf; wrap = (m - mm) // nf; sm = marks[mm] + wrap * L0
        dev = (sm - (ph0 + m * T0)) * T1 / T0
        s0 = int(round(sm)) + L0 - h; o0 = int(round(2 * H + ph0 * T1 / T0 + m * T1 + dev)) - h
        if o0 < 0 or o0 + 2 * h > len(out) or s0 < 0 or s0 + 2 * h > len(ext): continue
        out[o0:o0 + 2 * h] += ext[s0:s0 + 2 * h] * wnd; ws[o0:o0 + 2 * h] += wnd
    y = out / np.maximum(ws, 0.3)
    return y[2 * H:2 * H + L1].astype(np.float32)
def extend(base, P0, P1, K, a=0.3, win='src'):
    r = P1 / P0; rs = r ** a; Pm = P0 * r / rs
    y = psola(base, P0, Pm, K, win) if abs(r / rs - 1) > 0.003 else base
    if abs(rs - 1) > 0.003: y = fft_resample(y, max(16, int(round(len(y) / rs)))).astype(np.float32)
    return y

# How periodic a loop is per band: its correlation with itself one engine
# cycle later (cyclic). A real engine's firing harmonics repeat; noise and
# scrambled cycles don't. 0.5-0.9 is a clean recording (the LS), near 0 is
# a note plus hiss (what made the 305's top sound "electronic").

BANDS=[(150,400),(400,1000),(1000,2500),(2500,6000)]
def per(y, N):
    out=[]
    for a,b in BANDS:
        sos=butter(4,[a,b],'bp',fs=SR,output='sos'); z=sosfiltfilt(sos,np.concatenate([y,y,y]).astype(np.float64))[len(y):2*len(y)]
        n=int(round(N)); out.append(float(np.dot(z,np.roll(z,-n))/(np.dot(z,z)+1e-18)))
    return out
