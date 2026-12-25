// Macro unit. Both hands are measured from the eyelet so the pinch stays
// closed as the weight shifts. Positive Z comes out of the face of the star.
// Camera stays on the same side of the road throughout the encounter.
import {T,PI,TAU,sin,cos,random,dim,mix,smooth,clamp,lerp,v,axis,transform,stack,prop,surface,
  glow,bright,cloth,metal,paint,rubber,copper,leather,worn,steel,chrome,lampAt,plume} from './soundstage.mjs';
import {evening} from './prairie.mjs';
import {torn} from './charm.mjs';
const zero=[0,0,0],unit=1/1000,skin=[.591,.012,.448,0],oxide=0x584330,dust=0x9f7d53;
const flesh=0x81633d,rose=0x9a6746,bronze=0x815238,dark=0x231f1d,hide=0x463529;
const reef=0x467865,sea=0x689380,cream=0xc4b49a,edge=0x857465,plate=[.354,.312,.87,0];
const bell=t=>Math.exp(-t*t);
const narrow=(t,a,d)=>bell((t-a)/d);
const signed=(x,a)=>Math.sign(x)*Math.pow(Math.abs(x),a);
function sample(rows,t){
  const p=Math.min(rows.length-1.00001,(rows.length-1)*t),i=p|0,x=p-i;
  const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(i+2,rows.length-1)];
  return b.map((s,j)=>{
    const l=(c[j]-a[j])*.5,r=(d[j]-b[j])*.5;
    const k=c[j]-s;
    return s+x*(l+x*(k*3-2*l-r+x*(l+r-2*k)));
  });
}
// Sections are ordered from the wrist towards the fingertips, in mm.
// The palm surface folds back on both sides of each line. This matters
// more than painted lines when the fingers turn towards the fire.
function volume(m,rows,color,n,h,shape){
  rows=rows.map(row=>[...row.slice(0,5),row[5]||0]);
  const src=Array.from({length:h+1},(_,i)=>sample(rows,i/h));
  const density=[];
  m.grid(color,skin,n,h,(u,t,i,j)=>{
    const [cx,cy,cz,w,r,k=0]=src[j],a=u*TAU;
    const C=signed(cos(a),.862),S=signed(sin(a),.827);
    const [dx,dy,dz,kd]=shape(t,cx,cy+w*C,cz+r*S,C,S);
    density.push(kd);
    return [(cx+k*C+dx)*unit,(cy+w*C+dy)*unit,(cz+r*S+dz)*unit];
  },(c,p,n,i)=>{
    const b=density[i];
    const warm=.347*bell((p.z+.011)*66);
    return c.clone().lerp(new T.Color(rose),warm).multiplyScalar(b);
  });
}
function palm(m){
  m.like(surface.dermis,()=>{
    volume(m,[[264,-50,-42,70,52],[210,-40,-42,62,46],[165,-40,-38,56,39],
      [138,-35,-36,51,34],[124,-29,-36,56,33],[99,-27,-36,65,36],
      [72,-27,-36,70,35],[53,-27,-36,72,32],[35,-28,-37,72,30],
      [17,-27,-35,70,29],[0,-28,-33,68,25,2],[-10,-28,-31,61,21,5],
      [-16,-28,-32,52,13,5],[-19,-28,-32,5,2]],flesh,148,217,
    (t,x,y,z,c,s)=>{
      const top=smooth(s*2.006);
      const dy=y+19;
      const heel=6.21*narrow(x,84,52)*narrow(y,-69,25);
      const pad=3.71*narrow(x,24,19)*(.41+.59*cos(y*.177+1.88));
      const fold=(d,sz)=>narrow(d,0,sz)-.42*narrow(d,2.3*sz,sz*2.1);
      const line=fold(x-82+.746*dy+.014*dy*dy-1.381*sin(.19*y),1.68)*smooth((13-y)*.049)
        +fold(x-35-.23*dy-.008*dy*dy-.97*sin(.47*y),1.27)*smooth((y+78)*.061)
        +.86*fold(y+13+.446*x-.003*x*x-.661*sin(.217*x),1.63)*narrow(x,44,39)
        +.6*fold(x-113-.28*y+1.072*sin(.27*y),1.61);
      const fine=.491*sin(.79*x-.34*y+sin(y*.417))*cos(.277*x+.446*y);
      const valley=5.7*narrow(x,46,26)*narrow(y,-18,34);
      return [0,0,(heel+pad-valley-2.06*line+fine)*top,.916+.117*s+.038*fine-.263*top*line];
    });
    for(let i=0;i<4;i++){
      const y=[20.5,-13.5,-47.3,-78.71][i],r=[17.4,19.66,17.48,14.4][i],d=[115,138,129,99][i];
      const spread=[10,2,-11,-21][i],bend=[12,17,26,34][i];
      volume(m,[[26,y,-36,r*1.18,r*1.23],[5,y,-31,r*1.11,r*1.24],
        [-d*.131,y,-26,r*.959,r],[-d*.293,y+spread*.23,-24,r*.927,r*.97],
        [-d*.413,y+spread*.43,-24,r*1.007,r*.984],[-d*.531,y+spread*.49,-21,r*.881,r*.844],
        [-d*.662,y+spread*.57,-19+bend*.22,r*.876,r*.796],
        [-d*.734,y+spread*.72,-18+bend*.31,r*.857,r*.793],
        [-d*.82,y+spread*.82,-15+bend*.56,r*.811,r*.869],
        [-d*.927,y+spread,-13+bend*.797,r*.817,r*.792],
        [-d*.997,y+spread,-10+bend*.837,r*.676,r*.682],
        [-d*1.028,y+spread,-8.7+bend*.882,r*.458,r*.51],
        [-d*1.041,y+spread,-8.5+bend*.891,r*.288,r*.28],[-d*1.046,y+spread,-8.42+bend*.891,.061,.047]],flesh,72,176,
      (t,x,y,z,c,s)=>{
        const a=x/d;
        const q=a+.026*c+.007*sin(7*c+i);
        const cuts=narrow(q,-.069,.012)+narrow(q,-.398,.014)+narrow(q,-.436,.013)+narrow(q,-.711,.012);
        const top=smooth(s*2);
        const wrinkles=sin(x*1.8+c*3+cos(y*.76))*.27+cos(z*.93+c*7.14)*.091;
        const pores=.313*sin(y*4.4+cos(x*.34)+.31*z);
        return [(1-smooth((t-.741)*4.41))*(1.51*s*bell((t-.49)*2.19)+s*bend*smooth((t-.6)*2.2)*.47),.19*wrinkles,
          top*(wrinkles+pores*.34-cuts*2.633),.868+.136*s+.131*wrinkles-.34*top*cuts+.068*pores];
      });
    }
    // Thumb sweeps under the lower point. Its tip is closest to the lens.
    volume(m,[[127,-47,-39,31,26],[103,-64,-27,37,30,-5],[82,-73,-16,33,32,-9],
      [64,-89,-4,26,29,-10],[41,-98,1,22,23,-8],[19,-103,9,19,21,-6],
      [3,-105,21,18,18,-3],[-17,-104,29,18,18],[-28,-104,32,15,16],
      [-36,-103,34,9,11],[-40,-102,35,.04,.07]],flesh,72,155,(t,x,y,z,c,s)=>{
        const folds=narrow(x-9*c,17,2)+narrow(x-8*c,25,1.32)+narrow(x-6*c,-7,1.9);
        const f=smooth(c*2+s)*folds;
        return [7*s*bell((t-.637)*3)*(1-smooth((t-.73)*4)),-f*.89,-f*1.31+.41*sin(x+2*c+cos(y*.76)),.931+.128*c-.379*f];
    });
    // Pad creases and a short, healed incision. The two raised edges catch
    // the top light as the last finger withdraws.
    for(let i of [-1,1]){
      m.curve(i>0?0xab7956:0x68472c,skin,[[.042,.008,-.012],[.05,.002,-.011],
        [.056,-.009,-.011],[.066,-.018,-.01]].map(([x,y,z])=>[x+.00061*i,y,z]),.00051,16,7);
    }
  },.0116);
  m.at([-.017,-.122,.034],[-.61,.29,.067],()=>{
    m.round(0x643f2a,leather,zero,[.0161,.0046,.0126]);
    m.round(0xa48b64,worn,[.001,-.00153,.0001],[.01593,.00431,.01157]);
  });
  // Ragged bandage and the buckle at the cuff.
  for(let i=0;i<6;i++){
    const x=.135+i*.011;
    m.ring(i%3?0x645541:0x856a4f,cloth,[x,-.036,-.037],.0479,.01201,[.073,1.59,.093*cos(i*7.163)],[.711,1.13,.826]);
  }
  m.ring(0x7b9532,cloth,[.158,-.036,-.037],.049,.013,[.059,1.61,.12],[.76,1.16,.7]);
  m.ring(hide,leather,[.186,-.037,-.037],.053,.014,[.06,1.58,.164],[.829,1.17,1]);
  m.case(hide,leather,[.185,-.034,.0077],[.046,.081,.019],.00471,[.09,-.019,.168]);
  for(let i of [-1,1])m.bolt([.188-i*.0052,-.035+i*.021,.018],.00562,edge);
}

function hinge(m,p,r,theta=zero){
  m.at(p,theta,()=>{
    m.disc(dark,rubber,zero,r,r*2.16);
    for(let j of [-1,1]){
      m.disc(edge,worn,[0,0,j*r*.997],r*.93,r*.244);
      m.disc(dark,metal,[0,0,j*r*1.123],r*.71,r*.085);
      m.disc(0xae9062,copper,[0,0,j*r*1.173],r*.637,r*.12);
      m.bolt([0,0,j*r*1.272],r*.399,steel);
      m.case(0x241f1c,metal,[0,0,j*r*1.432],[r*.621,r*.117,r*.045],.00023,[0,0,.817],1);
    }
  });
}
function link(m,a,b,r,color,tip=0){
  const L=v(a).distanceTo(v(b));
  m.at(lerp(a,b,.5),axis(a,b),()=>{
    m.case(dark,rubber,zero,[r*1.733,L+r*.371,r*1.953],.0055);
    m.case(edge,metal,[-r*.189,-r*.1,0],[r*1.933,L*.931,r*2.034],.00374);
    m.case(color,plate,[-r*.289,-r*.067,0],[r*1.814,L*.856,r*2.093],.00374);
    m.case(0x1c1b1b,rubber,[-r*1.14,-r*.106,0],[.00193,L*.523,r*1.212],.00083);
    for(let i=-1;i<2;i++)
      m.case(0x85755b,metal,[-r*1.197,i*r*.354-r*.21,0],[.00127,.00231,r*1.029],.00051);
    if(!tip)return;
    m.case(color,plate,[0,L*.47,0],[r*1.727,r*.974,r*1.94],.0047);
    m.case(0x211f19,rubber,[.001,L*.467,-tip*r*.366],[r*1.641,r*1.074,r*1.69],.006);
    for(let i=-2;i<=2;i++)m.case(0x372e26,rubber,
      [i*r*.248,L*.493,-tip*r*1.194],[.0023,r*.891,.0023],.00131,[0,.247,-.076],1);
  });
}
// Close around the metal, leaving room for the frayed knot. Contact is
// made on the ring. The thumb and index turn at separate knuckles.
const pin=[0,.047,0],tea=0x615a49;
function pincher(m,side){
  const front=side>0,r=front?.01731:.01595;
  const root=front?[-.114,.097,.059]:[-.135,.105,-.039];
  const knuckle=front?[-.061,.066,.046]:[-.081,.093,-.041];
  const end=front?[-.032,.049,.032]:[-.032,.076,-.027];
  const tip=front?[-.0048,.045,.0279]:[-.0027,.063,-.0239];
  hinge(m,root,r*1.17);
  link(m,root,knuckle,r*1.083,reef);
  hinge(m,knuckle,r);
  link(m,knuckle,end,r,edge);
  hinge(m,end,r*.831);
  link(m,end,tip,r*.898,front?sea:tea,side);
  // Worn rubber on the two inner faces of the pinch.
  const at=front?[-.004,.045,.0141]:[-.002,.056,-.0145];
  m.round(0x382c20,rubber,at,[.0132,.012,.00913],zero,24);
  for(let j=-2;j<=2;j++)m.curve(0x524537,leather,[[-.009,0,.006],[-.004,0,.0084],
    [.002,0,.0089],[.009,0,.006]].map(([x,y,z])=>[x+at[0],at[1]+j*.0034,at[2]-side*z]),.00058);
}
function glove(m){
  const r=random(718);
  m.round(dark,rubber,[-.159,.121,.008],[.093,.067,.071],[.146,-.114,.29]);
  m.at([-.181,.128,.01],[.19,.028,-.423],()=>{
    m.case(edge,metal,zero,[.131,.089,.151],.023);
    m.case(reef,plate,[-.003,.009,0],[.136,.09,.149],.024);
    m.case(cream,plate,[-.033,.011,.07],[.009,.061,.012],.005);
    m.case(tea,worn,[.018,.018,.071],[.068,.038,.016],.006);
    for(let j of [-1,1])m.bolt([.018+.022*j,.017,.081],.00559,chrome);
    m.ring(edge,metal,[-.072,0,0],.069,.011,[0,PI*.5,0]);
    m.tube(reef,plate,[-.279,0,-.01],[-.081,0,0],.121,.079);
    for(let i=0;i<26;i++){
      m.round(i%2?edge:oxide,metal,[-.041+.092*r(),.027+.013*r(),.074],[.0031*r(),.00061,.00032],[0,0,r()],6);
    }
  });
  for(let i=0;i<3;i++){
    const x=-.121-.006*i,y=.147+.024*i,z=-.036-.034*i;
    const a=[x,y,z],b=[x+.054,y-.006*i,z],c=[x+.059,y-.042,z+.011];
    hinge(m,a,.01781);link(m,a,b,.01632,reef);hinge(m,b,.01556);
    link(m,b,c,.01563,tea);
    hinge(m,c,.01471);link(m,c,[x+.012,y-.032,z+.014],.015,edge,-1);
  }
}
const extend=t=>smooth((t+.113)/1.274);
const grip=t=>smooth((t-1.487)/.322);
const lift=t=>smooth((t-2.172)/1.271);
const part=t=>smooth((t-2.424)/1.491);
const high=transform([0,1.36,0],[-.863,-.067,.046]);
const carpal=({t})=>stack(high,transform([.211*(1-extend(t)),.049*(extend(t)-1)+.00181*sin(4.72*t),
  .077*(extend(t)-1)+.00113*cos(5.611*t)],[.064-.363*(1-extend(t)),.136*sin(3.521*t),.15-.127*sin(1.391*t)]))();
const take=({t})=>stack(stack(transform(pin),transform([-.071*lift(t),.041*lift(t),.068*lift(t)],
  [.473*lift(t)+.177*sin(8.147*(t-2.192))*lift(t),.31*lift(t),-.157*lift(t)])),
  transform(pin.map(a=>-a)))();
function token(f){return stack(carpal,take)(f)}
export function gift(s){
  s.light={...evening,sun:[.431,.242,-1],power:[1.09,.531,.13],air:[.362,.178,.069],
    sky:[.041,.056,.089],horizon:[.726,.311,.117],fill:[.118,.176,.21],
    bounce:[.184,.084,.037],sunSize:.081,fog:.092,weather:.83,dust:.11,seed:947,ao:1};
  const leave=({t})=>transform([.178*part(t),-.054*part(t),-.124*part(t)],[.078*part(t),-.181*part(t),-.133*part(t)]);
  s.at(palm,stack(carpal,leave));
  s.at(torn,token);
  const wrist=f=>{
    const {t}=f,a=1-smooth((t-.774)/1.026);
    return stack(token,transform([-.344*a,.167*a-.004*sin(6.211*t)*a,.048*a],[.248*a,-.16*a,-.153*a]))(f);
  };
  s.at(glove,wrist);
  for(let side of [-1,1]){
    const near=side>0,root=near?[-.111,.097,.059]:[-.134,.105,-.039];
    const pose=({t})=>stack(transform(root,[0,-side*(near?.274:.143)*(1-grip(t)),side*.064*(1-grip(t))]),
      transform(root.map(a=>-a)))();
    s.at(m=>m.like(surface.worn,()=>pincher(m,side),.291),stack(wrist,pose));
  }
  // The same broken white paint, orange fire and cyan truck cab as the wide.
  s.at(m=>{
    m.like(surface.road,()=>m.box(0x423731,worn,[0,-.22,0],[38,.44,32]));
    m.box(0xf8e4b7,paint,[.721,.004,0],[.143,.007,19],[0,.31,0]);
    m.case(0x3e645f,paint,[-.5,.36,-1.831],[3.146,1.42,.161],.071);
    m.ring(dark,rubber,[-.361,.538,-1.459],.409,.17,[.057,.791,-.223]);
    for(let i=0;i<4;i++){
      m.disc(i>0?0xff992b:0xffdc7b,glow(i===1?1.071:.736),[1.118-i*.516,.741-.14*i,-1.256],i?.031:.073,.02);
    }
  });
  for(let i=0;i<6;i++){
    const p=[.147+.391*i,.26+.234*sin(i),-.921+.117*i];
    s.smoke(({t})=>plume(p,[.161,.386+.071*sin(4.361*t+i),.151],[1,.241,.043],.461,162.165*i+4.17,1.153));
  }
  s.lamp(lampAt([-.234,1.631,.142],[.067,.107,.162],.851,.124,1));
  // A small reflection from the low sun travels across the chipped enamel.
  s.lamp(({t})=>lampAt([.113,1.574,.272],[.136,.067,.024].map(x=>x*(.197*lift(t)+narrow(t,2.942,.174))),.636,.043,1));
  s.lamp(lampAt([.292,1.567,.089],[.071,.039,.018],.531,.091,1));
  s.lamp(({t})=>lampAt([.281,1.511,-.374],[.459+.157*cos(8.833*t),.119,.021],1.281,.104,1));
  s.shot=f=>{
    const {u,t}=f,center=v(zero).applyMatrix4(token(f));
    const k=lift(t);
    const p=v([-.081+.189*u,.203+.196*u,.506-.093*u]).add(v([0,1.36,0]));
    const aim=v([.023-.031*u,1.289+.085*smooth(u*1.661),-.007]).lerp(center,.46+.41*k);
    return {eye:p.toArray(),aim:aim.toArray(),focus:p.distanceTo(center)+.003*clamp(1-2*u),
      roll:.039-.096*u,aperture:.0124,angle:46.32-7.95*smooth(u*1.41),exposure:.926,
      bloom:.219,flare:.179,grit:.014,crush:1.21};
  };
}
