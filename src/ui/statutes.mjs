import {LAW_DEFS,makeSlot,fmt} from '../sim/constants.mjs';
import {bandsOf} from '../sim/world.mjs';
import {afterVote} from '../sim/bands.mjs';
import {explain} from '../sim/commands.mjs';
import {btn,command,esc,bname,signed,sub} from './common.mjs';
import {icon} from './icons.mjs';
import {shell} from './panel-parts.mjs';

const seal=['wheat','scales','three-friends','gear-hammer'];
function current(f,i){
  return LAW_DEFS[i][2].find(([id])=>id===f.laws[i].activeLawId);
}

export function laws(s,u){
  const f=s.factions[s.player],selected=Number(u.tab)||0;
  const time=s.day<f.policyDay?'Next vote on day '+f.policyDay:'Council ready';
  return shell('Society laws','','scales',`
    <p class="panel-intro">Choose a proposal to see how it affects your bands.</p>
    <div class="laws">${LAW_DEFS.map(([,name,options],slot)=>`
      <div class="law-row ${slot===selected?'open':''}">
        <h4>${icon(seal[slot])}${name}</h4>
        <button class="law-pick" data-tab="${slot}" aria-expanded="${slot===selected}">
          ${icon(seal[slot])}<span><strong>${name}</strong><small>${current(f,slot)[1]}${slot===selected?'<em>'+current(f,slot)[2]+'</em>':''}</small></span>${icon('next')}
        </button>
        ${options.map(([key,label,detail],choice)=>{
          const active=f.laws[slot].activeLawId===key;
          const text=`<span><strong>${label}${active?icon('check'):''}</strong><small>${detail}</small></span>`;
          if(active)return `<div class="btn proposal current" aria-label="${label} in force">${text}</div>`;
          return btn('consider:'+slot+':'+choice,text,'','proposal');
        }).join('')}
      </div>`).join('')}</div>
    <div class="bottom-row"><small>${time} · One change every 5 days</small>${btn('band','Review needs','three-friends','link')}</div>`,'big laws-panel');
}

export function vote(s,u){
  const [slot,choice]=u.tab.split(':').map(Number);
  const f=s.factions[s.player],before=f.laws[slot],after=makeSlot(slot,choice);
  const [,name,options]=LAW_DEFS[slot],[,label,detail]=options[choice];
  const cmd={type:'Law',slot,choice},block=explain(s,cmd);
  const delta=n=>`<b class="${n<0?'bad':n>0?'good':'muted'}">${n?signed(fmt(n)):'0'}</b>`;
  const rows=bandsOf(s).map(b=>{
    const {trust,standing}=afterVote(b,before,after);
    return `<tr data-affected="${b.id}">
      <th scope="row">${esc(bname(b))}<small>${esc(b.coreNorms.join(' · '))}</small></th>
      <td>${delta(trust-b.needs.trust)}</td><td>${delta(standing-b.needs.standing)}</td>
    </tr>`;
  }).join('');
  return shell(label,name,seal[slot],`
    <p class="replaces">Replaces ${current(f,slot)[1]}</p><p>${detail}</p>
    ${sub('Immediate effects')}
    <table class="vote-table">
      <thead><tr><th scope="col">Band</th><th scope="col">Trust</th><th scope="col">Standing</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="vote-window">${esc(block||'Next vote available on day '+(s.day+5)+'.')}</p>
    <div class="button-row">${btn('close','Cancel')}${command(s,cmd,'Enact law','scales','primary')}</div>`,
    'small-panel ballot');
}
