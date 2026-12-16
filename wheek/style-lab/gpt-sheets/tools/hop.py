import sys, random, math; sys.argv=['x','butter-hop.png','/dev/null']
exec(open('../recolor.py').read().split("lab,n=nd.label")[0])
def mk(body,line,blaze=(.98,.97,.96),pink=(.96,.78,.78)):return dict(body=body,line=line,blaze=blaze,pink=pink)
from PIL import Image, ImageDraw
lab,n=nd.label(fg); boxes=[s for s in nd.find_objects(lab) if s[0].stop-s[0].start>150]
mid=src.shape[0]/2
boxes.sort(key=lambda s:(s[0].start>mid*0.95 and s[0].stop>mid*1.1, s[1].start)); print(len(boxes),[(s[1].start,s[0].stop) for s in boxes])
def frames(img):
    out=[]
    for b in boxes:
        y0,y1,x0,x1=b[0].start-4,b[0].stop+4,b[1].start-4,b[1].stop+4
        m=fg[y0:y1,x0:x1]; crop=(img[y0:y1,x0:x1]*255).astype(np.uint8)
        a=(nd.gaussian_filter(m.astype(float),1)*255).astype(np.uint8)
        cols=m.sum(0); cx=(cols*np.arange(len(cols))).sum()/cols.sum(); bot=np.nonzero(m.any(1))[0].max()
        out.append((Image.fromarray(np.dstack([crop,a]),'RGBA'),cx,bot))
    return out
COATS=[mk((.94,.88,.69),(.44,.27,.20)),mk((.62,.43,.30),(.30,.17,.11)),mk((.70,.71,.74),(.28,.28,.32)),mk((.98,.72,.78),(.55,.22,.30),blaze=(1,.95,.95),pink=(.96,.55,.62))]
sets=[frames(recolor(c)) for c in COATS]
# one hop, 50ms ticks: (frame, height as fraction of peak)
HOP=[(0,0)]*4+[(1,0)]*2+[(2,.45),(2,.75),(3,.93),(3,1),(3,.93),(3,.75),(4,.42),(4,.12),(5,0),(5,0),(5,0)]
def timeline(seed,secs=20,first=None):
    R=random.Random(seed); T=[]; wait=first if first is not None else R.uniform(.5,3)*20
    while len(T)<secs*20:
        if wait<=0:
            n=1+(R.random()<.35)  # sometimes a double popcorn
            for _ in range(n): T+=HOP
            wait=R.uniform(1.5,5)*20
        else: T.append((5,0)); wait-=1
    return T[:secs*20]
def render(W,H,S,slots,bg,peak,secs):
    out=[]
    for k in range(secs*20):
        c=Image.new('RGB',(W,H),bg); d=ImageDraw.Draw(c)
        if len(slots)>1: d.rectangle([0,int(H*.78),W,H],fill=(196,228,170))
        for (j,x,TL) in slots:
            fi,h=TL[k]; f,cx,bot=sets[j][fi]; t=f.resize((int(f.width*S),int(f.height*S)),Image.LANCZOS)
            gy=H*.84
            sh=int(70*S*(1-h*.5)); d.ellipse([x-sh,gy-6*S*3,x+sh,gy+6*S*3],fill=(0,0,0,0)) if False else None
            c.paste(t,(int(x-cx*S),int(gy-bot*S-h*peak)),t)
        out.append(c)
    return out
a=render(440,460,0.75,[(0,220,timeline(5,12,first=10))],(250,248,244),150,12)
b=render(1000,380,0.42,[(j,x,timeline(j+21,20)) for j,x in enumerate([130,370,620,870])],(214,236,246),85,20)
for name,fr in(('hop-butter',a),('hop-coats',b)):
    fr[0].save(name+'.gif',save_all=True,append_images=fr[1:],duration=50,loop=0)
