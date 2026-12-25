// A two-sided stamped tin star. All four inserts share this tool, the
// crimp, the split in the enamel and the little crescent on its crooked tip.
import {T,PI,TAU,sides,sin,cos,random,dim,mix,smooth,clamp,v,lerp,transform,stack,value,prop,surface,
  glow,bright,cloth,metal,paint,rubber,copper,leather,worn,steel,blackIron,ivory,brass,chrome,lampAt,plume} from './soundstage.mjs';
import {morning,evening,night,mill,snag} from './prairie.mjs';
import {cast} from './cast.mjs';

const zero=[0,0,0],coal=0x201b16,ore=0x765944,mud=0x49372a;
const rim=0xe5aa51,clay=0xb33619,velvet=0xb21409,crimson=0x94170d,sapphire=0x447587;
const polish=[.267,.649,.386,0],bake=[.289,.193,.566,0],dry=[.69,.091,.651,0];
const G=9.807;
const rad=.052,hang=.175;
function blank(m,scale,z,d,c,f){
  const points=[];
  for(let j=0;j<10;j++){
    const a=TAU*j/10,r=rad*scale*(j%2?.466:1);
    const x=r*sin(a),y=r*cos(a);
    if(j===2)points.push([x*.754,y*1.011],[x*.87,y*.937],[x*.813,y*.805],[x*.892,y*.79],[x*.836,y*.651]);
    else points.push([x,y]);
  }
  const shape=new T.Shape(points.map(p=>new T.Vector2(...p)));
  const q=new T.ExtrudeGeometry(shape,{curveSegments:3,steps:1,depth:d,bevelEnabled:true,
    bevelSize:.00078,bevelThickness:.00063,bevelSegments:3});
  m.put(q,c,f,[0,0,z]);
}
function enamel(m){
  const r=random(391);
  blank(m,1,-.0018,.0036,rim,polish);
  blank(m,.922,-.00197,.00394,ore,copper);
  blank(m,.869,-.00213,.00426,velvet,bake);
  for(let j=0;j<10;j++){
    const a=TAU*j/10,b=a+PI/5,tip=(j%2?.461:j===2?.839:1)*.825*rad,next=((j+1)%2?.461:j===1?.839:1)*.825*rad;
    const P=[sin(a)*tip,cos(a)*tip,.00286],Q=[sin(b)*next,cos(b)*next,.00286];
    // Shallow raised facets, alternately light and dark red.
    for(let face of sides){
      m.grid(j%2?0xd5230e:crimson,bake,8,5,(u,w)=>{
        const p=lerp(P,Q,u);
        return [p[0]*(.999-w*.998),p[1]*(.999-w*.998),face*(.00285+.0034*w)];
      });
    }
    const amount=j%2===0?5:2;
    for(let k=0;k<amount;k++){
      const a=lerp(P,Q,k/amount);
      m.round(0xa15626,copper,[a[0]*1.086,a[1]*1.086,.00266],[.00024,.00024,.00018],zero,6);
    }
  }
  m.ring(brass,polish,[0,.043,0],.0031,.00136,[0,0,0],[1,1,2.33]);
  m.disc(coal,worn,[0,.043,0],.002,.0048);
  m.ring(0xa67745,metal,[0,.04741,0],.00664,.00096,[0,PI*.5,0]);
  for(let side of sides){
    m.ring(ore,worn,[0,0,side*.00529],.006,.00075);
    m.disc(rim,polish,[0,0,side*.00594],.00484,.0019);
    m.round(0xe4b563,bright,[0,0,side*.00614],[.00391,.00391,.0016]);
    // Distress on one side remains recognisable after the fall.
    for(let j=0;j<114;j++){
      const h=.004+.03*r(),a=TAU*(j%5)/5+r()*.337;
      const x=h*sin(a),y=h*cos(a),z=.00278+.00349*clamp(1-h/.039);
      m.round(j%3?ore:0xffc16c,metal,[x,y,z*side],[.000071+.00039*r(),.000071+.00057*r(),.00006],[0,0,-a+r()],4);
    }
    const line=[[.001,.014,.0054],[.006,.009,.00503],[.008,.009,.00478],[.012,.005,.00455],[.009,.002,.0046],[.014,-.004,.00433]];
    m.curve(0x542b1f,copper,line.map(([x,y,z])=>[x,y,side*z]),.00026,17,4);
  }
}
function string(m,repair){
  const r=random(4721),shade=repair?sapphire:0x966236;
  const offset=(a,y,q)=>[q*cos(a),y,q*sin(a)];
  const lower=.054;
  for(let j=0;j<4;j++){
    const cord=[];
    for(let h=0;h<=96;h++){
      const y=mix(lower,hang+.003,h/96);
      cord.push(offset(h*.82+j*PI*.5,y,.00123));
    }
    m.curve(j?shade:dim(shade,1.49),cloth,cord,.00109,144,7);
  }
  m.ring(shade,cloth,[0,lower+.002,0],.00367,.00119,zero,[1,.99,1]);
  for(let h=0;h<9;h++){
    const y=lower+.005+h*.00164;
    m.ring(h>5?dim(shade,.626):shade,cloth,[.00031*cos(h),y,0],.002217+r()*.00051,.00104,[PI*.5,.229,.153*r()]);
  }
  for(let j=0;j<23;j++){
    const a=TAU*r();
    m.curve(dim(shade,.77+r()*.39),cloth,[offset(a,.068,.0021),offset(a,.064,.00341),
      offset(a+.217,.06,.00416+r()*.003),offset(a-.33,.052+r()*.008,.00901*r())],.0002,7,4);
  }
  if(!repair)return;
  // The second truck has no twine. A strip of blue cloth and three
  // turns of bare copper keep the broken end from coming loose again.
  for(let i=0;i<4;i++)m.ring(0xe1a052,copper,[0,.07+.00142*i,0],.00352,.0008,[1.591,0,.212]);
  for(let j of sides)m.grid(sapphire,dry,5,29,(u,t)=>{
    const b=.0131*(u-.5)*(1-.51*t);
    return [j*t*.02771+b,.071-t*(.02571+.0041*sin(u*17))+.027*t*(b-.002),
      .00119+.0074*sin(8*t+u*.61)+j*.0037];
  });
}
function mirrorglass(m){
  m.case(blackIron,worn,[0,0,-.0087],[.327,.104,.024],.011);
  m.case(0x887550,copper,[0,0,-.0013],[.319,.096,.014],.00651);
  m.case(coal,rubber,[0,0,.00171],[.31,.0899,.012],.0051);
  m.like(surface.mirror,()=>m.case(0xd6e7ed,[.067,.939,0,0],[0,0,.00486],[.302,.0807,.0099],.00474));
  for(let j of sides)m.bolt([j*.124,-.049,.0021],.00211,chrome);
  m.case(0x998669,metal,[0,-.05321,-.002],[.022,.016,.021],.0036);
  m.ring(blackIron,rubber,[0,-.06,0],.007,.00214);
}
function cab(m){
  m.case(0x273532,paint,[0,.046,-.039],[2.278,.16,.13],.04);
  m.case(0x443027,leather,[0,.071,.726],[2.388,.139,1.659],.038);
  m.case(0x382d24,worn,[0,-.286,1.225],[2.395,1.511,.084],.031);
  m.case(blackIron,metal,[0,0,-.013],[.046,.091,.101],.013);
  m.tube(steel,bright,[0,-.016,.004],[0,-.128,0],.0192,.0128);
  m.ring(coal,rubber,[0,-.041,.003],.02,.0048,[1.574,0,0]);
  for(let j of sides){
    m.tube(0x423b31,worn,[j*1.06,.041,.008],[j*1.124,-.829,-.238],.083,.069);
    m.case(mud,leather,[j*.46,-.067,.106],[.482,.031,.284],.013,[.183,0,-.016]);
    for(let i=0;i<4;i++)m.bolt([(.146+i*.207)*j,-.01,.033],.009,chrome);
  }
  m.tube(ore,worn,[-.163,-.041,-.131],[-.174,-.782,-.324],.0141);
  m.box(0x404234,worn,[0,-.861,-.229],[2.217,.133,.667]);
  for(let i of sides){
    m.ring(blackIron,rubber,[i*.569,-.751,-.072],.131,.018,[.321,0,0]);
    m.box(0x445440,worn,[i*.572,-.761,-.243],[.881,.139,.289],zero,.059);
    m.tube(coal,rubber,[i*.37,-.756,-.234],[i*.934,-.129,-.037],.0082,.0072);
  }
  m.ring(ore,leather,[-.507,-.752,.429],.287,.024,[.36,0,0]);
}
function horizon(s,returning){
  const r=random(1155),speed=returning?.141:6.01;
  const ground=prop(m=>{
    m.like(surface.earth,()=>m.box(0x947455,cloth,[0,-2.39,-33],[212,.991,133]));
    m.like(surface.road,()=>m.box(0x3a312a,worn,[0,-1.883,-35.014],[8.1,.162,118]));
    for(let j of sides)for(let h=0;h<25;h++){
      m.box(0xeadcad,cloth,[j*3.7,-1.792,-84+4*h],[.121,.031,3.993]);
      if(j===1)m.box(0xe5ab54,cloth,[0,-1.792,-83.4+4*h],[.124,.031,2.184]);
    }
    for(let h=0;h<14;h++){
      const z=-89+h*10.25,x=h%2?5:-5;
      m.tube(mud,cloth,[x,-2,z],[x,6,z],.123,.088);
      m.box(coal,cloth,[x,5,z],[2.21,.174,.177]);
      for(let k of sides){
        m.round(0xffc14a,returning?glow(12.412):copper,[x+k*.673,5.111,z],.161);
        m.curve(mud,rubber,[[x+k*.673,5,z],[x+k*.673,2.914,z+10],[x+k*.673,5,z+20.5]],.032);
      }
    }
    for(let i=0;i<36;i++){
      const x=(i-17)*3.713;
      m.like(surface.rock,()=>m.round(ore,cloth,[x,-1.91,-61-r()*15],[1+r()*6,.26+4*r(),2+r()*4],zero,7));
    }
  });
  const movement=({t})=>transform([1.63,0,speed*t]);
  s.at(ground,movement);
  for(let h=0;h<4;h++){
    const tree=snag(h*531+66,4);
    s.at(tree,stack(movement,transform([-6.75+14.33*(h%2),-1.87,-8.09-h*12.441],[0,2.74*h,0],1.287)));
  }
  if(returning)for(let i of sides){
    for(let j=0;j<3;j++){
      const position=[i*(2.18+j*.41),-.38+.136*j,-12-5*j];
      s.at(m=>m.disc(0xffad4c,glow(16.53),position,.188,.126));
    }
  }
}
const anchor=[0,-.191,.012];
const mirror=[0,-.129,.012];
function view(s,returning){
  const turn=returning?.849:.008,early=(t)=>smooth(clamp((t-.417)/2.89));
  s.light=returning?{...night,sun:[-.288,.114,-1],power:[1.114,.652,.31],air:[.07,.108,.142],
    horizon:[.391,.17,.064],sky:[.015,.061,.097],fog:.041,dust:.123,weather:.76,stars:.6}
    :{...evening,sun:[.391,.131,-1],power:[4.14,2.131,.786],air:[.406,.148,.059],
      horizon:[.689,.313,.154],fog:.012,dust:.154,weather:.723,seed:931};
  s.at(cab);
  s.at(mirrorglass,transform(mirror,[.197,returning?-.349:-.221,.021]));
  horizon(s,returning);
  const chain=prop(m=>{enamel(m);string(m,returning)});
  s.at(chain,({t})=>stack(transform(anchor,[.067*cos(t*6.288+turn),
    -.08+.531*sin(2.84*t+turn),.183*sin(t*6.66+turn)+.047*cos(t*3.13)]),transform([0,-hang,0]))({t}));
  const fill=returning?[.311,.127,.043]:[.286,.151,.069];
  s.lamp(lampAt([-.311,-.207,.363],fill,.882,.157,1));
  s.lamp(lampAt([.277,-.464,.173],returning?[.023,.147,.319]:[.037,.067,.096],.712,.102,1));
  s.lamp(lampAt([.311,-.189,-.171],returning?[.146,.316,.531]:[.314,.121,.032],.726,.153,1));
  s.shot=({t,u})=>{
    const k=returning?smooth(u*.957):early(t);
    const bob=.00247*sin(t*21.441)+.00213*cos(t*13.313);
    const eye=returning?[.006-.103*k,-.366+.089*k+bob*.28,.431+.413*k]
      :[.138-.139*k,-.222-.158*k+bob,.938-.485*k];
    const aim=returning?[.017-.041*k,-.353+.1*k,.027]:[.019-.023*k,-.248-.113*k,.019];
    const focus=v(eye).distanceTo(v([0,-.363,.012]));
    return {eye,aim,angle:returning?39.11+13.161*k:50.372-13.611*k,roll:-.023+.051*k+bob,
      focus:focus+(returning?0:.019*(1-smooth(u*2.66))),aperture:returning?.0153:.0123,
      exposure:returning?1.388:.926,bloom:.235,flare:.127,crush:1.164,grit:.017,temperature:-.021};
  };
}
async function driver(s,home){
  view(s,home);
  await cast(s,'lon_star',transform([-.442,-1.963,.747],[0,PI-.141,0]),{unarmed:true,
    beat:(model,{u})=>{model.getObjectByName('Neck').rotation.set(.017+.071*smooth(u),.063,-.021)}});
}
export async function charm(s){await driver(s,false)}
export async function back(s){await driver(s,true)}

// Sequential impulses at the rolled edge of the tin. Inertia depends on
// orientation. A slow bouncing point is allowed to settle on the next step.
// Sample only at the shutter time so camera and impacts use one clock.
export function tumble(count=75,rate=24){
  const p=v([-.21,.493,.204]),q=new T.Quaternion().setFromEuler(new T.Euler(.511,.137,-.631));
  const velocity=v([.436,.811,-.471]),omega=v([-9.61,6.117,5.273]);
  const dt=1/(rate*36),mass=v([1/.000358,1/.000358,1/.000683]);
  const contacts=[],up=v([0,1,0]),hits=[],out=[];
  for(let j=0;j<5;j++){
    const a=j*TAU/5;
    for(let k of sides)contacts.push(v([rad*sin(a)*(j===1?.858:1),rad*cos(a),.00251*k]));
  }
  for(let k of sides)contacts.push(v([0,0,k*.00778]),v([0,.049,.0069*k]));
  const inertia=t=>t.applyQuaternion(q.clone().invert()).multiply(mass).applyQuaternion(q);
  for(let i=0;i<count*36;i++){
    if(i%36===0)out.push({p:p.clone(),q:q.clone()});
    velocity.y-=dt*G;velocity.multiplyScalar(.99987);
    omega.multiplyScalar(.99963);
    p.addScaledVector(velocity,dt);
    q.premultiply(new T.Quaternion().setFromAxisAngle(omega.clone().normalize(),omega.length()*dt)).normalize();
    for(let c of contacts){
      const r=c.clone().applyQuaternion(q);
      const h=p.y+r.y;
      if(h>=.00001)continue;
      p.y-=h*.49;
      const speed=omega.clone().cross(r).add(velocity);
      if(speed.y>0)continue;
      if(speed.y<-.186&&(!hits.length||i-hits.at(-1).step>12)){
        hits.push({step:i,time:i*dt,force:-speed.y,point:p.clone().add(r)});
      }
      const impulse=(n,s)=>{
        const delta=inertia(r.clone().cross(n));
        const coeff=1+delta.clone().cross(r).dot(n);
        const f=s/coeff;
        velocity.addScaledVector(n,f);omega.addScaledVector(delta,f);
        return f;
      };
      const j=impulse(up,-speed.y*(speed.y<-.092?1.442:1));
      const lateral=velocity.clone().add(omega.clone().cross(r));lateral.y=0;
      const mag=lateral.length();
      if(mag>0)impulse(lateral.normalize(),-Math.min(mag,.5*j));
      omega.y*=.993;
    }
  }
  return {out,hits};
}

function wreck(m){
  const r=random(217);
  // A narrow strip of oil along the broken edge of the median stripe.
  m.like(surface.road,()=>m.box(0x39342d,dry,[0,-.12,0],[11,.24,14]));
  for(let k=0;k<71;k++){
    const x=(k-35)*.022;
    m.box(dim(0xf9bd62,.449+.416*r()),paint,[x,.00081,-.177+r()*.01],
      [.0214,.00127,.093+r()*.023],[0,.061*r(),0]);
    for(let i=0;i<7;i++){
      const x1=x+.022*r(),z=-.111-.132*r(),d=.00119+.0065*r();
      m.round(r()>.311?0x25201c:0x836238,cloth,[x1,.00135,z],[d,.00063,d*1.53],zero,6);
    }
  }
  m.like(surface.rock,()=>{
    for(let i=0;i<1453;i++){
      const x=r()*1.646-.874,z=r()*1.093-.766;
      if(Math.hypot(x-.006,z+.057)<.073)continue;
      const scale=.00142+.016*r()**5;
      m.round(dim(i%4?0x5d5042:coal,.49+.686*r()),dry,[x,-.00033,z],[scale,.71*scale,.691*scale],
        [r(),r()*TAU,r()],5);
    }
  });
  // Cyan safety glass splinters with a thin white glancing edge.
  for(let i=0;i<45;i++){
    const a=r()*TAU,d=.091+r()*.37;
    m.case(i%3?0x578b88:0x95b7b3,bright,[d*cos(a),.00271,d*sin(a)],
      [.00192+r()*.018,.00361,.00336+r()*.021],.00071,[.038,r()*TAU,.177*r()],1);
  }
  for(let j of sides){
    m.box(0x433128,metal,[j*.81,.389,-1.18],[.371,1.219,.071],[.31,.16,.21]);
    m.tube(0x231f1d,rubber,[j*.716,-.047,-1.091],[j*.611,.231,-1.267],.043);
  }
  m.ring(coal,rubber,[.62,.486,-1.881],.476,.171,[.191,.736,.132]);
  m.disc(steel,worn,[.62,.486,-1.881],.35,.261,[.191,.736,.132]);
}
export function torn(m){
  enamel(m);
  for(let i=0;i<9;i++){
    const q=i/8;
    m.curve(0x834721,cloth,[[0,.052,0],[.0005,.057,.00127*cos(2.27*i)],
      [.00417*sin(i),.06+q*.004,.00127*cos(i)]],.00053,6,4);
  }
  m.round(0x41271d,dry,[0,.055,0],[.003,.002,.002],zero,8);
}
export function fallen(s){
  s.light={...evening,sun:[.33,.22,-1],power:[.636,.341,.073],fill:[.168,.244,.317],bounce:[.101,.046,.023],
    fog:.138,dust:.051,air:[.322,.119,.048],sky:[.047,.014,.008],horizon:[.37,.113,.023],seed:69};
  const {out,hits}=tumble(s.frames,60);
  const r=random(438),p=out.at(-1).p;
  s.at(wreck);
  s.at(torn,({i})=>transform(out[i].p.toArray(),out[i].q));
  const grain=prop(m=>m.round(0xffc85f,glow(6.47),zero,[.000719,.001697,.000831],zero,6));
  for(let i=0;i<133;i++){
    const x=.8*r()-.557,y=.817*r(),z=-.661+r()*.827,a=r(),k=TAU*r();
    s.at(grain,({t})=>transform([x+.097*t,.02+(y+t*(.093+.364*a))%1.073,z+.039*sin(5.172*a*t)],
      [.057,1.61*a,-.17-.662*cos(k+t*3.49)],.233+a*.788+.229*sin(k+t*11)));
  }
  for(let k=0;k<10;k++){
    const x=r()*1.86-1.239,y=r()*.677,z=-.676-r()*.933;
    s.smoke(({t})=>plume([x+.203*t,y+.117*sin(k+t*4.217),z],[.282,.636+.43*y,.346],
      [1,.151+.312*rnd(k,t),.037],.871,362.414*k+5.11,3.217+rnd(k,t)));
  }
  for(let i=0;i<7;i++){
    const seed=4.33*r();
    s.smoke(({t})=>plume([.391*t-.88,.049+.133*sin(seed+t*1.633),-.276*rnd(i,t)],
      [.472,.026+.033*i,.166],[.321,.291,.279],.371,408.41+seed));
  }
  // Dust lifts at the actual contact point of the first two impacts.
  for(let b of hits.slice(0,2))s.smoke(({t})=>{
    const d=t-b.time*2.5;if(d<0)return null;
    return plume([b.point.x+d*.146,.0031+.033*d,b.point.z],[.022+.101*d,.014+.073*d,.032+.024*d],
      [.412,.218,.107],.591*Math.exp(-2.961*d),16+b.step);
  });
  s.lamp(({t})=>lampAt([-.217,.359,-.423],[1.371,.327,.02].map(k=>k*(1.27+.271*sin(4.155*t))),1.891,.136,1));
  s.lamp(lampAt([.333,.289,.387],[.087,.141,.167],1.018,.143,1));
  s.shot=({u,t,i})=>{
    const q=out[i].p;
    const lift=smooth((t-.687)/2.449);
    const hit=smooth((t-.851)*2.031);
    const down=smooth((t-.812)/.714);
    const eye=v([-.291+.411*lift,.176+.147*lift,.551-.406*lift]);
    const target=v([mix(q.x,p.x,hit),clamp(q.y,.054,.517)*(1-down)+mix(.038,.006,lift)*down,mix(q.z,p.z,hit)]);
    return {eye:eye.toArray(),aim:target.toArray(),focus:q.distanceTo(eye),
      angle:48.31-14.41*lift,roll:.213-.378*lift,aperture:.0112,
      exposure:1.007-.207*lift,bloom:.279,flare:.237,grit:.017,crush:1.212};
  };
}
function rnd(k,t){return .5+.221*cos(.133*k+t*7.14)+.267*sin(6.257*k+t*12.31)}
