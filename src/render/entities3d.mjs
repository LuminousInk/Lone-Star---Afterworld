import {perimeter,stopOutside,detour,forward} from './footpath.mjs';
import {previewPath} from './preview-path.mjs';
import {pathMarker} from './path-marker.mjs';
import {edenCanopy} from './foliage.mjs';
import * as T from '../../vendor/three.module.min.js';
import {REGIONS} from '../sim/canon_texas.mjs';
import {vaultAt} from '../sim/vault.mjs';
import {townAt,explored} from '../sim/world.mjs';
import {ground,berths,townScale,onLand} from './geo.mjs';
import {suspend} from './suspension.mjs';
import {worldPoint,roadPoint} from './texas_mesh.mjs';
import {squad,lit,surface,Kit} from './miniatures.mjs';
import {roadDust} from './road-dust.mjs';
import {castContact} from './contact.mjs';
import {aftermath} from './aftermath.mjs';
import {place} from './places.mjs';
import {supportTeam} from './formation.mjs';
import {orient,fieldScale,chest} from './approach.mjs';
import {people} from './figures/crowd.mjs';
import {survivor} from './figures/survivor.mjs';
import {equipmentStyle} from './figures/kit.mjs';
import {equipmentFinish} from './figures/finish.mjs';

const portraitMaterial=equipmentFinish();
const ringGeometry=new T.RingGeometry(.952,1,64).rotateX(-Math.PI/2);
function ring(color){
  const r=new T.Mesh(ringGeometry,new T.MeshBasicMaterial({color,transparent:true,opacity:.92,side:T.DoubleSide,depthWrite:false}));
  r.renderOrder=6;return r;
}
// Four short disconnected arcs hug the ground around the active band.
// The campaign camera can still pick a moving band by its body alone.
function reticle(){
  const vertices=[],index=[];
  for(let j=0;j<4;j++)for(let i=0;i<=11;i++){
    const a=(j+.5)*Math.PI/2+(i-5.5)*.073;
    const n=vertices.length/3;
    for(let v of [0,1])vertices.push(Math.sin(a),v,Math.cos(a));
    if(i)index.push(n-2,n,n-1,n-1,n,n+1);
  }
  const g=new T.BufferGeometry();
  const p=new T.Float32BufferAttribute(vertices.slice(),3);p.setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',p);g.setIndex(index);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffdd87,opacity:.86,transparent:true,side:T.DoubleSide,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  m.renderOrder=7;m.frustumCulled=false;
  m.userData.aim=({x,z},radius,distance)=>{
    const thickness=Math.max(.0026,distance*.00202);
    for(let i=0;i<p.count;i++){
      const r=radius+thickness*vertices[3*i+1],u=x+vertices[3*i]*r,v=z+vertices[3*i+2]*r;
      p.setXYZ(i,u,ground(u,v)+Math.min(.011,.002+distance*.00053),v);
    }
    p.needsUpdate=true;
  };
  return m;
}
function remove(g){
  g.removeFromParent();
  const materials=new Set();
  g.traverse(o=>{
    if(o.isInstancedMesh)o.dispose();
    if(o.isSkinnedMesh)o.skeleton.dispose();
    if(o.material&&!o.material.userData.keep&&o.material!==lit&&o.material!==surface&&o.material!==portraitMaterial)materials.add(o.material);
    if(o.geometry?.isTubeGeometry||o.userData.owned)o.geometry.dispose();
  });
  for(const m of materials)m.dispose();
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
export function makeEntities(scene,environment){
  const time=environment.time;
  const objects=new Map(),traces=new T.Group(),alarms=new T.Group();scene.add(traces,alarms);
  const preview=pathMarker(scene);
  const target=reticle();scene.add(target);
  let selected,alarmKey='',arcKey='',photo=false,justLoaded=true;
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
    const f=s.factions[s.player],paths=[],alarmlist=[],walls=[];
    selected=ui.band;photo=ui.photo;
    preview.set(previewPath(s,ui));
    for(const o of objects.values())o.userData.active=false;
    for(const id of f.seen){
      const t=townAt(s,id),r=REGIONS[id],a=s.regions[id];
      if(a.raid)alarmlist.push(id);
      if(id==='junction'){
        const stage=s.factions.eden?.eden||0;
        const canopy=set('red-grove','garden-'+stage,()=>edenCanopy(stage,time));
        canopy.userData.region=id;canopy.position.copy(worldPoint(id));
      }
      if(t||r.site||r.ruin||a.wreck||r.minor||a.wanderer){
        const vault=vaultAt(s,id);
        const type=t?'city'+t.owner+t.buildings.join(''):r.site?'field-'+(a.field?.status||'intact'):
          vault?'vault-'+vault:(r.ruin||a.wreck?'ruin':'camp');
        const marks=aftermath(s,id);
        const obj=set('place-'+id,type,()=>place(id,t,a,time,vault,environment,marks),marks);
        obj.userData.region=id;
        obj.scale.setScalar(townScale[id]);
        walls.push({x:obj.position.x,z:obj.position.z,r:perimeter(obj.userData.place.kind,townScale[id])});
      }
    }
    const counts={};
    for(const b of s.bands){
      const ours=b.factionId===s.player;
      if(!ours&&(!explored(f,b.regionId)||b.order.route?.length&&!explored(f,b.order.route[0])))continue;
      const o=b.order,moving=!!o.route?.length,truck=o.type==='Convoy'||o.type==='Migrate';
      const load=o.type==='Convoy'?(o.cargo.water?'water':o.cargo.ammo?'ammo':'supplies'):truck?'belongings':'';
      const style=truck?null:equipmentStyle(b);
      const obj=set('band-'+b.id,truck?'truck':'band',()=>squad(b.factionId,truck,load),truck?load:style.key);
      if(style&&!obj.userData.pawn){
        const pawn=style.look||style.bird?survivor(b,portraitMaterial,false,true,style):people([style]);
        obj.userData.pawn=pawn;
        obj.add(pawn);
      }
      obj.userData.survivor=!truck?b:null;
      if(truck&&!obj.userData.wake)roadDust(obj,environment);
      const i=counts[b.regionId]||0;counts[b.regionId]=i+1;
      const to=worldPoint(b.regionId),start=to.clone();
      const [px,pz]=berths[b.regionId][i%2];
      to.x=px+(i%2?1:-1)*Math.floor(i/2)*.105;
      to.z=pz+.158*Math.floor(i/2);
      let barriers=walls;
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
          const prev=obj.userData.lane;
          const same=prev?.from===b.regionId&&prev?.to===o.route[0];
          obj.userData.lane={start,end,from:b.regionId,to:o.route[0],position,station:same?prev.station:position};
        }else {
          const [x,z]=roadPoint(b.regionId,o.route[0],progress);
          to.lerp(new T.Vector3(x,0,z),Math.min(1,progress*3));
          // Leave room around the pin before the terrain is revealed.
          // Use the same allowance for every unknown place.
          if(!explored(f,o.route[0]))barriers=[...walls,{x:end.x,z:end.z,r:.236}];
          const safe=stopOutside(to,barriers,onLand);
          to.x=safe.x;to.z=safe.z;
        }
        const heading=truck?obj.userData.lane.station:progress;
        obj.rotation.y=bearing(b.regionId,o.route[0],heading);
        if(ours||o.type==='Attack'&&o.targetRegionId===s.factions[s.player].capital){
          const path=[b.regionId,...o.route];
          for(let j=1;j<path.length;j++){
            if(!ours&&!explored(f,path[j]))break;
            paths.push([path[j-1],path[j],o.type==='Attack'?0xff5941:truck?0x85ffe0:0xffda77,true]);
          }
        }
      }else{
        delete obj.userData.lane;
        const resting=i%2?-.53:.31;
        if(obj.userData.moving&&!truck&&!justLoaded)obj.userData.arrival={yaw:obj.rotation.y,resting,elapsed:0};
        if(!obj.userData.arrival)obj.rotation.y=resting;
      }
      if(moving||justLoaded)delete obj.userData.arrival;
      obj.userData.angle=moving?obj.rotation.y+.61:
        Math.atan2(px-start.x,pz-start.z)+(i%2?-.36:.37);
      obj.userData.slot=i;
      to.y=ground(to.x,to.z)+(truck?0:.00008);
      obj.userData.region=b.regionId;obj.userData.band=ours?b.id:null;
      const last=obj.userData.dest;
      if(!last||justLoaded||obj.position.distanceTo(to)>2.6){
        obj.position.copy(to);obj.userData.detour=null;
      }else if(!truck&&(Math.abs(to.x-last.x)>.00001||Math.abs(to.z-last.z)>.00001)){
        obj.userData.detour=detour(obj.position,to,barriers,onLand);
      }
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
  // The camera reads the current world transform. Resolve travel and
  // suspension first, including the last few centimetres of a leg.
  function bearing(a,b,t){
    const p=roadPoint(a,b,Math.max(0,t-.004)),q=roadPoint(a,b,Math.min(1,t+.004));
    return Math.atan2(q[0]-p[0],q[1]-p[1]);
  }
  function advance(dt,distance){
    for(const g of objects.values()){
      const d=g.userData;
      if(!d.dest)continue;
      const {x:x0,z:z0}=g.position;
      const rate=distance<.44&&!d.axles?3.15:4.2;
      const falloff=Math.exp(-dt*rate);
      if(d.axles&&d.lane){
        const lane=d.lane;
        lane.station=lane.position+(lane.station-lane.position)*falloff;
        const [x,z]=roadPoint(lane.from,lane.to,lane.station);
        g.position.set(x,0,z);
        g.rotation.y=bearing(lane.from,lane.to,lane.station);
      }else if(d.detour){
        forward(g.position,d.detour,falloff);
        if(d.detour.left<.0001){g.position.copy(d.dest);d.detour=null}
      }else g.position.lerp(d.dest,1-falloff);
      const {x,z}=g.position;
      if(d.axles)d.clearance=suspend(g,ground,x-x0,z-z0);
      else{
        g.position.y=ground(x,z)+.00008;
        d.walk=+d.moving;
        if(d.arrival){
          const a=d.arrival;
          a.elapsed+=dt;
          const stand=T.MathUtils.smoothstep(a.elapsed,.44,.98);
          const diff=a.resting-a.yaw;
          g.rotation.y=a.yaw+Math.atan2(Math.sin(diff),Math.cos(diff))*stand;
          d.walk=1-stand;
          if(stand===1)delete d.arrival;
        }
      }
    }
  }
  function update(dt,distance,camera){
    const frustum=camera.getWorldDirection(new T.Vector3()).multiplyScalar(distance).add(camera.position);
    const now=time.value;
    for(const g of objects.values()){
      if(g.userData.updatePlace){g.userData.updatePlace(now,frustum,distance);continue}
      if(g.userData.wake)g.userData.wake.visible=!!g.userData.moving&&distance<3.;
      const member=g.userData.survivor;
      if(member){
        const d=g.userData,range=g.position.distanceTo(frustum);
        const close=distance<2.84&&range<Math.max(.66,distance*.57);
        const fine=close&&distance<.53&&range<.17;
        const size=fieldScale(distance);
        if(close){
          const style=d.pawn.userData.style;
          if(d.detail?.userData.style.key!==style.key||fine!==d.fine){
            if(d.detail)remove(d.detail);
            d.detail=survivor(member,portraitMaterial,fine,true,style);d.fine=fine;g.add(d.detail);
          }
          d.detail.scale.setScalar(.00102*size);
          d.detail.userData.pose(now,d.walk);
          orient(d.detail,distance,d.angle,d.walk);
        }else if(d.detail&&range>3.6){
          remove(d.detail);d.detail=null;
        }
        if(d.detail)d.detail.visible=close;
        if(d.band===selected&&distance<.38&&range<.235){
          const key=[d.detail.userData.style.key,member.pop,...Object.values(member.gear)].join('/');
          if(d.team?.userData.key!==key){
            if(d.team)remove(d.team);
            d.team=supportTeam(member);d.team.userData.key=key;g.add(d.team);
          }
          d.team.visible=true;
        }else if(d.team){
          d.team.visible=false;
          if(d.band!==selected||range>1.6){remove(d.team);d.team=null}
        }
        d.pawn.visible=!close;
        if(!close){
          d.pawn.scale.setScalar(.00102*size);
          d.pawn.rotation.y=-(d.pawn.userData.forwardYaw||0);
          d.pawn.userData.pose(now,d.walk);
        }
        d.level=chest(distance);
        d.radius=.112*size;
      }
      if(g.userData.team?.visible)g.userData.team.userData.pose(g,distance,now,camera);
      for(const m of g.children)if(m.userData.flagTime)m.userData.flagTime.value=now;else if(m.userData.rotor)m.rotation.z=-now*.87;else if(m.userData.beacon){
        m.material.color.setRGB(2,.19+.65*Math.max(0,Math.sin(now*4)),.025);
        m.scale.setScalar(.0031+Math.max(0,Math.sin(now*4))*.0024);
      }
    }
    const unit=objects.get('band-'+selected);
    castContact(environment,unit,distance,ground,objects.values(),frustum);
    target.visible=!!unit&&!photo&&(unit.userData.axles||distance>1.06);
    preview.show(distance>1.15&&!photo);
    traces.visible=distance>.76&&(!photo||distance>1.35);
    alarms.visible=!photo;
    if(target.visible){
      const radius=Math.max(unit.userData.axles?.143:.082,distance*.0088);
      target.userData.aim(unit.position,radius,distance);
    }
    for(const m of alarms.children){
      const a=now*.7%1;m.scale.setScalar(.2+a*.37);m.material.opacity=1-a;
    }
  }
  function pick(ray){
    let near=Infinity,hit=null;
    for(const obj of objects.values()){
      const p=obj.position.clone();p.y+=obj.userData.level??(obj.userData.dest?.084:.135);
      const distance=ray.ray.distanceToPoint(p);
      if(distance<(obj.userData.radius??(obj.userData.dest?.112:.181))&&distance<near){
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
  const metrics=()=>({sites:[...objects.values()].filter(g=>g.userData.place).map(g=>g.userData.place),vehicles:[...objects.values()].filter(g=>g.userData.type==='truck').map(g=>({
      load:g.userData.load,clearance:g.userData.clearance,laneOffset:laneOffset(g),axles:g.userData.axles.length,rotation:g.userData.axles[0].rotation.x})),objects:objects.size,preview:preview.read(),arcs:traces.children.length,alarms:alarms.children.length,
    details:[...objects.values()].filter(g=>g.userData.detail?.visible).map(g=>({id:g.userData.band,
      look:g.userData.detail.userData.style.look||'',ink:!!g.userData.detail.userData.style.ink,fine:g.userData.fine,stand:!!g.userData.base?.visible,
      escorts:g.userData.team?.visible?g.userData.team.children.filter(a=>a.visible).length:0,
      scale:g.userData.detail.scale.x,offset:g.position.y-ground(g.position.x,g.position.z)})),
    closeups:[...objects.values()].filter(g=>g.userData.detail?.visible).length,
    traffic:[...objects].filter(([,g])=>g.userData.moving).map(([key])=>key.slice(5)).sort(),
    moving:[...objects.values()].filter(g=>g.userData.moving).length,
    trucks:[...objects.values()].filter(g=>g.userData.type==='truck').length});
  return {refresh,advance,update,pick,objects,track,metrics,dispose(){preview.dispose();target.geometry.dispose();target.material.dispose()},reset(){justLoaded=true}};
}
