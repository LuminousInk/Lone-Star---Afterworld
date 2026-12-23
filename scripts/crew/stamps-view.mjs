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
  stats:()=>gallery.stats(),
  async pack(images,size){
    const sheet=document.createElement('canvas');
    sheet.width=size*images.length;sheet.height=size;
    const ctx=sheet.getContext('2d',{alpha:false});
    ctx.imageSmoothingQuality='high';
    for(const [i,src] of images.entries()){
      const img=new Image();img.src='data:image/png;base64,'+src;await img.decode();
      ctx.drawImage(img,i*size,0,size,size);
    }
    return sheet.toDataURL('image/webp',.94).split(',')[1];
  }
};
