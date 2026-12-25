"""Illustrate the lettering and instrument faces from original primitives.
This is a build tool for film props. No bitmaps are read from the Internet.
"""
import math
import random
import sys
from io import BytesIO
from pathlib import Path
from functools import lru_cache
import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

destination = Path(sys.argv[1] if len(sys.argv)>1 else ".work/film/decals")
destination.mkdir(exist_ok=True,parents=True)
rng = random.Random(22069)
salt = np.random.default_rng(740)
fonts = ["anton-400","barlow-condensed-700","ibm-plex-mono-500","tomorrow-700","barlow-semi-condensed-500"]


@lru_cache(maxsize=None)
def typeface(name,size):
    font = TTFont("vendor/fonts/"+fonts[name]+".woff2")
    font.flavor = None
    output = BytesIO()
    font.save(output)
    output.seek(0)
    return ImageFont.truetype(output, size)


def blank(w,h,color):
    global im,d
    im = Image.new("RGB",(w,h),color)
    d = ImageDraw.Draw(im)


def mark(x,y,string,size,color,font=1,spacing=0,anchor="mm"):
    face = typeface(font,size)
    if not spacing:
        d.text((x,y),string,color,font=face,anchor=anchor)
        return
    advance = [face.getlength(a)+spacing for a in string]
    if anchor[0]=="m":
        x -= (sum(advance)-spacing)/2
    for i,a in enumerate(string):
        d.text((x,y),a,color,font=face,anchor="l"+anchor[1])
        x += advance[i]


def star(x,y,size,color):
    ring = [(x+r*math.sin(i*math.pi/5),y-r*math.cos(i*math.pi/5))
            for i in range(10) for r in [size if i%2==0 else size*.42]]
    d.polygon(ring,color)


def save(key,wear=1.0,grain=4,vignette=.23):
    # Pinpricks, flecks and the glass edge, with densities tied to the
    # actual size of the label. Wear therefore stays fixed in prop space.
    width,height = im.size
    if wear:
        for _ in range(int(width*height*wear*.0011)):
            x,y=rng.randrange(width),rng.randrange(height)
            r=rng.uniform(.12,1.22)
            q=r*r*r
            d.ellipse((x-q,y-r,x+q,y+r),rng.choice(["#311c12","#291b12","#946039","#151411","#d5a367"]))
        for _ in range(int(width*height*wear*.000043)):
            x,y=rng.randrange(width),rng.randrange(height)
            d.line((x,y,x+rng.uniform(-24,16),y+rng.uniform(-11,10)),rng.choice(["#403324","#c6a46d","#71543e"]))
    pixels = np.asarray(im).astype(np.float32)
    y,x = np.ogrid[-1:1:complex(height),-1:1:complex(width)]
    edge = np.maximum(x**4,y**4)
    pixels *= (1-vignette*edge[:,:,None])
    pixels += salt.normal(0,grain,(height,width,1))
    Image.fromarray(np.clip(pixels,0,255).astype("uint8")).save(destination/(key+".png"),compress_level=2)


ink="#24180d"
paper="#e1c799"
butter="#f9c675"
smoke="#181a17"
mint="#c7e3b8"
gold="#efb652"
red="#992b0d"
cream="#ffedc8"
blank(2200,540,"#f5b95f")
d.rounded_rectangle((39,28,2160,519),14,outline=ink,width=6)
d.rounded_rectangle((51,39,2148,507),10,outline=ink,width=2)
mark(1070,99,"LONE STAR",86,ink,3,11)
mark(304,103,"K T X",64,ink,1,8)
mark(1918,108,"TEXAS",64,ink,1,9)
for side in [-1,1]:
    star(1080+side*461,99,35,red)
for y in (161,322,415):
    d.line((92,y,2108,y),ink,4)
for x in range(540,1601,10):
    k=118+(x-540)*1.85
    major=x%100==0
    d.line((k,321,k,321-(58 if major else 40 if x%50==0 else 24)),ink,5 if major else 2)
    d.line((k,322,k,322+(31 if major else 15)),red,4 if major else 2)
    if major:
        mark(k,212,str(x//10),73,ink,1)
for x,label in [(184,"KC"),(489,"ABILENE"),(963,"AUSTIN"),(1451,"DALLAS"),(1880,"HOUSTON")]:
    mark(x,374,label,38,ink if x!=489 else red,2,2)
for k in range(28):
    x=111+72*k
    d.line((x,494,x,494-(45 if k%3==0 else 18)),ink,3)
for i,t in enumerate(["2.5","3.5","5.0","6.0","7.0","8.0","9.0","10","12"]):
    mark(218+216*i,455,t,33,ink,2)
save("dial",.85,5,.36)
blank(1232,229,"#261f19")
d.rounded_rectangle((9,8,1221,219),8,outline=paper,width=4)
mark(614,109,"DISPATCH   /   39",162,paper,1,7)
save("dispatch",1.14)
blank(878,342,"#e8ce9c")
for j in range(60):
    a=(j-29.5)/59*1.64
    for x in [0]:
        r=475
        X,Y=439+r*math.sin(a),616-r*math.cos(a)
        l=58 if j%5==0 else 19
        c=red if j>=42 else ink
        d.line((X,Y,X+l*math.sin(a),Y-l*math.cos(a)),c,5)
for i,num in enumerate(["-20","-10","-7","-5","-3","0","+1","+3"]):
    a=(i-3.5)*.198
    mark(439+546*math.sin(a),617-546*math.cos(a),num,39,ink if i<6 else red,1)
mark(439,225,"V U",65,ink,3,6)
save("meter")
for n,label in enumerate(["TUNE","POWER","VOLUME","BAND","GAIN","PLATE","FIELD COIL","OUTPUT","FREQ.","R.S.C."]):
    blank(360,96,"#282622")
    mark(180,45,label,72 if len(label)<8 else 58,cream,1,4)
    save("knob"+str(n),.85)
blank(1024,1024,"#221e19")
for k in range(44):
    y=k*24
    d.line((0,y,1024,y),"#8f734c",5)
    for j in range(47):
        x=j*22+k%2*11
        d.rounded_rectangle((x,y+1,x+13,y+9),2,"#271f16" if (k+j)%2 else "#51422d")
        d.line((x+3,y+5,x+12,y+5),"#a68556",2)
for x in range(1024):
    if x%7==0:d.line((x,0,x,1024),"#342f29",1)
save("silk",.92,11,.41)
blank(1260,1730,"#d2af7e")
for x1,x2 in [(29,1230),(46,1210)]:
    d.rectangle((x1,26+x1//3,x2,1685-x1//4),outline=ink,width=6)
mark(630,137,"LONE STAR",131,ink,0,8)
star(219,135,53,ink)
star(1037,135,53,ink)
mark(634,263,"CARAVAN   REGISTER",74,ink,1,7)
d.line((50,341,1208,341),ink,6)
mark(334,416,"OUT",101,ink,3,5)
mark(905,416,"IN",101,ink,3,5)
d.line((633,341,633,1532),ink,5)
d.line((645,341,645,1532),ink,3)
for j in range(6):
    y=480+j*176
    d.line((50,y,1210,y),ink,4)
    for i,n in enumerate([(5,5),(4,3),(6,5),(5,4),(6,2),(2,0)][j]):
        x=117+595*i
        c="#473327" if j!=4 or not i else "#8a170c"
        for k in range(n):
            x0=x+k*69
            if k%5==4:
                d.line((x-19,y+115,x+287,y+45),c,17)
            else:
                a=x0+rng.randint(3,14)
                d.line((a+15,y+31,a+4,y+101,a,y+rng.randint(125,148)),c,rng.randint(15,22))
                d.line((a-5,y+52,a-9,y+141),c,6)
d.line((50,1534,1208,1534),ink,8)
mark(630,1594,"WESTBOUND   20     /     ABILENE",49,ink,2,3)
save("book",1.72,6,.27)

# Convoy paint, road reflectors, gauge glass and a 1950s radiator badge.
blank(1700,540,"#304f4d")
for y in [25,512]:
    d.line((25,y,1675,y),cream,11)
mark(890,191,"LONE STAR",310,cream,0,16)
mark(899,408,"CARAVAN   GUILD",124,cream,3,16)
star(162,265,119,cream)
save("tanker",4.1,11,.17)
blank(1370,440,"#7c2312")
d.rounded_rectangle((14,12,1357,428),31,outline=cream,width=12)
mark(683,211,"FLAMMABLE",300,cream,1,6)
save("flammable",5.2,8,.09)
blank(820,406,"#e8cf97")
d.rectangle((12,11,808,392),outline=smoke,width=12)
mark(418,81,"T E X A S",102,ink,1,6)
mark(410,246,"3 9    0 2",209,smoke,0)
star(396,233,62,red)
save("plates",6.8,8)
blank(850,470,"#453026")
for j in [-1,1]:
    for i in range(3):
        x=425+j*(405-i*37)
        d.line((425,192+i*47,x,192+i*47),fill="#d2b080",width=19)
d.ellipse((222,32,628,438),fill="#4f241e",outline="#c69c67",width=18)
star(425,235,182,"#f0cb8a")
save("trade",4.21)
blank(512,512,"#ddd3ba")
for x in range(0,512,6):
    d.line((x,0,x,512),"#aca086",2)
for y in range(0,512,43):
    d.line((0,y,512,y),"#c6b78c",3)
for r in (206,213,227,231,242,246):
    d.ellipse((256-r,256-r,256+r,256+r),outline=paper,width=3)
save("beam",.76,7,.31)
blank(2384,960,"#164139")
d.rounded_rectangle((21,20,2361,937),45,outline=cream,width=23)
mark(1445,287,"WEST",209,cream,3,18)
mark(1189,650,"SWEETWATER",319,cream,1,15)
def interstate(x,y):
    region=[(x-208,y-156),(x-160,y-201),(x,y-171),(x+166,y-201),(x+208,y-156),
            (x+206,y+24),(x+146,y+142),(x,y+207),(x-146,y+142),(x-206,y+24),(x-208,y-156)]
    d.polygon(region,"#243c55")
    d.polygon(region[:5]+[(x+207,y-77),(x-208,y-77)],"#9b291d")
    d.line(region,cream,11)
    d.line((x-208,y-77,x+206,y-77),cream,10)
    mark(x,y-132,"INTERSTATE",63,cream,1,5)
    mark(x,y+41,"20",225,cream,3)
interstate(638,275)
for dy in range(4):
    d.polygon([(1944,89),(2167,308),(2106,368),(1993,254),(1993,425),(1895,425),(1895,254),(1782,368),(1721,308)],cream)
save("west",5,8)
blank(1800,950,"#e3cb98")
d.rounded_rectangle((22,22,1778,928),24,outline=ink,width=16)
mark(900,140,"YOU ARE LEAVING",133,ink,1,12)
mark(900,484,"ABILENE",506,red,0,16)
mark(900,815,"COME  BACK  SAFE",124,smoke,3,7)
save("town",5.9,17,.26)
blank(1390,803,"#4f4a35")
mark(692,222,"ROAD CLOSED",221,cream,0,7)
mark(691,574,"TURN BACK",219,cream,0,9)
for i in range(5):
    x=499+93*i
    y=rng.randint(68,285)
    d.line((x,y,x+20,415),red,58)
    d.ellipse((x-31,y-33,x+32,y+30),red)
d.ellipse((480,272,911,673),red)
d.line((547,456,332,267),red,74)
for i in range(22):
    x=rng.randint(519,863)
    d.line((x,465,x-4,rng.randint(496,794)),red,rng.randint(1,16))
save("hand",5.5,10)

# The draft on the Dallas table is a prop, not an established constitution.
for page in range(2):
    blank(846,1200,"#e9d4a6")
    d.rectangle((34,35,810,1164),outline="#532516",width=3)
    d.rectangle((41,42,803,1157),outline="#855023",width=1)
    star(423,125,53,"#632815")
    mark(423,217,"TEXAS" if page==0 else "ARTICLES",109,"#261814",0,7)
    mark(423,303,("PROVISIONAL  /  REPUBLIC","RIGHT OF PASSAGE")[page],42,"#402715",1,4)
    d.line((143,355,705,355),fill="#53371c",width=3)
    lines = (
        ["The roads between us shall remain open.","Each town shall maintain a watch at its","own expense. No toll may be taken for","the passage of water, seed, or medicine.",
         "The crews of both signatories shall act","in concert to defend the road and share","the expense of removing its hazards."],
        ["Let the Guild mark every vehicle at the","depot. The patrols shall return the tags","of those lost on the road to their kin.",
         "A council of the two contracting towns","shall hear the petitions of the drivers","and consider the security of every road","at the beginning of each season."]
    )[page]
    for j,line in enumerate(lines):
        mark(85,436+49*j+(41 if j>(3-page) else 0),line,27,"#30241d",2,anchor="lm")
    for i,party in enumerate(["DALLAS","LONE STAR"]):
        x=95+i*349
        d.line((x,957,x+304,957),fill="#2d2216",width=2)
        mark(x+145,1012,party,32,"#5b371e",1,4)
    mark(410,1100,"  D R A F T  /  2 2 7 5  ",23,"#882315",2)
    save(("charter","articles")[page],.14,6,.09)

blank(1248,768,"#d1b37e")
for x in range(23):
    d.line((x*59,0,x*59,768),fill="#997249",width=1)
for y in range(15):
    d.line((0,58*y,1248,58*y),fill="#98724a",width=1)
for j in range(33):
    x,y=rng.random()*1248,rng.random()*768
    line=[(x+11*i,y+19*math.sin(i*.397+5*j)+18*math.sin(i*.19)) for i in range(45)]
    for k in range(4):
        d.line([(u,v+6*k) for u,v in line],fill="#b28b55",width=1)
d.line([(174,420),(271,371),(414,331),(531,336),(741,295),(841,264),(903,269),(990,287),(1059,267)],fill="#852113",width=9)
d.line([(841,265),(787,402),(710,447),(647,586),(591,684)],fill="#852113",width=9)
d.line([(708,450),(878,477),(969,580),(1195,631)],fill="#865025",width=5)
for x,y,title in [(174,420,"MIDLAND"),(414,331,"SWEETWATER"),(531,336,"ABILENE"),
                  (841,264,"DALLAS"),(710,447,"WACO"),(647,586,"AUSTIN"),(969,580,"HOUSTON")]:
    d.ellipse((x-9,y-9,x+9,y+9),fill="#1f291f")
    mark(x,y-33 if title!="ABILENE" else y+34,title,27,"#1f291f",1,3)
d.rectangle((19,19,1227,747),outline="#664421",width=3)
mark(296,92,"TEXAS  /  ROUTES",63,"#1e2823",1,10)
save("chart",1.01)

blank(976,268,"#18202a")
d.rectangle((12,12,964,255),outline="#e4bf78",width=5)
mark(488,78,"ALAMO CHAPTER",87,"#f2d298",0,4)
mark(488,188,"KEEP OUT",61,"#c74325",1,14)
save("chapter",2.23)

blank(1368,230,"#324345")
d.rectangle((7,8,1361,222),outline="#94846a",width=5)
mark(686,103,"ALAMO   /   ARMORY",151,"#eedbad",0,7)
save("armory",3.17)
blank(1688,427,"#241f1c")
d.rectangle((12,12,1676,415),outline="#b5a477",width=6)
mark(834,119,"REPLACEMENT   PARTS",147,"#dbc69a",0,9)
d.rectangle((62,224,1626,383),fill="#821d13")
mark(832,293,"CHAPTER  USE  ONLY",113,"#f8e2b8",1,24)
save("crate",1.3)
blank(624,298,"#b39d67")
mark(313,76,"A-51    REG.",90,"#27201d",0,4)
mark(318,229,"S/N 80231-B",64,"#481705",2,2)
save("part",1.6)
blank(728,216,"#6c180e")
d.rectangle((11,11,718,205),outline="#e5a66f",width=5)
mark(364,98,"SEALED",139,"#efce88",1,15)
save("shut",1.04)

# Civic broadsides. Each has a different press run and amount of wear.
blank(2048,442,"#113a3c")
for i in range(21):
    star(58+96*i,54,17,"#c98c2f")
    star(58+96*i,387,17,"#c98c2f")
d.rectangle((13,9,2036,431),outline="#c3a16c",width=4)
mark(1024,199,"UNITY OF AUSTIN",242,"#efd69d",0,16)
save("unity",1.78)
blank(1150,527,"#173136")
d.rectangle((24,23,1126,501),outline="#e7b854",width=8)
for i in [-1,1]:
    star(575+i*397,168,58,"#edaf47")
mark(583,157,"MAYOR",95,"#e6c693",1,22)
mark(579,327,"KEATS",194,"#f5d89d",0,12)
save("mayor",1.3)
blank(925,1336,"#dfc08f")
lead="#1a3538"
ivory="#edcd9d"
ink="#8f2a1b"
d.rectangle((22,24,902,1315),outline=lead,width=9)
d.rectangle((37,38,888,505),fill=lead)
mark(459,157,"M A Y O R",107,ivory,1,13)
mark(460,322,"KEATS",240,ivory,0,8)
d.ellipse((168,481,757,1070),fill=lead)
for x,y,r in [(324,826,125),(459,688,135),(594,826,125)]:
    d.ellipse((x-r,y-r,x+r,y+r),fill=ivory)
    d.ellipse((x-r+23,y-r+23,x+r-23,y+r-23),fill=lead)
star(459,786,120,ivory)
mark(461,1144,"ONE AUSTIN",113,lead,1,9)
mark(462,1247,"HUMAN OR MUTANT",51,lead,1,9)
save("keats",3.41)
for a,b in [((61,467),(852,989)),((806,385),(96,1118))]:
    for j in range(223):
        q=rng.uniform(-61,62)
        d.line((a[0]+rng.randint(-43,115),a[1]+q,b[0]-rng.randint(-43,101),b[1]+q*.71),fill=ink,width=rng.randint(1,6))
    for j in range(23):
        t=rng.random()
        x=a[0]*(1-t)+b[0]*t
        y=a[1]*(1-t)+b[1]*t
        d.line((x,y,x+rng.uniform(-4,3),y+rng.uniform(60,201)),fill=ink,width=rng.randint(1,6))
d.rectangle((37,1084,887,1290),fill=ink)
mark(470,1179,"CRUSHER",139,"#fce0af",0,6)
save("torn",4.13)
blank(850,420,"#392c27")
d.rectangle((16,13,833,403),outline="#a58c61",width=6)
mark(424,114,"AUSTIN",108,"#dfc898",0,14)
mark(424,273,"CITY LIMITS",96,"#dcc390",1,9)
save("limits",4.16)

# The Stockton fuse yard and the crown of the mainframe.
blank(2048,486,"#2e2921")
d.rectangle((28,25,2020,459),outline="#dcb064",width=9)
for x in [128,1920]:
    star(x,242,74,"#d7ab50")
mark(1024,169,"FORT STOCKTON",227,"#ffe7b3",0,17)
mark(1026,365,"S H A L E ' S   A R M Y",83,"#efa04d",1,7)
save("stockton",6,8)
blank(1376,388,"#141b19")
d.rounded_rectangle((10,9,1366,374),33,outline="#99865b",width=6)
mark(685,153,"CALIX",238,"#ffd599",3,53)
mark(687,314,"FORT STOCKTON   TX",53,"#cda261",2,14)
save("calix",1.55)
blank(1192,297,"#c7a259")
d.rectangle((15,15,1176,282),outline="#4a1e12",width=8)
mark(596,99,"LIVE CIRCUIT",135,"#4c2216",0,12)
mark(598,227,"ISOLATE BEFORE SERVICE",49,"#36140e",2,9)
save("danger",2.41)
blank(1060,1060,"#281910")
for j in range(48):
    a=math.pi*j/24
    r=410 if j%4==0 else 452
    d.line((530+r*math.cos(a),530+r*math.sin(a),530+488*math.cos(a),530+488*math.sin(a)),
           fill=("#dd602c" if j%4 else "#ffd884"),width=(7 if j%4 else 15))
save("rotor",.6,4,.08)

# The four lines occupy equal, disjoint scan bands. The stage reveals
# the glyphs from left to right to match each group of teletype strikes.
blank(1400,832,"#07140e")
phosphor="#7df79b"
amber="#ffad5a"
mark(104,133,"C A L I X    /    W A R   R O O M",49,"#52b57c",2,anchor="lm")
mark(1294,133,"TX",51,phosphor,2,anchor="rm")
d.line((102,191,1293,191),fill="#53b37a",width=4)
for y,line in [(279,"TO: ALL TEXAS"),(405,"BY ORDER OF"),(531,"SHALE'S ARMY"),(667,"SUBMIT")]:
    mark(104,y,line,107 if y<660 else 121,phosphor if y<660 else amber,2,8,"lm")
save("mandate",0,2,.12)
blank(1400,832,"#07140e")
save("idle",0,2,.12)

blank(1756,433,"#1b312b")
d.rectangle((24,19,1730,414),outline="#f8dfa9",width=9)
star(176,216,109,"#f1ae49")
star(1580,216,109,"#f1ae49")
mark(878,141,"LONE STAR",178,"#f5e1c2",0,29)
mark(874,312,"ABILENE   /   FREIGHT",86,"#efb451",2,5)
save("freight",2.71,6,.28)
blank(788,621,"#c97d28")
d.rectangle((23,21,765,600),outline="#302419",width=21)
mark(394,177,"STOP",245,"#14150c",0,8)
mark(398,407,"FOR CHECK",121,"#311f13",0,6)
mark(389,522,"KEEP RIGHT",72,"#4e2c16",1,8)
save("halt",5.31,7)
