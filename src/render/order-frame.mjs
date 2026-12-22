// Pick the largest clear patch of the board around an open drawer.
// Measure the actual panel so this works with large fonts and safe areas.
export function clearBoard(width,height,drawer,top,bottom){
  const above={left:0,top,right:width,bottom:Math.min(drawer.top,bottom)};
  const left={left:0,top,right:drawer.left,bottom};
  const right={left:drawer.right,top,right:width,bottom};
  const area=r=>Math.max(0,r.right-r.left)*Math.max(0,r.bottom-r.top);
  return [above,left,right].reduce((a,b)=>area(a)>area(b)?a:b);
}

// Translate the focus on the terrain plane using projected error. An
// off-centre route needs more space than the same route in a centred view.
// Preserve heading. Reframe only on a new destination or viewport change.
export function orderFrame({width,height,box,yaw,fov,ground,from,to}){
  const w=box.right-box.left,h=box.bottom-box.top;
  if(w<116||h<74)return null;
  const tilt=54,angle=tilt*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
  const focal=height/(2*Math.tan(fov*Math.PI/360)),u=Math.cos(yaw),v=Math.sin(yaw);
  const centreX=box.left+w/2,centreY=box.top+h/2;
  const insetX=Math.min(75,w*.31),insetY=Math.min(54,h*.34);
  // Try to include both towns. If the origin is too far away, prioritise
  // the destination instead of zooming out beyond the useful map scale.
  for(const ends of [[to,from],[to]]){
    // Near the rim the centre of a narrow landscape window can lie
    // beyond the map's pan limit. Move closer for that endpoint alone.
    const scales=ends.length===2?[4.25,4.85,5.5,6.3,7.2,8.2,9.35,10.65]:[4.25,3.45,2.75,2.1,1.65,1.23];
    for(const distance of scales){
      let x=to.x,z=to.z;
      for(let attempt=0;attempt<7;attempt++){
        const y=ground(x,z)*Math.min(1,6/distance);
        let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
        for(const p of ends){
          const dx=u*(p.x-x)-v*(p.z-z),dz=v*(p.x-x)+u*(p.z-z),dy=p.y-y;
          const scale=focal/Math.max(.5,distance-c*dz-s*dy);
          const px=width/2+dx*scale,py=height/2+(s*dz-c*dy)*scale;
          minX=Math.min(minX,px);maxX=Math.max(maxX,px);
          minY=Math.min(minY,py);maxY=Math.max(maxY,py);
        }
        const midY=(minY+maxY)*.5;
        const errorX=(minX+maxX)*.5-centreX,errorY=midY-centreY;
        const fits=minX>box.left+insetX&&maxX<box.right-insetX&&minY>box.top+insetY&&maxY<box.bottom-insetY;
        if(fits&&(attempt>=3||Math.abs(errorX)+Math.abs(errorY)<4))return {x,z,distance,tilt};
        const span=distance/focal;
        const dx=errorX*span,dz=errorY*span/Math.max(.47,s+c*(midY-height/2)/focal);
        x=Math.max(-5.68,Math.min(5.68,x+dx*u+dz*v));
        z=Math.max(-5.55,Math.min(5.55,z-dx*v+dz*u));
      }
    }
  }
  return null;
}
