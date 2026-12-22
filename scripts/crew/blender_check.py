"""Import generated uniforms into Blender and measure both actions.
blender -b -t 2 --python-exit-code 1 -P scripts/crew/blender_check.py -- report.json files...
"""
import bpy
import json
import sys
from pathlib import Path
from mathutils import Vector

def probe(file):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 30
    source = Path(file).resolve()
    assert bpy.ops.import_scene.gltf(filepath=str(source)) == {'FINISHED'}
    arm, = [o for o in scene.objects if o.type == 'ARMATURE']
    meshes = [o for o in scene.objects if o.type == 'MESH' and o.find_armature() == arm]
    assert meshes and len(arm.pose.bones) >= 12
    result = dict(file=source.name, bones=len(arm.pose.bones), clips={})
    print('ARMATURE', source.stem, result['bones'], [a.name for a in bpy.data.actions], flush=True)
    for key in ('Watch', 'March'):
        action, = [a for a in bpy.data.actions if key in a.name]
        arm.animation_data.use_nla = False
        arm.animation_data.action = action
        start, end = action.frame_range
        frames = [start+(end-start)*i/8 for i in range(9)]
        bounds, motion = [], []
        for frame in frames:
            scene.frame_set(int(frame), subframe=frame-int(frame))
            graph = bpy.context.evaluated_depsgraph_get()
            obj = arm.evaluated_get(graph)
            motion.append([v for b in obj.pose.bones for row in b.matrix for v in row])
            pts = []
            for mesh in meshes:
                deformed = mesh.evaluated_get(graph)
                pts.extend(deformed.matrix_world @ Vector(corner) for corner in deformed.bound_box)
            bounds.append((min(p.z for p in pts), max(p.z for p in pts)))
        delta = lambda i: max(abs(a-b) for a,b in zip(motion[0], motion[i]))
        test = result['clips'][key] = dict(start=start, end=end, change=max(map(delta, range(9))),
                seam=delta(8), low=min(a for a,b in bounds), high=max(b for a,b in bounds))
        print('POSE', key, test, flush=True)
        assert 0 < end-start and test['change'] > .002 and test['seam'] < .0002
        assert -.055 < test['low'] < .06 and 1.35 < test['high'] < 2.5
    return result

dest, *files = sys.argv[sys.argv.index('--')+1:]
out = dict(blender=bpy.app.version_string, models=[])
for file in files:
    out['models'].append(probe(file))
    Path(dest).write_text(json.dumps(out, indent=2)+'\n')
