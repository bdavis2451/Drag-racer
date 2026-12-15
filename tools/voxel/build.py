# The AE86 Trueno as a voxel car, 22 cubes per metre (a test; not in the game).
# Side outline from the game's sprite (side.npy, made by side.py), real size
# 4205 x 1625 x 1335 mm, the shapes the side view can't give (plan-view
# corners, the cabin's tumblehome, the front and rear faces) set by hand
# from photos.
# grid: x along the car from the rear, y across (car's right = low y), z up.
import json, math, struct, numpy as np

side = np.load('side.npy', allow_pickle=True)
NX, NZ = side.shape
NY = 40; C = 20.0                      # 36 cubes of body (1.625 m) + room for the mirrors
VPM = 22.0
WHEELS = [20.9, 74.2]; WZ = 0.289 * VPM; RA = 8.0     # wheel centres (x), centre height, arch radius
TRACK = 1.35 * VPM / 2                                  # wheel centre from the middle (y)

PAL = {  # index: (name, hex)
    1: ('paint', 'f3f2ed'), 2: ('seam', 'b9b8b3'), 3: ('gblack', '141416'), 4: ('trim', '1c1c1f'),
    5: ('glass', '1b2430'), 6: ('red', 'b3121a'), 7: ('smoked', '3c0f13'), 8: ('amber', 'e38a1a'),
    9: ('clear', 'd9dee2'), 10: ('chrome', 'c4c7cc'), 11: ('well', '0d0d0f'), 12: ('under', '111113'),
    13: ('int', '303036'), 14: ('seat', '55555e'), 15: ('tire', '19191b'), 16: ('rim', 'c9ccd1'),
    17: ('grille', '3d4047'), 18: ('dash', '1f1f23'), 19: ('head', 'fff1cf')}
ID = {v[0]: k for k, v in PAL.items()}

S = np.array([[side[x, z] is not None for z in range(NZ)] for x in range(NX)])
top = np.array([max([z for z in range(NZ) if S[x, z]] or [-1]) for x in range(NX)])
bot = np.array([min([z for z in range(NZ) if S[x, z]] or [99]) for x in range(NX)])
# under the arches the sprite has the wheel: the sill runs on (z 4), the bumpers keep their own bottom
for xc in WHEELS:
    a, b = int(xc - 9), int(xc + 9)
    for x in range(a, b + 1): bot[x] = 4 if a < x < b else bot[x]
    bot[a] = min(bot[a], 5)
for x in range(NX): bot[x] = min(bot[x], top[x])

# ---- the side from Toyota's factory drawing (the 3-door's spec page; the
# body behind the nose is shared with the Levin), read on a 10 cm grid:
# roof height in metres at metres from the rear. The Trueno's own nose (its
# brochure) is kept from the sprite's front and the bumper rows.
PROF = [(0.0, 0.58), (0.04, 0.58), (0.06, 0.72), (0.10, 0.93), (0.14, 0.99), (0.2, 1.0), (0.3, 1.01),
        (0.5, 1.07), (0.75, 1.17), (1.0, 1.245), (1.17, 1.29), (1.25, 1.32), (1.5, 1.33), (2.3, 1.33),
        (2.85, 0.92), (3.0, 0.90), (3.2, 0.86), (3.4, 0.83), (3.6, 0.80), (3.8, 0.76), (3.95, 0.73), (4.1, 0.70)]
def hprof(m):
    for (a, ha), (b, hb) in zip(PROF, PROF[1:]):
        if a <= m <= b: return ha + (hb - ha) * (m - a) / (b - a)
    return PROF[-1][1]
for x in range(0, NX - 1):
    top[x] = max(int(round(hprof((x + 0.5) / VPM) * VPM)) - 1, 15 if x >= 85 else 0)
for x in range(0, 2): bot[x] = 9          # the rear bumper
for x in range(2, 12): bot[x] = 7         # the rear valance
XF = [max([xx for xx in range(NX) if bot[xx] <= z <= top[xx]] or [0]) for z in range(NZ)]

def dyof(y): return y + 0.5 - C
def nhalf(x, z):
    """cubes each side of the middle at this point"""
    if z <= 5: n = 17
    elif z <= 18: n = 18
    elif z == 19: n = 17
    else: n = 16 if z <= 25 else 15 if z <= 27 else 14
    # plan-view corners
    xs = [xx for xx in range(NX) if bot[xx] <= z <= top[xx]]
    if xs and z < 20:
        xf, xr = max(xs), min(xs)
        Rf = 6 if z >= 12 else 4; Rr = 4
        for d, R in ((xf - x, Rf), (x - xr, Rr)):
            if d < R:
                t = R - d - 0.5
                n -= int(round(R - math.sqrt(max(0, R * R - t * t))))
    return n

V = np.zeros((NX, NY, NZ), dtype=np.uint8)
N = np.zeros((NX, NZ), dtype=int)
for x in range(NX):
    for z in range(bot[x], top[x] + 1):
        n = nhalf(x, z); N[x, z] = n
        for y in range(NY):
            if abs(dyof(y)) <= n - 0.5: V[x, y, z] = 1
# rounded top edges: the outermost cube of each column's top row goes
for x in range(NX):
    z = top[x]
    for y in range(NY):
        if V[x, y, z] and abs(dyof(y)) > N[x, z] - 1.5 and z > 12 and x < 60: V[x, y, z] = 0
# closed pop-up lids lie flush in the hood (photos from above): drawn by
# their shut lines when the shell is coloured

def warch(x, z):
    for xc in WHEELS:
        d = math.hypot(x + 0.5 - xc, z + 0.5 - WZ)
        if d < RA: return 'in', d
        if d < RA + 1.3 and z >= 9: return 'lip', d
    return None, 0
# wheel arches: cut through the outside, a dark tub inside
for x in range(NX):
    for z in range(NZ):
        w, _ = warch(x, z)
        if w != 'in': continue
        for y in range(NY):
            if not V[x, y, z]: continue
            V[x, y, z] = 0 if abs(dyof(y)) > 10.5 else ID['well']

# the cabin: hollow behind the glass, a 1-cube shell
for x in range(5, 61):
    for z in range(11, top[x]):
        for y in range(NY):
            if V[x, y, z] == 1 and abs(dyof(y)) < N[x, z] - 1.5 and warch(x, z)[0] != 'in': V[x, y, z] = 0
# a hatchback: the cargo floor and the parcel shelf
def fill(x0, x1, z0, z1, dy0, dy1, c, both=True):
    for x in range(x0, x1 + 1):
        for z in range(z0, z1 + 1):
            for y in range(NY):
                d = dyof(y) if not both else abs(dyof(y))
                if dy0 <= d <= dy1 and 0 <= x < NX: V[x, y, z] = c
for x in range(6, 23):
    for y in range(NY):
        if abs(dyof(y)) < N[x, 19] - 1.5: V[x, y, 19] = ID['int']
# floor
for x in range(5, 61):
    for y in range(NY):
        if V[x, y, 10] and abs(dyof(y)) < N[x, 10] - 1.5 and warch(x, 10)[0] != 'in': V[x, y, 10] = ID['int']
# front seats (back, cushion, headrest), rear bench, dash, wheel (right-hand drive), console
for s in (-1, 1):
    lo, hi = (2.5, 9.5)
    for y in range(NY):
        d = s * dyof(y)
        if lo <= d <= hi:
            for x in range(43, 49): V[x, y, 11:14] = ID['seat']
            for z in range(11, 22): V[41 + (1 if z < 15 else 0), y, z] = ID['seat']; V[42, y, z] = ID['seat']
        if 4 <= d <= 8:
            for z in (22, 23): V[41, y, z] = ID['seat']
for y in range(NY):
    if abs(dyof(y)) <= 9.5:
        for x in range(26, 32): V[x, y, 11:14] = ID['seat']
        for z in range(11, 20): V[24 + (1 if z < 15 else 0), y, z] = ID['seat']; V[23 + (1 if z < 15 else 0), y, z] = ID['seat']
    if abs(dyof(y)) < N[55, 18] - 1.5:
        for x in range(56, 62): V[x, y, 15:19] = ID['dash']
    if abs(dyof(y)) <= 1.5:
        for x in range(49, 56): V[x, y, 11:15] = ID['dash']
V[51, 19:21, 15] = ID['dash']
for y in range(NY):
    for z in range(16, 24):
        r = math.hypot(dyof(y) + 6.0, z + 0.5 - 19.5)
        if 1.6 <= r <= 2.9: V[54, y, z] = ID['trim']
for x in range(54, 57): V[x, 13:15, 19] = ID['trim']     # the column

# mirrors (black), on the door's front corner, out past the body
for s in (-1, 1):
    for y in range(NY):
        d = s * dyof(y)
        if 16.5 <= d <= 19.5:
            for x in (57, 58): V[x, y, 20:22] = ID['trim']
        if 15.5 <= d <= 16.5: V[58, y, 20] = ID['trim']

# ---- colour the shell
def solid(x, y, z): return 0 <= x < NX and 0 <= y < NY and 0 <= z < NZ and V[x, y, z] != 0
def glass_side(x, z):
    if 20 <= z <= 26 and 36 <= x <= XF[z] - 3 and not (x >= 57 and z <= 21): return True
    if 12 <= x <= 32 and 20 <= z <= min(26, top[x] - 2): return True
    return False
sprite_g = np.array([[glass_side(x, z) for z in range(NZ)] for x in range(NX)])
def near_glass(x, z):
    for dx in (-1, 0, 1):
        for dz in (-1, 0, 1):
            if 0 <= x + dx < NX and 0 <= z + dz < NZ and sprite_g[x + dx, z + dz]: return True
    return False
def band(z):
    """the panda bands, bottom up: black lower, a white stripe, a black strip, white above"""
    return 'gblack' if z <= 9 else 'paint' if z == 10 else 'trim' if z == 11 else 'paint'
def side_col(x, y, z):
    if z >= 20:
        if sprite_g[x, z]: return 'glass'
        if x >= 50 and x >= XF[z] - 1: return 'paint'      # the A-pillar, body colour
        if near_glass(x, z): return 'trim'                 # black window frames
        return 'paint'
    w, _ = warch(x, z)
    if w == 'lip': return 'trim'
    sc = side[x, z]
    if x >= 89 and z == 13: return 'amber'              # the corner lamps wrap round
    if x <= 2 and 15 <= z <= 17: return 'amber'        # the tail lamps' amber ends wrap round
    if x >= 83 and z <= 11: return 'trim'               # the front bumper wraps round to the arch
    if x <= 11 and z <= 12: return 'trim'               # so does the rear one
    if 37 <= x <= 38 and z == 17: return 'trim'        # door handle
    b = band(z)
    if b == 'paint' and z >= 12 and x in (35, 61): return 'seam'   # the door's shut lines
    return b
WS = (51, 62); HATCH = (6, 26)
def glass_top(x, y, z, rng):
    n = N[x, z]
    if abs(dyof(y)) > n - 1.5: return 'paint'
    if abs(dyof(y)) > n - 2.5 or x in rng: return 'trim'
    return 'glass'
def front_col(x, y, z):
    d = abs(dyof(y))
    if z >= 15: return 'paint'                          # the hood's and the lids' front edge
    if z == 14: return 'trim'                           # the closed lamps' black faces
    if z == 13:                                         # the corner lamps, the grille
        if d >= 11: return 'amber'
        return 'grille' if d < 8 else 'trim'
    if z == 12: return 'grille' if d < 8 else 'trim'
    if z == 10:                                         # the bumper: intake and clear lamps
        if d < 6: return 'grille'
        if 9 <= d <= 11.5: return 'clear'
    if z == 8 and d < 6: return 'grille'                # the intake's lower slat
    if z == 6 and d < 9: return 'grille'                # the chin's slot
    return 'trim'
def rear_col(x, y, z):
    d = abs(dyof(y))
    if z >= 18: return 'paint'                          # the tail panel
    if 15 <= z <= 17:                                   # the tail lamps
        if d < 7: return 'trim'                         # the black middle panel
        if d >= 14.5: return 'amber'
        if 10 <= d < 11: return 'clear'                 # the reversing light
        return 'red'
    if z in (13, 14): return 'paint'                    # the panel the plate sits on
    if z == 7 and -10 <= dyof(y) <= -8: return 'chrome'   # the exhaust, right side
    return 'trim'                                       # the black bumper

for x in range(NX):
    for y in range(NY):
        for z in range(NZ):
            if V[x, y, z] != 1: continue
            sx = not solid(x, y - 1, z) or not solid(x, y + 1, z)
            tp = not solid(x, y, z + 1)
            fr = not solid(x + 1, y, z)
            rr = not solid(x - 1, y, z)
            bt = not solid(x, y, z - 1)
            c = None
            def into_arch(dx):
                return (not solid(x + dx, y, z)) and abs(dyof(y)) > 10.5 and warch(x + dx, z)[0] == 'in'
            if not sx and not tp and (into_arch(1) or into_arch(-1)): V[x, y, z] = ID['well']; continue
            if WS[0] <= x <= WS[1] and z >= 19 and (tp or fr) and not sx: c = glass_top(x, y, z, (WS[0], WS[1]))
            elif HATCH[0] <= x <= HATCH[1] and z >= 19 and (tp or rr) and not sx: c = glass_top(x, y, z, (HATCH[0],))
            elif fr and x >= 86 and not tp: c = front_col(x, y, z)
            elif rr and x <= 4 and (not tp or z <= 17): c = rear_col(x, y, z)
            elif sx: c = side_col(x, y, z)
            elif tp:
                c = band(z) if z < 12 else 'paint'
                if (x <= 11 and z <= 12) or (x >= 83 and z <= 11): c = 'trim'               # the bumpers' tops
                d = abs(dyof(y))
                if 63 <= x <= 89 and z >= 15 and abs(d - (N[x, z] - 2.5)) < 0.6: c = 'seam'   # hood edge
                if x == 63 and z >= 18: c = 'seam'
                if 84 <= x <= 91 and abs(d - 9) < 0.6: c = 'seam'                              # the lids' shut lines
                if x == 84 and 8.5 <= d <= N[x, z] - 1.5: c = 'seam'
            elif bt: c = 'under'
            else: c = 'paint' if z >= 12 else 'gblack'
            V[x, y, z] = ID[c]

# ---- the hatch's black spoiler along its trailing edge (GT-APEX, the
# brochure's rear shots)
for x in range(2, 7):
    for y in range(NY):
        if V[x, y, top[x]] in (ID['paint'], ID['seam']): V[x, y, top[x]] = ID['trim']
for y in range(NY):
    if abs(dyof(y)) < 14:
        for x in range(1, 7):
            if not V[x, y, 21]: V[x, y, 21] = ID['trim']
        V[1, y, 22] = ID['trim']

# ---- pop-up headlights: closed (the model above) and open (a second version)
VO = V.copy()
# open: each lid hinges at its back edge (the windshield side) and its front
# lifts, so from the side the unit is a wedge rising toward the nose; the
# lamp, tucked down when closed, faces forward under the lid's front edge
LIDTOP = {84: 16, 85: 16, 86: 16, 87: 17, 88: 17, 89: 18, 90: 18, 91: 18}
for y in range(NY):
    d = abs(dyof(y))
    for x, zt in LIDTOP.items():
        if not (9 <= d <= N[x, 15] - 1) or not V[x, y, 15]: continue
        for z in range(16, zt):
            VO[x, y, z] = ID['trim']                                  # the black housing under the lid
        VO[x, y, zt] = ID['paint']                                    # the lid, tilted up
        if x == 91:
            for z in range(16, zt):
                if 10 <= d <= 14.5: VO[x, y, z] = ID['head']         # the lamp
OPEN = [(int(x), int(y), int(z), int(VO[x, y, z])) for x in range(NX) for y in range(NY) for z in range(NZ) if VO[x, y, z] != V[x, y, z]]

# ---- wheels as cubes too (for the .vox; the 3D view draws round ones)
WV = []
for xc in WHEELS:
    for s in (-1, 1):
        wy = C + s * TRACK
        for x in range(NX):
            for z in range(NZ):
                r = math.hypot(x + 0.5 - xc, z + 0.5 - WZ)
                if r > WZ: continue
                for y in range(NY):
                    dd = (y + 0.5 - wy) * s
                    if abs(dd) > 2.0: continue
                    if V[x, y, z]: continue
                    outer = dd > 1.0
                    c = 'rim' if (r < 3.9 and outer) else 'tire' if r >= 3.9 or not outer else 'tire'
                    if r < 3.9 and not outer: c = 'trim'
                    if outer and r < 3.9 and (int(math.degrees(math.atan2(z + 0.5 - WZ, x + 0.5 - xc)) // 30) % 2 == 0) and 1.4 < r < 3.3: c = 'trim'
                    WV.append((x, y, z, ID[c]))

vox = [(int(x), int(y), int(z), int(V[x, y, z])) for x in range(NX) for y in range(NY) for z in range(NZ) if V[x, y, z]]
json.dump({'nx': NX, 'ny': NY, 'nz': NZ, 'vpm': VPM, 'c': C, 'wheels': WHEELS, 'wz': WZ, 'track': TRACK,
           'pal': {k: v[1] for k, v in PAL.items()}, 'names': {k: v[0] for k, v in PAL.items()},
           'vox': vox, 'wheelvox': WV, 'open': OPEN}, open('ae86.json', 'w'))

# ---- MagicaVoxel .vox (format 150: SIZE, XYZI, RGBA, MATL)
def chunk(cid, content, children=b''):
    return cid + struct.pack('<ii', len(content), len(children)) + content + children
def vstr(s): b = s.encode(); return struct.pack('<i', len(b)) + b
def vdict(d): return struct.pack('<i', len(d)) + b''.join(vstr(k) + vstr(v) for k, v in d.items())
def write_vox(path, allv):
  size = chunk(b'SIZE', struct.pack('<iii', NX, NY, NZ))
  xyzi = chunk(b'XYZI', struct.pack('<i', len(allv)) + b''.join(struct.pack('<BBBB', x, y, z, c) for x, y, z, c in allv))
  open(path, 'wb').write(b'VOX ' + struct.pack('<i', 150) + chunk(b'MAIN', b'', size + xyzi + RGBA + MATS))
rgba = b''
for i in range(1, 257):
    h = PAL.get(i, (None, '000000'))[1] if i <= 255 else '000000'
    rgba += bytes([int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255])
RGBA = chunk(b'RGBA', rgba)
mats = b''
# materials, with the keys the format's extension lists (_type, _weight, _rough, _spec, _ior)
for i, m in ((5, {'_type': '_glass', '_weight': '0.6', '_rough': '0.1', '_ior': '0.3'}),
             (10, {'_type': '_metal', '_weight': '0.8', '_rough': '0.15', '_spec': '0.8'}),
             (16, {'_type': '_metal', '_weight': '0.6', '_rough': '0.2', '_spec': '0.7'}),
             (1, {'_type': '_metal', '_weight': '0.1', '_rough': '0.15', '_spec': '0.6'})):
    mats += chunk(b'MATL', struct.pack('<i', i) + vdict(m))
MATS = mats
write_vox('ae86.vox', vox + WV)
openv = [(int(x), int(y), int(z), int(VO[x, y, z])) for x in range(NX) for y in range(NY) for z in range(NZ) if VO[x, y, z]]
write_vox('ae86_lights_up.vox', openv + WV)
print('voxels', len(vox), 'wheel voxels', len(WV), 'open changes', len(OPEN), 'grid', NX, NY, NZ)
