// All sources are embedded data URIs. Loading them still involves an
// asynchronous decode, even when the game is opened directly from disk.
// Hold the first frame until the terrain, settlements and sky are ready.
// A change of daylight keeps the previous frame until the new probe decodes.
import {LoadingManager,TextureLoader} from '../../vendor/three.module.min.js';

const manager=new LoadingManager();
let pending=false;
manager.onStart=()=>{pending=true};
manager.onLoad=()=>{pending=false};

export const imagesReady=()=>!pending;
export const images=new TextureLoader(manager);
