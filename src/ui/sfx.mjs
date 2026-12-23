import {zzfx} from '../../vendor/zzfx.mjs';
// Playback is opt-in through browser gestures. No sound generator touches simulation RNG.
// The first transient is the key stem. A short, softer resonance is
// the return spring, or the relay closing when a campaign starts.
// Use the delay in ZzFX itself so nothing keeps running when muted.
const patch={
  key:[.25,.04,146,.0006,.009,.049,3,1.8,-9,0,-29,.013,0,.14,0,0,.021,.73,.003],
  latch:[.32,.03,114,.001,.012,.086,2,1.5,-3,0,85,.013,0,.26,0,.02,.042,.84,.006],
  relay:[.145,.01,174,.008,.029,.132,3,1.8,-.73,-.02,-54,.055,.017,.33,0,.045,0,.52],
  pin:[.21,.013,639,.0005,.002,.031,3,1.8,-40,0,0,0,0,.08],
  stop:[.29,.035,88,.0008,.015,.06,3,2.1,-4,0,63,.022,0,.22,0,.02,.012,.82,.003],
  click:[.24,.06,640,.001,.012,.048,3,1.7,-45],
  select:[.21,.02,368,.001,.023,.053,1,1.8,18],
  caps:[.3,.035,1301,.001,.025,.21,0,1.3,4,0,620,.028],
  alarm:[.21,.01,162,.02,.08,.18,2,1.2,0,0,90,.08,.13,.025,0,.1],
  chime:[.21,0,428,.012,.06,.27,0,1,0,0,217,.09,.14,.03,0,.07],
  march:[.22,.06,104,.005,.07,.18,3,1.5,-1,0,0,0,0,.43]
};
export function switchSound(button){
  const {do:action='',speed}=button.dataset;
  if(speed!=null)return speed==='0'?'stop':'start';
  if(['begin','continue','learn','resumeMoment'].includes(action)
    ||/^(?:select|load|play):/.test(action))return 'engage';
  if(['nations','load'].includes(action))return 'latch';
  if(['roll','pace','day'].includes(action))return 'pin';
  if(['crt','pauseOrder','audio'].includes(action))return 'stop';
  if(button.matches('button.btn,button.square,button[aria-pressed],.console-keys button,.hud-top button,.hud-bottom button'))return 'key';
  return 'click';
}
export function sound(id){
  if(!globalThis.AudioContext)return;
  try{
    if(id==='engage'||id==='start'){
      zzfx(...patch.relay);
      zzfx(...(id==='engage'?patch.latch:patch.key));
    }else zzfx(...(patch[id]||patch.click));
  }catch{/* Audio may be disabled by a local browser. */}
}
