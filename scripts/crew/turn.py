"""Render the illustrated Blender scene as a loop. Turn the rig, keeping
its drawn pose, both sets of claw joints and the four-second Watch action.
blender -b rose-ink.blend -P scripts/crew/turn.py -- frames [proof]
"""
import bpy,sys,math
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0]).resolve()
out.mkdir(parents=True,exist_ok=True)
scene=bpy.context.scene
rig,=[o for o in scene.objects if o.type=='ARMATURE']
assert 'Watch' in rig.animation_data.action.name
cam=scene.camera
pose=cam.matrix_world.copy()
cam.parent=None
cam.matrix_world=pose
duration=192
# Animate a separate parent. Armature channels retain the same local
# transforms and the editable scene remains unchanged on disk.
axis=bpy.data.objects.new('Turntable',None)
scene.collection.objects.link(axis)
rig.parent=axis
for obj in scene.objects:
    if obj.type=='MESH' and obj.find_armature()==rig and not obj.parent:
        obj.parent=axis
scene.render.resolution_x=576
scene.render.resolution_y=768
scene.render.threads=2
scene.cycles.samples=2 if 'proof' in args else 5
scene.render.use_persistent_data=True
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.compression=12
scene.render.image_settings.file_format='PNG'
scene.render.fps=24
start=cam.location.copy()
span=cam.data.ortho_scale
def ease(t):
    t=max(0,min(1,t))
    return t*t*(3-2*t)
def frame(i):
    scene.frame_set(i%96)
    pull=ease((min(i,duration-i)-5)/26)
    t=max(0,min(1,(i-13)/(duration-26)))
    # A constant angular speed with smooth entry and exit.
    ramp=.152
    q=t*t/(2*ramp) if t<ramp else t-ramp/2 if t<1-ramp else 1-ramp-(1-t)**2/(2*ramp)
    axis.rotation_euler[2]=math.tau*q/(1-ramp)
    cam.data.ortho_scale=span+(2.125-span)*pull
    cam.location.x=start.x*(1-pull)
    cam.location.z=start.z+(.926-start.z)*pull
    bpy.context.view_layer.update()
    scene.render.filepath=str(out/('%04d.png'%i))
    bpy.ops.render.render(write_still=True)
for i in ([0,28,48,69,96,118,146,168,192] if 'proof' in args else range(duration)):
    if not (out/('%04d.png'%i)).exists():
        frame(i)
print('Rendered the loop',out)
