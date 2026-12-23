import {stage} from '../../src/render/figures/atelier/stage.mjs';
const canvas=document.querySelector('canvas');
const gallery=stage(canvas,()=>{});
window.portrait={
  take(id,pose){
    gallery.select(id);
    if(gallery.stats().material!==Number(id!=='rose'))gallery.act('paint');
    gallery.act('face');
    for(const command of pose)gallery.act(command);
  },
  stats:()=>gallery.stats()
};
