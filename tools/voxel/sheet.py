"""lay shots out on one labelled sheet: python3 sheet.py out.png cols 'label=file.png' ...
(a small file, e.g. a race-size shot, is blown up 3x with hard pixels so it can be judged)"""
import sys
from PIL import Image, ImageDraw
out, cols = sys.argv[1], int(sys.argv[2])
items = [a.split('=', 1) for a in sys.argv[3:]]
ims = []
for lab, f in items:
    im = Image.open(f).convert('RGB')
    if im.width < 400: im = im.resize((im.width * 3, im.height * 3), Image.NEAREST)
    ims.append((lab, im))
cw = max(im.width for _, im in ims); rows = (len(ims) + cols - 1) // cols
rh = [max(im.height for _, im in ims[r * cols:(r + 1) * cols]) for r in range(rows)]
S = Image.new('RGB', (cw * cols, sum(rh)), (14, 16, 20)); d = ImageDraw.Draw(S)
y = 0
for r in range(rows):
    for c, (lab, im) in enumerate(ims[r * cols:(r + 1) * cols]):
        x = c * cw + (cw - im.width) // 2; S.paste(im, (x, y))
        d.rectangle([c * cw, y, c * cw + 8 * len(lab) + 10, y + 18], fill=(0, 0, 0)); d.text((c * cw + 5, y + 3), lab, fill=(255, 255, 255))
    y += rh[r]
S.save(out); print(out, S.size)
