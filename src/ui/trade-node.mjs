import {prospects,proposeCargo} from '../sim/markets.mjs';
import {ORIGINS,NODES,sites,factionName,isMutant} from '../sim/canon_texas.mjs';
import {capital,townAt,free} from '../sim/world.mjs';
import {knows,fmt} from '../sim/constants.mjs';
import {icon} from './icons.mjs';
import {shell,line,focusBand} from './panel-parts.mjs';
import {chosen,esc,btn,bname,sub,command} from './common.mjs';

const stages={
  survey:'Unsurveyed',held:'Held',signed:'Charter',rival:'Rival charter',
  hostile:'At war',trade:'Trade',study:'Research',visit:'Visit',vacant:'Vacant'
};
const marks={held:'good',signed:'good',rival:'bad',hostile:'bad'};

export function tradeList(s,u){
  return '<div class="hub-list">'+prospects(s,s.factions[s.player],chosen(s,u).regionId).map(p=>
    '<button data-do="node:'+p.id+'"><span>'+esc(NODES[p.id])+'</span><b class="'+(marks[p.stage]||'')+'">'+stages[p.stage]+'</b>'+icon('next')+'</button>'
  ).join('')+'</div>';
}

const seat=owner=>esc(ORIGINS[owner]?.name||factionName(owner));
function report(s,f,b,p){
  const place=sites(p.id),arrived=b.regionId===p.id;
  const next=(mode,label,glyph='next')=>btn('plan:'+mode,label,glyph,'primary');
  const result={advice:'',actions:[]};
  const add=action=>result.actions.push(action);
  if(p.stage==='survey'){
    result.advice='The highway chart names '+place+'. Send a band to '+sites(p.step)+' to find out what lies ahead. Each survey opens the next stretch of road.';
    if(p.route?.length)add(next('route','Scout '+sites(p.step),'map'));
  }else if(p.stage==='held'||p.stage==='signed'){
    result.advice=p.stage==='held'?'Your people hold '+place+'. Keep a garrison supplied to defend it.':
      'Your charter with '+seat(p.owner)+' counts toward unification. A change of government here will end the agreement.';
    if(!arrived)add(next('route','Visit '+place,'map'));
    else if(p.stage==='held')add(next('workshop','Workshop','factory'));
  }else if(p.stage==='rival'||p.stage==='hostile'){
    result.advice=p.stage==='rival'?seat(p.holder)+' has the only charter in '+place+'. You can seek another market or break the charter by taking the town.':
      'War has closed this market to your caravans. Capturing the town would give your society control of the node.';
    add(next('attack','Review defenses','rifle'));
  }else if(p.stage==='vacant'){
    result.advice='There is no government here. A migration can establish a new settlement.';
    if(!arrived)add(next('convoy','Plan migration','truck'));
  }else{
    const underfunded=capital(s).stock.caps<p.fee;
    const canSend=townAt(s,b.regionId)?.owner===f.id;
    if(p.stage==='trade'||underfunded){
      const trade=p.stage==='trade';
      result.advice=trade?'A completed trade raises reputation by 25. Trading surplus supplies earns caps to cover the charter fee.':
        'The capital needs '+fmt(p.fee-capital(s).stock.caps)+' more caps to sign. Sell surplus goods or wait for production.';
      if(canSend)add(next('convoy','Plan trade convoy','truck'));
      else if(f.capital!==b.regionId)add(next('home','Return to '+sites(f.capital),'home'));
      if(arrived&&trade&&isMutant(p.owner)&&!f.talks?.includes(p.owner))
        add(command(s,{type:'Parley',bandId:b.id},'Parley · 3 water','water-drop'));
    }else if(p.stage==='study'){
      result.advice='Your reputation is high enough. Research Chartered Brahmin Convoys before sending a delegation.';
    }else if(arrived){
      result.advice='Your delegation can sign here. The fee comes from '+sites(f.capital)+'.';
      add(command(s,{type:'Charter',bandId:b.id},'Sign charter · '+fmt(p.fee)+' caps','book-cover','primary'));
    }else{
      result.advice='The council is ready to sign. A band must reach '+place+' while the agreement is available.';
      add(next('route','Visit '+place,'map'));
    }
    if(!knows(f,'convoys'))add(next('ideas','Review research','light-bulb'));
  }
  if(!free(b)){
    result.actions=!knows(f,'convoys')&&p.fee?[next('ideas','Review research','light-bulb')]:[];
    result.advice+=' '+esc(bname(b))+' is busy. Choose an idle band to plan a new order.';
  }
  return result;
}
export function nodePanel(s,u){
  const f=s.factions[s.player],b=chosen(s,u);
  const p=prospects(s,f,b.regionId).find(r=>r.id===u.node);
  const note=report(s,f,b,p);
  const route=p.route?.length?[b.regionId,...p.route].map(sites).join(' → '):sites(b.regionId);
  return shell(NODES[p.id],'Trade mission &nbsp; / &nbsp; '+stages[p.stage],'flag',`
    ${sub(p.stage==='survey'?'Survey route':'Route from '+esc(bname(b)))}
    <div class="route-track">${icon('map')}<span>${esc(route)}</span></div>
    ${p.owner?line('Local council',seat(p.owner)):''}
    ${p.fee?line('Reputation',p.rep+' / 25')+line('Chartered Brahmin Convoys',knows(f,'convoys')?'Ready':'Research needed')+
      line('Charter fee',fmt(p.fee)+' caps')+line('Capital reserves',fmt(capital(s).stock.caps)+' caps'):''}
    <p>${note.advice}</p>
    <div class="button-row">${note.actions.join('')}${btn('close','All objectives','back')}</div>
    `,'trade-plan',focusBand(s,u));
}

// The node list only prepares a normal order. The player can revise the
// route, cargo, destination or band and must still confirm the command.
export function planNode(mode,s,u,open){
  const f=s.factions[s.player],b=chosen(s,u);
  const p=prospects(s,f,b.regionId).find(r=>r.id===u.node);
  u.region=mode==='home'?f.capital:p.step;
  if(mode==='convoy'){
    const sale=proposeCargo(s,f,b.regionId,p.id);
    u.cargo=sale?.item||'water';u.amount=sale?.amount||10;u.purchase=sale?.purchase||'';
  }
  if(mode==='ideas')u.idea='convoys';
  open(mode==='home'?'route':mode,true,mode==='convoy'&&p.stage==='vacant'?'migrate':'');
}
