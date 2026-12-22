import {wardrobe} from '../../src/ui/wardrobe.mjs';
const list=document.body.dataset.models?.split(',').filter(Boolean);
const start=location.hash.substring(1)||'rose';
const viewer=wardrobe({list:list.length?list:undefined,start});
window.modelStats=viewer.stats;
