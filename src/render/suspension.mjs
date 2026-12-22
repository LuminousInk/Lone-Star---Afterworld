// The visual ground consists of triangles, not bilinear DEM patches. Each
// grid cell has the same bottom-left to top-right split as PlaneGeometry.
export function heightSampler(span,segments,sample){
  const size=segments+1,step=span/segments;
  const field=new Float32Array(size*size);
  for(let i=0;i<field.length;i++){
    const x=Math.fround((i%size)*step-span/2),z=Math.fround(Math.floor(i/size)*step-span/2);
    field[i]=sample(x,z);
  }
  const grid=v=>Math.min(segments-1e-6,Math.max(0,(v+span/2)/step));
  return (x,z)=>{
    const a=grid(x),b=grid(z),i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,k=i+size*j;
    return u+v<=1?field[k]*(1-u-v)+field[k+1]*u+field[k+size]*v:
      field[k+size+1]*(u+v-1)+field[k+1]*(1-v)+field[k+size]*(1-u);
  };
}

const track=.045,radius=.024;
const limit=(value,range)=>Math.min(range,Math.max(-range,value));
// The cab follows a plane fitted to all six contact points. Each live axle
// can then heave and roll to follow the local surface independently. Spin
// about local X is driven by longitudinal displacement, even in reverse.
export function suspend(g,ground,dx,dz){
  const {x,z}=g.position,axles=g.userData.axles;
  const vx=Math.sin(g.rotation.y),vz=Math.cos(g.rotation.y),scale=g.scale.x;
  const spin=(dx*vx+dz*vz)/(radius*scale),half=track*scale;
  let mean=0,offset=0,span=0,rise=0,bank=0;
  for(const wheel of axles){
    const d=wheel.position.z*scale;
    const a=x+d*vx,b=z+d*vz;
    const l=ground(a-vz*half,b+vx*half),r=ground(a+vz*half,b-vx*half);
    const h=(l+r)/2;
    mean+=h;offset+=d;span+=d*d;rise+=d*h;bank+=r-l;
  }
  mean/=axles.length;
  const grade=limit((rise-offset*mean)/(span-offset*offset/axles.length),.6);
  const pitch=-Math.atan(grade),cp=Math.cos(pitch);
  const roll=Math.atan(limit(bank/(2*half*axles.length),.55)*cp);
  g.rotation.set(pitch,g.rotation.y,roll,'YXZ');
  g.position.y=mean-grade*offset/axles.length;
  g.updateMatrix();
  const m=g.matrix.elements;
  let clearance=0;
  for(const axle of axles){
    let elevation=radius,rollOffset=0;
    const d=axle.position.z;
    for(let i=0;i<4;i++){
      const c=track*Math.cos(rollOffset),s=track*Math.sin(rollOffset);
      const u=x+m[4]*elevation+m[8]*d,v=z+m[6]*elevation+m[10]*d;
      const y=g.position.y+m[5]*elevation+m[9]*d;
      const w=m[0]*c+m[4]*s,h=m[1]*c+m[5]*s,t=m[2]*c+m[6]*s;
      const left=ground(u-w,v-t)+radius*scale-(y-h);
      const right=ground(u+w,v+t)+radius*scale-(y+h);
      if(i===3||Math.max(Math.abs(left),Math.abs(right))<.00001){
        clearance=Math.max(clearance,Math.abs(left),Math.abs(right));break;
      }
      elevation=radius+limit(elevation-radius+(left+right)*.5/m[5],.012);
      rollOffset=limit(rollOffset+(right-left)/(2*(m[5]*c-m[1]*s)),.36);
    }
    axle.position.y=elevation;
    axle.rotation.set(axle.rotation.x+spin,0,rollOffset,'ZXY');
  }
  return clearance;
}
