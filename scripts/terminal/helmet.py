"""Isolate the Head group in the open T-51 studio file for the armor slot.
Usage: blender -b -P scripts/terminal/helmet.py -- t51.blend folder 36
"""
from pathlib import Path
import sys
import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else sys.argv[1:]
file, out = Path(args[0]).resolve(), Path(args[1]).resolve()
out.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.open_mainfile(filepath=str(file), use_scripts=False, load_ui=False)
sc = bpy.context.scene
arm, = [o for o in sc.objects if o.type=='ARMATURE']
skin, = [o for o in sc.objects if o.type=='MESH' and o.find_armature()==arm]
for obj in sc.objects:
    if obj.type=='MESH' and obj!=skin:
        obj.hide_render=True
mask=skin.modifiers.new("Armor inspection",'MASK')
mask.vertex_group='Head'
mask.threshold=.5
cam=sc.camera
cam.data.type='ORTHO'
cam.data.sensor_fit='HORIZONTAL'
cam.data.dof.use_dof=False
sc.frame_set(1)
bpy.context.view_layer.update()
mesh=skin.evaluated_get(bpy.context.evaluated_depsgraph_get())
points=[mesh.matrix_world @ v.co for v in mesh.data.vertices]
assert len(points)>1500
cam.rotation_euler=Vector((.65,1,-.245)).to_track_quat('-Z','Y').to_euler()
inverse=cam.rotation_euler.to_matrix().transposed()
p=[inverse @ v for v in points]
lo,hi=([f(t) for t in zip(*p)] for f in (min,max))
middle=(Vector(lo)+Vector(hi))/2
cam.location=inverse.transposed() @ (middle+Vector((0,0,3)))
cam.data.ortho_scale=max((hi[1]-lo[1])*392/192,hi[0]-lo[0])*1.09
r=sc.render
sc.cycles.device='CPU'
sc.cycles.samples=int(args[2]) if len(args)>2 else 36
sc.cycles.use_denoising=True
r.engine='CYCLES'
r.threads_mode,r.threads='FIXED',3
r.resolution_x,r.resolution_y=392,192
r.resolution_percentage=200
r.film_transparent=True
r.image_settings.file_format='WEBP'
r.image_settings.quality=94
r.image_settings.color_mode='RGBA'
r.filepath=str(out/'powerArmor.webp')
print('Framed helmet',len(points),cam.data.ortho_scale)
bpy.ops.render.render(write_still=True)
