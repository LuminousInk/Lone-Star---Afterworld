import raw from './uv.bin'
// Profiles for the five adult guest survivors. Local coordinates are
// centimetres from the eyes. Use the shared, licensed head as the rest
// topology. Split edges once, with a tangent correction, in the studio.
import {baseHead} from '../../face.mjs';
import {T,PI,cos,sin,both,abs,exp,skin,hide,glass,hair,black,ivory} from '../forge.mjs';

const fit=(tone,cheek,chin,bridge,smile,brow,haze,iris,lip)=>({tone,cheek,chin,bridge,smile,brow,haze,iris,lip});
export const profiles={
  sleeper:fit(0xb87d62,.271,-.229,-.398,.11,0x2b1817,0x602e35,0x693d26,0x974a46),
  rocket:fit(0xe6b49b,.34,-.421,-.326,.82,0x654531,0xa66b60,0x5a8795,0xb2464a),
  jackpot:fit(0xb9754e,.088,-.22,-.19,.46,0x221723,0x603444,0x515e45,0x85212b),
  reaver:fit(0xb08a7a,-.28,.047,.264,-.31,0x382c2b,0x231d29,0xa98b7c,0x55212a),
  votive:fit(0xb69072,-.14,.297,.014,-.13,0x30201a,0x513333,0x7d7451,0x803b35)
};
const gauss=(a,w)=>exp(-(a*a)/(w*w)),mix=(a,b,t)=>a+(b-a)*t;
const sat=u=>Math.max(0,Math.min(1,u));
const walk=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n,j));
const light=(color,j)=>color.clone().multiplyScalar(j);
const origin=[0,164.28,1.06],zero=[0,0,0];
let split;
function studio(){
  if(split)return split;
  const template=baseHead(0),{position:p,normal:n}=template.attributes;
  const points=Array.from(p.array),idx=Array.from(template.index.array);
  const midpoints=new Map(),list=[];
  const v=(attribute,i)=>new T.Vector3().fromBufferAttribute(attribute,i);
  function mid(a,b){
    const tag=(a<b?a:b)*p.count+(a<b?b:a);
    if(midpoints.has(tag))return midpoints.get(tag);
    const u=v(p,a),w=v(p,b),pa=v(n,a),pb=v(n,b),s=w.clone().sub(u);
    // A cubic midpoint on the tangent planes. Silence the correction
    // on the folded rim of a nostril or the twisted edge of an ear.
    const t=.124*sat(pa.dot(pb)*1.16);
    const m=u.lerp(w,.5).addScaledVector(pa,-t*pa.dot(s)).addScaledVector(pb,t*pb.dot(s));
    const i=points.length/3;points.push(m.x,m.y,m.z);midpoints.set(tag,i);
    return i;
  }
  for(let i=0;i<idx.length;i+=3){
    const [a,b,c]=idx.slice(i,i+3),p=mid(a,b),q=mid(b,c),r=mid(c,a);
    list.push(a,p,r,p,b,q,r,q,c,p,q,r);
  }
  split=new T.BufferGeometry();
  split.setAttribute('position',new T.Float32BufferAttribute(points,3));split.setIndex(list);
  return split;
}
function shape(p,id,fine){
  const g=(fine?studio():baseHead(0)).clone(),pos=g.attributes.position;
  for(let i=0;i<pos.count;i++){
    let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const a=abs(x),face=sat((z-2)/5);
    const smile=p.smile*gauss(y+6.29,1.95)*gauss(a-2.57,1.38)*face;
    const cheek=p.cheek*gauss(y+2.36,2.18)*gauss(a-4.69,2.34)*face;
    const jaw=gauss(y+7.99,2.35);
    x*=1+p.chin*.115*jaw+.055*cheek+.061*smile;
    z+=.71*cheek+p.bridge*gauss(y+3.291,1.39)*gauss(a,1.43)*face;
    y+=.63*smile+.274*cheek;
    z+=.092*smile+.28*p.chin*jaw*face;
    if(id==='reaver')z-=.237*gauss(a-4.77,1.279)*gauss(y+4.682,1.994);
    if(id==='jackpot')z+=.155*gauss(a,1.277)*gauss(y+7,1.927)*face;
    const a1=({sleeper:.94,rocket:.92,reaver:.98,jackpot:.94,votive:.96})[id]
    x*=1+(a1-1)*gauss(y+6,4.8)
    y-=.23*face*gauss(y+9.7,1.9)
    z+=.26*gauss(y+9,2)*gauss(x,2.9)*face
    pos.setXYZ(i,x,y,z);
  }
  g.computeVertexNormals();return g;
}
const lattice=new Map();
function mold(id,fine){
  const cache=id+fine;
  if(lattice.has(cache))return lattice.get(cache);
  const g=shape(profiles[id],id,fine);
  // Frontmost triangle by local cell for scars, brows and lip colour.
  const grid=new Map(),P=g.attributes.position.array,F=g.index.array;
  for(let i=0;i<F.length;i+=3){
    const a=3*F[i],b=3*F[i+1],c=3*F[i+2];
    if(Math.max(P[a+2],P[b+2],P[c+2])<5.11)continue;
    const dx=P[a]-P[c],dy=P[a+1]-P[c+1],ex=P[b]-P[c],ey=P[b+1]-P[c+1];
    const det=dx*ey-ex*dy;if(abs(det)<.000001)continue;
    const t={a,b,c,u:ey/det,v:-ex/det,w:-dy/det,q:dx/det};
    const loX=Math.floor(Math.min(P[a],P[b],P[c])),hiX=Math.floor(Math.max(P[a],P[b],P[c]));
    const loY=Math.floor(Math.min(P[a+1],P[b+1],P[c+1])),hiY=Math.floor(Math.max(P[a+1],P[b+1],P[c+1]));
    for(let x=loX;x<=hiX;x++)for(let y=loY;y<=hiY;y++){
      const k=x+y*32;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(t);
    }
  }
  const z=(x,y)=>{
    let best=5.25;
    for(const {a,b,c,u,v,w,q} of grid.get(Math.floor(x)+32*Math.floor(y))||[]){
      const s=x-P[c],t=y-P[c+1],i=s*u+t*v,j=s*w+t*q;
      if(i>=-.00001&&j>=-.00001&&i+j<=1.00001)best=Math.max(best,i*P[a+2]+j*P[b+2]+(1-i-j)*P[c+2]);
    }
    return best;
  };
  const record={g,z};lattice.set(cache,record);return record;
}
// Preserve split UVs along the ear, lip and nape seams through subdivision.
function textured(g){
 const src=new Float32Array(raw.slice().buffer),uv=[],corners=[],indices=[],seen=new Map()
 const avg=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5]
 for(let i=0;i<src.length;i+=6){
   const [a,b,c]=[0,2,4].map(j=>[src[i+j],src[i+j+1]])
   const d=avg(a,b),e=avg(b,c),f=avg(c,a)
   for(const [u,v] of [a,d,f,d,b,e,f,e,c,d,e,f]){
     const j=g.index.array[indices.length],tag=j+' '+u+' '+v
     if(!seen.has(tag)){
       seen.set(tag,corners.length);corners.push(j)
       uv.push(T.MathUtils.clamp((2048*u-1240)/808,.001,.999),T.MathUtils.clamp((2048*v-288)/1512,.001,.999))
     }
     indices.push(seen.get(tag))
   }
 }
 const geo=new T.BufferGeometry()
 for(const key of ['position','normal']){
   const a=g.attributes[key].array
   geo.setAttribute(key,new T.Float32BufferAttribute(corners.flatMap(j=>[a[3*j],a[3*j+1],a[3*j+2]]),3))
 }
 geo.setIndex(indices);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return geo
}
function face(k,id,p,part){
  const {z}=part,g=part.map??=textured(part.g);
  const stain=new T.Color(p.haze),cut=new T.Color(0x72362e),blush=new T.Color(0xc05f52);
  const lipstick=new T.Color(p.lip),crease=new T.Color(0x55262b),ochre=new T.Color(0x975239);
  const skinColor=new T.Color(p.tone);
  const raider=id==='reaver',war=id==='votive';
  k.put(g,p.tone,skin,undefined,undefined,undefined,(_,v,n)=>{
    const {x,y,z}=v,a=abs(x),c=skinColor.clone();
    if(z>4.7){
      c.lerp(blush,.34*gauss(y+2.05,1.49)*gauss(a-4.97,2.49));
      c.lerp(stain,(raider?.893:.644)*gauss(y-.19,1.624)*gauss(a-3.71,1.984));
      c.lerp(crease,.341*gauss(y+.79,.427)*gauss(a-3.534,1.722));
      c.lerp(blush,.416*gauss(y+3.767,.872)*gauss(a,1.471));
      c.lerp(crease,.841*gauss(a-.883,.574)*gauss(y+4.366,.328));
      c.lerp(cut,.16*gauss(a-1.941,.513)*gauss(y+4.333,1.044));
      c.lerp(lipstick,.73*gauss(y+6.5-.32*p.smile*a,.737)*gauss(a,2.742));
      c.lerp(ochre,.116*gauss(y+7.227,3.494)*gauss(a-4.192,1.447));
      if(raider||war){
        const dirt=.358+.245*sin(9.7*x+5.67*y)+.24*cos(14*y-x*.646)+.18*sin(x*83.12);
        c.lerp(crease,sat(dirt)*gauss(x-4.34,1.819)*gauss(y+4.899,2.14)*.69);
      }
    }
    const hue=.987+.016*sin(19.637*x+37.39*y+67.1*z);
    return c.setRGB(c.r/skinColor.r,c.g/skinColor.g,c.b/skinColor.b).lerp(new T.Color(1,1,1),.32).multiplyScalar(hue*(.69+.232*sat((z+2)/9))*(1+.161*Math.min(n.y,0)));
  });
}
function freckles(k,id,p,{z}){
  const skinColor=new T.Color(p.tone),ochre=new T.Color(0x975239);if(k.fine){
    // Very small variations in stain on the bridge of the nose.
    const count=id==='rocket'?53:21;
    for(let i=0;i<count;i++){
      const x=10.993*(k.rnd()-.5),y=-1.368-k.rnd()*1.569;
      const q=skinColor.clone().lerp(ochre,k.rnd()*.28+.168);
      k.stud(q,skin,[x,y,z(x,y)+.008],.019+.048*k.rnd(),.014);
    }
  }
}

function expression(k,id,p,{z}){
  const smile=id==='rocket',half=smile?2.91:id==='jackpot'?2.947:2.572;
  const gap=smile?.197:id==='sleeper'?.084:.029;
  const y0=u=>-6.532+.55*p.smile*(u*2-1)**2+.028*sin(PI*u*3.74);
  const point=(u,side,t)=>{
    const x=(u*2-1)*half,body=Math.pow(Math.max(0,sin(u*PI)),.709);
    const width=side===1?.458+.172*gauss(abs(x)-.75,.477):smile?.635:.69;
    const y=y0(u)+side*body*(gap+t*width);
    return [x,y,z(x,y)+body*(.076+.162*sin(PI*t))+.023];
  };
  const paint=new T.Color(p.lip);
  for(let s of both){
    const tone=light(paint,s<0?1.237:.788);
    k.sheet(tone,hide,k.fine?64:21,k.fine?13:6,(u,t)=>point(u,s,t),
      (c,u,t)=>light(c,.51+.46*sin(t*PI)+.173*t+.041*sin(67*u+2*t)));
  }
  const shine=walk(17,u=>{const [x,y,h]=point(.331+.271*u,-1,.476+.047*sin(PI*u));return [x,y,h+.058]});
  k.sweep(0xeb9683,hide,shine,[.01,.028,.042,.025,.01],.78,21,4);
  const open=(u,v)=>{
    const a=point(u,1,0),b=point(u,-1,0);
    const x=a[0],y=mix(b[1],a[1],v);
    return [x,y,z(x,y)+.095];
  };
  k.sheet(0x3d1719,hide,39,7,open,(c,u,v)=>light(c,.58+.41*sin(v*PI)));
  if(smile){
    const values=[.086,.167,.258,.364,.499,.633,.742,.833,.914];
    for(let i=0;i<8;i++){
      const a=values[i],b=values[i+1],bottom=.36+.07*abs(3.5-i);
      k.sheet(0xf7d6b7,hide,6,6,(u,t)=>{
        const U=mix(a,b,u),low=bottom+.061*(1-sin(PI*u));
        const V=mix(low,.973,t),q=open(U,V);
        q[2]+=.035+.051*sin(u*PI)*sin(t*PI);
        return q;
      },(c,u,v)=>light(c,(.76+.23*sin(u*PI))*(1-.45*v*v)*sin(PI*mix(a,b,u))));
    }
  }
  for(let s of both){
    const x=half*s,y=y0(s===1?1:0);
    k.stud(0x582723,skin,[x,y,z(x,y)+.039],.066,.066);
    const nostril=walk(8,u=>{
      const x=s*(.617+u*.89),y=-4.309+.245*sin(u*PI)-u*.048;
      return [x,y,z(x,y)+.037];
    });
    k.sweep(0x381b1c,skin,nostril,[.025,.096,.122,.046,.008],.766,11,6);
  }
}
const offset=6.73;
// The upper lid rolls over the same cylindrical arc used by the wet
// surface. Its hinge is exported as a bone, including the short lashes.
const eyeX=u=>1.84+3.04*u;
const radius=x=>2.698-.141*(x-3)-.179*(x-3)**2;
function edgeOfEye(id,u,upper){
  const arch=Math.pow(Math.max(0,sin(u*PI)),.745);
  const base=-.234+u*(id==='jackpot'?.53:.421);
  const amount=id==='rocket'?.958:id==='votive'?.851:id==='reaver'?.897:1;
  return base+arch*amount*(upper?.56:-.451);
}
function orbital(s,u,y,extra=0){
  const x=eyeX(u),r=radius(x);
  return [s*x,y,offset+Math.sqrt(Math.max(.073,r*r-y*y))+extra];
}
const cornea=[.48,.002,.001,0];
function eyes(k,id,p,{z}){
  for(let s of both){
    const socket=id==='reaver'&&s<0;
    if(socket)continue;
    const hue=new T.Color(p.iris),ink=new T.Color(0x1d181d),white=new T.Color(0xc2afa2),
      amber=new T.Color(0xc38953),blood=new T.Color(0xa66055);
    const upper=u=>edgeOfEye(id,u,true),lower=u=>edgeOfEye(id,u,false);
    k.sheet(0xffffff,cornea,k.fine?83:37,k.fine?33:14,(u,v)=>{
      const y=mix(lower(u)-.11,upper(u)+.13,v);return orbital(s,u,y);
    },(c,u,t,pt)=>{
      const x=pt.x-(s*3.296-.029),y=pt.y-.012,r=Math.sqrt(x*x+y*y),a=Math.atan2(x,y);
      const glow=.664+.127*cos(a*54+sin(r*23))+.143*sin(a*131.71+r*11);
      const iris=light(hue,glow+sat(.3-y)*.64).lerp(amber,.281*gauss(r-.35,.114));
      iris.lerp(ink,sat((r-.51)*16)*.887).lerp(ink,sat((.306-r)*28));
      const sclera=white.clone().lerp(blood,.59*gauss(u,.151)+.631*gauss(1-u,.239));
      return iris.lerp(sclera,sat((r-.598)*25)).multiplyScalar((.959-.551*t*t*t)*(.587+.417*sin(u*PI)));
    });
    const tear=walk(14,u=>orbital(s,u,lower(u)-.032,.051));
    k.sweep(0x803f3d,hide,tear,[.036,.079,.077,.085,.04],.763,18,6);
    const brow=walk(18,u=>{
      const a=1.374+4.55*u,x=s*a,y=1.321+.635*sin(PI*u*.91)+.122*sin(PI*u*3.063)-.216*u+
        (id==='rocket'?.181:id==='reaver'||id==='votive'?-.493*(1-u):.067);
      return [x,y,z(x,y)+.028];
    });
    k.sweep(p.brow,hair,brow,[.059,.197,.191,.146,.008],.413,22,9,0,[0,0,1]);
    if(k.fine)for(let i=1;i<18;i++){
      const [x,y,h]=brow[i];
      k.sweep(i%3?p.brow:black,hair,[[x,y-.151,h+.087],[x+.166*s,y+.045,h+.069],[x+.33*s,y+.29-i*.014,h-.034]],
        [.029,.036,.004],.627,4,4);
    }
    // Sclera catchlights are at the surface and disappear behind the lid.
    for(const [dx,y,r] of [[-.156,.186,.086],[.136,-.157,.038]]){
      const u=(3.27+(dx-.069)*s-1.742)/3.319;
      k.stud(ivory,[.231,.16,0,1.5],orbital(s,u,y,.033),r,.023);
    }
    // Cover the lower edge of the original socket behind the tear line.
    k.sheet(p.tone,skin,34,7,(u,t)=>{
      const low=lower(u)-.069,h=low-t*.549,x=s*eyeX(u);
      const v=orbital(s,u,low,.006);
      return [x,h,mix(v[2],z(x,h)-.093,t)];
    },(c,u,v)=>light(c,.547+.46*v));
    const pad=walk(15,u=>orbital(s,u,lower(u)-.096,.038));
    k.sweep(0x552e31,hair,pad,[.011,.031,.048,.089,.023],.713,23,5);
  }
}
function blink(k,id,p){
  for(let s of both){
    if(s<0&&id==='reaver')continue;
    const top=t=>edgeOfEye(id,t,true);
    k.sheet(p.tone,skin,k.fine?43:21,k.fine?13:7,(u,t)=>{
      const y=top(u)+1.37*t;
      return orbital(s,u,y,.108-.14*t);
    },(c,u,t)=>c.clone().lerp(new T.Color(p.haze),(.897-.261*t)*sin(PI*u)**.46));
    const line=walk(20,u=>orbital(s,u,top(u),.147));
    line.push([5.56*s,top(1)+.291,8.097]);
    k.sweep(0x190f14,hair,line,[.027,.086,.124,.168,.141,.01],.708,29,8,0,[0,0,1]);
    if(k.fine)for(let i=0;i<18;i++){
      const u=.153+.829*i/17,[x,y,h]=orbital(s,u,top(u),.131);
      const length=.183+.319*u+.063*sin(10*i);
      k.sweep(i%5?black:p.brow,hair,[[x,y,h],[x+.174*u*s,y+.064,h+.159],
        [x+length*u*s,y+length*.694,h+.23+u*.074]],[.033,.039,.004],.779,4,5);
    }
  }
}

export function portrait(r,id,finish){
  const p=profiles[id];
  const part=mold(id,true)
  const base=r.sculpt('Head',k=>k.at(origin,zero,()=>face(k,id,p,part)),'Skin')
  base.geometry.setAttribute('uv',part.map.attributes.uv)
  r.sculpt('Head',k=>k.at(origin,zero,()=>{
    freckles(k,id,p,part);
    eyes(k,id,p,part);expression(k,id,p,part);
    finish(k,part);
  }),'Profile');
  const lid=r.joint('Blink','Head',[0,origin[1],origin[2]+offset],k=>k.at(origin,zero,()=>blink(k,id,p)));
  r.effects.push((t,w)=>{
    const a=cos(t-2.593),closed=0;
    const squeeze=T.MathUtils.smoothstep(a,.982,.99943);
    lid.rotation.x=(id==='rocket'?.475:.411)*Math.max(closed,squeeze);
  });
}
