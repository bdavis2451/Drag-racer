"""pack a builder model (ae86_m<vpm>.json) into the spin page's run-length form
(python3 pack.py ae86_m66.json out.json [--plain])"""
import sys, json, numpy as np
src, dst = sys.argv[1], sys.argv[2]
j = json.load(open(src))
NX, NY, NZ = j['nx'], j['ny'], j['nz']
def runs(vox):
    g = np.zeros((NX, NY, NZ), dtype=np.uint8)
    for x, y, z, c in vox: g[x, y, z] = c
    f = g.reshape(-1)                                   # x-major, then y, then z: the page's unrun order
    out, i = [], 0
    while i < len(f):
        c = int(f[i]); n = 1
        while i + n < len(f) and f[i + n] == c: n += 1
        out += [c, n]; i += n
    return out
o = {k: j[k] for k in ('nx', 'ny', 'nz', 'vpm', 'c', 'wheels', 'wz', 'track', 'pal', 'names', 'open')}
o['body'] = runs(j['vox']); o['wheel'] = runs(j['wheelvox'])
for k in ('wheel', 'heads', 'arch_r'):          # the viewer's wheel style and lamp beams, if the car gives them
    if k in j: o[k if k != 'wheel' else 'wheelstyle'] = j[k]
if 'parts' in j and '--plain' not in sys.argv:  # the parts: which part each cube is (id + 1, same order); --plain: the game's copy, none
    o['parts'] = j['parts']; o['mounts'] = j['mounts']; o['openpart'] = j['openpart']
    o['partruns'] = runs([(x, y, z, p + 1) for (x, y, z, c), p in zip(j['vox'], j['part'])])
json.dump(o, open(dst, 'w'), separators=(',', ':'))
print(dst, 'runs', len(o['body']) // 2)
