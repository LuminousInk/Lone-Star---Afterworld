import {cuts} from '../../vendor/contacts.mjs';

const expanded=new Map();
export function recording(key){
  if(expanded.has(key))return expanded.get(key);
  const [hz,data]=cuts[key];
  const bytes=atob(data),wave=new Float32Array(bytes.length);
  const scale=Math.log(65)/127;
  for(let i=0;i<wave.length;i++){
    const signed=bytes.charCodeAt(i)<<24>>24;
    wave[i]=Math.sign(signed)*Math.expm1(Math.abs(signed)*scale)/64;
  }
  const result={hz,wave};
  expanded.set(key,result);
  return result;
}
// Resample at the pitch of the object, damp the transients with distance,
// and follow the original acoustic contour instead of hard gating the decay.
export function layer(target,rate,key,t,weight,pitch=1,damping=1,reverse=false){
  const {wave,hz}=recording(key);
  let offset=reverse?wave.length-1:0;
  const step=hz/rate*pitch*(reverse?-1:1);
  let smooth=0;
  for(let j=Math.round(t*rate);j<target.length&&offset>=0&&offset<wave.length;j++,offset+=step){
    const q=Math.floor(offset);
    const sample=wave[q]+((wave[q+1]||0)-wave[q])*(offset-q);
    smooth+=damping*(sample-smooth);
    target[j]+=smooth*weight;
  }
}
