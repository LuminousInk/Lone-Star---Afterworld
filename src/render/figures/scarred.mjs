// The Scars portrait. All dimensions in local cm. The eye-line is
// at zero. Front is +Z. The three cuts belong above the right eye (-X).
import * as T from '../../../vendor/three.module.min.js';
import {skin,cloth,leather,metal,glass,scaleColor,PI,TAU} from './sculpt.mjs';
const {sin,cos,abs,pow,sqrt,exp,min,max}=Math;
const clamp=x=>min(1,max(x,0)),smooth=t=>(t=clamp(t),t*t*(3-2*t));
const mask=(x,a,b)=>smooth((x-a)/(b-a));
const gauss=(x,c,w)=>exp(-(((x-c)/w)**2));
const flat=(x,c,w)=>exp(-(((x-c)/w)**4));
const mix=(a,b,u)=>a+u*(b-a);
const tint=(a,b,u)=>a.lerp(b,clamp(u));
const oval=(x,y,h,k,w,r)=>gauss(x,h,w)*gauss(y,k,r);
const plastic=(a,b,s)=>max(a,b)+max(s-abs(a-b),0)**2/(4*s);
function cap(x,y,X,Y,W,H,high,amplitude){
  const r=1-((x-X)/W)**2-((y-Y)/H)**2;
  return high-amplitude*(1-Math.sign(r)*sqrt(abs(r)));
}
const shades=[0x1a0b07,0x301a0e,0x62442c,0x613123,0x9e7247,0x352329,0x63443c,0x33231d,0x9a8b77].map(x=>new T.Color(x));

// Height, half-width, brow axis, back, side axis, frontal curvature.
// A rounded occiput sweeps into the heavy nape, behind the square jaw.
const skull=[
  [-15.62,.184,10.572,10.11,10.32,1.],
  [-15.48,1.743,11.746,8.19,9.727,.871],
  [-15.121,3.322,12.455,4.613,8.615,.82],
  [-14.385,5.018,12.934,-.79,6.833,.813],
  [-13.211,6.571,12.949,-4.69,4.774,.731],
  [-11.421,7.882,12.419,-7.391,2.863,.737],
  [-9.79,8.391,12.22,-9.374,1.632,.747],
  [-8.35,8.503,12.021,-10.283,.824,.744],
  [-6.32,8.654,11.557,-11.358,.439,.776],
  [-4.217,8.72,10.77,-11.764,.138,.783],
  [-2.368,8.998,10.296,-12.187,-.011,.721],
  [.119,8.96,9.579,-12.183,-.154,.759],
  [2.349,9.038,10.591,-12.143,-.174,.728],
  [4.527,9.039,10.119,-11.967,-.298,.837],
  [6.72,8.907,9.491,-11.726,-.569,.879],
  [8.585,8.518,8.46,-11.235,-.819,.953],
  [10.372,7.383,7.091,-10.211,-1.127,.991],
  [11.65,5.816,5.383,-8.434,-1.304,1.01],
  [12.809,3.842,3.271,-6.337,-1.407,1.015],
  [13.411,2,1.078,-3.982,-1.442,1.013],
  [13.643,.147,-1.269,-1.666,-1.492,1]
];
const top=skull.at(-1)[0],floor=skull[0][0];
function section(y){
  let i=1;
  while(i<skull.length-1&&skull[i][0]<y)i++;
  const l=skull[max(0,i-2)],a=skull[i-1],b=skull[i],r=skull[min(i+1,skull.length-1)];
  const h=b[0]-a[0],t=clamp((y-a[0])/h),m=t*(1-t);
  return a.slice(1).map((x,j)=>{
    const p=j+1;
    const v=(b[p]-l[p])/(b[0]-l[0]),w=(r[p]-a[p])/(r[0]-a[0]);
    return mix(x,b[p],smooth(t))+m*h*((1-t)*v-t*w);
  });
}

const arch=x=>-.539+1.124*mask(x,1.463,5.927)+.113*cos(x*1.041);
const topLip=x=>-7.061+.213*gauss(abs(x),1.763,.921)-1.136*pow(clamp(abs(x)/4.091),4)-.027*x;
const lowLip=x=>-9.287-.129*gauss(x,0,2.081)+.171*gauss(x,3.061,1.311);
const bite=x=>12.232-.101*x*x+.028*sin(4.273*x);
const orbital=(x,y)=>gauss(x,4.122,2.612)*gauss(y,.164,1.413);
function anatomy(x,y,sectionY=section(y),tone){
  const a=abs(x),[width,front,back,side,curve]=sectionY;
  const f=clamp(1-(a/width)**2);
  let z=side+(front-side)*pow(f,.5*curve);
  const j=Math.sign(x);
  const grain=.082*sin(1.384*x+.813*y)*sin(1.135*y-.241*x)+.032*cos(2.441*x-2.164*y);
  let dim=1;
  const high=gauss(y,6,3.18);
  z+=grain+.173*high*cos(x*.847);
  if(y>-.885){
    // Thick supraorbital buttresses, tilted toward the nasal root.
    const h=arch(a),band=mask(y,h-.196,h+.807)*mask(y,h+4.49,h+1.139);
    const end=mask(a,.157,1.671)*mask(a,8.26,5.412);
    z+=band*end*(1.843+.269*cos((a-1.6)*1.21)+.117*j);
    z+=1.184*oval(a,y,1.512,2.081,1.403,1.943);
    z-=.228*oval(a,y,.049,2.885,.593,2.058);
    z-=.37*oval(a,y,.554+.47*y,2.981,.39,1.417);
    z-=.254*oval(a,y,2.369+.417*y,2.031,.529,1.324);
    z+=.29*oval(a,y,5.71,2.815,1.443,1.149);
    z-=.578*oval(a,y,7.745,4.536,1.449,2.514);
    dim+=.073*band*end;
  }
  // Recessed orbits, lid margins and the convex upper edge of the cheek.
  const orbitalMask=orbital(a,y);
  const lower=-.432+.078*(a-4.09)+.103*(a-4.11)**2;
  const upper=.103+.159*(a-4.027)-.117*(a-4.076)**2;
  const socket=flat(a,4.127,1.281)*gauss(y,-.117,.714);
  const fissure=mask(y,lower-.107,lower+.192)*mask(y,upper+.121,upper-.182)*flat(a,4.123,1.434);
  z-=.573*orbitalMask+.374*socket+1.793*fissure;
  z+=flat(a,4.132,1.641)*(.488*gauss(y,lower-.256,.239)+.641*gauss(y,upper+.196,.246));
  z+=.636*oval(a,y,4.237,-1.177,2.084,.633);
  const zygoma=oval(a,y,6.077,-2.177+.197*(a-6.18),2.067,1.24);
  const hollow=oval(a,y,6.037,-5.193,1.659,1.76);
  z+=1.014*zygoma-1.112*hollow+.449*oval(a,y,5.09,-2.087,1.587,.694);
  const masseter=oval(a,y,7.059,-9.907,1.535,3.254);
  z+=.893*masseter;
  const mental=oval(a,y,0,-13.615,2.373,1.651);
  z+=.917*mental-.227*oval(a,y,0,-13.04,.381,1.244);
  z+=.512*oval(a,y,3.193,-13.14,1.187,1.616);
  if(a<3.83&&y<2.663&&y>-6.859){
    // Low broken bridge and broad nostril wings. Blend the bulbs into
    // the cheeks in depth to preserve a smooth surface through the turn.
    const center=x+.116*sin(1.66*y);
    const bridge=11.383+2.171*mask(y,1.124,-3.671)-1.13*(center/(.981-.066*y))**2;
    z=plastic(z,bridge-1.194*max(0,-4.007-y)**2-1.421*max(0,y-.58)**2,.623);
    z=plastic(z,cap(center,y,0,-3.732,1.719,1.701,14.189,4.119),.571);
    z=plastic(z,cap(a,y,1.594,-3.879,1.184,1.231,12.619,3.886),.628);
    const nostril=oval(a,y,1.641,-4.373+.25*(a-1.596),.594,.244);
    z-=.878*nostril;
    dim-=.683*nostril;
    z+=.193*oval(a,y,0,-5.39,.37,.68);
    if(tone){
      tint(tone,shades[3],.437*oval(a,y,0,-3.788,2.421,1.766));
      tint(tone,shades[0],.94*nostril);
    }
  }
  const pout=topLip(x),lip=lowLip(x);
  const palate=mask(a,4.392,3.661);
  const cavity=mask(y,pout+.223,pout-.156)*mask(y,lip-.163,lip+.191)*palate;
  const chinLine=gauss(y,-10.897-.142*a*a,.298)*gauss(a,0,3.125);
  if(y<-4.764){
    z+=.824*oval(a,y,.717,-6.006,.973,.967)-.371*oval(a,y,.053,-6.29,.424,.891);
    z+=.769*oval(a,y,2.937,-6.372,1.174,1.421);
    z+=palate*(.89*gauss(y,pout+.367,.538)+.73*gauss(y,lip-.294,.538));
    z-=.414*chinLine;
    z+=.413*gauss(y,-10.31,.738)*gauss(a,1.272,2.831);
    z=mix(z,bite(x)-1.297,cavity);
    dim-=.37*chinLine;
    if(tone){
      tint(tone,shades[5],.781*palate*gauss(y,lip,.866));
      tint(tone,shades[2],.677*palate*gauss(y,pout,.618));
      tint(tone,shades[0],1.673*cavity);
    }
  }
  dim+=.137*zygoma+.109*mental-.274*hollow-.371*orbitalMask;
  if(tone){
    tint(tone,shades[5],.424*hollow);
    tint(tone,shades[1],.78*orbitalMask+socket);
    tint(tone,shades[0],1.01*fissure);
    tint(tone,shades[4],.191*zygoma);
  }
  return relief(x,y,z,tone,dim);
}

// Two deep nasolabial folds and three specific claw tracks over the
// anatomical right orbit. The red bed is sunk, with a pale, raised edge.
function relief(x,y,z,tone,dim){
  const a=abs(x),j=Math.sign(x),front=mask(z,2,7.38);
  const shake=.079*sin(1.749*x+2.77*y)+.036*cos(3.354*y+.611*x);
  const q=y+shake;
  let lift=0;
  const crease=(d,k,b,w)=>{
    const groove=k*gauss(d,0,w),bank=k*gauss(d,-1.6*w,w*1.23);
    lift+=b*(.481*bank-groove);
    dim+=b*(.562*bank-1.81*groove);
  };
  if(y>1.82){
    const qx=q-.216*cos(.827*x)-.043*x;
    crease(qx-5.137,gauss(a,3,2.91),.119,.287);
    crease(qx-6.583,gauss(a,1.8,2.84),.09,.246);
    crease(qx-4.412,gauss(a,4.448,1.831),.073,.164);
    crease(a-1.1-.432*y-.097*sin(2.914*x),gauss(y,3.361,1.671),.093,.171);
  }
  if(y>-4&&y<2.31){
    crease(q-1.558-.091*a+.16*cos(x*2.38),gauss(a,5.516,1.932),.133,.169);
    crease(q-.926-.097*a,gauss(a,5.936,1.592),.114,.169);
    crease(q+1.416-.118*(a-4.199)**2,gauss(a,4.667,2.369),.287,.193);
    crease(q+1.777-.118*(a-4.099)**2,gauss(a,4.536,1.783),.121,.173);
    crease(q+.326+.418*(a-5.623),gauss(a,6.341,1.135),.133,.116);
  }
  if(y<-1.626){
    const naso=q+1.678+.716*a+.129*cos(x*1.96)+.097*j;
    crease(naso,gauss(a,3.436,1.957),.564,.426);
    crease(naso-.428,gauss(a,4.816,1.011),.156,.194);
    const jaw=a-4.443-.083*(y+9.673)+.219*cos(y*.854)+.177*shake;
    crease(jaw,gauss(y,-8.519,2.579),.364,.207);
    crease(a-5.891+.289*(11+y),gauss(y,-10.614,2.179),.331,.219);
    crease(a-6.397+.279*(11+y),gauss(y,-10.541,2.917),.134,.167);
    crease(q+10.683+.161*a*a,gauss(a,1.492,1.787),.257,.237);
    crease(q+13.43+.163*a*a,gauss(a,1.92,1.792),.191,.196);
    crease(a-.471+.269*sin(y*2.091),gauss(y,-12.391,.714),.119,.184);
    crease(a-2.614+.041*(y+4.327),gauss(y,-4.257,.691),.217,.239);
    crease(a-1.224+.094*y,gauss(y,-6.14,.729),.139,.161);
  }
  if(x<-.81&&y>.18&&y<8.863){
    for(let k=-1;k<=1;k++){
      const end=k===0?8.241:k<0?5.722:6.482;
      const t=(y-.491)/end;
      const used=mask(t,.019,.238)*mask(t,1,.76);
      const path=-4.069+1.429*k+.621*t+.573*t*t+.431*mask(t,.728,.938);
      const d=x-path+.031*sin(5.17*y+k*12)-.046*sin(2.927*y+5.138*k)+.031*cos(y*9.171+k);
      const w=(k===0?.141:.114)*(.71+.37*used);
      const cut=gauss(d,0,w)*used,raised=gauss(abs(d),w*1.54,w*.83)*used;
      lift+=.086*raised-.231*cut;
      if(tone){
        tint(tone,shades[4],.736*raised);
        tint(tone,shades[3],.76*gauss(d,0,w*1.719)*used);
        tint(tone,shades[0],.841*cut);
      }
      dim-=.473*cut;
    }
  }
  const mottle=sin(3.027*x+.631*z)*sin(4.161*y+.184*x);
  const pores=sin(8.19*x+.503*y)*sin(9.137*y+z);
  lift+=.027*mottle+.018*pores;
  if(tone){
    dim+=.054*mottle+.071*pores+.038*cos(1.411*x+1.667*y)*sin(.754*z);
    tone.multiplyScalar(max(.137,mix(.834,dim,front)));
  }
  return z+front*lift;
}
const stored=new Map();
const earth=0x706046;
export const skinTone=s=>s.night?0x646670:earth;
function bust(s){
  const key=Number(!!s.negative)+Number(!!s.night)*2;
  if(stored.has(key))return stored.get(key);
  const density=s.negative?2:1;
  const a=128*density,b=32*density,n=a+b,m=176*density;
  const p=[],c=[],ix=[];
  const base=new T.Color(skinTone(s));
  for(let i=0;i<=m;i++){
    const y=mix(floor,top,i/m);
    const line=section(y),[w,h,back,side]=line;
    for(let l=0;l<n;l++){
      const face=l<=a;
      const t=face?PI*(l/a-.5):PI*((l-a)/b+.5);
      let x=w*sin(t);
      const col=base.clone();
      let z=face?anatomy(x,y,line,col):mix(side,back,-cos(t));
      if(!face)col.multiplyScalar(.762+.062*sin(t*8+y*.591));
      const skullSeam=mask(y,4,11);
      x+=skullSeam*(.061*sin(.934*y+t*6.157)+.047*cos(t*9.26));
      p.push(x,y,z);c.push(col.r,col.g,col.b);
      if(i){
        const q=(i-1)*n+l,r=(i-1)*n+(l+1)%n;
        ix.push(q,r,r+n,q,r+n,q+n);
      }
    }
  }
  for(let i=1;i<n-1;i++)ix.push(0,i+1,i,m*n,m*n+i,m*n+i+1);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
  g.computeVertexNormals();
  const result={g,c};stored.set(key,result);return result;
}

const sclera=[.328,.061,.04,.077],amber=[.249,.152,.071,.139];
function eyes(k){
  for(let j of [-1,1]){
    const first=k.p.length/3;
    k.at([j*4.101,-.154,7.448],[0,.24*j,.15*j],()=>{
      k.oval(0x9c6c46,sclera,[0,0,0],[1.524,.936,1.247]);
      k.oval(0x552218,glass,[-.159*j,-.057,1.178],[.607,.608,.117]);
      k.oval(0x993b18,amber,[-.164*j,-.057,1.233],[.484,.495,.116]);
      k.oval(0x3d170f,glass,[-.174*j,-.028,1.344],[.171,.261,.052]);
      k.oval(0xffd18a,[.12,.131,.028,.274],[-.161*j-.159,.113,1.339],[.108,.069,.041]);
      k.oval(0xff9d4a,amber,[-.176*j+.161,-.266,1.347],[.126,.067,.014]);
    });
    k.features.eyes.push([first,k.p.length/3]);
  }
}
function dentistry(k){
  k.features.mouth=k.p.length/3;
  // The teeth are set edge to edge under a lifted upper lip. The two
  // arches share a contact line, but the lower incisors are narrower,
  // offset at the roots and move with the mandible. Keep the closing
  // edges almost flat. The worn enamel darkens only at their bevels.
  const enamel=[.415,.056,.074,0];
  const joint=x=>-8.211-.113*(x/3.6)**2-.018*x+.032*sin(2.46*x);
  const colors=[0x9c7343,0xbf8b48,0xd6af6d,0xd4b470,0xdab877,0xcba166,0xbf9051,0x997040];
  for(const upper of [true,false]){
    const start=k.p.length/3,sign=upper?1:-1;
    const edges=upper?[-3.997,-3.163,-2.2,-1.175,-.069,1.091,2.116,3.09,3.971]
      :[-3.868,-2.936,-1.804,-.908,.028,.923,1.791,2.838,3.904];
    for(let i=0;i<8;i++){
      const x=(edges[i]+edges[i+1])*.5;
      const width=(edges[i+1]-edges[i])*.488;
      const reach=upper?max(.328,topLip(x)-joint(x)):max(.324,joint(x)-lowLip(x));
      const z=bite(x)-(upper?.492:.604)+.033*sin(2.71*i+sign);
      const q=joint(x)+sign*(.015+.016*(.5+.5*sin(3.013*i+sign)));
      const root=[reach+.334,width*.677,.284,-.37,.064*cos(i*4.08)];
      const sections=[[0,.754*width,.242,-.017],[.069,.928*width,.361],
        [.219,width,.414],[reach*.56+.153,.984*width,.447,-.031],
        [reach+.106,width*.892,.388,-.157],root];
      if(!upper){sections.reverse();for(const row of sections)row[0]*=-1}
      const color=colors[upper?i:7-i];
      k.at([x,q,z],[0,.171*x,0],()=>{
        k.form(color,enamel,sections,.52,(p,a)=>{
          const corner=abs(sin(a));
          p[0]+=.045*cos(1.47*i+sign)*p[1];
          p[1]+=joint(x+p[0])-joint(x)+sign*(.039*corner**4+.013*sin(i*4.01+a));
          if(i===1&&upper&&sin(a)<0)p[1]+=.161*corner**3*gauss(p[1],0,.183);
          if(i===5&&!upper&&sin(a)>.27)p[1]-=.088*corner**4*gauss(p[1],0,.131);
        },16,true,(base,p)=>{
          const v=abs(p.y);
          const value=(upper?1.27:1.072)*(.363+.815*mask(v,.027,.196))*
            (.588+.412*gauss(v,.548,.722))*(.954+.046*cos(13*p.x+i));
          return base.clone().multiplyScalar(value);
        });
      });
    }
    const end=k.p.length/3;
    k.features[upper?'upper':'lower']=[start,end,end];
  }
}
function ears(k,s){
  for(const j of [-1,1]){
    k.at([j*8.993,.217,.476],[-.137,j*1.011,-.041*j],()=>{
      k.oval(skinTone(s),skin,[0,0,0],[1.497,2.429,1.037]);
      k.oval(0x3d271a,skin,[0,.118,.436],[1.168,2.136,.76]);
      k.oval(0x16100b,skin,[-.227*j,.087,.743],[.658,1.387,.471]);
      k.curve(0x533825,skin,[[-.34*j,1.38,.946],[.133*j,1.061,.84],[.233*j,.368,1.067],
        [.501*j,-.814,.816],[.31*j,-1.446,.719]],.239,18);
      k.oval(0x543c2f,skin,[-.893*j,-.514,.904],[.531,.641,.357]);
    });
  }
}
export function scarred(k,s){
  const {g,c}=bust(s);
  k.put(g,skinTone(s),skin,undefined,undefined,undefined,(base,p,n,i)=>{
    const tone=new T.Color().fromArray(c,i*3);
    return tone.multiplyScalar(1+.281*min(n.y,0));
  });
  k.features={face:k.p.length/3,eyes:[]};
  eyes(k);dentistry(k);ears(k,s);
}

// At road scale use the same sections and the three cuts. Ten rings and
// a handful of inset quads keep the distant crowd in one skinned draw.
export function distantScars(k,s){
  const base=skinTone(s);
  const rows=[-15.44,-13.281,-9.043,-6.3,-3.77,.14,1.946,5.84,10.17,12.42,13.617];
  k.form(base,skin,rows.map(y=>[y,1,1]),1,(p,t,i)=>{
    const y=rows[i],[w,f,b,z]=section(y);
    p[0]=w*sin(t);p[2]=cos(t)>0?anatomy(p[0],y):mix(z,b,-cos(t));
  },10);
  for(const j of [-1,1]){
    k.patch(0x301e0e,skin,1,1,(u,v)=>[j*(1.62+4.53*u),v*1.016-.776+.29*u,10.311-1.998*u]);
    k.patch(0xde6134,sclera,1,1,(u,v)=>[j*(3.44+1.247*u),v*.713-.333,9.874-.736*u]);
  }
  k.patch(0x301a0c,skin,2,1,(u,v)=>[8.15*(u-.5),-9.49+v*2.362,12.912-1.126*abs(2*u-1)]);
  for(const upper of [true,false]){
    k.patch(upper?0xd4b26c:0xae8953,skin,2,1,(u,v)=>[
      (upper?7.471:7.164)*(u-.5),(upper?-8.187:-9.213)+v*.837-.107*abs(2*u-1),
      (upper?13.134:13.066)-1.173*abs(2*u-1)]);
  }
  for(let i=0;i<3;i++)k.patch(0x3c170f,skin,1,3,(u,v)=>{
    const x=-5.261+1.313*i+v*v*1.164+.216*u,y=1.27+v*(i===1?5.689:4.031);
    return [x,y,anatomy(x,y)+.181];
  });
}
