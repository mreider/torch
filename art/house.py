# The house (two floors, cut open like a doll's house), the flammable things and their charred versions
exec(open('art.py').read().split('# ---------------- people')[0])
import random, math
YU,YG=222,378
random.seed(11)
bg=Image.new('RGBA',(640,420),hx('120c2a')); d=ImageDraw.Draw(bg)
def R(x0,y0,x1,y1,c): d.rectangle((x0,y0,x1-1,y1-1),fill=hx(c) if isinstance(c,str) else c)
# night sky, moon, lawn
for k,c in enumerate(('0b0820','100b2a','161036','1c1440','22184a')): R(0,k*84,640,(k+1)*84,c)
for _ in range(90): x,y=random.randrange(640),random.randrange(120); R(x,y,x+1,y+1,random.choice(('fff4ac','8c86c8','ffffff')))
d.ellipse((38,34,62,58),fill=hx('fff4ac')); d.ellipse((48,30,70,50),fill=hx('0b0820'))
R(0,YG+4,640,420,'0e2c22'); 
for _ in range(500): x,y=random.randrange(640),random.randrange(YG+6,420); R(x,y,x+1,y+2,random.choice(('1c5a3a','143f2c','2a7a48')))
# roof and chimney
R(520,34,546,66,'5a2830'); R(516,30,550,36,'7a3a42')
d.polygon([(4,74),(150,30),(500,30),(636,74)],fill=hx('6a2840'))
for y in range(36,74,6):
    for x in range(8+((y//6)%2)*5,632,10):
        if bg.getpixel((x,y))==hx('6a2840'): R(x,y,x+8,y+2,'8c3a52'); R(x,y+2,x+8,y+3,'4a1a30')
R(4,72,636,80,'3a1c2c'); R(4,72,636,74,'d09454')
# attic window with party glow
d.ellipse((306,38,334,66),fill=hx('3a1c2c')); d.ellipse((309,41,331,63),fill=hx('ffd84a')); R(319,41,321,63,'3a1c2c'); R(309,51,331,53,'3a1c2c')

def wall(x0,x1,y,base,accent,pattern):
    top=y-142; R(x0,top,x1,y,base)
    if pattern=='stripe':
        for x in range(x0+4,x1,12): R(x,top,x+4,y-30,accent)
    elif pattern=='dots':
        for yy in range(top+8,y-30,12):
            for x in range(x0+6+(yy//12%2)*6,x1-3,12): R(x,yy,x+2,yy+2,accent)
    elif pattern=='diamond':
        for yy in range(top+10,y-32,16):
            for x in range(x0+8,x1-6,16): d.polygon([(x,yy-4),(x+3,yy),(x,yy+4),(x-3,yy)],fill=hx(accent))
    elif pattern=='tile':
        for yy in range(top,y-4,10):
            R(x0,yy,x1,yy+1,accent)
            for x in range(x0+((yy//10)%2)*6,x1,12): R(x,yy,x+1,yy+10,accent)
    elif pattern=='brick':
        for yy in range(top,y,8):
            R(x0,yy,x1,yy+1,accent)
            for x in range(x0+((yy//8)%2)*9,x1,18): R(x,yy,x+1,yy+8,accent)
    if pattern not in('tile','brick'):
        R(x0,y-30,x1,y,accent); R(x0,y-31,x1,y-29,'d09454')
        for x in range(x0+8,x1-12,28): d.rectangle((x,y-24,x+18,y-8),outline=hx(base))
    # ceiling shadow
    for k in range(10):
        s=Image.new('RGBA',(x1-x0,1),(8,4,20,110-k*11)); bg.alpha_composite(s,(x0,top+k))
# upstairs
wall(10,190,YU,'5a4a8a','463872','dots'); wall(190,300,YU,'2a8a90','1c6a72','tile'); wall(300,392,YU,'7a5a46','624636','stripe')
wall(392,510,YU,'3a6a4a','2c5238','diamond'); wall(510,630,YU,'8a4a62','70384e','stripe')
# ground floor
wall(100,300,YG,'8a5a3a','744a30','diamond'); wall(300,392,YG,'7a5a46','624636','stripe')
wall(392,510,YG,'6a3a4a','562c3c','dots'); wall(510,630,YG,'c8a860','a8884a','tile')
# porch: clapboard front of the house, open to the night
R(10,236,100,YG,'3c5a80')
for y in range(240,YG,9): R(10,y,100,y+1,'2a4264'); R(10,y+1,100,y+2,'5a7aa0')
R(14,236,20,YG,'dcdff0'); d.ellipse((44,238,56,250),fill=hx('fff4ac')); R(49,236,51,240,'2a2c3e')
R(4,232,100,238,'3a1c2c')
# floors and the slab between them
def boards(y,x0,x1,c1,c2):
    R(x0,y,x1,y+8,c1); R(x0,y,x1,y+2,'d09454')
    for x in range(x0+6,x1,22): R(x,y+2,x+1,y+8,c2)
boards(YU,10,630,'784020','4c2614'); R(10,YU+8,630,YU+14,'2a140c'); boards(YG,4,636,'a86230','6a3818'); R(4,YG+8,636,YG+12,'2a140c')
R(4,74,10,YG,'2a140c'); R(630,74,636,YG,'2a140c')
# windows
def window(x,y,w=26,h=30):
    R(x-2,y-2,x+w+2,y+h+2,'d09454'); R(x,y,x+w,y+h,'1c1440'); R(x+w//2,y,x+w//2+1,y+h,'d09454'); R(x,y+h//2,x+w,y+h//2+1,'d09454'); R(x+3,y+3,x+5,y+5,'fff4ac'); R(x-4,y+h+2,x+w+4,y+h+5,'a86230')

def paste(layer,x,y): bg.alpha_composite(outline(layer),(int(x-layer.width//2),int(y-layer.height)))
def make(w,h,fn):
    i=new(w,h); fn(i); return i
# ---- furniture and the things that will not burn ----
def put(w,h,x,y,fn): paste(make(w,h,fn),x,y)
window(31,160); window(540,104); window(348,96,22,26); window(120,260,34,30)
# porch: front door and a stone gnome
def door(i): box(i,(1,1,28,83),[RED[0],RED[0],RED[1],RED[2],RED[3]]); box(i,(6,8,23,34),RED); box(i,(6,44,23,74),RED); ell(i,(20,42,25,47),YEL)
put(30,85,84,YG+1,door)
def gnome(i): poly(i,[(10,1),(3,13),(17,13)],GREY); ell(i,(5,10,15,19),GREY); poly(i,[(4,17),(16,17),(18,28),(2,28)],GREY); px(i,8,13,GREY[0],2,2); px(i,12,13,GREY[0],2,2)
put(21,30,62,YG,gnome)
# living room: TV, sofa, coffee table, fish tank, cactus
def tv(i): box(i,(2,0,37,26),BLK); box(i,(5,3,34,22),BLUE); px(i,8,6,BLUE[4],8,2); box(i,(8,27,31,40),BRN); px(i,14,32,YEL[3],12,2)
put(40,41,128,YG,tv)
def sofa(i):
    box(i,(8,2,70,24),GRN); box(i,(0,12,10,34),GRN); box(i,(68,12,78,34),GRN); box(i,(8,22,70,34),GRN); line(i,[(39,4),(39,33)],GRN[0]); box(i,(6,34,9,37),BRN); box(i,(69,34,72,37),BRN); px(i,14,8,GRN[4],18,1)
put(79,38,180,YG,sofa)
def table(i): box(i,(0,0,45,4),BRN); box(i,(3,5,7,17),BRN); box(i,(38,5,42,17),BRN); box(i,(12,-1,19,0),TEAL)
put(46,18,216,YG,table)
def tank(i):
    box(i,(2,0,37,24),TEAL); px(i,4,3,TEAL[4],30,1)
    for x,y,c in ((9,9,ORG),(23,15,YEL),(28,7,PINK)): ell(i,(x,y,x+7,y+4),c); poly(i,[(x,y+2),(x-4,y-1),(x-4,y+5)],c)
    for x in (6,19,32): line(i,[(x,23),(x+2,16),(x,12)],GRN[3],2)
    box(i,(4,25,35,42),BRN)
put(40,43,262,YG,tank)
def cactus(i): box(i,(8,8,14,30),GRN); box(i,(2,12,5,22),GRN); box(i,(5,19,9,22),GRN); box(i,(17,8,20,18),GRN); box(i,(13,15,18,18),GRN); poly(i,[(4,30),(18,30),(16,40),(6,40)],ORG); ell(i,(9,5,13,9),PINK)
put(23,41,289,YG,cactus)
# coat rack
def rack(i):
    box(i,(9,2,12,54),BRN); line(i,[(10,8),(3,3)],BRN[2],2); line(i,[(11,8),(18,3)],BRN[2],2); box(i,(3,53,18,56),BRN); ell(i,(8,0,13,4),BRN)
put(22,58,372,YG,rack)
# dining room: sideboard with silver candlesticks, ceramic vase
def side(i):
    box(i,(0,18,33,42),BRN); line(i,[(16,19),(16,41)],BRN[0]); px(i,12,28,YEL[3],2,3); px(i,19,28,YEL[3],2,3)
    for x in (6,24): box(i,(x,6,x+2,16),GREY); box(i,(x-2,16,x+4,18),GREY); px(i,x,3,WHT[3],3,3)
put(34,43,410,YG,side)
def vase(i): ell(i,(2,8,18,34),BLUE); box(i,(7,2,13,10),BLUE); box(i,(5,0,15,3),BLUE); line(i,[(3,19),(17,19)],WHT[3],2); line(i,[(4,24),(16,24)],WHT[2])
put(21,35,492,YG,vase)
# kitchen: fridge, counter, stove, sink
def fridge(i): box(i,(0,0,27,66),WHT); line(i,[(1,24),(26,24)],GREY[1],2); box(i,(21,8,23,18),GREY); box(i,(21,30,23,46),GREY); px(i,6,8,RED[2],4,4); px(i,9,35,YEL[3],6,5)
put(28,67,524,YG,fridge)
def counter(i): box(i,(0,0,67,4),GREY); box(i,(2,5,65,28),BRN); line(i,[(22,6),(22,27)],BRN[0]); line(i,[(44,6),(44,27)],BRN[0]); px(i,18,14,YEL[3],2,4); px(i,26,14,YEL[3],2,4); px(i,56,14,YEL[3],2,4)
put(68,29,564,YG,counter)
def toaster(i): box(i,(1,3,18,13),GREY); px(i,4,1,BLK[2],4,3); px(i,11,1,BLK[2],4,3); px(i,4,6,WHT[4],6,1)
put(20,15,576,YG-29,toaster)
def sink(i): box(i,(0,14,29,40),WHT); box(i,(2,10,27,15),GREY); line(i,[(15,10),(15,2),(22,2),(22,6)],GREY[3],2); px(i,21,7,BLUE[3],2,3); px(i,6,24,GREY[2],2,6); px(i,21,24,GREY[2],2,6)
put(30,41,612,YG,sink)
# bedroom: bed, shelf with a brass trophy
def bed(i):
    box(i,(0,0,7,38),BRN); box(i,(7,18,72,30),BLUE); box(i,(7,28,72,34),WHT); box(i,(9,12,24,20),WHT); box(i,(70,12,75,38),BRN); px(i,26,21,BLUE[4],40,1)
put(76,39,102,YU,bed)
def shelf(i): box(i,(0,22,27,25),BRN); box(i,(9,2,18,11),YEL); box(i,(12,11,15,17),YEL); box(i,(8,17,19,21),YEL); line(i,[(9,4),(5,6),(9,10)],YEL[2]); line(i,[(18,4),(22,6),(18,10)],YEL[2])
put(28,26,168,YU-40,shelf)
# bathroom: sink, mirror, tub with a rubber duck
put(30,41,208,YU,sink)
def mirror(i): ell(i,(0,0,21,28),GREY); ell(i,(3,3,18,25),TEAL); line(i,[(6,15),(13,6)],WHT[4],2)
put(22,29,208,YU-50,mirror)
def tub(i):
    ell(i,(30,0,40,8),YEL); ell(i,(34,-3,42,4),YEL); px(i,42,1,ORG[2],3,2); px(i,38,0,INK)
    box(i,(0,8,45,22),WHT); box(i,(0,6,45,9),GREY); box(i,(3,23,7,27),GREY); box(i,(38,23,42,27),GREY)
put(46,28,274,YU,tub)
# landing: suit of armour
def armor(i):
    ell(i,(6,0,18,14),GREY); px(i,9,6,INK,8,2); poly(i,[(4,15),(20,15),(17,34),(7,34)],GREY); box(i,(1,16,4,32),GREY); box(i,(20,16,23,32),GREY); box(i,(7,35,11,50),GREY); box(i,(13,35,17,50),GREY); box(i,(3,51,21,54),BRN); px(i,11,18,GREY[4],2,12); poly(i,[(11,0),(13,-4),(16,1)],RED)
put(25,55,322,YU,armor)
# study: globe, desk with a computer, stone bust
def globe(i): ell(i,(1,0,21,20),BLUE); poly(i,[(5,4),(11,3),(10,10),(6,12)],GRN); poly(i,[(13,10),(18,8),(17,15),(13,16)],GRN); box(i,(10,21,12,27),GREY); box(i,(4,27,18,29),BRN)
put(23,31,408,YU,globe)
def desk(i):
    box(i,(0,24,59,28),BRN); box(i,(3,29,7,46),BRN); box(i,(52,29,56,46),BRN); box(i,(36,30,55,40),BRN)
    box(i,(2,2,22,18),BLK); box(i,(4,4,20,15),TEAL); px(i,6,6,TEAL[4],8,1); px(i,6,9,TEAL[3],11,1); box(i,(10,19,14,23),GREY)
put(60,47,443,YU,desk)
def bust(i): ell(i,(5,0,15,13),WHT); poly(i,[(2,14),(18,14),(16,23),(4,23)],WHT); box(i,(6,24,14,44),GREY); box(i,(3,44,17,48),GREY); px(i,8,5,GREY[2],2,1); px(i,12,5,GREY[2],2,1)
put(21,49,497,YU,bust)
# guest room: radiator, bowling ball, safe
def radiator(i):
    for x in range(0,30,6): box(i,(x,0,x+4,30),WHT)
    box(i,(0,6,29,9),GREY); box(i,(0,23,29,26),GREY)
put(30,31,535,YU,radiator)
def ball(i): ell(i,(0,0,15,15),PUR); px(i,4,4,INK,2,2); px(i,8,3,INK,2,2); px(i,7,7,INK,2,2)
put(16,16,558,YU,ball)
def safe(i): box(i,(0,0,29,30),GREY); box(i,(4,4,25,26),GREY); ell(i,(9,10,19,20),BLK); px(i,13,11,WHT[4],2,4)
put(30,31,610,YU,safe)
# stairs
for k in range(12):
    x=308+k*6; y=YG-(k+1)*13
    R(x,y,x+12,y+4,'d09454'); R(x+2,y+4,x+10,y+13,'4c2614')
d.line([(306,YG-34),(378,YU-34)],fill=hx('a86230'),width=3)
for k in range(0,12,3): x=312+k*6; y=YG-(k+1)*13; d.line([(x,y),(x,y-24)],fill=hx('784020'),width=2)
# walls between rooms, each with a doorway
for x,y in ((190,YU),(300,YU),(392,YU),(510,YU),(100,YG),(300,YG),(392,YG),(510,YG)):
    R(x-5,y-142,x+5,y-78,'2a140c'); R(x-3,y-142,x-1,y-78,'4c2614')
    bg.alpha_composite(Image.new('RGBA',(10,78),(20,8,12,120)),(x-5,y-78))
    R(x-6,y-80,x+6,y-74,'a86230'); R(x-6,y-80,x+6,y-79,'d09454'); R(x-6,y-74,x-4,y,'784020'); R(x+4,y-74,x+6,y,'4c2614')
# porch rail
R(10,YG-22,58,YG-19,'dcdff0')
for x in range(12,58,9): R(x,YG-19,x+3,YG,'a6aac8')
bg.save(OUT+'house.png')

# ---------------- things that burn ----------------
things={}
def thing(name,w,h,fn):
    i=make(w,h,fn); things[name]=outline(i)
def mailbox(i):
    box(i,(10,18,13,39),BRN); box(i,(6,38,17,39),BRN)
    poly(i,[(2,8),(22,8),(20,20),(4,20)],[BRN[1],BRN[2],ORG[1],ORG[3],ORG[4]])
    for y in (10,13,16,19): 
        for x in range(4+(y%2)*2,21,4): px(i,x,y-1,BRN[2],2,2)
    box(i,(1,5,23,8),BRN); poly(i,[(7,1),(17,3),(16,8),(6,8)],WHT); line(i,[(8,3),(14,4)],RED[2])
thing('mailbox',25,41,mailbox)
def wreath(i):
    random.seed(5)
    for k in range(46):
        a=k*0.55; r=9+random.random()*3; x=13+math.cos(a)*r; y=13+math.sin(a)*r
        ell(i,(x-3,y-2,x+3,y+2),random.choice((ORG,BRN,YEL,RED)))
    poly(i,[(9,22),(13,20),(17,22),(19,29),(13,24),(7,29)],RED)
thing('wreath',27,31,wreath)
def news(i):
    poly(i,[(1,8),(16,5),(22,9),(7,12)],WHT); poly(i,[(12,4),(28,3),(31,8),(16,10)],PINK); poly(i,[(5,5),(20,0),(25,4),(10,9)],WHT)
    for k in range(3): line(i,[(9,6-k),(18,3-k+k*2)],GREY[1])
    px(i,18,5,BLUE[2],6,2)
thing('news',33,14,news)
def poster(i):
    box(i,(0,0,29,38),YEL); box(i,(3,3,26,26),PUR); ell(i,(8,7,21,20),ORG); px(i,11,11,INK,2,2); px(i,17,11,INK,2,2); px(i,11,16,INK,8,1)
    px(i,5,30,INK,20,2); px(i,8,34,INK,13,1)
    ImageDraw.Draw(i).polygon([(29,30),(29,38),(21,38)],fill=(0,0,0,0)); poly(i,[(29,30),(21,38),(33,37)],WHT)
    for x,y in ((2,2),(27,2),(2,36)): px(i,x-1,y-1,GREY[3],3,3)
thing('poster',35,40,poster)
def scarf(i):
    poly(i,[(2,2),(9,0),(16,3),(14,8),(4,7)],RED); poly(i,[(2,5),(7,6),(8,32),(2,32)],RED); poly(i,[(11,6),(16,5),(17,26),(12,26)],RED)
    for y in (12,20,28): px(i,3,y,YEL[3],5,2)
    for y in (11,19): px(i,12,y,YEL[3],5,2)
    for x in range(2,9,2): line(i,[(x,33),(x-1+(x%4),40)],ORG[3])
    for x in range(12,18,2): line(i,[(x,27),(x+(x%3)-1,34)],ORG[3])
thing('scarf',21,42,scarf)
def cloth(i):
    box(i,(5,16,8,27),BRN); box(i,(32,16,35,27),BRN)
    poly(i,[(3,8),(37,8),(40,18),(34,14),(28,19),(21,14),(14,19),(8,14),(0,18)],WHT)
    for x in range(6,36,7): px(i,x,11,RED[2],3,2)
    ell(i,(11,2,19,9),PINK); px(i,14,0,YEL[3],2,3); box(i,(25,3,29,8),TEAL); poly(i,[(36,8),(42,14),(38,21)],WHT)
thing('cloth',44,29,cloth)
def pinata(i):
    line(i,[(17,0),(17,8)],GREY[2])
    for k,c in enumerate((PINK,YEL,TEAL,ORG)): box(i,(8,11+k*4,24,15+k*4),c)
    box(i,(21,5,30,14),PINK); px(i,26,8,INK,2,2); poly(i,[(22,5),(23,0),(26,5)],YEL)
    for x,c in ((9,TEAL),(13,PINK),(19,YEL),(23,ORG)): box(i,(x,27,x+2,34),c)
    poly(i,[(8,12),(2,15),(8,18)],YEL)
thing('pinata',33,36,pinata)
def towels(i):
    box(i,(9,0,11,26),GREY); box(i,(4,25,16,27),GREY); box(i,(3,4,17,22),WHT); ell(i,(3,2,17,7),WHT); ell(i,(8,3,12,6),BRN)
    poly(i,[(16,10),(23,12),(21,23),(15,20)],WHT)
    for y in (8,13,18): 
        for x in range(5,16,4): px(i,x,y,TEAL[3],2,2)
thing('towels',25,29,towels)
def curtain(i):
    box(i,(0,0,43,2),BRN)
    for x0,x1,s in ((1,13,1),(30,42,-1)):
        poly(i,[(x0,3),(x1,3),(x1-2*s,30),(x1+2*s,46),(x0,46),(x0+2,30)],[PINK[1],PINK[2],PINK[3],PINK[4],WHT[4]])
        for y in range(7,44,6):
            for x in range(x0+2,x1,5): px(i,x,y,WHT[4],2,2)
        box(i,(x0,27,x1,30),PUR)
thing('curtain',45,48,curtain)
def laundry(i):
    ell(i,(0,10,22,24),BLUE); ell(i,(14,8,36,24),RED); ell(i,(9,3,27,19),WHT); poly(i,[(20,6),(33,2),(37,8),(26,12)],GRN)
    poly(i,[(2,15),(10,5),(15,9),(9,19)],YEL); box(i,(26,17,38,21),DENIM); px(i,13,9,RED[2],7,2); px(i,13,13,RED[2],7,2)
thing('laundry',40,25,laundry)
def tp(i):
    box(i,(1,3,4,12),GREY); box(i,(3,2,16,13),WHT); ell(i,(12,2,19,13),WHT); ell(i,(14,6,17,9),BRN)
    poly(i,[(4,12),(10,12),(8,24),(12,32),(20,36),(20,40),(10,38),(4,28),(6,22)],WHT)
    for y in (17,23,29): px(i,6,y,GREY[3],3,1)
thing('tp',22,42,tp)
def papers(i):
    for k in range(7): box(i,(2+(k%2)*2,18-k*3,22+(k%3),21-k*3),WHT)
    px(i,6,1,RED[2],8,2); px(i,7,6,GREY[1],11,1); px(i,5,12,GREY[1],13,1); poly(i,[(20,4),(27,0),(26,6)],YEL)
thing('papers',29,23,papers)
def lantern(i):
    line(i,[(14,0),(14,5)],GREY[2]); box(i,(9,4,19,7),BLK); ell(i,(2,6,26,32),[RED[0],RED[2],ORG[2],ORG[3],YEL[4]])
    for x in (8,14,20): line(i,[(x,8),(x,30)],ORG[1])
    box(i,(9,31,19,34),BLK); line(i,[(14,35),(14,40)],YEL[3],2); px(i,7,13,YEL[4],4,4)
thing('lantern',29,42,lantern)
def burnt(im):
    random.seed(9); w,h=im.size; o=new(w,h); a=im.load(); b=o.load()
    for y in range(h):
        for x in range(w):
            p=a[x,y]
            if p[3]<40: continue
            top=h*0.22+math.sin(x*1.3)*3+random.random()*4
            if y<top and name not in('news','laundry'): continue
            l=(p[0]+p[1]+p[2])//3
            c=(22+l//9,16+l//11,20+l//10,255)
            if random.random()<0.02: c=(150,140,150,255)
            if random.random()<0.012: c=(255,120,40,255)
            if random.random()<0.07: continue
            b[x,y]=c
    return outline(o,(8,4,12,255))
meta={}
for name,im in things.items():
    im.save(OUT+name+'.png'); burnt(im).save(OUT+name+'_burnt.png'); meta[name]=im.size
pv=new(640,480); pv.alpha_composite(bg,(0,0)); x=6
for name,im in things.items():
    pv.alpha_composite(im,(x,424)); x+=im.width+3
pv.resize((1280,960),Image.NEAREST).save('/tmp/house.png'); print(meta)
