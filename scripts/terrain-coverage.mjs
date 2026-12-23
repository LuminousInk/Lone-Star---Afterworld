// Sample the unobstructed part of the first survey on both layouts.
// A functioning HUD and map labels alone can yield thousands of colours
// and full dynamic range, even if the entire canvas underneath is missing.
export function terrainCoverage({width,height,data}){
  const columns=8,rows=4;
  let populated=0;
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
    const colors=new Set();
    let lit=0;
    for(let s=0;s<16;s++)for(let t=0;t<16;t++){
      const x=Math.floor(width*(.1+(i+(s+.5)/16)*.8/columns));
      const y=Math.floor(height*(.16+(j+(t+.5)/16)*.34/rows));
      const at=(y*width+x)*4;
      const luma=(data[at]*2+data[at+1]*5+data[at+2])/8;
      if(luma>36&&data[at+3]>=225){
        lit++;
        colors.add((data[at]<<16)|(data[at+1]<<8)|data[at+2]);
      }
    }
    if(lit>=128&&colors.size>=32)populated++;
  }
  return {populated,tiles:columns*rows};
}
