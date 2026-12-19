"""fit a three.js camera (pos, look-at, fov, roll) to landmarks picked in a photo
(python3 camfit.py fit.json [check.json]); fit.json may give "nxm", the model
grid's length in metres (nx / vpm from the car's JSON; default: the AE86 at 44).
A cropped or long-lens photo (the owner's idea, Dec 19): give "shift": true to
match the photo's own camera instead of forcing it flat: the fit tries a
range of lenses (fov) and lets the lens centre sit off the picture's centre
(the crop), then prints the camera with "shift" [px right, px down] for
shoot.js (the viewer renders the same off-centre window).
Lens distortion (the owner, Dec 19): phone and wide lenses bow straight lines
(barrel), worst near the frame's edges. Give "lines": lists of photo points
along things known to be straight (a painted line, a kerb, a building's
edge, a rocker): the fit first measures the bow (k1, with "k2": true also
k2) from those lines alone, then fits the camera through that lens and
prints "k" for distort.py, which bends the render the same way before the
overlay. "distort": true lets the camera fit refine k1 too (the lines
still hold it). Radial model about the lens centre (the picture's centre
plus "shift"): p_photo = c + (p - c)(1 + k1 r^2 + k2 r^4), r = |p - c| / the
half-diagonal."""
import sys, json, numpy as np
from scipy.optimize import least_squares
NXM = 185 / 44.0                                    # the 44 grid's length in metres
def three(m, s, h): return np.array([22 * (m - NXM / 2), 22 * h, -22 * s])   # the viewer's units: 22 a metre, centred on the grid
def project(p, P, W, H):
    pos, at, fov, roll = p[:3], p[3:6], p[6], p[7]
    f = (H / 2) / np.tan(np.radians(fov) / 2)
    zc = at - pos; zc /= np.linalg.norm(zc)          # forward
    xc = np.cross(zc, [0, 1, 0]); xc /= np.linalg.norm(xc)
    yc = np.cross(xc, zc)
    c, s = np.cos(roll), np.sin(roll)
    xr, yr = c * xc + s * yc, -s * xc + c * yc
    out = []
    for q in P:
        v = q - pos
        out.append([W / 2 + f * v.dot(xr) / v.dot(zc), H / 2 - f * v.dot(yr) / v.dot(zc)])
    return np.array(out)
def distort(U, k, c, R):
    d = U - c; r2 = (d ** 2).sum(1, keepdims=True) / R ** 2
    return c + d * (1 + k[0] * r2 + k[1] * r2 ** 2)
def undistort(Ud, k, c, R):
    U = Ud.copy()
    for _ in range(30):
        d = U - c; r2 = (d ** 2).sum(1, keepdims=True) / R ** 2
        U = c + (Ud - c) / (1 + k[0] * r2 + k[1] * r2 ** 2)
    return U
def line_res(lines, k, c, R):
    """each line's points, undistorted, against their own best straight line (perpendicular px)"""
    out = []
    for L in lines:
        P = undistort(np.array(L, float), k, c, R); m = P.mean(0)
        _, _, vt = np.linalg.svd(P - m); out.append((P - m).dot(vt[1]))
    return np.concatenate(out) if out else np.zeros(0)
def sagitta(L, k, c, R):
    """how far a line's middle bows off the chord between its ends, in px"""
    P = undistort(np.array(L, float), k, c, R); a, b = P[0], P[-1]; t = (b - a) / np.linalg.norm(b - a)
    dv = P - a; off = dv[:, 0] * t[1] - dv[:, 1] * t[0]
    return float(np.polyval(np.polyfit(np.arange(len(off)), off, 2), (len(off) - 1) / 2) - (off[0] + off[-1]) / 2)
def plumb(lines, W, H, c, two=False):
    R = np.hypot(W, H) / 2
    def res(q): return line_res(lines, (q[0], q[1] if two else 0.0), c, R)
    r = least_squares(res, [0.0, 0.0] if two else [0.0])
    k = (r.x[0], r.x[1] if two else 0.0)
    return k, res(np.zeros(2)), res(r.x)
def fit_shift(pts, W, H, p0):
    """the photo's own camera: for each lens, fit position, aim and the lens centre's offset
    (a small pull keeps the aim doing the turning); the best lens wins"""
    P = np.array([three(*a) for a, _ in pts]); U = np.array([u for _, u in pts], float)
    best = None
    for fov in (4, 6, 8, 10, 13, 16, 20, 25, 30, 36, 44):
        d = (H / 2) / np.tan(np.radians(fov) / 2) / 900      # start farther back for a longer lens
        q0 = np.r_[np.array(p0[:3]) * max(1, d), p0[3:6], 0, 0, 0]
        def res(q): return np.r_[(project(np.r_[q[:6], fov, q[8]], P, W, H) + q[6:8] - U).ravel(), 0.02 * q[6:8]]
        r = least_squares(res, q0)
        e = project(np.r_[r.x[:6], fov, r.x[8]], P, W, H) + r.x[6:8] - U
        rms = float(np.sqrt((e ** 2).mean()))
        if best is None or rms < best[0]: best = (rms, fov, r.x, e)
    return best
def fit(pts, W, H, p0):
    P = np.array([three(*a) for a, _ in pts]); U = np.array([u for _, u in pts], float)
    r = least_squares(lambda p: (project(p, P, W, H) - U).ravel(), p0)
    return r.x, project(r.x, P, W, H) - U
if __name__ == '__main__':
    spec = json.load(open(sys.argv[1]))
    NXM = spec.get('nxm', NXM)
    W, H = spec['W'], spec['H']; R = np.hypot(W, H) / 2; c0 = np.array([W / 2, H / 2])
    K = (0.0, 0.0)
    if spec.get('lines'):
        K, before, after = plumb(spec['lines'], W, H, c0, spec.get('k2', False))
        print('lens bow from %d straight lines: k1 %.4f k2 %.4f; lines off straight rms %.2f px -> %.2f px' % (
            len(spec['lines']), K[0], K[1], np.sqrt((before ** 2).mean()), np.sqrt((after ** 2).mean())))
        for L in spec['lines']: print('  line of %d points: bow %.2f px as shot, %.2f px with the lens taken out' % (len(L), sagitta(L, (0, 0), c0, R), sagitta(L, K, c0, R)))
        # the camera through that lens: undistort the picked points, fit as before, report k for distort.py
        spec['pts'] = [[a, undistort(np.array([b], float), K, c0, R)[0].tolist()] for a, b in spec['pts']]
        if spec.get('check'): spec['check'] = [[a, undistort(np.array([b], float), K, c0, R)[0].tolist()] for a, b in spec['check']]
        if spec.get('distort'):
            # let the camera's points pull on k1 as well: the smallest sum of the points' and the lines' misses wins
            raw = json.load(open(sys.argv[1]))['pts']; best = None
            for k1 in np.linspace(K[0] - 0.3, K[0] + 0.3, 61):
                kk = (k1, K[1]); P = [[a, undistort(np.array([b], float), kk, c0, R)[0].tolist()] for a, b in raw]
                if spec.get('shift'): e = fit_shift([(tuple(a), b) for a, b in P], W, H, np.array(spec['p0'], float))[3]
                else: e = fit([(tuple(a), b) for a, b in P], W, H, np.array(spec['p0'], float))[1]
                cost = (e ** 2).sum() + (line_res(spec['lines'], kk, c0, R) ** 2).sum()
                if best is None or cost < best[0]: best = (cost, kk, P)
            K = best[1]; spec['pts'] = best[2]
            print('with the camera fit too: k1 %.4f (lines off straight rms %.2f px)' % (K[0], np.sqrt((line_res(spec['lines'], K, c0, R) ** 2).mean())))
        print('k', [round(float(K[0]), 5), round(float(K[1]), 5)], '(python3 distort.py render.png out.png k1 k2 [shift_x shift_y])')
    if spec.get('shift'):
        rms, fov, q, e = fit_shift([(tuple(a), b) for a, b in spec['pts']], spec['W'], spec['H'], np.array(spec['p0'], float))
        print('pos', np.round(q[:3], 1).tolist(), 'at', np.round(q[3:6], 1).tolist(), 'fov', fov, 'shift', np.round(q[6:8], 1).tolist(), 'roll %.4f' % q[8], 'rms %.1f' % rms)
        for (a, b), ee in zip(spec['pts'], e): print('fit', a, b, 'err', np.round(ee, 1).tolist())
        # "check": points left out of the fit (e.g. the wheel centres), to see where they land
        for a, b in spec.get('check', []):
            u = project(np.r_[q[:6], fov, q[8]], [three(*a)], spec['W'], spec['H'])[0] + q[6:8]
            print('check', a, b, 'lands', np.round(u, 1).tolist(), 'off', np.round(u - np.array(b), 1).tolist())
        sys.exit()
    p, res = fit([(tuple(a), b) for a, b in spec['pts']], spec['W'], spec['H'], np.array(spec['p0'], float))
    print('pos', np.round(p[:3], 1).tolist(), 'at', np.round(p[3:6], 1).tolist(), 'fov %.1f roll %.3f' % (p[6], p[7]))
    for (a, b), e in zip(spec['pts'], res): print(a, np.round(b, 1).tolist(), 'err', np.round(e, 1).tolist())
    for a, b in spec.get('check', []):
        u = project(p, [three(*a)], W, H)[0]
        print('check', a, np.round(b, 1).tolist(), 'lands', np.round(u, 1).tolist(), 'off', np.round(u - np.array(b), 1).tolist())
    if len(sys.argv) > 2:
        chk = json.load(open(sys.argv[2]))
        for a in chk: print('check', a, np.round(project(p, [three(*a)], spec['W'], spec['H'])[0], 0).tolist())
