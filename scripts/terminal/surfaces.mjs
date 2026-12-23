// Bench lighting for the TX-77. Use 2K Rusty Metal 04 material inputs.
// Mechanical scars are generated separately so that each chipped edge can
// follow its panel at any screen aspect ratio. All results are offline.
import {PNG} from 'pngjs';
import {execFileSync} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';

const dst=process.argv[2]||'src/ui/art/terminal';
await mkdir(dst,{recursive:true});
let t=781337202;
const rnd=()=>{t^=t<<13;t^=t>>>17;t^=t<<5;return (t>>>0)/4294967296};
const hash=(x,y)=>{
 let j=Math.imul(x+18019,3202034525)^Math.imul(y+37,574532257);
 j=Math.imul(j^(j>>>16),2246822507);j=Math.imul(j^(j>>>13),3266489909);
 return ((j^(j>>>16))>>>0)/4294967296;
};
const clip=x=>x<0?0:x>1?1:x;
const curve=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
function f(u,v,n,m=n){
 const a=Math.floor(u*n),b=Math.floor(v*m),x=curve(u*n-a),y=curve(v*m-b);
 const px=a&(n-1),qx=(a+1)&(n-1),py=b&(m-1),qy=(b+1)&(m-1);
 return mix(mix(hash(px,py),hash(qx,py),x),mix(hash(px,qy),hash(qx,qy),x),y)-.5;
}
const src=process.argv[3]||'.work/hd/source';
function scan(map,mono=false){
  const bytes=execFileSync('magick',[join(src,'rusty_metal_04-'+map+'.jpg'),'-depth','8',mono?'gray:-':'rgb:-'],
    {maxBuffer:33554432});
  if(bytes.length!==2048*2048*(mono?1:3))throw Error('Expected 2K '+map);
  return bytes;
}
const pigment=scan('Diffuse'),height=scan('Displacement',true),arm=scan('arm'),normal=scan('nor_gl');
const channel=x=>Math.round(Math.max(0,Math.min(x,255)));
function pixel(data,i,r,g,b,a=255){
  data[i*4]=channel(r);data[i*4+1]=channel(g);data[i*4+2]=channel(b);data[i*4+3]=channel(a);
}
function save(name,map,q){
  console.log('Baking',name,map.width,map.height);
  execFileSync('magick',['-size',map.width+'x'+map.height,'-depth','8','rgba:-','-strip',
    '-quality',String(q),'-define','webp:method=6','-define','webp:use-sharp-yuv=true',join(dst,name+'.webp')],{input:map.data});
}
// Short groups of parallel scores left by tools and buckles. Each has a
// recessed center, a raised highlight on the lit side and occasional skips.
function scratches(w,h,count,scale=1){
  const cut=new Float32Array(w*h);
  function carve(x,y,n){
    const i=((x+w)%w)+((y+h)%h)*w;
    if(n>cut[i])cut[i]=n;
  }
  for(let j=0;j<count;j++){
    const u=rnd()*w,v=rnd()*h;
    const a=rnd()<.28?(rnd()-.5)*.45:rnd()*Math.PI*2;
    const length=(3+rnd()**3*(rnd()<.82?64:222))*scale;
    const strokes=rnd()<.14?Math.ceil(rnd()*5):1;
    const curve=(rnd()-.5)*.003,span=.62+rnd()**2*1.92;
    for(let k=0;k<strokes;k++){
      const theta=a+(rnd()-.5)*.065;
      const dx=Math.cos(theta),dy=Math.sin(theta);
      const shift=k*(2+rnd()*6)*scale,step=(rnd()-.5)*length*.51;
      let weight=1-.44*rnd(),drift=0;
      for(let i=0;i<length;i+=.59){
        drift=drift*.96+(rnd()-.5)*.18;
        if(rnd()<.017)weight=.18+rnd()*.82;
        if(rnd()<.11)continue;
        const mid=shift+drift+i*i*curve;
        const x=u+dx*(i+step)+dy*mid,y=v+dy*(i+step)-dx*mid;
        const depth=Math.min(1,Math.sin(i/length*Math.PI)*3.1)*(.7+rnd()*.3)*weight;
        const r=span*scale;
        for(let yy=Math.floor(y-r);yy<=y+r;yy++)for(let xx=Math.floor(x-r);xx<=x+r;xx++){
          carve(xx,yy,depth*clip((r-Math.sqrt((x-xx)**2+(y-yy)**2))*1.24));
        }
      }
    }
  }
  return cut;
}
function bake(name,size,steel){
  const map=new PNG({width:size,height:size});
  const score=scratches(size,size,steel?1270:357,steel?1:.87);
  const pits=new Float32Array(size*size);
  const idx=(x,y)=>(x&(size-1))+(y&(size-1))*size;
  // Sample an integer amount of the plate with a phase shift between
  // castings. Mask chips using the original displacement AND the powder coat.
  const at=(x,y)=>steel?idx(x,y):((1791-2*x)&2047)+((71+2*y)&2047)*2048;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,i=idx(x,y),s=at(x,y),j=s*3;
    const base=f(u,v,16)+f(u,v,32)*.65+f(u,v,64)*.61+f(u,v,128)*.32;
    const shape=base+(rnd()-.5)*.2+(126-height[s])*.015;
    const under=clip((.31-arm[j]/255)*3.7);
    const pit=clip((shape-.74)*6.8)*(1-arm[j+2]/255);
    pits[i]=Math.max(under,pit,clip((rnd()-.997)*303));
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,i=idx(x,y),s=at(x,y),j=s*3;
    const n=idx(x-1,y-2),p=idx(x+1,y+2);
    const large=f(u,v,4),flake=f(u,v,64),coating=f(u,v,16)*.68+f(u,v,32)*.43+flake*.43;
    const oil=clip((large-f(u,v,8)*.55+f(u,v,32)*.29-.21)*2);
    const corrosion=clip((coating+large*.55+(131-height[s])*.012-.28)*2);
    const patina=clip(.077+corrosion*.84+.21*oil+.29*pits[i]);
    const steelLip=clip(pits[n]-pits[p])*.69;
    const trench=pits[i];
    const rub=arm[j+2]/255;
    const grain=(rnd()-.5)*8+f(u,v,8,512)*4+f(u,v,256)*6;
    // Light from the upper left. Occlusion, normal, height and roughness
    // all change how the mineral layer catches the work lamp.
    const glint=normal[j+1]-normal[j];
    const luma=large*15+coating*13+grain-25*oil+glint*(.23+.19*patina)
      +(arm[j]-253)*.43+(height[s]-125)*.29+(172-arm[j+1])*.07;
    const base=steel?90:109;
    const ochre=1.29-rub*.36;
    const shadow=trench*(28+24*rnd());
    const focal=score[i],lip=Math.max(0,score[n]-.81*focal);
    const line=(lip*111-focal*81+score[p]*19)*(steel?1:.8);
    const metal=clip(steelLip*.77+lip*.41+focal*.28);
    const raw=base+luma-shadow+line;
    const r=mix(raw+10,pigment[j]*ochre+luma*.64+line-shadow,patina);
    const g=mix(raw+1,pigment[j+1]*1.09+luma*.67+line-shadow,patina);
    const b=mix(raw-10,pigment[j+2]*1.01+luma*.7+line-shadow,patina);
    pixel(map.data,i,r+metal*77,g+metal*85,b+metal*91);
  }
  save(name,map,steel?83:86);
}
// Nine-slice perimeter. Damage hugs the cut edge, fading out towards the
// intact paint. Side and end pieces can tile independently of the center.
function perimeter(){
  const w=1792,h=896,pad=80;
  const map=new PNG({width:w,height:h}),hits=scratches(w,h,863);
  const pits=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,i=x+y*w;
    const dx=Math.min(x,w-1-x),dy=Math.min(y,h-1-y),d=Math.min(dx,dy);
    if(d>=pad)continue;
    const j=x+(117+y)*2048;
    const flake=f(u,v,32,16)*.86+f(u,v,128,64)*.5+f(u,v,512,256)*.38;
    const chips=flake-.035*d+(125-height[j])*.013+(rnd()-.5)*.24;
    const corner=clip(1-Math.max(dx,dy)/pad);
    pits[i]=clip((chips+corner*.36+.15)*6);
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,i=x+y*w,dx=Math.min(x,w-1-x),dy=Math.min(y,h-1-y);
    const d=Math.min(dx,dy);
    if(d>=pad)continue;
    const s=x+(117+y)*2048,j=s*3;
    const top=x<dx+1||y<dy+1;
    const short=clip((pad-d)*.05);
    const pit=pits[i];
    const ridge=(pits[i-1-w]||0)-(pits[i+1+w]||0);
    const light=(normal[j+1]-normal[j])*.63+(rnd()-.5)*39+ridge*76;
    const rusty=clip(.34+f(u,v,16,8)+.55*f(u,v,64,32)+(125-height[s])*.011);
    const scorch=clip(1-d/pad)**2*rusty;
    const rim=d<3?(.6+f(u,v,128,64)*.63):0;
    const scratch=hits[i]*short;
    const nick=clip(pit*(.99-.85*rusty)+.53*rim+.75*scratch);
    const exposure=rim*(top?89:-48)+light;
    pixel(map.data,i,
      mix(106+pigment[j]*.19,198,nick)+exposure,
      mix(47+pigment[j+1]*.22,183,nick)+exposure,
      mix(18+pigment[j+2]*.27,151,nick)+exposure,
      Math.max(170*scorch,218*pit,204*rim,135*scratch)*short);
  }
  save('abrasion',map,90);
}
// A single head leaves thin streams of oxidized water below the threaded
// hole, not uniformly distributed dirt on the screen or on the lettering.
function washer(){
  const w=384,h=480,mid=192;
  const map=new PNG({width:w,height:h}),hits=scratches(w,h,75,.85);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=x+y*w,u=x/w,v=y/h,s=x+382+(y+758)*2048,j=s*3;
    const d=Math.sqrt((x-mid)**2+(y-mid)**2);
    const stream=clip(1-Math.abs(x-mid-4-8*f(u,v,8,4))/22)*clip((y-mid)/60)*clip((h-y)/110);
    const thread=clip(.42+f(u,v,32)*.67+f(u,v,8)*.69+(124-height[s])*.014);
    const edge=clip((135-d)/67);
    const rim=clip((73-d)/14);
    const use=clip((.59+thread)*edge+.78*thread*stream);
    const light=normal[j+1]-normal[j]+(rnd()-.5)*27+hits[i]*139;
    pixel(map.data,i,(.54+thread)*104+light-rim*67,(.34+thread)*57+light-rim*29,
      (.32+thread)*24+light-rim*10,194*use);
  }
  save('bloom',map,88);
}
// Transparent chips for screen-printed legends. Leave most of each
// letter intact. Clusters and cracks are legible at 1x and 2x density.
function stencil(){
  t=714224;
  const size=768;
  const map=new PNG({width:size,height:size});
  const marks=scratches(size,size,204,.73);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,i=x+y*size;
    const powder=f(u,v,16)*.36+f(u,v,64)*.73+f(u,v,128)*.46+f(u,v,256)*.61;
    const chip=clip((powder-.36+(rnd()-.5)*.34)*6);
    const fade=clip((.045-rnd())*16);
    const density=Math.max(chip,fade,marks[i]*.85);
    if(density>.09)pixel(map.data,i,37,19,9,Math.round(4*density)*63);
  }
  execFileSync('magick',['-size',size+'x'+size,'-depth','8','rgba:-','-strip','-define','png:exclude-chunks=time',
    'PNG32:'+join(dst,'wear.png')],{input:map.data});
}
stencil();
t=781337202;
bake('enamel',2048,true);
bake('resin',1024,false);
perimeter();
washer();
