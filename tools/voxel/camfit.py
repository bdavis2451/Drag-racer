"""fit a three.js camera (pos, look-at, fov, roll) to landmarks picked in a photo
(python3 camfit.py fit.json [check.json]); fit.json may give "nxm", the model
grid's length in metres (nx / vpm from the car's JSON; default: the AE86 at 44).
A cropped or long-lens photo (Brandon's idea, Dec 19): give "shift": true to
match the photo's own camera instead of forcing it flat: the fit tries a
range of lenses (fov) and lets the lens centre sit off the picture's centre
(the crop), then prints the camera with "shift" [px right, px down] for
shoot.js (the viewer renders the same off-centre window)."""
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
    for (a, b), e in zip(spec['pts'], res): print(a, b, 'err', np.round(e, 1).tolist())
    if len(sys.argv) > 2:
        chk = json.load(open(sys.argv[2]))
        for a in chk: print('check', a, np.round(project(p, [three(*a)], spec['W'], spec['H'])[0], 0).tolist())
