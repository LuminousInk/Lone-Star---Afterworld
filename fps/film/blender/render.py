import bpy as b,sys,os,math,numpy as np,time
from mathutils import Vector as V,Matrix
sys.path.insert(0,os.path.abspath('gl'))
from PIL import Image
import moderngl as gl
ctx=gl.create_standalone_context(backend='egl')
W,H=864,362
s=b.context.scene;scene=s.name;D=b.context.evaluated_depsgraph_get()
vs='''#version 330
uniform mat4 pv,m,lp;uniform vec3 tint;in vec3 v,n;in vec2 uv;in vec4 col;out vec3 world,N,C,loc;out vec2 st;out vec4 light;
void main(){vec4 p=m*vec4(v,1);gl_Position=pv*p;world=p.xyz;loc=v;N=normalize(transpose(inverse(mat3(m)))*n);C=tint*col.rgb;st=uv;light=lp*p;}'''
fs='''#version 330
uniform vec3 eye,bg;uniform sampler2D tex;uniform sampler2DShadow shadow;uniform vec4 prop;uniform vec4 lights[8];uniform vec3 energy[8];uniform int count;uniform float haze;uniform vec3 fogCol;
in vec3 world,N,C,loc;in vec2 st;in vec4 light;out vec4 result;
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 u=mix(vec2(h(i),h(i+vec3(0,0,1))),vec2(h(i+vec3(1,0,0)),h(i+vec3(1,0,1))),f.x);vec2 v=mix(vec2(h(i+vec3(0,1,0)),h(i+vec3(0,1,1))),vec2(h(i+vec3(1,1,0)),h(i+1.)),f.x);return mix(mix(u.x,v.x,f.y),mix(u.y,v.y,f.y),f.z);}
void main(){
vec3 norm=normalize(N),V=normalize(eye-world);if(dot(norm,V)<0.)norm=-norm;
vec3 c=C;if(prop.z>.5)c=pow(texture(tex,st).rgb,vec3(2.2));
float grit=.54*noise(loc*.45)+.28*noise(loc*2.8)+.18*h(floor(loc*16.));
float speck=grit-.5;
if(prop.z<.5){c*=max(.15,.9+1.32*speck);norm=normalize(norm+speck*.21);}
float rough=clamp(prop.y+.25*speck,.19,.9),metal=prop.x;
vec3 lightcol=bg*(.8+.3*norm.z)*c+prop.w*c;
vec3 spec=mix(vec3(.034),c,metal);
float rim=pow(1.-max(0.,dot(norm,V)),3.);
lightcol+=rim*(.022+.25*metal)*vec3(1.,.68,.42);
for(int i=0;i<count;i++){
vec3 to=lights[i].xyz-world;float dist=max(1.,dot(to,to));vec3 L=lights[i].w<0.?lights[i].xyz:to*inversesqrt(dist);
float diff=max(0.,dot(norm,L));float sh=1.;
if(i==0){vec3 k=.5*light.xyz/light.w+.5;
if(all(lessThan(abs(k-.5),vec3(.5)))){
sh=0.; k.z-=(.00055+.0008*(1.-diff));
for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)sh+=texture(shadow,k+vec3(float(a),float(b),0)*.0012)/9.;
sh=.065+.935*sh;}}
vec3 F=energy[i]*(lights[i].w<0.?1.:1./(dist+lights[i].w))*sh;
float p=2./(rough*rough*rough);float sp=pow(max(0.,dot(norm,normalize(V+L))),p)*(p+2.)*.124;
lightcol+=F*(diff*c*(1.-.73*metal)+sp*spec*(diff+.06));
}
float d=length(eye-world);lightcol=mix(lightcol,fogCol,1.-exp(-d*haze));result=vec4(lightcol,1.);}
'''
prog=ctx.program(vertex_shader=vs,fragment_shader=fs)
sp=ctx.program(vertex_shader='''#version 330
in vec3 v;uniform mat4 m,pv;void main(){gl_Position=pv*m*vec4(v,1);}''',fragment_shader='''#version 330
void main(){}''')
post=ctx.program(vertex_shader='''#version 330
out vec2 uv;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}''',fragment_shader='''#version 330
in vec2 uv;out vec4 result;uniform sampler2D color,depth;uniform float frame,exposure;
float h(vec2 p){vec3 k=fract(vec3(p.xyx)*.1031);k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);}
void main(){
vec2 p=uv-.5;float g=h(gl_FragCoord.xy+frame);float z=1./max(1.e-7,1.-texture(depth,uv).r);
float ao=0.;for(int i=0;i<10;i++){float a=2.4*float(i)+g;vec2 q=uv+vec2(.00116*cos(a),.00276*sin(a))*(1.+float(i)*1.5);float dz=1.-1./(z*max(1.e-7,1.-texture(depth,q).r));ao+=smoothstep(.002,.035,dz)*(1.-smoothstep(.05,.35,dz));}
vec3 c=texture(color,uv).rgb*(1.-.073*ao);vec3 bloom=textureLod(color,uv,3.).rgb*.059+textureLod(color,uv,5.).rgb*.09;
c=(c+bloom*vec3(1.3,.94,.71))*exposure*max(.4,1.-dot(p,p)*1.2);
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
c=pow(clamp(c,0.,1.),vec3(.476));c+=vec3(.027,.022,.028)+.046*(g-.5);result=vec4(c,1.);}
''')
def target(size,tp):
 tex=ctx.texture(size,4,dtype=tp);d=ctx.depth_texture(size);d.compare_func='';return ctx.framebuffer([tex],d),tex,d
fb,col,depth=target((W,H),'f2');final=ctx.simple_framebuffer((W,H),components=3);sm=ctx.depth_texture((1280,1280));shad=ctx.framebuffer(depth_attachment=sm)
quad=ctx.vertex_array(post,[]);white=ctx.texture((1,1),3,b'\xff'*3);texes={};meshes={}
def load(o):
 x=o.evaluated_get(D);d=x.to_mesh();d.calc_loop_triangles();l=len(d.loop_triangles)
 if not l:return None
 def read(data,k,n,tp='f'):
  ar=np.empty((len(data),n),tp);data.foreach_get(k,ar.ravel());return ar
 idx=read(d.loop_triangles,'loops',3,'i').ravel();vert=read(d.loops,'vertex_index',1,'i').ravel()
 pos=read(d.vertices,'co',3)[vert];norm=read(d.corner_normals,'vector',3)
 c=read(d.color_attributes['Color'].data,'color',4)[vert] if 'Color' in d.color_attributes else np.ones((len(vert),4),'f')
 uv=read(d.uv_layers.active.data,'uv',2) if d.uv_layers.active else np.zeros((len(vert),2),'f')
 vbo=ctx.buffer(np.hstack((pos,norm,uv,c)).astype('f').tobytes());ibo=ctx.buffer(idx.tobytes())
 vao=ctx.vertex_array(prog,[(vbo,'3f 3f 2f 4f','v','n','uv','col')],ibo);sh=ctx.vertex_array(sp,[(vbo,'3f 36x','v')],ibo)
 m=o.active_material;nodes=m.node_tree.nodes;bs=nodes.get('Principled BSDF').inputs
 tx=next((z.image for z in nodes if z.type=='TEX_IMAGE'),None)
 if tx and tx.name not in texes:
  ar=np.empty(tx.size[0]*tx.size[1]*4,'f');tx.pixels.foreach_get(ar);t=ctx.texture(tuple(tx.size),4,(ar*255).clip(0,255).astype('B').tobytes());t.build_mipmaps();texes[tx.name]=t
 res=(o,vao,sh,tuple(m.diffuse_color[:3]) if 'Color' not in d.color_attributes else (1,1,1),(bs['Metallic'].default_value,bs['Roughness'].default_value,int(bool(tx)),bs['Emission Strength'].default_value),texes[tx.name] if tx else white)
 x.to_mesh_clear();return res
def mat(m):return np.array(m,'f').T.copy().tobytes()
def frame(f):
 s.frame_set(f);D.update();cam=s.camera;eye=cam.matrix_world.translation;pv=cam.calc_matrix_camera(D,x=W,y=H)@cam.matrix_world.inverted()
 if not meshes:
  for o in s.objects:
   if o.type in ('MESH','CURVE','FONT') and not o.hide_render and o.active_material:
    x=load(o)
    if x:meshes[o.name]=x
 ls=[o for o in s.objects if o.type=='LIGHT'][:8];ls.sort(key=lambda o:o.data.type!='SUN')
 L=np.zeros((8,4),'f');E=np.zeros((8,3),'f')
 for i,o in enumerate(ls):
  d=o.data;sun=d.type=='SUN';size=d.size if d.type=='AREA' else d.shadow_soft_size if d.type=='POINT' else 0
  L[i,:3]=o.matrix_world.to_3x3()@V((0,0,1)) if sun else o.matrix_world.translation;L[i,3]=-1 if sun else size**2
  E[i]=np.array(d.color)*d.energy*(.34 if sun else .056)
 center=eye+cam.matrix_world.to_3x3()@V((0,0,-s.get('focus',75)))
 r=s.get('radius',110);di=V(L[0,:3]) if L[0,3]<0 else (V(L[0,:3])-center).normalized()
 view=di.to_track_quat('Z','Y').to_matrix().to_4x4().inverted()@Matrix.Translation(-center)
 lp=Matrix.Diagonal((1/r,1/r,-.35/r,1.))@view
 data=[(mat(o.matrix_world),a,sh,t,p,te) for o,a,sh,t,p,te in meshes.values() if o.matrix_world.to_scale().length>.001]
 ctx.enable(gl.DEPTH_TEST);shad.use();shad.clear();sp['pv'].write(mat(lp))
 for m,a,sh,t,p,te in data:
  if p[3]>.8:continue
  sp['m'].write(m);sh.render()
 fb.use();fb.clear(*s.get('sky',s.world.color),1);sm.use(1)
 prog['pv'].write(mat(pv));prog['lp'].write(mat(lp));prog['lights'].write(L);prog['energy'].write(E);prog['count'].value=len(ls);prog['bg'].value=s.world.color;prog['eye'].value=eye;prog['tex'].value=0;prog['shadow'].value=1;prog['haze'].value=s.get('haze',0);prog['fogCol'].value=s.get('fog',(.9,.45,.18))
 for m,a,sh,t,p,te in data:
  prog['m'].write(m);prog['tint'].value=t;prog['prop'].value=p;te.use(0);a.render()
 col.build_mipmaps(max_level=5);col.filter=(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR);col.use(0);depth.use(1);final.use();ctx.disable(gl.DEPTH_TEST);post['depth'].value=1;post['frame'].value=f;post['exposure'].value=s.get('exp',1.);quad.render(vertices=3)
 return Image.frombytes('RGB',(W,H),final.read()).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
arg=sys.argv[-1]
lst=range(s.frame_start,s.frame_end+1,int(arg[1:]) if arg!='rusk' else 2) if arg.startswith('x') or arg=='rusk' else [int(i) for i in arg.split(',')]
if arg.startswith("x") and scene=="Dealer":lst=[f for f in lst if f<=1032 or 2976<f<=3048 or f>3084]
if arg.startswith("x") and scene=="Dallas":lst=[f for f in lst if 49*24<f<=61*24]
if arg=="rusk":lst=range(1331,1405,2)
if arg.startswith("x") and scene=="Table":lst=[f for f in lst if any(a*24<f<=z*24 for a,z in [(43,47),(63,67),(82,84.5),(99.5,107),(119.5,122),(123.4,124),(127,128.5),(131,131.375),(132,133)])]
if arg.startswith("x") and scene=="Inserts":lst=[f for f in lst if any(a*24<f<=z*24 for a,z in [(30,33),(118.75,119.5),(122,123.5)])]
if arg.startswith("x") and scene=="Flashpoint":lst=[f for f in lst if f<=3000 or f>3144]
st=time.time()
for j,f in enumerate(lst):
 img=frame(f);img.save('rushes/%s%04d.jpg'%(scene,f),quality=95)
 if j%12==0:print(scene,f,round(time.time()-st,2),flush=True)
