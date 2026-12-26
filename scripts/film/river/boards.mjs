// A silent, timed series of boards. Only one still per cut is required.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {draft,end} from './draft.mjs';
const sharp=createRequire(import.meta.url)('sharp');
sharp.concurrency(1);
const [film,cache,output]=process.argv.slice(2);
mkdirSync(cache,{recursive:true});
const edit=[
  [0,'carrier8'],[1,'carrier46','I run dispatch here in Abilene.'],
  [4,'table0','Tuesday nights, I spread out\nan old road map'],
  [7.75,'table1','and deal Texas hold ’em.'],
  [10,'table0','One cap buys you in.'],[12,'table0','Winner takes all.'],
  [14,'table1','Two cards you keep to yourself.'],
  [17,'table1','Five go in the middle.'],[19,'table1','Those belong to everybody.'],
  [21,'table2','Try explainin’ that last part to Dallas.'],
  [24,'rush26','Rusk wants to put Texas back together.'],
  [27,'rush49','His Brotherhood likes to raise big.'],
  [30,'table2','Most folks fold before the flop.'],
  [33,'table3'],[35,'leaf36'],[36.25,'eden55'],[38,'eyes44'],
  [39,'machine45','Shale’s got a whole army of\nmutants out west.'],
  [42.5,'stockton57','Got a machine called CALIX\ndoin’ his figuring.'],
  [46,'shale41','They’re all in.'],
  [49,'table4','And the Hand Gang?'],[50.75,'table4'],
  [52,'ridge18','They wait for you in the parking lot.'],
  [55,'cutoff21'],[56,'charm1'],[56.75,'charm47'],[57.5,'impact33'],[58.5,'fallen47'],
  [60,'west32','Six rigs went west this morning.'],
  [63,'west32','Seed corn. Pump parts.'],
  [65,'inbound52','When your well quits,\nyou don’t ask who owns Texas.'],
  [69,'inbound98','You ask when the truck’s coming.'],
  [72,'sights51','Two made it past Sweetwater.'],
  [74,'visor61'],[75,'table6','That last card’s called the river.'],
  [77,'table5','That last card’s called the river.'],[77.75,'table5'],
  [78.5,'rescue95'],[80,'rescue95','That’s my little brother under the hat.'],
  [83.25,'rescue95','Big fella keepin’ him on his feet?'],
  [86.25,'rescue95','One of Keats’s boys.'],[88.25,'rescue95','From Austin.'],
  [90,'lower68'],[91.25,'gift40'],[92.5,'gift66'],[93.5,'gift82'],
  [94,'back73','Folks keep askin’ me who won.'],[97,'awaken53'],[99,'awaken119'],
  [100,'ask57','My brother’s dealin’ Tuesday.'],[102.75,'title44']
];
const spoken=edit.map(c=>c[2]).filter((s,i)=>s&&s!==edit[i-1]?.[2]).join(' ').replaceAll('\n',' ');
assert.equal(spoken,draft.map(c=>c[4]).filter(Boolean).join(' '));
const list=['ffconcat version 1.0'];
const w=960,h=540,ph=406,rate=24;
for(const [i,[t,key,line]] of edit.entries()){
  const duration=(edit[i+1]?.[0]??end)-t;
  assert(duration>0&&Number.isInteger(duration*rate));
  const text=line?.split('\n')||[];
  const picture=await sharp(readFileSync(join(film,key+'.png'))).resize(w,ph).removeAlpha().png().toBuffer();
  const layers=[{input:picture,left:0,top:0}];
  for(const [n,copy] of text.entries()){
    const svg='<svg width="1024" height="76" xmlns="http://www.w3.org/2000/svg"><text x="512" y="49" font-family="DejaVu Sans" fill="#ffefce" font-size="35" text-anchor="middle">'+copy+'</text></svg>';
    const {data,info}=await sharp(Buffer.from(svg)).trim().png().toBuffer({resolveWithObject:true});
    assert(info.width<=w-46,copy);
    layers.push({input:data,left:Math.round((w-info.width)/2),top:Math.round(ph+(h-ph-info.height)/2+(n-(text.length-1)*.5)*47)});
  }
  const name='frame-'+String(i).padStart(2,'0')+'.jpg';
  await sharp({create:{width:w,height:h,channels:3,background:'#080706'}}).composite(layers)
    .jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile(join(cache,name));
  list.push("file '"+name+"'","option framerate "+rate,"duration "+duration);
  if(i===edit.length-1)list.push("file '"+name+"'","option framerate "+rate);
}
const path=resolve(cache,'boards.ffconcat');
writeFileSync(path,list.join('\n')+'\n');
console.log('Assembled',edit.length,'panels and',spoken.split(' ').length,'words');
execFileSync('ffmpeg',['-y','-nostdin','-hide_banner','-v','error','-threads','1','-f','concat','-safe','0','-i',path,
  '-t',String(end),'-filter_threads','1','-vf','fps=24,scale=960:540:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1,fade=t=in:d=.33,fade=t=out:st=104.43:d=.52'.replaceAll('d=.','d=0.'),
  '-an','-c:v','libx264','-crf','19','-threads','2','-g','96','-preset','veryfast','-movflags','+faststart','-colorspace','bt709',
  '-color_trc','bt709','-color_primaries','bt709','-metadata','title=The River · Silent storyboard','-metadata','comment=Draft 01, picture and dialogue timing study. No soundtrack.',output],{stdio:'inherit'});
const [v]=JSON.parse(execFileSync('ffprobe',['-v','error','-count_packets','-show_streams','-of','json',output])).streams;
assert.equal(Number(v.nb_read_packets),rate*end);assert.equal(Number(v.duration),end);
console.log(v.nb_read_packets,'frames');
