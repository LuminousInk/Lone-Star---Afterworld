"""Create a portable, animated Blender scene from the unlit drawing GLB.
blender -b --factory-startup --python-exit-code 1 -P scripts/crew/plate.py -- path/to/rose-ink.glb output [samples]
"""
import bpy, sys, json, math
from pathlib import Path
args = sys.argv[sys.argv.index('--')+1:]
src, target = Path(args[0]).resolve(), Path(args[1]).resolve()
target.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(src), bone_heuristic='TEMPERANCE')
scene = bpy.context.scene
cam, = [obj for obj in scene.objects if obj.type == 'CAMERA']
rig, = [obj for obj in scene.objects if obj.type == 'ARMATURE']
model, = [obj for obj in scene.objects if obj.type == 'MESH']
assert cam.data.type == 'ORTHO' and abs(cam.data.ortho_scale - 1280/836) < .00001
assert len(rig.data.bones)==22 and model.find_armature()==rig
assert len(model.data.polygons)==593268
assert model.data.color_attributes.get('Color')
# The glTF importer can parent a scene camera to the armature node.
# Free it without moving the camera so the entire rig can also turn.
pose = cam.matrix_world.copy()
cam.parent = None
cam.matrix_world = pose
scene.camera = cam
scene.frame_start, scene.frame_end = 0, 96
scene.render.fps = 24
scene.render.resolution_x, scene.render.resolution_y = 958,1280
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.film_transparent = True
scene.render.filepath = '//rose-ink.png'
scene.view_settings.view_transform = 'Standard'
scene.render.engine = 'CYCLES'
scene.cycles.samples = int(args[2]) if len(args)>2 else 12
scene.cycles.max_bounces = 1
scene.cycles.transparent_max_bounces = 55
scene.cycles.use_denoising = False
scene.cycles.use_adaptive_sampling = False
scene.render.threads_mode = 'FIXED'
scene.render.threads = 3
rig.hide_render = True
rig.data.display_type='WIRE'
rig.show_in_front=False
model.name='Rose • Ceramic and ink'
for a in bpy.data.actions:
    a.use_fake_user = True
for track in rig.animation_data.nla_tracks:
    track.mute = True
def clip(name,frame):
    anim=rig.animation_data
    a=next(a for a in bpy.data.actions if name in a.name)
    anim.action=a
    if hasattr(a,'slots') and a.slots:
        anim.action_slot=a.slots[0]
    scene.frame_set(frame)
    bpy.context.view_layer.update()
    return [b.head.copy() for b in rig.pose.bones]
rest = clip('Watch',0)
stride = clip('March',7)
back = clip('Watch',0)
dist = lambda u,v: max((a-b).length for a,b in zip(u,v))
assert dist(rest,stride)>.1 and dist(rest,back)<.00001
# The imported shell uses reverse winding and glTF's back-face culling.
# Cycles only observes that through an explicit transparent back face.
ink = bpy.data.materials['Ink']
graph = ink.node_tree
nodes,links = graph.nodes,graph.links
geo=nodes.new('ShaderNodeNewGeometry')
geo.location=(-490,240)
mix=next(n for n in nodes if n.type=='MIX_SHADER')
links.new(geo.outputs['Backfacing'],mix.inputs[0])
links.new(next(n for n in nodes if n.type=='EMISSION').outputs[0],mix.inputs[1])
links.new(next(n for n in nodes if n.type=='BSDF_TRANSPARENT').outputs[0],mix.inputs[2])
nodes.remove(next(n for n in nodes if n.type=='LIGHT_PATH'))
ink.diffuse_color=(.01096,.00605,.01298,1)
# Optional background in a separate collection. Hide it for a cutout.
backdrop=bpy.data.collections.new('Backdrop • hide to render with alpha')
scene.collection.children.link(backdrop)
def wall(title,pts,rgb):
    shape=bpy.data.meshes.new(title)
    shape.from_pydata([((x-610)/836,1.,(1560-y)/836) for x,y in pts],[],[(3,2,1,0)])
    obj=bpy.data.objects.new(title,shape)
    backdrop.objects.link(obj)
    obj.hide_select=True
    mat=bpy.data.materials.new(title)
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    nodes.clear()
    shader=nodes.new('ShaderNodeEmission')
    vals=tuple(((k/255+.055)/1.055)**2.4 if k else 0 for k in rgb)+(1,)
    mat.diffuse_color=vals
    shader.inputs[0].default_value=vals
    out=nodes.new('ShaderNodeOutputMaterial')
    out.location=(350,0)
    mat.node_tree.links.new(shader.outputs[0],out.inputs[0])
    shape.materials.append(mat)
wall('India ink',[(-700,-640),(536,-640),(428,1920),(-700,1920)],(0,0,0))
wall('Warm stone',[(536,-640),(2000,-640),(2000,1920),(428,1920)],(170,165,160))
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.region_3d.view_perspective='CAMERA'
        space.region_3d.view_camera_zoom=12
        space.overlay.show_overlays=False
        space.shading.type='MATERIAL'
        space.shading.use_scene_lights=True
        space.shading.use_scene_world=True
        space.shading.use_scene_world_render=True
        space.shading.use_scene_lights_render=True
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=model
model.select_set(True)
guide = bpy.data.texts.new('Rose • Controls')
guide.write('Frame 0 of Watch is the illustration pose. Press F12 to render this camera.\n'
    'Hide the Backdrop collection in renders to keep the background transparent.\n'
    'Select the rig and use the Action Editor to switch between Watch and March.\n'
    'The outlines and armor are driven by the same 22 joints.\n')
data={'blender':bpy.app.version_string,'bones':len(rig.data.bones),'camera':cam.name,
    'dimensions':[scene.render.resolution_x,scene.render.resolution_y],
    'polygons':len(model.data.polygons),'switchMetres':dist(rest,stride),'returnMetres':dist(rest,back)}
print(data,flush=True)
(target/'reimport.json').write_text(json.dumps(data,indent=2)+'\n')
bpy.ops.wm.save_as_mainfile(filepath=str(target/'rose-ink.blend'), compress=True)
scene.render.filepath=str(target/'rose-ink.png')
bpy.ops.render.render(write_still=True)
