// Featured band, stance, neck yaw / pitch / roll, azimuth, frame height,
// camera elevation and truck. All distances in metres, all angles radians.
// The subject is an actual campaign unit, never a stand-in for its ruler.
export const lineup={
  tex_bos:    [1,'ready', .16, -.06, .038, .591,1.105,-.135, .0],
  lon_star:   [1,'watch', .07, .046,-.036, .711,.94,-.083, .0],
  alamo:      [1,'high', .49, -.025,-.022, .36,1.19,-.18,.021],
  austin:     [1,'steel',.15, .045, .06, .68,1.06,-.14,0],
  shale:      [1,'sweep',-.26,.115,-.057,.37,1.01,-.137,0],
  eden:       [1,'idle',.14,.041,.045,.77,.86,-.089,0],
  houston:    [2,'ready',.27,.04,.008,.64,.94,-.117,0],
  ironmongers:[2,'low',-.15,.08,.03,.57,1.09,-.145,0],
  taa:        [1,'high',.31,.0,-.06,.42,1.014,-.141,.01],
  assassin:   [2,'sweep',-.25,.04,.036,.38,.90,-.035,.0],
  carbon:     [1,'low',.03,.072,.026,.54,.913,-.125,0],
  cypher:     [1,'idle',-.21,-.051,.040,.66,.89,-.129,.02],
  los:        [1,'ready',.22,.046,.0,.47,.877,-.069,0],
  lubbock:    [1,'watch',.075,.07,-.07,.78,.932,-.138,0],
  pecos:      [2,'high',-.37,.017,.03,.49,.99,-.096,.02],
  carthage:   [2,'steel',.53,.045,-.08,.685,.87,-.086,.01],
  lodge:      [1,'low',.31,.013,.036,.645,.932,-.027,0],
  pursuant:   [2,'sweep',.02,.036,-.036,.75,.94,-.14,.0],
  tubeheads:  [2,'steel',-.08,.01,-.02,.68,.943,-.067,.0],
  choir:      [1,'idle',.17,-.066,.0,.517,.89,-.162,0],
  coalition:  [1,'ready',.24,.062,-.059,.562,.924,-.111,0],
  executives: [1,'watch',-.064,.13,-.025,.61,1.094,-.12,0],
  lastpatrol: [2,'high',.114,.046,.018,.471,.996,-.12,.03],
  patrolmen:  [2,'sweep',-.26,-.008,.041,.521,.95,-.054,.0],
  maws:       [1,'watch',-.37,.143,.096,.37,.872,-.052,.01],
  bayou:      [1,'steel',.415,.087,.061,.629,.898,-.122,0],
  cherokee:   [1,'high',.09,-.013,.006,.637,.96,-.078,.025],
  choctaw:    [1,'low',-.015,.066,-.056,.797,.837,-.074,0],
  desperados: [2,'sweep',.42,.123,-.064,.477,.86,-.124,0],
  rose:       [1,'steel',.11,.056,.086,.697,1.073,-.147,0],
  lanius:     [1,'idle',.295,.057,-.031,.793,1.063,-.116,0],
  baggers:    [2,'low',-.045,.015,.046,.433,.918,-.132,0],
  hand:       [2,'high',-.31,.113,-.05,.308,.943,-.103,.03],
  crusher:    [1,'watch',.28,.088,.078,.751,1.137,-.104,0],
  painted:    [2,'sweep',-.23,.062,-.02,.457,1.194,-.226,.01],
  soviet:     [1,'ready',-.105,-.006,.044,.668,.93,-.071,0],
  territories:[2,'low',.286,.031,.084,.783,.995,-.192,0],
  enclave:    [2,'high',.26,-.025,.0,.348,1.19,-.169,.014],
  feast:      [1,'watch',0,0,0,.76,1.16,-.058,0]
};
export const direction=Object.fromEntries(Object.entries(lineup)
  .map(([key,[band,stance,y,p,r]])=>[key+'-'+band,[stance,y,p,r]]));

// Turn the far shoulder toward the horizon. Preserve the handedness,
// asymmetrical kit, lettering and fresh pose of the actual second model.
const counterpoint=[
  ['watch', .087,.034,-.039, -.49,.916,-.093,.012],
  ['idle',-.23,-.041,.024,-.66,.873,-.113,.0],
  ['high',.13,.047,.021,-.32,.967,-.069,-.013],
  ['sweep',-.07,.029,.049,-.571,.855,-.078,.017],
  ['steel',-.284,.0,-.07,-.74,.92,-.081,.0],
  ['low',-.314,.032,.03,-.436,.963,-.152,.0],
  ['watch',-.59,.045,-.024,-.471,.866,-.058,.011],
  ['ready', .193,-.018,.048,-.42,.885,-.098,0],
  ['low',-.102,-.032,-.026,-.291,.864,-.074,.018]
];
export const rear=Object.fromEntries(Object.keys(lineup).map((id,i)=>{
  let side=counterpoint[i%counterpoint.length];
  if(id==='ironmongers')side=['steel',-.22,.041,.053,-.695,1.116,-.179,0];
  if(id==='enclave')side=['idle',-.087,-.012,-.038,-.458,1.06,-.162,.016];
  const [stance,y,p,r]=side;
  const other=3-lineup[id][0];
  direction[id+'-'+other]=[stance,y,p,r];
  return [id,[other,...side]];
}));

// Same band slot as an optional appearance on the title screen.
// Angle, frame height, camera elevation and horizontal offset.
export const sittings={
  rose:[.31,1.166,-.096,-.013],
  scout:[.34,1.106,-.13,.054],
  mohawk:[.443,1.022,-.162,.053],
  halo:[.343,1.134,-.127,.026],
  oracle:[.473,1.336,-.109,.0],
  flint:[.51,1.004,-.135,.021],
  marshal:[.67,1.011,-.11,.023],
  ribbon:[.481,.979,-.116,.006],
  witch:[.413,1.27,-.14,-.055],
  duelist:[.274,1.016,-.082,.014],
  ranger:[.515,1.069,-.17,.011],
  warden:[.433,.967,-.169,.026],
  t51:[.493,1.109,-.125,.01],
  patrol:[.371,1.141,-.132,0],
  foundry:[.49,1.102,-.162,0],
  recon:[.64,1.09,-.128,.024]
};
