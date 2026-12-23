// A band camps outside the walls. A straight tween from the last road
// marker to the cot can go through the middle of a rail yard. Route only
// the drawing, on changes of destination, around the visible footprints.
// No peeking into the fog, no changes to simulation time or travel costs.
export const perimeter=(kind,scale)=>({settlement:.203,ruin:.164,field:.127,vault:.171,camp:.139}[kind]??.163)*scale+.066;
const sq=(a,b)=>a*a+b*b;
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
function gap2(a,b,p){
  const dx=b.x-a.x,dz=b.z-a.z;
  const k=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(sq(dx,dz)||1)));
  return sq(a.x+k*dx-p.x,a.z+k*dz-p.z);
}
const clear=(a,b,walls)=>walls.every(p=>gap2(a,b,p)>=p.r*p.r-1e-10);
export function stopOutside(to,walls,onLand){
  const dry=p=>!onLand||onLand(p.x,p.z);
  if(clear(to,to,walls)&&dry(to))return to;
  const near=walls.filter(p=>distance(to,p)<p.r+.52);
  let best=.52,choice=to;
  for(const p of near){
    const yaw=Math.atan2(to.x-p.x,to.z-p.z),r=p.r+.003;
    // Choose the nearest free edge, including narrow gaps between sites.
    for(let n=0;n<48;n++){
      const a=yaw+(n%2?1:-1)*Math.ceil(n/2)*Math.PI/24;
      const q={x:p.x+r*Math.sin(a),z:p.z+r*Math.cos(a)};
      const d=distance(q,to);
      if(d>=best)continue;
      if(clear(q,q,near)&&dry(q)){best=d;choice=q}
    }
  }
  return choice;
}
function connections(start,goal,walls,land){
  // Tangent clearance for each edge of a circumscribed 16-gon.
  const sides=16,expand=1/Math.cos(Math.PI/sides);
  const nodes=[start,goal];
  // At a bay or peninsula the shortest walk can include a headland
  // beyond the walls. Sample wider arcs only when water blocks the path.
  for(const p of walls)for(const outside of land?[0,.14,.29]:[0]){
    const r=p.r*expand+.004+outside;
    for(let i=0;i<sides;i++){
      const a=i*Math.PI*2/sides;
      const q={x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r};
      if(clear(q,q,walls)&&(!land||land(q.x,q.z)))nodes.push(q);
    }
  }
  const cost=nodes.map(()=>Infinity),from=new Int16Array(nodes.length);
  const open=new Set([0]),done=new Set(),h=nodes.map(n=>distance(n,goal));
  cost[0]=0;
  while(open.size){
    let at=-1;
    for(const i of open)if(at<0||cost[i]+h[i]<cost[at]+h[at])at=i;
    if(at===1){
      const way=[goal];
      while(at!==0){at=from[at];way.push(nodes[at])}
      return way.reverse();
    }
    open.delete(at);done.add(at);
    for(let j=1;j<nodes.length;j++){
      if(done.has(j))continue;
      const d=cost[at]+distance(nodes[at],nodes[j]);
      if(d>=cost[j]||!clear(nodes[at],nodes[j],walls))continue;
      if(land&&!overLand(nodes[at],nodes[j],land))continue;
      cost[j]=d;from[j]=at;open.add(j);
    }
  }
  return null;
}
function overLand(a,b,land){
  const n=Math.ceil(distance(a,b)/.028);
  for(let i=1;i<n;i++){
    const p=mix(a,b,i/n);
    if(!land(p.x,p.z))return false;
  }
  return true;
}
function soften(way,walls,land){
  const curve=[way[0]];
  for(let i=1;i<way.length-1;i++){
    const b=way[i],a=mix(b,way[i-1],.28),c=mix(b,way[i+1],.28);
    const arc=[a];
    for(let n=1;n<=4;n++){
      const t=n/4;
      arc.push(mix(mix(a,b,t),mix(b,c,t),t));
    }
    if(arc.slice(1).every((p,j)=>clear(arc[j],p,walls)&&(!land||land(p.x,p.z))))curve.push(...arc);
    else curve.push(b);
  }
  curve.push(way.at(-1));return curve;
}
export function detour(from,to,blocks,onLand){
  if(distance(from,to)<.0001)return null;
  const coast=onLand&&(!overLand(from,to,onLand)||!onLand(to.x,to.z));
  if(!coast&&clear(from,to,blocks))return null;
  const start={x:from.x,z:from.z},goal={x:to.x,z:to.z};
  const local=blocks.filter(p=>gap2(start,goal,p)<(p.r+.61)**2);
  // If buildings have just appeared under a moving band, let it leave
  // that spot. A tight gap may need some of the camera margin back.
  for(const trim of [0,.025,.049]){
    const walls=local.map(p=>({...p,r:Math.min(p.r-trim,distance(start,p),distance(goal,p))}));
    let way=connections(start,goal,walls);
    if(!way)continue;
    let land=null;
    if(onLand&&(coast||way.some((p,i)=>!onLand(p.x,p.z)||i&&!overLand(way[i-1],p,onLand)))){
      land=onLand;
      way=connections(start,goal,walls,land);
      if(!way)continue;
    }
    const path=soften(way,walls,land);
    let total=0;
    for(let i=0;i<path.length;i++){
      if(i)total+=distance(path[i-1],path[i]);
      path[i].at=total;
    }
    return {path,total,left:total};
  }
  return null;
}
export function forward(position,walk,decay){
  walk.left*=decay;
  const target=walk.total-walk.left,path=walk.path;
  let i=1;
  while(i<path.length-1&&target>path[i].at)i++;
  const a=path[i-1],b=path[i],t=(target-a.at)/(b.at-a.at||1);
  position.x=a.x+(b.x-a.x)*t;
  position.z=a.z+(b.z-a.z)*t;
}
