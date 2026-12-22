// The HUD and dialogs are rendered from state. Remember the control by
// its action, never by its old position in a changing inventory or roster.
const actions=['do','field','tab','cmd','inspect','band','preview','group','idea','detail','theme','speed','region'];
const controls='button:enabled,select:enabled,input:enabled,textarea:enabled,a[href],[tabindex="0"]';
function reference(element){
  if(!element)return '';
  if(element.dataset.speed!=null)return '[data-speed]';
  if(element.id)return '#'+CSS.escape(element.id);
  const key=actions.find(k=>element.dataset[k]!=null);
  return key?'[data-'+key+'="'+CSS.escape(element.dataset[key])+'"]':'';
}
function shown(element){
  return !!element&&!element.disabled&&element.getClientRects().length&&
    !element.closest('[hidden],[inert]')&&getComputedStyle(element).visibility!=='hidden';
}
export function navigation(main,overlay){
  let depth=0,name='';
  const trail=[];
  function snapshot(){
    const root=name?overlay:main;
    const item=document.activeElement;
    const target=root.contains(item)?reference(item):'';
    const panel=overlay.querySelector('.panel');
    const sheet=name?null:item.closest?.('.flyout,.drawn');
    const toggle=sheet?.id?'[aria-controls="'+CSS.escape(sheet.id)+'"]':'';
    const opening=!name&&target&&item.matches('[aria-expanded="false"][aria-controls]:focus-visible')?item.getAttribute('aria-controls'):'';
    return {name,target,toggle,opening,y:panel?.scrollTop||sheet?.scrollTop||0};
  }
  function restore(previous,next,levels){
    const level=next?1+levels:0;
    const uninterrupted=depth===level&&name===next;
    if(level>depth)trail[depth]=previous;
    const saved=uninterrupted?previous:level<depth?trail[level]:null;
    trail.length=level;
    name=next;depth=level;
    const root=name?overlay:main;
    const host=overlay.querySelector('.panel');
    if(host){
      host.tabIndex=-1;
      if(level>1){
        const back=host.querySelector('.panel-tools [data-do="close"]');
        if(back){
          back.setAttribute('aria-label','Go back · Esc');back.dataset.tip='Go back · Esc';
          back.querySelector('use')?.setAttribute('href','#ico-back');
        }
      }
    }
    if(saved?.name===name){
      if(host&&saved.y>0)host.scrollTop=saved.y;
      if(!host&&saved.opening){
        // The order and roster sheets precede their toggles in DOM order.
        // Enter goes straight to their first action, Escape returns to the toggle.
        const region=document.getElementById(saved.opening);
        if(region?.matches('.flyout,.drawn')&&shown(region)){
          const first=[...region.querySelectorAll(controls)].find(el=>shown(el)&&!el.matches('[data-do="fold"],.map-fold'));
          if(first){first.focus();return}
        }
      }
      for(const selector of [saved.target,saved.toggle]){
        if(!selector)continue;
        const control=[...root.querySelectorAll(selector)].find(shown);
        if(!control)continue;
        const sheet=control.closest('.drawn,.flyout');
        if(sheet&&saved.y>0)sheet.scrollTop=saved.y;
        control.focus({preventScroll:true});
        return;
      }
    }
    if(host&&!document.querySelector('dialog[open]'))host.focus({preventScroll:true});
  }
  function cycle(event){
    if(!name||event.key!=='Tab'||document.querySelector('dialog[open]'))return;
    const options=[...overlay.querySelectorAll(controls)].filter(shown);
    const current=options.indexOf(document.activeElement);
    const back=event.shiftKey;
    if(current<0||current===(back?0:options.length-1)){
      event.preventDefault();options.at(back?-1:0)?.focus();
    }
  }
  return {snapshot,restore,cycle};
}
