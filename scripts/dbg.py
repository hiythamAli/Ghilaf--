import numpy as np
from PIL import Image, ImageDraw, ImageFilter

im = Image.open('/downloads/fabric-burgundy.png').convert('RGB')
a = np.asarray(im).astype(np.int16)
h, w, _ = a.shape
lum = a.mean(axis=2)
sat = a.max(axis=2) - a.min(axis=2)
core = (sat > 18) | (lum < 80)
m = Image.fromarray((core * 255).astype('uint8'), 'L').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
mm = np.asarray(m) > 100
print('mask frac', round(float(mm.mean()), 3))
inv = Image.fromarray(np.where(mm, 0, 255).astype('uint8'), 'L')
print('inv corner', inv.getpixel((0, 0)))
ImageDraw.floodfill(inv, (0, 0), 128, thresh=0)
iv = np.asarray(inv)
print('255', int((iv == 255).sum()), '128', int((iv == 128).sum()), '0', int((iv == 0).sum()))
holes = iv == 255
filled = mm | holes
print('filled frac', round(float(filled.mean()), 3))
al = Image.fromarray((filled * 255).astype('uint8'), 'L').filter(ImageFilter.GaussianBlur(0.8))
print('bbox', al.point(lambda v: 255 if v > 20 else 0).getbbox())
