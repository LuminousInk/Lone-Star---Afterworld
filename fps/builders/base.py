import bpy as b, bmesh,math,os,sys,random,numpy as np,json
from math import sin,cos,pi,sqrt,exp
from mathutils import Vector as V
from pathlib import Path
random.seed(605)
U=random.uniform
P=pi; T=P*2; Z=(0,0,0)
B=b.data
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=3;s.cycles.use_denoising=False;s.cycles.max_bounces=1;s.cycles.sample_clamp_indirect=1;s.cycles.sample_clamp_direct=12;s.cycles.use_adaptive_sampling=False
s.render.resolution_x=864;s.render.resolution_y=362;s.render.resolution_percentage=100;s.render.use_persistent_data=True;s.render.fps=24
s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=96;s.render.fps_base=1
s.view_settings.look='AgX - Medium High Contrast'
s.world=B.worlds.new('World');s.world.color=(.12,.14,.18)
s.unit_settings.scale_length=.01
def rgb(c):return tuple((int(c[i:i+2],16)/255)**2.2 for i in [0,2,4]) if isinstance(c,str) else c
def mat(c,metal=0,rough=.55,glow=0,tex=None,attr=False,grain=0):
 m=B.materials.new(c if isinstance(c,str) else 'Patina');m.use_nodes=True
 t=m.node_tree;n=t.nodes.new;l=t.links.new;bs=t.nodes.get('Principled BSDF').inputs
 bs['Base Color'].default_value=(*rgb(c),1);bs['Metallic'].default_value=metal;bs['Roughness'].default_value=rough
 bs['Emission Color'].default_value=(*rgb(c),1);bs['Emission Strength'].default_value=glow
 src=None
 if tex:
  x=n('ShaderNodeTexImage');x.image=B.images.load(str(Path(tex).resolve()),check_existing=True);src=x.outputs[0]
 if attr:
  x=n('ShaderNodeVertexColor');x.layer_name='Color';src=x.outputs[0]
 if grain:
  x=n('ShaderNodeTexNoise');x.inputs['Scale'].default_value=grain;x.inputs['Detail'].default_value=6;x.inputs['Roughness'].default_value=.72
  a=n('ShaderNodeBump');a.inputs['Strength'].default_value=.44;a.inputs['Distance'].default_value=.056;l(x.outputs[0],a.inputs['Height']);l(a.outputs[0],bs['Normal'])
  y=n('ShaderNodeValToRGB');l(x.outputs[0],y.inputs[0]);y.color_ramp.elements[0].position=.29;y.color_ramp.elements[0].color=(.045,.023,.012,1);y.color_ramp.elements[1].position=.65
  f=n('ShaderNodeMixRGB');f.blend_type='MULTIPLY';f.inputs[0].default_value=.91;f.inputs[1].default_value=(*rgb(c),1)
  if src:l(src,f.inputs[1])
  l(y.outputs[0],f.inputs[2]);src=f.outputs[0]
 if src:
  l(src,bs['Base Color'])
  if glow:l(src,bs['Emission Color'])
 m.diffuse_color=(*rgb(c),1);return m
metal=mat('958a72',.68,.34,grain=30);gold=mat('ffc263',.63,.28,grain=34);dark=mat('332c2b',.47,grain=24);blk=mat('110f13');steel=mat('c4b599',.56,.26);iron=mat('5a4b41',.5,grain=20);red=mat('ad240f',.36,grain=35);white=mat('eddfad');fire=mat('ff6714',glow=7);light=mat('ffcd7b',glow=7);skin=mat('d08c5f',grain=22);glove=mat('4d3225',grain=27);olive=mat('71653c',grain=20);attr=mat('a59876',attr=True,grain=45)
def ob(name,data,p,par,m=None,r=Z):
 o=B.objects.new(name,data);s.collection.objects.link(o);o.parent=par;o.location=p;o.rotation_euler=r
 if m and not data.materials:data.materials.append(m)
 return o
def group(name,p=Z,par=None,r=Z):return ob(name,None,p,par,r=r)
def mesh(name,v,f,m,p=Z,par=None,r=Z,sm=False):
 d=B.meshes.new(name);d.from_pydata(v,[],f);d.update()
 if sm:d.polygons.foreach_set('use_smooth',np.ones(len(f),dtype=bool))
 return ob(name,d,p,par,m,r)
def bevel(o,d):
 if d:
  k=o.modifiers.new('Rounded edges','BEVEL');k.width=d;k.segments=3;k.harden_normals=True
 return o
def box(g,p,scale,m,d=0,r=Z,name='Plate'):
 a,c,h=[v/2 for v in scale]
 o=mesh(name,[(x,y,z) for z in [-h,h] for x,y in [(-a,-c),(a,-c),(a,c),(-a,c)]],[(0,3,2,1),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],m,p,g,r)
 return bevel(o,d)
def plane(g,p,w,h,m,r=(P/2,0,0),name='Artwork'):
 o=mesh(name,[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[(0,1,2,3)],m,p,g,r)
 uv=o.data.uv_layers.new()
 for i,loc in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=loc
 return o
def basic(g,p,m,sc,r,op,**args):
 d=B.meshes.new('Form');msh=bmesh.new();op(msh,**args);msh.to_mesh(d);msh.free()
 o=ob('Form',d,p,g,m,r);o.scale=sc;return o
def ball(g,p,sc,m,r=Z,n=18):
 o=basic(g,p,m,sc,r,bmesh.ops.create_uvsphere,u_segments=n,v_segments=n//2,radius=1)
 for f in o.data.polygons:f.use_smooth=True
 return o
def cyl(g,p,r,h,m,rot=Z,n=24,top=1):
 return basic(g,p,m,(1,1,1),rot,bmesh.ops.create_cone,segments=n,radius1=r,radius2=r*top,depth=h,cap_ends=True,cap_tris=False)
def rod(g,a,b,r,m,r2=None,n=12):
 v=V(b)-V(a);return cyl(g,(V(a)+V(b))*.5,r,v.length,m,v.to_track_quat('Z','Y').to_euler(),n,r2/r if r2 is not None else 1)
def tube(g,pts,r,m,loop=False):
 c=B.curves.new('Wire','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=2;c.use_fill_caps=True
 k=c.splines.new('POLY');k.points.add(len(pts)-1)
 for x,v in zip(k.points,pts):x.co=(*v,1)
 k.use_cyclic_u=loop;return ob('Wire',c,Z,g,m)
def ring(g,p,r,t,m,rot=Z):
 o=tube(g,[(r*cos(i*T/52),r*sin(i*T/52),0) for i in range(52)],t,m,True);o.location=p;o.rotation_euler=rot;return o
def text(g,p,words,size,m,r=(P/2,0,0)):
 c=B.curves.new(words,'FONT');c.body=words;c.align_x='CENTER';c.align_y='CENTER';c.size=size;c.extrude=.008;c.bevel_depth=.002
 return ob(words,c,p,g,m,r)
def aim(o,q):o.rotation_euler=(V(q)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(p,q,power,size,c='ffcc92',par=None):
 d=B.lights.new('Softbox','AREA' if q is not None else 'POINT');d.energy=power*10000;d.color=rgb(c)
 if q is None:d.shadow_soft_size=size
 else:d.shape='DISK';d.size=size
 o=ob('Light',d,p,par)
 if q!=None:aim(o,q)
 return o
def sun(r=(.8,.2,-.85),power=5,c='ffcb87'):
 d=B.lights.new('Sun','SUN');d.angle=.1;d.color=rgb(c);d.energy=power;return ob('Sun',d,Z,None,r=r)
def key(o,t,p=None,r=None,sc=None):
 for k,x in [('location',p),('rotation_euler',r),('scale',sc)]:
  if x is not None:setattr(o,k,x if hasattr(x,'__len__') else (x,)*3);o.keyframe_insert(data_path=k,frame=round(t*24)+1)
def shot(name,keys):
 d=B.cameras.new(name);d.clip_start=.08;d.clip_end=200000;d.lens=48
 o=ob(name,d,Z,None);t=keys[0][0];marker=s.timeline_markers.new(name,frame=round(t*24)+1);marker.camera=o
 if not s.camera:s.camera=o
 for k in keys:
  t,p,q,fl,*roll=k;o.location=p;aim(o,q)
  if roll:o.rotation_euler.rotate_axis('Z',roll[0])
  key(o,t,p,o.rotation_euler.copy());d.lens=fl;d.keyframe_insert(data_path='lens',frame=round(t*24)+1)
 return o
def actor(who,p=Z,z=0,scale=1,par=None,upper=False):
 root=group(who,p,par,(0,0,z));root.scale=(scale,)*3;head=group('Neck',(0,-3.7,168),root)
 for i,part in enumerate(json.load(open('meshes/'+who+'.json'))):
  if not i and upper:continue
  a=part['tag'];vs=np.fromfile(a+'p','f').reshape(-1,3);f=np.fromfile(a+'f','i').reshape(-1,3);c=np.fromfile(a+'c','f')
  o=mesh(part['name'],vs.tolist(),f.tolist(),attr,Z,head if part['name']=='Head' else root,sm=True)
  o.data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT').data.foreach_set('color',c)
 return root,head
def save(name,a,bend):
 s.name=name;s.frame_start=round(a*24)+1;s.frame_end=round(bend*24);s.frame_set(s.frame_start)
 for area in b.context.screen.areas:
  if area.type=='VIEW_3D':area.spaces.active.region_3d.view_perspective='CAMERA';area.spaces.active.overlay.show_overlays=False
 s.render.filepath='//renders/';b.ops.file.pack_all();b.ops.wm.save_as_mainfile(filepath=str(Path('project/shots/'+name+'.blend').resolve()),compress=True)
def badge(g,p,scale=1):
 h=group('Texas Ranger medal',p,g);h.scale=(scale,)*3
 ring(h,Z,3.23,.29,gold,(P/2,0,0));ring(h,Z,2.95,.07,steel,(P/2,0,0))
 for k in range(5):
  a=k*T/5
  def v(n,r,y):return (r*sin(a+n),y,r*cos(a+n))
  mesh('Enamel',[(0,-.5,0),v(0,3.26,-.2),v(-P/5,1.24,0),v(P/5,1.24,0)],[(0,1,2),(0,3,1)],red,Z,h)
  for j in [-1,1]:rod(h,v(0,3.23,-.22),v(j*P/5,1.24,0),.056,gold)
  ball(h,v(0,3.2,-.16),(.19,)*3,gold)
 cyl(h,(0,-.46,0),1.04,.13,gold,(P/2,0,0));cyl(h,(0,-.54,0),.92,.07,blk,(P/2,0,0))
 text(h,(0,-.61,.22),'TEXAS',.43,gold);text(h,(0,-.61,-.23),'RANGER',.353,white)
 ring(h,(0,0,3.77),.38,.105,gold,(P/2,0,0));return h
def fist(g,p,m=glove,r=Z,sc=1):
 h=group('Hand',p,g,r);h.scale=(sc,)*3
 ball(h,(0,0,-4),(4.6,2.8,5.5),m);cyl(h,(0,0,-9),4.17,3.7,iron,top=1.12)
 for i in range(4):
  x=(i-1.5)*2.12;z=-.3*abs(1-i)
  ball(h,(x,0,z),(1.25,2.1,2.1),m);rod(h,(x,-.1,z+.9),(x,-3,z+.64),1.18,m,1)
  ball(h,(x,-3,z), (1.12,1.29,1.64),m,(.13,0,0))
  if m==glove:ball(h,(x,-3.88,z+.44),(.87,.48,.81),metal)
 ball(h,(3.5,-2,-2.85),(1.67,1.81,3.52),m,(.3,-.83,0))
 return h
def face(g,m,ghoul=False):
 a=Path('../../vendor/survivor-heads.bin').read_bytes();n,L,N=np.frombuffer(a,'<u2',3)
 v=np.frombuffer(a,'<i2',int(n)*3,offset=8+6*int(n)).reshape(-1,3).astype(float)*.001
 v=v[:,[0,2,1]];v[:,1]*=-1
 f=np.frombuffer(a,'<u2',int(L),offset=8+6*int(n)*int(N)).reshape(-1,3)
 if ghoul:
  for p in v:
   x,y,z=p
   if y<-6:
    p[1]+=exp(-(x/1.8)**2-((z+3)/2.4)**2)*3.6+.22*sin(x*2+z*5)*cos(x*3-z*.6)
 o=mesh('Portrait',v.tolist(),f.tolist(),m,Z,g,sm=True)
 sub=o.modifiers.new('Sculpt','SUBSURF');sub.render_levels=2
 for j in [-1,1]:
  ball(g,(3.3*j,-7.43,0),(1.52,1.62,1.45),white)
  ball(g,(3.3*j,-9,.03),(.76,.165,.76),dark)
  ball(g,(3.3*j,-9.12,.03),(.55,.12,.55),olive)
  ball(g,(3.3*j,-9.22,.03),(.36,.08,.36),blk)
  ball(g,(3.3*j-.2,-9.32,.26),(.095,.06,.09),light)
  if ghoul:ring(g,(3.3*j,-9.26,.03),.5,.045,mat('a7e937',glow=1.45),(P/2,0,0))
  for h in [-1,1]:
   for k in range(3):tube(g,[(j*(1.76+q*.158),-9.08+.13*k,h*(.17+.36*sin(q*P/20)+k*.18)) for q in range(21)],.093,m)
   for k in range(4):tube(g,[(j*(4.5+q*.23),-8.52+q*.119,h*(.18+k*.14+q*.045)) for q in range(10)],.039,glove)
  tube(g,[(j*(1.81+q*.15),-9.12,.04+.52*sin(q*P/20)) for q in range(21)],.105,glove)
  for l in range(10):tube(g,[(j*(1.2+q*.208),-10.1+1.5*(q/20)**2,1.12+U(0,.33)+.52*sin(q*P/20)) for q in range(21)],.054,glove if ghoul else blk)
def cleaver(g):
 rod(g,(0,0,-33),(0,0,76),2.2,metal)
 for i in range(18):ring(g,(0,0,4+i*2.35),2.24,.39,iron,(.16,0,0))
 for j in [-1,1]:
  pts=[(-3,2*j,41),(26,1*j,47),(34,1*j,90),(-3,2*j,76)]
  mesh('Forged wedge',pts,[(0,1,2,3)],iron,par=g)
  for i in range(7):rod(g,(26+i,1*j,48+5*i),(31+i,0,53+5*i),2.8,metal,.04)
  for i in range(3):cyl(g,(2,2*j,49+i*11),2.2,2.7,steel,(P/2,0,0),6)
 rod(g,(-3,0,76),(34,0,90),2,metal)
def truck(g,p,war=False,paint=iron):
 car=group('War wagon' if war else 'Freighter',p,g)
 box(car,(0,0,94),(528 if war else 521,184,67),iron,8)
 box(car,(137,0,169),(227,189,95),paint,13)
 box(car,(-36,0,215),(174,204,163),paint,11)
 box(car,(-38,0,303),(194,222,18),iron,6)
 box(car,(52,0,249),(8,186,75),blk,3)
 for i in range(3):box(car,(61,0,212+25*i),(8,197,10),metal)
 box(car,(255,0,169),(11,129,95),blk)
 for i in range(-5,6):box(car,(262,i*11,169),(8,5,88),metal)
 box(car,(282,0,99),(42,233,32),dark,5)
 for j in [-1,1]:
  box(car,(-37,j*103,247),(126,6,66),blk)
  box(car,(-40,j*104,180),(36,8,7),steel)
  cyl(car,(-133,j*90,236),11,251,metal)
  cyl(car,(-133,j*90,361),12,11,blk)
  cyl(car,(257,j*81,179),17,12,light,(0,P/2,0))
  for x in ([185,-163] if war else [182,-159,-758,-895]):
   cyl(car,(x,j*103,65),65,49,blk,(P/2,0,0))
   cyl(car,(x,j*128,65),37,8,metal,(P/2,0,0))
   cyl(car,(x,j*133,65),19,11,dark,(P/2,0,0))
  if war:
   for i in range(5):rod(car,(280,j*(10+i*21),103),(390-i*7,j*(15+i*25),151),14,metal,0)
   rod(car,(-245,j*85,101),(-218,j*85,306),7,iron)
   rod(car,(-218,j*85,306),(-112,j*85,304),7,iron)
   for i in range(4):rod(car,(-97+i*39,j*115,297),(-94+i*39,j*143,361),12,steel,.2)
 if not war:
  box(car,(-597,0,220),(831,236,255),paint,9)
  for i in range(15):box(car,(-194-i*57,0,220),(8,244,244),metal)
  for k in [135,312]:box(car,(-596,0,k),(828,249,13),red)
 return car
def wastes():
 s['sky']=(1.4,.79,.42);s['fog']=(.99,.45,.17);s['haze']=.000027;s.world.color=(.26,.26,.32)
 sun((1.05,-.33,-2.5),5.7,'ffb35c')
 terr=mat('a75830',grain=91)
 box(None,(0,0,-1930),(130000,130000,200),terr)
 for i in range(107):
  x,y=U(-38000,38000),U(10400,33000);h=U(1010,6600)
  cyl(None,(x,y,h*.5-1840),U(1450,4670),h,terr,Z,7,U(.08,.82))
 return terr
def plume(g,pos,t,rad=50,smoke=True,count=24,period=2):
 p=group('Blast',pos,g)
 for i in range(count):
  q=(i+.5)/count;x=U(-1,1);y=U(-1,1);z=U(-.42,1.35)
  m=random.choice([iron,dark,blk,iron] if smoke else [fire,red,light,fire,fire])
  r=rad*U(.23,.78)
  o=ball(p,Z,(1,)*3,m,n=9);st=t+q*period*.48
  key(o,st,Z,sc=.0001);key(o,st+period*.26,(x*rad,y*rad,(z+.3)*rad),sc=r)
  key(o,st+period*.86,(x*2*rad,y*1.4*rad,(z+1.86)*rad),sc=.03)
def debris(pos,t,sz,n=40):
 for i in range(n):
  o=box(None,Z,(1,1,1),random.choice([light,fire,fire,metal,dark]))
  a=U(-1,1);h=U(0,1.5);st=t+U(0,.25);x=sz*U(.009,.025)
  key(o,st,pos,sc=.00001)
  for j in range(1,6):
   key(o,st+j*.16,V(pos)+V((a*j*sz*.4,j*(-.26)*sz,sz*((h*j*.5)-.082*j*j))),r=(j*a,j*h,j*.9),sc=(x,x,x*5) if j<5 else .00001)
laser=mat('ff1404',glow=15)
def zap(t,p,q,d=.17,rad=2):
 o=rod(None,p,q,rad,laser)
 for tt,sc in [(t-.05,.00001),(t,1),(t+d,1),(t+d+.06,.00001)]:key(o,tt,sc=sc)
def ruin(p,x,h):
 g=group('Ruin',p);stone=mat('695547',grain=46)
 for i in range(h):
  w=x*U(.69,1) if i>h-3 else x
  box(g,(0,0,307*i),(w,x*.8,40),stone)
  for j in range(4):
   if i>h-4 and U(0,1)<.42:continue
   box(g,(w*(j/3-.5),-.33*x,i*307+147),(66,56,313),stone)
 box(g,(0,0,h*142),(x*.55,x*.24,h*307),dark)
 for i in range(6):cyl(g,(U(-.28,.28)*x,U(-.24,.24)*x,h*301),5,U(110,580),dark)
