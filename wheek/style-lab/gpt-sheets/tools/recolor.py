import sys; from PIL import Image, ImageDraw, ImageFont; import numpy as np, scipy.ndimage as nd
src=np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float)/255
REF={'body':np.array([.94,.88,.69]),'blaze':np.array([.97,.96,.95]),'pink':np.array([.95,.80,.80]),'line':np.array([.44,.27,.20])}
lum=lambda c:(c[...,0]*.3+c[...,1]*.59+c[...,2]*.11)
L=lum(src)
# fg mask
fg=nd.binary_fill_holes(nd.binary_closing(src.min(2)<0.93,iterations=3))
# soft class weights by colour distance (line handled via darkness)
dark=np.clip((0.80-L)/0.40,0,1)
def w(ref):
    d=((src-ref)**2).sum(2); return np.exp(-d/0.004)
wb,ww,wp=w(REF['body']),w(REF['blaze']),w(REF['pink'])
s=wb+ww+wp+1e-6; wb,ww,wp=wb/s,ww/s,wp/s
def recolor(c):
    out=np.zeros_like(src)
    for wk,k in((wb,'body'),(ww,'blaze'),(wp,'pink')):
        shade=(L/lum(REF[k]))[...,None]
        out+=wk[...,None]*np.clip(np.array(c[k])*shade,0,1)
    line=np.array(c['line'])*np.clip(L/lum(REF['line']),0.4,1.6)[...,None]
    out=out*(1-dark[...,None])+np.clip(line,0,1)*dark[...,None]
    out=np.where(fg[...,None],out,src)
    return out
lab,n=nd.label(fg); boxes=[s for s in nd.find_objects(lab) if s[0].stop-s[0].start>150]
boxes.sort(key=lambda s:(s[0].start>400,s[1].start))
def mk(body,line,blaze=(.98,.97,.96),pink=(.96,.78,.78)):return dict(body=body,line=line,blaze=blaze,pink=pink)
COATS=[('Butter (original)',mk((.94,.88,.69),(.44,.27,.20))),
('Chocolate',mk((.62,.43,.30),(.30,.17,.11))),
('Ginger',mk((.96,.70,.45),(.50,.27,.15))),
('Snow',mk((.99,.98,.96),(.55,.42,.40),pink=(.98,.74,.78))),
('Slate grey',mk((.70,.71,.74),(.28,.28,.32))),
('Midnight',mk((.30,.28,.31),(.10,.08,.10),blaze=(.92,.90,.88))),
('Caramel, no blaze',mk((.86,.66,.45),(.40,.24,.14),blaze=(.86,.66,.45))),
('Lilac (paint-brush)',mk((.82,.74,.90),(.38,.28,.48),blaze=(1,.97,1),pink=(.98,.74,.86))),
('Mint (paint-brush)',mk((.72,.90,.80),(.22,.42,.34),pink=(.98,.76,.80))),
('Strawberry (paint-brush)',mk((.98,.72,.78),(.55,.22,.30),blaze=(1,.95,.95),pink=(.96,.55,.62)))]
cell=150; lw=250; W=lw+8*cell; H=len(COATS)*cell+20
board=Image.new('RGB',(W,H),(250,248,244)); d=ImageDraw.Draw(board)
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
except: f=None
import os; os.makedirs('coats',exist_ok=True)
for r,(name,c) in enumerate(COATS):
    img=recolor(c); d.text((14,20+r*cell+cell//2-10),name,fill=(60,50,45),font=f)
    for i,b in enumerate(boxes):
        y0,y1=b[0].start-6,b[0].stop+6; x0,x1=b[1].start-6,b[1].stop+6
        crop=(img[y0:y1,x0:x1]*255).astype(np.uint8); m=fg[y0:y1,x0:x1]
        rgba=np.dstack([crop,(nd.gaussian_filter(m.astype(float),1)*255).astype(np.uint8)])
        sp=Image.fromarray(rgba,'RGBA'); sp.save(f'coats/{r:02d}-{i*45:03d}.png')
        t=sp.copy(); t.thumbnail((cell-12,cell-12),Image.LANCZOS)
        board.paste(t,(lw+i*cell+(cell-t.width)//2,10+r*cell+cell-6-t.height),t)
board.save(sys.argv[2]); print(board.size)
