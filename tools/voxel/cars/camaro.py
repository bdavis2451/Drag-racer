import scipy.ndimage
# The 1998-2002 Camaro Z28 coupe (solid roof, no T-tops), built as the game's
# '98 Z28: the car's spec, run inside the shared builder (build_m.py camaro 66).
# US car, stock. ROUGH PHASE-1 PASS (Dec 19): the shape blocked in, waiting
# on the owner's look; the open checks are listed in docs/features/voxel-batch1.md.
# Size (the 1998-2002 coupe): 4,915 mm long (193.5 in), 1,882 wide (74.1 in),
# 1,300 tall (51.2 in), wheelbase 2,568 (101.1 in); track 1,542 front and
# rear (60.7 in). Sources: Wikipedia's Chevrolet Camaro (fourth generation)
# infobox (length, width, the coupe's height, wheelbase); auto-data.net's
# 1998 Z28 coupe table (track; it gives 1,303 tall); cars.com's 1998 Z28
# coupe table (P235/55R16 on 16 x 8 in). Tyre radius 0.332 m.
# Shape: the side profile from a straight side photo of a '98-02 coupe (wheel
# hubs fitted to the wheelbase, heights scaled to the 1,300 mm roof; the ends
# stretched to the maker's length: the camera stood ~6.6 m off, so the round
# nose and tail read ~30 cm short); the cross-section and plan from a 2002
# four-view drawing (outline only: it is an SS with a scoop and stripes, at
# small size) at the maker's width; the lamps, intake, spoiler and glass from
# the side photo and three-quarter photos of black '98-02 Z28s (aftermarket
# wheels and exhaust on both; the photos stay out of the repo).
# Signature details: the pointed "catfish" nose with its big teardrop
# headlamps and wide low intake, the very raked windshield, the huge
# hatch glass between high rear quarters, the full-width spoiler, the
# three-colour tail lamps.
# Not yet checked (stated in the report): the stock exhaust's outlets (left
# out until a photo shows them), the stock 16 in wheel's exact design (drawn
# as a plain five-spoke), the front and rear views (no straight photos yet).
LAYER_NAME = 'CAMARO'; OPEN_NAME = 'lamps_on'
LENGTH, HEIGHT, GRID_W = 4.915, 1.300, 2.08
WHEELS_M = [1.188, 3.756]; WZ_M = 0.332; RA_M = 0.395; LIP_M = 0.02
TRACK_M = 1.542
SKX = (WHEELS_M[0] + RA_M + 0.035, WHEELS_M[1] - RA_M - 0.035)
WELL_HW = 0.62
CABIN_X = (0.50, 3.25)
HOLLOW_X = True
LIP_MIN_H = 0.40
TIRE_HW = 0.117; TIRE_OUT = 0.095; RIM_R = 0.203; SPOKE_R = (0.07, 0.17)
EXTRA_PARTS = ['spoiler']

# the side outline (metres from the rear, up), read off the side photo
PROF = [(0.0, 0.56), (0.01, 0.62), (0.03, 0.665), (0.07, 0.695), (0.115, 0.71), (0.125, 0.74), (0.135, 0.84),
        (0.15, 0.93), (0.165, 0.985), (0.185, 1.005), (0.30, 1.01), (0.86, 1.045), (0.92, 1.062), (1.00, 1.097),
        (1.12, 1.135), (1.25, 1.18), (1.37, 1.216), (1.45, 1.24), (1.53, 1.268), (1.62, 1.285), (1.78, 1.30),
        (2.05, 1.298), (2.30, 1.282), (2.56, 1.268), (2.64, 1.25), (2.75, 1.205), (2.90, 1.14), (3.05, 1.075),
        (3.20, 1.01), (3.30, 0.955), (3.40, 0.932), (3.55, 0.915), (3.75, 0.892), (4.00, 0.861), (4.18, 0.828),
        (4.33, 0.80), (4.48, 0.772), (4.56, 0.745), (4.64, 0.705), (4.72, 0.665), (4.79, 0.625), (4.84, 0.575),
        (4.88, 0.525), (4.905, 0.475), (4.915, 0.43)]
BOT = [(0.0, 0.52), (0.02, 0.45), (0.05, 0.405), (0.13, 0.385), (0.39, 0.35), (0.76, 0.33), (0.80, 0.30),
       (0.84, 0.245), (4.30, 0.245), (4.60, 0.255), (4.78, 0.27), (4.86, 0.29), (4.90, 0.33), (4.915, 0.38)]
# the cross-section (half-width by height) at the doors: the sides tuck hard
# under the rocker, stand nearly upright through the bumper band, roll in at
# the shoulder, then the greenhouse leans in steeply to a crowned roof
SIDE = [(0.0, 0.80), (0.245, 0.82), (0.28, 0.87), (0.34, 0.91), (0.42, 0.935), (0.50, 0.941), (0.72, 0.941),
        (0.80, 0.932), (0.86, 0.912), (0.90, 0.885), (0.94, 0.845), (0.97, 0.80), (1.00, 0.775), (1.10, 0.735),
        (1.20, 0.685), (1.24, 0.655), (1.265, 0.62), (1.28, 0.58), (1.29, 0.52), (1.297, 0.42), (1.30, 0.30)]
# the body's plan (half-width by length, top view): the pointed nose, the
# rounded tail; the greenhouse's half-width at its foot (GH), narrowing to
# the windshield's base and at the tail
PLAN_BODY = [(0.0, 0.32), (0.02, 0.54), (0.05, 0.665), (0.10, 0.76), (0.18, 0.83), (0.30, 0.875), (0.48, 0.91),
             (0.75, 0.935), (1.00, 0.941), (3.60, 0.941), (4.00, 0.92), (4.25, 0.88), (4.42, 0.84), (4.58, 0.77),
             (4.70, 0.68), (4.78, 0.58), (4.85, 0.44), (4.89, 0.30), (4.915, 0.12)]
GH = [(0.0, 0.72), (0.50, 0.75), (0.86, 0.76), (1.20, 0.775), (1.70, 0.78), (2.50, 0.78), (3.00, 0.775), (3.40, 0.72)]
GH0 = 0.775
_NCOL = {}
def nhalf(x, z):
    """the section, its greenhouse moved in to the plan's GH (fading in from the
    shoulder), never wider above 0.70 m than the layer below, cut by the plan"""
    if x not in _NCOL:
        m = cx(x); sh = GH0 - lerp(GH, m); pb = lerp(PLAN_BODY, m); cap = 9.0; out = []
        for zz in range(NZ):
            h = cz(zz)
            t = 0.0 if h <= 0.90 else min(1.0, (h - 0.90) / 0.10)
            w = halfwidth(h) - sh * t
            if h >= 0.70: cap = min(cap, w); w = cap
            if h >= 0.71 and m < 0.9: w = min(w, lerp(PLAN_BODY, max(0.0, m - TAIL_X)))   # the tail panel stands forward of the bumper: its corners round too
            w = min(w, pb - (0.05 if h < 0.30 else 0.0))
            out.append(int(round(max(0.0, w) * VPM)))
        _NCOL[x] = out
    return _NCOL[x][z]

TAIL_X = 0.12                                # the tail panel's face, ahead of the bumper's back (side photo)
DECK = (0.42, 0.86)                          # the hatch's flat tail between the glass and the spoiler
DECK_HW = 0.60
SPOIL = (0.15, 0.42)                         # the full-width spoiler over the tail
SPOIL_T = 0.035
def spoil_top(m): return 1.035 + 0.02 * max(0.0, (0.25 - m) / 0.10)   # its ends flick up at the tail (side photo)
def round_edges():
    """the hatch's tail sits lower between the high rear quarters (rear three-quarter photo)"""
    for x in range(NX):
        m = cx(x)
        if not SPOIL[0] <= m < DECK[1]: continue
        for y in range(NY):
            if dm(y) < DECK_HW:
                for z in range(col(0.985), NZ): V[x, y, z] = 0
        top[x] = max(top[x], 0)

WS = (2.58, 3.30)                            # the windshield (side photo: its foot at m 3.30, the roof at 2.58)
def ws_end(d): return WS[1] + 0.04 * max(0.0, 1.0 - (d / 0.62) ** 2)
HATCH = (0.86, 1.60)                         # the hatch glass
BELT = [(0.86, 1.04), (1.68, 0.955), (2.99, 0.896), (3.30, 0.90)]   # the side glass's foot (rises rearward)
GL_TOP = 1.268
def belt(m): return lerp(BELT, m)
def door_rear(h): return 1.68 + (h - 0.955) / 0.30 * 0.16
def door_front(h): return 2.99 - (h - belt(2.99)) / (GL_TOP - belt(2.99)) * 0.45
def hatch_front(h): return 1.66 - (h - 0.955) / 0.30 * 0.06
def crease(m):
    """the side's character line, rising rearward (side photo)"""
    return lerp([(0.0, 0.70), (0.80, 0.70), (1.70, 0.625), (3.20, 0.56), (4.70, 0.54)], m)

def interior():
    """the floor, the small rear seats, left-hand-drive buckets, the dash and wheel, the mirrors"""
    for x in range(NX):
        if not CABIN_X[0] <= cx(x) < CABIN_X[1]: continue
        for z in range(NZ):
            if not inside(cz(z), 0.45, 0.50): continue
            for y in range(NY):
                if V[x, y, z] and abs(dyof(y)) < N[x, z] - 1.5 and warch(x, z) != 'in' and V[x, y, z + 1:].any(): V[x, y, z] = ID['int']   # never where the arch leaves it open above
    for s in (-1, 1):
        box(1.95, 2.40, 0.48, 0.62, 0.12, 0.55, 'seat', s)
        box(1.86, 1.96, 0.48, 1.08, 0.16, 0.52, 'seat', s)
        box(1.86, 1.94, 1.08, 1.16, 0.26, 0.42, 'seat', s)
    box(1.35, 1.65, 0.50, 0.64, 0.0, 0.58, 'seat')
    box(1.28, 1.36, 0.50, 0.92, 0.0, 0.58, 'seat')
    box(2.70, 3.10, 0.70, 0.90, 0.0, 0.78, 'dash')
    box(2.25, 2.75, 0.48, 0.70, 0.0, 0.10, 'dash')
    for y in range(NY):
        for z in range(NZ):
            r = math.hypot(sd(y) - 0.38, cz(z) - 0.86)
            if 0.10 <= r <= 0.18:
                for x in range(NX):
                    if inside(cx(x), 2.58, 2.63): V[x, y, z] = ID['trim']
    for s in (-1, 1):                         # the body-coloured mirrors at the door glass's front corner
        box(2.86, 3.06, 0.90, 1.00, 0.80, 0.955, 'paint', s)
        box(2.94, 3.04, 0.86, 0.90, 0.80, 0.86, 'paint', s)
    # the spoiler: a blade across the tail on the quarters, its ends flicked up
    for x in range(NX):
        m = cx(x)
        if not SPOIL[0] <= m < SPOIL[1]: continue
        zt = spoil_top(m)
        for y in range(NY):
            d = dm(y)
            if d > N[x, col(0.98)] / VPM - 0.01: continue
            for z in range(NZ):
                h = cz(z)
                if zt - SPOIL_T <= h < zt: V[x, y, z] = 1
                elif d >= DECK_HW and h < zt and z > col(0.97): V[x, y, z] = 1   # its feet on the quarters

def pre_colour():
    global G, G0, PIL_C, FR_C
    PIL_C = cubes(0.05); FR_C = cubes(0.022)
    G = np.array([[glass_side(x, z) for z in range(NZ)] for x in range(NX)])
    G0 = G.copy()
    r = cubes(0.06); yy, xx = np.mgrid[-r:r + 1, -r:r + 1]
    G = scipy.ndimage.binary_opening(G, structure=(xx ** 2 + yy ** 2 <= r * r + r))
def glass_side(x, z):
    m, h = cx(x), cz(z)
    if not belt(m) <= h < GL_TOP: return False
    if door_rear(h) + 0.02 <= m < door_front(h) - 0.03: return True           # the frameless door glass
    if HATCH[0] + 0.03 <= m < hatch_front(h) - 0.02: return True              # the hatch glass wrapping down the side
    return False
def near_glass(x, z):
    for dx in (-1, 0, 1):
        for dz in (-1, 0, 1):
            if 0 <= x + dx < NX and 0 <= z + dz < NZ and G[x + dx, z + dz]: return True
    return False
HEAD = (0.595, 0.73)                         # the headlamps' band (side photo)
TURN = (0.468, 0.516)                        # the amber turn lamps in the bumper's corners
TAIL = (0.73, 0.89)                          # the tail lamps (rear drawing and the rear 3/4 photo)
def head_in(m, d, h):
    """the teardrop headlamp: its outer end low and swept back round the corner (side and 3/4 photos)"""
    if not inside(h, HEAD[0], HEAD[1]): return False
    t = (h - HEAD[0]) / (HEAD[1] - HEAD[0])
    return 0.36 + 0.06 * t <= d <= 0.86 - 0.10 * t and m >= 4.58 + 0.03 * t
def side_col(x, y, z):
    m, h = cx(x), cz(z)
    if h >= 0.88 and 0.8 < m < 3.35 and h >= belt(m) - 0.01:
        if G[x, z]: return 'glass'
        if G0[x, z]: return 'trim'
        if near_glass(x, z): return 'trim'
        if m >= door_front(h) - 0.06 and m > 2.5: return 'trim'               # the black A-pillar
        return 'paint'
    if warch(x, z) == 'lip': return 'paint'
    if m >= 4.55 and head_in(m, dm(y), h): return front_col(x, y, z)
    if 4.59 <= m < 4.82 and inside(h, TURN[0], TURN[1]): return 'amber'       # the turn lamp wraps onto the side
    if m < 0.30 and inside(h, TAIL[0], TAIL[1]) and dm(y) > 0.60: return rear_col(x, y, z)
    if 0.34 <= m < 0.49 and inside(h, 0.55, 0.59): return 'red'              # the rear side marker
    if abs(z - col(crease(m))) == 0 and 0.10 < m < 4.75: return 'seam'       # the character line
    if inside(m, 1.82, 1.97) and inside(h, 0.79, 0.83): return 'trim'         # the door handle
    if sd(y) > 0 and math.hypot(m - 0.757, h - 0.81) < 0.08 and math.hypot(m - 0.757, h - 0.81) >= 0.065: return 'seam'   # the fuel door, left rear quarter
    if h < belt(m) and h >= 0.26 and x in (col(1.70), col(3.18)): return 'seam'   # the door's shut lines
    return 'paint'
def glass_top(x, y, z, ends):
    n = N[x, z]; dd = abs(dyof(y))
    if dd > n - 0.5 - cubes(0.04): return 'trim'
    if any(abs(cx(x) - e) < 0.03 for e in ends): return 'trim'
    return 'glass'
def hatch_top(x, y, z):
    m, dd = cx(x), abs(dyof(y))
    edge = N[x, z] - 0.5 - cubes(0.06)
    if dd > edge: return 'paint'
    if dd > edge - cubes(0.025) or abs(m - HATCH[0]) < 0.03 or abs(m - HATCH[1]) < 0.03: return 'trim'
    return 'glass'
def front_col(x, y, z):
    m, d, h = cx(x), dm(y), cz(z)
    if head_in(m, d, h):
        if not head_in(m, d, h - 0.012) or not head_in(m, d, h + 0.012) or not head_in(m - 0.03, d - 0.012, h) or not head_in(m, d + 0.012, h):
            return 'trim'                                                     # the lamp's rim
        return 'clear' if (d - 0.45) ** 2 / 0.006 + (h - 0.66) ** 2 / 0.0015 < 1 or (d - 0.64) ** 2 / 0.008 + (h - 0.66) ** 2 / 0.0015 < 1 else 'lens'
    if inside(h, TURN[0], TURN[1]) and 0.52 <= d < 0.86: return 'amber'
    fr = math.hypot(d - 0.70, h - 0.36)
    if fr < 0.035: return 'clear'                                            # the round fog lamps (Z28 front 3/4 photo)
    if fr < 0.05: return 'trim'
    if d < 0.50 and inside(h, 0.31, 0.45):                                   # the wide low intake, slatted
        if d > 0.48 or not inside(h, 0.32, 0.44): return 'trim'
        return 'trim' if z % 2 else 'grille'
    return 'paint'
def rear_col(x, y, z):
    d, h = dm(y), cz(z)
    if inside(h, TAIL[0], TAIL[1]) and 0.38 <= d < 0.88:
        if not inside(h, TAIL[0] + 0.012, TAIL[1] - 0.012) or d < 0.395 or d >= 0.865: return 'trim'
        if d < 0.55: return 'lens' if h >= (TAIL[0] + TAIL[1]) / 2 else 'amber'   # the inner section: reversing over amber
        return 'red'
    if d < 0.17 and inside(h, 0.39, 0.56):
        if d < 0.155 and inside(h, 0.40, 0.55): return 'plate'               # the blank plate in the bumper
        return 'trim'
    return 'paint'
def surface_col(x, y, z, f):
    sx, tp, fr, rr, bt = f['sx'], f['tp'], f['fr'], f['rr'], f['bt']
    m, h = cx(x), cz(z)
    if SPOIL[0] <= m < SPOIL[1] and h >= 0.97 and z > col(0.985) - 1:      # the spoiler
        if dm(y) < 0.12 and rr and bt: return 'red'                          # the third brake lamp, under its middle
        return 'paint'
    if WS[0] <= m < ws_end(dm(y)) and h >= 0.94 and (tp or fr) and not sx: return glass_top(x, y, z, (WS[0], ws_end(dm(y))))
    if HATCH[0] <= m < HATCH[1] and h >= 1.0 and (tp or rr) and not sx: return hatch_top(x, y, z)
    if fr and m >= 4.50 and not tp: return front_col(x, y, z)
    if rr and m < 0.20 and not tp: return rear_col(x, y, z)
    if 2.86 <= m < 3.06 and 0.86 <= h < 1.00 and dm(y) > 0.79: return 'paint'      # the body-coloured mirrors
    if sx: return side_col(x, y, z)
    if tp:
        if ws_end(dm(y)) <= m < ws_end(dm(y)) + 0.05 and h > 0.9: return 'trim'    # the cowl, bowed with the glass
        if m >= 4.50 and head_in(m, dm(y), h): return front_col(x, y, z)
        if m < 0.20 and inside(h, TAIL[0], TAIL[1]): return 'trim'
        if x == col(ws_end(dm(y)) + 0.05) and dm(y) < 0.66: return 'seam'
        if 3.35 <= m < 4.62 and int(abs(dyof(y))) == col(0.70 - 0.20 * max(0.0, (m - 4.30) / 0.32)): return 'seam'   # the hood's shut lines, closing at the nose
        return 'paint'
    if bt: return 'under'
    return 'paint'

def round_glass(m0, m1, r_m, slope):
    gid, tid = ID['glass'], ID['trim']
    x0, x1 = col(m0), col(m1) + 1
    M = np.zeros((x1 - x0, NY), dtype=bool)
    for x in range(x0, x1):
        for y in range(NY):
            zs = np.nonzero(V[x, y, :])[0]
            if len(zs) and V[x, y, zs[-1]] == gid: M[x - x0, y] = True
    ry = cubes(r_m); rx = max(1, int(round(ry / slope)))
    yy, xx = np.mgrid[-rx:rx + 1, -ry:ry + 1]
    O = scipy.ndimage.binary_opening(M, structure=(xx / max(rx, 1e-9)) ** 2 + (yy / ry) ** 2 <= 1.05)
    for x, y in np.argwhere(M & ~O):
        for z in range(NZ):
            if V[x + x0, y, z] == gid and cz(z) >= 0.90: V[x + x0, y, z] = tid
def details():
    round_glass(WS[0], WS[1] + 0.05, 0.10, 2.4)
    round_glass(HATCH[0], HATCH[1], 0.12, 2.6)
    for x in range(NX):                       # the parked wipers along the windshield's foot
        if not WS[0] <= cx(x) < WS[1] + 0.05: continue
        for y in range(NY):
            s = sd(y)
            if not (-0.60 <= s <= -0.05 or 0.05 <= s <= 0.62): continue
            for z in range(NZ):
                if V[x, y, z] == ID['glass'] and inside(cz(z), 0.965, 0.99): V[x, y, z] = ID['trim']
def open_state():
    """lamps on (night): the headlamps lit"""
    VO = V.copy()
    for c in ('clear', 'lens'):
        for x, y, z in np.argwhere(V == ID[c]):
            if cx(x) >= 4.50 and HEAD[0] <= cz(z) < HEAD[1]: VO[x, y, z] = ID['head']
    return VO

def part_of(x, y, z, c):
    h, d, m = cz(z), dm(y), cx(x)
    out = N[x, z] - 0.5 - abs(dyof(y))
    if c == 'chrome': return 'tips'
    if SPOIL[0] <= m < SPOIL[1] and h >= 0.97 and z > col(0.985) - 1: return 'spoiler'
    if 2.86 <= m < 3.06 and 0.86 <= h < 1.00 and d > 0.79: return 'mirrors'
    if m >= 4.50 and HEAD[0] <= h < HEAD[1] and c in ('clear', 'lens', 'head', 'trim'): return 'lights_f'
    if m < 0.30 and TAIL[0] <= h < TAIL[1] and d >= 0.38 and c in ('red', 'lens', 'amber', 'trim'): return 'lights_r'
    if c in ('well', 'int', 'seat', 'dash', 'glass'): return 'body'
    if h < 0.58 and m >= 4.30: return 'bumper_f'
    if h < 0.71 and m < 0.40: return 'bumper_r'
    if SKX[0] <= m < SKX[1] and h < 0.36 and out < cubes(0.05): return 'skirts'
    if 3.38 <= m < 4.60 and z >= top[x] - (cubes(0.045) - 1) and abs(dyof(y)) < col(0.70): return 'hood'
    return 'body'
def mounts():
    return {
        'spoiler':     {'at': [0.28, 0, round(spoil_top(0.28), 3)], 'faces': 'up', 'on': 'spoiler'},
        'roof_scoop':  {'at': [2.05, 0, round(surf(2.05), 3)], 'faces': 'up', 'on': 'body'},
        'hood_scoop':  {'at': [3.90, 0, round(surf(3.90), 3)], 'faces': 'up', 'on': 'hood'},
        'tips':        {'at': [0.12, -0.50, 0.27], 'faces': 'back', 'on': 'bumper_r', 'pair': True},   # placeholder: stock outlets unchecked
        'mirror_l':    {'at': [2.96, 0.90, 0.95], 'faces': 'left', 'on': 'body'},
        'mirror_r':    {'at': [2.96, -0.90, 0.95], 'faces': 'right', 'on': 'body'},
        'plate_r':     {'at': [0.03, 0, 0.475], 'faces': 'back', 'on': 'bumper_r'},
        'hitch':       {'at': [0.05, 0, 0.33], 'faces': 'back', 'on': 'bumper_r'},
        'wheelie_bar': {'at': [0.70, 0, 0.33], 'faces': 'back', 'on': 'body'},
        'chute':       {'at': [0.0, 0, 0.60], 'faces': 'back', 'on': 'bumper_r'},
    }

WHEEL_VIEW = {'rim_r': 0.203, 'width': 0.235, 'style': 'five'}         # P235/55R16 on 16 x 8
HEADS = [[4.70, 0.60, 0.66], [4.70, -0.60, 0.66]]
PAGE = {
    'title': 'Voxel Camaro Z28 (rough)',
    'search': 'A spinnable 3D voxel model of a late-1990s American muscle coupe with a pointed nose and a big rear glass hatch, built from small cubes like 3D pixel art, on a showroom turntable, with paints, night lights and a phone performance test.',
    'sub': "The 1998-2002 Z28 coupe built from cubes, 66 to the metre, stock. A rough first pass. Drag to turn it, pinch to zoom. Night turns the lamps on.",
    'night': 'Night, lamps on',
    'paints': [['Bright red', '#b8141a'], ['Black', '#141417'], ['Arctic white', '#f1f1ee'], ['Sebring silver', '#b4b8be'],
               ['Navy blue', '#1f2a55'], ['Hugger orange', '#e2631c']],
    'facts': [['66', 'cubes per metre (a cube is 1.5 cm)'], ['4,915 x 1,882 x 1,300 mm', 'the real car (Chevrolet)'],
              ['about 1,054,000', 'cubes in the body'], ['about 30,800', 'triangles once flat faces merge']],
    'notes': ['A rough first pass: shaped from the maker\'s figures, a side photo and a four-view drawing (scaled to them), with the Z28\'s lamps, intake, spoiler and glass from photos of real 1998-2002 cars. Stock, no badges, a blank rear plate and no front plate.',
              'Parts shows how the car is cut for swappable parts later (the stock car is kit 0); the spoiler is its own part, and bolt-ons go on the pink mount points. Nothing here is in the game.'],
}
