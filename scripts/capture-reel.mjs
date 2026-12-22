// Record short, phone-friendly shots from the deployed game's own canvas.
// Only the renderer's wall clock is stepped. Campaign time and movement
// use the same orders, daily ticks and keyboard controls as normal play.
import {openBrowser} from './browser.mjs';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const [shot='tanker',out='.work/reels/'+shot,file='dist/owb-texas-3d.html',pixels='768']=process.argv.slice(2);
const width=Number(pixels),height=Math.round(width*9/32)*2,rate=20;
await mkdir(out,{recursive:true});
const {browser,page,errors,warnings,requests}=await openBrowser(file,{view:{width,height}});
const digest=body=>createHash('sha256').update(body).digest('hex');
const report={shot,sha256:digest(await readFile(file)),width,height,rate,frames:0,events:[],errors,warnings,requests};
const act=key=>page.evaluate(k=>{
  const e=document.querySelector('[data-do="'+k+'"]');
  if(!e||e.disabled)throw Error('Unavailable '+k);
  e.click();
},key);
const command=async c=>assert.deepEqual(await page.evaluate(x=>__OWB_3D__.command(x),c),{ok:true,reason:''});
const day=async()=>assert.equal(await page.evaluate(()=>__OWB_3D__.step()),true);
const draw=(ms,capture=false)=>page.evaluate(([d,c])=>window.captureStep(d,c),[ms,capture]);
async function mark(name){
  const data=await page.evaluate(()=>{
    const api=__OWB_3D__,s=api.state(),r=api.stats(),b=s.bands.find(i=>i.id===api.ui().band);
    return {centre:api.unitScreen(b.id),day:s.day,state:api.hash(),order:b.order.type,where:b.regionId,gl:r.glError,models:r.models,
      shaders:r.programsOK,view:r.camera,webgl2:r.webgl2};
  });
  assert.ok(data.shaders&&data.webgl2&&data.gl===0);
  if(shot==='road'){
    assert.ok(data.centre.visible&&Math.abs(data.centre.x-width/2)<width*.04&&Math.abs(data.centre.y-height/2)<height*.05,
      'Camera lost contact with the traveller at '+name+' '+JSON.stringify(data.centre));
    if(name==='End')assert.ok(data.models.details.find(b=>b.id==='tex_bos-1')?.fine,'Lost the close view at Waco');
  }
  report.events.push({name,frame:report.frames,...data});
  console.log(name,report.frames,'day',data.day,data.order,data.where,data.state);
}
async function shoot(n,dt=50,key){
  if(key)await page.keyboard.down(key);
  for(let i=0;i<n;i++){
    const url=await draw(dt,true);
    const jpg=Buffer.from(url.split(',')[1],'base64');
    assert.ok(jpg.length>4800,'Blank frame '+report.frames);
    await writeFile(join(out,String(report.frames++).padStart(4,'0')+'.jpg'),jpg);
    if(report.frames%10===0)console.log('Frame',report.frames);
  }
  if(key)await page.keyboard.up(key);
}
async function focus(){
  await page.keyboard.press('f');
  for(let i=0;i<4;i++)await draw(245);
}
try{
  await page.evaluate(async()=>{
    await document.fonts.ready;
    let now=0,id=0,queue=new Map();
    window.requestAnimationFrame=f=>{queue.set(++id,f);return id};
    window.cancelAnimationFrame=k=>queue.delete(k);
    window.captureStep=(d,c)=>{
      now+=d;
      const batch=queue;queue=new Map();
      for(const f of batch.values())f(now);
      if(c)return document.getElementById('tabletop').toDataURL('image/jpeg',.961);
    };
  });
  await act('settings');
  await page.locator('[data-detail="full"]').evaluate(e=>e.click());
  await act('close');await act('begin');await draw(33);await draw(33);await act('dismiss');
  let started=false;
  for(let i=0;i<100;i++){
    await draw(112);
    if(await page.evaluate(()=>__OWB_3D__.stats().frames>0)){started=true;break}
    await page.waitForTimeout(35);
  }
  assert.ok(started,'Scene failed to start');
  const first='tex_bos-1',targetRegionId='waco';
  if(shot==='tanker'){
    await command({type:'Move',bandId:'tex_bos-2',targetRegionId});await day();await day();
    await command({type:'Convoy',bandId:first,item:'water',amount:10,targetRegionId});
    await focus();await mark('Water from Dallas');await shoot(12,23,'z');
    await day();await mark('Outside Dallas');await shoot(24,27);
    await day();await mark('On the road');await shoot(18,26,'x');await shoot(10,35);
    await day();await mark('Delivery');await shoot(16,32);
    assert.equal(report.events.at(-1).where,'waco');
  }else if(shot==='crew'){
    await focus();await mark('Iron Spur');await shoot(32,24,'z');
    await command({type:'SetLook',bandId:first,look:'rose',ink:false});await focus();
    await mark('Rose');await shoot(38,23,'x');await shoot(5,41);
    await command({type:'SetLook',bandId:first,look:'scout',ink:false});await focus();
    await mark('Scout');await shoot(34,24,'z');await shoot(7,45);
  }else if(shot==='road'){
    await command({type:'Move',bandId:first,targetRegionId});await day();await focus();
    await mark('Southbound');await shoot(38,37,'x');await shoot(14,43);
    await day();await mark('Waco');await shoot(26,25);await shoot(17,24,'z');
  }else throw Error('Unknown shot '+shot);
  await mark('End');
  assert.deepEqual([...errors,...warnings,...requests],[]);
}finally{await browser.close()}
const path=join(out,shot+'.mp4');
execFileSync('ffmpeg',['-y','-v','error','-threads','2','-framerate',String(rate),'-i',join(out,'%04d.jpg'),'-frames:v',String(report.frames),
  '-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
  '-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-an',
  '-c:v','libx264','-pix_fmt','yuv420p','-threads','2','-crf','19','-preset','medium','-movflags','+faststart',path],{stdio:'inherit'});
report.movie=digest(await readFile(path));
await writeFile(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
console.log(path,report.frames,report.movie);
