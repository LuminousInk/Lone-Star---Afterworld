import * as T from '../../vendor/three.module.min.js';
import {fieldLens} from './finish.mjs';
import {makeMap,worldPoint,centers,indexOf,anchors} from './texas_mesh.mjs';
import {scatter} from './wilds.mjs';
import {wayside} from './wayside.mjs';
import {makeEntities} from './entities3d.mjs';
import {tabletop} from './camera.mjs';
import {ground} from './geo.mjs';
import {REGIONS,ORIGINS,REGION_IDS,HOSTILES,factionName} from '../sim/canon_texas.mjs';
import {bandById,townAt,frontier,explored} from '../sim/world.mjs';

function labels(container,cam,hooks){
  let stamps=[],key='',location,band,player=null,exclusion=[],compass;
  function measure(){
    compass=document.getElementById('north-needle');
    exclusion=[...document.querySelectorAll('.hud-left,.hud-right,.map-tools,.journal-ticker,.review-bar')].map(el=>{
      const {x,y,width,height}=el.getBoundingClientRect();
      return {x:x+width/2,y:y+height/2,w:width/2+3,h:height/2+3};
    });
  }
  function refresh(s,ui){
    measure();
    const f=s.factions[s.player];
    location=ui.region;band=bandById(s,ui.band);player=f;
    const ids=REGION_IDS.filter(id=>explored(f,id)||frontier(f,id));
    const k=[f.id,location,band?.regionId,ui.political,...ids.map(id=>id+explored(f,id)+townAt(s,id)?.owner+s.regions[id].cleared)].join('/');
    if(key===k)return;key=k;container.replaceChildren();stamps=[];
    const add=(el,p,prio,config={})=>{
      container.append(el);stamps.push({el,p,prio,...config});
    };
    for(const id of ids){
      const r=REGIONS[id],known=explored(f,id),t=known&&townAt(s,id),capital=f.capital===id,selected=location===id;
      const enemy=known&&(HOSTILES.includes(id)&&!s.regions[id].cleared||t&&f.wars.includes(t.owner));
      const own=known&&t&&t.owner===f.id;
      const el=document.createElement('button');
      el.type='button';el.dataset.region=id;
      el.className='map-pin'+(known?' known':' unknown')+(selected?' selected':'')+(t?' city':'')+(enemy?' hostile':'')+(own?' friendly':'');
      el.style.setProperty('--owner',ORIGINS[t?.owner]?.color||'#f7d293');
      const ruin=known&&(r.ruin||s.regions[id].wreck);
      const mark=capital?'★':!known?'?':enemy?'!':t?'◆':ruin?'✦':'•';
      const title=(!known?'Unsurveyed · ':t?factionName(t.owner)+' · ':'')+r.name;
      el.setAttribute('aria-label',title);
      el.innerHTML='<i>'+mark+'</i><span>'+r.name+'</span>';
      el.addEventListener('click',()=>hooks.select({region:id}));
      el.addEventListener('dblclick',()=>cam.center(id,2.7));
      el.addEventListener('mouseenter',e=>hooks.hover({region:id},e));
      el.addEventListener('mouseleave',()=>hooks.hover(null));
      const p=worldPoint(id,t?.34:ruin?.233:.113);
      add(el,p,selected?115:capital?110:own?94:known&&t?79:ruin?54:known?49:band&&REGIONS[band.regionId].links.includes(id)?38:15,
        {id,known,city:!!t,force:capital||selected,base:worldPoint(id,.04)});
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
      const el=document.createElement('span');el.className='map-note '+cls;el.textContent=name;
      add(el,new T.Vector3(x,cls==='gulf'?0:ground(x,z)+.12,z),cls==='interstate'?9:4,{note:cls});
    }
    stamps.sort((a,b)=>b.prio-a.prio);
    for(const m of stamps){m.width=m.el.offsetWidth;m.height=m.el.offsetHeight}
  }
  function layout(){
    if(compass)compass.style.transform='rotate('+cam.yaw+'rad)';
    const boxes=exclusion.slice(),dist=cam.distance;
    for(const m of stamps){
      const p=cam.screen(m.p);
      let ok=dist>1.15&&p.visible&&p.y>62&&p.y<innerHeight-61;
      if(m.note==='geo'&&dist<8||m.note==='river'&&dist>12||m.note==='interstate'&&dist>16)ok=false;
      let x=p.x,y=p.y-(m.city?15:0);
      const w=m.width/2+4,h=m.height/2+4;
      let dx=0,dy=0;
      if(ok){
        ok=false;
        for(const shift of m.note?[[0,0]]:[[0,0],[0,-31],[0,31],[w*.94,-18],[-w*.94,18],[w*.94,23],[-w*.94,-34]]){
          const [a,b]=shift;
          if(x+a-w<0||x+a+w>innerWidth||y+b-h<59||y+b+h>innerHeight-59)continue;
          if(boxes.some(box=>Math.abs(x+a-box.x)<w+box.w&&Math.abs(y+b-box.y)<h+box.h))continue;
          dx=a;dy=b;ok=true;break;
        }
      }
      const xy='translate3d('+(x+dx)+'px,'+(y+dy)+'px,0) translate(-50%,-50%)'+(m.note==='river'?' rotate(8deg)':'');
      if(m.visible!==ok){m.el.style.visibility=ok?'visible':'hidden';m.visible=ok}
      if(ok){
        boxes.push({x:x+dx,y:y+dy,w,h});
        if(m.xy!==xy){m.el.style.transform=xy;m.xy=xy}
      }
    }
  }
  return {refresh,layout,measure};
}
export function createScene(canvas,container,hooks) {
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
  const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
  const adapter=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unknown';
  const software=/swiftshader|llvmpipe/i.test(adapter);
  renderer.setPixelRatio(software?1:Math.min(devicePixelRatio,1.6));
  renderer.setSize(innerWidth,innerHeight,false);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene();scene.background=new T.Color(0x0f1919);
  const ambient=new T.HemisphereLight(0xfcebd6,0x926b57,1.51);
  const sun=new T.DirectionalLight(0xffd599,3.77);
  sun.position.set(-6,6,-3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  sun.shadow.camera.near=.1;sun.shadow.camera.far=28;
  sun.shadow.bias=-.00032;sun.shadow.normalBias=.005;
  const fill=new T.DirectionalLight(0xc9e3ff,1.14);fill.position.set(4,3,3);
  scene.add(ambient,sun,sun.target,fill);
  const map=makeMap(scene),wilds=scatter(scene,map.uniforms.time);
  const lens=fieldLens(renderer,map.uniforms.rough,software);
  const entities=makeEntities(scene,map.uniforms.time),small=wayside(scene,map.uniforms.time);
  const events={...hooks,pick:entities.pick,track:entities.track,hover(hit,e){
    const id=hit?.region,f=current?.factions[current.player];
    map.uniforms.hovered.value=indexOf(id&&f&&(explored(f,id)||frontier(f,id))?id:null);
    if(!hit)canvas.style.cursor='';
    hooks.hover(hit,e);
  }};
  const cam=tabletop(canvas,map.terrain,events),pins=labels(container,cam,events);
  const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);lens.resize();cam.resize();pins.measure();dirty=2};
  addEventListener('resize',resize);
  let frames=0,last=0,active=false,slow=false,current=null,ui=null,glError=0,dirty=2;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function sync(s,choice){
    if(s!==current){entities.reset();dirty=2}current=s;ui=choice;
    map.refresh(s,ui);entities.refresh(s,ui);pins.refresh(s,ui);pins.layout();
  }
  function frame(now){
    // Freeze the diorama behind dialogs. The browser compositor can repaint
    // text and animated controls without paying for a hidden WebGL frame.
    if(!active||document.hidden||(slow&&!dirty))return;
    if(reduce.matches&&now-last<115)return;
    if(dirty)dirty--;
    const dt=Math.min(.16,Math.max(.001,(now-last)/1000));last=now;
    entities.advance(dt,cam.distance);cam.update(dt);wilds.update(cam);small.update(cam);map.uniforms.range.value=cam.distance;map.update(reduce.matches?dt*.18:dt);entities.update(dt,cam.distance,cam.camera);
    fill.intensity=1.14+Math.max(0,2.75-cam.distance)*.78;
    const half=Math.max(.125,cam.distance*.65);
    sun.shadow.normalBias=Math.min(.005,.0016*half);
    sun.shadow.bias=-Math.min(.00032,.000067*half);
    const dir=cam.camera.getWorldDirection(new T.Vector3());
    sun.target.position.copy(cam.camera.position).addScaledVector(dir,cam.distance);
    sun.position.copy(sun.target.position).add(new T.Vector3(-7,4.75,-5));
    Object.assign(sun.shadow.camera,{left:-half,right:half,top:half,bottom:-half});sun.shadow.camera.updateProjectionMatrix();
    pins.layout();
    lens.render(scene,cam,map.uniforms.time.value,map.uniforms.weather.value,.52);frames++;
    if(frames<=2)glError=glError||gl.getError();
  }
  renderer.setAnimationLoop(frame);
  const stats=()=>({frames,webgl2:gl instanceof WebGL2RenderingContext,adapter,revision:T.REVISION,glError:glError||gl.getError(),
    calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,
    textures:renderer.info.memory.textures,camera:{distance:cam.distance,pitch:cam.pitch,yaw:cam.yaw},shaders:renderer.info.programs?.length,
    programsOK:renderer.info.programs?.every(p=>!p.diagnostics||p.diagnostics.runnable),flora:wilds.counts,pieces:entities.objects.size,models:entities.metrics(),shroud:map.uniforms.blend.value,eden:map.uniforms.garden.value.z});
  return {sync,cam,stats,focusBand:(id,instant=false)=>cam.follow(entities.track(id),instant),
    unitScreen:id=>{const unit=entities.track(id);if(!unit)return null;const p=unit.position.clone();p.y+=unit.userData.level??.108;return cam.screen(p)},
    active(v){active=v;if(v)dirty=2},dim(v){slow=v},
    screen:id=>cam.screen(worldPoint(id,.005)),reveal:id=>cam.center(id),
    dispose(){renderer.setAnimationLoop(null);removeEventListener('resize',resize);
      scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose();if(o.isSkinnedMesh)o.skeleton.dispose()});
      for(const u of Object.values(map.uniforms))if(u.value?.isTexture)u.value.dispose();
      wilds.dispose();lens.dispose();sun.shadow.dispose();renderer.dispose()}};
}
