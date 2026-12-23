import {bonus} from './legends.mjs';
import {sites} from './canon_texas.mjs';
import {idle,inventory} from './constants.mjs';
import {log,townAt,explored} from './world.mjs';
import {pride} from './bands.mjs';
import {discover} from './ideas.mjs';
import {intercept,unload,settle,scavenge,goodsMove,deposit} from './economy.mjs';
import {credit} from './pledges.mjs';
import {workOrder} from './field.mjs';
import {finishWork} from './repair.mjs';
import {resolveBattle} from './combat.mjs';
export function legTime(b,target,type){
  const fast=b.gear.scrapBikes>0&&b.gear.fuel>0;
  const scout=b.prominentLeader.trait==='Scout'&&type==='Move';
  return Math.max(1,(type==='Migrate'?5:type==='Convoy'?4:3)-(fast?1:0)-(scout?1:0));
}
function beginLeg(b,o){
  o.legDays=legTime(b,o.route[0],o.type);o.daysLeft=o.legDays;
  if(b.gear.scrapBikes&&b.gear.fuel)b.gear.fuel--;
}
export function dispatch(s,b,c,path){
  const loc=b.regionId,t=townAt(s,loc);
  if(c.type==='Scavenge'){
    b.order={type:c.type,targetRegionId:loc,daysLeft:3,legDays:3};return;
  }
  const o={type:c.type,targetRegionId:c.targetRegionId,daysLeft:0,origin:loc,route:path,travelled:[]};
  if(!path.length&&c.type==='Attack'){
    o.daysLeft=1;o.legDays=1;
  }
  if(c.type==='Convoy'||c.type==='Migrate'){
    o.cargo=inventory();
    if(c.type==='Migrate'){
      o.abandon=!!c.abandon;o.makeCapital=!!c.makeCapital||o.abandon&&s.factions[b.factionId].capital===loc;
      if(t?.owner===b.factionId){
        if(!townAt(s,o.targetRegionId))t.stock.scrap-=200;
        if(o.abandon)deposit(t.stock,o.cargo);
        else for(const k of ['rations','water','scrap','caps','ammo','fuel','medStims'])goodsMove(t.stock,o.cargo,k,Math.floor(t.stock[k]/3));
      }
    }else{
      o.backhaul=inventory();o.purchase=c.purchase||null;o.returning=false;
      if(c.collect)o.collect=true;
      else{
        if(!townAt(s,o.targetRegionId)&&(c.leaveCache??c.item==='scrap'))o.leaveCache=true;
        goodsMove(t.stock,o.cargo,c.item,c.item==='ammo'?c.amount:c.amount*10);
      }
    }
  }
  if(path.length)beginLeg(b,o);
  b.order=o;
  log(s,b.factionId,b.name+' · '+c.type.toLowerCase()+' → '+sites(c.targetRegionId)+'.','order',c.targetRegionId);
}
export function advanceOrder(s,b){
  const o=b.order,f=s.factions[b.factionId];
  if(o.type==='Idle'||--o.daysLeft>0)return;
  if(workOrder(o)){finishWork(s,b);return}
  if(o.type==='Scavenge'){scavenge(s,b);b.order=idle();return}
  const prev=b.regionId;
  if(o.route.length){
    b.regionId=o.route.shift();o.travelled.push(prev);
    const fresh=!explored(f,b.regionId);
    discover(s,b,b.regionId);
    if(fresh){credit(b,'survey');pride(s,b,35+bonus(s,'scout',f.id),'explore')}
    if(o.type==='Convoy')intercept(s,b,o);
  }
  if(o.route.length){beginLeg(b,o);return}
  if(o.type==='Convoy'){
    unload(s,b,o);
    if(!o.returning){
      o.returning=true;o.targetRegionId=o.origin;o.route=o.travelled.reverse();o.travelled=[];
      beginLeg(b,o);return;
    }
  }
  if(o.type==='Migrate')settle(s,b,o);
  if(o.type==='Attack')resolveBattle(s,b,prev);
  if(o.type==='Move')log(s,f.id,b.name+' reached '+sites(b.regionId)+'.','survey',b.regionId);
  b.order=idle();
}
