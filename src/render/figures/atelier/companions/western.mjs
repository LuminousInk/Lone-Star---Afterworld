import {both,sin,coffee,jet,brass,iron} from '../forge.mjs';
import {glove} from '../gauntlets.mjs';
import {westernHead,trail} from './hats.mjs';
import {trailBoots} from './boots.mjs';
import {utility} from './belts.mjs';
import {brassLimb,sleeve} from './arms.mjs';
import {sixgun} from './sixgun.mjs';
import {duster,westernTorso} from './vests.mjs';

export function cowgirl(r,id){
  const marshal=id==='marshal',p=trail[id];
  if(id==='flint')r.stance([17.4,-7.8,.29],[11.03,11.25,.045],-1.43,.081,-.138);
  if(id==='ribbon')r.stance([11.69,11.8,.054],[18.03,-8.93,.37],2.06,-.052,.087);
  if(marshal)r.stance([15.7,6.86,.243],[18.81,-8.18,.071],1.27,.03,-.067);
  r.sculpt('Head',k=>k.at([0,164.28,1.06],[0,0,0],()=>westernHead(k,id)),'Felt, shades and hair');
  trailBoots(r,id);
  r.sculpt('Pelvis',k=>utility(k,id),'Cross belt');
  r.sculpt('Spine',k=>westernTorso(k,id),'Trail vest');
  if(!marshal)duster(r,id);
  for(const s of both){
    const raised=(s<0&&id==='flint')||(s>0&&id==='ribbon');
    const carry=marshal&&s>0;
    const a=[s*18.87,141.05,0],b=raised?[s*35.72,117.92,3.87]:[s*(marshal?26.31:27.62),114.04,-.91];
    const c=raised?[s*44.06,141.63,14.02]:[s*(carry?30.94:29.71),90.54,carry?13.05:9.31];
    const part=fore=>k=>{
      const x=fore?b:a,y=fore?c:b;
      if(marshal)brassLimb(k,s,x,y,fore);
      else sleeve(k,s,x,y,p,fore,true);
    };
    r.arm(s,a,b,c,part(false),part(true),k=>{
      k.at(c,[raised?-.28:carry?-.018:.04,raised?-.89*s:carry?-.82:0,raised?s*2.975:carry?.16:.08*s],()=>{
        glove(k,[0,0,0],s,{grip:raised||carry,c:marshal?iron:jet,armor:marshal?brass:coffee,bionic:marshal});
        if(raised||carry)sixgun(k,[-s*1.76,-8.64,.22],marshal,carry);
      });
    });
    if(raised||carry){
      const side=s<0?'R':'L';
      r.effects.push((t,w)=>{
        r.bones.get('Arm.'+side).o.rotation.x=(w*.046+.014)*sin(t)*s;
        r.bones.get('Forearm.'+side).o.rotation.x=(.035-.017*w)*sin(t+.73);
        r.bones.get('Hand.'+side).o.rotation.z=s*.046*sin(t+1.57);
      });
    }
  }
}
