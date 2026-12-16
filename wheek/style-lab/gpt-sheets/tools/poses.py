import sys; sys.argv=['x','butter-poses.png','/dev/null']
exec(open('../recolor.py').read().split("lab,n=nd.label")[0])
# keep pixels that aren't part of the guinea palette (lettuce, tear, hearts, sick cheeks, blush, bandage)
r,g,b=src[...,0],src[...,1],src[...,2]
d=np.stack([((src-REF[k])**2).sum(2) for k in('body','blaze','pink')]).min(0)
keep=np.clip((d-0.012)/0.02,0,1)*np.clip(1-dark*1.6,0,1)
keep=np.maximum(keep,np.clip((g-r+0.01)/0.04,0,1))   # greens
keep=np.maximum(keep,np.clip((b-r)/0.04,0,1))        # blues
keep=nd.gaussian_filter(nd.maximum_filter(keep,3),1)
_rec=recolor
def recolor(c):
    o=_rec(c); return o*(1-keep[...,None])+src*keep[...,None]
def mk(body,line,blaze=(.98,.97,.96),pink=(.96,.78,.78)):return dict(body=body,line=line,blaze=blaze,pink=pink)
from PIL import Image, ImageDraw
lab,n=nd.label(fg); boxes=[s for s in nd.find_objects(lab) if s[0].stop-s[0].start>120]
Hs=src.shape[0]; rows=[[],[],[]]
for bb in boxes: rows[min(2,int(((bb[0].start+bb[0].stop)/2)/(Hs/3)))].append(bb)
for rr in rows: rr.sort(key=lambda s:s[1].start)
print([len(rr) for rr in rows])
def frames(img,row):
    out=[]
    for bb in row:
        y0,y1,x0,x1=bb[0].start-4,bb[0].stop+4,bb[1].start-4,bb[1].stop+4
        m=fg[y0:y1,x0:x1]; crop=(img[y0:y1,x0:x1]*255).astype(np.uint8)
        a=(nd.gaussian_filter(m.astype(float),1)*255).astype(np.uint8)
        bot=np.nonzero(m.any(1))[0].max(); cx=m.shape[1]/2
        out.append((Image.fromarray(np.dstack([crop,a]),'RGBA'),cx,bot))
    return out
COATS=[mk((.94,.88,.69),(.44,.27,.20)),mk((.62,.43,.30),(.30,.17,.11)),mk((.70,.71,.74),(.28,.28,.32)),mk((.98,.72,.78),(.55,.22,.30),blaze=(1,.95,.95),pink=(.96,.55,.62))]
SETS=[]
for c in COATS:
    img=recolor(c); SETS.append([frames(img,rr) for rr in rows])
# timelines (50ms ticks)
EAT=[0]*14+[1]*6+[2]*4+[3]*4+[2]*4+[3]*4+[4]*6+[2]*4+[3]*4+[5]*8+[2]*4+[3]*4+[5]*16
SLEEP=[i for i in [0,1,2,3,4,5,4,3,2,1] for _ in range(5)]
FACES=[i for i in range(6) for _ in range(24)]
def paste(c,f,x,y,S):
    im,cx,bot=f; t=im.resize((int(im.width*S),int(im.height*S)),Image.LANCZOS); c.paste(t,(int(x-cx*S),int(y-bot*S)),t)
try: from PIL import ImageFont; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
except: F=None
N=len(FACES)*2
out=[]
for k in range(N):
    c=Image.new('RGB',(960,360),(250,248,244)); d=ImageDraw.Draw(c)
    for i,(lbl,TL) in enumerate([('eating',EAT),('sleeping',SLEEP),('faces',FACES)]):
        paste(c,SETS[0][i][TL[k%len(TL)]],160+i*320,300,0.85); d.text((160+i*320,330),lbl,fill=(120,105,95),font=F,anchor='mm')
    out.append(c)
out[0].save('poses-butter.gif',save_all=True,append_images=out[1:],duration=50,loop=0)
out=[]
for k in range(len(FACES)):
    c=Image.new('RGB',(1000,300),(250,248,244))
    for j in range(4): paste(c,SETS[j][2][FACES[(k+j*24*1+ (j*37))%len(FACES)]],125+j*250,270,0.7)
    out.append(c)
out[0].save('faces-coats.gif',save_all=True,append_images=out[1:],duration=50,loop=0)
