"""Cut a studio shot on a seamless light background out to a transparent WEBP.

The silhouette is built from the case core (saturated fabric + dark bumper),
row by row: per-row extents, outlier-clamped, slightly dilated so the bumper's
specular rim is kept, then a 1px anti-aliased edge. No low-res upscaling, so
the edge is pixel-accurate and smooth.
"""
import sys

import numpy as np
from PIL import Image, ImageFilter


def cut(src, dst):
    im = Image.open(src).convert('RGB')
    a = np.asarray(im).astype(np.int16)
    h, w, _ = a.shape
    lum = a.mean(axis=2)
    sat = a.max(axis=2) - a.min(axis=2)
    core = lum < 90

    xf = np.full(h, -1)
    xl = np.full(h, -1)
    for y in range(h):
        idx = np.where(core[y])[0]
        if idx.size:
            xf[y] = idx[0]
            xl[y] = idx[-1]
    rows = np.where(xf >= 0)[0]
    if rows.size == 0:
        raise SystemExit('empty mask: ' + src)

    # rolling median over 11 rows, then clamp fringe spikes back to the body
    win = 11
    pad = win // 2
    def roll(v):
        p = np.pad(v.astype(float), pad, mode='edge')
        return np.array([np.median(p[i:i + win]) for i in range(len(v))])
    mf = roll(xf)
    ml = roll(xl)
    xf = np.maximum(xf, mf - 4)
    xl = np.minimum(xl, ml + 4)

    mask = np.zeros((h, w), dtype=np.uint8)
    for y in rows:
        x0 = max(0, int(xf[y]) - 2)
        x1 = min(w, int(xl[y]) + 3)
        mask[y, x0:x1] = 255

    alpha = Image.fromarray(mask, 'L').filter(ImageFilter.GaussianBlur(1.0))
    out = im.convert('RGBA')
    out.putalpha(alpha)
    bb = alpha.point(lambda v: 255 if v > 16 else 0).getbbox()
    if bb:
        out = out.crop(bb)

    # one canvas for every colour so they render at the same scale
    cw, ch = 620, 1265
    k = min((ch - 8) / out.height, (cw - 8) / out.width)
    out = out.resize((max(1, round(out.width * k)), max(1, round(out.height * k))), Image.LANCZOS)
    canvas = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
    canvas.alpha_composite(out, ((cw - out.width) // 2, (ch - out.height) // 2))
    canvas.save(dst, 'WEBP', quality=95, method=6)
    print('cut', src, '->', dst, canvas.size)


if __name__ == '__main__':
    for p in sys.argv[1:]:
        src, dst = p.split(':')
        cut(src, dst)
