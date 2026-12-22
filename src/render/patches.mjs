// Both surfaces share the same local space as the camera's world. Split
// regular DEMs into conservative bounds once, then upload only their visible
// indices. Keep the original triangle order for overlapping layers of dust.
// No new draw calls, seams, lower-detail vertices or duplicated normals.
import {Box3,Vector3,Matrix4,Frustum,DynamicDrawUsage} from '../../vendor/three.module.min.js';

export function clipGrid(geometry,segments,rise=0,tile=12){
  const index=geometry.getIndex(),p=geometry.getAttribute('position');
  const source=index.array.slice(),width=segments+1,across=Math.ceil(segments/tile);
  const grid=[],spans=[],point=new Vector3();
  const view=new Frustum(),matrix=new Matrix4(),last=new Matrix4();
  index.setUsage(DynamicDrawUsage);
  let previous=null;
  for(let i=0;i<source.length;i+=3){
    // Either diagonal or winding works. Shoreline cells can have one
    // triangle missing after the coastline mask.
    const a=source[i],b=source[i+1],c=source[i+2];
    const x=Math.min(a%width,b%width,c%width);
    const z=Math.floor(Math.min(a,b,c)/width);
    const key=Math.floor(x/tile)+across*Math.floor(z/tile);
    const item=grid[key]??={bounds:new Box3(),visible:true};
    if(previous!==item){
      spans.push({item,start:i});
      previous=item;
    }
    for(let j=i;j<i+3;j++)item.bounds.expandByPoint(point.fromBufferAttribute(p,source[j]));
  }
  const patches=grid.filter(Boolean);
  for(const {bounds} of patches){
    bounds.max.y+=Math.max(0,rise);
    bounds.min.y+=Math.min(0,rise);
    bounds.expandByScalar(.0003);
  }
  geometry.setDrawRange(0,source.length);
  let initialized=false;
  function update(camera,vertical=0){
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if(vertical!==0){
      // Apply the same vertical translation as the distant land shader.
      const m=matrix.elements;
      for(let i=0;i<4;i++)m[i+12]+=m[i+4]*vertical;
    }
    if(initialized&&last.equals(matrix))return;
    initialized=true;last.copy(matrix);
    view.setFromProjectionMatrix(matrix);
    let changed=false;
    for(const p of patches){
      const visible=view.intersectsBox(p.bounds);
      if(p.visible!==visible){p.visible=visible;changed=true}
    }
    if(!changed)return;
    // Consecutive visible row spans may be copied in a single operation.
    let n=0,from=-1;
    for(const {item,start} of spans){
      if(item.visible){
        if(from===-1)from=start;
      }else if(from!==-1){
        index.array.set(source.subarray(from,start),n);
        n+=start-from;from=-1;
      }
    }
    if(from!==-1){
      index.array.set(source.subarray(from),n);
      n+=source.length-from;
    }
    geometry.setDrawRange(0,n);
    index.clearUpdateRanges();
    if(n){index.addUpdateRange(0,n);index.needsUpdate=true}
  }
  return update;
}
