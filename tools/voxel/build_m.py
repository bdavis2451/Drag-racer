# The shared voxel car builder: one set of rules in metres builds any car at
# any cube size (66 cubes per metre for every car now).
#   python3 build_m.py <car> 66        (reads cars/<car>.py)
# The car's spec (tools/voxel/cars/<car>.py) holds its numbers (size, wheels,
# profile, cross-section, glass, lamps, bands, parts cuts, mount points) and
# its rules as hooks; it runs inside this builder's namespace, so its
# functions use the grid helpers below (cx, cz, dm, inside, box ...) and the
# grids (V, N, top, bot ...) directly. Stages, in order (a spec may replace
# any hook; the defaults are generic):
#   setup()        the grid size NX, NY, NZ (default: LENGTH, GRID_W, HEIGHT)
#   outline()      the side outline: top[x], bot[x] in cubes (default: PROF, BOT)
#   nhalf(x, z)    the body's half-width in cubes (default: SIDE by height,
#                  PLAN by length)
#   round_edges()  optional rounding of the top edges
#   the arches (WHEELS_M, WZ_M, RA_M, LIP_M, FLARE_M, LIP_MIN_H), the hollow
#   cabin (CABIN_X, CABIN_Z0), interior(), the shell's colours
#   (surface_col(x, y, z, f): f has sx, tp, fr, rr, bt), details(),
#   open_state() (lamps up / special lamps on), part_of(x, y, z, c), mounts()
# grid: x along the car from the rear, y across (car's right = low y), z up.
import sys, os, json, math, struct, numpy as np

CAR = sys.argv[1]
VPM = float(sys.argv[2]) if len(sys.argv) > 2 else 66.0
FINE = VPM >= 40                       # details only a fine grid can show
HERE = os.path.dirname(os.path.abspath(__file__))

def cx(x): return (x + 0.5) / VPM                   # metres from the rear
def cz(z): return (z + 0.5) / VPM                   # metres up
def dyof(y): return y + 0.5 - C                     # cubes from the middle
def dm(y): return abs(dyof(y)) / VPM                # metres from the middle
def sd(y): return dyof(y) / VPM                     # metres from the middle, left +
def cubes(m, least=1): return max(least, int(round(m * VPM)))
def col(m): return int(m * VPM)                     # the cube row/column holding a point
def inside(v, lo, hi):
    """a centre in [lo, hi), or the one cube a thin band would otherwise miss"""
    return lo <= v < hi or ((hi - lo) * VPM < 1 and int(v * VPM) == int((lo + hi) / 2 * VPM))
def lerp(T, v):
    """a piecewise-linear table [(key, value), ...] read at v (held flat past its ends)"""
    if v <= T[0][0]: return T[0][1]
    for (a, ha), (b, hb) in zip(T, T[1:]):
        if a <= v <= b: return ha if b == a else ha + (hb - ha) * (v - a) / (b - a)
    return T[-1][1]

# the shared palette (a spec may add colours with EXTRA_PAL, ids from 22 up)
PAL = {  # index: (name, hex)
    1: ('paint', 'f3f2ed'), 2: ('seam', 'b9b8b3'), 3: ('gblack', '141416'), 4: ('trim', '1c1c1f'),
    5: ('glass', '1b2430'), 6: ('red', 'b3121a'), 7: ('smoked', '3c0f13'), 8: ('amber', 'e38a1a'),
    9: ('clear', 'd9dee2'), 10: ('chrome', 'c4c7cc'), 11: ('well', '0d0d0f'), 12: ('under', '111113'),
    13: ('int', '303036'), 14: ('seat', '55555e'), 15: ('tire', '19191b'), 16: ('rim', 'c9ccd1'),
    17: ('grille', '3d4047'), 18: ('dash', '1f1f23'), 19: ('head', 'fff1cf'), 20: ('plate', 'e9e9e4'), 21: ('lens', '8f959b')}
PARTS = ['body', 'bumper_f', 'bumper_r', 'skirts', 'hood', 'lights_f', 'lights_r', 'mirrors', 'tips']
PID = {n: i for i, n in enumerate(PARTS)}

# ---- defaults a spec may override
LIP_MIN_H = 0.41          # the arch lips only above this height
FLARE_M = 0.025           # the arch lips stand out 2-3 cm
CABIN_Z0 = 0.5            # the hollow cabin's floor
HOLLOW_X = False          # hollow a cell only if the slices 1 and 2 before and after are solid there too
TIRE_HW = 0.092           # the cube wheels: tyre half-width, the rim's outer face from the
TIRE_OUT = 0.07           # middle, rim radius, the spokes' band
RIM_R = 0.177
SPOKE_R = (0.064, 0.15)
WHEEL_VIEW = None         # the viewer's round wheels: {'rim_r', 'width', 'style'}
HEADS = None              # headlamp beams for the viewer at night: [[m_from_rear, left_m, up_m], ...]
EXTRA_PAL = {}
EXTRA_PARTS = []          # a car's own stock parts beyond the shared nine (e.g. a factory wing: 'spoiler')
def setup():
    global NX, NY, NZ
    NX, NZ, NY = int(round(LENGTH * VPM)), int(round(HEIGHT * VPM)) + 1, int(round(GRID_W * VPM))
def outline():
    t = np.array([max(-1, int(round(lerp(PROF, cx(x)) * VPM)) - 1) for x in range(NX)])
    b = np.array([col(lerp(BOT, cx(x))) for x in range(NX)])
    return t, b
def halfwidth(h):
    """the body's half-width in metres at a height (the cross-section, SIDE)"""
    for (a, wa), (b, wb) in zip(SIDE, SIDE[1:]):
        if h <= b: return wa + (wb - wa) * (h - a) / (b - a)
    return SIDE[-1][1]
def nhalf(x, z):
    """half-width in cubes: the cross-section, cut by the top view (PLAN: half-width by length at each height band)"""
    h = cz(z); w = halfwidth(h)
    for (h0, h1, T) in PLAN:
        if h0 <= h < h1: w = min(w, lerp(T, cx(x)))
    return int(round(w * VPM))
def round_edges(): pass
def interior(): pass
def pre_colour(): pass
def details(): pass
def open_state(): return V.copy()
def mounts(): return {}

def box(x0, x1, z0, z1, d0, d1, c, side_=0, also_paint=True):
    """fill metres [x0,x1) x [z0,z1) at |d| (or signed d) in [d0,d1]"""
    for x in range(NX):
        if not inside(cx(x), x0, x1): continue
        for z in range(NZ):
            if not inside(cz(z), z0, z1): continue
            for y in range(NY):
                d = (dyof(y) / VPM) * side_ if side_ else dm(y)
                if d0 <= d <= d1: V[x, y, z] = ID[c]
def solid(x, y, z): return 0 <= x < NX and 0 <= y < NY and 0 <= z < NZ and V[x, y, z] != 0
def surf(m): return (top[min(NX - 1, int(m * VPM))] + 1) / VPM         # the top surface's height at a length

# ---- the car's spec
SPEC = os.path.join(HERE, 'cars', CAR + '.py')
exec(compile(open(SPEC).read(), SPEC, 'exec'))
PAL.update(EXTRA_PAL)
PARTS = PARTS + [p for p in EXTRA_PARTS if p not in PARTS]; PID = {n: i for i, n in enumerate(PARTS)}
ID = {v[0]: k for k, v in PAL.items()}

setup()
C = NY / 2.0
WHEELS = [w * VPM for w in WHEELS_M]; WZ = WZ_M * VPM
TRACK = TRACK_M * VPM / 2

# ---- the side outline
top, bot = outline()
XF = [max([xx for xx in range(NX) if bot[xx] <= z <= top[xx]] or [0]) for z in range(NZ)]
XR = [min([xx for xx in range(NX) if bot[xx] <= z <= top[xx]] or [0]) for z in range(NZ)]

V = np.zeros((NX, NY, NZ), dtype=np.uint8)
N = np.zeros((NX, NZ), dtype=int)
for x in range(NX):
    for z in range(bot[x], top[x] + 1):
        n = nhalf(x, z); N[x, z] = n
        for y in range(NY):
            if abs(dyof(y)) <= n - 0.5: V[x, y, z] = 1
round_edges()

# ---- the arches: lips stand out (FLARE_M), cut outside, a dark tub inside
def warch(x, z):
    for xc in WHEELS:
        d = math.hypot(x + 0.5 - xc, z + 0.5 - WZ) / VPM
        if d < RA_M: return 'in'
        if d < RA_M + LIP_M and cz(z) >= LIP_MIN_H: return 'lip'
    return None
FLARE = int(round(FLARE_M * VPM - 0.1))
for x in range(NX):
    for z in range(NZ):
        if FLARE and warch(x, z) == 'lip' and bot[x] <= z <= top[x]:
            for y in range(NY):
                if N[x, z] - 0.5 < abs(dyof(y)) <= N[x, z] - 0.5 + FLARE: V[x, y, z] = 1
            N[x, z] += FLARE
for x in range(NX):
    for z in range(NZ):
        if warch(x, z) != 'in': continue
        for y in range(NY):
            if V[x, y, z]: V[x, y, z] = 0 if dm(y) > WELL_HW else ID['well']

# ---- the cabin: hollow behind the glass, a shell two cubes thick from every
# open face (across and up: where a layer is much narrower than the one
# below, as at the roof's edge, the one below keeps its top too)
def deep2(A):
    """cells of a 2-D slice (across, up) with solid cells 1 and 2 away on all four sides"""
    D = A.copy()
    for k in (1, 2):
        for ax_, s_ in ((0, 1), (0, -1), (1, 1), (1, -1)):
            Sh = np.zeros_like(A)
            if ax_ == 0:
                if s_ > 0: Sh[k:, :] = A[:-k, :]
                else: Sh[:-k, :] = A[k:, :]
            else:
                if s_ > 0: Sh[:, k:] = A[:, :-k]
                else: Sh[:, :-k] = A[:, k:]
            D &= Sh
    return D
V0 = V.copy() if HOLLOW_X else None
for x in range(NX):
    if not CABIN_X[0] <= cx(x) < CABIN_X[1]: continue
    Dp = deep2(V[x] > 0)
    for z in range(col(CABIN_Z0), top[x]):
        if warch(x, z) == 'in': continue
        for y in range(NY):
            if V[x, y, z] == 1 and Dp[y, z]:
                if HOLLOW_X and not all(0 <= x + k < NX and V0[x + k, y, z] for k in (-2, -1, 1, 2)): continue
                V[x, y, z] = 0
interior()

# ---- colour the shell
pre_colour()
for x in range(NX):
    for y in range(NY):
        for z in range(NZ):
            if V[x, y, z] != 1: continue
            f = dict(sx=not solid(x, y - 1, z) or not solid(x, y + 1, z), tp=not solid(x, y, z + 1),
                     fr=not solid(x + 1, y, z), rr=not solid(x - 1, y, z), bt=not solid(x, y, z - 1))
            def into_arch(dx):
                return (not solid(x + dx, y, z)) and dm(y) > WELL_HW and warch(x + dx, z) == 'in'
            if not f['sx'] and not f['tp'] and (into_arch(1) or into_arch(-1)): V[x, y, z] = ID['well']; continue
            V[x, y, z] = ID[surface_col(x, y, z, f)]
details()
VO = open_state()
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
                    if abs(dd) > TIRE_HW or V[x, y, z]: continue
                    outer = dd > TIRE_OUT
                    c = 'tire'
                    if r < RIM_R: c = 'rim' if outer else 'trim'
                    if outer and SPOKE_R[0] < r < SPOKE_R[1] and (int(math.degrees(math.atan2(z + 0.5 - WZ, x + 0.5 - xc)) // 30) % 2 == 0): c = 'trim'
                    WV.append((x, y, z, ID[c]))

# ---- the parts: every cube filed under the part it belongs to, cut along the
# real car's seams (part_of in the spec), so a body kit, a hood or a light
# style can replace a part later (the stock car is "kit 0", as in NFSU2).
# Bolt-ons go on mount points. The car looks the same either way.
SK = (WHEELS_M[0] + RA_M + LIP_M, WHEELS_M[1] - RA_M - LIP_M)       # the sill between the arches
P = np.zeros((NX, NY, NZ), dtype=np.uint8)
for x, y, z in np.argwhere(VO > 0):
    P[x, y, z] = PID[part_of(x, y, z, PAL[int(VO[x, y, z])][0])]
for x, y, z in np.argwhere((V > 0) & (VO == 0)):                       # cubes that only exist with the lights down
    P[x, y, z] = PID[part_of(x, y, z, PAL[int(V[x, y, z])][0])]
# mount points for bolt-ons: where each sits (metres from the rear, across
# (left +), up), the way it faces, and the part it's fixed to
MOUNTS = mounts()
tag = '%d' % VPM
vox = [(int(x), int(y), int(z), int(V[x, y, z])) for x, y, z in np.argwhere(V > 0)]
part = [int(P[x, y, z]) for x, y, z, c in vox]
out = {'nx': NX, 'ny': NY, 'nz': NZ, 'vpm': VPM, 'c': C, 'wheels': WHEELS, 'wz': WZ, 'track': TRACK,
       'pal': {k: v[1] for k, v in PAL.items()}, 'names': {k: v[0] for k, v in PAL.items()},
       'vox': vox, 'wheelvox': WV, 'open': OPEN, 'parts': PARTS, 'part': part,
       'openpart': [int(P[x, y, z]) for x, y, z, c in OPEN], 'mounts': MOUNTS, 'arch_r': round(RA_M + LIP_M, 4)}
if WHEEL_VIEW: out['wheel'] = WHEEL_VIEW
if HEADS: out['heads'] = HEADS
json.dump(out, open('%s_m%s.json' % (CAR, tag), 'w'))
print('parts', {n: int((P[V > 0] == i).sum()) for i, n in enumerate(PARTS)})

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
def write_vox(path, groups):
    """a MagicaVoxel scene, one model per part (named), placed so they fit
    together; a part longer than 256 cubes (the 66's body) is cut in pieces"""
    models = []
    for name, cubes_ in groups:
        if not cubes_: continue
        a = np.array(cubes_)
        lo, hi = a[:, :3].min(0), a[:, :3].max(0)
        n = int(math.ceil((hi[0] - lo[0] + 1) / 256.0))
        for k in range(n):
            x0 = lo[0] + k * ((hi[0] - lo[0] + 1 + n - 1) // n)
            x1 = lo[0] + (k + 1) * ((hi[0] - lo[0] + 1 + n - 1) // n)
            sub = a[(a[:, 0] >= x0) & (a[:, 0] < x1)]
            if not len(sub): continue
            l, h_ = sub[:, :3].min(0), sub[:, :3].max(0)
            models.append((name + ('_%d' % (k + 1) if n > 1 else ''), l, h_ - l + 1, sub))
    body = b''
    for name, l, sz, sub in models:
        body += chunk(b'SIZE', struct.pack('<iii', *[int(v) for v in sz]))
        body += chunk(b'XYZI', struct.pack('<i', len(sub)) + b''.join(
            struct.pack('<BBBB', int(x - l[0]), int(y - l[1]), int(z - l[2]), int(c)) for x, y, z, c in sub))
    body += chunk(b'nTRN', struct.pack('<i', 0) + vdict({}) + struct.pack('<iiii', 1, -1, -1, 1) + vdict({}))
    body += chunk(b'nGRP', struct.pack('<i', 1) + vdict({}) + struct.pack('<i', len(models)) +
                  b''.join(struct.pack('<i', 2 + 2 * i) for i in range(len(models))))
    for i, (name, l, sz, sub) in enumerate(models):
        t = [int(l[0] + sz[0] // 2 - NX // 2), int(l[1] + sz[1] // 2 - NY // 2), int(l[2] + sz[2] // 2)]
        body += chunk(b'nTRN', struct.pack('<i', 2 + 2 * i) + vdict({'_name': name}) + struct.pack('<iiii', 3 + 2 * i, -1, 0, 1)
                      + vdict({'_t': '%d %d %d' % tuple(t)}))
        body += chunk(b'nSHP', struct.pack('<i', 3 + 2 * i) + vdict({}) + struct.pack('<ii', 1, i) + vdict({}))
    body += chunk(b'LAYR', struct.pack('<i', 0) + vdict({'_name': LAYER_NAME}) + struct.pack('<i', -1))   # the one layer
    open(path, 'wb').write(b'VOX ' + struct.pack('<i', 150) + chunk(b'MAIN', b'', body + RGBA + MATS))
    return [m[0] for m in models]
def by_part(grid):
    return [(n, [(int(x), int(y), int(z), int(grid[x, y, z])) for x, y, z in np.argwhere((grid > 0) & (P == i))])
            for i, n in enumerate(PARTS)] + [('wheels', WV)]
names_ = write_vox('%s_%s.vox' % (CAR, tag), by_part(V))
if OPEN: write_vox('%s_%s_%s.vox' % (CAR, tag, OPEN_NAME), by_part(VO))
print('vox models', names_)
print('vpm', tag, 'cubes', len(vox), 'wheel cubes', len(WV), 'open changes', len(OPEN), 'grid', NX, NY, NZ)
