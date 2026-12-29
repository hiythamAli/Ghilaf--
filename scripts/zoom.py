from PIL import Image

for n in ['n-burgundy', 'n-sand']:
    im = Image.open('/tmp/%s.webp' % n).convert('RGBA')
    b = im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox()
    print(n, im.size, b)
    c = Image.new('RGBA', im.size, (245, 245, 245, 255))
    c.alpha_composite(im)
    z = Image.new('RGB', (4 * 300, 300), (255, 255, 255))
    pts = [(b[2] - 55, b[1] - 5), (b[2] - 55, 700), (b[0] - 5, b[1] - 5), (b[0] + 150, b[3] - 55)]
    for i, (x, y) in enumerate(pts):
        x = max(0, min(x, im.width - 90))
        y = max(0, min(y, im.height - 90))
        z.paste(c.crop((x, y, x + 90, y + 90)).resize((300, 300), Image.NEAREST).convert('RGB'), (i * 300, 0))
    z.save('/tmp/z_%s.png' % n)
print('ok')
