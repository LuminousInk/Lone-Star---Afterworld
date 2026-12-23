// Probe both sides of the TX-77 breakpoints, including short screens
// and windows where the menu switches to two columns.
export const terminalScreens=[
  '1920x1080,2560x1080,1580x740,1440x900,1366x768,1280x800,1180x540,1152x864,1100x680',
  '1024x600,1020x580,990x730,960x540,951x740,920x413,844x390,912x1368,802x600',
  '800x600,768x605,761x560,760x773,700x560,640x480,640x512,568x568',
  '518x734,412x915,390x844,375x667,360x640,343x570,320x630,320x568,700x352,540x320'
].join(',').split(',');
export const terminalScope='^(Title |Moment title|settings-|nav-|map-|tools-|orders-|bands-|briefing-|stores-|equipment-)';
