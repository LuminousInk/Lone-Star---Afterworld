// Samples belong to the color and depth attachments and multiply their
// memory footprint. At high pixel density, prefer the native resolution.
// Use a stable input ratio to avoid reallocating while the camera moves.
export function surfaceSamples({width,height,native,mode,software,limit}){
  if(!limit||mode==='battery')return 0;
  if(mode!=='full'&&(software||native>1.25))return 0;
  if(width*height*native*native>2100000)return 0;
  return Math.min(4,limit);
}

// Fit movement to the device while retaining the full geometry and full
// resolution for still frames. Ignore long pauses and never interpret
// reduced-motion or battery frame limits as a slow GPU.
export function resolution(software){
  let cost=0,count=0;
  function choose({width,height,ratio,elapsed,mode,moving,measure}){
    const native=software?1:Math.min(1.6,ratio);
    if(mode==='full')return native;
    if(mode==='battery'){
      const cap=Math.min(1,native,Math.sqrt(1048576/(width*height)));
      return moving?cap*.7:cap;
    }
    if(!software&&measure&&elapsed>0&&elapsed<2000){
      const ms=Math.min(130,elapsed);
      cost=count?.78*cost+.22*ms:ms;
      count=Math.min(16,count+1);
    }
    if(!moving)return native;
    // A small number of discrete ratios avoids resizing every frame.
    // Hardware estimates are collected at full resolution only.
    if(software)return native*(width*height>480000?.5:.7);
    if(count<4||cost<28)return native;
    return native*(cost<48?.8:cost<85?.69:.58);
  }
  return choose;
}
