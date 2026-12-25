// Camera presets are browser preferences. Only copy the fields needed to
// reconstruct an orbit. Never deserialize scene objects or a simulation here.
export const skies=['','Clear','Drought','Rad-storm'];
export function validView(v){
  const inRange=(x,n)=>Number.isFinite(x)&&Math.abs(x)<=n;
  return !!v&&typeof v.label==='string'&&v.label.length<=52&&
    inRange(v.x,5.7)&&inRange(v.z,5.7)&&inRange(v.rise,.41)&&
    inRange(v.yaw,Math.PI+.001)&&inRange(v.tilt,73)&&v.tilt>=1.5&&
    inRange(v.zoom,52)&&v.zoom>=.064&&typeof v.band==='string'&&v.band.length<=64&&
    ['sunset','noon','moon'].includes(v.light)&&skies.includes(v.sky);
}
