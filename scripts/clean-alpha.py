from PIL import Image
from collections import deque
import glob

def clean(path):
    im = Image.open(path).convert('RGBA')
    w, h = im.size
    px = im.load()

    def bg(x, y):
        r, g, b, a = px[x, y]
        lo, hi = min(r, g, b), max(r, g, b)
        return a < 200 or (lo > 205 and hi - lo < 14)

    seen = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if not seen[y][x] and bg(x, y):
                seen[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not seen[y][x] and bg(x, y):
                seen[y][x] = True
                q.append((x, y))
    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx] and bg(nx, ny):
                seen[ny][nx] = True
                q.append((nx, ny))

    # keep only the biggest island of visible pixels
    mask = [[px[x, y][3] > 24 for x in range(w)] for y in range(h)]
    lab = [[0] * w for _ in range(h)]
    best, best_n, cur = None, 0, 0
    for sy in range(h):
        for sx in range(w):
            if not mask[sy][sx] or lab[sy][sx]:
                continue
            cur += 1
            n = 0
            dq = deque([(sx, sy)])
            lab[sy][sx] = cur
            while dq:
                x, y = dq.popleft()
                n += 1
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and mask[ny][nx] and not lab[ny][nx]:
                        lab[ny][nx] = cur
                        dq.append((nx, ny))
            if n > best_n:
                best_n, best = n, cur
    for y in range(h):
        for x in range(w):
            if lab[y][x] != best:
                px[x, y] = (0, 0, 0, 0)

    # tighten the bounding box
    im = im.crop(im.getbbox())
    im.save(path, 'WEBP', quality=92, method=6)
    return im.size

for f in sorted(glob.glob('src/assets/cases/*.webp')):
    print(f, clean(f))
