// Isolated typography stress test using the release styles and actual panel
// functions. The full Playwright scenarios exercise every order separately.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {tmpdir} from 'node:os';
import {mkdtemp,readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {openBrowser} from './browser.mjs';
import {newGame} from '../src/sim/state.mjs';
import {firstWeek,practice} from '../src/ui/exercise.mjs';
import {LEGENDS,legendIds} from '../src/sim/legends.mjs';
import {issue} from '../src/sim/commands.mjs';
const [dest='.work/advisor-fitting',engine='chromium',source='dist/owb-texas-3d.html']=process.argv.slice(2);
const html=await readFile(source,'utf8');
const js=await build({stdin:{contents:`
  export {advisors} from './src/ui/advisors.mjs';
  export {primer} from './src/ui/primer.mjs';
  export {sprite} from './src/ui/icons.mjs';
  export {titleScreen} from './src/ui/title.mjs';
`,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm',loader:{'.svg':'text'}});
const {advisors,primer,sprite,titleScreen}=await import('data:text/javascript;base64,'+Buffer.from(js.outputFiles[0].contents).toString('base64'));
const cases=[];
for(const legend of legendIds){
  const s=newGame(2077,'eden'),entry=LEGENDS[legend],u={legend};
  function stage(state){
    cases.push({name:legend+'-'+state,panel:advisors(s,u)});
  }
  const send=(task,more={})=>assert(issue(s,{type:'Advisor',task,advisor:legend,...more}).ok);
  stage('radio');s.day=entry.radio;stage('ready');
  send('hire',{terms:'oath'});stage('oath');send('appoint');stage('post');
  const r=s.advisors.roster[legend];s.day+=10;r.days=10;stage('veteran');
  r.terms='paid';r.due=0;stage('paid');
  const other=legendIds.find(id=>LEGENDS[id].post===entry.post&&id!==legend);
  s.day=112;assert(issue(s,{type:'Advisor',advisor:other,task:'hire',terms:'paid'}).ok);
  assert(issue(s,{type:'Advisor',advisor:other,task:'appoint'}).ok);
  stage('replace');r.terms='broken';r.due=entry.radio+13;stage('broken');
}
const {state:s,lesson}=firstWeek();
for(const key of ['send','day','day','nutrition','shelter','oath','appoint','send','day','day','research','day','teach','day','records',null]){
  cases.push({name:'lesson-'+lesson.step+(lesson.hint&&lesson.step==='needs'?'-hint':''),main:primer(s,{lesson})});
  if(key)assert(practice(s,lesson,key).ok);
}
for(const origin of ['tex_bos','eden','houston'])for(const recent of [null,{day:365}]){
  cases.push({name:'title-'+origin+'-'+(recent?.day||0),main:titleScreen({origin},recent)});
}
const folder=await mkdtemp(join(tmpdir(),'owb-dialogs-')),file=join(folder,'panels.html');
await mkdir(dest,{recursive:true});
await writeFile(file,html.split('<script type="text/plain"')[0]+sprite()+'<style>*{animation:none!important;transition:none!important}</style></body></html>');
const {page,browser,errors,warnings,requests}=await openBrowser(file,{engine});
try{
  const report={sha256:createHash('sha256').update(html).digest('hex'),engine,count:cases.length,viewports:[]};
  await page.evaluate(async()=>{await Promise.all([...document.fonts].map(f=>f.load()))});
  for(const [width,height] of [[1366,768],[1280,720],[1024,680],[768,1024],[390,844],[360,640],[320,568],[844,390],[667,375],[568,320]]){
    await page.setViewportSize({width,height});
    const result=await page.evaluate(samples=>{
      const overlay=document.querySelector('#overlay'),main=document.querySelector('#main');
      const failures=[],scroll=[];
      for(const item of samples){
        main.innerHTML=item.main||'';overlay.classList.toggle('visible',!!item.panel);
        overlay.innerHTML=item.panel||'';
        const root=document.querySelector('.panel,.first-week,.title-screen');
        const diff=root.scrollHeight-root.clientHeight;
        if(diff>1)scroll.push([item.name,diff]);
        for(const e of [root,...root.querySelectorAll('button,select')]){
          if(!e.getClientRects().length)continue;
          const r=e.getBoundingClientRect();
          if(r.left<-.75||r.right>innerWidth+.75||r.top<-.75||e===root&&r.bottom>innerHeight+.75||
            e.scrollWidth>e.clientWidth+1||e.tagName==='BUTTON'&&e.scrollHeight>e.clientHeight+1)
            failures.push([item.name,e.className,e.textContent.slice(0,15),e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]);
        }
      }
      return {failures,scroll};
    },cases);
    const sorted=result.scroll.sort((a,b)=>b[1]-a[1]);
    const stats={width,height,failures:result.failures.length,internalScroll:sorted.length,maxScroll:sorted[0]||[]};
    console.log(width,height,stats.failures,stats.internalScroll,stats.maxScroll,result.failures.slice(0,2));
    if(result.failures.length||sorted.length)await writeFile(join(dest,width+'.json'),JSON.stringify(result));
    report.viewports.push(stats);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(warnings,[]);assert.deepEqual(requests,[]);
  assert(report.viewports.every(v=>v.failures===0));
  assert(report.viewports.filter(v=>v.width>=1000).every(v=>v.internalScroll===0));
  await writeFile(join(dest,'layout.json'),JSON.stringify(report,null,2)+'\n');
}finally{await browser.close();await rm(folder,{recursive:true,force:true})}
