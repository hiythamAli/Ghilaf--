from PIL import Image
from collections import deque
import glob

for f in sorted(glob.glob('src/assets/cases/*.webp')):
    im = Image.open(f).convert('RGBA')
    w, h = im.size
    px = im.load()
    seen = [[False]*w for _ in range(h)]
    holes = 0
    for sy in range(h):
        for sx in range(w):
            if seen[sy][sx]:
                continue
            r, g, b, a = px[sx, sy]
            white = a > 200 and r > 246 and g > 246 and b > 244 and (max(r, g, b) - min(r, g, b)) < 10
            if not white:
                seen[sy][sx] = True
                continue
            comp = []
            dq = deque([(sx, sy)])
            seen[sy][sx] = True
            border = False
            while dq:
                x, y = dq.popleft()
                comp.append((x, y))
                if x <= 1 or y <= 1 or x >= w-2 or y >= h-2:
                    border = True
                for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    nx, ny = x+dx, y+dy
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx]:
                        r2, g2, b2, a2 = px[nx, ny]
                        if a2 > 200 and r2 > 246 and g2 > 246 and b2 > 244 and (max(r2,g2,b2)-min(r2,g2,b2)) < 10:
                            seen[ny][nx] = True
                            dq.append((nx, ny))
            if not border and len(comp) > 500:
                holes += 1
                for x, y in comp:
                    px[x, y] = (0, 0, 0, 0)
    im.save(f, 'WEBP', quality=95, method=6)
    print(f, im.size, 'holes', holes)
