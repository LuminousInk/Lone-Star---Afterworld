"""Build the derelict skyline, south approach and Lone Star cloth in 3D.

Invoke with Blender's Python module. Supply an output filename, horizontal
resolution, and samples per pixel after '--'. All distances are metres.
"""
from scenery import (Set, Random, material, reset, F, EYE, sx, z_at, xyz,
                     Vector, Euler, sin, cos, sqrt, pi, tau, Path, bpy)
from salvage import salvage, shard
import sys

args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0]).resolve()
out.parent.mkdir(parents=True,exist_ok=True)
scene=reset(int(args[1]),int(args[2]),out)
rng=Random(2199)
roll,between,pick,integer=rng.random,rng.uniform,rng.choice,rng.randint
soot=material('Blackened girders',(.027,.035,.036),.45,.65)
rust=material('Oxide',(.31,.12,.035),.57,.60)
sand=material('Mortar',(.387,.28,.169))
plaster=material('Plaster',(.503,.51,.415))
slate=material('Cast stone',(.157,.16,.149))
asphalt=material('Tar',(.042,.056,.06))
glass=material('Glass',(.051,.086,.086),.84,.23)
black=material('Void',(.006,.009,.008))
brass=material('Bronze trim',(.517,.351,.158),.78,.41)
red=material('Siren',(1,.007,.003),emit=11.)
amber=material('Torchlight',(1,.241,.031),emit=2.01)
cream=material('Bare filament',(1,.812,.291),emit=4.62)
blue=material('Arc glint',(.071,.534,1.),emit=5.)
shell=material('Found metal',(.8,.76,.58),.72,.52,'rust',.244,.31)
iron=material('Weathered iron',(.415,.371,.29),.51,.56,'rust',.521,.435)
cinder=material('Charcoal concrete',(.679,.759,.75),.071,.72,'ironstone',.074,.56)
debris=material('Iron-rich clay',(.8,.785,.714),.042,.766,'playa',.18,.66)
tar=material('Worn highway',(.91,.98,1.06),.13,.70,'roadbed',.107,.41)
stripe=material('Paint',(.782,.416,.082),.064,.46)
wood=material('Carbonized limbs',(.042,.028,.009),.042,.84,'rust',.122,.34)
brush=material('Dry shrubs',(.24,.128,.027),.009,.71)
straw=material('Bluestem',(.65,.411,.114),.07,.57)
spine=material('Spear grass',(.172,.136,.053),.002,.81)
def skyline():
    s=Set()
    def tower(x,y,w,d,h,steps=0,burned=False):
        floor=between(3.2,5.12)
        paint=pick([sand,slate,plaster,asphalt,soot])
        core=between(.26,.78)
        depth=d*between(.35,.78)
        s.box(paint,(x,y,h/2),(w*core,depth,h))
        faces=integer(4,13)
        span=w/faces
        trim=pick([rust,slate,soot,sand])
        shellclr=pick([glass,soot,slate,asphalt])
        s.box(shellclr,(x,y,h*.39),(w-.51,d-.46,h*.78))
        for n in range(faces+1):
            hh=h*(between(.72,1.12) if burned else 1.)
            fx=x-w*.5+n*span
            for j in [-.5,.5]:
                s.box(trim,(fx,y+j*d,hh*.5),(span*.21,1.31,hh))
            if roll()<.39:
                s.span(soot,(fx,y-d*.5,hh),(fx+between(-1.4,1.4),y-d*.5,hh+between(1.8,8.6)),.42)
        for n in range(round(.8*h/floor),round(h/floor)+1):
            z=n*floor
            if burned and roll()<.28:continue
            s.box(trim,(x,y,z),(w+1.32,d+1.036,.86))
            for _ in range(integer(1,4)):
                length=between(.12,.58)*w
                s.box(paint,(x+(.5*w-.5*length)*pick([-1,1]),y-d*.12,z+floor*.44),
                      (length,d*.67,floor*.92))
        for n in range(1,int(h/floor*.79),max(1,int(75/w))):
            z=n*floor
            s.box(trim,(x,y,z),(w+.16,d+.24,.81))
            for _ in range(round(w/21)):
                if roll()<.62:continue
                i=integer(0,faces-1)
                pt=(x-w*.5+(i+.5)*span,y-.5*d-.079,z+floor*.39)
                s.box(pick([amber,amber,cream,glass]),pt,(span*between(.24,.85),.32,.51*floor))
        for n in range(steps):
            h1=h+3.6*n
            s.box(pick([paint,trim]),(x,y,h1),(w*.85-n*1.84,d*.86-n*2.,3.63))
        if w>18:
            for _ in range(integer(2,7)):
                fx=x+w*between(-.45,.45)
                hh=h+3.6*steps+between(1.71,19.7)
                s.tube(soot,(fx,y,h*.94),(fx+between(-1,1),y,hh),between(.28,.84),5,.18)
        if roll()<.58:s.box(red,(x,y,h+steps*3.6+2),(1.58,1.25,1.24))
    # Far sprawl and the uneven roofs of the old business district.
    s.box(slate,(0,2100,-16),(7400,4170,32))
    for i in range(275):
        y=between(1400,2970)
        x=sx(between(-.10,1.1),y)
        h=between(26,111)*(1+.33*sin(x/197))
        s.box(pick([soot,slate,plaster,glass]),(x,y,h*.5),(between(12,91),between(15,55),h))
        if roll()<.19:s.tube(soot,(x,y,h),(x,y,h+between(7,35)),2.,6,.69)
    for i in range(33):
        y=between(735,1400)
        u=between(.011,.878)
        if .412<u<.47:continue
        tower(sx(u,y),y,between(19.,48.),between(17.,40.),between(32,97),0,roll()<.517)
    for u,y,w,h,step,burn in [
        (.297,1045,51,127,2,False),(.337,843,33,148,0,True),
        (.385,958,37,117,3,False),(.515,951,41,143,0,True),
        (.561,1180,67,193,4,False),(.613,1022,49,228,1,True),
        (.207,1453,67,108,1,True),(.487,862,23,74,2,True)]:
        tower(sx(u,y),y,w,w*.84,h,step,burn)
    s.finish('Burned skyline')
def reunion(u=.452,y=845):
    s=Set()
    # Three service shafts surround the lift. The exterior sphere is
    # formed from latitude rings connected by alternating diagonals.
    x=sx(u,y)
    center=z_at(.525,y)
    r=22.6
    s.tube(slate,(x,y,0),(x,y,center-5),5.35,12)
    for j in range(3):
        a=tau*j/3
        px=x+8.92*cos(a)
        py=y+8.92*sin(a)
        s.tube(plaster,(px,py,0),(px,py,center-6.8),2.635,9)
        for k in range(1,10):
            h=(center-r)*k*.1
            s.span(soot,(x,y,h),(px,py,h),.69)
            if k%3:s.box(amber,(px,py-3.,h),(1.12,1.03,1.72))
    for k in range(3):
        z=center-9+k*4.82
        s.tube(soot,(x,y,z),(x,y,z+4.14),14.6,32)
        s.tube(brass,(x,y,z),(x,y,z+.57),15.3,32)
        for j in range(19,35,2):
            if roll()<.5:continue
            a=tau*j/38
            s.box(pick([glass,amber,amber]),(x+14.32*cos(a),y+14.32*sin(a),z+2),(2.6,2,1.65))
    prev=None
    for i in range(12):
        angle=pi*(i/11-.5)
        z=center+r*sin(angle)
        rad=max(1.3,r*cos(angle))
        ring=[]
        for j in range(17):
            a=tau*(j+(i%2)*.5)/17
            p=(x+rad*cos(a),y+rad*sin(a),z)
            ring.append(p)
            if roll()<.135:s.box(pick([red,amber,amber,cream]),p,(1.34,1.34,1.34))
        for j,p in enumerate(ring):
            s.span(soot,p,ring[j-1],1.17)
            if prev:
                s.span(soot,p,prev[j],.945)
                s.span(soot,p,prev[(j-1+2*(i%2))%17],.76)
        prev=ring
    s.tube(soot,(x,y,center+r),(x,y,center+r+13),.74,6,.32)
    s.box(red,(x,y,center+r+13),(1.94,1.94,1.73))
    s.finish('Reunion Tower')
def derelict(s,x,y,w,d,h):
    # Unroofed loading docks and skeletal warehouses.
    m=pick([sand,slate,rust,iron,cinder])
    s.box(m,(x,y,.185*h),(w,d,h*.37))
    n=integer(5,9)
    for j in range(n+1):
        fx=x+(j/n-.5)*w
        for a in [-1,1]:
            fy=y+a*d*.5
            hh=h*between(.6,1.1)
            s.box(soot,(fx,fy,hh*.5),(.316,.43,hh))
            if j<n and roll()<.61:
                s.box(m,(fx+.49*w/n,fy,hh*.42),(.97*w/n,.28,hh*.84))
            if j<n and roll()<.073:s.box(amber,(fx+.41*w/n,fy-.18,h*.34),(.67*w/n,.17,.52))
        if roll()<.7:
            s.span(rust,(fx,y-d*.5,h*.78),(fx,y,h*1.06),.267)
            s.span(rust,(fx,y,h*1.06),(fx,y+d*.5,h*.78),.262)
    s.box(soot,(x,y,h*.757),(w,.21,.38))
def yard():
    s=Set()
    for i in range(81):
        y=between(112,534)
        x=sx(between(-.05,1.036),y)
        if abs(x+.208*y)<12:continue
        derelict(s,x,y,between(9,31),between(7,24),between(3,14.22))
    for i in range(8):
        y=between(260,618)
        x=sx(pick([between(.08,.25),between(.516,.56)]),y)
        h=between(26,50)
        r=between(1.4,3.52)
        for k in range(7):
            s.tube(pick([soot,slate]) if k%2 else rust,(x,y,h*k/7),(x,y,h*(k+1)/7),r*(1.-k*.078),12,r*(.96-k*.078))
        s.tube(black,(x,y,h),(x,y,h+1.21),r*.61,12)
        s.box(red,(x,y-1,h+.79),(.51,.64,.67))
    s.finish('Freight yards')
def centerline(y):
    return -3.21-.103*y+.81*sin(.0611*y)
def terrain(x,y):
    edge=abs(x-centerline(y))
    rough=min(1,max(0,(edge-3.8)*.215))
    n=sin(x*.445+y*.29)*.39+sin(y*.28-x*.23)*.35+cos(y*.458+x*.78)*.19
    return (.17+.035*sin(.44*y)+.038*sin(x*1.62+y*.11)+.016*sin(y*1.22+x*.53)
            +rough*(.81+n+.071*cos(2.25*y)+.052*sin(1.8*x-2.1*y)+.079*cos(x*2.41+y*1.47)))
def approach():
    s=Set()
    # Grid adapted to the perspective along the highway. The shoulder
    # follows the ground profile even where the surface has buckled.
    nx=104
    last=None
    y=13.
    while y<275:
        row=[]
        for i in range(-nx,nx+1):
            k=abs(i)
            distance=.134*k if k<39 else 5.091+1.41*(1.077**(k-38)-1.)
            x=centerline(y)+(distance if i>0 else -distance)
            row.append((x,y,terrain(x,y)))
        if last:
            for i in range(2*nx):
                k=abs(i-nx+.5)
                mat=tar if k<31.9+between(-1.86,1.) else pick([debris,debris,debris,cinder]) if k<48 else debris
                points=[last[i],last[i+1],row[i+1],row[i]]
                if roll()<.5:s.append(points,[(0,1,2),(0,2,3)],mat)
                else:s.append(points,[(1,2,3),(3,0,1)],mat)
        last=row
        y+=max(.23,y*.015)
    # Side stripes and remnants of the broken yellow centreline.
    for shift in [-4.054,-.141,.141,4.054]:
        for i in range(738):
            y=14.+i*.182
            if (i%47>26 and abs(shift)<1) or roll()<.077:continue
            quad=[]
            for dy,dx in [(0,-1),(0,1),(.184,1),(.184,-1)]:
                sy=y+dy
                x=centerline(sy)+shift+between(.05,.085)*dx
                quad.append((x,sy,terrain(x,sy)+.018))
            s.face(plaster if abs(shift)>1 else stripe,quad)
    for _ in range(68):
        y=between(17,52)
        x=centerline(y)+between(-3.5,3.5)
        for k in range(integer(4,15)):
            xx,yy=x+between(-.29,.18),y+between(.038,.31)
            r=between(.011,.036)
            s.face(asphalt,[(x-r,y,terrain(x,y)+.024),(x+r,y,terrain(x,y)+.024),
                 (xx+r,yy,terrain(xx,yy)+.024),(xx-r,yy,terrain(xx,yy)+.024)])
            x,y=xx,yy
    s.finish('Interstate')
    s=Set()
    for side in [-1,1]:
        rail=None
        for k in range(44):
            y=17.8+k*2.91
            x=centerline(y)+4.67*side
            z=terrain(x,y)
            if roll()<.126:
                rail=None
                continue
            tip=(x+between(-.145,.21),y,z+between(.68,1.0))
            s.span(shell,(x,y,z-.14),tip,.127,.096)
            if rail and roll()>.15:
                for j in [0,.13,.231]:
                    a=Vector(rail)+Vector((0,0,-j))
                    b=Vector(tip)+Vector((0,0,-j))
                    s.span(iron if j==.13 else shell,a,b,.111,.143)
                s.box(stripe,tip,(.12,.035,.126))
            rail=tip
    chips=Random(1778)
    for i in range(1160):
        y=between(17,66)
        side=pick([-1,1])
        if roll()<.072:
            x=centerline(y)+between(-4.4,4.4)
            d=between(.021,.157)
        else:
            x=centerline(y)+side*between(3.14,16.1)
            d=between(.024,.616)*between(.51,1.4)
        z=terrain(x,y)
        paint=pick([asphalt,iron,sand,debris,cinder,cinder])
        size=(d*between(.18,.982),d*between(.281,.98),d*between(.24,.88))
        rotation=(between(-.58,.61),between(-.76,.57),between(-1.51,1.48))
        if i%8==0:s.box(paint,(x,y,z+.017),size,rotation)
        else:shard(s,paint,(x,y,z+.02),size,rotation,chips)
    s.finish('Shoulder and debris')
def viaduct():
    s=Set()
    def p(u,w=0):
        return Vector((-51+u*42+w*.749,49+u*81-w*.427,12.39-3.52*u+.617*sin(u*6.86)))
    for i in range(16):
        u=i/16
        a,b=p(u),p(u+.0625)
        if i in (7,8) or i==13:continue
        if i==6:b.z-=4.29
        if i==9:a.z-=6.74
        if i==12:b.z-=1.73
        for j in range(7):
            shift=Vector((j-3,-(j-3)*.55,0))*1.81
            lift=Vector((0,0,.78))
            s.span(slate,a+shift+lift,b+shift+lift,2.01,.55)
            s.span(iron,a+shift,b+shift,.62,1.04)
            s.span(rust,a+shift-lift*.64,b+shift-lift*.64,.87,.128)
        if i%2==1 and i!=9:
            for side in [-1,1]:
                pt=a+Vector((side*3.65,side*(-2),-.25))
                s.box(cinder,(pt.x,pt.y,pt.z*.5),(1.69,1.74,pt.z))
                s.box(slate,pt,(2.6,2.65,.95))
        for j in range(6):
            shift=Vector((6.43,-3.53,0))
            v=a.lerp(b,j/6)+shift+Vector((0,0,1.02))
            tip=v+Vector((0,0,between(.69,1.11)))
            if roll()<.86:
                s.span(rust,v,tip,.105)
                s.span(iron,tip,tip+(b-a)/6,.141)
            if i in (6,9,12) and roll()<.90:
                s.span(rust,v,v+Vector((between(-.5,1.51),.25,between(-5.71,-1.65))),between(.036,.103))
        if i%3==1:
            v=a+Vector((6.1,-3.35,1.0))
            q=v+Vector((between(-2.54,.678),.4,between(4.8,6.42)))
            s.tube(soot,v,q,.145,6,.096)
            s.span(soot,q,q-Vector((1.41,-.78,-.33)),.17)
    s.finish('Broken flyover')
def linework():
    s=Set()
    poles=[]
    for i,(u,y,h) in enumerate([(-.032,26,17.1),(.103,40,15.5),(.214,65,12.55),(.287,92,14.11),
                                (.349,134,13.7),(.394,198,14.1),(.42,261,13.81)]):
        x=sx(u,y)
        lean=between(-2.71,1.37)
        top=Vector((x,y,h))
        s.tube(iron,top-Vector((lean,-.4,h)),top,between(.18,.242),9,.139)
        for z in [.56,1.97]:
            pt=top-Vector((z*lean/h,0,z))
            s.box(iron,pt,(5.01,.278,.176),(0,.026,.16))
            for side in [-1,1]:
                s.span(soot,pt-Vector((0,0,1.07)),pt+Vector((1.56*side,0,.05)),.069)
            for j in [-2,-1,1,2]:
                v=pt+Vector((j*1.076,.04,.13))
                s.tube(glass,v,v+Vector((0,0,.34)),.103,8,.146)
        if i in (1,2):
            s.tube(soot,(x+.64,y,h-2.8),(x+.64,y,h-1.36),.49,10)
            s.tube(shell,(x+.64,y,h-1.55),(x+.64,y,h-1.23),.55,10)
        poles.append(top)
    for k in range(len(poles)-1):
        for j in [-2,-1,1,2]:
            a=poles[k]+Vector((j*1.076,.04,-.22))
            b=poles[k+1]+Vector((j*1.076,.04,-.22))
            if k==1 and j==1:
                s.cable(soot,a,a+Vector((-1.2,2.31,-13.89)),3.61,.032)
            else:s.cable(soot,a,b,between(1.19,3.01),.025)
    s.finish('Cut lines')

def flag():
    # A sun-bleached Texas flag. Triangles follow the billow rather than
    # a screen-space deformation, including the inlaid five-point star.
    s=Set()
    cloth=material('Linen',(.696,.467,.273),.01,.866,emit=.091)
    claret=material('Vermilion',(.487,.032,.011),.01,.784,emit=.072)
    indigo=material('Indigo',(.019,.062,.102),.0,.809,emit=.124)
    pale=material('Star',(.892,.751,.477),0,.74,emit=.259)
    d=14.72
    origin=xyz(.042,.031,d)
    length,height=6.81,3.636
    def cloth_point(u,v):
        lead=u**1.32
        sway=sin(8.41*u-1.061*v)+.49*sin(15.51*u+3.21*v+.141*sin(u*15))+sin(4.14*u+3.01*v)*.49
        weave=sin(32.14*u-1.88*v+2.09*sin(7.13*u+v*3.44))*.032+.014*cos(42.*u+v*8.01)
        return origin+Vector((length*u-.128*sway*u+.125*v, u*(.681*sway+.47*weave)+.23*v*v,
               -v*height + .31*sin(7.*u-v*1.16)*u+.231*lead*sin(9.6*u+4.6*v)
               -1.21*u+.76*lead**1.9+weave*(.12+1.55*lead)))
    holes=[(between(.294,.93),between(.0,1.),between(.002,.014)) for _ in range(78)]
    def burned(u,v):
        for x,y,dsize in holes:
            if abs(x-u)>dsize*1.142:continue
            if (u-x)**2+.75*(v-y)**2<dsize**2*between(.51,1.21):return True
        if v>.983 and roll()<.68*u:return True
        return False
    # Long tears follow the threads, with a different length at each edge.
    def rip(v):
        cut=.846+.031*sin(v*19)+.06*sin(59.*v+.71*sin(23*v))+.086*sin(113.*v)+.035*cos(289.*v)
        for a,b,c in [(.321,.041,.21),(.508,.019,.113),(.71,.034,.39),(.84,.07,.215),(.909,.01,.31),(.138,.012,.323)]:
            cut-=c*max(0.,1.-abs(v-a)/b)**1.32
        return cut+between(-.018,.018)
    nx,ny=216,110
    prev=[]
    for j in range(ny+1):
        v=j/ny
        row=[tuple(cloth_point(i/nx,v)) for i in range(nx+1)]
        if j:
            end=rip(v)
            for i in range(nx):
                u=i/nx
                if u>end or burned(u,v):continue
                if .217<u<.52 and .759<v<.808 and abs(v-.78-u*.026-sin(23.*u)*.003)<.006:continue
                if .485<u<.914 and abs(v-.26+.07*(1-u)-.013*cos(u*6.4))<.006:continue
                color=(indigo if u<.313 else cloth if v<=.5 else claret)
                if roll()<.0047:color=iron
                pts=[prev[i],row[i],row[i+1],prev[i+1]]
                s.append(pts,[(0,1,2),(2,3,0)],color)
        prev=row
    def star_point(pt):
        return cloth_point(.156+pt.x/length,.49-pt.y/height)-Vector((0,.041,0))
    ring=[Vector((cos(pi/2-tau*i/10),sin(pi/2-tau*i/10)))*(1 if i%2==0 else .401)*.864 for i in range(10)]
    for i in range(10):
        a,b=ring[i],ring[(i+1)%10]
        for j in range(8):
            for k in range(12):
                a1=a.lerp(b,j/8.)
                b1=a.lerp(b,(j+1)/8.)
                s.face(pale,[star_point(a1*(k/12)),star_point(b1*(k/12)),star_point(b1*((k+1)/12)),star_point(a1*((k+1)/12))])
    # Seams, loose cords and the heavy retaining rings.
    for u in [.012,.309,.318]:
        for j in range(28):
            s.tube(iron,cloth_point(u,j/28.),cloth_point(u,(j+1)/28.),.0086,4)
    anchor=origin+Vector((-.091,0,.281))
    slope=Vector((.39,0,-anchor.z))
    s.tube(shell,anchor,anchor+slope,.0613,12,.143)
    s.tube(brass,anchor+Vector((0,0,.182)),anchor,.022,8,.103)
    for j in range(8):
        v=j/7.
        hook=origin+Vector((-.1+v*.083,0,-height*v))
        s.tube(shell,hook,cloth_point(.022,v),.024,6)
        s.tube(rust,hook-Vector((0,0,.054)),hook+Vector((0,0,.054)),.092,9)
    s.cable(soot,anchor,anchor+Vector((2.116,.71,-17.42)),9.17,.015)
    s.finish('The Lone Star')

if __name__=='__main__':
    skyline()
    reunion()
    yard()
    approach()
    viaduct()
    linework()
    salvage(terrain,centerline,[soot,shell,rust,plaster,debris,brass,iron,slate,glass,red,amber,cream,wood,brush,straw,spine])
    if '--lone-star' in args:flag()
    bpy.ops.render.render(write_still=True)
