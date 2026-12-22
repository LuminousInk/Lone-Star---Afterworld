import {T,unit,cx,foot} from './forge.mjs';
// The drawing look follows the individual castings. Both the pinholes and
// the fine, interrupted score marks stay fixed on a turning limb or claw.
export function illustration(){
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  const v='varying vec3 artN; varying vec3 artP;\n';
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nartN=normalize(normalMatrix*normal);artP=position*8.36;');
    shader.fragmentShader=v+`
      float spot(vec3 p){
        p=fract(p*.1031);
        p+=dot(p,p.yxz+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float mottle(vec3 p){
        vec3 t=floor(p),a=fract(p);
        a=a*a*(3.-2.*a);
        return mix(
          mix(mix(spot(t),spot(t+vec3(1,0,0)),a.x),
              mix(spot(t+vec3(0,1,0)),spot(t+vec3(1,1,0)),a.x),a.y),
          mix(mix(spot(t+vec3(0,0,1)),spot(t+vec3(1,0,1)),a.x),
              mix(spot(t+vec3(0,1,1)),spot(t+vec3(1,1,1)),a.x),a.y),a.z);
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 n=normalize(artN);
      float facing=abs(n.z),s=dot(n*sign(n.z),normalize(vec3(-.62,.71,.31)));
      float value=.951+.028*s+.048*smoothstep(.01,.036,s)+.015*smoothstep(.65,.76,s);
      vec3 p=artP;
      vec2 q=mat2(.811,-.585,.585,.811)*p.xy;
      float d=length(fwidth(artP));
      float grain=mottle(p*.94)-.5;
      float areaMask=mottle(p*.041);
      float grit=mottle(p*.38);
      float streak=mottle(vec3(q.x*.033,q.y*1.37,p.z*.086));
      float wear=(.49*smoothstep(.802,.963,grit)+.67*smoothstep(.758,.97,streak))*smoothstep(.545,.838,areaMask);
      float fine=1.-smoothstep(1.65,5.,d);
      value+=.052*grain*fine;
      value-=wear*mix(.26,1.,fine);
      vec3 original=outgoingLight;
      outgoingLight=original*value+vec3(.0006);
      outgoingLight=mix(vec3(.006,.004,.007),outgoingLight,smoothstep(.022,.156,facing+grain*.045));
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey=()=> 'RoseInkPlate2';
  return mat;
}
export const reference={width:958/unit,height:1280/unit,x:(479-cx)/unit,y:(foot-640)/unit};
