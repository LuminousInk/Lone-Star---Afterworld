// Developer-only convenience. This script only contacts Poly Haven when
// --fetch is given. The actual game and its build use the checked-in WebPs.
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';

const inputs=new Map([
  ['aerial_grass_rock-Diffuse.jpg','1a2ddfa4652adbe00447b940c40019d46f4b88245bc1b341cdf622c2110b7bc5'],
  ['cracked_concrete_02-Diffuse.jpg','c4d4077206db61f8e22051b3d3b4fa73022d21f09436c6002be01a745251a71b'],
  ['dirt_aerial_02-Diffuse.jpg','f4c81ff69a62773dd6dbfe8f3116980a53d8e730e1731ea7992836115d8f56c6'],
  ['dry_ground_01-Diffuse.jpg','b6b601e75ba68d91ea1b09af87e95f186d15d8210e4f14692f9b20d2e21d437b'],
  ['dry_ground_rocks-Diffuse.jpg','ebfb8b98b48a4fcafac354d1e206944824c549e93ea6d977f69664f0dc3dbb6a'],
  ['dry_ground_rocks-nor_gl.jpg','6e4d9e19c8fb010aaebf7b95105d8b501c08590a0e03e0dbcc8cf98886edae4e'],
  ['rusty_metal_04-Diffuse.jpg','dc17baa7c113af0a8db59a7166dbebd1d8bc842e69b1f07b89d9e90531ebbd22'],
  ['rusty_metal_04-Displacement.jpg','4d056a5829688d214657d7430bc2df3c3ebf3397633b4a574e02e852da609378'],
  ['rusty_metal_04-arm.jpg','ac62465ccd41994d31fc5b6f0c1651a1e9cdd2d80ec32e3bb0cc3b4fe22f3caa'],
  ['rusty_metal_04-nor_gl.jpg','b230568d198778afbf3d104d2951e2e2306ddb276bc1ed2f441b9040c58af537'],
  ['terrain_red_01-Diffuse.jpg','d9b38d786d14a8fb5ff90b3488971ebaa98a57772d484934861ab6bbd4f11cd0']
]);
const map={Displacement:'disp',Diffuse:'diff',arm:'arm',nor_gl:'nor_gl'};
const [folder='.work/hd/source',mode]=process.argv.slice(2);
const base='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/';
if(mode==='--fetch')await mkdir(folder,{recursive:true});
for(const [file,expected] of inputs){
  const path=join(folder,file);
  const [surface,pass]=file.split('.')[0].split('-');
  let bytes;
  try{
    bytes=await readFile(path);
  }catch(error){
    if(error.code!=='ENOENT'||mode!=='--fetch')throw error;
    const url=base+surface+'/'+surface+'_'+map[pass]+'_2k.jpg';
    bytes=execFileSync('curl',['--fail','--show-error','--silent','--retry','2','--max-time','90',url],{maxBuffer:16777216});
    if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('Unexpected scan data for '+file);
    await writeFile(path,bytes,{flag:'wx'});
  }
  if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('Unexpected source in '+path);
}
console.log('Verified',inputs.size,'2K material inputs.');
