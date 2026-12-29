from PIL import Image
import glob

for f in sorted(glob.glob('src/assets/cases/*.webp')):
    im = Image.open(f).convert('RGBA')
    w, h = im.size
    px = im.load()
    print(f.split('/')[-1], (w, h))
    for y in [int(h*0.88), int(h*0.93), int(h*0.96), int(h*0.985), h-1]:
        vals = [px[x, y] for x in (0, w//8, w//4, w//2, 3*w//4, w-2)]
        print('   y=%-4d' % y, ' '.join('%02X%02X%02X/%d' % p for p in vals))
    # find the lowest row that still has a non-background pixel near the left edge
    print('   alpha min/max:', min(p[3] for p in im.getdata()), max(p[3] for p in im.getdata()))
