import {effect,rate} from './foley.mjs';
import {bed} from './landscape.mjs';

export const defaultMix=Object.freeze({effects:73,ambience:48,music:48,film:83});
export function levels(raw){
  return Object.fromEntries(Object.entries(defaultMix).map(([key,value])=>{
    const v=raw?.[key];
    return [key,Number.isFinite(v)?Math.max(0,Math.min(100,Math.round(v))):value];
  }));
}
const level=v=>(v/100)**1.46;
const transients=new Set(['pin','key','click','latch','ratchet','stop','select','relay','static','tune']);
const priority=new Set(['alarm','victory','loss','battle']);
let settings={...defaultMix},muted=false,cinema=false,hidden=false,context=null;
let routes=null,space=null,armed=false,audible=false,quietUntil=0,bedTimer=0;
const playing=new Map(),beds=new Map(),sources=new WeakMap(),variations=new Map();

function glide(node,target,time=.045){
  if(!node?.gain)return;
  const param=node.gain,now=context.currentTime;
  param.cancelScheduledValues(now);
  if(time<=0)param.setValueAtTime(target,now);
  else param.setTargetAtTime(target,now,time);
}
function gain(to,volume=1){
  const node=context.createGain();
  node.gain.value=volume;node.connect(to);
  return node;
}
function configure(){
  // A short compressor release catches several arrivals on one day.
  let out=context.destination;
  if(context.createDynamicsCompressor){
    const safety=context.createDynamicsCompressor();
    safety.threshold.value=-7;safety.knee.value=5;safety.ratio.value=8;
    safety.attack.value=.002;safety.release.value=.21;
    safety.connect(out);out=safety;
  }
  const master=gain(out),effects=gain(master),ambience=gain(master),radio=gain(master),film=gain(master);
  const duck=gain(radio);
  routes={master,effects,ambience,radio,film,duck};
  refresh();
}
function refresh(){
  if(!routes)return;
  glide(routes.master,hidden||muted?0:.91,hidden||muted?0:.022);
  glide(routes.effects,cinema?0:level(settings.effects));
  glide(routes.ambience,cinema?0:level(settings.ambience)*(audible ? .46 : 1),.35);
  glide(routes.radio,cinema?0:level(settings.music),.078);
  glide(routes.film,level(settings.film));
}
function silence(){
  for(const set of playing.values())for(const source of set)source.stop?.();
  playing.clear();
  if(routes)glide(routes.duck,1,0);
  quietUntil=0;
}
function sweep(){
  if(!context?.resume||!armed)return;
  // Muting already drops the master gain, beds and voices. Keep the clock
  // alive while the device is visible, so a fast off/on does not have to
  // tear down an audio device and immediately re-open it on WebKit.
  if(hidden){
    if(context.state==='running')context.suspend()?.catch(()=>{});
  }else if(context.state==='suspended'||context.state==='interrupted')
    context.resume()?.catch(()=>{});
}
export function setMix(next,off=muted){
  const wasMuted=muted;
  muted=!!off;settings=levels(next);refresh();
  if(muted&&!wasMuted)silence();
  reconcileAmbience();sweep();
}
export function inTheater(on){
  cinema=on;
  if(on)silence();
  refresh();reconcileAmbience();
}
export function radioOn(on){
  audible=on;refresh();
}
export function backgrounded(value){
  hidden=value;refresh();
  if(value)silence();
  reconcileAmbience();sweep();
}
// Called synchronously in a user action. No page-load autoplay or context.
export function wake(){
  if(hidden||muted||!globalThis.AudioContext)return null;
  try{
    if(!context||context.state==='closed'){
      context=new AudioContext({latencyHint:'interactive'});
      if(context.createGain)configure();
    }
    armed=true;sweep();reconcileAmbience();
    return context;
  }catch{return null}
}
// Decode a side once, then drop the buffer on retuning. A fresh source
// node allows accurate seeking without starting another media pipeline.
export function dropNeedle(buffer,time,end){
  const node=context.createBufferSource(),fade=gain(routes.duck,0),now=context.currentTime;
  const start=Math.min(Math.max(0,buffer.duration-.035),time);
  node.buffer=buffer;node.connect(fade);
  fade.gain.linearRampToValueAtTime(1,now+.013);
  let alive=true;
  node.onended=()=>{
    node.disconnect();fade.disconnect();
    if(alive)end();
  };
  node.start(now,start);
  return {
    time:()=>Math.min(buffer.duration,context.currentTime-now+start),
    stop(){
      if(!alive)return;
      alive=false;
      const t=context.currentTime;
      fade.gain.cancelScheduledValues(t);
      fade.gain.setValueAtTime(fade.gain.value,t);
      fade.gain.linearRampToValueAtTime(0,t+.022);
      node.stop(t+.028);
    }
  };
}
export function radioGain(element,bus='music'){
  if(sources.has(element))return true;
  if(!wake()||!routes||!context.createMediaElementSource)return false;
  try{
    const source=context.createMediaElementSource(element);
    source.connect(bus==='film'?routes.film:routes.duck);
    sources.set(element,source);return true;
  }catch{return false}
}
export function fallbackVolume(bus){
  return muted||hidden||cinema&&bus!=='film'?0:level(settings[bus]);
}
function emphasize(seconds,depth){
  if(!routes||!audible)return;
  const now=context.currentTime,param=routes.duck.gain;
  if(now+seconds<=quietUntil)return;
  quietUntil=now+seconds;
  param.cancelScheduledValues(now);
  param.setTargetAtTime(depth,now,.025);
  param.setTargetAtTime(1,quietUntil,.246);
}
function play(name){
  const active=playing.get(name)??new Set();
  // Rapid scrubbing and a stack of simultaneous notifications stay bounded.
  while(active.size>=(transients.has(name)?4:2)){
    const first=active.values().next().value;first.stop?.();active.delete(first);
  }
  const count=variations.get(name)||0;
  variations.set(name,(count+1)%17);
  const samples=effect(name,count);
  const buffer=context.createBuffer(1,samples.length,rate);
  buffer.getChannelData(0).set(samples);
  const source=context.createBufferSource();
  source.buffer=buffer;source.connect(routes?.effects??context.destination);
  playing.set(name,active);active.add(source);
  source.onended=()=>{active.delete(source);source.disconnect?.()};
  if(priority.has(name))emphasize(samples.length/rate*.76,.34);
  else if(!transients.has(name))emphasize(.37,.68);
  source.start();
}
export function sound(id){
  if(muted||hidden||cinema||!settings.effects||!wake())return;
  try{
    if(id==='engage'||id==='start'){
      play('relay');play(id==='engage'?'latch':'key');
    }else play(id);
  }catch{/* Local playback policies must never prevent orders. */}
}

function startBed(name){
  const node=gain(routes.ambience,0),left=bed(name,0),right=bed(name,1);
  const buf=context.createBuffer(2,left.length,rate);
  buf.getChannelData(0).set(left);buf.getChannelData(1).set(right);
  const source=context.createBufferSource();
  source.buffer=buf;source.loop=true;source.connect(node);
  source.onended=()=>{source.disconnect();node.disconnect()};
  source.start();beds.set(name,{source,node});
  glide(node,space[name],.57);
}
function reconcileAmbience(){
  if(!routes)return;
  if(!space||!settings.ambience||cinema||hidden||muted){
    clearTimeout(bedTimer);bedTimer=0;
    for(const {source,node} of beds.values()){
      glide(node,0,.056);source.stop(context.currentTime+.33);
    }
    beds.clear();return;
  }
  for(const [key,{node}] of beds)glide(node,space[key],.84);
  if(bedTimer)return;
  const next=Object.keys(space).find(k=>!beds.has(k));
  if(next)bedTimer=setTimeout(()=>{
    bedTimer=0;
    try{startBed(next);reconcileAmbience()}catch{/* The effects and music buses remain available. */}
  },135);
}
export function surroundings(next){
  if(space===next)return;
  if(next&&space&&Object.keys(next).every(k=>space[k]===next[k]))return;
  space=next;reconcileAmbience();
}
export function deskStatus(){
  return {context:context?.state||'idle',muted,hidden,cinema,audible,settings:{...settings},
    beds:[...beds.keys()],surroundings:space&&{...space},
    voices:Array.from(playing.values()).reduce((n,set)=>n+set.size,0)};
}
