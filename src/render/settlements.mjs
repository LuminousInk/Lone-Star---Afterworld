// Architectural details share the same instanced primitives as the walls.
// Plans are expressed in thousandths of a tabletop unit.
import * as T from '../../vendor/three.module.min.js';
const {sin,cos,PI}=Math,tau=2*PI;
const stone=0xc69767,bronze=0xb76936,brass=0xd9a449,iron=0x43484a,steel=0x777865,roof=0x38595a,
  tile=0x973e21,cedar=0x76412a,bone=0xf5d7a2,black=0x272820,coal=0x262326,glass=0x263534,lamp=0xffc363;
const unit=a=>a*.001,point=p=>p.map(unit);
function hardware(k){
  return {
    box:(c,x,y,z,w,h,d,rot,lit)=>k.block(c,unit(x),unit(y),unit(z),unit(w),unit(h),unit(d),rot,lit),
    shaft:(c,x,y,z,r,h,rot)=>k.cylinder(c,unit(x),unit(y),unit(z),unit(r),unit(h),rot),
    strut:(c,a,b,d)=>k.beam(c,point(a),point(b),unit(d))
  };
}
const globe=new T.IcosahedronGeometry(1,1).getAttribute('position');
// Reunion Tower's observation deck is surrounded by an open triangular
// lattice. Deduplicate shared edges so all lights and bars remain distinct.
export function reunion(k){
  const {box,shaft,strut}=hardware(k),x=43,z=-62;
  shaft(steel,x,165,z,14,275);
  for(let i=0;i<3;i++){
    const a=i*tau/3;
    const a1=x+13*sin(a),b=z+13*cos(a);
    shaft(stone,a1,153,b,7.4,258);
    shaft(bronze,a1,277,b,8.5,7);
    box(black,a1+6.9*sin(a),201,b+6.9*cos(a),3,142,2,[0,a,0]);
    for(let j=0;j<6;j++)box(lamp,a1+7.9*sin(a),156+j*18,b+7.9*cos(a),2.1,7,2,[0,a,0],true);
  }
  shaft(iron,x,301,z,27,38);
  shaft(bronze,x,315,z,34,14);
  for(let j=0;j<3;j++){
    const y=313+j*13,r=j===1?41:36;
    shaft(glass,x,y,z,r,12);
    shaft(steel,x,y+6,z,r+1.6,2.4);
    for(let i=0;i<24;i++){
      const a=tau*i/24;
      box((i+j)%4?lamp:0x613d25,x+r*sin(a),y,z+r*cos(a),6.6,6.4,1.8,[0,a,0],(i+j)%4!==0);
    }
  }
  shaft(roof,x,348,z,28,9);shaft(iron,x,356,z,17,8);
  shaft(black,x,371,z,2.4,31);
  const nodes=new Set(),edges=new Set();
  const vertex=i=>[x+globe.getX(i)*57,326+globe.getY(i)*57,z+globe.getZ(i)*57];
  for(let i=0;i<globe.count;i++){
    const p=vertex(i),q=vertex(i%3===2?i-2:i+1);
    const id=p.join(),link=[id,q.join()].sort().join('|');
    if(!edges.has(link)){strut(steel,p,q,1.32);edges.add(link)}
    if(!nodes.has(id)){box(bone,...p,3.25,3.25,3.25,[.3,.28,.23],true);nodes.add(id)}
  }
}
function ramparts(k,r,fortified){
  const {box,strut}=hardware(k),h=fortified?88:47;
  for(let i=0;i<18;i++){
    if(i%9===0)continue;
    const a=tau*i/18,w=r*.33;
    const place=(u,v,d=8)=>[u*cos(a)+(r*.93+d)*sin(a),v,-u*sin(a)+(r*.93+d)*cos(a)];
    for(const j of [-1,1]){
      box(j>0?steel:iron,...place(w*.24*j,21+h*.5),w*.411,h*.88,2,[0,a,0]);
      box(coal,...place(w*.248*j,21+h*.68,10),w*.25,5.2,2,[0,a,0]);
      box(stone,...place(w*.248*j,24+h*.68,11),w*.32,1.7,2,[0,a,0]);
      strut(bronze,place(j*4.5,24,11),place(j*w*.44,19+h*.62,11),2.3);
      box(iron,...place(w*.46*j,20+h*.5,9),2.8,h+1,5,[0,a,0]);
    }
    if(i%3===1){
      box(iron,...place(0,25+h,9),14,10,11,[0,a,0]);
      box(lamp,...place(0,26+h,15),8,4,1.6,[0,a,0],true);
    }
  }
  const z=.91*r;
  for(const side of [-1,1]){
    box(iron,side*50,99,z+13,30,21,13);
    box(glass,side*50,100,z+20,22,12,2);
    for(let n=-1;n<=1;n++)box(lamp,side*50+n*6.7,101,z+22,4.85,7,1.5,undefined,true);
    box(cedar,side*50,87,z+18,34,5,12);
    for(const j of [-1,1]){
      box(iron,side*50+j*12,55,z+17,3,58,4);
      strut(black,[side*50+j*12,35,z+17],[side*50-j*12,76,z+17],2);
    }
    box(steel,side*50,121,z,28,3,33);
    box(black,side*50,123,z,23,4,26);
    for(let j=-1;j<=1;j++)box(iron,side*50+j*8,126,z,2,4,23);
    box(black,side*33,55,z+6,5,62,12);
    box(tile,side*33,57,z+10,9,44,8);
  }
  box(iron,0,103,z,84,16,15);
  box(black,0,103,z+8,69,12,3);
  for(let i=-5;i<=5;i++)
    box(i%2?stone:brass,i*6,103,z+10,3.4,11,2,[0,0,-.47]);
  for(let j=0;j<4;j++)box(j%2?cedar:bronze,0,27,z+j*6,60,4,5.75);
}
function waterTank(k){
  const {box,shaft,strut}=hardware(k),x=99,z=57;
  for(const y of [158,169,193,210])shaft(y===169||y===193?bronze:iron,x,y,z,44.5,2.6);
  shaft(iron,x,210,z,51,3);
  shaft(steel,x,238,z,5,6);shaft(iron,x,242,z,6.6,2);
  for(let i=0;i<12;i++){
    const a=tau*i/12,s=sin(a),c=cos(a);
    strut(roof,[x+48*s,211,z+48*c],[x,239,z],1.7);
    box(i%3?steel:brass,x+43*s,184,z+43*c,2,51,1.9,[0,a,0]);
    const b=(i+1)*tau/12;
    strut(black,[x+52*s,169,z+52*c],[x+52*sin(b),169,z+52*cos(b)],1.3);
    box(iron,x+52*s,162,z+52*c,1.5,15,1.5);
  }
  for(let j=0;j<15;j++)box(steel,x,36+12*j,z+47,15,1.86,3);
  for(const a of [-1,1])shaft(iron,x+7*a,122,z+47,1.52,187);
  shaft(bronze,x+35,84,z+9,4.5,122);
  for(const y of [41,83,115])shaft(steel,x+35,y,z+9,5.3,4);
}
function depot(k){
  const {box,shaft,strut}=hardware(k);
  for(const j of [-1,1]){
    for(let n=-3;n<=3;n++){
      box(n%3?bronze:tile,-72+27*j,116,67+n*13,62,3,2.8,[0,0,-j*.37]);
    }
    box(cedar,-72+j*21,56,110,3,53,9);
    box(black,-72+j*33,80,109,10,13,2.8);
    box(lamp,-72+j*33,81,111,6,9,1,undefined,true);
  }
  for(let i=0;i<6;i++)box(steel,-72,35+i*7.4,112,37,6,2);
  box(tile,-72,92,118,63,4,23,[.22,0,0]);
  for(const x of [-99,-45])strut(iron,[x,70,109],[x,88,126],2.8);
  shaft(iron,-96,179,44,12,3);
  for(let i=0;i<3;i++){
    const x=-111+i*19,z=121+i%2*4;
    box(cedar,x,34,z,17,19,15);
    for(const j of [-1,1])box(steel,x+j*5,34,z,2,19.6,16);
  }
}
export function addDetails(k,r,walls,depotOpen){
  ramparts(k,r*1000,walls);
  waterTank(k);if(depotOpen)depot(k);
}

function vats(k){
  const {shaft,box,strut}=hardware(k);
  for(const [x,sign] of [[-68,-1],[73,1]]){
    const z=-16;
    // A lip, maintenance walk and a partial steel grate over each vat.
    shaft(iron,x,260,z,64,4);
    shaft(0x689e2e,x,263,z,57,3);
    for(let i=0;i<16;i++){
      const a=tau*i/16,b=tau*(i+1)/16;
      const rim=(t,y,r=63)=>[x+r*sin(t),y,z+r*cos(t)];
      if(i%2===1)strut(steel,rim(a,254),rim(a,280),2.3);
      for(const y of [273,280])strut(i%3?brass:iron,rim(a,y),rim(b,y),1.9);
      if(i%2===0)strut(steel,rim(a,60,60),rim(a,245,60),3.4);
      if(i%2===0)box(0xb3ef68,x+sin(a)*42,265,z+cos(a)*43,4,1,14,[0,a,0],true);
    }
    for(let j=-5;j<5;j++){
      const len=2*Math.sqrt(53**2-(j*9.7)**2);
      box(iron,x+j*9.7,267,z-len*.24,3,3,len*.52);
    }
    const u=x+sign*78;
    shaft(bronze,u,141,z+8,7,209);
    shaft(iron,u,253,z+8,11,17);
    for(const y of [63,100,180,226])shaft(iron,u,y,z+8,9.2,7);
    strut(bronze,[u,253,z+8],[x+sign*48,253,z+8],10);
    strut(iron,[x,297,z-7],[x,300,z-7],19);
  }
  box(coal,0,89,128,66,38,3);
  for(let i=0;i<6;i++){
    const width=[49,20,37,48,31,24][i];
    box(0xcbf68e,width*.5-27,100-4.6*i,130,width,2.1,1.8,undefined,true);
  }
  shaft(iron,0,116,111,3,42);
  for(const j of [-1,1]){
    strut(bronze,[j*43,54,118],[j*57,66,108],6);
    box(steel,j*25,61,131,12,8,6);
    box(j===1?0xafff72:tile,j*25,61,135,8,5,3,undefined,true);
  }
}
function theAlamo(k){
  const {box,strut,shaft}=hardware(k);
  for(const i of [-1,1]){
    const x=64*i;
    box(stone,x,112,134,27,2,4);box(bone,x,153,134,21,4,6);
    box(cedar,x,135,135,2.5,33,3);
    box(cedar,x,137,135,13,2.5,3);
    for(const y of [52,69,164,178])box(stone,38*i,y,141,21,5,16);
    box(cedar,i*11,87,138,21,76,6);
    for(let j=0;j<3;j++)box(black,11*i,58+23*j,141,18,2.6,2);
    shaft(brass,5*i,91,143,2.3,2,[PI/2,0,0]);
  }
  for(let j=0;j<13;j++){
    const a=PI*(j+.5)/13;
    box(j%2?stone:bone,27*cos(a),126+27*sin(a),141,7,8,9,[0,0,a+PI/2]);
  }
  box(stone,0,168,137,83,6,13);
  box(cedar,0,205,141,20,18,4);
  for(let j=0;j<3;j++)strut(brass,[-9,201+j*5,144],[9,201+j*5,144],1);
  for(let j=0;j<4;j++)box(stone,0,27+4*j,163-j*6,73-j*6,6,7);
}
function dome(k){
  const {box,shaft}=hardware(k);
  for(let i=0;i<16;i++){
    const a=tau*i/16;
    box(0x44302b,62*sin(a),194,62*cos(a)-15,11,29,4,[0,a,0]);
    box(0xfacd79,63*sin(a),197,63*cos(a)-15,6,17,4,[0,a,0],true);
  }
  for(let j=-3;j<=3;j++){
    shaft(bone,j*22,47,40,7,6);shaft(stone,j*22,152,40,7,7);
    if(j!==3)for(const y of [70,118])box(black,j*22+11,y,33,10,24,4);
  }
  for(let j=0;j<4;j++)box(stone,0,27+4*j,72-j*6,153-j*6,5,7);
}
function vault(k){
  const {box,shaft}=hardware(k);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    box(i%2?steel:brass,99*sin(a),125+98*cos(a),81,14,18,16,[0,0,-a]);
  }
  for(const j of [-1,1]){
    box(iron,108*j,82,63,14,104,28);
    shaft(steel,108*j,103,81,7,78);
    for(const y of [66,90,138])shaft(brass,108*j,y,81,8.4,5);
  }
}
function mill(k){
  const {box,shaft,strut}=hardware(k);
  for(const x of [43,116]){
    for(const y of [76,145,226,238])shaft(iron,x,y,-74,37,3);
    for(let i=0;i<4;i++){
      const a=tau*i/4;
      strut(steel,[x+36*sin(a),36,-74+36*cos(a)],[x+36*sin(a),239,-74+36*cos(a)],3);
    }
  }
  for(let i=0;i<5;i++)box(i%2?bone:tile,-43+i*13,76,153,13,4,43,[.24,0,0]);
  for(const x of [-43,9])shaft(iron,x,50,170,2.2,49);
}
export function localDetails(k,id){
  const plan=({stockton:vats,san_antonio:theAlamo,austin:dome,abilene:mill,junction:vault})[id];
  if(plan)plan(k);
}
