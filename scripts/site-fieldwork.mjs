// The hosted build has a 25 MiB ceiling per asset. Preserve the self-contained
// download verbatim, separating just the application script for static hosting.
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const dir=process.argv[2];
assert(dir,'Specify a site staging directory');
const html=await readFile('dist/owb-texas-3d.html','utf8');
const start=html.lastIndexOf('<script>'),end=html.lastIndexOf('</script>');
assert(start>0&&end>start);
const js=html.slice(start+8,end);
const name='field-'+createHash('sha256').update(js).digest('hex').slice(0,12)+'.js';
const tag='<script src="./'+name+'"></script>';
const page=html.slice(0,start).replace("script-src 'unsafe-inline'","script-src 'self'")+tag+html.slice(end+9);
assert.equal(page.replace("script-src 'self'","script-src 'unsafe-inline'").replace(tag,()=>'<script>'+js+'</script>'),html);
for(const part of [js,page])assert(Buffer.byteLength(part)<25*1024*1024);
await mkdir(dir,{recursive:true});
await writeFile(join(dir,name),js);
await writeFile(join(dir,'index.html'),page);
console.log('Verified the hosted script and page reassemble into the offline game.',name);
