# the AE86 sprite sampled onto the voxel side grid (x along the car from the rear, z up)
import json, numpy as np, colorsys
d = json.load(open('hachi_sheet.json')); W, H = d['w'], d['h']; px = d['px']
import sys
PPM_S = 88.0; GROUND = 130; VPM = float(sys.argv[1]) if len(sys.argv) > 1 else 22.0
REAL_H = 1.335; SPR_H = GROUND / PPM_S; KZ = REAL_H / SPR_H      # squash the sprite to the real height
NX, NZ = int(round(4.205 * VPM)), int(round(REAL_H * VPM))
bm = d['bm']['builds'][0]; wR, wF = bm['wheelR'], bm['wheelF']
def cat(c):
    if c is None: return None
    if c[0] == 'p': return 'paint'
    r, g, b = (int(c[i:i+2], 16) for i in (0, 2, 4))
    h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
    if r > 110 and g < 90 and b < 90: return 'red'
    if r > 150 and g > 90 and b < 80: return 'amber'
    if b > r + 12 and v > 0.18: return 'glass'
    if v < 0.16: return 'black'
    if v > 0.55: return 'light'
    return 'grey'
cats = np.empty((H, W), dtype=object)
for i, c in enumerate(px): cats[i // W, i % W] = cat(c)
def inwheel(sx, sy):
    for w in (wR, wF):
        if (sx - w[0])**2 + (sy - w[1])**2 <= (w[2] + 4)**2: return True
    return False
# real height (m) -> sprite height (m): wheels keep their real size, the body above the axle is squashed to the real roof
WC_S = (GROUND - wR[1]) / PPM_S; WC = 0.289
def hs(h): return h * WC_S / WC if h <= WC else WC_S + (h - WC) * (SPR_H - WC_S) / (REAL_H - WC)
side = np.full((NX, NZ), None, dtype=object); frac = np.zeros((NX, NZ))
sx_per = PPM_S / VPM; sy_per = PPM_S / VPM / KZ
for x in range(NX):
    for z in range(NZ):
        votes = {}; n = 0; tot = 0
        x0, x1 = x * sx_per, (x + 1) * sx_per; y1, y0 = GROUND - hs(z / VPM) * PPM_S, GROUND - hs((z + 1) / VPM) * PPM_S
        for sy in range(int(y0), int(np.ceil(y1))):
            for sx in range(int(x0), int(np.ceil(x1))):
                if not (0 <= sx < W and 0 <= sy < H): continue
                tot += 1
                if inwheel(sx + .5, sy + .5): continue
                c = cats[sy, sx]
                if c: votes[c] = votes.get(c, 0) + 1; n += 1
        frac[x, z] = n / max(1, tot)
        if frac[x, z] >= 0.5: side[x, z] = max(votes, key=votes.get)
np.save('side_%d.npy' % VPM, side, allow_pickle=True)
sym = {'paint': '#', 'black': 'k', 'glass': 'g', 'red': 'r', 'amber': 'a', 'grey': '-', 'light': 'L', None: '.'}
for z in range(NZ - 1, -1, -1): print('%2d ' % z + ''.join(sym[side[x, z]] for x in range(NX)))
print('   ' + ''.join(str(x // 10) if x % 10 == 0 else ' ' for x in range(NX)))
print('NX', NX, 'NZ', NZ, 'KZ', round(KZ, 3), 'wheel x', round(wR[0] / sx_per, 1), round(wF[0] / sx_per, 1), 'wheel z', round(WC * VPM, 2), 'r', round(wR[2] / sx_per, 2))
