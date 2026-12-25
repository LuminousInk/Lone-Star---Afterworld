// A periodic relief channel for buried, chipped and delaminated pavement.
// The other three channels are the existing seamless terrain noise. Sharing
// that allocation keeps the WebGL2 fragment sampler count within its floor.
export function spalling(raw,n,seed=71338){
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const {max,min,abs,cos,sin,PI}=Math,tau=PI*2;
  const idx=(i,j)=>(((i+n)%n)+(j+n)%n*n)*4+3;
  for(let i=3;i<raw.length;i+=4)raw[i]=128;
  function mark(i,d){
    if(d>2.8)return;
    if(d<.63)raw[i]=min(raw[i],max(0,23+d*44));
    else if(raw[i]>=128)raw[i]=max(raw[i],128+max(0,1-abs(d-1.46)*.838)*112);
  }
  function fault(x,y,angle,length,size,generation){
    let dir=angle;
    let d=0;
    while(d<length){
      const arc=(5+rand()*7)*size,facing=dir+.927*(rand()-.5);
      const dx=cos(facing),dy=sin(facing);
      const r=size*(.83+rand()*.526)*(.14+.86*(1-d/length));
      for(let j=0;j<arc;j++){
        const u=x+dx*j,v=y+dy*j;
        for(let row=Math.floor(v-4);row<=v+4;row++)for(let col=Math.floor(u-4);col<=u+4;col++){
          const i=idx(col,row);
          const cut=Math.sqrt((col-u)**2+(row-v)**2)-r+raw[i-3]*.00267;
          mark(i,cut);
        }
      }
      d+=arc;x+=arc*dx;y+=arc*dy;
      if(generation&&rand()<.152)fault(x,y,dir+(rand()<.5?-1:1)*(.49+rand()*.975),
        min(47,length*.398)*(.47+.694*rand()),r*.44+.21,generation-1);
      dir+=.718*(rand()-.5);
    }
  }
  for(let i=0;i<27;i++){
    const x=rand()*n,y=rand()*n;
    fault(x,y,tau*rand(),83+rand()*142,.92+rand()*1.851,1);
  }
  for(let m=0;m<74;m++){
    const x=rand()*n,y=rand()*n,theta=rand()*tau,r=3+rand()**3*21;
    const a=.57+rand()*.591;
    for(let j=Math.floor(y-r*1.6-5);j<y+r*1.6+5;j++)for(let k=Math.floor(x-r*1.6-5);k<x+r*1.6+5;k++){
      const i=idx(k,j),u=(k-x)*cos(theta)+(j-y)*sin(theta),v=((k-x)*sin(theta)-(j-y)*cos(theta))*a;
      const b=Math.atan2(u,v)*3.0;
      const dist=Math.sqrt(u*u+v*v);
      const delta=dist-r*(.985+sin(b)*.159+.068*cos(2*b))+(raw[i-2]-128)*.023;
      if(delta<-2.6)raw[i]=min(raw[i],37+.207*raw[i-3]);
      else mark(i,delta);
    }
  }
  return raw;
}

// Sort by the endpoints, so reversing a road in the gazetteer does not
// move its scars or consume any of the traffic or campaign random streams.
export function damagedRoutes(routes,free,station){
  const cuts=new Map();
  for(const [one,two] of routes){
    const [a,b]=one[0]>two[0]||one[0]===two[0]&&one[1]>two[1]?[two,one]:[one,two];
    const key=routeKey(a,b);
    if(cuts.has(key))continue;
    const x=b[0]-a[0],z=b[1]-a[1],len=Math.hypot(x,z);
    if(len<.395)continue;
    let seed=Math.floor(len*67945)^(Math.floor(a[0]*117147)+Math.floor(b[1]*341315));
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const stamps=[];
    for(let t=.26+rand()*.069;t<len-.21;t+=.096+rand()*.147){
      const across=(rand()<.5?-1:1)*(.014+rand()*.035);
      const r=.012+.029*rand()**1.41;
      const [cx,cz,angle]=station?station(a,b,t,across):
        [a[0]+(x*t+z*across)/len,a[1]+(z*t-x*across)/len,Math.atan2(x,z)];
      if(!free(cx,cz))continue;
      stamps.push({x:cx,z:cz,r,angle,across,seed});
    }
    cuts.set(key,stamps);
  }
  return cuts;
}
export const routeKey=(a,b)=>[a.join('/'),b.join('/')].sort().join(':');

// Write the soot and exposed substrate to the unused district alpha plane.
// Use raw bytes rather than a canvas round trip. Premultiplication would
// change the low bits of the region IDs carried in red.
export function weatherField(data,n,span,stamps){
  const pixel=n/span;
  for(const {x,z,r,depth=1} of stamps){
    const rad=r*pixel*1.48,px=(x/span+.5)*n,pz=(z/span+.5)*n;
    for(let i=Math.max(0,Math.floor(pz-rad));i<Math.min(n,pz+rad);i++)
      for(let j=Math.max(0,Math.floor(px-rad));j<Math.min(n,px+rad);j++){
        const d=((j+.5-px)**2+(i+.5-pz)**2)/(rad*rad);
        if(d>=1)continue;
        const k=(i*n+j)*4+3;
        data[k]=Math.max(data[k],Math.min(255,(1-d)*(1-d*.71)*depth*298));
      }
  }
}
