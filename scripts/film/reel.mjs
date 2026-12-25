// First Light. Frames are absolute at 24 fps. The shot names belong to
// the cutters' log only. The viewer follows the chipped star on the mirror.
export const fps=24;
export const dispatch=102;
export const title='First Light';
export const cuts=[
  ['carrier',    0, 'radio',      'The radio'],
  ['charm',    109, 'charm',      'A lucky star'],
  ['inbound',  208, 'road',       'On the way back'],
  ['west',     310, 'road',       'Six at dawn'],
  ['ridge',    386, 'ambush',     'On the ridge'],
  ['cutoff',   420, 'road',       'Over the shoulder'],
  ['impact',   465, 'road',       'Sweetwater'],
  ['fallen',   514, 'charm',      'Lost'],
  ['leaf',     589, 'eden',       'In the water'],
  ['eden',     654, 'eden',       'Roots in the door'],
  ['eyes',     757, 'eden',       'Under the leaves'],
  ['machine',  824, 'calix',      'Another eye'],
  ['stockton', 871, 'calix',      'Marching orders'],
  ['shale',    934, 'ambush',     'Shale'],
  ['rush',     997, 'crossing',   'A knight of Dallas'],
  ['sights',  1075, 'crossing',   'Through the dust'],
  ['visor',   1136, 'crossing',   'Finger on the trigger'],
  ['rescue',  1198, 'crossing',   'The passenger'],
  ['lower',   1316, 'crossing',   'Stand down'],
  ['gift',    1385, 'hands',      'Open hand'],
  ['back',    1472, 'charm',      'Back on the mirror'],
  ['awaken',  1546, 'road',       'First light'],
  ['ask',     1667, 'road',       'Two more'],
  ['title',   1756, 'radio',      'Texas']
];
export const end=1865;
export const reel=cuts.map(([id,start,book,label],i)=>({id,start,book,label,
  frames:(cuts[i+1]?.[1]??end)-start}));
export const nextMorning=209/fps;
// No dialogue through the forest or at the crossing.
export const subs=[
  [4.76,12.3,'I used to count the trucks leaving Lone Star. These days I count the ones that make it back.'],
  [12.72,20.53,'This morning we sent six rigs west out of Abilene. Only two got past the Hand Gang at Sweetwater.'],
  [33.31,40.98,'Way out at Fort Stockton, a machine called Calix is already writing the terms of our surrender.'],
  [56.29+nextMorning,60.52+nextMorning,"Now I've got two more trucks going out at first light."],
  [61.49+nextMorning,63.74+nextMorning,'How many you bringing home?']
];
