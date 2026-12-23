// Both the card sheet and the game use these same captured close-ups.
// Pass this self-contained function to Playwright in a Chromium page.
export async function packHeads(images){
  const size=256,sheet=document.createElement('canvas');
  sheet.width=size*images.length;
  sheet.height=size;
  const ctx=sheet.getContext('2d',{alpha:false});
  ctx.imageSmoothingQuality='high';
  for(const [i,src] of images.entries()){
    const img=new Image();
    img.src='data:image/png;base64,'+src;
    await img.decode();
    if(img.naturalWidth!==480||img.naturalHeight!==480)throw Error('Wrong head image dimensions for slot '+i);
    ctx.drawImage(img,i*size,0,size,size);
  }
  return sheet.toDataURL('image/webp',.94).split(',')[1];
}
