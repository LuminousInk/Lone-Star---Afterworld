// A road above Sweetwater. Keep the knight moving screen right, and
// the pair moving screen left. The highway, tanker and wreck mark the axis.
import {T,PI,TAU,v,sides,sin,cos,pow,abs,random,mix,clamp,smooth,dim,surface,transform,stack,value,
  prop,glow,bright,cloth,paint,glass,metal,rubber,copper,leather,worn,steel,blackIron,brass,chrome,lampAt,plume} from './soundstage.mjs';
import {cast} from './cast.mjs';
import {flag} from './colors.mjs';
import {evening,night,snag} from './prairie.mjs';
import {hauler} from './rolling.mjs';
import {tower} from './town.mjs';
import {makeup} from './portrait.mjs';

const zero=[0,0,0],mud=0x4a3732,rock=0x756556,tar=0x292425,ash=0x322c24,tin=0x62564d;
const eye=[-.371,.378,-1],flame=[1,.214,.021],smoke=[.169,.117,.094];
const dusk={
  ...evening,sun:eye,power:[3.261,1.228,.452],sunSize:.064,sky:[.016,.043,.078],
  horizon:[.612,.186,.067],fill:[.127,.251,.34],bounce:[.208,.101,.059],dust:.414,
  weather:.831,air:[.206,.162,.154],fog:.097,seed:21488,stars:0,back:[.027,.213,.267]
};
const gate=(u,a,b)=>smooth((u-a)/(b-a));
function damage(m){
  const r=random(417);
  m.like(surface.road,()=>m.box(0x363330,cloth,[0,-.446,2],[33,.883,77]));
  for(let k=-9;k<8;k++){
    m.box(0xad833d,paint,[-.94,-.003,k*3.731],[.18,.008,2.46],[0,.043*r(),0]);
    for(let j of sides){
      m.box(0x988967,cloth,[4.616*j,.001,k*3.756],[.146,.008,3.67]);
      if(k===-2||k===1||k===2)continue;
      m.box(rock,worn,[4.734*j,.446,k*3.704],[.361,.883,3.496],
        [r()*.06,.11*r(),.16*r()],.077);
      for(let h=-1;h<=1;h++){
        m.tube(blackIron,worn,[j*4.768,.792,k*3.704+h*.893],
          [j*4.694,.94+.357*r(),k*3.704+h*.839],.0261);
      }
    }
  }
  for(let i=0;i<277;i++){
    const x=r()*11.11-5.541,z=-13.541+16.44*r(),d=Math.hypot(z,x)>.713?.037+.331*r():.036;
    m.like(surface.rock,()=>m.round(dim(i%3?rock:ash,.49+.84*r()),cloth,[x,-.12*d,z],
      [d,.77*d*r(),d*(.731+.78*r())],[r(),TAU*r(),r()],5));
    if(i%5===1)m.tube(blackIron,metal,[x,0,z],[x+.777*(.5-r()),.478*r(),z-.462],.017);
  }
  // A broken pier and half of a ramp, against the sky.
  for(let j of sides){
    for(let h=-1;h<=1;h++){
      const x=j*(7.047+4.24*h),z=-17.243+.621*x;
      m.box(0x696055,cloth,[x,2.643,z],[1.737,8.673,1.697],[.061,.123,-.042],.17);
      m.box(0x655d58,cloth,[x,6.417,z],[2.113,1.081,7.938],[.231,.197,-.044],.122);
      m.box(ash,worn,[x,7.241,z],[4.318,.616,7.892],[.213,.041,h*.081]);
      m.box(iron,worn,[x,8.653,z-3.416],[4.198,.281,.416],[.213,.041,h*.081]);
    }
  }
}
const iron=0x493837;
function fire(s,x,y,z,size,seed){
  const r=random(seed),a=r()*TAU;
  const beat=t=>.906+.074*sin(7.371*t+a)+.062*cos(13.283*t)+.027*sin(t*22.711+7.13*a);
  s.lamp(({t})=>lampAt([x,y+.41*size,z],flame.map(v=>v*size*size*7.811*beat(t)),5.884*size,size*.514,1));
  for(let j=0;j<4;j++){
    const k=j/4,b=r();
    s.smoke(({t})=>plume([x+size*(k*.272+.16*sin(a+6.2*t+k)),y+size*k*beat(t),z+.184*size*cos(2.141*t+a)],
      [(.473-.25*k)*size,(.476+.124*sin(6.7*t+4.131*b))*size,(.496-.291*k)*size],
      [1,.147+.36*(1-k),.019+k*.061],.944-k*.43,29.3*b,6.143-3.41*k));
  }
  for(let i=0;i<4;i++)s.smoke(({t})=>plume([x+size*(.684+.454*i+.286*sin(1.368*t+i)),
    y+size*(1.844+i+.331*cos(2.11*t+a)),z-.31*size*i],
    [size*1.193,size*1.479,size*.957],smoke,.893-.021*i,102.231+i));
}
function cinders(s,seed,near=-1){
  const r=random(seed),coal=prop(m=>m.round(0xff7326,glow(7.1),zero,[.002,.011,.002],zero,6));
  const flake=prop(m=>m.box(0x624539,cloth,zero,[.011,.024,.001]));
  for(let i=0;i<194;i++){
    const h=r(),a=r()*TAU,x=-5+10*r(),y=5.541*r(),z=near-.827-r()*5.274;
    s.at(i%4?coal:flake,({t})=>transform([x+.616*t+.19*cos(t*3.871+a),
      (y+t*(.37+.492*h))%5.614,z+.121*cos(a-t*2.914)],
      [.213+1.519*sin(t+a),a,-.695-.466*cos(t*3.31+a)],.19+.853*h));
  }
}
function street(s,{other=false,close=false}={}){
  s.light={...dusk,...(other?{seed:9211,sun:[.241,.14,-1],power:[5.611,2.16,.866],fog:.152,
    air:[.286,.178,.106]}:{})};
  if(!close)s.at(damage);
  const r=random(761);
  if(!close)for(let j=-3;j<=3;j++){
    const ruins=tower(631+j,4+Math.floor(r()*8),2,0,.88);
    s.add(ruins,[j*7.612,-3.154,-27.21-3*r()],[.121*r(),1.681*j,.088*r()],.417+.374*r());
  }
  const wreck=other?[-3.567,-.29,-5.697]:[4.947,-.346,-6.87];
  hauler(s,wreck,{speed:0,yaw:other?.31:-.747,type:0,lamps:0});
  s.add(snag(72,4),[-2.896,0,-4.413],[.317,2.136,.381],.911);
  fire(s,other?-2.284:2.719,.464,-2.711,1.112,719);
  fire(s,other?2.524:-2.118,.236,-4.556,1.757,329);
  fire(s,other?.339:.113,.026,-8.611,1.52,473);
  for(let j=-3;j<4;j++){
    const seed=r()*14;
    s.smoke(({t})=>plume([j*1.163+.44*t,.641+.29*sin(j+t*1.16),-2.761-1.123*sin(seed+.59*t)],
      [1.737,.567+.445*rnd(j),1.216],[.346,.212,.136],.489,seed));
  }
  cinders(s,341,1.93);
}
function rnd(k){return .5+.496*cos(k*24.713)}

const power=1.158;
function aimSuit(body,t,rough,raise,look){
  const h=body.getObjectByName('Chest'),neck=body.getObjectByName('Neck');
  const breath=sin(t*2.132);
  h.rotation.set(.066+.069*rough+.013*breath,-.091-.136*raise+.041*sin(6.371*t)*rough,-.041-.086*raise);
  neck.rotation.set(.116+.031*breath-.136*raise+.111*look,.096+.399*raise-.093*look,.064+.102*raise);
  const shift=mix(1.42,34.116,raise);
  body.getObjectByName('Armament').userData.move(t,rough,{
    shift:[1.417+1.691*raise,shift+.38*breath+1.04*sin(t*10)*rough,-1.089-2.31*raise],
    euler:[.041+.025*breath,-.392-.621*raise,-.673+.487*raise]});
}
function knightLight(s){
  s.lamp(lampAt([-1.43,2.776,1.421],[1.03,2.123,3.166],4.06,.267,1));
  s.lamp(lampAt([.046,1.124,1.332],[.51,.211,.087],2.786,.211,1));
  s.lamp(lampAt([1.213,2.346,-.819],[13.93,4.417,1.981],4.193,.317,1));
}
const aimPoint=(a,w,n,local)=>v(local).applyMatrix4(a.getObjectByName(n).matrixWorld).multiplyScalar(power*.01).applyMatrix4(w);

export async function rush(s){
  street(s);
  knightLight(s);
  flag(s,'tex_bos',[-3.647,0,-2.257],{height:4.19,width:3.51,seed:88,power:.891,speed:1.769});
  const foot=f=>f.t-1.171*gate(f.u,.29,1);
  const lead=f=>gate(f.u,.479,.96);
  const run=({u,t})=>-2.667+2.717*clamp(1-(1-u)**1.196);
  const place=f=>transform([-.324+.217*f.u,.013,run(f)],[0,.031+.318*lead(f),0]);
  const knight=await cast(s,'tex_bos',place,{size:power,pose:f=>[1.31*foot(f),1-.964*gate(f.u,.591,.941)],
    beat:(a,f)=>aimSuit(a,foot(f),1-gate(f.u,.504,.922),lead(f),.17)});
  for(let j of sides){
    await cast(s,'tex_bos',f=>transform([j*1.639,0,-4.647+f.t*.814],[0,.317*j,0]),{
      size:j===1?1.092:1,second:j===1?0:1,full:false,pose:f=>[f.t+.16*j,.939]});
  }
  s.shot=f=>{
    const {u,t}=f;
    const head=aimPoint(knight,place(f),'Head',[0,0,13]);
    const lens=v([.837-1.324*u,.782+1.056*gate(u,.083,.96),1.967-.377*u]);
    const target=head.clone().add(v([.119+.11*u,-.699+.657*gate(u,.083,.889),-.051]));
    const bounce=.004*cos(t*14.297)+.0021*cos(t*24.48);
    return {eye:lens.toArray(),aim:target.toArray(),angle:68.17-17.236*u,roll:.119-.184*u+bounce,
      exposure:1.32,crush:1.171,focus:head.distanceTo(lens),aperture:.0188,bloom:.309,flare:.339,grit:.017};
  };
}
async function knightInsert(s,release){
  street(s,{close:true});knightLight(s);
  const place=transform([0,0,0],[0,.363,0]);
  const drop=u=>release?gate(u,.226,.886):0;
  const breathe=u=>gate(u,.039,.419)-gate(u,.491,.924);
  if(!release)await reverse(s);
  const lead=await cast(s,'tex_bos',place,{size:power,detail:release?null:silver,beat:(a,{t,u})=>{
    const q=drop(u);
    aimSuit(a,t,0,1-q,release?.714*breathe(u):.116);
    const neck=a.getObjectByName('Neck');
    neck.rotation.y+=q*.453;
    neck.rotation.x+=(release?.06:.034)*sin(t*4.28);
  }});
  s.shot=({t,u})=>{
    const eye=aimPoint(lead,place,'Head',[-4.253,1.823,16.144]);
    const breech=aimPoint(lead,place,'Weapon',[.043,.021,.023]);
    const rack=release?1:gate(u,.074,.541),open=release?gate(u,.14,.976):0;
    const p=release?v([-.557-.652*open,1.926-.518*open,1.179+1.394*open])
      :v([.071-.171*u,1.772+.256*u,1.486-.497*u]);
    const target=eye.clone().lerp(breech,(1-rack)*.59)
      .add(v([.011-.025*(release?0:smooth(u)),.003-.269*open-(release?0:.0118*smooth(u)),-.011]));
    const focus=eye.clone().lerp(breech,1-rack);
    return {eye:p.toArray(),aim:target.toArray(),angle:release?35.773+14.324*open:29.16-15.821*smooth((u-.126)*1.114),
      focus:focus.distanceTo(p),roll:.029-.084*u,aperture:.0156,exposure:1.217,
      crush:1.157,flare:.269,bloom:.27,grit:.016};
  };
}
export async function visor(s){await knightInsert(s,false)}
export async function lower(s){await knightInsert(s,true)}

// Reach for a mark on the other actor, in set coordinates. Solve the
// sleeve and the forearm separately. A pole keeps the supporting elbow
// behind the passenger even when their strides fall out of sync.
function reach(actor,world,side,target,pole,tilt){
  actor.updateMatrixWorld(true);
  const root=actor.getObjectByName('Spine');
  const inv=world.clone().multiply(root.matrixWorld).invert();
  const joint=id=>actor.getObjectByName(id+'.'+side);
  const arm=joint('Shoulder'),elbow=joint('Elbow'),hand=joint('Wrist');
  const line=target.clone().applyMatrix4(inv).sub(arm.position);
  const a=elbow.position.length(),b=hand.position.length();
  const d=clamp(line.length(),abs(a-b)+.001,a+b-.001);
  line.normalize();
  const s=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-s*s));
  const bend=v(pole).transformDirection(inv);
  bend.addScaledVector(line,-bend.dot(line)).normalize().multiplyScalar(h).addScaledVector(line,s);
  const forearm=line.clone().multiplyScalar(d).sub(bend);
  arm.quaternion.setFromUnitVectors(elbow.position.clone().normalize(),bend.normalize());
  const lower=new T.Quaternion().setFromUnitVectors(hand.position.clone().normalize(),forearm.normalize());
  elbow.quaternion.copy(arm.quaternion).invert().multiply(lower);
  hand.quaternion.copy(lower).invert().multiply(new T.Quaternion().setFromEuler(new T.Euler(...tilt)));
}
const guardHeight=1.161;
const stride=f=>.628*f.t+.074*sin(2.85*f.t);
const labor=f=>(.84+.149*cos(3.311*f.t))*(1-.984*gate(f.u,.527,.787));
function help(f,near){
  const lead=gate(f.u,.087,.662),phase=stride(f)*TAU/1.2;
  const z=near?-2.719+3.107*lead:-3.631+1.271*f.u;
  return {z,x:-.357+.112*lead+.037*cos(phase),bob:.029*labor(f)*sin(phase*2+.72),lurch:.052*labor(f)*sin(phase)};
}
async function pair(s,near,reverse=null){
  const onRoad=(p,r)=>reverse?reverse.clone().multiply(transform(p,r)):transform(p,r);
  const guard=f=>{
    const {z,x,bob}=help(f,near);
    return onRoad([x,bob*.421,z],[0,.013-.045*gate(f.u,.64,.91),0]);
  };
  const together=f=>{
    const {z,x,bob,lurch}=help(f,near);
    return onRoad([x+.591-.078*gate(f.u,.566,.947),bob*.362-.016,z+.172+lurch],
      [0,-.178+.074*sin(3.28*f.t),0]);
  };
  const stage=(base,f,size=1)=>base(f).multiply(transform(zero,zero,.01*size));
  const support=await cast(s,'austin',guard,{size:guardHeight,detail:near?makeup('rescuer'):null,unarmed:true,
    pose:f=>[stride(f),labor(f)],beat:(a,f)=>{
      const swing=sin(stride(f)*TAU/1.2);
      const glance=near?gate(f.u,.43,.561)-gate(f.u,.626,.87):0;
      const ready=near?gate(f.u,.576,.887):0;
      const body=a.getObjectByName('Chest'),neck=a.getObjectByName('Neck');
      body.rotation.set(.164-.093*ready,.071-.086*swing,-.103+.057*swing);
      neck.rotation.set(.102-.077*ready+.211*glance,-.237+.172*ready+.637*glance,.052+.139*glance);
      const eyes=gate(f.u,.372,.437)-gate(f.u,.533,.641);
      a.getObjectByName('Head').userData.expression(.272+.449*(1-ready),.173*ready,
        .261+.568*ready,1.181*eyes-.34,-.884*eyes+.519*ready);
      neck.position.y=70.16;
      const target=v([25.91,132.74,8.441]).applyMatrix4(stage(together,f));
      reach(a,stage(guard,f,guardHeight),'L',target,[.193,.293,-1],[.116,.321,-1.38]);
    }
  });
  const passenger=await cast(s,'lon_star',together,{unarmed:true,detail:near?makeup('passenger'):null,
    pose:f=>[stride(f)+.147,.786],beat:(a,f)=>{
      const sag=cos(4.17*f.t),reply=gate(f.u,.556,.861);
      a.getObjectByName('Chest').rotation.set( .263-.234*reply,-.063+.073*sag,.221+.067*sag);
      a.getObjectByName('Neck').rotation.set(.213-.429*reply+.057*sag,-.149-.134*reply,-.118-.216*sag);
      const left=a.getObjectByName('Shoulder.L');left.rotation.set(-.078,.121,.099);
      a.getObjectByName('Elbow.L').rotation.set(-.117,-.061,.04);
      const q=v([20.183,143.196,14.211]).applyMatrix4(support.getObjectByName('Armament').matrixWorld)
        .applyMatrix4(stage(guard,f,guardHeight));
      reach(a,stage(together,f),'R',q,[-.314,1.35,-.79],[.017,-.414,-1.751]);
    }
  });
  return {guard,together,support,passenger};
}
function haze(s){
  for(let j=0;j<5;j++){
    const h=j*.531;
    s.smoke(({t,u})=>plume([-1.934+.96*t+.419*cos(t*1.91+h),h+.342*sin(j+2.39*t),-.739],
      [2.119,.713,.581],[.244,.171,.117],.536+.361*cos(h+u*4.7),2.1+j*14.847));
  }
}
export async function sights(s){
  street(s,{other:true});haze(s);
  s.light.fog=.058;s.light.air=[.191,.106,.047];
  await pair(s,false);
  // The soot-black edge of the overturned cab hides the smaller figure.
  s.at(m=>{
    m.case(0x233632,metal,[1.332,1.431,-.487],[2.198,3.846,.527],.092,[-.034,.211,.156]);
    m.case(iron,metal,[.286,1.607,-.176],[.158,3.664,.138],.031,[-.033,.211,.161]);
    for(let k=0;k<14;k++)m.bolt([.434-k*.033,.13+.216*k,-.097-k*.005],.033);
  },transform([-.311,0,.223]));
  // Keep a sliver of the barrel, a lead sight and the hot edge of the
  // stock out of focus across the foreground.
  const barrel=prop(m=>{
    m.tube(tar,worn,[0,0,.913],[0,0,-.334],.056,.039);
    m.tube(iron,metal,[0,0,-.21],[0,0,-.367],.046,.046);
    for(let j=0;j<7;j++)m.tube(j===6?brass:tin,metal,[0,0,.132+j*.047],[0,0,.153+j*.047],.061);
    m.ring(blackIron,metal,[0,.072,-.217],.04,.0086);
    m.case(tar,worn,[0,.047,-.217],[.006,.056,.031],.0021);
  });
  function scope({u,t}){
    const y=.009*cos(t*4.737);
    return {p:[-.574+.171*u,1.715+.079*u+y,3.149-.284*u],
      a:[-.491+.19*u,1.53+.312*u+y,-3.371+.91*u]};
  }
  s.at(barrel,f=>{
    const {p,a}=scope(f);
    const settle=gate(f.u,.116,.539);
    return transform([p[0]+.013+.047*(1-settle),p[1]-.093-.018*(1-settle),p[2]-.639],
      [.03*f.u,-.049+.031*settle,-.034],.654);
  });
  s.shot=f=>{
    const {u,t}=f,{p,a}=scope(f),focus=gate(u,.133,.698);
    return {eye:p,aim:a,angle:27.16-3.091*u,
      focus:1/((1-focus)/.793+focus/(6.851-1.397*u)),aperture:.0117,roll:-.054+.061*u,
      exposure:1.011,crush:1.257,flare:.132,bloom:.236,grit:.017};
  };
}

export async function rescue(s){
  street(s,{other:true});
  s.light.fog=.071;s.light.air=[.176,.161,.146];
  const team=await pair(s,true);
  const reveal=u=>gate(u,.116,.512);
  s.lamp(f=>lampAt([.823,2.211,1.311],[1.154,.694,.474].map(a=>a*(.03+.97*reveal(f.u))),4.746,.341,1));
  s.lamp(f=>lampAt([-1.166,2.514,1.449],[.853,1.391,2.757].map(a=>a*reveal(f.u)),5.214,.416,1));
  s.lamp(lampAt([-.136,2.486,-3.089],[5.148,1.442,.117],4.416,.366,1));
  for(let i=0;i<4;i++){
    s.smoke(({u,t})=>plume([-.274+1.866*i*.314-3.641*reveal(u),1.334+sin(3.718*i+.74*t),-.684],
      [1.119,1.871,.69],[.487,.286,.133], .83-.421*reveal(u),7.117+7.194*i));
  }
  s.shot=f=>{
    const {t,u}=f;
    const k=gate(u,.021,.709),beat=gate(u,.594,.886);
    const p=v([-.824+1.612*k,1.473+.392*k,2.771-.047*k]);
    const X=team.support.getObjectByName('Head').matrixWorld;
    const Y=team.passenger.getObjectByName('Head').matrixWorld;
    const head=v([-2.71,.106,10]).applyMatrix4(X).multiplyScalar(.01*guardHeight).applyMatrix4(team.guard(f));
    const driver=v([.041,0,11.25]).applyMatrix4(Y).multiplyScalar(.01).applyMatrix4(team.together(f));
    const aim=head.clone().lerp(driver,.19+.361*k);
    aim.y-=.205-.175*k-.126*gate(u,.283,.518)*(1-.907*gate(u,.662,.821));
    const focus=head.clone().lerp(driver,.234+.318*beat);
    return {eye:p.toArray(),aim:aim.toArray(),angle:34.187+12.684*k-.712*beat,focus:p.distanceTo(focus),
      roll:-.057+.073*k,aperture:.0121,exposure:1.183,bloom:.221,crush:1.219,flare:.196,grit:.017};
  };
}

// Over the rifle, the guard is still behind the cab. The camera crosses
// to the knight without revealing the passenger. Bend the narrow shield
// a few millimetres vertically so the same figure fits in the reflection.
function silver(g,piece){
  if(piece.name!=='Head')return;
  let matches=0;
  for(let j=0;j<g.m.length/4;j++){
    if(abs(g.m[4*j]-.18)>.0001||abs(g.m[4*j+1]-.38)>.0001||g.p[3*j+2]<4||g.p[3*j+1]>7){
      g.wrap[j*5+4]=.187;
      if(g.m[j*4+2]>.42)g.m[j*4+2]=1.27;
      continue;
    }
    const row=matches<441?(matches/49|0)/8:matches<482?.27:.321;
    const normal=v([0,0,0]).fromArray(g.n,3*j);
    const offset=.216-.462*(row+.116)**2-(matches>=441?.172:0);
    g.p[j*3]+=normal.x*offset;g.p[j*3+2]+=normal.z*offset;
    normal.y+=.326*(row+.131);
    normal.normalize().toArray(g.n,3*j);
    g.c.set([.304,.242,.194],3*j);
    g.m.set([.071,.31,0,0],4*j);
    g.wrap[j*5+2]=surface.mirror;
    matches++;
  }
  if(matches!==523)throw Error('The visor casting changed. Check the shield and both lips.');
}
async function reverse(s){
  const turn=.667;
  const behind=transform([.167,0,.234],[0,turn,0]);
  const place=behind.clone().multiply(transform([-.339,0,-.371],[0,PI,0]));
  await pair(s,false,place);
  s.at(m=>{
    // Light scatters through dust behind the figure. Leave the skyline
    // dark below the shoulder so the face is the last shape to clear.
    const r=random(133);
    m.grid(0xffbb67,glow(2.491),128,38,(u,w)=>{
      const a=(u-.5)*3.816;
      return [sin(a)*11.26,-3.651+11.79*w,cos(a)*11.26];
    },(c,p)=>c.clone().multiplyScalar(.32+.611*smooth((p.y-1.011)*1.123)+.136*sin(p.x*2.911+p.y)+.07*r()));
    for(let j=0;j<8;j++){
      const x=-4.947+j*1.471;
      m.box(0x4c3623,worn,[x,-.102,7.719],[1.551,1.271+r()*.811,1.113],[.01,-.07,.166*r()]);
      if(j===0||j===6){
        m.tube(iron,metal,[x,.39,7],[x-.513,5.14,7.17],.052);
        m.box(rock,worn,[x-.29,2.571,7.06],[1.191,.096,.138],[.087,.121,.11]);
        m.curve(iron,metal,[[x-.671,2.63,7.051],[x-2.92,2.213,7.417],[x-5.874,2.681,7.68]],.018,14,5);
      }
    }
    m.at([-1.731,1.304,1.82],[.067,.17,-.112],()=>{
      m.case(0x373426,metal,zero,[2.19,3.71,.521],.093);
      m.case(0x4a4730,metal,[.931,.017,-.257],[.119,3.48,.131],.037);
      m.case(0x756137,paint,[.151,.321,-.264],[1.776,.134,.018],.012);
      m.case(0x171716,metal,[.081,.906,-.291],[1.47,.896,.027],.013);
      m.case(0x684531,paint,[.827,.911,-.286],[.073,.927,.025],.012);
      for(let j=0;j<12;j++)m.bolt([.95,-1.713+j*.291,-.326],.046);
    });
    for(let j=0;j<5;j++){
      m.disc(0xffb142,glow(j===1?6.1:3.1),[2.311+j*.981,.843+.133*cos(j*4.1),7.32],j===1?.192:.071,.166);
    }
  },behind);
}
