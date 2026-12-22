import {zzfx} from '../../vendor/zzfx.mjs';
// Playback is opt-in through browser gestures. No sound generator touches simulation RNG.
const patch={
  click:[.24,.06,640,.001,.012,.048,3,1.7,-45],
  select:[.21,.02,368,.001,.023,.053,1,1.8,18],
  caps:[.3,.035,1301,.001,.025,.21,0,1.3,4,0,620,.028],
  alarm:[.21,.01,162,.02,.08,.18,2,1.2,0,0,90,.08,.13,.025,0,.1],
  chime:[.21,0,428,.012,.06,.27,0,1,0,0,217,.09,.14,.03,0,.07],
  march:[.22,.06,104,.005,.07,.18,3,1.5,-1,0,0,0,0,.43]
};
export function sound(id){
  if(!globalThis.AudioContext)return;
  try{zzfx(...(patch[id]||patch.click))}catch{/* Audio may be disabled by a local browser. */}
}
