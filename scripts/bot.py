from PIL import Image

for name in ['olive', 'sand', 'charcoal']:
    src = Image.open('/tmp/cases-bak/%s.webp' % name).convert('RGBA')
    w, h = src.size
    bg = Image.new('RGB', (w, h), (200, 200, 200))
    bg.paste(src, (0, 0), src)
    crop = bg.crop((0, int(h*0.85), w, h))
    crop = crop.resize((crop.width*3, crop.height*3), Image.LANCZOS)
    crop.save('/tmp/src-bot-%s.png' % name)
    print(name, src.size)
