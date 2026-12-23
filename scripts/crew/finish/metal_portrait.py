"""Compare the editor materials under the same camera, exposure and lamps.

blender -b --factory-startup --python-exit-code 1 -P scripts/crew/finish/metal_portrait.py -- t51.glb output.png 768 16
"""
import bpy
import sys
import math
from pathlib import Path
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
source, target = [Path(a).resolve() for a in args[:2]]
width = int(args[2]) if len(args) > 2 else 768
samples = int(args[3]) if len(args) > 3 else 16
angle = float(args[4]) if len(args) > 4 else .38
size = float(args[5]) if len(args) > 5 else .601
offset = float(args[6]) if len(args) > 6 else -.012
assert target.suffix == '.png'
target.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24
bpy.ops.import_scene.gltf(filepath=str(source), import_pack_images=True, bone_heuristic='TEMPERANCE')
rig, = [o for o in scene.objects if o.type == 'ARMATURE']
mesh, = [o for o in scene.objects if o.type == 'MESH' and o.find_armature() == rig]
actions = {i:next(a for a in bpy.data.actions if i in a.name) for i in ('Watch', 'March')}
for t in rig.animation_data.nla_tracks:
    t.mute = True
rig.animation_data.action = actions['Watch']
if hasattr(rig.animation_data, 'action_slot'):
    rig.animation_data.action_slot = actions['Watch'].slots[0]
scene.frame_set(0)
bpy.context.view_layer.update()
focus = rig.matrix_world @ rig.pose.bones['Head'].head
focus.z += offset
print(source.stem, 'Head centre', focus[:], 'bones', len(rig.pose.bones),
      'faces', len(mesh.data.polygons), 'textures', len(bpy.data.images), flush=True)
scene.world = bpy.data.worlds.new('Blue hour')
if bpy.app.version < (5, 0, 0):
    scene.world.use_nodes = True
bg = scene.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value = (.098,.111,.149,1)
bg.inputs[1].default_value = .81
def point(obj, p):
    obj.rotation_euler = (p-obj.location).to_track_quat('-Z','Y').to_euler()
def lamp(name, delta, w, power, color, h=None):
    data = bpy.data.lights.new(name, 'AREA')
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = focus + Vector(delta)
    data.energy, data.color, data.size = power, color, w
    if h:
        data.shape, data.size_y = 'RECTANGLE', h
    else:
        data.shape = 'DISK'
    point(obj, focus)
lamp('High window', (-1.46,-1.54,1.75), 1.29, 178, (1,.835,.685))
lamp('Reflector', (1.27,-1.46,.27), .92, 58, (.635,.781,1), 1.34)
lamp('Light across the shoulder', (1.30,.91,.73), .29, 140, (1,.497,.219), 1.52)
lamp('Rim', (-1.2,.46,.31), .19, 66, (.47,.779,1), 1.15)
lamp('Sky', (0,.01,2.41), .97, 70, (1,.938,.88))
lamp('Eye light', (-.27,-1.22,.17), .38, 11, (1,.86,.64))
camera = bpy.data.objects.new('Portrait camera',bpy.data.cameras.new('Studio portrait'))
scene.collection.objects.link(camera)
scene.camera = camera
lens = camera.data
lens.lens, lens.sensor_fit, lens.sensor_height = 91, 'VERTICAL', 32
axis = Vector((math.sin(angle),-math.cos(angle),.06)).normalized()
camera.location = focus + axis * (size * lens.lens / lens.sensor_height)
point(camera,focus)
scene.render.engine='CYCLES'
scene.cycles.device='CPU'
scene.cycles.samples=samples
scene.cycles.seed=73
scene.cycles.max_bounces=4
scene.cycles.use_denoising=bpy.app.version >= (5,0,0)
scene.render.threads_mode='FIXED'
scene.render.threads=3
scene.render.resolution_x=scene.render.resolution_y=width
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(target)
bpy.ops.render.render(write_still=True)
