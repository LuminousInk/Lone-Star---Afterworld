// One thumbnail comes from the game's own 3D turntable. Capture a square
// frame independently so title and HUD rendering never depend on WebGL readback.
import * as T from '../vendor/three.module.min.js';
import {equipmentFinish} from '../src/render/figures/finish.mjs';
import {survivor} from '../src/render/figures/survivor.mjs';
import {studioLights} from '../src/render/figures/studio.mjs';
import {newGame} from '../src/sim/state.mjs';
import {bandsOf} from '../src/sim/world.mjs';

const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.07;
renderer.setSize(288,288,false);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.4,600);
studioLights(scene);
const flock=survivor(bandsOf(newGame(2077,'feast'))[0],equipmentFinish());
scene.add(flock);flock.rotation.y=.65;
camera.position.set(21,150,164);camera.lookAt(21,140,20);
renderer.render(scene,camera);
window.frame=renderer.domElement.toDataURL('image/webp',.96);
