"""read a .vox scene back (sizes, cubes, names, placements) and rebuild the car"""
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
vpm = sys.argv[1]
parts = read('ae86_%s.vox' % vpm)
j = json.load(open('ae86_m%s.json' % vpm)); NX, NY = j['nx'], j['ny']
want = {(x - NX // 2, y - NY // 2, z): c for x, y, z, c in j['vox'] + j['wheelvox']}
got = {}
for n, vs in parts.items():
    for x, y, z, c in vs: got[(x, y, z)] = c
print(vpm, 'models', len(parts), {n: len(v) for n, v in parts.items()})
print('cubes want', len(want), 'got', len(got), 'same', want == got)
