"""fit a three.js camera (pos, look-at, fov, roll) to landmarks picked in a photo
(python3 camfit.py fit.json [check.json]); fit.json may give "nxm", the model
grid's length in metres (nx / vpm from the car's JSON; default: the AE86 at 44)"""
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
def fit(pts, W, H, p0):
    P = np.array([three(*a) for a, _ in pts]); U = np.array([u for _, u in pts], float)
    r = least_squares(lambda p: (project(p, P, W, H) - U).ravel(), p0)
    return r.x, project(r.x, P, W, H) - U
if __name__ == '__main__':
    spec = json.load(open(sys.argv[1]))
    NXM = spec.get('nxm', NXM)
    p, res = fit([(tuple(a), b) for a, b in spec['pts']], spec['W'], spec['H'], np.array(spec['p0'], float))
    print('pos', np.round(p[:3], 1).tolist(), 'at', np.round(p[3:6], 1).tolist(), 'fov %.1f roll %.3f' % (p[6], p[7]))
    for (a, b), e in zip(spec['pts'], res): print(a, b, 'err', np.round(e, 1).tolist())
    if len(sys.argv) > 2:
        chk = json.load(open(sys.argv[2]))
        for a in chk: print('check', a, np.round(project(p, [three(*a)], spec['W'], spec['H'])[0], 0).tolist())
