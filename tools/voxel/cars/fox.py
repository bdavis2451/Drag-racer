# The Fox Mustang GT hatchback, 1987-93, built as the game's GT '89 (the LX
# 2.3, fox23, shares the art): the car's spec, run inside the shared builder
# (build_m.py fox 66). US car, stock.
# Size (Ford's figures, the hatchback): 4,562 mm long (179.6 in), 1,755 wide
# (69.1 in, 1983-90), 1,323 tall (52.1 in), wheelbase 2,553 (100.5 in), track
# 1,438 front / 1,448 rear (56.6 / 57.0 in). Sources: Wikipedia's Ford
# Mustang (third generation) infobox; ConceptCarz's 1987 Mustang hatchback
# spec table. Tyres 225/60R15 on 15 x 7 (the game's data.js), radius 0.326 m.
# The game's sprite: its roof stands at 1.36 m against the real 1.323 (~3%
# tall); not used (new cars take their side from drawings and photos).
# Shape: the side profile, plan and cross-section from a 1993 Cobra
# four-view drawing (outline only: its bumpers, nose, wing and lamps differ),
# scaled to Ford's length and height; all three drawings checked put the
# wheels ~3% too far apart, so the wheels sit at Ford's wheelbase. The GT's
# own parts from photos of 1988-93 GTs (front and rear three-quarters, the
# '88 GT side drawing): the aero headlamps with amber outer corners, the
# smooth nose (no grille opening), the deep GT front fascia with round fog
# lamps, a slatted intake and the plate offset to the driver's side; the
# ground-effects rockers with the scoop ahead of the rear wheel; the louvred
# ("cheese grater") tail lamps with the reversing lenses inboard; the
# factory wing on the hatch with the third brake lamp; turn-down tailpipes
# under the bumper, one each side; the 15 in turbine wheels of 1987-90.
# Signature details: the louvred tail lamps, the aero nose with fog lamps,
# the hatch's wing.
LAYER_NAME = 'FOX'; OPEN_NAME = 'lamps_on'
LENGTH, HEIGHT, GRID_W = 4.562, 1.323, 2.0
WHEELS_M = [1.00, 3.553]; WZ_M = 0.326; RA_M = 0.36; LIP_M = 0.03     # the openings hug the tyre (photo overlay)
TRACK_M = 1.443
SKX = (WHEELS_M[0] + RA_M + 0.035, WHEELS_M[1] - RA_M - 0.035)   # the sill between the arches
WELL_HW = 0.56
CABIN_X = (0.20, 3.02)
HOLLOW_X = True                              # the arch lips' flare is one slice thick: keep the wall behind it
LIP_MIN_H = 0.40
TIRE_HW = 0.112; TIRE_OUT = 0.09; RIM_R = 0.19; SPOKE_R = (0.07, 0.16)
EXTRA_PARTS = ['spoiler']
K = 1.017                                    # the drawing's heights to Ford's 1,323 mm roof
def kz(T): return [(a, round(b * K, 4)) for a, b in T]
# the top of the body by length (metres from the rear), from the side drawing
PROF = kz([(0.0, 0.50), (0.025, 0.50), (0.03, 0.62), (0.05, 0.74), (0.09, 0.785), (0.12, 0.79), (0.30, 0.85),
           (0.50, 0.915), (0.55, 0.935), (0.80, 1.025), (1.00, 1.105), (1.20, 1.195), (1.33, 1.255), (1.45, 1.285),
           (1.60, 1.297), (2.00, 1.30), (2.35, 1.297), (2.48, 1.275), (2.60, 1.195), (2.80, 1.065), (3.00, 0.935),
           (3.05, 0.915), (3.30, 0.895), (3.60, 0.87), (3.90, 0.84), (4.20, 0.80), (4.40, 0.75), (4.47, 0.72),
           (4.50, 0.70), (4.53, 0.66), (4.545, 0.56), (4.548, 0.52), (4.562, 0.51)])
# the underside: the deep GT bumpers and the ground-effects rockers
BOT = [(0.0, 0.205), (0.06, 0.185), (0.30, 0.18), (0.62, 0.20), (0.70, 0.19), (3.95, 0.19), (4.05, 0.16),
       (4.45, 0.15), (4.53, 0.17), (4.562, 0.22)]
# the cross-section (half-widths by height): the body from the front-view
# drawing's shape scaled to Ford's 1,755 mm, then the cabin leaning in from
# a 6-7 cm shoulder at the belt (top and front views)
SIDE = [(0.0, 0.79), (0.15, 0.80), (0.20, 0.84), (0.30, 0.862), (0.40, 0.8775), (0.60, 0.8775), (0.70, 0.865),
        (0.80, 0.845), (0.875, 0.82), (0.89, 0.79), (0.95, 0.765), (1.05, 0.72), (1.15, 0.665), (1.22, 0.615),
        (1.27, 0.57), (1.30, 0.52), (1.33, 0.45)]
# the top view (half-width by length), scaled to Ford's width: the rear
# quarters widest, the doors and front fenders a touch narrower, the nose's
# rounded corners
PLAN = [(0.0, 9.0, [(0.0, 0.70), (0.03, 0.78), (0.06, 0.82), (0.10, 0.84), (0.20, 0.857), (0.40, 0.87), (0.60, 0.8775),
                    (1.20, 0.8775), (1.60, 0.86), (1.75, 0.85), (2.95, 0.85), (3.10, 0.835), (4.10, 0.83), (4.30, 0.80),
                    (4.40, 0.765), (4.47, 0.71), (4.52, 0.62), (4.562, 0.50)])]
HOOD_HW = 0.62                               # the hood's shut lines, straight (top view)
WING = (0.08, 0.34)                          # the GT wing's length on the hatch
def wing_top(m): return 0.915 + (WING[1] - m) * 0.05
COWL = (3.03, 3.10)                          # the black cowl vent below the windshield's foot
WS = (2.48, 3.04)                            # the windshield (top-facing glass)
HATCH = (0.55, 1.33)                         # the hatch glass

def interior():
    """the floor, the parcel shelf, left-hand-drive seats, the dash and wheel, the mirrors"""
    for x in range(NX):
        if not CABIN_X[0] <= cx(x) < CABIN_X[1]: continue
        for z in range(NZ):
            if not inside(cz(z), 0.45, 0.50): continue
            for y in range(NY):
                if V[x, y, z] and abs(dyof(y)) < N[x, z] - 1.5 and warch(x, z) != 'in': V[x, y, z] = ID['int']
    for x in range(NX):                       # the cargo floor under the hatch
        if not 0.25 <= cx(x) < 1.25: continue
        for z in range(NZ):
            if not inside(cz(z), 0.70, 0.745): continue
            for y in range(NY):
                if V[x, y, z] == 0 and abs(dyof(y)) < N[x, z] - 2.5 and warch(x, z) is None: V[x, y, z] = ID['int']   # only the hollow, never past the shell
    for s in (-1, 1):                          # the front buckets
        box(1.88, 2.30, 0.50, 0.66, 0.10, 0.52, 'seat', s)
        box(1.80, 1.90, 0.50, 1.12, 0.14, 0.50, 'seat', s)
        box(1.80, 1.88, 1.12, 1.20, 0.24, 0.40, 'seat', s)
    box(1.30, 1.60, 0.50, 0.66, 0.0, 0.55, 'seat')       # the rear bench
    box(1.22, 1.32, 0.50, 0.98, 0.0, 0.55, 'seat')
    box(2.62, 2.95, 0.72, 0.92, 0.0, 0.74, 'dash')       # the dash, the console
    box(2.20, 2.62, 0.50, 0.72, 0.0, 0.10, 'dash')
    for y in range(NY):                                  # the steering wheel (left-hand drive)
        for z in range(NZ):
            r = math.hypot(sd(y) - 0.37, cz(z) - 0.90)
            if 0.10 <= r <= 0.18:
                for x in range(NX):
                    if inside(cx(x), 2.50, 2.55): V[x, y, z] = ID['trim']
    for s in (-1, 1):                                    # the mirrors (black), out past the door
        box(2.80, 2.97, 0.92, 1.04, 0.88, 0.975, 'trim', s)
        box(2.88, 2.97, 0.92, 0.98, 0.80, 0.88, 'trim', s)
    # the factory wing on the hatch (photos: a blade a few cm over the hatch's
    # tail, its leading edge nearly on the hatch, ends turned down onto it)
    for x in range(NX):
        m = cx(x)
        if not WING[0] <= m < WING[1]: continue
        zt = wing_top(m)
        for y in range(NY):
            d = dm(y)
            if d > 0.75: continue
            for z in range(NZ):
                h = cz(z)
                if zt - 0.03 <= h < zt: V[x, y, z] = 1
                elif 0.67 <= d <= 0.75 and m < WING[1] - 0.04 and h < zt and z > top[x]: V[x, y, z] = 1   # the ends

def pre_colour():
    global G, PIL_C, FR_C
    PIL_C = cubes(0.06); FR_C = cubes(0.022)
    G = np.array([[glass_side(x, z) for z in range(NZ)] for x in range(NX)])
def quarter(m, h):
    """the quarter window: a triangle-ish pane behind the B-pillar (side drawing)"""
    if not (0.925 <= h < 1.205 and m < 1.69): return False
    return m >= 1.12 + (h - 0.925) / (1.205 - 0.925) * (1.60 - 1.12)
def glass_side(x, z):
    m, h = cx(x), cz(z)
    if 0.925 <= h < 1.215 and 1.79 <= m and x <= XF[z] - PIL_C - FR_C: return True     # the door glass
    return quarter(m, h) and m < 1.69
def near_glass(x, z):
    for dx in (-1, 0, 1):
        for dz in (-1, 0, 1):
            if 0 <= x + dx < NX and 0 <= z + dz < NZ and G[x + dx, z + dz]: return True
    return False
MOULD = (0.435, 0.455)                       # the body-side moulding line, round the car at the bumpers' strip
def side_col(x, y, z):
    m, h = cx(x), cz(z)
    if y > NY - 1 or not (0 <= y < NY): return 'paint'
    if h >= 0.895 and m < 3.0:
        if G[x, z]: return 'glass'
        if m >= 2.40 and x >= XF[z] - (PIL_C - 1): return 'paint'           # the A-pillar
        if near_glass(x, z) or (1.69 <= m < 1.79 and 0.925 <= h < 1.215): return 'trim'   # black frames, the B-pillar
        return 'paint'
    if warch(x, z) == 'lip': return 'paint'
    if m >= 4.38 and inside(h, 0.545, 0.68) and dm(y) >= 0.70 and m >= XF[z] / VPM - 0.10: return 'amber'   # the headlamps' amber corners wrap round
    if m >= 4.38 and inside(h, 0.545, 0.695) and 0.30 <= dm(y) < 0.70: return front_col(x, y, z)          # the lamp face's sideways steps
    if inside(h, MOULD[0], MOULD[1]): return 'trim'
    if 1.40 <= m < 1.52 and 0.25 <= h < 0.39: return 'trim'                 # the rocker scoop ahead of the rear wheel
    if 4.42 <= m < 4.50 and 0.22 <= h < 0.40: return 'trim'                 # the fascia's brake-duct slot, at the corner
    if inside(m, 1.86, 1.96) and inside(h, 0.80, 0.83): return 'trim'        # the door handle
    if sd(y) < 0 and ((x in (col(0.17), col(0.37)) and 0.56 <= h < 0.73) or (z in (col(0.56), col(0.73)) and 0.17 <= m < 0.37)):
        return 'seam'                                                       # the fuel door, right rear quarter (photos)
    if h < 0.88 and h >= 0.20 and x in (col(1.73), col(2.98)): return 'seam'  # the door's shut lines
    if 0.20 <= h < 0.40 and SKX[0] <= m < SKX[1] and z == col(0.40): return 'seam'   # the rocker cladding's top edge
    return 'paint'
def glass_top(x, y, z, ends):
    n = N[x, z]; dd = abs(dyof(y))
    if dd > n - 0.5 - cubes(0.05): return 'paint'
    if dd > n - 0.5 - cubes(0.05) - FR_C or any(abs(cx(x) - e) < 0.03 for e in ends): return 'trim'
    return 'glass'
def hatch_top(x, y, z):
    d, m = dm(y), cx(x)
    gw = 0.565 + (m - 0.55) * 0.02
    if d > gw + 0.05: return 'paint'
    if d > gw or abs(m - HATCH[0]) < 0.03 or abs(m - HATCH[1]) < 0.035: return 'trim'
    return 'glass'
def front_col(x, y, z):
    d, h, s = dm(y), cz(z), sd(y)
    if h >= 0.695: return 'paint'                                            # the hood's edge
    if 0.545 <= h < 0.695:                                                  # the aero headlamps
        if d >= 0.30 and (h >= 0.68 or inside(d, 0.30, 0.315)): return 'trim'   # the lamps' frames
        if d >= 0.70: return 'amber'
        if inside(d, 0.40, 0.415) or inside(d, 0.695, 0.71): return 'trim'   # between the lamps' sections
        if d >= 0.415: return 'lens'                                         # the main lamp: reflectors behind clear glass
        if d >= 0.30: return 'clear'                                         # the inner park lamp
        if inside(h, 0.68, 0.695): return 'seam'                             # the hood's shut line across the nose
        return 'paint'                                                      # the smooth nose (no grille)
    if inside(h, 0.525, 0.545): return 'trim'                               # the gap above the bumper
    if inside(h, MOULD[0], MOULD[1]): return 'trim'                         # the bumper's strip
    if 0.02 <= s <= 0.325 and 0.29 <= h < 0.44: return 'plate'             # the plate, offset to the driver's side (photos)
    if 0.005 <= s <= 0.34 and 0.28 <= h < 0.45: return 'trim'               # its bracket
    fr = math.hypot(d - 0.47, h - 0.27)
    if fr < 0.048: return 'clear'                                            # the round fog lamps
    if fr < 0.068: return 'trim'                                             # their pockets
    if d < 0.37 and 0.215 <= h < 0.305: return 'trim' if z % 2 else 'grille'  # the slatted intake
    if d >= 0.80 and 0.22 <= h < 0.40: return 'trim'                         # the brake ducts at the corners
    return 'paint'
TAIL = (0.545, 0.735)
def rear_col(x, y, z):
    d, h = dm(y), cz(z)
    if h >= 0.755: return 'paint'                                            # the hatch's lip
    if TAIL[0] <= h < TAIL[1]:
        if d < 0.155 and 0.56 <= h < 0.715: return 'plate'                   # the blank plate, recessed between the lamps
        if d < 0.19: return 'trim'
        if d > 0.81: return 'paint'
        if inside(d, 0.30, 0.315) or inside(d, 0.47, 0.485) or inside(d, 0.64, 0.655) or not inside(h, 0.555, 0.725): return 'trim'
        if (z // 2) % 2: return 'trim'                                         # the louvres (about five slats)
        return 'lens' if d < 0.30 else 'red'                                 # the reversing lenses inboard
    if inside(h, MOULD[0], MOULD[1]): return 'trim'
    if TAIL[1] <= h or h >= 0.52: return 'paint'
    return 'paint'
def surface_col(x, y, z, f):
    sx, tp, fr, rr, bt = f['sx'], f['tp'], f['fr'], f['rr'], f['bt']
    m, h = cx(x), cz(z)
    if m < 0.45 and z > top[x]:                                              # the wing
        if dm(y) < 0.12 and (rr or tp) and m < WING[0] + 0.05 and h >= wing_top(m) - 0.02: return 'red'   # the third brake lamp
        return 'paint'
    if WS[0] <= m < WS[1] and h >= 0.91 and (tp or fr) and not sx: return glass_top(x, y, z, WS)
    if HATCH[0] <= m < HATCH[1] and h >= 0.90 and (tp or rr) and not sx: return hatch_top(x, y, z)
    if fr and m >= 4.38 and not tp: return front_col(x, y, z)
    if rr and m < 0.16 and not tp: return rear_col(x, y, z)
    if sx: return side_col(x, y, z)
    if tp:
        if COWL[0] <= m < COWL[1]: return 'trim'                                # the cowl vent
        dd = int(abs(dyof(y)))
        if COWL[1] <= m < 4.47 and h >= 0.80 and dd == col(HOOD_HW): return 'seam'  # the hood's shut lines
        if x == col(COWL[1]) and dm(y) < HOOD_HW: return 'seam'
        if inside(h, MOULD[0], MOULD[1]): return 'trim'
        if m >= 4.38 and 0.545 <= h < 0.695 and dm(y) >= 0.30:
            d = dm(y)
            return 'amber' if d >= 0.71 else 'lens' if d >= 0.415 else 'trim' if d >= 0.40 else 'clear'
        if m < 0.16 and TAIL[0] <= h < TAIL[1] and dm(y) >= 0.19: return 'trim'
        return 'paint'
    if bt: return 'under'
    return 'paint'

def details():
    # the turn-down tailpipes under the rear bumper, one each side
    for x in range(NX):
        if not inside(cx(x), 0.16, 0.24): continue
        for y in range(NY):
            if not 0.44 <= dm(y) <= 0.52: continue
            for z in range(NZ):
                if inside(cz(z), 0.12, 0.18) and not V[x, y, z]: V[x, y, z] = ID['chrome']
    # the parked wipers along the windshield's foot
    for x in range(NX):
        if not WS[0] <= cx(x) < WS[1]: continue
        for y in range(NY):
            s = sd(y)
            if not (-0.55 <= s <= -0.05 or 0.05 <= s <= 0.62): continue
            for z in range(NZ):
                if V[x, y, z] == ID['glass'] and inside(cz(z), 0.96, 0.985): V[x, y, z] = ID['trim']
def open_state():
    """lamps on (night): the headlamps' clear lenses lit"""
    VO = V.copy()
    for c in ('clear', 'lens'):
        for x, y, z in np.argwhere(V == ID[c]):
            if cx(x) >= 4.38 and 0.545 <= cz(z) < 0.695: VO[x, y, z] = ID['head']
    return VO

def part_of(x, y, z, c):
    h, d, m = cz(z), dm(y), cx(x)
    out = N[x, z] - 0.5 - abs(dyof(y))
    if c == 'chrome': return 'tips'
    if m < 0.45 and z > top[x]: return 'spoiler'
    if 2.80 <= m < 2.97 and 0.92 <= h < 1.04 and d > 0.79: return 'mirrors'
    if m >= 4.30 and 0.545 <= h < 0.695 and d >= 0.30 and c in ('clear', 'lens', 'amber', 'head', 'trim'): return 'lights_f'
    if m < 0.16 and TAIL[0] <= h < TAIL[1] and d >= 0.19 and d <= 0.81: return 'lights_r'
    if c in ('well', 'int', 'seat', 'dash', 'glass'): return 'body'
    if h < 0.545 and m >= WHEELS_M[1] + RA_M + LIP_M - 0.02: return 'bumper_f'
    if h < 0.545 and m < WHEELS_M[0] - RA_M - LIP_M + 0.02: return 'bumper_r'
    if SKX[0] <= m < SKX[1] and h < 0.40 and out < cubes(0.05): return 'skirts'
    if COWL[1] <= m < 4.47 and z >= top[x] - (cubes(0.045) - 1) and h >= 0.80 and abs(dyof(y)) < col(HOOD_HW): return 'hood'
    return 'body'
def mounts():
    return {
        'spoiler':     {'at': [0.21, 0, 0.925], 'faces': 'up', 'on': 'spoiler'},          # the factory wing's middle
        'roof_scoop':  {'at': [2.00, 0, round(surf(2.00), 3)], 'faces': 'up', 'on': 'body'},
        'hood_scoop':  {'at': [3.70, 0, round(surf(3.70), 3)], 'faces': 'up', 'on': 'hood'},
        'tips':        {'at': [0.20, -0.48, 0.13], 'faces': 'down', 'on': 'bumper_r', 'pair': True},   # one each side
        'mirror_l':    {'at': [2.88, 0.88, 0.97], 'faces': 'left', 'on': 'body'},
        'mirror_r':    {'at': [2.88, -0.88, 0.97], 'faces': 'right', 'on': 'body'},
        'plate_r':     {'at': [0.03, 0, 0.64], 'faces': 'back', 'on': 'body'},
        'hitch':       {'at': [0.04, 0, 0.20], 'faces': 'back', 'on': 'body'},
        'wheelie_bar': {'at': [0.62, 0, 0.20], 'faces': 'back', 'on': 'body'},
        'chute':       {'at': [0.0, 0, 0.50], 'faces': 'back', 'on': 'bumper_r'},
    }

WHEEL_VIEW = {'rim_r': 0.19, 'width': 0.225, 'style': 'turbine'}        # 225/60R15 on 15 x 7 turbines
HEADS = [[4.50, 0.52, 0.62], [4.50, -0.52, 0.62]]
PAGE = {
    'title': 'Voxel Fox Mustang GT',
    'search': 'A spinnable 3D voxel model of a late-1980s American hatchback muscle car with a wing and louvred tail lamps, built from small cubes like 3D pixel art, on a showroom turntable, with paints, night lights and a phone performance test.',
    'sub': "The 1987-93 GT hatch built from cubes, 66 to the metre, stock. Drag to turn it, pinch to zoom. Night turns the lamps on.",
    'night': 'Night, lamps on',
    'paints': [['Bright red', '#c01515'], ['Black', '#16161a'], ['Oxford white', '#f2f2ee'], ['Titanium silver', '#b8bcc2'],
               ['Deep blue', '#22356b'], ['Medium red', '#7a1424']],
    'facts': [['66', 'cubes per metre (a cube is 1.5 cm)'], ['4,562 x 1,755 x 1,323 mm', 'the real car (Ford)'],
              ['about 1,107,000', 'cubes in the body'], ['about 22,500', 'triangles once flat faces merge']],
    'notes': ['Shaped from Ford\'s figures and a four-view drawing (scaled to them), with the GT\'s own nose, fog lamps, rockers, louvred tail lamps, wing and turbine wheels from photos of real 1988-93 GTs. Stock, no badges, blank plates.',
              'Parts shows how the car is cut for swappable parts later (the stock car is kit 0); the factory wing is its own part, and bolt-ons go on the pink mount points. Nothing here is in the game.'],
}
