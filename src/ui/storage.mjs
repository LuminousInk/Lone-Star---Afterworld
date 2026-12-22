import {serialize,deserialize} from '../sim/state.mjs';
const KEY='owb-3d.save.v1.';
export function read(key){
  try{return globalThis.localStorage?.getItem(KEY+key)??null}catch{return null}
}
export function store(key,text){
  try{localStorage.setItem(KEY+key,text);return true}catch{return false}
}
export function saveLocal(s,slot='manual'){return store(slot,serialize(s))}
export function loadLocal(slot='manual'){
  const raw=read(slot);
  if(!raw)throw Error('No saved campaign was found in this browser.');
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
