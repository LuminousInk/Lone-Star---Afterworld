"""Blender 4.3 offline GLB round trip, studio lighting and preview.
blender -b --factory-startup --python-exit-code 1 -P scripts/crew/gallery.py -- hero.glb out
"""
import bpy,sys,math,json
import numpy as np
from mathutils import Vector
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
src,dest=Path(args[0]).resolve(),Path(args[1]).resolve()
dest.mkdir(parents=True,exist_ok=True)
scene=bpy.context.scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=str(src),import_pack_images=True,bone_heuristic='TEMPERANCE')
meshes=[o for o in scene.objects if o.type=='MESH']
rigs=[o for o in scene.objects if o.type=='ARMATURE']
assert len(rigs)==1 and len(meshes)>0
rig=rigs[0]
assert len(rig.data.bones)>=15
assert all(o.find_armature()==rig for o in meshes)
clips=[a.name for a in bpy.data.actions]
assert all(any(tag in a for a in clips) for tag in ('Watch','March')),clips
assert len(bpy.data.materials)>6
print('Rig',rig.name,'Bones',len(rig.data.bones),'Clips',clips,flush=True)
for a in bpy.data.actions:a.use_fake_user=True
def pose(tag,frame):
    anim=rig.animation_data
    for t in anim.nla_tracks:t.mute=True
    action=next(a for a in bpy.data.actions if tag in a.name)
    anim.action=action
    slots=getattr(action,'slots',None)
    if slots and hasattr(anim,'action_slot'):anim.action_slot=slots[0]
    scene.frame_set(frame)
    bpy.context.view_layer.update()
def bounds():
    g=bpy.context.evaluated_depsgraph_get()
    coords=[o.matrix_world @ Vector(p) for m in meshes for o in [m.evaluated_get(g)] for p in o.bound_box]
    lo,hi=[Vector([f(v[i] for v in coords) for i in range(3)]) for f in [min,max]]
    return lo,hi
survey={}
# Change the clip at a matching time as well as moving between frames.
# A stale animation slot can otherwise look like a successful import.
samples={}
for tag,frame in [('Watch',0),('March',0),('Watch',7),('March',7),('March',17)]:
    pose(tag,frame)
    lo,hi=bounds()
    assert 1.52<(hi.z-lo.z)<2.65 and (hi-lo).length<4.3,(lo,hi)
    survey[tag+str(frame)]=[list(lo),list(hi)]
    samples[tag+str(frame)]=[b.head.copy() for b in rig.pose.bones]
def drift(a,b):
    return max((x-y).length for x,y in zip(samples[a],samples[b]))
assert drift('Watch7','March7')>.09
assert drift('Watch0','Watch7')>.001
assert drift('March7','March17')>.02
assert survey['Watch0']!=survey['March7'] and survey['March17']!=survey['March7']
# A cycle through both actions must restore all constant joints too.
pose('Watch',0)
lo,hi=bounds()
samples['return']=[b.head.copy() for b in rig.pose.bones]
restore=max(drift('Watch0','return'),max(abs(a-b) for r,s in zip(survey['Watch0'],[lo,hi]) for a,b in zip(r,s)))
assert restore<.0001,('pose did not return to rest',restore)
report=dict(name=rig.name,bones=len(rig.data.bones),triangles=sum(len(o.data.polygons) for o in meshes),
    materials=sum(len(o.data.materials) for o in meshes),images=sum(1 for i in bpy.data.images if i.packed_file),clips=clips,poses=survey,clip_change_m=drift('Watch7','March7'),restored_error_m=restore)
print('Dimensions in metres',lo[:],hi[:],flush=True)
(dest/(src.stem+'.json')).write_text(json.dumps(report,indent=2))
if len(args)>2 and args[2]=='check':sys.exit(0)
scene.world=bpy.data.worlds.new('Smoked glass')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.18,.211,.25,1);bg.inputs[1].default_value=.53
def aim(o,pt):
    o.rotation_euler=(Vector(pt)-o.location).to_track_quat('-Z','Y').to_euler()
def area(name,position,size,color,power,target=(0,0,1.16),height=None):
    light=bpy.data.lights.new(name,'AREA')
    ob=bpy.data.objects.new(name,light);scene.collection.objects.link(ob)
    ob.location=position;light.energy=power;light.color=color
    light.shape='RECTANGLE' if height else 'DISK';light.size=size
    if height:light.size_y=height
    aim(ob,target)
area('High window',(-2.4,-2.15,3.66),1.8,(1,.836,.695),215)
area('Sky panel',(1.81,-2.23,2.1),1.46,(.55,.726,1),86)
area('Copper stripbox',(1.42,1.5,2.38),.56,(1,.55,.258),216,height=2.06)
area('Edge stripbox',(-1.35,.64,1.48),.39,(.549,.79,1),102,height=2.14)
area('Overhead',(0,.01,3.52),1.52,(1,.858,.705),78)
area('Catch light',(-.28,-1.75,1.9),.57,(1,.91,.75),25,target=(0,0,1.59))
def matte(name,rgb,rough):
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    p=mat.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Roughness'].default_value=rough
    return mat
# Seamless curved cyclorama with a soft dark falloff.
cols=[(-6,-.018),(1.35,-.018)]
for i in range(1,33):
    a=math.pi*.5*i/32;cols.append((1.35+1.97*math.sin(a),1.952-1.97*math.cos(a)))
cols.append((3.32,8))
geo=bpy.data.meshes.new('Cove')
geo.from_pydata([(x,y,z) for y,z in cols for x in [-9,9]],[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(cols)-1)])
for p in geo.polygons:p.use_smooth=True
cove=bpy.data.objects.new('Backdrop',geo);scene.collection.objects.link(cove)
geo.materials.append(matte('Dark velvet',(.036,.043,.052),.88))
bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=.66,depth=.015,location=(0,0,-.008))
stand=bpy.context.object;stand.name='Turntable';stand.data.materials.append(matte('Blackened steel',(.052,.046,.04),.42))
bevel=stand.modifiers.new('Turned rim','BEVEL');bevel.width=.004;bevel.segments=4
camera=bpy.data.objects.new('Field portrait',bpy.data.cameras.new('Portrait lens'));scene.collection.objects.link(camera);scene.camera=camera
cam=camera.data;cam.lens=86;cam.sensor_fit='VERTICAL';cam.sensor_height=32
z=max(hi.z,1.8);cx=(hi.x+lo.x)*.34;distance=z*1.123*cam.lens/cam.sensor_height
angle=float(args[3]) if len(args)>3 else -.27
camera.location=(cx+math.sin(angle)*distance,-math.cos(angle)*distance,z*.62)
aim(camera,(cx,0,z*.497))
scene.render.engine='CYCLES';scene.cycles.device='CPU'
scene.cycles.samples=int(args[4]) if len(args)>4 else 10
scene.cycles.max_bounces=4;scene.cycles.use_denoising=bpy.app.version>=(5,0,0)
scene.render.threads_mode='FIXED';scene.render.threads=3
scene.render.resolution_x=832;scene.render.resolution_y=1120
scene.render.resolution_percentage=int(args[2]) if len(args)>2 else 65
# Fit in projection, including the outermost blade and soles. A 3D
# bounding box overestimates the width of a diagonal rifle or a cloak.
bpy.context.view_layer.update()
dep=bpy.context.evaluated_depsgraph_get()
pts=[]
for o in meshes:
    lifted=o.evaluated_get(dep)
    verts=lifted.data.vertices
    coords=np.empty(len(verts)*3,dtype=np.float32)
    verts.foreach_get("co",coords)
    m=np.array(camera.matrix_world.inverted() @ lifted.matrix_world)
    pts.append(coords.reshape(-1,3).astype(float) @ m[:3,:3].T + m[:3,3])
pts=np.concatenate(pts,axis=0)
aspect=scene.render.resolution_x/scene.render.resolution_y
for i in range(6):
    uv=pts[:,:2]/(-pts[:,2:])*cam.lens/cam.sensor_height
    limits=np.array((aspect,1))
    spans=np.ptp(uv,axis=0)/limits
    scale=max(spans)/.902
    if scale<=1.001:break
    retreat=(scale-1)*float(np.median(-pts[:,2]))
    camera.location+=camera.rotation_euler.to_quaternion()@Vector((0,0,retreat))
    pts[:,2]-=retreat
cam.shift_x,cam.shift_y=(uv.min(axis=0)+uv.max(axis=0))*.5
print('Camera coverage',spans,flush=True)
assert max(spans)<.925 and max(spans)>.62
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(dest/(src.stem+'.png'))
scene.frame_start=0;scene.frame_end=96
if 'save' in args:
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(dest/(src.stem+'.blend')),compress=True)
bpy.ops.render.render(write_still=True)
