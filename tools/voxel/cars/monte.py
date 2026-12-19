import scipy.ndimage
# The 1983-88 Chevrolet Monte Carlo SS (the notchback coupe, not the
# Aerocoupe), built as the game's '87 SS: the car's spec, run inside the
# shared builder (build_m.py monte 66). US car, stock.
# ROUGH PHASE-1 PASS (Dec 19): the shape blocked in, waiting on the owner's
# look; the open checks are listed in docs/features/voxel-batch1.md.
# Size (the SS): 5,141 mm long (202.4 in), 1,824 wide (71.8 in), 1,394 tall
# (54.9 in), wheelbase 2,743 (108.0 in); track 1,486 front / 1,468 rear
# (58.5 / 57.8 in). Sources: ultimatespecs' Monte Carlo IV SS tables (all
# five figures and the track); ConceptCarz's 1987 Monte Carlo page (the
# wheelbase, 71.8 in wide, the SS 202.4 in long; it gives 54.4 in tall).
# Tyres P215/65R15 on 15 x 7 (both, and the game's data.js): radius 0.330 m.
# Shape: the side profile from the owner's straight side photo of a silver
# '86 SS (scratch only): hubs fitted to the wheelbase, heights scaled to the
# 1,394 mm roof (the photo reads ~3% tall), the overhangs stretched ~10% to
# the maker's length (the photo reads ~21 cm short: the ends sit inboard of
# the side); the nose, lamps, grille, tail and exhaust from his front and
# rear three-quarter photos of the same car. The cross-section and plan are
# estimates (no top or front drawing yet: flagged).
# Signature details: the SS's sloped nose with its black grille and
# recessed rectangular headlamps, the formal roof with its narrow quarter
# windows and upright C-pillars, the long flat deck with its spoiler lip,
# the black front spoiler, dual tailpipes under the rear corners.
LAYER_NAME = 'MONTE'; OPEN_NAME = 'lamps_on'
LENGTH, HEIGHT, GRID_W = 5.141, 1.394, 2.08
WHEELS_M = [1.305, 4.048]; WZ_M = 0.330; RA_M = 0.395; LIP_M = 0.03
TRACK_M = 1.477
SKX = (WHEELS_M[0] + RA_M + 0.035, WHEELS_M[1] - RA_M - 0.035)
WELL_HW = 0.60
CABIN_X = (0.30, 3.50)                       # the cabin and the closed trunk behind it, hollow
HOLLOW_X = True
LIP_MIN_H = 0.42
TIRE_HW = 0.108; TIRE_OUT = 0.085; RIM_R = 0.195; SPOKE_R = (0.07, 0.16)
EXTRA_PARTS = ['spoiler']

# the side outline (metres from the rear, up), read off the side photo
PROF = [(0.0, 0.52), (0.017, 0.536), (0.053, 0.601), (0.127, 0.693), (0.166, 0.81), (0.201, 0.91), (0.261, 0.925),
        (0.498, 0.952), (0.795, 0.98), (1.092, 1.007), (1.27, 1.025), (1.327, 1.072), (1.435, 1.216), (1.543, 1.355),
        (1.652, 1.386), (1.90, 1.393), (2.192, 1.394), (2.60, 1.393), (2.814, 1.391), (2.881, 1.368), (3.489, 1.02),
        (3.814, 1.004), (4.087, 0.988), (4.384, 0.975), (4.681, 0.949), (4.859, 0.884), (5.023, 0.81), (5.097, 0.789),
        (5.141, 0.732)]
BOT = [(0.0, 0.46), (0.04, 0.43), (0.083, 0.405), (0.172, 0.371), (0.855, 0.371), (0.95, 0.30), (1.10, 0.29),
       (4.10, 0.292), (5.141, 0.292)]
# the cross-section (half-width by height): nearly upright sides with a
# shoulder at the belt, a narrower greenhouse leaning in to a flat roof
SIDE = [(0.0, 0.82), (0.29, 0.84), (0.32, 0.885), (0.38, 0.905), (0.45, 0.912), (0.88, 0.912), (0.92, 0.905),
        (0.95, 0.885), (0.97, 0.85), (0.99, 0.81), (1.01, 0.795), (1.20, 0.755), (1.32, 0.72), (1.36, 0.70),
        (1.38, 0.66), (1.39, 0.58), (1.394, 0.40)]
PLAN_BODY = [(0.0, 0.80), (0.02, 0.85), (0.06, 0.89), (0.12, 0.912), (4.90, 0.912), (5.02, 0.90), (5.09, 0.88),
             (5.13, 0.84), (5.141, 0.78)]
GH = [(1.20, 0.77), (1.60, 0.80), (2.80, 0.80), (3.40, 0.785)]
GH0 = 0.795
_NCOL = {}
def nhalf(x, z):
    if x not in _NCOL:
        m = cx(x); sh = GH0 - lerp(GH, m); pb = lerp(PLAN_BODY, m); cap = 9.0; out = []
        for zz in range(NZ):
            h = cz(zz)
            t = 0.0 if h <= 0.96 else min(1.0, (h - 0.96) / 0.06)
            w = halfwidth(h) - sh * t
            if h >= 0.70: cap = min(cap, w); w = cap
            w = min(w, pb - (0.04 if h < 0.33 else 0.0))
            out.append(int(round(max(0.0, w) * VPM)))
        _NCOL[x] = out
    return _NCOL[x][z]

WS = (2.881, 3.489)                          # the windshield
BACK = (1.29, 1.545)                         # the rear window between the C-pillars
BACK_HW = 0.56
SPOIL = (0.20, 0.30)                         # the decklid's spoiler lip
BELT = 0.941                                 # the side glass's foot (side photo)
GL_TOP = 1.321
def door_front(h): return 3.435 - (h - 0.99) / (1.31 - 0.99) * (3.435 - 2.84)
DOOR_GLASS_R = 2.057                         # the door glass's back (the B-pillar's front)
QF = 1.962                                   # the quarter window's front
def quarter_rear(h): return 1.597 + (h - 0.96) / (GL_TOP - 0.96) * (1.679 - 1.597)
RUB = 0.53                                   # the side's crease at the bumpers' top
HEAD = (0.58, 0.70)
TAIL = (0.70, 0.86)

def round_edges():
    """the decklid's spoiler lip: a cube higher at the tail"""
    for x in range(NX):
        if SPOIL[0] <= cx(x) < SPOIL[1] and top[x] + 2 < NZ:
            for y in range(NY):
                if dm(y) < 0.80 and V[x, y, top[x]]: V[x, y, top[x] + 1] = 1
def interior():
    for x in range(NX):
        if not CABIN_X[0] <= cx(x) < CABIN_X[1]: continue
        for z in range(NZ):
            if not inside(cz(z), 0.45, 0.50): continue
            for y in range(NY):
                if V[x, y, z] and abs(dyof(y)) < N[x, z] - 1.5 and warch(x, z) != 'in' and V[x, y, z + 1:].any(): V[x, y, z] = ID['int']
    for s in (-1, 1):
        box(2.30, 2.80, 0.50, 0.66, 0.10, 0.60, 'seat', s)
        box(2.22, 2.32, 0.50, 1.18, 0.14, 0.56, 'seat', s)
    box(1.55, 1.95, 0.50, 0.66, 0.0, 0.70, 'seat')
    box(1.48, 1.58, 0.50, 1.05, 0.0, 0.70, 'seat')
    box(3.05, 3.40, 0.75, 0.98, 0.0, 0.80, 'dash')
    for y in range(NY):
        for z in range(NZ):
            r = math.hypot(sd(y) - 0.38, cz(z) - 0.92)
            if 0.11 <= r <= 0.19:
                for x in range(NX):
                    if inside(cx(x), 2.95, 3.00): V[x, y, z] = ID['trim']
    for s in (-1, 1):                         # the body-coloured mirrors at the door's front corner
        box(3.10, 3.27, 0.93, 1.02, 0.80, 0.97, 'paint', s)
        box(3.18, 3.26, 0.90, 0.93, 0.80, 0.86, 'paint', s)

def pre_colour():
    global G, G0
    G = np.array([[glass_side(x, z) for z in range(NZ)] for x in range(NX)])
    G0 = G.copy()
    r = cubes(0.04); yy, xx = np.mgrid[-r:r + 1, -r:r + 1]
    G = scipy.ndimage.binary_opening(G, structure=(xx ** 2 + yy ** 2 <= r * r + r))
def glass_side(x, z):
    m, h = cx(x), cz(z)
    if not BELT + 0.02 <= h < GL_TOP - 0.02: return False
    if DOOR_GLASS_R + 0.01 <= m < door_front(h) - 0.04: return True        # the door glass
    if quarter_rear(h) + 0.02 <= m < QF - 0.01 and h >= 0.98: return True    # the quarter window
    return False
def near_glass(x, z):
    for dx in (-1, 0, 1):
        for dz in (-1, 0, 1):
            if 0 <= x + dx < NX and 0 <= z + dz < NZ and G[x + dx, z + dz]: return True
    return False
def side_col(x, y, z):
    m, h = cx(x), cz(z)
    if h >= BELT - 0.01 and 1.45 < m < 3.50:
        if G[x, z] : return 'glass'
        if G0[x, z] or near_glass(x, z): return 'trim'
        if QF - 0.01 <= m < DOOR_GLASS_R + 0.01 and h < GL_TOP: return 'trim'   # the black B-pillar
        if m >= door_front(h) - 0.04 and h >= 0.99 and m > 3.0: return 'trim'      # the A-pillar's black trim
        return 'paint'
    if warch(x, z) == 'lip': return 'paint'
    if m >= 4.95 and inside(h, HEAD[0], HEAD[1]) and dm(y) < 0.86: return front_col(x, y, z)
    if 4.73 <= m < 4.88 and inside(h, 0.405, 0.44): return 'amber'          # the front side marker
    if 0.26 <= m < 0.45 and inside(h, 0.412, 0.452): return 'red'           # the rear side marker
    if m >= 4.50 and h < 0.38: return 'trim'                                # the black front spoiler
    if z == col(RUB): return 'seam'                                         # the crease along the side
    if inside(m, 2.03, 2.17) and inside(h, 0.82, 0.845): return 'trim'      # the door handle
    if h < BELT and h >= 0.33 and x in (col(1.989), col(3.53)): return 'seam'   # the door's shut lines
    return 'paint'
def front_col(x, y, z):
    d, h = dm(y), cz(z)
    if inside(h, HEAD[0], HEAD[1]):
        if d < 0.34:                                                        # the black grille
            return 'grille' if (z % 2 and int(d * VPM) % 3) else 'trim'
        if d < 0.86:
            if not inside(h, HEAD[0] + 0.012, HEAD[1] - 0.012) or d < 0.36 or d >= 0.84 or inside(d, 0.59, 0.61): return 'trim'
            return 'clear'                                                  # two rectangular lamps a side
    if h < 0.38: return 'trim'                                              # the black spoiler
    if inside(h, 0.44, 0.47) and 0.40 <= d < 0.75: return 'amber'          # the parking lamps in the bumper
    return 'paint'
def rear_col(x, y, z):
    d, h = dm(y), cz(z)
    if inside(h, TAIL[0], TAIL[1]):
        if d < 0.17:
            if d < 0.155 and inside(h, TAIL[0] + 0.01, TAIL[1] - 0.01): return 'plate'   # the blank plate between the lamps
            return 'trim'
        if 0.36 <= d < 0.88:
            if not inside(h, TAIL[0] + 0.012, TAIL[1] - 0.012) or d < 0.375 or d >= 0.865: return 'trim'
            if d < 0.48: return 'lens'                                     # the reversing lamps inboard
            return 'red'
    return 'paint'
def glass_top(x, y, z, ends, inset):
    n = N[x, z]; dd = abs(dyof(y))
    if dd > n - 0.5 - cubes(inset): return 'paint'
    if dd > n - 0.5 - cubes(inset) - cubes(0.025) or any(abs(cx(x) - e) < 0.03 for e in ends): return 'trim'
    return 'glass'
def surface_col(x, y, z, f):
    sx, tp, fr, rr, bt = f['sx'], f['tp'], f['fr'], f['rr'], f['bt']
    m, h = cx(x), cz(z)
    if 3.10 <= m < 3.27 and 0.90 <= h < 1.02 and dm(y) > 0.79: return 'paint'      # the mirrors
    if WS[0] <= m < WS[1] and h >= 1.0 and (tp or fr) and not sx: return glass_top(x, y, z, WS, 0.03)
    if BACK[0] <= m < BACK[1] and h >= 1.03 and (tp or rr) and not sx:
        return glass_top(x, y, z, BACK, 0.03) if dm(y) < BACK_HW else 'paint'
    if fr and m >= 4.95 and not tp: return front_col(x, y, z)
    if rr and m < 0.22 and not tp: return rear_col(x, y, z)
    if sx: return side_col(x, y, z)
    if tp:
        if WS[1] <= m < WS[1] + 0.05: return 'trim'                         # the cowl
        if m >= 4.80 and inside(h, HEAD[0], HEAD[1] + 0.2) and dm(y) < 0.86 and h < 0.90: return front_col(x, y, z)
        if 3.55 <= m < 5.05 and int(abs(dyof(y))) == col(0.74): return 'seam'    # the hood's shut lines
        if 0.25 <= m < 1.25 and int(abs(dyof(y))) == col(0.76): return 'seam'    # the decklid's
        return 'paint'
    if bt: return 'under'
    return 'paint'
def details():
    for s in (-1, 1):                         # the dual tailpipes under the rear corners (side and rear 3/4 photos)
        for x in range(NX):
            if not inside(cx(x), 0.10, 0.44): continue
            for y in range(NY):
                if not 0.60 <= s * sd(y) <= 0.66: continue
                for z in range(NZ):
                    if inside(cz(z), 0.33, 0.38) and not V[x, y, z]: V[x, y, z] = ID['chrome']
def open_state():
    VO = V.copy()
    for x, y, z in np.argwhere(V == ID['clear']):
        if cx(x) >= 4.95 and HEAD[0] <= cz(z) < HEAD[1]: VO[x, y, z] = ID['head']
    return VO

def part_of(x, y, z, c):
    h, d, m = cz(z), dm(y), cx(x)
    out = N[x, z] - 0.5 - abs(dyof(y))
    if c == 'chrome': return 'tips'
    if SPOIL[0] <= m < SPOIL[1] and z > top[x]: return 'spoiler'
    if 3.10 <= m < 3.27 and 0.90 <= h < 1.02 and d > 0.79: return 'mirrors'
    if m >= 4.95 and HEAD[0] <= h < HEAD[1] and 0.34 <= d < 0.86 and c in ('clear', 'head', 'trim'): return 'lights_f'
    if m < 0.22 and TAIL[0] <= h < TAIL[1] and d >= 0.36 and c in ('red', 'lens', 'trim'): return 'lights_r'
    if c in ('well', 'int', 'seat', 'dash', 'glass'): return 'body'
    if h < 0.56 and m >= 4.55: return 'bumper_f'
    if h < 0.60 and m < 0.20: return 'bumper_r'
    if SKX[0] <= m < SKX[1] and h < 0.40 and out < cubes(0.05): return 'skirts'
    if 3.55 <= m < 5.05 and z >= top[x] - (cubes(0.045) - 1) and abs(dyof(y)) < col(0.74): return 'hood'
    return 'body'
def mounts():
    return {
        'spoiler':     {'at': [0.25, 0, round(surf(0.25), 3)], 'faces': 'up', 'on': 'spoiler'},
        'roof_scoop':  {'at': [2.20, 0, round(surf(2.20), 3)], 'faces': 'up', 'on': 'body'},
        'hood_scoop':  {'at': [4.10, 0, round(surf(4.10), 3)], 'faces': 'up', 'on': 'hood'},
        'tips':        {'at': [0.10, -0.63, 0.355], 'faces': 'back', 'on': 'bumper_r', 'pair': True},
        'mirror_l':    {'at': [3.18, 0.88, 0.97], 'faces': 'left', 'on': 'body'},
        'mirror_r':    {'at': [3.18, -0.88, 0.97], 'faces': 'right', 'on': 'body'},
        'plate_r':     {'at': [0.15, 0, 0.78], 'faces': 'back', 'on': 'body'},
        'hitch':       {'at': [0.05, 0, 0.42], 'faces': 'back', 'on': 'bumper_r'},
        'wheelie_bar': {'at': [0.85, 0, 0.37], 'faces': 'back', 'on': 'body'},
        'chute':       {'at': [0.0, 0, 0.55], 'faces': 'back', 'on': 'bumper_r'},
    }

WHEEL_VIEW = {'rim_r': 0.195, 'width': 0.215, 'style': 'slots5'}        # P215/65R15 on 15 x 7
HEADS = [[5.10, 0.60, 0.64], [5.10, -0.60, 0.64]]
PAGE = {
    'title': 'Voxel Monte Carlo SS (rough)',
    'search': 'A spinnable 3D voxel model of a mid-1980s American personal-luxury coupe with a sloped nose and a formal roof, built from small cubes like 3D pixel art, on a showroom turntable, with paints, night lights and a phone performance test.',
    'sub': "The 1983-88 SS built from cubes, 66 to the metre, stock. A rough first pass. Drag to turn it, pinch to zoom. Night turns the lamps on.",
    'night': 'Night, lamps on',
    'paints': [['Silver', '#b9bcc0'], ['Black', '#151518'], ['White', '#f0f0ec'], ['Maroon', '#5c1820'],
               ['Dark blue', '#1e2847'], ['Bright red', '#b5161b']],
    'facts': [['66', 'cubes per metre (a cube is 1.5 cm)'], ['5,141 x 1,824 x 1,394 mm', 'the real car (Chevrolet)'],
              ['about 1,109,000', 'cubes in the body'], ['about 22,900', 'triangles once flat faces merge']],
    'notes': ['A rough first pass: shaped from the maker\'s figures and photos of a real 1986 SS, with its sloped nose, black grille, formal roof, decklid spoiler and dual tailpipes. Stock, no badges or stripes, a blank rear plate and no front plate.',
              'Parts shows how the car is cut for swappable parts later (the stock car is kit 0); the spoiler lip is its own part, and bolt-ons go on the pink mount points. Nothing here is in the game.'],
}
