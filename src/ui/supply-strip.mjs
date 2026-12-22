import {forecast} from '../sim/economy.mjs';
import {RES,div,fmt} from '../sim/constants.mjs';
import {sites} from '../sim/canon_texas.mjs';
import {icon} from './icons.mjs';
import {btn,esc,hint,resIcon,signed,title} from './common.mjs';

// Keep only inventory totals on the map. All changes behind the numbers
// use the same local forecast as the workshop, including fractional units.
export function supplyStrip(s,u,t){
  const {gain,use}=forecast(s,t),expanded=u.tray==='stores';
  const place=sites(t.regionId),weather=s.weather;
  const low=k=>gain[k]<use[k]&&t.stock[k]<(use[k]-gain[k])*5;
  const lines=RES.map(k=>title(k)+' '+fmt(t.stock[k])+' ('+signed(fmt(gain[k]-use[k]))+'/day)');
  const description=place+' stores · '+weather.type+'\n'+lines.join('\n');
  const conditions=weather.type==='Clear'?'Normal production':weather.type==='Drought'?'Aquifers at one quarter yield':'Find shelter to avoid radiation damage';
  const symbol=weather.type==='Clear'?'sun':weather.type==='Drought'?'water-drop':'radioactive';
  return `<button type="button" class="resources" aria-controls="store-list" aria-expanded="${expanded}" data-do="tray:stores"
    aria-label="${esc(description)}" ${hint(description)}>
    ${RES.map(k=>`<span class="resource${low(k)?' bad':''}">${icon(resIcon[k])}<small>${title(k)}</small><b>${div(t.stock[k],10)}</b></span>`).join('')}
    ${weather.type!=='Clear'?icon(symbol,'bad'):icon('next','caret')}
  </button>
  <section id="store-list" class="flyout stock-sheet" ${expanded?'':'hidden'} aria-label="Capital stores">
    <div class="sheet-head"><strong>${esc(place)} stores</strong>${btn('fold','Close','','link')}</div>
    <table><thead><tr><th>Supply</th><th>Stored</th><th>Made</th><th>Used</th><th>Net / day</th></tr></thead>
    <tbody>${RES.map(k=>`<tr><th scope="row">${icon(resIcon[k])}${title(k)}</th><td>${fmt(t.stock[k])}</td><td>${fmt(gain[k])}</td><td>${fmt(use[k])}</td><td class="${gain[k]<use[k]?'bad':'good'}">${signed(fmt(gain[k]-use[k]))}</td></tr>`).join('')}</tbody></table>
    <small>Before shipments, packs and orders.</small>
    <div class="weather-line">${icon(symbol)}<span>${esc(weather.type)}${weather.left?' · '+weather.left+'d left':''}<small>${conditions}</small></span></div>
    ${btn('capitalWorkshop','Open workshop','factory','full')}
  </section>`;
}
