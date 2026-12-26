"""From repository root, run blender -b --factory-startup --python-exit-code 1 -P fps/verify_imports.py"""
import bpy, glob, os
for f in sorted(glob.glob('fps/**/*.glb',recursive=True)):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 assert 'FINISHED' in bpy.ops.import_scene.gltf(filepath=os.path.abspath(f)),f
 assert bpy.data.meshes and all(len(m.polygons)>0 for m in bpy.data.meshes),f
 if '/props/' not in f:
  assert len(bpy.data.armatures)==1,f
  assert {'March','Watch'}=={a.name.split('_')[0] for a in bpy.data.actions},f
 print('IMPORT',f,flush=True)
