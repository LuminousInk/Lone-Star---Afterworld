// Compare all built-in starting points to Node using an isolated unmodified
// HTML file. Exercise a real save, moment autosave, reload and main Continue.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,copyFile,rm,writeFile,readFile} from 'node:fs/promises';
import {join,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {openBrowser,nonblank} from './browser.mjs';
import {assertRenderer} from './measure.mjs';
import {controls} from './pilot.mjs';
import {MOMENTS,playMoment} from '../src/sim/moments.mjs';
import {newGame} from '../src/sim/state.mjs';
import {stateHash} from '../src/sim/hash.mjs';
import {tick} from '../src/sim/tick.mjs';
import {issue} from '../src/sim/commands.mjs';
const [out='.work/moments',html='dist/owb-texas-3d.html']=process.argv.slice(2);
const tmp=await mkdtemp(join(tmpdir(),'texas-moments-')),file=join(tmp,'texas.html');
await mkdir(out,{recursive:true});await copyFile(html,file);
const report={sha256:createHash('sha256').update(await readFile(file)).digest('hex'),
  records:[],small:[],errors:[],warnings:[],requests:[]};
async function session(touch=false){
  const {browser,page,errors,warnings,requests}=await openBrowser(file,touch?
    {look:'play-eden',touch:true,view:{width:390,height:844}}:{look:'play-needs'});
  const {wait,stats,hash,click,act,order,check,picture,next}=controls(page,out+sep,report);
  page.setDefaultTimeout(120000);
  const modal=()=>page.evaluate(()=>__OWB_3D__.ui().modal);
  const tap=id=>page.locator('[data-do="'+id+'"]:visible').last().tap();
  async function phone(name){
    const overflow=await page.evaluate(()=>{
      const p=document.querySelector('.panel')||document.querySelector('#main');
      return [document.documentElement.scrollWidth>innerWidth,document.documentElement.scrollHeight>innerHeight,p.scrollWidth>p.clientWidth+1];
    });
    assert.ok(overflow.every(x=>!x));
    const path=join(out,name+'.png');await page.screenshot({path,scale:'css',animations:'disabled'});
    report.small.push({name,...await nonblank(path),overflow});
  }
  try{
    report.browser=browser.version();
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await hash(),null);assert.equal(await modal(),'moments');
    if(touch){
      await phone('phone-eden');await tap('play:eden');
      const s=playMoment('eden');
      await wait(h=>__OWB_3D__.hash()===h,stateHash(s));
      await tap('day');assert.ok(tick(s));
      assert.equal(await hash(),stateHash(s));assert.equal(s.factions.eden.eden,4);
      await wait(()=>__OWB_3D__.stats().eden===4&&__OWB_3D__.stats().frames>=2);
      await phone('phone-paradise');assertRenderer(await stats());
      await tap('settings');await tap('menu');await tap('moments');
      await page.locator('.moments-panel [data-field=tab]').selectOption('vault');
      await phone('phone-shelter');await tap('play:vault');
      await wait(()=>__OWB_3D__.site()?.frames>1);await phone('phone-vault');
      assert.equal(await hash(),stateHash(playMoment('vault')));
    }else{
      await picture('ten-moments');
      assert.equal(await page.locator('.moments-grid nav button').count(),10);
      await act('close');await act('begin');await wait(()=>__OWB_3D__.ui().modal==='briefing');
      await act('dismiss');await next(2);
      const main=newGame();tick(main);tick(main);
      report.main=await hash();assert.equal(report.main,stateHash(main));
      await act('settings');await act('menu');
      for(const {id,day,origin} of MOMENTS){
        await act('load');await act('moments');
        await click('.moments-grid nav [data-tab="'+id+'"]');
        assert.equal(await hash(),null);
        await check('preview '+id);
        const s=playMoment(id);
        await act('play:'+id);
        const start=stateHash(s),sheet=await modal();
        assert.equal(await hash(),start);
        await check('moment '+id);
        if(s.crisis){
          assert.equal(sheet,'crisis');const c=await order('CrisisChoice',{choice:0});
          assert.ok(issue(s,c).ok);
        }else if(id==='needs'){
          assert.equal(sheet,'condition');
          assert.match(await page.locator('.pressure-name').innerText(),/Security/i);
          await act('close');
        }else if(id==='vault'){
          assert.equal(sheet,'stormVault');await click('[data-tab="refuge"]');
          const c=await order('OpenVault',{plan:'refuge'});assert.ok(issue(s,c).ok);await act('close');
        }else if(id==='houston'){
          assert.equal(sheet,'attack');
          const c=await order('Attack',{targetRegionId:'houston'});assert.ok(issue(s,c).ok);
        }
        assert.equal(await modal(),'');
        await next();assert.ok(tick(s));
        const after=await hash();assert.equal(after,stateHash(s));
        if(s.crisis)await order('CrisisChoice',{choice:0});
        await act('settings');await act('menu');
        console.log(id,day,start,after);
        report.records.push({id,day,origin,start,after,sheet});
      }
      await page.reload();await wait(()=>__OWB_3D__.ui().modal==='moments');
      await picture('resume-moment');
      await act('resumeMoment');
      report.resumed=await hash();assert.equal(report.resumed,report.records.at(-1).after);
      await act('settings');await act('menu');await act('continue');
      report.returned=await hash();assert.equal(report.main,report.returned);
      await wait(()=>__OWB_3D__.stats().frames>=2);
      assertRenderer(await stats());
    }
    assert.deepEqual([...errors,...warnings,...requests],[]);
  }catch(err){
    console.error(await page.evaluate(()=>__OWB_3D__.ui()),errors,warnings);
    await page.screenshot({path:join(out,'failure.png')});throw err;
  }finally{
    report.errors.push(...errors);report.warnings.push(...warnings);report.requests.push(...requests);
    await browser.close();
  }
}
try{
  await session();await session(true);report.pass=true;
}finally{
  await writeFile(join(out,'results.json'),JSON.stringify(report,null,2)+'\n');
  await rm(tmp,{recursive:true,force:true});
}
