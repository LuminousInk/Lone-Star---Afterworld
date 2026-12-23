// A photograph is one extra WebGL frame at the current camera and exact pose.
// Reading before the frame returns keeps preserveDrawingBuffer unnecessary.
import * as T from '../../vendor/three.module.min.js';
export function photograph(renderer,lens,draw){
  const ratio=renderer.getPixelRatio(),mapRatio=lens.ratio;
  const {x:w,y:h}=renderer.getSize(new T.Vector2());
  if(!w||!h||renderer.getContext().isContextLost())throw new Error('Renderer is unavailable.');
  const bound=Math.min(2304,renderer.capabilities.maxTextureSize);
  const supersample=Math.min(3.75,bound/Math.max(w,h),Math.sqrt(2700000/(w*h)));
  const scale=Math.min(1600/Math.max(w,h),supersample);
  const card=document.createElement('canvas');
  card.width=Math.max(1,Math.round(w*scale));card.height=Math.max(1,Math.round(h*scale));
  const ctx=card.getContext('2d',{alpha:false});
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  try{
    renderer.setPixelRatio(supersample);lens.resize();draw();
    ctx.drawImage(renderer.domElement,0,0,card.width,card.height);
  }finally{
    renderer.setPixelRatio(ratio);lens.resize(mapRatio);draw();
  }
  return new Promise((resolve,reject)=>card.toBlob(blob=>{
    if(blob)resolve({blob,width:card.width,height:card.height});
    else reject(new Error('Could not encode the photograph.'));
  },'image/jpeg',.921));
}
