// The ruins describe the old city grid. Their distribution never consults
// the campaign, including what sites have been discovered or who owns them.
// Size, street bearing, industrial fraction, tallest surviving floors.
export const footprints={
  dallas:[.908,-.177,.205,15],houston:[1.013,.268,.281,17],
  san_antonio:[.805,.085,.21,11],austin:[.823,-.214,.177,11],
  worth:[.652,.231,.337,11],el_paso:[.766,.294,.218,10],
  corpus:[.692,-.155,.451,9],waco:[.593,.514,.271,8],
  lubbock:[.678,.012,.21,8],amarillo:[.588,-.02,.295,8],
  abilene:[.561,.223,.318,7],beaumont:[.61,-.388,.64,7],
  laredo:[.552,.077,.286,8],odessa:[.569,-.071,.554,6],
  midland:[.481,.141,.521,9],wichita:[.509,.259,.42,6],
  galveston:[.559,-.47,.372,7],brownsville:[.564,.26,.411,6],
  mcallen:[.448,-.123,.222,6],denton:[.454,.109,.207,7],
  victoria:[.469,-.09,.298,7],tyler:[.519,.11,.183,6],
  san_angelo:[.521,.201,.274,6],stockton:[.498,.055,.537,5]
};
function seedFor(name){
  let v=651922;
  for(const c of name)v=Math.imul(v^c.charCodeAt(0),16777619);
  return v>>>0;
}
export function stream(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
const {sin,cos,hypot,abs,PI}=Math;
// A strip of shoreline may be narrower than one old lot. Sample the
// oriented edges as well as the corners so a long wall cannot bridge an
// inlet. Provide extra clearance for the stair landing and foundation.
export function holdsFoundation({x,z,width,depth,theta},dry){
  const a=width*.5+.005,b=depth*.5+.005,cs=cos(theta),sn=sin(theta);
  if(!dry(x,z))return false;
  for(let i=-4;i<=4;i++)for(const s of [-1,1]){
    const u=s*a,v=b*i*.25;
    if(!dry(x+u*cs+v*sn,z+v*cs-u*sn))return false;
    if(Math.abs(i)===4)continue;
    const p=a*i*.25,q=s*b;
    if(!dry(x+p*cs+q*sn,z+q*cs-p*sn))return false;
  }
  return true;
}
export function planRuins(centers,free,elevation,dry=null){
  const districts=[],stamps=[];
  const cells=new Map();
  const cell=(x,z)=>Math.floor((x+7)*4)+Math.floor((z+7)*4)*64;
  function occupied(x,z,r=0){
    const list=cells.get(cell(x,z));
    if(!list)return false;
    for(const b of list){
      const dx=x-b.x,dz=z-b.z;
      if(dx*dx+dz*dz<(b.r+r)**2)return true;
    }
    return false;
  }
  function claim(b){
    for(const u of [-.25,0,.25])for(const v of [-.25,0,.25]){
      const key=cell(b.x+u,b.z+v);
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push(b);
    }
  }
  for(const [id,[reach,grid,mills,top]] of Object.entries(footprints)){
    const [x0,z0]=centers[id];
    const n=Math.ceil(reach/.132),blocks=[];
    const rand=stream(seedFor(id));
    const cs=cos(grid),sn=sin(grid);
    // Clear the centre and the approach to the gate. The breach at the
    // back is deep enough to reveal the far end of a ruined boulevard.
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
      const u=i*.142+.039,v=j*.132-.046;
      const dx=u*cs+v*sn,dz=v*cs-u*sn;
      const x=x0+dx,z=z0+dz,dist=hypot(dx,dz),range=dist/reach;
      if(range>1||dist<.253)continue;
      if(dz>0&&abs(dx)<.09+dz*.769&&dz<.768)continue;
      const chance=range>.8?.79:range<.495?.978:.916;
      if(rand()>chance)continue;
      const estate=rand();
      const width=.062+.037*rand(),depth=.048+.038*rand();
      const r=hypot(width,depth)*.49;
      if(occupied(x,z,r+.013)||!free(x,z,r))continue;
      const mid=elevation(x,z);
      let low=mid,high=mid;
      for(const s of [-1,1])for(const t of [-1,1]){
        const d=elevation(x+s*width*.5,z+t*depth*.5);
        low=Math.min(low,d);high=Math.max(high,d);
      }
      if(high-low>.06)continue;
      const height=top*(1.024+rand()*.318)*(1-.437*range);
      const side=dz>.078&&abs(dx)<.457;
      const scarce=side||dz>.272||Math.abs(dx)<.142&&dz>-.25||high-low>.031;
      let floors=Math.min(scarce?3:top,2+Math.floor(rand()**1.09*height));
      if(id==='dallas'&&dx<.08&&dz<-.3&&dz>-.569)floors=Math.max(8,floors);
      const use=estate<mills?'mill':estate<.531?'shell':estate<.767?'hotel':'frame';
      let kind=(side&&rand()<.74||high-low>.04||rand()<.091)?'lot':use;
      // Keep the portion of the Dallas skyline beside Reunion Tower.
      if(id==='dallas'&&dz<-.211&&Math.abs(dx)<.39&&kind==='mill')kind='hotel';
      const theta=grid+(rand()<.417?PI:0)+rand()*.035-.018;
      const b={kind,x,z,base:mid,floors,theta,width,depth,r,seed:Math.floor(rand()*0xffffffff)};
      const stamp={x,z,r:r*(1.26+.41*rand()),depth:.203+rand()*.156};
      if(dry&&!holdsFoundation(b,dry))continue;
      blocks.push(b);claim(b);stamps.push(stamp);
    }
    // A second, tighter street grid picks up the alleys a large frame
    // would straddle. Burned storefronts are shallow enough to see past.
    const interval=.092;
    const limit=Math.ceil(reach*.927/interval);
    for(let j=-limit;j<=limit;j++)for(let i=-limit;i<=limit;i++){
      const u=i*interval+.017,v=j*.094+.033;
      const dx=u*cs+v*sn,dz=v*cs-u*sn,range=hypot(dx,dz);
      if(range>reach*.921||range<.222||dz>0&&abs(dx)<.072+dz*.748)continue;
      const x=x0+dx,z=z0+dz;
      if(occupied(x,z,.032)||!free(x,z,.033)||rand()<.237)continue;
      const max=top>10&&dz<-.23?6:4;
      const width=.039+.026*rand(),depth=.031+.014*rand();
      const b={kind:'shop',x,z,base:elevation(x,z),floors:1+Math.floor(rand()**2*max),
        theta:grid+(rand()<.194?PI:0),width,depth,r:hypot(width,depth)*.5,seed:Math.floor(rand()*0xffffffff)};
      if(dry&&!holdsFoundation(b,dry))continue;
      blocks.push(b);claim(b);
      stamps.push({x,z,r:.074,depth:.244});
    }
    districts.push({id,x:x0,z:z0,r:reach,blocks});
  }
  // Survey the low suburbs after fixing the skyline. A chimney can safely
  // mark an old row along the entrance without blocking its sight line.
  for(const d of districts){
    const [,grid,,top]=footprints[d.id],q=stream(seedFor(d.id)^0xc319eeaa);
    const cs=cos(grid),sn=sin(grid),limit=Math.ceil(d.r/.105);
    if(top<6)continue;
    for(let i=-limit;i<=limit;i++)for(let j=-limit;j<=limit;j++){
      const u=i*.103+.017,v=j*.099-.006;
      const dx=u*cs+v*sn,dz=v*cs-u*sn,range=hypot(dx,dz);
      if(range>d.r*.917||range<.287||dz>.094&&abs(dx)<.117+dz*.12)continue;
      const x=d.x+dx,z=d.z+dz;
      if(q()>(dz>0?.737:.419)||occupied(x,z,.046)||!free(x,z,.046))continue;
      const b={x,z,width:.048+q()*.031,depth:.039+.019*q(),base:elevation(x,z),
        theta:grid+PI*(q()<.5?0:1),floors:1,kind:'home',seed:Math.floor(q()*0xffffffff)};
      b.r=hypot(b.width,b.depth)*.5;
      if(occupied(x,z,b.r+.004)||dry&&!holdsFoundation(b,dry))continue;
      if(Math.abs(elevation(x+b.width*.33,z)-elevation(x-b.width*.33,z))>.021)continue;
      d.blocks.push(b);claim(b);stamps.push({x,z,r:b.r*1.33,depth:.248});
    }
  }
  return {districts,stamps,occupied};
}
