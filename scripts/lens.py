"""Fill the transparent camera cut-out of a case photo with a rendered camera module."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from collections import deque


def hole_mask(alpha, thr=40):
    h, w = alpha.shape
    trans = alpha < thr
    seen = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if trans[y, x] and not seen[y, x]:
                seen[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if trans[y, x] and not seen[y, x]:
                seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not seen[ny, nx] and trans[ny, nx]:
                seen[ny, nx] = True; q.append((ny, nx))
    return trans & (~seen)


def lens(size, glass=(26, 30, 38), ring=(58, 58, 64)):
    n = size
    yy, xx = np.mgrid[0:n, 0:n]
    cx = cy = (n - 1) / 2
    r = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / (n / 2)
    img = np.zeros((n, n, 4), dtype=np.uint8)
    ringc = np.array(ring, dtype=np.float32)
    glassc = np.array(glass, dtype=np.float32)
    # body of the lens
    body = np.where(r < 1.0, 1.0, 0.0)
    # outer ring band
    band = ((r > 0.74) & (r < 1.0)).astype(np.float32)
    # glass centre with a soft highlight at upper-left
    hl = np.clip(1.0 - np.sqrt((xx - n * 0.36) ** 2 + (yy - n * 0.34) ** 2) / (n * 0.42), 0, 1) ** 2
    for c in range(3):
        base = glassc[c] * (1 - band) + ringc[c] * band
        base = base + (200 - base) * hl * 0.55 * (1 - band)
        # subtle vignette toward the rim
        base = base * (1 - 0.35 * np.clip((r - 0.45) / 0.55, 0, 1))
        img[..., c] = np.clip(base, 0, 255).astype(np.uint8)
    img[..., 3] = (np.clip(body, 0, 1) * 255).astype(np.uint8)
    return Image.fromarray(img, 'RGBA')


def process(path):
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)
    alpha = a[..., 3]
    hm = hole_mask(alpha)
    ys, xs = np.where(hm)
    if len(xs) == 0:
        print('no hole', path); return
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    W, H = x1 - x0 + 1, y1 - y0 + 1

    plate = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(plate)
    # phone body seen through the cut-out: dark matte with a soft vertical gradient
    grad = Image.new('RGBA', (W, H))
    gd = ImageDraw.Draw(grad)
    for yy in range(H):
        t = yy / max(H - 1, 1)
        v = int(30 + 16 * (1 - t))
        gd.line([(0, yy), (W, yy)], fill=(v, v, v + 2, 255))
    # plateau inside the cut-out, slightly inset
    inset = int(min(W, H) * 0.045)
    mask = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mask).rounded_rectangle([inset, inset, W - 1 - inset, H - 1 - inset], radius=int(min(W, H) * 0.26), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(max(1, int(min(W, H) * 0.012))))
    grad.putalpha(mask)
    plate.paste(grad, (x0, y0), grad)

    # lenses
    specs = [
        (0.295, 0.285, 0.215),
        (0.295, 0.715, 0.215),
        (0.715, 0.355, 0.235),
    ]
    for fx, fy, fr in specs:
        r = int(fr * W)
        l = lens(2 * r)
        px = int(x0 + fx * W - r)
        py = int(y0 + fy * H - r)
        # soft shadow under each lens
        sh = Image.new('RGBA', (2 * r + 8, 2 * r + 8), (0, 0, 0, 0))
        ImageDraw.Draw(sh).ellipse([4, 6, 2 * r + 4, 2 * r + 6], fill=(0, 0, 0, 110))
        sh = sh.filter(ImageFilter.GaussianBlur(max(2, r // 6)))
        plate.alpha_composite(sh, (px - 4, py - 4))
        plate.alpha_composite(l, (px, py))
    # flash + lidar dot
    for fx, fy, fr in ((0.72, 0.80, 0.055), (0.53, 0.90, 0.032)):
        r = int(fr * W)
        cxp, cyp = int(x0 + fx * W), int(y0 + fy * H)
        dd = ImageDraw.Draw(plate)
        dd.ellipse([cxp - r, cyp - r, cxp + r, cyp + r], fill=(196, 198, 205, 255))
        dd.ellipse([cxp - r // 2, cyp - r // 2, cxp + r // 2, cyp + r // 2], fill=(150, 154, 166, 255))

    # clip the module to the hole and composite under the case
    hm_img = Image.fromarray((hm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))
    plate.putalpha(Image.composite(plate.getchannel('A'), Image.new('L', im.size, 0), hm_img))
    out = Image.alpha_composite(plate, im)
    out.save(path, 'WEBP', quality=92, method=6)
    print('filled', path, W, H)


if __name__ == '__main__':
    for p in sys.argv[1:]:
        process(p)
