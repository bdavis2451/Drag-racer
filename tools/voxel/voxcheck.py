"""read a .vox scene back (sizes, cubes, names, placements) and rebuild the car,
then look for holes: python3 voxcheck.py <car> 66 (or voxcheck.py 66 for the AE86)
- the .vox files (closed and, if any, open lamps) hold every cube where the builder put it;
- no inside cube (seats, dash, floor, the cabin's air) can be reached from
  outside without passing glass: the outside air is flooded in from the
  grid's edges, through empty cells only, the wheel tubs excepted"""
import sys, struct, json
def read(path):
    b = open(path, 'rb').read(); assert b[:4] == b'VOX '
    i = 8; models = []; nodes = {}
    def rd_str(p): n = struct.unpack_from('<i', b, p)[0]; return b[p+4:p+4+n].decode(), p + 4 + n
    def rd_dict(p):
        n = struct.unpack_from('<i', b, p)[0]; p += 4; d = {}
        for _ in range(n): k, p = rd_str(p); v, p = rd_str(p); d[k] = v
        return d, p
    # skip MAIN header
    i = 8 + 12
    while i < len(b):
        cid = b[i:i+4]; n, m = struct.unpack_from('<ii', b, i + 4); p = i + 12
        if cid == b'SIZE': models.append({'size': struct.unpack_from('<iii', b, p)})
        elif cid == b'XYZI':
            k = struct.unpack_from('<i', b, p)[0]; models[-1]['v'] = [tuple(b[p+4+4*j:p+8+4*j]) for j in range(k)]
        elif cid == b'nTRN':
            nid = struct.unpack_from('<i', b, p)[0]; a, q = rd_dict(p + 4); child, _, layer, nf = struct.unpack_from('<iiii', b, q); f, q = rd_dict(q + 16)
            nodes[nid] = ('T', a.get('_name'), child, f.get('_t'))
        elif cid == b'nSHP':
            nid = struct.unpack_from('<i', b, p)[0]; a, q = rd_dict(p + 4); nm, mid = struct.unpack_from('<ii', b, q); nodes[nid] = ('S', mid)
        i = p + n + m if cid != b'MAIN' else p
    out = {}
    for nid, nd in nodes.items():
        if nd[0] == 'T' and nd[1]:
            mid = nodes[nd[2]][1]; t = [int(v) for v in nd[3].split()]; s = models[mid]['size']
            out[nd[1]] = [(t[0] - s[0] // 2 + x, t[1] - s[1] // 2 + y, t[2] - s[2] // 2 + z, c) for x, y, z, c in models[mid]['v']]
    return out
import os, numpy as np
from scipy import ndimage
car, vpm = ('ae86', sys.argv[1]) if sys.argv[1].isdigit() else (sys.argv[1], sys.argv[2])
j = json.load(open('%s_m%s.json' % (car, vpm))); NX, NY, NZ = j['nx'], j['ny'], j['nz']
ok = True
opened = {(x, y, z): c for x, y, z, c in j['open']}
for path, cl in (('%s_%s.vox' % (car, vpm), {}), ) + tuple((f, opened) for f in sorted(os.listdir('.'))
        if f.startswith('%s_%s_' % (car, vpm)) and f.endswith('.vox')):
    parts = read(path)
    base = {(x, y, z): c for x, y, z, c in j['vox']}
    for k, c in cl.items():
        if c: base[k] = c
        else: base.pop(k, None)
    want = {(x - NX // 2, y - NY // 2, z): c for (x, y, z), c in base.items()}
    want.update({(x - NX // 2, y - NY // 2, z): c for x, y, z, c in j['wheelvox']})
    got = {}
    for n, vs in parts.items():
        for x, y, z, c in vs: got[(x, y, z)] = c
    print(path, 'models', len(parts), {n: len(v) for n, v in parts.items()})
    print('cubes want', len(want), 'got', len(got), 'same', want == got); ok &= want == got
# holes: flood the outside air in (glass counts as a wall; the wheel tubs are open on purpose)
names = {int(k): v for k, v in j['names'].items()}
for label, cl in (('closed', {}), ('open', opened)):
    g = np.zeros((NX + 2, NY + 2, NZ + 2), dtype=np.uint8)
    for x, y, z, c in j['vox']: g[x + 1, y + 1, z + 1] = c
    for (x, y, z), c in cl.items(): g[x + 1, y + 1, z + 1] = c
    air = g == 0
    lab, _ = ndimage.label(air)
    outside = lab == lab[0, 0, 0]
    inner = np.isin(g, [k for k, v in names.items() if v in ('int', 'seat', 'dash')])
    touch = inner & (np.roll(outside, 1, 0) | np.roll(outside, -1, 0) | np.roll(outside, 1, 1) | np.roll(outside, -1, 1) |
                     np.roll(outside, 1, 2) | np.roll(outside, -1, 2))
    # the cabin's air: empty cells above the floor that are not outside
    cabin = air & ~outside
    sky = 0
    for x in range(NX + 2):                      # columns where the first solid seen from above is inside the cabin
        for y in range(NY + 2):
            col_ = g[x, y]
            nz = np.nonzero(col_)[0]
            if len(nz) and names.get(int(col_[nz[-1]])) in ('int', 'seat', 'dash'): sky += 1
    # touches seen only through a wheel opening (the floor's cut ends behind the tyre): reported, not holes
    pts = np.argwhere(touch) - 1
    vpmf = float(vpm); ra = (j.get('arch_r') or 0.42) * vpmf
    inarch = np.array([any(np.hypot(p[0] + .5 - xc, p[2] + .5 - j['wz']) < ra for xc in j['wheels']) for p in pts], bool) if len(pts) else np.zeros(0, bool)
    holes = pts[~inarch]
    print(label, 'inside cubes open to the outside', len(holes), '(plus', int(inarch.sum()), 'seen only in the wheel openings)',
          'open to the sky', sky, 'sealed cabin air cells', int(cabin.sum()))
    if len(holes) or sky: ok = False
    if len(holes):
        pts = holes[:12]
        print('  e.g. (x, y, z, metres from rear / up):', [(int(a), int(b), int(c), round((a + .5) / vpmf, 2), round((c + .5) / vpmf, 2)) for a, b, c in pts])
print('VOXCHECK', 'clean' if ok else 'PROBLEMS')
