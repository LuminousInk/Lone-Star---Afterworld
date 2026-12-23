import assert from 'node:assert/strict';

// This callback runs in Chromium against the actual rendered page. Overflow
// checks include bounding boxes because the desktop document hides scrollbars.
export function inspectViewport(){
  const {innerWidth:w,innerHeight:h}=window,doc=document.documentElement;
  const problems=[];
  const descendants=q=>[...document.querySelectorAll(q)];
  const major=['.panel','.panel-body','.title-screen','.title-dossier','.origin-pane','.hud-left','.hud-right','.plate','.map-tools','.hud-top','.hud-bottom','.today','.review-bar','.resources','.orders','.route-track','.custom-wrap','.tree','.law-row','.nation-preview','.nation-grid','.nation-columns','.nation-index','.catalog-filters','.model-columns','.figure-stage','.model-manifest','.origin-perk','.hud-bottom nav','.stock-sheet','#camera-options','.command-dock','.time-row','.nav-toggle'];
  const controls=['#overlay button','#main button','select','input:not([hidden])','textarea'];
  const visible=e=>!!e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
  const examine=(e,checkScroll)=>{
    if(!visible(e))return;
    const r=e.getBoundingClientRect(),err=[];
    if(r.left<-.5||r.right>w+.5)err.push('horizontal bounds');
    if(r.top<-.5||r.bottom>h+.5)err.push('vertical bounds');
    if(checkScroll&&e.scrollWidth>e.clientWidth+1)err.push('horizontal scroll');
    if(checkScroll&&e.scrollHeight>e.clientHeight+1)err.push('vertical scroll');
    if(err.length)problems.push({element:e.className||e.tagName,text:e.textContent.trim().slice(0,38),why:err,
      rect:[r.x,r.y,r.width,r.height].map(Math.round),scroll:[e.scrollWidth,e.scrollHeight]});
  };
  for(const e of descendants(major.join(',')))examine(e,true);
  for(const e of descendants(controls.join(',')))examine(e,e.tagName==='BUTTON');
  const hud=descendants('.hud-left,.hud-right,.flyout,.hud-top,.hud-bottom,.identity,.top-tools,.resources,.time-row,.nav-toggle,.command-dock').filter(visible);
  for(let i=0;i<hud.length;i++)for(const second of hud.slice(i+1)){
    // Parent bars now contain their own tools. Check siblings, and
    // check every independent surface against the other groups.
    if(hud[i].contains(second)||second.contains(hud[i]))continue;
    const a=hud[i].getBoundingClientRect(),b=second.getBoundingClientRect();
    const x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
    if(x>1&&y>1)problems.push({element:hud[i].className,overlaps:second.className,pixels:[x,y].map(Math.round)});
  }
  if(doc.scrollWidth>w||doc.scrollHeight>h||document.body.scrollWidth>w||document.body.scrollHeight>h)
    problems.push({element:'document',scroll:[doc.scrollWidth,doc.scrollHeight]});
  const unresolvedIcons=descendants('use').map(e=>e.getAttribute('href')).filter(n=>!n?.startsWith('#')||!document.getElementById(n.slice(1)));
  const missingReasons=descendants('button:disabled').filter(e=>!e.dataset.disabledReason||!e.dataset.tip).map(e=>e.textContent.slice(0,30));
  const external=descendants('[src],[href]').map(e=>e.getAttribute('href')??e.getAttribute('src')).filter(x=>!x.match(/^(?:#|data:|blob:)/));
  const css=getComputedStyle(document.body);
  function luminance(key){
    let v=css.getPropertyValue('--'+key).trim().slice(1);
    if(v.length===3)v=v.split('').map(c=>c+c).join('');
    return [.2126,.7152,.0722].reduce((sum,a,j)=>{
      const code=parseInt(v.slice(j*2,j*2+2),16)/255;
      return sum+a*(code<=.04045?code/12.92:((code+.055)/1.055)**2.4);
    },0);
  }
  function contrast(a,b){
    const x=luminance(a)+.05,y=luminance(b)+.05;
    return Number(Math.max(x/y,y/x).toFixed(2));
  }
  const ratios={};
  for(const key of ['paper','muted','faint','accent','good','bad']){
    for(const bg of ['base','card'])ratios[key+'-'+bg]=contrast(key,bg);
  }
  ratios['primary-label']=contrast('ink','accent');
  return {width:w,height:h,scrollWidth:doc.scrollWidth,scrollHeight:doc.scrollHeight,
    theme:document.body.dataset.theme,modal:document.querySelector('#overlay')?.dataset.modal||'',
    contrast:ratios,problems,unresolvedIcons,missingReasons,external,controlCount:descendants(controls.join(',')).filter(visible).length};
}
export function assertViewport(result,name,width=1366,height=768){
  assert.equal(result.width,width);assert.equal(result.height,height);
  for(const key of ['problems','unresolvedIcons','missingReasons','external'])
    assert.deepEqual(result[key],[],name+' '+key+' '+JSON.stringify(result[key]));
  for(const [key,value] of Object.entries(result.contrast))
    assert.ok(value>=4.5,name+' '+key+' has insufficient contrast '+value);
  return result;
}
export function assertRenderer(stats){
  assert.equal(stats.webgl2,true);assert.equal(stats.revision,'170');assert.equal(stats.glError,0);
  assert.ok(stats.shaders>=8&&stats.programsOK,'Expected linked terrain, water, fog and miniature programs');
  assert.ok(stats.frames>=2&&stats.triangles>10000&&stats.calls>5,'Expected a drawn 3D tabletop');
  return stats;
}
