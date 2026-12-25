import {looks,originals,suits} from '../sim/appearances.mjs';
import {printModel} from './model-print.mjs';
import {stage} from '../render/figures/atelier/stage.mjs';
const notes={
  scout:['Feather scout','A split dust coat, stitched riding leathers and a hand-wrapped fan. Brass fittings anchor two breathing hoses to the back.'],
  mohawk:['Ridge gunner','Armored sleeves and a raised crest frame the respirator. The induction rifle rests across both hands.'],
  rose:['Rose Assaultron','A rose sits below the single optic. Each claw has three hinged fingers. Choose Art to return to the illustrated pose.'],
  halo:['Halo commander','A spiked brass frame follows the collar of the powered suit. A wax seal holds a strip of weathered parchment to the shoulder.'],
  oracle:['Signal mystic','A red hood frames Iris’s pleated veil. Turn her sideways to see the fork that holds the orb on her backpack.'],
  t51:['T-51 pilot','A mint shell with a striped shoulder guard. The brass knee hubs turn with the greaves and the rear pistons slide as the pilot walks.'],
  patrol:['Patrol armor','An enamel star marks the breastplate. Turn the frame to inspect the cooling grille behind the harness.'],
  foundry:['Foundry armor','Heat shields protect the upper arms. The orange paint carries warning stripes on the visor and collar.'],
  recon:['Recon armor','A narrow visor and a raised radio mast distinguish this dark green suit.'],
  flint:['Red lens','Her hat is broad enough to shade both red lenses. A cutaway duster leaves her holster within reach.'],
  marshal:['Brass marshal','A polished pair of mechanical arms, a short revolver and spurred boots. Turn her sideways to see the elbow bearings.'],
  ribbon:['Red scarf','A red scarf and a single plume stand out above her green riding coat. Two coat tails swing independently.'],
  witch:['Geiger witch','Three lenses read a sealed sample. The bent brim has a green lining and a lattice of purple cord.'],
  duelist:['Filter duelist','Two blades ride behind her belt. Follow the hose from the mask to the collar and the pressure bottle at her back.'],
  ranger:['Vault ranger','A copper guard protects a patched blue jumpsuit. The wrist display and the coils on her salvaged rifle still glow.'],
  warden:['Ash warden','Both gauntlets brace the charged mace. Her skirt lifts with the leading knee as she walks.']
};
const section=id=>Object.hasOwn(originals,id)?'Crew':Object.hasOwn(suits,id)?'Armor':'Travelers';
const glyphs={
  before:'M15 4l-8 8 8 8',after:'M9 4l8 8-8 8',close:'M5 5l14 14M5 19L19 5',
  home:'M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5M12 8v8M8 12h8',
  turn:'M7 6c-3 1-5 3-5 6 0 3 4 6 10 6s10-3 10-6c0-4-4-6-10-6m3-4-4 4 4 4',
  play:'M7 4l13 8-13 8Z',pause:'M8 5v14M16 5v14',
  step:'M5 5l10 7L5 19ZM19 5v14',left:'M18 5l-8 7 8 7M4 5v14',
  closer:'M4 12h16M12 4v16',farther:'M4 12h16',
  camera:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  expand:'M5 19L19 5M6 5H19V18',
  paint:'M12 2a10 10 0 0 1 0 20A10 10 0 0 1 12 2ZM12 2v20M12 7h8M12 12h10M12 17h8'
};
function icon(glyph){
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyphs[glyph]+'"/></svg>';
}
const button=(key,label,glyph='',tip=label)=>'<button type="button" data-ward="'+key+'" title="'+tip+'" aria-label="'+tip+'">'+(glyph?icon(glyph):'')+label+'</button>';
const number=i=>String(i+1).padStart(2,'0');

// Inspections share one context. Each session owns its scene and input handlers.
let inspectionCanvas;
export function wardrobe({start='rose',list=Object.keys(looks),metal,setup=false,apply,band='',leave}={}){
  if(document.querySelector('dialog.wardrobe'))return;
  const groups=[...new Set(list.map(section))];
  const hosted=(setup||!leave)&&/^https?:$/.test(location.protocol)
    &&/\/(index\.html|studio\.html)?$/.test(location.pathname);
  const brand=hosted
    ?'<a class="ward-logo ward-collection" aria-label="Browse all models, places and convoys"><span>✦</span> ALL MODELS '+icon('expand')+'</a>'
    :'<div class="ward-logo"><span>✦</span> TEXAS <i>/</i> FIELD MODELS</div>';
  const root=document.createElement('dialog');root.className='wardrobe';root.setAttribute('aria-label','Survivor models');
  root.innerHTML=`<div class="ward-shell">
    <div class="ward-head">${brand}
      <span class="ward-ticker"></span>
      ${leave?button('close','','close','Close model viewer'):''}</div>
    <div class="ward-view">
      <canvas tabindex="0" aria-label="3D model. Drag to turn, pinch or scroll to zoom, hold Shift and drag to pan."></canvas>
      <div class="ward-aim">${button('closer','','closer','Zoom in')}${button('farther','','farther','Zoom out')}${button('home','','home','Reset camera')}${button('camera','','camera','Capture model · P')}</div>
      <div class="ward-motion">${button('play','','play','Play animation')}${button('step','','step','Step one pose')}${button('turn','','turn','Rotate automatically')}</div>
      <div class="ward-framing">${button('reference','Art','','Restore illustration view')}${button('all','Full')}${button('upper','Kit')}${button('face','Head')}</div>
      <div class="ward-hint">Drag to rotate &nbsp; · &nbsp; Pinch or scroll to zoom</div>
    </div>
    <div class="ward-controls">
      <div class="ward-navigator">${button('before','','before','Previous model')}<div aria-live="polite"><span class="ward-code"></span><h2></h2>
        ${list.length>1?`<select class="ward-picker" aria-label="Choose a model">${groups.map(name=>`<optgroup label="${name}">${list.filter(id=>section(id)===name).map(id=>`<option value="${id}">${looks[id]}</option>`).join('')}</optgroup>`).join('')}</select>`:''}</div>${button('after','','after','Next model')}</div>
      <p class="ward-notes"></p>
      <div class="ward-option"><strong>Motion</strong><div>${button('idle','Watch')}${button('march','March')}</div></div>
      <div class="ward-option"><strong>Finish</strong><div>${button('ink','Ink')}${button('metal','Metal')}</div></div>
      ${groups.length>1?`<div class="ward-groups" role="group" aria-label="Model collections">${groups.map(g=>`<button type="button" data-ward="group" data-group="${g}">${g}</button>`).join('')}</div>`:''}
      <div class="ward-index${groups.length>1?' ward-grid':''}" ${list.length===1?'hidden':''}>${list.map((id,i)=>`<button type="button" data-ward="item" data-model="${id}"><span>${number(i)}</span>${looks[id]}</button>`).join('')}</div>
      <p class="ward-spec"></p>
      ${apply?'<div class="ward-apply"><small></small>'+button('wear',setup?'Use at start':'Assign model')+button('standard','Standard kit')+'</div>':''}
    </div>
  </div>`;
  const one=q=>root.querySelector(q),act=a=>one('[data-ward="'+a+'"]');
  const press=(el,b)=>el.setAttribute('aria-pressed',String(!!b));
  const placeholder=one('canvas'),picker=one('.ward-picker');
  const canvas=inspectionCanvas??=placeholder;
  if(canvas!==placeholder)placeholder.replaceWith(canvas);
  function reveal(name){
    for(const b of root.querySelectorAll('[data-group]'))press(b,b.dataset.group===name);
    for(const b of root.querySelectorAll('[data-model]'))b.hidden=section(b.dataset.model)!==name;
  }
  if(list.length===1)root.classList.add('ward-single');
  if(picker)picker.addEventListener('change',()=>command('item',picker.value));
  let index=Math.max(0,list.indexOf(start)),view,key='',disposed=false,chosenFinish=metal!==undefined;
  if(apply)one('.ward-apply small').textContent=band;
  function render(s){
    if(!s.id)return;
    if(s.id!==key){
      key=s.id;one('h2').textContent=notes[key][0];one('.ward-notes').textContent=notes[key][1];
      one('.ward-code').textContent='MODEL '+number(index)+'   /   '+number(list.length-1);
      one('.ward-spec').textContent=s.triangles.toLocaleString('en-US')+' triangles   /   '+s.joints+' joints';
      reveal(section(key));
      if(picker)picker.value=key;
      if(hosted)one('.ward-collection').href='./models.html#legends/'+key;
      for(const el of root.querySelectorAll('[data-model]'))press(el,el.dataset.model===key);
    }
    act('reference').hidden=key!=='rose';
    one('.ward-view').classList.toggle('ward-plate',s.crop===3&&s.material===0);
    const play=act('play'),label=(s.paused?'Play':'Pause')+' animation';
    if(play.title!==label){play.title=label;play.setAttribute('aria-label',label);play.innerHTML=icon(s.paused?'play':'pause')}
    for(const [n,on] of Object.entries({turn:s.spin,idle:!s.walking,march:s.walking,ink:!s.material,metal:s.material}))press(act(n),on);
    ['all','upper','face','reference'].forEach((x,i)=>press(act(x),i===s.crop));
    one('.ward-ticker').textContent=(s.material?'METAL':'INK')+'  /  '+(s.walking?'MARCH':'WATCH');
  }
  const finish=(selected)=>{
    if(disposed)return;
    const ink=!!selected&&view?.stats().material===0;
    disposed=true;view?.dispose();root.close();canvas.remove();root.remove();
    if(selected!==undefined)apply?.(selected,ink);
    leave?.();
  };
  function command(name,id){
    if(name==='close')return finish();
    if(!view)return;
    if(name==='camera')return printModel(root,view,notes[key][0]);
    if(name==='wear'||name==='standard')return finish(name==='wear'?list[index]:'');
    if(name==='group'){reveal(id);return}
    if(name==='before'||name==='after'||name==='item'){
      index=name==='item'?list.indexOf(id):(index+(name==='before'?-1:1)+list.length)%list.length;
      if(list[index]!==key){
        view.select(list[index]);
        if(!chosenFinish&&view.stats().material!==Number(key!=='rose'))view.act('paint');
        // Link directly to one figure in the standalone viewer.
        if(!leave&&!apply&&history.replaceState){
          try{history.replaceState(null,'','#'+list[index])}catch{}
        }
      }
      return;
    }
    if(name==='reference'&&key!=='rose')return;
    if(name==='idle'||name==='march'){
      if(view.stats().walking!==(name==='march'))view.act('walk');
    }else if(name==='ink'||name==='metal'){
      chosenFinish=true;
      if(view.stats().material!==Number(name==='metal'))view.act('paint');
    }else view.act(name);
  }
  root.addEventListener('click',e=>{
    e.stopPropagation();
    const b=e.target.closest('[data-ward]');if(b)command(b.dataset.ward,b.dataset.model||b.dataset.group);
  });
  root.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Escape'&&leave){e.preventDefault();finish();return}
    if(e.target.tagName==='SELECT')return;
    if(e.target.tagName==='BUTTON'&&[' ','Enter'].includes(e.key))return;
    const name=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'closer',ArrowDown:'farther',' ':'play',
      Home:'home','0':'reference','1':'all','2':'upper','3':'face',',':'before','.':'after',r:'turn',m:'paint',p:'camera'})[e.key];
    if(name){e.preventDefault();command(name)}
  });
  root.addEventListener('cancel',e=>{e.preventDefault();if(leave)finish()});
  document.body.append(root);root.showModal();
  try{
    view=stage(canvas,render);view.select(list[index]);
    if(metal??(key!=='rose'))view.act('paint');
    canvas.focus({preventScroll:true});
  }catch(err){
    const message=document.createElement('p');
    message.textContent='Could not start the 3D viewer. Enable WebGL2 in your browser and try again.';
    one('.ward-view').replaceChildren(message);console.error(err);
  }
  return {close:finish,stats:()=>view?.stats()};
}

// A direct model link opens the same viewer as the band inspector. The
// assignment only changes when the player explicitly accepts an outfit.
export function chooseModel(b,initial,{execute,render,toast,locked,setup}){
  let changed=false;
  const previous=b||setup?.outfit;
  const stage=(look,ink)=>{
    setup.outfit=look?{look,ink}:null;
    render();
    toast(look?looks[look]+' · First band of your next new campaign.':'Standard equipment will appear on your first band.');
  };
  wardrobe({start:initial||previous?.look||'rose',setup:!!setup,
    band:b?.name||'First band of a new campaign',metal:!initial&&previous?.look?!previous.ink:undefined,
    apply:setup?stage:b&&!locked?(look,ink)=>{
      const result=execute({type:'SetLook',bandId:b.id,look,ink});
      if(result.ok){changed=true;toast(b.name+(look?(ink?' · Ink model assigned.':' · Metal model assigned.'):' · Standard kit restored.'))}
    }:undefined,
    leave(){
      if(initial)try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
      if(!changed&&b)render();
      document.querySelector((b?'#overlay':'#main')+' [data-do="outfits"]')?.focus({preventScroll:true});
    }
  });
}
