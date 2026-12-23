// Use rendered controls. Hidden dialogs and disabled commands are never bypassed.
import {inspectViewport,assertViewport} from './measure.mjs';
import {nonblank} from './browser.mjs';
import assert from 'node:assert/strict';
export function controls(page,dir,report){
  const run=fn=>page.evaluate(fn);
  const state=()=>run(()=>window.__OWB_3D__.state());
  const hash=()=>run(()=>window.__OWB_3D__.hash());
  const stats=()=>run(()=>window.__OWB_3D__.stats());
  const wait=(fn,v)=>page.waitForFunction(fn,v,{timeout:125000});
  async function click(sel){
    const via=await page.evaluate(selector=>{
      const overlay=document.querySelector('#overlay');
      const scope=overlay.classList.contains('visible')?overlay:document;
      const visible=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[inert]');
      const find=()=>[...scope.querySelectorAll(selector)].find(visible);
      let b=find(),via='';
      if(!b&&scope===document){
        // Reach folded commands using the same visible controls as a player.
        // An open modal never accepts a command underneath it.
        for(const id of ['campaign-menu','bands-drawer','orders-drawer','camera-options','store-list']){
          const sheet=document.getElementById(id);
          if(!sheet||!sheet.querySelector(selector))continue;
          const opener=document.querySelector('[aria-controls="'+id+'"][aria-expanded="false"]');
          if(!opener||opener.disabled||!visible(opener))continue;
          via=opener.dataset.do;opener.click();b=find();break;
        }
      }
      if(!b||b.disabled)throw Error('Unavailable '+selector+' in '+(overlay.dataset.modal||'HUD')+' '+(b?.dataset.disabledReason||''));
      b.click();return via;
    },sel);
    if(via)(report.opened??=[]).push([via,sel]);
  }
  const act=id=>click('[data-do="'+id+'"]');
  const select=(field,value)=>page.locator('#overlay select[data-field="'+field+'"]').selectOption(String(value));
  const order=(type,fields={})=>page.evaluate(({type,fields})=>{
    const root=document.querySelector('#overlay.visible')||document.querySelector('#main');
    if(root.id==='main'&&!root.querySelector('#orders-drawer.drawn')){
      const menu=root.querySelector('[data-do="tray:orders"]');
      if(menu?.getClientRects().length&&!menu.disabled&&!menu.closest('[inert]'))menu.click();
    }
    const targets=[...root.querySelectorAll('button[data-cmd]')];
    const b=targets.find(el=>{
      if(!el.getClientRects().length)return false;
      const c=JSON.parse(el.dataset.cmd);
      return c.type===type&&Object.keys(fields).every(k=>c[k]===fields[k]);
    });
    if(!b||b.disabled)throw Error('Unavailable '+type+' '+JSON.stringify(fields)+' '+(b?.dataset.disabledReason||''));
    const cmd=JSON.parse(b.dataset.cmd);b.click();return cmd;
  },{type,fields});
  const check=async name=>{
    const v=assertViewport(await run(inspectViewport),name);
    (report.screens??=[]).push({name,modal:v.modal,theme:v.theme,controls:v.controlCount,
      document:[v.scrollWidth,v.scrollHeight],minContrast:Math.min(...Object.values(v.contrast))});
    return v;
  };
  const picture=async name=>{
    await page.mouse.move(1,1);
    // A late-game upload may block painting while the software GPU builds
    // the explored settlements. Require the toast to clear before capture.
    await page.locator('#toasts.show').waitFor({state:'hidden',timeout:125000});
    await page.evaluate(()=>document.fonts.ready);
    // Layout may be measurable a frame before the entrance animation has
    // painted. Require fully visible panels even on a busy software GPU.
    // Poll the computed style independently of the WebGL animation callback.
    // A late, fully explored map can keep the compositor busy across many
    // timer intervals. The CSS opacity and pixel checks still have to pass.
    await page.waitForFunction(()=>[...document.querySelectorAll(
      '#overlay.visible .panel, .origin-pane'
    )].every(e=>!e.getClientRects().length||getComputedStyle(e).opacity==='1'),null,{polling:150,timeout:180000});
    await check(name);
    const path=dir+name+'.png';
    await page.screenshot({path,animations:'disabled',timeout:125000});
    const size=await nonblank(path);
    assert.deepEqual([size.width,size.height],[1366,768]);
    (report.pictures??={})[name]=size;
  };
  const route=async (bandId,id)=>{
    await click('[data-band="'+bandId+'"]');
    await act('route');await select('dest',id);
    return order('Move',{bandId,targetRegionId:id});
  };
  const next=async (n=1)=>{
    // Dispatch a fresh click after each full HUD refresh, until a modal appears.
    const done=await page.evaluate(count=>{
      let i=0;
      while(i<count&&!document.querySelector('#overlay.visible')){
        const btn=document.querySelector('button[data-do="day"]');
        if(!btn||btn.disabled)throw Error('Clock stopped.');
        btn.click();i++;
      }
      return i;
    },n);
    assert.equal(done,n,'An event interrupted the clock');
  };
  return {state,hash,stats,wait,click,act,select,order,check,picture,route,next};
}
