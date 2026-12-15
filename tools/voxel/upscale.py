# The AE86 at 44 cubes per metre for a cost test: the 22-per-metre model
# doubled, then its stair-steps smoothed (a 3x3x3 majority vote) so the
# surface has the finer steps a real 44-per-metre model would have.
import json, numpy as np
M = json.load(open('ae86.json'))
NX, NY, NZ = M['nx'], M['ny'], M['nz']
def up(G):
    F = G.repeat(2, 0).repeat(2, 1).repeat(2, 2)
    occ = (F > 0).astype(np.uint8)
    pad = np.pad(occ, 1)
    cnt = sum(pad[1 + dx:pad.shape[0] - 1 + dx, 1 + dy:pad.shape[1] - 1 + dy, 1 + dz:pad.shape[2] - 1 + dz]
              for dx in (-1, 0, 1) for dy in (-1, 0, 1) for dz in (-1, 0, 1))
    glassy = np.isin(F, [5])
    smooth = (cnt >= 14) | ((F > 0) & glassy)          # keep thin glass
    # colours: the coarse cell's, or a filled neighbour's for new cubes
    out = np.where(smooth, F, 0).astype(np.uint8)
    holes = smooth & (F == 0)
    idx = np.argwhere(holes)
    for x, y, z in idx:
        best = 0
        for r in (1, 2):
            sl = F[max(0, x - r):x + r + 1, max(0, y - r):y + r + 1, max(0, z - r):z + r + 1]
            v = sl[sl > 0]
            if v.size: best = np.bincount(v).argmax(); break
        out[x, y, z] = best
    return out
G = np.zeros((NX, NY, NZ), np.uint8)
for x, y, z, c in M['vox']: G[x, y, z] = c
GO = G.copy()
for x, y, z, c in M['open']: GO[x, y, z] = c
out = up(G); outo = up(GO)
OPEN = [(int(x), int(y), int(z), int(outo[x, y, z])) for x, y, z in np.argwhere(outo != out)]
vox = [(int(x), int(y), int(z), int(out[x, y, z])) for x, y, z in np.argwhere(out > 0)]
WV = []
for x, y, z, c in M['wheelvox']:
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1): WV.append((2 * x + dx, 2 * y + dy, 2 * z + dz, c))
D = dict(M); D.update(nx=NX * 2, ny=NY * 2, nz=NZ * 2, vpm=44.0, c=M['c'] * 2, wheels=[w * 2 for w in M['wheels']],
                      wz=M['wz'] * 2, track=M['track'] * 2, vox=vox, wheelvox=WV, open=OPEN)
json.dump(D, open('ae86_44.json', 'w'))
print('cubes', len(vox), 'open changes', len(OPEN), 'grid', NX * 2, NY * 2, NZ * 2)
