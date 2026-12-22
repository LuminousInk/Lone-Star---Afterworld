import {serialize,deserialize} from '../sim/state.mjs';
const KEY='owb-3d.save.v1.';
const memory=new Map();
let volatile=false;
export function read(key){
  if(memory.has(key))return memory.get(key);
  try{return globalThis.localStorage.getItem(KEY+key)}
  catch{volatile=true;return null}
}
export const memoryOnly=()=>volatile;
export function store(key,text){
  memory.set(key,text);
  try{
    globalThis.localStorage.setItem(KEY+key,text);
    return true;
  }catch{volatile=true;return false}
}
export function saveLocal(s,slot='manual'){return store(slot,serialize(s))}
export function loadLocal(slot='manual'){
  const raw=read(slot);
  if(!raw)throw Error('No campaign in that slot.');
  return deserialize(raw);
}
export function exportCampaign(s){
  const blob=new Blob([serialize(s)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='Texas-'+s.player+'-day-'+s.day+'.owb-save.json';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
export async function importCampaign(file){
  if(!file||file.size>2000000)throw Error('Select a campaign file under 2 MB.');
  return deserialize(await file.text());
}
export function encodeCampaign(s){
  const bytes=new TextEncoder().encode(serialize(s));
  let binary='';
  for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(binary);
}
export function decodeCampaign(raw){
  if(!raw?.trim()||raw.length>3000000)throw Error('Paste a complete campaign code.');
  let json;
  try{
    const binary=atob(raw.trim());
    if(binary.length>2000000)throw Error();
    json=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(binary,c=>c.charCodeAt(0)));
  }catch{throw Error('This is not a valid Base64 campaign code.')}
  return deserialize(json);
}
