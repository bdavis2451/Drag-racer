# The AE86 Trueno (1983-87 Sprinter Trueno GT-APEX hatch, pop-up lamps): the
# car's spec, run inside the shared builder (build_m.py ae86 66).
# Size: 4,205 x 1,625 x 1,335 mm, wheelbase 2,400 mm, tread 1,355 / 1,350 mm
# (Wikipedia's AE86 infobox, citing Toyota; the Levin/Trueno brochure's spec
# table). The only car whose side outline comes from the game's sprite
# (side.py, squashed to the real 1,335 mm roof: the sprite is ~10% too tall);
# its roofline from Toyota's factory side drawing, its cross-section from
# Toyota's front-view drawing, the nose from the Trueno brochure, the tail
# from 1983 GT-APEX photos (heights fitted with the 330 x 165 mm plate).
# Signature details: the pop-up lamps (both states), the panda bands, the
# hatch's big glass.
LAYER_NAME = 'AE86'; OPEN_NAME = 'lights_up'
WHEELS_M = [0.95, 3.373]; WZ_M = 0.289; RA_M = 8 / 22; LIP_M = 1.3 / 22
TRACK_M = 1.35
WELL_HW = 0.5                                        # the wheel tubs' half-width (inside it they're dark, outside cut)
CABIN_X = (0.227, 2.77)
def setup():
    global side, NX, NZ, NY
    side = np.load('side_%d.npy' % VPM, allow_pickle=True)
    NX, NZ = side.shape
    NY = int(round(1.82 * VPM))                      # the body (1.625 m) plus the mirrors

# ---- the side outline
# the roofline from Toyota's factory side drawing (heights at metres from the rear)
PROF = [(0.0, 0.58), (0.04, 0.58), (0.06, 0.72), (0.10, 0.93), (0.14, 0.99), (0.2, 1.0), (0.3, 1.01),
        (0.5, 1.07), (0.75, 1.17), (1.0, 1.245), (1.17, 1.29), (1.25, 1.32), (1.5, 1.33), (2.3, 1.33),
        (2.85, 0.92), (3.0, 0.90), (3.2, 0.86), (3.4, 0.83), (3.6, 0.80), (3.8, 0.76), (3.95, 0.73), (4.1, 0.70)]
def hprof(m):
    for (a, ha), (b, hb) in zip(PROF, PROF[1:]):
        if a <= m <= b: return ha + (hb - ha) * (m - a) / (b - a)
    return PROF[-1][1]
def outline():
    S = np.array([[side[x, z] is not None for z in range(NZ)] for x in range(NX)])
    top = np.array([max([z for z in range(NZ) if S[x, z]] or [-1]) for x in range(NX)])
    bot = np.array([min([z for z in range(NZ) if S[x, z]] or [99]) for x in range(NX)])
    for w in WHEELS_M:                                  # the sill runs on under the arches
        a, b = col(w - 0.41), col(w + 0.41)
        for x in range(a + 1, b): bot[x] = col(0.19)
        bot[a] = min(bot[a], col(0.23))
    for x in range(NX): bot[x] = min(bot[x], top[x])
    for x in range(NX):
        if cx(x) >= 4.16: top[x] = int(0.545 * VPM - 0.5); continue          # the front bumper sticks out
        top[x] = max(int(round(hprof(cx(x)) * VPM)) - 1, col(0.70) if cx(x) >= 3.864 else 0)
    for x in range(NX):
        if cx(x) < 0.09: bot[x] = col(0.36)             # the rear bumper (its black lower half, photos)
        elif cx(x) < 0.545: bot[x] = col(0.32)          # the rear valance
    return top, bot

# the body's cross-section below the windows, from the same front-view
# drawing (its outline at each height, scaled to the 1,625 mm width): widest
# at 0.60-0.66 m, leaning in to the window line above and tucking under to
# the sill below (under 0.38 m the drawing shows the tyres; the sill is set
# just inside them)
BODY_SECTION = [(0.0, 0.745), (0.20, 0.750), (0.30, 0.768), (0.40, 0.779), (0.45, 0.791), (0.50, 0.800),
                (0.55, 0.807), (0.60, 0.8125), (0.66, 0.8125), (0.70, 0.794), (0.74, 0.785), (0.78, 0.777),
                (0.81, 0.767), (0.85, 0.754)]
# the cabin's half-width by height, read off Toyota's front-view drawing (its
# outline at each height): the glass leans in about 30 degrees, the roof's
# edge rounds over to a 0.95 m flat top
TUMBLE = [(0.909, 0.735), (1.017, 0.687), (1.092, 0.653), (1.168, 0.614), (1.243, 0.568),
          (1.281, 0.542), (1.310, 0.518), (1.329, 0.475)]
SIDE = BODY_SECTION + TUMBLE
HOOD_HW = 0.69                                       # the hood's shut lines, straight (Toyota's top view)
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
# rounded top edges below the windows (the cabin above leans in, TUMBLE:
# rounding it as well opened holes in its shell at 66, Dec 15)
def round_edges():
    RC = cubes(0.045)
    for x in range(NX):
        if cx(x) >= 2.73 or cz(top[x]) < 0.59 or cz(top[x]) >= 0.909: continue
        for k in range(RC):
            z = top[x] - k
            for y in range(NY):
                if V[x, y, z] and abs(dyof(y)) > N[x, z] - 0.5 - (RC - k): V[x, y, z] = 0

# ---- inside: the parcel shelf, the floor, seats (right-hand drive), dash, wheel, mirrors
def interior():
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

# ---- colours: glass, pillars, the panda bands, the nose, the tail
def pre_colour():
    global PIL_C, FR_C, RAIL_C, G
    PIL_C = cubes(0.07); FR_C = cubes(0.025); RAIL_C = cubes(0.045)
    G = np.array([[glass_side(x, z) for z in range(NZ)] for x in range(NX)])
def glass_side(x, z):
    h = cz(z)
    if 0.909 <= h < 1.227 and cx(x) >= 1.62 and x <= XF[z] - PIL_C - FR_C and not (cx(x) >= 2.59 and h < 1.0): return True
    if 0.545 <= cx(x) < 1.5 and 0.909 <= h < 1.227 and z <= top[x] - RAIL_C - FR_C: return True
    return False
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
def surface_col(x, y, z, f):
    sx, tp, fr, rr, bt = f['sx'], f['tp'], f['fr'], f['rr'], f['bt']
    h = cz(z)
    if WS[0] <= cx(x) < WS[1] and h >= 0.864 and (tp or fr) and not sx: return glass_top(x, y, z, WS)
    elif HATCH[0] <= cx(x) < HATCH[1] and h >= 0.864 and (tp or rr) and not sx: return hatch_top(x, y, z)
    elif fr and cx(x) >= 3.91 and not tp: return front_col(x, y, z)
    elif rr and cx(x) < 0.227 and (not tp or h < 0.818): return rear_col(x, y, z)
    elif sx: return side_col(x, y, z)
    elif tp:
        c = band(z) if h < 0.545 else 'paint'
        if cx(x) >= 3.77 and h < 0.545: c = 'trim'                                        # the front bumper's top
        if cx(x) < 0.545 and h < 0.59: c = 'paint' if h >= 0.50 else 'trim'               # the rear one's, white
        dist = N[x, z] - 0.5 - abs(dyof(y))                                               # cubes in from the edge
        if 2.864 <= cx(x) < 3.83 and h >= 0.68 and int(abs(dyof(y))) == col(HOOD_HW): c = 'seam'   # the hood's shut lines
        if x == col(2.87) and h >= 0.818: c = 'seam'
        if 3.82 <= cx(x) < 4.18 and int(abs(dyof(y))) == col(0.409): c = 'seam'          # the lids' shut lines
        if x == col(3.83) and 0.386 <= dm(y) and dist >= 1: c = 'seam'
        return c
    elif bt: return 'under'
    else: return 'paint' if h >= 0.545 else 'gblack'

def details():
    # the rear wiper, parked across the foot of the hatch glass
    for x in range(NX):
        if not inside(cx(x), 0.31, 0.345): continue
        for y in range(NY):
            if -0.40 <= dyof(y) / VPM <= 0.22 and V[x, y, top[x]] == ID['glass']: V[x, y, top[x]] = ID['trim']
    # fine-grid details: the parked wipers lying along the windshield's foot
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
def open_state():
    global HZ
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
    return VO

# ---- the parts, cut along the real car's seams
def part_of(x, y, z, c):
    """which part a cube belongs to (c: its colour name)"""
    h, d, m = cz(z), dm(y), cx(x)
    out = N[x, z] - 0.5 - abs(dyof(y))                                  # cubes in from the side
    if c == 'chrome': return 'tips'
    if 2.59 <= m < 2.68 and 0.909 <= h < 1.0 and (d > 0.74 or (d >= 0.70 and c == 'trim')): return 'mirrors'
    if 3.82 <= m < 4.18 and d >= 0.409 and z >= HZ: return 'lights_f'   # the pop-ups: lids, housings, lamps
    if c == 'amber' and m > 3.5: return 'lights_f'                      # the corner lamps
    if m < 0.15 and 0.64 <= h < 0.84 and d >= 0.25: return 'lights_r'   # the tail lamps and their surrounds
    if c == 'amber' and m < 0.3: return 'lights_r'                      # their ends round the corner
    if c in ('well', 'int', 'seat', 'dash', 'glass'): return 'body'
    if m >= 3.77 and h < 0.545 and (m >= XF[z] / VPM - 0.25 or out < cubes(0.07)): return 'bumper_f'
    if m < 0.545 and h < 0.59 and (m < XR[z] / VPM + 0.30 or out < cubes(0.07)): return 'bumper_r'
    if SK[0] <= m < SK[1] and h < 0.30 and out < cubes(0.045): return 'skirts'
    if col(2.87) < x and m < 4.16 and z >= top[x] - (cubes(0.045) - 1) and h >= 0.68 \
            and abs(dyof(y)) < col(HOOD_HW): return 'hood'               # inside the hood's straight shut lines
    return 'body'

# ---- mount points for bolt-ons (metres from the rear, across (left +), up)
def mounts():
    return {
        'spoiler':    {'at': [0.17, 0, round(surf(0.17), 3)], 'faces': 'up', 'on': 'body'},       # the hatch's trailing edge
        'roof_scoop': {'at': [2.05, 0, round(surf(2.05), 3)], 'faces': 'up', 'on': 'body'},
        'hood_scoop': {'at': [3.25, 0, round(surf(3.25), 3)], 'faces': 'up', 'on': 'hood'},
        'tips':       {'at': [0.0, -0.41, 0.34], 'faces': 'back', 'on': 'bumper_r'},
        'mirror_l':   {'at': [2.635, 0.74, 0.93], 'faces': 'left', 'on': 'body'},
        'mirror_r':   {'at': [2.635, -0.74, 0.93], 'faces': 'right', 'on': 'body'},
        'plate_r':    {'at': [0.03, 0, 0.74], 'faces': 'back', 'on': 'body'},
        # the four rear mounts (Dec 18): the tow hitch's receiver under the bumper's
        # middle, the wheelie bar on the floor's frame rails ahead of the valance,
        # the chute higher, on the bumper's top in the middle
        'hitch':       {'at': [0.0, 0, 0.33], 'faces': 'back', 'on': 'body'},
        'wheelie_bar': {'at': [0.40, 0, 0.32], 'faces': 'back', 'on': 'body'},
        'chute':       {'at': [0.0, 0, 0.60], 'faces': 'back', 'on': 'bumper_r'},
    }

# ---- the viewer and the spin page
WHEEL_VIEW = {'rim_r': 0.178, 'width': 0.185, 'style': 'ae86'}       # 185/60R14 on 14 x 5.5
HEADS = [[4.0, 0.56, 0.77], [4.0, -0.56, 0.77]]
PAGE = {
    'title': 'Voxel AE86',
    'search': 'A spinnable 3D voxel model of a 1980s Japanese hatchback in panda two-tone, built from small cubes like 3D pixel art, on a showroom turntable, with paints, night lights and a phone performance test.',
    'sub': 'The Trueno built from cubes, 66 to the metre, on a showroom turntable. Drag to turn it, pinch to zoom. Night raises the pop-ups.',
    'night': 'Night, lights up',
    'paints': [['Panda white', '#f3f2ed'], ['Red', '#c8102e'], ['Green', '#1d7a3c'], ['Blue', '#2252b0'], ['Yellow', '#f0c419'],
               ['Orange', '#e0601a'], ['Silver', '#b9bdc4'], ['Black', '#1a1a1e']],
    'facts': [['66', 'cubes per metre (a cube is 1.5 cm)'], ['4,205 x 1,625 x 1,335 mm', 'the real car (Toyota)'],
              ['about 866,000', 'cubes in the body'], ['about 31,000', 'triangles once flat faces merge']],
    'notes': ['The AE86 rebuilt through the shared builder (its spec in tools/voxel/cars/ae86.py): the same car, cube for cube.'],
}
