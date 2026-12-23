// Original expedition colours. Each file in the archive names its OWB
// nation. The cloth uses this campaign's own seals and band insignia.
// A single set of field, trim, charge and device instructions serves both
// the main receiver and the tiny standards flying above settlements.
import {source} from '../assets/symbols.mjs';
import {ORIGINS} from '../sim/canon_texas.mjs';

const bone='#f6e3af',red='#ac2219',navy='#173453',soot='#151e22',brass='#edb43e',
  ice='#dce8dc',teal='#176260',plum='#461936',blue='#224890',burgundy='#711d25',
  spruce='#154027',ochre='#ce8433',ash='#aea686',steel='#525870',pine='#3e4c29';
export const standards={
  // field, second colour, ink, cut, optional symbol
  tex_bos:[navy,red,bone,'texas','chapter'],
  lon_star:[teal,navy,bone,'horizon','law'],
  alamo:[soot,steel,ice,'bars','chapel'],
  austin:[navy,teal,brass,'sunrise','unity'],
  shale:[burgundy,soot,bone,'split'],
  eden:[spruce,'#718e46',bone,'orchard','tree'],
  houston:[red,navy,ice,'chevron'],
  ironmongers:[soot,'#873620',brass,'iron'],
  taa:[navy,bone,red,'stripes'],
  assassin:[burgundy,'#258784',ice,'saltire'],
  carbon:[soot,ash,brass,'mountains'],
  cypher:[plum,red,bone,'iron'],
  los:['#173536','#711d31',brass,'sunrise'],
  lubbock:[burgundy,ochre,ice,'sunset'],
  pecos:[teal,'#5f93b7',bone,'wave'],
  carthage:[soot,burgundy,ochre,'bars'],
  lodge:[pine,'#93562d',bone,'mountains'],
  pursuant:[navy,soot,'#9cc3d9','spear'],
  tubeheads:[soot,teal,'#d3ffac','sunset'],
  choir:[plum,steel,bone,'ring'],
  coalition:[navy,red,brass,'sunset'],
  executives:[navy,steel,ice,'crest'],
  lastpatrol:[pine,soot,ice,'chevron'],
  patrolmen:[navy,blue,brass,'crest'],
  maws:['#24321a',teal,bone,'wave'],
  bayou:[burgundy,ochre,bone,'track'],
  cherokee:[burgundy,'#da7428',bone,'ring'],
  choctaw:[blue,navy,bone,'stripes'],
  desperados:[soot,'#946845',ice,'chevron'],
  rose:[navy,blue,ice,'ring'],
  lanius:[burgundy,soot,brass,'spear'],
  baggers:[steel,navy,ice,'mountains'],
  hand:[soot,red,bone,'slash','gauntlet'],
  crusher:['#433022',red,brass,'split'],
  painted:['#8b401c',navy,bone,'sunrise'],
  soviet:[red,burgundy,brass,'hoist'],
  territories:[navy,plum,bone,'saltire'],
  enclave:[navy,'#7b1724',bone,'hoist'],
  feast:[soot,'#50242c','#f05533','slash']
};
export function drawStandard(g,id,width,aged=false){
  const [a,b,c,cut,symbol]=standards[id]||[soot,ash,bone,'chevron'];
  let x=73,y=50,r=31;
  const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  const path=(color,points)=>{
    g.fillStyle=color;g.beginPath();g.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.closePath();g.fill();
  };
  const circle=(color,u,v,radius)=>{
    g.fillStyle=color;g.beginPath();g.arc(u,v,radius,0,2*Math.PI);g.fill();
  };
  function star(color,u,v,radius,p=5){
    let coords=[];
    for(let i=0;i<p*2;i++){
      const angle=i*Math.PI/p,d=radius*(i%2?.42:1);
      coords.push(u+d*Math.sin(angle),v-d*Math.cos(angle));
    }
    path(color,coords);
  }
  function ray(i,count,u,v,short,long){
    g.save();g.translate(u,v);g.rotate(i*Math.PI*2/count);
    path(b,[-short*.092,short,-long*.22,long,long*.22,long,short*.092,short]);
    g.restore();
  }
  g.save();g.scale(width/160,width/160);
  rect(a,0,0,160,100);
  switch(cut){
    case 'texas':
      rect(bone,92,0,68,50);rect(b,92,50,68,50);x=48;r=34;
      rect('#e4b060',86,0,2,100);break;
    case 'horizon':
      rect(b,0,0,160,47);rect(c,0,44,160,3);
      for(let i=0;i<4;i++)path(a,[0,49+i*6,160,49+i*6,160,52+i*7,0,51+i*6]);
      circle(b,77,y,44);circle(a,77,y,37);x=77;break;
    case 'orchard':
      rect(b,0,0,33,100);rect(b,123,0,37,100);
      rect(c,27,0,3,100);rect(c,126,0,3,100);x=78;
      for(const dx of [14,141])for(const dy of [19,50,81])star(c,dx,dy,6,4);
      break;
    case 'bars':
      rect(b,0,0,160,16);rect(b,0,84,160,16);
      rect(c,0,19,160,2);rect(c,0,79,160,2);
      for(const dx of [24,126])star(c,dx,50,10);break;
    case 'sunrise':
      for(let i=0;i<16;i++)ray(i,16,x,y,33,145);
      circle(a,x,y,35);break;
    case 'wave':
      for(let i=0;i<160;i+=2){
        const h=Math.sin(i*.053)*7;
        rect(b,i,52+h,2,60);rect(c,i,55+h,2,3);rect(c,i,65+h,2,3);
      }
      circle(a,x,y,34);break;
    case 'stripes':
      for(let i=0;i<5;i++)rect(b,0,i*22,160,11);
      x=48;rect(a,0,0,96,100);circle(b,x,y,40);break;
    case 'chevron':
      path(c,[0,0,87,0,135,50,87,100,0,100]);
      path(b,[0,0,79,0,126,50,79,100,0,100]);x=56;break;
    case 'crest':
      path(b,[0,16,80,0,160,16,160,68,80,100,0,68]);
      path(a,[0,25,80,9,160,25,160,59,80,87,0,59]);x=80;y=45;
      for(const u of [20,37,123,140])star(c,u,45,6);break;
    case 'split':
      path(b,[0,0,160,100,0,100]);path(b,[0,0,160,0,126,32]);
      path(c,[13,5,104,49,150,91,69,58]);circle(a,x,y,35);break;
    case 'iron':
      for(let i=0;i<12;i++)path(b,[i*19,0,10+i*19,0,-31+i*19,100,-43+i*19,100]);
      rect(a,0,19,160,62);circle(c,x,y,44);circle(a,x,y,41);break;
    case 'saltire':
      for(const edges of [[0,0,160,100],[0,100,160,0]]){
        g.strokeStyle=b;g.lineWidth=21;g.beginPath();g.moveTo(...edges.slice(0,2));g.lineTo(...edges.slice(2));g.stroke();
      }
      circle(a,x,y,39);break;
    case 'mountains':
      path(b,[0,100,0,62,39,27,57,48,104,2,160,72,160,100]);y=59;
      path(c,[80,26,104,2,127,31,108,22,100,27,98,19]);break;
    case 'sunset':
      rect(b,0,57,160,43);for(let j=0;j<4;j++)rect(b,0,33+j*6,160,1+j);
      circle(a,x,y,36);break;
    case 'ring':
      circle(b,x,y,48);
      for(let i=0;i<13;i++)star(c,x+40*Math.cos(i*Math.PI*2/13),y+40*Math.sin(i*Math.PI*2/13),4.9);
      circle(a,x,y,33);r=28;break;
    case 'spear':
      path(b,[0,0,160,25,160,75,0,100]);path(a,[0,34,160,50,0,66]);
      rect(c,18,8,4,84);rect(c,26,9,2,82);break;
    case 'track':
      for(const side of [0,125])for(let j=0;j<6;j++)for(let k=0;k<2;k++)
        rect((j+k)%2?a:b,side+18*k,17*j,18,17);
      break;
    case 'hoist':
      path(b,[0,0,160,61,160,100,0,100]);x=49;y=42;r=28;star(c,108,67,13);
      break;
    case 'slash':
      for(let i=0;i<3;i++)path(b,[70+i*25,0,83+i*25,0,33+i*25,100,11+i*25,100]);break;
  }
  g.translate(x,y);g.scale(r/32,r/32);
  if(symbol==='chapter'){
    circle(c,0,0,26);circle(a,0,0,22);
    for(let i=0;i<12;i++){rect(c,-4,-31,8,8);g.rotate(Math.PI/6)}
    for(const sign of [1,-1]){
      g.save();g.scale(sign,1);
      for(let j=0;j<3;j++)path(c,[8,-9+j*7,39-j*3,-16+j*8,35-j*3,-10+j*8,8,-5+j*7]);g.restore();
    }
    path(c,[0,-36,5,-22,5,10,14,10,11,15,3,15,3,24,0,33,-3,24,-3,15,-11,15,-14,10,-5,10,-5,-22]);
  }else if(symbol==='law'){
    circle(c,0,0,31);circle(a,0,0,28);star(c,0,0,31);
    for(let j=0;j<5;j++){circle(c,0,-31,3.6);g.rotate(Math.PI*.4)}
  }else if(symbol==='chapel'){
    path(c,[-34,24,-34,-9,-25,-9,-25,-15,-14,-15,-7,-23,7,-23,14,-15,25,-15,25,-9,34,-9,34,24]);
    rect(a,-6,11,12,14);circle(a,0,11,6);star(a,0,-8,9);
    for(const offset of [-23,18])rect(a,offset,1,5,11);
  }else if(symbol==='unity'){
    g.strokeStyle=c;g.lineWidth=3;circle(c,0,0,6);
    for(let i=0;i<3;i++){g.beginPath();g.ellipse(0,0,30,12,i*Math.PI/3,0,2*Math.PI);g.stroke()}
  }else if(symbol==='tree'){
    path(c,[-17,30,-3,14,-4,5,-17,-14,0,-4,13,-18,6,4,6,14,19,30]);
    for(const [u,v,s] of [[0,-20,15],[-15,-10,12],[13,-12,14],[-22,0,8],[20,2,8]])circle(c,u,v,s);
    for(const [u,v,s] of [[-9,-18,3],[12,-10,4],[-20,-4,3]])circle('#b8371c',u,v,s);
  }else if(symbol==='gauntlet'){
    circle(c,0,3,17);
    for(let i=0;i<4;i++){const h=i===1?32:i===2?29:i===3?22:26;rect(c,-16+8*i,-h,6,h);circle(c,-13+8*i,-h,3)}
    path(c,[8,-5,28,-15,31,-10,12,17,11,30,-9,30,-12,10]);
  }else{
    const svg=source[ORIGINS[id]?.glyph]||source['justice-star'];
    g.translate(-32,-32);g.scale(.125,.125);g.fillStyle=c;
    for(const [,path] of svg.matchAll(/ d="([^"]+)"/g))g.fill(new Path2D(path),'evenodd');
  }
  g.restore();
  if(aged)fatigue(g,width,id);
}

// Seeded wear remains in material space when the flag changes shape.
export function fatigue(g,w,id){
  let seed=8531;
  for(const ch of id)seed=(seed*33+ch.charCodeAt(0))>>>0;
  const random=()=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296};
  g.save();
  const h=Math.round(w*5/8);
  g.fillStyle='#f9e6b81f';
  for(let i=0;i<w;i+=3)g.fillRect(i,0,1,h);
  g.fillStyle='#0909052d';
  for(let i=0;i<h;i+=3)g.fillRect(0,i,w,1);
  for(let i=0;i<w*5;i++){
    g.fillStyle=random()<.62?'#eedcaf32':'#1e0d0526';
    g.fillRect(w*random(),random()*h,1+random()**2*12,1+random());
  }
  // Double-turned edges, selvage and cord eyes.
  g.fillStyle='#e7d2a6';
  g.fillRect(0,0,w*.033,h);
  for(const x of [3,w*.031,w*.047]){
    g.fillStyle='#29170ec7';g.fillRect(x,0,1.6,h);
    g.fillStyle='#ffffd8cc';for(let y=0;y<h;y+=10)g.fillRect(x+1,y,1.4,6);
  }
  for(const y of [h*.045,h*.50,h*.955]){
    for(const [r,color] of [[.014,'#231503'],[.012,'#a9824a'],[.008,'#483423'],[.006,'#120b03']]){
      g.fillStyle=color;g.beginPath();g.arc(.017*w,y,r*w,0,Math.PI*2);g.fill();
    }
  }
  for(const y of [h*.012,h*.022,h*.973,h*.983]){
    g.fillStyle='#311a0c77';g.fillRect(0,y,w,1.2);
    g.fillStyle='#f1d2a3b6';for(let x=0;x<w;x+=9)g.fillRect(x,y+1.5,5,1);
  }
  const fading=g.createLinearGradient(.26*w,0,w,h*.42);
  fading.addColorStop(0,'#fdcd7400');fading.addColorStop(.74,'#d1894221');
  fading.addColorStop(1,'#f5cd8561');
  g.fillStyle=fading;g.fillRect(0,0,w,h);
  for(let i=0;i<112;i++){
    const x=w*(.094+.904*Math.pow(random(),.6)),y=h*random(),r=random()**2*w*.016;
    g.fillStyle='#20140d45';
    g.beginPath();g.ellipse(x,y,r*1.55+2,r+.4,0,0,2*Math.PI);g.fill();
    if(i<32){
      g.clearRect(x-r*.54,y-r*.3,r*1.52,r*.7);
      g.clearRect(x-r*.43,y-r*.51,r*.65,r+.4);
    }
  }
  const tears=Array.from({length:12},()=>[h*random(),(.006+.024*random())*h,w*(.038+.19*random())]);
  for(let y=0;y<h;y++){
    const v=y/h;
    let end=w*(.947+.024*Math.cos(v*27.2)+.026*Math.sin(v*56)+.012*Math.sin(v*179));
    for(const [offset,radius,depth] of tears)end-=depth*Math.max(0,1-Math.abs(y-offset)/radius)**1.27;
    end-=Math.pow(random(),6)*w*.046;
    g.clearRect(end,y,w,1);
    g.fillStyle='#40210884';g.fillRect(end-random()*7,y,12,1);
  }
  g.restore();
}
