"""Cut a studio shot on a seamless light background out to a transparent PNG/WEBP.

Distance-from-corner-colour flood fill with a soft edge, keep the largest island,
crop to the visible bbox.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from collections import deque


def cut(src, dst, hard=10.0, soft=26.0, pad=2):
    im = Image.open(src).convert('RGB')
    a = np.asarray(im).astype(np.int16)
    h, w, _ = a.shape
    corners = [a[2, 2], a[2, w - 3], a[h - 3, 2], a[h - 3, w - 3]]
    bg = np.median(np.array(corners), axis=0)
    dist = np.sqrt(((a - bg) ** 2).sum(axis=2))
    lum = a.mean(axis=2)
    sat = a.max(axis=2) - a.min(axis=2)
    near = (dist < soft) | ((sat < 16) & (lum > 200))

    # flood fill background from the border
    seen = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if near[y, x] and not seen[y, x]:
                seen[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if near[y, x] and not seen[y, x]:
                seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not seen[ny, nx] and near[ny, nx]:
                seen[ny, nx] = True; q.append((ny, nx))

    # silhouette from the dark bumper (every case has one), holes filled, feathered
    core = ((sat > 18) | (lum < 80)).astype(np.uint8)
    dark = core
    small = Image.fromarray(dark * 255, 'L').resize((160, 240), Image.NEAREST)
    sa = np.asarray(small) > 128
    sh, sw = sa.shape
    best = np.zeros_like(sa); seen2 = np.zeros_like(sa)
    for yy in range(sh):
        for xx in range(sw):
            if sa[yy, xx] and not seen2[yy, xx]:
                comp = []; qq = deque([(yy, xx)]); seen2[yy, xx] = True
                while qq:
                    cy, cx = qq.popleft(); comp.append((cy, cx))
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < sh and 0 <= nx < sw and sa[ny, nx] and not seen2[ny, nx]:
                            seen2[ny, nx] = True; qq.append((ny, nx))
                if len(comp) > best.sum():
                    best = np.zeros_like(sa)
                    for cy, cx in comp: best[cy, cx] = True
    mask = np.asarray(Image.fromarray(best.astype(np.uint8) * 255, 'L').resize((w, h), Image.BILINEAR)) > 100
    outside = np.zeros((h, w), dtype=bool); qq = deque()
    for x in range(w):
        for y in (0, h - 1):
            if not mask[y, x] and not outside[y, x]: outside[y, x] = True; qq.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if not mask[y, x] and not outside[y, x]: outside[y, x] = True; qq.append((y, x))
    while qq:
        y, x = qq.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not mask[ny, nx] and not outside[ny, nx]:
                outside[ny, nx] = True; qq.append((ny, nx))
    mask = mask | (~outside)
    alpha_img = Image.fromarray((mask * 255).astype(np.uint8), 'L')
    alpha_img = alpha_img.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(7))
    # re-fill after the opening so interior detail is not punched out
    m2 = np.asarray(alpha_img) > 128
    outside2 = np.zeros_like(m2); qq = deque()
    for x in range(w):
        for y in (0, h - 1):
            if not m2[y, x] and not outside2[y, x]: outside2[y, x] = True; qq.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if not m2[y, x] and not outside2[y, x]: outside2[y, x] = True; qq.append((y, x))
    while qq:
        y, x = qq.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not m2[ny, nx] and not outside2[ny, nx]:
                outside2[ny, nx] = True; qq.append((ny, nx))
    alpha_img = Image.fromarray(((m2 | (~outside2)) * 255).astype(np.uint8), 'L')
    alpha_img = alpha_img.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.9))
    out = im.convert('RGBA'); out.putalpha(alpha_img)
    bbox = alpha_img.point(lambda v: 255 if v > 24 else 0).getbbox()
    if bbox:
        x0, y0, x1, y1 = bbox
        x0 = max(0, x0 - pad); y0 = max(0, y0 - pad)
        x1 = min(w, x1 + pad); y1 = min(h, y1 + pad)
        out = out.crop((x0, y0, x1, y1))
    # normalise onto one canvas so every cut-out renders at the same scale
    out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    cw, ch = 620, 1265
    k = min((ch - 8) / out.height, (cw - 8) / out.width)
    out = out.resize((max(1, round(out.width * k)), max(1, round(out.height * k))), Image.LANCZOS)
    canvas = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
    canvas.alpha_composite(out, ((cw - out.width) // 2, (ch - out.height) // 2))
    out = canvas
    out.save(dst, 'WEBP', quality=94, method=6)
    print('cut', src, '->', dst, out.size)


if __name__ == '__main__':
    for p in sys.argv[1:]:
        src, dst = p.split(':')
        cut(src, dst)
