// Only the diorama changes the light. Returning to command always restores
// the campaign palette. This viewer never advances a clock or consumes a roll.
import * as T from '../../vendor/three.module.min.js';
import {bulbExposure} from './oxide.mjs';
import {reflections} from './probes.mjs';
import {openSkies} from './skies.mjs';
const tones={
  noon:{sky:0xdbefff,land:0xa08a70,hemi:1.81,key:0xfff4db,power:3.16,side:0xd3e5ff,
    direction:[-4.75,9.4,2.76],disc:[-.42,.84,.25],fill:.94,reach:.43,evening:.02,night:0},
  sunset:{sky:0xc6e1ff,land:0xb07749,hemi:1.63,key:0xffcb83,power:5.064,side:0xfde9cb,
    direction:[-7,4.19,-4.35],disc:[-.839,.136,-.524],fill:1.181,reach:.47,evening:.54,night:0},
  moon:{sky:0xabcbff,land:0x594765,hemi:.56,key:0x88bdff,power:2.68,side:0xe2e8ff,
    direction:[4.32,5.36,-7],disc:[.525,.164,-.85],fill:.23,reach:.412,evening:1,night:1}
};
export function lightRig(scene,u){
  const skies=openSkies(u),lightMap=reflections(scene);
  const ambient=new T.HemisphereLight();
  const right=new T.Vector3(),up=new T.Vector3(),axis=new T.Vector3();
  const sun=new T.DirectionalLight();
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  sun.shadow.camera.near=.1;sun.shadow.camera.far=32;
  const fill=new T.DirectionalLight();fill.position.set(4,3,3);
  const direction=new T.Vector3(),view=new T.Vector3(),disc=new T.Vector3();
  const lamp=new T.PointLight(0xff9b48,0,.38,1.78);
  scene.add(ambient,sun,sun.target,fill);
  // Keep the optional point light out of the daytime renderer. Match the
  // pool on the ground to a real fire or gate light in the closest yard.
  let current='';
  function select(name){
    const key=Object.hasOwn(tones,name)?name:'sunset';
    if(current===key)return;
    current=key;skies.use(key);
    lightMap.use(key,key==='moon'?1.46:key==='sunset'?.94:.72);
    const p=tones[key];
    bulbExposure.value=p.night?1.:.246+.619*p.evening;
    ambient.color.set(p.sky);ambient.groundColor.set(p.land);ambient.intensity=p.hemi*(p.night?.91:.71);
    sun.color.set(p.key);sun.intensity=p.power;fill.color.set(p.side);
    direction.fromArray(p.direction);disc.fromArray(p.disc).normalize();
    u.sun.value.copy(direction).normalize();
    u.evening.value=p.evening;u.night.value=p.night;
    if(p.night)scene.add(lamp);else lamp.removeFromParent();
  }
  function update(cam,objects){
    const p=tones[current];
    fill.intensity=p.fill+Math.max(0,2.75-cam.distance)*p.reach;
    const half=Math.max(.125,cam.distance*.65);
    sun.shadow.normalBias=Math.min(.005,.0016*half);
    sun.shadow.bias=-Math.min(.00032,.000067*half);
    cam.camera.getWorldDirection(view);
    sun.target.position.copy(cam.camera.position).addScaledVector(view,cam.distance);
    // Quantize in the two light-space axes only. A sub-texel camera pan
    // must not make fence wires or small ruins crawl across the shadow map.
    axis.copy(direction).normalize();
    right.crossVectors(sun.up,axis).normalize();up.crossVectors(axis,right);
    const texel=2*half/sun.shadow.mapSize.x;
    for(const lateral of [right,up]){
      const projected=sun.target.position.dot(lateral);
      sun.target.position.addScaledVector(lateral,Math.round(projected/texel)*texel-projected);
    }
    sun.position.copy(sun.target.position).add(direction);
    if(p.night){
      fill.target=sun.target;
      fill.position.copy(sun.target.position).addScaledVector(view,-6);
      fill.position.y+=3.2;
    }else{
      fill.target=sun.target;
      fill.position.copy(sun.target.position).add(new T.Vector3(4,3,3));
    }
    Object.assign(sun.shadow.camera,{left:-half,right:half,top:half,bottom:-half});sun.shadow.camera.updateProjectionMatrix();
    if(!p.night)return;
    let near=4.8,best;
    for(const g of objects.values()){
      if(!g.userData.lantern||!g.userData.place?.close)continue;
      const d=g.userData.lantern.distanceToSquared(sun.target.position);
      if(d<near){near=d;best=g.userData.lantern}
    }
    if(best)lamp.position.copy(best);
    lamp.intensity=best?.047*(.992+.051*Math.sin(u.time.value*9.1)):0;
    u.torch.value.set(lamp.position.x,lamp.position.y,lamp.position.z,lamp.intensity);
  }
  select('sunset');
  return {select,update,disc,get name(){return current},dispose(){lightMap.dispose();skies.dispose();sun.shadow.dispose()}};
}
