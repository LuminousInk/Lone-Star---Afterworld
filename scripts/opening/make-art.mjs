// Optional art generation. The game build uses checked-in WebP files.
// This tool writes previews in a working copy and never touches src/.
import {execFileSync} from 'node:child_process';
import {copyFileSync,mkdirSync,openSync,closeSync,existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {portraits} from '../terminal/resources.mjs';
import {FACTIONS} from '../../src/sim/canon_texas.mjs';
import assert from 'node:assert/strict';

const [root='.work/frontier/first-light',...steps]=process.argv.slice(2);
const issued=process.env.ISSUED||'.work/frontier/finish/issued';
const py=process.env.BLENDER_PYTHON||'python3',im=process.env.MAGICK||'convert';
const cinema=join(root,'cinema'),studio=join(root,'portraits'),keys=join(root,'keys');
const sheets=join(root,'art'),cast=join(sheets,'cast');
const sky=join(cinema,'horizon-7889.png'),city=join(cinema,'southbound.png');
const env={...process.env,PYTHONDONTWRITEBYTECODE:'1'};
const run=(cmd,args,opts={})=>execFileSync(cmd,args.map(String),{env,stdio:'inherit',...opts});
const script=name=>'scripts/opening/'+name;
for(const path of [cinema,studio,keys,cast])mkdirSync(path,{recursive:true});
function print(slot,width,samples,subjects){
  run(process.execPath,[script('print.mjs'),root,'portraits',width,samples,...subjects],
    {env:{...env,SHOULDER:slot}});
}
const actions={
  seals:()=>run(process.execPath,[script('stitch.mjs'),join(root,'seals'),join(issued,'uniforms')]),
  near(){
    const focus='eden alamo lon_star austin shale houston ironmongers lanius enclave'.split(' ');
    print('near',1280,32,['tex_bos']);
    print('near',885,16,focus);
    print('near',716,12,FACTIONS.filter(id=>!focus.includes(id)&&id!=='tex_bos'));
  },
  far:()=>print('far',578,11,['all']),
  guests:()=>print('guest',655,12,['all']),
  keys:()=>run(py,['scripts/terminal/bench.py','--',keys,22,'scale,drum']),
  sky(){
    const binary=join(cinema,'horizon'),raster=join(cinema,'horizon-7889.ppm');
    run(process.env.CXX||'g++',[script('sky.cpp'),'-O3','-ffast-math','-march=native','-fopenmp','-o',binary]);
    const out=openSync(raster,'w');
    try{run(binary,[2688,216,7889],{stdio:['ignore',out,'inherit']})}finally{closeSync(out)}
    run(im,[raster,sky]);
  },
  city:()=>run(py,[script('dallas.py'),'--',city,2688,18]),
  pack(){
    const all=new Set();
    for(const name of portraits){
      const dest=join(cast,name+'.webp');
      if(name==='drum'||name==='scale')copyFileSync(join(keys,name+'.webp'),dest);
      else{
        const input=join(studio,name+'.png');
        assert.ok(existsSync(input),input);
        run(im,[input,'-strip','-define','webp:method=6','-define','webp:alpha-quality=94',
          '-quality',name==='tex_bos'?92:name.startsWith('far-')?83:name.startsWith('look-')?85:88,dest]);
      }
      all.add(createHash('sha256').update(readFileSync(dest)).digest('hex'));
    }
    assert.equal(all.size,portraits.length);
    run(im,[sky,city,'-compose','over','-composite','-strip','-quality',90,
      '-define','webp:method=6',join(sheets,'texas.webp')]);
    console.log('Inspection copy',sheets,all.size,'portraits and dial pieces plus the skyline.');
  }
};
const jobs=steps.length?steps:['pack'];
for(const id of jobs)assert.ok(Object.hasOwn(actions,id),'Unknown stage '+id);
for(const id of jobs){console.log('Stage',id);actions[id]()}
