import scipy.ndimage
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
# Shape: the middle of the side profile, the plan and cross-section from a
# 1993 Cobra four-view drawing (outline only: its bumpers, nose, wing and
# lamps differ), scaled to Ford's length and height; the GT's ends, lamps,
# glass, wing, mirrors and fuel door from the owner's reference photos of real
# '89-'93 GTs (round 2, Dec 19: camera fits on the wheel hubs, checked where
# the wheels land; the photos stay out of the repo). Those photos put the roof
# ~2-4 cm above Ford's 1,323 mm: Ford's figure is kept; all three drawings checked put the
# wheels ~3% too far apart, so the wheels sit at Ford's wheelbase. The GT's
# own parts from photos of 1988-93 GTs (front and rear three-quarters, the
# '88 GT side drawing): the aero headlamps with amber outer corners, the
# smooth nose (no grille opening), the deep GT front fascia with round fog
# lamps and a slatted intake (no front plate on any car: the owner, Dec 19); the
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
# the nose's lamp face slopes back as the '89 hatch drawing has it, laid flat at
# Ford's wheelbase (the owner, Dec 19: the drawing and the side photo agree), the
# lamps' foot at m 4.36, their top at 4.30; Ford's length kept at the bumpers.
# the middle from the drawing; the GT's ends from photos of a '92 GT (sent by the owner,
# Dec 19: a straight side photo fitted on the wheel hubs, and a straight rear):
# the bumpers top out at 0.597, the tail panel stands 0.10 forward of the
# bumper's back, the raked aero lamps over the front bumper
MID = kz([(0.30, 0.85), (0.50, 0.915), (0.55, 0.935), (0.80, 1.025), (1.00, 1.105), (1.20, 1.195), (1.33, 1.255),
          (1.45, 1.285), (1.60, 1.297), (2.00, 1.30), (2.35, 1.297), (2.48, 1.275), (2.60, 1.195), (2.80, 1.065),
          (3.00, 0.935), (3.05, 0.915), (3.30, 0.895), (3.60, 0.87), (3.90, 0.84)])
BUMP_TOP = 0.597                             # both bumpers' top (the GT's silver band: bumpers and cladding)
PROF = [(0.0, BUMP_TOP), (0.103, BUMP_TOP), (0.11, 0.80), (0.13, 0.81)] + MID + \
       [(4.20, 0.825), (4.25, 0.815), (4.278, 0.80), (4.292, 0.78), (4.303, 0.76), (4.332, 0.72), (4.346, 0.68),
        (4.357, 0.64), (4.362, 0.62), (4.368, 0.605), (4.372, BUMP_TOP), (4.545, BUMP_TOP), (4.556, 0.585), (4.562, 0.56)]
# the underside: the GT bumpers' bottoms (~0.30, photo) and the ground-effects rockers (0.235)
BOT = [(0.0, 0.40), (0.012, 0.33), (0.04, 0.30), (0.60, 0.30), (0.66, 0.235), (3.90, 0.235), (3.95, 0.30),
       (4.50, 0.30), (4.54, 0.33), (4.562, 0.42)]
# the cross-section (half-widths by height): the body from the front-view
# drawing's shape scaled to Ford's 1,755 mm, then the cabin leaning in from
# a 6-7 cm shoulder at the belt (top and front views); the sides stand nearly
# upright to the Fox's body line at 0.86 (side photo, Dec 19), a crease where
# the side turns in to the belt
# round 5 (the curve pass, Dec 19): the sides tuck under a little more and in
# just below the body line (the side photo: nearly upright between); the roof
# crowns ~4 cm at its centre and rounds into its edges (front and rear photos),
# which also arches the windshield's and hatch's tops
SIDE = [(0.0, 0.79), (0.15, 0.80), (0.20, 0.838), (0.30, 0.86), (0.40, 0.8775), (0.70, 0.8775), (0.80, 0.871),
        (0.855, 0.866), (0.862, 0.836), (0.88, 0.814), (0.895, 0.79), (0.95, 0.765),
        (1.05, 0.72), (1.15, 0.665), (1.22, 0.625), (1.25, 0.605), (1.27, 0.592), (1.285, 0.57), (1.30, 0.525),
        (1.31, 0.46), (1.33, 0.30)]
SEC_MAX = 0.8775                             # the section's widest (Ford's 1,755 mm)
# the body's sides in plan (round 5, a straight-overhead photo of a late Fox sent by
# the owner, scratch only, read on its clean side; its rear matches the straight rear
# photo): the arches widest (their lips land on Ford's 1,755 mm), the doors a little
# in, the front fenders narrowing ahead of the front arch, and the rear quarters
# stepping in behind the rear arch to ~1.57 m at the tail lamps. The whole section
# moves in by the plan's inset, so the body line and the tuck keep their shape.
SIDE_PLAN = [(0.0, 0.785), (0.27, 0.785), (0.40, 0.79), (0.55, 0.81), (0.68, 0.83), (0.80, 0.84), (1.40, 0.845),
             (1.70, 0.85), (2.95, 0.85), (3.10, 0.845), (3.90, 0.845), (4.10, 0.825), (LENGTH, 0.82)]
# the top view (half-width by length), scaled to Ford's width: below the
# bumpers' top the bumpers (their rounded corners); above it the body, whose
# corners sweep back (side photo: the tail lamps wrap round to m 0.30, the
# amber corner lamps back to m 4.20) and whose tail panel stands at m 0.10
# the bumpers in plan (the owner, Dec 19: the old deep bow striped their faces):
# straight across the middle like the real GT's, the corners rounding back
# ~9 cm by d 0.75 (the side photo's outline needs that: its near corners sit
# inside the centre's tip); in section their top and bottom roll under (rear and side
# photos), so the edges step in a little in four thin bands
# round 5: the bumpers' corners only (the sides come from SIDE_PLAN); the rear's
# corner rounds over ~20 cm to the tail's narrower sides, the front bows ~2 cm by
# d 0.55 and its corners wrap ~13 cm back (overhead photo; the side photo's fit
# had both ends' corners a few cm too full)
BUMP_R = [(0.0, 0.40), (0.01, 0.52), (0.02, 0.60), (0.035, 0.66), (0.055, 0.71), (0.085, 0.75), (0.13, 0.775),
          (0.20, 0.79), (0.26, 0.85), (0.50, 1.0)]
BUMP_F = [(4.06, 1.0), (4.30, 0.82), (4.38, 0.81), (4.43, 0.79), (4.465, 0.76), (4.49, 0.72), (4.51, 0.68),
          (4.527, 0.63), (4.54, 0.57), (4.55, 0.50), (4.557, 0.42), (4.562, 0.30)]
def bump_band(inset):
    """the bumpers' corners with both ends stepped in by inset metres (their rolled edges)"""
    r = [(m + inset, w) for m, w in BUMP_R]; f = [(m - inset, w) for m, w in BUMP_F]
    return [(0.0, 0.0), (r[0][0] - 0.001, 0.0)] + r + f + [(f[-1][0] + 0.001, 0.0), (LENGTH, 0.0)]
PLAN = [(0.0, 0.33, bump_band(0.04)), (0.33, 0.36, bump_band(0.015)), (0.36, 0.56, bump_band(0.0)),
        (0.56, 0.58, bump_band(0.012)), (0.58, BUMP_TOP, bump_band(0.03)),
        (BUMP_TOP, 9.0, [(0.0, 0.0), (0.104, 0.0), (0.11, 0.30), (0.125, 0.40), (0.147, 0.50), (0.161, 0.60),
                         (0.172, 0.68), (0.19, 0.74), (0.22, 0.77), (0.27, 0.785), (0.35, 0.85), (0.60, 1.0),
                         (3.90, 1.0), (4.10, 0.85), (4.20, 0.815), (4.26, 0.80), (4.30, 0.775), (4.32, 0.74), (4.335, 0.69), (4.345, 0.62),
                         (4.355, 0.50), (4.362, 0.38), (4.366, 0.25), (4.369, 0.12), (4.372, 0.0)])]   # the lamp rows bow out a little at the middle
_NCOL = {}
def nhalf(x, z):
    """the section moved in by the plan's inset (full below the body line, fading out by the
    glass's foot), never wider above 0.70 m than the layer below; then the ends' plan bands"""
    if x not in _NCOL:
        m = cx(x); sh = SEC_MAX - lerp(SIDE_PLAN, m); cap = 9.0; out = []
        for zz in range(NZ):
            h = cz(zz)
            t = 1.0 if h <= 0.86 else max(0.0, 1.0 - (h - 0.86) / 0.09)
            w = halfwidth(h) - sh * t
            if h >= 0.70: cap = min(cap, w); w = cap
            for (h0, h1, T) in PLAN:
                if h0 <= h < h1: w = min(w, lerp(T, m))
            out.append(int(round(max(0.0, w) * VPM)))
        _NCOL[x] = out
    return _NCOL[x][z]
def round_edges():
    """the hood's raised centre: one cube up along its middle, from behind the cowl to
    where the nose turns down (front 3/4 photo: a soft ridge down the hood)"""
    for x in range(NX):
        m = cx(x)
        if not HOOD_RIDGE[0] <= m < HOOD_RIDGE[1] or top[x] + 1 >= NZ: continue
        hw = 0.30 - 0.08 * (m - HOOD_RIDGE[0]) / (HOOD_RIDGE[1] - HOOD_RIDGE[0])
        for y in range(NY):
            if dm(y) < hw and V[x, y, top[x]]: V[x, y, top[x] + 1] = 1
HOOD_RIDGE = (3.17, 4.22)
HOOD_HW = 0.62                               # the hood's shut lines, straight (top view)
WING = (0.20, 0.45)                          # the GT wing's blade over the hatch (side photo: trailing edge at m 0.20, top ~1.0)
WING_T = 0.05                                # the blade's thickness (side photo, at its tip)
def wing_top(m): return 1.00 - (m - WING[0]) * 0.04
COWL = (3.03, 3.10)                          # the black cowl vent below the windshield's foot
def ws_end(d):
    """the windshield's foot bows forward ~4 cm at the middle (round 5); the cowl follows it"""
    return WS[1] + 0.04 * max(0.0, 1.0 - (d / 0.62) ** 2)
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
        box(2.62, 2.80, 0.92, 1.04, 0.88, 0.975, 'trim', s)        # the side photo: m 2.62-2.80
        box(2.71, 2.80, 0.92, 0.98, 0.80, 0.88, 'trim', s)
    # the factory wing on the hatch (photos: a blade a few cm over the hatch's
    # tail, its leading edge nearly on the hatch, ends turned down onto it)
    for x in range(NX):
        m = cx(x)
        if not WING[0] <= m < WING[1]: continue
        zt = wing_top(m)
        for y in range(NY):
            d = dm(y)
            if d > 0.70: continue
            for z in range(NZ):
                h = cz(z)
                if d <= 0.68 and zt - WING_T <= h < zt: V[x, y, z] = 1    # the blade, ~1.36 wide (rear photo)
                elif 0.50 <= d <= 0.70 and WING[0] + 0.01 <= m < WING[1] - 0.01 and h < zt - WING_T and z > top[x]:
                    f = min(1.0, (d - 0.50) / 0.18) ** 2                 # round 5: the ends sweep down into the body
                    if h >= (zt - WING_T) - f * (zt - WING_T - surf(m)): V[x, y, z] = 1

def pre_colour():
    global G, PIL_C, FR_C
    PIL_C = cubes(0.06); FR_C = cubes(0.022)
    G = np.array([[glass_side(x, z) for z in range(NZ)] for x in range(NX)])
    global G0
    G0 = G.copy()                             # round 5: corners rounded ~6 cm (side photo: tight, not square)
    r = cubes(0.06); yy, xx = np.mgrid[-r:r + 1, -r:r + 1]
    G = scipy.ndimage.binary_opening(G, structure=(xx ** 2 + yy ** 2 <= r * r + r))
GL = (0.925, 1.265)                          # the side glass's foot and top (side photo; its black frame runs on to the roof's edge)
def quarter(m, h):
    """the quarter window: a big triangle behind the B-pillar, its rear edge along the hatch (side photo)"""
    if not (GL[0] <= h < GL[1] and m < 1.69): return False
    return m >= 0.88 + (h - GL[0]) / (GL[1] - GL[0]) * (1.53 - 0.88)
def glass_side(x, z):
    m, h = cx(x), cz(z)
    if GL[0] <= h < GL[1] and 1.77 <= m and x <= XF[z] - PIL_C - FR_C: return True     # the door glass
    return quarter(m, h)
def near_glass(x, z):
    for dx in (-1, 0, 1):
        for dz in (-1, 0, 1):
            if 0 <= x + dx < NX and 0 <= z + dz < NZ and G[x + dx, z + dz]: return True
    return False
LAMP_F = (0.607, 0.78)                       # the aero headlamps: from the bumper's seam to the hood's edge (front photo: they fill it; side photo 0.615-0.77 at the corner)
TAIL = (0.64, 0.795)                         # the tail lamps (side photo 0.64-0.79; the rear photo's plate fills the band)
CLAD = (0.475, 0.58)                         # the ground-effects band: its step line and its top joint (bumpers and doors)
def amber_side(m, h):
    """the amber corner lamp's side: a wedge, longest at its foot (side photo: back to m 4.20)"""
    return inside(h, LAMP_F[0], LAMP_F[1] - 0.015) and m >= 4.19 + (h - LAMP_F[0]) / (LAMP_F[1] - LAMP_F[0]) * 0.08
def slat(z):
    """the tail lamps' louvres: five slats, a cube of lens and a cube of black (the real lamp has six)"""
    return (z - col(TAIL[0] + 0.01)) % 2 == 0
def side_col(x, y, z):
    m, h = cx(x), cz(z)
    if y > NY - 1 or not (0 <= y < NY): return 'paint'
    if h >= 0.895 and m < 3.0:
        if G[x, z]: return 'glass'
        if G0[x, z]: return 'trim'                                              # the glass's rounded-off corners: frame
        if m >= 2.40 and x >= XF[z] - (PIL_C - 1): return 'paint'           # the A-pillar
        if near_glass(x, z) or (1.69 <= m < 1.77 and GL[0] <= h < GL[1]): return 'trim'   # black frames, the B-pillar
        if GL[1] <= h < GL[1] + 0.025 and 0.88 <= m < 2.45: return 'trim'     # the frame's top, up to the roof's edge
        return 'paint'
    if warch(x, z) == 'lip': return 'paint'
    if m >= 4.15 and inside(h, LAMP_F[0], LAMP_F[1]):                       # the corner lamp's side
        if dm(y) < 0.70: return front_col(x, y, z)                         # the lamp face's sideways steps (and the nose's)
        if amber_side(m, h): return 'amber'
        return 'paint'
    if m < 0.30 and inside(h, TAIL[0], TAIL[1]):                            # the tail lamps wrap round the corner
        if dm(y) < 0.78: return rear_col(x, y, z)
        if not inside(h, TAIL[0] + 0.01, TAIL[1] - 0.01) or m >= 0.285: return 'trim'
        return 'red' if slat(z) else 'trim'
    if z in (col(CLAD[0]), col(CLAD[1])): return 'seam'                       # the band's step and its top joint
    if inside(m, 1.74, 1.86) and inside(h, 0.80, 0.83): return 'trim'        # the door handle, at the door's back
    if sd(y) < 0 and ((x in (col(0.36), col(0.54)) and 0.63 <= h < 0.79) or (z in (col(0.63), col(0.79)) and 0.36 <= m < 0.54)):
        return 'seam'                                                       # the fuel door, right rear quarter, just ahead of the lamp (rear 3/4 photo)
    if h < 0.88 and h >= 0.24 and x in (col(1.665), col(2.98)): return 'seam'  # the door's shut lines (side photo)
    if inside(h, 0.30, BUMP_TOP) and x in (col(0.30), col(4.16)): return 'seam'   # the bumper covers' ends
    if 0.29 <= h < CLAD[0] and x == col(1.56 + (CLAD[0] - h) / (CLAD[0] - 0.29) * 0.10): return 'seam'   # the rocker's scoop ahead of the rear wheel
    return 'paint'
def glass_top(x, y, z, ends):
    n = N[x, z]; dd = abs(dyof(y))
    if dd > n - 0.5 - cubes(0.05): return 'paint'
    if dd > n - 0.5 - cubes(0.05) - FR_C or any(abs(cx(x) - e) < 0.03 for e in ends): return 'trim'
    return 'glass'
def hatch_top(x, y, z):
    """the hatch glass and its black border reach to ~8.5 cm inside the body's edge (rear photo: the sail
    panels beside it are ~8-9 cm across, the glass ~1.25 m wide at its foot), so the sail panels stay narrow"""
    m, dd = cx(x), abs(dyof(y))
    edge = N[x, z] - 0.5 - cubes(0.085)
    if dd > edge: return 'paint'
    if dd > edge - cubes(0.03) or abs(m - HATCH[0]) < 0.03 or abs(m - HATCH[1]) < 0.035: return 'trim'
    return 'glass'
def front_col(x, y, z):
    d, h = dm(y), cz(z)
    if h >= LAMP_F[1]: return 'paint'                                        # the hood's edge
    if LAMP_F[0] <= h < LAMP_F[1]:                                          # the aero headlamps, over the bumper
        if inside(h, LAMP_F[1] - 0.015, LAMP_F[1]): return 'seam' if d < 0.30 else 'trim'   # the hood's shut line, the lamps' top frames
        if d >= 0.30 and (h < LAMP_F[0] + 0.01 or inside(d, 0.30, 0.315)): return 'trim'   # the lamps' frames
        if d >= 0.70: return 'amber'
        if inside(d, 0.40, 0.415) or inside(d, 0.695, 0.71): return 'trim'   # between the lamps' sections
        if d >= 0.415: return 'lens'                                         # the main lamp: reflectors behind clear glass
        if d >= 0.30: return 'clear'                                         # the inner park lamp
        return 'paint'                                                      # the smooth nose (no grille)
    if inside(h, BUMP_TOP, BUMP_TOP + 0.01): return 'seam'                  # the bumper's top joint
    if h >= BUMP_TOP: return 'paint'                                         # the strip under the lamps
    fr = math.hypot(d - 0.56, h - 0.38)
    if fr < 0.045: return 'clear'                                            # the round fog lamps (front 3/4 photo)
    if fr < 0.062: return 'trim'                                             # their pockets
    if d < 0.46 and 0.34 <= h < 0.42: return 'trim' if z % 2 else 'grille'  # the slatted intake across the fascia
    return 'paint'
def rear_col(x, y, z):
    d, h = dm(y), cz(z)
    if h >= TAIL[1] + 0.02: return 'paint'                                   # the hatch's lip
    if TAIL[0] <= h < TAIL[1]:
        if d < 0.155 and TAIL[0] + 0.005 <= h < TAIL[1] - 0.005: return 'plate'   # the blank plate between the lamps
        if d < 0.19: return 'trim'
        if d >= 0.80: return 'paint'
        if inside(d, 0.36, 0.375) or inside(d, 0.555, 0.57) or not inside(h, TAIL[0] + 0.01, TAIL[1] - 0.01) or d >= 0.785:
            return 'trim'                                                    # three sections a side (rear photo), framed
        if not slat(z): return 'trim'                                        # the louvres
        if d < 0.36 and h >= TAIL[0] + 0.085: return 'lens'                  # the inner section's top slats: reversing lamps
        return 'red'
    if inside(h, BUMP_TOP, BUMP_TOP + 0.01): return 'seam'                  # the bumper's top joint
    return 'paint'
def surface_col(x, y, z, f):
    sx, tp, fr, rr, bt = f['sx'], f['tp'], f['fr'], f['rr'], f['bt']
    m, h = cx(x), cz(z)
    if m < WING[1] + 0.02 and z > top[x]:                                    # the wing
        if dm(y) < 0.145 and rr and m < WING[0] + 0.05 and h >= wing_top(m) - WING_T: return 'red'   # the third brake lamp, the blade's back
        return 'paint'
    if WS[0] <= m < ws_end(dm(y)) and h >= 0.91 and (tp or fr) and not sx: return glass_top(x, y, z, (WS[0], ws_end(dm(y))))
    if HATCH[0] <= m < HATCH[1] and h >= 0.90 and (tp or rr) and not sx: return hatch_top(x, y, z)
    if fr and m >= 4.15 and not tp: return front_col(x, y, z)
    if rr and m < 0.32 and not tp: return rear_col(x, y, z)
    if sx: return side_col(x, y, z)
    if tp:
        if ws_end(dm(y)) - 0.01 <= m < ws_end(dm(y)) + 0.06: return 'trim'     # the cowl vent, bowed with the glass
        dd = int(abs(dyof(y)))
        if COWL[1] <= m < 4.47 and h >= LAMP_F[1] and dd == col(HOOD_HW): return 'seam'  # the hood's shut lines
        if x == col(ws_end(dm(y)) + 0.06) and dm(y) < HOOD_HW: return 'seam'
        if m >= 4.15 and LAMP_F[0] <= h < LAMP_F[1]:                          # the raked lamps' upward steps
            return 'amber' if amber_side(m, h) and dm(y) >= 0.70 else front_col(x, y, z)
        if m < 0.32 and TAIL[0] <= h < TAIL[1] and dm(y) >= 0.19: return 'trim'
        return 'paint'
    if bt: return 'under'
    return 'paint'

def round_glass(m0, m1, r_m, slope):
    """round the corners of a top-facing glass (seen from above) by r_m metres along its surface:
    the glass cubes outside an opening of its outline turn to frame (slope: the surface's
    length per metre of run, so the corners stay round on the sloped glass)"""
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
    # round 5: the windshield's and hatch's corners rounded (front and rear photos)
    round_glass(WS[0], WS[1] + 0.05, 0.08, 1.16)
    round_glass(HATCH[0], HATCH[1], 0.08, 1.09)
    # the turn-down tailpipes under the rear bumper, one each side
    for x in range(NX):
        if not inside(cx(x), 0.10, 0.18): continue
        for y in range(NY):
            if not 0.44 <= dm(y) <= 0.52: continue
            for z in range(NZ):
                if inside(cz(z), 0.22, 0.28) and not V[x, y, z]: V[x, y, z] = ID['chrome']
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
            if cx(x) >= 4.15 and LAMP_F[0] <= cz(z) < LAMP_F[1]: VO[x, y, z] = ID['head']
    return VO

def part_of(x, y, z, c):
    h, d, m = cz(z), dm(y), cx(x)
    out = N[x, z] - 0.5 - abs(dyof(y))
    if c == 'chrome': return 'tips'
    if m < WING[1] + 0.02 and z > top[x]: return 'spoiler'
    if 2.62 <= m < 2.80 and 0.92 <= h < 1.04 and d > 0.79: return 'mirrors'
    if m >= 4.15 and LAMP_F[0] <= h < LAMP_F[1] and d >= 0.30 and c in ('clear', 'lens', 'amber', 'head', 'trim'): return 'lights_f'
    if m < 0.30 and TAIL[0] <= h < TAIL[1] and d >= 0.19 and c in ('red', 'lens', 'trim'): return 'lights_r'
    if c in ('well', 'int', 'seat', 'dash', 'glass'): return 'body'
    if h < BUMP_TOP + 0.01 and m >= 4.16: return 'bumper_f'                 # the cover, back to its joint at the fender
    if h < BUMP_TOP + 0.01 and m < 0.30: return 'bumper_r'
    if SKX[0] <= m < SKX[1] and h < CLAD[1] and out < cubes(0.05): return 'skirts'   # the ground-effects cladding
    if COWL[1] <= m < 4.47 and z >= top[x] - (cubes(0.045) - 1) and h >= LAMP_F[1] and abs(dyof(y)) < col(HOOD_HW): return 'hood'
    return 'body'
def mounts():
    return {
        'spoiler':     {'at': [0.32, 0, 0.995], 'faces': 'up', 'on': 'spoiler'},          # the factory wing's middle
        'roof_scoop':  {'at': [2.00, 0, round(surf(2.00), 3)], 'faces': 'up', 'on': 'body'},
        'hood_scoop':  {'at': [3.70, 0, round(surf(3.70) + 1 / VPM, 3)], 'faces': 'up', 'on': 'hood'},
        'tips':        {'at': [0.14, -0.48, 0.22], 'faces': 'down', 'on': 'bumper_r', 'pair': True},   # one each side
        'mirror_l':    {'at': [2.71, 0.88, 0.97], 'faces': 'left', 'on': 'body'},
        'mirror_r':    {'at': [2.71, -0.88, 0.97], 'faces': 'right', 'on': 'body'},
        'plate_r':     {'at': [0.11, 0, 0.7175], 'faces': 'back', 'on': 'body'},
        'hitch':       {'at': [0.05, 0, 0.30], 'faces': 'back', 'on': 'bumper_r'},
        'wheelie_bar': {'at': [0.62, 0, 0.30], 'faces': 'back', 'on': 'body'},
        'chute':       {'at': [0.0, 0, 0.47], 'faces': 'back', 'on': 'bumper_r'},
    }

WHEEL_VIEW = {'rim_r': 0.19, 'width': 0.225, 'style': 'turbine'}        # 225/60R15 on 15 x 7 turbines
HEADS = [[4.35, 0.55, 0.69], [4.35, -0.55, 0.69]]
PAGE = {
    'title': 'Voxel Fox Mustang GT',
    'search': 'A spinnable 3D voxel model of a late-1980s American hatchback muscle car with a wing and louvred tail lamps, built from small cubes like 3D pixel art, on a showroom turntable, with paints, night lights and a phone performance test.',
    'sub': "The 1987-93 GT hatch built from cubes, 66 to the metre, stock. Drag to turn it, pinch to zoom. Night turns the lamps on.",
    'night': 'Night, lamps on',
    'paints': [['Bright red', '#c01515'], ['Black', '#16161a'], ['Oxford white', '#f2f2ee'], ['Titanium silver', '#b8bcc2'],
               ['Deep blue', '#22356b'], ['Medium red', '#7a1424']],
    'facts': [['66', 'cubes per metre (a cube is 1.5 cm)'], ['4,562 x 1,755 x 1,323 mm', 'the real car (Ford)'],
              ['about 947,000', 'cubes in the body'], ['about 33,700', 'triangles once flat faces merge']],
    'notes': ['Shaped from Ford\'s figures and a four-view drawing (scaled to them), with the GT\'s own nose, bumpers, fog lamps, rockers, louvred tail lamps, glass, wing and turbine wheels fitted to photos of real 1989-93 GTs. Stock, no badges, a blank rear plate and no front plate.',
              'Parts shows how the car is cut for swappable parts later (the stock car is kit 0); the factory wing is its own part, and bolt-ons go on the pink mount points. Nothing here is in the game.'],
}
