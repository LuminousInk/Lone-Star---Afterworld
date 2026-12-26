// Inks for the proposed dispatch-room inserts. Physical sizes are
// 63 × 88 mm for a card and 610 × 381 mm for the freight map.
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {REGIONS} from '../../../src/sim/canon_texas.mjs';
import {random,sin,cos,PI} from '../soundstage.mjs';
const sharp=createRequire(import.meta.url)('sharp');
sharp.concurrency(1);
const path=process.argv[2]||'.work/film/decals';
await mkdir(path,{recursive:true});
const r=random(1991);
const items=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
async function sheet(id,w,h,ink,size=1){
  const buf=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w*size+'" height="'+h*size+'" viewBox="0 0 '+w+' '+h+'">'+ink+'</svg>');
  const {data,info:{width,height}}=await sharp(buf).removeAlpha().raw().toBuffer({resolveWithObject:true});
  for(let i=0;i<width*height;i++){
    const x=i%width/width,y=Math.floor(i/width)/height;
    const edge=Math.min(x,y,1-x,1-y);
    const k=(1-.32*Math.exp(-edge*64))*(.978+.04*sin(21*x+.5)*sin(36*y)+.029*sin(x*47+.42*y)*cos(51*y)+.056*(r()-.5));
    for(let j=0;j<3;j++)data[3*i+j]=Math.min(255,Math.round(data[3*i+j]*k));
  }
  await sharp(data,{raw:{width,height,channels:3}}).png({compressionLevel:3}).toFile(join(path,id+'.png'));
}
const red='#a82618',black='#151b22',cream='#f6e7c6';
const ground='<rect width="630" height="880" fill="'+cream+'"/>';
const pips={
 H:'M0 58C-7 30 -66 -2 -55 -36C-45 -67 -9 -56 0 -30C11 -57 43 -67 55 -38C67 -8 8 34 0 58Z',
 S:'M0 -62C17 -28 68 -9 50 23C40 38 18 35 6 16Q7 41 27 52H-27Q-8 41 -6 16C-25 42 -58 30 -54 4C-51 -18 -11 -38 0 -62Z',
 D:'M0 -63 Q17 -22 46 0Q21 18 0 63Q-18 20 -46 0Q-17 -29 0 -63Z',
 C:'M-7 -8C-50 -67 52 -75 8 -8C35 -39 72 4 43 23Q22 35 6 10Q8 41 26 52H-26Q-9 38 -6 9C-33 56 -76 -8 -34 -17Q-20 -21 -7 -8Z'
};
function suit(symbol,x,y,s,flip=false){
 return '<path fill="'+('HD'.includes(symbol)?red:black)+'" transform="translate('+x+' '+y+')scale('+s+' '+(flip?-s:s)+')" d="'+pips[symbol]+'"/>';
}
const fields={
  2:[[0,-1],[0,1]],4:[[-1,-1],[1,-1],[1,1],[-1,1]],
  6:[[-1,-1],[1,-1],[1,1],[-1,1],[-1,0],[1,0]],
  9:[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-.333],[1,-.333],[-1,.333],[1,.333],[0,0]]
};
fields[5]=[...fields[4],[0,0]];
for(const id of ['6C','9S','4D','5C','2H']){
  const [n,sign]=id;
  const corner='<text x="66" y="134" fill="'+('HD'.includes(sign)?red:black)+'" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="129">'+n+'</text>'+suit(sign,66,198,.716);
  const pip=fields[n].map(([x,y])=>suit(sign,315+x*111,440+y*241,n==='2'?1.714:1.06,y>0)).join('');
  await sheet('poker-'+id,630,880,ground+corner+'<g transform="rotate(180 315 440)">'+corner+'</g>'+pip);
}
const star=(x,y,rad,fill)=>'<polygon fill="'+fill+'" points="'+items(10,i=>{
 const a=PI*i*.2,scale=i%2?rad*.413:rad;return (x+scale*sin(a))+','+(y-scale*cos(a))+' ';
})+'"/>';
const border=(x,w,color)=>'<rect x="'+x+'" y="'+x+'" rx="6" width="'+(630-2*x)+'" height="'+(880-2*x)+'" fill="none" stroke-width="'+w+'" stroke="'+color+'"/>';
const diamond=items(10,y=>items(7,x=>{
 const dx=75+x*80,dy=80+y*80;
 return '<path d="M'+dx+' '+(dy-39)+'l39 39 -39 39 -39 -39 Z" fill="none" stroke="#d09e69" stroke-width="2"/>'+star(dx,dy,14,'#d2a578');
}));
const back=ground+'<rect x="18" y="18" width="594" height="844" rx="11" fill="#76251c"/>'+border(26,4,cream)+border(36,2,cream)+diamond+
 '<g transform="translate(315 440)"><circle r="187" fill="#6b211a" stroke="'+cream+'" stroke-width="7"/>'+
 items(80,i=>'<ellipse rx="116" ry="32" cy="53" transform="rotate('+i*4.5+')" fill="none" stroke="#d4aa74" stroke-width="1.6"/>')+
 '<circle r="115" fill="#7b1f18" stroke="'+cream+'" stroke-width="4"/>'+star(0,0,105,cream)+star(0,0,74,'#74231a')+'</g>';
await sheet('poker-back',630,880,back);
const x=p=>Math.round(1480+213*(p.lon+99.74)),y=p=>Math.round(191-249*(p.lat-32.45));
const roads=[],towns=[];
for(const p of Object.values(REGIONS)){
 const X=x(p),Y=y(p);
 if(!Number.isFinite(X))continue;
 for(const name of p.links){
  const q=REGIONS[name];
  if(!q||q.lon<p.lon)continue;
  const d=items(21,i=>{
   let v=i/20;
   const xx=(1-v)*X+v*x(q),yy=(1-v)*Y+v*y(q);
   return (i===0?'M':'L')+(xx+11*sin(3.5*PI*v)*sin(v*PI))+' '+(yy+13*cos(5.17*PI*v)*sin(v*PI))+' ';
  });
  roads.push('<path d="'+d+'" fill="none" stroke="#934938" stroke-width="4"/>');
 }
 towns.push('<circle cx="'+X+'" cy="'+Y+'" r="6.5" fill="#563324"/><text x="'+(X+12)+'" y="'+(Y-6)+'" font-family="DejaVu Serif" font-weight="bold" font-size="22" fill="#4f4032">'+p.name.replaceAll('&','&amp;')+'</text>');
}
const grid=items(42,i=>'<path stroke="#a98c59" stroke-width="1" fill="none" d="M'+(i*59)+' 0v1500M0 '+(i*59)+'h2400"/>');
const hills=items(158,j=>{
 const X=r()*2160,Y=r()*1340;
 return items(5,i=>'<ellipse cx="'+X+'" cy="'+Y+'" rx="'+(7+4*i+8*r())+'" ry="'+(39+6*i)+'" fill="none" transform="rotate(23 '+X+' '+Y+')" stroke="#ac885380" stroke-width="1.7"/>');
});
const route='<g transform="translate(350 -489)"><path d="M1791 552C1578 588 1227 665 1130 680S845 732 646 701" stroke="#822618" stroke-width="7" fill="none" stroke-dasharray="20 8"/><path d="M631 701l41 -17 -11 21 13 17Z" fill="#842719"/></g>';
const folds=items(7,i=>'<path d="M'+i*366+' 0v1375" stroke="#684120" stroke-opacity=".4" stroke-width="4"/>');
await sheet('freight',2200,1375,'<rect width="2200" height="1375" fill="#d3b884"/>'+hills+grid+roads.join('')+towns.join('')+route+folds);
