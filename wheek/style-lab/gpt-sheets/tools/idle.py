import sys; sys.argv=['x','butter-idle.png','/dev/null']
exec(open('../recolor.py').read().split("lab,n=nd.label")[0])
def mk(body,line,blaze=(.98,.97,.96),pink=(.96,.78,.78)):return dict(body=body,line=line,blaze=blaze,pink=pink)
from PIL import Image, ImageDraw
lab,n=nd.label(fg); boxes=sorted([s for s in nd.find_objects(lab) if s[0].stop-s[0].start>150],key=lambda s:s[1].start); print(len(boxes))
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
# random timeline, 50ms ticks: mostly still; breaths rare and irregular; blinks random
import random
def timeline(seed,secs=24):
    R=random.Random(seed); T=[]; nb=R.uniform(4,9)*20; nk=R.uniform(1.5,4)*20
    while len(T)<secs*20:
        if nb<=0:
            T+= [1]*R.randint(14,22) ; nb=R.uniform(5,12)*20      # one slow breath, then a long gap
        elif nk<=0:
            T+= [2]*R.randint(2,3)
            if R.random()<.25: T+=[0]*2+[2]*2                       # occasional double blink
            nk=R.uniform(1.5,5)*20
        else:
            T.append(0); nb-=1; nk-=1
    return T[:secs*20]
def render(W,H,S,slots,bg):
    out=[]
    for k in range(24*20):
        c=Image.new('RGB',(W,H),bg); d=ImageDraw.Draw(c)
        if len(slots)>1: d.rectangle([0,int(H*.72),W,H],fill=(196,228,170))
        for (j,x,off) in slots:
            f,cx,bot=sets[j][TLS[j][k]]; t=f.resize((int(f.width*S),int(f.height*S)),Image.LANCZOS)
            c.paste(t,(int(x-cx*S),int(H*.80-bot*S)),t)
        out.append(c)
    return out
TLS=[timeline(s+11) for s in range(4)]
a=render(420,360,0.75,[(0,210,0)],(250,248,244))
b=render(1000,330,0.42,[(0,130,0),(1,370,37),(2,620,71),(3,870,19)],(214,236,246))
for name,fr in(('idle-butter',a),('idle-coats',b)):
    fr[0].save(name+'.gif',save_all=True,append_images=fr[1:],duration=50,loop=0)
