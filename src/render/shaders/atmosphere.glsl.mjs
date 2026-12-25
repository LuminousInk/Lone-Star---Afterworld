// The sky and its ground shadows share the same two wind fields. Reuse the
// filtered world noise for long swells and shorter-lived frayed edges.
export const atmosphere=/* glsl */`
float cloudMass(vec2 p){
  vec2 drift=vec2(-.0043,.0016)*clock*(1.+storm*1.66);
  vec2 field=p*vec2(.063,.093)+drift+dust*.021;
  float base=textureLod(noiseField,field,2.65).g;
  float rim=textureLod(noiseField,field*2.7+drift*.46,1.65).g;
  return smoothstep(.412,.684,.74*base+.26*rim+storm*.108-parched*.096);
}
vec3 cloudDeck(vec3 sky,vec3 ray,float scatter){
  vec2 p=eye.xz+ray.xz*(1.62-eye.y)/max(.072,ray.y);
  float coverage=cloudMass(p);
  float light=cloudMass(p+glowDir.xz*.36);
  vec3 film=mix(vec3(.42,.44,.479),vec3(.51,.296,.17),evening);
  film=mix(film,vec3(.034,.061,.119),night);
  film=mix(film,film*vec3(.51,.726,.59),storm);
  vec3 fringe=mix(vec3(.96,.63,.27),vec3(.18,.29,.46),night);
  vec3 cloud=film*(1.13-.71*light)+fringe*(1.-light)*(.07+.64*scatter);
  return mix(sky,cloud,coverage*smoothstep(.026,.134,ray.y)*(.52+.34*storm));
}
// Optical thickness of an exponential layer along the part of a sightline
// behind the subject. Take the analytic horizontal limit for near-flat rays.
float lowAir(float distanceRay,float dy) {
  float h=clamp(2.8*dy,-5.,5.);
  float integral=abs(h)<.002?1.-.5*h:(1.-exp(-h))/h;
  float density=exp(-2.8*max(0.,eye.y-.13));
  return 1.-exp(-min(3.,distanceRay*density*integral*(.059+.24*storm+.14*parched)));
}
`;
