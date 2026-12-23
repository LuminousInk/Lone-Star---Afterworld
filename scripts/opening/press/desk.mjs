import {personal,drawStandard} from './ink.mjs';
import {FACTIONS,ORIGINS} from '../../../src/sim/canon_texas.mjs';

const byTag=new Map(FACTIONS.map(id=>[ORIGINS[id].tag,id]));
const button=id=>document.getElementById(id);
const nation=button('nation');
const controls=document.querySelectorAll('button,select');
const canvas=document.querySelector('canvas');
const ctx=canvas.getContext('2d',{willReadFrequently:true});
const feedback=button('feedback');
const blank=button('blank');
const number=n=>String(n).padStart(2,'0');
for(const id of FACTIONS)nation.add(new Option(ORIGINS[id].name,id));
let weather=true,working=false;
const warn=(text,problem=false)=>{
  feedback.textContent=text;
  feedback.classList.toggle('error',problem);
};
function paint(){
  const id=nation.value,origin=ORIGINS[id];
  button('tag').textContent=origin.tag+'   '+number(nation.selectedIndex+1);
  button('source').textContent=personal.has(id)?'Your flag':'Original';
  button('who').textContent=origin.name;
  button('total').textContent=number(personal.size)+' / '+FACTIONS.length;
  for(const item of nation.options){
    item.textContent=(personal.has(item.value)?'★ ':'')+ORIGINS[item.value].name;
  }
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawStandard(ctx,id,canvas.width,weather);
  canvas.setAttribute('aria-label',origin.name+' · '+(weather?'Weathered':'Clean')+' flag');
  for(const el of controls)el.disabled=working;
  button('save').disabled=working||!personal.size;
  button('reset').disabled=working||!personal.has(id);
  for(const mode of ['worn','clean'])button(mode).setAttribute('aria-pressed',mode===(weather?'worn':'clean'));
}
function select(id){
  nation.value=id;
  paint();
  warn(personal.has(id)?'This flag will appear on the nation dial and over your settlements.':
    'Pick a PNG for '+ORIGINS[id].name+'. The original flag stays in place until you do.');
}
function step(shift){
  select(FACTIONS[(nation.selectedIndex+FACTIONS.length+shift)%FACTIONS.length]);
}
nation.onchange=()=>select(nation.value);
button('prev').onclick=()=>step(-1);
button('next').onclick=()=>step(1);
button('worn').onclick=()=>{weather=true;paint()};
button('clean').onclick=()=>{weather=false;paint()};
button('reset').onclick=()=>{
  personal.delete(nation.value);
  paint();warn('Restored the original flag for '+ORIGINS[nation.value].name+'.');
};

async function print(file){
  if(file.size>8*1024*1024)throw Error('Use a PNG of 8 MB or less.');
  const bytes=new Uint8Array(await file.slice(0,24).arrayBuffer());
  if(bytes.length<24||[137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82].some((v,n)=>bytes[n]!==v))
    throw Error('Choose a valid PNG image.');
  const head=new DataView(bytes.buffer);
  const w=head.getUint32(16),h=head.getUint32(20);
  if(!w||!h||w>4096||h>4096)throw Error('Use a PNG up to 4096 pixels on each side.');
  const image=new Image();
  const url=URL.createObjectURL(new Blob([file],{type:'image/png'}));
  try{
    image.src=url;
    try{await image.decode()}catch{throw Error('The PNG could not be read. Try another image.')}
    const fabric=document.createElement('canvas');
    fabric.width=768;fabric.height=480;
    // A GPU-backed source can migrate the receiving surface to a different
    // rasterizer on drawImage. Keep the cloth and preview on the same CPU
    // pipeline so Restore reproduces the original pixels exactly.
    const g=fabric.getContext('2d',{willReadFrequently:true});
    g.fillStyle='#e7d2a6';g.fillRect(0,0,fabric.width,fabric.height);
    g.imageSmoothingQuality='high';
    g.drawImage(image,0,0,fabric.width,fabric.height);
    return fabric;
  }finally{URL.revokeObjectURL(url)}
}

async function change(files,single){
  if(working||!files.length)return;
  working=true;
  const group=new Map();
  let skipped=0,first,done=0;
  try{
    if(single)group.set(nation.value,files[0]);
    else{
      for(const file of files){
        const tag=/^([a-z]{3})\.png$/i.exec(file.name)?.[1].toUpperCase();
        const id=byTag.get(tag);
        if(!id||group.has(id)){skipped++;continue}
        group.set(id,file);
      }
    }
    if(!group.size){
      warn('No matching files. Use three-letter names like TBH.png or EDN.png.',true);
      return;
    }
    paint();
    for(const [id,file] of group){
      warn('Printing '+ORIGINS[id].name+'…');
      try{
        const cloth=await print(file);
        personal.set(id,cloth);first??=id;done++;
      }catch(err){
        if(single){warn(err.message,true);return}
        skipped++;
      }
    }
    if(first)nation.value=first;
    warn((done?done===1?'One new flag.':done+' flags printed.':'No flags changed.')+
      (skipped?' Skipped '+skipped+' invalid, repeated or unrecognised '+(skipped===1?'file.':'files.'):' Save a copy to use your colours.'),!!skipped);
  }finally{
    working=false;
    paint();
  }
}
for(const [action,field] of [['single','onefile'],['batch','manyfiles']]){
  const input=button(field);
  button(action).onclick=()=>input.click();
  input.onchange=()=>{
    const files=Array.from(input.files);
    input.value='';
    change(files,action==='single');
  };
}

button('save').onclick=()=>{
  if(working||!personal.size)return;
  try{
    const ink={};
    for(const id of FACTIONS){
      if(!personal.has(id))continue;
      const data=personal.get(id).toDataURL('image/png');
      if(!data.startsWith('data:image/png;base64,'))throw Error('Missing image');
      ink[id]=data;
    }
    const [a,b]=JSON.parse(blank.textContent).split('/CAMPAIGN-FLAGS/');
    if(!b)throw Error('Damaged press');
    const output=new Blob([a,JSON.stringify(ink),b],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(output);
    const link=document.createElement('a');
    link.href=url;link.download='owb-texas-personal.html';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    warn('Open owb-texas-personal.html to play. Use Export and Import to move an existing save.');
  }catch{warn('Could not make the file. Try fewer flags or a fresh copy of the press.',true)}
};
paint();
