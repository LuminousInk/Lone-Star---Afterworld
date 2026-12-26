// A proposed second edit. These are editorial timings, independent of
// the final master and the five recorded lines of First Light.
export const draft=[
  [0,'After the last run','carrier46','The needle finds its station. The click of the tuning knob becomes the sound of a bottle cap hitting wood.',
    'I run dispatch here in Abilene.'],
  [4,'The buy-in','table0','Pull back from the set. A deck of cards and a handful of caps sit on the freight map.',
    'Tuesday nights, I spread out an old road map and deal Texas hold ’em. One cap buys you in. Winner takes all.'],
  [14,'The deal','table1','Two cards land face down. Leave the middle open. This is the last quiet moment at the table.',
    'Two cards you keep to yourself. Five go in the middle. Those belong to everybody.'],
  [21,'The raise','table2','A steel gauntlet pushes a stack of caps across the freight route. Cut on the scrape of metal.',
    'Try explainin’ that last part to Dallas.'],
  [24,'The Texan Brotherhood','rush49','The same green enamel catches firelight on a suit of power armor. A second knight follows.',
    'Rusk wants to put Texas back together. His Brotherhood likes to raise big. Most folks fold before the flop.'],
  [33,'The flop','table3','The first three community cards hit the table. A red pip fills the frame. On the last slap of paper, cut to water.',
    ''],
  [35,'Eden','eden55','A red leaf falls. Behind the roots, Vault 25. An eye watches from the canopy. Give the forest a moment of its own.',
    ''],
  [39,'Fort Stockton','machine45','Match the eye in the leaves to the lens of CALIX. The gates open. Boots take up the rhythm of the cards.',
    'Shale’s got a whole army of mutants out west. Got a machine called CALIX doin’ his figuring.'],
  [46,'All in','shale41','Shale turns. Hold on his face. The rest of the caps slide forward out of frame.',
    'They’re all in.'],
  [49,'The empty chair','table4','The fourth card is down. Across the table, an empty chair. Leave a beat for the listener to lean in.',
    'And the Hand Gang?'],
  [52,'The ambush','ridge18','A red handprint on a face wrap. A raider takes aim from the ridge. The first shot cuts the joke short.',
    'They wait for you in the parking lot.'],
  [55,'The star','fallen47','Six trucks in a column. One driver in a battered hat, reflected in a mirror. Fire. A tin star tears free of the mirror and skips across the road.',
    ''],
  [60,'What’s in the trucks','inbound52','Two sets of headlights come out of the dust. Hold on the empty road behind them.',
    'Six rigs went west this morning. Seed corn. Pump parts. When your well quits, you don’t ask who owns Texas. You ask when the truck’s coming.'],
  [72,'Sweetwater','sights51','A knight sights a mutant through the smoke. A wreck blocks our view of the stranger’s left side.',
    'Two made it past Sweetwater.'],
  [75,'The river','table5','The fifth card turns over. Two red hearts. Cut the music on contact and let the turn of the card lead into a change of angle.',
    'That last card’s called the river.'],
  [78,'The other angle','rescue95','Beyond the wreck we see a guard from the Unity of Austin supporting the driver. Let us recognize the hat before the dispatcher speaks.',
    'That’s my little brother under the hat. Big fella keepin’ him on his feet? One of Keats’s boys. From Austin.'],
  [90,'The hand','gift66','The rifle drops. The guard opens his palm. Armored fingertips take the chipped star by its ring. This hand barely touches the other.',
    ''],
  [94,'The repair','back73','At dawn, the star hangs in a cab again. A strip of blue cloth and bare copper hold it there. One engine catches.',
    'Folks keep askin’ me who won.'],
  [99,'Tuesday','awaken53','The second engine starts. The dispatcher lets a smile into her voice. Cut to black on the sound of the deck being squared.',
    'My brother’s dealin’ Tuesday.']
];
export const end=105;
export const heading='The River';
export const deck='A Texas hold ’em opening for Afterworld × OWB Texas';
export const premise='An Abilene freight dispatcher deals a weekly card game. Tonight she has a reason to leave one chair open.';
export const say=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
export const cue=i=>say(draft[i][0])+' – '+say(draft[i+1]?.[0]??end);
export const credits='Treatment 01    /    Approx. 1 min 45 sec    /    Suggested timing';
export const how='Each player gets two private cards. Three shared cards are revealed together on the flop. The fourth is the turn and the fifth is the river. Raising increases the bet. Folding means sitting out the rest of that hand. Going all in puts every remaining chip at risk. Winner takes all is the house rule for the night.';
export const after='The two of hearts lands beside Austin on the road map. Two trucks have come through. Two people step out of the smoke. The dispatcher’s last line tells us her brother lives, and life in Abilene goes on.';
export const script=[heading.toUpperCase(),deck,credits,premise,'THE DISPATCHER',...draft.map(([,name,frame,action,line],i)=>
  cue(i)+'    '+name+'\n'+action+(line?'\n\n    “'+line+'”':'\n\n    [No dialogue]')),
  'FOR THE READER',how,after,'The dispatcher and her brother are original characters for this scene. The family connection and the weekly game are proposed story details.'].join('\n\n')+'\n';
