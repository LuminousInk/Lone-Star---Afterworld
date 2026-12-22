// A field-built six-wheel hauler, facing +Z. Component dimensions here are
// thousandths of a map unit. Each axle is a separate rotating subassembly.
const rubber=0x201e1c,tread=0x343130,coal=0x292c2a,glass=0x263b40,
  steel=0x65716b,gunmetal=0x434a46,edge=0xb3a588,brass=0xcd9557,
  red=0x984529,oxide=0xb65a33,ivory=0xf7d392,leather=0x65503a,
  olive=0x787448,tarp=0x887752,blue=0x367e8e;
const along=[Math.PI/2,0,0],across=[0,0,Math.PI/2],sides=[-1,1];
const scale=([x,y,z])=>[x*.001,y*.001,z*.001];
function tools(k){
  return {
    box:(c,x,y,z,w,h,d,rot,lit)=>k.block(c,.001*x,.001*y,.001*z,.001*w,.001*h,.001*d,rot,lit),
    tube:(c,x,y,z,r,h,rot)=>k.cylinder(c,.001*x,.001*y,.001*z,.001*r,.001*h,rot),
    rod:(c,a,b,w)=>k.beam(c,scale(a),scale(b),w*.001)
  };
}
function wheelset(Kit){
  const k=new Kit(),{tube,box}=tools(k);
  tube(gunmetal,0,0,0,5,100,across);
  for(const j of sides){
    tube(rubber,45*j,0,0,22.8,18,across);
    tube(steel,54*j,0,0,14,2.5,across);
    tube(coal,55.6*j,0,0,11.5,1,across);
    tube(red,56.5*j,0,0,9,2.4,across);
    tube(edge,58*j,0,0,5,3,across);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      box(i%2?rubber:tread,j*45,23*Math.cos(a),23*Math.sin(a),18.8,2.7,4.2,[a,i%2?.17:-.17,0]);
      if(i%4===0)tube(brass,58*j,7.6*Math.cos(a),7.6*Math.sin(a),1.15,2.5,across);
    }
  }
  return k.finish();
}
function payload(k,color,kind){
  const {box,tube,rod}=tools(k);
  box(gunmetal,0,53,-54,98,6,111);
  for(const j of sides){
    box(edge,47*j,57,-54,3,4,111);
    box(gunmetal,47*j,38,-107,18,29,3);
    box(0xe8431c,39*j,54,-111,13,6,3,undefined,true);
    box(steel,42*j,48,-53,6,5,104);
  }
  if(kind==='water'){
    // A baffled water bowser with a raised manhole, fill pipe and sight ladder.
    tube(blue,0,89,-54,36,101,along);
    tube(steel,0,89,-104,34,6,along);
    tube(blue,0,89,-107,29,2,along);
    tube(edge,0,122,-54,12,7);tube(coal,0,126,-54,12,2);
    tube(color,0,128,-54,10,2);
    for(const z of [-99,-78,-31,-9]){
      tube(gunmetal,0,89,z,37.3,5,along);
      tube(edge,0,89,z,37.6,2,along);
    }
    for(const j of sides){
      box(ivory,j*36.2,89,-54,1.6,7,99);
      tube(steel,41*j,65,-54,2.2,102,along);
    }
    for(const x of [7,23])box(edge,x,84,-111,2,74,2);
    for(let i=0;i<7;i++)box(edge,15,55+i*10,-112,18,2,2);
    tube(gunmetal,-14,75,-110,6,8,along);
    box(red,-14,75,-115,14,2.5,2.5,[0,0,.39]);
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
  const {box,tube,rod}=tools(k);
  box(coal,0,32,2,57,21,209);
  box(steel,0,42,4,78,8,198);
  payload(k,color,kind);
  // Cab and armored hood. Split panes and angled windshield guards.
  box(oxide,0,65,29,83,42,51);
  box(glass,0,95,27,80,25,46);
  box(gunmetal,0,107,27,88,4,53);
  box(color,0,110.5,27,89,4,54);
  box(red,0,66,80,53,34,53);
  box(oxide,0,84,80,56,6,56);
  box(edge,0,88,80,3,2,53);
  box(coal,0,64,107,47,40,4);
  for(let x=-20;x<=20;x+=5)box(steel,x,65,110,2,37,2);
  for(const x of [-39,0,39])rod(red,[x,82,56],[x,108,49],3);
  for(let y=86;y<=105;y+=7)box(gunmetal,0,y,57-(y-86)*.23,82,2,4,[-.21,0,0]);
  box(edge,0,84,111,49,3,3);
  box(gunmetal,0,40,112,108,15,10);
  box(steel,0,46,117,106,3,3);
  box(0x232522,0,39,118,39,7,5);
  box(steel,0,39,121,27,4,3);
  for(const j of sides){
    box(red,41*j,95,7,4,24,4);
    box(red,41*j,95,42,4,24,4);
    box(edge,42*j,81,29,2,3,41);
    box(leather,42*j,64,27,1,29,34);
    box(oxide,43*j,65,27,2,26,31);
    box(color,44*j,65,27,1.5,8,25);
    box(gunmetal,45*j,74,18,2,2,7);
    box(steel,46*j,36,24,18,3,35);
    tube(coal,33*j,29,23,8,37,along);
    // Twin stacks and angled mirrors.
    tube(steel,48*j,91,5,3.8,76);
    tube(coal,48*j,108,5,4.7,23);
    tube(edge,48*j,128,5,4.2,3);
    tube(rubber,48*j,130,5,3.3,2);
    rod(steel,[40*j,100,43],[54*j,99,40],1.7);
    box(gunmetal,55*j,96,40,7,13,3);
    box(edge,55*j,96,38,6,11,1);
    box(red,40*j,54,76,30,6,57);
    box(oxide,40*j,50,47,30,6,12,[-.63,0,0]);
    box(oxide,40*j,51,105,30,6,10,[.51,0,0]);
    for(let i=0;i<5;i++)box(gunmetal,27*j,70,65+i*5,2,10,2,[-.25,0,0]);
    tube(coal,37*j,65,99,9,15,along);
    tube(edge,37*j,65,106,8,3,along);
    box(ivory,37*j,65,108,11,10,2,undefined,true);
    rod(steel,[25*j,40,118],[25*j,78,114],4);
    rod(brass,[39*j,35,118],[45*j,44,118],4);
    tube(gunmetal,35*j,115,44,4.8,7,along);
    box(0xffbb50,35*j,115,48,6,5,2,undefined,true);
    for(const z of [9,43])box(gunmetal,j*36,117,z,4,11,4);
    box(steel,36*j,122,26,4,3,40);
  }
  box(gunmetal,0,76,114,51,4,4);box(steel,0,54,117,54,3,3);
  for(const z of [16,30]){
    tube(olive,0,120,z,7.5,65,across);
    for(const x of [-22,22])tube(leather,x,120,z,8.1,4,across);
  }
  return [-81,-28,75].map(z=>{
    const axle=wheelset(Kit);axle.position.set(0,.024,.001*z);return axle;
  });
}
