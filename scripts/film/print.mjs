// Conform the 24 fps camera rolls to the stereo printmaster. The optional
// last-shot argument makes proofs. Only the entire reel can ship in-game.
import {execFileSync} from 'node:child_process';
import {resolve,dirname} from 'node:path';
import {writeFileSync,unlinkSync,mkdirSync,statSync} from 'node:fs';
import {fps,reel,title} from './reel.mjs';

const [dir,mix,output,through=reel.at(-1).id]=process.argv.slice(2);
const last=reel.findIndex(c=>c.id===through);
if(!dir||!mix||!output||last<0)throw Error('Usage: print.mjs stock-directory mix.wav print.mp4 [last-shot]');
const proof=last<reel.length-1;
const width=Number(process.env.PRINT_WIDTH??(proof?960:1280));
const height=Math.round(width*608/1440/2)*2;
const crf=Number(process.env.PRINT_CRF??(proof?19:21));
const ink=process.env.PRINT_PRESET??(proof?'veryfast':'slow');
const stamp='Spaghetti Western Theme (Orchestral) by Markus Lindner, 2019, edited. '+
  'https://opengameart.org/content/spaghetti-western-theme-orchestral '+
  'CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ — Original synthetic narration.';
function streams(file){
  return JSON.parse(execFileSync('ffprobe',['-v','error','-count_packets','-show_streams','-of','json',file])).streams;
}
const list=['ffconcat version 1.0'];
let frames=0;
let size='';
for(const {id,frames:n} of reel.slice(0,last+1)){
  const file=resolve(dir,id+'.mkv');
  if(/[\r\n']/.test(file))throw Error('Invalid roll path');
  const [v]=streams(file);
  const shape=v.width+'x'+v.height+'/'+v.pix_fmt;
  if(v.codec_name!=='h264'||Number(v.nb_read_packets)!==n||v.r_frame_rate!==fps+'/1'||(size&&size!==shape))
    throw Error('Roll out of spec: '+id+' · '+shape+' · '+v.nb_read_packets+'/'+n);
  size=shape;
  list.push(`file '${file}'`,`duration ${(n/fps).toFixed(7)}`);
  frames+=n;
}
const seconds=frames/fps;
if(Number(streams(mix)[0].duration)+.001<seconds)throw Error('Short printmaster');
const target=resolve(output);
mkdirSync(dirname(target),{recursive:true});
const tmp=target+'.list-'+process.pid;
writeFileSync(tmp,list.join('\n')+'\n');
const fadeVideo=proof?.45:.74;
const fadeAudio=through==='inbound'?12.36:seconds-.52;
try{
  execFileSync('ffmpeg',['-hide_banner','-nostdin','-y','-loglevel','error','-f','concat','-safe','0',
    '-i',tmp,'-i',mix,'-map','0:v:0','-map','1:a:0','-map_metadata','-1',
    '-t',String(seconds),'-vf',`setpts=N/(${fps}*TB),scale=${width}:${height}:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt709,setsar=1,format=yuv420p,fade=t=in:d=0.2,fade=t=out:st=${seconds-fadeVideo}:d=${fadeVideo-.05}`,
    ...proof?['-af',`afade=t=out:st=${fadeAudio}:d=0.34`]:[],
    '-r',String(fps),'-fps_mode','cfr','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
    '-threads','3','-c:v','libx264','-preset',ink,'-profile:v','high','-crf',String(crf),'-g','48',
    '-c:a','aac','-b:a','160k','-ar','48000','-movflags','+faststart',
    '-metadata','title='+title,'-metadata','comment='+stamp,target],{stdio:'inherit'});
}finally{
  unlinkSync(tmp);
}
const [v,a]=streams(target);
if(Number(v.nb_read_packets)!==frames||Math.abs(v.duration-seconds)>.001||
  Math.abs(a.duration-seconds)>.025||a.channels!==2||a.codec_name!=='aac')throw Error('Conform failed');
console.log(through,frames+' frames',v.duration+' s',v.width+'×'+v.height,statSync(target).size+' bytes');
