// Validate the second, illustrated interchange file and independently render
// the saved Blender file in a directory without the GLB, source or textures.
import {mkdtemp,copyFile,rm,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {strict as assert} from 'node:assert';
import {PNG} from 'pngjs';
const [root='.work/crew/drawing',local='.',file=join(root,'checked.json')]=process.argv.slice(2);
const {validateBytes,version}=createRequire(resolve(local,'package.json'))('gltf-validator');
const bytes=name=>readFile(join(root,name));
const sha=b=>createHash('sha256').update(b).digest('hex');
const figure=JSON.parse(await bytes('geometry.json')),scene=JSON.parse(await bytes('reimport.json'));
const glb=await bytes(figure.file);
assert.equal(figure.sha256,sha(glb));
const {issues}=await validateBytes(new Uint8Array(glb));
const counts={errors:issues.numErrors,warnings:issues.numWarnings,infos:issues.numInfos,hints:issues.numHints};
assert.equal(counts.errors+counts.warnings,0,JSON.stringify(issues.messages.slice(0,4)));
assert.equal(scene.bones,figure.joints);
assert.equal(scene.polygons,figure.triangles+figure.outlineTriangles);
assert.ok(scene.switchMetres>.1&&scene.returnMetres<.00001);
const dir=await mkdtemp(join(tmpdir(),'drawing-'));
try{
  const name='rose-ink.blend';
  await copyFile(join(root,name),join(dir,name));
  const checks=`import bpy
s=bpy.context.scene
assert not bpy.data.libraries and not [im for im in bpy.data.images if im.source=='FILE' and not im.packed_file and im.filepath]
assert s.camera.data.type=='ORTHO' and s.frame_current==0 and not s.camera.parent
assert s.render.filepath=='//rose-ink.png'
assert len(bpy.data.actions)==2`;
  execFileSync(process.env.BLENDER||'blender',['--background',join(dir,name),'--python-exit-code','1',
    '--python-expr',checks,'-o',join(dir,'test-####'),'-f','0'],{maxBuffer:1<<22});
  const a=PNG.sync.read(await bytes('rose-ink.png')),b=PNG.sync.read(await readFile(join(dir,'test-0000.png')));
  for(const img of [a,b])assert.deepEqual([img.width,img.height],[958,1280]);
  let changed=0;
  for(let i=0;i<a.data.length;i+=4)changed+=Number(a.data.readUInt32BE(i)!==b.data.readUInt32BE(i));
  assert.equal(changed,0,'Saved scene differs from first render');
  const result={figure,validator:'Khronos '+version(),counts,scene,
    reload:{cameraIndependent:true,width:b.width,height:b.height,differentPixels:changed,rgbaSha256:sha(b.data)}};
  await writeFile(file,JSON.stringify(result,null,2)+'\n');
  console.log('Validated and reopened',name,result.reload);
}finally{await rm(dir,{recursive:true,force:true})}
