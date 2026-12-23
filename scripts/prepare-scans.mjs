// Optional offline bake from verified Poly Haven 2k JPEGs. Nothing at runtime
// or during a normal build accesses the network. See docs/TERMINAL.md.
import {execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const [path='.work/hd/source',out='vendor/terrain']=process.argv.slice(2);
mkdirSync(out,{recursive:true});
const scans=[
  ['rust','rusty_metal_04',2048,82],
  ['pitting','rusty_metal_04',2048,86,'nor_gl'],
  ['roadbed','cracked_concrete_02',1536,79],
  ['pebbles','dry_ground_rocks',1536,81],
  ['pebbles-normal','dry_ground_rocks',1536,85,'nor_gl'],
  ['playa','dry_ground_01',1536,78],
  ['ironstone','terrain_red_01',1280,82],
  ['meadow','aerial_grass_rock',1280,82],
  ['drainage','dirt_aerial_02',1280,80],
];
for(const [name,id,width,quality,type='Diffuse'] of scans){
  const input=join(path,id+'-'+type+'.jpg'),result=join(out,name+'.webp');
  const dimensions=execFileSync('magick',['identify','-ping','-format','%wx%h',input],{encoding:'utf8'});
  if(dimensions!=='2048x2048')throw Error('A 2K source is required for '+name);
  execFileSync('magick',[input,'-strip','-filter','Lanczos','-resize',width+'x'+width+'!','-quality',String(quality),
    '-define','webp:method=6','-define','webp:use-sharp-yuv=true',result]);
  console.log(name,width,statSync(result).size,createHash('sha256').update(readFileSync(input)).digest('hex'));
}
