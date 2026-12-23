"""Details for the roadside set. All components are built in world space."""
from scenery import Vector, Euler, Set, sin, cos, sqrt, pi, tau, Random

def shard(s,p,centre,size,rot,rng):
    # Split a chunk through three planes instead of scattering perfect cubes.
    x,y,z=size
    points=[]
    basis=Euler(rot).to_matrix()
    n=rng.randint(4,8)
    phase=rng.uniform(0.,1.)
    for i in range(n):
        t=tau*(i+.27*rng.random()+phase)/n
        r=rng.uniform(.65,1.12)
        for h in [0,1]:
            k=r*(.82 if h==1 else 1.)
            pt=Vector((cos(t)*x*k,sin(t)*y*k,z*(h-.45+rng.uniform(-.33,.34))))
            points.append(basis@pt+Vector(centre))
    faces=[]
    for i in range(n):
        a,b=i*2,(i+1)%n*2
        faces.extend([(a,b,b+1),(b+1,a+1,a)])
    faces.extend([tuple(range(1,2*n,2)),tuple(reversed(range(0,2*n,2)))])
    s.append(points,faces,p)

def salvage(terrain,centerline,m):
    rnd=Random(1979)
    between,chance,pick=rnd.uniform,rnd.random,rnd.choice
    soot,shell,rust,ash,silt,bronze,iron,steel,glass,red,amber,chalk,wood,brush,straw,spine=m
    s=Set()
    # Wrecked civilian sedans with aeroplane fins and twin headlamps.
    # Positive local Y is the direction of travel.
    def jalopy(x,y,heading,stress,paint):
        point=Vector((x,y,terrain(x,y)-.086))
        tilt=Euler((.041,-.102*stress,heading)).to_matrix()
        def pt(x,y,z):
            return point+tilt@Vector((x,y,z))
        def plank(p,x,y,z,w,d,h,r=(0,0,0)):
            s.box(p,pt(x,y,z),(w,d,h),tilt@Euler(r).to_matrix())
        def rod(p,a,b,r,r2=None,n=11):
            s.tube(p,pt(*a),pt(*b),r,n,r2)
        plank(soot,0,0,.421,2.11,5.52,.47)
        plank(paint,0,-.1,.76,2.251,5.46,.52)
        plank(rust,0,-2.665,.808,2.13,.25,.444)
        plank(iron,0,-2.804,.448,2.435,.214,.213)
        plank(steel,0,-2.853,.525,2.249,.151,.053)
        plank(soot,0,-2.81,.735,.553,.082,.265)
        plank(ash,0,-2.853,.73,.493,.023,.185)
        plank(shell,0,-1.821,1.031,1.93,1.78,.173,(-.062,0,0))
        plank(paint,0,1.81,1.112,1.91,1.61,.15,(-.099,0,0))
        for j in range(9):
            plank(iron,0,2.72,.594+j*.038,1.628,.126,.021)
        plank(steel,0,2.73,.529,2.463,.212,.138)
        for side in (-1,1):
            plank(paint,1.096*side,-.4,.937,.304,4.642,.403)
            plank(ash,1.256*side,-.403,.881,.032,4.715,.069)
            for j in range(2):
                disk=(.66+.281*j)*side
                rod(iron,(disk,2.652,.945),(disk,2.81,.945),.196,.174)
                rod(glass,(disk,2.811,.945),(disk,2.85,.945),.143,.121)
                rod(iron,(disk,-2.675,.904),(disk,-2.885,.904),.124,.099)
                rod(red if stress<.61 and j==0 else rust,(disk,-2.815,.904),(disk,-2.963,.904),.096,.041)
            # Aluminium trim turned green after a century outside.
            plank(steel,side*1.11,-1.85,1.322,.09,2.053,.06,(-.27,0,0))
            s.face(paint,[pt(side*1.119,-.21,1.08),pt(side*1.113,-2.941,1.615),
                           pt(side*1.132,-2.556,.88)])
            for wheel_y in [-1.742,1.667]:
                u=side*1.024
                rod(soot,(.883*side,wheel_y,.412),(1.26*side,wheel_y,.412),.468,.446,18)
                rod(iron,(u,wheel_y,.412),(1.283*side,wheel_y,.412),.287,.254,18)
                rod(soot,(1.284*side,wheel_y,.412),(1.294*side,wheel_y,.412),.218,.217)
                rod(steel,(1.29*side,wheel_y,.412),(1.31*side,wheel_y,.412),.105,.081)
            # Opened passenger door and dull glass.
            skew=side*.107
            q=stress*.084
            a=pt(1.079*side,-1.516,1.072)
            b=pt(.88*side,-.762,1.779-q)
            c=pt(.856*side,.683,1.762-q)
            d=pt(1.069*side,1.51,1.103)
            for start,end in [(a,b),(b,c),(c,d)]:
                s.span(paint,start,end,.08)
            s.span(iron,pt(side*.954,-.032,1.04),pt(side*.87,-.13,1.748-q),.077)
            plank(soot,.46*side,.31,1.189,.712,.291,.474,(-.13,0,0))
            if stress<.9:s.face(glass,[b,c,d,a])
            plank(iron,1.238*side,.08,.63,.097,.998,.207)
        s.face(glass,[pt(.856,.69,1.745),pt(.991,1.491,1.093),pt(-1.012,1.502,1.077),pt(-.856,.69,1.745)])
        plank(paint,0,-.057,1.781-stress*.071,1.838,1.716,.103)
        plank(iron,0,-.058,1.84-stress*.071,1.466,1.467,.062)
        rod(iron,(.793,-1.93,1.151),(.677,-2.288,2.599),.012,.004)
    jalopy(centerline(28)-3.57,28,.618,1.1,shell)
    jalopy(centerline(43)-5.64,43,.143,.91,rust)
    jalopy(centerline(42)-2.72,42,3.812,1.4,soot)
    jalopy(centerline(67)+4.22,67,-.717,.46,iron)
    jalopy(centerline(86)-.31,86,-.036,.353,ash)
    s.finish('The wrecking yard')

    s=Set()
    for i in range(857):
        y=between(15,58)
        x=centerline(y)+between(3.779,16.52)*pick([-1,1])
        ground=Vector((x,y,terrain(x,y)-.024))
        size=between(.133,.709)
        if chance()<.03:size*=1.89
        for j in range(rnd.randint(6,16)):
            a=between(0.,tau)
            d=Vector((cos(a),sin(a),0.))
            r=ground+d*between(.019,.337)*size
            h=Vector((0,0,between(.281,1.06)))*size
            up=h+d*between(.14,.736)*size
            side=Vector((d.y,-d.x,0))*between(.012,.071)*size
            mid=r+up*.67+h*.114
            p=pick([straw,straw,brush,spine])
            s.append([r-side,r+side,mid-side*.63,mid+side*.63,r+up],[(0,1,3,2),(3,4,2)],p)
    for i in range(286):
        y=between(16.81,59.)
        x=centerline(y)+between(4.7,18.53)*pick([-1,1])
        base=Vector((x,y,terrain(x,y)-.061))
        length=between(.241,1.16)
        for k in range(rnd.randint(5,12)):
            tip=base+Vector((between(-.66,.66),between(-.41,.41),between(.47,1.23)))*length
            s.tube(brush,base,tip,.012*length,4,.006,False)
            for q in range(3):
                start=base.lerp(tip,between(.43,.73))
                end=start+Vector((between(-.24,.24),between(-.25,.25),between(.07,.29)))*length
                s.tube(brush,start,end,.007*length,3,.003,False)
                if chance()>.4:s.tube(straw,end,end+(tip-base)*.094,.0081,3,.003,False)
    s.finish('Bluestem, sharp grass and blown thorns')

    s=Set()
    def snag(x,y,h,lean):
        bottom=Vector((x,y,terrain(x,y)-.32))
        def branch(p,direction,radius,step):
            length=direction.length
            q=p+direction
            s.tube(wood if step>1 else soot,p,q,radius,7 if step>1 else 4,.664*radius,True)
            if not step:return
            for j in range(2+int(chance()>.7)):
                vec=direction.normalized()
                vec.x+=between(-.96,.97)
                vec.y+=between(-.54,.58)
                vec.z+=between(-.53,.34)
                if j==0:vec.z+=.745
                vec=vec.normalized()*length*between(.493,.851)
                branch(p.lerp(q,1 if j==0 else between(.651,.993)),vec,radius*between(.361,.681),step-1)
        branch(bottom,Vector((lean*h*.6,-.214,h*.48)),h*.038,4)
    for x,y,h,lean in [(-14.,23.,7.,.08),(-18.,44.,5.21,.36),(-30.4,58.,10.,-.17),
                        (2.6,29.,5.21,.35),(19.82,62.,9.84,-.31),(20.,29.,5.,.4)]:
        snag(x,y,h,lean)
    s.finish('Lightning-struck cottonwoods')
