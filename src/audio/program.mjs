import {tracks} from '../../vendor/radio/tracks.mjs';
import {levels} from './desk.mjs';

export const stations=[
  {name:'Outlaw Trail',am:740,genre:'Cowboy ballads',songs:tracks.slice(0,5)},
  {name:'Gulf Coast',am:1130,genre:'Blues & jazz',songs:tracks.slice(5)}
];
export function stamp(seconds){
  const n=Math.floor(Math.max(0,seconds||0));
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
export function receiverSettings(raw){
  return {
    station:raw?.station===1?1:0,mix:levels(raw?.mix),
    positions:stations.map(({songs},i)=>{
      const value=raw?.positions?.[i];
      const song=songs.find(s=>s.id===value?.id);
      const t=Number.isFinite(value?.time)?value.time:0;
      return {id:(song||songs[0]).id,time:song&&t>0&&t<song.seconds-.1?t:0};
    })
  };
}
export function program(raw){
  const memory=receiverSettings(raw);
  const dial=()=>stations[memory.station];
  const cursor=()=>memory.positions[memory.station];
  const index=()=>dial().songs.findIndex(t=>t.id===cursor().id);
  const track=()=>dial().songs[index()];
  function seek(t){
    cursor().time=Number.isFinite(t)?Math.max(0,Math.min(track().seconds,t)):0;
  }
  function change(number,song){
    if(!Number.isInteger(number)||!stations[number])return;
    memory.station=number;
    if(Number.isInteger(song)&&dial().songs[song]){
      cursor().id=dial().songs[song].id;seek(0);
    }
  }
  function skip(by){
    const total=dial().songs.length;
    change(memory.station,((index()+by)%total+total)%total);
  }
  return {memory,dial,index,track,seek,change,skip,time:()=>cursor().time};
}
