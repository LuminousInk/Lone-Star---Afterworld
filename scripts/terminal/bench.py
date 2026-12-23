"""Original metal faceplate and inventory parts, lit in Blender Cycles.
Run in Blender 5.3 or its bpy Python environment. See docs/TERMINAL.md.
All positions are in front elevation, with the workbench along the XY plane.
"""
from math import sin, cos, pi, radians, hypot, atan2
from pathlib import Path
import sys
import warnings
import bpy as b
from mathutils import Vector

params = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else sys.argv[1:]
out = Path(params[0] if params else "src/ui/art/terminal").resolve()
out.mkdir(exist_ok=True, parents=True)
budget = int(params[1]) if len(params)>1 else 48
parts = params[2].split(",") if len(params)>2 else ["all"]
b.ops.wm.read_factory_settings(use_empty=True)
scene = b.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples, scene.cycles.use_denoising = budget, True
scene.cycles.max_bounces = 4
scene.cycles.use_adaptive_sampling = True
scene.render.film_transparent = True
scene.render.threads_mode, scene.render.threads = 'FIXED', 3
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 94
scene.render.image_settings.color_mode = 'RGBA'
scene.render.resolution_percentage = 200
scene.world = b.data.worlds.new("Workshop")
with warnings.catch_warnings():
    warnings.simplefilter('ignore', DeprecationWarning)
    scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.3,.33,.38,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.27
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
b.ops.object.camera_add(location=(0,0,25))
camera=scene.camera=b.context.object
camera.data.type='ORTHO'
camera.data.sensor_fit='HORIZONTAL'


def softbox(pos, size, power, color):
    b.ops.object.light_add(type='AREA',location=pos)
    lamp=b.context.object
    lamp.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    lamp.data.energy=power
    lamp.data.color=color
    lamp.data.shape='RECTANGLE'
    lamp.data.size,lamp.data.size_y=size


softbox((-6,7,8),(6,4),1370,(1,.87,.67))
softbox((4,1,10),(4,6),440,(.78,.88,1))
softbox((3,-8,3),(8,1),530,(.62,.74,.85))
softbox((2,6,3),(3,1),315,(1,.79,.53))


def srgb(rgb):
    return [((int(rgb[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)]+[1]


def paint(name, rgb, metal=0, rough=.4, age=.3, bump=.1):
    mat=b.data.materials.new(name)
    with warnings.catch_warnings():
        warnings.simplefilter('ignore', DeprecationWarning)
        mat.use_nodes=True
    nodes=mat.node_tree.nodes
    connect=mat.node_tree.links.new
    p=nodes.get('Principled BSDF')
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    uv=nodes.new('ShaderNodeTexCoord')
    def noise(scale):
        n=nodes.new('ShaderNodeTexNoise')
        connect(uv.outputs['Object'],n.inputs['Vector'])
        n.inputs['Scale'].default_value=scale
        n.inputs['Detail'].default_value=6
        n.inputs['Roughness'].default_value=.76
        return n
    n=noise(2.8)
    ramp=nodes.new('ShaderNodeValToRGB')
    color=srgb(rgb)
    for element,val,factor in zip(ramp.color_ramp.elements,(.30,.66),(1.-age,1.+age)):
        element.position=val
        element.color=[v*factor for v in color[:3]]+[1]
    connect(n.outputs['Fac'],ramp.inputs['Fac'])
    # Chipped finish. Noise is in workshop units so a gouge runs across a
    # built-up part without changing scale on each screw or gun barrel.
    ground=ramp.outputs['Color']
    scar=None
    if name not in ('Glass','Red stims','Polished edge','Copper','Cut slot') and (metal>.35 or name in ('Cherry red','Edge of button','Enamel')):
        coat=name in ('Cherry red','Edge of button','Enamel','Painted olive','Warning paint','Faded service green')
        def math(op,a,b):
            fn=nodes.new('ShaderNodeMath')
            fn.operation=op
            connect(a,fn.inputs[0])
            if isinstance(b,(int,float)):fn.inputs[1].default_value=b
            else:connect(b,fn.inputs[1])
            return fn.outputs[0]
        def flake(a,b):
            return math('ADD',math('MULTIPLY',a,.39),math('MULTIPLY',b,.61))
        gouges=noise(10)
        brushed=nodes.new('ShaderNodeVectorMath')
        brushed.operation='MULTIPLY'
        brushed.inputs[1].default_value=(.34,9.,2.6)
        connect(uv.outputs['Object'],brushed.inputs[0])
        connect(brushed.outputs[0],gouges.inputs['Vector'])
        trench=flake(n.outputs['Fac'],noise(14).outputs['Fac'])
        wall=math('MAXIMUM',trench,math('SUBTRACT',gouges.outputs['Fac'],.035))
        # Loss of the lacquer exposes a very narrow brighter ridge, with
        # darker corrosion in the well of each cut on mild steel.
        scar=nodes.new('ShaderNodeValToRGB')
        lo=.622 if name=='Cherry red' else (.585 if name in ('Worn steel','Scale') else .602)
        scar.color_ramp.elements[0].position=lo
        scar.color_ramp.elements[1].position=lo+.022
        connect(wall,scar.inputs['Fac'])
        nick=nodes.new('ShaderNodeValToRGB')
        nick.color_ramp.elements[0].position=lo+.017
        nick.color_ramp.elements[0].color=srgb('c2b59a' if coat else '958570')
        nick.color_ramp.elements[1].position=lo+.053
        nick.color_ramp.elements[1].color=srgb('4a4139' if coat or name=='Bronze' else '60331e')
        connect(wall,nick.inputs['Fac'])
        distress=nodes.new('ShaderNodeMixRGB')
        connect(scar.outputs['Color'],distress.inputs[0])
        connect(ground,distress.inputs[1])
        connect(nick.outputs['Color'],distress.inputs[2])
        ground=distress.outputs[0]
        roughness=math('ADD',math('MULTIPLY',noise(7).outputs['Fac'],.33),rough-.16)
        connect(math('ADD',roughness,math('MULTIPLY',scar.outputs['Color'],.14)),p.inputs['Roughness'])
    connect(ground,p.inputs['Base Color'])
    bevel=nodes.new("ShaderNodeBump")
    bevel.inputs["Strength"].default_value=bump
    bevel.inputs["Distance"].default_value=.028
    height=noise(57).outputs["Fac"]
    if scar:height=math("SUBTRACT",height,math("MULTIPLY",scar.outputs['Color'],.69))
    connect(height,bevel.inputs["Height"])
    connect(bevel.outputs["Normal"],p.inputs["Normal"])
    return mat


black=paint('ABS charcoal','252927',.14,.39,.59)
rubber=paint('Hard rubber','101110',0,.56,.7)
casing=paint('Moulded graphite','383a34',.2,.36,.48)
steel=paint('Turned steel','9e9c89',.87,.34,.46,.07)
chrome=paint('Polished edge','daceaf',.87,.25,.36,.03)
oxide=paint('Worn steel','63604f',.79,.45,.81,.18)
cut=paint('Cut slot','0a0d0a',.03,.73,.87)

brass=paint('Bronze','b0813d',.82,.36,.69,.18)
edge=paint('Edge wear','ead4a5',.77,.29,.25,.02)
iron=paint('Blue steel','45484a',.86,.32,.65,.18)
scale=paint('Scale','282425',.77,.48,.87,.29)
rust=paint('Oxide','754225',.46,.53,.88,.29)
khaki=paint('Painted olive','695d35',.47,.48,.85,.24)
rim=paint('Raised lip','967f67',.68,.43,.71,.19)
crimson=paint('Cherry red','b51108',.22,.31,.55,.035)
carmine=paint('Edge of button','700908',.24,.37,.68,.17)
cream=paint('Enamel','efd5a5',.11,.49,.31,.15)
orange=paint('Warning paint','d37c19',.36,.41,.67,.15)
straps=paint('Leather','493120',.09,.71,.64,.31)
wood=paint('Walnut','985329',.21,.47,.81,.25)
copper=paint('Copper','de7a3d',.72,.37,.71,.16)
ruby=paint('Red stims','ba2013',.18,.25,.32,.08)
glass=paint('Glass','85a6a1',.64,.18,.14,.01)
green=paint('Faded service green','62705e',.61,.46,.64,.19)
yellow=paint('Sunburst','e8ad48',.47,.29,.32,.14)
def dress(o,m,bv=0,segments=3):
    o.data.materials.append(m)
    if bv:
        bevel=o.modifiers.new("Edge break",'BEVEL')
        bevel.width=bv
        bevel.segments=segments
        bevel.harden_normals=True
        bevel.limit_method='ANGLE'
    weight=o.modifiers.new("Weighted",'WEIGHTED_NORMAL')
    weight.keep_sharp=True
    return o


def solid(points,z,depth,m,bv=0):
    n=len(points)
    vertices=[(x,y,h) for h in (z-depth,z) for x,y in points]
    faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]
    for j in range(n):
        k=(j+1)%n
        faces.append((j,k,k+n,j+n))
    mesh=b.data.meshes.new(m.name)
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    o=b.data.objects.new(m.name,mesh)
    scene.collection.objects.link(o)
    return dress(o,m,bv)


def block(x,y,z,w,h,d,m,r=.045,bv=.018,a=0):
    r=min(r,w*.48,h*.48)
    pts=[]
    for k,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
        for j in range(7):
            ang=(k+j/6)*pi/2
            px=sx*(w/2-r)+r*cos(ang)
            py=sy*(h/2-r)+r*sin(ang)
            pts.append((x+px*cos(a)-py*sin(a),y+px*sin(a)+py*cos(a)))
    return solid(pts,z,d,m,bv)


def disc(x,y,z,r,d,m,bv=.012,n=96):
    b.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d,location=(x,y,z-d/2))
    return dress(b.context.object,m,bv)


def ring(x,y,z,r,t,m):
    b.ops.mesh.primitive_torus_add(major_segments=96,minor_segments=12,major_radius=r,minor_radius=t,location=(x,y,z))
    return dress(b.context.object,m)


def screw(x,y,z,s,rot=0,small=True):
    disc(x,y,z,s,.12,rubber)
    ring(x,y,z-.01,s,.023,black)
    disc(x,y,z+.035,s*.79,.11,oxide,.022)
    disc(x,y,z+.043,s*.68,.032,steel,.018)
    for j in range(2 if small else 1):
        block(x,y,z+.055,s*(.89 if small else 1.45),s*.25,.022,cut,.013,.004,rot+j*pi/2)


def bar(x1,y1,x2,y2,z,w,h,m,r=.018,bv=.012):
    return block((x1+x2)/2,(y1+y2)/2,z,hypot(x2-x1,y2-y1),w,h,m,r,bv,atan2(y2-y1,x2-x1))


def pipe(points,r,m):
    shape=b.data.curves.new(m.name,'CURVE')
    shape.dimensions='3D'
    shape.bevel_resolution=3
    shape.bevel_depth=r
    path=shape.splines.new('BEZIER')
    path.bezier_points.add(len(points)-1)
    for point,co in zip(path.bezier_points,points):
        point.co=co
        point.handle_left_type=point.handle_right_type='AUTO'
    shape.materials.append(m)
    obj=b.data.objects.new(m.name,shape)
    scene.collection.objects.link(obj)
    return obj


def dome(x,y,z,r,h,m):
    b.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=18,radius=r,location=(x,y,z))
    obj=b.context.object
    obj.scale.z=h/r
    for poly in obj.data.polygons:poly.use_smooth=True
    obj.data.materials.append(m)
    return obj


def fastener():
    disc(0,0,.14,.974,.3,rubber,.07)
    disc(0,0,.193,.943,.28,scale,.04)
    ring(0,0,.16,.85,.074,oxide)
    disc(0,0,.215,.756,.25,rubber,.039)
    disc(0,0,.385,.665,.36,iron,.112)
    dome(0,0,.336,.672,.137,oxide)
    block(0,0,.466,1.24,.236,.036,rim,.032,.012,radians(-32))
    block(0,.016,.483,1.28,.189,.052,cut,.025,.01,radians(-32))


def bezel():
    disc(0,0,.115,.993,.33,black,.045)
    disc(0,0,.197,.958,.31,scale,.064)
    ring(0,0,.192,.891,.044,oxide)
    disc(0,0,.237,.882,.28,rim,.035)
    ring(0,0,.201,.832,.055,iron)
    disc(0,0,.241,.802,.26,cut,.024)
    ring(0,0,.228,.76,.022,black)


def press(down=False):
    bezel()
    z=.298 if down else .508
    disc(0,0,z-.018,.719 if down else .748,.35,black,.072)
    disc(0,0,z,.679 if down else .732,.32,carmine,.082)
    m=carmine if down else crimson
    dome(0,.01,z-.038,.646 if down else .685,.107,m)
    if not down:ring(0,.003,z-.008,.661,.024,crimson)


def radio_scale():
    # Stamped inset cup, 39 stops. The knobs align to zero at twelve.
    disc(0,0,.146,1.59,.32,black,.082,160)
    disc(0,0,.201,1.543,.37,scale,.054,160)
    ring(0,0,.194,1.529,.047,steel)
    ring(0,0,.204,1.47,.031,brass)
    disc(0,0,.213,1.441,.22,rubber,.041,160)
    ring(0,0,.22,1.172,.022,oxide)
    for i in range(39):
        a=2*pi*i/39
        long=i%3==0
        u,v=sin(a),cos(a)
        s=1.226 if long else 1.326
        bar(u*s,v*s,u*1.401,v*1.401,.227,.062 if long else .037,.022,cream if long else edge,.008,.003)
        if not i%13:
            disc(u*1.173,v*1.173,.249,.054,.083,crimson)
    disc(0,0,.25,1.106,.17,cut,.022)


def tuning():
    # Knurled metal edge and slightly recessed Bakelite face.
    disc(0,0,.315,1.046,.33,rubber,.065,128)
    disc(0,0,.414,.991,.271,scale,.044,128)
    ring(0,0,.389,.967,.043,iron)
    for i in range(32):
        a=2*pi*i/32
        x,y=sin(a),cos(a)
        block(.916*x,.916*y,.494,.169,.26,.30,oxide,.051,.036,-a)
    disc(0,0,.522,.871,.24,black,.057,128)
    ring(0,0,.499,.804,.054,rim)
    disc(0,0,.507,.764,.153,scale,.037)
    ring(0,0,.511,.696,.017,brass)
    disc(0,0,.582,.646,.291,casing,.119)
    dome(0,0,.501,.626,.133,black)
    # Raised pointer rotates with the drum.
    block(0,.018,.687,.392,1.509,.313,rubber,.123,.058)
    block(0,.015,.723,.301,1.436,.246,steel,.095,.049)
    block(0,.017,.738,.245,1.384,.091,oxide,.087,.041)
    block(0,.462,.759,.114,.505,.057,cream,.023,.012)
    disc(0,.724,.769,.087,.103,orange,.021)
    ring(0,-.417,.744,.064,.015,brass)
    disc(0,-.417,.745,.056,.028,cut,.019)

def vent():
    for i,(w,dy) in enumerate(((2.7,.395),(3.48,.0),(2.7,-.395))):
        block(0,dy-.023,.066,w,.193,.137,scale,.092,.049)
        block(0,dy,.124,w-.053,.139,.156,oxide,.069,.063)
        block(0,dy,.152,w-.13,.099,.072,rim,.047,.033)
    disc(0,0,.18,.794,.3,scale,.072)
    disc(0,0,.252,.691,.313,rim,.054)
    ring(0,0,.187,.663,.095,oxide)
    disc(0,0,.277,.579,.338,scale,.097)
    ring(0,0,.27,.541,.046,iron)
    disc(0,0,.301,.478,.102,black,.047)
    disc(0,0,.367,.332,.138,oxide,.067)
    dome(0,0,.319,.286,.215,iron)
    dome(0,.027,.458,.131,.087,rim)


def scrap_rifle():
    # Long cedar stock, steel action, wrapped grip and perforated handguard.
    solid([(-4.58,-.8),(-4.62,.58),(-4.32,.58),(-2.4,.31),(-1.85,.52),
           (-1.2,.52),(-1.43,-.03),(-2.09,-.16),(-3.5,-.64)],.26,.53,wood,.07)
    block(-4.58,-.082,.28,.21,1.44,.56,scale,.043,.038,.038)
    bar(-4.29,.469,-2.49,.224,.29,.047,.1,rim)
    for i in range(4):
        bar(-2.98+.132*i,-.48+.042*i,-2.91+.132*i,.41-.023*i,.318,.108,.62,straps,.037,.028)
    screw(-4.05,-.19,.29,.111,-.52,False)
    block(-1.45,-.66,.179,.49,1.33,.47,wood,.13,.079,-.314)
    for i in range(5):bar(-1.82+.055*i,-1.08+.163*i,-1.39+.055*i,-1.13+.163*i,.19,.056,.086,straps)
    block(-1.59,-1.283,.211,.55,.167,.48,iron,.06,.022,-.13)
    pipe([(-1.38,-.114,0),(-1.04,-.481,0),(-.52,-.469,0),(-.41,-.15,0)],.06,iron)
    pipe([(-1.04,-.065,.04),(-1.08,-.24,.04),(-.95,-.354,.04)],.05,chrome)
    block(.1,-.67,.22,.729,1.362,.52,iron,.09,.073,.109)
    for i in range(4):block(-.148+.13*i,-.66,.226,.057,.968,.1,black,.012,.01,.109)
    block(.13,-1.22,.251,.787,.148,.588,rim,.036,.022,.109)
    block(2.77,.433,.071,3.73,.198,.224,steel,.047,.02)
    block(4.27,.433,.152,.58,.338,.35,iron,.044,.022)
    for i in range(4):block(4.08+.117*i,.433,.156,.064,.25,.06,cut,.02,.011,.129)
    block(3.73,.547,.14,.175,.45,.32,iron)
    block(3.722,.891,.059,.071,.291,.154,black)
    block(2.19,.256,.213,2.27,.571,.433,wood,.138,.071)
    block(2.14,.513,.203,2.315,.36,.411,oxide,.087,.049)
    for i in range(7):block(1.4+i*.245,.504,.21,.14,.15,.12,cut,.044,.01)
    for x in [1.15,3.08,3.2,3.36]:block(x,.33,.267,.122,.746,.55,iron)
    block(-.187,.299,.336,2.941,.954,.676,iron,.065,.056)
    block(-.265,.741,.231,2.21,.344,.66,oxide,.091,.039)
    block(-.151,.363,.357,2.08,.451,.15,scale,.158,.034)
    block(-.311,.368,.386,1.68,.27,.14,steel,.075,.03)
    block(.089,.367,.403,.723,.22,.068,cut)
    disc(-.612,.37,.649,.126,.27,chrome)
    for x in [-1.373,.967]:
        screw(x,.039,.37,.096,.34,False)
    block(-.392,.927,.14,1.571,.124,.24,scale)
    for x in [-.929,.071]:block(x,1.1,.17,.238,.349,.32,rim)
    block(-.431,1.231,.128,2.19,.244,.26,steel)
    for x,w in [(-1.504,.53),(.642,.621)]:
        block(x,1.231,.237,w,.479,.46,iron,.043,.024)
        block(x+.127,1.231,.259,.089,.506,.496,brass)
    disc(-.433,1.236,.169,.208,.4,iron)
    disc(-.433,1.236,.22,.156,.27,oxide)


def laser_rifle():
    # A repairable emitter with brass windings and twin ceramic rails.
    for h,j in [(0.27,-.42),(.633,.77)]:
        bar(-4.361,j,-2.096,h,.097,.204,.248,oxide,.074,.03)
    bar(-4.38,-.71,-4.31,.913,.223,.392,.469,straps,.092,.063)
    bar(-4.1,-.209,-3.85,.65,.12,.24,.35,brass)
    bar(-2.184,-1.32,-1.715,.293,.246,.55,.463,black,.06,.075)
    for i in range(5):bar(-2.322+.06*i,-1.147+.186*i,-1.91+.06*i,-1.224+.186*i,.256,.068,.086,rim)
    pipe([(-1.74,-.084,.04),(-1.433,-.478,.04),(-.954,-.351,.04),(-.92,.08,.04)],.071,iron)
    block(-1.14,.433,.316,2.59,1.064,.702,khaki,.085,.077)
    block(-1.243,.539,.36,1.951,.601,.27,green)
    block(-1.405,.551,.423,1.312,.358,.18,scale)
    for i in range(5):block(-1.92+i*.221,.556,.444,.107,.257,.105,orange,.018,.009,.242)
    block(-.507,.495,.415,.208,.393,.171,brass)
    block(-1.011,1.049,.135,1.72,.15,.362,steel)
    block(-1.559,1.214,.119,.457,.352,.317,iron)
    block(.814,.336,.289,1.763,.585,.52,ruby,.126,.07)
    for i in range(8):block(.156+i*.185,.316,.312,.117,.829,.657,copper)
    for y in (-.047,.917):block(1.85,y,.244,4.18,.24,.51,steel,.061,.035)
    block(2.645,.41,.34,2.45,1.171,.681,green,.128,.089)
    for x in (1.421,1.637,3.835):
        block(x,.428,.423,.147,1.265,.864,brass)
    for i in range(5):
        x=1.994+i*.336
        block(x,.504,.352,.174,.747,.205,scale,.076,.021,.174)
        block(x,.5,.367,.097,.644,.065,ruby,.043,.008,.174)
    block(4.152,.418,.287,.463,.853,.59,scale,.082,.074)
    block(4.387,.418,.327,.219,.973,.674,crimson)
    block(4.551,.418,.181,.089,.639,.37,chrome)
    block(.176,-.544,.371,1.084,.73,.672,iron,.13,.076)
    block(.207,-.847,.357,.78,.639,.69,ruby,.126,.05)
    block(.204,-1.111,.368,.905,.221,.754,brass)
    for x in [-.383,1.708,3.721]:screw(x,.018,.468,.083,.41,False)
    pipe([(-.454,.107,.4),(.906,-.464,.471),(2.02,-.533,.34),(2.561,-.131,.33)],.101,orange)
    pipe([(-.632,.118,.42),(-.144,-.411,.512),(.125,-.648,.421)],.069,black)


def ammo_crate():
    block(-.82,.25,.45,3.83,2.12,1.82,khaki,.125,.053)
    block(-.82,1.29,.56,4.053,.318,2.08,oxide,.073,.047)
    block(-.82,1.5,.571,4.073,.091,2.07,green)
    for x in [-2.492,.85]:
        block(x,.25,.483,.185,2.047,1.96,green)
        block(x,.864,.581,.381,.786,.235,iron)
        block(x,1.1,.648,.285,.096,.27,edge)
        screw(x,.648,.61,.089)
    block(-.82,.68,.48,1.823,.483,.12,khaki)
    for i in range(6):
        x=-1.625+i*.236
        block(x,.686,.493,.125,.241,.032,cream)
        block(x,.851,.493,.073,.115,.062,cream)
    pipe([(-1.704,1.452,0),(-1.702,1.736,0),(-1.389,1.847,0),(-.328,1.847,0),(-.111,1.692,0),(-.087,1.471,0)],.079,iron)
    def bullet(x,y,z,angle):
        root=b.data.objects.new("Cartridge",None)
        scene.collection.objects.link(root)
        arr=[]
        for a,c,h,m in [(-.78,.214,.091,brass),(-.69,.166,.127,copper),(-.274,.215,.84,brass),(.173,.167,.202,edge),(.391,.135,.242,copper)]:
            b.ops.mesh.primitive_cylinder_add(vertices=32,radius=c,depth=h,location=(0,a,0),rotation=(pi/2,0,0))
            arr.append(dress(b.context.object,m,.017))
        b.ops.mesh.primitive_cone_add(vertices=48,radius1=.133,radius2=.028,depth=.328,location=(0,.68,0),rotation=(-pi/2,0,0))
        arr.append(dress(b.context.object,copper,.024))
        for obj in arr:obj.parent=root
        root.location=(x,y,z)
        root.rotation_euler.z=angle
        root.scale=(1.174,1.166,1.166)
    for i in range(3):bullet(1.513+i*.528,-.137,.589,-.21)
    for i in range(2):bullet(-1.653+i*1.975,-.826+i*.04,.855,-1.151-.279*i)


def fuel_can():
    block(-.123,-.25,.68,2.696,2.921,1.357,green,.268,.106)
    for x in [-1.409,1.156]:
        block(x,-.28,.626,.095,2.636,1.156,oxide)
    block(-.123,-1.598,.709,2.718,.169,1.431,iron)
    for z in [-.44,.015,.47]:
        pipe([(-1.02,.948,z),(-.727,1.522,z),(-.403,1.691,z),(.969,1.56,z),(1.047,1.114,z)],.106,green)
    bar(-1.161,1.119,-.62,1.45,.483,.234,.974,green)
    bar(-1.469,1.33,-.901,1.73,.385,.261,.727,brass)
    bar(-1.6,1.409,-.965,1.847,.346,.136,.767,iron)
    for i in range(5):bar(-1.488+i*.113,1.38+.081*i,-1.572+i*.113,1.536+.081*i,.431,.074,.129,oxide)
    for x in [-1.173,.923]:
        for y in [.814,-1.346]:
            bar(-.106,-.32,x,y,.717,.165,.147,khaki,.054,.039)
    block(-.134,-.25,.759,.992,1.252,.107,straps,.074)
    block(-.134,-.25,.779,.87,1.114,.122,orange,.051)
    solid([(-.532,-.246),(-.148,.198),(.249,-.233),(.256,-.449),(.108,-.591),(-.358,-.591),(-.507,-.458)],.803,.082,black,.023)
    pipe([(1.059,1.183,-.316),(1.967,1.233,-.121),(2.425,-.182,-.15),(2.202,-1.56,.215),(1.411,-1.172,.64),(1.379,-.358,.81)],.134,black)
    bar(1.389,-.526,1.213,.602,.856,.397,.272,brass)
    bar(1.453,-.542,1.301,.027,.88,.28,.339,iron)
    for i in range(3):bar(1.194,.22+i*.119,1.521,.276+i*.119,.945,.048,.054,edge)


def stims():
    # Field injector, analogue gauge and two crimp-top ampoules.
    bar(-2.921,-.672,1.212,.536,.051,.097,.131,chrome)
    bar(-1.428,-.236,1.441,.613,.31,.548,.613,iron,.072,.071)
    bar(-1.274,-.232,.653,.362,.34,.638,.701,glass,.143,.072)
    bar(-1.183,-.225,.519,.297,.382,.432,.78,ruby,.14,.074)
    for i in range(8):
        x=-.871+i*.171
        bar(x,.043+.05*i,x+.049,-.112+.05*i,.404,.037,.05,cream)
    for x,y in [(-1.399,-.222),(.719,.44),(1.251,.595)]:
        bar(x+.116,y-.43,x-.116,y+.421,.41,.179,.809,brass)
    bar(-1.925,-.394,-1.489,-.273,.163,.296,.342,rim)
    bar(1.443,.69,2.376,.997,.104,.212,.225,chrome)
    bar(2.537,.439,2.221,1.54,.196,.194,.447,ruby,.086,.074)
    ring(1.409,.003,.025,.311,.074,steel)
    ring(.899,1.257,.032,.287,.074,steel)
    disc(.045,1.111,.424,.581,.563,iron,.042)
    disc(.045,1.111,.497,.501,.115,cream)
    ring(.045,1.111,.476,.521,.051,brass)
    for i in range(12):
        q=i*pi/6
        bar(.045+sin(q)*.343,1.111+cos(q)*.343,.045+sin(q)*.442,1.111+cos(q)*.442,.51,.048,.033,black)
    bar(.008,1.124,-.264,1.376,.526,.052,.03,crimson)
    disc(.045,1.111,.553,.1,.05,iron)
    for i in range(2):
        x=.009+i*.632
        block(x,-1.017,.611,.515,.834,.506,ruby,.141,.106)
        block(x,-.587,.549,.293,.251,.343,glass,.057,.028)
        block(x,-.434,.589,.449,.198,.393,steel,.072,.032)
        block(x,-.989,.64,.52,.331,.493,cream)
        block(x,-.989,.658,.207,.087,.036,ruby)
        block(x,-.989,.659,.078,.225,.035,ruby)


def motorcycle():
    for x in (-2.752,2.912):
        y=-.656 if x<0 else -.898
        for z in (-.184,.201):
            ring(x,y,z,1.04,.272,rubber)
            ring(x,y,z,.856,.107,iron)
            ring(x,y,z+.096,.832,.034,edge)
        for i in range(21):
            a=i*2*pi/21
            bar(x,y,x+.861*cos(a),y+.861*sin(a),.185,.048,.082,steel)
        for i in range(23):
            a=i*2*pi/23
            block(x+1.249*cos(a),y+1.249*sin(a),.268,.14,.231,.555,black,.032,.012,a)
        disc(x,y,.344,.331,.54,oxide)
        disc(x,y,.403,.175,.454,steel)
    for p,q,z,m in [
        ((-2.74,-.65),(-.12,-.748),.403,oxide),((-.994,.759),(-2.748,-.641),.306,brass),
        ((-1.728,1.032),(-.69,-1.157),.024,rust),((-.666,-1.157),(.97,-1.161),.024,casing),
        ((.906,-1.137),(1.539,1.139),.023,iron),((-2.411,.811),(1.627,.911),.043,scale),
        ((1.619,1.302),(2.917,-.9),.32,steel),((2.184,.296),(2.919,-.903),.401,brass)]:
        bar(*p,*q,z,.191,.248,m,.066,.034)
    block(-1.614,.898,.378,2.341,.417,.861,straps,.177,.096,-.114)
    bar(-2.771,1.113,-.652,.887,.405,.032,.076,rim)
    block(-.086,-.141,.372,1.532,1.466,.873,iron,.141,.069)
    for x in (-.516,.349):
        for i in range(5):
            block(x,.002+i*.123,.506,.697,.065,1.012,oxide,.026,.027)
    disc(-.1,-.611,.623,.572,.341,steel)
    disc(-.1,-.611,.67,.384,.274,iron)
    ring(-.1,-.611,.688,.322,.044,brass)
    disc(-.127,-.613,.723,.104,.081,chrome)
    block(.573,1.092,.449,1.941,.918,.986,rust,.326,.184,.219)
    bar(-.179,.961,1.126,1.226,.471,.126,.063,cream)
    disc(.579,1.103,.534,.237,.139,brass)
    pipe([(.612,-.225,.5),(1.148,-.873,.463),(.864,-1.268,.33),(-.929,-1.431,.459),(-2.561,-1.261,.522)],.13,chrome)
    bar(-3.879,-1.078,-1.711,-1.319,.614,.402,.374,oxide,.077,.046)
    bar(-3.663,-1.024,-1.81,-1.221,.642,.058,.128,chrome)
    bar(1.715,1.003,1.451,1.859,.146,.19,.384,steel)
    bar(.968,1.721,1.652,1.967,.178,.227,.311,black)
    disc(1.721,1.103,.417,.419,.923,iron)
    disc(1.772,1.116,.451,.318,.277,yellow)
    block(-2.792,.776,.34,.282,.482,.514,crimson)
    block(-2.271,.382,.572,1.166,1.122,.479,khaki,.143,.069)
    block(-2.271,.643,.611,1.193,.592,.458,straps,.148,.071)
    for x in [-2.549,-1.998]:
        block(x,.344,.656,.125,1.034,.193,wood)
        block(x,.433,.707,.18,.202,.162,brass)


outputs=[('screw',fastener,96,96,2),('red',press,192,192,2),('down',lambda:press(True),192,192,2),('vent',vent,256,128,3.6)]
outputs.extend([('scrapRifles',scrap_rifle,392,192,9.95),('laserRifles',laser_rifle,392,192,9.95)])
outputs.extend([('ammo',ammo_crate,392,192,10.35),('fuel',fuel_can,392,192,9.38),
                ('medStims',stims,392,192,9.37),('scrapBikes',motorcycle,392,192,10.48)])
if 'drum' in parts or 'scale' in parts:
    outputs.extend([('scale',radio_scale,240,240,3.24),('drum',tuning,198,198,2.17)])
for name,builder,w,h,unit in outputs:
    if 'all' not in parts and name not in parts:continue
    for o in list(scene.objects):
        if o.type in {'MESH','CURVE'}:b.data.objects.remove(o,do_unlink=True)
    builder()
    equipment=w==392
    if equipment:
        b.context.view_layer.update()
        # Turn the item up slightly to show the top planes.
        for item in list(scene.objects):
            if item.type in {'MESH','CURVE'}:
                from mathutils import Matrix
                item.matrix_world=(Matrix.Rotation(radians(8 if 'Rifles' in name else 5),4,'Z') @
                   Matrix.Rotation(radians(18),4,'X') @ Matrix.Rotation(radians(-9),4,'Y') @ item.matrix_world)
    camera.data.ortho_scale=unit
    scene.render.resolution_x=w
    scene.render.resolution_y=h
    scene.render.filepath=str(out/(name+'.webp'))
    b.ops.render.render(write_still=True)
    print('Baked',name,len(scene.objects),flush=True)
