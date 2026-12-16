import sys, math; sys.argv=['x','butter-walk3.png','/dev/null']
exec(open('../recolor.py').read().split("lab,n=nd.label")[0])
def mk(body,line,blaze=(.98,.97,.96),pink=(.96,.78,.78)):return dict(body=body,line=line,blaze=blaze,pink=pink)
from PIL import Image, ImageDraw, ImageOps
lab,n=nd.label(fg); boxes=[s for s in nd.find_objects(lab) if s[0].stop-s[0].start>120]
Hs=src.shape[0]; rows=[[],[],[]]
for b in boxes: rows[min(2,int(((b[0].start+b[0].stop)/2)/(Hs/3)))].append(b)
for r in rows: r.sort(key=lambda s:s[1].start)
print([len(r) for r in rows])
def frames(img,row):
    out=[]
    for b in row:
        y0,y1,x0,x1=b[0].start-4,b[0].stop+4,b[1].start-4,b[1].stop+4
        m=fg[y0:y1,x0:x1]; crop=(img[y0:y1,x0:x1]*255).astype(np.uint8)
        a=(nd.gaussian_filter(m.astype(float),1)*255).astype(np.uint8)
        cols=m.sum(0); cx=(cols*np.arange(len(cols))).sum()/cols.sum(); bot=np.nonzero(m.any(1))[0].max()
        out.append((Image.fromarray(np.dstack([crop,a]),'RGBA'),cx,bot))
    return out
def flip(fr): return [(ImageOps.mirror(f),f.width-1-cx,bot) for f,cx,bot in fr]
COATS=[mk((.94,.88,.69),(.44,.27,.20)),mk((.62,.43,.30),(.30,.17,.11)),mk((.70,.71,.74),(.28,.28,.32)),mk((.98,.72,.78),(.55,.22,.30),blaze=(1,.95,.95),pink=(.96,.55,.62))]
DIR=[]
for c in COATS:
    img=recolor(c); R=frames(img,rows[0]); DIR.append({'right':R,'left':flip(R),'down':frames(img,rows[1]),'up':frames(img,rows[2])})
FT=2  # ticks per frame at 50ms -> 10fps
def paste(c,fr,k,x,y,S):
    f,cx,bot=fr[(k//FT)%len(fr)]; t=f.resize((max(1,int(f.width*S)),max(1,int(f.height*S))),Image.LANCZOS)
    c.paste(t,(int(x-cx*S),int(y-bot*S)),t)
# 1) three directions in place
out=[]
for k in range(6*FT*6):
    c=Image.new('RGB',(900,320),(250,248,244))
    for i,dk in enumerate(['right','down','up']): paste(c,DIR[0][dk],k,150+i*300,280,0.62)
    out.append(c)
out[0].save('walk3-inplace.gif',save_all=True,append_images=out[1:],duration=50,loop=0)
# 2) four guineas walking a loop around a garden: right along back, down the side, left along front, up the other side
W,H=1000,600; x0,x1,yb,yf=170,830,230,500; P=2*(x1-x0)+2*(yf-yb); SP=4
def pos(d):
    d%=P
    if d<x1-x0: return x0+d,yb,'right'
    d-=x1-x0
    if d<yf-yb: return x1,yb+d,'down'
    d-=yf-yb
    if d<x1-x0: return x1-d,yf,'left'
    d-=x1-x0; return x0,yf-d,'up'
out=[]; N=P//SP
for k in range(N):
    c=Image.new('RGB',(W,H),(196,228,170)); dr=ImageDraw.Draw(c)
    dr.rectangle([0,0,W,120],fill=(214,236,246))
    dr.rounded_rectangle([x0-40,yb-20,x1+40,yf+20],60,outline=(226,206,160),width=46)
    pl=[]
    for j in range(4):
        x,y,dk=pos(k*SP+j*P//4); S=0.30+0.16*(y-yb)/(yf-yb)
        pl.append((y,j,x,dk,S))
    for y,j,x,dk,S in sorted(pl): paste(c,DIR[j][dk],k+j*3,x,y,S)
    out.append(c)
out[0].save('walk3-garden.gif',save_all=True,append_images=out[1:],duration=50,loop=0)
