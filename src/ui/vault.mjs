import {sites} from '../sim/canon_texas.mjs';
import {vaultAt,vaultOffer,LOCKERS,PUMP_COST} from '../sim/vault.mjs';
import {explored} from '../sim/world.mjs';
import {fmt} from '../sim/constants.mjs';
import {explain} from '../sim/commands.mjs';
import {shell,cargoList} from './panel-parts.mjs';
import {turntable} from './field.mjs';
import {btn,command,esc,chosen,bname,sub,iconBtn,mini} from './common.mjs';
import {icon} from './icons.mjs';

const names={sealed:'Sealed entrance',refuge:'Storm refuge',emptied:'Collapsed entrance'};
function choice(b,plan,active){
  const shelter=plan==='refuge',gain=vaultOffer(b,plan);
  const text=shelter?'Spend '+PUMP_COST+' fuel drums from this band.':
    'Take '+LOCKERS.ammo+' ammo, '+LOCKERS.fuel+' fuel and '+LOCKERS.medStims+' Med-Stims.';
  return `<button class="field-option" aria-pressed="${active===plan}" data-tab="${plan}">
    ${icon(shelter?'barracks-tent':'gear-hammer')}
    <span><strong>${shelter?'Drain the entrance':'Empty the lockers'}</strong>
      <small class="quote">${text}</small>
      <small>${shelter?'Give resting crews shelter and faster healing. Supplies stay with the infirmary.':'Load the gear on this band. Removing the pump destroys the refuge.'}</small>
      <em>${gain.trust>0?'+':''}${fmt(gain.trust)} trust · +${gain.pride} Pride</em>
    </span>${icon('next')}
  </button>`;
}
export function stormVault(s,u){
  const b=chosen(s,u),id=u.region;
  if(!b||!explored(s.factions[s.player],id))return '';
  const state=vaultAt(s,id);
  if(!state)return '';
  const here=b.regionId===id,fresh=state==='sealed';
  const plan=fresh&&['refuge','emptied'].includes(u.tab)?u.tab:'';
  const act=plan&&{type:'OpenVault',targetRegionId:id,bandId:b.id,plan};
  const move={type:'Move',bandId:b.id,targetRegionId:id};
  const outcome=!here?'Send a band to the vault before making a decision.':!fresh?'The decision has been recorded.':
    act?explain(s,act)||'This decision is permanent.':'Select a plan to see how the site will change.';
  const preview=plan||state;
  const shelter=state==='refuge';
  return shell('Storm vault',esc(sites(id))+' &nbsp; / &nbsp; Collapsed depot','barracks-tent',`
    <div class="site-visit">
      <div>
        ${turntable('vault-'+preview,(plan?'Preview · ':'')+names[preview])}
        ${sub('Carried by '+esc(bname(b)))}
        <div class="resources-mini field-stock">${Object.keys(LOCKERS).map(k=>mini(k,b.gear[k])).join('')}</div>
      </div>
      <div class="site-plan">
        <div class="crew-strip"><b>${esc(bname(b))}</b><span>${sites(b.regionId)}</span>${cargoList(b.pack,['rations','water'])}</div>
        ${fresh?`<p>The depot floor has given way. Below it, a flooded stairwell leads to an old infirmary. The last working pump holds the door in place.</p>
        ${choice(b,'refuge',plan)}${choice(b,'emptied',plan)}`:
        `<div class="site-record"><span class="kicker">Survey record</span><h3>${names[state]}</h3>
        <p>${shelter?'The infirmary is dry. Bands resting here can recover during storms. Once they set out, they lose the protection of the vault.':
          'The pump is gone and the stairs have caved in. The underground stores are empty.'}</p>
        <p>Ordinary salvage above ground remains available. Runs left · ${s.regions[id].salvage}</p></div>`}
      </div>
    </div>
    <div class="bottom-row"><small class="field-outcome">${esc(outcome)}</small>
      ${!here?command(s,move,'Send band','footsteps','primary'):
        act?command(s,act,plan==='refuge'?'Drain entrance':'Take supplies',plan==='refuge'?'barracks-tent':'gear-hammer',plan==='refuge'?'primary':'danger'):
        btn('close','Back to map','map')}
    </div>`,'big field-panel',iconBtn('locate','target','See this location'));
}
