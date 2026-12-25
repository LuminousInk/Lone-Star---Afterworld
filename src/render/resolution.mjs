// Firefox exposes the adapter via RENDERER and deprecates the old debug
// extension. ANGLE on Chromium and WebKit first reports a generic renderer.
// Respect a hidden adapter. The frame-time estimator works without a name.
export function graphicsDevice(gl){
  let adapter=gl.getParameter(gl.RENDERER);
  if(adapter==='WebKit WebGL'||adapter==='WebKit WebGL2'){
    const debug=gl.getExtension('WEBGL_debug_renderer_info');
    if(debug)adapter=gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  }
  return {adapter:adapter||'unknown',software:/swiftshader|llvmpipe|softpipe|software/i.test(adapter)};
}

// Samples belong to the color and depth attachments and multiply their
// memory footprint. At high pixel density, prefer the native resolution.
// Use a stable input ratio to avoid reallocating while the camera moves.
export function surfaceSamples({width,height,native,mode,software,limit}){
  if(!limit||mode==='battery')return 0;
  if(mode!=='full'&&(software||native>1.25))return 0;
  if(width*height*native*native>2100000)return 0;
  return Math.min(4,limit);
}

// The browser presents a constant-size surface as the camera moves. This
// also bounds the final upsampling pass on large battery-powered displays.
export function displayRatio({width,height,ratio,mode},software){
  const native=software?1:Math.min(1.6,ratio);
  return mode==='battery'?Math.min(1,native,Math.sqrt(1048576/(width*height))):native;
}

// Fit movement to the device while retaining the full geometry and full
// resolution for still frames. Ignore long pauses and never interpret
// reduced-motion or battery frame limits as a slow GPU.
export function resolution(software){
  // Only full-size stable frames are comparable. A median window rejects
  // one-off stalls, with separate entry and recovery thresholds per tier.
  let tier=0,view='';
  const samples=[];
  const downs=[28,48,85],ups=[23,40,72],ratios=[1,.8,.69,.58];
  function choose({width,height,ratio,elapsed,mode,moving,measure}){
    const native=displayRatio({width,height,ratio,mode},software);
    const key=width+'x'+height+'/'+native+'/'+mode;
    if(key!==view){samples.length=0;tier=0;view=key}
    if(mode==='full')return native;
    if(mode==='battery')return moving?native*.7:native;
    if(!software&&!moving&&measure&&elapsed>0&&elapsed<250){
      samples.push(elapsed);
      if(samples.length===6){
        samples.sort((a,b)=>a-b);
        const median=.5*(samples[2]+samples[3]);
        if(tier<3&&median>downs[tier])tier++;
        else if(tier>0&&median<ups[tier-1])tier--;
        samples.length=0;
      }
    }
    if(!moving)return native;
    if(software)return native*(width*height>480000?.5:.7);
    return native*ratios[tier];
  }
  return choose;
}
