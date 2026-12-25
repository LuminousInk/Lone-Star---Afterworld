import * as T from '../../vendor/three.module.min.js';
import {precipitation} from './weather.mjs';
import {nearbyNames} from './map-names.mjs';
import {firstSurvey} from '../ui/first-orders.mjs';
import {clearBoard} from './order-frame.mjs';
import {graphicsDevice,displayRatio,resolution} from './resolution.mjs';
import {photograph} from './print.mjs';
import {lightRig} from './light.mjs';
import {cityLimits} from './desolation.mjs';
import {survey} from './backstreets.mjs';
import {planRuins} from './burndown.mjs';
import {damagedRoutes} from './fractures.mjs';
import {oldRoads} from './roadside.mjs';
import {fieldLens} from './finish.mjs';
import {primeSurfaces} from './oxide.mjs';
import {imagesReady} from './images.mjs';
import {makeMap,arterials,station,worldPoint,centers,indexOf,anchors} from './texas_mesh.mjs';
import {scatter,unoccupied,openSpace} from './wilds.mjs';
import {wayside} from './wayside.mjs';
import {makeEntities} from './entities3d.mjs';
import {tabletop} from './camera.mjs';
import {ground,townScale,onLand} from './geo.mjs';
import {highPoints,clearLabel} from './label-height.mjs';
import {icon} from '../ui/icons.mjs';
import {REGIONS,ORIGINS,REGION_IDS,HOSTILES,factionName} from '../sim/canon_texas.mjs';
import {bandById,townAt,frontier,explored} from '../sim/world.mjs';

import {activeSurvey,teaching} from '../ui/guide.mjs';

function labels(container,cam,hooks){
  let stamps=[],key='',location,band,player=null,exclusion=[],compass;
  function measure(){
    compass=document.getElementById('north-needle');
    exclusion=[...document.querySelectorAll('.hud-left,.hud-right,.flyout,.review-bar,.hud-bottom,.hud-top,.field-coach,.first-week')].filter(el=>el.offsetWidth).map(el=>{
      const {x,y,width,height}=el.getBoundingClientRect();
      return {x:x+width/2,y:y+height/2,w:width/2+3,h:height/2+3};
    });
  }
  function refresh(s,ui){
    measure();
    const f=s.factions[s.player];
    location=ui.region;band=bandById(s,ui.band);player=f;
    const ids=REGION_IDS.filter(id=>explored(f,id)||frontier(f,id));
    const training=teaching(ui.lesson)?ui.lesson.to:null;
    const guide=training||(activeSurvey(ui.guide)&&!ui.tray&&!ui.modal&&!ui.photo?ui.guide.target:null);
    const k=[f.id,location,guide,training,!!ui.lesson,band?.regionId,band?.id,ui.political,ui.labels,f.capital,...ids.map(id=>id+explored(f,id)+townAt(s,id)?.owner+s.regions[id].cleared)].join('/');
    if(key===k)return;key=k;container.replaceChildren();stamps=[];
    const add=(el,p,prio,config={})=>{
      container.append(el);stamps.push({el,p,prio,...config});
    };
    const all=ui.labels||ui.political;
    const local=nearbyNames(band?.regionId,new Set(ids.filter(id=>!explored(f,id))),s.day===1&&band?firstSurvey(s,band):undefined);
    for(const id of ids){
      const r=REGIONS[id],known=explored(f,id),t=known&&townAt(s,id),capital=f.capital===id,selected=location===id;
      const enemy=known&&(HOSTILES.includes(id)&&!s.regions[id].cleared||t&&f.wars.includes(t.owner));
      const own=known&&t&&t.owner===f.id;
      const point=id!==guide&&!all&&!known&&!selected&&!local.has(id);
      const el=document.createElement('button');
      el.type='button';el.dataset.region=id;
      el.className='map-pin'+(known?' known':' unknown')+(selected?' selected':'')+(t?' city':'')+(enemy?' hostile':'')+(own?' friendly':'')+(point?' point':'');
      el.style.setProperty('--owner',ORIGINS[t?.owner]?.color||'#f7d293');
      const ruin=known&&(r.ruin||s.regions[id].wreck);
      const mark=!known?'':icon(capital?'star':enemy?'warn':t?'home':ruin?'gear-hammer':'pin');
      const title=(!known?'Unsurveyed · ':t?factionName(t.owner)+' · ':'')+r.name;
      el.setAttribute('aria-label',title);
      if(id===guide){
        el.classList.add('guided-pin');
        el.setAttribute('aria-label',training?'Send the Watch to '+r.name:'Preview a survey of '+r.name);
      }else if(ui.lesson){
        el.setAttribute('aria-disabled','true');el.tabIndex=-1;el.style.pointerEvents='none';
      }
      if(point&&!ui.lesson)el.dataset.tip=title;
      el.innerHTML='<i aria-hidden="true">'+mark+'</i><span>'+r.name+'</span>';
      el.addEventListener('click',()=>hooks.select({region:id}));
      el.addEventListener('dblclick',()=>cam.center(id,2.7));
      el.addEventListener('mouseenter',e=>hooks.hover({region:id},e));
      el.addEventListener('mouseleave',()=>hooks.hover(null));
      const p=worldPoint(id,t?.34:ruin?.233:.113);
      add(el,p,id===guide?126:selected?115:capital?110:own?94:known&&t?79:ruin?54:known?49:local.has(id)?39:band&&REGIONS[band.regionId].links.includes(id)?38:15,
        {id,known,city:!!t,force:capital||selected||id===guide,base:worldPoint(id,.04),
          marks:known&&(t||ruin)?highPoints(id,worldPoint(id),townScale[id]):null});
      if(t&&ui.political){
        const [x,z]=anchors[id],banner=document.createElement('span');banner.className='faction-banner';
        banner.textContent=ORIGINS[t.owner]?.short||'Independent';banner.style.color=ORIGINS[t.owner]?.color||'#fff';
        add(banner,new T.Vector3(x,ground(x,z)+.17,z),22,{banner:true});
      }
    }
    const stampsGeo=[
      ['GULF OF MEXICO',4.55,3.43,'gulf'],['PANHANDLE',-1.28,-4.52,'geo'],
      ['TRANS-PECOS',-3.31,.52,'geo'],['HILL COUNTRY',.72,.53,'geo'],
      ['I-20',.93,-1.41,'interstate'],['I-35',2.32,.22,'interstate'],['I-10',-.18,.77,'interstate'],
      ['I-20',-1.42,-1.03,'interstate'],['I-10',3.05,1.43,'interstate'],
      ['Brazos River',3.16,.63,'river'],['Red River',1.35,-2.86,'river'],
      ['Rio Grande',-.7,1.91,'river'],['Trinity River',3.54,-.78,'river'],
      ['Guadalupe River',1.73,1.47,'river'],['Colorado River',1.11,-.24,'river'],
      ['I-35',2.39,-1.13,'interstate'],['I-20',1.82,-1.52,'interstate']
    ];
    for(const [name,x,z,cls] of stampsGeo){
      if(!all&&['river','interstate'].includes(cls))continue;
      const el=document.createElement('span');el.className='map-note '+cls;el.textContent=name;
      add(el,new T.Vector3(x,cls==='gulf'?0:ground(x,z)+.12,z),cls==='interstate'?9:4,{note:cls,road:cls==='interstate'?name:''});
    }
    stamps.sort((a,b)=>b.prio-a.prio);
    for(const m of stamps){m.width=m.el.offsetWidth;m.height=m.el.offsetHeight}
  }
  function layout(){
    if(compass)compass.style.transform='rotate('+cam.yaw+'rad)';
    const boxes=exclusion.slice(),dist=cam.distance;
    // Keep one legible shield per highway. A hidden marker should never
    // claim the road or obstruct a town that has room on screen.
    const roads=new Set(),towns=[];
    for(const m of stamps){
      const p=cam.screen(m.p);
      let ok=dist>1.15&&p.visible&&p.y>62&&p.y<innerHeight-61;
      if(m.note==='geo'&&dist<8||m.note==='river'&&dist>12||m.road&&(dist>16||dist<2.5||roads.has(m.road)))ok=false;
      let x=p.x,y=p.y-(m.city?15:0);
      const w=m.width/2+4,h=m.height/2+4;
      if(ok&&m.marks)y=clearLabel(cam,m.marks,y,h);
      let dx=0,dy=0;
      if(ok){
        ok=false;
        for(const shift of m.note?[[0,0]]:[[0,0],[0,-31],[0,31],[w*.94,-18],[-w*.94,18],[w*.94,23],[-w*.94,-34]]){
          const [a,b]=shift;
          if(x+a-w<0||x+a+w>innerWidth||y+b-h<59||y+b+h>innerHeight-59)continue;
          const overlaps=box=>Math.abs(x+a-box.x)<w+box.w&&Math.abs(y+b-box.y)<h+box.h;
          if(boxes.some(overlaps))continue;
          // Aim labels clear of the actual town and its patrol. Always try
          // the original hit area again if the alternative would hide a pin.
          if(!m.force&&towns.some(overlaps))continue;
          dx=a;dy=b;ok=true;break;
        }
        if(!ok&&m.id&&towns.length&&x>=w&&x+w<=innerWidth&&y-h>=59&&y+h<innerHeight-59)
          ok=!boxes.some(box=>Math.abs(x-box.x)<w+box.w&&Math.abs(y-box.y)<h+box.h);
      }
      const xy='translate3d('+(x+dx)+'px,'+(y+dy)+'px,0) translate(-50%,-50%)'+(m.note==='river'?' rotate(8deg)':'');
      if(m.visible!==ok){m.el.style.visibility=ok?'visible':'hidden';m.visible=ok}
      if(ok){
        if(m.road)roads.add(m.road);
        if(m.city&&dist<9){
          const base=cam.screen(m.base);
          const span=Math.min(108,innerHeight*.335/dist);
          if(base.visible)towns.push({x:base.x,y:base.y,w:span,h:span*.52});
        }
        boxes.push({x:x+dx,y:y+dy,w,h});
        if(m.xy!==xy){m.el.style.transform=xy;m.xy=xy}
      }
    }
  }
  return {refresh,layout,measure};
}
export function createScene(canvas,container,hooks) {
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
  const gl=renderer.getContext(),{adapter,software}=graphicsDevice(gl),scale=resolution(software);
  renderer.setPixelRatio(software?1:Math.min(devicePixelRatio,1.6));
  renderer.setSize(innerWidth,innerHeight,false);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene();scene.background=new T.Color(0x0f1919);
  primeSurfaces();
  const impacts=damagedRoutes(arterials,unoccupied,station);
  const plan=planRuins(centers,openSpace,ground,onLand);
  const streets=survey(plan.districts,unoccupied,ground);
  const map=makeMap(scene,Array.from(impacts.values()).flat().concat(plan.stamps),streets);
  const rain=precipitation(scene,map.uniforms);
  let particles=0;
  const districts=cityLimits(scene,plan);
  const wilds=scatter(scene,map.uniforms.time,map.uniforms.scree,plan.occupied);
  const roads=oldRoads(scene,impacts);
  const lights=lightRig(scene,map.uniforms),lens=fieldLens(renderer,map.uniforms,software);
  const entities=makeEntities(scene,map.uniforms),small=wayside(scene,map.uniforms.time);
  const events={...hooks,markers:container,pick:entities.pick,track:entities.track,hover(hit,e){
    const id=hit?.region,f=current?.factions[current.player];
    map.uniforms.hovered.value=indexOf(id&&f&&(explored(f,id)||frontier(f,id))?id:null);
    if(!hit)canvas.style.cursor='';
    hooks.hover(hit,e);
  }};
  const cam=tabletop(canvas,map.terrain,events),pins=labels(container,cam,events);
  let lastPlan='';
  function frameOrders(){
    const card=ui?.guide&&!ui.tray&&!ui.modal&&cam.following(ui.guide.band)&&document.querySelector('.field-coach');
    let empty;
    if(card){
      const r=card.getBoundingClientRect();
      if(r.left<innerWidth*.62){
        const top=document.querySelector('.hud-top').getBoundingClientRect().bottom;
        const foot=document.querySelector('.hud-bottom').getBoundingClientRect().top;
        empty=clearBoard(innerWidth,innerHeight,r,top+8,foot-6);
      }
    }
    cam.compose(empty);
    if(ui?.lesson){
      const card=document.querySelector('.first-week');
      if(card){
        const {from,to}=ui.lesson;
        const box=clearBoard(innerWidth,innerHeight,card.getBoundingClientRect(),10,innerHeight-10);
        const key=['lesson',from,to,innerWidth,innerHeight,...Object.values(box)].join('/');
        if(key!==lastPlan){lastPlan=key;cam.plan(from,to,box)}
      }
      return;
    }
    if(activeSurvey(ui?.guide)&&!ui.modal&&!ui.tray&&!ui.tools&&!ui.photo){
      const coach=document.querySelector('.field-coach');
      const b=bandById(current,ui.guide.band);
      if(coach&&b){
        const top=document.querySelector('.hud-top').getBoundingClientRect().bottom;
        const foot=document.querySelector('.hud-bottom').getBoundingClientRect().top;
        const box=clearBoard(innerWidth,innerHeight,coach.getBoundingClientRect(),top+8,foot-6);
        const key=['guide',b.regionId,ui.guide.target,innerWidth,innerHeight,...Object.values(box)].join('/');
        if(key!==lastPlan){lastPlan=key;cam.plan(b.regionId,ui.guide.target,box)}
        return;
      }
    }
    const drawer=ui?.tray==='orders'&&!ui.modal&&document.querySelector('.hud-right.drawn');
    const b=drawer&&bandById(current,ui.band);
    if(!b||b.regionId===ui.region){lastPlan='';return}
    const rect=drawer.getBoundingClientRect(),top=document.querySelector('.hud-top').getBoundingClientRect().bottom;
    const bottom=document.querySelector('.hud-bottom').getBoundingClientRect().top;
    const box=clearBoard(innerWidth,innerHeight,rect,top+12,bottom-6);
    const next=[ui.region,b.regionId,innerWidth,innerHeight,...Object.values(box)].join('/');
    if(next===lastPlan)return;
    lastPlan=next;
    cam.plan(b.regionId,ui.region,box);
  }
  const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);lens.resize();cam.resize();pins.measure();frameOrders();dirty=2};
  addEventListener('resize',resize);
  let frames=0,last=0,active=false,slow=false,current=null,ui=null,glError=0,dirty=2;
  let measure=false,mode='auto';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function sync(s,choice){
    if(s!==current){entities.reset();dirty=2}current=s;ui=choice;
    if(mode!==(ui.detail||'auto')){mode=ui.detail||'auto';dirty=2;measure=false}
    lights.select(ui.photo?ui.lighting:null);
    map.refresh(s,ui);entities.refresh(s,ui);pins.refresh(s,ui);frameOrders();pins.layout();
  }
  const draw=()=>lens.render(scene,cam,map.uniforms,lights.disc,mode);
  function frame(now){
    // Freeze the diorama behind dialogs. The browser compositor can repaint
    // text and animated controls without paying for a hidden WebGL frame.
    if(!active||document.hidden||(slow&&!dirty)||!imagesReady()){measure=false;return}
    const elapsed=last?now-last:16;
    if(last&&(reduce.matches&&elapsed<115||mode==='battery'&&elapsed<32))return;
    if(dirty)dirty--;
    const seconds=Math.min(.38,Math.max(.001,elapsed/1000)),dt=Math.min(.16,seconds);
    last=now;
    const motion=ui.photo&&ui.still?0:dt;
    entities.advance(motion,cam.distance);cam.update(dt,seconds);
    const moving=!slow&&cam.moving();
    const view={width:innerWidth,height:innerHeight,ratio:devicePixelRatio,elapsed,mode,moving,
      measure:measure&&!reduce.matches};
    const display=displayRatio(view,software),ratio=scale(view);
    measure=!slow&&!moving&&!dirty&&frames>3;
    if(display!==renderer.getPixelRatio()||ratio!==lens.ratio){
      if(display!==renderer.getPixelRatio())renderer.setPixelRatio(display);
      lens.resize(ratio);measure=false;
    }
    wilds.update(cam);small.update(cam);roads.update(cam);districts.update(cam);
    map.uniforms.range.value=cam.distance;
    map.update(reduce.matches?motion*.18:motion,cam.camera);
    entities.update(motion,cam.distance,cam.camera);
    particles=rain(cam,mode,reduce.matches);
    lights.update(cam,entities.objects);
    pins.layout();
    draw();frames++;
    if(frames<=2)glError=glError||gl.getError();
  }
  const resume=()=>{last=0;measure=false;dirty=2};
  document.addEventListener('visibilitychange',resume);
  renderer.setAnimationLoop(frame);
  const stats=()=>({frames,particles,visualTime:map.uniforms.time.value,
    sky:map.uniforms.weather.value?'Rad-storm':map.uniforms.parched.value?'Drought':'Clear',detail:mode,samples:lens.samples,pixelRatio:lens.ratio,renderWidth:lens.width,renderHeight:lens.height,lighting:lights.name,webgl2:gl instanceof WebGL2RenderingContext,adapter,revision:T.REVISION,glError:glError||gl.getError(),
    calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,
    textures:renderer.info.memory.textures,camera:{distance:cam.distance,pitch:cam.pitch,yaw:cam.yaw,elevation:cam.elevation},shaders:renderer.info.programs?.length,
    programsOK:renderer.info.programs?.every(p=>!p.diagnostics||p.diagnostics.runnable),flora:wilds.counts,roads:roads.stats,districts:districts.stats,pieces:entities.objects.size,models:entities.metrics(),shroud:map.uniforms.blend.value,eden:map.uniforms.garden.value.z});
  function picture(){
    lights.update(cam,entities.objects);
    return photograph(renderer,lens,draw);
  }
  return {sync,cam,stats,picture,focusBand:(id,instant=false)=>cam.follow(entities.track(id),instant),
    unitScreen:id=>{const unit=entities.track(id);if(!unit)return null;const p=unit.position.clone();p.y+=unit.userData.level??.108;return cam.screen(p)},
    active(v){if(active!==v)resume();active=v},dim(v){if(v&&!slow&&lens.ratio<renderer.getPixelRatio())dirty=1;slow=v},
    screen:id=>cam.screen(worldPoint(id,.005)),reveal:id=>cam.center(id),
    dispose(){renderer.setAnimationLoop(null);document.removeEventListener('visibilitychange',resume);removeEventListener('resize',resize);
      scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose();if(o.isSkinnedMesh)o.skeleton.dispose()});
      for(const u of Object.values(map.uniforms))if(u.value?.isTexture)u.value.dispose();
      small.dispose();entities.dispose();wilds.dispose();lens.dispose();lights.dispose();renderer.dispose()}};
}
