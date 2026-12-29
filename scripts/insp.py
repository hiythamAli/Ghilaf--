from PIL import Image

for name, bg in [('sand', (241, 231, 212)), ('olive', (226, 229, 218))]:
    im = Image.open('src/assets/cases/%s.webp' % name).convert('RGBA')
    w, h = im.size
    canvas = Image.new('RGB', (w, h), bg)
    canvas.paste(im, (0, 0), im)
    crop = canvas.crop((0, int(h*0.72), w, h))
    crop = crop.resize((crop.width*2, crop.height*2), Image.LANCZOS)
    crop.save('/tmp/insp-%s.png' % name)
    print(name, im.size)
