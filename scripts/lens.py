import sys, math
from collections import deque
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

def comps(mask):
    h,w = mask.shape
    seen = np.zeros_like(mask, dtype=bool); out=[]
    for y in range(h):
        row = np.nonzero(mask[y] & ~seen[y])[0]
        for x in row:
            if seen[y,x]: continue
            q=deque([(y,x)]); seen[y,x]=True; pts=[]
            while q:
                cy,cx=q.popleft(); pts.append((cy,cx))
                for dy in (-1,0,1):
                    for dx in (-1,0,1):
                        ny,nx=cy+dy,cx+dx
                        if 0<=ny<h and 0<=nx<w and mask[ny,nx] and not seen[ny,nx]:
                            seen[ny,nx]=True; q.append((ny,nx))
            out.append(pts)
    return out

def lens(size):
    S=max(24,size*4)
    im=Image.new('RGB',(S,S),(8,8,9)); d=ImageDraw.Draw(im); c=S/2
    for r in range(int(c),0,-1):
        t=r/c; v=int(8+15*(1-t)**2)
        d.ellipse([c-r,c-r,c+r,c+r],fill=(v,v+1,v+2))
    d.ellipse([0,0,S-1,S-1],outline=(3,3,4),width=max(2,S//55))
    d.arc([S*0.12,S*0.12,S*0.88,S*0.88],200,320,fill=(96,100,108),width=max(2,S//70))
    d.arc([S*0.26,S*0.26,S*0.74,S*0.74],210,290,fill=(46,50,74),width=max(2,S//90))
    d.ellipse([c-S*0.30,c-S*0.34,c-S*0.23,c-S*0.27],fill=(170,174,180))
    return im.filter(ImageFilter.GaussianBlur(S/90))

def fix(path):
    im=Image.open(path).convert('RGBA'); W,H=im.size
    rgb=np.asarray(im.convert('RGB')).astype(int)
    alpha=np.asarray(im.split()[3])
    region=np.zeros((H,W),dtype=bool)
    region[int(H*0.02):int(H*0.34), int(W*0.10):int(W*0.62)]=True
    dark=(rgb.max(axis=2)<62)&region&(alpha>200)
    found=[c for c in comps(dark) if len(c)>140]
    out=im.copy()
    for pts in found:
        ys=[p[0] for p in pts]; xs=[p[1] for p in pts]
        y0,y1,x0,x1=min(ys),max(ys),min(xs),max(xs)
        cx,cy=(x0+x1)/2,(y0+y1)/2; r=max((x1-x0)/2,(y1-y0)/2)
        m=Image.new('L',(W,H),0); md=ImageDraw.Draw(m)
        for y,x in pts: md.point((x,y),255)
        m=m.filter(ImageFilter.GaussianBlur(1.1))
        size=int(max(8,2*r))
        L=lens(size).resize((size,size),Image.LANCZOS)
        out.paste(L,(int(cx-r),int(cy-r)),m.crop((int(cx-r),int(cy-r),int(cx-r)+size,int(cy-r)+size)))
    out.save(path,quality=90,method=6)
    print(path,'lenses:',len(found))

def recolor(src,dst,base):
    """recolor a render's body to a new base colour, keeping shading and geometry"""
    im=Image.open(src).convert('RGBA')
    a=np.asarray(im).astype(float)
    lum=a[...,:3].mean(axis=2)
    ref=np.percentile(lum[a[...,3]>200],60)
    scale=lum/max(ref,1)
    out=a.copy()
    for i in range(3):
        out[...,i]=np.clip(base[i]*scale,0,255)
    out[...,3]=a[...,3]
    Image.fromarray(out.astype('uint8')).save(dst,quality=90,method=6)
    print(dst,'recolored from',src)

if __name__=='__main__' and sys.argv[1]=='recolor':
    recolor(sys.argv[2],sys.argv[3],tuple(int(v) for v in sys.argv[4].split(',')))
elif __name__=='__main__':
    for p in sys.argv[1:]: fix(p)
