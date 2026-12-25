// Roof and antenna marks in the same local units as the city meshes.
// Project the high points in the live orbit to keep a pin clear of the
// actual silhouette. A generic box would cut across the top of the dome.
const high={
  dallas:[[-.138,.431,-.103],[.043,.396,-.062],[.133,.316,-.117]],
  austin:[[0,.362,0],[.117,.263,-.098]],
  houston:[[-.144,.364,-.081],[.142,.351,-.073],[.053,.439,-.129],[0,.298,.055]],
  stockton:[[-.13,.341,-.028],[.128,.341,-.028]],
  san_antonio:[[-.111,.224,-.103],[.094,.214,-.118],[0,.202,.041]],
  abilene:[[-.032,.253,-.119],[.118,.361,-.078]],
  junction:[[0,.234,.081],[-.155,.292,-.022],[.143,.271,-.078]],
  worth:[[-.081,.206,-.078],[.096,.179,-.111]],
  space:[[.034,.397,-.048],[-.066,.341,-.086]],
  galveston:[[-.131,.146,-.072],[.073,.116,.077]],
  waco:[[-.112,.223,-.065],[.115,.14,-.057]]
};
export function highPoints(id,base,scale=1){
  if(!high[id])return null;
  return high[id].map(([x,y,z])=>{
    const p=base.clone();
    p.x+=x*scale;p.y+=y*scale;p.z+=z*scale;
    return p;
  });
}
export function clearLabel(cam,marks,center,halfHeight){
  if(!marks||cam.distance>5.35)return center;
  let y=center;
  for(const roof of marks){
    const peak=cam.screen(roof);
    if(peak.visible)y=Math.min(y,peak.y-halfHeight-7);
  }
  if(y<64+halfHeight)return center;
  const t=Math.max(0,Math.min(1,(cam.distance-3.48)/1.87));
  return Math.round(y+(center-y)*t*t*(3-2*t));
}
