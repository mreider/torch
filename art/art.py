# All Torch art, drawn in code. Run from this folder: python3 art.py  (writes ../img)
from PIL import Image, ImageDraw, ImageChops
import math, random
OUT='../img/'
INK=(22,12,30,255)
def hx(s): return tuple(int(s[i:i+2],16) for i in (0,2,4))+(255,)
def ramp(s): return [hx(c) for c in s.split()]           # dark, shade, base, light, shine
SKIN =ramp('8a4a3a c97f62 f0ae88 ffd0ac ffe8d2'); SKIN2=ramp('4a281e 74422c 9c6040 bf8058 dca57c')
RED  =ramp('5a0f1c 98202a d8323a ff6a54 ffb09a'); BLUE=ramp('14204a 24408a 3a68c8 6aa0ee b0d4ff')
GRN  =ramp('0e3a2a 1c6a42 30a058 66d07c b4f4b0'); PINK=ramp('6a1a4a a83072 e054a0 ff8ac4 ffc8e2')
PUR  =ramp('261446 45257a 6c3cb0 9a68dc caa6f6'); YEL=ramp('6a4200 b07800 f0b41e ffd84a fff4ac')
ORG  =ramp('6a2408 b04410 ee7020 ffa03a ffd27a'); TEAL=ramp('083a44 0f6670 1c9a9c 52ccc4 b0f4e8')
BRN  =ramp('2a140c 4c2614 784020 a86230 d09454'); GREY=ramp('2a2c3e 4c5068 7a809a aab0c6 dde2f0')
WHT  =ramp('6a6e92 a6aac8 dcdff0 f4f6ff ffffff'); DENIM=ramp('121a38 1e2e5c 30488a 4a68b0 7894d0')
BLK  =ramp('08060e 141020 261f36 3c3452 5e5678')

def new(w,h): return Image.new('RGBA',(w,h),(0,0,0,0))
def shaded(img,draw,c,light=True):
    """draw(d) paints a mask; it is filled with colour ramp c, lit from the upper left."""
    m=Image.new('L',img.size,0); draw(ImageDraw.Draw(m))
    img.paste(c[2],(0,0),m)
    if light:
        def edge(dx,dy):
            s=Image.new('L',img.size,0); s.paste(m,(dx,dy)); return ImageChops.subtract(m,s)
        img.paste(c[3],(0,0),edge(1,1)); img.paste(c[1],(0,0),edge(-2,-1))
    return m
def ell(i,b,c,l=True): return shaded(i,lambda d:d.ellipse(b,fill=255),c,l)
def box(i,b,c,l=True): return shaded(i,lambda d:d.rectangle(b,fill=255),c,l)
def poly(i,p,c,l=True): return shaded(i,lambda d:d.polygon(p,fill=255),c,l)
def line(i,p,col,w=1): ImageDraw.Draw(i).line(p,fill=col,width=w)
def px(i,x,y,col,w=1,h=1): ImageDraw.Draw(i).rectangle((x,y,x+w-1,y+h-1),fill=col)
def outline(i,col=INK):
    a=i.split()[3].point(lambda v:255 if v>40 else 0); g=Image.new('L',i.size,0)
    for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
        s=Image.new('L',i.size,0); s.paste(a,(dx,dy)); g=ImageChops.lighter(g,s)
    o=new(*i.size); o.paste(col,(0,0),ImageChops.subtract(g,a)); o.alpha_composite(i); return o
def stack(*layers):
    b=layers[0]
    for l in layers[1:]: b.alpha_composite(l)
    return b

# ---------------- people (facing right) ----------------
W,H=40,60; FEET=58
def limb(i,a,b,c,w):
    m=Image.new('L',i.size,0); d=ImageDraw.Draw(m); d.line([a,b],fill=255,width=w)
    for p in (a,b): d.ellipse((p[0]-w//2,p[1]-w//2,p[0]+w//2,p[1]+w//2),fill=255)
    i.paste(c[2],(0,0),m); s=Image.new('L',i.size,0); s.paste(m,(-1,0)); i.paste(c[1],(0,0),ImageChops.subtract(m,s))
    s=Image.new('L',i.size,0); s.paste(m,(1,1)); i.paste(c[3],(0,0),ImageChops.subtract(m,s))

def person(L,pose,f):
    """L = look. pose: idle walk carry throw shock flick back caught soggy"""
    walking=pose in('walk','carry')
    ph=f%4; bob=(0,-1,0,-1)[ph] if walking else (f%2 if pose=='idle' else 0)
    jump=-2 if pose=='shock' else 0
    hipx,hipy=19,42+bob+jump; shx,shy=20,29+bob+jump; hdx,hdy=21,19+bob+jump
    skin,top,pant,shoe,hair=L['skin'],L['top'],L['pant'],L['shoe'],L['hair']
    stride=((6,-6),(2,-1),(-6,6),(-1,2))[ph] if walking else ((4,-3) if pose in('throw','shock') else (2,-2))
    def leg(dx,c,back):
        im=new(W,H); lift=2 if walking and ph%2 and back else 0
        knee=(hipx+dx//2+1,(hipy+FEET)//2); foot=(hipx+dx,FEET-3-lift+jump)
        if L.get('dress'): limb(im,(hipx,hipy+4),knee,skin,4); limb(im,knee,foot,skin,3)
        else: limb(im,(hipx,hipy),knee,c,6); limb(im,knee,foot,c,5)
        box(im,(foot[0]-3,foot[1],foot[0]+4,foot[1]+3),shoe); px(im,foot[0]-3,foot[1]+3,shoe[0],8)
        return outline(im)
    def arm(front):
        im=new(W,H); s=(shx+(1 if front else -2),shy+2)
        swing=((-5,0,5,0)[ph] if front else (5,0,-5,0)[ph]) if walking else 0
        e=(s[0]+swing//2,s[1]+7); h=(s[0]+swing,s[1]+13)
        if pose=='carry' and front: e=(s[0]+2,s[1]+7); h=(s[0]+6,s[1]+10)
        if pose=='throw': e=(s[0]+7,s[1]+(2 if f else 6)); h=(s[0]+13,s[1]+(-3 if f else 3))
        if pose=='shock': e=(s[0]+(6 if front else -6),s[1]-1); h=(s[0]+(9 if front else -9),s[1]-10)
        if pose=='flick' and front: e=(s[0]+5,s[1]+7); h=(s[0]+12,s[1]+4)
        if pose=='caught': e=(s[0]+(7 if front else -7),s[1]+2); h=(s[0]+(11 if front else -10),s[1]-5)
        sleeve=L.get('sleeve',top)
        limb(im,s,e,sleeve,5); limb(im,e,h,skin if L.get('short') else sleeve,4)
        ell(im,(h[0]-2,h[1]-2,h[0]+3,h[1]+3),skin)
        if pose=='flick' and front:
            box(im,(h[0]-1,h[1]-7,h[0]+3,h[1]-1),GREY); px(im,h[0]-1,h[1]-7,GREY[4],2,2)
            box(im,(h[0]-1,h[1]-9-(f%2),h[0]+1,h[1]-8),BLK)
        if pose=='carry' and front:
            poly(im,[(h[0]-5,h[1]+2),(h[0]+7,h[1]+2),(h[0]+5,h[1]+12),(h[0]-3,h[1]+12)],GREY)
            line(im,[(h[0]-4,h[1]+2),(h[0]+1,h[1]-1),(h[0]+6,h[1]+2)],GREY[0])
            px(im,h[0]-4,h[1]+2,BLUE[3],11,2); px(im,h[0]-2,h[1]+2,BLUE[4],3,1)
        return outline(im)
    def torso():
        im=new(W,H)
        if L.get('dress'):
            poly(im,[(shx-5,shy),(shx+5,shy),(hipx+5,hipy-3),(hipx+10,hipy+10),(hipx-10,hipy+10),(hipx-5,hipy-3)],top)
            px(im,hipx-5,hipy-3,top[0],11,2)
        else:
            poly(im,[(shx-6,shy),(shx+5,shy),(hipx+6,hipy+1),(hipx-6,hipy+1)],top)
            box(im,(hipx-6,hipy-1,hipx+5,hipy+2),pant)
        deco=L.get('deco')
        if deco: deco(im,shx,shy,hipx,hipy)
        box(im,(shx-1,shy-4,shx+3,shy+1),skin,False); px(im,shx-1,shy-1,skin[1],5)
        return outline(im)
    def head():
        im=new(W,H); back=pose=='back'
        if L.get('hairback'): L['hairback'](im,hdx,hdy,hair)
        ell(im,(hdx-7,hdy-7,hdx+7,hdy+8),skin)
        if not back:
            ell(im,(hdx+5,hdy,hdx+9,hdy+4),skin); px(im,hdx+5,hdy+1,skin[2],2,3)          # nose
            big=pose in('shock','caught')
            px(im,hdx+1,hdy-2,WHT[4],4,4 if big else 3); px(im,hdx+3,hdy-1,INK,2,2)        # eye
            px(im,hdx+1,hdy-4-(1 if big else 0),hair[0],5)                                  # brow
            if pose in('shock','caught'): box(im,(hdx+2,hdy+4,hdx+5,hdy+7),BLK,False)
            elif L.get('grin'): px(im,hdx+1,hdy+4,INK,6); px(im,hdx+2,hdy+5,WHT[4],4); px(im,hdx+6,hdy+3,INK); px(im,hdx+2,hdy+6,INK,4)
            else: px(im,hdx+2,hdy+5,skin[0],4)
            px(im,hdx-3,hdy+1,skin[1],2,3); px(im,hdx-3,hdy+2,skin[0])                      # ear
            px(im,hdx+1,hdy+2,PINK[3],2,1)
        L['style'](im,hdx,hdy,hair,back)
        return outline(im)
    return stack(leg(stride[1],[pant[0]]+pant[:4],True),arm(False),leg(stride[0],pant,False),torso(),head(),arm(True))

# hair
def h_spikes(i,x,y,c,back):
    pts=[(x-8,y+2),(x-10,y-6),(x-6,y-6),(x-7,y-13),(x-2,y-9),(x+1,y-16),(x+3,y-9),(x+9,y-13),(x+7,y-7),(x+11,y-7),(x+6,y-4),(x-1,y-5),(x-4,y+1)]
    if back: pts=[(x-8,y+6),(x-10,y-6),(x-6,y-6),(x-7,y-13),(x-2,y-9),(x+1,y-16),(x+3,y-9),(x+9,y-13),(x+7,y-6),(x+9,y+5),(x,y+8)]
    poly(i,pts,c); line(i,[(x-4,y-8),(x-1,y-5)],c[1]); line(i,[(x+1,y-11),(x+2,y-7)],c[4])
def h_beehive(i,x,y,c,back):
    for b in ((x-9,y-9,x+8,y+1),(x-10,y-15,x+7,y-4),(x-8,y-19,x+6,y-9),(x-5,y-21,x+4,y-13)): ell(i,b,c)
    ell(i,(x-10,y-4,x-2,y+8),c)
    for k,(a,b) in enumerate(((-6,-15),(-3,-18),(-5,-9))): line(i,[(x+a,y+b),(x+a+6,y+b-1)],c[4])
    box(i,(x+2,y-12,x+7,y-10),TEAL)
def h_bald(i,x,y,c,back):
    poly(i,[(x-4,y+3),(x+7,y+4),(x+8,y+9),(x+2,y+13),(x-4,y+9)],c); ell(i,(x-9,y-2,x-3,y+5),c)
    px(i,x+1,y+4,c[0],6,1); px(i,x-3,y-6,SKIN[4],4,1)
def h_neat(i,x,y,c,back):
    poly(i,[(x-8,y+3),(x-8,y-4),(x-3,y-9),(x+5,y-9),(x+8,y-5),(x+2,y-5),(x-3,y-3),(x-4,y+3)],c)
    if back: ell(i,(x-7,y-8,x+7,y+6),c)
    else:
        for bx in (x,x+6):
            ImageDraw.Draw(i).rectangle((bx,y-3,bx+4,y+1),outline=INK); px(i,bx+1,y-2,TEAL[4])
def h_bun(i,x,y,c,back):
    ell(i,(x-12,y-9,x-4,y-1),c); poly(i,[(x-8,y+4),(x-8,y-4),(x-4,y-9),(x+4,y-9),(x+8,y-4),(x+3,y-5),(x-4,y-2),(x-4,y+4)],c)
    ImageDraw.Draw(i).ellipse((x+1,y-3,x+7,y+2),outline=GREY[1])
def h_afro(i,x,y,c,back):
    for b in ((x-12,y-13,x+2,y),(x-5,y-16,x+9,y-4),(x-13,y-6,x-2,y+6),(x+1,y-11,x+11,y-3)): ell(i,b,c)
    random.seed(4)
    for _ in range(26): px(i,x-10+random.randrange(18),y-14+random.randrange(10),c[random.choice((1,3))])
    px(i,x-6,y-5,YEL[3],12,2)
def h_long(i,x,y,c,back):
    poly(i,[(x-9,y+13),(x-9,y-4),(x-3,y-10),(x+5,y-9),(x+9,y-3),(x+2,y-5),(x-3,y-1),(x-2,y+12)],c)
    line(i,[(x-7,y-3),(x-7,y+10)],c[3]); line(i,[(x-5,y-2),(x-4,y+9)],c[1])
    if back: poly(i,[(x-8,y+13),(x-8,y-6),(x,y-9),(x+8,y-6),(x+8,y+13)],c)
def h_cap(i,x,y,c,back):
    poly(i,[(x-7,y+3),(x-8,y-3),(x-3,y-2),(x-4,y+3)],BRN)
    ell(i,(x-8,y-11,x+7,y+1),c); box(i,(x-8,y-5,x+7,y-3),c)
    box(i,(x-13,y-5,x-6,y-3),c); px(i,x,y-9,c[4],2,2)

def dots(cols,seed):
    def f(i,shx,shy,hipx,hipy):
        random.seed(seed)
        for _ in range(9):
            x=shx-4+random.randrange(8); y=shy+2+random.randrange(10); px(i,x,y,random.choice(cols),2,2)
    return f
def d_hoodie(i,shx,shy,hipx,hipy):
    ell(i,(shx-9,shy-2,shx-1,shy+5),RED); px(i,shx+1,shy+2,WHT[3],1,5); px(i,shx+3,shy+2,WHT[3],1,4)
    box(i,(hipx-3,hipy-6,hipx+4,hipy-2),[RED[0],RED[0],RED[1],RED[2],RED[3]])
def d_tie(i,shx,shy,hipx,hipy):
    poly(i,[(shx+1,shy),(shx+4,shy),(shx+3,shy+9),(shx+1,shy+11),(shx,shy+9)],RED); px(i,shx-4,shy+4,WHT[4],3,3); px(i,shx-4,shy+4,BLUE[2],1,3)
def d_neck(i,shx,shy,hipx,hipy):
    for k in range(5): px(i,shx-3+k*2,shy+2+(1 if k in(1,2,3) else 0),WHT[4])
def d_chain(i,shx,shy,hipx,hipy):
    poly(i,[(shx-1,shy),(shx+4,shy),(shx+2,shy+7)],SKIN2,False); line(i,[(shx,shy+3),(shx+2,shy+6),(shx+4,shy+3)],YEL[3]); px(i,hipx-5,hipy-1,YEL[3],11,2)
def d_stripes(i,shx,shy,hipx,hipy):
    for y in range(shy+3,hipy-1,4): px(i,shx-5,y,WHT[2],10,2)

LOOKS={
 'torch':dict(skin=SKIN,top=RED,pant=DENIM,shoe=WHT,hair=ORG,style=h_spikes,deco=d_hoodie,grin=True),
 'bea':dict(skin=SKIN,top=PINK,pant=PINK,shoe=PUR,hair=YEL,style=h_beehive,deco=d_neck,dress=True,short=True),
 'gus':dict(skin=SKIN,top=TEAL,pant=BRN,shoe=BLK,hair=BRN,style=h_bald,deco=dots([PINK[3],YEL[3],WHT[3]],2),short=True),
 'nigel':dict(skin=SKIN,top=WHT,pant=BLK,shoe=BRN,hair=BRN,style=h_neat,deco=d_tie),
 'dot':dict(skin=SKIN,top=PUR,pant=PUR,shoe=BLK,hair=GREY,style=h_bun,deco=d_neck,dress=True),
 'vince':dict(skin=SKIN2,top=PUR,pant=WHT,shoe=BRN,hair=BLK,style=h_afro,deco=d_chain),
 'kim':dict(skin=SKIN2,top=GRN,pant=DENIM,shoe=RED,hair=BLK,style=h_long,deco=dots([GRN[4]],7),short=True),
 'chad':dict(skin=SKIN,top=BLUE,pant=GREY,shoe=WHT,hair=RED,style=h_cap,deco=d_stripes,short=True),
}
# frame order, shared with index.html
FRAMES=[('idle',0),('idle',1),('walk',0),('walk',1),('walk',2),('walk',3),('carry',0),('carry',1),('carry',2),('carry',3),
        ('throw',0),('throw',1),('shock',0),('flick',0),('flick',1),('back',0),('back',1),('caught',0)]
for name,L in LOOKS.items():
    sheet=new(W*len(FRAMES),H)
    for k,(p,f) in enumerate(FRAMES):
        fr=person(L,'walk' if p=='back' else p,f) if p!='back' else person(dict(L),'back',f)
        sheet.alpha_composite(fr,(k*W,0))
    sheet.save(OUT+name+'.png')
# preview
pv=new(W*len(FRAMES),H*len(LOOKS))
for k,n in enumerate(LOOKS): pv.alpha_composite(Image.open(OUT+n+'.png'),(0,k*H))
bg=Image.new('RGBA',pv.size,(70,56,96,255)); bg.alpha_composite(pv); bg.resize((pv.width*3,pv.height*3),Image.NEAREST).save('/tmp/people.png')
