// Assemble and verify the watch-and-march showcase. This is an offline
// Blender studio film. The game and its WebGL walkthrough have separate tests.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,basename} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {modelRecords,caption,shot,slug,verifyFilm,minimumSamples} from './reels.mjs';
const [source,frames,out,part='core']=process.argv.slice(2);
if(!source||!frames||!out)throw Error('Usage: node scripts/crew/screening.mjs MODEL_DIR FRAME_DIR OUTPUT_DIR [core|trail|riders|armor|complete|ID]');
const {base,ids,frames:total,offset,seconds}=shot(part);
const digest=buf=>createHash('sha256').update(buf).digest('hex');
const fileDigest=async file=>digest(await readFile(file));
const json=async file=>JSON.parse(await readFile(file,'utf8'));
const exports=await modelRecords();
const report={rate:24,seconds,frames:total,start:offset*96,cast:[],videos:[]};
const run=(name,args)=>execFileSync(name,args,{encoding:'utf8',maxBuffer:1024*1024*10});
const ff=(...args)=>run('ffmpeg',['-nostdin','-hide_banner','-v','error','-y','-xerror','-threads','2','-filter_threads','2',...args]);
const filters=['format=rgb24','pad=w=iw:h=iw*4/3:x=0:y=0:color=0x111615'];
const mono='vendor/fonts/ibm-plex-mono-500.woff2',display='vendor/fonts/barlow-condensed-700.woff2';
const label=(text,start,end,x,font,size,color)=>filters.push(
  "drawtext=fontfile="+font+":text='"+text+"':fontsize=h*"+size+":fontcolor="+color+
  ":x="+x+":y=h*0.969-text_h/2:enable='between(n,"+start+","+end+")'");
await mkdir(out,{recursive:true});
const images=new Set(),dimensions=new Set();
for(const [i,id] of ids.entries()){
  const name=caption(id);
  const data=await json(join(frames,id+'.json'));
  const expected=exports.get(id);
  const glb=await fileDigest(join(source,id+'.glb'));
  assert.equal(expected.glb,glb);
  if(expected.blend)assert.equal(expected.blend,data.sha256);
  assert.equal(data.width,720);assert(data.samples>=minimumSamples(id));
  assert.equal(data.file,id+'.blend');
  assert.equal(data.sha256,await fileDigest(join(source,id+'.blend')));
  assert.equal(data.bones,expected.joints);
  assert.equal(data.rate,report.rate);
  assert.equal(data.frameCount,96);
  assert.equal(data.poses.length,96);
  assert.deepEqual(data.measurements,Array.from({length:58},(_,k)=>38+k));
  assert.ok(Math.max(...data.cover)>.86&&Math.max(...data.cover)<.93);
  assert.equal(data.width*5,data.height*4);
  assert.equal(data.width%24,0);
  const start=i*96,original=start+report.start,checksums=[];
  dimensions.add(data.width);
  for(const [j,pose] of data.poses.entries()){
    assert.equal(pose.frame,original+j);assert.equal(pose.clip,j<38?'Watch':'March');
    const f=join(frames,String(pose.frame).padStart(4,'0')+'.png');
    const png=await readFile(f);
    assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16),data.width);
    assert.equal(png.readUInt32BE(20),data.height);
    const sha=digest(png);images.add(sha);checksums.push(sha);
  }
  const poses=['Watch','March'].map(clip=>{
    const rows=data.poses.filter(p=>p.clip===clip),different=new Set(rows.map(p=>p.bones)).size;
    assert.ok(different>=24);
    assert.ok(Math.abs(rows[0].angle-rows.at(-1).angle)>.5);
    return {clip,frames:rows.length,different};
  });
  report.cast.push({id,name,glb,take:digest(checksums.join('')),bones:data.bones,source:data.sha256,renderer:data.renderer,samples:data.samples,cover:data.cover,fitted:data.measurements.length,poses});
  label(String(offset+i+1).padStart(2,'0'),start,start+95,'w*.036',mono,'.023','0xffc05d');
  label(name,start,start+95,'w*.111',display,name.length>29?'.029':'.032','0xf4edde');
  label('WATCH',start,start+37,'w*.962-text_w',mono,'.020','0xffc05d');
  label('MARCH',start+38,start+95,'w*.962-text_w',mono,'.020','0xffc05d');
}
assert.equal(images.size,total);assert.equal(dimensions.size,1);
report.sourceFrames=digest([...images].join(''));
const [width]=dimensions;
const sourceVideo=join(out,base+'-hd.mp4'),phoneVideo=join(out,base+'.mp4');
const color=['-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv'];
const codec=['-c:v','libx264','-threads','3','-an','-pix_fmt','yuv420p','-g','48','-movflags','+faststart',...color];
filters.push('scale=in_range=full:out_range=tv:out_color_matrix=bt709','format=yuv420p');
ff('-framerate','24','-start_number',String(report.start),'-i',join(frames,'%04d.png'),'-frames:v',String(total),'-vf',filters.join(','),...codec,'-crf','16','-preset','slow',sourceVideo);
for(const pass of [1,2]){
  ff('-i',sourceVideo,'-vf','scale=480:640:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt709,setsar=1',
    ...codec,'-preset','slow','-b:v','1030k','-pass',String(pass),'-passlogfile',join(frames,base+'-bitrate'),'-f','mp4',pass===1?'/dev/null':phoneVideo);
}
for(const [file,w] of [[sourceVideo,width],[phoneVideo,480]]){
  const {streams:[meta]}=JSON.parse(run('ffprobe',['-v','error','-count_frames','-select_streams','v:0',
    '-show_entries','stream=codec_name,pix_fmt,nb_read_frames,duration,r_frame_rate,width,height','-of','json',file]));
  assert.equal(meta.codec_name,'h264');assert.equal(Number(meta.nb_read_frames),total);
  assert.equal(meta.r_frame_rate,'24/1');assert.equal(+meta.duration,seconds);
  assert.equal(meta.width,w);assert.equal(meta.height,w*4/3);
  const sums=ff('-i',file,'-vf','scale=96:128','-f','framemd5','-');
  const states=sums.split('\n').filter(line=>line.startsWith('0,')).map(line=>line.split(',').at(-1));
  assert.equal(states.length,total);assert.equal(new Set(states).size,total);
  const bytes=await readFile(file);
  assert(bytes.indexOf('moov')>0&&bytes.indexOf('moov')<bytes.indexOf('mdat'),'Fast start metadata missing');
  const entry={...meta,file:basename(file),sha256:digest(bytes),bytes:bytes.length,unique:total,decoded:digest(states.join(''))};
  report.videos.push(entry);
  console.log(w,'px',entry.bytes,'bytes',entry.sha256);
}
const sheet=join(out,base+'.jpg'),cols=ids.length>7?4:2;
const tile="select='eq(mod(n,96),32)+eq(mod(n,96),54)'";
const grid=(file,w,c,dest)=>ff('-i',file,'-vf',tile+',scale='+w+':'+w*4/3+
  ':in_color_matrix=bt709:out_color_matrix=bt601,tile='+c+'x'+ids.length*2/c+
  ':padding=3:color=0x181c19','-frames:v','1','-q:v','2',dest);
grid(sourceVideo,336,cols,sheet);
grid(phoneVideo,240,ids.length===1?cols:ids.length,join(frames,slug(part)+'-proof.jpg'));
report.sheet=await fileDigest(sheet);
await verifyFilm(part,report);
report.pass=true;
await writeFile(join(frames,slug(part)+'.json'),JSON.stringify(report,null,2)+'\n');
console.log('Checked both encodes,',total,'original frames,',ids.length*2,'moving shots and',ids.length,'model packages.');
