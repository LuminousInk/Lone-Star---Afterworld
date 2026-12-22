import {edenCanopy} from './foliage.mjs';
import * as T from '../../vendor/three.module.min.js';
import {REGIONS,HOSTILES} from '../sim/canon_texas.mjs';
import {townAt,explored} from '../sim/world.mjs';
import {ground} from './geo.mjs';
import {suspend} from './suspension.mjs';
import {worldPoint,roadPoint} from './texas_mesh.mjs';
import {buildings,ruin,squad,lit,surface,Kit} from './miniatures.mjs';
import {survivor} from './figures/survivor.mjs';
import {equipmentStyle} from './figures/kit.mjs';
import {equipmentFinish} from './figures/finish.mjs';

const portraitMaterial=equipmentFinish();
const ringGeometry=new T.RingGeometry(.952,1,64).rotateX(-Math.PI/2);
function ring(color){
  const r=new T.Mesh(ringGeometry,new T.MeshBasicMaterial({color,transparent:true,opacity:.92,side:T.DoubleSide,depthWrite:false}));
  r.renderOrder=6;return r;
}
function remove(g){
  g.removeFromParent();
  g.traverse(o=>{
    if(o.isInstancedMesh)o.dispose();
    if(o.material&&!o.material.userData.keep&&o.material!==lit&&o.material!==surface&&o.material!==portraitMaterial)o.material.dispose();
    if(o.geometry?.isTubeGeometry||o.userData.owned)o.geometry.dispose();
  });
}
const arcVertex=/* glsl */`
varying vec2 v;
void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const arcFragment=/* glsl */`
varying vec2 v;
uniform vec3 color;
uniform float time,glow;
void main(){
  float f=fract(v.x*8.-time*1.13);
  float a=(.35+.65*smoothstep(.04,.2,f))*(1.-smoothstep(.83,.99,f));
  gl_FragColor=sRGBTransferEOTF(vec4(color,glow>0.?.18:a));
}`;
function routeArc(a,b,color,time,high){
  const p=worldPoint(a,.077),q=worldPoint(b,.077);
  const mid=p.clone().lerp(q,.5);mid.y=Math.max(p.y,q.y,ground(mid.x,mid.z))+(high?.28:.085)+p.distanceTo(q)*.078;
  const curve=new T.QuadraticBezierCurve3(p,mid,q),group=new T.Group();
  for(const glow of [0,1]){
    const m=new T.ShaderMaterial({vertexShader:arcVertex,fragmentShader:arcFragment,transparent:true,depthWrite:false,
      blending:glow?T.AdditiveBlending:T.NormalBlending,
      uniforms:{color:{value:new T.Color(color).convertLinearToSRGB()},time,glow:{value:glow}}});
    const obj=new T.Mesh(new T.TubeGeometry(curve,32,glow?.024:.008,6,false),m);
    obj.renderOrder=5;obj.userData.owned=true;group.add(obj);
  }
  return group;
}
export function makeEntities(scene,time){
  const objects=new Map(),traces=new T.Group(),alarms=new T.Group();scene.add(traces,alarms);
  const target=ring(0xffdf85);scene.add(target);
  let selected,alarmKey='',arcKey='',photo=false,justLoaded=true;
  const fixed=new Set(['san_antonio','sam','dyess','abilene','dallas','worth','houston','space','galveston']);
  function set(key,type,build,load=''){
    let obj=objects.get(key);
    if(obj?.userData.type!==type||obj.userData.load!==load){
      const prev=obj?.userData.dest?obj.position:null;
      if(obj)remove(obj);
      obj=build();objects.set(key,obj);scene.add(obj);obj.userData.type=type;obj.userData.load=load;
      if(prev){obj.position.copy(prev);obj.userData.dest=prev}
    }
    obj.userData.active=true;
    return obj;
  }
  function refresh(s,ui){
    const f=s.factions[s.player],paths=[],alarmlist=[];
    selected=ui.band;photo=ui.photo;
    for(const o of objects.values())o.userData.active=false;
    for(const id of f.seen){
      const t=townAt(s,id),r=REGIONS[id],a=s.regions[id];
      if(a.raid)alarmlist.push(id);
      if(id==='junction'){
        const stage=s.factions.eden?.eden||0;
        const canopy=set('red-grove','garden-'+stage,()=>edenCanopy(stage,Kit));
        canopy.userData.region=id;canopy.position.copy(worldPoint(id));
      }
      if(t||r.ruin||a.wreck||r.minor||a.wanderer){
        const type=t?'city'+t.owner+t.buildings.join(''):(r.ruin||a.wreck?'ruin':'camp');
        const obj=set('place-'+id,type,()=>t?buildings(id,t.owner,t.buildings):r.ruin||a.wreck?ruin(id):squad(null,true,0));
        obj.userData.region=id;obj.position.copy(worldPoint(id,.005));
        obj.rotation.y=t||r.ruin?-.28:id.length*.32;obj.scale.setScalar(fixed.has(id)?.83:1.07);
      }
    }
    const counts={};
    for(const b of s.bands){
      const ours=b.factionId===s.player;
      if(!ours&&(!explored(f,b.regionId)||b.order.route?.length&&!explored(f,b.order.route[0])))continue;
      const o=b.order,moving=!!o.route?.length,truck=o.type==='Convoy'||o.type==='Migrate';
      const load=o.type==='Convoy'?(o.cargo.water?'water':o.cargo.ammo?'ammo':'supplies'):truck?'belongings':'';
      const obj=set('band-'+b.id,truck?'truck':'band',()=>squad(b.factionId,truck,b.id.endsWith('2'),b.id==='feast-1',load),load);
      obj.userData.survivor=!truck?b:null;
      const i=counts[b.regionId]||0;counts[b.regionId]=i+1;
      const to=worldPoint(b.regionId),start=to.clone();
      const offset=(fixed.has(b.regionId)?.277:.34);
      to.x+=(i%2?.135:-.135)*(1+Math.floor(i/2));to.z+=offset+.164*Math.floor(i/2);
      if(moving){
        const end=worldPoint(o.route[0]);
        const progress=.11+.88*(1-o.daysLeft/o.legDays);
        if(truck){
          // Put the axle centers on the painted route. Clear the town's
          // walls before entering the road, even on short regional legs.
          const len=Math.hypot(end.x-start.x,end.z-start.z);
          const apron=Math.min(.42,.34/len);
          const position=apron+(1-2*apron)*(.025+.95*(1-o.daysLeft/o.legDays));
          const [x,z]=roadPoint(b.regionId,o.route[0],position);
          to.set(x,0,z);
          obj.userData.lane={start,end,from:b.regionId,to:o.route[0]};
        }else {
          const [x,z]=roadPoint(b.regionId,o.route[0],progress);
          to.lerp(new T.Vector3(x,0,z),Math.min(1,progress*3));
        }
        obj.rotation.y=Math.atan2(end.x-start.x,end.z-start.z);
        if(ours||o.type==='Attack'&&o.targetRegionId===s.factions[s.player].capital){
          const path=[b.regionId,...o.route];
          for(let j=1;j<path.length;j++){
            if(!ours&&!explored(f,path[j]))break;
            paths.push([path[j-1],path[j],o.type==='Attack'?0xff5941:truck?0x85ffe0:0xffda77,true]);
          }
        }
      }else obj.rotation.y=i%2?-.69:.28;
      to.y=ground(to.x,to.z)+(truck?0:.004);
      obj.userData.region=b.regionId;obj.userData.band=ours?b.id:null;
      if(!obj.userData.dest||justLoaded||obj.position.distanceTo(to)>2.6)obj.position.copy(to);
      obj.userData.dest=to;obj.userData.moving=moving;
      obj.scale.setScalar(ours?1:.76);
    }
    for(const [k,o] of objects)if(!o.userData.active){remove(o);objects.delete(k)}
    const key=JSON.stringify(paths);
    if(arcKey!==key){for(const o of [...traces.children])remove(o);for(const path of paths)traces.add(routeArc(...path.slice(0,3),time,path[3]));arcKey=key}
    if(alarmKey!==alarmlist.join()){
      for(const o of [...alarms.children])remove(o);
      for(const id of alarmlist){const r=ring(0xff4d21);r.position.copy(worldPoint(id,.094));alarms.add(r)}
      alarmKey=alarmlist.join();
    }
    justLoaded=false;
  }
  function update(dt,distance,camera){
    const frustum=camera.getWorldDirection(new T.Vector3()).multiplyScalar(distance).add(camera.position);
    const now=time.value;
    for(const [key,g] of objects){
      const member=g.userData.survivor;
      if(member){
        const close=distance<2.83&&g.position.distanceTo(frustum)<Math.max(.84,distance*.59);
        const d=g.userData;
        if(close){
          const style=equipmentStyle(member);
          if(d.detail?.userData.style.key!==style.key){
            if(d.detail)remove(d.detail);
            d.detail=survivor(member,portraitMaterial);
            d.detail.scale.setScalar(.00102);d.detail.position.y=.034;g.add(d.detail);
          }
          d.detail.userData.pose(now,+d.moving);
          d.detail.rotation.y=-(d.detail.userData.forwardYaw||0);
        }
        if(d.detail)d.detail.visible=close;
        d.pawn.visible=!close;
      }
      if(g.userData.dest){
        const {x:x0,z:z0}=g.position;
        g.position.lerp(g.userData.dest,1-Math.exp(-dt*4.2));
        const {x,z}=g.position;
        if(g.userData.axles){
          g.userData.clearance=suspend(g,ground,x-x0,z-z0);
        }else g.position.y=ground(x,z)+.003+(g.userData.moving?.002*Math.sin(now*9):0);
      }
      for(const m of g.children)if(m.userData.flagTime)m.userData.flagTime.value=now;else if(m.userData.rotor)m.rotation.z=-now*.87;else if(m.userData.beacon){
        m.material.color.setRGB(2,.19+.65*Math.max(0,Math.sin(now*4)),.025);
        m.scale.setScalar(.0055+Math.max(0,Math.sin(now*4))*.009);
      }
    }
    const unit=objects.get('band-'+selected);
    target.visible=!!unit&&!photo;
    traces.visible=!photo||distance>1.35;
    alarms.visible=!photo;
    if(unit){target.position.copy(unit.position);target.position.y+=unit.userData.axles?.009:.023;
      if(unit.userData.axles)target.rotation.copy(unit.rotation);else target.rotation.set(0,0,0);
      target.scale.setScalar(Math.max(unit.userData.axles?.151:.116,distance*.009)*(.99+.034*Math.sin(now*3)))}
    for(const m of alarms.children){
      const a=now*.7%1;m.scale.setScalar(.2+a*.37);m.material.opacity=1-a;
    }
  }
  function pick(ray){
    let near=Infinity,hit=null;
    for(const obj of objects.values()){
      const p=obj.position.clone();p.y+=obj.userData.dest?.084:.135;
      const distance=ray.ray.distanceToPoint(p);
      if(distance<(obj.userData.dest?.112:.181)&&distance<near){
        near=distance;hit={region:obj.userData.region,band:obj.userData.band};
      }
    }
    return hit;
  }
  const track=id=>objects.get('band-'+id);
  function laneOffset(g){
    if(!g.userData.lane)return null;
    const {start,end,from,to}=g.userData.lane;
    const dx=end.x-start.x,dz=end.z-start.z;
    const u=((g.position.z-start.z)*dz+(g.position.x-start.x)*dx)/(dx*dx+dz*dz);
    const [x,z]=roadPoint(from,to,u);
    return Math.hypot(g.position.x-x,g.position.z-z);
  }
  const metrics=()=>({vehicles:[...objects.values()].filter(g=>g.userData.type==='truck').map(g=>({
      load:g.userData.load,clearance:g.userData.clearance,laneOffset:laneOffset(g),axles:g.userData.axles.length,rotation:g.userData.axles[0].rotation.x})),objects:objects.size,arcs:traces.children.length,alarms:alarms.children.length,
    closeups:[...objects.values()].filter(g=>g.userData.detail?.visible).length,
    moving:[...objects.values()].filter(g=>g.userData.moving).length,
    trucks:[...objects.values()].filter(g=>g.userData.type==='truck').length});
  return {refresh,update,pick,objects,track,metrics,reset(){justLoaded=true}};
}
