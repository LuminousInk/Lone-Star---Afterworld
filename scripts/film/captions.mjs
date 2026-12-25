// Split on the dispatcher's breathing. Keep the same words as the recording.
import {subs} from './reel.mjs';
const pauses=[[8.48],[16.635],[36.854],[],[]];
const pieces=[
  ['I used to count the trucks leaving Lone Star.', 'These days I count the ones that make it back.'],
  ['This morning we sent six rigs west out of Abilene.', 'Only two got past the Hand Gang at Sweetwater.'],
  ['Way out at Fort Stockton, a machine called Calix', 'is already writing the terms of our surrender.']
];
export const subtitles=subs.flatMap(([a,b,line],i)=>{
  const times=[a,...pauses[i],b];
  return (pieces[i]||[line]).map((s,j)=>[times[j],times[j+1],s]);
});

// Effects that carry a story beat. Shown only when the viewer requests
// captions or starts muted. Leave the reveal and the repair unobstructed.
export const effects=[
  [.72,3.89,'[Radio static gives way to a distant engine]'],
  [20.61,22.18,'[A blast, then ringing]'],
  [22.37,23.84,'[Metal skips on pavement]'],
  [25.61,27.12,'[A soft splash]'],
  [29.39,31.23,'[Leaves rustle]'],
  [41.61,43.73,'[Heavy footsteps]'],
  [44.16,45.71,'[A rifle clicks]'],
  [48.18,49.56,'[The music stops]'],
  [50.12,52.16,'[Uneven steps on gravel]'],
  [55.44,57.17,'[A latch clicks. The music returns.]'],
  [59.53,60.94,'[A small metallic chime]']
];
// The two ignition sounds straddle one spoken line.
const speech=subtitles.map(([a,b,text])=>[a,b,a<66.12&&b>66.12?'[Engines start one by one]\n'+text:text]);
export const closedCaptions=[...speech,...effects].sort((a,b)=>a[0]-b[0]);
