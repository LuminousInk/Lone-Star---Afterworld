// A field-built six-wheel hauler, facing +Z. Component dimensions here are
// thousandths of a map unit. Each axle is a separate rotating subassembly.
import {panel,tire,rim,bead,tanker,bezel} from './stamping.mjs';
const rubber=0x201e1c,tread=0x343130,coal=0x292c2a,glass=0x263b40,
  steel=0x65716b,gunmetal=0x434a46,edge=0xb3a588,brass=0xcd9557,
  red=0x984529,oxide=0xb65a33,ivory=0xf7d392,leather=0x65503a,
  olive=0x787448,tarp=0x887752,blue=0x367e8e;
const along=[Math.PI/2,0,0],across=[0,0,Math.PI/2],sides=[-1,1];
const scale=([x,y,z])=>[x*.001,y*.001,z*.001];
function tools(k){
  const cast=(shape,c,x,y,z,w,h,d,rot,lit)=>k.add(shape,c,.001*x,.001*y,.001*z,.001*w,.001*h,.001*d,rot,lit);
  return {
    cast,
    skin:(...args)=>cast(panel,...args),
    ring:(c,x,y,z,r,rot)=>cast(bead,c,x,y,z,r,r,r,rot),
    roll:(c,x,y,z,r,h,rot,lit)=>cast(rim,c,x,y,z,r,h,r,rot,lit),
    box:(c,x,y,z,w,h,d,rot,lit)=>k.block(c,.001*x,.001*y,.001*z,.001*w,.001*h,.001*d,rot,lit),
    tube:(c,x,y,z,r,h,rot)=>k.cylinder(c,.001*x,.001*y,.001*z,.001*r,.001*h,rot),
    rod:(c,a,b,w)=>k.beam(c,scale(a),scale(b),w*.001)
  };
}
function wheelset(Kit){
  const k=new Kit(),{tube,box,ring,roll,cast}=tools(k);
  tube(gunmetal,0,0,0,4.3,96,across);
  for(const j of sides){
    cast(tire,rubber,45*j,0,0,22.73,20.2,22.73,across);
    roll(steel,51*j,0,0,13.61,5.9,across);
    roll(coal,54.5*j,0,0,11.84,1.3,across);
    roll(red,55.7*j,0,0,9.01,2.3,across);
    roll(gunmetal,56.7*j,0,0,5.12,3.32,across);
    roll(edge,58.23*j,0,0,3.82,1.2,across);
    ring(edge,54.57*j,0,0,13.6,[0,Math.PI/2,0]);
    ring(tread,54.08*j,0,0,17.6,[0,Math.PI/2,0]);
    for(let i=0;i<30;i++){
      const a=i*Math.PI/15;
      for(const row of sides){
        const b=a+row*.046;
        box(i%3?rubber:tread,45*j+row*4.58,23.22*Math.cos(b),23.22*Math.sin(b),10.08,1.68,2.56,[b,.28*row,.027*row]);
      }
      if(i%3===0){
        tube(brass,57*j,7.33*Math.cos(a),7.33*Math.sin(a),.812,2.17,across);
        tube(0x171917,54.34*j,10.64*Math.cos(a+.314),10.64*Math.sin(a+.314),.925,2.04,across);
      }
    }
  }
  return k.finish();
}
function payload(k,color,kind){
  const {box,tube,rod,ring,roll,cast}=tools(k);
  box(gunmetal,0,53,-54,98,6,111);
  for(const j of sides){
    box(edge,47*j,57,-54,3,4,111);
    box(gunmetal,47*j,38,-107,18,29,3);
    box(0xe8431c,39*j,54,-111,13,6,3,undefined,true);
    box(steel,42*j,48,-53,6,5,104);
  }
  if(kind==='water'){
    // A baffled water bowser with a raised manhole, fill pipe and sight ladder.
    cast(tanker,blue,0,89,-54,36,100,36,along);
    for(let i=0;i<3;i++)ring(steel,0,89,-98+i*42,35.26,undefined);
    tube(steel,0,89,-104,34,6,along);
    tube(blue,0,89,-107,29,2,along);
    tube(edge,0,122,-54,12,7);tube(coal,0,126,-54,12,2);
    tube(color,0,128,-54,10,2);
    for(const z of [-94,-78,-31,-14]){
      roll(gunmetal,0,89,z,36.66,4.41,along);
      roll(edge,0,89,z,36.96,1.94,along);
    }
    for(const j of sides){
      box(ivory,j*36.03,89,-54,.66,5.75,76);
      for(const z of [-92,-78,-31,-16]){
        box(steel,j*36.64,86,z,2.3,8.2,5.37);
        for(const y of [84,88])tube(coal,j*38,y,z,.79,.72,across);
      }
      for(const z of [-85,-68,-51,-35,-17])tube(steel,39*j,65,z,3.1,3.22,along);
      rod(steel,[20*j,122,-19],[20*j,137,-19],1.32);
      rod(steel,[20*j,122,-88],[20*j,137,-88],1.32);
      rod(steel,[20*j,137,-19],[20*j,137,-88],1.6);
      const dia=16;
      roll(0x22404c,j*36.71,89,-54,dia*.75,1.56,across);
      ring(0xece5c2,j*37.72,89,-54,dia*.686,[0,Math.PI/2,0]);
      cast(bezel,0xece5c2,j*37.66,86,-54,.92,4.7,4.68);
      for(const s of sides)rod(0xece5c2,[j*38,87,-54+s*3.27],[j*38,96,-54],2.86);
      tube(steel,41*j,65,-54,2.2,102,along);
    }
    for(const x of [7,23])box(edge,x,84,-111,2,74,2);
    for(let i=0;i<7;i++)box(edge,15,55+i*10,-112,18,2,2);
    tube(gunmetal,-14,75,-110,6,8,along);
    ring(oxide,-14,75,-115,8.13);
    for(let i=0;i<3;i++)box(red,-14,75,-115,14,1.64,2.3,[0,0,i*Math.PI/3]);
    for(let i=0;i<4;i++)rod(gunmetal,[-40,65,-97-3*i],[-21,72,-110],2.3);
  }else{
    // A canvas roof over a timber bed, restrained with webbing.
    const fabric=kind==='ammo'?olive:tarp;
    box(fabric,0,83,-54,85,53,103);
    for(const j of sides){
      box(fabric,j*20.9,111.5,-54,46,9,103,[0,0,-.32*j]);
      box(coal,j*44,79,-54,1.5,3,103);
      for(let i=0;i<3;i++)box(i===1?leather:0x8b613a,45*j,63+i*7,-54,5,6,105);
      for(const z of [-102,-73,-36,-6]){
        box(gunmetal,j*46,81,z,5,53,4);
        rod(leather,[j*46,108,z],[0,125,z],4);
      }
      for(const z of [-89,-54,-20])
        rod(edge,[j*47,81,z-14],[j*47,61,z+14],1.3);
    }
    box(olive,0,82,-106,50,48,3);
    for(const j of sides)box(steel,j*22,83,-108,2.6,45,2);
    box(gunmetal,0,58,-110,77,4,7);
  }
}
export function truck(k,Kit,color,kind){
  const {box,tube,rod,ring,roll,cast,skin}=tools(k);
  box(coal,0,32,2,57,21,209);
  box(steel,0,42,4,78,8,198);
  payload(k,color,kind);
  // Cab and armored hood. Split panes and angled windshield guards.
  skin(oxide,0,65,29,83,42,51);
  skin(glass,0,95,27,80,25,46);
  // Two slightly raked windshields sit inside the armoured surround.
  for(const j of sides){
    skin(glass,j*19.2,95,52.22,36,24.85,2.23,[-.24,0,0]);
    rod(gunmetal,[j*18,85,56],[j*7,98,52],1.13);
    rod(rubber,[j*9,92,53.5],[j*5,102,50.9],1.07);
  }
  box(gunmetal,0,107,27,88,4,53);
  skin(color,0,110.5,27,89,4,54);
  skin(red,0,66,80,53,34,53);
  skin(oxide,0,83.6,80,56,8.7,56);
  box(edge,0,88,80,3,2,53);
  box(coal,0,64,107,47,40,4);
  for(let x=-21;x<=21;x+=3)box(steel,x,65,110,1.48,37,2);
  for(let y=48;y<82;y+=3.58)box(gunmetal,0,y,109.5,45,.72,1.46);
  for(const j of sides){
    rod(edge,[22.6*j,48,111],[22.6*j,83.4,111],1.62);
    skin(rubber,48*j,39,115,10,19,7.2);
  }
  for(const x of [-29,-17,0,17,29]){
    tube(gunmetal,x,113,51,1.86,5,along);
    roll(0xffb347,x,113,54.2,1.34,2.04,along,true);
  }
  for(const x of [-39,0,39])rod(red,[x,82,56],[x,108,49],3);
  for(let y=86;y<=106;y+=7)box(gunmetal,0,y,57-(y-86)*.23,82,1.22,3.4,[-.21,0,0]);
  box(edge,0,84,111,49,3,3);
  skin(gunmetal,0,40,112,108,15,10);
  box(steel,0,46,117,106,3,3);
  box(0x232522,0,39,118,39,7,5);
  tube(coal,0,39,121,4.05,32,across);
  for(let i=-11;i<=11;i+=2)roll(steel,i,39,121,4.18,1.31,across);
  for(const x of [-15.7,15.7])tube(gunmetal,x,39,121,5.07,2.93,across);
  ring(brass,0,32,125,3.75);
  rod(edge,[0,39,125],[0,35,125],1.92);
  for(const x of [-44,-35,35,44])tube(edge,x,40,118,1.15,3.07,along);
  for(const j of sides){
    box(red,41*j,95,7,4,24,4);
    box(red,41*j,95,42,4,24,4);
    box(edge,42*j,81,29,2,3,41);
    box(leather,42*j,64,27,1,29,34);
    skin(oxide,43*j,65,27,2,26,31);
    skin(color,44*j,65,27,1.5,8,25);
    for(let i=0;i<3;i++)box(0x292722,44.82*j,65,24+i*3,.61,5.3,1.62,[.21,0,0]);
    for(const y of [55,73]){
      tube(steel,44.4*j,y,41.5,1.25,5);
      for(const z of [14,39])tube(edge,44.21*j,y,z,.61,1.96,across);
    }
    box(rubber,43*j,84.1,26,1.22,.84,37.7);
    box(steel,40.8*j,95,35,1.41,23,1.69);
    box(steel,46*j,45.3,23,12.3,2.6,34.8);
    for(const h of [37.5,46.6])for(let z=9;z<=38;z+=4)box(rubber,j*48,h,z,7.6,.54,1.95);
    rod(steel,[j*43,49,45],[j*44,76,44],1.14);
    box(gunmetal,45*j,74,18,2,2,7);
    box(steel,46*j,36,24,18,3,35);
    tube(coal,33*j,29,23,8,37,along);
    // Twin stacks and angled mirrors.
    tube(steel,48*j,91,5,3.8,76);
    for(const y of [61,78,115])tube(brass,48*j,y,5,4.12,1.4);
    for(const z of [0,-19,-53,-89]){
      box(gunmetal,37*j,37,z,2.8,11.6,4.2);
      box(steel,38*j,40,z,3.2,1.4,6.3);
    }
    box(rubber,j*45,24,-107,19,33,1.43,[-.17,0,0]);
    for(let h=92;h<=120;h+=3.6)tube(steel,48*j,h,5,4.9,1);
    tube(coal,48*j,108,5,4.7,23);
    tube(edge,48*j,128,5,4.2,3);
    tube(rubber,48*j,130,5,3.3,2);
    rod(steel,[40*j,100,43],[54*j,99,40],1.7);
    box(gunmetal,55*j,96,40,7,13,3);
    box(edge,55*j,96,38,6,11,1);
    skin(red,40*j,54,76,30,6,57);
    skin(oxide,40*j,50,47,30,6,12,[-.63,0,0]);
    skin(oxide,40*j,51,105,30,6,10,[.51,0,0]);
    for(let i=0;i<5;i++)box(gunmetal,27*j,70,65+i*5,2,10,2,[-.25,0,0]);
    tube(coal,37*j,65,99,9,15,along);
    tube(edge,37*j,65,106,8,3,along);
    cast(bezel,ivory,j*37,65,107.42,6.91,6.91,3.12,undefined,true);
    ring(steel,37*j,65,108.54,7.37);
    for(const x of [-3,0,3])rod(gunmetal,[j*37+x,58,110.9],[j*37+x,72,110.9],.85);
    rod(tread,[j*29.3,65,111],[j*44.7,65,111],.82);
    tube(coal,48*j,60.63,100,3.58,6,along);
    roll(0xe98223,48*j,60.63,104,2.88,1.71,along,true);
    for(let i=0;i<7;i++)tube(edge,j*55.21,54,54+i*7,.59,1.31,across);
    tube(steel,j*48,36,26,2,14.6,along);
    rod(steel,[j*48,93,6],[j*48,85,6],1.76);
    rod(tread,[39*j,86,43],[55*j,93,41],1.56);
    rod(steel,[25*j,40,118],[25*j,78,114],4);
    rod(brass,[39*j,35,118],[45*j,44,118],4);
    tube(gunmetal,35*j,115,44,4.8,7,along);
    box(0xffbb50,35*j,115,48,6,5,2,undefined,true);
    for(const z of [9,43])box(gunmetal,j*36,117,z,4,11,4);
    box(steel,36*j,122,26,4,3,40);
  }
  box(gunmetal,0,76,114,51,3.7,3.7);box(steel,0,54,117,54,2.7,3);
  // A battered auxiliary radio and spring antenna behind the passenger door.
  box(olive,-42,67,1,9,19,7);tube(gunmetal,-43,81,1,2,17);
  rod(steel,[-43,86,1],[-45,145,-6],.73);
  rod(steel,[-45,145,-6],[-46,178,-12],.47);
  tube(oxide,-46,178,-12,1,1.94);
  for(const z of [16,30]){
    tube(olive,0,120,z,7.5,65,across);
    for(const x of [-22,22])tube(leather,x,120,z,8.1,4,across);
  }
  return [-81,-28,75].map(z=>{
    const axle=wheelset(Kit);axle.position.set(0,.024,.001*z);return axle;
  });
}
