import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,Bone} from '../vendor/three.module.min.js';
import {contactField,castContact} from '../src/render/contact.mjs';
import {suspend} from '../src/render/suspension.mjs';

const active=u=>u.weight.value.filter(w=>w.y>0).length;
const level=()=>0;
function actor(altitude=10){
  const o=new Group();
  o.scale.setScalar(.00025);
  for(const s of [-1,1]){
    const j=new Bone();
    j.position.set(17*s,s===1?altitude:10,8*s);j.name='Ankle.'+s;o.add(j);
  }
  return o;
}

test('contact ellipses track all six live wheels on an inclined road',()=>{
  const g=new Group(),u=contactField(),slope=(x,z)=>.12*x+.18*z;
  const axles=g.userData.axles=[-.081,-.028,.075].map(z=>{
    const axle=new Group();axle.position.z=z;g.add(axle);return axle;
  });
  g.scale.setScalar(.76);g.position.set(1.2,.1,1);g.rotation.y=.97;
  suspend(g,slope,.015,.036);
  castContact(u,g,.6,slope);
  assert.equal(active(u),6);
  for(const [i,axle] of axles.entries()){
    const a=u.tread.value[i*2],b=u.tread.value[i*2+1],e=axle.matrixWorld.elements;
    assert.ok(Math.abs((a.x+b.x)/2-e[12])<1e-6);
    assert.ok(Math.abs((a.y+b.y)/2-e[14])<1e-6);
    assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>.06);
    assert.ok(Math.abs(Math.hypot(a.z,a.w)-1/(.026*.76))<1e-6);
  }
  assert.equal(u.underbody.value.x,g.position.x);
  castContact(u,null,.6,slope);
  assert.equal(active(u),0);assert.equal(u.underbody.value.length(),0);
});

test('contact shadows leave lifted soles and clear when escorts are hidden',()=>{
  const g=new Group(),u=contactField();
  const lead=g.userData.detail=actor(40),team=g.userData.team=new Group();
  g.add(lead,team);team.add(actor(),actor());g.position.set(1,0,-2);
  castContact(u,g,.18,level);
  assert.equal(active(u),5);
  const sole=u.tread.value[0],first=sole.x;
  // Derive the physical kernel radius from the shader's inverse axes.
  // Very small map scales must not turn each boot into a broad halo.
  assert.ok(Math.abs(1/Math.hypot(sole.z,sole.w)-.00025*24)<1e-7);
  g.position.x+=1;g.rotation.y=.42;
  lead.getObjectByName('Ankle.1').position.y=10;
  castContact(u,g,.18,level);
  assert.equal(active(u),6);
  assert.ok(u.tread.value[0].x>first+.99);
  team.visible=false;
  castContact(u,g,.18,level);assert.equal(active(u),2);
  castContact(u,g,.61,level);assert.equal(active(u),0);
  castContact(u,g,4.16,level);assert.equal(active(u),0);
});

test('the closest four standing bands receive ground contact without showing hidden individuals',()=>{
  const groups=Array.from({length:6},(_,i)=>{
    const unit=new Group(),d=unit.userData;
    unit.position.set(.138*(5-i),0,0);
    d.survivor={};d.pawn=actor();unit.add(d.pawn);
    return unit;
  });
  const u=contactField(),focus=new Group().position;
  castContact(u,null,1.23,level,groups,focus);
  assert.equal(active(u),8);
  assert.ok(u.tread.value[0].x<.01);
  assert.ok(u.tread.value[7].x<.43);
  const pair=[groups[0],groups[1]];
  groups[1].visible=false;
  castContact(u,null,2.08,level,pair,focus);
  assert.equal(active(u),2);
  castContact(u,null,5,level,pair,focus);
  assert.equal(active(u),0);
});
