// Check the measured size of every model name, description and button.
// Capture the actual wardrobe markup once per model. Resize that markup
// without keeping sixteen WebGL renderers alive. The separate portrait and
// assignment trials exercise the interactive canvases and file downloads.
import assert from 'node:assert/strict';
import {readFile,writeFile,copyFile,mkdtemp,rm,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {openBrowser} from '../browser.mjs';
import {looks} from '../../src/sim/appearances.mjs';
import {newGame} from '../../src/sim/state.mjs';
import {bandsOf} from '../../src/sim/world.mjs';
import {FACTIONS} from '../../src/sim/canon_texas.mjs';
const [file='dist/owb-texas-3d.html',out='.work/ward-fittings',engine='chromium',cache='']=process.argv.slice(2);
const dir=await mkdtemp(join(tmpdir(),'ward-fit-'));
const game=join(dir,'game.html'),paper=join(dir,'measure.html');
await mkdir(out,{recursive:true});
await copyFile(file,game);
const html=await readFile(game,'utf8'),digest=text=>createHash('sha256').update(text).digest('hex');
const labels=FACTIONS.flatMap(id=>bandsOf(newGame(2077,id)).map(b=>b.name));
const head=html.split('</head>')[0];
assert(head.includes('dialog.wardrobe'));
await writeFile(paper,head+'</head><body data-theme="amber"></body></html>');
const {browser,page,errors,warnings,requests}=await openBrowser(cache?paper:game,{
  engine,view:{width:568,height:320},look:cache?'':'rose',touch:true
});
page.setDefaultTimeout(180000);
const sizes=[[568,320],[640,320],[640,360],[740,360],[844,390],[915,412],[896,414],
  [320,568],[360,640],[375,667],[390,844],[412,915],[430,932],[600,800],[768,1024],
  [800,600],[820,676],[970,676],[1024,768],[1280,720],[1366,768],[1536,864],[1920,1080],
  [1280,676],[1536,690],[1920,705],[1024,780],[1024,781],[960,784],[1366,790],
  [1280,800],[1440,810],[768,783],[960,600],[480,320],[720,405],[810,540],[1180,820],
  [980,840],[1101,840],[1366,840],[1536,840],[1680,840],[1920,840],[2560,854],
  [1101,676],[1101,721],[1101,769],[1439,725],[1440,676],[1366,721],[1366,675],
  [768,1280],[1024,1366],[540,720],[393,852],[852,393]];
const report={engine,browser:browser.version(),sha256:digest(html),fixtureOnly:!!cache,errors,warnings,requests,checks:[],failures:[]};
try{
  let cards={};
  if(cache)cards=JSON.parse(await readFile(cache,'utf8'));
  else{
    await page.waitForFunction(()=>Number(document.querySelector('.ward-view canvas')?.dataset.frame)>0);
    await page.evaluate(()=>document.fonts.ready);
    cards=await page.evaluate(keys=>{
      const result={},shell=document.querySelector('dialog.wardrobe');
      const select=shell.querySelector('select.ward-picker');
      for(const [id,title] of Object.entries(keys)){
        select.value=id;
        select.dispatchEvent(new Event('change',{bubbles:true}));
        if(shell.querySelector('h2').textContent!==title)throw Error('Unexpected panel for '+title);
        result[id]=shell.innerHTML;
      }
      return result;
    },looks);
    await writeFile(join(out,'cards.json'),JSON.stringify(cards));
    assert.deepEqual(requests,[]);
    const fixture=pathToFileURL(paper).href;
    await page.goto(fixture,{timeout:180000});
    // The second local document is the isolated measurement surface.
    // Firefox may omit file: navigation events. In all engines the only
    // permitted request here is this exact second file, once.
    assert.equal(page.url(),fixture);
    if(requests.length){
      assert.deepEqual(requests,[fixture]);
      requests.shift();
    }
    report.localNavigation='measure.html';
  }
  assert.deepEqual(Object.keys(cards),Object.keys(looks));
  await page.evaluate(async ({cards,labels})=>{
    const root=document.createElement('dialog');
    root.className='wardrobe';
    document.body.append(root);root.showModal();
    root.innerHTML=cards.rose;
    await document.fonts.ready;
    const small=root.querySelector('.ward-apply small');
    const ruler=small.cloneNode(true);
    ruler.style.cssText='display:inline-block;position:fixed;white-space:nowrap;left:-2000px;font:inherit;font-size:15px';
    root.append(ruler);
    const width=name=>{ruler.textContent=name;return ruler.getBoundingClientRect().width};
    const longest=labels.slice().sort((a,b)=>width(b)-width(a))[0];ruler.remove();
    const problems=(id,slot)=>{
      const bad=[];
      for(const el of root.querySelectorAll('.ward-shell,.ward-view,.ward-head,.ward-navigator,.ward-controls,.ward-apply,h2,.ward-notes,.ward-spec,.ward-option,.ward-ticker,button')){
        if(!el.getClientRects().length)continue;
        const box=el.getBoundingClientRect(),name=el.dataset.ward||el.className||el.tagName;
        // Anton's descender metrics exceed its line box. For visible text
        // check the width and on-screen position. Check both scroll axes
        // on the containing panel and on all interactive elements.
        const visibleTitle=el.matches('h2,.ward-navigator')&&getComputedStyle(el).overflowY==='visible';
        const vertical=visibleTitle?0:el.scrollHeight-el.clientHeight,horizontal=el.scrollWidth-el.clientWidth;
        const cx=(box.left+box.right)/2,cy=(box.top+box.bottom)/2;
        const hidden=el.tagName==='BUTTON'&&!el.contains(document.elementFromPoint(cx,cy));
        if(box.x<-.25||box.y<-.25||box.right>innerWidth+.25||box.bottom>innerHeight+.25
          ||horizontal>1||vertical>1||hidden)bad.push({name,x:box.x,y:box.y,right:box.right,bottom:box.bottom,horizontal,vertical,hidden});
      }
      return bad.length?{id,slot,bad}:null;
    };
    window.measure=()=>{
      const failures=[];
      for(const [id,entry] of Object.entries(cards)){
        root.innerHTML=entry;
        const first=problems(id,'title');if(first)failures.push(first);
        root.querySelector('.ward-apply small').textContent=longest;
        root.querySelector('[data-ward=wear]').textContent='Assign model';
        root.querySelector('.ward-ticker').textContent='METAL  /  MARCH';
        const active=problems(id,'campaign');if(active)failures.push(active);
      }
      return {size:[innerWidth,innerHeight],models:Object.keys(cards).length,longest,failures};
    };
  },{cards,labels});
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height});
    const {failures,...sample}=await page.evaluate(()=>window.measure());
    assert.deepEqual(sample.size,[width,height]);
    report.checks.push(sample);
    report.failures.push(...failures.map(f=>({width,height,...f})));
    console.log(width+'x'+height,failures.length,'issues',failures[0]?.id||'',failures[0]?.bad.map(e=>e.name).join(',')||'');
  }
  for(const arr of [errors,warnings,requests])assert.deepEqual(arr,[]);
  report.measured=report.checks.length*Object.keys(looks).length*2;
  await writeFile(join(out,'layout.json'),JSON.stringify(report,null,2)+'\n');
  assert.equal(report.failures.length,0,'Check layout.json');
  console.log(engine,report.measured,'wardrobe layouts passed.');
}finally{
  await browser.close();await rm(dir,{recursive:true,force:true});
}
