import sys; sys.argv=['x','butter-walk.png','/dev/null']
src_code=open('../recolor.py').read().split("lab,n=nd.label")[0]
exec(src_code)  # defines src, fg, recolor, mk-less
def mk(body,line,blaze=(.98,.97,.96),pink=(.96,.78,.78)):return dict(body=body,line=line,blaze=blaze,pink=pink)
from PIL import Image
lab,n=nd.label(fg); boxes=[s for s in nd.find_objects(lab) if s[0].stop-s[0].start>150]
boxes.sort(key=lambda s:(s[0].start>400,s[1].start)); print(len(boxes))
# anchor: eye position (darkest blob in top half) for x; bottom of fg for y
def frames(img):
    out=[]
    for b in boxes:
        y0,y1,x0,x1=b[0].start-4,b[0].stop+4,b[1].start-4,b[1].stop+4
        m=fg[y0:y1,x0:x1]; crop=(img[y0:y1,x0:x1]*255).astype(np.uint8)
        a=(nd.gaussian_filter(m.astype(float),1)*255).astype(np.uint8)
        # body centre x from mask columns (rows above feet)
        cols=m[: int(m.shape[0]*0.7)].sum(0); cx=(cols*np.arange(len(cols))).sum()/cols.sum()
        bottom=np.nonzero(m.any(1))[0].max()
        out.append((Image.fromarray(np.dstack([crop,a]),'RGBA'),cx,bottom))
    return out
COATS=[mk((.94,.88,.69),(.44,.27,.20)),mk((.62,.43,.30),(.30,.17,.11)),mk((.70,.71,.74),(.28,.28,.32)),mk((.98,.72,.78),(.55,.22,.30),blaze=(1,.95,.95),pink=(.96,.55,.62))]
sets=[frames(recolor(c)) for c in COATS]
# 1) big in-place loop
S=0.8; W,H=420,330; gif=[]
for f,cx,bot in sets[0]:
    c=Image.new('RGB',(W,H),(250,248,244)); t=f.resize((int(f.width*S),int(f.height*S)),Image.LANCZOS)
    c.paste(t,(int(W/2-cx*S),int(H-30-bot*S)),t); gif.append(c)
gif[0].save('walk-inplace.gif',save_all=True,append_images=gif[1:],duration=110,loop=0)
# 2) four coats walking across a meadow strip
W,H=1000,330; S=0.42; N=96; out=[]
for k in range(N):
    c=Image.new('RGB',(W,H),(214,236,246)); d=ImageDraw.Draw(c)
    d.rectangle([0,220,W,H],fill=(196,228,170)); d.line([0,220,W,220],fill=(150,190,120),width=3)
    for j,fr in enumerate(sets):
        i=(k+j*3)%8; f,cx,bot=fr[i]; t=f.resize((int(f.width*S),int(f.height*S)),Image.LANCZOS)
        x=((k*5+j*260)%(W+200))-100
        c.paste(t,(int(x-cx*S),int(232+j%2*40-bot*S+ (0))),t)
    out.append(c)
out[0].save('walk-meadow.gif',save_all=True,append_images=out[1:],duration=100,loop=0)
for g in gif: pass
print('ok')
