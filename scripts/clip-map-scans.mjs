// The source images cover a rectangle. Do not spend download bytes on
// pixels the Texas shader can never see. Retain a generous skirt for
// anisotropic taps and the first five mip levels around the actual shape.
// node scripts/clip-map-scans.mjs landforms.png BlueMarble.jpg
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {PNG} from 'pngjs';
const size=2048;
const poly=JSON.parse(readFileSync('vendor/texas.geojson')).geometry.coordinates[0]
  .map(([lon,lat])=>[((lon+100)*.86/11.4+.5)*size,((31.1-lat)/11.4+.5)*size]);
const bands=[];
for(let j=0;j<size;j++){
  const line=[],y=j+.5;
  for(let k=1;k<poly.length;k++){
    const [x,z]=poly[k-1],[u,v]=poly[k];
    if((z>y)!==(v>y))line.push(x+(u-x)*(y-z)/(v-z));
  }
  bands.push(line.sort((a,b)=>a-b));
}
const halo=29,mask=new Uint8Array(size*size);
for(let j=0;j<size;j++)for(let k=0;k<bands[j].length;k+=2){
  for(let b=-halo;b<=halo;b++){
    const v=b+j;if(v<0||v>=size)continue;
    const low=Math.max(0,Math.floor(bands[j][k])-halo),high=Math.min(size,Math.ceil(bands[j][k+1])+halo);
    mask.fill(1,v*size+low,v*size+high);
  }
}
const [, ,landforms,mosaic]=process.argv;
for(const [name,src,fill,q] of [['landforms',landforms,[128,128,255],87],['texas',mosaic,[89,81,55],86]]){
  const p=PNG.sync.read(execFileSync('magick',[src,'-resize',size+'x'+size+'!','png32:-'],{maxBuffer:33554432}));
  for(let i=0;i<mask.length;i++)if(!mask[i]){
    p.data[4*i]=fill[0];p.data[4*i+1]=fill[1];p.data[4*i+2]=fill[2];
  }
  execFileSync('magick',['png:-','-strip','-quality',String(q),'vendor/terrain/'+name+'.webp'],{input:PNG.sync.write(p)});
}
