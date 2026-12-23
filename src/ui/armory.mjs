import {sites} from '../sim/canon_texas.mjs';
import {GEAR,GEAR_KEYS,fmt} from '../sim/constants.mjs';
import {townAt,assetsAt} from '../sim/world.mjs';
import {power,shortages} from '../sim/combat.mjs';
import {btn,command,chosen,pct,esc,hint} from './common.mjs';
import {shell,focusBand} from './panel-parts.mjs';
import {grille,counter,illustration} from './mechanism.mjs';

// Every row moves physical supplies at this settlement or field cache.
// Inspecting an item is separate from moving it. The wells are read-only.
export function equipment(s,u){
  const b=chosen(s,u),stock=assetsAt(s,b.regionId,s.player),t=townAt(s,b.regionId);
  const k=GEAR_KEYS.includes(u.gearSlot)?u.gearSlot:'scrapRifles',lot=u.lot===5?5:1;
  const transfer=(id,amount)=>{
    const count=Math.abs(amount),name=GEAR[id].name;
    const text=(amount>0?'Give band ':'Return to stock · ')+count+' '+name;
    return command(s,{type:'Equip',bandId:b.id,item:id,amount},(amount>0?'+':'−')+count,'','tiny',text,text);
  };
  const row=id=>`<div class="gear-row${id===k?' selected':''}">
    <label class="rack-item" ${hint(GEAR[id].detail)}>
      <input id="rack-${id}" type="radio" name="gear" data-field="gearSlot" value="${id}" ${id===k?'checked':''}>
      ${illustration(id)}<strong>${GEAR[id].name}</strong>
    </label>
    <span class="stock-qty">${stock[id]}</span>
    <span class="held-qty">${b.gear[id]}</span>
    <div class="exchange">${transfer(id,-lot)}${transfer(id,lot)}</div>
  </div>`;
  const well=(id,label)=>{
    const n=b.gear[id];
    return `<div class="loadout-well${n?'':' empty'}" ${hint(GEAR[id].name+' · '+n)}>
      <span class="well-name">${label}</span><div class="socket">
        ${n?illustration(id)+'<b>×'+n+'</b>':'<small>Empty</small>'}
      </div>
    </div>`;
  };
  const missing=shortages(b);
  const detail=GEAR[k].detail;
  const info=(title,n)=>`<div><span>${title}</span><span>${n}</span></div>`;
  const stats=`<section class="read-glass" aria-live="polite" aria-label="Band equipment report">
    <h3>${esc(b.prominentLeader.name)}</h3>
    <div class="stat-set">
      ${info('Survivors',b.pop)}
      ${info('Health',pct(b.health)+'/100')}
      ${info('Motivation',pct(b.motivation)+'/100')}
      ${info('Strength',power(s,b))}
      ${info('Defense',power(s,b,true))}
    </div>
    <div class="stat-set ration-stats">
      ${info('Water',fmt(b.pack.water))}
      ${info('Rations',fmt(b.pack.rations))}
    </div>
    <div class="stat-set rack-stats">
      <h4>${GEAR[k].name}</h4>
      <p>${detail}</p>
      ${info('Carried',b.gear[k])}
      ${info(t?.owner===s.player?'In store':'Field cache',stock[k])}
      ${missing.length?'<p class="bad">Out of '+missing.join(' and ')+'.</p>':''}
    </div>
  </section>`;
  return shell('Equipment',sites(b.regionId),'rifle',`
    <section class="locker" aria-label="Stores and transfers">
      <div class="supply-line">
        <h3>${t?.owner===s.player?'Settlement stores':'Field cache'}</h3>
        <div class="lot" role="group" aria-label="Transfer amount">
          <small>Move</small>${[1,5].map(n=>'<button data-do="lot:'+n+'" aria-label="Transfer '+n+' at a time" aria-pressed="'+(n===lot)+'">'+counter(n)+'</button>').join('')}
        </div>
      </div>
      <div class="gear-table">
        <div class="rack-caption" aria-live="polite"><b>${GEAR[k].name}</b> ${detail}</div>
        <div class="gear-row head"><span>Equipment</span><span>Stock</span><span>Band</span><span>Transfer</span></div>
        ${GEAR_KEYS.map(row).join('')}
      </div>
    </section>
    <section class="loadout" aria-label="Equipped by band">
      <div class="figure-stage" aria-label="Rotate the band model"></div>
      ${well('powerArmor','Armor')}
      <div class="sidearms">${well('scrapRifles','Scrap') + well('laserRifles','Laser')}</div>
    </section>
    ${stats}
    <div class="bench-keys">
      ${command(s,{type:'Supply',bandId:b.id},'Refill pack','wheat','','Draw up to 21 water and 21 rations from local stores.')}
      ${btn('workshop','Workshop','factory')+btn('convoy','Trade convoy','truck')}
    </div>
    <div class="return-plate">
      ${grille()}
      <button class="done-key" data-do="dismiss" aria-label="Done"><span class="stencil" data-legend="Done">Done</span><span class="plunger" aria-hidden="true"></span></button>
    </div>`,'big equipment-panel',focusBand(s,u));
}
