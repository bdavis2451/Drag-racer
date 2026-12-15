# The AE86 Trueno as a voxel car at any cube size (a test; not in the game).
#   python3 build_m.py 22    or    python3 build_m.py 44
# Every rule is in metres, so one set of rules builds the draft (22 cubes per
# metre) and the fine car (44). Sources: the side outline from the game's
# sprite (side_<vpm>.npy, made by side.py), the body's profile from Toyota's
# factory side drawing, the real size (4205 x 1625 x 1335 mm), the Trueno
# brochure and photos for the nose, the lamps and the cabin.
# grid: x along the car from the rear, y across (car's right = low y), z up.
import sys, json, math, struct, numpy as np

VPM = float(sys.argv[1]) if len(sys.argv) > 1 else 22.0
FINE = VPM >= 40                       # details only a fine grid can show
side = np.load('side_%d.npy' % VPM, allow_pickle=True)
NX, NZ = side.shape
NY = int(round(1.82 * VPM)); C = NY / 2.0          # the body (1.625 m) plus the mirrors
def cx(x): return (x + 0.5) / VPM                   # metres from the rear
def cz(z): return (z + 0.5) / VPM                   # metres up
def dyof(y): return y + 0.5 - C                     # cubes from the middle
def dm(y): return abs(dyof(y)) / VPM                # metres from the middle
def cubes(m, least=1): return max(least, int(round(m * VPM)))
def col(m): return int(m * VPM)                     # the cube row/column holding a point
def inside(v, lo, hi):
    """a centre in [lo, hi), or the one cube a thin band would otherwise miss"""
    return lo <= v < hi or ((hi - lo) * VPM < 1 and int(v * VPM) == int((lo + hi) / 2 * VPM))
WHEELS_M = [0.95, 3.373]; WZ_M = 0.289; RA_M = 8 / 22; LIP_M = 1.3 / 22
WHEELS = [w * VPM for w in WHEELS_M]; WZ = WZ_M * VPM
TRACK = 1.35 * VPM / 2

PAL = {  # index: (name, hex)
    1: ('paint', 'f3f2ed'), 2: ('seam', 'b9b8b3'), 3: ('gblack', '141416'), 4: ('trim', '1c1c1f'),
    5: ('glass', '1b2430'), 6: ('red', 'b3121a'), 7: ('smoked', '3c0f13'), 8: ('amber', 'e38a1a'),
    9: ('clear', 'd9dee2'), 10: ('chrome', 'c4c7cc'), 11: ('well', '0d0d0f'), 12: ('under', '111113'),
    13: ('int', '303036'), 14: ('seat', '55555e'), 15: ('tire', '19191b'), 16: ('rim', 'c9ccd1'),
    17: ('grille', '3d4047'), 18: ('dash', '1f1f23'), 19: ('head', 'fff1cf'), 20: ('plate', 'e9e9e4'), 21: ('lens', '8f959b')}
ID = {v[0]: k for k, v in PAL.items()}

# ---- the side outline
S = np.array([[side[x, z] is not None for z in range(NZ)] for x in range(NX)])
top = np.array([max([z for z in range(NZ) if S[x, z]] or [-1]) for x in range(NX)])
bot = np.array([min([z for z in range(NZ) if S[x, z]] or [99]) for x in range(NX)])
for w in WHEELS_M:                                  # the sill runs on under the arches
    a, b = col(w - 0.41), col(w + 0.41)
    for x in range(a + 1, b): bot[x] = col(0.19)
    bot[a] = min(bot[a], col(0.23))
for x in range(NX): bot[x] = min(bot[x], top[x])
# the roofline from Toyota's factory side drawing (heights at metres from the rear)
PROF = [(0.0, 0.58), (0.04, 0.58), (0.06, 0.72), (0.10, 0.93), (0.14, 0.99), (0.2, 1.0), (0.3, 1.01),
        (0.5, 1.07), (0.75, 1.17), (1.0, 1.245), (1.17, 1.29), (1.25, 1.32), (1.5, 1.33), (2.3, 1.33),
        (2.85, 0.92), (3.0, 0.90), (3.2, 0.86), (3.4, 0.83), (3.6, 0.80), (3.8, 0.76), (3.95, 0.73), (4.1, 0.70)]
def hprof(m):
    for (a, ha), (b, hb) in zip(PROF, PROF[1:]):
        if a <= m <= b: return ha + (hb - ha) * (m - a) / (b - a)
    return PROF[-1][1]
for x in range(NX):
    if cx(x) >= 4.16: top[x] = int(0.545 * VPM - 0.5); continue          # the front bumper sticks out
    top[x] = max(int(round(hprof(cx(x)) * VPM)) - 1, col(0.70) if cx(x) >= 3.864 else 0)
for x in range(NX):
    if cx(x) < 0.09: bot[x] = col(0.36)             # the rear bumper (its black lower half, photos)
    elif cx(x) < 0.545: bot[x] = col(0.32)          # the rear valance
XF = [max([xx for xx in range(NX) if bot[xx] <= z <= top[xx]] or [0]) for z in range(NZ)]

def halfwidth(h):
    """the body's half-width in metres at a height"""
    if h <= 0.25: return 0.79
    if h <= 0.864: return 0.8125
    if h <= 0.909: return 0.77
    for (a, wa), (b, wb) in zip(TUMBLE, TUMBLE[1:]):  # the cabin leans in to the roof
        if h <= b: return wa + (wb - wa) * (h - a) / (b - a)
    return TUMBLE[-1][1]
# the cabin's half-width by height, read off Toyota's front-view drawing (its
# outline at each height): the glass leans in about 30 degrees, the roof's
# edge rounds over to a 0.95 m flat top
TUMBLE = [(0.909, 0.735), (1.017, 0.687), (1.092, 0.653), (1.168, 0.614), (1.243, 0.568),
          (1.281, 0.542), (1.310, 0.518), (1.329, 0.475)]
def nhalf(x, z):
    n = int(round(halfwidth(cz(z)) * VPM))
    xs = [xx for xx in range(NX) if bot[xx] <= z <= top[xx]]
    if xs and cz(z) < 0.909:                         # plan-view corners
        xf, xr = max(xs), min(xs)
        for d, Rm in ((xf - x, 6 / 22 if cz(z) >= 0.545 else 4 / 22), (x - xr, 4 / 22)):
            R = Rm * VPM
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
# rounded top edges on the roof and the hatch (the fenders stay crisp)
RC = cubes(0.045)
for x in range(NX):
    if cx(x) >= 2.73 or cz(top[x]) < 0.59 or cz(top[x]) >= 1.24: continue    # the roof's edge is in TUMBLE
    for k in range(RC):
        z = top[x] - k
        for y in range(NY):
            if V[x, y, z] and abs(dyof(y)) > N[x, z] - 0.5 - (RC - k): V[x, y, z] = 0

def warch(x, z):
    for xc in WHEELS:
        d = math.hypot(x + 0.5 - xc, z + 0.5 - WZ) / VPM
        if d < RA_M: return 'in'
        if d < RA_M + LIP_M and cz(z) >= 0.41: return 'lip'
    return None
for x in range(NX):                                  # the arches: cut outside, a dark tub inside
    for z in range(NZ):
        if warch(x, z) != 'in': continue
        for y in range(NY):
            if V[x, y, z]: V[x, y, z] = 0 if dm(y) > 0.5 else ID['well']

# ---- the cabin: hollow behind the glass, a one-cube shell
for x in range(NX):
    if not 0.227 <= cx(x) < 2.77: continue
    for z in range(col(0.5), top[x]):
        for y in range(NY):
            if V[x, y, z] == 1 and abs(dyof(y)) < N[x, z] - 1.5 and warch(x, z) != 'in': V[x, y, z] = 0
def box(x0, x1, z0, z1, d0, d1, c, side_=0, also_paint=True):
    """fill metres [x0,x1) x [z0,z1) at |d| (or signed d) in [d0,d1]"""
    for x in range(NX):
        if not inside(cx(x), x0, x1): continue
        for z in range(NZ):
            if not inside(cz(z), z0, z1): continue
            for y in range(NY):
                d = (dyof(y) / VPM) * side_ if side_ else dm(y)
                if d0 <= d <= d1: V[x, y, z] = ID[c]
for x in range(NX):                                  # the parcel shelf, the floor
    for z in range(NZ):
        for y in range(NY):
            inner = abs(dyof(y)) < N[x, z] - 1.5
            if inside(cx(x), 0.273, 1.045) and inside(cz(z), 0.864, 0.909) and inner: V[x, y, z] = ID['int']
            if 0.227 <= cx(x) < 2.77 and inside(cz(z), 0.4545, 0.5) and V[x, y, z] and inner and warch(x, z) != 'in': V[x, y, z] = ID['int']
for s in (-1, 1):                                    # front seats, right-hand drive
    box(1.955, 2.227, 0.5, 0.636, 2.5 / 22, 0.432, 'seat', s)
    box(1.909, 1.955, 0.5, 1.0, 2.5 / 22, 0.432, 'seat', s)
    box(1.864, 1.909, 0.68, 1.0, 2.5 / 22, 0.432, 'seat', s)
    box(1.864, 1.909, 1.0, 1.09, 0.18, 0.36, 'seat', s)
box(1.18, 1.455, 0.5, 0.636, 0, 0.432, 'seat')       # the rear bench
box(1.09, 1.18, 0.5, 0.68, 0, 0.432, 'seat'); box(1.045, 1.136, 0.68, 0.909, 0, 0.432, 'seat')
box(2.545, 2.818, 0.68, 0.864, 0, 15.5 / 22, 'dash')      # the dash, console, gear lever
box(2.227, 2.545, 0.5, 0.68, 0, 1.5 / 22, 'dash'); box(2.318, 2.364, 0.68, 0.727, 0, 0.045, 'dash')
for y in range(NY):                                  # the steering wheel and column
    for z in range(NZ):
        r = math.hypot(dyof(y) / VPM + 0.273, cz(z) - 0.886)
        if 0.073 <= r <= 0.132:
            for x in range(NX):
                if inside(cx(x), 2.45, 2.5): V[x, y, z] = ID['trim']
box(2.45, 2.59, 0.864, 0.909, 5.5 / 22, 6.5 / 22, 'trim', -1)
for s in (-1, 1):                                    # the mirrors, out past the body
    box(2.59, 2.68, 0.909, 1.0, 16.5 / 22, 19.5 / 22, 'trim', s)
    box(2.636, 2.68, 0.909, 0.955, 15.5 / 22, 16.5 / 22, 'trim', s)

# ---- colour the shell
def solid(x, y, z): return 0 <= x < NX and 0 <= y < NY and 0 <= z < NZ and V[x, y, z] != 0
PIL_C = cubes(0.07); FR_C = cubes(0.025); RAIL_C = cubes(0.045)
def glass_side(x, z):
    h = cz(z)
    if 0.909 <= h < 1.227 and cx(x) >= 1.62 and x <= XF[z] - PIL_C - FR_C and not (cx(x) >= 2.59 and h < 1.0): return True
    if 0.545 <= cx(x) < 1.5 and 0.909 <= h < 1.227 and z <= top[x] - RAIL_C - FR_C: return True
    return False
G = np.array([[glass_side(x, z) for z in range(NZ)] for x in range(NX)])
def near_glass(x, z):
    for dx in (-1, 0, 1):
        for dz in (-1, 0, 1):
            if 0 <= x + dx < NX and 0 <= z + dz < NZ and G[x + dx, z + dz]: return True
    return False
def band(z):
    """the panda bands, bottom up: black, a white pinstripe, the black rub strip, white"""
    h = cz(z)
    if inside(h, 0.475, 0.5): return 'paint'
    if inside(h, 0.5, 0.545): return 'trim'
    return 'gblack' if h < 0.5 else 'paint'
def side_col(x, y, z):
    h = cz(z)
    if h >= 0.909:
        if G[x, z]: return 'glass'
        if cx(x) >= 2.27 and x >= XF[z] - (PIL_C - 1): return 'paint'      # the A-pillar
        if near_glass(x, z): return 'trim'                                 # black window frames
        return 'paint'
    if warch(x, z) == 'lip': return 'trim'
    if cx(x) >= 4.045 and inside(h, 0.59, 0.636): return 'amber'        # the corner lamps wrap round
    if cx(x) < 0.068 and 0.665 <= h < 0.82: return 'amber'              # so do the tail lamps' ends, just round the corner
    if cx(x) >= 3.77 and h < 0.545: return 'trim'                       # the bumpers wrap to the arches
    if cx(x) < 0.545 and h < 0.59: return 'paint' if h >= 0.50 else 'trim'   # the rear bumper, white
    if inside(cx(x), 1.68, 1.77) and inside(h, 0.773, 0.818): return 'trim'   # the door handle
    b = band(z)
    if b == 'paint' and h >= 0.545 and x in (col(1.613), col(2.795)): return 'seam'   # the door's shut lines
    return b
WS = (2.318, 2.864); HATCH = (0.273, 1.227)
def glass_top(x, y, z, ends):
    n = N[x, z]; d = abs(dyof(y))
    if d > n - 0.5 - cubes(0.045): return 'paint'                       # the pillars' tops
    if d > n - 0.5 - cubes(0.045) - FR_C or any(abs(cx(x) - e) < 0.03 for e in ends): return 'trim'
    return 'glass'
def hatch_top(x, y, z):
    d, h = dm(y), cz(z)
    gw = 0.61 - min(1, max(0, (h - 1.0) / 0.29)) * 0.115       # the glass's half-width, base to roof (photos, top view)
    if d > gw + 0.035: return 'paint'                          # the pillars beside it
    if d > gw or abs(cx(x) - HATCH[0]) < 0.03 or abs(cx(x) - HATCH[1]) < 0.03: return 'trim'   # its rubber frame
    return 'glass'
def front_col(x, y, z):
    d, h = dm(y), cz(z)
    if h >= 0.68: return 'paint'                                        # the hood's and lids' edge
    if h >= 0.636: return 'trim'                                        # the closed lamps' black faces
    if h >= 0.545:                                                      # corner lamps, the grille
        if h >= 0.59 and d >= 0.50: return 'amber'
        if d < 0.36:
            if FINE and z % 2: return 'trim'                            # the grille's slats
            return 'grille'
        return 'trim'
    if 0.455 <= h < 0.5 and 0.41 <= d <= 11.5 / 22: return 'clear'          # the bumper's lamps
    if 0.364 <= h < 0.5 and d < 0.27:                                   # the intake
        if FINE: return 'trim' if z % 2 else 'grille'
        if inside(h, 0.455, 0.5) or inside(h, 0.364, 0.41): return 'grille'
    if inside(h, 0.27, 0.318) and d < 0.41: return 'grille'             # the chin's slot
    return 'trim'
def rear_col(x, y, z):
    """the tail, from the 1983 GT-APEX photos (heights fitted with the plate, 330 x 165 mm)"""
    d, h, s = dm(y), cz(z), dyof(y) / VPM
    if h >= 0.84: return 'paint'                                        # the hatch's white panel
    if d < 0.165 and 0.655 <= h < 0.83: return 'plate'                # the number plate (blank)
    if h >= 0.64:                                                       # the black garnish the lamps sit in
        if d < 0.25 or not inside(h, 0.665, 0.82) or (FINE and inside(d, 0.635, 0.655)): return 'trim'
        if d >= 14.5 / 22: return 'amber'
        if inside(d, 0.44, 0.52) and h < 0.78: return 'lens'            # the reversing light (clear lens, off)
        return 'red'
    if h >= 0.62 or (d < 0.25 and h >= 0.59): return 'trim'          # the black band under the lamps, the plate's surround
    if inside(h, 0.318, 0.364) and -0.455 <= s <= -0.364: return 'chrome'   # the exhaust, right side
    if h >= 0.50: return 'paint'                                        # the white bumper
    return 'trim'                                                       # its black lower half

for x in range(NX):
    for y in range(NY):
        for z in range(NZ):
            if V[x, y, z] != 1: continue
            sx = not solid(x, y - 1, z) or not solid(x, y + 1, z)
            tp = not solid(x, y, z + 1)
            fr = not solid(x + 1, y, z)
            rr = not solid(x - 1, y, z)
            bt = not solid(x, y, z - 1)
            h = cz(z)
            def into_arch(dx):
                return (not solid(x + dx, y, z)) and dm(y) > 0.5 and warch(x + dx, z) == 'in'
            if not sx and not tp and (into_arch(1) or into_arch(-1)): V[x, y, z] = ID['well']; continue
            if WS[0] <= cx(x) < WS[1] and h >= 0.864 and (tp or fr) and not sx: c = glass_top(x, y, z, WS)
            elif HATCH[0] <= cx(x) < HATCH[1] and h >= 0.864 and (tp or rr) and not sx: c = hatch_top(x, y, z)
            elif fr and cx(x) >= 3.91 and not tp: c = front_col(x, y, z)
            elif rr and cx(x) < 0.227 and (not tp or h < 0.818): c = rear_col(x, y, z)
            elif sx: c = side_col(x, y, z)
            elif tp:
                c = band(z) if h < 0.545 else 'paint'
                if cx(x) >= 3.77 and h < 0.545: c = 'trim'                                        # the front bumper's top
                if cx(x) < 0.545 and h < 0.59: c = 'paint' if h >= 0.50 else 'trim'               # the rear one's, white
                dist = N[x, z] - 0.5 - abs(dyof(y))                                               # cubes in from the edge
                if 2.864 <= cx(x) < 4.09 and h >= 0.68 and int(dist) == cubes(0.09): c = 'seam'    # the hood's edges
                if x == col(2.87) and h >= 0.818: c = 'seam'
                if 3.82 <= cx(x) < 4.18 and int(abs(dyof(y))) == col(0.409): c = 'seam'          # the lids' shut lines
                if x == col(3.83) and 0.386 <= dm(y) and dist >= 1: c = 'seam'
            elif bt: c = 'under'
            else: c = 'paint' if h >= 0.545 else 'gblack'
            V[x, y, z] = ID[c]

# ---- the rear wiper, parked across the foot of the hatch glass
for x in range(NX):
    if not inside(cx(x), 0.31, 0.345): continue
    for y in range(NY):
        if -0.40 <= dyof(y) / VPM <= 0.22 and V[x, y, top[x]] == ID['glass']: V[x, y, top[x]] = ID['trim']

# ---- fine-grid details: the parked wipers lying along the windshield's foot
if FINE:
    for x in range(NX):
        if not WS[0] <= cx(x) < WS[1]: continue
        for y in range(NY):
            sd = dyof(y) / VPM
            if not (-0.62 <= sd <= -0.14 or 0.0 <= sd <= 0.48): continue
            for z in range(NZ):
                if V[x, y, z] == ID['glass'] and inside(cz(z), 0.932, 0.955): V[x, y, z] = ID['trim']

# ---- pop-up headlights: closed (above) and open: each lid hinges at its
# back edge and its front lifts, a wedge from the side, the lamp facing
# forward under the lid's front edge
VO = V.copy()
HZ = col(0.70)                                       # the hood's top row at the nose
for y in range(NY):
    d = dm(y)
    for x in range(NX):
        if not 3.82 <= cx(x) < 4.18: continue
        if not (0.409 <= d and abs(dyof(y)) <= N[x, HZ] - 1) or not V[x, y, HZ]: continue
        rise = 0.136 * min(1, max(0, (cx(x) - 3.84) / 0.32))
        zt = top[x] + int(math.ceil(rise * VPM - 0.05))
        for z in range(top[x] + 1, zt): VO[x, y, z] = ID['trim']    # the black housing under the lid
        if zt > top[x]: VO[x, y, zt] = ID['paint']                  # the lid, tilted up
        if cx(x) >= 4.13 and 0.455 <= d <= 0.66:
            for z in range(top[x] + 1, zt): VO[x, y, z] = ID['head']   # the lamp
OPEN = [(int(x), int(y), int(z), int(VO[x, y, z])) for x, y, z in np.argwhere(VO != V)]

# ---- wheels as cubes too (for the .vox; the 3D view draws round ones)
WV = []
for xc in WHEELS:
    for s in (-1, 1):
        wy = C + s * TRACK
        for x in range(NX):
            for z in range(NZ):
                r = math.hypot(x + 0.5 - xc, z + 0.5 - WZ) / VPM
                if r > WZ_M: continue
                for y in range(NY):
                    dd = (y + 0.5 - wy) * s / VPM
                    if abs(dd) > 0.092 or V[x, y, z]: continue
                    outer = dd > 0.07
                    c = 'tire'
                    if r < 0.177: c = 'rim' if outer else 'trim'
                    if outer and 0.064 < r < 0.15 and (int(math.degrees(math.atan2(z + 0.5 - WZ, x + 0.5 - xc)) // 30) % 2 == 0): c = 'trim'
                    WV.append((x, y, z, ID[c]))

tag = '%d' % VPM
vox = [(int(x), int(y), int(z), int(V[x, y, z])) for x, y, z in np.argwhere(V > 0)]
json.dump({'nx': NX, 'ny': NY, 'nz': NZ, 'vpm': VPM, 'c': C, 'wheels': WHEELS, 'wz': WZ, 'track': TRACK,
           'pal': {k: v[1] for k, v in PAL.items()}, 'names': {k: v[0] for k, v in PAL.items()},
           'vox': vox, 'wheelvox': WV, 'open': OPEN}, open('ae86_m%s.json' % tag, 'w'))

# ---- MagicaVoxel .vox (format 150: SIZE, XYZI, RGBA, MATL)
def chunk(cid, content, children=b''):
    return cid + struct.pack('<ii', len(content), len(children)) + content + children
def vstr(s): b = s.encode(); return struct.pack('<i', len(b)) + b
def vdict(d): return struct.pack('<i', len(d)) + b''.join(vstr(k) + vstr(v) for k, v in d.items())
rgba = b''
for i in range(1, 257):
    h = PAL.get(i, (None, '000000'))[1] if i <= 255 else '000000'
    rgba += bytes([int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255])
RGBA = chunk(b'RGBA', rgba)
MATS = b''
for i, m in ((5, {'_type': '_glass', '_weight': '0.6', '_rough': '0.1', '_ior': '0.3'}),
             (10, {'_type': '_metal', '_weight': '0.8', '_rough': '0.15', '_spec': '0.8'}),
             (16, {'_type': '_metal', '_weight': '0.6', '_rough': '0.2', '_spec': '0.7'}),
             (1, {'_type': '_metal', '_weight': '0.1', '_rough': '0.15', '_spec': '0.6'})):
    MATS += chunk(b'MATL', struct.pack('<i', i) + vdict(m))
def write_vox(path, allv):
    size = chunk(b'SIZE', struct.pack('<iii', NX, NY, NZ))
    xyzi = chunk(b'XYZI', struct.pack('<i', len(allv)) + b''.join(struct.pack('<BBBB', x, y, z, c) for x, y, z, c in allv))
    open(path, 'wb').write(b'VOX ' + struct.pack('<i', 150) + chunk(b'MAIN', b'', size + xyzi + RGBA + MATS))
if max(NX, NY, NZ) <= 256:                          # MagicaVoxel's limit per model
    write_vox('ae86_%s.vox' % tag, vox + WV)
    openv = [(int(x), int(y), int(z), int(VO[x, y, z])) for x, y, z in np.argwhere(VO > 0)]
    write_vox('ae86_%s_lights_up.vox' % tag, openv + WV)
else: print('too big for one .vox model: json only')
print('vpm', tag, 'cubes', len(vox), 'wheel cubes', len(WV), 'open changes', len(OPEN), 'grid', NX, NY, NZ)
