// Horizontal offsets along the road, in map units, measured to the right
// in the XZ plane. Keep the actual settlement coordinates. The paired
// approaches split around Hillsboro, then skirt the bins at Waxahachie.
// All turns start and finish tangent to their respective straightaways.
const curves={
  'midland sweetwater':[[.365,-.083]],
  'el_paso alpine':[[.53,-.108],[.847,-.098]],
  'stockton junction':[[.298,-.032],[.516,-.128],[.748,.126]],
  'dallas carthage':[[.58,.074]],
  'waco worth':[[.378,.043]],
  'waco dallas':[[.342,-.054],[.715,.134]],
  'austin waco':[[.614,-.143]],
  'junction san_antonio':[[.45,-.048]],
  'sam austin':[[.45,.094]],
  'houston beaumont':[[.545,-.03]],
  'pecos odessa':[[.42,-.098]],
  'laredo san_antonio':[[.506,-.029]]
};
function easing(points,t){
  let start=0,initial=0;
  for(let i=0;i<=points.length;i++){
    const end=points[i]?.[0]??1,target=points[i]?.[1]??0;
    if(t<=end){
      const x=(t-start)/(end-start);
      return initial+(target-initial)*x*x*(3-2*x);
    }
    start=end;initial=target;
  }
  return 0;
}
export function centerLine(a,b,start,end,t){
  if(t<=0)return start;
  if(t>=1)return end;
  const dx=end[0]-start[0],dz=end[1]-start[1],l=Math.hypot(dx,dz);
  const run=curves[a+' '+b],reverse=curves[b+' '+a];
  const lateral=run?easing(run,t):reverse?-easing(reverse,1-t):0;
  return [start[0]+t*dx+lateral*dz/l,start[1]+t*dz-lateral*dx/l];
}

// Transform distances along and across the straight survey to a station
// on the actual road, with the correct local normal for wrecks and poles.
export function highwaySurvey(names){
  return function at(start,end,along,across=0){
    const a=names.get(start),b=names.get(end);
    const length=Math.hypot(end[0]-start[0],end[1]-start[1]);
    const t=Math.max(0,Math.min(1,along/length));
    const [x,z]=centerLine(a,b,start,end,t);
    const left=centerLine(a,b,start,end,t-.001);
    const right=centerLine(a,b,start,end,t+.001);
    const angle=Math.atan2(right[0]-left[0],right[1]-left[1]);
    return [x+across*Math.cos(angle),z-across*Math.sin(angle),angle];
  };
}
