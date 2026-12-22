// Evaluate airborne dust at the actual depth of each visible surface.
// Looking down from the map, a tree crown and the ground around it both
// sit behind the same bank. At eye level the nearby air stays clear.
export const airborneDust=/* glsl */`
uniform sampler2D atlas,districts,vision,oldVision,silt,dustFloor;
uniform float blend,dust,parched,selected,hovered;
vec3 veil(vec3 color,vec3 ray,float distanceZ){
  if(distanceZ>=52.)return color;
  float d=distanceZ/max(.0001,dot(ray,-basis[2]));
  float clearance=max(smoothstep(.61,1.62,focus),smoothstep(.66,1.58,d));
  if(clearance<.002)return color;
  vec3 world=eye+ray*d;
  vec2 uv=world.xz/11.4+.5;
  if(any(greaterThan(abs(uv-.5),vec2(.5))))return color;
  float onLand=smoothstep(.22,.7,texture2D(atlas,uv).a);
  if(onLand<.001)return color;
  float known=mix(texture2D(oldVision,uv).r,texture2D(vision,uv).r,blend);
  if(known>.986&&storm<.01)return color;
  // Two paths through the cloud catch different lobes of scattered light.
  // Fixed wind in map space with parallax when orbiting.
  vec2 wind=vec2(-.0054,.0012)*clock*(1.+1.47*storm);
  vec2 grid=vec2(textureSize(dustFloor,0));
  float floorY=texture2D(dustFloor,uv+(.5-uv)/grid).r*1.275;
  vec2 path=world.xz+ray.xz*clamp(world.y-floorY,0.,.17)/max(.4,-ray.y);
  vec2 p=path*vec2(.149,.199)+wind+dust;
  float lod=clamp(.46+focus*.077,.48,2.4);
  vec3 low=textureLod(silt,p-ray.xz*.013,lod).rgb;
  vec2 upper=mat2(.96,-.28,.28,.96)*p*1.89;
  vec3 high=textureLod(silt,upper+wind*.77-ray.xz*.045,lod+.25).rgb;
  vec3 wisps=texture2D(noiseField,vec2(.48,1.28)*path+wind*2.6).rgb;
  float density=clamp(.58*low.g+.37*high.g+.05*wisps.g,0.,1.);
  float altitude=low.b*.61+high.b*.39;
  float lit=.61*low.r+.39*high.r;
  float edge=1.-smoothstep(.018,.91,known+.146*(.49-density));
  float value=clamp(.16*density+.64*lit+.2*altitude,0.,1.);
  vec3 shade=vec3(.061,.064,.064);
  vec3 earth=vec3(.214,.16,.115);
  vec3 ash=vec3(.482,.372,.251);
  vec3 col=mix(mix(shade,earth,smoothstep(.051,.54,value)),ash,smoothstep(.414,.90,value));
  col*=1.+.085*(wisps.b-.5);
  col=mix(col,col*vec3(.89,1.44,.64)+vec3(.02,.03,.009),storm*.72);
  float alpha=(.37+.525*density+.046*parched)*edge+storm*(.108+.092*high.g);
  ivec2 size=textureSize(districts,0);
  vec4 borders=texelFetch(districts,min(size-1,ivec2(uv*vec2(size))),0);
  float idx=floor(borders.r*127.5+.5);
  float highlight=step(.5,idx)*(1.-step(.25,min(abs(idx-selected),abs(idx-hovered))));
  alpha*=onLand*clearance*(1.-highlight*.48)*(.17+.83*smoothstep(.82,3.25,focus));
  col*=mix(vec3(1.),vec3(.12,.164,.291),night);
  // Preserve bright route arrows, selection rings, burning embers and lamps.
  float signal=smoothstep(.47,1.22,max(color.r,max(color.g,color.b)));
  return mix(color,col,clamp(alpha,0.,.86)*(1.-signal*.83));
}
`;
