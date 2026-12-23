"""Light the campaign's rigged field and optional characters for the title.
Run with Blender's Python, passing -- source.gltf output.png width samples.
"""
import bpy
import sys
import json
import math
from pathlib import Path
from mathutils import Vector
import numpy as np

args = sys.argv[sys.argv.index('--')+1:]
source, target = (Path(arg).resolve() for arg in args[:2])
width, samples = map(int, args[2:4])
angle = float(args[4]) if len(args) > 4 else .53
height = float(args[5]) if len(args) > 5 else 1.23
tilt = float(args[6]) if len(args) > 6 else -.145
swing = float(args[7]) if len(args) > 7 else 0.
target.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=24
bpy.ops.import_scene.gltf(filepath=str(source),import_pack_images=True,bone_heuristic='TEMPERANCE')
rig,=[o for o in scene.objects if o.type=='ARMATURE']
mesh,=[o for o in scene.objects if o.type=='MESH' and o.find_armature()==rig]
if rig.animation_data:
    action=next(a for a in bpy.data.actions if 'Watch' in a.name)
    for track in rig.animation_data.nla_tracks:
        track.mute=True
    rig.animation_data.action=action
    rig.animation_data.action_slot=action.slots[0]
    scene.frame_set(21)

def crest():
    file=source.with_suffix('.json')
    if not file.exists():
        return
    # Build a disc on the same basis as the browser. Blender is Z-up.
    a,b,c=[Vector((x,-z,y)) for x,y,z in json.loads(file.read_text())]
    uv=[(.5,.5)]
    ring=[a]
    count=48
    for i in range(count):
        t=2.*math.pi*i/count
        x,y=math.cos(t),math.sin(t)
        ring.append(a+(b-a)*x+(c-a)*y)
        uv.append(((1+x)*.5,(1+y)*.5))
    data=bpy.data.meshes.new('Embroidery')
    data.from_pydata(ring,[],[(0,i+1,1+(i+1)%count) for i in range(count)])
    layer=data.uv_layers.new(name='Needlework')
    for loop in data.loops:
        layer.data[loop.index].uv=uv[loop.vertex_index]
    data.update()
    patch=bpy.data.objects.new('Faction emblem',data)
    scene.collection.objects.link(patch)
    mat=bpy.data.materials.new('Insignia')
    mat.use_nodes=True
    tree=mat.node_tree
    tex=tree.nodes.new('ShaderNodeTexImage')
    tex.image=bpy.data.images.load(str(file.with_suffix('.png')))
    shader=tree.nodes['Principled BSDF']
    tree.links.new(tex.outputs['Color'],shader.inputs['Base Color'])
    shader.inputs['Roughness'].default_value=.72
    shader.inputs['Metallic'].default_value=.16
    data.materials.append(mat)
crest()
bpy.context.view_layer.update()
verts=mesh.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices
points=np.empty((len(verts),3),dtype=np.float32)
verts.foreach_get('co',points.ravel())
points=points@np.array(mesh.matrix_world)[:3,:3].T+np.array(mesh.matrix_world.translation)
lo,hi=points.min(axis=0),points.max(axis=0)
center=Vector((0.,-.03,hi[2]-height*.426))
right=Vector((math.cos(angle),math.sin(angle),0))
front=Vector((math.sin(angle),-math.cos(angle),0))
up=Vector((0,0,1))
center+=right*swing
scene.world=bpy.data.worlds.new('Smoke in the valley')
bg=scene.world.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value=(.052,.093,.133,1)
bg.inputs['Strength'].default_value=.23
def direct(obj,at):
    obj.rotation_euler=(at-obj.location).to_track_quat('-Z','Y').to_euler()
def lamp(name,pos,size,watts,rgb,tall=0.,z=.1):
    data=bpy.data.lights.new(name,'AREA')
    light=bpy.data.objects.new(name,data)
    scene.collection.objects.link(light)
    light.location=center+right*pos[0]+front*pos[1]+up*pos[2]
    data.energy,data.color,data.size=watts,rgb,size
    if tall:
        data.shape,data.size_y='RECTANGLE',tall
    else:
        data.shape='DISK'
    direct(light,center+up*z)
lamp('Wildfire',(-1.51,-1.06,.24),.27,635,(1,.232,.027),1.33)
lamp('Last light',(-1.62,.74,.95),.94,74,(1,.625,.356),1.78)
lamp('Sky light',(.73,.28,1.74),.97,83,(.39,.653,1))
lamp('Cool edge',(1.04,-.71,.24),.17,82,(.31,.68,1),1.81)
lamp('Low return',(.68,.43,-1.11),.9,8,(1,.298,.079))
lamp('Horizon',(-.68,1.55,.31),.28,11,(.69,.80,1),.82)
lens=bpy.data.cameras.new('Cinema')
camera=bpy.data.objects.new('Silhouette',lens)
scene.collection.objects.link(camera)
scene.camera=camera
lens.lens,lens.sensor_fit,lens.sensor_height=73,'VERTICAL',32
axis=(front+up*tilt).normalized()
camera.location=center+axis*(height*lens.lens/lens.sensor_height)
direct(camera,center)
scene.render.engine='CYCLES'
scene.cycles.device='CPU'
scene.cycles.samples=samples
scene.cycles.seed=5409
scene.cycles.max_bounces=3
scene.cycles.use_denoising=True
scene.render.film_transparent=True
scene.render.threads_mode='FIXED'
scene.render.threads=3
scene.render.resolution_x=round(width*1.345)  # keep stocks and shoulders past the title's safe area
scene.render.resolution_y=round(width*1.12)
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.filepath=str(target)
print('Portrait',source.stem,len(points),len(rig.data.bones),list(center),'extent',lo,hi,flush=True)
bpy.ops.render.render(write_still=True)
