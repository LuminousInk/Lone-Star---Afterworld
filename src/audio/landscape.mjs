import {noiseSource,rate} from './foley.mjs';
import {recording} from './layers.mjs';

// Read only public conditions. An unknown province cannot reveal a workshop,
// a river, or another settlement by sound before a band has explored it.
export function landscape(region,weather,activity=1){
  const storm=weather==='Rad-storm',dry=weather==='Drought';
  const wet=region?.site==='coast'||!!region?.river;
  return {
    air:(storm?.55:dry?.32:.223)*activity,
    wires:(storm?.255:region?.node?.068:.035)*activity,
    wash:(wet&&!dry?.16:.034)*activity,
    dust:(dry?.183:storm?.31:.092)*activity
  };
}

// Each texture has a different, prime-spaced period. Neither the slow gusts
// nor the three shorter layers repeat on a shared beat.
const periods={air:11.741,wires:13.183,wash:7.293,dust:8.837};
export function bed(name,side){
  const duration=periods[name],size=Math.round(duration*rate);
  const y=new Float32Array(size);
  const tau=Math.PI*2;
  const random=noiseSource(124+Math.round(duration*831)+side*7037);
  const gust=recording('wind').wave;
  let low=0,mid=0,high=0,ticks=0;
  // With no underlying note the ambience leaves room for music and alarms.
  for(let i=0;i<size;i++){
    const t=i/size,n=random();
    low+=.015*(n-low);mid+=.14*(n-mid);high+=.55*(n-high);
    const slow=Math.sin(tau*t*2+side)*.15+.68;
    switch(name){
      case 'air':{
        const f=((t+side*.39)%1)*(gust.length-1),k=f|0;
        const v=gust[k]+(gust[k+1]-gust[k])*(f-k);
        y[i]=.176*slow*v+.55*low+.043*(mid-low);break;
      }
      case 'wash':{
        const crest=Math.max(0,Math.sin(tau*t*3+.25*side)+.04);
        y[i]=(.074*(high-mid)+.264*mid)*(.53+crest);break;
      }
      case 'dust':
        if(n>.99971)ticks=random()*.22;
        y[i]=(.185*(high-mid)+.228*(mid-low))*slow+ticks*high;
        ticks*=.974;break;
      case 'wires':{
        if(n>.9989)ticks=random()*.61;
        ticks*=.973;
        const hum=Math.sin(tau*t*792)*.072+Math.sin(tau*t*1583)*.049;
        y[i]=ticks*(high-low)+hum*slow+.224*low;break;
      }
    }
  }
  // Short crossfade at the seam without summing correlated stereo tails.
  const join=Math.round(rate*.36);
  for(let j=0;j<join;j++){
    const weight=.5-.5*Math.cos(Math.PI*j/join);
    y[j]=y[j]*weight+y[size-join+j]*(1-weight);
  }
  return y.subarray(0,size-join);
}
