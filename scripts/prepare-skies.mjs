// Prepare linear Radiance probes for sampling in the single-file renderer.
import {readFileSync,writeFileSync} from 'node:fs';
import {PNG} from 'pngjs';
function decode(file){
  const source=readFileSync(file);
  const [line,height,width]=source.toString('ascii',0,240).match(/-Y (\d+) \+X (\d+)\n/),w=+width,h=+height;
  let p=source.indexOf(line)+line.length;
  const row=new Uint8Array(w*4),map=new Float32Array(w*h*3);
  for(let y=0;y<h;y++){
    if(source[p++]!==2||source[p++]!==2||source[p++]*256+source[p++]!==w)throw Error('Expected RLE scanline');
    for(let k=0;k<w*4;){
      const n=source[p++];
      if(n>128){row.fill(source[p++],k,k+n-128);k+=n-128}
      else{row.set(source.subarray(p,p+n),k);p+=n;k+=n}
    }
    for(let x=0;x<w;x++){
      const scale=2**(row[x+w*3]-136);
      for(let j=0;j<3;j++)map[(y*w+x)*3+j]=row[x+j*w]*scale;
    }
  }
  return {w,h,map};
}
for(const arg of process.argv.slice(2)){
  const [file,gain]=arg.split('=');
  const {w,h,map}=decode(file);
  const lums=[],out=new PNG({width:w,height:h/2});
  let high=0,u=0,v=0;
  for(let i=0;i<w*h/2;i++){
    const b=map[3*i]*.2126+map[3*i+1]*.7152+map[3*i+2]*.0722;
    if(b>high){high=b;u=i%w;v=Math.floor(i/w)}
    if(i%41===0)lums.push(b);
  }
  lums.sort((a,b)=>a-b);
  const m=lums[Math.floor(lums.length*.61)],exposure=gain?Number(gain):.5/m;
  console.log(file,m.toFixed(4),high.toFixed(2),u,v,Math.round((1-v*2/h)*90),exposure.toFixed(3));
  for(let i=0;i<w*h/2;i++){
    for(let k=0;k<3;k++){
      const x=map[i*3+k]*exposure;
      const c=x*(1+x*.18)/(1+x);
      out.data[4*i+k]=Math.max(0,Math.min(255,Math.round(255*Math.pow(c,.454545))));
    }
    out.data[4*i+3]=255;
  }
  writeFileSync(file.replace('.hdr','.png'),PNG.sync.write(out))
}
