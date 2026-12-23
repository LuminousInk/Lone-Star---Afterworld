import * as T from '../../vendor/three.module.min.js';

// Wear is anchored in the material's own space. The same 4 MiB lookup is
// reused by every suit, tool and yard within one WebGL context. No PRNG from
// the campaign is involved. An alpha value of 128 is unbroken paint.
const n=1024,mask=n-1;
const byte=x=>x<0?0:x>255?255:Math.round(x);
const offset=(x,y)=>((x&mask)+(y&mask)*n)*4;
export function millSurface(){
  let seed=29374;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pixels=new Uint8Array(n*n*4);
  // R is clustered grime at centimetre scales, G is granulated paint,
  // B holds pores and the brushed grain. Accumulate into the same buffer.
  const layers=[
    [4,57,0,0],[8,48,0,0],[16,44,0,0],[32,38,38,0],[64,29,54,0],
    [128,21,56,0],[256,11,50,49],[512,5,32,69]
  ];
  for(const [grid,r,g,b] of layers){
    const cell=n/grid;
    const values=new Float32Array(grid*grid);
    for(let i=0;i<values.length;i++)values[i]=rand();
    const weight=new Float32Array(cell);
    for(let i=0;i<cell;i++){
      const t=i/cell;weight[i]=t*t*(3-2*t);
    }
    for(let y=0;y<n;y++){
      const a=Math.floor(y/cell)*grid,z=(a+grid)%values.length;
      const v=weight[y&(cell-1)];
      let index=y*n*4;
      for(let i=0;i<grid;i++){
        const j=(i+1)&(grid-1);
        const l=values[a+i]+v*(values[z+i]-values[a+i]);
        const d=values[a+j]+v*(values[z+j]-values[a+j])-l;
        for(let s=0;s<cell;s++,index+=4){
          const h=l+weight[s]*d;
          pixels[index]+=(r*h+.5)|0;
          pixels[index+1]+=(g*h+.5)|0;
          pixels[index+2]+=(b*h+.5)|0;
        }
      }
    }
  }
  // The final octave has one sample per texel, so stream the same
  // float values directly instead of allocating and interpolating 1M cells.
  for(let i=0;i<pixels.length;i+=4){
    const h=Math.fround(rand());
    pixels[i+1]+=(21*h+.5)|0;
    pixels[i+2]+=(105*h+.5)|0;
  }
  for(let y=0;y<n;y++){
    let brush=rand();
    for(let i=y*n*4;i<(y+1)*n*4;i+=4){
      brush+=.057*(rand()-brush);
      pixels[i+2]+=(31*brush+.5)|0;
      pixels[i+3]=128;
    }
  }
  // A cut has a dark core and a narrow rolled lip, on opposite sides
  // of zero. Mipmapped, these cancel each other instead of sparkling.
  function score(x,y,depth){
    const i=offset(x,y)+3;
    if(Math.abs(pixels[i]-128)<Math.abs(depth))pixels[i]=byte(128+depth);
  }
  for(let s=0;s<625;s++){
    const x=rand()*n,y=rand()*n,angle=rand()*Math.PI*2;
    const length=7+rand()**3*(rand()<.86?48:163);
    const count=rand()<.21?2+Math.floor(rand()*4):1;
    const thickness=.59+rand()**2*.97;
    const curve=(rand()-.5)*.0014;
    for(let k=0;k<count;k++){
      const a=angle+(rand()-.5)*.079,dx=Math.cos(a),dy=Math.sin(a);
      const advance=(rand()-.5)*length*.45,side=k*(1.7+rand()*5);
      let hardness=65+rand()*62;
      for(let j=0;j<length;j+=.73){
        if(rand()<.04)hardness=24+rand()*103;
        if(rand()<.08)continue;
        const pressure=Math.min(1,Math.sin(j*Math.PI/length)*3)*hardness;
        const w=curve*j*j+side+(rand()-.5)*.33;
        const u=x+dx*(j+advance)-dy*w,v=y+dy*(j+advance)+dx*w;
        for(let i=-2;i<=2;i++){
          const gap=thickness*i*.89;
          const depth=i===0?1:i===-1?.55:i===1?.17:i===2?-.91:-.4;
          score(Math.round(u-dy*gap),Math.round(v+dx*gap),pressure*depth);
        }
      }
    }
  }
  return pixels;
}

let tile;
export function abrasion(){
  if(!tile){
    tile=new T.DataTexture(millSurface(),n,n,T.RGBAFormat);
    tile.name='Steel / patina, enamel, grit, scored lip';
    tile.wrapS=tile.wrapT=T.RepeatWrapping;
    tile.generateMipmaps=true;
    tile.magFilter=T.LinearFilter;
    tile.minFilter=T.LinearMipmapLinearFilter;
    tile.needsUpdate=true;
  }
  return tile;
}
