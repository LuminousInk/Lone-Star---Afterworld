import {TAU,sin,cos,metal,satin,paint,leather,glass,add,press,path,point,pipe,link,ring,cast,shell,ball,dot,inter,
  cable,white,ash,shadow,gray,metallic,mud,dark,black,rust,red,claret} from './forge.mjs';
function comb(k){
  // The comb is behind the skull, pitched forward and notched along
  // each separate fin. Bent rod staples secure it to the rusted saddle.
  const shapes=[
    [[494,27,0],[555,53,6],[589,58,5],[626,76,12],[606,116,32],[559,155,5]],
    [[544,83,12],[597,105,14],[643,148,14],[592,180,-2],[564,127,10]],
    [[614,94,14],[643,57,8],[668,85,4],[699,80,-6],[697,131,18],[637,140,21]]
  ];
  for(const [i,edge] of shapes.entries()){
    const mid=edge.reduce((q,p)=>add(q,p[0]/edge.length,p[1]/edge.length,p[2]/edge.length),[0,0,0]);
    shell(k,i===1?0xa0181d:red,edge,add(mid,0,0,12),24,{smooth:false,line:2.11,roll:.36});
  }
  path(k,claret,[[503,37,4],[540,60,18],[583,66,22],[599,74,25]],2.17);
  path(k,claret,[[600,74,26],[581,111,27],[575,152,7]],2.06);
  pipe(k,metallic,[565,190,3],[550,150,16],11,8);
  ball(k,gray,[556,165,11],9,11,11,metal);
  shell(k,rust,[[590,128,46],[610,108,43],[673,87,36],[695,98,22],[682,128,25],[598,153,21]],
    [647,119,72],31,{smooth:false,line:2,finish:leather});
  for(const [a,b,r] of [[[559,62,-2],[541,33,-2],4],[[627,108,65],[597,23,42],3.43],
    [[637,108,64],[662,42,46],3.41],[[661,104,39],[680,72,24],3.46],[[606,105,46],[622,72,48],2.56]]){
    pipe(k,mud,a,b,r,r*.74);
    pipe(k,black,b,inter(b,a,.067),r*1.06);
  }
  dot(k,[610,122,56],3.58,black);
}
function rotor(k){
  // The turbine is a deep unit. The cylindrical radiator is attached at
  // an angle rather than standing vertically above the housing.
  ball(k,dark,[689,190,54],43,52,46,metal);
  const a=[687,164,62],b=[747,107,49];
  pipe(k,dark,a,b,32,16);
  for(let j=0;j<=6;j++){
    const p=inter(a,b,j/6),q=inter(a,b,j/6+.106);
    pipe(k,metallic,p,q,33-j*2.53,31-j*2.42);
  }
  pipe(k,black,b,[760,96,47],9,5);
  for(let i=0;i<5;i++){
    const a=TAU*i/5+.23;
    point(k,[756,100,68],[756+12*cos(a),100+12*sin(a),70.2],3.91,dark);
  }
  dot(k,[756,100,72],4.14,metallic);
  dot(k,[757,100,52],6,gray,4);
  point(k,[756,100,53],[754,89,54],3,dark);point(k,[757,100,53],[765,109,52],3,dark);
  shell(k,ash,[[690,156,88],[728,132,85],[730,186,99]],[712,158,102],16,{smooth:false,line:2});
  shell(k,ash,[[715,195,90],[731,168,86],[754,185,83],[728,207,91]],[731,187,109],18,{smooth:false,line:2});
  shell(k,shadow,[[720,199,109],[751,189,96],[731,214,88],[713,220,91]],[724,205,121],23,{smooth:false,line:2});
  dot(k,[720,151,102],2.6);
  pipe(k,dark,[675,194,66],[688,194,102],42,39);
  ball(k,gray,[689,193,102],32,35,12,satin,[.06,.31,0]);
  ring(k,[689,194,107],33,36,2.7,dark,[.06,.27,0]);
  for(let j=0;j<9;j++){
    const a=j*TAU/9;
    const path=(b,r,z)=>[691+r*cos(b),193+r*sin(b),z];
    shell(k,j%2?gray:metallic,[path(a-.19,17,119),path(a,35,111),path(a+.53,30,111),path(a+.24,16,118)],path(a+.16,25,126),7,
      {smooth:false,line:1.39,finish:metal});
  }
  pipe(k,mud,[689,193,93],[706,195,126],23,18);
  for(let i=0;i<3;i++){
    const a=[697+i*6,190,120+i*5.8];
    pipe(k,gray,a,add(a,4,0,4),17-3*i);
    ring(k,add(a,4,0,4),12-i*2,16-3*i,1.4,dark,[0,.49,-.05]);
  }
  dot(k,[716,190,140],4.74,black);
}
function flower(k){
  // Uneven, overlapping petals and a broken stem follow the cheek plate.
  const plate=press(k);
  plate.scratch([[606,272],[603,278],[613,298]],2.2,dark);
  plate.scratch([[602,273],[598,269],[596,264]],2.5,0x464634);
  plate.scratch([[605,282],[597,277],[592,271]],2.26,mud);
  const petals=[
    [0x831c21,[[590,246],[597,232],[598,227],[606,221],[616,224],[618,229],[625,229],[629,237],[626,245],[629,251],[627,260],[621,263],[611,275],[603,274],[598,268],[590,262],[593,255],[588,251]]],
    [0xc33931,[[597,250],[591,245],[595,237],[601,231],[604,224],[609,223],[607,234],[603,240],[605,252]]],
    [0xdc4236,[[591,247],[604,253],[614,258],[625,251],[623,262],[615,266],[605,272],[596,267],[591,260],[596,257],[589,252]]],
    [0x9b171c,[[602,243],[607,227],[613,226],[619,233],[627,234],[626,246],[620,256],[612,258],[604,254]]],
    [0xd12e2a,[[603,244],[607,235],[614,235],[611,246],[617,250],[624,245],[618,255],[608,253]]],
    [0xc02323,[[613,230],[620,235],[623,242],[618,248],[613,246],[610,242],[617,240],[612,236]]],
    [0x861b1b,[[612,234],[619,235],[618,240],[615,243],[613,241]]]
  ];
  for(const [i,[c,points]] of petals.entries()){
    const edge=points.map(([x,y])=>plate.at(x,y,1.55+i*1.37));
    const x=edge.reduce((s,p)=>s+p[0],0)/edge.length,y=edge.reduce((s,p)=>s+p[1],0)/edge.length;
    shell(k,c,edge,plate.at(x,y,3.78+i*1.37),4.44,{line:i?.71:1.21,finish:paint,roll:.34});
  }
}
function optic(k){
  pipe(k,black,[582,206,66],[552,215,91],24,23.46);
  pipe(k,gray,[564,212,84],[533,217,106],22.22,19.11,satin,29);
  for(let i=0;i<3;i++){
    const a=[562-i*6.66,210+i*1.94,88+i*5.69];
    pipe(k,i%2?gray:metallic,a,add(a,-4.11,.64,3.63),24-i*1.11);
  }
  for(let i=0;i<2;i++)ring(k,[545-i*8,216+i,103+i*3],21,20,1.42,0x392f30,[.04,-1.11,.06]);
  const p=[529,219,112],turn=[.05,-1.132,-.018];
  ball(k,shadow,p,17,19.51,4.33,satin,turn);
  ring(k,p,17.91,19.11,2.21,dark,turn);
  ring(k,[525,220,115],8.68,12.43,2.11,mud,turn);
  ball(k,claret,[524,220,115],7.59,11.31,1.91,glass,turn);
  dot(k,[522,220,117],3.04,red);
}
export function helmet(k){
  comb(k);
  // Rear cover and far-side bearing.
  ball(k,dark,[639,195,-6],85,90,103,metal);
  ball(k,gray,[578,185,-72],25,32,28,satin);
  cast(k,white,[[110,647,671,-11,9],[128,600,698,-19,43],[158,573,719,-13,73],[185,563,721,-8,82],
    [198,558,690,-8,77],[205,568,666,-9,63]],{power:.94});
  shell(k,white,[[566,194,63],[578,165,58],[598,135,56],[629,116,55],[666,105,58],[697,115,59],
    [676,134,82],[655,154,94],[646,177,101],[603,188,88]],[619,153,109],43,{line:1.13});
  // The near cheek ends in a small pointed chin. Nose and cheek have
  // their own curvature, with a visible bevel carried around the chin.
  cast(k,white,[[185,562,655,28,66],[206,549,656,27,71],[230,550,650,30,69],[252,561,644,27,66],
    [276,576,633,30,51],[296,588,625,48,34],[313,602,614,64,6]],{power:.74});
  shell(k,white,[[554,225,72],[574,201,76],[646,187,96],[649,214,104],[643,257,96],[629,285,78],[608,313,70],
    [598,308,69],[576,279,76],[561,250,73]],[603,239,120],34,{line:1.41});
  link(k,gray,[[552,230,74],[564,256,80],[583,284,82],[607,312,74],[625,290,78],[635,284,83]],[2.31,2.68,3.31,3,2.53,3.1],1.04);

  link(k,black,[[552,203,82],[574,201,84],[610,194,105],[651,184,109],[676,182,101]],[8.6,7.2,6.5,7.86,6.41],1.12);
  link(k,metallic,[[557,204,88],[578,202,91],[612,194,111],[648,186,115],[666,183,108]],[4,3.61,3.74,3.69,3.24],.87);
  shell(k,black,[[651,181,94],[683,195,78],[669,269,71],[630,296,68],[647,238,97]],[666,235,109],31,{line:2});
  for(let j=0;j<4;j++){
    const x=638-j*.8,y=227+j*11.41,z=113-j*1.68;
    const arc=[[x,y,z],[x+10,y+.47,z+2.3],[x+20,y+8.24,z+1.28],[x+21,y+15.32,z-5.31]];
    path(k,dark,arc,4.84,metal,13);path(k,ash,arc.map(p=>add(p,0,-.17,2.85)),2.83,satin,13);
  }
  rotor(k);
  flower(k);optic(k);
  const panel=press(k);
  for(const [x,y,r] of [[668,124,4.7],[655,140,2.45],[650,148,2.26],[640,174,2.06],[628,172,2.04],[616,178,1.99]]){
    panel.rivet(x,y,r,metallic);
  }
  panel.scratch([[611,152],[619,147],[632,137]],.56);
  panel.scratch([[605,153],[618,142]],.51);
  panel.scratch([[631,287],[625,292],[616,308]],1.31,mud);
  panel.scratch([[554,235],[566,253],[590,290],[607,307]],1.48,mud);
  panel.scratch([[571,233],[575,245],[574,255]],.57);
  panel.scratch([[545,87],[579,100],[594,119]],1.21,claret);
  panel.scratch([[697,177],[685,187],[685,200],[697,206]],1.48,black);
  panel.scratch([[716,185],[739,185],[750,183]],1.31,mud);
  panel.scratch([[667,212],[674,204],[664,199],[661,192],[669,178]],1.37,dark);
  panel.scratch([[626,215],[632,212],[642,203]],.53,shadow);
  panel.scratch([[591,235],[598,240],[604,239]],.79,claret);
  panel.scratch([[596,258],[600,261],[611,262],[619,259]],.69,claret);
  panel.scratch([[571,199],[597,196],[620,192],[649,186]],.97,metallic);
  cable(k,[[714,216,42],[725,245,22],[739,279,3],[727,311,-12]],6.7,dark,black,3.22);
}
