from PIL import Image
from collections import deque

def lum(p): return (p[0]*299 + p[1]*587 + p[2]*114) // 1000
def bgish(p):
    r,g,b,a = p
    return a > 120 and lum(p) > 196 and (max(r,g,b)-min(r,g,b)) < 26

def clean(src, dst, soft=True, box=True):
    im = Image.open(src).convert('RGBA')
    w,h = im.size; px = im.load()
    seen = [[False]*w for _ in range(h)]; q = deque()
    for x in range(w):
        for y in (0, h-1):
            if not seen[y][x] and bgish(px[x,y]): seen[y][x]=True; q.append((x,y))
    for y in range(h):
        for x in (0, w-1):
            if not seen[y][x] and bgish(px[x,y]): seen[y][x]=True; q.append((x,y))
    while q:
        x,y = q.popleft()
        r,g,b,a = px[x,y]
        if soft:
            L = lum((r,g,b,255))
            al = max(0, min(255, int((250 - L) * 255 / 54)))
            px[x,y] = (r,g,b,al)
        else:
            px[x,y] = (0,0,0,0)
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            nx,ny = x+dx,y+dy
            if 0<=nx<w and 0<=ny<h and not seen[ny][nx] and bgish(px[nx,ny]):
                seen[ny][nx]=True; q.append((nx,ny))
    if box:
        bbox = im.getbbox()
        if bbox: im = im.crop(bbox)
    im.save(dst, 'WEBP', quality=94, method=6)
    return im.size

print('hero', clean('/downloads/hero-patches.png', 'src/assets/landing-patches.webp', soft=True))
for n in ['palestine','arabic','coffee','sport','cars','gym','life']:
    print(n, clean('/downloads/sketch-%s.png' % n, 'src/assets/sketch-%s.webp' % n, soft=False))
