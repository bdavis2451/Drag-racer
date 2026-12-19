"""bend a render the way the photo's lens bends (camfit.py's "k"), so the overlay compares like with like:
python3 distort.py render.png out.png k1 [k2] [shift_x shift_y]
The render is a perfect (pinhole) picture; this moves each pixel outward or inward about the lens centre
(the picture's centre plus shoot.js's "shift"): photo = c + (p - c)(1 + k1 r^2 + k2 r^4), r over the
half-diagonal. Negative k1 is barrel (a phone's or a wide lens's bow), positive pincushion."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]
a = [float(v) for v in sys.argv[3:]] + [0.0] * 4
k1, k2, sx, sy = a[0], a[1], a[2], a[3]
im = np.array(Image.open(src).convert('RGB')).astype(float); H, W = im.shape[:2]
c = np.array([W / 2 + sx, H / 2 + sy]); R = np.hypot(W, H) / 2
yy, xx = np.mgrid[0:H, 0:W].astype(float)
Ud = np.stack([xx.ravel(), yy.ravel()], 1); U = Ud.copy()
for _ in range(30):                               # each photo pixel: where it sits in the straight (pinhole) render
    d = U - c; r2 = (d ** 2).sum(1, keepdims=True) / R ** 2
    U = c + (Ud - c) / (1 + k1 * r2 + k2 * r2 ** 2)
o = np.stack([ndimage.map_coordinates(im[:, :, i], [U[:, 1], U[:, 0]], order=1, mode='nearest').reshape(H, W) for i in range(3)], 2)
Image.fromarray(o.clip(0, 255).astype(np.uint8)).save(out); print(out, 'k1 %.4f k2 %.4f' % (k1, k2))
