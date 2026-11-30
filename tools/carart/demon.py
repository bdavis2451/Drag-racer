#!/usr/bin/env python3
"""Dodge Challenger SRT Demon '18, pixel art for Pixel Drag.

Shape: traced from a true side photo of a 2016 Challenger Hellcat (same body)
on Wikimedia Commons, scaled to the real car (length 5,027 mm, wheelbase
2,951 mm, height 1,461 mm), with the Demon's parts (flares, hood scoop,
splitter, black sills). Only measurements come from the photo; the shading is
our own light model on a curved body surface, so the art is drawn, not copied.

Output: 44 px per metre (the game's art grid; shown 2 x 2 in the garage),
facing right, the tire circles cut out (the game draws its wheels there),
body paint as ramp steps p0 (brightest) .. p6 (darkest).
"""
import math
import numpy as np
from PIL import Image, ImageDraw

PXM = 0.044                    # art px per mm
L, HT = 5027, 1461
WB_F, WB_R = 968, 3919         # wheel centres, mm from the front
WHEEL_Z = 365                  # wheel centre height, mm
TIRE_R = 360                   # the cut circle (the game draws the tire)
ARCH_R = 430                   # the arch opening (Demon flares)
FLARE_W = 110                  # flare width outside the arch

# ---------------------------------------------------------------- photo -> mm
XA = [(48, 0), (203, WB_F), (720, WB_R), (897, L)]
def xmm(px):
    for (a, A), (b, B) in zip(XA, XA[1:]):
        if px <= b: return A + (B - A) * (px - a) / (b - a)
    return L
def ground(px): return 452 + (px - 203) * 10 / 517.0
VS = HT / (ground(500) - 218)
def zmm(px, py): return (ground(px) - py) * VS
def MM(pts): return [(xmm(x), zmm(x, y)) for x, y in pts]

SIL = MM([(60, 426), (50, 412), (47, 395), (47, 372), (48, 350), (50, 332), (54, 316), (58, 304), (64, 297),
          (100, 298), (160, 300), (220, 298), (270, 294), (298, 290), (330, 272), (360, 254), (390, 238), (415, 226),
          (440, 220), (480, 218), (520, 218), (560, 218), (600, 219), (630, 221), (645, 223), (660, 229), (680, 239),
          (700, 250), (720, 261), (740, 272), (760, 280), (780, 282), (810, 285), (840, 289), (860, 292), (876, 296),
          (886, 300), (890, 304), (894, 320), (896, 340), (895, 360), (892, 378), (888, 392), (883, 402), (878, 410),
          (860, 413), (830, 414), (800, 415), (650, 423), (280, 423), (140, 421), (90, 424)])
SIDE_GLASS = MM([(341, 295), (428, 234), (440, 230), (560, 229), (600, 231), (632, 236), (648, 258), (641, 295)])
WSHIELD = MM([(300, 290), (330, 272), (360, 254), (390, 238), (415, 226), (412, 232), (400, 251), (380, 264), (360, 277), (340, 290), (320, 293)])
DIVIDER = MM([(556, 229), (565, 229), (565, 296), (556, 296)])
SCOOP = MM([(205, 300), (160, 291), (120, 284), (96, 280), (86, 281), (84, 291), (86, 299)])
SCOOP_MOUTH = MM([(85, 282), (92, 281), (93, 296), (86, 297)])
SPOILER = MM([(848, 292), (880, 286), (891, 290), (887, 301), (860, 297)])
MIRROR = MM([(396, 292), (399, 278), (424, 275), (430, 286), (416, 295)])
MIRROR_ARM = MM([(408, 295), (420, 295), (420, 299), (408, 299)])
SPLITTER = MM([(46, 410), (58, 428), (150, 426), (150, 421), (60, 419)])
SILL = MM([(282, 414), (640, 414), (640, 424), (282, 424)])
GRILLE_HI = MM([(50, 302), (58, 300), (56, 352), (48, 352)])
GRILLE_LO = MM([(46, 362), (56, 362), (57, 404), (47, 404)])
HEADLAMP = MM([(49, 331), (60, 331), (60, 347), (49, 347)])
TAIL = MM([(886, 297), (896, 300), (896, 316), (887, 316)])
MARK_F = MM([(92, 376), (122, 376), (122, 383), (92, 383)])
MARK_R = MM([(816, 379), (848, 379), (848, 386), (816, 386)])
FUEL = (xmm(740), zmm(740, 297), 62)
DOOR_LINES = [MM([(330, 298), (332, 414)]), MM([(578, 297), (580, 414)])]
HANDLE = MM([(538, 312), (560, 312)])
CREASE = MM([(70, 336), (300, 334), (600, 331), (880, 327)])
BELT = MM([(55, 316), (150, 309), (298, 300), (341, 296), (641, 296), (760, 283), (880, 300)])
HEADREST = MM([(512, 266), (530, 252)])
SEATBACK = MM([(506, 296), (514, 268), (532, 268), (538, 296)])

# glass and trim colours from the game's existing sprites
GLASS = [(84, 72, 160), (60, 46, 140), (52, 40, 118), (40, 32, 92)]
GLASS_HI = (104, 96, 176)
FRAME = (16, 16, 26); TRIM = (24, 24, 30); SEAT = (26, 22, 60)
WELL = (30, 30, 36)
HEAD = (230, 234, 240); HEAD_D = (150, 156, 170)
TAILC = (200, 30, 40); TAIL_L = (246, 104, 104); TAIL_D = (120, 16, 24)
AMBER = (240, 150, 30); RED = (200, 30, 40)


def interp(pts, x):
    pts = sorted(pts)
    if x <= pts[0][0]: return pts[0][1]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x0 <= x <= x1: return y0 + (y1 - y0) * (x - x0) / max(1e-9, x1 - x0)
    return pts[-1][1]


class Art:
    def __init__(self):
        self.W = int(math.ceil(L * PXM)) + 6
        self.H = int(math.ceil((HT + 120) * PXM)) + 6
        self.paint = np.full((self.H, self.W), -1, int)       # ramp step or -1
        self.fixed = {}                                        # (x, y) -> rgb
        self.cut = np.zeros((self.H, self.W), bool)

    # mm -> px, front on the right
    def X(self, x): return 3 + (L - x) * PXM
    def Y(self, z): return 3 + (HT + 120 - z) * PXM
    def px(self, pts): return [(self.X(x), self.Y(z)) for x, z in pts]
    def mm(self, X, Y): return L - (X - 3) / PXM, HT + 120 - (Y - 3) / PXM

    def mask(self, pts=None, circle=None, ellipse=None, line=None):
        m = Image.new('1', (self.W, self.H), 0); d = ImageDraw.Draw(m)
        if pts: d.polygon(self.px(pts), fill=1)
        if circle:
            cx, cz, r = circle; d.ellipse([self.X(cx) - r * PXM, self.Y(cz) - r * PXM, self.X(cx) + r * PXM, self.Y(cz) + r * PXM], fill=1)
        if ellipse:
            (a, b) = ellipse; (x0, y0), (x1, y1) = self.px([a, b])
            d.ellipse([min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)], fill=1)
        if line: d.line(self.px(line), fill=1, width=1)
        return np.asarray(m, bool)

    # ------------------------------------------------------------ the light model
    def height(self, x, z, belt, crease):
        """How far the body side stands out toward the viewer (mm)."""
        zr = 235.0
        if z < zr:
            h = -55 * ((zr - z) / zr) ** 0.8                  # tucks under at the sill
        elif z < crease:
            h = 16 * math.sin(math.pi * (z - zr) / max(1, crease - zr))
        elif z < belt:
            t = (z - crease) / max(1, belt - crease)
            h = 6 - 80 * t * t                                # the shoulder rolls in to the belt
        else:
            h = -90 - 140 * (z - belt) / 500.0                # pillars lean in
        for cx in (WB_F, WB_R):                               # the Demon's bolt-on flares
            d = math.hypot(x - cx, z - WHEEL_Z)
            if ARCH_R <= d <= ARCH_R + FLARE_W and z > 210:
                h += 34 * math.cos(0.5 * math.pi * (d - ARCH_R) / FLARE_W)
        for s in (x, L - x):                                   # the ends turn away
            if s < 420: h -= 150 * ((420 - s) / 420.0) ** 2
        return h

    def shade(self, body):
        H, W = self.H, self.W
        hf = np.zeros((H, W))
        for Y in range(H):
            for X in range(W):
                if not body[Y, X]: continue
                x, z = self.mm(X + 0.5, Y + 0.5)
                hf[Y, X] = self.height(x, z, interp(BELT, x), interp(CREASE, x))
        # gradient in mm per mm (one px = 1/PXM mm)
        gy, gx = np.gradient(hf)
        gx *= PXM; gy *= PXM
        # normal: x toward the front (screen right), z up (screen up = -Y), n toward the viewer
        nx, nz, nn = -gx, gy, np.ones_like(hf)
        norm = np.sqrt(nx * nx + nz * nz + nn * nn); nx, nz, nn = nx / norm, nz / norm, nn / norm
        Lx, Lz, Ln = 0.30, 0.78, 0.55; l = math.sqrt(Lx * Lx + Lz * Lz + Ln * Ln); Lx, Lz, Ln = Lx / l, Lz / l, Ln / l
        Hx, Hz, Hn = Lx, Lz, Ln + 1; h_ = math.sqrt(Hx * Hx + Hz * Hz + Hn * Hn); Hx, Hz, Hn = Hx / h_, Hz / h_, Hn / h_
        diff = np.clip(nx * Lx + nz * Lz + nn * Ln, 0, 1)
        spec = np.clip(nx * Hx + nz * Hz + nn * Hn, 0, 1) ** 28
        I = 0.22 + 0.70 * diff + 0.45 * spec
        # surfaces seen edge-on from above: hood, roof, deck catch the sky
        for X in range(W):
            col = np.where(body[:, X])[0]
            if not len(col): continue
            top = col[0]
            for k in range(3):
                if top + k < H and body[top + k, X]: I[top + k, X] = max(I[top + k, X], 1.12 - 0.12 * k)
        # quantize to 7 steps, with a 2x2 ordered dither at the step edges
        bayer = np.array([[0.0, 0.5], [0.75, 0.25]]) - 0.375
        steps = [1.06, 0.94, 0.83, 0.71, 0.58, 0.44]          # p0 > 1.06 ... p6 below 0.44
        for Y in range(H):
            for X in range(W):
                if not body[Y, X]: continue
                v = I[Y, X]
                k = 0
                while k < 6 and v <= steps[k]: k += 1
                self.paint[Y, X] = k

    # ------------------------------------------------------------ the car
    def draw(self):
        body = self.mask(SIL) | self.mask(SCOOP) | self.mask(SPOILER) | self.mask(MIRROR)
        # flares: body colour reaching a little past the sill line
        for cx in (WB_F, WB_R):
            fl = self.mask(circle=(cx, WHEEL_Z, ARCH_R + FLARE_W)) & ~self.mask(circle=(cx, WHEEL_Z, ARCH_R))
            band = np.zeros_like(fl); band[: int(self.Y(205)), :] = True
            body |= fl & band & self.mask(pts=[(cx - 700, 205), (cx + 700, 205), (cx + 700, 1100), (cx - 700, 1100)])
        self.shade(body)
        P = lambda m, c: [self.fixed.__setitem__((int(x), int(y)), c) for y, x in zip(*np.where(m))]
        # the arches: the well, then the tire circle cut out
        for cx in (WB_F, WB_R):
            arch = self.mask(circle=(cx, WHEEL_Z, ARCH_R)) & body
            P(arch, WELL)
            self.cut |= self.mask(circle=(cx, WHEEL_Z, TIRE_R))
            # the flare lip: its edge dark, a highlight just outside
            for t in range(0, 181, 1):
                a = math.radians(t)
                for dr, k in ((0.5, 6), (1.5, 1), (2.5, 2)):
                    rr = ARCH_R * PXM + dr
                    X = int(round(self.X(cx) + math.cos(a) * rr)); Y = int(round(self.Y(WHEEL_Z) - math.sin(a) * rr))
                    if 0 <= X < self.W and 0 <= Y < self.H and body[Y, X] and (X, Y) not in self.fixed: self.paint[Y, X] = k
            # the flare's outer edge: a thin dark seam
            for t in range(10, 171, 1):
                a = math.radians(t); rr = (ARCH_R + FLARE_W) * PXM
                X = int(round(self.X(cx) + math.cos(a) * rr)); Y = int(round(self.Y(WHEEL_Z) - math.sin(a) * rr))
                if 0 <= X < self.W and 0 <= Y < self.H and body[Y, X] and self.paint[Y, X] < 4: self.paint[Y, X] = 4
        # glass: the side windows and the windshield's sliver
        g = self.mask(SIDE_GLASS); ys = np.where(g.any(axis=1))[0]
        for Y in ys:
            t = (Y - ys[0]) / max(1, ys[-1] - ys[0])
            c = GLASS[0] if t < 0.15 else GLASS[1] if t < 0.55 else GLASS[2] if t < 0.85 else GLASS[3]
            for X in np.where(g[Y])[0]: self.fixed[(int(X), int(Y))] = c
        for Y, X in zip(*np.where(g)):
            if (X + 2 * Y) % 19 in (0, 1) and Y > ys[0] + 1: self.fixed[(int(X), int(Y))] = GLASS_HI
        P(self.mask(ellipse=HEADREST) & g, SEAT); P(self.mask(SEATBACK) & g, GLASS[3])
        ws = self.mask(WSHIELD); P(ws, GLASS[1]); P(ws & self.edge(ws), FRAME)
        P(self.edge(g), FRAME)
        P(self.mask(DIVIDER), FRAME)
        # trim and black parts
        sc_m = self.mask(SCOOP_MOUTH); P(sc_m, FRAME)
        P(self.mask(SPOILER) & ~self.mask(SIL), TRIM)
        P(self.mask(SPLITTER), TRIM); P(self.mask(SILL), TRIM)
        P(self.mask(GRILLE_HI), FRAME); P(self.mask(GRILLE_LO), FRAME)
        mir = self.mask(MIRROR)
        for Y, X in zip(*np.where(mir)): self.fixed.pop((int(X), int(Y)), None); self.paint[Y, X] = 2
        top_rows = {}
        for Y, X in zip(*np.where(mir)): top_rows.setdefault(X, Y); top_rows[X] = min(top_rows[X], Y)
        for X, Y in top_rows.items(): self.paint[Y, X] = 1
        for Y, X in zip(*np.where(self.edge(mir))): self.paint[Y, X] = 6
        P(self.mask(MIRROR_ARM), TRIM)
        # lights
        hl = self.mask(HEADLAMP); P(hl, HEAD)
        rows = np.where(hl.any(axis=1))[0]
        if len(rows): P(hl & (np.arange(self.H)[:, None] >= rows[-1]), HEAD_D)
        tl = self.mask(TAIL); P(tl, TAILC); P(self.edge(tl), TAIL_D)
        P(self.mask(MARK_F), AMBER); P(self.mask(MARK_R), RED)
        # fuel door: a dark ring with a lit rim
        fx, fz, fr = FUEL
        ring = self.mask(circle=(fx, fz, fr)); P(ring, TRIM); P(self.mask(circle=(fx + 10, fz + 12, fr * 0.45)) & ring, (70, 72, 82))
        # shut lines, the handle
        for ln in DOOR_LINES:
            m = self.mask(line=ln) & body
            for Y, X in zip(*np.where(m)):
                if (X, Y) not in self.fixed: self.paint[Y, X] = 6
        hm = self.mask(line=HANDLE) & body
        for Y, X in zip(*np.where(hm)):
            self.paint[Y, X] = 6
            if Y + 1 < self.H and (X, Y + 1) not in self.fixed: self.paint[Y + 1, X] = 1
        # the outline: darkest paint, two px along the bottom
        solid = body | self.mask(SPLITTER)
        solid &= ~self.cut
        e = self.edge(solid)
        for Y, X in zip(*np.where(e)):
            if (X, Y) in self.fixed and self.fixed[(X, Y)] in (FRAME, TRIM): continue
            self.fixed.pop((int(X), int(Y)), None); self.paint[Y, X] = 6
        self.solid = solid
        return self

    def edge(self, m):
        e = np.zeros_like(m)
        e[:, 1:] |= m[:, 1:] & ~m[:, :-1]; e[:, :-1] |= m[:, :-1] & ~m[:, 1:]
        e[1:, :] |= m[1:, :] & ~m[:-1, :]; e[:-1, :] |= m[:-1, :] & ~m[1:, :]
        return e

    def render(self, paint_rgb, bg=(255, 0, 255), scale=1):
        ramp = ramp_of(paint_rgb)
        im = Image.new('RGBA' if bg is None else 'RGB', (self.W, self.H), (0, 0, 0, 0) if bg is None else bg); p = im.load()
        for Y in range(self.H):
            for X in range(self.W):
                if not self.solid[Y, X] and (X, Y) not in self.fixed: continue
                if self.cut[Y, X]: continue
                c = self.fixed.get((X, Y))
                if c is None and self.paint[Y, X] >= 0: c = ramp[self.paint[Y, X]]
                if c is not None: p[X, Y] = c if bg is not None else tuple(c) + (255,)
        return im.resize((self.W * scale, self.H * scale), Image.NEAREST) if scale > 1 else im

    def wheel_px(self):
        """wheel centres and the cut radius, in art px (for the game)."""
        return [(self.X(c), self.Y(WHEEL_Z), TIRE_R * PXM) for c in (WB_R, WB_F)]


def ramp_of(rgb):
    def mix(c, t, k): return tuple(int(round(c[i] + (t[i] - c[i]) * k)) for i in range(3))
    w, b = (255, 255, 255), (8, 8, 12)
    return [mix(rgb, w, 0.50), mix(rgb, w, 0.30), mix(rgb, w, 0.13), tuple(rgb), mix(rgb, b, 0.24), mix(rgb, b, 0.48), mix(rgb, b, 0.78)]


if __name__ == '__main__':
    a = Art().draw()
    for name, rgb in (('mango', (236, 120, 24)), ('b5blue', (36, 96, 200)), ('black', (52, 52, 58))):
        a.render(rgb).save('demon_%s.png' % name)
        a.render(rgb, scale=4).save('demon_%s_4x.png' % name)
        a.render(rgb, bg=None).save('demon_%s_alpha.png' % name)
    print(a.W, a.H, a.wheel_px())
