// Build a small offline player reference from the verified campaign figures.
// Run scripts/verify-figures.mjs with a portrait output directory first.
import {plate,terminalSkin} from '../terminal/resources.mjs';
import {readFile,readdir,writeFile,mkdir} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {tabIcon} from '../tab-icon.mjs';
import {inline} from '../bundle.mjs';
import {register} from './data.mjs';
const [portraits='.work/frontier/verify/register-portraits',output='dist/models.html',dir='artifacts/phases/p7/models',
  game='dist/owb-texas-3d.html']=process.argv.slice(2);
const input=async f=>readFile('scripts/register/'+f,'utf8');
const hash=file=>createHash('sha256').update(file).digest('hex');
const source=await readFile(game,'utf8');
const build=hash(source);
const data=await register();
const report=JSON.parse(await readFile(join(dir,'report.json'),'utf8'));
assert.equal(report.fixture,hash(await inline('scripts/field-models.mjs')));
assert.equal(report.seed,data.seed);
assert.equal(report.records.length,80);
const fingerprints=new Set();
assert.equal(report.late,data.veterans.hash);
for(const nation of [...data.entries,{...data.veterans,id:'dallas143'}]){
  for(const [index,band] of nation.bands.entries()){
    const portrait=await readFile(join(portraits,nation.id+'-'+index+'.webp'));
    const record=report.records.find(x=>x.id===band.factionId&&x.position===index&&x.day===(nation.day||1));
    assert(record);assert.equal(record.band,band.name);assert.equal(record.webp,hash(portrait));
    assert.ok(record.programsOK&&!record.glError&&record.covered>12000);
    assert.equal(portrait.toString('ascii',8,12),'WEBP');
    band.equipment=record.role;band.cover=record.cover;
    band.image='data:image/webp;base64,'+portrait.toString('base64');
    if(nation.day!==143)fingerprints.add(record.webp);
  }
}
assert.equal(fingerprints.size,78);
for(const item of data.figures){
  const render=await readFile('artifacts/frontier/studio/'+item.id+'.jpg');
  item.still='data:image/jpeg;base64,'+render.toString('base64');
}
const fonts=[];
for(const file of (await readdir('vendor/fonts')).sort()){
  const [,family,weight]=file.match(/(.+)-(\d+)\.woff2/);
  const bytes=await readFile('vendor/fonts/'+file);
  fonts.push(`@font-face{font-family:${family};font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${bytes.toString('base64')}) format('woff2')}`);
}
const credits=source.split('<script type="text/plain" id="third-party-notices">')[1].split('</script>')[0];
assert.ok(credits.length>1000);
const parts={ICON:tabIcon,DATA:JSON.stringify(data).replaceAll('<','\\u003c'),BUILD:build,
  LICENSE:credits,FONTS:fonts.join('\n'),CSS:await input('layout.css')+
  await terminalSkin(['terminal-register'],plate),JS:await inline('scripts/register/client.mjs')};
const page=(await input('template.html')).replace(/@@([A-Z]+)@@/g,(_,key)=>{
  assert.ok(Object.hasOwn(parts,key));return parts[key];
});
await mkdir(dirname(output),{recursive:true});
await writeFile(output,page);
console.log('Model register',data.entries.length,'openings',fingerprints.size,'portraits',Buffer.byteLength(page),'bytes',hash(page));
