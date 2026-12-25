import {T,Prop,surface,transform,value,stack} from './soundstage.mjs';
import {FACTIONS} from '../../src/sim/canon_texas.mjs';
import {newGame} from '../../src/sim/state.mjs';
import {bandsOf} from '../../src/sim/world.mjs';
import {build} from 'esbuild';
import {pathToFileURL} from 'node:url';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

let base;
async function assets(){
  if(base)return base;
  const folder=await mkdtemp(join(tmpdir(),'tx-actors-'));
  const outfile=join(folder,'actor.mjs');
  try{
    await build({stdin:{contents:"export {equipmentStyle} from './src/render/figures/kit.mjs';export {survivor} from './src/render/figures/survivor.mjs';export {makeLook} from './src/render/figures/atelier/index.mjs';",resolveDir:process.cwd()},platform:'node',format:'esm',outfile,
      bundle:true,loader:{'.bin':'binary','.svg':'text'}});
    base=await import(pathToFileURL(outfile));
  }finally{await rm(folder,{recursive:true,force:true})}
  return base;
}
export async function actor(id,second=0,full=true,unarmed=false,negative=false){
  const finish=new T.MeshStandardMaterial();
  const {survivor,makeLook,equipmentStyle}=await assets();
  if(FACTIONS.includes(id)){
    const member=bandsOf(newGame(2077,id))[second];
    if(!member)throw Error('Missing film role '+id+' '+second);
    if(unarmed)Object.assign(member.gear,{scrapRifles:0,laserRifles:0,ammo:0,powerArmor:0});
    return survivor(member,finish,full,false,{...equipmentStyle(member),negative});
  }
  return makeLook(id,finish,full);
}
export function model(piece){
  const g=piece.geometry,m=new Prop();
  const {color,position,normal,finish}=g.attributes;
  if(!position?.count||!color||!finish)throw Error(piece.name+' needs a surface finish');
  m.p=position.array;m.n=normal.array;
  if(piece.isSkinnedMesh){
    const {skinIndex,skinWeight}=g.attributes;
    const {bones,boneInverses}=piece.skeleton;
    m.skin={joints:bones.length,indices:skinIndex.array,weights:skinWeight.array,
      frames:()=>bones.map((b,i)=>piece.bindMatrixInverse.clone()
        .multiply(b.matrixWorld).multiply(boneInverses[i]).multiply(piece.bindMatrix))};
  }
  m.c=color.array;m.m=finish.array;
  m.tri=g.index?g.index.array:Uint32Array.from({length:position.count},(_,i)=>i);
  m.wrap=new Float32Array(position.count*5);
  for(let i=0;i<position.count;i++){
    m.wrap[i*5+2]=surface.actor;m.wrap[i*5+4]=.51;
  }
  return m;
}
export async function cast(stage,id,place=transform(),{second=0,full=true,unarmed=false,pose=({t})=>[t,0],beat=()=>{},size=1,detail=null}={}){
  const figure=await actor(id,second,full,unarmed,true);
  function move(f){
    figure.userData.pose(...value(pose,f));
    beat(figure,f);
    figure.updateMatrixWorld(true);
  }
  move({i:0,t:0,u:0,length:stage.frames/stage.rate});
  stage.crew.push(move);
  const world=stack(place,transform(undefined,undefined,.01*size));
  figure.traverseVisible(piece=>{
    if(!piece.isMesh)return;
    const unit=model(piece);
    if(detail)detail(unit,piece,figure.userData.style);
    stage.at(unit,stack(world,()=>piece.matrixWorld));
  });
  return figure;
}
