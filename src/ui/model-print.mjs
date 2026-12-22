// A real 3D camera exposure in two formats. PNG retains the alpha channel
// so players can use their own campaign screenshots as a background.
function background(g,w,h,ink){
  if(ink){
    g.fillStyle='#aaa5a0';g.fillRect(0,0,w,h);
    g.fillStyle='#000';
    g.beginPath();g.moveTo(0,0);g.lineTo(509,0);g.lineTo(455,1280);g.lineTo(0,1280);g.fill();
  }else{
    g.scale(w,h);
    const grad=g.createRadialGradient(.53,.34,0,.53,.34,.84);
    for(const [k,c] of [[0,'#746d60'],[.38,'#46464a'],[.68,'#23252c'],[1,'#0f1216']])grad.addColorStop(k,c);
    g.fillStyle=grad;g.fillRect(0,0,1,1);g.setTransform(1,0,0,1,0,0);
  }
}
const encode=(canvas,format)=>new Promise((ok,fail)=>canvas.toBlob(
  blob=>blob?ok(blob):fail(Error('Could not encode this frame')),format,.949));
export async function printModel(root,view,name){
  if(root.querySelector('.ward-print'))return;
  const dialog=document.createElement('dialog');
  dialog.className='ward-print';dialog.setAttribute('aria-label','Model photograph');
  dialog.innerHTML='<span role="status">Rendering portrait…</span><footer><small></small><button type="button">Back</button></footer>';
  const urls=[];
  const close=()=>dialog.close();
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('cancel',e=>{e.stopPropagation();e.preventDefault();close()});
  dialog.querySelector('button').onclick=close;
  dialog.addEventListener('click',e=>{e.stopPropagation();if(e.target===dialog)close()});
  dialog.onclose=()=>{
    dialog.remove();
    if(root.isConnected)view.release();
    setTimeout(()=>urls.forEach(url=>URL.revokeObjectURL(url)),15000);
  };
  root.append(dialog);dialog.showModal();
  const status=dialog.querySelector('span');
  try{
    const {image,ink,id}=view.picture();
    const {width:w,height:h}=image;
    const color=document.createElement('canvas');
    color.width=w;color.height=h;
    const g=color.getContext('2d');
    background(g,w,h,ink);g.drawImage(image,0,0);
    const [jpg,png]=await Promise.all([encode(color,'image/jpeg'),encode(image,'image/png')]);
    if(!dialog.open||!root.isConnected)return;
    const img=document.createElement('img');
    img.alt=name+' in 3D';
    const small=dialog.querySelector('small');
    small.textContent=w+' × '+h+' · '+Math.ceil(jpg.size/1024)+' KB';
    for(const [blob,ext,title] of [[jpg,'jpg','Save JPG'],[png,'png','Transparent PNG']]){
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);urls.push(link.href);link.download='Texas-'+id+'.'+ext;
      link.textContent=title;small.parentNode.insertBefore(link,dialog.querySelector('button'));
    }
    img.src=urls[0];status.replaceWith(img);
  }catch{status.textContent='Could not save this frame. Return to the viewer and try again.'}
}
