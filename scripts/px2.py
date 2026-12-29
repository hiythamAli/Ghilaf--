from PIL import Image

im = Image.open('src/assets/cases/sand.webp').convert('RGBA')
w, h = im.size
px = im.load()
print('size', w, h)
for y in range(h - 26, h, 4):
    row = []
    for x in range(0, 46, 6):
        r, g, b, a = px[x, y]
        row.append('%02X%02X%02X/%d' % (r, g, b, a))
    print('y=%-4d' % y, ' '.join(row))
